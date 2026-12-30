// Ayrıntı ekranları: Bilgi doğruluğu (TruthGuard, çelişkiler, algı, kaynaksız sayılar), Kaynaklar (kaynak etkisi, fırsatlar, yapay zekânın aramaları),
// Ziyaretçi ve botlar. Hesaplamalar sitedekiyle aynı motor fonksiyonlarından gelir; yeni veri üretilmez.
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, useLoad } from "../../lib/app";
import { api, FACT_CARD_MAX, type Brand, type Run } from "../../lib/data";
import { pct, providerLabel, series, sourceOpportunities } from "../../lib/report";
import { L, isEn } from "../../lib/i18n";
import { MIN_SAMPLE } from "../../lib/report";
import { fanoutQueries, perceptionSummary, rivalTraits } from "../../../../engine/src/insights.ts";
import { sourceNetwork } from "../../../../engine/src/network.ts";
import { appendToFactCard, sourceMix, statSummary, truthSummary, type SourceType, type TruthClaim } from "../../../../engine/src/truth.ts";
import { botSummary, snippet, trafficSummary, workerCode, SOURCE_PROVIDER, type AiSource, type BotKind } from "../../../../engine/src/traffic.ts";
import { hasExtras } from "../../lib/plans";
import { Head, Icon, LoadError, SendToDev, Sheet, Spinner, goBack, haptic, isPaid, shareText } from "../ui";
import { ClaimFollowUp, FixedClaims, GapQuestions, notAsked, recentChecks, tracksOf } from "../../components/TruthExtras";
import { useSelectedBrand, NoBrand } from "./Home";
import { Term, type TermKey } from "../../components/Term";


