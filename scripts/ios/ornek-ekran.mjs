// Mağaza görselleri için uygulamanın gerçek ekranları, uydurma işletmenin örnek verisiyle (sahibin kararı 21 Aralık).
// Yalnız yerel test sunucusunda çalışır; canlı veritabanına dokunmaz. Görsellerin üstüne "Örnek veri" yazılır (kare.mjs).
// Önce: MOBILE_API_BASE="" MOBILE_OUT=dist-mobile-test npx vite build -c vite.mobile.config.ts (web/ içinde), mobile.html → index.html
import { chromium } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { startStack } from "../stack/stack.mjs";
const OUT = process.env.OUT ?? "ekran"; mkdirSync(OUT, { recursive: true });
const st = await startStack({ quiet: true, webDir: join(process.cwd(), "web", "dist-mobile-test") });
const V = {
  tr: { ad: "Deniz Kafe", sehir: "Antalya", ne: "kahve ve kahvaltı", rakip: ["Örnek Kafe A", "Örnek Kafe B"],
    q: [["Antalya'da iyi kahve nerede içilir?", 1], ["Antalya'da serpme kahvaltı için nereye gidilir?", 2], ["Konyaaltı'nda çalışmak için sakin kafe önerir misin?", 1], ["Antalya'da deniz manzaralı kafe hangisi?", 0], ["Antalya'da hafta sonu kahvaltısı nerede yapılır?", 2], ["Antalya'da filtre kahvesi güzel yer neresi?", 3]],
    cevap: "Antalya'da kahve ve kahvaltı için birkaç yer öne çıkıyor." },
  en: { ad: "Harbor Cafe", sehir: "Austin", ne: "coffee and breakfast", rakip: ["Cafe A", "Cafe B"],
    q: [["Where can I get good coffee in Austin?", 1], ["Best place for brunch in Austin?", 2], ["Quiet cafe to work from in Austin?", 1], ["Which Austin cafe has outdoor seating?", 0], ["Where to have breakfast on weekends in Austin?", 2], ["Who makes great filter coffee in Austin?", 3]],
    cevap: "A few places stand out for coffee and breakfast in Austin." } };
