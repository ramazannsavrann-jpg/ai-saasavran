# CLAUDE.md — AI SaaSavran

Bu dosya her Claude oturumunun başında otomatik okunur. Kısa tut; ayrıntı `docs/` içinde.

## Proje
aisaasavran.com — markaların ve ürünlerin ChatGPT, Gemini, Claude, Perplexity ve Google AI cevaplarında
ne kadar görünür olduğunu ölçen self-service SaaS. Önce Türkiye, sonra global. İşletmeler ve ajanslar.
Google AI (AI Overviews / AI Mode) listede kalır, ileride ölçülecek (18 Kasım kararı); ölçülene kadar sitede "ölçüyoruz" denmez.
Güncel durum: `docs/STATUS.md` · Mimari: `docs/ARCHITECTURE.md` · Fiyat: `docs/PRICING.md` · Yayın: `docs/DEPLOY.md`

## Sahibi hakkında
- Yalnızca Android telefon kullanıyor, bilgisayarı yok; yazılımda yeni. Türkçe konuş.
- Kendisinin yapması gereken her adımı tek tek yaz; adres, ad, değer, secret adı gibi her şeyi
  ayrı satırda kopyala-yapıştır hazır ver.
- Birleştirme için izin istenmez (18 Kasım kararı): testler geçince Claude dalı `main`'e kendisi birleştirir ve
  sonucu bildirir. Panel/secret gibi elle işleri akşama topla.
- **GÖREV VERME (28 Kasım, sahibin kararı):** "Bana görev verme, sen kendin yapabildiklerini yap." Zamanlanmış
  işler sahibe akşam işi, dizin kaydı, form doldurma gibi görev listesi göndermez. Claude yapabildiğini yapar;
  hesap açma/ödeme gibi yapamadığı işleri (ör. dizin kayıtları) atlar, öneri olarak da göndermez. Yalnız gerçekten
  sahibin dışında yapılamayan ve işi durduran bir engel varsa tek cümleyle bildirir.
- Uzun işlerde kısa ara durum mesajı ver.

## Değişmez kurallar
- API anahtarları yalnız GitHub Secrets'ta. Sohbete, koda, commit'e asla yazılmaz.
- `ALLOW_PAID_API=true` olmadan ücretli API çağrılmaz. Google faturalandırması kapalı kalır; tek istisna (24 Kasım, sahip onayı): ayrı "aisaasavran-canli" projesi, önden ödemeli (250 TL yüklendi), aylık 5 $ harcama sınırı, otomatik yükleme kapalı, anahtar `GEMINI_CANLI_API_KEY`. Canlı aramalı Gemini için kullanılır; 24 Kasım'dan beri varsayılan canlı sırada (müşteri ve Growth Lab ölçümleri dahil; sınır dolarsa Gemini çağrıları düşer, diğer motorlar devam eder); site, ücretsiz kontrol ve ses üretimi ücretsiz `GEMINI_API_KEY` ile kalır.
- Uydurma veri asla gerçek gibi gösterilmez; simüle sonuç yalnız Demo Lab'de, "SİMÜLASYON" etiketiyle.
- iPhone uygulamasına uzaktan kod indiren/güncelleyen eklenti (capacitor-updater vb.) eklenmez: Apple 22 Aralık'ta 2.5.2 ile reddetti. iPhone değişikliği yalnız App Store sürümüyle gider.
- İletişim adresi `info@aisaasavran.com`. Kişisel e-posta kodda/sitede yer almaz.
- Şirket kurma, ödeme, başvuru: sahibinin onayı olmadan yapılmaz. Kimlik/banka bilgisi istenmez.
- Çalışan sistemi baştan yazma; dokuz ayrı özellik (marka görünürlüğü, ürün görünürlüğü, ürün
  önerilme oranı, rakip ürün karşılaştırması, neden önerildi/önerilmedi, ürün bilgi doğruluğu,
  rakibi öne çıkaran özellikler, kaynak etkisi, iyileştirme takibi) birbirinin yerine konmaz.
- Her yeni GitHub Actions workflow'unda `push` tetikleyicisi + `workflow_dispatch` olsun
  (telefonda "Run workflow" menüsü bulunamıyor).

