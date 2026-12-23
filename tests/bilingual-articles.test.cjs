const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const rootDir = path.join(__dirname, '..');
const mainJs = fs.readFileSync(path.join(rootDir, 'assets/js/main.js'), 'utf8');

function createMockElement(tagName, { attrs = {}, textContent = '' } = {}) {
  const store = Object.assign({}, attrs);
  const listeners = {};
  const children = [];
  let _text = textContent;
  return {
    tagName: tagName.toUpperCase(),
    get textContent() { return _text; },
    set textContent(v) {
      _text = String(v);
      if (_text === '') children.length = 0;
    },
    value: '',
    hidden: Object.prototype.hasOwnProperty.call(store, 'hidden'),
    lang: store.lang || '',
    href: store.href || '',
    open: false,
    scrollTop: 0,
    children,
    classList: {
      add() {},
      remove() {},
      toggle() { return false; },
      contains() { return false; }
    },
    matches() { return false; },
    closest() { return null; },
    focus() {},
    showModal() { this.open = true; },
    close() { this.open = false; },
    setAttribute(k, v) {
      store[k] = String(v);
      if (k === 'href') this.href = String(v);
      if (k === 'lang') this.lang = String(v);
    },
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
    },
    removeAttribute(k) { delete store[k]; },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(store, k); },
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    dispatchEvent(type, extra = {}) {
      (listeners[type] || []).forEach(fn => fn(Object.assign({ target: this, preventDefault() {} }, extra)));
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    querySelectorAll: () => [],
    querySelector: () => null
  };
}

function runMain({ pathname = '/', initialLang = null, postArticle = null, bilingualLinks = [], langZh = [], langEn = [], cmdIndex = null } = {}) {
  const htmlRoot = createMockElement('html');
  const langToggleBtn = createMockElement('button');
  const storage = {};
  if (initialLang !== null) storage['site-lang'] = initialLang;

  const cmdPalette = cmdIndex ? createMockElement('dialog') : null;
  const cmdInput = cmdIndex ? createMockElement('input') : null;
  const cmdResults = cmdIndex ? createMockElement('div') : null;
  const cmdEmpty = cmdIndex ? createMockElement('p') : null;
  const cmdTrigger = cmdIndex ? createMockElement('button') : null;
  const cmdIndexNode = cmdIndex ? createMockElement('script', { textContent: JSON.stringify(cmdIndex) }) : null;

  const location = { pathname, search: '', href: pathname };

  const mockDocument = {
    documentElement: htmlRoot,
    getElementById(id) {
      if (id === 'lang-toggle') return langToggleBtn;
      if (id === 'cmd-palette') return cmdPalette;
      if (id === 'cmd-input') return cmdInput;
      if (id === 'cmd-results') return cmdResults;
      if (id === 'cmd-empty') return cmdEmpty;
      if (id === 'cmd-trigger') return cmdTrigger;
      if (id === 'cmd-index') return cmdIndexNode;
      return null;
    },
    querySelector(selector) {
      if (selector === "article.post[lang='en'], article.post[data-alt-url-en]" &&
          (postArticle?.lang === 'en' || postArticle?.hasAttribute('data-alt-url-en'))) return postArticle;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'a[data-href-zh][data-href-en]') return bilingualLinks;
      if (selector === '.lang-zh') return langZh;
      if (selector === '.lang-en') return langEn;
      return [];
    },
    createElement: tag => createMockElement(tag),
    addEventListener() {}
  };

  vm.runInNewContext(mainJs, {
    window: {
      addEventListener() {},
      requestAnimationFrame(fn) { fn(); },
      location
    },
    document: mockDocument,
    HTMLDialogElement: { prototype: { closedBy: 'any' } },
    localStorage: {
      getItem: k => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: k => { delete storage[k]; }
    },
    navigator: { platform: 'MacIntel', userAgent: 'Mac' }
  });

  return { htmlRoot, langToggleBtn, storage, location, cmdTrigger, cmdInput, cmdResults };
}

