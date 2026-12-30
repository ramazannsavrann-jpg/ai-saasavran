import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { AGENTS, BOTS, cidrsFrom, detectBot, detectRequestBot, inCidr, jwkThumbprint, parseSignatureInput, signatureAgents, verifyAgentSignature, verifyBotIp, cleanPath } from "../../functions/api/_bot-lib.js";
import { onRequestPost } from "../../functions/api/ai-bot.js";
import { onRequest } from "../../functions/_middleware.js";

test("Bot tanıma: kullanıcı aracısından doğru bot; ChatGPT-User GPTBot sanılmaz; normal tarayıcı bot değil", () => {
  const ua = (s: string) => detectBot(`Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ${s}; +https://x)`)?.name ?? null;
  assert.equal(ua("OAI-SearchBot/1.0"), "OAI-SearchBot");
  assert.equal(ua("ChatGPT-User/1.0"), "ChatGPT-User");
  assert.equal(ua("GPTBot/1.3"), "GPTBot");
  assert.equal(ua("Claude-User/1.0"), "Claude-User");
  assert.equal(ua("ClaudeBot/1.0"), "ClaudeBot");
  assert.equal(ua("Perplexity-User/1.0"), "Perplexity-User");
  assert.equal(detectBot("Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36"), null);
  assert.equal(detectBot(""), null);
  assert.ok(BOTS.every((b) => ["search", "user", "training"].includes(b.kind)));
});

test("IP doğrulama: CIDR eşleşmesi, liste biçiminden bağımsız okuma, liste alınamazsa doğrulanmamış", async () => {
  assert.equal(inCidr("20.171.206.5", "20.171.206.0/24"), true);
  assert.equal(inCidr("20.171.207.5", "20.171.206.0/24"), false);
  assert.equal(inCidr("2001:db8::1", "20.171.206.0/24"), false);
  assert.deepEqual(cidrsFrom({ prefixes: [{ ipv4Prefix: "20.171.206.0/24" }, { ipv6Prefix: "2a03::/32" }] }), ["20.171.206.0/24"]);
  const bot = detectBot("OAI-SearchBot/1.0");
  const ok = async () => new Response(JSON.stringify({ prefixes: [{ ipv4Prefix: "20.171.206.0/24" }] }));
  assert.equal(await verifyBotIp(bot, "20.171.206.9", ok as never), true);
  assert.equal(await verifyBotIp(bot, "1.2.3.4", ok as never), false);
  assert.equal(await verifyBotIp(bot, "20.171.206.9", (async () => new Response("", { status: 500 })) as never), false);
  assert.equal(await verifyBotIp(detectBot("ClaudeBot/1.0"), "20.171.206.9", ok as never), false, "listesi olmayan bot doğrulanmış sayılmaz");
  assert.equal(cleanPath("/a?b=1"), "/a");
});

const env = { SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "svc" };
const KEY = "552ec134-8c6a-4ffe-a923-2697cd66bf65";
function withFetch(fn: (url: string, init?: RequestInit) => Response) {
  const orig = globalThis.fetch; const calls: { url: string; body: string }[] = [];
  globalThis.fetch = (async (u: string, i?: RequestInit) => { calls.push({ url: String(u), body: String(i?.body ?? "") }); return fn(String(u), i); }) as never;
  return { calls, restore: () => { globalThis.fetch = orig; } };
}

