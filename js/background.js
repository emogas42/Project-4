/* ==========================================================================
   background.js – Vanta.js BIRDS layer (Home page only)
   Needs three.js r134 + vanta.birds.min.js loaded before this file.
   - a few small, slow birds on a transparent canvas
   - colors come from CSS tokens (--bird-1, --bird-2), light + dark mode
   - off with prefers-reduced-motion, paused while the tab is hidden
   - switches itself off if the device can't keep it smooth
   ========================================================================== */
(function () {
  'use strict';

  var el = document.getElementById('bg-birds');
  if (!el || !window.VANTA || !window.VANTA.BIRDS) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var darkMode = window.matchMedia('(prefers-color-scheme: dark)');
  var effect = null;
  var tooSlow = false;

  /* Read a hex color token from CSS and turn it into a number (0xRRGGBB) */
  function token(name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return parseInt(v.replace('#', ''), 16);
  }

  function start() {
    if (effect || tooSlow || reduceMotion.matches || document.hidden) return;
    try {
      effect = window.VANTA.BIRDS({
        el: el,
        mouseControls: true,
        touchControls: false,      // never interfere with scrolling on phones
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        backgroundAlpha: 0,        // transparent: page background shows through
        color1: token('--bird-1'),
        color2: token('--bird-2'),
        colorMode: 'lerp',
        quantity: 3,               // 2^3 x 2^3 = 64 birds (default is 1024)
        birdSize: 0.8,
        wingSpan: 20,
        speedLimit: 3,
        separation: 40,
        alignment: 30,
        cohesion: 20
      });
      watchFrameRate();
    } catch (err) {
      effect = null;               // no WebGL: the page simply has no birds
    }
  }

  function stop() {
    if (effect) {
      effect.destroy();
      effect = null;
    }
  }

  /* If the first seconds run below ~40 fps, turn the birds off for this visit */
  function watchFrameRate() {
    var frames = 0, t0 = performance.now();
    (function count(now) {
      if (!effect) return;
      frames++;
      if (now - t0 < 3000) {
        requestAnimationFrame(count);
      } else if (frames / ((now - t0) / 1000) < 40) {
        tooSlow = true;
        stop();
      }
    })(t0);
  }

  start();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  reduceMotion.addEventListener('change', function () {
    if (reduceMotion.matches) stop(); else start();
  });

  /* Colors depend on light/dark mode: rebuild when it changes */
  darkMode.addEventListener('change', function () {
    stop();
    start();
  });
})();
