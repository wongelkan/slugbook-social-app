import {it, expect, vi, beforeEach} from 'vitest';

import {getSaved, savePost, unsavePost} from './savedPostsModel.jsx';
import {stubFetchOk, stubFetchNotOk} from './testUtils.js';

beforeEach(() => {
  vi.restoreAllMocks();
});

it('getSaved returns array when response ok', async () => {
  stubFetchOk([{
    id: 'p', content: 'x', date: 'd', authorName: 'a', authorId: 'u',
  }]);
  const res = await getSaved('tok');
  expect(Array.isArray(res)).toBe(true);
});

it('getSaved returns empty array when response not ok', async () => {
  stubFetchNotOk();
  const res = await getSaved('tok');
  expect(res.length).toBe(0);
});

it('savePost returns true when response ok', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: true}));
  const ok = await savePost('tok', 'p1');
  expect(ok).toBe(true);
});

it('savePost returns false when response not ok', async () => {
  stubFetchNotOk();
  const ok = await savePost('tok', 'p1');
  expect(ok).toBe(false);
});

it('unsavePost returns true when response ok', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: true}));
  const ok = await unsavePost('tok', 'p1');
  expect(ok).toBe(true);
});

it('unsavePost returns false when response not ok', async () => {
  stubFetchNotOk();
  const ok = await unsavePost('tok', 'p1');
  expect(ok).toBe(false);
});

