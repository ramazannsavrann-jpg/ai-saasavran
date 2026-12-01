// 1 Aralık 2026 TruthGuard denetimi: gerçek kayıtlarda görülen yanlış alarmlar ve tekrarlar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyVerification, buildTruthPrompt, buildVerifyPrompt, guessLang, newWrongClaims, parseTruth, sameIssue, truthSummary, verifyFlagged, type TruthClaim } from "../src/truth.ts";

const W = (claim: string, fact = "", status: TruthClaim["status"] = "wrong"): TruthClaim => ({ claim, status, fact, quote: claim, topic: "lineup" });

test("aynı hata farklı cümleyle tekrar 'yeni yanlış' sayılmaz (Philips HD9252)", () => {
  const a = W("HD9252, Philips Airfryer Essential Serisi'ne aittir.", "3000 Serisi Airfryer L (HD9252/90)");
  const b = W("HD9252/90, Philips Essential serisine aittir.", "3000 Serisi Airfryer L (HD9252/90)");
  const c = W("HD9252, Philips Essential Serisi modelidir.", "HD9252/90, 3000 Serisi Airfryer L modelidir.");
  assert.ok(sameIssue(a, b) && sameIssue(a, c));
  assert.equal(newWrongClaims([b, c], [a]).length, 0);
  // Farklı sorun yine yeni sayılır
  assert.equal(newWrongClaims([W("HD9257/80'in haznesi 4,2 litredir.", "5,6 litre")], [a]).length, 1);
});

test("İbranice/Tayca yazı dili tanınır; çevrilmiş iddia yerine alıntı kullanılır", () => {
  assert.equal(guessLang("iPhone 15 Pro ו־15 Pro Max מוצגים כהמלצות"), "he");
  const answer = "Bugün için iPhone 15 Pro ve 15 Pro Max güncel amiral gemisi olarak öneriliyor.";
  const out = parseTruth(JSON.stringify({ claims: [{ claim: "iPhone 15 Pro ו־15 Pro Max מוצגים כהמלצות", status: "outdated", topic: "lineup", fact: "", quote: "iPhone 15 Pro ve 15 Pro Max güncel amiral gemisi" }] }), answer)!;
  assert.equal(out[0].claim, "iPhone 15 Pro ve 15 Pro Max güncel amiral gemisi");
});

test("kart Türkçe, cevap İngilizce: cevabın dilindeki kart alıntısı atılmaz", () => {
  const card = "Ürün garantisi 2 yıldır. Şirket 2009'da Antalya'da kuruldu ve merkez ofisi Antalya'dadır.";
  const answer = "The company offers a 5 year warranty on all of its products and is based in the city.";
  const out = parseTruth(JSON.stringify({ claims: [{ claim: "The warranty is 5 years for the products", status: "wrong", topic: "support", fact: "The warranty is 2 years for the products", quote: "offers a 5 year warranty" }] }), answer, card)!;
  assert.equal(out[0].fact, "The warranty is 2 years for the products");
});

test("istem: aynı sayı = doğru; cevabın kendisi 'önceki nesil' diyorsa eski bilgi değil", () => {
  const p = buildTruthPrompt({ brand: "Apple", factCard: "x".repeat(20), answer: "y" });
  assert.match(p, /same number/);
  assert.match(p, /previous generation, that statement is "correct"/);
});

test("ikinci kontrol: yalnız iki karar uyuşursa yanlış kalır", () => {
  const claims = [W("Ultra 4 offers up to 50 hours", "up to 50 hours"), W("Doğru şey", "", "correct"), W("iPhone 15 Pro önceki nesildir", "15 Pro önceki nesil", "outdated"), W("Gerçek hata 4,2 litre", "5,6 litre")];
  const out = applyVerification(claims, '{"verdicts": ["consistent", "consistent", "contradicts"]}')!;
  assert.deepEqual(out.map((c) => c.status), ["correct", "correct", "correct", "wrong"]);
  assert.equal(applyVerification(claims, '{"verdicts": ["unclear", "outdated", "contradicts"]}')![0].status, "unverifiable");
  assert.equal(applyVerification(claims, '{"verdicts": ["consistent"]}'), null); // sayı uyuşmazsa ilk karar korunur
  assert.match(buildVerifyPrompt({ brand: "B", factCard: "kart", answer: "önce Ultra 4 offers up to 50 hours sonra", items: [claims[0]] }), /CONTEXT: <<<önce Ultra 4 offers up to 50 hours sonra>>>/);
});

