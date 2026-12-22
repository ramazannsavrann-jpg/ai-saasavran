// Ana sayfa (13 Aralık tasarım yenilemesi): tek sonuç kartı ("Yapay zekâ sizi öneriyor mu? 10'da 3" ve 10 nokta),
// tek ana düğme, tek "sıradaki iş". Ölçüm başlatma alt menüdeki "Ölç" ekranında; ilk ölçüm düğmesi burada da durur.
// Kısayollar "Diğer" ekranına taşındı. Rakip bilgisi yok (23 Kasım kararı). Az cevaba dayanan sonuç "ön sonuç" olarak
// işaretlenir; uydurma rakam yok.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useApp, useLoad } from "../../lib/app";
import { api, type Brand, type MeasurementType } from "../../lib/data";
import { friendlyError } from "../../lib/supabase";
import { formatDateTime, numLoc, providerLabel, series } from "../../lib/report";
import { L, isEn } from "../../lib/i18n";
import { isTie } from "../../../../engine/src/metrics.ts";
import { SITE_ORIGIN } from "../../lib/env";
import { Err, Icon, LoadError, Sheet, Spinner, greeting, haptic, shownType } from "../ui";
import { useMeasure } from "../measure";
import { clearDraft } from "../draft";
import { Term } from "../../components/Term";

const KEY = "mobil-marka";
const PRELIM = 20; // bundan az cevap: ön sonuç

/** "10'da 3": her 10 cevaptan kaçında önerildi. 0 ve 10 yalnız gerçekten hiç/her seferinde ise; arası 1–9'a sıkıştırılır
 *  (2/100 gibi az bir oran "10'da 0" görünüp "hiç önerilmedi" sanılmasın). */
export function outOfTen(k: number, n: number): number {
  if (!n || k <= 0) return 0;
  if (k >= n) return 10;
  return Math.max(1, Math.min(9, Math.round((10 * k) / n)));
}

/** 10 nokta: önerildiği kadarı yeşil. Açılışta bir kez sırayla dolar (hareketi azaltma ayarında sabit). */
export function Dots({ on, label }: { on: number; label: string }) {
  return (
    <div className="dots" role="img" aria-label={label}>
      {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < on ? "on" : ""} style={i < on ? { animationDelay: `${100 + i * 70}ms` } : undefined} />)}
    </div>
  );
}

/** Sıradaki tek iş: gerçek veriden seçilir (eksik web sitesi, ilk öneri, eksik bilgi kartı, az soru). */
function NextJob({ brand, actions, activeN }: { brand: Brand; actions: { title: string; action: string }[]; activeN: number | null }) {
  const nav = useNavigate();
  const jobs: { t: string; d: string; to: string; icon: ReactNode }[] = [];
  if (!brand.website) jobs.push({ t: L("Web sitenizi ekleyin", "Add your website"), d: L("Sitenizin yapay zekâda kaynak gösterilip gösterilmediğine bakarız.", "We check whether the AIs cite your site."), to: "/marka-duzenle", icon: Icon.globe });
  if (actions[0]) jobs.push({ t: actions[0].title, d: actions[0].action, to: "/oneriler", icon: Icon.bulb });
  if (!brand.fact_card) jobs.push({ t: L("Doğru bilgilerinizi yazın", "Write your correct facts"), d: L("Adres, saat ve fiyatlarınız. Yapay zekânın söyledikleri bunlarla karşılaştırılır.", "Your address, hours and prices. What the AIs say is checked against them."), to: "/marka-duzenle", icon: Icon.check });
  if (activeN != null && activeN < 10) jobs.push({ t: L(`Soru sayısını 10'a çıkarın (şu an ${activeN})`, `Grow to 10 questions (now ${activeN})`), d: L("Daha çok soru, daha güvenilir sonuç.", "More questions, a more reliable result."), to: "/rapor?b=sorular", icon: Icon.plus });
  const j = jobs[0];
  return (
    <>
      <h2 className="section-title">{L("Sıradaki işiniz", "Your next step")}</h2>
      {j ? (
        <button className="card tap job" onClick={() => { haptic.tap(); nav(j.to); }}>
          <span className="job-ic" aria-hidden="true">{j.icon}</span>
          <span className="job-txt"><b>{j.t}</b><span className="muted small">{j.d}</span></span>
          {Icon.chevron}
        </button>
      ) : (
        <button className="card tap job" onClick={() => nav("/oneriler")}>
          <span className="job-ic" aria-hidden="true">{Icon.check}</span>
          <span className="job-txt"><b>{L("Bekleyen iş yok", "Nothing waiting")}</b><span className="muted small">{L("Bütün önerileri Yapılacak bölümünde görebilirsiniz.", "You can see all suggestions under To do.")}</span></span>
          {Icon.chevron}
        </button>
      )}
    </>
  );
}

