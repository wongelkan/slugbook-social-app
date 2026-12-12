import {it, expect} from 'vitest';

import {installRequest} from './apiHelper.js';
import {verify} from '../src/model/auth.model.js';
import {retrieveById, strip} from '../src/model/user.model.js';

const api = {};
installRequest(api);

// coverage fix adds additional checks to the JSON response body
// and JWT encoded payload
it('accepts valid credentials', async () => {
  const res = await api.request
      .post('/api/v0/login')
      .send({email: 'molly@books.com', password: 'mollymember'});
  expect(res.status).toBe(200);
  expect(res.body.name).toBe('Molly Member');
  const payload = verify(res.body.accessToken);
  expect(payload.name).toBe('Molly Member');
  const user = await retrieveById(payload.id);
  expect(user.name).toBe('Molly Member');
});

it('rejects invalid credentials', async () => {
  await api.request
      .post('/api/v0/login')
      .send({email: 'molly@books.com', password: 'wrongpassword'})
      .expect(401);
});

it('rejects malformed request', async () => {
  await api.request
      .post('/api/v0/login')
      .send({password: 'mollymember'})
      .expect(400);
});

it('verify throws on invalid token', () => {
  expect(() => verify('not.a.valid.token')).toThrow();
});

it('retrieveById returns undefined for unknown id', async () => {
  const user =
    await retrieveById('00000000-0000-0000-0000-000000000099');
  expect(user).toBeUndefined();
});

// added for 100% coverage
it('strip returns undefined for falsy input', () => {
  expect(strip(undefined)).toBeUndefined();
  expect(strip(null)).toBeUndefined();
});
