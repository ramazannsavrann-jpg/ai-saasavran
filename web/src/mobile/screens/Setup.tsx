// İlk kurulum: işletme (çalışma alanı) + ilk marka. Sitedeki "Marka ekleyin" ile aynı kurallar:
// ilk 5 soru otomatik eklenir, sektör seçildiyse Google soru keşfi bir kez sıraya girer.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../lib/app";
import { api, type Intent } from "../../lib/data";
import { friendlyError } from "../../lib/supabase";
import { SECTORS, starterQuestions } from "../../lib/sectors";
import { L } from "../../lib/i18n";
import { Err, Icon } from "../ui";
import { clearDraft, draftReady, getDraft } from "../draft";

export async function addBrandWithStarter(workspaceId: string, f: { name: string; city: string; sector: string; website: string; offering: string }, questions?: { text: string; intent: Intent }[]) {
  const b = await api.addBrand({
    workspace_id: workspaceId, name: f.name.trim(),
    website: f.website.trim() || null, sector: f.sector || null, city: f.city.trim() || null, country: "TR", aliases: [],
    offering: f.offering.trim().slice(0, 120) || null,
  });
  let limit = 5;
  try { limit = Math.min(5, (await api.usage(b.workspace_id))?.prompt_limit || 5); } catch { /* varsayılan 5 */ }
  for (const q of (questions?.length ? questions.slice(0, limit) : starterQuestions(b.sector, b.city, b.name, limit, b.offering))) {
    try { await api.addPrompt({ workspace_id: b.workspace_id, brand_id: b.id, text: q.text, intent: q.intent }); } catch { break; }
  }
  if (b.sector) { try { await api.requestDiscovery(b.id); } catch { /* hak yoksa sessiz geç */ } }
  return b;
}

export function BrandForm({ onDone, title, error }: { onDone: (brandId: string) => void; title: string; error?: string | null }) {
  const { current, workspaces, reload, select } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(error ?? null);
  const d = getDraft();
  const needWs = !current && workspaces.length === 0;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "");
    if (!v("name").trim()) { setErr(L("İşletme veya marka adı gerekli.", "Business or brand name is required.")); return; }
    if (!v("sector") && !v("offering").trim()) { setErr(L("Ne sattığınızı yazın veya bir sektör seçin; ilk soruları buna göre hazırlıyoruz.", "Tell us what you sell or choose a sector; we prepare the first questions from it.")); return; }
    setBusy(true); setErr(null);
    try {
      let ws = current?.id;
      if (!ws) { ws = await api.createWorkspace(v("name").trim().slice(0, 120), "business"); await reload(); select(ws); }
      const b = await addBrandWithStarter(ws, { name: v("name"), city: v("city"), sector: v("sector"), website: v("website"), offering: v("offering") });
      onDone(b.id);
    } catch (e2) { setErr(friendlyError(e2)); } finally { setBusy(false); }
  }
  return (
    <form className="screen" onSubmit={submit} noValidate>
      {!needWs && <button type="button" className="iconbtn" aria-label={L("Geri", "Back")} onClick={() => nav(-1)}>{Icon.back}</button>}
      <h1 style={{ fontSize: 28 }}>{title}</h1>
      <p className="muted" style={{ margin: 0, lineHeight: 1.45 }}>{L("Yapay zekâ cevaplarında arayacağımız markayı yazın. İlk 5 soruyu biz hazırlarız, sonra değiştirebilirsiniz.", "Enter the brand we'll look for in AI answers. We prepare the first 5 questions; you can change them later.")}</p>
      <label className="field">{L("İşletme veya marka adı", "Business or brand name")}<input name="name" maxLength={120} defaultValue={d?.name} placeholder={L("Örn. Ali Usta Döner", "e.g. Joe's Pizza")} /></label>
      <label className="field">{L("Şehir", "City")}<input name="city" maxLength={60} defaultValue={d?.city} placeholder={L("Örn. Antalya", "e.g. Austin")} /></label>
      <label className="field">{L("Ne satıyorsunuz?", "What do you sell?")}<input name="offering" maxLength={120} defaultValue={d?.offering} placeholder={L("Örn. döner, kahve, diş tedavisi", "e.g. pizza, coffee, dental care")} /></label>
      <label className="field">{L("Sektör", "Sector")}
        <select name="sector" defaultValue=""><option value="">{L("Seçin (isteğe bağlı)", "Choose (optional)")}</option>{SECTORS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label className="field">{L("Web sitesi (isteğe bağlı)", "Website (optional)")}<input name="website" type="url" inputMode="url" defaultValue={d?.website} placeholder="ornek.com" /></label>
      <Err msg={err} />
      <button className="btn btn-primary" disabled={busy} style={{ marginTop: "auto" }}>{busy ? L("Hazırlanıyor…", "Preparing…") : L("Devam et", "Continue")}</button>
    </form>
  );
}

