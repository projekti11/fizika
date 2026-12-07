/* Tema 1: Rënia e lirë */
(function () {
  "use strict";
  var G = Lab.G, css = Lab.css, fmt = Lab.fmt, num = Lab.num, $ = Lab.$;
  var OBJS = [
    { id: "pupla", name: "Pupla", vt: 0.6 },
    { id: "zari", name: "Zari", vt: 17.4 },
    { id: "tapa", name: "Tapa e verës", vt: 7.6 }
  ];
  var NOTEBOOK_VT = 8.0;

  function drawFeather(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    var c = css("--feather");
    ctx.strokeStyle = c; ctx.fillStyle = c;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.55, s * 0.9, -s * 0.12);
    ctx.quadraticCurveTo(s * 0.2, s * 0.45, -s, 0);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = Math.max(1, s * 0.07);
    ctx.beginPath(); ctx.moveTo(-s * 1.2, s * 0.08); ctx.quadraticCurveTo(0, -s * 0.05, s * 0.95, -s * 0.12); ctx.stroke();
    ctx.lineWidth = Math.max(0.6, s * 0.03);
    for (var i = -0.7; i < 0.8; i += 0.18) {
      ctx.beginPath(); ctx.moveTo(s * i, -s * 0.02 * i);
      ctx.lineTo(s * (i + 0.15), -s * 0.38 * (1 - Math.abs(i) * 0.6)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * i, -s * 0.02 * i);
      ctx.lineTo(s * (i + 0.12), s * 0.3 * (1 - Math.abs(i) * 0.6)); ctx.stroke();
    }
    ctx.restore();
  }
  function drawDice(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    Lab.rr(ctx, -s, -s, 2 * s, 2 * s, s * 0.3);
    ctx.fillStyle = css("--dice"); ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.08); ctx.strokeStyle = css("--ink"); ctx.stroke();
    ctx.fillStyle = css("--dice-pip");
    var p = s * 0.5, r = s * 0.17;
    [[-p, -p], [p, -p], [0, 0], [-p, p], [p, p]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  function drawCork(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    var w = s * 2.4, h = s * 1.3;
    Lab.rr(ctx, -w / 2, -h / 2, w, h, h * 0.25);
    ctx.fillStyle = css("--cork"); ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.07); ctx.strokeStyle = css("--cork-dark"); ctx.stroke();
    ctx.fillStyle = css("--cork-dark");
    [[-0.7, -0.2], [-0.3, 0.25], [0.1, -0.15], [0.5, 0.2], [0.75, -0.25], [-0.05, 0.05], [0.35, -0.3], [-0.55, 0.3]].forEach(function (q) {
      ctx.beginPath(); ctx.arc(q[0] * w / 2, q[1] * h, s * 0.07, 0, 7); ctx.fill();
    });
    ctx.restore();
  }
  function drawNotebook(ctx, x, y, w) {
    var h = Math.max(6, w * 0.09);
    ctx.fillStyle = css("--notebook");
    Lab.rr(ctx, x - w / 2, y, w, h, 2); ctx.fill();
    ctx.fillStyle = css("--card");
    ctx.fillRect(x - w / 2 + 2, y + h * 0.35, w - 4, h * 0.3);
  }
  var DRAW = { pupla: drawFeather, zari: drawDice, tapa: drawCork };

  Lab.icons.pupla = function (ctx, w) { drawFeather(ctx, w / 2, w / 2 + w * 0.05, w * 0.36, -0.5); };
  Lab.icons.zari = function (ctx, w) { drawDice(ctx, w / 2, w / 2, w * 0.3, 0.2); };
  Lab.icons.tapa = function (ctx, w) { drawCork(ctx, w / 2, w / 2, w * 0.28, -0.4); };
  Lab.icons.fletore = function (ctx, w) {
    var c = w / 2;
    ctx.fillStyle = css("--notebook"); Lab.rr(ctx, c - w * 0.28, c - w * 0.34, w * 0.56, w * 0.68, 4); ctx.fill();
    ctx.fillStyle = css("--card"); ctx.fillRect(c - w * 0.1, c - w * 0.18, w * 0.3, w * 0.1);
    ctx.strokeStyle = css("--ink"); ctx.lineWidth = 2;
    for (var i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(c - w * 0.28, c - w * 0.24 + i * w * 0.12, w * 0.04, 0, 7); ctx.stroke(); }
  };

  /* ---------- Simulation ---------- */
  var mode = "vec", H = 1.5, simT = 0, bodies = [];
  var foot = $("rl-foot");
  function resetBodies() {
    bodies = OBJS.map(function (o) { return { o: o, y: 0, v: 0, done: false, tEnd: null }; });
    simT = 0;
  }
  function step(dt) {
    var allDone = true;
    bodies.forEach(function (b) {
      if (b.done) return;
      var vt = mode === "fl" ? NOTEBOOK_VT : b.o.vt;
      var a = G - G * b.v * b.v / (vt * vt);
      var v2 = b.v + a * dt, y2 = b.y + (b.v + v2) / 2 * dt;
      if (y2 >= H) {
        var frac = (H - b.y) / (y2 - b.y || 1);
        b.tEnd = simT + frac * dt; b.y = H; b.v = v2; b.done = true;
      } else { b.y = y2; b.v = v2; allDone = false; }
    });
    simT += dt;
    return allDone;
  }
  function draw(ctx, W, Hpx) {
    ctx.clearRect(0, 0, W, Hpx);
    var top = 58, ground = Hpx - 46, ruler = 54;
    var ppm = (ground - top) / H;
    var ink = css("--ink"), muted = css("--muted"), line = css("--line"), accent = css("--accent");
    ctx.fillStyle = line; ctx.fillRect(0, ground, W, 2);
    ctx.strokeStyle = muted; ctx.fillStyle = muted; ctx.lineWidth = 1;
    ctx.font = Lab.font("--f-mono", "", 11, "monospace");
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    ctx.beginPath(); ctx.moveTo(ruler, top); ctx.lineTo(ruler, ground); ctx.stroke();
    for (var m = 0; m <= H + 1e-6; m += 0.1) {
      var yy = ground - m * ppm, major = Math.abs(m * 2 - Math.round(m * 2)) < 1e-6;
      ctx.beginPath(); ctx.moveTo(ruler - (major ? 9 : 4), yy); ctx.lineTo(ruler, yy); ctx.stroke();
      if (major) ctx.fillText(fmt(m, 1) + " m", ruler - 12, yy);
    }
    ctx.setLineDash([4, 4]); ctx.strokeStyle = accent;
    ctx.beginPath(); ctx.moveTo(ruler, top); ctx.lineTo(W - 8, top); ctx.stroke(); ctx.setLineDash([]);
    var laneW = (W - ruler - 8) / 3;
    var s = Math.max(9, Math.min(15, laneW * 0.09));
    bodies.forEach(function (b, i) {
      var cx = ruler + laneW * (i + 0.5);
      var y = top + b.y * ppm;
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = ink; ctx.font = Lab.font("--f-body", "600", 14, "serif");
      ctx.fillText(b.o.name, cx, Hpx - 18);
      ctx.font = Lab.font("--f-mono", "600", 15, "monospace");
      ctx.fillStyle = b.done ? accent : muted;
      ctx.fillText(fmt(b.done ? b.tEnd : simT) + " s", cx, 24);
      if (i > 0) { ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(ruler + laneW * i, top + 10); ctx.lineTo(ruler + laneW * i, ground - 4); ctx.stroke(); }
      if (mode === "fl") {
        var nbW = Math.min(laneW * 0.62, 96), nbH = Math.max(6, nbW * 0.09);
        var nbY = y - nbH;
        drawNotebook(ctx, cx, nbY, nbW);
        var objH = b.o.id === "zari" ? s : b.o.id === "tapa" ? s * 0.65 : s * 0.3;
        DRAW[b.o.id](ctx, cx, nbY - objH - 1, s, b.o.id === "pupla" ? -0.08 : 0);
      } else {
        var dx = 0, rot = 0, lift = b.o.id === "zari" ? s : b.o.id === "tapa" ? s * 0.65 : s * 0.4;
        if (b.o.id === "pupla" && !b.done) {
          var amp = Math.min(1, simT * 1.5) * Math.min(laneW * 0.25, 28);
          dx = amp * Math.sin(2.4 * simT); rot = 0.55 * Math.cos(2.4 * simT) * Math.min(1, simT * 1.5);
        }
        if (b.o.id === "zari" && b.y > 0) rot = b.y * 2.2;
        if (b.o.id === "tapa" && b.y > 0) rot = b.y * 1.1;
        DRAW[b.o.id](ctx, cx + dx, y - lift, s, rot);
      }
    });
  }
  resetBodies();
  var stage = Lab.canvas($("rl-stage"), draw);
  var loop = Lab.loop(function (real) {
    var speed = $("rl-slow").checked ? 0.25 : 1;
    var dt = real * speed, sub = Math.max(1, Math.ceil(dt / 0.001)), done = false;
    for (var i = 0; i < sub; i++) { done = step(dt / sub); if (done) break; }
    stage.draw();
    if (done) { finish(); return false; }
  });
  function finish() {
    var parts = bodies.map(function (b) { return b.o.name + ": <b>" + fmt(b.tEnd) + " s</b>"; });
    foot.innerHTML = "<span><b>" + (mode === "fl" ? "Mbi fletore" : "Veç e veç") + ", h = " + fmt(H, 1) + " m.</b></span><span>" + parts.join(" · ") + "</span><span>Në boshllëk: " + fmt(Math.sqrt(2 * H / G)) + " s</span>";
  }
  function setMode(m) {
    mode = m;
    $("rl-m-vec").setAttribute("aria-pressed", m === "vec");
    $("rl-m-fl").setAttribute("aria-pressed", m === "fl");
    loop.stop(); resetBodies(); stage.draw();
    foot.innerHTML = m === "fl" ? "Objektet janë vendosur mbi fletore. Shtyp <b>Hidh</b>." : "Shtyp <b>Hidh</b> për të lëshuar objektet.";
  }
  $("rl-m-vec").addEventListener("click", function () { setMode("vec"); });
  $("rl-m-fl").addEventListener("click", function () { setMode("fl"); });
  $("rl-h").addEventListener("input", function (e) {
    H = parseFloat(e.target.value); $("rl-h-out").textContent = fmt(H, 1) + " m";
    loop.stop(); resetBodies(); stage.draw();
  });
  $("rl-drop").addEventListener("click", function () {
    loop.stop(); resetBodies(); foot.textContent = "Duke rënë…"; loop.start();
  });
  $("rl-reset").addEventListener("click", function () { setMode(mode); });

  /* ---------- Table ---------- */
  var KEY = "renia-e-lire-tabela-v1";
  var CONDS = [{ id: "vec", name: "Veç e veç" }, { id: "fl", name: "Mbi fletore" }];
  var SAMPLE = {
    h: "1,5",
    rows: {
      "vec-pupla": { t: ["2,41", "2,86", "2,63"], n: "Lëkundet anash, rrotullohet, bie shumë ngadalë" },
      "vec-zari": { t: ["0,58", "0,55", "0,57"], n: "Bie drejt dhe shpejt" },
      "vec-tapa": { t: ["0,60", "0,62", "0,59"], n: "Bie shpejt, pak pas zarit" },
      "fl-pupla": { t: ["0,61", "0,58", "0,60"], n: "Qëndron mbi fletore, bie bashkë me të" },
      "fl-zari": { t: ["0,59", "0,57", "0,60"], n: "Bie bashkë me fletoren" },
      "fl-tapa": { t: ["0,58", "0,60", "0,59"], n: "Bie bashkë me fletoren" }
    }
  };
  var state = Lab.load(KEY, SAMPLE);
  if (!state.rows) state = Lab.clone(SAMPLE);
  function save() { Lab.save(KEY, state); }

  var tbody = $("rl-tbody");
  function buildTable() {
    tbody.innerHTML = "";
    CONDS.forEach(function (c) {
      OBJS.forEach(function (o, i) {
        var key = c.id + "-" + o.id, row = state.rows[key] || (state.rows[key] = { t: ["", "", ""], n: "" });
        var tr = document.createElement("tr");
        var html = "";
        if (i === 0) html += '<td class="cond" rowspan="3">' + c.name + "</td>";
        html += '<td><span class="obj"><canvas data-icon="' + o.id + '" width="44" height="44"></canvas>' + o.name + "</span></td>";
        for (var k = 0; k < 3; k++) html += '<td class="num"><input class="tin" id="rl-t-' + key + "-" + k + '" data-key="' + key + '" data-k="' + k + '" inputmode="decimal" aria-label="' + c.name + ", " + o.name + ", matja " + (k + 1) + '" value="' + (row.t[k] || "") + '"></td>';
        html += '<td class="num calc" id="rl-avg-' + key + '"></td><td class="num" id="rl-g-' + key + '"></td>';
        html += '<td><input class="nin" id="rl-n-' + key + '" data-key="' + key + '" aria-label="Vërejtje për ' + o.name + ", " + c.name + '"></td>';
        tr.innerHTML = html;
        tbody.appendChild(tr);
        tr.querySelector(".nin").value = row.n || "";
      });
    });
    Lab.drawIcons();
  }
  function avgOf(key) {
    var vals = state.rows[key].t.map(num).filter(function (v) { return isFinite(v) && v > 0; });
    if (!vals.length) return NaN;
    return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
  }
  function recalc() {
    var h = num(state.h);
    $("rl-t0").textContent = isFinite(h) && h > 0 ? "Koha teorike në boshllëk: t = √(2h/g) = " + fmt(Math.sqrt(2 * h / G)) + " s" : "Shkruaj lartësinë në metra.";
    CONDS.forEach(function (c) {
      OBJS.forEach(function (o) {
        var key = c.id + "-" + o.id, a = avgOf(key);
        $("rl-avg-" + key).textContent = fmt(a);
        $("rl-g-" + key).textContent = isFinite(a) && isFinite(h) ? fmt(2 * h / (a * a)) : "–";
      });
    });
    drawChart();
  }
  tbody.addEventListener("input", function (e) {
    var t = e.target, key = t.dataset.key;
    if (!key) return;
    if (t.classList.contains("tin")) state.rows[key].t[+t.dataset.k] = t.value;
    else state.rows[key].n = t.value;
    save(); recalc();
  });
  var hTable = $("rl-htable");
  hTable.value = state.h;
  hTable.addEventListener("input", function () { state.h = hTable.value; save(); recalc(); });

  $("rl-sample").addEventListener("click", function () {
    state = Lab.clone(SAMPLE); hTable.value = state.h; save(); buildTable(); recalc();
    $("rl-msg").textContent = "Vlerat shembull u rivendosën.";
  });
  $("rl-clear").addEventListener("click", function () {
    Object.keys(state.rows).forEach(function (k) { state.rows[k].t = ["", "", ""]; });
    save(); buildTable(); recalc(); $("rl-msg").textContent = "Kohët u pastruan. Shkruaj matjet e tua.";
  });
  function tableText() {
    var h = num(state.h);
    var out = ["Rënia e lirë · h = " + state.h + " m",
      ["Kushti", "Objekti", "t1 (s)", "t2 (s)", "t3 (s)", "t mesatare (s)", "g = 2h/t² (m/s²)", "Çfarë vërehet"].join("\t")];
    CONDS.forEach(function (c) {
      OBJS.forEach(function (o) {
        var key = c.id + "-" + o.id, r = state.rows[key], a = avgOf(key);
        out.push([c.name, o.name, r.t[0], r.t[1], r.t[2], fmt(a), isFinite(a) && isFinite(h) ? fmt(2 * h / (a * a)) : "", r.n].join("\t"));
      });
    });
    return out.join("\n");
  }
  $("rl-copy").addEventListener("click", function () { Lab.copy(tableText(), $("rl-msg"), $("rl-fb")); });

  /* ---------- Chart ---------- */
  function drawChart() {
    var svg = $("rl-chart");
    var W = 640, L = 118, R = 60, T = 8, rowH = 38, gapC = 18;
    var rows = OBJS.map(function (o) { return { o: o, vec: avgOf("vec-" + o.id), fl: avgOf("fl-" + o.id) }; });
    var max = 0;
    rows.forEach(function (r) { [r.vec, r.fl].forEach(function (v) { if (isFinite(v)) max = Math.max(max, v); }); });
    var stepT = max > 2 ? 0.5 : max > 1 ? 0.25 : 0.1;
    var top = Math.max(stepT, Math.ceil((max || 0.1) / stepT) * stepT);
    var Hs = T + rows.length * (rowH * 2 + gapC) + 30;
    svg.setAttribute("viewBox", "0 0 " + W + " " + Hs);
    var x = function (v) { return L + (W - L - R) * v / top; };
    var s = "";
    for (var t = 0; t <= top + 1e-9; t += stepT) {
      var xx = x(t);
      s += '<line x1="' + xx + '" y1="' + T + '" x2="' + xx + '" y2="' + (Hs - 24) + '" style="stroke:var(--line);stroke-width:1"/>';
      s += '<text x="' + xx + '" y="' + (Hs - 8) + '" text-anchor="middle" style="fill:var(--muted);font:12px var(--f-mono)">' + fmt(t, Lab.dec(stepT)) + " s</text>";
    }
    var h0 = num(state.h);
    if (isFinite(h0) && h0 > 0) {
      var t0 = Math.sqrt(2 * h0 / G);
      if (t0 <= top) {
        s += '<line x1="' + x(t0) + '" y1="' + T + '" x2="' + x(t0) + '" y2="' + (Hs - 24) + '" style="stroke:var(--ink);stroke-width:1.3;stroke-dasharray:4 4"/>';
        s += '<text x="' + (x(t0) + 5) + '" y="' + (T + 12) + '" style="fill:var(--ink);font:12px var(--f-mono)">boshllëk ' + fmt(t0) + " s</text>";
      }
    }
    rows.forEach(function (r, i) {
      var y = T + 20 + i * (rowH * 2 + gapC);
      s += '<text x="' + (L - 12) + '" y="' + (y + rowH - 4) + '" text-anchor="end" style="fill:var(--ink);font:600 14px var(--f-body)">' + r.o.name + "</text>";
      [["vec", "var(--accent)"], ["fl", "var(--series2)"]].forEach(function (pair, j) {
        var v = r[pair[0]], yy = y + j * (rowH - 6);
        if (isFinite(v)) {
          s += '<rect x="' + L + '" y="' + yy + '" width="' + Math.max(1, x(v) - L) + '" height="' + (rowH - 14) + '" rx="3" style="fill:' + pair[1] + '"/>';
          s += '<text x="' + (x(v) + 6) + '" y="' + (yy + rowH / 2 - 2) + '" dominant-baseline="middle" style="fill:var(--ink);font:12.5px var(--f-mono)">' + fmt(v) + "</text>";
        } else {
          s += '<text x="' + (L + 4) + '" y="' + (yy + rowH / 2 - 2) + '" dominant-baseline="middle" style="fill:var(--muted);font:12px var(--f-mono)">pa matje</text>';
        }
      });
    });
    svg.innerHTML = s;

    var pf = avgOf("vec-pupla"), zr = avgOf("vec-zari");
    var flVals = OBJS.map(function (o) { return avgOf("fl-" + o.id); }).filter(isFinite);
    var parts = [];
    if (isFinite(pf) && isFinite(zr)) parts.push("Veç e veç, pupla bie rreth " + fmt(pf / zr, 1) + " herë më ngadalë se zari.");
    if (flVals.length > 1) parts.push("Mbi fletore, diferenca mes më të shpejtit dhe më të ngadaltit është vetëm " + fmt(Math.max.apply(null, flVals) - Math.min.apply(null, flVals)) + " s.");
    $("rl-summary").textContent = parts.length ? "Sipas tabelës: " + parts.join(" ") : "Plotëso tabelën për të parë krahasimin.";
  }

  buildTable();
  recalc();
})();
