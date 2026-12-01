# Tartışma: AI SaaSavran TruthGuard: yapay zekâ cevaplarındaki marka iddialarını doğrulama — iddiaların %85'i "doğrulanamadı" kalıyor, nasıl düşürülür?

Tarih: 2026-12-01T08:07:52.152Z · Tavan: 0.15 $

## Konu

AI SaaSavran TruthGuard: yapay zekâ cevaplarındaki marka iddialarını doğrulama — iddiaların %85'i "doğrulanamadı" kalıyor, nasıl düşürülür?

Ürün: markaların ChatGPT/Gemini/Claude/Perplexity cevaplarında nasıl anlatıldığını ölçen SaaS (Türkiye, KOBİ ve markalar).
TruthGuard şu an: marka sahibi serbest metin "doğru bilgi kartı" yazar (en çok 5000 karakter). Her cevaptan küçük bir LLM en çok 8 somut
iddia çıkarır, karta göre doğru / yanlış / eski bilgi / doğrulanamadı der; her iddia cevaptan birebir alıntıyla gelir (alıntı cevapta yoksa atılır).
Gerçek veri (466 kontrol, 10 marka): 1.561 iddia; 1.324'ü (%85) doğrulanamadı, 14 yanlış, birkaç eski bilgi.
Bulunan hatalar: kartla aynı sayıyı söyleyen iddia "yanlış" işaretlendi (50 saat = 50 saat); "iPhone 15 Pro önceki nesildir" (doğru) "eski bilgi" işaretlendi;
aynı hata farklı cümlelerle tekrar "yeni yanlış" sayıldı.
Kısıtlar: bütçe çok düşük (müşteri başına ayda birkaç sent ek LLM maliyeti), marka sahipleri yazılımdan anlamayan KOBİ'ler ve telefondan kullanıyor.
Sorular: (1) doğrulanamayan oranını düşürmek için en etkili 3 yöntem (ör. markanın kendi sitesinden kanıt, kartı yapılandırılmış alanlara bölme,
kullanıcıya "bu doğru mu?" diye tek dokunuşla sorma); (2) yanlış alarmı azaltmak için ucuz doğrulama yöntemi; (3) literatürde iddia doğrulama
(claim verification, FEVER, SAFE, FActScore vb.) bu ürüne nasıl uyarlanır; (4) ölçülebilir başarı ölçütü ve deney planı.

## Maliyet (API kullanım verisinden)

| Motor | Model | Maliyet ($) |
|---|---|---|
| ChatGPT | gpt-6-luna | 0.00155 |
| Perplexity | perplexity/sonar | 0.01547 |
| Gemini | gemini-3.5-flash-lite | 0.00802 |
| **Toplam** | | **0.02504** |

## Tutanak

### Tur 1 — ChatGPT

- **Önce önemli uyumsuzluk:** Verilen TruthGuard tanımı bir SaaS ürününü anlatıyor; çip, hash işlemi, RTL veya mevcut alan/zamanlama/enerji ölçümü yok. Bu nedenle **nJ/hash** ve **MH/s/mm²** hesaplamak ya da iyileştirme önceliği vermek mümkün değil. Bu ölçüler için en azından hash algoritması, RTL, saat/işlem hedefi ve bir **SYNTH:sky130** ya da **PNR:sky130** başlangıç sonucu gerekir.
- TruthGuard için aşağıdaki yüzdeler **kanıtlanmış sonuç değil, deney hipotezidir**. Başarıyı aynı etiketli veri kümesinde doğrulanamayan iddia oranı ve yanlış alarm oranıyla ölçün.

