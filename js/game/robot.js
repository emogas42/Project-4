/* ==========================================================================
   game/robot.js – the robot: movement, steering and drawing (top-down)
   It drives forward by itself; steer is -1 (left) … 1 (right).
   On the line it drives at full speed, off the line it slows down.
   ========================================================================== */
window.LF = window.LF || {};

LF.Robot = (function () {
  'use strict';

  var SPEED_ON = 150;       // units per second on the line
  var SPEED_OFF = 55;       // off the line
  var TURN = 2.6;           // radians per second at full steer
  var SENSOR = 28;          // color sensor distance in front of the center

  function Robot() {
    this.reset(0, 0, 0);
  }

  Robot.prototype.reset = function (x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 0;
    this.wheel = 0;          // wheel tread animation phase
  };

  /* Where the color sensor is (used for line detection) */
  Robot.prototype.sensor = function () {
    return {
      x: this.x + Math.cos(this.angle) * SENSOR,
      y: this.y + Math.sin(this.angle) * SENSOR
    };
  };

  Robot.prototype.update = function (dt, steer, onLine, bounds) {
    var target = onLine ? SPEED_ON : SPEED_OFF;
    this.speed += (target - this.speed) * Math.min(1, dt * 3);
    this.angle += steer * TURN * dt;
    this.x += Math.cos(this.angle) * this.speed * dt;
    this.y += Math.sin(this.angle) * this.speed * dt;
    // stay on the mat
    this.x = Math.max(30, Math.min(bounds.w - 30, this.x));
    this.y = Math.max(30, Math.min(bounds.h - 30, this.y));
    this.wheel = (this.wheel + this.speed * dt * 0.25) % 6;
  };

  /* Draw facing +x; sensorOn lights the sensor red like the EV3 color sensor */
  Robot.prototype.draw = function (ctx, sensorOn) {
    var rr = LF.Track.roundRect;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // soft shadow
    ctx.fillStyle = 'rgba(31, 35, 40, 0.14)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 30, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // wheels with moving tread marks
    [-1, 1].forEach(function (side) {
      ctx.fillStyle = '#2b2f36';
      rr(ctx, -15, side * 22 - 5, 30, 10, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var tx = -13 + this.wheel; tx < 14; tx += 6) {
        ctx.moveTo(tx, side * 22 - 4);
        ctx.lineTo(tx, side * 22 + 4);
      }
      ctx.stroke();
    }, this);

    // rear caster
    ctx.fillStyle = '#9aa5b1';
    ctx.beginPath();
    ctx.arc(-19, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    // body (EV3 brick)
    ctx.fillStyle = '#fbfbfc';
    ctx.strokeStyle = '#c3cad2';
    ctx.lineWidth = 1.5;
    rr(ctx, -20, -17, 38, 34, 8);
    ctx.fill();
    ctx.stroke();

    // screen
    ctx.fillStyle = '#dbe5ee';
    ctx.strokeStyle = '#9aa5b1';
    rr(ctx, -13, -9, 15, 18, 3);
    ctx.fill();
    ctx.stroke();

    // center button
    ctx.fillStyle = '#5b6b82';
    rr(ctx, 5, -4, 8, 8, 2);
    ctx.fill();

    // sensor arm + color sensor
    ctx.fillStyle = '#3a4048';
    rr(ctx, 16, -4, 12, 8, 2);
    ctx.fill();
    ctx.fillStyle = sensorOn ? '#ff4a3d' : '#8b949e';
    if (sensorOn) {
      ctx.shadowColor = 'rgba(255, 74, 61, 0.8)';
      ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.arc(SENSOR, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  return Robot;
})();
