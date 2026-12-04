/* ==========================================================================
   main.js – shared on every page
   - marks the current page in the tab bar
   - shows initials if a profile photo is missing
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Active tab ---- */
  var current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.tabbar__link').forEach(function (link) {
    if (link.getAttribute('href') === current) {
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ---- Avatar fallback ---- */
  document.querySelectorAll('.avatar img').forEach(function (img) {
    function fail() {
      img.closest('.avatar').classList.add('avatar--missing');
    }
    if (img.complete && img.naturalWidth === 0) {
      fail();
    } else {
      img.addEventListener('error', fail);
    }
  });
})();
