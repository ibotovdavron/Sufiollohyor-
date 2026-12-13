/* O‘yin boti (shaxmat va shashka) — alohida oqimda (Web Worker) o‘ylaydi, sahifa qotmaydi.
   Kiruvchi xabar: { id, game: "chess"|"draughts", moves: [...uci], level: 1|2|3 }
   Javob: { id, move } (shaxmat: "e2e4q"; shashka: ["c3d4"] yoki ketma-ket urishlar ["c3e5","e5g7"]).
   Darajalar: 1 — Oson (xato qiladi), 2 — O‘rta, 3 — Qiyin. */
self.window = self;
importScripts("../lib/chess.js?v=1", "shashka-engine.js?v=2");

const rnd = (n) => Math.random() * n;
const pickRandom = (a) => a[Math.floor(Math.random() * a.length)];

// =================== SHAXMAT ===================
const PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// Joylashuv jadvallari (oq tomondan; 0 — a8, 63 — h1)
const PST = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
};
const MATE = 100000;
function chessEval(ch) {
  const bd = ch.board();
  let s = 0;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const p = bd[i][j];
    if (!p) continue;
    const v = PV[p.type] + PST[p.type][p.color === "w" ? i * 8 + j : (7 - i) * 8 + j];
    s += p.color === "w" ? v : -v;
  }
  return ch.turn() === "w" ? s : -s;
}
const order = (ms) => ms.map((m) => ({ m, o: (m.captured ? 10 * PV[m.captured] - PV[m.piece] + 1000 : 0) + (m.promotion ? 800 : 0) })).sort((a, b) => b.o - a.o).map((x) => x.m);
let nodes = 0, deadline = Infinity;
const TIMEOUT = {};
const tick = () => { if ((++nodes & 255) === 0 && Date.now() > deadline) throw TIMEOUT; };
function quiesce(ch, alpha, beta, depth) {
  tick();
  const stand = chessEval(ch);
  if (stand >= beta || depth === 0) return stand;
  if (stand > alpha) alpha = stand;
  for (const m of order(ch.moves({ verbose: true }).filter((x) => x.captured || x.promotion))) {
    ch.move(m);
    const sc = -quiesce(ch, -beta, -alpha, depth - 1);
    ch.undo();
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function negamax(ch, depth, alpha, beta, ply, q) {
  tick();
  const ms = ch.moves({ verbose: true });
  if (!ms.length) return ch.in_check() ? -MATE + ply : 0;
  if (depth === 0) return q ? quiesce(ch, alpha, beta, 4) : chessEval(ch);
  let best = -Infinity;
  for (const m of order(ms)) {
    ch.move(m);
    const sc = -negamax(ch, depth - 1, -beta, -alpha, ply + 1, q);
    ch.undo();
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
  }
  return best;
}
function chessBest(moves, level) {
  const ch = new self.Chess();
  moves.forEach((u) => ch.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q" }));
  const ms = ch.moves({ verbose: true });
  if (!ms.length) return null;
  const uci = (m) => m.from + m.to + (m.promotion || "");
  if (level === 1 && Math.random() < 0.25) return uci(pickRandom(ms));
  const noise = level === 1 ? 180 : level === 2 ? 25 : 4;
  // Qiyin: chuqurlikni asta oshiradi (2 → 3), 2,5 soniyadan oshsa — oldingi natija olinadi
  const depths = level === 1 ? [1] : level === 2 ? [2] : [2, 3];
  const t0 = Date.now();
  let best = null;
  for (const depth of depths) {
    deadline = depth === depths[0] ? Infinity : t0 + 2500;
    let b = null, bestSc = -Infinity;
    try {
      for (const m of order(ms)) {
        ch.move(m);
        let sc;
        try { sc = -negamax(ch, depth - 1, -Infinity, Infinity, 1, level === 3); if (ch.in_threefold_repetition()) sc = Math.min(sc, 0); }
        finally { ch.undo(); }
        sc += rnd(noise);
        if (sc > bestSc) { bestSc = sc; b = m; }
      }
    } catch (err) { if (err !== TIMEOUT) throw err; break; }
    best = b;
  }
  deadline = Infinity;
  return uci(best);
}

// =================== SHASHKA ===================
// To'liq yurishlar (ketma-ket urishlar bilan): [[step, step...], ...]
function fullMoves(d) {
  const out = [];
  const walk = (path) => {
    for (const s of d.moves()) {
      const st = d.save();
      const r = d.move({ from: s.from, to: s.to });
      const p = path.concat(s.from + s.to);
      if (r && r.more) walk(p); else out.push({ path: p, st: null });
      d.restore(st);
    }
  };
  walk([]);
  return out.map((x) => x.path);
}
function dEval(d) {
  const bd = d.board(); // i=0 — 8-qator
  let s = 0;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const p = bd[i][j];
    if (!p) continue;
    const rank = 7 - i; // 0 — 1-qator
    let v = p.king ? 300 : 100 + 6 * (p.color === "w" ? rank : 7 - rank);
    if (j >= 2 && j <= 5 && rank >= 2 && rank <= 5) v += 6; // markaz
    if (!p.king && ((p.color === "w" && rank === 0) || (p.color === "b" && rank === 7))) v += 8; // orqa qatorni saqlash
    s += p.color === "w" ? v : -v;
  }
  return d.turn() === "w" ? s : -s;
}
function playPath(d, path) { path.forEach((u) => d.move({ from: u.slice(0, 2), to: u.slice(2, 4) })); }
function dNegamax(d, depth, alpha, beta, ply) {
  const ms = fullMoves(d);
  if (!ms.length) return -MATE + ply;
  if (depth === 0) return dEval(d);
  let best = -Infinity;
  ms.sort((a, b) => b.length - a.length);
  for (const path of ms) {
    const st = d.save();
    playPath(d, path);
    const sc = -dNegamax(d, depth - 1, -beta, -alpha, ply + 1);
    d.restore(st);
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
  }
  return best;
}
function draughtsBest(moves, level) {
  const d = self.SofiDraughts();
  moves.forEach((u) => d.move({ from: u.slice(0, 2), to: u.slice(2, 4) }));
  const ms = fullMoves(d);
  if (!ms.length) return null;
  if (level === 1 && Math.random() < 0.25) return pickRandom(ms);
  const depth = level === 1 ? 1 : level === 2 ? 3 : 5;
  const noise = level === 1 ? 150 : level === 2 ? 20 : 3;
  let best = null, bestSc = -Infinity;
  for (const path of ms) {
    const st = d.save();
    playPath(d, path);
    let sc = -dNegamax(d, depth - 1, -Infinity, Infinity, 1);
    if (d.repetition()) sc = Math.min(sc, 0);
    d.restore(st);
    sc += rnd(noise);
    if (sc > bestSc) { bestSc = sc; best = path; }
  }
  return best;
}

self.onmessage = (e) => {
  const { id, game, moves, level } = e.data || {};
  let move = null;
  try { move = game === "chess" ? chessBest(moves || [], level || 2) : draughtsBest(moves || [], level || 2); }
  catch (err) { move = null; }
  self.postMessage({ id, move });
};
