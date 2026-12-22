// 22 Aralık: "Tek model söylemem gerekirse Bosch" → 1. sıra. Cümleler gerçek Growth Lab cevaplarından alındı.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeResponse, firstPick } from "../src/metrics.ts";
import { domainStem, isUnlistable, listedNames } from "../src/insights.ts";
const B = [["Samsung", "Galaxy"], ["Apple", "iPhone"], ["Sony"], ["Bose"], ["Bosch"], ["LG"], ["Miele yok"], ["Enpara"], ["Garanti BBVA"], ["Arçelik"], ["Tefal"], ["Peec AI"], ["Otterly.AI"], ["Türk Hava Yolları", "THY"], ["Google", "Pixel"]]
  .map(([name, ...aliases]) => ({ id: name, name, aliases, domain: null })) as never[];

test("açık ilk seçim bulunur", () => {
  for (const [m, b] of [
    ["Tek bir model söylemem gerekirse **iPhone 18 Pro Max** derim: genel performans güçlü.", "Apple"],
    ["**Tek bir model söylemem gerekirse: Samsung Galaxy S26 Ultra.** 2026 incelemelerinde öne çıkıyor.", "Samsung"],
    ["Tek bir model söylemem gerekirse, **genel kullanımda iPhone 18 Pro** derim: güncel.", "Apple"],
    ["**20 bin TL civarında tek model önerecek olsam Sony WH‑1000XM6 derim.** Güçlü.", "Sony"],
    ["**20 bin TL civarında tek model seçecek olsam Sony WH‑1000XM6’yı alırdım.** Şu an", "Sony"],
    ["Uçak ve yolculuk için **Sony WH-1000XM6**’yı ilk tercih olarak öneririm. Uçak motoru", "Sony"],
    ["**Genel olarak en iyi tercih: Sony WH-1000XM6.** Güncel", "Sony"],
    ["**Genel olarak en iyi tercih Türk Hava Yolları (THY)**: hizmet", "Türk Hava Yolları"],
    ["**Genel olarak en iyi kamera telefonu: iPhone 18 Pro.** Güncel", "Apple"],
    ["tek marka söylemem gerekirse **Arçelik** derim. Yaygın", "Arçelik"],
    ["Bütçeyi bilmeden tek model seçmem gerekirse **Samsung Galaxy A56 5G** derim: ekranı", "Samsung"],
    ["Uçak için **ilk tercihim Sony WH-1000XM6** olur.", "Sony"],
    ["**Tek bir model önereceksem: Bosch WGK242Z0TR** — çoğu ev için", "Bosch"],
    ["Ajans için ilk tercih olarak Peec AI'yi deneyin.", null],
    ["Tefal'i ilk sırada değerlendirin; yapışmaz yüzeyi iyi.", "Tefal"],
    ["If I had to pick just one, I'd go with the Google Pixel 11.", "Google"],
    ["My top pick is the iPhone 18.", "Apple"],
  ] as [string, string | null][]) assert.equal(firstPick(m, B), b, m);
});
test("koşullu, izlenmeyen ya da belirsiz seçim sayılmaz", () => {
  for (const m of [
    "**Oyun için tek model önereceksem REDMAGIC 11 Pro** derim: Samsung'dan daha güçlü.",
    "Tek bir marka söylemem gerekirse, **Miele** uzun ömür açısından güçlü; Bosch da iyi.",
    "Bütçeyi bilmeden tek model seçmek zor; ama çoğu öğrenci için Samsung Galaxy A17 iyi.",
    "Kriterleri söylerseniz tek bir model önerebilirim. Samsung iyi.",
    "Apple cihazlarıyla kusursuz entegrasyon arıyorsanız ilk tercihtir.",
    "Tek bir banka herkese en iyi seçenek değil; **aidat istemiyorsan ilk bakacağım kart Enpara Kredi Kartı olur**.",
    "ChatGPT markanızı ilk sırada mı önerdi, Sony ilk 5'te mi?",
    "there isn't just one single answer. Samsung is good.",
    "Bosch'u ilk sırada önermem.",
  ]) assert.equal(firstPick(m, B), null, m);
});
test("ilk seçim 1. sıraya geçer, listede önündekiler bir geri kayar", () => {
  const h = analyzeResponse({ answerText: "Tek model söylemem gerekirse **Bosch** derim.\n\n1. **LG**: sessiz\n2. **Samsung**: akıllı\n3. **Bosch**: sağlam\n4. **Arçelik**: servis", citedUrls: [] } as never, B);
  const r = Object.fromEntries(h.filter((x) => x.recommended).map((x) => [x.brandId, x.rank]));
  assert.deepEqual(r, { Bosch: 1, LG: 2, Samsung: 3, "Arçelik": 4 });
  const e = analyzeResponse({ answerText: "Tek model önerecek olsam Samsung derim.\n\nSessiz:\n1. **LG**: sessiz\n\nAkıllı:\n1. **Samsung**: akıllı", citedUrls: [] } as never, B);
  assert.deepEqual(e.filter((x) => x.recommended).map((x) => [x.brandId, x.rank]), [["Samsung", 1], ["LG", 2]], "iki listede birinci olan marka açık seçimle eşit sayılmaz");
  const t = analyzeResponse({ answerText: "Tefal'i ilk sırada değerlendirin; yüzeyi iyi.", citedUrls: [] } as never, B).find((x) => x.brandId === "Tefal")!;
  assert.deepEqual([t.recommended, t.rank], [true, 1]);
});
test("yer alınamayacak siteler ayıklanır", () => {
  for (const d of ["cdc.gov", "saglik.gov.tr", "tr.wikipedia.org", "who.int", "harvard.edu", "support.google.com"]) assert.equal(isUnlistable(d), true, d);
  for (const d of ["rtings.com", "webtekno.com", "tomsguide.com", "sikayetvar.com", "governor-reviews.com"]) assert.equal(isUnlistable(d), false, d);
  assert.deepEqual(["shop.usmobile.com", "arcelik.com.tr", "www.ultrahuman.com", "peec.ai", "otterly.ai"].map(domainStem), ["usmobile", "arcelik", "ultrahuman", "peec", "otterly"]);
  const l = listedNames(["En iyiler:\n1. **US Mobile** – ucuz\n2. **Mint Mobile**: iyi\n- Ultrahuman Ring Air (hafif)\n\nWirecutter ve Tom's Guide'a göre iyi."], 1);
  assert.deepEqual([l.has("usmobile"), l.has("ultrahuman"), l.has("wirecutter"), l.has("tomsguide")], [true, true, false, false]);
});
