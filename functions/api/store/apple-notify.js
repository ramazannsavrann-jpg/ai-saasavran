// App Store sunucu bildirimleri (App Store Server Notifications V2): yenileme, iptal, ödeme sorunu, iade.
// App Store Connect → Uygulama → App Information → App Store Server Notifications adresi: https://aisaasavran.com/api/store/apple-notify
// Bildirim içeriğine güvenilmez: yalnız işlem numarası okunur, abonelik Apple'a kendi anahtarımızla yeniden sorulur.
import { json, serviceRpc } from "./_google.js";
import { BUNDLE_ID, appleConfigured, jwsPayload, refreshAppleSubscription } from "./_apple.js";

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  const n = jwsPayload(body?.signedPayload);
  if (!n) return json({ ok: true, ignored: "bad_message" });
  if (n.notificationType === "TEST") return json({ ok: true, ignored: "test" });
  const tx = jwsPayload(n.data?.signedTransactionInfo);
  if (!tx?.originalTransactionId || (n.data?.bundleId ?? tx.bundleId) !== BUNDLE_ID) return json({ ok: true, ignored: "not_subscription" });
  if (!appleConfigured(env)) return json({ error: "store_not_configured" }, 503);
  try {
    const original = String(tx.originalTransactionId);
    // İlk kayıt uygulamadan doğrulamayla yapılır; bilinmeyen abonelik burada bağlanmaz
    const ws = await serviceRpc(env, "store_token_workspace", { p_token: original });
    if (!ws) return json({ ok: true, ignored: "unknown_token" });
    const result = await refreshAppleSubscription({ env, original, workspace: ws, product: tx.productId ?? null });
    console.log("apple bildirim:", n.notificationType, n.subtype ?? "", result);
    return json({ ok: true, result });
  } catch (e) {
    console.log("apple bildirim hata:", String(e?.message ?? e));
    return json({ error: "store_error" }, 500); // Apple tekrar dener
  }
}
