/* O‘quvchilar uchun kitob o‘qish: mavzu bo‘yicha o‘tish, varaqlash (tugma, surish, klaviatura), oxirgi betni eslab qolish */
(() => {
  "use strict";
  const $ = (i) => document.getElementById(i), q = new URLSearchParams(location.search);
  const n = Number(q.get("k")) || 1, b = (window.MS_KITOBLAR || []).find((x) => x.n === n && x.betlar);
  if (!b) { location.replace("ms-kitoblar.html"); return; }
  const KEY = "sofi_kitob_bet_" + n;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, "");
  $("koName").textContent = `${b.n}-kitob (${b.qism})`;

  /* ---- Kirish: betlar shifrlangan (AES-GCM). Kalitni server (book_key) faqat Google hisobi bilan kirgan yoki
     markaz paroli to‘g‘ri bo‘lgan o‘quvchiga beradi. Kalit shu qurilmada hisob egasiga bog‘lab saqlanadi. ---- */
  const GATE = $("koGate"), SAVED = "sofi_kitob_kalit_" + n;
  const ls = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bo‘sh */ } };
  const load = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.body.appendChild(s); });
  const sb = window.SofiWelcome && window.SofiWelcome.client();
  let cryptoKey = null;

  async function open(k, own) {
    cryptoKey = await crypto.subtle.importKey("raw", Uint8Array.from(atob(k), (c) => c.charCodeAt(0)), "AES-GCM", false, ["decrypt"]);
    put(SAVED, { own, k });
    await load(b.mavzular);
    GATE.hidden = true; $("koApp").hidden = false; start();
  }
  const failed = () => { GATE.innerHTML = `<div class="ko-gate-card"><h1>Kitob yuklanmadi</h1><p>Internet aloqasini tekshirib, qayta urinib ko‘ring.</p><button type="button" class="ko-btn main">Qayta urinish</button></div>`; GATE.querySelector("button").onclick = () => location.reload(); };

  async function gate() {
    if (!sb) return failed();
    const { data: { session } } = await sb.auth.getSession(), me = ls("sofi_me_v1"), old = ls(SAVED);
    const own = session ? "g:" + session.user.id : me && me.name ? "m:" + me.name : "";
    if (old && old.k && own && old.own === own) return open(old.k, own);
    if (session) {
      const r = await sb.rpc("book_key", { p_book: b.betKey });
      if (r.error) return failed();
      if (r.data) return open(r.data, own);
    }
    await form(me);
  }

  async function form(me) {
    if (!window.CENTER_DATA) await load("data.js?v=16").catch(() => {});
    const L = ((window.CENTER_DATA || {}).students || []).filter((x) => !x.nopw), G = [...new Set(L.map((x) => x.group))];
    GATE.innerHTML = `<div class="ko-gate-card"><h1>Kitobni o‘qish uchun kiring</h1>
      <p>Kitob saytga o‘z hisobi bilan kirgan o‘quvchilarga ochiladi.</p>
      <a class="ko-btn main" href="hisob.html">Google bilan kirish</a>
      <form id="koLogin"><b>Yoki markaz bergan parol bilan</b>
        <select id="koWho" required aria-label="Ismingiz"><option value="">Ismingizni tanlang</option>${G.map((g) => `<optgroup label="${esc(g)}">${L.filter((x) => x.group === g).map((x) => `<option${me && me.name === x.name ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</optgroup>`).join("")}</select>
        <input id="koPw" type="password" required autocomplete="current-password" autocapitalize="off" spellcheck="false" placeholder="Parol" aria-label="Parol">
        <p class="ko-err" id="koErr" role="alert"></p>
        <button class="ko-btn" type="submit">Kirish</button>
        <small>Ismingiz ro‘yxatda bo‘lmasa, Google bilan kiring. Google hisobiga kirgach, shu sahifani qayta oching.</small>
      </form></div>`;
    $("koLogin").onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button"), who = L.find((x) => x.name === $("koWho").value), err = $("koErr");
      if (!who) return;
      btn.disabled = true; err.textContent = "";
      const r = await sb.rpc("book_key", { p_book: b.betKey, p_name: who.name, p_pw: $("koPw").value }).catch((x) => ({ error: x }));
      btn.disabled = false;
      if (r.error) { err.textContent = "Internet aloqasini tekshirib, qayta urinib ko‘ring."; return; }
      if (!r.data) { err.textContent = "Parol noto‘g‘ri. Qaytadan urinib ko‘ring."; $("koPw").value = ""; $("koPw").focus(); return; }
      put("sofi_me_v1", { name: who.name, cls: who.group, role: "student", at: Date.now() });
      open(r.data, "m:" + who.name).catch(failed);
    };
  }
  gate().catch(failed);

  function start() {
    const M = window.MK_MAVZULAR, T = M.boblar.flatMap((x) => x[1]), N = M.betlar;
    const clamp = (v) => Math.min(N, Math.max(1, Math.round(v) || 1));
    let p = 1; try { p = clamp(Number(q.get("bet")) || Number(localStorage.getItem(KEY))); } catch (e) { p = clamp(Number(q.get("bet"))); }
    // Betni yuklab, shifrini ochish (oxirgi 8 ta bet xotirada turadi)
    const mem = new Map();
    const page = (i) => {
      if (mem.has(i)) return mem.get(i);
      const x = fetch(`${b.betlar}/${i}.bin?v=1`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((buf) => crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, cryptoKey, buf.slice(12)))
        .then((d) => URL.createObjectURL(new Blob([d], { type: "image/webp" })));
      mem.set(i, x); x.catch(() => mem.delete(i));
      if (mem.size > 8) { const far = [...mem.keys()].sort((u, v) => Math.abs(v - p) - Math.abs(u - p))[0]; mem.get(far).then((u) => URL.revokeObjectURL(u), () => {}); mem.delete(far); }
      return x;
    };
    $("koAll").textContent = "/ " + N; $("koNum").max = N;

    const toc = () => {
      const f = norm($("koFind").value.trim());
      $("koToc").innerHTML = M.boblar.map(([h, L]) => {
        const R = L.filter((t) => !f || norm(t[0]).includes(f) || norm(h).includes(f));
        return R.length ? `<h2>${esc(h)}</h2>` + R.map((t) => `<button type="button" data-p="${t[1]}"><span>${esc(t[0])}</span><small>${t[1]}-bet</small></button>`).join("") : "";
      }).join("") || "<p>Bunday mavzu topilmadi.</p>";
      mark();
    };
    const cur = () => T.filter((t) => t[1] <= p).pop();
    const mark = () => $("koToc").querySelectorAll("button").forEach((x) => x.classList.toggle("on", +x.dataset.p === cur()[1]));
    const menu = (on) => { $("koSide").classList.toggle("open", on); if (on) { const o = $("koToc").querySelector(".on"); if (o) o.scrollIntoView({ block: "center" }); } };

    function go(i, top) {
      p = clamp(i); const t = cur();
      const want = p; $("koPage").classList.add("wait");
      page(p).then((u) => { if (want === p) { $("koImg").src = u; $("koPage").classList.remove("wait"); } })
        .catch((e) => { if (want !== p) return; if (e.name === "OperationError") { try { localStorage.removeItem(SAVED); } catch (x) { /* bo‘sh */ } } $("koTitle").textContent = "Bet yuklanmadi. Internetni tekshirib, sahifani yangilang."; });
      $("koImg").alt = `${p}-bet: ${t[0]}`;
      $("koTitle").textContent = t[0]; $("koNum").value = p;
      $("koPrev").disabled = p === 1; $("koNext").disabled = p === N;
      try { localStorage.setItem(KEY, p); } catch (e) {}
      history.replaceState(null, "", `?k=${n}&bet=${p}`);
      mark(); $("koPage").scrollLeft = 0;
      if (top) window.scrollTo(0, 0);
      [p + 1, p - 1].forEach((x) => { if (x >= 1 && x <= N) page(x).catch(() => {}); });
    }
    $("koPrev").onclick = () => go(p - 1, true);
    $("koNext").onclick = () => go(p + 1, true);
    $("koGo").onsubmit = (e) => { e.preventDefault(); go(+$("koNum").value, true); $("koNum").blur(); };
    $("koNum").onchange = () => go(+$("koNum").value, true);
    $("koFind").oninput = toc;
    $("koToc").onclick = (e) => { const x = e.target.closest("button"); if (x) { menu(false); go(+x.dataset.p, true); } };
    $("koMenu").onclick = () => menu(true); $("koClose").onclick = $("koScrim").onclick = () => menu(false);
    const zoom = () => { const on = $("koPage").classList.toggle("big"); $("koZoom").textContent = on ? "Kichraytirish" : "Kattalashtirish"; $("koZoom").setAttribute("aria-pressed", on); };
    $("koZoom").onclick = zoom;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") menu(false);
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft" && p > 1) go(p - 1, true); if (e.key === "ArrowRight" && p < N) go(p + 1, true);
    });
    // Barmoq bilan varaqlash (kattalashtirilganda — oddiy surish)
    let x0 = null, y0 = 0;
    const zoomed = () => $("koPage").classList.contains("big") || (window.visualViewport && visualViewport.scale > 1.05);
    $("koPage").addEventListener("touchstart", (e) => { x0 = e.touches.length === 1 && !zoomed() ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    $("koPage").addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0 && p < N) go(p + 1, true); if (dx > 0 && p > 1) go(p - 1, true); }
    }, { passive: true });
    toc(); go(p);
  }
})();
