/* Telefonga bildirishnoma: ruxsat so'rash va qurilmani obuna qilish. Yuborish — hisob.html (faqat admin) va Supabase «push» funksiyasi. */
(() => {
  "use strict";
  const cfg = window.SUFIOLLOHYOR_CONFIG || { SUPABASE_URL: "https://fsulpcaegwfwaoqspcvw.supabase.co", SUPABASE_ANON_KEY: "sb_publishable_l72qGlpebJrYRJh0TVmjbQ_dJByarNq" };
  const KEY = "BHE3MPkBiMGl6_ChPvA6Bla7_l-rjweo4KuFNHuOQm892KK7V9bTT54lBoU2_IxM2ynTZbiZqIyRyznF0BgHYX8"; // ochiq kalit
  const SAVED = "sofi_push_saved", LATER = "sofi_push_later";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* maxfiy rejim */ } return null; };
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && isSecureContext;
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

  function me() { // Google hisobi bilan kirgan bo'lsa — obuna shu hisobga bog'lanadi
    try { const s = JSON.parse(localStorage.getItem("sofi-auth-v1") || "null"); if (s && s.access_token && s.expires_at * 1000 > Date.now() + 5000) return { id: s.user && s.user.id, token: s.access_token }; } catch (e) { /* bo'sh */ }
    return { id: "", token: "" };
  }
  async function subscribe(force) {
    const reg = await navigator.serviceWorker.ready, key = bytes(KEY);
    let sub = await reg.pushManager.getSubscription();
    if (sub) { const k = sub.options && sub.options.applicationServerKey && new Uint8Array(sub.options.applicationServerKey); if (k && (k.length !== key.length || k.some((x, i) => x !== key[i]))) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const j = sub.toJSON(), u = me(), mark = [j.endpoint, u.id, new Date().toISOString().slice(0, 10)].join("|");
    if (!force && ls(SAVED) === mark) return true;
    const r = await fetch(cfg.SUPABASE_URL + "/rest/v1/rpc/push_save", { method: "POST", headers: { apikey: cfg.SUPABASE_ANON_KEY, "Content-Type": "application/json", ...(u.token ? { Authorization: "Bearer " + u.token } : {}) }, body: JSON.stringify({ p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }) });
    if (!r.ok || (await r.json()) !== true) throw new Error("saqlanmadi");
    ls(SAVED, mark); return true;
  }
  // Tugma bosilganda chaqiriladi. Natija: "ok" | "denied" | "no" | "error"
  async function enable() {
    if (!supported) return "no";
    const p = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (p !== "granted") return p === "denied" ? "denied" : "no";
    try { await subscribe(true); return "ok"; } catch (e) { return "error"; }
  }

  function ask() {
    if (document.querySelector(".tb, .sb-push")) return void setTimeout(ask, 3000); // avval tabrik yopilsin
    const css = document.createElement("style");
    css.textContent = `
    .sb-push { position: fixed; left: 50%; top: calc(76px + env(safe-area-inset-top)); z-index: 1150; transform: translateX(-50%); width: min(430px, calc(100% - 24px)); padding: 16px; border-radius: 18px; background: #fffaf0; color: #17362a; box-shadow: 0 16px 44px rgba(0, 0, 0, .5); font-size: 15px; line-height: 1.45; }
    .sb-push b { display: block; margin-bottom: 4px; font-size: 17px; color: #0d5a3d; } .sb-push p { margin: 0 0 14px; color: #17362a; }
    .sb-push div { display: flex; gap: 10px; }
    .sb-push button { flex: 1; min-height: 48px; padding: 6px 10px; border-radius: 12px; border: 1px solid #0d5a3d; background: none; color: #0d5a3d; font: inherit; font-weight: 700; cursor: pointer; }
    .sb-push .y { flex: 1.6; background: #0d5a3d; color: #fff; }
    .sb-push button:focus-visible { outline: 3px solid #e7b93c; outline-offset: 2px; }`;
    document.head.append(css);
    const el = document.createElement("section"); el.className = "sb-push"; el.setAttribute("aria-label", "Bildirishnomalar");
    el.innerHTML = `<b>Yangiliklar telefoningizga kelsinmi?</b><p>Dars, musobaqa va e’lonlar haqida markazdan xabar olasiz.</p><div><button type="button" class="n">Keyinroq</button><button type="button" class="y">Ha, yoqish</button></div>`;
    document.body.append(el);
    const done = (t) => { if (!t) return el.remove(); el.innerHTML = `<p style="margin:0" role="status">${t}</p>`; setTimeout(() => el.remove(), 5000); };
    el.querySelector(".n").onclick = () => { ls(LATER, String(Date.now() + 3 * 864e5)); done(); };
    el.querySelector(".y").onclick = async (e) => {
      e.currentTarget.disabled = true;
      const r = await enable();
      if (r !== "ok") ls(LATER, String(Date.now() + 3 * 864e5));
      done({ ok: "✅ Yoqildi. Endi xabarlar telefoningizga keladi.", denied: "Ruxsat berilmadi. Keyin telefon sozlamalaridan yoqishingiz mumkin.", no: "", error: "Internet bilan muammo bo‘ldi. Keyinroq yana so‘raymiz." }[r]);
    };
  }
  window.SofiPush = { supported, enable, get permission() { return supported ? Notification.permission : "no"; } };
  if (!supported) return;
  if (Notification.permission === "granted") subscribe().catch(() => {});
  else if (Notification.permission === "default" && !(Number(ls(LATER)) > Date.now()) && !/hisob|kabinet/.test(location.pathname)) setTimeout(ask, 2500);
})();
