// AI SaaSavran — görünürlük metrikleri (LLM gerektirmeyen, deterministik çekirdek)
// Not: "recommended" kararı burada kural tabanlıdır (rules_v3: tam kelime eşleşmesi + liste/başlık + öneri ifadeleri). Belirsiz durumlar
// "ambiguous" olarak işaretlenir ve yalnızca bunlar ucuz bir LLM sınıflandırıcısına gider.

export interface BrandRef {
  id: string;
  name: string;
  aliases: string[];
  domain?: string; // ör. "aliusta.com.tr"
  /** Ürün gibi çok kelimeli adlarda ilk kelimeyle (çoğu zaman marka adı) tek başına eşleşmeyi kapatır. */
  exactOnly?: boolean;
}

export interface AIResponse {
  promptId: string;
  provider: string;
  answerText: string;
  citedUrls: string[];
}

export interface BrandHit {
  brandId: string;
  mentioned: boolean;
  recommended: boolean;
  ambiguous: boolean; // kurallar karar veremedi → LLM'e gönder
  cited: boolean;
  rank: number | null;
}

// Kelimeleri boşlukla ayırmayan yazılar (Çince, Japonca, Tayca, Laoca, Khmerce, Birmanca)
const NO_SPACE = "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}";
const NO_SPACE_FIRST = new RegExp(`^[${NO_SPACE}]`, "u");
const NO_SPACE_LAST = new RegExp(`[${NO_SPACE}]\\p{M}*$`, "u");
// Latin/rakam ile başka bir alfabe bitişik yazılmışsa araya boşluk konur: "推荐Apple手机" → "推荐 apple 手机", "Apple은" → "apple 은"
const SCRIPT_EDGE = /(?<=[a-z0-9])(?=(?!\p{Script=Latin})\p{L})|(?<=(?!\p{Script=Latin})\p{L}\p{M}*)(?=[a-z0-9])/gu;

/**
 * Büyük/küçük harf ve aksan normalizasyonu ("İ" → "i", "ı" → "i", "Ş" → "s"). Bütün alfabelerin harfleri korunur
 * (21 Aralık: yalnız a-z kaldığı için Яндекс, 华为, أرامكس, Σκλαβενίτης hiç bulunmuyordu).
 */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "") // Latin/Yunan/Kiril aksanları, Arapça hareke ve hemze, uzatma çizgisi
    .normalize("NFC") // Korece heceler ve Japonca ses işaretleri yeniden birleşir
    .replace(/ı/g, "i")
    .replace(/ς/g, "σ")
    .replace(/[^\p{L}\p{M}\p{Nd}\s.]|[ªº]/gu, " ")
    .replace(SCRIPT_EDGE, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hostOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return null;
  }
}

// Olumsuz bağlam: "X'ten uzak durun", "X önermiyorum", "X kapandı"
// 20 Kasım denetimi: "kapali", "sikayet", "avoid", "closed", "complaints" tek başına olumsuz değil ("kapalı havuz", "şikayet oranı düşük",
// "avoids hidden fees", "few complaints"); bu yüzden kalıp olarak aranır. Olumsuzluk yalnız markanın geçtiği CÜMLE PARÇASINDA geçerlidir.
const NEGATIVE = [
  "onermiyorum", "onermiyoruz", "onermem", "onerilmez", "tavsiye etmem", "tavsiye etmiyorum", "uzak durun", "kacinin", "kapandi",
  "kalici olarak kapali", "cok sikayet", "sikayetler var", "sikayet ediliyor", "sikayetleri var",
  "memnun degil", "not recommend", "don t recommend", "wouldn t recommend", "avoid it", "avoid this", "permanently closed", "has closed", "closed down",
  "many complaints", "lots of complaints", "frequent complaints",
  // 19 Kasım (pilot): güven sorusuna "dolandırıcılık şüphesi" cevabı önerildi sayılıyordu
  "dolandiricilik", "dolandirici", "supheli", "suphesi", "sahte", "guvenilir degil", "dikkatli olun", "dikkatli olmaniz", "dikkatli olunmasi",
  "scam", "fraud", "be careful", "not trustworthy", "untrustworthy",
  // 22 Aralık: kapanmış ya da hakkında bilgi bulunamayan marka listede geçse de önerilmiş sayılmaz
  "kapanmis", "faaliyetini durdur", "faaliyetine son", "faaliyet gostermiyor", "hizmet vermiyor", "bilgi bulamadim", "bilgi bulunamadi", "bilgiye ulasamadim", "bilgim yok",
  "no longer in business", "out of business", "ceased operations", "no longer operat", "couldn t find any information", "could not find any information", "couldn t find information", "no information available",
  // 1 Aralık denetimi: "pek tavsiye edilmez", "not a good choice" kaçıyordu
  "tavsiye edilmez", "tavsiye etmeyiz", "not a good choice", "not a good option", "isn t recommended",
];
// Dolandırıcılık kelimeleri koruma özelliği anlatılırken de geçer ("sahte sitelere karşı uyarır", "fraud protection"):
// cümle parçasında koruma bağlamı varsa ve olumsuzluk yalnız bu kelimelerden geliyorsa olumsuz sayılmaz (1 Aralık denetimi).
const FRAUD_WORDS = new Set(["dolandiricilik", "dolandirici", "supheli", "suphesi", "sahte", "scam", "fraud"]);
const PROTECT = /(karsi|koruma|korur|uyari|uyarir|bildirim|tespit|engelle|onle|protection|protect|alert|detection|detect|prevent|guard|monitor)/;
// Tek kelime olarak (sonrasında ek olmadan) geçerse olumsuz: "avoid" evet, "avoids/avoiding" hayır
const NEGATIVE_WORDS = /(^| )(avoid|kacinilmali|kacinilacaklar)( |$)/;
const isNegative = (normalizedClause: string) => {
  if (NEGATIVE_WORDS.test(normalizedClause)) return true;
  const hits = NEGATIVE.filter((w) => normalizedClause.includes(w));
  if (!hits.length) return false;
  return !(hits.every((w) => FRAUD_WORDS.has(w)) && PROTECT.test(normalizedClause));
};
// Olumsuz bölüm başlığı: altındaki liste maddeleri öneri sayılmaz ("Kaçınmanız gerekenler:", "Brands to avoid")
const NEGATIVE_HEADING = /(kacin|uzak dur|onermedig|tavsiye etmedig|dikkat edilmesi gereken|avoid|not recommend|steer clear|stay away)/;
// "Masraflardan kaçınmak için öneriler", "How to avoid fees": başlık olumsuz değil, altındaki maddeler öneri olabilir (1 Aralık denetimi)
const NEGATIVE_HEADING_EXCEPT = /(kacinmak icin|kacinmanin yol|kacinma yol|kacinabilirsiniz|how to avoid|ways to avoid|tips to avoid|to avoid (?:fees|charges|costs|mistakes|scams|delays))/;
// Kaynak listesi başlığı: altındaki maddeler öneri değil, yalnız anılmadır ("Kaynaklar:", "Sources:")
const SOURCE_HEADING = /^(kaynaklar|kaynakca|kaynak|referanslar|sources|source|references|citations)$/;
// Yan bölüm başlığı: "Diğer markaların durumu", "Other brands", "Honorable mention". Altındaki madde tek başına öneri sayılmaz
// (27 Kasım Samsung incelemesi: "Google ve Samsung kadar istikrarlı değiller" diyen Oppo maddesi önerildi sayılıyordu).
// Bu maddeler belirsiz kabul edilir; açık öneri cümlesi varsa yine önerilir.
const SIDE_HEADING = /(diger markalar|diger marka|diger ureticiler|diger uretici|other brands|other manufacturers|honou?rable mentions?|mansiyon)/;
// "X yerine Y" / "instead of X" / "rather than X": X önerilmiyor
const insteadOf = (normalizedSentence: string, needle: string) =>
  normalizedSentence.includes(`${needle} yerine`) || normalizedSentence.includes(`instead of ${needle}`) || normalizedSentence.includes(`rather than ${needle}`);