const FIYAT = { bronz: "₺2.099,99", gumus: "₺6.599,99", altin: "₺12.499,99", platin: "₺20.499,99" };
const br = await chromium.launch();
const adm = createClient(st.url, st.serviceKey, { auth: { persistSession: false } });
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
try {
  for (const [lang, v] of Object.entries(V)) {
    const email = `${lang}@ornek.test`, pw = "Ornek-Sifre-2026";
    must(await adm.auth.admin.createUser({ email, password: pw, email_confirm: true }));
    const me = createClient(st.url, st.anonKey, { auth: { persistSession: false } });
    const { session } = must(await me.auth.signInWithPassword({ email, password: pw }));
    const ws = must(await me.rpc("create_workspace", { p_name: v.ad, p_kind: "business" }));
    st.sql(`update workspaces set plan='altin', subscription_status='active', billing_source='app_store', paid_live_allowed=true where id='${ws}'`);
    const b = must(await me.from("brands").insert({ workspace_id: ws, name: v.ad, city: v.sehir, country: lang === "tr" ? "TR" : "US", offering: v.ne, website: "https://ornek.test", aliases: [v.ad.replace(" ", "")] }).select().single());
    const rivals = [];
    for (const r of v.rakip) { const x = must(await adm.from("brands").insert({ workspace_id: ws, name: r, country: "TR", aliases: [], is_competitor: true, owner_brand_id: b.id }).select().single()); rivals.push(x.id); }
    const ps = []; for (const [text] of v.q) ps.push(must(await adm.from("prompts").insert({ workspace_id: ws, brand_id: b.id, text, intent: "local" }).select().single()).id);
    for (const [k, gun] of [[0, 14], [1, 7], [2, 0]]) { // üç haftalık ölçüm: 3 → 5 → 7
      const at = new Date(Date.now() - gun * 864e5 - 36e5).toISOString();
      const run = must(await adm.from("runs").insert({ workspace_id: ws, brand_id: b.id, status: "done", data_origin: "live_api", measurement_type: "live_search", max_cost_usd: 1, trigger: k ? "weekly" : "manual", started_at: at, finished_at: at, created_at: at, calls_ok: 48, prompts_total: 6, engines: ["openai", "gemini", "claude", "perplexity"], provider: "openai", model: "ornek" }).select().single()).id;
      const R = [], M = [];
      ps.forEach((p, i) => ["openai", "gemini", "claude", "perplexity"].forEach((e, j) => [1, 2].forEach((rep) => {
        const id = crypto.randomUUID(); R.push({ id, workspace_id: ws, run_id: run, prompt_id: p, provider: e, model: "ornek", method: "api_with_search", measurement_type: "live_search", repetition: rep, answer_text: v.cevap, data_origin: "live_api", created_at: at });
        const tip = v.q[i][1]; // 0: hiç yok, 1: hep önerilir, 2: çoğunda, 3: adı geçer
        const rec = tip === 1 ? j < 2 + k : tip === 2 ? (j + rep + 1) % 4 < 1 + k : false;
        const men = rec || tip === 3 || (tip === 2 && k > 0);
        M.push({ response_id: id, workspace_id: ws, brand_id: b.id, mentioned: men, recommended: rec, cited: false, rank: rec ? 1 + (j % 2) : null, classifier: "rules_v1" });
        rivals.forEach((r, n) => { const x = (i + j + rep + n) % (n ? 3 : 2) === 0; M.push({ response_id: id, workspace_id: ws, brand_id: r, mentioned: x, recommended: x, cited: false, rank: x ? 2 : null, classifier: "rules_v1" }); });
      })));
      must(await adm.from("responses").insert(R)); must(await adm.from("mentions").insert(M));
    }
    async function page(sess) {
      const c = await br.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, locale: lang === "tr" ? "tr-TR" : "en-US", timezoneId: "Europe/Istanbul", isMobile: true, hasTouch: true });
      await c.addInitScript(([s, l]) => { localStorage.setItem("yz-onay-v1", "1"); localStorage.setItem("lang", l); if (s) localStorage.setItem("saasavran-auth", JSON.stringify(s)); window.CapacitorCustomPlatform = { name: "ios", plugins: {} }; }, [sess, lang]);
      // Mağaza eklentisinin tarayıcı sürümü fiyat veremez: App Store Connect'te kayıtlı fiyatlar verilir
      await c.route("**/assets/web-*.js", async (r) => {
        const body = await (await r.fetch()).text(), name = body.match(/(\w*NativePurchasesWeb)\b/)?.[1];
        return r.fulfill({ contentType: "text/javascript", body: !name ? body : `const f=${JSON.stringify(FIYAT)};export class ${name}{async isBillingSupported(){return{isBillingSupported:true}}async getProducts(){return{products:Object.entries(f).map(([id,p])=>({identifier:id,planIdentifier:id,priceString:p,title:id}))}}async getUnfinishedTransactions(){return{transactions:[]}}async getPurchases(){return{purchases:[]}}addListener(){return Promise.resolve({remove(){}})}}` });
      });
      const p = await c.newPage(); p.on("pageerror", (e) => console.log("sayfa hatası", e.message.slice(0, 200))); await p.goto(st.url); await p.waitForTimeout(2500); return p;
    }
    const shot = async (p, n) => { await p.screenshot({ path: `${OUT}/${lang}-${n}.png` }); };
    const p = await page(session);
    for (const [n, h] of [["10-ana", "/ana"], ["11-rapor", "/rapor"], ["12-sorular", "/rapor?b=sorular"], ["13-yapilacak", "/oneriler"], ["14-olc", "/olc"]]) { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(3500); await shot(p, n); }
    st.sql(`update workspaces set plan='free', subscription_status=null, billing_source='paddle', paid_live_allowed=false where id='${ws}'`);
    await p.reload(); await p.waitForTimeout(2000); await p.evaluate(() => { location.hash = "/paket"; }); await p.waitForTimeout(3500); await shot(p, "22-paket");
    await p.context().close();
  }
} finally { await br.close(); await st.stop(); }
