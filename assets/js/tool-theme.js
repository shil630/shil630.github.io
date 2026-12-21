(function () {
  "use strict";

  var SCHEME_KEY = "color-scheme";
  var schemeMeta = document.querySelector('meta[name="color-scheme"]');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function isDarkSchemeActive() {
    return schemeMeta && schemeMeta.getAttribute("content") === "dark";
  }

  function applyScheme(scheme) {
    var next = scheme === "dark" ? "dark" : "light";
    if (schemeMeta) schemeMeta.setAttribute("content", next);
    if (themeColorMeta) themeColorMeta.setAttribute("content", next === "light" ? "#F5F1EA" : "#1E1D1B");
  }

  function toggleTheme() {
    var next = isDarkSchemeActive() ? "light" : "dark";
    try { localStorage.setItem(SCHEME_KEY, next); } catch (e) {}
    applyScheme(next);
  }

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", toggleTheme);
  });

  window.addEventListener("storage", function (e) {
    if (e.storageArea && e.storageArea !== localStorage) return;
    if (e.key === SCHEME_KEY || e.key === null) {
      applyScheme(e.newValue);
    }
  });
})();
