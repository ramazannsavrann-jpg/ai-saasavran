// Ham sayımlardan rapor metrikleri. Güven aralığı motorla aynı fonksiyondan gelir.
import { isLowSample, questionInterval, type QuestionStats } from "../../../engine/src/metrics.ts";
import { domainStem, isUnlistable, listedNames, visStats } from "../../../engine/src/insights.ts";
import { L, isEn } from "./i18n";
import type { VisRow } from "./data";

/** clusters = soru × motor sayısı (küçük örneklem uyarısı); q = soru bazlı toplamlar (aralık; engine/src/metrics.ts questionInterval). */
export interface Rate { value: number; low: number; high: number; k: number; n: number; clusters?: number; q?: QuestionStats | number }
const rate = (k: number, n: number, clusters?: number, q?: QuestionStats | number): Rate => ({ value: n ? k / n : 0, ...questionInterval(k, n, q), k, n, clusters, q });
/** Küçük örneklem uyarısı: 20 cevaptan ya da 10 farklı sorudan az. */
export const lowSample = (r: Rate) => isLowSample(r.n, r.clusters);

export interface RunPoint {
  runId: string; at: string; providers: string[];
  mention: Rate; recommend: Rate; cite: Rate; share: number;
}
export interface CompetitorStat { brandId: string; name: string; isTarget: boolean; recommend: Rate; mention: Rate; share: number }

export const MIN_SAMPLE = 20;

/** Her ölçüm (run) için hedef markanın oranları ve önerilerdeki payı. */
export function series(rows: VisRow[]): RunPoint[] {
  const byRun = new Map<string, VisRow[]>();
  for (const r of rows) byRun.set(r.run_id, [...(byRun.get(r.run_id) ?? []), r]);
  return [...byRun.entries()].map(([runId, rs]) => {
    const target = rs.filter((r) => r.is_target);
    const n = target.reduce((a, r) => a + r.n, 0);
    const sum = (f: (r: VisRow) => number) => target.reduce((a, r) => a + f(r), 0);
    const allRecs = rs.reduce((a, r) => a + r.recommended, 0);
    const cl = target.every((r) => r.prompts != null) ? sum((r) => r.prompts ?? 0) : undefined;
    return {
      runId, at: rs[0].run_at, providers: [...new Set(rs.map((r) => r.provider))],
      mention: rate(sum((r) => r.mentioned), n, cl, visStats(target, "men")),
      recommend: rate(sum((r) => r.recommended), n, cl, visStats(target, "rec")),
      cite: rate(sum((r) => r.cited), n, cl, visStats(target, "cite")),
      share: allRecs ? sum((r) => r.recommended) / allRecs : 0,
    };
  }).sort((a, b) => a.at.localeCompare(b.at));
}

/** Son ölçümde markaların karşılaştırması. */
export function competitorsInRun(rows: VisRow[], runId: string): CompetitorStat[] {
  const rs = rows.filter((r) => r.run_id === runId);
  const byBrand = new Map<string, VisRow[]>();
  for (const r of rs) byBrand.set(r.brand_id, [...(byBrand.get(r.brand_id) ?? []), r]);
  const allRecs = rs.reduce((a, r) => a + r.recommended, 0);
  return [...byBrand.entries()].map(([brandId, b]) => {
    const n = b.reduce((a, r) => a + r.n, 0);
    const rec = b.reduce((a, r) => a + r.recommended, 0);
    const cl = b.every((r) => r.prompts != null) ? b.reduce((a, r) => a + (r.prompts ?? 0), 0) : undefined;
    return {
      brandId, name: b[0].brand_name, isTarget: b[0].is_target,
      recommend: rate(rec, n, cl, visStats(b, "rec")), mention: rate(b.reduce((a, r) => a + r.mentioned, 0), n, cl, visStats(b, "men")),
      share: allRecs ? rec / allRecs : 0,
    };
  }).sort((a, b) => b.recommend.value - a.recommend.value || (a.isTarget ? -1 : 1));
}

export const pct = (v: number) => L(`%${Math.round(v * 100)}`, `${Math.round(v * 100)}%`);
export const rangeText = (r: Rate) => `${pct(r.low)}–${pct(r.high)}`;

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "short" });
}
export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Sayıya Türkçe bulunma eki: 2'sinde, 3'ünde, 10'unda, 0'ında. Okunuştaki son kelimeye göre. */
const UNITS = ["ında", "inde", "sinde", "ünde", "ünde", "inde", "sında", "sinde", "inde", "unda"];
const TENS = ["", "unda", "sinde", "unda", "ında", "sinde", "ında", "inde", "inde", "ında"];
export function numLoc(n: number): string {
  if (isEn()) return String(n);
  const sfx = n === 0 ? UNITS[0] : n % 10 ? UNITS[n % 10] : n % 100 ? TENS[(n % 100) / 10] : n % 1000 ? "ünde" : "inde";
  return `${n}'${sfx}`;
}

