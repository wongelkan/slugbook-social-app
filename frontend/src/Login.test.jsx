import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Routes, Route} from 'react-router-dom';
import PropTypes from 'prop-types';

import {AppContext} from './App.jsx';
import LoginPage from './loginPage.jsx';

const mockLogin = vi.fn();
const mockGetToken = vi.fn();
vi.mock('./loginModel.jsx', () => ({
  login: (...args) => mockLogin(...args),
  getToken: () => mockGetToken(),
}));

/**
 * @param {{children: import('react').ReactNode}} props - wrapper props
 * @returns {import('react').ReactElement} provider and router wrapper
 */
function Wrapper(props) {
  const {children} = props;
  return (
    <AppContext.Provider value={{token: null, setToken: () => {}}}>
      {children}
    </AppContext.Provider>
  );
}
Wrapper.propTypes = {children: PropTypes.node};

/**
 * render LoginPage inside router and context
 * @returns {ReturnType<typeof render>} render result
 */
function renderLogin() {
  return render(
      <Wrapper>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<span>Home</span>} />
          </Routes>
        </MemoryRouter>
      </Wrapper>,
  );
}

beforeEach(() => {
  mockLogin.mockReset();
});

it('renders email and password fields and sign in button', () => {
  renderLogin();
  expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  expect(screen.getByRole('button', {name: /sign in/i})).toBeInTheDocument();
});

it('calls login and navigates to home when credentials are valid', async () => {
  mockLogin.mockResolvedValue({name: 'Molly Member', accessToken: 'token'});
  mockGetToken.mockReturnValue('token');
  renderLogin();
  await userEvent.type(screen.getByLabelText(/email/i), 'molly@books.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'mollymember');
  await userEvent.click(screen.getByRole('button', {name: /sign in/i}));
  await waitFor(() => {
    expect(mockLogin).toHaveBeenCalledWith('molly@books.com', 'mollymember');
  });
  await waitFor(() => {
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
}, 10000);

it('shows error when login returns null', async () => {
  mockLogin.mockResolvedValue(null);
  renderLogin();
  await userEvent.type(screen.getByLabelText(/email/i), 'bad@example.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'wrong');
  await userEvent.click(screen.getByRole('button', {name: /sign in/i}));
  await waitFor(() => {
    expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
  });
});

it('tab moves focus from email to password to sign in', async () => {
  renderLogin();
  const email = screen.getByLabelText(/email/i);
  const password = screen.getByLabelText(/password/i);
  const signIn = screen.getByRole('button', {name: /sign in/i});
  email.focus();
  expect(document.activeElement).toBe(email);
  await userEvent.tab();
  expect(document.activeElement).toBe(password);
  await userEvent.tab();
  expect(document.activeElement).toBe(signIn);
});

it('submits form when pressing enter on sign in button', async () => {
  mockLogin.mockResolvedValue({name: 'Molly', accessToken: 't'});
  mockGetToken.mockReturnValue('t');
  renderLogin();
  await userEvent.type(screen.getByLabelText(/email/i), 'molly@books.com');
  await userEvent.type(screen.getByLabelText(/password/i), 'mollymember');
  screen.getByRole('button', {name: /sign in/i}).focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => {
    expect(mockLogin).toHaveBeenCalled();
  });
});
