/**
 * new post if it exists
 * @param {Array<object>} prev - current posts
 * @param {object|null} next - new post or null
 * @returns {Array<object>} updated posts
 */
export function prependIfPresent(prev, next) {
  return next ? [next, ...prev] : prev;
}

/**
 * replace matching post by id if update exists
 * @param {Array<object>} prev - current posts
 * @param {string} key - post uuid
 * @param {object|null} updated - updated post or null
 * @returns {Array<object>} updated posts
 */
export function replaceIfPresent(prev, key, updated) {
  if (!updated) return prev;
  return prev.map((p) => Object.is(p.id, key) ? updated : p);
}

/**
 * remove matching post by id if ok is true
 * @param {Array<object>} prev - current posts
 * @param {string} key - post uuid
 * @param {boolean} ok - whether delete succeeded
 * @returns {Array<object>} updated posts
 */
export function removeIfOk(prev, key, ok) {
  if (!ok) return prev;
  return prev.filter((p) => !Object.is(p.id, key));
}

