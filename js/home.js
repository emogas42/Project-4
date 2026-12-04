/* ==========================================================================
   home.js – lock-screen clock (Baku time)
   - live clock and date in the Asia/Baku time zone
   - drag the clock left/right (or use arrow keys) to preview the sky
     at another hour; let go and it returns to the real time
   ========================================================================== */
(function () {
  'use strict';

  var clock = document.getElementById('lock-clock');
  var timeEl = document.getElementById('lock-time');
  var dateEl = document.getElementById('lock-date');
  var hintEl = document.getElementById('lock-hint');
  if (!clock || !timeEl || !dateEl) return;

  var HOUR = 3600 * 1000;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hintDefault = hintEl ? hintEl.textContent : '';
  var hintPreview = 'Previewing the sky – let go to return to now';

  var fmtTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baku', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  var fmtDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baku', weekday: 'long', day: 'numeric', month: 'long'
  });

  var offsetHours = 0;   // preview offset from now

  function show() {
    var d = new Date(Date.now() + offsetHours * HOUR);
    var t = fmtTime.format(d);
    timeEl.textContent = t;
    timeEl.setAttribute('datetime', d.toISOString());
    dateEl.textContent = fmtDate.format(d);
    clock.setAttribute('aria-valuenow', offsetHours.toFixed(1));
    clock.setAttribute('aria-valuetext', 'Baku time ' + t);
    if (window.Wallpaper) window.Wallpaper.preview(offsetHours ? d : null);
    if (hintEl) hintEl.textContent = offsetHours ? hintPreview : hintDefault;
  }

  /* Update exactly when the minute changes */
  function scheduleTick() {
    var ms = 60000 - (Date.now() % 60000) + 20;
    setTimeout(function () { show(); scheduleTick(); }, ms);
  }

  show();
  scheduleTick();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) show();
  });

  /* ---- Return to the real time ---- */
  function release() {
    if (reduceMotion.matches || !offsetHours) {
      offsetHours = 0;
      show();
      return;
    }
    var start = offsetHours, t0 = performance.now(), dur = 700;
    (function frame(now) {
      var k = Math.min((now - t0) / dur, 1);
      var ease = 1 - Math.pow(1 - k, 3);
      offsetHours = start * (1 - ease);
      if (k === 1) offsetHours = 0;
      show();
      if (k < 1) requestAnimationFrame(frame);
    })(t0);
  }

  /* ---- Drag to scrub: full width of the screen = 24 hours ---- */
  var startX = null, startOffset = 0;

  clock.addEventListener('pointerdown', function (e) {
    startX = e.clientX;
    startOffset = offsetHours;
    clock.setPointerCapture(e.pointerId);
    clock.classList.add('is-dragging');
  });

  clock.addEventListener('pointermove', function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    offsetHours = Math.max(-12, Math.min(12, startOffset + (dx / window.innerWidth) * 24));
    show();
  });

  function endDrag() {
    if (startX === null) return;
    startX = null;
    clock.classList.remove('is-dragging');
    release();
  }

  clock.addEventListener('pointerup', endDrag);
  clock.addEventListener('pointercancel', endDrag);

  /* ---- Keyboard: arrows move ±30 min, Escape/Home returns to now ---- */
  clock.addEventListener('keydown', function (e) {
    var step = e.shiftKey ? 3 : 0.5;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      offsetHours = Math.min(12, offsetHours + step);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      offsetHours = Math.max(-12, offsetHours - step);
    } else if (e.key === 'Escape' || e.key === 'Home') {
      release();
      e.preventDefault();
      return;
    } else {
      return;
    }
    e.preventDefault();
    show();
  });

  clock.addEventListener('blur', function () {
    if (offsetHours) release();
  });
})();
