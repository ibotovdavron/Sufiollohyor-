/* So‘fi Ollohyor — «Ro‘yxatdan o‘tish / Kirish» oynasi (profil va hisob sahifalarida bir xil).
   SofiWelcome.render(el, { onOld }) — chiroyli kirish ekranini chizadi.
   SofiWelcome.client() — Supabase mijozi (Google sessiyasi «sofi-auth-v1» kalitida saqlanadi). */
(() => {
  "use strict";
  const KEY = "sofi-auth-v1", PICK = "sofi_pick_role";
  let sb = null;
  function client() {
    if (sb) return sb;
    const cfg = window.SUFIOLLOHYOR_CONFIG || {};
    if (!window.supabase || !cfg.SUPABASE_URL) return null;
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: /hisob\.html$/.test(location.pathname), flowType: "pkce", storageKey: KEY } });
    return sb;
  }
  const signedIn = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  const GOOGLE = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const ROLES = [
    ["student", "🎒", "O‘quvchi", "O‘yin, test, yulduz va sertifikatlar"],
    ["teacher", "👨‍🏫", "O‘qituvchi", "Sinf ochish, vazifa, o‘z kursingiz"],
    ["parent", "👪", "Ota-ona", "Farzandingiz natijalarini kuzating"]
  ];
  const PERKS = [["⭐", "Yulduz to‘plang", "Har bir o‘yin va test uchun"], ["🏆", "Reytingga chiqing", "Markazning eng zo‘rlari qatorida"], ["🎮", "O‘yinlar va AR", "Bilim — o‘yin orqali"], ["📜", "Sertifikatlar", "Sinov imtihonlari va natijalar"]];

  async function google(btn, err) {
    const c = client();
    if (!c) { err.textContent = "⚠ Internetga ulaning va qayta urinib ko‘ring"; return; }
    btn.disabled = true; btn.querySelector("b").textContent = "Google ochilmoqda…";
    const { error } = await c.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") + "hisob.html", queryParams: { prompt: "select_account" } } });
    if (error) { btn.disabled = false; btn.querySelector("b").textContent = "Google bilan davom etish"; err.textContent = "⚠ " + error.message; }
  }

  // Sinov hisobi (Google Play tekshiruvchilari uchun): email + parol. Hisoblar faqat Supabase panelida ochiladi.
  async function testLogin(form, err) {
    const c = client();
    if (!c) { err.textContent = "⚠ Internetga ulaning va qayta urinib ko‘ring"; return; }
    const btn = form.querySelector("button");
    btn.disabled = true; err.textContent = "";
    let error;
    try { ({ error } = await c.auth.signInWithPassword({ email: form.email.value.trim(), password: form.password.value })); } catch (e) { error = e; }
    if (!error) { location.replace("hisob.html"); return; }
    btn.disabled = false;
    err.textContent = error.code === "invalid_credentials" || /invalid login/i.test(error.message) ? "⚠ Email yoki parol noto‘g‘ri / Wrong email or password" : "⚠ " + error.message;
  }

  function render(el, opts = {}) {
    let pick = ""; try { pick = localStorage.getItem(PICK) || ""; } catch (e) { /* bo'sh */ }
    el.innerHTML = `
      <section class="kw">
        <div class="kw-hero">
          <div class="kw-orbit" aria-hidden="true"><i>🧮</i><i>⚛️</i><i>📚</i><i>🇬🇧</i><i>🧪</i><i>🌍</i></div>
          <div class="kw-logo"><img src="assets/markaz-logo-sm.jpg" alt=""></div>
        </div>
        <h1 class="kw-h">Bilim sari <span>birinchi qadam</span></h1>
        <p class="kw-sub">Bepul ro‘yxatdan o‘ting — o‘yinlar, testlar, reyting va sertifikatlar sizni kutmoqda</p>
        ${opts.msg ? `<div class="kw-msg">${opts.msg}</div>` : ""}
        <div class="kw-steps"><span class="on">1</span><em>Google</em><i></i><span>2</span><em>Siz kimsiz?</em><i></i><span>3</span><em>Tayyor!</em></div>
        <p class="kw-q">Siz kimsiz?</p>
        <div class="kw-roles">${ROLES.map(([k, ic, t, d]) => `<button type="button" class="kw-role${pick === k ? " on" : ""}" data-kr="${k}"><em>${ic}</em><b>${t}</b><small>${d}</small></button>`).join("")}</div>
        <button type="button" class="kw-google" id="kwG">${GOOGLE}<b>Google bilan davom etish</b></button>
        <p class="kw-err" id="kwE" role="alert"></p>
        <p class="kw-note">🔒 Parol o‘ylab topish shart emas. Hisobingiz bo‘lsa — xuddi shu tugma bilan kirasiz.</p>
        <div class="kw-perks">${PERKS.map(([ic, t, d]) => `<div><em>${ic}</em><b>${t}</b><small>${d}</small></div>`).join("")}</div>
        <div class="kw-or"><span>Markaz o‘quvchisimisiz?</span></div>
        <button type="button" class="kw-old" id="kwOld"><em>🎓</em><span><b>Eski parol bilan kirish</b><small>Markaz bergan shaxsiy parolingiz</small></span><i>›</i></button>
        <details class="kw-test"><summary>Sinov hisobi (Test account)</summary>
          <form id="kwT"><input class="hs-in" name="email" type="email" required autocomplete="username" placeholder="Email" aria-label="Email">
            <input class="hs-in" name="password" type="password" required autocomplete="current-password" placeholder="Parol / Password" aria-label="Parol">
            <p class="kw-err" id="kwTe" role="alert"></p><button type="submit" class="hs-btn">Kirish / Sign in</button></form></details>
        <p class="kw-fine">Davom etish orqali <a href="maxfiylik.html">Maxfiylik siyosati</a>ga rozilik bildirasiz. Reklama yo‘q.</p>
      </section>`;
    el.querySelectorAll("[data-kr]").forEach((b) => (b.onclick = () => {
      el.querySelectorAll("[data-kr]").forEach((x) => x.classList.toggle("on", x === b));
      try { localStorage.setItem(PICK, b.dataset.kr); } catch (e) { /* bo'sh */ }
    }));
    el.querySelector("#kwG").onclick = (e) => google(e.currentTarget, el.querySelector("#kwE"));
    el.querySelector("#kwT").onsubmit = (e) => { e.preventDefault(); testLogin(e.currentTarget, el.querySelector("#kwTe")); };
    el.querySelector("#kwOld").onclick = () => opts.onOld && opts.onOld();
  }

  window.SofiWelcome = { render, client, signedIn, pickedRole: () => { try { return localStorage.getItem(PICK) || ""; } catch (e) { return ""; } } };
})();
