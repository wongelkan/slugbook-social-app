import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor, fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter, Route, Routes} from 'react-router-dom';

import {AppContext} from './App.jsx';
import GroupPostsPage from './GroupPostsPage.jsx';
import {runDrawerToggleTest} from './testUtils.js';

const mockFetchGroupPosts = vi.fn();
const mockFetchGroups = vi.fn();
const mockCreateGroupPost = vi.fn();
const mockGetSaved = vi.fn();
const mockSavePost = vi.fn();
const mockUnsavePost = vi.fn();
const mockLikePost = vi.fn();
const mockUnlikePost = vi.fn();
const mockNavigate = vi.fn();
vi.mock('./groupPostsModel.jsx', () => ({
  fetchGroupPosts: (...args) => mockFetchGroupPosts(...args),
  createGroupPost: (...args) => mockCreateGroupPost(...args),
}));
vi.mock('./groupsModel.jsx', () => ({
  fetchGroups: (...args) => mockFetchGroups(...args),
}));
vi.mock('./savedPostsModel.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getSaved: (...args) => mockGetSaved(...args),
    savePost: (...args) => mockSavePost(...args),
    unsavePost: (...args) => mockUnsavePost(...args),
  };
});
vi.mock('./likesModel.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    likePost: (...args) => mockLikePost(...args),
    unlikePost: (...args) => mockUnlikePost(...args),
  };
});
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const defaultGroupPath = '/groups/00000000-0000-0000-0000-000000000011';

/**
 * render GroupPostsPage with router and context
 * @param {string} initialEntry - initial route
 * @param {boolean} isDesktop - desktop (menu hidden) vs mobile (hamburger)
 * @returns {ReturnType<typeof render>} render result
 */
function renderGroupPostsPage(
    initialEntry = defaultGroupPath,
    isDesktop = true,
) {
  const contextValue = {token: 'tok', setToken: vi.fn(), isDesktop};
  const routeTree = (
    <Routes>
      <Route path="/groups/:id" element={<GroupPostsPage />} />
    </Routes>
  );
  return render(
      <AppContext.Provider value={contextValue}>
        <MemoryRouter initialEntries={[initialEntry]}>
          {routeTree}
        </MemoryRouter>
      </AppContext.Provider>,
  );
}

/**
 * build a group post object used across tests
 * @param {string} content - post content
 * @returns {{
 *   id: string, content: string, date: string,
 *   authorName: string, authorId: string
 * }} group post object
 */
function makeGroupPost(content) {
  return {
    id: 'p1',
    content,
    date: new Date().toISOString(),
    authorName: 'Molly Member',
    authorId: 'uid-1',
  };
}

beforeEach(() => {
  mockFetchGroupPosts.mockReset();
  mockFetchGroups.mockReset();
  mockCreateGroupPost.mockReset();
  mockGetSaved.mockReset();
  mockSavePost.mockReset();
  mockUnsavePost.mockReset();
  mockLikePost.mockReset();
  mockUnlikePost.mockReset();
  mockNavigate.mockClear();
  mockFetchGroups.mockResolvedValue([]);
  mockGetSaved.mockResolvedValue([]);
});

it('shows loading indicator while fetching group posts', () => {
  mockFetchGroups.mockReturnValue(new Promise(() => {}));
  mockFetchGroupPosts.mockReturnValue(new Promise(() => {}));
  renderGroupPostsPage();
  expect(document.querySelector('[role="progressbar"]')).toBeInTheDocument();
}, 8000);

it('shows group posts when loaded', async () => {
  mockFetchGroups.mockResolvedValue([]);
  mockFetchGroupPosts.mockResolvedValue([
    {
      id: 'p1',
      content: 'Group post content',
      date: new Date().toISOString(),
      authorName: 'Molly Member',
    },
  ]);
  renderGroupPostsPage();
  await waitFor(() => {
    expect(screen.getByText('Group post content')).toBeInTheDocument();
  });
});

it('shows groups in sidebar when loaded', async () => {
  mockFetchGroups.mockResolvedValue([
    {id: 'g1', name: 'Sci-Fi Books'},
    {id: 'g2', name: 'Mystery Books'},
  ]);
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage();
  await waitFor(() => {
    expect(screen.getAllByText('Sci-Fi Books').length).toBeGreaterThan(0);
  });
  expect(screen.getAllByText('Mystery Books').length).toBeGreaterThan(0);
});

