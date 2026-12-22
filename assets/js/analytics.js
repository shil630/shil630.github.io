/* ===========================================================
   GA4 interaction events
   =========================================================== */
(function () {
  "use strict";

  var ENTRY_SOURCE_KEY = "positive-ev-entry-source";
  var script = document.currentScript;
  var measurementId = script && script.getAttribute("data-measurement-id");
  var toolId = script && script.getAttribute("data-tool-id");

  // Use the Google tag already loaded by GTM, just like tool-analytics.js.
  function command() { window.dataLayer.push(arguments); }

  function track(eventName, params) {
    if (!measurementId) return;
    try {
      window.dataLayer = window.dataLayer || [];
      command("event", eventName, Object.assign({}, params, {
        send_to: measurementId,
        page_location: window.location.origin + window.location.pathname,
        page_referrer: ""
      }));
    } catch (_error) {
      // A blocked tag must not interrupt navigation or form submission.
    }
  }

  function pathSlug() {
    var parts = window.location.pathname.split("/").filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "home";
  }

  function contentSlug(element) {
    var owner = element && element.closest("[data-content-slug]");
    return (owner && owner.getAttribute("data-content-slug")) ||
      document.body.getAttribute("data-content-slug") ||
      toolId || pathSlug();
  }

  function readSessionSource() {
    try {
      return window.sessionStorage.getItem(ENTRY_SOURCE_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeSessionSource(source) {
    try {
      window.sessionStorage.setItem(ENTRY_SOURCE_KEY, source);
    } catch (error) {
      // Storage can be unavailable in privacy modes; tracking should still work.
    }
  }

  function entrySource() {
    var utmSource = new URLSearchParams(window.location.search).get("utm_source");
    if (utmSource) {
      storeSessionSource(utmSource);
      return utmSource;
    }

    var storedSource = readSessionSource();
    if (storedSource) return storedSource;

    var source = "direct";
    if (document.referrer) {
      try {
        var referrer = new URL(document.referrer);
        source = referrer.origin === window.location.origin
          ? "internal"
          : referrer.hostname.replace(/^www\./, "");
      } catch (error) {
        source = "referral";
      }
    }

    storeSessionSource(source);
    return source;
  }

  // Capture the first-touch source even when a visitor enters through an article
  // and reaches a tool later without UTM parameters on the internal link.
  if (!toolId) entrySource();

  document.querySelectorAll("[data-track-cta]").forEach(function (cta) {
    var eventType = cta.tagName === "FORM" ? "submit" : "click";
    cta.addEventListener(eventType, function () {
      window.siteAnalytics.track("cta_click", {
        placement: cta.getAttribute("data-placement") || "unknown",
        cta_type: cta.getAttribute("data-cta-type") || "unknown",
        content_slug: contentSlug(cta)
      });
    });
  });


  window.siteAnalytics = {
    track: track,
    contentSlug: contentSlug,
    entrySource: entrySource
  };

  document.querySelectorAll("[data-work-open]").forEach(function (link) {
    link.addEventListener("click", function () {
      window.siteAnalytics.track("work_case_open", { content_slug: link.getAttribute("data-work-open") });
    });
  });
  document.querySelectorAll("[data-work-next]").forEach(function (link) {
    link.addEventListener("click", function () {
      window.siteAnalytics.track("work_next_click", {
        content_slug: contentSlug(link), next_slug: link.getAttribute("data-work-next")
      });
    });
  });

  // A visible case footer is a depth signal, not proof of reading.
  if (!window.IntersectionObserver) return;
  document.querySelectorAll(".work-case .case-end").forEach(function (footer) {
    var visible = false;
    function reportEnd() {
      if (!visible || document.hidden) return;
      observer.disconnect();
      document.removeEventListener("visibilitychange", reportEnd);
      window.siteAnalytics.track("work_case_complete", { content_slug: contentSlug(footer) });
    }
    var observer = new window.IntersectionObserver(function (entries) {
      var entry = entries[entries.length - 1];
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      reportEnd();
    }, { threshold: 0.5 });
    document.addEventListener("visibilitychange", reportEnd);
    observer.observe(footer);
  });
})();
