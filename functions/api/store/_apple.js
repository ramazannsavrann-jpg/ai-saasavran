// App Store (iPhone) satın alma doğrulaması (20 Aralık). Satın alma her zaman Apple'ın App Store Server API'sine sorulur;
// uygulamanın gönderdiği bilgiye güvenilmez. Anahtar yalnız sunucu ortam değişkeninde: ASC_IAP_KEY_P8 (In-App Purchase
// anahtarının .p8 içeriği) + ASC_IAP_KEY_ID. Issuer ID gizli değil (App Store Connect → Kullanıcılar ve Erişim → Entegrasyonlar).
// Mağaza aboneliği tablosunda token = originalTransactionId (yenilemelerde ve paket değişikliğinde aynı kalır).
// Apple durumları Google Play'in durum adlarına çevrilir; veritabanı (apply_store_subscription) iki mağazayı aynı kurallarla işler:
// aynı alanda yenilenecek başka abonelik (Google Play, App Store ya da site/Paddle) varken ikinci abonelik bağlanmaz.
import { SUB_PRODUCTS, UUID, serviceRpc } from "./_google.js";

export const BUNDLE_ID = "com.aisaasavran.app";
export const ISSUER_ID = "8f7b6cc1-4ad9-418f-870f-319b222a3070";
const HOSTS = { Production: "https://api.storekit.itunes.apple.com", Sandbox: "https://api.storekit-sandbox.itunes.apple.com" };
const TX_ID = /^\d{1,30}$/;

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(new TextEncoder().encode(s));

/** App Store Server API için kısa ömürlü anahtar (ES256 JWT, 20 dakika). */
export const appleToken = (env, now) => es256({ key: env.ASC_IAP_KEY_P8, kid: env.ASC_IAP_KEY_ID, claims: { iss: env.ASC_ISSUER_ID || ISSUER_ID, aud: "appstoreconnect-v1", bid: BUNDLE_ID } }, now);

