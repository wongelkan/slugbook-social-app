import {it, expect, vi, beforeEach} from 'vitest';
import {login, logout, getToken, getUser} from './loginModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

it('login stores token and returns data when response ok', async () => {
  const data = {name: 'Molly', accessToken: 'abc'};
  stubFetchOk(data);
  const result = await login('molly@books.com', 'mollymember');
  expect(result).toEqual(data);
  expect(localStorage.getItem('accessToken')).toBe('abc');
});

it('login returns null when response not ok', async () => {
  stubFetchNotOk();
  const result = await login('bad@example.com', 'wrong');
  expect(result).toBeNull();
  expect(localStorage.getItem('accessToken')).toBeNull();
});

it('logout removes token', () => {
  localStorage.setItem('accessToken', 'x');
  logout();
  expect(localStorage.getItem('accessToken')).toBeNull();
});

it('getToken returns stored token', () => {
  expect(getToken()).toBeNull();
  localStorage.setItem('accessToken', 'y');
  expect(getToken()).toBe('y');
});

it('getUser decodes id and name from valid token', () => {
  const payload = {id: 'uid-1', name: 'Molly Member'};
  const b64 = btoa(JSON.stringify(payload));
  localStorage.setItem('accessToken', `h.${b64}.s`);
  expect(getUser()).toEqual({id: 'uid-1', name: 'Molly Member'});
});

it('getUser returns null when no token stored', () => {
  expect(getUser()).toBeNull();
});

it('getUser returns null when token is malformed', () => {
  localStorage.setItem('accessToken', 'notvalid');
  expect(getUser()).toBeNull();
});
