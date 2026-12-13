import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "./styles.css";
import { initSupabase } from "./lib/supabase";
import { AppProvider, useApp } from "./lib/app";
import { Shell } from "./components/Shell";
import { Loading } from "./components/ui";
import { ErrorBoundary, isChunkError, logClientError, reloadOnce } from "./components/ErrorBoundary";
import { Forgot, Login, Signup } from "./pages/Auth";
import { Dashboard, NewBrand, NewWorkspace } from "./pages/Dashboard";
// Büyük sayfalar ayrı parçada yüklenir: telefonda ilk açılış hızlansın (18 Kasım, ana dosya 838 kB idi)
const BrandPage = lazy(() => import("./pages/Brand").then((m) => ({ default: m.BrandPage })));
const SharedReport = lazy(() => import("./pages/SharedReport").then((m) => ({ default: m.SharedReport })));
const AcceptInvite = lazy(() => import("./pages/Misc").then((m) => ({ default: m.AcceptInvite })));
const Account = lazy(() => import("./pages/Misc").then((m) => ({ default: m.Account })));
const AdminCustomers = lazy(() => import("./pages/Misc").then((m) => ({ default: m.AdminCustomers })));
const DemoLab = lazy(() => import("./pages/Misc").then((m) => ({ default: m.DemoLab })));
const More = lazy(() => import("./pages/More").then((m) => ({ default: m.More })));
const ProductStatus = lazy(() => import("./pages/Misc").then((m) => ({ default: m.ProductStatus })));
const Privacy = lazy(() => import("./pages/Legal").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("./pages/Legal").then((m) => ({ default: m.Terms })));
import { L } from "./lib/i18n";

function Private({ children }: { children: React.ReactNode }) {
  const { session, loading } = useApp();
  if (loading) return <Loading />;
  if (!session) {
    // Girişten sonra kaldığı yere dönsün (ör. fiyat sayfasından /hesap?plan=starter)
    try { if (location.pathname === "/hesap" || location.pathname.startsWith("/davet/")) sessionStorage.setItem("next", location.pathname + location.search); } catch { /* yok say */ }
    return <Navigate to="/giris" replace />;
  }
  return <>{children}</>;
}
function nextPath(): string {
  try { const n = sessionStorage.getItem("next"); sessionStorage.removeItem("next"); if (n && (n.startsWith("/hesap") || n.startsWith("/davet/"))) return n; } catch { /* yok say */ }
  return "/panel";
}
function PublicOnly({ children }: { children: React.ReactNode }) {
  const { session, loading } = useApp();
  if (loading) return <Loading />;
  if (session) return <Navigate to={nextPath()} replace />;
  return <>{children}</>;
}
function StatusRoute() {
  const { session, loading } = useApp();
  if (loading) return <Loading />;
  return session ? <Navigate to="/durum-ic" replace /> : <main className="content"><ProductStatus /></main>;
}

// Yeni yayından sonra eski parça istenirse (Vite önyükleme hatası) sayfa bir kez yenilenir
window.addEventListener("vite:preloadError", (e) => { if (reloadOnce()) e.preventDefault(); });
window.addEventListener("unhandledrejection", (e) => { if (isChunkError(e.reason) && reloadOnce()) return; });
window.addEventListener("error", (e) => { if (e.error && !isChunkError(e.error)) logClientError(e.error, "window"); });

function App() {
  return (
    <ErrorBoundary>
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/giris" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/kayit" element={<PublicOnly><Signup /></PublicOnly>} />
      <Route path="/sifre" element={<PublicOnly><Forgot /></PublicOnly>} />
      <Route path="/durum" element={<StatusRoute />} />
      <Route path="/gizlilik" element={<Privacy />} />
      <Route path="/kosullar" element={<Terms />} />
      <Route path="/rapor/:token" element={<SharedReport />} />
      <Route element={<Private><Shell /></Private>}>
        <Route path="/panel" element={<Dashboard />} />
        <Route path="/durum-ic" element={<ProductStatus />} />
        <Route path="/diger" element={<More />} />
        <Route path="/calisma-alani/yeni" element={<NewWorkspace />} />
        <Route path="/marka/yeni" element={<NewBrand />} />
        <Route path="/marka/:id" element={<BrandPage />} />
        <Route path="/hesap" element={<Account />} />
        <Route path="/demo-lab" element={<DemoLab />} />
        <Route path="/yonetim" element={<AdminCustomers />} />
        <Route path="/davet/:token" element={<AcceptInvite />} />
      </Route>
      <Route path="*" element={<Navigate to="/panel" replace />} />
    </Routes>
    </Suspense>
    </ErrorBoundary>
  );
}

function NotConfigured() {
  return (
    <main className="content stack narrow">
      <h1>{L("Uygulama henüz yapılandırılmadı", "The app isn't configured yet")}</h1>
      <p>{L("Sunucu bağlantı bilgileri (config.json) eksik. Bu, kurulumun tamamlanmadığı anlamına gelir.", "Server connection details (config.json) are missing; setup isn't complete.")}</p>
    </main>
  );
}

const root = createRoot(document.getElementById("root")!);
initSupabase().then(
  () => root.render(<StrictMode><BrowserRouter><AppProvider><App /></AppProvider></BrowserRouter></StrictMode>),
  () => root.render(<NotConfigured />),
);

// PWA / Android uygulaması: service worker (önbelleksiz; yalnız çevrimdışı ekranı ve bildirimler için)
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => undefined); });
}
