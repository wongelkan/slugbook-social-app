import {createContext, useContext, useState} from 'react';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';

import {getToken} from './loginModel.jsx';
import LoginPage from './loginPage.jsx';
import HomePage from './homePage.jsx';
import GroupPostsPage from './GroupPostsPage.jsx';
import SavedPostsPage from './SavedPostsPage.jsx';

// shared app state: login token and whether we're on a wide screen
export const AppContext = createContext({
  token: null,
  setToken: () => {},
  isDesktop: true,
});

/**
 * all routes; logged-out users get sent to /login
 * @returns {import('react').ReactNode} route tree
 */
export function AppRoutes() {
  const {token} = useContext(AppContext);
  const toLogin = <Navigate to="/login" replace />;
  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route path="/" element={token ? <HomePage /> : toLogin} />
      <Route
        path="/groups/:id"
        element={token ? <GroupPostsPage /> : toLogin}
      />
      <Route path="/saved" element={token ? <SavedPostsPage /> : toLogin} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/**
 * root: holds the token, picks layout breakpoint, sets up the router
 * @returns {import('react').ReactNode} app
 */
export default function App() {
  const [token, setToken] = useState(() => getToken());
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('sm'));
  return (
    <AppContext.Provider value={{token, setToken, isDesktop}}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppContext.Provider>
  );
}
