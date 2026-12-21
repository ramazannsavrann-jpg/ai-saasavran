import { test } from "node:test";
import assert from "node:assert/strict";
import { allRows, allRowsIn, ID_CHUNK } from "../src/paging.ts";

/** PostgREST gibi davranan sahte sunucu: istenen aralığı verir ama tek seferde en çok "cap" satır */
const server = (n: number, cap = 1000, withCount = true) => {
  const calls: [number, number][] = [];
  const page = async (from: number, to: number) => { calls.push([from, to]); return { data: Array.from({ length: n }, (_, i) => i).slice(from, Math.min(to + 1, from + cap)), count: withCount ? n : null, error: null }; };
  return { calls, page };
};
test("1.260 satırlık ölçüm eksiksiz okunur; küçük sonuçta tek istek", async () => {
  const big = server(1260);
  assert.deepEqual(await allRows(big.page), Array.from({ length: 1260 }, (_, i) => i)); assert.equal(big.calls.length, 2);
  const small = server(528); assert.equal((await allRows(small.page)).length, 528); assert.equal(small.calls.length, 1);
  assert.equal((await allRows(server(0).page)).length, 0);
});
test("Sunucu sınırı 1.000'den küçükse ya da toplam bilinmiyorsa da satır kaybolmaz", async () => {
  assert.equal((await allRows(server(1260, 500).page)).length, 1260);
  assert.equal((await allRows(server(2000, 1000, false).page)).length, 2000);
});
test("Kimlik listesi parçalanır, sıra korunur, boş listede istek yok; hata yutulmaz", async () => {
  const ids = Array.from({ length: 180 }, (_, i) => `r${i}`); const seen: number[] = [];
  const rows = await allRowsIn(ids, async (c, from, to) => { seen.push(c.length); const all = c.flatMap((id) => [0, 1, 2, 3, 4, 5, 6].map((b) => `${id}:${b}`)); return { data: all.slice(from, to + 1), count: all.length, error: null }; });
  assert.equal(rows.length, 1260); assert.equal(new Set(rows).size, 1260); assert.equal(rows[0], "r0:0"); assert.ok(seen.every((x) => x <= ID_CHUNK));
  assert.deepEqual(await allRowsIn([], async () => { throw new Error("çağrılmamalı"); }), []);
  await assert.rejects(allRows(async () => ({ data: null, error: { message: "izin yok" } })), /izin yok/);
});