test("/api/ai-bot: bot adı sunucuda belirlenir, IP saklanmaz; bot olmayan istek sayılmaz", async () => {
  const f = withFetch((u) => (u.includes("openai.com") ? new Response(JSON.stringify({ prefixes: [{ ipv4Prefix: "20.171.206.0/24" }] })) : new Response("true")));
  try {
    const req = (b: unknown) => new Request("https://aisaasavran.com/api/ai-bot", { method: "POST", body: JSON.stringify(b) });
    assert.equal((await onRequestPost({ request: req({ k: KEY, ua: "Mozilla/5.0; OAI-SearchBot/1.0", ip: "20.171.206.9", path: "/fiyat?x=1", status: 200 }), env } as never)).status, 204);
    const rpc = f.calls.find((c) => c.url.includes("record_ai_bot"))!;
    assert.deepEqual(JSON.parse(rpc.body), { p_key: KEY, p_bot: "OAI-SearchBot", p_path: "/fiyat", p_status: 200, p_verified: true });
    assert.ok(!rpc.body.includes("20.171.206.9"), "IP veritabanına gitmez");
    const n = f.calls.length;
    await onRequestPost({ request: req({ k: KEY, ua: "Mozilla/5.0 Chrome", ip: "1.1.1.1", path: "/" }), env } as never);
    assert.equal(f.calls.length, n, "insan ziyareti bildirilmez");
    assert.equal((await onRequestPost({ request: req({ k: "kötü", ua: "GPTBot" }), env } as never)).status, 400);
  } finally { f.restore(); }
});

test("Ara katman: bot isteği cevabı bekletmeden sayılır, insan isteği ve /api/ yolları sayılmaz, hata durumu iletilir", async () => {
  const f = withFetch(() => new Response("true"));
  try {
    const run = async (url: string, ua: string, status = 200) => {
      const waits: Promise<unknown>[] = [];
      const res = await onRequest({ request: new Request(url, { headers: { "user-agent": ua, "cf-connecting-ip": "9.9.9.9" } }), env, next: async () => new Response("ok", { status }), waitUntil: (p: Promise<unknown>) => waits.push(p) } as never);
      await Promise.all(waits);
      return res;
    };
    assert.equal((await run("https://aisaasavran.com/tr/", "ClaudeBot/1.0")).status, 200);
    assert.deepEqual(JSON.parse(f.calls.at(-1)!.body), { p_key: KEY, p_bot: "ClaudeBot", p_path: "/tr/", p_status: 200, p_verified: false });
    await run("https://aisaasavran.com/yok", "GPTBot/1.3", 404);
    assert.equal(JSON.parse(f.calls.at(-1)!.body).p_status, 404);
    const n = f.calls.filter((c) => c.url.includes("record_ai_bot")).length;
    await run("https://aisaasavran.com/", "Mozilla/5.0 Chrome");
    await run("https://aisaasavran.com/api/example", "GPTBot/1.3");
    assert.equal(f.calls.filter((c) => c.url.includes("record_ai_bot")).length, n);
  } finally { f.restore(); }
});

test("WordPress eklentisi: bot isteğinde doğru bildirim, insan isteğinde yok (PHP varsa)", (t) => {
  try { execFileSync("php", ["-v"]); } catch { t.skip("php yok"); return; }
  const stub = `<?php
define('ABSPATH', '/'); $H = array(); $SENT = array();
function add_action($h, $f) { global $H; $H[$h][] = $f; }
function get_option($k, $d = '') { return '${KEY}'; }
function is_admin() { return false; }
function wp_json_encode($v) { return json_encode($v); }
function wp_remote_post($u, $a) { global $SENT; $SENT[] = array($u, $a); }
function esc_url($s) { return $s; } function esc_attr($s) { return $s; }
function register_setting() {} function add_options_page() {}
$_SERVER['HTTP_USER_AGENT'] = getenv('UA'); $_SERVER['REQUEST_URI'] = '/hizmetler?utm=1'; $_SERVER['REMOTE_ADDR'] = '20.171.206.9';
if (getenv('SA')) { $_SERVER['HTTP_SIGNATURE_AGENT'] = getenv('SA'); $_SERVER['HTTP_SIGNATURE_INPUT'] = 'sig1=("@authority")'; $_SERVER['HTTP_SIGNATURE'] = 'sig1=:AA==:'; $_SERVER['HTTP_HOST'] = 'magaza.example'; $_SERVER['HTTPS'] = 'on'; $_SERVER['REQUEST_METHOD'] = 'GET'; }
require '${process.cwd()}/integrations/wordpress/ai-saasavran-bot-sayaci/ai-saasavran-bot-sayaci.php';
foreach ($H['shutdown'] as $f) $f();
ob_start(); foreach ($H['wp_head'] as $f) $f(); $head = ob_get_clean();
echo json_encode(array('sent' => $SENT, 'head' => $head));`;
  const run = (ua: string, sa = "") => JSON.parse(execFileSync("php", ["-r", stub.replace(/^<\?php/, "")], { env: { ...process.env, UA: ua, SA: sa } }).toString());
  const bot = run("Mozilla/5.0; OAI-SearchBot/1.0");
  assert.equal(bot.sent.length, 1);
  assert.equal(bot.sent[0][0], "https://aisaasavran.com/api/ai-bot");
  assert.equal(bot.sent[0][1].blocking, false);
  assert.deepEqual(JSON.parse(bot.sent[0][1].body), { k: KEY, ua: "Mozilla/5.0; OAI-SearchBot/1.0", ip: "20.171.206.9", path: "/hizmetler", status: 200 });
  assert.match(bot.head, /t\.js" data-site="552ec134/);
  assert.equal(run("Mozilla/5.0 Chrome/130").sent.length, 0);
  const ag = run("Mozilla/5.0 Chrome/130", '"https://chatgpt.com"');
  assert.equal(ag.sent.length, 1, "imzalı ajan bildirilir");
  assert.deepEqual(JSON.parse(ag.sent[0][1].body).sig, { agent: '"https://chatgpt.com"', input: 'sig1=("@authority")', signature: "sig1=:AA==:", method: "GET", url: "https://magaza.example/hizmetler?utm=1" });
});