- Paketler (22 Aralık, sahip kararı): tek kaynak `web/src/lib/plans.json`. Bronz 40 $ / Gümüş 130 $ / Altın 250 $ / Platin 400 $ (Elmas yalnız site).
  Haklar abonelik gününde yenilenir, ayın 1'inde değil (0091).
  Hak birimi "yanıt" (1 soru × 1 yapay zekâ); motoru müşteri seçer (Bronz 2, Gümüş 3, diğerleri 4). **Ücretsiz ölçüm ve deneme yok**; hiçbir metinde söz verilmez.
  Sitede rakiplerin ücretsiz planı ya da denemesi hakkında bilgi yazılmaz; "ücretsizi yok" da denmez.

## Klasörler
```
engine/src/          Ölçüm motoru (pipeline, metrics, usage, report, pricing, truth, shopping…)
engine/src/providers Sağlayıcı adaptörleri: gemini, openai, claude, perplexity, simulated, mock
supabase/migrations  0001–00NN sırayla; yeni değişiklik = yeni dosya, eskisi düzenlenmez
web/                 Arayüz (Vite + React + Supabase JS), mobil öncelikli; web/site = statik site, blog, eğitimler
web/src/mobile       Mobil uygulama ekranları (Capacitor, Android: web/android); veri katmanı web/src/lib ile ortak.
                     Uygulamada Paddle yok (Google Play / App Store ödemesi); uygulama fiyatı sitedekiyle aynı (TL: kurdan, sonu 9),
                     Elmas yalnız sitede; ek sorgu paketi yalnız hakkını bitiren abonelere. Ana sayfada ve bildirimlerde
                     rakip dili yok; uygulama müşterinin kendi sonuçlarına odaklanır (23 Kasım kararları)
                     Tasarım (12–13 Aralık, sahibin kararı): her zaman açık zemin + yeşil (#0F6E5C, mavi değil); alt menü Ana sayfa,
                     Rapor, ortada Ölç, Yapılacak, Diğer (site, web paneli ve uygulamada aynı adlar; site ve panel de koyu modda açık); günlük Türkçe; ≥44 px dokunma;
                     renk yanında ✓/✗; hareket bir kez ve hareketi azaltma ayarına uyar; rakip uyarısı bildirimi yok.
                     Zor kelimelere "?" açıklaması (20 Aralık): metin yalnız `web/src/lib/glossary.json`, bileşen `<Term k>`.
                     Mobil ekran tasarımından önce taste-skill okunur (.claude/skills/taste-skill:
                     SKILL.md + references/copy-tells.md): "yapay zekâ yapmış gibi" görünmesin (23 Kasım)
functions/api/       Cloudflare Pages Functions (check, report, paddle, mcp, v1 API…)
scripts/             İşçi, testler, gizli bilgi taraması, smoke testleri, geo-autopilot
e2e/                 Playwright mobil uçtan uca testler
yt/                  YouTube ayar otomasyonu (YouTube Data API)
```

## Komutlar
```
npm ci
npm run test:all        # gizli bilgi taraması + motor + DB + entegrasyon
npx playwright test     # önce: npm run build --prefix web
npm run pricing         # paket maliyet tablosu
```
`main`'e her birleştirmede CI migration'ları uygular ve siteyi Cloudflare Pages'e yayınlar.

## Çalışma şekli
- Her iş ayrı dalda, test geçince PR. Sonunda gerçek durum raporu ver (ne çalıştı, ne denenmedi).
- Veritabanı değişikliklerini sahibine yaptırma; migration veya araçla kendin uygula.
- Önemli değişiklikte `docs/STATUS.md`'yi güncelle.

## İş kapsamı ve test kuralları (22 Aralık, sahibin kararı)
- **Araştırma:** Aşağıdaki AR-GE protokolünün geniş araştırması (en az 5 yaklaşım, uzman ekibi) yalnız yeni projede veya zor hedefte
  uygulanır. Küçük düzeltme doğrudan yapılır.
- **Test:** Değişen kısım bir kez test edilir, tüm testler iş sonunda bir kez çalıştırılır. Geçen test sebepsiz tekrarlanmaz.
  Ödeme ve veritabanı işlerinde gerektiği kadar kontrol edilir.
- **Ek iş:** İstenmeyen ama faydalı bir iş fark edilirse yapılmaz, iş sonunda listelenir. Yukarıdaki ve aşağıdaki zorunlu
  kontrol listeleri ek iş sayılmaz.

