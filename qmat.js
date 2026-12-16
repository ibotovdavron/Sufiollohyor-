/* So‘fi Ollohyor — «Qiziqarli matematika»: koordinata tekisligida 6 ta interaktiv o‘yin.
   1) Sirli rasm   2) Ko‘zgu (simmetriya)   3) To‘rt chorak (kesib yopishtirish)
   4) Funksiya rassomi   5) Koordinata ovchisi   6) Misol bilan bo‘ya */
(() => {
  "use strict";
  const app = document.getElementById("qmApp");
  if (!app) return;
  const NS = "http://www.w3.org/2000/svg";
  const S = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a || {}) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const H = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fm = (n) => (n < 0 ? "−" + Math.abs(n) : String(n));
  const pt = (p) => `(${fm(p[0])}; ${fm(p[1])})`;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /* ---------- saqlash (faqat shu brauzerda: yulduzlar va rekordlar) ---------- */
  const KEY = "qmat_v1";
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* bo‘sh */ } };
  const setBest = (id, v) => { if ((store[id] || 0) < v) { store[id] = v; save(); return true; } return false; };
  const starsFor = (mist) => (mist <= 2 ? 3 : mist <= 6 ? 2 : 1);
  const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);

  /* ---------- ranglar ---------- */
  const COL = {
    "qora": "#1f2937", "sariq": "#facc15", "qizil": "#ef4444", "jigarrang": "#92400e", "to‘q sariq": "#f97316",
    "binafsha": "#8b5cf6", "yashil": "#22c55e", "to‘q yashil": "#15803d", "ko‘k": "#2563eb", "havorang": "#7dd3fc",
    "pushti": "#f9a8d4", "kulrang": "#9ca3af", "kumush": "#cbd5e1", "oq": "#ffffff", "bej": "#fde7c4"
  };

  /* ---------- rasmlar (koordinatalar −10…10) ---------- */
  const F = (c, p, t) => ({ c, p, t: t || "poly" });
  const PICS = [
    { id: "uy", name: "Uycha", f: [
      F("kulrang", [[3, 4], [3, 8], [5, 8], [5, 4]]),
      F("sariq", [[-6, -7], [6, -7], [6, 1], [-6, 1]]),
      F("qizil", [[-8, 1], [0, 8], [8, 1]]),
      F("jigarrang", [[-1, -7], [-1, -2], [2, -2], [2, -7]]),
      F("havorang", [[-5, -4], [-5, -1], [-2, -1], [-2, -4]]),
      F("havorang", [[3, -4], [3, -1], [5, -1], [5, -4]]),
      F("yashil", [[-10, -7], [10, -7], [10, -9], [-10, -9]]),
      F("sariq", [[-9, 7], [-8, 6], [-7, 6], [-6, 7], [-6, 8], [-7, 9], [-8, 9], [-9, 8]])
    ] },
    { id: "raketa", name: "Raketa", sym: "y", f: [
      F("qizil", [[-2, -5], [-5, -8], [-5, -3], [-2, 0]]),
      F("qizil", [[2, -5], [5, -8], [5, -3], [2, 0]]),
      F("to‘q sariq", [[-2, -5], [-1, -9], [0, -7], [1, -9], [2, -5]]),
      F("kumush", [[-2, -5], [-2, 4], [0, 8], [2, 4], [2, -5]]),
      F("havorang", [[-1, 1], [-1, 3], [1, 3], [1, 1]]),
      F("qizil", [[-2, 4], [0, 8], [2, 4]]),
      F("sariq", [[-8, 7], [-7, 8], [-6, 7], [-7, 6]]),
      F("sariq", [[6, 7], [7, 8], [8, 7], [7, 6]])
    ] },
    { id: "baliq", name: "Baliq", sym: "x", f: [
      F("sariq", [[-2, 3], [0, 8], [3, 4]]),
      F("sariq", [[-2, -3], [0, -8], [3, -4]]),
      F("qizil", [[-6, 0], [-10, 4], [-9, 0], [-10, -4]]),
      F("to‘q sariq", [[-6, 0], [-3, 4], [2, 5], [6, 2], [7, 0], [6, -2], [2, -5], [-3, -4]]),
      F("qora", [[3, 1], [3, 2], [4, 2], [4, 1]]),
      F("qizil", [[-1, 3], [0, 0], [-1, -3]], "line"),
      F("havorang", [[7, 5], [8, 6], [9, 5], [8, 4]]),
      F("havorang", [[8, 8], [9, 9], [10, 8], [9, 7]])
    ] },
    { id: "daraxt", name: "Archa", sym: "y", f: [
      F("oq", [[-10, -9], [10, -9], [10, -10], [-10, -10]]),
      F("jigarrang", [[-1, -9], [-1, -2], [1, -2], [1, -9]]),
      F("to‘q yashil", [[-7, -3], [0, 3], [7, -3]]),
      F("yashil", [[-6, 0], [0, 6], [6, 0]]),
      F("to‘q yashil", [[-4, 4], [0, 9], [4, 4]]),
      F("sariq", [[0, 10], [1, 9], [0, 8], [-1, 9]]),
      F("qizil", [[-3, -2], [-3, -1], [-2, -1], [-2, -2]]),
      F("qizil", [[2, -2], [2, -1], [3, -1], [3, -2]])
    ] },
    { id: "kema", name: "Yelkanli kema", f: [
      F("havorang", [[-10, -7], [10, -7], [10, -10], [-10, -10]]),
      F("jigarrang", [[-8, -3], [8, -3], [5, -7], [-5, -7]]),
      F("qora", [[0, -3], [0, 9], [1, 9], [1, -3]]),
      F("oq", [[-1, -1], [-1, 8], [-7, -1]]),
      F("qizil", [[2, 0], [2, 8], [7, 0]]),
      F("qizil", [[1, 9], [4, 8], [1, 7]]),
      F("sariq", [[-9, 8], [-8, 9], [-7, 8], [-8, 7]]),
      F("oq", [[-4, -5], [-4, -4], [-3, -4], [-3, -5]]),
      F("oq", [[3, -5], [3, -4], [4, -4], [4, -5]])
    ] },
    { id: "mushuk", name: "Mushukcha", sym: "y", f: [
      F("to‘q sariq", [[-6, -4], [-7, 1], [-6, 7], [-3, 4], [3, 4], [6, 7], [7, 1], [6, -4], [3, -6], [-3, -6]]),
      F("pushti", [[-6, 5], [-6, 3], [-4, 4]]),
      F("pushti", [[6, 5], [6, 3], [4, 4]]),
      F("yashil", [[-4, 0], [-3, 2], [-2, 0], [-3, -1]]),
      F("yashil", [[2, 0], [3, 2], [4, 0], [3, -1]]),
      F("pushti", [[-1, -1], [1, -1], [0, -2]]),
      F("qora", [[-2, -3], [-1, -4], [0, -3], [1, -4], [2, -3]], "line"),
      F("qora", [[-3, -2], [-9, -1]], "line"),
      F("qora", [[-3, -3], [-9, -4]], "line"),
      F("qora", [[3, -2], [9, -1]], "line"),
      F("qora", [[3, -3], [9, -4]], "line")
    ] }
  ];
  const mx = (fig) => F(fig.c, fig.p.map(([x, y]) => [-x, y]), fig.t);
  const kapQ1 = [F("binafsha", [[0, 1], [3, 8], [8, 9], [9, 5], [5, 1]]), F("sariq", [[5, 5], [6, 7], [7, 5]]), F("qora", [[0, 0], [0, 6], [1, 5], [1, 0]]), F("qora", [[1, 5], [2, 8], [3, 10]], "line")];
  const kapQ4 = [F("pushti", [[0, -1], [5, -1], [8, -5], [5, -8], [1, -6]]), F("sariq", [[3, -4], [4, -6], [5, -4]]), F("qora", [[0, 0], [1, 0], [1, -5], [0, -6]])];
  const gulQ1 = [F("qizil", [[1, 1], [2, 6], [4, 7], [7, 4], [6, 2]]), F("sariq", [[0, 0], [0, 2], [2, 2], [2, 0]])];
  const gulQ4 = [F("yashil", [[0, -2], [1, -2], [1, -10], [0, -10]]), F("yashil", [[1, -8], [4, -10], [8, -10], [5, -8]]), F("pushti", [[1, -1], [2, -6], [4, -7], [7, -4], [6, -2]]), F("sariq", [[0, 0], [2, 0], [2, -2], [0, -2]])];
  const recol = (figs, from, to) => figs.map((f) => (f.c === from ? F(to, f.p, f.t) : f));
  const QPICS = [
    { id: "kapalak", name: "Kapalak", q: { 1: kapQ1, 2: kapQ1.map(mx), 3: kapQ4.map(mx), 4: kapQ4 } },
    { id: "gul", name: "Gul", q: { 1: gulQ1, 2: recol(gulQ1, "qizil", "to‘q sariq").map(mx), 3: recol(gulQ4, "pushti", "binafsha").map(mx), 4: gulQ4 } }
  ];
  const QR = { 1: { x0: 0, x1: 10, y0: 0, y1: 10 }, 2: { x0: -10, x1: 0, y0: 0, y1: 10 }, 3: { x0: -10, x1: 0, y0: -10, y1: 0 }, 4: { x0: 0, x1: 10, y0: -10, y1: 0 } };
  const QN = { 1: "I", 2: "II", 3: "III", 4: "IV" };
  const QS = { 1: "(+; +)", 2: "(−; +)", 3: "(−; −)", 4: "(+; −)" };
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  /* ---------- koordinata taxtasi (SVG) ---------- */
  function Board(host, R, opt) {
    R = Object.assign({ x0: -10, x1: 10, y0: -10, y1: 10 }, R || {});
    opt = opt || {};
    const pad = 1.3;
    const svg = S("svg", { viewBox: `${R.x0 - pad} ${-R.y1 - pad} ${R.x1 - R.x0 + 2 * pad} ${R.y1 - R.y0 + 2 * pad}`, class: "qb", role: "img", "aria-label": "Koordinata tekisligi" }, host);
    S("rect", { x: R.x0 - pad, y: -R.y1 - pad, width: R.x1 - R.x0 + 2 * pad, height: R.y1 - R.y0 + 2 * pad, class: "qb-bg" }, svg);
    const g = S("g", {}, svg);
    for (let x = R.x0; x <= R.x1; x++) S("line", { x1: x, y1: -R.y0, x2: x, y2: -R.y1, class: "gl" }, g);
    for (let y = R.y0; y <= R.y1; y++) S("line", { x1: R.x0, y1: -y, x2: R.x1, y2: -y, class: "gl" }, g);
    const ay = Math.min(Math.max(0, R.y0), R.y1), ax = Math.min(Math.max(0, R.x0), R.x1);
    S("line", { x1: R.x0 - 0.6, y1: -ay, x2: R.x1 + 0.6, y2: -ay, class: "ax" }, g);
    S("line", { x1: ax, y1: -R.y0 + 0.6, x2: ax, y2: -R.y1 - 0.6, class: "ax" }, g);
    S("path", { d: `M${R.x1 + 0.9} ${-ay} l-.45 -.22 v.44z`, class: "ar" }, g);
    S("path", { d: `M${ax} ${-R.y1 - 0.9} l-.22 .45 h.44z`, class: "ar" }, g);
    if (opt.labels !== false) {
      for (let x = R.x0; x <= R.x1; x++) if (x !== 0) S("text", { x, y: -ay + 0.62, class: "lb", "text-anchor": "middle" }, g).textContent = fm(x);
      for (let y = R.y0; y <= R.y1; y++) if (y !== 0) S("text", { x: ax - 0.22, y: -y + 0.15, class: "lb", "text-anchor": "end" }, g).textContent = fm(y);
      S("text", { x: ax - 0.22, y: -ay + 0.62, class: "lb", "text-anchor": "end" }, g).textContent = "0";
      S("text", { x: R.x1 + 0.75, y: -ay - 0.35, class: "lb lb-ax", "text-anchor": "middle" }, g).textContent = "x";
      S("text", { x: ax + 0.45, y: -R.y1 - 0.7, class: "lb lb-ax", "text-anchor": "start" }, g).textContent = "y";
    }
    const L = {};
    ["fill", "line", "dot", "top"].forEach((k) => { L[k] = S("g", { class: "ly-" + k }, svg); });
    const hov = S("g", { class: "hov", style: "display:none" }, svg);
    const hc = S("circle", { r: 0.28 }, hov);
    const ht = S("text", { class: "hov-t" }, hov);
    let pick = null;
    const world = (e) => {
      const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const m = svg.getScreenCTM(); if (!m) return null;
      const q = p.matrixTransform(m.inverse());
      return [q.x, -q.y];
    };
    const snap = (e) => {
      const w = world(e); if (!w) return null;
      const x = Math.round(w[0]), y = Math.round(w[1]);
      if (Math.hypot(w[0] - x, w[1] - y) > 0.55 || x < R.x0 || x > R.x1 || y < R.y0 || y > R.y1) return null;
      return [x, y];
    };
    svg.addEventListener("click", (e) => { const s = snap(e); if (s && pick) pick(s[0], s[1]); });
    svg.addEventListener("pointermove", (e) => {
      if (!pick || e.pointerType !== "mouse") return;
      const s = snap(e);
      if (!s) { hov.style.display = "none"; return; }
      hov.style.display = "";
      hc.setAttribute("cx", s[0]); hc.setAttribute("cy", -s[1]);
      ht.textContent = pt(s);
      const right = s[0] > R.x1 - 3;
      ht.setAttribute("x", s[0] + (right ? -0.45 : 0.45)); ht.setAttribute("y", -s[1] - 0.45);
      ht.setAttribute("text-anchor", right ? "end" : "start");
    });
    svg.addEventListener("pointerleave", () => { hov.style.display = "none"; });
    const P = (pts) => pts.map(([x, y]) => `${x},${-y}`).join(" ");
    const api = {
      svg, L, R, P,
      onPick(cb) { pick = cb; svg.classList.toggle("pickable", !!cb); },
      clear(...ks) { ks.forEach((k) => { L[k].textContent = ""; }); },
      fig(f, layer, extra) {
        const a = Object.assign(f.t === "line" ? { points: P(f.p), class: "fg-line", stroke: COL[f.c] } : { points: P(f.p), class: "fg", fill: COL[f.c] }, extra || {});
        return S(f.t === "line" ? "polyline" : "polygon", a, L[layer || "fill"]);
      },
      dot(x, y, cls, layer) { return S("circle", { cx: x, cy: -y, r: 0.2, class: cls || "dt" }, L[layer || "dot"]); },
      flash(x, y, cls) {
        const c = S("circle", { cx: x, cy: -y, r: 0.42, class: cls || "fl-bad" }, L.top);
        setTimeout(() => c.remove(), 1100);
      }
    };
    return api;
  }

  /* kichik (ko‘rgazma) rasm — faqat shakllar */
  function miniSvg(figs, R, cls) {
    R = R || { x0: -10, x1: 10, y0: -10, y1: 10 };
    const svg = S("svg", { viewBox: `${R.x0} ${-R.y1} ${R.x1 - R.x0} ${R.y1 - R.y0}`, class: cls || "qmini", preserveAspectRatio: "none" });
    S("rect", { x: R.x0, y: -R.y1, width: R.x1 - R.x0, height: R.y1 - R.y0, class: "qb-bg" }, svg);
    for (let x = R.x0; x <= R.x1; x++) S("line", { x1: x, y1: -R.y0, x2: x, y2: -R.y1, class: "gl" }, svg);
    for (let y = R.y0; y <= R.y1; y++) S("line", { x1: R.x0, y1: -y, x2: R.x1, y2: -y, class: "gl" }, svg);
    const P = (pts) => pts.map(([x, y]) => `${x},${-y}`).join(" ");
    figs.forEach((f) => S(f.t === "line" ? "polyline" : "polygon", f.t === "line" ? { points: P(f.p), class: "fg-line", stroke: COL[f.c] } : { points: P(f.p), class: "fg", fill: COL[f.c] }, svg));
    return svg;
  }

  /* ---------- umumiy: sarlavha, natija oynasi ---------- */
  function shell(title, sub) {
    app.innerHTML = "";
    const top = H(`<div class="qm-top"><button class="qm-back" type="button">← Menyu</button><div class="qm-tt"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div><div class="qm-stat" aria-live="polite"></div></div>`);
    top.querySelector(".qm-back").onclick = () => go("");
    app.appendChild(top);
    return top.querySelector(".qm-stat");
  }
  function win(title, html, again) {
    const ov = H(`<div class="qm-ov" role="dialog" aria-modal="true"><div class="qm-win"><div class="qm-win-e">🎉</div><h2>${title}</h2><div class="qm-win-b">${html}</div><div class="qm-win-btns"><button class="btn" data-a="again" type="button">↻ Yana o‘ynash</button><button class="btn ghost" data-a="menu" type="button">☰ Menyu</button><button class="btn ghost" data-a="close" type="button">👁 Rasmni ko‘rish</button></div></div></div>`);
    ov.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      ov.remove();
      if (a.dataset.a === "again") again(); else if (a.dataset.a === "menu") go("");
    });
    document.body.appendChild(ov);
    ov.querySelector("[data-a=again]").focus();
  }
  const say = (el, txt, cls) => { el.className = "qm-msg " + (cls || ""); el.innerHTML = txt; };

  /* ---------- nuqtalarni ketma-ket belgilash (1- va 3-o‘yin) ---------- */
  function Plotter(B, figs, list, st, ev) {
    const base = st.base || 0;
    list.innerHTML = figs.map((f, i) => `<div class="qf" data-i="${i}"><div class="qf-h"><i style="background:${COL[f.c]}"></i><b>${LET[base + i]}-${f.t === "line" ? "chiziq" : "shakl"}</b><span>${f.c}</span></div><div class="qf-p">${f.p.map((p, j) => `<span data-j="${j}">${pt(p)}</span>`).join("")}</div></div>`).join("");
    function draw() {
      B.clear("fill", "line", "dot");
      for (let i = 0; i < Math.min(st.fi, figs.length); i++) B.fig(figs[i]);
      if (st.fi < figs.length && st.pi > 0) {
        const f = figs[st.fi], done = f.p.slice(0, st.pi);
        if (done.length > 1) S("polyline", { points: B.P(done), class: "cur-line" }, B.L.line);
        done.forEach(([x, y]) => B.dot(x, y, "dt"));
      }
      list.querySelectorAll(".qf").forEach((el) => {
        const i = +el.dataset.i;
        el.classList.toggle("ok", i < st.fi); el.classList.toggle("on", i === st.fi);
        el.querySelectorAll("[data-j]").forEach((s) => {
          const j = +s.dataset.j;
          s.className = i < st.fi || (i === st.fi && j < st.pi) ? "ok" : i === st.fi && j === st.pi ? "on" : "";
        });
      });
      const on = list.querySelector(".qf.on");
      if (on && list.scrollHeight > list.clientHeight) list.scrollTop = on.offsetTop - list.offsetTop - 8;
    }
    B.onPick((x, y) => {
      if (st.fi >= figs.length) return;
      const [tx, ty] = figs[st.fi].p[st.pi];
      if (x === tx && y === ty) {
        st.pi++;
        if (st.pi === figs[st.fi].p.length) { st.fi++; st.pi = 0; }
        draw(); ev.ok && ev.ok();
        if (st.fi >= figs.length) { B.onPick(null); ev.done && ev.done(); }
      } else { B.flash(x, y); ev.bad && ev.bad([x, y], [tx, ty]); }
    });
    draw();
    return { hint() { if (st.fi < figs.length) { const [x, y] = figs[st.fi].p[st.pi]; B.flash(x, y, "fl-hint"); } } };
  }

  /* ================= 1. SIRLI RASM ================= */
  function g1(idx) {
    if (idx == null) {
      shell("🖼️ Sirli rasm", "Rasmni tanlang. Nuqtalarni belgilang, tutashtiring — rasm o‘zi paydo bo‘ladi!");
      const grid = H(`<div class="qm-gal"></div>`);
      PICS.forEach((p, i) => {
        const s = store["r_" + p.id] || 0;
        const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art"></div><b>${s ? p.name : "Sirli rasm " + (i + 1)}</b><span class="st">${starStr(s)}</span></button>`);
        const art = c.querySelector(".qm-gi-art");
        if (s) art.appendChild(miniSvg(p.f)); else art.innerHTML = `<span class="qm-q">?</span>`;
        c.onclick = () => g1(i);
        grid.appendChild(c);
      });
      app.appendChild(printBtn("r", 0));
      app.appendChild(grid);
      return;
    }
    const pic = PICS[idx];
    const stat = shell(`🖼️ Sirli rasm ${idx + 1}`, "Ro‘yxatdagi nuqtalarni tartib bilan bosing. Har bir shakl tugagach, u bo‘yaladi.");
    const wrap = H(`<div class="qm-play"><div class="qm-bd"></div><aside class="qm-side"><div class="qm-msg">Birinchi nuqtani toping: avval <b>x</b> bo‘yicha o‘ngga/chapga, keyin <b>y</b> bo‘yicha yuqoriga/pastga.</div><div class="qm-list"></div><div class="qm-tools"><button class="btn ghost" data-h type="button">💡 Yordam</button><button class="btn ghost" data-b type="button">← Rasmlar</button></div></aside></div>`);
    app.appendChild(wrap);
    const B = Board(wrap.querySelector(".qm-bd"));
    const msg = wrap.querySelector(".qm-msg");
    let mist = 0, hints = 0;
    const upd = () => { stat.innerHTML = `<span>❌ ${mist}</span><span>💡 ${hints}</span>`; };
    upd();
    const total = pic.f.reduce((s, f) => s + f.p.length, 0);
    let got = 0;
    const st1 = { fi: 0, pi: 0 };
    const P = Plotter(B, pic.f, wrap.querySelector(".qm-list"), st1, {
      ok() { got++; const f = pic.f[st1.fi]; say(msg, `✅ To‘g‘ri! ${got} / ${total} nuqta.${f ? ` Keyingisi: <b>${pt(f.p[st1.pi])}</b>${st1.pi === 0 ? ` — yangi shakl (${f.c})` : ""}` : ""}`, "good"); },
      bad(c, t) { mist++; upd(); say(msg, `Siz <b>${pt(c)}</b> nuqtani bosdingiz. Kerakli nuqta: <b>${pt(t)}</b> — x = ${fm(t[0])}, y = ${fm(t[1])}.`, "bad"); },
      done() {
        const s = starsFor(mist + hints);
        setBest("r_" + pic.id, s);
        say(msg, `🎉 Rasm tayyor: <b>${pic.name}</b>!`, "good");
        win(`${pic.name}!`, `<p class="qm-big">${starStr(s)}</p><p>Xatolar: ${mist} · Yordam: ${hints}</p>`, () => g1(idx));
      }
    });
    wrap.querySelector("[data-h]").onclick = () => { hints++; upd(); P.hint(); };
    wrap.querySelector("[data-b]").onclick = () => g1();
    wrap.querySelector(".qm-tools").appendChild(printBtn("r", idx));
  }

  /* ================= 2. KO‘ZGU (simmetriya) ================= */
  const MIR = PICS.filter((p) => p.sym).concat([{ id: "kapalak", name: "Kapalak", sym: "y", f: [].concat(QPICS[0].q[2], QPICS[0].q[3], QPICS[0].q[1], QPICS[0].q[4]) }]);
  function g2(idx) {
    if (idx == null) {
      shell("🪞 Ko‘zgu", "Rasmning faqat yarmi bor. Simmetriya o‘qiga nisbatan qolgan yarmini chizing!");
      const grid = H(`<div class="qm-gal"></div>`);
      MIR.forEach((p, i) => {
        const s = store["m_" + p.id] || 0;
        const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art"></div><b>${p.name}</b><small>${p.sym === "y" ? "Oy o‘qi" : "Ox o‘qi"}</small><span class="st">${starStr(s)}</span></button>`);
        const half = miniSvg(p.f);
        const R = p.sym === "y" ? { x: 0, y: -10, w: 10, h: 20 } : { x: -10, y: 0, w: 20, h: 10 };
        S("rect", { x: R.x, y: R.y, width: R.w, height: R.h, class: "qm-veil" }, half);
        c.querySelector(".qm-gi-art").appendChild(half);
        c.onclick = () => g2(i);
        grid.appendChild(c);
      });
      app.appendChild(grid);
      return;
    }
    const pic = MIR[idx], ax = pic.sym;
    const vis = ([x, y]) => (ax === "y" ? x <= 0 : y >= 0);
    const mir = ([x, y]) => (ax === "y" ? [-x, y] : [x, -y]);
    const k = ([x, y]) => x + "," + y;
    const targets = [], seen = new Set(), known = new Set();
    pic.f.forEach((f) => f.p.forEach((p) => { if (vis(p)) known.add(k(p)); else if (!seen.has(k(p))) { seen.add(k(p)); targets.push(p); } }));
    const axName = ax === "y" ? "Oy" : "Ox";
    const stat = shell(`🪞 Ko‘zgu: ${pic.name}`, `${axName} o‘qiga nisbatan simmetrik nuqtalarni belgilang.`);
    const wrap = H(`<div class="qm-play"><div class="qm-bd"></div><aside class="qm-side"><div class="qm-msg"></div><div class="qm-rule">${ax === "y" ? "Oy o‘qiga nisbatan: <b>(x; y) → (−x; y)</b> — x ishorasi o‘zgaradi, y o‘zgarmaydi." : "Ox o‘qiga nisbatan: <b>(x; y) → (x; −y)</b> — y ishorasi o‘zgaradi, x o‘zgarmaydi."}</div><div class="qm-list qm-pairs"></div><div class="qm-tools"><button class="btn ghost" data-h type="button">💡 Yordam</button><button class="btn ghost" data-b type="button">← Rasmlar</button></div></aside></div>`);
    app.appendChild(wrap);
    const B = Board(wrap.querySelector(".qm-bd"));
    const id = "qmclip" + Math.random().toString(36).slice(2, 7);
    const defs = S("defs", {}, B.svg);
    const cp = S("clipPath", { id }, defs);
    S("rect", ax === "y" ? { x: -12, y: -12, width: 12, height: 24 } : { x: -12, y: -12, width: 24, height: 12 }, cp);
    const picG = S("g", { "clip-path": `url(#${id})` }, B.L.fill);
    pic.f.forEach((f) => { const el = B.fig(f, "fill"); picG.appendChild(el); });
    S("line", ax === "y" ? { x1: 0, y1: 10.6, x2: 0, y2: -10.6, class: "sym-ax" } : { x1: -10.6, y1: 0, x2: 10.6, y2: 0, class: "sym-ax" }, B.L.line);
    const msg = wrap.querySelector(".qm-msg"), list = wrap.querySelector(".qm-pairs");
    let ti = 0, mist = 0, hints = 0;
    const upd = () => { stat.innerHTML = `<span>${ti} / ${targets.length}</span><span>❌ ${mist}</span>`; };
    function draw() {
      B.clear("dot");
      const ov = B.L.dot;
      pic.f.forEach((f) => {
        const n = f.p.length, m = f.t === "line" ? n - 1 : n;
        for (let i = 0; i < m; i++) {
          const a = f.p[i], b = f.p[(i + 1) % n];
          if ((!vis(a) || !vis(b)) && known.has(k(a)) && known.has(k(b))) S("line", { x1: a[0], y1: -a[1], x2: b[0], y2: -b[1], class: "mir-ed" }, ov);
        }
      });
      targets.slice(0, ti).forEach(([x, y]) => B.dot(x, y, "dt"));
      if (ti < targets.length) { const s = mir(targets[ti]); S("circle", { cx: s[0], cy: -s[1], r: 0.42, class: "src" }, ov); }
      list.innerHTML = targets.slice(0, ti).map((t) => `<div><span>${pt(mir(t))}</span> → <b>${pt(t)}</b></div>`).reverse().join("");
      upd();
    }
    function next() {
      if (ti < targets.length) say(msg, `Yashil halqadagi <b>${pt(mir(targets[ti]))}</b> nuqtaning simmetrigini toping.`);
    }
    B.onPick((x, y) => {
      const t = targets[ti]; if (!t) return;
      if (x === t[0] && y === t[1]) {
        known.add(k(t)); ti++; draw();
        if (ti >= targets.length) {
          B.onPick(null);
          picG.removeAttribute("clip-path"); B.clear("dot");
          const s = starsFor(mist + hints); setBest("m_" + pic.id, s);
          say(msg, `🎉 Rasm to‘liq: <b>${pic.name}</b>!`, "good");
          win("Simmetriya ustasi!", `<p class="qm-big">${starStr(s)}</p><p>Xatolar: ${mist} · Yordam: ${hints}</p>`, () => g2(idx));
        } else { say(msg, "✅ To‘g‘ri!", "good"); setTimeout(next, 700); }
      } else {
        mist++; B.flash(x, y); upd();
        const s = mir(t);
        say(msg, `Bu ${pt([x, y])}. ${pt(s)} uchun ${ax === "y" ? "x ning ishorasini" : "y ning ishorasini"} almashtiring: javob <b>${pt(t)}</b>.`, "bad");
      }
    });
    wrap.querySelector("[data-h]").onclick = () => { if (ti < targets.length) { hints++; B.flash(targets[ti][0], targets[ti][1], "fl-hint"); upd(); } };
    wrap.querySelector("[data-b]").onclick = () => g2();
    draw(); next();
  }

  /* ================= 3. TO‘RT CHORAK ================= */
  function g3(idx) {
    if (idx == null) {
      shell("🧩 To‘rt chorak", "Rasm 4 bo‘lakka bo‘lingan. Har bir chorakni chizing, keyin bo‘laklarni to‘g‘ri joyiga yopishtiring. 4 kishi bo‘lib o‘ynash mumkin!");
      const grid = H(`<div class="qm-gal"></div>`);
      QPICS.forEach((p, i) => {
        const s = store["q_" + p.id] || 0;
        const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art"></div><b>${s ? p.name : "Sirli rasm " + (i + 1)}</b><small>4 bo‘lak</small><span class="st">${starStr(s)}</span></button>`);
        const art = c.querySelector(".qm-gi-art");
        if (s) art.appendChild(miniSvg([].concat(p.q[1], p.q[2], p.q[3], p.q[4]))); else art.innerHTML = `<span class="qm-q">🧩</span>`;
        c.onclick = () => g3(i);
        grid.appendChild(c);
      });
      app.appendChild(printBtn("q", 0));
      app.appendChild(grid);
      return;
    }
    const pic = QPICS[idx];
    const state = { 1: { fi: 0, pi: 0 }, 2: { fi: 0, pi: 0 }, 3: { fi: 0, pi: 0 }, 4: { fi: 0, pi: 0 } };
    let base = 0;
    [1, 2, 3, 4].forEach((q) => { state[q].base = base; base += pic.q[q].length; });
    let mist = 0, hints = 0, cur = 1;
    const stat = shell(`🧩 To‘rt chorak`, "Chorakni tanlang. Har bir sherik o‘z chorakini chizadi.");
    const tabs = H(`<div class="qm-tabs"></div>`);
    const wrap = H(`<div class="qm-play"><div class="qm-bd qm-bd-q"></div><aside class="qm-side"><div class="qm-msg"></div><div class="qm-list"></div><div class="qm-tools"><button class="btn ghost" data-h type="button">💡 Yordam</button><button class="btn ghost" data-b type="button">← Rasmlar</button></div></aside></div>`);
    app.append(tabs, wrap);
    const msg = wrap.querySelector(".qm-msg"), list = wrap.querySelector(".qm-list"), bd = wrap.querySelector(".qm-bd");
    const doneQ = (q) => state[q].fi >= pic.q[q].length;
    const upd = () => { stat.innerHTML = `<span>❌ ${mist}</span><span>💡 ${hints}</span>`; };
    let P = null;
    function tabsDraw() {
      tabs.innerHTML = [1, 2, 3, 4].map((q) => `<button type="button" data-q="${q}" class="${q === cur ? "on" : ""} ${doneQ(q) ? "ok" : ""}"><b>${QN[q]} chorak</b><small>${QS[q]}</small>${doneQ(q) ? " ✓" : ""}</button>`).join("");
    }
    tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) open(+b.dataset.q); });
    function open(q) {
      cur = q; tabsDraw();
      bd.innerHTML = "";
      const B = Board(bd, QR[q]);
      say(msg, doneQ(q) ? `✅ ${QN[q]} chorak tayyor. Boshqa chorakni tanlang.` : `${QN[q]} chorak: barcha nuqtalarda x ${q === 1 || q === 4 ? "musbat" : "manfiy"}, y ${q <= 2 ? "musbat" : "manfiy"}.`);
      P = Plotter(B, pic.q[q], list, state[q], {
        ok() { const f = pic.q[q][state[q].fi]; say(msg, `✅ To‘g‘ri!${f ? ` Keyingisi: <b>${pt(f.p[state[q].pi])}</b>` : ""}`, "good"); },
        bad(c, t) { mist++; upd(); say(msg, `Siz <b>${pt(c)}</b> ni bosdingiz. Kerakli nuqta: <b>${pt(t)}</b>.`, "bad"); },
        done() {
          tabsDraw();
          const left = [1, 2, 3, 4].filter((x) => !doneQ(x));
          if (!left.length) setTimeout(assemble, 600);
          else { say(msg, `🎉 ${QN[q]} chorak tayyor! Endi ${QN[left[0]]} chorak.`, "good"); setTimeout(() => { if (cur === q) open(left[0]); }, 900); }
        }
      });
    }
    function assemble() {
      tabs.remove();
      wrap.innerHTML = `<div class="qm-asm"><div class="qm-msg">✂️ Bo‘laklar kesildi! Bo‘lakni tanlang va uni to‘g‘ri chorakka qo‘ying.</div><div class="qm-slots">${[2, 1, 3, 4].map((q) => `<button type="button" class="qm-slot" data-s="${q}"><span>${QN[q]}</span></button>`).join("")}</div><div class="qm-tray"></div></div>`;
      const m2 = wrap.querySelector(".qm-msg"), tray = wrap.querySelector(".qm-tray");
      let sel = null, placed = 0;
      shuffle([1, 2, 3, 4]).forEach((q, i) => {
        const b = H(`<button type="button" class="qm-piece" data-p="${q}"><small>${LET[i]}-bo‘lak</small></button>`);
        b.prepend(miniSvg(pic.q[q], QR[q]));
        b.onclick = () => { tray.querySelectorAll(".qm-piece").forEach((x) => x.classList.remove("sel")); b.classList.add("sel"); sel = b; say(m2, "Endi bu bo‘lak qaysi chorakka tegishli — o‘sha joyni bosing."); };
        tray.appendChild(b);
      });
      wrap.querySelectorAll(".qm-slot").forEach((s) => {
        s.onclick = () => {
          if (!sel || s.classList.contains("full")) return;
          const q = +sel.dataset.p;
          if (q === +s.dataset.s) {
            s.innerHTML = ""; s.appendChild(miniSvg(pic.q[q], QR[q])); s.classList.add("full");
            sel.remove(); sel = null; placed++;
            say(m2, "✅ To‘g‘ri joyga yopishtirildi!", "good");
            if (placed === 4) {
              wrap.querySelector(".qm-slots").classList.add("done");
              const s3 = starsFor(mist + hints); setBest("q_" + pic.id, s3);
              say(m2, `🎉 Rasm yig‘ildi: <b>${pic.name}</b>!`, "good");
              win(`${pic.name}!`, `<p class="qm-big">${starStr(s3)}</p><p>Xatolar: ${mist} · Yordam: ${hints}</p>`, () => g3(idx));
            }
          } else { mist++; upd(); s.classList.add("shake"); setTimeout(() => s.classList.remove("shake"), 500); say(m2, `Yo‘q, bu bo‘lak ${QN[+s.dataset.s]} chorakka tegishli emas. Bo‘lakdagi rasmga va koordinatalar ishorasiga qarang.`, "bad"); }
        };
      });
    }
    wrap.querySelector("[data-h]").onclick = () => { if (P) { hints++; upd(); P.hint(); } };
    wrap.querySelector("[data-b]").onclick = () => g3();
    wrap.querySelector(".qm-tools").appendChild(printBtn("q", idx));
    upd(); open(1);
  }

  /* ================= 4. FUNKSIYA RASSOMI ================= */
  function parseFn(src) {
    let s = String(src || "").toLowerCase().replace(/\s+/g, "").replace(/[−–—]/g, "-").replace(/,/g, ".").replace(/[×·]/g, "*").replace(/:/g, "/").replace(/²/g, "^2").replace(/³/g, "^3");
    if (/^x=/.test(s)) { const v = Number(s.slice(2)); if (s.length < 3 || !isFinite(v)) throw new Error("x = son ko‘rinishida yozing, masalan: x = −5"); return { v }; }
    s = s.replace(/^(y|f\(x\))=/, "");
    if (!s) throw new Error("Funksiyani yozing, masalan: y = 2x + 1");
    let o = "", d = 0;
    for (const c of s) {
      if (c === "|") { if (d > 0 && /[0-9x)]$/.test(o)) { o += ")"; d--; } else { o += "abs("; d++; } } else o += c;
    }
    if (d) throw new Error("Modul belgisi | yopilmagan");
    const toks = o.match(/\d+\.?\d*|\.\d+|x|abs|sqrt|[+\-*/^()]/g) || [];
    if (toks.join("") !== o) throw new Error("Tushunarsiz belgi bor. Faqat x, sonlar, + − * / ^ ( ) va |x| ishlating.");
    let js = "", prev = "";
    for (const t of toks) {
      const starts = /^[\d.]/.test(t) || t === "x" || t === "(" || t === "abs" || t === "sqrt";
      const pv = /^[\d.]/.test(prev) || prev === "x" || prev === ")";
      if (pv && starts) js += "*";
      if (t === "-" && (prev === "" || /^[+\-*/^(]$/.test(prev))) js += "(-1)*";
      else if (t === "+" && (prev === "" || /^[+\-*/^(]$/.test(prev))) { /* unar plyus */ }
      else js += t === "^" ? "**" : t;
      prev = t === "-" && (prev === "" || /^[+\-*/^(]$/.test(prev)) ? "*" : t;
    }
    let fn;
    try { fn = new Function("x", `"use strict";const abs=Math.abs,sqrt=Math.sqrt;return (${js});`); fn(0.37); } catch (e) { throw new Error("Ifodada xato bor. Masalan: y = −x + 8 yoki y = x^2 − 4"); }
    return { f: fn };
  }
  const LV = [
    { name: "Uycha", tip: "y = a (gorizontal), x = a (vertikal) va y = kx + b", p: [
      { f: "-3", a: -5, b: 5, c: "jigarrang" }, { v: -5, a: -3, b: 3, c: "jigarrang" }, { v: 5, a: -3, b: 3, c: "jigarrang" },
      { f: "3", a: -5, b: 5, c: "qizil" }, { f: "x+8", a: -5, b: 0, c: "qizil" }, { f: "-x+8", a: 0, b: 5, c: "qizil" }] },
    { name: "Romb", tip: "y = x + b va y = −x + b", p: [
      { f: "x+6", a: -6, b: 0, c: "binafsha" }, { f: "-x+6", a: 0, b: 6, c: "binafsha" }, { f: "x-6", a: 0, b: 6, c: "binafsha" },
      { f: "-x-6", a: -6, b: 0, c: "binafsha" }, { f: "0", a: -6, b: 6, c: "pushti" }, { v: 0, a: -6, b: 6, c: "pushti" }] },
    { name: "Tog‘lar", tip: "k — burchak koeffitsiyenti: k = 2 tik, k = −1 pastga", p: [
      { f: "2x+10", a: -5, b: -2, c: "to‘q yashil" }, { f: "-x+4", a: -2, b: 1, c: "to‘q yashil" }, { f: "x+2", a: 1, b: 4, c: "to‘q yashil" },
      { f: "-2x+14", a: 4, b: 7, c: "to‘q yashil" }, { f: "0", a: -5, b: 7, c: "jigarrang" }] },
    { name: "Kema", tip: "Kasr koeffitsiyent: y = −1.5x + 8", p: [
      { f: "-5", a: -5, b: 5, c: "jigarrang" }, { f: "-x-10", a: -8, b: -5, c: "jigarrang" }, { f: "x-10", a: 5, b: 8, c: "jigarrang" },
      { f: "-2", a: -8, b: 8, c: "jigarrang" }, { v: 0, a: -2, b: 8, c: "qora" }, { f: "-1.5x+8", a: 0, b: 6, c: "qizil" }, { f: "-1", a: 0, b: 6, c: "qizil" }] },
    { name: "Toj", tip: "Modul: y = |x − a| + b", p: [
      { f: "0", a: -6, b: 6, c: "sariq" }, { v: -6, a: 0, b: 8, c: "sariq" }, { v: 6, a: 0, b: 8, c: "sariq" },
      { f: "|x+3|+5", a: -6, b: 0, c: "sariq" }, { f: "|x-3|+5", a: 0, b: 6, c: "sariq" }, { f: "2", a: -6, b: 6, c: "qizil" }] },
    { name: "Tabassum", tip: "Parabola: y = ax² + c va y = −(x − a)² + b", p: [
      { f: "-x^2/7+7", a: -7, b: 7, c: "to‘q sariq" }, { f: "x^2/7-7", a: -7, b: 7, c: "to‘q sariq" },
      { f: "-(x+3)^2+4", a: -4, b: -2, c: "qora" }, { f: "-(x-3)^2+4", a: 2, b: 4, c: "qora" },
      { f: "x^2/4-5", a: -4, b: 4, c: "qizil" }, { f: "|x|-1", a: -1, b: 1, c: "qora" }] }
  ];
  LV.forEach((l) => l.p.forEach((p) => { if (p.f != null) p.fn = parseFn(p.f).f; }));
  const samples = (p, fn) => {
    const pts = [];
    if (p.v != null) return [[p.v, p.a], [p.v, p.b]];
    for (let i = 0; i <= 80; i++) { const x = p.a + ((p.b - p.a) * i) / 80; pts.push([x, fn(x)]); }
    return pts;
  };
  const rnd2 = (n) => Math.round(n * 100) / 100;
  function g4(idx) {
    if (idx == null) {
      shell("📈 Funksiya rassomi", "Kulrang punktir chiziqlar — rasmning chizmasi. Har biriga mos funksiya formulasini yozing!");
      const grid = H(`<div class="qm-gal"></div>`);
      LV.forEach((l, i) => {
        const s = store["f_" + i] || 0;
        const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art"></div><b>${i + 1}. ${l.name}</b><small>${esc(l.tip)}</small><span class="st">${starStr(s)}</span></button>`);
        const svg = miniSvg([]);
        l.p.forEach((p) => S("polyline", { points: samples(p, p.fn).map(([x, y]) => `${x},${-y}`).join(" "), class: s ? "fg-line" : "fn-tg", stroke: COL[p.c] }, svg));
        c.querySelector(".qm-gi-art").appendChild(svg);
        c.onclick = () => g4(i);
        grid.appendChild(c);
      });
      app.appendChild(grid);
      return;
    }
    const lv = LV[idx];
    const stat = shell(`📈 ${idx + 1}. ${lv.name}`, esc(lv.tip));
    const wrap = H(`<div class="qm-play"><div class="qm-bd"></div><aside class="qm-side"><div class="qm-msg"></div><form class="qm-fx" autocomplete="off"><label>y =</label><input type="text" spellcheck="false" autocapitalize="off" placeholder="masalan: 2x + 1"><button class="btn" type="submit">✓</button></form><div class="qm-keys">${["x", "+", "−", "/", "^2", "|x|", "(", ")", ".", "x = "].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}<button type="button" data-k="⌫">⌫</button></div><div class="qm-list qm-fl"></div><div class="qm-tools"><button class="btn ghost" data-h type="button">💡 Yordam</button><button class="btn ghost" data-b type="button">← Darajalar</button></div></aside></div>`);
    app.appendChild(wrap);
    const B = Board(wrap.querySelector(".qm-bd"));
    const msg = wrap.querySelector(".qm-msg"), inp = wrap.querySelector("input"), fl = wrap.querySelector(".qm-fl");
    const lab = wrap.querySelector(".qm-fx label");
    let cur = 0, mist = 0, hints = 0;
    const done = new Set();
    const upd = () => { stat.innerHTML = `<span>${done.size} / ${lv.p.length}</span><span>❌ ${mist}</span>`; };
    const line = (p, fn, cls, stroke, layer) => S("polyline", { points: samples(p, fn).filter(([, y]) => isFinite(y) && Math.abs(y) < 40).map(([x, y]) => `${x},${-y}`).join(" "), class: cls, stroke: stroke || "" }, B.L[layer || "line"]);
    const dom = (p) => (p.v != null ? `y ∈ [${fm(p.a)}; ${fm(p.b)}]` : `x ∈ [${fm(p.a)}; ${fm(p.b)}]`);
    function draw() {
      B.clear("fill", "line", "dot");
      lv.p.forEach((p, i) => {
        if (done.has(i)) line(p, p.fn, "fg-line", COL[p.c]);
        else { const el = line(p, p.fn, i === cur ? "fn-tg on" : "fn-tg", ""); el.dataset.i = i; }
      });
      fl.innerHTML = lv.p.map((p, i) => `<button type="button" class="qf-row ${done.has(i) ? "ok" : ""} ${i === cur ? "on" : ""}" data-i="${i}"><i style="background:${COL[p.c]}"></i><span>${i + 1}-chiziq</span><small>${done.has(i) ? esc(p.v != null ? "x = " + fm(p.v) : "y = " + p.f.replace(/-/g, "−")) : dom(p)}</small></button>`).join("");
      upd();
    }
    function pickNext() {
      for (let k = 0; k < lv.p.length; k++) { const i = (cur + k) % lv.p.length; if (!done.has(i)) { cur = i; break; } }
      const p = lv.p[cur];
      say(msg, `<b>${cur + 1}-chiziq</b> (sariq yoritilgan): ${dom(p)}. Formulasini yozing.`);
      lab.textContent = "";
      inp.value = p.v != null ? "x = " : "";
      lab.textContent = p.v != null ? "" : "y =";
      draw();
    }
    let prevEl = null;
    inp.addEventListener("input", () => {
      if (prevEl) { prevEl.remove(); prevEl = null; }
      const p = lv.p[cur];
      try {
        const r = parseFn((lab.textContent ? "y=" : "") + inp.value);
        if (r.v != null) prevEl = line({ v: r.v, a: p.a, b: p.b }, null, "fn-pv", "", "top");
        else if (p.v == null) prevEl = line(p, r.f, "fn-pv", "", "top");
      } catch (e) { /* hali yozilmoqda */ }
    });
    fl.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b && !done.has(+b.dataset.i)) { cur = +b.dataset.i; pickNext(); inp.focus(); } });
    wrap.querySelector(".qm-keys").addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const k = b.dataset.k;
      if (k === "⌫") inp.value = inp.value.slice(0, -1);
      else if (k === "x = ") { inp.value = "x = "; lab.textContent = ""; }
      else inp.value += k === "−" ? "-" : k;
      inp.dispatchEvent(new Event("input")); inp.focus();
    });
    wrap.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const p = lv.p[cur];
      let r;
      try { r = parseFn((lab.textContent ? "y=" : "") + inp.value); } catch (err) { say(msg, "⚠️ " + esc(err.message), "bad"); return; }
      let ok = false;
      if (p.v != null) ok = r.v != null && Math.abs(r.v - p.v) < 1e-9;
      else if (r.f) {
        ok = true;
        for (let i = 0; i <= 24 && ok; i++) { const x = p.a + ((p.b - p.a) * i) / 24, u = r.f(x), t = p.fn(x); if (!isFinite(u) || Math.abs(u - t) > 1e-6) ok = false; }
      }
      if (prevEl) { prevEl.remove(); prevEl = null; }
      if (ok) {
        done.add(cur);
        if (done.size === lv.p.length) {
          draw(); inp.value = ""; inp.disabled = true;
          const s = starsFor(mist + hints); setBest("f_" + idx, s);
          say(msg, `🎉 Rasm chizildi: <b>${lv.name}</b>!`, "good");
          win(`${lv.name}!`, `<p class="qm-big">${starStr(s)}</p><p>Xatolar: ${mist} · Yordam: ${hints}</p>`, () => g4(idx));
        } else { pickNext(); say(msg, "✅ To‘g‘ri! Keyingi chiziq yoritildi.", "good"); }
      } else {
        mist++; upd();
        if (r.v != null && p.v == null) say(msg, "Bu chiziq vertikal emas — y = … ko‘rinishida yozing.", "bad");
        else if (p.v != null && r.v == null) say(msg, "Bu chiziq vertikal: <b>x = son</b> ko‘rinishida yozing.", "bad");
        else say(msg, "❌ Grafik punktir bilan ustma-ust tushmadi. Chiziq qaysi nuqtalardan o‘tishiga qarang (💡 Yordam).", "bad");
      }
    });
    wrap.querySelector("[data-h]").onclick = () => {
      hints++; upd();
      const p = lv.p[cur];
      if (p.v != null) { say(msg, `💡 Bu chiziq Oy o‘qiga parallel, barcha nuqtalarida x = ${fm(p.v)}.`); return; }
      const m = (p.a + p.b) / 2;
      const ps = [p.a, m, p.b].map((x) => pt([rnd2(x), rnd2(p.fn(x))]));
      say(msg, `💡 Chiziq ${ps.join(", ")} nuqtalardan o‘tadi.${p.f.includes("^") ? " Bu parabola." : p.f.includes("|") ? " Bu modul grafigi." : " k = (y₂ − y₁) : (x₂ − x₁)."}`);
      B.dot(p.a, p.fn(p.a), "dt hint-dt", "dot"); B.dot(p.b, p.fn(p.b), "dt hint-dt", "dot");
    };
    wrap.querySelector("[data-b]").onclick = () => g4();
    pickNext();
  }

  /* ================= 5. KOORDINATA OVCHISI ================= */
  function g5(mode) {
    if (mode == null) {
      shell("📍 Koordinata ovchisi", "10 ta raund: nuqtaning koordinatasini yozing yoki berilgan koordinatani taxtada toping. Tez va aniq bo‘ling!");
      const box = H(`<div class="qm-gal qm-gal2"></div>`);
      [["q1", "🌱 Oson", "Faqat I chorak (0…10)"], ["all", "🔥 Qiyin", "Barcha 4 chorak (−10…10)"]].forEach(([m, t, d]) => {
        const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art qm-big-e">${m === "q1" ? "📍" : "🎯"}</div><b>${t}</b><small>${d}</small><span class="st">Rekord: ${store["c_" + m] || 0} ball</span></button>`);
        c.onclick = () => g5(m);
        box.appendChild(c);
      });
      app.appendChild(box);
      return;
    }
    const R = mode === "q1" ? { x0: 0, x1: 10, y0: 0, y1: 10 } : { x0: -10, x1: 10, y0: -10, y1: 10 };
    const stat = shell("📍 Koordinata ovchisi", mode === "q1" ? "Oson: I chorak" : "Qiyin: barcha choraklar");
    const wrap = H(`<div class="qm-play"><div class="qm-bd"></div><aside class="qm-side"><div class="qm-task"></div><div class="qm-msg"></div><form class="qm-xy" autocomplete="off"><span>(</span><input name="x" type="text" inputmode="text" aria-label="x" placeholder="x"><span>;</span><input name="y" type="text" inputmode="text" aria-label="y" placeholder="y"><span>)</span><button class="btn" type="submit">✓</button></form><div class="qm-pm"><button type="button" data-pm="x">± x</button><button type="button" data-pm="y">± y</button></div><div class="qm-tools"><button class="btn ghost" data-b type="button">← Menyu</button></div></aside></div>`);
    app.appendChild(wrap);
    const B = Board(wrap.querySelector(".qm-bd"), R);
    const task = wrap.querySelector(".qm-task"), msg = wrap.querySelector(".qm-msg"), form = wrap.querySelector(".qm-xy"), pm = wrap.querySelector(".qm-pm");
    let round = 0, score = 0, right = 0, t0 = 0, cur = null, busy = false;
    const N = 10, used = new Set();
    const rp = () => { let p; do { p = [rnd(R.x0, R.x1), rnd(R.y0, R.y1)]; } while (used.has(p + "") || (mode === "all" && (p[0] === 0 || p[1] === 0) && Math.random() < 0.7)); used.add(p + ""); return p; };
    const upd = () => { stat.innerHTML = `<span>${Math.min(round + 1, N)} / ${N}</span><span>⭐ ${score}</span>`; };
    function next() {
      busy = false;
      if (round >= N) return finish();
      upd();
      B.clear("dot", "line"); B.onPick(null);
      cur = { p: rp(), type: round % 2 ? "place" : "read", n: LET[round] };
      t0 = Date.now();
      if (cur.type === "read") {
        const [x, y] = cur.p;
        S("circle", { cx: x, cy: -y, r: 0.34, class: "hunt" }, B.L.dot);
        S("text", { x: x + 0.45, y: -y - 0.4, class: "hunt-t" }, B.L.dot).textContent = cur.n;
        task.innerHTML = `<b>${cur.n}</b> nuqtaning koordinatalarini yozing.`;
        form.hidden = false; pm.hidden = false; form.x.value = ""; form.y.value = "";
        setTimeout(() => form.x.focus({ preventScroll: true }), 30);
      } else {
        task.innerHTML = `Taxtada <b>${cur.n}${pt(cur.p)}</b> nuqtani toping va bosing.`;
        form.hidden = true; pm.hidden = true;
        B.onPick((x, y) => check([x, y]));
      }
      say(msg, "");
    }
    function check(ans) {
      if (busy) return;
      busy = true; B.onPick(null);
      const ok = ans[0] === cur.p[0] && ans[1] === cur.p[1];
      const sec = (Date.now() - t0) / 1000;
      if (ok) { const pts = 10 + Math.max(0, Math.round(10 - sec)); score += pts; right++; say(msg, `✅ To‘g‘ri! +${pts} ball (${sec.toFixed(1)} s)`, "good"); }
      else say(msg, `❌ Javob: <b>${cur.n}${pt(cur.p)}</b>${cur.type === "place" ? ` — siz ${pt(ans)} ni bosdingiz` : ""}.`, "bad");
      if (cur.type === "place") { B.dot(cur.p[0], cur.p[1], "dt"); if (!ok) B.flash(ans[0], ans[1]); }
      round++; upd();
      setTimeout(next, ok ? 900 : 1900);
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = (v) => Number(String(v).trim().replace(/[−–]/g, "-").replace(",", "."));
      const x = n(form.x.value), y = n(form.y.value);
      if (form.x.value.trim() === "" || form.y.value.trim() === "" || !isFinite(x) || !isFinite(y)) { say(msg, "Ikkala sonni ham yozing.", "bad"); return; }
      check([x, y]);
    });
    form.x.addEventListener("keydown", (e) => { if (e.key === "Enter" && form.y.value === "") { e.preventDefault(); form.y.focus(); } });
    pm.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pm]"); if (!b) return;
      const f = form[b.dataset.pm]; f.value = f.value.startsWith("-") ? f.value.slice(1) : "-" + f.value; f.focus();
    });
    function finish() {
      const rec = setBest("c_" + mode, score);
      B.onPick(null);
      win(rec ? "Yangi rekord!" : "O‘yin tugadi!", `<p class="qm-big">⭐ ${score}</p><p>To‘g‘ri javoblar: ${right} / ${N}</p>`, () => g5(mode));
    }
    wrap.querySelector("[data-b]").onclick = () => g5();
    next();
  }

  /* ================= 6. MISOL BILAN BO‘YA ================= */
  const ARTS = [
    { name: "Yurak", map: { ".": "havorang", X: "qizil", o: "pushti" }, rows: [
      "..XX..XX..", ".XXXXXXXX.", "XXoXXXXXXX", "XoXXXXXXXX", "XXXXXXXXXX", ".XXXXXXXX.", "..XXXXXX..", "...XXXX...", "....XX....", ".........."] },
    { name: "Qo‘ziqorin", map: { ".": "havorang", R: "qizil", W: "oq", S: "bej", G: "yashil" }, rows: [
      "...RRRR...", ".RRWRRRRR.", "RRWWRRWRRR", "RRRRRRWWRR", "RWRRRRRRRR", "...SSSS...", "...SSSS...", "...SSSS...", "..GSSSSG..", "GGGGGGGGGG"] },
    { name: "Uycha", map: { ".": "havorang", R: "qizil", W: "sariq", B: "ko‘k", D: "jigarrang", G: "yashil" }, rows: [
      "....RR....", "...RRRR...", "..RRRRRR..", ".RRRRRRRR.", "RRRRRRRRRR", ".WWWWWWWW.", ".WBBWWDDW.", ".WBBWWDDW.", ".WWWWWDDW.", "GGGGGGGGGG"] }
  ];
  const LVL6 = {
    oson: { name: "🌱 Qo‘shish va ayirish", vals: [3, 5, 7, 8, 9, 10], ex(n) { if (Math.random() < 0.5) { const a = rnd(0, n); return `${a}+${n - a}`; } const b = rnd(1, 9); return `${n + b}−${b}`; } },
    orta: { name: "✖️ Ko‘paytirish va bo‘lish", vals: [12, 16, 18, 24, 30, 36], ex(n) { const ds = []; for (let d = 2; d <= 9; d++) if (n % d === 0 && n / d <= 12) ds.push(d); if (Math.random() < 0.55 && ds.length) { const d = ds[rnd(0, ds.length - 1)]; return `${d}·${n / d}`; } const d = rnd(2, 6); return `${n * d}:${d}`; } },
    qiyin: { name: "🧮 Tenglama: x = ?", vals: [4, 6, 7, 8, 9, 12], ex(n) { const r = rnd(0, 2); if (r === 0) { const b = rnd(2, 15); return `x+${b}=${n + b}`; } if (r === 1) { const b = rnd(2, 6); return `${b}x=${b * n}`; } const b = rnd(1, 9); return `x−${b}=${n - b}`; } }
  };
  function g6(art, lvl) {
    if (art == null) {
      shell("🎨 Misol bilan bo‘ya", "Har bir katakdagi misolni yeching va javobiga mos rangni qo‘ying. Rasm sirli tarzda ochiladi!");
      const box = H(`<div></div>`);
      Object.keys(LVL6).forEach((lk) => {
        const sec = H(`<section class="qm-sec"><h2>${LVL6[lk].name}</h2><div class="qm-gal"></div></section>`);
        ARTS.forEach((a, i) => {
          const s = store["p_" + lk + i] || 0;
          const c = H(`<button class="qm-gi" type="button"><div class="qm-gi-art qm-pix-mini"></div><b>${s ? a.name : "Sirli rasm " + (i + 1)}</b><span class="st">${starStr(s)}</span></button>`);
          const m = c.querySelector(".qm-pix-mini");
          if (s) m.innerHTML = a.rows.map((r) => [...r].map((ch) => `<i style="background:${COL[a.map[ch]]}"></i>`).join("")).join("");
          else m.innerHTML = `<span class="qm-q">?</span>`;
          c.onclick = () => g6(i, lk);
          sec.querySelector(".qm-gal").appendChild(c);
        });
        box.appendChild(sec);
      });
      app.appendChild(box);
      return;
    }
    const A = ARTS[art], L6 = LVL6[lvl];
    const colors = Object.keys(A.map);
    const vals = shuffle(L6.vals.slice()).slice(0, colors.length);
    const valOf = {}; colors.forEach((ch, i) => { valOf[ch] = vals[i]; });
    const stat = shell(`🎨 ${L6.name}`, "Rangni tanlang, so‘ng javobi shu songa teng bo‘lgan kataklarni bosing.");
    const wrap = H(`<div class="qm-play qm-play6"><div class="qm-pix" role="grid"></div><aside class="qm-side"><div class="qm-msg">Avval pastdan rangni tanlang.</div><div class="qm-pal">${colors.map((ch) => `<button type="button" data-ch="${ch}"><i style="background:${COL[A.map[ch]]}"></i><b>${valOf[ch]}</b></button>`).join("")}</div><div class="qm-tools"><button class="btn ghost" data-b type="button">← Rasmlar</button></div></aside></div>`);
    app.appendChild(wrap);
    const pix = wrap.querySelector(".qm-pix"), msg = wrap.querySelector(".qm-msg"), pal = wrap.querySelector(".qm-pal");
    let sel = null, left = 0, mist = 0;
    A.rows.forEach((r, y) => [...r].forEach((ch, x) => {
      const b = H(`<button type="button" class="qm-cell" data-ch="${ch}" aria-label="${y + 1}-qator, ${x + 1}-katak">${L6.ex(valOf[ch])}</button>`);
      pix.appendChild(b); left++;
    }));
    const upd = () => { stat.innerHTML = `<span>🧱 ${left}</span><span>❌ ${mist}</span>`; };
    upd();
    pal.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ch]"); if (!b) return;
      pal.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); sel = b.dataset.ch;
      say(msg, `Javobi <b>${valOf[sel]}</b> bo‘lgan kataklarni bosing.`);
    });
    pix.addEventListener("click", (e) => {
      const c = e.target.closest(".qm-cell"); if (!c || c.classList.contains("done")) return;
      if (!sel) { say(msg, "Avval rangni tanlang.", "bad"); return; }
      if (c.dataset.ch === sel) {
        c.classList.add("done"); c.style.background = COL[A.map[sel]]; left--; upd();
        if (!pix.querySelector(`.qm-cell[data-ch="${sel}"]:not(.done)`)) { const pb = pal.querySelector(`[data-ch="${sel}"]`); pb.classList.add("fin"); say(msg, `✅ ${valOf[sel]} — barcha kataklar bo‘yaldi!`, "good"); }
        if (!left) {
          pix.classList.add("fin");
          const s = starsFor(mist); setBest("p_" + lvl + art, s);
          win(`${A.name}!`, `<p class="qm-big">${starStr(s)}</p><p>Xatolar: ${mist}</p>`, () => g6(art, lvl));
        }
      } else {
        mist++; upd(); c.classList.add("shake"); setTimeout(() => c.classList.remove("shake"), 450);
        say(msg, `❌ ${esc(c.textContent)} → javob ${valOf[sel]} emas. Qaytadan hisoblang.`, "bad");
      }
    });
    wrap.querySelector("[data-b]").onclick = () => g6();
  }

  /* ================= CHOP ETISH: JPG varaqlar (4 chorak + to‘liq + javob) ================= */
  const SHW = 1240, SHH = 1754;
  function sheetCanvas() {
    const c = document.createElement("canvas"); c.width = SHW; c.height = SHH;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, SHW, SHH);
    return [c, x];
  }
  function wrapText(x, words, x0, y, maxW, lh, sep) {
    let line = "";
    for (const w of words) {
      const t = line ? line + (sep || " ") + w : w;
      if (x.measureText(t).width > maxW && line) { x.fillText(line, x0, y); y += lh; line = w; } else line = t;
    }
    if (line) { x.fillText(line, x0, y); y += lh; }
    return y;
  }
  function drawGrid(x, R, gx, gy, size, figs) {
    const n = Math.max(R.x1 - R.x0, R.y1 - R.y0), u = size / n;
    const X = (v) => gx + (v - R.x0) * u, Y = (v) => gy + (R.y1 - v) * u;
    x.save();
    x.lineWidth = 1.5; x.strokeStyle = "#b8c4d4";
    for (let i = R.x0; i <= R.x1; i++) { x.beginPath(); x.moveTo(X(i), Y(R.y0)); x.lineTo(X(i), Y(R.y1)); x.stroke(); }
    for (let i = R.y0; i <= R.y1; i++) { x.beginPath(); x.moveTo(X(R.x0), Y(i)); x.lineTo(X(R.x1), Y(i)); x.stroke(); }
    if (figs) {
      x.lineJoin = "round"; x.lineCap = "round";
      figs.forEach((f) => {
        x.beginPath(); f.p.forEach(([a, b], i) => (i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))));
        if (f.t === "line") { x.strokeStyle = COL[f.c]; x.lineWidth = u * 0.2; x.stroke(); }
        else { x.closePath(); x.fillStyle = COL[f.c]; x.fill(); x.strokeStyle = "#1f2937"; x.lineWidth = u * 0.08; x.stroke(); }
      });
    }
    const ay = Math.min(Math.max(0, R.y0), R.y1), ax = Math.min(Math.max(0, R.x0), R.x1);
    x.strokeStyle = "#111827"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(X(R.x0), Y(ay)); x.lineTo(X(R.x1), Y(ay)); x.stroke();
    x.beginPath(); x.moveTo(X(ax), Y(R.y0)); x.lineTo(X(ax), Y(R.y1)); x.stroke();
    x.fillStyle = "#111827"; x.font = `600 ${Math.round(Math.min(24, u * 0.42))}px system-ui, sans-serif`;
    const below = ay === R.y1 ? -1 : 1, left = ax === R.x1 ? -1 : 1;
    x.textAlign = "center"; x.textBaseline = below > 0 ? "top" : "bottom";
    for (let i = R.x0; i <= R.x1; i++) if (i !== 0) x.fillText(fm(i), X(i), Y(ay) + below * 6);
    x.textAlign = left > 0 ? "right" : "left"; x.textBaseline = "middle";
    for (let i = R.y0; i <= R.y1; i++) if (i !== 0) x.fillText(fm(i), X(ax) - left * 7, Y(i));
    x.textAlign = left > 0 ? "right" : "left"; x.textBaseline = below > 0 ? "top" : "bottom";
    x.fillText("0", X(ax) - left * 7, Y(ay) + below * 6);
    x.restore();
    return { X, Y, u };
  }
  function makeSheet(o) {
    const [c, x] = sheetCanvas(), M = 64;
    x.fillStyle = "#0f172a"; x.textBaseline = "alphabetic"; x.textAlign = "left";
    x.font = "800 40px system-ui, sans-serif"; x.fillText(o.title, M, 82);
    x.font = "500 24px system-ui, sans-serif"; x.fillStyle = "#475569"; x.fillText("So‘fi Ollohyor o‘quv markazi · Qiziqarli matematika", M, 120);
    x.textAlign = "right"; x.font = "800 34px system-ui, sans-serif"; x.fillStyle = "#1d4ed8"; x.fillText(o.badge, SHW - M, 82);
    x.textAlign = "left"; x.fillStyle = "#0f172a"; x.font = "500 25px system-ui, sans-serif";
    x.fillText("Ism-familiya: ______________________________     Sinf: ______", M, 170);
    let y = 214;
    if (o.note) { x.font = "500 21px system-ui, sans-serif"; x.fillStyle = "#334155"; y = wrapText(x, o.note.split(" "), M, y, SHW - 2 * M, 29) + 8; }
    if (o.figs && !o.answer) {
      x.font = "600 22px ui-monospace, Consolas, monospace";
      o.figs.forEach((f, i) => {
        const head = `${LET[(o.base || 0) + i]} (${f.c}${f.t === "line" ? ", chiziq" : ""}):`;
        x.fillStyle = COL[f.c]; x.fillRect(M, y - 19, 20, 20); x.strokeStyle = "#1f2937"; x.lineWidth = 1.5; x.strokeRect(M, y - 19, 20, 20);
        x.fillStyle = "#0f172a"; x.font = "700 22px system-ui, sans-serif"; x.fillText(head, M + 30, y);
        const hw = x.measureText(head).width + 44;
        x.font = "600 22px ui-monospace, Consolas, monospace";
        const pts = f.p.map((p) => pt(p));
        let line = "", lx = M + hw;
        for (const w of pts) {
          const t = line ? line + "  " + w : w;
          if (lx + x.measureText(t).width > SHW - M && line) { x.fillText(line, lx, y); y += 31; line = w; lx = M + 30; } else line = t;
        }
        x.fillText(line, lx, y); y += 36;
      });
    }
    const avail = SHH - y - (o.cut ? 170 : 110), size = Math.min(SHW - 2 * M - 100, avail);
    const gx = (SHW - size) / 2, gy = y + (o.cut ? 66 : 30);
    if (o.cut) { x.save(); x.setLineDash([14, 10]); x.strokeStyle = "#94a3b8"; x.lineWidth = 2; x.strokeRect(gx - 46, gy - 46, size + 92, size + 92); x.restore(); x.font = "28px system-ui"; x.fillText("✂", gx - 60, gy - 40); }
    drawGrid(x, o.R, gx, gy, size, o.answer ? o.figs : null);
    x.font = "500 18px system-ui, sans-serif"; x.fillStyle = "#94a3b8"; x.textAlign = "center";
    x.fillText("sufiollohyor.uz", SHW / 2, SHH - 18);
    return c;
  }
  const NOTE_Q = (q) => `Siz ${QN[q]} chorakni chizasiz: bu yerda x ${q === 1 || q === 4 ? "musbat" : "manfiy"}, y ${q <= 2 ? "musbat" : "manfiy"} ${QS[q]}. Har bir shakl nuqtalarini tartib bilan belgilang va tutashtiring (oxirgi nuqtani birinchisi bilan; «chiziq» yopilmaydi). Faqat o‘z chorakingizga tushgan qismini chizing va ko‘rsatilgan rangga bo‘yang. So‘ng 4 ta varaqni qirqib, o‘qlar bo‘yicha birlashtiring — sirli rasm paydo bo‘ladi!`;
  function buildSheets(kind, i) {
    const out = [];
    if (kind === "r") {
      const p = PICS[i], nm = `Sirli rasm ${i + 1}`;
      [1, 2, 3, 4].forEach((q) => out.push({ name: `${QN[q]} chorak`, file: `sirli-rasm-${i + 1}-${q}-chorak.jpg`, c: makeSheet({ title: nm, badge: `${QN[q]} chorak ${QS[q]}`, note: NOTE_Q(q), figs: p.f, R: QR[q], cut: true }) }));
      out.push({ name: "To‘liq varaq", file: `sirli-rasm-${i + 1}-toliq.jpg`, c: makeSheet({ title: nm, badge: "Yakka ish", note: "Har bir shakl nuqtalarini tartib bilan belgilang, tutashtiring (oxirgi nuqtani birinchisi bilan; «chiziq» yopilmaydi) va ko‘rsatilgan rangga bo‘yang. Qanday rasm chiqdi?", figs: p.f, R: { x0: -10, x1: 10, y0: -10, y1: 10 } }) });
      out.push({ name: "Javob (o‘qituvchi)", file: `sirli-rasm-${i + 1}-javob.jpg`, c: makeSheet({ title: `${nm} — javob`, badge: p.name, note: "O‘qituvchi uchun: tayyor rasm.", figs: p.f, answer: true, R: { x0: -10, x1: 10, y0: -10, y1: 10 } }) });
    } else {
      const p = QPICS[i], nm = `To‘rt chorak: sirli rasm ${i + 1}`;
      let base = 0;
      [1, 2, 3, 4].forEach((q) => { out.push({ name: `${QN[q]} chorak`, file: `tort-chorak-${i + 1}-${q}-chorak.jpg`, c: makeSheet({ title: nm, badge: `${QN[q]} chorak ${QS[q]}`, note: NOTE_Q(q), figs: p.q[q], base, R: QR[q], cut: true }) }); base += p.q[q].length; });
      const all = [].concat(p.q[1], p.q[2], p.q[3], p.q[4]);
      out.push({ name: "Javob (o‘qituvchi)", file: `tort-chorak-${i + 1}-javob.jpg`, c: makeSheet({ title: `${nm} — javob`, badge: p.name, note: "O‘qituvchi uchun: 4 bo‘lak birlashtirilgandagi rasm.", figs: all, answer: true, R: { x0: -10, x1: 10, y0: -10, y1: 10 } }) });
    }
    return out;
  }
  const dl = (s) => new Promise((res) => s.c.toBlob((b) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = s.file;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); res();
  }, "image/jpeg", 0.92));
  function printDialog(kind, sel) {
    const list = kind === "r" ? PICS : QPICS;
    const ov = H(`<div class="qm-ov" role="dialog" aria-modal="true"><div class="qm-win qm-prn"><h2>🖨 Chop etish uchun JPG varaqlar</h2><p class="qm-prn-d">Har bir rasm uchun <b>4 ta chorak varag‘i</b> (4 o‘quvchiga bittadan — chizib, bo‘yab, qirqib birlashtirsa bitta rasm chiqadi)${kind === "r" ? ", <b>to‘liq varaq</b> (yakka ish uchun)" : ""} va <b>javob varag‘i</b> (o‘qituvchi uchun).</p><div class="qm-prn-pick">${list.map((p, i) => `<button type="button" data-i="${i}">${kind === "r" ? "Sirli rasm" : "Rasm"} ${i + 1}</button>`).join("")}</div><div class="qm-prn-prev"></div><div class="qm-win-btns"><button class="btn" data-all type="button">⬇ Hammasini yuklab olish</button><button class="btn ghost" data-x type="button">Yopish</button></div></div></div>`);
    document.body.appendChild(ov);
    const prev = ov.querySelector(".qm-prn-prev");
    let sheets = [];
    function show(i) {
      ov.querySelectorAll(".qm-prn-pick button").forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
      sheets = buildSheets(kind, i);
      prev.innerHTML = "";
      sheets.forEach((s) => {
        const d = H(`<figure><img alt="${esc(s.name)}"><figcaption>${esc(s.name)}</figcaption><button type="button" class="btn ghost">⬇ JPG</button></figure>`);
        d.querySelector("img").src = s.c.toDataURL("image/jpeg", 0.6);
        d.querySelector("button").onclick = () => dl(s);
        prev.appendChild(d);
      });
    }
    ov.querySelector(".qm-prn-pick").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) show(+b.dataset.i); });
    ov.querySelector("[data-all]").onclick = async () => { for (const s of sheets) { await dl(s); await new Promise((r) => setTimeout(r, 450)); } };
    ov.querySelector("[data-x]").onclick = () => ov.remove();
    ov.addEventListener("click", (e) => { if (e.target === ov) ov.remove(); });
    show(sel || 0);
  }
  const printBtn = (kind, sel) => { const b = H(`<button class="btn qm-prn-btn" type="button">🖨 JPG varaqlar (chop etish uchun)</button>`); b.onclick = () => printDialog(kind, sel); return b; };

  /* ================= MENYU ================= */
  const GAMES = [
    { k: "rasm", e: "🖼️", t: "Sirli rasm", d: "Koordinatalar bo‘yicha nuqtalarni belgilang, tutashtiring va bo‘yang — sirli rasm paydo bo‘ladi.", n: PICS.length, pre: "r_", ids: PICS.map((p) => p.id), run: g1 },
    { k: "kozgu", e: "🪞", t: "Ko‘zgu", d: "Rasmning yarmi berilgan. Ox yoki Oy o‘qiga nisbatan simmetrik nuqtalarni topib, rasmni tugating.", n: MIR.length, pre: "m_", ids: MIR.map((p) => p.id), run: g2 },
    { k: "chorak", e: "🧩", t: "To‘rt chorak", d: "Har bir chorakni alohida chizing, keyin bo‘laklarni kesib, to‘g‘ri joyiga yopishtiring. Jamoa bo‘lib o‘ynang!", n: QPICS.length, pre: "q_", ids: QPICS.map((p) => p.id), run: g3 },
    { k: "funksiya", e: "📈", t: "Funksiya rassomi", d: "y = kx + b, |x| va parabola formulalarini yozib, chiziqlar orqali rasm chizing.", n: LV.length, pre: "f_", ids: LV.map((_, i) => i), run: g4 },
    { k: "ovchi", e: "📍", t: "Koordinata ovchisi", d: "Nuqtaning koordinatasini tez o‘qing va berilgan nuqtani taxtadan toping. Rekord qo‘ying!", rec: true, run: g5 },
    { k: "boya", e: "🎨", t: "Misol bilan bo‘ya", d: "Har bir katakdagi misolni yeching va mos rang bilan bo‘yang — piksel rasm ochiladi.", n: ARTS.length * 3, run: g6 }
  ];
  function menu() {
    app.innerHTML = "";
    app.appendChild(H(`<section class="qm-hero"><span class="eyebrow">🧮 Interaktiv o‘yinlar</span><h1>Qiziqarli <span class="green">matematika</span></h1><p>Koordinata tekisligi, simmetriya, funksiyalar va misollar orqali rasm chizing. 6 xil o‘yin — bitta joyda!</p></section>`));
    const grid = H(`<div class="qm-menu"></div>`);
    GAMES.forEach((g, i) => {
      let prog = "";
      if (g.rec) prog = `Rekord: ${Math.max(store.c_q1 || 0, store.c_all || 0)} ball`;
      else if (g.k === "boya") { let s = 0; Object.keys(LVL6).forEach((lk) => ARTS.forEach((_, j) => { if (store["p_" + lk + j]) s++; })); prog = `Ochilgan rasmlar: ${s} / ${g.n}`; }
      else { const s = g.ids.filter((id) => store[g.pre + id]).length; prog = `Ochilgan rasmlar: ${s} / ${g.n}`; }
      const c = H(`<button class="qm-card" type="button" data-g="${g.k}"><span class="qm-card-n">${i + 1}-o‘yin</span><span class="qm-card-e">${g.e}</span><b>${g.t}</b><span class="qm-card-d">${g.d}</span><span class="qm-card-p">${prog}</span></button>`);
      c.onclick = () => go(g.k);
      grid.appendChild(c);
    });
    app.appendChild(grid);
  }

  /* ---------- yo‘naltirish (#rasm, #kozgu …) ---------- */
  function go(k) {
    if (location.hash.slice(1) !== k) { history.pushState(null, "", k ? "#" + k : location.pathname); }
    route();
  }
  function route() {
    document.querySelectorAll(".qm-ov").forEach((o) => o.remove());
    const k = location.hash.slice(1), g = GAMES.find((x) => x.k === k);
    if (g) g.run(); else menu();
    window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", route);
  window.QMAT = { parseFn, PICS, QPICS, LV, ARTS, buildSheets };
  route();
})();
