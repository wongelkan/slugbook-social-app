import {it, expect, beforeAll, afterAll, beforeEach} from 'vitest';
import puppeteer from 'puppeteer';

import {
  BASE_URL, clickSignIn, clickLogout, waitForLoginComplete,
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

it('allows user to login with valid credentials', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page);
  const url = page.url();
  expect(url).not.toContain('/login');
  await page.waitForFunction(
      () => document.body.innerText.includes('Your Groups'),
      {timeout: 5000},
  );
});

it('prevents user from logging in without valid credentials', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'bad@example.com');
  await page.type('input[type="password"]', 'wrongpassword');
  await clickSignIn(page);
  await page.waitForFunction(
      () => document.body.innerText.includes('Invalid credentials'),
      {timeout: 5000},
  );
  const url = page.url();
  expect(url).toContain('/login');
});

it('allows user to logout', async () => {
  await page.goto(`${BASE_URL}/login`, {waitUntil: 'networkidle0'});
  await page.type('input[type="email"]', 'molly@books.com');
  await page.type('input[type="password"]', 'mollymember');
  await clickSignIn(page);
  await waitForLoginComplete(page);
  await clickLogout(page);
  await page.waitForSelector('input[type="email"]', {timeout: 5000});
  const url = page.url();
  expect(url).toContain('/login');
});