// Cümleyi parçalara böl: noktalı virgül, tire, "ama/fakat/ancak/but/however/while"
// (ham metinde bölünür; normalize noktalama işaretlerini sildiği için önce bölünür, sonra her parça normalize edilir)
// 1 Aralık: önce cümlelere bölünür; "Enpara iyi. Akbank kapandı." cümlesinde olumsuzluk Enpara'ya sızmasın
const CLAUSE_SPLIT = /[;,，；،؛]|\s[-—–]\s|\s(?:ama|fakat|ancak|lakin|but|however|while|whereas)\s/i;
const clauses = (rawLine: string) => sentences(rawLine).flatMap((s) => s.split(CLAUSE_SPLIT));
// Liste maddesinin başı ("2. Akbank – …", "- **Akbank**: …"): maddenin geri kalanı bu markayı anlatır
const ITEM_HEAD = /\s[-—–]\s|:\s|：/;

// Türkçe çekim ekleri (normalize edilmiş hâlde): "Garantinin", "Akbanka", "Enparadan", "Migroslar"
const TR_SUFFIX = /^(?:y?[iu]|[nsy]?[iu]n|y?[ae]|[dt][ae]n?|l[ae]r(?:[iu]n?)?|l[iu]|s[iu]|y?l[ae]|ki|c[ae])$/;

// Diğer dillerin çekim ekleri (normalize edilmiş hâlde, yalnız en az 4 harfli ad; Korece en az 2 hece)
const CYR_SUFFIX = /^(?:а|у|ом|е|ы|и|ов|ам|ами|ах|ой|ою|ю|я|ем|ью)$/;
const KO_PARTICLE = /^(?:은|는|이|가|을|를|의|에|와|과|도|로|으로|에서|만|이나|나|보다|부터|까지|에게|입니다|이다)$/;
// Arapçada bağlaç ve edatlar kelimeye bitişir: "وأرامكس", "بأرامكس", "لأرامكس"
const AR_PREFIX = /^[وف]?[بلك]?(?:ال)?$/;
const isArabic = (s: string) => /^\p{Script=Arabic}/u.test(s);
const isKatakana = (s: string) => /^[\p{Script=Katakana}ー]+$/u.test(s);

/**
 * Normalize edilmiş metinde marka adı tam kelime olarak geçiyor mu? (rules_v3)
 * Kabul: tam kelime ("akbank"), alan adı ("akbank.com.tr"), ya da en az 4 harfli adın Türkçe ekli hâli ("garantinin").
 * Ret: başka bir kelimenin başı ("Ada" ≠ "Adalet", "Nova" ≠ "Novartis").
 * Boşluksuz yazılan dillerde (Çince, Japonca, Tayca…) kelime sınırı aranmaz; yalnız katakana ad daha uzun bir katakana
 * kelimenin parçasıysa sayılmaz ("アップル" ≠ "アップルパイ").
 */
export function hasName(normalizedText: string, needle: string): boolean {
  if (!needle) return false;
  const t = ` ${normalizedText} `;
  const freeLeft = NO_SPACE_FIRST.test(needle), freeRight = NO_SPACE_LAST.test(needle);
  const kata = isKatakana(needle), arabic = isArabic(needle);
  for (let i = t.indexOf(needle); i >= 0; i = t.indexOf(needle, i + 1)) {
    const end = i + needle.length;
    if (kata && (isKatakana(t[i - 1]) || isKatakana(t[end]))) continue;
    if (!freeLeft && t[i - 1] !== " " && !(arabic && AR_PREFIX.test(t.slice(t.lastIndexOf(" ", i - 1) + 1, i)))) continue;
    if (freeRight) return true;
    const rest = t.slice(end, t.indexOf(" ", end)).replace(/\.+$/, "");
    if (rest === "" || rest.startsWith(".")) return true;
    if (needle.length >= 4 && (TR_SUFFIX.test(rest) || (/\p{Script=Cyrillic}$/u.test(needle) && CYR_SUFFIX.test(rest)))) return true;
    if (needle.length >= 2 && /\p{Script=Hangul}$/u.test(needle) && KO_PARTICLE.test(rest)) return true;
  }
  // Yunanca: "Σκλαβενίτης" → "Σκλαβενίτη" (son σ düşer)
  if (needle.length >= 6 && /\p{Script=Greek}σ$/u.test(needle)) return t.includes(` ${needle.slice(0, -1)} `) || t.includes(` ${needle.slice(0, -1)}.`);
  return false;
}

// ---- Karşıtlıkla dışlama: "X değil, Y", "not X but Y", "Y, not X" (21 Aralık) ----
// Olumsuz DEĞİL: "Sadece X değil, Y de", "not only X", "X değil mi?", "en ucuzu X değil" (başka bir özellik).
const CONTRAST_SUFFIX = "(?: ?(?:y?[iu]|[nsy]?[iu]n|y?[ae]|[dt][ae]n?|l[ae]r(?:[iu]n?)?|y?l[ae]))?";
const NOT_EXCLUSION_TR = /(?:^| )(?:sadece|yalniz|yalnizca|sirf|tek|bir tek)(?: |$)/;
const OTHER_SUPERLATIVE_TR = /(?:^| )en (?!iyi|dogru|mantikli|uygun|guvenilir|cok onerilen)\p{L}+/u;
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Cümle parçasında ad doğrudan dışlanıyor mu? names: bu markanın adları; all: izlenen bütün adlar ("X ve Z değil, Y"). */
function contrastExcluded(rawClause: string, names: string[], all: string[]): boolean {
  const c = normalize(rawClause);
  const any = all.map(reEsc).join("|");
  for (const n of names) {
    const e = reEsc(n);
    const tr = c.match(new RegExp(`(?:^| )${e}${CONTRAST_SUFFIX}(?: (?:ve|veya|ya da|ile) (?:${any})${CONTRAST_SUFFIX})* degil(?:dir)?(?= |\\.|$)(?! mi(?: |\\.|$))(?! (?:sadece|yalniz|yalnizca|sirf))`));
    if (tr) {
      const before = c.slice(0, tr.index);
      if (!NOT_EXCLUSION_TR.test(before) && !OTHER_SUPERLATIVE_TR.test(before)) return true;
    }
    const en = c.match(new RegExp(`(?:^| )not (?:the |a |an )?(?:(?:${any}) (?:or|and|nor) )*${e}(?= |\\.|$)(?! (?:s|alone|only|just)(?: |\\.|$))`));
    if (en && !/(?:^| )(?:why|or|if|whether)$/.test(c.slice(0, en.index))) return true;
  }
  return false;
}

