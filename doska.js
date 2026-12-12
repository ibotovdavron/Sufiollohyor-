/* ELEKTRON DOSKA
   1) Chizish: barmoq / stilus / sichqoncha (qalam, o'chirg'ich, orqaga, saqlash).
   2) Jonli kamera: shu qurilma kamerasi yoki telefon kamerasi (WebRTC, kod orqali ulanadi).
   3) Qo'l ishoralari (MediaPipe Hands): ✌️ kub, 3 barmoq — prizma, 4 — piramida, 🖐 shar, 👌 chimchilab ushlash, ✊ o'chirish, ☝️ havoda chizish.
   ?net=local — internet bazasisiz sinov (shu brauzer oynalari orasida). */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const LOCAL = qs.get("net") === "local";
  // Kamera faqat xavfsiz (https) sahifada ishlaydi — http bilan ochilsa, https ga o'tamiz
  if (location.protocol === "http:" && !/^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname)) {
    const to = "https://" + location.host + location.pathname + location.search + location.hash;
    // https haqiqatan ochilishini tekshirib, keyin o'tamiz (sertifikat bo'lmasa sahifa buzilmasin)
    fetch("https://" + location.host + "/doska.css", { mode: "no-cors", cache: "no-store" }).then(() => location.replace(to)).catch(() => {});
  }
  if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

  // =====================================================================
  // Signal kanali (telefon ↔ doska): Supabase Realtime yoki BroadcastChannel
  // =====================================================================
  let sb = null;
  async function joinRoom(code, onMsg) {
    const cfg = window.SUFIOLLOHYOR_CONFIG || {};
    if (!LOCAL && window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      sb = sb || window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false } });
      const ch = sb.channel("sofi-doska-" + code, { config: { broadcast: { self: false } } });
      ch.on("broadcast", { event: "s" }, ({ payload }) => onMsg(payload));
      await new Promise((res, rej) => {
        const t = setTimeout(() => rej(new Error("Internetga ulanib bo‘lmadi")), 9000);
        ch.subscribe((s) => { if (s === "SUBSCRIBED") { clearTimeout(t); res(); } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { clearTimeout(t); rej(new Error("Aloqa xatosi")); } });
      });
      return { send: (d) => ch.send({ type: "broadcast", event: "s", payload: d }), leave: () => sb.removeChannel(ch) };
    }
    const bc = new BroadcastChannel("sofi-doska-" + code);
    bc.onmessage = (e) => onMsg(e.data);
    return { send: (d) => bc.postMessage(d), leave: () => bc.close() };
  }
  const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }], iceCandidatePoolSize: 4 };
  /** Nomzod ulanish taklifidan oldin kelsa — yo'qotmasdan navbatda saqlaymiz */
  async function addIce(pc, c) { if (pc.remoteDescription && pc.remoteDescription.type) { try { await pc.addIceCandidate(c); } catch (e) { /* eskirgan nomzod */ } } else (pc._q = pc._q || []).push(c); }
  async function flushIce(pc) { const q = pc._q || []; pc._q = []; for (const c of q) { try { await pc.addIceCandidate(c); } catch (e) { /* bo'sh */ } } }

  // =====================================================================
  // TELEFON REJIMI: kamera → doska
  // =====================================================================
  if (qs.has("cam")) {
    $("dk").hidden = true; $("dk").style.display = "none"; $("dkPhone").hidden = false;
    const codeIn = $("dkpCode"), st = $("dkpStatus"), vid = $("dkpVideo");
    let facing = "environment", stream = null, pc = null, room = null, helloT = 0, micOn = true;
    const micBtn = () => { const b = $("dkpMic"), a = stream && stream.getAudioTracks()[0]; b.textContent = !a ? "🔇 Mikrofon yo‘q" : micOn ? "🎙 Ovoz yoqiq" : "🔇 Ovoz o‘chiq"; b.classList.toggle("ghost", !a || !micOn); };
    codeIn.value = (qs.get("cam") || "").replace(/\D/g, "").slice(0, 4);
    const say = (t) => (st.textContent = t);
    async function camera() {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      const vc = { facingMode: facing, width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 30, max: 30 } };
      // ovoz ham uzatiladi (ustozning ovozi efir va yozuvga tushadi); mikrofon bo'lmasa — faqat video
      try { stream = await navigator.mediaDevices.getUserMedia({ video: vc, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
      catch (e) { if (e.name === "NotAllowedError" && !/audio|micro/i.test(e.message)) throw e; stream = await navigator.mediaDevices.getUserMedia({ video: vc, audio: false }); }
      stream.getAudioTracks().forEach((t) => (t.enabled = micOn));
      vid.srcObject = stream; micBtn();
      if (pc) { for (const s of pc.getSenders()) { const nt = s.track && stream.getTracks().find((t) => t.kind === s.track.kind); if (nt) await s.replaceTrack(nt); } room && room.send({ t: "mirror", v: facing === "user" }); }
    }
    async function connect() {
      const code = codeIn.value.trim();
      if (!/^\d{4}$/.test(code)) return say("4 xonali kodni kiriting");
      try {
        say("Kamera ochilmoqda va doska qidirilmoqda…");
        const camP = camera();
        if (room) room.leave(); if (pc) pc.close(); clearInterval(helloT);
        room = await joinRoom(code, async (m) => {
          try {
            if (m.t === "ready" && !pc) {
              clearInterval(helloT);
              pc = new RTCPeerConnection(ICE);
              stream.getTracks().forEach((t) => pc.addTrack(t, stream));
              pc.onicecandidate = (e) => e.candidate && room.send({ t: "ice", from: "p", c: e.candidate.toJSON() });
              pc.onconnectionstatechange = () => { if (pc.connectionState === "connected") say("✅ Ulandi — kamera doskaga uzatilmoqda"); if (["failed", "disconnected"].includes(pc.connectionState)) say("⚠️ Aloqa uzildi. Qayta “Ulash” ni bosing."); };
              const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
              room.send({ t: "offer", sdp: offer.sdp, mirror: facing === "user" });
            } else if (m.t === "answer" && pc && !pc.remoteDescription) { await pc.setRemoteDescription({ type: "answer", sdp: m.sdp }); await flushIce(pc); }
            else if (m.t === "ice" && m.from === "b" && pc) await addIce(pc, m.c);
          } catch (e) { say("Xato: " + e.message); }
        });
        pc = null;
        await camP;
        say("Doska qidirilmoqda…");
        const hello = () => room.send({ t: "hello" }); hello(); helloT = setInterval(hello, 700);
        try { if (navigator.wakeLock) await navigator.wakeLock.request("screen"); } catch (e) { /* bo'sh */ }
      } catch (e) { say("❌ " + (e.name === "NotAllowedError" ? "Kameraga ruxsat berilmadi" : e.message)); }
    }
    $("dkpGo").onclick = connect;
    $("dkpMic").onclick = () => { micOn = !micOn; if (stream) stream.getAudioTracks().forEach((t) => (t.enabled = micOn)); micBtn(); };
    $("dkpFlip").onclick = async () => { facing = facing === "user" ? "environment" : "user"; try { await camera(); } catch (e) { say("❌ " + e.message); } };
    window.DOSKA_PHONE = { connect };
    return;
  }

  // =====================================================================
  // O'QUVCHI REJIMI: jonli darsni ko'rish (doska.html?watch=KOD)
  // =====================================================================
  if (qs.has("watch")) {
    $("dk").hidden = true; $("dk").style.display = "none"; $("dkWatch").hidden = false;
    const codeIn = $("dkwCode"), st = $("dkwStatus"), vid = $("dkwVideo"), snd = $("dkwSound");
    const id = Math.random().toString(36).slice(2, 10);
    let pc = null, room = null, helloT = 0, dc = null, micTrack = null, allow = false, hand = false;
    const say = (t) => (st.textContent = t);
    const nameIn = $("dkwName");
    try { nameIn.value = localStorage.getItem("sofi_watch_name") || ""; } catch (e) { /* bo'sh */ }
    const myName = () => nameIn.value.replace(/[<>]/g, "").trim().slice(0, 30);
    nameIn.oninput = () => { try { localStorage.setItem("sofi_watch_name", myName()); } catch (e) { /* bo'sh */ } dcSend({ t: "hi", name: myName() }); };
    const dcSend = (d) => { try { if (dc && dc.readyState === "open") dc.send(JSON.stringify(d)); } catch (e) { /* bo'sh */ } };
    // --- Mikrofon (ustoz ruxsat bersa) ---
    const micBox = $("dkwMic"), micBtn = $("dkwMicBtn"), handBtn = $("dkwHand");
    const audioSender = () => pc && pc.getTransceivers().map((t) => t.sender).find((sd) => (sd.track && sd.track.kind === "audio") || (!sd.track && sd._audio));
    function micUi() {
      micBox.hidden = !allow;
      micBtn.textContent = micTrack ? "🔇 Mikrofonni o‘chirish" : "🎙 Gapirish — mikrofonni yoqish";
      micBtn.classList.toggle("on", !!micTrack);
      handBtn.textContent = hand ? "✋ Qo‘lni tushirish" : "✋ Qo‘l ko‘tarish";
      handBtn.classList.toggle("on", hand);
    }
    async function micOn() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
        micTrack = s.getAudioTracks()[0];
        const sd = audioSender(); if (sd) await sd.replaceTrack(micTrack);
        vid.volume = 0.25; // o'z ovozini aks-sado qilib eshitmasin
        dcSend({ t: "mic", on: true }); say("🎙 Siz gapiryapsiz — ustoz va sinf eshitadi");
      } catch (e) { say("🎙 Mikrofon ochilmadi: " + (e.name === "NotAllowedError" ? "ruxsat bering (🔒 → Mikrofon)" : e.message)); micTrack = null; }
      micUi();
    }
    async function micOff(quiet) {
      if (micTrack) { micTrack.stop(); micTrack = null; }
      const sd = audioSender(); if (sd) { try { await sd.replaceTrack(null); } catch (e) { /* bo'sh */ } }
      vid.volume = 1; dcSend({ t: "mic", on: false }); if (!quiet) say("🔴 Jonli dars"); micUi();
    }
    micBtn.onclick = () => (micTrack ? micOff() : micOn());
    handBtn.onclick = () => { hand = !hand; dcSend({ t: "hand", up: hand }); micUi(); };
    // --- Kichik doska ---
    const mbBox = $("dkwMb"), mbCv = $("dkwMbCv"), mbTask = $("dkwMbTask"), mbx = mbCv.getContext("2d");
    const MS = { strokes: [], cur: null, color: "#ffffff", size: 4, erase: false, lastSend: 0 };
    function mbRedraw() {
      const w = mbCv.width, h = mbCv.height, k = Math.min(w, h) / 600;
      mbx.fillStyle = "#0f3a2c"; mbx.fillRect(0, 0, w, h);
      const one = (s) => { if (!s || !s.p.length) return; mbx.save(); mbx.globalCompositeOperation = s.e ? "destination-out" : "source-over"; mbx.strokeStyle = s.c; mbx.lineWidth = Math.max(1, s.w * k * (s.e ? 4 : 1)); mbx.lineCap = "round"; mbx.lineJoin = "round"; mbx.beginPath(); mbx.moveTo(s.p[0][0] * w, s.p[0][1] * h); if (s.p.length === 1) mbx.lineTo(s.p[0][0] * w + 0.1, s.p[0][1] * h); for (let i = 1; i < s.p.length; i++) mbx.lineTo(s.p[i][0] * w, s.p[i][1] * h); mbx.stroke(); mbx.restore(); };
      MS.strokes.forEach(one); one(MS.cur);
      mbx.save(); mbx.globalCompositeOperation = "destination-over"; mbx.fillStyle = "#0f3a2c"; mbx.fillRect(0, 0, w, h); mbx.restore();
    }
    function mbSize() { const r = mbCv.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); mbCv.width = Math.max(10, Math.round(r.width * d)); mbCv.height = Math.max(10, Math.round(r.height * d)); mbRedraw(); }
    const mbPt = (e) => { const r = mbCv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 1000) / 1000, Math.round(((e.clientY - r.top) / r.height) * 1000) / 1000]; };
    mbCv.addEventListener("pointerdown", (e) => { e.preventDefault(); mbCv.setPointerCapture(e.pointerId); MS.cur = { c: MS.color, w: MS.size, e: MS.erase, p: [mbPt(e)] }; mbRedraw(); });
    mbCv.addEventListener("pointermove", (e) => { if (!MS.cur) return; const p = mbPt(e), l = MS.cur.p[MS.cur.p.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 0.003) return; MS.cur.p.push(p); mbRedraw(); const t = performance.now(); if (t - MS.lastSend > 150) { MS.lastSend = t; dcSend({ t: "sp", s: MS.cur }); } });
    const mbEnd = () => { if (!MS.cur) return; MS.strokes.push(MS.cur); dcSend({ t: "st", s: MS.cur }); MS.cur = null; if (MS.strokes.length > 400) MS.strokes.shift(); mbRedraw(); };
    mbCv.addEventListener("pointerup", mbEnd); mbCv.addEventListener("pointercancel", mbEnd);
    $("dkwMbTools").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) { MS.color = b.dataset.c; MS.erase = false; }
      if (b.dataset.erase != null) MS.erase = true;
      if (b.dataset.clr != null) { MS.strokes = []; MS.cur = null; mbRedraw(); dcSend({ t: "clr" }); return; }
      if (b.dataset.undo != null) { MS.strokes.pop(); mbRedraw(); dcSend({ t: "full", strokes: MS.strokes }); return; }
      $("dkwMbTools").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    });
    addEventListener("resize", () => { if (!mbBox.hidden) mbSize(); });
    function mbShow(on, task) {
      const was = !mbBox.hidden; mbBox.hidden = !on;
      mbTask.hidden = !task; mbTask.textContent = task ? "📝 Topshiriq: " + task : "";
      if (on && !was) { mbSize(); mbBox.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
    function setupDc(ch) {
      dc = ch;
      ch.onopen = () => { dcSend({ t: "hi", name: myName() }); if (hand) dcSend({ t: "hand", up: true }); };
      ch.onmessage = async (e) => {
        let m; try { m = JSON.parse(e.data); } catch (er) { return; }
        if (m.t === "mic") { const was = allow; allow = !!m.allow; if (!allow) { if (was) { hand = false; await micOff(true); say("🔇 Ustoz mikrofoningizni o‘chirdi"); } } else { say("🎙 Ustoz sizga so‘z berdi! “Gapirish” tugmasini bosing"); try { navigator.vibrate && navigator.vibrate(200); } catch (er) { /* bo'sh */ } } micUi(); }
        else if (m.t === "mb") mbShow(!!m.on, m.task || "");
        else if (m.t === "mbclr") { MS.strokes = []; MS.cur = null; mbRedraw(); }
        else if (m.t === "full?") dcSend({ t: "full", strokes: MS.strokes });
      };
    }
    codeIn.value = (qs.get("watch") || "").replace(/\D/g, "").slice(0, 4);
    const hello = () => room && room.send({ t: "v-hello", id });
    const startHello = () => { clearInterval(helloT); hello(); helloT = setInterval(hello, 1200); };
    async function watch() {
      const code = codeIn.value.trim();
      if (!/^\d{4}$/.test(code)) return say("Ustoz bergan 4 xonali kodni kiriting");
      try {
        say("⏳ Dars qidirilmoqda…");
        if (pc) pc.close(); pc = null; if (room) room.leave();
        room = await joinRoom("e" + code, async (m) => {
          try {
            if (m.to && m.to !== id) return;
            if (m.t === "v-offer" && !pc) {
              clearInterval(helloT);
              pc = new RTCPeerConnection(ICE);
              pc.onicecandidate = (e) => e.candidate && room.send({ t: "v-ice", id, from: "v", c: e.candidate.toJSON() });
              pc.ontrack = (e) => { vid.srcObject = e.streams[0] || new MediaStream([e.track]); vid.play().catch(() => {}); };
              pc.ondatachannel = (e) => setupDc(e.channel);
              pc.onconnectionstatechange = () => {
                if (!pc) return;
                if (pc.connectionState === "connected") { say("🔴 Jonli dars"); $("dkwBox").classList.add("live"); }
                if (["failed", "disconnected"].includes(pc.connectionState)) { say("⚠️ Aloqa uzildi — qayta ulanmoqda…"); pc.close(); pc = null; startHello(); }
              };
              await pc.setRemoteDescription({ type: "offer", sdp: m.sdp }); await flushIce(pc);
              // Ovoz yo'lini ikki tomonlama ochib qo'yamiz: ustoz so'z berganda qayta ulanmasdan gapirish mumkin bo'lsin
              pc.getTransceivers().forEach((tr) => { if (tr.receiver && tr.receiver.track && tr.receiver.track.kind === "audio") { try { tr.direction = "sendrecv"; tr.sender._audio = true; } catch (er) { /* bo'sh */ } } });
              const a = await pc.createAnswer(); await pc.setLocalDescription(a);
              room.send({ t: "v-answer", id, sdp: a.sdp }); say("📶 Ulanmoqda…");
            } else if (m.t === "v-ice" && m.from === "b" && pc) await addIce(pc, m.c);
            else if (m.t === "v-end") { if (pc) pc.close(); pc = null; vid.srcObject = null; $("dkwBox").classList.remove("live"); say("⏹ Ustoz efirni tugatdi"); allow = false; hand = false; if (micTrack) { micTrack.stop(); micTrack = null; } mbShow(false, ""); micUi(); }
            else if (m.t === "v-start" && !pc) startHello();
          } catch (e) { say("Xato: " + e.message); }
        });
        startHello();
        setTimeout(() => { if (!pc) say("⏳ Ustoz efirni boshlashi kutilmoqda… (kod to‘g‘riligini tekshiring)"); }, 6000);
        try { if (navigator.wakeLock) await navigator.wakeLock.request("screen"); } catch (e) { /* bo'sh */ }
      } catch (e) { say("❌ " + e.message); }
    }
    const sndBtn = () => (snd.textContent = vid.muted ? "🔊 Ovozni yoqish" : "🔈 Ovoz yoqiq");
    snd.onclick = () => { vid.muted = !vid.muted; vid.play().catch(() => {}); sndBtn(); };
    $("dkwGo").onclick = () => { vid.muted = false; sndBtn(); watch(); }; // tugma bosilgani uchun brauzer ovozga ruxsat beradi
    $("dkwFull").onclick = () => { const el = $("dkwBox"); (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); };
    addEventListener("pagehide", () => room && room.send({ t: "v-bye", id }));
    if (codeIn.value.length === 4) { say("Kirish uchun “▶ Ko‘rish” ni bosing"); }
    // Hozir bo'layotgan efirlar — bitta bosish bilan kirish
    const listEl = $("dkwList");
    if (window.SofiLobby) window.SofiLobby.watch((l) => {
      listEl.hidden = !l.length;
      const html = `<div class="dkw-h">🔴 Hozir jonli efir bo‘lyapti</div>` + l.map((e) => `<button data-code="${e.code}" class="${e.code === codeIn.value && pc ? "on" : ""}"><span><b>${window.SofiLobby.esc(e.title)}</b><small>${e.screen ? "🖥 ekran · " : ""}👥 ${e.n} · kod ${e.code}</small></span><em>${e.code === codeIn.value && pc ? "Ko‘rmoqdasiz" : "▶ Kirish"}</em></button>`).join("");
      if (html === listEl._h) return; listEl._h = html; listEl.innerHTML = html;
      listEl.querySelectorAll("button").forEach((b) => (b.onclick = () => { codeIn.value = b.dataset.code; vid.muted = false; sndBtn(); watch(); }));
      if (!pc && !codeIn.value && l.length) say("Ro‘yxatdan darsni tanlang yoki kodni kiriting");
    });
    return;
  }

  // =====================================================================
  // DOSKA
  // =====================================================================
  const root = $("dk"), video = $("dkVideo"), cDraw = $("dkDraw"), c3d = $("dk3d"), cHand = $("dkHand"), cAR = $("dkAR");
  const g = cDraw.getContext("2d"), gh = cHand.getContext("2d"), ga = cAR.getContext("2d");
  const statusEl = $("dkStatus"), panel = $("dkPanel");
  let W = 0, H = 0, DPR = 1;
  const COLORS = ["#ffffff", "#fde047", "#f87171", "#4ade80", "#60a5fa", "#f472b6", "#111827"];
  const S = { tool: "pen", color: COLORS[0], size: 5, strokes: [], cur: null, bg: "board", mirror: true, hands: false, airDraw: true };
  let statusT = 0;
  const status = (t, ms = 3500) => { statusEl.textContent = t; statusEl.hidden = !t; clearTimeout(statusT); if (t && ms) statusT = setTimeout(() => (statusEl.hidden = true), ms); };

  // ---------- chizish ----------
  function paint(st, from = 0) {
    const p = st.pts; if (!p.length) return;
    g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = st.size;
    g.globalCompositeOperation = st.erase ? "destination-out" : "source-over"; g.strokeStyle = st.color; g.fillStyle = st.color;
    if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], st.size / 2, 0, 7); g.fill(); }
    else {
      g.beginPath();
      const i0 = Math.max(1, from);
      g.moveTo(...(i0 > 1 ? [(p[i0 - 2][0] + p[i0 - 1][0]) / 2, (p[i0 - 2][1] + p[i0 - 1][1]) / 2] : p[0]));
      for (let i = i0; i < p.length; i++) { const mx = (p[i - 1][0] + p[i][0]) / 2, my = (p[i - 1][1] + p[i][1]) / 2; g.quadraticCurveTo(p[i - 1][0], p[i - 1][1], mx, my); }
      g.stroke();
    }
    g.restore();
  }
  function redraw() { g.clearRect(0, 0, W, H); S.strokes.forEach((s) => paint(s)); }
  function strokeStart(x, y, opt = {}) { const st = { color: opt.color || S.color, size: opt.size || (S.tool === "erase" ? S.size * 4 : S.size), erase: opt.erase ?? S.tool === "erase", pts: [[x, y]] }; S.strokes.push(st); paint(st); return st; }
  function strokeAdd(st, x, y) { const l = st.pts[st.pts.length - 1]; if (Math.hypot(x - l[0], y - l[1]) < 1.5) return; st.pts.push([x, y]); paint(st, st.pts.length - 1); }

  // ---------- 3D shakllar (Three.js, piksel koordinatalarida ortografik kamera) ----------
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas: c3d, alpha: true, antialias: true, preserveDrawingBuffer: true });
  const scene = new T.Scene(), cam = new T.OrthographicCamera(0, 1, 0, 1, -2000, 2000);
  scene.add(new T.AmbientLight(0xffffff, 0.65)); const sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(-0.5, 0.8, 1); scene.add(sun);
  const KINDS = { kub: ["🧊 Kub", () => new T.BoxGeometry(1.5, 1.5, 1.5)], prizma: ["🔺 Prizma", () => new T.CylinderGeometry(1, 1, 1.8, 3)], piramida: ["⛰ Piramida", () => new T.ConeGeometry(1.15, 1.7, 4)], shar: ["⚽ Shar", () => new T.SphereGeometry(1, 32, 20)], silindr: ["🥫 Silindr", () => new T.CylinderGeometry(0.8, 0.8, 1.8, 40)], konus: ["🍦 Konus", () => new T.ConeGeometry(0.95, 1.8, 40)], oltiburchak: ["⬡ 6-prizma", () => new T.CylinderGeometry(1, 1, 1.5, 6)], tetraedr: ["△ Tetraedr", () => new T.TetrahedronGeometry(1.25)], oktaedr: ["◇ Oktaedr", () => new T.OctahedronGeometry(1.2)] };
  const SCOL = [0xf97316, 0x38bdf8, 0xfacc15, 0x22c55e, 0xa78bfa, 0xef4444, 0x2dd4bf, 0xf472b6];
  const shapes = []; let sel = null, rotMode = false;
  function addShape(kind, x, y, quiet) {
    if (shapes.length >= 10) { const o = shapes.shift(); scene.remove(o.mesh); }
    const geo = KINDS[kind][1](), col = SCOL[(shapes.length + Object.keys(KINDS).indexOf(kind)) % SCOL.length];
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.86, roughness: 0.55, flatShading: !/shar|silindr|konus/.test(kind) }));
    mesh.add(new T.LineSegments(new T.EdgesGeometry(geo, 20), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })));
    const sh = { kind, mesh, x, y, s: Math.max(55, Math.min(W, H) * 0.11), rx: 0.45, ry: 0.6, rz: 0, held: false, pop: 0 };
    scene.add(mesh); shapes.push(sh);
    if (!quiet) status(`${KINDS[kind][0]} qo‘shildi — ✋ bilan ushlab suring`, 2200);
    return sh;
  }
  function delShape(sh) { const i = shapes.indexOf(sh); if (i < 0) return; scene.remove(sh.mesh); shapes.splice(i, 1); if (sel === sh) select(null); }
  const shapeAt = (x, y, pad = 1.15) => { let best = null, bd = 1e9; for (const sh of shapes) { const d = Math.hypot(x - sh.x, y - sh.y); if (d < sh.s * 1.25 * pad && d < bd) { bd = d; best = sh; } } return best; };
  const selBar = $("dkSel");
  function select(sh) { sel = sh; selBar.hidden = !sh; }
  function render3d(dt) {
    for (const sh of shapes) {
      if (!sh.held && sel !== sh) sh.ry += dt * 0.5;
      sh.pop = Math.min(1, sh.pop + dt * 4);
      const k = sh.s * (0.6 + 0.4 * (1 - Math.pow(1 - sh.pop, 3)));
      sh.mesh.position.set(sh.x, H - sh.y, 0); sh.mesh.scale.setScalar(k); sh.mesh.rotation.set(sh.rx, sh.ry, sh.rz);
      sh.mesh.material.emissive.setHex(sh.held || sel === sh ? 0x333333 : 0);
    }
    if (sel) { selBar.style.left = Math.max(110, Math.min(W - 110, sel.x)) + "px"; selBar.style.top = Math.min(H - 60, sel.y + sel.s * 1.5 + 8) + "px"; }
    renderer.render(scene, cam);
  }

  // ---------- o'lcham ----------
  function resize() {
    W = root.clientWidth; H = root.clientHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [cDraw, cHand, cAR]) { c.width = W * DPR; c.height = H * DPR; }
    g.setTransform(DPR, 0, 0, DPR, 0, 0); gh.setTransform(DPR, 0, 0, DPR, 0, 0); ga.setTransform(DPR, 0, 0, DPR, 0, 0);
    renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
    cam.left = 0; cam.right = W; cam.top = H; cam.bottom = 0; cam.updateProjectionMatrix();
    redraw();
  }
  addEventListener("resize", resize);

  // ---------- ko'rsatkich (barmoq / sichqoncha) ----------
  const ptrs = new Map(); let drag = null, pinch0 = null;
  cDraw.addEventListener("pointerdown", (e) => {
    cDraw.setPointerCapture(e.pointerId); $("dkShapes").hidden = true;
    const x = e.clientX, y = e.clientY; ptrs.set(e.pointerId, [x, y]);
    const hit = shapeAt(x, y, 1);
    if (S.tool === "move" || (hit && S.tool !== "erase" && sel === hit)) {
      if (ptrs.size === 2 && sel) { const [a, b] = [...ptrs.values()]; pinch0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), s: sel.s, rz: sel.rz }; drag = null; return; }
      select(hit); if (hit) { hit.held = true; drag = { sh: hit, ox: hit.x - x, oy: hit.y - y, lx: x, ly: y }; }
      return;
    }
    select(null);
    if (ptrs.size === 1) S.cur = strokeStart(x, y);
  });
  cDraw.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    const x = e.clientX, y = e.clientY; ptrs.set(e.pointerId, [x, y]);
    if (pinch0 && ptrs.size === 2 && sel) { const [a, b] = [...ptrs.values()]; sel.s = Math.max(30, Math.min(Math.min(W, H) * 0.45, pinch0.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0.d)); sel.rz = pinch0.rz - (Math.atan2(b[1] - a[1], b[0] - a[0]) - pinch0.a); return; }
    if (drag) { if (rotMode) { drag.sh.ry += (x - drag.lx) * 0.012; drag.sh.rx += (y - drag.ly) * 0.012; } else { drag.sh.x = x + drag.ox; drag.sh.y = y + drag.oy; } drag.lx = x; drag.ly = y; return; }
    if (S.cur) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const c of ev.length ? ev : [e]) strokeAdd(S.cur, c.clientX, c.clientY); }
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (drag) { drag.sh.held = false; drag = null; } if (ptrs.size < 2) pinch0 = null; S.cur = null; };
  cDraw.addEventListener("pointerup", up); cDraw.addEventListener("pointercancel", up);
  cDraw.addEventListener("wheel", (e) => { const sh = shapeAt(e.clientX, e.clientY, 1) || sel; if (!sh) return; e.preventDefault(); sh.s = Math.max(30, Math.min(Math.min(W, H) * 0.45, sh.s * (e.deltaY < 0 ? 1.08 : 0.92))); }, { passive: false });

  // ---------- kamera ----------
  let localStream = null, pc = null, room = null;
  function setVideo(stream, mirror) {
    try { video.srcObject = stream; } catch (e) { video.src = stream ? URL.createObjectURL(stream) : ""; } // eski brauzerlar
    video.play().catch(() => {});
    root.classList.toggle("has-cam", !!stream); S.mirror = mirror; root.classList.toggle("mirror", mirror);
    if (stream && S.bg !== "cam") setBg("cam");
    if (stream) setTimeout(() => preloadHands().catch(() => {}), 400); // ishoralar tugmasi bosilganda tayyor tursin
    if (!stream && S.bg === "cam") setBg("board");
    mark();
  }
  /** Kamera olish: yangi usul (mediaDevices) yoki eski brauzerlardagi usul (webkit/moz getUserMedia) */
  function getCam(constraints) {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) return navigator.mediaDevices.getUserMedia(constraints);
    const old = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia || navigator.msGetUserMedia;
    if (old) return new Promise((res, rej) => old.call(navigator, constraints, res, rej));
    const e = new Error("NO_API"); e.name = "NoApi"; return Promise.reject(e);
  }
  /** Doska kamerasi ochilmasa — sababi va yechimi */
  function camHelp(e) {
    const ua = navigator.userAgent, http = location.protocol !== "https:" && !/^(localhost|127\.)/.test(location.hostname);
    const browser = /Edg\//.test(ua) ? "Microsoft Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? (/; wv\)/.test(ua) ? "Android ichki brauzeri (WebView)" : "Chrome") : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Noma’lum brauzer";
    let why, fix;
    if (http) { why = "Sahifa <b>http://</b> bilan ochilgan. Brauzerlar kamerani faqat xavfsiz <b>https://</b> sahifada beradi."; fix = `Manzilni boshida <b>https</b> bilan oching: <span class="url">https://${location.host}${location.pathname}</span>`; }
    else if (e && e.name === "NoApi") { why = `Bu brauzer (<b>${browser}</b>) kamerani qo‘llab-quvvatlamaydi — u eski yoki cheklangan.`; fix = "Doskaga <b>Google Chrome</b> (Android doskalarda Play Market yoki APK orqali) o‘rnating yoki doskaning Windows (OPS) qismidagi Chrome/Edge da oching."; }
    else if (e && e.name === "NotAllowedError") { why = "Kameraga ruxsat berilmagan."; fix = "Manzil satri yonidagi 🔒 belgisini bosib, <b>Kamera → Ruxsat berish</b> ni tanlang va sahifani yangilang. Doska sozlamalarida ham brauzerga kamera ruxsatini bering."; }
    else if (e && (e.name === "NotFoundError" || e.name === "OverconstrainedError")) { why = "Doskada kamera topilmadi."; fix = "Doskaning kamerasi ulanganini (USB kamera bo‘lsa — kabelini) tekshiring. Kamerasi yo‘q doskada telefonni kamera qilib ulang."; }
    else if (e && e.name === "NotReadableError") { why = "Kamera boshqa dastur tomonidan band (masalan, Zoom yoki kamera ilovasi ochiq)."; fix = "Kamerani ishlatayotgan dasturni yoping va qayta urinib ko‘ring."; }
    else { why = "Kamerani ochib bo‘lmadi: " + ((e && e.message) || "noma’lum xato"); fix = "Sahifani yangilab qayta urinib ko‘ring yoki boshqa brauzerda oching."; }
    showPanel(`<h2>📷 Doska kamerasi ochilmadi</h2><p><b>Sababi:</b> ${why}</p><p><b>Yechim:</b> ${fix}</p>
      <p class="muted">Brauzer: ${browser}</p>
      <button class="go" id="dkTryCam">🔄 Qayta urinish</button> <button class="go" id="dkUsePhone" style="background:#38bdf8">📱 Telefonni kamera qilish</button>`);
    $("dkTryCam").onclick = () => { panel.hidden = true; toggleCam(); };
    $("dkUsePhone").onclick = async () => { await phoneCam(); mark(); };
  }
  async function toggleCam() {
    if (localStream) { localStream.getTracks().forEach((t) => t.stop()); localStream = null; setVideo(null, true); return; }
    try {
      // avval yuqori sifat, bo'lmasa — istalgan kamera
      try { localStream = await getCam({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
      catch (e1) { if (e1.name === "NoApi" || e1.name === "NotAllowedError") throw e1; localStream = await getCam({ video: true, audio: false }); }
      closePhone(); setVideo(localStream, true); status("📷 Doska kamerasi yoqildi. Qo‘l ishoralari uchun “🖐 Ishoralar” ni bosing.");
      if (S.wantHands && !S.hands) { S.hands = true; mark(); initHands(); }
    } catch (e) { localStream = null; camHelp(e); }
  }
  function closePhone() { if (pc) { pc.close(); pc = null; } if (room) { room.leave(); room = null; } if (phoneAudio) { phoneAudio = null; liveAudioSrc(); } }
  async function phoneCam() {
    closePhone();
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const url = location.origin + location.pathname + "?cam=" + code + (LOCAL ? "&net=local" : "");
    showPanel(`<h2>📱 Telefonni kamera qilib ulash</h2>
      <div>1. Telefonda shu manzilni oching:</div><span class="url">${url.replace(/^https?:\/\//, "")}</span>
      <div style="margin-top:8px">2. Yoki telefonda <b>Doska → 📱 Telefon</b> sahifasida kodni kiriting:</div><div class="code">${code}</div>
      <div class="muted" id="dkPhSt">⏳ Telefon kutilmoqda…</div>
      <div class="muted">Telefon va doska bitta Wi-Fi tarmog‘ida bo‘lsa, aloqa eng ishonchli ishlaydi. Telefonni shtativga yoki kitoblar ustiga o‘rnatib, qo‘lingiz ko‘rinadigan qilib qo‘ying.</div>`);
    const say = (t) => { const el = $("dkPhSt"); if (el) el.textContent = t; };
    try {
      room = await joinRoom(code, async (m) => {
        try {
          if (m.t === "hello") {
            if (pc && pc.connectionState !== "failed" && pc.connectionState !== "closed") { if (pc.signalingState === "stable" && !pc.remoteDescription) room.send({ t: "ready" }); return; }
            pc = new RTCPeerConnection(ICE);
            pc.onicecandidate = (e) => e.candidate && room.send({ t: "ice", from: "b", c: e.candidate.toJSON() });
            pc.ontrack = (e) => { if (e.track.kind === "audio") { phoneAudio = new MediaStream([e.track]); const au = new Audio(); au.muted = true; au.srcObject = phoneAudio; au.play().catch(() => {}); phoneAudio._el = au; liveAudioSrc(); return; } if (localStream) { localStream.getTracks().forEach((t) => t.stop()); localStream = null; } setVideo(e.streams[0] || new MediaStream([e.track]), pc._mirror || false); if (S.wantHands && !S.hands) { S.hands = true; mark(); initHands(); } say("✅ Telefon ulandi!"); status("📱 Telefon kamerasi ulandi", 3000); setTimeout(() => (panel.hidden = true), 900); };
            pc.onconnectionstatechange = () => { if (pc && ["failed", "disconnected", "closed"].includes(pc.connectionState)) status("⚠️ Telefon bilan aloqa uzildi", 5000); };
            room.send({ t: "ready" }); say("📶 Telefon topildi, ulanmoqda…");
          } else if (m.t === "offer" && pc && !pc.remoteDescription) { pc._mirror = !!m.mirror; await pc.setRemoteDescription({ type: "offer", sdp: m.sdp }); await flushIce(pc); const a = await pc.createAnswer(); await pc.setLocalDescription(a); room.send({ t: "answer", sdp: a.sdp }); }
          else if (m.t === "ice" && m.from === "p" && pc) await addIce(pc, m.c);
          else if (m.t === "mirror") { S.mirror = !!m.v; root.classList.toggle("mirror", S.mirror); }
        } catch (e) { say("Xato: " + e.message); }
      });
    } catch (e) { say("❌ " + e.message); }
  }

  // =====================================================================
  // JONLI EFIR (o'quvchilarga ovozli uzatish) va DARSNI YOZIB OLISH
  // Doska tasviri (fon + kamera + yozuv + 3D) bitta kanvasga yig'iladi, ovoz — telefon yoki doska mikrofonidan.
  // =====================================================================
  let phoneAudio = null;
  const BGCOL = { board: "#0f3a2c", black: "#0b0d12", white: "#f8fafc", cam: "#000" };
  const LV = { on: false, room: null, code: "", peers: new Map(), cv: null, cx: null, stream: null, ac: null, gain: null, an: null, lvl: null,
    mic: false, micStream: null, src: null, srcKind: "", rec: null, chunks: [], recT0: 0, last: 0, badgeT: 0,
    dest: null, cvTrack: null, auTrack: null, lobby: null, annT: 0, wk: null, view: "board", scr: null, scrVid: null, scrSrc: null,
    title: (() => { try { return localStorage.getItem("sofi_efir_title") || ""; } catch (e) { return ""; } })() };
  const liveSize = () => { const k = Math.min(1, 1280 / Math.max(W, 1)); return [Math.round((W * k) / 2) * 2 || 2, Math.round((H * k) / 2) * 2 || 2]; };
  function liveInit() {
    if (LV.stream) return;
    const cv = document.createElement("canvas"); [cv.width, cv.height] = liveSize();
    if (!cv.captureStream) throw new Error("Bu brauzer efir/yozishni qo‘llamaydi — Chrome yoki Edge da oching");
    LV.cv = cv; LV.cx = cv.getContext("2d"); liveDraw(performance.now(), true);
    const vs = cv.captureStream(24);
    try { vs.getVideoTracks()[0].contentHint = "detail"; } catch (e) { /* bo'sh */ } // yozuvlar tiniq chiqsin
    const AC = window.AudioContext || window.webkitAudioContext;
    LV.ac = new AC(); const dest = (LV.dest = LV.ac.createMediaStreamDestination());
    LV.gain = LV.ac.createGain(); LV.gain.gain.value = 0; LV.gain.connect(dest);
    LV.an = LV.ac.createAnalyser(); LV.an.fftSize = 256; LV.gain.connect(LV.an); LV.lvl = new Uint8Array(LV.an.fftSize);
    LV.cvTrack = vs.getVideoTracks()[0]; LV.auTrack = dest.stream.getAudioTracks()[0];
    LV.stream = new MediaStream([LV.cvTrack, LV.auTrack]);
    // Ustoz boshqa oynaga (masalan, Amaliy darsga) o'tsa ham efir to'xtamasin: fon oynada taymer sekinlashadi, Worker esa yo'q
    try {
      LV.wk = new Worker(URL.createObjectURL(new Blob(["setInterval(function(){postMessage(0)},40)"], { type: "text/javascript" })));
      LV.wk.onmessage = () => {
        const t = performance.now();
        if (document.hidden && (LV.on || LV.rec)) { if (LV.view !== "screen") render3d(0); liveDraw(t); }
        if (LV.on && t - LV.annT > 3000) { LV.annT = t; announce(); }
      };
    } catch (e) { setInterval(() => { if (LV.on) announce(); }, 3000); }
  }
  const curVideo = () => (LV.view === "screen" && LV.scr ? LV.scr.getVideoTracks()[0] : LV.cvTrack);
  /** O'quvchilar sahifasida "🔴 Jonli efir bo'lyapti" chiqishi uchun e'lon */
  function announce() { if (LV.on && LV.lobby) LV.lobby.send({ t: "live", code: LV.code, title: LV.title || "Jonli dars", n: liveViewers(), screen: LV.view === "screen" }); }
  function setView(v) {
    LV.view = v === "screen" && LV.scr ? "screen" : "board";
    const tr = curVideo();
    LV.peers.forEach((p) => p.getSenders().forEach((s) => { if (s.track && s.track.kind === "video" && s.track !== tr) s.replaceTrack(tr).catch(() => {}); }));
    announce(); mark(); liveBadge();
  }
  /** 🖥 Ekranni ulashish: Amaliy dars oynasi (yoki butun ekran) o'quvchilarga ovoz bilan boradi */
  async function shareToggle() {
    if (LV.scr) return shareStop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      showPanel(`<h2>🖥 Ekranni ulashib bo‘lmadi</h2><p>Bu qurilma brauzeri ekran ulashishni qo‘llamaydi (Android doska brauzeri yoki telefon).</p><p><b>Yechim:</b> doskaning <b>Windows (OPS)</b> qismida yoki kompyuterda <b>Google Chrome / Microsoft Edge</b> da oching. Doska, kamera va ovoz efiri bu yerda ham ishlayveradi.</p>`);
      return;
    }
    try { liveInit(); } catch (e) { status("❌ " + e.message, 6000); return; }
    let st;
    try { st = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 24, max: 30 } }, audio: true, selfBrowserSurface: "exclude", surfaceSwitching: "include", systemAudio: "include" }); }
    catch (e) { if (e.name !== "NotAllowedError" && e.name !== "AbortError") status("❌ Ekran ulashilmadi: " + e.message, 6000); return; }
    LV.scr = st; const vt = st.getVideoTracks()[0];
    try { vt.contentHint = "detail"; } catch (e) { /* bo'sh */ }
    vt.addEventListener("ended", shareStop);
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = st; v.play().catch(() => {}); LV.scrVid = v;
    if (st.getAudioTracks().length) { LV.scrSrc = LV.ac.createMediaStreamSource(new MediaStream(st.getAudioTracks())); LV.scrSrc.connect(LV.dest); LV.ac.resume().catch(() => {}); }
    if (!LV.mic) await setMic(true);
    setView("screen");
    status("🖥 Ekran o‘quvchilarga uzatilmoqda" + (LV.on ? "" : " — efirni ham boshlang (📡)"), 4000);
    if (!panel.hidden) livePanel();
  }
  function shareStop() {
    if (!LV.scr) return;
    LV.scr.getTracks().forEach((t) => t.stop()); LV.scr = null;
    if (LV.scrSrc) { try { LV.scrSrc.disconnect(); } catch (e) { /* bo'sh */ } LV.scrSrc = null; }
    if (LV.scrVid) { LV.scrVid.srcObject = null; LV.scrVid = null; }
    setView("board"); status("🖊 O‘quvchilar yana doskani ko‘rmoqda", 2500);
    if (!panel.hidden) livePanel();
  }
  /** Ovoz manbai: telefon ulangan bo'lsa — telefon mikrofoni, aks holda — doska mikrofoni */
  async function liveAudioSrc() {
    if (!LV.ac) return;
    const want = !LV.mic ? "" : phoneAudio ? "phone" : "board";
    if (want === LV.srcKind) return;
    if (LV.src) { try { LV.src.disconnect(); } catch (e) { /* bo'sh */ } LV.src = null; }
    if (LV.micStream) { LV.micStream.getTracks().forEach((t) => t.stop()); LV.micStream = null; }
    LV.srcKind = want; LV.gain.gain.value = want ? 1 : 0;
    if (want === "phone") LV.src = LV.ac.createMediaStreamSource(phoneAudio);
    else if (want === "board") {
      try { LV.micStream = await getCam({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }); }
      catch (e) { LV.mic = false; LV.srcKind = ""; mark(); status("🎙 Mikrofon ochilmadi: " + (e.name === "NotAllowedError" ? "ruxsat berilmadi (🔒 → Mikrofon → Ruxsat)" : e.name === "NotFoundError" ? "doskada mikrofon yo‘q — telefonni ulang" : e.message), 7000); return; }
      LV.src = LV.ac.createMediaStreamSource(LV.micStream);
    }
    if (LV.src) LV.src.connect(LV.gain);
    LV.ac.resume().catch(() => {});
    if (want) status(want === "phone" ? "🎙 Ovoz telefon mikrofonidan olinmoqda" : "🎙 Doska mikrofoni yoqildi", 2500);
  }
  async function setMic(on) { liveInit(); LV.mic = on; LV.srcKind = on ? "?" : LV.srcKind; if (!on) LV.srcKind = "x"; await liveAudioSrc(); mark(); liveBadge(); }
  function drawCover(x, w, h, X = 0, Y = 0) {
    const vw = video.videoWidth, vh = video.videoHeight, k = Math.max(w / vw, h / vh), dw = vw * k, dh = vh * k;
    x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
    if (S.mirror) { x.translate(X * 2 + w, 0); x.scale(-1, 1); }
    x.drawImage(video, X + (w - dw) / 2, Y + (h - dh) / 2, dw, dh); x.restore();
  }
  /** Har kadrda (3D chizilgandan so'ng) efir kanvasini yangilash */
  function liveDraw(t, force) {
    if (!LV.cv || (!force && !LV.on && !LV.rec)) return;
    if (!force && t - LV.last < 40) return; LV.last = t;
    const cv = LV.cv, x = LV.cx, [w, h] = liveSize();
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const vok = video.srcObject && video.videoWidth && video.readyState >= 2;
    const sv = LV.scrVid;
    if (LV.view === "screen" && sv && sv.videoWidth) { // ulashilgan ekran (yozuv uchun) + burchakda ustoz
      x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
      const k = Math.min(w / sv.videoWidth, h / sv.videoHeight), dw = sv.videoWidth * k, dh = sv.videoHeight * k;
      x.drawImage(sv, (w - dw) / 2, (h - dh) / 2, dw, dh);
      if (vok) { const pw = Math.round(w * 0.2), ph = Math.round((pw * 3) / 4), X = w - pw - 12, Y = h - ph - 12; x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(X - 3, Y - 3, pw + 6, ph + 6); drawCover(x, pw, ph, X, Y); }
      return;
    }
    x.fillStyle = BGCOL[S.bg] || "#000"; x.fillRect(0, 0, w, h);
    if (vok && S.bg === "cam") drawCover(x, w, h);
    x.drawImage(cDraw, 0, 0, w, h); x.drawImage(c3d, 0, 0, w, h); x.drawImage(cAR, 0, 0, w, h);
    if (vok && S.bg !== "cam") { // fon kamera bo'lmasa, ustoz burchakda ko'rinadi
      const pw = Math.round(w * 0.24), ph = Math.round((pw * 3) / 4), X = w - pw - 12, Y = h - ph - 12;
      x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(X - 3, Y - 3, pw + 6, ph + 6); drawCover(x, pw, ph, X, Y);
    }
  }
  function liveLevel() { if (!LV.an || !LV.mic) return 0; LV.an.getByteTimeDomainData(LV.lvl); let m = 0; for (const v of LV.lvl) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 60); }
  const liveViewers = () => [...LV.peers.values()].filter((p) => p.connectionState === "connected").length;
  function liveBadge() {
    let el = $("dkLive"); if (!el) { el = document.createElement("button"); el.id = "dkLive"; el.className = "dk-live"; el.onclick = livePanel; root.append(el); }
    el.hidden = !LV.on && !LV.rec && !LV.mic && !LV.scr;
    const p = [];
    if (LV.on) { const hn = [...CL.values()].filter((x) => x.hand).length, sp = [...CL.values()].filter((x) => x.allow).length; p.push(`<b class="red">● EFIR</b> ${LV.code} · 👥 ${liveViewers()}${hn ? ` · ✋ ${hn}` : ""}${sp ? ` · 🎙 ${sp}` : ""}`); }
    if (LV.rec) { const s = Math.floor((performance.now() - LV.recT0) / 1000); p.push(`<b class="red">⏺</b> ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`); }
    if (LV.scr) p.push(LV.view === "screen" ? "🖥 Ekran" : "🖊 Doska");
    if (LV.mic) p.push(`🎙<i style="--l:${liveLevel().toFixed(2)}"></i>`);
    el.innerHTML = p.join('<span class="sep"></span>');
  }
  async function liveStart() {
    liveInit();
    LV.code = String(Math.floor(1000 + Math.random() * 9000));
    try { LV.room = await joinRoom("e" + LV.code, liveMsg); } catch (e) { status("❌ Efir boshlanmadi: " + e.message, 6000); return; }
    try { LV.lobby = await joinRoom("lobby", (m) => { if (m.t === "who") announce(); }); } catch (e) { LV.lobby = null; }
    LV.on = true; LV.room.send({ t: "v-start" }); announce();
    try { localStorage.setItem("sofi_my_efir", LV.code); } catch (e) { /* bo'sh */ }
    if (!LV.mic) await setMic(true);
    mark(); liveBadge(); livePanel();
  }
  function liveStop() {
    if (LV.room) { LV.room.send({ t: "v-end" }); const r = LV.room; setTimeout(() => r.leave(), 400); }
    try { localStorage.removeItem("sofi_my_efir"); } catch (e) { /* bo'sh */ }
    if (LV.lobby) { LV.lobby.send({ t: "off", code: LV.code }); const l = LV.lobby; LV.lobby = null; setTimeout(() => l.leave(), 400); }
    LV.peers.forEach((p) => p.close()); LV.peers.clear(); LV.room = null; LV.on = false;
    [...CL.keys()].forEach(clDrop); MB.on = false; mbClose();
    if (!LV.rec && LV.mic) setMic(false);
    mark(); liveBadge(); status("⏹ Efir tugatildi", 2500);
  }
  // ---------- Sinf: o'quvchilar ro'yxati, mikrofon boshqaruvi, kichik doskalar ----------
  // Har bir o'quvchi bilan efir ulanishi ichida DataChannel ochiladi (ism, ✋, mikrofon, chizgilar).
  const CL = new Map(); // id → { id, name, hand, mic, allow, strokes, partial, dc, el, gain, n }
  const MB = { on: false, task: "", open: false, big: null };
  let clN = 0;
  const clEsc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const clSend = (st, d) => { try { if (st.dc && st.dc.readyState === "open") st.dc.send(JSON.stringify(d)); } catch (e) { /* bo'sh */ } };
  const clAll = (d) => CL.forEach((st) => clSend(st, d));
  const clList = () => [...CL.values()].filter((s) => s.dc && s.dc.readyState === "open").sort((a, b) => (b.hand - a.hand) || a.n - b.n);
  function clStudent(id) {
    let st = CL.get(id);
    if (!st) { st = { id, name: "", hand: false, mic: false, allow: false, strokes: [], partial: null, dc: null, el: null, gain: null, n: ++clN }; CL.set(id, st); }
    return st;
  }
  function clDrop(id) {
    const st = CL.get(id); if (!st) return;
    if (st.el) { st.el.srcObject = null; st.el.remove(); }
    if (st.gain) { try { st.gain.disconnect(); } catch (e) { /* bo'sh */ } }
    CL.delete(id); clRefresh();
  }
  function clSetupDC(id, dc) {
    const st = clStudent(id); st.dc = dc;
    dc.onopen = () => { clSend(st, { t: "mb", on: MB.on, task: MB.task }); clSend(st, { t: "mic", allow: st.allow }); clSend(st, { t: "full?" }); clRefresh(); };
    dc.onclose = () => clRefresh();
    dc.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch (er) { return; }
      if (m.t === "hi") { st.name = String(m.name || "").slice(0, 30); clRefresh(); }
      else if (m.t === "hand") { st.hand = !!m.up; if (st.hand) status(`✋ ${st.name || "O‘quvchi " + st.n} qo‘l ko‘tardi`, 3000); clRefresh(); }
      else if (m.t === "mic") { st.mic = !!m.on; clRefresh(); }
      else if (m.t === "sp") { st.partial = m.s; mbDraw(st); }
      else if (m.t === "st") { st.partial = null; st.strokes.push(m.s); if (st.strokes.length > 400) st.strokes.shift(); mbDraw(st); }
      else if (m.t === "clr") { st.strokes = []; st.partial = null; mbDraw(st); }
      else if (m.t === "full") { st.strokes = Array.isArray(m.strokes) ? m.strokes.slice(-400) : []; st.partial = null; mbDraw(st); }
    };
  }
  /** O'quvchi ovozi: doska karnayida eshitiladi va efirga ham qo'shiladi (masofadagilar ham eshitsin) */
  function clAudio(id, stream) {
    const st = clStudent(id);
    if (!st.el) { st.el = document.createElement("audio"); st.el.autoplay = true; st.el.muted = true; st.el.hidden = true; document.body.append(st.el); }
    st.el.srcObject = stream; st.el.play().catch(() => {});
    try {
      liveInit();
      if (st.gain) { try { st.gain.disconnect(); } catch (e) { /* bo'sh */ } }
      const src = LV.ac.createMediaStreamSource(stream);
      st.gain = LV.ac.createGain(); st.gain.gain.value = st.allow ? 1 : 0;
      src.connect(st.gain); st.gain.connect(LV.ac.destination); st.gain.connect(LV.dest);
      LV.ac.resume().catch(() => {});
    } catch (e) { st.el.muted = !st.allow; }
  }
  function clAllow(st, on) {
    st.allow = on; if (!on) st.hand = false;
    if (st.gain) st.gain.gain.value = on ? 1 : 0; else if (st.el) st.el.muted = !on;
    clSend(st, { t: "mic", allow: on });
    if (on && LV.ac) LV.ac.resume().catch(() => {});
    clRefresh();
  }
  const clName = (st) => clEsc(st.name || "O‘quvchi " + st.n);
  function clRows() {
    const l = clList();
    if (!l.length) return `<p class="muted">Hali hech kim ulanmadi. O‘quvchilar kirishi bilan shu yerda ko‘rinadi.</p>`;
    return l.map((st) => `<div class="dkc-row ${st.hand ? "hand" : ""} ${st.allow ? "allow" : ""}" data-id="${st.id}">
        <span class="nm">${st.hand ? "✋ " : ""}${clName(st)}</span>
        <span class="mic">${st.allow ? (st.mic ? "🎙 gapirmoqda" : "🎙 ruxsat bor") : "🔇"}</span>
        <button type="button" class="go ${st.allow ? "stop" : ""}" data-mic>${st.allow ? "🔇 O‘chirish" : "🎙 So‘z berish"}</button>
      </div>`).join("");
  }
  function clRefresh() {
    const box = $("dkClRows");
    if (box) {
      box.innerHTML = clRows();
      box.querySelectorAll(".dkc-row").forEach((r) => { const st = CL.get(r.dataset.id); r.querySelector("[data-mic]").onclick = () => st && clAllow(st, !st.allow); });
      const n = $("dkClN"); if (n) n.textContent = clList().length;
      const hands = clList().filter((s) => s.hand).length, hb = $("dkClHands"); if (hb) hb.textContent = hands ? `✋ ${hands}` : "";
    }
    if (MB.open) mbGrid();
    liveBadge();
  }
  function clSection() {
    return `<div class="dkc">
        <div class="dkc-h"><b>👥 O‘quvchilar: <span id="dkClN">${clList().length}</span></b><span class="dkc-hands" id="dkClHands"></span>
          <button type="button" class="go off" id="dkClMute">🔇 Hammasini o‘chirish</button></div>
        <div class="dkc-rows" id="dkClRows">${clRows()}</div>
        <div class="dkl-row">
          <button type="button" class="go ${MB.on ? "stop" : ""}" id="dkMbOn">${MB.on ? "✍️ Kichik doskalarni yopish" : "✍️ Kichik doskalarni berish"}</button>
          ${MB.on ? `<button type="button" class="go" id="dkMbOpen">🔲 Doskalarni ko‘rish</button>` : ""}
        </div>
        <p class="muted">“🎙 So‘z berish” — o‘quvchi telefonida mikrofon tugmasi chiqadi, uning ovozi doskada va efirda eshitiladi. “✍️ Kichik doskalar” — har bir o‘quvchiga yozish uchun kichik doska chiqadi, ularning yozganini shu yerda jonli ko‘rasiz.</p>
      </div>`;
  }
  function clBind() {
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on("dkClMute", () => { CL.forEach((st) => { if (st.allow) clAllow(st, false); }); status("🔇 Barcha o‘quvchilar mikrofoni o‘chirildi", 2500); });
    on("dkMbOn", () => { MB.on = !MB.on; clAll({ t: "mb", on: MB.on, task: MB.task }); if (MB.on) mbOpen(); else mbClose(); if (!panel.hidden) livePanel(); });
    on("dkMbOpen", () => mbOpen());
    const rows = $("dkClRows"); if (rows) clRefresh();
  }

  // --- Kichik doskalar ko'rinishi (ustozda) ---
  function mbPaint(cv, st) {
    const x = cv.getContext("2d"), w = cv.width, h = cv.height;
    x.fillStyle = "#0f3a2c"; x.fillRect(0, 0, w, h);
    const k = Math.min(w, h) / 600;
    const one = (s) => {
      if (!s || !s.p || !s.p.length) return;
      x.save(); x.globalCompositeOperation = s.e ? "destination-out" : "source-over";
      x.strokeStyle = s.c || "#fff"; x.fillStyle = s.c || "#fff"; x.lineWidth = Math.max(1, (s.w || 4) * k * (s.e ? 4 : 1)); x.lineCap = "round"; x.lineJoin = "round";
      x.beginPath(); x.moveTo(s.p[0][0] * w, s.p[0][1] * h);
      if (s.p.length === 1) x.lineTo(s.p[0][0] * w + 0.1, s.p[0][1] * h);
      for (let i = 1; i < s.p.length; i++) x.lineTo(s.p[i][0] * w, s.p[i][1] * h);
      x.stroke(); x.restore();
    };
    st.strokes.forEach(one); one(st.partial);
    if (st.strokes.some((s) => s.e)) { // o'chirg'ich fonni ham o'chirmasin
      x.save(); x.globalCompositeOperation = "destination-over"; x.fillStyle = "#0f3a2c"; x.fillRect(0, 0, w, h); x.restore();
    }
  }
  function mbDraw(st) {
    if (!MB.open) return;
    const cv = document.querySelector(`#dkMB canvas[data-id="${st.id}"]`); if (cv) mbPaint(cv, st);
    if (MB.big === st.id) { const b = $("dkMbBig"); if (b) mbPaint(b, st); }
  }
  function mbOverlay() {
    let el = $("dkMB");
    if (!el) { el = document.createElement("div"); el.id = "dkMB"; el.className = "dk-mb"; root.append(el); }
    return el;
  }
  function mbGrid() {
    const el = mbOverlay(), l = clList();
    if (MB.big) { mbBig(); return; }
    el.innerHTML = `<div class="dk-mb-head"><b>✍️ O‘quvchilar doskalari · ${l.length}</b>
        <input id="dkMbTask" maxlength="80" placeholder="Topshiriq (o‘quvchilarga ko‘rinadi), masalan: 3/4 + 1/8 = ?" value="${clEsc(MB.task)}">
        <button type="button" class="go off" id="dkMbClr">🧹 Hammasini tozalash</button><button type="button" class="x" id="dkMbX" aria-label="Yopish">✕</button></div>
      <div class="dk-mb-grid">${l.length ? l.map((st) => `<figure data-id="${st.id}" class="${st.hand ? "hand" : ""}"><canvas data-id="${st.id}" width="320" height="200"></canvas><figcaption>${st.hand ? "✋ " : ""}${clName(st)}${st.allow ? " · 🎙" : ""}</figcaption></figure>`).join("") : `<p class="muted">O‘quvchilar ulanishini kuting…</p>`}</div>`;
    l.forEach((st) => { const cv = el.querySelector(`canvas[data-id="${st.id}"]`); if (cv) mbPaint(cv, st); });
    el.querySelectorAll("figure").forEach((f) => (f.onclick = () => { MB.big = f.dataset.id; mbBig(); }));
    $("dkMbX").onclick = mbClose;
    $("dkMbClr").onclick = () => { CL.forEach((st) => { st.strokes = []; st.partial = null; }); clAll({ t: "mbclr" }); mbGrid(); };
    const ti = $("dkMbTask"); let tt = 0;
    ti.oninput = () => { MB.task = ti.value.trim(); clearTimeout(tt); tt = setTimeout(() => clAll({ t: "mb", on: MB.on, task: MB.task }), 400); };
  }
  function mbBig() {
    const st = CL.get(MB.big); if (!st) { MB.big = null; mbGrid(); return; }
    const el = mbOverlay();
    el.innerHTML = `<div class="dk-mb-head"><button type="button" class="go off" id="dkMbBack">← Barcha doskalar</button><b>${st.hand ? "✋ " : ""}${clName(st)}</b>
        <button type="button" class="go ${st.allow ? "stop" : ""}" id="dkMbMic">${st.allow ? "🔇 Mikrofonni o‘chirish" : "🎙 So‘z berish"}</button>
        <button type="button" class="go off" id="dkMbClr1">🧹 Tozalash</button><button type="button" class="x" id="dkMbX" aria-label="Yopish">✕</button></div>
      <canvas id="dkMbBig" class="dk-mb-big" width="960" height="600"></canvas>`;
    mbPaint($("dkMbBig"), st);
    $("dkMbBack").onclick = () => { MB.big = null; mbGrid(); };
    $("dkMbMic").onclick = () => { clAllow(st, !st.allow); mbBig(); };
    $("dkMbClr1").onclick = () => { st.strokes = []; st.partial = null; clSend(st, { t: "mbclr" }); mbBig(); };
    $("dkMbX").onclick = mbClose;
  }
  function mbOpen() { MB.open = true; MB.big = null; panel.hidden = true; mbOverlay().hidden = false; mbGrid(); }
  function mbClose() { MB.open = false; MB.big = null; const el = $("dkMB"); if (el) el.hidden = true; }
  async function liveMsg(m) {
    try {
      if (m.t === "v-hello" && m.id) {
        let p = LV.peers.get(m.id);
        if (p && !["failed", "closed", "disconnected"].includes(p.connectionState)) return;
        if (p) p.close();
        p = new RTCPeerConnection(ICE); LV.peers.set(m.id, p);
        [curVideo(), LV.auTrack].forEach((t) => p.addTrack(t, LV.stream));
        clSetupDC(m.id, p.createDataChannel("cls"));
        p.ontrack = (e) => { if (e.track.kind === "audio") clAudio(m.id, e.streams[0] || new MediaStream([e.track])); };
        p.onicecandidate = (e) => e.candidate && LV.room && LV.room.send({ t: "v-ice", to: m.id, from: "b", c: e.candidate.toJSON() });
        p.onconnectionstatechange = () => {
          if (p.connectionState === "connected") { // ko'p o'quvchi bo'lsa ham tarmoq yetishi uchun tezlikni cheklaymiz
            p.getSenders().forEach((s) => { if (s.track && s.track.kind === "video" && s.getParameters) { const pr = s.getParameters(); if (!pr.encodings || !pr.encodings.length) pr.encodings = [{}]; pr.encodings[0].maxBitrate = LV.peers.size > 8 ? 600000 : 1200000; s.setParameters(pr).catch(() => {}); } });
            status("👤 Yangi o‘quvchi ulandi · jami " + liveViewers(), 2000); announce();
          }
          if (["failed", "closed"].includes(p.connectionState) && LV.peers.get(m.id) === p) LV.peers.delete(m.id);
          refreshLivePanel();
        };
        const o = await p.createOffer(); await p.setLocalDescription(o);
        LV.room.send({ t: "v-offer", to: m.id, sdp: o.sdp });
      } else if (m.t === "v-answer") { const p = LV.peers.get(m.id); if (p && !p.remoteDescription) { await p.setRemoteDescription({ type: "answer", sdp: m.sdp }); await flushIce(p); } }
      else if (m.t === "v-ice" && m.from === "v") { const p = LV.peers.get(m.id); if (p) await addIce(p, m.c); }
      else if (m.t === "v-bye") { const p = LV.peers.get(m.id); if (p) { p.close(); LV.peers.delete(m.id); } clDrop(m.id); refreshLivePanel(); }
    } catch (e) { /* bitta o'quvchi xatosi efirni to'xtatmasin */ }
  }
  async function recToggle() {
    if (LV.rec) { LV.rec.stop(); return; }
    try { liveInit(); } catch (e) { status("❌ " + e.message, 6000); return; }
    if (!window.MediaRecorder) { status("❌ Bu brauzer video yozishni qo‘llamaydi — Chrome yoki Edge da oching", 6000); return; }
    if (!LV.mic) await setMic(true);
    const mt = ["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) || "";
    let r; try { r = new MediaRecorder(LV.stream, mt ? { mimeType: mt, videoBitsPerSecond: 2500000 } : undefined); } catch (e) { status("❌ Yozib bo‘lmadi: " + e.message, 6000); return; }
    LV.chunks = []; r.ondataavailable = (e) => e.data && e.data.size && LV.chunks.push(e.data);
    r.onstop = () => {
      const blob = new Blob(LV.chunks, { type: (r.mimeType || "video/webm").split(";")[0] }), ext = /mp4/.test(blob.type) ? "mp4" : "webm";
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "dars-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + "." + ext; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      LV.rec = null; LV.chunks = []; if (!LV.on && LV.mic) setMic(false); mark(); liveBadge(); refreshLivePanel();
      status("💾 Dars videosi saqlandi (" + (blob.size / 1048576).toFixed(1) + " MB)", 5000);
    };
    r.start(1000); LV.rec = r; LV.recT0 = performance.now(); mark(); liveBadge(); refreshLivePanel();
    status("⏺ Dars yozilmoqda — ovoz bilan. To‘xtatish uchun ⏺ ni yana bosing.", 4000);
  }
  function livePanel() {
    const watchUrl = location.origin + location.pathname + "?watch=" + LV.code + (LOCAL ? "&net=local" : "");
    const src = LV.srcKind === "phone" ? "📱 telefon mikrofoni" : LV.srcKind === "board" ? "🖥 doska mikrofoni" : "o‘chiq";
    showPanel(`<h2>📡 Jonli dars</h2>
      ${LV.on ? `<div>O‘quvchilar telefon yoki kompyuterda shu manzilni ochadi:</div><span class="url">${watchUrl.replace(/^https?:\/\//, "")}</span>
      <div style="margin-top:8px">yoki <b>Doska → 👀 Darsni ko‘rish</b> sahifasida kodni kiritadi:</div><div class="code">${LV.code}</div>
      <div class="muted" id="dkLvN">👥 Ko‘rmoqda: <b>${liveViewers()}</b></div>`
      : `<p>Doskadagi hamma narsa — yozuvlar, 3D shakllar, kamera va <b>sizning ovozingiz</b> — o‘quvchilarga jonli uzatiladi yoki video qilib yozib olinadi. Efir boshlanishi bilan o‘quvchilarning Amaliy sahifasida <b>“🔴 Jonli efir bo‘lyapti”</b> xabari chiqadi — ular kod kiritmasdan kiradi.</p>`}
      ${LV.on ? clSection() : ""}
      <label class="dkl-title">Dars nomi (o‘quvchilarga ko‘rinadi): <input id="dkLvTitle" maxlength="60" placeholder="Masalan: 8-sinf · Fizika · Om qonuni" value="${LV.title.replace(/"/g, "&quot;")}"></label>

      <p class="muted">🎙 Ovoz: <b>${src}</b>. Telefon ulangan bo‘lsa, ovoz telefon mikrofonidan olinadi (ustozga yaqin turadi — aniqroq eshitiladi). Fon kamera bo‘lmasa, kamera tasviri o‘quvchilarga burchakda ko‘rinadi.</p>
      <div class="dkl-row">
        ${LV.on ? `<button class="go stop" id="dkLvStop">⏹ Efirni tugatish</button>` : `<button class="go" id="dkLvStart">📡 Efirni boshlash</button>`}
        <button class="go ${LV.mic ? "" : "off"}" id="dkLvMic">${LV.mic ? "🎙 Mikrofon yoqiq" : "🔇 Mikrofon o‘chiq"}</button>
        <button class="go ${LV.rec ? "stop" : "rec"}" id="dkLvRec">${LV.rec ? "⏹ Yozishni to‘xtatish" : "⏺ Darsni yozib olish"}</button>
        ${pc ? "" : `<button class="go off" id="dkLvPh">📱 Telefon (kamera + ovoz)</button>`}
      </div>
      <div class="dkl-share">
        <b>🖥 Ekranni ulashish</b> — Amaliy dars (matn, jonli tajriba, animatsiya) o‘quvchilarga ovozingiz bilan boradi.
        <ol><li><a href="amaliy.html" target="_blank" rel="noopener">📚 Amaliy darsni yangi oynada oching</a> va kerakli mavzuni tanlang.</li>
        <li>Shu yerga qaytib <b>“🖥 Ekranni ulashish”</b> ni bosing → <b>“Vkladka / Tab”</b> → Amaliy oynasini tanlang (“vkladka ovozini ulashish” ni yoqing).</li>
        <li>Endi Amaliy oynasida bemalol ishlang. Doskaga qaytib yozmoqchi bo‘lsangiz — <b>“🖊 Doskani ko‘rsatish”</b>.</li></ol>
        <div class="dkl-row">${LV.scr
          ? `<button class="go ${LV.view === "screen" ? "off" : ""}" id="dkLvView">${LV.view === "screen" ? "🖊 Doskani ko‘rsatish" : "🖥 Ekranni ko‘rsatish"}</button><button class="go stop" id="dkLvShare">⏹ Ulashishni to‘xtatish</button>`
          : `<button class="go" id="dkLvShare">🖥 Ekranni ulashish</button>`}</div>
      </div>`);
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on("dkLvStart", async () => { await liveStart(); });
    on("dkLvStop", () => { liveStop(); livePanel(); });
    on("dkLvMic", async () => { await setMic(!LV.mic); livePanel(); });
    on("dkLvRec", async () => { await recToggle(); livePanel(); });
    on("dkLvPh", async () => { await phoneCam(); mark(); });
    on("dkLvShare", async () => { await shareToggle(); livePanel(); });
    on("dkLvView", () => { setView(LV.view === "screen" ? "board" : "screen"); livePanel(); });
    clBind();
    const ti = $("dkLvTitle"); if (ti) ti.oninput = () => { LV.title = ti.value.trim(); try { localStorage.setItem("sofi_efir_title", LV.title); } catch (e) { /* bo'sh */ } announce(); };
  }
  function refreshLivePanel() { const n = $("dkLvN"); if (n) n.innerHTML = `👥 Ko‘rmoqda: <b>${liveViewers()}</b>`; liveBadge(); }
  addEventListener("pagehide", () => { if (LV.room) LV.room.send({ t: "v-end" }); if (LV.lobby) LV.lobby.send({ t: "off", code: LV.code }); });

  // ---------- qo'l ishoralari ----------
  const HL = { lm: null, loading: false, last: 0, hands: [{}, {}] };
  let handsP = null;
  /** Modulni fonda yuklash (bir marta). Kamera yoki telefon ulanishi bilan boshlanadi. */
  function preloadHands() {
    if (!handsP) handsP = (async () => {
      const v = await import("./lib/mediapipe/vision_bundle.mjs");
      const fs = await v.FilesetResolver.forVisionTasks("lib/mediapipe/wasm");
      const mk = (delegate) => v.HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: "lib/mediapipe/hand_landmarker.task", delegate }, runningMode: "VIDEO", numHands: 2, minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      try { return await mk("GPU"); } catch (e) { return await mk("CPU"); }
    })().catch((e) => { handsP = null; throw e; });
    return handsP;
  }
  async function initHands() {
    if (HL.lm || HL.loading) return; HL.loading = true;
    const t0 = performance.now();
    const slow = setTimeout(() => status("⏳ Qo‘l tanish moduli yuklanmoqda (faqat birinchi marta biroz vaqt oladi)…", 0), 300);
    try {
      HL.lm = await preloadHands();
      clearTimeout(slow);
      status("🖐 Ishoralar yoqildi: ✌️ kub · 3 prizma · 4 piramida · 🖐 shar → o‘rtada chiqadi · 👌 ko‘chirish · ✊ aylantirish", 7000);
      HL.loadMs = Math.round(performance.now() - t0);
    } catch (e) { clearTimeout(slow); S.hands = false; mark(); status("❌ Qo‘l tanish moduli yuklanmadi: " + e.message, 7000); }
    HL.loading = false;
  }
  const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /** Normallashgan nuqta → ekran (object-fit: cover va ko'zgu hisobga olinadi) */
  function toScreen(p) {
    const vw = video.videoWidth || 1, vh = video.videoHeight || 1, k = Math.max(W / vw, H / vh);
    let x = (W - vw * k) / 2 + p.x * vw * k; const y = (H - vh * k) / 2 + p.y * vh * k;
    if (S.mirror) x = W - x; return [x, y];
  }
  function classify(P) {
    const size = d2(P[0], P[9]) || 1;
    const ext = [d2(P[4], P[17]) > d2(P[3], P[17]) * 1.08 && d2(P[4], P[5]) > size * 0.55];
    for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) ext.push(d2(P[tip], P[0]) > d2(P[pip], P[0]) * 1.12);
    const n = ext.filter(Boolean).length;
    const pinch = d2(P[4], P[8]) < size * 0.3 && d2(P[8], P[0]) > size * 1.05;
    let gname = "other";
    if (pinch) gname = "pinch";
    else if (n === 0 || (n === 1 && ext[0] && !ext[1])) gname = "fist";
    else if (ext[1] && !ext[2] && !ext[3] && !ext[4]) gname = "point";
    else if (ext[1] && ext[2] && !ext[3] && !ext[4]) gname = "two";
    else if (ext[1] && ext[2] && ext[3] && !ext[4]) gname = "three";
    else if (ext[1] && ext[2] && ext[3] && ext[4] && !ext[0]) gname = "four";
    else if (n === 5) gname = "five";
    return { g: gname, size, n };
  }
  const SPAWN = { two: "kub", three: "prizma", four: "piramida", five: "shar" };
  const GLABEL = { pinch: "👌 ko‘chirish", fist: "✊ aylantirish", point: "☝️ chizish", two: "✌️ kub", three: "3 — prizma", four: "4 — piramida", five: "🖐 shar", other: "" };
  const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
  const HOLD = 1.0, GAIN = 1.8;
  /** Boshqariladigan shakl: tanlangan yoki oxirgi qo'shilgan */
  const active = () => (sel && shapes.includes(sel) ? sel : shapes[shapes.length - 1] || null);
  const clampXY = (sh) => { sh.x = Math.max(sh.s * 0.6, Math.min(W - sh.s * 0.6, sh.x)); sh.y = Math.max(70 + sh.s * 0.5, Math.min(H - sh.s * 0.6, sh.y)); };
  /** Yangi shakl ekran o'rtasida chiqadi (band bo'lsa — yonida) */
  function spawnCenter(kind) {
    const offs = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1]], step = Math.min(W, H) * 0.22;
    let pos = [W / 2, H / 2 + 20];
    for (const [ox, oy] of offs) { const x = W / 2 + ox * step, y = H / 2 + 20 + oy * step; if (!shapes.some((q) => Math.hypot(q.x - x, q.y - y) < q.s * 1.4)) { pos = [x, y]; break; } }
    const sh = addShape(kind, pos[0], pos[1], true); select(sh);
    status(`${KINDS[kind][0]} chiqdi — 👌 bilan ko‘chiring, ✊ bilan aylantiring (qo‘l istalgan joyda)`, 3500);
    return sh;
  }

  // ---------- 🕶 AR: qo'lda neon 3D shakl (o'quvchilar efir orqali ko'radi) ----------
  const AR = { kind: "kub", x: 0, y: 0, s: 0, rx: 0.5, ry: 0.6, rz: 0, tx: 0, ty: 0, ts: 0, trz: 0, has: false, lost: 9, trail: [], hold: { g: "", t: 0 }, face: "user", P: [[], []] };
  const ARK = {
    uchburchak: ["🔺 Uchburchak", "#22d3ee"], kvadrat: ["⬜ To‘rtburchak", "#4ade80"], kub: ["🧊 Kub", "#fb923c"], prizma: ["🔷 Prizma", "#f472b6"],
    piramida: ["⛰ Piramida", "#facc15"], silindr: ["🥫 Silindr", "#e2e8f0"], shar: ["🌐 Shar", "#a78bfa"],
  };
  const AR_PICK = { point: "uchburchak", two: "kvadrat", three: "kub", four: "prizma" };
  /** Shakl uchlari va qirralari (birlik o'lchamda) */
  const ARG = (() => {
    const G = {}, ring = (n, r, y, ax = "y") => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a) * r, d = Math.sin(a) * r; return ax === "y" ? [c, y, d] : ax === "z" ? [c, d, y] : [y, c, d]; });
    const loop = (off, n) => Array.from({ length: n }, (_, i) => [off + i, off + ((i + 1) % n)]);
    // kub
    const cv = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) cv.push([x, y, z]);
    G.kub = { v: cv, e: [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] };
    // to'rtburchak (ichma-ich ikki ramka)
    G.kvadrat = { v: [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-0.8, -0.8, 0], [0.8, -0.8, 0], [0.8, 0.8, 0], [-0.8, 0.8, 0]], e: [...loop(0, 4), ...loop(4, 4)] };
    // uchburchak
    const tri = (k) => [[0, -1.15 * k, 0], [1 * k, 0.6 * k, 0], [-1 * k, 0.6 * k, 0]];
    G.uchburchak = { v: [...tri(1), ...tri(0.78)], e: [...loop(0, 3), ...loop(3, 3)] };
    // uchburchakli prizma
    const t1 = ring(3, 1.1, -1, "z").map(([x, y, z]) => [x, y, z]), t2 = ring(3, 1.1, 1, "z");
    G.prizma = { v: [...t1, ...t2], e: [...loop(0, 3), ...loop(3, 3), [0, 3], [1, 4], [2, 5]] };
    // piramida
    G.piramida = { v: [[-1, 0.8, -1], [1, 0.8, -1], [1, 0.8, 1], [-1, 0.8, 1], [0, -1.2, 0]], e: [...loop(0, 4), [0, 4], [1, 4], [2, 4], [3, 4]] };
    // silindr
    const n = 28, top = ring(n, 0.95, -1), bot = ring(n, 0.95, 1), sv = [...top, ...bot], se = [...loop(0, n), ...loop(n, n)];
    for (let i = 0; i < n; i += 4) se.push([i, n + i]);
    G.silindr = { v: sv, e: se };
    // shar (meridianlar va parallellar)
    const shv = [], she = []; const add = (pts) => { const o = shv.length; shv.push(...pts); she.push(...loop(o, pts.length)); };
    for (let m = 0; m < 4; m++) { const a = (m / 4) * Math.PI; add(Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * Math.PI * 2; return [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]; })); }
    for (const yy of [-0.6, 0, 0.6]) add(ring(28, Math.sqrt(1 - yy * yy), yy));
    G.shar = { v: shv, e: she };
    return G;
  })();
  function arProject(v, x0, y0, s, rx, ry, rz) {
    let [x, y, z] = v;
    let c = Math.cos(rx), sn = Math.sin(rx); [y, z] = [y * c - z * sn, y * sn + z * c];
    c = Math.cos(ry); sn = Math.sin(ry); [x, z] = [x * c + z * sn, -x * sn + z * c];
    c = Math.cos(rz); sn = Math.sin(rz); [x, y] = [x * c - y * sn, x * sn + y * c];
    const f = 1 / (1 + z * 0.16); return [x0 + x * s * f, y0 + y * s * f, z];
  }
  function arStroke(st, a, glow) {
    const G = ARG[AR.kind], col = ARK[AR.kind][1], pts = G.v.map((v) => arProject(v, st.x, st.y, st.s, st.rx, st.ry, st.rz));
    ga.globalAlpha = a; ga.strokeStyle = col; ga.lineWidth = glow ? 3.2 : 2; ga.shadowColor = col; ga.shadowBlur = glow ? 22 : 8; ga.lineCap = "round";
    ga.beginPath(); for (const [i, j] of G.e) { ga.moveTo(pts[i][0], pts[i][1]); ga.lineTo(pts[j][0], pts[j][1]); } ga.stroke();
    if (glow) { ga.shadowBlur = 0; ga.strokeStyle = "rgba(255,255,255,.85)"; ga.lineWidth = 1.1; ga.stroke(); ga.fillStyle = "#fff"; for (const p of pts.length <= 12 ? pts : []) { ga.beginPath(); ga.arc(p[0], p[1], 2.4, 0, 7); ga.fill(); } }
  }
  function arDraw(dt) {
    ga.clearRect(0, 0, W, H); if (!S.ar) return;
    if (!AR.s) { AR.x = AR.tx = W / 2; AR.y = AR.ty = H / 2; AR.s = AR.ts = Math.min(W, H) * 0.14; }
    const k = AR.has ? 0.35 : 0.08;
    AR.x += (AR.tx - AR.x) * k; AR.y += (AR.ty - AR.y) * k; AR.s += (AR.ts - AR.s) * k;
    let dz = AR.trz - AR.rz; dz = Math.atan2(Math.sin(dz), Math.cos(dz)); AR.rz += dz * k;
    AR.ry += dt * 0.9; AR.rx = 0.45 + Math.sin(performance.now() / 1700) * 0.18;
    AR.lost = AR.has ? 0 : AR.lost + dt;
    const st = { x: AR.x, y: AR.y, s: AR.s, rx: AR.rx, ry: AR.ry, rz: AR.rz };
    AR.trail.unshift(st); if (AR.trail.length > 7) AR.trail.pop();
    const vis = AR.lost > 1.5 ? Math.max(0.35, 1 - (AR.lost - 1.5) * 0.5) : 1;
    ga.save();
    ga.globalCompositeOperation = "lighter";
    for (let i = AR.trail.length - 1; i >= 1; i--) arStroke(AR.trail[i], (0.22 - i * 0.028) * vis, false);
    arStroke(st, vis, true);
    ga.restore();
    ga.globalAlpha = 1; ga.shadowBlur = 0;
  }
  function arHands(list, dt) {
    gh.clearRect(0, 0, W, H);
    const P = list.map((lm, i) => { let Q = lm.map(toScreen); const o = AR.P[i]; if (o && o.length === 21) Q = Q.map((p, k) => [o[k][0] + (p[0] - o[k][0]) * 0.55, o[k][1] + (p[1] - o[k][1]) * 0.55]); AR.P[i] = Q; return Q; });
    for (let i = list.length; i < 2; i++) AR.P[i] = [];
    AR.has = P.length > 0;
    // nozik barmoq nuqtalari (o'quvchilarga ko'rinmaydi)
    gh.fillStyle = "rgba(255,255,255,.7)"; P.forEach((Q) => { for (const kk of [4, 8, 12, 16, 20]) { gh.beginPath(); gh.arc(Q[kk][0], Q[kk][1], 3, 0, 7); gh.fill(); } });
    if (P.length === 2) {
      // ikki qo'l: shakl qo'llar o'rtasida, masofa — o'lcham, qo'llar chizig'i — burilish
      const a = P[0][9], b = P[1][9], d = d2(a, b);
      AR.tx = (a[0] + b[0]) / 2; AR.ty = (a[1] + b[1]) / 2; AR.ts = Math.max(30, Math.min(Math.min(W, H) * 0.34, d * 0.3)); AR.trz = Math.atan2(b[1] - a[1], b[0] - a[0]);
      AR.hold = { g: "", t: 0 };
    } else if (P.length === 1) {
      const Q = P[0], { g: gs, size } = classify(Q);
      if (gs === AR.hold.g) AR.hold.t += dt; else AR.hold = { g: gs, t: 0, done: false };
      if (AR_PICK[gs] && AR.hold.t > 0.7 && !AR.hold.done && AR.kind !== AR_PICK[gs]) { AR.kind = AR_PICK[gs]; AR.hold.done = true; arBarSync(); status(`🕶 ${ARK[AR.kind][0]}`, 1500); }
      const ang = Math.atan2(Q[9][1] - Q[0][1], Q[9][0] - Q[0][0]);
      if (gs === "pinch") {
        // chimchilab ushlash: shakl bosh va ko'rsatkich barmoq orasida
        const pin = [(Q[4][0] + Q[8][0]) / 2, (Q[4][1] + Q[8][1]) / 2];
        AR.tx = pin[0]; AR.ty = pin[1]; AR.ts = Math.max(26, size * 0.55);
      } else {
        // kaftda: shakl kaft ustida "suzib" turadi
        const ux = Math.cos(ang), uy = Math.sin(ang);
        AR.tx = Q[9][0] + ux * size * 0.35; AR.ty = Q[9][1] + uy * size * 0.35; AR.ts = Math.max(30, Math.min(Math.min(W, H) * 0.35, size * 0.75));
      }
      AR.trz = ang + Math.PI / 2;
      // ishora ushlanayotgani — kichik halqa
      if (AR_PICK[gs] && !AR.hold.done) { gh.strokeStyle = ARK[AR_PICK[gs]][1]; gh.lineWidth = 5; gh.beginPath(); gh.arc(Q[0][0], Q[0][1] + 26, 14, -Math.PI / 2, -Math.PI / 2 + Math.min(1, AR.hold.t / 0.7) * Math.PI * 2); gh.stroke(); }
    }
  }
  const arBar = $("dkArBar");
  function arBarSync() { if (!arBar) return; arBar.querySelectorAll("[data-ark]").forEach((b) => b.classList.toggle("on", b.dataset.ark === AR.kind)); }
  if (arBar) {
    arBar.innerHTML = Object.entries(ARK).map(([k, [l, c]]) => `<button type="button" data-ark="${k}" style="--c:${c}">${l}</button>`).join("") + `<button type="button" data-arflip title="Old/orqa kamera">🔄 Kamera</button><a href="ar-xona.html" style="--c:#38bdf8" class="dk-arlink" title="Sinf o‘rtasidagi markerda 3D shakl — har bir telefon o‘z tomonidan ko‘radi">🏫 Sinf AR</a>`;
    arBar.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-ark]"); if (b) { AR.kind = b.dataset.ark; arBarSync(); return; }
      if (e.target.closest("[data-arflip]")) await arFlip();
    });
    arBarSync();
  }
  async function arFlip() {
    AR.face = AR.face === "user" ? "environment" : "user";
    try {
      const ns = await getCam({ video: { facingMode: AR.face, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (localStream) localStream.getTracks().forEach((t) => t.stop());
      closePhone(); localStream = ns; setVideo(ns, AR.face === "user"); S.mirror = AR.face === "user"; root.classList.toggle("mirror", S.mirror); mark();
      status(AR.face === "user" ? "🤳 Old kamera" : "📷 Orqa kamera — qo‘lingizni telefon oldida ushlang", 2500);
    } catch (e) { AR.face = AR.face === "user" ? "environment" : "user"; status("❌ Kamerani almashtirib bo‘lmadi: " + e.message, 4000); }
  }
  async function arToggle() {
    S.ar = !S.ar;
    if (S.ar) {
      if (!video.srcObject) { await toggleCam(); if (!video.srcObject) { S.ar = false; mark(); return status("📷 AR uchun kamera kerak", 4000); } }
      setBg("cam"); S.airDraw0 = S.airDraw; S.airDraw = false;
      if (!S.hands) { S.hands = true; S.wantHands = true; await initHands(); }
      if (arBar) arBar.hidden = false; AR.s = 0;
      status("🕶 AR yoqildi: qo‘lingizni kameraga ko‘rsating — shakl kaftingizda paydo bo‘ladi. ☝️ uchburchak · ✌️ to‘rtburchak · 3 kub · 4 prizma · 👌 barmoqlar orasida ushlash · 🙌 ikki qo‘l bilan kattalashtirish. O‘quvchilarga ko‘rsatish uchun 📡 Efir ni yoqing.", 9000);
    } else { if (arBar) arBar.hidden = true; S.airDraw = S.airDraw0 !== false; ga.clearRect(0, 0, W, H); status("🕶 AR o‘chirildi", 1500); }
    mark();
  }
  function processHands(list, dt) {
    if (S.ar) return arHands(list, dt);
    gh.clearRect(0, 0, W, H);
    const seen = [];
    const both = list.length === 2;
    list.forEach((lm, i) => {
      const hs = HL.hands[i] || (HL.hands[i] = {});
      let P = lm.map(toScreen);
      if (hs.P && hs.P.length === 21) P = P.map((p, k) => [hs.P[k][0] + (p[0] - hs.P[k][0]) * 0.6, hs.P[k][1] + (p[1] - hs.P[k][1]) * 0.6]);
      hs.P = P; seen.push(i);
      const { g: gs, size } = classify(P);
      if (gs === hs.g) hs.t = (hs.t || 0) + dt; else { hs.g = gs; hs.t = 0; hs.armed = true; if (hs.stroke) hs.stroke = null; }
      const palm = P[9], pin = [(P[4][0] + P[8][0]) / 2, (P[4][1] + P[8][1]) / 2];
      const ang = Math.atan2(P[9][1] - P[0][1], P[9][0] - P[0][0]);
      let link = null;
      // 👌 masofadan ko'chirish: qo'l qayerda bo'lishidan qat'i nazar, faol shakl qo'l harakati bilan siljiydi
      if (gs === "pinch") {
        if (!hs.grab) { const sh = active(); if (sh) { hs.grab = { sh, lx: pin[0], ly: pin[1], a0: ang, rz0: sh.rz, s0: sh.s, size0: size }; sh.held = true; select(sh); } }
        else {
          const G = hs.grab, sh = G.sh;
          const other = HL.hands[1 - i];
          const twoPinch = both && other && other.g === "pinch";
          if (!twoPinch || i === 0) { sh.x += (pin[0] - G.lx) * GAIN; sh.y += (pin[1] - G.ly) * GAIN; clampXY(sh); }
          G.lx = pin[0]; G.ly = pin[1];
          if (!twoPinch) {
            sh.rz = G.rz0 - (ang - G.a0);
            // qo'lni kameraga yaqinlashtirsa — kattalashadi, uzoqlashtirsa — kichrayadi
            const r = size / G.size0, rr = 1 + Math.sign(r - 1) * Math.max(0, Math.abs(r - 1) - 0.1);
            const target = Math.max(30, Math.min(Math.min(W, H) * 0.45, G.s0 * Math.pow(rr, 1.6)));
            sh.s += (target - sh.s) * 0.25;
          }
          link = [pin, sh];
        }
      } else if (hs.grab) { hs.grab.sh.held = false; hs.grab = null; }
      // ✊ masofadan aylantirish: mushtni surish — shakl 3D da aylanadi
      if (gs === "fist") {
        if (!hs.rot) { const sh = active(); if (sh) { hs.rot = { sh, lx: palm[0], ly: palm[1] }; sh.held = true; select(sh); } }
        else { const R = hs.rot; R.sh.ry += (palm[0] - R.lx) * 0.014; R.sh.rx += (palm[1] - R.ly) * 0.014; R.lx = palm[0]; R.ly = palm[1]; link = [palm, R.sh]; }
      } else if (hs.rot) { hs.rot.sh.held = false; hs.rot = null; }
      // shakl chiqarish (ishorani HOLD soniya ushlab turish) — ekran o'rtasida
      if (hs.armed && hs.t >= HOLD && SPAWN[gs]) { spawnCenter(SPAWN[gs]); hs.armed = false; }
      // ☝️ havoda chizish
      if (gs === "point" && S.airDraw && hs.t > 0.15) { const tip = P[8]; if (!hs.stroke) hs.stroke = strokeStart(tip[0], tip[1], { erase: false, size: Math.max(4, S.size) }); else strokeAdd(hs.stroke, tip[0], tip[1]); }
      // skelet
      gh.lineWidth = 3; gh.strokeStyle = "rgba(134,239,172,.9)"; gh.beginPath(); for (const [a, b] of BONES) { gh.moveTo(P[a][0], P[a][1]); gh.lineTo(P[b][0], P[b][1]); } gh.stroke();
      gh.fillStyle = "#fff"; for (const k of [4, 8, 12, 16, 20]) { gh.beginPath(); gh.arc(P[k][0], P[k][1], 5, 0, 7); gh.fill(); }
      if (gs === "pinch") { gh.strokeStyle = "#fde047"; gh.lineWidth = 4; gh.beginPath(); gh.arc(pin[0], pin[1], 16, 0, 7); gh.stroke(); }
      // qo'l va boshqarilayotgan shakl orasidagi “nur”
      if (link) {
        const [from, sh] = link;
        gh.save(); gh.strokeStyle = "rgba(253,224,71,.85)"; gh.lineWidth = 3; gh.setLineDash([8, 8]); gh.lineDashOffset = -performance.now() / 30;
        gh.beginPath(); gh.moveTo(from[0], from[1]); gh.lineTo(sh.x, sh.y); gh.stroke(); gh.setLineDash([]);
        gh.beginPath(); gh.arc(sh.x, sh.y, sh.s * 1.25, 0, 7); gh.stroke(); gh.restore();
      }
      if (GLABEL[gs]) {
        gh.font = "800 16px system-ui, sans-serif"; gh.textAlign = "center"; const tw = gh.measureText(GLABEL[gs]).width + 18;
        gh.fillStyle = "rgba(0,0,0,.6)"; gh.fillRect(P[0][0] - tw / 2, P[0][1] + 14, tw, 26); gh.fillStyle = "#fff"; gh.fillText(GLABEL[gs], P[0][0], P[0][1] + 32);
        if (SPAWN[gs] && hs.armed) { gh.strokeStyle = "#fde047"; gh.lineWidth = 6; gh.beginPath(); gh.arc(palm[0], palm[1], size * 0.55, -Math.PI / 2, -Math.PI / 2 + Math.min(1, hs.t / HOLD) * Math.PI * 2); gh.stroke(); }
      }
    });
    // ikki qo'l bilan chimchilash — qo'llarni yaqinlashtirish/uzoqlashtirish bilan kattalashtirish
    const A = HL.hands[0], B = HL.hands[1];
    if (seen.length === 2 && A.g === "pinch" && B.g === "pinch" && (A.grab || B.grab)) {
      const G = A.grab || B.grab, d = d2(A.P[8], B.P[8]);
      if (!G.d0) { G.d0 = d; G.s0 = G.sh.s; } G.sh.s = Math.max(30, Math.min(Math.min(W, H) * 0.45, G.s0 * d / G.d0));
    } else { if (A.grab) A.grab.d0 = 0; if (B.grab) B.grab.d0 = 0; }
    HL.hands.forEach((hs, i) => { if (!seen.includes(i)) { if (hs.grab) hs.grab.sh.held = false; if (hs.rot) hs.rot.sh.held = false; HL.hands[i] = {}; } });
  }
  window.DOSKA = { S, shapes, addShape, classify, HL, processHands, active: () => active() };

  // ---------- asboblar paneli ----------
  const colorsEl = $("dkColors");
  COLORS.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.style.background = c; b.className = i === 0 ? "on" : ""; b.title = "Rang"; b.onclick = () => { S.color = c; colorsEl.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); if (S.tool !== "pen") setTool("pen"); }; colorsEl.append(b); });
  $("dkSize").oninput = (e) => (S.size = Number(e.target.value));
  function setTool(t) { S.tool = t; document.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("on", b.dataset.tool === t)); cDraw.style.cursor = t === "move" ? "grab" : "crosshair"; if (t !== "move") select(null); }
  function setBg(b) { S.bg = b; root.dataset.bg = b; if (b === "white" && S.color === "#ffffff") colorsEl.lastChild.click(); if (b !== "white" && S.color === "#111827") colorsEl.firstChild.click(); }
  function mark() { const q = (a) => document.querySelector(`[data-act="${a}"]`); if (q("ar")) q("ar").classList.toggle("on", !!S.ar); q("cam").classList.toggle("on", !!localStream); q("phone").classList.toggle("on", !!pc); q("hands").classList.toggle("on", S.hands); q("mirror").classList.toggle("on", S.mirror && !!video.srcObject); q("live").classList.toggle("on", LV.on); q("mic").classList.toggle("on", LV.mic); q("rec").classList.toggle("on", !!LV.rec); q("share").classList.toggle("on", !!LV.scr); }
  function showPanel(html) { panel.innerHTML = `<button class="x" aria-label="Yopish">✕</button>` + html; panel.hidden = false; panel.querySelector(".x").onclick = () => (panel.hidden = true); }
  const shapesEl = $("dkShapes");
  Object.entries(KINDS).forEach(([k, [label]]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = () => { addShape(k, W / 2 + (Math.random() - 0.5) * 120, H / 2 + (Math.random() - 0.5) * 80); shapesEl.hidden = true; setTool("move"); }; shapesEl.append(b); });
  selBar.addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]"); if (!b || !sel) return;
    const a = b.dataset.s;
    if (a === "smaller") sel.s = Math.max(30, sel.s * 0.85); if (a === "bigger") sel.s = Math.min(Math.min(W, H) * 0.45, sel.s * 1.18);
    if (a === "rotate") { rotMode = !rotMode; b.classList.toggle("on", rotMode); status(rotMode ? "🔄 Aylantirish: shaklni suring" : "✋ Ko‘chirish: shaklni suring", 2000); }
    if (a === "color") sel.mesh.material.color.setHex(SCOL[(SCOL.indexOf(sel.mesh.material.color.getHex()) + 1) % SCOL.length]);
    if (a === "del") delShape(sel);
  });
  const BGS = ["board", "black", "white", "cam"];
  $("dkBar").addEventListener("click", async (e) => {
    const t = e.target.closest("[data-tool]"); if (t) return setTool(t.dataset.tool);
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "undo") { S.strokes.pop(); redraw(); }
    else if (a === "clear") { if (!S.strokes.length && !shapes.length) return; if (confirm("Doskani tozalaymizmi? (yozuvlar va shakllar o‘chadi)")) { S.strokes.length = 0; redraw(); while (shapes.length) delShape(shapes[0]); } }
    else if (a === "bg") { let i = BGS.indexOf(S.bg); do { i = (i + 1) % BGS.length; } while (BGS[i] === "cam" && !video.srcObject); setBg(BGS[i]); status({ board: "Yashil doska", black: "Qora doska", white: "Oq doska", cam: "Kamera fonda" }[S.bg], 1500); }
    else if (a === "shape") shapesEl.hidden = !shapesEl.hidden;
    else if (a === "cam") await toggleCam();
    else if (a === "phone") { if (pc) { closePhone(); setVideo(null, true); status("Telefon uzildi"); } else await phoneCam(); mark(); }
    else if (a === "hands") {
      S.hands = !S.hands; mark();
      S.wantHands = S.hands;
      if (S.hands) { if (!video.srcObject) { await toggleCam(); if (!video.srcObject) { S.hands = false; mark(); if (pc || room) status("📱 Telefon ulanishi bilan ishoralar o‘zi yoqiladi", 6000); return; } } await initHands(); }
      else { gh.clearRect(0, 0, W, H); status("Ishoralar o‘chirildi", 1500); }
    }
    else if (a === "ar") await arToggle();
    else if (a === "mirror") { S.mirror = !S.mirror; root.classList.toggle("mirror", S.mirror); mark(); }
    else if (a === "save") save();
    else if (a === "live") { if (LV.on) livePanel(); else { try { liveInit(); } catch (e) { return status("❌ " + e.message, 6000); } livePanel(); } }
    else if (a === "mic") { try { await setMic(!LV.mic); } catch (e) { status("❌ " + e.message, 6000); } }
    else if (a === "rec") await recToggle();
    else if (a === "share") await shareToggle();
    else if (a === "full") { if (document.fullscreenElement) document.exitFullscreen(); else (document.documentElement.requestFullscreen || (() => {})).call(document.documentElement).catch?.(() => {}); }
    else if (a === "help") help();
  });
  function help() {
    showPanel(`<h2>❓ Doskadan foydalanish</h2>
      <table>
        <tr><td>✏️</td><td><b>Yozish</b> — barmoq, stilus yoki sichqoncha bilan. 🧽 o‘chirg‘ich, ↶ orqaga, 🎨 fon.</td></tr>
        <tr><td>🧊</td><td><b>Shakl qo‘shish</b> — kub, prizma, piramida, shar… ✋ bilan suring, ikki barmoq bilan kattalashtiring va burang.</td></tr>
        <tr><td>📷</td><td><b>Kamera</b> — shu qurilma kamerasi doskada jonli ko‘rinadi.</td></tr>
        <tr><td>📱</td><td><b>Telefon</b> — telefonni kamera qilib ulash: doskada kod chiqadi, telefonda shu kod kiritiladi.</td></tr>
        <tr><td>👥</td><td><b>O‘quvchilar</b> — efir paytida 📡 panelida kim kirganini ko‘rasiz: ✋ qo‘l ko‘targanlar tepada. <b>“🎙 So‘z berish”</b> — o‘quvchi mikrofonini yoqadi, ovozi doskada va efirda eshitiladi; <b>“🔇”</b> — o‘chirasiz. <b>“✍️ Kichik doskalar”</b> — har bir o‘quvchiga yozish doskasi chiqadi, yozganlarini jonli ko‘rasiz.</td></tr>
        <tr><td>📡</td><td><b>Jonli efir</b> — doska, kamera va <b>ovozingiz</b> o‘quvchilarga jonli uzatiladi: ular telefonda kodni kiritib ko‘radi va eshitadi.</td></tr>
        <tr><td>🎙</td><td><b>Mikrofon</b> — ovoz telefon (ulangan bo‘lsa) yoki doska mikrofonidan olinadi.</td></tr>
        <tr><td>🖥</td><td><b>Ekranni ulashish</b> — Amaliy dars oynasini (yoki butun ekranni) o‘quvchilarga ovoz bilan ko‘rsatish (kompyuterdagi Chrome / Edge).</td></tr>
        <tr><td>⏺</td><td><b>Darsni yozib olish</b> — doska + ovoz video fayl bo‘lib saqlanadi (keyin o‘quvchilarga yuborish mumkin).</td></tr>
        <tr><td>🖐</td><td><b>Qo‘l ishoralari</b> (kamera yoqilgan bo‘lsin, ishorani ≈1 soniya ushlab turing):</td></tr>
        <tr><td>✌️</td><td>2 barmoq — <b>kub</b></td></tr>
        <tr><td>3</td><td>3 barmoq — <b>prizma</b> · 4 barmoq — <b>piramida</b></td></tr>
        <tr><td>🖐</td><td>ochiq kaft — <b>shar</b></td></tr>
        <tr><td>🎯</td><td>Yangi shakl <b>ekran o‘rtasida</b> chiqadi. Uni <b>uzoqdan</b> boshqarasiz — qo‘lni shaklga olib borish shart emas.</td></tr>
        <tr><td>👌</td><td>bosh va ko‘rsatkich barmoqni birlashtirib qo‘lni suring — shakl shu tomonga <b>ko‘chadi</b>; bilakni burasangiz — <b>buriladi</b>; qo‘lni kameraga yaqinlashtirsangiz — <b>kattalashadi</b>, uzoqlashtirsangiz — kichrayadi; ikki qo‘l bilan ham kattalashtirish mumkin</td></tr>
        <tr><td>✊</td><td>musht qilib qo‘lni suring — shakl <b>3D da aylanadi</b> (har tomondan ko‘rsatish uchun)</td></tr>
        <tr><td>🗑</td><td>shaklni o‘chirish — shakl ostidagi 🗑 tugmasi</td></tr>
        <tr><td>☝️</td><td>ko‘rsatkich barmoq — <b>havoda chizish</b> <label style="white-space:nowrap"><input type="checkbox" id="dkAir" ${S.airDraw ? "checked" : ""}> yoqilgan</label></td></tr>
      </table>
      <p class="muted">Yorug‘lik yaxshi bo‘lsa va qo‘l kameradan 0,5–1,5 m masofada to‘liq ko‘rinsa, ishoralar aniqroq taniladi.</p>`);
    $("dkAir").onchange = (e) => (S.airDraw = e.target.checked);
  }
  function save() {
    const c = document.createElement("canvas"); c.width = W * DPR; c.height = H * DPR; const x = c.getContext("2d");
    x.fillStyle = { board: "#0f3a2c", black: "#0b0d12", white: "#f8fafc", cam: "#000" }[S.bg]; x.fillRect(0, 0, c.width, c.height);
    if (S.bg === "cam" && video.videoWidth) { const k = Math.max(c.width / video.videoWidth, c.height / video.videoHeight), w = video.videoWidth * k, hh = video.videoHeight * k; x.save(); if (S.mirror) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(video, (c.width - w) / 2, (c.height - hh) / 2, w, hh); x.restore(); }
    x.drawImage(cDraw, 0, 0); renderer.render(scene, cam); x.drawImage(c3d, 0, 0, c.width, c.height);
    const a = document.createElement("a"); a.download = "doska-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".png"; a.href = c.toDataURL("image/png"); a.click();
    status("💾 Rasm saqlandi", 2000);
  }
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "z") { S.strokes.pop(); redraw(); } if (e.key === "Escape") { panel.hidden = true; shapesEl.hidden = true; } if (e.key === "Delete" && sel) delShape(sel); });

  // ---------- asosiy sikl ----------
  let lastT = performance.now();
  function loop(t) {
    const dt = Math.min(0.1, (t - lastT) / 1000); lastT = t;
    if (S.hands && HL.lm && video.readyState >= 2 && video.videoWidth && t - HL.last > 55) {
      const ddt = Math.min(0.3, (t - HL.last) / 1000); HL.last = t;
      try { const r = HL.lm.detectForVideo(video, t); HL.lastLm = r.landmarks; processHands(r.landmarks || [], ddt); HL.count = (r.landmarks || []).length; } catch (e) { /* kadr tashlab ketiladi */ }
    }
    render3d(dt);
    arDraw(dt);
    liveDraw(t);
    if ((LV.on || LV.rec || LV.mic) && t - LV.badgeT > 150) { LV.badgeT = t; liveBadge(); }
    requestAnimationFrame(loop);
  }
  resize(); requestAnimationFrame(loop);
  if (!localStorage.getItem("sofi_doska_seen")) { try { localStorage.setItem("sofi_doska_seen", "1"); } catch (e) { /* bo'sh */ } help(); }
})();
