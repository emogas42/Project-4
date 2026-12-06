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

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Banners: one at a time, like iOS notifications ---- */
  var queue = [], showing = false, timers = [], flying = [];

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

    // the checkpoint's photo, small on the right side of the banner (keeps the robot visible)
    var photo = null;
    if (b.item.photo) {
      photo = b.item.photo.cloneNode(false);
      photo.className = b.item.photo.className.replace(/resume-item__thumb/g, 'banner__photo');
      photo.removeAttribute('loading');
      el.appendChild(photo);
    }
    bannerArea.appendChild(el);

    el.getBoundingClientRect();          // let the start position apply first
    el.classList.add('is-visible');

    // closes by itself after a few seconds, or at once when tapped / clicked
    var closed = false;
    var autoClose = setTimeout(close, photo ? 4200 : 3200);
    timers.push(autoClose);

    function close() {
      if (closed) return;
      closed = true;
      clearTimeout(autoClose);
      if (photo) flyToCollected(photo, b.item);
      el.classList.remove('is-visible');
      timers.push(setTimeout(function () {
        el.remove();
        next();
      }, 450));
    }

    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();               // no text selection / focus change while driving
      close();
    });
  }

  /* The banner photo fades and flies to its small copy in "Collected".
     If that list is off screen (phones) or motion is reduced, it only fades. */
  function flyToCollected(photo, item) {
    var thumb = item.collectedEl && item.collectedEl.querySelector('.resume-item__thumb');
    if (!thumb) return;
    var from = photo.getBoundingClientRect();
    var to = thumb.getBoundingClientRect();
    var onScreen = to.width > 0 && to.top >= 0 && to.bottom <= window.innerHeight &&
                   to.left >= 0 && to.right <= window.innerWidth;

    if (reduceMotion.matches || !onScreen || !from.width) {
      thumb.classList.remove('is-pending');
      return;
    }

    var fly = photo.cloneNode(false);
    fly.className = photo.className + ' fly-photo';
    fly.setAttribute('alt', '');
    fly.setAttribute('aria-hidden', 'true');
    fly.style.left = from.left + 'px';
    fly.style.top = from.top + 'px';
    fly.style.width = from.width + 'px';
    fly.style.height = from.height + 'px';
    document.body.appendChild(fly);
    photo.style.visibility = 'hidden';      // the copy takes its place
    flying.push(fly);

    fly.getBoundingClientRect();
    fly.classList.add('is-flying');
    fly.style.left = to.left + 'px';
    fly.style.top = to.top + 'px';
    fly.style.width = to.width + 'px';
    fly.style.height = to.height + 'px';

    timers.push(setTimeout(function () {
      thumb.classList.remove('is-pending');
      if (LF.sound) LF.sound.play('collect');   // the photo lands in "Collected"
      fly.remove();
      flying = flying.filter(function (f) { return f !== fly; });
    }, 750));
  }

  function clearBanners() {
    queue = [];
    timers.forEach(clearTimeout);
    timers = [];
    flying.forEach(function (f) { f.remove(); });
    flying = [];
    bannerArea.innerHTML = '';
    showing = false;
    Array.prototype.forEach.call(collected.querySelectorAll('.is-pending'), function (t) {
      t.classList.remove('is-pending');
    });
  }

  /* ---- Collected list (copies the item from the resume list) ---- */
  function addCollected(item) {
    var copy = item.el.cloneNode(true);
    var thumb = copy.querySelector('.resume-item__thumb');
    if (thumb) {
      thumb.classList.add('is-pending');    // appears when the banner photo arrives
      thumb.removeAttribute('loading');
    }
    item.collectedEl = copy;
    collected.appendChild(copy);
    collected.scrollTop = collected.scrollHeight;   // newest item in view (list scrolls on wide screens)
    empty.hidden = true;
  }

  /* Load the checkpoint photos once the page is ready, so banners show them at once */
  function preload() {
    Array.prototype.forEach.call(document.querySelectorAll('#resume-list .resume-item__thumb'), function (img) {
      var i = new Image();
      i.src = img.currentSrc || img.src;
    });
  }
  if (document.readyState === 'complete') preload();
  else window.addEventListener('load', preload);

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

/* ==========================================================================
   Sound effects – on by default, toggled with the speaker button (the choice is
   remembered). Files (Kenney CC0 interface sounds, renamed), in assets/sounds/:
     start.ogg  checkpoint.ogg  collect.ogg  lost.ogg  toggle.ogg
     finish.mp3 ("success" sound from Pixabay / freesound_community)
   An .mp3 with the same name is used where .ogg can't play (older iPhones);
   only finish has one, so there the other sounds stay silent. Sounds only play after a tap
   or key press (Start), as browsers require.
   ========================================================================== */
LF.sound = (function () {
  'use strict';

  var btn = document.getElementById('btn-sound');
  var on = false;
  var cache = {};
  var probe = document.createElement('audio');
  var ext = probe.canPlayType && probe.canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
  var MP3_ONLY = { finish: true };   // sounds that exist only as .mp3

  function play(name) {
    if (!on) return;
    if (!cache[name]) {
      cache[name] = new Audio('assets/sounds/' + name + '.' + (MP3_ONLY[name] ? 'mp3' : ext));
      cache[name].preload = 'auto';
    }
    var a = cache[name].cloneNode();
    a.volume = 0.5;
    var p = a.play();
    if (p && p.catch) p.catch(function () { /* missing file or blocked: stay silent */ });
  }

  function set(value) {
    on = value;
    try { localStorage.setItem('lf-sound', on ? 'on' : 'off'); } catch (e) { /* private mode */ }
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Sound on' : 'Sound off');
  }

  if (btn) {
    var saved = null;
    try { saved = localStorage.getItem('lf-sound'); } catch (e) { /* private mode */ }
    set(saved !== 'off');
    btn.addEventListener('click', function () {
      set(!on);
      if (on) play('toggle');       // a short sample so you know it works
    });
  }

  return { play: play };
})();
