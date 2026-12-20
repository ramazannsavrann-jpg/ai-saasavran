import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useApp, useLoad } from "../lib/app";
import { api, type Brand, type MeasurementType } from "../lib/data";
import { friendlyError } from "../lib/supabase";
import { PAUSE_TEXT } from "../lib/messages";
import { downloadCsv } from "../lib/csv";
import { portfolioRows, type PortfolioStatus } from "../../../engine/src/portfolio.ts";
import { confidenceScore, type Confidence } from "../../../engine/src/metrics.ts";
import { formatDateTime, lowSample, numLoc, rangeText, series, pct, usd } from "../lib/report";
import { SECTORS, starterQuestions } from "../lib/sectors";
import { L, isEn } from "../lib/i18n";
import { planName } from "../lib/billing";
import { MyInvites } from "../components/Team";
import { Button, DataNotice, Empty, ErrorBox, Field, Loading, Meter, Select, TypeBadge } from "../components/ui";
import { Term } from "../components/Term";


export function Dashboard() {
  const { current, workspaces } = useApp();
  if (!current) return workspaces.length === 0 ? <Navigate to="/calisma-alani/yeni" replace /> : <Loading />;
  return <WorkspaceView key={current.id} />;
}

function WorkspaceView() {
  const { current } = useApp();
  const ws = current!;
  const type: MeasurementType = ws.kind === "demo_lab" ? "simulated" : "model_knowledge";
  const usage = useLoad(() => api.usage(ws.id), [ws.id]);
  const quota = useLoad(() => api.quota(ws.id), [ws.id]);
  const brands = useLoad(() => api.brands(ws.id), [ws.id]);
  const own = (brands.data ?? []).filter((b) => !b.is_competitor);
  const u = usage.data;
  const q = quota.data;
  // Ajans paneli (0067): markalar müşteriye göre gruplanır ve süzülür. Müşteri adı yetki vermez.
  const agency = ws.kind === "agency";
  const clients = [...new Set(own.map((b) => b.client_name?.trim()).filter((c): c is string => !!c))].sort((a, b) => a.localeCompare(b, isEn() ? "en" : "tr"));
  const [client, setClient] = useState<string>("");
  const NONE = "__none__";
  const shown = !agency || !client ? own : own.filter((b) => (client === NONE ? !b.client_name?.trim() : b.client_name?.trim() === client));
  const grouped = agency && clients.length > 0 && !client
    ? [...clients.map((c) => ({ name: c, items: own.filter((b) => b.client_name?.trim() === c) })), { name: null as string | null, items: own.filter((b) => !b.client_name?.trim()) }].filter((g) => g.items.length > 0)
    : null;

  return (
    <div className="stack">
      <header className="page-head">
        <h1>{ws.name}</h1>
        <p className="muted">{ws.kind === "agency" ? L("Ajans hesabı", "Agency account") : ws.kind === "demo_lab" ? "Demo Lab" : ws.kind === "growth_lab" ? L("Growth Lab: AI SaaSavran'ın kendi görünürlüğü", "Growth Lab: AI SaaSavran's own visibility") : L("İşletme hesabı", "Business account")}{u && <>, {L(`${planName(u.plan_id)} paketi`, `${planName(u.plan_id)} plan`)}</>}</p>
      </header>

      <MyInvites />

      {ws.status === "paused" && (
        <p className="error-box" role="alert">{PAUSE_TEXT[ws.paused_reason ?? ""] ?? L("Bu çalışma alanı durduruldu.", "This workspace is paused.")}</p>
      )}

      {ws.paid_live_allowed ? (
        <aside className="notice notice-live" role="note">
          <strong>{L("Bu alanda iki tür ölçüm var", "This workspace has two kinds of measurement")}</strong>
          {isEn()
            ? <p><b>No search (Gemini, free):</b> what the AI knows without looking at the web. <b>Live search (paid):</b> the answers AI assistants (today ChatGPT, Gemini, Claude and Perplexity) give after searching the web; closest to what customers actually see.</p>
            : <p><b>Aramasız (Gemini, ücretsiz):</b> yapay zekânın internete bakmadan bildiği. <b>Canlı arama (ücretli):</b> yapay zekâ asistanlarının (bugün ChatGPT, Gemini, Claude ve Perplexity) internete bakarak verdiği cevaplar; müşterinin gerçekte gördüğüne en yakın olan budur.</p>}
        </aside>
      ) : <DataNotice type={type} />}

      <section className="panel">
        <div className="panel-head">
          <h2>{L("Markalar", "Brands")}</h2>
          {u && own.length < u.brand_limit && <Link className="btn btn-primary btn-small" to="/marka/yeni">{L("Marka ekle", "Add brand")}</Link>}
        </div>
        {brands.loading ? <Loading /> : brands.error ? <ErrorBox message={brands.error} /> : own.length === 0 ? (
          <Empty title={L("Henüz marka eklemediniz", "No brands yet")}>
            <p>{L("İzlemek istediğiniz markayı ekleyin; ardından rakiplerini ve müşterilerinizin soracağı soruları tanımlayın.", "Add the brand you want to track, then its competitors and the questions your customers would ask.")}</p>
            <Link className="btn btn-primary" to="/marka/yeni">{L("İlk markayı ekle", "Add your first brand")}</Link>
          </Empty>
        ) : (
          <>
            {agency && clients.length > 0 && (
              <Select label={L("Müşteri", "Client")} name="client" value={client} onChange={(e) => setClient(e.currentTarget.value)}>
                <option value="">{isEn() ? `All clients (${clients.length})` : `Tüm müşteriler (${clients.length})`}</option>
                {clients.map((c) => <option key={c} value={c}>{c}</option>)}
                {own.some((b) => !b.client_name?.trim()) && <option value={NONE}>{L("Müşterisi seçilmemiş", "No client set")}</option>}
              </Select>
            )}
            {grouped
              ? grouped.map((g) => (
                <div key={g.name ?? NONE} className="client-group">
                  <h3 className="client-head">{g.name ?? L("Müşterisi seçilmemiş", "No client set")} <span className="muted">{isEn() ? `${g.items.length} brand(s)` : `${g.items.length} marka`}</span></h3>
                  <ul className="brand-list">{g.items.map((b) => <BrandRow key={b.id} brand={b} type={type} live={ws.paid_live_allowed} />)}</ul>
                </div>
              ))
              : <ul className="brand-list">{shown.map((b) => <BrandRow key={b.id} brand={b} type={type} live={ws.paid_live_allowed} />)}</ul>}
            {agency && clients.length === 0 && own.length >= 2 && (
              <p className="src-sup muted">{L("İpucu: marka ayarlarından her markaya müşteri adı yazarsanız markalar burada müşteriye göre gruplanır.", "Tip: set a client name in each brand's settings to group brands by client here.")}</p>
            )}
          </>
        )}
      </section>

      {shown.length >= 2 && <Portfolio brands={shown} type={type} live={ws.paid_live_allowed} wsName={client && client !== NONE ? `${ws.name}-${client}` : ws.name} showClient={agency && clients.length > 0} />}

      {countryGroups(own).map((g) => <CountryCompare key={g.name} name={g.name} brands={g.brands} type={type} live={ws.paid_live_allowed} />)}

      {u && (
        <section className="panel">
          <h2>{L("Bu ayki kullanım", "This month's usage")}</h2>
          {q?.hybrid ? (
            <>
              <Meter label={L("Soru hakkı (istediğiniz zaman)", "Question credits (any time)")} used={q.manual_used} limit={q.manual_cap} />
              <Meter label={L("Haftalık otomatik ölçüm", "Weekly automatic measurement")} used={q.weekly_used} limit={q.weekly_cap} warn={false} />
              <p className="src-sup muted">{L(`Paketinizdeki ${q.total.toLocaleString("tr-TR")} aylık sorgunun %30'u her hafta kendiliğinden yapılan kısa ölçüme, %70'i sizin "Şimdi ölç" ile istediğiniz zaman başlattığınız tam ölçümlere ayrılır. 1 soru hakkı, bir sorunun bir yapay zekâya bir kez sorulmasıdır. Haklar her ay başında yenilenir.`, `Of your plan's ${q.total.toLocaleString("en-US")} monthly queries, 30% go to a short automatic measurement every week and 70% to full measurements you start any time with "Measure now". One credit is one question asked to one AI once. Credits renew at the start of each month.`)}</p>
              {q.manual_left < q.manual_cap * 0.2 && (
                <p className="caution">{q.manual_left === 0
                  ? L("Bu ayki soru hakkınız bitti. Haftalık otomatik ölçüm sürer; hakkınız ay başında yenilenir. ", "This month's question credits are used up. Weekly automatic measurement continues; credits renew next month. ")
                  : L(`Bu ay ${q.manual_left} soru hakkınız kaldı. `, `${q.manual_left} question credits left this month. `)}
                  <Link to="/hesap#paket">{L("Paketleri gör", "See plans")}</Link>
                </p>
              )}
            </>
          ) : <Meter label={L("Yapay zekâ sorgusu", "AI queries")} used={u.engine_calls} limit={u.engine_call_limit} />}
          {!q?.hybrid && u.engine_call_limit > 0 && u.engine_calls >= u.engine_call_limit * 0.8 && (
            <p className="caution">{u.engine_calls >= u.engine_call_limit
              ? L("Bu ayki sorgu kotanız doldu. Ölçümler ay başında kendiliğinden yeniden başlar; beklemek istemezseniz paketinizi yükseltebilirsiniz. ", "You've used this month's query quota. Measurements resume automatically next month; upgrade if you'd rather not wait. ")
              : (isEn() ? `You've used ${Math.round((100 * u.engine_calls) / u.engine_call_limit)}% of this month's query quota. ` : `Bu ayki sorgu kotanızın %${Math.round((100 * u.engine_calls) / u.engine_call_limit)} kadarını kullandınız. `)}
              <Link to="/hesap#paket">{L("Paketleri gör", "See plans")}</Link>
            </p>
          )}
          <Meter label={L("Marka", "Brands")} used={u.brands_used} limit={u.brand_limit} warn={false} />
          {/* 1 Aralık: API maliyet terimleri ve "deneme bütçesi" yalnız Growth Lab'de; abone ve ücretsiz kullanıcıya sade bilgi */}
          {ws.kind === "growth_lab" ? (
            <dl className="facts">
              <div><dt>{L("Ücretsiz katman sorgusu", "Free-tier queries")}</dt><dd className="num">{u.free_calls}</dd></div>
              <div><dt>{L("Ücretli API harcaması", "Paid API spend")}</dt><dd className="num">{usd(Number(u.paid_cost_usd))}<span className="muted dd-note">{ws.paid_live_allowed ? L("Deneme bütçesinden", "From the trial budget") : L("Ücretli kullanım kapalı", "Paid usage off")}</span></dd></div>
              <div><dt>{L("Canlı web araması", "Live web search")}</dt><dd>{u.live_search_enabled ? L("Açık", "On") : ws.paid_live_allowed ? L("Yalnız elle, deneme", "Manual only, trial") : L("Kapalı", "Off")}</dd></div>
            </dl>
          ) : (
            <dl className="facts">
              <div><dt>{L("Hangi yapay zekâlar", "Which AIs")}</dt><dd>{ws.paid_live_allowed
                ? <>{L("ChatGPT, Gemini, Claude, Perplexity (canlı web aramasıyla)", "ChatGPT, Gemini, Claude, Perplexity (with live web search)")} <Term k="canli" /></>
                : <>{L("Gemini (aramasız). ChatGPT, Claude ve Perplexity ücretli paketlerde.", "Gemini (no search). ChatGPT, Claude and Perplexity on paid plans.")} <Term k="aramasiz" /></>}</dd></div>
              <div><dt>{L("Otomatik ölçüm", "Automatic measurement")}</dt><dd>{ws.paid_live_allowed
                ? L("Her hafta (kısa ölçüm) + istediğiniz zaman soru hakkıyla tam ölçüm", "Weekly (short) + a full measurement whenever you want, with question credits")
                : L("Ayda 1 ölçüm", "1 measurement a month")}</dd></div>
            </dl>
          )}
        </section>
      )}
    </div>
  );
}

