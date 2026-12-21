// Toplu (çok kullanıcılı) abonelik satışını kapatır (sahip isteği 22 Aralık): bir abonelik tek çalışma alanına bağlanır, fazla
// koltuk alan müşteri karşılığını alamaz. Mağaza sayfasından satın almayı (Streamlined Purchasing) Apple kapattırmıyor
// (409 MISSING_STOREKIT_API); o satın almalar uygulama açılınca alana bağlanır (functions/api/store/_apple.js).
import { asc, res, appAndVersion } from "./asc.mjs";
const { app } = await appAndVersion();
for (const g of (await asc("GET", `apps/${app.id}/subscriptionGroups`)).data) for (const s of (await asc("GET", `subscriptionGroups/${g.id}/subscriptions`)).data) {
  await asc("PATCH", `subscriptions/${s.id}`, res("subscriptions", { multiSeatStatus: "DISABLED" }, null, s.id));
  const a = (await asc("GET", `subscriptions/${s.id}`)).data.attributes;
  console.log(`✓ ${a.productId}: toplu satın alma ${a.multiSeatStatus}, durum ${a.state}`);
}
