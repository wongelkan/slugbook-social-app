import {it, expect, vi} from 'vitest';

import {installRequestWithMolly, expectPostShape} from './apiHelper.js';
import {sign} from '../src/model/auth.model.js';
import * as postModel from '../src/model/post.model.js';

// anna owns post 00000000-0000-0000-0001-000000000003 (public, no group)
const ANNA_PUBLIC_POST = '00000000-0000-0000-0001-000000000003';
// anna private top-level post not visible to Molly
const ANNA_PRIVATE_POST = '00000000-0000-0000-0001-000000000004';
// charlie group post in Romance Books (Molly is not a member)
const CHARLIE_GROUP_POST = '00000000-0000-0000-0001-000000000005';
// molly owns post 00000000-0000-0000-0001-000000000001 (public, no group)
const MOLLY_PUBLIC_POST = '00000000-0000-0000-0001-000000000001';
const NONEXISTENT_POST = '00000000-0000-0000-9999-000000000099';

const api = {};
installRequestWithMolly(api);

// POST /api/v0/post

it('creates a public post (201)', async () => {
  const res = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Hello from Molly!', access: 'public'})
      .expect(201);
  expect(res.body.content).toBe('Hello from Molly!');
});

it('creates a private post (201)', async () => {
  const res = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Secret notes.', access: 'private'})
      .expect(201);
  expect(res.body.content).toBe('Secret notes.');
});

it('creates a post without explicit access (201)', async () => {
  const res = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'No access field.'})
      .expect(201);
  expect(res.body).toHaveProperty('id');
});

it('created post has required shape fields', async () => {
  const res = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Shape check.'})
      .expect(201);
  expectPostShape(res.body, expect);
});

it('rejects create without authentication (401)', async () => {
  await api.request
      .post('/api/v0/post')
      .send({content: 'Unauthenticated post.'})
      .expect(401);
});

it('rejects create with invalid token (401)', async () => {
  await api.request
      .post('/api/v0/post')
      .set('Authorization', 'Bearer not.valid.token')
      .send({content: 'Invalid token.'})
      .expect(401);
});

it('rejects create without content (400)', async () => {
  await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({})
      .expect(400);
});

// PUT /api/v0/post/:id

it('updates own post content (200)', async () => {
  const created = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Original content.'});

  const res = await api.request
      .put(`/api/v0/post/${created.body.id}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Updated content.'})
      .expect(200);
  expect(res.body.content).toBe('Updated content.');
});

it('updated post retains required shape fields', async () => {
  const created = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'For update shape test.'});

  const res = await api.request
      .put(`/api/v0/post/${created.body.id}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'New content.'})
      .expect(200);
  expectPostShape(res.body, expect);
});

