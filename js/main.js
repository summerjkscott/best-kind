/* Best Kind — interactions: windows, viewer, S/D zoom, flaps, map, Jellybean palette */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Run a callback once when an element scrolls into view */
  const onArrive = (el, fn) => {
    if (!('IntersectionObserver' in window) || reduce) { fn(); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: 0.35 });
    io.observe(el);
  };

  /* Chapter numbers grow in */
  $$('.hero__num').forEach((n) => onArrive(n, () => n.classList.add('is-in')));

  /* Windows appear one at a time */
  $$('.win[data-stagger]').forEach((w) => {
    const cells = $$('.win__cell[data-photo]', w);
    const step = Number(w.dataset.stagger) || 70;
    onArrive(w, () => cells.forEach((c, i) => setTimeout(() => c.classList.add('is-in'), reduce ? 0 : 80 + i * step)));
  });

  /* ---------- Photo viewer ---------- */
  const viewer = $('#viewer');
  let gallery = [];
  let index = 0;
  let opener = null;
  const show = () => {
    const item = gallery[index];
    const img = $('img', viewer);
    img.src = item.src;
    img.alt = item.alt;
    $('.viewer__cap', viewer).replaceChildren(...(item.cap ? [...item.cap.cloneNode(true).childNodes] : []));
    const many = gallery.length > 1;
    $('.viewer__prev', viewer).hidden = !many;
    $('.viewer__next', viewer).hidden = !many;
  };
  const openViewer = (items, i, from) => {
    if (!viewer) return;
    gallery = items; index = i; opener = from || null;
    show();
    if (typeof viewer.showModal === 'function') viewer.showModal(); else viewer.setAttribute('open', '');
  };
  const closeViewer = () => {
    if (!viewer) return;
    if (typeof viewer.close === 'function') viewer.close(); else viewer.removeAttribute('open');
  };
  if (viewer) {
    viewer.addEventListener('close', () => { if (opener) opener.focus(); });
    $('.viewer__close', viewer).addEventListener('click', closeViewer);
    $('.viewer__prev', viewer).addEventListener('click', () => { index = (index - 1 + gallery.length) % gallery.length; show(); });
    $('.viewer__next', viewer).addEventListener('click', () => { index = (index + 1) % gallery.length; show(); });
    viewer.addEventListener('click', (e) => { if (e.target === viewer) closeViewer(); });
    viewer.addEventListener('keydown', (e) => {
      if (gallery.length < 2) return;
      if (e.key === 'ArrowRight') { index = (index + 1) % gallery.length; show(); }
      if (e.key === 'ArrowLeft') { index = (index - 1 + gallery.length) % gallery.length; show(); }
    });
  }
  const itemFrom = (fig, el) => ({
    src: el.dataset.full,
    alt: el.dataset.alt || '',
    cap: el.dataset.cap ? $(el.dataset.cap) : $('figcaption', fig),
  });

  /* Windows: open the whole photo */
  $$('.win__open').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fig = btn.closest('figure');
      openViewer([itemFrom(fig, btn)], 0, btn);
    });
  });

  /* Separate photos (coast tiles, kitchen pair): a gallery per figure */
  $$('[data-gallery]').forEach((fig) => {
    const buttons = $$('[data-full]', fig);
    buttons.forEach((b, i) => b.addEventListener('click', () => openViewer(buttons.map((x) => itemFrom(fig, x)), i, b)));
  });

  /* ---------- S and D toutons ---------- */
  $$('.win[data-zoom]').forEach((w) => {
    const layer = $('.win__zoom', w);
    const cellBtns = $$('.win__cell--btn', w);
    const links = $$(`.zoom-link[data-for="${w.id}"]`);
    let current = null;
    const set = (letter) => {
      current = letter;
      cellBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.letter === letter)));
      links.forEach((l) => l.setAttribute('aria-pressed', String(l.dataset.letter === letter)));
      if (!letter) { layer.classList.remove('is-on'); return; }
      const cell = cellBtns.find((b) => b.dataset.letter === letter);
      layer.style.setProperty("--zx", cell.dataset.zx); layer.style.setProperty("--zy", cell.dataset.zy);
      layer.classList.add('is-on');
      layer.setAttribute('aria-label', `Zoomed on the ${letter} touton. Select to zoom out.`);
    };
    cellBtns.forEach((b) => b.addEventListener('click', () => set(current === b.dataset.letter ? null : b.dataset.letter)));
    layer.addEventListener('click', () => set(null));
    links.forEach((l) => l.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); l.click(); } }));
    links.forEach((l) => l.addEventListener('click', (e) => {
      e.preventDefault();
      const letter = current === l.dataset.letter ? null : l.dataset.letter;
      if (letter && window.matchMedia('(max-width: 820px)').matches) {
        w.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => set(letter), reduce ? 0 : 450);
      } else set(letter);
    }));
  });

  /* ---------- Phrase flaps ---------- */
  $$('.flap').forEach((f) => {
    f.addEventListener('click', () => {
      const open = f.getAttribute('aria-expanded') !== 'true';
      f.setAttribute('aria-expanded', String(open));
      $('.flap__under', f).setAttribute('aria-hidden', String(!open));
    });
  });
  const flaps = $('.flaps');
  if (flaps && !reduce) onArrive(flaps, () => flaps.classList.add('is-hinting'));

  /* ---------- Map ---------- */
  const map = $('.map');
  if (map) {
    $$('.region', map).forEach((r) => {
      const on = () => { map.dataset.focus = r.dataset.region; };
      const off = () => { delete map.dataset.focus; };
      r.addEventListener('mouseenter', on);
      r.addEventListener('mouseleave', off);
      r.addEventListener('focus', on);
      r.addEventListener('blur', off);
      r.addEventListener('click', on);
    });
  }

  /* ---------- Jellybean palette ---------- */
  const jelly = $('.jelly');
  if (jelly) {
    const slots = $$('.palette__slot', jelly);
    const live = $('.palette-live', jelly);
    let picks = [];
    const render = () => {
      slots.forEach((slot, i) => {
        const p = picks[i];
        slot.replaceChildren();
        slot.classList.toggle('is-filled', Boolean(p));
        if (!p) return;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'palette__row';
        row.setAttribute('aria-label', `${p.name}, ${p.hex}. Select to remove.`);
        const chip = document.createElement('span');
        chip.className = 'palette__chip';
        chip.style.background = p.hex;
        const hex = document.createElement('span');
        hex.className = 'palette__hex';
        hex.textContent = p.hex.toUpperCase();
        const name = document.createElement('span');
        name.className = 'palette__name';
        name.textContent = p.name;
        row.append(chip, hex, name);
        row.addEventListener('click', () => {
          picks = picks.filter((x) => x !== p);
          render();
          live.textContent = `Removed ${p.name}`;
        });
        slot.append(row);
      });
    };
    $$('.house', jelly).forEach((h) => h.addEventListener('click', () => {
      const pick = { name: h.dataset.name, hex: h.dataset.colour };
      const existing = picks.find((x) => x.hex === pick.hex);
      if (existing) { live.textContent = `${pick.name} is already in the palette`; return; }
      picks.push(pick);
      if (picks.length > slots.length) picks.shift();
      render();
      const added = slots[picks.length - 1].firstElementChild;
      if (added && !reduce) added.classList.add('is-new');
      live.textContent = `Added ${pick.name}, ${pick.hex.toUpperCase()}`;
    }));
    if (!reduce) onArrive(jelly, () => {
      jelly.classList.add('is-hinting');
      setTimeout(() => jelly.classList.remove('is-hinting'), 1200);
    });
  }
}