**TruthGuard için en umut verici 5 araştırma yönü:**
1. **Markanın sitesinden kanıt getirme (RAG):** Kartı site sayfaları, ürün ve SSS içerikleriyle destekleyin; iddia başına kaynak ve güncellik tarihi saklayın. Hipotez: doğrulanamayanlarda **%10–25 göreli düşüş**. Lewis ve ark., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (2020). Kabul: düşüş, insan değerlendirmesinde yanlış alarm artışı olmadan.
2. **Kartı yapılandırılmış, telefona uygun alanlara bölme:** Ürün, özellik/değer/birim, geçerlilik tarihi ve kaynak; serbest metin de kabul edilsin. Hipotez: **%5–15 göreli düşüş**. Kabul: aynı sayı/değer örneklerinde yanlış etiketler belirgin biçimde azalmalı.
3. **“Doğrulanamadı” için kanıt arama ve abstention eşiği:** Yeterli kanıt yoksa hüküm vermeyin; her kararı alıntı ve kaynakla destekleyin. FEVER, *Fact Extraction and VERification* (Thorne ve ark., 2018). Hipotez: doğrulanabilir iddialarda **%5–15 göreli düşüş**; kabul: yanlış alarm yükselmemeli.
4. **Yanlış/eski ayrımında zaman ve karşılaştırma mantığı:** “Önceki nesildir” gibi ilişkisel iddiaları, salt eski ürün olmasına göre sınıflandırmayın. Hipotez: bu hata sınıfında **%30–60 daha az yanlış alarm**. Kabul: uzman etiketleriyle ayrı ölçüm.
5. **Tek dokunuşla kullanıcı doğrulaması ve tekrar birleştirme:** “Doğru mu?” geri bildirimini yapılandırılmış kayda dönüştürün; eşdeğer tekrarları tek hata olarak gruplayın. Hipotez: yinelenen hata sayımında **%20–50 düşüş**. FActScore (Min ve ark., 2023) atomik iddia yaklaşımına kaynak olabilir; bu uyarlama birebir aynı yöntem değildir.

**Kurucuya 3 soru:** Marka sitesi ve içerikleri taramaya izin veriyor mu? Her iddia için güncellik/tarih şartı nedir? Yanlış alarmın maliyeti mi, doğrulanamayan sonucunun maliyeti mi daha yüksek?

### Tur 2 — Perplexity

- **Önce kapsam düzeltmesi:** TruthGuard bir SaaS iddia-doğrulama ürünü; SHA-256/Bitcoin ASIC ve sky130 çip kaynakları bu probleme doğrudan yanıt vermiyor. Önceki turdaki çip bağlamı bu ürün sorusuyla uyumsuz. İstenen çip kaynaklarını bu aramada doğrulayamadım; donanım kazancı veya sky130’a taşınabilirlik iddiası vermek doğru olmaz.

