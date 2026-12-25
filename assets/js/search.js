(() => {
  "use strict";

  const indexCache = new Map();

  function loadIndex(url) {
    if (!url) return Promise.resolve([]);
    if (indexCache.has(url)) return indexCache.get(url);
    const promise = fetch(url, { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => (Array.isArray(data) ? data : []))
      .catch((err) => {
        indexCache.delete(url);
        throw err;
      });
    indexCache.set(url, promise);
    return promise;
  }

  function tokenize(query) {
    return (query || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
  }

  function scoreItem(item, tokens, rawLower) {
    const title = (item.title || "").toLowerCase();
    const cats = Array.isArray(item.categories) ? item.categories.join(" ").toLowerCase() : "";
    const tags = Array.isArray(item.tags) ? item.tags.join(" ").toLowerCase() : "";
    const summary = (item.summary || "").toLowerCase();
    const year = (item.year || "").toLowerCase();
    const haystack = `${title} ${cats} ${tags} ${summary} ${year}`;

    for (let i = 0; i < tokens.length; i++) {
      if (!haystack.includes(tokens[i])) return 0;
    }

    let score = 0;
    if (rawLower && title.includes(rawLower)) score += 30;
    tokens.forEach((tok) => {
      if (title.includes(tok)) score += 12;
      if (cats.includes(tok)) score += 8;
      if (tags.includes(tok)) score += 6;
      if (year === tok) score += 5;
      if (summary.includes(tok)) score += 2;
    });
    return score;
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function appendHighlighted(parent, text, tokens) {
    if (!text) return;
    if (!tokens || tokens.length === 0) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    const pattern = tokens
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(escapeRegex)
      .join("|");
    if (!pattern) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    const re = new RegExp(`(${pattern})`, "gi");
    let lastIndex = 0;
    let match;
    while ((match = re.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const mark = document.createElement("mark");
      mark.className = "sk-mark";
      mark.textContent = match[0];
      parent.appendChild(mark);
      lastIndex = re.lastIndex;
      if (match[0].length === 0) re.lastIndex++;
    }
    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function searchItems(items, query, limit) {
    const rawLower = (query || "").trim().toLowerCase();
    const tokens = tokenize(rawLower);
    if (tokens.length === 0) return { matches: [], total: 0, tokens: [] };

    const scored = [];
    for (let i = 0; i < items.length; i++) {
      const s = scoreItem(items[i], tokens, rawLower);
      if (s > 0) scored.push({ item: items[i], score: s });
    }
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (b.item.date || "").localeCompare(a.item.date || "");
    });
    const max = limit || 30;
    return {
      matches: scored.slice(0, max).map((s) => s.item),
      total: scored.length,
      tokens,
    };
  }

  function renderResultRow(item, tokens, isActive) {
    const li = document.createElement("li");
    li.className = isActive ? "sk-search-item is-active" : "sk-search-item";
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", String(isActive));

    const link = document.createElement("a");
    link.className = "sk-search-item-link";
    link.href = item.permalink;

    const title = document.createElement("span");
    title.className = "sk-search-item-title";
    appendHighlighted(title, item.title || "", tokens);
    link.appendChild(title);

    if (item.summary) {
      const summary = document.createElement("p");
      summary.className = "sk-search-item-summary";
      appendHighlighted(summary, item.summary, tokens);
      link.appendChild(summary);
    }

    const meta = document.createElement("div");
    meta.className = "sk-search-item-meta";
    if (item.date) {
      const dateSpan = document.createElement("span");
      dateSpan.className = "sk-tabular";
      dateSpan.textContent = item.date.replace(/-/g, "·");
      meta.appendChild(dateSpan);
    }
    const cats = Array.isArray(item.categories) ? item.categories.filter(Boolean) : [];
    if (cats.length > 0) {
      if (meta.childNodes.length > 0) {
        const sep = document.createElement("span");
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "·";
        meta.appendChild(sep);
      }
      const catSpan = document.createElement("span");
      appendHighlighted(catSpan, cats.slice(0, 2).join(" / "), tokens);
      meta.appendChild(catSpan);
    }
    if (meta.childNodes.length > 0) {
      link.appendChild(meta);
    }

    li.appendChild(link);
    return li;
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
  }

  function initSearchModal() {
    const modal = document.querySelector("[data-search-modal]");
    if (!modal) return;

    const indexUrl = modal.dataset.indexUrl;
    const input = modal.querySelector("[data-search-input]");
    const clearBtn = modal.querySelector("[data-search-clear]");
    const closeBtn = modal.querySelector("[data-search-close]");
    const emptyBox = modal.querySelector("[data-search-empty]");
    const resultsList = modal.querySelector("[data-search-results]");
    const countEl = modal.querySelector("[data-search-count]");
    const triggers = Array.from(document.querySelectorAll("[data-search-trigger]"));

    let lastFocused = null;
    let activeIndex = -1;
    let currentRows = [];

    function setActive(index) {
      if (currentRows.length === 0) {
        activeIndex = -1;
        return;
      }
      const clamped = (index + currentRows.length) % currentRows.length;
      if (activeIndex >= 0 && currentRows[activeIndex]) {
        currentRows[activeIndex].classList.remove("is-active");
        currentRows[activeIndex].setAttribute("aria-selected", "false");
      }
      activeIndex = clamped;
      const target = currentRows[activeIndex];
      target.classList.add("is-active");
      target.setAttribute("aria-selected", "true");
      target.scrollIntoView({ block: "nearest" });
    }

    function runQuery(query) {
      const trimmed = (query || "").trim();
      if (clearBtn) clearBtn.hidden = trimmed.length === 0;

      if (!trimmed) {
        if (emptyBox) emptyBox.hidden = false;
        if (resultsList) {
          resultsList.hidden = true;
          resultsList.replaceChildren();
        }
        currentRows = [];
        activeIndex = -1;
        if (countEl) countEl.textContent = "输入关键词瞬时检索";
        return;
      }

      loadIndex(indexUrl)
        .then((items) => {
          if ((input.value || "").trim() !== trimmed) return;
          const { matches, total, tokens } = searchItems(items, trimmed, 30);
          if (emptyBox) emptyBox.hidden = true;
          if (!resultsList) return;
          resultsList.hidden = false;

          if (matches.length === 0) {
            const empty = document.createElement("li");
            empty.className = "sk-search-no-result";
            empty.textContent = `未找到与「${trimmed}」相关的文录`;
            resultsList.replaceChildren(empty);
            currentRows = [];
            activeIndex = -1;
            if (countEl) countEl.textContent = "0 篇匹配";
            return;
          }

          const frag = document.createDocumentFragment();
          currentRows = matches.map((item, idx) => {
            const row = renderResultRow(item, tokens, idx === 0);
            frag.appendChild(row);
            return row;
          });
          resultsList.replaceChildren(frag);
          activeIndex = 0;
          if (countEl) {
            countEl.textContent =
              total > matches.length ? `显示前 ${matches.length} / 共 ${total} 篇` : `共 ${total} 篇匹配`;
          }
        })
        .catch(() => {
          if (countEl) countEl.textContent = "索引加载失败，请稍后重试";
        });
    }

    function open(trigger) {
      lastFocused = trigger || document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      loadIndex(indexUrl).catch(() => {});
      if (input) {
        input.focus();
        runQuery(input.value);
      }
    }

    function close() {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open(btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (clearBtn && input) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        runQuery("");
        input.focus();
      });
    }

    modal.addEventListener("click", (event) => {
      if (event.target === modal) close();
    });

    modal.querySelectorAll("[data-search-quick]").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!input) return;
        input.value = chip.dataset.searchQuick || "";
        runQuery(input.value);
        input.focus();
      });
    });

    if (input) {
      input.addEventListener("input", () => runQuery(input.value));
      input.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setActive(activeIndex + 1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          setActive(activeIndex - 1);
        } else if (event.key === "Enter" && activeIndex >= 0 && currentRows[activeIndex]) {
          const link = currentRows[activeIndex].querySelector("a");
          if (link) {
            event.preventDefault();
            window.location.href = link.href;
          }
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (modal.hidden) open(document.activeElement);
        else close();
        return;
      }
      if (event.key === "/" && modal.hidden && !isEditableTarget(event.target)) {
        event.preventDefault();
        open(document.activeElement);
        return;
      }
      if (event.key === "Escape" && !modal.hidden) {
        event.preventDefault();
        close();
      }
    });
  }

  function initInlineSearch() {
    const container = document.querySelector("[data-search-inline]");
    if (!container) return;

    const indexUrl = container.dataset.indexUrl;
    const input = container.querySelector("[data-search-inline-input]");
    const countEl = container.querySelector("[data-search-inline-count]");
    const resultsList = container.querySelector("[data-search-inline-results]");
    if (!input || !resultsList) return;

    function runInline(query) {
      const trimmed = (query || "").trim();
      if (!trimmed) {
        resultsList.replaceChildren();
        if (countEl) countEl.textContent = "输入关键词检索全部文录（亦可随时按 ⌘K / Ctrl+K 呼出弹层）";
        return;
      }
      loadIndex(indexUrl)
        .then((items) => {
          const { matches, total, tokens } = searchItems(items, trimmed, 60);
          if (matches.length === 0) {
            const empty = document.createElement("li");
            empty.className = "sk-search-no-result";
            empty.textContent = `未找到与「${trimmed}」相关的文录`;
            resultsList.replaceChildren(empty);
            if (countEl) countEl.textContent = "0 篇匹配";
            return;
          }
          const frag = document.createDocumentFragment();
          matches.forEach((item) => frag.appendChild(renderResultRow(item, tokens, false)));
          resultsList.replaceChildren(frag);
          if (countEl) {
            countEl.textContent =
              total > matches.length ? `显示前 ${matches.length} / 共 ${total} 篇` : `共 ${total} 篇匹配`;
          }
        })
        .catch(() => {
          if (countEl) countEl.textContent = "索引加载失败，请稍后重试";
        });
    }

    input.addEventListener("input", () => runInline(input.value));
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q");
    if (initialQ) {
      input.value = initialQ;
    }
    runInline(input.value);
  }

  function initTagFilter() {
    const input = document.querySelector("[data-tag-filter]");
    if (!input) return;

    const items = Array.from(document.querySelectorAll("[data-tag-item]"));
    const countEl = document.querySelector("[data-tag-filter-count]");
    const total = items.length;

    function update() {
      const q = (input.value || "").trim().toLowerCase();
      let visible = 0;
      items.forEach((el) => {
        const name = (el.dataset.tagName || "").toLowerCase();
        const show = !q || name.includes(q);
        el.hidden = !show;
        if (show) visible += 1;
      });
      if (countEl) {
        countEl.textContent = q ? `匹配 ${visible} / 共 ${total} 项` : `共 ${total} 项`;
      }
    }

    input.addEventListener("input", update);
  }

  function init() {
    initSearchModal();
    initInlineSearch();
    initTagFilter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
