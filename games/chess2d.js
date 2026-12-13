/* SHAXMAT — 2D taxta (DOM). Interfeys SofiBoard3D bilan bir xil:
   new SofiChess2D(container, { orientation, onSquare })
   setPosition(board) · playMove(mv, boardAfter) · setMarks({ last, sel, check, moves })
   setOrientation(c) · flip() · resetView() · destroy()                                  */
(() => {
  "use strict";
  const FILES = "abcdefgh";
  const GL = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const CSS = `
.c2-wrap{position:absolute;inset:0;display:grid;place-items:center}
.c2-frame{position:relative;padding:4.2%;box-sizing:border-box;border-radius:14px;background:linear-gradient(145deg,#173a2d,#0b1f17);box-shadow:0 14px 40px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,245,155,.18)}
.c2-board{position:relative;width:100%;height:100%;border-radius:3px;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 2px #06140e}
.c2-cells{position:absolute;inset:0;display:grid;grid-template:repeat(8,1fr)/repeat(8,1fr)}
.c2-cells i.l{background:#eeeed2}.c2-cells i.d{background:#5f9a73}
.c2-coords{position:absolute;display:flex;pointer-events:none;color:#bfe9d3;font:700 clamp(8px,1.6vmin,12px)/1 Inter,system-ui,sans-serif;opacity:.85}
.c2-coords.f{left:4.2%;right:4.2%;bottom:.6%;height:3.6%}
.c2-coords.r{top:4.2%;bottom:4.2%;left:.8%;width:3.4%;flex-direction:column}
.c2-coords span{flex:1;display:grid;place-items:center}
.c2-marks,.c2-pieces{position:absolute;inset:0;pointer-events:none}
.c2-marks i{position:absolute;left:0;top:0;width:12.5%;height:12.5%}
.c2-marks i.last{background:rgba(255,214,90,.42)}
.c2-marks i.sel{background:rgba(0,245,155,.38);box-shadow:inset 0 0 0 3px rgba(0,200,120,.95)}
.c2-marks i.check{background:radial-gradient(circle,rgba(255,40,40,.85) 0,rgba(255,40,40,.35) 45%,transparent 72%)}
.c2-marks i.dot::after{content:"";position:absolute;inset:37%;border-radius:50%;background:rgba(10,60,35,.45)}
.c2-marks i.cap{box-shadow:inset 0 0 0 4px rgba(200,40,30,.7);border-radius:50%}
.c2-pc{position:absolute;left:0;top:0;width:12.5%;height:12.5%;display:grid;place-items:center;transition:transform .24s cubic-bezier(.3,.8,.3,1),opacity .3s;z-index:1;font-family:"Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans","Arial Unicode MS",serif;line-height:1}
.c2-pc span{font-size:var(--c2s,40px);transform:translateY(-3%)}
.c2-pc.w span{color:#fff;-webkit-text-stroke:1.4px #1d2a24;text-shadow:0 2px 3px rgba(0,0,0,.35)}
.c2-pc.b span{color:#16201b;-webkit-text-stroke:.8px #000;text-shadow:0 1px 0 rgba(255,255,255,.25),0 2px 3px rgba(0,0,0,.35)}
.c2-pc.moving{z-index:3}
.c2-pc.gone{opacity:0}
`;
  function injectCss() {
    if (document.getElementById("c2-css")) return;
    const s = document.createElement("style"); s.id = "c2-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function Chess2D(container, opts = {}) {
    injectCss();
    const onSquare = opts.onSquare || (() => {});
    let orient = opts.orientation === "b" ? "b" : "w";
    const wrap = document.createElement("div");
    wrap.className = "c2-wrap";
    wrap.innerHTML = `<div class="c2-frame"><div class="c2-board"><div class="c2-cells"></div><div class="c2-marks"></div><div class="c2-pieces"></div></div><div class="c2-coords f"></div><div class="c2-coords r"></div></div>`;
    container.insertBefore(wrap, container.firstChild);
    const frame = wrap.querySelector(".c2-frame"), boardEl = wrap.querySelector(".c2-board");
    const cells = wrap.querySelector(".c2-cells"), marksEl = wrap.querySelector(".c2-marks"), piecesEl = wrap.querySelector(".c2-pieces");
    const pieces = new Map(); // katak -> element
    let lastMarks = {};

    for (let i = 0; i < 64; i++) cells.appendChild(document.createElement("i"));
    const xy = (sq) => {
      const f = FILES.indexOf(sq[0]), r = +sq.slice(1) - 1;
      return orient === "w" ? [f, 7 - r] : [7 - f, r];
    };
    const place = (el, sq) => { const [x, y] = xy(sq); el.style.transform = `translate(${x * 100}%, ${y * 100}%)`; };
    function drawGrid() {
      [...cells.children].forEach((c, i) => {
        const x = i % 8, y = (i / 8) | 0;
        const f = orient === "w" ? x : 7 - x, r = orient === "w" ? 7 - y : y;
        c.className = (f + r) % 2 ? "l" : "d";
      });
      const fs = orient === "w" ? FILES.split("") : FILES.split("").reverse();
      const rs = orient === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
      wrap.querySelector(".c2-coords.f").innerHTML = fs.map((f) => `<span>${f}</span>`).join("");
      wrap.querySelector(".c2-coords.r").innerHTML = rs.map((r) => `<span>${r}</span>`).join("");
    }
    const key = (p) => p.color + p.type;
    function makePiece(p) {
      const el = document.createElement("div");
      el.className = `c2-pc ${p.color}`;
      el.dataset.k = key(p);
      el.innerHTML = `<span>${GL[p.type]}︎</span>`;
      return el;
    }
    function setPosition(board) {
      const want = new Map();
      board.forEach((row, i) => row.forEach((p, j) => { if (p) want.set(FILES[j] + (8 - i), p); }));
      for (const [sq, el] of pieces) {
        const p = want.get(sq);
        if (!p || el.dataset.k !== key(p)) { el.remove(); pieces.delete(sq); }
      }
      for (const [sq, p] of want) {
        let el = pieces.get(sq);
        if (!el) { el = makePiece(p); piecesEl.appendChild(el); pieces.set(sq, el); }
        place(el, sq);
      }
    }
    function slide(from, to) {
      const el = pieces.get(from);
      if (!el) return;
      pieces.delete(from);
      const old = pieces.get(to);
      if (old && old !== el) { old.classList.add("gone"); setTimeout(() => old.remove(), 300); }
      pieces.set(to, el);
      el.classList.add("moving");
      place(el, to);
      setTimeout(() => el.classList.remove("moving"), 260);
    }
    function playMove(mv, boardAfter) {
      const fl = mv.flags || "";
      if (fl.includes("e")) { // en passant
        const cap = mv.to[0] + mv.from[1], c = pieces.get(cap);
        if (c) { pieces.delete(cap); c.classList.add("gone"); setTimeout(() => c.remove(), 300); }
      }
      slide(mv.from, mv.to);
      if (fl.includes("k") || fl.includes("q")) { // rokirovka
        const r = mv.from[1];
        if (fl.includes("k")) slide("h" + r, "f" + r); else slide("a" + r, "d" + r);
      }
      setTimeout(() => { if (boardAfter) setPosition(boardAfter); }, 280);
    }
    function setMarks(m = {}) {
      lastMarks = m;
      const parts = [];
      const add = (sq, cls) => { const [x, y] = xy(sq); parts.push(`<i class="${cls}" style="transform:translate(${x * 100}%,${y * 100}%)"></i>`); };
      (m.last || []).forEach((sq) => add(sq, "last"));
      if (m.check) add(m.check, "check");
      if (m.sel) add(m.sel, "sel");
      (m.moves || []).forEach((x) => add(x.to, x.capture ? "cap" : "dot"));
      marksEl.innerHTML = parts.join("");
    }
    function setOrientation(c) {
      orient = c === "b" ? "b" : "w";
      drawGrid();
      pieces.forEach((el, sq) => place(el, sq));
      setMarks(lastMarks);
    }
    boardEl.addEventListener("pointerdown", (e) => {
      const r = boardEl.getBoundingClientRect();
      const x = Math.floor(((e.clientX - r.left) / r.width) * 8), y = Math.floor(((e.clientY - r.top) / r.height) * 8);
      if (x < 0 || x > 7 || y < 0 || y > 7) return;
      const f = orient === "w" ? x : 7 - x, rk = orient === "w" ? 7 - y : y;
      onSquare(FILES[f] + (rk + 1));
    });
    function fit() {
      const cs = getComputedStyle(wrap);
      const w = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const s = Math.max(200, Math.min(w, h) - 16);
      frame.style.width = frame.style.height = s + "px";
      frame.style.setProperty("--c2s", Math.round(s * 0.915 / 8 * 0.86) + "px");
    }
    const ro = new ResizeObserver(fit); ro.observe(container); ro.observe(wrap); fit();
    drawGrid();

    this.is2d = true;
    this.setPosition = setPosition;
    this.playMove = playMove;
    this.setMarks = setMarks;
    this.setOrientation = setOrientation;
    this.flip = () => setOrientation(orient === "w" ? "b" : "w");
    this.resetView = () => setOrientation(orient);
    this.destroy = () => { ro.disconnect(); wrap.remove(); };
  }
  window.SofiChess2D = Chess2D;
})();
