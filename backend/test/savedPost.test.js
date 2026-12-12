import {it, expect} from 'vitest';

import {installRequestWithMolly} from './apiHelper.js';

const api = {};
installRequestWithMolly(api);

const ANNA_PUBLIC_POST = '00000000-0000-0000-0001-000000000003';
const ANNA_PRIVATE_POST = '00000000-0000-0000-0001-000000000004';
const NOT_A_POST = '00000000-0000-0000-9999-000000000099';

it('GET /api/v0/saved returns 200 for authenticated user', async () => {
  const res = await api.request
      .get('/api/v0/saved')
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(200);
});

it('GET /api/v0/saved returns an array body', async () => {
  const res = await api.request
      .get('/api/v0/saved')
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(Array.isArray(res.body)).toBe(true);
});

it('GET /api/v0/saved rejects unauthenticated request (401)', async () => {
  const res = await api.request.get('/api/v0/saved');
  expect(res.statusCode).toBe(401);
});

it('POST /api/v0/saved/:postId saves a visible post (201)', async () => {
  const res = await api.request
      .post(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(201);
});

it(
    'POST /api/v0/saved/:postId returns 404 when post does not exist',
    async () => {
      const res = await api.request
          .post(`/api/v0/saved/${NOT_A_POST}`)
          .set('Authorization', `Bearer ${api.mollyToken}`);
      expect(res.statusCode).toBe(404);
    },
);

it('POST /api/v0/saved/:postId returns 409 when already saved', async () => {
  await api.request
      .post(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  const res = await api.request
      .post(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(409);
});

it(
    'POST /api/v0/saved/:postId rejects unauthenticated request (401)',
    async () => {
      const res = await api.request.post(`/api/v0/saved/${ANNA_PUBLIC_POST}`);
      expect(res.statusCode).toBe(401);
    },
);

it('POST /api/v0/saved/:postId returns 403 for invisible post', async () => {
  const res = await api.request
      .post(`/api/v0/saved/${ANNA_PRIVATE_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(403);
});

it('DELETE /api/v0/saved/:postId returns 204 when unsaved', async () => {
  await api.request
      .post(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  const res = await api.request
      .delete(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(204);
});

it('DELETE /api/v0/saved/:postId returns 404 when not saved', async () => {
  const res = await api.request
      .delete(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.statusCode).toBe(404);
});

it('DELETE /api/v0/saved/:postId rejects unverified request',
    async () => {
      const res = await api.request.delete(`/api/v0/saved/${ANNA_PUBLIC_POST}`);
      expect(res.statusCode).toBe(401);
    },
);

it('GET /api/v0/saved includes a saved post', async () => {
  await api.request
      .post(`/api/v0/saved/${ANNA_PUBLIC_POST}`)
      .set('Authorization', `Bearer ${api.mollyToken}`);
  const res = await api.request
      .get('/api/v0/saved')
      .set('Authorization', `Bearer ${api.mollyToken}`);
  expect(res.body.length).toBe(1);
});

