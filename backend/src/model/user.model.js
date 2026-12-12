import bcrypt from 'bcrypt';
import pool from './pool.js';

/**
 * strip password and email before sending user to client
 * @param {object|undefined|null} user - user object or falsy
 * @returns {object|undefined} stripped user or undefined
 */
export function strip(user) {
  if (!user) return undefined;
  const stripped = {...user};
  delete stripped.password;
  delete stripped.email;
  return stripped;
}

/**
 * match email and password using bcrypt in Node
 * @param {string} email - user email
 * @param {string} password - plain password
 * @returns {Promise<object|undefined>} user without secrets or undefined
 */
export async function retrieveByCredentials(email, password) {
  const {rows} = await pool.query(
      `SELECT data || jsonb_build_object('id', id) AS member
       FROM "user"
       WHERE data->>'email' = $1`,
      [email],
  );
  const user = rows[0]?.member;
  if (user && bcrypt.compareSync(password, user.password)) {
    return strip(user);
  }
  return undefined;
}

/**
 * get user by id for auth middleware, strip sensitive fields
 * @param {string} id - user uuid
 * @returns {Promise<object|undefined>} user without secrets or undefined
 */
export async function retrieveById(id) {
  const {rows} = await pool.query(
      `SELECT data || jsonb_build_object('id', id) AS member
       FROM "user" WHERE id = $1`,
      [id],
  );
  const user = rows[0]?.member;
  return user ? strip(user) : undefined;
}