/** Ekran iskeleti: geri düğmesi, başlık, seçili marka. */
function Frame({ title, children }: { title: string; children: (b: Brand) => ReactNode }) {
  const nav = useNavigate();
  const sel = useSelectedBrand();
  if (sel.loading) return <Spinner />;
  if (!sel.brand) return <NoBrand sel={sel} />;
  return (
    <div className="screen">
      <Head title={title} back={() => goBack(nav)} right={<span className="muted small">{sel.brand.name}</span>} />
      {children(sel.brand)}
    </div>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="muted small" style={{ margin: 0 }}>{children}</p>;
const Section = ({ title, term, children }: { title: string; term?: TermKey; children: ReactNode }) => <section style={{ display: "flex", flexDirection: "column", gap: 10 }}><h2 className="label">{title}{term && <> <Term k={term} /></>}</h2>{children}</section>;
function PaidOnly({ text, plus = false }: { text: string; plus?: boolean }) {
  const nav = useNavigate();
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span>{text} {plus ? L("Gümüş ve üstü paketlerde açık.", "Available on Silver and above.") : L("Ücretli paketlerde açık.", "Available on paid plans.")}</span>
      <button className="btn btn-text" style={{ alignSelf: "flex-start", padding: 0 }} onClick={() => nav("/paket")}>{L("Paketleri gör", "See plans")} {Icon.chevron}</button>
    </div>
  );
}
function Quote({ text }: { text: string }) {
  return <blockquote style={{ margin: 0, padding: "8px 12px", borderLeft: "3px solid var(--line2)", color: "var(--soft)", fontSize: 14, lineHeight: 1.45 }}>“{text}”</blockquote>;
}

/** Son tamamlanmış canlı aramalı ölçümün cevapları, marka sonuçları ve rakipler. */
function useLastLive(brand: Brand) {
  const runs = useLoad(() => api.runs(brand.id), [brand.id]);
  const last = (runs.data ?? []).find((r: Run) => r.status === "done" && r.measurement_type === "live_search") ?? null;
  const answers = useLoad(() => (last ? api.answers(last.id) : Promise.resolve([])), [last?.id]);
  const ments = useLoad(() => (answers.data && answers.data.length ? api.mentionsFor(answers.data.map((a) => a.id)) : Promise.resolve([])), [answers.data]);
  const comps = useLoad(() => api.competitors(brand.id), [brand.id]);
  const brands = [{ id: brand.id, name: brand.name, website: brand.website, isTarget: true },
    ...(comps.data ?? []).map((c) => ({ id: c.id, name: c.name, website: c.website, isTarget: false }))];
  const error = !!(runs.error || answers.error || ments.error || comps.error);
  const loading = !error && (!runs.data || !answers.data || !ments.data || !comps.data);
  const retry = () => { runs.reload(); answers.reload(); ments.reload(); comps.reload(); };
  return { last, answers: answers.data ?? [], ments: ments.data ?? [], brands, loading, error, retry };
}

const TRAIT: Record<string, [string, string]> = {
  premium: ["Premium", "Premium"], affordable: ["Uygun fiyatlı", "Affordable"], expensive: ["Pahalı", "Expensive"], value_for_money: ["Fiyatına değer", "Value for money"],
  high_quality: ["Kaliteli", "High quality"], low_quality: ["Düşük kalite", "Low quality"], reliable: ["Güvenilir", "Reliable"], unreliable: ["Güvenilmez", "Unreliable"],
  innovative: ["Yenilikçi", "Innovative"], popular: ["Popüler", "Popular"], good_service: ["İyi hizmet", "Good service"], poor_service: ["Kötü hizmet", "Poor service"],
  wide_range: ["Geniş seçenek", "Wide range"], limited_range: ["Sınırlı seçenek", "Limited range"], fast: ["Hızlı", "Fast"], slow: ["Yavaş", "Slow"],
  eco_friendly: ["Çevreci", "Eco-friendly"], local: ["Yerel", "Local"], outdated: ["Eski / geride", "Outdated"],
};
const NEG = new Set(["expensive", "low_quality", "unreliable", "poor_service", "limited_range", "slow", "outdated"]);
const tl = (t: string) => (TRAIT[t] ? (isEn() ? TRAIT[t][1] : TRAIT[t][0]) : t);

// ── Bilgi doğruluğu ──────────────────────────────────────────────────────────
export function Accuracy() {
  return <Frame title={L("Bilgi doğruluğu", "Accuracy")}>{(b) => <AccuracyBody brand={b} />}</Frame>;
}
function AccuracyBody({ brand }: { brand: Brand }) {
  const nav = useNavigate();
  const { current } = useApp();
  const paid = hasExtras(current);
  const checks = useLoad(() => (paid && brand.fact_card ? api.truthChecks(brand.id, 90) : Promise.resolve([])), [brand.id, paid, brand.fact_card ?? ""]);
  const confl = useLoad(() => (paid ? api.engineConflicts(brand.id) : Promise.resolve([])), [brand.id, paid]);
  const live = useLastLive(brand);
  const [open, setOpen] = useState<string | null>(null);
  if (checks.error || confl.error || live.error) return <LoadError retry={() => { checks.reload(); confl.reload(); live.retry(); }} />;
  if (!checks.data || !confl.data || live.loading) return <Spinner />;
  const s = truthSummary(recentChecks(checks.data), { cardUpdatedAt: brand.fact_card_updated_at });
  const tracks = tracksOf(checks.data, brand.fact_card);
  const total = s.correct + s.wrong + s.outdated + s.unverifiable;
  const okConfl = (confl.data ?? []).filter((c) => !c.failed);
  const conflicts = okConfl.flatMap((c) => c.conflicts).slice(0, 6);
  const per = live.answers.length ? perceptionSummary(live.answers, live.ments, brand.id) : null;
  const stats = live.answers.length ? statSummary(live.answers, [brand.name, ...brand.aliases]) : null;

  return (
    <>
      <Note>{L("Yapay zekâların işletmeniz hakkında söyledikleri sizin yazdığınız doğru bilgilerle karşılaştırılır.", "What the AIs say about your business is checked against the facts you wrote.")}</Note>
      <Section title={L("Doğru mu söylüyorlar?", "Are they right?")} term="truthguard">
        {!paid ? <PaidOnly plus text={L("Fiyat, adres, çalışma saati gibi iddiaların sizin bilgilerinizle karşılaştırılması.", "Checking claims like prices, address and opening hours against your facts.")} />
          : !brand.fact_card ? <FactDraftCard brand={brand} onWrite={() => nav("/marka-duzenle")} /> : s.checks === 0 ? <Note>{s.stale > 0
              ? L("Doğru bilgileriniz güncellendi. Son 7 günün cevapları yeni bilgilerinizle yeniden kontrol ediliyor; sonuç genelde bir saat içinde burada görünür.", "Your facts were updated. Answers from the last 7 days are being re-checked against them; results usually appear here within an hour.")
              : s.failed > 0
              ? L(`${s.failed} kontrol teknik bir hata yüzünden yapılamadı; sonraki ölçümde yeniden denenir.`, `${s.failed} check(s) failed with a technical error; they're retried with a later measurement.`)
              : L("Henüz kontrol yok. İşletmenizin geçtiği yeni cevaplar bilgilerinizle karşılaştırılır; sonuç burada görünür.", "No checks yet. New answers mentioning your business are compared with your facts; results appear here.")}</Note>
          : (
            <>
              <Note>{L(`Son 30 gün (her soru ve yapay zekâ için en güncel kontrol): ${s.checks} cevap karşılaştırıldı, işletmeniz hakkında ${total} iddia bulundu.`, `Last 30 days (latest check per question and AI): ${s.checks} answers checked, ${total} claims about your business.`)}</Note>
              {total > 0 && (
                <div className="stats3">
                  <div><b className={s.wrong + s.outdated ? "bad" : ""}>{s.wrong + s.outdated}</b><span>{L("Yanlış / eski", "Wrong / outdated")}</span></div>
                  <div><b>{s.correct}</b><span>{L("Doğru", "Correct")}</span></div>
                  <div><b>{s.unverifiable}</b><span>{L("Bilgilerinizde yok", "Not in your facts")}</span></div>
                </div>
              )}
              {s.wrongClaims.slice(0, 10).map((w) => (
                <article key={w.claim + w.at} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b>{w.claim}</b><span className="muted small">{providerLabel(w.provider)}</span></div>
                  <span className="small">{L("Doğrusu: ", "Correct: ")}{w.fact || "–"}</span>
                  <ClaimFollowUp claim={w} tracks={tracks} website={brand.website} />
                  <Quote text={w.quote} />
                </article>
              ))}
              {s.outdatedClaims.slice(0, 6).map((w) => (
                <article key={"o" + w.claim + w.at} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b>{w.claim}</b><span className="muted small">{L("Eski bilgi", "Outdated")} · {providerLabel(w.provider)}</span></div>
                  <span className="small">{L("Güncel olan: ", "Current: ")}{w.fact || "–"}</span>
                  <ClaimFollowUp claim={w} tracks={tracks} website={brand.website} />
                  <Quote text={w.quote} />
                </article>
              ))}
              {s.wrongClaims.length + s.outdatedClaims.length > 0 && <SendToDev title={L("Yapay zekâların yanlış bildiği bilgiler", "Facts the AIs get wrong")} text={[
                L(`Yapay zekâ asistanları ${brand.name} hakkında şu yanlış/eski bilgileri veriyor. Sitemizde (hakkımızda, iletişim, fiyat sayfaları) ve işletme profillerimizde doğrusunu açıkça yazalım:`, `AI assistants say these wrong/outdated things about ${brand.name}. Let's state the correct facts clearly on our website (about, contact, pricing pages) and business profiles:`),
                "", ...[...s.wrongClaims, ...s.outdatedClaims].slice(0, 10).map((w, i) => `${i + 1}. ${L("Yanlış", "Wrong")}: "${w.claim}"${w.fact ? ` → ${L("Doğrusu", "Correct")}: ${w.fact}` : ""}`),
                "", L("(AI SaaSavran TruthGuard)", "(AI SaaSavran TruthGuard)"),
              ].join("\n")} />}
              <FixedClaims tracks={tracks} />
              <GapQuestions brand={brand} items={s.unverifiedClaims} />
              {s.unverifiedClaims.length > 0 && <ConfirmClaims brand={brand} items={notAsked(s.unverifiedClaims).slice(0, 5)} />}
              <Note>{L("Karşılaştırmayı küçük bir yapay zekâ modeli yapar ve yanılabilir; \"yanlış\" ve \"eski\" kararları ikinci, bağımsız bir kontrolden geçer. Her iddia cevaptan birebir alıntıyla gösterilir.", "A small AI model does the comparison and can make mistakes; \"wrong\" and \"outdated\" verdicts pass a second, independent check. Every claim comes with an exact quote.")}</Note>
            </>
          )}
      </Section>

      {paid && okConfl.length > 0 && (
        <Section title={L("Yapay zekâlar arasında çelişki", "Contradictions between AIs")} term="celiski">
          {conflicts.length === 0 ? <Note>{L(`Son 30 gün: ${okConfl.length} soruda cevaplar karşılaştırıldı, çelişki yok.`, `Last 30 days: ${okConfl.length} questions compared, no contradictions.`)}</Note> : (
            <>
              <Note>{L("Farklı yapay zekâlar işletmeniz hakkında farklı şeyler söylüyor. En az biri yanlış; doğrusunu sitenizde açıkça yazın.", "Different AIs say different things about your business. At least one is wrong; state the correct version clearly on your website.")}</Note>
              {conflicts.map((c, ix) => (
                <article key={ix} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <b>{c.topic}</b>
                  {c.sides.map((x) => <span key={x.provider} className="small"><span className="muted">{providerLabel(x.provider)}: </span>“{x.quote}”</span>)}
                </article>
              ))}
            </>
          )}
        </Section>
      )}

      <Section title={L("Sizi nasıl anlatıyorlar?", "How do they describe you?")}>
        {!per || per.answers === 0 ? <Note>{paid
            ? L("İlk canlı aramalı ölçümünüz bitince burada görünür.", "This appears after your first live-search measurement.")
            : L("Algı, ücretli paketlerde canlı aramalı ölçümlerde çıkarılır.", "Perception comes from live-search measurements on paid plans.")}</Note> : (
          <>
            <div className="senti" role="img" aria-label={L("Duygu dağılımı", "Sentiment split")}>
              <i className="pos" style={{ flex: per.sentiment.positive }} /><i className="mix" style={{ flex: per.sentiment.mixed }} /><i className="neu" style={{ flex: per.sentiment.neutral }} /><i className="neg" style={{ flex: per.sentiment.negative }} />
            </div>
            <span className="small">{L(`Olumlu ${per.sentiment.positive} · Karışık ${per.sentiment.mixed} · Nötr ${per.sentiment.neutral} · Olumsuz ${per.sentiment.negative}`, `Positive ${per.sentiment.positive} · Mixed ${per.sentiment.mixed} · Neutral ${per.sentiment.neutral} · Negative ${per.sentiment.negative}`)}</span>
            <Note>{L(`${per.answers} cevap incelendi.`, `${per.answers} answers analysed.`)}{per.answers < MIN_SAMPLE && L(" Az cevap var; sonuç değişebilir.", " Few answers; this may change.")}</Note>
            {per.traits.length > 0 && (
              <div className="list">
                {per.traits.map((t) => (
                  <button key={t.trait} className="row" style={{ flexDirection: "column", alignItems: "stretch", gap: 6 }} aria-expanded={open === t.trait} onClick={() => setOpen(open === t.trait ? null : t.trait)}>
                    <span style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: NEG.has(t.trait) ? "var(--warn)" : "var(--text)", fontWeight: 600 }}>{tl(t.trait)}</span><span className="num">{pct(t.share)}</span></span>
                    <span className="muted small" style={{ textAlign: "left" }}>{L(`${per.answers} cevabın ${t.count} tanesinde`, `${t.count} of ${per.answers} answers`)} · {open === t.trait ? L("alıntıyı gizle", "hide quote") : L("alıntıyı gör", "see quote")}</span>
                    {open === t.trait && t.quotes.map((q) => <Quote key={q} text={q} />)}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </Section>

      {stats && stats.unsourced + stats.oldDates > 0 && (
        <Section title={L("Kaynaksız sayılar ve eski bilgi", "Unsourced numbers and old info")} term="kaynaksiz">
          <Note>{L(`${stats.answersWithFlags} cevapta ${stats.unsourced} kaynaksız sayı ve ${stats.oldDates} eski tarih. Arkasında kaynak olmayan bir sayı doğrulanmamış olabilir.`, `${stats.unsourced} unsourced numbers and ${stats.oldDates} old dates in ${stats.answersWithFlags} answers. A number with no source may be unverified.`)}</Note>
          {stats.examples.map((e) => (
            <article key={e.kind + e.sentence} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="small"><b>{e.kind === "unsourced_stat" ? L("Kaynaksız sayı", "Unsourced number") : L("Eski tarih", "Old date")}: {e.value}</b> <span className="muted">· {providerLabel(e.provider)}</span></span>
              <Quote text={e.sentence} />
            </article>
          ))}
        </Section>
      )}
    </>
  );
}

/** Kart yokken: siteden çıkarılan taslak varsa göster ve tek dokunuşla kaydet; yoksa "yaz" düğmesi (1 Aralık). */
function FactDraftCard({ brand, onWrite }: { brand: Brand; onWrite: () => void }) {
  const audit = useLoad(() => (brand.website ? api.latestAudit(brand.id) : Promise.resolve(null)), [brand.id]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const draft = audit.data?.fact_draft ?? null;
  async function useDraft() {
    if (!draft) return;
    setBusy(true); setMsg(null);
    try { await api.updateBrand(brand.id, { fact_card: draft.slice(0, FACT_CARD_MAX) }); haptic.done(); setMsg(L("Kaydedildi. Kontroller birkaç saat içinde başlar; bu ekranı sonra yenileyin.", "Saved. Checks start within a few hours; refresh this screen later.")); }
    catch { setMsg(L("Kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.", "Couldn't save. Check your connection and try again.")); }
    finally { setBusy(false); }
  }
  if (audit.loading) return <Spinner />;
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {draft && !msg ? (
        <>
          <p style={{ margin: 0 }}>{L("Web sitenizde şu bilgileri bulduk. Doğruysa kaydedin; yapay zekâların söyledikleri bunlarla karşılaştırılır.", "We found these details on your website. If they're right, save them; what the AIs say is compared with them.")}</p>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, color: "var(--soft)" }}>{draft}</pre>
          <button className="btn btn-primary" disabled={busy} onClick={useDraft}>{busy ? L("Kaydediliyor…", "Saving…") : L("Doğru, kaydet", "Correct, save")}</button>
          <button className="btn btn-ghost" disabled={busy} onClick={onWrite}>{L("Düzenleyip kaydet", "Edit, then save")}</button>
        </>
      ) : msg ? <p style={{ margin: 0 }} role="status">{msg}</p> : (
        <>
          <p style={{ margin: 0 }}>{L("Önce doğru bilgilerinizi yazın: adres, çalışma saatleri, fiyatlar, hizmetler. Yapay zekâların söyledikleri bunlarla karşılaştırılır.", "First write your correct facts: address, hours, prices, services. What the AIs say is compared with them.")}</p>
          <button className="btn btn-primary" onClick={onWrite}>{L("Doğru bilgileri yaz", "Write your facts")}</button>
        </>
      )}
    </div>
  );
}

/**
 * "Bu doğru mu?": kartta olmayan iddiaları marka sahibi tek dokunuşla onaylar ya da düzeltir; cevap doğru bilgi kartına eklenir.
 * 1 Aralık: gerçek veride iddiaların %85'i "kartta yok" kalıyordu; sahibin bunu düzeltmesinin kolay yolu yoktu.
 */
function ConfirmClaims({ brand, items }: { brand: Brand; items: (TruthClaim & { count: number; provider: string })[] }) {
  const [card, setCard] = useState(brand.fact_card ?? "");
  const [done, setDone] = useState<Set<string>>(new Set());
  const [fixing, setFixing] = useState<string | null>(null);
  const [fix, setFix] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const left = items.filter((x) => !done.has(x.claim));
  async function save(x: TruthClaim, correct: boolean) {
    const next = appendToFactCard(card, { claim: x.claim, correct, fix }, isEn() ? "en" : "tr", FACT_CARD_MAX);
    if (next === null) { setMsg(correct ? L("Doğru bilgileriniz dolu (en çok 5.000 karakter). Önce kısaltın.", "Your facts are full (max 5,000 characters). Shorten them first.") : L("Doğrusunu yazın.", "Write the correct version.")); return; }
    setBusy(true); setMsg(null);
    try {
      await api.updateBrand(brand.id, { fact_card: next });
      haptic.done();
      setCard(next); setDone(new Set([...done, x.claim])); setFixing(null); setFix("");
      setMsg(L("Bilgilerinize eklendi. Son cevaplar yeni bilgilerle yeniden kontrol edilecek.", "Added to your facts. Recent answers will be re-checked."));
    } catch { setMsg(L("Kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.", "Couldn't save. Check your connection and try again.")); }
    finally { setBusy(false); }
  }
  if (!left.length && !msg) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 className="label" style={{ margin: "6px 0 0" }}>{L("Bunlar doğru mu?", "Are these right?")}</h3>
      <Note>{L("Yapay zekâlar bunları söylüyor ama bilgilerinizde yok. Tek dokunuşla cevaplayın; cevabınız doğru bilgilerinize eklenir ve sonraki kontrollerde kullanılır.", "The AIs say these, but they're not in your facts. Answer with one tap; your answer is added to your facts and used in later checks.")}</Note>
      {left.map((x) => (
        <article key={x.claim} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <b>{x.claim}</b>
          <span className="muted small">{x.count > 1 ? L(`${x.count} cevapta`, `In ${x.count} answers`) : providerLabel(x.provider)}</span>
          {fixing === x.claim ? (
            <>
              <label className="field">{L("Doğrusu ne?", "What's correct?")}
                <input value={fix} onChange={(e) => setFix(e.target.value)} maxLength={200} autoFocus />
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary" disabled={busy || fix.trim().length < 3} onClick={() => save(x, false)}>{L("Kaydet", "Save")}</button>
                <button className="btn" disabled={busy} onClick={() => { setFixing(null); setFix(""); }}>{L("Vazgeç", "Cancel")}</button>
              </div>
            </>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn" disabled={busy} onClick={() => save(x, true)}>{L("Doğru", "Correct")}</button>
              <button className="btn" disabled={busy} onClick={() => { setFixing(x.claim); setFix(""); setMsg(null); }}>{L("Yanlış", "Wrong")}</button>
              <button className="btn btn-text" disabled={busy} onClick={() => setDone(new Set([...done, x.claim]))}>{L("Bilmiyorum", "Not sure")}</button>
            </div>
          )}
        </article>
      ))}
      {msg && <p className="small" role="status" style={{ margin: 0 }}>{msg}</p>}
    </div>
  );
}

// ── Kaynaklar ────────────────────────────────────────────────────────────────
const SRC: Record<SourceType, [string, string]> = {
  own: ["Sizin siteniz", "Your site"], competitor: ["Rakip sitesi", "Competitor site"], official: ["Resmî / kamu / eğitim", "Official / education"],
  encyclopedia: ["Ansiklopedi", "Encyclopedia"], news: ["Haber", "News"], review: ["İnceleme / karşılaştırma", "Reviews"],
  forum: ["Forum / sözlük", "Forum"], social: ["Sosyal medya / video", "Social / video"], marketplace: ["Pazar yeri", "Marketplace"], other: ["Diğer siteler", "Other sites"],
};
const host = (w: string | null) => (w ? w.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].toLowerCase() : "");

export function Sources() {
  return <Frame title={L("Kaynaklar", "Sources")}>{(b) => <SourcesBody brand={b} />}</Frame>;
}
function SourcesBody({ brand }: { brand: Brand }) {
  const live = useLastLive(brand);
  if (live.error) return <LoadError retry={live.retry} />;
  if (live.loading) return <Spinner />;
  if (!live.last || live.answers.length === 0) return <p className="card" style={{ margin: 0 }}>{L("Kaynaklar, yapay zekâların internette arama yaparak cevap verdiği ölçümlerden çıkar (ChatGPT, Gemini, Claude, Perplexity; ücretli paketler). Ücretsiz pakette Gemini aramasız ölçtüğü için bu bölüm boş kalır.", "Sources come from measurements where the AIs search the web (ChatGPT, Gemini, Claude, Perplexity; paid plans). The free plan measures Gemini without search, so this section stays empty.")}</p>;
  const net = sourceNetwork(live.answers, live.ments, live.brands, 10);
  const opps = sourceOpportunities(live.answers, live.ments, brand.id, live.brands.map((b) => host(b.website)).filter(Boolean), live.brands.map((b) => b.name)).filter((o) => !o.own).slice(0, 8);
  const mix = sourceMix(live.answers, live.ments, live.brands);
  const fan = fanoutQueries(live.answers, 10);
  const role = (r: string) => r === "rival" ? L("Yalnız rakipler önerildi", "Only rivals recommended") : r === "yours" ? L("Siz önerildiniz", "You were recommended") : r === "shared" ? L("Ortak kaynak", "Shared source") : "";
  return (
    <>
      <Note>{L("Yapay zekâlar cevap verirken bu sitelere baktı. Bu sitelerde doğru ve güncel bilginizin olması, önerilme şansınızı artırır.", "The AIs looked at these sites while answering. Having accurate, current information there raises your chance of being recommended.")}</Note>
      {opps.length > 0 && (
        <Section title={L("Yer almanız gereken siteler", "Sites to be on")}>
          <Note>{L("Bu siteleri kaynak gösteren cevaplarda rakipleriniz önerildi, siz önerilmediniz. Birlikte görülmek neden olduğunu kanıtlamaz; sonucu sonraki ölçümlerde kontrol edin.", "Answers citing these sites recommended rivals, not you. Appearing together isn't proof of cause; check later measurements.")}</Note>
          <div className="list">{opps.map((o) => <div key={o.domain} className="row"><span>{o.domain}</span><span className="muted small">{L(`${o.count} cevap`, `${o.count} answers`)}</span></div>)}</div>
        </Section>
      )}
      {net.length > 0 && (
        <Section title={L("En çok bakılan siteler", "Most-cited sites")} term="kaynak">
          <div className="list">{net.map((n) => (
            <div key={n.domain} className="row" style={{ flexDirection: "column", alignItems: "stretch", gap: 4 }}>
              <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b style={{ overflowWrap: "anywhere" }}>{n.domain}</b>{role(n.role) && <span className={`badge ${n.role === "yours" ? "b-rec" : n.role === "rival" ? "b-no" : "b-men"}`}>{role(n.role)}</span>}</span>
              <span className="muted small">{L(`${n.answers} cevap`, `${n.answers} answers`)} · {n.engines.map(providerLabel).join(", ")}{n.brands.length ? ` · ${n.brands.slice(0, 3).map((x) => `${x.name} ${x.count}`).join(", ")}` : ""}</span>
            </div>))}</div>
        </Section>
      )}
      {mix.total > 0 && (
        <Section title={L("Kaynakların türü", "Kinds of sources")}>
          {mix.types.map((t) => (
            <div key={t.type} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="small" style={{ display: "flex", justifyContent: "space-between" }}><span>{isEn() ? SRC[t.type][1] : SRC[t.type][0]}</span><span className="num">{pct(t.share)}</span></span>
              <div className="meter"><i style={{ width: `${Math.round(100 * t.share)}%` }} /></div>
            </div>
          ))}
        </Section>
      )}
      {fan.rows.length > 0 && (
        <Section title={L("Yapay zekâların yaptığı aramalar", "What the AIs searched for")}>
          <Note>{L(`Cevap vermeden önce internette bu ifadelerle arama yapıldı (${fan.answers} cevabın ${fan.searched} tanesinde). Bu aramalarda çıkan sayfalar yapay zekânın okuduğu sayfalardır.`, `Before answering, the AI searched with these phrases (${fan.searched} of ${fan.answers} answers). Pages ranking for them are what the AI reads.`)}</Note>
          <div className="list">{fan.rows.map((r) => <div key={r.query} className="row"><span>{r.query}</span><span className="muted small num">{r.count}</span></div>)}</div>
        </Section>
      )}
      <Note>{L("Son canlı aramalı ölçüm: ", "Latest live-search measurement: ")}{new Date(live.last.created_at).toLocaleDateString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "long" })}</Note>
    </>
  );
}

