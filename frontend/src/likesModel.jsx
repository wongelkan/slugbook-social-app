import {API_BASE, authHeader} from './apiUtils.jsx';

/**
 * add current user's like to a post; null on error
 * @param {string} key - post uuid
 * @returns {Promise<object|null>} updated post or null
 */
export async function likePost(key) {
  const response = await fetch(`${API_BASE}/post/${key}/like`, {
    method: 'POST',
    headers: authHeader(),
  });
  if (response.ok) return response.json();
  return null;
}

/**
 * remove current user's like from a post; null on error
 * @param {string} key - post uuid
 * @returns {Promise<object|null>} updated post or null
 */
export async function unlikePost(key) {
  const response = await fetch(`${API_BASE}/post/${key}/like`, {
    method: 'DELETE',
    headers: authHeader(),
  });
  if (response.ok) return response.json();
  return null;
}

