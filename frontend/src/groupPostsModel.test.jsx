import {it, expect, vi, beforeEach} from 'vitest';
import {fetchGroupPosts, createGroupPost} from './groupPostsModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn().mockReturnValue('group-post-token'),
}));

beforeEach(() => {
  vi.restoreAllMocks();
});

it('returns posts array when response is ok', async () => {
  const data = [
    {id: 'p1', content: 'Group post', date: '2024-01-01', authorName: 'X'},
  ];
  stubFetchOk(data);
  const result = await fetchGroupPosts('00000000-0000-0000-0000-000000000011');
  expect(result).toEqual(data);
});

it('returns empty array when response is not ok', async () => {
  stubFetchNotOk();
  const result = await fetchGroupPosts('00000000-0000-0000-0000-000000000011');
  expect(result).toEqual([]);
});

it('createGroupPost returns new post when response is ok', async () => {
  const post = {
    id: 'p1', content: 'Group post', date: '2024-01-01',
    authorName: 'M', authorId: 'u1',
  };
  stubFetchOk(post);
  const result = await createGroupPost(
      '00000000-0000-0000-0000-000000000011', 'Group post',
  );
  expect(result).toEqual(post);
});

it('createGroupPost returns null when response is not ok', async () => {
  stubFetchNotOk();
  const result = await createGroupPost(
      '00000000-0000-0000-0000-000000000011', 'Group post',
  );
  expect(result).toBeNull();
});

