(() => {
  "use strict";

  function repairGoldmarkMath(prose) {
    const candidates = prose.querySelectorAll("p, li");
    candidates.forEach((el) => {
      if (el.closest("pre") || el.closest("code")) return;
      const html = el.innerHTML;
      if (!html.includes("$$")) return;
      const fixed = html.replace(/\$\$([\s\S]+?)\$\$/g, (_, inner) => {
        const cleaned = inner
          .replace(/<em>([^<]*)<\/em>/g, "_$1_")
          .replace(/&rsquo;|&lsquo;|[\u2018\u2019]/g, "'");
        return `$$${cleaned}$$`;
      });
      if (fixed !== html) {
        el.innerHTML = fixed;
      }
    });
  }

  function runKaTeX() {
    const prose = document.querySelector("[data-prose-content]");
    if (!prose) return;
    if (typeof window.renderMathInElement !== "function") return;
    repairGoldmarkMath(prose);
    window.renderMathInElement(prose, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
      ],
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
      throwOnError: false,
    });
  }

  function initMath() {
    const waitAndRun = () => {
      if (typeof window.renderMathInElement === "function") {
        runKaTeX();
      } else {
        window.setTimeout(waitAndRun, 80);
      }
    };
    waitAndRun();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMath);
  } else {
    initMath();
  }
})();
