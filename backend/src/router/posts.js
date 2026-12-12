import {
  retrieve, create, update, remove, like, unlike,
} from '../model/post.model.js';

/**
 * send 403 or 404 json if result carries a model-level error
 * used AI to extract shared handling and fit into router
 * @param {object} res - express response
 * @param {{error: number}|object} result - model result
 * @returns {boolean} true if an error response was sent
 */
function sendModelError(res, result) {
  if (result?.error === 404) {
    res.status(404).json({message: 'Post not found'});
    return true;
  }
  if (result?.error === 403) {
    res.status(403).json({message: 'Forbidden'});
    return true;
  }
  return false;
}

/**
 * all posts visible to this user (own, public, group)
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 json posts, 401 if not authenticated
 */
export async function getPosts(req, res) {
  const posts = await retrieve(req.user.id);
  res.status(200).json(posts);
}

/**
 * create a new top-level post owned by the authenticated user
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 201 json post
 */
export async function createPost(req, res) {
  const {content, access} = req.body;
  const post = await create(req.user.id, content, access);
  res.status(201).json(post);
}

/**
 * update content of a post; 403 if not owner, 404 if not found
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 updated post, 403/404 on error
 */
export async function updatePost(req, res) {
  const result = await update(req.params.id, req.user.id, req.body.content);
  if (!sendModelError(res, result)) {
    res.status(200).json(result);
  }
}

/**
 * delete a post; 403 if not owner, 404 if not found
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 204 on success, 403/404 on error
 */
export async function deletePost(req, res) {
  const result = await remove(req.params.id, req.user.id);
  if (!sendModelError(res, result)) {
    res.status(204).send();
  }
}

/**
 * like a visible post as the authenticated user
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 updated post or 403/404
 */
export async function likePost(req, res) {
  const result = await like(req.params.id, req.user.id);
  if (!sendModelError(res, result)) {
    res.status(200).json(result);
  }
}

/**
 * remove authenticated user's like from a visible post
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 updated post or 403/404
 */
export async function unlikePost(req, res) {
  const result = await unlike(req.params.id, req.user.id);
  if (!sendModelError(res, result)) {
    res.status(200).json(result);
  }
}
