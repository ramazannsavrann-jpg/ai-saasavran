// AI SaaSavran: Cloudflare Worker ile yapay zekâ botu sayacı. Sitenizin önüne bir Worker rotası olarak ekleyin
// ve SITE_KEY değerini raporunuzdaki site anahtarıyla değiştirin. Bot olmayan isteklere dokunmaz, cevabı geciktirmez.
// İmzalı alışveriş ajanları (ChatGPT Agent / Dots, Meta Muse) normal tarayıcı gibi görünür; Signature-Agent başlığından tanınır.
const SITE_KEY = "BURAYA-SITE-ANAHTARINIZ";
const BOT_RE = /OAI-SearchBot|ChatGPT-User|GPTBot|Claude-SearchBot|Claude-User|ClaudeBot|anthropic-ai|PerplexityBot|Perplexity-User|Google-CloudVertexBot|Applebot|bingbot|DuckAssistBot|MistralAI-User|meta-external|Amazonbot|Bytespider|CCBot/i;

export default {
  async fetch(request, env, ctx) {
    const res = await fetch(request);
    const h = request.headers, ua = h.get("user-agent") || "", agent = h.get("signature-agent") || "";
    if (BOT_RE.test(ua) || agent) {
      const url = new URL(request.url);
      const sig = agent ? { agent, input: h.get("signature-input") || "", signature: h.get("signature") || "", method: request.method, url: request.url } : undefined;
      ctx.waitUntil(fetch("https://aisaasavran.com/api/ai-bot", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ k: SITE_KEY, ua: ua.slice(0, 500), ip: h.get("cf-connecting-ip") || "", path: url.pathname, status: res.status, sig }),
      }).catch(() => {}));
    }
    return res;
  },
};
