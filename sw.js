/* So‘fi Ollohyor ilovasi: oflayn ishlash va sekin internetda qotmaslik uchun kesh.
   - Sahifalar: internetdan olinadi, lekin internet 3,5 soniyada javob bermasa — keshdagi nusxa darhol ko‘rsatiladi
     (yangisi orqada keshga yoziladi).
   - Versiyali fayllar (?v=…): keshdan beriladi, qayta yuklanmaydi — sayt yangilanganda faqat o‘zgargan fayllar yuklanadi.
   - Versiyasiz rasm/CSS/JS: keshdan tez beriladi va orqada yangilanadi. */
const CACHE = "sofi-v140";          // sahifalar (HTML)
const ASSETS = "sofi-assets-v1";    // JS, CSS, rasmlar — sayt yangilanganda o‘chirilmaydi
const LIB = "sofi-lib-v1";          // o‘zgarmaydigan katta kutubxonalar (three.js, qo‘l tanish modeli)
const NAV_TIMEOUT = 3500;
const CORE = [
  "./", "index.html", "kurslar.html", "competitions.html", "jadidlar.html", "ranking.html",
  "games.html", "shop.html", "amaliy.html", "contact.html", "sertifikat.html", "onatili-sertifikat.html", "xalqaro.html", "vlab.html", "ar-xona.html", "ar-uy.html",
  "assets/markaz-logo.png", "assets/icons/icon-192.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});

// Bir faylning eski versiyalarini (?v=) keshdan tozalash — eng yangisi qoladi
async function pruneAssets() {
  const c = await caches.open(ASSETS), keys = await c.keys(), best = new Map();
  for (const req of keys) {
    const u = new URL(req.url), v = parseInt(u.searchParams.get("v") || "0", 10) || 0, cur = best.get(u.pathname);
    if (!cur) { best.set(u.pathname, { req, v }); continue; }
    if (v >= cur.v) { await c.delete(cur.req); best.set(u.pathname, { req, v }); } else await c.delete(req);
  }
}

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== ASSETS && k !== LIB).map((k) => caches.delete(k))))
      .then(() => pruneAssets().catch(() => {}))
      .then(() => self.clients.claim())
  );
});

function putSafe(cacheName, req, res) {
  if (res && res.ok && res.status === 200 && res.type === "basic") { const copy = res.clone(); caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {}); }
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // Supabase, Telegram — kesh qilinmaydi

  // lib/ — keshdan, qayta yuklamasdan
  if (url.pathname.includes("/lib/")) {
    e.respondWith(caches.open(LIB).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => putSafe(LIB, req, res)))));
    return;
  }

  // Sahifalar: internet sekin bo‘lsa keshdagi nusxa
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    const net = fetch(req).then((res) => putSafe(CACHE, req, res));
    e.waitUntil(net.catch(() => {}));
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((hit) => {
        if (!hit) return net.catch(() => caches.match("index.html"));
        const late = new Promise((r) => setTimeout(() => r(hit), NAV_TIMEOUT));
        return Promise.race([net.catch(() => hit), late]);
      })
    );
    return;
  }

  // Versiyali fayllar o‘zgarmaydi — keshda bo‘lsa internetga chiqilmaydi
  const versioned = url.searchParams.has("v");
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit && versioned) return hit;
      const net = fetch(req).then((res) => putSafe(ASSETS, req, res)).catch(() => hit);
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })
  );
});
