// 13 Aralık tasarım yenilemesi: site ve web paneli telefon koyu modda olsa da açık zemin yeşil açılır;
// panelin alt menüsü uygulamayla aynı (Ana sayfa, Rapor, Ölç, Yapılacak, Diğer). Ekranlar tasarım dallarında
// ekran/<dal> dalına yazılır (ekran-goruntusu.yml). Önce: npm run build --prefix web
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { startStack } from "../scripts/stack/stack.mjs";

const SHOTS = "e2e/screenshots/mobil";
let stack: Awaited<ReturnType<typeof startStack>>;
test.describe.configure({ mode: "serial" });
test.use({ colorScheme: "dark" }); // telefon koyu modda: yine de açık görünmeli
test.beforeAll(async () => { mkdirSync(SHOTS, { recursive: true }); stack = await startStack({ quiet: true }); });
test.afterAll(async () => { await stack?.stop(); });

const shot = (page: Page, n: string, fullPage = false) => page.screenshot({ path: `${SHOTS}/${n}.png`, fullPage });
const bg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const light = (rgb: string) => { const [r, g, b] = rgb.match(/\d+/g)!.map(Number); return (r + g + b) / 3 > 200; };
const noOverflow = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test("site ana sayfası koyu modda da açık zemin; sonuç kartı uygulamadaki gibi", async ({ page }) => {
  await page.goto("/tr/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("markanız cevapta mı?");
  expect(light(await bg(page)), "sayfa zemini açık olmalı").toBe(true);
  const heroBg = await page.locator(".hero").evaluate((el) => getComputedStyle(el).backgroundImage + getComputedStyle(el).backgroundColor);
  expect(heroBg).not.toContain("11, 42, 36"); // eski koyu bant (#0B2A24) yok
  await expect(page.locator(".ac-result .big")).toContainText("10'da 9");
  await expect(page.locator(".dots li.on")).toHaveCount(9);
  await noOverflow(page);
  await page.waitForTimeout(1200); // noktalar ve çubuklar dolsun
  await shot(page, "site-01-ana-sayfa");
  await page.locator(".answer-card").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await shot(page, "site-02-sonuc-karti");
  await shot(page, "site-03-ana-sayfa-tam", true);
  await page.goto("/");
  await expect(page.locator(".ac-result .big")).toContainText("9 in 10");
  expect(light(await bg(page))).toBe(true);
});

test("web paneli: açık tema, uygulamayla aynı alt menü, Diğer sayfası", async ({ page }) => {
  await page.goto("/kayit");
  expect(light(await bg(page)), "giriş sayfası açık olmalı").toBe(true);
  await page.getByLabel("E-posta").fill("tema@ornek.test");
  await page.getByLabel("Şifre").fill("Guclu-Sifre-2026");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Hesap oluştur" }).click();
  await page.getByLabel("İşletme adı").fill("Lezzet Durağı");
  await page.getByRole("button", { name: "Çalışma alanını oluştur" }).click();
  await page.getByLabel("Marka adı").fill("Lezzet Durağı Döner");
  await page.getByLabel("Şehir veya ilçe").fill("Antalya");
  await page.getByRole("button", { name: "Markayı ekle" }).click();
  await expect(page.getByRole("heading", { name: "Lezzet Durağı Döner" })).toBeVisible();
  expect(light(await bg(page)), "panel açık olmalı").toBe(true);

  const nav = page.getByRole("navigation", { name: "Alt menü" });
  for (const n of ["Ana sayfa", "Rapor", "Ölç", "Yapılacak", "Diğer"]) await expect(nav.getByRole("link", { name: n })).toBeVisible();
  await expect(nav.getByRole("link")).toHaveCount(5);
  await expect(nav.getByRole("link", { name: "Rapor" })).toHaveAttribute("aria-current", "page");
  await noOverflow(page);
  await shot(page, "site-04-panel-marka");

  // Ölç: ölçüm düğmesine gider
  await nav.getByRole("link", { name: "Ölç" }).click();
  await expect(nav.getByRole("link", { name: "Ölç" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#olc")).toBeInViewport();
  await page.waitForTimeout(600);
  await shot(page, "site-05-panel-olc");

  // Yapılacak
  await nav.getByRole("link", { name: "Yapılacak" }).click();
  await expect(page.getByRole("tab", { name: "Yapılacak" })).toHaveAttribute("aria-selected", "true");
  await expect(nav.getByRole("link", { name: "Yapılacak" })).toHaveAttribute("aria-current", "page");

  // Ana sayfa (panel)
  await nav.getByRole("link", { name: "Ana sayfa" }).click();
  await expect(page).toHaveURL(/\/panel$/);
  await noOverflow(page);
  await shot(page, "site-06-panel-ana");

  // Rapor son açılan markaya gider
  await nav.getByRole("link", { name: "Rapor" }).click();
  await expect(page.getByRole("heading", { name: "Lezzet Durağı Döner" })).toBeVisible();

  // Diğer
  await nav.getByRole("link", { name: "Diğer" }).click();
  await expect(page.getByRole("heading", { name: "Diğer" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ürünler ve bilgi doğruluğu/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Hesabım/ })).toBeVisible();
  await noOverflow(page);
  await shot(page, "site-07-diger");
  await page.getByRole("link", { name: /Ürün durumu/ }).click();
  await expect(page.getByText("gerçek müşteri kullanımına hazır değildir")).toBeVisible();
  await expect(nav.getByRole("link", { name: "Diğer" })).toHaveAttribute("aria-current", "page");
});

// Önce/sonra karşılaştırması (13 Aralık, sahibe göstermek için): canlı site (önce) ve bu dal (sonra),
// telefon ve masaüstü. Canlı siteye yalnız bakılır; erişilemezse "önce" ekranı atlanır.
test.describe("önce / sonra ekranları", () => {
  test.use({ colorScheme: "light" });

  test("masaüstü: bu dal (sonra)", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, baseURL: "http://127.0.0.1:54321", locale: "tr-TR", colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto("/tr/");
    await page.waitForTimeout(1500);
    await shot(page, "karsilastir-sonra-masaustu");
    await shot(page, "karsilastir-sonra-masaustu-tam", true);
    await ctx.close();
  });

  test("canlı site (önce): telefon ve masaüstü", async ({ browser }) => {
    for (const [ad, opts] of [
      ["telefon", { viewport: { width: 412, height: 839 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }],
      ["masaustu", { viewport: { width: 1366, height: 900 } }],
    ] as const) {
      const ctx = await browser.newContext({ ...opts, locale: "tr-TR", colorScheme: "light" });
      const page = await ctx.newPage();
      try {
        await page.goto("https://aisaasavran.com/tr/", { timeout: 30_000 });
      } catch {
        test.info().annotations.push({ type: "atlandı", description: "canlı siteye erişilemedi" });
        await ctx.close();
        continue;
      }
      await page.waitForTimeout(1500);
      await shot(page, `karsilastir-once-${ad}`);
      await ctx.close();
    }
  });
});
