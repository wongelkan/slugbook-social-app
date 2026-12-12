import {it, expect} from 'vitest';

import {installRequestWithMolly} from './apiHelper.js';

const api = {};
installRequestWithMolly(api);

it('rejects unauthenticated request to /groups', async () => {
  await api.request.get('/api/v0/group').expect(401);
});

it('rejects request with invalid token to /groups', async () => {
  await api.request
      .get('/api/v0/group')
      .set('Authorization', 'Bearer not.a.valid.token')
      .expect(401);
});

it('returns groups Molly is a member of and not group 14', async () => {
  const res = await api.request
      .get('/api/v0/group')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(Array.isArray(res.body)).toBe(true);
  const names = res.body.map((g) => g.name).sort();
  expect(names).toEqual([
    'Fantasy Books',
    'Mystery Books',
    'Sci-Fi Books',
  ]);
});

it('returns groups with required shape fields', async () => {
  const res = await api.request
      .get('/api/v0/group')
      .set('Authorization', `Bearer ${api.mollyToken}`);
  const group = res.body[0];
  expect(group).toHaveProperty('id');
  expect(group).toHaveProperty('name');
});

