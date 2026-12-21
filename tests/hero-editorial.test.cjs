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
  assert.match(field, /max-width: 660px/);
  assert.match(field, /new ResizeObserver\(scaleDots\)/);
});

test('batched dots preserve their aspect on tall and wide canvases without restarting animation', () => {
  const source = read('_includes/probability-field.html');
  function element() {
    return {
      children: [], dataset: {}, style: { setProperty() {} }, addEventListener() {},
      append(node) { this.children.push(node); },
      replaceChildren(fragment) { this.children = fragment.children; },
      setAttribute(key, value) { this[key] = value; }
    };
  }
  const field = Object.assign(element(), {
    clientWidth: 0, clientHeight: 0, width: 375,
    getBoundingClientRect() { return { width: this.width, height: 380 }; }
  });
  const { draw, scaleDots, batches } = require('node:vm').runInNewContext(
    source.slice(source.indexOf('// Each peak'), source.indexOf('  draw();')) +
    '\n({ draw, scaleDots, batches })',
    { field, document: { createElementNS: element, createDocumentFragment: element }, narrow: { matches: true } }
  );
  draw();
  const peak = field.children[0];
  assert.ok(batches.length > 0 && batches.length <= 96);
  for (const width of [375, 1920]) {
    field.width = width;
    scaleDots();
    assert.equal(field.children[0], peak);
    for (const { path, dots } of batches) {
      assert.ok(path.d, 'SVG geometry uses the rendered bounds even when clientWidth is zero');
      assert.equal(path.d.split('M').length - 1, dots.length);
      const [, rx, ry] = path.d.match(/a([\d.]+) ([\d.]+) /);
      assert.ok(Math.abs(rx * width / 1440 - ry * 380 / 600) < .02);
    }
  }
});