test("Bot özeti: tür, doğrulanan, hata, eksik arama botu; liste functions ile aynı", async () => {
  const { botSummary, BOT_META, workerCode } = await import("../src/traffic.ts");
  assert.deepEqual(Object.keys(BOT_META).sort(), [...BOTS, ...AGENTS].map((b) => b.name).sort());
  for (const b of [...BOTS, ...AGENTS]) assert.equal(BOT_META[b.name].kind, b.kind, b.name);
  const s = botSummary([
    { day: "2026-11-13", bot: "OAI-SearchBot", path: "/", hits: 10, verified: 9, errors: 0 },
    { day: "2026-11-10", bot: "GPTBot", path: "/blog/", hits: 4, verified: 0, errors: 2 },
    { day: "2026-09-01", bot: "ClaudeBot", path: "/", hits: 99, verified: 0, errors: 0 },
  ], "2026-11-13");
  assert.equal(s.total, 14); assert.equal(s.errors, 2);
  assert.deepEqual(s.bots.map((b) => [b.bot, b.kind, b.verified]), [["OAI-SearchBot", "search", 9], ["GPTBot", "training", 0]]);
  assert.deepEqual(s.missingSearch, ["Claude-SearchBot", "PerplexityBot"]);
  assert.deepEqual(botSummary([], "2026-11-13").missingSearch, [], "veri yoksa uyarı da yok");
  // Arayüzde gösterilen Cloudflare kodu ile depodaki şablonun bot listesi aynı
  const { readFileSync } = await import("node:fs");
  const tpl = readFileSync("integrations/cloudflare/worker.js", "utf8").match(/BOT_RE = (\/.*\/i);/)![1];
  assert.ok(workerCode("K").includes(`BOT_RE = ${tpl};`));
});

