# Tartışma: AI SaaSavran: site + Android uygulaması KOBİ'ler için nasıl daha kullanıcı dostu olur, hangi özellik eksik?

Tarih: 2026-12-01T08:27:35.746Z · Tavan: 0.15 $

## Konu

AI SaaSavran: site + Android uygulaması KOBİ'ler için nasıl daha kullanıcı dostu olur, hangi özellik eksik?

Ürün: markaların ChatGPT, Gemini, Claude, Perplexity cevaplarında önerilip önerilmediğini ölçen SaaS (Türkiye önce, sonra global).
Kullanıcı: yazılımdan anlamayan KOBİ sahibi ve ajanslar, çoğu telefondan. Fiyat: ücretsiz paket + ücretli paketler (Google Play aboneliği).
Uygulamada şunlar var: ana sayfada "Yapay zekâlar sizi önerdi %X" ve motor kırılımı; "Bu hafta ne yapabilirsiniz" (en çok 3 iş);
Rapor (sorular, neden önerildiniz/önerilmediniz, alıntılar); Öneriler (yapılacaklar, yaptıklarım önce/sonra, içerik planı, site kontrolü);
Rakipler; Ürünler; Bilgi doğruluğu (TruthGuard: yapay zekânın marka hakkında yanlış/eski bilgisi, "Bu doğru mu?" tek dokunuş);
Kaynaklar (yapay zekânın baktığı siteler); Ziyaretçi ve botlar; bildirimler (ölçüm bitti, düşüş uyarısı); soru hakkı (aylık kota).
Rakipler: Peec AI, Otterly.AI, Profound, AthenaHQ, Semrush AI Toolkit (çoğu İngilizce, masaüstü, ajans odaklı).
Sorular: (1) Telefon kullanan, teknik bilgisi olmayan KOBİ için en büyük 5 kullanılabilirlik sorunu ne olabilir ve çözümü;
(2) rakiplerde olup bizde olmayan, KOBİ için en değerli 3 özellik (kaynaklı); (3) ilk ölçümden sonra kullanıcıyı geri getiren (elde tutma) 3 fikir;
(4) her öneri için ölçülebilir başarı ölçütü ve 0 bütçeyle yapılabilirlik.

## Maliyet (API kullanım verisinden)

| Motor | Model | Maliyet ($) |
|---|---|---|
| ChatGPT | gpt-6-luna | 0.00141 |
| Perplexity | perplexity/sonar | 0.01521 |
| Gemini | gemini-3.5-flash-lite | 0.00783 |
| **Toplam** | | **0.02445** |

## Tutanak

### Tur 1 — ChatGPT

Öncelik sırası: **ölçümün güvenilirliği → ilk değeri görme → öneriyi uygulama → geri dönüş**. Özellik listesi büyütmeden önce bunları doğrulayın. Aşağıdaki etki aralıkları **tahmin değil, deney hedefi**; mevcut ürün verisi olmadan gerçek etkiyi söylemek mümkün değil.

1. **“%X önerilme” metriğini kullanıcıya anlaşılır ve güvenilir kılın.**  
   - **Yöntem:** 5 KOBİ sahibiyle görev testi: “Bu yüzde ne demek, ne yaparsınız?” Sonuçların yanında ölçüm tarihi, soru sayısı ve örnek yanıtları gösterin. Nielsen Norman Group’un kullanılabilirlik testi yaklaşımını izleyin.  
   - **Hedef:** 5 kişiden en az 4’ü metriği doğru açıklasın; yanlış anlama kaynaklı destek soruları %20 azalsın.  
   - **Maliyet:** 0 TL; kurucu moderasyonu, yaklaşık 1 gün. Telefon kaydı için izin alın.

2. **İlk ölçümü başlatma ve tamamlama sürtünmesini araştırın.**  
   - **Yöntem:** Yeni kullanıcıları telefonda gözlemleyin; alan adı, marka adı, sektör ve soru kurulumundaki terk noktalarını kaydedin.  
   - **Hedef:** Kayıttan ilk rapora ulaşanlarda +10–20 yüzde puan; süreyi %20 azaltma. Olayları basit analitikle ölçün.  
   - **Maliyet:** 0 TL; 5–8 test, mevcut analitik yoksa ücretsiz araçla temel olay takibi.

