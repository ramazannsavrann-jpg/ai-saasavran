// Kendi sitemiz (aisaasavran.com): yapay zekâ botlarının isteklerini sayar. Bot olmayan isteklere dokunmaz;
// sayım cevabı geciktirmez (waitUntil). Statik dosyalar _routes.json ile hariç tutulur.
import { detectRequestBot, recordBot, verifyRequestBot } from "./api/_bot-lib.js";
const OWN_TRACK_KEY = "552ec134-8c6a-4ffe-a923-2697cd66bf65";

export async function onRequest(ctx) {
  // www.aisaasavran.com → aisaasavran.com (kopya sayfa olmasın; 18 Kasım denetimi)
  const u0 = new URL(ctx.request.url);
  if (u0.hostname === "www.aisaasavran.com") return Response.redirect(`https://aisaasavran.com${u0.pathname}${u0.search}`, 301);
  const res = await ctx.next();
  try {
    const rh = ctx.request.headers;
    const bot = detectRequestBot(rh.get("user-agent"), rh.get("signature-agent"));
    if (bot && ctx.env.SUPABASE_URL && ctx.env.SUPABASE_SERVICE_ROLE_KEY) {
      const url = new URL(ctx.request.url);
      if (!url.pathname.startsWith("/api/")) {
        const ip = rh.get("cf-connecting-ip") || "";
        const headers = Object.fromEntries([...rh.entries()]);
        ctx.waitUntil(verifyRequestBot(bot, { ip, method: ctx.request.method, url: ctx.request.url, headers }).then((v) => recordBot(ctx.env, OWN_TRACK_KEY, bot.name, url.pathname, res.status, v)).catch(() => {}));
      }
    }
  } catch { /* sayım hiçbir zaman siteyi bozmaz */ }
  return res;
}
