// shared e2e helpers

import {expect} from 'vitest';

export const BASE_URL =
  (process.env.BASE_URL && process.env.BASE_URL.startsWith('http')) ?
  process.env.BASE_URL.replace(/\/$/, '') :
  'http://localhost:3000';

/**
 * find and click the sign in button
 * @param {import('puppeteer').Page} page - puppeteer page
 */
export async function clickSignIn(page) {
  await clickOn(page, 'Sign In');
}

/**
 * find and click the logout button
 * @param {import('puppeteer').Page} page - puppeteer page
 */
export async function clickLogout(page) {
  await clickOn(page, 'Logout');
}

/**
 * log in as Molly Member
 * @param {import('puppeteer').Page} p - puppeteer page
 * @returns {Promise<void>}
 */
export async function loginAsMolly(p) {
  const email = await p.waitForSelector('::-p-aria(Email)');
  expect(email).not.toBeNull();
  await email.type('molly@books.com');
  await email.dispose();
  const pw = await p.waitForSelector('::-p-aria(Password)');
  expect(pw).not.toBeNull();
  await pw.type('mollymember');
  await pw.dispose();
  await clickOn(p, 'Sign In');
  await waitForLoginComplete(p);
}

/**
 * wait for client-side redirect after login
 * @param {import('puppeteer').Page} page - puppeteer page
 * @param {{timeout?: number}} opts - optional timeout ms
 */
export async function waitForLoginComplete(page, opts = {}) {
  const timeout = opts.timeout ?? 10000;
  await page.waitForFunction(
      () => !window.location.pathname.startsWith('/login'),
      {timeout},
  );
}

/**
 * wait for element matching then click
 * @param {import('puppeteer').Page} page - puppeteer page
 * @param {string} text - visible text to find
 */
export async function clickOn(page, text) {
  const el = await page.waitForSelector(`::-p-text(${text})`);
  expect(el).not.toBeNull();
  await el.click();
  await el.dispose();
}

/**
 * wait for element matching then click
 * @param {import('puppeteer').Page} page - puppeteer page
 * @param {string} label - aria-label to find
 */
export async function clickAria(page, label) {
  const el = await page.waitForSelector(`::-p-aria(${label})`);
  expect(el).not.toBeNull();
  await el.click();
  await el.dispose();
}

/**
 * wait until text appears in page body
 * @param {import('puppeteer').Page} p - puppeteer page
 * @param {string} text - text to wait for
 * @param {number} [timeout] - timeout in ms
 * @returns {Promise<void>}
 */
export async function waitForTextInPage(p, text, timeout = 8000) {
  await p.waitForFunction(
      (t) => document.body.innerText.includes(t),
      {timeout},
      text,
  );
}

/**
 * click the new-post submit button
 * @param {import('puppeteer').Page} p - puppeteer page
 * @returns {Promise<void>}
 */
export async function clickPostButton(p) {
  await p.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button'))
        .find((b) => b.textContent.trim() === 'Post');
    if (btn) btn.click();
  });
}

/**
 * click Save button inside the open edit form
 * @param {import('puppeteer').Page} p - puppeteer page
 * @returns {Promise<void>}
 */
export async function clickSaveInEditForm(p) {
  const selector = 'textarea[aria-label="edit post content"]';
  await p.evaluate((sel) => {
    const textarea = document.querySelector(sel);
    if (!textarea) return;
    let parent = textarea.parentElement;
    while (parent) {
      const saveBtn = Array.from(parent.querySelectorAll('button'))
          .find((b) => b.textContent.trim() === 'Save');
      if (saveBtn) {
        saveBtn.click();
        return;
      }
      parent = parent.parentElement;
    }
  }, selector);
}

/**
 * wait until text is no longer in page body
 * @param {import('puppeteer').Page} p - puppeteer page
 * @param {string} text - text that should disappear
 * @param {number} [timeout] - timeout in ms
 * @returns {Promise<void>}
 */
export async function waitForTextGone(p, text, timeout = 5000) {
  await p.waitForFunction(
      (t) => !document.body.innerText.includes(t),
      {timeout},
      text,
  );
}

/**
 * whether the page body contains the given text
 * @param {import('puppeteer').Page} p - puppeteer page
 * @param {string} text - text to look for in page body
 * @returns {Promise<boolean>} true if text is found in page body
 */
export async function hasTextInPage(p, text) {
  return p.evaluate((t) => document.body.innerText.includes(t), text);
}

/**
 * whether the page body does not contain the given text
 * @param {import('puppeteer').Page} p - puppeteer page
 * @param {string} text - text that should not be in page body
 * @returns {Promise<boolean>} true if text is not in page body
 */
export async function hasTextGoneFromPage(p, text) {
  return p.evaluate((t) => !document.body.innerText.includes(t), text);
}
