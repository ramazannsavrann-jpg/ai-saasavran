// App Store Connect mağaza sayfasını doldurur (sahip isteği 21 Aralık: "yükleme, ama sayfaları hazırla").
// Derleme yüklemez, incelemeye göndermez. Onaydan sonra da kendiliğinden yayınlanmaz (releaseType MANUAL).
// Var olan aboneliğin fiyatına dokunmaz. metin.json "yeniAbonelikler"deki eksik aboneliği oluşturur (22 Aralık: Bronz).
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { asc, res, appAndVersion } from "./asc.mjs";
const T = JSON.parse(await readFile("docs/store/apple/metin.json", "utf8"));
const ok = (m) => console.log("✓", m);
const { app, ver } = await appAndVersion();
const info = (await asc("GET", `apps/${app.id}/appInfos`)).data.find((i) => (i.attributes.state ?? i.attributes.appStoreState) === "PREPARE_FOR_SUBMISSION");

// Sürüm ve uygulama bilgileri
await asc("PATCH", `appStoreVersions/${ver.id}`, res("appStoreVersions", { copyright: T.telif, releaseType: "MANUAL" }, null, ver.id)); ok("telif; onaydan sonra elle yayın");
const notify = "https://aisaasavran.com/api/store/apple-notify";
await asc("PATCH", `apps/${app.id}`, res("apps", { subscriptionStatusUrl: notify, subscriptionStatusUrlVersion: "V2", subscriptionStatusUrlForSandbox: notify, subscriptionStatusUrlVersionForSandbox: "V2" }, null, app.id)); ok("sunucu bildirimi adresleri");
await asc("PATCH", `appInfos/${info.id}`, res("appInfos", null, { primaryCategory: ["appCategories", "BUSINESS"] }, info.id)); ok("kategori İş");
async function upsert(list, type, locale, attributes, rel) {
  const cur = (await asc("GET", list)).data.find((l) => l.attributes.locale === locale);
  const r = cur ? await asc("PATCH", `${type}/${cur.id}`, res(type, attributes, null, cur.id)) : await asc("POST", type, res(type, { locale, ...attributes }, rel));
  return r.data.id;
}
const locId = {};
for (const [locale, t] of Object.entries(T.diller)) {
  await upsert(`appInfos/${info.id}/appInfoLocalizations`, "appInfoLocalizations", locale, { name: t.ad, subtitle: t.altBaslik, privacyPolicyUrl: t.gizlilik }, { appInfo: ["appInfos", info.id] });
  locId[locale] = await upsert(`appStoreVersions/${ver.id}/appStoreVersionLocalizations`, "appStoreVersionLocalizations", locale,
    { description: t.aciklama, keywords: t.anahtar, supportUrl: t.destek, marketingUrl: t.site, promotionalText: t.tanitim }, { appStoreVersion: ["appStoreVersions", ver.id] });
  ok(`metinler ${locale}`);
}

// Yaş anketi: iş aracı; sohbet, kumar, şiddet, reklam, açık web yok
const age = (await asc("GET", `appInfos/${info.id}/ageRatingDeclaration`)).data;
const NONE = ["alcoholTobaccoOrDrugUseOrReferences", "contests", "gamblingSimulated", "gunsOrOtherWeapons", "medicalOrTreatmentInformation", "profanityOrCrudeHumor", "sexualContentGraphicAndNudity", "sexualContentOrNudity", "horrorOrFearThemes", "matureOrSuggestiveThemes", "violenceCartoonOrFantasy", "violenceRealisticProlongedGraphicOrSadistic", "violenceRealistic"];
const NO = ["advertising", "datingAndRelationships", "gambling", "healthOrWellnessTopics", "lootBox", "messagingAndChat", "parentalControls", "ageAssurance", "sharedLocation", "socialMedia", "socialMediaAgeRestricted", "unrestrictedWebAccess", "userGeneratedContent"];
const a = {}; for (const k of NONE) if (k in age.attributes) a[k] = "NONE"; for (const k of NO) if (k in age.attributes) a[k] = false;
// Hizmet 18 yaş ve üzeri içindir (gizlilik metni ve Google Play beyanı ile aynı)
a.ageRatingOverrideV2 = "EIGHTEEN_PLUS";
if (!(await asc("PATCH", `ageRatingDeclarations/${age.id}`, res("ageRatingDeclarations", a, null, age.id), { soft: true }))) process.exitCode = 1; else ok("yaş anketi (18+)");

