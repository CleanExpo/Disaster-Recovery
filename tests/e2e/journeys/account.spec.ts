// J5 open an account and sign in, J6 reset a forgotten password (UNI-4216). Each test is one matrix cell.
import type { Page } from '@playwright/test';

import {
  evidence,
  expect,
  noSidewaysScroll,
  pressTwiceAtOnce,
  ready,
  replyFrom,
  seenWithoutScrolling,
  SERVER_WORDS,
  test,
} from './helpers';

const firstPassword = (unique: string) => `first-${unique}-Pass1`;
const nextPassword = (unique: string) => `next-${unique}-Pass2`;

async function fillSignUp(page: Page, email: string, password: string, confirm = password) {
  await page.goto('/signup');
  await ready(page.locator('#email'));
  await page.locator('#name').fill("Sam O'Brien");
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#confirmPassword').fill(confirm);
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/login');
  await ready(page.locator('#email'));
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

async function createAccount(page: Page, email: string, password: string) {
  const res = await page.request.post('/api/auth/signup', {
    data: { name: "Sam O'Brien", email, password },
  });
  expect(res.ok()).toBeTruthy();
}

/** The path of the first link in this customer's email that starts with the given path. */
function linkIn(html: string, path: string): string {
  const found = html
    .replace(/&amp;/g, '&')
    .match(new RegExp(`https?://[^"'\\s]+(${path}[^"'\\s<]*)`));
  expect(found, `the email links to ${path}`).not.toBeNull();
  return found![1];
}

test('J5 homeowner happy: open an account, confirm the email, sign in and see it', async ({
  page,
  db,
  mailbox,
  unique,
}, info) => {
  const email = `j5-${unique}@example.test`;
  await fillSignUp(page, email, firstPassword(unique));
  await noSidewaysScroll(page);
  await pressTwiceAtOnce(page.getByRole('button', { name: 'Create account' }));
  await expect(page).toHaveURL(/\/login\?registered=true$/);
  await seenWithoutScrolling(page.getByText(/Account created/));
  expect(await db.rows('users', 'email', email)).toHaveLength(1);

  await expect.poll(async () => (await mailbox.to(email)).length).toBe(1);
  await page.goto(linkIn((await mailbox.to(email))[0].html, '/verify-email'));
  await expect
    .poll(async () => (await db.rows('users', 'email', email))[0].isEmailVerified)
    .toBe(true);

  await signIn(page, email, firstPassword(unique));
  await expect(page).toHaveURL(/\/account$/);
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Your account' }));
  await evidence(page, `J5-homeowner-${info.project.name}-happy`);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your account' })).toBeVisible();
});

test('J5 homeowner persistence: after signing out, the same sign-in opens the same account', async ({
  page,
  unique,
}, info) => {
  const email = `j5p-${unique}@example.test`;
  await createAccount(page, email, firstPassword(unique));
  await signIn(page, email, firstPassword(unique));
  await expect(page).toHaveURL(/\/account$/);
  await page.context().clearCookies();
  await page.goto('/account');
  await expect(page, 'signed out').toHaveURL(/\/login/);
  await signIn(page, email, firstPassword(unique));
  await expect(page).toHaveURL(/\/account$/);
  await page.reload();
  await seenWithoutScrolling(page.getByRole('heading', { name: 'Your account' }));
  await expect(page.getByText(email).first()).toBeVisible();
  await evidence(page, `J5-homeowner-${info.project.name}-persistence`);
});

test('J5 homeowner invalid: mismatched and wrong passwords are refused in plain words', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j5i-${unique}@example.test`;
  await fillSignUp(page, email, firstPassword(unique), nextPassword(unique));
  await page.getByRole('button', { name: 'Create account' }).click();
  await seenWithoutScrolling(page.getByRole('alert').filter({ hasText: 'Passwords do not match' }));
  expect(await db.rows('users', 'email', email)).toHaveLength(0);

  await createAccount(page, email, firstPassword(unique));
  await signIn(page, email, nextPassword(unique));
  const alert = page.getByRole('alert').filter({ hasText: 'Invalid email or password' });
  await seenWithoutScrolling(alert);
  await evidence(page, `J5-homeowner-${info.project.name}-invalid`);
  await page.goto('/account');
  await expect(page).toHaveURL(/\/login/);
});

test('J5 homeowner unexpected: an outage says so, keeps the answers and works on retry', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j5u-${unique}@example.test`;
  await fillSignUp(page, email, firstPassword(unique));
  await db.fail(email);
  const failed = replyFrom(page, '/api/auth/signup');
  await page.getByRole('button', { name: 'Create account' }).click();
  expect((await failed).status()).toBeGreaterThanOrEqual(500);
  const alert = page.getByRole('alert').filter({ hasText: /could not create your account/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J5-homeowner-${info.project.name}-unexpected`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await expect(page.locator('#email')).toHaveValue(email);
  await db.heal(email);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/login\?registered=true$/);
  expect(await db.rows('users', 'email', email)).toHaveLength(1);
});

async function askForReset(page: Page, email: string) {
  await page.goto('/forgot-password');
  await ready(page.locator('#email'));
  await page.locator('#email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
}

test('J6 homeowner happy: the reset email arrives, sets a new password and works once', async ({
  page,
  mailbox,
  unique,
}, info) => {
  const email = `j6-${unique}@example.test`;
  await createAccount(page, email, firstPassword(unique));
  await askForReset(page, email);
  await seenWithoutScrolling(page.getByRole('status').filter({ hasText: /if an account exists/i }));
  const resets = async () =>
    (await mailbox.to(email)).filter((m) => m.html.includes('/reset-password'));
  await expect.poll(async () => (await resets()).length, 'the email the page promises').toBe(1);
  const link = linkIn((await resets())[0].html, '/reset-password');

  await page.goto(link);
  await ready(page.locator('#password'));
  await page.locator('#password').fill(nextPassword(unique));
  await page.locator('#confirm').fill(nextPassword(unique));
  await page.getByRole('button', { name: 'Update password' }).click();
  await expect(page).toHaveURL(/\/login/);
  await seenWithoutScrolling(page.getByText(/password (has been )?updated/i));
  await evidence(page, `J6-homeowner-${info.project.name}-happy`);
  await signIn(page, email, nextPassword(unique));
  await expect(page).toHaveURL(/\/account$/);

  const again = await page.request.post('/api/auth/reset-password', {
    data: {
      token: new URL(link, 'http://localhost').searchParams.get('token'),
      password: firstPassword(unique),
    },
  });
  expect(again.status(), 'a link works once').toBe(400);
});

test('J6 homeowner invalid: an unknown address learns nothing and a bad link is refused', async ({
  page,
  mailbox,
  unique,
}, info) => {
  const email = `j6i-${unique}@example.test`;
  await askForReset(page, email);
  await expect(page.getByRole('status').filter({ hasText: /if an account exists/i })).toBeVisible();
  expect(await mailbox.to(email)).toHaveLength(0);
  await page.goto(`/reset-password?token=not-a-real-link-${unique}`);
  await ready(page.locator('#password'));
  await page.locator('#password').fill(nextPassword(unique));
  await page.locator('#confirm').fill(nextPassword(unique));
  await page.getByRole('button', { name: 'Update password' }).click();
  const alert = page.getByRole('alert').filter({ hasText: /expired/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J6-homeowner-${info.project.name}-invalid`);
  await expect(alert).not.toContainText(SERVER_WORDS);
});

test('J6 homeowner unexpected: an outage is not reported as a sent email', async ({
  page,
  db,
  unique,
}, info) => {
  const email = `j6u-${unique}@example.test`;
  await createAccount(page, email, firstPassword(unique));
  await db.fail(email);
  const failed = replyFrom(page, '/api/auth/forgot-password');
  await askForReset(page, email);
  expect((await failed).status()).toBeGreaterThanOrEqual(500);
  const alert = page.getByRole('alert').filter({ hasText: /could not send/i });
  await seenWithoutScrolling(alert);
  await evidence(page, `J6-homeowner-${info.project.name}-unexpected`);
  await expect(alert).not.toContainText(SERVER_WORDS);
  await expect(page.getByRole('status').filter({ hasText: /if an account exists/i })).toHaveCount(
    0,
  );
  await db.heal(email);
});
