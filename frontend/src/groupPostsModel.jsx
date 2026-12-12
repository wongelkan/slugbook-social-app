import {API_BASE, authHeader, postJson} from './apiUtils.jsx';

/**
 * posts for one group (must be member); empty array on 403/401 or error
 * @param {string} groupId - group uuid
 * @returns {Promise<Array>} list of posts
 */
export async function fetchGroupPosts(groupId) {
  const response = await fetch(`${API_BASE}/group/${groupId}/post`, {
    headers: authHeader(),
  });
  if (response.ok) return response.json();
  return [];
}

/**
 * create a new post inside a group; null on error
 * @param {string} groupId - group uuid
 * @param {string} content - post text
 * @returns {Promise<object|null>} created post or null
 */
export async function createGroupPost(groupId, content) {
  return postJson(`${API_BASE}/group/${groupId}/post`, {content});
}
