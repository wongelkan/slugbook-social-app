import {beforeAll, afterAll} from 'vitest';
import http from 'http';
import supertest from 'supertest';
import * as db from './db.js';
import {app} from '../src/app.js';
import {sign} from '../src/model/auth.model.js';

const MOLLY_ID = '00000000-0000-0000-0000-000000000001';

// helper functions for testing, prevents code duplication
// function is to create server, supertest, and close fn (no auth)
/**
 * create server, supertest, and close fn (no auth)
 * @returns {Promise<{server: object, request: object, close: () => void}>}
 *   object with request and close for tests
 */
async function createRequest() {
  await db.reset();
  const server = http.createServer(app);
  server.listen();
  const request = supertest(server);
  const close = () => {
    server.close();
    db.close();
  };
  return {server, request, close};
}

/**
 * create server and Molly JWT for protected routes
 * @returns {Promise<{server: object, request: object, close: () => void,
 *   mollyToken: string}>} object with request, close, mollyToken
 */
async function createRequestWithMolly() {
  const out = await createRequest();
  out.mollyToken = sign({id: MOLLY_ID, name: 'Molly Member'});
  return out;
}

/**
 * register beforeAll/afterAll to run api with no auth
 * @param {object} ref - receives request, close
 */
export function installRequest(ref) {
  ref.close = () => {};
  ref.close();
  beforeAll(async () => {
    const o = await createRequest();
    ref.request = o.request;
    ref.close = o.close;
  });
  afterAll(() => ref.close());
}

/**
 * register beforeAll/afterAll with Molly JWT
 * @param {object} ref - receives request, close, mollyToken
 */
export function installRequestWithMolly(ref) {
  ref.close = () => {};
  ref.close();
  beforeAll(async () => {
    const o = await createRequestWithMolly();
    ref.request = o.request;
    ref.close = o.close;
    ref.mollyToken = o.mollyToken;
  });
  afterAll(() => ref.close());
}

/**
 * assert a response body has the standard post shape fields
 * @param {object} body - response body to check
 * @param {import('vitest').ExpectStatic} expect - vitest expect
 */
export function expectPostShape(body, expect) {
  expect(body).toHaveProperty('id');
  expect(body).toHaveProperty('content');
  expect(body).toHaveProperty('date');
  expect(body).toHaveProperty('authorName');
  expect(body).toHaveProperty('authorId');
  expect(body).toHaveProperty('likeCount');
  expect(body).toHaveProperty('likedByCurrentUser');
}
