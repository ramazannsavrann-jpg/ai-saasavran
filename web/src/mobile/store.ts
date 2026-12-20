// Uygulama içi ödeme (Google Play; App Store sonra). Fiyatlar mağazadan okunur (ülkenin parasıyla).
// Satın alma sunucuda Google'a sorularak doğrulanır (/api/store/google); onay sunucuda yapılır.
// Abonelik çalışma alanına bağlıdır: nereden alınırsa alınsın (site/Paddle, Google Play, App Store) her yerde aynı paket açılır.
// Çift ücret olmasın (20 Aralık, sahibin kararı): alanda yenilenecek bir abonelik varken başka platformda satın alma kapalıdır.
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { NativePurchases, PURCHASE_TYPE, type Product } from "@capgo/native-purchases";
import { API_BASE } from "../lib/env";
import { sb } from "../lib/supabase";
import { HOLD, STORE_SUB_COLUMNS, summarizeStoreSubs, storeName, type StorePlatform, type StoreSubRow, type StoreSubState } from "../lib/store-subs";
export { manageHint, storeIn, storeName, summarizeStoreSubs, type StorePlatform, type StoreSubRow, type StoreSubState } from "../lib/store-subs";

/** Bu cihazın mağazası (web'de null). */
export const DEVICE_STORE: StorePlatform | null = Capacitor.getPlatform() === "android" ? "google_play" : Capacitor.getPlatform() === "ios" ? "app_store" : null;
export const STORE_AVAILABLE = DEVICE_STORE === "google_play";
export const SUBS = [
  { id: "gumus", plan: "starter", tr: "Gümüş", en: "Silver", brands: 1, prompts: 25, calls: 760 },
  { id: "altin", plan: "altin", tr: "Altın", en: "Gold", brands: 3, prompts: 30, calls: 2520 },
  { id: "platin", plan: "pro", tr: "Platin", en: "Platinum", brands: 5, prompts: 30, calls: 4200 },
] as const;
export const PACKS = [{ id: "ek_250", credits: 250 }, { id: "ek_500", credits: 500 }, { id: "ek_1000", credits: 1000 }] as const;

export interface StorePrices { subs: Record<string, Product>; packs: Record<string, Product> }

