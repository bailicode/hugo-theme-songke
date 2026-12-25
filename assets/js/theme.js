(() => {
  "use strict";

  const STORAGE_KEY = "songke-theme";
  const THEME_COLORS = {
    light: "#F6F3EC",
    dark: "#171817",
  };

  function getActiveTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function syncThemeUI(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && THEME_COLORS[theme]) {
      meta.setAttribute("content", THEME_COLORS[theme]);
    }
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    buttons.forEach((btn) => {
      const isDark = theme === "dark";
      btn.setAttribute("aria-pressed", String(isDark));
      const label = isDark ? "切换至素笺日读" : "切换至松烟夜读";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
  }

  function setTheme(theme, persist) {
    const root = document.documentElement;
    root.classList.add("sk-theme-transitioning");
    root.dataset.theme = theme;
    syncThemeUI(theme);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch (_) {
        // Ignore storage errors in restricted contexts.
      }
    }
    window.clearTimeout(setTheme._timer);
    setTheme._timer = window.setTimeout(() => {
      root.classList.remove("sk-theme-transitioning");
    }, 280);
  }

  function initTheme() {
    const current = getActiveTheme();
    syncThemeUI(current);

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = getActiveTheme() === "dark" ? "light" : "dark";
        setTheme(next, true);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTheme);
  } else {
    initTheme();
  }
})();
