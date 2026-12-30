// Müşteri sunucusundan (WordPress eklentisi, Cloudflare kodu) bot isteği bildirimi. Bot adı sunucuda kullanıcı aracısından
// yeniden belirlenir (gönderilen ada güvenilmez); IP ve imza başlıkları yalnız doğrulamada kullanılır, saklanmaz.
// sig (isteğe bağlı): { agent, input, signature, method, url } — alışveriş ajanının Web Bot Auth imzası.
import { detectRequestBot, recordBot, verifyRequestBot } from "./_bot-lib.js";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function onRequestPost({ request, env }) {
  const no = (s = 204) => new Response(null, { status: s });
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return no(503);
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 8000)); } catch { return no(400); }
  const key = String(b?.k ?? "");
  if (!UUID.test(key)) return no(400);
  const sig = b?.sig && typeof b.sig === "object" ? b.sig : {};
  const str = (v, n) => String(v ?? "").slice(0, n);
  const bot = detectRequestBot(str(b?.ua, 500), str(sig.agent, 500));
  if (!bot) return no(204);
  const status = Number.isInteger(b?.status) ? b.status : 200;
  let url = "";
  try { url = new URL(str(sig.url, 1000)).href; } catch { /* imza doğrulanamaz */ }
  const verified = await verifyRequestBot(bot, {
    ip: str(b?.ip, 64), method: str(sig.method, 10) || "GET", url,
    headers: { "signature-agent": str(sig.agent, 500), "signature-input": str(sig.input, 2000), signature: str(sig.signature, 2000) },
  });
  try { await recordBot(env, key, bot.name, b?.path, status, verified); } catch { /* sayılamadı */ }
  return no(204);
}
