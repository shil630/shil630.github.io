// Optional regression: NODE_PATH=<Playwright modules> node tests/about-browser.cjs [mini revision]
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const origin = 'http://127.0.0.1:14126';

async function openAbout(browser, width, height, lang = 'zh', theme = 'light') {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' });
  await page.addInitScript(([language, scheme]) => {
    localStorage.setItem('site-lang', language);
    localStorage.setItem('color-scheme', scheme);
  }, [lang, theme]);
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort());
  const response = await page.goto(origin + '/about/');
  assert.equal(response.status(), 200);
  if (process.argv[2]) assert.equal(response.headers()['x-preview-revision'], process.argv[2]);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('data-ui-lang'), lang);
  assert.equal(await page.locator('meta[name="color-scheme"]').getAttribute('content'), theme);
  return page;
}

async function checkAbout(browser, width, height) {
  const page = await openAbout(browser, width, height);
  const header = await page.locator('.site-header').evaluate(el => el.getBoundingClientRect().bottom);
  assert.equal(header, width === 375 ? 55 : 73);
  assert.equal(await page.locator('.site-header').evaluate(el => getComputedStyle(el).borderBottomColor),
    'rgba(0, 0, 0, 0)');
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

async function checkResume(browser, lang, theme) {
  const page = await openAbout(browser, 1440, 900, lang, theme);
  const cards = page.locator('.resume-card');
  assert.equal(await cards.count(), 4);
  await cards.evaluateAll(elements => Promise.all(elements.map(el => {
    const image = new Image();
    const mask = getComputedStyle(el, '::before').maskImage;
    image.src = mask.match(/^url\("([^"]+)"\)$/)[1];
    return image.decode();
  })));
  // Include the old misalignment range and both sides of the new breakpoint.
  for (const width of [320, 375, 780, 875, 876, 877, 878, 907, 908, 936, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const rects = await cards.evaluateAll(elements => elements.map(el => {
      const meta = el.querySelector('.resume-meta-row');
      return {
        top: el.getBoundingClientRect().top,
        fits: el.scrollWidth <= el.clientWidth && meta.scrollWidth <= meta.clientWidth
      };
    }));
    assert.ok(rects.every(r => r.fits), lang + ' card overflow at ' + width);
    if (width < 908) {
      assert.ok(rects[2].top > rects[1].top, 'expected stacked timelines at ' + width);
    } else {
      assert.equal(rects[0].top, rects[2].top, 'first row at ' + width);
      assert.equal(rects[1].top, rects[3].top, 'second row at ' + width);
    }
  }
  await page.emulateMedia({ forcedColors: 'active' });
  assert.ok(await cards.first().evaluate(el => getComputedStyle(el, '::before').backgroundColor
    !== getComputedStyle(el).backgroundColor), 'forced colors should preserve the mark');
  await page.emulateMedia({ forcedColors: 'none', media: 'print' });
  assert.equal(await cards.first().evaluate(el => getComputedStyle(el, '::before').printColorAdjust), 'exact');
  await page.emulateMedia({ media: 'screen' });
  if (lang === 'en') {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const link = page.locator('.resume-work-link');
    assert.ok(await link.evaluate(el => el.offsetHeight < 2 * parseFloat(getComputedStyle(el).lineHeight)
      && el.getBoundingClientRect().left >= el.parentElement.getBoundingClientRect().left
      && el.getBoundingClientRect().right <= el.parentElement.getBoundingClientRect().right));
  }
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await checkAbout(browser, 375, 812);
    await checkAbout(browser, 1440, 1500);
    await checkResume(browser, 'zh', 'light');
    await checkResume(browser, 'en', 'dark');
  } finally {
    await browser.close();
  }
})();
