import pool from './pool.js';


// build the jsonb_build_object fragment used in every select
// returns: id, content, date, authorName, authorId, like metadata
// used AI to help plan projection, authorId and likedByCurrentUser
const LIKES_JSON = `COALESCE(p.data->'likes', '[]'::jsonb)`;

/**
 * post projection with caller-specific liked flag expression
 * @param {string} likedExpr - sql boolean expression for likedByCurrentUser
 * @returns {string} sql projection fragment
 */
function postFields(likedExpr) {
  return `jsonb_build_object(
  'id', p.id,
  'content', p.data->>'content',
  'date', p.data->>'date',
  'authorName', u.data->>'name',
  'authorId', p.owner,
  'likeCount', jsonb_array_length(${LIKES_JSON}),
  'likedByCurrentUser', ${likedExpr}
) AS post`;
}

const POST_FIELDS_FOR_FEED = postFields(
    `EXISTS (
      SELECT 1
      FROM jsonb_array_elements_text(${LIKES_JSON}) AS like_user(uid)
      WHERE like_user.uid = $2::text
    )`,
);

const POST_FIELDS_FOR_GROUP = postFields(
    `EXISTS (
      SELECT 1
      FROM jsonb_array_elements_text(${LIKES_JSON}) AS like_user(uid)
      WHERE like_user.uid = $1::text
    )`,
);

/**
 * retrieve all posts visible to the given user
 * a post is visible if:
 *  - user owns it
 *  - public post by another user
 *  - belongs to a group the user is in
 * sort by newest first
 * @param {string} userId - uuid of the authenticated user
 * @returns {Promise<Array<object>>} array of post objects
 * method utilized from A8 workshop
 * derived the logic, used AI to help with SQL logic
 */
export async function retrieve(userId) {
  const {rows} = await pool.query(
      `SELECT * FROM (
         SELECT ${POST_FIELDS_FOR_FEED}
         FROM post p
         JOIN "user" u ON u.id = p.owner
         WHERE p.post IS NULL
           AND p.owner = $1
         UNION
         SELECT ${POST_FIELDS_FOR_FEED}
         FROM post p
         JOIN "user" u ON u.id = p.owner
         WHERE p.post IS NULL
           AND p.owner != $1
           AND p."group" IS NULL
           AND (
             p.data->>'access' IS NULL
             OR p.data->>'access' = 'public'
           )
         UNION
         SELECT ${POST_FIELDS_FOR_FEED}
         FROM post p
         JOIN "user" u ON u.id = p.owner
         WHERE p.post IS NULL
           AND p.owner != $1
           AND p."group" IN (
             SELECT "group" FROM membership
             WHERE "user" = $1
           )
       ) AS feed
       ORDER BY feed.post->>'date' DESC NULLS LAST`,
      [userId, userId],
  );
  return rows.map((r) => r.post);
}

/**
 * retrieve all posts for a single group
 * assume caller has already verified membership
 * @param {string} userId - uuid of requesting user
 * @param {string} groupId - uuid of group
 * @returns {Promise<Array<object>>} array of post objects
 */
export async function retrieveForGroup(userId, groupId) {
  const {rows} = await pool.query(
      `SELECT ${POST_FIELDS_FOR_GROUP}
       FROM post p
       JOIN "user" u ON u.id = p.owner
       WHERE p.post IS NULL
         AND p."group" = $2
       ORDER BY p.data->>'date' DESC NULLS LAST`,
      [userId, groupId],
  );
  return rows.map((r) => r.post);
}

/**
 * fetch a single post by id with full shape including authorId
 * @param {string} postId - uuid of post
 * @param {string|null} [userId] - uuid of requesting user for liked flag
 * @returns {Promise<object|null>} post object or null
 */
export async function findById(postId, userId = null) {
  const likedExpr = userId ?
    `EXISTS (
       SELECT 1
       FROM jsonb_array_elements_text(${LIKES_JSON}) AS like_user(uid)
       WHERE like_user.uid = $2::text
     )` :
    'false';
  const {rows} = await pool.query(
      `SELECT ${postFields(likedExpr)}
       FROM post p
       JOIN "user" u ON u.id = p.owner
       WHERE p.id = $1`,
      userId ? [postId, userId] : [postId],
  );
  return rows.length > 0 ? rows[0].post : null;
}

/**
 * verify a post exists and is owned by the given user
 * used AI to help extract for update/delete
 * @param {string} postId - uuid of post
 * @param {string} userId - uuid of user
 * @returns {Promise<{error: number}|null>} null if ok, error sentinel otherwise
 */
async function checkOwnership(postId, userId) {
  const {rows} = await pool.query(
      `SELECT id, owner FROM post WHERE id = $1`,
      [postId],
  );
  if (rows.length === 0) return {error: 404};
  if (rows[0].owner !== userId) return {error: 403};
  return null;
}