test('offscreen and background playback guards work independently', () => {
  const field = read('_includes/probability-field.html');
  const code = field.slice(field.indexOf('let intersecting'), field.indexOf('})();'));
  let visible, intersect, paused;
  const document = { hidden: true, addEventListener(type, fn) { if (type === 'visibilitychange') visible = fn; } };
  class IntersectionObserver {
    constructor(fn) { intersect = isIntersecting => fn([{ isIntersecting }]); }
    observe() {}
  }
  require('node:vm').runInNewContext(code, {
    document, window: { IntersectionObserver }, IntersectionObserver,
    field: { classList: { toggle(name, value) { paused = value; } } }
  });
  assert.equal(paused, true);
  intersect(false);
  document.hidden = false;
  visible();
  assert.equal(paused, true);
  intersect(true);
  assert.equal(paused, false);
  document.hidden = true;
  visible();
  intersect(true);
  assert.equal(paused, true);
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

function aboutPage(start = 0) {
  const code = read('_includes/about-screens.html').split('<script>')[1].split('</script>')[0];
  const events = {};
  let now = 0;
  const panel = name => ({ contains: target => target.panel === name });
  const intro = { ...panel('intro'), offsetHeight: 800 };
  const header = { offsetHeight: 60 };
  const elements = { '.about-opening': intro, '.about-details': panel('details'), '.site-footer': panel('footer') };
  const reduced = { matches: false, addEventListener(type, fn) { events[type] = fn; } };
  const dataset = {};
  const env = {
    scrollY: start, innerHeight: 700, performance: { now: () => now },
    matchMedia: () => reduced,
    addEventListener(type, fn) { events[type] = fn; },
    scrollTo({ top }) { env.scrollY = Math.max(0, top); },
    document: {
      body: { dataset }, addEventListener(type, fn) { events[type] = fn; },
      querySelector: selector => elements[selector], getElementById: () => header
    }
  };
  env.window = env;
  require('node:vm').runInNewContext(code, env);
  assert.equal(dataset.aboutScreen, undefined);
  events.DOMContentLoaded();
  return {
    env, intro, header, events, reduced, dataset,
    scroll(y, screen, expectedY, elapsed = 0) {
      now += elapsed;
      env.scrollY = y;
      events.scroll();
      assert.equal(dataset.aboutScreen, screen);
      assert.equal(env.scrollY, expectedY);
    },
    focus(panel, y, screen) {
      const target = { panel, getBoundingClientRect: () => ({ top: y - env.scrollY, bottom: y + 24 - env.scrollY }) };
      events.focusin({ target });
      assert.equal(dataset.aboutScreen, screen);
      const { top, bottom } = target.getBoundingClientRect();
      assert.ok(top >= header.offsetHeight && bottom <= env.innerHeight);
    }
  };
}

test('a continuous wheel stream cannot renew the settling window in either direction', () => {
  const { scroll } = aboutPage();
  scroll(130, 'intro', 130);
  scroll(170, 'details', 800);
  for (let i = 0; i < 4; i++) scroll(850, 'details', 800, 50);
  scroll(850, 'details', 850, 50);
  scroll(780, 'intro', 160);
  scroll(120, 'intro', 160, 80);
  scroll(100, 'intro', 160, 90);
  scroll(60, 'intro', 60, 90);
});

test('fresh keyboard, touch and reverse gestures release the landing immediately', () => {
  const { scroll, events } = aboutPage();
  scroll(170, 'details', 800);
  events.pointerdown();
  scroll(970, 'details', 970);
  scroll(770, 'intro', 160);
  events.keydown();
  scroll(0, 'intro', 0);
  scroll(170, 'details', 800);
  scroll(790, 'intro', 160);
});

test('history restores the second panel before any turn, including its reading position', () => {
  assert.match(css, /html:has\(body\[data-content-slug="about"\]\)\s*\{[^}]*scroll-behavior: auto/);
  const { env, dataset } = aboutPage(898);
  assert.equal(dataset.aboutScreen, 'details');
  assert.equal(env.scrollY, 898);
});

test('layout changes keep details and its offset regardless of scroll/resize ordering', () => {
  const { env, intro, scroll, events, header } = aboutPage(875);
  intro.offsetHeight = 700;
  scroll(690, 'details', 775);
  events.resize();
  assert.equal(env.scrollY, 775);
  intro.offsetHeight = 830;
  events.resize();
  assert.equal(env.scrollY, 905);
  scroll(830, 'details', 830);
  intro.offsetHeight = 740;
  scroll(830, 'details', 740);
  header.offsetHeight = 80;
  env.innerHeight = 580;
  events.resize();
  scroll(730, 'intro', 240);
});

test('viewport-only resizing during a gesture does not replay the previous scroll offset', () => {
  const { env, events, scroll } = aboutPage(880);
  env.innerHeight += 48;
  scroll(920, 'details', 920);
  env.innerHeight -= 48;
  env.scrollY = 960;
  events.resize();
  assert.equal(env.scrollY, 960);
  scroll(960, 'details', 960);
});

test('focus in either panel and the separate footer is kept inside the usable viewport', () => {
  const { focus } = aboutPage();
  focus('details', 1650, 'details');
  focus('intro', 94, 'intro');
  focus('footer', 2000, 'details');
  focus('details', 885, 'details');
  focus('intro', 780, 'intro');
});

test('reduced motion restores natural scroll and turning can be re-enabled', () => {
  const { events, reduced, scroll, dataset } = aboutPage();
  reduced.matches = true;
  events.change();
  scroll(240, undefined, 240);
  events.resize();
  scroll(600, undefined, 600);
  reduced.matches = false;
  events.change();
  assert.equal(dataset.aboutScreen, 'details');
  scroll(765, 'intro', 160);
});

test('cover accounts for desktop navigation and archive supports ungrouped titles', () => {
  assert.match(css, /\.home-cover\s*\{[^}]*100dvh - 73px/);
  assert.match(css, /\.archive-card:is\(:hover,:focus-visible\) \.archive-title:not\(:has\(\.list-title-groups\)\)/);
});

test('dedicated OG card basenames match the case-insensitive build check', () => {
  const meta = read('_includes/share-image-meta.html');
  assert.match(meta, /assign share_file = .*last \| downcase/);
  for (const ext of ['jpg', 'jpeg', 'png']) assert.ok(meta.includes("share_file == 'og." + ext + "'"));
});

test('the byline uses the color cutout at desktop and mobile sizes', () => {
  const about = read('_pages/about.html');
  assert.match(about, /editorial-portrait-color\.webp/);
  assert.match(css, /\.about-profile\s*\{[^}]*flex-direction: row/);
  assert.match(css, /\.prose \.about-avatar\s*\{[^}]*width: 96px;[^}]*saturate\(\.82\)/);
  assert.match(css, /\.prose \.about-avatar\s*\{ width: 72px/);
});