- **FEVER — Thorne ve ark., 2018, *FEVER: a Large-scale Dataset for Fact Extraction and Verification*.** 185.445 iddia; etiketler Supported / Refuted / NotEnoughInfo ve destekleyen cümle kanıtı. Çalışmanın temel sistemi kanıtlı örneklerde %31,87; kanıtı yok sayınca %50,91 doğruluk bildiriyor. Bu, ürününüz için doğrudan bir “başarı artışı” tahmini değildir; Wikipedia temelli benchmark sonuçlarıdır. **Uyarlama:** marka sayfasından kanıt cümlesi getirip etiketi yalnız kanıtla birlikte verin; kanıt bulunamazsa “doğrulanamadı” kalsın.  
  Kaynak: [ACL Anthology](https://aclanthology.org/N18-1074/)

- **SAFE — *Search-Augmented Factuality Evaluator* (2024).** Arama sorguları ve LLM ile yanıtı atomik iddialara bölüp web kanıtıyla değerlendiriyor. Bulunan kaynak özeti yöntemi doğruluyor; fakat bu arama çıktısında ölçülmüş sayısal kazanç/ maliyet bulunmuyor. **Uyarlama:** genel web araması yerine markanın izin verdiği kendi alan adları ve onaylı kaynaklar; böylece rakip, forum veya eski sayfaların kararı bozma riski azalır.  
  Kaynak: [NeurIPS 2024 kaydı](https://dl.acm.org/doi/10.5555/3737916.3740483)

- **FActScore — Min ve ark., EMNLP 2023.** Metni atomik olgulara ayırıp güvenilir kaynağa göre destek oranı hesaplıyor; makale otomatik tahminleyici için **%2’den düşük hata** bildiriyor. Bu, onların veri ve kaynak koşullarındaki sonuçtur; TruthGuard’a veya düşük maliyetli modele doğrudan taşınacağı garanti değil. **Uyarlama:** iddia çıkarımını koruyun, ancak tekrarları normalize edip aynı temel iddiayı tek olay sayın; “önceki nesildir” gibi ilişkileri tarihsel/karşılaştırmalı değerlendirin.  
  Kaynak: [ACL Anthology](https://aclanthology.org/2023.emnlp-main.741/)

- **RAG — Lewis ve ark., NeurIPS 2020.** Getirilen dış kaynakla üretimi birleştiren yaklaşım; ürün için kanıt deposu fikrine temel sağlar, fakat kaynak özeti TruthGuard’a aktarılabilir nicel bir kazanç vermiyor.  
  Kaynak: [NeurIPS](https://proceedings.neurips.cc/paper_files/paper/2020/hash/6b493230-Abstract.html)

- **Deney/kabul:** 466 kontrolü sabit tutup marka bazında ayrılmış test seti oluşturun; iki uzman etiketlesin. Kaynaklı/alanlara ayrılmış kartı mevcut yöntemle karşılaştırın. Ölçün: doğrulanamayan oranı, yanlış alarm oranı, kanıt kapsaması, yinelenen hata sayısı ve ek LLM maliyeti. Kabul: doğrulanamayanlarda **göreli ≥%10 düşüş** hipotezi; yanlış alarm artışı yok; müşteri başına maliyet bütçe içinde. Sayılar hedef/hipotezdir, literatür sonucu değildir.

### Tur 3 — Gemini

- **Bağımsız Denetçi Uyarısı ve Kapsam Tashihi:** Önceki turlarda ChatGPT ve Perplexity, projenin **AI SaaSavran TruthGuard** (LLM iddia doğrulama yazılımı) olduğunu fark etmesine rağmen, ilk talimattaki "Ar-Ge modu / sky130 çip tasarımı" çelişkisini tam çözememişti. Ben netleştiriyorum: Bu bir silikon çip projesi **değildir**. Eğer bu algoritmaları OpenROAD veya SkyWater sky130 (130 nm) ile sentezlemeye kalkarsanız, mantıksal olarak **SYNTH:sky130** veya **PNR:sky130** skoru üretemezsiniz. Sadece metin işleme mantığını bir FPGA/ASIC mantık devresine dönüştürmek isterseniz (ki LLM maliyeti ve metin bağlamı nedeniyle anlamsızdır), alan (mm²) ve saat (MHz) ölçülebilir; ancak mevcut SaaS maliyet ve iş modeline tamamen aykırıdır. Bu bağlamda donanım metrikleri (nJ/hash, mm²) bu SaaS ürünü için **tamamen yanıltıcıdır**.

- **Önerilerin Eleştirisi ve Puanlanması (0-10):**
  1. **Markanın sitesinden kanıt getirme (RAG):** Lewis ve ark. (2020). *Puan: 8/10.* Mantıklı ancak KOBİ'lerin siteleri bozuk/taramaya kapalı olabilir. Donanımla ilgisi yok.
  2. **Yapılandırılmış alanlara bölme:** *Puan: 7/10.* KOBİ'ler telefondan veri girerken zorlanabilir; form yapısı basitleştirilmeli.
  3. **FEVER tabanlı abstention (Kanıt yoksa sus):** Thorne ve ark. (2018). *Puan: 9/10.* "Doğrulanamadı" oranını doğrudan düşürmenin tek yolu eşik (threshold) koymaktır.
  4. **Zaman ve karşılaştırma mantığı (Örn. "eski ürün"):** *Puan: 6/10.* LLM prompt mühendisliğiyle çözülür, donanımsal karşılığı yoktur.
  5. **SAFE / FActScore atomik iddia ve tekilleştirme:** Min ve ark. (2023). *Puan: 9/10.* Tekrarlayan hataları (%85'lik şişirmeyi) engellemek için şarttır.

- **Gerçekçi Başarı Ölçütü ve Deney Planı (SaaS için):**
  - **Ölçüt:** Doğrulanamayan iddia oranının **<%40**'a düşmesi (Mevcut: %85). Yanlış alarm oranının **<%5** olması. Ek LLM maliyetinin müşteri başına **<%0.05 USD/ay** kalması.
  - **Deney Planı:** 466 kontrolü içeren veri setini baz alın. Kartı yapılandırıp (Madde 2) ve site RAG beslemesi (Madde 1) ekleyerek küçük bir LLM (örn. gpt-4o-mini veya açık kaynaklı 8B model) ile yeniden koşun. 
  - **Kanıt Etiketleri:** Bu bir yazılım SaaS testi olduğu için etiket **SIM** (yazılım simülasyonu/testi) olmalıdır; **SYNTH:sky130** veya **PNR:sky130** kesinlikle kullanılamaz.

### Tur 4 — ChatGPT

**Önce ölçüm düzeltmesi:** Bu SaaS deneyi için seviye **SIM**’dir; **SYNTH:sky130/PNR:sky130 uygulanmaz**. Başlangıçta 466 kontrol ve 1.561 iddia üzerinde mevcut sonuçları sabitleyin. İddia başına iki insan değerlendiriciyle altın etiket oluşturun; anlaşmazlıkları uzlaştırın. Testte aynı markanın verisi eğitim/tuning tarafına sızmasın.

| Sıra | Deney: hipotez ve değişiklik | Ölçüm ve kabul ölçütü | Emek | Bulut maliyeti* |
|---|---|---|---:|---:|
| **1** | **Etiket mantığı düzeltmesi.** İddia ve kartı karşılaştırırken anlam, sayı/birim ve kapsamı kıyaslayın; “iPhone 15 Pro önceki nesildir” ifadesini salt ürünün yaşına bakarak “eski bilgi” yapmayın. Hedef: bu hata örneklerinde yanlış alarmı **en az %50 azaltmak**. | **SIM.** Altın etiketli sayı/birim ve zaman/karşılaştırma alt kümesinde yanlış alarm; kabul: **≥%50 göreli düşüş**, diğer sınıflarda kötüleşme yok. | 4–8 saat | **$0–$1**; mevcut LLM çağrılarıyla tekrar koşum. |
| **2** | **Tekilleştirme.** Eşdeğer iddiaları aynı temel iddia altında gruplayın; tekrarları ayrı “yeni yanlış” saymayın. FActScore’un atomik iddia yaklaşımından esinlenir (Min ve ark., 2023). Hedef: yinelenen yanlış sayımlarını **%20–50 azaltmak**. | **SIM.** Gruplama öncesi/sonrası benzersiz hata sayısı ve insan incelemesi; kabul: yinelenen hata sayısı **≥%20 azalır**, farklı anlamlı iddialar birleşmez. | 4–8 saat | **$0–$1** |
| **3** | **Telefona uygun yapılandırılmış kart.** Serbest metni koruyup isteğe bağlı ürün, özellik, değer/birim ve geçerlilik tarihi alanları ekleyin. Hedef: doğrulanamayanlarda **%5–15 göreli düşüş**. | **SIM.** Aynı iddiaları eski/yeni kartla değerlendirin; kabul: düşüş **≥%5**, yanlış alarm artışı yok. | 8–16 saat | **$0–$2** |
| **4** | **Marka sitesinden kanıt.** Önce yalnızca markanın onaylı alan adlarından ilgili cümleleri getirip karara kanıt olarak verin; kanıt yoksa hüküm vermeyin. FEVER’in destek/çürüt/kanıt-yetersiz ayrımına uyarlanır (Thorne ve ark., 2018). Hedef: **%10–25 göreli düşüş**. | **SIM.** Kaynaklı iddialarda doğrulanamayan oranı, kanıt doğruluğu ve yanlış alarm; kabul: oran **≥%10 düşer**, yanlış alarm yükselmez. | 12–24 saat | **$0–$5**; indeksleme/deneme çağrıları, sağlayıcıya bağlı. |
| **5** | **Tek dokunuşla geri bildirim.** Kullanıcıya belirsiz iddialarda “Doğru / Yanlış / Güncel değil” seçimi sunun; onayı kanıt yerine değil, karta düzeltme girdisi olarak kullanın. Hedef: sonraki kontrolde belirsizlikte **%5–15 göreli düşüş**. | **SIM.** Geri bildirimli ve geri bildirimsiz kontrol grupları; kabul: tekrar kontrolde düşüş **≥%5**, kayıtsız tahminler ayrı raporlanır. | 8–16 saat | **$0–$2** |
| **6** | **Birleşik doğrulama.** En iyi önceki değişiklikleri birleştirip marka bazında ayrılmış testte doğrulayın. SAFE’ın arama destekli değerlendirme fikri uyarlanabilir (2024; yöntemin aktarım başarısı garanti değil). | **SIM.** Kabul: doğrulanamayanlarda **≥%10 göreli düşüş**, yanlış alarm artışı yok ve ek LLM maliyeti ayda müşteri başına birkaç sent sınırında. | 8–12 saat | **$1–$5** |

\*Maliyetler kaba deney bütçesidir; indeksleme, model sağlayıcısı ve çağrı sayısına göre değişir. Her deneyde aynı veri, prompt sürümü ve etiket tanımları kullanılmalı; etkiler **hipotezdir**, sonuç değil.

### Tur 5 — Perplexity

- **Ön not:** Canlı arama sonuçları içinde bazı sayfaların tarihleri mevcut tarihten ileri görünüyor; bu nedenle onları doğrulanmış kanıt gibi kullanmıyorum. Aşağıdaki kaynaklar arama sonuçlarında görünen yayın kayıtlarıdır. Önerilen yüzde etkiler **TruthGuard için ölçülmüş sonuç değil, deney hipotezidir**.

- **1) Etiket mantığı: sayı/birim ve zaman-karşılaştırma**
  - FEVEROUS, etiket uyuşmazlıklarının nedenleri arasında sayısal iddiaları ve gözden kaçan ayrıntıları bildiriyor; iddiaların yaklaşık %10’unda temel zorluğun sayısal akıl yürütme olduğunu belirtiyor. Bu, “50 saat = 50 saat” gibi karşılaştırmaları ayrıca test etmeyi destekler. Kaynak: *FEVEROUS: Fact Extraction and Verification Over Unstructured and Structured Information* (NeurIPS Datasets and Benchmarks, 2021).
  - **Tuzak:** “Eski ürün” olmak, “önceki nesildir” iddiasını yanlış veya güncelliğini yitirmiş yapmaz. Zaman etiketi iddianın konusu ve geçerlilik tarihiyle değerlendirilmelidir.
  - **Ölçüm/hedef:** Sayı-birim ve zaman/karşılaştırma alt kümelerinde yanlış alarm oranı; önce/sonra insan etiketleriyle **en az %50 göreli azalma** hedefi. Bu hipotezdir.

- **2) Yapılandırılmış kart**
  - FEVEROUS’un bulguları, iddianın tüm ayrıntılarını kaçırmanın ve birden fazla kanıtı ilişkilendirmenin hata kaynağı olabildiğini gösteriyor. Kartta ürün, özellik, değer/birim, geçerlilik tarihi ve kanıt bağlantısı gibi alanlar belirsizliği azaltmaya aday.
  - **Tuzak:** Yapılandırılmış veri tek başına doğru değildir; yanlış girilmiş değer, eksik kapsam veya tarih yine hatalı karar üretir. Telefon formu kısa ve isteğe bağlı olmalı; serbest metin korunmalı.
  - **Ölçüm/hedef:** Aynı iddiaları mevcut kart ve yapılandırılmış kartla karşılaştırın; doğrulanamayanlarda **%5–15 göreli düşüş** hipotezi, yanlış alarm artışı olmaması kabul ölçütü.

- **3) Tekilleştirme**
  - Arama sonuçlarında *MultiClaimNet: A Massively Multilingual Dataset of Fact-Checked Claim Clusters* tekrar eden iddiaları kümelendirme yaklaşımını ele alıyor; ortak varlık yüzünden ilgisiz iddiaları birleştirme gibi kümeleme hatıralarına dikkat çekiyor. Bu, “aynı yanlış farklı cümlelerle tekrarlandı” sorununa ilgili bir yaklaşım.
  - **Tuzak:** Yalnızca benzer sözcüklere göre birleştirmek farklı ürünleri, dönemleri veya değerleri aynı iddiaya indirgeyebilir. Özgün alıntıları saklayın; birleştirmeyi denetlenebilir yapın.
  - **Ölçüm/hedef:** Tekrarlanan hata sayısında **%20–50 düşüş** hipotezi; uzmanların farklı anlamlı iddiaların yanlışlıkla birleşmediğini doğrulaması şart.

- **SHA-256 / sky130 referansı:** Arama sonuçlarında `CDragon123-code/SHA-256` adlı GitHub deposu, sky130A için RTL’den GDSII’a açık akış, Yosys/OpenROAD kullanımı ve zamanlama/DRC/LVS raporları iddia ediyor. Bu bir **SHA-256 ASIC** tasarımıdır; Bitcoin madencisinin hash/saniye, güç ve alan performansını kanıtlamaz. “Ölçülmüş açık madenci tasarımı” olarak doğrulayamadım; repo ve raporları bağımsız incelemeden kıyas değeri vermeyin. Kaynak: [GitHub deposu](https://github.com/CDragon123-code/SHA-256).

- **Deney disiplini:** 466 kontrolü sabitleyin; altın etiketleri iki değerlendiriciyle uzlaştırın; marka bazında ayrılmış testte her değişikliği tek tek, sonra birleşik ölçün. **SIM** olarak raporlayın; SaaS sonuçları için **SYNTH:sky130/PNR:sky130** uygun etiket değildir.

### Tur 6 — Gemini

### 1. Gerçekçi Hedef ve Ölçüt
*   **Hedef:** Mevcut 466 kontrol / 1.561 iddia veri setinde, %85 olan "doğrulanamadı" oranını **<%40** seviyesine düşürmek; yanlış alarm oranını (yanlış/eski bilgi hataları) **<%5**'e sabitlemek.
*   **Maliyet Kısıtı:** Ek LLM ve arama maliyeti müşteri başına **ayda <$0.05 USD** altında kalmalı.
*   **Kıyas Noktası (Baseline):** Mevcut serbest metin kart tabanlı ilk sürüm. "En iyi" demek için insan onaylı altın standart (golden dataset) ile kıyaslandığında geri çağırım (recall) kaybı olmadan doğruluk oranının istatistiksel olarak anlamlı biçimde artması gerekir.

### 2. Öncelikli Deneyler (Sırayla)
1.  **Etiket Mantığı Düzeltmesi (SIM):** "50 saat = 50 saat" ve "önceki nesil" gibi karşılaştırmalı/sayısal mantık hatalarını düzeltmek için prompt revizyonu. *Kabul:* İlgili alt kümelerde yanlış alarmda **≥%50 göreli düşüş**.
2.  **Atomik Tekilleştirme / Kümeleme (SIM):** FActScore (Min ve ark., 2023) benzeri yaklaşımla tekrarlayan iddiaları tekilleştirme. *Kabul:* Yinelenen hata sayımında **≥%20 düşüş**, farklı anlamlı iddiaların birleşmemesi.
3.  **Yapılandırılmış Kart Girdisi (SIM):** Serbest metne ek olarak ürün, özellik, değer/birim ve tarih alanları ekleme. *Kabul:* Doğrulanamayanlarda **≥%5 göreli düşüş**, yanlış alarmda artış yok.
4.  **Marka Sitesinden Kanıt RAG (SIM):** FEVER (Thorne ve ark., 2018) yaklaşımıyla markanın onaylı alan adından kanıt getirme, kanıt yoksa abstention (askıya alma). *Kabul:* Doğrulanamayanlarda **≥%10 göreli düşüş**.
5.  **Tek Dokunuşla Kullanıcı Geri Bildirimi (SIM):** Kullanıcıya "Bu doğru mu?" onayı vererek kartı güncelleme. *Kabul:* Sonraki döngüde belirsizlikte **≥%5 düşüş**.
6.  **Birleşik Test (SIM):** 1-5 arasındaki en iyi adımları marka bazlı ayrılmış test setinde birleştirme. *Kabul:* Toplam doğrulanamayan oranı **<%40**, maliyet bütçe içinde.

### 3. Altyapı ve Araç Eksikleri
*   **Hafif ve Hızlı Web Arama API'si:** KOBİ sitelerini taramak ve markaya özel bağlam getirmek için düşük maliyetli arama/scraping aracı.
*   **Altın Etiket (Golden Dataset) Otomasyonu:** 466 kontrolün manuel etiketlenmesi yavaş; LLM-as-a-judge doğrulama boru hattı (pipeline) eksik.
*   **Formal / Donanım Araçları:** SaaS yazılımı olduğu için Yosys, OpenROAD, sky130, RTL veya PNR otomasyonu bu proje için **tamamen geçersizdir**.

### 4. Riskler
*   **Yanıltıcı Karşılaştırma:** Test setinin (466 kontrol) LLM eğitimi sırasında sızması (data leakage) aşırı iyimser sonuç doğurabilir.
*   **Aşırı Daralma (Abstention Trap):** Sistemin hiç karar vermeyip her şeyi "doğrulanamadı" sayarak oranı yapay biçimde düşürmesi.
*   **KOBİ Yorgunluğu:** Telefondan veri giren kullanıcıların yapılandırılmış alanları doldurmaktan vazgeçmesi.

### 5. Fiziksel Kanıta Giden Yol (Yazılım SaaS Ürünü İçin Durum)
*   **Gerçekçilik:** Bu ürün tamamen bir bulut tabanlı NLP/LLM SaaS servisidir. Yerel bir FPGA veya SkyWater sky130 (130 nm) silikon çip tasarımına taşınması **teknik olarak anlamsızdır** (LLM iş yükleri ve büyük bağlam pencereleri ASIC/FPGA mantık devreleriyle verimli çalıştırılamaz; bulut API maliyeti her zaman daha ucuzdur).
*   **İstisna / İstek:** Eğer şirket ileride özel küçük bir BERT/Transformer modelini uçta (edge) çalıştırmak isterse, masraf yüz binlerce dolarlık ASIC tasarımı yerine ucuz bir uç birim (örn. Raspberry Pi / Coral TPU) üzerinden değerlendirilmelidir. Bu aşamada fiziksel silikon maliyeti **0 TL**'dir, çünkü donanım hedefi yoktur.

### 6. Kurucuya Sorulacak Sorular
1.  KOBİ'lerin kendi web siteleri taranmaya (scraping) ve içerik indekslemeye teknik olarak açık ve güncel mi?
2.  Müşteri başına ayda birkaç sentlik ek LLM/arama maliyeti, mevcut SaaS birim ekonomisini (LTV/CAC) sürdürülebilir kılıyor mu?
3.  Yanlış alarmın (müşteriye yanlış rapor gitmesi) maliyeti mi, doğrulanamayan sonucunun maliyeti mi marka sadakati açısından daha yüksek?
4.  466 kontrolü bağımsız olarak iki insan gözüyle etiketleyebilecek bir altın veri seti (gold standard) süreci kuruldu mu?
5.  Telefondan kullanım kolaylığını bozmadan, yapılandırılmış alanları zorunlu kılmadan veri toplamak için alternatif bir UX akışı düşünüldü mü?

### 7. Tartışmada Uzlaşılamayan Noktalar
*   **Donanım / Çip Bağlamı:** İlk turda harici bir AI/Çip Ar-Ge kural setiyle başlanması nedeniyle, bazı turlarda yanlışlıkla donanım terminolojisinin (sky130, PNR) tartışmaya girmesi; Gemini ve sonraki turların bunun tamamen bir NLP/SaaS yazılımı olduğunu net şekilde ayıklaması.
