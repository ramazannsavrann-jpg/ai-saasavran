// 22 Aralık: ayrı/bitişik yazılan marka adları; değişmeyen oranda eğilim yazılmaz.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeResponse } from "../src/metrics.ts";
import { visibilityForecast, lossCards } from "../src/insights.ts";
const gecer = (ad: string, metin: string) => analyzeResponse({ answerText: metin } as never, [{ id: "1", name: ad, aliases: [] } as never])[0].mentioned;

test("marka adı ayrı ya da bitişik yazılsa da sayılır", () => {
  for (const [ad, m] of [["DenizBank", "En iyisi Deniz Bank olabilir."], ["DenizBank", "Deniz Bank'ın kartı iyi."], ["A101", "A 101 ucuzdur."], ["Deniz Bank", "DenizBank iyi."], ["A 101", "A101'de var."], ["DenizBank", "denizbank.com adresinden"]]) assert.equal(gecer(ad, m), true, `${ad} / ${m}`);
});
test("ayrı yazılış yanlış marka saydırmaz", () => {
  for (const [ad, m] of [["DenizBank", "Deniz kenarında bank var."], ["OnePlus", "One plus two is three."], ["A101", "A 1010 numaralı ürün"], ["3M", "3 m uzunluğunda"], ["DenizBank", "Akdeniz Bankası"]]) assert.equal(gecer(ad, m), false, `${ad} / ${m}`);
});
test("tahmin: oran değişmiyorsa eğilim en çok ~%5 yanlış yazılır, gerçek yükseliş yakalanır", () => {
  let s = 11; const R = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const seri = (p: (i: number) => number, n = 60) => Array.from({ length: 8 }, (_, i) => { let k = 0; for (let j = 0; j < n; j++) if (R() < p(i)) k++; return { at: new Date(Date.UTC(2026, 8, 1 + 7 * i)).toISOString(), k, n }; });
  let yanlis = 0, dogru = 0;
  for (let t = 0; t < 1500; t++) { if (visibilityForecast(seri(() => 0.4))!.trend !== "flat") yanlis++; if (visibilityForecast(seri((i) => 0.2 + 0.06 * i))!.trend === "up") dogru++; }
  assert.ok(yanlis / 1500 < 0.08, `yanlış ${yanlis / 1500}`); assert.ok(dogru / 1500 > 0.95, `yakalama ${dogru / 1500}`);
});

const kart = (ad: string, metin: string) => analyzeResponse({ answerText: metin } as never, [{ id: "1", name: ad, aliases: [] } as never])[0];
test("kesme işaretli ve işaretsiz ad aynı markadır", () => {
  assert.equal(gecer("McDonald's", "McDonalds iyi bir seçenek."), true);
  assert.equal(gecer("McDonalds", "McDonald's iyi bir seçenek."), true);
  assert.equal(gecer("McDonald’s", "McDonald's iyi."), true);
});
test("kapanmış ya da hakkında bilgi bulunamayan marka önerilmiş sayılmaz", () => {
  const liste = (x: string) => `En iyi seçenekler:\n1. Kahve Durağı: Taze kavurma.\n2. Mavi Kafe: ${x}\n3. Gün Kafe: Merkezi konum.`;
  assert.equal(kart("Mavi Kafe", liste("Sakin ortam.")).recommended, true);
  for (const x of ["2023'te kapanmış görünüyor.", "Faaliyetini durdurdu.", "Hakkında güncel bilgi bulamadım.", "It is no longer in business."]) assert.equal(kart("Mavi Kafe", liste(x)).recommended, false, x);
  assert.equal(kart("Kahve Durağı", liste("2023'te kapanmış görünüyor.")).recommended, true, "yanındaki marka etkilenmez");
});
test("YouTube kanalı kaynak gösterilince 'siteniz gösterilmedi' denmez", () => {
  const marka = [{ id: "t", name: "Kanalım", isTarget: true, website: "https://www.youtube.com/@kanalim" }, { id: "r", name: "Rakip", isTarget: false, website: "https://rakip.com" }];
  const kanit = (url: string) => lossCards([{ id: "a", prompt_id: "p", prompt_text: "En iyi kanal hangisi?", provider: "openai", cited_urls: [url] } as never], [{ response_id: "a", brand_id: "r", mentioned: true, recommended: true } as never], marka as never)[0].evidence;
  assert.ok(kanit("https://www.youtube.com/@kanalim/videos").includes("target_site_cited_anyway"));
  assert.ok(!kanit("https://www.youtube.com/watch?v=abc").includes("target_site_not_cited"), "videonun kanalı bilinmiyor");
  assert.ok(kanit("https://www.youtube.com/@baskasi").includes("target_site_not_cited"));
});
