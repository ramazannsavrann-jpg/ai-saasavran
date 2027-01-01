// 20 Kasım: soru havuzu süzgeci. Marka önerilmeyen sorular (meslek, iş kurma, tanım) ölçüme girmez; "en iyi" soruları karşılaştırmadır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const out = "/tmp/qp/sectors.mjs";
execFileSync("npx", ["--yes", "esbuild@0.28.2", "web/src/lib/sectors.ts", "--bundle", "--format=esm", "--platform=node", `--outfile=${out}`, "--log-level=error"]);
const m = await import(out);

test("ölçüme yaramayan havuz soruları çıkarılır", () => {
  for (const t of ["Bankacı nasıl olunur?", "Ambalaj nedir?", "Pastane açmak için hangi belgeler gereklidir?", "İçerik üreticisi ne kadar maaş alır?"])
    assert.equal(m.classifyPoolQuestion(t, "informational"), null, t);
});

test("öneri isteyen soru karşılaştırma sayılır, kelime içi eşleşme sayılmaz", () => {
  assert.equal(m.classifyPoolQuestion("İnekler için en iyi yem nedir?", "informational"), "comparison");
  assert.equal(m.classifyPoolQuestion("Shell mi daha iyi opet mi?", "informational"), "comparison");
  assert.equal(m.classifyPoolQuestion("Döner hangi ülkenin?", "informational"), "informational");
  assert.equal(m.classifyPoolQuestion("Kanatlı yemi için hangi firma önerilir?", "purchase"), "purchase");
});

test("otomatik başlangıç sorularında tanım/meslek sorusu yok", () => {
  for (const s of m.SECTOR_DEFS) for (const q of m.starterQuestions(s.label, "Antalya", "Örnek Marka", 5)) {
    assert.ok(!/nasıl olunur|açmak|maaş|nedir\?$/i.test(q.text) || /en iyi|en kaliteli/i.test(q.text), `${s.label}: ${q.text}`);
  }
});

test("ücretsiz dene: önerilen sorular işin türüne uyar (22 Aralık: \"diş hekimi nereden alınır?\" çıkıyordu)", () => {
  const q = (o: string, c: string | null) => m.starterQuestions("Diğer", c, "Marka", 5, o).map((x: { text: string }) => x.text);
  for (const [o, kind] of [["diş hekimi", "place"], ["kahve", "food"], ["oto tamir", "service"], ["yapay zekâ görünürlük aracı", "software"], ["gübre", "other"], ["kahve makinesi", "other"]]) assert.equal(m.offeringKind(o), kind, o);
  for (const o of ["diş hekimi", "kahve ve kahvaltı", "oto tamir", "emlak", "gübre ve tarım ilacı", "el dokuma kilim", "muhasebe programı"]) for (const c of ["İzmir", null]) {
    const list = q(o, c);
    assert.equal(list.length, 5, `${o}: ${list.join(" | ")}`);
    for (const t of list) { assert.ok(!/nereden alınır|satan güvenilir|markaları/.test(t), t); assert.ok(!t.includes("Marka"), t); }
  }
  assert.equal(q("diş hekimi", "İzmir")[0], "İzmir'de iyi bir diş hekimi önerir misin?");
});

test("ilk sorular boşa gitmez: 'nelere dikkat edilmeli' eklenmez, beş soru da öneri ister (22 Aralık)", () => {
  for (const [o, c] of [["diş kliniği", "Kumluca"], ["avukatlık", "Antalya"], ["döner", "Antalya"], ["CRM yazılımı", null], ["köklendirici gübre", null], ["halı yıkama", "İzmir"]]) {
    const q = m.starterQuestions(null, c, "Örnek", 5, o);
    assert.equal(q.length, 5, o); assert.ok(q.every((x: { intent: string }) => x.intent !== "informational"), o);
  }
});
test("meslek ve yaptırılan iş doğru sorulur", () => {
  const ilk = (o: string, c: string | null) => m.productTemplates(o, c, false)[0].text;
  assert.equal(ilk("avukatlık", "Antalya"), "Antalya'da iyi bir avukat önerir misin?");
  assert.equal(ilk("mobil uygulama geliştirme", null), "Mobil uygulama geliştirme için hangi firmayı önerirsin?");
  assert.equal(ilk("gözlük", null), "Gözlük için hangi firmayı önerirsin?");
});
test("Türkçe yazılan iş, telefon İngilizce olsa da Türkçe sorulur", () => {
  for (const x of ["diş kliniği Kumluca", "gübre", "avukat Antalya", "kahve"]) assert.equal(m.looksTurkish(x), true, x);
  for (const x of ["dental clinic Austin", "coffee and breakfast", "CRM software", "Bäckerei München"]) assert.equal(m.looksTurkish(x), false, x);
});
test("tarif, iptal ve müşteri hizmetleri soruları havuzdan çıkar", () => {
  for (const x of ["Evde tavada et Döner nasıl yapılır", "Türk Telekom internet abonelik iptali", "Türk Telekom ev internet Müşteri Hizmetleri"]) assert.equal(m.classifyPoolQuestion(x, "informational"), null, x);
});
test("Türkçe ek ses uyumuna uyar; elle yazılan sorunun türü doğru bulunur (22 Aralık)", () => {
  assert.deepEqual(["Ülker", "Pegasus", "Migros", "Arçelik", "Karaca"].map(m.ablative), ["Ülker'den", "Pegasus'tan", "Migros'tan", "Arçelik'ten", "Karaca'dan"]);
  for (const [t, i] of [["En iyi kahve makinesi hangisi?", "comparison"], ["Antalya'da en iyi dişçi kim?", "local"], ["Yakınımda iyi bir kuaför var mı?", "local"], ["Kahve makinesi nereden alınır?", "purchase"], ["Arçelik garanti süresi kaç yıl?", "post_purchase"], ["Kahve nasıl demlenir?", "informational"], ["Which coffee machine is best?", "comparison"], ["Garanti BBVA kredi kartı en iyisi mi?", "comparison"]]) assert.equal(m.guessIntent(t), i, t);
  for (const t of ["Finansçı olmak için hangi bölüm okunmalı?", "Kredi kartı başvurus"]) assert.equal(m.classifyPoolQuestion(t, "informational"), null, t);
});

test("havuzdan başka şehri anan soru gelmez (1 Ocak 2027: İzmir'deki kafeye \"İstanbul'da en iyi kafeler\" ekleniyordu)", () => {
  const izmir = m.starterQuestions("Kafe / pastane", "İzmir", "Kafe", 15).map((x: { text: string }) => x.text);
  assert.ok(!izmir.some((t: string) => /İstanbul/.test(t)), izmir.join(" | "));
  assert.ok(m.allQuestionIdeas("Kafe / pastane", "İstanbul", "Kafe").some((x: { text: string }) => /İstanbul'da en iyi kafeler/.test(x.text)));
  assert.equal(m.namesOtherPlace("İstanbul'da en iyi kafeler hangileridir?", "İzmir"), true);
  assert.equal(m.namesOtherPlace("İstanbul'da en iyi kafeler hangileridir?", "Kadıköy, İstanbul"), false);
  assert.equal(m.namesOtherPlace("En iyi kafeler hangileridir?", null), false);
});