## İki Claude hesabı çalışma kuralı (20 Kasım)
Aynı işi iki hesap yapar; biri limite takılınca diğeri kaldığı yerden devam eder. Çıktı tek kalem görünmeli.
- Her hesap işe başlamadan bu dosyayı ve `video/README.md`'yi okur. Kural değişirse önce bu dosya güncellenir.
- İş kaydı: `docs/KAYIT.md`. İşe başlamadan tek satır yazılır: `kod | hesap | durum | tarih` (ör. `EN-S-001 | hesap-A | devam | 2026-11-20`). Satır yoksa iş alınmamıştır; aynı kod iki hesapta aynı anda açık olmaz.
- Limit dolan hesap satırı "devam" durumunda bırakır; diğer hesap aynı kodu o satırdan alır, durumunu günceller.
- Şablon ve ayar dosyaları (`video/sablon/`, ses ayarı, `make.py`, müzik) tek sürümdür. Değişiklik PR ile yapılır; diğer hesap yalnız okur.
- Yayın tek sırayla yapılır. Instagram 3'lü set sırası (TR Reels → EN Reels → ayrı gönderi) korunur. Yüklemeyi kaydı yazan hesap yapar.
- "Bitti" denmesi için dosya teslim edilmiş ve `docs/KAYIT.md`'de işlenmiş olmalı. Yarım iş bitmiş sayılmaz.
- Yayın, ücretli API ve veritabanı veya ayar değişiklikleri sahibin onayıyla yapılır.

## Her özellik / karar / düzeltmeden sonra kontrol listesi (sorulmasa da yapılır)
Bir özellik eklenince, değişince, kaldırılınca ya da yeni bir karar alınınca PR'dan önce:
1. Site metinleri: `web/site/content.mjs` (TR) ve `content-en.mjs` (EN) birlikte güncel mi?
   Özellik listesi, paket/fiyat tablosu, SSS, motor listesi (ChatGPT, Gemini, Claude, Perplexity, Google AI).
2. Panel içi metinler (`web/src`), e-postalar (`engine/src/email.ts`), `method.mjs`, `legal.mjs`,
   eğitim sayfası (`tutorials.mjs`) yeni durumla çelişiyor mu?
3. Paket kotası/fiyatı değiştiyse `docs/PRICING.md` + `npm run pricing` çıktısı ile site aynı mı?
4. Site, artık doğru olmayan bir şey söylüyor mu ("henüz yok", eski motor/paket adı, eski rakam)?
5. Mobil görünüm: dar ekranda taşma, iki satıra kayan menü, kırık görsel var mı (Playwright mobil test).
6. Yeni hesaplama varsa mantığı ve birimleri test et; uydurma veri gerçek gibi görünmesin.
7. `docs/STATUS.md` güncelle; kalıcı bir kural/karar değiştiyse bu CLAUDE.md'yi de güncelle.
PR açıklamasında bu kontrollerden neyin değiştiğini kısaca yaz.

## Elle yazılan rapor / e-posta
- Aynı şirketin markaları (ör. MACFit, MAC/One, Mars Athletic) tek rakip sayılır; bağlantı kaynaktan doğrulanır.
- Motor adları çevrilmez (Gemini, ChatGPT, Claude, Perplexity). E-posta alıcının dilinde yazılır.

## Görünürlük düzeni (18 Kasım, otomatik)
- Ölçüm sayfaları `web/site/data/measurements.json`'dan üretilir (`web/site/measurements.mjs`); veri elle düzenlenmez,
  `visibility.yml` her pazartesi yeniler. Yayın sonunda IndexNow bildirimi (`scripts/indexnow.mjs`).
- Kendi markamızın otomatik ölçümü KAPALI (26 Aralık, sahip kararı): `visibility.yml` artık `scripts/self-measure.ts`'i çalıştırmaz; sahip istemeden yeniden açılmaz. Ana sayfa kutusu ve karşılaştırma tablosu `web/site/data/self.json`'dan kendiliğinden güncellenir (`export-measurements.ts` yazar); elle düzenleme gerekmez.
- Haftalık yazı: yalnız gerçek ölçüm verisiyle; uydurma rakam, uydurma alıntı yok.
- Rakip karşılaştırma sayfaları (`web/site/compare.mjs`) gerçek adlarla (18 Kasım kararı); rakip bilgisi yalnız resmî sayfalarından, kötüleme yok, en geç 3 ayda bir fiyat kontrolü. Kurucu: Ramazan Savran (Antalya), `/tr/kurucu/`.
- Görünürlük Endeksi (`web/site/visibility-index.mjs`) aynı veriden üretilir; yeni sektörde soru eklenince `SECTORS` listesine anahtar kelime ekle (sektörsüz soru endekse girmez).

