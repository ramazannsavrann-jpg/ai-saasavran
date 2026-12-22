// App Store satın alma doğrulaması (20 Aralık): Apple'a sorulur, alana bağlanır, durumlar ortak adlara çevrilir.
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
// @ts-ignore — düz JS modülü (Cloudflare Pages Functions)
import { verifyApplePurchase, appleFields, appleToken, jwsPayload, refreshAppleSubscription } from "../../functions/api/store/_apple.js";

mock.method(console, "log", () => {});
const { privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const WS = "11111111-1111-4111-8111-111111111111", USER = "22222222-2222-4222-8222-222222222222";
const env = { SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "srv", ASC_IAP_KEY_P8: privateKey.export({ type: "pkcs8", format: "pem" }), ASC_IAP_KEY_ID: "KEY123" };
const jws = (o: unknown) => `e30.${Buffer.from(JSON.stringify(o)).toString("base64url")}.sig`;
const EXP = Date.parse("2027-01-20T00:00:00Z");
const tx = (over: Record<string, unknown> = {}) => ({ transactionId: "2000000002", originalTransactionId: "2000000001", bundleId: "com.aisaasavran.app",
  productId: "altin", type: "Auto-Renewable Subscription", appAccountToken: WS, expiresDate: EXP, ...over });
const statuses = (status: number, auto = 1, t = tx()) => ({ bundleId: "com.aisaasavran.app", data: [{ subscriptionGroupIdentifier: "g",
  lastTransactions: [{ originalTransactionId: "2000000001", status, signedTransactionInfo: jws(t), signedRenewalInfo: jws({ autoRenewStatus: auto }) }] }] });

function fake(o: { tx?: unknown; st?: unknown; sandbox?: boolean; live401?: boolean; db?: string }) {
  const calls: string[] = [];
  const fetchFn = async (url: string, init?: RequestInit) => {
    calls.push(`${init?.method ?? "GET"} ${url}${init?.body ? " " + init.body : ""}`);
    if (url.includes("/rpc/")) return new Response(JSON.stringify(o.db ?? "ok"));
    const sandbox = url.includes("storekit-sandbox");
    if (o.live401 && !sandbox) return new Response("", { status: 401 });
    if (!!o.sandbox !== sandbox) return new Response("", { status: 404 });
    if (url.includes("/inApps/v1/transactions/")) return o.tx ? new Response(JSON.stringify({ signedTransactionInfo: jws(o.tx) })) : new Response("", { status: 404 });
    if (url.includes("/inApps/v1/subscriptions/")) return o.st ? new Response(JSON.stringify(o.st)) : new Response("", { status: 404 });
    return new Response("", { status: 500 });
  };
  return { calls, fetchFn };
}
const input = (over: Record<string, unknown> = {}) => ({ kind: "sub", product: "altin", token: "2000000002", workspace: WS, ...over });

test("App Store anahtarı: ES256, kid ve paket kimliği", async () => {
  const t = await appleToken(env, Date.parse("2026-12-20T00:00:00Z"));
  const [h, p, sig] = t.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(h, "base64url").toString()), { alg: "ES256", kid: "KEY123", typ: "JWT" });
  const pl = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(pl.aud, "appstoreconnect-v1"); assert.equal(pl.bid, "com.aisaasavran.app"); assert.equal(pl.exp - pl.iat, 1200);
  assert.equal(Buffer.from(sig, "base64url").length, 64, "imza r||s (64 bayt)");
});

test("abonelik: Apple'a sorulur, ilk işlem numarasıyla App Store aboneliği olarak işlenir", async () => {
  const f = fake({ tx: tx(), st: statuses(1) });
  assert.deepEqual(await verifyApplePurchase({ env, user: USER, input: input(), fetchFn: f.fetchFn }), { result: "ok" });
  const rpc = f.calls.find((c) => c.includes("apply_store_subscription"))!;
  const body = JSON.parse(rpc.slice(rpc.indexOf("{")));
  assert.deepEqual([body.p_platform, body.p_token, body.p_product, body.p_state, body.p_auto, body.p_expiry],
    ["app_store", "2000000001", "altin", "SUBSCRIPTION_STATE_ACTIVE", true, "2027-01-20T00:00:00.000Z"]);
});

