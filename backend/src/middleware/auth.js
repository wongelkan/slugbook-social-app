import {verify} from '../model/auth.model.js';
import {retrieveById} from '../model/user.model.js';

/**
 * express middleware that verifies Bearer JWT in Authorization header
 * attaches decoded user to req.user on success
 * respond 401 on missing, malformed, or invalid token
 * @param {object} req - express request
 * @param {object} res - express response
 * @param {import('express').NextFunction} next - express next middleware
 * @returns {void}
 */
export async function checkAuth(req, res, next) {
  try {
    const auth = req.headers['authorization'];
    // expect "Bearer <token>" so can split and take the token part
    if (!auth || !auth.startsWith('Bearer ')) {
      res.status(401).json({message: 'Unauthorized'});
      return;
    }
    const token = auth.split(' ')[1];
    const payload = verify(token);
    // token valid but user may be deleted; load user so routes have full object
    const user = await retrieveById(payload.id);
    if (!user) {
      res.status(401).json({message: 'Unauthorized'});
      return;
    }
    req.user = user;
    next();
  } catch {
    // expired/bad signature/malformed treat same as unauthorized
    res.status(401).json({message: 'Unauthorized'});
  }
}