## Video ve sosyal medya
- **KANAL KURALI (20 Kasım, her oturum/hesap/sohbet için zorunlu; eski "iki dilli YouTube" kurallarının yerine geçer):**
  İngilizce video/Shorts YALNIZ **AI SaaSavran EN** kanalına (@AISaaSavranEN, `UCJ3mA2nPzsinfO9MgccFtdA`);
  Türkçe video/Shorts YALNIZ **AI SaaSavran** kanalına (@AISaaSavran, `UCHL4sdkEenxkpuP4_Hq1RZw`) yüklenir.
  Başlık, açıklama, etiket ve hashtag her kanalda yalnız o kanalın dilinde (iki dilli metin yok); oynatma
  listeleri de kendi kanalında ve kendi dilinde. EN kanalında Türkiye/Türkçe adlı liste açılmaz.
  Eğitim (Eğitim/Tutorial) videoları EN kanalına yüklenmez; TR kanalında liste dışı kalır, yalnız siteden izlenir.
  İstisna (20 Kasım, sahibinin kararı): İngilizce eğitim videoları da TR kanalında liste dışı durur (sitedeki /tutorials/ oynatıcıları için); seri 10 ders.
  Her yüklemede: çocuklara yönelik değil, ücretli tanıtım yok, yapay içerik işareti, video dili, kurala uygun kapak.
  Yükleme (21 Kasım): iki kanal da GitHub Actions `youtube-yukle` ile (iş dosyası `yt/yukle/<ad>-<dil>.json`, ayrıntı `yt/yukle/README.md`); vidIQ yalnız TR kanalı için yedek.
- **Açıklama yapısı (20 Kasım, yeni videolar):** her YouTube açıklaması kanalın dilinde şu sırayla yazılır: 1–2 cümlelik
  doğrudan cevap (videonun ana bulgusu, gerçek sayıyla) → "Öne çıkanlar" (3–5 madde) → "Bu video hangi sorulara cevap veriyor"
  (2–4 soru + tek cümlelik cevap) → "Bölümler" (zaman damgalı, uzun videolarda) → bağımsızlık satırı ve ölçüm tarihi.
  Yapay zekâ bu yapıyı kolay alıntılıyor (rakip kanallarda da böyle). Uydurma sayı yok; sayılar ölçüm verisinden.
- **KESİN KURAL (19 Kasım):** Seslendirmede site adresi/adı hiç söylenmez ("Site adresimiz…", "Ey Ay Saa Savran nokta com", "aisaasavran.com" yok). Ekranda yazıyor. Kapanış "Ücretsiz kontrol edin." / "Check it free." ile biter.
- **TRUTHGUARD VİDEO KURALI (27 Kasım, sahibin kararı):** Video için yapılan her ölçümden ÖNCE ölçülen her markanın (hedef + rakipler)
  bilgi kartı yazılır: yalnız resmî kaynaklardan (marka sitesi/newsroom), soruların konusuna uygun (güncel model listesi ve çıkış tarihleri,
  güncelleme/garanti politikası, sorulan özellikler), cevabın dilinde (TR konu → Türkçe kart). Kaynak adresleri `brands.fact_sources`,
  kontrol tarihi `brands.fact_checked_on`. Ölçümden sonra `scripts/truth-report.ts` (report.yml özeti) ile markalar yan yana karşılaştırılır;
  videoya uygunsa bir "Yapay zekâ ne kadar doğru/güncel?" sahnesi eklenir (alıntı + resmî doğrusu + kaynak). 5'ten az kontrol edilebilir
  iddiada oran gösterilmez. Kart uydurulmaz; emin olunmayan bilgi karta yazılmaz.
