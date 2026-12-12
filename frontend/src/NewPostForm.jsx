import {useState} from 'react';
import PropTypes from 'prop-types';
import {
  Box, Card, CardContent, TextField,
  Button, Select, MenuItem,
} from '@mui/material';

/**
 * form for composing and submitting a new post
 * @param {object} props - component props
 * @param {(content: string, access?: string) => void} props.onSubmit - submit
 * @param {boolean} [props.showAccess] - show public/private selector
 * @returns {import('react').ReactElement} new post form
 */
function NewPostForm({onSubmit, showAccess = true}) {
  const [content, setContent] = useState('');
  const [access, setAccess] = useState('public');

  const handleSubmit = () => {
    onSubmit(content, showAccess ? access : undefined);
    setContent('');
  };

  return (
    <Card variant="outlined" sx={{mb: 3}}>
      <CardContent>
        <TextField
          value={content}
          onChange={(e) => setContent(e.target.value)}
          inputProps={{'aria-label': 'post content'}}
          placeholder="What's on your mind?"
          multiline
          minRows={2}
          fullWidth
        />
        <Box sx={{display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', mt: 1}}>
          {showAccess && (
            <Select
              value={access}
              onChange={(e) => setAccess(e.target.value)}
              size="small"
              inputProps={{'aria-label': 'post visibility'}}
            >
              <MenuItem value="public">Public</MenuItem>
              <MenuItem value="private">Private</MenuItem>
            </Select>
          )}
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={!content.trim()}
            sx={showAccess ? {} : {ml: 'auto'}}
          >
            Post
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
NewPostForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  showAccess: PropTypes.bool,
};

export default NewPostForm;
