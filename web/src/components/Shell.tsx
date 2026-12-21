import { Suspense } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApp, useLoad } from "../lib/app";
import { api } from "../lib/data";
import { sb } from "../lib/supabase";
import { L, getLang, switchLang } from "../lib/i18n";
import { Loading } from "./ui";

export function Shell() {
  const { workspaces, current, select, isAdmin } = useApp();
  const nav = useNavigate();
  const customer = workspaces.filter((w) => w.kind !== "demo_lab");
  const inDemo = current?.kind === "demo_lab";
  const paid = !!current && ["bronz", "starter", "altin", "pro", "agency"].includes(current.plan) && (current.kind === "business" || current.kind === "agency");
  // 13 Aralık tasarım yenilemesi: alt menü uygulamayla aynı (Ana sayfa, Rapor, Ölç, Yapılacak, Diğer).
  // Rapor/Ölç/Yapılacak son açılan markaya gider; yoksa çalışma alanının ilk kendi markasına, o da yoksa panele.
  const loc = useLocation();
  const target = usePanelBrand()?.id ?? null;
  const bp = target ? `/marka/${target}` : "/panel";
  const items = [
    { k: "ana", to: "/panel", label: L("Ana sayfa", "Home"), icon: <Icon d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /> },
    { k: "rapor", to: target ? `${bp}?sekme=rapor` : bp, label: L("Rapor", "Report"), icon: <Icon d="M4 20V10m6 10V4m6 16v-7m4 7H2" /> },
    { k: "olc", to: target ? `${bp}?sekme=rapor#olc` : bp, label: L("Ölç", "Measure"), icon: <Icon d="M11 4.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM20 20l-4.2-4.2M8.5 11h5M11 8.5v5" size={28} /> },
    { k: "yapilacak", to: target ? `${bp}?sekme=yapilacak` : bp, label: L("Yapılacak", "To do"), icon: <Icon d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" /> },
    { k: "diger", to: "/diger", label: L("Diğer", "More"), icon: <Icon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /> },
  ] as const;
  const sekme = new URLSearchParams(loc.search).get("sekme");
  const on = loc.pathname === "/panel" ? "ana"
    : loc.pathname.startsWith("/marka/") && loc.pathname !== "/marka/yeni"
      ? (loc.hash === "#olc" ? "olc" : sekme === "yapilacak" || sekme === "oneriler" ? "yapilacak" : sekme === "diger" || sekme === "urunler" ? "diger" : "rapor")
      : /^\/(diger|durum-ic|hesap|demo-lab|yonetim|calisma-alani)/.test(loc.pathname) ? "diger" : "";

  return (
    <div className={`shell ${inDemo ? "shell-demo" : ""}`}>
      <header className="topbar">
        <NavLink to="/panel" className="brandmark" aria-label={L("AI SaaSavran ana panel", "AI SaaSavran dashboard")}>
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden><rect width="32" height="32" rx="8" fill="currentColor" /><circle cx="16" cy="16" r="5" fill="var(--paper)" /><circle cx="16" cy="16" r="10" fill="none" stroke="var(--paper)" strokeWidth="2" strokeDasharray="3 3" /></svg>
          <span>AI SaaSavran</span>
        </NavLink>
        {current && (
          <label className="ws-switch">
            <span className="sr-only">{L("Çalışma alanı", "Workspace")}</span>
            <select value={current.id} onChange={(e) => {
              if (e.target.value === "__new") nav("/calisma-alani/yeni");
              else { select(e.target.value); nav("/panel"); }
            }}>
              {customer.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              {isAdmin && workspaces.filter((w) => w.kind === "demo_lab").map((w) => <option key={w.id} value={w.id}>Demo Lab: {w.name}</option>)}
              <option value="__new">{L("+ Yeni çalışma alanı", "+ New workspace")}</option>
            </select>
          </label>
        )}
        <nav className="topnav" aria-label={L("Ana menü", "Main menu")}>
          {items.map((it) => <Link key={it.k} to={it.to} className={on === it.k ? "active" : ""} aria-current={on === it.k ? "page" : undefined}>{it.label}</Link>)}
          <NavLink to="/hesap#paket" className="nav-upgrade">{paid ? L("Paketim", "My plan") : L("Paketi yükselt", "Upgrade")}</NavLink>
          <LangSwitch />
        </nav>
      </header>
      {inDemo && <div className="demo-ribbon" role="note">{L("Demo Lab: buradaki her şey simülasyondur, gerçek müşteri verisi değildir.", "Demo Lab: everything here is simulated, not real customer data.")}</div>}
      <main className="content"><Suspense fallback={<Loading />}><Outlet /></Suspense></main>
      <nav className="bottomnav" aria-label={L("Alt menü", "Bottom menu")}>
        {items.map((it) => (
          <Link key={it.k} to={it.to} className={`${it.k === "olc" ? "measure " : ""}${on === it.k ? "active" : ""}`} aria-current={on === it.k ? "page" : undefined}>
            {it.k === "olc" ? <span className="measure-ic">{it.icon}</span> : it.icon}{it.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

const LAST = "panel-son-marka:";
/** Alt menünün gittiği marka: son açılan kendi markası, yoksa ilk kendi markası. */
export function usePanelBrand() {
  const { current } = useApp();
  const loc = useLocation();
  const brands = useLoad(() => (current ? api.brands(current.id) : Promise.resolve([])), [current?.id, loc.pathname]);
  const own = (brands.data ?? []).filter((x) => !x.is_competitor);
  const remembered = current ? lastBrand(current.id) : null;
  return own.find((x) => x.id === remembered) ?? own[0] ?? null;
}
/** Son açılan kendi markası (çalışma alanı başına); alt menü Rapor/Ölç/Yapılacak buraya gider. */
export function lastBrand(ws: string): string | null { try { return localStorage.getItem(LAST + ws); } catch { return null; } }
export function rememberBrand(ws: string, id: string) { try { localStorage.setItem(LAST + ws, id); } catch { /* yok say */ } }

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}

export async function signOut() { await sb().auth.signOut(); }

/** Dil seçimi: TR / EN (seçim tarayıcıda saklanır). */
export function LangSwitch() {
  const l = getLang();
  return (
    <button type="button" className="lang-switch" onClick={() => switchLang(l === "en" ? "tr" : "en")} lang={l === "en" ? "tr" : "en"}
      aria-label={l === "en" ? "Switch to Turkish" : "Switch to English"}>
      {l === "en" ? "TR" : "EN"}
    </button>
  );
}
