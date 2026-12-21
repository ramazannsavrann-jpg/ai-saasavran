// 13 Aralık tasarım yenilemesi: alt menüdeki "Diğer" (uygulamadaki Diğer ekranıyla aynı düzen).
// Sık kullanılmayan her şey burada: işletme bölümleri, paket, hesap, ürün durumu, dil; yöneticiye Demo Lab ve müşteriler.
import { Link } from "react-router-dom";
import { useApp } from "../lib/app";
import { L } from "../lib/i18n";
import { LangSwitch, usePanelBrand } from "../components/Shell";

type Row = { to: string; label: string; sub?: string };

function Group({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section className="more-group">
      <h2>{title}</h2>
      <ul className="more-list">
        {rows.map((r) => (
          <li key={r.to + r.label}>
            <Link to={r.to}><span><b>{r.label}</b>{r.sub && <span className="muted">{r.sub}</span>}</span><span aria-hidden className="chev">›</span></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function More() {
  const { current, isAdmin } = useApp();
  const b = usePanelBrand();
  const paid = !!current && ["bronz", "starter", "altin", "pro", "agency"].includes(current.plan) && (current.kind === "business" || current.kind === "agency");
  const bp = b ? `/marka/${b.id}` : null;
  return (
    <div className="stack">
      <header className="page-head"><h1>{L("Diğer", "More")}</h1></header>
      {bp && b && (
        <Group title={b.name} rows={[
          { to: `${bp}?sekme=diger`, label: L("Ürünler ve bilgi doğruluğu", "Products and fact check"), sub: L("Ürünleriniz, kaynaklar, ziyaretçiler", "Your products, sources, visitors") },
          { to: `${bp}?sekme=rapor&bolum=sorular`, label: L("Sorular", "Questions"), sub: L("Yapay zekâya sorduğumuz sorular", "The questions we ask AI") },
          { to: `${bp}?sekme=rapor&bolum=rakipler`, label: L("Rakipler", "Competitors") },
          { to: `${bp}?sekme=rapor&bolum=olcumler`, label: L("Ölçüm geçmişi", "Measurement history") },
        ]} />
      )}
      <Group title={L("Hesap", "Account")} rows={[
        { to: "/hesap#paket", label: paid ? L("Paketim", "My plan") : L("Paketi yükselt", "Upgrade"), sub: L("Paketler ve ödeme", "Plans and billing") },
        { to: "/hesap", label: L("Hesabım", "My account"), sub: L("E-posta, ekip, bildirimler", "Email, team, notifications") },
        { to: "/calisma-alani/yeni", label: L("Yeni çalışma alanı", "New workspace") },
        { to: "/durum-ic", label: L("Ürün durumu", "Product status"), sub: L("Neler çalışıyor, neler yolda", "What works and what's coming") },
      ]} />
      {isAdmin && (
        <Group title={L("Yönetim", "Admin")} rows={[
          { to: "/yonetim", label: L("Müşteriler", "Customers") },
          { to: "/demo-lab", label: "Demo Lab", sub: L("Yalnız simülasyon", "Simulation only") },
        ]} />
      )}
      <section className="more-group">
        <h2>{L("Dil", "Language")}</h2>
        <div className="more-lang"><span>{L("Türkçe", "English")}</span><LangSwitch /></div>
      </section>
    </div>
  );
}
