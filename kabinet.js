/* So‘fi Ollohyor — O‘qituvchi kabineti.
   Tasdiqlangan o‘qituvchi (yoki admin) sinf ochadi, o‘quvchilar 6 belgili kod bilan qo‘shiladi.
   Sinf ichida: o‘quvchilarga yulduz berish, vazifa berish va kim bajarganini ko‘rish.
   Ma'lumotlar Supabase'da: classes, class_members, assignments, assignment_done (RLS bilan himoyalangan),
   o‘quvchilar ro‘yxati va yulduz berish — class_roster() va cab_give_stars() funksiyalari orqali. */
(() => {
  "use strict";
  const app = document.getElementById("kbApp"); if (!app) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sb = window.SofiWelcome && window.SofiWelcome.client();
  if (!sb) { app.innerHTML = `<div class="hs-card"><h2>⚠ Internet kerak</h2><p class="hs-sub">Kabinetga kirish uchun internetga ulaning va sahifani yangilang.</p></div>`; return; }

  const SUBJ = ["Matematika", "Ona tili", "Adabiyot", "Ingliz tili", "Rus tili", "Kimyo", "Biologiya", "Fizika", "Tarix", "Geografiya", "Informatika", "Mental arifmetika"];
  const MON = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  const date = (d) => { if (!d) return ""; const x = new Date(d); return `${x.getDate()}-${MON[x.getMonth()]}`; };
  const gradeTxt = (g) => (g === 12 ? "Abituriyent" : g ? g + "-sinf" : "");
  const joinUrl = (code) => location.origin + location.pathname.replace(/[^/]*$/, "") + "hisob.html?kod=" + code;
  const loading = () => { app.innerHTML = `<div class="hs-load">⏳ Yuklanmoqda…</div>`; };
  const fail = (e) => { app.innerHTML = `<div class="hs-card"><h2>⚠ Xatolik</h2><p class="hs-sub">${esc(e && e.message || e)}</p><button type="button" class="hs-btn" onclick="location.reload()">🔄 Qayta urinish</button></div>`; };

  let session = null, prof = null;

  // ---------- Sinflar ro'yxati ----------
  async function listView(flash) {
    loading();
    const { data, error } = await sb.from("classes").select("id, name, subject, code, created_at, class_members(count), assignments(count)").eq("teacher_id", session.user.id).order("created_at");
    if (error) return fail(error);
    const list = data || [];
    const n = (x) => (x && x[0] && x[0].count) || 0;
    app.innerHTML = `
      <section class="hs-card kb-hero">
        <span class="kb-ico">🧑‍🏫</span>
        <div><h1>O‘qituvchi kabineti</h1><p class="hs-sub">Salom, <b>${esc(prof.full_name || "ustoz")}</b>! Sinf oching, kodni o‘quvchilarga bering — ular Hisobim sahifasida kod bilan qo‘shiladi.</p></div>
      </section>
      <section class="hs-card hs-acts"><a class="hs-btn" href="bsb.html">📝 BSB va CSB (Word)</a><a class="hs-btn" href="qmat.html">🧮 Qiziqarli matematika (o‘yinlar, JPG varaqlar)</a></section>
      ${flash ? `<div class="hs-ok">${esc(flash)}</div>` : ""}
      ${list.length ? `<div class="kb-grid">${list.map((k) => `
        <button type="button" class="kb-class" data-id="${k.id}">
          <b>${esc(k.name)}</b><small>${esc(k.subject || "Fan ko‘rsatilmagan")}</small>
          <span class="kb-stats"><span>👥 ${n(k.class_members)} o‘quvchi</span><span>📝 ${n(k.assignments)} vazifa</span></span>
          <span class="kb-code">Kod: <code>${esc(k.code)}</code></span>
        </button>`).join("")}</div>` : `<section class="hs-card ta-empty"><em>🏫</em><p>Hali sinf yo‘q. Birinchi sinfingizni oching 👇</p></section>`}
      <form class="hs-card" id="kbNew">
        <h3>➕ Yangi sinf ochish</h3>
        <label class="hs-lbl" for="kbName">Sinf nomi</label>
        <input class="hs-in" id="kbName" maxlength="60" placeholder="Masalan: 7-A matematika" required>
        <label class="hs-lbl" for="kbSubj">Fan</label>
        <select class="hs-in" id="kbSubj">${SUBJ.map((s) => `<option${(prof.subjects || []).length && s.toLowerCase().startsWith(String(prof.subjects[0]).slice(0, 4)) ? " selected" : ""}>${s}</option>`).join("")}</select>
        <p class="hs-err" id="kbErr"></p>
        <button class="hs-btn" type="submit">🏫 Sinfni ochish</button>
      </form>
      <section class="hs-card hs-acts"><a class="hs-btn ghost" href="hisob.html">👤 Hisobimga qaytish</a></section>`;
    app.querySelectorAll(".kb-class").forEach((b) => (b.onclick = () => classView(Number(b.dataset.id))));
    document.getElementById("kbNew").onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById("kbName").value.trim(), btn = e.currentTarget.querySelector("button");
      if (!name) return;
      btn.disabled = true;
      const { data: k, error: er } = await sb.from("classes").insert({ teacher_id: session.user.id, name, subject: document.getElementById("kbSubj").value }).select().single();
      if (er) { document.getElementById("kbErr").textContent = "⚠ " + er.message; btn.disabled = false; return; }
      classView(k.id, "people", `✅ «${k.name}» sinfi ochildi. Kodni o‘quvchilarga yuboring: ${k.code}`);
    };
  }

  // ---------- Bitta sinf ----------
  async function classView(id, tab = "people", flash = "") {
    loading();
    const { data: k, error } = await sb.from("classes").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error);
    if (!k) return listView("Sinf topilmadi");
    const TABS = [["people", "👥", "O‘quvchilar"], ["tasks", "📝", "Vazifalar"], ["set", "⚙️", "Sozlamalar"]];
    app.innerHTML = `
      <button type="button" class="ta-back" id="kbBack">← Sinflarim</button>
      <section class="hs-card kb-head">
        <h2>${esc(k.name)}</h2><p class="hs-sub">${esc(k.subject || "")}</p>
        <div class="kb-codebox">
          <span>Qo‘shilish kodi</span><code id="kbCode">${esc(k.code)}</code>
          <div class="kb-row"><button type="button" class="kb-mini" id="kbCopy">📋 Havolani nusxalash</button><a class="kb-mini" id="kbTg" target="_blank" rel="noopener">✈️ Telegram’da yuborish</a></div>
          <small>O‘quvchi Google bilan kirib, Hisobim → «Sinfga qo‘shilish» ga shu kodni yozadi (yoki havolani ochadi).</small>
        </div>
        ${flash ? `<div class="hs-ok">${esc(flash)}</div>` : ""}
        <div class="ta-tabs">${TABS.map(([t, i, l]) => `<button type="button" class="${t === tab ? "on" : ""}" data-tab="${t}"><i>${i}</i>${l}</button>`).join("")}</div>
      </section>
      <div id="kbBody"><div class="hs-load">⏳ Yuklanmoqda…</div></div>`;
    const link = joinUrl(k.code);
    document.getElementById("kbTg").href = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(`«${k.name}» sinfiga qo‘shiling! Kod: ${k.code}`);
    document.getElementById("kbCopy").onclick = async (e) => { try { await navigator.clipboard.writeText(link); e.target.textContent = "✅ Nusxalandi"; } catch (er) { prompt("Havola:", link); } };
    document.getElementById("kbBack").onclick = () => listView();
    app.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => classView(id, b.dataset.tab)));
    const body = document.getElementById("kbBody");
    if (tab === "people") people(k, body);
    else if (tab === "tasks") tasks(k, body);
    else settings(k, body);
  }

  // O'quvchilar va yulduz berish
  async function people(k, body) {
    const { data, error } = await sb.rpc("class_roster", { p_class: k.id });
    if (error) { body.innerHTML = `<p class="hs-err">⚠ ${esc(error.message)}</p>`; return; }
    const list = data || [];
    if (!list.length) { body.innerHTML = `<section class="hs-card ta-empty"><em>👋</em><p>Hali hech kim qo‘shilmagan. Yuqoridagi kodni o‘quvchilarga yuboring.</p></section>`; return; }
    const picked = new Set();
    let amount = 1, reason = "Uy vazifasi";
    const REASONS = ["Uy vazifasi", "Darsda faollik", "Test natijasi", "Olimpiada", "Namunali xulq", "Jarima"];
    body.innerHTML = `
      <section class="hs-card">
        <h3>⭐ Yulduz berish</h3>
        <p class="hs-sub">O‘quvchilarni belgilang, so‘ng yulduz sonini va sababini tanlang.</p>
        <div class="kb-row"><button type="button" class="kb-mini" id="kbAll">Hammasini belgilash</button><button type="button" class="kb-mini" id="kbNone">Tozalash</button><span class="hs-sub" id="kbCnt"></span></div>
        <div class="kb-people">${list.map((s) => `
          <label class="kb-p"><input type="checkbox" value="${s.student_id}">
            <span class="ta-av sm">${s.avatar_url ? `<img src="${esc(s.avatar_url)}" alt="" referrerpolicy="no-referrer">` : esc((s.full_name || "?")[0])}</span>
            <span class="kb-pn"><b>${esc(s.full_name || s.site_name)}</b><small>${[gradeTxt(s.grade), `✅ ${s.done} vazifa`, `qo‘shildi ${date(s.joined_at)}`].filter(Boolean).join(" · ")}</small></span>
            <em class="kb-st">⭐ ${s.stars}</em>
            <button type="button" class="kb-x" data-rm="${s.student_id}" title="Sinfdan chiqarish" aria-label="Sinfdan chiqarish">✕</button>
          </label>`).join("")}</div>
        <label class="hs-lbl">Nechta yulduz?</label>
        <div class="kb-chips" id="kbAmt">${[1, 2, 3, 5, 10, -1, -2].map((v) => `<button type="button" data-v="${v}" class="${v === amount ? "on" : ""}${v < 0 ? " neg" : ""}">${v > 0 ? "+" : ""}${v} ⭐</button>`).join("")}</div>
        <label class="hs-lbl">Sabab</label>
        <div class="kb-chips" id="kbWhy">${REASONS.map((r) => `<button type="button" class="${r === reason ? "on" : ""}">${r}</button>`).join("")}</div>
        <input class="hs-in" id="kbWhyTxt" maxlength="100" placeholder="Yoki o‘z izohingiz (ixtiyoriy)" style="margin-top:8px">
        <p class="hs-err" id="kbGErr"></p>
        <button type="button" class="hs-btn" id="kbGive" disabled>⭐ Yulduz berish</button>
      </section>`;
    const boxes = [...body.querySelectorAll(".kb-p input")];
    const upd = () => { document.getElementById("kbCnt").textContent = picked.size ? `${picked.size} ta belgilandi` : ""; document.getElementById("kbGive").disabled = !picked.size; };
    boxes.forEach((c) => (c.onchange = () => { c.checked ? picked.add(c.value) : picked.delete(c.value); upd(); }));
    document.getElementById("kbAll").onclick = () => { boxes.forEach((c) => { c.checked = true; picked.add(c.value); }); upd(); };
    document.getElementById("kbNone").onclick = () => { boxes.forEach((c) => (c.checked = false)); picked.clear(); upd(); };
    const chipGroup = (elId, fn) => document.getElementById(elId).querySelectorAll("button").forEach((b) => (b.onclick = () => { b.parentNode.querySelectorAll("button").forEach((x) => x.classList.remove("on")); b.classList.add("on"); fn(b); }));
    chipGroup("kbAmt", (b) => (amount = Number(b.dataset.v)));
    chipGroup("kbWhy", (b) => (reason = b.textContent));
    body.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = async (e) => {
      e.preventDefault();
      const s = list.find((x) => x.student_id === b.dataset.rm);
      if (!confirm(`${s.full_name} sinfdan chiqarilsinmi? (Berilgan yulduzlari saqlanib qoladi)`)) return;
      const { error: er } = await sb.from("class_members").delete().eq("class_id", k.id).eq("student_id", s.student_id);
      if (er) return alert(er.message);
      classView(k.id, "people", `${s.full_name} sinfdan chiqarildi`);
    }));
    document.getElementById("kbGive").onclick = async (e) => {
      const why = document.getElementById("kbWhyTxt").value.trim() || reason;
      e.target.disabled = true;
      const { data: n, error: er } = await sb.rpc("cab_give_stars", { p_class: k.id, p_students: [...picked], p_stars: amount, p_reason: why });
      if (er) { document.getElementById("kbGErr").textContent = "⚠ " + er.message; e.target.disabled = false; return; }
      classView(k.id, "people", `✅ ${n} ta o‘quvchiga ${amount > 0 ? "+" : ""}${amount} ⭐ berildi (${why})`);
    };
  }

  // Vazifalar
  async function tasks(k, body) {
    const { data, error } = await sb.from("assignments").select("id, title, body, link, due, created_at, assignment_done(count)").eq("class_id", k.id).order("created_at", { ascending: false });
    if (error) { body.innerHTML = `<p class="hs-err">⚠ ${esc(error.message)}</p>`; return; }
    const { count: members } = await sb.from("class_members").select("student_id", { count: "exact", head: true }).eq("class_id", k.id);
    const list = data || [];
    const today = new Date().toISOString().slice(0, 10);
    body.innerHTML = `
      <form class="hs-card" id="kbTask">
        <h3>📝 Yangi vazifa</h3>
        <label class="hs-lbl" for="kbT">Sarlavha</label><input class="hs-in" id="kbT" maxlength="120" required placeholder="Masalan: 45-betdagi 1–10 misollar">
        <label class="hs-lbl" for="kbB">Izoh <small>(ixtiyoriy)</small></label><textarea class="hs-in" id="kbB" maxlength="2000" rows="3"></textarea>
        <label class="hs-lbl" for="kbL">Havola <small>(ixtiyoriy: test, video yoki Amaliy dars)</small></label><input class="hs-in" id="kbL" type="url" maxlength="300" placeholder="https://…">
        <label class="hs-lbl" for="kbD">Muddat <small>(ixtiyoriy)</small></label><input class="hs-in" id="kbD" type="date" min="${today}">
        <p class="hs-err" id="kbTErr"></p>
        <button class="hs-btn" type="submit">📤 Vazifa berish</button>
      </form>
      ${list.length ? list.map((a) => {
        const d = (a.assignment_done && a.assignment_done[0] && a.assignment_done[0].count) || 0;
        const late = a.due && a.due < today;
        return `<article class="ta-card kb-task">
          <div class="kb-tt"><b>${esc(a.title)}</b><button type="button" class="kb-x" data-del="${a.id}" title="O‘chirish" aria-label="Vazifani o‘chirish">🗑</button></div>
          ${a.body ? `<p class="kb-tb">${esc(a.body)}</p>` : ""}
          ${a.link ? `<a class="kb-link" href="${esc(a.link)}" target="_blank" rel="noopener">🔗 ${esc(a.link.replace(/^https?:\/\//, "").slice(0, 50))}</a>` : ""}
          <div class="ta-meta"><span>📅 ${date(a.created_at)}</span>${a.due ? `<span class="${late ? "kb-late" : ""}">⏰ Muddat: ${date(a.due)}</span>` : ""}<span>✅ ${d} / ${members || 0} bajardi</span></div>
          <div class="kb-bar"><i style="width:${members ? Math.round((d / members) * 100) : 0}%"></i></div>
          <button type="button" class="kb-mini" data-who="${a.id}">👀 Kim bajardi?</button><div class="kb-who" hidden></div>
        </article>`;
      }).join("") : `<section class="hs-card ta-empty"><em>📭</em><p>Hali vazifa berilmagan</p></section>`}`;
    document.getElementById("kbTask").onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.currentTarget.querySelector("button[type=submit]"); btn.disabled = true;
      const link = document.getElementById("kbL").value.trim();
      const row = { class_id: k.id, title: document.getElementById("kbT").value.trim(), body: document.getElementById("kbB").value.trim() || null, link: /^https?:\/\//.test(link) ? link : null, due: document.getElementById("kbD").value || null };
      const { error: er } = await sb.from("assignments").insert(row);
      if (er) { document.getElementById("kbTErr").textContent = "⚠ " + er.message; btn.disabled = false; return; }
      classView(k.id, "tasks", "✅ Vazifa berildi — o‘quvchilar Hisobim sahifasida ko‘radi");
    };
    body.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
      if (!confirm("Vazifa o‘chirilsinmi?")) return;
      const { error: er } = await sb.from("assignments").delete().eq("id", b.dataset.del);
      if (er) return alert(er.message);
      classView(k.id, "tasks", "Vazifa o‘chirildi");
    }));
    let roster = null;
    body.querySelectorAll("[data-who]").forEach((b) => (b.onclick = async () => {
      const box = b.nextElementSibling;
      if (!box.hidden) { box.hidden = true; return; }
      box.hidden = false; box.innerHTML = "⏳";
      if (!roster) { const r = await sb.rpc("class_roster", { p_class: k.id }); roster = r.data || []; }
      const { data: dn } = await sb.from("assignment_done").select("student_id, done_at").eq("assignment_id", b.dataset.who);
      const done = new Map((dn || []).map((x) => [x.student_id, x.done_at]));
      box.innerHTML = roster.length ? roster.map((s) => `<span class="${done.has(s.student_id) ? "ok" : ""}">${done.has(s.student_id) ? "✅" : "⬜"} ${esc(s.full_name || s.site_name)}</span>`).join("") : "Sinfda o‘quvchi yo‘q";
    }));
  }

  // Sozlamalar
  function settings(k, body) {
    body.innerHTML = `
      <form class="hs-card" id="kbEdit">
        <h3>✏️ Sinf nomi</h3>
        <input class="hs-in" id="kbEN" maxlength="60" value="${esc(k.name)}" required>
        <select class="hs-in" id="kbES" style="margin-top:8px">${SUBJ.map((s) => `<option${s === k.subject ? " selected" : ""}>${s}</option>`).join("")}</select>
        <button class="hs-btn" type="submit">💾 Saqlash</button>
      </form>
      <section class="hs-card">
        <h3>🔑 Yangi kod</h3><p class="hs-sub">Eski kod ishlamay qoladi (qo‘shilgan o‘quvchilar sinfda qoladi). Kod begonalar qo‘liga tushganda foydali.</p>
        <button type="button" class="hs-btn ghost" id="kbRe">🔄 Kodni yangilash</button>
      </section>
      <section class="hs-card">
        <h3>🗑 Sinfni o‘chirish</h3><p class="hs-sub">Sinf, a’zolar va vazifalar o‘chadi. Berilgan yulduzlar o‘quvchilarda qoladi.</p>
        <button type="button" class="hs-btn ghost kb-danger" id="kbDel">🗑 Sinfni o‘chirish</button>
      </section>`;
    document.getElementById("kbEdit").onsubmit = async (e) => {
      e.preventDefault();
      const { error } = await sb.from("classes").update({ name: document.getElementById("kbEN").value.trim(), subject: document.getElementById("kbES").value }).eq("id", k.id);
      if (error) return alert(error.message);
      classView(k.id, "set", "✅ Saqlandi");
    };
    document.getElementById("kbRe").onclick = async () => {
      if (!confirm("Kod yangilansinmi?")) return;
      const { data, error } = await sb.rpc("class_new_code", { p_class: k.id });
      if (error) return alert(error.message);
      classView(k.id, "set", "✅ Yangi kod: " + data);
    };
    document.getElementById("kbDel").onclick = async () => {
      if (prompt(`O‘chirish uchun sinf nomini yozing: ${k.name}`) !== k.name) return;
      const { error } = await sb.from("classes").delete().eq("id", k.id);
      if (error) return alert(error.message);
      listView(`«${k.name}» o‘chirildi`);
    };
  }

  // ---------- Boshlanish ----------
  async function start() {
    const { data } = await sb.auth.getSession();
    session = data.session;
    if (!session) {
      app.innerHTML = `<section class="hs-card ta-empty"><em>🔐</em><h2>Kabinetga kirish</h2><p>O‘qituvchi kabineti Google orqali kirgan va admin tasdiqlagan o‘qituvchilar uchun.</p><a class="hs-btn" href="hisob.html">✨ Google bilan kirish</a></section>`;
      return;
    }
    const r = await sb.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    if (r.error) return fail(r.error);
    prof = r.data;
    const ok = prof && (prof.is_admin || (prof.role === "teacher" && prof.teacher_status === "approved"));
    if (!ok) {
      const pending = prof && prof.role === "teacher";
      app.innerHTML = `<section class="hs-card ta-empty"><em>${pending ? "⏳" : "🧑‍🏫"}</em><h2>${pending ? "Tasdiq kutilmoqda" : "Faqat o‘qituvchilar uchun"}</h2>
        <p>${pending ? (prof.teacher_status === "rejected" ? "So‘rovingiz rad etilgan. Hisobim sahifasida ma’lumotlarni to‘g‘rilang." : "Admin so‘rovingizni tasdiqlagach, kabinet ochiladi.") : "Bu sahifa o‘qituvchilar uchun. O‘quvchilar sinfga Hisobim sahifasida kod bilan qo‘shiladi."}</p>
        <a class="hs-btn" href="hisob.html">👤 Hisobimga o‘tish</a></section>`;
      return;
    }
    listView();
  }
  start().catch(fail);
})();
