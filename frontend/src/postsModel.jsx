import {API_BASE, authHeader, postJson} from './apiUtils.jsx';

/**
 * home feed posts (own, public, group), empty array on error
 * @returns {Promise<Array>} list of posts
 */
export async function fetchPosts() {
  const response = await fetch(`${API_BASE}/post`, {
    headers: authHeader(),
  });
  if (response.ok) return response.json();
  return [];
}

/**
 * create a new top-level post, null on error
 * @param {string} content - post text
 * @param {string} access - 'public' or 'private'
 * @returns {Promise<object|null>} created post or null
 */
export async function createPost(content, access) {
  return postJson(`${API_BASE}/post`, {content, access});
}

/**
 * update content of an existing post, null on error
 * @param {string} postId - uuid of the post
 * @param {string} content - new content
 * @returns {Promise<object|null>} updated post or null
 */
export async function updatePost(postId, content) {
  const response = await fetch(`${API_BASE}/post/${postId}`, {
    method: 'PUT',
    headers: {...authHeader(), 'Content-Type': 'application/json'},
    body: JSON.stringify({content}),
  });
  if (response.ok) return response.json();
  return null;
}

/**
 * delete a post by id, false on error
 * @param {string} postId - uuid of the post
 * @returns {Promise<boolean>} true on success
 */
export async function deletePost(postId) {
  const response = await fetch(`${API_BASE}/post/${postId}`, {
    method: 'DELETE',
    headers: authHeader(),
  });
  return response.ok;
}
