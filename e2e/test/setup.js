import {beforeAll, afterAll, beforeEach, afterEach, expect} from 'vitest';
import puppeteer from 'puppeteer';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import 'dotenv/config';

import backend from '../../backend/src/app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, '..', '..', 'frontend', 'dist');

let frontend;
let browser;
export let page;

/**
 * poll the login endpoint until the api and database answer
 * @param {number} ms - how long to keep trying
 */
async function waitForApi(ms) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    try {
      const res = await fetch('http://localhost:3010/api/v0/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          email: 'molly@books.com',
          password: 'mollymember',
        }),
      });
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

beforeAll(async () => {
  backend.listen(3010);
  // serve the built frontend; any non-file path falls back to index.html
  const site = express();
  site.use(express.static(dist));
  site.use((req, res) => res.sendFile(path.join(dist, 'index.html')));
  frontend = http.createServer(site).listen(3000);
  await waitForApi(30000);
});

afterAll(async () => {
  backend.close();
  await new Promise((r) => frontend.close(r));
});

beforeEach(async () => {
  browser = await puppeteer.launch({headless: true, args: ['--no-sandbox']});
  page = await browser.newPage();
  await page.goto('http://localhost:3000');
});

afterEach(async () => {
  await browser.close();
});

/**
 * click the element with this accessible name
 * @param {import('puppeteer').Page} p - page
 * @param {string} label - aria label or accessible name
 */
export async function clickAria(p, label) {
  const el = await p.waitForSelector(`::-p-aria(${label})`);
  expect(el).not.toBeNull();
  await el.click();
  await el.dispose();
}
