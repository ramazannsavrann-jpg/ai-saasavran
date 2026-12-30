// Yapay zekâ botlarını kullanıcı aracısı (user agent) metninden tanır ve yayımlanmış IP listeleriyle doğrular.
// Kaynaklar: OpenAI (platform.openai.com/docs/bots), Perplexity, Anthropic ve Cloudflare bot listeleri.
// kind: "search" = yapay zekâ aramasında görünürlük, "user" = kullanıcının isteğiyle anlık getirme, "training" = eğitim verisi.
export const BOTS = [
  { name: "OAI-SearchBot", owner: "OpenAI", kind: "search", re: /OAI-SearchBot/i, ips: ["https://openai.com/searchbot.json"] },
  { name: "ChatGPT-User", owner: "OpenAI", kind: "user", re: /ChatGPT-User/i, ips: ["https://openai.com/chatgpt-user.json"] },
  { name: "GPTBot", owner: "OpenAI", kind: "training", re: /GPTBot/i, ips: ["https://openai.com/gptbot.json"] },
  { name: "Claude-SearchBot", owner: "Anthropic", kind: "search", re: /Claude-SearchBot/i },
  { name: "Claude-User", owner: "Anthropic", kind: "user", re: /Claude-User/i },
  { name: "ClaudeBot", owner: "Anthropic", kind: "training", re: /ClaudeBot|anthropic-ai/i },
  { name: "PerplexityBot", owner: "Perplexity", kind: "search", re: /PerplexityBot/i, ips: ["https://www.perplexity.com/perplexitybot.json"] },
  { name: "Perplexity-User", owner: "Perplexity", kind: "user", re: /Perplexity-User/i, ips: ["https://www.perplexity.com/perplexity-user.json"] },
  { name: "Google-CloudVertexBot", owner: "Google", kind: "user", re: /Google-CloudVertexBot/i },
  { name: "Applebot", owner: "Apple", kind: "search", re: /Applebot/i },
  { name: "Bingbot", owner: "Microsoft", kind: "search", re: /bingbot/i },
  { name: "DuckAssistBot", owner: "DuckDuckGo", kind: "search", re: /DuckAssistBot/i },
  { name: "MistralAI-User", owner: "Mistral", kind: "user", re: /MistralAI-User/i },
  { name: "meta-externalfetcher", owner: "Meta", kind: "user", re: /meta-externalfetcher/i },
  { name: "meta-externalagent", owner: "Meta", kind: "training", re: /meta-externalagent/i },
  { name: "Amazonbot", owner: "Amazon", kind: "training", re: /Amazonbot/i },
  { name: "Bytespider", owner: "ByteDance", kind: "training", re: /Bytespider/i },
  { name: "CCBot", owner: "Common Crawl", kind: "training", re: /CCBot/i },
];

// kind "agent" = alışveriş/görev ajanı: biri asistana iş verince (ürün karşılaştırma, sepet) siteyi kendi tarayıcısıyla gezer.
// Normal bir Chrome gibi görünür; kullanıcı aracısından değil, Web Bot Auth imzasından (RFC 9421) tanınır.
// Kaynak (30 Aralık 2026): developers.openai.com/commerce/agent-access — ChatGPT Agent / Dots, Signature-Agent "https://chatgpt.com",
// anahtar listesi chatgpt.com/.well-known/http-message-signatures-directory.
// Meta Muse (30 Aralık 2026): Meta'nın yazılı belgesi yok; Signature-Agent "https://muse.ai" bilgisi Arcjet ve DataDome'dan
// (9 Kasım'dan beri yalnız bu adres). Anahtar listesi Muse'un kendi alan adında yayımlı (iki Ed25519 anahtarı), doğrulama ona karşı.
// İmzasız Muse ziyaretleri normal Chrome gibi görünür ve sayılamaz.
export const AGENTS = [
  { name: "ChatGPT-Agent", owner: "OpenAI", kind: "agent", origin: "https://chatgpt.com", directory: "https://chatgpt.com/.well-known/http-message-signatures-directory" },
  { name: "Meta-Muse", owner: "Meta", kind: "agent", origin: "https://muse.ai", directory: "https://muse.ai/.well-known/http-message-signatures-directory" },
];

/** Kullanıcı aracısından bot; tanınmazsa null. Sıra önemli: "ChatGPT-User" GPTBot'tan, "Claude-User" ClaudeBot'tan önce. */
export function detectBot(ua) {
  const s = String(ua ?? "");
  if (!s) return null;
  return BOTS.find((b) => b.re.test(s)) ?? null;
}

