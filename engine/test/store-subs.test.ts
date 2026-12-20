// Çift ücret kilidi (20 Aralık): uygulama ve sitedeki satış düğmeleri hangi mağaza aboneliğinde kapanır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeStoreSubs, storeIn, storeName, type StoreSubRow } from "../../web/src/lib/store-subs.ts";

const NOW = Date.parse("2026-12-20T12:00:00Z");
const row = (over: Partial<StoreSubRow>): StoreSubRow => ({
  purchase_token: "t", platform: "google_play", product_id: "gumus", state: "SUBSCRIPTION_STATE_ACTIVE", active: true,
  auto_renewing: true, expiry_at: "2027-01-10T00:00:00Z", updated_at: "2026-12-19T00:00:00Z", ...over,
});

test("yenilenecek App Store aboneliği: satış kapalı, mağaza App Store", () => {
  const s = summarizeStoreSubs([row({ platform: "app_store" })], NOW);
  assert.deepEqual([s.renewing, s.hold, s.on], [true, null, "app_store"]);
});

test("askıdaki (ödeme alınamayan) abonelik de satışı kapatır ve mağazasını söyler", () => {
  const s = summarizeStoreSubs([row({ platform: "app_store", active: false, state: "SUBSCRIPTION_STATE_ON_HOLD", expiry_at: "2026-12-01T00:00:00Z" })], NOW);
  assert.deepEqual([s.renewing, s.hold, s.on], [false, "hold", "app_store"]);
});

test("iptal edilmiş (yenilenmeyecek) ya da 90 günden eski askı satışı kapatmaz", () => {
  assert.equal(summarizeStoreSubs([row({ auto_renewing: false })], NOW).renewing, false);
  const old = summarizeStoreSubs([row({ active: false, state: "SUBSCRIPTION_STATE_ON_HOLD", expiry_at: "2026-08-01T00:00:00Z" })], NOW);
  assert.deepEqual([old.hold, old.on], [null, null]);
});

test("mağaza adları ve Türkçe ek", () => {
  assert.deepEqual([storeName("app_store"), storeName("google_play"), storeIn("app_store"), storeIn("google_play")],
    ["App Store", "Google Play", "App Store'da", "Google Play'de"]);
});
