import {useContext} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Typography, CircularProgress} from '@mui/material';

import {AppContext} from './App.jsx';
import AppLayoutWithDrawer from './AppLayoutWithDrawer.jsx';
import NewPostForm from './NewPostForm.jsx';
import PostList from './PostList.jsx';
import {fetchGroupPosts, createGroupPost} from './groupPostsModel.jsx';
import {updatePost, deletePost} from './postsModel.jsx';
import {likePost, unlikePost} from './likesModel.jsx';
import {useSavedPostsToggle} from './useSavedPostsToggle.jsx';
import {useDrawerState} from './useDrawerState.jsx';
import {useGroupsAndPosts} from './useGroupsAndPosts.jsx';
import {usePostLikeHandlers} from './usePostLikeHandlers.jsx';
import {usePostCrudHandlers} from './usePostCrudHandlers.jsx';
import {getUser} from './loginModel.jsx';

/**
 * group posts page with sidebar, back nav, and new post form
 * @returns {import('react').ReactNode} group feed and drawer
 */
function GroupPostsPage() {
  const {token, isDesktop = true} = useContext(AppContext);
  const {id: groupId} = useParams();
  const navigate = useNavigate();
  const {mobileOpen, onDrawerToggle} = useDrawerState();
  const load = () => fetchGroupPosts(groupId);
  const {posts, setPosts, groups, loading} = useGroupsAndPosts(
      load,
      [groupId],
  );

  const currentUser = getUser();
  const {savedKeys, onSaveToggle} = useSavedPostsToggle(token);

  const createInGroup = async (content) => createGroupPost(groupId, content);
  const {handleCreate, handleEdit, handleDelete} = usePostCrudHandlers(
      setPosts,
      createInGroup,
      updatePost,
      deletePost,
  );
  const {handleLikeToggle} = usePostLikeHandlers(
      setPosts,
      likePost,
      unlikePost,
  );

  const currentGroup = groups.find((g) => g['id'] === groupId);
  const groupName = currentGroup ? currentGroup.name : 'Group Posts';

  return (
    <AppLayoutWithDrawer
      isDesktop={isDesktop}
      mobileOpen={mobileOpen}
      onDrawerToggle={onDrawerToggle}
      groups={groups}
      onBack={() => navigate('/')}
    >
      <Typography variant="h6" sx={{mb: 2, fontFamily: 'Georgia, serif'}}>
        {groupName}
      </Typography>
      <NewPostForm onSubmit={handleCreate} showAccess={false} />
      {loading ? (
        <CircularProgress />
      ) : posts.length === 0 ? (
        <Typography color="text.secondary">
          No posts in this group.
        </Typography>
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

export default GroupPostsPage;
