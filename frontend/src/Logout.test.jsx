import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';

import {AppContext} from './App.jsx';
import ViewHeader from './viewHeader.jsx';
import {logout} from './loginModel.jsx';

vi.mock('./loginModel.jsx', () => ({logout: vi.fn()}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

beforeEach(() => {
  logout.mockClear();
  mockNavigate.mockClear();
});

it('renders app name and Logout button', () => {
  render(
      <AppContext.Provider value={{token: 'x', setToken: vi.fn()}}>
        <MemoryRouter>
          <ViewHeader />
        </MemoryRouter>
      </AppContext.Provider>,
  );
  expect(screen.getByText(/Slugbook/i)).toBeInTheDocument();
  expect(screen.getByRole('button', {name: /logout/i})).toBeInTheDocument();
});

it('calls logout and navigate when Logout is clicked', async () => {
  const setToken = vi.fn();
  render(
      <AppContext.Provider value={{token: 'x', setToken}}>
        <MemoryRouter>
          <ViewHeader />
        </MemoryRouter>
      </AppContext.Provider>,
  );
  await userEvent.click(screen.getByRole('button', {name: /logout/i}));
  expect(logout).toHaveBeenCalled();
  expect(setToken).toHaveBeenCalledWith(null);
  expect(mockNavigate).toHaveBeenCalledWith('/login');
});