// Uygulama ücretsiz; ülkeler magaza-ulke.mjs ile açılır
const sched = await asc("GET", `apps/${app.id}/appPriceSchedule?include=manualPrices`, null, { soft: true });
if (!(sched?.included ?? []).some((x) => x.type === "appPrices")) { // takvim boş gelebilir: fiyat yoksa yazılır
  const free = (await asc("GET", `apps/${app.id}/appPricePoints?filter[territory]=TUR&limit=50`)).data.find((x) => +x.attributes.customerPrice === 0);
  const b = res("appPriceSchedules", null, { app: ["apps", app.id], baseTerritory: ["territories", "TUR"], manualPrices: ["appPrices", ["${p}"]] });
  b.included = [{ type: "appPrices", id: "${p}", attributes: { startDate: null }, relationships: { appPricePoint: { data: { type: "appPricePoints", id: free.id } } } }];
  await asc("POST", "appPriceSchedules", b); ok("uygulama ücretsiz");
}
if (!(await asc("GET", `apps/${app.id}/appAvailabilityV2`, null, { soft: true }))) {
  const ts = (await asc("GET", "territories?limit=200")).data.map((x) => x.id);
  const b = res("appAvailabilities", { availableInNewTerritories: false }, { app: ["apps", app.id], territoryAvailabilities: ["territoryAvailabilities", ts.map((x) => `\${${x}}`)] });
  b.included = ts.map((x) => ({ type: "territoryAvailabilities", id: `\${${x}}`, attributes: { available: x === "TUR" }, relationships: { territory: { data: { type: "territories", id: x } } } }));
  await asc("POST", "v2/appAvailabilities", b); ok("ülke: Türkiye");
}