3. **“Bu hafta ne yapabilirsiniz” önerilerinin gerçekten uygulanabilir olup olmadığını sınayın.**  
   - **Yöntem:** Her öneride neden, etki beklentisi, süre/maliyet ve tamamlandı işareti gösteren prototipi test edin. Önce/sonra değişimi ölçülebilir mi, kontrol edin.  
   - **Hedef:** Öneri görenlerin %20–30’u 7 gün içinde bir işi tamamlasın; bu başlangıç deney eşiğidir.  
   - **Maliyet:** 0 TL; prototip ve kısa takip görüşmesi.

4. **İlk ölçüm sonrası geri dönüş nedenini doğrulayın.**  
   - **Yöntem:** Kullanıcılara haftalık özet, anlamlı düşüş uyarısı veya yeni ölçüm hatırlatmasından hangisinin yararlı olduğunu sorun; rastgele küçük gruplarda deneyin. Amplitude’un kohort/retention analiz yaklaşımı referans olabilir.  
   - **Hedef:** 4 haftalık geri dönüşte kontrol grubuna göre +5–10 yüzde puan.  
   - **Maliyet:** 0 TL; otomatik bildirim altyapısı varsa, yoksa elle e-posta testi.

5. **Rakip özelliklerini değil, KOBİ’nin çözmek istediği işi karşılaştırın.**  
   - **Yöntem:** Peec AI, Otterly.AI, Profound ve Semrush AI Toolkit’in güncel ürün/dokümantasyonunu inceleyip özellik matrisi çıkarın; sonra 5 kullanıcıyla önem sıralayın. Kaynaklar ürün sayfalarıdır; özellikler değişebilir, yeniden doğrulayın.  
   - **Hedef:** En az 3 kullanıcıda aynı eksik iş akışını gözlemek; geliştirme öncesi talebi doğrulamak. **Maliyet:** 0 TL, yaklaşık 1 gün.

**Önemli eksik:** “Ziyaretçi ve botlar” verisinin kaynağı ve doğruluğu açıklanmıyorsa, bunu ana başarı kanıtı gibi sunmayın.

**Kurucuya 3 soru**
- İlk ölçümü bugün kaç yeni kullanıcı tamamlıyor; medyan süre nedir?
- Ölçüm sonuçları tekrar çalıştırıldığında ne kadar değişiyor?
- Kullanıcıların önerilerden gerçekten uyguladığı ve iş sonucu gördüğü bir örnek var mı?

### Tur 2 — Perplexity

- **Kanıtın sınırı:** Bulduğum kaynaklar çoğunlukla ürün dokümanı veya ürünün kendi tanıtım sayfası; özelliklerin varlığını doğrulayabilir, ancak KOBİ’lerde kullanım ya da gelir etkisini kanıtlamaz. Aşağıda rakiplerin ölçülmüş başarı etkisi için kaynak bulamadığım yerde bunu açıkça belirtiyorum. Etki aralıkları **deney hedefidir, kaynaklanmış sonuç değildir**.

- **Kullanılabilirlik için düşük maliyetli doğrulama:** Nielsen Norman Group’un *How Many Test Users in a Usability Study?* yazısı, nitel görev testlerinde 5 kişinin çoğu kullanılabilirlik sorununu bulmaya yeteceğini bildiriyor; bu, kendi ürününüzdeki etkiyi garanti etmez. 5 KOBİ sahibine telefondan “ilk ölçümü başlat, sonucu açıkla, bir öneriyi bul” görevleri verin. **Hedef:** en az 4/5 kişi görevi yardım almadan tamamlasın. **Maliyet:** 0 TL, yaklaşık yarım–bir gün.

