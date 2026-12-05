/* ==========================================================================
   game/checkpoints.js – resume checkpoints along the line
   The texts are NOT written here: they are read from the resume list in
   play.html (#resume-list), which comes from the "Game checkpoints" section
   of MELUMATLARIM.md. The same list is the summary / "Skip game" view.
   ========================================================================== */
window.LF = window.LF || {};

LF.Checkpoints = (function () {
  'use strict';

  var Track = LF.Track;

  var items = Array.prototype.map.call(
    document.querySelectorAll('#resume-list .resume-item'),
    function (li, i, all) {
      // spread evenly along the line, the last one well before the finish
      var s = Track.length * (i + 1) / (all.length + 1);
      var p = Track.at(s);
      var photo = li.querySelector('.resume-item__thumb');   // optional
      return {
        el: li,
        title: li.querySelector('.resume-item__title').textContent.trim(),
        text: li.querySelector('.resume-item__text').textContent.trim(),
        photo: photo,
        collectedEl: null,                                   // its copy in "Collected"
        s: s,
        x: p.x,
        y: p.y,
        collected: false
      };
    });

  function reset() {
    items.forEach(function (c) { c.collected = false; c.collectedEl = null; });
  }

  /* Mark every checkpoint up to distance s as collected; return the new ones */
  function collectUpTo(s) {
    var fresh = [];
    items.forEach(function (c, i) {
      if (!c.collected && s >= c.s) {
        c.collected = true;
        fresh.push(i);
      }
    });
    return fresh;
  }

  function count() {
    return items.filter(function (c) { return c.collected; }).length;
  }

  /* Draw the markers; t (seconds) animates a soft ring on the next one */
  function draw(ctx, t, still) {
    var next = items.findIndex(function (c) { return !c.collected; });
    items.forEach(function (c, i) {
      ctx.save();
      ctx.translate(c.x, c.y);

      if (i === next) {
        var k = still ? 0.5 : (t * 0.8) % 1;
        ctx.strokeStyle = 'rgba(42, 138, 80, ' + (0.5 * (1 - k)).toFixed(3) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 24 + k * 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.shadowColor = 'rgba(31, 35, 40, 0.25)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = c.collected ? '#2a8a50' : '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = c.collected ? '#ffffff' : '#2a8a50';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      if (c.collected) {
        // check mark
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-2, 6);
        ctx.lineTo(9, -6);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#1f2328';
        ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), 0, 1);
      }
      ctx.restore();
    });
  }

  return {
    items: items,
    total: items.length,
    reset: reset,
    collectUpTo: collectUpTo,
    count: count,
    draw: draw
  };
})();
