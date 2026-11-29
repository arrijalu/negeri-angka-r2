/* Archipelago Figures — interaction layer.
   Hand-built SVG charts (no library), rAF counters, sortable/searchable
   table, province explorer. All figures come from window.DATA. */
(function () {
  "use strict";

  var D = window.DATA;

  /* ---------------- helpers ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function group(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  /* Format without altering the published precision. */
  function full(v) {
    var s = String(v);
    var neg = s.charAt(0) === "-";
    if (neg) s = s.slice(1);
    var parts = s.split(".");
    var out = group(parts[0]) + (parts.length > 1 ? "." + parts[1] : "");
    return (neg ? "-" : "") + out;
  }
  function fixed(v, d) {
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function metric(key) {
    for (var i = 0; i < D.metrics.length; i++) if (D.metrics[i].key === key) return D.metrics[i];
    return null;
  }
  function srcLine(text) {
    return '<p class="src"><b>Source</b> — ' + text + "</p>";
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- animated counters ---------------- */
  function animateCount(el) {
    var target = Number(el.getAttribute("data-target"));
    var dec = Number(el.getAttribute("data-dec") || 0);
    if (reduceMotion.matches) { el.textContent = fixed(target, dec); return; }
    var start = null, dur = 1500;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = p === 1 ? fixed(target, dec) : fixed(target * eased, dec);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = fixed(target, dec);
    }
    requestAnimationFrame(frame);
  }
  function initCounters(root) {
    var els = $$("[data-count]", root);
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(animateCount); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- tooltip ---------------- */
  var tipEl = null;
  function tip() {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "tooltip";
      tipEl.setAttribute("role", "status");
      tipEl.setAttribute("aria-live", "polite");
      document.body.appendChild(tipEl);
    }
    return tipEl;
  }
  function showTip(target, x, y) {
    var t = tip();
    t.innerHTML = "<b>" + esc(target.getAttribute("data-tip-kicker") || "") + "</b>" +
      "<strong>" + esc(target.getAttribute("data-tip-value")) + "</strong>" +
      "<span>" + esc(target.getAttribute("data-tip-sub") || "") + "</span>";
    t.classList.add("is-on");
    var w = t.offsetWidth, h = t.offsetHeight;
    var left = Math.min(window.innerWidth - w - 10, Math.max(8, x + 14));
    var top = y - h - 12;
    if (top < 8) top = y + 18;
    t.style.left = left + "px";
    t.style.top = top + "px";
  }
  function hideTip() { if (tipEl) tipEl.classList.remove("is-on"); }
  function bindTips(host) {
    if (host._tipsBound) return;
    host._tipsBound = true;
    host.addEventListener("pointerover", function (e) {
      var t = e.target.closest("[data-tip-kicker]");
      if (!t) return;
      showTip(t, e.clientX, e.clientY);
      var bar = t.getAttribute("data-mark");
      if (bar) { var m = host.querySelector(bar); if (m) m.classList.add("is-active"); }
    });
    host.addEventListener("pointermove", function (e) {
      var t = e.target.closest("[data-tip-kicker]");
      if (t && tipEl && tipEl.classList.contains("is-on")) showTip(t, e.clientX, e.clientY);
    });
    host.addEventListener("pointerout", function (e) {
      var t = e.target.closest("[data-tip-kicker]");
      if (!t) return;
      hideTip();
      var bar = t.getAttribute("data-mark");
      if (bar) { var m = host.querySelector(bar); if (m) m.classList.remove("is-active"); }
    });
    host.addEventListener("focusin", function (e) {
      var t = e.target.closest("[data-tip-kicker]");
      if (!t) return;
      var r = t.getBoundingClientRect();
      showTip(t, r.left + r.width / 2, r.top);
      var bar = t.getAttribute("data-mark");
      if (bar) { var m = host.querySelector(bar); if (m) m.classList.add("is-active"); }
    });
    host.addEventListener("focusout", function (e) {
      hideTip();
      var t = e.target.closest("[data-tip-kicker]");
      if (!t) return;
      var bar = t.getAttribute("data-mark");
      if (bar) { var m = host.querySelector(bar); if (m) m.classList.remove("is-active"); }
    });
    window.addEventListener("scroll", function () {
      var t = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-tip-kicker]");
      if (t) {
        var r = t.getBoundingClientRect();
        showTip(t, r.left + r.width / 2, r.top);
      } else hideTip();
    }, { passive: true });
  }

  /* ---------------- chart registry ---------------- */
  var observed = false;
  function registerChart(host, draw) {
    host._draw = draw;
    draw();
    bindTips(host);
    if (!observed && "ResizeObserver" in window) {
      observed = true;
      var ro = new ResizeObserver(function (entries) {
        entries.forEach(function (en) {
          var h = en.target;
          if (!h._draw) return;
          var w = Math.round(h.clientWidth);
          if (w !== h._lastW) { h._lastW = w; h._draw(); bindTips(h); }
        });
      });
      $$(".chart").forEach(function (c) { c._lastW = Math.round(c.clientWidth); ro.observe(c); });
    }
  }
  function niceStep(x) {
    var mag = Math.pow(10, Math.floor(Math.log10(x)));
    var norm = x / mag;
    var step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return step * mag;
  }
  function widthOf(host) { return Math.max(288, Math.round(host.clientWidth || 560)); }
  function svgOpen(W, H, label) {
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="' + esc(label) + '" preserveAspectRatio="xMidYMid meet">';
  }

  /* ---------------- vertical bar chart ---------------- */
  function barChart(host, rows, opts) {
    registerChart(host, function () {
      var W = widthOf(host);
      var H = Math.round(Math.min(380, Math.max(250, W * 0.56)));
      var padL = W < 420 ? 38 : 48, padR = 10, padT = 26, padB = 38;
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var vals = rows.map(function (r) { return r.value; });
      var max = Math.max.apply(null, vals.concat([0]));
      var min = Math.min.apply(null, vals.concat([0]));
      var step = niceStep(Math.max(0.5, (max - min) / 4));
      var yMax = Math.ceil(max / step) * step;
      var yMin = Math.floor(min / step) * step;
      if (yMin === yMax) yMax = yMin + step;
      function y(v) { return padT + innerH - ((v - yMin) / (yMax - yMin)) * innerH; }
      var slot = innerW / rows.length;
      var bw = Math.min(58, slot * 0.54);
      var s = svgOpen(W, H, opts.label);
      // grid + ticks
      for (var v = yMin; v <= yMax + 1e-9; v += step) {
        var yy = y(v);
        s += '<line class="' + (Math.abs(v) < 1e-9 ? "zero-line" : "grid-line") + '" x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yy.toFixed(1) + '"/>';
        s += '<text class="tick" x="' + (padL - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end">' + (step < 1 ? v.toFixed(1) : v.toFixed(0)) + "</text>";
      }
      s += '<text class="axis-label" x="' + padL + '" y="12">' + esc(opts.unit) + "</text>";
      rows.forEach(function (r, i) {
        var cx = padL + slot * i + slot / 2;
        var top = y(Math.max(0, r.value));
        var zero = y(0);
        var hgt = Math.abs(zero - top);
        if (hgt < 1.5) hgt = 1.5;
        s += '<rect class="bar' + (r.value < 0 ? " bar--neg" : "") + '" id="' + opts.id + "-b" + i + '" x="' + (cx - bw / 2).toFixed(1) + '" y="' + (r.value >= 0 ? top : zero).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hgt.toFixed(1) + '" rx="1.5"/>';
        s += '<text class="series-label" x="' + cx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle">' + esc(r.label) + "</text>";
        var tipText = fixed(r.value, opts.dec) + " " + opts.unit;
        s += '<rect class="bar-hit" x="' + (padL + slot * i).toFixed(1) + '" y="' + padT + '" width="' + slot.toFixed(1) + '" height="' + innerH + '" tabindex="0" role="button"' +
          ' aria-label="' + esc(r.label + ": " + tipText) + '"' +
          ' data-tip-kicker="' + esc(r.label) + '" data-tip-value="' + esc(tipText) + '" data-tip-sub="' + esc(opts.sub) + '" data-mark="#' + opts.id + "-b" + i + '"/>';
      });
      // baseline
      s += '<line class="axis-line" x1="' + padL + '" y1="' + y(0).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y(0).toFixed(1) + '"/>';
      s += "</svg>";
      host.innerHTML = s;
    });
  }

  /* ---------------- line chart ---------------- */
  function lineChart(host, rows, opts) {
    registerChart(host, function () {
      var W = widthOf(host);
      var H = Math.round(Math.min(360, Math.max(240, W * 0.52)));
      var padL = W < 420 ? 40 : 50, padR = 16, padT = 26, padB = 40;
      var innerW = W - padL - padR, innerH = H - padT - padB;
      var vals = rows.map(function (r) { return r.value; });
      var max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
      var span = max - min || 1;
      var step = niceStep(span / 4);
      var yMax = Math.ceil(max / step) * step;
      var yMin = Math.floor(min / step) * step;
      if (yMin === yMax) { yMin = Math.floor((min - step) / step) * step; }
      function y(v) { return padT + innerH - ((v - yMin) / (yMax - yMin)) * innerH; }
      function x(i) { return padL + (rows.length === 1 ? innerW / 2 : (innerW * i) / (rows.length - 1)); }
      var s = svgOpen(W, H, opts.label);
      for (var v = yMin; v <= yMax + 1e-9; v += step) {
        var yy = y(v);
        s += '<line class="grid-line" x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + yy.toFixed(1) + '"/>';
        s += '<text class="tick" x="' + (padL - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end">' + (step < 1 ? v.toFixed(1) : v.toFixed(1)) + "</text>";
      }
      s += '<text class="axis-label" x="' + padL + '" y="12">' + esc(opts.unit) + "</text>";
      var pts = rows.map(function (r, i) { return x(i).toFixed(1) + "," + y(r.value).toFixed(1); }).join(" ");
      s += '<polyline class="line-path" points="' + pts + '"/>';
      rows.forEach(function (r, i) {
        var cx = x(i), cy = y(r.value);
        s += '<text class="series-label" x="' + cx.toFixed(1) + '" y="' + (H - 20) + '" text-anchor="middle">' + esc(r.label) + "</text>";
        s += '<circle class="dot" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4"/>';
        var tipText = fixed(r.value, opts.dec) + " " + opts.unit;
        s += '<circle class="dot-hit" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="15" tabindex="0" role="button"' +
          ' aria-label="' + esc(r.label + ": " + tipText) + '"' +
          ' data-tip-kicker="' + esc(r.label) + '" data-tip-value="' + esc(tipText) + '" data-tip-sub="' + esc(opts.sub) + '"/>';
      });
      s += '<line class="axis-line" x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '"/>';
      s += "</svg>";
      host.innerHTML = s;
    });
  }

  /* ---------------- donut ---------------- */
  function donut(host, rows, opts) {
    registerChart(host, function () {
      var W = widthOf(host);
      var size = Math.min(300, W);
      var cx = W / 2, cy = size / 2 + 6;
      var r = size * 0.34, r2 = size * 0.21;
      var total = rows.reduce(function (a, b) { return a + b.value; }, 0);
      var a0 = -Math.PI / 2;
      function pt(rad, ang) { return [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)]; }
      var s = '<svg class="chart" viewBox="0 0 ' + W + " " + (size + 12) + '" width="100%" role="img" aria-label="' + esc(opts.label) + '">';
      rows.forEach(function (row, i) {
        var frac = row.value / total;
        var a1 = a0 + frac * Math.PI * 2;
        var large = a1 - a0 > Math.PI ? 1 : 0;
        var p1 = pt(r, a0), p2 = pt(r, a1), p3 = pt(r2, a1), p4 = pt(r2, a0);
        var path = "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) +
          " A" + r.toFixed(2) + " " + r.toFixed(2) + " 0 " + large + " 1 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2) +
          " L" + p3[0].toFixed(2) + " " + p3[1].toFixed(2) +
          " A" + r2.toFixed(2) + " " + r2.toFixed(2) + " 0 " + large + " 0 " + p4[0].toFixed(2) + " " + p4[1].toFixed(2) + " Z";
        s += '<path class="donut__seg" d="' + path + '" fill="' + row.color + '" stroke="var(--paper)" stroke-width="2" tabindex="0" role="button"' +
          ' aria-label="' + esc(row.label + ": " + fixed(row.value, opts.dec) + " " + opts.unit) + '"' +
          ' data-tip-kicker="' + esc(row.label) + '" data-tip-value="' + esc(fixed(row.value, opts.dec) + " " + opts.unit) + '" data-tip-sub="' + esc(opts.sub) + '"/>';
        a0 = a1;
      });
      s += '<text class="donut__center-v" x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle">' + esc(opts.center) + "</text>";
      s += '<text class="donut__center-l" x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle">' + esc(opts.centerLabel) + "</text>";
      s += "</svg>";
      host.innerHTML = s;
    });
  }

  function legend(rows, dec, unit) {
    return '<ul class="legend">' + rows.map(function (r) {
      return '<li><span class="legend__sw" style="background:' + r.color + '"></span>' + esc(r.label) +
        " <b>" + fixed(r.value, dec) + (unit ? " " + esc(unit) : "") + "</b></li>";
    }).join("") + "</ul>";
  }

  /* ---------------- data table ---------------- */
  var tableState = { q: "", key: null, dir: 1 };
  function buildTable(host) {
    var cols = [
      { key: "label", label: "Indicator", cls: "metric", num: false },
      { key: "value", label: "Value", cls: "num", num: true },
      { key: "unit", label: "Unit", cls: "", num: false },
      { key: "year", label: "Period", cls: "yr", num: false },
      { key: "publisher", label: "Publisher", cls: "pub", num: false }
    ];
    host.innerHTML =
      '<div class="toolbar">' +
        '<div class="search"><label for="metricSearch">Search the register</label>' +
          '<input id="metricSearch" type="search" placeholder="Try “poverty”, “2025”, “World Bank”…" autocomplete="off" aria-describedby="rowCount"></div>' +
        '<p class="toolbar__count" id="rowCount" aria-live="polite"></p>' +
      "</div>" +
      '<div class="table-scroll"><table class="data"><caption id="registerCount">All 34 indicators in the register, sortable by any column</caption><thead><tr>' +
      cols.map(function (c) {
        return '<th scope="col" data-key="' + c.key + '"><button type="button" data-sort="' + c.key + '">' +
          esc(c.label) + '<span class="sort-ind" aria-hidden="true">↕</span></button></th>';
      }).join("") + "</tr></thead><tbody id=\"metricBody\"></tbody></table></div>";

    var input = $("#metricSearch", host);
    var tbody = $("#metricBody", host);
    var count = $("#rowCount", host);

    function rows() {
      var q = tableState.q.trim().toLowerCase();
      var list = D.metrics.filter(function (m) {
        if (!q) return true;
        return [m.label, m.unit, m.year, m.publisher, m.note || ""].join(" ").toLowerCase().indexOf(q) !== -1;
      });
      if (tableState.key) {
        var k = tableState.key, dir = tableState.dir;
        list = list.slice().sort(function (a, b) {
          var av = a[k], bv = b[k];
          if (k === "value") { av = Number(av); bv = Number(bv); }
          else { av = String(av).toLowerCase(); bv = String(bv).toLowerCase(); }
          if (av < bv) return -1 * dir;
          if (av > bv) return 1 * dir;
          return 0;
        });
      }
      return list;
    }
    function paint() {
      var list = rows();
      tbody.innerHTML = list.length ? list.map(function (m) {
        return '<tr><td class="metric">' + esc(m.label) + '</td>' +
          '<td class="num">' + full(m.value) + '</td>' +
          "<td>" + esc(m.unit) + "</td>" +
          '<td class="yr">' + esc(m.year) + "</td>" +
          '<td class="pub">' + esc(m.publisher) + "</td></tr>";
      }).join("") : '<tr class="empty-row"><td colspan="5">No indicator matches “' + esc(tableState.q) + '”.</td></tr>';
      count.innerHTML = "<b>" + list.length + "</b> of " + D.metrics.length + " indicators";
      var cap = document.getElementById("registerCount");
      if (cap) cap.textContent = "Showing " + list.length + " of " + D.metrics.length + " indicators, sortable by any column";
      $$("th", host).forEach(function (th) {
        var active = th.getAttribute("data-key") === tableState.key;
        if (active) th.setAttribute("aria-sort", tableState.dir === 1 ? "ascending" : "descending");
        else th.removeAttribute("aria-sort");
        var ind = $(".sort-ind", th);
        if (ind) ind.textContent = active ? (tableState.dir === 1 ? "↑" : "↓") : "↕";
      });
    }
    input.addEventListener("input", function () { tableState.q = input.value; paint(); });
    host.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-sort]");
      if (!btn) return;
      var k = btn.getAttribute("data-sort");
      if (tableState.key === k) tableState.dir *= -1;
      else { tableState.key = k; tableState.dir = 1; }
      paint();
    });
    paint();
  }

  /* ---------------- province explorer ---------------- */
  var exState = { q: "", sort: "pop-desc", selected: "Jawa Barat" };
  function buildExplorer(host) {
    var national = metric("population_total").value;
    host.innerHTML =
      '<div class="explorer">' +
        '<div class="explorer__list">' +
          '<div class="explorer__tools">' +
            '<input id="provSearch" type="search" placeholder="Filter provinces…" aria-label="Filter provinces by name" autocomplete="off">' +
            '<select id="provSort" aria-label="Sort provinces">' +
              '<option value="pop-desc">Population ↓</option>' +
              '<option value="pop-asc">Population ↑</option>' +
              '<option value="name">Name A–Z</option>' +
              '<option value="gdp-desc">GDP share ↓</option>' +
            "</select>" +
            '<p class="explorer__count" id="provCount" aria-live="polite"></p>' +
          "</div>" +
          '<ul class="prov-list" id="provList"></ul>' +
        "</div>" +
        '<div class="prov-detail" id="provDetail"></div>' +
      "</div>";

    var list = $("#provList", host), count = $("#provCount", host), detail = $("#provDetail", host);
    var search = $("#provSearch", host), sort = $("#provSort", host);

    function visible() {
      var q = exState.q.trim().toLowerCase();
      var rows = D.provinces.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) !== -1; });
      var s = exState.sort;
      rows = rows.slice().sort(function (a, b) {
        if (s === "name") return a.name.localeCompare(b.name);
        if (s === "pop-asc") return a.population - b.population;
        if (s === "gdp-desc") return (b.gdp === null ? -1 : b.gdp) - (a.gdp === null ? -1 : a.gdp);
        return b.population - a.population;
      });
      return rows;
    }
    function paintList() {
      var rows = visible();
      list.innerHTML = rows.map(function (p) {
        var sel = p.name === exState.selected;
        return '<li><button type="button" data-prov="' + esc(p.name) + '" aria-pressed="' + sel + '">' +
          '<span class="pn">' + esc(p.name) + "</span>" +
          '<span class="pv">' + group(String(p.population)) + "</span>" +
          '<span class="ps">' + (p.gdp === null ? "GDP share not in register" : "GDP share " + fixed(p.gdp, 2) + "%") + "</span>" +
          "</button></li>";
      }).join("") || '<li style="padding:18px 14px;color:var(--ink-3);font-style:italic">No province matches that filter.</li>';
      count.innerHTML = "<b>" + rows.length + "</b> of " + D.provinces.length + " provinces";
    }
    function paintDetail() {
      var p = null;
      D.provinces.forEach(function (x) { if (x.name === exState.selected) p = x; });
      if (!p) { detail.innerHTML = "<p>Select a province.</p>"; return; }
      var share = (p.population / national) * 100;
      var top = D.provinces.slice().sort(function (a, b) { return b.population - a.population; }).slice(0, 6);
      if (!top.some(function (x) { return x.name === p.name; })) top.push(p);
      var maxPop = Math.max.apply(null, top.map(function (x) { return x.population; }));
      var bars = top.map(function (x) {
        var w = (x.population / maxPop) * 100;
        return '<div class="pbar' + (x.name === p.name ? " is-self" : "") + '">' +
          '<span class="pbar__n" title="' + esc(x.name) + '">' + esc(x.name) + "</span>" +
          '<span class="pbar__track"><span class="pbar__fill" style="width:' + w.toFixed(2) + '%"></span></span>' +
          '<span class="pbar__v">' + group(String(x.population)) + "</span></div>";
      }).join("");
      detail.innerHTML =
        '<p class="prov-detail__k">Province profile · ' + esc(p.year) + "</p>" +
        "<h3>" + esc(p.name) + "</h3>" +
        '<dl class="prov-stats">' +
          "<div><dt>Population</dt><dd>" + group(String(p.population)) + " <small>persons</small></dd></div>" +
          "<div><dt>Share of national total</dt><dd>" + fixed(share, 2) + "% <small>derived</small></dd></div>" +
          "<div><dt>GDP share, 2024</dt><dd>" + (p.gdp === null ? "—" : fixed(p.gdp, 2) + "%") + "</dd></div>" +
          "<div><dt>Rank by population</dt><dd>" + rankOf(p) + " <small>of 38</small></dd></div>" +
        "</dl>" +
        '<div class="prov-bars"><p class="prov-bars__title">Against the largest provinces — persons</p>' + bars + "</div>" +
        '<p class="prov-note">Share of national total is derived here as the province\'s BPS 2024 population divided by the BPS national population figure of 281,603,800 — it is not a BPS-published percentage. GDP share is the 2024 provincial contribution where the register holds one; a dash means it does not.</p>' +
        srcLine("Province population and GDP share: BPS-Statistics Indonesia, 2024. National total: BPS-Statistics Indonesia, mid-2024 projection.");
    }
    function rankOf(p) {
      var sorted = D.provinces.slice().sort(function (a, b) { return b.population - a.population; });
      for (var i = 0; i < sorted.length; i++) if (sorted[i].name === p.name) return i + 1;
      return "—";
    }
    host.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-prov]");
      if (!btn) return;
      exState.selected = btn.getAttribute("data-prov");
      paintList();
      paintDetail();
    });
    search.addEventListener("input", function () { exState.q = search.value; paintList(); });
    sort.addEventListener("change", function () { exState.sort = sort.value; paintList(); });
    paintList();
    paintDetail();
  }

  /* ---------------- expose ---------------- */
  window.FIG = {
    $: $, $$: $$, esc: esc, full: full, fixed: fixed, group: group, metric: metric,
    srcLine: srcLine, barChart: barChart, lineChart: lineChart, donut: donut, legend: legend,
    initCounters: initCounters, buildTable: buildTable, buildExplorer: buildExplorer,
    reduceMotion: reduceMotion
  };
})();