const STATUS_TEXT: Record<PortfolioStatus, () => string> = {
  dropped: () => L("Düştü", "Dropped"), none: () => L("Ölçüm yok", "No measurement"), few_samples: () => L("Örnek az", "Few answers"),
  new: () => L("İlk ölçüm", "First measurement"), steady: () => L("Sabit", "Steady"), rose: () => L("Yükseldi", "Rose"),
};

/** Genel bakış (2+ marka): her markanın son önerilme oranı ve bir önceki ölçüme göre değişimi; anlamlı düşüş en üstte. */
function Portfolio({ brands, type, live, wsName, showClient = false }: { brands: Brand[]; type: MeasurementType; live: boolean; wsName: string; showClient?: boolean }) {
  const data = useLoad(() => Promise.all(brands.map(async (b) => {
    const lv = live ? series(await api.visibility(b.id, "live_search")) : [];
    const all = lv.length ? lv : series(await api.visibility(b.id, type));
    // 1 Aralık: "Düştü/Yükseldi" yalnız aynı yapay zekâ setiyle yapılmış ölçümler arasında (kısa haftalık ölçüm tam ölçümle kıyaslanmaz)
    const key = (ps: string[]) => [...ps].sort().join(",");
    const lastKey = all.length ? key(all[all.length - 1].providers) : "";
    const pts = all.filter((p) => key(p.providers) === lastKey);
    const lastRun = pts[pts.length - 1]?.runId;
    // Güven puanı (0066): son ölçümün örneklem ve tekrar tutarlılığı; okunamazsa boş geçilir
    let conf: Confidence | null = null;
    if (lastRun && type !== "simulated") { try { conf = confidenceScore(await api.runConfidence(lastRun)); } catch { conf = null; } }
    return { id: b.id, name: b.name, client: b.client_name?.trim() || null, live: lv.length > 0, conf, points: pts.map((p) => ({ at: p.at, recommend: p.recommend })) };
  })), [brands.map((b) => b.id).join(","), type, live]);
  const items = data.data ?? [];
  const rows = portfolioRows(items);
  const liveOf = (id: string) => items.find((i) => i.id === id)?.live ?? false;
  const confOf = (id: string) => items.find((i) => i.id === id)?.conf ?? null;
  const clientOf = (id: string) => items.find((i) => i.id === id)?.client ?? null;
  const CONF_LEVEL = { high: () => L("yüksek", "high"), medium: () => L("orta", "medium"), low: () => L("düşük", "low") };
  const confText = (id: string) => { const c = confOf(id); return c ? `${L("güven", "confidence")} ${c.score}/100 (${CONF_LEVEL[c.level]()})` : ""; };
  const dropped = rows.filter((r) => r.status === "dropped");
  const sign = (n: number) => (n > 0 ? `+${n}` : String(n));
  function exportCsv() {
    const head = [L("Marka", "Brand"), ...(showClient ? [L("Müşteri", "Client")] : []), L("Ölçüm türü", "Type"), L("Son ölçüm", "Latest"), L("Cevap sayısı", "Answers"), L("Önerildi", "Recommended"), L("Önerilme %", "Recommended %"), L("Önceki %", "Previous %"), L("Değişim (puan)", "Change (points)"), L("Durum", "Status"), L("Güven puanı", "Confidence score")];
    const body = rows.map((r) => [r.name, ...(showClient ? [clientOf(r.id) ?? ""] : []), liveOf(r.id) ? "live_search" : "model_knowledge", r.last?.at ?? "", r.last?.recommend.n ?? "", r.last?.recommend.k ?? "", r.last ? Math.round(r.last.recommend.value * 100) : "", r.prev ? Math.round(r.prev.recommend.value * 100) : "", r.deltaPp ?? "", STATUS_TEXT[r.status](), confOf(r.id)?.score ?? ""]);
    downloadCsv(`${wsName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "markalar"}-genel-bakis.csv`, [head, ...body], isEn() ? "," : ";");
  }
  return (
    <section className="panel stack">
      <div className="panel-head">
        <h2>{L("Genel bakış", "Overview")}</h2>
        <Button variant="quiet" className="btn-small" onClick={exportCsv} disabled={data.loading || rows.length === 0}>{L("CSV indir", "Download CSV")}</Button>
      </div>
      {data.loading ? <Loading /> : data.error ? <ErrorBox message={data.error} /> : (
        <>
          <p className={dropped.length ? "caution" : "muted"} role="status">
            {dropped.length
              ? (isEn() ? `${dropped.length} brand(s) dropped since the previous measurement: ${dropped.map((r) => r.name).join(", ")}.` : `${dropped.length} markada önceki ölçüme göre anlamlı düşüş var: ${dropped.map((r) => r.name).join(", ")}.`)
              : L("Önceki ölçüme göre anlamlı düşüş yok.", "No significant drop since the previous measurement.")}
          </p>
          <ul className="brand-list">
            {rows.map((r) => (
              <li key={r.id}>
                <Link to={`/marka/${r.id}`} className="brand-row">
                  <span className="brand-row-name">{r.name}{showClient && clientOf(r.id) ? <span className="muted"> · {clientOf(r.id)}</span> : null}</span>
                  <span className="brand-row-meta">{STATUS_TEXT[r.status]()}{r.deltaPp !== null && r.status !== "few_samples" ? ` (${sign(r.deltaPp)} ${L("puan", "pts")})` : ""}{confOf(r.id) ? `, ${confText(r.id)}` : ""}</span>
                  <span className="brand-row-result">{r.last
                    ? (isEn() ? `Recommended in ${r.last.recommend.k} of ${r.last.recommend.n} answers (${pct(r.last.recommend.value)}), ${liveOf(r.id) ? "live search" : "no search"}, ${formatDateTime(r.last.at)}`
                              : `${r.last.recommend.n} cevabın ${numLoc(r.last.recommend.k)} önerildi (${pct(r.last.recommend.value)}), ${liveOf(r.id) ? "canlı aramalı" : "aramasız"}, ${formatDateTime(r.last.at)}`)
                    : L("Henüz ölçüm yok", "No measurements yet")}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="src-sup muted">{L("\"Düştü\" ve \"Yükseldi\" yalnız güven aralıkları örtüşmüyorsa yazılır; 20'den az cevapta karar verilmez. Canlı aramalı ve aramasız ölçümler birbirine karıştırılmaz: markanın canlı aramalı ölçümü varsa o, yoksa aramasız ölçüm gösterilir.", "\"Dropped\" and \"Rose\" appear only when the confidence ranges do not overlap; with fewer than 20 answers no call is made. Live and no-search measurements are never mixed: a brand's live-search measurement is shown when it has one, otherwise its no-search one.")}</p>
        </>
      )}
    </section>
  );
}

/** Aynı adla birden çok ülkede takip edilen markalar (ör. "Marka A" TR ve DE). */
function countryGroups(own: Brand[]): { name: string; brands: Brand[] }[] {
  const by = new Map<string, Brand[]>();
  for (const b of own) { const k = b.name.trim().toLocaleLowerCase("tr-TR"); by.set(k, [...(by.get(k) ?? []), b]); }
  return [...by.values()].filter((bs) => new Set(bs.map((b) => (b.country || "TR").toUpperCase())).size > 1).map((bs) => ({ name: bs[0].name, brands: bs }));
}

/** Ülke karşılaştırması: aynı markanın her ülkedeki son ölçümü yan yana (canlı aramalı varsa o, yoksa aramasız). */
function CountryCompare({ name, brands, type, live }: { name: string; brands: Brand[]; type: MeasurementType; live: boolean }) {
  const data = useLoad(() => Promise.all(brands.map(async (b) => {
    const lv = live ? series(await api.visibility(b.id, "live_search")) : [];
    const mk = series(await api.visibility(b.id, type));
    const lastLive = lv[lv.length - 1], lastMk = mk[mk.length - 1];
    return { brand: b, live: lastLive ?? null, model: lastMk ?? null };
  })), [brands.map((b) => b.id).join(","), type, live]);
  const rows = data.data ?? [];
  const hasLive = rows.some((r) => r.live);
  const pick = (r: (typeof rows)[number]) => (hasLive ? r.live : r.model);
  const max = Math.max(0.0001, ...rows.map((r) => pick(r)?.recommend.value ?? 0));
  return (
    <section className="panel">
      <h2>{isEn() ? `${name} by country` : `${name}: ülkelere göre`}</h2>
      <p className="muted">{hasLive ? L("Her ülkenin son canlı aramalı ölçümü (ChatGPT/Claude, o ülkeden arama). Önerilme oranı ve güven aralığı.", "Each country's latest live-search measurement (ChatGPT/Claude, searching from that country). Recommendation rate and confidence range.") : L("Her ülkenin son aramasız ölçümü (Gemini). Önerilme oranı ve güven aralığı.", "Each country's latest no-search measurement (Gemini). Recommendation rate and confidence range.")}</p>
      {data.loading ? <Loading /> : (
        <ul className="src-dom">
          {[...rows].sort((a, b) => (pick(b)?.recommend.value ?? -1) - (pick(a)?.recommend.value ?? -1)).map((r) => {
            const p = pick(r);
            return (
              <li key={r.brand.id}>
                <Link to={`/marka/${r.brand.id}`} className="src-head"><span><strong>{(r.brand.country || "TR").toUpperCase()}</strong>{r.brand.city ? ` · ${r.brand.city}` : ""}</span><span className="num">{p ? pct(p.recommend.value) : "–"}</span></Link>
                {p ? <>
                  <div className="bar-track bar-target" aria-hidden="true"><div className="bar-fill" style={{ width: `${(100 * p.recommend.value) / max}%` }} /></div>
                  <p className="src-sup muted">{isEn() ? `recommended in ${p.recommend.k} of ${p.recommend.n} answers (range ${rangeText(p.recommend)}), ${formatDateTime(p.at)}` : `${p.recommend.n} cevabın ${numLoc(p.recommend.k)} önerildi (aralık ${rangeText(p.recommend)}), ${formatDateTime(p.at)}`}{lowSample(p.recommend) && L("; örneklem küçük", "; small sample")}</p>
                </> : <p className="src-sup muted">{L("Bu ülkede henüz bu türde ölçüm yok.", "No measurement of this kind in this country yet.")}</p>}
              </li>
            );
          })}
        </ul>
      )}
      <p className="src-sup muted">{L("Ülkeler arasındaki fark, aralıklar örtüşmüyorsa anlamlıdır. Sorular ülkeye göre farklıysa doğrudan karşılaştırma yapmayın.", "A difference between countries is meaningful when the ranges don't overlap. If the questions differ by country, don't compare directly.")}</p>
    </section>
  );
}

function BrandRow({ brand, type, live }: { brand: Brand; type: MeasurementType; live: boolean }) {
  const vis = useLoad(() => api.visibility(brand.id, type), [brand.id, type]);
  const lv = useLoad(() => (live ? api.visibility(brand.id, "live_search") : Promise.resolve([])), [brand.id, live]);
  const pts = series(vis.data ?? []);
  const last = pts[pts.length - 1];
  const lpts = series(lv.data ?? []);
  const llast = lpts[lpts.length - 1];
  const line = (p: typeof last, label: string) => <>{label}: {isEn() ? `recommended in ${p.recommend.k} of ${p.recommend.n} answers` : `${p.recommend.n} cevabın ${numLoc(p.recommend.k)} önerildi`} ({pct(p.recommend.value)})</>;
  return (
    <li>
      <Link to={`/marka/${brand.id}${llast && !last ? "?tur=canli" : ""}`} className="brand-row">
        <span className="brand-row-name">{brand.name}</span>
        <span className="brand-row-meta">{[brand.sector, brand.city].filter(Boolean).join(", ") || L("Sektör ve şehir girilmedi", "No sector or city")}</span>
        {vis.loading || lv.loading ? <span className="brand-row-result">…</span> : !last && !llast ? <span className="brand-row-result">{L("Henüz ölçüm yok", "No measurements yet")}</span> : (
          <>
            {last && <span className="brand-row-result">{line(last, live ? L("Aramasız (Gemini)", "No search (Gemini)") : L("Son ölçümde", "Latest"))}</span>}
            {llast && <span className="brand-row-result">{line(llast, L("Canlı arama", "Live search"))}</span>}
          </>
        )}
        {last && !live && <TypeBadge type={type} />}
      </Link>
    </li>
  );
}

export function NewWorkspace() {
  const { reload, select } = useApp();
  const nav = useNavigate();
  const [kind, setKind] = useState<"business" | "agency">("business");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = String(new FormData(e.currentTarget).get("name")).trim();
    if (!name) { setErr(L("Çalışma alanına bir ad verin.", "Give the workspace a name.")); return; }
    setBusy(true); setErr(null);
    try {
      const id = await api.createWorkspace(name, kind);
      await reload(); select(id); nav("/marka/yeni");
    } catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); }
  }
  return (
    <div className="stack narrow">
    <MyInvites />
    <form className="stack narrow" onSubmit={submit} noValidate>
      <header className="page-head"><h1>{L("Çalışma alanı oluşturun", "Create a workspace")}</h1><p className="muted">{L("Her çalışma alanının verisi diğerlerinden tamamen ayrıdır.", "Each workspace's data is completely separate.")}</p></header>
      <fieldset className="choice">
        <legend>{L("Hesap türü", "Account type")}</legend>
        <label className={kind === "business" ? "on" : ""}><input type="radio" name="kind" checked={kind === "business"} onChange={() => setKind("business")} /><strong>{L("İşletme", "Business")}</strong><span>{L("Kendi markamı izleyeceğim", "I'll track my own brand")}</span></label>
        <label className={kind === "agency" ? "on" : ""}><input type="radio" name="kind" checked={kind === "agency"} onChange={() => setKind("agency")} /><strong>{L("Ajans", "Agency")}</strong><span>{L("Müşterilerimin markalarını izleyeceğim", "I'll track my clients' brands")}</span></label>
      </fieldset>
      <Field label={kind === "agency" ? L("Ajans adı", "Agency name") : L("İşletme adı", "Business name")} name="name" maxLength={120} required />
      <ErrorBox message={err} />
      <Button type="submit" busy={busy}>{L("Çalışma alanını oluştur", "Create workspace")}</Button>
    </form>
    </div>
  );
}