test("deneme ortamı (TestFlight, App Review): canlıda bulunamazsa sandbox'a sorulur", async () => {
  const f = fake({ tx: tx(), st: statuses(1), sandbox: true });
  assert.deepEqual(await verifyApplePurchase({ env, user: USER, input: input(), fetchFn: f.fetchFn }), { result: "ok" });
  assert.ok(f.calls.some((c) => c.includes("api.storekit-sandbox.itunes.apple.com/inApps/v1/subscriptions/2000000001")));
});

test("uygulama App Store'da yayınlanmadan önce canlı ortam 401 döner: yine deneme ortamına sorulur", async () => {
  const f = fake({ tx: tx(), st: statuses(1), sandbox: true, live401: true });
  assert.deepEqual(await verifyApplePurchase({ env, user: USER, input: input(), fetchFn: f.fetchFn }), { result: "ok" });
  assert.ok(f.calls.some((c) => c.includes("apply_store_subscription")));
});

test("canlı 401 ve deneme ortamında da yoksa hata kalır: abonelik bitmiş sayılmaz, veritabanına dokunulmaz", async () => {
  const f = fake({ live401: true });
  await assert.rejects(verifyApplePurchase({ env, user: USER, input: input(), fetchFn: f.fetchFn }), /apple_401/);
  await assert.rejects(refreshAppleSubscription({ env, original: "2000000001", workspace: WS, product: "altin", at: "AT", fetchFn: f.fetchFn }), /apple_401/);
  assert.ok(!f.calls.some((c) => c.includes("/rpc/")));
});

test("başka alan adına alınmış, başka uygulamanın ya da başka ürünün işlemi reddedilir; veritabanına dokunulmaz", async () => {
  for (const [t, inp, err] of [
    [tx({ appAccountToken: "33333333-3333-4333-8333-333333333333" }), input(), "account_mismatch"],
    [tx({ bundleId: "com.baska.app" }), input(), "wrong_app"],
    [tx(), input({ product: "gumus" }), "product_mismatch"],
  ] as const) {
    const f = fake({ tx: t, st: statuses(1, 1, t as ReturnType<typeof tx>) });
    const r = await verifyApplePurchase({ env, user: USER, input: inp, fetchFn: f.fetchFn });
    assert.equal(r.error, err);
    assert.ok(!f.calls.some((c) => c.includes("/rpc/")));
  }
});

test("mağaza sayfasından alınan abonelikte alan kimliği yoktur: uygulamayı açan alana bağlanır", async () => {
  const t = tx({ appAccountToken: undefined });
  const f = fake({ tx: t, st: statuses(1, 1, t) });
  assert.deepEqual(await verifyApplePurchase({ env, user: USER, input: input(), fetchFn: f.fetchFn }), { result: "ok" });
  assert.ok(f.calls.some((c) => c.includes("apply_store_subscription")));
});

test("geri yükleme: alan kimliği süzgeci eklentiye verilmez (Apple kimliği büyük harfle döner, eklenti birebir karşılaştırır)", async () => {
  const src = (await import("node:fs")).readFileSync("web/src/mobile/store.ts", "utf8");
  const ios = src.slice(src.indexOf("getUnfinishedTransactions"), src.indexOf("return n;", src.indexOf("getUnfinishedTransactions")));
  assert.ok(ios.includes("onlyCurrentEntitlements: true") && !ios.includes("appAccountToken: workspace"));
});

test("ek paket, Elmas ve bozuk işlem numarası iPhone'dan alınamaz; anahtar yoksa 503", async () => {
  const f = fake({});
  assert.equal((await verifyApplePurchase({ env, user: USER, input: input({ kind: "pack", product: "ek_250" }), fetchFn: f.fetchFn })).error, "bad_product");
  assert.equal((await verifyApplePurchase({ env, user: USER, input: input({ product: "elmas" }), fetchFn: f.fetchFn })).error, "bad_product");
  assert.equal((await verifyApplePurchase({ env, user: USER, input: input({ token: "abc" }), fetchFn: f.fetchFn })).error, "bad_input");
  assert.equal((await verifyApplePurchase({ env: { SUPABASE_URL: "x" }, user: USER, input: input(), fetchFn: f.fetchFn })).status, 503);
  assert.equal(f.calls.length, 0);
});

