import { test } from "node:test";
import assert from "node:assert/strict";
import { previousSameTypeRun } from "../src/recommendations.ts";

type R = { id: string; status: string; measurement_type: string };
const r = (id: string, type: string, status = "done"): R => ({ id, status, measurement_type: type });

test("İlerleme: önceki ölçüm aynı türden seçilir, mevcut ölçümle aynı olmaz", () => {
  // En yeni başta. Son canlı ölçüm R2; önceki canlı ölçüm R3 olmalı (R1 aramasız, araya girmez)
  const runs = [r("R1", "model_knowledge"), r("R2", "live_search"), r("R3", "live_search")];
  assert.equal(previousSameTypeRun(runs, "live_search")?.id, "R3");
});

test("İlerleme: son ölçüm canlı ise önceki aramasız ölçüm kıyaslamaya girmez", () => {
  const runs = [r("R1", "live_search"), r("R2", "model_knowledge"), r("R3", "live_search")];
  assert.equal(previousSameTypeRun(runs, "live_search")?.id, "R3");
});

test("İlerleme: yalnız bir ölçüm varsa önceki yok; tamamlanmamış ölçümler sayılmaz", () => {
  assert.equal(previousSameTypeRun([r("R1", "live_search")], "live_search"), undefined);
  const runs = [r("R1", "live_search"), r("R2", "live_search", "running"), r("R3", "live_search", "failed")];
  assert.equal(previousSameTypeRun(runs, "live_search"), undefined);
});

test("İlerleme: kısa haftalık ölçüm tam ölçümle kıyaslanmaz; motor seti farklıysa atlanır (1 Aralık)", () => {
  const L = (id: string, light: boolean, engines: string[] | null = null) => ({ id, status: "done", measurement_type: "live_search", light, engines });
  assert.equal(previousSameTypeRun([L("F2", false), L("W1", true), L("F1", false)], "live_search")?.id, "F1");
  assert.equal(previousSameTypeRun([L("W2", true), L("F1", false), L("W1", true)], "live_search")?.id, "W1");
  assert.equal(previousSameTypeRun([L("A", false, ["openai", "gemini", "claude"]), L("B", false, ["openai"]), L("C", false, ["gemini", "openai", "claude"])], "live_search")?.id, "C");
  assert.equal(previousSameTypeRun([L("A", false, ["openai"]), L("B", false, null)], "live_search")?.id, "B");
});
