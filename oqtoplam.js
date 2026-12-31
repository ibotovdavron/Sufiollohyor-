/* Oq to‘plam — mavzular bo‘yicha misollar, javob tekshirish va elektron doska */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const DATA = window.OQ_DATA || [];
  const CFG = Object.assign({ img: "oq-img", ns: "oq" }, window.OQ_CFG || {});
  const LET = ["A", "B", "C", "D", "E", "F"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(CFG.ns + k.slice(2)); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(CFG.ns + k.slice(2), JSON.stringify(v)); } catch (e) { /* xotira yo‘q */ } },
  };

  /* ---------- PDF matnidan kelgan formulalarni chiroyli ko‘rsatish ---------- */
  const isOperand = (s) => s.length <= 18 && /[0-9a-zA-Zα-ωπ√]/.test(s) && !/[?]/.test(s) &&
    !/[a-zA-Z’']{4,}/.test(s) && !/^\d+\)/.test(s) && !/^[A-E]\)/.test(s);
  const isOp = (s) => s.length <= 3 && !/[0-9a-zA-Z]/.test(s);
  const listStart = (s) => /^(\d+[.)]|[1-9]\))\s/.test(s);
  function fmt(t) {
    const L = String(t || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[i + 1];
      if (b !== undefined && isOperand(a) && isOperand(b) && !isOp(a)) { out.push({ f: [a, b] }); i++; continue; }
      const m = b !== undefined && /^[−-]?\d{1,4}$/.test(a) && b.match(/^(\d{1,4})\s+(\S.*)$/);
      if (m && /[a-zA-Z’']{3,}/.test(m[2])) { out.push({ f: [a, m[1]] }); out.push({ s: m[2] }); i++; continue; }
      out.push({ s: a });
    }
    return out.map((o, k) => o.f
      ? `<span class="fr"><span>${esc(o.f[0])}</span><span>${esc(o.f[1])}</span></span>`
      : (k && listStart(o.s) ? "<br>" : "") + esc(o.s)).join(" ");
  }
  const plain = (t) => String(t || "").replace(/\s*\n\s*/g, " ");

  /* ---------- ma’lumot ---------- */
  const secs = [];
  DATA.forEach((b) => b.secs.forEach((s) => { s.bob = b.title; secs.push(s); }));
  const total = secs.reduce((n, s) => n + s.items.length, 0);
  const keyed = secs.reduce((n, s) => n + s.items.filter((i) => i.k || i.ka || i.jv || i.kk).length, 0);
  const WORDS = CFG.words || ["mavzu", "misol"];
  $("oqTotal").textContent = `${secs.length} ${WORDS[0]} · ${total} ${WORDS[1]} · ${keyed} tasida javob kaliti bor`;

  const res = store.get("oq_res", {});           // { "1.2.1:5": "ok" | "no" }
  let S = 0, I = 0, chosen = -1, revealed = false;
  const itemKey = (s = S, i = I) => secs[s].id + ":" + i;

  /* ---------- mundarija ---------- */
  function secStat(si) { const s = secs[si]; let ok = 0; s.items.forEach((_, i) => { if (res[s.id + ":" + i] === "ok") ok++; }); return ok; }
  function renderToc() {
    let h = "", last = "";
    secs.forEach((s, si) => {
      if (s.bob !== last) { h += `<div class="oq-bob">${esc(s.bob)}</div>`; last = s.bob; }
      const ok = secStat(si);
      h += `<button type="button" class="oq-sec${si === S ? " on" : ""}" data-s="${si}"><i>${esc(s.tag || s.id)}</i><span>${esc(s.title)}</span><em class="${ok === s.items.length ? "done" : ""}">${ok ? ok + "/" : ""}${s.items.length}</em></button>`;
    });
    $("oqToc").innerHTML = h;
  }
  $("oqToc").addEventListener("click", (e) => { const b = e.target.closest(".oq-sec"); if (b) { go(+b.dataset.s, 0); closeSide(); } });

  /* ---------- qidiruv ---------- */
  $("oqSearch").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const box = $("oqResults");
    if (q.length < 2) { box.hidden = true; $("oqToc").hidden = false; return; }
    const isCode = /^\d{2}-\d/.test(q), found = [];
    const hit = (it) => isCode ? it.c.startsWith(q) : (plain(it.t) + " " + it.c).toLowerCase().includes(q);
    for (let si = 0; si < secs.length && found.length < 80; si++) secs[si].items.forEach((it, i) => {
      if (found.length >= 80) return;
      if (hit(it)) found.push([si, i, it]);
    });
    box.innerHTML = found.length ? found.map(([si, i, it]) => `<button type="button" class="oq-res" data-s="${si}" data-i="${i}"><b>${CFG.ns === "oq" ? esc(secs[si].id) + " · " : ""}(${esc(it.c)})</b><span>${esc(plain(it.t).slice(0, 140))}</span></button>`).join("")
      : `<div class="oq-res"><span>Hech narsa topilmadi</span></div>`;
    box.hidden = false; $("oqToc").hidden = true;
  });
  $("oqResults").addEventListener("click", (e) => { const b = e.target.closest(".oq-res[data-s]"); if (b) { go(+b.dataset.s, +b.dataset.i); closeSide(); } });

  /* ---------- mobil menyu ---------- */
  const closeSide = () => { $("oqSide").classList.remove("open"); $("oqScrim").classList.remove("open"); };
  $("oqMenu").addEventListener("click", () => { $("oqSide").classList.add("open"); $("oqScrim").classList.add("open"); });
  $("oqScrim").addEventListener("click", closeSide);

  /* ---------- misolni ko‘rsatish ---------- */
  function go(si, ii) {
    if (!secs[si]) return;
    saveBoard();
    const changed = si !== S;
    S = si; I = Math.max(0, Math.min(ii, secs[si].items.length - 1));
    chosen = -1; revealed = false;
    store.set("oq_pos", [secs[S].id, I]);
    history.replaceState(null, "", "#" + secs[S].id + "/" + (I + 1));
    if (changed || !$("oqToc").querySelector(".oq-sec.on")) renderToc();
    else $("oqToc").querySelectorAll(".oq-sec").forEach((b) => b.classList.toggle("on", +b.dataset.s === S));
    renderHead(); renderChips(); renderItem(); loadBoard();
  }
  function renderHead() {
    const s = secs[S];
    $("oqBob").textContent = s.bob + " · " + (s.sub || s.id);
    $("oqTitle").textContent = s.title;
    $("oqNotes").hidden = !s.notes;
    $("oqNotesBody").innerHTML = s.notes ? fmt(s.notes) : "";
    const ok = secStat(S), no = s.items.filter((_, i) => res[s.id + ":" + i] === "no").length;
    $("oqProg").innerHTML = `<b>✔ ${ok}</b> to‘g‘ri · ✖ ${no} · jami ${s.items.length}`;
    const on = $("oqToc").querySelector(".oq-sec.on"), side = $("oqSide");
    if (on && (on.offsetTop < side.scrollTop + 120 || on.offsetTop > side.scrollTop + side.clientHeight - 60)) side.scrollTop = on.offsetTop - side.clientHeight / 2;
  }
  function renderChips() {
    const s = secs[S];
    $("oqChips").innerHTML = s.items.map((it, i) => {
      const r = res[s.id + ":" + i];
      return `<button type="button" class="oq-chip${it.x ? " ex" : ""}${r ? " " + r : ""}${i === I ? " on" : ""}" data-i="${i}" title="(${esc(it.c)})${it.x ? " — namunaviy misol" : ""}">${it.x ? "★" : it.n || i + 1}</button>`;
    }).join("");
    const on = $("oqChips").querySelector(".on"), ch = $("oqChips");
    if (on) ch.scrollLeft = on.offsetLeft - ch.offsetLeft - ch.clientWidth / 2 + on.offsetWidth / 2;
    $("oqPrev").disabled = S === 0 && I === 0;
    $("oqNext").disabled = S === secs.length - 1 && I === s.items.length - 1;
  }
  $("oqChips").addEventListener("click", (e) => { const b = e.target.closest(".oq-chip"); if (b) go(S, +b.dataset.i); });
  const next = () => (I < secs[S].items.length - 1 ? go(S, I + 1) : S < secs.length - 1 && go(S + 1, 0));
  const prev = () => (I > 0 ? go(S, I - 1) : S > 0 && go(S - 1, secs[S - 1].items.length - 1));
  $("oqNext").addEventListener("click", next);
  $("oqPrev").addEventListener("click", prev);

  function renderItem() {
    const it = secs[S].items[I];
    $("oqNum").textContent = it.x ? "Namuna" : (it.n || I + 1) + ".";
    $("oqCode").textContent = "(" + it.c + ")";
    $("oqTags").innerHTML = (it.x ? "<span>📌 Yechimi bor</span>" : "") + (it.s ? "<span>★ Murakkab</span>" : "") + (it.jv ? "<span>Variantlarda xato</span>" : it.kk ? "<span>Bir nechta to‘g‘ri variant</span>" : it.k || it.ka ? "" : "<span>Kalit yo‘q</span>");
    $("oqPre").hidden = !it.p; $("oqPre").innerHTML = it.p ? fmt(it.p) : "";
    $("oqText").innerHTML = imgHTML(it, I) || fmt(it.t) || "<i>(matn yo‘q)</i>";
    $("oqRaw").textContent = (it.t || "") + (it.o ? "\n\n" + it.o.map((o, i) => LET[i] + ") " + o.replace(/\n/g, " ⁄ ")).join("   ") : "");
    $("oqRaw").hidden = true; $("oqText").hidden = false; $("oqRawBtn").classList.remove("on");
    $("oqOpts").classList.toggle("lt", !!(it.im && it.o));
    $("oqOpts").innerHTML = it.o ? it.o.map((o, i) => `<button type="button" class="oq-opt" data-i="${i}" title="${esc(o ? LET[i] + ") " + o.replace(/\n/g, " ") : LET[i] + " javob")}"><b>${LET[i]}</b>${it.im ? "" : `<span>${fmt(o)}</span>`}</button>`).join("")
      : `<div class="oq-verdict na" style="grid-column:1/-1">${it.ka ? "Ochiq topshiriq — a) va b) javoblarni doskada ishlang, so‘ng «Javobni ko‘rsatish»ni bosing." : "Bu misolda javob variantlari yo‘q — javobni doskada ishlang."}</div>`;
    $("oqCheck").disabled = true;
    $("oqShow").hidden = !(it.k || it.ka || it.jv || it.kk);
    $("oqSolBtn").hidden = !(it.x && it.sol);
    $("oqSolBtn").textContent = "📝 Yechimni ko‘rsatish";
    $("oqSol").hidden = true; $("oqSol").innerHTML = it.sol ? "<b>Yechish:</b> " + fmt(it.sol) : "";
    const r = res[itemKey()];
    verdict(r === "ok" ? ["ok", "✔ Oldin to‘g‘ri yechilgan"] : r === "no" ? ["no", "✖ Oldin xato belgilangan — qayta urinib ko‘ring"] : ["", ""]);
    renderStrip();
  }
  // Kitob variantlarida to‘g‘ri javob yo‘q bo‘lsa — haqiqiy javob (it.jv) ko‘rsatiladi
  const jvText = (it) => it.jt || `Kitobdagi variantlarda to‘g‘ri javob yo‘q. To‘g‘ri javob: ${it.jv}`;
  // Bir nechta varianti to‘g‘ri bo‘lgan savol: it.kk = "BD"; it.kt — izoh
  const keys = (it) => [...(it.kk || it.k || "")].map((c) => LET.indexOf(c));
  const keyText = (it) => (it.kk ? it.kt || [...it.kk].join(", ") : it.k);
  // Shifrlangan rasmlar (CFG.enc): yuklab, kalit bilan ochib, xotiradan ko‘rsatiladi
  const pics = new Map(), EMPTY = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  function getPic(path) {
    if (pics.has(path)) return pics.get(path).job;
    const x = { url: "" };
    x.job = fetch(path + ".bin?v=1").then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then((b) => crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, window.OQ_KEY, b.slice(12)))
      .then((d) => (x.url = URL.createObjectURL(new Blob([d], { type: "image/webp" }))));
    pics.set(path, x); x.job.catch(() => pics.delete(path));
    return x.job;
  }
  function pic(path) {
    if (!CFG.enc) return `src="${path}.webp"`;
    const hit = pics.get(path);
    if (hit && hit.url) return `src="${hit.url}"`;
    getPic(path).then((u) => document.querySelectorAll(`img[data-pic="${path}"]`).forEach((m) => { m.src = u; }))
      .catch(() => document.querySelectorAll(`img[data-pic="${path}"]`).forEach((m) => { m.closest(".oq-img").innerHTML = '<span style="color:#111;line-height:1.5">Rasm yuklanmadi. Internetni tekshirib, misolni qayta oching.</span>'; }));
    return `src="${EMPTY}" data-pic="${path}"`;
  }
  function imgHTML(it, i) {
    if (!it.im) return "";
    return `<div class="oq-img"><img ${pic(`${CFG.img}/${secs[S].id}_${i}`)} width="${it.im[0]}" height="${it.im[1]}" alt="(${esc(it.c)}) misol — kitobdan" draggable="false"></div>`;
  }
  function kaHTML(it, i) {
    return `<div class="oq-img oq-ka"><img src="${CFG.img}/${secs[S].id}_${i}k.webp" width="${it.ka[0]}" height="${it.ka[1]}" alt="Javob kaliti" draggable="false"></div>`;
  }
  function verdict([cls, txt]) { const v = $("oqVerdict"); v.className = "oq-verdict " + cls; v.textContent = txt; }
  $("oqRawBtn").addEventListener("click", () => {
    const on = $("oqRaw").hidden; $("oqRaw").hidden = !on; $("oqText").hidden = on; $("oqRawBtn").classList.toggle("on", on);
  });

  function choose(i) {
    const it = secs[S].items[I];
    if (!it.o || revealed) return;
    chosen = i;
    $("oqOpts").querySelectorAll(".oq-opt").forEach((b, k) => b.classList.toggle("sel", k === i));
    $("oqCheck").disabled = false;
    verdict(["", ""]);
    renderStrip();
  }
  $("oqOpts").addEventListener("click", (e) => { const b = e.target.closest(".oq-opt"); if (b) choose(+b.dataset.i); });

  function check() {
    const it = secs[S].items[I];
    if (chosen < 0) return;
    if (it.jv) { revealed = true; verdict(["na", jvText(it)]); renderStrip(); return; }
    if (!it.k && !it.kk) { verdict(["na", `Siz ${LET[chosen]} ni tanladingiz. ` + (it.kn || "Bu misol uchun to‘plamda javob kaliti berilmagan.")]); return; }
    const k = keys(it), ok = k.includes(chosen);
    revealed = true;
    $("oqOpts").querySelectorAll(".oq-opt").forEach((b, n) => { b.classList.remove("sel"); if (k.includes(n)) b.classList.add("ok"); else if (n === chosen) b.classList.add("no"); });
    verdict(ok ? ["ok", "✔ To‘g‘ri! Javob: " + keyText(it)] : ["no", `✖ Noto‘g‘ri. Siz ${LET[chosen]} ni tanladingiz, to‘g‘ri javob: ${keyText(it)}`]);
    res[itemKey()] = ok ? "ok" : "no"; store.set("oq_res", res);
    $("oqCheck").disabled = true;
    renderChips(); renderHead(); renderStrip();
    const tb = $("oqToc").querySelector(`.oq-sec[data-s="${S}"] em`);
    if (tb) { const n = secStat(S); tb.textContent = (n ? n + "/" : "") + secs[S].items.length; tb.classList.toggle("done", n === secs[S].items.length); }
  }
  $("oqCheck").addEventListener("click", check);
  $("oqShow").addEventListener("click", () => {
    const it = secs[S].items[I];
    if (it.ka && !it.k) { revealed = true; $("oqSol").innerHTML = kaHTML(it, I); $("oqSol").hidden = false; verdict(["ok", "To‘g‘ri javob quyida (manbadagi kalit)"]); renderStrip(); return; }
    if (it.jv) { revealed = true; verdict(["na", jvText(it)]); renderStrip(); return; }
    if (!it.k && !it.kk) return;
    revealed = true;
    const k = keys(it);
    $("oqOpts").querySelectorAll(".oq-opt").forEach((b, n) => { b.classList.remove("sel"); b.classList.toggle("ok", k.includes(n)); });
    $("oqCheck").disabled = true;
    verdict(["ok", "To‘g‘ri javob: " + keyText(it)]);
    renderStrip();
  });
  $("oqSolBtn").addEventListener("click", () => {
    const h = $("oqSol").hidden; $("oqSol").hidden = !h;
    $("oqSolBtn").textContent = h ? "📝 Yechimni yashirish" : "📝 Yechimni ko‘rsatish";
  });

  /* To‘liq ekranda doska tepasida misol */
  function renderStrip() {
    const it = secs[S].items[I];
    const k = revealed && (it.k || it.kk) ? keys(it)[0] : -1;
    if (it.im) {
      $("oqStrip").innerHTML = imgHTML(it, I) + (revealed && it.ka && !it.k ? kaHTML(it, I) : "") + (chosen >= 0 || k >= 0 ? `<div class="oq-strip-opts">${chosen >= 0 ? `<span>Tanlangan: <b>${LET[chosen]}</b></span>` : ""}${k >= 0 ? `<span class="ok">To‘g‘ri javob: <b>${keyText(it)}</b></span>` : ""}</div>` : "");
      return;
    }
    $("oqStrip").innerHTML = `<b>(${esc(it.c)})</b> ${fmt(it.t)}` + (it.o ? `<div class="oq-strip-opts">${it.o.map((o, i) =>
      `<span class="${i === k ? "ok" : ""}"><b>${LET[i]}${it.im ? "" : ")"}</b>${it.im ? "" : fmt(o)}${i === chosen && k < 0 ? " ◀" : ""}</span>`).join("")}</div>` : "");
  }

  /* =================== ELEKTRON DOSKA =================== */
  const wrap = $("oqWrap"), cv = $("oqCanvas"), g = cv.getContext("2d");
  const base = document.createElement("canvas"), bg = base.getContext("2d");
  const COLORS = ["#ffffff", "#111827", "#facc15", "#ef4444", "#38bdf8", "#22c55e", "#f97316", "#a855f7"];
  const SIZES = [2, 4, 7, 12];
  const T = { tool: "pen", color: "#ffffff", size: 4, bgMode: store.get("oq_bg", "dark"), shape: store.get("oq_shape", "cube") };
  const boards = new Map();                       // misol -> { objs, redo, y }
  let B = { objs: [], redo: [], y: 0 };           // y — doska qancha pastga surilgani (birlikda)
  let W = 0, H = 0, DPR = 1, cur = null;
  const U = () => W / 1000;                        // 1 doska birligi = W/1000 piksel
  const light = () => ["white", "grid", "lines"].includes(T.bgMode);

  const BS = window.BoardShapes;
  if (BS) {
    $("oqBar").querySelectorAll(".oq-t[data-tool], .oq-t[data-act]").forEach((b) => { const d = BS.ICONS[b.dataset.tool || b.dataset.act]; if (d) b.innerHTML = BS.svg(d); });
    const el = $("oqBar").querySelector('[data-tool="ellipse"]');
    el.insertAdjacentHTML("afterend", `<button type="button" class="oq-t oq-shp-btn" data-tool="shape" data-act="shapes" title="Geometrik shakllar (G)" aria-haspopup="true" aria-expanded="false"></button>`);
    $("oqBar").insertAdjacentHTML("beforeend", `<div class="oq-shp-pop" id="oqShpPop" hidden>${BS.LIST.map(([g, arr]) =>
      `<div class="oq-shp-g"><b>${g === "2D" ? "Tekis shakllar" : "Fazoviy jismlar"}</b><div class="oq-shp-grid">${arr.map(([k, n]) =>
        `<button type="button" class="oq-shp" data-shape="${k}" title="${n}"><span></span><em>${n}</em></button>`).join("")}</div></div>`).join("")}
      <small>Doskada barmoq yoki sichqoncha bilan tortib chizing. Ko‘rinmas qirralar shtrix bilan chiqadi.</small></div>`);
    const col = getComputedStyle($("oqBar")).color || "#fff";
    $("oqShpPop").querySelectorAll(".oq-shp").forEach((b) => b.firstChild.appendChild(BS.icon(b.dataset.shape, col, 34)));
  }
  const shpBtn = $("oqBar").querySelector(".oq-shp-btn"), shpPop = $("oqShpPop");
  function shpIcon() { if (!shpBtn) return; shpBtn.innerHTML = ""; shpBtn.appendChild(BS.icon(T.shape, getComputedStyle(shpBtn).color || "#fff", 24)); shpBtn.title = "Geometrik shakllar — " + BS.NAME[T.shape] + " (G)"; }
  function shpOpen(on) { if (!shpPop) return; shpPop.hidden = !on; shpBtn.setAttribute("aria-expanded", on); if (on) shpPop.querySelectorAll(".oq-shp").forEach((b) => b.classList.toggle("on", b.dataset.shape === T.shape)); }
  if (shpPop) {
    shpPop.addEventListener("click", (e) => { const b = e.target.closest(".oq-shp"); if (!b) return; T.shape = b.dataset.shape; store.set("oq_shape", T.shape); shpIcon(); setTool("shape"); shpOpen(false); });
    document.addEventListener("pointerdown", (e) => { if (!shpPop.hidden && !e.target.closest(".oq-shp-pop, .oq-shp-btn")) shpOpen(false); });
  }
  $("oqColors").innerHTML = COLORS.map((c) => `<button type="button" class="oq-c" data-c="${c}" style="background:${c}" title="${c}"></button>`).join("");
  $("oqSizes").innerHTML = SIZES.map((s) => `<button type="button" class="oq-s" data-s="${s}" title="Qalinlik ${s}"><i style="width:${s + 3}px;height:${s + 3}px"></i></button>`).join("");
  function setColor(c) { T.color = c; $("oqColors").querySelectorAll(".oq-c").forEach((b) => b.classList.toggle("on", b.dataset.c === c)); }
  function setSize(s) { T.size = s; $("oqSizes").querySelectorAll(".oq-s").forEach((b) => b.classList.toggle("on", +b.dataset.s === s)); }
  function setTool(t) { T.tool = t; $("oqBar").querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === t)); wrap.style.cursor = t === "text" ? "text" : t === "hand" ? "grab" : "crosshair"; }
  function setBg(m) {
    T.bgMode = m; wrap.dataset.bg = m; wrap.style.backgroundPositionY = light() ? -(B.y * U()) + "px" : ""; $("oqBg").value = m; store.set("oq_bg", m);
    if (light() && T.color === "#ffffff") setColor("#111827");
    if (!light() && T.color === "#111827") setColor("#ffffff");
    if (W) rebuild();
  }
  $("oqColors").addEventListener("click", (e) => { const b = e.target.closest(".oq-c"); if (b) { setColor(b.dataset.c); if (T.tool === "erase") setTool("pen"); } });
  $("oqSizes").addEventListener("click", (e) => { const b = e.target.closest(".oq-s"); if (b) setSize(+b.dataset.s); });
  $("oqBg").addEventListener("change", (e) => setBg(e.target.value));
  $("oqBar").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.act;
    if (a === "shapes") { shpOpen(shpPop.hidden); return; }
    if (b.dataset.tool) setTool(b.dataset.tool);
    if (a === "undo") undo();
    if (a === "redo") redo();
    if (a === "clear" && B.objs.length && confirm("Doskani butunlay tozalaymizmi?")) { B.redo = B.objs.slice().reverse(); B.objs = []; stopMove(); setY(0); rebuild(); }
    if (a === "save") savePng();
    if (a === "full") toggleFull();
  });

  /* o‘lcham */
  function sizeWrap() { resize(); }
  function resize() {
    const r = wrap.getBoundingClientRect();
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    W = Math.max(50, r.width); H = Math.max(50, r.height);
    for (const c of [cv, base]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
    rebuild();
  }
  new ResizeObserver(() => { const r = wrap.getBoundingClientRect(); if (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1) resize(); }).observe(wrap);

  /* chizish */
  function drawObj(c, o, k = DPR, y = B.y) {
    const u = U();
    c.save(); c.scale(k, k); c.translate(0, -y * u);
    c.lineCap = "round"; c.lineJoin = "round";
    // oq qalam yorug‘ fonda, qora qalam qorong‘i fonda ko‘rinmay qolmasin
    const col = light() ? (o.c === "#ffffff" ? "#111827" : o.c) : (o.c === "#111827" ? "#ffffff" : o.c);
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = o.w * u;
    if (o.t === "erase") { c.globalCompositeOperation = "destination-out"; c.strokeStyle = "#000"; }
    if (o.t === "marker") c.globalAlpha = 0.35;
    if (o.t === "pen" || o.t === "erase" || o.t === "marker") {
      const p = o.p;
      c.beginPath();
      if (p.length === 1) { c.arc(p[0][0] * u, p[0][1] * u, o.w * u / 2, 0, 7); c.fill(); }
      else {
        c.moveTo(p[0][0] * u, p[0][1] * u);
        for (let i = 1; i < p.length - 1; i++) {
          const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
          c.quadraticCurveTo(p[i][0] * u, p[i][1] * u, mx * u, my * u);
        }
        const l = p[p.length - 1]; c.lineTo(l[0] * u, l[1] * u); c.stroke();
      }
    } else if (o.t === "text") {
      c.font = `700 ${o.s * u}px system-ui, sans-serif`; c.textBaseline = "top";
      String(o.v).split("\n").forEach((ln, i) => c.fillText(ln, o.x * u, (o.y + i * o.s * 1.25) * u));
    } else {
      const [x1, y1] = o.a, [x2, y2] = o.b;
      c.beginPath();
      if (o.t === "line" || o.t === "arrow") {
        c.moveTo(x1 * u, y1 * u); c.lineTo(x2 * u, y2 * u); c.stroke();
        if (o.t === "arrow") {
          const ang = Math.atan2(y2 - y1, x2 - x1), L = (10 + o.w * 2.2) * u;
          c.beginPath();
          c.moveTo(x2 * u, y2 * u); c.lineTo(x2 * u - L * Math.cos(ang - 0.45), y2 * u - L * Math.sin(ang - 0.45));
          c.moveTo(x2 * u, y2 * u); c.lineTo(x2 * u - L * Math.cos(ang + 0.45), y2 * u - L * Math.sin(ang + 0.45));
          c.stroke();
        }
      } else if (o.t === "rect") { c.strokeRect(Math.min(x1, x2) * u, Math.min(y1, y2) * u, Math.abs(x2 - x1) * u, Math.abs(y2 - y1) * u); }
      else if (o.t === "shape" && window.BoardShapes) {
        window.BoardShapes.draw(c, o.k, Math.min(x1, x2) * u, Math.min(y1, y2) * u, Math.abs(x2 - x1) * u, Math.abs(y2 - y1) * u, o.w * u);
      }
      else if (o.t === "ellipse") {
        c.ellipse((x1 + x2) / 2 * u, (y1 + y2) / 2 * u, Math.abs(x2 - x1) / 2 * u, Math.abs(y2 - y1) / 2 * u, 0, 0, 7); c.stroke();
      }
    }
    c.restore();
  }
  /* yozuvning eng yuqori va eng pastki nuqtasi */
  function span(o) {
    if (o.sp) return o.sp;
    let a, b;
    if (o.p) { a = Infinity; b = -Infinity; for (const q of o.p) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; } }
    else if (o.t === "text") { a = o.y; b = o.y + String(o.v).split("\n").length * o.s * 1.25; }
    else { a = Math.min(o.a[1], o.b[1]); b = Math.max(o.a[1], o.b[1]); }
    const m = o.w * 2 + 30;
    return (o.sp = [a - m, b + m]);
  }
  const viewH = () => H / U();
  function rebuild() {
    const y0 = B.y, y1 = B.y + viewH();
    bg.clearRect(0, 0, base.width, base.height);
    B.objs.forEach((o) => { const q = span(o); if (q[1] >= y0 && q[0] <= y1) drawObj(bg, o); });
    wrap.style.backgroundPositionY = light() ? -(B.y * U()) + "px" : "";
    railState(); show();
  }
  function show() { g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0); if (cur) drawObj(g, cur); }
  function commit(o) { B.objs.push(o); B.redo = []; drawObj(bg, o); show(); }
  function undo() { if (!B.objs.length) return; const o = B.objs.pop(); B.redo.push(o); reveal(o); rebuild(); }
  function redo() { if (!B.redo.length) return; const o = B.redo.pop(); B.objs.push(o); reveal(o); rebuild(); }

  /* ---------- cheksiz doska: pastga va tepaga surish ---------- */
  const rail = $("oqRail"), lever = $("oqLever"), knob = lever.firstElementChild;
  let vel = 0, target = null, raf = 0, last = 0;
  function setY(y) { B.y = Math.max(0, y); }
  function railState() {
    const top = B.y < 0.5;
    rail.querySelectorAll('[data-mv="top"], [data-mv="up"]').forEach((b) => b.classList.toggle("dim", top));
    const n = Math.floor(B.y / viewH() + 0.5) + 1;
    $("oqPage").textContent = n + "-bet";
  }
  function stopMove() { vel = 0; target = null; }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (vel) setY(B.y + vel * dt / U());
    else if (target !== null) {
      const d = target - B.y;
      if (Math.abs(d) * U() < 0.7) { setY(target); target = null; } else setY(B.y + d * Math.min(1, dt * 14));
    }
    rebuild();
    raf = vel || target !== null ? requestAnimationFrame(tick) : 0;
  }
  function run() { finishText(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function moveTo(y) {
    y = Math.max(0, y); vel = 0;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finishText(); target = null; setY(y); rebuild(); return; }
    target = y; run();
  }
  const step = (dir) => moveTo((target === null ? B.y : target) + dir * viewH() * 0.6);
  function panBy(px) { finishText(); stopMove(); setY(B.y + px / U()); rebuild(); }
  function reveal(o) { const [a, b] = span(o); if (b < B.y || a > B.y + viewH()) { stopMove(); setY((a + b) / 2 - viewH() / 2); } }

  /* ▲ ▼: bir bosish — yarim ekrancha, bosib turish — to‘xtovsiz */
  rail.querySelectorAll('[data-mv="up"], [data-mv="down"]').forEach((b) => {
    const dir = b.dataset.mv === "up" ? -1 : 1;
    let tm = 0, held = false;
    b.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      b.setPointerCapture(e.pointerId); held = false; clearTimeout(tm);
      tm = setTimeout(() => { held = true; target = null; vel = dir * 700; run(); }, 300);
    });
    const end = () => { clearTimeout(tm); if (held) stopMove(); };
    b.addEventListener("pointerup", end); b.addEventListener("pointercancel", end); b.addEventListener("lostpointercapture", end);
    b.addEventListener("click", () => { if (held) { held = false; return; } step(dir); });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });
  rail.querySelector('[data-mv="top"]').addEventListener("click", () => moveTo(0));

  /* dastak: qancha ko‘p tortilsa, doska shuncha tez suriladi; qo‘yib yuborilsa o‘rtaga qaytadi */
  let ly = null;
  const pull = (e) => {
    const max = Math.max(12, (lever.clientHeight - knob.offsetHeight) / 2 - 3);
    const d = Math.max(-max, Math.min(max, e.clientY - ly));
    knob.style.transform = `translateY(${d}px)`;
    const k = Math.abs(d) < 4 ? 0 : Math.pow(Math.abs(d) / max, 1.5);
    target = null; vel = Math.sign(d) * k * 1700;
    if (vel) run();
  };
  lever.addEventListener("pointerdown", (e) => { if (e.button > 0) return; e.preventDefault(); lever.setPointerCapture(e.pointerId); ly = e.clientY; lever.classList.add("on"); });
  lever.addEventListener("pointermove", (e) => { if (ly !== null) pull(e); });
  const drop = () => { if (ly === null) return; ly = null; stopMove(); knob.style.transform = ""; lever.classList.remove("on"); };
  lever.addEventListener("pointerup", drop); lever.addEventListener("pointercancel", drop); lever.addEventListener("lostpointercapture", drop);

  /* g‘ildirak: doska to‘liq ko‘ringanda uni suradi, eng tepada yuqoriga — sahifaning o‘zini */
  wrap.addEventListener("wheel", (e) => {
    if (e.ctrlKey || !e.deltaY || (e.deltaY < 0 && B.y <= 0)) return;
    if (!isFull() && wrap.getBoundingClientRect().bottom > window.innerHeight + 4) return;
    e.preventDefault();
    panBy(e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1));
  }, { passive: false });

  const pt = (e) => { const r = cv.getBoundingClientRect(), u = U(); return [+((e.clientX - r.left) / u).toFixed(1), +((e.clientY - r.top) / u + B.y).toFixed(1)]; };
  let activeId = null, startAt = 0, startTouch = false, pan = null;   // pan — qo‘l yoki ikki barmoq bilan surish
  cv.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    if (T.tool === "text") { e.preventDefault(); startText(e); return; }
    if (activeId !== null) {                       // ikkinchi barmoq: darrov qo‘yilsa — surish, kech qolsa — e’tiborsiz (kaft)
      if (cur && startTouch && e.pointerType === "touch" && performance.now() - startAt < 250) { cur = null; pan = { y: lastY }; show(); }
      return;
    }
    stopMove(); startAt = performance.now(); startTouch = e.pointerType === "touch"; lastY = e.clientY;
    if (T.tool === "hand") { e.preventDefault(); cv.setPointerCapture(e.pointerId); activeId = e.pointerId; pan = { y: e.clientY }; wrap.style.cursor = "grabbing"; return; }
    e.preventDefault(); cv.setPointerCapture(e.pointerId); activeId = e.pointerId;
    const p = pt(e), t = T.tool;
    if (t === "pen" || t === "marker" || t === "erase") cur = { t, c: T.color, w: t === "erase" ? T.size * 5 + 10 : t === "marker" ? T.size * 3 + 8 : T.size, p: [p] };
    else cur = { t, c: T.color, w: T.size, a: p, b: p, ...(t === "shape" ? { k: T.shape } : {}) };
    show();
  });
  let lastY = 0;
  cv.addEventListener("pointermove", (e) => {
    if (e.pointerId === activeId) { lastY = e.clientY; if (pan) { const d = pan.y - e.clientY; pan.y = e.clientY; if (d) panBy(d); return; } }
    if (!cur || e.pointerId !== activeId) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (cur.p) {
      for (const ev of evs.length ? evs : [e]) { const p = pt(ev), l = cur.p[cur.p.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.8) cur.p.push(p); }
    } else {
      let p = pt(e);
      if (e.shiftKey && (cur.t === "line" || cur.t === "arrow")) { const dx = p[0] - cur.a[0], dy = p[1] - cur.a[1]; p = Math.abs(dx) > Math.abs(dy) ? [p[0], cur.a[1]] : [cur.a[0], p[1]]; }
      if ((e.shiftKey && (cur.t === "rect" || cur.t === "ellipse" || cur.t === "shape")) || (cur.t === "shape" && window.BoardShapes.SQUARE.has(cur.k))) { const d = Math.max(Math.abs(p[0] - cur.a[0]), Math.abs(p[1] - cur.a[1])); p = [cur.a[0] + Math.sign(p[0] - cur.a[0]) * d, cur.a[1] + Math.sign(p[1] - cur.a[1]) * d]; }
      cur.b = p;
    }
    show();
  });
  function up(e) {
    if (e.pointerId !== activeId) return;
    activeId = null;
    if (pan) { pan = null; if (T.tool === "hand") wrap.style.cursor = "grab"; return; }
    if (!cur) return;
    const o = cur; cur = null;
    if (!o.p && Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) < 2) { show(); return; }
    commit(o);
  }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

  /* matn yozish */
  const tin = $("oqTextIn"); let tpos = null;
  function startText(e) {
    if (!tin.hidden) finishText();
    tpos = pt(e);
    const r = wrap.getBoundingClientRect(), u = U(), fs = (14 + T.size * 3);
    tpos.s = fs;
    tin.style.left = (e.clientX - r.left) + "px"; tin.style.top = (e.clientY - r.top - 6) + "px";
    tin.style.color = T.color; tin.style.fontSize = fs * u + "px";
    tin.value = ""; tin.hidden = false; setTimeout(() => tin.focus(), 0);
  }
  function finishText() {
    if (tin.hidden) return;
    const v = tin.value.trim(); tin.hidden = true; tin.blur();
    if (v && tpos) commit({ t: "text", c: T.color, w: 1, s: tpos.s, x: tpos[0], y: tpos[1], v });
    tpos = null;
  }
  tin.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishText(); } if (e.key === "Escape") { tin.hidden = true; tpos = null; tin.blur(); } e.stopPropagation(); });
  tin.addEventListener("blur", finishText);

  /* har misolning o‘z doskasi */
  function saveBoard() { if (secs[S]) boards.set(itemKey(), B); }
  function loadBoard() {
    finishText(); stopMove();
    B = boards.get(itemKey()) || { objs: [], redo: [], y: 0 };
    sizeWrap();
  }

  /* saqlash: tepadan eng pastki yozuvgacha hammasi bitta rasmda */
  function savePng() {
    finishText();
    const u = U(), end = Math.max(viewH(), ...B.objs.filter((o) => o.t !== "erase").map((o) => span(o)[1]));
    const h = end * u, k = Math.min(DPR, 16000 / h, Math.sqrt(16e6 / (W * h)));
    const mk = () => { const c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(h * k); return c; };
    const ink = mk(), ic = ink.getContext("2d");
    B.objs.forEach((q) => drawObj(ic, q, k, 0));
    const out = mk(), o = out.getContext("2d");
    o.fillStyle = { dark: "#10161a", green: "#1d4a35" }[T.bgMode] || "#fdfdfb"; o.fillRect(0, 0, out.width, out.height);
    o.drawImage(ink, 0, 0);
    const a = document.createElement("a");
    a.download = `oq-toplam-${secs[S].items[I].c}.png`; a.href = out.toDataURL("image/png"); a.click();
  }

  /* to‘liq ekran */
  const board = $("oqBoard");
  const isFull = () => document.fullscreenElement === board || board.classList.contains("fs");
  function toggleFull() {
    if (isFull()) { if (document.fullscreenElement) document.exitFullscreen(); board.classList.remove("fs"); setTimeout(sizeWrap, 60); return; }
    if (board.requestFullscreen) board.requestFullscreen().catch(() => board.classList.add("fs")).then(() => setTimeout(sizeWrap, 60));
    else { board.classList.add("fs"); setTimeout(sizeWrap, 60); }
  }
  document.addEventListener("fullscreenchange", () => setTimeout(sizeWrap, 60));

  /* klaviatura */
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    else if (e.key === "PageDown" || (e.key === "ArrowDown" && (isFull() || e.target === lever))) { e.preventDefault(); step(1); }
    else if (e.key === "PageUp" || (e.key === "ArrowUp" && (isFull() || e.target === lever))) { e.preventDefault(); step(-1); }
    else if (/^[1-6]$/.test(e.key)) choose(+e.key - 1);
    else if (e.key === "Enter") check();
    else if (e.key === "Escape" && board.classList.contains("fs")) toggleFull();
    else if (e.key.toLowerCase() === "g" && shpPop) shpOpen(shpPop.hidden);
    else {
      const m = { p: "pen", m: "marker", e: "erase", l: "line", a: "arrow", r: "rect", o: "ellipse", t: "text", h: "hand" }[e.key.toLowerCase()];
      if (m) setTool(m); else if (e.key.toLowerCase() === "f") toggleFull();
    }
  });

  /* boshlash */
  if (shpBtn) shpIcon();
  setTool("pen"); setSize(4); setColor("#ffffff"); setBg(T.bgMode);
  let si = 0, ii = 0;
  const h = decodeURIComponent(location.hash.slice(1)).match(/^([\w.-]+)\/(\d+)$/);
  const pos = h ? [h[1], +h[2] - 1] : store.get("oq_pos", null);
  if (pos) { const k = secs.findIndex((s) => s.id === pos[0]); if (k >= 0) { si = k; ii = pos[1] || 0; } }
  S = -1; renderToc(); S = si; go(si, ii);
  window.addEventListener("hashchange", () => {
    const m = decodeURIComponent(location.hash.slice(1)).match(/^([\w.-]+)\/(\d+)$/);
    if (!m) return;
    const k = secs.findIndex((s) => s.id === m[1]);
    if (k >= 0 && (k !== S || +m[2] - 1 !== I)) go(k, +m[2] - 1);
  });
})();
