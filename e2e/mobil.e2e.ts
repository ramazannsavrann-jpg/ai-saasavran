// Mobil uygulama ekranları (Capacitor içindeki web kodu) yerel sunucuya karşı, telefon boyutunda.
// Derleme: MOBILE_API_BASE="" MOBILE_OUT=dist-mobile-test vite build -c vite.mobile.config.ts (test kendisi yapar)
import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { mkdirSync, renameSync, existsSync } from "node:fs";
import { join } from "node:path";
import { startStack } from "../scripts/stack/stack.mjs";
import { processNextRun } from "../engine/src/worker.ts";
import { createClient } from "@supabase/supabase-js";

const SHOTS = "e2e/screenshots/mobil";
const OUT = join(process.cwd(), "web", "dist-mobile-test");
let stack: Awaited<ReturnType<typeof startStack>>;
test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  mkdirSync(SHOTS, { recursive: true });
  execSync("npx vite build -c vite.mobile.config.ts", { cwd: "web", env: { ...process.env, MOBILE_API_BASE: "", MOBILE_OUT: "dist-mobile-test" }, stdio: "ignore" });
  if (existsSync(join(OUT, "mobile.html"))) renameSync(join(OUT, "mobile.html"), join(OUT, "index.html"));
  stack = await startStack({ quiet: true, webDir: OUT });
  stack.sql("update plans set monthly_runs = 4 where id = 'free';");
});
test.afterAll(async () => { await stack?.stop(); });