export const usd = (v: number) => `${v.toLocaleString(isEn() ? "en-US" : "tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
const oneLabel = (p: string) => (p === "mock" ? L("simülasyon", "simulation") : p === "gemini" ? "Gemini" : p === "openai" ? "ChatGPT (OpenAI)" : p === "claude" ? "Claude (Anthropic)" : p === "perplexity" ? "Perplexity" : p);
/** Ölçümde birden çok motor varsa ("openai,claude") hepsi adıyla yazılır. */
export const providerLabel = (p: string) => p.split(",").filter(Boolean).map(oneLabel).join(" + ");

/**
 * Kaynak fırsatları: rakip önerilirken sizin önerilmediğiniz cevaplarda yapay zekânın baktığı siteler.
 * Rakiplerin kendi siteleri ayrı tutulur (orada yer alamazsınız); geri kalanı içerik/tanıtım fırsatıdır.
 */
export function sourceOpportunities(
  answers: { id: string; cited_urls: string[]; answer_text?: string }[],
  mentions: { response_id: string; brand_id: string; recommended: boolean }[],
  targetId: string,
  brandDomains: string[],
  brandNames: string[] = [],
): { domain: string; count: number; own: boolean }[] {
  const byResp = new Map<string, { target: boolean; comp: boolean }>();
  for (const m of mentions) {
    const v = byResp.get(m.response_id) ?? { target: false, comp: false };
    if (m.recommended) { if (m.brand_id === targetId) v.target = true; else v.comp = true; }
    byResp.set(m.response_id, v);
  }
  const urls = answers.filter((a) => { const v = byResp.get(a.id); return v && v.comp && !v.target; }).flatMap((a) => a.cited_urls ?? []);
  // Rakip sitesi: kayıtlı adresi, adı alan adında geçen rakip ya da cevaplarda seçenek olarak listelenen (izlenmeyen) satıcı (22 Aralık)
  const listed = new Set([...listedNames(answers.map((a) => a.answer_text ?? "")), ...listedNames(brandNames.map((n) => `- ${n}`), 1)]);
  return topDomains(urls, 200).filter((d) => !isUnlistable(d.domain)).slice(0, 12)
    .map((d) => ({ ...d, own: brandDomains.some((b) => d.domain === b || d.domain.endsWith("." + b)) || listed.has(domainStem(d.domain)) }));
}

/** Cevaplarda kaynak gösterilen alan adları, en çok gösterilenden aza. */
export function topDomains(urls: string[], limit = 10): { domain: string; count: number }[] {
  const m = new Map<string, number>();
  for (const u of urls) {
    try { const d = new URL(u).hostname.replace(/^www\./, ""); m.set(d, (m.get(d) ?? 0) + 1); } catch { /* geçersiz adres */ }
  }
  return [...m.entries()].map(([domain, count]) => ({ domain, count })).sort((a, b) => b.count - a.count).slice(0, limit);
}

/** WhatsApp/e-posta ile paylaşılacak düz metin özet (işletme sahibine gönderilen ön rapor). */
export function shareSummary(o: {
  brand: string; at: string; live: boolean; simulated: boolean;
  recommend: { k: number; n: number; value: number }; mention: { k: number; n: number };
  competitors: { name: string; recommend: { k: number; n: number } }[];
  absentPrompts: string[]; topSources: string[];
}): string {
  if (isEn()) {
    const kindEn = o.simulated ? "Simulation (not real data)" : o.live ? "ChatGPT with live web search" : "Gemini without web search (model knowledge)";
    const en = [
      `AI SaaSavran snapshot: ${o.brand}`,
      `Date: ${formatDateTime(o.at)}`,
      `Measured with: ${kindEn}`,
      "",
      `Result: recommended in ${o.recommend.k} of ${o.recommend.n} answers (${pct(o.recommend.value)}); mentioned in ${o.mention.k}.`,
    ];
    const topEn = o.competitors.filter((c) => c.recommend.k > 0).sort((a, b) => b.recommend.k - a.recommend.k).slice(0, 3);
    if (topEn.length) en.push(`Recommended instead of you most often: ${topEn.map((c) => `${c.name} (${c.recommend.k}/${c.recommend.n})`).join(", ")}`);
    if (o.absentPrompts.length) en.push("", "Some questions where you weren't mentioned at all:", ...o.absentPrompts.slice(0, 3).map((p) => `- ${p}`));
    if (o.topSources.length) en.push("", `Sites the AI relied on most: ${o.topSources.slice(0, 5).join(", ")}`);
    en.push("", "Note: one measurement based on a small number of answers; don't read it as final.", "Details: https://aisaasavran.com");
    return en.join("\n");
  }
  const kind = o.simulated ? "Simülasyon (gerçek veri değil)" : o.live ? "ChatGPT, canlı web aramasıyla" : "Gemini, internete bakmadan (model bilgisi)";
  const lines = [
    `AI SaaSavran ön raporu: ${o.brand}`,
    `Tarih: ${formatDateTime(o.at)}`,
    `Ölçüm: ${kind}`,
    "",
    `Sonuç: ${o.recommend.n} cevabın ${numLoc(o.recommend.k)} önerildiniz (${pct(o.recommend.value)}); ${numLoc(o.mention.k)} adınız geçti.`,
  ];
  const top = o.competitors.filter((c) => c.recommend.k > 0).sort((a, b) => b.recommend.k - a.recommend.k).slice(0, 3);
  if (top.length) lines.push(`Sizin yerinize en çok önerilenler: ${top.map((c) => `${c.name} (${c.recommend.k}/${c.recommend.n})`).join(", ")}`);
  if (o.absentPrompts.length) lines.push("", "Hiç anılmadığınız sorulardan bazıları:", ...o.absentPrompts.slice(0, 3).map((p) => `- ${p}`));
  if (o.topSources.length) lines.push("", `Yapay zekânın en çok baktığı siteler: ${o.topSources.slice(0, 5).join(", ")}`);
  lines.push("", "Not: Az sayıda cevaba dayanan tek bir ölçümdür; kesin sonuç gibi okunmamalıdır.", "Ayrıntılar: https://aisaasavran.com");
  return lines.join("\n");
}
