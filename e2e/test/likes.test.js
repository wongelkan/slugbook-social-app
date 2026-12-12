import {it, expect} from 'vitest';
import {page} from './setup.js';
import {
  loginAsMolly,
  waitForTextInPage,
  clickPostButton,
  clickAria,
} from './helpers.js';

/**
 * create a new post on the home page
 * @param {string} content - post text
 * @returns {Promise<void>}
 */
async function createHomePost(content) {
  const textarea = await page.waitForSelector('::-p-aria(post content)');
  expect(textarea).not.toBeNull();
  await textarea.type(content);
  await textarea.dispose();
  await clickPostButton(page);
  await waitForTextInPage(page, content);
}

/**
 * click a like/unlike button for the card containing the given content
 * @param {string} content - visible post text
 * @param {'like post'|'unlike post'} label - aria-label to click
 * @returns {Promise<void>}
 */
async function clickReactionForContent(content, label) {
  await page.evaluate((text, aria) => {
    const card = Array.from(document.querySelectorAll('.MuiCard-root'))
        .find((el) => el.innerText.includes(text));
    const btn = card ?
      card.querySelector(`button[aria-label="${aria}"]`) :
      null;
    if (btn) btn.click();
  }, content, label);
}

it('Molly can like and unlike a public home post', async () => {
  await loginAsMolly(page);
  await createHomePost('Post to react on');
  await clickReactionForContent('Post to react on', 'like post');
  const liked = await page.waitForSelector(
      '::-p-aria(unlike post)', {timeout: 5000},
  );
  expect(liked).not.toBeNull();
  await liked.dispose();
  await clickReactionForContent('Post to react on', 'unlike post');
  const likeBtn = await page.waitForSelector(
      '::-p-aria(like post)', {timeout: 5000},
  );
  expect(likeBtn).not.toBeNull();
  await likeBtn.dispose();
});

it('Molly can like and unlike a group post', async () => {
  const SCI_FI_GROUP_ID = '00000000-0000-0000-0000-000000000011';
  await loginAsMolly(page);
  await page.goto(`http://localhost:3000/groups/${SCI_FI_GROUP_ID}`, {
    waitUntil: 'load',
  });
  const like = await page.waitForSelector('::-p-aria(like post)', {
    timeout: 5000,
  });
  expect(like).not.toBeNull();
  await like.dispose();
  await clickAria(page, 'like post');
  const unlike = await page.waitForSelector('::-p-aria(unlike post)', {
    timeout: 5000,
  });
  expect(unlike).not.toBeNull();
  await unlike.dispose();
  await clickAria(page, 'unlike post');
  const likeBtn = await page.waitForSelector('::-p-aria(like post)', {
    timeout: 5000,
  });
  expect(likeBtn).not.toBeNull();
  await likeBtn.dispose();
});

