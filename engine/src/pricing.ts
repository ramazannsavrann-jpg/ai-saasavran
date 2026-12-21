// Paket maliyet hesabı. Rakamlar provider fiyat kartlarından gelir; varsayımlar açıkça adlandırılır.

import { GEMINI_FREE_DEFAULT } from "./providers/gemini.ts";
import { OPENAI_DEFAULT } from "./providers/openai.ts";
import { CLAUDE_DEFAULT } from "./providers/claude.ts";
import { PERPLEXITY_DEFAULT } from "./providers/perplexity.ts";
import { estimateCost, type ProviderConfig } from "./providers/types.ts";

export const WEEKS_PER_MONTH = 52 / 12; // 4,33

export interface PlanSpec {
  name: string;
  priceUsd: number;
  brands: number;
  promptsPerBrand: number;
  repetitions: number;
  runsPerMonth: number; // haftalık = 4,33
  engines: ("gemini" | "openai" | "perplexity" | "claude")[];
  /** Motor başına farklı tekrar sayısı (yoksa repetitions). Müşteri paketlerinde Claude 1 tekrar çalışır. */
  engineReps?: Partial<Record<"gemini" | "openai" | "perplexity" | "claude", number>>;
}

/** Tipik çağrı varsayımları (gerçek ölçümle güncellenecek). */
export interface CallAssumption { inputTokens: number; outputTokens: number; searchCalls: number }

export interface Scenario {
  name: string;
  geminiGroundingCharged: boolean; // false = ücretsiz/ücretli katmanın bedava dayanak kotası içinde
  calls: Record<"gemini" | "openai" | "perplexity" | "claude", CallAssumption>;
  overheadPerBrandUsd: number;     // sınıflandırma + öneri üretimi (LLM)
  infraPerCustomerUsd: number;     // barındırma payı
  paymentFeeRate: number;          // ödeme sağlayıcısı komisyonu: Paddle %5 (paddle.com/pricing, 11 Kasım 2026)
  paymentFeeFixedUsd: number;      // işlem başına sabit ücret: Paddle 0,50 $
}

const CARDS: Record<"gemini" | "openai" | "perplexity" | "claude", ProviderConfig> = {
  gemini: GEMINI_FREE_DEFAULT,
  openai: OPENAI_DEFAULT,
  perplexity: PERPLEXITY_DEFAULT,
  claude: CLAUDE_DEFAULT,
};

export function costPerCall(engine: keyof typeof CARDS, a: CallAssumption, s: Scenario): number {
  const p = CARDS[engine].price;
  let perCall = p.perCall * a.searchCalls;
  if (engine === "gemini" && !s.geminiGroundingCharged) perCall = 0;
  return estimateCost({ ...p, perCall }, a.inputTokens, a.outputTokens);
}

export interface PlanCost {
  plan: string;
  priceUsd: number;
  engineCallsPerMonth: number;
  apiUsd: number;
  overheadUsd: number;
  infraUsd: number;
  paymentFeeUsd: number;
  totalCostUsd: number;
  grossMarginPct: number;
  perEngineUsd: Record<string, number>;
}

export function planCost(plan: PlanSpec, s: Scenario): PlanCost {
  const callsFor = (e: keyof typeof CARDS) => plan.brands * plan.promptsPerBrand * (plan.engineReps?.[e] ?? plan.repetitions) * plan.runsPerMonth;
  const perEngineUsd: Record<string, number> = {};
  let apiUsd = 0, totalCalls = 0;
  for (const e of plan.engines) {
    const c = callsFor(e) * costPerCall(e, s.calls[e], s);
    perEngineUsd[e] = c;
    apiUsd += c;
    totalCalls += callsFor(e);
  }
  const overheadUsd = plan.brands * s.overheadPerBrandUsd;
  const paymentFeeUsd = plan.priceUsd > 0 ? plan.priceUsd * s.paymentFeeRate + s.paymentFeeFixedUsd : 0;
  const totalCostUsd = apiUsd + overheadUsd + s.infraPerCustomerUsd + paymentFeeUsd;
  return {
    plan: plan.name,
    priceUsd: plan.priceUsd,
    engineCallsPerMonth: Math.round(totalCalls),
    apiUsd, overheadUsd, infraUsd: s.infraPerCustomerUsd, paymentFeeUsd, totalCostUsd,
    grossMarginPct: plan.priceUsd > 0 ? ((plan.priceUsd - totalCostUsd) / plan.priceUsd) * 100 : -Infinity,
    perEngineUsd,
  };
}

