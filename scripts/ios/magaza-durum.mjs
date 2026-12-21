// Mağaza sayfasının durumunu yalnız OKUR.
import { asc, appAndVersion } from "./asc.mjs";
const { app, ver } = await appAndVersion();
const p = (t, x) => console.log(t, JSON.stringify(x));
p("APP", app.attributes); p("VER", ver.attributes);
const infos = (await asc("GET", `apps/${app.id}/appInfos`)).data;
for (const i of infos) {
  p("INFO", i.attributes);
  p(" kategori", (await asc("GET", `appInfos/${i.id}/primaryCategory`, null, { soft: true }))?.data?.id ?? null);
  for (const l of (await asc("GET", `appInfos/${i.id}/appInfoLocalizations`)).data) p(" INFOLOC", l.attributes);
  p(" YAS", (await asc("GET", `appInfos/${i.id}/ageRatingDeclaration`, null, { soft: true }))?.data?.attributes);
}
for (const l of (await asc("GET", `appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data) p("VERLOC", l.attributes);
p("FIYAT", (await asc("GET", `apps/${app.id}/appPriceSchedule?include=baseTerritory,manualPrices`, null, { soft: true }))?.included?.map((x) => [x.type, x.id.length < 5 ? x.id : "", x.attributes]));
const av = await asc("GET", `apps/${app.id}/appAvailabilityV2`, null, { soft: true }); p("ULKE", av?.data?.attributes);
for (const g of (await asc("GET", `apps/${app.id}/subscriptionGroups`)).data) {
  p("GRUP", g.attributes);
  for (const l of (await asc("GET", `subscriptionGroups/${g.id}/subscriptionGroupLocalizations`)).data) p(" GRUPLOC", l.attributes);
  for (const s of (await asc("GET", `subscriptionGroups/${g.id}/subscriptions`)).data) {
    p(" ABONELIK", s.attributes);
    for (const l of (await asc("GET", `subscriptions/${s.id}/subscriptionLocalizations`)).data) p("  LOC", l.attributes);
    const pr = await asc("GET", `subscriptions/${s.id}/prices?include=subscriptionPricePoint,territory&limit=200`, null, { soft: true });
    p("  FIYAT", { adet: pr?.data?.length, tr: pr?.included?.filter((x) => x.type === "subscriptionPricePoints").slice(0, 3).map((x) => x.attributes.customerPrice) });
    const tr = await asc("GET", `subscriptions/${s.id}/prices?filter[territory]=TUR&include=subscriptionPricePoint`, null, { soft: true });
    p("  TR FIYAT", tr?.included?.map((x) => x.attributes.customerPrice));
    p("  ULKE", (await asc("GET", `subscriptions/${s.id}/subscriptionAvailability`, null, { soft: true }))?.data?.attributes);
    p("  GORSEL", (await asc("GET", `subscriptions/${s.id}/appStoreReviewScreenshot`, null, { soft: true }))?.data?.attributes?.fileName);
    const pts = (await asc("GET", `subscriptions/${s.id}/pricePoints?filter[territory]=TUR&limit=8000`)).data.map((x) => +x.attributes.customerPrice);
    const want = { bronz: 2099.99, gumus: 6599, altin: 12599, platin: 20599 }[s.attributes.productId];
    p("  YAKIN", pts.sort((a, b) => Math.abs(a - want) - Math.abs(b - want)).slice(0, 4));
  }
}
// İnceleme bilgisi (şifre yazılmaz, yalnız dolu mu), derlemeler, görsel sayısı
const rd = (await asc("GET", `appStoreVersions/${ver.id}/appStoreReviewDetail`, null, { soft: true }))?.data?.attributes;
p("INCELEME", rd && { iletisim: { ad: !!rd.contactFirstName, soyad: !!rd.contactLastName, telefon: !!rd.contactPhone, eposta: !!rd.contactEmail }, hesap: !!rd.demoAccountName, sifre: !!rd.demoAccountPassword, notes: rd.notes });
p("BAGLI DERLEME", (await asc("GET", `appStoreVersions/${ver.id}/build`, null, { soft: true }))?.data?.attributes ?? null);
for (const b of (await asc("GET", `builds?filter[app]=${app.id}&limit=5&sort=-uploadedDate`)).data) p("DERLEME", { v: b.attributes.version, durum: b.attributes.processingState, sifreleme: b.attributes.usesNonExemptEncryption, ikon: !!b.attributes.iconAssetToken, tarih: b.attributes.uploadedDate });
for (const l of (await asc("GET", `appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data) for (const s of (await asc("GET", `appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots`)).data) p("GORSELLER " + l.attributes.locale, [s.attributes.screenshotDisplayType, s.relationships?.appScreenshots?.data?.length]);
