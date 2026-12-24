/* Dizayn tizimi: ikonka, yuqori va pastki panel, mavzu, qidiruv, dialog, xabar, tab, oflayn holat.
   Sahifada: <body class="ds" data-page="index.html">, <i data-i="home"></i>, window.DS */
(() => {
  "use strict";
  const root = document.documentElement, body = document.body, D = window.CENTER_DATA || {};
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${(window.DS_ICONS || {})[n] || ""}</svg>`;
  const paint = (el = document) => el.querySelectorAll("i[data-i]").forEach((e) => { e.outerHTML = icon(e.dataset.i, e.className); });
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

  // [manzil, ikonka, nom, izoh, qidiruv so'zlari]
  const PAGES = [
    ["index.html", "home", "Bosh sahifa", "Markaz haqida", "asosiy bosh"],
    ["amaliy.html", "flask", "Amaliy darslar", "Mavzular, jonli tajribalar va testlar", "dars mavzu matematika fizika kimyo tarix biologiya informatika algebra geometriya"],
    ["games.html", "game", "O‘yinlar", "Yakka yoki sinfdosh bilan", "oyin shaxmat shashka zakovat poyga sirli quti"],
    ["kurslar.html", "cap", "Kurslar", "Narxlar, dars vaqtlari, anketa", "narx jadval yozilish anketa matematika ona tili mental arifmetika"],
    ["sertifikat.html", "award", "Milliy sertifikat: matematika", "Imtihon simulyatori", "milliy sertifikat test imtihon"],
    ["onatili-sertifikat.html", "award", "Milliy sertifikat: ona tili", "Imtihon simulyatori", "milliy sertifikat adabiyot test imtihon"],
    ["vlab.html", "atom", "Virtual laboratoriya", "Kimyo tajribalarini xavfsiz bajaring", "kimyo laboratoriya tajriba"],
    ["togarak.html", "bulb", "Nega? Nimaga? Qanday?", "Jonli tajribalar to‘garagi", "togarak tajriba savol"],
    ["competitions.html", "trophy", "Musobaqalar", "Sinflar jangi va turnirlar", "musobaqa tanlov turnir bellashuv"],
    ["jadidlar.html", "flame", "Jadidlar", "Ma’rifatparvar bobolarimiz", "jadid tarix behbudiy"],
    ["ranking.html", "chart", "Reyting", "Yulduzlar jadvali", "reyting yulduz"],
    ["shop.html", "bag", "Sovg‘alar do‘koni", "Yulduzlarni sovg‘aga almashtirish", "dokon sovga"],
    ["profile.html", "user", "Profil", "Hisob, yulduzlar va natijalar", "profil kirish hisob royxat"],
    ["contact.html", "phone", "Aloqa", "Telefon, Telegram va manzil", "aloqa telefon telegram manzil boglanish"]
  ];
  // Eski sahifalarda panel alohida .ds qobiqda turadi: sahifaning o‘z uslubiga tegmaydi
  const skin = root.classList.contains("yangi"), shell = () => { const e = document.createElement("div"); e.className = "ds"; e.style.display = "contents"; return e; };
  let host = body; if (skin) { const a = shell(); host = shell(); body.prepend(a); body.append(host); host.first = a; }
  const HOME = skin || store("sofi_yangi") === "1" ? "yangi.html" : "index.html";
  const here = body.dataset.page || location.pathname.split("/").pop() || "index.html";
  const cur = (u) => (u === here ? ' aria-current="page"' : "");
  const link = ([u, ic, t, s], extra = "") => `<a href="${u}"${cur(u)}${extra}><span class="ic">${icon(ic)}</span><span><b>${t}</b><small>${s}</small></span>${icon("chev")}</a>`;

  // ---------- Panellar ----------
  const top = document.createElement("header");
  top.className = "top";
  top.innerHTML = `<div class="offline" role="status">${icon("off")} Internet yo‘q. Saqlangan sahifalar ishlayveradi.</div>
    <div class="wrap-ds top-in">
      <a class="logo" href="${HOME}"><img src="assets/markaz-logo-sm.jpg" alt="" width="42" height="42"><span>So‘fi Ollohyor<small>o‘quv markazi</small></span></a>
      <nav aria-label="Asosiy menyu">${[1, 2, 3, 8].map((i) => `<a href="${PAGES[i][0]}"${cur(PAGES[i][0])}>${PAGES[i][2]}</a>`).join("")}<button type="button" data-ds="more" aria-haspopup="dialog">Yana ${icon("down")}</button></nav>
      <span class="top-x"></span><button type="button" class="b quiet icon" data-ds="find" aria-label="Qidirish">${icon("search")}</button>
      <button type="button" class="b quiet icon" data-ds="mode"></button>
      <a class="b icon call" href="tel:${esc(D.phone || "+998990616472")}" aria-label="Qo‘ng‘iroq qilish">${icon("phone")}<span>Bog‘lanish</span></a>
    </div>`;
  const dock = document.createElement("nav");
  dock.className = "dock"; dock.setAttribute("aria-label", "Pastki menyu");
  dock.innerHTML = [["index.html", "home", "Asosiy"], ["amaliy.html", "flask", "Darslar"], ["games.html", "game", "O‘yinlar"], ["kurslar.html", "cap", "Kurslar"]]
    .map(([u, ic, t]) => `<a href="${u === "index.html" ? HOME : u}"${cur(u)}><span>${icon(ic)}</span>${t}</a>`).join("") + `<button type="button" data-ds="more" aria-haspopup="dialog"><span>${icon("more")}</span>Yana</button>`;
  (host.first || body).prepend(top); host.append(dock);
  const edge = () => top.classList.toggle("on", scrollY > 8);
  addEventListener("scroll", edge, { passive: true }); edge();

  // ---------- Mavzu ----------
  const dark = () => root.dataset.mode === "dark";
  const modeBtn = top.querySelector('[data-ds="mode"]');
  function setMode(m, keep) {
    root.dataset.mode = m; if (skin) { if (m === "dark") delete root.dataset.theme; else root.dataset.theme = "white"; } if (keep) store("sofi_mode", m);
    modeBtn.innerHTML = icon(dark() ? "sun" : "moon"); modeBtn.setAttribute("aria-label", dark() ? "Yorug‘ rejimga o‘tish" : "Tungi rejimga o‘tish");
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark() ? "#08110f" : "#f4f7f8";
  }
  setMode(root.dataset.mode || "light");

  // ---------- Dialog ----------
  function dialog(html, cls = "") {
    const d = document.createElement("dialog"); d.className = cls; d.innerHTML = html;
    host.append(d); d.showModal();
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => d.remove());
    return d;
  }
  const confirm = ({ title, text, ok = "Tasdiqlash", danger }) => new Promise((res) => {
    const d = dialog(`<div class="dlg"><h3>${esc(title)}</h3><p class="small">${esc(text)}</p><div class="dlg-act"><button class="b sec" data-close type="button">Bekor qilish</button><button class="b ${danger ? "danger" : ""}" data-ok type="button">${esc(ok)}</button></div></div>`);
    let yes = false; d.setAttribute("aria-label", title);
    d.querySelector("[data-ok]").onclick = () => { yes = true; d.close(); };
    d.addEventListener("close", () => res(yes));
  });
  function more() {
    const d = dialog(`<div class="dlg"><div class="dlg-top"><h3>Barcha bo‘limlar</h3><button class="b quiet icon" data-close type="button" aria-label="Yopish">${icon("x")}</button></div><div class="links">${PAGES.slice(4).map((p) => link(p)).join("")}${store("sofi_yangi") === "1" ? `<a href="index.html?yangi=0"><span class="ic">${icon("back")}</span><span><b>Eski ko‘rinishga qaytish</b><small>Yangi dizaynni shu qurilmada o‘chirish</small></span>${icon("chev")}</a>` : ""}</div></div>`, "sheet");
    d.setAttribute("aria-label", "Barcha bo‘limlar");
  }

  // ---------- Qidiruv ----------
  const norm = (s) => String(s).toLowerCase().replace(/[‘’ʻʼ'`]/g, "");
  function find() {
    if (document.querySelector("dialog.find")) return;
    const d = dialog(`<div class="find-in">${icon("search")}<input type="search" placeholder="Bo‘lim yoki fan nomi" aria-label="Saytdan qidirish" autocomplete="off" enterkeyhint="go"><button class="b quiet icon" data-close type="button" aria-label="Yopish">${icon("x")}</button></div><div class="find-list links" aria-live="polite"></div>`, "find");
    d.setAttribute("aria-label", "Qidirish");
    const q = d.querySelector("input"), list = d.querySelector(".find-list"); let at = 0;
    const mark = () => [...list.querySelectorAll("a")].forEach((a, i) => { a.classList.toggle("sel", i === at); if (i === at) a.scrollIntoView({ block: "nearest" }); });
    const draw = () => {
      const w = norm(q.value).trim().split(/\s+/).filter(Boolean), hit = PAGES.filter((p) => w.every((x) => norm(p.slice(2).join(" ")).includes(x)));
      at = 0;
      list.innerHTML = hit.length ? hit.map((p) => link(p)).join("") : `<div class="state"><span class="ic">${icon("search")}</span><h3>“${esc(q.value)}” topilmadi</h3><p>Fan nomini yozib ko‘ring: matematika, kimyo, tarix.</p><button class="b sec sm" type="button" data-clear>Qidiruvni tozalash</button></div>`;
      mark();
    };
    q.addEventListener("input", draw);
    list.addEventListener("click", (e) => { if (e.target.closest("[data-clear]")) { q.value = ""; draw(); q.focus(); } });
    q.addEventListener("keydown", (e) => {
      const n = list.querySelectorAll("a").length;
      if (!n) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + n) % n; mark(); }
      if (e.key === "Enter") { e.preventDefault(); list.querySelectorAll("a")[at].click(); }
    });
    draw(); q.focus();
  }
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); find(); } });

  // ---------- Xabar ----------
  const box = document.createElement("div"); box.className = "toasts"; box.setAttribute("role", "status"); host.append(box);
  function toast(text, ic = "ok") {
    const t = document.createElement("div"); t.className = "toast-ds"; t.innerHTML = icon(ic) + `<span>${esc(text)}</span>`;
    box.append(t); while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { t.classList.add("bye"); setTimeout(() => t.remove(), 220); }, 3600);
  }

  // ---------- Tab: <div class="tabs" role="tablist"><button role="tab" aria-controls="id"> ----------
  function tabs(el, on) {
    const all = [...el.querySelectorAll('[role="tab"]')];
    const pick = (b, focus) => {
      all.forEach((x) => { const y = x === b; x.setAttribute("aria-selected", y); x.tabIndex = y ? 0 : -1; const p = document.getElementById(x.getAttribute("aria-controls")); if (p && !on) p.hidden = !y; });
      if (focus) b.focus(); if (on) on(b);
    };
    el.addEventListener("click", (e) => { const b = e.target.closest('[role="tab"]'); if (b) pick(b); });
    el.addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(all[(all.indexOf(document.activeElement) + k + all.length) % all.length], true); } });
    pick(all.find((b) => b.getAttribute("aria-selected") === "true") || all[0]);
  }

  const net = () => root.classList.toggle("is-off", !navigator.onLine);
  addEventListener("online", () => { net(); toast("Internet qaytdi"); }); addEventListener("offline", net); net();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ds]"); if (!b) return;
    ({ more, find, mode: () => setMode(dark() ? "light" : "dark", true) })[b.dataset.ds]?.();
  });
  paint();
  window.DS = { icon, paint, esc, toast, dialog, confirm, tabs, find, setMode, store };
})();
