// Web sitesi kontrolü: yapay zekâ asistanlarının siteyi okuyup doğru anlayabilmesi için temel kontroller.
// Yalnızca herkese açık sayfaları okur (ana sayfa, robots.txt, sitemap.xml, llms.txt). Giriş yapmaz, form doldurmaz.

import type { FetchLike } from "./providers/types.ts";
import { normalize } from "./metrics.ts";

export type Severity = "high" | "medium" | "low" | "info";
export interface AuditCheck { id: string; ok: boolean; severity: Severity; title: string; detail: string; title_en?: string; detail_en?: string }
export interface AuditResult { url: string; status: "ok" | "unreachable"; checks: AuditCheck[]; factDraft?: string | null }

/** Yapay zekâ ile ilgili tarayıcılar ve sahipleri. */
export const AI_BOTS: { agent: string; owner: string }[] = [
  { agent: "GPTBot", owner: "OpenAI (eğitim)" },
  { agent: "OAI-SearchBot", owner: "OpenAI (ChatGPT arama)" },
  { agent: "ChatGPT-User", owner: "OpenAI (kullanıcı isteği)" },
  { agent: "Google-Extended", owner: "Google (Gemini)" },
  { agent: "PerplexityBot", owner: "Perplexity" },
  { agent: "ClaudeBot", owner: "Anthropic" },
  { agent: "CCBot", owner: "Common Crawl" },
];

export function normalizeUrl(website: string): string {
  const w = website.trim();
  const u = new URL(/^https?:\/\//i.test(w) ? w : `https://${w}`);
  return `${u.protocol}//${u.host}`;
}

/** robots.txt içinde bu bot için ana sayfa (/) yasaklı mı? Basit ama standarda uygun grup ayrıştırması. */
export function robotsBlocks(robots: string, agent: string): boolean {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let current: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase(); const val = m[2].trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) { current = { agents: [], rules: [] }; groups.push(current); }
      current.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else if (current && (key === "disallow" || key === "allow")) {
      if (val || key === "allow") current.rules.push({ allow: key === "allow", path: val });
      lastWasAgent = false;
    } else lastWasAgent = false;
  }
  const a = agent.toLowerCase();
  const specific = groups.filter((g) => g.agents.includes(a));
  const applicable = specific.length > 0 ? specific : groups.filter((g) => g.agents.includes("*"));
  // En uzun eşleşen kural kazanır; "/" için değerlendir
  let best: { allow: boolean; len: number } | null = null;
  for (const g of applicable) for (const r of g.rules) {
    if (r.path === "" ) continue;
    if ("/".startsWith(r.path) || r.path === "/") {
      const len = r.path.length;
      if (!best || len > best.len || (len === best.len && r.allow)) best = { allow: r.allow, len };
    }
  }
  return !!best && !best.allow;
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4] ?? "") : null;
}

export function analyzeHtml(html: string, brandNames: string[]) {
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const metaDesc = metas.map((t) => (attr(t, "name") ?? "").toLowerCase() === "description" ? attr(t, "content") : null).find((x) => x) ?? "";
  const viewport = metas.some((t) => (attr(t, "name") ?? "").toLowerCase() === "viewport");
  const lang = attr(html.match(/<html\b[^>]*>/i)?.[0] ?? "", "lang") ?? "";
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const types = new Set<string>();
  for (const m of html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") {
          const t = (v as Record<string, unknown>)["@type"];
          (Array.isArray(t) ? t : [t]).forEach((x) => typeof x === "string" && types.add(x));
          Object.values(v as object).forEach(walk);
        }
      };
      walk(JSON.parse(m[1].trim()));
    } catch { types.add("__invalid__"); }
  }
  const lower = (s: string) => s.toLocaleLowerCase("tr-TR");
  // Yazım farkları da eşleşir: "KafeMavi" ↔ "Kafe Mavi", "Mars-Athletic", "İŞ BANKASI", "Enpara.com" ↔ "Enpara", "&amp;".
  const decode = (t: string) => t.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ");
  const squash = (t: string) => normalize(decode(t)).replace(/[\s.]/g, "");
  const st = squash(title);
  const nameInTitle = brandNames.some((n) => {
    if (!n?.trim()) return false;
    if (lower(decode(title)).includes(lower(n))) return true;
    const k = squash(n.replace(/\.(com|net|org|co|io|app|com\.tr|tr)$/i, ""));
    return k.length >= 3 && st.includes(k);
  });
  const textLen = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length;
  return { title, metaDesc, viewport, lang, h1, types, nameInTitle, textLen };
}

