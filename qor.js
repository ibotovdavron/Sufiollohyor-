/* Yangi yil kayfiyati: qor yog'ishi va chekkalarda qor o'ynaydigan robotlar.
   - Faqat asosiy oynalarda (app.js yuklaydi). Mavzu, o'yin yoki oyna ochilsa — yo'qoladi, yopilsa — qaytadi.
   - Bosishga xalaqit bermaydi (pointer-events: none). Mavsum muddati app.js da. */
(() => {
  "use strict";
  if (window.SofiQor) return;
  const root = document.documentElement;
  const LITE = root.classList.contains("lite");
  const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAGE = location.pathname.split("/").pop() || "index.html";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const css = document.createElement("style");
  css.textContent = `
  .qr { position: fixed; inset: 0; z-index: 90; overflow: hidden; pointer-events: none; transition: opacity .35s; }
  .qr.off { opacity: 0; visibility: hidden; transition: opacity .35s, visibility 0s .35s; }
  .qr canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .qr-bot { position: absolute; width: var(--w); height: calc(var(--w) * 1.3); --w: 84px; transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); }
  .qr-bot.l { left: 0; transform: translateX(-62%) rotate(9deg); }
  .qr-bot.r { right: 0; transform: translateX(62%) rotate(-9deg); }
  .qr-bot.out { transform: none; }
  .qr-bot svg { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 5px 8px rgba(0, 0, 0, .35)); }
  .qr-bot.r .qr-flip { transform: scaleX(-1); height: 100%; }
  .qr-arm { transform-origin: 74px 78px; transition: transform .35s ease-in-out; }
  .qr-bot.wind .qr-arm { transform: rotate(-150deg); }
  .qr-bot.throw .qr-arm { transform: rotate(-35deg); transition: transform .12s ease-in; }
  .qr-ball { opacity: 0; }
  .qr-bot.wind .qr-ball { opacity: 1; }
  .qr-hit, .qr-happy { opacity: 0; }
  .qr-bot.hit .qr-hit, .qr-bot.happy .qr-happy { opacity: 1; }
  .qr-bot.hit .qr-eyes, .qr-bot.happy .qr-eyes { opacity: 0; }
  .qr-bot.hit .qr-body { animation: qrHit .5s; transform-origin: 50px 120px; }
  .qr-bot.happy .qr-body { animation: qrHop .4s 3; }
  .qr-eyes { animation: qrBlink 4s infinite; transform-origin: 50px 46px; }
  @keyframes qrHit { 25% { transform: rotate(-14deg); } 60% { transform: rotate(7deg); } }
  @keyframes qrHop { 50% { transform: translateY(-7px); } }
  @keyframes qrBlink { 0%, 95%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
  @media (max-width: 700px) { .qr-bot { --w: 58px; } }
  @media (prefers-reduced-motion: reduce) { .qr-bot, .qr-arm { transition: none; } .qr-bot *, .qr-eyes { animation: none !important; } }
  @media print { .qr { display: none; } }`;
  document.head.append(css);

  const box = document.createElement("div");
  box.className = "qr off"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = "<canvas></canvas>";
  document.body.append(box);
  const cv = box.firstChild, g = cv.getContext("2d");

  // ---------- Robotlar ----------
  const robot = (c) => `<div class="qr-flip"><svg viewBox="0 0 100 130"><g class="qr-body">
      <rect x="32" y="106" width="14" height="18" rx="6" fill="#9fb4c4"/><rect x="54" y="106" width="14" height="18" rx="6" fill="#9fb4c4"/>
      <rect x="27" y="120" width="21" height="9" rx="4.5" fill="${c}"/><rect x="52" y="120" width="21" height="9" rx="4.5" fill="${c}"/>
      <rect x="15" y="74" width="12" height="28" rx="6" fill="#c9d7e2"/><circle cx="21" cy="103" r="7" fill="${c}"/>
      <rect x="26" y="66" width="48" height="44" rx="15" fill="#f4f9fd"/><rect x="26" y="92" width="48" height="18" rx="9" fill="#d5e2ec"/>
      <circle cx="50" cy="92" r="6" fill="#0b1b2b"/><circle cx="50" cy="92" r="3.4" fill="#3be3ff"/>
      <rect x="16" y="22" width="68" height="48" rx="20" fill="#fff"/><rect x="23" y="31" width="54" height="31" rx="14" fill="#0b1b2b"/>
      <g class="qr-eyes" fill="#3be3ff"><rect x="34" y="39" width="8" height="13" rx="4"/><rect x="58" y="39" width="8" height="13" rx="4"/></g>
      <g class="qr-happy" fill="none" stroke="#3be3ff" stroke-width="4" stroke-linecap="round"><path d="M33 48q5-9 10 0M57 48q5-9 10 0M43 54q7 6 14 0"/></g>
      <g class="qr-hit"><g stroke="#ff8fa3" stroke-width="4" stroke-linecap="round"><path d="M34 41l8 8m0-8l-8 8M58 41l8 8m0-8l-8 8"/></g>
        <g fill="#fff"><circle cx="70" cy="34" r="10"/><circle cx="79" cy="44" r="8"/><circle cx="62" cy="28" r="7"/><circle cx="76" cy="55" r="5"/></g></g>
      <path d="M27 66q23 13 46 0v9q-23 11-46 0z" fill="${c}"/><rect x="31" y="70" width="11" height="22" rx="4" fill="${c}"/><path d="M31 87h11" stroke="#fff" stroke-width="3" opacity=".7"/>
      <path d="M20 26Q28-4 58 2q22 5 32 22-14-8-20-2l4 5z" fill="${c}"/><rect x="15" y="20" width="66" height="11" rx="5.5" fill="#fff"/><circle cx="90" cy="26" r="7" fill="#fff"/>
      <g class="qr-arm"><rect x="68" y="74" width="12" height="28" rx="6" fill="#e3edf4"/><circle cx="74" cy="103" r="7" fill="${c}"/><circle class="qr-ball" cx="74" cy="113" r="9" fill="#fff" stroke="#bfe3f7" stroke-width="1.5"/></g>
    </g></svg></div>`;
  // 5 ta robot: [tomon, balandlik (ekran ulushi), rang]
  const SPOTS = [["l", .42, "#ef4444"], ["r", .3, "#22a55b"], ["l", .19, "#3b82f6"], ["r", .52, "#a855f7"], ["l", .64, "#f59e0b"]];
  const bots = SPOTS.map(([side, y, color]) => {
    const el = document.createElement("div");
    el.className = "qr-bot " + side; el.style.top = y * 100 + "%"; el.innerHTML = robot(color);
    box.append(el); return { el, side };
  });

  // ---------- Qor ----------
  let W = 0, H = 0, flakes = [], balls = [], bits = [], wind = 0, white = false;
  const newFlake = (any) => {
    const z = Math.random(); // yaqinlik: 0 — uzoq va mayda, 1 — yaqin va yirik
    const f = { z, r: 1.2 + z * 2.6, k: z > .55 ? 1 + (Math.random() * 3 | 0) : 0, v: 22 + z * 42 + rnd(0, 14), p: rnd(0, 6.3), a: rnd(0, 6.3), s: rnd(-1, 1), o: .45 + z * .45 };
    if (f.k) f.r = 4 + z * 4;
    // tepadan, ba'zilari chap va o'ng chekkadan kiradi
    const from = Math.random();
    if (any) { f.x = rnd(0, W); f.y = rnd(0, H); }
    else if (from < .7) { f.x = rnd(0, W); f.y = -12; f.d = 0; }
    else { const L = from < .85; f.x = L ? -12 : W + 12; f.y = rnd(-.1, .7) * H; f.d = (L ? 1 : -1) * rnd(14, 40); }
    f.d = f.d || 0; return f;
  };
  function size() {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.round(Math.min(100, Math.max(48, W * H / 11000)) * (LITE ? .5 : 1));
    flakes = Array.from({ length: n }, () => newFlake(true));
    if (CALM) draw();
  }
  function crystal(f) {
    g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3); g.moveTo(0, 0); g.lineTo(0, -f.r);
      if (f.k > 1) { g.moveTo(-f.r * .32, -f.r * .85); g.lineTo(0, -f.r * .55); g.lineTo(f.r * .32, -f.r * .85); }
      if (f.k > 2) { g.moveTo(-f.r * .22, -f.r * .5); g.lineTo(0, -f.r * .28); g.lineTo(f.r * .22, -f.r * .5); }
    }
    g.stroke(); g.restore();
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    g.fillStyle = g.strokeStyle = white ? "#6fb4dc" : "#fff";
    for (const f of flakes) {
      g.globalAlpha = f.o;
      if (f.k) crystal(f); else { g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); }
    }
    g.globalAlpha = 1; g.fillStyle = "#fff"; g.strokeStyle = "#9fd0ea"; g.lineWidth = 1.2;
    for (const b of balls) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.fill(); g.stroke(); }
    if (white) g.fillStyle = "#8cc4e4";
    for (const b of bits) { g.globalAlpha = Math.max(0, b.t / b.T); g.beginPath(); g.arc(b.x, b.y, b.r, 0, 6.3); g.fill(); }
    g.globalAlpha = 1;
  }
  function step(dt, now) {
    wind = Math.sin(now / 5200) * 16 + Math.sin(now / 1900) * 6;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.v * dt; f.x += (wind * (.4 + f.z) + f.d + Math.sin(now / 900 + f.p) * 12) * dt; f.a += f.s * dt;
      f.d *= 1 - .25 * dt;
      if (f.y > H + 14 || f.x < -40 || f.x > W + 40) flakes[i] = newFlake(false);
    }
    balls = balls.filter((b) => {
      b.t += dt; const k = Math.min(1, b.t / b.T);
      b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k - Math.sin(Math.PI * k) * b.h;
      if (Math.random() < .5) bits.push({ x: b.x, y: b.y, vx: 0, vy: 20, r: rnd(.8, 1.8), t: .5, T: .5 });
      if (k < 1) return true;
      for (let i = 0; i < 18; i++) bits.push({ x: b.x, y: b.y, vx: rnd(-120, 120), vy: rnd(-150, 40), r: rnd(1.2, 3.8), t: .8, T: .8 });
      b.done(); return false;
    });
    bits = bits.filter((b) => { b.t -= dt; b.vy += 320 * dt; b.x += b.vx * dt; b.y += b.vy * dt; return b.t > 0; });
  }

  // ---------- Qor otish sahnasi ----------
  let on = false, raf = 0, last = 0, run = 0;
  const set = (b, c, v) => b.el.classList.toggle(c, v);
  const head = (b) => { const r = b.el.getBoundingClientRect(); return [r.left + r.width * (b.side === "l" ? .72 : .28), r.top + r.height * .34]; };
  const reset = () => { balls = []; bits = []; bots.forEach((b) => ["out", "wind", "throw", "hit", "happy"].forEach((c) => set(b, c, false))); };
  async function shoot(a, b, ok) {
    set(a, "wind", true); await wait(650); if (!ok()) return;
    set(a, "wind", false); set(a, "throw", true);
    const r = a.el.getBoundingClientRect(), [x1, y1] = head(b), x0 = a.side === "l" ? r.right : r.left, y0 = r.top + r.height * .5;
    await new Promise((done) => balls.push({ x: x0, y: y0, x0, y0, x1, y1, r: W > 700 ? 8 : 6, t: 0, T: Math.min(1.25, .6 + Math.abs(x1 - x0) / 1500), h: Math.min(120, H * .14), done }));
    if (!ok()) return;
    set(a, "throw", false); set(b, "hit", true); set(a, "happy", true);
    await wait(1100); if (!ok()) return;
    set(b, "hit", false); set(a, "happy", false); await wait(200);
  }
  async function scene(id) {
    const ok = () => on && id === run;
    let n = 1; await wait(1800);
    while (ok()) {
      if (document.querySelector(".sb:not(.min) .sb-bubble:not([hidden])")) { await wait(1500); continue; } // Aqlvoy gapirayotganda kutamiz
      // odatda ikkitasi o'ynaydi, har uchinchi sahnada beshalasi chiqadi
      const all = ++n % 3 === 0, one = (side) => { const l = bots.filter((b) => b.side === side); return l[Math.random() * l.length | 0]; };
      let a = one("l"), b = one("r"); if (Math.random() < .5) [a, b] = [b, a];
      const team = all ? bots : [a, b];
      team.forEach((x) => set(x, "out", true)); await wait(900); if (!ok()) return;
      for (let k = 0; k < (all ? 4 : 2); k++) {
        await shoot(a, b, ok); if (!ok()) return;
        a = b; b = all ? one(a.side === "l" ? "r" : "l") : team.find((x) => x !== a);
      }
      team.forEach((x) => set(x, "happy", true)); await wait(1200); if (!ok()) return;
      reset(); await wait(rnd(7000, 12000));
    }
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < (LITE ? 45 : 22)) return; // batareyani tejash
    const dt = Math.min(.06, (now - last) / 1000); last = now;
    step(dt, now); draw();
  }

  // ---------- Qachon ko'rinadi ----------
  const covered = () => { // ekranni to'liq yopgan oyna (o'yin, modal) bormi
    if (document.fullscreenElement) return true;
    for (const [x, y] of [[.5, .5], [.5, .25]]) {
      for (let e = document.elementFromPoint(W * x, H * y); e && e !== document.body; e = e.parentElement) {
        if (getComputedStyle(e).position !== "fixed") continue;
        const r = e.getBoundingClientRect();
        if (r.width >= W * .9 && r.height >= H * .85) return true;
      }
    }
    return false;
  };
  const inside = () => PAGE === "amaliy.html" && location.hash.length > 1 && location.hash !== "#start"; // sinf yoki mavzu ichida
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); };
  function check() {
    white = root.dataset.theme === "white";
    const want = !document.hidden && !inside() && !typing() && !covered();
    if (want === on) return;
    on = want; box.classList.toggle("off", !on); run++;
    cancelAnimationFrame(raf); reset();
    if (!on) return;
    if (CALM) { draw(); return; } // harakatni kamaytirgan telefonda: qor qimirlamaydi, robotlar chekkadan mo‘ralaydi
    last = performance.now(); raf = requestAnimationFrame(loop); scene(run);
  }
  addEventListener("resize", () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) size(); });
  addEventListener("hashchange", check);
  document.addEventListener("visibilitychange", check);
  document.addEventListener("click", () => setTimeout(check, 60));
  setInterval(check, 400);
  size(); check();
  window.SofiQor = { get on() { return on; } };
})();
