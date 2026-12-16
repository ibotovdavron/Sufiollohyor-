/* So‘fi Ollohyor — BSB va CSB (o‘qituvchilar uchun).
   Topshiriqlar va javoblar bsb-data.bin faylida shifrlangan (AES-GCM, gzip). Shifr kaliti Supabase «teacher_keys»
   jadvalida (name = "bsb") — uni RLS orqali faqat tasdiqlangan o‘qituvchi va admin (is_teacher()) o‘qiy oladi.
   Word (.docx) fayl brauzerning o‘zida lib/docx.min.js (MIT) yordamida yaratiladi. */
(() => {
  "use strict";
  const app = document.getElementById("bsApp");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bo'sh */ } } };
  const SUBJ = [["mat", "➗", "Matematika"], ["ona", "📖", "Ona tili"], ["adab", "📚", "Adabiyot"], ["ing", "🇬🇧", "Ingliz tili"], ["rus", "🇷🇺", "Rus tili"],
    ["kim", "🧪", "Kimyo"], ["bio", "🧬", "Biologiya"], ["fiz", "⚛️", "Fizika"], ["tar", "🏛", "Tarix"], ["geo", "🌍", "Geografiya"], ["inf", "💻", "Informatika"]];
  const KIND = { BSB1: "1-BSB", BSB2: "2-BSB", BSB3: "3-BSB", CSB: "CSB" };
  const LET = ["A", "B", "C", "D"];
  let D = null;
  const st = Object.assign({ s: "mat", g: "5", q: 1, key: true }, LS.get("sofi_bsb", {}));

  const card = (ic, h, p, btn) => { app.innerHTML = `<section class="hs-card bs-gate"><em>${ic}</em><h2>${h}</h2><p class="hs-sub">${p}</p>${btn || ""}</section>`; };
  const fail = (e) => card("⚠️", "Yuklab bo‘lmadi", "Internet aloqasini tekshirib, sahifani qayta oching." + (e && e.message ? `<br><small>${esc(e.message)}</small>` : ""), `<button class="hs-btn" onclick="location.reload()">↻ Qayta urinish</button>`);

  async function start() {
    const c = window.SofiWelcome && window.SofiWelcome.client();
    if (!c) return fail();
    const { data: { session } } = await c.auth.getSession();
    if (!session) return card("🔐", "Faqat o‘qituvchilar uchun", "BSB va CSB topshiriqlari hamda javob kalitlari faqat markaz o‘qituvchilariga ochiq. Google orqali kiring — admin tasdiqlagan o‘qituvchi hisobi bilan sahifa ochiladi.", `<a class="hs-btn" href="hisob.html">✨ Google bilan kirish</a>`);
    const r = await c.from("teacher_keys").select("k").eq("name", "bsb").maybeSingle();
    if (r.error) return fail(r.error);
    if (!r.data) {
      const p = await c.from("profiles").select("role").eq("id", session.user.id).maybeSingle();
      const pending = p.data && p.data.role === "teacher";
      return card(pending ? "⏳" : "🧑‍🏫", pending ? "Tasdiq kutilmoqda" : "Faqat o‘qituvchilar uchun",
        pending ? "Admin o‘qituvchi so‘rovingizni tasdiqlagach, BSB va CSB bo‘limi ochiladi." : "Bu bo‘lim faqat markaz o‘qituvchilari uchun.", `<a class="hs-btn ghost" href="hisob.html">👤 Hisobim</a>`);
    }
    app.innerHTML = `<div class="hs-load">⏳ Yuklanmoqda…</div>`;
    const key = await crypto.subtle.importKey("raw", Uint8Array.from(atob(r.data.k), (ch) => ch.charCodeAt(0)), "AES-GCM", false, ["decrypt"]);
    const res = await fetch("bsb-data.bin?v=2");
    if (!res.ok) throw new Error("HTTP " + res.status);
    const buf = new Uint8Array(await res.arrayBuffer());
    const gz = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12) }, key, buf.slice(12));
    D = JSON.parse(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
    render();
  }

  /* ---------- yordamchilar ---------- */
  const subj = () => D.subjects[st.s];
  const grades = () => Object.keys((subj() || { grades: {} }).grades).sort((a, b) => a - b);
  const docsOf = () => ((subj() && subj().grades[st.g]) || []).filter((d) => d.q === st.q).sort((a, b) => a.kind.localeCompare(b.kind) * (a.kind === "CSB" ? 1 : 1));
  const total = (d) => d.tasks.reduce((n, t) => n + t.b, 0);
  const minutes = (d) => (d.kind === "CSB" ? (+st.g <= 4 ? 35 : 40) : (+st.g <= 4 ? 20 : 25));
  const kindLong = (d) => d.kind === "CSB" ? `${d.q}-chorak bo‘yicha summativ baholash (CSB)` : `${d.q}-chorak · ${KIND[d.kind]} — bo‘lim bo‘yicha summativ baholash`;
  function scale(T) {
    const c = (p) => Math.ceil(T * p);
    const b5 = c(.86), b4 = c(.71), b3 = c(.56);
    const rg = (a, b) => (a >= b ? String(a) : `${a}–${b}`);
    return [["5 (a’lo)", rg(b5, T)], ["4 (yaxshi)", rg(b4, b5 - 1)], ["3 (qoniqarli)", rg(b3, b4 - 1)], ["2 (qoniqarsiz)", rg(0, b3 - 1)]];
  }
  const sorted = (arr) => arr.slice().sort((a, b) => (a.kind === "CSB") - (b.kind === "CSB") || a.kind.localeCompare(b.kind));

  /* ---------- sahifa ---------- */
  function render() {
    const S = subj(), gs = grades();
    if (S && !gs.includes(st.g)) st.g = gs[0];
    LS.set("sofi_bsb", st);
    const docs = S ? sorted(docsOf()) : [];
    app.innerHTML = `
      <section class="hs-card bs-hero"><span>📝</span><div><h1>BSB va CSB</h1>
        <p class="hs-sub">Sinf, fan va chorakni tanlang — bo‘lim bo‘yicha (BSB) va chorak bo‘yicha (CSB) summativ baholash topshiriqlari baholash sxemasi bilan tayyor. Har birini <b>Word (.docx)</b> faylda yuklab oling.</p></div></section>
      <section class="hs-card bs-pick">
        <h3>1. Fan</h3>
        <div class="bs-chips">${SUBJ.map(([k, ic, n]) => { const on = D.subjects[k]; return `<button type="button" class="hs-chip${k === st.s ? " on" : ""}" data-s="${k}"${on ? "" : " disabled title=\"Tez orada qo‘shiladi\""}>${ic} ${n}${on ? "" : " <small>tez orada</small>"}</button>`; }).join("")}</div>
        <h3>2. Sinf</h3>
        <div class="bs-chips">${Array.from({ length: 11 }, (_, i) => String(i + 1)).map((g) => `<button type="button" class="hs-chip bs-num${g === st.g ? " on" : ""}" data-g="${g}"${gs.includes(g) ? "" : " disabled"}>${g}-sinf</button>`).join("")}</div>
        <h3>3. Chorak</h3>
        <div class="bs-chips">${[1, 2, 3, 4].map((q) => `<button type="button" class="hs-chip bs-num${q === st.q ? " on" : ""}" data-q="${q}">${q}-chorak</button>`).join("")}</div>
        <label class="bs-check"><input type="checkbox" id="bsKey"${st.key ? " checked" : ""}> Word faylga javob kaliti va baholash sxemasini ham qo‘shish (oxirgi sahifada)</label>
      </section>
      <section class="bs-list">
        <h3>4. ${esc(S ? S.name : "")} · ${st.g}-sinf · ${st.q}-chorak</h3>
        ${docs.map((d, i) => `
          <article class="hs-card bs-doc">
            <div class="bs-doc-h"><span class="bs-kind ${d.kind === "CSB" ? "csb" : ""}">${KIND[d.kind]}</span>
              <div><b>${esc(d.kind === "CSB" ? `${d.q}-chorak bo‘yicha summativ baholash` : d.title)}</b>
              <small>${d.tasks.length} ta topshiriq · ${total(d)} ball · ${minutes(d)} daqiqa</small></div></div>
            <div class="bs-doc-a">
              <button type="button" class="hs-btn ghost" data-view="${i}">👁 Ko‘rish</button>
              <button type="button" class="hs-btn" data-word="${i}">⬇ Word (.docx)</button>
            </div>
            <div class="bs-prev" id="bsPrev${i}" hidden></div>
          </article>`).join("")}
        ${docs.length ? `<button type="button" class="hs-btn bs-all" data-all="1">📦 Butun chorakni bitta Word faylda yuklash (${docs.length} ta hujjat)</button>` : `<p class="hs-sub">Bu chorak uchun hujjatlar hali yo‘q.</p>`}
      </section>`;
    app.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { st.s = b.dataset.s; render(); }));
    app.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { st.g = b.dataset.g; render(); }));
    app.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { st.q = +b.dataset.q; render(); }));
    document.getElementById("bsKey").onchange = (e) => { st.key = e.target.checked; LS.set("sofi_bsb", st); };
    app.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.view, box = document.getElementById("bsPrev" + i);
      box.hidden = !box.hidden; b.textContent = box.hidden ? "👁 Ko‘rish" : "🙈 Yopish";
      if (!box.hidden && !box.innerHTML) box.innerHTML = previewHTML(docs[i]);
    }));
    app.querySelectorAll("[data-word]").forEach((b) => (b.onclick = () => download([docs[+b.dataset.word]], b)));
    const all = app.querySelector("[data-all]"); if (all) all.onclick = () => download(docs, all);
  }

  function previewHTML(d) {
    return `<div class="bs-sheet">
      <p class="bs-c"><b>${esc(subj().name.toUpperCase())} · ${st.g}-SINF</b><br>${esc(kindLong(d))}</p>
      ${d.kind !== "CSB" ? `<p><b>Bo‘lim:</b> ${esc(d.title)}</p>` : ""}
      <p><b>O‘quv maqsadi:</b> ${esc(d.goals)}</p>
      <ol>${d.tasks.map((t) => `<li>${esc(t.q).replace(/\n/g, "<br>")} <i>(${t.b} ball)</i>
        ${t.t === "T" ? `<div class="bs-opts">${t.o.map((o, k) => `<span>${LET[k]}) ${esc(o)}</span>`).join("")}</div>` : ""}
        <div class="bs-ans">✔ ${t.t === "T" ? t.a + ") " + esc(t.o[LET.indexOf(t.a)]) : esc(t.a).replace(/\n/g, "<br>")}</div></li>`).join("")}</ol>
      <p><b>Jami: ${total(d)} ball</b></p></div>`;
  }

  /* ---------- Word (.docx) ---------- */
  let libP = null;
  const loadLib = () => libP || (libP = new Promise((ok, no) => { if (window.docx) return ok(); const s = document.createElement("script"); s.src = "lib/docx.min.js?v=1"; s.onload = ok; s.onerror = () => { libP = null; no(new Error("Word kutubxonasi yuklanmadi")); }; document.head.appendChild(s); }));

  function build(list) {
    const X = window.docx, { Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, TableLayoutType } = X;
    const PW = 11906 - 1134 - 850;  // yozuv kengligi (twip)
    const FONT = "Times New Roman";
    const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 24, bold: o.bold, italics: o.it, color: o.color });
    const lines = (text, o = {}) => String(text).split("\n").map((ln, i) => new TextRun({ text: ln, font: FONT, size: o.size || 24, bold: o.bold, italics: o.it, break: i ? 1 : 0 }));
    const P = (children, o = {}) => new Paragraph({ children, alignment: o.center ? AlignmentType.CENTER : o.right ? AlignmentType.RIGHT : undefined, spacing: { after: o.after ?? 100, before: o.before || 0, line: 276 }, pageBreakBefore: o.pb, keepNext: o.keep, indent: o.indent ? { left: o.indent } : undefined });
    const cell = (text, o = {}) => new TableCell({
      children: [new Paragraph({ children: lines(text, { bold: o.bold, size: 22 }), alignment: o.center ? AlignmentType.CENTER : undefined, spacing: { after: 40 } })],
      width: o.w ? { size: Math.round(PW * o.w / 100), type: WidthType.DXA } : undefined,
      shading: o.head ? { type: ShadingType.CLEAR, fill: "E3F1EA", color: "auto" } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
    });
    const tbl = (widths) => ({ width: { size: PW, type: WidthType.DXA }, layout: TableLayoutType.FIXED, columnWidths: widths.map((w) => Math.round(PW * w / 100)) });
    const table = (rows, widths) => new Table({ ...tbl(widths),
      rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((t, k) => cell(t, { w: widths[k], head: i === 0, bold: i === 0 || r.bold, center: k !== 1 || i === 0 })) })) });
    const blank = (n) => Array.from({ length: n }, () => P([run("_".repeat(78), { color: "9AA5AD" })], { after: 60 }));

    const kids = [];
    list.forEach((d, di) => {
      const T = total(d);
      kids.push(P([run("SO‘FI OLLOHYOR O‘QUV MARKAZI", { size: 20, color: "4B5B57", bold: true })], { center: true, after: 60, pb: di > 0 }));
      kids.push(P([run(`${subj().name.toUpperCase()} FANIDAN ${st.g}-SINF UCHUN`, { bold: true, size: 28 })], { center: true, after: 40 }));
      kids.push(P([run(kindLong(d), { bold: true, size: 26 })], { center: true, after: 160 }));
      if (d.kind !== "CSB") kids.push(P([run("Bo‘lim: ", { bold: true }), run(d.title)]));
      kids.push(P([run("O‘quv maqsadi: ", { bold: true }), run(d.goals)]));
      kids.push(P([run("Bajarish vaqti: ", { bold: true }), run(`${minutes(d)} daqiqa.   `), run("Jami ball: ", { bold: true }), run(String(T))], { after: 120 }));
      kids.push(P([run("O‘quvchining F.I.Sh.: ______________________________   Sinf: ________   Sana: ___________")], { after: 200 }));
      d.tasks.forEach((t, i) => {
        const q = String(t.q).split("\n");
        kids.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 80, line: 276 },
          children: [run(`${i + 1}. `, { bold: true }), ...q.map((ln, k) => new TextRun({ text: ln, font: FONT, size: 24, break: k ? 1 : 0 })), run(`  (${t.b} ball)`, { it: true, size: 22, color: "4B5B57" })] }));
        if (t.t === "T") kids.push(P([run(t.o.map((o, k) => `${LET[k]}) ${o}`).join("        "))], { indent: 360, after: 80 }));
        else { kids.push(P([run("Yechim va javob:", { it: true, size: 22, color: "4B5B57" })], { indent: 360, after: 40, keep: true })); kids.push(...blank(Math.min(4, t.b + 1))); }
      });
      kids.push(P([run(`To‘plangan ball: ______ / ${T}          Baho: ______          O‘qituvchi imzosi: ____________`, { bold: true })], { before: 240 }));
      if (st.key) {
        kids.push(P([run("BAHOLASH SXEMASI VA JAVOBLAR (o‘qituvchi uchun)", { bold: true, size: 26 })], { center: true, pb: true, after: 40 }));
        kids.push(P([run(`${subj().name} · ${st.g}-sinf · ${kindLong(d)}`, { it: true, size: 22 })], { center: true, after: 160 }));
        const rows = [["№", "Baholash mezoni", "To‘g‘ri javob / deskriptor", "Ball"]];
        d.tasks.forEach((t, i) => rows.push([String(i + 1), t.m, t.t === "T" ? `${t.a}) ${t.o[LET.indexOf(t.a)]}` : t.a, String(t.b)]));
        const tr = ["", "Jami", "", String(T)]; tr.bold = true; rows.push(tr);
        kids.push(new Table({ ...tbl([7, 33, 50, 10]),
          rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((x, k) => cell(x, { w: [7, 33, 50, 10][k], head: i === 0, bold: i === 0 || r.bold, center: k === 0 || k === 3 || i === 0 })) })) }));
        kids.push(P([run(+st.g === 1 ? "1-sinfda baho qo‘yilmaydi — natija o‘quvchining yutuq darajasini aniqlash uchun:" : "Ballarni baholarga o‘tkazish (tavsiya etilgan shkala):", { bold: true, size: 22 })], { before: 200, after: 80 }));
        const sc = scale(T);
        kids.push(table(+st.g === 1
          ? [["Yutuq darajasi", "Ball"], ["Yuqori", sc[0][1]], ["O‘rta", `${parseInt(sc[2][1])}–${parseInt(sc[0][1]) - 1}`], ["Boshlang‘ich", sc[3][1]]]
          : [["Baho", "Ball"], ...sc], [50, 50]));
        kids.push(P([run("Ochiq topshiriqlarda yechim yo‘li to‘g‘ri, lekin hisoblashda xatolik bo‘lsa — qisman ball beriladi.", { it: true, size: 20, color: "4B5B57" })], { before: 120 }));
      }
    });
    return new X.Document({
      creator: "So‘fi Ollohyor o‘quv markazi", title: `${subj().name} ${st.g}-sinf BSB/CSB`,
      styles: { default: { document: { run: { font: FONT, size: 24 } } } },
      sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1134, right: 850 } } }, children: kids }],
    });
  }

  async function download(list, btn) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = "⏳ Tayyorlanmoqda…";
    try {
      await loadLib();
      const blob = await window.docx.Packer.toBlob(build(list));
      const name = list.length > 1 ? `${subj().name}_${st.g}-sinf_${st.q}-chorak_BSB-CSB` : `${subj().name}_${st.g}-sinf_${st.q}-chorak_${KIND[list[0].kind]}`;
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name.replace(/\s+/g, "_") + ".docx";
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      btn.textContent = "✅ Yuklandi";
    } catch (e) { alert("Word fayl yaratilmadi: " + (e && e.message || e)); btn.textContent = old; }
    setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 2500);
  }

  start().catch(fail);
})();
