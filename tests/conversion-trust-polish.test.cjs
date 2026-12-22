const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const rootDir = path.join(__dirname, '..');
const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const toolsHtml = fs.readFileSync(path.join(rootDir, '_pages/tools.html'), 'utf8');
const aboutHtml = fs.readFileSync(path.join(rootDir, '_pages/about.html'), 'utf8');
const workHtml = fs.readFileSync(path.join(rootDir, '_pages/work.html'), 'utf8');
const thesiseeInclude = fs.readFileSync(path.join(rootDir, '_includes/product-thesisee-card.html'), 'utf8');
const configYml = fs.readFileSync(path.join(rootDir, '_config.yml'), 'utf8');
const mainJs = fs.readFileSync(path.join(rootDir, 'assets/js/main.js'), 'utf8');

function createMockElement(tagName, { id = '', attrs = {}, textContent = '' } = {}) {
  const attrMap = { ...attrs };
  const listeners = {};
  const children = [];
  const el = {
    id,
    tagName: tagName.toUpperCase(),
    textContent,
    innerText: textContent,
    value: '',
    hidden: false,
    offsetWidth: 44,
    nextElementSibling: null,
    parentNode: null,
    children,
    style: {},
    classList: {
      add() {},
      remove() {},
      toggle() { return false; },
      contains() { return false; }
    },
    setAttribute(k, v) { attrMap[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k) ? attrMap[k] : null; },
    removeAttribute(k) { delete attrMap[k]; },
    toggleAttribute(k, enabled) { if (enabled) el.setAttribute(k, ''); else el.removeAttribute(k); },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrMap, k); },
    addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
    emit(type, event = {}) { (listeners[type] || []).forEach(fn => fn(event)); },
    appendChild(child) {
      child.parentNode = el;
      children.push(child);
      return child;
    },
    removeChild(child) {
      const idx = children.indexOf(child);
      if (idx !== -1) children.splice(idx, 1);
      child.parentNode = null;
      return child;
    },
    matches(sel) {
      if (sel === 'input, textarea') return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';
      if (sel === 'button[command^="--copy"]') return el.tagName === 'BUTTON' && (el.getAttribute('command') || '').startsWith('--copy');
      return false;
    },
    closest(sel) {
      return el.matches(sel) ? el : null;
    },
    select() {},
    focus(opts) { el._focusCalls.push(opts || null); },
    _focusCalls: [],
    querySelectorAll: () => [],
    querySelector: () => null
  };
  return el;
}

function bootCopyRuntime({
  supportsCommandEvent = false,
  lang = 'zh',
  writeTextImpl = null,
  execCommandImpl = null,
  setup
} = {}) {
  const docListeners = [];
  const timers = [];
  let nextTimerId = 1;
  const activeTimers = new Map();

  const emailTarget = createMockElement('span', { id: 'about-contact-email', textContent: '  shiliangbj12@gmail.com  ' });
  const copyBtn = createMockElement('button', {
    attrs: { type: 'button', command: '--copy', commandfor: 'about-contact-email' }
  });
  const statusTip = createMockElement('span', { attrs: { role: 'status' } });
  copyBtn.nextElementSibling = statusTip;

  const body = createMockElement('body');
  const htmlRoot = createMockElement('html');

  const byId = {
    'about-contact-email': emailTarget
  };

  const mockDocument = {
    documentElement: htmlRoot,
    body,
    activeElement: copyBtn,
    getElementById: id => byId[id] || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: tag => createMockElement(tag),
    execCommand: execCommandImpl || (() => false),
    addEventListener(type, fn, capture) {
      docListeners.push({ type, fn, capture: !!capture });
    }
  };

  const mockWindow = {
    location: { pathname: '/about/', search: '' },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {},
    requestAnimationFrame: fn => fn(),
    setTimeout: (fn, ms) => {
      const id = nextTimerId++;
      activeTimers.set(id, { fn, ms });
      timers.push({ id, fn, ms });
      return id;
    },
    clearTimeout: id => {
      activeTimers.delete(id);
    }
  };

  if (supportsCommandEvent) {
    mockWindow.CommandEvent = function MockCommandEvent() {};
  }

  function MockHTMLElement() {}

  const clipboardCalls = [];
  const mockNavigator = {
    platform: 'MacIntel',
    userAgent: 'Mozilla/5.0'
  };
  if (writeTextImpl) {
    mockNavigator.clipboard = {
      writeText(text) {
        clipboardCalls.push(text);
        return writeTextImpl(text);
      }
    };
  }

  const context = {
    window: mockWindow,
    document: mockDocument,
    HTMLElement: MockHTMLElement,
    HTMLDialogElement: { prototype: { closedBy: '' } },
    localStorage: {
      getItem: k => (k === 'site-lang' ? lang : null),
      setItem() {},
      removeItem() {}
    },
    navigator: mockNavigator,
    Promise,
    WeakMap,
    setTimeout: mockWindow.setTimeout,
    clearTimeout: mockWindow.clearTimeout
  };
  if (supportsCommandEvent) {
    context.CommandEvent = mockWindow.CommandEvent;
  }

  if (setup) setup({ byId, doc: mockDocument, copyBtn, emailTarget, win: mockWindow });
  vm.runInNewContext(mainJs, context);

  return {
    copyBtn,
    statusTip,
    emailTarget,
    body,
    docListeners,
    clipboardCalls,
    activeTimers,
    runNextTick: () => new Promise(resolve => setImmediate(resolve)),
    flushActiveTimers: () => {
      Array.from(activeTimers.entries()).forEach(([id, entry]) => {
        activeTimers.delete(id);
        entry.fn();
      });
    }
  };
}

