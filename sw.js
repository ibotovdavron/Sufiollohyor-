/* So‘fi Ollohyor ilovasi: oflayn ishlash va sekin internetda qotmaslik uchun kesh.
   - Sahifalar: keshdagi nusxa darhol ochiladi, yangisi orqada keshga yoziladi. Sayt yangilanganda (CACHE o‘zgarganda)
     eski sahifalar keshi butunlay tozalanadi.
   - Versiyali fayllar (?v=…): keshdan beriladi, qayta yuklanmaydi — sayt yangilanganda faqat o‘zgargan fayllar yuklanadi.
   - Versiyasiz rasm/CSS/JS: keshdan tez beriladi va orqada yangilanadi.
   - Oflayn paket: sahifa «warm» xabarini yuborganda offline-list.json dagi barcha fayllar orqa fonda yuklab qo'yiladi
     (sekin-asta, bittadan) — keyin ilova internetsiz ham to'liq ishlaydi.
   - Supabase ma'lumotlari (o'qish): internetdan olinadi, 2,5 soniyada javob bo'lmasa yoki internet yo'q bo'lsa —
     oxirgi saqlangan nusxa ko'rsatiladi. */
const CACHE = "sofi-v189";          // sahifalar (HTML)
const ASSETS = "sofi-assets-v1";    // JS, CSS, rasmlar — sayt yangilanganda o‘chirilmaydi
const LIB = "sofi-lib-v1";          // o‘zgarmaydigan katta kutubxonalar (three.js, qo‘l tanish modeli)
const DATA = "sofi-data-v1";        // Supabase'dan o'qilgan ma'lumotlarning oxirgi nusxasi (oflayn uchun)
const DATA_TIMEOUT = 2500;
const CORE = [
  "./", "index.html", "kurslar.html", "competitions.html", "jadidlar.html", "ranking.html",
  "games.html", "shop.html", "amaliy.html", "contact.html", "sertifikat.html", "onatili-sertifikat.html", "xalqaro.html", "vlab.html", "ar-xona.html", "ar-uy.html", "hisob.html", "kabinet.html", "qmat.html",
  "assets/markaz-logo-sm.jpg", "assets/icons/icon-192.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting()));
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
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== ASSETS && k !== LIB && k !== DATA && k !== "sofi-meta").map((k) => caches.delete(k))))
      .then(() => pruneAssets().catch(() => {}))
      .then(() => self.clients.claim())
  );
});

function putSafe(cacheName, req, res) {
  if (res && res.ok && res.status === 200 && res.type === "basic") { const copy = res.clone(); caches.open(cacheName).then((c) => c.put(req, copy)).catch(() => {}); }
  return res;
}

// ---------- Oflayn paket: hamma fayllarni orqa fonda yuklab qo'yish ----------
let warming = null;
const cacheFor = (u) => (u.includes("/lib/") ? LIB : /\.html?($|\?)/.test(u) || u.endsWith("/") ? CACHE : ASSETS);
async function warm(heavyOk) {
  const meta = await caches.open("sofi-meta");
  let list; try { list = await (await fetch("offline-list.json", { cache: "no-store" })).json(); } catch (e) { return; }
  const key = "done-" + list.v + (heavyOk ? "-h" : ""), doneRes = await meta.match(key);
  if (doneRes) return;
  const urls = list.core.concat(heavyOk ? list.heavy : []).map((u) => new URL(u, self.registration.scope).href);
  let i = 0, fails = 0;
  async function worker() {
    while (i < urls.length) {
      const u = urls[i++], cn = cacheFor(u), c = await caches.open(cn);
      if (await c.match(u)) continue;
      try { const res = await fetch(u, { cache: "no-cache" }); if (res.ok) await c.put(u, res); else fails++; } catch (e) { fails++; }
      await new Promise((r) => setTimeout(r, 120));   // telefon band bo‘lib qolmasin
    }
  }
  await worker();
  if (!fails) await meta.put(key, new Response("1"));
}
self.addEventListener("message", (e) => {
  if (e.data && e.data.t === "warm" && !warming) warming = warm(!!e.data.heavy).catch(() => {}).finally(() => { warming = null; });
  if (warming) e.waitUntil(warming);
});

// ---------- Telefonga bildirishnoma ----------
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch (x) { /* bo'sh */ }
  e.waitUntil(self.registration.showNotification(d.t || "So‘fi Ollohyor", { body: d.b || "", icon: "assets/icons/icon-192.png", badge: "assets/icons/badge-96.png", lang: "uz", vibrate: [120, 60, 120], data: { u: d.u || "index.html" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const scope = self.registration.scope; let to = new URL((e.notification.data && e.notification.data.u) || "index.html", scope);
  if (!to.href.startsWith(scope)) to = new URL("index.html", scope);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (ws) => {
    const w = ws.find((x) => x.url.startsWith(scope));
    if (w) { try { await w.focus(); await w.navigate(to.href); return; } catch (x) { /* yangi oynada ochamiz */ } }
    return self.clients.openWindow(to.href);
  }));
});

// ---------- Supabase ma'lumotlari: internet sekin/yo'q bo'lsa oxirgi nusxa ----------
function dataFetch(e, req) {
  const net = fetch(req).then((res) => { if (res && res.ok) { const cp = res.clone(); caches.open(DATA).then((c) => c.put(req.url, cp)).catch(() => {}); } return res; });
  e.waitUntil(net.catch(() => {}));
  return new Promise((resolve) => {
    let done = false; const fin = (r) => { if (!done && r) { done = true; resolve(r); } };
    const fallback = () => caches.open(DATA).then((c) => c.match(req.url));
    net.then(fin, () => fallback().then((h) => fin(h || Response.error())));
    setTimeout(() => fallback().then((h) => fin(h)), DATA_TIMEOUT);
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === "GET" && url.hostname.endsWith(".supabase.co") && (url.pathname.startsWith("/rest/v1/") || url.pathname.startsWith("/storage/v1/object/public/"))) {
    e.respondWith(dataFetch(e, req)); return;
  }
  if (req.method !== "GET" || url.origin !== location.origin) return; // Supabase yozish, Telegram — kesh qilinmaydi
  if (url.pathname.includes("/assets/aqlvoy/")) return; // Aqlvoy ovozlari — brauzer o'zi oladi (audio Range so'rovlari)

  // lib/ — keshdan, qayta yuklamasdan
  if (url.pathname.includes("/lib/")) {
    e.respondWith(caches.open(LIB).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => putSafe(LIB, req, res)).catch(() => c.match(req, { ignoreSearch: true })))));
    return;
  }

  // Sahifalar: keshdagi nusxa darhol ochiladi (internet kutilmaydi), yangisi orqada olinib, keyingi ochilishda chiqadi
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    const net = fetch(req).then((res) => putSafe(CACHE, req, res));
    e.waitUntil(net.catch(() => {}));
    e.respondWith(
      caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => {
        return hit || net.catch(() => caches.match("index.html"));
      })
    );
    return;
  }

  // Versiyali fayllar o‘zgarmaydi — keshda bo‘lsa internetga chiqilmaydi
  const versioned = url.searchParams.has("v");
  e.respondWith(
    caches.open(ASSETS).then((c) => c.match(req)).then((hit) => hit || caches.match(req)).then((hit) => {
      if (hit && versioned) return hit;
      const net = fetch(req).then((res) => putSafe(ASSETS, req, res)).catch(() => hit || caches.match(req, { ignoreSearch: true }));
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })
  );
});
