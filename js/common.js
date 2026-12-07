/* Shared helpers for all four topics */
(function () {
  "use strict";
  var Lab = (window.Lab = {});
  Lab.G = 9.81;
  Lab.$ = function (id) { return document.getElementById(id); };
  Lab.css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  Lab.fmt = function (n, d) {
    if (d === undefined) d = 2;
    return typeof n === "number" && isFinite(n) ? n.toFixed(d).replace(".", ",") : "–";
  };
  Lab.num = function (s) { var v = parseFloat(String(s == null ? "" : s).replace(",", ".")); return isFinite(v) ? v : NaN; };
  Lab.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  Lab.load = function (key, def) {
    try { var s = localStorage.getItem(key); if (s) { var p = JSON.parse(s); if (p) return p; } } catch (e) {}
    return Lab.clone(def);
  };
  Lab.save = function (key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} };
  Lab.font = function (tok, weight, px, fallback) {
    var f = Lab.css(tok).split(",")[0].replace(/["']/g, "").trim();
    return (weight ? weight + " " : "") + px + 'px "' + f + '", ' + fallback;
  };
  Lab.rr = function (ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };

  /* Redraw everything when the theme or fonts change */
  var redraws = [];
  Lab.onRedraw = function (fn) { redraws.push(fn); };
  function redrawAll() { redraws.forEach(function (f) { try { f(); } catch (e) {} }); }
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  if (mq.addEventListener) mq.addEventListener("change", redrawAll);
  new MutationObserver(redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redrawAll);

  /* Canvas with device-pixel-ratio sizing */
  Lab.canvas = function (cv, draw) {
    var ctx = cv.getContext("2d");
    var o = { ctx: ctx, w: 0, h: 0, draw: function () { if (o.w) draw(ctx, o.w, o.h); } };
    function size() {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      var dpr = window.devicePixelRatio || 1;
      o.w = r.width; o.h = r.height;
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.draw();
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else window.addEventListener("resize", size);
    redraws.push(o.draw);
    return o;
  };

  /* Animation loop: step(dtSeconds) returns false to stop */
  Lab.loop = function (step) {
    var on = false, last = null;
    function f(ts) {
      if (!on) return;
      var dt = last === null ? 0 : Math.min(0.05, (ts - last) / 1000);
      last = ts;
      if (step(dt) === false) { on = false; return; }
      requestAnimationFrame(f);
    }
    return {
      start: function () { if (on) return; on = true; last = null; requestAnimationFrame(f); },
      stop: function () { on = false; },
      isOn: function () { return on; }
    };
  };

  /* Icons drawn on canvas[data-icon] */
  Lab.icons = {};
  Lab.drawIcons = function () {
    document.querySelectorAll("canvas[data-icon]").forEach(function (cv) {
      var f = Lab.icons[cv.dataset.icon];
      if (!f) return;
      var ctx = cv.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      f(ctx, cv.width);
    });
  };
  Lab.onRedraw(Lab.drawIcons);

  /* Copy a table as tab-separated text */
  Lab.tableText = function (table, title) {
    var out = title ? [title] : [];
    table.querySelectorAll("tr").forEach(function (tr) {
      var cells = [];
      tr.querySelectorAll("th,td").forEach(function (c) {
        if (c.classList.contains("nocopy") || c.querySelector(".del")) return;
        var inp = c.querySelector("input,select");
        cells.push((inp ? inp.value : c.textContent).trim());
      });
      if (cells.length) out.push(cells.join("\t"));
    });
    return out.join("\n");
  };
  Lab.copy = function (text, msgEl, fb) {
    function fallback() {
      fb.hidden = false; fb.value = text; fb.focus(); fb.select();
      msgEl.textContent = "Zgjidh tekstin poshtë dhe kopjoje me Ctrl+C.";
    }
    try {
      navigator.clipboard.writeText(text).then(function () {
        fb.hidden = true; msgEl.textContent = "Tabela u kopjua. Ngjite në Word ose Excel.";
      }, fallback);
    } catch (e) { fallback(); }
  };

  /* Editable table: rows of text inputs plus computed cells */
  Lab.editTable = function (opt) {
    var tb = opt.tbody;
    function render() {
      tb.innerHTML = "";
      opt.getRows().forEach(function (r, i) {
        var tr = document.createElement("tr");
        var h = '<td class="num idx">' + (i + 1) + "</td>";
        opt.cols.forEach(function (c) {
          h += '<td class="' + (c.text ? "" : "num") + '"><input class="tin' + (c.text ? " tin-text" : "") + '" id="' + opt.prefix + "-" + i + "-" + c.k +
            '" data-i="' + i + '" data-k="' + c.k + '"' + (c.text ? "" : ' inputmode="decimal"') + ' aria-label="' + c.label + ", rreshti " + (i + 1) + '"></td>';
        });
        opt.calc.forEach(function (_, j) { h += '<td class="num calc" data-c="' + j + '"></td>'; });
        if (opt.del) h += '<td><button type="button" class="del" data-del="' + i + '" aria-label="Fshi rreshtin ' + (i + 1) + '">×</button></td>';
        tr.innerHTML = h;
        tb.appendChild(tr);
        opt.cols.forEach(function (c) { tr.querySelector('[data-k="' + c.k + '"]').value = r[c.k] == null ? "" : r[c.k]; });
      });
      update();
    }
    function update() {
      var rows = opt.getRows();
      rows.forEach(function (r, i) {
        var tr = tb.children[i];
        if (!tr) return;
        opt.calc.forEach(function (f, j) { tr.querySelector('[data-c="' + j + '"]').textContent = f(r); });
      });
      if (opt.onChange) opt.onChange();
    }
    tb.addEventListener("input", function (e) {
      var t = e.target;
      if (t.dataset.k == null) return;
      opt.getRows()[+t.dataset.i][t.dataset.k] = t.value;
      update();
    });
    tb.addEventListener("click", function (e) {
      var b = e.target.closest("[data-del]");
      if (!b) return;
      opt.getRows().splice(+b.dataset.del, 1);
      render();
    });
    return { render: render, update: update };
  };

  /* Axis helpers and an x–y plot in SVG */
  Lab.niceStep = function (max, n) {
    if (!(max > 0)) return 1;
    var raw = max / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  };
  Lab.dec = function (step) {
    var d = 0;
    while (d < 4 && Math.abs(step * Math.pow(10, d) - Math.round(step * Math.pow(10, d))) > 1e-9) d++;
    return d;
  };
  Lab.plot = function (svg, o) {
    var W = 640, H = o.height || 330, L = 58, R = 20, T = 30, B = 46;
    var xs = Lab.niceStep(o.xMax, 6), ys = Lab.niceStep(o.yMax, 5);
    var xMax = Math.max(xs, Math.ceil(o.xMax / xs - 1e-9) * xs), yMax = Math.max(ys, Math.ceil(o.yMax / ys - 1e-9) * ys);
    function X(v) { return L + (W - L - R) * v / xMax; }
    function Y(v) { return H - B - (H - B - T) * v / yMax; }
    function ln(x1, y1, x2, y2) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" style="stroke:var(--line);stroke-width:1"/>'; }
    function tx(x, y, t, a) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + a + '" style="fill:var(--muted);font:12px var(--f-mono)">' + t + "</text>"; }
    var s = "", i;
    for (i = 0; i <= Math.round(xMax / xs); i++) { var xv = i * xs; s += ln(X(xv), T, X(xv), H - B) + tx(X(xv), H - B + 18, Lab.fmt(xv, Lab.dec(xs)), "middle"); }
    for (i = 0; i <= Math.round(yMax / ys); i++) { var yv = i * ys; s += ln(L, Y(yv), W - R, Y(yv)) + tx(L - 8, Y(yv) + 4, Lab.fmt(yv, Lab.dec(ys)), "end"); }
    s += tx(W - R, H - 6, o.xLabel, "end") + tx(8, 16, o.yLabel, "start");
    (o.fns || []).forEach(function (fn) {
      var d = "";
      for (var k = 0; k <= 160; k++) {
        var x = xMax * k / 160, y = fn.f(x);
        if (!isFinite(y)) continue;
        if (y > yMax * 1.02) break;
        d += (d ? "L" : "M") + X(x).toFixed(1) + " " + Y(y).toFixed(1);
      }
      if (d) s += '<path d="' + d + '" style="fill:none;stroke:' + fn.color + ";stroke-width:2;" + (fn.dash ? "stroke-dasharray:6 5;" : "") + '"/>';
    });
    (o.series || []).forEach(function (se) {
      se.points.forEach(function (p) {
        if (isFinite(p[0]) && isFinite(p[1])) s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="5.5" style="fill:' + se.color + ';stroke:var(--card);stroke-width:2"/>';
      });
    });
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = s;
  };

  /* Small axes on a canvas, used inside simulations */
  Lab.canvasAxes = function (ctx, r, xMax, yMax, xLabel, yLabel) {
    var muted = Lab.css("--muted"), line = Lab.css("--line");
    var xs = Lab.niceStep(xMax, Math.max(2, Math.floor(r.w / 70))), ys = Lab.niceStep(yMax, Math.max(2, Math.floor(r.h / 34)));
    var X = function (v) { return r.x + r.w * v / xMax; }, Y = function (v) { return r.y + r.h - r.h * v / yMax; };
    ctx.lineWidth = 1; ctx.strokeStyle = line; ctx.fillStyle = muted;
    ctx.font = Lab.font("--f-mono", "", 10.5, "monospace");
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (var x = 0; x <= xMax + 1e-9; x += xs) { ctx.beginPath(); ctx.moveTo(X(x), r.y); ctx.lineTo(X(x), r.y + r.h); ctx.stroke(); ctx.fillText(Lab.fmt(x, Lab.dec(xs)), X(x), r.y + r.h + 4); }
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (var y = 0; y <= yMax + 1e-9; y += ys) { ctx.beginPath(); ctx.moveTo(r.x, Y(y)); ctx.lineTo(r.x + r.w, Y(y)); ctx.stroke(); ctx.fillText(Lab.fmt(y, Lab.dec(ys)), r.x - 6, Y(y)); }
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(yLabel, r.x - 34, r.y - 8);
    ctx.textAlign = "right"; ctx.fillText(xLabel, r.x + r.w, r.y + r.h + 26);
    return { X: X, Y: Y };
  };

  /* Quiz: buttons with data-ok mark the right answer */
  Lab.quiz = function (root) {
    var qs = root.querySelectorAll(".q"), score = root.querySelector(".quiz-score"), first = {};
    function upd() {
      var done = root.querySelectorAll(".q[data-done]").length;
      var good = Object.keys(first).filter(function (k) { return first[k]; }).length;
      score.textContent = done ? "Të sakta që në provën e parë: " + good + " nga " + qs.length + (done === qs.length ? " · Testi mbaroi!" : "") : "";
    }
    qs.forEach(function (q, qi) {
      var why = q.querySelector(".why"), verdict = why.querySelector(".verdict"), exp = why.querySelector(".exp");
      q.querySelectorAll(".opts button").forEach(function (b) {
        b.addEventListener("click", function () {
          if (q.dataset.done) return;
          var ok = b.hasAttribute("data-ok");
          if (first[qi] === undefined) first[qi] = ok;
          why.hidden = false;
          if (ok) {
            b.classList.add("ok"); q.dataset.done = "1";
            q.querySelectorAll(".opts button").forEach(function (x) { x.disabled = true; });
            verdict.textContent = "Saktë! "; verdict.className = "verdict ok"; exp.hidden = false;
          } else {
            b.classList.add("no"); b.disabled = true;
            verdict.textContent = "Jo, provo përsëri."; verdict.className = "verdict no"; exp.hidden = true;
          }
          upd();
        });
      });
    });
    var reset = root.querySelector(".quiz-reset");
    if (reset) reset.addEventListener("click", function () {
      first = {};
      qs.forEach(function (q) {
        delete q.dataset.done;
        q.querySelectorAll(".opts button").forEach(function (b) { b.disabled = false; b.classList.remove("ok", "no"); });
        q.querySelector(".why").hidden = true;
      });
      upd();
    });
  };

  /* Highlight the topic currently on screen */
  Lab.initNav = function () {
    var links = Array.prototype.slice.call(document.querySelectorAll(".topnav a[href^='#']"));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("on"); });
        if (map[e.target.id]) map[e.target.id].classList.add("on");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".topic").forEach(function (t) { io.observe(t); });
  };
})();