it('shows current group name in header when group is in list', async () => {
  mockFetchGroups.mockResolvedValue([
    {id: 'g1', name: 'Sci-Fi Books'},
  ]);
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage('/groups/g1');
  await waitFor(() => {
    expect(screen.getAllByText(/Sci-Fi Books/).length).toBeGreaterThan(0);
  });
  expect(
      screen.getByRole('heading', {name: 'Sci-Fi Books', level: 6}),
  ).toBeInTheDocument();
});

it('calls navigate when back button is clicked', async () => {
  mockFetchGroups.mockResolvedValue([]);
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage();
  await waitFor(() => {
    expect(screen.getByLabelText('go back')).toBeInTheDocument();
  });
  await userEvent.click(screen.getByLabelText('go back'));
  expect(mockNavigate).toHaveBeenCalledWith('/');
}, 10000);

it('does not show menu button in desktop mode', async () => {
  mockFetchGroups.mockResolvedValue([]);
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage(defaultGroupPath, true);
  await waitFor(() => {
    expect(screen.getByLabelText('go back')).toBeInTheDocument();
  });
  expect(screen.queryByLabelText('open navigation')).not.toBeInTheDocument();
});

it('toggles drawer when menu is clicked on mobile', async () => {
  mockFetchGroups.mockResolvedValue([]);
  mockFetchGroupPosts.mockResolvedValue([]);
  await runDrawerToggleTest(
      {screen, userEvent, waitFor},
      () => renderGroupPostsPage(defaultGroupPath, false),
  );
}, 10000);

it('shows the new post form on the group page', async () => {
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage();
  expect(await screen.findByLabelText('post content')).toBeInTheDocument();
});

it('does not show visibility selector on group post form', async () => {
  mockFetchGroupPosts.mockResolvedValue([]);
  renderGroupPostsPage();
  await screen.findByLabelText('post content');
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
});

it('submitting group post form adds post to feed', async () => {
  const newPost = {
    id: 'p99', content: 'New group content', date: new Date().toISOString(),
    authorName: 'Molly Member', authorId: 'uid-1',
  };
  mockFetchGroupPosts.mockResolvedValue([]);
  mockCreateGroupPost.mockResolvedValue(newPost);
  renderGroupPostsPage();
  const input = await screen.findByLabelText('post content');
  fireEvent.change(input, {target: {value: 'New group content'}});
  fireEvent.click(screen.getByText('Post'));
  expect(await screen.findByText('New group content')).toBeInTheDocument();
}, 10000);

it('does not update feed when createGroupPost returns null', async () => {
  mockFetchGroupPosts.mockResolvedValue([]);
  mockCreateGroupPost.mockResolvedValue(null);
  renderGroupPostsPage();
  const input = await screen.findByLabelText('post content');
  fireEvent.change(input, {target: {value: 'Will fail'}});
  fireEvent.click(screen.getByText('Post'));
  expect(
      await screen.findByText(/no posts in this group/i),
  ).toBeInTheDocument();
}, 10000);

it('shows save bookmark button for group posts', async () => {
  mockFetchGroupPosts.mockResolvedValue([makeGroupPost('Group post content')]);
  renderGroupPostsPage();
  expect(await screen.findByLabelText('save post')).toBeInTheDocument();
});

it('clicking save bookmark toggles to unsave in group page', async () => {
  mockFetchGroupPosts.mockResolvedValue([makeGroupPost('Group post content')]);
  mockSavePost.mockResolvedValue(true);
  renderGroupPostsPage();
  fireEvent.click(await screen.findByLabelText('save post'));
  expect(await screen.findByLabelText('unsave post')).toBeInTheDocument();
});

it('clicking unsave bookmark toggles to save in group page', async () => {
  const post = makeGroupPost('Group post content');
  mockFetchGroupPosts.mockResolvedValue([post]);
  mockGetSaved.mockResolvedValue([post]);
  mockUnsavePost.mockResolvedValue(true);
  renderGroupPostsPage();
  fireEvent.click(await screen.findByLabelText('unsave post'));
  expect(await screen.findByLabelText('save post')).toBeInTheDocument();
});

it('toggles to unlike in group page on click', async () => {
  const post = makeGroupPost('Likable group');
  mockFetchGroupPosts.mockResolvedValue([post]);
  mockLikePost.mockResolvedValue(
      {...post, likeCount: 1, likedByCurrentUser: true},
  );
  renderGroupPostsPage();
  fireEvent.click(await screen.findByLabelText('like post'));
  expect(await screen.findByLabelText('unlike post')).toBeInTheDocument();
});

