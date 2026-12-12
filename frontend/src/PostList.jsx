import PropTypes from 'prop-types';

import PostCard from './PostCard.jsx';
import {postShape, userShape} from './postPropTypes.jsx';

/**
 * list of posts rendered as PostCards
 * @param {object} props - component props
 * @param {Array<object>} props.posts - posts array
 * @param {{id: string, name: string}|null} [props.currentUser] - user identity
 * @param {(id: string, content: string) => void} [props.onEdit] - edit handler
 * @param {(id: string) => void} [props.onDelete] - delete handler
 * @param {Set<string>} [props.savedKeys] - saved post ids
 * @param {(id: string) => void} [props.onSaveToggle] - toggle handler
 * @param {(id: string, liked: boolean) => void} [props.onLikeToggle]
 *   like toggle handler
 * @returns {import('react').ReactElement} rendered list
 */
function PostList({posts, currentUser = null, onEdit, onDelete,
  savedKeys, onSaveToggle, onLikeToggle}) {
  return (
    <>
      {posts.map((post) => {
        const isOwner = Boolean(currentUser) &&
          Object.is(post.authorId, currentUser.id);
        const isSaved = Boolean(savedKeys) && savedKeys.has(post.id);
        return (
          <PostCard
            key={post.id}
            post={post}
            showDate
            onEdit={isOwner ? onEdit : undefined}
            onDelete={isOwner ? onDelete : undefined}
            isSaved={isSaved}
            onSaveToggle={onSaveToggle}
            likeCount={post.likeCount ?? 0}
            likedByCurrentUser={Boolean(post.likedByCurrentUser)}
            onLikeToggle={onLikeToggle}
          />
        );
      })}
    </>
  );
}

PostList.propTypes = {
  posts: PropTypes.arrayOf(postShape).isRequired,
  currentUser: userShape,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  savedKeys: PropTypes.instanceOf(Set),
  onSaveToggle: PropTypes.func,
  onLikeToggle: PropTypes.func,
};

export default PostList;

