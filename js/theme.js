/**
 * Light / dark theme controller with safe localStorage persistence.
 * Defaults to dark mode unless the user explicitly switches to light mode.
 */
(function () {
  "use strict";

  function readSavedTheme(storageKey) {
    try {
      var value = window.localStorage.getItem(storageKey);
      return value === "light" || value === "dark" ? value : null;
    } catch (_error) {
      return null;
    }
  }

  function saveTheme(storageKey, theme) {
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch (_error) {
      // Ignore storage errors (e.g., private browsing restrictions).
    }
  }

  function applyTheme(theme, toggleButton, labels) {
    var root = document.documentElement;
    root.setAttribute("data-theme", theme);

    if (toggleButton && labels) {
      var isLight = theme === "light";
      toggleButton.setAttribute("aria-pressed", String(isLight));
      toggleButton.setAttribute(
        "aria-label",
        isLight ? labels.switchToDark : labels.switchToLight
      );
      toggleButton.setAttribute(
        "title",
        isLight ? labels.switchToDark : labels.switchToLight
      );
    }
  }

  function init(config) {
    var themeConfig = (config && config.theme) || {};
    var defaultMode = themeConfig.defaultMode === "light" ? "light" : "dark";
    var storageKey = themeConfig.storageKey || "portfolio-theme-v3";
    var labels = themeConfig.labels || {
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode"
    };

    var toggleButton = document.getElementById("theme-toggle");
    var initialTheme = readSavedTheme(storageKey) || defaultMode;

    applyTheme(initialTheme, toggleButton, labels);

    if (!toggleButton) return;

    toggleButton.addEventListener("click", function () {
      var current =
        document.documentElement.getAttribute("data-theme") || defaultMode;
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next, toggleButton, labels);
      saveTheme(storageKey, next);
    });
  }

  window.PortfolioTheme = { init: init };
})();
