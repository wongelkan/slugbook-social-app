import {useContext} from 'react';
import PropTypes from 'prop-types';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import {useNavigate} from 'react-router-dom';
import {AppContext} from './App.jsx';
import {logout} from './loginModel.jsx';

/**
 * app bar: slugbook title, optional menu and back, logout
 * @param {object} props - onMenuClick, onBack
 * @returns {import('react').ReactNode} app bar ui
 */
function ViewHeader(props) {
  const {onMenuClick, onBack} = props;
  const {setToken} = useContext(AppContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    setToken(null);
    logout();
    navigate('/login');
  };

  return (
    <AppBar position="fixed">
      <Toolbar>
        {/* hamburger when parent passes handler (mobile); hidden on desktop */}
        {onMenuClick && (
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open navigation"
            onClick={onMenuClick}
            sx={{mr: 2, display: {sm: 'none'}}}
          >
            <MenuIcon />
          </IconButton>
        )}
        {onBack && (
          <IconButton
            edge="start"
            color="inherit"
            aria-label="go back"
            onClick={onBack}
            sx={{mr: 1}}
          >
            <ArrowBackIcon />
          </IconButton>
        )}
        <Typography
          variant="h4"
          component="div"
          sx={{
            flexGrow: 1,
            fontSize: {xs: '1.25rem', sm: '2.125rem'},
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          <Box
            component="span"
            sx={{fontFamily: '"Brush Script MT", cursive'}}
          >
            Slugbook
          </Box>
        </Typography>
        <Button
          color="inherit"
          onClick={handleLogout}
          sx={{fontFamily: 'Georgia, serif'}}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
}
ViewHeader.propTypes = {
  onMenuClick: PropTypes.func,
  onBack: PropTypes.func,
};

export default ViewHeader;
