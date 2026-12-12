import {useContext} from 'react';
import {useNavigate} from 'react-router-dom';
import {Typography, CircularProgress} from '@mui/material';

import {AppContext} from './App.jsx';
import AppLayoutWithDrawer from './AppLayoutWithDrawer.jsx';
import PostList from './PostList.jsx';
import {getSaved, unsavePost} from './savedPostsModel.jsx';
import {getUser} from './loginModel.jsx';
import {useGroupsAndPosts} from './useGroupsAndPosts.jsx';
import {useDrawerState} from './useDrawerState.jsx';

/**
 * saved posts page for authenticated user
 * @returns {import('react').ReactNode} saved posts view
 */
function SavedPostsPage() {
  const {token, isDesktop = true} = useContext(AppContext);
  const navigate = useNavigate();
  const {mobileOpen, onDrawerToggle} = useDrawerState();
  const load = () => getSaved(token);
  const {posts, setPosts, groups, loading} = useGroupsAndPosts(
      load,
      [token],
  );

  const currentUser = getUser();

  const savedKeys = new Set(posts.map((p) => p.id));

  const handleToggle = async (key) => {
    const ok = await unsavePost(token, key);
    if (ok) setPosts((prev) => prev.filter((p) => !Object.is(p.id, key)));
  };

  return (
    <AppLayoutWithDrawer
      isDesktop={isDesktop}
      mobileOpen={mobileOpen}
      onDrawerToggle={onDrawerToggle}
      groups={groups}
      onBack={() => navigate('/')}
    >
      <Typography variant="h6" sx={{mb: 2, fontFamily: 'Georgia, serif'}}>
        Saved Posts
      </Typography>
      {loading ? (
        <CircularProgress />
      ) : posts.length === 0 ? (
        <Typography color="text.secondary">No saved posts yet.</Typography>
      ) : (
        <PostList
          posts={posts}
          currentUser={currentUser}
          onEdit={undefined}
          onDelete={undefined}
          savedKeys={savedKeys}
          onSaveToggle={handleToggle}
        />
      )}
    </AppLayoutWithDrawer>
  );
}

export default SavedPostsPage;

