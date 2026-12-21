# App Store sayfası ve formlar (iPhone)

Google Play metninden farklı: ilk iPhone sürümünde telefon bildirimi ve ek soru paketi YOK, yazılmaz. Başka mağaza/platform adı geçmez (2.3.10).
Uydurma rakam, puan, yorum yok. Durum kontrolü: `apple-ayar-kontrol.yml` (yalnız okur).

## Türkçe (tr, ana dil)
**Ad** (en çok 30): `SaaSavran: YZ Görünürlüğü`
**Alt başlık** (en çok 30): `Yapay zekâ sizi öneriyor mu?`
**Anahtar kelimeler** (en çok 100 bayt, Türkçe harf 2 bayt; marka adı yazılmaz, 2.3.7):
```
yapay zeka,görünürlük,işletme,marka,ölçüm,geo,seo,pazarlama,rapor,müşteri,analiz,ajans
```
**Açıklama:**
```
Müşterileriniz artık "Antalya'da en iyi döner nerede?" gibi soruları yapay zekâlara soruyor. SaaSavran, işletmenizin bu cevaplarda geçip geçmediğini ve önerilip önerilmediğini ölçer.

Neler yaparsınız
• Müşterilerinizin soracağı soruları yazın; ChatGPT, Gemini, Claude ve Perplexity'ye sorarız.
• Kaç cevapta önerildiğinizi, adınızın geçtiğini ya da hiç geçmediğini görün.
• Önerilmediğiniz sorularda yapay zekâların cevabını ve hangi sitelere baktığını okuyun.
• Ürünlerinizin önerilip önerilmediğini ve doğru anlatılıp anlatılmadığını kontrol edin.
• Yapay zekâların işletmeniz hakkında yanlış söylediklerini (adres, saat, fiyat) yakalayın.
• Size özel önerileri adım adım uygulayın; sonucu önce/sonra ölçümüyle görün.

Paketler (aylık abonelik)
Hesap açıp sorularınızı hazırlamak için ödeme gerekmez; ölçüm için paket gerekir.
ChatGPT, Gemini, Claude ve Perplexity'den paketinizin izin verdiği kadarını seçersiniz; canlı web aramasıyla cevap verirler. Her hafta otomatik ölçüm yapılır, yanıt hakkınız varsa istediğiniz zaman siz de başlatırsınız. Haftalık ölçüm, canlı web araması ve ürün kontrolü abonelik gerektirir. Ödeme Apple hesabınızdan alınır, dönem bitmeden en az 24 saat önce kapatılmazsa her ay yenilenir. Ayarlar → adınız → Abonelikler'den yönetebilirsiniz.

Sonuçlar yapay zekâların geliştirici servislerinden alınır ve aynı sağlayıcının uygulamasında gördüğünüz cevaptan farklı olabilir. Yapay zekâ cevapları her soruşta değişebilir; her sonucu bir güven puanıyla gösteririz.

ChatGPT, Gemini, Claude ve Perplexity sahiplerinin ticari markalarıdır; SaaSavran bağımsızdır ve bu şirketlerle bağlantılı değildir.

Kullanım koşulları: https://aisaasavran.com/kosullar
Gizlilik: https://aisaasavran.com/gizlilik
```
**Destek adresi:** `https://aisaasavran.com/tr/sss/` · **Gizlilik adresi:** `https://aisaasavran.com/gizlilik`
**Kategori:** İş (Business) · **Telif:** `2026 Ramazan Savran`

## Abonelikler (grup "AI SaaSavran")
| Kimlik | Ad | Açıklama (en çok 55) |
|---|---|---|
| `bronz` | Bronz (2.099,99 TL) | 1 marka, seçtiğiniz 2 yapay zekâ, ayda 175 yanıt |
| `gumus` | Gümüş | 1 marka, seçtiğiniz 3 yapay zekâ, ayda 800 yanıt |
| `altin` | Altın | 3 marka, 4 yapay zekâ, ayda 1.600 yanıt |
| `platin` | Platin | 5 marka, 4 yapay zekâ, ayda 2.800 yanıt |
Her biri için gerekli: Türkçe ad + açıklama, fiyat, ülke, Paketler ekranının görüntüsü. İlk abonelikler uygulama sürümüyle birlikte incelemeye eklenir.

## App Privacy (hepsi hesaba bağlı, izleme yok, amaç: uygulama işlevi)
E-posta adresi · Ad · Kullanıcı kimliği · Diğer kullanıcı içeriği (marka, sorular) · Satın alma geçmişi.
`web/ios/App/App/PrivacyInfo.xcprivacy` ile aynı tutulur. Bildirim eklenirse cihaz kimliği de eklenir.

## İnceleme notu (İngilizce)
```
The app measures how often a business is mentioned and recommended in AI assistants' answers.
Sign in with the demo account below (Sign-In → email and password). It already contains real measurement results.
- Third-party AI consent (5.1.2(i)): shown on first launch before any data is entered.
- Sign in with Apple: shown above Google on the sign-in screen.
- Subscriptions: More → Plan (Diğer → Paket). Four monthly plans: Bronze, Silver, Gold, Platinum. Restore Purchases is at the bottom.
- Account deletion: More → My account → Account and data (Diğer → Hesabım → Hesap ve veriler).
- Language can be switched to English in More → My account → Language.
```
İnceleme hesabı Apple'a özel açılır: mevcut `inceleme@` alanının adı "Google Play inceleme" ve ekranda görünür (2.3.10). Alan **işletme** türünde ve
ücretsiz pakette olmalı: elle Gümüş verilen alanda Paket ekranı "başka platformdan alındı" der ve abonelikleri gizler; Apple satın almayı deneyemez (2.1(b)).
