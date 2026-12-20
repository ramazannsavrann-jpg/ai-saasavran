import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../lib/app";
import { api } from "../lib/data";
import { Button, ErrorBox } from "./ui";
import { L, isEn } from "../lib/i18n";
import { sb } from "../lib/supabase";
import { STORE_SUB_COLUMNS, storeName, summarizeStoreSubs, type StoreSubRow, type StoreSubState } from "../lib/store-subs";
import { PLAN_INFO, billingSummary, openCheckout, openPortal, paymentsEnabled, planName, purchasablePlans, PLAN_DATIVE, RECOMMENDED_PLAN, type BillingSummary, type PaidPlan } from "../lib/billing";

const FEATURES: Record<PaidPlan, () => string> = {
  starter: () => L("1 marka, 25 soru, 5 rakip. ChatGPT, Gemini, Claude ve Perplexity canlı web aramasıyla. Ayda 760 sorgu: %30 haftalık otomatik ölçüm, %70 istediğiniz zaman soru hakkı.", "1 brand, 25 questions, 5 competitors. ChatGPT, Gemini, Claude and Perplexity with live web search. 760 queries a month: 30% weekly automatic, 70% question credits any time."),
  altin: () => L("3 marka, her biri 30 soru, marka başına 6 rakip. ChatGPT, Gemini, Claude ve Perplexity canlı web aramasıyla. Ayda 2.520 sorgu: %30 haftalık otomatik, %70 soru hakkı. Önerilen paket.", "3 brands, 30 questions each, 6 competitors per brand. ChatGPT, Gemini, Claude and Perplexity with live web search. 2,520 queries a month: 30% weekly automatic, 70% question credits. Recommended plan."),
  pro: () => L("5 marka, her biri 30 soru, marka başına 8 rakip.", "5 brands, 30 questions each, 8 competitors per brand."),
  agency: () => L("15 marka, her biri 30 soru, marka başına 10 rakip. Ajanslar için.", "15 brands, 30 questions each, 10 competitors per brand. For agencies."),
};
const ACTIVE = ["active", "trialing", "past_due"];
// Mağazadaki abonelik sayfaları (sitede Paddle dışı aboneliği yönetmek için)
const STORE_SUBS_URL = { google_play: "https://play.google.com/store/account/subscriptions?package=com.aisaasavran.app", app_store: "https://apps.apple.com/account/subscriptions" } as const;

/** Alanın mağaza aboneliği durumu; okunamazsa boş sayılır (veritabanı yine çakışmayı yakalar ve kaydeder). */
async function loadStoreState(workspace: string): Promise<StoreSubState> {
  const { data } = await sb().from("store_subscriptions").select(STORE_SUB_COLUMNS).eq("workspace_id", workspace);
  return summarizeStoreSubs((data ?? []) as StoreSubRow[]);
}

