/* ===========================================================
   Interface language toggle (中 / EN) + post language filter
   =========================================================== */
(function () {
  "use strict";

  var LANG_KEY = "site-lang";
  var FILTER_KEY = "post-filter";
  var onLangChangeHooks = [];

  // A blocked storage API must not prevent theme controls from initializing.
  function readPreference(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }

  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* ---------- Interface language (nav labels, about page, bilingual articles) ---------- */
  var postArticle = document.querySelector("article.post[data-alt-url-zh], article.post[data-alt-url-en]");
  var postPageLang = postArticle ? (postArticle.getAttribute("lang") === "en" ? "en" : "zh") : null;
  var storedLang = readPreference(LANG_KEY, "");
  var uiLang = postPageLang || (storedLang === "en" ? "en" : "zh");
  if (postPageLang === "en" && !storedLang) {
    savePreference(LANG_KEY, "en");
  }

  function applyLang(lang) {
    // Text nodes with data-zh / data-en
    document.querySelectorAll("[data-zh][data-en]").forEach(function (el) {
      var val = el.getAttribute(lang === "en" ? "data-en" : "data-zh");
      if (val !== null) el.textContent = val;
      el.lang = lang;
    });
    document.querySelectorAll("[data-placeholder-zh][data-placeholder-en]").forEach(function (el) {
      var ph = el.getAttribute(lang === "en" ? "data-placeholder-en" : "data-placeholder-zh");
      if (ph !== null) el.setAttribute("placeholder", ph);
    });
    document.querySelectorAll("[data-aria-label-zh][data-aria-label-en]").forEach(function (el) {
      var aria = el.getAttribute(lang === "en" ? "data-aria-label-en" : "data-aria-label-zh");
      if (aria !== null) el.setAttribute("aria-label", aria);
      // A translated navigation label can still wrap original article titles.
      if (el.matches && el.matches("button, input, dialog, .site-nav")) el.lang = lang;
    });
    // Paired bilingual links (article cards on Home, Archive, and Topics)
    document.querySelectorAll("a[data-href-zh][data-href-en]").forEach(function (el) {
      var href = el.getAttribute(lang === "en" ? "data-href-en" : "data-href-zh");
      if (href) el.setAttribute("href", href);
    });
    // Whole blocks: .lang-zh / .lang-en
    document.querySelectorAll(".lang-zh").forEach(function (el) {
      el.lang = "zh";
      el.hidden = lang !== "zh";
    });
    document.querySelectorAll(".lang-en").forEach(function (el) {
      el.lang = "en";
      el.hidden = lang !== "en";
    });
    document.documentElement.setAttribute("data-ui-lang", lang);
  }

  function toggleLang() {
    var nextLang = uiLang === "zh" ? "en" : "zh";
    savePreference(LANG_KEY, nextLang);
    if (postArticle) {
      var altUrl = postArticle.getAttribute("data-alt-url-" + nextLang);
      if (altUrl && altUrl !== window.location.pathname) {
        window.location.href = altUrl;
        return;
      }
    }
    uiLang = nextLang;
    applyLang(uiLang);
    onLangChangeHooks.forEach(function (fn) { fn(uiLang); });
  }

  var toggle = document.getElementById("lang-toggle");
  if (toggle) {
    toggle.addEventListener("click", toggleLang);
  }
  applyLang(uiLang);

  /* ---------- Color scheme toggle (light paper unless explicitly set to dark) ---------- */
  var SCHEME_KEY = "color-scheme";
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  var themeToggle = document.getElementById("theme-toggle");

  function isDarkSchemeActive() {
    return schemeMeta && schemeMeta.getAttribute("content") === "dark";
  }

  function applySchemeMeta(val) {
    var scheme = val === "dark" ? "dark" : "light";
    if (schemeMeta) schemeMeta.setAttribute("content", scheme);
    if (themeColorMeta) themeColorMeta.setAttribute("content", scheme === "light" ? "#F5F1EA" : "#1E1D1B");
  }

  var onThemeChangeHooks = [];

  function toggleTheme() {
    var target = isDarkSchemeActive() ? "light" : "dark";
    savePreference(SCHEME_KEY, target);
    applySchemeMeta(target);
    onThemeChangeHooks.forEach(function (fn) { fn(); });
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  window.addEventListener("storage", function (e) {
    if (e.storageArea && e.storageArea !== localStorage) return;
    if (e.key === SCHEME_KEY || e.key === null) {
      applySchemeMeta(e.newValue);
      onThemeChangeHooks.forEach(function (fn) { fn(); });
    }
  });

  /* ---------- Post language & series filter (home + archive) ---------- */
  var chips = document.querySelectorAll(".filter-chip");
  var seriesChips = document.querySelectorAll(".archive-series-chip");
  var items = document.querySelectorAll(".post-item, .archive-item");
  var emptyHint = document.querySelector(".empty-hint");
  var currentLangFilter = chips.length ? readPreference(FILTER_KEY, "all") : "all";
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
      var unit = group.querySelector("[data-year-unit]");
      if (unit) {
        var englishUnit = count === 1 ? "article" : "articles";
        unit.setAttribute("data-en", englishUnit);
        if (uiLang === "en") unit.textContent = englishUnit;
      }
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
        savePreference(FILTER_KEY, currentLangFilter);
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

  /* ---------- Work enquiries until individual case studies are available ---------- */
  var workDialog = document.getElementById("work-dialog");
  var workTitle = document.getElementById("work-dialog-title");
  var workMail = workDialog && workDialog.querySelector("a.work-contact-btn");
  var mailto = workMail && workMail.getAttribute("href");
  if (workTitle && mailto && wireTopLayerDialog(workDialog, document.getElementById("work-dialog-close"))) {
    var workCopy = workDialog.querySelector(".copy-email-btn");
    workDialog.addEventListener("close", function () {
      if (!workDialog.open) resetCopyState(workCopy);
    });
    document.querySelectorAll(".work-request").forEach(function (btn) {
      if (!btn.getAttribute("data-title-zh") && !btn.getAttribute("data-title-en")) return;
      btn.hidden = false;
      btn.addEventListener("click", function () {
        var title = btn.getAttribute("data-title-" + uiLang) || btn.getAttribute("data-title-zh") || btn.getAttribute("data-title-en");
        var subject = (uiLang === "en" ? "Project Details: " : "想了解作品详情：") + title;
        resetCopyState(workCopy);
        workTitle.textContent = title;
        workTitle.lang = uiLang;
        workMail.href = mailto + "?subject=" + encodeURIComponent(subject);
        // Only reserve a gutter if locking scroll would remove an existing one.
        workDialog.toggleAttribute("data-gutter", window.innerWidth > document.documentElement.clientWidth);
        workDialog.showModal();
      });
    });
  }

  /* ---------- Native <dialog> Lightbox (article diagrams) ---------- */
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

    document.querySelectorAll(".prose img").forEach(function (img) {
      if (img.classList.contains("about-avatar") || img.classList.contains("decision-figure") || img.closest("a")) return;
      img.classList.add("is-zoomable");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      var handleOpen = function () {
        openLightbox({
          src: img.currentSrc || img.src,
          alt: img.alt || "",
          title: img.title || img.alt || (uiLang === "en" ? "Image Preview" : "大图预览"),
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
      return uiLang === "en" ? "Scrollable data table" : "可横向滚动查看的表格";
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
      var lang = uiLang;
      var darkNow = isDarkSchemeActive();
      var groups = [
        {
          id: "actions",
          label: lang === "en" ? "Actions" : "快捷操作",
          items: [
            {
              title: lang === "en"
                ? (darkNow ? "Switch to Light Mode" : "Switch to Dark Mode")
                : (darkNow ? "切换到浅色模式" : "切换到深色模式"),
              sub: lang === "en" ? "" : "立即切换全站浅色 / 深色视觉模式",
              meta: lang === "en" ? "Theme" : "主题",
              keywords: "theme dark light mode 主题 浅色 深色 暗色 纸墨 暖炭",
              run: function () { toggleTheme(); }
            },
            {
              title: lang === "en" ? "Switch to Chinese" : "Switch to English",
              sub: lang === "en" ? "" : "将全站导航与界面文案切换为英文",
              meta: "中 / EN",
              keywords: "language lang zh en chinese english 中文 英文 语言 切换",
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
            var useEn = lang === "en" && p.url_en && p.title_en;
            return {
              title: useEn ? p.title_en : (p.title || ""),
              lang: useEn ? "en" : p.lang,
              sub: useEn ? (p.sub_en || "") : (p.sub || ""),
              meta: lang === "en" && !useEn ? ["中文", p.date].filter(Boolean).join(" · ") : (p.date || ""),
              url: useEn ? p.url_en : p.url,
              keywords: [
                p.title, p.sub, p.title_en, p.sub_en,
                p.series, p.series_en, p.date,
                Array.isArray(p.tags) ? p.tags.join(" ") : "",
                Array.isArray(p.tags_en) ? p.tags_en.join(" ") : ""
              ].join(" ")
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
              meta: lang === "en" ? "" : (pg.url === "/feed.xml" ? "RSS" : "页面"),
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
          if (item.lang) el.lang = item.lang;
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
        if (workDialog && workDialog.open) return;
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
  var copyRequests = new WeakMap();
  var lastCopyMessage = "";

  function legacyCopy(text, button) {
    if (!document.body || typeof document.execCommand !== "function") return false;
    var previousFocus = document.activeElement;
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
    // Pointer activation may leave focus on body, which is inert outside a modal.
    var modal = button.closest("dialog[open]");
    if (modal && !modal.contains(previousFocus)) previousFocus = button;
    (modal || document.body).appendChild(field);
    try {
      field.select();
      if (field.setSelectionRange) field.setSelectionRange(0, text.length);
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

  function resetCopyState(button) {
    if (!button) return;
    var request = copyRequests.get(button);
    if (request) clearTimeout(request.timer);
    copyRequests.delete(button);
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    if (button.nextElementSibling) button.nextElementSibling.textContent = "";
  }

  function reportCopyState(button, request, ok) {
    var tip = button.nextElementSibling;
    var lang = uiLang;
    var message = ok
      ? (lang === "en" ? "Copied" : "已复制")
      : (lang === "en" ? "Copy failed" : "复制失败");
    if (message === lastCopyMessage) {
      message += "\u00A0";
    }
    lastCopyMessage = message;

    void button.offsetWidth;
    button.setAttribute(ok ? "data-copied" : "data-failed", "");

    if (tip) {
      if (typeof window.requestAnimationFrame === "function") {
        window.requestAnimationFrame(function () {
          if (copyRequests.get(button) === request) tip.textContent = message;
        });
      } else {
        tip.textContent = message;
      }
    }

    request.timer = setTimeout(function () {
      resetCopyState(button);
    }, 2200);
  }

  function copyFromTarget(button, target) {
    if (!button || !target) return;
    var raw = target.matches && target.matches("input, textarea")
      ? target.value
      : (typeof target.innerText === "string" ? target.innerText : target.textContent);
    var text = (raw || "").trim();
    if (!text) return;

    resetCopyState(button);
    var request = {};
    copyRequests.set(button, request);
    var dialog = button.closest("dialog");
    function finish(copied) {
      // A late clipboard response must not change a reopened dialog or steal focus.
      if (copyRequests.get(button) !== request || (dialog && !dialog.open)) return;
      reportCopyState(button, request, copied || legacyCopy(text, button));
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        Promise.resolve(navigator.clipboard.writeText(text)).then(
          function () { finish(true); },
          function () { finish(false); }
        );
        return;
      } catch (e) { /* Synchronous denial: fall through to legacy copy. */ }
    }
    finish(false);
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
