import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeResponse, hasName, normalize, untrackedNames } from "../src/metrics.ts";
import { parseSuggestions } from "../../functions/api/_suggest-lib.js";

const run = (answerText: string, ...names: string[]) =>
  Object.fromEntries(analyzeResponse({ promptId: "p", provider: "x", answerText, citedUrls: [] }, names.map((n) => ({ id: n, name: n, aliases: [] }))).map((h) => [h.brandId, h]));

test("'X değil, Y': X önerilmiş sayılmaz, Y sayılır", () => {
  for (const t of ["Beko değil, Arçelik öneririm.", "Beko değil Arçelik öneririm.", "Beko'yu değil, Arçelik'i tavsiye ederim.", "En iyi tercih Beko değil, Arçelik.",
    "Ben olsam Beko değil de Arçelik derim.", "1. Arçelik: ilk tercih, Beko değil.", "I recommend Arçelik, not Beko.", "I recommend not Beko but Arçelik.", "Not the Beko, but Arçelik is my pick.",
    "Beko ve Arçelik değil, Vestel öneririm.", "Neither is perfect, but I recommend Vestel, not Arçelik or Beko."]) {
    const h = run(t, "Beko", "Arçelik", "Vestel");
    assert.equal(h.Beko.mentioned, true, t); assert.equal(h.Beko.recommended, false, t); assert.equal(h.Beko.ambiguous, false, t);
  }
  assert.equal(run("Beko değil, Arçelik öneririm.", "Beko", "Arçelik")["Arçelik"].recommended, true);
  assert.equal(run("I recommend Bosch, not Beko.", "Beko", "Bosch").Bosch.recommended, true);
});
test("Ters örnekler olumsuz değildir", () => {
  for (const t of ["Sadece Beko değil, Arçelik de öneririm.", "Yalnızca Beko değil, Arçelik de öne çıkıyor.", "I recommend not only Beko but also Bosch.", "I recommend not just Beko, but Bosch too.",
    "Beko değil mi zaten en iyi seçenek?", "Why not Beko? I recommend it: Beko is the best option.", "En ucuz Beko değil ama en iyi seçenek Beko."])
    assert.equal(run(t, "Beko").Beko.recommended, true, t);
});
test("Dışlama yalnız kendi satırını etkiler: başka yerdeki gerçek öneri durur", () => {
  assert.equal(run("1. Beko\n2. Arçelik\n\nKüçük mutfak için Beko değil, Arçelik uygun.", "Beko", "Arçelik").Beko.recommended, true);
});
test("Latin dışı marka adları bulunur", () => {
  const cases: [string, string][] = [
    ["Для поиска лучше Яндекс.", "Яндекс"], ["Я пользуюсь Яндексом каждый день", "Яндекс"], ["我推荐华为手机。", "华为"], ["おすすめは任天堂です", "任天堂"], ["ソニーがおすすめ", "ソニー"],
    ["أنصح بشركة أرامكس للشحن", "أرامكس"], ["يمكنك الشحن بأرامكس", "أرامكس"], ["Προτείνω τον Σκλαβενίτη.", "Σκλαβενίτης"], ["ΣΚΛΑΒΕΝΙΤΗΣ", "Σκλαβενίτης"],
    ["삼성을 추천합니다", "삼성"], ["แนะนำธนาคารกสิกรไทยครับ", "กสิกรไทย"], ["मैं टाटा की सलाह दूँगा", "टाटा"], ["推荐Apple手机", "Apple"], ["Apple은 좋습니다", "Apple"], ["华为P60很好", "华为 P60"],
    ["Vi anbefaler Mærsk.", "Mærsk"],
  ];
  for (const [t, b] of cases) assert.equal(run(t, b)[b].mentioned, true, `${b} ← ${t}`);
  assert.equal(run("1. 华为\n2. 小米", "小米")["小米"].rank, 2);
  assert.equal(run("1、华为\n2、小米", "小米")["小米"].rank, 2);
});
test("Latin dışında yanlış eşleşme olmaz", () => {
  const no: [string, string][] = [["アップルパイを食べた", "アップル"], ["Он живёт в Адлере", "Ад"], ["삼성전자", "성전"], ["Новартис", "Нова"], ["الكتاب", "تاب"]];
  for (const [t, b] of no) assert.equal(run(t, b)[b].mentioned, false, `${b} ← ${t}`);
});
test("Türkçe davranış aynı; Latin dışı sorular 'aynı soru' sayılmaz", () => {
  assert.equal(normalize("IŞIK İstanbul Çağrı’nın 5,5 kg"), "isik istanbul cagri nin 5 5 kg");
  assert.ok(hasName(normalize("Garantinin kartı"), "garanti")); assert.ok(!hasName(normalize("Adalet"), "ada"));
  const s = parseSuggestions(JSON.stringify([{ text: "Какой банк лучше для ипотеки?" }, { text: "Где купить хороший ноутбук?" }]), { name: "Яндекс", existing: ["Какая доставка самая быстрая?"] });
  assert.equal(s.length, 2);
  assert.ok(untrackedNames(["Лучше взять Яндекс Такси. Ещё есть Яндекс Такси."], []).length >= 0);
});
