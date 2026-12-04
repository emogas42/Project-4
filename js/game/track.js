/* ==========================================================================
   game/track.js – the game mat, the black line and line detection
   The line is a smooth curve (Catmull-Rom) through control points, resampled
   into points SPACING units apart. Each point knows its distance along the
   line (s), so progress and checkpoints are just distances.
   ========================================================================== */
window.LF = window.LF || {};

LF.Track = (function () {
  'use strict';

  var WORLD = { w: 2400, h: 1500 };   // size of the mat in world units
  var LINE_W = 36;                     // width of the black line
  var SPACING = 6;                     // distance between sampled points

  // Path across the mat: start bottom-left, finish top-right
  var CONTROL = [
    [180, 1320], [480, 1320], [790, 1230], [950, 980], [820, 720],
    [520, 640], [340, 430], [480, 210], [840, 170], [1140, 330],
    [1260, 640], [1210, 960], [1360, 1260], [1720, 1320], [2020, 1160],
    [2070, 860], [1820, 660], [1860, 360], [2180, 220]
  ];

  /* Catmull-Rom point between p1 and p2 */
  function catmull(p0, p1, p2, p3, t) {
    var t2 = t * t, t3 = t2 * t;
    function c(i) {
      return 0.5 * (2 * p1[i] + (-p0[i] + p2[i]) * t +
        (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 +
        (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3);
    }
    return [c(0), c(1)];
  }

  /* Build the curve, then resample it at an even spacing */
  function build() {
    var raw = [];
    var n = CONTROL.length;
    for (var i = 0; i < n - 1; i++) {
      var p0 = CONTROL[Math.max(i - 1, 0)], p1 = CONTROL[i];
      var p2 = CONTROL[i + 1], p3 = CONTROL[Math.min(i + 2, n - 1)];
      for (var k = 0; k < 40; k++) raw.push(catmull(p0, p1, p2, p3, k / 40));
    }
    raw.push(CONTROL[n - 1]);

    var pts = [{ x: raw[0][0], y: raw[0][1], s: 0 }];
    var carry = 0;
    for (var j = 1; j < raw.length; j++) {
      var ax = raw[j - 1][0], ay = raw[j - 1][1];
      var dx = raw[j][0] - ax, dy = raw[j][1] - ay;
      var seg = Math.hypot(dx, dy);
      var d = SPACING - carry;
      while (d <= seg) {
        pts.push({ x: ax + dx * d / seg, y: ay + dy * d / seg, s: pts.length * SPACING });
        d += SPACING;
      }
      carry = seg - (d - SPACING);
    }
    return pts;
  }

  var pts = build();
  var length = pts[pts.length - 1].s;

  /* Nearest line point to (x, y), searching only near index `from`
     (so the robot can't jump to another part of the track) */
  function nearest(x, y, from, range) {
    var lo = Math.max(0, from - range), hi = Math.min(pts.length - 1, from + range);
    var best = from, bestD = Infinity;
    for (var i = lo; i <= hi; i++) {
      var dx = pts[i].x - x, dy = pts[i].y - y;
      var d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = i; }
    }
    return { i: best, d: Math.sqrt(bestD) };
  }

  /* Point and direction at distance s along the line */
  function at(s) {
    var i = Math.max(0, Math.min(pts.length - 1, Math.round(s / SPACING)));
    var a = pts[Math.max(i - 2, 0)], b = pts[Math.min(i + 2, pts.length - 1)];
    return { x: pts[i].x, y: pts[i].y, angle: Math.atan2(b.y - a.y, b.x - a.x), i: i };
  }

  /* ---- Drawing ---- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* A strip across the line at distance s (start / finish) */
  function strip(ctx, s, checkered) {
    var p = at(s);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    var half = LINE_W * 1.4, depth = 14;
    if (checkered) {
      var cell = 7;
      for (var yy = -half; yy < half; yy += cell) {
        for (var xx = -depth / 2, c = 0; xx < depth / 2; xx += cell, c++) {
          ctx.fillStyle = ((Math.round((yy + half) / cell) + c) % 2) ? '#1d1f22' : '#ffffff';
          ctx.fillRect(xx, yy, cell, cell);
        }
      }
    } else {
      ctx.fillStyle = '#2a8a50';
      ctx.fillRect(-3, -half, 6, half * 2);
    }
    ctx.restore();
  }

  function draw(ctx) {
    // mat
    ctx.save();
    ctx.shadowColor = 'rgba(60, 80, 105, 0.18)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 10;
    roundRect(ctx, 0, 0, WORLD.w, WORLD.h, 36);
    ctx.fillStyle = '#f7f6f2';
    ctx.fill();
    ctx.restore();

    // faint grid, like a printed mat
    ctx.save();
    roundRect(ctx, 0, 0, WORLD.w, WORLD.h, 36);
    ctx.clip();
    ctx.strokeStyle = 'rgba(31, 35, 40, 0.05)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var gx = 100; gx < WORLD.w; gx += 100) { ctx.moveTo(gx, 0); ctx.lineTo(gx, WORLD.h); }
    for (var gy = 100; gy < WORLD.h; gy += 100) { ctx.moveTo(0, gy); ctx.lineTo(WORLD.w, gy); }
    ctx.stroke();
    ctx.restore();

    // the black line
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineWidth = LINE_W;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1d1f22';
    ctx.stroke();

    strip(ctx, 24, false);              // start
    strip(ctx, length - 10, true);      // finish
  }

  return {
    WORLD: WORLD,
    LINE_W: LINE_W,
    SPACING: SPACING,
    pts: pts,
    length: length,
    nearest: nearest,
    at: at,
    draw: draw,
    roundRect: roundRect
  };
})();
