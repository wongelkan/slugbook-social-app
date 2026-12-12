import {it, expect, beforeAll, afterAll, beforeEach} from 'vitest';
import puppeteer from 'puppeteer';

import {
  BASE_URL, clickSignIn, waitForLoginComplete,
} from './helpers.js';

let browser;
let page;

beforeAll(async () => {
  browser = await puppeteer.launch({headless: true});
  page = await browser.newPage();
});

afterAll(async () => {
  if (browser) await browser.close();
});

beforeEach(async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

const SCI_FI_GROUP_ID = '00000000-0000-0000-0000-000000000011';

// Molly is in scifi, mystery, fantasy
it('shows only groups Molly is a member of', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page);
  await page.waitForFunction(
      () => document.body.innerText.includes('Your Groups'),
      {timeout: 5000},
  );
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).toContain('Sci-Fi Books');
  expect(text).toContain('Mystery Books');
  expect(text).toContain('Fantasy Books');
  expect(text).not.toContain('Romance Books');
});

// deep link to group and check group posts appear
it('navigating to group via deep link shows group-specific posts', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page);
  await page.goto(`${BASE_URL}/groups/${SCI_FI_GROUP_ID}`,
      {waitUntil: 'networkidle0'});
  await page.waitForFunction(
      () => document.body.innerText.includes('Just finished Dune. Incredible!'),
      {timeout: 5000},
  );
  const text = await page.evaluate(() => document.body.innerText);
  expect(text).toContain('Sci-Fi Books');
  expect(text).toContain('Neuromancer is cyberpunk at its finest.');
  expect(text).not.toContain('Gone Girl kept me guessing');
});

// click sidebar link then confirm url and scifi post content
it('navigates to group and shows its posts', async () => {
  await page.setViewport({width: 1280, height: 720});
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page);
  await page.waitForFunction(
      () => document.body.innerText.includes('Sci-Fi Books'),
      {timeout: 5000},
  );
  await page.evaluate(() => {
    const link = Array.from(document.querySelectorAll('a[href*="/groups/"]'))
        .find((a) => a.textContent.trim() === 'Sci-Fi Books');
    if (link) link.click();
  });
  // client side nav so we wait for content instead of navigation event
  await page.waitForFunction(
      () => document.body.innerText.includes('Just finished Dune. Incredible!'),
      {timeout: 10000},
  );
  expect(page.url()).toContain('/groups/');
});

