/* So‘fi Ollohyor — Arxitektor 3D: QR kodli AR.
   Har bir o‘quvchi uyiga QR kod beriladi. QR kod chop etib qo‘yiladi; telefon skaneri QR kodni topganda
   o‘sha o‘quvchining uyi QR kod ustida, uning o‘lchamiga teng bo‘lib, haqiqatda turgandek ko‘rinadi.
   QR aniqlash: jsQR (Apache-2.0), QR yaratish: qrcode-generator (MIT), holat: gomografiya (lib/planar-pose.js), 3D: three.js. */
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
      <section class="au-hero"><h1>🏗 Arxitektor 3D · QR AR</h1><p>O‘quvchi qurgan uyning QR kodini chop eting va doskaga yoki stolga qo‘ying. Telefon bilan skanerlang — uy QR kod ustida, chim ustida, haqiqatda turgandek paydo bo‘ladi. Aylanib ko‘ring!</p></section>
      <section class="au-cards">
        <div><span>📷</span><b>QR skaner</b><small>Kamerani QR kodga qarating — uy uning ustida chiqadi.</small><button type="button" class="au-btn" id="auScan">📷 Skanerni ochish</button></div>
        <div><span>🔲</span><b>QR kod olish</b><small>O‘quvchi ismini yozing — uning uyiga QR kod chiqadi va chop etiladi.</small><div class="au-row"><input id="auName" placeholder="Ism familiya"><button type="button" class="au-btn" id="auQr">🔲 QR kod</button></div></div>
      </section>
      <p class="au-note">💡 Uyni ➕ ➖ tugmalari yoki ikki barmoq bilan kattalashtiring, ⟲ ⟳ bilan buring. Yorug‘ joyda, QR kod tekis va to‘liq ko‘rinib tursin.</p>`;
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

  // ============================ DIORAMA: chim ustidagi uy ============================
  const cnv = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    const grass = new T.CanvasTexture(cnv(256, 256, (x, w, h) => {
      x.fillStyle = "#5f9a3c"; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) { const l = rnd(28, 52), hh = rnd(80, 110); x.fillStyle = `hsl(${hh},${rnd(35, 60)}%,${l}%)`; x.fillRect(rnd(0, w), rnd(0, h), rnd(1, 2.5), rnd(2, 5)); }
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(40,70,20,${rnd(0.05, 0.15)})`; x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(8, 26), 0, 7); x.fill(); }
    }));
    const soil = new T.CanvasTexture(cnv(256, 128, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#6b4a2b"); g.addColorStop(1, "#3f2a17"); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rnd(20, 160) | 0},${rnd(15, 110) | 0},${rnd(5, 60) | 0},${rnd(0.2, 0.6)})`; x.beginPath(); x.arc(rnd(0, w), rnd(h * 0.2, h), rnd(0.6, 2.8), 0, 7); x.fill(); }
      for (let i = 0; i < w; i += 2) { const d = rnd(14, 30); x.fillStyle = `hsl(${rnd(85, 105)},45%,${rnd(30, 42)}%)`; x.fillRect(i, 0, 2, d); } // chimning ildizli qatlami
      x.fillStyle = "#4e8a30"; x.fillRect(0, 0, w, 10);
    }));
    [grass, soil].forEach((t) => { t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; });
    return (TEX = { grass, soil });
  }
  function skyEnv(renderer) {
    const pm = new T.PMREMGenerator(renderer), s = new T.Scene();
    const sky = new T.CanvasTexture(cnv(4, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4f93d8"); g.addColorStop(0.5, "#b4d6ef"); g.addColorStop(1, "#e9f2f5"); x.fillStyle = g; x.fillRect(0, 0, w, h); }));
    sky.encoding = T.sRGBEncoding; s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ map: sky, side: T.BackSide })));
    const gnd = new T.Mesh(new T.CircleGeometry(48, 24), new T.MeshBasicMaterial({ color: 0x6a8a4a })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -2; s.add(gnd);
    const env = pm.fromScene(s, 0.02).texture; pm.dispose(); return env;
  }
  /** Uy + uning tagidagi chim bo'lagi. Natija: tagi QR kod o'lchamiga teng (1×1), pastki yuzi y=0 da. */
  function buildDiorama(list) {
    const tx = textures(), g = window.SofiArch3D.makeGroup(list);
    g.traverse((o) => { if (o.isMesh) { const tr = o.material && (o.material.transparent || o.material.opacity < 1); o.castShadow = !tr; o.receiveShadow = true; } });
    const bb = new T.Box3().setFromObject(g), sz = new T.Vector3(), c = new T.Vector3(); bb.getSize(sz); bb.getCenter(c);
    const m = Math.max(1.2, 0.07 * Math.max(sz.x, sz.z)), W = sz.x + 2 * m, D = sz.z + 2 * m, S = Math.max(W, D), TH = Math.max(0.9, S * 0.045);
    const root = new T.Group(); root.add(g); g.position.set(-c.x, TH - bb.min.y + 0.01, -c.z);
    // chim: usti o't, yon tomonlari tuproq
    const top = tx.grass.clone(); top.needsUpdate = true; top.repeat.set(W / 6, D / 6);
    const sx = tx.soil.clone(); sx.needsUpdate = true; sx.repeat.set(W / 8, 1); const sz2 = tx.soil.clone(); sz2.needsUpdate = true; sz2.repeat.set(D / 8, 1);
    const side = (map) => new T.MeshStandardMaterial({ map, roughness: 1 });
    const grassM = new T.MeshStandardMaterial({ map: top, roughness: 1, envMapIntensity: 0.5 });
    const slab = new T.Mesh(new T.BoxGeometry(W, TH, D), [side(sz2), side(sz2), grassM, side(sx), side(sx), side(sx)]);
    slab.position.y = TH / 2; slab.receiveShadow = true; slab.castShadow = true; root.add(slab);
    // chim chetida o't tutamlari (uyning ichiga kirmaydi — faqat chetki hoshiyada)
    const blade = new T.BufferGeometry();
    blade.setAttribute("position", new T.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, 0, 0.42, 0.03], 3));
    blade.setAttribute("color", new T.Float32BufferAttribute([0.1, 0.22, 0.05, 0.1, 0.22, 0.05, 0.3, 0.55, 0.14], 3)); blade.computeVertexNormals();
    const N = 2600, gm = new T.InstancedMesh(blade, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }), N);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), k3 = new T.Vector3();
    for (let i = 0, n = 0; n < N && i < N * 20; i++) {
      const x = rnd(-W / 2, W / 2), z = rnd(-D / 2, D / 2);
      if (Math.abs(x) < sz.x / 2 + 0.15 && Math.abs(z) < sz.z / 2 + 0.15) continue;
      const s = rnd(0.6, 1.4); p.set(x, TH, z); q.setFromEuler(e.set(rnd(-0.25, 0.25), rnd(0, 6.28), rnd(-0.25, 0.25))); k3.set(s, s * rnd(0.7, 1.3), s);
      gm.setMatrixAt(n++, m4.compose(p, q, k3));
    }
    gm.receiveShadow = true; root.add(gm);
    const out = new T.Group(); out.add(root); root.scale.setScalar(1 / S); return out;
  }

  // ============================ SKANER + AR ============================
  let stream = null, raf = 0;
  function stopCam() { cancelAnimationFrame(raf); if (window.__auFit) removeEventListener("resize", window.__auFit); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; document.body.classList.remove("au-on"); }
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
    const DW = 640, DH = Math.round((DW * vid.videoHeight) / vid.videoWidth) || 480, FOC = PlanarPose.focal(DW, DH);
    const dc = document.createElement("canvas"); dc.width = DW; dc.height = DH; const dx = dc.getContext("2d", { willReadFrequently: true });
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    const renderer = new T.WebGLRenderer({ canvas: c3, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    // ekranda tiniq ko'rinsin: chizish o'lchami ekrandagi haqiqiy piksellarga moslanadi
    const fitRes = () => { const cover = Math.max(innerWidth / DW, innerHeight / DH), k = Math.min(cover * Math.min(2, devicePixelRatio || 1), Math.sqrt(2.6e6 / (DW * DH))); renderer.setPixelRatio(1); renderer.setSize(Math.round(DW * Math.max(1, k)), Math.round(DH * Math.max(1, k)), false); };
    fitRes(); addEventListener("resize", fitRes); window.__auFit = fitRes;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera((2 * Math.atan(DH / 2 / FOC) * 180) / Math.PI, DW / DH, 0.01, 1000);
    scene.environment = skyEnv(renderer); // shisha, metall, suv haqiqiydek yaltirasin
    const anchor = new T.Group(); anchor.visible = false; scene.add(anchor);
    const world = new T.Group(); world.rotation.x = Math.PI / 2; anchor.add(world); // world: Y — QR koddan yuqoriga
    const stage = new T.Group(); world.add(stage); // chim + uy + yorug'lik; o'lchami tugmalar bilan o'zgaradi
    stage.add(new T.HemisphereLight(0xe4f0ff, 0x6b5a3a, 0.55));
    const sun = new T.DirectionalLight(0xfff1dc, 2.1); sun.position.set(0.55, 1.2, 0.4); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; stage.add(sun); stage.add(sun.target);
    const frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1, 1)), new T.LineBasicMaterial({ color: 0x22c55e })); anchor.add(frame);
    let curName = "", loading = false, house = null, failed = new Set();
    let size = +(localStorage.getItem("sofi_ar_uy_size") || 2.4), turn = 0;
    function setSize(v) {
      size = Math.max(1, Math.min(6, v)); try { localStorage.setItem("sofi_ar_uy_size", size); } catch (e) { /* */ }
      stage.scale.setScalar(size); stage.rotation.y = turn;
      Object.assign(sun.shadow.camera, { left: -0.8 * size, right: 0.8 * size, top: 0.8 * size, bottom: -0.8 * size, near: 0.01 * size, far: 4 * size });
      sun.shadow.normalBias = 0.004 * size; sun.shadow.camera.updateProjectionMatrix();
    }
    setSize(size);
    async function show(name) {
      if (loading || name === curName || failed.has(name)) return; loading = true; info.textContent = `⏳ ${name} — uy yuklanmoqda…`;
      const b = await loadBuild(name); loading = false;
      if (!b || !b.list.length) { failed.add(name); info.textContent = `⚠ «${name}» uyi topilmadi`; return; }
      if (house) stage.remove(house);
      house = buildDiorama(b.list); stage.add(house); curName = name;
      info.innerHTML = `🏠 <b>${esc(b.title || "Uy")}</b> · ${esc(name)}`; kb.hidden = false;
    }
    // o'lcham va aylantirish tugmalari, ikki barmoq bilan kattalashtirish
    const kb = document.createElement("div"); kb.className = "au-kb"; kb.hidden = true;
    kb.innerHTML = `<button type="button" data-k="-" aria-label="Kichraytirish">➖</button><button type="button" data-k="l" aria-label="Chapga burish">⟲</button><button type="button" data-k="r" aria-label="O‘ngga burish">⟳</button><button type="button" data-k="+" aria-label="Kattalashtirish">➕</button>`;
    c3.parentNode.appendChild(kb);
    kb.onclick = (e) => { const k = e.target.closest("button")?.dataset.k; if (k === "+") setSize(size * 1.25); if (k === "-") setSize(size / 1.25); if (k === "l") { turn += Math.PI / 8; setSize(size); } if (k === "r") { turn -= Math.PI / 8; setSize(size); } };
    let pinch = 0, pinchS = size; const view = c3.parentNode;
    view.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); pinchS = size; } }, { passive: true });
    view.addEventListener("touchmove", (e) => { if (e.touches.length === 2 && pinch) setSize(pinchS * Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY) / pinch); }, { passive: true });
    view.addEventListener("touchend", () => { pinch = 0; }, { passive: true });
    const flt = new PlanarPose.Filter();
    let lost = 99, t0 = performance.now(), last = 0;
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
      if (vid.readyState >= 2 && t - last > 40) {
        last = t; dx.drawImage(vid, 0, 0, DW, DH);
        let code = null; try { code = jsQR(dx.getImageData(0, 0, DW, DH).data, DW, DH, { inversionAttempts: "dontInvert" }); } catch (e) { /* kadr tashlab ketiladi */ }
        if (code && code.location) {
          const m = /[?&]u=([^&#]+)/.exec(code.data || ""); if (m) show(decodeURIComponent(m[1]));
          const L = code.location, M = PlanarPose.solve([L.topLeftCorner, L.topRightCorner, L.bottomRightCorner, L.bottomLeftCorner], DW, DH, FOC);
          if (M) { flt.push(M, t); lost = 0; }
        } else lost += dt;
      }
      // QR bir lahza ko'rinmay qolsa ham uy joyida turadi (1,5 soniyagacha)
      if (flt.ok() && lost < 1.5) { anchor.visible = true; flt.apply(anchor); hint.hidden = !!house; frame.visible = !house; }
      else { anchor.visible = false; hint.hidden = false; if (lost > 4) flt.reset(); }
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
  }

  const q = new URLSearchParams(location.search);
  if (q.get("qr")) qrPage(q.get("qr"));
  else if (q.get("u")) scanner(); // QR kod oddiy kamera bilan skanerlansa — to'g'ridan-to'g'ri AR skaner ochiladi
  else home();
})();
