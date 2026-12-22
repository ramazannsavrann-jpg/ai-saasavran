import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp, useLoad } from "../lib/app";
import { api, type AdminWorkspace } from "../lib/data";
import { runtimeConfig, sb, friendlyError } from "../lib/supabase";
import { Button, Empty, ErrorBox, Field, Loading, Select } from "../components/ui";
import { L, isEn } from "../lib/i18n";
import { LangSwitch } from "../components/Shell";
import { BillingPanel } from "../components/Billing";
import { EmailPrefs } from "../components/EmailPrefs";
import { TeamPanel } from "../components/Team";
import { ApiPanel } from "../components/ApiPanel";

type Level = "works" | "partial" | "missing";
const STATUS: { area: string; items: [Level, string, string][] }[] = [
  {
    area: L("Hesap ve güvenlik", "Account and security"),
    items: [
      ["works", L("Kayıt, giriş, Google ile giriş", "Sign-up, sign-in, Google sign-in"), L("Supabase Auth ile; her sürümde otomatik test ediliyor.", "Via Supabase Auth; tested automatically on every release.")],
      ["works", L("Şifre sıfırlama ve e-posta doğrulama", "Password reset and email confirmation"), L("Kendi alan adımızdan (report@aisaasavran.com) gönderilir.", "Sent from our own domain (report@aisaasavran.com).")],
      ["works", L("Müşteri verisi izolasyonu", "Customer data isolation"), L("Veritabanı satır güvenliğiyle; her sürümde otomatik test ediliyor.", "Enforced by database row-level security; tested on every release.")],
      ["works", L("Paket limitleri ve aylık kota", "Plan limits and monthly quota"), L("Limit aşılınca ölçüm durur.", "Measurements stop when a limit is reached.")],
      ["works", L("Ekip üyesi davet etme", "Team invitations"), L("Platin'de 3, Elmas'ta 15 kişi; roller (sahip, editör, izleyici).", "3 seats on Platinum, 15 on Diamond; roles (owner, editor, viewer).")],
      ["works", L("API ve MCP erişimi", "API and MCP access"), L("Platin ve Elmas'ta; raporları kendi sisteminize veya yapay zekâ ajanınıza bağlama.", "On Platinum and Diamond; connect reports to your own system or AI agent.")],
      ["works", L("Günlük otomatik test ve haftalık yedek", "Daily automated test and weekly backup"), L("Her sabah canlı sitede müşteri akışı denenir; veritabanı her hafta gizli depoya yedeklenir.", "Every morning the customer flow is tested on the live site; the database is backed up weekly to a private repository.")],
      ["works", L("Ödeme ve paket yükseltme", "Payments and upgrades"), L("Paddle üzerinden aylık abonelik; ödeme sonrası paket otomatik açılır, iptal Paddle sayfasından.", "Monthly subscriptions via Paddle; the plan opens automatically after payment, cancel from the Paddle page.")],
        ["works", L("Haftalık e-posta özeti", "Weekly email summary"), L("Pazartesi sabahı, o hafta ölçüm yapıldıysa; hesap sayfasından kapatılabilir.", "Monday mornings when there were measurements; can be turned off from the account page.")],
    ],
  },
  {
    area: L("Ölçüm", "Measurement"),
    items: [
      ["works", L("Gemini aramasız ölçüm (model bilgisi)", "Gemini without search (model knowledge)"), L("Eski ölçümlerde ve iç testlerde; ayrı veri türü olarak gösterilir. Yeni müşteri ölçümleri canlı web aramasıyla yapılır.", "In older measurements and internal tests; shown as its own data type. New customer measurements use live web search.")],
      ["works", L("ChatGPT, Gemini, Claude ve Perplexity ile canlı web aramalı ölçüm", "ChatGPT, Gemini, Claude and Perplexity live web-search measurement"), L("Ücretli paketlerde (Bronz, Gümüş, Altın, Platin, Elmas), paket başına aylık harcama tavanıyla.", "On paid plans (Bronze, Silver, Gold, Platinum, Diamond), with a monthly spending cap per plan.")],
      ["works", L("Ajans paneli: müşteriye göre gruplama", "Agency panel: grouping by client"), L("Ajans alanında markalara müşteri adı verilir; liste ve genel bakış müşteriye göre süzülür, CSV'ye müşteri sütunu eklenir. Müşteri erişimi: salt okunur rapor bağlantısı.", "In agency workspaces brands get a client name; the list and overview filter by client and the CSV gets a client column. Client access: read-only report link.")],
      ["works", L("Güven puanı", "Confidence score"), L("Her raporda 0–100: örneklem büyüklüğü ve tekrar sorulan sorularda sonucun aynı kalma oranı; puanı düşüren nedenler yazılır.", "In every report, 0–100: sample size and how often the result stays the same when a question is asked again; reasons that lower it are listed.")],
      ["works", L("Ülke karşılaştırması ve ölçüm sıklığı", "Country comparison and measurement frequency"), L("Aynı sorular farklı ülkelerde; marka başına ölçüm aralığı ayarlanabilir.", "The same questions across countries; measurement interval per brand.")],
            ["works", L("Otomatik ölçüm işleme ve haftalık ölçüm", "Automatic processing and weekly runs"), L("Ölçümler saatlik işlenir; paketlerde her marka haftada bir otomatik ölçülür.", "Measurements are processed hourly; on plans each brand is measured weekly.")],
      ["partial", L("Önerilme tespiti", "Recommendation detection"), L("Kural tabanlı; ürün adları ve yazılışlar marka ile eşleştirilir.", "Rule-based; product names and spellings are matched to brands.")],
    ],
  },
  {
    area: L("Rapor", "Reports"),
    items: [
      ["works", L("Anılma, önerilme, rakip payı, güven aralığı", "Mentions, recommendations, share, confidence range"), L("Her oran örneklem sayısıyla ve aralığıyla gösterilir.", "Every rate is shown with its sample size and range.")],
      ["works", L("Geçmiş ölçüm grafiği ve soru bazında sonuç", "History chart and per-question results"), L("Hangi soruda önerildiğiniz, hangi rakibin öne çıktığı.", "Which questions recommend you and which competitor leads.")],
      ["works", L("Kaynak analizi, kaynak egemenliği ve kayıp nedeni kanıtları", "Source analysis, source dominance and loss evidence"), L("Yalnız canlı aramalı ölçümde (ChatGPT, Claude, Perplexity). Kanıt gösterir; kesin neden iddia etmez.", "Only with live-search measurements (ChatGPT, Claude, Perplexity). Shows evidence; does not claim a proven cause.")],
      ["works", L("Motor karşılaştırması, öneri payı ve kendi site payı", "Engine comparison, share of recommendations and owned-source share"), L("Motorlar arası tutarsızlık uyarısı; küçük örneklemde \"doğrulayın\" der.", "Flags inconsistencies between engines; says \"confirm\" on small samples.")],
      ["works", L("İyileştirme rehberi ve görünürlük tahmini", "Improvement guide and visibility forecast"), L("Kanıt, ne yapılmalı, başarı ölçütü; tahmin gerçek ölçümden ayrı ve etiketli.", "Evidence, what to do, success check; the forecast is separate and labeled.")],
      ["works", L("Ürünler: önerilme, rakip ürün, Google Shopping sırası", "Products: recommendations, rival products, Google Shopping rank"), L("Shopping'de kılavuz, kılıf ve aksesuar ilanları ayıklanır.", "Manuals, cases and accessory listings are filtered out on Shopping.")],
      ["works", L("Paylaşılabilir rapor bağlantısı", "Shareable report link"), L("1–90 gün geçerli, istediğiniz an iptal edilebilir.", "Valid 1–90 days, can be revoked any time.")],
      ["works", L("Web sitesi kontrolü ve öneriler", "Website check and recommendations"), L("Kural tabanlı; yapay zekâ ile üretilmez.", "Rule-based; not AI-generated.")],
      ["partial", L("Ürün doğruluğu (deneme)", "Product accuracy (pilot)"), L("Ücretli paketlerde: ChatGPT'nin ürününüz hakkında söylediklerini girdiğiniz doğru bilgilerle karşılaştırır. Karşılaştırma bir yapay zekâ adımıdır ve yanılabilir.", "On paid plans: compares what ChatGPT says about your product with the facts you enter. The comparison is an AI step and can be wrong.")],
      ["partial", L("PDF rapor", "PDF reports"), L("Rapor, tarayıcının yazdır penceresinden PDF olarak kaydedilir; ayrı bir PDF dosyası üretilmez.", "Reports can be saved as PDF from the browser's print dialog; no separate PDF file is generated.")],
    ],
  },
];
const LEVEL_TEXT: Record<Level, string> = { works: L("Çalışıyor", "Works"), partial: L("Kısmen", "Partly"), missing: L("Yok", "Not yet") };

