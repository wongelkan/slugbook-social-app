import pool from './pool.js';

// used AI for match saved post shape to feed logic
const POST_JSON = `jsonb_build_object(
  'id', p.id,
  'content', p.data->>'content',
  'date', p.data->>'date',
  'authorName', u.data->>'name',
  'authorId', p.owner,
  'likeCount', jsonb_array_length(COALESCE(p.data->'likes', '[]'::jsonb)),
  'likedByCurrentUser', EXISTS (
    SELECT 1
    FROM jsonb_array_elements_text(
      COALESCE(p.data->'likes', '[]'::jsonb)
    ) AS like_user(uid)
    WHERE like_user.uid = $2::text
  )
) AS post`;

/**
 * all posts saved by the given user, newest first
 * @param {string} userId - uuid of user
 * @returns {Promise<Array<object>>} saved posts
 */
export async function getSaved(userId) {
  const {rows} = await pool.query(
      `SELECT ${POST_JSON}
       FROM saved_post s
       JOIN post p ON p.id = s.post
       JOIN "user" u ON u.id = p.owner
       WHERE s."user" = $1
       ORDER BY p.data->>'date' DESC NULLS LAST`,
      [userId, userId],
  );
  return rows.map((r) => r.post);
}

/**
 * check if a post exists
 * @param {string} postId - uuid of post
 * @returns {Promise<boolean>} true if exists
 */
async function postExists(postId) {
  const {rows} = await pool.query(
      `SELECT 1 FROM post WHERE id = $1`,
      [postId],
  );
  return rows.length > 0;
}

/**
 * check if a post is visible to a user (own, public, or member group)
 * @param {string} userId - uuid of user
 * @param {string} postId - uuid of post
 * @returns {Promise<boolean>} true if visible
 */
async function isVisibleToUser(userId, postId) {
  const {rows} = await pool.query(
      `SELECT 1
       FROM post p
       WHERE p.id = $2
         AND (
           p.owner = $1
           OR (
             p."group" IS NULL
             AND (
               p.data->>'access' IS NULL
               OR p.data->>'access' = 'public'
             )
           )
           OR (
             p."group" IN (
               SELECT "group" FROM membership
               WHERE "user" = $1
             )
           )
         )`,
      [userId, postId],
  );
  return rows.length > 0;
}

/**
 * save a visible post for the user
 * @param {string} userId - uuid of user
 * @param {string} postId - uuid of post
 * @returns {Promise<{ok: boolean}|{error: number}>} ok or error
 */
export async function save(userId, postId) {
  if (!await postExists(postId)) return {error: 404};
  if (!await isVisibleToUser(userId, postId)) return {error: 403};
  const {rows} = await pool.query(
      `INSERT INTO saved_post ("user", "post")
       VALUES ($1, $2)
       ON CONFLICT ("user", "post") DO NOTHING
       RETURNING "post"`,
      [userId, postId],
  );
  if (rows.length === 0) return {error: 409};
  return {ok: true};
}

/**
 * remove a saved post mapping
 * @param {string} userId - uuid of user
 * @param {string} postId - uuid of post
 * @returns {Promise<{ok: boolean}|{error: number}>} ok or error
 */
export async function unsave(userId, postId) {
  const {rowCount} = await pool.query(
      `DELETE FROM saved_post
       WHERE "user" = $1 AND "post" = $2`,
      [userId, postId],
  );
  if (rowCount === 0) return {error: 404};
  return {ok: true};
}