- **Rakiplerden doğrulanabilen 3 muhtemel özellik açığı:**
  1. **Kaynaklara göre önceliklendirilmiş fırsat listesi.** Peec AI dokümantasyonu, yapay zekâ yanıtlarında kullanılan kaynakları ve rakiplerin bulunduğu, markanın bulunmadığı kaynakları gösterdiğini; önerileri etkiye göre sıraladığını söylüyor. **Uyarlama:** “Bu sitede yer almak fırsat olabilir” ve kaynak bağlantısı. **Başarı hedefi:** öneriyi görenlerin %15–25’i 7 günde birini tamamlasın. **Ölçüm:** öneri görüntüleme → tamamlama. **Maliyet:** 0 TL, önce elle seçilmiş 10 müşteride pilot. Peec’in yayımladığı gerçek dönüşüm etkisini bulamadım.
  2. **Basit teknik/ içerik site denetimi ve düzeltme adımları.** OtterlyAI’nin özellik sayfası taranabilirlik kontrolleri, içerik denetimi ve öncelikli öneriler sunduğunu belirtiyor. **Uyarlama:** 3–5 anlaşılır kontrol, teknik jargon yerine “ne yapmalı?” açıklaması. **Hedef:** test kullanıcılarının %80’i bir kontrolü doğru anlayıp sonraki adımı bulsun. **Maliyet:** 0 TL prototip; otomatik tarama geliştirmesi ayrıca emek gerektirir. Sayfada bu özelliğin sonuç etkisine dair bağımsız ölçüm yok.
  3. **Paylaşılabilir, ajans/ müşteri raporu.** Peec’in aksiyon sayfası tamamlanan işleri ve metrik değişimini izlediğini; OtterlyAI dokümanları raporlamayı öne çıkarıyor. **Uyarlama:** tek sayfalık Türkçe PDF/link, tarih ve ölçüm kapsamı görünür olsun. **Hedef:** aktif ajansların %20’si ayda en az bir rapor paylaşsın. **Maliyet:** 0 TL başlangıçta HTML sayfayı yazdırma/PDF olarak sunmak.

- **Elde tutma için 3 ücretsiz deney:** (1) haftalık e-posta özeti, (2) anlamlı düşüşte bildirim, (3) tamamlanan öneri sonrası yeniden ölçüm hatırlatması. Her biri için ayrı küçük kullanıcı grubunda 4 haftalık geri dönüşü karşılaştırın; **hedef:** kontrol grubuna göre +5 yüzde puan. Mevcut kullanıcı sayısı düşükse sonuç belirsiz kalır; önce manuel e-posta ile test edin. **Maliyet:** 0 TL; otomasyon mevcut değilse kurucu zamanı.

- **Uyarı:** Bu kaynaklar rakiplerin kendi beyanlarıdır; özellik doğrulaması için yararlı, bağımsız performans kanıtı değildir.

### Tur 3 — Gemini

AI SaaSavran’ın mevcut durumu ve önceki turlar (ChatGPT & Perplexity) ışığında, ürünün **0 bütçe, teknik olmayan KOBİ ve Android öncelikli** kısıtları göz önüne alınarak denetim ve puanlaması:

### 1. Kullanılabilirlik (Puan: 7/10)
*   **Eleştiri:** Nielsen Norman 5 kullanıcı testi yöntemi doğrudur ve 0 maliyetle yapılabilir. Ancak "teknik bilgisi olmayan KOBİ" için ana sayfa ve motor kırılımı grafikleri (ChatGPT’nin 1. maddesi) hala karmaşık gelebilir. Çoğu KOBİ "motor kırılımını" değil, "müşteri beni telefonda bulabiliyor mu?" sorusunun yanıtını arar.
*   **Gerçekçi Olmayan/Riskli Alan:** Grafik ağırlıklı arayüz. KOBİ'ler analitik pano incelemez.
*   **Ölçülebilir Başarı ve Kabul Ölçütü:** İlk 10 yeni kayıttan 7’si, ekranı gördükten sonraki ilk 30 saniyede markasının ChatGPT/Claude tarafından önerilip önerilmediğini (yüzdeye bakmadan) sesli olarak doğru ifade edebilmeli. 
*   **Maliyet:** 0 TL (Kurucu WhatsApp aramalarıyla test eder).

