import {getToken} from './loginModel.jsx';

export const API_BASE = 'http://localhost:3010/api/v0';

/**
 * build auth header from stored token
 * @returns {{Authorization: string}} header object
 */
export function authHeader() {
  return {Authorization: `Bearer ${getToken()}`};
}

/**
 * HTTP POST with json body to url, null on error
 * @param {string} url - full request url
 * @param {object} body - request body
 * @returns {Promise<object|null>} parsed response or null
 */
export async function postJson(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {...authHeader(), 'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });
  if (response.ok) return response.json();
  return null;
}
