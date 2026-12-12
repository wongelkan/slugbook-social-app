import pool from './pool.js';

/**
 * retrieve all groups specified user is member of
 * @param {string} userId - uuid of authenticated user
 * @returns {Promise<Array<{id: string, name: string}>>} groups
 */
// groups all user is a member of (join membership table and name)
export async function retrieveForUser(userId) {
  const {rows} = await pool.query(
      `SELECT g.data || jsonb_build_object('id', g.id) AS group
       FROM "group" g
       JOIN membership m ON m."group" = g.id
       WHERE m."user" = $1
       ORDER BY g.data->>'name' ASC`,
      [userId],
  );
  return rows.map((r) => r.group);
}

/**
 * checks whether a user is a member of a given group
 * @param {string} userId - uuid of authenticated user
 * @param {string} groupId - uuid of group
 * @returns {Promise<boolean>} true if user is member of group
 */
// membership check for group-posts route, 403 if not
export async function isMemberOfGroup(userId, groupId) {
  const {rows} = await pool.query(
      `SELECT 1
       FROM membership
       WHERE "user" = $1 AND "group" = $2
       LIMIT 1`,
      [userId, groupId],
  );
  return rows.length > 0;
}