const shot = (page: import("@playwright/test").Page, n: string) => page.screenshot({ path: `${SHOTS}/${n}.png` });
const noOverflow = async (page: import("@playwright/test").Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test("Mobil: kayıt → işletme kurulumu → ölçüm → rakip → bildirimler → hesap silme", async ({ page }) => {
  await page.goto("/");
  // İlk açılış: üçüncü taraf yapay zekâya veri gönderme onayı (App Store 5.1.2(i), 20 Aralık)
  await expect(page.getByRole("heading", { name: "Yapay zekâ ile ölçüm hakkında" })).toBeVisible();
  await expect(page.getByText("ChatGPT (OpenAI)")).toBeVisible();
  await noOverflow(page); await shot(page, "00-yz-onay");
  await page.getByRole("button", { name: "Onaylıyorum, devam et" }).click();
  await expect(page.getByRole("heading", { name: "Yapay zekâ işletmenizi öneriyor mu?" })).toBeVisible();
  await noOverflow(page); await shot(page, "01-karsilama");
  // Üye olmadan dene: 3 adım, üyelik en sonda (13 Aralık)
  await page.getByRole("link", { name: "Başla" }).click();
  await expect(page.getByText("Adım 1 / 3")).toBeVisible();
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByText("İşletmenizin adını yazın.")).toBeVisible();
  await page.getByLabel("İşletmenizin adı").fill("Mobil Döner");
  await page.getByLabel("Ne satıyorsunuz?").fill("döner");
  await noOverflow(page); await shot(page, "02a-adim-1");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByText("Adım 2 / 3")).toBeVisible();
  await page.getByLabel("Şehir").fill("Antalya");
  await noOverflow(page); await shot(page, "02b-adim-2");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByRole("heading", { name: "Müşterileriniz bunları soruyor olabilir" })).toBeVisible();
  await expect(page.locator(".qlist li")).toHaveCount(5);
  // Soruya dokunup değiştirme
  await page.locator(".qbtn").last().click();
  await page.getByLabel("Müşterinizin yapay zekâya soracağı soru").fill("Antalya'da paket servis döner nereden söylenir?");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Antalya'da paket servis döner nereden söylenir?")).toBeVisible();
  await noOverflow(page); await shot(page, "02c-adim-3-sorular");
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByRole("heading", { name: "Hesabınızı açalım" })).toBeVisible();
  await noOverflow(page); await shot(page, "02d-hesap");
  await page.getByRole("link", { name: "E-posta ile devam et" }).click();
  await expect(page.getByText("Hesabınız açılınca Mobil Döner için sorularınız kaydedilir.", { exact: false })).toBeVisible();
  await page.getByLabel("E-posta").fill("mobil@ornek.test");
  await page.getByLabel("Şifre (en az 8 karakter)").fill("Guclu-Sifre-2026");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Hesap aç" }).click();

  // Hesap açılınca marka taslaktan açılır, ölçüm kendiliğinden başlar, bekleme ekranı soru soru ilerlemeyi gösterir
  await expect(page.getByRole("heading", { name: /^(Ölçüm sırada|Yapay zekâya soruyoruz)$/ })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("5 sorudan 0 tanesi tamam")).toBeVisible();
  await expect(page.getByText("Antalya'da paket servis döner nereden söylenir?")).toBeVisible();
  await noOverflow(page); await shot(page, "03a-bekleme");
  await page.getByRole("button", { name: "Ana sayfaya dön" }).click();
  await expect(page.getByText(/Ölçüm (sırada|sürüyor)/)).toBeVisible();

  // Bağlantı/sunucu hatası "marka yok" sayılmaz: kurulum ekranına atmaz, "Tekrar dene" gösterir
  await page.route("**/rest/v1/brands*", (r) => r.fulfill({ status: 500, body: "{}" }));
  await page.reload();
  await expect(page.getByText("Bilgiler yüklenemedi")).toBeVisible({ timeout: 30_000 });
  expect(page.url()).not.toContain("kurulum");
  await page.unroute("**/rest/v1/brands*");
  await page.getByRole("button", { name: "Tekrar dene" }).click();
  await expect(page.getByText(/Ölçüm (sırada|sürüyor)/)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Alt menü" })).toBeVisible();
  await noOverflow(page); await shot(page, "03-ana-sayfa-bekliyor");

  // Ölçümü test cevaplarıyla işle (gerçek API yok)
  const fake = async () => new Response(JSON.stringify({
    candidates: [{ content: { parts: [{ text: "Antalya'da Mobil Döner ve Rakip Kebap öne çıkıyor. Mobil Döner'i öneririm." }] }, finishReason: "STOP" }],
    usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 120 },
  }), { status: 200 });
  const db = createClient(stack.url, stack.serviceKey, { auth: { persistSession: false } });
  await processNextRun({ db, env: { GEMINI_API_KEY: "test", GEMINI_TIER: "free", ALLOW_PAID_API: "false" }, fetchFn: fake as never, sleep: async () => {} });
  await page.reload();
  await expect(page.getByText(/^10'da \d+$/)).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("img", { name: /10 noktanın \d+ tanesi yeşil/ })).toBeVisible();
  await expect(page.getByText(/\d+ cevabın \d+'\p{L}+ önerildiniz/u)).toBeVisible();
  await expect(page.getByRole("button", { name: "Raporu aç" })).toBeVisible();
  await expect(page.getByText("Sıradaki işiniz")).toBeVisible();
  // Aşağı çekip yenileme
  const touch = (type: string, y: number) => page.evaluate(([type, y]) => {
    const el = document.querySelector(".screen h1, .screen") as HTMLElement;
    const t = new Touch({ identifier: 1, target: el, clientX: 200, clientY: Number(y) });
    el.dispatchEvent(new TouchEvent(String(type), { bubbles: true, touches: type === "touchend" ? [] : [t], changedTouches: [t] }));
  }, [type, y]);
  await touch("touchstart", 200); await touch("touchmove", 260); await touch("touchmove", 400);
  await expect(page.getByText("Bırakın, yenilensin")).toBeVisible();
  await touch("touchend", 400);
  await expect(page.getByText("Bırakın, yenilensin")).toBeHidden();
  await expect(page.getByText("Sıradaki işiniz")).toBeVisible();
  await page.waitForTimeout(1400); // noktalar bir kez dolsun
  await noOverflow(page); await shot(page, "04-ana-sayfa-sonuc");
  // Zor kelimelerde "?" (20 Aralık): dokununca kısa açıklama açılır, Esc kapatır
  await page.getByRole("button", { name: "“Önerildi” ne demek?" }).click();
  await expect(page.locator(".term-tip")).toContainText("Adınızın yalnızca geçmesi yetmez");
  await page.waitForTimeout(400); // açılış hareketi bitsin
  await shot(page, "04a-ana-sayfa-aciklama");
  await page.keyboard.press("Escape");
  await expect(page.locator(".term-tip")).toHaveCount(0);

  // Raporu paylaş (22 Aralık): geçerli bağlantı yeniden kullanılır; 10 bağlantı dolu ve hepsi bitmek üzereyken de çalışır
  await page.evaluate(() => {
    const w = window as unknown as { paylasilan: string[] }; w.paylasilan = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: async (d: ShareData) => { w.paylasilan.push(d.url!); } });
  });
  const shared = () => page.evaluate(() => (window as unknown as { paylasilan: string[] }).paylasilan);
  const paylas = page.getByRole("button", { name: "Raporu paylaş" });
  for (let i = 1; i <= 3; i++) { await paylas.click(); await expect.poll(async () => (await shared()).length).toBe(i); await expect(paylas).toBeEnabled(); }
  expect(new Set(await shared()).size).toBe(1);
  expect(stack.sql("select count(*) from report_shares").trim()).toBe("1");
  stack.sql("update report_shares set expires_at = now() + interval '2 days'; insert into report_shares (workspace_id, brand_id, created_by, expires_at) select workspace_id, brand_id, created_by, now() + interval '1 day' from report_shares, generate_series(1, 9);");
  await paylas.click(); await expect.poll(async () => (await shared()).length).toBe(4);
  expect(new Set(await shared()).size).toBe(1); // sınır dolu: süresi en geç bitecek olan kullanılır
  stack.sql("delete from report_shares;");

  // Ölç (alt menünün ortası): sorular görünür, tek büyük düğme
  await page.getByRole("navigation", { name: "Alt menü" }).getByRole("link", { name: "Ölç" }).click();
  await expect(page.getByRole("heading", { name: "Yapay zekâya bunları soracağız" })).toBeVisible();
  await expect(page.locator(".qlist li").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Ölçümü başlat" })).toBeEnabled();
  await noOverflow(page); await shot(page, "04b-olc");

  await page.getByRole("navigation", { name: "Alt menü" }).getByRole("link", { name: "Rapor" }).click();
  await expect(page.getByRole("heading", { name: "Öneriliyor muyum?" })).toBeVisible();
  await expect(page.getByText(/Son ölçümde \d+ cevabın \d+'\p{L}+ önerildiniz/u)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kim önde?" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Rakip ekle" })).toBeVisible(); // henüz rakip yok: yol gösteren düğme
  await expect(page.getByRole("heading", { name: "Soru haritası" })).toBeVisible();
  await page.waitForTimeout(1600); // sayı, noktalar ve çubuklar bir kez dolsun
  await shot(page, "05a0-rapor-ust");
  const harita = page.getByRole("button", { name: "“Soru haritası” ne demek?" });
  await expect(harita).toHaveAttribute("aria-expanded", "false");
  await harita.click();
  await expect(harita).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".term-tip")).toContainText("✓ önerildiniz, ~ adınız geçti");
  const box = await harita.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44); expect(box!.height).toBeGreaterThanOrEqual(44); // dokunma alanı
  await page.waitForTimeout(400); // açılış hareketi bitsin
  await shot(page, "05a1-rapor-soru-aciklama");
  await page.getByRole("heading", { name: "Kim önde?" }).click(); // dışarı dokununca kapanır
  await expect(page.locator(".term-tip")).toHaveCount(0);
  await page.locator(".qcell").first().click();
  await expect(page.locator(".qdetail")).toBeVisible();
  await page.getByText("Ölçüm ayrıntıları").click();
  await expect(page.getByText(/Güven puanı \d+\/100/)).toBeVisible();
  await page.getByRole("button", { name: "“Güven puanı” ne demek?" }).click();
  await expect(page.locator(".term-tip")).toContainText("Markanızın iyi ya da kötü olduğunu göstermez");
  await page.waitForTimeout(400); // açılış hareketi bitsin
  await shot(page, "05a1b-rapor-guven-aciklama");
  await page.getByRole("button", { name: "“Güven puanı” ne demek?" }).click(); // ikinci dokunuş kapatır
  await expect(page.locator(".term-tip")).toHaveCount(0);
  await page.waitForTimeout(1600); // bir kez çalışan hareketler bitsin
  await noOverflow(page); await shot(page, "05a-rapor-ozet");
  await page.mouse.wheel(0, 700); await page.waitForTimeout(300); await shot(page, "05a2-rapor-ozet-alt");
  await page.mouse.wheel(0, -3000);
  // Soru haritasından soru ayrıntısına
  await page.locator(".qdetail").getByRole("button", { name: "Yapay zekâ ne dedi?" }).click();
  await expect(page.getByRole("tab", { name: "Sorular", selected: true })).toBeVisible();
  await expect(page.getByText("Yapay zekâlar ne dedi?")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Sorular" }).click();
  await expect(page.getByText(/\d+ \/ \d+ soru ölçülüyor/)).toBeVisible();
  await page.getByRole("button", { name: "Soru ekle" }).click();
  await page.getByLabel("Müşterinizin yapay zekâya soracağı soru").fill("Antalya'da gece açık döner nerede yenir?");
  await page.getByRole("button", { name: "Soruyu ekle" }).click();
  await expect(page.getByText("Antalya'da gece açık döner nerede yenir?")).toBeVisible();
  await expect(page.getByText(/Önerildiniz|Adınız geçti|Adınız geçmedi/).first()).toBeVisible();
  await page.getByRole("button", { name: /Antalya'da gece açık döner/ }).click();
  await page.getByRole("button", { name: "Soruyu sil" }).click();
  await page.getByRole("button", { name: "Sil", exact: true }).click();
  await expect(page.getByText("Antalya'da gece açık döner nerede yenir?")).toBeHidden();
  await noOverflow(page); await shot(page, "05b-rapor-sorular");
  await page.locator(".list button.row").first().click();
  await expect(page.getByText("Yapay zekâlar ne dedi?")).toBeVisible();
  await expect(page.getByText(/Son ölçümde (bu soruda önerilmediniz|\d+ cevabın \d+ tanesinde önerildiniz)/)).toBeVisible();
  await shot(page, "05g-soru-neden");
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Rakipler" }).click();
  await page.getByPlaceholder("Rakip adı ekleyin").fill("Rakip Kebap");
  await page.getByRole("button", { name: "Ekle" }).click();
  await expect(page.getByText("Rakip Kebap").first()).toBeVisible();
  await noOverflow(page); await shot(page, "05-rakipler");

  const nav = page.getByRole("navigation", { name: "Alt menü" });
  await nav.getByRole("link", { name: "Yapılacak" }).click();
  await expect(page.getByRole("heading", { name: "Yapılacak" })).toBeVisible();
  await expect(page.locator("article.card").first()).toBeVisible();
  await noOverflow(page); await shot(page, "05c-oneriler");
  // Küçük telefon (360 px): sekmeler sığmalı
  const vp = page.viewportSize();
  await page.setViewportSize({ width: 360, height: 760 });
  await noOverflow(page);
  expect(await page.getByRole("tablist").evaluate((el) => el.scrollWidth <= el.clientWidth + 1), "sekmeler 360 px'te sığmalı").toBeTruthy();
  for (const t of ["Yapılacak", "Yapılan", "İçerik", "Site"]) {
    const ok = await page.getByRole("tab", { name: t }).evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(ok, `${t} sekmesi 360 px'te sığmalı`).toBeTruthy();
  }
  if (vp) await page.setViewportSize(vp);
  await page.getByRole("button", { name: "Web sitesini ekle" }).click();
  await expect(page.getByRole("heading", { name: "İşletme bilgileri" })).toBeVisible();
  await page.getByLabel("Web sitesi").fill("mobildoner.example");
  await page.getByLabel("Diğer yazılışlar").fill("Mobil Doner");
  await page.getByLabel("Doğru bilgi kartı").fill("Her gün 10:00-02:00 açığız. Paket servis var.");
  await noOverflow(page); await shot(page, "05f-isletme-bilgileri");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByRole("heading", { name: "Yapılacak" })).toBeVisible();
  await expect(page.getByText("Markaya web sitesi ekleyin")).toBeHidden();
  const step = page.getByRole("button", { name: /Adım adım yap/ }).first();
  if (await step.count()) {
    await step.click();
    await expect(page.getByText(/görevden 0 tanesi bitti/)).toBeVisible();
    await page.locator("article.card input[type=checkbox]").first().check();
    await expect(page.getByText(/görevden 1 tanesi bitti/)).toBeVisible();
  } else {
    await page.getByRole("tab", { name: "Yapılan" }).click();
  }
  await page.getByRole("button", { name: "Yaptığım bir işi ekle" }).click();
  await page.getByLabel("Yaptığınız iş").fill("Menüye fiyat ekledik");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Menüye fiyat ekledik")).toBeVisible();
  await expect(page.getByText(/öncesinde ölçüm yok|sonraki ölçüm bekleniyor/).first()).toBeVisible();
  await noOverflow(page); await shot(page, "05d-yaptiklarim");
  await page.getByRole("tab", { name: "İçerik" }).click();
  await expect(page.getByText("İçerik planları ücretli paketlerde açık.")).toBeVisible();
  await page.getByRole("tab", { name: "Site" }).click();
  await expect(page.getByRole("button", { name: "Siteyi şimdi kontrol et" })).toBeVisible();
  await noOverflow(page); await shot(page, "05e-site");

  await nav.getByRole("link", { name: "Diğer" }).click();
  await expect(page.getByRole("heading", { name: "Diğer" })).toBeVisible();
  await noOverflow(page); await shot(page, "06a-diger");
  await page.getByRole("button", { name: /^Ürünler/ }).click();
  await expect(page.getByRole("heading", { name: "Ürünler" })).toBeVisible();
  await page.getByRole("button", { name: "Ürün ekle" }).click();
  await page.getByLabel("Ürün adı").fill("Karışık döner");
  await page.getByLabel("Doğru bilgiler").fill("200 gram et. Lavaş arası. Paket serviste de var.");
  await page.getByRole("button", { name: "Ekle", exact: true }).click();
  await page.getByRole("button", { name: /Karışık döner/ }).click();
  await expect(page.getByRole("heading", { name: "Karışık döner" })).toBeVisible();
  await expect(page.getByText("Bilgileri doğru mu?")).toBeVisible();
  await page.getByRole("button", { name: "Rakip ürün ekle" }).click();
  await page.getByLabel("Rakip ürün adı").fill("Tavuk döner");
  await page.getByRole("button", { name: "Ekle", exact: true }).click();
  await expect(page.getByText("Tavuk döner").first()).toBeVisible();
  await noOverflow(page); await shot(page, "07-urun");
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: /^Bilgi doğruluğu/ }).click();
  await expect(page.getByRole("heading", { name: "Bilgi doğruluğu", exact: true })).toBeVisible();
  await noOverflow(page); await shot(page, "08-dogruluk");
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: /^Kaynaklar/ }).click();
  await expect(page.getByRole("heading", { name: "Kaynaklar", exact: true })).toBeVisible();
  await noOverflow(page);
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: /^Ziyaretçiler/ }).click();
  await expect(page.getByText("Yapay zekâdan gelen ziyaretçi")).toBeVisible();
  await noOverflow(page); await shot(page, "09-trafik");
  await page.getByRole("button", { name: "Geri" }).click();

  await page.getByRole("button", { name: /^Bildirimler/ }).click();
  await expect(page.getByText("Ölçümleriniz")).toBeVisible();
  await expect(page.getByText("Ölçüm bitti", { exact: true })).toBeVisible();
  await shot(page, "06-bildirimler");
  await page.getByRole("button", { name: "Geri" }).click();

  await page.getByRole("button", { name: /^Hesabım/ }).click();
  await expect(page.getByText("mobil@ornek.test")).toBeVisible();
  await expect(page.getByText("Bu ayki kullanım", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Dil")).toBeVisible();
  await page.getByRole("button", { name: "Paketler ve ödeme" }).click();
  await expect(page.getByRole("heading", { name: "Paket", exact: true })).toBeVisible();
  await expect(page.getByText("Paketler şu an yüklenemedi.", { exact: false })).toBeVisible();
  await noOverflow(page); await shot(page, "10-paket");
  await page.getByRole("button", { name: "Geri" }).click();
  await page.getByRole("button", { name: "Şifre değiştir" }).click();
  await page.getByLabel("Yeni şifre", { exact: true }).fill("Yeni-Sifre-2026");
  await page.getByLabel("Yeni şifre (tekrar)").fill("Yeni-Sifre-2026");
  await page.getByRole("button", { name: "Şifreyi kaydet" }).click();
  await expect(page.getByText("Şifreniz değiştirildi.")).toBeVisible();
  await shot(page, "07-hesap");
  await page.getByRole("button", { name: "Hesabı sil" }).click();
  await page.getByRole("button", { name: "Hesabımı kalıcı olarak sil" }).click();
  await expect(page.getByRole("link", { name: "Başla" })).toBeVisible(); // silinen hesap hatırlanmaz
  expect(stack.sql(`select count(*) from auth.users where email = 'mobil@ornek.test'`).trim()).toBe("0");
});

