/* Yangi dizayn qatlami. Faqat ?yangi=1 bilan yoqilgan qurilmada ishlaydi (?yangi=0 — o‘chirish).
   Sahifa <head> ichida, uslub fayllaridan keyin ulanadi. Asosiy funksiyalar va fayllar o‘zgarmaydi. */
(() => {
  "use strict";
  const root = document.documentElement, get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  try {
    const q = new URLSearchParams(location.search).get("yangi");
    if (q === "1") localStorage.setItem("sofi_yangi", "1"); if (q === "0") localStorage.removeItem("sofi_yangi");
  } catch (e) {}
  if (get("sofi_yangi") !== "1") return;
  const page = location.pathname.split("/").pop() || "index.html";
  if (page === "index.html") { location.replace("yangi.html"); return; }
  root.classList.add("yangi", "pg-" + page.replace(".html", ""));
  root.dataset.mode = get("sofi_mode") || "light";
  if (root.dataset.mode === "dark") delete root.dataset.theme; else root.dataset.theme = "white";
  document.write('<link rel="stylesheet" href="ds/ds.css?v=2"><link rel="stylesheet" href="ds/skin.css?v=1"><script defer src="ds/icons.js?v=2"><\/script><script defer src="ds/ds.js?v=2"><\/script>');

  // ---------- Emoji o‘rniga ikonka ----------
  const MAP = { "🧮": "calc", "🔢": "calc", "📚": "text", "📖": "book", "📝": "clip", "🧠": "brain", "✈": "send", "📸": "camera", "📍": "pin", "⭐": "award", "🎒": "bagpack", "👨‍🏫": "present", "🧑‍🏫": "present", "👪": "users", "👨‍👩‍👧": "users", "👨‍👩‍👦": "users", "👪️": "users", "🎓": "cap", "🏅": "medal", "🏆": "trophy", "🎁": "gift", "📜": "scroll", "🧪": "tube", "⚗": "tube", "⚛": "atom", "🌍": "globe", "🌎": "globe", "🌏": "globe", "🔬": "micro", "✅": "ok", "💻": "laptop", "🖥": "laptop", "🏛": "landmark", "🧬": "dna", "🌿": "leaf", "🌱": "leaf", "🖊": "pen", "📐": "ruler", "📏": "ruler", "📊": "chart", "🎯": "target", "🤝": "heart", "💬": "chat", "📞": "phone", "🎮": "game", "⏰": "timer", "⏱": "timer", "👥": "users", "🔭": "scope", "🌌": "scope", "🚀": "rocket", "∑": "sigma", "🛡": "shield", "⚔": "swords", "🔐": "key", "🔒": "key", "🗓": "cal", "📅": "cal", "🧲": "zap", "⚡": "zap", "🔥": "flame", "🕯": "flame", "👑": "crown", "🧩": "puzzle", "🗺": "map", "🏺": "landmark", "📱": "laptop", "🤖": "bot", "👦": "users", "💡": "bulb", "❤": "heart", "🕊": "heart", "📣": "mega", "🌐": "globe", "📈": "chart", "✨": "bulb", "🙋": "users", "📋": "clip", "🌟": "medal", "⚙": "warn", "🛒": "cart", "➗": "calc", "📗": "book", "🧰": "ruler", "🏫": "landmark", "📡": "scope", "🎨": "palette", "🏠": "home", "🌋": "flame", "🖥️": "laptop", "🌡": "tube", "⚖": "scale" };
  const EMO = /^(?:[\p{Extended_Pictographic}✦✍☰▶♟♞⛀⛁⛂⛃]\uFE0F?(?:\u200D[\p{Extended_Pictographic}♀♂]\uFE0F?)*|[\u{1F1E6}-\u{1F1FF}]{2})\s*/u;
  const BOX = ".ks-card-icon,.ks-sheet-icon,.ar-ev-icon,.tx-ic,.ks-slot span,.ct-ic,.ct-pin span,.kw-role em,.kw-perks em,.kw-old em,.am-card .am-ic,.am-subhead-ic,.am-how-step .ic,.am-today-ic,.am-doska-ic,.am-vlab-ic,.tn-ico,.ks-why span,.ar-mark,.pp-ic";
  const TXT = "main h1,main h2,main h3,main h2 span,main .btn,.ar-btn,.ar-btn.wide,.ar-timer em,.ks-tg-tags li,.am-doska b,.tn-err,.mm-warn,.ks-sheet h3,.ks-sheet .ks-btn,main .g-start,.ks-btn,.ks-kicker,.ks-grades,.ks-to,.ks-checks li,.ks-note,.ks-day-name,.ks-rest,.ks-top-btn,.am-btn,.eyebrow,.g-num,.g-feats span,.g-rules b,.am-today-badge,.am-vlab-go,.am-ms-pill,.am-ms-kick,.am-xb1 i,.ct-btn,.ct-subj span,.ct-kicker,.ar-kicker,.kw-note,.ph-kicker,.ph-text h2,.top-x button,.top-x a,.pp-btn,.cs-top-head,.fm-top-head,.ar-top-head,.mm-now b,.mm-chip,.tn-kick,.hs-btn";
  const skip = (e) => e.closest("#gStage,.g-stage,.am-lesson,.sb,.qr,.ds");
  function clean() {
    if (!window.DS_ICONS || !window.DS) return;
    document.querySelectorAll(BOX).forEach((e) => {
      if (e.querySelector("svg") || skip(e)) return;
      const t = e.textContent.trim().replace(/\uFE0F/g, ""); if (!t) return;
      if (MAP[t]) e.innerHTML = DS.icon(MAP[t]);
    });
    document.querySelectorAll(".tn-err").forEach((e) => { if (/failed to fetch|networkerror|load failed/i.test(e.textContent)) e.textContent = "Ma’lumot yuklanmadi. Internetni tekshirib, sahifani yangilang."; });
    document.querySelectorAll("#ksNextWhen b").forEach((e) => { const v = e.textContent, w = v.replace(/[\p{Extended_Pictographic}\uFE0F]\s*/gu, ""); if (v !== w) e.textContent = w; });
    document.querySelectorAll(TXT).forEach((e) => {
      if (skip(e) && !e.closest(".top-x")) return;
      const n = [...e.childNodes].find((x) => x.nodeType === 3 && x.nodeValue.trim()); if (!n) return;
      const v = n.nodeValue.replace(/^\s+/, ""), w = v.replace(EMO, "");
      if (w !== v && (w.trim() || (e.children.length && !e.matches(BOX)))) n.nodeValue = w;
    });
  }

  addEventListener("DOMContentLoaded", () => {
    let t = 0;
    const later = () => { if (!t && !document.body.classList.contains("g-playing")) t = setTimeout(() => { t = 0; clean(); }, 120); };
    clean(); document.querySelectorAll("main").forEach((m) => new MutationObserver(later).observe(m, { childList: true, subtree: true }));
    // Sahifaning o‘z tugmalari (Kirish, Anketa, savat) yangi yuqori panelga ko‘chadi
    const slot = document.querySelector(".top-x"), old = document.querySelector(".topbar .topinner");
    if (slot && old) [...old.children].forEach((e) => { if (!e.matches(".brand,.th-btn,.social")) slot.append(e); });
    if (slot) new MutationObserver(later).observe(slot, { childList: true, subtree: true });
    later();
    const old2 = [["walletBtn", "award"], ["cartBtn", "cart"]]; old2.forEach(([id, ic]) => { const b = document.getElementById(id), n = b && [...b.childNodes].find((x) => x.nodeType === 3 && x.nodeValue.trim()); if (n && window.DS) { const h = document.createElement("span"); h.innerHTML = DS.icon(ic); n.replaceWith(h.firstChild); } });
  });
})();
