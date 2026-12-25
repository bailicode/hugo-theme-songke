(() => {
  "use strict";

  function initLightbox() {
    const prose = document.querySelector("[data-prose-content]");
    if (!prose) return;
    const images = Array.from(prose.querySelectorAll("[data-lightbox-img]"));
    if (images.length === 0) return;

    let modal = null;
    let imgEl = null;
    let captionEl = null;
    let counterEl = null;
    let prevBtn = null;
    let nextBtn = null;
    let closeBtn = null;
    let currentIndex = 0;
    let lastFocused = null;

    function buildModal() {
      modal = document.createElement("div");
      modal.className = "sk-lightbox";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "图片预览");
      modal.hidden = true;

      closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "sk-lightbox-close";
      closeBtn.setAttribute("aria-label", "关闭预览");
      closeBtn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>';

      prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "sk-lightbox-nav sk-lightbox-nav--prev";
      prevBtn.setAttribute("aria-label", "上一张");
      prevBtn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';

      nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "sk-lightbox-nav sk-lightbox-nav--next";
      nextBtn.setAttribute("aria-label", "下一张");
      nextBtn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>';

      const stage = document.createElement("div");
      stage.className = "sk-lightbox-stage";

      const frame = document.createElement("div");
      frame.className = "sk-lightbox-frame";

      imgEl = document.createElement("img");
      imgEl.className = "sk-lightbox-img";
      imgEl.alt = "";

      frame.appendChild(imgEl);
      stage.appendChild(frame);

      const bar = document.createElement("div");
      bar.className = "sk-lightbox-bar";
      captionEl = document.createElement("span");
      captionEl.className = "sk-lightbox-caption";
      counterEl = document.createElement("span");
      counterEl.className = "sk-lightbox-counter sk-tabular";
      bar.appendChild(captionEl);
      bar.appendChild(counterEl);

      modal.appendChild(closeBtn);
      modal.appendChild(prevBtn);
      modal.appendChild(nextBtn);
      modal.appendChild(stage);
      modal.appendChild(bar);
      document.body.appendChild(modal);

      closeBtn.addEventListener("click", close);
      prevBtn.addEventListener("click", () => show(currentIndex - 1));
      nextBtn.addEventListener("click", () => show(currentIndex + 1));

      imgEl.addEventListener("click", (event) => {
        event.stopPropagation();
        imgEl.classList.toggle("is-zoomed");
      });

      stage.addEventListener("click", (event) => {
        if (event.target === stage) {
          close();
        }
      });

      modal.addEventListener("click", (event) => {
        if (event.target === modal) {
          close();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (!modal || modal.hidden) return;
        if (event.key === "Escape") {
          close();
        } else if (event.key === "ArrowLeft" && images.length > 1) {
          show(currentIndex - 1);
        } else if (event.key === "ArrowRight" && images.length > 1) {
          show(currentIndex + 1);
        }
      });
    }

    function show(index) {
      currentIndex = (index + images.length) % images.length;
      const target = images[currentIndex];
      imgEl.classList.remove("is-zoomed");
      imgEl.src = target.currentSrc || target.src;
      const caption = target.getAttribute("title") || target.getAttribute("alt") || "";
      imgEl.alt = caption;
      captionEl.textContent = caption;
      counterEl.textContent = `${currentIndex + 1} / ${images.length}`;
      const multi = images.length > 1;
      prevBtn.hidden = !multi;
      nextBtn.hidden = !multi;
    }

    function open(index, trigger) {
      if (!modal) buildModal();
      lastFocused = trigger;
      show(index);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      imgEl.classList.remove("is-zoomed");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    images.forEach((img, idx) => {
      if (!img.hasAttribute("tabindex")) {
        img.setAttribute("tabindex", "0");
      }
      img.addEventListener("click", () => open(idx, img));
      img.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(idx, img);
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLightbox);
  } else {
    initLightbox();
  }
})();
