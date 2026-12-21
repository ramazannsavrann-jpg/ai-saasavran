// Üye olmadan dene (13 Aralık tasarım yenilemesi): 3 adım + hesap. Kişi önce işletmesini yazar, sorulacak 5 soruyu görür,
// devam edince hesap açar. Sorular telefonda hazırlanır (lib/sectors, sitedeki "Marka ekleyin" ile aynı kural);
// hesap açılana kadar sunucuya bir şey gitmez, yapay zekâ çağrılmaz. Hesap açılınca kurulum ekranı soruları kaydeder ve paketleri gösterir (0089).
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { starterQuestions } from "../../lib/sectors";
import { L } from "../../lib/i18n";
import { SITE_ORIGIN } from "../../lib/env";
import { Err, Icon, Sheet, haptic } from "../ui";
import { draftReady, getDraft, saveDraft } from "../draft";
import { AppleButton, GoogleButton } from "./Auth";
import { APPLE_AVAILABLE } from "../apple";
import { GOOGLE_AVAILABLE } from "../oauth";

function Steps({ k, back, children }: { k: number; back: () => void; children: ReactNode }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button type="button" className="iconbtn" aria-label={L("Geri", "Back")} onClick={back}>{Icon.back}</button>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <div className="stepbar" aria-hidden="true">{[1, 2, 3].map((i) => <i key={i} className={i <= k ? "on" : ""} />)}</div>
          <span className="muted tiny">{L(`Adım ${k} / 3`, `Step ${k} of 3`)}</span>
        </div>
      </div>
      {children}
    </>
  );
}

export function StartBusiness() {
  const nav = useNavigate();
  const d = getDraft();
  const [err, setErr] = useState<string | null>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim(), offering = String(f.get("offering") ?? "").trim();
    if (!name) { setErr(L("İşletmenizin adını yazın.", "Enter your business name.")); return; }
    if (!offering) { setErr(L("Ne sattığınızı yazın; soruları buna göre hazırlıyoruz.", "Tell us what you sell; we prepare the questions from it.")); return; }
    saveDraft({ name: name.slice(0, 120), offering: offering.slice(0, 120) });
    nav("/basla/2");
  }
  return (
    <form className="screen" onSubmit={submit} noValidate>
      <Steps k={1} back={() => nav("/")}>
        <h1>{L("İşletmenizi tanıyalım", "Tell us about your business")}</h1>
        <label className="field">{L("İşletmenizin adı", "Business name")}<input name="name" maxLength={120} defaultValue={d?.name} placeholder={L("Örn. Deniz Kafe", "e.g. Harbor Cafe")} autoComplete="organization" /></label>
        <label className="field">{L("Ne satıyorsunuz?", "What do you sell?")}<input name="offering" maxLength={120} defaultValue={d?.offering} placeholder={L("Örn. kahve ve kahvaltı", "e.g. coffee and breakfast")} /></label>
        <Err msg={err} />
        <div className="sp" />
        <button className="btn btn-primary btn-lg">{L("Devam et", "Continue")}</button>
      </Steps>
    </form>
  );
}

export function StartPlace() {
  const nav = useNavigate();
  const d = getDraft();
  if (!d?.name) return <Navigate to="/basla" replace />;
  const next = (city: string, website: string) => {
    const x = saveDraft({ city: city.slice(0, 60), website: website.slice(0, 200) });
    // Sorular her seferinde yeni bilgilerle hazırlanır (sitedeki ilk 5 soru kuralı)
    saveDraft({ questions: starterQuestions(null, x.city || null, x.name, 5, x.offering) });
    nav("/basla/sorular");
  };
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    next(String(f.get("city") ?? "").trim(), String(f.get("website") ?? "").trim());
  }
  return (
    <form className="screen" onSubmit={submit} noValidate>
      <Steps k={2} back={() => nav("/basla")}>
        <h1>{L("Neredesiniz?", "Where are you?")}</h1>
        <p className="muted m0">{L("Yakınınızdaki müşterilerin sorularını hazırlamamıza yardım eder. İsterseniz atlayabilirsiniz.", "It helps us write the questions nearby customers ask. You can skip this.")}</p>
        <label className="field">{L("Şehir", "City")}<input name="city" maxLength={60} defaultValue={d.city} placeholder={L("Örn. Antalya", "e.g. Austin")} autoComplete="address-level2" /></label>
        <label className="field">{L("Web siteniz", "Your website")}<input name="website" type="url" inputMode="url" defaultValue={d.website} placeholder={L("ornek.com (yoksa boş bırakın)", "example.com (leave empty if none)")} /></label>
        <div className="sp" />
        <button className="btn btn-primary btn-lg">{L("Devam et", "Continue")}</button>
        <button type="button" className="btn btn-text" style={{ alignSelf: "center" }} onClick={() => next("", "")}>{L("Atla", "Skip")}</button>
      </Steps>
    </form>
  );
}

