import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';

const txt = v => (typeof v === 'string' ? v : JSON.stringify(v || '')).toLowerCase();

const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
const p = (...content) => ({ type: 'paragraph', content });
const strong = [{ type: 'strong' }];
const code = [{ type: 'code' }];

function decisionBlock(d, matched) {
  const block = [
    p(t(`Decision #${d.id}: ${d.title}`, strong)),
    p(t('Why: ', strong), t(d.reason)),
    p(t('Decided: ', strong), t(d.date)),
  ];
  if (d.source) block[2].content.push(t('   Source: ', strong), t(d.source, code));
  const kw = [t('Matched on: ', strong)];
  matched.forEach((k, i) => {
    if (i) kw.push(t(', '));
    kw.push(t(k, code));
  });
  block.push(p(...kw));
  return block;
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

  if (!hits.length) return;

  const content = [
    p(t('Hindsight: this ticket may repeat a decision your team already made', strong)),
    ...hits.flatMap(({ d, matched }) => decisionBlock(d, matched)),
    p(t('Review the reasoning above before starting work. If this is a new situation, log a new decision in the Hindsight panel.')),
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
