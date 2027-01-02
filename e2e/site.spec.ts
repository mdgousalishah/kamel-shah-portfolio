import { expect, test, type Page } from '@playwright/test';

/** Problems the page itself reports. Nothing is sent: every /api call is answered here. */
let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    const own = r.url().startsWith('http://localhost') && !r.url().includes('/api/') && !r.url().includes('/_vercel/');
    if (own && r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, json: { error: 'not mocked' } }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
});
test.afterEach(() => expect(errors).toEqual([]));

const isPhone = () => test.info().project.name === 'phone';

/** Scrolls through the page, so content that loads on scroll is checked too. */
async function readThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
}

for (const path of ['/', '/profile/', '/hire/', '/recruiters/', '/league/', '/showcase/', '/work/campusone/', '/work/whatsapp-bot/', '/work/aws-cloud/']) {
  test(`${path} loads without errors, broken images or sideways scrolling`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    await readThrough(page);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc));
    expect(broken).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

async function fillContact(page: Page) {
  await page.goto('/#contact');
  await page.fill('#contact-first-name', 'Asha');
  await page.fill('#contact-last-name', 'Rao');
  await page.fill('#contact-email', 'asha@example.com');
  await page.fill('#contact-message', 'I need a website for my shop.');
}

test('contact form sends the message and confirms it', async ({ page }) => {
  let sent: Record<string, string> = {};
  await page.route('**/api/contact', (r) => {
    sent = r.request().postDataJSON();
    return r.fulfill({ json: { ok: true } });
  });
  await fillContact(page);
  await page.click('#contact-submit-btn');
  await expect(page.locator('#contact-message')).toHaveCount(0);
  expect(sent).toMatchObject({ firstName: 'Asha', email: 'asha@example.com', website: '' });
});

test('contact form shows the error and keeps the message when sending fails', async ({ page }) => {
  await page.route('**/api/contact', (r) => r.fulfill({ status: 502, json: { error: 'Could not send.' } }));
  await fillContact(page);
  await page.click('#contact-submit-btn');
  await expect(page.locator('#contact-error-banner')).toContainText('Could not send.');
  await expect(page.locator('#contact-message')).toHaveValue('I need a website for my shop.');
});

test('assistant answers from built-in facts when the server is unavailable', async ({ page }) => {
  await page.goto('/hire/');
  await page.getByRole('button', { name: 'Open Kamel AI assistant' }).click();
  await page.getByRole('textbox', { name: 'Ask Kamel AI a question' }).fill('Tell me about CampusOne');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('dialog', { name: 'Kamel AI assistant' })).toContainText('school ERP');
});

test('light mode can be switched on and is remembered', async ({ page }) => {
  await page.goto('/');
  if (isPhone()) await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('switch', { name: 'Light mode' }).locator('visible=true').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
});

test('command menu opens from the header button', async ({ page }) => {
  test.skip(isPhone(), 'the button is for larger screens');
  await page.goto('/');
  await page.getByRole('button', { name: 'Open command menu' }).click();
  await page.getByRole('combobox').or(page.getByPlaceholder(/Search sections/)).first().fill('league');
  await expect(page.getByRole('option', { name: /Football league tools/ })).toBeVisible();
});
