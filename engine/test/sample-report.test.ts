// Sitedeki örnek rapor (14 Aralık): gerçek ölçümden hesaplanır; "10'da X" kuralı ve Türkçe ekler doğru olmalı.
import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-ignore: düz JavaScript (statik site)
import { ofTen, trIn, sampleData, sampleReportBody } from "../../web/site/sample-report.mjs";

const eng = (provider: string, answers: number, brands: [string, number, number][], type = "live_search") => ({
  provider, measurement_type: type, answers, at: "2026-11-13T10:00:00Z",
  brands: brands.map(([name, recommended, mentioned]) => ({ name, recommended, mentioned, first: 0 })),
});
const q = (question: string, engines: unknown[]) => ({ slug: question, question, lang: "tr", country: null, at: "2026-11-13T10:00:00Z", answers: 4, engines });

test("10'da X: 0 ve 10 yalnız gerçekten hiç/her seferinde", () => {
  assert.equal(ofTen(0, 32), 0);
  assert.equal(ofTen(1, 32), 1);
  assert.equal(ofTen(31, 32), 9);
  assert.equal(ofTen(32, 32), 10);
  assert.equal(ofTen(16, 32), 5);
});

test("Türkçe bulunma eki sayının okunuşuna uyar", () => {
  assert.deepEqual([1, 2, 3, 6, 9, 10, 16, 26, 30, 40, 42, 100].map(trIn),
    ["1'inde", "2'sinde", "3'ünde", "6'sında", "9'unda", "10'unda", "16'sında", "26'sında", "30'unda", "40'ında", "42'sinde", "100'ünde"]);
});

test("örnek rapor yalnız canlı aramalı cevaplardan; Gemini (aramasız) sayılmaz", () => {
  const items = ["Hangi telefonu almalıyım?", "Öğrenci için telefon?", "Oyun için telefon?", "Kamerası iyi telefon?", "Pil ömrü uzun telefon?"].map((t, i) =>
    q(t, [eng("openai", 2, [["Xiaomi", i === 2 ? 0 : 1, i === 2 ? 1 : 1], ["Apple", 2, 2]]), eng("gemini", 2, [["Xiaomi", 2, 2]], "model_knowledge")]));
  const d = sampleData(items);
  assert.ok(d);
  assert.equal(d.n, 10);
  assert.equal(d.k, 4);
  assert.equal(d.engines.length, 1);
  assert.equal(d.questions[2].state, "mid");
  assert.equal(d.lost.top.name, "Apple");
});

test("yetersiz veride sayfa üretilmez", () => {
  assert.equal(sampleData([q("Hangi telefon?", [eng("openai", 2, [["Xiaomi", 1, 1]])])]), null);
});

test("sayfa gerçek veri etiketini ve müşterimiz değil notunu taşır", () => {
  const html = sampleReportBody("tr", (s: string) => s);
  if (!html) return; // veri dosyası yoksa (yeni kurulum) sayfa yok
  assert.match(html, /Gerçek veri/);
  assert.match(html, /müşterimiz değil/);
  assert.match(html, /10'da <span>\d+<\/span>/);
});