export function NewBrand() {
  const { current } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // Ziyaretçinin ülkesi: ülke kodu önceden doldurulur. Avrupa Ekonomik Alanı, İsviçre ve Birleşik Krallık'ta ücretsiz Gemini kapalıdır.
  const [geo, setGeo] = useState<{ country: string; geminiFree: boolean }>({ country: "", geminiFree: true });
  // 1 Aralık: sunucu kısıtı markanın ülkesine bakar (gemini_free_restricted(b.country)); uyarı da yazılan ülkeye göre
  const [typed, setTyped] = useState<string | null>(null);
  const restricted = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH GB".split(" "));
  const countryNow = typed ?? (isEn() ? geo.country : "TR");
  const geminiBlocked = countryNow.length === 2 ? restricted.has(countryNow) : !geo.geminiFree;
  useEffect(() => {
    let live = true;
    fetch("/api/geo").then((r) => (r.ok ? r.json() : null)).then((j) => { if (live && j && typeof j.country === "string") setGeo({ country: j.country, geminiFree: j.geminiFree !== false }); }).catch(() => {});
    return () => { live = false; };
  }, []);
  if (!current) return <Navigate to="/panel" replace />;
  const demo = current.kind === "demo_lab";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    if (!name) { setErr(L("Marka adı gerekli.", "Brand name is required.")); return; }
    setBusy(true); setErr(null);
    try {
      const b = await api.addBrand({
        workspace_id: current!.id, name,
        website: String(f.get("website") || "").trim() || null,
        sector: String(f.get("sector") || "") || null,
        // Ne sattığı (sektörden bağımsız): kategori soruları bununla kurulur
        offering: String(f.get("product") || "").trim().slice(0, 120) || null,
        city: String(f.get("city") || "").trim() || null,
        country: /^[A-Za-z]{2}$/.test(String(f.get("country") || "").trim()) ? String(f.get("country")).trim().toUpperCase() : null,
        aliases: String(f.get("aliases") || "").split(",").map((s) => s.trim()).filter(Boolean),
        ...(f.has("client_name") && String(f.get("client_name") || "").trim() ? { client_name: String(f.get("client_name")).trim().slice(0, 80) } : {}),
        ...(demo ? { data_origin: "simulated" } : {}),
      });
      // 19 Kasım: tek soruyla başlayan marka kalmasın; ilk 5 soru otomatik eklenir (kullanıcı silebilir), Google keşfi bir kez sıraya girer.
      if (!demo) {
        let limit = 5;
        try { limit = Math.min(5, (await api.usage(b.workspace_id))?.prompt_limit || 5); } catch { /* varsayılan 5 */ }
        for (const q of starterQuestions(b.sector, b.city, b.name, limit, b.offering)) {
          try { await api.addPrompt({ workspace_id: b.workspace_id, brand_id: b.id, text: q.text, intent: q.intent }); } catch { break; }
        }
        if (b.sector) { try { await api.requestDiscovery(b.id); } catch { /* hak yoksa sessiz geç */ } }
      }
      nav(`/marka/${b.id}?sekme=sorular`);
    } catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); }
  }
  return (
    <form className="stack narrow" onSubmit={submit} noValidate>
      <header className="page-head"><h1>{L("Marka ekleyin", "Add a brand")}</h1><p className="muted">{L("Yapay zekâ cevaplarında arayacağımız markayı tanımlayın.", "Define the brand we'll look for in AI answers.")}</p></header>
      <Field label={L("Marka adı", "Brand name")} name="name" required maxLength={120} placeholder={demo ? L("Hayali bir ad", "A fictional name") : L("Örn. Ali Usta Döner", "e.g. Joe's Pizza")} />
      {current?.kind === "agency" && <Field label={L("Müşteri (ajans)", "Client (agency)")} name="client_name" defaultValue={""} maxLength={80} placeholder={L("Örn. Akdeniz Otel Grubu", "e.g. Harbor Hotels")} hint={L("Aynı müşterinin markalarını gruplamak için. Erişim vermez; müşteriye rapor bağlantısı gönderin.", "Groups a client's brands. It grants no access; send the client a report link.")} />}
      <Field label={L("Diğer yazılışlar", "Other spellings")} name="aliases" hint={L("Virgülle ayırın. Örn. Ali Usta, AliUsta", "Comma-separated, e.g. Joes Pizza, Joe's")} />
      <Field label={L("Web sitesi", "Website")} name="website" type="url" inputMode="url" placeholder={L("ornek.com", "example.com")} hint={L("İçerik üreticisiyseniz kanal adresinizi yazın: youtube.com/@kanaliniz", "Content creator? Enter your channel: youtube.com/@yourchannel")} />
      <Select label={L("Sektör", "Sector")} name="sector" defaultValue="">
        <option value="" disabled>{L("Seçin", "Choose")}</option>
        {SECTORS.map((s) => <option key={s}>{s}</option>)}
      </Select>
      <Field label={L("Ne satıyorsunuz ya da hangi hizmeti veriyorsunuz?", "What do you sell or offer?")} name="product" maxLength={80} placeholder={L("Örn. gübre, zirai ilaç, tohum", "e.g. fertilizer, seeds, garden tools")} hint={L("Virgülle birkaç tane yazabilirsiniz. Yapay zekâya bu ürünlerle ilgili sorular sorarız.", "You can list a few, separated by commas. We ask the AI questions about these.")} />
      <Field label={L("Şehir veya ilçe", "City or area")} name="city" placeholder={L("Örn. Antalya", "e.g. Austin")} />
      <Field label={L("Ülke kodu (isteğe bağlı)", "Country code (optional)")} name="country" key={geo.country} defaultValue={isEn() ? geo.country : "TR"} onChange={(e) => setTyped(e.target.value.trim().toUpperCase())} maxLength={2} placeholder={L("TR", "US")} hint={L("İki harf: TR, US, DE, GB… Boşsa Türkiye sayılır.", "Two letters: US, GB, DE, TR… Empty means Turkey.")} />
      {geminiBlocked && !demo && <p className="caution">{L("Bulunduğunuz ülkede ücretsiz Gemini ölçümü kapalı (Avrupa Ekonomik Alanı, İsviçre, Birleşik Krallık). Marka ekleyebilir ve sorularınızı hazırlayabilirsiniz; ölçüm için ChatGPT canlı aramalı ücretli paketler kullanılabilir.", "Free Gemini measurement isn't available in your country (EEA, Switzerland, UK). You can add your brand and prepare questions; measurement is available with ChatGPT live search on paid plans.")}</p>}
      <ErrorBox message={err} />
      <Button type="submit" busy={busy}>{L("Markayı ekle", "Add brand")}</Button>
    </form>
  );
}