const RIVAL_RECS = new Set(["source_sites", "shopping_behind", "mentioned_not_recommended", "own_source_low", "rival_traits", "competitor_gap"]);

export function useSelectedBrand() {
  const { current, wsError, reload } = useApp();
  const brands = useLoad(() => (current ? api.brands(current.id) : Promise.resolve([] as Brand[])), [current?.id]);
  const own = (brands.data ?? []).filter((b) => !b.is_competitor);
  const [id, setId] = useState<string | null>(() => { try { return localStorage.getItem(KEY); } catch { return null; } });
  const brand = own.find((b) => b.id === id) ?? own[0] ?? null;
  const choose = (v: string) => { setId(v); try { localStorage.setItem(KEY, v); } catch { /* yok say */ } };
  // Bildirime dokununca (push.ts) açık ekran da o markaya geçsin
  useEffect(() => {
    const on = (e: Event) => { const v = (e as CustomEvent<string>).detail; if (v) setId(v); };
    window.addEventListener("mobil-marka", on);
    return () => window.removeEventListener("mobil-marka", on);
  }, []);
  // Yükleme hatası "marka yok" sayılmaz: yoksa kullanıcı kurulum ekranına düşüp aynı markayı yeniden ekler
  const failed = wsError || !!brands.error;
  const retry = () => { void reload().catch(() => {}); brands.reload(); };
  return { brands: own, brand, choose, loading: brands.loading, error: brands.error, failed, retry };
}

/** Seçili marka yokken: yükleme hatasıysa "Tekrar dene", gerçekten marka yoksa kurulum. */
export function NoBrand({ sel }: { sel: { failed: boolean; retry: () => void } }) {
  if (sel.failed) return <LoadError full retry={sel.retry} />;
  return <Navigate to="/kurulum" replace />;
}

/** Sade sonuç cümlesi: "her 10 cevabın yaklaşık X'inde". Yargı sıfatı yok (eşik uydurmamak için); yalnız oran sade dille. */
function plainVerdict(k: number, n: number, engines: string[]): string {
  if (!n) return "";
  // Tek yapay zekâ ölçtüyse adı yazılır ("Gemini … önerdi"); birden çoksa "Yapay zekâlar"
  const one = engines.length === 1 ? engines[0] : null;
  const who = one ?? L("Yapay zekâlar", "The AIs");
  if (k === 0) return L(`${who} bu sorularda sizi henüz hiç önermedi.`, `${who} ${one ? "hasn't" : "haven't"} recommended you for these questions yet.`);
  if (k === n) return L(`${who} bu sorularda sizi her seferinde önerdi.`, `${who} recommended you every time for these questions.`);
  const ten = Math.max(1, Math.min(9, Math.round((10 * k) / n)));
  return L(`${who} her 10 cevabın yaklaşık ${ten} tanesinde sizi öneriyor.`, `${who} ${one ? "recommends" : "recommend"} you in about ${ten} of every 10 answers.`);
}

/** Geçerli bağlantı varsa (en az 7 günü kalan) o kullanılır: her paylaşımda yenisi açılınca marka başına 10 bağlantı sınırı
 *  doluyor ve paylaşma duruyordu. Yenisi açılamazsa süresi en geç bitecek bağlantıyla devam edilir. */
async function shareToken(brandId: string): Promise<string> {
  const best = (await api.reportShares(brandId)).sort((a, b) => Date.parse(b.expires_at) - Date.parse(a.expires_at))[0];
  if (best && Date.parse(best.expires_at) - Date.now() > 7 * 86_400_000) return best.token;
  try { return await api.createReportShare(brandId, 30); }
  catch (e) { if (best) return best.token; throw e; }
}

