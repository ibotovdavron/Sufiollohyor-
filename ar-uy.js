/* So‘fi Ollohyor — Arxitektor 3D: QR kodli AR.
   Har bir o‘quvchi uyiga QR kod beriladi. QR kod chop etib qo‘yiladi; telefon skaneri QR kodni topganda
   o‘sha o‘quvchining uyi QR kod ustida, uning o‘lchamiga teng bo‘lib, haqiqatda turgandek ko‘rinadi.
   QR aniqlash: jsQR (Apache-2.0), QR yaratish: qrcode-generator (MIT), holat: js-aruco2 posit (MIT), 3D: three.js. */
(() => {
  "use strict";
  const app = document.getElementById("auApp"); if (!app) return;
  const T = window.THREE, esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const BASE = location.origin + location.pathname.replace(/[^/]*$/, "") + "ar-uy.html?u=";
  const unpack = (arr) => (arr || []).map((a, i) => { const o = { id: "p" + (i + 1), t: a[0], x: a[1], z: a[2], l: a[3] || 0, r: a[4] || 0, c: a[5] ?? -1 }; if (a[6]) o.m = a[6]; return o; });
  let sb = null;
  const db = () => { if (sb) return sb; const cfg = window.SUFIOLLOHYOR_CONFIG || {}; if (window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } }); return sb; };
  async function loadBuild(name) {
    // avval shu qurilmadagi nusxa (o'yin shu yerda saqlaydi), keyin bazadan
    let st = null; try { st = JSON.parse(localStorage.getItem("sofi_arch_v1:" + name)); } catch (e) { /* bo'sh */ }
    const d = db();
    if (d) { try { const { data } = await d.from("arch_builds").select("state,title,cls").eq("name", name).maybeSingle(); if (data && data.state && (!st || (data.state.updated || 0) >= (st.updated || 0))) st = data.state; } catch (e) { /* tarmoq yo'q */ } }
    if (!st) return null;
    const list = st.list || unpack(st.items);
    return { name, title: st.title || "", cls: st.cls || "", list };
  }
  const qrSVG = (text) => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); };

  // ============================ BOSH SAHIFA ============================
  function home() {
    stopCam();
    app.innerHTML = `
      <section class="au-hero"><h1>🏗 Arxitektor 3D · QR AR</h1><p>O‘quvchi qurgan uyning QR kodini chop eting va doskaga yoki stolga qo‘ying. Telefon bilan skanerlang — uy QR kod ustida, xuddi shu o‘lchamda haqiqatda turgandek paydo bo‘ladi. Aylanib ko‘ring!</p></section>
      <section class="au-cards">
        <div><span>📷</span><b>QR skaner</b><small>Kamerani QR kodga qarating — uy uning ustida chiqadi.</small><button type="button" class="au-btn" id="auScan">📷 Skanerni ochish</button></div>
        <div><span>🔲</span><b>QR kod olish</b><small>O‘quvchi ismini yozing — uning uyiga QR kod chiqadi va chop etiladi.</small><div class="au-row"><input id="auName" placeholder="Ism familiya"><button type="button" class="au-btn" id="auQr">🔲 QR kod</button></div></div>
      </section>
      <p class="au-note">💡 QR kod qancha katta chop etilsa, uy ham shuncha katta ko‘rinadi. Yorug‘ joyda, QR kod tekis va to‘liq ko‘rinib tursin.</p>`;
    document.getElementById("auScan").onclick = scanner;
    document.getElementById("auQr").onclick = () => { const n = document.getElementById("auName").value.trim(); if (n.length >= 3) qrPage(n); };
  }

  // ============================ QR KOD (chop etish) ============================
  async function qrPage(name) {
    const b = await loadBuild(name);
    app.innerHTML = `
      <section class="au-print">
        <div class="au-bar"><button type="button" class="au-btn ghost" id="auBack">← Orqaga</button><button type="button" class="au-btn" onclick="window.print()">🖨 Chop etish</button></div>
        <div class="au-sheet">
          <small>SO‘FI OLLOHYOR · ARXITEKTOR 3D</small>
          <h2>${esc(b && b.title ? b.title : "Mening uyim")}</h2>
          <div class="au-qr">${qrSVG(BASE + encodeURIComponent(name))}</div>
          <b class="au-who">🏠 ${esc(name)}${b && b.cls ? " · " + esc(b.cls) : ""}</b>
          <p>📱 Telefon bilan skanerlang: <b>sufiollohyor.uz/ar-uy.html</b> → «Skanerni ochish» — uy shu QR kod ustida 3D ko‘rinadi.</p>
          ${b ? `<small>${b.list.length} ta jihozdan qurilgan</small>` : `<small class="au-warn">⚠ Bu nomdagi uy topilmadi — avval o‘yinda uy quring va saqlang.</small>`}
        </div>
      </section>`;
    document.getElementById("auBack").onclick = home;
  }

  // ============================ SKANER + AR ============================
  let stream = null, raf = 0;
  function stopCam() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; document.body.classList.remove("au-on"); }
  async function scanner() {
    app.innerHTML = `
      <section class="au-view">
        <video id="auVid" playsinline muted autoplay></video><canvas id="au3d"></canvas>
        <div class="au-top"><button type="button" id="auX">✕</button><span id="auInfo">QR kodni qidiryapman…</span></div>
        <div class="au-hint" id="auHint">🔲 Kamerani uy QR kodiga qarating</div>
      </section>`;
    document.body.classList.add("au-on");
    const vid = document.getElementById("auVid"), c3 = document.getElementById("au3d"), hint = document.getElementById("auHint"), info = document.getElementById("auInfo");
    document.getElementById("auX").onclick = () => { stopCam(); home(); };
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
    catch (e) { hint.textContent = "⛔ Kameraga ruxsat berilmadi. Brauzer sozlamalarida ruxsat bering va sahifani yangilang."; return; }
    vid.srcObject = stream; await vid.play().catch(() => {});
    await new Promise((r) => (vid.videoWidth ? r() : (vid.onloadedmetadata = r)));
    const DW = 480, DH = Math.round((DW * vid.videoHeight) / vid.videoWidth) || 360;
    const dc = document.createElement("canvas"); dc.width = DW; dc.height = DH; const dx = dc.getContext("2d", { willReadFrequently: true });
    const MS = 100, posit = new POS.Posit(MS, DW);
    const renderer = new T.WebGLRenderer({ canvas: c3, alpha: true, antialias: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(DW, DH, false);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera((2 * Math.atan(DH / 2 / DW) * 180) / Math.PI, DW / DH, 1, 100000);
    scene.add(new T.HemisphereLight(0xffffff, 0x8899aa, 0.9)); const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(0.5, 1, 0.4); scene.add(sun);
    const anchor = new T.Group(); anchor.visible = false; scene.add(anchor);
    const world = new T.Group(); world.rotation.x = Math.PI / 2; anchor.add(world);
    const frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1, 1)), new T.LineBasicMaterial({ color: 0x22c55e })); anchor.add(frame);
    let curName = "", loading = false, house = null, failed = new Set();
    async function show(name) {
      if (loading || name === curName || failed.has(name)) return; loading = true; info.textContent = `⏳ ${name} — uy yuklanmoqda…`;
      const b = await loadBuild(name); loading = false;
      if (!b || !b.list.length) { failed.add(name); info.textContent = `⚠ «${name}» uyi topilmadi`; return; }
      if (house) world.remove(house);
      const g = window.SofiArch3D.makeGroup(b.list), bb = new T.Box3().setFromObject(g), sz = new T.Vector3(); bb.getSize(sz);
      const k = 1 / Math.max(sz.x, sz.z, 0.001); // uy tagi QR kod o'lchamiga teng
      const c = new T.Vector3(); bb.getCenter(c); g.position.set(-c.x, -bb.min.y, -c.z);
      house = new T.Group(); house.add(g); house.scale.setScalar(k); world.add(house); curName = name;
      info.innerHTML = `🏠 <b>${esc(b.title || "Uy")}</b> · ${esc(name)}`;
    }
    const sm = { q: new T.Quaternion(), p: new T.Vector3(), ok: false };
    let lost = 99, t0 = performance.now(), last = 0;
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
      if (vid.readyState >= 2 && t - last > 45) {
        last = t; dx.drawImage(vid, 0, 0, DW, DH);
        let code = null; try { code = jsQR(dx.getImageData(0, 0, DW, DH).data, DW, DH, { inversionAttempts: "dontInvert" }); } catch (e) { /* kadr tashlab ketiladi */ }
        if (code && code.location) {
          const m = /[?&]u=([^&#]+)/.exec(code.data || ""); if (m) show(decodeURIComponent(m[1]));
          const L = code.location, cs = [L.topLeftCorner, L.topRightCorner, L.bottomRightCorner, L.bottomLeftCorner].map((p) => ({ x: p.x - DW / 2, y: DH / 2 - p.y }));
          const pose = posit.pose(cs), r = pose.bestRotation, tr = pose.bestTranslation;
          const q = new T.Quaternion().setFromEuler(new T.Euler(-Math.asin(-r[1][2]), -Math.atan2(r[0][2], r[2][2]), Math.atan2(r[1][0], r[1][1]))), p = new T.Vector3(tr[0], tr[1], -tr[2]);
          if (!sm.ok) { sm.q.copy(q); sm.p.copy(p); sm.ok = true; } else { sm.q.slerp(q, 0.55); sm.p.lerp(p, 0.55); }
          lost = 0;
        } else lost += dt;
      }
      if (sm.ok && lost < 0.7) { anchor.visible = true; anchor.quaternion.copy(sm.q); anchor.position.copy(sm.p); anchor.scale.setScalar(MS); hint.hidden = !!house; frame.visible = !house; }
      else { anchor.visible = false; hint.hidden = false; }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
  }

  const q = new URLSearchParams(location.search);
  if (q.get("qr")) qrPage(q.get("qr"));
  else if (q.get("u")) scanner(); // QR kod oddiy kamera bilan skanerlansa — to'g'ridan-to'g'ri AR skaner ochiladi
  else home();
})();