// Görsel yükleme: ayır → parçaları gönder → onayla
async function upload(type, file, rel) {
  const buf = await readFile(file), name = file.split("/").pop();
  const d = (await asc("POST", type, res(type, { fileName: name, fileSize: buf.length }, rel))).data;
  for (const o of d.attributes.uploadOperations) {
    const r = await fetch(o.url, { method: o.method, headers: Object.fromEntries(o.requestHeaders.map((h) => [h.name, h.value])), body: buf.subarray(o.offset, o.offset + o.length) });
    if (!r.ok) throw new Error(`görsel ${name}: HTTP ${r.status}`);
  }
  await asc("PATCH", `${type}/${d.id}`, res(type, { uploaded: true, sourceFileChecksum: createHash("md5").update(buf).digest("hex") }, null, d.id));
  return d.id;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function done(type, id) { for (let i = 0; i < 30; i++) { const s = (await asc("GET", `${type}/${id}`)).data.attributes.assetDeliveryState; if (s?.state === "COMPLETE") return "tamam"; if (s?.state === "FAILED") return `HATA ${JSON.stringify(s.errors)}`; await wait(4000); } return "işleniyor"; }
for (const locale of Object.keys(T.diller)) {
  const dir = `docs/store/apple/${locale}`, files = (await readdir(dir).catch(() => [])).filter((f) => f.endsWith(".png")).sort();
  if (!files.length) continue;
  const sets = (await asc("GET", `appStoreVersionLocalizations/${locId[locale]}/appScreenshotSets`)).data;
  let set = sets.find((s) => s.attributes.screenshotDisplayType === "APP_IPHONE_67")?.id;
  if (!set) set = (await asc("POST", "appScreenshotSets", res("appScreenshotSets", { screenshotDisplayType: "APP_IPHONE_67" }, { appStoreVersionLocalization: ["appStoreVersionLocalizations", locId[locale]] }))).data.id;
  for (const s of (await asc("GET", `appScreenshotSets/${set}/appScreenshots`)).data) await asc("DELETE", `appScreenshots/${s.id}`);
  const ids = []; for (const f of files) ids.push(await upload("appScreenshots", `${dir}/${f}`, { appScreenshotSet: ["appScreenshotSets", set] }));
  await asc("PATCH", `appScreenshotSets/${set}/relationships/appScreenshots`, { data: ids.map((id) => ({ type: "appScreenshots", id })) });
  for (const [i, id] of ids.entries()) ok(`görsel ${locale} ${files[i]}: ${await done("appScreenshots", id)}`);
}

// Abonelikler
for (const g of (await asc("GET", `apps/${app.id}/subscriptionGroups`)).data) {
  for (const [locale, name] of Object.entries(T.abonelikGrubu)) await upsert(`subscriptionGroups/${g.id}/subscriptionGroupLocalizations`, "subscriptionGroupLocalizations", locale, { name }, { subscriptionGroup: ["subscriptionGroups", g.id] });
  ok("abonelik grubu adı");
  const varOlan = (await asc("GET", `subscriptionGroups/${g.id}/subscriptions`)).data;
  for (const [productId, y] of Object.entries(T.yeniAbonelikler ?? {})) {
    let s = varOlan.find((x) => x.attributes.productId === productId);
    if (!s) { s = (await asc("POST", "subscriptions", res("subscriptions", { name: y.referans, productId, subscriptionPeriod: "ONE_MONTH", familySharable: false, groupLevel: y.seviye }, { group: ["subscriptionGroups", g.id] }))).data; ok(`${productId} oluşturuldu`); }
    if (!(await asc("GET", `subscriptions/${s.id}/subscriptionAvailability`, null, { soft: true }))?.data) {
      const ts = (await asc("GET", "territories?limit=200")).data.map((x) => x.id);
      await asc("POST", "subscriptionAvailabilities", res("subscriptionAvailabilities", { availableInNewTerritories: true }, { subscription: ["subscriptions", s.id], availableTerritories: ["territories", ts] })); ok(`${productId} ülkeler`);
    }
    // Fiyat: Türkiye elle, diğer ülkeler ABD fiyatının Apple karşılığı (uygulama yalnız Türkiye'de açık). Yarıda kalırsa eksik ülkeler tamamlanır.
    const nokta = async (t, fiyat) => (await asc("GET", `subscriptions/${s.id}/pricePoints?filter[territory]=${t}&limit=8000`)).data.find((x) => +x.attributes.customerPrice === +fiyat) ?? (() => { throw new Error(`${productId}: ${t} için ${fiyat} fiyat basamağı yok`); })();
    const tr = await nokta("TUR", y.try), us = await nokta("USA", y.usd);
    const hazir = new Set((await asc("GET", `subscriptions/${s.id}/prices?include=territory&limit=200`)).data.map((p) => p.relationships?.territory?.data?.id));
    const esit = (await asc("GET", `subscriptionPricePoints/${us.id}/equalizations?include=territory&limit=200`)).data.map((p) => [p.relationships.territory.data.id, p.id]);
    let n = 0;
    for (const [t, p] of [["TUR", tr.id], ["USA", us.id], ...esit.filter(([t]) => t !== "TUR" && t !== "USA")]) {
      if (hazir.has(t)) continue;
      await asc("POST", "subscriptionPrices", res("subscriptionPrices", { startDate: null }, { subscription: ["subscriptions", s.id], subscriptionPricePoint: ["subscriptionPricePoints", p] })); n++;
    }
    ok(`${productId} fiyat: ${n} ülke yazıldı (Türkiye ${tr.attributes.customerPrice} TL)`);
  }
  for (const s of (await asc("GET", `subscriptionGroups/${g.id}/subscriptions`)).data) {
    const id = s.attributes.productId, have = (await asc("GET", `subscriptions/${s.id}/subscriptionLocalizations`)).data;
    for (const [locale, x] of Object.entries(T.abonelikler[id] ?? {})) {
      const old = have.find((l) => l.attributes.locale === locale);
      if (old) { if (old.attributes.name !== x.name || old.attributes.description !== x.description) { await asc("PATCH", `subscriptionLocalizations/${old.id}`, res("subscriptionLocalizations", x, null, old.id)); ok(`${id} ${locale} güncellendi`); } continue; }
      await asc("POST", "subscriptionLocalizations", res("subscriptionLocalizations", { locale, ...x }, { subscription: ["subscriptions", s.id] })); ok(`${id} ${locale} adı`); }
    await asc("PATCH", `subscriptions/${s.id}`, res("subscriptions", { reviewNote: T.abonelikNotu }, null, s.id));
    const eski = (await asc("GET", `subscriptions/${s.id}/appStoreReviewScreenshot`, null, { soft: true }))?.data;
    const md5 = createHash("md5").update(await readFile("docs/store/apple/paket-ekrani.png")).digest("hex");
    if (eski && eski.attributes.sourceFileChecksum !== md5) await asc("DELETE", `subscriptionAppStoreReviewScreenshots/${eski.id}`);
    if (!eski || eski.attributes.sourceFileChecksum !== md5) {
      const sid = await upload("subscriptionAppStoreReviewScreenshots", "docs/store/apple/paket-ekrani.png", { subscription: ["subscriptions", s.id] });
      ok(`${id} inceleme görseli: ${await done("subscriptionAppStoreReviewScreenshots", sid)}`);
    }
    console.log(`  ${id}: ${(await asc("GET", `subscriptions/${s.id}`)).data.attributes.state}`);
  }
}

// İnceleme notu (giriş bilgisi ve şifreye dokunmaz; onları inceleme-hesabi.mjs yazar)
const rd = (await asc("GET", `appStoreVersions/${ver.id}/appStoreReviewDetail`, null, { soft: true }))?.data;
if (rd) { await asc("PATCH", `appStoreReviewDetails/${rd.id}`, res("appStoreReviewDetails", { notes: T.incelemeNotu }, null, rd.id)); ok("inceleme notu"); }