/** Rapor bağlantısını telefonun paylaş menüsüyle paylaşır. Menü yoksa panoya kopyalar; "kopyalandı" yalnız
 *  kopyalama gerçekten başarılıysa döner, olmazsa adres elle kopyalansın diye "manual" döner. */
export async function shareReport(brand: Brand): Promise<{ kind: "shared" | "copied" | "manual"; url: string }> {
  const token = await shareToken(brand.id);
  const url = `${SITE_ORIGIN}/rapor/${token}`;
  const text = L(`${brand.name} yapay zekâ görünürlük raporu`, `${brand.name} AI visibility report`);
  if (navigator.share) {
    try { await navigator.share({ title: text, text, url }); return { kind: "shared", url }; }
    catch (e) { if ((e as Error)?.name === "AbortError") return { kind: "shared", url }; } // vazgeçti: mesaj yok
  }
  try {
    if (!navigator.clipboard?.writeText) throw new Error("no_clipboard");
    await navigator.clipboard.writeText(url);
    return { kind: "copied", url };
  } catch { return { kind: "manual", url }; }
}

export function Home() {
  const { current, loading } = useApp();
  const nav = useNavigate();
  const sel = useSelectedBrand();
  const b = sel.brand;
  const m = useMeasure(b);
  const runs = m.runs;
  const runsReady = m.runsReady;
  const runList = m.runList;
  const type = shownType(b, runList) as MeasurementType;
  const lastDone = runList.find((r) => r.status === "done")?.id ?? "";
  // Tür ölçümlerden çıktığı için ölçümler gelmeden okunmaz: yoksa ücretli kullanıcıda bir an yanlış türün boş sonucu görünürdü
  const vis = useLoad(() => (b ? api.visibility(b.id, type) : Promise.resolve([])), [b?.id, type], { skip: !runsReady, keepOnError: true });
  const sim = m.sim;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [picker, setPicker] = useState(false);
  const pending = m.pending;
  const lastFailed = m.lastFailed;
  // Yeni ölçüm bitince sonuç, hak ve bütçe yeniden okunur; ekrandaki veri yenisi gelene kadar kalır (iskelet yanıp sönmez)
  // Markası olan hesapta eski "üye olmadan dene" taslağı kalmasın (başka bir hesaba açılmasın)
  useEffect(() => { if (b) clearDraft(); }, [b]);
  const prevDone = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!runsReady) { prevDone.current = undefined; return; }
    if (prevDone.current !== undefined && prevDone.current !== lastDone) { vis.reload(); m.quota.reload(); m.budget.reload(); }
    prevDone.current = lastDone;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runsReady, lastDone]);

  if (loading || sel.loading) return <Spinner />;
  if (!current || !b) return <NoBrand sel={sel} />;
  // Tam ekran hata yalnız elde hiç veri yokken; yenilemede hata olursa son veri kalır, altta küçük not çıkar
  if ((runs.error && !runs.data) || (vis.error && !vis.data)) return <LoadError full retry={() => { runs.reload(); vis.reload(); }} />;
  // İlk yüklemede bekle: ölçümü olan kullanıcı bir an "Ölçümü başlat" görmesin
  if (!runs.data || !vis.data) return <Spinner />;
  const staleNote = !!(runs.error || vis.error);

  const pts = series(vis.data ?? []);
  const last = pts[pts.length - 1];
  // 1 Aralık: önceki nokta yalnız aynı yapay zekâ setiyle yapılmış ölçümden seçilir (motor seçimi değişebilir);
  // fark gürültü içindeyse (10 puandan az ya da güven aralıkları çakışıyor) "düştü/arttı" denmez
  const key = (ps: string[]) => [...ps].sort().join(",");
  const prev = last ? [...pts.slice(0, -1)].reverse().find((p) => key(p.providers) === key(last.providers)) : undefined;
  const has = !!last;
  const rawDelta = last && prev ? Math.round((last.recommend.value - prev.recommend.value) * 100) : null;
  const tie = !!last && !!prev && isTie(last.recommend, prev.recommend);
  const delta = tie ? null : rawDelta;
  const prelim = !!last && last.recommend.n < PRELIM;
  const ten = last ? outOfTen(last.recommend.k, last.recommend.n) : 0;
  const prevTen = prev ? outOfTen(prev.recommend.k, prev.recommend.n) : null;
  const engines = last ? Object.entries((vis.data ?? []).filter((r) => r.run_id === last.runId && r.is_target).reduce<Record<string, { k: number; n: number }>>((acc, r) => {
    const a = acc[r.provider] ?? { k: 0, n: 0 }; a.k += r.recommended; a.n += r.n; acc[r.provider] = a; return acc;
  }, {})).filter(([, v]) => v.n > 0).map(([p, v]) => ({ name: providerLabel(p).replace(/ \(.*\)$/, ""), rate: Math.round((v.k / v.n) * 100) })) : [];
  // Ana sayfada rakip dili yok (23 Kasım kararı): rakip/kaynak karşılaştırmalı öneriler ve başka dilde yazılmış ya da
  // kimliksiz (eski) kayıtlar gösterilmez; tamamı Yapılacak ekranında.
  const actions = (b.top_actions ?? []).filter((a) => a.id && !RIVAL_RECS.has(a.id) && a.lang === (isEn() ? "en" : "tr")).slice(0, 3);
  const activeN = m.prompts.data ? m.activePrompts.length : null;

  async function share() {
    setBusy(true); setErr(null); setNote(null);
    try {
      const r = await shareReport(b!);
      if (r.kind === "copied") setNote(L("Rapor bağlantısı kopyalandı.", "Report link copied."));
      else if (r.kind === "manual") setNote(L(`Bağlantı kopyalanamadı. Bu adresi elle kopyalayın: ${r.url}`, `Couldn't copy the link. Copy this address yourself: ${r.url}`));
    }
    catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); }
  }
  const pendingText = pending && (pending.status === "queued"
    ? L(`Ölçüm sırada (başlangıç: ${formatDateTime(pending.created_at)}). Bitince bu ekran kendiliğinden yenilenir; uygulamadan çıkabilirsiniz.`, `Measurement queued (started ${formatDateTime(pending.created_at)}). This screen refreshes when it's done; you can leave the app.`)
    : L(`Ölçüm sürüyor (başlangıç: ${formatDateTime(pending.created_at)}). Bitince bu ekran kendiliğinden yenilenir; uygulamadan çıkabilirsiniz.`, `Measurement running (started ${formatDateTime(pending.created_at)}). This screen refreshes when it's done; you can leave the app.`));

  return (
    <div className="screen">
      <div>
        <span className="muted small">{greeting()}</span>
        <button className="brandpick" onClick={() => setPicker(true)} aria-haspopup="dialog" aria-label={L(`${b.name}, marka değiştir`, `${b.name}, switch brand`)}>
          <span>{b.name}</span>{Icon.down}
        </button>
      </div>

      <section className="card result" aria-label={L("Yapay zekâ sizi öneriyor mu?", "Do AIs recommend you?")}>
        {sim && <span className="badge b-men" style={{ alignSelf: "flex-start" }}>{L("SİMÜLASYON · gerçek ölçüm değil", "SIMULATION · not a real measurement")}</span>}
        <span className="lead">{L("Yapay zekâ sizi öneriyor mu?", "Do AIs recommend you?")}{has && <> <Term k="oneri" /></>}</span>
        {!has ? (
          <>
            <p className="m0">{L("Müşterilerinizin soracağı soruları yapay zekâya sorup sizi önerip önermediğine bakacağız.", "We'll ask the AIs the questions your customers would ask and check whether they recommend you.")}</p>
            {pending ? <p className="ok" role="status">{pendingText}</p>
              : m.needsPlan ? (
                <>
                  <p className="m0">{L("Ölçüm için bir paket gerekir. Sorularınız hazır; paketinizi seçince ölçümü başlatabilirsiniz.", "Measuring needs a plan. Your questions are ready; choose a plan and start.")}</p>
                  <button className="btn btn-primary btn-lg" onClick={() => nav("/paket")}>{L("Paketleri gör", "See plans")}</button>
                </>
              ) : !sim && <button className="btn btn-primary btn-lg" onClick={() => void m.start()} disabled={m.busy}>{Icon.play}{m.busy ? L("Başlatılıyor…", "Starting…") : L("İlk ölçümü başlat", "Start the first measurement")}</button>}
          </>
        ) : (
          <>
            <div className="score">
              <span className="big">{isEn() ? `${ten} in 10` : `10'da ${ten}`}</span>
              {prelim && <span className="badge-q"><span className="badge b-men">{L("Ön sonuç", "Early result")}</span><Term k="onsonuc" /></span>}
            </div>
            <Dots on={ten} label={L(`10 noktanın ${ten} tanesi yeşil`, `${ten} of 10 dots green`)} />
            <span className="verdict">{plainVerdict(last!.recommend.k, last!.recommend.n, engines.map((e) => e.name))}</span>
            <span className="muted small">{L(`${last!.recommend.n} cevabın ${numLoc(last!.recommend.k)} önerildiniz.`, `Recommended in ${last!.recommend.k} of ${last!.recommend.n} answers.`)}{prelim ? L(" Soru ekledikçe sonuç netleşir.", " Adding questions makes it clearer.") : ""}</span>
            {!prelim && (tie && rawDelta !== 0 ? <span className="muted small">{L("Geçen ölçüme göre belirgin değişim yok.", "No clear change since the last measurement.")}</span>
              : delta !== null && delta !== 0 && prevTen !== null && (
                <span className={delta < 0 ? "trend down" : "trend up"}>{delta < 0 ? Icon.trendDown : Icon.trendUp}{L(`Geçen ölçümde 10'da ${prevTen} idi`, `Last time it was ${prevTen} in 10`)}</span>
              ))}
            {engines.length > 1 && (
              <div className="chips">
                {engines.map((e) => <span key={e.name} className="chip">{e.name} {L(`%${e.rate}`, `${e.rate}%`)}</span>)}
              </div>
            )}
            <button className="btn btn-primary btn-lg" onClick={() => nav("/rapor")}>{L("Raporu aç", "Open report")}</button>
            <button className="btn btn-text" style={{ alignSelf: "center" }} onClick={share} disabled={busy}>{Icon.share}{L("Raporu paylaş", "Share report")}</button>
          </>
        )}
      </section>

      {has && pending && <p className="ok" role="status">{pendingText}</p>}
      {lastFailed && (
        <div className="card" role="status" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <b>{L("Son ölçüm tamamlanamadı", "The last measurement didn't finish")}</b>
          <span className="small">{lastFailed.status === "budget_blocked"
            ? L("Bu ayki yanıt hakkınız ya da kullanım sınırınız yetmedi.", "This month's credits or usage limit ran out.")
            : L("Yapay zekâ servislerine şu an ulaşılamadı. Birkaç dakika sonra Ölç bölümünden tekrar deneyebilirsiniz.", "The AI services couldn't be reached. You can try again from Measure in a few minutes.")}</span>
        </div>
      )}
      <Err msg={err ?? m.err} />
      {staleNote && (
        <span className="muted small" role="status">
          {L("Son bilgiler alınamadı, ekranda önceki hâli var.", "Couldn't get the latest data; you're seeing the previous view.")}{" "}
          {pending ? L("Biraz sonra yeniden denenecek.", "It will try again shortly.") : <button className="btn btn-text" style={{ padding: 0, minHeight: 48, fontSize: "inherit" }} onClick={() => { runs.reload(); vis.reload(); }}>{L("Tekrar dene", "Try again")}</button>}
        </span>
      )}
      {note && <p className="ok" role="status" style={{ overflowWrap: "anywhere" }}>{note}</p>}

      {has && !sim && <NextJob brand={b} actions={actions} activeN={activeN} />}

      <Sheet open={picker} onClose={() => setPicker(false)} title={L("Markalarınız", "Your brands")}>
        <div className="list" style={{ background: "var(--surface2)" }}>
          {sel.brands.map((x) => (
            <button key={x.id} className="row" aria-current={x.id === b.id} onClick={() => { sel.choose(x.id); setPicker(false); }}>
              <span style={{ fontWeight: x.id === b.id ? 600 : 400 }}>{x.name}</span>{x.id === b.id && <span className="muted small">{L("Seçili", "Selected")}</span>}
            </button>
          ))}
        </div>
        <button className="btn btn-ghost" onClick={() => { setPicker(false); nav("/marka-duzenle"); }}>{L(`${b.name} bilgilerini düzenle`, `Edit ${b.name} details`)}</button>
        <button className="btn btn-ghost" onClick={() => { setPicker(false); nav("/marka-ekle"); }}>{Icon.plus}{L("Marka ekle", "Add brand")}</button>
      </Sheet>
    </div>
  );
}
