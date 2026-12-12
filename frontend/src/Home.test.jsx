import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor, fireEvent} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';

import {AppContext} from './App.jsx';
import HomePage from './homePage.jsx';
import {runDrawerToggleTest} from './testUtils.js';

const mockFetchPosts = vi.fn();
const mockFetchGroups = vi.fn();
const mockCreatePost = vi.fn();
const mockUpdatePost = vi.fn();
const mockDeletePost = vi.fn();
vi.mock('./postsModel.jsx', () => ({
  fetchPosts: () => mockFetchPosts(),
  createPost: (...args) => mockCreatePost(...args),
  updatePost: (...args) => mockUpdatePost(...args),
  deletePost: (...args) => mockDeletePost(...args),
}));
vi.mock('./groupsModel.jsx', () => ({
  fetchGroups: () => mockFetchGroups(),
}));

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn().mockReturnValue('token'),
  logout: vi.fn(),
  getUser: vi.fn().mockReturnValue({id: 'uid-1', name: 'Molly Member'}),
}));

const mockGetSaved = vi.fn();
const mockSavePost = vi.fn();
const mockUnsavePost = vi.fn();
vi.mock('./savedPostsModel.jsx', () => ({
  getSaved: (...args) => mockGetSaved(...args),
  savePost: (...args) => mockSavePost(...args),
  unsavePost: (...args) => mockUnsavePost(...args),
}));

const mockLikePost = vi.fn();
const mockUnlikePost = vi.fn();
vi.mock('./likesModel.jsx', () => ({
  likePost: (...args) => mockLikePost(...args),
  unlikePost: (...args) => mockUnlikePost(...args),
}));

/**
 * @param {{isDesktop?: boolean}} opts - isDesktop: sidebar visible vs mobile
 * @returns {ReturnType<typeof render>} rendered HomePage in test context
 */
function renderHome(opts = {}) {
  const {isDesktop = true} = opts;
  return render(
      <AppContext.Provider
        value={{token: 'tok', setToken: vi.fn(), isDesktop}}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AppContext.Provider>,
  );
}

beforeEach(() => {
  mockFetchPosts.mockReset();
  mockFetchGroups.mockReset();
  mockCreatePost.mockReset();
  mockUpdatePost.mockReset();
  mockDeletePost.mockReset();
  mockGetSaved.mockReset();
  mockSavePost.mockReset();
  mockUnsavePost.mockReset();
  mockLikePost.mockReset();
  mockUnlikePost.mockReset();
  mockGetSaved.mockResolvedValue([]);
});

it('shows loading indicator initially', () => {
  mockFetchPosts.mockReturnValue(new Promise(() => {}));
  mockFetchGroups.mockReturnValue(new Promise(() => {}));
  renderHome();
  expect(document.querySelector('[role="progressbar"]'))
      .toBeInTheDocument();
}, 8000);

it('shows posts when loaded', async () => {
  mockFetchPosts.mockResolvedValue([
    {
      id: '1',
      content: 'Hello World',
      date: new Date().toISOString(),
      authorName: 'Molly Member',
    },
  ]);
  mockFetchGroups.mockResolvedValue([
    {id: 'g1', name: 'Sci-Fi Books'},
  ]);
  renderHome();
  await waitFor(() => {
    expect(screen.getByText('Hello World')).toBeInTheDocument();
  });
  expect(screen.getByText(/Molly Member/)).toBeInTheDocument();
});

it('shows empty message when no posts', async () => {
  mockFetchPosts.mockResolvedValue([]);
  mockFetchGroups.mockResolvedValue([]);
  renderHome();
  await waitFor(() => {
    expect(screen.getByText(/no posts yet/i)).toBeInTheDocument();
  });
});

it('toggles drawer when menu is clicked on mobile', async () => {
  mockFetchPosts.mockResolvedValue([]);
  mockFetchGroups.mockResolvedValue([{id: 'g1', name: 'Sci-Fi Books'}]);
  await runDrawerToggleTest(
      {screen, userEvent, waitFor},
      () => renderHome({isDesktop: false}),
  );
}, 10000);