/** Apple .p8 anahtarıyla ES256 JWT (20 dakika). */
export async function es256({ key: p8, kid, claims }, now = Date.now()) {
  const pem = String(p8).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const iat = Math.floor(now / 1000);
  const header = { alg: "ES256", kid, typ: "JWT" };
  const payload = { ...claims, iat, exp: iat + 1200 };
  const unsigned = `${b64uStr(JSON.stringify(header))}.${b64uStr(JSON.stringify(payload))}`;
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${b64u(sig)}`; // WebCrypto ECDSA imzası zaten JWS'in istediği r||s biçiminde
}

/** JWS'in içeriğini okur. Yalnız Apple'a kendi anahtarımızla TLS üzerinden sorduğumuz cevaplarda kullanılır (imza zinciri ayrıca doğrulanmaz). */
export function jwsPayload(jws) {
  const part = String(jws ?? "").split(".")[1];
  if (!part) return null;
  try { return JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, "+").replace(/_/g, "/"))))); } catch { return null; }
}

/**
 * Önce canlı ortam, bulunamazsa deneme (sandbox: TestFlight ve App Review) ortamı. Dönen: { env, body } ya da null.
 * Uygulama App Store'da ilk kez yayınlanana kadar canlı adres 404 değil 401 döner (22 Aralık, TestFlight denemesi: Apple satışı
 * onayladı, paket açılmadı). Bu yüzden canlıdaki 401'de de deneme ortamına sorulur. Deneme ortamı da bulamazsa 401 hata olarak
 * kalır: anahtar sorunu "abonelik yok" sanılıp etkin abonelik kapatılmaz.
 */
async function appleGet(at, path, fetchFn) {
  let denied = false;
  for (const env of ["Production", "Sandbox"]) {
    const r = await fetchFn(`${HOSTS[env]}${path}`, { headers: { Authorization: `Bearer ${at}` } });
    if (r.status === 404) continue;
    if (r.status === 401 && env === "Production") { denied = true; continue; }
    if (!r.ok) throw new Error(`apple_${r.status}`);
    return { env, body: await r.json() };
  }
  if (denied) throw new Error("apple_401");
  return null;
}

export async function getTransaction(at, txId, fetchFn = fetch) {
  const r = await appleGet(at, `/inApps/v1/transactions/${encodeURIComponent(txId)}`, fetchFn);
  return r ? { env: r.env, tx: jwsPayload(r.body?.signedTransactionInfo) } : null;
}

export async function getStatuses(at, txId, fetchFn = fetch) {
  const r = await appleGet(at, `/inApps/v1/subscriptions/${encodeURIComponent(txId)}`, fetchFn);
  return r ? r.body : null;
}

// Apple abonelik durumu (1 etkin, 2 bitti, 3 ödeme yeniden deneniyor, 4 ek süre, 5 geri alındı/iade) → ortak durum adları
const STATE = { 2: "SUBSCRIPTION_STATE_EXPIRED", 3: "SUBSCRIPTION_STATE_ON_HOLD", 4: "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", 5: "SUBSCRIPTION_STATE_EXPIRED" };

/** Abonelik durumundan veritabanı alanları. original: abonelik zincirinin ilk işlem numarası. */
export function appleFields(statuses, original) {
  for (const g of statuses?.data ?? []) {
    for (const lt of g?.lastTransactions ?? []) {
      if (String(lt?.originalTransactionId) !== String(original)) continue;
      const tx = jwsPayload(lt.signedTransactionInfo) ?? {};
      const ren = jwsPayload(lt.signedRenewalInfo) ?? {};
      const auto = ren.autoRenewStatus === 1;
      const state = lt.status === 1 ? (auto ? "SUBSCRIPTION_STATE_ACTIVE" : "SUBSCRIPTION_STATE_CANCELED") : STATE[lt.status] ?? "SUBSCRIPTION_STATE_EXPIRED";
      return {
        product: tx.productId ?? null, state, auto: lt.status === 5 ? false : auto,
        expiry: tx.expiresDate ? new Date(tx.expiresDate).toISOString() : null,
        order: tx.transactionId != null ? String(tx.transactionId) : null,
        account: tx.appAccountToken ?? null, bundle: tx.bundleId ?? statuses?.bundleId ?? null,
      };
    }
  }
  return null;
}

/** Bir işlem numarasından aboneliğin güncel hâli. Dönen: { original, account, f } ya da { error }. */
export async function appleSubscription(at, txId, fetchFn = fetch) {
  const t = await getTransaction(at, txId, fetchFn);
  if (!t?.tx) return { error: "not_found", status: 404 };
  if (t.tx.bundleId !== BUNDLE_ID) return { error: "wrong_app", status: 400 };
  if (t.tx.type && t.tx.type !== "Auto-Renewable Subscription") return { error: "bad_product", status: 400 };
  const original = String(t.tx.originalTransactionId ?? txId);
  const f = appleFields(await getStatuses(at, original, fetchFn), original);
  if (!f) return { error: "not_found", status: 404 };
  return { original, account: t.tx.appAccountToken ?? f.account, product: t.tx.productId, f };
}

const isConfigured = (env) => !!(env.ASC_IAP_KEY_P8 && env.ASC_IAP_KEY_ID);

/**
 * Uygulamadan gelen App Store satın almasını doğrular ve uygular. Ek paket iPhone'da satılmaz (Apple kuralı 3.1.1:
 * satın alınan kredinin süresi dolamaz; bizim ek paketler ay sonunda biter).
 * input: { kind: "sub", product, token: transactionId, workspace }. Dönen: { result } ya da { error, status }.
 */
export async function verifyApplePurchase({ env, user, input, fetchFn = fetch }) {
  const { kind, product, token, workspace } = input ?? {};
  if (!UUID.test(String(workspace ?? "")) || !TX_ID.test(String(token ?? ""))) return { error: "bad_input", status: 400 };
  if (kind !== "sub" || !SUB_PRODUCTS.includes(product)) return { error: "bad_product", status: 400 };
  if (!isConfigured(env)) return { error: "store_not_configured", status: 503 };
  const at = await appleToken(env);
  const s = await appleSubscription(at, token, fetchFn);
  if (s.error) return s;
  // İstenen ürün ya bu işlemin ürünü ya da aboneliğin şu anki ürünü olmalı (paket değişikliğinden sonra ikisi ayrılır)
  if (s.product !== product && s.f.product !== product) return { error: "product_mismatch", status: 400 };
  // Satın alma uygulamada bu çalışma alanı adına başlatıldı mı (appAccountToken = alan kimliği)
  // Kimlik yoksa satın alma mağaza sayfasından yapılmıştır (Apple bunu kapattırmıyor): uygulamayı açan ilk alana bağlanır.
  // Başka alana bağlanmış abonelik apply_store_subscription'da reddedilir (token_other_workspace).
  if (s.account && String(s.account).toLowerCase() !== String(workspace).toLowerCase()) return { error: "account_mismatch", status: 403 };
  if (!SUB_PRODUCTS.includes(s.f.product)) return { error: "bad_product", status: 400 };
  const result = await serviceRpc(env, "apply_store_subscription", {
    p_platform: "app_store", p_token: s.original, p_workspace: workspace, p_user: user, p_product: s.f.product, p_state: s.f.state,
    p_expiry: s.f.expiry, p_auto: s.f.auto, p_order: s.f.order, p_linked: null,
  }, fetchFn);
  return { result };
}

/** Bilinen bir aboneliği Apple'a yeniden sorar ve işler (sunucu bildirimi ve işçi). p_user yok: yeni token bağlanmaz. */
export async function refreshAppleSubscription({ env, original, workspace, product, at, fetchFn = fetch }) {
  const s = await appleSubscription(at ?? (await appleToken(env)), original, fetchFn);
  if (s.error === "not_found") {
    return serviceRpc(env, "apply_store_subscription", {
      p_platform: "app_store", p_token: String(original), p_workspace: workspace, p_user: null, p_product: product,
      p_state: "SUBSCRIPTION_STATE_EXPIRED", p_expiry: null, p_auto: false, p_order: null, p_linked: null,
    }, fetchFn);
  }
  if (s.error) throw new Error(`apple_${s.error}`);
  if (s.account && String(s.account).toLowerCase() !== String(workspace).toLowerCase()) throw new Error("apple_account_mismatch");
  return serviceRpc(env, "apply_store_subscription", {
    p_platform: "app_store", p_token: s.original, p_workspace: workspace, p_user: null, p_product: s.f.product, p_state: s.f.state,
    p_expiry: s.f.expiry, p_auto: s.f.auto, p_order: s.f.order, p_linked: null,
  }, fetchFn);
}

export { isConfigured as appleConfigured };
