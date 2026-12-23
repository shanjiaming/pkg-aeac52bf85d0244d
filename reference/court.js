"use strict";
(() => {
  const el = (id) => document.getElementById(id);
  const lab = window.LAB;
  const params = ["angle", "speed", "height"],
    events = Array.from(el("events").querySelectorAll("button"));
  const colors = ["#de6029", "#087962"],
    letters = ["A", "B"];
  const fmt = (v) => (Math.abs(v) < 0.00000001 ? 0 : v).toFixed(2);
  const EPS = 1e-9;
  let balls = [],
    time = 0,
    running = false,
    frame = 0,
    last = 0,
    layout,
    keys = {},
    previews = [];
  function range(input) {
    const v = ((+input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--p", v + "%");
  }
  function select(id) {
    const preset = lab.experiments.find((x) => x.id === id);
    for (const k of params) el(k).value = preset[k];
    setConditions();
  }
  function setConditions() {
    pause();
    time = 0;
    const [a, v, h] = params.map((k) => +el(k).value);
    balls = [flight(a, v, h, lab.gravity), flight(90 - a, v, h, lab.gravity)];
    for (const k of params) range(el(k));
    el("angleRead").textContent = a + "°";
    el("speedRead").innerHTML = v.toFixed(1) + "<span>m/s</span>";
    el("heightRead").innerHTML = h.toFixed(1) + "<span>m</span>";
    el("comp").textContent = 90 - a + "°";
    balls.forEach((b, i) => {
      el("label" + letters[i]).textContent = b.theta + "°";
      el("arm" + letters[i]).setAttribute("d", `M5 40l${(36 * b.u) / v} ${(-36 * b.w) / v}`);
    });
    keys = { aPeak: balls[0].apex, bPeak: balls[1].apex, aEnd: balls[0].end, bEnd: balls[1].end };
    el("end").textContent = " / " + fmt(keys.bEnd);
    Array.from(el("examples").children).forEach((btn, i) => {
      const p = lab.experiments[i];
      btn.setAttribute("aria-pressed", String(params.every((k) => p[k] === +el(k).value)));
    });
    const diff = balls[0].range - balls[1].range;
    el("delta").textContent =
      Math.abs(diff) < EPS
        ? a === 45
          ? "两条轨迹完全重合"
          : "落点相同，相差 0.00 m"
        : "A 球多飞 " + (diff < 0.005 ? "不足 0.01" : fmt(diff)) + " m";
    drawField();
  }
  function spacing(amount) {
    const f = 10 ** Math.floor(Math.log10(amount));
    return [1, 2, 2.5, 5, 10].find((k) => k * f >= amount) * f;
  }
  // Draw the court in metres at the same scale in x and y.
  function drawField() {
    if (!balls.length) return;
    const box = el("graphic");
    const width = box.clientWidth,
      height = box.clientHeight;
    if (!width || !height) return;
    const small = width < 510,
      left = small ? 38 : 55,
      right = small ? 24 : 42,
      base = height - (small ? 39 : 46);
    const margin = small ? 33 : 35;
    const maxX = Math.max(...balls.map((b) => b.range)),
      maxY = Math.max(...balls.map((b) => b.peak));
    const scale = Math.min((width - left - right) / maxX, (base - margin) / maxY);
    const X = (x) => left + x * scale,
      Y = (y) => base - y * scale;
    layout = { X, Y, width, height, base, scale, small };
    const court = el("court");
    court.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const dx = spacing((small ? 46 : 68) / scale),
      dy = spacing((small ? 36 : 48) / scale);
    const sunX = width * 0.84,
      sunY = height * 0.22;
    let html = `<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#edf5ed"/><stop offset="1" stop-color="#f8f7e7"/></linearGradient>
 <pattern id="sod" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#89a798" opacity=".38"/></pattern>
 <radialGradient id="o" cx=".32" cy=".24" r=".76"><stop stop-color="#ffb36c"/><stop offset=".44" stop-color="#f67c35"/><stop offset="1" stop-color="#b84218"/></radialGradient>
 <radialGradient id="j" cx=".32" cy=".24" r=".76"><stop stop-color="#9de6c4"/><stop offset=".4" stop-color="#2baf86"/><stop offset="1" stop-color="#096051"/></radialGradient>
 </defs>
 <rect width="100%" height="100%" fill="url(#sky)"/>
 <circle cx="${sunX}" cy="${sunY}" r="${small ? 21 : 32}" fill="#f9dca1" opacity=".63"/>
 <path d="M0 ${base - 44} Q${width * 0.1} ${base - 102} ${width * 0.31} ${base - 39} T${width * 0.66} ${base - 55} T${width} ${base - 70} V${base} H0Z" fill="#dcece0"/>
 <path d="M0 ${base - 31} Q${width * 0.15} ${base - 56} ${width * 0.3} ${base - 18} Q${width * 0.54} ${base + 1} ${width * 0.77} ${base - 53} T${width} ${base - 38} V${base}H0Z" fill="#cbdfce"/>
 <path d="M0 ${base - 14} Q${width * 0.44} ${base - 59} ${width * 0.6} ${base - 26} T${width} ${base - 18} V${base}H0Z" fill="#b5d1bd"/>
 <rect y="${base}" width="100%" height="100%" fill="#f8fbf5"/>
 <rect y="${base}" width="100%" height="7" fill="url(#sod)"/>
 <g font-size="${small ? 10 : 12}" fill="#41685d">`;
    const grid = 'stroke="#799e91" stroke-dasharray="3 5" stroke-opacity=".36"';
    function round(n) {
      return Number(n.toFixed(2));
    }
    for (let x = 0; X(x) < width - 30; x += dx) {
      const u = X(x);
      if (x) html += `<path d="M${u} 15V${base}" ${grid}/>`;
      html += `<path d="M${u} ${base}v8" stroke="#5b8476"/><text x="${u}" y="${base + 25}" text-anchor="middle">${round(x)}</text>`;
    }
    for (let y = dy; Y(y) > 29; y += dy)
      html += `<path d="M${left} ${Y(y)}H${width - 9}" ${grid}/><text x="${left - 9}" y="${Y(y) + 4}" text-anchor="end">${round(y)}</text>`;
    html += `<text x="${left - 7}" y="12" text-anchor="end">m</text><text x="${width - 5}" y="${base + 25}" text-anchor="end">m</text>
 </g><path d="M${left} 8V${base}H${width - 5}" fill="none" stroke="#678977" stroke-width="1.25"/>`;
    if (balls[0].height > 0)
      html += `<rect x="${left - 8}" y="${Y(balls[0].height)}" width="16" height="${scale * balls[0].height}" rx="2" fill="#719482"/><path d="M${left - 13} ${Y(balls[0].height)}h26" stroke="#193f35" stroke-width="4" stroke-linecap="round"/>`;
    // Exact quadratic Bézier with time as the curve parameter.
    previews = balls.map((b, i) => {
      const px = X(b.u * b.apex),
        py = Y(b.peak);
      const duplicate = balls[0].theta === 45;
      let d = `<path d="${curve(b, b.end)}" stroke="${colors[i]}" fill="none" stroke-width="2.5" stroke-dasharray="6 6" stroke-dashoffset="${i && duplicate ? 6 : 0}" opacity=".88"/>`;
      if (!duplicate || i === 1) {
        d += `<circle cx="${px}" cy="${py}" r="4" stroke="${colors[i]}" fill="white" stroke-width="2"/>`;
        if (i === 1 || py - Y(balls[1].peak) > 35)
          d += `<text x="${Math.max(px, 62)}" y="${py - 11}" font-weight="660" text-anchor="middle" fill="${colors[i]}" font-size="${small ? 11 : 13}">${duplicate ? "A / B" : letters[i]} · ${fmt(b.peak)} m</text>`;
      }
      d += `<path d="M${X(b.range)} ${Y(0) - 7}v14" stroke="${colors[i]}" stroke-width="3" stroke-linecap="round"/>`;
      return d;
    });
    court.innerHTML = html + '<g id="predicted">' + previews.join("") + '</g><g id="traveled"></g>';
    render();
  }
  function curve(b, t) {
    const { X, Y } = layout,
      p = b.at(t);
    return `M${X(0)} ${Y(b.height)} Q${X(p.x / 2)} ${Y(b.height + (b.w * p.t) / 2)} ${X(p.x)} ${Y(p.y)}`;
  }
  function render() {
    if (!layout) return;
    const { X, Y, width, height, small } = layout;
    const pts = balls.map((b) => b.at(time));
    const same = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) < EPS;
    const done = time >= keys.bEnd;
    const size = small ? 7 : 9;
    let html = "",
      spheres = "",
      arrows = "";
    pts.forEach((p, i) => {
      const b = balls[i],
        x = X(p.x),
        y = Y(p.y),
        radius = size + (same && i === 0 ? 4 : 0);
      const solid = balls[0].theta === 45 && i === 0 ? 5 : 3;
      if (time > 0)
        html += `<path d="${curve(b, time)}" stroke="${colors[i]}" stroke-width="${solid}" stroke-linecap="round" fill="none"/>`;
      spheres += `<circle id="ball${i}" cx="${x}" cy="${y}" r="${radius}" fill="url(#${i === 0 ? "o" : "j"})" stroke="#fff" stroke-width="1.6"/>`;
      if (el("arrows").checked && !p.landed) {
        const angle = (Math.atan2(-p.dy, p.dx) * 180) / Math.PI;
        const len = Math.min(small ? 34 : 45, width - x - 6, p.dy > 0 ? y - 4 : height - y - 6);
        arrows += `<path transform="translate(${x} ${y}) rotate(${angle})" fill="none" stroke="${colors[i]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M0 0H${len}l-6 -4 M${len} 0l-6 4"/>`;
      }
    });
    el("predicted").style.display = el("guide").checked ? "" : "none";
    el("traveled").innerHTML = html + arrows + spheres;
    el("time").textContent = fmt(time);
    el("clock").value = Math.round((10000 * time) / keys.bEnd);
    el("clock").setAttribute("aria-valuetext", fmt(time) + " 秒");
    range(el("clock"));
    const msg = done
      ? "均已落地"
      : time <= 0
        ? running
          ? "正在发球"
          : "等待发球"
        : pts[0].landed
          ? "A 已落地"
          : running
            ? "飞行中"
            : "已暂停";
    el("stage").textContent = msg;
    el("stage").dataset.run = running;
    el("play").querySelector("span").textContent = running
      ? "暂停"
      : done
        ? "重播"
        : time > 0
          ? "继续"
          : "抛出";
    el("play")
      .querySelector("path")
      .setAttribute("d", running ? "M5 3H9V17H5Z M12 3H16V17H12Z" : "M6 3.5L17 10 6 16.5Z");
    for (const button of events)
      button.setAttribute("aria-pressed", String(Math.abs(keys[button.dataset.evt] - time) < EPS));
    for (let i = 0; i < 2; i++) {
      const b = balls[i],
        p = pts[i];
      el("deg" + i).textContent = b.theta + "°";
      [p.x, p.y, b.peak, b.end, b.range].forEach((v, j) => (el("n" + i + j).textContent = fmt(v)));
    }
  }
  function pause() {
    running = false;
    cancelAnimationFrame(frame);
  }
  function seek(t) {
    pause();
    time = Math.min(keys.bEnd, Math.max(0, t));
    render();
  }
  function tick(stamp) {
    if (!running) return;
    time = Math.min(keys.bEnd, time + (Math.max(0, stamp - last) / 1000) * +el("speedRate").value);
    last = stamp;
    if (time >= keys.bEnd) pause();
    render();
    if (running) frame = requestAnimationFrame(tick);
  }
  el("play").onclick = () => {
    if (running) {
      pause();
      render();
      return;
    }
    if (time >= keys.bEnd) time = 0;
    running = true;
    last = performance.now();
    render();
    frame = requestAnimationFrame(tick);
  };
  el("rewind").onclick = () => seek(0);
  el("clock").oninput = () => seek((+el("clock").value / 10000) * keys.bEnd);
  events.forEach((b) => (b.onclick = () => seek(keys[b.dataset.evt])));
  el("guide").onchange = el("arrows").onchange = render;
  el("reset").onclick = () => {
    el("guide").checked = true;
    el("arrows").checked = false;
    el("speedRate").value = "1";
    select("flat");
  };
  el("read").onclick = () => {
    pause();
    render();
    el("method").showModal();
  };
  el("close").onclick = () => el("method").close();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pause();
      render();
    }
  });
  for (const p of lab.experiments) {
    const b = document.createElement("button");
    b.textContent = p.label;
    b.id = p.id;
    b.onclick = () => select(p.id);
    el("examples").append(b);
  }
  for (const key of params) {
    const input = el(key);
    [input.min, input.max, input.step] = lab.limits[key];
    input.oninput = setConditions;
  }
  const units = ["m", "m", "m", "s", "m"];
  const titles = [...document.querySelectorAll("thead th")].slice(1).map((c) => c.textContent);
  el("rows").innerHTML = letters
    .map(
      (l, i) =>
        `<tr><td><div class="key ${l.toLowerCase()}"><i>${l}</i><span id="deg${i}"></span></div></td>${titles.map((t, j) => `<td data-name="${t}"><span><span id="n${i}${j}"></span> <small>${units[j]}</small></span></td>`).join("")}</tr>`,
    )
    .join("");
  select("flat");
  new ResizeObserver(drawField).observe(el("graphic"));
})();
