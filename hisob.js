/* So‘fi Ollohyor — Hisobim: Google orqali kirish, «Siz kimsiz?» so‘rovnomasi, profil.
   Ma'lumotlar Supabase'da: profiles jadvali (har kim faqat o'zinikini ko'radi), eski o'quvchilarni bog'lash — link_legacy(). */
(() => {
  "use strict";
  const app = document.getElementById("hsApp"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const D = window.CENTER_DATA || {};
  const cfg = window.SUFIOLLOHYOR_CONFIG || {};
  if (!window.supabase || !cfg.SUPABASE_URL) { app.innerHTML = `<div class="hs-card"><h2>⚠ Internet kerak</h2><p class="hs-sub">Kirish uchun internetga ulaning va sahifani yangilang.</p></div>`; return; }
  const sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "sofi-auth-v1" } });
  window.SofiSB = sb;

  const SUBJ = [["matematika", "➗ Matematika"], ["ona_tili", "📖 Ona tili"], ["adabiyot", "📚 Adabiyot"], ["ingliz", "🇬🇧 Ingliz tili"], ["rus", "🇷🇺 Rus tili"], ["kimyo", "🧪 Kimyo"], ["biologiya", "🧬 Biologiya"], ["fizika", "⚛️ Fizika"], ["tarix", "🏛 Tarix"], ["geografiya", "🌍 Geografiya"], ["informatika", "💻 Informatika"]];
  const SUBJ_N = Object.fromEntries(SUBJ);
  const ROLE = { student: ["🎒", "O‘quvchi"], teacher: ["👨‍🏫", "O‘qituvchi"], parent: ["👪", "Ota-ona"] };
  const gradeTxt = (g) => (g === 12 ? "Abituriyent" : g ? g + "-sinf" : "");
  const GOOGLE = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;

  let session = null, prof = null;

  // ---------- Saytning qolgan qismlari (o'yinlar, reyting) uchun eski kirish holatini yangilash ----------
  function syncSite() {
    const A = window.SofiAuth; if (!A || !prof || !prof.onboarded) return;
    if (prof.legacy_name) {
      const s = (D.students || []).find((x) => x.name === prof.legacy_name);
      A.save({ name: prof.legacy_name, cls: s ? s.group : gradeTxt(prof.grade), role: "student" });
      return;
    }
    let name = (prof.full_name || "Foydalanuvchi").trim();
    const busy = new Set((D.students || []).map((x) => x.name).concat((D.teachers || []).map((x) => x.name)));
    if (busy.has(name)) name += " ·G"; // markaz o'quvchisi nomi bilan adashmasin
    const cls = prof.role === "teacher" ? "Ustoz (yangi)" : prof.role === "parent" ? "Ota-ona" : gradeTxt(prof.grade) || "Mehmon";
    A.save({ name, cls, role: "student" });
  }

  // ---------- Kirish ----------
  function loginView(err) {
    app.innerHTML = `
      <section class="hs-card hs-login">
        <div class="hs-logo"><img src="assets/markaz-logo-t.png" alt=""></div>
        <h1>So‘fi Ollohyor</h1><p class="hs-sub">Bilim — kelajak kaliti. Hisobingizga kiring</p>
        ${err ? `<div class="hs-err">⚠ ${esc(err)}</div>` : ""}
        <button type="button" class="hs-google" id="hsG">${GOOGLE}<span>Google orqali kirish</span></button>
        <div class="hs-or">yoki</div>
        <button type="button" class="hs-alt" id="hsOld"><em>🎓</em><span>Markaz o‘quvchisiman<small>Eski parol bilan kirish</small></span></button>
        <p class="hs-fine">Kirish orqali <a href="maxfiylik.html">Maxfiylik siyosati</a>ga rozilik bildirasiz</p>
      </section>`;
    document.getElementById("hsG").onclick = async (e) => {
      e.currentTarget.disabled = true; e.currentTarget.querySelector("span").textContent = "Google ochilmoqda…";
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } });
      if (error) loginView("Google ochilmadi: " + error.message);
    };
    document.getElementById("hsOld").onclick = async () => { if (window.SofiAuth) { const u = await window.SofiAuth.open({ title: "Markaz o‘quvchisi" }); if (u) location.href = "index.html"; } };
  }

  // ---------- «Siz kimsiz?» so'rovnomasi ----------
  async function wizard() {
    const st = { full_name: prof.full_name || "", role: prof.role || "", grade: prof.grade || 0, subjects: [...(prof.subjects || [])], school: prof.school || "", experience: prof.experience || "", child_name: prof.child_name || "" };
    let step = 1;
    const chips = (sel) => SUBJ.map(([k, t]) => `<button type="button" class="hs-chip${sel.includes(k) ? " on" : ""}" data-s="${k}">${t}</button>`).join("");
    const grades = () => Array.from({ length: 12 }, (_, i) => i + 1).map((g) => `<button type="button" class="hs-g${st.grade === g ? " on" : ""}" data-g="${g}">${g === 12 ? "🎓" : g}</button>`).join("");
    function draw() {
      const prog = `<div class="hs-prog"><i class="on"></i><i class="${step >= 2 ? "on" : ""}"></i><i class="${step >= 3 ? "on" : ""}"></i></div>`;
      if (step === 1) {
        app.innerHTML = `<section class="hs-card">${prog}
          <h2>Siz kimsiz? 👋</h2><p class="hs-sub">Salom${st.full_name ? ", " + esc(st.full_name.split(" ")[0]) : ""}! Saytni sizga moslashtiramiz</p>
          ${Object.entries(ROLE).map(([k, [i, t]]) => `<button type="button" class="hs-role${st.role === k ? " on" : ""}" data-r="${k}"><em>${i}</em><span><b>${t}</b><small>${{ student: "Darslar, o‘yinlar, testlar, sertifikatlar", teacher: "Sinf ochish, vazifa berish, o‘z kursingiz", parent: "Farzandingiz natijalarini kuzatish" }[k]}</small></span></button>`).join("")}
          <label class="hs-lbl">Ism-familiyangiz</label><input class="hs-in" id="hsName" value="${esc(st.full_name)}" placeholder="Familiya Ism" maxlength="60">
          <button type="button" class="hs-btn" id="hsNext" ${st.role ? "" : "disabled"}>Davom etish →</button></section>`;
        app.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { st.full_name = document.getElementById("hsName").value; st.role = b.dataset.r; draw(); }));
        document.getElementById("hsNext").onclick = () => { st.full_name = document.getElementById("hsName").value.trim(); if (st.full_name.length < 3) { document.getElementById("hsName").focus(); return; } step = 2; draw(); };
        return;
      }
      if (st.role === "student") {
        app.innerHTML = `<section class="hs-card">${prog}
          <h2>🎒 Nechanchi sinfdasiz?</h2><p class="hs-sub">Sinfingizga mos darslar va testlar chiqadi</p>
          <div class="hs-grid">${grades()}</div>
          <label class="hs-lbl">Qaysi fanlar qiziq? <small>(bir nechtasi)</small></label><div class="hs-chips">${chips(st.subjects)}</div>
          <div class="hs-row"><button type="button" class="hs-btn ghost" id="hsBack">←</button><button type="button" class="hs-btn" id="hsSave" ${st.grade ? "" : "disabled"}>Tayyor 🎉</button></div></section>`;
      } else if (st.role === "teacher") {
        app.innerHTML = `<section class="hs-card">${prog}
          <h2>👨‍🏫 O‘qituvchi ma’lumotlari</h2><p class="hs-sub">Profilingiz o‘quvchilarga ko‘rinadi</p>
          <label class="hs-lbl">Qaysi fandan dars berasiz?</label><div class="hs-chips">${chips(st.subjects)}</div>
          <label class="hs-lbl">Maktab yoki markaz</label><input class="hs-in" id="hsSchool" value="${esc(st.school)}" placeholder="Masalan: Oltinsoy tumani, 68-maktab" maxlength="80">
          <label class="hs-lbl">Tajriba</label><div class="hs-chips">${["1–3 yil", "3–10 yil", "10+ yil"].map((x) => `<button type="button" class="hs-chip${st.experience === x ? " on" : ""}" data-x="${x}">${x}</button>`).join("")}</div>
          <div class="hs-warn">⏳ <span><b>Admin tasdig‘i kerak.</b> Tasdiqlangach, sinf va kurs ochish imkoni ochiladi.</span></div>
          <div class="hs-row"><button type="button" class="hs-btn ghost" id="hsBack">←</button><button type="button" class="hs-btn" id="hsSave" ${st.subjects.length ? "" : "disabled"}>So‘rov yuborish</button></div></section>`;
      } else {
        app.innerHTML = `<section class="hs-card">${prog}
          <h2>👪 Farzandingiz haqida</h2><p class="hs-sub">Unga mos kurslar va yangiliklarni ko‘rsatamiz</p>
          <label class="hs-lbl">Farzandingiz ismi <small>(ixtiyoriy)</small></label><input class="hs-in" id="hsChild" value="${esc(st.child_name)}" maxlength="60">
          <label class="hs-lbl">Nechanchi sinfda?</label><div class="hs-grid">${grades()}</div>
          <label class="hs-lbl">Qaysi fanlar qiziqtiradi?</label><div class="hs-chips">${chips(st.subjects)}</div>
          <div class="hs-row"><button type="button" class="hs-btn ghost" id="hsBack">←</button><button type="button" class="hs-btn" id="hsSave">Tayyor 🎉</button></div></section>`;
      }
      const keep = () => { const s = document.getElementById("hsSchool"), c = document.getElementById("hsChild"); if (s) st.school = s.value.trim(); if (c) st.child_name = c.value.trim(); };
      app.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { keep(); st.grade = +b.dataset.g; draw(); }));
      app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { keep(); const k = b.dataset.s, i = st.subjects.indexOf(k); if (i < 0) st.subjects.push(k); else st.subjects.splice(i, 1); draw(); }));
      app.querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => { keep(); st.experience = b.dataset.x; draw(); }));
      document.getElementById("hsBack").onclick = () => { keep(); step = 1; draw(); };
      document.getElementById("hsSave").onclick = async (e) => {
        keep(); e.currentTarget.disabled = true; e.currentTarget.textContent = "Saqlanmoqda…";
        const row = { full_name: st.full_name, role: st.role, grade: st.role === "teacher" ? null : st.grade || null, subjects: st.subjects, school: st.role === "teacher" ? st.school : null, experience: st.role === "teacher" ? st.experience : null, child_name: st.role === "parent" ? st.child_name : null, onboarded: true };
        const { data, error } = await sb.from("profiles").update(row).eq("id", session.user.id).select().single();
        if (error) { alert("Saqlanmadi: " + error.message); draw(); return; }
        prof = data; syncSite(); profileView(st.role === "student" && !prof.legacy_name);
      };
    }
    draw();
  }

  // ---------- Markaz o'quvchisini bog'lash ----------
  async function linkBox(box) {
    box.innerHTML = `<p class="hs-sub">⏳ Ro‘yxat yuklanmoqda…</p>`;
    const { data, error } = await sb.rpc("legacy_names");
    if (error) { box.innerHTML = `<p class="hs-err">⚠ ${esc(error.message)}</p>`; return; }
    const by = {}; (data || []).forEach((r) => (by[r.cls] = by[r.cls] || []).push(r.name));
    const cls = Object.keys(by);
    box.innerHTML = `
      <label class="hs-lbl">Sinfingiz</label><select class="hs-in" id="hsLc"><option value="">— tanlang —</option>${cls.map((c) => `<option>${esc(c)}</option>`).join("")}</select>
      <label class="hs-lbl">Ismingiz</label><select class="hs-in" id="hsLn" disabled><option value="">—</option></select>
      <label class="hs-lbl">Markaz bergan parolingiz <small>(paroli yo‘q sinflar uchun bo‘sh qoldiring)</small></label><input class="hs-in" id="hsLp" type="password" autocomplete="off" maxlength="40">
      <p class="hs-err" id="hsLe"></p>
      <button type="button" class="hs-btn" id="hsLgo">🔗 Bog‘lash</button>`;
    const c = document.getElementById("hsLc"), n = document.getElementById("hsLn");
    c.onchange = () => { n.disabled = !c.value; n.innerHTML = `<option value="">— tanlang —</option>` + (by[c.value] || []).map((x) => `<option>${esc(x)}</option>`).join(""); };
    document.getElementById("hsLgo").onclick = async (e) => {
      const er = document.getElementById("hsLe"); if (!n.value) { er.textContent = "Ismingizni tanlang"; return; }
      e.currentTarget.disabled = true;
      const { data: r, error: x } = await sb.rpc("link_legacy", { p_name: n.value, p_pw: document.getElementById("hsLp").value });
      e.currentTarget.disabled = false;
      if (x) { er.textContent = x.message; return; }
      if (!r.ok) { er.textContent = { pw: "Parol noto‘g‘ri", taken: "Bu ism boshqa Google akkauntga bog‘langan — ustozingizga ayting", name: "Ism topilmadi" }[r.err] || "Bog‘lab bo‘lmadi"; return; }
      await loadProfile(); syncSite(); profileView(false, `✅ ${r.name} — akkauntingiz bog‘landi. Yulduzlar va natijalaringiz saqlanib qoldi.`);
    };
  }

  // ---------- Profil ----------
  function profileView(askLink, msg) {
    const [ri, rt] = ROLE[prof.role] || ["👤", "Foydalanuvchi"];
    const av = prof.avatar_url ? `<img src="${esc(prof.avatar_url)}" alt="" referrerpolicy="no-referrer">` : esc((prof.full_name || "?")[0]);
    const ts = prof.role === "teacher" ? { pending: `<span class="hs-badge wait">⏳ Admin tasdig‘i kutilmoqda</span>`, approved: `<span class="hs-badge ok">✅ Tasdiqlangan ustoz</span>`, rejected: `<span class="hs-badge no">✕ Rad etilgan</span>` }[prof.teacher_status] || "" : "";
    app.innerHTML = `
      ${msg ? `<div class="hs-ok">${esc(msg)}</div>` : ""}
      <section class="hs-card hs-prof">
        <div class="hs-av">${av}</div>
        <h2>${esc(prof.full_name || "Foydalanuvchi")}</h2>
        <p class="hs-sub">${esc(session.user.email || "")}</p>
        <div class="hs-tags"><span class="hs-badge">${ri} ${rt}</span>${prof.grade ? `<span class="hs-badge">${gradeTxt(prof.grade)}</span>` : ""}${ts}${prof.legacy_name ? `<span class="hs-badge ok">🎓 Markaz o‘quvchisi</span>` : ""}</div>
        ${prof.subjects && prof.subjects.length ? `<div class="hs-chips small">${prof.subjects.map((s) => `<span class="hs-chip on">${SUBJ_N[s] || esc(s)}</span>`).join("")}</div>` : ""}
        ${prof.school ? `<p class="hs-sub">🏫 ${esc(prof.school)}${prof.experience ? " · " + esc(prof.experience) : ""}</p>` : ""}
        ${prof.child_name ? `<p class="hs-sub">👧 Farzandim: ${esc(prof.child_name)}</p>` : ""}
        ${prof.legacy_name ? `<p class="hs-sub">🔗 Bog‘langan: <b>${esc(prof.legacy_name)}</b></p>` : ""}
      </section>
      ${prof.role === "student" && !prof.legacy_name ? `<section class="hs-card"><h3>🎓 Markazda o‘qiysizmi?</h3><p class="hs-sub">Eski akkauntingizni bog‘lang — yulduzlar, natijalar va o‘yinlaringiz shu hisobga o‘tadi.</p><div id="hsLink">${askLink ? "" : `<button type="button" class="hs-btn ghost" id="hsLinkOpen">🔗 Eski akkauntni bog‘lash</button>`}</div></section>` : ""}
      <section class="hs-card hs-acts">
        <a class="hs-btn" href="index.html">🏠 Bosh sahifaga</a>
        <button type="button" class="hs-btn ghost" id="hsEdit">✏️ Ma’lumotlarni o‘zgartirish</button>
        <button type="button" class="hs-btn ghost" id="hsOut">🚪 Chiqish</button>
      </section>`;
    const lb = document.getElementById("hsLink"); if (lb) { if (askLink) linkBox(lb); const o = document.getElementById("hsLinkOpen"); if (o) o.onclick = () => linkBox(lb); }
    document.getElementById("hsEdit").onclick = wizard;
    document.getElementById("hsOut").onclick = async () => { await sb.auth.signOut(); if (window.SofiAuth) window.SofiAuth.logout(); session = prof = null; loginView(); };
  }

  async function loadProfile() {
    const { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    if (error) throw error;
    if (!data) { // trigger ishlamagan bo'lsa — o'zimiz yaratamiz
      const m = session.user.user_metadata || {};
      const r = await sb.from("profiles").insert({ id: session.user.id, email: session.user.email, full_name: m.full_name || m.name || "", avatar_url: m.avatar_url || null }).select().single();
      if (r.error) throw r.error; prof = r.data;
    } else prof = data;
  }

  async function start() {
    const q = new URLSearchParams(location.search + "&" + location.hash.slice(1));
    const urlErr = q.get("error_description");
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (q.has("code") || q.has("error") || location.hash.includes("access_token")) history.replaceState(null, "", location.pathname);
    if (!session) { loginView(urlErr ? decodeURIComponent(urlErr.replace(/\+/g, " ")) : ""); return; }
    try { await loadProfile(); } catch (e) { app.innerHTML = `<div class="hs-card"><h2>⚠ Xatolik</h2><p class="hs-sub">${esc(e.message || e)}</p><button type="button" class="hs-btn" onclick="location.reload()">🔄 Qayta urinish</button></div>`; return; }
    if (!prof.onboarded) wizard(); else { syncSite(); profileView(false); }
  }
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") { session = prof = null; } });
  start();
})();
