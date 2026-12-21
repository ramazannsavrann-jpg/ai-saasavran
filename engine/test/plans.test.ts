import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const { plans } = JSON.parse(read("web/src/lib/plans.json")) as { plans: { id: string; store: string | null; price: number; answers: number; engines: number; weeklyQuestions: number }[] };

test("paketler: haftalık soru örneği yanıt hakkına sığar (4,35 hafta/ay)", () => {
  for (const p of plans) assert.ok(p.weeklyQuestions * p.engines * 4.35 <= p.answers * 1.0, `${p.id}: ${p.weeklyQuestions} × ${p.engines} × 4,35 > ${p.answers}`);
});

test("paketler: ödeme sunucuları aynı paketleri tanır", () => {
  const paddle = read("functions/api/paddle/_lib.js"), google = read("functions/api/store/_google.js");
  for (const p of plans) {
    assert.ok(paddle.match(/PLAN_IDS = \[([^\]]*)\]/)![1].includes(`"${p.id}"`), p.id);
    if (p.store) assert.ok(google.includes(`"${p.store}"`), p.store);
  }
});
