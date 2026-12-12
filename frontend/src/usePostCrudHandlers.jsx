import {useCallback} from 'react';

import {
  prependIfPresent, replaceIfPresent, removeIfOk,
} from './postStateUtils.jsx';

/**
 * create/edit/delete handlers that update a posts state array
 * @param {(updater: (prev: Array<object>) => Array<object>) => void} setPosts
 *   posts state setter
 * @param {(...args: Array<string>) => Promise<object|null>} createFn
 *   create function
 * @param {(key: string, content: string) => Promise<object|null>} updateFn
 *   update function
 * @param {(key: string) => Promise<boolean>} deleteFn
 *   delete function
 * @returns {{
 *   handleCreate: (...args: Array<string>) => Promise<void>,
 *   handleEdit: (key: string, content: string) => Promise<void>,
 *   handleDelete: (key: string) => Promise<void>,
 * }} handlers
 */
export function usePostCrudHandlers(setPosts, createFn, updateFn, deleteFn) {
  const handleCreate = useCallback(async (...args) => {
    const created = await createFn(...args);
    setPosts((prev) => prependIfPresent(prev, created));
  }, [createFn, setPosts]);

  const handleEdit = useCallback(async (key, content) => {
    const updated = await updateFn(key, content);
    setPosts((prev) => replaceIfPresent(prev, key, updated));
  }, [setPosts, updateFn]);

  const handleDelete = useCallback(async (key) => {
    const ok = await deleteFn(key);
    setPosts((prev) => removeIfOk(prev, key, ok));
  }, [deleteFn, setPosts]);

  return {handleCreate, handleEdit, handleDelete};
}

