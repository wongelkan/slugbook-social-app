import {it, expect} from 'vitest';
import {page, clickAria} from './setup.js';
import {
  loginAsMolly,
  clickOn,
  waitForTextInPage,
  clickPostButton,
  waitForTextGone,
  hasTextInPage,
  hasTextGoneFromPage,
} from './helpers.js';

/**
 * create a post then save it, post becomes first in list
 * @param {string} content - unique post text
 * @returns {Promise<void>}
 */
async function createAndSave(content) {
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type(content);
  await textarea.dispose();
  await clickPostButton(page);
  await waitForTextInPage(page, content);
  const saveBtn = await page.waitForSelector(
      '::-p-aria(save post)', {timeout: 5000},
  );
  await saveBtn.click();
  await page.waitForSelector('::-p-aria(unsave post)', {timeout: 5000});
}

it('saved posts page shows a heading', async () => {
  await loginAsMolly(page);
  await clickOn(page, 'Saved Posts');
  const heading = await page.waitForSelector(
      '::-p-text(Saved Posts)', {timeout: 5000},
  );
  expect(heading).not.toBeNull();
  await heading.dispose();
});

it('save button toggles to unsave after saving a post', async () => {
  await loginAsMolly(page);
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type('Post to verify toggle');
  await textarea.dispose();
  await clickPostButton(page);
  await waitForTextInPage(page, 'Post to verify toggle');
  await clickAria(page, 'save post');
  const btn = await page.waitForSelector(
      '::-p-aria(unsave post)', {timeout: 5000},
  );
  expect(btn).not.toBeNull();
  await btn.dispose();
});

it('saved post appears on the saved posts page', async () => {
  await loginAsMolly(page);
  await createAndSave('Post for saved page check');
  await clickOn(page, 'Saved Posts');
  await waitForTextInPage(page, 'Post for saved page check');
  expect(await hasTextInPage(page, 'Post for saved page check')).toBe(true);
});

it('unsaving on saved page removes the post', async () => {
  const content = 'Post to unsave from saved page';
  await loginAsMolly(page);
  await createAndSave(content);
  await clickOn(page, 'Saved Posts');
  await waitForTextInPage(page, content);
  await clickAria(page, 'unsave post');
  await waitForTextGone(page, content);
  expect(await hasTextGoneFromPage(page, content)).toBe(true);
});
