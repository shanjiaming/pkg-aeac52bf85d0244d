"use strict";
// A pure model shared by the browser and the optional numerical test.
function flight(theta, speed, height, g = 9.8) {
  const rad = (theta * Math.PI) / 180;
  const u = speed * Math.cos(rad),
    w = speed * Math.sin(rad);
  const apex = w / g,
    end = (w + Math.sqrt(w * w + 2 * g * height)) / g;
  const peak = height + (w * w) / (2 * g),
    range = u * end;
  function at(seconds) {
    const t = Math.max(0, Math.min(end, seconds)),
      landed = t >= end;
    return {
      x: u * t,
      y: landed ? 0 : Math.max(0, height + w * t - (g * t * t) / 2),
      dx: landed ? 0 : u,
      dy: landed ? 0 : w - g * t,
      t,
      landed,
    };
  }
  return { theta, speed, height, g, u, w, apex, end, peak, range, at };
}
if (typeof module !== "undefined") module.exports = flight;
