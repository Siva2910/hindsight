import api, { route } from '@forge/api';
import { kvs, WhereConditions } from '@forge/kvs';

const txt = v => (typeof v === 'string' ? v : JSON.stringify(v || '')).toLowerCase();

export async function run(event) {
  const key = event.issue.key;
  const res = await api.asApp().requestJira(
    route`/rest/api/3/issue/${key}?fields=summary,description`);
  const { fields } = await res.json();
  const haystack = txt(fields.summary) + ' ' + txt(fields.description);

  const all = await kvs.query()
    .where('key', WhereConditions.beginsWith('decision:')).limit(100).getMany();

  const hits = all.results.map(r => r.value)
    .map(d => ({ d, score: d.keywords.filter(k => haystack.includes(k)).length }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  if (!hits.length) return;

  const lines = hits.map(({ d }) =>
    `Decision #${d.id} (${d.date}): ${d.title}. Reason: ${d.reason}` +
    (d.source ? ` Source: ${d.source}` : ''));

  await api.asApp().requestJira(route`/rest/api/3/issue/${key}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      body: {
        type: 'doc', version: 1,
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'Hindsight warning: this ticket may conflict with a past decision.', marks: [{ type: 'strong' }] }] },
          ...lines.map(l => ({ type: 'paragraph', content: [{ type: 'text', text: l }] })),
        ],
      },
    }),
  });
}
