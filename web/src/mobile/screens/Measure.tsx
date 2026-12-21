// "Ölç" (alt menünün ortası, 13 Aralık tasarım yenilemesi): sorulacak sorular görünür, altında tek büyük "Ölçümü başlat".
// Kurallar (hak, ücretsiz pakette ayda 1 ölçüm, canlı ölçüm bütçesi) measure.ts'te; ana sayfadakiyle aynıdır.
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLoad } from "../../lib/app";
import { api } from "../../lib/data";
import { formatDateTime } from "../../lib/report";
import { L } from "../../lib/i18n";
import { Err, Head, Icon, LoadError, Spinner } from "../ui";
import { useMeasure } from "../measure";
import { NoBrand, useSelectedBrand } from "./Home";

export function Measure() {
  const nav = useNavigate();
  const sel = useSelectedBrand();
  const b = sel.brand;
  const m = useMeasure(b);
  // Soru soru ilerleme (13 Aralık): süren ölçümde cevabı gelmiş sorular; 8 sn'de bir okunur, cevap metni okunmaz
  const pid = m.pending?.id;
  const asked = useLoad(() => (pid ? api.askedPrompts(pid) : Promise.resolve([] as string[])), [pid], { keepOnError: true });
  useEffect(() => {
    if (!pid) return;
    const t = setInterval(() => asked.reload(), 8_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid]);
  if (sel.loading) return <Spinner />;
  if (!b) return <NoBrand sel={sel} />;
  if (m.runs.error && !m.runs.data) return <LoadError full retry={() => m.runs.reload()} />;
  if (!m.runs.data || !m.prompts.data) return <Spinner />;
  const qs = m.activePrompts;
  const pending = m.pending;

  return (
    <div className="screen">
      <Head title={L("Ölç", "Measure")} right={<span className="muted small brandname">{b.name}</span>} />
      {pending ? (() => {
        const done = new Set(asked.data ?? []);
        const n = qs.filter((p) => done.has(p.id)).length;
        const all = qs.length > 0 && n >= qs.length;
        return (
          <section className="card waiting" role="status" aria-live="polite">
            <h2 className="h2">{pending.status === "queued" ? L("Ölçüm sırada", "Measurement queued") : L("Yapay zekâya soruyoruz", "Asking the AI")}</h2>
            <div className="meter-lg" aria-hidden="true"><i style={{ width: `${qs.length ? Math.max(6, Math.round((n / qs.length) * 100)) : 6}%` }} /></div>
            <p className="m0" style={{ fontWeight: 600 }}>{all
              ? L("Bütün sorular soruldu, sonuç hazırlanıyor", "All questions asked, preparing the result")
              : L(`${qs.length} sorudan ${n} tanesi tamam`, `${n} of ${qs.length} questions done`)}</p>
            <ul className="qlist ticks">
              {qs.map((p) => {
                const ok = done.has(p.id);
                return <li key={p.id} className={ok ? "done" : ""}><span className="tick" aria-label={ok ? L("Soruldu", "Asked") : L("Sırada", "Waiting")}>{ok ? Icon.check : null}</span><span>{p.text}</span></li>;
              })}
            </ul>
            <div className="note-row">{Icon.bell}<span>{L("Beklemeniz gerekmiyor. Uygulamayı kapatabilirsiniz; bitince sonuç ana sayfada olur.", "No need to wait. You can close the app; the result will be on the home screen when it's done.")}</span></div>
            <p className="muted small m0">{L(`Başlangıç: ${formatDateTime(pending.created_at)}`, `Started ${formatDateTime(pending.created_at)}`)}</p>
            <button className="btn btn-ghost" onClick={() => nav("/ana")}>{L("Ana sayfaya dön", "Back to home")}</button>
          </section>
        );
      })() : (
        <>
          <div>
            <h2 className="h2">{qs.length ? L("Yapay zekâya bunları soracağız", "We'll ask the AIs these") : L("Henüz soru yok", "No questions yet")}</h2>
            <p className="m0 muted small">{qs.length
              ? L("Müşterilerinizin soracağı sorular. Her birini yapay zekâya sorar, sizi önerip önermediğine bakarız.", "Questions your customers would ask. We ask the AI each one and check whether it recommends you.")
              : L("Ölçüm için en az bir soru gerekiyor. Müşterinizin yapay zekâya soracağı bir soru ekleyin.", "A measurement needs at least one question. Add a question your customer would ask an AI.")}</p>
          </div>
          {qs.length > 0 && (
            <ul className="qlist">
              {qs.map((p) => <li key={p.id}>{Icon.chat}<span>{p.text}</span></li>)}
            </ul>
          )}
          <button className="btn btn-text" style={{ alignSelf: "flex-start", padding: 0 }} onClick={() => nav("/rapor?b=sorular")}>{qs.length ? L("Soruları değiştir", "Change questions") : L("Soru ekle", "Add a question")}</button>
          <div className="sp" />
          {m.lastFailed && (
            <p className="note-warn" role="status">{m.lastFailed.status === "budget_blocked"
              ? L("Son ölçüm tamamlanamadı: bu ayki hakkınız ya da kullanım sınırınız yetmedi.", "The last measurement didn't finish: this month's credits or usage limit ran out.")
              : L("Son ölçüm tamamlanamadı: yapay zekâ servislerine ulaşılamadı. Tekrar deneyebilirsiniz.", "The last measurement didn't finish: the AI services couldn't be reached. You can try again.")}</p>
          )}
          {m.sim ? <p className="muted small m0">{L("Bu bir demo marka; gerçek ölçüm yapılmaz.", "This is a demo brand; no real measurement is made.")}</p>
            : m.freeUsed ? (
              <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span>{L(`Bu ayki ücretsiz ölçümünüzü kullandınız. Sonraki ölçüm: ${m.nextMonth}.`, `You've used this month's free measurement. Next one: ${m.nextMonth}.`)}</span>
                <button className="btn btn-ghost" onClick={() => nav("/paket")}>{L("Daha sık ölçüm için paketleri gör", "See plans for more frequent measurement")}</button>
              </div>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={() => void m.start()} disabled={m.busy || !qs.length}>{Icon.play}{m.busy ? L("Başlatılıyor…", "Starting…") : L("Ölçümü başlat", "Start measuring")}</button>
            )}
          <Err msg={m.err} />
          <p className="muted small m0 center-t">
            {m.free && m.monthly != null && L(`Ücretsiz pakette ayda ${m.monthly} ölçüm hakkı. `, `Free plan: ${m.monthly} measurement a month. `)}
            {!m.free && m.usageLine}
          </p>
        </>
      )}
    </div>
  );
}
