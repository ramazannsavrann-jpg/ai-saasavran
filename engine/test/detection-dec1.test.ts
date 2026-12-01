// 1 Aralık 2026 denetimi: "önerildi" kurallarında bulunan hatalar. Ücretsiz kontrol yalnız bu kurallarla çalışır.
// Gerçek veri kontrolü: 400 cevapta 1.031 LLM etiketli anılma; değişen 13 kararın 10'u LLM etiketiyle aynı yönde.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeResponse, listRank } from "../src/metrics.ts";

const B = [{ id: "a", name: "Akbank", aliases: [] }, { id: "e", name: "Enpara", aliases: [] }];
const run = (text: string, question?: string) => {
  const hits = analyzeResponse({ promptId: "p", provider: "x", answerText: text, citedUrls: [] }, B, { question });
  return Object.fromEntries(hits.map((h) => [h.brandId, h.recommended ? "rec" : h.ambiguous ? "amb" : h.mentioned ? "no" : "none"]));
};

test("liste maddesinde markadan sonra gelen olumsuz hüküm markaya aittir", () => {
  assert.deepEqual(run("1. Enpara – best option.\n2. Akbank – I don't recommend it due to fees."), { a: "no", e: "rec" });
  assert.deepEqual(run("1. Enpara\n2. Akbank – pek tavsiye edilmez, masrafları yüksek."), { a: "no", e: "rec" });
});

test("başka cümledeki olumsuzluk markaya sızmaz", () => {
  assert.equal(run("Enpara iyi bir seçenek. Akbank şubesi kapandı ama dijitali iyi.").e, "amb");
});

test("Kaynaklar listesindeki marka önerildi sayılmaz", () => {
  assert.deepEqual(run("Enpara öne çıkıyor, tavsiye ederim.\n\nKaynaklar:\n- akbank.com\n- Akbank basın bülteni"), { a: "no", e: "rec" });
  assert.deepEqual(run("I recommend Enpara.\n\nSources:\n1. Akbank annual report\n2. enpara.com"), { a: "no", e: "rec" });
});

test("'kaçınmak için' başlığı olumsuz başlık değildir", () => {
  assert.deepEqual(run("### Masraflardan kaçınmak için öneriler\n- Enpara kullanın, masrafsız.\n- Akbank'ta paket seçin."), { a: "rec", e: "rec" });
  assert.deepEqual(run("Kaçınmanız gerekenler:\n- Akbank (yüksek masraf)\n\nÖnerilenler:\n- Enpara"), { a: "no", e: "rec" });
});

test("koruma özelliği anlatan sahte/şüpheli/fraud kelimeleri olumsuz değildir", () => {
  assert.deepEqual(run("1. **Akbank**: sahte sitelere karşı SMS uyarısı gönderir.\n2. **Enpara**: masrafsız."), { a: "rec", e: "rec" });
  assert.equal(run("1. Akbank: dolandırıcılık şüphesi var, dikkat.\n2. Enpara").a, "no");
});

test("tablo gövdesinin ilk hücresindeki marka liste maddesi gibi sayılır; başlık satırı sayılmaz", () => {
  const t = "| Araç | Neden |\n|---|---|\n| **Enpara** | Masrafsız |\n| Akbank | Önermiyorum, masraflı |";
  assert.deepEqual(run(t), { a: "no", e: "rec" });
  assert.equal(listRank(t, B[1]), 1);
  assert.deepEqual(run("| Özellik | Akbank | Enpara |\n|---|---|---|\n| Masraf | Var | Yok |"), { a: "amb", e: "amb" });
});

import { buildRecommendations } from "../src/recommendations.ts";
test("İlerleme: önceki ölçümle ortak soru yoksa 'aynı' denmez", () => {
  const p = (t: string, m: number) => ({ prompt_text: t, answers: 2, target_mentioned: m, target_recommended: 0, top_competitor: null });
  const base = { brandName: "X", website: "x.com", city: null, sector: null, aliases: ["x"], activePrompts: 12, completedRuns: 2, autoWeekly: true,
    measurementType: "live_search" as const, audit: null };
  const recs = buildRecommendations({ ...base, prompts: [p("yeni soru", 0)], previousPrompts: [p("eski soru", 0)] });
  assert.equal(recs.find((r) => r.id === "absent_prompts")?.progress, undefined);
  const recs2 = buildRecommendations({ ...base, prompts: [p("soru", 0)], previousPrompts: [p("soru", 0)] });
  assert.equal(recs2.find((r) => r.id === "absent_prompts")?.progress?.status, "same");
});
