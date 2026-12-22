// Hesap: paket ve bu ayki kullanım, e-posta/uyarı tercihleri, çıkış, hesap silme.
// Uygulamada Paddle yok (mağaza kuralı); ödeme Google Play / App Store ile (Paketler ekranı, store.ts).
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, useLoad } from "../../lib/app";
import { api } from "../../lib/data";
import { sb, friendlyError } from "../../lib/supabase";
import { SITE_ORIGIN } from "../../lib/env";
import { withdrawAiConsent } from "./AiConsent";
import { CREDIT_TEXT } from "../../lib/plans";
import { L, getLang, switchLang } from "../../lib/i18n";
import { Err, Head, Icon, LoadError, Sheet, goBack } from "../ui";
import { APPLE_AVAILABLE, appleRevoke, appleRevokeCode } from "../apple";
import { disablePush, enablePush, pushState, type PushState } from "../push";
import { DEVICE_STORE, manage, manageHint, myRenewingStore, storeIn, storeName, type StorePlatform } from "../store";

const PLAN_TR: Record<string, [string, string]> = { free: ["Ücretsiz", "Free"], bronz: ["Bronz", "Bronze"], starter: ["Gümüş", "Silver"], altin: ["Altın", "Gold"], pro: ["Platin", "Platinum"], agency: ["Ajans paketi", "Agency plan"] }; // Elmas adı yalnız sitede (uygulamada geçmez)
const planTr = (id: string, name: string) => (PLAN_TR[id] ? L(PLAN_TR[id][0], PLAN_TR[id][1]) : /elmas|diamond/i.test(name) ? L("Ajans paketi", "Agency plan") : name);

