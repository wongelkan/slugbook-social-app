import {it, expect} from 'vitest';
import {page, clickAria} from './setup.js';
import {
  loginAsMolly,
  waitForTextInPage,
  clickPostButton,
  clickSaveInEditForm,
  waitForTextGone,
  hasTextInPage,
  hasTextGoneFromPage,
  clickOn,
} from './helpers.js';

/**
 * type content in the new post form and click Post button
 * @param {string} content - text to post
 * @returns {Promise<void>}
 */
async function createPost(content) {
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type(content);
  await textarea.dispose();
  await clickPostButton(page);
  await waitForTextInPage(page, content);
  expect(await hasTextInPage(page, content)).toBe(true);
}

/**
 * create private post on home feed
 * @param {string} content - text to post privately
 * @returns {Promise<void>}
 */
async function createPrivatePost(content) {
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type(content);
  await textarea.dispose();
  await clickOn(page, 'Public');
  await page.waitForSelector('::-p-text(Private)', {timeout: 3000});
  await clickOn(page, 'Private');
  await clickPostButton(page);
  await waitForTextInPage(page, content);
  expect(await hasTextInPage(page, content)).toBe(true);
}

/**
 * replace edit textarea value with exact content
 * @param {string} content - replacement text
 * @returns {Promise<void>}
 */
async function setEditContent(content) {
  await page.waitForSelector('textarea[aria-label="edit post content"]');
  await page.$eval(
      'textarea[aria-label="edit post content"]',
      (el, value) => {
        const setter = Object.getOwnPropertyDescriptor(
            window.HTMLTextAreaElement.prototype,
            'value',
        ).set;
        setter.call(el, value);
        el.dispatchEvent(new Event('input', {bubbles: true}));
      },
      content,
  );
  await page.waitForFunction(
      (value) => {
        const el = document.querySelector(
            'textarea[aria-label="edit post content"]',
        );
        return el && el.value === value;
      },
      {timeout: 3000},
      content,
  );
  await new Promise((r) => setTimeout(r, 150));
}

/**
 * click edit action for the card containing the given content
 * @param {string} content - post text currently shown in card
 * @returns {Promise<void>}
 */
async function clickEditForContent(content) {
  await page.evaluate((text) => {
    const card = Array.from(document.querySelectorAll('.MuiCard-root'))
        .find((el) => el.innerText.includes(text));
    const btn = card ?
      card.querySelector('button[aria-label="edit post"]') :
      null;
    if (btn) btn.click();
  }, content);
}

it('home page shows new post form after login', async () => {
  await loginAsMolly(page);
  const form = await page.waitForSelector('::-p-aria(post content)');
  expect(form).not.toBeNull();
  await form.dispose();
});

it('Molly can create a new public post', async () => {
  await loginAsMolly(page);
  await createPost('My E2E post - please ignore');
});

it('Molly can create a new private post', async () => {
  await loginAsMolly(page);
  await createPrivatePost('My E2E private post - please ignore');
});

it('own post shows edit action button', async () => {
  await loginAsMolly(page);
  await createPost('Post with edit button');
  const editBtn = await page.waitForSelector(
      '::-p-aria(edit post)', {timeout: 5000},
  );
  expect(editBtn).not.toBeNull();
  await editBtn.dispose();
});

it('own post shows delete action button', async () => {
  await loginAsMolly(page);
  await createPost('Post with delete button');
  const deleteBtn = await page.waitForSelector(
      '::-p-aria(delete post)', {timeout: 5000},
  );
  expect(deleteBtn).not.toBeNull();
  await deleteBtn.dispose();
});

it('Molly can edit the content of her post', async () => {
  await loginAsMolly(page);
  await createPost('Content before edit');
  await clickEditForContent('Content before edit');
  await setEditContent('Content after edit');
  await clickSaveInEditForm(page);
  await waitForTextInPage(page, 'Content after edit', 8000);
  expect(await hasTextInPage(page, 'Content after edit')).toBe(true);
});

it('Molly can edit the content of her private post', async () => {
  await loginAsMolly(page);
  await createPrivatePost('Private content before edit');
  await clickEditForContent('Private content before edit');
  await setEditContent('Private content after edit');
  await clickSaveInEditForm(page);
  await waitForTextInPage(page, 'Private content after edit', 8000);
  expect(await hasTextInPage(page, 'Private content after edit')).toBe(true);
});

it('Molly can delete her post', async () => {
  await loginAsMolly(page);
  await createPost('Post to be deleted');
  await clickAria(page, 'delete post');
  await waitForTextGone(page, 'Post to be deleted');
  expect(await hasTextGoneFromPage(page, 'Post to be deleted')).toBe(true);
});

it('Molly can create a post in a group page', async () => {
  const SCI_FI_GROUP_ID = '00000000-0000-0000-0000-000000000011';
  const content = 'Group E2E post - please ignore';
  await loginAsMolly(page);
  await page.goto(
      `http://localhost:3000/groups/${SCI_FI_GROUP_ID}`,
      {waitUntil: 'load'},
  );
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type(content);
  await textarea.dispose();
  await clickPostButton(page);
  await waitForTextInPage(page, content);
  expect(await hasTextInPage(page, content)).toBe(true);
});