function preflight(files, tz = 'UTC') {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'bilingual-test-'));
  try {
    for (const file of ['check', '_config.yml']) fs.copyFileSync(path.join(rootDir, file), path.join(cwd, file));
    for (const [file, fields] of Object.entries(files)) {
      const dest = path.join(cwd, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, '---\n' + fields + '\n---\nFixture\n');
    }
    return spawnSync('bash', ['check', '--preflight'], { cwd, encoding: 'utf8', env: { ...process.env, TZ: tz } });
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

test('preflight rejects unpublished pages before sync, including nested HTML and Markdown', () => {
  for (const [file, field] of Object.entries({
    '_pages/en/other/index.html': 'private: true',
    '_pages/landing.markdown': 'published: false',
    '_posts/2020-07-23-example.html': 'draft: true',
    '_pages/en/posts/hidden.md': 'draft: "true"'
  })) {
    const result = preflight({ [file]: field });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /公开目录/);
  }
});

test('preflight checks English pair and typed timestamps across midnight and host time zones', () => {
  const zh = { '_posts/2020-07-23-example.md': 'layout: post\nlang: zh' };
  const file = '_pages/en/posts/example.md';
  const valid = ['layout: post', 'lang: en', 'slug: example', 'title: Example', 'description: Summary',
    'permalink: /en/posts/2020/07/23/example/', 'date: 2020-07-24 01:38:38 +0800',
    'last_modified_at: 2020-07-24 01:45:00 +0800'].join('\n');
  for (const zone of ['Asia/Shanghai', 'America/Los_Angeles']) {
    const result = preflight({ ...zh, [file]: valid }, zone);
    assert.equal(result.status, 0, result.stderr);
  }
  for (const [from, to, reason] of [
    ['slug: example', 'slug: wrong', /slug/],
    ['07/23', '07/24', /permalink/],
    [' 01:38:38 +0800', '', /date 需/],
    [' 01:45:00 +0800', '', /last_modified_at 需/],
    ['01:45', '01:00', /早于发布/]
  ]) {
    const result = preflight({ ...zh, [file]: valid.replace(from, to) });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, reason);
  }
  assert.match(preflight({ [file]: valid }).stderr, /中文原文/);
});

test('standalone English article starts in English despite a saved zh preference and never navigates to a missing peer', () => {
  const postArticle = createMockElement('article', { attrs: { lang: 'en' } });
  const ctx = runMain({ postArticle, initialLang: 'zh', pathname: '/drafts/example/' });
  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'en');
  assert.equal(ctx.storage['site-lang'], 'zh');
  ctx.langToggleBtn.dispatchEvent('click');
  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'zh');
  assert.equal(ctx.location.href, '/drafts/example/');
});

test('list pages swap article hrefs and bilingual blocks when toggling 中 / EN', () => {
  const card = createMockElement('a', {
    attrs: {
      href: '/posts/2026/10/16/investment-system-information-layering/',
      'data-href-zh': '/posts/2026/10/16/investment-system-information-layering/',
      'data-href-en': '/en/posts/2026/10/16/investment-system-information-layering/'
    }
  });
  const zhBlock = createMockElement('span');
  const enBlock = createMockElement('span', { attrs: { hidden: '' } });

  const ctx = runMain({ bilingualLinks: [card], langZh: [zhBlock], langEn: [enBlock] });

  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'zh');
  assert.equal(card.getAttribute('href'), '/posts/2026/10/16/investment-system-information-layering/');
  assert.equal(zhBlock.hidden, false);
  assert.equal(enBlock.hidden, true);

  ctx.langToggleBtn.dispatchEvent('click');

  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'en');
  assert.equal(ctx.storage['site-lang'], 'en');
  assert.equal(card.getAttribute('href'), '/en/posts/2026/10/16/investment-system-information-layering/');
  assert.equal(zhBlock.hidden, true);
  assert.equal(enBlock.hidden, false);
});