export function Account() {
  const { session, current, workspaces, select } = useApp();
  // Birden çok işletmesi olan (ajans, şube) hesap uygulamada alan değiştirebilsin; Demo Lab gösterilmez
  const spaces = workspaces.filter((w) => w.kind !== "demo_lab");
  const nav = useNavigate();
  const usage = useLoad(() => (current ? api.usage(current.id) : Promise.resolve(null)), [current?.id]);
  const quota = useLoad(() => (current ? api.quota(current.id) : Promise.resolve(null)), [current?.id]);
  const [weekly, setWeekly] = useState<boolean | null>(null);
  const [drop, setDrop] = useState(true);
  const [push, setPush] = useState<PushState>("unavailable");
  const [playBlock, setPlayBlock] = useState<StorePlatform | null>(null);
  const [pushBusy, setPushBusy] = useState(false);
  useEffect(() => { void pushState().then(setPush).catch(() => setPush("unavailable")); }, []);
  async function togglePush(on: boolean) {
    if (pushBusy) return; // çift dokunuşta iki kez kayıt olmasın
    setErr(null); setPushBusy(true);
    try {
      if (on) { const ok = await enablePush(); setPush(ok ? "on" : await pushState()); if (!ok) setErr(L("Bildirim izni verilmedi. Telefonun Ayarlar > Uygulamalar > AI SaaSavran > Bildirimler bölümünden açabilirsiniz.", "Notification permission wasn't granted. You can turn it on in your phone's Settings > Apps > AI SaaSavran > Notifications.")); }
      else { await disablePush(); setPush("off"); }
    } catch (e) { setErr(friendlyError(e)); } finally { setPushBusy(false); }
  }
  const [err, setErr] = useState<string | null>(null);
  const [del, setDel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [aiOff, setAiOff] = useState(false);
  async function withdrawAi() {
    setBusy(true); setErr(null);
    try { await withdrawAiConsent(spaces.map((w) => w.id)); window.location.reload(); }
    catch (e) { setErr(friendlyError(e)); setBusy(false); }
  }
  const [pwOpen, setPwOpen] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p1 = String(f.get("p1") ?? ""), p2 = String(f.get("p2") ?? "");
    setErr(null); setPwMsg(null);
    if (p1.length < 8) { setErr(L("Yeni şifre en az 8 karakter olmalı.", "The new password must be at least 8 characters.")); return; }
    if (p1 !== p2) { setErr(L("İki şifre aynı değil.", "The two passwords don't match.")); return; }
    const { error } = await sb().auth.updateUser({ password: p1 });
    if (error) { setErr(friendlyError(error)); return; }
    setPwOpen(false); setPwMsg(L("Şifreniz değiştirildi.", "Your password was changed."));
  }
  // E-posta tercihleri: okunamazsa anahtarlar "açık" diye gösterilmez (rpc hata fırlatmaz, error döner); hata ve "Tekrar dene"
  const prefs = useLoad(async () => {
    const w = await sb().rpc("my_email_prefs");
    if (w.error) throw new Error(w.error.message || "prefs");
    const d = await sb().rpc("my_drop_alerts");
    if (d.error) throw new Error(d.error.message || "prefs");
    return { weekly: (w.data as { weekly: boolean }[] | null)?.[0]?.weekly ?? true, drop: typeof d.data === "boolean" ? d.data : true };
  }, [session?.user.id]);
  useEffect(() => { if (prefs.data) { setWeekly(prefs.data.weekly); setDrop(prefs.data.drop); } }, [prefs.data]);
  async function setPref(kind: "weekly" | "drop", v: boolean) {
    setErr(null);
    const { error } = kind === "weekly" ? await sb().rpc("set_email_prefs", { p_weekly: v, p_lang: getLang() }) : await sb().rpc("set_drop_alerts", { p_on: v });
    if (error) setErr(friendlyError(error)); else if (kind === "weekly") setWeekly(v); else setDrop(v);
  }
  const [outBusy, setOutBusy] = useState(false);
  async function signOut() {
    setErr(null); setOutBusy(true);
    await disablePush().catch(() => undefined);
    // Çevrimdışıyken sunucuya ulaşılamaz: oturum yine de bu telefondan silinir
    let r = await sb().auth.signOut().catch((e: Error) => ({ error: e }));
    if (r.error) r = await sb().auth.signOut({ scope: "local" }).catch((e: Error) => ({ error: e }));
    setOutBusy(false);
    if (r.error) { setErr(friendlyError(r.error)); return; }
    nav("/", { replace: true });
  }
  // Apple ile girişte silme sırasında alınan tek kullanımlık kod (5 dk geçerli; uyarıdan sonraki ikinci dokunuşta yeniden sorulmaz)
  const appleCode = useRef<{ code: string; at: number } | null>(null);
  const [appleManual, setAppleManual] = useState(false);
  const closeDelete = () => { setDel(false); setPlayBlock(null); setErr(null); };
  const leave = () => nav("/", { replace: true });
  async function remove() {
    setBusy(true); setErr(null);
    try {
      const usesApple = APPLE_AVAILABLE && !!session?.user.identities?.some((x) => x.provider === "apple");
      if (usesApple && (!appleCode.current || Date.now() - appleCode.current.at > 4 * 60_000)) {
        const c = await appleRevokeCode();
        if (c === "canceled") return; // Apple penceresinde vazgeçti: hesap silinmez
        appleCode.current = c ? { code: c, at: Date.now() } : null;
      }
      const { data, error } = await sb().rpc("delete_my_account", { p_store_ack: !!playBlock });
      if (error) { setErr(friendlyError(error)); return; }
      if (data === "active_store_subscription") {
        // Silmek serbest, ama mağaza ücret almayı sürdürür: önce uyarılır, ikinci dokunuşta silinir
        setPlayBlock((await myRenewingStore().catch(() => null)) ?? DEVICE_STORE ?? "google_play"); return;
      }
      if (data === "active_subscription") { setErr(L("Aktif bir aboneliğiniz var. Önce aboneliği iptal edin, sonra hesabınızı silebilirsiniz. İptal için info@aisaasavran.com adresine yazın.", "You have an active subscription. Cancel it first, then delete your account. To cancel, email info@aisaasavran.com.")); return; }
      if (data !== "deleted") { setErr(L("Hesap silinemedi. Lütfen info@aisaasavran.com adresine yazın.", "Could not delete the account. Please email info@aisaasavran.com.")); return; }
      const revoked = !usesApple || (!!appleCode.current && await appleRevoke(appleCode.current.code));
      await disablePush().catch(() => undefined);
      // Apple izni kaldırılamadıysa oturum, kullanıcı elle kaldırma yolunu okuyana kadar kapatılmaz (ekran değişmesin)
      if (!revoked) { setAppleManual(true); return; }
      await finishDelete();
    } finally { setBusy(false); }
  }
  async function finishDelete() {
    await sb().auth.signOut({ scope: "local" }).catch(() => undefined);
    // Hesap verisi telefondan silinir; yapay zekâ onayı (hesaptan bağımsız, cihaz ayarı) kalır
    try { const yz = localStorage.getItem("yz-onay-v1"); localStorage.clear(); if (yz) localStorage.setItem("yz-onay-v1", yz); } catch { /* yok say */ }
    leave();
  }
  const u = usage.data;
  return (
    <div className="screen">
      <Head title={L("Hesabım", "My account")} back={() => goBack(nav)} />
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontWeight: 700, fontSize: 18 }}>{session?.user.email}</span>
        {current && <span className="muted">{current.name}{u ? ` · ${L("Paket", "Plan")}: ${planTr(u.plan_id, u.plan_name)}` : ""}</span>}
        {current && (current.kind === "business" || current.kind === "agency") && <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => nav("/paket")}>{L("Paketler ve ödeme", "Plans and payment")}</button>}
      </div>
      {spaces.length > 1 && (
        <>
          <h2 className="label">{L("İşletme alanı", "Workspace")}</h2>
          <div className="list">
            {spaces.map((w) => (
              <button key={w.id} className="row" style={{ textAlign: "left" }} aria-pressed={w.id === current?.id}
                onClick={() => { if (w.id !== current?.id) { select(w.id); try { localStorage.removeItem("mobil-marka"); } catch { /* yok say */ } nav("/ana"); } }}>
                <span style={{ fontWeight: w.id === current?.id ? 700 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{w.name}</span>
                {w.id === current?.id ? <span className="badge b-rec">{L("Seçili", "Selected")}</span> : Icon.chevron}
              </button>
            ))}
          </div>
        </>
      )}
      {u && (
        <>
          <h2 className="label">{L("Bu ayki kullanım", "This month")}</h2>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {quota.data?.hybrid ? (() => { const q = quota.data!; const row = (label: string, used: number, cap: number) => (
              <>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>{label}</span><span style={{ fontWeight: 700 }}>{used.toLocaleString(L("tr-TR", "en-US"))} / {cap.toLocaleString(L("tr-TR", "en-US"))}</span></div>
                <div className="meter"><i style={{ width: `${Math.min(100, Math.round((used / Math.max(1, cap)) * 100))}%`, background: "var(--accent)" }} /></div>
              </>);
              return <>
                {row(L("Yanıt hakkı", "Answer credits"), q.manual_used, q.manual_cap)}
                <span className="muted small">{CREDIT_TEXT()}</span>
              </>; })() : <>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>{L("Yapay zekâ cevabı", "AI answers")}</span><span style={{ fontWeight: 700 }}>{u.engine_calls.toLocaleString(L("tr-TR", "en-US"))} / {u.engine_call_limit.toLocaleString(L("tr-TR", "en-US"))}</span></div>
              <div className="meter"><i style={{ width: `${Math.min(100, Math.round((u.engine_calls / Math.max(1, u.engine_call_limit)) * 100))}%`, background: "var(--accent)" }} /></div>
            </>}
            <span className="muted small">{L(`${u.brand_limit} marka · marka başına ${u.prompt_limit} soru · ${u.competitor_limit} rakip`, `${u.brand_limit} brands · ${u.prompt_limit} questions per brand · ${u.competitor_limit} competitors`)}</span>
          </div>
        </>
      )}
      <h2 className="label">{L("Bildirimler", "Notifications")}</h2>
      <div className="list">
        {push !== "unavailable" && <label className="row">{L("Ölçüm bitince telefona bildirim", "Phone notification when a measurement is done")}<input type="checkbox" role="switch" className="switch" checked={push === "on"} disabled={pushBusy} aria-busy={pushBusy} onChange={(e) => togglePush(e.target.checked)} /></label>}
        {prefs.data && <label className="row">{L("Sonucum belirgin değişince e-posta gönder", "Email me when my result changes clearly")}<input type="checkbox" role="switch" className="switch" checked={drop} onChange={(e) => setPref("drop", e.target.checked)} /></label>}
        {prefs.data && weekly !== null && <label className="row">{L("Haftalık özet e-postası", "Weekly summary email")}<input type="checkbox" role="switch" className="switch" checked={weekly} onChange={(e) => setPref("weekly", e.target.checked)} /></label>}
      </div>
      {prefs.error && <LoadError retry={prefs.reload} />}
      <h2 className="label">{L("Ayarlar", "Settings")}</h2>
      <div className="list">
        <label className="row">{L("Dil", "Language")}
          <select value={getLang()} onChange={(e) => switchLang(e.target.value as "tr" | "en")} style={{ background: "transparent", border: 0, color: "var(--muted)", fontSize: 15, minHeight: 48, WebkitAppearance: "none", appearance: "none", textAlign: "right" }}>
            <option value="tr">Türkçe</option><option value="en">English</option>
          </select>
        </label>
        <button className="row" onClick={() => { setPwOpen(!pwOpen); setPwMsg(null); }} aria-expanded={pwOpen}>{L("Şifre değiştir", "Change password")}<span className="muted">{Icon.chevron}</span></button>
        {pwOpen && (
          <form onSubmit={changePassword} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "10px 0 14px" }} noValidate>
            <label className="field">{L("Yeni şifre", "New password")}<input name="p1" type="password" autoComplete="new-password" /></label>
            <label className="field">{L("Yeni şifre (tekrar)", "New password (again)")}<input name="p2" type="password" autoComplete="new-password" /></label>
            <button className="btn btn-primary">{L("Şifreyi kaydet", "Save password")}</button>
          </form>
        )}
      </div>
      <h2 className="label">{L("Gizlilik ve yardım", "Privacy and help")}</h2>
      <div className="list">
        <button className="row" onClick={() => setAiOff(true)}>{L("Yapay zekâya gönderme onayı", "Consent to send to AI")}<span className="muted">{Icon.chevron}</span></button>
        <a className="row" href={`${SITE_ORIGIN}${L("/gizlilik", "/privacy/")}`} target="_blank" rel="noreferrer">{L("Gizlilik Bildirimi", "Privacy Notice")}<span className="muted">{Icon.chevron}</span></a>
        <a className="row" href={`${SITE_ORIGIN}${L("/kosullar", "/terms/")}`} target="_blank" rel="noreferrer">{L("Kullanım Koşulları", "Terms of Use")}<span className="muted">{Icon.chevron}</span></a>
        <a className="row" href="mailto:info@aisaasavran.com">{L("Bize yazın", "Contact us")}<span className="muted small">info@aisaasavran.com</span></a>
      </div>
      <Sheet open={aiOff} onClose={() => setAiOff(false)} title={L("Onayı geri almak", "Withdrawing consent")}>
        <p style={{ margin: 0 }}>{L("Onay verdiğiniz için işletme bilgileriniz ve sorularınız ChatGPT, Gemini, Claude ve Perplexity'ye gönderiliyor. Onayı geri alırsanız haftalık otomatik ölçüm kapanır ve yeniden onay verene kadar ölçüm yapılmaz. Hesabınız ve eski sonuçlarınız durur; aboneliğiniz varsa ayrıca iptal etmeniz gerekir.", "Because you agreed, your business details and questions are sent to ChatGPT, Gemini, Claude and Perplexity. If you withdraw, weekly automatic measurements turn off and nothing is measured until you agree again. Your account and past results stay; a subscription must be cancelled separately.")}</p>
        <Err msg={err} />
        <button className="btn btn-danger-solid" disabled={busy} onClick={() => void withdrawAi()}>{L("Onayı geri al", "Withdraw consent")}</button>
        <button className="btn btn-ghost" onClick={() => setAiOff(false)}>{L("Vazgeç", "Cancel")}</button>
      </Sheet>
      {pwMsg && <p className="ok" role="status">{pwMsg}</p>}
      <Err msg={err} />
      <button className="btn btn-ghost" onClick={signOut} disabled={outBusy}>{outBusy ? L("Çıkış yapılıyor…", "Signing out…") : L("Çıkış yap", "Sign out")}</button>
      <button className="btn btn-text" style={{ alignSelf: "center", color: "var(--muted)" }} onClick={() => setDel(true)}>{L("Hesabı sil", "Delete account")}</button>
      <Sheet open={del} onClose={appleManual ? () => void finishDelete() : closeDelete} title={appleManual ? L("Hesabınız silindi", "Your account was deleted") : L("Hesabı silmek", "Deleting your account")}>
        {appleManual ? <>
          <p style={{ margin: 0 }}>{L("Apple ile giriş iznini de kaldırmak için iPhone'da Ayarlar → adınız → Apple ile Giriş bölümünden SaaSavran'ı silin.", "To remove the Sign in with Apple permission too, open Settings → your name → Sign in with Apple on your iPhone and delete SaaSavran.")}</p>
          <button className="btn btn-primary" onClick={() => void finishDelete()}>{L("Tamam", "Done")}</button>
        </> : <>
          <p style={{ margin: 0 }}>{L("Hesabınız, tek başınıza sahip olduğunuz çalışma alanları ve bütün ölçümleri kalıcı olarak silinir. Ekipli alanda sahiplik en eski üyeye geçer. Geri alınamaz.", "Your account, the workspaces you own alone and all their measurements are permanently deleted. In a team workspace, ownership passes to the longest-standing member. This cannot be undone.")}</p>
          <Err msg={err} />
          {playBlock && <>
            <p className="note-warn" role="alert" style={{ margin: 0 }}>{L(`Yenilenen bir ${storeName(playBlock)} aboneliğiniz var. Hesabı silmek aboneliği iptal etmez; ${storeIn(playBlock)} iptal edene kadar ücret alınmaya devam eder ve abonelik yeni bir hesaba taşınamaz.`, `You have a renewing ${storeName(playBlock)} subscription. Deleting the account doesn't cancel it; you keep being charged until you cancel in ${storeName(playBlock)}, and it can't be moved to a new account.`)}</p>
            {playBlock === DEVICE_STORE
              ? <button className="btn btn-primary" onClick={() => void manage().catch(() => undefined)}>{L("Önce aboneliği iptal et", "Cancel the subscription first")}</button>
              : <p className="muted small" style={{ margin: 0 }}>{manageHint(playBlock, L)}</p>}
          </>}
          <button className="btn btn-danger-solid" disabled={busy} onClick={remove}>{playBlock ? L("Yine de hesabımı sil", "Delete my account anyway") : L("Hesabımı kalıcı olarak sil", "Permanently delete my account")}</button>
          <button className="btn btn-ghost" onClick={closeDelete}>{L("Vazgeç", "Cancel")}</button>
        </>}
      </Sheet>
    </div>
  );
}