/**
 * build a post owned by uid-1 (the mocked current user)
 * @param {string} content - post text
 * @param {string} [key] - post key/id
 * @returns {object} post object
 */
function makeOwnPost(content, key = 'p1') {
  return {
    id: key, content, date: new Date().toISOString(),
    authorName: 'Molly Member', authorId: 'uid-1',
  };
}

/**
 * set up post/group mocks and render the home page
 * @param {Array} posts - posts to resolve
 * @returns {void}
 */
function renderWithPosts(posts) {
  mockFetchPosts.mockResolvedValue(posts);
  mockFetchGroups.mockResolvedValue([]);
  renderHome();
}

/**
 * wait for and trigger an edit: click edit btn, change content, click save
 * @param {string} newContent - replacement text
 * @returns {Promise<void>} resolves after save is clicked
 */
async function editAndSave(newContent) {
  const btn = await screen.findByLabelText('edit post');
  fireEvent.click(btn);
  const field = screen.getByLabelText('edit post content');
  fireEvent.change(field, {target: {value: newContent}});
  fireEvent.click(screen.getByText('Save'));
}

it('shows the new post form', async () => {
  renderWithPosts([]);
  expect(await screen.findByLabelText('post content')).toBeInTheDocument();
});

it('own posts show edit and delete buttons', async () => {
  renderWithPosts([makeOwnPost('My post')]);
  expect(await screen.findByLabelText('edit post')).toBeInTheDocument();
  expect(screen.getByLabelText('delete post')).toBeInTheDocument();
});

it('other users posts do not show edit or delete buttons', async () => {
  renderWithPosts([{
    id: 'p2', content: 'Anna post', date: new Date().toISOString(),
    authorName: 'Anna Admin', authorId: 'uid-2',
  }]);
  await screen.findByText('Anna post');
  expect(screen.queryByLabelText('edit post')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('delete post')).not.toBeInTheDocument();
});

it('submitting new post form adds post to feed', async () => {
  const newPost = makeOwnPost('Fresh post', 'p3');
  mockCreatePost.mockResolvedValue(newPost);
  renderWithPosts([]);
  const input = await screen.findByLabelText('post content');
  fireEvent.change(input, {target: {value: 'Fresh post'}});
  fireEvent.click(screen.getByText('Post'));
  expect(await screen.findByText('Fresh post', {timeout: 8000}))
      .toBeInTheDocument();
}, 10000);

it('clicking delete removes post from feed', async () => {
  mockDeletePost.mockResolvedValue(true);
  renderWithPosts([makeOwnPost('Going away')]);
  await userEvent.click(await screen.findByLabelText('delete post'));
  await waitFor(() => {
    expect(screen.queryByText('Going away')).not.toBeInTheDocument();
  });
}, 10000);

it('does not update feed when createPost returns null', async () => {
  mockCreatePost.mockResolvedValue(null);
  renderWithPosts([]);
  const input = await screen.findByLabelText('post content');
  fireEvent.change(input, {target: {value: 'Fails'}});
  fireEvent.click(screen.getByText('Post'));
  expect(await screen.findByText(/no posts yet/i)).toBeInTheDocument();
});

it('does not update feed when deletePost returns false', async () => {
  mockDeletePost.mockResolvedValue(false);
  renderWithPosts([makeOwnPost('Stays')]);
  await userEvent.click(await screen.findByLabelText('delete post'));
  expect(screen.getByText('Stays')).toBeInTheDocument();
});

it('does not update feed when updatePost returns null', async () => {
  mockUpdatePost.mockResolvedValue(null);
  renderWithPosts([makeOwnPost('Unchanged')]);
  await editAndSave('Changed');
  expect(await screen.findByText('Unchanged')).toBeInTheDocument();
});

it('editing a post updates its content in the feed', async () => {
  const original = makeOwnPost('Old content');
  mockUpdatePost.mockResolvedValue({...original, content: 'New content'});
  renderWithPosts([original]);
  await editAndSave('New content');
  expect(await screen.findByText('New content')).toBeInTheDocument();
});

