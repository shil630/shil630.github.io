const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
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

test('about keeps both sections visible without taking over scrolling', () => {
  const about = read('_pages/about.html');
  assert.match(about, /class="about-opening"[\s\S]*class="about-details"/);
  assert.equal(existsSync(join(__dirname, '../_includes/about-screens.html')), false);
  assert.doesNotMatch(about, /<script\b|about-screens\.html|data-about-screen/i);
  assert.doesNotMatch(read('assets/js/main.js'), /aboutScreen|data-about-screen/);
  for (const sheet of [css, read('assets/css/main.css')]) {
    assert.doesNotMatch(sheet, /data-about-screen/);
    assert.doesNotMatch(sheet, /\b(?:html|body|about-opening|about-details|site-main)\b[^{}]*\{[^}]*scroll-snap-/i);
    assert.doesNotMatch(sheet, /\.about-(?:opening|details)\b[^{}]*\{[^}]*opacity\s*:\s*0\s*[;!}]/i);
  }
});

test('the invisible header divider still reserves one pixel for cover and focus geometry', () => {
  assert.match(read('assets/css/main.css'), /\.site-header\s*\{[^}]*border-bottom:\s*1px solid/);
  assert.match(css, /\.site-header\s*\{[^}]*border-bottom-color:\s*transparent/);
});

test('every About mark references its own local mask', () => {
  const main = read('assets/css/main.css');
  const cards = [...read('_pages/about.html').matchAll(/class="resume-card resume-card--([\w-]+)"/g)];
  const masks = new Map([...main.matchAll(/\.resume-card--([\w-]+)\s*\{\s*--org-logo:\s*url\("([^"]+)"\)/g)]
    .map(([, org, file]) => [org, file]));
  assert.deepEqual(cards.map(([, org]) => org), ['ubiquiti', 'bytedance', 'parsons', 'sjtu']);
  const files = cards.map(([, org]) => masks.get(org));
  assert.equal(new Set(files).size, cards.length);
  for (const file of files) {
    assert.match(file, /^\.\.\/images\/resume\/[\w-]+\.(png|svg)$/);
    assert.ok(existsSync(join(__dirname, '../assets/css', file)), file);
  }
});

test('about reserves focus space for both header sizes without stretching details', () => {
  assert.match(css, /html:has\([^{}]*"about"[^{}]*\)\s*\{[^}]*scroll-padding-top:\s*64px/);
  assert.match(css, /html:has\([^{}]*"about"[^{}]*:not\(\.is-collapsed\)\)\s*\{[^}]*scroll-padding-top:\s*84px/);
  assert.doesNotMatch(css, /\.about-details\s*\{[^}]*min-height:/);
});

test('cover accounts for desktop navigation and archive supports ungrouped titles', () => {
  assert.match(css, /\.home-cover\s*\{[^}]*100dvh - 73px/);
  assert.match(css, /\.archive-card:is\(:hover,:focus-visible\) \.archive-title:not\(:has\(\.list-title-groups\)\)/);
});

test('English fallback badges are isolated from both title underline rules', () => {
  assert.match(css, /> \.lang-en:not\(\.post-lang-badge\)/);
  for (const title of ['.archive-title', '.post-card-title']) {
    assert.ok(css.includes(title + ':not(:has(.list-title-groups)):not(:has(.post-lang-badge))'));
  }
  assert.match(css, /\.post-lang-badge:not\(\[hidden\]\)\s*\{[^}]*vertical-align: middle;[^}]*white-space: nowrap;[^}]*var\(--font-sans\)/);
});

test('dedicated OG card basenames match the case-insensitive build check', () => {
  const meta = read('_includes/share-image-meta.html');
  assert.match(meta, /assign share_file = .*last \| downcase/);
  for (const name of ['og', 'og-en']) {
    for (const ext of ['jpg', 'jpeg', 'png']) assert.ok(meta.includes("share_file == '" + name + "." + ext + "'"));
  }
});

test('the byline uses the color cutout at desktop and mobile sizes', () => {
  const about = read('_pages/about.html');
  assert.match(about, /editorial-portrait-color\.webp/);
  assert.match(css, /\.about-profile\s*\{[^}]*flex-direction: row/);
  assert.match(css, /\.prose \.about-avatar\s*\{[^}]*width: 96px;[^}]*saturate\(\.82\)/);
  assert.match(css, /\.prose \.about-avatar\s*\{ width: 72px/);
});
