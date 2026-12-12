import {useCallback, useEffect, useState} from 'react';

import {getSaved, savePost, unsavePost} from './savedPostsModel.jsx';

/**
 * load and mutate saved post ids for the current user token
 * @param {string} token - bearer token
 * @returns {{
 *   savedKeys: Set<string>,
 *   onSaveToggle: (id: string) => Promise<void>
 * }} saved ids and toggle handler
 */
export function useSavedPostsToggle(token) {
  const [savedKeys, setSavedKeys] = useState(new Set());

  useEffect(() => {
    let mounted = true;
    getSaved(token).then((saved) => {
      // used AI to add mounted guard and fit here
      if (mounted) {
        const ids = saved.map((p) => p.id);
        setSavedKeys(new Set(ids));
      }
    });
    return () => {
      mounted = false;
    };
  }, [token]);

  const onSaveToggle = useCallback(async (key) => {
    if (savedKeys.has(key)) {
      const ok = await unsavePost(token, key);
      if (ok) {
        setSavedKeys((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }
      return;
    }

    const ok = await savePost(token, key);
    if (ok) {
      setSavedKeys((prev) => new Set([...prev, key]));
    }
  }, [savedKeys, token]);

  return {savedKeys, onSaveToggle};
}

