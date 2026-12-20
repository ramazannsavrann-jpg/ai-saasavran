// Mağaza aboneliklerini Google'a / Apple'a yeniden sorar (gündüz işçide, gece store-sync.yml ile; her saat): yenileme, iptal, süre dolması, iade.
// Satır başına 6 saatte bir; süresi geçmiş ve bitişten sonra sorulmamış satır hemen (0078).
// Gerçek zamanlı bildirim (RTDN) kurulmadan da paket durumu doğru kalır. Hizmet hesabı yoksa kapalı.
import type { SupabaseClient } from "@supabase/supabase-js";
// @ts-ignore — düz JS modülü (Cloudflare Pages Functions ile ortak)
import { accessToken, getSubscription, subscriptionFields, ackIfNeeded } from "../../functions/api/store/_google.js";
// @ts-ignore — düz JS modülü (App Store, 20 Aralık)
import { appleToken, refreshAppleSubscription } from "../../functions/api/store/_apple.js";

/** App Store anahtarı (In-App Purchase .p8 + anahtar kimliği); yoksa App Store satırları atlanır. */
export interface AppleKeys { ASC_IAP_KEY_P8?: string; ASC_IAP_KEY_ID?: string; SUPABASE_URL?: string; SUPABASE_SERVICE_ROLE_KEY?: string }

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export async function syncStoreSubscriptions(db: SupabaseClient, saJson: string | undefined, fetchFn: FetchLike = fetch, apple: AppleKeys = {}): Promise<{ checked: number; changed: number; failed?: number } | "kapalı"> {
  const appleOn = !!(apple.ASC_IAP_KEY_P8 && apple.ASC_IAP_KEY_ID && apple.SUPABASE_URL && apple.SUPABASE_SERVICE_ROLE_KEY);
  if (!saJson && !appleOn) return "kapalı";
  const { data, error } = await db.rpc("store_subscriptions_due", { p_limit: 50 });
  if (error) throw new Error(error.message);
  const all = (data ?? []) as { purchase_token: string; workspace_id: string; product_id: string; platform?: string }[];
  const rows = saJson ? all.filter((r) => (r.platform ?? "google_play") === "google_play") : [];
  const appleRows = appleOn ? all.filter((r) => r.platform === "app_store") : [];
  if (!rows.length && !appleRows.length) return { checked: 0, changed: 0 };
  let changed = 0, failed = 0;
  if (appleRows.length) {
    const at = await appleToken(apple);
    for (const r of appleRows) {
      try {
        const res = await refreshAppleSubscription({ env: apple, original: r.purchase_token, workspace: r.workspace_id, product: r.product_id, at, fetchFn });
        if (res === "ok") changed++;
      } catch (e) {
        failed++;
        console.log(`App Store aboneliği eşitlenemedi (${r.purchase_token.slice(0, 6)}…): ${(e as Error).message}`);
      }
    }
  }
  if (!rows.length) return { checked: appleRows.length, changed, failed };
  const at = await accessToken(JSON.parse(saJson!), fetchFn);
  for (const r of rows) {
    // Bir aboneliğin hatası diğerlerini durdurmaz; bir sonraki turda yeniden denenir
    try {
      const s = await getSubscription(at, r.purchase_token, fetchFn);
      const f = s ? subscriptionFields(s) : { product: r.product_id, state: "SUBSCRIPTION_STATE_EXPIRED", expiry: null, auto: false, order: null, linked: null, acknowledged: true };
      const { data: res, error: e2 } = await db.rpc("apply_store_subscription", {
        p_platform: "google_play", p_token: r.purchase_token, p_workspace: r.workspace_id, p_user: null, p_product: f.product ?? r.product_id,
        p_state: f.state, p_expiry: f.expiry, p_auto: f.auto, p_order: f.order, p_linked: f.linked,
      });
      if (e2) throw new Error(e2.message);
      if (res === "ok") changed++;
      // Uygulama doğrulayamadan kapandıysa (ör. bekleyen ödeme sonra tamamlandı) onay burada yapılır
      if (s) await ackIfNeeded(at, f, r.purchase_token, res, fetchFn);
    } catch (e) {
      failed++;
      console.log(`mağaza aboneliği eşitlenemedi (${r.purchase_token.slice(0, 8)}…): ${(e as Error).message}`);
    }
  }
  return { checked: rows.length + appleRows.length, changed, failed };
}
