// Mağaza aboneliği durumu (Google Play / App Store), uygulama ve web paneli ortak kullanır. Saf fonksiyonlar (test edilir).
// Abonelik çalışma alanına bağlıdır: nereden alınırsa alınsın (site/Paddle, Google Play, App Store) her yerde aynı paket açılır.
// Çift ücret olmasın (20 Aralık, sahibin kararı): alanda yenilenecek bir abonelik varken başka platformda satın alma kapalıdır.
// Asıl kontrol veritabanında (apply_store_subscription / apply_subscription); bu dosya satış düğmelerini önceden kapatır.

export type StorePlatform = "google_play" | "app_store";
export interface StoreSubRow { purchase_token: string; platform: StorePlatform; product_id: string; state: string; active: boolean; auto_renewing: boolean | null; expiry_at: string | null; updated_at: string }
/** renewing: etkin ve yenilenecek abonelik var. hold: ödemesi alınamadığı için askıda ("hold") ya da duraklatılmış ("paused")
 *  ama yenilenecek abonelik var (ödeme düzelince mağaza ücret alır). on: bunların hangi mağazada olduğu. */
export interface StoreSubState { renewing: boolean; hold: "hold" | "paused" | null; on: StorePlatform | null; rows: StoreSubRow[] }

export const HOLD = ["SUBSCRIPTION_STATE_ON_HOLD", "SUBSCRIPTION_STATE_PAUSED"];
const DAY = 864e5;
export const STORE_SUB_COLUMNS = "purchase_token, platform, product_id, state, active, auto_renewing, expiry_at, updated_at";

export function summarizeStoreSubs(rows: StoreSubRow[], now = Date.now()): StoreSubState {
  const willRenew = (r: StoreSubRow) => r.auto_renewing !== false;
  const recent = (r: StoreSubRow) => Date.parse(r.expiry_at ?? r.updated_at) > now - 90 * DAY;
  const live = rows.find((r) => r.active && willRenew(r));
  const held = rows.find((r) => !r.active && willRenew(r) && HOLD.includes(r.state) && recent(r));
  return {
    renewing: !!live,
    hold: held ? (held.state === "SUBSCRIPTION_STATE_PAUSED" ? "paused" : "hold") : null,
    on: (live ?? held)?.platform ?? null,
    rows,
  };
}

export const storeName = (p: StorePlatform | null | undefined) => (p === "app_store" ? "App Store" : "Google Play");
/** Türkçe bulunma ekiyle: "Google Play'de" / "App Store'da". */
export const storeIn = (p: StorePlatform | null | undefined) => (p === "app_store" ? "App Store'da" : "Google Play'de");

/** Aboneliğin nereden yönetileceği (başka cihazdan bakarken). */
export function manageHint(p: StorePlatform, L: (tr: string, en: string) => string): string {
  return p === "app_store"
    ? L("Bu abonelik App Store'dan alındı. Değiştirmek ya da iptal etmek için iPhone'da Ayarlar → adınız → Abonelikler bölümünü açın.", "This subscription was bought on the App Store. To change or cancel it, open Settings → your name → Subscriptions on your iPhone.")
    : L("Bu abonelik Google Play'den alındı. Değiştirmek ya da iptal etmek için Android telefonda Google Play → Profil → Ödemeler ve abonelikler bölümünü açın.", "This subscription was bought on Google Play. To change or cancel it, open Google Play → Profile → Payments & subscriptions on an Android phone.");
}
