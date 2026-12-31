/* So‘fi Ollohyor — Hisobim: Google orqali kirish, «Siz kimsiz?» so‘rovnomasi, profil.
   Ma'lumotlar Supabase'da: profiles jadvali (har kim faqat o'zinikini ko'radi), eski o'quvchilarni bog'lash — link_legacy(). */
(() => {
  "use strict";
  const app = document.getElementById("hsApp"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const D = window.CENTER_DATA || {};
  const cfg = window.SUFIOLLOHYOR_CONFIG || {};
  if (!window.supabase || !cfg.SUPABASE_URL) { app.innerHTML = `<div class="hs-card"><h2>⚠ Internet kerak</h2><p class="hs-sub">Kirish uchun internetga ulaning va sahifani yangilang.</p></div>`; return; }
  const sb = window.SofiWelcome.client();
  window.SofiSB = sb;

  const SUBJ = [["matematika", "➗ Matematika"], ["ona_tili", "📖 Ona tili"], ["adabiyot", "📚 Adabiyot"], ["ingliz", "🇬🇧 Ingliz tili"], ["rus", "🇷🇺 Rus tili"], ["kimyo", "🧪 Kimyo"], ["biologiya", "🧬 Biologiya"], ["fizika", "⚛️ Fizika"], ["tarix", "🏛 Tarix"], ["geografiya", "🌍 Geografiya"], ["informatika", "💻 Informatika"]];
  const SUBJ_N = Object.fromEntries(SUBJ);
  const ROLE = { student: ["🎒", "O‘quvchi"], teacher: ["👨‍🏫", "O‘qituvchi"], parent: ["👪", "Ota-ona"] };
  const gradeTxt = (g) => (g === 12 ? "Abituriyent" : g ? g + "-sinf" : "");

  let session = null, prof = null;

  // ---------- Saytning qolgan qismlari (o'yinlar, reyting) uchun eski kirish holatini yangilash ----------
  function syncSite() {
    const A = window.SofiAuth; if (!A || !prof || !prof.onboarded) return;
    if (prof.legacy_name) {
      const s = (D.students || []).find((x) => x.name === prof.legacy_name);
      A.save({ name: prof.legacy_name, cls: s ? s.group : gradeTxt(prof.grade), role: "student", google: 1 });
      return;
    }
    let name = (prof.full_name || "Foydalanuvchi").trim();
    // Admin va o'qituvchilar yulduz olmaydi (role "teacher"): reyting, do'kon, Sirli xato ularni hisoblamaydi
    const staff = prof.is_admin || prof.role === "teacher";
    if (staff) {
      const key = (x) => x.toLowerCase().split(/\s+/).sort().join(" ");
      const t = (D.teachers || []).find((x) => key(x.name) === key(name)); // markaz ro'yxatidagi ustoz bo'lsa — o'sha nom
      A.save({ name: t ? t.name : name, cls: prof.is_admin ? "Admin" : prof.teacher_status === "approved" ? "Ustoz" : "Ustoz (tasdiq kutilmoqda)", role: "teacher", admin: !!prof.is_admin, google: 1 });
      return;
    }
    const busy = new Set((D.students || []).map((x) => x.name).concat((D.teachers || []).map((x) => x.name)));
    if (busy.has(name)) name += " ·G"; // markaz o'quvchisi nomi bilan adashmasin
    const cls = prof.role === "parent" ? "Ota-ona" : gradeTxt(prof.grade) || "Mehmon";
    A.save({ name, cls, role: "student", google: 1 });
  }

  // ---------- Kirish ----------
  function loginView(err) {
    window.SofiWelcome.render(app, {
      msg: err ? "⚠ " + esc(err) : "",
      onOld: async () => { if (window.SofiAuth) { const u = await window.SofiAuth.open({ title: "Markaz o‘quvchisi" }); if (u) location.href = "profile.html"; } }
    });
  }

  // ---------- «Siz kimsiz?» so'rovnomasi ----------
  async function wizard() {
    const st = { full_name: prof.full_name || "", role: prof.role || window.SofiWelcome.pickedRole(), grade: prof.grade || 0, subjects: [...(prof.subjects || [])], school: prof.school || "", experience: prof.experience || "", child_name: prof.child_name || "" };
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
        if (prof.is_admin) row.teacher_status = st.role === "teacher" ? "approved" : "none"; // admin o'zini o'zi tasdiqlaydi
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
        ${prof.is_admin ? `<p class="hs-adm-note">🛡 <b>Siz adminsiz</b> — butun saytda admin sifatida tanilasiz. O‘qituvchi va adminlarga yulduz berilmaydi.</p>` : prof.role === "teacher" ? `<p class="hs-adm-note">👨‍🏫 O‘qituvchilarga yulduz berilmaydi — yulduzlar faqat o‘quvchilar uchun.</p>` : ""}
        <div class="hs-tags">${prof.is_admin ? `<span class="hs-badge wait">🛡 Admin</span>` : ""}<span class="hs-badge">${ri} ${rt}</span>${prof.grade ? `<span class="hs-badge">${gradeTxt(prof.grade)}</span>` : ""}${ts}${prof.legacy_name ? `<span class="hs-badge ok">🎓 Markaz o‘quvchisi</span>` : ""}</div>
        ${prof.subjects && prof.subjects.length ? `<div class="hs-chips small">${prof.subjects.map((s) => `<span class="hs-chip on">${SUBJ_N[s] || esc(s)}</span>`).join("")}</div>` : ""}
        ${prof.school ? `<p class="hs-sub">🏫 ${esc(prof.school)}${prof.experience ? " · " + esc(prof.experience) : ""}</p>` : ""}
        ${prof.child_name ? `<p class="hs-sub">👧 Farzandim: ${esc(prof.child_name)}</p>` : ""}
        ${prof.legacy_name ? `<p class="hs-sub">🔗 Bog‘langan: <b>${esc(prof.legacy_name)}</b></p>` : ""}
        ${prof.role === "teacher" && prof.teacher_status === "rejected" ? `<div class="hs-warn">ℹ️ <span><b>So‘rovingiz rad etildi.</b>${prof.teacher_note ? " Sabab: " + esc(prof.teacher_note) : ""} Ma’lumotlarni to‘g‘rilab saqlasangiz, so‘rov qayta yuboriladi.</span></div>` : ""}
      </section>
      ${prof.is_admin || (prof.role === "teacher" && prof.teacher_status === "approved") ? `<a class="hs-card hs-admin" href="kabinet.html"><em>🧑‍🏫</em><span><b>O‘qituvchi kabineti</b><small>Sinflar, vazifalar va yulduz berish</small></span><s>›</s></a><a class="hs-card hs-admin" href="bsb.html"><em>📝</em><span><b>BSB va CSB</b><small>Barcha fanlar, 1–11-sinf, Word fayl</small></span><s>›</s></a><a class="hs-card hs-admin" href="qmat.html"><em>🧮</em><span><b>Qiziqarli matematika</b><small>6 ta o‘yin, 21 ta sirli rasm va JPG varaqlar</small></span><s>›</s></a>` : ""}
      ${prof.role === "student" ? `<section class="hs-card" id="hsCls"><h3>🏫 Sinflarim</h3><p class="hs-sub">Ustozingiz bergan 6 belgili kod bilan sinfga qo‘shiling — vazifalar shu yerda chiqadi.</p>
        <form class="sc-join" id="scJoin"><input class="hs-in" maxlength="6" placeholder="KOD" aria-label="Sinf kodi" autocomplete="off" autocapitalize="characters"><button class="hs-btn" type="submit">Qo‘shilish</button></form>
        <p class="hs-err" id="scErr"></p><div id="scList"></div></section>` : ""}
      ${prof.role === "student" ? `<section class="hs-card" id="hsPar"><h3>👪 Ota-onam</h3><p class="hs-sub">Ota-onangiz vazifalaringiz va yulduzlaringizni kuzatib borishi uchun ularga kod bering.</p><div id="prBox"></div></section>` : ""}
      ${prof.role === "parent" ? `<section class="hs-card" id="hsKids"><h3>👪 Farzandlarim</h3><p class="hs-sub">Farzandingiz o‘z Hisobim sahifasida «Ota-ona kodini olish»ni bosadi va kodni sizga beradi. Shu kodni yozing.</p>
        <form class="sc-join" id="kdJoin"><input class="hs-in" maxlength="6" placeholder="KOD" aria-label="Farzand kodi" autocomplete="off" autocapitalize="characters"><button class="hs-btn" type="submit">Ulash</button></form>
        <p class="hs-err" id="kdErr"></p><div id="kdList"></div></section>` : ""}
      ${prof.is_admin ? `<button type="button" class="hs-card hs-admin" id="hsAdm"><em>🛡</em><span><b>Admin: o‘qituvchilarni tasdiqlash</b><small>Yangi so‘rovlarni ko‘rib chiqing</small></span><i id="hsAdmN" hidden></i><s>›</s></button>` : ""}
      ${prof.is_admin ? `<button type="button" class="hs-card hs-admin" id="hsPush"><em>🔔</em><span><b>Admin: bildirishnoma yuborish</b><small>Hammaning telefoniga xabar</small></span><s>›</s></button>` : ""}
      ${prof.role === "student" && !prof.legacy_name ? `<section class="hs-card"><h3>🎓 Markazda o‘qiysizmi?</h3><p class="hs-sub">Eski akkauntingizni bog‘lang — yulduzlar, natijalar va o‘yinlaringiz shu hisobga o‘tadi.</p><div id="hsLink">${askLink ? "" : `<button type="button" class="hs-btn ghost" id="hsLinkOpen">🔗 Eski akkauntni bog‘lash</button>`}</div></section>` : ""}
      <section class="hs-card hs-acts">
        ${prof.is_admin || prof.role === "teacher" ? `<a class="hs-btn" href="games.html">🎮 O‘yinlar (nazoratchi)</a>` : prof.role === "parent" ? `<a class="hs-btn" href="ranking.html">🏆 Markaz reytingi</a>` : `<a class="hs-btn" href="profile.html">📊 Yulduzlarim va natijalarim</a>`}
        <a class="hs-btn ghost" href="index.html">🏠 Bosh sahifaga</a>
        <button type="button" class="hs-btn ghost" id="hsEdit">✏️ Ma’lumotlarni o‘zgartirish</button>
        <button type="button" class="hs-btn ghost" id="hsOut">🚪 Chiqish</button>
      </section>`;
    const lb = document.getElementById("hsLink"); if (lb) { if (askLink) linkBox(lb); const o = document.getElementById("hsLinkOpen"); if (o) o.onclick = () => linkBox(lb); }
    document.getElementById("hsEdit").onclick = wizard;
    if (document.getElementById("hsCls")) classesBox();
    if (document.getElementById("hsPar")) parentsBox();
    if (document.getElementById("hsKids")) kidsBox();
    const adm = document.getElementById("hsAdm");
    if (adm) {
      adm.onclick = () => { history.replaceState(null, "", "#ustozlar"); adminView(); };
      sb.from("profiles").select("id", { count: "exact", head: true }).eq("role", "teacher").eq("teacher_status", "pending").then(({ count }) => { const n = document.getElementById("hsAdmN"); if (n && count) { n.textContent = count; n.hidden = false; } });
    }
    const pb = document.getElementById("hsPush");
    if (pb) pb.onclick = () => { history.replaceState(null, "", "#bildirishnoma"); pushView(); };
    document.getElementById("hsOut").onclick = async () => { await sb.auth.signOut(); if (window.SofiAuth) window.SofiAuth.logout(); session = prof = null; loginView(); };
  }

  // ---------- O'quvchi: sinflarim va vazifalar ----------
  const JOIN = "sofi_join_code";
  async function classesBox() {
    const form = document.getElementById("scJoin"), inp = form.querySelector("input"), err = document.getElementById("scErr"), box = document.getElementById("scList");
    const MON = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
    const d = (x) => { const t = new Date(x); return `${t.getDate()}-${MON[t.getMonth()]}`; };
    const today = new Date().toISOString().slice(0, 10);
    async function draw(flash) {
      const { data: cls, error } = await sb.rpc("my_classes");
      if (error) { box.innerHTML = `<p class="hs-err">⚠ ${esc(error.message)}</p>`; return; }
      if (!cls || !cls.length) { box.innerHTML = flash ? `<div class="hs-ok">${esc(flash)}</div>` : ""; return; }
      const ids = cls.map((c) => c.id);
      const [{ data: tasks }, { data: done }] = await Promise.all([
        sb.from("assignments").select("id, class_id, title, body, link, due, created_at").in("class_id", ids).order("created_at", { ascending: false }),
        sb.from("assignment_done").select("assignment_id").eq("student_id", session.user.id)
      ]);
      const mine = new Set((done || []).map((x) => x.assignment_id));
      box.innerHTML = (flash ? `<div class="hs-ok">${esc(flash)}</div>` : "") + cls.map((c) => {
        const ts = (tasks || []).filter((t) => t.class_id === c.id);
        return `<div class="sc-class"><h4>${esc(c.name)}<em>⭐ ${c.stars}</em></h4><small>👨‍🏫 ${esc(c.teacher || "Ustoz")}${c.subject ? " · " + esc(c.subject) : ""}</small>
          ${ts.length ? ts.map((t) => `<label class="sc-task${mine.has(t.id) ? " done" : ""}"><input type="checkbox" data-t="${t.id}"${mine.has(t.id) ? " checked" : ""}><div><b>${esc(t.title)}</b>${t.body ? `<small>${esc(t.body)}</small>` : ""}${t.link ? `<a href="${esc(t.link)}" target="_blank" rel="noopener">🔗 Ochish</a>` : ""}<small>${d(t.created_at)}${t.due ? ` · ⏰ muddat ${d(t.due)}${t.due < today && !mine.has(t.id) ? " ❗" : ""}` : ""}</small></div></label>`).join("") : `<p class="hs-sub">Hozircha vazifa yo‘q 🎉</p>`}
          <button type="button" class="sc-leave" data-leave="${c.id}">Sinfdan chiqish</button></div>`;
      }).join("");
      box.querySelectorAll("[data-t]").forEach((cb) => (cb.onchange = async () => {
        const id = Number(cb.dataset.t);
        const r = cb.checked ? await sb.from("assignment_done").insert({ assignment_id: id, student_id: session.user.id }) : await sb.from("assignment_done").delete().eq("assignment_id", id).eq("student_id", session.user.id);
        if (r.error) { cb.checked = !cb.checked; alert(r.error.message); return; }
        cb.closest(".sc-task").classList.toggle("done", cb.checked);
      }));
      box.querySelectorAll("[data-leave]").forEach((b) => (b.onclick = async () => {
        const c = cls.find((x) => x.id === Number(b.dataset.leave));
        if (!confirm(`«${c.name}» sinfidan chiqasizmi?`)) return;
        const { error: e } = await sb.from("class_members").delete().eq("class_id", c.id).eq("student_id", session.user.id);
        if (e) return alert(e.message);
        draw("Sinfdan chiqdingiz");
      }));
    }
    async function join(code) {
      err.textContent = "";
      const { data, error } = await sb.rpc("join_class", { p_code: code });
      try { localStorage.removeItem(JOIN); } catch (e) { /* bo'sh */ }
      if (error) { err.textContent = "⚠ " + error.message; return; }
      if (!data.ok) { err.textContent = { code: "⚠ Bunday kod topilmadi. Ustozingizdan qayta so‘rang.", own: "Bu o‘zingizning sinfingiz." }[data.err] || "⚠ Qo‘shilib bo‘lmadi"; return; }
      inp.value = "";
      draw(`✅ «${data.name}» sinfiga qo‘shildingiz${data.teacher ? " (ustoz: " + data.teacher + ")" : ""}`);
    }
    form.onsubmit = (e) => { e.preventDefault(); const c = inp.value.trim().toUpperCase(); if (c.length === 6) join(c); else err.textContent = "Kod 6 ta belgidan iborat"; };
    let pend = null; try { pend = localStorage.getItem(JOIN); } catch (e) { /* bo'sh */ }
    if (pend) { inp.value = pend; join(pend); } else draw();
  }

  // ---------- Ota-ona ↔ farzand ----------
  const PJOIN = "sofi_parent_code";
  const MONS = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
  const dd = (x) => { const t = new Date(x); return `${t.getDate()}-${MONS[t.getMonth()]}`; };
  // O'quvchi: kod yaratadi, ulangan ota-onalarni ko'radi
  async function parentsBox(code) {
    const box = document.getElementById("prBox");
    const { data: ps } = await sb.rpc("my_parents");
    const link = code ? location.origin + location.pathname + "?ota=" + code.code : "";
    box.innerHTML = `
      ${(ps || []).map((p) => `<div class="pr-row"><span>👤 <b>${esc(p.full_name || "Ota-ona")}</b> <small>· ${dd(p.created_at)} dan</small></span><button type="button" class="sc-leave" data-un="${p.parent_id}">Uzish</button></div>`).join("")}
      ${code ? `<div class="kb-codebox"><span>Ota-ona kodi (7 kun amal qiladi, bir martalik)</span><code>${esc(code.code)}</code>
        <div class="kb-row"><a class="kb-mini" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent("So‘fi Ollohyor: vazifalarimni kuzatish uchun shu havolani oching. Kod: " + code.code)}">✈️ Telegram’da yuborish</a><button type="button" class="kb-mini" id="prCopy">📋 Nusxalash</button></div>
        <small>Ota-onangiz Google bilan «Ota-ona» sifatida ro‘yxatdan o‘tib, shu kodni kiritadi.</small></div>`
      : `<button type="button" class="hs-btn ghost" id="prNew">🔑 Ota-ona kodini olish</button>`}`;
    const nb = document.getElementById("prNew");
    if (nb) nb.onclick = async () => { nb.disabled = true; const { data, error } = await sb.rpc("parent_code_new"); if (error) { alert(error.message); nb.disabled = false; return; } parentsBox(data); };
    const cp = document.getElementById("prCopy");
    if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(link); cp.textContent = "✅ Nusxalandi"; } catch (e) { prompt("Havola:", link); } };
    box.querySelectorAll("[data-un]").forEach((b) => (b.onclick = async () => {
      if (!confirm("Bu ota-ona endi vazifalaringizni ko‘ra olmaydi. Uzilsinmi?")) return;
      const { error } = await sb.from("parent_links").delete().eq("parent_id", b.dataset.un).eq("child_id", session.user.id);
      if (error) return alert(error.message);
      parentsBox(code);
    }));
  }
  // Ota-ona: farzandlarini ulaydi va vazifalarini ko'radi
  async function kidsBox() {
    const form = document.getElementById("kdJoin"), inp = form.querySelector("input"), err = document.getElementById("kdErr"), box = document.getElementById("kdList");
    const today = new Date().toISOString().slice(0, 10);
    async function draw(flash) {
      box.innerHTML = `<div class="hs-load">⏳</div>`;
      const { data, error } = await sb.rpc("my_children");
      if (error) { box.innerHTML = `<p class="hs-err">⚠ ${esc(error.message)}</p>`; return; }
      const kids = data || [];
      box.innerHTML = (flash ? `<div class="hs-ok">${esc(flash)}</div>` : "") + kids.map((c) => {
        const all = c.classes.flatMap((k) => k.tasks);
        const done = all.filter((t) => t.done_at).length, late = all.filter((t) => !t.done_at && t.due && t.due < today).length;
        return `<article class="kd-kid">
          <div class="ta-top"><div class="ta-av">${c.avatar ? `<img src="${esc(c.avatar)}" alt="" referrerpolicy="no-referrer">` : esc((c.name || "?")[0])}</div>
            <div class="ta-who"><b>${esc(c.name || c.site_name)}</b><small>${[gradeTxt(c.grade), `⭐ ${c.stars} yulduz`].filter(Boolean).join(" · ")}</small></div></div>
          <div class="kd-sum"><span><i>${all.length}</i>vazifa</span><span class="ok"><i>${done}</i>bajarildi</span><span class="${late ? "bad" : ""}"><i>${late}</i>muddati o‘tgan</span></div>
          ${c.classes.length ? c.classes.map((k) => `<div class="sc-class"><h4>${esc(k.name)}<em>⭐ ${k.stars}</em></h4><small>👨‍🏫 ${esc(k.teacher || "Ustoz")}${k.subject ? " · " + esc(k.subject) : ""}</small>
            ${k.tasks.length ? k.tasks.map((t) => `<div class="sc-task kd-t${t.done_at ? " done" : ""}"><em>${t.done_at ? "✅" : t.due && t.due < today ? "❗" : "⬜"}</em><div><b>${esc(t.title)}</b>${t.body ? `<small>${esc(t.body)}</small>` : ""}<small>Berildi ${dd(t.created_at)}${t.due ? ` · muddat ${dd(t.due)}` : ""}${t.done_at ? ` · bajarildi ${dd(t.done_at)}` : ""}</small></div></div>`).join("") : `<p class="hs-sub">Hozircha vazifa yo‘q</p>`}</div>`).join("")
            : `<p class="hs-sub">Farzandingiz hali birorta sinfga qo‘shilmagan. Ustozi bergan kod bilan Hisobim → «Sinflarim» orqali qo‘shiladi.</p>`}
          <button type="button" class="sc-leave" data-off="${c.id}">Farzandni uzish</button>
        </article>`;
      }).join("");
      box.querySelectorAll("[data-off]").forEach((b) => (b.onclick = async () => {
        if (!confirm("Farzandingiz ro‘yxatdan olib tashlansinmi? Qayta ulash uchun yangi kod kerak bo‘ladi.")) return;
        const { error: e } = await sb.from("parent_links").delete().eq("parent_id", session.user.id).eq("child_id", b.dataset.off);
        if (e) return alert(e.message);
        draw();
      }));
    }
    async function link(code) {
      err.textContent = "";
      const { data, error } = await sb.rpc("parent_link", { p_code: code });
      try { localStorage.removeItem(PJOIN); } catch (e) { /* bo'sh */ }
      if (error) { err.textContent = "⚠ " + error.message; return; }
      if (!data.ok) { err.textContent = { code: "⚠ Kod topilmadi yoki muddati o‘tgan. Farzandingizdan yangi kod so‘rang.", many: "⚠ Bu farzandga juda ko‘p ota-ona ulangan.", role: "⚠ Faqat ota-ona hisobi ulay oladi." }[data.err] || "⚠ Ulab bo‘lmadi"; return; }
      inp.value = "";
      draw(`✅ ${data.name} ulandi`);
    }
    form.onsubmit = (e) => { e.preventDefault(); const c = inp.value.trim().toUpperCase(); if (c.length === 6) link(c); else err.textContent = "Kod 6 ta belgidan iborat"; };
    let pend = null; try { pend = localStorage.getItem(PJOIN); } catch (e) { /* bo'sh */ }
    if (pend) { inp.value = pend; link(pend); } else draw();
  }

  // ---------- Admin: o'qituvchilarni tasdiqlash ----------
  async function adminView(tab = "pending", flash = "") {
    app.innerHTML = `<div class="hs-load">⏳ Yuklanmoqda…</div>`;
    const { data, error } = await sb.from("profiles").select("id, full_name, email, avatar_url, subjects, school, experience, teacher_status, teacher_note, teacher_reviewed_at, created_at, updated_at").eq("role", "teacher").order("updated_at", { ascending: false });
    if (error) { app.innerHTML = `<div class="hs-card"><h2>⚠ Xatolik</h2><p class="hs-sub">${esc(error.message)}</p></div>`; return; }
    const list = data || [];
    const TABS = [["pending", "⏳ Kutilmoqda"], ["approved", "✅ Tasdiqlangan"], ["rejected", "✕ Rad etilgan"]];
    const cnt = (k) => list.filter((t) => t.teacher_status === k).length;
    const rows = list.filter((t) => t.teacher_status === tab);
    const MON = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
    const date = (d) => { if (!d) return ""; const x = new Date(d); return `${x.getDate()}-${MON[x.getMonth()]}, ${x.getFullYear()}`; };
    const card = (t) => `
      <article class="ta-card" data-id="${t.id}">
        <div class="ta-top">
          <div class="ta-av">${t.avatar_url ? `<img src="${esc(t.avatar_url)}" alt="" referrerpolicy="no-referrer">` : esc((t.full_name || "?")[0])}</div>
          <div class="ta-who"><b>${esc(t.full_name || "Ismsiz")}</b><small>${esc(t.email || "")}</small></div>
        </div>
        ${t.subjects && t.subjects.length ? `<div class="hs-chips small left">${t.subjects.map((s) => `<span class="hs-chip on">${SUBJ_N[s] || esc(s)}</span>`).join("")}</div>` : `<p class="hs-sub">Fan ko‘rsatilmagan</p>`}
        <div class="ta-meta">${t.school ? `<span>🏫 ${esc(t.school)}</span>` : ""}${t.experience ? `<span>⏱ ${esc(t.experience)}</span>` : ""}<span>📅 ${date(t.updated_at || t.created_at)}</span></div>
        ${t.teacher_note && tab === "rejected" ? `<p class="ta-note">Sabab: ${esc(t.teacher_note)}</p>` : ""}
        <div class="ta-btns">
          ${tab !== "approved" ? `<button type="button" class="ta-ok" data-act="approved">✅ Tasdiqlash</button>` : ""}
          ${tab !== "rejected" ? `<button type="button" class="ta-no" data-act="rejected">${tab === "approved" ? "↩ Bekor qilish" : "✕ Rad etish"}</button>` : ""}
        </div>
      </article>`;
    app.innerHTML = `
      <button type="button" class="ta-back" id="taBack">← Hisobimga qaytish</button>
      <section class="hs-card">
        <h2>🛡 O‘qituvchilarni tasdiqlash</h2>
        <p class="hs-sub">Tasdiqlangan o‘qituvchilar sinf ochish, vazifa berish va kurs yaratish imkoniga ega bo‘ladi.</p>
        ${flash ? `<div class="hs-ok">${esc(flash)}</div>` : ""}
        <div class="ta-tabs">${TABS.map(([k, t]) => `<button type="button" class="${k === tab ? "on" : ""}" data-tab="${k}">${t}<i>${cnt(k)}</i></button>`).join("")}</div>
      </section>
      ${rows.length ? rows.map(card).join("") : `<section class="hs-card ta-empty"><em>${tab === "pending" ? "🎉" : "📭"}</em><p>${tab === "pending" ? "Yangi so‘rov yo‘q — hammasi ko‘rib chiqilgan" : "Bu ro‘yxat hozircha bo‘sh"}</p></section>`}`;
    document.getElementById("taBack").onclick = () => { history.replaceState(null, "", location.pathname); profileView(false); };
    app.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => adminView(b.dataset.tab)));
    app.querySelectorAll("[data-act]").forEach((b) => (b.onclick = async () => {
      const id = b.closest(".ta-card").dataset.id, act = b.dataset.act, t = list.find((x) => x.id === id);
      let note = null;
      if (act === "rejected") {
        note = prompt(`${t.full_name || "O‘qituvchi"} — ${tab === "approved" ? "tasdiqni bekor qilish" : "rad etish"} sababi (ixtiyoriy, o‘qituvchiga ko‘rinadi):`, "");
        if (note === null) return;
        note = note.trim() || null;
      }
      b.disabled = true;
      const { error: e } = await sb.from("profiles").update({ teacher_status: act, teacher_note: note, teacher_reviewed_at: new Date().toISOString() }).eq("id", id);
      if (e) { alert("Saqlanmadi: " + e.message); b.disabled = false; return; }
      adminView(tab, act === "approved" ? `✅ ${t.full_name} tasdiqlandi` : `${t.full_name} — ${tab === "approved" ? "tasdiq bekor qilindi" : "rad etildi"}`);
    }));
  }

  // ---------- Admin: hammaga bildirishnoma ----------
  const PAGES = [["index.html", "Bosh sahifa"], ["competitions.html", "Musobaqalar"], ["games.html", "O‘yinlar"], ["amaliy.html", "Amaliy dars"], ["kurslar.html", "Kurslar"], ["ms-kitoblar.html", "Milliy sertifikat kitoblari"], ["ranking.html", "Reyting"]];
  async function pushView() {
    app.innerHTML = `
      <button type="button" class="ta-back" id="taBack">← Hisobimga qaytish</button>
      <form class="hs-card pn" id="pnF">
        <h2>Bildirishnoma yuborish</h2>
        <p class="hs-sub" id="pnN">Obunachilar soni yuklanmoqda…</p>
        <label for="pnT">Sarlavha</label><input class="hs-in" id="pnT" maxlength="60" required placeholder="Masalan: Ertaga dars bor">
        <label for="pnB">Xabar matni</label><textarea class="hs-in" id="pnB" maxlength="240" rows="6" required placeholder="Qisqa va aniq yozing"></textarea>
        <label for="pnU">Bosganda ochiladigan sahifa</label><select class="hs-in" id="pnU">${PAGES.map(([u, n]) => `<option value="${u}">${n}</option>`).join("")}</select>
        <button type="button" class="pn-tpl" id="pnY">Yangi yil tabrigi matnini qo‘yish</button>
        <p class="hs-err" id="pnE" role="alert"></p><div id="pnO" role="status"></div>
        <button type="submit" class="hs-btn" id="pnAll">Hammaga yuborish</button>
        <button type="button" class="hs-btn ghost" id="pnMe">Avval faqat menga sinab ko‘rish</button>
      </form>
      <section class="hs-card"><h3>Yuborilganlar</h3><div id="pnL" class="pn-log"></div></section>`;
    const $ = (id) => document.getElementById(id), err = $("pnE"), ok = $("pnO");
    let st = { devices: 0, mine: 0 };
    $("taBack").onclick = () => { history.replaceState(null, "", location.pathname); profileView(false); };
    $("pnY").onclick = () => { $("pnT").value = "Yangi yilingiz muborak!"; $("pnB").value = "Aziz o‘quvchilar, ota-onalar va ustozlar! Yangi yil xonadoningizga sog‘lik, tinchlik va baraka olib kelsin. Hurmat bilan, Ibotov Davron"; };
    async function refresh() {
      const [a, b] = await Promise.all([sb.rpc("push_stats"), sb.from("push_log").select("*").order("id", { ascending: false }).limit(15)]);
      if (!$("pnN")) return;
      if (a.data) st = a.data;
      $("pnN").textContent = a.error ? "Obunachilar sonini olib bo‘lmadi: " + a.error.message : `Bildirishnoma yoqilgan telefon va kompyuterlar: ${st.devices} ta. Xabar faqat shularga boradi.`;
      $("pnL").innerHTML = (b.data || []).map((x) => `<article><b>${esc(x.title)}</b><p>${esc(x.body)}</p><small>${dd(x.created_at)}, ${new Date(x.created_at).toTimeString().slice(0, 5)} · ${x.test ? "sinov · " : ""}yetkazildi: ${x.sent} / ${x.total}${x.failed ? ` · xato: ${x.failed}` : ""}</small></article>`).join("") || `<p class="hs-sub">Hali xabar yuborilmagan</p>`;
    }
    async function send(test) {
      const title = $("pnT").value.trim(), body = $("pnB").value.trim(), url = $("pnU").value;
      err.textContent = ""; ok.innerHTML = "";
      if (!title || !body) { err.textContent = "Sarlavha va matnni yozing"; return; }
      const btns = [$("pnAll"), $("pnMe")]; btns.forEach((b) => (b.disabled = true));
      try {
        if (test) { // sinov: avval shu qurilmaning o'zi obuna bo'ladi
          const r = window.SofiPush ? await window.SofiPush.enable() : "error";
          if (r !== "ok") { err.textContent = { denied: "Bu qurilmada bildirishnoma taqiqlangan. Telefon sozlamalaridan ruxsat bering.", no: "Ruxsat berilmadi yoki bu brauzer bildirishnomani qo‘llamaydi." }[r] || "Obuna bo‘lib bo‘lmadi, internetni tekshiring."; return; }
        } else {
          if (!st.devices) { err.textContent = "Hali hech kim bildirishnomani yoqmagan, yuboradigan qurilma yo‘q."; return; }
          if (!confirm(`«${title}» xabari ${st.devices} ta qurilmaga yuboriladi. Qaytarib bo‘lmaydi. Yuborilsinmi?`)) return;
        }
        const { data } = await sb.auth.getSession(), cfg = window.SUFIOLLOHYOR_CONFIG;
        const r = await fetch(cfg.SUPABASE_URL + "/functions/v1/push", { method: "POST", headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: "Bearer " + (data.session ? data.session.access_token : ""), "Content-Type": "application/json" }, body: JSON.stringify({ title, body, url, test }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) { err.textContent = r.status === 403 ? "Faqat admin yubora oladi. Hisobingizga qayta kiring." : "Yuborilmadi. Birozdan keyin qayta urining."; return; }
        ok.innerHTML = `<div class="hs-ok">${j.sent} ta qurilmaga yuborildi${j.failed ? `, ${j.failed} tasiga yetmadi` : ""}.</div>`;
        if (!test) { $("pnT").value = $("pnB").value = ""; }
        refresh();
      } catch (e) { err.textContent = "Internet bilan aloqa uzildi. Qayta bosishdan oldin pastdagi ro‘yxatni tekshiring: xabar ketgan bo‘lishi mumkin."; refresh().catch(() => {}); }
      finally { btns.forEach((b) => (b.disabled = false)); }
    }
    $("pnF").onsubmit = (e) => { e.preventDefault(); send(false); };
    $("pnMe").onclick = () => send(true);
    refresh();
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
    const kod = (q.get("kod") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (kod) { try { localStorage.setItem(JOIN, kod); } catch (e) { /* bo'sh */ } history.replaceState(null, "", location.pathname); }
    const ota = (q.get("ota") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    if (ota) { try { localStorage.setItem(PJOIN, ota); } catch (e) { /* bo'sh */ } history.replaceState(null, "", location.pathname); }
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (q.has("code") || q.has("error") || location.hash.includes("access_token")) history.replaceState(null, "", location.pathname + (/^#(ustozlar|bildirishnoma)$/.test(location.hash) ? location.hash : ""));
    if (!session) { loginView(urlErr ? decodeURIComponent(urlErr.replace(/\+/g, " ")) : ""); return; }
    try { await loadProfile(); } catch (e) { app.innerHTML = `<div class="hs-card"><h2>⚠ Xatolik</h2><p class="hs-sub">${esc(e.message || e)}</p><button type="button" class="hs-btn" onclick="location.reload()">🔄 Qayta urinish</button></div>`; return; }
    if (!prof.onboarded) wizard(); else { syncSite(); if (prof.is_admin && location.hash === "#ustozlar") adminView(); else if (prof.is_admin && location.hash === "#bildirishnoma") pushView(); else profileView(false); }
  }
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") { session = prof = null; } });
  start();
})();
