// Uygulamadan App Store satın alması: Apple'a sor, uygula. Yalnız giriş yapmış kullanıcı.
import { json, currentUser } from "./_google.js";
import { verifyApplePurchase } from "./_apple.js";

export async function onRequestPost({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "auth" }, 401);
  const input = await request.json().catch(() => null);
  try {
    const r = await verifyApplePurchase({ env, user, input });
    if (r.error) return json({ error: r.error }, r.status ?? 400);
    return json({ ok: r.result === "ok" || r.result === "ok_other_active" || r.result === "pending", result: r.result });
  } catch (e) {
    console.log("store/apple hata:", String(e?.message ?? e));
    return json({ error: "store_error" }, 502);
  }
}
