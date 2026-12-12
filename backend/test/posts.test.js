import {it, expect, vi} from 'vitest';

import {installRequestWithMolly} from './apiHelper.js';
import {sign} from '../src/model/auth.model.js';
import {checkAuth} from '../src/middleware/auth.js';
import * as postModel from '../src/model/post.model.js';

const ANNA_PRIVATE_POST = '00000000-0000-0000-0001-000000000004';
const CHARLIE_GROUP14_POST = '00000000-0000-0000-0001-000000000005';
const ANNA_GROUP14_POST = '00000000-0000-0000-0001-000000000006';
const MOLLY_PRIVATE_POST = '00000000-0000-0000-0001-000000000002';

const api = {};
installRequestWithMolly(api);

/**
 * GET /api/v0/post with Molly token
 * @returns {Promise<object>} response (200 body or error)
 */
async function getPostsAsMolly() {
  return api.request
      .get('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`);
}

/**
 * fetch posts as Molly and return array of post ids
 * @returns {Promise<Array<string>>} post ids
 */
async function getPostIds() {
  const res = await getPostsAsMolly();
  return res.body.map((p) => p.id);
}

/**
 * build mock req/res/next and run fn for checkAuth tests
 * @param {object} headers - request headers
 * @returns {object} { req, res, next, run }
 */
function runCheckAuth(headers = {}) {
  const req = {headers};
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const next = vi.fn();
  return {req, res, next, run: () => checkAuth(req, res, next)};
}

it('rejects unauthenticated request', async () => {
  await api.request.get('/api/v0/post').expect(401);
});

it('rejects request with invalid token', async () => {
  await api.request
      .get('/api/v0/post')
      .set('Authorization', 'Bearer not.a.valid.token')
      .expect(401);
});

it('rejects request with malformed Authorization header', async () => {
  await api.request
      .get('/api/v0/post')
      .set('Authorization', 'Token abc123')
      .expect(401);
});

it('rejects token for unknown user', async () => {
  const ghostToken = sign({
    id: '00000000-0000-0000-0000-000000000099',
    name: 'Ghost',
  });
  await api.request
      .get('/api/v0/post')
      .set('Authorization', `Bearer ${ghostToken}`)
      .expect(401);
});

it('returns 200 with array of 15 posts for authenticated user', async () => {
  const res = await getPostsAsMolly();
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body.length).toBe(15);
});

it('includes Molly own private top-level post', async () => {
  const ids = await getPostIds();
  expect(ids).toContain(MOLLY_PRIVATE_POST);
});

it('excludes Anna private top-level post', async () => {
  const ids = await getPostIds();
  expect(ids).not.toContain(ANNA_PRIVATE_POST);
});

it('excludes posts in group Molly is not a member of', async () => {
  const ids = await getPostIds();
  expect(ids).not.toContain(CHARLIE_GROUP14_POST);
  expect(ids).not.toContain(ANNA_GROUP14_POST);
});

it('returns posts with required shape fields', async () => {
  const res = await getPostsAsMolly();
  const post = res.body[0];
  expect(post).toHaveProperty('id');
  expect(post).toHaveProperty('content');
  expect(post).toHaveProperty('date');
  expect(post).toHaveProperty('authorName');
});

it('checkAuth blocks request with no Authorization header', async () => {
  const t = runCheckAuth();
  await t.run();
  expect(t.res.status).toHaveBeenCalledWith(401);
  expect(t.next).not.toHaveBeenCalled();
});

it('checkAuth blocks header not starting with Bearer', async () => {
  const t = runCheckAuth({authorization: 'Token abc'});
  await t.run();
  expect(t.res.status).toHaveBeenCalledWith(401);
  expect(t.next).not.toHaveBeenCalled();
});

it('returns 500 when an unexpected error is thrown', async () => {
  vi.spyOn(postModel, 'retrieve').mockRejectedValueOnce(
      new Error('unexpected db failure'),
  );
  const res = await api.request
      .get('/api/v0/post')
      .set('Authorization', `Bearer ${api.mollyToken}`)
      .expect(500);
  expect(res.body.message).toBe('unexpected db failure');
  vi.restoreAllMocks();
});

it('returns posts sorted newest first', async () => {
  const res = await getPostsAsMolly();
  const dates = res.body.map((p) => new Date(p.date).getTime());
  for (let i = 1; i < dates.length; i++) {
    expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
  }
});
