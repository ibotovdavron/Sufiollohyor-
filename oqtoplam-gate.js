/* Oq to‘plam — faqat tasdiqlangan o‘qituvchilar (va admin) uchun.
   Misollar va javob kalitlari oqtoplam-data.bin faylida shifrlangan (AES-GCM).
   Shifr kaliti Supabase «teacher_keys» jadvalida turadi va uni RLS orqali faqat is_teacher() o‘qiy oladi. */
(() => {
  "use strict";
  const ds = (document.currentScript && document.currentScript.dataset) || {};
  const NAME = ds.key || "oqtoplam", BIN = ds.bin || "oqtoplam-data.bin?v=1", JS = ds.js || "oqtoplam.js?v=8";
  const WHAT = ds.what || "Oq to‘plam misollari va javoblari";
  const app = document.getElementById("oqApp"), gate = document.getElementById("oqGate");
  const show = (ic, title, text, btn) => {
    gate.innerHTML = `<div class="oq-gate-card"><em>${ic}</em><h2>${title}</h2><p>${text}</p>${btn || ""}</div>`;
    gate.hidden = false; app.hidden = true;
  };
  const toHisob = `<a class="oq-btn main" href="hisob.html">✨ Google bilan kirish</a>`;
  const fail = (e) => show("⚠️", "Yuklab bo‘lmadi", "Internet aloqasini tekshirib, sahifani qayta oching." + (e && e.message ? `<br><small>${String(e.message).replace(/[<>&]/g, "")}</small>` : ""), `<button class="oq-btn main" onclick="location.reload()">↻ Qayta urinish</button>`);

  async function start() {
    const c = window.SofiWelcome && window.SofiWelcome.client();
    if (!c) return fail();
    const { data: { session } } = await c.auth.getSession();
    if (!session) return show("🔐", "Faqat o‘qituvchilar uchun", WHAT + " faqat markaz o‘qituvchilariga ochiq. Google orqali kiring — admin tasdiqlagan o‘qituvchi hisobi bilan sahifa ochiladi.", toHisob);
    const r = await c.from("teacher_keys").select("k").eq("name", NAME).maybeSingle();
    if (r.error) return fail(r.error);
    if (!r.data) {
      const p = await c.from("profiles").select("role, teacher_status").eq("id", session.user.id).maybeSingle();
      const pending = p.data && p.data.role === "teacher";
      return show(pending ? "⏳" : "🧑‍🏫", pending ? "Tasdiq kutilmoqda" : "Faqat o‘qituvchilar uchun",
        pending ? "Admin o‘qituvchi so‘rovingizni tasdiqlagach, bu bo‘lim ochiladi." : "Bu bo‘lim faqat markaz o‘qituvchilari uchun. Misollar va javoblarni o‘quvchilar ko‘ra olmaydi.",
        `<a class="oq-btn" href="hisob.html">👤 Hisobim</a>`);
    }
    gate.innerHTML = `<div class="oq-gate-card"><em>📗</em><h2>Yuklanmoqda…</h2></div>`;
    const key = await crypto.subtle.importKey("raw", Uint8Array.from(atob(r.data.k), (ch) => ch.charCodeAt(0)), "AES-GCM", false, ["decrypt"]);
    window.OQ_KEY = key;               // shifrlangan savol rasmlari uchun (chiqarib olib bo‘lmaydigan CryptoKey)
    const res = await fetch(BIN);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const buf = new Uint8Array(await res.arrayBuffer());
    const gz = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
    const text = await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    window.OQ_DATA = JSON.parse(text);
    gate.hidden = true; app.hidden = false;
    const s = document.createElement("script");
    s.src = JS;
    document.body.appendChild(s);
  }
  start().catch(fail);
})();
