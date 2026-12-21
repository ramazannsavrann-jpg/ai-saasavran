// Uygulama dışından abonelik satışını kapatır (sahip isteği 22 Aralık: "önce eksikleri kapat").
// Mağaza sayfasından ya da toplu (çok kullanıcılı) alınan abonelikte çalışma alanı kimliği (appAccountToken) olmaz; sunucu onu
// kimseye bağlayamaz ve müşteri paketini alamaz. Uygulama içinden abonelik aynen sürer. Fiyata ve metne dokunmaz.
import { asc, res, appAndVersion } from "./asc.mjs";
const { app } = await appAndVersion();
await asc("PATCH", `apps/${app.id}`, res("apps", { streamlinedPurchasingEnabled: false }, null, app.id));
console.log("✓ mağaza sayfasından satın alma:", (await asc("GET", `apps/${app.id}`)).data.attributes.streamlinedPurchasingEnabled ? "AÇIK" : "kapalı");
for (const g of (await asc("GET", `apps/${app.id}/subscriptionGroups`)).data) for (const s of (await asc("GET", `subscriptionGroups/${g.id}/subscriptions`)).data) {
  await asc("PATCH", `subscriptions/${s.id}`, res("subscriptions", { multiSeatStatus: "DISABLED" }, null, s.id));
  const a = (await asc("GET", `subscriptions/${s.id}`)).data.attributes;
  console.log(`✓ ${a.productId}: toplu satın alma ${a.multiSeatStatus}, durum ${a.state}`);
}