// ---------------- Bilgi kartı taslağı (1 Aralık) ----------------
// Gerçek veri: müşterilerin hiçbiri doğru bilgi kartı yazmamıştı (0/6), bu yüzden TruthGuard çalışmıyordu. Sitenin kendi makine okunur
// işletme bilgisinden (schema.org JSON-LD) taslak çıkarılır; sahip okuyup onaylar. Yapay zekâ yok, tahmin yok: yalnız sitede yazan.
const DAYS: Record<string, [string, string]> = { Mo: ["Pzt", "Mon"], Tu: ["Sal", "Tue"], We: ["Çar", "Wed"], Th: ["Per", "Thu"], Fr: ["Cum", "Fri"], Sa: ["Cmt", "Sat"], Su: ["Paz", "Sun"],
  Monday: ["Pazartesi", "Monday"], Tuesday: ["Salı", "Tuesday"], Wednesday: ["Çarşamba", "Wednesday"], Thursday: ["Perşembe", "Thursday"], Friday: ["Cuma", "Friday"], Saturday: ["Cumartesi", "Saturday"], Sunday: ["Pazar", "Sunday"] };
const clean = (v: unknown, max = 160) => (typeof v === "string" || typeof v === "number" ? String(v) : "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/** Sayfadaki işletme (Organization/LocalBusiness…) JSON-LD bilgisinden kısa, satır satır bilgi kartı taslağı. Bilgi yoksa null. */
export function extractFactDraft(html: string, lang: "tr" | "en" = "tr"): string | null {
  const tr = lang === "tr";
  const nodes: Record<string, unknown>[] = [];
  for (const m of html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") {
          const o = v as Record<string, unknown>;
          const t = o["@type"]; const ts = (Array.isArray(t) ? t : [t]).filter((x): x is string => typeof x === "string");
          // schema.org'da yüzlerce işletme alt türü var (CafeOrCoffeeShop, Bakery, HairSalon…): tür listesi ya da ad + adres/telefon/saat
          const nonBiz = ts.some((x) => /^(WebSite|WebPage|Person|Product|ProductGroup|Offer|BreadcrumbList|ImageObject|Article|BlogPosting|FAQPage|Question|Answer|PostalAddress|ListItem|SearchAction)$/.test(x));
          const bizShape = !!o.name && !!(o.address || o.telephone || o.openingHours || o.openingHoursSpecification);
          if (!nonBiz && (ts.some((x) => ORG_TYPES.includes(x) || /Business|Store|Restaurant|Organization|Clinic|Agency|Service$/.test(x)) || bizShape)) nodes.push(o);
          if (o["@graph"]) walk(o["@graph"]);
        }
      };
      walk(JSON.parse(m[1].trim()));
    } catch { /* geçersiz blok atlanır */ }
  }
  if (!nodes.length) return null;
  const o = nodes[0];
  const lines: string[] = [];
  const add = (label: [string, string], v: string) => { if (v) lines.push(`${tr ? label[0] : label[1]}: ${v}`); };
  add(["İşletme adı", "Business name"], clean(o.name));
  if (o.legalName && clean(o.legalName) !== clean(o.name)) add(["Resmî unvan", "Legal name"], clean(o.legalName));
  add(["Ne yapıyoruz", "What we do"], clean(o.description, 240));
  add(["Kuruluş", "Founded"], clean(o.foundingDate, 20));
  const a = (Array.isArray(o.address) ? o.address[0] : o.address) as Record<string, unknown> | string | undefined;
  const addr = typeof a === "string" ? clean(a) : a ? [a.streetAddress, a.addressLocality, a.addressRegion, a.postalCode, typeof a.addressCountry === "object" ? (a.addressCountry as Record<string, unknown>)?.name : a.addressCountry].map((x) => clean(x, 80)).filter(Boolean).join(", ") : "";
  add(["Adres", "Address"], addr);
  add(["Telefon", "Phone"], clean(o.telephone, 40));
  add(["E-posta", "Email"], clean(o.email, 80).replace(/^mailto:/i, ""));
  const dayName = (d: string) => { const k = d.replace(/^https?:\/\/schema\.org\//, ""); return DAYS[k] ? DAYS[k][tr ? 0 : 1] : k; };
  const oh = o.openingHours;
  let hours = "";
  if (typeof oh === "string" || Array.isArray(oh)) hours = (Array.isArray(oh) ? oh : [oh]).map((x) => clean(x, 60)).filter(Boolean).map((x) => x.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => dayName(d))).join("; ");
  else if (o.openingHoursSpecification) {
    const specs = (Array.isArray(o.openingHoursSpecification) ? o.openingHoursSpecification : [o.openingHoursSpecification]) as Record<string, unknown>[];
    hours = specs.map((sp) => {
      const days = (Array.isArray(sp.dayOfWeek) ? sp.dayOfWeek : [sp.dayOfWeek]).filter((x): x is string => typeof x === "string").map(dayName).join(", ");
      const t = [clean(sp.opens, 8), clean(sp.closes, 8)].filter(Boolean).join("–");
      return [days, t].filter(Boolean).join(" ");
    }).filter(Boolean).slice(0, 7).join("; ");
  }
  add(["Çalışma saatleri", "Opening hours"], hours.slice(0, 240));
  add(["Fiyat aralığı", "Price range"], clean(o.priceRange, 40));
  const area = o.areaServed; add(["Hizmet bölgesi", "Service area"], (Array.isArray(area) ? area : [area]).map((x) => clean(typeof x === "object" && x ? (x as Record<string, unknown>).name : x, 60)).filter(Boolean).slice(0, 5).join(", "));
  // Yalnız ad varsa taslak işe yaramaz
  if (lines.length < 2) return null;
  return lines.join("\n").slice(0, 2000);
}

