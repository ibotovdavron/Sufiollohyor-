/* Yangi yil tabrigi (2027): har bir foydalanuvchiga ilova yoki sayt ochilganda bir marta chiqadi. app.js 14-yanvargacha yuklaydi. */
(() => {
  "use strict";
  const KEY = "sofi_tabrik_2027";
  try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
  const css = document.createElement("style");
  css.textContent = `
  .tb { position: fixed; inset: 0; z-index: 3000; display: grid; place-items: center; padding: 18px; overflow: auto; background: rgba(1, 10, 7, .86); }
  .tb-card { width: min(430px, 100%); overflow: hidden; border-radius: 22px; background: #fffaf0; color: #17362a; box-shadow: 0 24px 60px rgba(0, 0, 0, .55); }
  .tb-top { padding: 26px 24px 22px; text-align: center; color: #fff; background: #0d5a3d; border-bottom: 4px solid #e7b93c; }
  .tb-top img { display: block; margin: 0 auto; width: 58px; height: 58px; border-radius: 50%; background: #fff; }
  .tb-top b { display: block; margin-top: 8px; font: 700 64px/1 Georgia, serif; color: #fde68a; }
  .tb-top h2 { margin: 8px 0 0; font-size: 23px; line-height: 1.25; color: #fff; }
  .tb-body { padding: 22px 24px 24px; font-size: 17px; line-height: 1.6; }
  .tb-body p { margin: 0 0 12px; color: #17362a; }
  .tb-sign { margin: 16px 0 20px; padding-top: 14px; border-top: 1px solid #dfd3b4; }
  .tb-sign strong { display: block; font: italic 700 23px/1.3 Georgia, serif; color: #0d5a3d; }
  .tb-sign span { font-size: 15px; color: #52685e; }
  .tb-ok { width: 100%; min-height: 52px; border: 0; border-radius: 14px; font-family: inherit; font-size: 17px; font-weight: 800; color: #fff; background: #0d5a3d; cursor: pointer; }
  .tb-ok:focus-visible { outline: 3px solid #e7b93c; outline-offset: 3px; }`;
  document.head.append(css);
  const box = document.createElement("div");
  box.className = "tb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "tbT");
  box.innerHTML = `<div class="tb-card">
    <div class="tb-top"><img src="assets/markaz-logo-sm.jpg" alt=""><b>2027</b><h2 id="tbT">Yangi yilingiz muborak!</h2></div>
    <div class="tb-body">
      <p>Aziz o‘quvchilar, ota-onalar va ustozlar!</p>
      <p>Sizni Yangi yil bilan chin dildan tabriklayman. Yangi yil xonadoningizga sog‘lik, tinchlik va baraka olib kelsin. Bilim yo‘lidagi har bir qadamingiz omadli bo‘lsin!</p>
      <div class="tb-sign"><span>Hurmat bilan,</span><strong>Ibotov Davron</strong><span>So‘fi Ollohyor o‘quv markazi</span></div>
      <button class="tb-ok" type="button">Rahmat!</button>
    </div></div>`;
  const before = document.activeElement, ok = box.querySelector(".tb-ok");
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch (e) {} box.remove(); css.remove(); removeEventListener("keydown", key, true); if (before && before.focus) before.focus({ preventScroll: true }); };
  const key = (e) => { if (e.key === "Escape") close(); else if (e.key === "Tab") { e.preventDefault(); ok.focus(); } };
  ok.addEventListener("click", close);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  addEventListener("keydown", key, true);
  document.body.append(box); ok.focus({ preventScroll: true });
})();
