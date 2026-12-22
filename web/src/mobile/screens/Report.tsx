// Rapor: seçili markanın ayrıntıları. Başlıklar: Özet, Sorular, Rakipler, Ölçümler.
// Rakamlar sitedeki raporla aynı kaynaktan ve aynı hesapla gelir (web/src/lib/report.ts, engine/src/metrics.ts).
import { useNavigate } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp, useLoad } from "../../lib/app";
import { api, type MeasurementType, type PromptResult } from "../../lib/data";
import { friendlyError } from "../../lib/supabase";
import { competitorsInRun, formatDate, formatDateTime, lowSample, numLoc, providerLabel, series } from "../../lib/report";
import { confidenceScore } from "../../../../engine/src/metrics.ts";
import { lossCards } from "../../../../engine/src/insights.ts";
import { L, isEn } from "../../lib/i18n";
import { guessIntent } from "../../lib/sectors";
import { Confirm, Err, Head, Icon, LoadError, Sheet, Spinner, shownType } from "../ui";
import { Dots, NoBrand, outOfTen, useSelectedBrand } from "./Home";
import { RivalsBody } from "./Rivals";
import { Term } from "../../components/Term";

const TABS = [
  { id: "ozet", tr: "Özet", en: "Summary" },
  { id: "sorular", tr: "Sorular", en: "Questions" },
  { id: "rakipler", tr: "Rakipler", en: "Competitors" },
  { id: "olcumler", tr: "Ölçümler", en: "Measurements" },
] as const;
type Tab = (typeof TABS)[number]["id"];
const pct = (v: number) => Math.round(v * 100);

export function Report() {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get("b"))?.id ?? "ozet") as Tab;
  const sel = useSelectedBrand();
  const b = sel.brand;
  const runs = useLoad(() => (b ? api.runs(b.id) : Promise.resolve([])), [b?.id]);
  const type = shownType(b, runs.data) as MeasurementType;
  // Tür ölçümlerden çıkar: ölçümler gelmeden sonuç okunmaz (yanlış türün boş sonucu "Henüz ölçüm yok" gösterirdi)
  const vis = useLoad(() => (b ? api.visibility(b.id, type) : Promise.resolve([])), [b?.id, type], { skip: !runs.data });
  if (sel.loading) return <Spinner />;
  if (!b) return <NoBrand sel={sel} />;
  const failed = !!(runs.error || vis.error);
  // Veri gelene kadar iskelet: "Henüz ölçüm yok" bir an bile görünmesin
  const waiting = !failed && (!runs.data || !vis.data);
  const pts = series(vis.data ?? []);
  const last = pts[pts.length - 1];

  return (
    <div className="screen">
      <Head title={L("Rapor", "Report")} right={<span className="muted small" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "55vw", display: "inline-block" }}>{b.name}</span>} />
      <div className="tabs" role="tablist" aria-label={L("Rapor bölümleri", "Report sections")}>
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setParams({ b: t.id }, { replace: true })}>{L(t.tr, t.en)}</button>
        ))}
      </div>
      {failed && tab !== "sorular" && tab !== "rakipler" ? <LoadError retry={() => { runs.reload(); vis.reload(); }} /> : waiting && tab !== "rakipler" ? <Spinner /> : <>
      {tab === "ozet" && <Summary brandId={b.id} pts={pts} rows={vis.data ?? []} type={type} onTab={(t, extra) => setParams({ b: t, ...(extra ?? {}) }, { replace: true })} />}
      {tab === "sorular" && <Questions brandId={b.id} workspaceId={b.workspace_id} lastRunId={last?.runId ?? null} />}
      {tab === "rakipler" && <RivalsBody />}
      {tab === "olcumler" && <Runs list={runs.data ?? []} />}
      </>}
    </div>
  );
}

/** Sayı 0'dan hedefe bir kez sayar (hareketi azaltma ayarında hemen hedefte). */
function CountUp({ to, ms = 900 }: { to: number; ms?: number }) {
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, reduce]);
  return <>{v}</>;
}
const tenText = (n: number) => (isEn() ? `${n} in 10` : `10'da ${n}`);
const engineName = (p: string) => providerLabel(p).replace(/ \(.*\)$/, "");