/** Ücretsiz Gemini kotasıyla kaç marka aynı anda izlenebilir? */
export function freeTierCapacity(plan: PlanSpec, dailyLimit = GEMINI_FREE_DEFAULT.freeDailyCallLimit!): number {
  const callsPerBrandPerMonth = plan.promptsPerBrand * plan.repetitions * plan.runsPerMonth;
  return Math.floor((dailyLimit * 30) / callsPerBrandPerMonth);
}

// ---- Varsayılan paketler ve senaryolar ----
const typical = {
  gemini: { inputTokens: 150, outputTokens: 700, searchCalls: 1 },
  // GERÇEK ÖLÇÜM (7 Kasım 2026, 30 canlı cevap, gpt-6-luna): ort. 17.400 girdi / 670 çıktı token, ~1,7 arama → 0,0194 $/cevap
  openai: { inputTokens: 17_400, outputTokens: 670, searchCalls: 1.7 },
  // GERÇEK ÖLÇÜM (14 Kasım 2026, 1 canlı çağrı): 4.105 girdi / 201 çıktı token, 2 arama, API toplam 0,00402 $ bildirdi. Arama bedeli bu toplamın içinde; burada yalnız token (≈0,0047 $, hafif temkinli).
  perplexity: { inputTokens: 4_100, outputTokens: 200, searchCalls: 0 },
  // GERÇEK ÖLÇÜM (11 Kasım 2026, 20 canlı cevap, claude-haiku-5-5): 0,384 $ / 20 = 0,0192 $/cevap. Token dağılımı varsayımdır; toplam ölçüme eşitlenmiştir.
  claude: { inputTokens: 17_000, outputTokens: 700, searchCalls: 1.7 },
};

export const SCENARIOS: Scenario[] = [
  {
    name: "Tipik", geminiGroundingCharged: false, calls: typical,
    overheadPerBrandUsd: 0.5, infraPerCustomerUsd: 1.25, paymentFeeRate: 0.05, paymentFeeFixedUsd: 0.5,
  },
  {
    name: "Kötü durum", geminiGroundingCharged: true,
    calls: { ...typical, openai: { inputTokens: 40_000, outputTokens: 3_000, searchCalls: 2 }, claude: { inputTokens: 40_000, outputTokens: 3_000, searchCalls: 2 }, perplexity: { inputTokens: 8_000, outputTokens: 1_000, searchCalls: 2 } },
    overheadPerBrandUsd: 1.0, infraPerCustomerUsd: 2.5, paymentFeeRate: 0.05, paymentFeeFixedUsd: 0.5,
  },
];

