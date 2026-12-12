import {it, expect} from 'vitest';

import {installRequestWithMolly, expectPostShape} from './apiHelper.js';
import {sign} from '../src/model/auth.model.js';

const MOLLY_GROUP_ID = '00000000-0000-0000-0000-000000000011';
const ROMANCE_GROUP_ID = '00000000-0000-0000-0000-000000000014';

const api = {};
installRequestWithMolly(api);

it('rejects unauthenticated request to group posts', async () => {
  await api.request
      .get(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .expect(401);
});

it('rejects request with invalid token to group posts', async () => {
  await api.request
      .get(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', 'Bearer not.a.valid.token')
      .expect(401);
});

it('returns 403 for group Molly is not a member of', async () => {
  await api.request
      .get(`/api/v0/group/${ROMANCE_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(403);
});

it('returns posts for a group Molly is a member of', async () => {
  const res = await api.request
      .get(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(Array.isArray(res.body)).toBe(true);
  const contents = res.body.map((p) => p.content);
  expect(contents).toContain('Just finished Dune. Incredible!');
  expect(contents).toContain('Neuromancer is cyberpunk at its finest.');
});

// POST /group/:id/post

it('creates a post in a group Molly is a member of (201)', async () => {
  const res = await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Group post from Molly!'})
      .expect(201);
  expect(res.body.content).toBe('Group post from Molly!');
});

it('created group post has required shape fields', async () => {
  const res = await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Shape check in group.'})
      .expect(201);
  expectPostShape(res.body, expect);
});

it('rejects group post creation without authentication (401)', async () => {
  await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .send({content: 'No auth.'})
      .expect(401);
});

it('rejects group post creation with invalid token (401)', async () => {
  await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', 'Bearer bad.token.here')
      .send({content: 'Bad token.'})
      .expect(401);
});

it('returns 403 when posting to a group Molly is not a member of', async () => {
  await api.request
      .post(`/api/v0/group/${ROMANCE_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Sneaking in.'})
      .expect(403);
});

it('rejects group post creation without content (400)', async () => {
  await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({})
      .expect(400);
});

it('returns 403 for ghost user posting to group (not verified)', async () => {
  const ghostToken = sign({
    id: '00000000-0000-0000-0000-000000000099', name: 'Ghost',
  });
  await api.request
      .post(`/api/v0/group/${MOLLY_GROUP_ID}/post`)
      .set('Authorization', `Bearer ${ghostToken}`)
      .send({content: 'Ghost group post.'})
      .expect(401);
});

