import {it, expect, vi, beforeEach} from 'vitest';
import {fetchGroups} from './groupsModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

vi.mock('./loginModel.jsx', () => ({
  getToken: vi.fn().mockReturnValue('group-token'),
}));

beforeEach(() => {
  vi.restoreAllMocks();
});

it('returns groups array when response is ok', async () => {
  const data = [{id: 'g1', name: 'Sci-Fi Books'}];
  stubFetchOk(data);
  const result = await fetchGroups();
  expect(result).toEqual(data);
});

it('returns empty array when response is not ok', async () => {
  stubFetchNotOk();
  const result = await fetchGroups();
  expect(result).toEqual([]);
});

