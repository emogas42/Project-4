/* ==========================================================================
   game/ui.js – checkpoint banners, the "Collected" list and the summary
   ========================================================================== */
window.LF = window.LF || {};

LF.UI = (function () {
  'use strict';

  var bannerArea = document.getElementById('banners');
  var collected = document.getElementById('collected');
  var empty = document.getElementById('collected-empty');
  var summary = document.getElementById('overlay-summary');
  var summaryTime = document.getElementById('summary-time');
  var progress = document.getElementById('hud-progress');

  var ROBOT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="7" width="14" height="11" rx="2.5"/><path d="M9 11.5h.01M15 11.5h.01"/><path d="M12 7V4M10 4h4"/><path d="M3 11v3M21 11v3"/></svg>';

  /* ---- Banners: one at a time, like iOS notifications ---- */
  var queue = [], showing = false, timers = [];

  function banner(item, number, total) {
    queue.push({ item: item, number: number, total: total });
    if (!showing) next();
  }

  function next() {
    var b = queue.shift();
    if (!b) { showing = false; return; }
    showing = true;

    var el = document.createElement('div');
    el.className = 'banner glass';
    el.innerHTML =
      '<span class="app-icon app-icon--play" aria-hidden="true">' + ROBOT_ICON + '</span>' +
      '<span class="notification__body">' +
        '<span class="banner__meta"></span>' +
        '<span class="banner__title"></span>' +
        '<span class="banner__text"></span>' +
      '</span>';
    el.querySelector('.banner__meta').textContent = 'Checkpoint ' + b.number + ' of ' + b.total;
    el.querySelector('.banner__title').textContent = b.item.title;
    el.querySelector('.banner__text').textContent = b.item.text;
    bannerArea.appendChild(el);

    el.getBoundingClientRect();          // let the start position apply first
    el.classList.add('is-visible');

    timers.push(setTimeout(function () {
      el.classList.remove('is-visible');
      timers.push(setTimeout(function () {
        el.remove();
        next();
      }, 450));
    }, 3200));
  }

  function clearBanners() {
    queue = [];
    timers.forEach(clearTimeout);
    timers = [];
    bannerArea.innerHTML = '';
    showing = false;
  }

  /* ---- Collected list (copies the item from the resume list) ---- */
  function addCollected(item) {
    collected.appendChild(item.el.cloneNode(true));
    empty.hidden = true;
  }

  function setProgress(n, total) {
    progress.textContent = n + ' / ' + total;
  }

  /* ---- Summary: the full resume, with the time when the game was finished ---- */
  function showSummary(timeText) {
    summaryTime.hidden = !timeText;
    summaryTime.textContent = timeText ? 'Finished in ' + timeText : '';
    summary.hidden = false;
    var btn = document.getElementById('btn-again');
    if (btn) btn.focus({ preventScroll: true });
  }

  function hideSummary() {
    summary.hidden = true;
  }

  function reset(total) {
    clearBanners();
    collected.innerHTML = '';
    empty.hidden = false;
    setProgress(0, total);
    hideSummary();
  }

  return {
    banner: banner,
    addCollected: addCollected,
    setProgress: setProgress,
    showSummary: showSummary,
    hideSummary: hideSummary,
    clearBanners: clearBanners,
    reset: reset
  };
})();
