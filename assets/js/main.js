(() => {
  "use strict";

  const root = document.documentElement;
  root.dataset.songkeReady = "true";

  function initMobileDrawer() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const drawer = document.querySelector("[data-mobile-drawer]");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    }

    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (drawer.hidden) return;
      if (!drawer.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });
  }

  function initBackToTop() {
    const backTopBtn = document.querySelector("[data-back-top]");
    if (!backTopBtn) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;

    function updateVisibility() {
      ticking = false;
      const docY = window.scrollY || window.pageYOffset || 0;
      backTopBtn.hidden = docY < 360;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateVisibility);
      }
    }

    backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateVisibility();
  }

  function init() {
    initMobileDrawer();
    initBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
