const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const home = read('index.html');
const css = read('assets/css/edition.css');

test('cover keeps real text and featured articles before the latest feed', () => {
  const cover = home.split('class="home-cover"')[1].split('{% else %}\n<section class="hero wrap">')[0];
  assert.match(cover, /<mark>期望值<\/mark>/);
  assert.match(cover, /<mark>Expected Value<\/mark>/);
  assert.match(cover, /href="#articles"[\s\S]*id="articles"[\s\S]*id="featured-heading"/);
  assert.doesNotMatch(cover, /latest-articles/);
  assert.match(css, /\.home-cover\s*\{[^}]*100dvh/);
});

test('the cover uses the decorative probability field, not photo stickers or a layout picker', () => {
  const field = read('_includes/probability-field.html');
  assert.match(home, /include probability-field\.html/);
  assert.match(field, /class="probability-field" aria-hidden="true"/);
  assert.doesNotMatch(field + css, /field-toggle|暂停背景动效|Pause Background Motion/);
  assert.doesNotMatch(home + read('_layouts/default.html'), /hero-print|layout-study/);
  assert.doesNotMatch(field, /requestAnimationFrame|setInterval|pointermove/);
});

test('field plays automatically, respects reduced motion and pauses offscreen', () => {
  const field = read('_includes/probability-field.html');
  const motion = css.match(/@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}/)[1];
  assert.match(motion, /animation: probability-swell/);
  assert.match(motion, /animation: probability-appear/);
  assert.match(motion, /animation-name: probability-ripple/);
  assert.match(motion, /animation: pen-stroke/);
  assert.match(motion, /is-paused g \{ animation-play-state: paused/);
  assert.doesNotMatch(css.replace(motion, ''), /animation(?:-name)?:\s*(?:probability-|pen-stroke)/);
  assert.match(field, /--phase.*Math.random/);
  assert.match(field, /IntersectionObserver/);
  assert.match(field, /toggle\('is-paused', !entry.isIntersecting\)/);
});

test('successive appearances change region without covering the other peak', () => {
  const field = read('_includes/probability-field.html');
  const code = field.slice(field.indexOf('const slots'), field.indexOf('// Each peak'));
  const run = require('node:vm').runInNewContext;
  for (const compact of [false, true]) {
    const cluster = { dataset: { center: '316' }, setAttribute(key, value) { this[key] = value; } };
    const other = { dataset: {} };
    const { slots, relocate } = run(code + '\n({ slots, relocate })', {
      field: { firstElementChild: cluster, lastElementChild: other }, narrow: { matches: compact }
    });
    for (const previous of slots.keys()) {
      for (const occupied of slots.keys()) {
        cluster.dataset.slot = previous;
        other.dataset.slot = occupied;
        relocate(cluster);
        assert.notEqual(cluster.dataset.slot, previous);
        assert.notEqual(cluster.dataset.slot, occupied);
        assert.doesNotMatch(cluster.transform, /NaN|undefined/);
        const scaleY = Number(cluster.transform.match(/scale\(\S+ (\S+?)\)/)[1]);
        assert.equal(Math.sign(scaleY), slots[cluster.dataset.slot][1] < 300 ? -1 : 1);
      }
    }
  }
});

test('about opens with three decorative stickers before the projects section', () => {
  const about = read('_pages/about.html');
  const intro = about.split('class="about-opening"')[1].split('Projects &amp; Writing')[0];
  for (const name of ['ev', 'size', 'exit']) {
    const file = 'assets/images/decision-' + name + '.webp';
    assert.ok(intro.includes(file));
    assert.equal(readFileSync(join(__dirname, '..', file)).toString('ascii', 8, 12), 'WEBP');
  }
  assert.equal(intro.match(/<img class="decision-figure" [^>]*alt=""/g).length, 3);
  assert.match(css, /\.about-opening\s*\{[^}]*min-height:\s*calc\(100svh/);
});

test('about turns once per gesture and allows overflow within each screen', () => {
  const code = read('_includes/about-screens.html').split('<script>')[1].split('</script>')[0];
  const events = {};
  const intro = { offsetHeight: 800 };
  const env = {
    scrollY: 0, innerHeight: 700, setTimeout, clearTimeout,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener(type, fn) { events[type] = fn; },
    scrollTo({ top }) { env.scrollY = top; },
    document: {
      body: { dataset: {} }, addEventListener(type, fn) { events[type] = fn; },
      querySelector(selector) { return selector === '.about-opening' ? intro : {}; },
      getElementById() { return { offsetHeight: 60 }; }
    }
  };
  env.window = env;
  require('node:vm').runInNewContext(code, env);
  function scroll(y, screen, expectedY) {
    env.scrollY = y;
    events.scroll();
    assert.equal(env.document.body.dataset.aboutScreen, screen);
    assert.equal(env.scrollY, expectedY);
  }
  scroll(130, 'intro', 130);
  scroll(170, 'details', 800);
  scroll(870, 'details', 800);
  events.pointerdown();
  scroll(970, 'details', 970);
  scroll(770, 'intro', 160);
  scroll(0, 'intro', 0);
});

test('the byline uses the color cutout at desktop and mobile sizes', () => {
  const about = read('_pages/about.html');
  assert.match(about, /editorial-portrait-color\.webp/);
  assert.match(css, /\.about-profile\s*\{[^}]*flex-direction: row/);
  assert.match(css, /\.prose \.about-avatar\s*\{[^}]*width: 96px;[^}]*saturate\(\.82\)/);
  assert.match(css, /\.prose \.about-avatar\s*\{ width: 72px/);
});