/** Hesap sayfası: paket ve ödeme. Ücretli pakete geçiş Paddle penceresiyle; abonelik yönetimi Paddle portalında. */
export function BillingPanel() {
  const { current, session, reload } = useApp();
  const [params, setParams] = useSearchParams();
  const [sum, setSum] = useState<BillingSummary | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(params.get("paid") ? L("Ödemeniz alındı. Paketiniz birkaç saniye içinde güncellenir.", "Payment received. Your plan updates within a few seconds.") : null);
  const autoOpened = useRef(false);

  const [source, setSource] = useState<string>("paddle");
  // Mağazada (Google Play / App Store) yenilenecek ya da ödemesi askıda abonelik varken sitede satış kapalı: aynı ay için ikinci ücret olmasın
  const [storeSt, setStoreSt] = useState<StoreSubState | null>(null);
  const refresh = async () => {
    if (!current) return;
    setSum(await billingSummary(current.id));
    setSource((await api.billingState(current.id).catch(() => null))?.billing_source ?? "paddle");
    setStoreSt(await loadStoreState(current.id).catch(() => summarizeStoreSubs([])));
  };
  useEffect(() => { refresh(); }, [current?.id]);

  // Ödeme sonrası: bildirim gelene kadar kısa aralıklarla yenile
  useEffect(() => {
    if (!params.get("paid") || !current) return;
    let n = 0;
    const t = setInterval(async () => {
      n++;
      const s = await billingSummary(current.id);
      setSum(s);
      if ((s && ACTIVE.includes(s.subscription_status ?? "")) || n >= 15) { clearInterval(t); reload(); if (s && ACTIVE.includes(s.subscription_status ?? "")) setNotice(L(`${planName(s.plan)} paketiniz açıldı.`, `Your ${planName(s.plan)} plan is active.`)); }
    }, 2000);
    return () => clearInterval(t);
  }, [current?.id]);

  const customerWs = current && (current.kind === "business" || current.kind === "agency");
  const subscribed = !!sum && ACTIVE.includes(sum.subscription_status ?? "");
  const storeLocked = !!storeSt && (storeSt.renewing || !!storeSt.hold);
  const onStore = source === "google_play" || source === "app_store" ? source : null;

  async function upgrade(plan: PaidPlan) {
    if (!current) return;
    setBusy(plan); setErr(null);
    try {
      await openCheckout(plan, current.id, session?.user.email, (name) => {
        if (name === "checkout.completed") setNotice(L("Ödemeniz alındı. Paketiniz birkaç saniye içinde güncellenir.", "Payment received. Your plan updates within a few seconds."));
      }, session?.user.id);
    } catch { setErr(L("Ödeme penceresi açılamadı. Sayfayı yenileyip tekrar deneyin.", "Couldn't open the checkout. Refresh the page and try again.")); }
    setBusy(null);
  }
  async function manage() {
    if (!current) return;
    setBusy("portal"); setErr(null);
    try { await openPortal(current.id); }
    catch { setErr(L("Abonelik sayfası açılamadı. Birazdan tekrar deneyin ya da info@aisaasavran.com adresine yazın.", "Couldn't open the subscription page. Try again shortly or email info@aisaasavran.com.")); setBusy(null); }
  }

  // Fiyat sayfasından gelen ?plan=… ile pencereyi bir kez otomatik aç
  useEffect(() => {
    const p = params.get("plan") as PaidPlan | null;
    if (!p || !(p in PLAN_INFO) || autoOpened.current || !current || !customerWs || !sum || !storeSt || storeLocked || subscribed || !paymentsEnabled()) return;
    autoOpened.current = true;
    params.delete("plan"); setParams(params, { replace: true });
    upgrade(p);
  }, [current?.id, sum, storeSt]);

  // Paket bağlantısıyla (#paket) gelindiyse bölüme kaydır
  useEffect(() => { if (location.hash === "#paket") setTimeout(() => document.getElementById("paket")?.scrollIntoView({ behavior: "smooth" }), 300); }, []);

  if (!current) return null;
  if (!customerWs) {
    // İç test / demo alanı: paketleri göster, satın alma işletme alanında
    return (
      <section className="panel stack" id="paket">
        <h2>{L("Paketler", "Plans")}</h2>
        <div className="plan-pick">
          {(Object.keys(PLAN_INFO) as PaidPlan[]).map((p) => (
            <div key={p} className={`plan-opt${p === RECOMMENDED_PLAN ? " plan-opt-main" : ""}`}>
              <h3>{PLAN_INFO[p].name} <span className="muted">${PLAN_INFO[p].price}{L("/ay", "/month")}</span></h3>
              <p className="muted">{FEATURES[p]()}</p>
            </div>
          ))}
          <p className="small muted">{L("Bu alan bir test alanı. Paket almak için üstten bir işletme çalışma alanı seçin ya da yeni bir tane oluşturun.", "This is a test workspace. To buy a plan, pick a business workspace at the top or create a new one.")}</p>
        </div>
      </section>
    );
  }
  const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString(isEn() ? "en-US" : "tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "");

  return (
    <section className="panel stack" id="paket">
      <h2>{L("Paket ve ödeme", "Plan and billing")}</h2>
      <p className="muted">{L("Çalışma alanı", "Workspace")}: <strong>{current.name}</strong>. {L("Şu anki paket", "Current plan")}: <strong>{planName(sum?.plan ?? current.plan)}</strong>
        {subscribed && sum?.current_period_end && <>. {sum.subscription_status === "past_due" ? L("Ödeme alınamadı; kart bilginizi güncelleyin.", "Payment failed; please update your card.") : L(`Sonraki yenileme: ${date(sum.current_period_end)}`, `Renews on ${date(sum.current_period_end)}`)}</>}
      </p>
      {notice && <p className="success-box">{notice}</p>}
      <ErrorBox message={err} />
      {subscribed && onStore ? (
        <div className="stack">
          <p className="muted">{onStore === "app_store"
            ? L("Aboneliğiniz mobil uygulamadan, App Store üzerinden alındı. Paket değiştirmek ya da iptal etmek için iPhone'da Ayarlar → adınız → Abonelikler bölümünü kullanın. İptal, ödenmiş dönemin sonunda geçerli olur.", "Your subscription was bought in the mobile app through the App Store. To change or cancel it, use Settings → your name → Subscriptions on your iPhone. Cancellation takes effect at the end of the paid period.")
            : L("Aboneliğiniz mobil uygulamadan, Google Play üzerinden alındı. Paket değiştirmek ya da iptal etmek için uygulamada Hesap → Paketler ve ödeme bölümünü ya da Google Play'deki abonelikler sayfasını kullanın. İptal, ödenmiş dönemin sonunda geçerli olur.", "Your subscription was bought in the mobile app through Google Play. To change or cancel it, use Account → Plans and payment in the app or the subscriptions page in Google Play. Cancellation takes effect at the end of the paid period.")}</p>
          <a className="btn btn-quiet" href={STORE_SUBS_URL[onStore]} target="_blank" rel="noreferrer">{L(`${storeName(onStore)} aboneliklerini aç`, `Open ${storeName(onStore)} subscriptions`)}</a>
        </div>
      ) : !subscribed && storeLocked && storeSt?.on ? (
        <div className="stack">
          <p className="muted">{L(`Bu alanın ${storeName(storeSt.on)} aboneliği ${storeSt.hold === "paused" ? "duraklatılmış" : storeSt.hold ? "ödeme bekliyor" : "yenileniyor"}. Ödeme düzelince paketiniz kendiliğinden açılır. Burada yeni abonelik alırsanız aynı ay için iki kez ücret ödersiniz, bu yüzden sitede satın alma kapalı.`, `This workspace's ${storeName(storeSt.on)} subscription is ${storeSt.hold === "paused" ? "paused" : storeSt.hold ? "waiting for payment" : "renewing"}. Your plan reopens automatically once payment goes through. Buying here would charge you twice for the same month, so purchases on the site are closed.`)}</p>
          <a className="btn btn-quiet" href={STORE_SUBS_URL[storeSt.on]} target="_blank" rel="noreferrer">{L(`${storeName(storeSt.on)} aboneliklerini aç`, `Open ${storeName(storeSt.on)} subscriptions`)}</a>
        </div>
      ) : subscribed ? (
        <div className="stack">
          <p className="muted">{L("Paket değiştirmek, kart bilgisini güncellemek, fatura indirmek ya da iptal etmek için abonelik sayfasını açın. İptal, ödenmiş dönemin sonunda geçerli olur.", "Open the subscription page to change plans, update your card, download invoices or cancel. Cancellation takes effect at the end of the paid period.")}</p>
          <Button variant="quiet" busy={busy === "portal"} onClick={manage}>{L("Aboneliği yönet", "Manage subscription")}</Button>
        </div>
      ) : !paymentsEnabled() ? (
        <p className="muted">{L("Ücretli paketler yakında açılacak.", "Paid plans open soon.")}</p>
      ) : (
        <div className="plan-pick">
          {purchasablePlans().map((p) => (
            <div key={p} className={`plan-opt${p === RECOMMENDED_PLAN ? " plan-opt-main" : ""}`}>
              <h3>{PLAN_INFO[p].name} <span className="muted">${PLAN_INFO[p].price}{L("/ay", "/month")}</span></h3>
              <p className="muted">{FEATURES[p]()}</p>
              <Button variant={p === RECOMMENDED_PLAN ? "primary" : "quiet"} busy={busy === p} onClick={() => upgrade(p)}>{L(`${PLAN_DATIVE[p]} geç`, `Upgrade to ${PLAN_INFO[p].name}`)}</Button>
            </div>
          ))}
          <p className="small muted">{L("Aylık ödeme, istediğiniz zaman iptal. İlk ödemeden sonraki 14 gün içinde tam iade. Ödemeler yetkili satıcımız Paddle üzerinden alınır.", "Monthly billing, cancel anytime. Full refund within 14 days of your first payment. Payments are processed by our reseller, Paddle.")}</p>
        </div>
      )}
    </section>
  );
}
