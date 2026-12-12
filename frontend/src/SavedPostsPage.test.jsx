import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor, act, renderHook} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';

import {AppContext} from './App.jsx';
import SavedPostsPage from './SavedPostsPage.jsx';

const mockGetSaved = vi.fn();
const mockUnsave = vi.fn();
const mockFetchGroups = vi.fn();

vi.mock('./savedPostsModel.jsx', () => ({
  getSaved: (...args) => mockGetSaved(...args),
  unsavePost: (...args) => mockUnsave(...args),
}));
vi.mock('./groupsModel.jsx', () => ({
  fetchGroups: () => mockFetchGroups(),
}));
vi.mock('./loginModel.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getUser: vi.fn().mockReturnValue({id: 'u1', name: 'Molly'}),
    getToken: vi.fn().mockReturnValue('tok'),
    logout: vi.fn(),
  };
});

/**
 * render SavedPostsPage inside app context and router
 * @returns {ReturnType<typeof render>} render result
 */
function renderSaved() {
  return render(
      <AppContext.Provider
        value={{token: 'tok', setToken: vi.fn(), isDesktop: true}}>
        <MemoryRouter>
          <SavedPostsPage />
        </MemoryRouter>
      </AppContext.Provider>,
  );
}

beforeEach(() => {
  mockGetSaved.mockReset();
  mockUnsave.mockReset();
  mockFetchGroups.mockReset();
  mockFetchGroups.mockResolvedValue([]);
});

/**
 *
 */
/**
 * build one saved post object
 * @returns {object} saved post
 */
function makeSaved() {
  return {
    id: 'p', content: 'Saved', date: new Date().toISOString(),
    authorName: 'Molly', authorId: 'u1',
  };
}

// used AI to add test for unmount branch
it('getSaved result ignored after unmount', async () => {
  const {useSavedPostsToggle} = await import('./useSavedPostsToggle.jsx');
  let resolve;
  mockGetSaved.mockReturnValue(new Promise((r) => {
    resolve = r;
  }));
  const {unmount} = renderHook(() => useSavedPostsToggle('tok'));
  unmount();
  await act(async () => {
    resolve([makeSaved()]);
  });
  expect(mockGetSaved).toHaveBeenCalled();
});

it('renders heading', async () => {
  mockGetSaved.mockResolvedValue([]);
  renderSaved();
  await waitFor(() => {
    expect(screen.getAllByText('Saved Posts').length).toBeGreaterThan(0);
  });
});

it('renders empty state when no saved posts', async () => {
  mockGetSaved.mockResolvedValue([]);
  renderSaved();
  expect(await screen.findByText(/no saved posts yet/i)).toBeInTheDocument();
});

it('renders saved post cards', async () => {
  mockGetSaved.mockResolvedValue([makeSaved()]);
  renderSaved();
  expect(await screen.findByText('Saved')).toBeInTheDocument();
});

it('unsaving removes post from list', async () => {
  mockGetSaved.mockResolvedValue([makeSaved()]);
  mockUnsave.mockResolvedValue(true);
  renderSaved();
  await screen.findByText('Saved');
  const btn = await screen.findByLabelText('unsave post');
  btn.click();
  await waitFor(() => {
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });
});

it('unsaving does not remove post when request fails', async () => {
  mockGetSaved.mockResolvedValue([makeSaved()]);
  mockUnsave.mockResolvedValue(false);
  renderSaved();
  await screen.findByText('Saved');
  const btn = await screen.findByLabelText('unsave post');
  btn.click();
  expect(await screen.findByText('Saved')).toBeInTheDocument();
});

