/* ==========================================================================
   wallpaper.js – live Caspian sky over Baku
   - Sky colors, sun and moon follow the real time in Baku (UTC+4).
   - Sunrise/sunset are approximated for Baku's latitude and today's date.
   - Layers shift slightly with the mouse (like the iOS perspective wallpaper).
   - Other scripts can preview another time: Wallpaper.preview(date) / Wallpaper.preview(null).
   ========================================================================== */
(function () {
  'use strict';

  var BAKU_UTC_OFFSET = 4;   // Azerbaijan has no daylight saving time
  var SOLAR_NOON = 12.7;     // approx. local solar noon in Baku (49.9° E)
  var HORIZON = 0.68;        // horizon line, as a share of wallpaper height

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Color palettes for each part of the day ---- */
  var P = {
    night:   { top: '#060a18', mid: '#0c1734', hz: '#1a2a50', sea: '#04070f', land: '#03050b' },
    dawn:    { top: '#16224a', mid: '#454c75', hz: '#c98a70', sea: '#161c32', land: '#0a0d18' },
    rise:    { top: '#284878', mid: '#7286aa', hz: '#eaaa78', sea: '#283754', land: '#131a2a' },
    morning: { top: '#2a63a1', mid: '#558bbe', hz: '#a3c5de', sea: '#265072', land: '#1b2a3b' },
    day:     { top: '#235a9a', mid: '#4680b9', hz: '#8fb9d9', sea: '#214c6f', land: '#192838' },
    golden:  { top: '#295690', mid: '#6788ad', hz: '#ddb07f', sea: '#2a4662', land: '#172333' },
    sunset:  { top: '#1d3262', mid: '#735f7c', hz: '#e88545', sea: '#272a42', land: '#0f121e' },
    dusk:    { top: '#0e183a', mid: '#262e58', hz: '#63445e', sea: '#0a0f20', land: '#06080f' }
  };

  /* ---- Helpers ---- */
  function hexToRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* Blend two hex colors; t = 0 gives a, t = 1 gives b */
  function mix(a, b, t) {
    var x = hexToRgb(a), y = hexToRgb(b);
    return '#' + [0, 1, 2].map(function (i) {
      var v = Math.round(x[i] + (y[i] - x[i]) * t);
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }

  function mixPalette(a, b, t) {
    var out = {};
    Object.keys(a).forEach(function (k) { out[k] = mix(a[k], b[k], t); });
    out.seaTop = mix(out.sea, out.hz, 0.35); // water near the horizon reflects the sky
    return out;
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function smooth(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* Hours (0–24, fractional) in Baku for a given Date */
  function bakuHours(date) {
    var h = date.getUTCHours() + BAKU_UTC_OFFSET + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    return ((h % 24) + 24) % 24;
  }

  /* Approximate sunrise / sunset in Baku (local hours) */
  function sunTimes(date) {
    var start = Date.UTC(date.getUTCFullYear(), 0, 0);
    var dayOfYear = (date.getTime() - start) / 864e5;
    var dayLength = 12.15 + 2.85 * Math.sin(2 * Math.PI * (dayOfYear - 80) / 365);
    return { rise: SOLAR_NOON - dayLength / 2, set: SOLAR_NOON + dayLength / 2 };
  }

  /* Sky palette for hour h */
  function paletteAt(h, rise, set) {
    var keys = [
      [rise - 1.6, P.night],
      [rise - 0.6, P.dawn],
      [rise + 0.2, P.rise],
      [rise + 1.8, P.morning],
      [(rise + set) / 2, P.day],
      [set - 1.8, P.golden],
      [set - 0.1, P.sunset],
      [set + 0.8, P.dusk],
      [set + 1.7, P.night]
    ];
    if (h <= keys[0][0] || h >= keys[keys.length - 1][0]) return mixPalette(P.night, P.night, 0);
    // (night wraps around midnight, so anything outside the list is night)
    for (var i = 0; i < keys.length - 1; i++) {
      var a = keys[i], b = keys[i + 1];
      if (h >= a[0] && h < b[0]) return mixPalette(a[1], b[1], smooth(a[0], b[0], h));
    }
    return mixPalette(P.night, P.night, 0);
  }

  /* Position on an arc from left to right; p = 0…1 */
  function arc(p) {
    var x = 10 + 80 * p;                                   // % from left
    var y = HORIZON * 100 - Math.sin(Math.PI * p) * 50;    // % from top
    return { x: x, y: y };
  }

  /* ---- Build the DOM (decorative, hidden from screen readers) ---- */
  var el = document.createElement('div');
  el.className = 'wp';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="wp__sky"></div>' +
    '<div class="wp__stars"></div>' +
    '<div class="wp__sun"></div>' +
    '<div class="wp__moon"></div>' +
    '<div class="wp__land">' +
      '<svg class="wp__hills" viewBox="0 0 1000 60" preserveAspectRatio="none" focusable="false">' +
        '<path d="M0 60V36C70 30 130 20 210 22s150 16 220 20 140-6 210-12 130-14 200-12 110 12 160 14V60Z"/>' +
      '</svg>' +
      '<svg class="wp__towers" viewBox="0 0 60 80" focusable="false">' +
        '<defs><linearGradient id="wp-flame" x1="0" y1="1" x2="0" y2="0">' +
          '<stop offset="0" stop-color="#ff7a2e"/><stop offset="1" stop-color="#ffc266"/>' +
        '</linearGradient></defs>' +
        '<path d="M4 80C4 61 8 42 16 24c3 18 4 38 4 56Z"/>' +
        '<path d="M22 80C22 52 27 25 38 2c2 28 2 52 2 78Z"/>' +
        '<path d="M42 80c0-18 3-36 11-50 3 18 4 34 4 50Z"/>' +
        '<g class="wp__towers-glow">' +
          '<path d="M6 80C6 62 9 45 16 29c2 17 3 35 3 51Z"/>' +
          '<path d="M24 80C24 53 28 28 37 8c2 26 2 49 2 72Z"/>' +
          '<path d="M44 80c0-17 3-33 9-45 2 16 3 30 3 45Z"/>' +
        '</g>' +
      '</svg>' +
    '</div>' +
    '<div class="wp__sea"></div>' +
    '<div class="wp__glint"></div>' +
    '<div class="wp__scrim"></div>';
  document.body.prepend(el);

  /* ---- Render the sky for a given moment ---- */
  function render(date) {
    var h = bakuHours(date);
    var t = sunTimes(date);
    var pal = paletteAt(h, t.rise, t.set);
    var s = el.style;

    s.setProperty('--sky-top', pal.top);
    s.setProperty('--sky-mid', pal.mid);
    s.setProperty('--sky-hz', pal.hz);
    s.setProperty('--sea', pal.sea);
    s.setProperty('--sea-top', pal.seaTop);
    s.setProperty('--land', pal.land);

    // Sun: rises at sunrise, sets at sunset (sinks behind the sea)
    var p = (h - t.rise) / (t.set - t.rise);
    var sunUp = p > -0.04 && p < 1.04;
    var sun = arc(clamp(p, -0.04, 1.04));
    s.setProperty('--sun-x', sun.x + '%');
    s.setProperty('--sun-y', (sunUp ? sun.y : 90) + '%');
    s.setProperty('--sun-o', sunUp ? 1 : 0);

    // Moon: crosses the sky during the night
    var nightLen = 24 - (t.set - t.rise);
    var sinceSet = h >= t.set ? h - t.set : h + 24 - t.set;
    var q = sinceSet / nightLen;
    var moonUp = q > 0.04 && q < 0.96;
    var moon = arc(clamp(q, 0, 1));
    s.setProperty('--moon-x', moon.x + '%');
    s.setProperty('--moon-y', (moonUp ? moon.y : 90) + '%');
    s.setProperty('--moon-o', moonUp ? 0.95 : 0);

    // Stars and the towers' glow fade in after sunset, out before sunrise
    var dark = 1 - Math.max(smooth(t.rise - 1.2, t.rise - 0.1, h) - smooth(t.set + 0.2, t.set + 1.4, h), 0);
    s.setProperty('--stars', (dark * 0.9).toFixed(3));
    s.setProperty('--glow', (dark * 0.55).toFixed(3));

    // Reflection on the water
    var low = sunUp ? 1 - Math.sin(Math.PI * clamp(p, 0, 1)) : 0; // stronger when the sun is low
    s.setProperty('--glint-x', (sunUp ? sun.x : moon.x) + '%');
    s.setProperty('--glint', sunUp ? mix('#fff4dc', '#ffb36b', low) : '#e8e6dc');
    s.setProperty('--glint-o', sunUp ? (0.35 + 0.35 * low).toFixed(3) : (moonUp ? 0.28 : 0));
  }

  /* ---- Live updates ---- */
  var previewDate = null;

  function tick() {
    if (!previewDate) render(new Date());
  }

  tick();
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) tick();
  });

  /* ---- Pointer parallax (mouse only, off with reduced motion) ---- */
  var target = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, raf = 0;

  function step() {
    cur.x += (target.x - cur.x) * 0.08;
    cur.y += (target.y - cur.y) * 0.08;
    el.style.setProperty('--px', cur.x.toFixed(3));
    el.style.setProperty('--py', cur.y.toFixed(3));
    if (Math.abs(target.x - cur.x) > 0.002 || Math.abs(target.y - cur.y) > 0.002) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
    }
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || reduceMotion.matches) return;
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });

  /* ---- Public API ---- */
  window.Wallpaper = {
    /* Show the sky at another moment; pass null to go back to live time */
    preview: function (date) {
      previewDate = date;
      render(date || new Date());
    }
  };
})();