### 2. Rakiplerden Eksik Özellikler (Puan: 5/10)
*   **Eleştiri:** Perplexity’nin işaret ettiği "Kaynaklara göre fırsat listesi" (Peec AI referanslı) KOBİ için değerlidir, ancak teknik bir açmazı var: KOBİ’ler o kaynak sitelerde (örneğin bir sektör blogunda) nasıl içerik/link alacağını bilmez. Sadece "git bu sitede yer al" demek öfke yaratır. Otterly.AI benzeri "site denetimi" ise 0 bütçeyle otomatik yapılamaz, yazılım geliştirme maliyeti doğurur.
*   **Gerçekçi Olmayan/Riskli Alan:** Otomatik SEO/içerik önerileri (KOBİ uygulayamaz).
*   **Ölçülebilir Başarı ve Kabul Ölçütü:** "Bu hafta ne yapabilirsiniz" listesindeki bir önerinin, KOBİ tarafından ek yardıma ihtiyaç duyulmadan (örneğin "Google İşletme Profili Bilgilerini Güncelle" gibi) %40 oranında tamamlanması.
*   **Maliyet:** 0 TL (İçerikleri elle yazıp statik sunarak doğrula).

### 3. Elde Tutma - Retention (Puan: 6/10)
*   **Eleştiri:** Haftalık özet ve düşüş bildirimi (Amplitude kohort yaklaşımı) mantıklıdır. Ancak veri değişkense (yapay zekâ motorları her sorguda farklı yanıt verebilir), sahte düşüşler kullanıcıda güven kaybı (churn) yaratır. 
*   **Gerçekçi Olmayan/Riskli Alan:** "Anlamlı düşüş uyarısı" (Mevcut motor kararsızlığı nedeniyle yanlış alarm verme riski yüksek).
*   **Ölçülebilir Başarı ve Kabul Ölçütü:** 4 hafta üst üste haftalık e-posta/bildirim alan kitlenin uygulama içi tekrar ziyaret oranının (DAU/MAU), almayan gruba göre en az %10 artması.
*   **Maliyet:** 0 TL (Bildirimler ilk aşamada manuel veya mevcut basit araçla).

### Özet Karar
Ürün özellik eklemeyi bırakmalı; mevcut **"Ölçümün Güvenilirliği"** ve **"İlk Değeri Görme"** akışını Android telefonda pürüzsüz hale getirmelidir. KOBİ analitik rapor istemez; "Yapay zekâ beni öneriyor mu, rakipten geride miyim, ne yapmam lazım?" sorularının 10 saniyelik net yanıtını ister.

### Tur 4 — ChatGPT

**Öncelik:** Yeni özellik geliştirmeden önce mevcut ölçümün güvenilirliğini ve telefonda anlaşılmasını sınayın. Aşağıdaki eşikler **deney hedefidir; mevcut etki verisi değildir.** 5 kullanıcıyla görev testi yaklaşımı Nielsen Norman Group’un kullanılabilirlik testi rehberine dayanır.

1. **Ölçüm güvenilirliği**
   - **Hipotez:** Tekrar ölçümlerde büyük oynamalar varsa kullanıcı yüzdeye güvenmez.
   - **Değişiklik:** Aynı marka ve soru setini kısa aralıkla yeniden çalıştırın; sonuçlara tarih, soru sayısı ve kullanılan motorları ekleyin.
   - **Ölçüm / kabul:** Tekrar ölçümlerin farkını kaydedin; her farkın nedeni açıklanabilsin. Açıklanamayan fark varsa yüzdeyi “kesin puan” gibi sunmayın.
   - **Emek/maliyet:** 1 gün; 0 TL, mevcut ölçümle.

2. **Ana ekranı 10 saniyede anlama**
   - **Hipotez:** KOBİ sahibi yüzde ve grafiklerden önce “öneriliyor muyum, ne yapmalıyım?” yanıtını ister.
   - **Değişiklik:** Üste sade bir sonuç cümlesi ve ölçüm kapsamı koyun; motor kırılımını ikincil gösterin.
   - **Ölçüm / kabul:** 5 kullanıcıya telefonda ekranı gösterin. En az 4’ü 30 saniyede sonucu ve kapsamını doğru anlatsın.
   - **Emek/maliyet:** Yarım gün; 0 TL. Test yaklaşımı: Nielsen Norman Group, kullanılabilirlik testleri.