it('editing one post keeps all other posts visible', async () => {
  const original = makeOwnPost('Old content');
  const sibling = makeOwnPost('Sibling post', 'p2');
  mockUpdatePost.mockResolvedValue({...original, content: 'New content'});
  renderWithPosts([original, sibling]);
  const [firstBtn] = await screen.findAllByLabelText('edit post');
  fireEvent.click(firstBtn);
  const field = screen.getByLabelText('edit post content');
  fireEvent.change(field, {target: {value: 'New content'}});
  fireEvent.click(screen.getByText('Save'));
  await waitFor(() => {
    expect(screen.getByText('New content')).toBeInTheDocument();
    expect(screen.getByText('Sibling post')).toBeInTheDocument();
  });
});

it('post shows save bookmark button when loaded', async () => {
  renderWithPosts([makeOwnPost('My post')]);
  expect(await screen.findByLabelText('save post')).toBeInTheDocument();
});

it('already-saved post shows unsave bookmark button', async () => {
  const post = makeOwnPost('Saved post');
  mockGetSaved.mockResolvedValue([post]);
  renderWithPosts([post]);
  expect(await screen.findByLabelText('unsave post')).toBeInTheDocument();
});

it('clicking save bookmark updates button to unsave', async () => {
  mockSavePost.mockResolvedValue(true);
  renderWithPosts([makeOwnPost('Saveable')]);
  fireEvent.click(await screen.findByLabelText('save post'));
  expect(await screen.findByLabelText('unsave post')).toBeInTheDocument();
});

it('clicking unsave bookmark updates button to save', async () => {
  const post = makeOwnPost('Already saved');
  mockGetSaved.mockResolvedValue([post]);
  mockUnsavePost.mockResolvedValue(true);
  renderWithPosts([post]);
  fireEvent.click(await screen.findByLabelText('unsave post'));
  expect(await screen.findByLabelText('save post')).toBeInTheDocument();
});

it('failed savePost does not change bookmark state', async () => {
  mockSavePost.mockResolvedValue(false);
  renderWithPosts([makeOwnPost('Stays unsaved')]);
  fireEvent.click(await screen.findByLabelText('save post'));
  await waitFor(() => {
    expect(screen.getByLabelText('save post')).toBeInTheDocument();
  });
});

it('failed unsavePost does not change bookmark state', async () => {
  const post = makeOwnPost('Stays saved');
  mockGetSaved.mockResolvedValue([post]);
  mockUnsavePost.mockResolvedValue(false);
  renderWithPosts([post]);
  fireEvent.click(await screen.findByLabelText('unsave post'));
  await waitFor(() => {
    expect(screen.getByLabelText('unsave post')).toBeInTheDocument();
  });
});

it('clicking like updates like button to unlike', async () => {
  mockLikePost.mockResolvedValue({
    ...makeOwnPost('Likable'),
    likeCount: 1,
    likedByCurrentUser: true,
  });
  renderWithPosts([makeOwnPost('Likable')]);
  fireEvent.click(await screen.findByLabelText('like post'));
  expect(await screen.findByLabelText('unlike post')).toBeInTheDocument();
});

it('clicking unlike updates unlike button to like', async () => {
  mockUnlikePost.mockResolvedValue({
    ...makeOwnPost('Liked', 'p9'),
    likeCount: 0,
    likedByCurrentUser: false,
  });
  renderWithPosts([{
    ...makeOwnPost('Liked', 'p9'),
    likeCount: 1,
    likedByCurrentUser: true,
  }]);
  fireEvent.click(await screen.findByLabelText('unlike post'));
  expect(await screen.findByLabelText('like post')).toBeInTheDocument();
});

it('failed like request keeps like button unchanged', async () => {
  mockLikePost.mockResolvedValue(null);
  renderWithPosts([makeOwnPost('Like fail')]);
  fireEvent.click(await screen.findByLabelText('like post'));
  expect(screen.getByLabelText('like post')).toBeInTheDocument();
});
