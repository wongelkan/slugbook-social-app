// base url for all backend api calls
const API_BASE = 'http://localhost:3010/api/v0';

/**
 * post credentials, on success save token and return user data
 * @param {string} email - user email
 * @param {string} password - plain password
 * @returns {Promise<object|null>} user data or null
 */
export async function login(email, password) {
  const response = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email, password}),
  });
  if (response.ok) {
    const data = await response.json();
    localStorage.setItem('accessToken', data.accessToken);
    return data;
  }
  return null;
}

/**
 * clear token on logout so next request has no auth
 * @returns {void}
 */
export function logout() {
  localStorage.removeItem('accessToken');
}

/**
 * read token for api calls and route guards
 * @returns {string|null} stored token
 */
export function getToken() {
  return localStorage.getItem('accessToken');
}

/**
 * decode jwt payload and return id and name; null if missing or invalid
 * @returns {{id: string, name: string}|null} user identity from token
 */
export function getUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {id: payload.id, name: payload.name};
  } catch {
    return null;
  }
}
