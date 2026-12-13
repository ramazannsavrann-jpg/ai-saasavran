// Üye olmadan deneme taslağı (13 Aralık tasarım yenilemesi): kişi önce işletmesini yazıp sorularını görür, üyelik en sonda.
// Taslak yalnız telefonda saklanır (sunucuya gitmez); hesap açılınca kurulum ekranı markayı bu sorularla açar ve ölçümü başlatır.
// Hesap açılmadan hiçbir yapay zekâ çağrısı yapılmaz (boşa API harcaması yok).
import type { Intent } from "../lib/data";

export interface Draft { name: string; offering: string; city: string; website: string; questions: { text: string; intent: Intent }[]; at: number }
const KEY = "mobil-taslak";
const MAX_AGE = 7 * 24 * 3600_000;

export function getDraft(): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null") as Draft | null;
    if (!d || typeof d.name !== "string" || Date.now() - (d.at ?? 0) > MAX_AGE) return null;
    return { name: d.name, offering: d.offering ?? "", city: d.city ?? "", website: d.website ?? "", questions: Array.isArray(d.questions) ? d.questions : [], at: d.at };
  } catch { return null; }
}
export function saveDraft(patch: Partial<Draft>): Draft {
  const d = { ...(getDraft() ?? { name: "", offering: "", city: "", website: "", questions: [] }), ...patch, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* yok say */ }
  return d;
}
export function clearDraft() { try { localStorage.removeItem(KEY); } catch { /* yok say */ } }
/** Taslak hesap açmaya hazır mı: ad, ne sattığı ve en az bir soru. */
export const draftReady = (d: Draft | null): d is Draft => !!d && !!d.name.trim() && !!d.offering.trim() && d.questions.length > 0;
