import Resolver from '@forge/resolver';
import { kvs, WhereConditions } from '@forge/kvs';
import { SEED } from './seed';

const resolver = new Resolver();

const listAll = () =>
  kvs.query().where('key', WhereConditions.beginsWith('decision:')).limit(100).getMany();

resolver.define('getDecisions', async () => {
  const res = await listAll();
  return res.results.map(r => r.value).sort((a, b) => b.id - a.id);
});

resolver.define('getStats', async () => {
  const s = (await kvs.get('stats').catch(() => undefined)) || { tickets: 0, warnings: 0, byDecision: {} };
  const res = await listAll();
  const decisions = res.results.map(r => r.value);
  let top = null;
  Object.entries(s.byDecision || {}).forEach(([id, count]) => {
    if (!top || count > top.count) {
      const d = decisions.find(x => String(x.id) === String(id));
      if (d) top = { title: d.title, count };
    }
  });
  return { tickets: s.tickets || 0, warnings: s.warnings || 0, decisions: decisions.length, top };
});

resolver.define('addDecision', async ({ payload }) => {
  const res = await listAll();
  const id = Math.max(0, ...res.results.map(r => r.value.id)) + 1;
  const d = {
    id,
    title: payload.title,
    reason: payload.reason,
    keywords: (payload.keywords || '').split(',').map(k => k.trim().toLowerCase()).filter(Boolean),
    date: new Date().toISOString().slice(0, 10),
    source: payload.source || '',
  };
  await kvs.set(`decision:${id}`, d);
  return d;
});

resolver.define('seed', async () => {
  for (const d of SEED) await kvs.set(`decision:${d.id}`, d);
  return SEED.length;
});

export const handler = resolver.getDefinitions();