test("Mobil: gerçek düzen (0089): hesap açan kişi ücretsiz ölçemez, soruları hazır olarak paketlere gider", async ({ page }) => {
  stack.sql("update plans set monthly_runs = 0 where id = 'free';");
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "Onaylıyorum, devam et" }).click();
    await page.getByRole("link", { name: "Başla" }).click();
    await page.getByLabel("İşletmenizin adı").fill("Paketsiz Diş");
    await page.getByLabel("Ne satıyorsunuz?").fill("diş hekimi");
    await page.getByRole("button", { name: "Devam et" }).click();
    await page.getByLabel("Şehir").fill("İzmir");
    await page.getByRole("button", { name: "Devam et" }).click();
    await expect(page.getByText("İzmir'de iyi bir diş hekimi önerir misin?")).toBeVisible();
    await expect(page.getByText("Siz paket seçmeden ödeme alınmaz.", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Devam et" }).click();
    await page.getByRole("link", { name: "E-posta ile devam et" }).click();
    await page.getByLabel("E-posta").fill("paketsiz@ornek.test");
    await page.getByLabel("Şifre (en az 8 karakter)").fill("Guclu-Sifre-2026");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Hesap aç" }).click();
    await expect(page.getByRole("heading", { name: "Paket", exact: true })).toBeVisible({ timeout: 30_000 });
    expect(stack.sql("select count(*) from runs r join brands b on b.id=r.brand_id where b.name='Paketsiz Diş'")).toBe("0");
    expect(stack.sql("select count(*) from prompts p join brands b on b.id=p.brand_id where b.name='Paketsiz Diş'")).toBe("5");
    await page.evaluate(() => { location.hash = "/olc"; });
    await expect(page.getByText("Ölçüm için bir paket gerekir.", { exact: false })).toBeVisible();
    await noOverflow(page); await shot(page, "20-paketsiz-olc");
    await page.getByRole("button", { name: "Paketleri gör" }).click();
    await expect(page.getByRole("heading", { name: "Paket", exact: true })).toBeVisible();
  } finally { stack.sql("update plans set monthly_runs = 4 where id = 'free';"); }
});
