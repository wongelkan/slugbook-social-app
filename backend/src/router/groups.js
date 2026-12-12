import {retrieveForUser} from '../model/group.model.js';

/**
 * list groups the authenticated user is in
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {Promise<void>}
 */
export async function getGroups(req, res) {
  const groups = await retrieveForUser(req.user.id);
  res.status(200).json(groups);
}