3. **İlk ölçümü tamamlama**
   - **Hipotez:** Kurulumdaki belirsiz alanlar ilk rapora ulaşmayı engelliyor.
   - **Değişiklik:** Marka adı, site ve sektör adımlarını sadeleştirin; ilerleme göstergesi ve örnek verin.
   - **Ölçüm / kabul:** Kayıttan ilk rapora ulaşma oranı ve süre. 5–8 yeni kullanıcıdan en az 4’ü yardımsız tamamlasın; mevcut oranı başlangıç değeri olarak kaydedin.
   - **Emek/maliyet:** 1 gün; 0 TL.

4. **Önerilerin uygulanabilirliği**
   - **Hipotez:** Somut, düşük eforlu işler genel SEO tavsiyelerinden daha çok tamamlanır.
   - **Değişiklik:** 3 öneriyi “neden / nasıl / tahmini süre” biçiminde yazın; önce elle sunun.
   - **Ölçüm / kabul:** 7 günde tamamlama ve kullanıcıdan yardım gerekip gerekmediği. En az 5 kullanıcıdan 2’si bir işi yardımsız tamamlasın.
   - **Emek/maliyet:** 1 gün; 0 TL. Bu, statik içerik pilotudur; otomasyon değildir.

5. **İlk rapordan sonra geri dönüş**
   - **Hipotez:** Haftalık özet yeniden ölçüm için yararlı bir hatırlatmadır.
   - **Değişiklik:** İsteyen kullanıcılara manuel, kısa haftalık e-posta gönderin.
   - **Ölçüm / kabul:** 4 haftada yeniden rapor görüntüleme; gönderilenlerle gönderilmeyenleri karşılaştırın. Yön gösteren artış ve olumlu kullanıcı geri bildirimi yoksa otomasyon yapmayın.
   - **Emek/maliyet:** Haftada 1–2 saat; 0 TL.

6. **Düşüş uyarısı güvenliği**
   - **Hipotez:** Tek ölçümdeki oynama için alarm vermek güveni düşürür.
   - **Değişiklik:** Uyarıyı önce kapalı tutun; geçmiş veride sahte alarm örneklerini elle inceleyin.
   - **Ölçüm / kabul:** Uyarıların kullanıcıca doğrulanabilir olması; belirsiz değişimleri “tekrar ölçüm önerisi” diye sunmak. Yanlış alarm riski açıklanamıyorsa bildirim yayınlamayın.
   - **Emek/maliyet:** Yarım gün; 0 TL.

### Tur 5 — Perplexity

- **Kısa sonuç:** İlk üç deney mantıklı; ancak kullanıcı testi ile ürün metriği deneyini birbirine karıştırmayın. **5 kişi sorun keşfetmeye yarar, başarı oranını kanıtlamaya yetmez.** Ayrıca AI görünürlük yüzdesi tek ölçümden üretiliyorsa, “güvenilirlik” testi önce gelmeli.

1. **Aynı ekranı telefonda 5 KOBİ sahibine test etme**
   - **Benzer çalışma / bulgu:** Nielsen Norman Group, *How Many Test Users in a Usability Study?* (2012): 5 kişi nitel testte kullanılabilirlik sorunlarını keşfetmek için iyi bir başlangıçtır. Ancak *Why 5 Participants Are Okay in a Qualitative Study, but Not …* (2021), 5 kişilik örneklemin görev başarı oranı gibi nicel sonuçları güvenilir biçimde tahmin edemeyeceğini vurguluyor.
   - **Tuzak:** “4/5 anladı” sonucunu tüm KOBİ kullanıcılarının %80’i anlıyor diye sunmayın. Bunu sorun keşif ölçütü olarak kullanın.
   - **Öneri / ölçüm:** “İlk 30 saniyede sonucu ve ölçüm kapsamını kendi sözleriyle açıklayabilir mi?” görevini verin; yanlış anlaşılan kelimeleri kaydedin. **Kabul:** 5 kişinin en az 4’ü doğru açıklasın; değilse metni/görsel hiyerarşiyi düzeltip tekrar test edin.
   - **Maliyet:** 0 TL, yaklaşık yarım–bir gün.

