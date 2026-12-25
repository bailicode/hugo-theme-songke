(() => {
  "use strict";

  function formatDotDate(isoDate) {
    if (!isoDate || typeof isoDate !== "string") return "";
    return isoDate.replace(/-/g, "·");
  }

  function buildCoverNode(src, title) {
    const link = document.createElement("a");
    link.className = "sk-cover-link sk-cat-thumb";
    link.href = "#";
    const frame = document.createElement("div");
    frame.className = "sk-cover-frame sk-cover-frame--sm";
    const mat = document.createElement("div");
    mat.className = "sk-cover-mat";
    const img = document.createElement("img");
    img.src = src;
    img.alt = title;
    img.loading = "lazy";
    mat.appendChild(img);
    frame.appendChild(mat);
    link.appendChild(frame);
    return link;
  }

  function buildCatalogueRow(item) {
    const li = document.createElement("li");
    li.className = item.cover
      ? "sk-catalogue-item sk-catalogue-item--has-cover"
      : "sk-catalogue-item";

    const time = document.createElement("time");
    time.className = "sk-cat-date sk-tabular";
    time.setAttribute("datetime", item.date || "");
    time.textContent = formatDotDate(item.date);
    li.appendChild(time);

    const body = document.createElement("div");
    body.className = "sk-cat-body";

    const heading = document.createElement("h2");
    heading.className = "sk-cat-title";
    const titleLink = document.createElement("a");
    titleLink.href = item.permalink;
    titleLink.textContent = item.title;
    heading.appendChild(titleLink);
    body.appendChild(heading);

    if (item.summary) {
      const excerpt = document.createElement("p");
      excerpt.className = "sk-cat-excerpt";
      excerpt.textContent = item.summary;
      body.appendChild(excerpt);
    }

    const meta = document.createElement("div");
    meta.className = "sk-cat-meta";

    const cats = Array.isArray(item.categories) ? item.categories.filter(Boolean) : [];
    if (cats.length > 0) {
      const catSpan = document.createElement("span");
      catSpan.className = "sk-cat-cat";
      catSpan.textContent = cats.slice(0, 2).join(" / ");
      meta.appendChild(catSpan);
    }

    if (item.readingTime && Number(item.readingTime) > 0) {
      if (meta.childNodes.length > 0) {
        const sep = document.createElement("span");
        sep.className = "sk-meta-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "·";
        meta.appendChild(sep);
      }
      const rt = document.createElement("span");
      rt.className = "sk-tabular";
      rt.textContent = `约 ${item.readingTime} 分钟`;
      meta.appendChild(rt);
    }

    if (meta.childNodes.length > 0) {
      body.appendChild(meta);
    }

    li.appendChild(body);

    if (item.cover) {
      const coverLink = buildCoverNode(item.cover, item.title);
      coverLink.href = item.permalink;
      li.appendChild(coverLink);
    }

    return li;
  }

  function initHomeFilter() {
    const bar = document.querySelector("[data-domain-bar]");
    const list = document.querySelector("[data-catalogue-list]");
    if (!bar || !list) return;

    const indexUrl = bar.dataset.indexUrl;
    const pagination = document.querySelector("[data-catalogue-pagination]");
    const statusBox = bar.querySelector("[data-filter-status]");
    const statusText = bar.querySelector("[data-filter-status-text]");
    const statusLink = bar.querySelector("[data-filter-status-link]");
    const resetBtn = bar.querySelector("[data-filter-reset]");
    const chips = Array.from(bar.querySelectorAll("[data-domain-chip]"));

    const originalNodes = Array.from(list.childNodes).map((n) => n.cloneNode(true));
    let cachedItems = null;
    let loadingPromise = null;

    function setActiveChip(category) {
      const target = (category || "").toLowerCase();
      chips.forEach((chip) => {
        const isCurrent = (chip.dataset.category || "").toLowerCase() === target;
        chip.setAttribute("aria-current", isCurrent ? "true" : "false");
      });
    }

    function restoreAll() {
      setActiveChip("");
      list.replaceChildren(...originalNodes.map((n) => n.cloneNode(true)));
      if (pagination) pagination.hidden = false;
      if (statusBox) statusBox.hidden = true;
    }

    function loadIndex() {
      if (cachedItems) return Promise.resolve(cachedItems);
      if (loadingPromise) return loadingPromise;
      loadingPromise = fetch(indexUrl, { credentials: "same-origin" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          cachedItems = Array.isArray(data) ? data : [];
          return cachedItems;
        })
        .catch((err) => {
          loadingPromise = null;
          throw err;
        });
      return loadingPromise;
    }

    function applyFilter(category, termHref) {
      const needle = category.toLowerCase();
      loadIndex()
        .then((items) => {
          const matched = items.filter((item) => {
            if (!Array.isArray(item.categories)) return false;
            return item.categories.some(
              (c) => typeof c === "string" && c.toLowerCase() === needle
            );
          });

          setActiveChip(category);
          if (pagination) pagination.hidden = true;

          if (matched.length === 0) {
            const empty = document.createElement("li");
            empty.className = "sk-catalogue-empty";
            empty.textContent = `暂未找到「${category}」领域下的文录。`;
            list.replaceChildren(empty);
          } else {
            const frag = document.createDocumentFragment();
            matched.forEach((item) => frag.appendChild(buildCatalogueRow(item)));
            list.replaceChildren(frag);
          }

          if (statusBox && statusText) {
            statusText.textContent = `当前领域：${category} · 共 ${matched.length} 篇`;
            if (statusLink && termHref) {
              statusLink.setAttribute("href", termHref);
              statusLink.hidden = false;
            }
            statusBox.hidden = false;
          }
        })
        .catch(() => {
          if (termHref) {
            window.location.href = termHref;
          }
        });
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
          return;
        }
        const category = chip.dataset.category || "";
        const href = chip.getAttribute("href") || "";
        event.preventDefault();
        if (!category) {
          restoreAll();
          return;
        }
        applyFilter(category, href);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        restoreAll();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHomeFilter);
  } else {
    initHomeFilter();
  }
})();
