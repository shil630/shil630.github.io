const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const rootDir = path.join(__dirname, '..');
const mainJs = fs.readFileSync(path.join(rootDir, 'assets/js/main.js'), 'utf8');

function createClassList(initial = []) {
  const set = new Set(initial.filter(Boolean));
  return {
    add: (...names) => names.forEach(n => set.add(n)),
    remove: (...names) => names.forEach(n => set.delete(n)),
    toggle: (name, force) => {
      if (force === undefined) {
        if (set.has(name)) { set.delete(name); return false; }
        set.add(name); return true;
      }
      if (force) set.add(name); else set.delete(name);
      return !!force;
    },
    contains: name => set.has(name),
    toArray: () => Array.from(set)
  };
}

function bootHero({ width = 1280, height = 740, prefersReduced = false, initialScheme = 'dark' } = {}) {
  const strokes = [];
  let frameClearCount = 0;
  let currentStroke = '';
  let currentPathStart = null;
  let currentPathEnd = null;
  let scheme = initialScheme;

  const ctx = {
    lineCap: 'butt',
    lineWidth: 1,
    fillStyle: '',
    strokeStyle: '',
    setTransform() {},
    clearRect() {
      frameClearCount++;
      strokes.length = 0;
    },
    createRadialGradient() {
      return { addColorStop() {} };
    },
    fillRect() {},
    beginPath() {
      currentStroke = ctx.strokeStyle;
      currentPathStart = null;
      currentPathEnd = null;
    },
    moveTo(x, y) { currentPathStart = [x, y]; },
    lineTo(x, y) { currentPathEnd = [x, y]; },
    stroke() {
      if (currentPathStart && currentPathEnd) {
        strokes.push({
          strokeStyle: ctx.strokeStyle || currentStroke,
          lineWidth: ctx.lineWidth,
          mx: (currentPathStart[0] + currentPathEnd[0]) / 2,
          my: (currentPathStart[1] + currentPathEnd[1]) / 2
        });
      }
    }
  };

  const listeners = { hero: {}, theme: {}, doc: {}, win: {} };
  const rafQueue = [];
  let nextRafId = 1;
  let clockNow = 1200;
  const activeRafIds = new Set();
  const canceledRafIds = [];
  let observerCallback = null;

  const schemeMeta = {
    getAttribute: k => (k === 'content' ? scheme : null),
    setAttribute: (k, v) => { if (k === 'content') scheme = v; }
  };
  const themeToggle = {
    addEventListener(type, fn) { listeners.theme[type] = fn; }
  };
  const vectorCanvas = {
    width: 0,
    height: 0,
    getContext: kind => (kind === '2d' ? ctx : null)
  };
  const heroSection = {
    getBoundingClientRect: () => ({ width, height, left: 0, top: 0 }),
    addEventListener(type, fn) { listeners.hero[type] = fn; }
  };
  const htmlRoot = { setAttribute() {} };

  const mockDocument = {
    hidden: false,
    documentElement: htmlRoot,
    getElementById: id => ({
      'hero-vector-field': vectorCanvas,
      'hero': heroSection,
      'theme-toggle': themeToggle
    })[id] || null,
    querySelector: sel => (sel === 'meta[name="color-scheme"]' ? schemeMeta : null),
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      listeners.doc[type] = listeners.doc[type] || [];
      listeners.doc[type].push(fn);
    }
  };

  const mockWindow = {
    devicePixelRatio: 2,
    location: { pathname: '/', search: '' },
    performance: { now: () => clockNow },
    matchMedia: query => ({
      matches: query.includes('prefers-reduced-motion: reduce') ? prefersReduced : false,
      addEventListener() {}
    }),
    addEventListener(type, fn) {
      listeners.win[type] = listeners.win[type] || [];
      listeners.win[type].push(fn);
    },
    requestAnimationFrame(fn) {
      const id = nextRafId++;
      activeRafIds.add(id);
      rafQueue.push({ id, fn });
      return id;
    },
    cancelAnimationFrame(id) {
      activeRafIds.delete(id);
      canceledRafIds.push(id);
    },
    setTimeout: fn => { fn(); return 1; },
    clearTimeout() {}
  };

  function MockIntersectionObserver(cb) {
    observerCallback = cb;
    return { observe() {} };
  }
  mockWindow.IntersectionObserver = MockIntersectionObserver;

  const storage = {};
  vm.runInNewContext(mainJs, {
    window: mockWindow,
    document: mockDocument,
    HTMLElement: { prototype: {} },
    HTMLDialogElement: { prototype: { closedBy: '' } },
    IntersectionObserver: MockIntersectionObserver,
    getComputedStyle: () => ({
      getPropertyValue: prop => ({
        '--fg-dark': '#e6e8eb',
        '--fg-light': '#1e1d1b',
        '--accent-dark': '#e5715f',
        '--accent-light': '#b64b3b'
      })[prop] || ''
    }),
    localStorage: {
      getItem: k => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: k => { delete storage[k]; }
    },
    navigator: { platform: 'MacIntel', userAgent: 'Mozilla/5.0' }
  });

  return {
    strokes,
    rafQueue,
    activeRafIds,
    canceledRafIds,
    getFrameClearCount: () => frameClearCount,
    triggerIntersection: isIntersecting => observerCallback && observerCallback([{ isIntersecting }]),
    triggerVisibility: hidden => {
      mockDocument.hidden = hidden;
      (listeners.doc.visibilitychange || []).forEach(fn => fn());
    },
    clickThemeToggle: () => listeners.theme.click && listeners.theme.click(),
    movePointer: (x, y) => listeners.hero.pointermove && listeners.hero.pointermove({ clientX: x, clientY: y }),
    clickHero: (x, y) => listeners.hero.pointerdown && listeners.hero.pointerdown({ clientX: x, clientY: y }),
    stepFrame: ts => {
      clockNow = ts;
      const job = rafQueue.pop();
      if (job) {
        activeRafIds.delete(job.id);
        job.fn(ts);
      }
    }
  };
}

