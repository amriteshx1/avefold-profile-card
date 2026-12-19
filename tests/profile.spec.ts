import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import activity from '../src/data/github-activity.json' with { type: 'json' };

const themeButton = (page: Page) => page.getByRole('button', { name: 'Dark mode' });
const shareButton = (page: Page) => page.getByRole('button', { name: 'Share profile' });

test('renders the profile and reflows across viewport widths', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');

  const name = page.getByRole('heading', { name: 'Amritesh Gautam', level: 1 });
  await expect(name).toBeVisible();
  await expect(page.getByText('Software Engineer', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Portrait of Amritesh Gautam' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Technical skills' }).getByRole('listitem'))
    .toHaveText(['TypeScript', 'React', 'Node.js']);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const width of [320, 390, 640, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const fits = await name.evaluate((heading) => {
      const nameLine = document.createRange();
      nameLine.selectNodeContents(heading);
      return (
        document.documentElement.scrollWidth <= window.innerWidth &&
        nameLine.getBoundingClientRect().right <= heading.getBoundingClientRect().right + 1
      );
    });
    expect(fits, `The name and page should fit at ${width}px`).toBe(true);
    await expect(shareButton(page)).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('starts in the system theme and keeps an explicit choice on reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');

  await themeButton(page).click();
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.reload();
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'false');

  await themeButton(page).click();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'true');
});

test('applies the saved theme before the React bundle loads', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('allows toggling when local storage is blocked', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => { throw new DOMException('Blocked', 'SecurityError'); },
    });
  });
  await page.goto('/');
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'false');
  await themeButton(page).click();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.reload();
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'false');
});

test('passes automated accessibility checks in both themes', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');

  for (const theme of ['light', 'dark']) {
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(result.violations).toEqual([]);
    if (theme === 'light') await themeButton(page).click();
  }
});

test('supports keyboard controls and respects reduced motion', async ({ page, browserName }) => {
  // WebKit uses Alt/Option+Tab to include buttons with its default tab focus settings.
  const nextControl = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press(nextControl);
  await expect(themeButton(page)).toBeFocused();
  await expect(themeButton(page)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(themeButton(page)).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press(nextControl);
  await expect(page.getByRole('link', { name: 'Portfolio' })).toBeFocused();
  await page.keyboard.press(nextControl);
  await expect(shareButton(page)).toBeFocused();
  await expect(shareButton(page)).toHaveCSS('outline-style', 'solid');
  await expect(shareButton(page)).toHaveCSS('transition-duration', '0s');
  await page.keyboard.press(nextControl);
  await expect(page.getByRole('link', { name: /GitHub contributions in/ })).toBeFocused();
});

test('shows experience and opens external links in new tabs', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/');
  const experience = page.getByRole('region', { name: 'Experience' });
  await expect(experience.getByRole('listitem')).toHaveCount(2);
  await expect(experience.getByText('UK stealth startup · Jan–Jul 2026')).toBeVisible();
  await expect(experience.getByText('Dodox.in · Nov–Dec 2025')).toBeVisible();
  const contributionStrip = page.getByRole('link', {
    name: `${activity.contributions.toLocaleString('en-US')} GitHub contributions in ${activity.through.slice(0, 4)}`,
  });
  await expect(page.locator('#contribution-date time')).toHaveAttribute('datetime', activity.through);
  await expect(page.getByRole('button')).toHaveCount(2);
  await expect(page.getByText('Longest streak')).toHaveCount(0);
  await expect(page.getByLabel('Contribution date')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const profileUrl = page.url();
  const externalLinks = [
    { link: page.getByRole('link', { name: 'Portfolio' }), url: 'https://amritesh.cv/' },
    { link: contributionStrip, url: `https://github.com/${activity.username}` },
  ];
  for (const { link, url } of externalLinks) {
    await expect(link).toHaveAttribute('href', url);
    await context.route(url, (route) => route.fulfill({ body: 'External profile' }));
    const [tab] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await expect(tab).toHaveURL(url);
    await expect(page).toHaveURL(profileUrl);
    await tab.close();
  }
});

test('passes the profile to native sharing when available', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => sessionStorage.setItem('shared', JSON.stringify(data)),
    });
  });
  await page.goto('/');
  await shareButton(page).click();
  await expect(shareButton(page)).toBeEnabled();
  expect(await page.evaluate(() => sessionStorage.getItem('shared'))).toBe(
    JSON.stringify({ title: 'Amritesh Gautam', text: 'Software Engineer', url: page.url() }),
  );
});

test('returns to the share button when native sharing is canceled', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async () => { throw new DOMException('Canceled', 'AbortError'); },
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => sessionStorage.setItem('copied', 'true') },
    });
  });
  await page.goto('/');
  await shareButton(page).focus();
  await page.keyboard.press('Enter');
  await expect(shareButton(page)).toBeFocused();
  await expect(shareButton(page)).toBeEnabled();
  await expect(page.getByRole('status')).toBeEmpty();
  expect(await page.evaluate(() => sessionStorage.getItem('copied'))).toBeNull();
});

for (const unavailable of ['missing', 'failed']) {
  test(`copies the URL when native sharing is ${unavailable}`, async ({ page }) => {
    await page.addInitScript((scenario) => {
      Object.defineProperty(navigator, 'share', {
        value: scenario === 'failed'
          ? async () => { throw new DOMException('Unavailable', 'NotAllowedError'); }
          : undefined,
      });
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async (url: string) => sessionStorage.setItem('copied', url) },
      });
    }, unavailable);
    await page.goto('/');
    await shareButton(page).click();
    await expect(page.getByRole('status')).toHaveText('Link copied.');
    expect(await page.evaluate(() => sessionStorage.getItem('copied'))).toBe(page.url());
  });
}

test('focuses and selects a manual copy field when clipboard access fails', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new DOMException('Blocked', 'NotAllowedError'); } },
    });
  });
  await page.goto('/');
  await shareButton(page).click();

  const field = page.getByRole('textbox', { name: 'Copy this link' });
  await expect(field).toHaveValue(page.url());
  await expect(field).toBeFocused();
  const selection = await field.evaluate((input: HTMLInputElement) =>
    input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0),
  );
  expect(selection).toBe(page.url());
});