test('product-thesisee-card include is shared between homepage and /tools/ without polluting home-tool-card count', () => {
  assert.match(thesiseeInclude, /class="tool-external-card"/);
  assert.match(thesiseeInclude, /<a\b[^>]*\shref="https:\/\/thesisee\.com\/?"/);
  assert.match(thesiseeInclude, /<a\b[^>]*\shref="https:\/\/thesisee\.com\/cases\/"/);
  assert.match(thesiseeInclude, /<a\b[^>]*\shref="https:\/\/thesisee\.com\/how-we-verify\/"/);
  assert.match(thesiseeInclude, /data-placement="\{\{\s*include\.placement\s*\|\s*default:\s*'tool_directory'\s*\}\}"/);

  assert.match(indexHtml, /\{%\s*include\s+product-thesisee-card\.html\s+placement="home_tools"\s*%\}/);
  assert.ok(!thesiseeInclude.includes('home-tool-card'), 'External ThesisSee card must not carry home-tool-card class');

  assert.match(toolsHtml, /\{%\s*include\s+product-thesisee-card\.html\s+placement="tool_directory"\s*%\}/);
});

test('/about/ and /work/ declare non-nested command="--copy" buttons with adjacent sibling role="status" outside the button', () => {
  assert.match(aboutHtml, /<div\s+class="about-contact-card about-contact-card--split">/);
  assert.match(aboutHtml, /<span\s+class="about-contact-val"\s+id="about-contact-email">/);
  assert.match(aboutHtml, /<button\s+type="button"\s+class="copy-email-btn"\s+command="--copy"\s+commandfor="about-contact-email"/);
  assert.match(aboutHtml, /<\/button>\s*<span\s+class="copy-status"\s+role="status"><\/span>/);
  const aboutMailAnchor = aboutHtml.match(/<a\b[^>]*class="[^"]*about-contact-main[^"]*"[^>]*>([\s\S]*?)<\/a>/);
  assert.ok(aboutMailAnchor && !/<button\b/.test(aboutMailAnchor[1]), 'Copy button must never be nested inside mailto <a>');

  assert.match(workHtml, /<span\s+class="work-contact-email"\s+id="work-contact-email">/);
  const [intro, footer] = workHtml.split('<div class="work-contact-card">');
  const dialog = intro.match(/<dialog\b[\s\S]*?<\/dialog>/)[0];
  for (const [section, placement, target] of [
    [dialog, 'work_dialog', 'work-dialog-email'],
    [footer, 'work_contact', 'work-contact-email']
  ]) {
    assert.ok(section.includes('id="' + target + '"'));
    const [anchor] = section.match(/<a class="work-contact-btn" href="mailto:[\s\S]*?<\/a>/);
    assert.doesNotMatch(anchor, /<button\b/);
    assert.ok(anchor.includes('data-track-cta data-cta-type="contact_email" data-placement="' + placement + '"'));
    const [copy] = section.match(/<button[^>]+command="--copy"[^>]*>[\s\S]*?<\/button>\s*<span class="copy-status" role="status"><\/span>/);
    assert.ok(copy.includes('commandfor="' + target + '"'));
    assert.ok(copy.includes('data-track-cta data-cta-type="copy_email" data-placement="' + placement + '"'));
  }
});

function bootWork({ missing, ...options } = {}) {
  const dialog = createMockElement('dialog');
  const palette = createMockElement('dialog');
  const lightbox = createMockElement('dialog');
  for (const modal of [dialog, palette, lightbox]) {
    modal.showModal = () => { modal.open = true; };
    modal.close = () => { modal.open = false; modal.emit('close'); };
  }
  const title = createMockElement('h2');
  const mail = createMockElement('a', { attrs: { href: 'mailto:author@example.org' } });
  const cards = [['设计 & 系统', 'Design & Systems'], ['产品', 'Product #2']].map(([zh, en]) =>
    Object.assign(createMockElement('button', { attrs: { 'data-title-zh': zh, 'data-title-en': en } }), { hidden: true }));
  const image = createMockElement('img');
  image.src = '/article.jpg';
  const runtime = bootCopyRuntime({ ...options, supportsCommandEvent: true,
    setup({ byId, doc, copyBtn }) {
      Object.assign(byId, {
        'work-dialog': dialog, 'work-dialog-title': missing === 'title' ? null : title,
        'image-lightbox': lightbox, 'lightbox-img': createMockElement('img'),
        'cmd-palette': palette, 'cmd-input': createMockElement('input'), 'cmd-results': createMockElement('div')
      });
      dialog.querySelector = selector => selector === '.copy-email-btn' ? copyBtn : missing === 'mail' ? null : mail;
      dialog.contains = node => node === copyBtn;
      copyBtn.closest = selector => selector === 'dialog' || (selector === 'dialog[open]' && dialog.open) ? dialog : null;
      doc.activeElement = doc.body;
      doc.querySelectorAll = selector => ({ '.work-request': cards, '.prose img': [image] })[selector] || [];
      doc.querySelector = selector => selector === 'dialog[open]' && dialog.open ? dialog : null;
    }
  });
  const dispatch = (type, event) => runtime.docListeners.filter(l => l.type === type).forEach(l => l.fn(event));
  const copy = () => dispatch('command', { command: '--copy', source: runtime.copyBtn, target: runtime.emailTarget });
  return { ...runtime, cards, dialog, title, mail, palette, image, lightbox, dispatch, copy };
}

test('only an opened case lightbox reports a zoom, with stable IDs instead of the image URL', () => {
  const dialog = createMockElement('dialog');
  const button = createMockElement('button', { attrs: {
    'data-lightbox-src': '/screen.webp?private', 'data-work-image': 'screen'
  } });
  const events = [];
  dialog.showModal = () => {};
  bootCopyRuntime({ setup({ byId, doc, win }) {
    byId['image-lightbox'] = dialog;
    doc.querySelectorAll = selector => selector.startsWith('.work-case ') ? [button] : [];
    win.siteAnalytics = {
      contentSlug: () => 'site-manager',
      track: (name, params) => events.push([name, { ...params }])
    };
  } });
  button.emit('click');
  assert.equal(events.length, 0);
  dialog.showModal = () => { dialog.open = true; };
  button.emit('click');
  assert.deepEqual(events, [['work_image_zoom', { content_slug: 'site-manager', image_id: 'screen' }]]);
});

test('work requests localize the title and replace rather than append the encoded subject', () => {
  for (const lang of ['zh', 'en']) {
    const ctx = bootWork({ lang });
    for (const card of ctx.cards) {
      assert.equal(card.hidden, false);
      card.emit('click');
      assert.equal(ctx.dialog.open, true);
      const title = card.getAttribute('data-title-' + lang);
      assert.equal(ctx.title.lang, lang);
      assert.equal(ctx.title.textContent, title);
      const prefix = lang === 'zh' ? '想了解作品详情：' : 'Project Details: ';
      assert.equal(ctx.mail.href, 'mailto:author@example.org?subject=' + encodeURIComponent(prefix + title));
      ctx.dialog.close();
    }
  }
});

test('work dialog blocks palette shortcuts only while open', () => {
  const ctx = bootWork();
  for (const shortcut of [{ key: 'k', metaKey: true }, { key: 'K', ctrlKey: true }, { key: '/' }]) {
    ctx.cards[0].emit('click');
    const press = () => ctx.dispatch('keydown', { ...shortcut, preventDefault() {} });
    press();
    assert.ok(!ctx.palette.open);
    ctx.dialog.close();
    press();
    assert.equal(ctx.palette.open, true);
    ctx.palette.close();
  }
});

test('missing work elements leave requests hidden and do not break article image zoom', () => {
  for (const missing of ['mail', 'title']) {
    const ctx = bootWork({ missing });
    assert.ok(ctx.cards.every(card => card.hidden));
    ctx.image.emit('click');
    assert.equal(ctx.lightbox.open, true);
    ctx.lightbox.close();
    ctx.image.emit('keydown', { key: 'Enter', preventDefault() {} });
    assert.equal(ctx.lightbox.open, true);
  }
});

test('fallback selects inside the modal even with body focus; closing clears success and failure', async () => {
  for (const writeTextImpl of [null, () => Promise.reject(Error('denied')), () => { throw Error('blocked'); }]) {
    let copied;
    const ctx = bootWork({ writeTextImpl, execCommandImpl() {
      copied = ctx.dialog.children[0]?.value;
      return !!copied && !writeTextImpl;
    } });
    ctx.cards[0].emit('click');
    ctx.copy();
    await ctx.runNextTick();
    assert.equal(copied, ctx.emailTarget.textContent.trim());
    assert.equal(ctx.dialog.children.length, 0);
    assert.equal(ctx.statusTip.textContent, writeTextImpl ? '复制失败' : '已复制');
    ctx.dialog.close();
    ctx.cards[1].emit('click');
    assert.equal(ctx.statusTip.textContent, '');
    assert.ok(!ctx.copyBtn.hasAttribute('data-copied') && !ctx.copyBtn.hasAttribute('data-failed'));
  }
});

test('late clipboard outcomes cannot overwrite a new work dialog or run fallback there', async () => {
  for (const success of [true, false]) {
    let settle;
    let fallback = 0;
    const ctx = bootWork({
      writeTextImpl: () => new Promise((resolve, reject) => { settle = success ? resolve : reject; }),
      execCommandImpl: () => ++fallback
    });
    ctx.cards[0].emit('click');
    ctx.copy();
    ctx.dialog.close();
    ctx.cards[1].emit('click');
    settle();
    await ctx.runNextTick();
    assert.equal(fallback, 0);
    assert.equal(ctx.statusTip.textContent, '');
  }
});

test('main.js fallback click path copies trimmed email, announces bilingual status with repeat-click guard, keeps button enabled, and cleans up on timeout', async () => {
  const zhCtx = bootCopyRuntime({
    supportsCommandEvent: false,
    lang: 'zh',
    writeTextImpl: () => Promise.resolve()
  });

  const clickListeners = zhCtx.docListeners.filter(l => l.type === 'click');
  const commandListeners = zhCtx.docListeners.filter(l => l.type === 'command');
  assert.ok(clickListeners.length >= 1, 'Expected click fallback listener when CommandEvent is absent');
  assert.equal(commandListeners.length, 0, 'Should not register command listener when CommandEvent is absent');

  const clickEvent = { target: zhCtx.copyBtn, defaultPrevented: false };
  clickListeners.forEach(l => l.fn(clickEvent));
  await zhCtx.runNextTick();

  assert.deepEqual(zhCtx.clipboardCalls, ['shiliangbj12@gmail.com']);
  assert.equal(zhCtx.copyBtn.getAttribute('data-copied'), '');
  assert.equal(zhCtx.copyBtn.hasAttribute('disabled'), false, 'Button must stay enabled during feedback');
  assert.equal(zhCtx.statusTip.textContent, '已复制');

  // Repeat copy emits a distinct string (\u00A0) so VoiceOver re-announces it
  clickListeners.forEach(l => l.fn(clickEvent));
  await zhCtx.runNextTick();
  assert.equal(zhCtx.statusTip.textContent, '已复制\u00A0');

  zhCtx.flushActiveTimers();
  assert.equal(zhCtx.copyBtn.hasAttribute('data-copied'), false);
  assert.equal(zhCtx.statusTip.textContent, '');

  const enCtx = bootCopyRuntime({
    supportsCommandEvent: false,
    lang: 'en',
    writeTextImpl: () => Promise.resolve()
  });
  enCtx.docListeners.filter(l => l.type === 'click').forEach(l => l.fn({ target: enCtx.copyBtn, defaultPrevented: false }));
  await enCtx.runNextTick();
  assert.equal(enCtx.statusTip.textContent, 'Copied');
});

test('main.js native CommandEvent path listens for capture-phase command events without duplicate click handler', async () => {
  const ctx = bootCopyRuntime({
    supportsCommandEvent: true,
    lang: 'zh',
    writeTextImpl: () => Promise.resolve()
  });

  const commandListeners = ctx.docListeners.filter(l => l.type === 'command');
  assert.equal(commandListeners.length, 1);
  assert.equal(commandListeners[0].capture, true, 'Command listener must use capture phase because command events do not bubble');

  // Clicking when CommandEvent is native should not trigger copy twice
  ctx.docListeners.filter(l => l.type === 'click').forEach(l => l.fn({ target: ctx.copyBtn, defaultPrevented: false }));
  await ctx.runNextTick();
  assert.equal(ctx.clipboardCalls.length, 0);

  commandListeners[0].fn({ command: '--copy', source: ctx.copyBtn, target: ctx.emailTarget });
  await ctx.runNextTick();
  assert.deepEqual(ctx.clipboardCalls, ['shiliangbj12@gmail.com']);
  assert.equal(ctx.copyBtn.getAttribute('data-copied'), '');
});

test('main.js falls back to execCommand and restores focus when clipboard rejects, and reports data-failed if both fail', async () => {
  let execCalls = 0;
  const execFallbackCtx = bootCopyRuntime({
    supportsCommandEvent: false,
    lang: 'en',
    writeTextImpl: () => Promise.reject(new Error('Permission denied')),
    execCommandImpl: cmd => {
      execCalls += 1;
      assert.equal(cmd, 'copy');
      return true;
    }
  });

  execFallbackCtx.docListeners.filter(l => l.type === 'click').forEach(l => l.fn({ target: execFallbackCtx.copyBtn, defaultPrevented: false }));
  await execFallbackCtx.runNextTick();

  assert.equal(execCalls, 1);
  assert.equal(execFallbackCtx.copyBtn._focusCalls.length, 1, 'Expected focus restoration after temporary textarea selection');
  assert.equal(execFallbackCtx.copyBtn.getAttribute('data-copied'), '');
  assert.equal(execFallbackCtx.statusTip.textContent, 'Copied');

  const bothFailCtx = bootCopyRuntime({
    supportsCommandEvent: false,
    lang: 'zh',
    writeTextImpl: () => Promise.reject(new Error('Denied')),
    execCommandImpl: () => false
  });
  bothFailCtx.docListeners.filter(l => l.type === 'click').forEach(l => l.fn({ target: bothFailCtx.copyBtn, defaultPrevented: false }));
  await bothFailCtx.runNextTick();

  assert.equal(bothFailCtx.copyBtn.hasAttribute('data-copied'), false);
  assert.equal(bothFailCtx.copyBtn.getAttribute('data-failed'), '');
  assert.equal(bothFailCtx.statusTip.textContent, '复制失败');
});

test('_config.yml caps homepage latest posts pagination at 5', () => {
  assert.match(configYml, /^paginate:\s*5\s*$/m);
});

test('homepage #home-tools uses lightweight cards without tool-thumb while /tools/ keeps thumbnails', () => {
  const homeToolsSection = indexHtml.match(/<section class="home-tools wrap"[\s\S]*?<\/section>/);
  assert.ok(homeToolsSection, 'Expected #home-tools section in index.html');
  assert.ok(!homeToolsSection[0].includes('tool-thumb.html'), 'Homepage tool cards must omit tool-thumb.html');
  assert.match(homeToolsSection[0], /class="home-tool-head"/);
  assert.match(homeToolsSection[0], /<a class="home-tool-card" href=/);
  assert.match(homeToolsSection[0], /class="home-tool-title"/);
  assert.doesNotMatch(homeToolsSection[0], /home-tool-arrow|[→↗]/);
  assert.ok(!homeToolsSection[0].includes('home-tool-cta'), 'Homepage tool cards must omit duplicate bottom CTA line');
  assert.match(toolsHtml, /\{%\s*include\s+tool-thumb\.html/);
});
