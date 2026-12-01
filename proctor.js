/* So‘fi Ollohyor — imtihon nazorati (proktoring), umumiy modul.
   - kamera: imtihon davomida ekran burchagida o‘quvchining yuzi ko‘rinib turadi;
   - to‘liq ekran; boshqa oyna/ilovaga o‘tish, to‘liq ekrandan chiqish, kamerani o‘chirish — onCheat(sabab);
   - nusxa olish, qo‘yish, o‘ng tugma, matn belgilash va maxsus tugmalar bloklanadi.
   SofiProctor.camera() → stream · begin({ stream, onCheat }) · end() · snap() · hold(fn) — tasdiqlash oynasi vaqtida nazoratni to‘xtatib turish */
(() => {
  "use strict";
  let st = null, armed = false, held = 0, onCheat = null, wasFull = false, box = null, toastEl = null;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const fsOk = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const fire = (why) => { if (!armed || held > 0 || !onCheat) return; const f = onCheat; armed = false; f(why); };
  const onVis = () => { if (document.hidden) fire("Boshqa oyna, ilova yoki brauzer varag‘iga o‘tildi"); };
  const onBlur = () => fire("Imtihon oynasidan chiqildi (boshqa dastur yoki oynaga o‘tildi)");
  const onFs = () => { if (isFull()) { wasFull = true; return; } if (wasFull) fire("To‘liq ekran rejimidan chiqildi"); };
  const onUnload = (e) => { if (!armed) return; e.preventDefault(); e.returnValue = ""; return ""; };
  const toast = (m) => { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(toastEl._h); toastEl._h = setTimeout(() => toastEl.classList.remove("on"), 2200); };
  const block = (e) => { if (e.target && e.target.closest && e.target.closest("input, textarea") && (e.type === "selectstart")) return; e.preventDefault(); toast("⛔ Imtihon vaqtida bu amal taqiqlangan"); };
  const onKey = (e) => {
    const k = (e.key || "").toLowerCase();
    if (e.key === "F12" || e.key === "PrintScreen" || ((e.ctrlKey || e.metaKey) && ["c", "v", "x", "a", "p", "s", "u", "f"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(k))) block(e);
  };
  const EV = ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart", "drop"];

  async function camera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("kamera yo‘q");
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
  }
  function begin(o) {
    st = o.stream; onCheat = o.onCheat; held = 0; wasFull = false; armed = false;
    box = document.createElement("div"); box.className = "pr-cam"; box.innerHTML = `<video autoplay playsinline muted></video><span>🔴 Nazorat</span>`; document.body.appendChild(box);
    box.querySelector("video").srcObject = st;
    toastEl = document.createElement("div"); toastEl.className = "pr-toast"; document.body.appendChild(toastEl);
    document.body.classList.add("pr-lock");
    try { const d = document.documentElement, r = (d.requestFullscreen || d.webkitRequestFullscreen || (() => null)).call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* bo‘sh */ }
    document.addEventListener("visibilitychange", onVis); window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFs); document.addEventListener("webkitfullscreenchange", onFs);
    window.addEventListener("beforeunload", onUnload);
    EV.forEach((ev) => document.addEventListener(ev, block, true)); document.addEventListener("keydown", onKey, true);
    st.getVideoTracks().forEach((t) => (t.onended = () => fire("Kamera o‘chirildi")));
    setTimeout(() => { if (!onCheat) return; armed = true; wasFull = wasFull || isFull(); if (fsOk() && !isFull()) toast("⚠ To‘liq ekran yoqilmadi — boshqa oynaga o‘tmang!"); }, 1500);
  }
  function end() {
    armed = false; onCheat = null;
    document.removeEventListener("visibilitychange", onVis); window.removeEventListener("blur", onBlur);
    document.removeEventListener("fullscreenchange", onFs); document.removeEventListener("webkitfullscreenchange", onFs);
    window.removeEventListener("beforeunload", onUnload);
    EV.forEach((ev) => document.removeEventListener(ev, block, true)); document.removeEventListener("keydown", onKey, true);
    if (st) { st.getTracks().forEach((t) => { t.onended = null; t.stop(); }); st = null; }
    if (box) { box.remove(); box = null; } if (toastEl) { toastEl.remove(); toastEl = null; }
    document.body.classList.remove("pr-lock");
    try { if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* bo‘sh */ }
  }
  function snap() {
    try { const v = box && box.querySelector("video"); if (!v || !v.videoWidth) return ""; const c = document.createElement("canvas"); c.width = 160; c.height = Math.round((160 * v.videoHeight) / v.videoWidth); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.7); } catch (e) { return ""; }
  }
  /** Tasdiqlash/ogohlantirish oynasi (confirm, alert) vaqtida g‘irromlik deb hisoblamaslik */
  function hold(fn) { held++; try { return fn(); } finally { setTimeout(() => { held = Math.max(0, held - 1); }, 400); } }
  window.SofiProctor = { camera, begin, end, snap, hold, active: () => !!st };
})();
