import React, {useContext, useEffect} from 'react';
import PropTypes from 'prop-types';
import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';

import App, {AppContext, AppRoutes} from './App.jsx';

/**
 * calls default setToken so AppContext default is covered
 * @returns {null} no ui
 */
function ConsumerThatCallsDefaultSetToken() {
  const {setToken} = useContext(AppContext);
  useEffect(() => {
    setToken('x');
  }, [setToken]);
  return null;
}
import {getToken} from './loginModel.jsx';

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  getUser: vi.fn().mockReturnValue(null),
}));

vi.mock('./postsModel.jsx', () => ({
  fetchPosts: vi.fn().mockResolvedValue([]),
  createPost: vi.fn(),
  updatePost: vi.fn(),
  deletePost: vi.fn(),
}));
vi.mock('./groupPostsModel.jsx', () => ({
  fetchGroupPosts: vi.fn().mockResolvedValue([]),
}));
vi.mock('./groupsModel.jsx', () => ({
  fetchGroups: vi.fn().mockResolvedValue([]),
}));
vi.mock('./savedPostsModel.jsx', () => ({
  getSaved: vi.fn().mockResolvedValue([]),
  savePost: vi.fn(),
  unsavePost: vi.fn(),
}));
vi.mock('./likesModel.jsx', () => ({
  likePost: vi.fn(),
  unlikePost: vi.fn(),
}));

beforeEach(() => {
  getToken.mockReset();
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

/**
 * @param {{initialToken: string|null, initialPath: string}} props - test props
 * @returns {React.ReactElement} wrapper for testing routes
 */
function TestApp(props) {
  const {initialToken, initialPath} = props;
  const [token, setToken] = React.useState(initialToken);
  return (
    <AppContext.Provider value={{token, setToken, isDesktop: true}}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </AppContext.Provider>
  );
}
TestApp.propTypes = {
  initialToken: PropTypes.string,
  initialPath: PropTypes.string.isRequired,
};

it('default context setToken is a no-op when consumed without provider', () => {
  render(<ConsumerThatCallsDefaultSetToken />);
  expect(document.body.textContent).toBe('');
});

it('redirects to login when no token', async () => {
  render(<TestApp initialToken={null} initialPath="/" />);
  await waitFor(() => {
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});

it('shows home when token exists', () => {
  render(<TestApp initialToken="fake-token" initialPath="/" />);
  expect(screen.getByText('Home')).toBeInTheDocument();
});

it('redirects from /login to home when token exists', () => {
  render(<TestApp initialToken="fake-token" initialPath="/login" />);
  expect(screen.getByText('Home')).toBeInTheDocument();
});

it('shows group posts page when token exists at /groups/:id', async () => {
  render(
      <TestApp
        initialToken="fake-token"
        initialPath="/groups/00000000-0000-0000-0000-000000000011"
      />,
  );
  await waitFor(() => {
    expect(screen.getByText('Group Posts')).toBeInTheDocument();
  });
});

it('redirects to login when no token at /groups/:id', async () => {
  render(
      <TestApp
        initialToken={null}
        initialPath="/groups/00000000-0000-0000-0000-000000000011"
      />,
  );
  await waitFor(() => {
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});

it('shows login when no token at root', async () => {
  getToken.mockReturnValue(null);
  render(<App />);
  await waitFor(() => {
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});

it('shows home when token exists at root', async () => {
  getToken.mockReturnValue('fake-token');
  render(<App />);
  await waitFor(() => {
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
});

it('redirects from /login to home when token exists', async () => {
  getToken.mockReturnValue('fake-token');
  window.history.pushState({}, '', '/login');
  render(<App />);
  await waitFor(() => {
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
}, 10000);

it('redirects to login when no token at /groups/:id', async () => {
  getToken.mockReturnValue(null);
  window.history.pushState(
      {}, '', '/groups/00000000-0000-0000-0000-000000000011',
  );
  render(<App />);
  await waitFor(() => {
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });
});

it('shows group posts page when token at /groups/:id', async () => {
  getToken.mockReturnValue('fake-token');
  window.history.pushState(
      {}, '', '/groups/00000000-0000-0000-0000-000000000011',
  );
  render(<App />);
  await waitFor(() => {
    expect(screen.getByText('Group Posts')).toBeInTheDocument();
  });
});
