const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const light = ['light', '#F5F1EA'];
const dark = ['dark', '#1E1D1B'];

for (const [head, script] of [['head', 'main'], ['tool-head', 'tool-theme']]) {
  const html = read(`_includes/${head}.html`);
  const init = html.match(/<script(?: data-tool-theme-init)?>([\s\S]*?)<\/script>/)[1];
  const runtime = read(`assets/js/${script}.js`);

  function boot(saved, blocked = false) {
    const meta = {};
    for (const [, name, content] of html.matchAll(/<meta name="(color-scheme|theme-color)" content="([^"]+)">/g)) {
      meta[`meta[name="${name}"]`] = {
        content,
        getAttribute(key) { return this[key]; },
        setAttribute(key, value) { this[key] = value; }
      };
    }
    const events = {};
    const toggle = { addEventListener(type, fn) { events[type] = fn; } };
    const localStorage = {
      getItem(key) {
        if (blocked) throw new Error('Storage unavailable');
        return key === 'color-scheme' ? saved : null;
      },
      setItem(key, value) {
        if (blocked) throw new Error('Storage unavailable');
        if (key === 'color-scheme') saved = value;
      }
    };
    const document = {
      documentElement: { setAttribute() {} },
      addEventListener() {},
      getElementById: id => id === 'theme-toggle' ? toggle : null,
      querySelector: selector => meta[selector] || null,
      querySelectorAll: selector => selector === '[data-theme-toggle]' ? [toggle] : []
    };
    const window = { addEventListener(type, fn) { events[type] = fn; } };
    const context = vm.createContext({ window, document, localStorage });
    const colors = () => ['color-scheme', 'theme-color'].map(name => meta[`meta[name="${name}"]`].content);
    vm.runInContext(init, context);
    const initial = colors();
    vm.runInContext(runtime, context);
    return { initial, colors, click: events.click, saved: () => saved,
      sync: (newValue, key = 'color-scheme') => events.storage({ key, newValue, storageArea: localStorage }) };
  }

  test(`${head} uses light unless dark is explicitly saved before first paint`, () => {
    assert.ok(html.indexOf(init) < html.indexOf('rel="stylesheet"'));
    for (const value of [null, 'light', 'invalid', 'dark']) {
      const page = boot(value);
      assert.deepEqual(page.initial, value === 'dark' ? dark : light);
      assert.equal(page.saved(), value, 'Initial load must not write a preference');
    }
    const blocked = boot('dark', true);
    assert.deepEqual(blocked.initial, light);
    blocked.click();
    assert.deepEqual(blocked.colors(), dark);
  });

  test(`${script} persists both choices and reacts to theme changes in another tab`, () => {
    const page = boot(null);
    for (const colors of [dark, light]) {
      page.click();
      assert.deepEqual(page.colors(), colors);
      assert.equal(page.saved(), colors[0]);
    }
    for (const [key, value] of [['color-scheme', 'invalid'], ['color-scheme', null], [null, null]]) {
      page.sync('dark');
      page.sync('ignore', 'unrelated');
      assert.deepEqual(page.colors(), dark);
      page.sync(value, key);
      assert.deepEqual(page.colors(), light);
    }
  });
}