export const PLANS: PlanSpec[] = [
  { name: "Starter (eski öneri: 50 soru, 3 tekrar)", priceUsd: 29, brands: 1, promptsPerBrand: 50, repetitions: 3, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "perplexity"] },
  { name: "Starter (yeni: 25 soru, 2 tekrar)", priceUsd: 29, brands: 1, promptsPerBrand: 25, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "perplexity"] },
  { name: "Starter önerisi (ChatGPT + Gemini, 20 soru, 2 tekrar)", priceUsd: 29, brands: 1, promptsPerBrand: 20, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai"] },
  { name: "Starter — sadece Gemini (bugünkü durum)", priceUsd: 29, brands: 1, promptsPerBrand: 25, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini"] },
  { name: "Pro (eski: 3 marka, 50 soru, 3 tekrar)", priceUsd: 79, brands: 3, promptsPerBrand: 50, repetitions: 3, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "perplexity"] },
  { name: "Pro (yeni: 3 marka, 30 soru, 2 tekrar)", priceUsd: 79, brands: 3, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "perplexity"] },
  { name: "Agency (yeni: 10 marka, 30 soru, 2 tekrar)", priceUsd: 199, brands: 10, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "perplexity"] },
  // ---- Güncel paketler (7 Kasım 2026, ChatGPT tarzı) — migration 0007 ile aynı ----
  { name: "Free (15 soru, Gemini aramasız, haftada 1 tekrar)", priceUsd: 0, brands: 1, promptsPerBrand: 15, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini"] },
  { name: "Plus (1 marka, 25 soru, ChatGPT canlı + Gemini)", priceUsd: 20, brands: 1, promptsPerBrand: 25, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai"] },
  { name: "Pro (5 marka, 30 soru, ChatGPT canlı + Gemini)", priceUsd: 99, brands: 5, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai"] },
  { name: "Business (15 marka, 30 soru, ChatGPT canlı + Gemini)", priceUsd: 249, brands: 15, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai"] },
  // ---- 21 Kasım 2026 fiyatları (0060): 60 / 300 / 876 $ (maliyet x5, komisyon dahil) ----
  { name: "Plus 60 $ (ChatGPT + Claude + Perplexity + Gemini)", priceUsd: 60, brands: 1, promptsPerBrand: 25, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"], engineReps: { claude: 1, perplexity: 1 } },
  { name: "Pro 300 $ (ChatGPT + Claude + Perplexity + Gemini)", priceUsd: 300, brands: 5, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"], engineReps: { claude: 1, perplexity: 1 } },
  { name: "Business 876 $ (ChatGPT + Claude + Perplexity + Gemini)", priceUsd: 876, brands: 15, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"], engineReps: { claude: 1, perplexity: 1 } },
  // ---- 22 Aralık 2026 paketleri (0088, web/src/lib/plans.json): aylık yanıt hakkı; her soru seçilen motora 1 kez; en pahalı motor seçimi varsayılır ----
  { name: "Bronz 40 $ (1 marka, 20 soru, 2 motor)", priceUsd: 40, brands: 1, promptsPerBrand: 20, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["openai", "gemini"] },
  { name: "Gümüş 130 $ (1 marka, 60 soru, 3 motor)", priceUsd: 130, brands: 1, promptsPerBrand: 60, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["openai", "gemini", "claude"] },
  { name: "Altın 250 $ (3 marka, toplam 90 soru, 4 motor)", priceUsd: 250, brands: 3, promptsPerBrand: 30, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"] },
  { name: "Platin 400 $ (5 marka, toplam 160 soru, 4 motor)", priceUsd: 400, brands: 5, promptsPerBrand: 32, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"] },
  { name: "Elmas 1500 $ (15 marka, toplam ~700 soru, 4 motor)", priceUsd: 1500, brands: 15, promptsPerBrand: 46, repetitions: 1, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude", "perplexity"] },
  // ---- 11 Kasım 2026: Claude müşteri paketlerinde (ChatGPT 2 tekrar, Claude 1 tekrar) — işçi ve migration 0017 ile aynı ----
  { name: "Plus + Claude (1 marka, 25 soru)", priceUsd: 20, brands: 1, promptsPerBrand: 25, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude"], engineReps: { claude: 1 } },
  { name: "Pro + Claude (5 marka, 30 soru)", priceUsd: 99, brands: 5, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude"], engineReps: { claude: 1 } },
  { name: "Business + Claude (15 marka, 30 soru)", priceUsd: 249, brands: 15, promptsPerBrand: 30, repetitions: 2, runsPerMonth: WEEKS_PER_MONTH, engines: ["gemini", "openai", "claude"], engineReps: { claude: 1 } },
];

/** Güncel paketlerin aylık ücretli harcama tavanı (migration 0088, 22 Aralık 2026). Tavan + ödeme komisyonu < fiyat olmalı. */
export const PAID_CAPS: Record<string, number> = { "Bronz": 8, "Gümüş": 30, "Altın": 55, "Platin": 95, "Elmas": 750 };
