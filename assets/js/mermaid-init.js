(() => {
  "use strict";

  function getThemeConfig(isDark) {
    if (isDark) {
      return {
        theme: "base",
        themeVariables: {
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif",
          background: "#1E201E",
          primaryColor: "#252A29",
          primaryTextColor: "#E8E3D9",
          primaryBorderColor: "#7BB0B2",
          secondaryColor: "#252825",
          secondaryTextColor: "#C4BEB3",
          secondaryBorderColor: "#3F423E",
          tertiaryColor: "#1E201E",
          tertiaryTextColor: "#E8E3D9",
          lineColor: "#7BB0B2",
          textColor: "#E8E3D9",
          mainBkg: "#252A29",
          nodeBorder: "#7BB0B2",
          clusterBkg: "#1B1D1B",
          clusterBorder: "#3F423E",
          edgeLabelBackground: "#1E201E",
        },
      };
    }
    return {
      theme: "base",
      themeVariables: {
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif",
        background: "#FCFBF8",
        primaryColor: "#F2EDE3",
        primaryTextColor: "#1C1B18",
        primaryBorderColor: "#3D6E70",
        secondaryColor: "#EFEAE0",
        secondaryTextColor: "#3F3C36",
        secondaryBorderColor: "#C9C0B0",
        tertiaryColor: "#FCFBF8",
        tertiaryTextColor: "#1C1B18",
        lineColor: "#3D6E70",
        textColor: "#1C1B18",
        mainBkg: "#F2EDE3",
        nodeBorder: "#3D6E70",
        clusterBkg: "#F6F3EC",
        clusterBorder: "#C9C0B0",
        edgeLabelBackground: "#FCFBF8",
      },
    };
  }

  let renderSeq = 0;

  function renderAll(blocks) {
    if (typeof window.mermaid === "undefined") return;
    const isDark = document.documentElement.dataset.theme === "dark";
    const cfg = getThemeConfig(isDark);
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme: cfg.theme,
      themeVariables: cfg.themeVariables,
      flowchart: { curve: "basis", htmlLabels: true },
    });

    blocks.forEach((block) => {
      const src = block.dataset.mermaidSrc;
      if (!src) return;
      renderSeq += 1;
      const id = `sk-mmd-${renderSeq}`;
      window.mermaid
        .render(id, src)
        .then((res) => {
          if (res && res.svg) {
            block.innerHTML = res.svg;
          }
        })
        .catch(() => {
          const pre = document.createElement("pre");
          pre.className = "sk-mermaid-src";
          pre.textContent = src;
          block.replaceChildren(pre);
        });
    });
  }

  function initMermaid() {
    const blocks = Array.from(document.querySelectorAll("[data-mermaid]"));
    if (blocks.length === 0) return;

    blocks.forEach((block) => {
      const srcEl = block.querySelector(".sk-mermaid-src");
      if (srcEl && !block.dataset.mermaidSrc) {
        block.dataset.mermaidSrc = srcEl.textContent || "";
      }
    });

    const waitAndRender = () => {
      if (typeof window.mermaid !== "undefined") {
        renderAll(blocks);
      } else {
        window.setTimeout(waitAndRender, 80);
      }
    };
    waitAndRender();

    let lastTheme = document.documentElement.dataset.theme;
    const observer = new MutationObserver(() => {
      const currentTheme = document.documentElement.dataset.theme;
      if (currentTheme !== lastTheme) {
        lastTheme = currentTheme;
        renderAll(blocks);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMermaid);
  } else {
    initMermaid();
  }
})();