/** Signature-Agent başlığındaki adresler: eski biçim `"https://x"` ve yeni sözlük biçimi `sig1="https://x", sig2=...`. */
export function signatureAgents(header) {
  const s = String(header ?? "").trim();
  if (!s) return [];
  const out = [];
  const one = /^"([^"]*)"$/.exec(s);
  if (one) return [{ key: null, value: one[1], raw: s }];
  for (const part of splitTop(s, ",")) {
    const m = /^([a-z*][a-z0-9_.*-]*)=("([^"]*)")/i.exec(part.trim());
    if (m) out.push({ key: m[1], value: m[3], raw: m[2] });
  }
  return out;
}

/** Önce kullanıcı aracısı (adını söyleyen botlar), sonra imzalı ajan başlığı. */
export function detectRequestBot(ua, signatureAgent) {
  const b = detectBot(ua);
  if (b) return b;
  const origins = signatureAgents(signatureAgent).map((a) => a.value.replace(/\/+$/, "").toLowerCase());
  return AGENTS.find((a) => origins.includes(a.origin)) ?? null;
}

// ---------------- Web Bot Auth (RFC 9421) imza doğrulaması ----------------
function splitTop(s, sep) {
  const out = []; let cur = "", q = false, d = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' && s[i - 1] !== "\\") q = !q;
    else if (!q && c === "(") d++;
    else if (!q && c === ")") d--;
    if (c === sep && !q && d === 0) { out.push(cur); cur = ""; } else cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
/** `label=("a" "b";key="x");created=1;keyid="k"` → { label, raw, components:[{name, params}], params } */
export function parseSignatureInput(header) {
  const out = [];
  for (const part of splitTop(String(header ?? ""), ",")) {
    const m = /^([a-z*][a-z0-9_.*-]*)=(\(([^)]*)\)(.*))$/i.exec(part);
    if (!m) continue;
    const components = [...m[3].matchAll(/"([^"]+)"((?:;[a-z0-9_.*-]+(?:=(?:"[^"]*"|[^;\s"]+))?)*)/gi)].map((c) => ({ name: c[1].toLowerCase(), params: c[2] }));
    const params = {};
    for (const p of m[4].split(";").slice(1)) {
      const [k, ...v] = p.split("="); const val = v.join("=");
      params[k.trim()] = /^".*"$/.test(val) ? val.slice(1, -1) : /^-?\d+$/.test(val) ? Number(val) : val;
    }
    out.push({ label: m[1], raw: m[2], components, params });
  }
  return out;
}
const b64urlToBytes = (s) => Uint8Array.from(atob(String(s).replace(/-/g, "+").replace(/_/g, "/") + "===".slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const bytesToB64url = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
/** RFC 7638 JWK parmak izi (Ed25519): web-bot-auth'ta keyid budur. */
export async function jwkThumbprint(jwk) {
  const canon = JSON.stringify({ crv: jwk.crv, kty: jwk.kty, x: jwk.x });
  return bytesToB64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canon))));
}
function componentValue(c, req) {
  const u = new URL(req.url);
  const params = c.params || "";
  if (c.name.startsWith("@")) {
    if (params) return null; // ;req vb. desteklenmez → doğrulanamadı
    switch (c.name) {
      case "@method": return String(req.method || "GET").toUpperCase();
      case "@authority": return u.host.toLowerCase();
      case "@scheme": return u.protocol.slice(0, -1).toLowerCase();
      case "@target-uri": return u.href;
      case "@path": return u.pathname || "/";
      case "@query": return u.search || "?";
      case "@request-target": return (u.pathname || "/") + u.search;
      default: return null;
    }
  }
  const raw = req.headers[c.name];
  if (raw === undefined || raw === null) return null;
  const v = String(raw).trim();
  if (!params) return v;
  const key = /^;key="([^"]*)"$/.exec(params);
  if (!key) return null; // ;sf, ;bs, ;req desteklenmez
  if (c.name !== "signature-agent") return null;
  return signatureAgents(v).find((a) => a.key === key[1])?.raw ?? null;
}
async function directoryKeys(url, fetchFn) {
  const r = await fetchFn(url, { cf: { cacheTtl: 21600, cacheEverything: true }, signal: AbortSignal.timeout(3000) });
  if (!r.ok) return [];
  const j = await r.json();
  return (Array.isArray(j?.keys) ? j.keys : []).filter((k) => k && k.kty === "OKP" && k.crv === "Ed25519" && typeof k.x === "string");
}
/**
 * İsteğin Web Bot Auth imzası ajanın yayımladığı anahtarla doğru mu? req: { method, url, headers: { küçük harfli ad: değer } }.
 * Süresi geçmiş, etiketi "web-bot-auth" olmayan, ajanın kendi başlığını kapsamayan veya desteklenmeyen bileşenli imza: false.
 */
