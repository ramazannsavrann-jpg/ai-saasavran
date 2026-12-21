import { test } from "node:test";
import assert from "node:assert/strict";
import { questionInterval, questionStats, t975, wilson } from "../src/metrics.ts";
import { actionImpact, engineComparison, visStats, winRates } from "../src/insights.ts";

// Sabit tohumlu üreteç: test her çalıştırmada aynı sonucu verir
function rng(seed: number) {
  let s = seed;
  const u = () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const norm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const gamma = (a: number): number => {
    if (a < 1) return gamma(a + 1) * Math.pow(1 - u(), 1 / a);
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { const x = norm(), v = (1 + c * x) ** 3; if (v > 0 && Math.log(1 - u()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; }
  };
  /** Sorunun kendi önerilme olasılığı: ortalama p, soru içi benzerlik icc */
  const beta = (p: number, icc: number) => { const m = 1 / icc - 1, a = gamma(p * m), b = gamma((1 - p) * m); return a / (a + b) || 0; };
  return { u, beta };
}
function coverage(questions: number, perQuestion: number, p: number, icc: number, rounds = 4000) {
  const { u, beta } = rng(20261221);
  let mine = 0, plain = 0;
  for (let r = 0; r < rounds; r++) {
    let k = 0; const rows = [];
    for (let q = 0; q < questions; q++) {
      const pq = beta(p, icc); let c = 0;
      for (let j = 0; j < perQuestion; j++) if (u() < pq) c++;
      k += c; rows.push({ q: String(q), k: c, n: perQuestion });
    }
    const n = questions * perQuestion;
    const a = questionInterval(k, n, questionStats(rows)), b = wilson(k, n);
    if (a.low <= p && p <= a.high) mine++;
    if (b.low <= p && p <= b.high) plain++;
  }
  return { mine: mine / rounds, plain: plain / rounds };
}

test("Kapsama simülasyonu: 25 soru × 6 cevap, gerçek oran %40 → %93–97; düz Wilson %85'in altında", () => {
  for (const icc of [0.44, 0.55]) { // canlı ölçümlerimizde ölçülen soru içi benzerlik (bütün motorlar 0,44; motor içinde 0,55)
    const c = coverage(25, 6, 0.4, icc);
    assert.ok(c.mine >= 0.93 && c.mine <= 0.97, `ICC ${icc}: ${c.mine}`);
    assert.ok(c.plain < 0.85, `düz Wilson ICC ${icc}: ${c.plain}`);
  }
});
test("Kapsama: benzerlik daha düşükse aralık temkinli kalır (%93–98)", () => {
  for (const icc of [0.2, 0.3]) { const c = coverage(25, 6, 0.4, icc).mine; assert.ok(c >= 0.93 && c <= 0.98, `ICC ${icc}: ${c}`); }
});
test("Kapsama: az soruda ve seyrek sonuçlarda da çökmez (en az %91)", () => {
  for (const [g, m, p] of [[5, 6, 0.4], [8, 2, 0.2], [8, 6, 0.4], [10, 3, 0.1], [15, 6, 0.1], [30, 6, 0.1], [30, 6, 0.05]] as const)
    for (const icc of [0.2, 0.44, 0.7]) { const c = coverage(g, m, p, icc, 2000).mine; assert.ok(c >= 0.91, `${g} soru × ${m}, p=${p}, ICC ${icc}: ${c}`); }
});
test("Sınırlar: %0, %100, tek soru, boş veri; aralık 0–1 içinde ve oranı kapsar", () => {
  for (const g of [1, 2, 3, 8, 25, 60]) for (const m of [1, 2, 6]) {
    for (const k of [0, 1, Math.floor((g * m) / 2), g * m]) {
      const rows = Array.from({ length: g }, (_, i) => ({ q: String(i), k: Math.max(0, Math.min(m, k - i * m)), n: m }));
      const r = questionInterval(k, g * m, questionStats(rows));
      assert.ok(r.low >= 0 && r.high <= 1 && r.low <= k / (g * m) + 1e-9 && r.high >= k / (g * m) - 1e-9, `${g}×${m} k=${k} ${JSON.stringify(r)}`);
      if (k === 0) assert.ok(r.high > 0); if (k === g * m) assert.ok(r.low < 1);
    }
  }
  assert.deepEqual(questionInterval(0, 0, 0), { low: 0, high: 1 });
  assert.deepEqual(questionInterval(3, 5), wilson(3, 5), "soru bilgisi yoksa düz Wilson");
  assert.ok(Math.abs(t975(24) - 2.0639) < 0.001 && Math.abs(t975(12) - 2.1788) < 0.001);
});
test("Etki kararı: aynı sayılar az soruya yığılmışsa 'artış' denmez, çok soruya yayılmışsa denir", () => {
  const pts = (q: number) => [{ at: "2026-12-01", k: 12, n: 48, q }, { at: "2026-12-15", k: 30, n: 48, q }];
  assert.equal(actionImpact(pts(8), "2026-12-08").verdict, "unclear");
  assert.equal(actionImpact(pts(48), "2026-12-08").verdict, "up");
});
test("Motorlar aynı soruyu cevaplıyorsa soru tek küme sayılır; motor ve bütün ölçüm toplamları ayrı kullanılır", () => {
  const sums = (n: number, g: number, nn: number, kk: number, kn: number) => ({ n, g, nn, men: [kk, kn] as [number, number], rec: [kk, kn] as [number, number], cite: [0, 0] as [number, number] });
  const cl = { e: sums(4, 2, 8, 4, 4), r: sums(8, 2, 32, 16, 16) };
  const row = (provider: string) => ({ provider, brand_id: "b", brand_name: "B", is_target: true, n: 4, mentioned: 2, recommended: 2, prompts: 2, cl });
  assert.deepEqual(visStats([row("openai")], "rec"), { g: 2, nn: 8, kk: 4, kn: 4 });
  assert.deepEqual(visStats([row("openai"), row("claude")], "rec"), { g: 2, nn: 32, kk: 16, kn: 16 });
  assert.equal(visStats([{ n: 4, prompts: 2 }, { n: 4, prompts: 2 }], "rec"), 2, "eski veride soru sayısı motorlar arasında toplanmaz");
  assert.equal(visStats([{ n: 4 }], "rec"), undefined);
  assert.ok(engineComparison([row("openai"), row("claude")])[0].byEngine.openai.high > wilson(2, 4).high);
  const ans = ["a", "b", "c", "d"].map((id, i) => ({ id, provider: "openai", prompt_id: i < 2 ? "p1" : "p2" }));
  const w = winRates(ans, [{ response_id: "a", brand_id: "b", recommended: true, rank: 1 }], [{ id: "b", name: "B", isTarget: true }]).brands[0];
  assert.ok(w.high >= wilson(1, 4).high);
});
