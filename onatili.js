/* Milliy sertifikat · Ona tili va adabiyot — imtihon simulyatori.
   Ko‘rsatma → imtihon (180 daqiqa: 44 test/yozma topshiriq + esse) → esse bahosi → natija (test bali + esse) / 2. */
(() => {
  "use strict";
  const G = window.ONA_GEN; if (!G) return;
  const app = document.getElementById("msApp");
  const DUR = 180 * 60 * 1000, KEY = "sofi_ona_exam_v1", HIST = "sofi_ona_hist_v1", L4 = "ABCD", AB = "ab";
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bo‘sh */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* bo‘sh */ } } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const GRADES = [[70, "A+"], [65, "A"], [60, "B+"], [55, "B"], [50, "C+"], [46, "C"]];
  const grade = (b) => (GRADES.find((g) => b >= g[0]) || [0, "—"])[1];
  const pct = (b) => Math.min(100, Math.round((b / 65) * 10000) / 100);
  const fmtN = (v) => String(v).replace(".", ",");
  const r2 = (v) => Math.round(v * 100) / 100;
  const words = (t) => (String(t || "").trim().match(/\S+/g) || []).length;
  const me = () => { try { const m = window.SofiAuth && window.SofiAuth.me(); if (m && m.name) return m.name; } catch (e) { /* bo‘sh */ } return LS.get("sofi_ms_name", ""); };
  const SECS = { 1: "1. Tilshunoslik nazariyasi (1–12)", 2: "2. Adabiyot nazariyasi va tarixi (13–17)", 3: "3. O‘qish savodxonligi (18–32)", 4: "4. Lingvistik va badiiy tahlil (33–44) — javobni yozing" };
  const RUBRIC = [
    ["Mavzuning yoritilishi", "Fikr mavzuga to‘liq mos, asosiy g‘oya aniq ifodalangan"],
    ["Tuzilish", "Kirish, asosiy qism va xulosa bor; xatboshilar mantiqiy bog‘langan"],
    ["Dalil va misollar", "Fikr hayotiy, adabiy yoki tarixiy misollar bilan asoslangan"],
    ["Imlo va tinish belgilari", "Imloviy va punktuatsion xatolar yo‘q yoki juda kam"],
    ["Uslub va so‘z boyligi", "Nutq ravon, takrorlar kam, so‘zlar o‘rinli tanlangan"],
  ];
  const LEVELS = [[15, "To‘liq"], [10, "Qisman"], [5, "Kam"], [0, "Yo‘q"]];
  let ex = null, tick = 0;
  const fmt = (ms) => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}`; };

  // =============================== KO‘RSATMA ===============================
  function home() {
    clearInterval(tick); document.body.classList.remove("ms-on");
    const saved = LS.get(KEY, null), hist = LS.get(HIST, []);
    app.innerHTML = `
      <section class="ms-hero">
        <img class="ms-emb" src="assets/ms-emblem.svg?v=3" alt="Milliy sertifikat emblemasi">
        <div class="ms-badge">📝 ONA TILI VA ADABIYOT MILLIY SERTIFIKAT</div>
        <h1>Imtihon simulyatori</h1>
        <p>Haqiqiy milliy sertifikat tartibida: 45 ta topshiriq (44 ta test va yozma topshiriq hamda esse), 180 daqiqa, javoblar varaqasi va daraja. Har bir variant raqami bilan yangi savollar to‘plami chiqadi.</p>
      </section>
      <section class="ms-rules">
        <h2>Imtihon tartibi</h2>
        <table class="ms-tab">
          <tr><th>Imtihon davomiyligi</th><td><b>180 daqiqa</b> (3 soat) — test va esse uchun umumiy vaqt</td></tr>
          <tr><th>Topshiriqlar soni</th><td><b>45 ta</b></td></tr>
          <tr><th>1–12-topshiriqlar</th><td>Tilshunoslik nazariyasi — yopiq test (A, B, C, D)</td></tr>
          <tr><th>13–17-topshiriqlar</th><td>Adabiyot nazariyasi va tarixi — yopiq test</td></tr>
          <tr><th>18–32-topshiriqlar</th><td>O‘qish savodxonligi — 3 ta matn bo‘yicha yopiq test</td></tr>
          <tr><th>33–44-topshiriqlar</th><td>Lingvistik va badiiy tahlil — <b>javobni yozasiz</b> (40–44 da a) va b) qismlar)</td></tr>
          <tr><th>45-topshiriq</th><td>Yozish savodxonligi — <b>esse</b> (kirish, asosiy qism, xulosa; reja va epigraf yozilmaydi)</td></tr>
          <tr><th>Ball hisoblash</th><td>Test bali (49 ta javob, 0–100) va esse bali qo‘shilib, <b>2 ga bo‘linadi</b>: <i>ball = (test bali + esse) ÷ 2</i></td></tr>
          <tr><th>Darajalar</th><td><table class="ms-gtab"><tr><td><b>A+</b></td><td>70 va undan yuqori</td></tr><tr><td><b>A</b></td><td>65 – 69,9</td></tr><tr><td><b>B+</b></td><td>60 – 64,9</td></tr><tr><td><b>B</b></td><td>55 – 59,9</td></tr><tr><td><b>C+</b></td><td>50 – 54,9</td></tr><tr><td><b>C</b></td><td>46 – 49,9</td></tr><tr><td>—</td><td>46 dan kam bo‘lsa, sertifikat berilmaydi</td></tr></table></td></tr>
        </table>
        <ul class="ms-list">
          <li>Yopiq testlarda bitta harfni belgilang. Yozma topshiriqlarda javobni <b>imloviy jihatdan to‘g‘ri</b> yozing: xato yozilgan javob hisobga olinmaydi.</li>
          <li>Essening tavsiya etiladigan hajmi kamida 150 so‘z. U mavzuga mos, mantiqiy va savodli bo‘lishi kerak.</li>
          <li>Vaqt tugaganda imtihon avtomatik yakunlanadi. Sahifani yangilasangiz ham vaqt va javoblar saqlanib qoladi.</li>
          <li class="muted">Eslatma: rasmiy imtihonda esseni ekspertlar baholaydi. Bu yerda esse mezonlar asosida o‘zingiz yoki ustozingiz tomonidan baholanadi, test bali esa haqiqiy natijalar jadvali asosida taxminan hisoblanadi.</li>
        </ul>
      </section>
      <section class="ms-start">
        ${saved && !saved.done ? `<div class="ms-cont"><b>⏳ Tugallanmagan imtihon: ${saved.seed}-variant</b><span>Qolgan vaqt: ${fmt(Math.max(0, saved.start + DUR - Date.now()))}</span><button class="ms-btn" id="msCont">▶ Davom ettirish</button></div>` : ""}
        <label class="ms-lbl">Variant raqami <input id="msSeed" type="number" min="1" max="99999" value="${Math.floor(Math.random() * 900) + 100}"></label>
        <div class="ms-row"><button class="ms-btn big" id="msGo">🚀 Imtihonni boshlash</button><button class="ms-btn ghost" id="msRnd">🎲 Tasodifiy variant</button></div>
        <small class="muted">Ustoz bir xil variant raqamini aytsa, butun sinf bir xil savollarni oladi.</small>
      </section>
      ${hist.length ? `<section class="ms-hist"><h2>Oldingi natijalar</h2>${hist.slice(0, 8).map((h) => `<div><b>${h.seed}-variant</b><span>${h.date}</span><em class="g-${h.g.replace("+", "p")}">${h.g}</em><strong>${fmtN(h.ball)} ball</strong></div>`).join("")}</section>` : ""}`;
    document.getElementById("msGo").onclick = () => start(+document.getElementById("msSeed").value || 1);
    document.getElementById("msRnd").onclick = () => { document.getElementById("msSeed").value = Math.floor(Math.random() * 9000) + 100; };
    const c = document.getElementById("msCont"); if (c) c.onclick = () => resume(saved);
  }

  // =============================== IMTIHON ===============================
  function start(seed) {
    if (!confirm(`${seed}-variant. Imtihon 180 daqiqa davom etadi. Boshlaymizmi?`)) return;
    resume({ seed, start: Date.now(), ans: {}, essay: "", done: false });
  }
  const keysOf = (q) => (q.t === "open" ? q.parts.map((p, i) => q.n + (q.parts.length > 1 ? AB[i] : "")) : [String(q.n)]);
  function resume(state) {
    ex = state; ex.essay = ex.essay || ""; const V = G.variant(ex.seed); ex.qs = V.items; ex.es = V.essay;
    document.body.classList.add("ms-on"); save();
    let sec = 0;
    const book = ex.qs.map((q) => { let h = ""; if (q.sec !== sec) { sec = q.sec; h += `<h3 class="ms-sec">${SECS[sec]}</h3>`; } return h + qHTML(q); }).join("")
      + `<h3 class="ms-sec">5. Yozish savodxonligi (45)</h3><article class="ms-q" id="q45"><div class="ms-qn">45.</div><div class="ms-qb"><div class="ms-qt"><b>ESSE.</b> Berilgan mavzuda esse yozing: <b>«${esc(ex.es.topic)}»</b><br><small class="muted">Esse uch qismdan iborat bo‘lsin: kirish, asosiy qism, xulosa. Reja tuzilmaydi, epigraf qo‘yilmaydi.</small></div><textarea class="ms-essay" id="msEssay" rows="14" placeholder="Essengizni shu yerga yozing…"></textarea><div class="ms-wc" id="msWc">0 so‘z</div></div></article>`;
    app.innerHTML = `
      <div class="ms-top"><img class="ms-top-emb" src="assets/ms-emblem.svg?v=3" alt=""><span class="ms-tt">ONA TILI VA ADABIYOT · <b>${ex.seed}-variant</b></span><span class="ms-timer" id="msTimer">3:00:00</span><span class="ms-prog" id="msProg"></span><button class="ms-btn" id="msEnd">✅ Yakunlash</button></div>
      <div class="ms-exam">
        <div class="ms-book">${book}</div>
        <aside class="ms-sheet" id="msSheet"><button class="ms-sheet-tg" id="msSheetTg">📋 Javoblar varaqasi</button><div class="ms-sheet-in">${sheetHTML(ex.qs)}</div></aside>
      </div>`;
    app.querySelectorAll("[data-mc]").forEach((b) => (b.onclick = () => { ex.ans[b.dataset.mc] = +b.dataset.v; save(); sync(); }));
    app.querySelectorAll("input[data-op]").forEach((i) => (i.oninput = () => { ex.ans[i.dataset.op] = i.value; save(); sync(i); }));
    app.querySelectorAll("[data-go]").forEach((a) => (a.onclick = (e) => { e.preventDefault(); const el = document.getElementById("q" + a.dataset.go); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); }));
    const ta = document.getElementById("msEssay"); ta.value = ex.essay; ta.oninput = () => { ex.essay = ta.value; save(); sync(); };
    document.getElementById("msEnd").onclick = () => { const tot = ex.qs.reduce((s, q) => s + keysOf(q).length, 0), left = tot - filled(); const msg = (left ? `${left} ta javob bo‘sh. ` : "") + (words(ex.essay) ? "" : "Esse yozilmagan. "); if (confirm(msg ? msg + "Baribir yakunlaysizmi?" : "Imtihonni yakunlaysizmi?")) finish(); };
    document.getElementById("msSheetTg").onclick = () => document.getElementById("msSheet").classList.toggle("open");
    sync(); clearInterval(tick); tick = setInterval(timer, 500); timer();
    window.scrollTo(0, 0);
  }
  function qHTML(q) {
    let h = q.ctx ? `<div class="ms-ctx ms-text">${q.ctx}</div>` : "";
    h += `<article class="ms-q" id="q${q.n}"><div class="ms-qn">${q.n}.</div><div class="ms-qb"><div class="ms-qt">${q.ctxRef ? `<small class="muted">(${q.ctxRef})</small> ` : ""}${q.q}</div>`;
    if (q.t === "mc") h += `<div class="ms-opts">${q.opts.map((o, i) => `<button type="button" data-mc="${q.n}" data-v="${i}"><b>${L4[i]})</b> ${o}</button>`).join("")}</div>`;
    else h += q.parts.map((p, i) => { const k = keysOf(q)[i], lb = q.parts.length > 1 ? `${AB[i]}) ` : ""; return `<div class="ms-part"><span>${lb}${p.q}</span><label>Javob: ${lb}<input data-op="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="…"></label></div>`; }).join("");
    return h + `</div></article>`;
  }
  function sheetHTML(Q) {
    const mc = Q.filter((q) => q.t === "mc"), op = Q.filter((q) => q.t === "open");
    return `<div class="ms-sh-h">JAVOBLAR VARAQASI</div>
      <div class="ms-sh-grid">${mc.map((q) => `<div class="ms-sh-r"><a href="#q${q.n}" data-go="${q.n}">${q.n}</a>${L4.split("").map((L, i) => `<button type="button" data-mc="${q.n}" data-v="${i}">${L}</button>`).join("")}</div>`).join("")}</div>
      <div class="ms-sh-h">YOZMA JAVOBLAR</div>
      <div class="ms-sh-open">${op.map((q) => `<div class="ms-sh-o"><a href="#q${q.n}" data-go="${q.n}">${q.n}</a>${keysOf(q).map((k, i) => `<label>${q.parts.length > 1 ? AB[i] + ")" : ""} <input data-op="${k}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`).join("")}</div>`).join("")}
        <div class="ms-sh-o"><a href="#q45" data-go="45">45</a><span class="ms-sh-es" id="msShEs">Esse: 0 so‘z</span></div></div>`;
  }
  const filled = () => Object.values(ex.ans).filter((v) => v !== "" && v != null).length;
  function sync(src) {
    app.querySelectorAll("[data-mc]").forEach((b) => b.classList.toggle("on", ex.ans[b.dataset.mc] === +b.dataset.v));
    app.querySelectorAll("input[data-op]").forEach((i) => { if (i !== src && i.value !== (ex.ans[i.dataset.op] || "")) i.value = ex.ans[i.dataset.op] || ""; });
    const tot = ex.qs.reduce((s, q) => s + keysOf(q).length, 0), w = words(ex.essay);
    const pg = document.getElementById("msProg"); if (pg) pg.textContent = `Belgilangan: ${filled()}/${tot}`;
    const wc = document.getElementById("msWc"); if (wc) { wc.textContent = `${w} so‘z${w < 150 ? " (tavsiya: kamida 150)" : " ✓"}`; wc.classList.toggle("ok", w >= 150); }
    const se = document.getElementById("msShEs"); if (se) se.textContent = `Esse: ${w} so‘z`;
  }
  const save = () => LS.set(KEY, { seed: ex.seed, start: ex.start, ans: ex.ans, essay: ex.essay, done: false });
  function timer() {
    const left = ex.start + DUR - Date.now(), el = document.getElementById("msTimer"); if (!el) return clearInterval(tick);
    el.textContent = fmt(Math.max(0, left)); el.classList.toggle("warn", left < 15 * 60000); el.classList.toggle("crit", left < 5 * 60000);
    if (left <= 0) { clearInterval(tick); alert("Imtihon vaqti tugadi! Javoblaringiz qabul qilindi."); finish(); }
  }

  // =============================== ESSE BAHOSI ===============================
  function finish() {
    clearInterval(tick); document.body.classList.remove("ms-on");
    let raw = 0; const sec = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const rows = ex.qs.map((q) => {
      if (q.t === "mc") { const ok = ex.ans[q.n] === q.a; if (ok) { raw++; sec[q.sec]++; } return { q, ok, yours: ex.ans[q.n] == null ? "—" : L4[ex.ans[q.n]] }; }
      const parts = q.parts.map((p, i) => { const k = keysOf(q)[i], ok = G.check(ex.ans[k], p.acc); if (ok) { raw++; sec[4]++; } return { ok, yours: ex.ans[k] || "—", right: p.acc[0] }; });
      return { q, parts };
    });
    const res = { seed: ex.seed, raw, sec, test: G.TB[Math.min(49, raw)], used: Math.min(DUR, Date.now() - ex.start), essay: ex.essay, topic: ex.es.topic, rows };
    LS.del(KEY);
    if (!words(res.essay)) return result(res, 0, null);
    const w = words(res.essay);
    app.innerHTML = `
      <section class="ms-res">
        <div class="ms-res-card">
          <small>ONA TILI VA ADABIYOT · ${res.seed}-variant</small>
          <h2>✍️ Esseni baholash</h2>
          <p>Test qismi tekshirildi: <b>${raw}/49</b> to‘g‘ri, test bali <b>${fmtN(res.test)}</b>. Endi esseni mezonlar bo‘yicha baholang. Iloji bo‘lsa, buni ustozingiz bilan birga qiling.</p>
        </div>
        <div class="ms-ctx ms-text"><b>Mavzu: «${esc(res.topic)}»</b> · ${w} so‘z${w < 150 ? ` <span class="ms-warn">⚠ hajm tavsiya etilganidan kam</span>` : ""}<p style="white-space:pre-wrap">${esc(res.essay)}</p></div>
        <div class="ms-rubric">${RUBRIC.map(([t, d], i) => `<div class="ms-rb"><div><b>${t}</b><small>${d}</small></div><div class="ms-rb-l">${LEVELS.map(([v, l]) => `<button type="button" data-rb="${i}" data-v="${v}">${l}<i>${v}</i></button>`).join("")}</div></div>`).join("")}</div>
        <div class="ms-row"><span class="ms-rb-sum" id="msRbSum">Esse bali: — / 75</span><button class="ms-btn big" id="msRbGo" disabled>📊 Natijani ko‘rish</button></div>
      </section>`;
    const sc = {};
    app.querySelectorAll("[data-rb]").forEach((b) => (b.onclick = () => {
      sc[b.dataset.rb] = +b.dataset.v; app.querySelectorAll(`[data-rb="${b.dataset.rb}"]`).forEach((x) => x.classList.toggle("on", x === b));
      const n = Object.keys(sc).length, s = Object.values(sc).reduce((a, v) => a + v, 0);
      document.getElementById("msRbSum").textContent = `Esse bali: ${s} / 75${n < RUBRIC.length ? ` (${RUBRIC.length - n} ta mezon qoldi)` : ""}`;
      document.getElementById("msRbGo").disabled = n < RUBRIC.length;
    }));
    document.getElementById("msRbGo").onclick = () => result(res, Object.values(sc).reduce((a, v) => a + v, 0), sc);
    window.scrollTo(0, 0);
  }

  // =============================== NATIJA ===============================
  function result(res, esse, sc) {
    const ball = r2((res.test + esse) / 2), g = grade(ball);
    const hist = LS.get(HIST, []); hist.unshift({ seed: res.seed, ball, g, date: new Date().toLocaleString("uz", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) }); LS.set(HIST, hist.slice(0, 30));
    const name = me(), today = new Date().toLocaleDateString("ru-RU");
    const cert = ball >= 46 ? `
        <div class="ms-cert" id="msCert">
          <div class="ms-cert-wm">MASHQ</div>
          <img class="ms-cert-emb" src="assets/ms-emblem.svg?v=3" alt="">
          <div class="ms-cert-org">SO‘FI OLLOHYOR O‘QUV MARKAZI · MILLIY SERTIFIKAT SIMULYATORI</div>
          <div class="ms-cert-title">MASHQ IMTIHONI NATIJASI<br><small>(Milliy sertifikat · Ona tili va adabiyot formati bo‘yicha)</small></div>
          <table class="ms-cert-t">
            <tr><td>F.I.Sh.:</td><td><input id="msName" value="${esc(name)}" placeholder="Ism familiyangizni yozing"></td></tr>
            <tr><td>Fan:</td><td><b>Ona tili va adabiyot</b></td></tr>
            <tr><td>Variant:</td><td><b>${res.seed}</b></td></tr>
            <tr><td>Test bali / Esse:</td><td><b>${fmtN(res.test)} / ${esse}</b></td></tr>
            <tr><td>Umumiy to‘plagan bali:</td><td><b>${fmtN(ball)}</b></td></tr>
            <tr><td>Foiz ko‘rsatkichi:</td><td><b>${fmtN(pct(ball))} %</b></td></tr>
            <tr><td>Daraja:</td><td><b class="ms-cert-g">${g}</b></td></tr>
            <tr><td>Sana:</td><td><b>${today}</b></td></tr>
          </table>
          <div class="ms-cert-note">⚠ Bu mashq natijasi, rasmiy sertifikat emas. Rasmiy sertifikat faqat Bilim va malakalarni baholash agentligi imtihonida beriladi.</div>
        </div>` : `
        <div class="ms-fail"><div class="ms-fail-ic">📉</div><b>Ball sertifikatga yetmadi</b><p>Sizning natijangiz: <b>${fmtN(ball)} ball</b> (${fmtN(pct(ball))} %). Sertifikat (C daraja) uchun kamida <b>46 ball</b> kerak, yana <b>${fmtN(r2(46 - ball))} ball</b> yetmadi.</p><p class="muted">${esse ? "" : "Esse yozilmagani uchun esse bali 0 deb olindi. "}Pastdagi tahlilni ko‘rib chiqing va yangi variantda qayta urinib ko‘ring.</p></div>`;
    app.innerHTML = `
      <section class="ms-res">
        ${cert}
        <div class="ms-res-card">
          <small>ONA TILI VA ADABIYOT MILLIY SERTIFIKAT · ${res.seed}-variant</small>
          <div class="ms-grade g-${g.replace("+", "p")}">${g}</div>
          <div class="ms-ball"><b>${fmtN(ball)}</b> ball · <b class="ms-pc">${fmtN(pct(ball))} %</b></div>
          <div class="ms-scale">${[["C", 46], ["C+", 50], ["B", 55], ["B+", 60], ["A", 65], ["A+", 70]].map(([l, v]) => `<span class="${ball >= v ? "on" : ""}"><b>${l}</b>${v}</span>`).join("")}</div>
          <p>Ball = (test bali <b>${fmtN(res.test)}</b> + esse <b>${esse}</b>) ÷ 2</p>
          <div class="ms-secs"><span>Tilshunoslik: <b>${res.sec[1]}/12</b></span><span>Adabiyot: <b>${res.sec[2]}/5</b></span><span>O‘qish savodxonligi: <b>${res.sec[3]}/15</b></span><span>Yozma tahlil: <b>${res.sec[4]}/17</b></span><span>Jami: <b>${res.raw}/49</b></span><span>Sarflangan vaqt: <b>${fmt(res.used)}</b></span></div>
          ${sc ? `<div class="ms-secs">${RUBRIC.map(([t], i) => `<span>${t}: <b>${sc[i]}/15</b></span>`).join("")}</div>` : ""}
          <div class="ms-row"><button class="ms-btn" id="msHome">↺ Yangi imtihon</button><button class="ms-btn ghost" onclick="window.print()">🖨 Chop etish</button></div>
        </div>
        <h2>Tahlil</h2>
        <div class="ms-review">${res.rows.map((r) => r.q.t === "mc"
          ? `<div class="ms-rv ${r.ok ? "ok" : "bad"}"><div class="ms-rv-h"><b>${r.q.n}.</b> ${r.ok ? "✅" : "❌"} Sizning javobingiz: <b>${r.yours}</b> · To‘g‘ri: <b>${L4[r.q.a]}</b></div><div class="ms-rv-q">${r.q.q}<br><i>${L4[r.q.a]}) ${r.q.opts[r.q.a]}</i></div><div class="ms-rv-s">💡 ${r.q.sol}</div></div>`
          : `<div class="ms-rv ${r.parts.every((p) => p.ok) ? "ok" : r.parts.some((p) => p.ok) ? "half" : "bad"}"><div class="ms-rv-h"><b>${r.q.n}.</b> ${r.parts.map((p, i) => `${r.parts.length > 1 ? AB[i] + ") " : ""}${p.ok ? "✅" : "❌"} siz: <b>${esc(p.yours)}</b>, to‘g‘ri: <b>${esc(p.right)}</b>`).join(" · ")}</div><div class="ms-rv-q">${r.q.q}</div><div class="ms-rv-s">💡 ${r.q.sol}</div></div>`).join("")}</div>
      </section>`;
    document.getElementById("msHome").onclick = home;
    const nm = document.getElementById("msName"); if (nm) nm.oninput = () => LS.set("sofi_ms_name", nm.value);
    window.scrollTo(0, 0);
  }

  const saved = LS.get(KEY, null);
  if (saved && !saved.done && saved.start + DUR > Date.now() && /#davom/.test(location.hash)) resume(saved); else home();
})();
