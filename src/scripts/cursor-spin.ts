// The link cursor's ring of dots turns slowly by itself, like the sun's halo. A CSS cursor is a still picture, so while
// the pointer is over something with the link cursor, --cur-link (global.css) is swapped through a few frames of the
// same picture, the dots moved round a little each time; off a link the stylesheet's own cursor comes back.

const R = 10, GAP = 3.2, DOT = 0.1;                 // the ring in global.css: r 10, dasharray .1 3.2
const STEP = DOT + GAP;                              // one dot to the next: after this the ring looks the same again
const REV = 30;                                      // seconds for a whole turn (the sun's halo takes 45–90)
const FRAMES = 8;                                    // frames per dot-to-dot step
const MS = (REV * 1000 * STEP) / (2 * Math.PI * R) / FRAMES;   // ~200ms a frame

const frame = (i: number, dark: boolean): string => {
  const fill = dark ? '%23161511' : '%23F2EFE6', ink = dark ? '%23EFEADF' : '%231A1916';
  const off = (-(i * STEP) / FRAMES).toFixed(3);
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'%3E` +
    `%3Ccircle cx='14' cy='14' r='5.2' fill='${fill}' stroke='${ink}' stroke-width='1.3'/%3E` +
    `%3Ccircle cx='14' cy='14' r='${R}' fill='none' stroke='${ink}' stroke-width='1.4' stroke-linecap='round' stroke-dasharray='${DOT} ${GAP}' stroke-dashoffset='${off}'/%3E` +
    `%3C/svg%3E") 14 14, pointer`;
};

const root = document.documentElement;
let timer = 0, i = 0;
const stop = (): void => { if (timer) { clearInterval(timer); timer = 0; root.style.removeProperty('--cur-link'); } };
const start = (): void => {
  if (timer) return;
  timer = window.setInterval(() => { i = (i + 1) % FRAMES; root.style.setProperty('--cur-link', frame(i, root.classList.contains('dark'))); }, MS);
};

if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // the link cursor is the one whose fallback is "pointer"
  addEventListener('pointerover', (e) => {
    const el = e.target instanceof Element ? e.target : null;
    if (el && getComputedStyle(el).cursor.trim().endsWith('pointer')) start(); else stop();
  }, { passive: true });
  document.addEventListener('pointerleave', stop);
  addEventListener('blur', stop);
}

export {};   // a module, so its names stay its own
