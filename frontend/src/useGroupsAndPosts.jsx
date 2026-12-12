import {useEffect, useState} from 'react';

import {fetchGroups} from './groupsModel.jsx';

/**
 * load groups and posts data together
 * @param {() => Promise<Array>} loadPosts - async posts loader
 * @param {Array<string>} deps - effect dependency list
 * @returns {{
 *   posts: Array,
 *   setPosts: (fn: (prev: Array<object>) => Array<object>) => void,
 *   groups: Array,
 *   loading: boolean,
 * }} posts and groups state
 */
export function useGroupsAndPosts(loadPosts, deps) {
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([loadPosts(), fetchGroups()])
        .then(([postData, groupData]) => {
          setPosts(postData);
          setGroups(groupData);
          setLoading(false);
        });
    // deps are supplied by caller (token, group id, etc.)
  }, deps);

  return {posts, setPosts, groups, loading};
}