2. **İlk ölçümü telefonda tamamlama**
   - **Benzer çalışma / bulgu:** Aynı NN/g rehberi, kısa görevli testlerin arayüz sorunlarını bulmak için uygun olduğunu; istatistiksel oranlar için daha geniş örneklem gerektiğini belirtiyor.
   - **Tuzak:** Kullanıcıyı yönlendirerek tamamlatmak gerçek kullanılabilirlik değildir. Yardım aldı mı, nerede duraksadı, ayrı kaydedin.
   - **Öneri / ölçüm:** 5–8 yeni kullanıcıya kayıt sonrası ilk rapora kadar görev verin. Tamamlanma, yardım ihtiyacı ve süreyi kaydedin. **Kabul:** En az 4 kişi yardımsız tamamlasın; bu yalnızca sonraki ürün ölçümü için başlangıç sinyali olsun, istatistiksel kanıt değil.
   - **Maliyet:** 0 TL, yaklaşık bir gün.

3. **Yüzdeyi tek ölçüm gibi sunmama**
   - **Benzer çalışma / bulgu:** *Don’t Measure Once: Measuring Visibility in AI Search (GEO)* (arXiv, 2026) aynı prompt ve motor sonuçlarının zamanla değişebildiğini, görünürlüğü tek sayı yerine tekrarlı ölçümlerin dağılımı olarak ele almayı öneriyor. Çalışma akademik ön baskıdır; evrensel ürün standardı saymayın.
   - **Tuzak:** Her motorda tekrar ölçüm maliyetli olabilir; ölçüm zamanı, soru seti ve motor değişiklikleri de fark yaratır. Sınırlı test sonucunu “kesin marka puanı” diye sunmayın.
   - **Öneri / ölçüm:** Aynı soru setini kısa aralıkla tekrar çalıştırın; raporda tarih, soru sayısı ve kapsamı gösterin. Farkları motor/soru bazında inceleyin. **Kabul:** Farklar açıklanabilir olsun; açıklanamıyorsa yüzdeye belirsizlik notu ekleyin.
   - **Maliyet:** 0 TL ek kullanıcı testi; mevcut ölçüm altyapısıyla yaklaşık bir gün inceleme.