test('direct visit to an English article sets EN chrome and toggling navigates to the paired Chinese article', () => {
  const postArticle = createMockElement('article', {
    attrs: {
      lang: 'en',
      'data-alt-url-zh': '/posts/2026/12/16/crowdstrike-valuation-analysis/'
    }
  });

  const ctx = runMain({
    pathname: '/en/posts/2026/12/16/crowdstrike-valuation-analysis/',
    initialLang: null,
    postArticle
  });

  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'en');
  assert.equal(ctx.storage['site-lang'], 'en');

  ctx.langToggleBtn.dispatchEvent('click');

  assert.equal(ctx.storage['site-lang'], 'zh');
  assert.equal(ctx.location.href, '/posts/2026/12/16/crowdstrike-valuation-analysis/');
});

test('paired Chinese article matches page language even when EN was stored and toggling navigates to English', () => {
  const postArticle = createMockElement('article', {
    attrs: {
      lang: 'zh',
      'data-alt-url-en': '/en/posts/2026/12/16/crowdstrike-valuation-analysis/'
    }
  });

  const ctx = runMain({
    pathname: '/posts/2026/12/16/crowdstrike-valuation-analysis/',
    initialLang: 'en',
    postArticle
  });

  assert.equal(ctx.htmlRoot.getAttribute('data-ui-lang'), 'zh');

  ctx.langToggleBtn.dispatchEvent('click');
  assert.equal(ctx.storage['site-lang'], 'en');
  assert.equal(ctx.location.href, '/en/posts/2026/12/16/crowdstrike-valuation-analysis/');
});

test('command palette surfaces English titles and /en/posts/ links in EN mode while matching both languages', () => {
  const cmdIndex = {
    pages: [],
    tools: [],
    posts: [
      {
        title: '接近40倍营收、132倍现金流假设：CrowdStrike为什么这么贵？',
        sub: '股东视角下，用当季自由现金流和股票激励对一遍账',
        title_en: 'Nearly 40x Guided Sales and 132x Assumed Cash Flow: Why Is CrowdStrike Priced Like This?',
        sub_en: 'Checking quarterly free cash flow against stock-based compensation as a shareholder',
        url: '/posts/2026/12/16/crowdstrike-valuation-analysis/',
        url_en: '/en/posts/2026/12/16/crowdstrike-valuation-analysis/',
        series: '投资',
        series_en: 'Investing',
        lang: 'zh',
        date: '2026-12-16',
        tags: ['CrowdStrike', '自由现金流'],
        tags_en: ['CrowdStrike', 'Free Cash Flow']
      }
    ]
  };

  const ctx = runMain({ initialLang: 'en', cmdIndex });
  ctx.cmdTrigger.dispatchEvent('click');
  ctx.cmdInput.value = '股票激励';
  ctx.cmdInput.dispatchEvent('input');

  const linkNodes = ctx.cmdResults.children.filter(el => el.tagName === 'A');
  assert.equal(linkNodes.length, 1);
  assert.equal(linkNodes[0].href, '/en/posts/2026/12/16/crowdstrike-valuation-analysis/');
  assert.equal(linkNodes[0].lang, 'en');
  assert.equal(linkNodes[0].children[0].children[0].textContent, cmdIndex.posts[0].title_en);
});

test('EN search keeps an untranslated post readable and links to its Chinese URL', () => {
  const post = { title: '仅有中文的文章', lang: 'zh', url: '/posts/2026/12/20/example/', date: '2026-12-20', title_en: '', url_en: '' };
  const ctx = runMain({ initialLang: 'en', cmdIndex: { posts: [post] } });
  ctx.cmdTrigger.dispatchEvent('click');
  ctx.cmdInput.value = '仅有中文';
  ctx.cmdInput.dispatchEvent('input');
  const link = ctx.cmdResults.children.find(el => el.tagName === 'A');
  assert.equal(link.href, post.url);
  assert.equal(link.lang, 'zh');
  assert.equal(link.children[0].children[0].textContent, post.title);
  assert.equal(link.children[1].textContent, '中文 · 2026-12-20');
});