// Markdown tablo satırı ("| **Otterly.AI** | … |"). Ayraç satırı ve başlık satırı (ayraçtan önceki) madde sayılmaz.
// 1 Aralık denetimi: 1.031 LLM etiketli anılmada kaçan önerilerin önemli kısmı tablo satırlarındaydı.
const TABLE_ROW = /^\s*\|/;
const TABLE_SEP = /^\s*\|?\s*:?-{3,}/;
/** Tablo gövde satırlarının indeksleri ve ilk hücreleri */
function tableBody(lines: string[]): Map<number, { head: string; rest: string }> {
  const out = new Map<number, { head: string; rest: string }>();
  lines.forEach((l, i) => {
    if (!TABLE_ROW.test(l) || TABLE_SEP.test(l) || (i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]))) return;
    const cells = l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|");
    if (cells.length < 2) return;
    out.set(i, { head: cells[0], rest: cells.slice(1).join(" ; ") });
  });
  return out;
}

// Satır başı listeleme ("1. X", "- X", "**X**", "### X") → öneri listesi işareti
const LIST_LINE = /^\s*(\d+[.)、]|[-*•]\s|\*\*|#{2,4}\s)/;

// Öneri ifadeleri (rules_v2): aynı cümlede marka + bu ifade → öneri sayılır
const RECOMMEND_CUES = [
  "oneririm", "oneriyorum", "oneririz", "tavsiye ederim", "tavsiye ediyorum", "tek bir isim", "tek isim",
  "onereceksem", "onerecek olsam", "tavsiyem", "onerim", "derim", "secerdim", "tercih ederdim",
  "en iyi secenek", "en iyi tercih", "en guclu secenek", "ilk tercih", "one cikiyor", "one cikan", "en cok onerilen",
  "i recommend", "i d recommend", "best option", "top pick", "my pick",
];

// Marka adının ilk kelimesi tek başına geçtiğinde de (büyük harfle) markayı yakala: "Garanti Bonus" → Garanti BBVA.
// Yaygın kelimeler hariç (yanlış eşleşmeyi önlemek için).
const COMMON_FIRST_WORDS = new Set([
  "yeni", "usta", "büyük", "küçük", "merkez", "türk", "türkiye", "ilk", "en", "iyi", "ana", "hızlı", "güzel", "altın", "yıldız",
  "best", "the", "new", "first", "smart", "super", "global", "best", "open", "google",
]);
const COMMON_ACRONYMS = new Set(["SEO", "CRM", "API", "USA", "GPS", "LED", "USB", "SUV", "PDF", "ERP", "SMS", "VPN", "CEO", "B2B", "FAQ", "APP", "WEB", "NEW", "THE", "BIG", "TOP", "PRO"]);
function firstWordPattern(name: string): RegExp | null {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return null;
  const w = words[0];
  // Kısa ilk kelime ancak tamamen BÜYÜK harfse ve metinde de büyük harfle geçiyorsa sayılır: "ONE Condoms" ← "ONE UltraFeel" (18 Kasım)
  // "AI", "SEO", "TV" gibi yaygın kısaltmalar asla tek başına markaya sayılmaz ("AI SaaSavran" her "AI" kelimesinde sayılıyordu, 18 Kasım)
  const shortCaps = w.length === 3 && /^\p{Lu}+$/u.test(w) && !COMMON_ACRONYMS.has(w);
  if ((w.length < 4 && !shortCaps) || COMMON_FIRST_WORDS.has(w.toLocaleLowerCase("tr-TR"))) return null;
  if (w[0] !== w[0].toLocaleUpperCase("tr-TR")) return null;
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${esc}(?=$|[^\\p{L}\\p{N}]|'|’)`, "u");
}

/**
 * "parent:LifeStyles" / "üst:LifeStyles" biçimindeki takma ad üst şirket adıdır: rakip birleştirmede kullanılır ama
 * anılma/önerilme sayımına girmez (üst şirket adı alt markayı şişirmesin; 18 Kasım denetimi).
 */
export const isParentAlias = (a: string) => /^(parent|üst|ust):/i.test(a.trim());
export const countableAliases = (aliases: string[]) => aliases.filter((a) => !isParentAlias(a));

/**
 * Yaygın kelime olan tek kelimelik marka adları ("Ring", "Visible", "Target", "One") yalnız büyük harfle başlıyorsa sayılır:
 * "ring light" ya da "visible results" markaya sayılmaz.
 */
const COMMON_WORD_NAMES = new Set([
  "ring", "visible", "target", "one", "nest", "echo", "edge", "dove", "tide", "gap", "shell", "orange", "mint", "glow", "bloom",
  "pure", "honest", "fit", "life", "go", "open", "smart", "simple", "chime", "current", "notion", "slack", "square", "stripe",
  // Türkçe gündelik kelime olan marka adları/takma adları (20 Kasım): "2 yıl garantili" Garanti BBVA değildir
  "garanti", "getir", "sahibinden", "tamam", "evim", "ikinci", "dost",
]);
function commonWordCaps(name: string): RegExp | null {
  const w = name.trim();
  if (w.includes(" ") || !COMMON_WORD_NAMES.has(w.toLocaleLowerCase("tr-TR"))) return null;
  const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cap = esc[0].toLocaleUpperCase("tr-TR") + esc.slice(1);
  // Türkçe çekim ekleri kabul ("Garantinin", "Garantiye"), "-li/-lı" (garantili = garanti içeren) ve "-siz" hariç
  const suffix = "(?:y?[ıiuü]|[nsy]?[ıiuü]n|y?[ae]|[dt][ae]n?|l[ae]r\\p{L}*|s[ıiuü]|ki|c[ae])";
  return new RegExp(`(^|[^\\p{L}\\p{N}])(${cap}|${esc.toLocaleUpperCase("tr-TR")})(?=$|[^\\p{L}\\p{N}]|'|’|${suffix}(?:$|[^\\p{L}\\p{N}]))`, "u");
}

function sentences(line: string): string[] {
  return line.split(/(?<=[!?])\s+|(?<=[。！？؟])|(?<=[\p{L})\]*][.])\s+/u).filter(Boolean);
}