test('desktop renders Antigravity hollow radial particle ring with restrained dual-accent palette and schedules RAF', () => {
  const sim = bootHero({ width: 1280, height: 740, prefersReduced: false });
  assert.ok(sim.strokes.length > 260, `Expected >260 particle strokes on desktop, got ${sim.strokes.length}`);
  assert.ok(sim.rafQueue.length >= 1, 'Expected active animation frame scheduled when motion is allowed');

  const centerX = 1280 * 0.5;
  const centerY = 740 * 0.48;
  const minDist = Math.min(...sim.strokes.map(s => Math.hypot(s.mx - centerX, s.my - centerY)));
  assert.ok(minDist >= 120, `Expected hollow center eye >=120px clear on desktop, got ${minDist.toFixed(1)}px`);
  assert.equal(
    sim.strokes.filter(s => Math.abs(s.mx - centerX) < 120 && Math.abs(s.my - centerY) < 40).length,
    0,
    'Expected headline core band to stay clear of particle clutter'
  );

  const rgbPrefixes = new Set(sim.strokes.map(s => s.strokeStyle.match(/rgba\((\d+,\d+,\d+),/)?.[1]));
  assert.ok(rgbPrefixes.has('230,232,235'), 'Expected neutral dark-mode foreground strokes');
  assert.ok(rgbPrefixes.has('229,113,95'), 'Expected brand terracotta accent strokes');
  assert.ok(rgbPrefixes.has('224,164,88') || rgbPrefixes.has('122,162,200'), 'Expected restrained warm/cool secondary accent strokes');
});

test('mobile compact width reduces particle count for crisp performance', () => {
  const desktopSim = bootHero({ width: 1280, height: 740 });
  const mobileSim = bootHero({ width: 375, height: 455 });
  assert.ok(mobileSim.strokes.length > 0 && mobileSim.strokes.length <= 180, `Expected <=180 strokes on mobile, got ${mobileSim.strokes.length}`);
  assert.ok(mobileSim.strokes.length < desktopSim.strokes.length);
});

test('prefers-reduced-motion: reduce renders static ring with zero requestAnimationFrame calls', () => {
  const sim = bootHero({ width: 1280, height: 740, prefersReduced: true });
  assert.ok(sim.strokes.length > 260, 'Expected static ring still rendered when reduced motion is enabled');
  assert.equal(sim.rafQueue.length, 0, 'Expected zero RAF frames queued under prefers-reduced-motion');
});

test('IntersectionObserver and visibilitychange cancel active requestAnimationFrame cleanly', () => {
  const sim = bootHero({ width: 1280, height: 740, prefersReduced: false });
  assert.ok(sim.activeRafIds.size > 0);
  sim.triggerIntersection(false);
  assert.equal(sim.activeRafIds.size, 0, 'Scrolling past hero must cancel active RAF');
  assert.ok(sim.canceledRafIds.length >= 1);

  sim.triggerIntersection(true);
  assert.ok(sim.activeRafIds.size > 0, 'Scrolling back to hero must resume RAF');

  sim.triggerVisibility(true);
  assert.equal(sim.activeRafIds.size, 0, 'Hiding document tab must cancel active RAF');
});

test('theme toggle switches particle stroke palette between Dark Instrument and Light Paper', () => {
  const sim = bootHero({ width: 1280, height: 740, initialScheme: 'dark' });
  assert.ok(sim.strokes.some(s => s.strokeStyle.startsWith('rgba(229,113,95,')));

  sim.clickThemeToggle();
  assert.ok(sim.strokes.some(s => s.strokeStyle.startsWith('rgba(182,75,59,')), 'Light Paper mode should use brick terracotta #b64b3b');
  assert.ok(sim.strokes.some(s => s.strokeStyle.startsWith('rgba(62,59,55,')), 'Light Paper mode should use warm charcoal neutrals');
});

test('ring deforms organically over time and stretches toward sweeping pointer and click shockwave', () => {
  const sim = bootHero({ width: 1280, height: 740, prefersReduced: false });
  const snap0 = sim.strokes.map(s => ({ mx: s.mx, my: s.my }));
  const centerX = 1280 * 0.5;
  const centerY = 740 * 0.48;
  const radii = snap0.map(s => Math.hypot(s.mx - centerX, s.my - centerY));
  assert.ok(Math.max(...radii) - Math.min(...radii) > 120, 'Ring contour should have organic depth rather than a flat line');

  sim.stepFrame(0);
  const frameAt0 = sim.strokes.map(s => ({ mx: s.mx, my: s.my }));
  for (let ts = 100; ts <= 2500; ts += 100) {
    sim.stepFrame(ts);
  }
  const frameAt2500 = sim.strokes.map(s => ({ mx: s.mx, my: s.my }));

  const maxMorphDelta = Math.max(
    ...frameAt2500.slice(0, Math.min(frameAt0.length, frameAt2500.length))
      .map((s, idx) => Math.hypot(s.mx - frameAt0[idx].mx, s.my - frameAt0[idx].my))
  );
  assert.ok(maxMorphDelta > 8, `Expected organic time-based contour morphing, got max delta ${maxMorphDelta.toFixed(3)}`);

  const avgBefore = frameAt2500.reduce((acc, s) => ({ x: acc.x + s.mx, y: acc.y + s.my }), { x: 0, y: 0 });
  avgBefore.x /= frameAt2500.length;
  avgBefore.y /= frameAt2500.length;

  sim.movePointer(980, 220);
  sim.clickHero(980, 220);
  for (let ts = 2516; ts <= 2900; ts += 16) {
    sim.stepFrame(ts);
  }

  const avgAfter = sim.strokes.reduce((acc, s) => ({ x: acc.x + s.mx, y: acc.y + s.my }), { x: 0, y: 0 });
  avgAfter.x /= sim.strokes.length;
  avgAfter.y /= sim.strokes.length;

  assert.ok(avgAfter.x > avgBefore.x + 20, `Expected centroid X to shift toward pointer right, before=${avgBefore.x.toFixed(1)}, after=${avgAfter.x.toFixed(1)}`);
  assert.ok(avgAfter.y < avgBefore.y - 15, `Expected centroid Y to shift toward pointer top, before=${avgBefore.y.toFixed(1)}, after=${avgAfter.y.toFixed(1)}`);
});
