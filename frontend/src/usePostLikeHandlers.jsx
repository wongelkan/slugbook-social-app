import {useCallback} from 'react';

import {replaceIfPresent} from './postStateUtils.jsx';

/**
 * like/unlike handler that updates one post in list state
 * @param {(updater: (prev: Array<object>) => Array<object>) => void} setPosts
 *   posts state setter
 * @param {(key: string) => Promise<object|null>} likeFn - like function
 * @param {(key: string) => Promise<object|null>} unlikeFn - unlike function
 * @returns {{
 *   handleLikeToggle: (key: string, liked: boolean) => Promise<void>
 * }} like toggle handler
 */
export function usePostLikeHandlers(setPosts, likeFn, unlikeFn) {
  const handleLikeToggle = useCallback(async (key, liked) => {
    const updated = liked ? await unlikeFn(key) : await likeFn(key);
    setPosts((prev) => replaceIfPresent(prev, key, updated));
  }, [setPosts, likeFn, unlikeFn]);

  return {handleLikeToggle};
}

