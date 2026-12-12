/* So‘fi Ollohyor — AR sinf xonasi.
   Sinf o‘rtasiga chop etilgan marker qo‘yiladi. Har bir o‘quvchi telefon kamerasini markerga qaratadi — 3D shakl
   aynan marker ustida, telefonning turgan joyiga mos ko‘rinishda chiqadi: aylanib o‘tsa oldi, orqasi, usti, yoni ko‘rinadi.
   Ustoz shakl, o‘lcham, rang va yozuvlarni boshqaradi — o‘zgarishlar barcha telefonlarga bir zumda yetadi (Supabase Realtime).
   Marker aniqlash: js-aruco2 (MIT), chizish: three.js. */
(() => {
  "use strict";
  const app = document.getElementById("axApp"); if (!app) return;
  const T = window.THREE, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MARKER_ID = 0;
  const KINDS = {
    kub: ["🧊 Kub"], kvadrat: ["▭ Parallelepiped"], prizma: ["🔺 Uchburchakli prizma"], piramida: ["⛰ Piramida"], konus: ["🍦 Konus"], silindr: ["🥫 Silindr"], shar: ["🌐 Shar"],
  };
  const COLORS = ["#fb923c", "#38bdf8", "#4ade80", "#f472b6", "#facc15", "#a78bfa", "#f87171"];
  let state = { kind: "kub", size: 1, color: COLORS[0], labels: true, spin: false, net: false, v: 0 };

  // ============================ ALOQA (xona kodi) ============================
  let sb = null;
  async function joinRoom(code, onMsg) {
    const cfg = window.SUFIOLLOHYOR_CONFIG || {};
    if (window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      sb = sb || window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const ch = sb.channel("sofi-arx-" + code, { config: { broadcast: { self: false } } });
      ch.on("broadcast", { event: "s" }, ({ payload }) => onMsg(payload));
      await new Promise((res, rej) => {
        const t = setTimeout(() => rej(new Error("Internetga ulanib bo‘lmadi")), 9000);
        ch.subscribe((s) => { if (s === "SUBSCRIBED") { clearTimeout(t); res(); } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { clearTimeout(t); rej(new Error("Aloqa xatosi")); } });
      });
      return { send: (d) => ch.send({ type: "broadcast", event: "s", payload: d }), leave: () => sb.removeChannel(ch) };
    }
    const bc = new BroadcastChannel("sofi-arx-" + code); bc.onmessage = (e) => onMsg(e.data);
    return { send: (d) => bc.postMessage(d), leave: () => bc.close() };
  }

  // ============================ BOSH SAHIFA ============================
  function home() {
    stopCam();
    app.innerHTML = `
      <section class="ax-hero">
        <h1>🏫 AR sinf xonasi</h1>
        <p>Sinf o‘rtasiga marker qo‘ying — har bir o‘quvchi telefoni orqali 3D shaklni xuddi o‘sha joyda turgandek ko‘radi. Aylanib o‘tsangiz, shaklning oldi, orqasi, usti va yon tomonlari ko‘rinadi.</p>
      </section>
      <section class="ax-steps">
        <div><span>1</span><b>Markerni chop eting</b><small>A4 qog‘ozga chop etib, sinf o‘rtasidagi stol ustiga yotqizib qo‘ying.</small><button type="button" class="ax-btn ghost" id="axPrint">🖨 Markerni ochish</button></div>
        <div><span>2</span><b>Ustoz xona ochadi</b><small>Shakl, o‘lcham va rangni tanlaysiz — hamma telefonlarda bir vaqtda o‘zgaradi.</small><button type="button" class="ax-btn" id="axTeach">👩‍🏫 Ustoz paneli</button></div>
        <div><span>3</span><b>O‘quvchilar kiradi</b><small>Xona kodini kiritib, telefon kamerasini markerga qaratadi.</small><div class="ax-join"><input id="axCode" inputmode="numeric" maxlength="4" placeholder="Kod"><button type="button" class="ax-btn" id="axWatch">📱 Ko‘rish</button></div></div>
      </section>
      <p class="ax-note">💡 Kodsiz ham ishlaydi: «Ko‘rish» tugmasini kod yozmasdan bossangiz, kub mustaqil rejimda chiqadi. Kamera markerni yaxshi ko‘rishi uchun xona yorug‘ bo‘lsin, marker tekis va to‘liq ko‘rinib tursin.</p>`;
    document.getElementById("axPrint").onclick = printMarker;
    document.getElementById("axTeach").onclick = teacher;
    document.getElementById("axWatch").onclick = () => viewer((document.getElementById("axCode").value || "").replace(/\D/g, "").slice(0, 4));
    const q = new URLSearchParams(location.search); if (q.get("kod")) document.getElementById("axCode").value = q.get("kod");
  }

  // ============================ MARKER ============================
  function printMarker() {
    const svg = new AR.Dictionary("ARUCO_MIP_36h12").generateSVG(MARKER_ID);
    app.innerHTML = `
      <section class="ax-print">
        <div class="ax-print-bar"><button type="button" class="ax-btn ghost" id="axBack">← Orqaga</button><button type="button" class="ax-btn" onclick="window.print()">🖨 Chop etish</button></div>
        <div class="ax-sheet"><h2>SO‘FI OLLOHYOR · AR SINF XONASI</h2><div class="ax-marker">${svg}</div><p>Ushbu markerni sinf o‘rtasidagi stol ustiga <b>tekis yotqizib</b> qo‘ying. O‘quvchilar telefon kamerasini shu belgiga qaratsa, 3D shakl uning ustida paydo bo‘ladi.</p><small>Marker atrofidagi oq hoshiyani kesmang. Yaltiramaydigan (matovyy) qog‘ozga chop eting.</small></div>
      </section>`;
    document.getElementById("axBack").onclick = home;
  }

  // ============================ USTOZ PANELI ============================
  let room = null, beat = 0;
  async function teacher() {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    app.innerHTML = `
      <section class="ax-teach">
        <div class="ax-code"><small>XONA KODI</small><b>${code}</b><span>O‘quvchilar: sufiollohyor.uz/ar-xona.html → kodni kiritadi</span></div>
        <div class="ax-st" id="axSt">⏳ Ulanmoqda…</div>
        <h3>Shakl</h3><div class="ax-kinds">${Object.entries(KINDS).map(([k, [l]]) => `<button type="button" data-k="${k}">${l}</button>`).join("")}</div>
        <h3>O‘lcham</h3><input type="range" id="axSize" min="0.4" max="2.4" step="0.05" value="1">
        <h3>Rang</h3><div class="ax-cols">${COLORS.map((c) => `<button type="button" data-c="${c}" style="background:${c}"></button>`).join("")}</div>
        <h3>Ko‘rinish</h3>
        <label class="ax-tg"><input type="checkbox" id="axLab" checked> Yoqlarga yozuv (OLD, ORQA, USTI…)</label>
        <label class="ax-tg"><input type="checkbox" id="axSpin"> Shakl o‘zi aylanib tursin</label>
        <label class="ax-tg"><input type="checkbox" id="axNet"> Kub yoyilmasini ko‘rsatish</label>
        <div class="ms-row ax-row"><button type="button" class="ax-btn" id="axSelf">📷 O‘zim ham kamerada ko‘rish</button><button type="button" class="ax-btn ghost" id="axBack">← Chiqish</button></div>
      </section>`;
    const sync = () => {
      app.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("on", b.dataset.k === state.kind));
      app.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === state.color));
    };
    const push = () => { state.v++; sync(); if (room) room.send({ t: "st", st: state }); };
    app.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { state.kind = b.dataset.k; push(); }));
    app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { state.color = b.dataset.c; push(); }));
    document.getElementById("axSize").oninput = (e) => { state.size = +e.target.value; push(); };
    document.getElementById("axLab").onchange = (e) => { state.labels = e.target.checked; push(); };
    document.getElementById("axSpin").onchange = (e) => { state.spin = e.target.checked; push(); };
    document.getElementById("axNet").onchange = (e) => { state.net = e.target.checked; push(); };
    document.getElementById("axBack").onclick = () => { clearInterval(beat); if (room) room.leave(); room = null; home(); };
    document.getElementById("axSelf").onclick = () => { clearInterval(beat); const r = room; room = null; viewer(code, { teacherRoom: r }); };
    sync();
    try {
      room = await joinRoom(code, (m) => { if (m && m.t === "hi" && room) room.send({ t: "st", st: state }); });
      document.getElementById("axSt").innerHTML = "✅ Xona ochildi — o‘quvchilar kodni kiritib kirishi mumkin";
      clearInterval(beat); beat = setInterval(() => room && room.send({ t: "st", st: state }), 4000);
    } catch (e) { document.getElementById("axSt").innerHTML = "⚠️ " + esc(e.message) + " — o‘quvchilar telefonida kub mustaqil rejimda ko‘rinadi"; }
  }

  // ============================ O‘QUVCHI: AR KO‘RINISH ============================
  let stream = null, raf = 0, rv = null;
  function stopCam() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; if (rv && rv.room && !rv.keepRoom) rv.room.leave(); rv = null; document.body.classList.remove("ax-on"); }
  async function viewer(code, opt = {}) {
    app.innerHTML = `
      <section class="ax-view" id="axView">
        <video id="axVid" playsinline muted autoplay></video>
        <canvas id="ax3d"></canvas>
        <div class="ax-top"><button type="button" id="axX">✕</button><span id="axInfo">${code ? `Xona ${esc(code)}` : "Mustaqil rejim"}</span><span id="axFace" class="ax-face"></span></div>
        <div class="ax-hint" id="axHint">📷 Kamerani markerga qarating</div>
        <div class="ax-kb" id="axKb" ${code && !opt.teacherRoom ? "hidden" : ""}>${Object.entries(KINDS).map(([k, [l]]) => `<button type="button" data-k="${k}">${l.split(" ")[0]}</button>`).join("")}</div>
      </section>`;
    document.body.classList.add("ax-on");
    const vid = document.getElementById("axVid"), c3 = document.getElementById("ax3d"), hint = document.getElementById("axHint"), faceEl = document.getElementById("axFace");
    document.getElementById("axX").onclick = () => { stopCam(); home(); };
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    } catch (e) { hint.innerHTML = "⛔ Kameraga ruxsat berilmadi. Brauzer sozlamalarida kameraga ruxsat bering."; return; }
    vid.srcObject = stream; await vid.play().catch(() => {});
    await new Promise((r) => (vid.videoWidth ? r() : (vid.onloadedmetadata = r)));
    rv = { room: opt.teacherRoom || null, keepRoom: false };
    if (code && !opt.teacherRoom) { try { rv.room = await joinRoom(code, (m) => { if (m && m.t === "st" && m.st && m.st.v >= 0) { state = { ...state, ...m.st }; build(); } }); rv.room.send({ t: "hi" }); } catch (e) { document.getElementById("axInfo").textContent = "Mustaqil rejim (aloqa yo‘q)"; } }
    if (opt.teacherRoom) { // ustoz o'zi ham ko'radi va boshqaradi
      const kb = document.getElementById("axKb"); kb.hidden = false;
    }
    document.getElementById("axKb").querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { state.kind = b.dataset.k; state.v++; build(); if (rv && rv.room && opt.teacherRoom) rv.room.send({ t: "st", st: state }); }));

    // --- aniqlash kanvasi ---
    const DW = 480, DH = Math.round((DW * vid.videoHeight) / vid.videoWidth) || 360;
    const dc = document.createElement("canvas"); dc.width = DW; dc.height = DH; const dx = dc.getContext("2d", { willReadFrequently: true });
    const detector = new AR.Detector({ dictionaryName: "ARUCO_MIP_36h12" });
    const MSIZE = 100, posit = new POS.Posit(MSIZE, DW);
    // --- 3D sahna ---
    const renderer = new T.WebGLRenderer({ canvas: c3, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(DW, DH, false);
    const scene = new T.Scene(), fov = (2 * Math.atan(DH / 2 / DW) * 180) / Math.PI, camera = new T.PerspectiveCamera(fov, DW / DH, 1, 100000);
    scene.add(new T.AmbientLight(0xffffff, 0.75)); const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(0.4, 1, 0.6); scene.add(sun);
    const anchor = new T.Group(); scene.add(anchor); anchor.visible = false;
    const holder = new T.Group(); anchor.add(holder);
    // marker tagidagi «soya» halqasi
    const ring = new T.Mesh(new T.RingGeometry(0.62, 0.7, 48), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5, side: T.DoubleSide })); anchor.add(ring);

    function faceTex(txt, col) {
      const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d");
      x.fillStyle = col; x.fillRect(0, 0, 256, 256); x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(10, 10, 236, 236);
      x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 8; x.strokeRect(6, 6, 244, 244);
      if (txt) { x.fillStyle = "#fff"; x.font = "900 54px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 8; x.fillText(txt, 128, 128); }
      const t = new T.CanvasTexture(cv); return t;
    }
    let mesh = null, netGroup = null, curWrap = null;
    function build() {
      while (holder.children.length) holder.remove(holder.children[0]);
      const col = new T.Color(state.color), s = state.size;
      if (state.kind === "kub" && state.net) {
        // kub yoyilmasi (tekislikda 6 ta kvadrat)
        netGroup = new T.Group(); const pos = [[0, 0, "OSTI"], [0, 1, "OLD"], [0, 2, "USTI"], [0, 3, "ORQA"], [-1, 1, "CHAP"], [1, 1, "O‘NG"]];
        pos.forEach(([cx, cy, l]) => { const m = new T.Mesh(new T.PlaneGeometry(0.98, 0.98), new T.MeshBasicMaterial({ map: faceTex(state.labels ? l : "", state.color), transparent: true, opacity: 0.95, side: T.DoubleSide })); m.position.set(cx, cy - 1.5, 0.01); netGroup.add(m); });
        netGroup.scale.setScalar(s * 0.5); holder.add(netGroup); mesh = null; curWrap = netGroup; return;
      }
      let geo;
      if (state.kind === "kub") geo = new T.BoxGeometry(1, 1, 1);
      else if (state.kind === "kvadrat") geo = new T.BoxGeometry(0.8, 1.4, 0.6);
      else if (state.kind === "prizma") geo = new T.CylinderGeometry(0.6, 0.6, 1.1, 3);
      else if (state.kind === "piramida") geo = new T.ConeGeometry(0.7, 1.2, 4);
      else if (state.kind === "konus") geo = new T.ConeGeometry(0.55, 1.2, 40);
      else if (state.kind === "silindr") geo = new T.CylinderGeometry(0.5, 0.5, 1.2, 40);
      else geo = new T.SphereGeometry(0.6, 36, 24);
      let mat;
      if (state.labels && (state.kind === "kub" || state.kind === "kvadrat")) {
        // BoxGeometry yoqlari: +X, −X, +Y, −Y, +Z, −Z → markerga nisbatan: +Y = yuqori (marker normali), +Z = old
        const L = ["O‘NG", "CHAP", "USTI", "OSTI", "OLD", "ORQA"], shade = [0.95, 0.75, 1.1, 0.6, 1, 0.85];
        mat = L.map((l, i) => new T.MeshLambertMaterial({ map: faceTex(l, "#" + col.clone().multiplyScalar(shade[i]).getHexString()) }));
        [2, 3].forEach((i) => { const tx = mat[i].map; tx.wrapS = T.RepeatWrapping; tx.repeat.x = -1; tx.needsUpdate = true; });
      } else mat = new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.85, roughness: 0.5, flatShading: !/konus|silindr|shar/.test(state.kind) });
      mesh = new T.Mesh(geo, mat);
      mesh.add(new T.LineSegments(new T.EdgesGeometry(geo, 25), new T.LineBasicMaterial({ color: 0xffffff })));
      // shakl marker ustida tursin: modelning «yuqori» o'qi (Y) marker normaliga (Z) aylantiriladi
      const bb = new T.Box3().setFromObject(mesh); const hgt = bb.max.y - bb.min.y;
      const wrap = new T.Group(); wrap.rotation.x = Math.PI / 2; wrap.add(mesh); mesh.position.y = hgt / 2; curWrap = wrap;
      wrap.scale.setScalar(s); holder.add(wrap);
    }
    build();

    // --- sikl ---
    const sm = { q: new T.Quaternion(), p: new T.Vector3(), ok: false };
    let lost = 99, lastSeen = 0;
    const FACE = (v) => { // kamera shaklning qaysi tomonida (shakl lokal o'qlarida: +Y — yuqori, +Z — old, +X — o'ng)
      const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z);
      if (ay > 0.8) return v.y > 0 ? "⬇ Ustidan qarayapsiz" : "⬆ Ostidan";
      if (az >= ax) return v.z > 0 ? "👁 Old tomoni" : "👁 Orqa tomoni";
      return v.x > 0 ? "👁 O‘ng tomoni" : "👁 Chap tomoni";
    };
    let t0 = performance.now();
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
      if (vid.readyState >= 2) {
        dx.drawImage(vid, 0, 0, DW, DH);
        let markers = [];
        try { markers = detector.detect(dx.getImageData(0, 0, DW, DH)); } catch (e) { /* kadr tashlab ketiladi */ }
        const m = markers.find((k) => k.id === MARKER_ID) || markers[0];
        if (m) {
          const cs = m.corners.map((c) => ({ x: c.x - DW / 2, y: DH / 2 - c.y }));
          const pose = posit.pose(cs), r = pose.bestRotation, tr = pose.bestTranslation;
          const e = new T.Euler(-Math.asin(-r[1][2]), -Math.atan2(r[0][2], r[2][2]), Math.atan2(r[1][0], r[1][1]));
          const q = new T.Quaternion().setFromEuler(e), p = new T.Vector3(tr[0], tr[1], -tr[2]);
          if (!sm.ok) { sm.q.copy(q); sm.p.copy(p); sm.ok = true; } else { sm.q.slerp(q, 0.5); sm.p.lerp(p, 0.5); }
          lost = 0; lastSeen = t;
        } else lost += dt;
        if (sm.ok && lost < 0.6) {
          anchor.visible = true; anchor.quaternion.copy(sm.q); anchor.position.copy(sm.p); anchor.scale.setScalar(MSIZE);
          hint.hidden = true;
          // kamera markerga nisbatan qayerda
          anchor.updateMatrixWorld(true);
          const ref = curWrap || anchor, camLocal = new T.Vector3(0, 0, 0).applyMatrix4(ref.matrixWorld.clone().invert()).normalize();
          faceEl.textContent = FACE(camLocal);
        } else { anchor.visible = false; hint.hidden = false; faceEl.textContent = ""; }
      }
      if (state.spin) holder.rotation.z += dt * 0.6; else holder.rotation.z *= 0.9;
      ring.material.opacity = 0.35 + Math.sin(t / 400) * 0.15;
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
  }

  home();
})();
