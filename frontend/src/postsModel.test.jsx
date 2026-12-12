import {it, expect, vi, beforeEach} from 'vitest';
import {fetchPosts, createPost, updatePost, deletePost} from './postsModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn().mockReturnValue('test-token'),
}));

beforeEach(() => {
  vi.restoreAllMocks();
});

it('returns posts array when response is ok', async () => {
  const data = [
    {id: '1', content: 'Test', date: '2024-01-01', authorName: 'X'},
  ];
  stubFetchOk(data);
  const result = await fetchPosts();
  expect(result).toEqual(data);
});

it('returns empty array when response is not ok', async () => {
  stubFetchNotOk();
  const result = await fetchPosts();
  expect(result).toEqual([]);
});

it('createPost returns new post when response is ok', async () => {
  const post = {
    id: '1', content: 'New', date: '2024-01-01',
    authorName: 'M', authorId: 'u1',
  };
  stubFetchOk(post);
  const result = await createPost('New', 'public');
  expect(result).toEqual(post);
});

it('createPost returns null when response is not ok', async () => {
  stubFetchNotOk();
  const result = await createPost('New', 'public');
  expect(result).toBeNull();
});

it('updatePost returns updated post when response is ok', async () => {
  const post = {
    id: '1', content: 'Updated', date: '2024-01-01',
    authorName: 'M', authorId: 'u1',
  };
  stubFetchOk(post);
  const result = await updatePost('1', 'Updated');
  expect(result).toEqual(post);
});

it('updatePost returns null when response is not ok', async () => {
  stubFetchNotOk();
  const result = await updatePost('1', 'Updated');
  expect(result).toBeNull();
});

it('deletePost returns true when response is ok', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: true}));
  const result = await deletePost('1');
  expect(result).toBe(true);
});

it('deletePost returns false when response is not ok', async () => {
  stubFetchNotOk();
  const result = await deletePost('1');
  expect(result).toBe(false);
});
