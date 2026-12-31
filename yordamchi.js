/* Aqlvoy — So‘fi Ollohyor markazining 3D yordamchi roboti.
   - Sahifa burchagida turadi (three.js bilan chizilgan, rasm yuklanmaydi).
   - Harakatlar: qo‘l silkitish, sakrash, qarsak, kulish, «zo‘r» belgisi, ko‘rsatish, o‘ylash, raqs, aylanish.
   - Yangi foydalanuvchiga saytni sahifama-sahifa ko‘rsatadi (Oldingi / Keyingi).
   - Tayyor savollarga avtomatik javob beradi; yozilgan savolni kalit so‘zlar bo‘yicha topadi.
   - Har bir tushuntirishni ovozli ham aytadi (assets/aqlvoy/*.mp3, oldindan yozib olingan; 🔊/🔇 tugmasi). */
(() => {
  "use strict";
  if (window.__sofiBot) return;
  window.__sofiBot = 1;

  const D = window.CENTER_DATA || {};
  const PAGE = location.pathname.split("/").pop() || "index.html";
  const LITE = document.documentElement.classList.contains("lite");
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAME = "Aqlvoy";
  const PHONE = D.phone || "+998990616472";
  const TG = D.telegram || "https://t.me/sufi_ollohyor_uquv_markaz";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) { /* maxfiy rejim */ } return null; };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ===================== Sayt bo‘ylab sayohat =====================
  const TOUR = [
    { p: "index.html", s: null, a: "wave", t: `Assalomu alaykum! 👋 Men — <b>${NAME}</b>, So‘fi Ollohyor markazining yordamchisiman. Keling, saytni birga ko‘rib chiqamiz! Pastdagi <b>«Keyingi»</b> tugmasini bosing.` },
    { p: "index.html", s: ".h-actions", a: "point", t: "Farzandingizni darsga yozdirish uchun shu tugma orqali qo‘ng‘iroq qiling yoki Telegram kanalimizga qo‘shiling." },
    { p: "index.html", s: ".h-trust", a: "thumbs", t: `Markazimizda <b>${D.studentsCount || 100}+ o‘quvchi</b> va <b>${D.teachersCount || 5} ustoz</b> bor. Biz bilan siz ham shu oilaning bir qismisiz!` },
    { p: "index.html", s: ".sx-elon", a: "laugh", t: "Bu yerda <b>e’lonlar</b> chiqadi. Hozir Amaliy darslarda «Sirli xato» o‘yini bor — xatoni topsangiz, yulduz olasiz!" },
    { p: "index.html", s: "#pfHour", a: "think", t: "«<b>O‘zim uchun 1 soat</b>» — kuniga bir soatni o‘qishga ajrating. Taymerni bosing va telefonni chetga qo‘ying." },
    { p: "index.html", s: ".h-path", a: "point", t: "Markazga qo‘shilish 4 qadamda: ro‘yxatdan o‘tish → darslar → har qadamda o‘sish → natija va mukofot." },
    { p: "index.html", s: "#homeSubjects", a: "clap", t: "Bizning fanlar. Har bir fan bo‘yicha tajribali ustozlar dars beradi." },
    { p: "index.html", s: ".h-platform", a: "jump", t: "Darsdan tashqari ham o‘rganasiz: amaliy darslar, bilim o‘yinlari, reyting va sovg‘alar do‘koni." },
    { p: "index.html", s: "#bottomNav", a: "point", t: "Pastdagi menyu — saytning asosiy yo‘llari. Istalgan bo‘limga bir bosishda o‘tasiz. Endi ularni birma-bir ko‘ramiz!" },
    { p: "kurslar.html", s: ".ks-hero", a: "wave", t: "Bu — <b>Kurslar</b> sahifasi. Matematika, Ona tili va Mental arifmetika kurslari shu yerda." },
    { p: "kurslar.html", s: ".ks-actions", a: "point", t: "Kursga yozilish uchun <b>«Anketa to‘ldirish»</b>ni bosing. Telegram’da anketa tayyor holda ochiladi — siz faqat «Yuborish»ni bosasiz." },
    { p: "kurslar.html", s: "#jadval", a: "think", t: "Dars jadvali: qaysi kun, soat nechada dars bo‘lishi shu yerda yozilgan." },
    { p: "games.html", s: ".g-hero", a: "jump", t: "<b>O‘yinlar!</b> Bilimlar poygasi, Sirli quti, Matematika Master… O‘ynab, bilimingizni sinang!" },
    { p: "games.html", s: ".g-grid", a: "clap", t: "O‘yinni tanlang va sinfdoshlaringiz bilan onlayn bellashing." },
    { p: "ranking.html", s: ".rk-stage", a: "clap", t: "<b>Reyting</b>: eng ko‘p yulduz to‘plaganlar shu shohsupada turadi!" },
    { p: "ranking.html", s: ".rk-search", a: "point", t: "Ismingizni yozib, reytingdagi o‘rningizni bilib oling." },
    { p: "shop.html", s: ".sh-hero", a: "laugh", t: "<b>Sovg‘alar do‘koni</b> — to‘plagan yulduzlaringizni sovg‘alarga almashtirasiz!" },
    { p: "shop.html", s: "#walletBtn", a: "point", t: "Bu tugmada nechta yulduzingiz borligini ko‘rasiz." },
    { p: "amaliy.html", s: "#amaliyApp", a: "think", t: "<b>Amaliy darslar</b>: har bir mavzu tushuntirish va mashqlar bilan. «Sirli xato»larni ham shu yerdan qidirasiz." },
    { p: "competitions.html", s: ".ar-hero", a: "jump", t: "<b>Musobaqalar</b>: kunlik savollar, sinflar jangi va sovrinlar." },
    { p: "profile.html", s: ".kw-roles, .pf-hero, #pfApp", a: "wave", t: "Va eng muhimi — <b>Profil</b>! Shu yerda Google orqali bir bosishda ro‘yxatdan o‘tasiz: o‘quvchi, o‘qituvchi yoki ota-ona sifatida." },
    { p: "profile.html", s: null, a: "dance", t: "Tabriklayman! 🎉 Endi saytni yaxshi bilasiz. Savolingiz bo‘lsa — menga bosing, javob beraman!", end: true }
  ];

  // ===================== Tayyor savollar =====================
  const FAQ = [
    { q: "Qanday ro‘yxatdan o‘taman?", k: ["royxat", "ro'yxat", "registr", "kiraman", "kirish", "akkaunt", "hisob", "google", "login", "otaman"], a: "wave",
      t: "Pastki menyudagi <b>«Profil»</b> bo‘limiga o‘ting va <b>«Google bilan davom etish»</b> tugmasini bosing. Keyin kim ekaningizni (o‘quvchi, o‘qituvchi yoki ota-ona) tanlab, sinf va fanlarni belgilaysiz — tamom! Parol o‘ylab topish shart emas.",
      l: [["👤 Ro‘yxatdan o‘tish", "profile.html"]] },
    { q: "Kursga qanday yozilaman?", k: ["kurs", "yozil", "anketa", "qatnash", "qabul"], a: "point",
      t: `<b>«Kurslar»</b> sahifasida kerakli kursni tanlab, <b>«Anketa to‘ldirish»</b>ni bosing. Ism, sinf va telefonni yozasiz — Telegram’da anketa tayyor holda ochiladi, faqat «Yuborish»ni bosasiz. Yoki qo‘ng‘iroq qiling: <b>${PHONE.replace(/(\+998)(\d\d)(\d{3})(\d\d)(\d\d)/, "$1 $2 $3 $4 $5")}</b>.`,
      l: [["📚 Kurslar", "kurslar.html"], ["📞 Qo‘ng‘iroq", "tel:" + PHONE]] },
    { q: "Kurslar narxi qancha?", k: ["narx", "pul", "tolov", "to'lov", "qancha", "som", "so'm", "arzon"], a: "thumbs",
      t: "Matematika (repetitor) va Ona tili — har biri <b>oyiga 100 000 so‘m</b>. Mental arifmetika narxini anketa yuborib yoki qo‘ng‘iroq qilib bilib oling.",
      l: [["📚 Kurslar", "kurslar.html"]] },
    { q: "Darslar qachon bo‘ladi?", k: ["qachon", "jadval", "soat", "kun", "vaqt", "seshanba", "yakshanba"], a: "think",
      t: "Matematika: <b>seshanba</b> 09:30–10:30, <b>payshanba</b> 09:30–11:00, <b>yakshanba</b> 10:00–12:00. Ona tili: <b>yakshanba</b> 10:00–12:00.",
      l: [["🗓️ Dars jadvali", "kurslar.html#jadval"]] },
    { q: "Markaz qayerda joylashgan?", k: ["qayer", "manzil", "joy", "adres", "mo'ljal", "moljal", "bino"], a: "point",
      t: `📍 ${esc(D.address || "Oltinsoy tumani, 68-maktab binosi")}.`,
      l: [["☎️ Aloqa", "contact.html"]] },
    { q: "Yulduzlarni qanday yig‘aman?", k: ["yulduz", "ball", "star", "yig'", "yig", "ochko"], a: "jump",
      t: "Yulduzlar: darsdagi faollik, ustoz beradigan yulduzlar, kunlik savol <b>musobaqasi</b> va Amaliy darslardagi «Sirli xato».",
      l: [["🏅 Musobaqalar", "competitions.html"], ["🧪 Amaliy", "amaliy.html"]] },
    { q: "Yulduzlarni nimaga almashtiraman?", k: ["sovg", "dokon", "do'kon", "almash", "shop", "sovrin", "mukofot"], a: "laugh",
      t: "<b>Sovg‘alar do‘koni</b>da! Sovg‘ani tanlab, to‘plagan yulduzlaringizga almashtirasiz.",
      l: [["🎁 Do‘kon", "shop.html"]] },
    { q: "Reytingda o‘rnimni qanday ko‘raman?", k: ["reyting", "orin", "o'rin", "nechanchi", "birinchi", "top"], a: "clap",
      t: "<b>«Reyting»</b> sahifasini oching va qidiruvga ismingizni yozing — o‘rningiz va yulduzlaringiz chiqadi.",
      l: [["🏆 Reyting", "ranking.html"]] },
    { q: "Parolimni unutdim", k: ["parol", "unut", "esimda", "kod"], a: "think",
      t: "Markaz o‘quvchilari parolni ustozidan yoki markaz rahbaridan so‘raydi. Eng osoni — <b>Google orqali kiring</b>, keyin «Hisobim»da eski akkauntingizni bog‘lang.",
      l: [["👤 Profil", "profile.html"], ["✈️ Telegram", TG]] },
    { q: "O‘qituvchi sifatida qanday qo‘shilaman?", k: ["oqituvchi", "o'qituvchi", "ustoz", "teacher", "dars ber", "muallim"], a: "thumbs",
      t: "Profil → <b>Google bilan davom etish</b> → «O‘qituvchi»ni tanlang, fan va maktabingizni yozing. So‘rovingizni admin ko‘rib chiqadi; tasdiqlangach, sinf ochish va vazifa berish imkoni ochiladi.",
      l: [["👨‍🏫 Ro‘yxatdan o‘tish", "profile.html"]] },
    { q: "Ota-ona sifatida nima qila olaman?", k: ["ota", "ona", "farzand", "bola", "qizim", "o'g'lim", "oglim"], a: "wave",
      t: "«<b>Reyting</b>»da farzandingiz yulduzlari va o‘rnini ko‘rasiz. Profil → Google → «Ota-ona» orqali ro‘yxatdan o‘tsangiz, unga mos kurslarni ko‘rsatamiz.",
      l: [["🏆 Reyting", "ranking.html"], ["👪 Ro‘yxatdan o‘tish", "profile.html"]] },
    { q: "Sertifikat sinovlari bormi?", k: ["sertifikat", "imtihon", "test", "sinov", "milliy", "xalqaro"], a: "clap",
      t: "Ha! Milliy sertifikat uslubidagi <b>sinov testlari</b> (matematika, ona tili) va xalqaro baholash uslubidagi mashqlar bor.",
      l: [["📜 Sinov testlari", "sertifikat.html"], ["🌍 Xalqaro", "xalqaro.html"]] },
    { q: "Ilovani qanday o‘rnataman?", k: ["ilova", "ornat", "o'rnat", "yukla", "app", "play", "telefonga"], a: "jump",
      t: "Bosh sahifaning pastidagi <b>«📲 Ilovani o‘rnatish»</b> tugmasini bosing yoki brauzer menyusidan «Bosh ekranga qo‘shish»ni tanlang. Ilova internetsiz ham ishlaydi!" },
    { q: "Markaz bilan bog‘lanish", k: ["telefon", "aloqa", "bog'lan", "boglan", "telegram", "raqam", "instagram", "yozish"], a: "wave",
      t: `📞 <b>${PHONE.replace(/(\+998)(\d\d)(\d{3})(\d\d)(\d\d)/, "$1 $2 $3 $4 $5")}</b> — qo‘ng‘iroq qiling yoki Telegram’da yozing.`,
      l: [["📞 Qo‘ng‘iroq", "tel:" + PHONE], ["✈️ Telegram", TG], ["☎️ Aloqa", "contact.html"]] },
    { q: "Sen kimsan?", k: ["kimsan", "isming", "robot", "aqlvoy", "bilimbot", "sen kim", "nimasan"], a: "laugh",
      t: `Men — <b>${NAME}</b> 🤖, markazning raqamli yordamchisiman. Saytni ko‘rsataman va savollaringizga javob beraman. Qarsak chalish, sakrash va raqsga tushishni ham bilaman!` }
  ];

  const pad2 = (n) => String(n).padStart(2, "0");
  TOUR.forEach((s, i) => (s.v = "t" + pad2(i)));
  FAQ.forEach((f, i) => (f.v = "f" + pad2(i)));
  const PAGE_VOICE = { "index.html": "p-index" };

  const PAGE_HELP = {
    "index.html": "Bu — <b>bosh sahifa</b>: markaz haqida, e’lonlar, fanlar va raqamli platforma.",
    "kurslar.html": "Bu — <b>Kurslar</b>: kurs narxlari, dars jadvali va anketa orqali yozilish.",
    "games.html": "Bu — <b>O‘yinlar</b>: bilim o‘yinlarida sinfdoshlar bilan bellashasiz.",
    "ranking.html": "Bu — <b>Reyting</b>: kim qancha yulduz to‘plagani. Qidiruvga ismingizni yozing.",
    "shop.html": "Bu — <b>Sovg‘alar do‘koni</b>: yulduzlarni sovg‘alarga almashtirasiz.",
    "amaliy.html": "Bu — <b>Amaliy darslar</b>: mavzular, tushuntirishlar, mashqlar va «Sirli xato».",
    "competitions.html": "Bu — <b>Musobaqalar</b>: kunlik savollar va bellashuvlar.",
    "jadidlar.html": "Bu — <b>Jadidlar</b>: ma’rifatparvar bobolarimiz hayoti va merosi.",
    "contact.html": "Bu — <b>Aloqa</b>: telefon, Telegram, Instagram va manzil.",
    "profile.html": "Bu — <b>Profil</b>: ro‘yxatdan o‘tish, yulduzlaringiz va natijalaringiz.",
    "hisob.html": "Bu — <b>Hisobim</b>: Google hisobingiz, rolingiz va ma’lumotlaringiz."
  };

  // ===================== Oyna (HTML) =====================
  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = "yordamchi.css?v=4";
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "sb" + (ls("sofi_bot_min") === "1" ? " min" : "");
  box.id = "sofiBot";
  box.innerHTML = `
    <div class="sb-bubble" hidden role="dialog" aria-label="${NAME} — yordamchi">
      <div class="sb-head"><span class="sb-ava">🤖</span><span class="sb-who"><b>${NAME}</b><small><i></i> onlayn · yordamchi</small></span>
        <button type="button" class="sb-hb" data-h="tour" title="Saytni ko‘rsat" aria-label="Saytni ko‘rsat">🧭</button>
        <button type="button" class="sb-hb" data-h="snd" title="Ovoz" aria-label="Ovozni o‘chirish/yoqish">🔊</button>
        <button type="button" class="sb-hb" data-h="fun" title="Harakat qil" aria-label="Harakat qil">🎭</button>
        <button type="button" class="sb-hb" data-h="hide" title="Yashirish" aria-label="Yashirish">🙈</button>
        <button type="button" class="sb-x" aria-label="Yopish">✕</button></div>
      <div class="sb-log" aria-live="polite"></div>
      <div class="sb-chips"></div>
      <div class="sb-nav" hidden><button type="button" class="sb-prev">◀ Oldingi</button><span class="sb-step"></span><button type="button" class="sb-next">Keyingi ▶</button></div>
      <form class="sb-ask"><input type="text" maxlength="160" placeholder="Savolingizni yozing…" aria-label="Savol" enterkeyhint="send"><button type="submit" aria-label="Yuborish">➤</button></form>
    </div>
    <button type="button" class="sb-bot" aria-label="${NAME} yordamchisini ochish"><img class="sb-still" src="assets/aqlvoy-uxlaydi.webp" alt="" width="92" height="112" loading="lazy"><canvas></canvas><span class="sb-ping" hidden></span></button>
    <span class="sb-z" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
    <button type="button" class="sb-tab" aria-label="${NAME}ni qaytarish">🤖</button>`;
  document.body.appendChild(box);
  const spot = document.createElement("div");
  spot.className = "sb-spot"; spot.hidden = true;
  document.body.appendChild(spot);

  const $ = (s) => box.querySelector(s);
  const bubble = $(".sb-bubble"), log = $(".sb-log"), chips = $(".sb-chips"), nav = $(".sb-nav");
  const ask = $(".sb-ask"), input = ask.querySelector("input");

  // ----- Chat: xabarlar tarixi (shu brauzer oynasida sahifadan sahifaga saqlanadi) -----
  const HKEY = "sofi_bot_chat";
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(HKEY)) || []; } catch (e) { history = []; }
  const saveHist = () => { try { sessionStorage.setItem(HKEY, JSON.stringify(history.slice(-30))); } catch (e) { /* bo'sh */ } };
  let mode = "chat", typingTimer = 0, queue = Promise.resolve();
  const linksHtml = (l) => l && l.length ? `<span class="sb-links">${l.map(([t, h]) => `<a href="${esc(h)}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`).join("")}</span>` : "";
  const scrollEnd = () => { log.scrollTop = log.scrollHeight; };
  function addMsg(who, html) {
    const m = document.createElement("div");
    m.className = "sb-m " + who; m.innerHTML = html; log.appendChild(m); scrollEnd(); return m;
  }
  function renderHistory() { log.innerHTML = ""; history.forEach((h) => addMsg(h.w, h.h)); }
  function typeInto(el, html, done) {
    clearInterval(typingTimer);
    if (LITE || REDUCE) { el.innerHTML = html; scrollEnd(); done && done(); return; }
    const parts = html.split(/(<[^>]+>)/);
    let out = "", i = 0, j = 0;
    typingTimer = setInterval(() => {
      for (let n = 0; n < 3; n++) {
        while (i < parts.length && parts[i].startsWith("<")) out += parts[i++];
        if (i >= parts.length) { clearInterval(typingTimer); el.innerHTML = html; scrollEnd(); done && done(); return; }
        out += parts[i][j++] || "";
        if (j >= parts[i].length) { i++; j = 0; }
      }
      el.innerHTML = out; scrollEnd();
    }, 16);
  }
  // ----- Ovoz: har bir tushuntirish oldindan yozib olingan bola ovozida aytiladi -----
  let muted = ls("sofi_bot_mute") === "1", audio = null;
  const sndBtn = $('[data-h="snd"]');
  const showSnd = () => { sndBtn.textContent = muted ? "🔇" : "🔊"; sndBtn.title = muted ? "Ovozni yoqish" : "Ovozni o‘chirish"; };
  showSnd();
  function hush() { if (audio) { audio.pause(); audio = null; } }
  function voice(id) {
    hush();
    if (!id || muted) return;
    const a = new Audio("assets/aqlvoy/" + id + ".mp3");
    audio = a;
    a.addEventListener("loadedmetadata", () => { if (audio === a && isFinite(a.duration)) talk(a.duration); });
    a.addEventListener("ended", () => { if (audio === a) audio = null; });
    const pr = a.play();
    if (pr && pr.catch) pr.catch(() => { if (audio === a) audio = null; }); // brauzer ruxsat bermasa — jim
  }
  // Robot gapiradi. tour: true — sayohat rejimi (bitta xabar, tarixga yozilmaydi)
  function say(html, anim, opt = {}) {
    if (sleeping) wake(true);
    clearTimeout(sleepTimer);
    bubble.hidden = false;
    if (anim) play(anim);
    talk(Math.min(4, html.replace(/<[^>]+>/g, "").length / 45));
    const full = html + linksHtml(opt.links);
    if (opt.tour) { voice(opt.v); log.innerHTML = ""; typeInto(addMsg("bot", ""), full); return; }
    history.push({ w: "bot", h: full }); saveHist();
    queue = queue.then(() => new Promise((res) => {
      const m = addMsg("bot typing", "<i></i><i></i><i></i>");
      setTimeout(() => { m.className = "sb-m bot"; voice(opt.v); typeInto(m, full, res); }, opt.fast ? 150 : 550);
    }));
  }
  function userSay(text) { const h = esc(text); history.push({ w: "me", h }); saveHist(); addMsg("me", h); }

  const chip = (label, fn, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "sb-chip " + cls; b.innerHTML = label; b.onclick = fn; return b; };
  function setChips(list) { chips.innerHTML = ""; list.forEach((c) => chips.appendChild(c)); chips.scrollLeft = 0; }
  function close() { bubble.hidden = true; endSpot(); clearInterval(typingTimer); hush(); napLater(15000); }

  // ----- Uyqu: ish tugagach robot burchakda faqat boshi ko'rinib uxlab turadi -----
  let sleeping = false, sleepTimer = 0, sleptAt = 0;
  function sleep() {
    clearTimeout(sleepTimer);
    if (step >= 0 || box.classList.contains("min")) return;
    bubble.hidden = true; endSpot(); clearInterval(typingTimer); hush();
    sleeping = true; sleptAt = performance.now(); anim = null; box.classList.add("sleep");
  }
  function wake(quiet) {
    if (!sleeping) return;
    sleeping = false; box.classList.remove("sleep"); need3D(); startLoop();
    if (!quiet) play("wake");
  }
  function napLater(ms) { clearTimeout(sleepTimer); sleepTimer = setTimeout(() => { if (bubble.hidden && step < 0) sleep(); }, ms); }

  // ----- Chat oynasi -----
  function suggest() {
    const list = FAQ.map((f) => chip(esc(f.q), () => askFaq(f)));
    if (PAGE_HELP[PAGE]) list.unshift(chip("📄 Bu sahifa nima?", () => { userSay("Bu sahifa nima?"); say(PAGE_HELP[PAGE], "point", { v: PAGE_VOICE[PAGE] }); }, "alt"));
    setChips(list);
  }
  function openChat(greet, gv) {
    mode = "chat"; endSpot();
    nav.hidden = true; ask.hidden = false; bubble.hidden = false;
    renderHistory(); suggest();
    if (greet) say(greet, "wave", { v: gv });
    else if (!history.length) say("Salom! 👋 Men — <b>" + NAME + "</b>. Pastdagi tayyor savollardan birini tanlang yoki savolingizni o‘zingiz yozing 👇", "wave", { v: "hello" });
    else play("wave");
  }
  const menu = () => openChat();
  function askFaq(f) { userSay(f.q); answer(f); }
  function answer(f) { say(f.t, f.a, { links: f.l, v: f.v }); }
  const norm = (s) => String(s).toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, " ").trim();
  ask.onsubmit = (e) => {
    e.preventDefault();
    const raw = input.value.trim(); if (!raw) return;
    const q = norm(raw);
    input.value = "";
    userSay(raw);
    const flat = q.replace(/'/g, "");
    let best = null, score = 0;
    FAQ.forEach((f) => {
      const s = f.k.reduce((a, k) => a + (q.includes(k) || flat.includes(k.replace(/'/g, "")) ? k.length : 0), 0);
      if (s > score) { score = s; best = f; }
    });
    if (/salom|assalom|hayrli|qalay|yaxshimi/.test(flat) && score < 4) return say("Va alaykum assalom! 😊 Qanday yordam bera olaman?", "wave", { v: "salom" });
    if (/rahmat|raxmat|tashakkur|zor|ajoyib|barakalla/.test(flat) && score < 4) return say("Arzimaydi! 🤗 Yana savol bo‘lsa — bemalol so‘rang.", "thumbs", { v: "rahmat" });
    if (/raqs|o'yna|oyna|sakra|qarsak/.test(q) && score < 4) { const a = /sakra/.test(q) ? "jump" : /qarsak/.test(q) ? "clap" : "dance"; return say("Mana! 🕺", a, { v: "mana" }); }
    if (best) answer(best);
    else say("Hmm… 🤔 Bu savolga hali javobim yo‘q. Pastdagi tayyor savollarni ko‘ring yoki markazga yozing — albatta yordam berishadi!", "think", { v: "nojavob", links: [["📞 Qo‘ng‘iroq", "tel:" + PHONE], ["✈️ Telegram", TG]] });
  };
  box.querySelectorAll("[data-h]").forEach((b) => (b.onclick = () => {
    const h = b.dataset.h;
    if (h === "tour") startTour(TOUR.findIndex((x) => x.p === PAGE) >= 0 && PAGE !== "index.html" ? TOUR.findIndex((x) => x.p === PAGE) : 0);
    else if (h === "snd") { muted = !muted; ls("sofi_bot_mute", muted ? "1" : null); showSnd(); if (muted) hush(); }
    else if (h === "fun") play(["dance", "spin", "jump", "clap", "laugh", "wave"][Math.floor(Math.random() * 6)]);
    else hide();
  }));

  // ----- Sayohat -----
  let step = -1, spotEl = null;
  function startTour(i) { ls("sofi_bot_seen", "1"); showStep(i); }
  function showStep(i) {
    step = i; ls("sofi_bot_tour", i);
    const s = TOUR[i];
    if (s.p !== PAGE) { location.href = s.p; return; }
    mode = "tour"; ask.hidden = true; nav.hidden = false;
    $(".sb-step").innerHTML = `<i style="width:${((i + 1) / TOUR.length) * 100}%"></i><em>${i + 1} / ${TOUR.length}</em>`;
    $(".sb-prev").disabled = i === 0;
    $(".sb-next").textContent = s.end ? "Tugatish ✓" : TOUR[i + 1] && TOUR[i + 1].p !== PAGE ? "Keyingi sahifa ▶" : "Keyingi ▶";
    setChips([chip("✕ Sayohatni tugatish", endTour, "alt")]);
    say(s.t, s.a, { tour: true, v: s.v });
    focus(s.s);
  }
  function endTour() {
    ls("sofi_bot_tour", null); step = -1; endSpot();
    openChat("Mayli! Kerak bo‘lsam — shu yerdaman. Hozircha burchakda biroz dam olaman 😴 Boshimga bossangiz, uyg‘onaman!", "endtour");
    sleepTimer = setTimeout(sleep, 6000);
  }
  $(".sb-next").onclick = () => { if (TOUR[step].end) {
      ls("sofi_bot_tour", null); step = -1; endSpot(); nav.hidden = true; ask.hidden = true; mode = "chat";
      say("Hammasini ko‘rsatib bo‘ldim! 🥱 Endi burchakda biroz uxlab olaman. Savolingiz bo‘lsa — boshimga bosing, darhol uyg‘onaman!", "clap", { tour: true, v: "done" });
      setChips([]); sleepTimer = setTimeout(sleep, 5000); return;
    } showStep(step + 1); };
  $(".sb-prev").onclick = () => { if (step > 0) showStep(step - 1); };

  function focus(sel) {
    spotEl = null;
    if (sel) spotEl = sel.split(",").map((x) => document.querySelector(x.trim())).find((el) => el && el.getClientRects().length);
    if (!spotEl) { endSpot(); return; }
    const fixed = getComputedStyle(spotEl).position === "fixed";
    if (!fixed) {
      const r = spotEl.getBoundingClientRect();
      const top = r.top + scrollY - 76;
      scrollTo({ top: Math.max(0, top), behavior: REDUCE ? "auto" : "smooth" });
    }
    spot.hidden = false;
    placeSpot();
    // Xabar oynasi ko'rsatilgan joyni to'sib qo'ymasin: kerak bo'lsa tepaga ko'chadi
    setTimeout(() => {
      if (!spotEl) return;
      box.classList.remove("up");
      const t = spotEl.getBoundingClientRect(), b = bubble.getBoundingClientRect();
      if (t.bottom > b.top + 10 && t.top + Math.min(t.height, 160) > b.top && b.height + 90 < t.top) box.classList.add("up");
    }, REDUCE ? 50 : 650);
  }
  function placeSpot() {
    if (!spotEl || spot.hidden) return;
    const r = spotEl.getBoundingClientRect(), pad = 8;
    spot.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
  }
  function endSpot() { spot.hidden = true; spotEl = null; box.classList.remove("up"); }
  let spotRaf = 0;
  const onMove = () => { if (spot.hidden || spotRaf) return; spotRaf = requestAnimationFrame(() => { spotRaf = 0; placeSpot(); }); };
  addEventListener("scroll", onMove, { passive: true });
  addEventListener("resize", onMove);

  // ----- Tugmalar -----
  function hide() { close(); box.classList.add("min"); ls("sofi_bot_min", "1"); stopLoop(); }
  $(".sb-tab").onclick = () => { box.classList.remove("min"); ls("sofi_bot_min", null); need3D(); startLoop(); play("jump"); openChat(); };
  $(".sb-x").onclick = () => { if (step >= 0) endTour(); else close(); };
  $(".sb-bot").onclick = () => {
    $(".sb-ping").hidden = true; ls("sofi_bot_seen", "1");
    if (sleeping) {
      wake();
      setTimeout(() => openChat("Uf, yaxshi uxladim! 😊 Nima yordam kerak? Tayyor savollardan tanlang yoki o‘zingiz yozing 👇", "wake"), 1300);
      return;
    }
    if (step >= 0) { bubble.hidden = false; return; }
    if (!bubble.hidden) { close(); return; }
    openChat();
  };

  // ===================== 3D robot =====================
  let R = null, renderer, scene, camera, clock, raf = 0, running = false;
  const canvas = $(".sb-bot canvas");
  const P0 = { y: 0, sq: 1, ry: 0, rz: 0, rx: 0, hx: 0, hy: 0, hz: 0, lsx: 0, lsz: -0.14, lez: 0, lex: -0.25, rsx: 0, rsz: 0.14, rez: 0, rex: -0.25, ll: 0, rl: 0, mouth: 1, eyes: 0 };
  const cur = { ...P0 };
  let anim = null, animT = 0, talkUntil = 0, look = { x: 0, y: 0 }, nextBlink = 2, blinkT = -1, lastAct = 0;
  const pending = [];

  const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ANIMS = {
    wave: [2.6, (t, p) => { const k = clamp01(t * 3) * clamp01((2.6 - t) * 3); p.rsz = 0.14 + 2.5 * k; p.rsx = -0.2 * k; p.rez = 0.55 * Math.sin(t * 11) * k; p.rex = -0.15; p.hz = -0.15 * k; p.y = 0.03 * Math.sin(t * 6); }],
    jump: [1.5, (t, p) => {
      if (t < 0.3) { const k = t / 0.3; p.sq = 1 - 0.14 * k; p.y = -0.12 * k; p.rsx = p.lsx = 0.5 * k; p.ll = p.rl = 0; }
      else if (t < 0.95) { const k = (t - 0.3) / 0.65; p.y = 0.5 * Math.sin(k * Math.PI); p.sq = 1.05; p.rsz = 0.14 + 2.3 * Math.sin(k * Math.PI); p.lsz = -p.rsz; p.ll = p.rl = -0.5 * Math.sin(k * Math.PI); p.eyes = 1; }
      else { const k = (t - 0.95) / 0.55; p.sq = 1 - 0.12 * Math.sin(k * Math.PI); p.y = -0.08 * Math.sin(k * Math.PI); }
    }],
    clap: [2.4, (t, p) => { const k = clamp01(t * 4) * clamp01((2.4 - t) * 4); const c = Math.abs(Math.sin(t * 8)); p.rsx = p.lsx = -1.45 * k; p.rsz = (0.14 - (0.7 - 0.55 * c)) * k + 0.14 * (1 - k); p.lsz = -p.rsz; p.rex = p.lex = -0.35 * k - 0.25; p.y = 0.05 * c * k; p.hx = 0.08 * k; }],
    laugh: [2.4, (t, p) => { const k = clamp01(t * 4) * clamp01((2.4 - t) * 4); p.hx = -0.3 * k; p.rz = 0.06 * Math.sin(t * 28) * k; p.y = 0.06 * Math.abs(Math.sin(t * 14)) * k; p.mouth = 1 + 1.3 * k; p.rsx = p.lsx = -0.7 * k; p.rex = p.lex = -1.3 * k - 0.25; p.rsz = 0.14 - 0.3 * k; p.lsz = -p.rsz; }],
    thumbs: [2, (t, p) => { const k = clamp01(t * 4) * clamp01((2 - t) * 4); p.lsx = -1.1 * k; p.lex = -1.2 * k - 0.25; p.lsz = -0.14 - 0.1 * k; p.hz = 0.15 * k; p.y = 0.02 * Math.sin(t * 8); p.ry = 0.15 * k; }],
    point: [2.4, (t, p) => { const k = clamp01(t * 3) * clamp01((2.4 - t) * 3); p.lsz = -0.14 - 1.9 * k; p.lsx = -0.5 * k; p.lex = -0.1; p.ry = -0.45 * k; p.hy = -0.35 * k; p.hz = 0.08 * k; p.rsz = 0.25 * k + 0.14; }],
    think: [2.8, (t, p) => { const k = clamp01(t * 3) * clamp01((2.8 - t) * 3); p.rsx = -1.0 * k; p.rsz = 0.14 - 0.5 * k; p.rex = -0.25 - 1.75 * k; p.hz = 0.22 * k; p.hy = 0.25 * k; p.hx = -0.1 * k; p.eyes = k > 0.5 ? 1 : 0; p.mouth = 1 - 0.4 * k; }],
    dance: [3.2, (t, p) => { const k = clamp01(t * 3) * clamp01((3.2 - t) * 3); const s = Math.sin(t * 7); p.ry = 0.5 * s * k; p.rz = 0.12 * s * k; p.y = 0.12 * Math.abs(Math.sin(t * 7)) * k; p.rsz = 0.14 + (1.4 + 0.8 * s) * k; p.lsz = -0.14 - (1.4 - 0.8 * s) * k; p.rez = 0.4 * s * k; p.lez = -0.4 * s * k; p.ll = 0.3 * s * k; p.rl = -0.3 * s * k; p.hz = -0.15 * s * k; p.mouth = 1.3; }],
    wake: [1.9, (t, p) => { const k = clamp01(t * 2.5) * clamp01((1.9 - t) * 2.5); const yawn = t < 1.1 ? Math.sin(clamp01(t / 1.1) * Math.PI) : 0; p.rsz = 0.14 + 2.6 * k; p.lsz = -p.rsz; p.rez = 0.3 * k; p.lez = -0.3 * k; p.hx = -0.25 * yawn; p.mouth = 1 + 1.6 * yawn; p.eyes = t < 1.1 ? 2 : 1; p.sq = 1 + 0.05 * yawn; p.y = 0.04 * Math.sin(t * 5); }],
    spin: [1.7, (t, p) => { const k = ease(clamp01(t / 1.5)); p.ry = Math.PI * 2 * k; p.y = 0.25 * Math.sin(clamp01(t / 1.5) * Math.PI); p.rsz = 0.14 + 1.2 * Math.sin(k * Math.PI); p.lsz = -p.rsz; }]
  };
  function play(name) {
    if (!ANIMS[name]) return;
    if (!R) { pending.splice(0, pending.length, name); return; }
    anim = name; animT = 0; lastAct = clock ? clock.elapsedTime : 0; startLoop();
  }
  function talk(sec) { startLoop(); talkUntil = (clock ? clock.elapsedTime : 0) + sec; }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "lib/three.min.js?v=149"; s.onload = () => res(window.THREE); s.onerror = rej; document.head.appendChild(s); });
  }

  function chestTexture(T) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 20, 128, 128, 128); grd.addColorStop(0, "#0d2b45"); grd.addColorStop(1, "#071220");
    g.fillStyle = grd; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    g.strokeStyle = "#39e0ff"; g.lineWidth = 16; g.lineJoin = "round"; g.lineCap = "round"; g.shadowColor = "#39e0ff"; g.shadowBlur = 22;
    g.beginPath(); g.moveTo(66, 126); g.lineTo(128, 70); g.lineTo(190, 126); g.moveTo(84, 112); g.lineTo(84, 186); g.lineTo(172, 186); g.lineTo(172, 112); g.stroke();
    g.beginPath(); g.moveTo(114, 186); g.lineTo(114, 146); g.lineTo(142, 146); g.lineTo(142, 186); g.stroke();
    g.shadowBlur = 0; g.lineWidth = 8; g.strokeStyle = "rgba(57,224,255,.55)"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.stroke();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  function glowTexture(T) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(57,224,255,.75)"); grd.addColorStop(0.45, "rgba(57,224,255,.22)"); grd.addColorStop(1, "rgba(57,224,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c);
  }

  function buildRobot(T) {
    const W = new T.MeshStandardMaterial({ color: 0xf3f6fb, roughness: 0.3, metalness: 0.05 });
    const K = new T.MeshStandardMaterial({ color: 0x121722, roughness: 0.28, metalness: 0.25 });
    const V = new T.MeshStandardMaterial({ color: 0x03060b, roughness: 0.08, metalness: 0.5 });
    const G = new T.MeshBasicMaterial({ color: 0x3be3ff, toneMapped: false });
    const mesh = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
    const SP = (r, d = 28) => new T.SphereGeometry(r, d, Math.round(d * 0.75));
    const CAP = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);

    const root = new T.Group();
    const hip = new T.Group(); hip.position.y = 0.8; root.add(hip);
    const torso = new T.Group(); hip.add(torso);
    torso.add(mesh(SP(0.55, 36), W, 0, 0.55, 0, 1, 1.12, 0.85));
    const belt = mesh(new T.TorusGeometry(0.44, 0.075, 12, 40), K, 0, 0.12, 0, 1, 1, 0.86); belt.rotation.x = Math.PI / 2; torso.add(belt);
    torso.add(mesh(SP(0.4), K, 0, 0, 0, 1, 0.55, 0.85));
    const chest = mesh(new T.CircleGeometry(0.24, 40), new T.MeshBasicMaterial({ map: chestTexture(T), toneMapped: false }), 0, 0.62, 0.462); torso.add(chest);
    // Qo'llar
    const arm = (side) => {
      const sh = new T.Group(); sh.position.set(0.6 * side, 0.86, 0); torso.add(sh);
      sh.add(mesh(SP(0.19), W));
      sh.add(mesh(CAP(0.12, 0.22), W, 0, -0.25, 0));
      const el = new T.Group(); el.position.y = -0.46; sh.add(el);
      el.add(mesh(SP(0.115), K));
      el.add(mesh(CAP(0.13, 0.16), W, 0, -0.18, 0));
      const ring = mesh(new T.TorusGeometry(0.125, 0.022, 8, 28), G, 0, -0.32, 0); ring.rotation.x = Math.PI / 2; el.add(ring);
      const hand = new T.Group(); hand.position.y = -0.42; el.add(hand);
      hand.add(mesh(SP(0.13), K, 0, -0.04, 0, 1, 1.1, 0.8));
      const th = mesh(CAP(0.045, 0.09), K, 0.1 * side, 0.02, 0.06); th.rotation.z = -0.5 * side; hand.add(th);
      return { sh, el };
    };
    const L = arm(-1), Rr = arm(1);
    // Oyoqlar
    const leg = (side) => {
      const g = new T.Group(); g.position.set(0.24 * side, -0.05, 0); hip.add(g);
      g.add(mesh(CAP(0.12, 0.14), K, 0, -0.2, 0));
      g.add(mesh(SP(0.3, 32), W, 0, -0.55, 0.07, 1.02, 0.6, 1.32));
      g.add(mesh(SP(0.3, 24), K, 0, -0.7, 0.07, 1.04, 0.2, 1.34));
      const strip = mesh(new T.BoxGeometry(0.34, 0.045, 0.04), G, 0, -0.66, 0.46); g.add(strip);
      return g;
    };
    const LL = leg(-1), RL = leg(1);
    // Bosh
    const neck = new T.Group(); neck.position.y = 1.18; torso.add(neck);
    neck.add(mesh(new T.CylinderGeometry(0.14, 0.18, 0.16, 20), K, 0, 0.02, 0));
    const head = new T.Group(); head.position.y = 0.58; neck.add(head);
    head.add(mesh(SP(0.8, 44), W, 0, 0, 0, 1.12, 0.92, 0.98));
    head.add(mesh(SP(0.8, 44), V, 0, -0.02, 0.12, 1.0, 0.72, 0.9));
    const eyeArc = new T.TorusGeometry(0.13, 0.034, 10, 28, Math.PI);
    const eyeRing = new T.TorusGeometry(0.115, 0.032, 10, 30);
    const eyes = [], rings = [];
    [-1, 1].forEach((s) => {
      const e = mesh(eyeArc, G, 0.29 * s, 0.04, 0.8); e.rotation.y = 0.32 * s; head.add(e); eyes.push(e);
      const r = mesh(eyeRing, G, 0.29 * s, 0.06, 0.79); r.rotation.y = 0.32 * s; r.visible = false; head.add(r); rings.push(r);
    });
    const mouth = mesh(new T.TorusGeometry(0.09, 0.03, 10, 24, Math.PI), G, 0, -0.2, 0.83); mouth.rotation.z = Math.PI; mouth.rotation.x = -0.15; head.add(mouth);
    [-1, 1].forEach((s) => {
      const cup = mesh(new T.CylinderGeometry(0.3, 0.3, 0.22, 36), K, 0.88 * s, 0.02, 0); cup.rotation.z = Math.PI / 2; head.add(cup);
      const ring = mesh(new T.TorusGeometry(0.21, 0.038, 10, 36), G, 0.995 * s, 0.02, 0); ring.rotation.y = Math.PI / 2; head.add(ring);
      const cap = mesh(new T.CylinderGeometry(0.17, 0.17, 0.04, 30), W, 0.99 * s, 0.02, 0); cap.rotation.z = Math.PI / 2; head.add(cap);
      const ant = mesh(CAP(0.055, 0.42), G, 0.83 * s, 0.6, 0.02); ant.rotation.z = -0.12 * s; head.add(ant);
    });
    head.add(mesh(new T.BoxGeometry(0.3, 0.05, 0.12), K, 0, 0.72, -0.05));
    // Pastdagi yorug'lik
    const glow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: glowTexture(T), transparent: true, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01; glow.scale.set(1, 0.6, 1);
    return { root, hip, torso, head, neck, L, R: Rr, LL, RL, eyes, rings, mouth, glow, antMat: G };
  }

  async function init3D() {
    let T;
    try { T = await loadThree(); } catch (e) { box.classList.add("no3d"); return; }
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch (e) { box.classList.add("no3d"); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(26, 1, 0.1, 50);
    camera.position.set(0, 1.85, 8.6); camera.lookAt(0, 1.62, 0);
    scene.add(new T.HemisphereLight(0xffffff, 0x2a3550, 1.15));
    const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(2.5, 4, 5); scene.add(key);
    const rim = new T.DirectionalLight(0x5fd8ff, 1.3); rim.position.set(-3, 2.5, -3); scene.add(rim);
    R = buildRobot(T); DIM = new T.Color(0x1b6f88); BRIGHT = new T.Color(0x3be3ff);
    scene.add(R.root); scene.add(R.glow);
    clock = new T.Clock();
    resize();
    addEventListener("resize", resize);
    box.classList.add("ready");
    if (pending.length) play(pending.pop());
    if (!box.classList.contains("min")) startLoop();
  }
  function resize() {
    if (!renderer) return;
    const w = canvas.clientWidth || 110, h = canvas.clientHeight || 132;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  let lastFrame = 0;
  function frame(now) {
    // Yengil rejim: uxlab bo'lgach oxirgi kadr qoladi, videokarta band bo'lmaydi
    if (LITE && sleeping && !anim && now - sleptAt > 2500) { running = false; return; }
    raf = requestAnimationFrame(frame);
    const t = clock.elapsedTime;
    const busy = anim || t < talkUntil || t - lastAct < 4;
    const minGap = sleeping ? 1000 / 12 : LITE ? 1000 / 24 : busy ? 0 : 1000 / 30;
    if (now - lastFrame < minGap) return;
    lastFrame = now;
    const dt = Math.min(0.05, clock.getDelta());
    const p = { ...P0 };
    // Doimiy nafas olish
    p.y = 0.035 * Math.sin(t * 2.1); p.hx = 0.05 * Math.sin(t * 1.3); p.rsz += 0.03 * Math.sin(t * 2.1); p.lsz -= 0.03 * Math.sin(t * 2.1);
    if (sleeping) { p.y = 0; p.hz = 0.36; p.hx = 0.26 + 0.05 * Math.sin(t * 1.3); p.hy = -0.12; p.eyes = 2; p.mouth = 0.55 + 0.25 * Math.sin(t * 1.3); p.rsz = 0.14; p.lsz = -0.14; }
    else { p.hy = look.x * 0.45; p.hx += look.y * 0.25; }
    if (anim) {
      const [dur, fn] = ANIMS[anim]; animT += dt;
      fn(animT, p);
      if (animT >= dur) anim = null;
    }
    if (t < talkUntil) p.mouth *= 0.75 + 0.6 * Math.abs(Math.sin(t * 16));
    // Ko'z qisish
    if (t > nextBlink && blinkT < 0) blinkT = 0;
    let blink = 1;
    if (blinkT >= 0) { blinkT += dt; blink = Math.abs(Math.cos(Math.min(1, blinkT / 0.18) * Math.PI)); if (blinkT > 0.18) { blinkT = -1; nextBlink = t + 2.5 + Math.random() * 3; } }
    const k = 1 - Math.exp(-dt * 14);
    for (const key in P0) if (key !== "eyes") cur[key] += (p[key] - cur[key]) * k;
    const r = R;
    r.root.position.y = cur.y; r.root.rotation.set(cur.rx, cur.ry, cur.rz); r.root.scale.set(1 + (1 - cur.sq) * 0.5, cur.sq, 1 + (1 - cur.sq) * 0.5);
    r.head.rotation.set(cur.hx, cur.hy, cur.hz);
    r.R.sh.rotation.set(cur.rsx, 0, cur.rsz); r.R.el.rotation.set(cur.rex, 0, cur.rez);
    r.L.sh.rotation.set(cur.lsx, 0, cur.lsz); r.L.el.rotation.set(cur.lex, 0, cur.lez);
    r.LL.rotation.x = cur.ll; r.RL.rotation.x = cur.rl;
    r.eyes.forEach((e) => { e.visible = p.eyes !== 1; e.rotation.z = p.eyes === 2 ? Math.PI : 0; e.scale.y = p.eyes === 2 ? 0.45 : blink; });
    r.rings.forEach((e) => { e.visible = p.eyes === 1; e.scale.y = blink; });
    r.antMat.color.lerp(sleeping ? DIM : BRIGHT, k * 0.5);
    r.mouth.scale.set(1 + (cur.mouth - 1) * 0.3, cur.mouth, 1);
    const gl = 1 - Math.min(0.5, cur.y * 0.6);
    r.glow.scale.set(gl, 0.6 * gl, 1); r.glow.material.opacity = 0.5 + 0.5 * gl;
    renderer.render(scene, camera);
    // Telefonda: robot gapirib yoki harakat qilib bo'lgach oxirgi kadr qoladi, 3D chizish to'xtaydi (play/talk/wake qayta yoqadi)
    if (LITE && !sleeping && !anim && t >= talkUntil && t - lastAct > 5) { cancelAnimationFrame(raf); running = false; }
  }
  let DIM = null, BRIGHT = null;
  function startLoop() { if (running || !R || box.classList.contains("min")) return; running = true; lastFrame = 0; clock.getDelta(); raf = requestAnimationFrame(frame); }
  function stopLoop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener("visibilitychange", () => (document.hidden ? stopLoop() : startLoop()));
  addEventListener("pointermove", (e) => {
    const b = canvas.getBoundingClientRect();
    look.x = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / (innerWidth * 0.5)));
    look.y = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height * 0.3)) / (innerHeight * 0.6)));
  }, { passive: true });

  // Telefonda uxlab turgan robot — tayyor rasm; 3D (three.js) faqat robot uyg'onganda yuklanadi, sahifa tez ochiladi
  let asked3D = false;
  function need3D() { if (!asked3D) { asked3D = true; init3D(); } }

  // ===================== Boshlanish =====================
  const tourAt = Number(ls("sofi_bot_tour"));
  if (ls("sofi_bot_tour") !== null && TOUR[tourAt]) {
    if (TOUR[tourAt].p === PAGE) setTimeout(() => showStep(tourAt), 700);
    else ls("sofi_bot_tour", null); // foydalanuvchi boshqa sahifaga o'tib ketgan
  } else if (!ls("sofi_bot_seen") && !box.classList.contains("min")) {
    $(".sb-ping").hidden = false;
    setTimeout(() => {
      if (!bubble.hidden) return;
      nav.hidden = true; ask.hidden = true;
      say(`Salom! 👋 Men — <b>${NAME}</b>, markazimizning yordamchisiman. Saytda birinchi marta ekansiz — hammasini ko‘rsatib beraymi?`, "wave", { tour: true, v: "greet" });
      setChips([
        chip("🧭 Ha, ko‘rsat!", () => { $(".sb-ping").hidden = true; startTour(PAGE === "index.html" ? 0 : TOUR.findIndex((s) => s.p === PAGE) >= 0 ? TOUR.findIndex((s) => s.p === PAGE) : 0); }, "tour"),
        chip("💬 Savolim bor", () => { $(".sb-ping").hidden = true; ls("sofi_bot_seen", "1"); openChat(); }),
        chip("Keyinroq", () => { $(".sb-ping").hidden = true; ls("sofi_bot_seen", "1"); close(); play("thumbs"); sleepTimer = setTimeout(sleep, 2200); }, "alt")
      ]);
    }, 2500);
  }
  else if (!box.classList.contains("min")) sleep(); // saytni ko'rgan foydalanuvchiga robot uxlab turadi
  if (!LITE || !(sleeping || box.classList.contains("min"))) need3D();
  window.SofiBot = { sleep, wake, play, say, menu, tour: () => startTour(0) };
})();
