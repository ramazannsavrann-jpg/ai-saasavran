// 22 Aralık: TruthGuard boşluk soruları, kaynak tavsiyesi, düzelme takibi, dil ve boş "doğrusu" düzeltmeleri. Örnekler gerçek kayıtlardan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { appendGapAnswer, buildTruthPrompt, gapQuestions, guessLang, nearbyLink, parseTruth, sourceAdvice, trackText, truthHistory, truthSummary, type TruthClaim } from "../src/truth.ts";
const yaz = (claims: object[]) => JSON.stringify({ claims });

test("başka dile çevrilen iddia yerine cevaptaki söz kullanılır", () => {
  const cevap = "The best phones to buy right now are the following and they are great for most people. Google Pixel 8 is one of the best value flagships.";
  for (const c of ["Google Pixel 8 jest przedstawiany jako jeden z najlepszych flagowców do kupienia obecnie.", "Samsung Galaxy Z Fold 5 được nêu là một trong những điện thoại gập tốt nhất.", "Google Pixel 8 wordt aanbevolen als een van de beste smartphones om nu te kopen.", "iPhone 15 Pro מוצגים כהמלצות"]) {
    const r = parseTruth(yaz([{ claim: c, status: "unverifiable", topic: "lineup", fact: "", quote: "Google Pixel 8 is one of the best value flagships." }]), cevap)!;
    assert.equal(r[0].claim, "Google Pixel 8 is one of the best value flagships.", c);
  }
  assert.match(buildTruthPrompt({ brand: "X", factCard: "k", answer: cevap }), /OUTPUT LANGUAGE for claim and fact: English/);
  assert.equal(guessLang("Philips 3000 Serisi haznesi 4,2 litredir ve çok geniş."), "tr");
});
test("doğrusu boş kalırsa karttan doldurulur; dayanak yoksa yanlış sayılmaz", () => {
  const kart = "Galaxy S26 Ultra en yeni amiral gemisidir. Galaxy A55 önceki nesil orta segmenttir.", cevap = "Samsung Galaxy A55 güncel orta segment model olarak öne çıkıyor.";
  const c = (claim: string) => parseTruth(yaz([{ claim, status: "outdated", topic: "lineup", fact: "", quote: "Samsung Galaxy A55 güncel orta segment" }]), cevap, kart)![0];
  assert.deepEqual([c("Galaxy A55 güncel model").status, c("Galaxy A55 güncel model").fact], ["outdated", "Galaxy A55 önceki nesil orta segmenttir."]);
  const y = parseTruth(yaz([{ claim: "Kargo ücretsiz", status: "wrong", fact: "", quote: "öne çıkıyor" }]), cevap, "Merkez: İstanbul.")![0];
  assert.equal(y.status, "unverifiable");
  const s = truthSummary([{ provider: "gemini", created_at: "2026-12-20", failed: false, prompt_id: "p", claims: [{ claim: "x", status: "outdated", fact: "", quote: "x" }] }]);
  assert.deepEqual([s.outdated, s.outdatedClaims.length, s.unverifiable], [0, 0, 1]);
});
test("yanlışın yanındaki kaynak bulunur, kendi siteyse önce kendi sayfası söylenir", () => {
  const cevap = "- **HD9257/80**: 4,2 litrelik haznesi var. ([philips.com.tr](https://www.philips.com.tr/c-p/HD9257_80?utm_source=openai))\n- Diğeri iyi. ([x.com](https://x.com/a))";
  assert.equal(nearbyLink(cevap, "4,2 litrelik haznesi"), "https://www.philips.com.tr/c-p/HD9257_80");
  assert.equal(nearbyLink("4,2 litre.\nhttps://a.com", "4,2 litre"), null, "başka satırın kaynağı alınmaz");
  const c = parseTruth(yaz([{ claim: "Haznesi 4,2 litredir", status: "wrong", fact: "5,6 litre", quote: "4,2 litrelik haznesi" }]), cevap, "HD9257/80: 5,6 litre")![0];
  assert.equal(sourceAdvice(c.src, "https://philips.com.tr", "tr")!.own, true);
  assert.match(sourceAdvice(c.src, "https://philips.com.tr", "tr")!.text, /Önce o sayfayı ve doğru bilgi kartınızı/);
  assert.match(sourceAdvice("https://epey.com/a", "philips.com.tr", "tr")!.text, /epey\.com.*düzeltmelerini isteyin/);
  assert.equal(sourceAdvice(undefined, "philips.com.tr", "tr"), null);
});
test("en çok tekrarlanan boşluk soru olur; cevabı marka yazar", () => {
  const q = gapQuestions([{ claim: "Arçelik 2 yıl garanti veriyor", topic: "support", count: 6 }, { claim: "Garanti süresi 3 yıldır", topic: "support", count: 3 }, { claim: "Fiyatı 20.000 TL", topic: "price", count: 4 }, { claim: "Merkezi İstanbul'da", topic: "company", count: 1 }, { claim: "Garanti BBVA kartı", topic: "other", count: 9 }], "tr");
  assert.deepEqual(q.map((x) => [x.key, x.count]), [["warranty", 9], ["price", 4]]);
  assert.equal(q[0].question, "Yapay zekâlar garantinizi 9 kez anlattı. Doğrusu nedir?");
  assert.equal(appendGapAnswer("- Merkez: İzmir.", "Garanti", " 3 yıl. "), "- Merkez: İzmir.\n- Garanti: 3 yıl.");
  assert.equal(appendGapAnswer("k", "Garanti", " "), null);
  assert.equal(appendGapAnswer("k".repeat(4999), "Garanti", "3 yıl"), null);
});
test("düzelme takibi: sürüyor, son kontrolde yok, düzeldi", () => {
  const kart = "HD9257/80 haznesi 5,6 litre.", y: TruthClaim = { claim: "HD9257/80 haznesi 4,2 litredir", status: "wrong", fact: "HD9257/80 haznesi 5,6 litre", quote: "4,2" };
  const k = (gun: string, claims: TruthClaim[], prompt_id = "p1", failed = false) => ({ provider: "openai", created_at: `2026-12-${gun}T00:00:00Z`, failed, claims, prompt_id });
  const t = (cs: ReturnType<typeof k>[], c = kart) => truthHistory(cs, c)[0];
  const suren = t([k("01", [y]), k("08", [y]), k("22", [{ ...y, claim: "HD9257/80'in haznesi 4,2 litre" }])]);
  assert.equal(suren.state, "ongoing"); assert.equal(trackText(suren, "tr"), "3 haftadır sürüyor.");
  assert.equal(t([k("01", [y]), k("08", [])]).state, "not_seen");
  assert.equal(t([k("01", [y]), k("08", []), k("15", [], "p1", true)]).state, "not_seen", "başarısız kontrol temiz sayılmaz");
  const d = t([k("01", [y]), k("08", []), k("15", [])]);
  assert.equal(d.state, "fixed"); assert.equal(trackText(d, "tr"), "Düzeldi: son 2 kontrolde görülmedi.");
  assert.equal(t([k("01", [y]), k("01", [y], "p2"), k("08", []), k("15", [])]).state, "ongoing", "öbür soruda sürüyor olabilir");
  assert.equal(t([k("01", [y]), k("08", []), k("15", [])], "Merkez: İstanbul."), undefined, "marka kartı değiştirdiyse düzeldi denmez");
});
