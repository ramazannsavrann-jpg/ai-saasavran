// iPhone'da Apple ile giriş (App Store kuralı 4.8). Yerel eklenti: web/ios/App/App/AppleSignIn.swift.
// Apple kimlik anahtarı Supabase'e verilir (signInWithIdToken, sağlayıcı "apple"); nonce burada üretilir, Apple'a özeti gider.
// Supabase ayarı: Authentication → Providers → Apple açık, Client IDs: com.aisaasavran.app.
import { Capacitor, registerPlugin } from "@capacitor/core";
import { sb } from "../lib/supabase";
import { getLang } from "../lib/i18n";

interface AppleResult { identityToken: string; givenName: string; familyName: string; email: string }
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
