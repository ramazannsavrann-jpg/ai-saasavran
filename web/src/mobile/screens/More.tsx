// "Diğer" (13 Aralık tasarım yenilemesi): ana sayfadan çıkarılan kısayollar ve eski alt menüdeki Bildirimler ile Hesap.
// Her satır: ne olduğu ve bir cümlelik açıklama, günlük Türkçeyle.
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { L } from "../../lib/i18n";
import { Head, Icon, haptic } from "../ui";

export function More() {
  const nav = useNavigate();
  const groups: { title: string; items: [string, ReactNode, string, string][] }[] = [
    { title: L("İşletmeniz", "Your business"), items: [
      ["/urunler", Icon.box, L("Ürünler", "Products"), L("Ürünleriniz öneriliyor mu, doğru anlatılıyor mu", "Are your products recommended and described correctly")],
      ["/dogruluk", Icon.shield, L("Bilgi doğruluğu", "Accuracy"), L("Yapay zekâ hakkınızda doğru mu söylüyor", "Is the AI saying correct things about you")],
      ["/kaynaklar", Icon.link, L("Kaynaklar", "Sources"), L("Yapay zekânın baktığı siteler", "The sites the AI relies on")],
      ["/trafik", Icon.users, L("Ziyaretçiler", "Visitors"), L("Yapay zekâdan sitenize gelenler", "Who comes to your site from AI")],
      ["/marka-duzenle", Icon.store, L("İşletme bilgileri", "Business details"), L("Ad, web sitesi, doğru bilgiler", "Name, website, facts")],
    ] },
    { title: L("Hesap", "Account"), items: [
      ["/bildirimler", Icon.bell, L("Bildirimler", "Alerts"), L("Ölçümler ve sonucunuzdaki değişiklikler", "Measurements and changes in your result")],
      ["/paket", Icon.card, L("Paket", "Plan"), L("Paketiniz ve ölçüm hakkınız", "Your plan and measurement credits")],
      ["/hesap", Icon.user, L("Hesabım", "My account"), L("E-posta, dil, şifre, çıkış", "Email, language, password, sign out")],
    ] },
  ];
  return (
    <div className="screen">
      <Head title={L("Diğer", "More")} />
      {groups.map((g) => (
        <section key={g.title} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 className="section-title">{g.title}</h2>
          <div className="list">
            {g.items.map(([to, ic, t, d]) => (
              <button key={to} className="row" onClick={() => { haptic.tap(); nav(to); }}>
                <span className="row-ic" aria-hidden="true">{ic}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 2, textAlign: "left", flex: 1, minWidth: 0 }}><span style={{ fontWeight: 600 }}>{t}</span><span className="muted small">{d}</span></span>
                {Icon.chevron}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
