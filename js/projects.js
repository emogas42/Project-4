/* ==========================================================================
   projects.js – iOS-style bottom sheets on the Projects page
   - [data-sheet-open="id"] opens <dialog id="id" class="sheet">
   - closes with the X button, Escape, tapping outside, or dragging the
     header down; videos stop when the sheet closes
   - gallery prev/next buttons for mouse users (touch users swipe)
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Open ---- */
  document.querySelectorAll('[data-sheet-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sheet = document.getElementById(btn.getAttribute('data-sheet-open'));
      if (sheet && !sheet.open) sheet.showModal();
    });
  });

  document.querySelectorAll('dialog.sheet').forEach(function (sheet) {
    var head = sheet.querySelector('.sheet__head');

    /* ---- Close (with slide-down animation) ---- */
    function close() {
      if (!sheet.open || sheet.classList.contains('is-closing')) return;
      stopMedia(sheet);
      if (reduceMotion.matches) {
        sheet.close();
        return;
      }
      // keep any drag offset: the slide-down animation continues from there
      sheet.classList.add('is-closing');

      var finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        sheet.removeEventListener('animationend', onEnd);
        clearTimeout(timer);
        sheet.classList.remove('is-closing');
        sheet.close();
      }
      function onEnd(e) {
        if (e.target === sheet && !e.pseudoElement) finish();
      }
      sheet.addEventListener('animationend', onEnd);
      // safety net: close even if no animationend event arrives
      var timer = setTimeout(finish, 400);
    }

    sheet.querySelectorAll('[data-sheet-close]').forEach(function (b) {
      b.addEventListener('click', close);
    });

    // Escape key
    sheet.addEventListener('cancel', function (e) {
      e.preventDefault();
      close();
    });

    // Tap outside: a click whose target is the <dialog> itself hit the backdrop
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) close();
    });

    /* ---- Drag the header down to close ---- */
    var startY = null, dy = 0;

    head.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      startY = e.clientY;
      dy = 0;
      head.setPointerCapture(e.pointerId);
      sheet.style.transition = 'none';
    });

    head.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      dy = Math.max(0, e.clientY - startY);
      sheet.style.transform = 'translateY(' + dy + 'px)';
    });

    function endDrag() {
      if (startY === null) return;
      startY = null;
      sheet.style.transition = 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)';
      if (dy > 110) {
        close();
      } else {
        sheet.style.transform = '';
      }
    }

    head.addEventListener('pointerup', endDrag);
    head.addEventListener('pointercancel', endDrag);

    sheet.addEventListener('close', function () {
      sheet.style.transform = '';
      sheet.style.transition = '';
    });
  });

  /* Stop local videos and YouTube players inside a sheet */
  function stopMedia(root) {
    root.querySelectorAll('video').forEach(function (v) { v.pause(); });
    root.querySelectorAll('.video-embed iframe').forEach(function (f) {
      var src = f.src;
      f.src = src; // reloading the embed stops playback
    });
  }

  /* ---- Gallery buttons ---- */
  document.querySelectorAll('[data-gallery-prev], [data-gallery-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-gallery-prev') || btn.getAttribute('data-gallery-next');
      var g = document.getElementById(id);
      if (!g) return;
      var dir = btn.hasAttribute('data-gallery-next') ? 1 : -1;
      g.scrollBy({ left: dir * g.clientWidth * 0.8, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  });
})();
