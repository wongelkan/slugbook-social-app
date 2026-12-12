// shared post and user proptypes

import PropTypes from 'prop-types';

export const postShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  content: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  authorName: PropTypes.string.isRequired,
  authorId: PropTypes.string.isRequired,
  likeCount: PropTypes.number,
  likedByCurrentUser: PropTypes.bool,
});

export const userShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
});