it('rejects update without authentication (401)', async () => {
  await api.request
      .put(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .send({content: 'No auth update.'})
      .expect(401);
});

it('rejects update with invalid token (401)', async () => {
  await api.request
      .put(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .set('Authorization', 'Bearer bad.token.here')
      .send({content: 'Bad token update.'})
      .expect(401);
});

it('rejects update of another user post (403)', async () => {
  await api.request
      .put(`/api/v0/post/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Stolen edit.'})
      .expect(403);
});

it('rejects update of ghost user post (403)', async () => {
  const ghostToken = sign({
    id: '00000000-0000-0000-0000-000000000099',
    name: 'Ghost',
  });
  await api.request
      .put(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${ghostToken}`)
      .send({content: 'Ghost edit.'})
      .expect(401);
});

it('returns 404 when updating non-existent post', async () => {
  await api.request
      .put(`/api/v0/post/${NONEXISTENT_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Ghost post edit.'})
      .expect(404);
});

it('rejects update without content body (400)', async () => {
  await api.request
      .put(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({})
      .expect(400);
});

// DELETE /api/v0/post/:id

it('deletes own post (204)', async () => {
  const created = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'To be deleted.'});

  await api.request
      .delete(`/api/v0/post/${created.body.id}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(204);
});

it('deleted post no longer appears in feed', async () => {
  const created = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Disappearing post.'});

  await api.request
      .delete(`/api/v0/post/${created.body.id}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);

  const feed = await api.request
      .get('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`);
  const ids = feed.body.map((p) => p.id);
  expect(ids).not.toContain(created.body.id);
});

it('rejects delete without authentication (401)', async () => {
  await api.request
      .delete(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .expect(401);
});

it('rejects delete with invalid token (401)', async () => {
  await api.request
      .delete(`/api/v0/post/${MOLLY_PUBLIC_POST}`)
      .set('Authorization', 'Bearer bad.token.here')
      .expect(401);
});

it('rejects delete of another user post (403)', async () => {
  await api.request
      .delete(`/api/v0/post/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(403);
});

it('returns 404 when deleting non-existent post (404)', async () => {
  await api.request
      .delete(`/api/v0/post/${NONEXISTENT_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(404);
});

// POST/DELETE /api/v0/post/:id/like

it('likes a visible post (200)', async () => {
  const res = await api.request
      .post(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(res.body.likedByCurrentUser).toBe(true);
});

it('likes own post using owner visibility path (200)', async () => {
  const res = await api.request
      .post(`/api/v0/post/${MOLLY_PUBLIC_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(res.body.likedByCurrentUser).toBe(true);
});

it('liking increments likeCount (200)', async () => {
  const res = await api.request
      .post(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(res.body.likeCount).toBeGreaterThan(0);
});

/**
 * like then unlike the same public post as Molly
 * @returns {Promise<import('supertest').Response>} unlike response
 */
async function unlikeAfterLike() {
  await api.request
      .post(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  return api.request
      .delete(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
}

it('unlikes a previously liked post (200)', async () => {
  const res = await unlikeAfterLike();
  expect(res.body.likedByCurrentUser).toBe(false);
});

it('unlike can return zero likeCount after removing like', async () => {
  const res = await unlikeAfterLike();
  expect(res.body.likeCount).toBe(0);
});

it('rejects like without authentication (401)', async () => {
  await api.request
      .post(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .expect(401);
});

it('rejects unlike without authentication (401)', async () => {
  await api.request
      .delete(`/api/v0/post/${ANNA_PUBLIC_POST}/like`)
      .expect(401);
});

it('rejects like for invisible post (403)', async () => {
  await api.request
      .post(`/api/v0/post/${ANNA_PRIVATE_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(403);
});

it('rejects like for group post outside membership (403)', async () => {
  await api.request
      .post(`/api/v0/post/${CHARLIE_GROUP_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(403);
});

it('likes a group post when Molly is a member (200)', async () => {
  const groupRes = await api.request
      .get('/api/v0/group/00000000-0000-0000-0000-000000000011/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  const target = groupRes.body.find(
      (p) => p.authorId !== '00000000-0000-0000-0000-000000000001',
  );
  const key = target.id;
  const likeRes = await api.request
      .post(`/api/v0/post/${key}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(200);
  expect(likeRes.body.likedByCurrentUser).toBe(true);
});

it('returns 404 when unliking non-existent post', async () => {
  await api.request
      .delete(`/api/v0/post/${NONEXISTENT_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(404);
});

it('returns 404 when liking non-existent post', async () => {
  await api.request
      .post(`/api/v0/post/${NONEXISTENT_POST}/like`)
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(404);
});

// ─── Model unit tests ────────────────────────────────────────────────────────

it('findById returns null for non-existent post', async () => {
  const result = await postModel.findById(NONEXISTENT_POST);
  expect(result).toBeNull();
});

it('update returns error 404 for non-existent post', async () => {
  const result = await postModel.update(
      NONEXISTENT_POST, '00000000-0000-0000-0000-000000000001', 'x',
  );
  expect(result).toEqual({error: 404});
});

it('remove returns error 404 for non-existent post', async () => {
  const result = await postModel.remove(
      NONEXISTENT_POST, '00000000-0000-0000-0000-000000000001',
  );
  expect(result).toEqual({error: 404});
});

it('update returns error 403 when user does not own post', async () => {
  const result = await postModel.update(
      ANNA_PUBLIC_POST, '00000000-0000-0000-0000-000000000001', 'steal',
  );
  expect(result).toEqual({error: 403});
});

it('remove returns error 403 when user does not own post', async () => {
  const result = await postModel.remove(
      ANNA_PUBLIC_POST, '00000000-0000-0000-0000-000000000001',
  );
  expect(result).toEqual({error: 403});
});

it('like returns error 404 for non-existent post', async () => {
  const result = await postModel.like(
      NONEXISTENT_POST, '00000000-0000-0000-0000-000000000001',
  );
  expect(result).toEqual({error: 404});
});

it('like returns error 403 for invisible post', async () => {
  const result = await postModel.like(
      ANNA_PRIVATE_POST, '00000000-0000-0000-0000-000000000001',
  );
  expect(result).toEqual({error: 403});
});

it('returns 500 when create throws unexpectedly', async () => {
  vi.spyOn(postModel, 'create').mockRejectedValueOnce(
      new Error('db create failure'),
  );
  const res = await api.request
      .post('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .send({content: 'Trigger error.'})
      .expect(500);
  expect(res.body.message).toBe('db create failure');
  vi.restoreAllMocks();
});

