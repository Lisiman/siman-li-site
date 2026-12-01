/**
 * block-marquee.js — the scrolling bands at the top and bottom of each page.
 *
 * Each band gets one track holding two identical halves of the text, end to end.
 * The track slides left by one half and loops, so the seam never shows. A half
 * always holds enough copies to span the band, so there is no gap at any width;
 * on resize copies are only added, and the running animation is never torn down.
 */
(function () {
  var SPEED = 100; // px per second, the same at every window width

  var style = document.createElement('style');
  style.textContent =
    '.marquee-track{position:absolute;top:0;left:0;display:flex;white-space:nowrap;' +
    'animation:marquee-slide var(--marquee-duration,18s) linear infinite;will-change:transform}' +
    '.marquee-track .marquee{position:static;flex:none}' +
    '@keyframes marquee-slide{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
    '@media (prefers-reduced-motion:reduce){.marquee-track{animation-duration:calc(var(--marquee-duration,18s)*3)}}';
  document.head.appendChild(style);

  function setUp(wrapper) {
    var track = wrapper.querySelector('.marquee-track');
    var original;
    if (!track) {
      original = wrapper.querySelector('.marquee');
      if (!original) return;
      track = document.createElement('div');
      track.className = 'marquee-track';
      wrapper.appendChild(track);
      track.appendChild(original);
    }
    original = track.firstElementChild;
    var copyWidth = original.getBoundingClientRect().width;
    if (!copyWidth) return;

    // copies per half: enough to cover the band even mid-slide
    var perHalf = Math.ceil(wrapper.getBoundingClientRect().width / copyWidth) + 1;
    var need = perHalf * 2;
    var have = track.children.length;
    if (have % 2) need = Math.max(need, have + 1); // keep the two halves identical
    for (var i = have; i < need; i++) {
      var copy = original.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    }

    var half = (track.children.length / 2) * copyWidth;
    track.style.setProperty('--marquee-duration', (half / SPEED).toFixed(2) + 's');
  }

  function setUpAll() {
    document.querySelectorAll('.marquee--wrapper').forEach(setUp);
  }

  // measure once the web fonts are in, so the text has its real width
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    setUpAll();
    var timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(setUpAll, 100);
    });
  });
})();
