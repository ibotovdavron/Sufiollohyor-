/* Doska uchun geometrik shakllar va bir xil uslubdagi asbob belgilari.
   BoardShapes.draw(ctx, kind, x, y, w, h, lw) — shaklni (x, y, w, h) qutisiga chizadi (piksel).
   Ko‘rinmas qirralar shtrix bilan chiziladi. */
(() => {
  "use strict";
  const LIST = [
    ["2D", [
      ["tri", "Uchburchak"], ["rtri", "To‘g‘ri burchakli uchburchak"], ["square", "Kvadrat"], ["para", "Parallelogramm"],
      ["rhomb", "Romb"], ["trap", "Trapetsiya"], ["pent", "Beshburchak"], ["hex", "Oltiburchak"],
      ["circle", "Aylana"], ["axes", "Koordinata o‘qlari"],
    ]],
    ["3D", [
      ["cube", "Kub"], ["box", "Parallelepiped"], ["prism", "Uchburchakli prizma"], ["pyr4", "Piramida"],
      ["pyr3", "Tetraedr"], ["cyl", "Silindr"], ["cone", "Konus"], ["sphere", "Shar"],
    ]],
  ];
  const SQUARE = new Set(["square", "circle", "cube", "sphere", "axes"]);
  const NAME = {}; LIST.forEach(([, a]) => a.forEach(([k, n]) => { NAME[k] = n; }));

  function draw(c, k, x, y, w, h, lw) {
    const P = (fx, fy) => [x + fx * w, y + fy * h];
    const dl = Math.min(lw * 2 + 4, Math.max(w, h) * .07), dash = (on) => c.setLineDash(on ? [dl, dl * .8] : []);
    const seg = (a, b, hidden) => { dash(hidden); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    const poly = (pts) => { dash(false); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke(); };
    const arc = (cx, cy, rx, ry, a0, a1, hidden) => { dash(hidden); c.beginPath(); c.ellipse(cx, cy, Math.max(rx, .1), Math.max(ry, .1), 0, a0, a1); c.stroke(); };
    const reg = (n) => { const pts = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; pts.push(P(.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a))); } return pts; };
    const PI = Math.PI;
    switch (k) {
      case "tri": poly([P(.5, 0), P(1, 1), P(0, 1)]); break;
      case "rtri": {
        poly([P(0, 0), P(0, 1), P(1, 1)]);
        const m = Math.min(w, h) * .12; dash(false); c.beginPath();
        c.moveTo(x + m, y + h); c.lineTo(x + m, y + h - m); c.lineTo(x, y + h - m); c.stroke(); break;
      }
      case "square": poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)]); break;
      case "para": poly([P(.28, 0), P(1, 0), P(.72, 1), P(0, 1)]); break;
      case "rhomb": poly([P(.5, 0), P(1, .5), P(.5, 1), P(0, .5)]); break;
      case "trap": poly([P(.25, 0), P(.75, 0), P(1, 1), P(0, 1)]); break;
      case "pent": poly(reg(5)); break;
      case "hex": poly(reg(6)); break;
      case "circle": arc(x + w / 2, y + h / 2, w / 2, h / 2, 0, 2 * PI, false); break;
      case "axes": {
        const L = Math.min(10 + lw * 2.2, Math.min(w, h) * .1), ax = (a, b) => {
          seg(a, b, false); const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
          c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - L * Math.cos(g - .42), b[1] - L * Math.sin(g - .42));
          c.moveTo(b[0], b[1]); c.lineTo(b[0] - L * Math.cos(g + .42), b[1] - L * Math.sin(g + .42)); c.stroke();
        };
        ax(P(0, .5), P(1, .5)); ax(P(.5, 1), P(.5, 0));
        if (w > 60 && h > 60) {
          // bo‘linmalar va sonlar: −20 … +20 (har ikki o‘qda)
          const N = 20, cx = x + w / 2, cy = y + h / 2;
          const sx = (w / 2 - L * 1.6) / N, sy = (h / 2 - L * 1.6) / N;
          const nf = Math.max(9, Math.min(15, Math.min(sx, sy) * 1.15));
          const every = (st, need) => [1, 2, 5, 10].find((k) => k * st >= need) || 10;
          const kx = every(sx, nf * 2.1), ky = every(sy, nf * 1.25);
          const tl = Math.max(3, Math.min(7, Math.min(sx, sy) * .35)) + lw * .5;
          dash(false); c.lineWidth = Math.max(1, lw * .6); c.beginPath();
          for (let i = -N; i <= N; i++) {
            if (!i) continue;
            const big = i % 5 === 0 ? 1.6 : 1;
            c.moveTo(cx + i * sx, cy - tl * big); c.lineTo(cx + i * sx, cy + tl * big);
            c.moveTo(cx - tl * big, cy - i * sy); c.lineTo(cx + tl * big, cy - i * sy);
          }
          c.stroke(); c.lineWidth = lw;
          c.font = `600 ${nf}px system-ui, sans-serif`;
          c.textAlign = "center"; c.textBaseline = "top";
          const fs = Math.max(12, Math.min(22, Math.min(w, h) * .05));
          const nearO = (i, st) => i < 0 && -i * st < fs * 1.5;   // «O» harfi bilan ustma-ust tushmasin
          for (let i = -N; i <= N; i++) if (i && i % kx === 0 && !nearO(i, sx)) c.fillText(i < 0 ? "−" + -i : String(i), cx + i * sx, cy + tl * 1.6 + 2);
          c.textAlign = "right"; c.textBaseline = "middle";
          for (let i = -N; i <= N; i++) if (i && i % ky === 0 && !nearO(i, sy)) c.fillText(i < 0 ? "−" + -i : String(i), cx - tl * 1.6 - 3, cy - i * sy);
          c.font = `italic 700 ${fs}px system-ui, sans-serif`;
          c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText("x", x + w - 2, cy - tl * 1.8);
          c.textAlign = "left"; c.textBaseline = "top"; c.fillText("y", cx + tl * 1.8 + 2, y);
          c.textAlign = "right"; c.textBaseline = "top"; c.fillText("O", cx - 4, cy + 3);
          c.textAlign = "start"; c.textBaseline = "alphabetic";
        }
        break;
      }
      case "cube": case "box": {
        const f = k === "cube" ? .3 : .32, A = P(0, f), B = P(1 - f, f), C = P(1 - f, 1), D = P(0, 1);
        const A2 = P(f, 0), B2 = P(1, 0), C2 = P(1, 1 - f), D2 = P(f, 1 - f);
        poly([A, B, C, D]); seg(A, A2); seg(A2, B2); seg(B, B2); seg(B2, C2); seg(C, C2);
        seg(D2, A2, true); seg(D2, C2, true); seg(D2, D, true); break;
      }
      case "prism": {
        const A = P(0, .86), Bp = P(.5, 1), C = P(1, .86), A2 = P(0, .14), B2 = P(.5, .28), C2 = P(1, .14);
        poly([A2, B2, C2]); seg(A, A2); seg(Bp, B2); seg(C, C2); seg(A, Bp); seg(Bp, C); seg(A, C, true); break;
      }
      case "pyr4": {
        const A = P(0, 1), Bp = P(.7, 1), C = P(1, .74), D = P(.3, .74), S = P(.5, 0);
        seg(A, Bp); seg(Bp, C); seg(S, A); seg(S, Bp); seg(S, C); seg(C, D, true); seg(D, A, true); seg(S, D, true); break;
      }
      case "pyr3": {
        const A = P(0, .86), Bp = P(.58, 1), C = P(1, .78), S = P(.42, 0);
        seg(A, Bp); seg(Bp, C); seg(S, A); seg(S, Bp); seg(S, C); seg(A, C, true); break;
      }
      case "cyl": {
        const ry = Math.min(h * .14, w * .28), cx = x + w / 2, t = y + ry, b = y + h - ry;
        arc(cx, t, w / 2, ry, 0, 2 * PI, false); arc(cx, b, w / 2, ry, 0, PI, false); arc(cx, b, w / 2, ry, PI, 2 * PI, true);
        seg([x, t], [x, b]); seg([x + w, t], [x + w, b]); break;
      }
      case "cone": {
        const ry = Math.min(h * .14, w * .28), cx = x + w / 2, b = y + h - ry;
        arc(cx, b, w / 2, ry, 0, PI, false); arc(cx, b, w / 2, ry, PI, 2 * PI, true);
        seg([cx, y], [x, b]); seg([cx, y], [x + w, b]); break;
      }
      case "sphere": {
        const cx = x + w / 2, cy = y + h / 2;
        arc(cx, cy, w / 2, h / 2, 0, 2 * PI, false); arc(cx, cy, w / 2, h * .15, 0, PI, false); arc(cx, cy, w / 2, h * .15, PI, 2 * PI, true); break;
      }
    }
    dash(false);
  }

  /* Asbob belgilari — hammasi bir xil chiziqli uslubda (24×24) */
  const I = {
    pen: "M4 20l1.2-4.6L16.6 4a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z M14.5 6l3.5 3.5",
    marker: "M9.5 15.5l-3 3H3.5l1.5-1.5 M8 14l7.5-9.5 4 4L10 16z M4 21h16",
    erase: "M8.5 20H20 M4.6 14.6l8.8-8.8a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L12 18.8 8.4 20 4.6 16.2a1.1 1.1 0 0 1 0-1.6z M8.8 10.4l5.8 5.8",
    line: "M5 19L19 5",
    arrow: "M5 19L19 5 M10 5h9v9",
    rect: "M4 6h16v12H4z",
    ellipse: "M12 5c4.4 0 8 3.1 8 7s-3.6 7-8 7-8-3.1-8-7 3.6-7 8-7z",
    text: "M5 7V5h14v2 M12 5v14 M9 19h6",
    undo: "M9 14L4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
    redo: "M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 0 0 0 11H13",
    clear: "M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3",
    grow: "M12 4v11 M7 10.5l5 5 5-5 M5 20h14",
    save: "M5 4h11l3 3v13H5z M8 4v5h7V4 M8 20v-6h8v6",
    full: "M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5",
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  /* Shakl belgisi — xuddi doskadagidek chiziladi (kichik canvas) */
  function icon(k, color, size = 30) {
    const cv = document.createElement("canvas"), r = Math.min(3, window.devicePixelRatio || 1) || 1;
    cv.width = cv.height = Math.round(size * r); cv.style.width = cv.style.height = size + "px";
    const c = cv.getContext("2d"); c.scale(r, r); c.strokeStyle = c.fillStyle = color; c.lineWidth = 1.6; c.lineCap = c.lineJoin = "round";
    const p = 3.5; draw(c, k, p, p, size - 2 * p, size - 2 * p, .6);
    return cv;
  }
  window.BoardShapes = { LIST, SQUARE, NAME, draw, icon, ICONS: I, svg };
})();
