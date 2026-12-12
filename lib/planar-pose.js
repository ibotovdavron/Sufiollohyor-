/* So‘fi Ollohyor — tekis belgi (QR kod / marker) holatini aniqlash: gomografiya orqali yagona va barqaror yechim.
   PlanarPose.solve(corners, W, H, f) — corners: [chap-yuqori, o‘ng-yuqori, o‘ng-past, chap-past] piksellarda.
   Natija: THREE.Matrix4 — belgi tekisligi (tomoni 1 birlik, markazi 0, +Z — kameraga qaragan normal) kamera fazosida.
   PlanarPose.Filter — sakrashlarni so‘ndiruvchi silliqlagich (bir kadrlik xato o‘lchovlarni tashlab yuboradi). */
(() => {
  "use strict";
  function solve8(A, b) { // Gauss usuli (8×8)
    const n = 8; for (let i = 0; i < n; i++) A[i].push(b[i]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-12) return null; [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < n; r++) { if (r === c) continue; const k = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j]; }
    }
    return A.map((row, i) => row[n] / row[i]);
  }
  const SRC = [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]];
  function solve(corners, W, H, f) {
    const T = window.THREE, dst = corners.map((c) => [(c.x - W / 2) / f, (H / 2 - c.y) / f]), A = [], b = [];
    for (let i = 0; i < 4; i++) { const [X, Y] = SRC[i], [x, y] = dst[i]; A.push([X, Y, 1, 0, 0, 0, -x * X, -x * Y]); b.push(x); A.push([0, 0, 0, X, Y, 1, -y * X, -y * Y]); b.push(y); }
    const h = solve8(A, b); if (!h) return null;
    // [x, y, -z] ∝ h1·X + h2·Y + h3  (three.js kamerasi −Z tomonga qaraydi)
    let h1 = [h[0], h[3], h[6]], h2 = [h[1], h[4], h[7]], h3 = [h[2], h[5], 1];
    const n1 = Math.hypot(...h1), n2 = Math.hypot(...h2); let lam = 2 / (n1 + n2);
    const S = (v, k) => new T.Vector3(v[0] * k, v[1] * k, -v[2] * k);
    let t = S(h3, lam); if (t.z > 0) { lam = -lam; t = S(h3, lam); }
    const c1 = S(h1, lam).normalize(), c2r = S(h2, lam), c2 = c2r.sub(c1.clone().multiplyScalar(c1.dot(c2r))).normalize(), c3 = new T.Vector3().crossVectors(c1, c2);
    const m = new T.Matrix4().set(c1.x, c2.x, c3.x, t.x, c1.y, c2.y, c3.y, t.y, c1.z, c2.z, c3.z, t.z, 0, 0, 0, 1);
    return m;
  }
  /** Telefon kamerasining taxminiy fokus masofasi (piksel): ~67° gorizontal ko'rish burchagi uzun tomon bo'yicha */
  const focal = (W, H) => 0.78 * Math.max(W, H);
  function Filter() {
    const T = window.THREE; let ok = false, pos = new T.Vector3(), q = new T.Quaternion(), pend = 0, last = 0;
    const tp = new T.Vector3(), tq = new T.Quaternion(), ts = new T.Vector3();
    this.push = (m, now) => {
      m.decompose(tp, tq, ts);
      if (!ok) { pos.copy(tp); q.copy(tq); ok = true; last = now; return; }
      const jump = tp.distanceTo(pos) / Math.max(0.2, pos.length()), ang = 2 * Math.acos(Math.min(1, Math.abs(q.dot(tq))));
      if ((jump > 0.35 || ang > 0.9) && pend < 2) { pend++; return; } // bir-ikki kadrlik sakrash — e'tiborsiz
      pend = 0; const k = now - last > 600 ? 1 : 0.3; last = now;
      pos.lerp(tp, k); q.slerp(tq, k);
    };
    this.ok = () => ok;
    this.apply = (obj) => { obj.position.copy(pos); obj.quaternion.copy(q); obj.scale.set(1, 1, 1); };
    this.reset = () => { ok = false; pend = 0; };
  }
  window.PlanarPose = { solve, focal, Filter };
})();