/**
 * Özet (13 Aralık tasarım yenilemesi): önce kartlar, ayrıntı dokununca. Öneriliyor muyum (sayı sayar, 10 nokta) → Kim önde
 * (çubuklar yarış gibi uzar, "Siz" vurgulu) → Soru haritası (✓/✗, dokununca açıklama) → Zamanla (çizgi çizilir) →
 * Ne yapmalıyım. Hareket bir kez; yalnız gerçekten ölçülen yapay zekâlar gösterilir; pasta grafik yok.
 */
function Summary({ brandId, pts, rows, type, onTab }: { brandId: string; pts: ReturnType<typeof series>; rows: Parameters<typeof series>[0]; type: MeasurementType; onTab: (tab: Tab, extra?: Record<string, string>) => void }) {
  const last = pts[pts.length - 1];
  const nav = useNavigate();
  const sel = useSelectedBrand();
  const brand = sel.brands.find((x) => x.id === brandId) ?? null;
  const conf = useLoad(() => (last ? api.runConfidence(last.runId) : Promise.resolve([])), [last?.runId]);
  const results = useLoad(() => (last ? api.promptResults(last.runId) : Promise.resolve([] as PromptResult[])), [last?.runId]);
  const [pick, setPick] = useState<string | null>(null);
  if (!last) return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <b>{L("Henüz ölçüm yok", "No measurement yet")}</b>
      <p className="muted m0">{L("İlk ölçümden sonra burada yapay zekânın sizi önerip önermediğini, kimin önde olduğunu ve ne yapmanız gerektiğini görürsünüz.", "After the first measurement you'll see here whether the AI recommends you, who's ahead and what to do.")}</p>
      <button className="btn btn-primary" onClick={() => nav("/olc")}>{Icon.play}{L("Ölçümü başlat", "Start measuring")}</button>
    </div>
  );
  const ten = outOfTen(last.recommend.k, last.recommend.n);
  const c = confidenceScore(conf.data ?? []);
  const byEngine = Object.entries(rows.filter((r) => r.run_id === last.runId && r.is_target).reduce<Record<string, { k: number; n: number }>>((acc, r) => {
    const a = acc[r.provider] ?? { k: 0, n: 0 }; a.k += r.recommended; a.n += r.n; acc[r.provider] = a; return acc;
  }, {})).filter(([, v]) => v.n > 0);
  // Kim önde: son ölçümde en çok önerilen 3 rakip + siz (siz ilk 3'te değilseniz sona eklenir)
  const ranking = competitorsInRun(rows, last.runId);
  const rivals = ranking.filter((x) => !x.isTarget);
  const me = ranking.find((x) => x.isTarget);
  const race = [...rivals.slice(0, 3), ...(me ? [me] : [])].sort((x, y) => y.recommend.value - x.recommend.value || (x.isTarget ? -1 : 1));
  // Zamanla: yalnız son ölçümle aynı yapay zekâ setindeki ölçümler (kısa haftalık ölçüm tam ölçümle karışmasın)
  const key = (ps: string[]) => [...ps].sort().join(",");
  const line = pts.filter((p) => key(p.providers) === key(last.providers)).slice(-6);
  const qmap = (results.data ?? []).filter((r) => r.answers > 0);
  const picked = qmap.find((r) => r.prompt_id === pick) ?? null;
  const action = (brand?.top_actions ?? []).find((x) => x.id && x.lang === (isEn() ? "en" : "tr"));
  return (
    <>
      <section className="card rcard" aria-label={L("Öneriliyor muyum?", "Am I recommended?")}>
        <h2 className="h2">{L("Öneriliyor muyum?", "Am I recommended?")} <Term k="oneri" /></h2>
        <div className="score"><span className="big">{isEn() ? <><CountUp to={ten} /> in 10</> : <>10'da <CountUp to={ten} /></>}</span>{lowSample(last.recommend) && <span className="badge-q"><span className="badge b-men">{L("Ön sonuç", "Early result")}</span><Term k="onsonuc" /></span>}</div>
        <Dots on={ten} label={L(`10 noktanın ${ten} tanesi yeşil`, `${ten} of 10 dots green`)} />
        <p className="m0">{L(`Son ölçümde ${last.recommend.n} cevabın ${numLoc(last.recommend.k)} önerildiniz.`, `Recommended in ${last.recommend.k} of ${last.recommend.n} answers last time.`)}</p>
        {byEngine.length > 1 && (
          <div className="eng">
            {byEngine.map(([p, v]) => {
              const t = outOfTen(v.k, v.n);
              return (
                <div key={p} className="eng-row">
                  <span>{engineName(p)}</span>
                  <span className="eng-bar"><i className="grow" style={{ width: `${Math.max(2, t * 10)}%` }} /></span>
                  <b>{tenText(t)}</b>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card rcard" aria-label={L("Kim önde?", "Who's ahead?")}>
        <h2 className="h2">{L("Kim önde?", "Who's ahead?")}</h2>
        {rivals.length ? (
          <>
            <div className="race">
              {race.map((x, i) => {
                const t = outOfTen(x.recommend.k, x.recommend.n);
                return (
                  <div key={x.brandId} className={`race-row${x.isTarget ? " me" : ""}`}>
                    <span className="race-name">{x.isTarget ? L("Siz", "You") : x.name}</span>
                    <span className="race-bar"><i className="grow" style={{ width: `${Math.max(2, t * 10)}%`, animationDelay: `${200 + i * 120}ms` }} /></span>
                    <b>{t}</b>
                  </div>
                );
              })}
            </div>
            <span className="muted small">{L("Her 10 cevaptan kaçında önerildi.", "Recommended in how many of every 10 answers.")}</span>
          </>
        ) : (
          <>
            <p className="muted m0">{L("Rakiplerinizi ekleyin; yapay zekânın onları mı sizi mi önerdiğini yan yana görün.", "Add your competitors to see side by side whether the AI recommends them or you.")}</p>
            <button className="btn btn-ghost" onClick={() => onTab("rakipler")}>{Icon.plus}{L("Rakip ekle", "Add a competitor")}</button>
          </>
        )}
      </section>

      {qmap.length > 0 && (
        <section className="card rcard" aria-label={L("Soru haritası", "Question map")}>
          <h2 className="h2">{L("Soru haritası", "Question map")} <Term k="harita" /></h2>
          <span className="muted small">{L(`${qmap.length} sorunun ${numLoc(qmap.filter((r) => r.target_recommended > 0).length)} önerildiniz. Bir soruya dokunun.`, `Recommended for ${qmap.filter((r) => r.target_recommended > 0).length} of ${qmap.length} questions. Tap one.`)}</span>
          <div className="qmap">
            {qmap.map((r) => {
              const st = r.target_recommended > 0 ? "yes" : r.target_mentioned > 0 ? "mid" : "no";
              return (
                <button key={r.prompt_id} className={`qcell ${st}${pick === r.prompt_id ? " sel" : ""}`} aria-pressed={pick === r.prompt_id} onClick={() => setPick(pick === r.prompt_id ? null : r.prompt_id)}>
                  <span className="qmark" aria-label={st === "yes" ? L("Önerildiniz", "Recommended") : st === "mid" ? L("Adınız geçti", "Mentioned") : L("Önerilmediniz", "Not recommended")}>{st === "yes" ? Icon.check : st === "mid" ? "~" : Icon.cross}</span>
                  <span className="qtext">{r.prompt_text}</span>
                </button>
              );
            })}
          </div>
          {picked && (
            <div className="qdetail" aria-live="polite">
              <b>{picked.prompt_text}</b>
              <span>{picked.target_recommended > 0
                ? L(`${picked.answers} cevabın ${numLoc(picked.target_recommended)} önerildiniz.`, `Recommended in ${picked.target_recommended} of ${picked.answers} answers.`)
                : picked.target_mentioned > 0
                  ? L(`${picked.answers} cevabın ${numLoc(picked.target_mentioned)} adınız geçti ama önerilmediniz.`, `Named in ${picked.target_mentioned} of ${picked.answers} answers but not recommended.`)
                  : L("Bu soruda adınız geçmedi.", "You weren't named for this question.")}
                {picked.target_recommended === 0 && picked.top_competitor ? L(` Yapay zekâ en çok ${picked.top_competitor} önerdi.`, ` The AI recommended ${picked.top_competitor} most.`) : ""}</span>
              <button className="btn btn-text" style={{ alignSelf: "flex-start", padding: 0 }} onClick={() => onTab("sorular", { s: picked.prompt_id })}>{L("Yapay zekâ ne dedi?", "What did the AI say?")}{Icon.chevron}</button>
            </div>
          )}
        </section>
      )}

      <section className="card rcard" aria-label={L("Zamanla", "Over time")}>
        <h2 className="h2">{L("Zamanla", "Over time")}</h2>
        {line.length > 1 ? <TimeLine pts={line} /> : <p className="muted m0">{L("Bir sonraki ölçümden sonra burada ölçümden ölçüme nasıl değiştiğiniz çizilir.", "After your next measurement, a line here shows how you change over time.")}</p>}
      </section>

      <section className="card rcard" aria-label={L("Ne yapmalıyım?", "What should I do?")}>
        <h2 className="h2">{L("Ne yapmalıyım?", "What should I do?")}</h2>
        {action ? (
          <div className="job" style={{ cursor: "default" }}>
            <span className="job-ic" aria-hidden="true">{Icon.bulb}</span>
            <span className="job-txt"><b>{action.title}</b><span className="muted small">{action.action}</span></span>
          </div>
        ) : <p className="muted m0">{L("Önerileriniz bir sonraki ölçümden sonra hazırlanır.", "Your suggestions are prepared after the next measurement.")}</p>}
        <button className="btn btn-primary" onClick={() => nav("/oneriler")}>{L("Yapılacak işleri gör", "See what to do")}</button>
      </section>

      <details className="card rdetails">
        <summary>{L("Ölçüm ayrıntıları", "Measurement details")}</summary>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
          <span className="small">{type === "simulated" ? <b>{L("SİMÜLASYON: gerçek ölçüm değil", "SIMULATION: not a real measurement")}</b> : type === "live_search" ? <>{L("Yapay zekâlara internet araması açıkken soruldu. Bazı sorularda aramaya gerek görmeyip bildiğiyle cevap verebilirler.", "The AIs were asked with web search on. For some questions they may answer from what they know without searching.")} <Term k="canli" /></> : <>{L("Yapay zekâ internette arama yapmadan, kendi bildikleriyle cevap verdi.", "The AI answered from what it already knows, without searching the web.")} <Term k="aramasiz" /></>}</span>
          <span className="small">{L(`Son ölçüm: ${formatDateTime(last.at)}. Adınızın geçtiği cevaplar: ${last.mention.n} cevabın ${numLoc(last.mention.k)}.`, `Last measurement: ${formatDateTime(last.at)}. Answers naming you: ${last.mention.k} of ${last.mention.n}.`)}</span>
          {lowSample(last.recommend) && <span className="small">{L(`Henüz ${last.recommend.n} cevap var. Soru ekledikçe sonuç netleşir.`, `Only ${last.recommend.n} answers so far. Adding questions makes it clearer.`)}</span>}
          {c && <span className="small"><b>{L("Güven puanı", "Confidence")} {c.score}/100.</b> <Term k="guven" /> {L(`Sorular yapay zekâya ${c.clusters} kez soruldu, toplam ${c.answers} cevap.`, `Questions were put to the AI ${c.clusters} times, ${c.answers} answers in total.`)}{c.consistency != null ? L(` Tekrar sorulan sorularda aynı sonuç oranı %${pct(c.consistency)}.`, ` Same result when asked again: ${pct(c.consistency)}%.`) : ""}</span>}
        </div>
      </details>
    </>
  );
}

/** Ölçümden ölçüme çizgi: "10'da X" ölçeğinde, bir kez çizilir. */
function TimeLine({ pts }: { pts: ReturnType<typeof series> }) {
  const W = 320, H = 150, padX = 26, top = 18, bottom = 34;
  const ys = pts.map((p) => outOfTen(p.recommend.k, p.recommend.n));
  const x = (i: number) => padX + (i * (W - 2 * padX)) / Math.max(1, pts.length - 1);
  const y = (v: number) => top + ((10 - v) * (H - top - bottom)) / 10;
  const d = ys.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const first = ys[0], lastV = ys[ys.length - 1];
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={pts.map((p, i) => `${formatDate(p.at)}: ${tenText(ys[i])}`).join(", ")}>
        {[0, 5, 10].map((g) => <line key={g} x1={padX} x2={W - padX} y1={y(g)} y2={y(g)} stroke="var(--line)" strokeDasharray={g ? "3 4" : undefined} />)}
        <path className="draw" d={d} fill="none" stroke="var(--brand)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        {ys.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={i === ys.length - 1 ? 7 : 5} fill={i === ys.length - 1 ? "var(--brand)" : "#fff"} stroke="var(--brand)" strokeWidth={3} />
            <text x={x(i)} y={y(v) - 12} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--text)">{v}</text>
            <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--muted)">{formatDate(pts[i].at)}</text>
          </g>
        ))}
      </svg>
      <span className={`trend ${lastV > first ? "up" : lastV < first ? "down" : ""}`}>{lastV > first ? Icon.trendUp : lastV < first ? Icon.trendDown : null}{lastV === first ? L("İlk ölçümle aynı yerdesiniz.", "Same as your first measurement.") : L(`İlk ölçümde 10'da ${first}, şimdi 10'da ${lastV}.`, `${first} in 10 at first, now ${lastV} in 10.`)}</span>
    </>
  );
}

