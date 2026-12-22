// Optional regression: NODE_PATH=<Playwright modules> node tests/about-browser.cjs [mini revision]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://127.0.0.1:14126';

async function checkAbout(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
  const response = await page.goto(origin + '/about/');
  assert.equal(response.status(), 200);
  if (process.argv[2]) assert.equal(response.headers()['x-preview-revision'], process.argv[2]);
  await page.evaluate(() => document.fonts.ready);

  const header = await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().bottom);
  const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
  assert.ok(padding >= header + 8, 'sticky header needs room for the focus ring');
  const gap = await page.evaluate(() => document.querySelector('.about-details').getBoundingClientRect().bottom
    - document.querySelector('.about-contact-grid').getBoundingClientRect().bottom);
  assert.ok(Math.abs(gap) < 1, 'details should end at the contact grid');

  // Stop between the two former panels. Catch delayed scroll handlers as well as CSS snapping.
  const offset = await page.locator('.about-opening').evaluate(el => Math.round(el.offsetHeight / 2));
  await page.mouse.move(100, 200);
  await page.mouse.wheel(0, offset);
  await page.waitForFunction(() => scrollY > 0);
  await page.waitForTimeout(550);
  assert.equal(await page.evaluate(() => scrollY), offset);
  for (const selector of ['.about-opening', '.about-details']) {
    assert.equal(await page.locator(selector).evaluate(el => getComputedStyle(el).opacity), '1');
  }

  // Put a link behind the sticky header, then tab back to it from the next control.
  if (width === 375) {
    await page.evaluate(() => {
      document.querySelector('.about-contact-main').focus({ preventScroll: true });
      const top = document.querySelector('.resume-work-link').getBoundingClientRect().top;
      window.scrollBy({ top: top - 10, behavior: 'instant' });
    });
    await page.keyboard.press('Shift+Tab');
    await page.waitForFunction(() => {
      const link = document.activeElement;
      const rect = link.getBoundingClientRect();
      return link.matches('.resume-work-link:focus-visible') && rect.bottom <= innerHeight &&
        rect.top >= document.querySelector('.site-header').getBoundingClientRect().bottom + 4;
    }, null, { timeout: 3000 });
  }
  console.log(width, height, { header, padding, gap, offset });
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await checkAbout(browser, 375, 812);
    await checkAbout(browser, 1440, 1500);
  } finally {
    await browser.close();
  }
})();
