// Son derlemeyi TestFlight'ta dışarıdan test edenlere açar (sahip isteği 22 Aralık): Apple'ın deneme incelemesine gönderir, herkese
// açık link üretir ve derlemeyi mağaza sürümüne bağlar. App Store incelemesine GÖNDERMEZ. Kişisel bilgi ve şifre yazdırılmaz.
import { asc, res, appAndVersion } from "./asc.mjs";
const EN_AZ = Number(process.env.EN_AZ_DERLEME ?? 0); // bundan eski derleme gönderilmez (yeni yükleme beklenir)
const { app, ver } = await appAndVersion(), ok = (m) => console.log("✓", m);
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
let b;
for (let i = 0; i < 80; i++) {
  b = (await asc("GET", `builds?filter[app]=${app.id}&sort=-uploadedDate&limit=5`)).data.find((x) => x.attributes.processingState === "VALID" && +x.attributes.version >= EN_AZ);
  if (b) break; await bekle(20000);
}
if (!b) throw new Error("Hazır derleme yok");
ok(`derleme ${b.attributes.version}`);
await asc("PATCH", `appStoreVersions/${ver.id}/relationships/build`, { data: { type: "builds", id: b.id } }); ok("mağaza sürümüne bağlandı (incelemeye gönderilmedi)");

const M = {
  tr: { d: "SaaSavran, işletmenizin ChatGPT, Gemini, Claude ve Perplexity cevaplarında önerilip önerilmediğini ölçer.", w: "Lütfen deneyin: açılış, hesap açma, Apple ile giriş, soruları düzenleme, abonelik alma (deneme sürümünde ücret alınmaz), satın almaları geri yükleme ve hesap silme.", u: "https://aisaasavran.com/tr/", p: "https://aisaasavran.com/gizlilik" },
  "en-US": { d: "SaaSavran measures whether ChatGPT, Gemini, Claude and Perplexity recommend your business.", w: "Please try: first launch, creating an account, Sign in with Apple, editing questions, subscribing (no charge in the test version), restoring purchases and deleting the account.", u: "https://aisaasavran.com/", p: "https://aisaasavran.com/privacy/" },
};
async function yaz(liste, tip, locale, a, rel) {
  const v = (await asc("GET", liste)).data.find((l) => l.attributes.locale === locale);
  return v ? asc("PATCH", `${tip}/${v.id}`, res(tip, a, null, v.id)) : asc("POST", tip, res(tip, { locale, ...a }, rel));
}
for (const [l, m] of Object.entries(M)) {
  await yaz(`apps/${app.id}/betaAppLocalizations`, "betaAppLocalizations", l, { description: m.d, feedbackEmail: "info@aisaasavran.com", marketingUrl: m.u, privacyPolicyUrl: m.p }, { app: ["apps", app.id] });
  await yaz(`builds/${b.id}/betaBuildLocalizations`, "betaBuildLocalizations", l, { whatsNew: m.w }, { build: ["builds", b.id] });
}
ok("test bilgileri");
// İnceleme iletişimi ve deneme hesabı mağaza sürümündekiyle aynı
const r = (await asc("GET", `appStoreVersions/${ver.id}/appStoreReviewDetail`)).data.attributes, bd = (await asc("GET", `apps/${app.id}/betaAppReviewDetail`)).data;
const al = Object.fromEntries(["contactFirstName", "contactLastName", "contactPhone", "contactEmail", "demoAccountName", "demoAccountPassword", "demoAccountRequired", "notes"].filter((k) => r[k] != null).map((k) => [k, r[k]]));
await asc("PATCH", `betaAppReviewDetails/${bd.id}`, res("betaAppReviewDetails", al, null, bd.id)); ok("deneme incelemesi bilgisi");

const AD = "Testçiler", gs = (await asc("GET", `apps/${app.id}/betaGroups`)).data;
let g = gs.find((x) => !x.attributes.isInternalGroup && x.attributes.name === AD);
if (!g) { g = (await asc("POST", "betaGroups", res("betaGroups", { name: AD, publicLinkEnabled: true, publicLinkLimitEnabled: true, publicLinkLimit: 100, feedbackEnabled: true }, { app: ["apps", app.id] }))).data; ok("test grubu"); }
await asc("POST", `betaGroups/${g.id}/relationships/builds`, { data: [{ type: "builds", id: b.id }] }, { soft: true });
// Aynı anda tek derleme deneme incelemesinde olabilir: sırada bekleyen eski derleme süresi bitmiş sayılarak geri çekilir (onaylanmışa dokunulmaz)
for (const e of (await asc("GET", `builds?filter[app]=${app.id}&sort=-uploadedDate&limit=10`)).data.filter((x) => x.id !== b.id && !x.attributes.expired && +x.attributes.version < +b.attributes.version)) {
  const s = (await asc("GET", `builds/${e.id}/buildBetaDetail`)).data.attributes.externalBuildState;
  if (s === "WAITING_FOR_BETA_REVIEW") { await asc("PATCH", `builds/${e.id}`, res("builds", { expired: true }, null, e.id)); ok(`derleme ${e.attributes.version} sıradan çekildi`); }
}
const once = (await asc("GET", `builds/${b.id}/betaAppReviewSubmission`, null, { soft: true }))?.data;
if (!once) { await asc("POST", "betaAppReviewSubmissions", res("betaAppReviewSubmissions", null, { build: ["builds", b.id] })); ok("Apple deneme incelemesine gönderildi"); }
const d = (await asc("GET", `builds/${b.id}/buildBetaDetail`)).data.attributes;
console.log("DURUM", d.externalBuildState, "| LINK", (await asc("GET", `betaGroups/${g.id}`)).data.attributes.publicLink);
