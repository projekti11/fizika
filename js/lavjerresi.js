/* Tema 2: Lavjerrësi */
(function () {
  "use strict";
  var G = Lab.G, css = Lab.css, fmt = Lab.fmt, num = Lab.num, $ = Lab.$;
  var PI2 = 2 * Math.PI;

  Lab.icons.lavjerres = function (ctx, w) {
    var c = w / 2, top = w * 0.14, len = w * 0.6, ang = 0.45;
    ctx.strokeStyle = css("--ink"); ctx.lineWidth = w * 0.045;
    ctx.beginPath(); ctx.moveTo(w * 0.2, top); ctx.lineTo(w * 0.8, top); ctx.stroke();
    ctx.setLineDash([w * 0.04, w * 0.04]); ctx.strokeStyle = css("--muted"); ctx.lineWidth = w * 0.02;
    ctx.beginPath(); ctx.arc(c, top, len, Math.PI / 2 - ang, Math.PI / 2 + ang); ctx.stroke(); ctx.setLineDash([]);
    var bx = c + Math.sin(ang) * len, by = top + Math.cos(ang) * len;
    ctx.strokeStyle = css("--ink"); ctx.lineWidth = w * 0.025;
    ctx.beginPath(); ctx.moveTo(c, top); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = css("--accent"); ctx.beginPath(); ctx.arc(bx, by, w * 0.1, 0, 7); ctx.fill();
  };

  /* ---------- Simulation ---------- */
  var P = { len: 1.0, amp: 20, mass: 50, damp: false };
  var S = { th: 0, w: 0, t: 0, swinging: false, lastExt: 0, lastT: NaN, count: null };

  function rest() {
    S.th = P.amp * Math.PI / 180; S.w = 0; S.t = 0; S.swinging = false;
    S.lastExt = 0; S.lastT = NaN; S.count = null;
  }
  function step(dt) {
    var b = P.damp ? 0.12 : 0;
    var wPrev = S.w;
    S.w += (-(G / P.len) * Math.sin(S.th) - b * S.w) * dt;
    S.th += S.w * dt;
    if (wPrev > 0 && S.w <= 0) {
      // the bob is at its right-hand turning point: one full oscillation since the last one
      var tExt = S.t + dt * wPrev / (wPrev - S.w);
      S.lastT = tExt - S.lastExt; S.lastExt = tExt;
      if (S.count && !S.count.done) {
        S.count.n++;
        if (S.count.n >= 10) { S.count.done = true; S.count.t10 = tExt; showResult(); }
      }
    }
    S.t += dt;
  }
  function draw(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    var ink = css("--ink"), muted = css("--muted"), line = css("--line"), acc = css("--accent");
    var px = W / 2, py = 40;
    var A = P.amp * Math.PI / 180;
    var ppm = Math.min((H - py - 36) / 2.05, (W / 2 - 30) / (2.0 * Math.sin(Math.max(A, 0.45))));
    var lpx = P.len * ppm;
    // support
    ctx.fillStyle = ink; ctx.fillRect(px - 80, py - 6, 160, 6);
    ctx.strokeStyle = muted; ctx.lineWidth = 1;
    for (var k = -78; k < 80; k += 10) { ctx.beginPath(); ctx.moveTo(px + k, py - 6); ctx.lineTo(px + k + 7, py - 14); ctx.stroke(); }
    // vertical and amplitude arc
    ctx.setLineDash([4, 5]); ctx.strokeStyle = line;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + lpx + 24); ctx.stroke();
    ctx.strokeStyle = muted;
    ctx.beginPath(); ctx.arc(px, py, lpx, Math.PI / 2 - A, Math.PI / 2 + A); ctx.stroke();
    ctx.setLineDash([]);
    // angle wedge
    var th = S.th;
    ctx.strokeStyle = acc; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(px, py, 30, Math.PI / 2 - Math.max(0, th), Math.PI / 2 - Math.min(0, th)); ctx.stroke();
    // string and bob
    var bx = px + Math.sin(th) * lpx, by = py + Math.cos(th) * lpx;
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
    var r = P.mass === 20 ? 8 : P.mass === 50 ? 11 : 14;
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
    ctx.fillStyle = css("--card"); ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.33, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill();
    // labels
    ctx.font = Lab.font("--f-mono", "600", 13, "monospace"); ctx.fillStyle = acc; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText("θ = " + fmt(th * 180 / Math.PI, 0) + "°", px + 36, py + 26);
    ctx.font = Lab.font("--f-mono", "", 12, "monospace"); ctx.fillStyle = muted;
    ctx.fillText("L = " + fmt(P.len) + " m · m = " + P.mass + " g · θ₀ = " + P.amp + "°", 14, H - 14);
    // scale bar
    var sb = 0.5 * ppm, sx = W - 24 - sb, sy = H - 18;
    ctx.strokeStyle = muted; ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(sx + sb, sy); ctx.moveTo(sx, sy - 5); ctx.lineTo(sx, sy + 5); ctx.moveTo(sx + sb, sy - 5); ctx.lineTo(sx + sb, sy + 5);
    ctx.stroke();
    ctx.textAlign = "center"; ctx.fillText("0,5 m", sx + sb / 2, sy - 8);
  }

  rest();
  var stage = Lab.canvas($("lv-stage"), draw);
  var loop = Lab.loop(function (real) {
    if (!S.swinging) return false;
    var sub = Math.max(1, Math.ceil(real / 0.0005));
    for (var i = 0; i < sub; i++) step(real / sub);
    stage.draw(); readouts();
  });
  function readouts() {
    $("lv-ro-t0").textContent = fmt(PI2 * Math.sqrt(P.len / G)) + " s";
    $("lv-ro-t").textContent = isFinite(S.lastT) ? fmt(S.lastT) + " s" : "–";
    $("lv-ro-ang").textContent = fmt(S.th * 180 / Math.PI, 0) + "°";
    $("lv-ro-n").textContent = S.count ? S.count.n + "/10 · " + fmt(S.count.done ? S.count.t10 : S.t) + " s" : "–";
  }
  function showResult() {
    var t10 = S.count.t10;
    $("lv-result").innerHTML = "<b>10 lëkundje në " + fmt(t10) + " s</b> → T = " + fmt(t10 / 10, 3) + " s";
    $("lv-add").hidden = false;
  }
  function release(counting) {
    loop.stop(); rest(); S.swinging = true;
    if (counting) {
      S.count = { n: 0, done: false, t10: NaN };
      $("lv-result").textContent = "Duke numëruar lëkundjet…"; $("lv-add").hidden = true;
    }
    readouts(); loop.start();
  }
  function changed() {
    loop.stop(); rest(); stage.draw(); readouts();
    $("lv-result").textContent = "Ndrysho gjatësinë, masën ose këndin dhe shtyp Lësho ose Mat 10 lëkundje.";
    $("lv-add").hidden = true;
  }
  $("lv-len").addEventListener("input", function (e) { P.len = parseFloat(e.target.value); $("lv-len-out").textContent = fmt(P.len) + " m"; changed(); });
  $("lv-amp").addEventListener("input", function (e) { P.amp = parseInt(e.target.value, 10); $("lv-amp-out").textContent = P.amp + "°"; changed(); });
  $("lv-mass").addEventListener("change", function (e) { P.mass = parseInt(e.target.value, 10); changed(); });
  $("lv-damp").addEventListener("change", function (e) { P.damp = e.target.checked; });
  $("lv-go").addEventListener("click", function () { release(false); });
  $("lv-count").addEventListener("click", function () { release(true); });
  $("lv-stop").addEventListener("click", function () { S.swinging = false; loop.stop(); });
  $("lv-add").addEventListener("click", function () {
    state.rows.push({ L: fmt(P.len), m: String(P.mass), a: String(P.amp), t: fmt(S.count.t10) });
    table.render(); Lab.save(KEY, state);
    $("lv-add").hidden = true;
    $("lv-result").innerHTML = "Matja u shtua në tabelë si rreshti <b>" + state.rows.length + "</b>.";
  });
  readouts();

  /* ---------- Table ---------- */
  var KEY = "lab-lavjerresi-v1";
  var SAMPLE = { rows: [
    { L: "0,25", m: "50", a: "10", t: "10,1" },
    { L: "0,50", m: "50", a: "10", t: "14,1" },
    { L: "0,75", m: "50", a: "10", t: "17,5" },
    { L: "1,00", m: "50", a: "10", t: "20,0" },
    { L: "0,50", m: "20", a: "10", t: "14,2" },
    { L: "0,50", m: "100", a: "10", t: "14,1" },
    { L: "0,50", m: "50", a: "30", t: "14,4" }
  ] };
  var state = Lab.load(KEY, SAMPLE);
  if (!state.rows) state = Lab.clone(SAMPLE);
  function per(r) { return num(r.t) / 10; }
  function gOf(r) { var T = per(r), L = num(r.L); return 4 * Math.PI * Math.PI * L / (T * T); }
  var table = Lab.editTable({
    tbody: $("lv-tbody"), prefix: "lv", del: true,
    getRows: function () { return state.rows; },
    cols: [{ k: "L", label: "L (m)" }, { k: "m", label: "m (g)" }, { k: "a", label: "θ₀ (°)" }, { k: "t", label: "t për 10 lëkundje (s)" }],
    calc: [
      function (r) { return fmt(per(r), 3); },
      function (r) { var T = per(r); return fmt(T * T, 3); },
      function (r) { return fmt(gOf(r)); }
    ],
    onChange: function () { Lab.save(KEY, state); chart(); }
  });
  $("lv-addrow").addEventListener("click", function () { state.rows.push({ L: "", m: "", a: "", t: "" }); table.render(); });
  $("lv-sample").addEventListener("click", function () { state = Lab.clone(SAMPLE); table.render(); $("lv-msg").textContent = "Vlerat shembull u rivendosën."; });
  $("lv-copy").addEventListener("click", function () { Lab.copy(Lab.tableText($("lv-table"), "Lavjerrësi"), $("lv-msg"), $("lv-fb")); });

  /* ---------- Chart ---------- */
  var cmode = "T";
  function setCmode(m) {
    cmode = m;
    $("lv-c-t").setAttribute("aria-pressed", m === "T");
    $("lv-c-t2").setAttribute("aria-pressed", m === "T2");
    chart();
  }
  $("lv-c-t").addEventListener("click", function () { setCmode("T"); });
  $("lv-c-t2").addEventListener("click", function () { setCmode("T2"); });
  function chart() {
    var pts = state.rows.map(function (r) { return [num(r.L), per(r)]; }).filter(function (p) { return isFinite(p[0]) && isFinite(p[1]) && p[0] > 0 && p[1] > 0; });
    var xMax = Math.max.apply(null, [1].concat(pts.map(function (p) { return p[0]; }))) * 1.1;
    if (cmode === "T") {
      Lab.plot($("lv-chart"), {
        xMax: xMax, yMax: Math.max.apply(null, [PI2 * Math.sqrt(xMax / G)].concat(pts.map(function (p) { return p[1]; }))) * 1.05,
        xLabel: "L (m)", yLabel: "T (s)",
        fns: [{ f: function (x) { return PI2 * Math.sqrt(x / G); }, color: "var(--muted)", dash: true }],
        series: [{ points: pts, color: "var(--accent)" }]
      });
    } else {
      var p2 = pts.map(function (p) { return [p[0], p[1] * p[1]]; });
      Lab.plot($("lv-chart"), {
        xMax: xMax, yMax: Math.max.apply(null, [4 * Math.PI * Math.PI * xMax / G].concat(p2.map(function (p) { return p[1]; }))) * 1.05,
        xLabel: "L (m)", yLabel: "T² (s²)",
        fns: [{ f: function (x) { return 4 * Math.PI * Math.PI * x / G; }, color: "var(--muted)", dash: true }],
        series: [{ points: p2, color: "var(--accent)" }]
      });
    }
    var gs = state.rows.map(gOf).filter(function (g) { return isFinite(g) && g > 0; });
    if (gs.length) {
      var gm = gs.reduce(function (a, b) { return a + b; }, 0) / gs.length;
      $("lv-summary").textContent = "Nga tabela: g mesatare = " + fmt(gm) + " m/s² (vlera e pranuar 9,81 m/s², gabimi " + fmt(Math.abs(gm - G) / G * 100, 1) + " %).";
    } else $("lv-summary").textContent = "Plotëso tabelën për të llogaritur g.";
  }
  table.render();
})();
