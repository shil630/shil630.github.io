const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../assets/js/analytics.js'), 'utf8');
const id = 'G-MQH963M94G';

function boot({ measurement = id, tool, dataLayer, tagName = 'A', type = 'topic_tool',
                placement = 'topic_header', slug = 'investment-checklist-topic' } = {}) {
  const listeners = {};
  const cta = {
    tagName, value: 'PRIVATE_INPUT', href: 'https://example.com/?secret',
    getAttribute: key => ({ 'data-cta-type': type, 'data-placement': placement })[key],
    closest: () => slug && { getAttribute: () => slug },
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); }
  };
  const document = {
    currentScript: { getAttribute: key => ({ 'data-measurement-id': measurement, 'data-tool-id': tool })[key] },
    body: { getAttribute: () => null },
    referrer: 'https://example.com/?private',
    querySelectorAll: selector => selector === '[data-track-cta]' ? [cta] : []
  };
  const window = { dataLayer, location: { origin: 'https://shiliang.me',
    pathname: tool ? '/tools/' + tool + '/' : '/topics/investing/', search: '?private', hash: '#secret' } };
  vm.runInNewContext(source, { window, document, URL, URLSearchParams });
  return { window, fire(name) { for (const fn of listeners[name] || []) fn(); } };
}

test('GTM-only page: one standard Google command per click, no raw URL, referrer or input', () => {
  const queue = [{ event: 'gtm.js' }];
  const { fire, window } = boot({ dataLayer: queue });
  fire('click');
  assert.equal(window.dataLayer, queue);
  assert.equal(queue.length, 2);
  assert.equal(Object.prototype.toString.call(queue[1]), '[object Arguments]');
  const [command, name, params] = queue[1];
  assert.deepEqual([command, name, { ...params }], ['event', 'cta_click', {
    send_to: id, page_location: 'https://shiliang.me/topics/investing/', page_referrer: '',
    content_slug: 'investment-checklist-topic', cta_type: 'topic_tool', placement: 'topic_header'
  }]);
  fire('click');
  assert.equal(queue.length, 3);
});

test('work events distinguish entry and onward click, and count a visible end only once', () => {
  const listeners = {};
  const node = (slug, target, key) => ({
    closest: () => ({ getAttribute: () => slug }),
    getAttribute: () => target,
    addEventListener(name, fn) { listeners[key] = fn; }
  });
  const footer = node('site-manager');
  const elements = {
    '[data-work-open]': [node('work', 'site-manager', 'open')],
    '[data-work-next]': [node('site-manager', 'console-setup', 'next')],
    '.work-case .case-end': [footer]
  };
  const document = {
    currentScript: { getAttribute: key => key === 'data-measurement-id' ? id : null },
    querySelectorAll: selector => elements[selector] || [],
    addEventListener(key, fn) { listeners[key] = fn; },
    removeEventListener(key) { delete listeners[key]; }
  };
  const window = {
    location: { origin: 'https://shiliang.me', pathname: '/work/', search: '?private' },
    IntersectionObserver: class {
      constructor(fn) { listeners.observe = fn; }
      observe(target) { assert.equal(target, footer); }
      disconnect() { delete listeners.observe; }
    }
  };
  vm.runInNewContext(source, { window, document, URL, URLSearchParams });
  listeners.open();
  listeners.observe([{ isIntersecting: true, intersectionRatio: 0.2 }]);
  document.hidden = true;
  listeners.observe([{ isIntersecting: true, intersectionRatio: 0.8 }]);
  assert.equal(window.dataLayer.length, 1);
  document.hidden = false;
  listeners.visibilitychange();
  assert.equal(listeners.observe, undefined);
  assert.equal(listeners.visibilitychange, undefined);
  listeners.next();
  assert.deepEqual(Array.from(window.dataLayer, ([, name, p]) => [name, p.content_slug, p.next_slug]), [
    ['work_case_open', 'site-manager', undefined],
    ['work_case_complete', 'site-manager', undefined],
    ['work_next_click', 'site-manager', 'console-setup']
  ]);
});

test('tool footer and sidebar clicks use the tool slug without triggering tool actions', () => {
  for (const tool of ['investment-checklist', 'preflop-range', 'wechat-formatter']) {
    const placement = tool === 'wechat-formatter' ? 'tool_sidebar' : 'tool_footer';
    const { fire, window } = boot({ tool, slug: null, type: 'newsletter', placement });
    fire('click');
    assert.equal(window.dataLayer.length, 1);
    const [, name, params] = window.dataLayer[0];
    assert.deepEqual([name, params.cta_type, params.placement, params.content_slug],
      ['cta_click', 'newsletter', placement, tool]);
  }
});

test('forms track submit only; disabled measurement and blocked queues are safe', () => {
  const form = boot({ tagName: 'FORM' });
  form.fire('click');
  assert.equal(form.window.dataLayer, undefined);
  form.fire('submit');
  assert.equal(form.window.dataLayer.length, 1);
  const dev = boot({ measurement: null, dataLayer: [] });
  dev.window.gtag = () => assert.fail('preview must not call gtag');
  dev.fire('click');
  assert.deepEqual(dev.window.dataLayer, []);
  const blocked = boot({ dataLayer: { push() { throw Error('blocked'); } } });
  assert.doesNotThrow(() => blocked.fire('click'));
});
