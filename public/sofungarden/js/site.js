/**
 * site.js — the home page's floating windows.
 *  - scatter them at random (within the screen, below the navigation)
 *  - drag them around (mouse or touch); the one you grab comes to the front
 *  - ✕ closes a window and stops its video, ○ opens the music video (inline onclick)
 */
(function () {
  const windows = () => document.querySelectorAll('main .device');

  function scatterPopups() {
    const popups = Array.from(windows())
      .filter(el => el.getClientRects().length); // skip the set hidden on this device
    const face = document.getElementById('werk_chow_chow');
    if (!popups.length && !face) return;
  
    const marquees = document.querySelectorAll('.marquee--wrapper.fixed');
    const header = document.querySelector('header');
    const gap = 8;
    const top = Math.max(
      header ? header.getBoundingClientRect().bottom : 0,
      marquees[0] ? marquees[0].getBoundingClientRect().bottom : 0
    ) + gap;
    const bottom = window.innerHeight - (marquees[1] ? marquees[1].offsetHeight : 0) - gap;
    const width = document.documentElement.clientWidth;
  
    // Put el at a random spot whose top-left lies in [x0..x1] × [y0..y1], clamped on screen
    function place(el, x0, x1, y0, y1) {
      // keep the element's own rotation/scale; only the translation is ours
      const m = new DOMMatrix(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform);
      Object.assign(el.style, { position: 'fixed', top: '0', left: '0', margin: '0', padding: '0' });
      el.style.transform = `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, 0, 0)`;
      // Too big for the space? Shrink it (they scale with width) to at most 80% of it
      el.style.maxWidth = '';
      let r = el.getBoundingClientRect(); // its box at translate 0
      const fit = Math.min(1, (0.8 * (bottom - top)) / r.height, (0.8 * width) / r.width);
      if (fit < 1) {
        el.style.maxWidth = Math.floor(el.offsetWidth * fit) + 'px';
        r = el.getBoundingClientRect();
      }
      const lowX = Math.max(gap, Math.min(x0, width - gap - r.width));
      const highX = Math.max(lowX, Math.min(x1, width - gap - r.width));
      const lowY = Math.max(top, Math.min(y0, bottom - r.height));
      const highY = Math.max(lowY, Math.min(y1, bottom - r.height));
      const x = lowX + Math.random() * (highX - lowX);
      const y = lowY + Math.random() * (highY - lowY);
      el.style.transform = `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, ${Math.round(x - r.left)}, ${Math.round(y - r.top)})`;
    }
  
    // shuffle, then give each window its own band along the screen's long side:
    // left to right on wide screens, top to bottom on tall ones
    popups.sort(() => Math.random() - 0.5);
    const n = Math.max(popups.length, 1);
    const wide = width > bottom - top;
    popups.forEach((el, i) => {
      if (wide) {
        const band = (width - 2 * gap) / n;
        place(el, gap + band * i, gap + band * (i + 1) - band / 2, top, bottom);
      } else {
        const band = (bottom - top) / n;
        place(el, gap, width, top + band * i, top + band * (i + 1));
      }
    });
  
    if (face) place(face, gap, width, top, bottom);
  }

  // ---- drag ---------------------------------------------------------------
  let front = 2; // z-index for the most recently grabbed window

  function makeDraggable(el) {
    let start = null;
    el.style.touchAction = 'none';

    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button, a')) return;
      const m = new DOMMatrix(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform);
      start = { x: e.clientX, y: e.clientY, m: m };
      el.setPointerCapture(e.pointerId);
      el.classList.add('active');
      if (el.id !== 'werk_chow_chow') el.style.zIndex = front++; // the face always stays on top
      e.preventDefault();
    });

    el.addEventListener('pointermove', function (e) {
      if (!start) return;
      const m = start.m;
      const x = m.e + e.clientX - start.x;
      const y = m.f + e.clientY - start.y;
      el.style.transform = `matrix(${m.a}, ${m.b}, ${m.c}, ${m.d}, ${x}, ${y})`;
    });

    function drop() {
      start = null;
      el.classList.remove('active');
    }
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  }

  // ---- window buttons -----------------------------------------------------
  function closeWindow(e) {
    const win = e.currentTarget.closest('.device');
    win.hidden = true;
    win.style.display = 'none';
    win.querySelectorAll('video').forEach(v => v.pause());
  }

  // ---- start ----------------------------------------------------------------
  scatterPopups();
  document.querySelectorAll('.draggable').forEach(makeDraggable);
  document.querySelectorAll('.device--controls--close').forEach(b => b.addEventListener('click', closeWindow));
  document.querySelectorAll('.device video').forEach(v => v.addEventListener('click', () => v.play()));

  // Re-scatter when the width changes (rotation, resizing), not when a phone's address bar hides
  let scatterWidth = window.innerWidth;
  let scatterTimer;
  window.addEventListener('resize', function () {
    if (window.innerWidth === scatterWidth) return;
    scatterWidth = window.innerWidth;
    clearTimeout(scatterTimer);
    scatterTimer = setTimeout(scatterPopups, 200);
  });
})();
