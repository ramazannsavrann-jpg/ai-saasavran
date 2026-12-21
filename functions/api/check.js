// 22 Aralık 2026 (sahip kararı): üye olmadan ücretsiz kontrol kapandı. Eski sayfayı açık tutan tarayıcılara anlaşılır cevap verir.
export const onRequestPost = () => new Response(JSON.stringify({ error: "closed" }), { status: 410, headers: { "content-type": "application/json", "cache-control": "no-store" } });