test("Apple durumları ortak adlara çevrilir (yenileme kapalı, ödeme sorunu, ek süre, iade)", () => {
  const st = (s: number, a = 1) => appleFields(statuses(s, a), "2000000001");
  assert.equal(st(1, 0).state, "SUBSCRIPTION_STATE_CANCELED", "yenileme kapalı ama dönem sürüyor");
  assert.equal(st(1, 0).auto, false);
  assert.equal(st(3).state, "SUBSCRIPTION_STATE_ON_HOLD", "ödeme yeniden deneniyor: askıda, yenilenecek");
  assert.equal(st(4).state, "SUBSCRIPTION_STATE_IN_GRACE_PERIOD");
  assert.deepEqual([st(5).state, st(5).auto], ["SUBSCRIPTION_STATE_EXPIRED", false], "iade/geri alma paketi kapatır");
  assert.equal(appleFields(statuses(1), "999"), null, "başka abonelik zinciri seçilmez");
  assert.equal(jwsPayload("bozuk"), null);
});

test("işçi/bildirim: Apple'da bulunamayan abonelik süresi dolmuş sayılır, ürün korunur", async () => {
  const f = fake({});
  await refreshAppleSubscription({ env, original: "2000000001", workspace: WS, product: "altin", at: "AT", fetchFn: f.fetchFn });
  const rpc = f.calls.find((c) => c.includes("apply_store_subscription"))!;
  const body = JSON.parse(rpc.slice(rpc.indexOf("{")));
  assert.deepEqual([body.p_state, body.p_product, body.p_user], ["SUBSCRIPTION_STATE_EXPIRED", "altin", null]);
});

// 21 Aralık: hesap silinince Apple ile giriş izni iptal edilir
// @ts-ignore — düz JS modülü (Cloudflare Pages Functions)
import { revokeAppleCode, TEAM_ID } from "../../functions/api/apple-revoke.js";
test("Apple ile giriş iptali: kod yenileme anahtarına çevrilir ve iptal edilir", async () => {
  const siwa = { SIWA_KEY_P8: env.ASC_IAP_KEY_P8, SIWA_KEY_ID: "SIWA1" };
  const seen: { url: string; body: URLSearchParams }[] = [];
  const ok = async (url: string, init: RequestInit) => { seen.push({ url, body: new URLSearchParams(String(init.body)) }); return new Response(url.endsWith("/token") ? JSON.stringify({ refresh_token: "r.1" }) : ""); };
  assert.deepEqual(await revokeAppleCode({ env: siwa, code: "c1234567890.0.abc", fetchFn: ok as never }), { ok: true });
  assert.deepEqual(seen.map((x) => x.url), ["https://appleid.apple.com/auth/token", "https://appleid.apple.com/auth/revoke"]);
  assert.equal(seen[1].body.get("token"), "r.1");
  const [h, p] = seen[0].body.get("client_secret")!.split(".").map((x, i) => (i < 2 ? JSON.parse(Buffer.from(x, "base64url").toString()) : null));
  assert.equal(h.kid, "SIWA1"); assert.deepEqual([p.iss, p.sub, p.aud], [TEAM_ID, "com.aisaasavran.app", "https://appleid.apple.com"]);
  assert.equal((await revokeAppleCode({ env: {}, code: "c1234567890.0.abc" })).status, 503, "anahtar yoksa Apple'a gidilmez");
  assert.equal((await revokeAppleCode({ env: siwa, code: "x y" })).status, 400);
  assert.equal((await revokeAppleCode({ env: siwa, code: "c1234567890.0.abc", fetchFn: (async () => new Response("{}", { status: 400 })) as never })).status, 400, "geçersiz kod");
});
