(() => {
  "use strict";

  function wrapTables(prose) {
    if (!prose) return;
    prose.querySelectorAll("table").forEach((table) => {
      if (table.parentElement && table.parentElement.classList.contains("sk-table-wrap")) {
        return;
      }
      const wrapper = document.createElement("div");
      wrapper.className = "sk-table-wrap";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  function resolveHeadingByHash(hash) {
    if (!hash || hash.length < 2) return null;
    const rawId = hash.slice(1);
    let decodedId = rawId;
    try {
      decodedId = decodeURIComponent(rawId);
    } catch (_) {
      // Keep rawId if URI sequence is malformed.
    }
    return document.getElementById(decodedId) || document.getElementById(rawId);
  }

  function initArticle() {
    const article = document.querySelector("[data-article-body]");
    if (!article) return;

    const prose = article.querySelector("[data-prose-content]");
    wrapTables(prose);

    const progressFill = document.querySelector("[data-reading-progress-fill]");
    const percentEl = document.querySelector("[data-toc-percent]");
    const currentEl = document.querySelector("[data-toc-current]");
    const backTopBtn = document.querySelector("[data-back-top]");
    const mobileToggle = document.querySelector("[data-toc-mobile-toggle]");
    const mobilePanel = document.querySelector("[data-toc-mobile-panel]");
    const navs = Array.from(document.querySelectorAll("[data-toc-nav]"));

    const tocEntries = [];
    const seenIds = new Set();
    const linksById = new Map();

    navs.forEach((nav) => {
      nav.querySelectorAll('a[href^="#"]').forEach((link) => {
        const label = (link.textContent || "").trim();
        if (!label) return;
        const href = link.getAttribute("href");
        const heading = resolveHeadingByHash(href);
        if (!heading || !heading.id) return;
        const id = heading.id;
        if (!linksById.has(id)) {
          linksById.set(id, []);
        }
        linksById.get(id).push(link);
        if (!seenIds.has(id)) {
          seenIds.add(id);
          tocEntries.push({ id, el: heading, label });
        }
      });
    });

    tocEntries.sort((a, b) => {
      const pos = a.el.compareDocumentPosition(b.el);
      if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });

    function setMobileOpen(open) {
      if (!mobileToggle || !mobilePanel) return;
      mobilePanel.hidden = !open;
      mobileToggle.setAttribute("aria-expanded", String(open));
    }

    if (mobileToggle && mobilePanel) {
      mobileToggle.addEventListener("click", () => {
        setMobileOpen(mobilePanel.hidden);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !mobilePanel.hidden) {
          setMobileOpen(false);
          mobileToggle.focus();
        }
      });
      mobilePanel.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", () => setMobileOpen(false));
      });
    }

    if (backTopBtn) {
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      backTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
      });
    }

    let activeId = null;
    let ticking = false;

    function updateActiveLinks(nextId, label) {
      if (nextId === activeId) return;
      if (activeId && linksById.has(activeId)) {
        linksById.get(activeId).forEach((link) => {
          link.classList.remove("is-active");
          link.removeAttribute("aria-current");
        });
      }
      activeId = nextId;
      if (activeId && linksById.has(activeId)) {
        const activeLinks = linksById.get(activeId);
        activeLinks.forEach((link) => {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "location");
        });
        const desktopLink = activeLinks.find((l) => !l.closest(".sk-toc-mobile-panel"));
        if (desktopLink) {
          const container = desktopLink.closest(".sk-toc-nav");
          if (container && container.scrollHeight > container.clientHeight) {
            const top = desktopLink.offsetTop;
            const bottom = top + desktopLink.offsetHeight;
            if (top < container.scrollTop + 12) {
              container.scrollTop = Math.max(0, top - 16);
            } else if (bottom > container.scrollTop + container.clientHeight - 12) {
              container.scrollTop = bottom - container.clientHeight + 16;
            }
          }
        }
      }
      if (currentEl) {
        currentEl.textContent = label || "";
      }
    }

    function updateScrollState() {
      ticking = false;
      const rect = article.getBoundingClientRect();
      const docY = window.scrollY || window.pageYOffset || 0;
      const articleTop = rect.top + docY;
      const articleHeight = article.offsetHeight;
      const vh = window.innerHeight || document.documentElement.clientHeight || 1;
      const denom = Math.max(1, articleHeight - vh * 0.5);
      let progress = (docY + vh * 0.3 - articleTop) / denom;
      if (docY + vh >= document.documentElement.scrollHeight - 24) {
        progress = 1;
      }
      progress = Math.min(1, Math.max(0, progress));

      if (progressFill) {
        progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (percentEl) {
        percentEl.textContent = `${Math.round(progress * 100)}%`;
      }
      if (backTopBtn) {
        backTopBtn.hidden = docY < 480;
      }

      if (tocEntries.length > 0) {
        const threshold = 116;
        let current = tocEntries[0];
        for (let i = 0; i < tocEntries.length; i++) {
          if (tocEntries[i].el.getBoundingClientRect().top <= threshold) {
            current = tocEntries[i];
          } else {
            break;
          }
        }
        updateActiveLinks(current.id, current.label);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollState);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScrollState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initArticle);
  } else {
    initArticle();
  }
})();
