// Temple-door page transitions between the home page, the gallery and the map.
// Load in <head>, not deferred: a page reached through the doors must paint them shut first.
(function () {
  var KEY = 'sfg-doors';
  var root = document.documentElement;
  var CLOSE_MS = 500; // keep in step with --door-close
  var OPEN_MS = 900;  // keep in step with --door-open

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Arrived through the doors: start with them shut, then swing them open
  var arrived = false;
  try {
    arrived = sessionStorage.getItem(KEY) === '1';
    sessionStorage.removeItem(KEY);
  } catch (_) {}

  function open() {
    root.classList.remove('doors-shut', 'doors-closing');
    root.classList.add('doors-opening');
    setTimeout(function () { root.classList.remove('doors-opening'); }, OPEN_MS);
  }

  if (arrived && !calm) {
    root.classList.add('doors-shut');
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(open, 150);
    });
  }

  // Coming back with the browser's back button: never leave the doors shut
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) root.classList.remove('doors-shut', 'doors-closing', 'doors-opening');
  });

  // Clicking a link on this site: close the doors, then go
  document.addEventListener('click', function (e) {
    if (calm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.origin !== location.origin || a.hash && a.pathname === location.pathname) return;
    e.preventDefault();
    try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
    root.classList.remove('doors-opening');
    root.classList.add('doors-closing');
    setTimeout(function () {
      root.classList.add('doors-shut');
      location.href = a.href;
    }, CLOSE_MS);
  });
})();
