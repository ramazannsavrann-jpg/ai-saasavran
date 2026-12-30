// Uygulamalarımız / Our apps (30 Aralık 2026, sahip onayı). Android dosyası buradan, iPhone App Store'dan.
// Bir uygulama hazır olunca yalnız `android` / `ios` adresini doldur: "yakında" yazısı kendiliğinden düğmeye döner.
// Bahis uygulaması KONMAZ (Paddle kuralları). Altın içeren oyun paketi, Paddle yazılı onay verene kadar satılmaz.
export const APPS_PATH = { tr: "/uygulamalarimiz/", en: "/apps/" };

const APK = "https://github.com/ramazannsavrann-jpg/savran-arazi-takip/releases/latest/download/savran-arazi-takip.apk";
const IMG = "/uygulamalar/";
const APPS = [
  { id: "arazi", name: "Savran Arazi Takip", icon: IMG + "arazi-logo.webp", ios: "https://apps.apple.com/app/id6849014354", android: { tr: APK, en: null },
    shots: { tr: ["arazi-tr-1", "arazi-tr-2"], en: ["arazi-en-1", "arazi-en-2"] }, category: "BusinessApplication",
    tr: { sub: "Gübre bayileri ve zirai danışmanlar için", text: "Çiftçi, arazi, gübreleme planı ve ziyaretler tek yerde.", price: "2 Şubat 2027'ye kadar ücretsiz", more: ["Tanıtım sayfası", "https://arazi.aisaasavran.com/"] },
    en: { sub: "For fertilizer dealers and farm advisors", text: "Farmers, fields, fertilizer plans and visits in one place.", price: "First 7 days free", more: ["Learn more", "https://arazi.aisaasavran.com/en/"] } },
  { id: "blokazzle", name: "Blokazzle", icon: "/blokazzle/simge.png", ios: null, android: { tr: null, en: null },
    shots: { tr: ["blokazzle-1", "blokazzle-2", "blokazzle-3"], en: ["blokazzle-1", "blokazzle-2", "blokazzle-3"] }, category: "GameApplication",
    tr: { sub: "Blok kaydırma bulmacası", text: "300 bölüm. Reklamsız, internetsiz oynanır.", price: "Ücretsiz indirilecek" },
    en: { sub: "Block sliding puzzle", text: "300 levels. No ads, plays offline.", price: "Free to download at launch" } },
  { id: "mevzor", name: "Mevzor", icon: "/mevzor/logo.png", ios: null, android: { tr: null, en: null }, wide: "/mevzor/vadi.jpg", category: "GameApplication",
    tr: { sub: "Takım tabanlı nişancı oyunu", text: "Botlarla ya da aynı Wi-Fi'deki arkadaşlarınızla oynayın.", price: "Ücretsiz indirilecek" },
    en: { sub: "Team-based shooter", text: "Play against bots or with friends on the same Wi-Fi.", price: "Free to download at launch" } },
];

const T = {
  tr: { h1: "Uygulamalarımız", lede: "Android için buradan indirin. iPhone için App Store'a gidin.", android: "Android için indir", ios: "App Store'da aç", soon: "Android ve iPhone için yakında", androidSoon: "Android için yakında", iosSoon: "App Store'da yakında",
    help: "Android'e nasıl kurulur?", steps: ["“Android için indir” düğmesine basın.", "İnen dosyayı açın.", "Telefon izin isterse, tarayıcınıza bu kaynaktan yükleme izni verin.", "“Yükle”ye basın."], contact: "Takıldığınız yer olursa yazın:" },
  en: { h1: "Our apps", lede: "Get the iPhone apps on the App Store. Android versions are on the way.", android: "Download for Android", ios: "Open in the App Store", soon: "Coming soon to Android and iPhone", androidSoon: "Coming soon to Android", iosSoon: "Coming soon to the App Store", contact: "Questions? Write to us:" },
};

export const appsTitle = { tr: "Uygulamalarımız: Android ve iPhone | AI SaaSavran", en: "Our apps for iPhone and Android | AI SaaSavran" };
export const appsDescription = {
  tr: "AI SaaSavran'ın yaptığı mobil uygulamalar: Savran Arazi Takip, Blokazzle ve Mevzor. Android için indirin ya da App Store'da açın.",
  en: "Mobile apps made by AI SaaSavran: Savran Arazi Takip, Blokazzle and Mevzor. App Store links and launch status.",
};

export function appsBody(lang, email) {
  const t = T[lang];
  const card = (a) => {
    const x = a[lang], apk = a.android[lang];
    const art = a.wide ? `<div class="app-art wide"><img src="${a.wide}" alt="" loading="lazy"></div>`
      : `<div class="app-art ${a.id}">${a.shots[lang].map((s) => `<img src="${IMG}${s}.webp" alt="" width="360" height="640" loading="lazy">`).join("")}</div>`;
    const buttons = !apk && !a.ios ? `<span class="app-soon">${t.soon}</span>` : [
      apk ? `<a class="btn" href="${apk}">${t.android}</a>` : "",
      a.ios ? `<a class="btn${apk ? " ghost" : ""}" href="${a.ios}">${t.ios}</a>` : "",
      apk ? "" : `<span class="app-soon">${t.androidSoon}</span>`,
      a.ios ? "" : `<span class="app-soon">${t.iosSoon}</span>`].join("");
    return `<article class="app-card" id="${a.id}">${art}<div class="app-in">
      <div class="app-head"><img class="${a.id}" src="${a.icon}" alt="" width="52" height="52"><div><h2>${a.name}</h2><p>${x.sub}</p></div></div>
      <p>${x.text}</p><p class="app-price">${x.price}</p>
      <div class="app-btns">${buttons}</div>${x.more ? `<p class="app-more"><a href="${x.more[1]}">${x.more[0]}</a></p>` : ""}
    </div></article>`;
  };
  return `
<section class="apps">
  <h1>${t.h1}</h1>
  <p class="lede">${t.lede}</p>
  <div class="app-list">${APPS.map(card).join("")}</div>
  ${t.steps ? `<h2>${t.help}</h2><ol>${t.steps.map((s) => `<li>${s}</li>`).join("")}</ol>` : ""}
  <p>${t.contact} <a href="mailto:${email}">${email}</a></p>
</section>`;
}

/** Yalnız yayındaki uygulamalar yapısal veriye girer. */
export const appsSchema = (lang) => APPS.filter((a) => a.ios || a.android[lang]).map((a) => ({ "@context": "https://schema.org", "@type": "SoftwareApplication", name: a.name, applicationCategory: a.category,
  operatingSystem: [a.ios && "iOS", a.android[lang] && "Android"].filter(Boolean).join(", "), description: a[lang].text, url: a[lang].more?.[1] ?? a.ios }));