/** Üye olmadan dene taslağı varsa (Start.tsx): işletme, marka ve sorular taslaktan açılır, sonra paket seçimi
 *  (paketi olan alanda ölçüm) açılır. Hata olursa taslak silinmez; form taslaktaki bilgilerle gösterilir. */
function FromDraft({ onFail }: { onFail: (msg: string) => void }) {
  const { current, workspaces, wsError, reload, select } = useApp();
  const nav = useNavigate();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const d = getDraft();
    if (!draftReady(d)) { onFail(""); return; }
    // Çalışma alanları okunamadıysa yenisi açılmaz (ikinci işletme açılıp hak harcanmasın)
    if (wsError) { onFail(L("Bilgiler yüklenemedi. İnternet bağlantınızı kontrol edip Devam et'e dokunun.", "Couldn't load your data. Check your connection and tap Continue.")); return; }
    void (async () => {
      try {
        let ws = current?.id ?? workspaces.find((w) => w.kind !== "demo_lab")?.id;
        if (!ws) { ws = await api.createWorkspace(d.name.trim().slice(0, 120), "business"); await reload(); select(ws); }
        const b = await addBrandWithStarter(ws, { name: d.name, city: d.city, sector: "", website: d.website, offering: d.offering }, d.questions);
        try { localStorage.setItem("mobil-marka", b.id); } catch { /* yok say */ }
        clearDraft();
        // Yeni hesapta paket yoktur: sorular hazır, sıradaki adım paket seçimi (0089)
        if ((await api.monthlyRuns("free")) === 0 && (await api.usage(ws))?.plan_id === "free") { nav("/paket", { replace: true }); return; }
        try { await api.requestRun(b.id, false); } catch { /* başlatılamazsa Ölç ekranında düğme görünür */ }
        nav("/olc", { replace: true });
      } catch (e) { onFail(friendlyError(e)); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="screen" role="status" style={{ justifyContent: "center", textAlign: "center" }}>
      <span className="wait-ic" aria-hidden="true">{Icon.check}</span>
      <h1>{L("Hesabınız hazır", "Your account is ready")}</h1>
      <p className="muted m0">{L("İşletmenizi ve sorularınızı kaydediyoruz, birazdan hazır.", "We're saving your business and questions. Almost there.")}</p>
      <div className="bar-indet" aria-hidden="true"><i /></div>
    </div>
  );
}

export function Setup() {
  const nav = useNavigate();
  const [fallback, setFallback] = useState<string | null>(() => (draftReady(getDraft()) ? null : ""));
  if (fallback === null) return <FromDraft onFail={(m) => setFallback(m)} />;
  return <BrandForm title={L("İşletmenizi ekleyin", "Add your business")} error={fallback || null} onDone={(id) => { clearDraft(); try { localStorage.setItem("mobil-marka", id); } catch { /* yok say */ } nav("/ana", { replace: true }); }} />;
}
