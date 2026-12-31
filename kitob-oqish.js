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
  const s = document.createElement("script"); s.src = b.mavzular; s.onload = start; document.body.appendChild(s);

  function start() {
    const M = window.MK_MAVZULAR, T = M.boblar.flatMap((x) => x[1]), N = M.betlar;
    const clamp = (v) => Math.min(N, Math.max(1, Math.round(v) || 1));
    let p = 1; try { p = clamp(Number(q.get("bet")) || Number(localStorage.getItem(KEY))); } catch (e) { p = clamp(Number(q.get("bet"))); }
    const src = (i) => `${b.betlar}/${i}.webp`;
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
      $("koImg").src = src(p); $("koImg").alt = `${p}-bet: ${t[0]}`;
      $("koTitle").textContent = t[0]; $("koNum").value = p;
      $("koPrev").disabled = p === 1; $("koNext").disabled = p === N;
      try { localStorage.setItem(KEY, p); } catch (e) {}
      history.replaceState(null, "", `?k=${n}&bet=${p}`);
      mark(); $("koPage").scrollLeft = 0;
      if (top) window.scrollTo(0, 0);
      [p + 1, p - 1].forEach((x) => { if (x >= 1 && x <= N) new Image().src = src(x); });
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
