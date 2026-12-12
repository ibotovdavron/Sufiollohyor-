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
    kub: ["🧊 Kub"], kvadrat: ["▭ Parallelepiped"], prizma: ["🔺 Prizma"], piramida: ["⛰ Piramida"], konus: ["🍦 Konus"], silindr: ["🥫 Silindr"], shar: ["🌐 Shar"],
    tetraedr: ["🔻 Tetraedr"], oktaedr: ["💠 Oktaedr"], dodekaedr: ["⬟ Dodekaedr"], ikosaedr: ["🔷 Ikosaedr"], tor: ["🍩 Tor"],
    h2o: ["💧 H₂O"], co2: ["🫧 CO₂"], ch4: ["🔥 CH₄"], nh3: ["🧪 NH₃"], yer: ["🌍 Yer shari"], oqlar: ["📐 Koordinata o‘qlari"],
  };
  const GROUPS = { "Geometrik jismlar": ["kub", "kvadrat", "prizma", "piramida", "konus", "silindr", "shar"], "Muntazam ko‘pyoqlar va tor": ["tetraedr", "oktaedr", "dodekaedr", "ikosaedr", "tor"], "Molekulalar": ["h2o", "co2", "ch4", "nh3"], "Boshqa": ["yer", "oqlar"] };
  const COLORS = ["#fb923c", "#38bdf8", "#4ade80", "#f472b6", "#facc15", "#a78bfa", "#f87171"];
  let uid = 0; const newId = () => Date.now().toString(36) + (uid++).toString(36);
  let state = { objs: [{ id: "o0", kind: "kub", x: 0, y: 0, z: 0, s: 1, rz: 0, color: COLORS[0] }], labels: true, spin: false, v: 0 };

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
  // ============================ USTOZ PANELI: SAHNA MUHARRIRI ============================
  let room = null, beat = 0, sendT = 0;
  const sendNow = () => { if (room) room.send({ t: "st", st: state }); };
  const sendSoon = () => { clearTimeout(sendT); sendT = setTimeout(sendNow, 90); };
  async function teacher() {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    let selId = state.objs[0] ? state.objs[0].id : null;
    app.innerHTML = `
      <section class="ax-teach">
        <div class="ax-code"><small>XONA KODI</small><b>${code}</b><span>O‘quvchilar: sufiollohyor.uz/ar-xona.html → kodni kiritib, kamerani markerga qaratadi</span></div>
        <div class="ax-st" id="axSt">⏳ Ulanmoqda…</div>
        <h3>➕ Sahnaga qo‘shish</h3>
        ${Object.entries(GROUPS).map(([g, ks]) => `<div class="ax-grp"><small>${g}</small><div class="ax-kinds">${ks.map((k) => `<button type="button" data-add="${k}">${KINDS[k][0]}</button>`).join("")}</div></div>`).join("")}
        <h3>🗺 Stol rejasi <small>— obyektni bosib tanlang va sudrab joylashtiring (o‘rtadagi kvadrat — marker)</small></h3>
        <canvas id="axPlan" width="640" height="640"></canvas>
        <div class="ax-selp" id="axSelP"></div>
        <h3>Ko‘rinish</h3>
        <label class="ax-tg"><input type="checkbox" id="axLab" ${state.labels ? "checked" : ""}> Kub yoqlariga yozuv (OLD, ORQA, USTI…)</label>
        <label class="ax-tg"><input type="checkbox" id="axSpin" ${state.spin ? "checked" : ""}> Shakllar o‘zi aylanib tursin</label>
        <div class="ms-row ax-row"><button type="button" class="ax-btn" id="axSelf">📷 O‘zim ham kamerada ko‘rish</button><button type="button" class="ax-btn ghost" id="axClr">🧹 Sahnani tozalash</button><button type="button" class="ax-btn ghost" id="axBack">← Chiqish</button></div>
      </section>`;
    const plan = document.getElementById("axPlan"), px = plan.getContext("2d"), R = 2.6, U = plan.width / (2 * R);
    const toP = (o) => [plan.width / 2 + o.x * U, plan.height / 2 - o.y * U];
    function draw() {
      const w = plan.width; px.clearRect(0, 0, w, w); px.fillStyle = "#0f172a"; px.fillRect(0, 0, w, w);
      px.strokeStyle = "rgba(148,163,184,.18)"; px.lineWidth = 1; for (let i = -R; i <= R + 0.01; i += 0.5) { const p = w / 2 + i * U; px.beginPath(); px.moveTo(p, 0); px.lineTo(p, w); px.moveTo(0, p); px.lineTo(w, p); px.stroke(); }
      px.fillStyle = "#fff"; px.fillRect(w / 2 - U / 2, w / 2 - U / 2, U, U); px.fillStyle = "#111"; px.fillRect(w / 2 - U * 0.4, w / 2 - U * 0.4, U * 0.8, U * 0.8);
      px.fillStyle = "#94a3b8"; px.font = "700 22px Arial"; px.textAlign = "center"; px.fillText("OLD tomon ↓", w / 2, w - 12); px.fillText("ORQA ↑", w / 2, 28);
      state.objs.forEach((o) => {
        const [x, y] = toP(o), r = Math.max(22, o.s * U * 0.45);
        px.save(); px.translate(x, y); px.rotate(-o.rz);
        px.fillStyle = o.color + "cc"; px.strokeStyle = o.id === selId ? "#fff" : "rgba(255,255,255,.4)"; px.lineWidth = o.id === selId ? 5 : 2;
        px.beginPath(); px.roundRect ? px.roundRect(-r, -r, 2 * r, 2 * r, 10) : px.rect(-r, -r, 2 * r, 2 * r); px.fill(); px.stroke();
        px.strokeStyle = "#fff"; px.lineWidth = 3; px.beginPath(); px.moveTo(0, 0); px.lineTo(0, r); px.stroke(); // old tomon ko'rsatkichi
        px.restore();
        px.font = "28px sans-serif"; px.fillText(KINDS[o.kind][0].split(" ")[0], x, y + 10);
      });
    }
    function selPanel() {
      const o = state.objs.find((q) => q.id === selId), el = document.getElementById("axSelP");
      if (!o) { el.innerHTML = `<p class="mut">Obyekt tanlanmagan. Yuqoridan qo‘shing yoki rejada bosing.</p>`; return; }
      el.innerHTML = `<b>${KINDS[o.kind][0]}</b>
        <label>O‘lcham <input type="range" min="0.3" max="2.5" step="0.05" value="${o.s}" data-p="s"></label>
        <label>Burilish <input type="range" min="-3.14" max="3.14" step="0.05" value="${o.rz}" data-p="rz"></label>
        <label>Balandlik <input type="range" min="0" max="2" step="0.05" value="${o.z || 0}" data-p="z"></label>
        <div class="ax-cols">${COLORS.map((c) => `<button type="button" data-c="${c}" style="background:${c}" class="${c === o.color ? "on" : ""}"></button>`).join("")}</div>
        <div class="ms-row"><button type="button" class="ax-btn ghost" data-dup>⧉ Nusxa</button><button type="button" class="ax-btn ghost" data-del>🗑 O‘chirish</button></div>`;
      el.querySelectorAll("[data-p]").forEach((inp) => (inp.oninput = () => { o[inp.dataset.p] = +inp.value; draw(); state.v++; sendSoon(); }));
      el.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { o.color = b.dataset.c; selPanel(); draw(); state.v++; sendSoon(); }));
      el.querySelector("[data-del]").onclick = () => { state.objs = state.objs.filter((q) => q !== o); selId = state.objs.length ? state.objs[state.objs.length - 1].id : null; selPanel(); draw(); state.v++; sendNow(); };
      el.querySelector("[data-dup]").onclick = () => { const n = { ...o, id: newId(), x: Math.min(R - 0.5, o.x + 0.8) }; state.objs.push(n); selId = n.id; selPanel(); draw(); state.v++; sendNow(); };
    }
    app.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => {
      if (state.objs.length >= 12) return alert("Sahnada ko‘pi bilan 12 ta obyekt bo‘lishi mumkin");
      const free = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]].find(([x, y]) => !state.objs.some((q) => Math.hypot(q.x - x, q.y - y) < 0.7)) || [0, 0];
      const o = { id: newId(), kind: b.dataset.add, x: free[0], y: free[1], z: 0, s: 0.8, rz: 0, color: COLORS[state.objs.length % COLORS.length] };
      state.objs.push(o); selId = o.id; selPanel(); draw(); state.v++; sendNow();
    }));
    let drag = null;
    const ptr = (e) => { const r = plan.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * plan.width, ((e.clientY - r.top) / r.height) * plan.height]; };
    plan.addEventListener("pointerdown", (e) => {
      e.preventDefault(); const [x, y] = ptr(e); let hit = null;
      for (const o of state.objs) { const [ox, oy] = toP(o); if (Math.hypot(ox - x, oy - y) < Math.max(26, o.s * U * 0.5)) hit = o; }
      if (hit) { selId = hit.id; drag = { o: hit }; plan.setPointerCapture(e.pointerId); selPanel(); draw(); }
    });
    plan.addEventListener("pointermove", (e) => { if (!drag) return; const [x, y] = ptr(e); drag.o.x = Math.max(-R + 0.3, Math.min(R - 0.3, (x - plan.width / 2) / U)); drag.o.y = Math.max(-R + 0.3, Math.min(R - 0.3, (plan.height / 2 - y) / U)); draw(); state.v++; sendSoon(); });
    plan.addEventListener("pointerup", () => (drag = null));
    document.getElementById("axLab").onchange = (e) => { state.labels = e.target.checked; state.v++; sendNow(); };
    document.getElementById("axSpin").onchange = (e) => { state.spin = e.target.checked; state.v++; sendNow(); };
    document.getElementById("axClr").onclick = () => { if (!confirm("Sahnadagi barcha obyektlar o‘chirilsinmi?")) return; state.objs = []; selId = null; selPanel(); draw(); state.v++; sendNow(); };
    document.getElementById("axBack").onclick = () => { clearInterval(beat); if (room) room.leave(); room = null; home(); };
    document.getElementById("axSelf").onclick = () => { clearInterval(beat); const r = room; room = null; viewer(code, { teacherRoom: r }); };
    draw(); selPanel();
    try {
      room = await joinRoom(code, (m) => { if (m && m.t === "hi") sendNow(); });
      document.getElementById("axSt").innerHTML = "✅ Xona ochildi — o‘quvchilar kodni kiritib, kamerani markerga qaratadi";
      clearInterval(beat); beat = setInterval(sendNow, 4000);
    } catch (e) { document.getElementById("axSt").innerHTML = "⚠️ " + esc(e.message) + " — o‘quvchilar telefonida mustaqil rejim ishlaydi"; }
  }

  // ============================ 3D MODELLAR ============================
  function faceTex(txt, col, flip) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d");
    x.fillStyle = col; x.fillRect(0, 0, 256, 256); x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(10, 10, 236, 236);
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 8; x.strokeRect(6, 6, 244, 244);
    if (txt) { x.fillStyle = "#fff"; x.font = "900 54px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 8; x.fillText(txt, 128, 128); }
    const t = new T.CanvasTexture(cv); if (flip) { t.wrapS = T.RepeatWrapping; t.repeat.x = -1; } return t;
  }
  function globeTex() {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const x = cv.getContext("2d");
    x.fillStyle = "#1d4ed8"; x.fillRect(0, 0, 512, 256);
    // soddalashtirilgan materiklar
    x.fillStyle = "#16a34a";
    [[70, 70, 55, 40], [110, 150, 30, 55], [250, 70, 40, 30], [270, 140, 35, 50], [340, 80, 80, 40], [420, 175, 35, 22], [180, 230, 140, 18]].forEach(([cx, cy, rx, ry]) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0.3, 0, 7); x.fill(); });
    x.fillStyle = "#f8fafc"; x.fillRect(0, 0, 512, 14); x.fillRect(0, 242, 512, 14);
    x.fillStyle = "#facc15"; x.beginPath(); x.arc(352, 86, 4, 0, 7); x.fill(); // O'zbekiston taxminiy joyi
    return new T.CanvasTexture(cv);
  }
  const ATOM = { O: [0xef4444, 0.34], H: [0xf8fafc, 0.22], C: [0x262626, 0.32], N: [0x2563eb, 0.33] };
  const MOL = {
    h2o: [["O", 0, 0.1, 0], ["H", 0.62, -0.38, 0], ["H", -0.62, -0.38, 0]],
    co2: [["C", 0, 0, 0], ["O", 0.8, 0, 0], ["O", -0.8, 0, 0]],
    ch4: [["C", 0, 0, 0], ["H", 0.5, 0.5, 0.5], ["H", 0.5, -0.5, -0.5], ["H", -0.5, 0.5, -0.5], ["H", -0.5, -0.5, 0.5]],
    nh3: [["N", 0, 0.25, 0], ["H", 0.62, -0.18, 0], ["H", -0.31, -0.18, 0.54], ["H", -0.31, -0.18, -0.54]],
  };
  function molecule(k) {
    const g = new T.Group(), at = MOL[k];
    at.forEach(([e, x, y, z]) => { const m = new T.Mesh(new T.SphereGeometry(ATOM[e][1], 28, 18), new T.MeshStandardMaterial({ color: ATOM[e][0], roughness: 0.35 })); m.position.set(x, y, z); g.add(m); });
    const c = at[0]; for (let i = 1; i < at.length; i++) {
      const a = new T.Vector3(c[1], c[2], c[3]), b = new T.Vector3(at[i][1], at[i][2], at[i][3]), d = b.clone().sub(a), L = d.length();
      const bond = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, L, 12), new T.MeshStandardMaterial({ color: 0xd1d5db }));
      bond.position.copy(a.clone().add(b).multiplyScalar(0.5)); bond.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(bond);
      if (k === "co2") { const b2 = bond.clone(); b2.position.y += 0.1; bond.position.y -= 0.1; g.add(b2); } // qo'sh bog'
    }
    return g;
  }
  function axes() {
    const g = new T.Group(), mk = (dir, col, txt) => {
      const a = new T.ArrowHelper(dir, new T.Vector3(0, 0, 0), 1.4, col, 0.25, 0.14); g.add(a);
      const cv = document.createElement("canvas"); cv.width = cv.height = 64; const x = cv.getContext("2d"); x.fillStyle = "#" + new T.Color(col).getHexString(); x.font = "900 48px Arial"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 32, 34);
      const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthTest: false })); sp.position.copy(dir.clone().multiplyScalar(1.6)); sp.scale.setScalar(0.35); g.add(sp);
    };
    mk(new T.Vector3(1, 0, 0), 0xef4444, "x"); mk(new T.Vector3(0, 1, 0), 0x22c55e, "z"); mk(new T.Vector3(0, 0, 1), 0x3b82f6, "y");
    return g;
  }
  /** Bitta obyektning 3D modeli (lokal: +Y — yuqori, +Z — old). Tagi y=0 da. */
  function makeModel(o) {
    const col = new T.Color(o.color);
    if (MOL[o.kind]) { const m = molecule(o.kind); m.position.y = 0.6; return m; }
    if (o.kind === "oqlar") return axes();
    if (o.kind === "yer") { const m = new T.Mesh(new T.SphereGeometry(0.6, 48, 32), new T.MeshStandardMaterial({ map: globeTex(), roughness: 0.6 })); m.position.y = 0.6; m.rotation.z = 0.41; return m; }
    if (o.kind === "kub" && o.net) {
      const g = new T.Group(); [[0, 0, "OSTI"], [0, 1, "OLD"], [0, 2, "USTI"], [0, 3, "ORQA"], [-1, 1, "CHAP"], [1, 1, "O‘NG"]].forEach(([cx, cy, l]) => { const m = new T.Mesh(new T.PlaneGeometry(0.98, 0.98), new T.MeshBasicMaterial({ map: faceTex(state.labels ? l : "", o.color), side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(cx * 0.5, 0.01, (cy - 1.5) * 0.5); m.scale.setScalar(0.5); g.add(m); }); return g;
    }
    const G = {
      kub: () => new T.BoxGeometry(1, 1, 1), kvadrat: () => new T.BoxGeometry(0.8, 1.4, 0.6), prizma: () => new T.CylinderGeometry(0.6, 0.6, 1.1, 3), piramida: () => new T.ConeGeometry(0.7, 1.2, 4),
      konus: () => new T.ConeGeometry(0.55, 1.2, 40), silindr: () => new T.CylinderGeometry(0.5, 0.5, 1.2, 40), shar: () => new T.SphereGeometry(0.6, 36, 24),
      tetraedr: () => new T.TetrahedronGeometry(0.75), oktaedr: () => new T.OctahedronGeometry(0.7), dodekaedr: () => new T.DodecahedronGeometry(0.65), ikosaedr: () => new T.IcosahedronGeometry(0.68), tor: () => new T.TorusGeometry(0.5, 0.18, 20, 48),
    };
    const geo = G[o.kind] ? G[o.kind]() : G.kub();
    let mat;
    if (state.labels && (o.kind === "kub" || o.kind === "kvadrat")) {
      const L = ["O‘NG", "CHAP", "USTI", "OSTI", "OLD", "ORQA"], shade = [0.95, 0.75, 1.1, 0.6, 1, 0.85];
      mat = L.map((l, i) => new T.MeshLambertMaterial({ map: faceTex(l, "#" + col.clone().multiplyScalar(shade[i]).getHexString(), i === 2 || i === 3) }));
    } else mat = new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.88, roughness: 0.5, flatShading: !/konus|silindr|shar|tor/.test(o.kind) });
    const mesh = new T.Mesh(geo, mat);
    mesh.add(new T.LineSegments(new T.EdgesGeometry(geo, 25), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })));
    if (o.kind === "tor") mesh.rotation.x = Math.PI / 2;
    const bb = new T.Box3().setFromObject(mesh); mesh.position.y = -bb.min.y;
    return mesh;
  }

  // ============================ O‘QUVCHI: AR KO‘RINISH ============================
  let stream = null, raf = 0, rv = null;
  function stopCam() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; if (rv && rv.room) rv.room.leave(); rv = null; document.body.classList.remove("ax-on"); }
  async function viewer(code, opt = {}) {
    const QUICK = ["kub", "piramida", "prizma", "silindr", "shar", "h2o", "yer"];
    app.innerHTML = `
      <section class="ax-view" id="axView">
        <video id="axVid" playsinline muted autoplay></video>
        <canvas id="ax3d"></canvas>
        <div class="ax-top"><button type="button" id="axX">✕</button><span id="axInfo">${code ? `Xona ${esc(code)}` : "Mustaqil rejim"}</span><span id="axFace" class="ax-face"></span></div>
        <div class="ax-hint" id="axHint">📷 Kamerani sinf o‘rtasidagi markerga qarating</div>
        <div class="ax-kb" id="axKb" ${code && !opt.teacherRoom ? "hidden" : ""}>${QUICK.map((k) => `<button type="button" data-k="${k}" title="${esc(KINDS[k][0])}">${KINDS[k][0].split(" ")[0]}</button>`).join("")}</div>
      </section>`;
    document.body.classList.add("ax-on");
    const vid = document.getElementById("axVid"), c3 = document.getElementById("ax3d"), hint = document.getElementById("axHint"), faceEl = document.getElementById("axFace");
    document.getElementById("axX").onclick = () => { stopCam(); home(); };
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
    catch (e) { hint.innerHTML = "⛔ Kameraga ruxsat berilmadi. Brauzer sozlamalarida kameraga ruxsat bering va sahifani yangilang."; return; }
    vid.srcObject = stream; await vid.play().catch(() => {});
    await new Promise((r) => (vid.videoWidth ? r() : (vid.onloadedmetadata = r)));
    rv = { room: opt.teacherRoom || null };
    if (code && !opt.teacherRoom) {
      try { rv.room = await joinRoom(code, (m) => { if (m && m.t === "st" && m.st && Array.isArray(m.st.objs)) { state = { ...state, ...m.st }; build(); } }); rv.room.send({ t: "hi" }); document.getElementById("axInfo").textContent = `Xona ${code} · ustoz sahnasi`; }
      catch (e) { document.getElementById("axInfo").textContent = "Mustaqil rejim (aloqa yo‘q)"; }
    }
    document.getElementById("axKb").querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
      if (opt.teacherRoom) { state.objs.push({ id: newId(), kind: b.dataset.k, x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 2.4, z: 0, s: 1, rz: 0, color: COLORS[state.objs.length % COLORS.length] }); state.v++; rv.room && rv.room.send({ t: "st", st: state }); }
      else state.objs = [{ ...(state.objs[0] || { id: newId(), x: 0, y: 0, z: 0, s: 1, rz: 0, color: COLORS[0] }), kind: b.dataset.k }];
      build();
    }));

    // aniqlash
    const DW = 480, DH = Math.round((DW * vid.videoHeight) / vid.videoWidth) || 360;
    const dc = document.createElement("canvas"); dc.width = DW; dc.height = DH; const dx = dc.getContext("2d", { willReadFrequently: true });
    const detector = new AR.Detector({ dictionaryName: "ARUCO_MIP_36h12" }), MSIZE = 100, posit = new POS.Posit(MSIZE, DW);
    // sahna
    const renderer = new T.WebGLRenderer({ canvas: c3, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(DW, DH, false);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera((2 * Math.atan(DH / 2 / DW) * 180) / Math.PI, DW / DH, 1, 100000);
    scene.add(new T.AmbientLight(0xffffff, 0.75)); const sun = new T.DirectionalLight(0xffffff, 0.8); sun.position.set(0.4, 1, 0.6); scene.add(sun);
    const anchor = new T.Group(); scene.add(anchor); anchor.visible = false;
    const world = new T.Group(); world.rotation.x = Math.PI / 2; anchor.add(world); // world: +Y — yuqori (marker normali), +Z — old
    const ring = new T.Mesh(new T.RingGeometry(0.62, 0.7, 48), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5, side: T.DoubleSide })); anchor.add(ring);
    const nodes = new Map();
    function build() {
      nodes.forEach((n) => world.remove(n)); nodes.clear();
      state.objs.forEach((o) => {
        const n = new T.Group(), spin = new T.Group(); spin.add(makeModel(o)); n.add(spin); n.userData.spin = spin;
        n.position.set(o.x, o.z || 0, -o.y); n.rotation.y = o.rz || 0; n.scale.setScalar(o.s || 1); world.add(n); nodes.set(o.id, n);
      });
    }
    build();
    const FACE = (v) => {
      const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z);
      if (ay > 0.8) return v.y > 0 ? "⬇ Ustidan qarayapsiz" : "⬆ Ostidan";
      if (az >= ax) return v.z > 0 ? "👁 Old tomondan" : "👁 Orqa tomondan";
      return v.x > 0 ? "👁 O‘ng tomondan" : "👁 Chap tomondan";
    };
    const sm = { q: new T.Quaternion(), p: new T.Vector3(), ok: false };
    let lost = 99, t0 = performance.now();
    function loop(t) {
      raf = requestAnimationFrame(loop); const dt = Math.min(0.1, (t - t0) / 1000); t0 = t;
      if (vid.readyState >= 2) {
        dx.drawImage(vid, 0, 0, DW, DH);
        let ms = []; try { ms = detector.detect(dx.getImageData(0, 0, DW, DH)); } catch (e) { /* kadr tashlab ketiladi */ }
        const m = ms.find((k) => k.id === MARKER_ID) || ms[0];
        if (m) {
          const pose = posit.pose(m.corners.map((c) => ({ x: c.x - DW / 2, y: DH / 2 - c.y }))), r = pose.bestRotation, tr = pose.bestTranslation;
          const q = new T.Quaternion().setFromEuler(new T.Euler(-Math.asin(-r[1][2]), -Math.atan2(r[0][2], r[2][2]), Math.atan2(r[1][0], r[1][1]))), p = new T.Vector3(tr[0], tr[1], -tr[2]);
          if (!sm.ok) { sm.q.copy(q); sm.p.copy(p); sm.ok = true; } else { sm.q.slerp(q, 0.5); sm.p.lerp(p, 0.5); }
          lost = 0;
        } else lost += dt;
        if (sm.ok && lost < 0.6) {
          anchor.visible = true; anchor.quaternion.copy(sm.q); anchor.position.copy(sm.p); anchor.scale.setScalar(MSIZE); hint.hidden = true;
          anchor.updateMatrixWorld(true); faceEl.textContent = FACE(new T.Vector3(0, 0, 0).applyMatrix4(world.matrixWorld.clone().invert()).normalize());
        } else { anchor.visible = false; hint.hidden = false; faceEl.textContent = ""; }
      }
      nodes.forEach((n) => { const s = n.userData.spin; if (state.spin) s.rotation.y += dt * 0.6; else s.rotation.y *= 0.9; });
      ring.material.opacity = 0.35 + Math.sin(t / 400) * 0.15;
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);
  }

  home();
})();