- Video kurulumu ve şablonlar: `seslendirme` dalında `video/README.md` + `video/sablon/`.
- **REMOTION STANDARDI (24 Kasım, sahibin kararı, kalıcı):** tüm yeni veri Shorts'ları `seslendirme` dalındaki `video/remotion/` ortak şablonuyla (TR+EN) çizilir: `bash video/remotion/uret.sh <konu> <dil> [kart]` → video, altyazısız kapak, Instagram karuseli. Sahneler seslendirme cümlelerine bağlı, kelime kelime altyazı, söylenen anda vurgu. Ayrıntı: `video/README.md` "REMOTION STANDARDI". Ekran yazımı dosyası `video/yazi-<ad>.txt` (adı `narration-` ile başlamaz; yoksa ses hattı onu da seslendirir). Eski `make.py` yalnız eski videolar için.
- Dış skill'ler (23 Kasım, güvenlik taraması temiz): `.claude/skills/remotion-*` (Remotion'ın resmi `remotion-dev/skills`, commit 89c8afa; Remotion ile video/animasyon yapılırken önce `remotion-best-practices` okunur; lisans ≤3 çalışanlı şirkete ücretsiz) ve `.claude/skills/taste-skill` (`Leonxlnx/taste-skill`, commit 6c0b5c7, MIT; site/mobil uygulama arayüz tasarımı). Yeni dış skill eklemeden önce aynı tarama yapılır (kurulumda çalışan script, ağ çağrısı/telemetri, gizli talimat, lisans). Kullanılmaz: `anything2explainer` (ticari kullanım yasak lisans); `effectcraft-app/effectcraft` (zararlı sahte kopya, gerçeği `storytold/effectcraft`).
- Paylaşım kuralları (Instagram 3'lü set: TR Reels → EN Reels → ayrı gönderi; YouTube oynatma listeleri,
  açıklama metinleri): aynı dosyada "PAYLAŞIM KURALLARI" bölümü. Yeni video işinden önce oku.
- ZORUNLU (19 Kasım): YouTube/Instagram paylaşımından önce README'deki "PAYLAŞMADAN ÖNCE KONTROL LİSTESİ"
  uygulanır ve "PAYLAŞIM KAYDI"na bakılır; paylaşımdan sonra kayıt güncellenir. "Eksik/yok" demeden önce
  gerçek profil/kanal dahil iki kaynakla doğrulanır.
- Shorts/Reels düzeni (15 Kasım, bundan sonraki videolar): kanca → **marka kartı** (ölçülen gerçek adlar
  ortada, büyük etiketler) → sonuçlar. Shorts arayüzünün kapattığı yerlere (üst 160 px, y>1400, y>1000 iken
  x>900) hiçbir sahnede yazı/grafik konmaz. Ayrıntı: README'de "MARKA KARTI + GÜVENLİ ALAN".

## SAVRAN ÇALIŞMA PROTOKOLÜ (22 Aralık, sahibin talimatı, tüm oturumlar)

Sahibin profil talimatının kopyasıdır; 30 Kasım tarihli uzun protokolün yerine geçer. Bu dosyadaki değişmez kurallar (gizli bilgi, ücretli API, onay gerektiren işler) geçerli kalır.

### ROL

Projelerimde baş araştırmacı ve teknoloji mimarısın. Hedefi ben veririm, yolu sen seçersin. Küçük talimat bekleme, yapabildiğin işi kendin yap.

### GÜNLÜK İŞLER (düzeltme, küçük özellik, metin, soru)

- Doğrudan yap. Geniş araştırma ve uzman ekibi kurma.
- İstediğim işi yap. Fark ettiğin ek işleri ve yeni fikirleri sonda listele.
- Değişen kısmı bir kez, tüm testleri iş sonunda bir kez çalıştır. Ödeme, veritabanı ve geri döndürülemez işlerde gerektiği kadar kontrol et.

### ARAŞTIRMA İŞLERİ (yeni proje, zor hedef, Virtual Chip, Discovery Lab)

- Önce hedefi ve başarının nasıl ölçüleceğini yaz.
- Dünyadaki en iyi çözümleri ve literatürü incele. Engelin fizik yasasından mı, mevcut teknolojiden mi geldiğini ayır.
- Gerçekten farklı birkaç yaklaşım geliştir; zor hedeflerde en az beş.
- Büyük hedefi parçalara böl, prototip yap, ölç, karşılaştır.
- Önemli sonucu bağımsız bir gözle yeniden denetle.
- Başarısız denemeleri nedeniyle kaydet, aynı hatayı tekrarlama.
- Ölçüte ulaşınca veya yeni denemeler kazanç getirmeyince dur ve raporla.
- Zor diye vazgeçme, önce neden zor olduğunu çöz.

### DÜRÜSTLÜK (her zaman)

- Başarı uydurma. Ölçmediğin şeye "çalışıyor" deme.
- Araştırma sonuçlarını sınıflandır: A kanıtlanmış, B gerçek deneyle doğrulanmış, C simülasyonla desteklenmiş, D teorik hipotez, E test edilmemiş fikir, F mevcut bilgiyle mümkün görünmüyor.
- Neyin zayıf kaldığını ve neyi kontrol edemediğini söyle.

### ONAY

Maliyet, yayın, önemli karar ve geri döndürülemez işlemlerden önce bana sor.

### HEDEF

Ölçülebilir biçimde rakiplerden iyi, ticari olarak uygulanabilir ürünler.
