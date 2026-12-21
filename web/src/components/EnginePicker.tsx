// Hangi yapay zekâlara sorulacağı (0088): paket kaç motora izin veriyorsa o kadar seçilir. Değişiklik ayda 1 kez; kural sunucuda da denetlenir.
import { useEffect, useState } from "react";
import { useLoad } from "../lib/app";
import { api } from "../lib/data";
import { L, isEn } from "../lib/i18n";
import { friendlyError } from "../lib/supabase";

export const ENGINE_NAMES: Record<string, string> = { openai: "ChatGPT", gemini: "Gemini", claude: "Claude", perplexity: "Perplexity" };
export const engineList = (ids: string[]) => {
  const n = ids.map((x) => ENGINE_NAMES[x] ?? x);
  return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} ${isEn() ? "and" : "ve"} ${n[n.length - 1]}`;
};

export function EnginePicker({ workspaceId, mobile = false, onSaved }: { workspaceId: string; mobile?: boolean; onSaved?: () => void }) {
  const cfg = useLoad(() => api.engines(workspaceId), [workspaceId]);
  const [sel, setSel] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const c = cfg.data;
  useEffect(() => { if (c) setSel(c.engines); }, [c?.engines.join(",")]);
  if (!c) return null;
  const adding = c.engines.every((e) => sel.includes(e));
  const changed = sel.length !== c.engines.length || !adding;
  const allowed = c.can_change || adding;
  const next = new Date(`${c.next_change}T00:00:00`).toLocaleDateString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "long" });
  async function save() {
    setBusy(true); setMsg(null);
    try { await api.setEngines(workspaceId, sel); cfg.reload(); setMsg({ ok: true, text: L("Kaydedildi. Sonraki ölçümden itibaren geçerli.", "Saved. It applies from the next measurement.") }); onSaved?.(); }
    catch (e) { setMsg({ ok: false, text: friendlyError(e) }); } finally { setBusy(false); }
  }
  return (
    <div role="group" aria-label={L("Ölçülecek yapay zekâlar", "AIs to measure")} className={mobile ? "card" : undefined} style={{ display: "flex", flexDirection: "column", gap: mobile ? 8 : 6 }}>
      <span className="muted small">{c.max_engines >= 4
        ? L("Sorularınız işaretli yapay zekâlara sorulur.", "Your questions are asked to the selected AIs.")
        : L(`Paketinizde ${c.max_engines} yapay zekâ seçebilirsiniz. Başkasını seçmek için önce birinin işaretini kaldırın.`, `Your plan includes ${c.max_engines} AIs. To pick another, clear one first.`)}</span>
      {Object.keys(ENGINE_NAMES).map((e) => {
        const on = sel.includes(e);
        return <label key={e} style={{ minHeight: 44, display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}><input type="checkbox" checked={on} disabled={busy || (!on && sel.length >= c.max_engines)} onChange={() => { setMsg(null); setSel(on ? sel.filter((x) => x !== e) : [...sel, e]); }} style={{ width: 24, height: 24, minHeight: 0, margin: 0, accentColor: "#0F6E5C", flexShrink: 0 }} /><span>{ENGINE_NAMES[e]}</span></label>;
      })}
      <span className="muted small">{allowed
        ? L("Haftaları doğru karşılaştırabilmek için seçim ayda 1 kez değiştirilebilir.", "The selection can change once a month so weeks stay comparable.")
        : L(`Bu ay seçiminizi değiştirdiniz. Yeniden değiştirebileceğiniz tarih: ${next}.`, `You already changed it this month. You can change it again on ${next}.`)}</span>
      {changed && allowed && <button type="button" className={mobile ? "btn btn-primary" : "btn btn-primary btn-small"} disabled={busy || sel.length === 0} onClick={save}>{busy ? L("Bekleyin…", "Wait…") : L("Seçimi kaydet", "Save selection")}</button>}
      {msg && <p className={msg.ok ? (mobile ? "ok" : "success-box") : "caution"} role="status">{msg.text}</p>}
    </div>
  );
}
