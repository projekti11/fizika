/* Tema 3: Stafeta */
(function () {
  "use strict";
  var css = Lab.css, fmt = Lab.fmt, num = Lab.num, $ = Lab.$;
  var ACC = 3.0; // m/s², how fast a runner gets up to speed
  var COLORS = ["--r1", "--r2", "--r3", "--r4"];

  Lab.icons.stafeta = function (ctx, w) {
    ctx.fillStyle = css("--track"); Lab.rr(ctx, w * 0.06, w * 0.3, w * 0.88, w * 0.4, w * 0.06); ctx.fill();
    ctx.strokeStyle = css("--lane"); ctx.lineWidth = w * 0.025;
    ctx.beginPath(); ctx.moveTo(w * 0.1, w * 0.5); ctx.lineTo(w * 0.9, w * 0.5); ctx.stroke();
    ctx.save(); ctx.translate(w * 0.52, w * 0.5); ctx.rotate(-0.5);
    ctx.fillStyle = css("--mark"); Lab.rr(ctx, -w * 0.26, -w * 0.07, w * 0.52, w * 0.14, w * 0.05); ctx.fill();
    ctx.strokeStyle = css("--ink"); ctx.lineWidth = w * 0.025; ctx.stroke();
    ctx.restore();
  };

  /* ---------- Model ---------- */
  var P = { d: 50, v: [6.8, 7.4, 7.0, 7.8], flying: true, fast: true };
  function legTime(v, d, standing) {
    if (!standing) return d / v;
    var tacc = v / ACC, sacc = v * v / (2 * ACC);
    return d >= sacc ? tacc + (d - sacc) / v : Math.sqrt(2 * d / ACC);
  }
  function makePlan(flying) {
    var t = 0, legs = [];
    for (var i = 0; i < 4; i++) {
      var st = i === 0 || !flying;
      var dur = legTime(P.v[i], P.d, st);
      legs.push({ i: i, v: P.v[i], b: i * P.d, tStart: t, dur: dur, standing: st });
      t += dur;
    }
    return { legs: legs, total: t };
  }
  function distAcc(v, tau) { var tacc = v / ACC; return tau < tacc ? ACC * tau * tau / 2 : v * v / (2 * ACC) + v * (tau - tacc); }
  function runnerX(leg, time) {
    if (leg.standing) {
      if (time <= leg.tStart) return leg.b;
      return leg.b + Math.min(P.d, distAcc(leg.v, time - leg.tStart));
    }
    // flying start: the runner sets off early inside the exchange zone and reaches full speed at the baton hand-over
    var tacc = leg.v / ACC, s0 = leg.b - leg.v * leg.v / (2 * ACC), t0 = leg.tStart - tacc;
    if (time <= t0) return s0;
    if (time < leg.tStart) { var tau = time - t0; return s0 + ACC * tau * tau / 2; }
    return leg.b + Math.min(P.d, leg.v * (time - leg.tStart));
  }
  function holder(plan, time) {
    for (var i = 0; i < 4; i++) { var l = plan.legs[i]; if (time < l.tStart + l.dur) return i; }
    return 3;
  }

  /* ---------- Simulation ---------- */
  var plan = makePlan(P.flying), simT = 0;
  function draw(ctx, W, H) {
    ctx.clearRect(0, 0, W, H);
    var D = 4 * P.d, x0 = 26, x1 = W - 26;
    var X = function (x) { return x0 + (x1 - x0) * x / D; };
    var ty = 44, th = 62, cy = ty + th / 2;
    var lane = css("--lane"), muted = css("--muted"), ink = css("--ink");
    // track
    ctx.fillStyle = css("--track"); Lab.rr(ctx, x0 - 10, ty, x1 - x0 + 20, th, 6); ctx.fill();
    ctx.strokeStyle = lane; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(x0 - 10, ty + 8); ctx.lineTo(x1 + 10, ty + 8); ctx.moveTo(x0 - 10, ty + th - 8); ctx.lineTo(x1 + 10, ty + th - 8); ctx.stroke();
    ctx.globalAlpha = 1;
    // exchange zones
    for (var z = 1; z < 4; z++) {
      var b = z * P.d, za = X(b - Math.min(20, P.d * 0.4)), zb = X(b + Math.min(10, P.d * 0.2));
      ctx.fillStyle = lane; ctx.globalAlpha = 0.22; ctx.fillRect(za, ty + 8, zb - za, th - 16); ctx.globalAlpha = 1;
    }
    // leg boundaries, distance labels, runner names
    ctx.font = Lab.font("--f-mono", "", 11, "monospace"); ctx.textBaseline = "alphabetic";
    for (var i = 0; i <= 4; i++) {
      var xb = X(i * P.d);
      ctx.strokeStyle = lane; ctx.lineWidth = i === 0 || i === 4 ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(xb, ty + 4); ctx.lineTo(xb, ty + th - 4); ctx.stroke();
      ctx.fillStyle = muted; ctx.textAlign = i === 0 ? "left" : i === 4 ? "right" : "center";
      ctx.fillText(fmt(i * P.d, 0) + " m", xb, ty + th + 16);
      if (i < 4) {
        ctx.fillStyle = css(COLORS[i]); ctx.textAlign = "center";
        ctx.font = Lab.font("--f-body", "600", 13, "serif");
        ctx.fillText("Vrapuesi " + (i + 1), X((i + 0.5) * P.d), ty - 12);
        ctx.font = Lab.font("--f-mono", "", 11, "monospace");
      }
    }
    if (W > 520) { ctx.fillStyle = muted; ctx.textAlign = "center"; ctx.fillText("zona e ndërrimit", X(P.d), ty + th + 30); }
    // runners and baton
    var hold = holder(plan, simT);
    plan.legs.forEach(function (leg) {
      var cx = X(runnerX(leg, simT));
      var done = simT >= leg.tStart + leg.dur && leg.i < 3;
      ctx.globalAlpha = done ? 0.4 : 1;
      ctx.fillStyle = css(COLORS[leg.i]);
      ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
      ctx.fillStyle = css("--card"); ctx.font = Lab.font("--f-mono", "700", 12, "monospace");
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(leg.i + 1), cx, cy + 0.5);
      ctx.textBaseline = "alphabetic"; ctx.globalAlpha = 1;
      if (leg.i === hold) {
        ctx.fillStyle = css("--mark"); ctx.strokeStyle = ink; ctx.lineWidth = 1;
        Lab.rr(ctx, cx + 6, cy - 19, 16, 5, 2); ctx.fill(); ctx.stroke();
      }
    });
    // x–t graph of the baton
    var r = { x: 58, y: ty + th + 58, w: W - 58 - 22, h: H - (ty + th + 58) - 40 };
    var ax = Lab.canvasAxes(ctx, r, plan.total, D, "t (s)", "x (m)");
    ctx.lineWidth = 2.5;
    plan.legs.forEach(function (leg) {
      if (simT <= leg.tStart) return;
      var tEndL = Math.min(simT, leg.tStart + leg.dur);
      ctx.strokeStyle = css(COLORS[leg.i]); ctx.beginPath();
      for (var k = 0; k <= 40; k++) {
        var t = leg.tStart + (tEndL - leg.tStart) * k / 40;
        var px = ax.X(t), py = ax.Y(runnerX(leg, t));
        if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    });
    if (simT === 0) {
      ctx.fillStyle = muted; ctx.font = Lab.font("--f-body", "", 13, "serif"); ctx.textAlign = "center";
      ctx.fillText("Grafiku x–t i shkopit vizatohet gjatë garës", r.x + r.w / 2, r.y + r.h / 2);
    }
  }
  var stage = Lab.canvas($("st-stage"), draw);
  var loop = Lab.loop(function (real) {
    simT = Math.min(plan.total, simT + real * (P.fast ? 3 : 1));
    stage.draw(); readouts();
    if (simT >= plan.total) { finish(); return false; }
  });
  function readouts() {
    plan.legs.forEach(function (leg) {
      var el = $("st-s" + leg.i);
      if (simT >= leg.tStart + leg.dur) el.textContent = fmt(leg.dur) + " s";
      else if (simT > leg.tStart) el.textContent = fmt(simT - leg.tStart) + " s";
      else el.textContent = "–";
    });
    $("st-st").textContent = fmt(simT) + " s";
  }
  function compare() {
    var a = makePlan(false).total, b = makePlan(true).total;
    $("st-compare").innerHTML = "Nisje nga vendi: <b>" + fmt(a) + " s</b> · Nisje me vrap: <b>" + fmt(b) + " s</b> · Ekipi fiton <b>" + fmt(a - b) + " s</b> kur vrapuesit nisen me vrap.";
  }
  function finish() {
    var D = 4 * P.d;
    $("st-result").innerHTML = "<b>Ekipi: " + fmt(D, 0) + " m në " + fmt(plan.total) + " s</b> → v mesatare = " + fmt(D / plan.total) + " m/s (" + fmt(D / plan.total * 3.6, 1) + " km/h)";
    $("st-add").hidden = false;
  }
  function changed() {
    loop.stop(); plan = makePlan(P.flying); simT = 0; stage.draw(); readouts(); compare();
    $("st-result").textContent = "Shtyp Nis garën.";
    $("st-add").hidden = true;
  }
  function setStart(f) {
    P.flying = f;
    $("st-m-stand").setAttribute("aria-pressed", !f);
    $("st-m-fly").setAttribute("aria-pressed", f);
    changed();
  }
  $("st-m-stand").addEventListener("click", function () { setStart(false); });
  $("st-m-fly").addEventListener("click", function () { setStart(true); });
  $("st-d").addEventListener("change", function (e) { P.d = parseInt(e.target.value, 10); changed(); });
  $("st-fast").addEventListener("change", function (e) { P.fast = e.target.checked; });
  [0, 1, 2, 3].forEach(function (i) {
    $("st-v" + i).addEventListener("input", function (e) {
      P.v[i] = parseFloat(e.target.value); $("st-v" + i + "-out").textContent = fmt(P.v[i], 1) + " m/s"; changed();
    });
  });
  $("st-go").addEventListener("click", function () {
    loop.stop(); plan = makePlan(P.flying); simT = 0; $("st-result").textContent = "Gara po zhvillohet…"; $("st-add").hidden = true; loop.start();
  });
  $("st-reset").addEventListener("click", changed);
  $("st-add").addEventListener("click", function () {
    plan.legs.forEach(function (leg) { var r = state.rows[leg.i]; r.d = String(P.d); r.t = fmt(leg.dur); });
    table.render();
    $("st-add").hidden = true;
    $("st-result").innerHTML = "Kohët e simulimit u vendosën në tabelë. <b>Rivendos shembullin</b> kthen vlerat shembull.";
  });
  readouts(); compare();

  /* ---------- Table ---------- */
  var KEY = "lab-stafeta-v1";
  var SAMPLE = { rows: [
    { n: "Vrapuesi 1", d: "50", t: "7,8" },
    { n: "Vrapuesi 2", d: "50", t: "7,2" },
    { n: "Vrapuesi 3", d: "50", t: "7,5" },
    { n: "Vrapuesi 4", d: "50", t: "6,9" }
  ] };
  var state = Lab.load(KEY, SAMPLE);
  if (!state.rows || state.rows.length !== 4) state = Lab.clone(SAMPLE);
  function vOf(r) { return num(r.d) / num(r.t); }
  function totals() {
    var d = 0, t = 0, ok = true;
    state.rows.forEach(function (r) { var a = num(r.d), b = num(r.t); if (isFinite(a) && isFinite(b) && b > 0) { d += a; t += b; } else ok = false; });
    return { d: d, t: t, v: t > 0 ? d / t : NaN, ok: ok };
  }
  var table = Lab.editTable({
    tbody: $("st-tbody"), prefix: "st", del: false,
    getRows: function () { return state.rows; },
    cols: [{ k: "n", label: "Vrapuesi", text: true }, { k: "d", label: "Distanca d (m)" }, { k: "t", label: "Koha t (s)" }],
    calc: [
      function (r) { return fmt(vOf(r)); },
      function (r) { return fmt(vOf(r) * 3.6, 1); }
    ],
    onChange: function () {
      Lab.save(KEY, state);
      var T = totals();
      $("st-tot-d").textContent = fmt(T.d, 0);
      $("st-tot-t").textContent = fmt(T.t);
      $("st-tot-v").textContent = fmt(T.v);
      $("st-tot-k").textContent = fmt(T.v * 3.6, 1);
      chart();
    }
  });
  $("st-sample").addEventListener("click", function () { state = Lab.clone(SAMPLE); table.render(); $("st-msg").textContent = "Vlerat shembull u rivendosën."; });
  $("st-copy").addEventListener("click", function () { Lab.copy(Lab.tableText($("st-table"), "Stafeta"), $("st-msg"), $("st-fb")); });

  /* ---------- Chart ---------- */
  function chart() {
    var svg = $("st-chart"), W = 640, H = 300, L = 58, R = 20, T = 26, B = 52;
    var vs = state.rows.map(vOf), tot = totals();
    var max = Math.max.apply(null, [1].concat(vs.filter(isFinite), isFinite(tot.v) ? [tot.v] : [])) * 1.15;
    var ys = Lab.niceStep(max, 5); max = Math.ceil(max / ys) * ys;
    var Y = function (v) { return H - B - (H - B - T) * v / max; };
    var s = "";
    for (var k = 0; k <= Math.round(max / ys); k++) {
      var v = k * ys;
      s += '<line x1="' + L + '" y1="' + Y(v) + '" x2="' + (W - R) + '" y2="' + Y(v) + '" style="stroke:var(--line);stroke-width:1"/>';
      s += '<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" style="fill:var(--muted);font:12px var(--f-mono)">' + fmt(v, Lab.dec(ys)) + "</text>";
    }
    s += '<text x="8" y="14" style="fill:var(--muted);font:12px var(--f-mono)">v (m/s)</text>';
    var slot = (W - L - R) / 4, bw = Math.min(70, slot * 0.55);
    state.rows.forEach(function (r, i) {
      var cx = L + slot * (i + 0.5), v = vs[i];
      if (isFinite(v)) {
        s += '<rect x="' + (cx - bw / 2) + '" y="' + Y(v) + '" width="' + bw + '" height="' + (Y(0) - Y(v)) + '" rx="3" style="fill:var(' + COLORS[i] + ')"/>';
        s += '<text x="' + cx + '" y="' + (Y(v) - 6) + '" text-anchor="middle" style="fill:var(--ink);font:600 12.5px var(--f-mono)">' + fmt(v) + "</text>";
      }
      var name = (r.n || "Vrapuesi " + (i + 1)).replace(/[<>&"]/g, "");
      s += '<text x="' + cx + '" y="' + (H - B + 20) + '" text-anchor="middle" style="fill:var(--ink);font:600 13px var(--f-body)">' + name + "</text>";
    });
    if (isFinite(tot.v)) {
      s += '<line x1="' + L + '" y1="' + Y(tot.v) + '" x2="' + (W - R) + '" y2="' + Y(tot.v) + '" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:6 5"/>';
      s += '<text x="' + (W - R) + '" y="' + (Y(tot.v) - 6) + '" text-anchor="end" style="fill:var(--ink);font:12px var(--f-mono)">ekipi ' + fmt(tot.v) + " m/s</text>";
    }
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = s;
    var best = -1;
    vs.forEach(function (v, i) { if (isFinite(v) && (best < 0 || v > vs[best])) best = i; });
    $("st-summary").textContent = isFinite(tot.v) && best >= 0
      ? "Ekipi përshkoi " + fmt(tot.d, 0) + " m në " + fmt(tot.t) + " s: shpejtësia mesatare " + fmt(tot.v) + " m/s (" + fmt(tot.v * 3.6, 1) + " km/h). Më i shpejti: " + (state.rows[best].n || "Vrapuesi " + (best + 1)) + " me " + fmt(vs[best]) + " m/s."
      : "Plotëso tabelën për të parë krahasimin.";
  }
  table.render();
})();
