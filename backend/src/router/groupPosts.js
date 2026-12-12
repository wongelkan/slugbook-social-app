import {retrieveForGroup, createForGroup} from '../model/post.model.js';
import {isMemberOfGroup} from '../model/group.model.js';

/**
 * check membership and return 403 if not a member
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {string} groupId - group uuid
 * @returns {Promise<boolean>} true if member, false if 403 was sent
 */
async function requireMembership(req, res, groupId) {
  const member = await isMemberOfGroup(req.user.id, groupId);
  if (!member) {
    res.status(403).json({message: 'Forbidden'});
    return false;
  }
  return true;
}

/**
 * posts for a group, 403 if user not a member
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 200 json posts or 403
 */
export async function getGroupPosts(req, res) {
  if (!await requireMembership(req, res, req.params.id)) return;
  const posts = await retrieveForGroup(req.user.id, req.params.id);
  res.status(200).json(posts);
}

/**
 * create a post in a group, 403 if not a member
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>} 201 json post or 403
 */
export async function createGroupPost(req, res) {
  if (!await requireMembership(req, res, req.params.id)) return;
  const post = await createForGroup(
      req.user.id, req.params.id, req.body.content,
  );
  res.status(201).json(post);
}

