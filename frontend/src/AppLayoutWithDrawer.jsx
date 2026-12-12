import PropTypes from 'prop-types';
import {Box, Drawer, Container} from '@mui/material';

import ViewHeader from './viewHeader.jsx';
import {GroupsSidebar, DRAWER_WIDTH} from './GroupsSidebar.jsx';

/**
 * layout with header, groups sidebar (temp + permanent drawers), main content
 * @param {object} props - component props
 * @param {boolean} props.isDesktop - whether desktop layout
 * @param {boolean} props.mobileOpen - mobile drawer open state
 * @param {() => void} props.onDrawerToggle - toggle drawer
 * @param {Array<{id: string, name: string}>} props.groups - groups for sidebar
 * @param {import('react').ReactNode} props.children - main content
 * @param {() => void} [props.onBack] - optional back handler
 * @returns {import('react').ReactElement} layout with header, sidebar, main
 */
// MUI Responsive Drawer layout pattern:
// https://mui.com/material-ui/react-drawer/#responsive-drawer
function AppLayoutWithDrawer(props) {
  const {
    isDesktop,
    mobileOpen,
    onDrawerToggle,
    groups,
    children,
    onBack,
  } = props;
  const drawer = <GroupsSidebar groups={groups} />;
  return (
    <Box sx={{display: 'flex'}}>
      <ViewHeader
        onMenuClick={isDesktop ? undefined : onDrawerToggle}
        onBack={onBack}
      />
      <Box
        component="nav"
        sx={{width: {sm: DRAWER_WIDTH}, flexShrink: {sm: 0}}}
        aria-label="groups"
      >
        <Drawer
          variant="temporary"
          open={!isDesktop && mobileOpen}
          onClose={onDrawerToggle}
          ModalProps={{keepMounted: true}}
          sx={{
            'display': {xs: 'block', sm: 'none'},
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              top: 64,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open={isDesktop}
          sx={{
            'display': {xs: 'none', sm: 'block'},
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH,
              top: 64,
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 2,
          mt: 8,
          width: '100%',
          fontFamily: 'Georgia, serif',
        }}
      >
        <Container maxWidth="sm">
          {children}
        </Container>
      </Box>
    </Box>
  );
}
AppLayoutWithDrawer.propTypes = {
  isDesktop: PropTypes.bool.isRequired,
  mobileOpen: PropTypes.bool.isRequired,
  onDrawerToggle: PropTypes.func.isRequired,
  groups: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
      }),
  ).isRequired,
  children: PropTypes.node.isRequired,
  onBack: PropTypes.func,
};

export default AppLayoutWithDrawer;
