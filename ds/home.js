/* Bosh sahifa: "Sirli xato" namunasi, kurslar jadvali, 1 soatlik taymer */
(() => {
  "use strict";
  const { icon, esc, toast, tabs, store } = window.DS, $ = (s, e = document) => e.querySelector(s);

  // ---------- Sirli xato: [masala, qatorlar, xato qator, izoh] ----------
  const Q = [
    ["3(x + 4) = 27", ["3x + 4 = 27", "3x = 23", "x = 23 : 3"], 0, "3 qavs ichidagi har bir songa ko‘paytiriladi: 3x + 12 = 27, demak x = 5."],
    ["2 + 3 · 4²", ["= 2 + 3 · 16", "= 5 · 16", "= 80"], 1, "Avval ko‘paytirish bajariladi: 3 · 16 = 48, keyin 2 + 48 = 50."],
    ["Kitob 80 000 so‘m, chegirma 25 %", ["25 % = 0,25", "80 000 · 0,25 = 20 000", "80 000 + 20 000 = 100 000"], 2, "Chegirma ayriladi: 80 000 − 20 000 = 60 000 so‘m."]
  ];
  const quiz = $("#quiz"), got = []; let n = 0;
  const stars = () => `<span class="q-stars" role="img" aria-label="${got.filter(Boolean).length} ta yulduz">${Q.map((_, i) => `<i class="star ${got[i] ? "on" : i === n ? "now" : ""}"></i>`).join("")}</span>`;
  function ask(focus) {
    const [task, rows] = Q[n]; let miss = false;
    quiz.innerHTML = `<div class="q-top"><h3>Xato qaysi qatorda?</h3>${stars()}</div><p class="q-task num">${task}</p>
      <div class="q-rows">${rows.map((r, i) => `<button type="button" data-r="${i}"><small>${i + 1}</small><span>${r}</span><span></span></button>`).join("")}</div>
      <p class="q-say" aria-live="polite">Birinchi xato qilingan qatorni bosing.</p><button class="b sm" type="button" data-next hidden></button>`;
    const say = $(".q-say", quiz), next = $("[data-next]", quiz);
    $(".q-rows", quiz).onclick = (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const i = +b.dataset.r, bad = Q[n][2];
      if (i !== bad) {
        miss = true;
        if (i < bad) { b.disabled = true; b.classList.add("fine"); b.lastElementChild.innerHTML = icon("check"); say.innerHTML = "<b>Bu qator to‘g‘ri.</b> Yana qarang."; }
        else say.innerHTML = "<b>Xato bundan oldinroq boshlangan.</b> Yuqoridagi qatorlarni tekshiring.";
        return;
      }
      got[n] = !miss; b.classList.add("bad"); b.lastElementChild.innerHTML = icon("target");
      quiz.querySelectorAll("[data-r]").forEach((x) => { x.disabled = true; });
      say.innerHTML = `<b>${miss ? "Topdingiz." : "Birinchi urinishda topdingiz!"}</b> ${Q[n][3]}`;
      $(".q-stars", quiz).outerHTML = stars();
      next.hidden = false; next.innerHTML = (n < Q.length - 1 ? "Keyingi masala" : "Natijani ko‘rish") + icon("right"); next.focus({ preventScroll: true });
    };
    next.onclick = () => { n++; n < Q.length ? ask(true) : done(); };
    if (focus) $("[data-r]", quiz).focus({ preventScroll: true });
  }
  function done() {
    const k = got.filter(Boolean).length;
    quiz.innerHTML = `<div class="state ok"><span class="ic">${icon("trophy")}</span><h3>${Q.length} tadan ${k} tasi birinchi urinishda</h3><p>${k === Q.length ? "Ajoyib diqqat!" : "Yana bir urinib ko‘ring."} Amaliy darslarda bunday sirli xatolar uchun haqiqiy yulduz beriladi.</p>
      <div class="act" style="justify-content:center"><a class="b" href="amaliy.html">Amaliy darslarga o‘tish</a><button class="b sec" type="button" data-again>${icon("reset")}Qaytadan</button></div></div>`;
    const a = $("[data-again]", quiz); a.onclick = () => { n = 0; got.length = 0; ask(true); }; a.focus({ preventScroll: true });
  }
  ask();

  // ---------- Kurslar ----------
  const box = $("#courses"), list = (window.CENTER_DATA || {}).courses, days = ["Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba", "Yakshanba"];
  const sum = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, " ");
  if (!list || !list.length) {
    box.innerHTML = `<div class="card-ds state err"><span class="ic">${icon("warn")}</span><h3>Kurslar yuklanmadi</h3><p>Internetni tekshirib, qayta urinib ko‘ring.</p><button class="b sm" type="button" onclick="location.reload()">Qayta yuklash</button></div>`;
  } else {
    box.innerHTML = `<div class="tabs" role="tablist" aria-label="Fanni tanlang">${list.map((c, i) => `<button type="button" role="tab" id="t-${esc(c.id)}" aria-controls="c-${esc(c.id)}" aria-selected="${!i}">${esc(c.name)}</button>`).join("")}</div>` + list.map((c) => {
      const on = Object.fromEntries((c.lessons || []).map((l) => [l.day, `${l.from}–${l.to}`]));
      return `<div class="card-ds course" role="tabpanel" id="c-${esc(c.id)}" aria-labelledby="t-${esc(c.id)}">
        <div class="c-info"><div><h3>${esc(c.name)}</h3><p class="small">${esc(c.grades)}</p></div>
          <p class="price num">${c.price ? `${sum(c.price)} so‘m <small>oyiga</small>` : "Narxini so‘rang"}</p><p>${esc(c.about)}</p>
          <ul class="perks">${(c.perks || []).map((p) => `<li>${icon("check")}${esc(p)}</li>`).join("")}</ul>
          <div class="act"><a class="b" href="kurslar.html#anketa-${esc(c.id)}">Anketa to‘ldirish</a></div></div>
        <div class="c-week"><h4>Haftalik jadval</h4>${Object.keys(on).length ? `<ul class="week num">${days.map((d) => `<li class="${on[d] ? "on" : ""}">${d}<span>${on[d] || "—"}</span></li>`).join("")}</ul>`
          : `<div class="state"><span class="ic">${icon("cal")}</span><h3>Jadval hali tuzilmagan</h3><p>Anketa qoldiring, vaqt belgilangach xabar beramiz.</p></div>`}</div></div>`;
    }).join("");
    tabs($(".tabs", box));
  }

  // ---------- O‘zim uchun 1 soat (hour.js bilan bir xil saqlanadi) ----------
  const KEY = "sofi_hour_v1", DUR = 36e5, H = $("#hour"); let st = {}, iv = 0, was = false;
  try { st = JSON.parse(store(KEY)) || {}; } catch (e) {}
  const left = () => (st.end ? Math.max(0, st.end - Date.now()) : st.left != null ? st.left : DUR);
  H.innerHTML = `<div><h2>O‘zim uchun 1 soat</h2><p class="lead">Kuniga bir soatni faqat o‘zingizga ajrating: kitob o‘qing, dars takrorlang yoki sport qiling. Har 5 daqiqada bitta yulduz to‘ladi.</p></div>
    <div><div class="h-time" role="timer"></div><div class="h-stars" aria-hidden="true">${"<i></i>".repeat(12)}</div><p class="small" data-s aria-live="polite"></p>
    <div class="act" style="margin-top:16px"><button class="b" type="button" data-go></button><button class="b sec" type="button" data-re>${icon("reset")}Qaytadan</button></div></div>`;
  let shown = "";
  function draw() {
    const l = left(), end = l <= 0, run = !!st.end && !end, t = Math.ceil(l / 1000), p = (1 - l / DUR) * 12;
    $(".h-time", H).textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    H.querySelectorAll(".h-stars i").forEach((s, i) => s.style.setProperty("--p", `${Math.max(0, Math.min(1, p - i)) * 100}%`));
    const now = end ? "end" : run ? "run" : st.left != null ? "pause" : "new";
    if (now !== shown) {
      shown = now;
      $("[data-s]", H).textContent = { end: "Bir soat tugadi. Barakalla!", run: "Vaqt ketmoqda. Telefonni chetga qo‘ying.", pause: "To‘xtatib turilgan.", new: "Tayyor bo‘lsangiz, boshlang." }[now];
      $("[data-go]", H).innerHTML = icon(run ? "pause" : "play") + { end: "Yana 1 soat", run: "To‘xtatish", pause: "Davom etish", new: "Boshlash" }[now];
      $("[data-re]", H).disabled = now === "new";
    }
    if (end && st.end) { st = { left: 0 }; store(KEY, JSON.stringify(st)); clearInterval(iv); if (was) { toast("Bir soat tugadi. Barakalla!", "trophy"); try { navigator.vibrate?.([300, 150, 300]); } catch (e) {} } }
  }
  const go = () => { was = true; clearInterval(iv); iv = setInterval(draw, 500); };
  $("[data-go]", H).onclick = () => {
    if (st.end) { st = { left: left() }; clearInterval(iv); } else { st = { end: Date.now() + (st.left > 0 ? st.left : DUR) }; go(); }
    store(KEY, JSON.stringify(st)); draw();
  };
  $("[data-re]", H).onclick = () => { st = {}; clearInterval(iv); store(KEY, "{}"); draw(); };
  document.addEventListener("visibilitychange", draw);
  if (st.end) go(); draw();

  // ---------- Mayda ----------
  $(".sq").innerHTML = Array.from({ length: 16 }, (_, i) => ((i + (i >> 2)) % 2 ? "" : `<rect x="${(i % 4) * 40}" y="${(i >> 2) * 40}" width="40" height="40" opacity="${0.25 + 0.05 * i}"/>`)).join("");
  $("#copyTel").onclick = async () => {
    try { await navigator.clipboard.writeText("+998990616472"); toast("Raqam nusxalandi"); }
    catch (e) { toast("Nusxalab bo‘lmadi. Raqamni bosib turing.", "warn"); }
  };
})();
