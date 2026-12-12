import {it, expect, vi, beforeEach} from 'vitest';

import {likePost, unlikePost} from './likesModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn().mockReturnValue('like-token'),
}));

beforeEach(() => {
  vi.restoreAllMocks();
});

it('likePost returns updated post when response is ok', async () => {
  const post = {
    id: 'p1',
    content: 'x',
    date: '2024-01-01',
    authorName: 'M',
    authorId: 'u1',
    likeCount: 1,
    likedByCurrentUser: true,
  };
  stubFetchOk(post);
  const result = await likePost('p1');
  expect(result).toEqual(post);
});

it('likePost returns null when response is not ok', async () => {
  stubFetchNotOk();
  const result = await likePost('p1');
  expect(result).toBeNull();
});

it('unlikePost returns updated post when response is ok', async () => {
  const post = {
    id: 'p1',
    content: 'x',
    date: '2024-01-01',
    authorName: 'M',
    authorId: 'u1',
    likeCount: 0,
    likedByCurrentUser: false,
  };
  stubFetchOk(post);
  const result = await unlikePost('p1');
  expect(result).toEqual(post);
});

it('unlikePost returns null when response is not ok', async () => {
  stubFetchNotOk();
  const result = await unlikePost('p1');
  expect(result).toBeNull();
});

