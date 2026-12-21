// Hesap silinirken "Apple ile giriş" iznini iptal eder (Apple hesap silme kuralı). Uygulama silmeden hemen önce Apple'dan aldığı
// tek kullanımlık kodu gönderir; kod burada yenileme anahtarına çevrilip iptal edilir, hiçbir şey saklanmaz. Hesap o an silinmiş
// olduğu için oturum istenmez: kodu yalnız Apple hesabının sahibi üretebilir, tek etkisi kendi iznini kaldırmaktır.
// Anahtar: SIWA_KEY_P8 + SIWA_KEY_ID (Apple Developer → Keys → Sign in with Apple). Yoksa 503: hesap yine silinir, uygulama elle yolu gösterir.
import { json } from "./store/_google.js";
import { BUNDLE_ID, es256 } from "./store/_apple.js";

export const TEAM_ID = "6V4TJ97D8Q";
const HOST = "https://appleid.apple.com";
const post = (fetchFn, path, body) => fetchFn(`${HOST}${path}`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body).toString() });

export async function revokeAppleCode({ env, code, fetchFn = fetch }) {
  if (typeof code !== "string" || !/^[\w.-]{10,2000}$/.test(code)) return { error: "bad_input", status: 400 };
  if (!env.SIWA_KEY_P8 || !env.SIWA_KEY_ID) return { error: "not_configured", status: 503 };
  const client = { client_id: BUNDLE_ID, client_secret: await siwaSecret(env) };
  const t = await post(fetchFn, "/auth/token", { ...client, grant_type: "authorization_code", code });
  if (!t.ok) return { error: "bad_code", status: 400 };
  const { refresh_token } = await t.json();
  if (!refresh_token) return { error: "no_token", status: 502 };
  const r = await post(fetchFn, "/auth/revoke", { ...client, token: refresh_token, token_type_hint: "refresh_token" });
  return r.ok ? { ok: true } : { error: "revoke_failed", status: 502 };
}

/** Apple'ın istediği istemci anahtarı (ES256 JWT, 20 dakika). */
export const siwaSecret = (env, now) => es256({ key: env.SIWA_KEY_P8, kid: env.SIWA_KEY_ID, claims: { iss: TEAM_ID, aud: HOST, sub: BUNDLE_ID } }, now);

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  try {
    const r = await revokeAppleCode({ env, code: body?.code });
    return r.error ? json({ error: r.error }, r.status) : json({ ok: true });
  } catch (e) {
    console.log("apple-revoke hata:", String(e?.message ?? e));
    return json({ error: "server_error" }, 502);
  }
}
