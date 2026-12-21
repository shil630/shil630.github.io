// Optional browser regression: NODE_PATH=<Playwright modules> node tests/tool-browser.cjs <production build> [Chrome executable]
// Serves only built files into an isolated context. All analytics collection is intercepted.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const build = path.resolve(process.argv[2]);
const type = file => ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' })[path.extname(file)] || 'application/octet-stream';
const events = page => page.evaluate(() => Array.from(window.dataLayer || []).filter(e => e[0] === 'event').map(e => [e[1], { ...e[2] }]));

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.argv[3] && process.argv[3] !== '--offline' ? { executablePath: process.argv[3] } : {}) });
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1440, height: 1000 } });
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== 'https://shiliang.me') return route.abort();
      const file = path.join(build, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '');
      if (!file.startsWith(build + path.sep)) return route.abort();
      try { await route.fulfill({ body: await fs.readFile(file), contentType: type(file) }); }
      catch { await route.fulfill({ status: 404, body: 'Not found' }); }
    });
    await context.addInitScript(() => {
      window.copyMode = 'success';
      const attempt = async () => {
        if (window.copyMode === 'fail') throw new Error('test clipboard denied');
      };
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: attempt,
        write: async () => { if (window.copyMode === 'text') throw new Error('test rich text denied'); await attempt(); }
      } });
      document.execCommand = () => false;
      window.print = () => {};
    });
    const page = await context.newPage();
    const errors = [];
    const css = (selector, prop) => page.locator(selector).first().evaluate(
      (node, key) => getComputedStyle(node).getPropertyValue(key).trim(), prop);
    const testPrint = async (variable, screenColor, printColor) => {
      await page.locator('meta[name="color-scheme"]').evaluate(meta => { meta.content = 'dark'; });
      assert.equal(await css('html', variable), screenColor);
      await page.emulateMedia({ media: 'print' });
      assert.equal(await css('html', variable), printColor);
      await page.emulateMedia({ media: 'screen' });
    };
    page.on('pageerror', e => errors.push(e.message));

    await page.goto('https://shiliang.me/tools/investment-checklist/?private=test#secret');
    assert.deepEqual((await events(page)).map(e => e[0]), ['tool_view']);
    const asset = page.locator('[name="context_asset"]');
    await asset.fill('PRIVATE_TEST_INPUT');
    await asset.fill('PRIVATE_TEST_INPUT_2');
    assert.equal((await events(page)).filter(([event]) => event === 'tool_start').length, 1);
    assert.equal((await events(page)).filter(([event, params]) => event === 'tool_action' && params.action === 'edit').length, 1);
    await page.locator('#saveBtn').click();
    assert.ok((await events(page)).some(([e, p]) => e === 'tool_complete' && p.action === 'save'));
    await page.reload();
    assert.equal(await asset.inputValue(), 'PRIVATE_TEST_INPUT_2');
    assert.deepEqual((await events(page)).map(e => e[0]), ['tool_view']);
    await page.locator('#copyBtn').click();
    assert.equal((await events(page)).filter(e => e[0] === 'tool_complete').length, 1);
    await page.evaluate(() => { window.copyMode = 'fail'; });
    await page.locator('#copyBtn').click();
    await page.locator('#printBtn').click();
    assert.equal((await events(page)).filter(e => e[0] === 'tool_complete').length, 1);
    assert.ok(!JSON.stringify(await events(page)).includes('PRIVATE_TEST_INPUT'));
    await testPrint('--ok-fg', '#6fd3a2', '#1f6b47');
    await page.locator('.quick-chip').first().hover();
    assert.notEqual(await css('.quick-chip', 'outline-style'), 'solid');
    const portfolio = page.locator('[name="calc_portfolio"]');
    await portfolio.fill('5000');
    await page.locator('.emotion-chip').first().click();
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('quota'); }; });
    page.once('dialog', d => d.accept());
    await page.locator('#resetBtn').click();
    assert.equal(await asset.inputValue(), '');
    assert.equal(await portfolio.inputValue(), '5000');
    assert.equal(await page.locator('.emotion-chip[aria-pressed="true"]').count(), 0);
    assert.ok(await page.locator('#draftWarning').isVisible());
    console.log('PASS checklist: save/restore, blocked reset, copy, print, privacy');

    await page.goto('https://shiliang.me/tools/wechat-formatter/');
    assert.deepEqual((await events(page)).map(e => e[0]), ['tool_view']);
    await page.locator('#source').fill('## PRIVATE_TEST_INPUT\n\n| A | B |\n|---|---|\n| 1 | 2 |');
    await page.locator('[data-theme]').nth(1).click();
    await page.locator('#copyBtn').click();
    await page.evaluate(() => { window.copyMode = 'text'; });
    await page.locator('#copyBtn').click();
    await page.evaluate(() => { window.copyMode = 'fail'; });
    await page.locator('#copyBtn').click();
    await page.getByText('复制失败，请手动选择预览文字', { exact: true }).waitFor();
    const download = page.waitForEvent('download');
    await page.locator('#downloadBtn').click();
    assert.equal((await download).suggestedFilename(), '正EV-公众号排版.html');
    assert.deepEqual((await events(page)).filter(e => e[0] === 'tool_complete').map(e => e[1].action), ['copy_rich', 'copy_text', 'download_html']);
    assert.equal(await page.locator('#preview table').count(), 1);
    assert.ok(!JSON.stringify(await events(page)).includes('PRIVATE_TEST_INPUT'));
    assert.equal(await css('.toolbar-actions', 'display'), 'flex');
    await page.setViewportSize({ width: 360, height: 780 });
    assert.equal(await css('.toolbar-actions', 'display'), 'flex');
    await page.locator('#source').fill('![示意](./local.png)');
    assert.ok(await page.locator('#editImageWarning').isVisible());
    await page.evaluate(() => { window.copyMode = 'success'; });
    await page.locator('#mobileCopyBtn').click();
    await page.locator('#mobileCopyBtn[data-copied]').waitFor();
    assert.match(await page.locator('#toast').textContent(), /1 张/);
    await page.locator('#tabPreview').click();
    assert.ok(await page.locator('#imageWarning').isVisible());
    await page.locator('.mobile-header .tool-theme-toggle').click();
    assert.notEqual(await css('.theme-dot', 'box-shadow'), 'none');
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('quota'); }; });
    await page.locator('[data-theme]').first().click();
    await page.locator('#tabEdit').click();
    assert.ok(await page.locator('#editSettingsWarning').isVisible());
    await page.setViewportSize({ width: 1440, height: 1000 });
    console.log('PASS formatter: table, copy, download, toolbar, mobile warnings and swatches');

    await page.goto('https://shiliang.me/tools/preflop-range/');
    assert.deepEqual((await events(page)).map(e => e[0]), ['tool_view']);
    await page.locator('#tab-UTG').press('ArrowRight');
    const hand = page.locator('#matrix [data-hand="AA"]');
    await hand.click();
    assert.ok(!(await events(page)).some(([, p]) => p.action === 'edit_range'));
    await page.locator('#mode-edit').click();
    await hand.click();
    await page.locator('#copy-button').click();
    assert.equal((await events(page)).filter(e => e[0] === 'tool_complete').length, 1);
    await page.evaluate(() => { window.copyMode = 'fail'; });
    await page.locator('#copy-button').click();
    assert.equal((await events(page)).filter(e => e[0] === 'tool_complete').length, 1);
    for (const [id, action] of [['clear-range', 'clear_range'], ['restore-range', 'restore_range']]) {
      page.once('dialog', dialog => dialog.accept());
      await page.locator('#' + id).click();
      assert.ok((await events(page)).some(([e, p]) => e === 'tool_action' && p.action === action));
    }
    assert.ok((await events(page)).some(([e, p]) => e === 'tool_action' && p.action === 'select_position'));
    assert.ok((await events(page)).some(([e, p]) => e === 'tool_action' && p.action === 'edit_range'));
    await testPrint('--diff-add-ink', '#b9f5d8', '#175c3a');
    assert.deepEqual(errors, []);
    console.log('PASS preflop: keyboard, edit, copy, reset, print');
    await page.goto('https://shiliang.me/archive/?private=test#secret');
    const originalTitle = await page.title();
    await page.locator('#lang-toggle').click();
    assert.match(await page.title(), /^Articles/);
    assert.equal(await page.locator('[data-year-unit]').first().textContent(), 'articles');
    await page.locator('#lang-toggle').click();
    assert.equal(await page.title(), originalTitle);
    assert.equal(await page.locator('[data-year-unit]').first().textContent(), '篇');
    for (const [selector, cta, placement, source] of [
      ['.topic-links a[href="/topics/investing/"]', 'topic_hub', 'archive_investment-checklist', 'archive'],
      ['.topic-tool', 'topic_tool', 'topic_header', 'investment-checklist-topic'],
      ['.tool-topic-link', 'tool_topic', 'tool_footer', 'investment-checklist']
    ]) {
      // Keep this document alive to inspect its outgoing command before navigating.
      const link = page.locator(selector);
      await link.evaluate(el => el.addEventListener('click', event => event.preventDefault(), { once: true }));
      await link.click();
      const clicks = (await events(page)).filter(([name]) => name === 'cta_click');
      assert.equal(clicks.length, 1);
      assert.deepEqual(clicks[0][1], {
        cta_type: cta, placement, content_slug: source,
        page_location: page.url().split(/[?#]/)[0], page_referrer: '', send_to: 'G-MQH963M94G'
      });
      await page.goto(new URL(await link.getAttribute('href'), page.url()).href);
    }
    assert.equal(new URL(page.url()).pathname, '/topics/investing/');
    console.log('PASS CTA: archive to investing topic to checklist and back');
    await context.close();
    if (process.argv.includes('--offline')) return;

    // Prove the deployed GTM container consumes the new standard commands.
    // Download public tag scripts only; collect/beacon requests are fulfilled locally.
    const transport = await browser.newContext({ serviceWorkers: 'block' });
    const collected = [];
    await transport.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.pathname.endsWith('/collect')) {
        collected.push(request.url() + '\n' + (request.postData() || ''));
        return route.fulfill({ status: 204 });
      }
      if (url.origin === 'https://shiliang.me') {
        const file = path.join(build, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
        if (!file.startsWith(build + path.sep)) return route.abort();
        try { return route.fulfill({ body: await fs.readFile(file), contentType: type(file) }); }
        catch { return route.fulfill({ status: 404, body: 'Not found' }); }
      }
      if (url.hostname === 'www.googletagmanager.com' && ['/gtm.js', '/gtag/js'].includes(url.pathname)) return route.continue();
      return route.abort();
    });
    const probe = await transport.newPage();
    await probe.goto('https://shiliang.me/tools/preflop-range/');
    await probe.locator('#tab-UTG').press('ArrowRight');
    await probe.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }); });
    await probe.locator('#copy-button').click();
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline && !collected.some(s => s.includes('en=tool_complete'))) await new Promise(r => setTimeout(r, 100));
    for (const event of ['tool_view', 'tool_start', 'tool_action', 'tool_complete']) {
      assert.ok(collected.some(s => s.includes('tid=G-MQH963M94G') && s.includes('en=' + event) && s.includes('ep.tool_id=preflop-range')), 'GTM did not generate collect for ' + event);
    }
    console.log('PASS GTM transport: real container generated GA4 tool_view/start/action/complete requests; ALL collection blocked from network');
    await transport.close();
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