// ── Rakibi öne çıkaran özellikler (Rakipler sekmesinde kullanılır) ───────────
export function RivalTraits({ brand }: { brand: Brand }) {
  const live = useLastLive(brand);
  if (live.error) return <LoadError retry={live.retry} />;
  if (live.loading || !live.answers.length) return null;
  const rows = rivalTraits(live.answers, live.ments, brand.id, live.brands.filter((b) => !b.isTarget).map((b) => b.id));
  if (!rows.length) return null;
  return (
    <Section title={L("Rakiplerin öne çıkan özellikleri", "What rivals are praised for")}>
      <Note>{L("Siz önerilmeyip rakip önerildiğinde yapay zekânın rakibe yakıştırdığı özellikler. Size de yakıştırılıyorsa sayısı yanında.", "Traits the AI gave a rival when it was recommended instead of you, with how often you got the same trait.")}</Note>
      {rows.slice(0, 4).map((r) => (
        <article key={r.rivalId} className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><b>{live.brands.find((x) => x.id === r.rivalId)?.name ?? "?"}</b><span className="muted small">{L(`${r.answers} cevap`, `${r.answers} answers`)}</span></span>
          {r.traits.map((t) => (
            <div key={t.trait} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="small" style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span style={{ fontWeight: 600 }}>{tl(t.trait)}</span><span className="muted">{L(`rakipte ${t.count} · sizde ${t.ownCount}`, `rival ${t.count} · you ${t.ownCount}`)}</span></span>
              {t.quote && <Quote text={t.quote} />}
            </div>
          ))}
        </article>
      ))}
      {rows.reduce((a, r) => a + r.answers, 0) < 10 && <Note>{L("Az cevap var; sonuç değişebilir.", "Few answers; this may change.")}</Note>}
    </Section>
  );
}

