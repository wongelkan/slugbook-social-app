import {useContext} from 'react';
import {Typography, CircularProgress} from '@mui/material';

import {AppContext} from './App.jsx';
import AppLayoutWithDrawer from './AppLayoutWithDrawer.jsx';
import NewPostForm from './NewPostForm.jsx';
import PostList from './PostList.jsx';
import {fetchPosts, createPost, updatePost, deletePost} from './postsModel.jsx';
import {likePost, unlikePost} from './likesModel.jsx';
import {getUser} from './loginModel.jsx';
import {usePostCrudHandlers} from './usePostCrudHandlers.jsx';
import {usePostLikeHandlers} from './usePostLikeHandlers.jsx';
import {useGroupsAndPosts} from './useGroupsAndPosts.jsx';
import {useDrawerState} from './useDrawerState.jsx';
import {useSavedPostsToggle} from './useSavedPostsToggle.jsx';

/**
 * home feed with posts and groups sidebar, supports create, edit, delete
 * @returns {import('react').ReactNode} main content and drawer
 */
function HomePage() {
  const {token, isDesktop = true} = useContext(AppContext);
  const {mobileOpen, onDrawerToggle} = useDrawerState();
  const {posts, setPosts, groups, loading} = useGroupsAndPosts(
      fetchPosts,
      [],
  );

  const currentUser = getUser();
  const {savedKeys, onSaveToggle} = useSavedPostsToggle(token);

  const {handleCreate, handleEdit, handleDelete} = usePostCrudHandlers(
      setPosts,
      createPost,
      updatePost,
      deletePost,
  );
  const {handleLikeToggle} = usePostLikeHandlers(
      setPosts,
      likePost,
      unlikePost,
  );

  return (
    <AppLayoutWithDrawer
      isDesktop={isDesktop}
      mobileOpen={mobileOpen}
      onDrawerToggle={onDrawerToggle}
      groups={groups}
    >
      <Typography
        variant="h5"
        sx={{mb: 2, fontFamily: '"Brush Script MT", cursive'}}
      >
        Home
      </Typography>
      <NewPostForm onSubmit={handleCreate} />
      {loading ? (
        <CircularProgress />
      ) : posts.length === 0 ? (
        <Typography color="text.secondary">No posts yet.</Typography>
      ) : (
        <PostList
          posts={posts}
          currentUser={currentUser}
          onEdit={handleEdit}
          onDelete={handleDelete}
          savedKeys={savedKeys}
          onSaveToggle={onSaveToggle}
          onLikeToggle={handleLikeToggle}
        />
      )}
    </AppLayoutWithDrawer>
  );
}
export default HomePage;