// ---------------- Alışveriş ajanı (Web Bot Auth, RFC 9421) ----------------
const enc = (u8: Uint8Array) => Buffer.from(u8).toString("base64");
async function agentKey() {
  const kp = (await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  return { kp, jwk, kid: await jwkThumbprint(jwk) };
}
/** OpenAI'nin yazdığı biçim: Signature-Agent: "https://chatgpt.com" (dict = true → yeni biçim sig1="..."). */
async function signed(k: Awaited<ReturnType<typeof agentKey>>, o: { url?: string; created?: number; expires?: number; dict?: boolean; origin?: string } = {}) {
  const url = o.url ?? "https://magaza.example/urun/1?renk=mavi";
  const created = o.created ?? 1_800_000_000, expires = o.expires ?? created + 60;
  const agent = o.dict ? `sig1="${o.origin ?? "https://chatgpt.com"}"` : `"${o.origin ?? "https://chatgpt.com"}"`;
  const saComp = o.dict ? `"signature-agent";key="sig1"` : `"signature-agent"`;
  const params = `("@authority" "@method" "@path" ${saComp});created=${created};expires=${expires};keyid="${k.kid}";alg="ed25519";nonce="abc";tag="web-bot-auth"`;
  const base = [`"@authority": ${new URL(url).host}`, `"@method": GET`, `"@path": ${new URL(url).pathname}`, `${saComp}: "${o.origin ?? "https://chatgpt.com"}"`, `"@signature-params": ${params}`].join("\n");
  const sig = new Uint8Array(await crypto.subtle.sign("Ed25519", k.kp.privateKey, new TextEncoder().encode(base)));
  return { method: "GET", url, headers: { "signature-agent": agent, "signature-input": `sig1=${params}`, signature: `sig1=:${enc(sig)}:` } };
}
const dirFetch = (...jwks: JsonWebKey[]) => (async (u: string) => (String(u).includes("http-message-signatures-directory") ? new Response(JSON.stringify({ keys: jwks })) : new Response("true"))) as never;
const NOW = 1_800_000_010;

test("Ajan tanıma: imza başlığından ChatGPT-Agent; adını söyleyen bot önce; başka adres ajan değil", () => {
  const chrome = "Mozilla/5.0 (X11; Linux x86_64) Chrome/130 Safari/537.36";
  assert.equal(detectRequestBot(chrome, '"https://chatgpt.com"')?.name, "ChatGPT-Agent");
  assert.equal(detectRequestBot(chrome, 'sig1="https://chatgpt.com/", sig2="https://x.test"')?.name, "ChatGPT-Agent");
  assert.equal(detectRequestBot("ChatGPT-User/1.0", '"https://chatgpt.com"')?.name, "ChatGPT-User");
  assert.equal(detectRequestBot(chrome, '"https://muse.ai"')?.name, "Meta-Muse");
  assert.equal(detectRequestBot(chrome, '"https://www.meta.com"'), null, "Muse'un Kasım öncesi eski adresi sayılmaz");
  assert.equal(detectRequestBot(chrome, '"https://bot.example"'), null);
  assert.equal(detectRequestBot(chrome, null), null);
  assert.deepEqual(signatureAgents('sig1="https://a.test", sig2="https://b.test"').map((a) => [a.key, a.value]), [["sig1", "https://a.test"], ["sig2", "https://b.test"]]);
  const p = parseSignatureInput('sig1=("@authority" "signature-agent";key="sig1");created=1;expires=2;keyid="k";tag="web-bot-auth"')[0];
  assert.deepEqual(p.components, [{ name: "@authority", params: "" }, { name: "signature-agent", params: ';key="sig1"' }]);
  assert.deepEqual([p.params.created, p.params.keyid, p.params.tag], [1, "k", "web-bot-auth"]);
});

test("Ajan imzası: doğru anahtar → doğrulandı; süresi geçmiş, yanlış anahtar, değiştirilmiş yol, başka ajan → doğrulanmadı", async () => {
  const k = await agentKey(), other = await agentKey();
  const A = AGENTS[0];
  assert.equal(await verifyAgentSignature(A, await signed(k), dirFetch(k.jwk), NOW), true, "eski biçim");
  assert.equal(await verifyAgentSignature(A, await signed(k, { dict: true }), dirFetch(other.jwk, k.jwk), NOW), true, "yeni sözlük biçimi, ikinci anahtar");
  assert.equal(await verifyAgentSignature(A, await signed(k), dirFetch(k.jwk), 1_800_000_061), false, "süresi geçmiş");
  assert.equal(await verifyAgentSignature(A, await signed(k), dirFetch(other.jwk), NOW), false, "anahtar listede yok");
  const moved = await signed(k); moved.url = "https://magaza.example/baska";
  assert.equal(await verifyAgentSignature(A, moved, dirFetch(k.jwk), NOW), false, "imzalanan yol değişti");
  const host = await signed(k); host.url = "https://kotu.example/urun/1";
  assert.equal(await verifyAgentSignature(A, host, dirFetch(k.jwk), NOW), false, "başka siteye tekrar gönderilen imza");
  assert.equal(await verifyAgentSignature(A, await signed(k, { origin: "https://bot.example" }), dirFetch(k.jwk), NOW), false, "imza başka ajanın");
  const Muse = AGENTS.find((a) => a.name === "Meta-Muse")!;
  assert.equal(await verifyAgentSignature(Muse, await signed(k, { origin: "https://muse.ai", dict: true }), dirFetch(k.jwk), NOW), true, "Muse imzası");
  assert.equal(await verifyAgentSignature(Muse, await signed(k), dirFetch(k.jwk), NOW), false, "ChatGPT imzası Muse sayılmaz");
  assert.equal(await verifyAgentSignature(A, await signed(k), (async () => new Response("", { status: 500 })) as never, NOW), false, "anahtar listesi alınamadı");
  const noTag = await signed(k); noTag.headers["signature-input"] = noTag.headers["signature-input"].replace('tag="web-bot-auth"', 'tag="x"');
  assert.equal(await verifyAgentSignature(A, noTag, dirFetch(k.jwk), NOW), false, "etiket yanlış");
  assert.equal(await verifyAgentSignature(A, { method: "GET", url: "https://a.test/", headers: { "signature-agent": '"https://chatgpt.com"' } }, dirFetch(k.jwk), NOW), false, "imzasız taklit");
});

test("/api/ai-bot ve ara katman: imzalı ajan ziyareti ChatGPT-Agent olarak, doğrulanmışsa verified ile sayılır", async () => {
  const k = await agentKey();
  const s = await signed(k, { created: Math.floor(Date.now() / 1000) - 5 });
  const f = withFetch(dirFetch(k.jwk) as never);
  try {
    const req = (b: unknown) => new Request("https://aisaasavran.com/api/ai-bot", { method: "POST", body: JSON.stringify(b) });
    await onRequestPost({ request: req({ k: KEY, ua: "Mozilla/5.0 Chrome/130", ip: "1.2.3.4", path: "/urun/1", status: 200,
      sig: { agent: s.headers["signature-agent"], input: s.headers["signature-input"], signature: s.headers.signature, method: "GET", url: s.url } }), env } as never);
    assert.deepEqual(JSON.parse(f.calls.find((c) => c.url.includes("record_ai_bot"))!.body), { p_key: KEY, p_bot: "ChatGPT-Agent", p_path: "/urun/1", p_status: 200, p_verified: true });
    await onRequestPost({ request: req({ k: KEY, ua: "Mozilla/5.0 Chrome/130", path: "/", sig: { agent: '"https://chatgpt.com"' } }), env } as never);
    assert.equal(JSON.parse(f.calls.filter((c) => c.url.includes("record_ai_bot")).at(-1)!.body).p_verified, false, "imzasız taklit sayılır ama doğrulanmaz");
    // Kendi sitemiz: ara katman başlıkları doğrudan okur
    const own = await signed(k, { url: "https://aisaasavran.com/tr/fiyat/", created: Math.floor(Date.now() / 1000) - 5 });
    const waits: Promise<unknown>[] = [];
    await onRequest({ request: new Request(own.url, { headers: { "user-agent": "Mozilla/5.0 Chrome/130", ...own.headers } }), env, next: async () => new Response("ok"), waitUntil: (p: Promise<unknown>) => waits.push(p) } as never);
    await Promise.all(waits);
    assert.deepEqual(JSON.parse(f.calls.filter((c) => c.url.includes("record_ai_bot")).at(-1)!.body), { p_key: KEY, p_bot: "ChatGPT-Agent", p_path: "/tr/fiyat/", p_status: 200, p_verified: true });
  } finally { f.restore(); }
});

test("Cloudflare kodu: imza başlığı varsa ajan bilgisi gönderilir", async () => {
  const { workerCode } = await import("../src/traffic.ts");
  for (const code of [workerCode("K"), (await import("node:fs")).readFileSync("integrations/cloudflare/worker.js", "utf8")]) {
    assert.match(code, /signature-agent/); assert.match(code, /signature-input/); assert.match(code, /sig \}\)|sig\s*\}\)/);
  }
});
