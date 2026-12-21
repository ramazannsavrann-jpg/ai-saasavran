// App Store ekran görüntüleri: uygulamanın gerçek ekranları iPhone 6,9 inç boyutunda (440×956 @3x), gerçek hesap ve ölçümlerle.
// Kendi inceleme alanlarımızın oturumu bu iş içinde açılır, yazdırılmaz. Paket fiyatları App Store Connect'te kayıtlı fiyattır.
import { createClient } from "@supabase/supabase-js";
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
const DIR = "web/dist-mobile", OUT = "ekran"; await mkdir(OUT, { recursive: true });
const { SUPABASE_URL: U, SUPABASE_ANON_KEY: A, SUPABASE_SERVICE_ROLE_KEY: S, FIYATLAR = "{}" } = process.env;
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = createServer(async (q, r) => { const p = new URL(q.url, "http://x").pathname; try { const b = await readFile(join(DIR, p === "/" ? "index.html" : p)); r.writeHead(200, { "content-type": T[extname(p)] ?? "text/html" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(4199);
const opt = { auth: { persistSession: false } }, admin = createClient(U, S, opt);
async function session(email) {
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email }); if (error) throw error;
  const v = await createClient(U, A, opt).auth.verifyOtp({ type: "magiclink", token_hash: data.properties.hashed_token }); if (v.error) throw v.error;
  return v.data.session;
}
const br = await chromium.launch({ args: ["--disable-web-security"] });
const key = "saasavran-auth";
async function open(sess, extra = {}) {
  const c = await br.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, locale: "tr-TR", timezoneId: "Europe/Istanbul", isMobile: true, hasTouch: true, bypassCSP: true });
  await c.addInitScript(({ key, sess, extra, fiyat }) => {
    localStorage.setItem("yz-onay-v1", "1");
    if (sess) localStorage.setItem(key, JSON.stringify(sess));
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v);
    const products = Object.entries(fiyat).map(([id, priceString]) => ({ identifier: id, planIdentifier: id, priceString, title: id }));
    window.CapacitorCustomPlatform = { name: "ios", plugins: { NativePurchases: {
      isBillingSupported: async () => ({ isBillingSupported: true }), getProducts: async () => ({ products }),
      getUnfinishedTransactions: async () => ({ transactions: [] }), getPurchases: async () => ({ purchases: [] }) } } };
  }, { key, sess, extra, fiyat: JSON.parse(FIYATLAR) });
  // Mağaza eklentisinin tarayıcı sürümü fiyat veremez: aynı arayüzle, App Store Connect'te kayıtlı fiyatları veren karşılığı konur
  await c.route("**/assets/web-*.js", async (r) => {
    const body = await (await r.fetch()).text(), name = body.match(/(\w*NativePurchasesWeb)\b/)?.[1];
    if (!name) return r.fulfill({ body, contentType: "text/javascript" });
    return r.fulfill({ contentType: "text/javascript", body: `const f=${FIYATLAR};export class ${name}{async isBillingSupported(){return{isBillingSupported:true}}async getProducts(){return{products:Object.entries(f).map(([id,p])=>({identifier:id,planIdentifier:id,priceString:p,title:id}))}}async getUnfinishedTransactions(){return{transactions:[]}}async getPurchases(){return{purchases:[]}}addListener(){return Promise.resolve({remove(){}})}}` });
  });
  const p = await c.newPage(); p.on("pageerror", (e) => console.log("sayfa hatası:", e.message.slice(0, 200)));
  await p.goto("http://localhost:4199/"); await p.waitForTimeout(3500); return p;
}
const go = async (p, h) => { await p.evaluate((x) => { location.hash = x; }, h); await p.waitForTimeout(4500); };
const shot = async (p, n) => { await p.screenshot({ path: `${OUT}/${n}.png` }); console.log("çekildi", n); };
for (const [lang, f] of [["tr", ["Devam et", "Deniz Kafe", "kahve ve kahvaltı", "Antalya"]], ["en", ["Continue", "Harbor Cafe", "coffee and breakfast", "Austin"]]]) { // Üye olmadan başlangıç (örnek işletme; sonuç göstermez)
  const p = await open(null, { lang }); await shot(p, `${lang}-01-karsilama`);
  await go(p, "/basla"); await p.fill("[name=name]", f[1]); await p.fill("[name=offering]", f[2]); await p.getByRole("button", { name: f[0] }).click(); await p.waitForTimeout(800);
  await p.fill("[name=city]", f[3]); await p.getByRole("button", { name: f[0] }).click(); await p.waitForTimeout(1500); await p.evaluate(() => document.activeElement?.blur()); await shot(p, `${lang}-02-sorular`);
  await p.context().close();
}
const rev = await session("apple-inceleme@aisaasavran.com"); // kendi markamız, gerçek ölçüm, rakip adı yok
for (const lang of ["tr", "en"]) {
  const p = await open(rev, { lang });
  for (const [n, h] of [["10-ana", "/ana"], ["11-rapor", "/rapor"], ["12-sorular", "/rapor?b=sorular"], ["13-yapilacak", "/oneriler"], ["14-olc", "/olc"], ["22-paket", "/paket"]]) { await go(p, h); await shot(p, `${lang}-${n}`); }
  await p.context().close();
}
await br.close(); srv.close();
