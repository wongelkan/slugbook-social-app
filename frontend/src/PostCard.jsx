import {useState} from 'react';
import PropTypes from 'prop-types';
import {
  Box, Typography, Card, CardContent,
  Avatar, IconButton, Button, TextField,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import {postShape} from './postPropTypes.jsx';

/**
 * format iso date string for display
 * @param {string} iso - iso date string
 * @returns {string} localized date string
 */
function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

/**
 * single post card with optional inline edit and delete actions
 * @param {object} props - component props
 * @param {object} props.post - post shape with id, content, date, author fields
 * @param {boolean} [props.showDate] - whether to show date
 * @param {(id: string, content: string) => void} [props.onEdit] - edit handler
 * @param {(id: string) => void} [props.onDelete] - delete handler
 * @param {boolean} [props.isSaved] - whether post is saved
 * @param {(id: string) => void} [props.onSaveToggle] - save toggle handler
 * @param {number} [props.likeCount] - total likes count
 * @param {boolean} [props.likedByCurrentUser] - whether current user liked it
 * @param {(id: string, liked: boolean) => void} [props.onLikeToggle]
 *   like toggle handler
 * @returns {import('react').ReactElement} rendered card
 */
// MUI Card + CardContent:
// https://mui.com/material-ui/react-card/
// PropTypes.shape validation pattern from lecture 06
function PostCard({post, showDate = false, onEdit, onDelete,
  isSaved = false, onSaveToggle, likeCount = 0, likedByCurrentUser = false,
  onLikeToggle}) {
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);

  const handleSave = () => {
    onEdit(post.id, editContent);
    setEditing(false);
  };

  const handleCancel = () => {
    setEditContent(post.content);
    setEditing(false);
  };

  return (
    <Card variant="outlined" sx={{mb: 2}}>
      <CardContent>
        <Box sx={{display: 'flex', alignItems: 'center', mb: 1}}>
          <Avatar sx={{width: 32, height: 32, mr: 1}}>
            <PersonIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              {post.authorName}
            </Typography>
            {showDate && (
              <Typography variant="caption" color="text.secondary">
                {formatDate(post.date)}
              </Typography>
            )}
          </Box>
        </Box>
        {editing ? (
          <Box>
            <TextField
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              inputProps={{'aria-label': 'edit post content'}}
              multiline
              fullWidth
            />
            <Box sx={{mt: 1}}>
              <Button onClick={handleSave} size="small">Save</Button>
              <Button onClick={handleCancel} size="small">Cancel</Button>
            </Box>
          </Box>
        ) : (
          <Box>
            <Typography variant="body1" sx={{mt: 1}}>
              {post.content}
            </Typography>
            {(onEdit || onDelete || onSaveToggle || onLikeToggle) && (
              <Box sx={{display: 'flex', justifyContent: 'flex-end', gap: 0.5}}>
                {onLikeToggle && (
                  <Button
                    aria-label={
                      likedByCurrentUser ? 'unlike post' : 'like post'
                    }
                    onClick={() => onLikeToggle(post.id, likedByCurrentUser)}
                    size="small"
                    startIcon={likedByCurrentUser ? (
                      <ThumbUpIcon fontSize="small" />
                    ) : (
                      <ThumbUpOffAltIcon fontSize="small" />
                    )}
                  >
                    {likeCount}
                  </Button>
                )}
                {onSaveToggle && (
                  <IconButton
                    aria-label={isSaved ? 'unsave post' : 'save post'}
                    onClick={() => onSaveToggle(post.id)}
                    size="small"
                  >
                    {isSaved ? (
                      <BookmarkIcon fontSize="small" />
                    ) : (
                      <BookmarkBorderIcon fontSize="small" />
                    )}
                  </IconButton>
                )}
                {onEdit && (
                  <IconButton
                    aria-label="edit post"
                    onClick={() => setEditing(true)}
                    size="small"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                )}
                {onDelete && (
                  <IconButton
                    aria-label="delete post"
                    onClick={() => onDelete(post.id)}
                    size="small"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                )}
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
PostCard.propTypes = {
  post: postShape.isRequired,
  showDate: PropTypes.bool,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  isSaved: PropTypes.bool,
  onSaveToggle: PropTypes.func,
  likeCount: PropTypes.number,
  likedByCurrentUser: PropTypes.bool,
  onLikeToggle: PropTypes.func,
};

export default PostCard;
