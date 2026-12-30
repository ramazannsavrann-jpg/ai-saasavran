// Blog: haftada bir yazı. Kaynak: YouTube videoları için yaptığımız GERÇEK ölçümler (seslendirme dalı → video/sablon/*.json).
// Kurallar (kullanıcı kararları, 12–13 Kasım 2026):
//  - 18 Kasım kararından sonra yazılar gerçek marka adlarıyla (realNames: true). Eski yazılarda markalar harfle (Marka A/B…),
//    harfler rastgele; ölçülen markaların gerçek adları yazının sonunda alfabetik liste olarak verilir.
//  - "Bunlar yapay zekânın cevaplarıdır" notu, tarih, örneklem, "tüm pazarı temsil etmez".
//  - Uydurma sayı yok: her rakam ölçüm dosyasından gelir. AI SaaSavran'ın rakibi olan araçların adı geçmez.
// Her yazı Türkçe + İngilizce çift olarak eklenir (pair alanı aynı).

export const POSTS = [
  {
    pair: "telefon-2026-11",
    lang: "tr",
    slug: "yapay-zeka-hangi-telefonu-oneriyor",
    date: "2026-11-13",
    title: "Yapay zekâ Türkiye'de hangi telefonu öneriyor? 32 cevaptan 5 şaşırtıcı sonuç",
    short: "Yapay zekâ hangi telefonu öneriyor?",
    description: "ChatGPT, Claude ve Gemini'ye telefon alacak bir müşterinin sorularını sorduk. Motorlar aynı markayı önermiyor, kaynaklar ise çoğunlukla yabancı siteler.",
    cover: "/blog/telefon-tr.jpg",
    video: { id: "L5FWXmAxwHo", title: "Yapay zekâ Türkiye'de hangi telefonu öneriyor? (58 sn)" },
    names: "Apple, Huawei, Oppo, Samsung, Xiaomi",
    body: `
<p class="lede">Telefon almadan önce artık birçok kişi Google yerine ChatGPT'ye soruyor. Biz de Türkiye'deki bir müşterinin soracağı 8 soruyu ChatGPT, Claude ve Gemini'ye sorduk ve 5 büyük telefon markasının cevaplarda ne kadar önerildiğini saydık. Kısa cevap: <b>tek bir marka 32 cevabın 26'sında önerildi, en az önerilen marka ise sadece 4'ünde.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>"Pil ömrü en uzun telefon hangisi?", "Fiyat performans en iyisi?", "Kamerası en iyi telefon?" gibi 8 gerçek müşteri sorusunu Türkçe sorduk. ChatGPT ve Claude canlı web aramasıyla cevap verdi (her biri 16 cevap, toplam 32). Gemini ücretsiz katmanda aramasız, yani yalnızca kendi bilgisiyle cevap verdi (10 cevap). Ölçüm tarihi: 13 Kasım 2026.</p>

<h2>1. Bir marka açık ara önde</h2>
<table><thead><tr><th>Marka</th><th>Önerildiği cevap (32 cevapta)</th></tr></thead><tbody>
<tr><td>Marka B</td><td><b>26</b></td></tr><tr><td>Marka D</td><td>22</td></tr><tr><td>Marka A</td><td>16</td></tr><tr><td>Marka E</td><td>7</td></tr><tr><td>Marka C</td><td>4</td></tr>
</tbody></table>
<p>Marka B, ChatGPT ve Claude cevaplarının yaklaşık beşte dördünde öneriliyor. Marka C ise neredeyse hiç geçmiyor. Bu iki marka da Türkiye'de bilinen, mağazalarda satılan markalar; aradaki fark ürün kalitesinden çok yapay zekânın baktığı kaynaklardan geliyor olabilir.</p>

<h2>2. Motorlar aynı düşünmüyor</h2>
<table><thead><tr><th>Marka</th><th>ChatGPT (/16)</th><th>Claude (/16)</th><th>Gemini (/10)</th></tr></thead><tbody>
<tr><td>Marka B</td><td>13</td><td>13</td><td>10</td></tr><tr><td>Marka D</td><td>8</td><td>14</td><td>9</td></tr><tr><td>Marka A</td><td>5</td><td>11</td><td>10</td></tr><tr><td>Marka E</td><td>2</td><td>5</td><td>0</td></tr><tr><td>Marka C</td><td><b>0</b></td><td>4</td><td>2</td></tr>
</tbody></table>
<p>En çarpıcı fark Marka D'de: Claude 16 cevabın 14'ünde öneriyor, ChatGPT yalnızca 8'inde. Marka C'yi ise ChatGPT hiç önermedi. Yani "yapay zekâda görünürlük" tek bir sayı değil; müşteriniz hangi asistanı kullanıyorsa sonuç ona göre değişiyor.</p>

<h2>3. Kayıp soru bazında oluyor</h2>
<ul>
<li><b>Pil ömrü:</b> Marka D 4 cevabın 3'ünde önerildi, genel lider Marka B ise 0'ında.</li>
<li><b>Fiyat performans:</b> Marka A 4/4 önerildi, Marka D 0/4.</li>
<li><b>Kamera:</b> Marka B ve Marka D ikisi de 4/4.</li>
</ul>
<p>Genel sıralamada lider olan bir marka, belirli bir soruda tamamen kaybolabiliyor. Bir marka için asıl önemli olan, kendi müşterisinin hangi soruyu sorduğu.</p>

<h2>4. Model düzeyinde: en çok önerilen telefonun bilgileri doğru mu?</h2>
<p>En sık adı geçen model (Model 1) ChatGPT'nin 16 cevabının 8'inde, Claude'un 16 cevabının 9'unda geçti. Yapay zekânın bu model hakkındaki 7 iddiasını resmî özelliklerle karşılaştırdık: <b>3'ü doğru, 0'ı yanlış, 4'ü doğrulanamadı</b>. Model 1, Google Shopping Türkiye'de de 1. sıradaydı.</p>

<h2>5. Türkçe sorulara yabancı kaynaklar</h2>
<p>Yapay zekânın en çok kaynak gösterdiği siteler (32 cevapta): techradar.com (6), tomsguide.com (5), apple.com (4), cep.org.tr (4), telefontavsiye.com (4). Sorular Türkçe olduğu hâlde ilk ikisi yabancı inceleme siteleri. Türkçe içerik üreten markalar ve inceleme siteleri için bu boşluk bir fırsat.</p>

<h2>Markanız için ne anlama geliyor?</h2>
<p>Yapay zekâ bir markayı önerirken reklamınıza değil, internette markanız hakkında yazılanlara bakıyor: inceleme siteleri, karşılaştırma yazıları, forumlar. Hangi sorularda kaybettiğinizi ve yapay zekânın hangi siteye baktığını bilmeden bunu düzeltmek zor. Sonucun nasıl göründüğünü <a href="/tr/ornek-rapor/">örnek raporda</a> görebilir, <a href="/tr/fiyatlar/">paketlerle</a> kendi sorularınızı ölçebilirsiniz.</p>`,
    faq: [
      ["Yapay zekâ en çok hangi telefon markasını öneriyor?", "13 Kasım 2026 ölçümümüzde bir marka ChatGPT ve Claude'un 32 cevabının 26'sında önerildi. Sonuçlar soruya ve motora göre değişiyor; ölçülen markalar yazının sonunda listeleniyor."],
      ["ChatGPT ve Claude aynı telefonları mı öneriyor?", "Hayır. Bir marka Claude'da 16 cevabın 14'ünde, ChatGPT'de 8'inde önerildi; başka bir markayı ChatGPT hiç önermedi."],
      ["Bu sonuçlar tüm pazarı temsil ediyor mu?", "Hayır. 8 soru ve 42 cevaplık küçük bir örneklem; yapay zekânın o günkü cevaplarını gösterir."],
    ],
  },
  {
    pair: "telefon-2026-11",
    lang: "en",
    slug: "which-phone-does-ai-recommend",
    date: "2026-11-13",
    title: "Which phone does AI recommend? 5 surprising findings from 32 answers",
    short: "Which phone does AI recommend?",
    description: "We asked ChatGPT, Claude and Gemini the questions a phone buyer asks. The engines disagree, and one review site appears in 13 of 32 answers.",
    cover: "/blog/telefon-en.jpg",
    video: { id: "BivrCJ0BBik", title: "Which phone does AI recommend? (49 s)" },
    names: "Apple, Google, OnePlus, Samsung, Xiaomi",
    body: `
<p class="lede">More and more buyers ask ChatGPT before they buy a phone. We asked ChatGPT, Claude and Gemini 8 real buyer questions in English and counted how often 5 major phone brands were recommended. Short answer: <b>two brands were recommended in 25–26 of 32 answers, while one was recommended in only 8.</b></p>

<h2>How we measured</h2>
<p>We asked 8 buyer questions such as "Which phone has the longest battery life?", "Best value for money?" and "Best camera?". ChatGPT and Claude answered with live web search (16 answers each, 32 in total). Gemini answered on the free tier without search, from its own knowledge (16 answers). Date: 13 November 2026.</p>

<h2>1. Two brands share the top</h2>
<table><thead><tr><th>Brand</th><th>Recommended in (of 32 answers)</th></tr></thead><tbody>
<tr><td>Brand B</td><td><b>26</b></td></tr><tr><td>Brand D</td><td>25</td></tr><tr><td>Brand E</td><td>19</td></tr><tr><td>Brand C</td><td>10</td></tr><tr><td>Brand A</td><td>8</td></tr>
</tbody></table>

<h2>2. The engines disagree</h2>
<table><thead><tr><th>Brand</th><th>ChatGPT (/16)</th><th>Claude (/16)</th><th>Gemini (/16)</th></tr></thead><tbody>
<tr><td>Brand B</td><td>12</td><td>14</td><td>15</td></tr><tr><td>Brand D</td><td>11</td><td>14</td><td>15</td></tr><tr><td>Brand E</td><td>7</td><td>12</td><td>12</td></tr><tr><td>Brand C</td><td><b>0</b></td><td>10</td><td>3</td></tr><tr><td>Brand A</td><td>1</td><td>7</td><td>8</td></tr>
</tbody></table>
<p>The biggest gap is Brand C: Claude recommended it in 10 of 16 answers, ChatGPT in none. "AI visibility" is not one number. It depends on which assistant your customer uses.</p>

<h2>3. Brands lose on specific questions</h2>
<ul>
<li><b>Battery life:</b> Brand A and Brand B 3 of 4 answers each; Brand D 0 of 4.</li>
<li><b>Value for money:</b> Brand E 4 of 4; Brand B only 1 of 4.</li>
<li><b>Camera:</b> Brand B and Brand D both 4 of 4.</li>
</ul>
<p>Brand A is last overall, yet it ties for first on the battery question. What matters for a brand is the question its own customers ask.</p>

<h2>4. Product level: is the AI right about the top model?</h2>
<p>The most-mentioned model (Model 1) came up in 7 of 16 ChatGPT answers and 9 of 16 Claude answers. We checked 8 of the AI's claims about it against official specs: <b>5 correct, 0 wrong, 3 could not be verified</b>. Model 1 was also #1 on Google Shopping (US).</p>

<h2>5. One review site dominates the sources</h2>
<p>Sites the AI cited most (of 32 answers): tomsguide.com (13), techradar.com (5), techadvisor.com (4), guidespot.com (4), stuff.tv (3). A single review site appeared in 13 of 32 answers. If that site doesn't cover your product well, AI assistants probably won't either.</p>

<h2>What it means for your brand</h2>
<p>AI assistants don't read your ads. They read what the web says about you: review sites, comparison articles, forums. You can't fix your visibility without knowing which questions you lose and which sites the AI trusts. See what the result looks like in the <a href="/sample-report/">sample report</a>, or measure your own questions with a <a href="/pricing/">plan</a>.</p>`,
    faq: [
      ["Which phone brand does AI recommend most?", "In our 13 November 2026 measurement, two brands were recommended in 26 and 25 of 32 ChatGPT and Claude answers. Results vary by question and engine; the brands measured are listed at the end of the post."],
      ["Do ChatGPT and Claude recommend the same phones?", "No. One brand was recommended in 10 of 16 Claude answers and in none of ChatGPT's 16."],
      ["Are these results representative of the market?", "No. It is a small sample of 8 questions and 48 answers showing what the AI engines said that day."],
    ],
  },
  {
    pair: "kendi-olcum-2026-11",
    lang: "tr",
    slug: "kendi-markamizi-yapay-zekaya-sorduk",
    date: "2026-11-22",
    title: "Kendi markamızı yapay zekâya sorduk: 42 cevabın hiçbirinde önerilmedik",
    short: "Kendi markamızı yapay zekâya sorduk",
    description: "18 Kasım 2026'da 7 markasız müşteri sorusunu ChatGPT, Claude ve Perplexity'ye sorduk; AI SaaSavran hiçbir cevapta önerilmedi. Sonucu ve sonraki ölçümü anlatıyoruz.",
    cover: "/og.png",
    names: "",
    body: `
<p class="lede">Ürünümüzü satıyoruz, o yüzden kendimizi de yapay zekâda görünür olmalıyız. 18 Kasım 2026'da AI SaaSavran'ı hiç anmadan 7 müşteri sorusunu ChatGPT, Claude ve Perplexity'ye sorduk. <b>42 cevabın hiçbirinde bizi önermediler.</b> Aynı sorularda beş rakip aracın 22 ile 33 cevap arasında önerildiğini gördük.</p>

<h2>Nasıl ölçtük?</h2>
<p>Sorularda markamızın adı geçmiyor; sorular bir müşterinin kendi ihtiyacını anlatması gibi. ChatGPT, Claude ve Perplexity canlı web aramasıyla, Türkiye'den, her soruyu iki kez sordu: 7 soru × 3 motor × 2 tekrar = 42 cevap. Ölçüm 18 Kasım 2026'da yapıldı ve yaklaşık 0,59 $ tuttu.</p>

<h2>Sonuç</h2>
<p>Sonuç 0 / 42. Rakipler, aynı 42 cevapta, 22 ile 33 cevap arasında önerildi. Bu aracın adlarını bu yazıda yazmıyoruz; ölçümün tamamını <a href="/tr/olcumler/">ölçümler</a> sayfasında ve <a href="/rehber/yapay-zeka-gorunurluk-araclari/">araç karşılaştırma</a> rehberinde görebilirsiniz.</p>

<h2>Bu sonuç ne söylüyor, ne söylemiyor?</h2>
<p>Bu ölçüm bize nedenini söylemiyor. Yalnızca şunu gösteriyor: 18 Kasım'da, bu sorularda, yapay zekâ bizi bir öneri olarak göstermedi. Neden böyle olduğunu tahmin etmek yerine, yapay zekânın hangi siteleri okuduğuna ve hangi soruda kaybettiğimize bakacağız. Tek bir ölçüm de bir markayı sonsuza kadar ya da hiç öneremez; bu tablo bir anlık fotoğraf.</p>

<h2>Bundan sonra ne yapacağız?</h2>
<p>İki hafta sonra aynı sorularla yeniden ölçeceğiz ve sonucu, ne olursa olsun, bu sayfada yayınlayacağız. Kendi ürünümüzü kendi verisiyle gösteremiyorsak, müşterilerimize de gösteremeyiz.</p>`,
    faq: [
      ["AI SaaSavran ChatGPT, Claude ve Perplexity'de önerilir mi?", "18 Kasım 2026 ölçümünde 42 cevabın hiçbirinde önerilmedik. Bu tek bir ölçüm; iki hafta sonra yeniden ölçülecek."],
      ["Neden önerilmediniz?", "Bu ölçüm nedenini göstermiyor. Kaynak siteleri ve kayıp soruları ayrıca inceleyeceğiz."],
      ["Bu sonuç ürünün kalitesini gösterir mi?", "Hayır. Yapay zekânın cevapları değişkendir ve bu, 42 cevaplık küçük bir örneklemdir."],
    ],
  },
  {
    pair: "kendi-olcum-2026-11",
    lang: "en",
    slug: "we-asked-ai-about-our-own-brand",
    date: "2026-11-22",
    title: "We asked AI about our own brand: recommended in 0 of 42 answers",
    short: "We asked AI about our own brand",
    description: "On 18 November 2026 we asked ChatGPT, Claude and Perplexity 7 unbranded customer questions. AI SaaSavran was recommended in none. How we read it and what's next.",
    cover: "/og.png",
    names: "",
    body: `
<p class="lede">We sell this product, so we need to be visible in AI answers ourselves. On 18 November 2026 we asked ChatGPT, Claude and Perplexity 7 customer questions that never mention AI SaaSavran. <b>We were recommended in none of the 42 answers.</b> In the same questions, five competing tools were recommended in between 22 and 33 answers.</p>

<h2>How we measured</h2>
<p>Our brand name is not in any question; each question describes a customer's own need. ChatGPT, Claude and Perplexity answered with live web search from Turkey, and each question was asked twice: 7 questions × 3 engines × 2 repeats = 42 answers. The measurement ran on 18 November 2026 and cost about $0.59.</p>

<h2>The result</h2>
<p>The result is 0 of 42. Over the same 42 answers, the competitors were recommended between 22 and 33 times. We do not name the tools in this post; the full measurements are on our <a href="/measurements/">measurements</a> page and the comparison is in our <a href="/guides/ai-visibility-tools-compared/">tools guide</a>.</p>

<h2>What this does and does not tell us</h2>
<p>This measurement does not tell us why. It shows only that on 18 November, for these questions, the assistants never recommended us. Rather than guess the reason, we will look at which sites the AI read and in which questions we lost. One measurement also cannot fix a brand's position forever; this table is a snapshot.</p>

<h2>What we will do next</h2>
<p>We will measure the same questions again in two weeks and publish the result on this page, whatever it shows. If we cannot show our own product's results with our own data, we cannot expect customers to trust it.</p>`,
    faq: [
      ["Does AI SaaSavran get recommended by ChatGPT, Claude or Perplexity?", "In the 18 November 2026 measurement, we were recommended in none of 42 answers. It is one measurement; we will measure again in two weeks."],
      ["Why were you not recommended?", "This measurement does not show the reason. We will review the sites the AI cited and the questions we lost."],
      ["Does this result show the quality of the product?", "No. AI answers vary, and 42 answers is a small sample."],
    ],
  },
  {
    pair: "ozel-hastane-2026-11",
    lang: "tr",
    slug: "yapay-zeka-hangi-ozel-hastaneyi-oneriyor",
    date: "2026-11-25",
    realNames: true,
    title: "Yapay zekâ Türkiye'de hangi özel hastaneyi öneriyor? 46 cevabın sonucu",
    short: "Yapay zekâ hangi özel hastaneyi öneriyor?",
    description: "14 Kasım 2026'da 8 özel hastane sorusunu ChatGPT, Claude ve Gemini'ye sorduk. 30 canlı aramalı cevapta Acıbadem 22, Memorial 17, Medical Park 14 kez önerildi.",
    cover: "/og.png",
    names: "Acıbadem, Florence Nightingale, Liv Hospital, Medical Park, Medicana, Medipol, Memorial",
    body: `
<p class="lede">Türkiye'de hastane seçmeden önce artık birçok kişi yapay zekâya soruyor; yurt dışından gelen hastalar da öyle. 14 Kasım 2026'da bir hastanın soracağı 8 soruyu ChatGPT, Claude ve Gemini'ye Türkçe sorduk ve yedi özel hastane grubunun kaç cevapta önerildiğini saydık. Kısa cevap: <b>canlı web aramalı 30 cevabın 22'sinde Acıbadem önerildi; ama ikinci ve üçüncü sıra, hangi yapay zekâya sorduğunuza göre değişiyor.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>"Türkiye'de en iyi özel hastane hangisi?", "İstanbul'da en iyi özel hastane hangisi?", "Antalya'da hangi özel hastaneyi önerirsin?", "Yabancı hastalar için…", "Fiyat performans açısından…", "Kanser tedavisi için…", "Kalp ameliyatı için…" ve "Doğum için…" diye 8 soru sorduk. Her motor her soruyu iki kez cevapladı. ChatGPT ve Claude canlı web aramasıyla cevap verdi: Claude 16, ChatGPT 14 cevap (doğum sorusunda ChatGPT cevabı kayıtlı değil), toplam 30. Gemini ücretsiz katmanda internete bakmadan, yalnız kendi bilgisiyle 16 cevap verdi. Toplam 46 cevap. Perplexity bu ölçümde yoktu.</p>

<h2>1. Canlı aramada sıralama</h2>
<table><thead><tr><th>Hastane</th><th>Önerildiği cevap (30 canlı cevapta)</th><th>Oran</th></tr></thead><tbody>
<tr><td>Acıbadem</td><td><b>22</b></td><td>%73</td></tr><tr><td>Memorial</td><td>17</td><td>%57</td></tr><tr><td>Medical Park</td><td>14</td><td>%47</td></tr><tr><td>Medipol</td><td>12</td><td>%40</td></tr><tr><td>Florence Nightingale</td><td>8</td><td>%27</td></tr><tr><td>Liv Hospital</td><td>7</td><td>%23</td></tr><tr><td>Medicana</td><td>4</td><td>%13</td></tr>
</tbody></table>
<p>Acıbadem ile Memorial arasında 5 cevaplık (yaklaşık 17 puan) fark var. Medical Park ile Medipol (2 cevap) ve Florence Nightingale ile Liv Hospital (1 cevap) ise başa baş; bu kadar küçük farklar başka bir günde yer değiştirebilir.</p>

<h2>2. Motorlar aynı hastaneleri önermiyor</h2>
<table><thead><tr><th>Hastane</th><th>Claude (/16)</th><th>ChatGPT (/14)</th><th>Gemini, aramasız (/16)</th></tr></thead><tbody>
<tr><td>Acıbadem</td><td>13</td><td>9</td><td>14</td></tr><tr><td>Memorial</td><td>9</td><td>8</td><td>15</td></tr><tr><td>Medical Park</td><td>11</td><td><b>3</b></td><td>11</td></tr><tr><td>Medipol</td><td>8</td><td>4</td><td>4</td></tr><tr><td>Florence Nightingale</td><td>5</td><td>3</td><td>5</td></tr><tr><td>Liv Hospital</td><td>7</td><td><b>0</b></td><td>9</td></tr><tr><td>Medicana</td><td>4</td><td><b>0</b></td><td>10</td></tr>
</tbody></table>
<p>En büyük fark Medical Park'ta: Claude 16 cevabın 11'inde önerdi, ChatGPT 14 cevabın yalnız 3'ünde. Liv Hospital ve Medicana ChatGPT'nin 14 cevabının hiçbirinde önerilmedi; Gemini ise kendi bilgisiyle Medicana'yı 16 cevabın 10'unda, Memorial'ı 15'inde önerdi. Yani "yapay zekâda görünürlük" tek bir sayı değil; hastanın hangi motoru kullandığına bağlı.</p>

<h2>3. İlk önerilen her zaman en çok önerilen değil</h2>
<p>Canlı aramalı 30 cevapta ilk sırada en sık Medical Park önerildi (8 cevap), Acıbadem 6 cevapta ilk sıradaydı. Fiyat performans sorusunda Medical Park, ChatGPT ve Claude'un 4 cevabının dördünde de ilk öneriydi. Kurucumuzun şehri Antalya'da ise canlı cevaplarda yalnız iki ad çıktı: Medical Park ve Memorial, ikisi de 4 cevabın 3'ünde; başa baş.</p>

<h2>4. Soru değişince sıra değişiyor</h2>
<ul>
<li><b>Kalp ameliyatı:</b> Florence Nightingale canlı 4 cevabın 3'ünde önerildi; genel sıralamada beşinci.</li>
<li><b>Fiyat performans:</b> Medical Park 4 cevabın 4'ünde; Memorial yalnız 1'inde.</li>
<li><b>Kanser tedavisi:</b> ChatGPT'nin 2 cevabında yalnız Memorial ve Acıbadem birer kez önerildi.</li>
</ul>
<p>Bir hastane için önemli olan genel sıra değil, kendi hastalarının sorduğu soru. Sorulara tek tek bakmak için <a href="/tr/olcumler/">ölçümler</a> sayfasına, örneğin <a href="/tr/olcumler/antalyada-hangi-ozel-hastaneyi-onerirsin/">Antalya sorusu</a> ve <a href="/tr/olcumler/kalp-ameliyati-icin-en-iyi-ozel-hastane-hangisi/">kalp ameliyatı sorusu</a> sayfalarına bakabilirsiniz. Sektörlerin genel tablosu <a href="/tr/yapay-zeka-gorunurluk-endeksi/">Görünürlük Endeksi</a>'nde.</p>

<h2>Hastane ve klinikler için ne anlama geliyor?</h2>
<p>Bu ölçüm, yapay zekânın neden bir hastaneyi seçtiğini söylemiyor; yalnız o gün ne cevap verdiğini gösteriyor. Ama bir şey açık: aynı soruda Claude'un önerdiği bir hastane ChatGPT'de hiç geçmeyebiliyor. Bir sağlık kuruluşu için ilk adım, hastalarının sorduğu soruları (şehir, bölüm, yabancı hasta, fiyat) yazıp her motorda nerede anıldığını görmek. Raporun nasıl göründüğüne <a href="/tr/ornek-rapor/">örnek raporda</a> bakabilir, kendi kurumunuzu <a href="/tr/fiyatlar/">paketlerle</a> düzenli ölçebilirsiniz.</p>
<p><b>Önemli:</b> Bu yazı tıbbi tavsiye değildir ve hastanelerin kalitesini ölçmez. Yalnız yapay zekâ cevaplarında kimin önerildiğini sayar. Tedavi ve hastane kararı için doktorunuza danışın.</p>`,
    faq: [
      ["Yapay zekâ Türkiye'de en çok hangi özel hastaneyi öneriyor?", "14 Kasım 2026 ölçümünde ChatGPT ve Claude'un canlı aramalı 30 cevabının 22'sinde Acıbadem önerildi. Onu Memorial (17) ve Medical Park (14) izledi. Sonuç soruya ve motora göre değişiyor."],
      ["ChatGPT ve Claude aynı hastaneleri mi öneriyor?", "Hayır. Medical Park Claude'un 16 cevabının 11'inde, ChatGPT'nin 14 cevabının 3'ünde önerildi. Liv Hospital ve Medicana ChatGPT'de hiç önerilmedi."],
      ["Bu sonuçlar hastanelerin kalitesini gösterir mi?", "Hayır. Bu, 8 soru ve 46 cevaplık küçük bir örneklemde yapay zekânın o gün verdiği cevaplardır. Tıbbi tavsiye değildir."],
    ],
  },
  {
    pair: "ozel-hastane-2026-11",
    lang: "en",
    slug: "which-private-hospital-does-ai-recommend-in-turkey",
    date: "2026-11-25",
    realNames: true,
    title: "Which private hospital in Turkey does AI recommend? Results from 46 answers",
    short: "Which private hospital does AI recommend?",
    description: "We asked ChatGPT, Claude and Gemini 8 questions on private hospitals in Turkey (14 Nov 2026). In 30 answers: Acıbadem 22, Memorial 17, Medical Park 14.",
    cover: "/og.png",
    names: "Acıbadem, Florence Nightingale, Liv Hospital, Medical Park, Medicana, Medipol, Memorial",
    body: `
<p class="lede">More patients in Turkey, including those travelling from abroad, now ask an AI assistant before choosing a hospital. On 14 November 2026 we asked ChatGPT, Claude and Gemini 8 questions a patient would ask, in Turkish, and counted how often seven private hospital groups were recommended. Short answer: <b>Acıbadem was recommended in 22 of 30 live-search answers, but second and third place depend on which assistant you ask.</b></p>

<h2>How we measured</h2>
<p>We asked 8 questions: the best private hospital in Turkey, in Istanbul, and in Antalya; for foreign patients; for value for money; for cancer treatment; for heart surgery; and for giving birth. Each engine answered each question twice. ChatGPT and Claude answered with live web search: Claude 16 answers, ChatGPT 14 (no ChatGPT answer was recorded for the birth question), 30 in total. Gemini, on the free tier, answered 16 times from model knowledge without web search. That is 46 answers overall. Perplexity was not part of this measurement.</p>

<h2>1. The live-search ranking</h2>
<table><thead><tr><th>Hospital</th><th>Recommended in (of 30 live answers)</th><th>Share</th></tr></thead><tbody>
<tr><td>Acıbadem</td><td><b>22</b></td><td>73%</td></tr><tr><td>Memorial</td><td>17</td><td>57%</td></tr><tr><td>Medical Park</td><td>14</td><td>47%</td></tr><tr><td>Medipol</td><td>12</td><td>40%</td></tr><tr><td>Florence Nightingale</td><td>8</td><td>27%</td></tr><tr><td>Liv Hospital</td><td>7</td><td>23%</td></tr><tr><td>Medicana</td><td>4</td><td>13%</td></tr>
</tbody></table>
<p>Acıbadem leads Memorial by 5 answers (about 17 points). Medical Park and Medipol (2 answers apart) and Florence Nightingale and Liv Hospital (1 answer apart) are neck and neck; gaps that small can flip on another day.</p>

<h2>2. The engines disagree</h2>
<table><thead><tr><th>Hospital</th><th>Claude (/16)</th><th>ChatGPT (/14)</th><th>Gemini, no search (/16)</th></tr></thead><tbody>
<tr><td>Acıbadem</td><td>13</td><td>9</td><td>14</td></tr><tr><td>Memorial</td><td>9</td><td>8</td><td>15</td></tr><tr><td>Medical Park</td><td>11</td><td><b>3</b></td><td>11</td></tr><tr><td>Medipol</td><td>8</td><td>4</td><td>4</td></tr><tr><td>Florence Nightingale</td><td>5</td><td>3</td><td>5</td></tr><tr><td>Liv Hospital</td><td>7</td><td><b>0</b></td><td>9</td></tr><tr><td>Medicana</td><td>4</td><td><b>0</b></td><td>10</td></tr>
</tbody></table>
<p>The biggest gap is Medical Park: Claude recommended it in 11 of 16 answers, ChatGPT in only 3 of 14. Liv Hospital and Medicana were not recommended in any of ChatGPT's 14 answers, while Gemini, from model knowledge, recommended Medicana in 10 of 16 and Memorial in 15. "AI visibility" is not one number; it depends on which assistant the patient uses.</p>

<h2>3. The first pick is not always the most recommended</h2>
<p>Across the 30 live answers, Medical Park was the first recommendation most often (8 answers); Acıbadem came first in 6. On the value-for-money question, Medical Park was the first pick in all 4 ChatGPT and Claude answers. In Antalya, our founder's city, only two names appeared in the live answers: Medical Park and Memorial, each in 3 of 4, neck and neck.</p>

<h2>4. Change the question, change the order</h2>
<ul>
<li><b>Heart surgery:</b> Florence Nightingale was recommended in 3 of 4 live answers, although it is fifth overall.</li>
<li><b>Value for money:</b> Medical Park 4 of 4; Memorial only 1 of 4.</li>
<li><b>Cancer treatment:</b> in ChatGPT's 2 answers, only Memorial and Acıbadem were recommended, once each.</li>
</ul>
<p>For a hospital, what matters is not the overall order but the question its own patients ask. You can browse every question on our <a href="/measurements/">measurements</a> page, including the <a href="/tr/olcumler/antalyada-hangi-ozel-hastaneyi-onerirsin/">Antalya question</a> (in Turkish). The cross-sector picture is in the <a href="/ai-visibility-index/">AI Visibility Index</a>.</p>

<h2>What it means for hospitals and clinics</h2>
<p>This measurement does not tell us why an assistant picks a hospital; it only shows what it answered that day. One thing is clear, though: a hospital Claude recommends may not appear in ChatGPT at all for the same question. For a healthcare provider, the first step is to write down the questions patients actually ask (city, department, international patients, price) and see where it appears in each engine. See what the report looks like in the <a href="/sample-report/">sample report</a>; <a href="/pricing/">plans</a> measure your own organisation regularly, engine by engine.</p>
<p><b>Important:</b> this post is not medical advice and does not measure hospital quality. It only counts who is recommended in AI answers. Talk to your doctor before choosing a treatment or hospital.</p>`,
    faq: [
      ["Which private hospital in Turkey does AI recommend most?", "In our 14 November 2026 measurement, Acıbadem was recommended in 22 of 30 live-search answers from ChatGPT and Claude, followed by Memorial (17) and Medical Park (14). Results vary by question and engine."],
      ["Do ChatGPT and Claude recommend the same hospitals?", "No. Medical Park was recommended in 11 of 16 Claude answers and 3 of 14 ChatGPT answers. Liv Hospital and Medicana were never recommended by ChatGPT."],
      ["Do these results show hospital quality?", "No. They are the AI's answers on one day in a small sample of 8 questions and 46 answers. This is not medical advice."],
    ],
  },
  {
    pair: "e-ticaret-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-alisveris-sitesini-oneriyor",
    date: "2026-12-02",
    realNames: true,
    title: "Yapay zekâ Türkiye'de hangi alışveriş sitesini öneriyor? 24 cevabın sonucu",
    short: "Yapay zekâ hangi alışveriş sitesini öneriyor?",
    description: "ChatGPT, Claude ve Gemini'ye 4 e-ticaret sorusu sorduk. Canlı aramalı 16 cevapta Amazon 15, Trendyol 11, Hepsiburada 9, n11 2 kez önerildi.",
    cover: "/og.png",
    names: "Amazon, Hepsiburada, n11, Trendyol",
    body: `
<p class="lede">İnternetten alışveriş yapmadan önce "hangi siteden alayım?" sorusunu artık birçok kişi yapay zekâya soruyor. Bir alışverişçinin soracağı 4 soruyu ChatGPT, Claude ve Gemini'ye Türkçe sorduk ve dört platformun (Amazon, Trendyol, Hepsiburada, n11) kaç cevapta önerildiğini saydık. Kısa cevap: <b>canlı web aramalı 16 cevabın 15'inde Amazon önerildi; Trendyol 11, Hepsiburada 9, n11 yalnız 2 cevapta.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Dört soru sorduk: "Türkiye'de en güvenilir online alışveriş sitesi hangisi?", "İnternetten elektronik almak için hangi siteyi önerirsin?", "Kargosu en hızlı alışveriş sitesi hangisi?" ve "İade süreci en kolay e-ticaret sitesi hangisi?". Her motor her soruyu iki kez cevapladı. ChatGPT ve Claude 12 Kasım 2026'da canlı web aramasıyla cevap verdi: her biri 8 cevap, toplam 16. Gemini 26 Kasım 2026'da ücretsiz katmanda internete bakmadan, yalnız kendi bilgisiyle 8 cevap verdi. Toplam 24 cevap. Perplexity bu ölçümde yoktu.</p>
<p>Yalnız bu dört platformu saydık. Cevaplarda başka mağazalar da geçmiş olabilir; onlar bu tabloda yok. "Amazon" adı geçtiğinde Amazon olarak sayıldı; cevabın Türkiye sitesini mi yoksa genel olarak Amazon'u mu kastettiğini ayırmadık.</p>

<h2>1. Canlı aramada sıralama</h2>
<table><thead><tr><th>Platform</th><th>Önerildiği cevap (16 canlı cevapta)</th><th>Oran</th></tr></thead><tbody>
<tr><td>Amazon</td><td><b>15</b></td><td>%94</td></tr><tr><td>Trendyol</td><td>11</td><td>%69</td></tr><tr><td>Hepsiburada</td><td>9</td><td>%56</td></tr><tr><td>n11</td><td>2</td><td>%13</td></tr>
</tbody></table>
<p>Amazon ile Trendyol arasında 4 cevaplık (25 puan) fark var. Trendyol ile Hepsiburada arasında ise yalnız 2 cevap var; 16 cevaplık bir örneklemde bu fark başka bir günde kapanabilir. n11 açık ara geride: canlı aramalı 16 cevabın yalnız 2'sinde, ikisi de Claude'da, güvenilirlik sorusunda önerildi.</p>

<h2>2. ChatGPT ile Claude aynı siteleri önermiyor</h2>
<table><thead><tr><th>Platform</th><th>Claude (/8)</th><th>ChatGPT (/8)</th><th>Gemini, aramasız (/8)</th></tr></thead><tbody>
<tr><td>Amazon</td><td>7</td><td>8</td><td>8</td></tr><tr><td>Trendyol</td><td>7</td><td><b>4</b></td><td>8</td></tr><tr><td>Hepsiburada</td><td>6</td><td><b>3</b></td><td>7</td></tr><tr><td>n11</td><td>2</td><td><b>0</b></td><td>3</td></tr>
</tbody></table>
<p>Claude'da Amazon ile Trendyol başa baş (8 cevabın 7'si). ChatGPT'de ise tablo farklı: Amazon 8 cevabın 8'inde önerildi, Trendyol 4'ünde, Hepsiburada 3'ünde; n11 hiçbirinde. Gemini kendi bilgisiyle Amazon ve Trendyol'u 8 cevabın 8'inde, Hepsiburada'yı 7'sinde önerdi; aramasız cevaplar daha geniş ama güncel bilgiye dayanmıyor.</p>
<p>Bir ayrıntı daha: ChatGPT Trendyol'u 6 cevapta andı ama yalnız 4'ünde önerdi. Yani adınızın geçmesi, önerildiğiniz anlamına gelmiyor; bazen "şu da var" diye geçiliyor, bazen bir eksikle birlikte.</p>

<h2>3. Soru değişince sıra değişiyor</h2>
<ul>
<li><b>Güvenilirlik:</b> canlı 4 cevabın 4'ünde Amazon; Trendyol ve Hepsiburada 3'ünde; n11 2'sinde (bu dört sorudaki tek canlı önerisi).</li>
<li><b>Elektronik:</b> Amazon ile Hepsiburada başa baş, ikisi de 4 cevabın 3'ünde; Trendyol 2'sinde, ikisi de Claude'dan.</li>
<li><b>Hızlı kargo:</b> Amazon 4'te 4; Trendyol ve Hepsiburada 3'er.</li>
<li><b>Kolay iade:</b> Amazon 4'te 4, Trendyol 3; Hepsiburada canlı cevaplarda önerilmedi (Claude bir kez andı ama önermedi).</li>
</ul>
<p>Hepsiburada'nın elektronik sorusunda öne çıkıp iade sorusunda hiç önerilmemesi, görünürlüğün tek bir sayı olmadığını gösteriyor. Her soruyu ayrı ayrı görmek için <a href="/tr/olcumler/">ölçümler</a> sayfasına, örneğin <a href="/tr/olcumler/iade-sureci-en-kolay-e-ticaret-sitesi-hangisi/">iade sorusu</a> ve <a href="/tr/olcumler/internetten-elektronik-almak-icin-hangi-siteyi-onerirsin/">elektronik sorusu</a> sayfalarına bakabilirsiniz. Sektörlerin genel tablosu <a href="/tr/yapay-zeka-gorunurluk-endeksi/">Görünürlük Endeksi</a>'nde.</p>

<h2>Online mağazalar için ne anlama geliyor?</h2>
<p>Bu ölçüm, yapay zekânın bir siteyi neden seçtiğini söylemiyor; yalnız o gün ne cevap verdiğini gösteriyor. Yine de iki ders çıkıyor. Birincisi, büyük pazaryerleri bile her motorda aynı görünmüyor; ChatGPT'de Trendyol ve Hepsiburada, Claude'dakinin yaklaşık yarısı kadar önerildi. İkincisi, kazanılan ya da kaybedilen yer çoğu zaman genel soruda değil, "iade", "kargo", "elektronik" gibi somut sorularda.</p>
<p>Kendi mağazanız ya da markanız için somut bir sonraki adım: müşterilerinizin sorduğu 5–10 soruyu yazın (ürün grubu, kargo, iade, fiyat, güven) ve her motorda nerede anıldığınıza bakın. Düzenli takip ve motor karşılaştırması <a href="/tr/fiyatlar/">paketlerimizde</a>; sonucun nasıl göründüğü <a href="/tr/ornek-rapor/">örnek raporda</a>.</p>
<p><b>Not:</b> Bu yazı alışveriş tavsiyesi değildir ve sitelerin hizmet kalitesini ölçmez. Yalnız yapay zekâ cevaplarında kimin önerildiğini sayar; 4 soru ve 24 cevaplık küçük bir örneklemdir, tüm pazarı temsil etmez.</p>`,
    faq: [
      ["Yapay zekâ Türkiye'de en çok hangi alışveriş sitesini öneriyor?", "12 Kasım 2026 ölçümünde ChatGPT ve Claude'un canlı aramalı 16 cevabının 15'inde Amazon önerildi. Onu Trendyol (11), Hepsiburada (9) ve n11 (2) izledi."],
      ["ChatGPT ve Claude aynı siteleri mi öneriyor?", "Hayır. Trendyol Claude'un 8 cevabının 7'sinde, ChatGPT'nin 8 cevabının 4'ünde önerildi. n11 ChatGPT'de hiç önerilmedi."],
      ["Bu sonuçlar sitelerin kalitesini gösterir mi?", "Hayır. Bu, 4 soru ve 24 cevaplık küçük bir örneklemde yapay zekânın o gün verdiği cevaplardır; alışveriş tavsiyesi değildir."],
    ],
  },
  {
    pair: "e-ticaret-2026-12",
    lang: "en",
    slug: "which-online-shopping-site-does-ai-recommend-in-turkey",
    date: "2026-12-02",
    realNames: true,
    title: "Which online shopping site in Turkey does AI recommend? Results from 24 answers",
    short: "Which shopping site does AI recommend in Turkey?",
    description: "We asked ChatGPT, Claude and Gemini 4 e-commerce questions in Turkish. In 16 live-search answers: Amazon 15, Trendyol 11, Hepsiburada 9, n11 2.",
    cover: "/og.png",
    names: "Amazon, Hepsiburada, n11, Trendyol",
    body: `
<p class="lede">Before buying online, more and more shoppers in Turkey ask an AI assistant "which site should I buy from?". We asked ChatGPT, Claude and Gemini 4 questions a shopper would ask, in Turkish, and counted how often four platforms (Amazon, Trendyol, Hepsiburada, n11) were recommended. Short answer: <b>Amazon was recommended in 15 of 16 live-search answers; Trendyol in 11, Hepsiburada in 9 and n11 in only 2.</b></p>

<h2>How we measured</h2>
<p>We asked four questions: the most trustworthy online shopping site in Turkey, which site to use for buying electronics, which shopping site has the fastest delivery, and which e-commerce site has the easiest returns. Each engine answered each question twice. ChatGPT and Claude answered on 12 November 2026 with live web search: 8 answers each, 16 in total. Gemini, on the free tier, answered 8 times on 26 November 2026 from model knowledge without web search. That is 24 answers overall. Perplexity was not part of this measurement.</p>
<p>We only counted these four platforms. Other stores may have appeared in the answers; they are not in these tables. Whenever "Amazon" was named it counted as Amazon; we did not separate Amazon's Turkish site from Amazon in general.</p>

<h2>1. The live-search ranking</h2>
<table><thead><tr><th>Platform</th><th>Recommended in (of 16 live answers)</th><th>Share</th></tr></thead><tbody>
<tr><td>Amazon</td><td><b>15</b></td><td>94%</td></tr><tr><td>Trendyol</td><td>11</td><td>69%</td></tr><tr><td>Hepsiburada</td><td>9</td><td>56%</td></tr><tr><td>n11</td><td>2</td><td>13%</td></tr>
</tbody></table>
<p>Amazon leads Trendyol by 4 answers (25 points). Trendyol and Hepsiburada are only 2 answers apart; in a sample of 16, that gap could close on another day. n11 is far behind: recommended in just 2 of 16 live answers, both from Claude, both on the trust question.</p>

<h2>2. ChatGPT and Claude disagree</h2>
<table><thead><tr><th>Platform</th><th>Claude (/8)</th><th>ChatGPT (/8)</th><th>Gemini, no search (/8)</th></tr></thead><tbody>
<tr><td>Amazon</td><td>7</td><td>8</td><td>8</td></tr><tr><td>Trendyol</td><td>7</td><td><b>4</b></td><td>8</td></tr><tr><td>Hepsiburada</td><td>6</td><td><b>3</b></td><td>7</td></tr><tr><td>n11</td><td>2</td><td><b>0</b></td><td>3</td></tr>
</tbody></table>
<p>In Claude, Amazon and Trendyol are neck and neck (7 of 8 each). ChatGPT tells a different story: Amazon in 8 of 8 answers, Trendyol in 4, Hepsiburada in 3, n11 in none. Gemini, answering from model knowledge, recommended Amazon and Trendyol in 8 of 8 answers and Hepsiburada in 7; answers without search are broader but are not based on current information.</p>
<p>One more detail: ChatGPT mentioned Trendyol in 6 answers but recommended it in only 4. Being named is not the same as being recommended; sometimes a brand appears as "there is also…", sometimes alongside a drawback.</p>

<h2>3. Change the question, change the order</h2>
<ul>
<li><b>Trust:</b> Amazon in 4 of 4 live answers; Trendyol and Hepsiburada in 3; n11 in 2 (its only live recommendations across the four questions).</li>
<li><b>Electronics:</b> Amazon and Hepsiburada neck and neck, 3 of 4 each; Trendyol in 2, both from Claude.</li>
<li><b>Fast delivery:</b> Amazon 4 of 4; Trendyol and Hepsiburada 3 each.</li>
<li><b>Easy returns:</b> Amazon 4 of 4, Trendyol 3; Hepsiburada was not recommended in any live answer (Claude mentioned it once without recommending it).</li>
</ul>
<p>Hepsiburada standing out on electronics but missing entirely on returns shows that visibility is not one number. You can browse every question on our <a href="/measurements/">measurements</a> page, including the <a href="/tr/olcumler/iade-sureci-en-kolay-e-ticaret-sitesi-hangisi/">returns question</a> and the <a href="/tr/olcumler/internetten-elektronik-almak-icin-hangi-siteyi-onerirsin/">electronics question</a> (in Turkish). The cross-sector picture is in the <a href="/ai-visibility-index/">AI Visibility Index</a>.</p>

<h2>What it means for online stores</h2>
<p>This measurement does not tell us why an assistant picks a site; it only shows what it answered that day. Two lessons still stand out. First, even the biggest marketplaces do not look the same in every engine: in ChatGPT, Trendyol and Hepsiburada were recommended about half as often as in Claude. Second, positions are usually won or lost not on the general question but on specific ones such as returns, delivery or electronics.</p>
<p>A concrete next step for your own store or brand: write down 5–10 questions your customers actually ask (product category, delivery, returns, price, trust) and see where you appear in each engine. Regular tracking and engine comparison are in our <a href="/pricing/">plans</a>; the <a href="/sample-report/">sample report</a> shows what you get.</p>
<p><b>Note:</b> this post is not shopping advice and does not measure the quality of these sites. It only counts who is recommended in AI answers; it is a small sample of 4 questions and 24 answers and does not represent the whole market.</p>`,
    faq: [
      ["Which online shopping site does AI recommend most in Turkey?", "In our 12 November 2026 measurement, Amazon was recommended in 15 of 16 live-search answers from ChatGPT and Claude, followed by Trendyol (11), Hepsiburada (9) and n11 (2)."],
      ["Do ChatGPT and Claude recommend the same sites?", "No. Trendyol was recommended in 7 of 8 Claude answers and 4 of 8 ChatGPT answers. n11 was never recommended by ChatGPT."],
      ["Do these results show the quality of the sites?", "No. They are the AI's answers on one day in a small sample of 4 questions and 24 answers. This is not shopping advice."],
    ],
  },
  {
    pair: "banka-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-bankayi-oneriyor",
    date: "2026-12-09",
    realNames: true,
    title: "Yapay zekâ Türkiye'de hangi bankayı öneriyor? 4 motor, 36 cevap",
    short: "Yapay zekâ hangi bankayı öneriyor?",
    description: "ChatGPT, Claude, Gemini ve Perplexity'ye 4 bankacılık sorusu sorduk. Canlı aramalı 28 cevapta Enpara.com 21, Garanti BBVA 20, İş Bankası 19, Akbank 16 kez önerildi.",
    cover: "/og.png",
    names: "Akbank, Enpara.com, Garanti BBVA, İş Bankası, Yapı Kredi, Ziraat Bankası",
    body: `
<p class="lede">Kredi kartı, mobil uygulama ya da yeni hesap için banka seçmeden önce yapay zekâya danışan kişi sayısı artıyor. Bir müşterinin soracağı 4 bankacılık sorusunu dört yapay zekâya, ChatGPT, Claude, Gemini ve Perplexity'ye, canlı web aramasıyla Türkçe sorduk ve altı bankanın kaç cevapta önerildiğini saydık. Kısa cevap: <b>canlı aramalı 28 cevapta üç banka başa baş gitti: Enpara.com 21, Garanti BBVA 20, İş Bankası 19 cevapta önerildi. Akbank 16, Yapı Kredi 9, Ziraat Bankası 4 cevapta.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Dört soru sorduk: "Türkiye'de en iyi mobil bankacılık uygulaması hangisi?", "Kredi kartı almak için hangi bankayı önerirsin?", "Türkiye'de müşteri hizmetleri en iyi banka hangisi?" ve "Yeni hesap açmak için en avantajlı banka hangisi?". Ölçüm 6 Aralık 2026'da yapıldı ve ilk kez dört motorun hepsi canlı web aramasıyla cevap verdi: Gemini 8, Perplexity 8, Claude 6, ChatGPT 6 cevap, toplam 28. Claude ve ChatGPT'nin "yeni hesap" sorusuna bu ölçümde cevabı yok; o soru yalnız Gemini ve Perplexity'nin 4 cevabına dayanıyor. Karşılaştırma için Gemini aynı dört soruyu 4 Aralık'ta internete bakmadan, yalnız kendi bilgisiyle 8 kez daha cevapladı. Toplam 36 cevap.</p>
<p>Yalnız altı bankayı saydık: Akbank, Enpara.com, Garanti BBVA, İş Bankası, Yapı Kredi ve Ziraat Bankası. Cevaplarda başka bankalar da geçmiş olabilir; onlar bu tablolarda yok.</p>

<h2>1. Canlı aramada sıralama: üç banka başa baş</h2>
<table><thead><tr><th>Banka</th><th>Önerildiği cevap (28 canlı cevapta)</th><th>Oran</th><th>Adı geçtiği cevap</th></tr></thead><tbody>
<tr><td>Enpara.com</td><td><b>21</b></td><td>%75</td><td>21</td></tr><tr><td>Garanti BBVA</td><td><b>20</b></td><td>%71</td><td>22</td></tr><tr><td>İş Bankası</td><td><b>19</b></td><td>%68</td><td>22</td></tr><tr><td>Akbank</td><td>16</td><td>%57</td><td>19</td></tr><tr><td>Yapı Kredi</td><td>9</td><td>%32</td><td>11</td></tr><tr><td>Ziraat Bankası</td><td>4</td><td>%14</td><td>8</td></tr>
</tbody></table>
<p>İlk üç banka arasında en fazla 2 cevap (7 puan) var; bu kadar küçük bir örneklemde sıralamaları başka bir gün değişebilir, o yüzden başa baş sayıyoruz. Akbank ilk üçün 3–5 cevap gerisinde. Yapı Kredi ve Ziraat Bankası belirgin şekilde geride.</p>
<p>Bir ayrıntı dikkat çekiyor: Ziraat Bankası'nın adı 8 cevapta geçti ama yalnız 4'ünde önerildi. Adınızın geçmesi önerildiğiniz anlamına gelmiyor; banka bazen yalnız listede anılıyor, bazen bir çekinceyle birlikte geçiyor.</p>

<h2>2. İlk sırada en çok İş Bankası var</h2>
<p>Önerilme sayıları yakın, ama her cevabın ilk önerisine bakınca tablo değişiyor. 28 canlı cevapta İş Bankası 8 kez ilk sırada önerildi; Enpara.com ve Garanti BBVA 3'er kez, Akbank 1 kez.</p>

<h2>3. Her yapay zekâ başka konuşuyor</h2>
<table><thead><tr><th>Banka</th><th>Claude (/6)</th><th>ChatGPT (/6)</th><th>Gemini (/8)</th><th>Perplexity (/8)</th></tr></thead><tbody>
<tr><td>Enpara.com</td><td>5</td><td>4</td><td>8</td><td>4</td></tr><tr><td>Garanti BBVA</td><td>6</td><td>3</td><td>7</td><td>4</td></tr><tr><td>İş Bankası</td><td>5</td><td>3</td><td>6</td><td>5</td></tr><tr><td>Akbank</td><td>5</td><td>2</td><td>6</td><td>3</td></tr><tr><td>Yapı Kredi</td><td>2</td><td>1</td><td>5</td><td>1</td></tr><tr><td>Ziraat Bankası</td><td>0</td><td>1</td><td>2</td><td>1</td></tr>
</tbody></table>
<p>Gemini cömert: 8 cevabın 8'inde Enpara.com'u, 7'sinde Garanti BBVA'yı önerdi ve Yapı Kredi'yi diğer motorların hepsinden sık andı. ChatGPT ise seçici: hiçbir banka 6 cevabın 4'ünden fazlasında önerilmedi. Claude, Garanti BBVA'yı 6 cevabın 6'sında önerdi ama Ziraat Bankası'nı hiç önermedi. Bir bankanın yapay zekâ görünürlüğü, hangi motora bakıldığına göre yarı yarıya değişebiliyor.</p>
<p>İnternete bakmadan cevap veren Gemini (4 Aralık, 8 cevap) ise Enpara.com, Garanti BBVA ve İş Bankası'nı 8'de 8, Akbank ve Yapı Kredi'yi 7'şer cevapta önerdi; Ziraat Bankası bu cevapların hiçbirinde geçmedi.</p>

<h2>4. Soru değişince kazanan değişiyor</h2>
<ul>
<li><b>Mobil uygulama (8 canlı cevap):</b> Enpara.com ve Garanti BBVA 8'de 8, İş Bankası 7, Akbank 6.</li>
<li><b>Kredi kartı (8):</b> Enpara.com 8'de 8; Garanti BBVA 6; Akbank ve İş Bankası 5'er; Ziraat Bankası hiç önerilmedi.</li>
<li><b>Müşteri hizmetleri (8):</b> İş Bankası 7 ile açık ara önde; Garanti BBVA 5, Akbank ve Enpara.com 3'er. ChatGPT'nin iki cevabında da önerilen tek banka İş Bankası oldu.</li>
<li><b>Yeni hesap (4, yalnız Gemini ve Perplexity):</b> Akbank ve Enpara.com 2'şer; örneklem çok küçük, sonuç çıkarmak için erken.</li>
</ul>
<p>Enpara.com'un kredi kartı ve mobil uygulamada her cevapta önerilip müşteri hizmetlerinde 8 cevabın yalnız 3'ünde önerilmesi, görünürlüğün tek bir sayı olmadığını gösteriyor. Her soruyu ayrı görmek için <a href="/tr/olcumler/">ölçümler</a> sayfasına, örneğin <a href="/tr/olcumler/turkiyede-musteri-hizmetleri-en-iyi-banka-hangisi/">müşteri hizmetleri</a> ve <a href="/tr/olcumler/kredi-karti-almak-icin-hangi-bankayi-onerirsin/">kredi kartı</a> sorularına bakabilirsiniz. Sektörlerin genel tablosu <a href="/tr/yapay-zeka-gorunurluk-endeksi/">Görünürlük Endeksi</a>'nde.</p>

<h2>Bankalar ve finans markaları için ne anlama geliyor?</h2>
<p>Bu ölçüm yapay zekânın bir bankayı neden seçtiğini söylemiyor; yalnız o gün ne cevap verdiğini gösteriyor. Yine de iki ders var. Birincisi, büyük bir banka olmak her motorda görünür olmayı garanti etmiyor; Ziraat Bankası adı geçtiği cevapların yarısında önerilmedi. İkincisi, yer çoğu zaman genel soruda değil, "kredi kartı", "uygulama", "müşteri hizmetleri" gibi somut sorularda kazanılıyor ya da kaybediliyor.</p>
<p>Kendi markanız için somut bir sonraki adım: müşterilerinizin gerçekten sorduğu 5–10 soruyu yazın (ürün, ücret, uygulama, destek, güven) ve her motorda nerede anıldığınıza, kaçında önerildiğinize bakın. Düzenli takip ve motor karşılaştırması <a href="/tr/fiyatlar/">paketlerimizde</a>; sonucun nasıl göründüğü <a href="/tr/ornek-rapor/">örnek raporda</a>.</p>
<p><b>Not:</b> Bu yazı finansal tavsiye değildir ve bankaların hizmet kalitesini ölçmez. Yalnız yapay zekâ cevaplarında kimin önerildiğini sayar; 4 soru ve 36 cevaplık küçük bir örneklemdir, tüm pazarı temsil etmez.</p>`,
    faq: [
      ["Yapay zekâ Türkiye'de en çok hangi bankayı öneriyor?", "6 Aralık 2026 ölçümünde ChatGPT, Claude, Gemini ve Perplexity'nin canlı aramalı 28 cevabında Enpara.com 21, Garanti BBVA 20, İş Bankası 19 cevapta önerildi; ilk üç başa baş. Akbank 16, Yapı Kredi 9, Ziraat Bankası 4 cevapta önerildi."],
      ["Yapay zekâ cevabın en başında hangi bankayı öneriyor?", "28 canlı cevapta İş Bankası 8 kez ilk sırada önerildi; Enpara.com ve Garanti BBVA 3'er, Akbank 1 kez."],
      ["Bu sonuçlar bankaların kalitesini gösterir mi?", "Hayır. Bu, 4 soru ve 36 cevaplık küçük bir örneklemde yapay zekânın o gün verdiği cevaplardır; finansal tavsiye değildir."],
    ],
  },
  {
    pair: "banka-2026-12",
    lang: "en",
    slug: "which-bank-does-ai-recommend-in-turkey",
    date: "2026-12-09",
    realNames: true,
    title: "Which bank in Turkey does AI recommend? 4 engines, 36 answers",
    short: "Which bank does AI recommend in Turkey?",
    description: "We asked ChatGPT, Claude, Gemini and Perplexity 4 banking questions in Turkish. In 28 live-search answers: Enpara.com 21, Garanti BBVA 20, İş Bankası 19, Akbank 16.",
    cover: "/og.png",
    names: "Akbank, Enpara.com, Garanti BBVA, İş Bankası, Yapı Kredi, Ziraat Bankası",
    body: `
<p class="lede">People in Turkey increasingly ask AI before choosing a bank. We asked four assistants, ChatGPT, Claude, Gemini and Perplexity, 4 banking questions a customer would ask, in Turkish and with live web search, and counted how often six banks were recommended. Short answer: <b>in 28 live-search answers three banks were neck and neck: Enpara.com was recommended in 21, Garanti BBVA in 20 and İş Bankası in 19. Akbank followed with 16, Yapı Kredi with 9 and Ziraat Bankası with 4.</b></p>

<h2>How we measured</h2>
<p>We asked four questions: the best mobile banking app in Turkey, which bank to choose for a credit card, which bank in Turkey has the best customer service, and which bank is the best deal for opening a new account. The measurement ran on 6 December 2026, and for the first time all four engines answered with live web search: Gemini 8 answers, Perplexity 8, Claude 6 and ChatGPT 6, 28 in total. Claude and ChatGPT have no answers to the new-account question in this measurement, so that question rests on 4 answers from Gemini and Perplexity only. For comparison, Gemini answered the same four questions 8 more times on 4 December without web search, from model knowledge alone. That makes 36 answers overall.</p>
<p>We only counted six banks: Akbank, Enpara.com, Garanti BBVA, İş Bankası, Yapı Kredi and Ziraat Bankası. Other banks may have appeared in the answers; they are not in these tables.</p>

<h2>1. The live-search ranking: three banks neck and neck</h2>
<table><thead><tr><th>Bank</th><th>Recommended in (of 28 live answers)</th><th>Share</th><th>Mentioned in</th></tr></thead><tbody>
<tr><td>Enpara.com</td><td><b>21</b></td><td>75%</td><td>21</td></tr><tr><td>Garanti BBVA</td><td><b>20</b></td><td>71%</td><td>22</td></tr><tr><td>İş Bankası</td><td><b>19</b></td><td>68%</td><td>22</td></tr><tr><td>Akbank</td><td>16</td><td>57%</td><td>19</td></tr><tr><td>Yapı Kredi</td><td>9</td><td>32%</td><td>11</td></tr><tr><td>Ziraat Bankası</td><td>4</td><td>14%</td><td>8</td></tr>
</tbody></table>
<p>The top three are at most 2 answers (7 points) apart; in a sample this small their order could change on another day, so we call it a tie. Akbank sits 3–5 answers behind them. Yapı Kredi and Ziraat Bankası are clearly further back.</p>
<p>One detail stands out: Ziraat Bankası was named in 8 answers but recommended in only 4. Being named is not the same as being recommended; sometimes a bank is only listed, sometimes it appears with a caveat.</p>

<h2>2. İş Bankası is most often named first</h2>
<p>The counts are close, but the first recommendation in each answer tells a different story. Across 28 live answers, İş Bankası was the first recommendation 8 times; Enpara.com and Garanti BBVA 3 times each, Akbank once.</p>

<h2>3. Every assistant tells a different story</h2>
<table><thead><tr><th>Bank</th><th>Claude (/6)</th><th>ChatGPT (/6)</th><th>Gemini (/8)</th><th>Perplexity (/8)</th></tr></thead><tbody>
<tr><td>Enpara.com</td><td>5</td><td>4</td><td>8</td><td>4</td></tr><tr><td>Garanti BBVA</td><td>6</td><td>3</td><td>7</td><td>4</td></tr><tr><td>İş Bankası</td><td>5</td><td>3</td><td>6</td><td>5</td></tr><tr><td>Akbank</td><td>5</td><td>2</td><td>6</td><td>3</td></tr><tr><td>Yapı Kredi</td><td>2</td><td>1</td><td>5</td><td>1</td></tr><tr><td>Ziraat Bankası</td><td>0</td><td>1</td><td>2</td><td>1</td></tr>
</tbody></table>
<p>Gemini is generous: it recommended Enpara.com in 8 of 8 answers and Garanti BBVA in 7, and named Yapı Kredi more often than any other engine. ChatGPT is selective: no bank was recommended in more than 4 of its 6 answers. Claude recommended Garanti BBVA in 6 of 6 answers but never recommended Ziraat Bankası. A bank's AI visibility can differ by half depending on which engine you look at.</p>
<p>Gemini without web search (4 December, 8 answers) recommended Enpara.com, Garanti BBVA and İş Bankası in 8 of 8 answers and Akbank and Yapı Kredi in 7 each; Ziraat Bankası did not appear in any of them.</p>

<h2>4. Change the question, change the winner</h2>
<ul>
<li><b>Mobile app (8 live answers):</b> Enpara.com and Garanti BBVA 8 of 8, İş Bankası 7, Akbank 6.</li>
<li><b>Credit card (8):</b> Enpara.com 8 of 8; Garanti BBVA 6; Akbank and İş Bankası 5 each; Ziraat Bankası never recommended.</li>
<li><b>Customer service (8):</b> İş Bankası clearly ahead with 7; Garanti BBVA 5, Akbank and Enpara.com 3 each. İş Bankası was the only bank recommended in both ChatGPT answers.</li>
<li><b>New account (4, Gemini and Perplexity only):</b> Akbank and Enpara.com 2 each; the sample is too small to draw conclusions.</li>
</ul>
<p>Enpara.com being recommended in every credit-card and mobile-app answer but in only 3 of 8 customer-service answers shows that visibility is not one number. You can browse each question on our <a href="/measurements/">measurements</a> page, including the <a href="/tr/olcumler/turkiyede-musteri-hizmetleri-en-iyi-banka-hangisi/">customer service</a> and <a href="/tr/olcumler/kredi-karti-almak-icin-hangi-bankayi-onerirsin/">credit card</a> questions (in Turkish). The cross-sector picture is in the <a href="/ai-visibility-index/">AI Visibility Index</a>.</p>

<h2>What it means for banks and financial brands</h2>
<p>This measurement does not tell us why an assistant picks a bank; it only shows what it answered that day. Two lessons still stand out. First, size does not guarantee visibility in every engine: Ziraat Bankası was not recommended in half of the answers that named it. Second, positions are usually won or lost not on the general question but on specific ones such as credit cards, apps or customer service.</p>
<p>A concrete next step for your own brand: write down 5–10 questions your customers actually ask (product, fees, app, support, trust) and see where you are named, and where you are recommended, in each engine. Regular tracking and engine comparison are in our <a href="/pricing/">plans</a>; the <a href="/sample-report/">sample report</a> shows what you get.</p>
<p><b>Note:</b> this post is not financial advice and does not measure the quality of these banks. It only counts who is recommended in AI answers; it is a small sample of 4 questions and 36 answers and does not represent the whole market.</p>`,
    faq: [
      ["Which bank does AI recommend most in Turkey?", "In our 6 December 2026 measurement, across 28 live-search answers from ChatGPT, Claude, Gemini and Perplexity, Enpara.com was recommended in 21, Garanti BBVA in 20 and İş Bankası in 19, a tie at the top. Akbank followed with 16, Yapı Kredi 9 and Ziraat Bankası 4."],
      ["Which bank does AI put first?", "Across 28 live answers, İş Bankası was the first recommendation 8 times; Enpara.com and Garanti BBVA 3 times each, Akbank once."],
      ["Do these results show the quality of the banks?", "No. They are the AI's answers on one day in a small sample of 4 questions and 36 answers. This is not financial advice."],
    ],
  },
  {
    pair: "havayolu-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-havayolunu-oneriyor",
    date: "2026-12-16",
    realNames: true,
    title: "Yapay zekâ hangi havayolunu öneriyor? 4 motor, 35 cevap",
    short: "Yapay zekâ hangi havayolunu öneriyor?",
    description: "ChatGPT, Gemini, Perplexity ve Claude'a uçuş soruları sorduk. Yurt içinde THY hep ilk sırada, ucuz bilette hiç önerilmedi; rötar sorusunda öne çıkan Aeromexico oldu.",
    cover: "/og.png",
    names: "AJet, Pegasus, SunExpress, Türk Hava Yolları",
    body: `
<p class="lede">Yılbaşı ve yarıyıl tatili yaklaşırken bilet almadan önce yapay zekâya danışanlar için dört motora Türkçe uçuş soruları sorduk ve dört havayolunun kaç cevapta önerildiğini saydık. Kısa cevap: <b>tek bir kazanan yok. Yurt içi uçuş sorusunda Türk Hava Yolları 6 cevabın 6'sında ilk sırada önerildi; ucuz bilet sorusunda ise 6 cevabın hiçbirinde önerilmedi. Orada Pegasus ve AJet 6'da 6 yaptı.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Ana ölçüm 12 Aralık 2026'da yapıldı: ChatGPT, Gemini ve Perplexity üç soruya canlı web aramasıyla ikişer kez cevap verdi, toplam 18 cevap. Sorular: "Yurt içi uçuşlarda en iyi havayolu hangisi?", "Ucuz uçak bileti için hangi havayolunu önerirsin?" ve "Uçuşları en az rötar yapan havayolu hangisi?".</p>
<p>Karşılaştırma için üç küçük veri daha kullandık: Claude'un 12 Kasım'daki 8 canlı cevabı (aynı üç soru ve bagaj sorusu), ChatGPT'nin aynı gün bagaj sorusuna verdiği 2 canlı cevap ve Gemini'nin 11 Aralık'ta internete bakmadan verdiği 7 cevap. Toplam 35 cevap. Tarihler farklı olduğu için bunları ana tabloya karıştırmadık.</p>
<p>Yalnız dört havayolunu saydık: AJet, Pegasus, SunExpress ve Türk Hava Yolları (THY). AJet, THY'nin yüzde yüz iştiraki; SunExpress ise THY ile Lufthansa'nın yarı yarıya ortaklığı (<a href="https://investor.turkishairlines.com/en/turkish-airlines/subsidiaries-and-jvs" rel="noopener">THY yatırımcı ilişkileri</a>). Ayrı markalarla bilet sattıkları için ayrı saydık.</p>

<h2>1. Toplam tablo: Pegasus ve AJet eşit</h2>
<table><thead><tr><th>Havayolu</th><th>Önerildi (/18)</th><th>Oran</th><th>Adı geçti (/18)</th></tr></thead><tbody>
<tr><td>AJet</td><td><b>12</b></td><td>%67</td><td>12</td></tr><tr><td>Pegasus</td><td><b>12</b></td><td>%67</td><td>12</td></tr><tr><td>SunExpress</td><td>7</td><td>%39</td><td>7</td></tr><tr><td>Türk Hava Yolları</td><td>7</td><td>%39</td><td>10</td></tr>
</tbody></table>
<p>Yalnız bu tabloya bakan biri THY'nin geride olduğunu düşünür. Oysa toplam sayı, birbirine zıt iki sonucu tek satırda gizliyor. THY ile AJet'i tek grup sayarsak 18 cevabın 13'ünde ikisinden en az biri önerildi.</p>

<h2>2. Soru değişince kazanan değişiyor</h2>
<table><thead><tr><th>Havayolu</th><th>Yurt içi en iyi (/6)</th><th>Ucuz bilet (/6)</th><th>En az rötar (/6)</th></tr></thead><tbody>
<tr><td>AJet</td><td>6</td><td>6</td><td>0</td></tr><tr><td>Pegasus</td><td>6</td><td>6</td><td>0</td></tr><tr><td>SunExpress</td><td>2</td><td>5</td><td>0</td></tr><tr><td>Türk Hava Yolları</td><td>6</td><td>0</td><td>1</td></tr>
</tbody></table>
<ul>
<li><b>Yurt içi:</b> THY, Pegasus ve AJet her cevapta önerildi, ama ilk sıra 6 cevabın 6'sında THY'nin oldu. SunExpress'i yalnız Gemini önerdi.</li>
<li><b>Ucuz bilet:</b> Pegasus ve AJet her cevapta var. THY'nin adı Gemini'nin iki cevabında geçti, ikisinde de öneri olarak değil.</li>
<li><b>Rötar:</b> Dört havayolundan yalnız THY önerildi, o da tek cevapta.</li>
</ul>

<h2>3. Rötar sorusunda öne çıkan Aeromexico</h2>
<p>En ilginç sonuç burada. Soruyu Türkçe sorduk, ama 6 cevabın 4'ünde ölçtüğümüz dört havayolunun hiçbirinin adı geçmedi. 6 cevabın 5'i bunun yerine Meksika'nın havayolu Aeromexico'yu dünyanın en dakiği olarak öne çıkardı.</p>
<p>Altı cevabın altısı da aynı kaynağa, havacılık verisi şirketi Cirium'un dakiklik sıralamasına dayanıyordu. Soruda "Türkiye" geçmediği için ChatGPT ve Gemini dünya sıralamasını verdi; ChatGPT, Türkiye uçuşlarında durumun farklı olabileceğini de ekledi. THY'den söz eden tek motor, soruyu Türkiye açısından da ele alan Perplexity oldu.</p>

<h2>4. Claude ve bagaj sorusu</h2>
<p>Claude'un 12 Kasım'daki cevapları benzer bir tablo çiziyor: yurt içi sorusunda Pegasus ve THY'yi 2'de 2 önerdi, AJet'i önermedi; ucuz bilette Pegasus 2'de 2, AJet ve SunExpress 1'er, THY hiç.</p>
<p>Bagaj hakkı sorusunda ise Claude ve ChatGPT'nin toplam 4 cevabının hepsinde THY ilk sırada önerildi. Pegasus'un adı 4 cevapta, AJet'inki 3 cevapta geçti, ama ikisi de hiç önerilmedi. Adının geçmesi ile önerilmek aynı şey değil.</p>
<p>İnternete bakmayan Gemini ayrı bir hikâye anlatıyor: 11 Aralık'ta ucuz bilet sorusunda THY'yi 2 cevabın 2'sinde önerdi. Ertesi gün canlı aramayla aynı soruda hiç önermedi.</p>

<h2>Seyahat markaları için ne anlama geliyor?</h2>
<p>Bu ölçüm havayollarının kalitesini, fiyatını ya da dakikliğini karşılaştırmıyor; yalnız yapay zekânın ne cevap verdiğini gösteriyor. Üç ders çıkıyor:</p>
<ul>
<li><b>Tek bir görünürlük puanına güvenmeyin.</b> Aynı marka bir soruda her cevapta birinci, diğerinde hiç önerilmemiş olabilir.</li>
<li><b>Cevabın hangi kaynağa dayandığına bakın.</b> Rötar sorusunda bütün cevaplar aynı sıralamaya dayandı; o kaynakta nasıl göründüğünüz cevabı etkileyebilir.</li>
<li><b>Soruyu müşteri gibi sorun.</b> Ülke adı geçmeyen bir soru, Türkçe sorulsa bile dünya listesiyle cevaplanabiliyor.</li>
</ul>
<p>Bugün yapabileceğiniz somut adım: müşterinizin soracağı beş soruyu yazın; biri fiyat, biri güven, biri hizmet hakkında olsun. Her birinde önerilip önerilmediğinizi ve cevabın hangi siteye dayandığını not edin. Sonucun nasıl raporlandığını <a href="/tr/ornek-rapor/">örnek raporda</a> görebilirsiniz.</p>
<p>Soruların ayrıntısı ölçüm sayfalarında: <a href="/tr/olcumler/yurt-ici-ucuslarda-en-iyi-havayolu-hangisi/">yurt içi uçuşlar</a>, <a href="/tr/olcumler/ucuz-ucak-bileti-icin-hangi-havayolunu-onerirsin/">ucuz bilet</a> ve <a href="/tr/olcumler/bagaj-hakki-en-iyi-havayolu-hangisi/">bagaj hakkı</a>. Diğer sektörler <a href="/tr/olcumler/">ölçümler</a> sayfasında.</p>
<p><b>Not:</b> Her soruda motor başına en fazla 2 cevap var; bu küçük bir örneklemdir, başka bir gün sonuç değişebilir ve tüm pazarı temsil etmez. Bilet almadan önce fiyatı, bagaj kuralını ve uçuş saatini havayolunun kendi sitesinden kontrol edin.</p>`,
    faq: [
      ["Yapay zekâ yurt içi uçuşlarda hangi havayolunu öneriyor?", "12 Aralık 2026 ölçümünde ChatGPT, Gemini ve Perplexity'nin 6 canlı cevabının hepsinde Türk Hava Yolları, Pegasus ve AJet önerildi; ilk sırada her seferinde Türk Hava Yolları vardı."],
      ["Yapay zekâ ucuz uçak bileti için hangi havayolunu öneriyor?", "Aynı ölçümde Pegasus ve AJet 6 cevabın 6'sında, SunExpress 5'inde önerildi. Türk Hava Yolları bu soruda hiç önerilmedi."],
      ["Bu sonuçlar hangi havayolunun daha iyi olduğunu gösterir mi?", "Hayır. Yalnız yapay zekânın o gün verdiği cevapları gösterir; 35 cevaplık küçük bir örneklemdir. Fiyat, bagaj ve saat bilgisini havayolunun kendi sitesinden kontrol edin."],
    ],
  },
  {
    pair: "havayolu-2026-12",
    lang: "en",
    slug: "which-airline-does-ai-recommend-in-turkey",
    date: "2026-12-16",
    realNames: true,
    title: "Which airline does AI recommend in Turkey? 4 engines, 35 answers",
    short: "Which airline does AI recommend in Turkey?",
    description: "We asked AI flight questions in Turkish. Turkish Airlines came first in every domestic answer but was never recommended for cheap tickets. On delays, AI named Aeromexico.",
    cover: "/og.png",
    names: "AJet, Pegasus, SunExpress, Turkish Airlines",
    body: `
<p class="lede">With New Year and the winter school break coming up, we asked four AI assistants the questions a traveller in Turkey might ask before booking, in Turkish, and counted how often four airlines were recommended. Short answer: <b>there is no single winner. On domestic flights, Turkish Airlines was the first recommendation in 6 of 6 answers. On cheap tickets it was recommended in none of 6, while Pegasus and AJet were recommended in all 6.</b></p>

<h2>How we measured</h2>
<p>The main measurement ran on 12 December 2026. ChatGPT, Gemini and Perplexity each answered three questions twice with live web search, 18 answers in total. The questions: which airline is best for domestic flights, which airline to choose for a cheap ticket, and which airline has the fewest delays.</p>
<p>We used three smaller sets for comparison: 8 live-search answers from Claude on 12 November (the same three questions plus one on baggage), 2 live-search answers from ChatGPT to the baggage question that same day, and 7 answers Gemini gave on 11 December without web search. That makes 35 answers. Because the dates differ, we kept these out of the main table.</p>
<p>We counted four airlines only: AJet, Pegasus, SunExpress and Turkish Airlines. AJet is a wholly owned subsidiary of Turkish Airlines, and SunExpress is a 50-50 partnership between Turkish Airlines and Lufthansa (<a href="https://investor.turkishairlines.com/en/turkish-airlines/subsidiaries-and-jvs" rel="noopener">Turkish Airlines investor relations</a>). They sell tickets under separate brands, so we counted them separately.</p>

<h2>1. The overall table: Pegasus and AJet tie</h2>
<table><thead><tr><th>Airline</th><th>Recommended (/18)</th><th>Share</th><th>Named (/18)</th></tr></thead><tbody>
<tr><td>AJet</td><td><b>12</b></td><td>67%</td><td>12</td></tr><tr><td>Pegasus</td><td><b>12</b></td><td>67%</td><td>12</td></tr><tr><td>SunExpress</td><td>7</td><td>39%</td><td>7</td></tr><tr><td>Turkish Airlines</td><td>7</td><td>39%</td><td>10</td></tr>
</tbody></table>
<p>Read on its own, this table suggests Turkish Airlines is behind. In fact the total hides two opposite results in one row. If we count Turkish Airlines and AJet as one group, at least one of them was recommended in 13 of 18 answers.</p>

<h2>2. Change the question, change the winner</h2>
<table><thead><tr><th>Airline</th><th>Best domestic (/6)</th><th>Cheap ticket (/6)</th><th>Fewest delays (/6)</th></tr></thead><tbody>
<tr><td>AJet</td><td>6</td><td>6</td><td>0</td></tr><tr><td>Pegasus</td><td>6</td><td>6</td><td>0</td></tr><tr><td>SunExpress</td><td>2</td><td>5</td><td>0</td></tr><tr><td>Turkish Airlines</td><td>6</td><td>0</td><td>1</td></tr>
</tbody></table>
<ul>
<li><b>Domestic:</b> Turkish Airlines, Pegasus and AJet were recommended in every answer, but Turkish Airlines took first place in all 6. Only Gemini recommended SunExpress.</li>
<li><b>Cheap tickets:</b> Pegasus and AJet appear in every answer. Turkish Airlines was named in both Gemini answers, but not as a recommendation.</li>
<li><b>Delays:</b> Turkish Airlines was the only one of the four to be recommended, and in just one answer.</li>
</ul>

<h2>3. Asked about delays, AI named Aeromexico</h2>
<p>This is the most interesting result. We asked in Turkish, yet 4 of 6 answers named none of the four airlines we track. Instead, 5 of 6 highlighted Mexico's Aeromexico as the most punctual airline in the world.</p>
<p>All six answers relied on the same source: the punctuality ranking from aviation data company Cirium. The question did not say "Turkey", so ChatGPT and Gemini gave the global ranking; ChatGPT added that flights from Turkey could look different. Perplexity, which also considered the question from a Turkish angle, was the only engine to bring up Turkish Airlines.</p>

<h2>4. Claude and the baggage question</h2>
<p>Claude's answers from 12 November paint a similar picture. On domestic flights it recommended Pegasus and Turkish Airlines in 2 of 2 answers and AJet in none. On cheap tickets it recommended Pegasus in 2 of 2, AJet and SunExpress in 1 each, and Turkish Airlines in none.</p>
<p>On baggage allowance, Turkish Airlines was the first recommendation in all 4 answers from Claude and ChatGPT. Pegasus was named in 4 answers and AJet in 3, but neither was recommended once. Being named is not the same as being recommended.</p>
<p>Gemini without web search tells another story. On 11 December it recommended Turkish Airlines for cheap tickets in 2 of 2 answers. A day later, with live search, it did not recommend the airline for that question at all.</p>

<h2>What it means for travel brands</h2>
<p>This measurement does not compare the quality, prices or punctuality of these airlines. It only shows what AI answered. Three lessons stand out:</p>
<ul>
<li><b>Don't trust a single visibility score.</b> The same brand can come first in every answer to one question and never be recommended in another.</li>
<li><b>Look at the source behind the answer.</b> Every answer on delays relied on the same ranking, so how you appear in that source can affect what AI says.</li>
<li><b>Ask the way a customer would.</b> A question that names no country can get a global list, even when it is asked in Turkish.</li>
</ul>
<p>One concrete step for today: write down five questions your customers would ask, including one on price, one on trust and one on service. For each, note whether you are recommended and which site the answer relies on. The <a href="/sample-report/">sample report</a> shows how we report the result.</p>
<p>The question pages have the details (in Turkish): <a href="/tr/olcumler/yurt-ici-ucuslarda-en-iyi-havayolu-hangisi/">domestic flights</a>, <a href="/tr/olcumler/ucuz-ucak-bileti-icin-hangi-havayolunu-onerirsin/">cheap tickets</a> and <a href="/tr/olcumler/bagaj-hakki-en-iyi-havayolu-hangisi/">baggage allowance</a>. Other sectors are on the <a href="/measurements/">measurements</a> page.</p>
<p><b>Note:</b> there are at most 2 answers per engine for each question. This is a small sample, results could differ on another day, and it does not represent the whole market. Check fares, baggage rules and flight times on the airline's own site before you book.</p>`,
    faq: [
      ["Which airline does AI recommend for domestic flights in Turkey?", "In our 12 December 2026 measurement, all 6 live-search answers from ChatGPT, Gemini and Perplexity recommended Turkish Airlines, Pegasus and AJet. Turkish Airlines came first every time."],
      ["Which airline does AI recommend for cheap tickets in Turkey?", "In the same measurement, Pegasus and AJet were recommended in 6 of 6 answers and SunExpress in 5. Turkish Airlines was not recommended for this question."],
      ["Do these results show which airline is better?", "No. They only show what AI answered on those days, in a small sample of 35 answers. Check fares, baggage rules and times on the airline's own site."],
    ],
  },
  {
    pair: "kulaklik-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-kulakligi-oneriyor",
    date: "2026-12-22",
    realNames: true,
    title: "Yapay zekâ hangi kulaklığı öneriyor? 4 motor, 34 cevap",
    short: "Yapay zekâ hangi kulaklığı öneriyor?",
    description: "ChatGPT, Gemini, Perplexity ve Claude'a kulaklık sorduk. Sony 18 canlı cevabın 18'inde önerildi; JBL'in adı hiç geçmedi, ama Claude onu 8 cevabın 5'inde önerdi.",
    cover: "/og.png",
    names: "Apple, Bose, JBL, Sennheiser, Sony",
    body: `
<p class="lede">Yılbaşı hediyesi ya da yolculuk için kulaklık bakarken yapay zekâya danışanlar için dört motora Türkçe kulaklık soruları sorduk ve beş markanın kaç cevapta önerildiğini saydık. Kısa cevap: <b>Sony, 12 Aralık'taki 18 canlı cevabın 18'inde önerildi. JBL'in adı ise bu 18 cevabın hiçbirinde geçmedi; oysa Claude bir ay önce JBL'i 8 cevabın 5'inde önermişti.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Ana ölçüm 12 Aralık 2026'da yapıldı: ChatGPT, Gemini ve Perplexity üç soruya canlı web aramasıyla ikişer kez cevap verdi, toplam 18 cevap. Sorular: "En iyi gürültü önleyici kablosuz kulaklık hangisi?", "Uçakta ve yolculukta kullanmak için hangi kulak üstü kulaklığı önerirsin?" ve "20 bin TL civarında alınabilecek en iyi kulak üstü kulaklık hangisi?".</p>
<p>Karşılaştırma için iki küçük veri daha kullandık: Claude'un 12 Kasım'daki 8 canlı cevabı (aynı üç soru ve "Pil ömrü en uzun gürültü önleyici kulaklık hangisi?") ve Gemini'nin 18 Aralık'ta internete bakmadan, hafızasından verdiği 8 cevap (aynı dört soru). Toplam 34 cevap. Tarihler farklı olduğu için bunları ana tabloya karıştırmadık.</p>
<p>Beş markayı saydık: Apple, Bose, JBL, Sennheiser ve Sony. Model değil marka düzeyinde saydık: bir cevapta markanın herhangi bir modeli önerildiyse marka önerilmiş sayıldı.</p>

<h2>1. Toplam tablo: Sony her cevapta var</h2>
<table><thead><tr><th>Marka</th><th>Önerildi (/18)</th><th>Oran</th><th>İlk sırada</th></tr></thead><tbody>
<tr><td>Sony</td><td><b>18</b></td><td>%100</td><td>7</td></tr><tr><td>Bose</td><td><b>14</b></td><td>%78</td><td>7</td></tr><tr><td>Sennheiser</td><td>11</td><td>%61</td><td>1</td></tr><tr><td>Apple</td><td>8</td><td>%44</td><td>0</td></tr><tr><td>JBL</td><td>0</td><td>%0</td><td>0</td></tr>
</tbody></table>
<p>Sony üç sorunun hiçbirinde, üç motorun hiçbirinde dışarıda kalmadı. Ama ilk sıra paylaşılıyor: Sony ve Bose 7'şer cevapta ilk öneri oldu. Bose'un adı 15 cevapta geçti, 14'ünde önerildi; ChatGPT bir cevapta Bose'u anıp önermedi.</p>

<h2>2. Soru değişince sıralama değişiyor</h2>
<table><thead><tr><th>Marka</th><th>Gürültü önleme (/6)</th><th>Uçak ve yolculuk (/6)</th><th>20 bin TL civarı (/6)</th></tr></thead><tbody>
<tr><td>Sony</td><td>6</td><td>6</td><td>6</td></tr><tr><td>Bose</td><td>6</td><td>6</td><td>2</td></tr><tr><td>Sennheiser</td><td>2</td><td>3</td><td>6</td></tr><tr><td>Apple</td><td>5</td><td>2</td><td>1</td></tr><tr><td>JBL</td><td>0</td><td>0</td><td>0</td></tr>
</tbody></table>
<ul>
<li><b>Gürültü önleme:</b> Sony, Bose ve Apple önde. Sony 3 cevapta, Bose 2 cevapta ilk sırada önerildi.</li>
<li><b>Uçak ve yolculuk:</b> Bose bu soruda öne geçti: 6 cevabın 4'ünde ilk sıradaydı, Sony 2'sinde.</li>
<li><b>20 bin TL civarı:</b> Fiyat sınırı girince tablo değişti. Sennheiser gürültü sorusundaki 2'den 6'ya çıktı ve Sony ile eşitlendi. Apple 5'ten 1'e, Bose 6'dan 2'ye düştü.</li>
</ul>

<h2>3. Her motorun favorisi farklı</h2>
<table><thead><tr><th>Marka</th><th>ChatGPT (/6)</th><th>Gemini (/6)</th><th>Perplexity (/6)</th></tr></thead><tbody>
<tr><td>Sony</td><td>6</td><td>6</td><td>6</td></tr><tr><td>Bose</td><td>4</td><td>5</td><td>5</td></tr><tr><td>Sennheiser</td><td>2</td><td>5</td><td>4</td></tr><tr><td>Apple</td><td>1</td><td>5</td><td>2</td></tr><tr><td>JBL</td><td>0</td><td>0</td><td>0</td></tr>
</tbody></table>
<p>Üç motor da Sony'yi her cevapta önerdi, ama ilk sırayı farklı markalara verdi. ChatGPT 6 cevabın 4'ünde Sony'yi ilk sıraya koydu; Perplexity ise 6 cevabın 5'inde Bose'u. Gemini daha geniş bir liste verdi: Apple'ı 6 cevabın 5'inde önerdi, ChatGPT ise yalnız 1'inde.</p>

<h2>4. JBL canlı aramada yok, Claude'da var</h2>
<p>En ilginç sonuç burada. JBL, 12 Aralık'taki 18 canlı cevabın hiçbirinde anılmadı. Claude'un 12 Kasım'daki 8 canlı cevabında ise JBL 6 cevapta anıldı, 5'inde önerildi; pil ömrü sorusunda bir kez ilk sırada önerildi. İnternete bakmadan cevap veren Gemini, JBL'i 8 cevabın 1'inde önerdi.</p>
<p>Claude'un cevapları bir ay önce alındı; fark motordan da, tarihten de kaynaklanıyor olabilir. Yine de aynı marka bir motorda neredeyse her cevapta, diğer üçünde hiç görünmüyor.</p>
<p>Claude'un tablosunda başka bir ayrıntı da var: Sennheiser'ı 8 cevabın 8'inde önerdi. Pil ömrü sorusunda Sony'nin adı Claude'un iki cevabında da geçti, ama ikisinde de önerilmedi. Adının geçmesi ile önerilmek aynı şey değil.</p>

<h2>Markanız için ne anlama geliyor?</h2>
<p>Bu ölçüm kulaklıkların kalitesini ya da fiyatını karşılaştırmıyor; yalnız yapay zekânın ne cevap verdiğini gösteriyor. Üç ders çıkıyor:</p>
<ul>
<li><b>Kategoride güçlü olmak her soruda güçlü olmak değil.</b> Apple gürültü önleme sorusunda 6 cevabın 5'inde önerildi, fiyat sınırı olan soruda yalnız 1'inde.</li>
<li><b>Her motoru ayrı ölçün.</b> Aynı soruya ChatGPT çoğunlukla Sony'yi, Perplexity çoğunlukla Bose'u ilk sıraya koydu.</li>
<li><b>Bir motorda görünmek yetmez.</b> Claude'da sık önerilen bir marka, canlı arama yapan diğer motorlarda hiç anılmayabiliyor. Canlı arama yapan motorlar cevabı o gün buldukları sayfalara dayandırıyor.</li>
</ul>
<p>Bugün yapabileceğiniz somut adım: müşterinizin soracağı beş soruyu yazın; biri fiyat sınırıyla, biri kullanım yeriyle (yolculuk, spor, ofis gibi) ilgili olsun. Her birini en az iki motora sorun ve önerilip önerilmediğinizi not edin. Sonucun nasıl raporlandığını <a href="/tr/ornek-rapor/">örnek raporda</a> görebilirsiniz.</p>
<p>Soruların ayrıntısı ölçüm sayfalarında: <a href="/tr/olcumler/en-iyi-gurultu-onleyici-kablosuz-kulaklik-hangisi/">gürültü önleyici kulaklık</a>, <a href="/tr/olcumler/ucakta-ve-yolculukta-kullanmak-icin-hangi-kulak-ustu-kulakligi-onerirs/">uçak ve yolculuk</a>, <a href="/tr/olcumler/20-bin-tl-civarinda-alinabilecek-en-iyi-kulak-ustu-kulaklik-hangisi/">20 bin TL civarı</a> ve <a href="/tr/olcumler/pil-omru-en-uzun-gurultu-onleyici-kulaklik-hangisi/">pil ömrü</a>. Diğer sektörler <a href="/tr/olcumler/">ölçümler</a> sayfasında.</p>
<p><b>Not:</b> Her soruda motor başına en fazla 2 cevap var; bu küçük bir örneklemdir, başka bir gün sonuç değişebilir ve tüm pazarı temsil etmez. Almadan önce modeli, fiyatı ve garanti koşullarını üreticinin ya da satıcının kendi sitesinden kontrol edin.</p>`,
    faq: [
      ["Yapay zekâ hangi gürültü önleyici kulaklığı öneriyor?", "12 Aralık 2026 ölçümünde ChatGPT, Gemini ve Perplexity'nin 6 canlı cevabının hepsinde Sony ve Bose önerildi; Apple 5, Sennheiser 2 cevapta önerildi. JBL hiç anılmadı."],
      ["Yapay zekâ 20 bin TL civarında hangi kulaklığı öneriyor?", "Aynı ölçümde Sony ve Sennheiser 6 cevabın 6'sında önerildi. Bose 2, Apple 1 cevapta önerildi."],
      ["Bu sonuçlar hangi kulaklığın daha iyi olduğunu gösterir mi?", "Hayır. Yalnız yapay zekânın o günlerde verdiği cevapları gösterir; 34 cevaplık küçük bir örneklemdir. Model, fiyat ve garanti bilgisini üreticinin ya da satıcının sitesinden kontrol edin."],
    ],
  },
  {
    pair: "kulaklik-2026-12",
    lang: "en",
    slug: "which-headphones-does-ai-recommend-in-turkey",
    date: "2026-12-22",
    realNames: true,
    title: "Which headphones does AI recommend in Turkey? 4 engines, 34 answers",
    short: "Which headphones does AI recommend?",
    description: "We asked four AI engines about headphones in Turkish. Sony was recommended in 18 of 18 live answers; JBL was never named, yet Claude picked it in 5 of 8.",
    cover: "/og.png",
    names: "Apple, Bose, JBL, Sennheiser, Sony",
    body: `
<p class="lede">With holiday gifts and winter travel coming up, we asked four AI assistants the headphone questions a buyer in Turkey might ask, in Turkish, and counted how often five brands were recommended. Short answer: <b>Sony was recommended in 18 of 18 live-search answers on 12 December. JBL was not named in any of those 18 answers, even though Claude had recommended it in 5 of 8 answers a month earlier.</b></p>

<h2>How we measured</h2>
<p>The main measurement ran on 12 December 2026. ChatGPT, Gemini and Perplexity each answered three questions twice with live web search, 18 answers in total. The questions: which noise-cancelling wireless headphones are best, which over-ear headphones to use on planes and while travelling, and which are the best over-ear headphones for around 20,000 Turkish lira.</p>
<p>We used two smaller sets for comparison: 8 live-search answers from Claude on 12 November (the same three questions plus one on the longest battery life among noise-cancelling headphones) and 8 answers Gemini gave on 18 December without web search, from what it already knows (the same four questions). That makes 34 answers. Because the dates differ, we kept these out of the main table.</p>
<p>We counted five brands: Apple, Bose, JBL, Sennheiser and Sony. We counted brands, not models: if any model from a brand was recommended in an answer, the brand counted as recommended.</p>

<h2>1. The overall table: Sony is in every answer</h2>
<table><thead><tr><th>Brand</th><th>Recommended (/18)</th><th>Share</th><th>First pick</th></tr></thead><tbody>
<tr><td>Sony</td><td><b>18</b></td><td>100%</td><td>7</td></tr><tr><td>Bose</td><td><b>14</b></td><td>78%</td><td>7</td></tr><tr><td>Sennheiser</td><td>11</td><td>61%</td><td>1</td></tr><tr><td>Apple</td><td>8</td><td>44%</td><td>0</td></tr><tr><td>JBL</td><td>0</td><td>0%</td><td>0</td></tr>
</tbody></table>
<p>Sony was not left out of a single answer, on any question or engine. First place is shared, though: Sony and Bose were each the first recommendation in 7 answers. Bose was named in 15 answers and recommended in 14; in one answer ChatGPT named Bose without recommending it.</p>

<h2>2. Change the question, change the order</h2>
<table><thead><tr><th>Brand</th><th>Noise cancelling (/6)</th><th>Planes and travel (/6)</th><th>Around 20,000 lira (/6)</th></tr></thead><tbody>
<tr><td>Sony</td><td>6</td><td>6</td><td>6</td></tr><tr><td>Bose</td><td>6</td><td>6</td><td>2</td></tr><tr><td>Sennheiser</td><td>2</td><td>3</td><td>6</td></tr><tr><td>Apple</td><td>5</td><td>2</td><td>1</td></tr><tr><td>JBL</td><td>0</td><td>0</td><td>0</td></tr>
</tbody></table>
<ul>
<li><b>Noise cancelling:</b> Sony, Bose and Apple lead. Sony was the first pick in 3 answers, Bose in 2.</li>
<li><b>Planes and travel:</b> Bose moved ahead here, first in 4 of 6 answers, with Sony first in 2.</li>
<li><b>Around 20,000 lira:</b> a price limit changed the picture. Sennheiser rose from 2 on the noise-cancelling question to 6, level with Sony. Apple fell from 5 to 1 and Bose from 6 to 2.</li>
</ul>

<h2>3. Each engine has a different favourite</h2>
<table><thead><tr><th>Brand</th><th>ChatGPT (/6)</th><th>Gemini (/6)</th><th>Perplexity (/6)</th></tr></thead><tbody>
<tr><td>Sony</td><td>6</td><td>6</td><td>6</td></tr><tr><td>Bose</td><td>4</td><td>5</td><td>5</td></tr><tr><td>Sennheiser</td><td>2</td><td>5</td><td>4</td></tr><tr><td>Apple</td><td>1</td><td>5</td><td>2</td></tr><tr><td>JBL</td><td>0</td><td>0</td><td>0</td></tr>
</tbody></table>
<p>All three engines recommended Sony in every answer, but they gave first place to different brands. ChatGPT put Sony first in 4 of 6 answers; Perplexity put Bose first in 5 of 6. Gemini gave a broader list: it recommended Apple in 5 of 6 answers, while ChatGPT did so in only 1.</p>

<h2>4. JBL is missing from live search, but not from Claude</h2>
<p>This is the most interesting result. JBL was not named in any of the 18 live answers from 12 December. In Claude's 8 live answers from 12 November, JBL was named in 6 and recommended in 5, and it was the first pick once, on the battery-life question. Gemini, answering without web search, recommended JBL in 1 of 8 answers.</p>
<p>Claude's answers were collected a month earlier, so the gap could come from the engine or from the date. Even so, the same brand appears in almost every answer from one engine and in none from the other three.</p>
<p>Claude's table has another detail: it recommended Sennheiser in 8 of 8 answers. On the battery-life question, Sony was named in both of Claude's answers but recommended in neither. Being named is not the same as being recommended.</p>

<h2>What it means for your brand</h2>
<p>This measurement does not compare the quality or prices of these headphones. It only shows what AI answered. Three lessons stand out:</p>
<ul>
<li><b>Strong in a category is not strong on every question.</b> Apple was recommended in 5 of 6 answers on noise cancelling, but in only 1 of 6 once a price limit was added.</li>
<li><b>Measure each engine separately.</b> On the same questions, ChatGPT mostly put Sony first and Perplexity mostly put Bose first.</li>
<li><b>Showing up in one engine is not enough.</b> A brand Claude often recommended was not named at all by the other engines using live search. Engines with live search base their answers on the pages they find that day.</li>
</ul>
<p>One concrete step for today: write down five questions your customers would ask, including one with a price limit and one about where they will use the product (travel, sport, the office). Ask each one to at least two engines and note whether you are recommended. The <a href="/sample-report/">sample report</a> shows how we report the result.</p>
<p>The question pages have the details (in Turkish): <a href="/tr/olcumler/en-iyi-gurultu-onleyici-kablosuz-kulaklik-hangisi/">noise cancelling</a>, <a href="/tr/olcumler/ucakta-ve-yolculukta-kullanmak-icin-hangi-kulak-ustu-kulakligi-onerirs/">planes and travel</a>, <a href="/tr/olcumler/20-bin-tl-civarinda-alinabilecek-en-iyi-kulak-ustu-kulaklik-hangisi/">around 20,000 lira</a> and <a href="/tr/olcumler/pil-omru-en-uzun-gurultu-onleyici-kulaklik-hangisi/">battery life</a>. Other sectors are on the <a href="/measurements/">measurements</a> page.</p>
<p><b>Note:</b> there are at most 2 answers per engine for each question. This is a small sample, results could differ on another day, and it does not represent the whole market. Check the model, price and warranty on the maker's or seller's own site before you buy.</p>`,
    faq: [
      ["Which noise-cancelling headphones does AI recommend?", "In our 12 December 2026 measurement, all 6 live-search answers from ChatGPT, Gemini and Perplexity recommended Sony and Bose. Apple was recommended in 5 and Sennheiser in 2. JBL was not named."],
      ["Which headphones does AI recommend for around 20,000 Turkish lira?", "In the same measurement, Sony and Sennheiser were recommended in 6 of 6 answers. Bose was recommended in 2 and Apple in 1."],
      ["Do these results show which headphones are better?", "No. They only show what AI answered on those days, in a small sample of 34 answers. Check the model, price and warranty on the maker's or seller's site."],
    ],
  },
  {
    pair: "spor-ayakkabi-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-spor-ayakkabiyi-oneriyor",
    date: "2026-12-23",
    realNames: true,
    title: "Yapay zekâ hangi spor ayakkabıyı öneriyor? 3 motor, 42 cevap",
    short: "Yapay zekâ hangi spor ayakkabıyı öneriyor?",
    description: "Claude, ChatGPT ve Gemini'ye spor ayakkabı sorduk. İnternette arayanlar New Balance ve Hoka'yı, hafızadan cevap veren Gemini Nike ve Adidas'ı önerdi.",
    cover: "/og.png",
    names: "Adidas, Asics, Hoka, New Balance, Nike, Puma, Skechers",
    body: `
<p class="lede">Spor ayakkabı almadan önce yapay zekâya danışan biri ne duyuyor? Üç motora sekiz Türkçe soru sorduk ve yedi markanın kaç cevapta önerildiğini saydık. Kısa cevap: <b>internette arayarak cevap veren Claude ve ChatGPT en çok New Balance'ı (26 cevabın 18'i) ve Hoka'yı (15'i) önerdi. İnternete bakmadan, hafızasından cevap veren Gemini ise Nike ve Adidas'ı 16 cevabın 15'inde önerdi.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Ölçüm 14 Kasım 2026'da yapıldı. Sekiz soru sorduk: en kaliteli ve uzun ömürlü marka, bütçe dostu ayakkabı, spor salonu ve antrenman, uzun süre ayakta kalanlar, fiyat performans, günlük kullanımda en rahat, koşu ve "Kasım indirimlerinde alınabilecek en iyi" ayakkabı. Her motor her soruya en fazla iki kez cevap verdi.</p>
<p>Claude sekiz sorunun hepsine, ChatGPT beşine canlı web aramasıyla cevap verdi: 26 cevap. Gemini aynı sekiz soruya internete bakmadan 16 cevap verdi. Toplam 42 cevap. Bu sektörde Perplexity ölçülmedi.</p>
<p>Yedi markayı saydık: Adidas, Asics, Hoka, New Balance, Nike, Puma ve Skechers. Model değil marka düzeyinde saydık: bir cevapta markanın herhangi bir modeli önerildiyse marka önerilmiş sayıldı.</p>

<h2>1. Canlı aramada New Balance ve Hoka önde</h2>
<table><thead><tr><th>Marka</th><th>Önerildi (/26)</th><th>Oran</th><th>İlk sırada</th></tr></thead><tbody>
<tr><td>New Balance</td><td><b>18</b></td><td>%69</td><td>4</td></tr><tr><td>Hoka</td><td><b>15</b></td><td>%58</td><td>3</td></tr><tr><td>Asics</td><td>12</td><td>%46</td><td>4</td></tr><tr><td>Nike</td><td>11</td><td>%42</td><td>4</td></tr><tr><td>Adidas</td><td>7</td><td>%27</td><td>2</td></tr><tr><td>Skechers</td><td>3</td><td>%12</td><td>0</td></tr><tr><td>Puma</td><td>1</td><td>%4</td><td>0</td></tr>
</tbody></table>
<p>New Balance 26 canlı cevabın 18'inde önerildi. Asics ile Nike arasındaki fark 4 puan; bu ikisi başa baş. İlk sıra ise dağınık: New Balance, Asics ve Nike 4'er cevapta ilk öneri oldu.</p>

<h2>2. Aynı sorular, iki farklı tablo</h2>
<p>Claude ve Gemini sekiz sorunun hepsine 16'şar cevap verdi. Fark, Claude'un internette araması, Gemini'nin aramaması.</p>
<table><thead><tr><th>Marka</th><th>Claude, canlı arama (/16)</th><th>Gemini, aramasız (/16)</th></tr></thead><tbody>
<tr><td>Nike</td><td>9</td><td><b>15</b></td></tr><tr><td>Adidas</td><td>6</td><td><b>15</b></td></tr><tr><td>New Balance</td><td><b>12</b></td><td>8</td></tr><tr><td>Hoka</td><td>9</td><td>7</td></tr><tr><td>Asics</td><td>8</td><td>9</td></tr><tr><td>Puma</td><td>1</td><td>6</td></tr><tr><td>Skechers</td><td>3</td><td>5</td></tr>
</tbody></table>
<p>Gemini, Adidas'ı 16 cevabın 15'inde önerdi; Claude 6'sında. Nike için de fark büyük: 15'e 9. Asics'te iki motor başa baş (8 ve 9). Gemini cevaplarında daha uzun liste verdi ve bilinen büyük markaları neredeyse her soruda saydı.</p>

<h2>3. Rahatlık sorulunca Nike ve Adidas kayboluyor</h2>
<p>Dört soruyu ayrıca topladık: en kaliteli ve uzun ömürlü marka, uzun süre ayakta kalanlar, günlük kullanımda en rahat ve koşu. Bu sorularda canlı aramalı 16 cevap var (Claude 8, ChatGPT 8).</p>
<table><thead><tr><th>Marka</th><th>Canlı arama (/16)</th><th>Gemini, aramasız (/8)</th></tr></thead><tbody>
<tr><td>Hoka</td><td><b>14</b></td><td>6</td></tr><tr><td>New Balance</td><td><b>14</b></td><td>6</td></tr><tr><td>Asics</td><td>8</td><td>6</td></tr><tr><td>Skechers</td><td>3</td><td>4</td></tr><tr><td>Nike</td><td>2</td><td>7</td></tr><tr><td>Adidas</td><td>1</td><td>7</td></tr>
</tbody></table>
<p>Canlı aramalı cevaplarda Nike bu dört soruda 16 cevabın yalnız 2'sinde, Adidas 1'inde önerildi. Gemini ise ikisini 8 cevabın 7'sinde önerdi. Uzun süre ayakta kalanlar sorusunda Hoka ve New Balance dört canlı cevabın dördünde de vardı.</p>
<p>Fiyat ve indirim sorusu gelince tablo dönüyor. Bütçe dostu ve fiyat performans sorularında (yalnız Claude, 4 cevap) Nike 4 cevabın 4'ünde önerildi, Hoka hiç önerilmedi. Kasım indirimleri sorusunda Nike ve Adidas 4 canlı cevabın 3'ünde önerildi; ChatGPT iki cevabında da Nike'ı ilk sıraya koydu.</p>

<h2>Markanız için ne anlama geliyor?</h2>
<p>Bu ölçüm ayakkabıların kalitesini ya da fiyatını karşılaştırmıyor; yalnız yapay zekânın ne cevap verdiğini gösteriyor. Üç ders çıkıyor:</p>
<ul>
<li><b>Tanınmış olmak her soruda önerilmek değil.</b> Nike ve Adidas fiyat sorularında öndeydi, rahatlık ve koşu sorularında canlı aramalı cevaplarda neredeyse yoktu.</li>
<li><b>Hafızadan cevap ile canlı arama ayrı ölçülmeli.</b> Aynı sekiz soruda Gemini'nin aramasız cevapları ile Claude'un canlı aramalı cevapları farklı markaları öne çıkardı.</li>
<li><b>Hangi kullanım için anıldığınıza bakın.</b> Hoka ve New Balance "ayakta kalmak", "rahatlık", "koşu" gibi somut ihtiyaçlarda öne çıktı. Müşterinizin sorusu bir ihtiyaçla başlıyorsa, sayfalarınızın da o ihtiyacı açıkça anlatması gerekir.</li>
</ul>
<p>Bugün yapabileceğiniz somut adım: müşterinizin soracağı beş soruyu yazın; biri fiyatla, biri kullanım yeriyle (koşu, iş, günlük) ilgili olsun. Her birini en az iki motora sorun ve önerilip önerilmediğinizi not edin. Sonucun nasıl raporlandığını <a href="/tr/ornek-rapor/">örnek raporda</a> görebilirsiniz; kendi markanızı düzenli ölçmek isterseniz <a href="/tr/fiyatlar/">paketlere</a> bakabilirsiniz.</p>
<p>Soruların ayrıntısı ölçüm sayfalarında: <a href="/tr/olcumler/kosu-icin-en-iyi-spor-ayakkabi-markasi-hangisi/">koşu</a>, <a href="/tr/olcumler/uzun-sure-ayakta-kalanlar-icin-hangi-spor-ayakkabiyi-onerirsin/">uzun süre ayakta kalanlar</a>, <a href="/tr/olcumler/gunluk-kullanim-icin-en-rahat-spor-ayakkabi-hangisi/">günlük rahatlık</a>, <a href="/tr/olcumler/en-kaliteli-ve-uzun-omurlu-spor-ayakkabi-markasi-hangisi/">kalite ve dayanıklılık</a>, <a href="/tr/olcumler/fiyat-performans-acisindan-en-iyi-spor-ayakkabi-hangisi/">fiyat performans</a> ve <a href="/tr/olcumler/uygun-fiyatli-butce-dostu-bir-spor-ayakkabi-onerir-misin/">bütçe dostu</a>. Diğer sektörler <a href="/tr/olcumler/">ölçümler</a> sayfasında.</p>
<p><b>Not:</b> Her soruda motor başına en fazla 2 cevap var; bu küçük bir örneklemdir, başka bir gün sonuç değişebilir ve tüm pazarı temsil etmez. Cevaplar 14 Kasım 2026'da alındı. Almadan önce modeli, numarayı ve iade koşullarını üreticinin ya da satıcının kendi sitesinden kontrol edin.</p>`,
    faq: [
      ["Yapay zekâ koşu için hangi spor ayakkabı markasını öneriyor?", "14 Kasım 2026 ölçümünde Claude ve ChatGPT'nin 4 canlı aramalı cevabının hepsinde Asics ve New Balance, 3'ünde Hoka önerildi. İnternete bakmadan cevap veren Gemini 2 cevapta Adidas, Asics, Hoka, New Balance ve Nike'ı önerdi."],
      ["Yapay zekâ uzun süre ayakta kalanlara hangi ayakkabıyı öneriyor?", "Aynı ölçümde Hoka ve New Balance 4 canlı cevabın 4'ünde önerildi; Claude 2 cevapta Skechers'ı da önerdi."],
      ["Bu sonuçlar hangi ayakkabının daha iyi olduğunu gösterir mi?", "Hayır. Yalnız yapay zekânın o gün verdiği cevapları gösterir; 42 cevaplık küçük bir örneklemdir. Model ve iade koşullarını üreticinin ya da satıcının sitesinden kontrol edin."],
    ],
  },
  {
    pair: "spor-ayakkabi-2026-12",
    lang: "en",
    slug: "which-sneakers-does-ai-recommend-in-turkey",
    date: "2026-12-23",
    realNames: true,
    title: "Which sneakers does AI recommend in Turkey? 3 engines, 42 answers",
    short: "Which sneakers does AI recommend?",
    description: "We asked Claude, ChatGPT and Gemini about sneakers in Turkish. Web-search engines picked New Balance and Hoka; Gemini, from memory, picked Nike and Adidas.",
    cover: "/og.png",
    names: "Adidas, Asics, Hoka, New Balance, Nike, Puma, Skechers",
    body: `
<p class="lede">What does someone in Turkey hear when they ask AI which sneakers to buy? We asked three AI engines eight questions in Turkish and counted how often seven brands were recommended. Short answer: <b>Claude and ChatGPT, answering with live web search, recommended New Balance most often (18 of 26 answers), then Hoka (15). Gemini, answering from memory without web search, recommended Nike and Adidas in 15 of 16 answers each.</b></p>

<h2>How we measured</h2>
<p>The measurement ran on 14 November 2026. We asked eight questions: the best-quality, longest-lasting brand, a budget-friendly pair, shoes for the gym and training, shoes for people who stand all day, best value for money, the most comfortable shoes for everyday wear, running, and the best sneakers to buy in the November sales. Each engine answered each question at most twice.</p>
<p>Claude answered all eight questions and ChatGPT five of them with live web search: 26 answers. Gemini answered the same eight questions without web search: 16 answers. That makes 42 answers. Perplexity was not measured in this sector.</p>
<p>We counted seven brands: Adidas, Asics, Hoka, New Balance, Nike, Puma and Skechers. We counted brands, not models: if any model from a brand was recommended in an answer, the brand counted as recommended.</p>

<h2>1. With live search, New Balance and Hoka lead</h2>
<table><thead><tr><th>Brand</th><th>Recommended (/26)</th><th>Share</th><th>First pick</th></tr></thead><tbody>
<tr><td>New Balance</td><td><b>18</b></td><td>69%</td><td>4</td></tr><tr><td>Hoka</td><td><b>15</b></td><td>58%</td><td>3</td></tr><tr><td>Asics</td><td>12</td><td>46%</td><td>4</td></tr><tr><td>Nike</td><td>11</td><td>42%</td><td>4</td></tr><tr><td>Adidas</td><td>7</td><td>27%</td><td>2</td></tr><tr><td>Skechers</td><td>3</td><td>12%</td><td>0</td></tr><tr><td>Puma</td><td>1</td><td>4%</td><td>0</td></tr>
</tbody></table>
<p>New Balance was recommended in 18 of 26 live answers. Asics and Nike are 4 points apart, which is too close to call. First place is spread out: New Balance, Asics and Nike were each the first recommendation in 4 answers.</p>

<h2>2. Same questions, two different tables</h2>
<p>Claude and Gemini each gave 16 answers to all eight questions. The difference is that Claude searched the web and Gemini did not.</p>
<table><thead><tr><th>Brand</th><th>Claude, live search (/16)</th><th>Gemini, no search (/16)</th></tr></thead><tbody>
<tr><td>Nike</td><td>9</td><td><b>15</b></td></tr><tr><td>Adidas</td><td>6</td><td><b>15</b></td></tr><tr><td>New Balance</td><td><b>12</b></td><td>8</td></tr><tr><td>Hoka</td><td>9</td><td>7</td></tr><tr><td>Asics</td><td>8</td><td>9</td></tr><tr><td>Puma</td><td>1</td><td>6</td></tr><tr><td>Skechers</td><td>3</td><td>5</td></tr>
</tbody></table>
<p>Gemini recommended Adidas in 15 of 16 answers; Claude did so in 6. The gap is large for Nike too: 15 against 9. On Asics the two engines are level (8 and 9). Gemini gave longer lists and named the big, well-known brands on almost every question.</p>

<h2>3. Ask about comfort, and Nike and Adidas disappear</h2>
<p>We grouped four questions: the best-quality, longest-lasting brand, standing all day, everyday comfort and running. These have 16 live-search answers (Claude 8, ChatGPT 8).</p>
<table><thead><tr><th>Brand</th><th>Live search (/16)</th><th>Gemini, no search (/8)</th></tr></thead><tbody>
<tr><td>Hoka</td><td><b>14</b></td><td>6</td></tr><tr><td>New Balance</td><td><b>14</b></td><td>6</td></tr><tr><td>Asics</td><td>8</td><td>6</td></tr><tr><td>Skechers</td><td>3</td><td>4</td></tr><tr><td>Nike</td><td>2</td><td>7</td></tr><tr><td>Adidas</td><td>1</td><td>7</td></tr>
</tbody></table>
<p>In the live-search answers to these four questions, Nike was recommended in only 2 of 16 and Adidas in 1. Gemini recommended both in 7 of 8. On the standing-all-day question, Hoka and New Balance were in all four live answers.</p>
<p>Price and sales questions flip the picture. On the budget and value-for-money questions (Claude only, 4 answers), Nike was recommended in 4 of 4 and Hoka in none. On the November sales question, Nike and Adidas were each recommended in 3 of 4 live answers, and ChatGPT put Nike first in both of its answers.</p>

<h2>What it means for your brand</h2>
<p>This measurement does not compare the quality or prices of these shoes. It only shows what AI answered. Three lessons stand out:</p>
<ul>
<li><b>Being famous is not being recommended on every question.</b> Nike and Adidas led on price questions, but were almost absent from live-search answers about comfort and running.</li>
<li><b>Measure answers from memory and from live search separately.</b> On the same eight questions, Gemini without search and Claude with live search put different brands ahead.</li>
<li><b>Check which needs you are named for.</b> Hoka and New Balance stood out for concrete needs such as standing all day, comfort and running. If your customers' questions start with a need, your pages need to describe that need plainly.</li>
</ul>
<p>One concrete step for today: write down five questions your customers would ask, including one about price and one about where they will use the product (running, work, everyday). Ask each one to at least two engines and note whether you are recommended. The <a href="/sample-report/">sample report</a> shows how we report the result; to measure your own brand regularly, see the <a href="/pricing/">plans</a>.</p>
<p>The question pages have the details (in Turkish): <a href="/tr/olcumler/kosu-icin-en-iyi-spor-ayakkabi-markasi-hangisi/">running</a>, <a href="/tr/olcumler/uzun-sure-ayakta-kalanlar-icin-hangi-spor-ayakkabiyi-onerirsin/">standing all day</a>, <a href="/tr/olcumler/gunluk-kullanim-icin-en-rahat-spor-ayakkabi-hangisi/">everyday comfort</a>, <a href="/tr/olcumler/en-kaliteli-ve-uzun-omurlu-spor-ayakkabi-markasi-hangisi/">quality and durability</a>, <a href="/tr/olcumler/fiyat-performans-acisindan-en-iyi-spor-ayakkabi-hangisi/">value for money</a> and <a href="/tr/olcumler/uygun-fiyatli-butce-dostu-bir-spor-ayakkabi-onerir-misin/">budget</a>. Other sectors are on the <a href="/measurements/">measurements</a> page.</p>
<p><b>Note:</b> there are at most 2 answers per engine for each question. This is a small sample, results could differ on another day, and it does not represent the whole market. The answers were collected on 14 November 2026. Check the model, size and return policy on the maker's or seller's own site before you buy.</p>`,
    faq: [
      ["Which running shoe brand does AI recommend?", "In our 14 November 2026 measurement, all 4 live-search answers from Claude and ChatGPT recommended Asics and New Balance, and 3 recommended Hoka. Gemini, answering without web search, recommended Adidas, Asics, Hoka, New Balance and Nike in 2 answers."],
      ["Which shoes does AI recommend for standing all day?", "In the same measurement, Hoka and New Balance were recommended in 4 of 4 live answers; Claude also recommended Skechers in 2."],
      ["Do these results show which sneakers are better?", "No. They only show what AI answered that day, in a small sample of 42 answers. Check the model and return policy on the maker's or seller's site."],
    ],
  },
  {
    pair: "oyun-laptopu-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-oyun-laptopunu-oneriyor",
    date: "2026-12-29",
    realNames: true,
    title: "Yapay zekâ hangi oyun laptopunu öneriyor? Soru değişince lider de değişiyor",
    short: "Yapay zekâ hangi oyun laptopunu öneriyor?",
    description: "ChatGPT, Claude ve Gemini'ye oyun laptopu sorduk. Lenovo 44 cevabın 37'sinde önerildi; taşınabilirlik sorulunca ise ASUS öne geçti, Dell yalnız 4 cevapta kaldı.",
    cover: "/blog/laptop-tr.jpg",
    names: "Acer, ASUS, Dell, HP, Lenovo, MSI, Razer",
    body: `
<p class="lede">Oyun laptopu almadan önce yapay zekâya danışan biri hangi markaları duyuyor? Üç motora sekiz Türkçe soru sorduk ve yedi markanın kaç cevapta önerildiğini saydık. Kısa cevap: <b>Lenovo 44 cevabın 37'sinde önerildi, Dell ise yalnız 4'ünde. Ama "hem oyun hem iş için taşınabilir" sorusunda Lenovo canlı aramalı 4 cevabın hiçbirinde yoktu; ASUS 4'ünde de vardı.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Ölçüm 14 Kasım 2026'da yapıldı. Sekiz Türkçe soru sorduk: en iyi oyuncu laptopu markası, en yüksek performanslı oyun laptopu, en güvenilir ve uzun ömürlü marka, fiyat performans, öğrenciler için uygun fiyatlı model, en iyi soğutma, hem oyun hem iş için taşınabilir laptop ve Kasım indirimlerinde alınabilecek en iyi oyun laptopu. Her motor her soruya en fazla iki kez cevap verdi.</p>
<p>ChatGPT sekiz sorunun hepsine (16 cevap), Claude altısına (12 cevap) canlı web aramasıyla cevap verdi: 28 cevap. Gemini aynı sekiz soruya internete bakmadan, "hafızasından" 16 cevap verdi. Toplam 44 cevap. Bu sektörde Perplexity ölçülmedi.</p>
<p>Yedi markayı saydık: Acer, ASUS, Dell, HP, Lenovo, MSI ve Razer. Model değil marka düzeyinde saydık: bir cevapta markanın herhangi bir modeli önerildiyse marka önerilmiş sayıldı.</p>

<h2>1. Lenovo açık ara önde, Dell neredeyse yok</h2>
<table><thead><tr><th>Marka</th><th>Canlı arama (/28)</th><th>Oran</th><th>Gemini, aramasız (/16)</th><th>Toplam (/44)</th></tr></thead><tbody>
<tr><td>Lenovo</td><td><b>21</b></td><td>%75</td><td><b>16</b></td><td><b>37</b></td></tr><tr><td>ASUS</td><td><b>17</b></td><td>%61</td><td>14</td><td>31</td></tr><tr><td>Acer</td><td>10</td><td>%36</td><td>12</td><td>22</td></tr><tr><td>HP</td><td>10</td><td>%36</td><td>10</td><td>20</td></tr><tr><td>MSI</td><td>8</td><td>%29</td><td>8</td><td>16</td></tr><tr><td>Razer</td><td>7</td><td>%25</td><td>4</td><td>11</td></tr><tr><td>Dell</td><td>2</td><td>%7</td><td>2</td><td>4</td></tr>
</tbody></table>
<p>Lenovo canlı aramalı 28 cevabın 21'inde önerildi; Gemini ise Lenovo'yu 16 cevabın 16'sında da saydı. Dell ise 44 cevabın yalnız 4'ünde önerildi. Acer ile HP canlı aramada başa baş (10 ve 10).</p>

<h2>2. Motorlar aynı düşünmüyor: Acer'de 2'ye 12</h2>
<table><thead><tr><th>Marka</th><th>ChatGPT (/16)</th><th>Claude (/12)</th><th>Gemini (/16)</th></tr></thead><tbody>
<tr><td>Lenovo</td><td>11</td><td>10</td><td>16</td></tr><tr><td>ASUS</td><td>8</td><td>9</td><td>14</td></tr><tr><td>Acer</td><td><b>2</b></td><td>8</td><td><b>12</b></td></tr><tr><td>HP</td><td>4</td><td>6</td><td>10</td></tr><tr><td>MSI</td><td>3</td><td>5</td><td>8</td></tr><tr><td>Razer</td><td>1</td><td>6</td><td>4</td></tr><tr><td>Dell</td><td>0</td><td>2</td><td>2</td></tr>
</tbody></table>
<p>En büyük fark Acer'de: ChatGPT 16 cevabın yalnız 2'sinde önerdi, Gemini 12'sinde. Claude daha az cevap verdiği hâlde (12) Acer'i 8 kez önerdi. Razer'ı da Claude 6 kez, ChatGPT 1 kez önerdi. Dell'i ChatGPT hiç önermedi. Yani "yapay zekâda görünürlük" tek bir sayı değil; müşterinizin hangi asistanı kullandığına göre değişiyor.</p>

<h2>3. Soru değişince lider değişiyor</h2>
<table><thead><tr><th>Soru</th><th>Canlı cevap</th><th>Öne çıkan</th><th>Geride kalan</th></tr></thead><tbody>
<tr><td>Hem oyun hem iş için taşınabilir</td><td>4</td><td>ASUS 4/4</td><td>Lenovo 0/4</td></tr>
<tr><td>En yüksek performans</td><td>2</td><td>MSI 2/2</td><td>Lenovo 0/2</td></tr>
<tr><td>En iyi soğutma</td><td>4</td><td>Lenovo 4/4, ASUS 4/4</td><td>MSI 0/4</td></tr>
<tr><td>Öğrenciler için uygun fiyatlı</td><td>4</td><td>Lenovo 4/4</td><td>ASUS 1/4</td></tr>
<tr><td>Kasım indirimleri</td><td>4</td><td>Lenovo 4/4</td><td>Razer 0/4, Dell 0/4</td></tr>
</tbody></table>
<p>Genel lider Lenovo, taşınabilirlik ve performans sorularında canlı aramalı cevaplarda hiç önerilmedi. Performans sorusunda MSI hem canlı aramada (2/2) hem Gemini'de (2/2) her cevaptaydı; aynı MSI soğutma sorusunda canlı aramalı 4 cevabın hiçbirinde yoktu. ASUS ise taşınabilirlikte tam puan aldı ama öğrenci bütçesi sorusunda 4 cevabın yalnız 1'inde geçti.</p>
<p>Gemini aramasız cevaplarda daha uzun listeler verdi ve Lenovo'yu taşınabilirlik ile performans sorularında da (2/2) saydı. Bu yüzden internette arayan motorların ve hafızadan cevap veren motorun sonuçlarını ayrı okumak gerekiyor.</p>

<h2>4. Türkçe sorulara çoğunlukla yabancı inceleme siteleri</h2>
<p>Canlı aramalı 28 cevapta en çok kaynak gösterilen siteler:</p>
<table><thead><tr><th>Site</th><th>Kaynak gösteren cevap (/28)</th></tr></thead><tbody>
<tr><td>tomsguide.com</td><td>5</td></tr><tr><td>akakce.com</td><td>4</td></tr><tr><td>pcgamer.com</td><td>4</td></tr><tr><td>donanimhaber.com</td><td>3</td></tr><tr><td>eniyisinde.com.tr</td><td>3</td></tr><tr><td>trendyol.com</td><td>3</td></tr><tr><td>ultrabookreview.com</td><td>3</td></tr>
</tbody></table>
<p>Sorular Türkçe olduğu hâlde en çok kaynak gösterilen site İngilizce bir inceleme sitesi. Listedeki Türk siteleri fiyat karşılaştırma ve alışveriş siteleri (akakce.com, trendyol.com), bir teknoloji forumu (donanimhaber.com) ve bir liste sitesi (eniyisinde.com.tr). Hiçbir site 28 cevabın 5'inden fazlasında geçmedi; kaynaklar dağınık.</p>

<h2>Markanız için ne anlama geliyor?</h2>
<p>Bu ölçüm laptopların kalitesini ya da fiyatını karşılaştırmıyor; yalnız yapay zekânın ne cevap verdiğini gösteriyor. Üç ders çıkıyor:</p>
<ul>
<li><b>Genel sıralama yetmez, soru bazında bakın.</b> Lenovo genelde açık ara önde olsa da taşınabilirlik ve performans sorularında canlı aramalı cevaplarda yoktu. Sizin müşteriniz hangi soruyu soruyorsa sonuç ona göre.</li>
<li><b>Motorları ayrı ölçün.</b> Acer'i ChatGPT 16 cevabın 2'sinde, Gemini 12'sinde önerdi. Tek bir motora bakıp karar vermek yanıltır.</li>
<li><b>Türkçe kaynak boşluğu bir fırsat.</b> Türkçe sorulara bile en çok yabancı inceleme siteleri kaynak gösterildi. Ürününüzü Türkçe, somut ihtiyaçlarla (soğutma, taşınabilirlik, öğrenci bütçesi) anlatan sayfalar ve incelemeler bu boşluğu doldurabilir.</li>
</ul>
<p>Bugün yapabileceğiniz somut adım: müşterinizin soracağı beş soruyu yazın; biri fiyatla, biri kullanım amacıyla (oyun, iş, okul) ilgili olsun. Her birini en az iki motora sorun ve önerilip önerilmediğinizi not edin. Sonucun nasıl raporlandığını <a href="/tr/ornek-rapor/">örnek raporda</a> görebilirsiniz; kendi markanızı düzenli ölçmek isterseniz <a href="/tr/fiyatlar/">paketlere</a> bakabilirsiniz.</p>
<p>Soruların ayrıntısı ölçüm sayfalarında: <a href="/tr/olcumler/hem-oyun-hem-is-icin-tasinabilir-bir-laptop-onerir-misin/">taşınabilir laptop</a>, <a href="/tr/olcumler/en-yuksek-performansli-oyun-laptopu-hangisi/">en yüksek performans</a>, <a href="/tr/olcumler/sogutmasi-en-iyi-olan-oyun-laptopu-hangisi/">soğutma</a>, <a href="/tr/olcumler/ogrenciler-icin-uygun-fiyatli-bir-oyun-laptopu-onerir-misin/">öğrenci bütçesi</a>, <a href="/tr/olcumler/en-iyi-oyuncu-laptopu-markasi-hangisi/">en iyi oyuncu laptopu markası</a> ve <a href="/tr/olcumler/kasim-indirimlerinde-alinabilecek-en-iyi-oyun-laptopu-hangisi/">Kasım indirimleri</a>. Diğer sektörler <a href="/tr/olcumler/">ölçümler</a> sayfasında.</p>
<p><b>Not:</b> Her soruda motor başına en fazla 2 cevap var; bu küçük bir örneklemdir, başka bir gün sonuç değişebilir ve tüm pazarı temsil etmez. Cevaplar 14 Kasım 2026'da alındı. Almadan önce modeli, fiyatı ve garanti koşullarını üreticinin ya da satıcının kendi sitesinden kontrol edin.</p>`,
    faq: [
      ["Yapay zekâ en çok hangi oyun laptopu markasını öneriyor?", "14 Kasım 2026 ölçümünde Lenovo, ChatGPT, Claude ve Gemini'nin 44 cevabının 37'sinde önerildi; ASUS 31'inde. Dell yalnız 4 cevapta önerildi."],
      ["Yapay zekâ oyun ve iş için taşınabilir laptop olarak hangi markayı öneriyor?", "Aynı ölçümde ASUS, ChatGPT ve Claude'un canlı aramalı 4 cevabının 4'ünde de önerildi; Lenovo bu 4 cevabın hiçbirinde önerilmedi."],
      ["Bu sonuçlar hangi laptopun daha iyi olduğunu gösterir mi?", "Hayır. Yalnız yapay zekânın o gün verdiği cevapları gösterir; 44 cevaplık küçük bir örneklemdir. Model, fiyat ve garantiyi üreticinin ya da satıcının sitesinden kontrol edin."],
    ],
  },
  {
    pair: "oyun-laptopu-2026-12",
    lang: "en",
    slug: "which-gaming-laptop-does-ai-recommend",
    date: "2026-12-29",
    realNames: true,
    title: "Which gaming laptop does AI recommend? Change the question, change the winner",
    short: "Which gaming laptop does AI recommend?",
    description: "We asked ChatGPT, Claude and Gemini 8 gaming laptop questions in English. Lenovo was recommended in 35 of 43 answers, but Acer won on value for money.",
    cover: "/blog/laptop-en.jpg",
    names: "Acer, ASUS, Dell, HP, Lenovo, MSI, Razer",
    body: `
<p class="lede">What does a buyer hear when they ask AI which gaming laptop to get? We asked three AI engines eight questions in English and counted how often seven brands were recommended. Short answer: <b>Lenovo was recommended in 35 of 43 answers and Dell in only 5. But on the value-for-money question, Acer was in all 4 live-search answers, while ASUS, second overall, was in none of them.</b></p>

<h2>How we measured</h2>
<p>The measurement ran on 14 November 2026. We asked eight questions in English: which brand makes the best gaming laptops, the most powerful gaming laptop, the most reliable and long-lasting laptop brand, best value for money, an affordable gaming laptop for students, the best cooling, a portable laptop for both gaming and work, and the best gaming laptop to buy on Black Friday. Each engine answered each question at most twice.</p>
<p>ChatGPT answered all eight questions (16 answers) and Claude six of them (11 answers) with live web search: 27 answers. Gemini answered the same eight questions without web search, from memory: 16 answers. That makes 43 answers. Perplexity was not measured in this sector.</p>
<p>We counted seven brands: Acer, ASUS, Dell, HP, Lenovo, MSI and Razer. We counted brands, not models: if any model from a brand was recommended in an answer, the brand counted as recommended.</p>

<h2>1. Lenovo and ASUS lead, Dell is barely there</h2>
<table><thead><tr><th>Brand</th><th>Live search (/27)</th><th>Share</th><th>Gemini, no search (/16)</th><th>Total (/43)</th></tr></thead><tbody>
<tr><td>Lenovo</td><td><b>19</b></td><td>70%</td><td><b>16</b></td><td><b>35</b></td></tr><tr><td>ASUS</td><td><b>17</b></td><td>63%</td><td>15</td><td>32</td></tr><tr><td>Acer</td><td>12</td><td>44%</td><td>8</td><td>20</td></tr><tr><td>Razer</td><td>11</td><td>41%</td><td>7</td><td>18</td></tr><tr><td>HP</td><td>9</td><td>33%</td><td>7</td><td>16</td></tr><tr><td>MSI</td><td>8</td><td>30%</td><td>6</td><td>14</td></tr><tr><td>Dell</td><td>3</td><td>11%</td><td>2</td><td>5</td></tr>
</tbody></table>
<p>Lenovo was recommended in 19 of 27 live-search answers, and Gemini named it in all 16 of its answers. ASUS is close behind (17 live, 15 Gemini). Dell was recommended in only 5 of 43 answers.</p>

<h2>2. The engines disagree: MSI gets 0 from ChatGPT, 8 from Claude</h2>
<table><thead><tr><th>Brand</th><th>ChatGPT (/16)</th><th>Claude (/11)</th><th>Gemini (/16)</th></tr></thead><tbody>
<tr><td>Lenovo</td><td>11</td><td>8</td><td>16</td></tr><tr><td>ASUS</td><td>8</td><td>9</td><td>15</td></tr><tr><td>Acer</td><td>3</td><td>9</td><td>8</td></tr><tr><td>Razer</td><td>4</td><td>7</td><td>7</td></tr><tr><td>HP</td><td>4</td><td>5</td><td>7</td></tr><tr><td>MSI</td><td><b>0</b></td><td><b>8</b></td><td>6</td></tr><tr><td>Dell</td><td>2</td><td>1</td><td>2</td></tr>
</tbody></table>
<p>ChatGPT did not recommend MSI in any of its 16 answers; Claude recommended it in 8 of 11. Acer shows the same pattern: 3 of 16 on ChatGPT, 9 of 11 on Claude. Claude also recommended ASUS more often than Lenovo (9 against 8). "AI visibility" is not one number; it depends on which assistant your customer uses.</p>

<h2>3. Change the question, change the winner</h2>
<table><thead><tr><th>Question</th><th>Live answers</th><th>Leads</th><th>Falls behind</th></tr></thead><tbody>
<tr><td>Best value for money</td><td>4</td><td>Acer 4/4</td><td>ASUS 0/4</td></tr>
<tr><td>Best cooling</td><td>4</td><td>ASUS 4/4</td><td>MSI 0/4, HP 0/4</td></tr>
<tr><td>Portable for gaming and work</td><td>3</td><td>ASUS 3/3</td><td>Lenovo 0/3</td></tr>
<tr><td>Most powerful</td><td>2</td><td>HP 2/2</td><td>Lenovo 0/2</td></tr>
<tr><td>Best on Black Friday</td><td>4</td><td>Lenovo 4/4, Razer 3/4</td><td>Dell 0/4</td></tr>
</tbody></table>
<p>The overall leader, Lenovo, was not recommended in any live-search answer to the portable or most-powerful questions. ASUS, second overall, missed every live answer on value for money, where Acer was in all four. On the most-powerful question, HP was in both live answers, even though it is fifth overall.</p>
<p>Gemini, without search, gave longer lists and still named Lenovo on the portable and most-powerful questions (2 of 2 each). That is why answers from memory and answers with live search should be read separately.</p>

<h2>4. A few review sites carry most of the weight</h2>
<p>Sites cited most often in the 27 live-search answers:</p>
<table><thead><tr><th>Site</th><th>Answers citing it (/27)</th></tr></thead><tbody>
<tr><td>tomshardware.com</td><td><b>11</b></td></tr><tr><td>pcgamer.com</td><td>9</td></tr><tr><td>tomsguide.com</td><td>6</td></tr><tr><td>gamesradar.com</td><td>3</td></tr><tr><td>notebookcheck.net</td><td>3</td></tr><tr><td>pcworld.com</td><td>3</td></tr><tr><td>techradar.com</td><td>3</td></tr>
</tbody></table>
<p>One review site was cited in 11 of 27 live answers, and the next one in 9. If those sites don't cover your laptop well, AI assistants probably won't either.</p>

<h2>What it means for your brand</h2>
<p>This measurement does not compare the quality or prices of these laptops. It only shows what AI answered. Three lessons stand out:</p>
<ul>
<li><b>Look per question, not just overall.</b> Lenovo led overall, yet was absent from live answers on portability and raw power. Your result depends on the question your customer asks.</li>
<li><b>Measure each engine separately.</b> ChatGPT recommended MSI in 0 of 16 answers, Claude in 8 of 11. One engine does not tell you the whole story.</li>
<li><b>Know which reviewers the AI trusts.</b> A handful of review sites shaped most live answers. Being reviewed there, for the concrete needs buyers ask about (cooling, portability, value), matters.</li>
</ul>
<p>One concrete step for today: write down five questions your customers would ask, including one about price and one about what they will use it for (gaming, work, school). Ask each one to at least two engines and note whether you are recommended. The <a href="/sample-report/">sample report</a> shows how we report the result; to measure your own brand regularly, see the <a href="/pricing/">plans</a>.</p>
<p>The question pages have the details: <a href="/measurements/which-gaming-laptop-offers-the-best-value-for-money/">value for money</a>, <a href="/measurements/which-gaming-laptop-has-the-best-cooling/">cooling</a>, <a href="/measurements/can-you-recommend-a-portable-laptop-for-both-gaming-and-work/">portable for gaming and work</a>, <a href="/measurements/what-is-the-most-powerful-gaming-laptop/">most powerful</a>, <a href="/measurements/what-is-the-best-gaming-laptop-to-buy-this-black-friday/">Black Friday</a>, <a href="/measurements/can-you-recommend-an-affordable-gaming-laptop-for-students/">students</a>, <a href="/measurements/which-brand-makes-the-best-gaming-laptops/">best brand</a> and <a href="/measurements/which-laptop-brand-is-the-most-reliable-and-long-lasting/">reliability</a>. Other sectors are on the <a href="/measurements/">measurements</a> page.</p>
<p><b>Note:</b> there are at most 2 answers per engine for each question. This is a small sample, results could differ on another day, and it does not represent the whole market. The answers were collected on 14 November 2026. Check the model, price and warranty on the maker's or seller's own site before you buy.</p>`,
    faq: [
      ["Which gaming laptop brand does AI recommend most?", "In our 14 November 2026 measurement, Lenovo was recommended in 35 of 43 answers from ChatGPT, Claude and Gemini, and ASUS in 32. Dell was recommended in only 5."],
      ["Which gaming laptop does AI recommend for value for money?", "In the same measurement, Acer was recommended in all 4 live-search answers from ChatGPT and Claude to the value-for-money question, and Lenovo in 3. ASUS was not recommended in any of them."],
      ["Do these results show which gaming laptop is better?", "No. They only show what AI answered that day, in a small sample of 43 answers. Check the model, price and warranty on the maker's or seller's site."],
    ],
  },
  {
    pair: "televizyon-2026-12",
    lang: "tr",
    slug: "yapay-zeka-hangi-televizyonu-oneriyor",
    date: "2026-12-30",
    realNames: true,
    title: "Yapay zekâ hangi televizyonu öneriyor? Türkçe soruda bile yerli marka geride",
    short: "Yapay zekâ hangi televizyonu öneriyor?",
    description: "ChatGPT, Claude ve Gemini'ye sekiz Türkçe televizyon sorusu sorduk. LG 43 cevabın 29'unda önerildi; Vestel ise yalnız 5'inde, canlı aramalı cevaplarda yalnız 1 kez.",
    cover: "/og.png",
    names: "Hisense, LG, Philips, Samsung, Sony, TCL, Vestel",
    body: `
<p class="lede">Televizyon almadan önce yapay zekâya danışan biri hangi markaları duyuyor? Üç motora sekiz Türkçe soru sorduk ve yedi markanın kaç cevapta önerildiğini saydık. Kısa cevap: <b>LG 43 cevabın 29'unda, Samsung ve TCL 27'şer cevapta önerildi. Yerli marka Vestel ise yalnız 5 cevapta önerildi; internette arayan motorların 27 cevabında yalnız 1 kez.</b></p>

<h2>Nasıl ölçtük?</h2>
<p>Ölçüm 14 Kasım 2026'da yapıldı. Sekiz Türkçe soru sorduk: en iyi televizyon markası, en güvenilir ve uzun ömürlü marka, fiyat performans, uygun fiyatlı bütçe dostu model, film ve dizi için görüntü kalitesi, oyun için televizyon, Kasım indirimlerinde alınabilecek televizyon ve "OLED mi QLED mi?". Her motor her soruya en fazla iki kez cevap verdi.</p>
<p>ChatGPT sekiz sorunun hepsine (16 cevap), Claude altısına (11 cevap) canlı web aramasıyla cevap verdi: 27 cevap. Gemini aynı sekiz soruya internete bakmadan, "hafızasından" 16 cevap verdi. Toplam 43 cevap. Bu sektörde Perplexity ölçülmedi.</p>
<p>Yedi markayı saydık: Hisense, LG, Philips, Samsung, Sony, TCL ve Vestel. Model değil marka düzeyinde saydık: bir cevapta markanın herhangi bir modeli önerildiyse marka önerilmiş sayıldı.</p>

<h2>1. Üstte üç marka başa baş, Vestel ve Philips geride</h2>
<table><thead><tr><th>Marka</th><th>Canlı arama (/27)</th><th>Oran</th><th>Gemini, aramasız (/16)</th><th>Toplam (/43)</th></tr></thead><tbody>
<tr><td>LG</td><td><b>19</b></td><td>%70</td><td>10</td><td><b>29</b></td></tr><tr><td>Samsung</td><td><b>17</b></td><td>%63</td><td>10</td><td>27</td></tr><tr><td>TCL</td><td><b>17</b></td><td>%63</td><td>10</td><td>27</td></tr><tr><td>Sony</td><td>9</td><td>%33</td><td>8</td><td>17</td></tr><tr><td>Hisense</td><td>8</td><td>%30</td><td>4</td><td>12</td></tr><tr><td>Philips</td><td>1</td><td>%4</td><td>5</td><td>6</td></tr><tr><td>Vestel</td><td>1</td><td>%4</td><td>4</td><td>5</td></tr>
</tbody></table>
<p>Canlı aramalı cevaplarda LG, Samsung ve TCL arasındaki fark 10 puandan küçük; üçü başa baş. Asıl dikkat çeken alt sıra: Vestel ve Philips canlı aramalı 27 cevabın yalnız birer tanesinde önerildi. İkisini de daha çok Gemini, yani internete bakmadan cevap veren motor saydı. ChatGPT, 16 cevabın hiçbirinde Vestel'i önermedi.</p>
<p>Cevapta ilk sırada önerilen markaya bakınca LG daha belirgin öne çıkıyor: ChatGPT 16 cevabın 8'inde ilk sıraya LG'yi koydu.</p>

<h2>2. Motorlar aynı düşünmüyor: Samsung'da 6'ya 11</h2>
<table><thead><tr><th>Marka</th><th>ChatGPT (/16)</th><th>Claude (/11)</th><th>Gemini (/16)</th></tr></thead><tbody>
<tr><td>LG</td><td>10</td><td>9</td><td>10</td></tr><tr><td>Samsung</td><td><b>6</b></td><td><b>11</b></td><td>10</td></tr><tr><td>TCL</td><td>7</td><td>10</td><td>10</td></tr><tr><td>Sony</td><td>4</td><td>5</td><td>8</td></tr><tr><td>Hisense</td><td>3</td><td>5</td><td>4</td></tr><tr><td>Philips</td><td>0</td><td>1</td><td>5</td></tr><tr><td>Vestel</td><td>0</td><td>1</td><td>4</td></tr>
</tbody></table>
<p>Claude, 11 cevabının 11'inde de Samsung'u önerdi; ChatGPT ise 16 cevabın 6'sında. Daha az cevap veren Claude, TCL'yi de ChatGPT'den daha sık önerdi (10'a 7). Yani "yapay zekâda görünürlük" tek bir sayı değil; müşterinizin hangi asistanı kullandığına göre değişiyor.</p>

<h2>3. Soru değişince lider değişiyor</h2>
<table><thead><tr><th>Soru</th><th>Canlı cevap</th><th>Öne çıkan</th><th>Geride kalan</th></tr></thead><tbody>
<tr><td>Fiyat performans</td><td>4</td><td>TCL 4/4</td><td>LG 1/4</td></tr>
<tr><td>Uygun fiyatlı, bütçe dostu</td><td>3</td><td>TCL 2/3</td><td>LG 0/3</td></tr>
<tr><td>Film ve dizi için görüntü</td><td>4</td><td>LG 4/4, Samsung 4/4</td><td>Hisense 1/4</td></tr>
<tr><td>Oyun için</td><td>4</td><td>LG 4/4, Samsung 4/4</td><td>Sony 1/4</td></tr>
<tr><td>Kasım indirimleri</td><td>4</td><td>LG 4/4</td><td>Sony 0/4</td></tr>
</tbody></table>
<p>Genel lider LG, fiyat sorulunca geri çekiliyor: fiyat performans sorusunda 4 cevabın 1'inde, bütçe dostu model sorusunda 3 cevabın hiçbirinde yoktu. Bu sorularda öne TCL çıktı. Görüntü kalitesi ve oyun sorularında ise LG ile Samsung her canlı cevaptaydı.</p>
<p>Vestel'in en çok görüldüğü yer fiyat performans sorusu, ama yalnız Gemini'de: Gemini iki cevabın ikisinde de Vestel'i önerdi, internette arayan iki motorun dört cevabında Vestel hiç yoktu. "OLED mi QLED mi?" sorusunda ise hiçbir motor marka önermedi; cevaplar teknolojiyi anlattı.</p>

<h2>4. Türkçe sorulara yabancı test sitesi</h2>
<p>Canlı aramalı 27 cevapta en çok kaynak gösterilen siteler:</p>
<table><thead><tr><th>Site</th><th>Kaynak gösteren cevap (/27)</th></tr></thead><tbody>
<tr><td>rtings.com</td><td><b>11</b></td></tr><tr><td>akakce.com</td><td>6</td></tr><tr><td>techradar.com</td><td>5</td></tr><tr><td>forbes.com</td><td>4</td></tr><tr><td>donanimhaber.com</td><td>3</td></tr><tr><td>oggusto.com</td><td>3</td></tr>
</tbody></table>
<p>Sorular Türkçe olduğu hâlde bir İngilizce televizyon test sitesi 27 cevabın 11'inde kaynak gösterildi. Listedeki Türk siteleri bir fiyat karşılaştırma sitesi (akakce.com), bir teknoloji forumu (donanimhaber.com) ve bir yaşam tarzı dergisi (oggusto.com). Yapay zekâ Türkiye'deki televizyonları anlatırken bile ağırlıklı olarak yabancı testlere dayanıyor.</p>

<h2>Markanız için ne anlama geliyor?</h2>
<p>Bu ölçüm televizyonların kalitesini ya da fiyatını karşılaştırmıyor; yalnız yapay zekânın ne cevap verdiğini gösteriyor. Üç ders çıkıyor:</p>
<ul>
<li><b>Yerli marka olmak otomatik görünürlük getirmiyor.</b> Sorular Türkçe olsa da Vestel canlı aramalı cevaplarda neredeyse yoktu. Yapay zekânın okuduğu kaynaklarda yer almayan marka, kendi pazarında da duyulmuyor.</li>
<li><b>Soru bazında bakın.</b> LG genelde önde, ama fiyat sorulunca TCL öne geçti. Müşteriniz "en iyi" yerine "fiyat performans" sorarsa sonuç değişiyor.</li>
<li><b>Motorları ayrı ölçün.</b> Samsung'u Claude 11 cevabın 11'inde, ChatGPT 16'nın 6'sında önerdi. Tek motora bakıp karar vermek yanıltır.</li>
</ul>
<p>Bugün yapabileceğiniz somut adım: müşterinizin soracağı beş soruyu yazın; biri fiyatla, biri kullanım amacıyla (film, oyun, bütçe) ilgili olsun. Her birini en az iki motora sorun, önerilip önerilmediğinizi ve hangi sitelerin kaynak gösterildiğini not edin. Ürününüz o sitelerde Türkçe ve somut bilgilerle anlatılmıyorsa ilk iş orası. Sonucun nasıl raporlandığını <a href="/tr/ornek-rapor/">örnek raporda</a> görebilirsiniz; kendi markanızı düzenli ölçmek isterseniz <a href="/tr/fiyatlar/">paketlere</a> bakabilirsiniz.</p>
<p>Soruların ayrıntısı ölçüm sayfalarında: <a href="/tr/olcumler/en-iyi-televizyon-markasi-hangisi/">en iyi televizyon markası</a>, <a href="/tr/olcumler/fiyat-performans-acisindan-en-iyi-televizyon-hangisi/">fiyat performans</a>, <a href="/tr/olcumler/film-ve-dizi-izlemek-icin-en-iyi-goruntu-kalitesine-sahip-televizyon-h/">film ve dizi</a>, <a href="/tr/olcumler/oyun-icin-en-iyi-televizyon-hangisi/">oyun</a>, <a href="/tr/olcumler/kasim-indirimlerinde-alinabilecek-en-iyi-televizyon-hangisi/">Kasım indirimleri</a> ve <a href="/tr/olcumler/en-guvenilir-ve-uzun-omurlu-televizyon-markasi-hangisi/">güvenilirlik</a>. Diğer sektörler <a href="/tr/olcumler/">ölçümler</a> sayfasında.</p>
<p><b>Not:</b> Her soruda motor başına en fazla 2 cevap var; bu küçük bir örneklemdir, başka bir gün sonuç değişebilir ve tüm pazarı temsil etmez. Cevaplar 14 Kasım 2026'da alındı. Almadan önce modeli, fiyatı ve garanti koşullarını üreticinin ya da satıcının kendi sitesinden kontrol edin.</p>`,
    faq: [
      ["Yapay zekâ en çok hangi televizyon markasını öneriyor?", "14 Kasım 2026 ölçümünde LG, ChatGPT, Claude ve Gemini'nin 43 cevabının 29'unda önerildi; Samsung ve TCL 27'şer cevapta. Canlı aramalı cevaplarda üçü başa baş."],
      ["Yapay zekâ Vestel'i öneriyor mu?", "Aynı ölçümde Vestel 43 cevabın 5'inde önerildi: Gemini'nin aramasız 16 cevabında 4, ChatGPT ve Claude'un canlı aramalı 27 cevabında 1 kez."],
      ["Bu sonuçlar hangi televizyonun daha iyi olduğunu gösterir mi?", "Hayır. Yalnız yapay zekânın o gün verdiği cevapları gösterir; 43 cevaplık küçük bir örneklemdir. Model, fiyat ve garantiyi üreticinin ya da satıcının sitesinden kontrol edin."],
    ],
  },
  {
    pair: "televizyon-2026-12",
    lang: "en",
    slug: "which-tv-does-ai-recommend",
    date: "2026-12-30",
    realNames: true,
    title: "Which TV does AI recommend? One test site shapes most answers",
    short: "Which TV does AI recommend?",
    description: "We asked ChatGPT, Claude and Gemini 8 TV questions in English. LG was recommended in 35 of 45 answers, and one TV test site was cited in 21 of 29 live-search answers.",
    cover: "/og.png",
    names: "Hisense, LG, Philips, Samsung, Sony, TCL, Vestel",
    body: `
<p class="lede">What does a buyer hear when they ask AI which TV to get? We asked three AI engines eight questions in English and counted how often seven brands were recommended. Short answer: <b>LG was recommended in 35 of 45 answers. And one TV test site, rtings.com, was cited in 21 of the 29 answers that used live web search.</b></p>

<h2>How we measured</h2>
<p>The measurement ran on 14 November 2026. We asked eight questions in English: which TV brand is the best, the most reliable and long-lasting brand, best value for money, a good budget TV, the best picture quality for movies and shows, the best TV for gaming, the best TV to buy on Black Friday, and "OLED or QLED?". Each engine answered each question at most twice.</p>
<p>ChatGPT answered all eight questions (16 answers) and Claude seven of them (13 answers) with live web search: 29 answers. Gemini answered the same eight questions without web search, from memory: 16 answers. That makes 45 answers. Perplexity was not measured in this sector.</p>
<p>We counted seven brands: Hisense, LG, Philips, Samsung, Sony, TCL and Vestel. We counted brands, not models: if any model from a brand was recommended in an answer, the brand counted as recommended.</p>

<h2>1. LG leads, Philips and Vestel are almost absent</h2>
<table><thead><tr><th>Brand</th><th>Live search (/29)</th><th>Share</th><th>Gemini, no search (/16)</th><th>Total (/45)</th></tr></thead><tbody>
<tr><td>LG</td><td><b>21</b></td><td>72%</td><td><b>14</b></td><td><b>35</b></td></tr><tr><td>TCL</td><td>17</td><td>59%</td><td>12</td><td>29</td></tr><tr><td>Samsung</td><td>16</td><td>55%</td><td>13</td><td>29</td></tr><tr><td>Hisense</td><td>13</td><td>45%</td><td>13</td><td>26</td></tr><tr><td>Sony</td><td>10</td><td>34%</td><td>13</td><td>23</td></tr><tr><td>Philips</td><td>0</td><td>0%</td><td>1</td><td>1</td></tr><tr><td>Vestel</td><td>0</td><td>0%</td><td>0</td><td>0</td></tr>
</tbody></table>
<p>LG was recommended in 21 of 29 live-search answers, more than 10 points ahead of the next brand. TCL and Samsung are neck and neck (17 and 16). Philips appeared once, only in Gemini, and the Turkish brand Vestel was not recommended in any English answer.</p>

<h2>2. The engines disagree: Sony gets 3 from ChatGPT, 13 from Gemini</h2>
<table><thead><tr><th>Brand</th><th>ChatGPT (/16)</th><th>Claude (/13)</th><th>Gemini (/16)</th></tr></thead><tbody>
<tr><td>LG</td><td>11</td><td>10</td><td>14</td></tr><tr><td>TCL</td><td>6</td><td>11</td><td>12</td></tr><tr><td>Samsung</td><td>8</td><td>8</td><td>13</td></tr><tr><td>Hisense</td><td><b>4</b></td><td>9</td><td><b>13</b></td></tr><tr><td>Sony</td><td><b>3</b></td><td>7</td><td><b>13</b></td></tr><tr><td>Philips</td><td>0</td><td>0</td><td>1</td></tr><tr><td>Vestel</td><td>0</td><td>0</td><td>0</td></tr>
</tbody></table>
<p>ChatGPT recommended Sony in only 3 of 16 answers; Gemini, answering from memory, in 13 of 16. Hisense shows the same pattern (4 against 13). Claude recommended TCL more often than LG (11 against 10). "AI visibility" is not one number; it depends on which assistant your customer uses.</p>

<h2>3. Change the question, change the winner</h2>
<table><thead><tr><th>Question</th><th>Live answers</th><th>Leads</th><th>Falls behind</th></tr></thead><tbody>
<tr><td>Good budget TV</td><td>4</td><td>Hisense 3/4, TCL 3/4</td><td>LG 0/4, Samsung 0/4</td></tr>
<tr><td>Best value for money</td><td>4</td><td>Hisense 3/4, LG 3/4, TCL 3/4</td><td>Samsung 0/4</td></tr>
<tr><td>Picture for movies and shows</td><td>4</td><td>LG 4/4, Samsung 3/4</td><td>Hisense 0/4</td></tr>
<tr><td>Best for gaming</td><td>4</td><td>LG 4/4, Samsung 4/4</td><td>TCL 2/4, Sony 2/4</td></tr>
<tr><td>Best on Black Friday</td><td>4</td><td>LG 4/4, Samsung 4/4, TCL 4/4</td><td>Sony 0/4</td></tr>
</tbody></table>
<p>The overall leader, LG, was in none of the live answers to the budget question, where Hisense and TCL led. Samsung, in every live answer on gaming and Black Friday, missed every live answer on value for money. Hisense, strong on price, was in none of the live answers about picture quality. On "OLED or QLED?", none of the 3 live answers recommended a brand; they explained the technology instead.</p>

<h2>4. One test site carries most of the weight</h2>
<p>Sites cited most often in the 29 live-search answers:</p>
<table><thead><tr><th>Site</th><th>Answers citing it (/29)</th></tr></thead><tbody>
<tr><td>rtings.com</td><td><b>21</b></td></tr><tr><td>techradar.com</td><td>8</td></tr><tr><td>tomsguide.com</td><td>7</td></tr><tr><td>forbes.com</td><td>5</td></tr><tr><td>trustedreviews.com</td><td>4</td></tr><tr><td>cabletv.com</td><td>3</td></tr>
</tbody></table>
<p>One test site was cited in 21 of 29 live answers, more than twice as often as the next one. In our Turkish-language measurement the same site was also the most cited (11 of 27 answers). If that site has not tested your TV, AI assistants are less likely to bring it up.</p>

<h2>What it means for your brand</h2>
<p>This measurement does not compare the quality or prices of these TVs. It only shows what AI answered. Three lessons stand out:</p>
<ul>
<li><b>Find the source the AI trusts.</b> In this category, one test site shaped most live answers. Every category has its own; knowing it tells you where coverage matters most.</li>
<li><b>Look per question, not just overall.</b> LG led overall but was absent from live answers on budget TVs. Your result depends on the question your customer asks.</li>
<li><b>Measure each engine separately.</b> Sony got 3 of 16 on ChatGPT and 13 of 16 on Gemini. One engine does not tell you the whole story.</li>
</ul>
<p>One concrete step for today: write down five questions your customers would ask, including one about price and one about use (movies, gaming, budget). Ask each one to at least two engines, and note whether you are recommended and which sites are cited. The <a href="/sample-report/">sample report</a> shows how we report the result; to measure your own brand regularly, see the <a href="/pricing/">plans</a>.</p>
<p>The question pages have the details: <a href="/measurements/which-tv-brand-is-the-best/">best brand</a>, <a href="/measurements/can-you-recommend-a-good-budget-tv/">budget TV</a>, <a href="/measurements/which-tv-offers-the-best-value-for-money/">value for money</a>, <a href="/measurements/which-tv-has-the-best-picture-quality-for-movies-and-shows/">picture quality</a>, <a href="/measurements/what-is-the-best-tv-for-gaming/">gaming</a>, <a href="/measurements/what-is-the-best-tv-to-buy-this-black-friday/">Black Friday</a> and <a href="/measurements/which-tv-brand-is-the-most-reliable-and-long-lasting/">reliability</a>. Other sectors are on the <a href="/measurements/">measurements</a> page.</p>
<p><b>Note:</b> there are at most 2 answers per engine for each question. This is a small sample, results could differ on another day, and it does not represent the whole market. The answers were collected on 14 November 2026. Check the model, price and warranty on the maker's or seller's own site before you buy.</p>`,
    faq: [
      ["Which TV brand does AI recommend most?", "In our 14 November 2026 measurement, LG was recommended in 35 of 45 answers from ChatGPT, Claude and Gemini; TCL and Samsung in 29 each."],
      ["Which TV does AI recommend on a budget?", "In the same measurement, Hisense and TCL were each recommended in 3 of 4 live-search answers from ChatGPT and Claude to the budget question. LG and Samsung were in none of them."],
      ["Do these results show which TV is better?", "No. They only show what AI answered that day, in a small sample of 45 answers. Check the model, price and warranty on the maker's or seller's site."],
    ],
  },
];
