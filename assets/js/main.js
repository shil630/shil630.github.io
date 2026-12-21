/* ===========================================================
   Interface language toggle (中 / EN) + post language filter
   =========================================================== */
(function () {
  "use strict";

  var LANG_KEY = "site-lang";
  var FILTER_KEY = "post-filter";
  var onLangChangeHooks = [];

  /* ---------- Interface language (nav labels, about page) ---------- */
  function applyLang(lang) {
    // Text nodes with data-zh / data-en
    document.querySelectorAll("[data-zh][data-en]").forEach(function (el) {
      var val = el.getAttribute(lang === "en" ? "data-en" : "data-zh");
      if (val !== null) el.textContent = val;
    });
    document.querySelectorAll("[data-placeholder-zh][data-placeholder-en]").forEach(function (el) {
      var ph = el.getAttribute(lang === "en" ? "data-placeholder-en" : "data-placeholder-zh");
      if (ph !== null) el.setAttribute("placeholder", ph);
    });
    document.querySelectorAll("[data-aria-label-zh][data-aria-label-en]").forEach(function (el) {
      var aria = el.getAttribute(lang === "en" ? "data-aria-label-en" : "data-aria-label-zh");
      if (aria !== null) el.setAttribute("aria-label", aria);
    });
    // Whole blocks: .lang-zh / .lang-en
    document.querySelectorAll(".lang-zh").forEach(function (el) {
      el.hidden = lang !== "zh";
    });
    document.querySelectorAll(".lang-en").forEach(function (el) {
      el.hidden = lang !== "en";
    });
    document.documentElement.setAttribute("data-ui-lang", lang);
  }

  function getLang() {
    return localStorage.getItem(LANG_KEY) || "zh";
  }

  function toggleLang() {
    var next = getLang() === "zh" ? "en" : "zh";
    localStorage.setItem(LANG_KEY, next);
    applyLang(next);
    onLangChangeHooks.forEach(function (fn) { fn(next); });
  }

  var toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.addEventListener("click", toggleLang);
  }
  applyLang(getLang());

  /* ---------- Color scheme toggle (Dark Instrument default, Light Paper optional) ---------- */
  var SCHEME_KEY = "color-scheme";
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var themeToggle = document.getElementById("theme-toggle");

  function isDarkSchemeActive() {
    var content = schemeMeta ? schemeMeta.getAttribute("content") : "dark";
    return content !== "light";
  }

  function applySchemeMeta(val) {
    var scheme = val === "light" ? "light" : "dark";
    if (schemeMeta) schemeMeta.setAttribute("content", scheme);
    if (themeColorMeta) themeColorMeta.setAttribute("content", scheme === "light" ? "#faf7f2" : "#0e1013");
  }

  var onThemeChangeHooks = [];

  function toggleTheme() {
    var target = isDarkSchemeActive() ? "light" : "dark";
    if (target === "light") {
      try { localStorage.setItem(SCHEME_KEY, "light"); } catch (e) {}
    } else {
      try { localStorage.removeItem(SCHEME_KEY); } catch (e) {}
    }
    applySchemeMeta(target);
    onThemeChangeHooks.forEach(function (fn) { fn(); });
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  window.addEventListener("storage", function (e) {
    if (e.key === SCHEME_KEY) {
      applySchemeMeta(e.newValue === "light" ? "light" : "dark");
      onThemeChangeHooks.forEach(function (fn) { fn(); });
    }
  });

  /* ---------- Hero: Antigravity Hollow Radial Particle Ring ---------- */
  var vectorCanvas = document.getElementById("hero-vector-field");
  var heroSection = document.getElementById("hero");
  if (vectorCanvas && heroSection && vectorCanvas.getContext) {
    var ctx = vectorCanvas.getContext("2d");
    var reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var prefersReduced = reducedMotionQuery ? reducedMotionQuery.matches : false;
    var particles = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var innerEye = 180;
    var outerBand = 380;
    var restX = 0;
    var restY = 0;
    var focusX = 0;
    var focusY = 0;
    var focusVx = 0;
    var focusVy = 0;
    var flowVx = 0;
    var flowVy = 0;
    var targetX = 0;
    var targetY = 0;
    var pulseActive = false;
    var pulseStart = 0;
    var rafId = null;
    var isHeroVisible = true;
    var isCompact = false;
    var hoverNoneQuery = window.matchMedia ? window.matchMedia("(hover: none)") : null;
    var isTouchAmbient = !!(hoverNoneQuery && hoverNoneQuery.matches);
    var ambientPauseUntil = 0;
    var darkActive = false;
    var neutralRgb = [230, 232, 235];
    var accentRgb = [229, 113, 95];
    var warmRgb = [224, 164, 88];
    var coolRgb = [122, 162, 200];

    function parseCssColor(str, fallback) {
      var s = (str || "").trim();
      if (s.charAt(0) === "#" && (s.length === 7 || s.length === 4)) {
        if (s.length === 4) {
          return [
            parseInt(s.charAt(1) + s.charAt(1), 16),
            parseInt(s.charAt(2) + s.charAt(2), 16),
            parseInt(s.charAt(3) + s.charAt(3), 16)
          ];
        }
        return [
          parseInt(s.slice(1, 3), 16),
          parseInt(s.slice(3, 5), 16),
          parseInt(s.slice(5, 7), 16)
        ];
      }
      var m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      return m ? [+m[1], +m[2], +m[3]] : fallback;
    }

    function syncVectorColors() {
      darkActive = isDarkSchemeActive();
      var cs = typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement) : null;
      var fgRaw = cs ? cs.getPropertyValue(darkActive ? "--fg-dark" : "--fg-light") : "";
      var accentRaw = cs ? cs.getPropertyValue(darkActive ? "--accent-dark" : "--accent-light") : "";
      var fgRgb = parseCssColor(fgRaw, darkActive ? [230, 232, 235] : [30, 29, 27]);

      if (darkActive) {
        neutralRgb = fgRgb;
        accentRgb = parseCssColor(accentRaw, [229, 113, 95]);
        warmRgb = [224, 164, 88];
        coolRgb = [122, 162, 200];
      } else {
        neutralRgb = [62, 59, 55];
        accentRgb = parseCssColor(accentRaw, [182, 75, 59]);
        warmRgb = [184, 124, 46];
        coolRgb = [70, 103, 137];
      }
    }

    function shortestAngleDiff(from, to) {
      var diff = (to - from) % Math.PI;
      if (diff > Math.PI / 2) diff -= Math.PI;
      if (diff < -Math.PI / 2) diff += Math.PI;
      return diff;
    }

    function createRng(initialSeed) {
      var seed = initialSeed >>> 0;
      return function () {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    }

    function buildParticleRing() {
      var rect = heroSection.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      if (!width || !height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vectorCanvas.width = Math.round(width * dpr);
      vectorCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      isCompact = width < 640;
      var count = isCompact ? 165 : 340;
      var minDim = Math.min(width, height);
      restX = width * 0.5;
      restY = height * 0.48;
      focusX = targetX = restX;
      focusY = targetY = restY;
      focusVx = 0;
      focusVy = 0;
      flowVx = 0;
      flowVy = 0;
      pulseActive = false;
      pulseStart = 0;

      innerEye = isCompact
        ? Math.max(width * 0.26, 98)
        : Math.min(Math.max(minDim * 0.25, 165), 225);
      outerBand = isCompact
        ? Math.max(width * 0.62, 220)
        : Math.min(Math.max(minDim * 0.44, 300), 420);
      var maxSpan = Math.max(outerBand * 1.26 - innerEye, 72);

      var rand = createRng(isCompact ? 0x51a7c3 : 0x9e3779b9);
      particles = [];
      for (var i = 0; i < count; i++) {
        var slot = (Math.PI * 2) / count;
        var baseAngle = i * slot + (rand() - 0.5) * slot * 0.85;
        var layerRoll = rand();
        var normBand;
        if (layerRoll < 0.65) {
          normBand = 0.14 + rand() * 0.48;
        } else if (layerRoll < 0.85) {
          normBand = rand() * 0.16;
        } else {
          normBand = 0.60 + rand() * 0.40;
        }
        var baseRadius = innerEye + normBand * maxSpan;
        var phase = rand() * Math.PI * 2;
        var slopeAlign = Math.cos(baseAngle + Math.PI / 4);
        var warmBias = 0.5 + slopeAlign * 0.28 + (rand() - 0.5) * 0.7;
        var tone = "neutral";
        if (warmBias > 0.60) {
          tone = "accent";
        } else if (warmBias > 0.50) {
          tone = "warm";
        } else if (warmBias < 0.16) {
          tone = "cool";
        }

        var initAng = baseAngle + Math.sin(1800 * 0.00038 + phase) * 0.09;
        var initDeform = Math.max(
          0.68,
          1 +
            Math.sin(initAng * 2 - 1800 * 0.00052) * 0.13 +
            Math.sin(initAng * 3 + 1800 * 0.00078 + 1.1) * 0.095 +
            Math.cos(initAng * 4 - 1800 * 0.00041 + 2.4) * 0.045
        );
        var initRadius = baseRadius * initDeform;

        particles.push({
          baseAngle: baseAngle,
          baseRadius: baseRadius,
          normBand: normBand,
          follow: 0.025 + rand() * 0.070,
          phase: phase,
          breathSpeed: 0.0007 + rand() * 0.0006,
          breathAmp: 6 + rand() * (isCompact ? 10 : 18),
          angDrift: (rand() - 0.5) * 0.00018,
          lenScale: 0.7 + rand() * 0.65,
          weight: 1.15 + rand() * 0.85,
          tone: tone,
          x: restX + Math.cos(initAng) * initRadius,
          y: restY + Math.sin(initAng) * initRadius,
          vx: 0,
          vy: 0
        });
      }
    }

    function getClockNow(ts) {
      if (typeof ts === "number") return ts;
      return window.performance && window.performance.now ? window.performance.now() : Date.now();
    }

    function renderVectorFrame(instant, now) {
      if (!width || !height) return;
      var snap = instant || prefersReduced;
      var clock = getClockNow(now);
      var animClock = snap ? 1800 : clock;

      if (!snap && isTouchAmbient && isHeroVisible && !document.hidden && clock >= ambientPauseUntil) {
        targetX = restX + Math.sin(clock * 0.00042) * width * 0.14;
        targetY = restY + Math.cos(clock * 0.00031) * height * 0.11;
      }

      if (snap) {
        focusX = targetX;
        focusY = targetY;
        focusVx = 0;
        focusVy = 0;
        flowVx = 0;
        flowVy = 0;
      } else {
        focusVx = focusVx * 0.78 + (targetX - focusX) * 0.045;
        focusVy = focusVy * 0.78 + (targetY - focusY) * 0.045;
        focusX += focusVx;
        focusY += focusVy;
        flowVx += (focusVx - flowVx) * 0.18;
        flowVy += (focusVy - flowVy) * 0.18;
      }

      var moveSpeed = Math.min(Math.hypot(flowVx, flowVy), 28);
      var moveAngle = Math.atan2(flowVy, flowVx);
      var stretchAmt = snap ? 0 : Math.min(moveSpeed / 14, 1);

      var pullDx = (focusX - restX) / Math.max(width * 0.5, 1);
      var pullDy = (focusY - restY) / Math.max(height * 0.5, 1);
      var pullMag = Math.min(Math.hypot(pullDx, pullDy), 1);
      var pullAngle = Math.atan2(pullDy, pullDx);

      var pulseRadius = 0;
      var pulseStrength = 0;
      if (pulseActive && !snap) {
        var pulseElapsed = clock - pulseStart;
        if (pulseElapsed >= 950 || pulseElapsed < 0) {
          if (pulseElapsed >= 950) pulseActive = false;
        } else {
          pulseRadius = innerEye * 0.7 + pulseElapsed * 0.52;
          pulseStrength = Math.sin((1 - pulseElapsed / 950) * Math.PI * 0.5);
        }
      }

      ctx.clearRect(0, 0, width, height);

      var haloRadius = outerBand * 0.92;
      var haloAlpha = darkActive ? 0.045 : 0.025;
      var grad = ctx.createRadialGradient(focusX, focusY, innerEye * 0.4, focusX, focusY, haloRadius);
      grad.addColorStop(0, "rgba(" + accentRgb[0] + "," + accentRgb[1] + "," + accentRgb[2] + ",0)");
      grad.addColorStop(0.55, "rgba(" + accentRgb[0] + "," + accentRgb[1] + "," + accentRgb[2] + "," + haloAlpha + ")");
      grad.addColorStop(1, "rgba(" + accentRgb[0] + "," + accentRgb[1] + "," + accentRgb[2] + ",0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.lineCap = "round";

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var ang = p.baseAngle + Math.sin(animClock * 0.00038 + p.phase) * 0.09 + (snap ? 0 : clock * p.angDrift);
        var mode2 = Math.sin(ang * 2 - animClock * 0.00052) * 0.13;
        var mode3 = Math.sin(ang * 3 + animClock * 0.00078 + 1.1) * 0.095;
        var mode4 = Math.cos(ang * 4 - animClock * 0.00041 + 2.4) * 0.045;

        var alignMove = Math.cos(ang - moveAngle);
        var axisStretch = Math.cos(2 * (ang - moveAngle));
        var squashStretch = axisStretch * stretchAmt * 0.24 - alignMove * stretchAmt * 0.14 * p.normBand;

        var pullAlign = Math.cos(ang - pullAngle);
        var pullSkew = pullAlign * pullMag * (0.11 + 0.07 * p.normBand);

        var pulsePush = 0;
        if (pulseActive && !snap && pulseStrength > 0) {
          var distToWave = p.baseRadius - pulseRadius;
          var waveBand = Math.exp(-(distToWave * distToWave) / (2 * 64 * 64));
          pulsePush = waveBand * pulseStrength * (isCompact ? 20 : 32);
        }

        var breath = snap ? 0 : Math.sin(clock * p.breathSpeed + p.phase) * p.breathAmp;
        var deformFactor = Math.max(0.68, 1 + mode2 + mode3 + mode4 + squashStretch + pullSkew);
        var r = p.baseRadius * deformFactor + breath + pulsePush;
        var tx = focusX + Math.cos(ang) * r;
        var ty = focusY + Math.sin(ang) * r;

        if (snap) {
          p.x = tx;
          p.y = ty;
          p.vx = 0;
          p.vy = 0;
        } else {
          var dx = tx - p.x;
          var dy = ty - p.y;
          p.vx = p.vx * 0.74 + dx * p.follow * 0.46;
          p.vy = p.vy * 0.74 + dy * p.follow * 0.46;
          p.x += p.vx;
          p.y += p.vy;
        }

        var rx = p.x - focusX;
        var ry = p.y - focusY;
        var radialAngle = Math.atan2(ry, rx);
        var speed = Math.min(Math.hypot(p.vx, p.vy), 12);
        var flowAngle = speed > 0.35
          ? radialAngle + shortestAngleDiff(radialAngle, Math.atan2(p.vy, p.vx)) * Math.min(0.45, speed * 0.05)
          : radialAngle;

        var ringProfile = Math.sin(Math.min(1, Math.max(0, p.normBand)) * Math.PI);
        var minDash = isCompact ? 1.6 : 1.8;
        var maxDash = isCompact ? 8.0 : 10.5;
        var strain = Math.max(0, (deformFactor - 0.92) * 1.4 + pulsePush * 0.025);
        var dashLen = (minDash + (maxDash - minDash) * ringProfile * (0.72 + Math.min(strain, 0.9) * 0.75)) * p.lenScale + speed * 0.55;
        var halfLen = dashLen * 0.5;

        var edgeV = Math.min(p.y / 36, (height - p.y) / 36, 1);
        var edgeH = Math.min(p.x / 28, (width - p.x) / 28, 1);
        var edgeFade = Math.max(0, Math.min(edgeV, edgeH));
        var dxText = (p.x - width * 0.5) / (isCompact ? 148 : 260);
        var dyText = (p.y - height * 0.5) / (isCompact ? 62 : 76);
        var textMask = 1 - 0.76 * Math.exp(-(dxText * dxText + dyText * dyText));
        var cueMask = 1;
        if (!isCompact) {
          var dxCue = (p.x - width * 0.5) / 52;
          var dyCue = (p.y - (height - 46)) / 38;
          cueMask = 1 - 0.85 * Math.exp(-(dxCue * dxCue + dyCue * dyCue));
        }

        var rgb = neutralRgb;
        var toneAlpha = darkActive ? 0.34 : 0.32;
        if (p.tone === "accent") {
          rgb = accentRgb;
          toneAlpha = darkActive ? 0.72 : 0.62;
        } else if (p.tone === "warm") {
          rgb = warmRgb;
          toneAlpha = darkActive ? 0.58 : 0.50;
        } else if (p.tone === "cool") {
          rgb = coolRgb;
          toneAlpha = darkActive ? 0.48 : 0.44;
        }

        var strainLift = Math.min(1.18, 0.92 + strain * 0.3);
        var alpha = Math.min(0.95, toneAlpha * strainLift * (0.28 + 0.72 * ringProfile) * edgeFade * textMask * cueMask);
        if (alpha < 0.015) continue;

        var cosA = Math.cos(flowAngle);
        var sinA = Math.sin(flowAngle);

        ctx.strokeStyle = "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = p.weight;
        ctx.beginPath();
        ctx.moveTo(p.x - cosA * halfLen, p.y - sinA * halfLen);
        ctx.lineTo(p.x + cosA * halfLen, p.y + sinA * halfLen);
        ctx.stroke();
      }

      if (!snap && isHeroVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(function (ts) { renderVectorFrame(false, ts); });
      } else {
        rafId = null;
      }
    }

    function wakeVectorField() {
      if (prefersReduced || !isHeroVisible || document.hidden || rafId !== null) return;
      rafId = window.requestAnimationFrame(function (ts) { renderVectorFrame(false, ts); });
    }

    function refreshVectorTheme() {
      syncVectorColors();
      renderVectorFrame(prefersReduced);
    }

    onThemeChangeHooks.push(refreshVectorTheme);

    heroSection.addEventListener("pointermove", function (e) {
      if (prefersReduced) return;
      var rect = heroSection.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      wakeVectorField();
    });

    heroSection.addEventListener("pointerdown", function (e) {
      if (prefersReduced) return;
      var rect = heroSection.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      pulseActive = true;
      pulseStart = getClockNow();
      if (isTouchAmbient) {
        ambientPauseUntil = pulseStart + 2600;
      }
      wakeVectorField();
    });

    heroSection.addEventListener("pointerleave", function () {
      if (prefersReduced) return;
      targetX = restX;
      targetY = restY;
      wakeVectorField();
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        buildParticleRing();
        renderVectorFrame(true);
        wakeVectorField();
      }, 120);
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
        if (!isHeroVisible && rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (isHeroVisible) {
          wakeVectorField();
        }
      }, { threshold: 0.02 });
      observer.observe(heroSection);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && isHeroVisible) {
        wakeVectorField();
      }
    });

    if (hoverNoneQuery && hoverNoneQuery.addEventListener) {
      hoverNoneQuery.addEventListener("change", function (e) {
        isTouchAmbient = e.matches;
        wakeVectorField();
      });
    }

    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener("change", function (e) {
        prefersReduced = e.matches;
        if (prefersReduced && rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        targetX = restX;
        targetY = restY;
        renderVectorFrame(true);
        if (!prefersReduced) wakeVectorField();
      });
    }

    syncVectorColors();
    buildParticleRing();
    if (prefersReduced) {
      renderVectorFrame(true);
    } else {
      renderVectorFrame(true);
      wakeVectorField();
    }
  }

  /* ---------- Post language & series filter (home + archive) ---------- */
  var chips = document.querySelectorAll(".filter-chip");
  var seriesChips = document.querySelectorAll(".archive-series-chip");
  var items = document.querySelectorAll(".post-item, .archive-item");
  var emptyHint = document.querySelector(".empty-hint");
  var currentLangFilter = chips.length ? (localStorage.getItem(FILTER_KEY) || "all") : "all";
  var currentSeriesFilter = "all";

  function applyCombinedFilters() {
    var visible = 0;
    items.forEach(function (item) {
      var langMatch = currentLangFilter === "all" || item.getAttribute("data-lang") === currentLangFilter;
      var seriesMatch = currentSeriesFilter === "all" || item.getAttribute("data-series") === currentSeriesFilter;
      var show = langMatch && seriesMatch;
      item.style.display = show ? "" : "none";
      if (show) visible++;
    });
    if (emptyHint) emptyHint.hidden = visible !== 0;
    chips.forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-filter") === currentLangFilter);
    });
    seriesChips.forEach(function (c) {
      var active = c.getAttribute("data-series") === currentSeriesFilter;
      c.classList.toggle("active", active);
      if (active) c.setAttribute("aria-current", "true");
      else c.removeAttribute("aria-current");
    });
    // Hide archive year groups that have no visible items
    document.querySelectorAll(".archive-year").forEach(function (group) {
      var groupItems = group.querySelectorAll(".archive-item");
      var count = Array.prototype.filter.call(groupItems, function (i) {
        return i.style.display !== "none";
      }).length;
      var counter = group.querySelector("[data-year-count]");
      if (counter) counter.textContent = count;
      group.style.display = count ? "" : "none";
    });
    // Hide featured section when all its items are hidden
    document.querySelectorAll(".featured-section").forEach(function (section) {
      var sectionItems = section.querySelectorAll(".post-item");
      var any = Array.prototype.some.call(sectionItems, function (i) {
        return i.style.display !== "none";
      });
      section.style.display = any ? "" : "none";
    });
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        currentLangFilter = chip.getAttribute("data-filter");
        localStorage.setItem(FILTER_KEY, currentLangFilter);
        applyCombinedFilters();
      });
    });
  }

  if (seriesChips.length) {
    var params = new URLSearchParams(window.location.search);
    var initialSeries = params.get("series");
    if (initialSeries) {
      var hasMatch = Array.prototype.some.call(seriesChips, function (c) {
        return c.getAttribute("data-series") === initialSeries;
      });
      if (hasMatch) currentSeriesFilter = initialSeries;
    }
    seriesChips.forEach(function (chip) {
      chip.addEventListener("click", function (e) {
        e.preventDefault();
        currentSeriesFilter = chip.getAttribute("data-series") || "all";
        var targetUrl = currentSeriesFilter === "all"
          ? window.location.pathname
          : window.location.pathname + "?series=" + encodeURIComponent(currentSeriesFilter);
        window.history.replaceState(null, "", targetUrl);
        applyCombinedFilters();
      });
    });
  }

  if (chips.length || seriesChips.length) {
    applyCombinedFilters();
  }

  // Track which free tool readers explicitly join the waitlist for.
  document.querySelectorAll(".tool-waitlist-form").forEach(function (form) {
    form.addEventListener("submit", function () {
      var selected = form.querySelector('input[name="tag"]:checked');
      if (selected && window.siteAnalytics) {
        window.siteAnalytics.track("tool_waitlist_vote", {
          tool: selected.value,
          content_slug: window.siteAnalytics.contentSlug(form),
          placement: form.getAttribute("data-placement") || "article_footer_waitlist",
          page_location: window.location.pathname
        });
      }
    });
  });

  /* ---------- Shared Native <dialog> Top-Layer Helpers ---------- */
  var supportsDisplayTransition;

  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS || !window.CSS.supports || !window.CSS.supports("transition-behavior", "allow-discrete") || !document.body) {
      supportsDisplayTransition = false;
      return false;
    }
    var probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    window.getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = window.getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return !!(window.CSS && window.CSS.supports && window.CSS.supports("overlay", "auto") && canTransitionDisplay());
  }

  function closeTopLayerDialog(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      var anims = dialog.getAnimations ? dialog.getAnimations({ subtree: true }) : [];
      if (anims.length > 0) {
        Promise.race([
          Promise.allSettled(anims.map(function (a) { return a.finished; })),
          new Promise(function (resolve) { window.setTimeout(resolve, 600); })
        ]).then(function () {
          if (!dialog.hasAttribute("data-closing")) return;
          dialog.removeAttribute("data-closing");
          if (dialog.open) dialog.close();
        });
        return;
      }
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }

  function wireTopLayerDialog(dialog, closeBtn) {
    if (!dialog || typeof dialog.showModal !== "function") return false;
    dialog.addEventListener("close", function () {
      dialog.removeAttribute("data-closing");
      dialog.returnValue = "";
    });
    dialog.addEventListener("cancel", function (e) {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        closeTopLayerDialog(dialog);
      }
    });
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        closeTopLayerDialog(dialog);
      });
    }
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      var pressedOutside = false;
      var isOutsideDialog = function (e) {
        var r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener("pointerdown", function (e) {
        pressedOutside = isOutsideDialog(e);
      });
      dialog.addEventListener("pointerup", function (e) {
        if (pressedOutside && isOutsideDialog(e)) closeTopLayerDialog(dialog);
        pressedOutside = false;
      });
    }
    return true;
  }

  /* ---------- Native <dialog> Lightbox (work showcase + article diagrams) ---------- */
  var lightbox = document.getElementById("image-lightbox");
  if (wireTopLayerDialog(lightbox, document.getElementById("lightbox-close"))) {
    var lightboxImg = document.getElementById("lightbox-img");
    var lightboxTitle = document.getElementById("lightbox-title");
    var lightboxSub = document.getElementById("lightbox-subtitle");

    function openLightbox(opts) {
      if (!opts || !opts.src) return;
      lightbox.removeAttribute("data-closing");
      if (lightboxImg) {
        lightboxImg.src = opts.src;
        lightboxImg.alt = opts.alt || opts.title || "";
      }
      if (lightboxTitle) lightboxTitle.textContent = opts.title || "";
      if (lightboxSub) {
        lightboxSub.textContent = opts.subtitle || "";
        lightboxSub.hidden = !opts.subtitle;
      }
      lightbox.showModal();
    }

    document.querySelectorAll(".media-zoom-btn[data-lightbox-src]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lang = getLang();
        var title = lang === "en"
          ? (btn.getAttribute("data-lightbox-title-en") || btn.getAttribute("data-lightbox-title") || "")
          : (btn.getAttribute("data-lightbox-title-zh") || btn.getAttribute("data-lightbox-title") || "");
        var sub = lang === "en"
          ? (btn.getAttribute("data-lightbox-sub-en") || "")
          : (btn.getAttribute("data-lightbox-sub-zh") || "");
        openLightbox({
          src: btn.getAttribute("data-lightbox-src"),
          alt: btn.getAttribute("data-lightbox-alt") || title,
          title: title,
          subtitle: sub
        });
      });
    });

    document.querySelectorAll(".prose img").forEach(function (img) {
      if (img.classList.contains("about-avatar") || img.closest("a")) return;
      img.classList.add("is-zoomable");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      var handleOpen = function () {
        openLightbox({
          src: img.currentSrc || img.src,
          alt: img.alt || "",
          title: img.alt || (getLang() === "en" ? "Image preview" : "大图预览"),
          subtitle: ""
        });
      };
      img.addEventListener("click", handleOpen);
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      });
    });
  }

  /* ---------- Post Reading Progress Hairline Fallback ---------- */
  var readingProgress = document.getElementById("reading-progress");
  if (readingProgress) {
    var progressReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var supportsScrollTimeline = window.CSS && window.CSS.supports && window.CSS.supports("animation-timeline", "scroll()");
    if (!progressReduced && !supportsScrollTimeline) {
      var progressTicking = false;
      var syncProgressFallback = function () {
        progressTicking = false;
        var scrollable = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        readingProgress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      };
      var queueProgress = function () {
        if (progressTicking) return;
        progressTicking = true;
        window.requestAnimationFrame(syncProgressFallback);
      };
      syncProgressFallback();
      window.addEventListener("scroll", queueProgress, { passive: true });
      window.addEventListener("resize", queueProgress, { passive: true });
    }
  }

  /* ---------- Post Wide-Desktop Tick Minimap (Scrollspy) ---------- */
  var minimapNav = document.getElementById("post-minimap");
  var postProse = document.querySelector("article.post .prose");
  if (minimapNav && postProse) {
    var headings = Array.prototype.slice.call(postProse.querySelectorAll("h2"));
    if (headings.length >= 2) {
      var usedHeadingIds = {};
      var minimapLinks = [];

      headings.forEach(function (h2, idx) {
        var rawId = (h2.getAttribute("id") || "").trim();
        var baseId = rawId || ("section-" + (idx + 1));
        var finalId = baseId;
        var suffix = 2;
        while (usedHeadingIds[finalId]) {
          finalId = baseId + "-" + suffix;
          suffix++;
        }
        usedHeadingIds[finalId] = true;
        if (h2.id !== finalId) h2.id = finalId;
        h2.setAttribute("tabindex", "-1");

        var link = document.createElement("a");
        link.className = "post-minimap-link";
        link.href = "#" + finalId;

        var label = document.createElement("span");
        label.className = "post-minimap-label";
        label.textContent = (h2.textContent || "").trim();

        var tickWrap = document.createElement("span");
        tickWrap.className = "post-minimap-tick-wrap";
        tickWrap.setAttribute("aria-hidden", "true");
        var tick = document.createElement("span");
        tick.className = "post-minimap-tick";
        tickWrap.appendChild(tick);

        link.appendChild(label);
        link.appendChild(tickWrap);
        minimapNav.appendChild(link);
        minimapLinks.push(link);
      });

      minimapNav.hidden = false;

      var supportsScrollTargetGroup = window.CSS && window.CSS.supports && window.CSS.supports("scroll-target-group", "auto");
      if (supportsScrollTargetGroup) {
        var syncAriaCurrentNative = function () {
          var currentLink = minimapNav.querySelector("a:target-current");
          minimapLinks.forEach(function (link, idx) {
            var active = currentLink ? (link === currentLink) : (idx === 0 && window.scrollY < 160);
            link.setAttribute("aria-current", active ? "true" : "false");
          });
        };
        syncAriaCurrentNative();
        document.addEventListener("scrollend", syncAriaCurrentNative, { passive: true });
        minimapLinks.forEach(function (link) {
          link.addEventListener("click", function () {
            window.setTimeout(syncAriaCurrentNative, 120);
          });
        });
      } else {
        var activeHeadingIdx = -1;
        var minimapTicking = false;
        var syncMinimapFallback = function () {
          minimapTicking = false;
          var nextIdx = 0;
          var docBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;
          if (docBottom) {
            nextIdx = headings.length - 1;
          } else {
            for (var i = 0; i < headings.length; i++) {
              if (headings[i].getBoundingClientRect().top <= 140) {
                nextIdx = i;
              }
            }
          }
          if (nextIdx === activeHeadingIdx) return;
          activeHeadingIdx = nextIdx;
          minimapLinks.forEach(function (link, idx) {
            var isActive = idx === activeHeadingIdx;
            link.classList.toggle("target-current", isActive);
            link.setAttribute("aria-current", isActive ? "true" : "false");
          });
        };
        var queueMinimapSync = function () {
          if (minimapTicking) return;
          minimapTicking = true;
          window.requestAnimationFrame(syncMinimapFallback);
        };
        syncMinimapFallback();
        if ("IntersectionObserver" in window) {
          var headingObserver = new IntersectionObserver(queueMinimapSync, {
            rootMargin: "-15% 0px -70% 0px",
            threshold: 0
          });
          headings.forEach(function (h2) { headingObserver.observe(h2); });
        }
        window.addEventListener("scroll", queueMinimapSync, { passive: true });
      }
    }
  }

  /* ---------- Prose Tables & Plain-Text Flow Diagrams (Mobile Wrapping) ---------- */
  var proseTables = document.querySelectorAll(".prose table");
  if (proseTables.length) {
    var getTableRegionLabel = function () {
      return getLang() === "en" ? "Scrollable data table" : "可横向滚动查看的表格";
    };
    var tableWraps = [];
    proseTables.forEach(function (table) {
      if (table.parentElement && table.parentElement.classList.contains("prose-table-wrap")) {
        tableWraps.push(table.parentElement);
        return;
      }
      var wrap = document.createElement("div");
      wrap.className = "prose-table-wrap";
      wrap.setAttribute("role", "region");
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("aria-label", getTableRegionLabel());
      if (table.parentNode) {
        table.parentNode.insertBefore(wrap, table);
        wrap.appendChild(table);
        tableWraps.push(wrap);
      }
    });
    if (tableWraps.length) {
      onLangChangeHooks.push(function () {
        var label = getTableRegionLabel();
        tableWraps.forEach(function (wrap) {
          wrap.setAttribute("aria-label", label);
        });
      });
    }
  }

  document.querySelectorAll(".prose .language-text pre").forEach(function (pre) {
    var text = pre.textContent || "";
    if (!/[│├└┌┐┘┤┬┴┼]/.test(text)) {
      pre.classList.add("prose-pre-wrap");
    }
  });

  /* ---------- Responsive Header Popover Navigation ---------- */
  var siteHeader = document.getElementById("site-header");
  var headerInner = siteHeader && siteHeader.querySelector ? siteHeader.querySelector(".header-inner") : null;
  var siteMenu = document.getElementById("site-menu");
  var menuToggle = document.getElementById("menu-toggle");
  var supportsNativePopover = typeof HTMLElement !== "undefined" && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover");

  function isSiteMenuOpen() {
    if (!siteMenu) return false;
    if (supportsNativePopover && siteMenu.matches && siteMenu.matches(":popover-open")) return true;
    return siteMenu.classList.contains("is-popover-fallback-open");
  }

  function closeSiteMenu() {
    if (!siteMenu) return;
    if (supportsNativePopover && siteMenu.matches && siteMenu.matches(":popover-open") && siteMenu.hidePopover) {
      try { siteMenu.hidePopover(); } catch (e) {}
    }
    siteMenu.classList.remove("is-popover-fallback-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }

  if (siteHeader && headerInner && siteMenu) {
    var desktopNavQuery = window.matchMedia ? window.matchMedia("(min-width: 681px)") : null;

    function syncHeaderNav() {
      var isWideViewport = desktopNavQuery ? desktopNavQuery.matches : true;
      var wasOpen = isSiteMenuOpen();

      if (!isWideViewport) {
        siteHeader.classList.add("is-collapsed");
        siteHeader.classList.remove("is-wide");
        if (supportsNativePopover) {
          siteMenu.setAttribute("popover", "auto");
        } else {
          siteMenu.removeAttribute("popover");
        }
        if (menuToggle) menuToggle.setAttribute("aria-expanded", isSiteMenuOpen() ? "true" : "false");
        return;
      }

      siteHeader.classList.add("is-measuring");
      if (wasOpen && supportsNativePopover && siteMenu.hidePopover) {
        try { siteMenu.hidePopover(); } catch (e) {}
      }
      siteHeader.classList.remove("is-collapsed");
      siteHeader.classList.add("is-wide");
      siteMenu.removeAttribute("popover");

      var overflows = (headerInner.scrollWidth || 0) > (headerInner.clientWidth || 0) + 1;
      if (overflows) {
        siteHeader.classList.add("is-collapsed");
        siteHeader.classList.remove("is-wide");
        if (supportsNativePopover) siteMenu.setAttribute("popover", "auto");
        if (wasOpen) {
          if (supportsNativePopover && siteMenu.showPopover) {
            try { siteMenu.showPopover(); } catch (e) {}
          } else {
            siteMenu.classList.add("is-popover-fallback-open");
          }
        }
        if (menuToggle) menuToggle.setAttribute("aria-expanded", isSiteMenuOpen() ? "true" : "false");
      } else {
        siteMenu.classList.remove("is-popover-fallback-open");
        if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
      }

      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(function () {
          siteHeader.classList.remove("is-measuring");
        });
      } else {
        siteHeader.classList.remove("is-measuring");
      }
    }

    if (supportsNativePopover) {
      siteMenu.addEventListener("toggle", function (e) {
        if (menuToggle) {
          menuToggle.setAttribute("aria-expanded", e && e.newState === "open" ? "true" : "false");
        }
      });
    } else if (menuToggle) {
      siteMenu.removeAttribute("popover");
      menuToggle.addEventListener("click", function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        var nextOpen = !siteMenu.classList.contains("is-popover-fallback-open");
        siteMenu.classList.toggle("is-popover-fallback-open", nextOpen);
        menuToggle.setAttribute("aria-expanded", nextOpen ? "true" : "false");
      });
      document.addEventListener("click", function (e) {
        if (!siteMenu.classList.contains("is-popover-fallback-open")) return;
        var t = e && e.target;
        if (t && ((siteMenu.contains && siteMenu.contains(t)) || (menuToggle.contains && menuToggle.contains(t)))) return;
        closeSiteMenu();
      });
      document.addEventListener("keydown", function (e) {
        if (e && e.key === "Escape" && siteMenu.classList.contains("is-popover-fallback-open")) {
          closeSiteMenu();
          if (menuToggle.focus) menuToggle.focus();
        }
      });
    }

    if (siteMenu.querySelectorAll) {
      siteMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          closeSiteMenu();
        });
      });
    }

    syncHeaderNav();
    onLangChangeHooks.push(syncHeaderNav);

    if (typeof ResizeObserver === "function") {
      var lastHeaderWidth = siteHeader.getBoundingClientRect ? siteHeader.getBoundingClientRect().width : 0;
      var navResizeObserver = new ResizeObserver(function () {
        var w = siteHeader.getBoundingClientRect ? siteHeader.getBoundingClientRect().width : 0;
        if (siteHeader.classList.contains("is-collapsed") && w <= lastHeaderWidth && desktopNavQuery && !desktopNavQuery.matches) {
          lastHeaderWidth = w;
          return;
        }
        lastHeaderWidth = w;
        syncHeaderNav();
      });
      navResizeObserver.observe(siteHeader);
    } else {
      window.addEventListener("resize", syncHeaderNav);
    }

    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(syncHeaderNav);
    }
  }

  /* ---------- Global Command Palette (⌘K / /) ---------- */
  var cmdPalette = document.getElementById("cmd-palette");
  var cmdInput = document.getElementById("cmd-input");
  var cmdResults = document.getElementById("cmd-results");
  var cmdEmpty = document.getElementById("cmd-empty");
  var cmdTrigger = document.getElementById("cmd-trigger");
  var cmdKbdHint = document.getElementById("cmd-kbd-hint");
  var cmdIndexNode = document.getElementById("cmd-index");

  if (cmdKbdHint) {
    var isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
    var cmdModNode = cmdKbdHint.querySelector(".cmd-kbd-mod");
    if (cmdModNode) {
      cmdModNode.textContent = isApple ? "⌘" : "Ctrl";
    } else {
      cmdKbdHint.textContent = isApple ? "⌘ K" : "Ctrl K";
    }
  }

  if (wireTopLayerDialog(cmdPalette, document.getElementById("cmd-close")) && cmdInput && cmdResults) {
    var cmdData = { pages: [], tools: [], posts: [] };
    if (cmdIndexNode) {
      try {
        cmdData = JSON.parse(cmdIndexNode.textContent || "{}") || cmdData;
      } catch (e) {}
    }

    var cmdVisibleItems = [];
    var cmdActiveIdx = 0;

    function buildCommandItems() {
      var lang = getLang();
      var darkNow = isDarkSchemeActive();
      var groups = [
        {
          id: "actions",
          label: lang === "en" ? "Actions" : "快捷操作",
          items: [
            {
              title: lang === "en"
                ? (darkNow ? "Switch to Light Paper theme" : "Switch to Dark Instrument theme")
                : (darkNow ? "切换到「纸墨浅色」主题" : "切换到「深空仪器」暗色主题"),
              sub: lang === "en" ? "Toggle color appearance immediately" : "立即切换全站浅色 / 深色视觉模式",
              meta: darkNow ? (lang === "en" ? "Dark → Light" : "深色 → 浅色") : (lang === "en" ? "Light → Dark" : "浅色 → 深色"),
              keywords: "theme dark light mode 主题 浅色 深色 暗色 纸墨 深空",
              run: function () { toggleTheme(); }
            },
            {
              title: lang === "en" ? "切换为中文界面 (Switch to Chinese)" : "Switch UI to English (切换英文界面)",
              sub: lang === "en" ? "Switch navigation & interface labels to Chinese" : "将全站导航与界面文案切换为英文",
              meta: "中 / EN",
              keywords: "language lang zh en 中文 英文 语言 切换",
              run: function () { toggleLang(); }
            }
          ]
        },
        {
          id: "tools",
          label: lang === "en" ? "Tools" : "自建决策工具",
          items: (cmdData.tools || []).map(function (t) {
            return {
              title: lang === "en" ? (t.title_en || t.title_zh) : t.title_zh,
              sub: lang === "en" ? (t.sub_en || t.sub_zh) : t.sub_zh,
              meta: lang === "en" ? (t.eyebrow_en || t.eyebrow_zh) : t.eyebrow_zh,
              url: t.url,
              keywords: [t.title_zh, t.title_en, t.sub_zh, t.sub_en, t.eyebrow_zh, t.eyebrow_en, "工具 tool"].join(" ")
            };
          })
        },
        {
          id: "posts",
          label: lang === "en" ? "Articles" : "文章",
          items: (cmdData.posts || []).map(function (p) {
            return {
              title: p.title || "",
              sub: p.sub || "",
              meta: p.date || "",
              url: p.url,
              keywords: [p.title, p.sub, p.series, p.date, Array.isArray(p.tags) ? p.tags.join(" ") : ""].join(" ")
            };
          })
        },
        {
          id: "pages",
          label: lang === "en" ? "Pages" : "页面导航",
          items: (cmdData.pages || []).map(function (pg) {
            return {
              title: lang === "en" ? (pg.title_en || pg.title_zh) : pg.title_zh,
              sub: lang === "en" ? (pg.sub_en || pg.sub_zh) : pg.sub_zh,
              meta: pg.url === "/feed.xml" ? "RSS" : (lang === "en" ? "Page" : "页面"),
              url: pg.url,
              keywords: [pg.title_zh, pg.title_en, pg.sub_zh, pg.sub_en, pg.url].join(" ")
            };
          })
        }
      ];
      return groups;
    }

    function updateCmdSelection(scrollIntoView) {
      var optNodes = cmdResults.querySelectorAll(".cmd-item");
      optNodes.forEach(function (node, idx) {
        var selected = idx === cmdActiveIdx;
        node.setAttribute("aria-selected", selected ? "true" : "false");
        if (selected && scrollIntoView) {
          node.scrollIntoView({ block: "nearest" });
        }
      });
      if (cmdVisibleItems[cmdActiveIdx]) {
        cmdInput.setAttribute("aria-activedescendant", "cmd-opt-" + cmdActiveIdx);
      } else {
        cmdInput.setAttribute("aria-activedescendant", "");
      }
    }

    function activateCmdItem(item) {
      if (!item) return;
      if (typeof item.run === "function") {
        closeTopLayerDialog(cmdPalette);
        item.run();
        return;
      }
      if (item.url) {
        closeTopLayerDialog(cmdPalette);
        window.location.href = item.url;
      }
    }

    function renderCmdResults(rawQuery) {
      var q = (rawQuery || "").trim().toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      var groups = buildCommandItems();
      cmdResults.textContent = "";
      cmdVisibleItems = [];
      cmdActiveIdx = 0;

      groups.forEach(function (group) {
        var matched = tokens.length
          ? group.items.filter(function (item) {
              var hay = (item.title + " " + item.sub + " " + item.keywords).toLowerCase();
              return tokens.every(function (tok) { return hay.indexOf(tok) !== -1; });
            })
          : (group.id === "posts" ? group.items.slice(0, 5) : group.items);

        if (!matched.length) return;

        var groupEl = document.createElement("div");
        groupEl.className = "cmd-group-label";
        groupEl.setAttribute("role", "presentation");
        groupEl.textContent = group.label;
        cmdResults.appendChild(groupEl);

        matched.forEach(function (item) {
          var itemIdx = cmdVisibleItems.length;
          cmdVisibleItems.push(item);

          var el = document.createElement(item.url ? "a" : "button");
          el.className = "cmd-item";
          el.id = "cmd-opt-" + itemIdx;
          el.setAttribute("role", "option");
          el.setAttribute("aria-selected", itemIdx === 0 ? "true" : "false");
          el.setAttribute("data-cmd-idx", String(itemIdx));
          if (item.url) {
            el.href = item.url;
          } else {
            el.type = "button";
          }

          var main = document.createElement("span");
          main.className = "cmd-item-main";
          var titleEl = document.createElement("span");
          titleEl.className = "cmd-item-title";
          titleEl.textContent = item.title;
          main.appendChild(titleEl);
          if (item.sub) {
            var subEl = document.createElement("span");
            subEl.className = "cmd-item-sub";
            subEl.textContent = item.sub;
            main.appendChild(subEl);
          }
          el.appendChild(main);

          if (item.meta) {
            var metaEl = document.createElement("span");
            metaEl.className = "cmd-item-meta";
            metaEl.textContent = item.meta;
            el.appendChild(metaEl);
          }

          cmdResults.appendChild(el);
        });
      });

      var hasResults = cmdVisibleItems.length > 0;
      cmdResults.hidden = !hasResults;
      if (cmdEmpty) cmdEmpty.hidden = hasResults;
      cmdInput.setAttribute("aria-expanded", hasResults ? "true" : "false");
      cmdInput.setAttribute("aria-activedescendant", hasResults ? "cmd-opt-0" : "");
    }

    function openCmdPalette() {
      closeSiteMenu();
      if (lightbox && lightbox.open) {
        lightbox.close();
      }
      cmdPalette.removeAttribute("data-closing");
      cmdInput.value = "";
      renderCmdResults("");
      cmdPalette.showModal();
      cmdResults.scrollTop = 0;
      window.requestAnimationFrame(function () {
        if (cmdPalette.open) cmdInput.focus();
      });
    }

    if (cmdTrigger) {
      cmdTrigger.addEventListener("click", openCmdPalette);
    }
    document.querySelectorAll("[data-cmd-open]").forEach(function (btn) {
      btn.addEventListener("click", openCmdPalette);
    });

    cmdInput.addEventListener("input", function () {
      renderCmdResults(cmdInput.value);
      cmdResults.scrollTop = 0;
    });

    cmdInput.addEventListener("keydown", function (e) {
      if (!cmdVisibleItems.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx + 1) % cmdVisibleItems.length;
        updateCmdSelection(true);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        cmdActiveIdx = (cmdActiveIdx - 1 + cmdVisibleItems.length) % cmdVisibleItems.length;
        updateCmdSelection(true);
      } else if (e.key === "Enter") {
        e.preventDefault();
        activateCmdItem(cmdVisibleItems[cmdActiveIdx]);
      }
    });

    cmdResults.addEventListener("mousemove", function (e) {
      var opt = e.target && e.target.closest ? e.target.closest("[data-cmd-idx]") : null;
      if (!opt) return;
      var idx = parseInt(opt.getAttribute("data-cmd-idx"), 10);
      if (!isNaN(idx) && idx !== cmdActiveIdx && idx >= 0 && idx < cmdVisibleItems.length) {
        cmdActiveIdx = idx;
        updateCmdSelection(false);
      }
    });

    cmdResults.addEventListener("click", function (e) {
      var opt = e.target && e.target.closest ? e.target.closest("[data-cmd-idx]") : null;
      if (!opt) return;
      e.preventDefault();
      var idx = parseInt(opt.getAttribute("data-cmd-idx"), 10);
      if (!isNaN(idx)) activateCmdItem(cmdVisibleItems[idx]);
    });

    document.addEventListener("keydown", function (e) {
      var keyLower = (e.key || "").toLowerCase();
      if ((e.metaKey || e.ctrlKey) && !e.altKey && keyLower === "k") {
        e.preventDefault();
        if (cmdPalette.open) {
          closeTopLayerDialog(cmdPalette);
        } else {
          openCmdPalette();
        }
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        if (cmdPalette.open || (lightbox && lightbox.open) || document.querySelector("dialog[open]")) return;
        var active = document.activeElement;
        var tag = active ? active.tagName : "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (active && active.isContentEditable)) {
          return;
        }
        e.preventDefault();
        openCmdPalette();
      }
    });

    onThemeChangeHooks.push(function () {
      if (cmdPalette.open) renderCmdResults(cmdInput.value);
    });
    onLangChangeHooks.push(function () {
      if (cmdPalette.open) renderCmdResults(cmdInput.value);
    });
  }

  /* ---------- Copy buttons (Invoker Commands + progressive fallback) ---------- */
  var copyTimers = typeof WeakMap === "function" ? new WeakMap() : null;
  var lastCopyMessage = "";

  function legacyCopy(text) {
    if (!document.body || typeof document.execCommand !== "function") return false;
    var previousFocus = document.activeElement;
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch (e) {
      return false;
    } finally {
      if (field.parentNode) field.parentNode.removeChild(field);
      if (previousFocus && typeof previousFocus.focus === "function") {
        try {
          previousFocus.focus({ preventScroll: true });
        } catch (err) {
          previousFocus.focus();
        }
      }
    }
  }

  function reportCopyState(button, ok) {
    if (!button) return;
    var tip = button.nextElementSibling;
    if (copyTimers) {
      clearTimeout(copyTimers.get(button));
    }
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");

    var lang = getLang();
    var message = ok
      ? (lang === "en" ? "Copied" : "已复制")
      : (lang === "en" ? "Copy failed" : "复制失败");
    if (message === lastCopyMessage) {
      message += "\u00A0";
    }
    lastCopyMessage = message;

    if (tip) tip.textContent = "";
    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");

    if (tip) {
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(function () {
          tip.textContent = message;
        });
      } else {
        tip.textContent = message;
      }
    }

    var timer = setTimeout(function () {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      if (tip) tip.textContent = "";
    }, 2200);
    if (copyTimers) copyTimers.set(button, timer);
  }

  function copyFromTarget(button, target) {
    if (!button || !target) return;
    var raw = target.matches && target.matches("input, textarea")
      ? target.value
      : (typeof target.innerText === "string" ? target.innerText : target.textContent);
    var text = (raw || "").trim();
    if (!text) return;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        Promise.resolve(navigator.clipboard.writeText(text)).then(
          function () { reportCopyState(button, true); },
          function () { reportCopyState(button, legacyCopy(text)); }
        );
        return;
      } catch (e) {
        reportCopyState(button, legacyCopy(text));
        return;
      }
    }
    reportCopyState(button, legacyCopy(text));
  }

  if ("CommandEvent" in window) {
    document.addEventListener("command", function (event) {
      if (!event || !event.command || event.command.indexOf("--copy") !== 0) return;
      if (event.source && event.target) {
        copyFromTarget(event.source, event.target);
      }
    }, true);
  } else {
    document.addEventListener("click", function (event) {
      if (!event || event.defaultPrevented) return;
      var button = event.target && event.target.closest ? event.target.closest('button[command^="--copy"]') : null;
      if (!button) return;
      var targetId = button.getAttribute("commandfor");
      var target = targetId ? document.getElementById(targetId) : null;
      if (target) copyFromTarget(button, target);
    });
  }
})();
