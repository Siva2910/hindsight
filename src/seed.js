export const SEED = [
  { id: 1, title: 'Do not use Redis for caching', reason: 'Ops cost and on-call burden were too high. Chose in-process cache instead.', keywords: ['redis', 'cache', 'caching'], date: '2026-03-12', source: 'ARCH-14' },
  { id: 2, title: 'No microservices split for billing', reason: 'Team too small. Revisit at 20+ engineers.', keywords: ['microservice', 'billing'], date: '2026-02-04', source: 'ARCH-9' },
  { id: 3, title: 'Reject GraphQL for public API', reason: 'Rate limiting and caching complexity. Staying with REST.', keywords: ['graphql', 'public api'], date: '2026-01-20', source: 'ARCH-3' },
  { id: 4, title: 'Dropped Vendor X as email provider', reason: 'Deliverability fell to 91%. Moved to Vendor Y.', keywords: ['vendor x', 'email provider'], date: '2025-11-30', source: 'OPS-77' },
  { id: 5, title: 'No feature flags in checkout flow', reason: 'Caused inconsistent state in two incidents.', keywords: ['feature flag', 'checkout'], date: '2025-10-08', source: 'INC-41' },
];
