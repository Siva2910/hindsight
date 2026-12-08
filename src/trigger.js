import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';

const txt = v => (typeof v === 'string' ? v : JSON.stringify(v || '')).toLowerCase();

let n = 0;
const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
const p = (...content) => ({ type: 'paragraph', content });
const status = (text, color) => ({
  type: 'status',
  attrs: { text, color, localId: `s${Date.now()}${n++}`, style: '' },
});
const sp = () => t('  ');
const strong = [{ type: 'strong' }];

function decisionBlock(d, matched) {
  const strength = matched.length > 1 ? 'STRONG MATCH' : 'POSSIBLE MATCH';
  const strengthColor = matched.length > 1 ? 'red' : 'yellow';
  const meta = [status(`DECISION #${d.id}`, 'purple'), sp(), status(strength, strengthColor), sp(), status(d.date, 'neutral')];
  if (d.source) meta.push(sp(), status(d.source, 'blue'));

  const kw = [t('Matched on: ', strong)];
  matched.forEach((k, i) => {
    if (i) kw.push(sp());
    kw.push(status(k, 'neutral'));
  });

  return [
    p(...meta),
    { type: 'heading', attrs: { level: 4 }, content: [t(d.title)] },
    p(t('Why it was decided: ', strong), t(d.reason)),
    p(...kw),
    { type: 'rule' },
  ];
}

async function recordStats(issueKey, hits) {
  const empty = { tickets: 0, warnings: 0, byDecision: {} };
  const s = (await kvs.get('stats').catch(() => undefined)) || empty;
  s.tickets = (s.tickets || 0) + 1;
  if (hits.length) {
    s.warnings = (s.warnings || 0) + 1;
    s.byDecision = s.byDecision || {};
    hits.forEach(({ d }) => {
      s.byDecision[d.id] = (s.byDecision[d.id] || 0) + 1;
    });
    await kvs.set(`warning:${issueKey}`, {
      issueKey,
      decisions: hits.map(({ d }) => d.id),
      date: new Date().toISOString(),
    });
  }
  await kvs.set('stats', s);
}

export async function run(event) {
  const key = event.issue.key;
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${key}?fields=summary,description`);
  const { fields } = await res.json();
  const haystack = txt(fields.summary) + ' ' + txt(fields.description);

  const all = await kvs.query()
    .where('key', WhereConditions.beginsWith('decision:')).limit(100).getMany();

  const hits = all.results.map(r => r.value)
    .map(d => ({ d, matched: d.keywords.filter(k => haystack.includes(k)) }))
    .filter(x => x.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 2);

  await recordStats(key, hits);
  if (!hits.length) return;

  const content = [
    { type: 'heading', attrs: { level: 3 }, content: [
      { type: 'emoji', attrs: { shortName: ':warning:' } },
      t(' Hindsight: this ticket may repeat a past decision'),
    ] },
    p(t(`Your team already discussed this. Here is what was decided and why, found in ${hits.length} past decision${hits.length > 1 ? 's' : ''}.`)),
    { type: 'rule' },
    ...hits.flatMap(({ d, matched }) => decisionBlock(d, matched)),
    p(t('What to do: ', strong), t('read the reasoning above. If this is a genuinely new situation, log a new decision in the Hindsight panel so the history stays accurate.')),
  ];

  await api.asApp().requestJira(route`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      body: {
        type: 'doc', version: 1,
        content: [{ type: 'panel', attrs: { panelType: 'warning' }, content }],
      },
    }),
  });
}
