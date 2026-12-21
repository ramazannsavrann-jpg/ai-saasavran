// Mobil uygulamanın ortak parçaları: ikonlar, alt menü, yükleniyor, hata kutusu.
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { NavLink, useLocation, type NavigateFunction } from "react-router-dom";
import { L } from "../lib/i18n";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Icon = {
  home: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></svg>,
  bars: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>,
  bell: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>,
  user: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></svg>,
  play: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z" /></svg>,
  share: <svg width="16" height="16" viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></svg>,
  back: <svg width="22" height="22" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>,
  chevron: <svg width="18" height="18" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>,
  down: <svg width="16" height="16" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>,
  plus: <svg width="20" height="20" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>,
  bulb: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>,
  more: <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>,
  grid: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></svg>,
  todo: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9" /></svg>,
  measure: <svg width="28" height="28" viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2M8.5 11h5M11 8.5v5" /></svg>,
  globe: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>,
  check: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  cross: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>,
  trendUp: <svg width="18" height="18" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6" /></svg>,
  trendDown: <svg width="18" height="18" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M3 7l6 6 4-4 8 8M15 17h6v-6" /></svg>,
  box: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></svg>,
  shield: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.1-8 9-4.6-.9-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>,
  link: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>,
  users: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" /></svg>,
  store: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M10 20v-5h4v5" /></svg>,
  chat: <svg width="20" height="20" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>,
  pencil: <svg width="18" height="18" viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>,
  lock: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 7.6-1.8" /></svg>,
  mail: <svg width="20" height="20" viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
  card: <svg width="24" height="24" viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></svg>,
};

/** Gösterilecek ölçüm türü: en son biten ölçümün türü (sitedeki gibi tek kural). Demo markada simülasyon. */
export function shownType(brand: { data_origin: string } | null, runs: { status: string; measurement_type: string }[] | null | undefined): "live_search" | "model_knowledge" | "simulated" {
  if (brand?.data_origin === "simulated") return "simulated";
  const last = (runs ?? []).find((r) => r.status === "done" && r.measurement_type !== "simulated");
  return last?.measurement_type === "live_search" ? "live_search" : "model_knowledge";
}
/** Geri: geçmiş yoksa (bildirimden açıldıysa) ana sayfaya. */
export function goBack(nav: NavigateFunction) {
  if (typeof history !== "undefined" && history.length > 1) nav(-1); else nav("/ana", { replace: true });
}
/** Ücretli paket (sitedeki koşul): Growth Lab ya da ücretsiz olmayan paket. */
export const isPaid = (c: { kind: string; plan: string } | null | undefined) => c?.kind === "growth_lab" || (!!c?.plan && c.plan !== "free");

/** Aşağı çekip yenileme: ekran en üstteyken 70 px'ten fazla çekilip bırakılınca onRefresh. */
export function usePullToRefresh(onRefresh: () => void) {
  const [dist, setDist] = useState(0);
  const st = useRef<{ y: number; el: HTMLElement | null } | null>(null);
  const LIMIT = 70;
  return {
    dist, ready: dist >= LIMIT,
    handlers: {
      onTouchStart: (e: TouchEvent) => {
        const el = (e.target as HTMLElement).closest(".screen") as HTMLElement | null;
        if ((e.target as HTMLElement).closest(".sheet-back")) { st.current = null; return; }
        st.current = el && el.scrollTop <= 0 ? { y: e.touches[0].clientY, el } : null;
      },
      onTouchMove: (e: TouchEvent) => {
        if (!st.current) return;
        const d = e.touches[0].clientY - st.current.y;
        if (d <= 0 || (st.current.el && st.current.el.scrollTop > 0)) { if (dist) setDist(0); return; }
        setDist(Math.min(110, Math.round(d * 0.5)));
      },
      onTouchEnd: () => {
        if (dist >= LIMIT) { haptic.tap(); onRefresh(); }
        setDist(0); st.current = null;
      },
    },
  };
}

/** Alt menü (13 Aralık tasarım yenilemesi): Ana sayfa, Rapor, ortada büyük Ölç, Yapılacak, Diğer. Site ile aynı adlar. */
const MORE_PATHS = /^\/(diger|urunler|dogruluk|kaynaklar|trafik|bildirimler|hesap|paket)(\/|$)/;
export function TabBar() {
  const { pathname } = useLocation();
  const inMore = MORE_PATHS.test(pathname);
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "active" : "");
  return (
    <nav className="tabbar" aria-label={L("Alt menü", "Bottom menu")}>
      <NavLink to="/ana" className={cls}>{Icon.home}{L("Ana sayfa", "Home")}</NavLink>
      <NavLink to="/rapor" className={cls}>{Icon.bars}{L("Rapor", "Report")}</NavLink>
      <NavLink to="/olc" className={({ isActive }) => `measure${isActive ? " active" : ""}`}><span className="measure-ic">{Icon.measure}</span>{L("Ölç", "Measure")}</NavLink>
      <NavLink to="/oneriler" className={cls}>{Icon.todo}{L("Yapılacak", "To do")}</NavLink>
      <NavLink to="/diger" className={({ isActive }) => (isActive || inMore ? "active" : "")}>{Icon.grid}{L("Diğer", "More")}</NavLink>
    </nav>
  );
}

/** İskelet yükleme: ekranın şeklini gri bloklarla gösterir (ortada dönen simge yerine). */
export function Spinner() {
  return (
    <div className="screen" role="status" aria-label={L("Yükleniyor", "Loading")}>
      <div className="skel" style={{ height: 28, width: "45%" }} />
      <div className="skel" style={{ height: 180, borderRadius: 16 }} />
      <div className="skel" style={{ height: 20, width: "60%" }} />
      <div className="skel" style={{ height: 120, borderRadius: 16 }} />
    </div>
  );
}