const ORG_TYPES = ["Organization", "LocalBusiness", "Corporation", "Restaurant", "Store", "Hotel", "MedicalBusiness", "Dentist", "AutoDealer", "AutoRepair", "RealEstateAgent", "FinancialService", "BankOrCreditUnion", "InsuranceAgency", "FoodEstablishment", "LodgingBusiness", "EducationalOrganization"];

export async function auditSite(website: string, brandNames: string[], fetchFn: FetchLike = fetch): Promise<AuditResult> {
  const base = normalizeUrl(website);
  const get = async (path: string) => {
    try {
      const r = await fetchFn(base + path, { headers: { "user-agent": "AI-SaaSavran-SiteCheck/1.0 (+https://aisaasavran.com)" }, redirect: "follow", signal: AbortSignal.timeout(15_000) });
      return { status: r.status, text: r.status < 400 ? (await r.text()).slice(0, 2_000_000) : "", finalUrl: r.url || base + path };
    } catch { return { status: 0, text: "", finalUrl: base + path }; }
  };
  // 1 Aralık: "samsung.com/tr" gibi alt yollu adreste ana sayfa o yoldan okunur (önce yol siliniyor, hep kök sayfaya bakılıyordu);
  // robots.txt, sitemap.xml ve llms.txt her zaman alan adının kökündedir
  let homePath = "/";
  try { const u = new URL(/^https?:\/\//i.test(website.trim()) ? website.trim() : `https://${website.trim()}`); homePath = (u.pathname || "/") + u.search; } catch { /* kök */ }
  const home = await get(homePath);
  if (home.status === 0 || home.status >= 400) {
    return { url: base, status: "unreachable", checks: [{ id: "reachable", ok: false, severity: "high", title: "Siteye ulaşılamadı", detail: home.status ? `Sunucu ${home.status} hatası döndü.` : "Bağlantı kurulamadı veya zaman aşımı oldu.", title_en: "Site unreachable", detail_en: home.status ? `The server returned error ${home.status}.` : "Couldn't connect, or the request timed out." }] };
  }
  const [robots, sitemap, llms] = await Promise.all([get("/robots.txt"), get("/sitemap.xml"), get("/llms.txt")]);
  const h = analyzeHtml(home.text, brandNames);
  const checks: AuditCheck[] = [];
  const add = (c: AuditCheck) => checks.push(c);

  add({ id: "https", ok: home.finalUrl.startsWith("https://"), severity: "medium", title: "Güvenli bağlantı (HTTPS)", detail: home.finalUrl.startsWith("https://") ? "Site HTTPS ile açılıyor." : "Site HTTPS kullanmıyor; tarayıcılar ve arama sistemleri güvensiz sayabilir.",
    title_en: "Secure connection (HTTPS)", detail_en: home.finalUrl.startsWith("https://") ? "The site loads over HTTPS." : "The site doesn't use HTTPS; browsers and search systems may treat it as insecure." });

  const blocked = robots.text ? AI_BOTS.filter((b) => robotsBlocks(robots.text, b.agent)) : [];
  add({ id: "ai_bots", ok: blocked.length === 0, severity: "high", title: "Yapay zekâ tarayıcılarına izin",
    detail: blocked.length === 0 ? "robots.txt yapay zekâ tarayıcılarını engellemiyor." : `robots.txt şu tarayıcıları engelliyor: ${blocked.map((b) => `${b.agent} (${b.owner})`).join(", ")}. Bu asistanlar sitenizi okuyamaz.`,
    title_en: "AI crawlers allowed", detail_en: blocked.length === 0 ? "robots.txt doesn't block AI crawlers." : `robots.txt blocks: ${blocked.map((b) => `${b.agent} (${b.owner})`).join(", ")}. These assistants can't read your site.` });

  // 1 Aralık: 70 karakter sınırı arama sonucu görünümünden kalma; yapay zekânın siteyi anlamasını etkilemez. Yalnız başlık yok,
  // çok kısa ya da aşırı uzunsa (100+) uyarılır ve düşük önceliktedir (74 karakterlik Samsung başlığı en önemli iş görünüyordu).
  const titleOk = h.title.length >= 10 && h.title.length <= 100;
  add({ id: "title", ok: titleOk, severity: h.title ? "low" : "medium", title: "Sayfa başlığı",
    detail: h.title ? `"${h.title.slice(0, 80)}" (${h.title.length} karakter${h.title.length > 100 ? ", çok uzun" : h.title.length < 10 ? ", çok kısa" : ""})` : "Ana sayfada başlık (title) yok.",
    title_en: "Page title", detail_en: h.title ? `"${h.title.slice(0, 80)}" (${h.title.length} characters${h.title.length > 100 ? ", very long" : h.title.length < 10 ? ", too short" : ""})` : "The home page has no title." });
  add({ id: "brand_in_title", ok: h.nameInTitle, severity: "medium", title: "Marka adı başlıkta", detail: h.nameInTitle ? "Marka adı sayfa başlığında geçiyor." : "Marka adınız ana sayfa başlığında geçmiyor.",
    title_en: "Brand name in title", detail_en: h.nameInTitle ? "Your brand name appears in the page title." : "Your brand name isn't in the home page title." });
  add({ id: "meta_description", ok: h.metaDesc.length >= 50, severity: "medium", title: "Sayfa açıklaması (meta description)",
    detail: h.metaDesc ? `${h.metaDesc.length} karakter${h.metaDesc.length < 50 ? " (kısa)" : ""}.` : "Ana sayfada açıklama yok. Yapay zekâ ve arama sistemleri işinizi bu kısa özetten anlar.",
    title_en: "Meta description", detail_en: h.metaDesc ? `${h.metaDesc.length} characters${h.metaDesc.length < 50 ? " (short)" : ""}.` : "No description on the home page. AI and search systems use this short summary to understand your business." });

  const hasOrg = ORG_TYPES.some((t) => h.types.has(t));
  add({ id: "schema_org", ok: hasOrg, severity: "high", title: "İşletme bilgisi (yapılandırılmış veri)",
    detail: hasOrg ? `Bulunan türler: ${[...h.types].filter((t) => !t.startsWith("__")).slice(0, 6).join(", ")}.` : "Sitede schema.org işletme bilgisi (Organization / LocalBusiness) yok. Ad, adres, telefon, çalışma saatleri makinelerin okuyabileceği biçimde verilmeli.",
    title_en: "Business details (structured data)", detail_en: hasOrg ? `Types found: ${[...h.types].filter((t) => !t.startsWith("__")).slice(0, 6).join(", ")}.` : "No schema.org business details (Organization / LocalBusiness). Name, address, phone and hours should be machine-readable." });
  if (h.types.has("__invalid__")) add({ id: "schema_invalid", ok: false, severity: "medium", title: "Hatalı yapılandırılmış veri", detail: "Sitedeki JSON-LD bloklarından en az biri okunamıyor (geçersiz JSON).", title_en: "Invalid structured data", detail_en: "At least one JSON-LD block on the site can't be parsed (invalid JSON)." });
  // AI alışveriş hazırlığı: yapay zekâ ürün önerirken ürün sayfasındaki yapılandırılmış ürün bilgisini (ad, fiyat, stok) kullanır.
  // Yazılım ve hizmet işletmelerinde "ürün" uygulamanın kendisidir: SoftwareApplication/WebApplication/Service + Offer da geçerli
  const hasProduct = ["Product", "ProductGroup", "SoftwareApplication", "WebApplication", "MobileApplication", "Service"].some((t) => h.types.has(t));
  const hasOffer = h.types.has("Offer") || h.types.has("AggregateOffer");
  add({ id: "product_schema", ok: hasProduct && hasOffer, severity: hasProduct ? "medium" : "info", title: "Ürün bilgisi (AI alışveriş hazırlığı)",
    detail: hasProduct && hasOffer ? "Ana sayfada ürün ve fiyat yapılandırılmış verisi var." : hasProduct ? "Ürün bilgisi var ama fiyat ve stok (Offer) yok. Yapay zekâ alışveriş önerilerinde fiyatı ve stok durumunu bu alandan okur." : "Ana sayfada ürün yapılandırılmış verisi (Product + Offer) bulunamadı. Ürün satıyorsanız her ürün sayfasına ad, fiyat, para birimi, stok durumu ve mümkünse GTIN/SKU ekleyin. Bu kontrol yalnız ana sayfaya bakar.",
    title_en: "Product data (AI shopping readiness)", detail_en: hasProduct && hasOffer ? "The home page has product and price structured data." : hasProduct ? "Product data found but no price and availability (Offer). AI shopping answers read price and stock from it." : "No product structured data (Product + Offer) on the home page. If you sell products, add name, price, currency, availability and ideally GTIN/SKU to every product page. This check only looks at the home page." });
  add({ id: "faq", ok: h.types.has("FAQPage"), severity: "low", title: "Sık sorulan sorular (FAQ)",
    detail: h.types.has("FAQPage") ? "Ana sayfada FAQ yapılandırılmış verisi var." : "Ana sayfada FAQ yapılandırılmış verisi bulunamadı. Müşterilerin sorduğu soruları cevaplayan bir SSS bölümü yapay zekâ cevaplarında kaynak olarak kullanılabilir.",
    title_en: "FAQ", detail_en: h.types.has("FAQPage") ? "The home page has FAQ structured data." : "No FAQ structured data on the home page. An FAQ that answers real customer questions can be used as a source in AI answers." });

  const sitemapOk = sitemap.status > 0 && sitemap.status < 400 && /<(urlset|sitemapindex)/i.test(sitemap.text) || /^sitemap:/im.test(robots.text);
  add({ id: "sitemap", ok: sitemapOk, severity: "low", title: "Site haritası (sitemap.xml)", detail: sitemapOk ? "Site haritası bulundu." : "Site haritası bulunamadı.", title_en: "Sitemap (sitemap.xml)", detail_en: sitemapOk ? "Sitemap found." : "No sitemap found." });
  add({ id: "viewport", ok: h.viewport, severity: "low", title: "Mobil uyum etiketi", detail: h.viewport ? "Mobil görünüm etiketi var." : "viewport etiketi yok; site telefonda bozuk görünebilir.", title_en: "Mobile viewport tag", detail_en: h.viewport ? "Viewport tag present." : "No viewport tag; the site may look broken on phones." });
  add({ id: "lang", ok: !!h.lang, severity: "low", title: "Sayfa dili", detail: h.lang ? `Dil: ${h.lang}` : "Sayfa dili belirtilmemiş (html lang).", title_en: "Page language", detail_en: h.lang ? `Language: ${h.lang}` : "Page language not set (html lang)." });
  add({ id: "content", ok: h.textLen >= 800, severity: "medium", title: "Ana sayfadaki metin", detail: h.textLen >= 800 ? "Ana sayfada yeterli metin var." : `Ana sayfada çok az okunabilir metin var (~${h.textLen} karakter). İçerik yalnızca JavaScript ile yükleniyorsa bazı yapay zekâ tarayıcıları göremez.`,
    title_en: "Text on the home page", detail_en: h.textLen >= 800 ? "Enough readable text on the home page." : `Very little readable text on the home page (~${h.textLen} characters). If content loads only via JavaScript, some AI crawlers can't see it.` });
  add({ id: "llms_txt", ok: llms.status > 0 && llms.status < 400 && llms.text.length > 20, severity: "info", title: "llms.txt dosyası",
    detail: llms.status > 0 && llms.status < 400 && llms.text.length > 20 ? "llms.txt bulundu." : "llms.txt yok. Yeni bir öneri; henüz tüm asistanlar kullanmıyor, etkisi kanıtlanmış değil.",
    title_en: "llms.txt file", detail_en: llms.status > 0 && llms.status < 400 && llms.text.length > 20 ? "llms.txt found." : "No llms.txt. A new proposal; not all assistants use it yet and its effect isn't proven." });

  const pageLang = /^en\b/i.test(h.lang) ? "en" : "tr";
  return { url: base, status: "ok", checks, factDraft: extractFactDraft(home.text, pageLang) };
}
