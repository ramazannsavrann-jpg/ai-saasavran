// Bilgi kartı taslağı (1 Aralık): sitenin schema.org işletme bilgisinden; yapay zekâ ve tahmin yok.
import { test } from "node:test";
import assert from "node:assert/strict";
import { extractFactDraft, auditSite } from "../src/audit.ts";

const ld = (o: unknown) => `<html lang="tr"><head><title>Kafe Mavi – Antalya</title><script type="application/ld+json">${JSON.stringify(o)}</script></head><body>x</body></html>`;

test("LocalBusiness: ad, adres, telefon, saatler, fiyat aralığı satır satır", () => {
  const d = extractFactDraft(ld({ "@context": "https://schema.org", "@type": "CafeOrCoffeeShop", name: "Kafe Mavi", foundingDate: "2009",
    address: { "@type": "PostalAddress", streetAddress: "Atatürk Cd. 5", addressLocality: "Muratpaşa", addressRegion: "Antalya", addressCountry: "TR" },
    telephone: "+90 242 000 00 00", priceRange: "₺₺",
    openingHoursSpecification: [{ dayOfWeek: ["Monday", "Tuesday"], opens: "09:00", closes: "22:00" }, { dayOfWeek: "https://schema.org/Sunday", opens: "10:00", closes: "20:00" }] }), "tr")!;
  assert.match(d, /^İşletme adı: Kafe Mavi$/m);
  assert.match(d, /^Kuruluş: 2009$/m);
  assert.match(d, /^Adres: Atatürk Cd\. 5, Muratpaşa, Antalya, TR$/m);
  assert.match(d, /^Telefon: \+90 242 000 00 00$/m);
  assert.match(d, /^Çalışma saatleri: Pazartesi, Salı 09:00–22:00; Pazar 10:00–20:00$/m);
  assert.match(d, /^Fiyat aralığı: ₺₺$/m);
});

test("@graph içinde Organization, İngilizce etiketler, openingHours kısaltmaları", () => {
  const d = extractFactDraft(ld({ "@graph": [{ "@type": "WebSite", name: "x" }, { "@type": "Organization", name: "Acme", email: "mailto:hi@acme.test", openingHours: "Mo-Fr 09:00-17:00" }] }), "en")!;
  assert.equal(d, "Business name: Acme\nEmail: hi@acme.test\nOpening hours: Mon-Fri 09:00-17:00");
});

test("işletme bilgisi yoksa ya da yalnız ad varsa taslak yok; geçersiz JSON atlanır", () => {
  assert.equal(extractFactDraft("<html><body>yok</body></html>"), null);
  assert.equal(extractFactDraft(ld({ "@type": "Organization", name: "Yalnız Ad" })), null);
  assert.equal(extractFactDraft(`<script type="application/ld+json">{bozuk</script>`), null);
  assert.equal(extractFactDraft(ld({ "@type": "Organization", name: "<b>X</b>", description: "<p>Ne   yapıyoruz</p>" })), "İşletme adı: X\nNe yapıyoruz: Ne yapıyoruz");
});

test("auditSite taslağı sonuçta döndürür", async () => {
  const html = ld({ "@type": "Restaurant", name: "Kafe Mavi", telephone: "123" });
  const fetchFn = (async (url: string) => new Response(url.endsWith("/") ? html : "", { status: url.endsWith("/") ? 200 : 404 })) as typeof fetch;
  const r = await auditSite("kafemavi.test", ["Kafe Mavi"], fetchFn);
  assert.equal(r.factDraft, "İşletme adı: Kafe Mavi\nTelefon: 123");
});
