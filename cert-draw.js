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
          <label class="sc-up" data-k="up">🖼 Rasm yuklash<input type="file" id="scPhoto" accept="image/*" hidden></label>
          <button type="button" data-k="emoji">😀 Emoji tanlash</button>
        </div>
        <div class="sc-emo" id="scEmo" hidden>${EMO.map((e) => `<button type="button" data-em="${e}">${e}</button>`).join("")}</div>
        <div class="sc-wrap" id="scWrap" hidden><canvas id="scCv" width="1600" height="1130"></canvas>
          <div class="sc-row"><button type="button" class="ms-btn big" id="scDl">⬇ Sertifikatni yuklab olish</button><button type="button" class="ms-btn ghost" id="scShare" hidden>📤 Ulashish / galereyaga saqlash</button></div>
          <small class="muted">Telefonda yuklab olingan sertifikat «Yuklanmalar» (Downloads) papkasida bo‘ladi.</small></div>
      </div>`;
    const $ = (s) => el.querySelector(s), emo = $("#scEmo"), wrap = $("#scWrap");
    const on = (k) => el.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    const redraw = () => { if (pic) { wrap.hidden = false; draw($("#scCv"), { ...d, who: $("#scName").value.trim() || "Ishtirokchi" }, pic); } };
    $("#scName").oninput = () => { try { localStorage.setItem("sofi_ms_name", JSON.stringify($("#scName").value)); } catch (e) { /* bo‘sh */ } clearTimeout(mount._t); mount._t = setTimeout(redraw, 250); };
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
    const ink = "#0b1220", gold = "#e0a82e", col = "#1d4ed8", col2 = "#f59e0b", SANS = "'Segoe UI', Inter, Roboto, Arial, sans-serif";
    const [emb, cen, ph] = await Promise.all([loadImg(d.emblem || "assets/ms-emblem.svg?v=3"), loadImg("assets/markaz-logo.png"), loadImg(pic.img)]);
    const T = (t, px, X, Y, o = {}) => { x.font = `${o.w || "700"} ${px}px ${o.f || SANS}`; x.fillStyle = o.c || ink; x.textAlign = o.a || "left"; x.textBaseline = "alphabetic"; x.fillText(t, X, Y); return x.measureText(t).width; };
    const rr = (X, Y, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h); };
    const lg = (x0, y0, x1, y1, a, b) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    // tashqi fon
    x.fillStyle = lg(0, 0, W, H, "#06102a", "#14204a"); x.fillRect(0, 0, W, H);
    [[180, 160, 520, "#2563eb"], [W - 140, H - 120, 560, "#f59e0b"], [W - 320, 120, 380, "#22d3ee"]].forEach(([a, b, r, c]) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c + "77"); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    x.save(); x.globalAlpha = 0.07; x.strokeStyle = "#fff"; for (let i = 0; i < W; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } x.restore();
    // karta
    const M = 56, CW = W - 2 * M, CH = H - 2 * M;
    x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 60; x.shadowOffsetY = 18; rr(M, M, CW, CH, 44); x.fillStyle = "#fff"; x.fill(); x.restore();
    x.save(); rr(M, M, CW, CH, 44); x.clip(); x.fillStyle = lg(M, M, M + CW, M + CH, "#ffffff", "#fbf8ef"); x.fillRect(M, M, CW, CH);
    // suv belgisi: markaz logosi, nomi va «MASHQ»
    if (cen) { x.globalAlpha = 0.045; x.drawImage(cen, W - M - 520, M + 70, 460, 460); }
    x.save(); x.globalAlpha = 0.03; x.fillStyle = ink; x.font = `900 24px ${SANS}`; x.textAlign = "center"; x.textBaseline = "middle"; x.translate(W / 2, H / 2); x.rotate(-Math.PI / 9);
    for (let r = -7; r <= 7; r++) for (let c = -3; c <= 3; c++) x.fillText("SO‘FI OLLOHYOR O‘QUV MARKAZI", c * 520 + (r % 2 ? 260 : 0), r * 110);
    x.globalAlpha = 0.045; x.font = `900 220px ${SANS}`; x.fillText("MASHQ", 120, 160); x.restore();
    x.fillStyle = lg(M, 0, M + CW, 0, col, col2); x.fillRect(M, M, CW, 12);
    x.restore();
    // chap: rasm/emoji
    const PX = M + 70, PY = M + 110, PS = 380;
    x.save(); x.shadowColor = "rgba(29,78,216,.4)"; x.shadowBlur = 40; x.shadowOffsetY = 14; rr(PX - 10, PY - 10, PS + 20, PS + 20, 70); x.fillStyle = lg(PX, PY, PX + PS, PY + PS, col, col2); x.fill(); x.restore();
    rr(PX - 3, PY - 3, PS + 6, PS + 6, 64); x.fillStyle = "#fff"; x.fill();
    x.save(); rr(PX + 6, PY + 6, PS - 12, PS - 12, 58); x.clip(); x.fillStyle = lg(PX, PY, PX + PS, PY + PS, "#eef2ff", "#fff7ed"); x.fillRect(PX, PY, PS, PS);
    if (ph) { const s = Math.max(PS / ph.width, PS / ph.height), w = ph.width * s, h = ph.height * s; x.drawImage(ph, PX + PS / 2 - w / 2, PY + PS / 2 - h / 2, w, h); }
    else { x.font = `${PS * 0.62}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(pic.emoji || "🎓", PX + PS / 2, PY + PS / 2 + 12); }
    x.restore();
    // oltin muhr + emblema
    const sx = PX + PS / 2, sy = PY + PS + 175, sr = 118;
    x.save(); x.translate(sx, sy); for (let i = 0; i < 36; i++) { x.rotate(Math.PI / 18); x.beginPath(); x.moveTo(0, -sr); x.lineTo(14, -sr + 22); x.lineTo(-14, -sr + 22); x.closePath(); x.fillStyle = i % 2 ? "#f6d365" : gold; x.fill(); } x.restore();
    x.beginPath(); x.arc(sx, sy, sr - 18, 0, Math.PI * 2); x.fillStyle = lg(sx - sr, sy - sr, sx + sr, sy + sr, "#fde68a", "#b7791f"); x.fill();
    if (emb) x.drawImage(emb, sx - (sr - 26), sy - (sr - 26), 2 * (sr - 26), 2 * (sr - 26));
    // o‘ng: matnlar
    const RX = PX + PS + 110, RW = W - M - 80 - RX;
    x.font = `800 20px ${SANS}`; const kick = "MILLIY SERTIFIKAT FORMATIDAGI MASHQ IMTIHONI", kw = x.measureText(kick).width + 44;
    rr(RX, M + 92, kw, 44, 22); x.fillStyle = "#1d4ed818"; x.fill(); T(kick, 20, RX + 22, M + 121, { w: "800", c: col });
    x.font = `900 124px ${SANS}`; x.fillStyle = lg(RX, 0, RX + 820, 0, ink, col); x.textAlign = "left"; x.fillText("Sertifikat", RX - 4, M + 270);
    T("Ushbu sertifikat faxr bilan topshiriladi", 26, RX, M + 330, { w: "500", c: "#64748b" });
    let fs = 78; x.font = `900 ${fs}px ${SANS}`; while (x.measureText(d.who).width > RW && fs > 40) { fs -= 4; x.font = `900 ${fs}px ${SANS}`; }
    T(d.who, fs, RX, M + 420, { w: "900", c: ink });
    let chx = RX; const chip = (t, bg, fg) => { x.font = `800 22px ${SANS}`; const w = x.measureText(t).width + 36; rr(chx, M + 448, w, 46, 23); x.fillStyle = bg; x.fill(); T(t, 22, chx + 18, M + 479, { w: "800", c: fg }); chx += w + 12; };
    chip("📘 " + d.subject, "#dbeafe", "#1d4ed8"); chip("🔢 " + d.variant + "-variant", "#fef3c7", "#b45309"); if (d.extra) chip(d.extra, "#dcfce7", "#15803d");
    // ball halqasi va daraja
    const gx = RX + 120, gy = M + 660, gr = 108, frac = Math.max(0, Math.min(1, d.ball / (d.max || 75)));
    x.lineCap = "round"; x.lineWidth = 22; x.strokeStyle = "#e2e8f0"; x.beginPath(); x.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * 2.25); x.stroke();
    x.strokeStyle = lg(gx - gr, 0, gx + gr, 0, col, col2); x.beginPath(); x.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.max(0.02, frac))); x.stroke(); x.lineCap = "butt";
    T(fmtN(d.ball), 58, gx, gy + 14, { a: "center", w: "900", c: ink }); T("BALL", 20, gx, gy + 46, { a: "center", w: "800", c: "#94a3b8" });
    const tx = gx + gr + 50;
    T("DARAJA", 20, tx, gy - 52, { w: "800", c: "#94a3b8" });
    x.font = `900 52px ${SANS}`; const lw = Math.max(120, x.measureText(d.grade).width + 60); rr(tx, gy - 34, lw, 80, 40); x.fillStyle = lg(tx, 0, tx + lw, 0, "#f59e0b", gold); x.fill();
    T(d.grade, 52, tx + lw / 2, gy + 25, { a: "center", w: "900", c: "#fff" });
    T(`Foiz ko‘rsatkichi: ${fmtN(d.pct)} %`, 26, tx + lw + 30, gy + 4, { w: "800", c: ink });
    T("Darajalar: C 46+ · C+ 50+ · B 55+ · B+ 60+ · A 65+ · A+ 70+", 20, tx, gy + 82, { w: "600", c: "#64748b" });
    // pastki qator
    const fy = H - M - 70;
    x.strokeStyle = "#e2e8f0"; x.lineWidth = 2; x.beginPath(); x.moveTo(RX, fy - 62); x.lineTo(W - M - 80, fy - 62); x.stroke();
    T("SANA", 17, RX, fy - 22, { w: "800", c: "#94a3b8" }); T(new Date().toLocaleDateString("ru-RU"), 30, RX, fy + 16, { w: "800", c: ink });
    if (cen) x.drawImage(cen, RX + 330, fy - 50, 76, 76);
    T("SO‘FI OLLOHYOR", 21, RX + 420, fy - 12, { w: "900", c: ink }); T("O‘QUV MARKAZI", 17, RX + 420, fy + 14, { w: "800", c: "#16a34a" });
    const no = "№ MS-" + String(Math.abs([...(d.who + d.subject + d.variant + d.ball)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7)) % 1000000).padStart(6, "0");
    T("SERTIFIKAT RAQAMI", 17, W - M - 80, fy - 22, { a: "right", w: "800", c: "#94a3b8" }); T(no, 30, W - M - 80, fy + 16, { a: "right", w: "800", c: ink });
    T("Mashq natijasi · rasmiy sertifikat emas — rasmiy sertifikat faqat Bilim va malakalarni baholash agentligi imtihonida beriladi", 15, W / 2, H - M - 18, { a: "center", w: "500", c: "#a3adc2" });
  }
  window.SofiCert = { mount };
})();
