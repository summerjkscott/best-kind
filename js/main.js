(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Pages strip */
  const pagesBtn = $(".pages-btn");
  const pagesStrip = $(".pages-strip");
  const closeStrip = () => {
    pagesStrip?.classList.remove("is-open");
    pagesBtn?.setAttribute("aria-expanded", "false");
  };
  pagesBtn?.addEventListener("click", () => {
    const open = pagesStrip.classList.toggle("is-open");
    pagesBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("[data-close-strip]")?.addEventListener("click", closeStrip);
  pagesStrip?.addEventListener("click", (e) => {
    if (e.target === pagesStrip) closeStrip();
  });

  /* Update pages button from current spread */
  const spreads = $$(".spread, .cover-wrap, .back-cover");
  const setPagesLabel = () => {
    if (!pagesBtn) return;
    let current = spreads[0];
    const mid = window.innerHeight * 0.4;
    for (const s of spreads) {
      const r = s.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        current = s;
        break;
      }
    }
    const label = current?.dataset?.pages || "";
    if (label) pagesBtn.textContent = label;
    $$(".pages-strip__item").forEach((item) => {
      item.classList.toggle(
        "is-current",
        item.dataset.pages === label || item.getAttribute("href")?.includes(current?.id || "___")
      );
    });
  };
  window.addEventListener("scroll", setPagesLabel, { passive: true });
  setPagesLabel();

  /* Cover windows */
  const cover = $(".cover");
  const coverWrap = $(".cover-wrap");
  if (cover) {
    const wins = $$(".cover__window", cover);
    if (!reduced) {
      wins.forEach((w, i) => {
        window.setTimeout(() => w.classList.add("is-in"), 70 * i);
      });
    } else {
      wins.forEach((w) => w.classList.add("is-in"));
    }

    const onScroll = () => {
      const rect = coverWrap.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.55)));
      if (progress > 0.15) {
        cover.classList.add("is-open");
        coverWrap.classList.add("is-revealed");
      } else if (!reduced) {
        cover.classList.remove("is-open");
        coverWrap.classList.remove("is-revealed");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (reduced) cover.classList.add("is-open");
  }

  /* Chapter number grow-in */
  const nums = $$(".chapter-num");
  if (nums.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.4) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: [0.4] }
    );
    nums.forEach((n) => {
      if (reduced) n.classList.add("is-in");
      else io.observe(n);
    });
  }

  /* Photo viewer */
  const viewer = $("#viewer");
  const viewerImg = viewer?.querySelector("img");
  const viewerCaption = viewer?.querySelector(".viewer__caption");
  let gallery = [];
  let galleryIndex = 0;
  let returnFocus = null;

  const openViewer = (src, caption, list = null, index = 0, focusEl = null) => {
    if (!viewer || !viewerImg) return;
    returnFocus = focusEl;
    gallery = list || [{ src, caption }];
    galleryIndex = index;
    viewerImg.src = gallery[galleryIndex].src;
    if (viewerCaption) viewerCaption.textContent = gallery[galleryIndex].caption || "";
    viewer.classList.add("is-open");
    viewer.setAttribute("aria-hidden", "false");
    $("[data-viewer-close]", viewer)?.focus();
    document.body.style.overflow = "hidden";
    const nav = $$(".viewer__nav", viewer);
    nav.forEach((b) => {
      b.hidden = gallery.length < 2;
    });
  };

  const closeViewer = () => {
    if (!viewer) return;
    viewer.classList.remove("is-open");
    viewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    returnFocus?.focus();
  };

  const stepViewer = (dir) => {
    if (gallery.length < 2) return;
    galleryIndex = (galleryIndex + dir + gallery.length) % gallery.length;
    viewerImg.src = gallery[galleryIndex].src;
    if (viewerCaption) viewerCaption.textContent = gallery[galleryIndex].caption || "";
  };

  $("[data-viewer-close]")?.addEventListener("click", closeViewer);
  $("[data-viewer-prev]")?.addEventListener("click", () => stepViewer(-1));
  $("[data-viewer-next]")?.addEventListener("click", () => stepViewer(1));
  viewer?.addEventListener("click", (e) => {
    if (e.target === viewer) closeViewer();
  });

  /* Windows grids */
  $$(".windows").forEach((grid) => {
    const cells = $$(".windows__cell", grid);
    const photo = $(".windows__photo", grid);
    const caption = grid.dataset.caption || "";
    const assemble = grid.classList.contains("windows--assemble");

    if (assemble && !reduced) {
      grid.classList.add("is-assembling");
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting || e.intersectionRatio < 0.4) return;
            cells.forEach((c, i) => {
              window.setTimeout(() => c.classList.add("is-in"), 50 * i);
            });
            io.unobserve(grid);
          });
        },
        { threshold: [0.4] }
      );
      io.observe(grid);
    } else {
      cells.forEach((c) => c.classList.add("is-in"));
    }

    const coast = grid.dataset.gallery === "coast";
    const openFull = (el) => {
      if (coast) {
        const items = $$("[data-coast]", grid).map((c) => ({
          src: c.dataset.full || photo?.src,
          caption,
        }));
        /* coast uses separate images */
        const imgs = $$("img[data-coast-src]", grid.parentElement) ;
        const list = imgs.length
          ? imgs.map((img) => ({ src: img.dataset.coastSrc || img.src, caption }))
          : [{ src: photo.src, caption }];
        openViewer(list[0].src, caption, list, 0, el);
        return;
      }
      openViewer(photo.src, caption, null, 0, el);
    };

    grid.addEventListener("click", (e) => {
      const letterBtn = e.target.closest("[data-letter]");
      if (letterBtn) {
        e.stopPropagation();
        const letter = letterBtn.dataset.letter;
        const current = grid.getAttribute("data-zoom");
        if (current === letter) {
          grid.removeAttribute("data-zoom");
          $$(".mark-s, .mark-d").forEach((m) => m.classList.remove("is-lit"));
        } else {
          grid.setAttribute("data-zoom", letter);
          $$(".mark-s, .mark-d").forEach((m) => m.classList.remove("is-lit"));
          $$(letter === "S" ? ".mark-s" : ".mark-d").forEach((m) => m.classList.add("is-lit"));
        }
        return;
      }
      if (grid.getAttribute("data-zoom")) {
        grid.removeAttribute("data-zoom");
        $$(".mark-s, .mark-d").forEach((m) => m.classList.remove("is-lit"));
        return;
      }
      openFull(grid);
    });

    grid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        grid.click();
      }
    });
  });

  /* S/D text links */
  $$("[data-zoom-letter]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const letter = link.dataset.zoomLetter;
      const grid = $(".windows--letter-zoom");
      if (!grid) return;
      grid.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      grid.setAttribute("data-zoom", letter);
      $$(".mark-s, .mark-d").forEach((m) => m.classList.remove("is-lit"));
      $$(letter === "S" ? ".mark-s" : ".mark-d").forEach((m) => m.classList.add("is-lit"));
    });
  });

  /* Coast tile buttons */
  $$("[data-coast-open]").forEach((btn, index, all) => {
    btn.addEventListener("click", () => {
      const list = all.map((b) => ({
        src: b.dataset.coastOpen,
        caption: b.dataset.caption || "Summer Scott, NL, 2025.",
      }));
      openViewer(list[index].src, list[index].caption, list, index, btn);
    });
  });

  /* Flaps */
  $$(".flap").forEach((flap, i) => {
    flap.addEventListener("click", () => {
      const open = flap.classList.toggle("is-open");
      flap.setAttribute("aria-pressed", open ? "true" : "false");
    });
    if (i === 0 && !reduced) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting && e.intersectionRatio >= 0.4) {
              flap.classList.add("is-hint");
              window.setTimeout(() => flap.classList.remove("is-hint"), 1200);
              io.unobserve(flap);
            }
          });
        },
        { threshold: [0.4] }
      );
      io.observe(flap);
    }
  });

  /* Map */
  const mapStage = $(".map-stage");
  if (mapStage) {
    const menu = $(".map-menu", mapStage);
    $("#labrador", mapStage)?.addEventListener("click", () => {
      mapStage.classList.remove("is-newfoundland");
      mapStage.classList.add("is-labrador");
      menu?.classList.remove("is-open");
    });
    $("#newfoundland", mapStage)?.addEventListener("click", () => {
      mapStage.classList.remove("is-labrador");
      mapStage.classList.add("is-newfoundland");
      menu?.classList.remove("is-open");
    });
    $("#st-johns", mapStage)?.addEventListener("click", () => {
      menu?.classList.toggle("is-open");
    });
    $("#doha", mapStage)?.addEventListener("click", () => {
      window.location.href = "traditions.html#p6";
    });
  }

  /* Jellybean houses */
  const tray = $(".palette-tray");
  if (tray) {
    const max = 8;
    $$(".house-hotspot").forEach((house) => {
      house.addEventListener("click", () => {
        const color = house.dataset.color;
        const name = house.getAttribute("aria-label") || "House colour";
        const swatch = document.createElement("button");
        swatch.type = "button";
        swatch.className = "palette-swatch";
        swatch.style.background = color;
        swatch.setAttribute("aria-label", `Remove ${name} swatch`);
        swatch.addEventListener("click", () => swatch.remove());
        if (tray.children.length >= max) tray.firstElementChild?.remove();
        tray.appendChild(swatch);
      });
    });
  }

  /* Contents preview */
  $$(".contents-list a").forEach((a) => {
    a.addEventListener("mouseenter", () => {
      const preview = $(".contents-preview");
      const thumb = a.dataset.thumb;
      if (preview && thumb) {
        preview.src = thumb;
        preview.classList.add("is-on");
      }
    });
    a.addEventListener("mouseleave", () => {
      $(".contents-preview")?.classList.remove("is-on");
    });
  });

  /* Keyboard navigation across spreads */
  const order = spreads;
  const nextFile = document.body.dataset.next;
  const prevFile = document.body.dataset.prev;

  const goSpread = (dir) => {
    const mid = window.innerHeight * 0.4;
    let idx = 0;
    order.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top <= mid) idx = i;
    });
    const target = order[idx + dir];
    if (target) {
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      return;
    }
    if (dir > 0 && nextFile) window.location.href = nextFile;
    if (dir < 0 && prevFile) window.location.href = prevFile;
  };

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeViewer();
      closeStrip();
      $(".map-menu")?.classList.remove("is-open");
      return;
    }
    if (viewer?.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") stepViewer(-1);
      if (e.key === "ArrowRight") stepViewer(1);
      return;
    }
    if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.target.closest("button, a"))) {
      e.preventDefault();
      goSpread(1);
    }
    if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goSpread(-1);
    }
  });

  /* Back cover close book */
  $("[data-close-book]")?.addEventListener("click", () => {
    window.location.href = "index.html";
  });
})();
