// Üye olmadan ücretsiz kontrol: Gemini'ye (ücretsiz katman, internet araması yok) 5 soru sorar, markanın geçip geçmediğini ölçer.
// Sınırlar veritabanında: kişi başına 30 günde 2 kontrol, günlük toplam tavan, ortak Gemini günlük tavanı.
import { parseInput, buildQuestions, analyze, geminiRestricted, visitorKind } from "./_check-lib.js";

const MODEL = "gemini-3.5-flash-lite";
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function rpc(env, fn, args) {
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}
async function ask(env, q) {
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 1200, temperature: 1 } }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!r.ok) return { text: "" };
    const j = await r.json();
    return { text: (j?.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim() };
  } catch { return { text: "" }; }
}

/** Cloudflare Turnstile (bot koruması). TURNSTILE_SECRET tanımlı değilse kontrol kapalıdır (her istek geçer). */
async function humanCheck(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (typeof token !== "string" || token.length < 10 || token.length > 2100) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }), signal: AbortSignal.timeout(8_000),
    });
    return r.ok && (await r.json()).success === true;
  } catch { return false; } // doğrulanamayan istek geçmez: ücretsiz kota botlara harcanmasın
}

/** 1 Aralık: "Anıldı" etiketi gösterilen metinde de görünsün; markanın ilk geçtiği yerin çevresi (yoksa baştan) 1500 karakter. */
export function excerptAround(text, brand, size = 1500) {
  if (text.length <= size) return text;
  const i = text.toLocaleLowerCase("tr-TR").indexOf(String(brand).toLocaleLowerCase("tr-TR"));
  if (i < 0) return text.slice(0, size) + "…";
  const start = Math.max(0, Math.min(i - 300, text.length - size));
  return (start > 0 ? "…" : "") + text.slice(start, start + size) + (start + size < text.length ? "…" : "");
}

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY || !env.SUPABASE_URL) return json({ error: "unavailable" }, 503);
  // AEA, İsviçre ve Birleşik Krallık ziyaretçilerine ücretsiz Gemini ile hizmet verilmez (Google koşulları)
  if (geminiRestricted(request.cf?.country ?? request.headers.get("CF-IPCountry"))) return json({ error: "region" }, 451);
  const raw = await request.json().catch(() => ({}));
  const input = parseInput(raw);
  if (input.error) return json({ error: "input" }, 400);
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!(await humanCheck(env, raw?.cf_token, ip))) return json({ error: "bot" }, 403);
  const ipHash = await sha256(`${ip}|${env.SUPABASE_SERVICE_ROLE_KEY}`);
  const questions = buildQuestions(input);

  const res = String(await rpc(env, "reserve_free_check", {
    p_ip_hash: ipHash, p_lang: input.lang, p_brand: input.brand, p_category: input.category, p_city: input.city,
    p_calls: questions.length, p_daily_limit: 450,
  }));
  if (!res.startsWith("ok:")) return json({ error: res }, 429);
  const kind = visitorKind(request.headers.get("user-agent"), { "x-aisv-test": request.headers.get("x-aisv-test") });
  const country = String(request.cf?.country ?? request.headers.get("CF-IPCountry") ?? "").toUpperCase();
  await rpc(env, "tag_free_check", { p_id: res.slice(3), p_kind: kind, p_country: country }).catch(() => {});

  const answers = await Promise.all(questions.map((q) => ask(env, q)));
  // Ücretsiz katman aynı anda gelen istekleri bazen reddediyor: boş dönenleri sırayla bir kez daha dene.
  for (let i = 0; i < answers.length; i++) {
    if (answers[i].text) continue;
    await new Promise((r) => setTimeout(r, 1200));
    answers[i] = await ask(env, questions[i]);
  }
  const a = analyze(answers, input);
  if (a.total === 0) return json({ error: "provider" }, 502);
  await rpc(env, "finish_free_check", { p_id: res.slice(3), p_total: a.total, p_mentioned: a.mentioned, p_recommended: a.recommended }).catch(() => {});
  return json({
    engine: "Gemini (model knowledge, no live web search)",
    total: a.total, mentioned: a.mentioned, recommended: a.recommended,
    questions: a.rows.map((r) => ({ q: questions[r.i], ok: r.ok, mentioned: r.mentioned ?? false, recommended: r.recommended ?? false, excerpt: excerptAround(answers[r.i].text || "", input.brand) })),
    others: a.others.map((o) => o.name),
  });
}