function verdict(r: PromptResult) {
  if (r.target_recommended > 0) return { cls: "b-rec", t: L("Önerildiniz", "Recommended") };
  if (r.target_mentioned > 0) return { cls: "b-men", t: L("Adınız geçti", "Mentioned") };
  return { cls: "b-no", t: L("Adınız geçmedi", "Not mentioned") };
}

function Questions({ brandId, workspaceId, lastRunId }: { brandId: string; workspaceId: string; lastRunId: string | null }) {
  const { current } = useApp();
  const prompts = useLoad(() => api.prompts(brandId), [brandId]);
  const results = useLoad(() => (lastRunId ? api.promptResults(lastRunId) : Promise.resolve([] as PromptResult[])), [lastRunId]);
  const usage = useLoad(() => (current ? api.usage(current.id) : Promise.resolve(null)), [current?.id]);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [menu, setMenu] = useState<{ id: string; text: string; active: boolean } | null>(null);
  const [del, setDel] = useState<string | null>(null);
  // Soru haritasından gelindiyse (?s=…) o sorunun ayrıntısı bir kez açılır
  const [params] = useSearchParams();
  const want = params.get("s");
  const [opened, setOpened] = useState<string | null>(null);
  useEffect(() => {
    if (!want || opened === want || !prompts.data) return;
    const p = prompts.data.find((x) => x.id === want);
    if (p) { setMenu({ id: p.id, text: p.text, active: p.active }); setOpened(want); }
  }, [want, opened, prompts.data]);
  if (prompts.error || results.error || usage.error) return <LoadError retry={() => { prompts.reload(); results.reload(); usage.reload(); }} />;
  if (!prompts.data) return <Spinner />;
  const list = prompts.data;
  const active = list.filter((p) => p.active).length;
  const limit = usage.data?.prompt_limit ?? 0;
  const byPrompt = new Map((results.data ?? []).map((r) => [r.prompt_id, r]));

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const text = String(new FormData(form).get("q") ?? "").trim();
    if (text.length < 8) { setErr(L("Soruyu bir müşterinin yazacağı gibi tam cümle yazın.", "Write the question as a full sentence, the way a customer would.")); return; }
    setBusy(true); setErr(null);
    try { await api.addPrompt({ workspace_id: workspaceId, brand_id: brandId, text, intent: guessIntent(text) }); setAdding(false); prompts.reload(); setOk(L("Soru eklendi. Bir sonraki ölçümde sorulacak.", "Question added. It will be asked in the next measurement.")); }
    catch (e2) { setErr(friendlyError(e2)); } finally { setBusy(false); }
  }
  async function toggle(id: string, on: boolean) {
    // 1 Aralık: durdurulmuş soru sınır doluyken açılamaz (sunucu da reddeder, 0083)
    if (on && limit > 0 && active >= limit) { setMenu(null); setErr(L("Soru sınırına ulaştınız. Önce başka bir soruda ölçmeyi durdurun.", "You've reached the question limit. Stop measuring another question first.")); return; }
    setErr(null); setMenu(null);
    try { await api.setPromptActive(id, on); prompts.reload(); } catch (e2) { setErr(friendlyError(e2)); }
  }
  async function remove(id: string) {
    setDel(null); setMenu(null);
    try { await api.deletePrompt(id); prompts.reload(); } catch (e2) { setErr(friendlyError(e2)); }
  }

  return (
    <>
      <p className="muted small" style={{ margin: 0 }}>
        {L("Yapay zekâlara sorduğumuz sorular. Müşterilerinizin gerçekten soracağı sorular en doğru sonucu verir.", "The questions we ask the AIs. Questions your customers would really ask give the most accurate result.")}
        {limit > 0 && L(` ${active} / ${limit} soru ölçülüyor.`, ` ${active} / ${limit} questions measured.`)}
      </p>
      <Err msg={err} />
      {ok && <p className="ok" role="status" style={{ margin: 0 }}>{ok}</p>}
      {list.length > 0 && (
        <div className="list">
          {list.map((p) => {
            const r = byPrompt.get(p.id);
            const v = r ? verdict(r) : null;
            return (
              <button key={p.id} className="row" onClick={() => setMenu({ id: p.id, text: p.text, active: p.active })} aria-haspopup="dialog" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
                <span style={{ lineHeight: "22px", color: p.active ? "var(--text)" : "var(--muted)" }}>{p.text}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {!p.active ? <span className="badge b-no">{L("Ölçülmüyor", "Not measured")}</span> : v ? <span className={`badge ${v.cls}`}>{v.t}</span> : <span className="badge b-no">{L("Yeni · sonraki ölçümde", "New · next measurement")}</span>}
                  {p.active && r && r.answers > 0 && <span className="muted tiny">{L(`${r.answers} cevapta`, `in ${r.answers} answers`)}</span>}
                  <span className="muted" style={{ marginLeft: "auto" }}>{Icon.more}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {limit > 0 && active >= limit && <p className="card" style={{ margin: 0 }}>{L(`Paketinizdeki soru sınırına ulaştınız (${active} / ${limit}). Yeni soru eklemek için bir soruda "Ölçmeyi durdur"u seçin.`, `You've reached your plan's question limit (${active} / ${limit}). To add one, choose "Stop measuring" on a question.`)}</p>}
      {(!limit || active < limit) && <button className="btn btn-ghost" onClick={() => { setErr(null); setAdding(true); }}>{Icon.plus}{L("Soru ekle", "Add question")}</button>}

      <Sheet open={adding} onClose={() => setAdding(false)} title={L("Yeni soru", "New question")}>
        <form onSubmit={add} style={{ display: "flex", flexDirection: "column", gap: 12 }} noValidate>
          <label className="field">{L("Müşterinizin yapay zekâya soracağı soru", "The question your customer would ask an AI")}<input name="q" maxLength={300} autoFocus placeholder={L("Örn. Antalya'da en iyi döner nerede yenir?", "e.g. Where can I get the best pizza in Austin?")} /></label>
          <Err msg={err} />
          <button className="btn btn-primary" disabled={busy}>{L("Soruyu ekle", "Add question")}</button>
        </form>
      </Sheet>
      <Sheet open={!!menu} onClose={() => setMenu(null)} title={menu?.text}>
        {/* 1 Aralık: işlemler önce; uzun cevaplar altta (önce ekranlarca kaydırmak gerekiyordu) */}
        {menu && <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => toggle(menu.id, !menu.active)}>{menu.active ? L("Ölçmeyi durdur", "Stop measuring") : L("Ölçmeye devam et", "Resume measuring")}</button>
          <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => setDel(menu.id)}>{L("Soruyu sil", "Delete question")}</button>
        </div>}
        {menu && lastRunId && <WhyBlock brandId={brandId} runId={lastRunId} promptId={menu.id} />}
      </Sheet>
      <Confirm open={!!del} danger title={L("Soru silinsin mi?", "Delete this question?")} text={L("Eski ölçümlerdeki sonuçlar raporda kalır.", "Its results in past measurements stay in the report.")} action={L("Sil", "Delete")} onYes={() => del && remove(del)} onNo={() => setDel(null)} />
    </>
  );
}

/** Neden önerildiniz / önerilmediniz: son ölçümde bu sorunun cevapları ve (canlı aramada) kanıtlar. Kanıt gösterir, kesin neden değildir. */
function WhyBlock({ brandId, runId, promptId }: { brandId: string; runId: string; promptId: string }) {
  const sel = useSelectedBrand();
  const brand = sel.brands.find((x) => x.id === brandId);
  const all = useLoad(() => api.answers(runId), [runId]);
  const answers = (all.data ?? []).filter((a) => a.prompt_id === promptId);
  const ments = useLoad(() => (answers.length ? api.mentionsFor(answers.map((a) => a.id)) : Promise.resolve([])), [answers.map((a) => a.id).join(",")]);
  const comps = useLoad(() => api.competitors(brandId), [brandId]);
  const [open, setOpen] = useState<string | null>(null);
  if (all.error || ments.error || comps.error || sel.failed) return <LoadError retry={() => { sel.retry(); all.reload(); ments.reload(); comps.reload(); }} />;
  if (sel.loading || !all.data || !ments.data || !comps.data) return <Spinner />;
  if (!brand) return <LoadError retry={sel.retry} />;
  if (!answers.length) return <p className="muted small" style={{ margin: 0 }}>{L("Bu soru son ölçümde sorulmadı.", "This question wasn't asked in the last measurement.")}</p>;
  const brands = [{ id: brand.id, name: brand.name, website: brand.website, isTarget: true }, ...(comps.data ?? []).map((c) => ({ id: c.id, name: c.name, website: c.website, isTarget: false }))];
  const m = ments.data ?? [];
  const recIn = answers.filter((a) => m.some((x) => x.response_id === a.id && x.brand_id === brand.id && x.recommended)).length;
  const card = lossCards(answers, m, brands).find((c) => c.promptId === promptId);
  const comp = card ? card.sources.filter((x) => x.owner === "competitor") : [];
  const third = card ? card.sources.filter((x) => x.owner === "third_party") : [];
  const lines: string[] = [];
  if (card) {
    if (card.winners.length) lines.push(L(`Sizin yerinize önerilen: ${card.winners.map((w) => `${w.name} (${card.answers} cevabın ${w.count} tanesinde)`).join(", ")}.`, `Recommended instead: ${card.winners.map((w) => `${w.name} (${w.count}/${card.answers})`).join(", ")}.`));
    if (card.evidence.includes("absent")) lines.push(L("Bu sorunun hiçbir cevabında adınız geçmedi.", "You weren't named in any answer to this question."));
    if (card.evidence.includes("mentioned_not_recommended")) lines.push(L(`${card.answers} cevabın ${card.targetMentioned} tanesinde adınız geçti ama önerilmediniz.`, `Named in ${card.targetMentioned} of ${card.answers} answers but not recommended.`));
    if (card.evidence.includes("competitor_own_site_cited")) lines.push(L(`Cevap rakibin kendi sitesine dayandı: ${comp.map((x) => x.domain).join(", ")}.`, `The answer relied on a rival's own site: ${comp.map((x) => x.domain).join(", ")}.`));
    if (card.evidence.includes("target_site_not_cited")) lines.push(L("Sizin siteniz kaynak gösterilmedi.", "Your site wasn't cited."));
    if (card.evidence.includes("target_site_cited_anyway")) lines.push(L(`Siteniz ${card.targetSiteCited} cevapta kaynak gösterildi ama önerilmediniz. Sayfanız bu soruya doğrudan cevap vermiyor olabilir.`, `Your site was cited in ${card.targetSiteCited} answers but you weren't recommended. The page may not answer this question directly.`));
    if (card.evidence.includes("third_party_sources")) lines.push(L(`Kullanılan diğer siteler: ${third.slice(0, 5).map((x) => x.domain).join(", ")}. Bu sitelerde yer alıp almadığınızı kontrol edin.`, `Other sites used: ${third.slice(0, 5).map((x) => x.domain).join(", ")}. Check whether you're on them.`));
    if (card.evidence.includes("no_sources")) lines.push(L("Bu cevaplarda kaynak gösterilmedi; neden hakkında kanıt yok.", "No sources were cited; no evidence about the reason."));
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ fontWeight: 600 }}>{recIn > 0 ? L(`Son ölçümde ${answers.length} cevabın ${recIn} tanesinde önerildiniz.`, `Recommended in ${recIn} of ${answers.length} answers last time.`) : L("Son ölçümde bu soruda önerilmediniz.", "Not recommended for this question last time.")}</span>
      {lines.length > 0 && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 6, background: "var(--surface2)" }}>
          <span className="small" style={{ fontWeight: 600 }}>{L("Neden önerilmemiş olabilirsiniz?", "Why you may not have been recommended")}</span>
          {lines.map((l) => <span key={l} className="small">{l}</span>)}
          <span className="muted tiny">{L("Bunlar kanıttır, kesin neden değildir; cevaplar ölçümden ölçüme değişir.", "This is evidence, not a proven cause; answers vary between measurements.")}</span>
        </div>
      )}
      <span className="small" style={{ fontWeight: 600 }}>{L("Yapay zekâlar ne dedi?", "What did the AIs say?")}</span>
      {answers.slice(0, 6).map((a) => {
        const rec = m.some((x) => x.response_id === a.id && x.brand_id === brand.id && x.recommended);
        const long = a.answer_text.length > 280, isOpen = open === a.id;
        return (
          <div key={a.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 6, background: "var(--surface2)" }}>
            <span className="small" style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b>{providerLabel(a.provider)}</b><span className={`badge ${rec ? "b-rec" : "b-no"}`}>{rec ? L("Önerildiniz", "Recommended") : L("Önerilmediniz", "Not recommended")}</span></span>
            <span className="small" style={{ whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{long && !isOpen ? a.answer_text.slice(0, 280) + "…" : a.answer_text}</span>
            {long && <button className="btn btn-text" style={{ alignSelf: "flex-start", padding: 0, minHeight: 48 }} onClick={() => setOpen(isOpen ? null : a.id)}>{isOpen ? L("Kısalt", "Show less") : L("Devamını oku", "Read more")}</button>}
            <a className="muted small" style={{ alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center" }} href={`mailto:info@aisaasavran.com?subject=${encodeURIComponent(L("Cevap bildirimi", "Report an answer"))}&body=${encodeURIComponent(`${providerLabel(a.provider)} · ${a.id}\n\n`)}`}>{L("Bu cevabı bildir", "Report this answer")}</a>
          </div>
        );
      })}
    </div>
  );
}

function Runs({ list }: { list: { id: string; status: string; created_at: string; trigger: string; measurement_type: string; prompts_total: number; stop_reason?: string | null }[] }) {
  if (!list.length) return <p className="muted" style={{ margin: 0 }}>{L("Henüz ölçüm yok.", "No measurements yet.")}</p>;
  const st = (s: string) => s === "done" ? L("Tamamlandı", "Done") : s === "failed" ? L("Tamamlanamadı", "Failed") : s === "running" ? L("Çalışıyor", "Running") : s === "queued" ? L("Sırada", "Queued") : L("Durduruldu", "Stopped");
  // 1 Aralık: tamamlanamayan ölçümün nedeni sade dille
  const why = (r: { status: string }) => r.status === "budget_blocked"
    ? L("Bu ayki yanıt hakkı ya da kullanım sınırı yetmedi.", "This month's credits or usage limit ran out.")
    : r.status === "failed" ? L("Yapay zekâ servislerine ulaşılamadı. Ana sayfadan tekrar deneyebilirsiniz.", "Couldn't reach the AI services. You can try again from Home.") : null;
  const kind = (t: string) => t === "live_search" ? L("canlı aramalı", "live search") : t === "simulated" ? L("simülasyon", "simulation") : L("aramasız", "without search");
  return (
    <div className="list">
      {list.map((r) => (
        <div key={r.id} className="row" style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span style={{ fontWeight: 600 }}>{r.trigger === "weekly" ? L("Haftalık otomatik ölçüm", "Weekly automatic measurement") : L("Sizin başlattığınız ölçüm", "Measurement you started")}</span><span className="muted small time">{st(r.status)}</span></div>
          <span className="muted small">{formatDateTime(r.created_at)} · {kind(r.measurement_type)}{r.prompts_total ? L(` · ${r.prompts_total} soru`, ` · ${r.prompts_total} questions`) : ""}</span>
          {why(r) && <span className="small" style={{ color: "var(--warn)" }}>{why(r)}</span>}
        </div>
      ))}
    </div>
  );
}