// ── Ziyaretçi ve botlar ──────────────────────────────────────────────────────
const AI_SOURCE: Record<AiSource, string> = { chatgpt: "ChatGPT", perplexity: "Perplexity", gemini: "Gemini", claude: "Claude", copilot: "Copilot", deepseek: "DeepSeek", grok: "Grok", meta: "Meta AI", other_ai: L("Diğer", "Other") };
const BOT_KIND: Record<BotKind, [string, string]> = { search: ["Arama botları", "Search bots"], agent: ["Alışveriş ajanları", "Shopping agents"], user: ["Kullanıcı isteğiyle gelenler", "On a user's request"], training: ["Eğitim botları", "Training bots"] };

export function Traffic() {
  return <Frame title={L("Ziyaretçi ve botlar", "Visitors and bots")}>{(b) => <TrafficBody brand={b} />}</Frame>;
}
function TrafficBody({ brand }: { brand: Brand }) {
  const { current } = useApp();
  const paid = isPaid(current);
  const visits = useLoad(() => api.aiVisits(brand.id), [brand.id]);
  const bots = useLoad(() => api.aiBots(brand.id), [brand.id]);
  const vis = useLoad(() => api.visibility(brand.id, "live_search"), [brand.id]);
  const [copied, setCopied] = useState<string | null>(null);
  const [manual, setManual] = useState<string | null>(null);
  if (visits.error || bots.error || vis.error) return <LoadError retry={() => { visits.reload(); bots.reload(); vis.reload(); }} />;
  if (!visits.data || !bots.data || !vis.data) return <Spinner />;
  const today = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  const t = trafficSummary(visits.data ?? [], today);
  const bs = botSummary(bots.data ?? [], today);
  const hasV = (visits.data ?? []).length > 0, hasB = bs.total > 0;
  const recNow = (prov: string) => { const ps = series((vis.data ?? []).filter((r) => r.provider === prov)); const p = ps[ps.length - 1]; return p && p.recommend.n ? p.recommend.k / p.recommend.n : null; };
  const maxW = Math.max(1, ...t.weekly.map((w) => w.visits));
  async function share(k: string, text: string) {
    haptic.tap();
    const subject = L("Sitemize eklenecek kod (AI SaaSavran)", "Code for our website (AI SaaSavran)");
    // 1 Aralık: paylaş menüsü ve pano yoksa sessizce hiçbir şey olmuyordu; artık metin gösterilir
    const r = await shareText(subject, text);
    if (r === "copied") setCopied(k);
    else if (r === "manual") setManual(text);
  }
  const code = brand.track_key ? snippet(brand.track_key) : null;
  return (
    <>
      <Section title={L("Yapay zekâdan gelen ziyaretçi", "Visitors from AI")}>
        {hasV ? (
          <>
            <div className="card" style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span className="num" style={{ fontSize: 36, fontFamily: "var(--num)", fontWeight: 700 }}>{t.last30}</span>
              <span className="muted small">{L("ziyaret, son 30 gün", "visits, last 30 days")}{t.prev30 ? L(` (önceki 30 gün: ${t.prev30})`, ` (previous 30 days: ${t.prev30})`) : ""}</span>
            </div>
            {!paid ? <PaidOnly text={L("Hangi yapay zekâdan, hangi sayfalara geldikleri.", "Which AI they came from and which pages they landed on.")} /> : (
              <>
                <div className="list">{t.bySource.map((b) => {
                  const pv = SOURCE_PROVIDER[b.source], r = pv ? recNow(pv) : null;
                  return <div key={b.source} className="row"><span>{AI_SOURCE[b.source]}{r !== null && <span className="muted small"> · {L("önerilme", "recommended")} {pct(r)}</span>}</span><span className="num">{b.visits}</span></div>;
                })}</div>
                <div className="spark" role="img" aria-label={L("Son 8 hafta ziyaret", "Visits, last 8 weeks")}>{t.weekly.map((w) => <i key={w.start} style={{ height: `${Math.max(4, (100 * w.visits) / maxW)}%` }} />)}</div>
                <Note>{L("Son 8 hafta. Önerilme oranınız yükselirken ziyaretçi de artıyorsa görünürlüğünüz gerçek müşteriye dönüşüyor demektir.", "Last 8 weeks. If visits grow as your recommendation rate rises, visibility is turning into real customers.")}</Note>
                {t.topPages.length > 0 && <div className="list">{t.topPages.map((p) => <div key={p.path} className="row"><span style={{ overflowWrap: "anywhere" }}>{p.path}</span><span className="num">{p.visits}</span></div>)}</div>}
              </>
            )}
          </>
        ) : <Note>{L("ChatGPT, Gemini, Claude veya Perplexity'den sitenize kaç kişinin geldiğini görmek için sitenize tek satırlık bir kod eklenir. Kodu sitenizi yapan kişiye gönderebilirsiniz.", "To see how many people come to your site from ChatGPT, Gemini, Claude or Perplexity, a one-line code is added to your site. You can send it to whoever runs your website.")}</Note>}
        {code && <button className="btn btn-ghost" onClick={() => share("v", `${L("Bu kodu sitenin her sayfasında </head> etiketinden hemen önce yapıştırın. Çerez kullanmaz, kişisel veri toplamaz.", "Paste this on every page just before </head>. No cookies, no personal data.")}\n\n${code}`)}>{copied === "v" ? L("Kopyalandı", "Copied") : L("Kodu gönder", "Send the code")}</button>}
        {!brand.website && <Note>{L("Sayım için işletme bilgilerinde web sitenizin yazılı olması gerekir.", "Your website must be set in business details for counting.")}</Note>}
      </Section>

      <Section title={L("Yapay zekâ botları", "AI crawlers")} term="botlar">
        {hasB ? (
          <>
            <Note>{L(`Son 30 gün: yapay zekâ botları sitenizi ${bs.total} kez okudu.`, `Last 30 days: AI bots read your site ${bs.total} times.`)}</Note>
            {!paid ? <PaidOnly text={L("Hangi botun hangi sayfaları okuduğu ve hiç gelmeyen önemli botlar.", "Which bot read which pages and important bots that never came.")} /> : (
              <>
                {bs.missingSearch.length > 0 && <p className="card" style={{ margin: 0, color: "var(--warn)" }}>{L(`30 gündür hiç gelmedi: ${bs.missingSearch.join(", ")}. Bu botlar sitenizi okuyamazsa o yapay zekâ sizi kaynak gösteremez.`, `Not seen in 30 days: ${bs.missingSearch.join(", ")}. If these bots can't read your site, that AI can't cite it.`)}</p>}
                {bs.errors > 0 && <p className="card" style={{ margin: 0, color: "var(--warn)" }}>{L(`${bs.errors} bot isteği hata aldı. Engellenen bot sayfayı okuyamaz.`, `${bs.errors} bot requests got an error. A blocked bot can't read the page.`)}</p>}
                {(["search", "agent", "user", "training"] as BotKind[]).map((k) => {
                  const list = bs.bots.filter((x) => x.kind === k);
                  if (!list.length) return null;
                  return <div key={k} style={{ display: "flex", flexDirection: "column", gap: 6 }}><span className="small" style={{ fontWeight: 600 }}>{isEn() ? BOT_KIND[k][1] : BOT_KIND[k][0]}{k === "agent" && <> <Term k="ajan" /></>}</span>
                    <div className="list">{list.map((x) => <div key={x.bot} className="row"><span>{x.bot} <span className="muted small">· {x.owner}</span></span><span className="num">{x.hits}</span></div>)}</div></div>;
                })}
              </>
            )}
          </>
        ) : <Note>{L("Yapay zekâ botlarının sitenizde hangi sayfaları okuduğunu görmek için sitenize küçük bir eklenti kurulur (WordPress eklentisi veya Cloudflare kodu). Kurulum bilgisini sitenizi yapan kişiye gönderebilirsiniz.", "To see which pages AI bots read on your site, a small add-on is installed (WordPress plugin or Cloudflare code). You can send the setup info to whoever runs your website.")}</Note>}
        {brand.track_key && <button className="btn btn-ghost" onClick={() => share("b", `${L("Site anahtarı", "Site key")}: ${brand.track_key}\n\nWordPress: https://aisaasavran.com/downloads/ai-saasavran-bot-sayaci.zip\n\nCloudflare Worker:\n${workerCode(brand.track_key!)}`)}>{copied === "b" ? L("Kopyalandı", "Copied") : L("Kurulum bilgisini gönder", "Send setup info")}</button>}
      </Section>
      <Sheet open={!!manual} onClose={() => setManual(null)} title={L("Bu metni gönderin", "Send this text")}>
        <p className="muted small" style={{ margin: 0 }}>{L("Kopyalamak için metne basılı tutun.", "Press and hold the text to copy it.")}</p>
        <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 13, userSelect: "text" }}>{manual}</pre>
      </Sheet>
    </>
  );
}