test("verifyFlagged: işaretli iddia yoksa çağrı yapılmaz; hata olursa fırlatır (işçi ilk kararı tutar)", async () => {
  let calls = 0;
  const fetchFn = (async () => { calls++; return new Response(JSON.stringify({ output: [{ type: "message", content: [{ type: "output_text", text: '{"verdicts":["consistent"]}' }] }], usage: { input_tokens: 100, output_tokens: 5 } })); }) as typeof fetch;
  const price = { inputPerM: 1, outputPerM: 1, perCall: 0 } as any;
  const none = await verifyFlagged({ apiKey: "k", model: "m", price, brand: "B", factCard: "kart", answer: "a", claims: [W("x", "", "correct")], fetchFn });
  assert.equal(calls, 0); assert.equal(none.costUsd, 0);
  const one = await verifyFlagged({ apiKey: "k", model: "m", price, brand: "B", factCard: "kart", answer: "a x", claims: [W("x", "y")], fetchFn });
  assert.equal(calls, 1); assert.equal(one.claims[0].status, "correct");
});

test("özet: kart değiştikten önceki kontroller ve aynı soru+motorun eski kontrolleri sayılmaz", () => {
  const ck = (d: string, prompt: string, claims: TruthClaim[]) => ({ provider: "openai", created_at: `${d}T10:00:00Z`, failed: false, prompt_id: prompt, claims });
  const rows = [ck("2026-11-20", "p1", [W("Eski hata")]), ck("2026-11-27", "p1", [W("Düzeldi", "", "correct")]), ck("2026-11-27", "p2", [W("Başka hata 4,2 litre", "5,6")])];
  const s = truthSummary(rows);
  assert.equal(s.wrong, 1); assert.equal(s.correct, 1); assert.equal(s.checks, 2);
  assert.equal(truthSummary(rows, { cardUpdatedAt: "2026-11-28T00:00:00Z" }).checks, 0);
  // prompt_id yoksa (eski veri) eski davranış: hepsi sayılır
  assert.equal(truthSummary(rows.map(({ prompt_id, ...r }) => r)).checks, 3);
});

import { appendToFactCard } from "../src/truth.ts";
test("'Bu doğru mu?': onay karta satır olarak eklenir; tekrar eklenmez; sınır aşılırsa null", () => {
  const card = "Her gün 10:00-22:00 açığız.";
  const a = appendToFactCard(card, { claim: "Paket servis var.", correct: true }, "tr")!;
  assert.equal(a, "Her gün 10:00-22:00 açığız.\n- Paket servis var.");
  assert.equal(appendToFactCard(a, { claim: "Paket servis var", correct: true }, "tr"), a);
  assert.equal(appendToFactCard(card, { claim: "2015'te kuruldu", correct: false, fix: "2009'da kuruldu" }, "tr"), `${card}\n- Doğrusu: 2009'da kuruldu. (Yanlış: "2015'te kuruldu")`);
  assert.equal(appendToFactCard(card, { claim: "x y z", correct: false, fix: "" }, "tr"), null);
  assert.equal(appendToFactCard("a".repeat(4995), { claim: "Uzun bir iddia", correct: true }, "tr"), null);
});

test("özet: kart değişince eski kontroller 'stale' sayılır; doğrulanamayanlar tekrarsız ve sayılı", () => {
  const U = (claim: string): TruthClaim => ({ claim, status: "unverifiable", fact: "", quote: claim, topic: "other" });
  const rows = [
    { provider: "openai", created_at: "2026-11-27T10:00:00Z", failed: false, prompt_id: "p1", claims: [U("Paket servis var."), U("Hafta sonu açık")] },
    { provider: "gemini", created_at: "2026-11-27T11:00:00Z", failed: false, prompt_id: "p1", claims: [U("Paket servis vardır")] },
  ];
  const s = truthSummary(rows);
  assert.equal(s.unverifiedClaims.length, 2); assert.equal(s.unverifiedClaims[0].count, 2);
  assert.equal(truthSummary(rows, { cardUpdatedAt: "2026-11-28T00:00:00Z" }).stale, 2);
});
