/* Map of the municipalities with a susceptibility map of the SGB (shortcode sgb-map).
   Drawing, zoom and pointer handling adapted from the `datamap` of possantti.net by Iporã Possantti
   (github.com/iporepos/possantti, static/js/datamap.js), GPL-3.0; changed in 2026: TopoJSON already
   projected, categories, search by municipality, details under the map, zoom only with Ctrl/Cmd on the wheel.
   Data: assets/data/sgb-map.json, written by scripts/figures/sgb_map.py. */
(() => {
  const PROCESSES = ["inundacao", "enxurrada", "movimento_massa", "corrida_massa", "bacias"];   // bits 1, 2, 4, 8, 16
  const YEARS = [[0, 2015], [2016, 2018], [2019, 2022], [2023, 9999]];
  const MAX = 28, NORONHA = "2605459";
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

  const start = async root => {
    const T = JSON.parse(root.dataset.text), locale = document.documentElement.lang, lang = locale.startsWith("en") ? 0 : 1;
    const $ = s => root.querySelector(s), stage = $(".cf-map-stage"), cv = $("canvas"), g = cv.getContext("2d");
    const tip = $(".cf-map-tip"), panel = $(".cf-map-panel"), legend = $(".cf-legend"), view = $("select"), input = $("input"), list = $("[role=listbox]");
    const num = v => v.toLocaleString(locale), css = v => getComputedStyle(root).getPropertyValue(v).trim();
    const res = await fetch(root.dataset.src); if (!res.ok) throw new Error(res.status);
    const D = await res.json();

    // ---- shapes ----
    const { scale: [sx, sy], translate: [tx, ty] } = D.transform, K = 1e-3;   // map units: km, y down
    const arcs = D.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [((x += dx) * sx + tx) * K, -((y += dy) * sy + ty) * K]); });
    const users = arcs.map(() => []);
    const full = [Infinity, Infinity, -Infinity, -Infinity];
    const grow = (a, b) => [0, 1].forEach(i => { a[i] = Math.min(a[i], b[i]); a[i + 2] = Math.max(a[i + 2], b[i + 2]); });
    const cells = D.shapes.map(s => {
      const q = s.properties, b = [Infinity, Infinity, -Infinity, -Infinity], p = new Path2D();
      let v = null;   // the box of its largest part: what the view fits, without the far islands of Vitória
      (s.type === "Polygon" ? [s.arcs] : s.arcs).forEach(poly => poly.forEach(ring => {
        let first = true; const o = [Infinity, Infinity, -Infinity, -Infinity];
        ring.forEach(i => { const k = i < 0 ? ~i : i, pts = i < 0 ? arcs[k].slice().reverse() : arcs[k]; users[k].push(q.u);
          pts.forEach(([x, y], n) => { if (n || first) first ? p.moveTo(x, y) : p.lineTo(x, y); first = false;
            if (x < o[0]) o[0] = x; if (y < o[1]) o[1] = y; if (x > o[2]) o[2] = x; if (y > o[3]) o[3] = y; }); });
        p.closePath(); grow(b, o); if (!v || (o[2] - o[0]) * (o[3] - o[1]) > (v[2] - v[0]) * (v[3] - v[1])) v = o; }));
      if (q.c !== NORONHA) grow(full, v);
      return { q, b, v, p, key: plain(q.n), year: q.d ? +q.d.slice(0, 4) : null, inside: "p" in q };
    });
    const line = test => { const p = new Path2D(); arcs.forEach((a, i) => { if (test(users[i])) a.forEach(([x, y], n) => n ? p.lineTo(x, y) : p.moveTo(x, y)); }); return p; };
    const towns = line(u => u.length > 1 && u[0] === u[1]), states = line(u => u.length < 2 || u[0] !== u[1]);
    const labels = Object.entries(D.states).map(([u, [x, y]]) => [u, x * K, -y * K]);
    // names on the map when zoomed in: the largest first
    const named = cells.map(c => [c.q.n, (c.v[0] + c.v[2]) / 2, (c.v[1] + c.v[3]) / 2, c.v[2] - c.v[0], c]).sort((a, b) => b[3] - a[3]);

    // ---- what is colored ----
    let groups = [];   // [css variable, label, path, count]
    const paintBy = how => {
      const bit = PROCESSES.indexOf(how) + 1 && 1 << PROCESSES.indexOf(how);
      const kinds = how === "year"
        ? YEARS.map(([a, b], i) => [`--map-y${i + 1}`, T.years[i], c => c.inside && c.year >= a && c.year <= b])
        : bit ? [["--map-in", T.with, c => c.inside && c.q.p & bit], ["--map-without", T.without, c => c.inside && !(c.q.p & bit)]]
        : [["--map-in", T.inside, c => c.inside], ["--map-out", T.outside, c => c.q.r]];
      groups = kinds.map(([v, label, test]) => { const p = new Path2D(), some = cells.filter(test); some.forEach(c => p.addPath(c.p)); return [v, label, p, some.length]; });
      const none = cells.length - groups.reduce((s, x) => s + x[3], 0);
      legend.replaceChildren(...[...groups, ["--map-land", how === "all" ? T.none : T.noneOrOut, null, none]].filter(x => x[3]).map(([v, label, , n]) => {
        const li = make("li"), key = make("span", "", "cf-map-key"); key.style.background = `var(${v})`; li.append(key, `${label} (${num(n)})`); return li; }));
      draw();
    };

    // ---- drawing ----
    let W = 0, H = 0, k0 = 1, z = 1, cx = 0, cy = 0, hot = null, pick = null, raf = 0;
    const mid = [(full[0] + full[2]) / 2, (full[1] + full[3]) / 2];
    const at = () => [k0 * z, W / 2 - cx * k0 * z, H / 2 - cy * k0 * z];
    const paint = () => {
      const d = devicePixelRatio || 1, [k, x, y] = at(), px = n => n / k, ink = css("--map-ink"), halo = css("--map-halo");
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      g.setTransform(d * k, 0, 0, d * k, d * x, d * y); g.lineJoin = "round";
      if (!paint.land) { paint.land = new Path2D(); cells.forEach(c => paint.land.addPath(c.p)); }
      const fill = (p, v) => { g.fillStyle = g.strokeStyle = css(v); g.fill(p); g.lineWidth = px(0.5); g.stroke(p); };
      fill(paint.land, "--map-land");
      groups.forEach(([v, , p]) => fill(p, v));
      const edge = Math.min(1, Math.max(0, (z - 1.6) / 2));   // municipal borders come in with the zoom
      g.strokeStyle = css("--map-line");
      if (edge) { g.globalAlpha = 0.7 * edge; g.lineWidth = px(0.6); g.stroke(towns); g.globalAlpha = 1; }
      g.lineWidth = px(1); g.stroke(states);
      g.strokeStyle = ink;
      if (hot && hot !== pick) { g.lineWidth = px(1.5); g.stroke(hot.p); }
      if (pick) { g.strokeStyle = halo; g.lineWidth = px(5); g.stroke(pick.p); g.strokeStyle = ink; g.lineWidth = px(2.4); g.stroke(pick.p); }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = halo; g.fillStyle = ink; g.lineWidth = 3;
      const used = [[0, H - 36, 20 + W * 0.25, H], [W - 40, 0, W, 124]], font = getComputedStyle(root).fontFamily;
      const tag = (t, X, Y, must) => { const w = g.measureText(t).width / 2 + 4, r = [X - w, Y - 9, X + w, Y + 9];
        if (X < 0 || Y < 0 || X > W || Y > H || (!must && used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]))) return;
        used.push(r); g.strokeText(t, X, Y); g.fillText(t, X, Y); };
      g.font = `600 12px ${font}`;
      if (pick) { const b = pick.v, small = (b[3] - b[1]) * k < 40; tag(pick.q.n, (b[0] + b[2]) / 2 * k + x, small ? b[1] * k + y - 12 : (b[1] + b[3]) / 2 * k + y, true); }
      if (z < 4) labels.forEach(([u, a, b]) => tag(u, a * k + x, b * k + y));
      else { g.font = `12px ${font}`;
        for (const [n, a, b, w, c] of named) { if (w * k < 46 || used.length > 62) break; if (c !== pick && g.measureText(n).width < w * k) tag(n, a * k + x, b * k + y); } }
      // scale bar
      const room = Math.min(120, W * 0.25) / k, e = 10 ** Math.floor(Math.log10(room)), len = [5, 2, 1].map(m => m * e).find(v => v <= room), sw = len * k;
      const rule = () => { g.beginPath(); g.moveTo(12, H - 17); g.lineTo(12, H - 12); g.lineTo(12 + sw, H - 12); g.lineTo(12 + sw, H - 17); g.stroke(); };
      g.lineWidth = 4; rule(); g.strokeStyle = ink; g.lineWidth = 1.5; rule();
      g.font = `12px ${font}`; g.strokeStyle = halo; g.lineWidth = 3; g.textAlign = "left"; g.strokeText(`${num(len)} km`, 12, H - 26); g.fillText(`${num(len)} km`, 12, H - 26);
    };
    const draw = () => { raf ||= requestAnimationFrame(() => { raf = 0; if (W) paint(); }); };
    const zoomOut = $("[data-zoom=out]"), reset = $("[data-zoom=reset]"), zoomIn = $("[data-zoom=in]");
    const move = (nz, X = W / 2, Y = H / 2, dx = 0, dy = 0) => {   // zoom about a point; the middle of the view stays on the map
      const [k, x, y] = at(), ax = (X - x) / k, ay = (Y - y) / k;
      z = Math.min(MAX, Math.max(1, nz));
      cx = ax - (X + dx - W / 2) / (k0 * z); cy = ay - (Y + dy - H / 2) / (k0 * z);
      settle(); };
    const settle = () => {
      if (z === 1) [cx, cy] = mid;
      cx = Math.min(full[2], Math.max(full[0], cx)); cy = Math.min(full[3], Math.max(full[1], cy));
      cv.style.touchAction = z > 1 ? "none" : "pan-y"; cv.style.cursor = z > 1 ? "grab" : "";
      zoomOut.disabled = reset.disabled = z === 1; zoomIn.disabled = z === MAX; draw(); };
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; const d = devicePixelRatio || 1; cv.width = W * d; cv.height = H * d;
      k0 = 0.95 * Math.min(W / (full[2] - full[0]), H / (full[3] - full[1])); settle(); };

    // ---- one municipality ----
    const status = c => c.inside ? T.statusIn : c.q.r ? T.statusOut : T.statusNone;
    const choose = (c, go) => {
      pick = c;
      if (!c) { panel.replaceChildren(make("p", T.hint, "cf-map-hint")); return draw(); }
      const { q } = c, box = [make("p", `${q.n} (${q.u})`, "cf-map-name"), make("p", c.q.r ? `${T.statusOut}: ${D.reasons[q.r][lang]}.` : `${status(c)}.`)];
      const rows = [];
      if (c.inside) { rows.push([T.year, String(c.year)]); if (q.s) rows.push([T.scale, q.s]);
        rows.push([T.processes, PROCESSES.filter((_, i) => q.p & 1 << i).map(p => T[p]).join(", ")]); }
      if (rows.length) { const dl = make("dl"); rows.forEach(([a, b]) => dl.append(make("dt", a), make("dd", b))); box.push(dl); }
      if (q.h && q.r !== "otherlink") { const a = make("a", T.link); a.href = `https://rigeo.sgb.gov.br/handle/${q.h}`; a.target = "_blank"; a.rel = "noopener"; const p = make("p"); p.append(a); box.push(p); }
      panel.replaceChildren(...box);
      if (go) { const b = c.v; z = Math.min(MAX, Math.max(1, 0.3 * Math.min(W / (b[2] - b[0]), H / (b[3] - b[1])) / k0)); cx = (b[0] + b[2]) / 2; cy = (b[1] + b[3]) / 2; settle(); }
      draw(); };
    const under = (X, Y) => { const [k, x, y] = at(), a = (X - x) / k, b = (Y - y) / k; g.setTransform(1, 0, 0, 1, 0, 0);
      return cells.find(c => a >= c.b[0] && a <= c.b[2] && b >= c.b[1] && b <= c.b[3] && g.isPointInPath(c.p, a, b)) || null; };
    const hide = () => { tip.hidden = true; if (hot) { hot = null; draw(); } };
    const hover = (X, Y) => {
      const c = under(X, Y); if (!c) return hide();
      if (c !== hot) { hot = c; tip.replaceChildren(make("b", `${c.q.n} (${c.q.u})`), make("span", c.inside ? `${T.statusIn} (${c.year})` : status(c))); tip.hidden = false; draw(); }
      const w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = Math.max(4, X + 14 + w < W ? X + 14 : X - 14 - w) + "px"; tip.style.top = Math.max(4, Y - h - 10) + "px"; };

    // ---- pointer ----
    const on = new Map(), pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let from = null;   // where the press began, while it can still be a click
    cv.addEventListener("pointerdown", e => { const q = pos(e); on.set(e.pointerId, q); from = on.size === 1 ? q : null; if (z > 1 || on.size > 1) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => {
      const q = pos(e), o = on.get(e.pointerId);
      if (!o) { if (e.pointerType === "mouse") hover(...q); return; }
      if (from && Math.hypot(q[0] - from[0], q[1] - from[1]) < 6) return;   // a shaky click is still a click
      from = null;
      const two = [...on.keys()].find(i => i !== e.pointerId);
      if (two != null) { const t = on.get(two), d = p => Math.hypot(p[0] - t[0], p[1] - t[1]), m = p => [(p[0] + t[0]) / 2, (p[1] + t[1]) / 2], a = m(o), b = m(q);
        hide(); move(z * d(q) / (d(o) || 1), ...a, b[0] - a[0], b[1] - a[1]); }
      else if (z > 1) { hide(); move(z, ...o, q[0] - o[0], q[1] - o[1]); }
      on.set(e.pointerId, q); });
    cv.addEventListener("pointerup", e => { on.delete(e.pointerId); if (from) { const c = under(...from); input.value = c ? `${c.q.n} (${c.q.u})` : ""; choose(c); } from = null; });
    cv.addEventListener("pointercancel", e => { on.delete(e.pointerId); from = null; hide(); });
    cv.addEventListener("pointerleave", hide);
    cv.addEventListener("dblclick", e => { hide(); move(z * 2, ...pos(e)); });
    cv.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return hide();   // a plain wheel scrolls the page
      e.preventDefault(); hide(); const dy = e.deltaY * (e.deltaMode ? 30 : 1); move(z * Math.exp(-Math.max(-150, Math.min(150, dy)) / 200), ...pos(e)); }, { passive: false });
    zoomIn.onclick = () => move(z * 1.8); zoomOut.onclick = () => move(z / 1.8); reset.onclick = () => move(1);

    // ---- search ----
    let found = [], now = -1;
    const close = () => { list.hidden = true; now = -1; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); };
    const mark = i => { now = i; [...list.children].forEach((o, n) => o.setAttribute("aria-selected", n === i)); const o = list.children[i];
      if (o) { input.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); } };
    const take = c => { input.value = `${c.q.n} (${c.q.u})`; close(); choose(c, true); };
    const seek = () => {
      const s = plain(input.value); if (s.length < 2) return close();
      const rank = c => { const k = c.key, full = `${k} ${c.q.u.toLowerCase()}`; return k === s || full === s ? 0 : full.startsWith(s) ? 1 : full.includes(` ${s}`) ? 2 : 9; };
      found = cells.map(c => [rank(c), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].key.localeCompare(b[1].key)).slice(0, 8).map(x => x[1]);
      list.replaceChildren(...(found.length ? found.map((c, i) => { const o = make("li", `${c.q.n} (${c.q.u})`); o.id = `${list.id}-${i}`; o.setAttribute("role", "option"); o.setAttribute("aria-selected", "false");
        o.onpointerdown = e => e.preventDefault(); o.onclick = () => take(c); return o; }) : [make("li", T.nothing, "cf-map-nothing")]));
      list.hidden = false; now = -1; input.setAttribute("aria-expanded", "true"); input.removeAttribute("aria-activedescendant"); };
    input.addEventListener("input", seek);
    input.addEventListener("focus", () => input.select());
    input.addEventListener("blur", close);
    input.addEventListener("keydown", e => {
      if (e.key === "Escape") { if (list.hidden) { input.value = ""; choose(null); } return close(); }
      if (e.key === "Enter") { e.preventDefault(); if (list.hidden) seek(); if (!list.hidden && found.length) take(found[Math.max(0, now)]); return; }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault(); if (list.hidden) seek(); if (list.hidden || !found.length) return;
      mark(e.key === "ArrowDown" ? (now + 1) % found.length : (now <= 0 ? found.length : now) - 1); });

    view.onchange = () => paintBy(view.value);
    [cx, cy] = mid; root.querySelectorAll("[disabled]").forEach(e => e.disabled = false);
    paintBy(view.value); choose(null); size();
    new ResizeObserver(size).observe(stage);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.fonts?.ready.then(draw);
  };

  // the data only comes when the reader gets near the map
  const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target);
    start(e.target).catch(err => { console.error("sgb-map:", err); e.target.querySelector(".cf-map-hint").textContent = JSON.parse(e.target.dataset.text).failed; }); }), { rootMargin: "600px" });
  document.querySelectorAll(".cf-map").forEach(e => seen.observe(e));
})();