/** Adın aranacak yazılışları (22 Aralık): "DenizBank" → "deniz bank", "A101" → "a 101", "Deniz Bank" → "denizbank".
 *  Yalnız büyük harf ya da harf/rakam sınırından ayrılır; gündelik kelimeyle başlayan ("OnePlus" → "one plus") ayrılmaz. */
function nameForms(name: string): string[] {
  const raw = name.trim(), out = [normalize(raw)];
  // Kesme işareti: "McDonald's" ↔ "McDonalds", "Domino's Pizza" ↔ "Dominos Pizza"
  if (/['’`´]/.test(raw)) out.push(normalize(raw.replace(/['’`´]/g, "")));
  else if (/^\p{L}{5,}s$/u.test(raw)) out.push(normalize(`${raw.slice(0, -1)}'s`));
  const camel = raw.match(/^(\p{Lu}\p{Ll}{2,})(\p{Lu}\p{L}{2,})$/u), digit = raw.match(/^(\p{L}+)(\d{2,})$/u), two = raw.match(/^(\p{L}{3,})[ -](\p{L}{3,})$/u), dig2 = raw.match(/^(\p{L}+)[ -](\d{2,})$/u);
  const p = camel ?? digit;
  if (p && !COMMON_WORD_NAMES.has(p[1].toLocaleLowerCase("tr-TR"))) out.push(normalize(`${p[1]} ${p[2]}`));
  const j = two ?? dig2;
  if (j) out.push(normalize(j[1] + j[2]));
  return [...new Set(out)];
}

/** Marka adı / takma adları metinde geçiyor mu? Peec yöntemi: yalnız tam ad ve tanımlı takma adlar sayılır;
 *  çok kelimeli adın ilk kelimesi tek başına marka sayılmaz ("Seattle", "Garanti" gibi). */
function brandMatcher(b: BrandRef): (text: string) => boolean {
  const caps = commonWordCaps(b.name);
  const aliasCaps = countableAliases(b.aliases).map(commonWordCaps).filter((x): x is RegExp => !!x);
  const needles = [...(caps ? [] : [b.name]), ...countableAliases(b.aliases).filter((a) => !commonWordCaps(a))].flatMap(nameForms).filter((n) => n.length >= 2);
  return (text: string) => {
    const t = normalize(text);
    return needles.some((n) => hasName(t, n)) || (!!caps && caps.test(text)) || aliasCaps.some((r) => r.test(text));
  };
}

/** opts.question: soru metni. Marka adı sorunun kendisinde geçiyorsa ("X güvenilir mi?") cevap zaten markayı anlatır;
 *  bu durumda "önerildi" yalnız açık öneri cümlesiyle sayılır (liste/başlık satırı yetmez). 19 Kasım pilot bulgusu. */
export function analyzeResponse(resp: AIResponse, brands: BrandRef[], opts: { question?: string | null } = {}): BrandHit[] {
  const lines = resp.answerText.split(/\n+/);
  const table = tableBody(lines);
  const rowByLine = new Map([...table].map(([i, r]) => [lines[i], r]));

  const matchers = brands.map((b) => brandMatcher(b));
  const namesOf = (b: BrandRef) => [b.name, ...countableAliases(b.aliases)].flatMap(nameForms).filter((n) => n.length >= 2);
  const allNames = brands.flatMap(namesOf);
  const hits = brands.map((b, bi): BrandHit => {
    const containsBrand = matchers[bi];
    const otherBrand = (text: string) => matchers.some((m, j) => j !== bi && m(text));
    // Markanın başta olduğu liste maddesinde geri kalan olumsuz mu? ("2. Akbank – I don't recommend it")
    const itemNegative = (line: string) => {
      const row = rowByLine.get(line);
      if (row) return containsBrand(row.head) && !otherBrand(row.head) && clauses(row.rest).some((c) => !otherBrand(c) && isNegative(normalize(c)));
      if (!LIST_LINE.test(line)) return false;
      const m = line.match(ITEM_HEAD);
      if (!m || m.index === undefined) return false;
      const head = line.slice(0, m.index), rest = line.slice(m.index + m[0].length);
      return containsBrand(head) && !otherBrand(head) && clauses(rest).some((c) => !otherBrand(c) && isNegative(normalize(c)));
    };
    // Markanın geçtiği cümle parçası olumsuz mu? (aynı satırdaki başka markanın olumsuzluğu bulaşmaz)
    const clauseNegative = (line: string) => clauses(line).some((c) => containsBrand(c) && isNegative(normalize(c))) || itemNegative(line) ||
      [b.name, ...countableAliases(b.aliases)].flatMap(nameForms).some((n) => n.length >= 2 && insteadOf(normalize(line), n));

    // "X değil, Y" / "not X but Y": yalnız geçtiği satırdaki öneriyi kaldırır; markanın başka satırdaki gerçek önerisi durur
    const ownNames = namesOf(b);
    const excluded = (text: string) => clauses(text).some((c) => containsBrand(c) && contrastExcluded(c, ownNames, allNames));
    const mentionIdx = lines.map((l, i) => (containsBrand(l) ? i : -1)).filter((i) => i >= 0);
    const mentionLines = mentionIdx.map((i) => lines[i]);
    const mentioned = mentionLines.length > 0;
    // Liste maddesi olumsuz bir başlığın altındaysa ("Kaçınmanız gerekenler:") o madde olumsuz sayılır
    const underHeading = (i: number, re: { test: (s: string) => boolean }) => {
      for (let j = i - 1; j >= 0; j--) {
        if (TABLE_ROW.test(lines[j])) continue; // tablo satırı: başlığa kadar yukarı devam
        if (LIST_LINE.test(lines[j]) && !/^\s*(#{2,4}\s|\*\*[^*]+\*\*:?\s*$)/.test(lines[j])) continue; // önceki madde: yukarı devam
        return re.test(normalize(lines[j]));
      }
      return false;
    };
    const underNegativeHeading = (i: number) => underHeading(i, { test: (h) => NEGATIVE_HEADING.test(h) && !NEGATIVE_HEADING_EXCEPT.test(h) });
    // Kaynak listesindeki madde ("Kaynaklar:" altında): öneri ya da belirsiz değil, yalnız anılma
    const sourceItem = (i: number) => LIST_LINE.test(lines[i]) && underHeading(i, SOURCE_HEADING);
    // Satırın kendisi "**Honorable Mention:** X" biçimindeyse ya da yan bölüm başlığının altındaysa
    const sideItem = (i: number) => SIDE_HEADING.test(normalize(lines[i].split(/[:：]/)[0] ?? "")) || underHeading(i, SIDE_HEADING);
    const negative = mentionIdx.some((i) => clauseNegative(lines[i]) || (LIST_LINE.test(lines[i]) && underNegativeHeading(i)));
    // Tablo gövdesinde ilk hücrede (seçenek sütunu) geçen marka liste maddesi gibi sayılır
    const tableItem = (i: number) => { const r = table.get(i); return !!r && containsBrand(r.head) && !otherBrand(r.head); };
    const inList = mentionIdx.some((i) => !excluded(lines[i]) && ((LIST_LINE.test(lines[i]) && !sideItem(i) && !sourceItem(i)) || (tableItem(i) && !underNegativeHeading(i))));
    const onlyExcluded = mentionIdx.length > 0 && mentionIdx.every((i) => sentences(lines[i]).filter(containsBrand).every(excluded));
    const onlySources = mentionIdx.length > 0 && mentionIdx.every(sourceItem);
    const cueSentence = mentionLines.some((l) => sentences(l).some((sn) => {
      const n = normalize(sn);
      return containsBrand(sn) && RECOMMEND_CUES.some((c) => n.includes(c)) && !clauseNegative(sn) && !excluded(sn);
    }));

    const cited =
      !!b.domain &&
      resp.citedUrls.some((u) => {
        const h = hostOf(u);
        return !!h && (h === b.domain || h.endsWith("." + b.domain));
      });

    let recommended = false;
    let ambiguous = false;
    const askedByName = !!opts.question && containsBrand(opts.question);
    if (mentioned && cueSentence && !(askedByName && negative)) recommended = true;
    else if (mentioned && !negative && inList && !askedByName) recommended = true;
    else if (mentioned && !negative && !inList && !onlySources && !onlyExcluded) ambiguous = true; // düz metinde ya da yalnız yan bölümde geçiyor: öneri mi, bilgi mi?

    return { brandId: b.id, mentioned, recommended, ambiguous, cited, rank: null };
  });

  // Sıralama: cevaptaki GERÇEK liste sırası (izlenmeyen markalar da sayılır).
  // Numaralı liste varsa o esas alınır; yoksa girintisiz madde işaretleri. Alt maddeler (özellik açıklamaları) sayılmaz.
  const pick = firstPick(resp.answerText, brands);
  const p = hits.find((h) => h.brandId === pick);
  // "Tefal'i ilk sırada değerlendirin" / "ilk tercihim X olur": açık öneridir (22 Aralık)
  if (p?.ambiguous) { p.recommended = true; p.ambiguous = false; }
  assignRanks(resp.answerText, hits, brands);
  return hits;
}

/** Önerilen markaların sırası: listedeki yeri; cevap açıkça bir ilk seçim söylüyorsa ("Tek model söylemem gerekirse Bosch")
 *  o marka 1. sıradır, listede önünde duranlar bir geri kayar (22 Aralık). Önerilmeyen markanın sırası yoktur. */
export function assignRanks(answerText: string, hits: { brandId: string; recommended: boolean; rank: number | null }[], brands: BrandRef[]): void {
  const items = listItems(answerText);
  for (const h of hits) h.rank = h.recommended ? rankInItems(items, brands.find((x) => x.id === h.brandId)!) : null;
  const first = hits.find((h) => h.brandId === firstPick(answerText, brands));
  if (!first?.recommended) return;
  // Aynı sırayı paylaşan (liste yeniden başlayan cevap) markalar da geri kayar: açık seçimde 1. tektir
  const old = first.rank ?? Infinity;
  for (const h of hits) if (h !== first && h.rank !== null && h.rank <= old) h.rank++;
  first.rank = 1;
}

/** Yalnız liste sırası (açık ilk seçim hariç) */
export const listRank = (answerText: string, brand: BrandRef): number | null => rankInItems(listItems(answerText), brand);

const PICK_NOUN = "(?:model|marka|öneri|seçenek|isim|firma|tercih|banka|ürün|site|mağaza|araç|uygulama|yer|otel|restoran)";
// Yalnız koşulsuz ve kesin seçim kalıpları; "tek model seçmek zor", "söylerseniz tek model önerebilirim" bunlara girmez
const PICK = new RegExp([
  `tek (?:bir )?${PICK_NOUN}\\S* (?:söylemem|önermem|seçmem|vermem) gerek\\S*`,
  `tek (?:bir )?${PICK_NOUN}\\S* (?:söyleyecek|önerecek|seçecek|verecek)(?:sem| olsam)`,
  "ilk (?:tercihim|önerim|seçimim|bakacağım \\S+)",
  "genel olarak en iyi(?: (?:tercih|seçenek|seçim|marka|model))(?=\\s*(?:[:：]|\\*\\*|\\p{Lu}))",
  "genel olarak en iyi(?: (?!fiyat|bütçe|değer)[\\p{L}]+){0,3}(?=\\s*[:：])",
  "if i (?:had|have) to (?:pick|choose|recommend|name)(?: (?:just|only))?(?: one)?",
  "my (?:top|first|number one|overall)? ?(?:pick|choice|recommendation)(?: is| would be)",
  "best overall(?: (?!value|budget|camera|battery)[a-z]+)?(?=\\s*[:：])",
].join("|"), "iu");
// Marka kalıptan önce: "X'i ilk tercih olarak öneririm", "X'i ilk sırada değerlendirin"
const PICK_AFTER = /ilk (?:tercih|seçenek|seçim) olarak (?:öner|düşün|seç)|ilk sırada (?:değerlendir|öner|düşün|tercih ed(?:in|er(?:im|dim)))/iu;
// Koşula bağlı seçim yalnız o koşul için geçerlidir: "aidat istemiyorsan ilk bakacağım…"
const CONDITIONAL = /(?:s[ae]n|s[ae]n[iı]z|vars[ae]|isteyen|arayan)(?=[\s,*]|$)|\bif you/iu;
/** Cevabın açıkça söylediği ilk seçim (izlenen markalardan); yoksa null. Seçilen marka izlenmiyorsa da null. */
export function firstPick(answerText: string, brands: BrandRef[]): string | null {
  const at = (text: string) => brands.map((b) => ({ id: b.id, i: brandIndex(text, b) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
  for (const line of answerText.split(/\n+/)) {
    // Alt madde ("   - Best overall: …") bir seçeneğin açıklamasıdır
    if (/^\s{2,}/.test(line)) continue;
    const m = PICK.exec(line);
    if (m) {
      const before = line.slice(0, m.index).split(/[.!?]\s/).pop() ?? "";
      if (CONDITIONAL.test(before)) continue;
      // Seçim, kalıptan hemen sonraki (varsa kalın yazılan) parçadadır
      const rest = line.slice(m.index + m[0].length).replace(/^(?:[\s,:：*–—-]|ise\b|olarak\b)+/iu, "");
      const zone = rest.split(/\*\*|[.;:：(]\s|\s[–—-]\s/)[0].slice(0, 90);
      const found = at(zone);
      if (found.length) return found[0].id;
      continue;
    }
    for (const sn of line.split(/(?<=[.!?;])\s+/)) {
      const a = PICK_AFTER.exec(sn);
      if (!a) continue;
      const head = sn.slice(0, a.index), found = at(head);
      if (found.length === 1 && !CONDITIONAL.test(head) && !isNegative(normalize(sn))) return found[0].id;
    }
  }
  return null;
}
/** Markanın metinde ilk geçtiği yer (kelime sırası); geçmiyorsa -1. */
function brandIndex(text: string, b: BrandRef): number {
  if (rankInItems([[text, 1]], b) === null) return -1;
  const words = text.split(/\s+/);
  for (let i = 1; i <= words.length; i++) if (rankInItems([[words.slice(0, i).join(" "), 1]], b) !== null) return i;
  return words.length;
}

const NUMBERED = /^\s{0,1}(#{2,4}\s+)?(\*\*)?(\d+)(?:[.)]\s+|、\s*)/;
/** Liste maddeleri; her öğe [satır, liste içi sıra]. Numaralı liste "1." ile yeniden başlarsa yeni liste sayılır
 *  (20 Kasım: "Premium" listesinin 1 numarası, önceki listenin uzunluğu kadar geriye düşmesin). */
function listItems(answerText: string): Array<[string, number]> {
  const lines = answerText.split(/\n+/);
  const numbered = lines.filter((l) => NUMBERED.test(l));
  if (numbered.length > 0) {
    let pos = 0;
    return numbered.map((l) => { const n = Number(l.match(NUMBERED)![3]); pos = n === 1 ? 1 : pos + 1; return [l, pos] as [string, number]; });
  }
  const bullets = lines.filter((l) => /^\s{0,1}[-*•]\s+/.test(l));
  const headings = lines.filter((l) => /^\s{0,1}(\*\*|#{2,4}\s)/.test(l));
  const rows = [...tableBody(lines).values()].map((r) => r.head);
  const base = bullets.length > 0 ? bullets : headings.length > 0 ? headings : rows;
  return base.map((l, i) => [l, i + 1] as [string, number]);
}
function rankInItems(items: Array<[string, number]>, b: BrandRef): number | null {
  const caps = commonWordCaps(b.name);
  const aliasCaps = countableAliases(b.aliases).map(commonWordCaps).filter((x): x is RegExp => !!x);
  const n = [...(caps ? [] : [b.name]), ...countableAliases(b.aliases).filter((a) => !commonWordCaps(a))].flatMap(nameForms).filter((x) => x.length >= 2);
  const i = items.findIndex(([line]) => n.some((x) => hasName(normalize(line), x)) || (!!caps && caps.test(line)) || aliasCaps.some((r) => r.test(line)));
  return i >= 0 ? items[i][1] : null;
}

// Wilson güven aralığı — tek cevaba bakıp kesin sonuç çıkarmamak için
export function wilson(successes: number, n: number, z = 1.96): { low: number; high: number } {
  if (n === 0) return { low: 0, high: 1 };
  const p = successes / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return { low: Math.max(0, center - margin), high: Math.min(1, center + margin) };
}

/**
 * Soru bazlı (kümelenmiş) %95 aralık (21 Aralık). Aynı sorunun tekrarları ve farklı motorlardaki cevapları birbirine benzer;
 * bağımsız birim SORUDUR. Yöntem: oran tahmininin soru bazlı (sandviç) varyansı → tasarım etkisi → etkin örneklem →
 * Wilson aralığı, z yerine t(soru − 1). Az soruda varyans tahmini oynak olduğu için, 5 soruluk ağırlıkla ön değere
 * (soru içi benzerlik 0,60; canlı ölçümlerimizde 0,44–0,55) çekilir; %0 ve %100'de yalnız ön değer kullanılır.
 * Simülasyon testi: engine/test/interval.test.ts.
 */
export const QUESTION_ICC = 0.6;
const PRIOR_QUESTIONS = 5;
/** Soru bazlı toplamlar: g soru; nn = Σn², kk = Σk², kn = Σk·n (n: sorunun cevabı, k: olumlu cevap) */
export interface QuestionStats { g: number; nn: number; kk: number; kn: number }
/** Cevapları soru kimliğine göre toplar. */
export function questionStats(rows: Iterable<{ q: string; k: number; n: number }>): QuestionStats {
  const by = new Map<string, { k: number; n: number }>();
  for (const r of rows) { const c = by.get(r.q) ?? { k: 0, n: 0 }; c.k += r.k; c.n += r.n; by.set(r.q, c); }
  const s: QuestionStats = { g: 0, nn: 0, kk: 0, kn: 0 };
  for (const c of by.values()) if (c.n > 0) { s.g++; s.nn += c.n * c.n; s.kk += c.k * c.k; s.kn += c.k * c.n; }
  return s;
}
const T_975 = [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228];
/** t dağılımının %97,5 noktası (df > 10 için Cornish–Fisher açılımı; hata < 0,001) */
export function t975(df: number): number {
  if (df < 1) return T_975[0];
  if (df <= 10) return T_975[Math.floor(df) - 1];
  const z = 1.959964, z3 = z ** 3, z5 = z ** 5, z7 = z ** 7;
  return z + (z3 + z) / (4 * df) + (5 * z5 + 16 * z3 + 3 * z) / (96 * df ** 2) + (3 * z7 + 19 * z5 + 17 * z3 - 15 * z) / (384 * df ** 3);
}
/**
 * q: soru bazlı toplamlar ya da yalnız soru sayısı (toplamlar yoksa ön değerle hesaplanır). Soru bilgisi hiç yoksa düz Wilson.
 */
export function questionInterval(k: number, n: number, q?: QuestionStats | number | null): { low: number; high: number } {
  const g = typeof q === "number" ? q : q?.g;
  if (!n || !g) return wilson(k, n);
  const p = k / n;
  const perQuestion = typeof q === "object" && q ? q.nn / n : n / g;
  let deff = 1 + Math.max(0, perQuestion - 1) * QUESTION_ICC;
  if (typeof q === "object" && q && g > 1 && k > 0 && k < n) {
    const v = (g / (g - 1)) * Math.max(0, q.kk - 2 * p * q.kn + p * p * q.nn) / (n * n);
    deff = ((g - 1) * (v / ((p * (1 - p)) / n)) + PRIOR_QUESTIONS * deff) / (g - 1 + PRIOR_QUESTIONS);
  }
  const ne = n / Math.max(1, deff);
  return wilson(p * ne, ne, t975(g - 1));
}
/** Küçük örneklem: 20 cevaptan az ya da (biliniyorsa) 10 farklı sorudan az. */
export const MIN_PROMPTS = 10;
export function isLowSample(n: number, prompts?: number): boolean {
  return n < MIN_SAMPLE || (prompts !== undefined && prompts < MIN_PROMPTS);
}
/**
 * İki oran "başa baş" mı? Fark 10 puandan küçükse ya da aralıklar çakışıyorsa sıra verilmez (18 Kasım ölçüm standardı).
 */
export const TIE_POINTS = 0.10;
export function isTie(a: { k: number; n: number; q?: QuestionStats | number | null }, b: { k: number; n: number; q?: QuestionStats | number | null }): boolean {
  if (!a.n || !b.n) return false;
  const pa = a.k / a.n, pb = b.k / b.n;
  if (Math.abs(pa - pb) < TIE_POINTS) return true;
  const ia = questionInterval(a.k, a.n, a.q), ib = questionInterval(b.k, b.n, b.q);
  return ia.low <= ib.high && ib.low <= ia.high;
}

export interface Rate { value: number; low: number; high: number; n: number }

export interface BrandSummary {
  brandId: string;
  mentionRate: Rate;
  recommendationRate: Rate;
  citationRate: Rate;
  competitorShare: number; // önerilerdeki pay (bizim + rakipler = 1)
  lowConfidence: boolean;  // örneklem küçük → raporda uyarı
}

const MIN_SAMPLE = 20;

export function summarize(allHits: BrandHit[][], brandIds: string[]): BrandSummary[] {
  const n = allHits.length;
  const rate = (k: number): Rate => ({ value: n ? k / n : 0, ...wilson(k, n), n });

  const recTotals = new Map<string, number>();
  for (const id of brandIds) {
    recTotals.set(id, allHits.filter((hs) => hs.find((h) => h.brandId === id)?.recommended).length);
  }
  const allRecs = [...recTotals.values()].reduce((a, b) => a + b, 0);

  return brandIds.map((id) => {
    const get = (f: (h: BrandHit) => boolean) =>
      allHits.filter((hs) => { const h = hs.find((x) => x.brandId === id); return !!h && f(h); }).length;
    return {
      brandId: id,
      mentionRate: rate(get((h) => h.mentioned)),
      recommendationRate: rate(recTotals.get(id)!),
      citationRate: rate(get((h) => h.cited)),
      competitorShare: allRecs ? recTotals.get(id)! / allRecs : 0,
      lowConfidence: n < MIN_SAMPLE,
    };
  });
}

// ---------------- Takip edilmeyen adlar (kullanıcıya "bu kim?" diye sorulur) ----------------
const GENERIC_CAPS = new Set([
  "türkiye", "türk", "ancak", "bu", "bunlar", "bunun", "şu", "eğer", "örneğin", "ayrıca", "kısaca", "sonuç", "sonuçta", "not", "genel",
  "özellikle", "tek", "en", "iyi", "ve", "veya", "ya", "da", "de", "hangi", "neden", "nasıl", "ne", "kim", "evet", "hayır", "ama", "fakat",
  "kredi", "kart", "kartı", "kartlar", "banka", "bankası", "bankalar", "mobil", "uygulama", "uygulaması", "bankacılık", "hesap", "faiz",
  "kampanya", "kampanyalar", "avantaj", "avantajlar", "artı", "eksi", "öneri", "öneriler", "önerim", "kaynak", "kaynaklar", "güncel",
  "istanbul", "ankara", "izmir", "antalya", "bursa", "kadıköy", "beşiktaş", "ocak", "şubat", "mart", "nisan", "mayıs", "haziran",
  "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık", "pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar",
  "the", "this", "if", "for", "and", "or", "but", "best", "top", "note", "pros", "cons", "summary", "yes", "no", "chatgpt", "openai",
  "google", "gemini", "ai", "seo", "kobi", "tl", "usd", "ios", "android", "app", "store", "play",
  // Teknik özellik kısaltmaları marka değildir (17 Kasım incelemesi: RAM/GB/GPU aday listesine giriyordu)
  "ram", "rom", "gb", "tb", "mb", "gpu", "cpu", "npu", "ssd", "hdd", "nvme", "usb", "usb-c", "oled", "amoled", "lcd", "led", "hdr",
  "nfc", "gps", "lte", "5g", "4g", "4k", "8k", "hd", "fhd", "qhd", "uhd", "mah", "hz", "wifi", "wi-fi", "bluetooth", "ip67", "ip68",
  "anc", "esim", "faq", "pdf", "api", "vs", "pc", "tv", "diy",
  // Sosyal medya ve genel siteler firma/rakip değildir (19 Kasım pilot)
  "instagram", "tiktok", "facebook", "youtube", "twitter", "linkedin", "whatsapp", "telegram", "pinterest", "wikipedia", "vikipedi", "ekşi", "sözlük",
  "nelerdir", "nedir", "neler", "hangileri", "ürün", "ürünler", "ürünleri", "grupları", "hizmetler", "hizmetleri", "ar-ge",
]);
/** "16GB", "5000mAh", "120Hz", "50MP" gibi birimli sayılar */
const SPEC_RE = /^\d+([.,]\d+)?\s?(gb|tb|mb|mah|hz|mp|w|mm|cm|inç|inch|k|g|nm)$/iu;
const NAME_RE = /(?:\p{Lu}[\p{L}\p{N}&.+-]*)(?:\s+(?:\p{Lu}[\p{L}\p{N}&.+-]*))*/gu;

/**
 * Cevaplarda geçen, takip edilmeyen marka benzeri adları sayar (ör. "TEB", "QNB", "VakıfBank").
 * Bilinen markalar, takma adları ve ilk kelime eşleşmeleri hariç tutulur. Kural tabanlıdır; kullanıcı onayıyla kullanılır.
 */
export function untrackedNames(texts: string[], brands: { name: string; aliases: string[] }[], limit = 12): { name: string; count: number }[] {
  const known = brands.flatMap((b) => [b.name, ...b.aliases]).map(normalize).filter(Boolean);
  const firsts = brands.map((b) => firstWordPattern(b.name)).filter((x): x is RegExp => !!x);
  const counts = new Map<string, { name: string; count: number; strong: boolean }>();
  for (const raw of texts) {
    const text = raw.replace(/\[([^\]]*)\]\([^)]*\)/g, " ").replace(/https?:\/\/\S+/g, " ").replace(/[*_#`>]/g, " ");
    for (const line of text.split(/\n+/)) {
      const listLine = /^\s*(\d+[.)]|[-•])\s+/.test(raw.split("\n").find((l) => l.includes(line.trim().slice(0, 20))) ?? "");
      for (const sentence of line.split(/(?<=[.!?:;])\s+/)) {
        for (const m of sentence.matchAll(NAME_RE)) {
          let name = m[0].replace(/['’].*$/u, "").replace(/[.\-+&]+$/u, "").trim();
          // Baştaki/sondaki genel kelimeleri ayıkla ("En iyi Enpara" → "Enpara", "Akbank Mobil" → "Akbank")
          const words = name.split(/\s+/).filter((w) => !GENERIC_CAPS.has(w.toLocaleLowerCase("tr-TR")) && !SPEC_RE.test(w));
          // "TEB Bonus", "VakıfBank Worldcard": kısaltma ya da birleşik yazılmış ilk kelime markanın kendisidir
          if (words.length > 1 && (/^[\p{Lu}\p{N}]{2,6}$/u.test(words[0]) || /\p{Ll}\p{Lu}/u.test(words[0]))) words.splice(1);
          name = words.join(" ");
          if (name.length < 2 || words.length === 0 || words.length > 3) continue;
          const n = normalize(name);
          if (!n || known.some((k) => ` ${n} `.includes(` ${k} `) || ` ${k} `.includes(` ${n} `))) continue;
          if (firsts.some((re) => re.test(name))) continue;
          // Cümle başı: kaldırılan ** / * işaretlerinin ve madde/numara işaretlerinin ardından gelen ilk kelime
          const atStart = (m.index ?? 0) <= (sentence.match(/^[\s\d.)\-•–]*/u)?.[0].length ?? 0);
          const acronym = /^[\p{Lu}\p{N}]{2,6}$/u.test(name);
          const camel = /\p{Ll}\p{Lu}/u.test(name);
          // Liste satırının başındaki kelime ancak başlık gibi tek başına duruyorsa ad sayılır ("2. Kronotrop: …", "- EspressoLab (Alsancak)").
          // Ardından küçük harfli kelime geliyorsa cümlenin ilk kelimesidir ("- Ders çalışmak için:", "* Kafeler genelde …").
          const phraseStart = atStart && /^\s+\p{Ll}/u.test(sentence.slice((m.index ?? 0) + m[0].length));
          const strong = acronym || camel || words.length > 1 || !atStart || (listLine && !phraseStart);
          const key = n;
          const v = counts.get(key) ?? { name, count: 0, strong: false };
          v.count++; v.strong ||= strong; counts.set(key, v);
        }
      }
    }
  }
  return [...counts.values()].filter((v) => v.strong && (v.count >= 2 || /\p{Ll}\p{Lu}|^[\p{Lu}\p{N}]{2,6}$/u.test(v.name)))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "tr")).slice(0, limit).map(({ name, count }) => ({ name, count }));
}

const RELATION_RE = /(?<!\p{L})(?:(?:version|edition|brand|line|arm|tier|concept|division|subsidiary|sister|parent|part|owned|operated|run|premium)(?!\p{L})[^.\n]{0,30}?(?<!\p{L})(?:of|by)|markas[ıi]|kolu|surumu|versiyonu|bunyesinde|catisi altinda|kardes|grubuna|grubundan|ait)(?!\p{L})/iu;

/**
 * Takip edilmeyen bir ad, cevapta bilinen bir markanın alt markası / üst şirketi gibi anlatılıyor mu?
 * Ör. "Mars Athletic / MAC Platinum … The upscale, premium version of MACFit." → "MACFit".
 * Yalnız öneri içindir: kullanıcı onaylamadan hiçbir şey birleştirilmez.
 */
export function relatedBrand(texts: string[], name: string, brands: { name: string; aliases: string[] }[]): string | null {
  const n = normalize(name);
  if (!n) return null;
  const hits = new Map<string, number>();
  for (const raw of texts) {
    const text = raw.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
    // Cevabı maddelere böl: en üst düzey madde/numara satırı ya da boş satır yeni bölüm başlatır; alt maddeler aynı bölümde kalır
    const items: string[] = [];
    let cur = "";
    for (const line of text.split("\n")) {
      if (/^ ?(?:[-*•]|\d+[.)])\s+/.test(line) || line.trim() === "") { if (cur.trim()) items.push(cur); cur = ""; }
      cur += line + "\n";
    }
    if (cur.trim()) items.push(cur);
    for (const item of items) {
      for (const part of item.split(/(?<=[.!?])\s+(?=\p{Lu})/u)) {
        const segN = normalize(item);
        if (!segN.includes(n)) break;
        const partN = normalize(part.replace(/[*_#`>]/g, " "));
        for (const b of brands) {
          for (const k of [b.name, ...b.aliases]) {
            const kn = normalize(k);
            if (kn.length < 3 || kn === n || n.includes(kn) || kn.includes(n)) continue;
            const at = partN.indexOf(kn);
            if (at < 0) continue;
            const near = partN.slice(Math.max(0, at - 45), at + kn.length + 45);
            if (RELATION_RE.test(near)) hits.set(b.name, (hits.get(b.name) ?? 0) + 1);
          }
        }
      }
    }
  }
  let best: string | null = null, max = 0;
  for (const [k, v] of hits) if (v > max) { best = k; max = v; }
  return best;
}

// ---- Güven puanı (Confidence Score), 22 Kasım 2026 ----
// Sonucun ne kadar sağlam olduğunu 0–100 arası tek sayıyla anlatır. İki bileşen, ikisi de ölçüm verisinden:
//  1) Örneklem (en çok 50): farklı soru × motor sayısı (20'de dolar, 30 puan) + cevap sayısı (100'de dolar, 20 puan)
//  2) Tekrar tutarlılığı (en çok 50): aynı soru aynı motora birden çok kez sorulduğunda "önerildi / önerilmedi"
//     sonucunun aynı çıktığı grupların oranı. En az 5 tekrar grubu yoksa puan orantılı azalır; hiç tekrar yoksa 0.
// Seviye: 70+ yüksek, 40–69 orta, altı düşük. Uydurma ağırlık yok; formül bu dosyada ve testte sabit.
export interface ConfidenceInput { provider?: string; answers: number; prompts: number; repeat_groups: number; consistent_groups: number }
export interface Confidence {
  score: number; level: "high" | "medium" | "low";
  answers: number; clusters: number; repeatGroups: number; consistency: number | null;
  /** Puanı düşüren nedenler: few_questions, few_answers, no_repeats, few_repeats, inconsistent */
  reasons: ("few_questions" | "few_answers" | "no_repeats" | "few_repeats" | "inconsistent")[];
}
export const CONF_FULL_CLUSTERS = 20;
export const CONF_FULL_ANSWERS = 100;
export const CONF_MIN_REPEAT_GROUPS = 5;
export function confidenceScore(rows: ConfidenceInput[]): Confidence | null {
  const answers = rows.reduce((a, r) => a + r.answers, 0);
  if (!answers) return null;
  const clusters = rows.reduce((a, r) => a + r.prompts, 0);
  const repeatGroups = rows.reduce((a, r) => a + r.repeat_groups, 0);
  const consistent = rows.reduce((a, r) => a + r.consistent_groups, 0);
  const consistency = repeatGroups ? consistent / repeatGroups : null;
  const sample = 30 * Math.min(clusters / CONF_FULL_CLUSTERS, 1) + 20 * Math.min(answers / CONF_FULL_ANSWERS, 1);
  const repeat = consistency == null ? 0 : 50 * consistency * Math.min(repeatGroups / CONF_MIN_REPEAT_GROUPS, 1);
  const score = Math.round(sample + repeat);
  const reasons: Confidence["reasons"] = [];
  if (clusters < CONF_FULL_CLUSTERS) reasons.push("few_questions");
  if (answers < CONF_FULL_ANSWERS / 2) reasons.push("few_answers");
  if (!repeatGroups) reasons.push("no_repeats");
  else if (repeatGroups < CONF_MIN_REPEAT_GROUPS) reasons.push("few_repeats");
  if (consistency != null && consistency < 0.8) reasons.push("inconsistent");
  return { score, level: score >= 70 ? "high" : score >= 40 ? "medium" : "low", answers, clusters, repeatGroups, consistency, reasons };
}