export async function verifyAgentSignature(agent, req, fetchFn = fetch, nowSec = Math.floor(Date.now() / 1000)) {
  try {
    if (!agent?.directory || !req?.url) return false;
    const h = Object.fromEntries(Object.entries(req.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
    const sigs = new Map(splitTop(String(h["signature"] ?? ""), ",").map((p) => { const m = /^([a-z*][a-z0-9_.*-]*)=:([A-Za-z0-9+/=]+):$/i.exec(p); return m ? [m[1], m[2]] : null; }).filter(Boolean));
    const cands = parseSignatureInput(h["signature-input"]).filter((s) => s.params.tag === "web-bot-auth" && sigs.has(s.label));
    if (!cands.length) return false;
    let keys = null;
    for (const s of cands) {
      const { created, expires, keyid } = s.params;
      if (!Number.isInteger(expires) || expires < nowSec) continue;
      if (Number.isInteger(created) && created > nowSec + 60) continue;
      if (s.params.alg && s.params.alg !== "ed25519") continue;
      const names = s.components.map((c) => c.name);
      if (!names.includes("@authority") || !names.includes("signature-agent")) continue;
      // İmzalanan Signature-Agent gerçekten bu ajanı göstermeli
      const sa = s.components.find((c) => c.name === "signature-agent");
      const saVal = componentValue(sa, { ...req, headers: h });
      if (!saVal || saVal.replace(/^"|"$/g, "").replace(/\/+$/, "").toLowerCase() !== agent.origin) continue;
      const lines = [];
      let ok = true;
      for (const c of s.components) {
        const v = componentValue(c, { ...req, headers: h });
        if (v === null) { ok = false; break; }
        lines.push(`"${c.name}"${c.params}: ${v}`);
      }
      if (!ok) continue;
      lines.push(`"@signature-params": ${s.raw}`);
      keys ??= await directoryKeys(agent.directory, fetchFn);
      for (const k of keys) {
        if (keyid && keyid !== (await jwkThumbprint(k)) && keyid !== k.kid) continue;
        const key = await crypto.subtle.importKey("jwk", { kty: "OKP", crv: "Ed25519", x: k.x }, { name: "Ed25519" }, false, ["verify"]);
        if (await crypto.subtle.verify({ name: "Ed25519" }, key, b64urlToBytes(sigs.get(s.label)), new TextEncoder().encode(lines.join("\n")))) return true;
      }
    }
    return false;
  } catch { return false; }
}

/** Botu tek yerden doğrular: ajan → imza, diğerleri → yayımlanmış IP listesi. */
export async function verifyRequestBot(bot, { ip, method, url, headers } = {}, fetchFn = fetch) {
  if (bot?.kind === "agent") return verifyAgentSignature(bot, { method, url, headers }, fetchFn);
  return verifyBotIp(bot, ip, fetchFn);
}

function ipv4ToInt(ip) {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((x) => !Number.isInteger(x) || x < 0 || x > 255)) return null;
  return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3];
}
/** IPv4 CIDR eşleşmesi (IPv6 adresler için false; doğrulanamadı sayılır). */
export function inCidr(ip, cidr) {
  const [net, bitsS] = String(cidr).split("/");
  const bits = Number(bitsS), a = ipv4ToInt(String(ip)), n = ipv4ToInt(net);
  if (a === null || n === null || !(bits >= 0 && bits <= 32)) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return ((a & mask) >>> 0) === ((n & mask) >>> 0);
}
/** Liste JSON'undaki bütün IPv4 CIDR'leri (biçimden bağımsız). */
export function cidrsFrom(json) {
  const out = [];
  const walk = (v) => { if (typeof v === "string") { if (/^\d{1,3}(\.\d{1,3}){3}\/\d{1,2}$/.test(v)) out.push(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(json);
  return out;
}

/** Botun IP'si yayımlanmış listede mi? Liste yoksa veya alınamazsa false (doğrulanamadı). */
export async function verifyBotIp(bot, ip, fetchFn = fetch) {
  if (!bot?.ips?.length || !ip) return false;
  for (const url of bot.ips) {
    try {
      const r = await fetchFn(url, { cf: { cacheTtl: 21600, cacheEverything: true }, signal: AbortSignal.timeout(3000) });
      if (!r.ok) continue;
      if (cidrsFrom(await r.json()).some((c) => inCidr(ip, c))) return true;
    } catch { /* doğrulanamadı */ }
  }
  return false;
}

export function cleanPath(p) {
  let s = String(p ?? "/").split(/[?#]/)[0].slice(0, 200);
  if (!s.startsWith("/")) s = "/" + s;
  return s.replace(/[^/]*@[^/]*/g, "(gizli)").replace(/\d{6,}/g, "(sayı)").replace(/[0-9a-f]{24,}/gi, "(kimlik)");
}

export async function recordBot(env, key, bot, path, status, verified) {
  await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/record_ai_bot`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ p_key: key, p_bot: bot, p_path: cleanPath(path), p_status: status, p_verified: verified }),
    signal: AbortSignal.timeout(5000),
  });
}
