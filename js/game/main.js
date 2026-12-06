/* ==========================================================================
   game/main.js – Line Follower: game loop, input, camera, rendering
   Uses LF.Track, LF.Robot, LF.Checkpoints and LF.UI.
   ========================================================================== */
(function () {
  'use strict';

  var Track = LF.Track;
  var CP = LF.Checkpoints;
  var UI = LF.UI;
  var stage = document.getElementById('stage');
  var canvas = document.getElementById('game-canvas');
  if (!stage || !canvas) return;
  var ctx = canvas.getContext('2d');

  var el = {
    progress: document.getElementById('hud-progress'),
    time: document.getElementById('hud-time'),
    lost: document.getElementById('line-lost'),
    start: document.getElementById('overlay-start'),
    btnStart: document.getElementById('btn-start'),
    btnSkip: document.getElementById('btn-skip'),
    btnAgain: document.getElementById('btn-again'),
    pause: document.getElementById('overlay-pause'),
    btnContinue: document.getElementById('btn-continue'),
    btnTilt: document.getElementById('btn-tilt')
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- State ---- */
  var robot = new LF.Robot();
  var state = 'ready';          // ready | running | paused | done
  var idx = 0;                  // nearest line point (progress along the line)
  var onLine = true;
  var offTime = 0;              // seconds since the sensor left the line
  var elapsed = 0;
  var cam = { x: 0, y: 0 };
  var view = { w: 0, h: 0, dpr: 1, zoom: 1 };

  function reset() {
    var p = Track.at(40);
    robot.reset(p.x, p.y, p.angle);
    idx = p.i;
    onLine = true;
    offTime = 0;
    elapsed = 0;
    cam.x = robot.x;
    cam.y = robot.y;
    clampCamera();
    el.lost.hidden = true;
    CP.reset();
    UI.reset(CP.total);
    updateHud();
  }

  /* ---- Canvas size: sharp on Retina, follows the stage size ---- */
  function resize() {
    var r = stage.getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, 3);
    view.w = r.width;
    view.h = r.height;
    canvas.width = Math.round(r.width * view.dpr);
    canvas.height = Math.round(r.height * view.dpr);
    // scale by the stage's overall size, so tall phone screens aren't zoomed out too far
    view.zoom = Math.max(0.6, Math.min(1.5, Math.sqrt(view.w * view.h) / 620));
    clampCamera();
    render();
  }

  new ResizeObserver(resize).observe(stage);

  /* ---- Input: keyboard ---- */
  var keys = { left: false, right: false };

  function setKey(e, down) {
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.left = down;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.right = down;
    else return;
    if (state === 'running') e.preventDefault();   // don't scroll the page
  }

  window.addEventListener('keydown', function (e) { setKey(e, true); });
  window.addEventListener('keyup', function (e) { setKey(e, false); });
  window.addEventListener('blur', function () { keys.left = keys.right = false; });

  /* ---- Input: touch buttons (hold to steer) ---- */
  var touch = { left: false, right: false };

  document.querySelectorAll('.touch-btn').forEach(function (btn) {
    var side = btn.getAttribute('data-steer') === '-1' ? 'left' : 'right';
    function on(e) {
      e.preventDefault();
      touch[side] = true;
      btn.classList.add('is-active');
      if (btn.setPointerCapture) btn.setPointerCapture(e.pointerId);
    }
    function off() {
      touch[side] = false;
      btn.classList.remove('is-active');
    }
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointercancel', off);
    btn.addEventListener('lostpointercapture', off);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  /* ---- Input: tilt (optional; iOS asks for permission after a tap) ---- */
  var tilt = { on: false, value: 0 };
  var canTilt = 'DeviceOrientationEvent' in window && window.matchMedia('(pointer: coarse)').matches;

  function onOrientation(e) {
    var angle = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    // left/right tilt in the way the phone is currently held
    var t = angle === 90 ? e.beta : angle === -90 || angle === 270 ? -e.beta :
            angle === 180 ? -e.gamma : e.gamma;
    if (t == null) return;
    var dead = 3;
    t = Math.abs(t) < dead ? 0 : t - Math.sign(t) * dead;
    tilt.value = Math.max(-1, Math.min(1, t / 20));
  }

  function enableTilt() {
    function go() {
      window.addEventListener('deviceorientation', onOrientation);
      tilt.on = true;
      el.btnTilt.textContent = 'Tilt on';
      el.btnTilt.setAttribute('aria-pressed', 'true');
    }
    if (tilt.on) {
      window.removeEventListener('deviceorientation', onOrientation);
      tilt.on = false;
      tilt.value = 0;
      el.btnTilt.textContent = 'Enable tilt';
      el.btnTilt.setAttribute('aria-pressed', 'false');
      return;
    }
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then(function (r) {
        if (r === 'granted') go();
        else el.btnTilt.textContent = 'Tilt not allowed';
      }).catch(function () { el.btnTilt.textContent = 'Tilt not available'; });
    } else {
      go();
    }
  }

  if (canTilt) {
    el.btnTilt.hidden = false;
    el.btnTilt.setAttribute('aria-pressed', 'false');
    el.btnTilt.addEventListener('click', enableTilt);
  }

  function steerInput() {
    var s = 0;
    if (keys.left || touch.left) s -= 1;
    if (keys.right || touch.right) s += 1;
    if (!s && tilt.on) s = tilt.value;   // buttons and keys win over tilt
    return s;
  }

  /* ---- Update ---- */
  function update(dt, realDt) {
    elapsed += realDt;              // the timer uses real time, even on slow frames

    var sensor = robot.sensor();
    var near = Track.nearest(sensor.x, sensor.y, idx, 60);
    onLine = near.d < Track.LINE_W / 2 + 4;
    if (onLine) {
      idx = near.i;
      offTime = 0;
    } else {
      if (offTime < 0.3 && offTime + dt >= 0.3 && LF.sound) LF.sound.play('lost');
      offTime += dt;
    }
    el.lost.hidden = offTime < 0.3;

    robot.update(dt, steerInput(), onLine, Track.WORLD);

    // checkpoints: collected when the robot's progress along the line passes them
    var s = Track.pts[idx].s;
    CP.collectUpTo(s).forEach(function (i) {
      var item = CP.items[i];
      UI.banner(item, i + 1, CP.total);
      UI.addCollected(item);
      UI.setProgress(CP.count(), CP.total);
      if (LF.sound) LF.sound.play('checkpoint');
    });

    // finish line
    if (s >= Track.length - 30) finish();

    // camera follows the robot, looking a little ahead
    var tx = robot.x + Math.cos(robot.angle) * 60;
    var ty = robot.y + Math.sin(robot.angle) * 60;
    var k = reduceMotion.matches ? 1 : Math.min(1, dt * 4);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
    clampCamera();

    updateHud();
  }

  /* keep the view inside the mat when the mat is bigger than the view */
  function clampCamera() {
    var hw = view.w / 2 / view.zoom, hh = view.h / 2 / view.zoom;
    var W = Track.WORLD.w, H = Track.WORLD.h, m = 40;
    cam.x = W + 2 * m > 2 * hw ? Math.max(hw - m, Math.min(W + m - hw, cam.x)) : W / 2;
    cam.y = H + 2 * m > 2 * hh ? Math.max(hh - m, Math.min(H + m - hh, cam.y)) : H / 2;
  }

  function formatTime(t) {
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function updateHud() {
    el.time.textContent = formatTime(elapsed);
  }

  /* ---- Render ---- */
  function render() {
    if (!view.w) return;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);
    ctx.save();
    ctx.translate(view.w / 2, view.h / 2);
    ctx.scale(view.zoom, view.zoom);
    ctx.translate(-cam.x, -cam.y);

    Track.draw(ctx);

    // when the line is lost for a moment, show where it is
    if (offTime > 1.2) {
      var p = Track.pts[idx];
      ctx.save();
      ctx.setLineDash([8, 10]);
      ctx.strokeStyle = 'rgba(0, 88, 196, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(robot.x, robot.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }

    CP.draw(ctx, elapsed, reduceMotion.matches);
    robot.draw(ctx, onLine);
    ctx.restore();
  }

  /* ---- Loop ---- */
  var last = 0, raf = 0;

  function frame(now) {
    var real = Math.min(0.25, (now - last) / 1000 || 0);  // big gaps = tab was away
    var dt = Math.min(0.05, real);                         // physics step stays small
    last = now;
    if (state === 'running') update(dt, real);
    render();
    raf = state === 'running' ? requestAnimationFrame(frame) : 0;
  }

  function start() {
    reset();
    if (LF.sound) LF.sound.play('start');
    state = 'running';
    el.start.hidden = true;
    el.pause.hidden = true;
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function finish() {
    state = 'done';
    el.lost.hidden = true;
    keys.left = keys.right = false;
    if (LF.sound) LF.sound.play('finish');
    // let the last banner be read for a moment, then show the full resume
    setTimeout(function () {
      UI.clearBanners();
      UI.showSummary(formatTime(elapsed));
    }, 1200);
  }

  /* Skip: stop the game and show the whole resume right away */
  function skip() {
    state = 'done';
    el.start.hidden = true;
    el.pause.hidden = true;
    el.lost.hidden = true;
    UI.clearBanners();
    UI.showSummary(null);
    stage.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
  }

  /* ---- Pause when the tab is hidden; continue with a tap ---- */
  function pause() {
    if (state !== 'running') return;
    state = 'paused';
    keys.left = keys.right = touch.left = touch.right = false;
    el.pause.hidden = false;
  }

  function resume() {
    if (state !== 'paused') return;
    state = 'running';
    el.pause.hidden = true;
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pause();
  });
  el.btnContinue.addEventListener('click', resume);

  el.btnStart.addEventListener('click', start);
  el.btnAgain.addEventListener('click', start);
  el.btnSkip.addEventListener('click', skip);

  reset();
  resize();

  // expose a little for the other game files (checkpoints/ui come in step 2)
  LF.game = { start: start, state: function () { return state; }, robot: robot };
})();
