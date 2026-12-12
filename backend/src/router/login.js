import * as userModel from '../model/user.model.js';
import * as authModel from '../model/auth.model.js';

/**
 * @param {object} req - express request
 * @param {object} res - express response
 * @returns {void}
 */
// validate credentials then return JWT with id and name for protected routes
export async function login(req, res) {
  const {email, password} = req.body;
  const user = await userModel.retrieveByCredentials(email, password);
  if (user) {
    const accessToken = authModel.sign({id: user.id, name: user.name});
    return res.status(200).json({name: user.name, accessToken});
  }
  return res.status(401).json({message: 'Invalid credentials', errors: []});
}
