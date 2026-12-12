import {API_BASE} from './apiUtils.jsx';

/**
 * GET saved posts for token
 * @param {string} token - bearer token
 * @returns {Promise<Array>} saved posts
 */
export async function getSaved(token) {
  const res = await fetch(`${API_BASE}/saved`, {
    headers: {Authorization: `Bearer ${token}`},
  });
  if (res.ok) return res.json();
  return [];
}

/**
 * save a post by key
 * @param {string} token - bearer token
 * @param {string} key - post uuid
 * @returns {Promise<boolean>} true on success
 */
export async function savePost(token, key) {
  const res = await fetch(`${API_BASE}/saved/${key}`, {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`},
  });
  return res.ok;
}

/**
 * unsave a post by key
 * @param {string} token - bearer token
 * @param {string} key - post uuid
 * @returns {Promise<boolean>} true on success
 */
export async function unsavePost(token, key) {
  const res = await fetch(`${API_BASE}/saved/${key}`, {
    method: 'DELETE',
    headers: {Authorization: `Bearer ${token}`},
  });
  return res.ok;
}

