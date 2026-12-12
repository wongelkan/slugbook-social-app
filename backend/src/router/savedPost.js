import {getSaved, save, unsave} from '../model/savedPost.model.js';

/**
 * saved posts for the authenticated user
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 with json array
 */
export async function getSavedPosts(req, res) {
  const posts = await getSaved(req.user.id);
  res.status(200).json(posts);
}

/**
 * save a post for this user
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 201 or error
 */
export async function savePost(req, res) {
  const result = await save(req.user.id, req.params.postId);
  if (result?.error === 404) {
    res.status(404).json({message: 'Post not found'});
    return;
  }
  if (result?.error === 403) {
    res.status(403).json({message: 'Forbidden'});
    return;
  }
  if (result?.error === 409) {
    res.status(409).json({message: 'Already saved'});
    return;
  }
  res.status(201).send();
}

/**
 * unsave a post for this user
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 204 or error
 */
export async function unsavePost(req, res) {
  const result = await unsave(req.user.id, req.params.postId);
  if (result?.error === 404) {
    res.status(404).json({message: 'Not saved'});
    return;
  }
  res.status(204).send();
}

