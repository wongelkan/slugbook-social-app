import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import {Link as RouterLink} from 'react-router-dom';

const DRAWER_WIDTH = 240;

/**
 * sidebar content: groups heading and list of group links
 * @param {{ groups: Array<{id: string, name: string}> }} props
 */

/**
 * sidebar list of groups with router links
 * @param {object} root0 - props
 * @param {Array} root0.groups - list of group objects
 * @returns {import('react').ReactNode} list of group links
 */
function GroupsSidebar({groups}) {
  return (
    <Box sx={{width: DRAWER_WIDTH, fontFamily: 'Georgia, serif'}}>
      <Box sx={{p: 2}}>
        <Typography
          variant="h5"
          sx={{mb: 1, fontFamily: '"Brush Script MT", cursive'}}
        >
          Your Groups
        </Typography>
        <List>
          <ListItem disablePadding>
            <ListItemButton component={RouterLink} to="/saved">
              <ListItemIcon>
                <BookmarkIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Saved Posts" />
            </ListItemButton>
          </ListItem>
        </List>
        {groups.length === 0 ? (
          <Typography color="text.secondary">
            No groups yet.
          </Typography>
        ) : (
          <List>
            {groups.map((group) => (
              <ListItem key={group.id} disablePadding>
                <ListItemButton
                  component={RouterLink}
                  to={`/groups/${group.id}`}
                >
                  <ListItemIcon>
                    <GroupIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={group.name} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
}
GroupsSidebar.propTypes = {
  groups: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
      }),
  ).isRequired,
};

export {GroupsSidebar, DRAWER_WIDTH};
