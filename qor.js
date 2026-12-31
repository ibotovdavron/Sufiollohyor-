/* Yangi yil kayfiyati: qor yog'ishi va chekkalarda qor o'ynaydigan robotlar.
   - Faqat asosiy oynalarda (app.js yuklaydi). Mavzu, o'yin yoki oyna ochilsa — yo'qoladi, yopilsa — qaytadi.
   - Qor va qor to‘plari — kichik elementlar, faqat transform/opacity bilan harakatlanadi (videokartada),
     har kadrda ekranni qayta chizmaydi: kuchsiz telefonda ham ilova sekinlashmaydi.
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
  .qr.off * { animation-play-state: paused !important; }
  .qr-f { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); opacity: var(--o); background: var(--b) center / contain no-repeat; will-change: transform; animation: qrFall var(--t) linear var(--d) infinite; }
  .qr-f.dot { border-radius: 50%; background: var(--c); }
  .qr { --c: #fff; } .qr.white { --c: #6fb4dc; }
  @keyframes qrFall {
    0% { transform: translate3d(var(--x0), -20px, 0) rotate(0); }
    25% { transform: translate3d(var(--x1), 26vh, 0) rotate(90deg); }
    50% { transform: translate3d(var(--x2), 52vh, 0) rotate(180deg); }
    75% { transform: translate3d(var(--x3), 78vh, 0) rotate(270deg); }
    100% { transform: translate3d(var(--x4), 104vh, 0) rotate(360deg); } }
  .qr-b { position: absolute; left: 0; top: 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px #9fd0ea; will-change: transform; }
  .qr-bot { position: absolute; width: var(--w); height: calc(var(--w) * 1.3); --w: 84px; transition: transform .7s cubic-bezier(.3, 1.4, .5, 1); }
  .qr-bot.l { left: 0; transform: translateX(-62%) rotate(9deg); }
  .qr-bot.r { right: 0; transform: translateX(62%) rotate(-9deg); }
  .qr-bot.out { transform: none; }
  .qr-bot svg { width: 100%; height: 100%; display: block; overflow: visible; }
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
  .qr-bot.out .qr-eyes { animation: qrBlink 4s infinite; } .qr-eyes { transform-origin: 50px 46px; }
  @keyframes qrHit { 25% { transform: rotate(-14deg); } 60% { transform: rotate(7deg); } }
  @keyframes qrHop { 50% { transform: translateY(-7px); } }
  @keyframes qrBlink { 0%, 95%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
  .lite .qr-bot.out .qr-eyes { animation: none; }
  @media (max-width: 700px) { .qr-bot { --w: 58px; } }
  @media (prefers-reduced-motion: reduce) { .qr-bot, .qr-arm { transition: none; } .qr-bot *, .qr-f { animation: none !important; } .qr-f { transform: translate3d(var(--x2), var(--y), 0); } }
  @media print { .qr { display: none; } }`;
  document.head.append(css);

  const box = document.createElement("div");
  box.className = "qr off"; box.setAttribute("aria-hidden", "true");
  document.body.append(box);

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
  let W = 0, H = 0;
  const svg = (k, c) => {
    const arm = "M0 0V-9" + (k > 0 ? "M-3-8L0-5L3-8" : "") + (k > 1 ? "M-2-5L0-3L2-5" : "");
    const all = [0, 60, 120, 180, 240, 300].map((a) => `<path d="${arm}" transform="rotate(${a})"/>`).join("");
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 20 20" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round">${all}</svg>`)}")`;
  };
  const kinds = document.createElement("style");
  kinds.textContent = [0, 1, 2].map((k) => `.qr-f.k${k} { --b: ${svg(k, "#fff")}; } .qr.white .qr-f.k${k} { --b: ${svg(k, "#6fb4dc")}; }`).join("\n");
  document.head.append(kinds);
  function size() {
    W = innerWidth; H = innerHeight;
    box.querySelectorAll(".qr-f").forEach((f) => f.remove());
    const n = LITE ? 12 : Math.round(Math.min(64, Math.max(30, W * H / 17000))), fr = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i"), z = Math.random(), big = z > .5, t = 19 - z * 9 + rnd(0, 3);
      // tepadan, ba'zilari chap va o'ng chekkadan kiradi
      const from = Math.random(), x0 = from < .66 ? rnd(0, W) : from < .83 ? rnd(-W * .2, 0) : rnd(W, W * 1.2);
      const drift = from < .66 ? rnd(-30, 30) : (from < .83 ? 1 : -1) * rnd(W * .2, W * .7), sway = rnd(8, 26);
      f.className = "qr-f " + (big ? "k" + (Math.random() * 3 | 0) : "dot");
      const v = { s: (big ? 9 + z * 9 : 3 + z * 6).toFixed(1) + "px", o: (.5 + z * .4).toFixed(2), t: t.toFixed(1) + "s", d: (-rnd(0, t)).toFixed(1) + "s", y: rnd(0, H).toFixed(0) + "px",
        x0: x0, x1: x0 + drift * .25 + sway, x2: x0 + drift * .5 - sway, x3: x0 + drift * .75 + sway, x4: x0 + drift };
      for (const k in v) f.style.setProperty("--" + k, typeof v[k] === "number" ? v[k].toFixed(0) + "px" : v[k]);
      fr.append(f);
    }
    box.prepend(fr);
  }
  const dot = (r) => { const b = document.createElement("i"); b.className = "qr-b"; b.style.width = b.style.height = r * 2 + "px"; b.style.margin = `${-r}px 0 0 ${-r}px`; box.append(b); return b; };
  function burst(x, y) {
    for (let i = 0; i < (LITE ? 8 : 14); i++) {
      const b = dot(rnd(1.5, 3.8)), dx = rnd(-70, 70), up = rnd(5, 60);
      b.animate([{ transform: `translate3d(${x}px,${y}px,0)`, opacity: 1 }, { transform: `translate3d(${x + dx * .6}px,${y - up}px,0)`, opacity: 1, offset: .35 }, { transform: `translate3d(${x + dx}px,${y + 50}px,0)`, opacity: 0 }], { duration: 750, easing: "ease-out" }).onfinish = () => b.remove();
    }
  }
  function fly(x0, y0, x1, y1) {
    const b = dot(W > 700 ? 8 : 6), h = Math.min(120, H * .14), kf = [];
    for (let i = 0; i <= 12; i++) { const k = i / 12; kf.push({ transform: `translate3d(${x0 + (x1 - x0) * k}px,${y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * h}px,0)` }); }
    return new Promise((done) => { b.animate(kf, { duration: Math.min(1250, 600 + Math.abs(x1 - x0) / 1.5) }).onfinish = () => { b.remove(); burst(x1, y1); done(); }; });
  }

  // ---------- Qor otish sahnasi ----------
  let on = false, run = 0;
  const set = (b, c, v) => b.el.classList.toggle(c, v);
  const head = (b) => { const r = b.el.getBoundingClientRect(); return [r.left + r.width * (b.side === "l" ? .72 : .28), r.top + r.height * .34]; };
  const reset = () => { box.querySelectorAll(".qr-b").forEach((b) => b.remove()); bots.forEach((b) => ["out", "wind", "throw", "hit", "happy"].forEach((c) => set(b, c, false))); };
  async function shoot(a, b, ok) {
    set(a, "wind", true); await wait(650); if (!ok()) return;
    set(a, "wind", false); set(a, "throw", true);
    const r = a.el.getBoundingClientRect(), [x1, y1] = head(b), x0 = a.side === "l" ? r.right : r.left, y0 = r.top + r.height * .5;
    await fly(x0, y0, x1, y1);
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
    box.classList.toggle("white", root.dataset.theme === "white");
    const want = !document.hidden && !inside() && !typing() && !covered();
    if (want === on) return;
    on = want; box.classList.toggle("off", !on); run++;
    reset();
    if (!on) return;
    if (!CALM) scene(run); // harakatni kamaytirgan telefonda: qor qimirlamaydi, robotlar chekkadan mo‘ralaydi
  }
  addEventListener("resize", () => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) size(); });
  addEventListener("hashchange", check);
  document.addEventListener("visibilitychange", check);
  document.addEventListener("click", () => setTimeout(check, 60));
  setInterval(check, LITE ? 1500 : 400);
  size(); check();
  window.SofiQor = { get on() { return on; } };
})();
