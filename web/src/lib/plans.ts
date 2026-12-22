// Paket bilgisi ve paket cümlesi: panel ve uygulama aynı metni kullanır. Rakamlar yalnız plans.json'da.
import data from "./plans.json";
import { L, isEn } from "./i18n";

export type PlanSpec = { id: string; store: string | null; tr: string; en: string; price: number; brands: number; maxQuestions: number; rivals: number; answers: number; engines: number; weeklyQuestions: number; extras: boolean; team: number };
export const PLANS = data.plans as PlanSpec[];
export const planSpec = (id: string) => PLANS.find((p) => p.id === id);
const num = (n: number) => n.toLocaleString(isEn() ? "en-US" : "tr-TR");

/** TruthGuard, ürün doğruluğu ve Google Shopping: Gümüş ve üstü (sunucudaki has_extras ile aynı). */
export const hasExtras = (c: { kind: string; plan: string } | null | undefined) =>
  c?.kind === "growth_lab" || (!!c?.plan && c.plan !== "free" && (planSpec(c.plan)?.extras ?? true));

export function planText(p: PlanSpec): string {
  const engTr = p.engines === 4 ? "ChatGPT, Gemini, Claude ve Perplexity'nin dördü de" : `ChatGPT, Gemini, Claude ve Perplexity'den seçeceğiniz ${p.engines} yapay zekâ`;
  const engEn = p.engines === 4 ? "All four: ChatGPT, Gemini, Claude and Perplexity" : `Any ${p.engines} of ChatGPT, Gemini, Claude and Perplexity`;
  return L(
    `${p.brands} marka, marka başına ${p.rivals} rakip. ${engTr}, canlı web aramasıyla. Ayda ${num(p.answers)} yanıt: her hafta otomatik ölçümle toplam yaklaşık ${num(p.weeklyQuestions)} soruya yeter.${p.extras ? " TruthGuard, ürün kontrolü ve Google Shopping sırası dahil." : ""}`,
    `${p.brands} brand${p.brands > 1 ? "s" : ""}, ${p.rivals} competitors per brand. ${engEn}, with live web search. ${num(p.answers)} answers a month: enough for about ${num(p.weeklyQuestions)} questions in total, measured automatically every week.${p.extras ? " Includes TruthGuard, product checks and Google Shopping position." : ""}`);
}
export const CREDIT_TEXT = () => L("1 yanıt hakkı, bir sorunun bir yapay zekâya bir kez sorulmasıdır. Otomatik ve sizin başlattığınız ölçümler aynı haktan düşer. Haklar her ay abonelik gününüzde yenilenir.",
  "One answer credit is one question asked to one AI once. Automatic measurements and the ones you start use the same credits. Credits renew every month on your subscription day.");
