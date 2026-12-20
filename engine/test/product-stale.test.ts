import { test } from "node:test";
import assert from "node:assert/strict";
import { currentWrongClaims, isStaleProductCheck } from "../src/product.ts";
import { buildRecommendations } from "../src/recommendations.ts";

// 20 Aralık: kendi "Gümüş paketi"miz 11 Kasım'da "Plus 20 $" bilgileriyle kontrol edilmişti; bilgiler sonra 130 $ oldu.
const product = { id: "p1", name: "Gümüş paketi", facts_updated_at: "2026-11-22T10:00:00Z" };
const oldCheck = {
  product_id: "p1", created_at: "2026-11-11T17:04:30Z", recognized: false,
  claims: [{ claim: "“Savran AI Plus” adıyla bir paket görünmüyor.", status: "wrong", fact: "AI SaaSavran Plus paketi aylık 20 ABD dolarıdır." }],
};

test("bilgiler değiştikten sonra eski kontrol eskidir", () => {
  assert.equal(isStaleProductCheck(oldCheck, product), true);
  assert.equal(isStaleProductCheck({ created_at: "2026-12-20T10:00:00Z" }, product), false);
  assert.equal(isStaleProductCheck(oldCheck, { facts_updated_at: null }), false, "zaman yoksa eski sayılmaz");
});

test("eski kontrolün yanlış iddiası rehbere girmez", () => {
  assert.deepEqual(currentWrongClaims([oldCheck], [product]), []);
});

test("başka ürünü anlatan cevabın iddiası ürünün yanlış bilgisi sayılmaz", () => {
  const c = { ...oldCheck, created_at: "2026-12-20T10:00:00Z" };
  assert.deepEqual(currentWrongClaims([c], [product]), []);
});

test("güncel ve tanınan son kontrolün yanlışları sayılır; yalnız son kontrol", () => {
  const p = { id: "p2", name: "Model 1", facts_updated_at: "2026-11-01T00:00:00Z" };
  const older = { product_id: "p2", created_at: "2026-11-05T00:00:00Z", recognized: true, claims: [{ claim: "pil 4000 mAh", status: "wrong", fact: "5000 mAh" }] };
  const newer = { product_id: "p2", created_at: "2026-11-10T00:00:00Z", recognized: true, claims: [{ claim: "ağırlık 200 g", status: "wrong", fact: "180 g" }, { claim: "ekran 6,1 inç", status: "correct", fact: "6,1 inç" }] };
  assert.deepEqual(currentWrongClaims([newer, older], [p]), [{ product: "Model 1", claim: "ağırlık 200 g", fact: "180 g" }]);
});

test("rehber metni ürün adını ve iddiayı ayrı okutur", () => {
  const recs = buildRecommendations({
    brandName: "X", website: "x.com", city: null, sector: null, aliases: [], activePrompts: 10, completedRuns: 2, autoWeekly: true,
    measurementType: "live_search", prompts: [], audit: null, lang: "tr",
    wrongClaims: [{ product: "Gümüş paketi", claim: "aylık 60 $", fact: "aylık 130 $" }],
  } as any);
  const w = recs.find((r) => r.id === "wrong_claims")!;
  assert.equal(w.why, 'Gümüş paketi hakkında yapay zekâ şunu söylüyor: "aylık 60 $". Doğrusu: aylık 130 $');
});
