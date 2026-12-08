(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Cover mosaic assemble */
  const tiles = $$(".cover-tile");
  if (tiles.length) {
    tiles.forEach((tile, i) => {
      window.setTimeout(() => tile.classList.add("is-in"), 80 + i * 70);
    });
  }

  /* Lightbox for photo grids */
  const lightbox = $("#lightbox");
  const lightboxImg = lightbox?.querySelector("img");
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  $$("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      const img = btn.querySelector("img");
      lightboxImg.src = img?.currentSrc || img?.src || "";
      lightboxImg.alt = img?.alt || "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.closest("[data-lightbox-close]")) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* Map hotspots */
  const mapFigure = $(".map-figure");
  if (mapFigure) {
    const label = $(".map-label", mapFigure);
    $$(".map-hotspot", mapFigure).forEach((spot) => {
      const show = () => {
        $$(".map-hotspot", mapFigure).forEach((s) => s.classList.remove("is-active"));
        spot.classList.add("is-active");
        mapFigure.classList.add("is-showing");
        if (label) label.textContent = spot.dataset.label || "";
      };
      spot.addEventListener("mouseenter", show);
      spot.addEventListener("focus", show);
      spot.addEventListener("click", show);
    });
  }

  /* Screech-In step reveal */
  const revealBtn = $("[data-reveal-next]");
  if (revealBtn) {
    const steps = $$("[data-reveal-step]");
    let index = 0;
    revealBtn.addEventListener("click", () => {
      if (index >= steps.length) return;
      steps[index].hidden = false;
      steps[index].classList.add("is-shown");
      index += 1;
      if (index >= steps.length) {
        revealBtn.disabled = true;
        revealBtn.textContent = "All steps revealed";
      } else {
        revealBtn.textContent = "Reveal next step";
      }
    });
  }

  /* Touton S / D highlight */
  const letterBtns = $$("[data-letter]");
  if (letterBtns.length) {
    const gridBtns = $$("[data-letter-target]");
    letterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const letter = btn.dataset.letter;
        const already = btn.classList.contains("is-active");
        letterBtns.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        gridBtns.forEach((g) => {
          g.classList.remove("is-highlight", "is-dim");
        });
        if (already) return;
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
        gridBtns.forEach((g) => {
          if (g.dataset.letterTarget === letter) {
            g.classList.add("is-highlight");
          } else {
            g.classList.add("is-dim");
          }
        });
      });
    });
  }

  /* Jellybean colour swatches */
  const swatches = $$("[data-swatch]");
  const jellyPhotos = $(".jellybean-photos");
  if (swatches.length && jellyPhotos) {
    swatches.forEach((swatch) => {
      swatch.addEventListener("click", () => {
        const colour = swatch.dataset.swatch;
        const wasActive = swatch.classList.contains("is-active");
        swatches.forEach((s) => s.classList.remove("is-active"));
        $$("img", jellyPhotos).forEach((img) => img.classList.remove("is-focus"));
        if (wasActive) {
          jellyPhotos.classList.remove("is-filtered");
          return;
        }
        swatch.classList.add("is-active");
        jellyPhotos.classList.add("is-filtered");
        $$(`img[data-colours*="${colour}"]`, jellyPhotos).forEach((img) => {
          img.classList.add("is-focus");
        });
      });
    });
  }

  /* Dialect flip cards */
  $$(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-flipped");
      const flipped = card.classList.contains("is-flipped");
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
    });
  });
})();
