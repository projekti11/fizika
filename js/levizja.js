/* Tema 4: Lëvizja drejtvizore */
(function () {
  "use strict";
  var css = Lab.css, fmt = Lab.fmt, num = Lab.num, $ = Lab.$;
  var LEN = 2.0, GATES = [0.5, 1.0, 1.5, 2.0], STROBE = 0.5;

  function drawCar(ctx, x, yGround, color, wheelRot, alpha) {
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    var w = 46, h = 16, r = 6;
    ctx.fillStyle = color;
    Lab.rr(ctx, x - w / 2, yGround - r - h - 2, w, h, 5); ctx.fill();
    Lab.rr(ctx, x - w / 2 + 10, yGround - r - h - 12, w - 22, 12, 4); ctx.fill();
    ctx.fillStyle = css("--card"); ctx.globalAlpha *= 0.6;
    Lab.rr(ctx, x - w / 2 + 14, yGround - r - h - 9, w - 30, 6, 2); ctx.fill();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    [x - w / 2 + 10, x + w / 2 - 10].forEach(function (wx) {
      ctx.fillStyle = css("--ink"); ctx.beginPath(); ctx.arc(wx, yGround - r, r, 0, 7); ctx.fill();
      ctx.strokeStyle = css("--card"); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(wx, yGround - r); ctx.lineTo(wx + Math.cos(wheelRot) * (r - 1.5), yGround - r + Math.sin(wheelRot) * (r - 1.5)); ctx.stroke();
    });
    ctx.restore();
  }
  Lab.icons.makina = function (ctx, w) {
    var s = w / 56;
    ctx.save(); ctx.scale(s, s);
    ctx.strokeStyle = css("--muted"); ctx.lineWidth = 2; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(2, 22); ctx.lineTo(12, 22); ctx.moveTo(2, 30); ctx.lineTo(10, 30); ctx.stroke(); ctx.setLineDash([]);
    drawCar(ctx, 34, 44, css("--accent"), 0.6);
    ctx.restore();
  };

  /* ---------- Model ---------- */
  var P = { mode: "u", v: 0.5, v0: 0, a: 0.4 };
  function xAt(t) { return P.mode === "u" ? P.v * t : P.v0 * t + P.a * t * t / 2; }
  function vAt(t) { return P.mode === "u" ? P.v : P.v0 + P.a * t; }
  function tAtX(x) {
    if (P.mode === "u") return x / P.v;
    return P.a > 0 ? (-P.v0 + Math.sqrt(P.v0 * P.v0 + 2 * P.a * x)) / P.a : x / P.v0;
  }
  function tEnd() { return tAtX(LEN); }

  /* ---------- Simulation ---------- */
  var simT = 0;
  function color() { return css(P.mode === "u" ? "--accent" : "--series2"); }
  function draw(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    var x0 = 36, x1 = W - 34, ground = 112;
    var X = function (x) { return x0 + (x1 - x0) * x / LEN; };
    var ink = css("--ink"), muted = css("--muted"), line = css("--line"), col = color();
    var te = tEnd(), xNow = xAt(simT);
    // surface and ruler
    ctx.fillStyle = line; ctx.fillRect(x0 - 26, ground, x1 - x0 + 52, 3);
    ctx.strokeStyle = muted; ctx.fillStyle = muted; ctx.lineWidth = 1;
    ctx.font = Lab.font("--f-mono", "", 11, "monospace"); ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (var k = 0; k <= 20; k++) {
      var xm = k * 0.1, major = k % 5 === 0;
      ctx.beginPath(); ctx.moveTo(X(xm), ground + 3); ctx.lineTo(X(xm), ground + (major ? 12 : 7)); ctx.stroke();
      if (major) ctx.fillText(fmt(xm, 1) + " m", X(xm), ground + 15);
    }
    // timing gates
    ctx.textBaseline = "alphabetic";
    GATES.forEach(function (g) {
      var gx = X(g), passed = simT > 0 && xNow >= g - 1e-9;
      ctx.strokeStyle = passed ? col : line; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, ground - 56); ctx.lineTo(gx, ground); ctx.stroke();
      if (passed) {
        ctx.fillStyle = col; ctx.font = Lab.font("--f-mono", "600", 12, "monospace"); ctx.textAlign = "center";
        ctx.fillText(fmt(tAtX(g)) + " s", gx, ground - 62);
      }
    });
    // stroboscope: where the car was every 0.5 s
    for (var ts = STROBE; ts < simT - 1e-9; ts += STROBE) {
      var sx = X(xAt(ts));
      drawCar(ctx, sx, ground, col, 0, 0.16);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sx, ground + 36, 3, 0, 7); ctx.fill();
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(0), ground + 36, 3, 0, 7); ctx.fill();
    ctx.fillStyle = muted; ctx.font = Lab.font("--f-mono", "", 10.5, "monospace"); ctx.textAlign = "left";
    ctx.fillText("pikat: pozicioni çdo 0,5 s", x0 - 26, ground + 52);
    drawCar(ctx, X(xNow), ground, col, xNow / 0.012, 1);

    // graphs x–t and v–t
    var top = 196, gh = H - top - 40, wide = W >= 560;
    var vMax = Math.max(vAt(te), vAt(0), 0.1) * 1.2;
    var r1, r2;
    if (wide) {
      var gw = (W - 58 - 58 - 20) / 2;
      r1 = { x: 58, y: top, w: gw, h: gh }; r2 = { x: 58 + gw + 58, y: top, w: gw, h: gh };
    } else {
      var hh = (gh - 44) / 2;
      r1 = { x: 54, y: top, w: W - 54 - 18, h: hh }; r2 = { x: 54, y: top + hh + 44, w: W - 54 - 18, h: hh };
    }
    var a1 = Lab.canvasAxes(ctx, r1, te, LEN, "t (s)", "x (m)");
    var a2 = Lab.canvasAxes(ctx, r2, te, vMax, "t (s)", "v (m/s)");
    if (simT > 0) {
      ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      [[a1, xAt], [a2, vAt]].forEach(function (pair) {
        ctx.beginPath();
        for (var i = 0; i <= 80; i++) { var t = simT * i / 80, px = pair[0].X(t), py = pair[0].Y(pair[1](t)); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.stroke();
      });
      ctx.fillStyle = col;
      GATES.forEach(function (g) { var tg = tAtX(g); if (tg <= simT + 1e-9) { ctx.beginPath(); ctx.arc(a1.X(tg), a1.Y(g), 4, 0, 7); ctx.fill(); } });
    }
    ctx.fillStyle = ink;
  }
  var stage = Lab.canvas($("ld-stage"), draw);
  var loop = Lab.loop(function (real) {
    var te = tEnd();
    simT = Math.min(te, simT + real);
    stage.draw(); readouts();
    if (simT >= te) { finish(); return false; }
  });
  function readouts() {
    $("ld-ro-t").textContent = fmt(simT) + " s";
    $("ld-ro-x").textContent = fmt(xAt(simT)) + " m";
    $("ld-ro-v").textContent = fmt(vAt(simT)) + " m/s";
    $("ld-ro-a").textContent = fmt(P.mode === "u" ? 0 : P.a) + " m/s²";
  }
  function finish() {
    var parts = GATES.map(function (g) { return fmt(g, 1) + " m → <b>" + fmt(tAtX(g)) + " s</b>"; });
    $("ld-result").innerHTML = parts.join(" · ");
    $("ld-add").hidden = false;
  }
  function changed() {
    loop.stop(); simT = 0; stage.draw(); readouts();
    $("ld-result").textContent = "Shtyp Nis. Shenjat e kohës (portat) regjistrojnë kur kalon makina.";
    $("ld-add").hidden = true;
  }
  function setMode(m) {
    P.mode = m;
    $("ld-m-u").setAttribute("aria-pressed", m === "u");
    $("ld-m-a").setAttribute("aria-pressed", m === "a");
    $("ld-vwrap").hidden = m !== "u";
    $("ld-v0wrap").hidden = m !== "a";
    $("ld-awrap").hidden = m !== "a";
    changed();
  }
  $("ld-m-u").addEventListener("click", function () { setMode("u"); });
  $("ld-m-a").addEventListener("click", function () { setMode("a"); });
  $("ld-v").addEventListener("input", function (e) { P.v = parseFloat(e.target.value); $("ld-v-out").textContent = fmt(P.v) + " m/s"; changed(); });
  $("ld-v0").addEventListener("input", function (e) { P.v0 = parseFloat(e.target.value); $("ld-v0-out").textContent = fmt(P.v0) + " m/s"; changed(); });
  $("ld-a").addEventListener("input", function (e) { P.a = parseFloat(e.target.value); $("ld-a-out").textContent = fmt(P.a) + " m/s²"; changed(); });
  $("ld-go").addEventListener("click", function () { loop.stop(); simT = 0; $("ld-add").hidden = true; $("ld-result").textContent = "Makina po lëviz…"; loop.start(); });
  $("ld-reset").addEventListener("click", changed);
  $("ld-add").addEventListener("click", function () {
    var rows = GATES.map(function (g) { return { x: fmt(g, 2), t: fmt(tAtX(g)) }; });
    if (P.mode === "u") { state.u = rows; tu.render(); } else { state.a = rows; ta.render(); }
    $("ld-add").hidden = true;
    $("ld-result").innerHTML = "Matjet u vendosën në tabelën e lëvizjes " + (P.mode === "u" ? "së njëtrajtshme" : "së përshpejtuar") + ". <b>Rivendos shembullin</b> kthen vlerat shembull.";
  });
  readouts();

  /* ---------- Tables ---------- */
  var KEY = "lab-levizja-v1";
  var SAMPLE = {
    u: [{ x: "0,5", t: "1,02" }, { x: "1,0", t: "1,98" }, { x: "1,5", t: "3,05" }, { x: "2,0", t: "4,01" }],
    a: [{ x: "0,25", t: "1,12" }, { x: "0,50", t: "1,60" }, { x: "0,75", t: "1,92" }, { x: "1,00", t: "2,25" }]
  };
  var state = Lab.load(KEY, SAMPLE);
  if (!state.u || !state.a) state = Lab.clone(SAMPLE);
  function onChange() { Lab.save(KEY, state); chart(); }
  var tu = Lab.editTable({
    tbody: $("ld-tu-body"), prefix: "ldu", del: true,
    getRows: function () { return state.u; },
    cols: [{ k: "x", label: "x (m)" }, { k: "t", label: "t (s)" }],
    calc: [function (r) { return fmt(num(r.x) / num(r.t)); }],
    onChange: onChange
  });
  var ta = Lab.editTable({
    tbody: $("ld-ta-body"), prefix: "lda", del: true,
    getRows: function () { return state.a; },
    cols: [{ k: "x", label: "x (m)" }, { k: "t", label: "t (s)" }],
    calc: [
      function (r) { var t = num(r.t); return fmt(t * t, 3); },
      function (r) { var t = num(r.t); return fmt(2 * num(r.x) / (t * t), 3); },
      function (r) { return fmt(2 * num(r.x) / num(r.t)); }
    ],
    onChange: onChange
  });
  $("ld-tu-add").addEventListener("click", function () { state.u.push({ x: "", t: "" }); tu.render(); });
  $("ld-ta-add").addEventListener("click", function () { state.a.push({ x: "", t: "" }); ta.render(); });
  $("ld-sample").addEventListener("click", function () { state = Lab.clone(SAMPLE); tu.render(); ta.render(); $("ld-msg").textContent = "Vlerat shembull u rivendosën."; });
  $("ld-copy").addEventListener("click", function () {
    var text = Lab.tableText($("ld-tu"), "Lëvizja drejtvizore e njëtrajtshme") + "\n\n" + Lab.tableText($("ld-ta"), "Lëvizja drejtvizore njëtrajtësisht e përshpejtuar");
    Lab.copy(text, $("ld-msg"), $("ld-fb"));
  });

  /* ---------- Chart ---------- */
  function mean(a) { return a.length ? a.reduce(function (s, v) { return s + v; }, 0) / a.length : NaN; }
  function chart() {
    var pu = state.u.map(function (r) { return [num(r.t), num(r.x)]; }).filter(function (p) { return isFinite(p[0]) && isFinite(p[1]) && p[0] > 0; });
    var pa = state.a.map(function (r) { return [num(r.t), num(r.x)]; }).filter(function (p) { return isFinite(p[0]) && isFinite(p[1]) && p[0] > 0; });
    var vbar = mean(pu.map(function (p) { return p[1] / p[0]; }));
    var abar = mean(pa.map(function (p) { return 2 * p[1] / (p[0] * p[0]); }));
    var all = pu.concat(pa);
    var tMax = Math.max.apply(null, [1].concat(all.map(function (p) { return p[0]; }))) * 1.1;
    var xMax = Math.max.apply(null, [0.5].concat(all.map(function (p) { return p[1]; }))) * 1.15;
    var fns = [];
    if (isFinite(vbar)) fns.push({ f: function (t) { return vbar * t; }, color: "var(--accent)", dash: true });
    if (isFinite(abar)) fns.push({ f: function (t) { return abar * t * t / 2; }, color: "var(--series2)", dash: true });
    Lab.plot($("ld-chart"), {
      xMax: tMax, yMax: xMax, xLabel: "t (s)", yLabel: "x (m)", fns: fns,
      series: [{ points: pu, color: "var(--accent)" }, { points: pa, color: "var(--series2)" }]
    });
    var parts = [];
    if (isFinite(vbar)) parts.push("E njëtrajtshme: v mesatare ≈ " + fmt(vbar) + " m/s.");
    if (isFinite(abar)) parts.push("E përshpejtuar: a mesatare ≈ " + fmt(abar) + " m/s².");
    $("ld-summary").textContent = parts.length ? "Nga tabelat: " + parts.join(" ") : "Plotëso tabelat për të parë grafikun.";
  }
  tu.render(); ta.render();
})();
