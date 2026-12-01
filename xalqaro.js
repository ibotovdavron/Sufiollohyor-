/* Xalqaro baholash (TIMSS, PISA) uslubidagi mashq testlari + nazorat (proktoring):
   - test vaqtida ekran burchagida o‘quvchining yuzi (kamera) ko‘rinib turadi;
   - to‘liq ekran rejimi; boshqa oyna/ilovaga o‘tish, to‘liq ekrandan chiqish, sahifani yopish yoki kamerani o‘chirish —
     test darhol to‘xtatiladi va «g‘irromlik» deb qayd etiladi;
   - nusxa olish, qo‘yish, sichqonchaning o‘ng tugmasi, matnni belgilash va maxsus tugmalar bloklanadi. */
(() => {
  "use strict";
  const T = window.XB_TESTS || []; const app = document.getElementById("xbApp"); if (!app) return;
  const L4 = "ABCD", ACT = "sofi_xb_active_v1", HIST = "sofi_xb_hist_v1";
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bo‘sh */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* bo‘sh */ } } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const me = () => { try { const m = window.SofiAuth && window.SofiAuth.me(); if (m && m.name) return m.name; } catch (e) { /* bo‘sh */ } return LS.get("sofi_ms_name", ""); };
  const num = (s) => Number(String(s || "").replace(/\s+/g, "").replace(/−/g, "-").replace(",", "."));

  // ---------- Baholash shkalalari ----------
  // Taxminiy ball: to‘g‘ri javoblar ulushi 300–700 oralig‘idagi xalqaro shkalaga o‘tkaziladi (50 % ≈ 500)
  const scaleScore = (p) => Math.round(300 + 400 * p);
  const SCALES = {
    timss: { title: "TIMSS xalqaro mezonlari (benchmark)", levels: [[625, "Yuqori (Advanced)", "Murakkab vaziyatlarda bilimni qo‘llaydi, xulosa chiqaradi va asoslaydi"], [550, "Baland (High)", "Bilimni turli vaziyatlarda qo‘llaydi, murakkabroq masalalarni yechadi"], [475, "O‘rta (Intermediate)", "Asosiy bilimlarni oddiy vaziyatlarda qo‘llaydi"], [400, "Past (Low)", "Boshlang‘ich bilimlarga ega"], [0, "Past darajadan quyi", "Asosiy bilimlarni mustahkamlash kerak"]] },
    "pisa-m": { title: "PISA matematik savodxonlik darajalari", levels: [[669, "6-daraja", ""], [607, "5-daraja", ""], [545, "4-daraja", ""], [482, "3-daraja", ""], [420, "2-daraja", "Bazaviy daraja: hayotiy vaziyatda matematikani qo‘llay boshlaydi"], [358, "1a-daraja", ""], [295, "1b-daraja", ""], [0, "1c va undan past", ""]] },
    "pisa-r": { title: "PISA o‘qish savodxonligi darajalari", levels: [[698, "6-daraja", ""], [626, "5-daraja", ""], [553, "4-daraja", ""], [480, "3-daraja", ""], [407, "2-daraja", "Bazaviy daraja: matnning asosiy g‘oyasini topadi, oddiy xulosa chiqaradi"], [335, "1a-daraja", ""], [262, "1b-daraja", ""], [0, "1c va undan past", ""]] },
    "pisa-s": { title: "PISA tabiiy-ilmiy savodxonlik darajalari", levels: [[708, "6-daraja", ""], [633, "5-daraja", ""], [559, "4-daraja", ""], [484, "3-daraja", ""], [410, "2-daraja", "Bazaviy daraja: tanish hodisalarni ilmiy tushuntiradi"], [335, "1a-daraja", ""], [261, "1b-daraja", ""], [0, "1b dan past", ""]] },
  };
  const levelOf = (sc, s) => SCALES[sc].levels.find((l) => s >= l[0]);

  // ---------- Holat ----------
  let cur = null, tick = 0, stream = null, armed = false, faceStart = "";
  // ---------- Sinf va o‘quvchi tanlash ----------
  const SEL = "sofi_xb_sel_v1"; let sel = LS.get(SEL, {});
  const STU = ((window.CENTER_DATA && window.CENTER_DATA.students) || []).filter((x) => x && x.name && x.group);
  const gradeOf = (g) => parseInt(g, 10) || 0;
  const GROUPS = [...new Set(STU.map((x) => x.group))].sort((a, b) => gradeOf(a) - gradeOf(b) || a.localeCompare(b));
  const ORG = () => (location.hash.match(/timss|pisa|talis/i) || [""])[0].toUpperCase();
  const testsFor = () => T; // barcha testlar har qanday sinf uchun ochiq

  // ======================== BOSH SAHIFA ========================
  function home(msg) {
    stopAll();
    const hist = LS.get(HIST, []);
    app.innerHTML = `
      <section class="xb-head">
        <h1>Xalqaro baholash tadqiqotlari</h1>
        <p>TIMSS va PISA uslubidagi mashq testlari. Natija xalqaro shkalada (taxminan 300–700 ball) va daraja bilan chiqadi.</p>
        <div class="xb-logos">
          <div><img src="assets/xb-timss.svg?v=1" alt="TIMSS"><b>TIMSS</b><small>IEA · barcha sinflar</small></div>
          <div><img src="assets/xb-pisa.svg?v=1" alt="PISA"><b>PISA</b><small>OECD · barcha sinflar</small></div>
          <div><img src="assets/xb-talis.svg?v=1" alt="TALIS"><b>TALIS</b><small>OECD · o‘qituvchilar</small></div>
        </div>
      </section>
      <section class="xb-rules">
        <b>🛡 Test nazorat ostida o‘tadi</b>
        <ul>
          <li>📷 Kamera yoqiladi, yuzingiz ekran burchagida ko‘rinib turadi.</li>
          <li>⛔ Boshqa oynaga o‘tsangiz, to‘liq ekrandan chiqsangiz, sahifani yopsangiz yoki kamerani o‘chirsangiz, test to‘xtaydi va <b>g‘irromlik</b> deb yoziladi.</li>
          <li>🚫 Nusxa olish, qo‘yish va o‘ng tugma ishlamaydi.</li>
        </ul>
        <small class="muted">Sayt ikkinchi telefonni to‘sa olmaydi, shuning uchun kamera tasviri ustoz nazorati uchun ko‘rinib turadi.</small>
      </section>
      ${msg || ""}
      <section class="xb-pick" id="xbPick">
        ${ORG() && ORG() !== "TALIS" ? `<div class="xb-org-sel"><img src="assets/xb-${ORG().toLowerCase()}.svg?v=1" alt=""><b>${ORG()}</b> testlari <a href="#sinf">barcha testlar</a></div>` : ""}<h2><span class="xb-step">1</span> Sinfingizni tanlang</h2>
        <div class="xb-cls">${[...GROUPS, "Boshqa"].map((g) => `<button type="button" data-g="${esc(g)}" class="${sel.grp === g ? "on" : ""}">${esc(g)}</button>`).join("")}</div>
        ${sel.grp ? `<h2><span class="xb-step">2</span> Ism familiyangiz</h2>
          ${STU.some((x) => x.group === sel.grp) ? `<select id="xbWho"><option value="">— ro‘yxatdan tanlang —</option>${STU.filter((x) => x.group === sel.grp).map((x) => `<option ${sel.who === x.name ? "selected" : ""}>${esc(x.name)}</option>`).join("")}<option value="__">Ro‘yxatda yo‘qman — o‘zim yozaman</option></select>` : ""}
          <input id="xbWhoTx" placeholder="Ism familiya" value="${esc(sel.who && !STU.some((x) => x.group === sel.grp && x.name === sel.who) ? sel.who : "")}" style="${STU.some((x) => x.group === sel.grp) && !(sel.who && !STU.some((x) => x.group === sel.grp && x.name === sel.who)) ? "display:none" : ""}">
          <h2><span class="xb-step">3</span> Testni tanlang <small>${esc(sel.grp)} uchun</small></h2>
          ${["TIMSS", "PISA"].filter((o) => !ORG() || ORG() === "TALIS" || o === ORG()).map((org) => { const ts = testsFor(sel.grp).filter((t) => t.org === org); return ts.length ? `<div class="xb-org-h"><img src="assets/xb-${org.toLowerCase()}.svg?v=1" alt=""><b>${org}</b><small>${org === "TIMSS" ? "Matematika va tabiiy fanlar · IEA" : "Savodxonlik · OECD"}</small></div><div class="xb-grid ${org.toLowerCase()}">${ts.map((t) => `<button type="button" class="xb-card" data-t="${t.id}"><b><span class="xb-emo">${t.icon}</span> ${esc(t.name.replace(/^\w+ · /, ""))}</b><small>${esc(t.desc)}</small><span class="xb-meta"><i>📝 ${t.items.length} ta topshiriq</i><i>⏱ ${t.min} daqiqa</i></span><span class="xb-go">Testni boshlash →</span></button>`).join("")}</div>` : ""; }).join("")}` : `<p class="muted">Sinf tanlangach, barcha TIMSS va PISA testlari chiqadi — har qanday sinf istalgan testni ishlashi mumkin.</p>`}
      </section>
      <section class="xb-group talis"><div class="xb-talis"><img src="assets/xb-talis.svg?v=1" alt="TALIS"><div><b>TALIS — o‘qituvchilar tadqiqoti</b><small>TALIS o‘quvchilar uchun test emas. U o‘qituvchilar va maktab rahbarlari o‘rtasida o‘tkaziladigan so‘rovnoma bo‘lib, o‘qitish sharoiti, kasbiy rivojlanish va maktab muhitini o‘rganadi. Unda ball yoki to‘g‘ri javob yo‘q.</small></div></div></section>
      <section class="xb-scales"><h2>📏 Baholash shkalalari</h2>${Object.values(SCALES).map((s) => { const lv = s.levels.filter((l) => l[0]).slice().reverse(); return `<div class="xb-sc"><b>${s.title}</b><div class="xb-steps">${lv.map((l, i) => `<span style="--k:${i / Math.max(1, lv.length - 1)}"><i>${l[0]}+</i>${l[1].replace(" (", "<br><small>(").replace(")", ")</small>")}</span>`).join("")}</div></div>`; }).join("")}
        <p class="muted">Rasmiy tadqiqotlarda ball murakkab statistik model asosida hisoblanadi, o‘rtacha qiymat 500 atrofida. Bu yerdagi ball mashq uchun taxminiy hisob.</p></section>
      ${hist.length ? `<section class="ms-hist xb-hist"><h2>🕘 Oldingi natijalar</h2>${hist.slice(0, 10).map((h) => `<div><b>${esc(h.name)}</b><span>${h.date}${h.who ? " · " + esc(h.who) : ""}${h.grp ? " · " + esc(h.grp) : ""}</span>${h.cheat ? `<em class="xb-bad">⛔ G‘irromlik</em><strong>${esc(h.reason)}</strong>` : `<em>${esc(h.level)}</em><strong>${h.score} ball</strong>`}</div>`).join("")}</section>` : ""}`;
    app.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { sel = { grp: b.dataset.g, who: sel.grp === b.dataset.g ? sel.who : "" }; LS.set(SEL, sel); home(); document.getElementById("xbPick").scrollIntoView({ block: "start" }); }));
    const ws = document.getElementById("xbWho"), wt = document.getElementById("xbWhoTx");
    if (ws) ws.onchange = () => { if (ws.value === "__") { wt.style.display = ""; wt.focus(); sel.who = wt.value.trim(); } else { wt.style.display = "none"; sel.who = ws.value; } LS.set(SEL, sel); };
    if (wt) wt.oninput = () => { sel.who = wt.value.trim(); LS.set(SEL, sel); };
    app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => {
      if (!sel.who) { (ws && ws.style.display !== "none" && ws.value !== "__" ? ws : wt).focus(); if (wt && ws && ws.value !== "__") ws.classList.add("err"); else if (wt) wt.classList.add("err"); return; }
      prepare(T.find((t) => t.id === b.dataset.t));
    }));
  }

  // ======================== TAYYORGARLIK (kamera) ========================
  async function prepare(t) {
    app.innerHTML = `
      <section class="xb-prep" style="--c:${t.org === "PISA" ? "#a78bfa" : "#38bdf8"}">
        <div class="xb-prep-h"><img class="xb-plogo" src="assets/xb-${t.org.toLowerCase()}.svg?v=1" alt="${t.org}"><div><h2>${esc(t.name)}</h2><span class="xb-meta"><i>📝 ${t.items.length} ta topshiriq</i><i>⏱ ${t.min} daqiqa</i></span></div></div>
        <div class="xb-who">👤 <b>${esc(sel.who || me() || "—")}</b> · 🏫 ${esc(sel.grp || "—")}</div>
        <div class="xb-camprev"><video id="xbPrev" autoplay playsinline muted></video><span id="xbCamSt">📷 Kamera ulanmoqda…</span></div>
        <div class="ms-row"><button class="ms-btn big" id="xbGo" disabled>🚀 Testni boshlash</button><button class="ms-btn ghost" id="xbBack">← Orqaga</button></div>
        <small class="muted">«Testni boshlash» bosilgach, ekran to‘liq ochiladi. Shundan keyin boshqa oynaga o‘tmang.</small>
      </section>`;
    document.getElementById("xbBack").onclick = () => home();
    const st = document.getElementById("xbCamSt"), go = document.getElementById("xbGo");
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no");
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } }, audio: false });
      const v = document.getElementById("xbPrev"); if (!v) return stopCam(); v.srcObject = stream;
      st.textContent = "✅ Kamera ulandi — yuzingiz ko‘rinib turibdi"; go.disabled = false;
    } catch (e) {
      st.innerHTML = "⛔ Kameraga ruxsat berilmadi yoki kamera topilmadi. Test faqat kamera yoqilgan holda o‘tkaziladi. Brauzer sozlamalarida kameraga ruxsat bering va sahifani yangilang.";
      st.classList.add("xb-bad");
    }
    go.onclick = () => begin(t, sel.who || me(), sel.grp || "");
  }

  // ======================== TEST ========================
  function begin(t, who, grp) {
    const items = t.items.map((it, i) => (it.o ? { ...it, i, opts: shuffle(it.o) } : { ...it, i }));
    cur = { t, who, grp, items, ans: {}, start: Date.now(), dur: t.min * 60000 };
    LS.set(ACT, { id: t.id, name: t.name, who, grp, start: cur.start });
    document.body.classList.add("ms-on", "xb-lock");
    app.innerHTML = `
      <div class="ms-top"><span class="ms-tt">${t.icon} <b>${esc(t.name)}</b></span><span class="ms-timer" id="xbTimer">${fmt(cur.dur)}</span><span class="ms-prog" id="xbProg"></span><button class="ms-btn" id="xbEnd">✅ Yakunlash</button></div>
      <div class="xb-book">${items.map(qHTML).join("")}<div class="ms-row xb-endrow"><button class="ms-btn big" id="xbEnd2">✅ Testni yakunlash</button></div></div>
      <div class="xb-cam" id="xbCam"><video id="xbVid" autoplay playsinline muted></video><span>🔴 Nazorat</span></div>
      <div class="xb-toast" id="xbToast"></div>`;
    const v = document.getElementById("xbVid"); v.srcObject = stream;
    app.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { cur.ans[b.dataset.q] = +b.dataset.v; sync(); }));
    app.querySelectorAll("input[data-n]").forEach((inp) => (inp.oninput = () => { cur.ans[inp.dataset.n] = inp.value; sync(); }));
    const endAsk = () => confirmBox(`Testni yakunlaysizmi? Javob berilgan: ${answered()}/${items.length}`, finish);
    document.getElementById("xbEnd").onclick = endAsk; document.getElementById("xbEnd2").onclick = endAsk;
    setTimeout(() => (faceStart = snap()), 800);
    goFull(); arm(); sync();
    clearInterval(tick); tick = setInterval(timer, 500); timer(); window.scrollTo(0, 0);
  }
  function qHTML(it, k) {
    let h = it.ctx ? `<div class="ms-ctx xb-ctx">${it.ctx}</div>` : "";
    h += `<article class="ms-q"><div class="ms-qn">${k + 1}.</div><div class="ms-qb"><div class="ms-qt">${it.q}</div>`;
    h += it.opts ? `<div class="ms-opts">${it.opts.map((o, j) => `<button type="button" data-q="${it.i}" data-v="${j}"><b>${L4[j]})</b> ${o}</button>`).join("")}</div>`
      : `<div class="ms-part"><label>Javob: <input data-n="${it.i}" inputmode="decimal" autocomplete="off" placeholder="son"> ${it.u || ""}</label></div>`;
    return h + `</div></article>`;
  }
  const answered = () => Object.values(cur.ans).filter((v) => v !== "" && v != null).length;
  function sync() {
    app.querySelectorAll("[data-q]").forEach((b) => b.classList.toggle("on", cur.ans[b.dataset.q] === +b.dataset.v));
    const p = document.getElementById("xbProg"); if (p) p.textContent = `Javob: ${answered()}/${cur.items.length}`;
  }
  function timer() {
    if (!cur) return clearInterval(tick);
    const left = cur.start + cur.dur - Date.now(), el = document.getElementById("xbTimer"); if (!el) return;
    el.textContent = fmt(left); el.classList.toggle("warn", left < 5 * 60000); el.classList.toggle("crit", left < 60000);
    if (left <= 0) finish();
  }

  // ======================== NAZORAT (proktoring) ========================
  function goFull() { const d = document.documentElement; try { const r = (d.requestFullscreen || d.webkitRequestFullscreen || (() => null)).call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* bo‘sh */ } }
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const fsSupported = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  let wasFull = false;
  const onVis = () => { if (document.hidden) cheat("Boshqa oyna, ilova yoki brauzer varag‘iga o‘tildi"); };
  const onBlur = () => cheat("Test oynasidan chiqildi (boshqa dastur yoki oynaga o‘tildi)");
  const onFs = () => { if (isFull()) { wasFull = true; return; } if (wasFull) cheat("To‘liq ekran rejimidan chiqildi"); };
  const onHide = () => { /* sahifa yopilmoqda: ACT belgisi qoladi — qaytib kirilganda g‘irromlik deb qayd etiladi */ };
  const onUnload = (e) => { e.preventDefault(); e.returnValue = ""; return ""; };
  const block = (e) => { e.preventDefault(); toast("⛔ Test vaqtida bu amal taqiqlangan"); };
  const onKey = (e) => {
    const k = (e.key || "").toLowerCase();
    if (e.key === "F12" || e.key === "PrintScreen" || ((e.ctrlKey || e.metaKey) && ["c", "v", "x", "a", "p", "s", "u", "f"].includes(k)) || ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(k))) block(e);
  };
  function arm() {
    armed = false; wasFull = false;
    setTimeout(() => { if (!cur) return; armed = true; wasFull = isFull() || wasFull; if (fsSupported() && !isFull()) toast("⚠ To‘liq ekran yoqilmadi — boshqa oynaga o‘tmang!"); }, 1500);
    document.addEventListener("visibilitychange", onVis); window.addEventListener("blur", onBlur);
    document.addEventListener("fullscreenchange", onFs); document.addEventListener("webkitfullscreenchange", onFs);
    window.addEventListener("pagehide", onHide); window.addEventListener("beforeunload", onUnload);
    ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart", "drop"].forEach((ev) => document.addEventListener(ev, block, true));
    document.addEventListener("keydown", onKey, true);
    if (stream) stream.getVideoTracks().forEach((tr) => (tr.onended = () => cheat("Kamera o‘chirildi")));
  }
  function disarm() {
    armed = false;
    document.removeEventListener("visibilitychange", onVis); window.removeEventListener("blur", onBlur);
    document.removeEventListener("fullscreenchange", onFs); document.removeEventListener("webkitfullscreenchange", onFs);
    window.removeEventListener("pagehide", onHide); window.removeEventListener("beforeunload", onUnload);
    ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart", "drop"].forEach((ev) => document.removeEventListener(ev, block, true));
    document.removeEventListener("keydown", onKey, true);
    document.body.classList.remove("xb-lock", "ms-on");
  }
  function stopCam() { if (stream) { stream.getTracks().forEach((t) => { t.onended = null; t.stop(); }); stream = null; } }
  function stopAll() { clearInterval(tick); disarm(); stopCam(); try { if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* bo‘sh */ } }
  function snap() { try { const v = document.getElementById("xbVid"); if (!v || !v.videoWidth) return ""; const c = document.createElement("canvas"); c.width = 160; c.height = Math.round((160 * v.videoHeight) / v.videoWidth); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.7); } catch (e) { return ""; } }
  function toast(m) { const t = document.getElementById("xbToast"); if (!t) return; t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2200); }
  function confirmBox(text, ok) {
    const d = document.createElement("div"); d.className = "xb-modal"; d.innerHTML = `<div><p>${esc(text)}</p><div class="ms-row"><button class="ms-btn" data-y>Ha, yakunlash</button><button class="ms-btn ghost" data-n>Davom etish</button></div></div>`;
    document.body.appendChild(d); d.querySelector("[data-n]").onclick = () => d.remove(); d.querySelector("[data-y]").onclick = () => { d.remove(); ok(); };
  }

  // ======================== G‘IRROMLIK ========================
  function cheat(reason) {
    if (!cur || !armed) return;
    const face = snap(), c = cur; cur = null; stopAll(); LS.del(ACT);
    const used = Date.now() - c.start;
    saveHist({ name: c.t.name, who: c.who, grp: c.grp, cheat: true, reason });
    app.innerHTML = `
      <section class="xb-cheat">
        <div class="xb-cheat-ic">⛔</div>
        <h1>Test to‘xtatildi</h1>
        <h2>G‘IRROMLIK aniqlandi</h2>
        <p class="xb-reason">Sabab: <b>${esc(reason)}</b></p>
        <div class="xb-cheat-info">${face || faceStart ? `<img src="${face || faceStart}" alt="Ishtirokchi">` : ""}<div><span>Ishtirokchi: <b>${esc(c.who || "—")}</b>${c.grp ? " (" + esc(c.grp) + ")" : ""}</span><span>Test: <b>${esc(c.t.name)}</b></span><span>Ishlangan vaqt: <b>${fmt(used)}</b></span><span>Javob berilgan: <b>${Object.keys(c.ans).length}/${c.items.length}</b></span><span>Vaqt: <b>${new Date().toLocaleString("ru-RU")}</b></span></div></div>
        <p>Test qoidalariga ko‘ra natija hisobga olinmaydi. Ustozingizga murojaat qiling.</p>
        <div class="ms-row"><button class="ms-btn" id="xbHome">↺ Bosh sahifa</button></div>
      </section>`;
    document.getElementById("xbHome").onclick = () => home();
  }

  // ======================== NATIJA ========================
  function finish() {
    if (!cur) return;
    const c = cur, face = snap() || faceStart; cur = null; stopAll(); LS.del(ACT);
    let ok = 0; const rows = c.items.map((it, k) => {
      let good, yours, right;
      if (it.opts) { const v = c.ans[it.i]; good = v != null && it.opts[v] === it.o[0]; yours = v == null ? "—" : `${L4[v]}) ${it.opts[v]}`; right = `${L4[it.opts.indexOf(it.o[0])]}) ${it.o[0]}`; }
      else { const v = c.ans[it.i]; good = v != null && v !== "" && Math.abs(num(v) - it.a) < 1e-6; yours = v || "—"; right = String(it.a).replace(".", ",") + (it.u ? " " + it.u : ""); }
      if (good) ok++; return { k, it, good, yours, right };
    });
    const p = ok / c.items.length, score = scaleScore(p), lv = levelOf(c.t.scale, score), sc = SCALES[c.t.scale];
    saveHist({ name: c.t.name, who: c.who, grp: c.grp, score, level: lv[1] });
    const marks = sc.levels.filter((l) => l[0]).slice().reverse();
    app.innerHTML = `
      <section class="ms-res">
        <div class="ms-res-card xb-res">
          ${face ? `<img class="xb-face" src="${face}" alt="Ishtirokchi">` : ""}
          <small>${esc(c.t.name)}${c.who ? " · " + esc(c.who) : ""}${c.grp ? " · " + esc(c.grp) : ""}</small>
          <div class="xb-score">${score}<small> ball</small></div>
          <div class="xb-level">${esc(lv[1])}</div>
          ${lv[2] ? `<p>${esc(lv[2])}</p>` : ""}
          <div class="xb-bar"><i style="left:${((score - 300) / 400) * 100}%"></i>${marks.map((l) => `<span style="left:${((l[0] - 300) / 400) * 100}%">${l[0]}</span>`).join("")}</div>
          <div class="ms-secs"><span>To‘g‘ri javoblar: <b>${ok}/${c.items.length}</b> (${Math.round(p * 100)} %)</span><span>Sarflangan vaqt: <b>${fmt(Date.now() - c.start)}</b></span><span>Nazorat: <b>✅ qoidabuzarlik yo‘q</b></span></div>
          <p class="muted">${esc(sc.title)}. Xalqaro o‘rtacha ko‘rsatkich 500 ball atrofida. Bu taxminiy mashq natijasi, rasmiy natija emas.</p>
          <div class="ms-row"><button class="ms-btn" id="xbHome">↺ Bosh sahifa</button><button class="ms-btn ghost" onclick="window.print()">🖨 Chop etish</button></div>
        </div>
        <div class="xb-certbox" id="xbCertBox">
          <h2>🎓 Sertifikatingiz tayyor!</h2>
          <p>Sertifikatga nima qo‘yilsin: <b>rasm</b> yoki <b>emoji</b>?</p>
          <div class="xb-ch">
            ${face ? `<button type="button" data-ph="face"><img src="${face}" alt="">📷 Test vaqtidagi rasmim</button>` : ""}
            <label class="xb-up">🖼 Rasm yuklash<input type="file" id="xbPhoto" accept="image/*" hidden></label>
            <button type="button" data-ph="emoji">😀 Emoji tanlash</button>
          </div>
          <div class="xb-emojis" id="xbEmojis" hidden>${["🎓", "🏆", "⭐", "🚀", "🦁", "🐯", "🦅", "🦉", "🐬", "🧠", "💡", "📚", "🌟", "🌸", "⚽", "🎨", "🔬", "🌍"].map((e) => `<button type="button" data-em="${e}">${e}</button>`).join("")}</div>
          <div class="xb-certwrap" id="xbCertWrap" hidden><canvas id="xbCert" width="1600" height="1130"></canvas>
            <div class="ms-row"><button class="ms-btn big" id="xbDl">⬇ Sertifikatni yuklab olish</button></div></div>
        </div>
        <h2>Tahlil</h2>
        <div class="ms-review">${rows.map((r) => `<div class="ms-rv ${r.good ? "ok" : "bad"}"><div class="ms-rv-h"><b>${r.k + 1}.</b> ${r.good ? "✅" : "❌"} Siz: <b>${esc(r.yours)}</b> · To‘g‘ri: <b>${esc(r.right)}</b></div><div class="ms-rv-q">${r.it.q}</div></div>`).join("")}</div>
      </section>`;
    document.getElementById("xbHome").onclick = () => home();
    certSetup({ who: c.who || "Ishtirokchi", grp: c.grp, test: c.t.name, org: c.t.org, score, level: lv[1], ok, n: c.items.length, face });
    window.scrollTo(0, 0);
  }

  // ======================== SERTIFIKAT (rasm yoki emoji bilan, PNG yuklab olish) ========================
  const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  function certSetup(d) {
    const box = document.getElementById("xbCertBox"), emo = document.getElementById("xbEmojis"), wrap = document.getElementById("xbCertWrap");
    const show = (pic) => { box.querySelectorAll(".xb-ch > *, .xb-emojis button").forEach((b) => b.classList.remove("on")); wrap.hidden = false; drawCert(d, pic); };
    box.querySelectorAll("[data-ph]").forEach((b) => (b.onclick = () => {
      if (b.dataset.ph === "emoji") { emo.hidden = false; box.querySelectorAll(".xb-ch > *").forEach((x) => x.classList.toggle("on", x === b)); return; }
      emo.hidden = true; show({ img: d.face, mirror: true }); b.classList.add("on");
    }));
    emo.querySelectorAll("[data-em]").forEach((b) => (b.onclick = () => { show({ emoji: b.dataset.em }); b.classList.add("on"); box.querySelector('[data-ph="emoji"]').classList.add("on"); }));
    document.getElementById("xbPhoto").onchange = (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { emo.hidden = true; show({ img: r.result }); box.querySelector(".xb-up").classList.add("on"); }; r.readAsDataURL(f);
    };
    document.getElementById("xbDl").onclick = () => {
      const cv = document.getElementById("xbCert"), fn = `sertifikat-${(d.who || "ishtirokchi").replace(/[^\p{L}\p{N}]+/gu, "-")}.png`;
      const go = (url) => { const a = document.createElement("a"); a.href = url; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); };
      if (cv.toBlob) cv.toBlob((b) => { const u = URL.createObjectURL(b); go(u); setTimeout(() => URL.revokeObjectURL(u), 4000); }, "image/png"); else go(cv.toDataURL("image/png"));
    };
  }
  async function drawCert(d, pic) {
    const cv = document.getElementById("xbCert"), x = cv.getContext("2d"), W = cv.width, H = cv.height;
    const navy = "#0f2a5c", gold = "#b8901f", col = d.org === "PISA" ? "#6d28d9" : "#0369a1";
    const [logo, cen, ph] = await Promise.all([loadImg(`assets/xb-${d.org.toLowerCase()}.svg?v=1`), loadImg("assets/markaz-logo.png"), pic.img ? loadImg(pic.img) : null]);
    // fon va ramka
    const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#fffdf6"); bg.addColorStop(1, "#f6efdc"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.strokeStyle = gold; x.lineWidth = 16; x.strokeRect(28, 28, W - 56, H - 56);
    x.strokeStyle = navy; x.lineWidth = 3; x.strokeRect(54, 54, W - 108, H - 108);
    x.fillStyle = gold; [[54, 54], [W - 54, 54], [54, H - 54], [W - 54, H - 54]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a, b - 22); x.lineTo(a + 22, b); x.lineTo(a, b + 22); x.lineTo(a - 22, b); x.closePath(); x.fill(); });
    // suv belgisi: markaz logosi va nomi
    x.save(); x.beginPath(); x.rect(60, 70, W - 120, H - 130); x.clip();
    if (cen) { x.globalAlpha = 0.07; const ls = 560; x.drawImage(cen, W / 2 - ls / 2, H / 2 - ls / 2 + 40, ls, ls); }
    x.globalAlpha = 0.045; x.fillStyle = navy; x.font = "900 30px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.translate(W / 2, H / 2); x.rotate(-Math.PI / 7);
    for (let r = -6; r <= 6; r++) for (let c = -3; c <= 3; c++) x.fillText("SO‘FI OLLOHYOR O‘QUV MARKAZI", c * 700 + (r % 2 ? 350 : 0), r * 150);
    x.restore();
    x.fillStyle = col; x.fillRect(54, 54, W - 108, 10);
    if (logo) x.drawImage(logo, W / 2 - 75, 90, 150, 150);
    const T = (t, px, y, o = {}) => { x.font = `${o.w || "700"} ${px}px ${o.f || "Georgia, 'Times New Roman', serif"}`; x.fillStyle = o.c || navy; x.textAlign = o.a || "center"; x.fillText(t, o.x == null ? W / 2 : o.x, y); };
    T("SERTIFIKAT", 104, 345, { c: navy, w: "900" });
    x.save(); x.font = "700 24px Arial, sans-serif"; x.fillStyle = gold; x.textAlign = "center"; x.fillText(`XALQARO BAHOLASH · ${d.org} USLUBIDAGI MASHQ TESTI`.split("").join("\u200a"), W / 2, 392); x.restore();
    // rasm / emoji
    const cx = 330, cy = 640, R = 165;
    x.save(); x.beginPath(); x.arc(cx, cy, R + 12, 0, Math.PI * 2); x.fillStyle = gold; x.fill(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fillStyle = "#fff"; x.fill(); x.clip();
    if (ph) { const s = Math.max((2 * R) / ph.width, (2 * R) / ph.height), w = ph.width * s, h = ph.height * s; if (pic.mirror) { x.translate(cx, 0); x.scale(-1, 1); x.translate(-cx, 0); } x.drawImage(ph, cx - w / 2, cy - h / 2, w, h); }
    else { x.font = `${R * 1.25}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(pic.emoji || "🎓", cx, cy + 8); }
    x.restore();
    // matn
    const L = 560, wrapT = (t, px, y, max, o = {}) => { x.font = `${o.w || "400"} ${px}px ${o.f || "Georgia, serif"}`; const ws = t.split(" "); let line = "", yy = y; ws.forEach((w) => { const tt = line ? line + " " + w : w; if (x.measureText(tt).width > max && line) { T(line, px, yy, { ...o, a: "left", x: L }); line = w; yy += px * 1.35; } else line = tt; }); if (line) T(line, px, yy, { ...o, a: "left", x: L }); return yy; };
    T("Ushbu sertifikat", 32, 500, { a: "left", x: L, w: "400", c: "#475569" });
    let fs = 70; x.font = `900 ${fs}px Georgia, serif`; while (x.measureText(d.who).width > W - L - 120 && fs > 36) { fs -= 4; x.font = `900 ${fs}px Georgia, serif`; }
    T(d.who, fs, 580, { a: "left", x: L, w: "900", c: navy });
    x.fillStyle = gold; x.fillRect(L, 604, Math.min(W - L - 120, x.measureText(d.who).width + 20), 4);
    let y = wrapT(`${d.grp ? d.grp + " o‘quvchisiga " : ""}«${d.test}» testini topshirib, ${d.ok}/${d.n} ta topshiriqni to‘g‘ri bajargani uchun berildi.`, 30, 665, W - L - 120, { c: "#1f2937" });
    T(`${d.score} ball`, 64, y + 95, { a: "left", x: L, w: "900", c: col });
    x.font = "900 64px Georgia, serif"; const sw = x.measureText(`${d.score} ball`).width;
    x.font = "700 30px Arial, sans-serif"; const lw = x.measureText(d.level).width + 40; const lx = L + sw + 30, ly = y + 48;
    x.fillStyle = gold; x.beginPath(); x.roundRect ? x.roundRect(lx, ly, lw, 56, 28) : x.rect(lx, ly, lw, 56); x.fill();
    T(d.level, 30, ly + 39, { a: "left", x: lx + 20, f: "Arial, sans-serif", c: "#fff" });
    // pastki qism
    const by = H - 205; x.strokeStyle = "#cbd5e1"; x.lineWidth = 2; x.beginPath(); x.moveTo(120, by - 30); x.lineTo(W - 120, by - 30); x.stroke();
    T("Sana", 22, by + 10, { a: "left", x: 130, f: "Arial, sans-serif", c: "#64748b", w: "400" }); T(new Date().toLocaleDateString("ru-RU"), 32, by + 52, { a: "left", x: 130, c: navy });
    if (cen) x.drawImage(cen, W / 2 - 34, by - 14, 68, 68);
    T("So‘fi Ollohyor o‘quv markazi", 26, by + 84, { c: navy, w: "700" });
    const no = "№ XB-" + String(Math.abs([...(d.who + d.test + d.score)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7)) % 1000000).padStart(6, "0");
    T("Sertifikat raqami", 22, by + 10, { a: "right", x: W - 130, f: "Arial, sans-serif", c: "#64748b", w: "400" }); T(no, 32, by + 52, { a: "right", x: W - 130, c: navy });
    T(`Mashq testi natijasi · ${d.org} tashkilotining rasmiy sertifikati emas`, 19, H - 78, { f: "Arial, sans-serif", c: "#94a3b8", w: "400" });
    document.getElementById("xbCertWrap").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function saveHist(h) { const a = LS.get(HIST, []); a.unshift({ ...h, date: new Date().toLocaleString("uz", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) }); LS.set(HIST, a.slice(0, 40)); }

  // Sahifa test vaqtida yopilgan/yangilangan bo‘lsa — g‘irromlik deb qayd etiladi
  const act = LS.get(ACT, null);
  if (act) {
    LS.del(ACT); saveHist({ name: act.name, who: act.who, grp: act.grp, cheat: true, reason: "Test vaqtida sahifa yopildi yoki yangilandi" });
    home(`<section class="xb-cheat small"><div class="xb-cheat-ic">⛔</div><h2>Oldingi test to‘xtatilgan — g‘irromlik</h2><p>«${esc(act.name)}» testi vaqtida sahifa yopildi yoki yangilandi. Natija hisobga olinmadi.</p></section>`);
  } else home();
  const jump = () => { const o = ORG(); const el = o === "TALIS" ? document.querySelector(".xb-talis") : (o || /sinf/.test(location.hash)) ? document.getElementById("xbPick") : null; if (el) el.scrollIntoView({ block: "start" }); };
  jump(); window.addEventListener("hashchange", () => { if (!cur) { home(); jump(); } });
})();