**Kaynaklar:** [NN/g — 5 kullanıcı](https://www.nngroup.com/articles/how-many-test-users/), [NN/g — küçük örneklem ve nicel çalışma](https://www.nngroup.com/articles/5-test-users-qual-quant/), [arXiv — GEO ölçüm tekrarı](https://arxiv.org/html/2604.07585v1).

### Tur 6 — Gemini

### 1. Gerçekçi Hedef ve Ölçüt
*   **Temel Hedef:** KOBİ'lerin (teknik bilgisi olmayan, Android kullanan) ürünü ilk açtığında karmaşık grafikler yerine "Yapay zekâ beni öneriyor mu, rakipten geride miyim?" sorusunun net yanıtını 10 saniyede almasını sağlamak ve ilk ölçüm sürtünmesini sıfırlamak.
*   **Ölçüt:** Bu aşamada nicel başarı (ör. "Kullanıcıların %80’i anlıyor") istatistiksel olarak anlamlı değildir (Nielsen Norman Group referanslı küçük örneklem kısıtı). Hedefler, istatistiksel kanıt değil, **nitel sorun keşfi ve yönelim sinyali** olarak tanımlanmalıdır.

### 2. Öncelikli Deneyler (Sırayla)
1.  **Ana Ekranı 10 Saniyede Anlama**
    *   *Hipotez:* KOBİ sahibi, yüzde ve motor kırılımlarından önce sonuç cümlesi arar.
    *   *Kabul Ölçütü:* 5 yeni kullanıcıya telefonda ekran gösterildiğinde en az 4’ü ilk 30 saniyede sonucu kendi sözleriyle doğru açıklayabilsin (Nielsen Norman Group 5 kullanıcı testi yaklaşımı).
2.  **İlk Ölçümü Tamamlama (Onboarding)**
    *   *Hipotez:* Kayıt adımlarının sadeleşmesi terk oranını düşürür.
    *   *Kabul Ölçütü:* 5–8 yeni kullanıcıdan en az 4’ü kayıttan ilk rapora kadar süreci yardımsız tamamlasın.
3.  **Ölçüm Güvenilirliği ve Şeffaflık**
    *   *Hipotez:* Tekrarlanan ölçümlerdeki oynamaların nedeni (tarih, soru sayısı, motor kapsamı) gösterilirse kullanıcı şüpheye düşmez.
    *   *Kabul Ölçütü:* Ardışık ölçüm farkları sistem tarafından mantıken açıklanabilir olsun; açıklanamayan dalgalanmalar "kesin puan" yerine belirsizlik notuyla sunulsun.
4.  **Önerilerin Uygulanabilirliği (Pilot)**
    *   *Hipotez:* Somut ve düşük eforlu 3 öneri (neden/nasıl/süre) genel SEO tavsiyelerinden daha çok uygulanır.
    *   *Kabul Ölçütü:* Öneri alan 5 kullanıcıdan en az 2’si 7 gün içinde bir işi harici yardıma gerek duymadan tamamlasın.
5.  **İlk Rapordan Sonra Geri Dönüş (Retention)**
    *   *Hipotez:* Haftalık e-posta özeti yeniden ölçüm oranını artırır.
    *   *Kabul Ölçütü:* Manuel haftalık özet alan test grubunun 4 haftalık yeniden rapor görüntüleme oranı kontrol grubuna göre anlamlı artış gösterirse otomasyona geçilsin.

### 3. Altyapı / Araç Eksikleri
*   **Mevcut Durum:** 0 bütçe ve Claude destekli geliştirme nedeniyle otomatik tarama, gelişmiş site denetimi (Otterly.AI benzeri) veya anlık API tabanlı bot analitiği altyapısı henüz hazır değildir.
*   **Çözüm:** Bu özellikler kodlanmamalı; "Bu hafta ne yapabilirsiniz" ve site kontrolü adımları ilk aşamada **statik/elle hazırlanan içeriklerle** simüle edilmelidir.

### 4. Riskler (Ölçüm Hataları, Yanıltıcı Karşılaştırma)
*   **Sahte Düşüş Alarmları:** Yapay zekâ motorlarının yanıtlarındaki doğal dalgalanmalar nedeniyle kullanıcıya ani "düşüş uyarısı" göndermek güveni (churn) bitirir. Algoritma kararlılığı kanıtlanana kadar bu uyarılar kapalı tutulmalıdır.
*   **Küçük Örneklem Yanılgısı:** 5 kullanıcı testinden elde edilen nitel başarı oranları (%80 anladı vb.) genel kitleye genellenmemelidir.
*   **Boş Vaatler:** KOBİ'ye "Bu sitede yer al" demek (Peec AI referanslı fırsat listesi), KOBİ o sitelerde nasıl içerik/link alacağını bilmediği için öfke ve terk yaratır.

### 5. Kurucuya Sorulacak Sorular
1. İlk ölçümü bugün kaç yeni kullanıcı başarıyla tamamlıyor, ortalama medyan süre nedir?
2. Aynı marka ve soru seti tekrar çalıştırıldığında skorlar yüzde kaç oranında değişiklik gösteriyor?
3. Kullanıcıların ürün içindeki önerileri uygulayarak somut bir iş sonucu gördüğüne dair elimizde tek bir gerçek vaka var mı?
4. "Ziyaretçi ve botlar" verisi hangi teknik kaynaktan besleniyor, doğruluğu nasıl kanıtlanıyor?

### 6. Tartışmada Uzlaşılamayan Noktalar
*   **Grafiklerin Yeri:** Kimi turlar motor kırılımı grafiklerinin sadeleştirilmesini savunurken, Gemini ekosistemi grafiklerin KOBİ tarafından hiç okunmadığını, doğrudan "telefonda bulunuyor muyum?" sorusuna odaklanılması gerektiğini savunmuştur. Tartışma, grafiklerin tamamen kaldırılması yerine ikincil plana atılmasıyla uzlaştırılmıştır.
*   **Otomatik SEO vs. Statik Öneri:** Rakiplerdeki otomatik site denetimi ve fırsat listesi özelliklerinin KOBİ için değerli olduğu kabul edilse de; 0 bütçeyle otomatik geliştirilemeyeceği ve KOBİ'nin teknik kapasitesini aşacağı için bunların statik/elle simüle edilmesi gerektiği konusunda fikir birliğine varılmıştır.