/** Alt sayfa (bottom sheet): seçimler ve onaylar için; tarayıcının alert/confirm pencereleri kullanılmaz. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="grip" aria-hidden="true" />
        {title && <h2 className="section-title" style={{ margin: 0 }}>{title}</h2>}
        {children}
      </div>
    </div>
  );
}

/** Onay alt sayfası */
export function Confirm({ open, title, text, action, danger, onYes, onNo }: { open: boolean; title: string; text?: string; action: string; danger?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <Sheet open={open} onClose={onNo} title={title}>
      {text && <p className="muted" style={{ margin: 0 }}>{text}</p>}
      <button className={`btn ${danger ? "btn-danger-solid" : "btn-primary"}`} onClick={onYes}>{action}</button>
      <button className="btn btn-ghost" onClick={onNo}>{L("Vazgeç", "Cancel")}</button>
    </Sheet>
  );
}

/** Dokunma titreşimi (telefonda); tarayıcıda sessizce geçer */
export const haptic = {
  tap: () => { Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined); },
  done: () => { Haptics.notification({ type: NotificationType.Success }).catch(() => undefined); },
};

/** Veri yüklenemedi: boş durum gibi gösterilmez; neden ve "Tekrar dene". */
export function LoadError({ retry, full }: { retry: () => void; full?: boolean }) {
  return (
    <div className={full ? "screen" : "card"} style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "center", justifyContent: "center", ...(full ? { minHeight: "60vh" } : {}) }}>
      <b>{L("Bilgiler yüklenemedi", "Couldn't load your data")}</b>
      <span className="muted">{L("İnternet bağlantınızı kontrol edip tekrar deneyin.", "Check your internet connection and try again.")}</span>
      <button className="btn btn-primary" onClick={retry}>{L("Tekrar dene", "Try again")}</button>
    </div>
  );
}

export function Err({ msg }: { msg?: string | null }) {
  return msg ? <p className="error" role="alert">{msg}</p> : null;
}

export function Head({ title, back, right }: { title: string; back?: () => void; right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {back && <button className="iconbtn" aria-label={L("Geri", "Back")} onClick={back}>{Icon.back}</button>}
      <h1 style={{ fontSize: 24 }}>{title}</h1>
      {right && <div style={{ marginLeft: "auto" }}>{right}</div>}
    </div>
  );
}

export const greeting = () => {
  const h = new Date().getHours();
  // Gece yarısından 05:00'e kadar da "İyi akşamlar" (22 Aralık: 00:32'de "Günaydın" diyordu)
  return h >= 5 && h < 12 ? L("Günaydın", "Good morning") : h >= 12 && h < 18 ? L("İyi günler", "Good afternoon") : L("İyi akşamlar", "Good evening");
};

// Türkçe sayı ekleri (sayının okunuşunun son kelimesine göre): %40'tan, %32'ye
const ABL_U = ["dan", "den", "den", "ten", "ten", "ten", "dan", "den", "den", "dan"];
const ABL_T = ["", "dan", "den", "dan", "tan", "den", "tan", "ten", "den", "dan"];
const DAT_U = ["a", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"];
const DAT_T = ["", "a", "ye", "a", "a", "ye", "a", "e", "e", "a"];
const pick = (n: number, u: string[], t: string[], hundred: string, zero: string) =>
  n === 0 ? zero : n % 10 ? u[n % 10] : n % 100 ? t[(n % 100) / 10] : hundred;
export const trAbl = (n: number) => `${n}'${pick(n, ABL_U, ABL_T, "den", "dan")}`;
export const trDat = (n: number) => `${n}'${pick(n, DAT_U, DAT_T, "e", "a")}`;

/** Metni telefonun paylaş menüsüyle gönderir (WhatsApp, e-posta…); menü yoksa panoya kopyalar; ikisi de olmazsa "manual". */
export async function shareText(title: string, text: string): Promise<"shared" | "copied" | "manual" | "cancelled"> {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return "shared"; }
    catch (e) { if ((e as Error)?.name === "AbortError") return "cancelled"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "manual"; }
}

/**
 * "Sitenizi yapana gönder" (1 Aralık): önerilerin çoğu web sitesinde değişiklik ister; telefon kullanan işletme sahibi bunu
 * yapamaz. Liste düz Türkçe metin olarak WhatsApp/e-postayla gönderilir. Paylaşılamazsa metin seçilebilir biçimde gösterilir.
 */
export function SendToDev({ title, text, label }: { title: string; text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  return (
    <>
      <button className="btn btn-ghost" onClick={async () => { haptic.tap(); const r = await shareText(title, text); if (r === "copied" || r === "manual") setState(r); }}>
        {label ?? L("Sitenizi yapana gönder", "Send to your web person")}
      </button>
      {state === "copied" && <p className="ok" role="status" style={{ margin: 0 }}>{L("Metin kopyalandı. WhatsApp ya da e-postaya yapıştırıp gönderin.", "Text copied. Paste it into WhatsApp or email and send.")}</p>}
      <Sheet open={state === "manual"} onClose={() => setState("idle")} title={L("Bu metni gönderin", "Send this text")}>
        <p className="muted small" style={{ margin: 0 }}>{L("Kopyalamak için metne basılı tutun.", "Press and hold the text to copy it.")}</p>
        <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, userSelect: "text" }}>{text}</pre>
      </Sheet>
    </>
  );
}
