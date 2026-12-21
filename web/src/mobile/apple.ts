// iPhone'da Apple ile giriş (App Store kuralı 4.8). Yerel eklenti: web/ios/App/App/AppleSignIn.swift.
// Apple kimlik anahtarı Supabase'e verilir (signInWithIdToken, sağlayıcı "apple"); nonce burada üretilir, Apple'a özeti gider.
// Supabase ayarı: Authentication → Providers → Apple açık, Client IDs: com.aisaasavran.app.
import { Capacitor, CapacitorHttp, registerPlugin } from "@capacitor/core";
import { sb } from "../lib/supabase";
import { getLang } from "../lib/i18n";
import { API_BASE } from "../lib/env";

interface AppleResult { identityToken: string; authorizationCode: string; givenName: string; familyName: string; email: string }
const AppleSignIn = registerPlugin<{ authorize(o: { nonce: string }): Promise<AppleResult> }>("AppleSignIn");

export const APPLE_AVAILABLE = Capacitor.getPlatform() === "ios";

const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
export async function sha256Hex(s: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}

/** Apple ile giriş. "canceled": kullanıcı vazgeçti. Hata olursa fırlatır. */
export async function appleSignIn(): Promise<"ok" | "canceled"> {
  const raw = hex(crypto.getRandomValues(new Uint8Array(32)));
  let r: AppleResult;
  try { r = await AppleSignIn.authorize({ nonce: await sha256Hex(raw) }); }
  catch (e) { if ((e as { code?: string }).code === "CANCELED") return "canceled"; throw e; }
  const { error } = await sb().auth.signInWithIdToken({ provider: "apple", token: r.identityToken, nonce: raw });
  if (error) throw error;
  // Apple adı yalnız ilk girişte verir: kaydedilir, bir daha sorulmaz (Apple kuralı)
  const name = [r.givenName, r.familyName].filter(Boolean).join(" ").trim();
  if (name) await sb().auth.updateUser({ data: { full_name: name, lang: getLang(), source: "mobile_app" } }).catch(() => undefined);
  return "ok";
}

/** Hesap silerken Apple bağlantısını kaldırmak için tek kullanımlık kod (5 dakika geçerli). "canceled": kullanıcı vazgeçti. */
export async function appleRevokeCode(): Promise<string | "canceled" | null> {
  if (!APPLE_AVAILABLE) return null;
  try { return (await AppleSignIn.authorize({ nonce: "" })).authorizationCode || null; }
  catch (e) { return (e as { code?: string }).code === "CANCELED" ? "canceled" : null; }
}
/** Kodu sunucuya verir; sunucu Apple'daki izni iptal eder. false: iptal edilemedi (kullanıcıya elle yolu gösterilir). */
export async function appleRevoke(code: string): Promise<boolean> {
  try {
    const r = await CapacitorHttp.post({ url: `${API_BASE}/api/apple-revoke`, headers: { "content-type": "application/json" }, data: { code } });
    const b = typeof r.data === "string" ? JSON.parse(r.data || "{}") : r.data;
    return r.status === 200 && b?.ok === true;
  } catch { return false; }
}