export function StartQuestions() {
  const nav = useNavigate();
  const [d, setD] = useState(getDraft);
  const [edit, setEdit] = useState<number | null>(null);
  const [text, setText] = useState("");
  if (!d?.name || !d.questions.length) return <Navigate to="/basla" replace />;
  const save = () => {
    const t = text.trim().slice(0, 300);
    if (edit === null || t.length < 5) { setEdit(null); return; }
    setD(saveDraft({ questions: d.questions.map((q, i) => (i === edit ? { ...q, text: t } : q)) }));
    setEdit(null);
  };
  return (
    <div className="screen">
      <Steps k={3} back={() => nav("/basla/2")}>
        <h1>{L("Müşterileriniz bunları soruyor olabilir", "Your customers may be asking these")}</h1>
        <p className="muted m0">{L("Yapay zekâya bu soruları sorup sizi önerip önermediğine bakacağız. Değiştirmek için soruya dokunun.", "We'll ask the AI these questions and check whether it recommends you. Tap a question to change it.")}</p>
        <ul className="qlist">
          {d.questions.map((q, i) => (
            <li key={i}>
              <button type="button" className="qbtn" onClick={() => { setText(q.text); setEdit(i); }} aria-label={L(`Soruyu değiştir: ${q.text}`, `Change question: ${q.text}`)}>
                {Icon.chat}<span>{q.text}</span>{Icon.pencil}
              </button>
            </li>
          ))}
        </ul>
        <div className="sp" />
        <button className="btn btn-primary btn-lg" onClick={() => { haptic.tap(); nav("/basla/hesap"); }}>{L("Devam et", "Continue")}</button>
        <p className="muted small m0 center-t">{L("Ölçüm aylık paketlerle yapılır. Siz paket seçmeden ödeme alınmaz.", "Measuring needs a monthly plan. You aren't charged until you choose one.")}</p>
      </Steps>
      <Sheet open={edit !== null} onClose={() => setEdit(null)} title={L("Soruyu değiştirin", "Change the question")}>
        <label className="field">{L("Müşterinizin yapay zekâya soracağı soru", "The question your customer would ask an AI")}<textarea rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button className="btn btn-primary" onClick={save}>{L("Kaydet", "Save")}</button>
      </Sheet>
    </div>
  );
}

export function StartAccount() {
  const nav = useNavigate();
  const d = getDraft();
  if (!draftReady(d)) return <Navigate to="/basla" replace />;
  return (
    <div className="screen" style={{ textAlign: "center" }}>
      <div style={{ display: "flex" }}><button type="button" className="iconbtn" aria-label={L("Geri", "Back")} onClick={() => nav("/basla/sorular")}>{Icon.back}</button></div>
      <span className="wait-ic" aria-hidden="true">{Icon.lock}</span>
      <h1>{L("Hesabınızı açalım", "Let's create your account")}</h1>
      <p className="muted m0">{L(`${d.name} için yazdıklarınız ve ${d.questions.length} soru kaybolmaz.`, `What you entered for ${d.name} and the ${d.questions.length} questions are kept.`)}</p>
      <div className="sp" />
      <AppleButton />
      <GoogleButton />
      <Link className={`btn ${GOOGLE_AVAILABLE ? "btn-ghost" : "btn-primary btn-lg"}`} to="/kayit">{Icon.mail}{L("E-posta ile devam et", "Continue with email")}</Link>
      {GOOGLE_AVAILABLE && <p className="muted small m0">{APPLE_AVAILABLE ? L("Apple ya da Google ile devam ederek ", "By continuing with Apple or Google you accept the ") : L("Google ile devam ederek ", "By continuing with Google you accept the ")}<a href={`${SITE_ORIGIN}${L("/kosullar", "/terms/")}`} target="_blank" rel="noreferrer">{L("Kullanım Koşulları", "Terms")}</a>{L("'nı ve ", " and the ")}<a href={`${SITE_ORIGIN}${L("/gizlilik", "/privacy/")}`} target="_blank" rel="noreferrer">{L("Gizlilik Bildirimi", "Privacy Notice")}</a>{L("'ni kabul etmiş olursunuz.", ".")}</p>}
      <p className="muted small m0">{L("Hesap açmak için ödeme gerekmez. Ölçüm için sonra paket seçersiniz.", "You don't pay to create an account. You choose a plan later, to measure.")}</p>
      <Link to="/giris" style={{ fontWeight: 600, minHeight: 48, display: "grid", placeItems: "center" }}>{L("Hesabım var, giriş yap", "I have an account, sign in")}</Link>
    </div>
  );
}