/**
 * insert a post row and return the full shaped post
 * @param {string} userId - uuid of the owner
 * @param {string} content - post content
 * @param {object} [opts] - optional fields: access, groupId
 * @returns {Promise<object>} the created post
 */
async function insertPost(userId, content, opts = {}) {
  const date = new Date().toISOString();
  const data = {content, date, likes: []};
  if (opts.access) data.access = opts.access;

  const groupValue = opts.groupId ?? null;
  const {rows} = await pool.query(
      `INSERT INTO post (owner, "group", data)
       VALUES ($1, $2, $3::jsonb)
       RETURNING id`,
      [userId, groupValue, JSON.stringify(data)],
  );
  return findById(rows[0].id, userId);
}

/**
 * create a new top level post owned by given user
 * @param {string} userId - uuid of the owner
 * @param {string} content - post content
 * @param {string|undefined} access - 'public' or 'private'
 * @returns {Promise<object>} the created post
 */
export async function create(userId, content, access) {
  return insertPost(userId, content, {access});
}

/**
 * create a new post inside a group
 * @param {string} userId - uuid of the owner
 * @param {string} groupId - uuid of the group
 * @param {string} content - post content
 * @returns {Promise<object>} the created post
 */
export async function createForGroup(userId, groupId, content) {
  return insertPost(userId, content, {groupId});
}

/**
 * update content of a post
 * @param {string} postId - uuid of the post
 * @param {string} userId - uuid of the requesting user
 * @param {string} content - new content
 * @returns {Promise<object|{error: number}>} updated post or error object
 */
export async function update(postId, userId, content) {
  const err = await checkOwnership(postId, userId);
  if (err) return err;

  await pool.query(
      `UPDATE post
       SET data = data || jsonb_build_object('content', $1::text)
       WHERE id = $2`,
      [content, postId],
  );
  return findById(postId, userId);
}

/**
 * ensure a post exists and is visible to this user
 * used AI to help plan visibility check for like/unlike
 * @param {string} postId - uuid of post
 * @param {string} userId - uuid of user
 * @returns {Promise<{error: number}|null>} null if visible else 404/403
 */
async function checkVisibility(postId, userId) {
  const {rows} = await pool.query(
      `SELECT owner, "group", data->>'access' AS access
       FROM post
       WHERE id = $1`,
      [postId],
  );
  if (rows.length === 0) return {error: 404};
  const post = rows[0];
  if (post.owner === userId) return null;
  if (!post.group) {
    if (!post.access || post.access === 'public') return null;
    return {error: 403};
  }
  const membership = await pool.query(
      `SELECT 1
       FROM membership
       WHERE "user" = $1 AND "group" = $2`,
      [userId, post.group],
  );
  if (membership.rows.length > 0) return null;
  return {error: 403};
}

/**
 * add user's like to a visible post
 * @param {string} postId - uuid of post
 * @param {string} userId - uuid of user
 * @returns {Promise<object|{error: number}>} updated post or error
 */
export async function like(postId, userId) {
  const err = await checkVisibility(postId, userId);
  if (err) return err;
  await pool.query(
      `UPDATE post
       SET data = jsonb_set(
         data,
         '{likes}',
         (
           SELECT jsonb_agg(uid)
           FROM (
             SELECT DISTINCT uid
             FROM (
               SELECT jsonb_array_elements_text(
                 COALESCE(data->'likes', '[]'::jsonb)
               ) AS uid
               UNION ALL
               SELECT $2::text AS uid
             ) AS combined
           ) AS dedup
         ),
         true
       )
       WHERE id = $1`,
      [postId, userId],
  );
  return findById(postId, userId);
}

/**
 * remove user's like from a visible post
 * @param {string} postId - uuid of post
 * @param {string} userId - uuid of user
 * @returns {Promise<object|{error: number}>} updated post or error
 */
export async function unlike(postId, userId) {
  const err = await checkVisibility(postId, userId);
  if (err) return err;
  await pool.query(
      `UPDATE post
       SET data = jsonb_set(
         data,
         '{likes}',
         COALESCE(
           (
             SELECT jsonb_agg(uid)
             FROM (
               SELECT jsonb_array_elements_text(
                 COALESCE(data->'likes', '[]'::jsonb)
               ) AS uid
             ) AS existing
             WHERE uid <> $2::text
           ),
           '[]'::jsonb
         ),
         true
       )
       WHERE id = $1`,
      [postId, userId],
  );
  return findById(postId, userId);
}

/**
 * delete a post and its replies
 * @param {string} postId - uuid of the post
 * @param {string} userId - uuid of the requesting user
 * @returns {Promise<{success: boolean}|{error: number}>} result or error object
 */
export async function remove(postId, userId) {
  const err = await checkOwnership(postId, userId);
  if (err) return err;

  await pool.query(`DELETE FROM post WHERE post = $1`, [postId]);
  await pool.query(`DELETE FROM post WHERE id = $1`, [postId]);
  return {success: true};
}
