// So‘fi Ollohyor: telefonga bildirishnoma yuborish (Web Push, RFC 8291/8292). Faqat admin yubora oladi.
// GET  -> { key } ochiq VAPID kaliti (birinchi chaqiruvda yaratiladi, maxfiy qismi push_keys jadvalida qoladi)
// POST -> { title, body, url, test }  Authorization: Bearer <admin sessiyasi>
const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const SITE = "https://sufiollohyor.uz";
const te = new TextEncoder();
export const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of a) { r.set(x, o); o += x.length; } return r; };
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  const k = await crypto.subtle.importKey("raw", ikm as BufferSource, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: salt as BufferSource, info: info as BufferSource }, k, len * 8));
}
export async function encrypt(p256dh: string, auth: string, text: string) {
  const EC = { name: "ECDH", namedCurve: "P-256" }, ua = unb64(p256dh);
  const uaKey = await crypto.subtle.importKey("raw", ua, EC, false, []);
  const own = await crypto.subtle.generateKey(EC, true, ["deriveBits"]) as CryptoKeyPair;
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", own.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, own.privateKey, 256));
  const ikm = await hkdf(unb64(auth), secret, cat(te.encode("WebPush: info\0"), ua, pub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, body);
}
export async function vapid(origin: string, pub: string, priv: JsonWebKey) {
  const k = await crypto.subtle.importKey("jwk", priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const j = (o: unknown) => b64(te.encode(JSON.stringify(o)));
  const head = j({ typ: "JWT", alg: "ES256" }) + "." + j({ aud: origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: SITE });
  return `vapid t=${head}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(head)))}, k=${pub}`;
}
export async function newKeys() {
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const p = await crypto.subtle.exportKey("jwk", k.privateKey);
  return { pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)), priv: { kty: p.kty, crv: p.crv, x: p.x, y: p.y, d: p.d } };
}

const URL_ = env("SUPABASE_URL"), SERVICE = env("SUPABASE_SERVICE_ROLE_KEY"), ANON = env("SUPABASE_ANON_KEY");
async function db(path: string, method = "GET", body?: unknown, prefer = "") {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { method, headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error(`db ${r.status}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
async function keys() {
  let k = await db("push_keys?select=pub,priv");
  if (!k.length) { await db("push_keys?on_conflict=id", "POST", { id: 1, ...await newKeys() }, "resolution=ignore-duplicates"); k = await db("push_keys?select=pub,priv"); }
  return k[0] as { pub: string; priv: JsonWebKey };
}
const cors = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", Vary: "Origin" };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

export async function handler(req: Request) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    if (req.method === "GET") return out({ key: (await keys()).pub });
    if (req.method !== "POST") return out({ error: "method" }, 405);
    const auth = req.headers.get("Authorization") || "";
    const H = { apikey: ANON, Authorization: auth, "Content-Type": "application/json" };
    const chk = await fetch(`${URL_}/rest/v1/rpc/is_admin`, { method: "POST", headers: H, body: "{}" });
    if (!chk.ok || (await chk.json()) !== true) return out({ error: "admin" }, 403);
    const who = await (await fetch(`${URL_}/auth/v1/user`, { headers: H })).json();
    if (!who?.id) return out({ error: "admin" }, 403);
    const b = await req.json();
    const title = String(b.title || "").trim().slice(0, 80), body = String(b.body || "").trim().slice(0, 300), test = b.test === true;
    const url = /^[a-z0-9-]+\.html(#[\w/-]*)?$/i.test(b.url || "") ? b.url : "index.html";
    if (!title || !body) return out({ error: "empty" }, 400);
    const { pub, priv } = await keys(), text = JSON.stringify({ t: title, b: body, u: url });
    const q = `push_subs?select=endpoint,p256dh,auth&order=endpoint${test ? `&user_id=eq.${who.id}` : ""}`;
    const res = { total: 0, sent: 0, gone: 0, failed: 0 }, tokens = new Map<string, Promise<string>>();
    let after = "";
    for (;;) {
      const subs = await db(`${q}&limit=500${after ? `&endpoint=gt.${encodeURIComponent(after)}` : ""}`);
      if (!subs.length) break;
      after = subs[subs.length - 1].endpoint; res.total += subs.length;
      let i = 0;
      const work = async () => {
        while (i < subs.length) {
          const s = subs[i++];
          try {
            const o = new URL(s.endpoint).origin;
            if (!tokens.has(o)) tokens.set(o, vapid(o, pub, priv));
            const r = await fetch(s.endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(10000), headers: { Authorization: await tokens.get(o)!, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "172800", Urgency: "high" }, body: await encrypt(s.p256dh, s.auth, text) });
            await r.body?.cancel();
            if (r.ok) res.sent++;
            else if (r.status === 404 || r.status === 410) { res.gone++; await db(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, "DELETE"); }
            else { res.failed++; console.log("push", r.status, o); }
          } catch (e) { res.failed++; console.log("push xato", (e as Error).name); }
        }
      };
      await Promise.all(Array.from({ length: 40 }, work));
    }
    await db("push_log", "POST", { title, body, url, test, ...res });
    return out({ ok: true, ...res });
  } catch (e) { console.error((e as Error).message); return out({ error: "server" }, 500); }
}
(globalThis as any).Deno?.serve(handler);