export function ProductStatus() {
  const env = runtimeConfig()?.environment;
  const { session } = useApp();
  return (
    <div className="stack">
      <header className="page-head">
        <h1>{L("Ürünün şu anki durumu", "Product status")}</h1>
        <p className="lead">{L("Erken erişim aşamasındayız. Hesap açıp sorularınızı hazırlamak için ödeme gerekmez; ölçüm için paket gerekir.", "We are in early access. You can create an account and prepare your questions without paying; measuring needs a plan.")} {L("Ücretli paketler satışta: ChatGPT, Gemini, Claude ve Perplexity canlı web aramasıyla ölçülür (Bronz'da 2, Gümüş'te 3 yapay zekâ seçersiniz). Aşağıda neyin çalıştığı, neyin kısmen çalıştığı tek tek yazıyor.", "Paid plans are on sale and measure ChatGPT, Gemini, Claude and Perplexity with live web search (you pick 2 on Bronze, 3 on Silver). The list below shows what works and what only partly works.")}</p>
        {env && env !== "production" && <p className="muted">{L("Ortam:", "Environment:")} {env === "test" ? L("test (yerel)", "test (local)") : env}</p>}
      </header>
      {STATUS.map((g) => (
        <section className="panel" key={g.area}>
          <h2>{g.area}</h2>
          <ul className="status-list">
            {g.items.map(([lvl, name, note]) => (
              <li key={name} className={`st-${lvl}`}>
                <span className="st-badge">{LEVEL_TEXT[lvl]}</span>
                <span><strong>{name}</strong><span className="muted">{note}</span></span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!session && <p><Link to="/giris">{L("Giriş sayfasına dön", "Back to sign in")}</Link></p>}
    </div>
  );
}

export function Account() {
  const { session, current } = useApp();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(() => { try { return sessionStorage.getItem("recovery") === "1" || /type=recovery/.test(location.hash); } catch { return false; } });
  useEffect(() => {
    if (recovery) document.getElementById("yeni-sifre")?.scrollIntoView({ block: "center" });
    const t = setInterval(() => { try { if (sessionStorage.getItem("recovery") === "1") setRecovery(true); } catch { /* yok say */ } }, 500);
    return () => clearInterval(t);
  }, [recovery]);
  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = String(new FormData(form).get("password"));
    if (password.length < 8) { setErr(L("Şifre en az 8 karakter olmalı.", "Password must be at least 8 characters.")); return; }
    setBusy(true); setErr(null); setMsg(null);
    const { error } = await sb().auth.updateUser({ password });
    setBusy(false);
    if (error) setErr(friendlyError(error)); else {
      setMsg(L("Şifreniz güncellendi. Bundan sonra yeni şifrenizle giriş yapabilirsiniz.", "Password updated. Use your new password from now on."));
      form.reset(); setRecovery(false); try { sessionStorage.removeItem("recovery"); } catch { /* yok say */ }
    }
  }
  return (
    <div className="stack narrow">
      <header className="page-head"><h1>{L("Hesap", "Account")}</h1><p className="muted">{session?.user.email}</p></header>
      {/* Çalışma alanı olmayan kullanıcıda bu paneller açılmaz (önceden sayfa çöküyordu) */}
      {current && <><BillingPanel /><TeamPanel /><ApiPanel /></>}
      <EmailPrefs />
      {recovery && <p className="caution" role="alert">{L("Şifre sıfırlama bağlantısıyla giriş yaptınız. Lütfen aşağıdan yeni şifrenizi belirleyin.", "You signed in with a password reset link. Please set your new password below.")}</p>}
      <form className="panel stack" onSubmit={changePassword} noValidate id="yeni-sifre">
        <h2>{recovery ? L("Yeni şifrenizi belirleyin", "Set your new password") : L("Şifre değiştir", "Change password")}</h2>
        <Field label={L("Yeni şifre", "New password")} name="password" type="password" autoComplete="new-password" minLength={8} hint={L("En az 8 karakter", "At least 8 characters")} />
        <ErrorBox message={err} />
        {msg && <p className="success-box">{msg}</p>}
        <Button type="submit" busy={busy}>{L("Şifreyi güncelle", "Update password")}</Button>
      </form>
      <section className="panel">
        <h2>{L("Dil", "Language")}</h2>
        <p className="muted">{L("Arayüz dili: Türkçe.", "Interface language: English.")} <LangSwitch /></p>
      </section>
      <DeleteAccount />
      <Button variant="quiet" onClick={async () => { await sb().auth.signOut(); nav("/giris"); }}>{L("Çıkış yap", "Sign out")}</Button>
    </div>
  );
}

function DeleteAccount() {
  const nav = useNavigate();
  const word = L("SİL", "DELETE");
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [storeAck, setStoreAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { if (location.hash === "#hesap-sil") { setOpen(true); document.getElementById("hesap-sil")?.scrollIntoView({ block: "center" }); } }, []);
  async function remove() {
    setBusy(true); setErr(null);
    const { data, error } = await sb().rpc("delete_my_account", { p_store_ack: storeAck });
    if (error) { setBusy(false); setErr(friendlyError(error)); return; }
    if (data === "active_subscription") {
      setBusy(false);
      setErr(L("Aktif bir aboneliğiniz var. Önce yukarıdaki Ödeme bölümünden aboneliği iptal edin, sonra hesabınızı silebilirsiniz.", "You have an active subscription. Cancel it first in the Billing section above, then you can delete your account."));
      return;
    }
    if (data === "active_store_subscription") {
      setBusy(false); setStoreAck(true);
      setErr(L("Telefon mağazasından (App Store ya da Google Play) aldığınız abonelik yenileniyor. Hesabı silmek aboneliği iptal etmez; mağazada iptal edene kadar ücret alınmaya devam eder. Yine de silmek için düğmeye tekrar basın.", "Your subscription from the phone's store (App Store or Google Play) is renewing. Deleting the account doesn't cancel it; you keep being charged until you cancel in the store. To delete anyway, press the button again."));
      return;
    }
    if (data !== "deleted") { setBusy(false); setErr(L("Hesap silinemedi. Lütfen info@aisaasavran.com adresine yazın.", "The account could not be deleted. Please email info@aisaasavran.com.")); return; }
    await sb().auth.signOut().catch(() => undefined);
    try { sessionStorage.setItem("deleted", "1"); } catch { /* yok say */ }
    nav("/giris");
  }
  return (
    <section className="panel stack" id="hesap-sil">
      <h2>{L("Verileriniz ve hesabı silme", "Your data and account deletion")}</h2>
      <p className="muted">{L("Hesabınızı silerseniz giriş bilgileriniz, tek başınıza sahip olduğunuz çalışma alanları ve içindeki markalar, sorular, ölçümler ve raporlar kalıcı olarak silinir. Ekip üyeleri olan bir alanda sahiplik en eski ekip üyesine geçer. Bu işlem geri alınamaz.", "Deleting your account permanently removes your sign-in, the workspaces you own alone and their brands, questions, measurements and reports. In a workspace with team members, ownership passes to the longest-standing member. This cannot be undone.")} <Link to="/gizlilik">{L("Gizlilik politikası", "Privacy policy")}</Link> · <Link to="/kosullar">{L("Kullanım koşulları", "Terms of use")}</Link></p>
      {!open ? (
        <Button variant="danger" onClick={() => setOpen(true)}>{L("Hesabımı sil", "Delete my account")}</Button>
      ) : (
        <div className="stack">
          <Field label={L(`Onaylamak için ${word} yazın`, `Type ${word} to confirm`)} name="confirm-delete" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          <ErrorBox message={err} />
          <Button variant="danger" busy={busy} disabled={typed.trim().toLocaleUpperCase(isEn() ? "en" : "tr") !== word} onClick={remove}>{L("Hesabımı kalıcı olarak sil", "Permanently delete my account")}</Button>
          <Button variant="quiet" onClick={() => { setOpen(false); setTyped(""); setErr(null); setStoreAck(false); }}>{L("Vazgeç", "Cancel")}</Button>
        </div>
      )}
    </section>
  );
}

export function DemoLab() {
  const { isAdmin, workspaces, select } = useApp();
  const nav = useNavigate();
  if (!isAdmin) return <Empty title={L("Bu sayfa yalnızca platform yöneticilerine açıktır", "This page is for platform admins only")} />;
  const demos = workspaces.filter((w) => w.kind === "demo_lab");
  return (
    <div className="stack">
      <header className="page-head">
        <h1>Demo Lab</h1>
        <p><Link className="btn btn-quiet btn-small" to="/yonetim">{L("Müşteriler ve ücretsiz paket verme", "Customers and free plans")}</Link></p>
        <p className="lead">{L("Satış demosu ve test için hayali markalar. Buradaki ölçümler hiçbir yapay zekâ platformuna gitmez; tamamen simülasyondur ve gerçek müşteri çalışma alanlarına yazılamaz.", "Fictional brands for demos and testing. Nothing here contacts any AI platform; it is fully simulated and cannot write to real customer workspaces.")}</p>
      </header>
      {demos.length === 0 ? <Empty title={L("Henüz demo çalışma alanı yok", "No demo workspace yet")}><p>{L("Demo verisi sunucu tarafında otomatik yüklenir.", "Demo data is loaded automatically on the server.")}</p></Empty> : (
        <ul className="rows panel">
          {demos.map((d) => (
            <li key={d.id}><strong>{d.name}</strong><Button variant="quiet" className="btn-small" onClick={() => { select(d.id); nav("/panel"); }}>{L("Aç", "Open")}</Button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

const PLAN_NAMES: Record<string, string> = { free: "Free", bronz: "Bronz", starter: "Gümüş", altin: "Altın", pro: "Platin", agency: "Elmas" };

/** Yönetici: müşteri çalışma alanları ve ücretsiz paket verme. */
export function AdminCustomers() {
  const { isAdmin, reload } = useApp();
  const list = useLoad(() => (isAdmin ? api.adminWorkspaces() : Promise.resolve([])), [isAdmin]);
  const [q, setQ] = useState("");
  if (!isAdmin) return <Empty title={L("Bu sayfa yalnızca platform yöneticilerine açıktır", "This page is for platform admins only")} />;
  const rows = (list.data ?? []).filter((w) => !q || `${w.name} ${w.owner_email ?? ""}`.toLocaleLowerCase("tr-TR").includes(q.toLocaleLowerCase("tr-TR")));
  return (
    <div className="stack">
      <header className="page-head">
        <h1>{L("Müşteriler", "Customers")}</h1>
        <p className="lead">{L("Müşterilere ödeme almadan paket verebilirsiniz. Ödeme alınmaz; API maliyeti size yazılır. Paket kotaları ve aylık harcama tavanları aynen geçerlidir. Ücretli (Paddle) aboneliği olan alanlar abonelikten yönetilir.", "You can give customers a plan without payment. API costs are on you; plan quotas and monthly spend caps still apply. Workspaces with a paid (Paddle) subscription are managed by the subscription.")}</p>
      </header>
      <label className="field"><span>{L("Ara (ad veya e-posta)", "Search (name or email)")}</span><input value={q} onChange={(e) => setQ(e.target.value)} /></label>
      {list.loading ? <Loading /> : list.error ? <ErrorBox message={list.error} /> : rows.length === 0 ? <Empty title={L("Müşteri yok", "No customers")} /> : (
        <ul className="rows panel">{rows.map((w) => <AdminRow key={w.id} w={w} onChange={() => { list.reload(); reload(); }} />)}</ul>
      )}
      <AdminFreeChecks />
    </div>
  );
}

const KIND_LABEL: Record<string, [string, string]> = {
  browser: ["Tarayıcı (büyük ihtimalle insan)", "Browser (likely human)"], bot: ["Bot", "Bot"],
  script: ["Otomatik araç / kod", "Script / tool"], test: ["Bizim testimiz", "Our own test"], unknown: ["Bilinmiyor (eski kayıt)", "Unknown (older record)"],
};
/** Yönetici: kayıtsız ücretsiz kontrolü kimler kullanıyor (son 60 gün). IP gösterilmez. */
function AdminFreeChecks() {
  const list = useLoad(() => api.adminFreeChecks(), []);
  const rows = list.data ?? [];
  const kl = (k: string | null) => { const x = KIND_LABEL[k ?? "unknown"]; return isEn() ? x[1] : x[0]; };
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.visitor_kind ?? "unknown", (counts.get(r.visitor_kind ?? "unknown") ?? 0) + 1);
  return (
    <section className="panel" id="ucretsiz-kontroller">
      <h2>{L("Ücretsiz kontrol kullanımı (son 60 gün)", "Free check usage (last 60 days)")}</h2>
      <p className="muted">{L("Kayıtsız ücretsiz kontrolü kim kullanıyor. Tür, tarayıcının kendini tanıtma bilgisinden tahmin edilir; taklit edilebilir. IP adresi gösterilmez.", "Who uses the sign-up-free check. The type is guessed from the browser's user agent and can be faked. IP addresses are not shown.")}</p>
      {list.loading ? <Loading /> : list.error ? <ErrorBox message={list.error} /> : rows.length === 0 ? <p>{L("Henüz kullanım yok.", "No usage yet.")}</p> : (
        <>
          <ul className="plain">{[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => <li key={k}>{kl(k)}: <strong>{n}</strong></li>)}</ul>
          <ul className="rows">
            {rows.map((r, i) => (
              <li key={i}>
                <p><strong>{r.brand}</strong> <span className="muted">· {r.category}{r.city ? ` · ${r.city}` : ""} · {r.lang.toUpperCase()}</span></p>
                <p className="muted">{new Date(r.created_at).toLocaleString(isEn() ? "en-GB" : "tr-TR", { dateStyle: "short", timeStyle: "short" })} · {kl(r.visitor_kind)}{r.country ? ` · ${r.country}` : ""}{r.repeat_visitor ? L(" · tekrar gelen", " · returning") : ""}{r.total !== null ? ` · ${L("sonuç", "result")}: ${r.mentioned ?? 0}/${r.total} ${L("anıldı", "mentioned")}` : ` · ${L("sonuç yok", "no result")}`}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function AdminRow({ w, onChange }: { w: AdminWorkspace; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const plan = String(f.get("plan"));
    const until = String(f.get("until") || "") || null;
    setBusy(true); setErr(null); setMsg(null);
    try { await api.adminSetPlan(w.id, plan, plan === "free" ? null : until); setMsg(L("Kaydedildi.", "Saved.")); onChange(); }
    catch (x) { setErr(friendlyError(x)); } finally { setBusy(false); }
  }
  return (
    <li className="stack">
      <span><strong>{w.name}</strong> <span className="q-meta">{w.owner_email ?? "?"} · {w.kind === "agency" ? L("Ajans", "Agency") : L("İşletme", "Business")} · {isEn() ? `${w.brands} brand(s)` : `${w.brands} marka`}</span></span>
      <span className="muted">{L("Paket", "Plan")}: <strong>{PLAN_NAMES[w.plan] ?? w.plan}</strong>
        {w.comped ? (w.comped_until ? (isEn() ? ` (free, until ${w.comped_until})` : ` (ücretsiz verildi, ${w.comped_until} tarihine kadar)`) : L(" (ücretsiz verildi, süresiz)", " (free, no end date)")) : ""}
        {w.has_paddle ? L(" · Paddle aboneliği", " · Paddle subscription") : ""}{w.status === "paused" ? L(" · durduruldu", " · paused") : ""}</span>
      {!w.has_paddle || !["active", "trialing", "past_due"].includes(w.subscription_status ?? "") ? (
        <form className="stack" onSubmit={save} noValidate aria-label={isEn() ? `Plan for ${w.name}` : `${w.name} paketi`}>
          <Select label={L("Yeni paket", "New plan")} name="plan" defaultValue={w.plan}>
            {Object.entries(PLAN_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
          <Field label={L("Bitiş tarihi (isteğe bağlı)", "End date (optional)")} name="until" type="date" defaultValue={w.comped_until ?? ""} hint={L("Boşsa süresiz. Tarih geçince paket kendiliğinden Free'ye döner.", "Empty means no end date. After the date the plan returns to Free automatically.")} />
          <ErrorBox message={err} />
          {msg && <p className="success-box" role="status">{msg}</p>}
          <Button type="submit" variant="quiet" busy={busy}>{L("Paketi uygula", "Apply plan")}</Button>
        </form>
      ) : <p className="src-sup muted">{L("Bu alanın paketi Paddle aboneliğiyle yönetiliyor.", "This plan is managed by its Paddle subscription.")}</p>}
    </li>
  );
}

/** Davet bağlantısı: giriş yapmış kullanıcı daveti kabul eder. */
export function AcceptInvite() {
  const { token = "" } = useParams();
  const { reload, select, session } = useApp();
  const nav = useNavigate();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function accept() {
    setBusy(true); setErr(null);
    try { const ws = await api.acceptInvite(token); await reload(); select(ws); nav("/panel", { replace: true }); }
    catch (x) { setErr(friendlyError(x)); setBusy(false); }
  }
  return (
    <div className="stack narrow">
      <header className="page-head"><h1>{L("Ekip daveti", "Team invitation")}</h1>
        <p className="muted">{isEn() ? `Signed in as ${session?.user.email}. The invitation must have been sent to this address.` : `${session?.user.email} olarak giriş yaptınız. Davet bu adrese gönderilmiş olmalı.`}</p></header>
      <ErrorBox message={err} />
      <Button onClick={accept} busy={busy}>{L("Daveti kabul et ve katıl", "Accept and join")}</Button>
    </div>
  );
}
