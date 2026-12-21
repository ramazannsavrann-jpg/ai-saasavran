// Ölçüm başlatma mantığı tek yerde (13 Aralık tasarım yenilemesi): ana sayfadaki ilk ölçüm düğmesi ve alt menüdeki
// "Ölç" ekranı aynı kuralları kullanır. Kurallar eski ana sayfadakiyle aynıdır, yalnız taşındı:
// - Canlı (ücretli) ölçüm yalnız izin ve bütçe varsa; yoksa aramasız ölçüm (sitedeki kural)
// - Yanıt hakkı (0088): "Ölç" soru × seçili yapay zekâ kadar hak kullanır (sunucudaki request_run ile aynı)
// - Ücretsiz paket ayda 1 ölçüm (0062): hak kullanıldıysa düğme yerine sıradaki tarih
import { useEffect, useState } from "react";
import { useApp, useLoad } from "../lib/app";
import { api, type Brand } from "../lib/data";
import { friendlyError } from "../lib/supabase";
import { L, isEn } from "../lib/i18n";
import { haptic } from "./ui";

export function useMeasure(b: Brand | null) {
  const { current } = useApp();
  // keepOnError: ölçüm beklerken 15 sn'lik yoklamada geçici bir hata ekranı silmez, yoklama sürer
  const runs = useLoad(() => (b ? api.runs(b.id) : Promise.resolve([])), [b?.id], { keepOnError: true });
  const runsReady = !!runs.data;
  const usage = useLoad(() => (current ? api.usage(current.id) : Promise.resolve(null)), [current?.id]);
  const monthly = useLoad(() => (usage.data?.plan_id === "free" ? api.monthlyRuns("free") : Promise.resolve(null)), [usage.data?.plan_id]);
  const prompts = useLoad(() => (b ? api.prompts(b.id) : Promise.resolve([])), [b?.id]);
  const sim = b?.data_origin === "simulated";
  const canLive = !!current?.paid_live_allowed && !sim;
  const quota = useLoad(() => (current ? api.quota(current.id) : Promise.resolve(null)), [current?.id], { skip: !runsReady });
  const budget = useLoad(() => (canLive && current ? api.paidBudget(current.id) : Promise.resolve(null)), [canLive, current?.id], { skip: !runsReady });
  const eng = useLoad(() => (canLive && current ? api.engines(current.id) : Promise.resolve(null)), [canLive, current?.id], { skip: !runsReady });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const runList = runs.data ?? [];
  const pending = runList.find((r) => r.status === "queued" || r.status === "running") ?? null;
  // 1 Aralık: son ölçüm tamamlanamadıysa sessizce kaybolmasın
  const latest = runList[0];
  const lastFailed = !pending && latest && (latest.status === "failed" || latest.status === "budget_blocked") ? latest : null;
  useEffect(() => {
    if (!pending) return;
    const t = setInterval(() => runs.reload(), 15_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending?.id]);

  const q = quota.data;
  const u = usage.data;
  const budgetLeft = budget.data ? Number(budget.data.cap_usd) - Number(budget.data.spent_usd) : 0;
  const willLive = canLive && budgetLeft >= 0.05;
  const activePrompts = (prompts.data ?? []).filter((p) => p.active);
  const engines = eng.data?.engines ?? [];
  const need = activePrompts.length * engines.length; // abone: soru × seçili yapay zekâ (0088)
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  // Sınır veritabanından (plans.monthly_runs); sunucudaki runs_this_month gibi bu ayki tüm ölçümler sayılır
  const runsThisMonth = runList.filter((r) => r.status !== "failed" && r.status !== "budget_blocked" && !["seed", "recovery"].includes(r.trigger) && new Date(r.created_at) >= monthStart).length;
  const free = u?.plan_id === "free";
  const freeUsed = free && monthly.data != null && runsThisMonth >= monthly.data;
  const nextMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1).toLocaleDateString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "long" });

  async function start(): Promise<boolean> {
    if (!b) return false;
    setBusy(true); setErr(null); haptic.tap();
    if (q?.hybrid && need > q.manual_left) {
      setBusy(false);
      setErr(L(`Yanıt hakkınız yetmiyor: bu ölçüm ${need} hak kullanır, bu ay ${q.manual_left} hakkınız kaldı. Hakkınız yeni ay başında yenilenir.`, `Not enough answer credits: this measurement uses ${need}, you have ${q.manual_left} left this month. Credits renew next month.`));
      return false;
    }
    try { await api.requestRun(b.id, willLive); runs.reload(); usage.reload(); quota.reload(); return true; }
    catch (e) { setErr(friendlyError(e)); return false; }
    finally { setBusy(false); }
  }

  /** Kullanım satırı: hak sistemi (0072) varsa kalan hak, yoksa bu ayki cevap sayısı. */
  const usageLine = q?.hybrid
    ? L(`Bu ay ${q.manual_left.toLocaleString("tr-TR")} yanıt hakkınız kaldı.`, `${q.manual_left.toLocaleString("en-US")} answer credits left this month.`) + (!sim && need > 0 ? L(` Bir ölçüm ${need} hak kullanır.`, ` One measurement uses ${need}.`) : "")
    : u ? L(`Bu ay ${u.engine_calls.toLocaleString("tr-TR")} / ${u.engine_call_limit.toLocaleString("tr-TR")} yapay zekâ cevabı kullanıldı.`, `${u.engine_calls.toLocaleString("en-US")} / ${u.engine_call_limit.toLocaleString("en-US")} AI answers used this month.`) : null;

  return { runs, runsReady, runList, pending, lastFailed, prompts, activePrompts, quota, budget, usage, free, freeUsed, nextMonth, monthly: monthly.data, sim, start, busy, err, setErr, usageLine };
}
