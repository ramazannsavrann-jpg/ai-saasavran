// App Store Connect ayarlarını yalnız OKUR (hiçbir şey değiştirmez) ve anahtar/kişisel değer yazdırmaz.
// Uygulama kaydı, paket kimliği, abonelikler, sürüm durumu, derlemeler ve satın alma anahtarının geçerliliği.
import { createPrivateKey, sign } from "node:crypto";
const BUNDLE = "com.aisaasavran.app";
const ISS = "8f7b6cc1-4ad9-418f-870f-319b222a3070";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function jwt(pem, kid, extra = {}) {
  const iat = Math.floor(Date.now() / 1000);
  const u = `${b64({ alg: "ES256", kid, typ: "JWT" })}.${b64({ iss: ISS, iat, exp: iat + 900, aud: "appstoreconnect-v1", ...extra })}`;
  return `${u}.${sign("sha256", Buffer.from(u), { key: createPrivateKey(pem), dsaEncoding: "ieee-p1363" }).toString("base64url")}`;
}
const say = (s) => console.log(s);
const { ASC_KEY_P8, ASC_KEY_ID, ASC_IAP_KEY_P8, ASC_IAP_KEY_ID } = process.env;

if (!ASC_KEY_P8) say("ASC_KEY_P8: YOK (TestFlight yüklemesi çalışmaz)");
else {
  let t; try { t = jwt(ASC_KEY_P8, ASC_KEY_ID); } catch { say("ASC_KEY_P8: HATA (geçerli .p8 değil)"); }
  if (t) {
    const get = async (p) => {
      const r = await fetch(`https://api.appstoreconnect.apple.com/v1/${p}`, { headers: { Authorization: `Bearer ${t}` } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { say(`  ${p.split("?")[0].replace(/\/[\w-]{8,}/g, "/…")} → HTTP ${r.status}: ${j.errors?.[0]?.code ?? ""}`); return null; }
      return j.data;
    };
    const b = await get(`bundleIds?filter[identifier]=${BUNDLE}`);
    if (b) say("ASC_KEY_P8: tamam");
    const bid = (b ?? []).find((x) => x.attributes.identifier === BUNDLE);
    say(`Paket kimliği: ${bid ? "kayıtlı" : "YOK"}`);
    if (bid) say(`  Yetenekler: ${((await get(`bundleIds/${bid.id}/bundleIdCapabilities`)) ?? []).map((x) => x.attributes.capabilityType).join(", ") || "yok"}`);
    const app = ((await get(`apps?filter[bundleId]=${BUNDLE}`)) ?? []).find((x) => x.attributes.bundleId === BUNDLE);
    say(`Uygulama kaydı: ${app ? `var (${app.attributes.name}, ${app.attributes.primaryLocale})` : "YOK"}`);
    if (app) {
      const a = app.attributes;
      say(`  Sunucu bildirimi: canlı ${a.subscriptionStatusUrl ? "ayarlı" : "YOK"}, deneme ${a.subscriptionStatusUrlForSandbox ? "ayarlı" : "YOK"}; içerik hakları: ${a.contentRightsDeclaration ?? "YOK"}`);
      for (const v of (await get(`apps/${app.id}/appStoreVersions?limit=5`)) ?? []) {
        say(`  Sürüm ${v.attributes.versionString}: ${v.attributes.appVersionState ?? v.attributes.appStoreState}`);
        for (const l of (await get(`appStoreVersions/${v.id}/appStoreVersionLocalizations`)) ?? []) {
          const x = l.attributes, sets = (await get(`appStoreVersionLocalizations/${l.id}/appScreenshotSets`)) ?? [];
          say(`    ${x.locale}: açıklama ${x.description ? "var" : "YOK"}, anahtar kelime ${x.keywords ? "var" : "YOK"}, destek adresi ${x.supportUrl ? "var" : "YOK"}, ekran görüntüsü ${sets.map((s) => s.attributes.screenshotDisplayType).join(",") || "YOK"}`);
        }
      }
      const groups = (await get(`apps/${app.id}/subscriptionGroups`)) ?? [];
      say(`  Abonelik grubu: ${groups.length || "YOK"}`);
      for (const g of groups) for (const s of (await get(`subscriptionGroups/${g.id}/subscriptions`)) ?? []) say(`    ${s.attributes.productId}: ${s.attributes.state}, ${s.attributes.subscriptionPeriod}`);
      say(`  Derlemeler: ${((await get(`builds?filter[app]=${app.id}&limit=5`)) ?? []).map((x) => `${x.attributes.version}:${x.attributes.processingState}`).join(" ") || "yok"}`);
    }
  }
}
if (!ASC_IAP_KEY_P8 || !ASC_IAP_KEY_ID) say("ASC_IAP_KEY: YOK (iPhone aboneliği doğrulanamaz)");
else {
  try {
    // Olmayan bir işlem sorulur: 401 = anahtar geçersiz; 400/404 = anahtar kabul edildi, işlem yok (beklenen)
    const r = await fetch("https://api.storekit-sandbox.itunes.apple.com/inApps/v1/transactions/1", { headers: { Authorization: `Bearer ${jwt(ASC_IAP_KEY_P8, ASC_IAP_KEY_ID, { bid: BUNDLE })}` } });
    say(`ASC_IAP_KEY: ${r.status === 401 ? "HATA (Apple kabul etmedi: HTTP 401)" : `Apple kabul etti (HTTP ${r.status})`}`);
  } catch { say("ASC_IAP_KEY: HATA (geçerli .p8 değil)"); }
}
// Apple ile giriş anahtarı (hesap silinince izin iptali): uydurma kod gönderilir. invalid_grant = anahtar kabul edildi, kod geçersiz
// (beklenen); invalid_client = anahtar, kimlik ya da uygulama eşleşmiyor.
const { SIWA_KEY_P8, SIWA_KEY_ID } = process.env;
if (!SIWA_KEY_P8 || !SIWA_KEY_ID) say("SIWA_KEY: YOK (hesap silinince Apple izni otomatik iptal edilmez)");
else {
  try {
    const { siwaSecret } = await import("../../functions/api/apple-revoke.js");
    const r = await fetch("https://appleid.apple.com/auth/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: BUNDLE, client_secret: await siwaSecret({ SIWA_KEY_P8, SIWA_KEY_ID }), grant_type: "authorization_code", code: "gecersiz-deneme-kodu" }).toString() });
    const e = (await r.json().catch(() => ({}))).error ?? `HTTP ${r.status}`;
    say(`SIWA_KEY: ${e === "invalid_grant" ? "Apple kabul etti" : `HATA (${e})`}`);
  } catch { say("SIWA_KEY: HATA (geçerli .p8 değil)"); }
}
