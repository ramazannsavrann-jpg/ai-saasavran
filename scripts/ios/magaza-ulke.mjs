// Uygulamanın satışa açık olduğu ülkeler ve sayfanın ana dili. Sahip kararı (20 Aralık, 22 Aralık'ta yinelendi):
// Çin (CHN) hariç bütün ülkeler; Türkiye'de Türkçe, diğerlerinde İngilizce. Karşılığı olmayan dilde Apple ana dili gösterir,
// bu yüzden ana dil İngilizce'dir (Türkçe sayfa Türkiye'de görünmeye devam eder). Yayınlamaz, incelemeye göndermez.
import { asc, res, appAndVersion } from "./asc.mjs";
const KAPALI = new Set(["CHN"]);
const { app } = await appAndVersion();
if (app.attributes.primaryLocale !== "en-US") { await asc("PATCH", `apps/${app.id}`, res("apps", { primaryLocale: "en-US" }, null, app.id)); console.log("✓ ana dil İngilizce"); }
const av = (await asc("GET", `apps/${app.id}/appAvailabilityV2`)).data;
async function hepsi() {
  const out = []; let u = `v2/appAvailabilities/${av.id}/territoryAvailabilities?include=territory&limit=50`;
  while (u) { const j = await asc("GET", u); out.push(...j.data); u = j.links?.next; }
  return out;
}
const ulke = (t) => t.relationships?.territory?.data?.id;
let n = 0;
for (const t of await hepsi()) {
  const ac = !KAPALI.has(ulke(t));
  if (t.attributes.available === ac) continue;
  if (await asc("PATCH", `territoryAvailabilities/${t.id}`, res("territoryAvailabilities", { available: ac }, null, t.id), { soft: true })) n++; else process.exitCode = 1;
}
const son = await hepsi();
console.log(`✓ ${n} ülke değişti. Açık: ${son.filter((t) => t.attributes.available).length}; kapalı: ${son.filter((t) => !t.attributes.available).map(ulke).join(", ")}`);
const durum = {}; for (const t of son) for (const s of t.attributes.contentStatuses ?? []) durum[s] = (durum[s] ?? 0) + 1;
console.log("Durumlar:", JSON.stringify(durum));
