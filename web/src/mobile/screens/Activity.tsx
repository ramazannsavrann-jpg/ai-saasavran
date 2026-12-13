// Bildirimler: müşterinin kendi sonuçlarındaki belirgin değişiklikler ve ölçüm geçmişi ("Haftalık ölçüm yapıldı", "Sorgunuz tamamlandı"). Rakip dili yok.
// ve ölçüm geçmişi. Uyarı mantığı e-posta uyarısıyla aynıdır (engine/src/alerts.ts): ≥10 puan ve istatistiksel olarak belirgin.
import { useLoad } from "../../lib/app";
import { api } from "../../lib/data";
import { sb } from "../../lib/supabase";
import { formatDateTime, providerLabel } from "../../lib/report";
import { L } from "../../lib/i18n";
import { Link, useNavigate } from "react-router-dom";
import { Head, Icon, LoadError, Spinner, goBack, trAbl, trDat } from "../ui";
import { useSelectedBrand } from "./Home";

interface Drop { provider: string; prev: { k: number; n: number }; now: { k: number; n: number }; lost: number; lost_items?: { prompt: string; instead: string | null }[] }
interface Alert { run_id: string; checked_at: string; measurement_type: string; detail: { drops?: Drop[] } | null }
const pctOf = (x: { k: number; n: number }) => (x.n ? Math.round((x.k / x.n) * 100) : 0);

export function Activity() {
  const nav = useNavigate();
  const sel = useSelectedBrand();
  const b = sel.brand;
  const alerts = useLoad(async () => {
    if (!b) return [] as Alert[];
    const { data, error } = await sb().rpc("brand_alerts", { p_brand: b.id, p_limit: 20 });
    if (error) { if (error.code === "PGRST202") return [] as Alert[]; throw new Error(error.message); } // fonksiyon yoksa boş; bağlantı hatası boş sayılmaz
    return (data ?? []) as Alert[];
  }, [b?.id]);
  const runs = useLoad(() => (b ? api.runs(b.id) : Promise.resolve([])), [b?.id]);
  if (sel.failed || alerts.error || runs.error) return <LoadError full retry={() => { sel.retry(); alerts.reload(); runs.reload(); }} />;
  // İki liste de gelene kadar iskelet: ölçüm geçmişi gelmeden "Henüz ölçüm yok" görünmesin
  if (sel.loading || !alerts.data || !runs.data) return <Spinner />;
  const list = alerts.data ?? [];
  const done = (runs.data ?? []).filter((r) => r.status === "done" || r.status === "failed" || r.status === "budget_blocked").slice(0, 10);

  return (
    <div className="screen">
      <Head title={L("Bildirimler", "Alerts")} back={() => goBack(nav)} right={sel.brand ? <span className="muted small" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "55vw", display: "inline-block" }}>{sel.brand.name}</span> : undefined} />
      <h2 className="label">{L("Düşüş uyarıları", "Drop alerts")}</h2>
      {list.length === 0 ? <p className="muted" style={{ margin: 0 }}>{L("Şu an uyarı yok. Önerilme oranınız belirgin düşerse burada görünür ve bildirim gelir.", "No alerts. If your recommendation rate drops clearly, it shows here and you get notified.")}</p> : list.map((a) => (
        (a.detail?.drops ?? []).map((d, i) => (
          <article key={`${a.run_id}-${i}`} className="card" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ color: "var(--warn)", fontWeight: 700, fontSize: 14 }}>{L("Sonucunuz değişti", "Your result changed")} · {providerLabel(d.provider)}</span>
            <span style={{ fontWeight: 600 }}>{L(`Önerilme oranınız %${trAbl(pctOf(d.prev))} %${trDat(pctOf(d.now))} indi.`, `Your recommendation rate went from ${pctOf(d.prev)}% to ${pctOf(d.now)}%.`)}</span>
            {(d.lost_items ?? []).map((x, j) => (
              <span key={j} className="muted small" style={{ lineHeight: 1.4 }}>{L(`“${x.prompt}” sorusunda bu ölçümde önerilmediniz.`, `Not recommended for “${x.prompt}” in this measurement.`)}</span>
            ))}
            <span className="muted small">{formatDateTime(a.checked_at)}</span>
          </article>
        ))
      ))}
      <h2 className="label">{L("Ölçümleriniz", "Your measurements")}</h2>
      {done.length === 0 ? <p className="muted" style={{ margin: 0 }}>{L("Henüz ölçüm yok.", "No measurements yet.")}</p> : (
        <div className="list">
          {done.map((r) => (
            <Link key={r.id} className="row" to="/rapor">
              <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                <span style={{ fontWeight: 600 }}>{r.status !== "done" ? L("Ölçüm tamamlanamadı", "Measurement failed") : r.trigger === "weekly" ? L("Haftalık ölçüm bitti", "Weekly measurement done") : L("Ölçüm bitti", "Measurement done")}</span>
                <span className="muted small time">{formatDateTime(r.created_at)}</span>
              </span>
              <span className="muted">{Icon.chevron}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
