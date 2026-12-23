// Sweep the complete control grid. Find the first positive ground crossing
// independently by bisection, without calling the page's closed-form solution.
const path = require("node:path");
const assert = require("node:assert/strict");
const flight = require(process.argv[2] ? path.resolve(process.argv[2]) : "../reference/motion.js");
const g = 9.8,
  pi = Math.PI;
let cases = 0,
  flights = 0,
  worst = { end: 0, range: 0, peak: 0, position: 0 };
function near(metric, v, ref) {
  const error = Math.abs(v - ref);
  assert.ok(error < 1e-8, metric + " 观测 " + v + "，期望 " + ref);
  worst[metric] = Math.max(worst[metric], error);
}
for (let a = 10; a <= 45; a++)
  for (let i = 12; i <= 48; i++)
    for (let j = 0; j <= 60; j++) {
      const v = i / 2,
        h = j / 10;
      const checked = [];
      for (const theta of [a, 90 - a]) {
        const ux = v * Math.cos((theta * pi) / 180),
          uy = v * Math.sin((theta * pi) / 180);
        const y = (t) => h + (uy - 0.5 * g * t) * t;
        let lo = uy / g,
          hi = 8;
        for (let n = 0; n < 55; n++) {
          const mid = (lo + hi) / 2;
          if (y(mid) > 0) lo = mid;
          else hi = mid;
        }
        const t = (lo + hi) / 2,
          b = flight(theta, v, h, g);
        near("end", b.end, t);
        near("range", b.range, ux * t);
        near("peak", b.peak, y(uy / g));
        near("position", b.at(uy / g).dy, 0);
        for (const r of [0.0, 0.17, 0.5, 0.91]) {
          const p = b.at(r * t);
          near("position", p.x, ux * t * r);
          near("position", p.y, y(r * t));
        }
        assert.equal(b.at(t + 2).y, 0);
        near("range", b.at(t + 2).x, ux * t);
        assert.ok(b.at(t + 2).landed);
        checked.push(b);
        flights++;
      }
      const [A, B] = checked;
      if (a === 45 || j === 0) near("range", A.range, B.range);
      else assert.ok(A.range > B.range);
      assert.ok(B.end >= A.end - 1e-10 && B.peak >= A.peak - 1e-10);
      const mid = A.end + (B.end - A.end) * 0.5;
      if (a !== 45) assert.ok(A.at(mid).landed && !B.at(mid).landed);
      cases++;
    }
assert.equal(cases, 81252);
console.log("PASS  参数组合", cases, "轨迹", flights);
console.log("各量最大绝对误差", JSON.stringify(worst));
console.log("PASS  互余角同射程边界、高台先后顺序、着陆钳制、共同时间与顶点速度");
