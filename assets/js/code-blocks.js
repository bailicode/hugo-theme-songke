(() => {
  "use strict";

  const LANG_LABELS = {
    bash: "Bash",
    sh: "Shell",
    shell: "Shell",
    zsh: "Zsh",
    powershell: "PowerShell",
    ps1: "PowerShell",
    go: "Go",
    golang: "Go",
    yaml: "YAML",
    yml: "YAML",
    json: "JSON",
    toml: "TOML",
    ini: "INI",
    xml: "XML",
    html: "HTML",
    css: "CSS",
    scss: "SCSS",
    js: "JavaScript",
    javascript: "JavaScript",
    ts: "TypeScript",
    typescript: "TypeScript",
    jsx: "JSX",
    tsx: "TSX",
    vue: "Vue",
    py: "Python",
    python: "Python",
    rs: "Rust",
    rust: "Rust",
    sql: "SQL",
    dockerfile: "Dockerfile",
    docker: "Dockerfile",
    makefile: "Makefile",
    nginx: "Nginx",
    diff: "Diff",
    md: "Markdown",
    markdown: "Markdown",
    txt: "Text",
    text: "Text",
    plaintext: "Text",
    c: "C",
    cpp: "C++",
    java: "Java",
    php: "PHP",
    ruby: "Ruby",
    rb: "Ruby",
    lua: "Lua",
    promql: "PromQL",
    logql: "LogQL",
    http: "HTTP",
    graphql: "GraphQL",
    protobuf: "Protobuf",
    proto: "Protobuf",
  };

  const COPY_ICON =
    '<svg class="sk-icon-copy" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
  const CHECK_ICON =
    '<svg class="sk-icon-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

  function detectLanguage(codeEl) {
    if (!codeEl) return "Code";
    const dataLang = codeEl.getAttribute("data-lang");
    if (dataLang) {
      const key = dataLang.toLowerCase();
      return LANG_LABELS[key] || dataLang;
    }
    const cls = Array.from(codeEl.classList).find((c) => c.startsWith("language-"));
    if (cls) {
      const raw = cls.replace(/^language-/, "");
      const key = raw.toLowerCase();
      return LANG_LABELS[key] || raw;
    }
    return "Text";
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error("execCommand failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function enhanceNode(container, codeEl) {
    if (!container || container.closest(".sk-code-block") || container.closest(".sk-mermaid")) {
      return;
    }
    const wrapper = document.createElement("div");
    wrapper.className = "sk-code-block";

    const head = document.createElement("div");
    head.className = "sk-code-head";

    const langSpan = document.createElement("span");
    langSpan.className = "sk-code-lang";
    langSpan.textContent = detectLanguage(codeEl);

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "sk-code-copy";
    copyBtn.setAttribute("aria-label", "复制代码");
    copyBtn.innerHTML = `${COPY_ICON}${CHECK_ICON}<span class="sk-code-copy-label">复制</span>`;

    const labelEl = copyBtn.querySelector(".sk-code-copy-label");
    let resetTimer = null;

    copyBtn.addEventListener("click", () => {
      const text = codeEl ? codeEl.textContent : container.textContent;
      copyText(text || "")
        .then(() => {
          copyBtn.dataset.copied = "true";
          if (labelEl) labelEl.textContent = "已复制";
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            delete copyBtn.dataset.copied;
            if (labelEl) labelEl.textContent = "复制";
          }, 1800);
        })
        .catch(() => {
          if (labelEl) labelEl.textContent = "复制失败";
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            if (labelEl) labelEl.textContent = "复制";
          }, 1800);
        });
    });

    head.appendChild(langSpan);
    head.appendChild(copyBtn);

    container.parentNode.insertBefore(wrapper, container);
    wrapper.appendChild(head);
    wrapper.appendChild(container);
  }

  function initCodeBlocks() {
    const prose = document.querySelector("[data-prose-content]");
    if (!prose) return;

    prose.querySelectorAll(".highlight").forEach((hl) => {
      const codeEl = hl.querySelector("pre code") || hl.querySelector("code");
      enhanceNode(hl, codeEl);
    });

    prose.querySelectorAll("pre").forEach((pre) => {
      if (pre.closest(".highlight") || pre.closest(".sk-code-block") || pre.closest(".sk-mermaid")) {
        return;
      }
      const codeEl = pre.querySelector("code") || pre;
      enhanceNode(pre, codeEl);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCodeBlocks);
  } else {
    initCodeBlocks();
  }
})();
