import {it, expect, beforeEach} from 'vitest';

import {page} from './setup.js';
import {BASE_URL, clickSignIn, waitForLoginComplete} from './helpers.js';

beforeEach(async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

it('shows only posts Molly should see on home feed', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page, {timeout: 15000});
  await page.waitForFunction(
      () => document.body.innerText.includes(
          'Just finished Dune. Incredible!',
      ),
      {timeout: 10000},
  );
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).toContain('My public reading journal.');
  expect(text).toContain('My private reading notes.');
  expect(text).toContain('Books I read this month.');
  expect(text).not.toContain('My private book wishlist.');
  expect(text).not.toContain('Pride and Prejudice is a masterpiece.');
  expect(text).not.toContain(
      'Outlander is my favourite romance series.',
  );
});