// Google Play işlemleri sırayla çalışır: Paketler ekranında fiyat yükleme ile sessiz geri yükleme
// aynı anda başlayınca bağlantı çakışıp fiyatlar boş dönüyordu (27 Kasım, Hesap → Paketler).
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(f: () => Promise<T>): Promise<T> {
  const run = queue.then(f, f);
  queue = run.catch(() => undefined);
  return run;
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Fiyatları yükler; geçici hata ya da boş cevapta 2 kez daha dener. */
export async function loadPrices(): Promise<StorePrices | null> {
  if (!STORE_AVAILABLE) return null;
  for (let i = 0; i < 3; i++) {
    const r = await serial(loadPricesOnce).catch(() => null);
    if (r && Object.keys(r.subs).length > 0) return r;
    if (i < 2) await wait(1500);
  }
  return null;
}

async function loadPricesOnce(): Promise<StorePrices | null> {
  const ok = await NativePurchases.isBillingSupported().then((x) => x.isBillingSupported).catch(() => false);
  if (!ok) return null;
  const [s, p] = await Promise.all([
    NativePurchases.getProducts({ productIdentifiers: SUBS.map((x) => x.id), productType: PURCHASE_TYPE.SUBS }),
    NativePurchases.getProducts({ productIdentifiers: PACKS.map((x) => x.id), productType: PURCHASE_TYPE.INAPP }),
  ]);
  const subs: Record<string, Product> = {}, packs: Record<string, Product> = {};
  for (const x of s.products) { const id = x.planIdentifier ?? x.identifier; if (!subs[id]) subs[id] = x; }
  for (const x of p.products) if (!packs[x.identifier]) packs[x.identifier] = x;
  return { subs, packs };
}

async function verify(kind: "sub" | "pack", product: string, token: string, workspace: string): Promise<string> {
  const { data } = await sb().auth.getSession();
  const res = await CapacitorHttp.post({
    url: `${API_BASE}/api/store/google`,
    headers: { "content-type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` },
    data: { kind, product, token, workspace },
  });
  let body: { ok?: boolean; result?: string; error?: string } = {};
  try { body = (typeof res.data === "string" ? JSON.parse(res.data || "{}") : res.data) ?? {}; } catch { /* boş/bozuk cevap */ }
  if (res.status >= 400 || !body.ok) throw new Error(body.result ?? body.error ?? `store_${res.status}`);
  return body.result ?? "ok";
}

/** Abonelik satın al. Satın alma bu çalışma alanı adına işaretlenir (sunucu bunu Google'dan kontrol eder). */
export async function buySubscription(product: Product, workspace: string): Promise<string> {
  const productId = product.planIdentifier ?? product.identifier;
  const t = await NativePurchases.purchaseProduct({
    productIdentifier: productId, planIdentifier: product.identifier, offerToken: product.offerToken,
    productType: PURCHASE_TYPE.SUBS, appAccountToken: workspace, autoAcknowledgePurchases: false,
  });
  return verify("sub", productId, t.purchaseToken ?? t.transactionId, workspace);
}

export async function buyPack(product: Product, workspace: string): Promise<string> {
  const t = await NativePurchases.purchaseProduct({
    productIdentifier: product.identifier, offerToken: product.offerToken, productType: PURCHASE_TYPE.INAPP,
    appAccountToken: workspace, autoAcknowledgePurchases: false, isConsumable: false,
  });
  return verify("pack", product.identifier, t.purchaseToken ?? t.transactionId, workspace);
}

/**
 * Satın almaları geri yükle: telefonda yarım kalan (sunucuya ulaşmamış) satın almaları yeniden doğrular.
 * silent: uygulama açılışında/Paketler ekranında sessizce çalışır, yalnız onaylanmamış olanlara bakar
 * (onaylanmayan satın almayı Google 3 gün sonra iade eder).
 */
export async function restore(workspace: string, silent = false): Promise<number> {
  if (!STORE_AVAILABLE) return 0;
  return serial(() => restoreOnce(workspace, silent));
}

async function restoreOnce(workspace: string, silent: boolean): Promise<number> {
  let n = 0;
  for (const [type, kind] of [[PURCHASE_TYPE.SUBS, "sub"], [PURCHASE_TYPE.INAPP, "pack"]] as const) {
    const { purchases } = await NativePurchases.getPurchases({ productType: type, appAccountToken: workspace });
    for (const p of purchases) {
      if (p.purchaseState !== undefined && p.purchaseState !== "1") continue; // ödemesi bekleyen: tamamlanınca işlenir
      if (silent && p.isAcknowledged) continue;
      const id = p.productIdentifier, tok = p.purchaseToken ?? p.transactionId;
      if (!id || !tok) continue;
      if (kind === "sub" && !SUBS.some((s) => s.id === id)) continue;
      if (kind === "pack" && !PACKS.some((s) => s.id === id)) continue;
      try { await verify(kind, id, tok, workspace); n++; } catch { /* başka alana ait ya da süresi dolmuş */ }
    }
  }
  return n;
}

export const manage = () => NativePurchases.manageSubscriptions();


/**
 * Alanın mağaza (Google Play / App Store) abonelik durumu (yeni abonelik satışını kapatmak için; asıl kontrol sunucuda).
 * renewing: etkin ve yenilenecek abonelik var. hold: ödemesi alınamadığı için askıda ("hold") ya da duraklatılmış ("paused")
 * ama yenilenecek abonelik var: ödeme düzelince Google ücret alır, yanına ikinci abonelik alınmamalı.
 */
export async function storeSubState(workspace: string): Promise<StoreSubState> {
  const { data, error } = await sb().from("store_subscriptions")
    .select(STORE_SUB_COLUMNS).eq("workspace_id", workspace);
  if (error) throw new Error(error.message);
  return summarizeStoreSubs((data ?? []) as StoreSubRow[]);
}

/** Kullanıcının üyesi olduğu alanlardaki yenilenecek mağaza aboneliğinin mağazası (hesap silme mesajı için). */
export async function myRenewingStore(): Promise<StorePlatform | null> {
  const { data } = await sb().from("store_subscriptions")
    .select(STORE_SUB_COLUMNS);
  return summarizeStoreSubs((data ?? []) as StoreSubRow[]).on;
}


/**
 * Paketler ekranı açılınca mevcut aboneliği Google'a yeniden sorar (Google Play'de yapılan iptal/ödeme düzeltmesi hemen yansısın).
 * Sırayla (serial) çalışır; hatalar yutulur. Dönen: başarıyla yenilenen abonelik sayısı.
 */
export async function refreshStoreSubs(workspace: string, rows: StoreSubRow[]): Promise<number> {
  if (!STORE_AVAILABLE) return 0;
  const live = rows.filter((r) => r.platform === DEVICE_STORE).filter((r) => r.active || HOLD.includes(r.state) || r.state === "SUBSCRIPTION_STATE_IN_GRACE_PERIOD")
    .filter((r) => SUBS.some((s) => s.id === r.product_id));
  let n = 0;
  for (const r of live) {
    try { await serial(() => verify("sub", r.product_id, r.purchase_token, workspace)); n++; } catch { /* sonraki turda işçi sorar */ }
  }
  return n;
}

/** Sunucu sonuç kodunu kullanıcıya anlatır. Reddedilen ödemenin iadesi mağazaya göre anlatılır: Google onaylanmayan
 *  satın almayı kendisi iade eder; Apple'da ücret hemen alınır, iade Apple'dan istenir. */
export function resultText(code: string, L: (tr: string, en: string) => string, store: StorePlatform | null = DEVICE_STORE): string {
  const refund: [string, string] = store === "app_store"
    ? ["Ücret alındıysa iadeyi Apple'dan isteyin (App Store → hesabınız → Satın Alınanlar → Sorun bildir) ya da info@aisaasavran.com'a yazın.", "If you were charged, request a refund from Apple (App Store → your account → Purchased → Report a Problem) or email info@aisaasavran.com."]
    : ["Bu ödeme birkaç gün içinde iade edilir.", "This payment will be refunded within a few days."];
  const name = storeName(store);
  const m: Record<string, [string, string]> = {
    ok: ["Aboneliğiniz açıldı.", "Your subscription is active."],
    pack_ok: ["Ek soru hakkınız eklendi.", "Your extra credits were added."],
    already_granted: ["Ek soru hakkınız eklendi.", "Your extra credits were added."],
    restored: ["Satın almalarınız geri yüklendi.", "Your purchases were restored."],
    pending: ["Ödemeniz bekleniyor. Ödeme tamamlanınca paketiniz kendiliğinden açılır.", "Your payment is pending. Your plan opens automatically once the payment completes."],
    already_subscribed_web: [`Bu hesabın başka bir platformda etkin aboneliği var. ${refund[0]}`, `This account already has an active subscription on another platform. ${refund[1]}`],
    already_subscribed_store: [`Bu hesabın yenilenen ya da ödemesi bekleyen bir aboneliği var. Paket değiştirmek için önce mevcut aboneliği aldığınız yerde iptal edin. ${refund[0]}`, `This account already has a subscription that renews or is waiting for payment. To switch plans, cancel the current one where you bought it first. ${refund[1]}`],
    quota_not_exhausted: [`Ek paket, soru hakkınız bitince alınabilir. ${refund[0]}`, `Extra packs can be bought once your credits run out. ${refund[1]}`],
    not_subscriber: [`Ek paket yalnız abonelere açık. ${refund[0]}`, `Extra packs are for subscribers only. ${refund[1]}`],
    not_member: ["Bu hesapta ödeme yapma yetkiniz yok.", "You don't have permission to pay for this account."],
    none: ["Geri yüklenecek satın alma bulunamadı.", "No purchases to restore."],
    store_not_configured: [`${name} ödemesi henüz açılmadı.`, `${name} payments aren't open yet.`],
  };
  const t = m[code];
  return t ? L(t[0], t[1]) : L("Ödeme doğrulanamadı. Ücret alındıysa \"Satın almaları geri yükle\"ye dokunun ya da info@aisaasavran.com'a yazın.", "The payment couldn't be verified. If you were charged, tap \"Restore purchases\" or email info@aisaasavran.com.");
}
