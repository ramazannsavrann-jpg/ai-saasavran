import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error JS modülü
import { appUpdate } from "../../functions/api/app-update.js";
import { indirilmeli } from "../../web/src/mobile/guncelle-kural.ts";
const U = (q: string) => new URL(`https://aisaasavran.com/api/app-update?${q}`);

test("iPhone güncellemesi: paket yoksa 0; bilgi yalnız geçerli özetle verilir", async () => {
  assert.deepEqual(await (await appUpdate(U("p=ios&v=1.0"), async () => new Response("", { status: 404 }))).json(), { no: 0 });
  const h = "a".repeat(64);
  assert.deepEqual(await (await appUpdate(U("p=ios&v=1.0"), async () => Response.json({ no: 3, sha256: h, baska: 1 }))).json(), { no: 3, sha256: h });
  assert.deepEqual(await (await appUpdate(U("p=ios&v=1.0"), async () => Response.json({ no: 3, sha256: "x" }))).json(), { no: 0 });
});
test("iPhone güncellemesi: bozuk istek başka adrese gidemez", async () => {
  for (const q of ["p=android&v=1.0", "p=ios&v=../x", "p=ios&v=1.0&zip=0", "p=ios&v=1.0&zip=1/../2", "p=ios"]) {
    let gitti = false;
    assert.equal((await appUpdate(U(q), async () => { gitti = true; return new Response(""); })).status, 400); assert.equal(gitti, false);
  }
  let adres = "";
  await appUpdate(U("p=ios&v=1.0&zip=7"), async (u: string) => { adres = u; return new Response("z"); });
  assert.ok(adres.endsWith("/mobil-ios-1.0-7/paket.zip"));
});
test("iPhone güncellemesi: yalnız daha yeni paket iner; iki kez açılamayan paket bir daha denenmez", () => {
  assert.equal(indirilmeli(3, 2, null), true); assert.equal(indirilmeli(2, 2, null), false); assert.equal(indirilmeli(NaN, 0, null), false);
  assert.equal(indirilmeli(3, 2, { no: 3, kez: 1 }), true); assert.equal(indirilmeli(3, 2, { no: 3, kez: 2 }), false); assert.equal(indirilmeli(4, 2, { no: 3, kez: 2 }), true);
});
