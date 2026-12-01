/* So‘fi Ollohyor — Milliy sertifikat simulyatori uchun mashq sertifikati (canvas → PNG).
   Rasm yuklash yoki emoji tanlash, markaz logosi va nomi bilan suv belgisi, yuklab olish va ulashish.
   SofiCert.mount(el, { who, subject, variant, ball, max, pct, grade, extra, emblem }) */
(() => {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const loadImg = (src) => new Promise((res) => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const EMO = ["🎓", "🏆", "⭐", "🚀", "🦁", "🐯", "🦅", "🦉", "🐬", "🧠", "💡", "📚", "🌟", "🌸", "⚽", "🎨", "📐", "📝"];
  const fmtN = (v) => String(v).replace(".", ",");

  function mount(el, d) {
    let pic = null;
    el.innerHTML = `
      <div class="sc-box">
        <h2>🎓 Sertifikatingiz tayyor!</h2>
        <label class="sc-name">Ism familiyangiz <input id="scName" value="${esc(d.who || "")}" placeholder="Ism familiyangizni yozing"></label>
        <p>Sertifikatga nima qo‘yilsin: <b>rasm</b> yoki <b>emoji</b>?</p>
        <div class="sc-ch">
          ${d.face ? `<button type="button" data-k="face"><img src="${d.face}" alt="" class="sc-face">📷 Imtihon vaqtidagi rasmim</button>` : ""}
          <label class="sc-up" data-k="up">🖼 Rasm yuklash<input type="file" id="scPhoto" accept="image/*" hidden></label>
          <button type="button" data-k="emoji">😀 Emoji tanlash</button>
        </div>
        <div class="sc-emo" id="scEmo" hidden>${EMO.map((e) => `<button type="button" data-em="${e}">${e}</button>`).join("")}</div>
        <div class="sc-wrap" id="scWrap" hidden><canvas id="scCv" width="1240" height="1754"></canvas>
          <div class="sc-row"><button type="button" class="ms-btn big" id="scDl">⬇ Sertifikatni yuklab olish</button><button type="button" class="ms-btn ghost" id="scShare" hidden>📤 Ulashish / galereyaga saqlash</button></div>
          <small class="muted">Telefonda yuklab olingan sertifikat «Yuklanmalar» (Downloads) papkasida bo‘ladi.</small></div>
      </div>`;
    const $ = (s) => el.querySelector(s), emo = $("#scEmo"), wrap = $("#scWrap");
    const on = (k) => el.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    const redraw = () => { if (pic) { wrap.hidden = false; draw($("#scCv"), { ...d, who: $("#scName").value.trim() || "Ishtirokchi" }, pic); } };
    $("#scName").oninput = () => { try { localStorage.setItem("sofi_ms_name", JSON.stringify($("#scName").value)); } catch (e) { /* bo‘sh */ } clearTimeout(mount._t); mount._t = setTimeout(redraw, 250); };
    const fb = el.querySelector('[data-k="face"]'); if (fb) fb.onclick = () => { emo.hidden = true; on("face"); pic = { img: d.face, mirror: true }; redraw(); wrap.scrollIntoView({ behavior: "smooth", block: "center" }); };
    el.querySelector('[data-k="emoji"]').onclick = () => { emo.hidden = false; on("emoji"); };
    emo.querySelectorAll("[data-em]").forEach((b) => (b.onclick = () => { emo.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); pic = { emoji: b.dataset.em }; redraw(); wrap.scrollIntoView({ behavior: "smooth", block: "center" }); }));
    $("#scPhoto").onchange = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { emo.hidden = true; on("up"); pic = { img: r.result }; redraw(); wrap.scrollIntoView({ behavior: "smooth", block: "center" }); }; r.readAsDataURL(f); };
    const fname = () => `sertifikat-${($("#scName").value.trim() || "ishtirokchi").replace(/[^\p{L}\p{N}]+/gu, "-")}.png`;
    $("#scDl").onclick = () => { const cv = $("#scCv"), go = (u) => { const a = document.createElement("a"); a.href = u; a.download = fname(); document.body.appendChild(a); a.click(); a.remove(); };
      if (cv.toBlob) cv.toBlob((b) => { const u = URL.createObjectURL(b); go(u); setTimeout(() => URL.revokeObjectURL(u), 4000); }, "image/png"); else go(cv.toDataURL("image/png")); };
    const sh = $("#scShare");
    try { if (navigator.canShare && window.File && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] })) sh.hidden = false; } catch (e) { /* bo‘sh */ }
    sh.onclick = () => $("#scCv").toBlob(async (b) => { try { await navigator.share({ files: [new File([b], fname(), { type: "image/png" })], title: "Sertifikat" }); } catch (e) { /* bekor */ } }, "image/png");
  }

  async function draw(cv, d, pic) {
    const x = cv.getContext("2d"), W = cv.width, H = cv.height;
    const ink = "#1c1917", SERIF = "Georgia, 'Times New Roman', 'Noto Serif', serif", SANS = "Arial, Helvetica, sans-serif";
    const [emb, cen, ph] = await Promise.all([loadImg(d.emblem || "assets/ms-emblem.svg?v=3"), loadImg("assets/markaz-logo-t.png"), loadImg(pic.img)]);
    const T = (t, px, X, Y, o = {}) => { x.font = `${o.w || "700"} ${px}px ${o.f || SERIF}`; x.fillStyle = o.c || ink; x.textAlign = o.a || "left"; x.textBaseline = "alphabetic"; x.fillText(t, X, Y); return x.measureText(t).width; };
    // 1. oltin fon (markazi yorug‘roq)
    const rg = x.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.45, W * 0.9); rg.addColorStop(0, "#fbf6e6"); rg.addColorStop(0.55, "#efe1b6"); rg.addColorStop(1, "#d9c287"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    // 2. olti burchakli naqsh (to‘r)
    const hex = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; x[i ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.closePath(); };
    x.save(); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 1.4; const r0 = 16, hw = Math.sqrt(3) * r0;
    for (let row = 0, y = 0; y < H + r0; row++, y += r0 * 1.5) for (let xx = (row % 2) * hw / 2; xx < W + hw; xx += hw) { hex(xx, y, r0); x.stroke(); }
    x.restore();
    // 3. burchak bezaklari (katta naqsh)
    const star = (cx, cy, s) => { x.save(); x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 7; for (let k = 0; k < 6; k++) { x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(s * 0.5, -s * 0.29); x.lineTo(s, 0); x.lineTo(s * 0.5, s * 0.29); x.closePath(); x.stroke(); x.restore(); } x.restore(); };
    x.save(); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    [[W - 120, 150, 120], [W - 30, 330, 100], [W - 300, 40, 90], [130, H - 160, 120], [30, H - 340, 100], [300, H - 40, 90]].forEach(([a, b, s]) => star(a, b, s));
    x.restore();
    // 4. ramka
    x.strokeStyle = "#a8862f"; x.lineWidth = 6; x.strokeRect(30, 30, W - 60, H - 60); x.strokeStyle = "#fff"; x.lineWidth = 3; x.strokeRect(44, 44, W - 88, H - 88);
    // 5. suv belgisi: markaz logosi, nomi, «MASHQ»
    x.save(); if (cen) { x.globalAlpha = 0.06; x.drawImage(cen, W / 2 - 330, H / 2 - 300, 660, 660); }
    x.globalAlpha = 0.05; x.fillStyle = "#5b4a16"; x.font = `900 26px ${SANS}`; x.textAlign = "center"; x.textBaseline = "middle"; x.translate(W / 2, H / 2); x.rotate(-Math.PI / 6);
    for (let r = -9; r <= 9; r++) for (let c = -2; c <= 2; c++) x.fillText("SO‘FI OLLOHYOR O‘QUV MARKAZI", c * 560 + (r % 2 ? 280 : 0), r * 120);
    x.restore();
    // 6. sarlavha
    if (emb) x.drawImage(emb, W / 2 - 95, 110, 190, 190);
    T("SO‘FI OLLOHYOR O‘QUV MARKAZI", 30, W / 2, 360, { a: "center", w: "700" });
    T("MILLIY SERTIFIKAT SIMULYATORI", 30, W / 2, 400, { a: "center", w: "700" });
    x.fillStyle = ink; x.fillRect(120, 440, W - 240, 6);
    T("UMUMTA’LIM FANINI BILISH DARAJASI", 34, W / 2, 520, { a: "center", w: "700" });
    T("BO‘YICHA MASHQ IMTIHONI NATIJASI", 34, W / 2, 565, { a: "center", w: "700" });
    const L = 130, V = 560, line = (y) => { x.strokeStyle = "rgba(120,100,50,.35)"; x.lineWidth = 2; x.beginPath(); x.moveTo(120, y); x.lineTo(W - 120, y); x.stroke(); };
    const no = "MS" + String(new Date().getFullYear()).slice(2) + " " + String(Math.abs([...(d.who + d.subject + d.variant + d.ball)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7)) % 10000000).padStart(7, "0");
    T("Sertifikat raqami:", 26, L, 640, { w: "400" }); T(no, 28, 780, 640, { a: "left", w: "700" }); line(675);
    // 7. shaxsiy ma’lumotlar + rasm
    const parts = String(d.who || "").trim().split(/\s+/), fam = (parts[0] || "—").toUpperCase(), ism = (parts.slice(1).join(" ") || "—").toUpperCase();
    T("Familiyasi:", 26, L, 740, { w: "400" }); T(fam, 28, 480, 740);
    T("Ismi:", 26, L, 795, { w: "400" }); T(ism, 28, 480, 795);
    T("Variant:", 26, L, 850, { w: "400" }); T(String(d.variant), 28, 480, 850);
    const PX = W - 120 - 190, PY = 700, PW = 190, PH = 240;
    x.fillStyle = "#fff"; x.fillRect(PX - 4, PY - 4, PW + 8, PH + 8); x.strokeStyle = "#8a7a50"; x.lineWidth = 2; x.strokeRect(PX - 4, PY - 4, PW + 8, PH + 8);
    x.save(); x.beginPath(); x.rect(PX, PY, PW, PH); x.clip(); x.fillStyle = "#eef2f7"; x.fillRect(PX, PY, PW, PH);
    if (ph) { const s = Math.max(PW / ph.width, PH / ph.height), w = ph.width * s, h = ph.height * s; if (pic.mirror) { x.translate(PX + PW / 2, 0); x.scale(-1, 1); x.translate(-(PX + PW / 2), 0); } x.drawImage(ph, PX + PW / 2 - w / 2, PY + PH / 2 - h / 2, w, h); }
    else { x.font = `${PW * 0.7}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(pic.emoji || "🎓", PX + PW / 2, PY + PH / 2 + 8); }
    x.restore();
    line(985);
    // 8. natija
    const row = (k, v, y, big) => { T(k, 30, L, y, { w: "400" }); T(v, big ? 34 : 30, 780, y, { w: "700" }); };
    row("Umumta’lim fani:", d.subject, 1060);
    row("Umumiy to‘plagan bali:", fmtN(d.ball), 1120);
    row("Umumiy ballga nisbatan foiz ko‘rsatkichi:", fmtN(d.pct) + " %", 1180);
    row("Sertifikat darajasi:", d.grade, 1240, true);
    if (d.extra) { T("Test sinovi natijasi:", 26, L + 6, 1330, { w: "400" }); T(d.extra, 26, W - 120, 1330, { a: "right", w: "400" }); }
    else { T("Test sinovi natijasi:", 26, L + 6, 1330, { w: "400" }); T(fmtN(d.ball), 26, W - 120, 1330, { a: "right", w: "400" }); }
    line(1440);
    // 9. pastki qism
    const dt = new Date(); T("Berilgan sanasi: ", 26, L, 1500, { w: "400" }); x.font = `400 26px ${SERIF}`; const bw = x.measureText("Berilgan sanasi: ").width; T(dt.toLocaleDateString("ru-RU"), 26, L + bw, 1500, { w: "700" });
    T("Turi: mashq natijasi", 26, W - 120, 1500, { a: "right", w: "700" });
    if (cen) { const s = 150 / Math.max(cen.width, cen.height); x.drawImage(cen, W / 2 - cen.width * s / 2, 1600 - cen.height * s / 2, cen.width * s, cen.height * s); }
    T("O‘quv markazi", 26, W / 2 - 100, 1610, { a: "right", w: "700" }); T("SO‘FI OLLOHYOR", 26, W / 2 + 100, 1610, { a: "left", w: "700" });
    T("Mashq natijasi · rasmiy sertifikat emas. Rasmiy sertifikat faqat Bilim va malakalarni baholash agentligi imtihonida beriladi.", 17, W / 2, H - 58, { a: "center", w: "400", f: SANS, c: "#6b5a2a" });
  }
  window.SofiCert = { mount };
})();
