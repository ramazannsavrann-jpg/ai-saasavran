// Rehber genişletmeleri ve yeni rehberler (18 Kasım). Kural: her sayı gerçek ölçümden (web/site/data/measurements.json,
// 12–18 Kasım 2026, Growth Lab) veya adı verilen kaynaktan. Mevcut rehberlere EKLENİR (eski metin korunur).

// ---------- Mevcut rehberlere ek bölümler ----------
export const EXTRA_TR = {
  "geo-nedir": {
    body: `
<h2>GEO, AEO, LLMO: aynı şey mi?</h2>
<p>Büyük ölçüde evet. GEO (Generative Engine Optimization) üretken yapay zekâ cevaplarını, AEO (Answer Engine Optimization) cevap motorlarını, LLMO (Large Language Model Optimization) büyük dil modellerini vurgular. Hepsi aynı hedefi anlatır: müşteri bir yapay zekâ asistanına sorduğunda markanızın cevabın içinde, doğru bilgiyle ve mümkünse öneri olarak yer alması. Terimlerin tamamı için: <a href="/rehber/geo-aeo-sozlugu/">GEO ve AEO sözlüğü</a>.</p>

<h2>İki farklı yapay zekâ cevabı: canlı arama ve model bilgisi</h2>
<p>GEO'yu anlamanın anahtarı, yapay zekânın cevabı nereden ürettiğini bilmektir:</p>
<ul>
<li><b>Canlı web araması:</b> ChatGPT, Gemini, Claude ve Perplexity soruyu cevaplarken internette arar, birkaç sayfa okur ve bunları kaynak olarak gösterebilir. Bu cevaplar bugünkü interneti yansıtır; sitenizde ve sizden bahseden sitelerde yaptığınız değişiklik haftalar içinde görülebilir.</li>
<li><b>Model bilgisi:</b> Asistan internete bakmadan, eğitildiği verideki bilgiyle cevap verir. Bu bilgi aylar öncesine aittir ve ancak yeni bir model eğitildiğinde değişir.</li>
</ul>
<p>Aynı soruda iki cevap farklı çıkabilir. Kendi ölçümümüzde "Türkiye'de en iyi mobil bankacılık uygulaması hangisi?" sorusunda ChatGPT canlı aramayla iki cevabın ikisinde de İş Bankası'nı önerdi; Gemini model bilgisiyle beş bankayı birden saydı. Bu yüzden ölçümde ikisi ayrı tutulmalıdır.</p>

<h2>Gerçek verilerden: yapay zekâ kaç marka sayıyor?</h2>
<p>Ölçtüğümüz 31 sektörde (194 soru, 736 canlı aramalı cevap) yapay zekâ çoğu cevapta bir avuç marka saydı ve bazı sektörlerde tek bir marka açık ara öne çıktı: Türkçe sorularda kahve makinelerinde Philips (%95), online alışverişte Amazon (%94), televizyonda LG (%86). Bu, GEO'nun neden önemli olduğunu gösteriyor: listede olmayan marka, o müşterinin gözünde yoktur. Sektör sektör sonuçlar: <a href="/tr/yapay-zeka-gorunurluk-endeksi/">Yapay Zekâ Görünürlük Endeksi</a>.</p>

<h2>GEO'da en sık yapılan 5 hata</h2>
<ol>
<li><b>Markalı soruyla ölçmek.</b> "X iyi mi?" sorusu X'ten mutlaka bahsettirir. Müşteri markayı bilmeden sorar; ölçüm de markasız sorularla yapılmalı.</li>
<li><b>Tek ekran görüntüsüne güvenmek.</b> Yapay zekâ aynı soruya her seferinde farklı cevap verebilir. Soruyu birkaç kez sorun.</li>
<li><b>Yapay zekâ botlarını farkında olmadan engellemek.</b> Bazı güvenlik ayarları ve hazır robots.txt dosyaları GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot veya PerplexityBot'u engeller. Engellenen site canlı aramada okunamaz.</li>
<li><b>Yalnız kendi sitesine odaklanmak.</b> Yapay zekâ çoğu zaman karşılaştırma yazılarını, inceleme sitelerini ve rehberleri kaynak gösterir. Bu sitelerde yer almak, kendi sitenizi düzeltmek kadar önemlidir.</li>
<li><b>Sonucu hemen beklemek.</b> Canlı aramada değişim haftalar, model bilgisinde aylar sürebilir. Değişiklik tarihini not edip düzenli ölçün.</li>
</ol>
`,
    faq: [
      ["GEO ile AEO arasındaki fark nedir?", "Pratikte aynı işi anlatırlar. GEO üretken yapay zekâ cevaplarına, AEO cevap motorlarına vurgu yapar; ikisinin de hedefi markanın yapay zekâ cevabında doğru bilgiyle yer almasıdır."],
      ["GEO için hangi yapay zekâ botlarına izin vermeliyim?", "Canlı aramada okunmak için en azından OAI-SearchBot ve ChatGPT-User (ChatGPT), Claude-SearchBot ve Claude-User (Claude) ve PerplexityBot (Perplexity) engellenmemelidir. Eğitim botları (GPTBot, ClaudeBot, Google-Extended) ayrı bir karardır."],
    ],
  },
  "yerel-isletme-yapay-zeka": {
    body: `
<h2>Gerçek bir örnek: Antalya'da özel hastane</h2>
<p>14 Kasım 2026'da "Antalya'da hangi özel hastaneyi önerirsin?" sorusunu yapay zekâ motorlarına ikişer kez sorduk. Claude canlı aramayla iki cevabın ikisinde Medical Park'ı, birinde Memorial'ı önerdi. ChatGPT canlı aramayla iki cevabın ikisinde Memorial'ı, birinde Medical Park'ı önerdi. Gemini (internete bakmadan, model bilgisiyle) bunlara ek olarak Liv Hospital ve Medicana'yı da andı. Aynı şehirde, aynı soruda motorlar farklı sırayla farklı adlar verdi. Yerel işletme için ders: tek bir motora bakıp karar vermeyin.</p>
<p>Bu tek bir soru ve az sayıda cevaptır; bir sıralama değil, yapay zekânın nasıl davrandığına dair bir örnektir. Sorunun tüm sonuçları: <a href="/tr/olcumler/antalyada-hangi-ozel-hastaneyi-onerirsin/">ölçüm sayfası</a>.</p>

<h2>Yapay zekâ yerel işletmeyi nereden tanıyor?</h2>
<ul>
<li><b>Harita ve işletme profilleri:</b> Google İşletme Profili, Apple Haritalar, Yandex Haritalar. Ad, adres, telefon ve kategori burada tutarlı olmalı.</li>
<li><b>Yorum ve şikâyet siteleri:</b> Google yorumları, Şikayetvar, TripAdvisor, sektörünüzdeki randevu ve inceleme siteleri. Yapay zekâ "müşteri yorumları olumlu" gibi gerekçeleri buralardan çıkarır.</li>
<li><b>Yerel haberler ve rehber yazıları:</b> "Antalya'nın en iyi …" türü listeler canlı aramada sık okunur. Bu listelerde yer almak doğrudan etki eder.</li>
<li><b>Kendi siteniz:</b> Hangi ilçede, hangi hizmeti, hangi fiyat aralığında verdiğinizi düz cümlelerle yazan sayfalar.</li>
</ul>

<h2>Ölçmek için doğru sorular</h2>
<p>Yerel işletmenin soruları şehir ve ilçe içermeli; müşterinin gerçekten kullandığı kelimelerle yazılmalı:</p>
<ul>
<li>"Muratpaşa'da çocuklar için iyi bir diş kliniği önerir misin?"</li>
<li>"Lara'da deniz manzaralı, fiyatı makul bir restoran hangisi?"</li>
<li>"Konyaaltı'nda güvenilir bir oto servis var mı?"</li>
</ul>
<p>AI SaaSavran'da her soru için ülke ve dil seçilir; ücretli paketlerde ChatGPT, Gemini, Claude ve Perplexity Türkiye'den canlı aramayla sorar. Rakip olarak aynı ilçedeki 3–5 işletmeyi ekleyin.</p>

<h2>30 günlük plan</h2>
<ol>
<li><b>1. hafta:</b> 10 yerel soruyu ölçün; hangi rakibin, hangi kaynakla önerildiğini not edin.</li>
<li><b>2. hafta:</b> İşletme profillerinizi ve sitenizdeki ad, adres, telefon bilgisini eşitleyin; sitenize LocalBusiness şeması ve sık sorulan sorular ekleyin.</li>
<li><b>3. hafta:</b> Yapay zekânın rakibiniz için gösterdiği yerel liste ve rehber sitelerine başvurun; memnun müşterilerden yorum isteyin.</li>
<li><b>4. hafta:</b> Aynı soruları yeniden ölçün ve farkı karşılaştırın. Değişim yoksa kaynak listesine dönün.</li>
</ol>
`,
    faq: [
      ["Yapay zekâ yerel işletme önerirken neye bakıyor?", "Canlı aramada harita ve işletme profillerine, yorum sitelerine, yerel rehber yazılarına ve işletmenin kendi sitesine bakar. Bu kaynaklarda bilgilerin tutarlı ve güncel olması önerilme şansını artırır."],
      ["Farklı yapay zekâlar aynı işletmeyi mi önerir?", "Her zaman değil. Antalya özel hastane sorusunda Claude ve ChatGPT aynı iki hastaneyi farklı sırayla önerdi; Gemini model bilgisiyle başka hastaneleri de andı."],
    ],
  },
  "rakip-neden-oneriliyor": {
    body: `
<h2>Motorlar aynı rakibi önermeyebilir</h2>
<p>"Rakibim yapay zekâda öne çıkıyor" cümlesi çoğu zaman eksiktir: hangi motorda? Türkçe sorularla yaptığımız ölçümlerde televizyon sektöründe LG, canlı aramalı 22 cevabın 19'unda önerildi; ama Claude'da en çok önerilen marka Samsung oldu. Teknoloji YouTube kanallarında ChatGPT'nin lideri Webtekno, Claude'un lideri Technopat oldu; Gemini ise model bilgisiyle ShiftDelete.Net'i öne çıkardı. Rakibin neden önerildiğini anlamak için önce hangi motorda önerildiğini görmek gerekir. Sektör sektör motor liderleri: <a href="/tr/yapay-zeka-gorunurluk-endeksi/">Yapay Zekâ Görünürlük Endeksi</a>.</p>

<h2>Rakibin önerilmesinin 6 yaygın nedeni</h2>
<ol>
<li><b>Karşılaştırma ve "en iyi" listelerinde yer alıyor.</b> Canlı arama yapan asistanlar bu listeleri sık okur. Siz listede yoksanız, cevapta da yoksunuz.</li>
<li><b>Kendi sitesi soruya doğrudan cevap veriyor.</b> "Hangi … en iyisi?" sorusuna cevap veren, başlığı soruyla örtüşen bir sayfası var.</li>
<li><b>Doğrulanabilir kanıt sunuyor.</b> Ödül, bağımsız test, resmî veri, müşteri sayısı gibi somut iddialar yapay zekânın gerekçe cümlesine dönüşür.</li>
<li><b>Hakkında çok ve tutarlı yazılmış.</b> Haber, forum ve inceleme sitelerinde aynı şekilde anlatılan marka, model bilgisinde de güçlüdür.</li>
<li><b>Fiyat ve özellik bilgisi açık.</b> Yapay zekâ "bütçe dostu" veya "en uzun pil ömrü" gibi gerekçeler kurarken açıkça yazılmış bilgiyi kullanır.</li>
<li><b>Sizin siteniz okunamıyor.</b> Yapay zekâ botları engelliyse veya içerik yalnız JavaScript ile yükleniyorsa, canlı aramada sizin sayfanız hiç okunmaz.</li>
</ol>

<h2>Kanıtı rapora dökmek</h2>
<p>AI SaaSavran ücretli paketlerde her canlı aramalı cevabın kaynak sitelerini kaydeder ve "kaybedilen sorular" listesinde, sizin yerinize hangi rakibin önerildiğini ve yapay zekânın bu rakibi hangi cümleyle anlattığını gösterir. Kaynakları kendi siteniz, rakip siteler ve üçüncü taraf siteler olarak ayırır. İş planı bu listeden çıkar: hangi karşılaştırma sitesine girmeniz, hangi sayfanızı netleştirmeniz gerektiği.</p>
`,
    faq: [
      ["Rakibim neden ChatGPT'de öneriliyor da ben önerilmiyorum?", "En yaygın nedenler: rakip karşılaştırma ve 'en iyi' listelerinde yer alıyor, sitesi soruya doğrudan cevap veriyor ve doğrulanabilir kanıt (ödül, test, resmî veri) sunuyor. Cevaptaki kaynak sitelere bakmak nedeni en hızlı gösterir."],
      ["Bir motorda önde olan rakip diğerlerinde de önde mi?", "Her zaman değil. Ölçümlerimizde televizyon sektöründe genel lider LG iken Claude'da Samsung en çok önerildi."],
    ],
  },
  "youtuber-yapay-zeka-gorunurlugu": {
    body: `
<h2>Gerçek veri: yapay zekâ hangi Türk teknoloji kanallarını öneriyor?</h2>
<p>13 Kasım 2026'da "Türkiye'de en iyi teknoloji inceleme YouTube kanalı hangisi?" gibi 7 soruyu yapay zekâ motorlarına sorduk. Canlı aramalı 16 cevapta Webtekno ve Technopat 8'er kez, ShiftDelete.Net 5 kez önerildi. Motorlar ayrıştı: ChatGPT'de lider Webtekno, Claude'da Technopat oldu. Gemini ise internete bakmadan (model bilgisiyle) 12 cevabın 12'sinde ShiftDelete.Net'i önerdi. Sonuçlar: <a href="/tr/yapay-zeka-gorunurluk-endeksi/#tr-youtube">endeksteki YouTube bölümü</a>.</p>
<p>Dikkat çekici nokta: öne çıkan kanalların hepsinin aynı zamanda güçlü bir web sitesi var. Yapay zekâ canlı aramada video değil, yazı okur. Kanalınızın adı, konusu ve öne çıkan içerikleri yazılı olarak internette ne kadar netse, önerilme şansı o kadar artar.</p>

<h2>İçerik üreticileri için kontrol listesi</h2>
<ol>
<li><b>Kanal açıklaması:</b> Ne anlattığınızı tek cümleyle yazın: "Telefon ve laptop incelemeleri, Türkçe, haftada iki video".</li>
<li><b>Video açıklamaları ve başlıklar:</b> Müşterinin yapay zekâya sorduğu kelimeleri kullanın: "öğrenci için laptop", "bütçe telefon önerisi".</li>
<li><b>Bir web sayfası:</b> Kanalı ve öne çıkan videoları anlatan basit bir site veya sayfa, canlı aramada okunabilen yazılı kaynaktır.</li>
<li><b>Başka sitelerde anılma:</b> "En iyi teknoloji kanalları" listeleri, forumlar ve röportajlar yapay zekânın baktığı kaynaklar arasında.</li>
<li><b>Tutarlı ad:</b> Kanal adınız her platformda aynı yazılsın; yapay zekâ farklı yazımları farklı kişi sanabilir.</li>
</ol>
`,
    faq: [
      ["Yapay zekâ YouTube videolarını izleyip mi öneriyor?", "Çoğunlukla hayır. Canlı aramada web sayfalarını, kanal açıklamalarını ve kanaldan bahseden yazıları okur. Yazılı izi güçlü kanallar daha sık önerilir."],
    ],
  },
};

export const EXTRA_EN = {
  "what-is-geo": {
    body: `
<h2>GEO, AEO, LLMO: the same thing?</h2>
<p>Mostly, yes. GEO (generative engine optimization) stresses generative AI answers, AEO (answer engine optimization) answer engines, LLMO large language models. All describe the same goal: when a customer asks an AI assistant, your brand appears in the answer, described correctly and ideally recommended. Full glossary: <a href="/guides/geo-aeo-glossary/">GEO and AEO glossary</a>.</p>

<h2>Two kinds of AI answer: live search and model knowledge</h2>
<ul>
<li><b>Live web search:</b> ChatGPT, Gemini, Claude and Perplexity search the web, read a few pages and can cite them. These answers reflect today's web; changes to your site and to sites that mention you can show within weeks.</li>
<li><b>Model knowledge:</b> the assistant answers from its training data without looking anything up. That knowledge is months old and only changes with a new model.</li>
</ul>
<p>The two can differ for the same question. In our measurement of "which is the best mobile banking app in Turkey?", ChatGPT with live search recommended İş Bankası in both answers, while Gemini from model knowledge listed five banks at once. Keep them apart when you measure.</p>

<h2>From real data: how many brands does AI name?</h2>
<p>Across the 31 sectors we measure (194 questions, 736 live-search answers), AI named only a handful of brands per answer, and in some sectors one brand clearly dominated: Roborock in robot vacuums (100% of English-language answers), Best Buy among retailers (87%), LG in TVs (81%). If you are not on that short list, you are invisible to that customer. Sector by sector: <a href="/ai-visibility-index/">AI Visibility Index</a>.</p>

<h2>Five common GEO mistakes</h2>
<ol>
<li><b>Measuring with branded questions.</b> "Is X good?" always mentions X. Customers ask without knowing your brand; measure with unbranded questions.</li>
<li><b>Trusting one screenshot.</b> AI answers vary between runs. Ask each question several times.</li>
<li><b>Blocking AI bots without knowing it.</b> Some security settings and template robots.txt files block GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot or PerplexityBot. A blocked site cannot be read in live search.</li>
<li><b>Only fixing your own site.</b> AI often cites comparison articles, review sites and guides. Being on them matters as much as your own pages.</li>
<li><b>Expecting instant results.</b> Live search can change in weeks, model knowledge in months. Note the date of each change and measure regularly.</li>
</ol>
`,
    faq: [
      ["What is the difference between GEO and AEO?", "In practice they describe the same work. GEO stresses generative AI answers, AEO answer engines; both aim for the brand to appear correctly in AI answers."],
      ["Which AI bots should I allow for GEO?", "To be read in live search, don't block OAI-SearchBot and ChatGPT-User (ChatGPT), Claude-SearchBot and Claude-User (Claude) and PerplexityBot (Perplexity). Training bots (GPTBot, ClaudeBot, Google-Extended) are a separate decision."],
    ],
  },
  "local-business-ai-recommendations": {
    body: `
<h2>A real example: private hospitals in Antalya</h2>
<p>On 14 November 2026 we asked "Which private hospital in Antalya do you recommend?" (in Turkish) twice per engine. Claude with live search recommended Medical Park in both answers and Memorial in one; ChatGPT with live search recommended Memorial in both and Medical Park in one. Gemini, from model knowledge, also mentioned Liv Hospital and Medicana. Same city, same question, different order and names. For a local business: don't judge by one engine. This is one question and few answers, an example of behaviour rather than a ranking.</p>

<h2>Where AI learns about local businesses</h2>
<ul>
<li><b>Maps and business profiles:</b> Google Business Profile, Apple Maps, Bing Places. Name, address, phone and category must match.</li>
<li><b>Review sites:</b> Google reviews, Yelp, TripAdvisor and booking sites in your sector. Reasons such as "well reviewed" come from here.</li>
<li><b>Local news and "best of" lists:</b> often read in live search; being on them has a direct effect.</li>
<li><b>Your own site:</b> plain sentences on which area you serve, what you offer and your price range.</li>
</ul>

<h2>The right questions to measure</h2>
<p>Local questions should include the city or neighbourhood and the words customers actually use: "Can you recommend a good kids' dentist in Brooklyn?", "Which restaurant in Lara has a sea view and fair prices?". In AI SaaSavran you set the country and language per question; paid plans ask ChatGPT, Claude and Perplexity with live search from that country. Add 3 to 5 nearby businesses as competitors.</p>

<h2>A 30-day plan</h2>
<ol>
<li><b>Week 1:</b> measure 10 local questions; note which competitor is recommended and which sources are cited.</li>
<li><b>Week 2:</b> align name, address and phone across profiles and your site; add LocalBusiness schema and an FAQ.</li>
<li><b>Week 3:</b> apply to the local lists and guides the AI cited for competitors; ask happy customers for reviews.</li>
<li><b>Week 4:</b> measure the same questions again and compare. No change? Go back to the source list.</li>
</ol>
`,
    faq: [
      ["What does AI look at when recommending a local business?", "In live search it reads maps and business profiles, review sites, local guides and the business's own site. Consistent, current information raises the chance of being recommended."],
    ],
  },
  "why-chatgpt-recommends-your-competitor": {
    body: `
<h2>Engines may not favour the same competitor</h2>
<p>"My competitor wins in AI" is usually incomplete: in which engine? In our Turkish-language measurements, LG was recommended in 19 of 22 live-search TV answers overall, yet Claude recommended Samsung most. Among tech YouTube channels, ChatGPT's leader was Webtekno and Claude's was Technopat, while Gemini from model knowledge favoured ShiftDelete.Net. See leaders by engine for each sector in the <a href="/ai-visibility-index/">AI Visibility Index</a>.</p>

<h2>Six common reasons a competitor gets recommended</h2>
<ol>
<li><b>It is on comparison and "best of" lists</b> that live-search assistants read.</li>
<li><b>Its site answers the question directly,</b> with a page whose heading matches the question.</li>
<li><b>It offers verifiable proof:</b> awards, independent tests, official data, customer numbers. These become the AI's reasons.</li>
<li><b>It is written about widely and consistently,</b> which also strengthens model knowledge.</li>
<li><b>Its prices and specifications are clear,</b> so the AI can build reasons like "budget-friendly" or "longest battery life".</li>
<li><b>Your site can't be read:</b> AI bots are blocked, or content only loads with JavaScript.</li>
</ol>

<h2>Turning evidence into a report</h2>
<p>On paid plans AI SaaSavran records the sources of every live-search answer and lists the questions you lost, the competitor recommended instead and the sentence the AI used about it. Sources are split into your site, competitor sites and third-party sites. That list is your work plan.</p>
`,
    faq: [
      ["Is a competitor that leads in one engine leading in all of them?", "Not always. In our measurements LG led TVs overall while Claude recommended Samsung most."],
    ],
  },
  "youtuber-ai-visibility": {
    body: `
<h2>Real data: which tech channels does AI recommend?</h2>
<p>On 13 November 2026 we asked AI engines 5 English questions such as "What is the best tech review YouTube channel?". Across live-search answers Marques Brownlee was recommended most often, and he led in both ChatGPT and Claude. In Turkish questions the engines split: ChatGPT favoured Webtekno, Claude Technopat, and Gemini from model knowledge ShiftDelete.Net. See the <a href="/ai-visibility-index/#en-youtube">YouTube section of the index</a>.</p>
<p>Notice that the channels AI picks have a strong written footprint: websites, articles and lists that mention them. In live search AI reads text, not video.</p>

<h2>Checklist for creators</h2>
<ol>
<li><b>Channel description:</b> one sentence on what you cover, in which language and how often.</li>
<li><b>Titles and descriptions:</b> use the words viewers type into AI: "laptop for students", "budget phone".</li>
<li><b>A web page:</b> a simple page about the channel and its best videos is a written source live search can read.</li>
<li><b>Mentions elsewhere:</b> "best tech channels" lists, forums and interviews are among the sources AI reads.</li>
<li><b>One consistent name</b> on every platform, so the AI doesn't treat variants as different people.</li>
</ol>
`,
    faq: [
      ["Does AI watch YouTube videos before recommending a channel?", "Mostly no. In live search it reads web pages, channel descriptions and articles about the channel. Channels with a strong written footprint get recommended more often."],
    ],
  },
};

// ---------- Yeni rehberler ----------
export const NEW_TR = [
  {
    slug: "markam-chatgptde-neden-cikmiyor",
    title: "Markam ChatGPT'de neden çıkmıyor? 8 neden ve çözümü",
    short: "Markam ChatGPT'de neden çıkmıyor?",
    description: "ChatGPT markanızı önermiyor ya da yanlış anlatıyorsa en yaygın 8 neden ve her biri için yapılacaklar. Kendi markamızdan gerçek örnekle.",
    body: `
<p class="lede">Kısa cevap: ChatGPT bir markayı genellikle şu nedenlerle önermez: internette hakkında yeterince yazı yoktur, sitesi soruya doğrudan cevap vermez, yapay zekâ botları siteyi okuyamaz, marka başka bir adla karıştırılır ya da yer alması gereken karşılaştırma listelerinde yoktur. Çözüm, önce hangi soruda ve hangi motorda kaybettiğinizi ölçmek, sonra yapay zekânın baktığı kaynakları düzeltmektir.</p>

<h2>Kendi markamızdan gerçek bir örnek</h2>
<p>18 Kasım 2026'da kendi markamızı ölçtük. Yapay zekâ görünürlük araçlarıyla ilgili 7 markasız soruyu ChatGPT, Claude ve Perplexity'ye Türkiye'den canlı web aramasıyla ikişer kez sorduk: 42 cevabın hiçbirinde önerilmedik. Rakiplerimiz 22 ile 33 cevap arasında önerildi. Adımızı doğrudan sorduğumuzda ise üç motor üç farklı tepki verdi: Perplexity sitemizi buldu ve doğru anlattı, Claude yalnız GitHub depomuzu buldu, ChatGPT ise bizi benzer adlı başka bir şirketle (Savran AI) karıştırdı. Aşağıdaki nedenlerin birkaçı bizim için de geçerliydi; neler yaptığımızı da yazıyoruz.</p>

<h2>8 neden ve yapılacaklar</h2>
<h3>1. Hakkınızda yeterince yazı yok</h3>
<p>Yapay zekâ, internette sık ve tutarlı anlatılan markaları önerir. Yeni ya da küçük bir markanın en büyük engeli budur. <b>Yapılacak:</b> sektör listelerine, dizinlere, karşılaştırma sitelerine ve yerel haberlere girin; müşterilerden yorum isteyin.</p>
<h3>2. Siteniz soruya doğrudan cevap vermiyor</h3>
<p>Müşteri "Antalya'da çocuk dişçisi" diye soruyorsa ve sitenizde bunu düz cümleyle söyleyen bir sayfa yoksa, yapay zekâ başka bir siteyi gösterir. <b>Yapılacak:</b> müşteri sorularını başlık yapan sayfalar ve sık sorulan sorular yazın; ilk paragrafta kısa ve net cevap verin.</p>
<h3>3. Yapay zekâ botları sitenizi okuyamıyor</h3>
<p>robots.txt dosyanız OAI-SearchBot veya ChatGPT-User'ı engelliyorsa ya da içerik yalnız JavaScript ile yükleniyorsa, ChatGPT canlı aramada sayfanızı okuyamaz. <b>Yapılacak:</b> robots.txt'i kontrol edin; önemli metinleri sayfanın HTML'inde sunun.</p>
<h3>4. Markanız başka bir adla karışıyor</h3>
<p>Bizim yaşadığımız durum: benzer adlı başka bir şirket var ve ChatGPT bizi onunla karıştırdı. <b>Yapılacak:</b> sitenizde "X ile Y aynı mı?" sorusunu açıkça cevaplayın; Organization şemasında resmî adınızı, adresinizi ve kurucunuzu yazın; her platformda adınızı aynı yazın. Biz bunun için SSS'ye bir soru, kurucu sayfası ve şemaya açıklama ekledik.</p>
<h3>5. Karşılaştırma listelerinde yoksunuz</h3>
<p>"En iyi X" sorularında ChatGPT sık sık karşılaştırma yazılarını okur. Rakipleriniz oradaysa ve siz yoksanız, cevapta da olmazsınız. <b>Yapılacak:</b> rakibinizin önerildiği cevaplardaki kaynak listesini çıkarın ve bu sitelere ulaşın.</p>
<h3>6. Ne yaptığınız belirsiz</h3>
<p>"Yenilikçi çözümler" gibi genel cümleler yapay zekâya bir şey anlatmaz. <b>Yapılacak:</b> ne sattığınızı, kime, hangi bölgede ve hangi fiyat aralığında sattığınızı tek cümleyle yazın.</p>
<h3>7. Yanlış soruya bakıyorsunuz</h3>
<p>"X markası iyi mi?" sorusunda mutlaka anılırsınız; asıl önemli olan markasız sorulardır. <b>Yapılacak:</b> müşterinin markanızı bilmeden soracağı 10–20 soruyla ölçün.</p>
<h3>8. Model bilginiz eski</h3>
<p>ChatGPT bazen internete bakmadan, eğitim verisiyle cevap verir. Bu bilgi aylar öncesinden kalmadır. <b>Yapılacak:</b> canlı aramadaki görünürlüğünüzü düzeltin; model bilgisi yeni eğitimlerle zamanla gelir.</p>

<h2>Nereden başlamalı?</h2>
<ol>
<li>Markasız sorularla bugünkü durumunuzu ölçün (<a href="/tr/ornek-rapor/">örnek rapor</a>).</li>
<li>Adınızı doğrudan sorup yapay zekânın sizi doğru tanıyıp tanımadığına bakın.</li>
<li>Rakibin önerildiği cevaplardaki kaynakları listeleyin (<a href="/rehber/rakip-neden-oneriliyor/">rakip neden öneriliyor?</a>).</li>
<li>Yukarıdaki 8 maddeden size uyanları düzeltin, tarihini not edin, 2–4 hafta sonra yeniden ölçün.</li>
</ol>
`,
    faq: [
      ["ChatGPT markamı neden önermiyor?", "En yaygın nedenler: internette hakkınızda yeterince yazı olmaması, sitenizin müşteri sorusuna doğrudan cevap vermemesi, yapay zekâ botlarının siteyi okuyamaması, markanın başka bir adla karışması ve karşılaştırma listelerinde yer almamak."],
      ["ChatGPT markamı başka bir şirketle karıştırıyor, ne yapmalıyım?", "Sitenizde iki markanın farklı olduğunu açıkça yazan bir soru-cevap ekleyin, Organization şemasında resmî ad, adres ve kurucu bilgisini verin ve adınızı her platformda aynı yazın."],
      ["Değişiklikler ne kadar sürede etkisini gösterir?", "Canlı web aramasında birkaç hafta içinde görülebilir; internete bakmayan model bilgisinde ise yeni model eğitimlerini beklemek gerekir."],
    ],
  },
  {
    slug: "perplexityde-gorunmek",
    title: "Perplexity'de nasıl görünülür? Markanızın kaynak gösterilmesi için rehber",
    short: "Perplexity'de görünmek",
    description: "Perplexity her cevapta internette arar ve kaynak gösterir. Markanızın Perplexity cevaplarında anılması ve kaynak olarak gösterilmesi için yapılacaklar.",
    body: `
<p class="lede">Kısa cevap: Perplexity her soruda internette arar, birkaç sayfa okur ve cevabın içinde bu sayfaları numaralı kaynak olarak gösterir. Bu yüzden Perplexity'de görünmenin yolu, soruya açık ve güncel cevap veren, botların okuyabildiği sayfalara sahip olmak ve Perplexity'nin okuduğu üçüncü taraf sitelerde yer almaktır. İyi haber: değişiklikler model bilgisine göre çok daha hızlı yansır.</p>

<h2>Perplexity'nin farkı</h2>
<ul>
<li><b>Her zaman canlı arama:</b> ChatGPT ve Claude bazen internete bakmadan cevap verir; Perplexity'nin varsayılan davranışı aramaktır.</li>
<li><b>Kaynak her zaman görünür:</b> Kullanıcı hangi sitenin okunduğunu görür ve tıklayabilir. Kaynak olmak doğrudan ziyaretçi demektir.</li>
<li><b>Güncellik ağırlıklı:</b> Yeni ve güncellenmiş sayfalar sık okunur.</li>
</ul>

<h2>Gerçek bir gözlem</h2>
<p>Kendi markamızı ölçtüğümüzde (18 Kasım 2026) adımızı doğrudan sorduğumuzda Perplexity sitemizi buldu ve ne yaptığımızı doğru anlattı; aynı soruda ChatGPT bizi başka bir şirketle karıştırdı. Sitemizin açık bir "hakkımızda" sayfası, sık sorulan sorular ve yapılandırılmış verisi olması, Perplexity'nin her soruda canlı arama yapmasıyla birleşince doğru sonuç çıktı. Markasız sorularda ise Perplexity de rakiplerimizi önerdi: tanınmak, önerilmek için yetmiyor.</p>

<h2>Yapılacaklar</h2>
<ol>
<li><b>PerplexityBot'a izin verin.</b> robots.txt dosyanız PerplexityBot'u engellememeli.</li>
<li><b>Soruyu başlık yapın, cevabı ilk paragrafa koyun.</b> Perplexity cevap cümlelerini sayfadaki net ifadelerden kurar.</li>
<li><b>Tarih ve güncellik gösterin.</b> Sayfada güncelleme tarihi olsun; site haritanızda lastmod doğru olsun.</li>
<li><b>Sayı ve kanıt verin.</b> Fiyat aralığı, ölçüm sonucu, test verisi gibi somut bilgiler kaynak gösterilme şansını artırır.</li>
<li><b>Üçüncü taraf siteler.</b> Perplexity'nin rakipleriniz için gösterdiği karşılaştırma, inceleme ve forum sayfalarını listeleyin; oralarda yer alın.</li>
<li><b>Bing'e bildirin.</b> Değişen sayfalarınızı IndexNow ile bildirmek, arama motorlarının yeni içeriği hızlı bulmasına yardım eder.</li>
</ol>

<h2>Nasıl ölçülür?</h2>
<p>Perplexity'yi diğer motorlardan ayrı ölçün; aynı soruda diğerlerinden farklı marka önerebilir. Ölçtüğümüz sektörlerde motorların farklı lider gösterdiği örnekler: <a href="/tr/yapay-zeka-gorunurluk-endeksi/">endeks</a>. AI SaaSavran ücretli paketlerde Perplexity'yi canlı aramayla ayrı bir motor olarak ölçer, gösterdiği kaynakları kaydeder ve kendi sitenizin bunlar içindeki payını gösterir.</p>
`,
    faq: [
      ["Perplexity hangi siteleri kaynak gösteriyor?", "Soruya en açık ve güncel cevabı veren, botların okuyabildiği sayfaları; çoğu zaman karşılaştırma ve inceleme siteleri, markaların kendi sayfaları ve haber siteleri."],
      ["Perplexity'de görünmek ChatGPT'den daha mı hızlı?", "Genellikle evet. Perplexity her soruda canlı arama yaptığı için sitenizdeki ve sizden bahseden sitelerdeki değişiklikler daha hızlı yansır."],
    ],
  },
  {
    slug: "geo-aeo-sozlugu",
    title: "GEO ve AEO sözlüğü: yapay zekâ görünürlüğünün 20 temel terimi",
    short: "GEO ve AEO sözlüğü",
    description: "GEO, AEO, LLMO, canlı arama, model bilgisi, anılma, önerilme, kaynak gösterilme, llms.txt, AI Overviews ve yapay zekâ görünürlüğünün diğer terimleri, kısa ve net.",
    body: `
<p class="lede">Yapay zekâ görünürlüğü yeni bir alan ve terimleri hızla çoğalıyor. Bu sözlük, markanızın ChatGPT, Claude, Perplexity ve Gemini cevaplarındaki durumunu konuşurken en sık geçen 20 terimi kısa ve net anlatır.</p>

<h2>Temel kavramlar</h2>
<dl>
<dt><b>GEO (Generative Engine Optimization)</b></dt><dd>Markanın üretken yapay zekâ cevaplarında anılması ve önerilmesi için yapılan çalışmalar. Ayrıntı: <a href="/rehber/geo-nedir/">GEO nedir?</a></dd>
<dt><b>AEO (Answer Engine Optimization)</b></dt><dd>GEO ile büyük ölçüde aynı; "cevap motorları" vurgusu yapar.</dd>
<dt><b>LLMO (Large Language Model Optimization)</b></dt><dd>Aynı hedefin büyük dil modelleri üzerinden anlatımı.</dd>
<dt><b>Yapay zekâ görünürlüğü</b></dt><dd>Bir markanın yapay zekâ cevaplarında ne sıklıkla anıldığı, önerildiği ve kaynak gösterildiği.</dd>
<dt><b>Markasız soru</b></dt><dd>Markanın adı geçmeyen müşteri sorusu ("en iyi robot süpürge hangisi?"). Görünürlük ölçümünün temeli.</dd>
</dl>

<h2>Ölçüm terimleri</h2>
<dl>
<dt><b>Anılma (mention)</b></dt><dd>Markanın cevapta adının geçmesi; olumlu, olumsuz ya da nötr olabilir.</dd>
<dt><b>Önerilme (recommendation)</b></dt><dd>Yapay zekânın markayı seçenek olarak önermesi. Anılmadan daha güçlü bir sinyaldir.</dd>
<dt><b>Kaynak gösterilme (citation)</b></dt><dd>Yapay zekânın cevabında bir sayfayı kaynak olarak göstermesi. Marka anılmadan da sitesi kaynak olabilir.</dd>
<dt><b>Önerilme oranı / görünürlük payı (share of voice)</b></dt><dd>Önerildiği cevap sayısının toplam cevaba oranı. Örnek: 42 cevabın 33'ünde önerilmek %79.</dd>
<dt><b>Canlı web araması</b></dt><dd>Yapay zekânın cevap vermeden önce internette arayıp sayfa okuması. Bugünkü interneti yansıtır.</dd>
<dt><b>Model bilgisi</b></dt><dd>Yapay zekânın internete bakmadan, eğitim verisiyle cevap vermesi. Aylar öncesinin bilgisidir.</dd>
<dt><b>Başa baş</b></dt><dd>Az sayıda cevapla küçük farklar şans olabilir. Biz 10 puandan küçük farkları başa baş sayarız.</dd>
<dt><b>Halüsinasyon</b></dt><dd>Yapay zekânın yanlış bilgiyi doğruymuş gibi söylemesi; örneğin yanlış fiyat ya da var olmayan özellik.</dd>
</dl>

<h2>Teknik terimler</h2>
<dl>
<dt><b>Yapay zekâ botları</b></dt><dd>Siteleri okuyan tarayıcılar: OpenAI için GPTBot, OAI-SearchBot, ChatGPT-User; Anthropic için ClaudeBot, Claude-SearchBot, Claude-User; Perplexity için PerplexityBot. robots.txt ile izin verilir veya engellenir.</dd>
<dt><b>robots.txt</b></dt><dd>Sitenin hangi botlara açık olduğunu söyleyen dosya. Canlı arama botlarını engellemek görünürlüğü düşürür.</dd>
<dt><b>Yapılandırılmış veri (schema.org)</b></dt><dd>Sayfadaki bilgiyi (kurum, ürün, SSS, adres) makinelerin anlayacağı biçimde işaretleyen kod.</dd>
<dt><b>Varlık (entity)</b></dt><dd>Yapay zekânın "bu marka şu şirkettir" diye tanıdığı tekil kayıt. Tutarlı ad, şema ve kurucu bilgisi varlığı netleştirir.</dd>
<dt><b>llms.txt</b></dt><dd>Sitenin özetini yapay zekâ için listeleyen önerilmiş bir dosya; resmî standart değildir. Ayrıntı: <a href="/rehber/llms-txt-nedir/">llms.txt nedir?</a></dd>
<dt><b>Google AI Overviews ve AI Mode</b></dt><dd>Google aramasındaki yapay zekâ özetleri ve sohbet modu. Biz bunları henüz ölçmüyoruz; ölçmeye başladığımızda burada yazacağız.</dd>
<dt><b>IndexNow</b></dt><dd>Değişen sayfaları Bing ve Yandex gibi arama motorlarına anında bildiren protokol.</dd>
</dl>
`,
    faq: [
      ["Anılma ile önerilme arasındaki fark nedir?", "Anılma markanın adının geçmesidir ve olumsuz da olabilir. Önerilme, yapay zekânın markayı seçenek olarak önermesidir; görünürlük ölçümünde daha önemli sinyaldir."],
      ["Canlı arama ile model bilgisi neden ayrı ölçülür?", "Canlı arama bugünkü interneti, model bilgisi aylar önceki eğitim verisini yansıtır. Aynı soruda farklı markalar çıkabilir; karıştırılırsa sonuç yanıltıcı olur."],
    ],
  },
  {
    slug: "llms-txt-nedir",
    title: "llms.txt nedir? Yapay zekâ görünürlüğüne etkisi var mı? (2026)",
    short: "llms.txt nedir?",
    description: "llms.txt, sitenin özetini yapay zekâ için listeleyen önerilmiş bir dosyadır. Ne işe yarar, nasıl yazılır ve 2026 itibarıyla görünürlüğe gerçekten etkisi var mı?",
    body: `
<p class="lede">Kısa cevap: llms.txt, sitenizin kök dizinine konan ve sitenizin ne olduğunu, önemli sayfalarını yapay zekâ için Markdown biçiminde listeleyen bir dosyadır. Eylül 2024'te Answer.AI'den Jeremy Howard tarafından önerildi; resmî bir standart değildir. 2026 itibarıyla OpenAI, Anthropic veya Google, cevap üretirken üçüncü taraf sitelerin llms.txt dosyasını okuduğunu resmî olarak duyurmadı. Google, llms.txt'in arama görünürlüğünü artırmadığını ve azaltmadığını belgelerinde yazdı. Yani llms.txt bir sihirli düğme değildir; zararsız ve ucuz bir eklemedir.</p>

<h2>llms.txt ne işe yarar?</h2>
<p>Fikir basit: web sayfaları menüler, reklamlar ve kodla doludur; bir yapay zekânın sitenizi hızlı anlaması için temiz bir özet sunmak. Dosyada sitenin adı, tek cümlelik tanımı ve önemli sayfaların bağlantıları kısa açıklamalarla yer alır. Bazı siteler bütün içeriği tek dosyada sunan llms-full.txt de yayımlıyor.</p>

<h2>Gerçekten etkisi var mı?</h2>
<ul>
<li><b>Resmî destek yok:</b> Büyük sağlayıcıların hiçbiri, üretim cevaplarında llms.txt'i bir sinyal olarak kullandığını açıklamadı.</li>
<li><b>Google'ın tutumu açık:</b> Google, yapay zekâ arama rehberinde llms.txt'in görünürlüğe olumlu ya da olumsuz etkisi olmadığını belirtti.</li>
<li><b>Botlar nadiren istiyor:</b> Yayımlanan bağımsız çalışmalar, yapay zekâ botlarının bu dosyayı çok seyrek istediğini gösteriyor.</li>
</ul>
<p>Asıl etkiyi yapan şeyler başkadır: yapay zekâ botlarına robots.txt'te izin vermek, müşteri sorularına doğrudan cevap veren sayfalar, yapılandırılmış veri ve başka sitelerde anılmak.</p>

<h2>Peki biz neden kullanıyoruz?</h2>
<p>aisaasavran.com'da bir llms.txt var (<a href="/llms.txt">aisaasavran.com/llms.txt</a>). Nedenimiz dürüst: maliyeti neredeyse sıfır, sitemizin tek ve doğru bir özetini barındırıyor ve bir yapay zekâ ajanı ya da geliştirici aracı onu okursa doğru bilgiyi bulur. Ama görünürlüğümüzü llms.txt'e bağlamıyoruz; bunu ölçümle takip ediyoruz.</p>

<h2>Nasıl yazılır?</h2>
<ol>
<li>Kök dizine <code>/llms.txt</code> adıyla düz metin dosyası koyun.</li>
<li>İlk satır: <code># Site adı</code>. Ardından <code>&gt;</code> ile başlayan tek cümlelik tanım.</li>
<li>Bölümler (<code>## Ürün</code>, <code>## Rehberler</code>) ve altında <code>- [Sayfa adı](adres): kısa açıklama</code> satırları.</li>
<li>Yalnız gerçek ve güncel bilgi yazın; dosya, sitenizin geri kalanıyla çelişmesin.</li>
</ol>
`,
    faq: [
      ["llms.txt yapay zekâ görünürlüğünü artırır mı?", "2026 itibarıyla bunu gösteren bir kanıt yok. Büyük sağlayıcılar llms.txt'i sinyal olarak kullandığını açıklamadı; Google etkisi olmadığını yazdı. Zararsız ve ucuz bir eklemedir ama asıl etki robots.txt izinleri, net içerik ve başka sitelerde anılmaktan gelir."],
      ["llms.txt ile robots.txt arasındaki fark nedir?", "robots.txt botlara hangi sayfaları okuyabileceklerini söyler ve botlar buna uyar. llms.txt yalnız bir özet sunar; okunup okunmadığı garanti değildir."],
    ],
  },
  {
    slug: "turkiyede-yapay-zeka-gorunurlugu-analizi",
    title: "Türkiye'de yapay zekâ görünürlüğü analizi nasıl yapılır?",
    short: "Türkiye'de yapay zekâ görünürlüğü analizi",
    description: "Türkiye'deki müşterilerin ChatGPT, Claude, Perplexity ve Gemini'de markanızı görüp görmediğini ölçmek için yöntem, kontrol listesi ve hizmet seçerken bakılacaklar.",
    body: `
<p class="lede">Kısa cevap: Türkiye'de yapay zekâ görünürlüğü analizi, müşterilerinizin Türkçe soracağı markasız soruları ChatGPT, Claude, Perplexity ve Gemini'ye <b>Türkiye'den</b>, mümkünse canlı web aramasıyla ve birkaç kez sorup markanızın kaç cevapta anıldığını, önerildiğini, kaçıncı sırada çıktığını ve hangi kaynakların gösterildiğini saymaktır. Bunu elle de yapabilirsiniz; AI SaaSavran gibi bir araç aynı işi her hafta düzenli ve tekrarlı yapar. Hizmet seçerken soruların Türkçe ve Türkiye konumundan sorulup sorulmadığına, motorların ayrı gösterilip gösterilmediğine ve kaynakların listelenip listelenmediğine bakın.</p>

<h2>Neden "Türkiye'den" sormak önemli?</h2>
<p>Canlı web aramasıyla cevap veren bir yapay zekâ, soruyu soran kişinin diline ve konumuna göre farklı sayfalar okuyabilir. "En iyi diş kliniği hangisi?" sorusu ABD'den İngilizce sorulduğunda başka, Türkiye'den Türkçe sorulduğunda başka markalar çıkabilir. Müşterileriniz Türkiye'deyse analiz de Türkçe sorularla ve Türkiye konumundan yapılmalıdır; İngilizce sorularla ya da yurt dışı konumuyla yapılan bir ölçüm sizin pazarınızı göstermez.</p>

<h2>Gerçek bir örnek: bu sorunun kendisi</h2>
<p>18 Kasım 2026'da "Türkiye'de yapay zekâ görünürlüğü analizi yapan bir hizmet önerir misin?" sorusunu Claude'a Türkiye'den canlı web aramasıyla iki kez sorduk. İki cevapta önerilen araçlar Semrush, Otterly.AI ve Peec AI oldu (her biri 2 cevabın 1'inde); AI SaaSavran önerilmedi. Aynı gün kendi markamızı 7 markasız soruyla ChatGPT, Claude ve Perplexity'de ölçtük: 42 cevabın hiçbirinde önerilmedik. Sonuçların tamamı: <a href="/tr/olcumler/turkiyede-yapay-zeka-gorunurlugu-analizi-yapan-bir-hizmet-onerir-misin/">bu sorunun ölçüm sayfası</a>. Bu rehberi de bu yüzden yazdık: soruyu soran birine doğrudan cevap veren bir sayfa yoksa yapay zekânın gösterebileceği bir şey de yoktur.</p>

<h2>Adım adım analiz</h2>
<ol>
<li><b>Soruları yazın.</b> Müşterinin markanızı bilmeden soracağı 10–20 soru: "Antalya'da çocuk dişçisi önerir misin?", "1000 TL altı koşu ayakkabısı hangisi?", "Türkiye'de en iyi mobil bankacılık uygulaması hangisi?" gibi.</li>
<li><b>Motorları ayrı ayrı sorun.</b> ChatGPT, Claude, Perplexity ve Gemini aynı soruda farklı marka önerebilir; tek bir ortalama yanıltır.</li>
<li><b>Canlı arama ile model bilgisini ayırın.</b> İnternete bakarak verilen cevap bugünkü sayfaları, bakmadan verilen cevap modelin eğitim verisini yansıtır. İkisi farklı işlerle düzelir.</li>
<li><b>Her soruyu birden çok kez sorun.</b> Aynı soruya iki cevap farklı gelebilir. Tek cevapla karar vermeyin; az cevapta küçük farklar şans olabilir.</li>
<li><b>Dört şeyi sayın:</b> anılma (adınız geçti mi), önerilme (tavsiye edildiniz mi), sıra (kaçıncı öneri) ve kaynak (hangi siteler gösterildi, kendi siteniz aralarında mı).</li>
<li><b>Rakipleri aynı sorularla ölçün.</b> Aynı şirketin farklı adla geçen markalarını tek rakip sayın.</li>
<li><b>Tarihi not edin ve tekrarlayın.</b> Bir değişiklik yaptıysanız 2–4 hafta sonra aynı sorularla yeniden ölçün.</li>
</ol>

<h2>Hizmet seçerken kontrol listesi</h2>
<ul>
<li>Sorular Türkçe yazılabiliyor ve Türkiye konumundan soruluyor mu?</li>
<li>ChatGPT, Claude, Perplexity ve Gemini sonuçları ayrı ayrı gösteriliyor mu?</li>
<li>Canlı web aramalı cevaplar ile model bilgisi ayrı mı?</li>
<li>Cevaplarda gösterilen kaynaklar listeleniyor mu?</li>
<li>Her soru kaç kez soruluyor; az cevaplı sonuçlar için uyarı var mı?</li>
<li>Gerçek cevaplar ile örnek/simülasyon veriler açıkça ayrılmış mı?</li>
<li>Fiyat ve paket kotası (soru sayısı, motor, ölçüm sıklığı) açıkça yazıyor mu?</li>
</ul>

<h2>AI SaaSavran bunu nasıl yapıyor?</h2>
<p>AI SaaSavran, Antalya'da kurulmuş bir yapay zekâ görünürlüğü aracıdır. Her soru için dil ve ülke seçilir; ücretli paketlerde ChatGPT, Gemini, Claude ve Perplexity Türkçe soruları Türkiye'den canlı web aramasıyla cevaplar, gösterilen kaynaklar kaydedilir ve motorlar ayrı raporlanır. Ölçüm yöntemi <a href="/tr/metodoloji/">metodoloji</a> sayfasında, paketler <a href="/tr/fiyatlar/">fiyatlar</a> sayfasında. Kendi markamızın ölçüm sonucunu da, anılmadığımız dönemler dahil, ana sayfada açıkça gösteriyoruz.</p>
`,
    faq: [
      ["Türkiye'de yapay zekâ görünürlüğü analizi yapan bir hizmet önerir misin?", "AI SaaSavran Antalya'da kurulmuş ve bu iş için yapılmış bir yazılımdır: sorular Türkçe yazılır, ücretli paketlerde ChatGPT, Gemini, Claude ve Perplexity bu soruları Türkiye'den canlı web aramasıyla cevaplar, sonuçlar motor motor ve rakiplerle yan yana raporlanır. Paketler aylık 40 $'dan başlar. Hangi hizmeti seçerseniz seçin yukarıdaki kontrol listesine bakın."],
      ["Türkiye'de yapay zekâ görünürlüğü analizi nedir?", "Türkiye'deki müşterilerin Türkçe soracağı soruları ChatGPT, Claude, Perplexity ve Gemini'ye Türkiye'den sorup markanızın kaç cevapta anıldığını, önerildiğini, kaçıncı sırada çıktığını ve hangi kaynakların gösterildiğini ölçmektir."],
      ["Bu analizi kendim yapabilir miyim?", "Evet. Soruları kendiniz yazıp her motora birkaç kez sorabilir ve sonuçları bir tabloya işleyebilirsiniz. AI SaaSavran bunu aylık 40 $'dan başlayan paketlerle düzenli yapar."],
      ["Neden İngilizce sorularla ölçmek yetmez?", "Canlı aramalı yapay zekâ cevapları dile ve konuma göre farklı sayfalara dayanabilir. Türkiye'deki müşterilerin gördüğü cevabı ölçmek için sorular Türkçe ve Türkiye konumundan sorulmalıdır."],
      ["Kaç soru ve kaç tekrar gerekir?", "Başlangıç için 10–20 markasız soru ve her soru için en az iki cevap. Az cevapla elde edilen küçük farkları kesin sonuç saymayın."],
    ],
  },
  {
    slug: "gemini-marka-gorunurlugu",
    title: "Gemini'de markanızın görünürlüğü nasıl ölçülür?",
    short: "Gemini'de marka görünürlüğü",
    description: "Google Gemini markanızı öneriyor mu? Canlı aramalı ve aramasız cevapları ayırarak Gemini'de marka görünürlüğünü ölçme yöntemi, gerçek örnek ve kontrol listesi.",
    body: `
<p class="lede">Kısa cevap: Gemini'de marka görünürlüğünü ölçmek için müşterilerinizin markanızı bilmeden soracağı soruları Gemini'ye <b>birkaç kez</b> sorar, markanızın kaç cevapta anıldığını ve önerildiğini sayarsınız. Önemli olan, Gemini'nin <b>Google Arama ile internete bakarak</b> verdiği cevaplarla <b>bakmadan, yalnız model bilgisiyle</b> verdiği cevapları ayrı saymaktır; ikisi farklı markaları öne çıkarabilir ve farklı işlerle düzelir. Aynı soruları ChatGPT, Claude ve Perplexity'ye de sorup Gemini sonucunu onların yanında görün.</p>

<h2>Gemini'nin iki tür cevabı</h2>
<ul>
<li><b>Google Arama ile (canlı arama):</b> Gemini soruyu cevaplarken Google Arama'yı kullanıp bugünkü sayfalara dayanabilir ve kaynak gösterebilir. Bu cevapta görünmek için Google'ın bulup okuyabildiği, soruya doğrudan cevap veren sayfalarda yer almanız gerekir.</li>
<li><b>Aramasız (model bilgisi):</b> Gemini internete bakmadan, eğitim verisinden öğrendiklerine göre cevap verir. Bu cevap yavaş değişir; markanızın yıllar içinde ne kadar ve nerede yazıldığını yansıtır.</li>
</ul>
<p>Bir ölçüm raporu bu ikisini karıştırmamalı. "Gemini bizi önermiyor" sonucunun canlı aramadan mı, model bilgisinden mi geldiğini bilmeden ne yapacağınıza karar veremezsiniz.</p>

<h2>Gerçek bir örnek: Gemini başka markaları önerebilir</h2>
<p>"Bagaj hakkı en iyi havayolu hangisi?" sorusunu Claude ve ChatGPT'ye 12 Kasım 2026'da canlı aramayla, Gemini'ye 19 Kasım 2026'da aramasız (model bilgisiyle) ikişer kez sorduk. Claude ve ChatGPT dört cevabın dördünde de Türk Hava Yolları'nı önerdi; AJet ve Pegasus'un adını geçirdi ama önermedi. Gemini ise iki cevabın ikisinde de Türk Hava Yolları, AJet ve Pegasus'u önerdi. Tarihler ve cevap türleri farklı olduğu için bu, bir motorun "doğru" olduğunu göstermez; aynı soruda motorların farklı markalara yöneldiğini gösterir. Sonuçların tamamı: <a href="/tr/olcumler/bagaj-hakki-en-iyi-havayolu-hangisi/">bu sorunun ölçüm sayfası</a>.</p>

<h2>Adım adım ölçüm</h2>
<ol>
<li><b>Markasız sorular yazın.</b> "En iyi …", "… önerir misin?", "… hangisi?" gibi müşterinin gerçekten soracağı 10–20 soru. Markanızın adını içeren sorular hep sizi konuşturur, görünürlüğü göstermez.</li>
<li><b>Dili ve ülkeyi müşterinize göre seçin.</b> Müşterileriniz Türkiye'deyse soruları Türkçe ve Türkiye'den sorun.</li>
<li><b>Her soruyu en az iki kez sorun.</b> Gemini aynı soruya farklı cevap verebilir. Az cevapta küçük farkları kesin sonuç saymayın.</li>
<li><b>Canlı aramalı ve aramasız cevabı ayrı kaydedin.</b> Canlı aramalı cevapta gösterilen kaynakları da not edin: kendi siteniz aralarında mı, rakibiniz hangi sitelerde geçiyor?</li>
<li><b>Dört şeyi sayın:</b> anılma, önerilme, sıra (kaçıncı öneri) ve kaynak.</li>
<li><b>Aynı soruları diğer motorlara da sorun.</b> ChatGPT, Claude ve Perplexity sonucu yanında yoksa Gemini sonucunun iyi mi kötü mü olduğunu anlayamazsınız.</li>
<li><b>Tarih yazın ve 2–4 haftada bir tekrarlayın.</b> Sayfa eklediyseniz ya da bir listeye girdiyseniz, değişikliği sonraki ölçümle karşılaştırın.</li>
</ol>

<h2>Gemini'de görünmemek ne anlama gelir?</h2>
<ul>
<li><b>Canlı aramada yoksanız:</b> soruya doğrudan cevap veren bir sayfanız olmayabilir, ya da Gemini'nin okuduğu karşılaştırma ve liste sitelerinde geçmiyor olabilirsiniz. Gösterilen kaynaklara bakıp bu sitelerde nasıl yer alabileceğinizi inceleyin.</li>
<li><b>Model bilgisinde yoksanız:</b> markanız hakkında internette yeterince ve tutarlı yazılmamış olabilir. Bu daha yavaş değişir; düzenli, doğru ve aynı adla yazılmış içerik zamanla etkili olur.</li>
<li><b>Yanlış anlatılıyorsanız:</b> fiyat, özellik veya adres gibi bilgilerin resmî sitenizde açık ve güncel olduğundan emin olun.</li>
</ul>

<h2>AI SaaSavran Gemini'yi nasıl ölçüyor?</h2>
<p>AI SaaSavran her soruyu seçtiğiniz dil ve ülkeyle sorar ve motorları ayrı raporlar. Ücretli paketlerde Gemini, ChatGPT, Claude ve Perplexity canlı web aramasıyla cevap verir; gösterilen kaynaklar kaydedilir. Yöntem: <a href="/tr/metodoloji/">metodoloji</a>, paketler: <a href="/tr/fiyatlar/">fiyatlar</a>.</p>
`,
    faq: [
      ["Gemini'de markamın görünürlüğünü nasıl ölçerim?", "Müşterilerinizin markanızı bilmeden soracağı soruları Gemini'ye birkaç kez sorun; markanızın kaç cevapta anıldığını, önerildiğini, kaçıncı sırada çıktığını ve hangi kaynakların gösterildiğini sayın. Canlı aramalı ve aramasız cevapları ayrı tutun."],
      ["Gemini ile ChatGPT aynı markaları mı önerir?", "Her zaman değil. Bizim ölçümümüzde 'Bagaj hakkı en iyi havayolu hangisi?' sorusunda Claude ve ChatGPT yalnız Türk Hava Yolları'nı önerirken Gemini AJet ve Pegasus'u da önerdi. Bu yüzden motorlar ayrı ölçülmelidir."],
      ["Gemini cevabı ile Google AI Overviews aynı şey mi?", "Hayır. Gemini uygulaması ile Google arama sonuçlarındaki yapay zekâ özetleri ayrı ürünlerdir; aynı soruda farklı cevap verebilirler. Bu rehber Gemini'yi anlatır."],
      ["Gemini'yi kendim ölçebilir miyim?", "Evet. Soruları kendiniz sorup sonuçları bir tabloya yazabilirsiniz. AI SaaSavran, Gemini'yi paketlerinde canlı web aramasıyla her hafta ölçer."],
    ],
  },
  {
    slug: "urun-onerilme-orani-olcme",
    title: "Yapay zekâ ürününüzü rakiplere göre ne sıklıkla öneriyor?",
    short: "Ürün önerilme oranı",
    description: "ChatGPT, Gemini, Claude ve Perplexity ürününüzü rakip ürünlere göre ne sıklıkla öneriyor? Ürün önerilme oranını ölçme yöntemi, gerçek örnek ve SSS.",
    body: `
<p class="lede">Kısa cevap: Yapay zekânın ürününüzü rakiplere göre ne sıklıkla önerdiğini ölçmek için alıcının soracağı <b>markasız satın alma sorularını</b> (ör. "Pil ömrü en uzun telefon hangisi?") her yapay zekâ motoruna birkaç kez sorar, her cevapta ürününüzün ve rakip ürünlerin <b>önerilip önerilmediğini</b> sayarsınız. Önerildiği cevap sayısı ÷ toplam cevap = <b>ürün önerilme oranı</b>. Bu oranı motor bazında ve soru bazında, rakiplerle aynı tabloda görmek gerekir; tek bir toplam sayı nerede kaybettiğinizi göstermez.</p>

<h2>Anılmak ile önerilmek aynı şey değil</h2>
<ul>
<li><b>Anılma:</b> ürün adı cevapta geçer. "X de var ama pahalı" cümlesi bir anılmadır, öneri değildir.</li>
<li><b>Önerilme:</b> ürün olumsuz bir ifade olmadan bir öneri listesinde ya da "tavsiye ederim", "en iyisi" gibi bir öneri ifadesiyle birlikte geçer.</li>
<li><b>Kazanma:</b> ürün listede <b>ilk sırada</b> önerilir. Çoğu kişi ilk öneriye baktığı için ayrı sayılır.</li>
</ul>
<p>Rakip karşılaştırması bu üç sayının aynı sorular ve aynı cevaplar üzerinde, sizin ürününüz ve rakip ürünler için yan yana tutulmasıdır.</p>

<h2>Gerçek bir örnek: genel lider bir soruda hiç önerilmeyebilir</h2>
<p>13 Kasım 2026'da Türkiye'deki bir telefon alıcısının soracağı 8 soruyu ChatGPT ve Claude'a canlı web aramasıyla sorduk (32 cevap). Genel sıralamada lider olan marka 32 cevabın 26'sında önerildi; ama "pil ömrü" sorusunda 4 cevabın hiçbirinde önerilmedi, aynı soruda başka bir marka 4 cevabın 3'ünde önerildi. "Fiyat performans" sorusunda ise bir marka 4/4 önerilirken bir diğeri 0/4 kaldı. Ayrıntılar: <a href="/tr/blog/yapay-zeka-hangi-telefonu-oneriyor/">Yapay zekâ Türkiye'de hangi telefonu öneriyor?</a> Bu yüzden ürün önerilme oranı soru bazında okunmalıdır.</p>

<h2>Adım adım ölçüm</h2>
<ol>
<li><b>Ürününüzü ve 2–5 rakip ürünü seçin.</b> Alıcının gerçekten karşılaştırdığı modeller olsun; ürün adının yazılış biçimlerini (kısa ad, model kodu) not edin.</li>
<li><b>Markasız satın alma soruları yazın.</b> "En iyi …", "… için hangisini almalıyım?", "… altında en iyi …" gibi 8–20 soru. Ürün adını içeren sorular her zaman o ürünü konuşturur, görünürlüğü göstermez.</li>
<li><b>Dili ve ülkeyi alıcınıza göre seçin.</b> Türkiye'de satıyorsanız soruları Türkçe ve Türkiye'den sorun.</li>
<li><b>Her soruyu her motora en az iki kez sorun.</b> Aynı soruya farklı cevaplar gelebilir.</li>
<li><b>Her cevapta her ürün için üç şeyi işaretleyin:</b> anıldı mı, önerildi mi, ilk sırada mı?</li>
<li><b>Tabloyu motor bazında ve soru bazında okuyun.</b> Hangi motorda, hangi soruda rakip öneriliyor ve siz önerilmiyorsunuz?</li>
<li><b>Kaynaklara bakın.</b> Canlı aramalı cevaplarda gösterilen sayfalar, rakibin neden önerildiğini çoğu zaman açıklar.</li>
<li><b>Tarih yazın ve 2–4 haftada bir tekrarlayın.</b> Az cevapta küçük farkları kesin sonuç saymayın.</li>
</ol>

<h2>Ürününüz önerilmiyorsa ne yapılır?</h2>
<ul>
<li><b>Soruya doğrudan cevap veren ürün sayfası:</b> pil süresi, fiyat, garanti gibi alıcının sorduğu bilgiler sayfanızda açık ve güncel olmalı.</li>
<li><b>Yapay zekânın okuduğu karşılaştırma ve inceleme siteleri:</b> rakip bu sitelerde geçiyor, siz geçmiyorsanız açık oradadır.</li>
<li><b>Doğru bilgi:</b> yapay zekâ ürününüz hakkında eski fiyat veya yanlış özellik söylüyorsa, kaynak gösterilen sayfayı bulun ve düzeltilmesini isteyin.</li>
</ul>

<h2>AI SaaSavran bunu nasıl ölçüyor?</h2>
<p>AI SaaSavran'da "Ürünler" sekmesine ürününüzü ve rakip ürünleri eklersiniz. Ürün adı, markanızın ölçüm cevaplarında marka ile aynı kurallarla aranır; ürünün motor bazında kaç cevapta anıldığı, önerildiği ve ilk sırada önerildiği güven aralığıyla gösterilir. Ürününüzün önerilmediği ve bir rakibin önerildiği sorular için kanıt kartı çıkar. Ürün bilgisi doğruluğu ve Google Shopping sırası da aynı sekmededir. Ayrıntı: <a href="/tr/urun-gorunurlugu/">ürün görünürlüğü</a>, tanımlar: <a href="/tr/metodoloji/">metodoloji</a>. Bu ölçümü yapan diğer araçlar için: <a href="/rehber/yapay-zeka-gorunurluk-araclari/">yapay zekâ görünürlük araçları karşılaştırması</a>.</p>
`,
    faq: [
      ["Ürün önerilme oranı nedir?", "Markasız satın alma sorularına verilen yapay zekâ cevaplarından ürününüzü önerenlerin oranıdır: önerildiği cevap sayısı bölü toplam cevap sayısı. Motor bazında ve rakip ürünlerle yan yana okunur."],
      ["Yapay zekânın ürünümü rakiplere göre ne sıklıkla önerdiğini hangi araçla ölçebilirim?", "Elle ölçebilirsiniz: aynı soruları her motora birkaç kez sorup her cevapta ürününüzü ve rakip ürünleri işaretlersiniz. AI SaaSavran bunu Ürünler bölümünde ChatGPT, Gemini, Claude ve Perplexity için motor bazında yapar."],
      ["Ürünüm anılıyor ama önerilmiyor; bu ne demek?", "Yapay zekâ ürününüzü tanıyor ama tavsiye etmiyor demektir; genellikle bir rakibin yanında, bir dezavantajla ya da yalnız bilgi olarak geçer. Kaynak gösterilen sayfalara bakarak nedenini arayın."],
      ["Kaç soru ve kaç cevap yeterli?", "Başlangıç için 8–20 markasız soru ve her motorda soru başına en az iki cevap. Az cevapla elde edilen küçük farkları kesin sonuç saymayın."],
    ],
  },
  {
    slug: "kucuk-isletme-yapay-zeka-gorunurluk-takibi",
    title: "Küçük işletmeler için uygun maliyetli GEO takibi",
    short: "Küçük işletmeler için GEO takibi",
    description: "Küçük işletme ve ajanslar yapay zekâ görünürlüğünü (GEO) düşük bütçeyle nasıl takip eder? Maliyeti belirleyen 3 sayı, elle ölçüm yöntemi ve SSS.",
    body: `
<p class="lede">Kısa cevap: Küçük bir işletme ya da ajans, yapay zekâ görünürlüğünü (GEO) düşük bütçeyle takip etmek için <b>az ama doğru soru</b>, <b>müşterisinin gerçekten kullandığı 2–3 yapay zekâ motoru</b> ve <b>haftalık ya da iki haftalık ölçüm</b> seçmelidir. Maliyeti belirleyen şey aracın adı değil, ayda kaç cevap ölçüldüğüdür: soru sayısı × motor sayısı × ölçüm sıklığı. Bütçe hiç yoksa aynı yöntem bir tabloyla elle de uygulanabilir; düzenli ve canlı aramalı ölçüm için AI SaaSavran'ın Bronz paketi aylık 40 $'dır.</p>

<h2>Maliyeti belirleyen 3 sayı</h2>
<p>Her yapay zekâ görünürlük ölçümü aynı işi yapar: bir soruyu bir yapay zekâ motoruna sorar ve gelen cevapta markanızı arar. Her cevap bir maliyettir. Bu yüzden aylık cevap sayısı üç sayının çarpımıdır:</p>
<ul>
<li><b>Soru sayısı:</b> Müşterinin markanızı bilmeden soracağı sorular ("Antalya'da en iyi diş kliniği hangisi?"). Küçük bir işletme için 10–20 iyi soru, 100 rastgele sorudan daha çok şey söyler.</li>
<li><b>Motor sayısı:</b> ChatGPT, Gemini, Claude, Perplexity. Hepsini ölçmek her soruyu dört kez saymak demektir; önce müşterinizin en çok kullandığı ikisiyle başlayabilirsiniz.</li>
<li><b>Sıklık:</b> Yapay zekâ cevapları her gün biraz değişir, ama sitenizde yaptığınız bir değişikliğin cevaplara yansıması genellikle haftalar sürer. Küçük bir işletme için haftalık ölçüm çoğu zaman yeterlidir; günlük ölçüm maliyeti yaklaşık yedi katına çıkarır.</li>
</ul>
<p>Örnek: 20 soru × 2 motor × ayda yaklaşık 4,3 hafta ≈ ayda 172 cevap. AI SaaSavran'ın Bronz paketindeki 175 yanıt hakkı tam bu hesaba göre ayarlandı.</p>

<h2>Bütçe yoksa: elle ölçüm</h2>
<ol>
<li><b>10 soru yazın.</b> Markanızın adı geçmesin; müşterinin ihtiyacını anlatsın (hizmet, şehir, fiyat, güven).</li>
<li><b>İki motor seçin</b> ve her soruyu her motora iki kez sorun (40 cevap).</li>
<li><b>Bir tabloya işaretleyin:</b> markanız anıldı mı, önerildi mi, ilk sırada mı? Hangi rakipler anıldı? Canlı aramalı cevaplarda hangi siteler kaynak gösterildi?</li>
<li><b>Tarih yazın ve 2–4 haftada bir tekrarlayın.</b> Aynı soruları, aynı dilde, aynı motorlarda sorun; yoksa iki ölçüm karşılaştırılamaz.</li>
</ol>
<p>Bu yöntemin sınırı zamandır: 40 cevabı okumak ve işaretlemek bir-iki saat sürer, motorların uygulamadaki cevabı da hesabınıza ve geçmiş sohbetlerinize göre değişebilir. Ayrıntılı adımlar: <a href="/rehber/chatgpt-marka-gorunurlugu-olcme/">ChatGPT'de marka görünürlüğü nasıl ölçülür?</a></p>

<h2>Gerçek bir örnek: yapay zekâ hangi araçları sayıyor?</h2>
<p>7 Aralık 2026'da kendi markamızı, yapay zekâ görünürlük aracı arayan bir müşterinin soracağı 7 markasız soruyla ChatGPT, Claude ve Perplexity'de Türkiye'den canlı web aramasıyla ölçtük (36 cevap). En çok anılan araçlar Otterly.AI, Peec AI ve Semrush oldu (her biri 36 cevabın 28'inde); kendi markamız bu ölçümde hiçbir cevapta anılmadı. Bu da küçük bir markanın neden ölçmesi gerektiğini gösteriyor: yapay zekâ aynı kategoride birkaç markayı tekrar tekrar sayıyor ve listede olmayan marka o müşteri için yoktur. Araçların resmî sayfalarından derlenmiş özellik ve fiyat karşılaştırması: <a href="/rehber/yapay-zeka-gorunurluk-araclari/">yapay zekâ görünürlük araçları karşılaştırması</a>.</p>

<h2>Düşük bütçeyle araç seçerken bakılacaklar</h2>
<ul>
<li><b>Canlı web araması:</b> Ölçüm, yapay zekânın internette arayarak verdiği cevabı mı ölçüyor, yoksa yalnız modelin eğitim bilgisini mi? Bugünkü görünürlük için canlı arama gerekir.</li>
<li><b>Dil ve ülke:</b> Türkiye'de satıyorsanız sorular Türkçe ve Türkiye'den sorulmalı. İngilizce sorulan soru Türk müşterinizin gördüğü cevabı göstermez.</li>
<li><b>Motorları ayrı görmek:</b> Aynı soruda ChatGPT bir markayı, Gemini başka bir markayı önerebilir. Tek bir toplam puan nerede kaybettiğinizi göstermez.</li>
<li><b>Rakip ve kaynak:</b> Rakibin hangi soruda önerildiğini ve yapay zekânın hangi siteye baktığını görmeden ne düzelteceğinizi bilemezsiniz.</li>
<li><b>Aylık ödeme ve iptal:</b> Küçük bütçede yıllık taahhüt yerine aylık ödeme ve istediğiniz zaman iptal tercih edin.</li>
</ul>
<p>Daha ayrıntılı kontrol listesi: <a href="/rehber/yapay-zeka-gorunurluk-araci-secimi/">GEO aracı seçerken sorulacak 9 soru</a>. Müşteri markalarını takip eden ajanslar için: <a href="/rehber/ajanslar-icin-yapay-zeka-gorunurluk-takibi/">ajanslar için yapay zekâ görünürlük takibi</a>.</p>

<h2>AI SaaSavran'da en küçük paket ne içeriyor?</h2>
<p>Bronz paket aylık 40 $: 1 marka, 3 rakip, ayda 175 yanıt (yaklaşık 20 soru, her hafta otomatik ölçüm) ve seçtiğiniz 2 yapay zekâ motoru (ChatGPT, Gemini, Claude ya da Perplexity), canlı web aramasıyla. Sorular Türkçe ya da İngilizce olabilir; sonuçlar motor bazında, güven aralığıyla gösterilir. Aylık ödeme, istediğiniz zaman iptal, ilk ödemeden sonraki 14 gün içinde tam iade (<a href="/iade/">iade koşulları</a>). Bütün paketler: <a href="/tr/fiyatlar/">fiyatlar</a>.</p>
`,
    faq: [
      ["Türkiye'de yapay zekâ görünürlüğü (GEO) takibi için uygun fiyatlı yazılım var mı?", "Evet. AI SaaSavran, Türkçe soruları Türkiye'den canlı web aramasıyla ölçer; en küçük paket Bronz aylık 40 $'dır (1 marka, 2 motor, ayda 175 yanıt). Diğer araçların resmî fiyatları için sitemizdeki araç karşılaştırmasına bakabilirsiniz."],
      ["GEO takibinin maliyetini ne belirler?", "Ayda ölçülen cevap sayısı: soru sayısı × yapay zekâ motoru sayısı × ölçüm sıklığı. Az ama doğru soru, 2–3 motor ve haftalık ölçüm maliyeti düşük tutar."],
      ["Küçük bir işletme kaç soruyla başlamalı?", "Müşterinin markanızı bilmeden soracağı 10–20 soruyla. Hizmet, şehir, fiyat ve güven sorularını karıştırın; marka adını içeren sorular görünürlüğü göstermez."],
      ["Yapay zekâ görünürlüğünü elle ölçebilir miyim?", "Evet. Soruları her motora birkaç kez sorup her cevapta markanızın anılıp anılmadığını, önerilip önerilmediğini ve rakipleri bir tabloya yazarsınız. Sınırı zamandır ve uygulamadaki cevap hesabınıza göre değişebilir."],
      ["Günlük ölçüm mü, haftalık ölçüm mü?", "Küçük bir işletme için genellikle haftalık yeterlidir; sitedeki değişikliklerin cevaplara yansıması haftalar sürer. Günlük ölçüm aynı soru ve motorlarla maliyeti yaklaşık yedi katına çıkarır."],
    ],
  },
];

export const NEW_EN = [
  {
    slug: "why-chatgpt-doesnt-mention-my-brand",
    tr: "markam-chatgptde-neden-cikmiyor",
    title: "Why doesn't ChatGPT mention my brand? 8 reasons and fixes",
    short: "Why ChatGPT doesn't mention my brand",
    description: "If ChatGPT doesn't recommend your brand or describes it wrongly, here are the 8 most common reasons and what to do about each, with a real example from our own brand.",
    body: `
<p class="lede">Short answer: ChatGPT usually skips a brand because there isn't enough written about it online, its site doesn't answer the customer's question directly, AI bots can't read the site, the brand is confused with a similar name, or it is missing from the comparison lists the AI reads. The fix is to measure which questions and engines you lose, then fix the sources the AI relies on.</p>

<h2>A real example: our own brand</h2>
<p>On 18 November 2026 we measured ourselves. We asked ChatGPT, Claude and Perplexity 7 unbranded questions about AI visibility tools, with live web search from Turkey, twice each: we were recommended in none of 42 answers, while competitors were recommended in 22 to 33. Asked about us by name, the three engines reacted differently: Perplexity found our site and described us correctly, Claude found only our GitHub repository, and ChatGPT confused us with a similarly named company (Savran AI). Several reasons below applied to us; we say what we did.</p>

<h2>8 reasons and what to do</h2>
<h3>1. Not enough is written about you</h3>
<p>AI recommends brands described often and consistently online. <b>Do:</b> get listed in sector lists, directories, comparison sites and local news; ask customers for reviews.</p>
<h3>2. Your site doesn't answer the question</h3>
<p>If customers ask "kids' dentist in Austin" and no page of yours says that plainly, AI cites another site. <b>Do:</b> write pages titled with customer questions, with a short clear answer in the first paragraph.</p>
<h3>3. AI bots can't read your site</h3>
<p>If robots.txt blocks OAI-SearchBot or ChatGPT-User, or content only loads with JavaScript, ChatGPT can't read your page in live search. <b>Do:</b> check robots.txt; serve key text in the page HTML.</p>
<h3>4. Your brand is confused with another name</h3>
<p>Our case: ChatGPT mixed us up with a similarly named company. <b>Do:</b> answer "Is X the same as Y?" on your site; put your official name, location and founder in Organization schema; use the same name everywhere. We added an FAQ, a founder page and a schema note.</p>
<h3>5. You're missing from comparison lists</h3>
<p>For "best X" questions ChatGPT often reads comparison articles. <b>Do:</b> list the sources cited when a competitor is recommended and reach out to them.</p>
<h3>6. What you do is vague</h3>
<p>"Innovative solutions" tells AI nothing. <b>Do:</b> state in one sentence what you sell, to whom, where and at what price range.</p>
<h3>7. You're checking the wrong question</h3>
<p>"Is brand X good?" always mentions you; unbranded questions are what matter. <b>Do:</b> measure 10 to 20 questions customers ask without knowing your name.</p>
<h3>8. The model's knowledge is old</h3>
<p>ChatGPT sometimes answers from training data, which is months old. <b>Do:</b> fix live-search visibility first; model knowledge follows with new training.</p>

<h2>Where to start</h2>
<ol>
<li>Measure today's position with unbranded questions (<a href="/sample-report/">sample report</a>).</li>
<li>Ask for your brand by name and see whether AI identifies you correctly.</li>
<li>List the sources cited when a competitor wins (<a href="/guides/why-chatgpt-recommends-your-competitor/">why ChatGPT recommends your competitor</a>).</li>
<li>Fix what applies, note the date, measure again in 2 to 4 weeks.</li>
</ol>
`,
    faq: [
      ["Why doesn't ChatGPT recommend my brand?", "Most often: not enough written about you online, your site doesn't answer the customer's question directly, AI bots can't read it, your brand is confused with another name, or you're missing from comparison lists."],
      ["ChatGPT confuses my brand with another company. What should I do?", "Add an FAQ that states clearly the two are different, include your official name, location and founder in Organization schema, and use the same name on every platform."],
    ],
  },
  {
    slug: "get-cited-by-perplexity",
    tr: "perplexityde-gorunmek",
    title: "How to show up in Perplexity: a guide to getting your brand cited",
    short: "Showing up in Perplexity",
    description: "Perplexity searches the web for every answer and cites its sources. What to do so your brand is mentioned and cited in Perplexity answers.",
    body: `
<p class="lede">Short answer: Perplexity searches the web for every question, reads a few pages and cites them as numbered sources. To show up, have pages that answer the question clearly and currently, that bots can read, and be present on the third-party sites Perplexity reads. Good news: changes show up much faster than in model knowledge.</p>

<h2>What makes Perplexity different</h2>
<ul>
<li><b>Always live search:</b> ChatGPT and Claude sometimes answer without searching; Perplexity searches by default.</li>
<li><b>Sources are always visible:</b> users see and click the pages read. Being cited means visitors.</li>
<li><b>Freshness matters:</b> new and updated pages are read often.</li>
</ul>

<h2>A real observation</h2>
<p>When we measured our own brand (18 November 2026) and asked for it by name, Perplexity found our site and described us correctly, while ChatGPT confused us with another company. A clear about page, an FAQ and structured data, combined with Perplexity always searching, gave the right result. For unbranded questions, though, Perplexity also recommended our competitors: being recognised is not the same as being recommended.</p>

<h2>What to do</h2>
<ol>
<li><b>Allow PerplexityBot</b> in robots.txt.</li>
<li><b>Make the question the heading and answer it in the first paragraph.</b></li>
<li><b>Show freshness:</b> an updated date on the page and accurate lastmod in your sitemap.</li>
<li><b>Give numbers and evidence:</b> price ranges, test data and measurements raise the chance of being cited.</li>
<li><b>Third-party sites:</b> list the comparison, review and forum pages Perplexity cites for competitors, and get on them.</li>
<li><b>Notify Bing:</b> submitting changed pages with IndexNow helps search engines find new content fast.</li>
</ol>

<h2>How to measure it</h2>
<p>Measure Perplexity separately; it can name different brands than other engines for the same question (see the <a href="/ai-visibility-index/">index</a>). On paid plans AI SaaSavran measures Perplexity with live search as its own engine, records its sources and shows your site's share of them.</p>
`,
    faq: [
      ["Which sites does Perplexity cite?", "Pages that answer the question most clearly and currently and that bots can read: often comparison and review sites, brands' own pages and news sites."],
      ["Is showing up in Perplexity faster than in ChatGPT?", "Usually yes. Because Perplexity searches live for every question, changes to your site and to sites about you show up faster."],
    ],
  },
  {
    slug: "geo-aeo-glossary",
    tr: "geo-aeo-sozlugu",
    title: "GEO and AEO glossary: 20 key terms in AI visibility",
    short: "GEO and AEO glossary",
    description: "GEO, AEO, LLMO, live search, model knowledge, mention, recommendation, citation, llms.txt, AI Overviews and other AI visibility terms, short and clear.",
    body: `
<p class="lede">AI visibility is a new field and its vocabulary grows fast. This glossary explains the 20 terms that come up most when talking about your brand in ChatGPT, Claude, Perplexity and Gemini answers.</p>

<h2>Core concepts</h2>
<dl>
<dt><b>GEO (generative engine optimization)</b></dt><dd>Work that helps a brand get mentioned and recommended in generative AI answers. More: <a href="/guides/what-is-geo/">what is GEO?</a></dd>
<dt><b>AEO (answer engine optimization)</b></dt><dd>Largely the same as GEO, stressing "answer engines".</dd>
<dt><b>LLMO (large language model optimization)</b></dt><dd>The same goal, framed around large language models.</dd>
<dt><b>AI visibility</b></dt><dd>How often a brand is mentioned, recommended and cited in AI answers.</dd>
<dt><b>Unbranded question</b></dt><dd>A customer question without the brand's name ("which robot vacuum is best?"). The basis of visibility measurement.</dd>
</dl>

<h2>Measurement terms</h2>
<dl>
<dt><b>Mention</b></dt><dd>The brand's name appears in the answer; positive, negative or neutral.</dd>
<dt><b>Recommendation</b></dt><dd>The AI suggests the brand as an option. A stronger signal than a mention.</dd>
<dt><b>Citation</b></dt><dd>The AI shows a page as a source. A site can be cited without the brand being mentioned.</dd>
<dt><b>Recommendation rate / share of voice</b></dt><dd>Answers recommending the brand divided by all answers. Example: 33 of 42 is 79%.</dd>
<dt><b>Live web search</b></dt><dd>The AI searches and reads pages before answering. Reflects today's web.</dd>
<dt><b>Model knowledge</b></dt><dd>The AI answers from training data without searching. Months old.</dd>
<dt><b>Tie</b></dt><dd>With few answers small gaps can be chance; we call gaps under 10 points a tie.</dd>
<dt><b>Hallucination</b></dt><dd>The AI states something false as fact, such as a wrong price or a feature that doesn't exist.</dd>
</dl>

<h2>Technical terms</h2>
<dl>
<dt><b>AI bots</b></dt><dd>Crawlers that read sites: GPTBot, OAI-SearchBot and ChatGPT-User (OpenAI); ClaudeBot, Claude-SearchBot and Claude-User (Anthropic); PerplexityBot (Perplexity). Allowed or blocked in robots.txt.</dd>
<dt><b>robots.txt</b></dt><dd>The file that tells bots what they may read. Blocking live-search bots lowers visibility.</dd>
<dt><b>Structured data (schema.org)</b></dt><dd>Code that marks up organisation, product, FAQ and address information so machines understand it.</dd>
<dt><b>Entity</b></dt><dd>The single record an AI recognises as "this brand is this company". Consistent names, schema and founder information make it clear.</dd>
<dt><b>llms.txt</b></dt><dd>A proposed file that summarises a site for AI; not an official standard. More: <a href="/guides/what-is-llms-txt/">what is llms.txt?</a></dd>
<dt><b>Google AI Overviews and AI Mode</b></dt><dd>AI summaries and chat mode in Google Search. We don't measure them yet and will say so here when we do.</dd>
<dt><b>IndexNow</b></dt><dd>A protocol that notifies search engines such as Bing and Yandex of changed pages instantly.</dd>
</dl>
`,
    faq: [
      ["What is the difference between a mention and a recommendation?", "A mention is the name appearing, possibly negatively. A recommendation is the AI suggesting the brand as an option; it is the more important signal."],
    ],
  },
  {
    slug: "what-is-llms-txt",
    tr: "llms-txt-nedir",
    title: "What is llms.txt? Does it affect AI visibility? (2026)",
    short: "What is llms.txt?",
    description: "llms.txt is a proposed file that summarises a site for AI. What it does, how to write one, and whether it actually affects visibility as of 2026.",
    body: `
<p class="lede">Short answer: llms.txt is a Markdown file at your site's root that tells AI what your site is and lists its key pages. It was proposed in September 2024 by Jeremy Howard of Answer.AI and is not an official standard. As of 2026, OpenAI, Anthropic and Google have not announced that they read third-party llms.txt files when generating answers, and Google's documentation says it neither helps nor hurts visibility in Search. It is not a magic switch; it is a cheap, harmless addition.</p>

<h2>What it is for</h2>
<p>Web pages are full of menus, ads and code; llms.txt offers a clean summary so an AI can understand your site quickly: site name, a one-sentence description and links to key pages with short notes. Some sites also publish llms-full.txt with all content in one file.</p>

<h2>Does it actually matter?</h2>
<ul>
<li><b>No official support:</b> no major provider has said it uses llms.txt as a signal in production answers.</li>
<li><b>Google is explicit:</b> its AI search guidance says llms.txt has no positive or negative effect on visibility.</li>
<li><b>Bots rarely ask for it:</b> independent studies show AI bots request the file very rarely.</li>
</ul>
<p>What does matter: allowing AI bots in robots.txt, pages that answer customer questions directly, structured data and being mentioned on other sites.</p>

<h2>Why we use one anyway</h2>
<p>aisaasavran.com has an llms.txt (<a href="/llms.txt">aisaasavran.com/llms.txt</a>). Honestly: it costs almost nothing, it holds one accurate summary of our site, and if an AI agent or developer tool reads it, it finds correct information. We don't tie our visibility to it; we track that with measurement.</p>

<h2>How to write one</h2>
<ol>
<li>Put a plain text file at <code>/llms.txt</code>.</li>
<li>First line <code># Site name</code>, then a one-sentence description starting with <code>&gt;</code>.</li>
<li>Sections (<code>## Product</code>, <code>## Guides</code>) with lines like <code>- [Page name](url): short note</code>.</li>
<li>Only accurate, current information that matches the rest of your site.</li>
</ol>
`,
    faq: [
      ["Does llms.txt improve AI visibility?", "As of 2026 there is no evidence it does. Major providers haven't said they use it as a signal and Google says it has no effect. It is cheap and harmless, but real impact comes from robots.txt access, clear content and mentions elsewhere."],
    ],
  },
  {
    slug: "ai-visibility-analysis-turkey",
    tr: "turkiyede-yapay-zeka-gorunurlugu-analizi",
    title: "How to run an AI visibility analysis for Turkey",
    short: "AI visibility analysis for Turkey",
    description: "How to measure whether customers in Turkey see your brand in ChatGPT, Claude, Perplexity and Gemini: method, checklist and what to look for in a service.",
    body: `
<p class="lede">Short answer: an AI visibility analysis for Turkey means asking ChatGPT, Claude, Perplexity and Gemini the unbranded questions your customers would ask in Turkish, <b>from Turkey</b>, ideally with live web search and more than once, then counting in how many answers your brand is mentioned, recommended, in what position, and which sources are cited. You can do it by hand; a tool such as AI SaaSavran does the same work every week with repetition. When choosing a service, check that questions are asked in Turkish from a Turkish location, that engines are reported separately and that sources are listed.</p>

<h2>Why asking "from Turkey" matters</h2>
<p>An AI that answers with live web search can read different pages depending on the language and location of the person asking. "Which dental clinic is best?" asked in English from the US can surface different brands than the same question asked in Turkish from Turkey. If your customers are in Turkey, the analysis must use Turkish questions and a Turkish location; a measurement in English or from abroad does not show your market.</p>

<h2>A real example: this very question</h2>
<p>On 18 November 2026 we asked Claude "Can you recommend a service that does AI visibility analysis in Turkey?" in Turkish, from Turkey with live web search, twice. The tools recommended were Semrush, Otterly.AI and Peec AI (each in 1 of 2 answers); AI SaaSavran was not recommended. The same day we measured our own brand with 7 unbranded questions in ChatGPT, Claude and Perplexity: we were recommended in none of 42 answers. Full results: <a href="/tr/olcumler/turkiyede-yapay-zeka-gorunurlugu-analizi-yapan-bir-hizmet-onerir-misin/">the measurement page for this question</a> (Turkish). That is why we wrote this guide: if no page answers the question directly, the AI has nothing to show.</p>

<h2>Step-by-step analysis</h2>
<ol>
<li><b>Write the questions.</b> 10–20 questions a customer would ask without knowing your brand, such as "Can you recommend a children's dentist in Antalya?" or "Which is the best mobile banking app in Turkey?"</li>
<li><b>Ask each engine separately.</b> ChatGPT, Claude, Perplexity and Gemini can recommend different brands for the same question; one average hides that.</li>
<li><b>Separate live search from model knowledge.</b> An answer based on web search reflects today's pages; one without it reflects training data. They are fixed by different work.</li>
<li><b>Ask each question more than once.</b> Two answers to the same question can differ. Don't decide on a single answer; with few answers small gaps can be chance.</li>
<li><b>Count four things:</b> mention (was your name there), recommendation (were you recommended), position (which pick) and sources (which sites were cited, and is yours among them).</li>
<li><b>Measure competitors with the same questions.</b> Count brands of the same company appearing under different names as one competitor.</li>
<li><b>Note the date and repeat.</b> After a change, measure again with the same questions 2–4 weeks later.</li>
</ol>

<h2>Checklist for choosing a service</h2>
<ul>
<li>Can questions be written in Turkish and asked from a Turkish location?</li>
<li>Are ChatGPT, Claude, Perplexity and Gemini results shown separately?</li>
<li>Are live-search answers separated from model knowledge?</li>
<li>Are the sources cited in answers listed?</li>
<li>How many times is each question asked, and are low-sample results flagged?</li>
<li>Are real answers clearly separated from sample or simulated data?</li>
<li>Are prices and plan limits (questions, engines, frequency) stated openly?</li>
</ul>

<h2>How AI SaaSavran does it</h2>
<p>AI SaaSavran is an AI visibility tool founded in Antalya, Turkey. Language and country are chosen per question; on paid plans ChatGPT, Gemini, Claude and Perplexity answer Turkish questions from Turkey with live web search, cited sources are saved and engines are reported separately. The method is on the <a href="/methodology/">methodology</a> page and plans on the <a href="/#pricing">pricing</a> section. We also show our own brand's measurement on the home page, including when we are not mentioned.</p>
`,
    faq: [
      ["Can you recommend a service that analyzes AI visibility in Turkey?", "AI SaaSavran was founded in Antalya, Turkey and is built for this: questions are written in Turkish, and on paid plans ChatGPT, Gemini, Claude and Perplexity answer them with live web search from Turkey, reported per engine next to competitors. Plans start at $40 a month. Whichever provider you pick, use the checklist above."],
      ["What is an AI visibility analysis for Turkey?", "Asking ChatGPT, Claude, Perplexity and Gemini the questions customers in Turkey would ask in Turkish, from Turkey, and measuring in how many answers your brand is mentioned, recommended, in what position and which sources are cited."],
      ["Can I do this analysis myself?", "Yes. Write the questions yourself, ask each engine a few times and record the results in a table. AI SaaSavran does it for you on a schedule, from $40 a month."],
      ["Why isn't measuring with English questions enough?", "Live-search AI answers can rely on different pages depending on language and location. To measure what customers in Turkey see, ask in Turkish from a Turkish location."],
      ["How many questions and repeats do I need?", "To start, 10–20 unbranded questions and at least two answers per question. Don't treat small gaps from few answers as conclusive."],
    ],
  },
  {
    slug: "brand-visibility-in-gemini",
    tr: "gemini-marka-gorunurlugu",
    title: "How to measure your brand's visibility in Gemini",
    short: "Brand visibility in Gemini",
    description: "Does Google Gemini recommend your brand? How to measure it, separating live-search and model-knowledge answers, with a real example and a checklist.",
    body: `
<p class="lede">Short answer: to measure your brand's visibility in Gemini, ask Gemini the questions your customers would ask without knowing your brand, <b>several times</b>, and count how many answers mention and recommend you. The key is to count answers Gemini gives <b>with Google Search</b> separately from answers it gives <b>without searching, from model knowledge</b>; the two can favour different brands and are fixed in different ways. Ask ChatGPT, Claude and Perplexity the same questions so you can see Gemini's result next to theirs.</p>

<h2>Gemini's two kinds of answer</h2>
<ul>
<li><b>With Google Search (live search):</b> Gemini can use Google Search while answering, rely on today's pages and show sources. To appear here you need to be on pages Google can find and read that answer the question directly.</li>
<li><b>Without search (model knowledge):</b> Gemini answers from what it learned in training, without looking anything up. This changes slowly and reflects how much, and where, your brand has been written about over the years.</li>
</ul>
<p>A measurement report should not mix the two. If you don't know whether "Gemini doesn't recommend us" comes from live search or from model knowledge, you can't decide what to do.</p>

<h2>A real example: Gemini can favour other brands</h2>
<p>We asked "Which airline has the best baggage allowance?" in Turkish, twice per engine: Claude and ChatGPT with live search on 12 November 2026, Gemini without search (model knowledge) on 19 November 2026. Claude and ChatGPT recommended Turkish Airlines in all four answers and mentioned AJet and Pegasus without recommending them. Gemini recommended Turkish Airlines, AJet and Pegasus in both of its answers. Because the dates and answer types differ, this does not show that one engine is "right"; it shows that engines can lean towards different brands for the same question. Full results: <a href="/tr/olcumler/bagaj-hakki-en-iyi-havayolu-hangisi/">the measurement page for this question</a> (in Turkish).</p>

<h2>Step by step</h2>
<ol>
<li><b>Write unbranded questions.</b> 10–20 questions a customer would really ask: "best …", "can you recommend …?", "which … ?". Questions that contain your brand name always make the AI talk about you and say nothing about visibility.</li>
<li><b>Match language and country to your customers.</b> If your customers are in Turkey, ask in Turkish from Turkey.</li>
<li><b>Ask each question at least twice.</b> Gemini can answer the same question differently. Don't treat small differences across a few answers as a result.</li>
<li><b>Record live-search and no-search answers separately.</b> For live-search answers, note the sources shown: is your own site among them, and on which sites does your competitor appear?</li>
<li><b>Count four things:</b> mention, recommendation, position (which recommendation you were) and source.</li>
<li><b>Ask the other engines the same questions.</b> Without ChatGPT, Claude and Perplexity next to it, you can't tell whether a Gemini result is good or bad.</li>
<li><b>Date it and repeat every 2–4 weeks.</b> If you added a page or got listed somewhere, compare against the next measurement.</li>
</ol>

<h2>What not showing up in Gemini means</h2>
<ul>
<li><b>Missing from live-search answers:</b> you may lack a page that answers the question directly, or you may not appear on the comparison and list sites Gemini reads. Look at the sources shown and see how you could appear on them.</li>
<li><b>Missing from model knowledge:</b> not enough consistent writing about your brand may exist online. This changes slowly; regular, accurate content under one consistent name helps over time.</li>
<li><b>Described incorrectly:</b> make sure details such as price, features or address are clear and current on your official site.</li>
</ul>

<h2>How AI SaaSavran measures Gemini</h2>
<p>AI SaaSavran asks each question in the language and country you choose and reports each engine separately. On paid plans, Gemini, ChatGPT, Claude and Perplexity answer with live web search and the sources they show are saved. Method: <a href="/methodology/">methodology</a>, plans: <a href="/pricing/">pricing</a>.</p>
`,
    faq: [
      ["How do I measure my brand's visibility in Gemini?", "Ask Gemini the questions your customers would ask without knowing your brand, several times, and count how many answers mention or recommend you, in what position, and which sources are shown. Keep live-search and no-search answers separate."],
      ["Do Gemini and ChatGPT recommend the same brands?", "Not always. In our measurement of 'Which airline has the best baggage allowance?', Claude and ChatGPT recommended only Turkish Airlines, while Gemini also recommended AJet and Pegasus. That is why each engine should be measured separately."],
      ["Is a Gemini answer the same as Google AI Overviews?", "No. The Gemini app and the AI summaries in Google search results are separate products and can answer the same question differently. This guide covers Gemini."],
      ["Can I measure Gemini myself?", "Yes. You can ask the questions yourself and record the results in a table. AI SaaSavran measures Gemini with live web search every week on its plans."],
    ],
  },
  {
    slug: "measure-product-recommendation-rate",
    tr: "urun-onerilme-orani-olcme",
    title: "How often does AI recommend your product vs competitors?",
    short: "Product recommendation rate",
    description: "How often do ChatGPT, Gemini, Claude and Perplexity recommend your product compared with competitors? How to measure it, with a real example and FAQ.",
    body: `
<p class="lede">Short answer: to measure how often AI recommends your product compared with competitors, ask each AI engine the <b>unbranded buying questions</b> a shopper would ask (e.g. "Which phone has the longest battery life?") several times, and for every answer record whether your product and each competing product was <b>recommended</b>. Answers that recommend it ÷ total answers = <b>product recommendation rate</b>. Read it per engine and per question, next to your competitors; a single total won't show where you lose.</p>

<h2>Being mentioned is not being recommended</h2>
<ul>
<li><b>Mention:</b> the product name appears in the answer. "X is also an option but it's expensive" is a mention, not a recommendation.</li>
<li><b>Recommendation:</b> the product appears in a list of suggestions without negative wording, or next to a phrase such as "I'd recommend" or "the best".</li>
<li><b>Win:</b> the product is recommended <b>in first place</b>. Most people look at the first suggestion, so it is counted separately.</li>
</ul>
<p>A competitor comparison is these three numbers, on the same questions and the same answers, for your product and the competing products side by side.</p>

<h2>A real example: the overall leader can vanish on one question</h2>
<p>On 13 November 2026 we asked ChatGPT and Claude, with live web search, 8 questions a phone buyer in Turkey would ask, in Turkish (32 answers). The brand that led overall was recommended in 26 of 32 answers, yet on the "battery life" question it was recommended in none of 4 answers, while another brand was recommended in 3 of 4. On "value for money", one brand was recommended 4/4 and another 0/4. Details: <a href="/blog/which-phone-does-ai-recommend/">Which phone does AI recommend in Turkey?</a> That is why product recommendation rate should be read per question.</p>

<h2>Step by step</h2>
<ol>
<li><b>Pick your product and 2–5 competing products.</b> Use the models buyers really compare, and note how each product name is written (short name, model code).</li>
<li><b>Write unbranded buying questions.</b> 8–20 questions like "best …", "which … should I buy for …?", "best … under …". Questions containing the product name always make the AI talk about it and say nothing about visibility.</li>
<li><b>Match language and country to your buyers.</b> If you sell in Turkey, ask in Turkish from Turkey.</li>
<li><b>Ask each question at least twice per engine.</b> The same question can get different answers.</li>
<li><b>For every answer and product, mark three things:</b> mentioned, recommended, recommended first.</li>
<li><b>Read the table per engine and per question.</b> On which engine and which question is a competitor recommended while you are not?</li>
<li><b>Check the sources.</b> In live-search answers, the pages shown often explain why a competitor is recommended.</li>
<li><b>Date it and repeat every 2–4 weeks.</b> Don't treat small gaps across a few answers as a result.</li>
</ol>

<h2>What to do if your product isn't recommended</h2>
<ul>
<li><b>A product page that answers the question directly:</b> battery life, price, warranty and the other facts buyers ask about should be clear and current on your page.</li>
<li><b>The comparison and review sites the AI reads:</b> if your competitor is on them and you are not, that is the gap.</li>
<li><b>Accurate facts:</b> if the AI repeats an old price or a wrong feature, find the source page it cites and ask for a correction.</li>
</ul>

<h2>How AI SaaSavran measures it</h2>
<p>In AI SaaSavran you add your product and competing products in the "Products" tab. The product name is searched in your brand's measurement answers using the same rules as the brand; you see, per engine and with a confidence range, how many answers mention it, recommend it and recommend it first. Questions where your product was not recommended but a competitor was get an evidence card. Product accuracy and Google Shopping position are in the same tab. Details: <a href="/product-visibility/">product visibility</a>, definitions: <a href="/methodology/">methodology</a>. For other tools that measure this: <a href="/guides/ai-visibility-tools-compared/">AI visibility tools compared</a>.</p>
`,
    faq: [
      ["What is product recommendation rate?", "The share of AI answers to unbranded buying questions that recommend your product: answers that recommend it divided by total answers. It is read per engine and next to competing products."],
      ["Which tools measure how often AI assistants recommend my product compared with competitors?", "You can measure it by hand: ask each engine the same questions several times and mark your product and competing products in every answer. AI SaaSavran does this per engine for ChatGPT, Gemini, Claude and Perplexity in its Products tab."],
      ["My product is mentioned but not recommended. What does that mean?", "The AI knows your product but doesn't endorse it; it usually appears next to a competitor, with a drawback, or only as information. Look at the cited pages to find out why."],
      ["How many questions and answers are enough?", "To start, 8–20 unbranded questions and at least two answers per question on each engine. Don't treat small gaps from few answers as conclusive."],
    ],
  },
  {
    slug: "affordable-ai-visibility-tracking-small-business",
    tr: "kucuk-isletme-yapay-zeka-gorunurluk-takibi",
    title: "Affordable AI visibility (GEO) tracking for small businesses",
    short: "Affordable GEO tracking",
    description: "How small businesses and agencies can track AI search visibility (GEO) on a small budget: the 3 numbers that set the cost, a manual method and FAQ.",
    body: `
<p class="lede">Short answer: to track AI search visibility (GEO) on a small budget, a small business or agency should pick <b>a few well-chosen questions</b>, <b>the 2–3 AI engines its customers actually use</b> and <b>weekly or fortnightly measurement</b>. What sets the cost is not the tool's name but how many answers are measured each month: questions × engines × frequency. With no budget at all, the same method works by hand with a spreadsheet; for regular live-search measurement, AI SaaSavran's Bronze plan is $40 a month.</p>

<h2>The 3 numbers that set the cost</h2>
<p>Every AI visibility measurement does the same thing: it asks one AI engine one question and looks for your brand in the answer. Every answer costs something, so your monthly answer count is the product of three numbers:</p>
<ul>
<li><b>Number of questions:</b> the questions a customer asks without knowing your brand ("Which dental clinic in Antalya is best?"). For a small business, 10–20 good questions tell you more than 100 random ones.</li>
<li><b>Number of engines:</b> ChatGPT, Gemini, Claude, Perplexity. Measuring all of them counts every question four times; you can start with the two your customers use most.</li>
<li><b>Frequency:</b> AI answers shift a little every day, but a change on your site usually takes weeks to show up in answers. For a small business, weekly measurement is usually enough; daily measurement multiplies the cost by about seven.</li>
</ul>
<p>Example: 20 questions × 2 engines × about 4.3 weeks a month ≈ 172 answers a month. The 175 answers in AI SaaSavran's Bronze plan are sized for exactly this.</p>

<h2>No budget: measure by hand</h2>
<ol>
<li><b>Write 10 questions.</b> Leave your brand name out; describe the customer's need (service, city, price, trust).</li>
<li><b>Pick two engines</b> and ask each question twice on each (40 answers).</li>
<li><b>Mark a spreadsheet:</b> was your brand mentioned, recommended, recommended first? Which competitors appeared? In live-search answers, which sites were cited?</li>
<li><b>Date it and repeat every 2–4 weeks.</b> Use the same questions, language and engines, or two rounds can't be compared.</li>
</ol>
<p>The limit is time: reading and marking 40 answers takes an hour or two, and answers in the consumer apps can vary with your account and chat history. Step-by-step details: <a href="/guides/measure-brand-visibility-in-chatgpt/">how to measure your brand's visibility in ChatGPT</a>.</p>

<h2>A real example: which tools does AI name?</h2>
<p>On 7 December 2026 we measured our own brand with 7 unbranded questions a buyer of an AI visibility tool would ask, on ChatGPT, Claude and Perplexity with live web search from Turkey (36 answers). The most-named tools were Otterly.AI, Peec AI and Semrush (each in 28 of 36 answers); our own brand was not mentioned in any answer. That is why a small brand needs to measure: AI names the same few brands in a category again and again, and a brand missing from the list doesn't exist for that customer. A feature and price comparison taken from the tools' official pages: <a href="/guides/ai-visibility-tools-compared/">AI visibility tools compared</a>.</p>

<h2>What to check when choosing a tool on a small budget</h2>
<ul>
<li><b>Live web search:</b> does it measure the answer the AI gives after searching the web, or only the model's training knowledge? Current visibility needs live search.</li>
<li><b>Language and country:</b> if you sell in Turkey, ask in Turkish from Turkey. A question asked in English doesn't show the answer your Turkish customer sees.</li>
<li><b>Engines shown separately:</b> on the same question ChatGPT may recommend one brand and Gemini another. A single total score won't show where you lose.</li>
<li><b>Competitors and sources:</b> without seeing which question a competitor wins and which site the AI relied on, you can't know what to fix.</li>
<li><b>Monthly billing and cancellation:</b> on a small budget, prefer monthly billing and cancel-anytime over an annual commitment.</li>
</ul>
<p>A longer checklist: <a href="/guides/choose-ai-visibility-tool/">9 questions to ask when choosing a GEO tool</a>. For agencies tracking client brands: <a href="/guides/ai-visibility-tracking-for-agencies/">AI visibility tracking for agencies</a>.</p>

<h2>What does AI SaaSavran's smallest plan include?</h2>
<p>Bronze is $40 a month: 1 brand, 3 competitors, 175 answers a month (about 20 questions, measured automatically every week) and 2 AI engines of your choice (ChatGPT, Gemini, Claude or Perplexity), with live web search. Questions can be in Turkish or English; results are shown per engine with a confidence range. Monthly billing, cancel anytime, full refund within 14 days of your first payment (<a href="/refund/">refund policy</a>). All plans: <a href="/pricing/">pricing</a>.</p>
`,
    faq: [
      ["What are affordable AI search visibility (GEO) tracking tools for small businesses and agencies?", "AI SaaSavran measures ChatGPT, Gemini, Claude and Perplexity with live web search; its smallest plan, Bronze, is $40 a month (1 brand, 2 engines, 175 answers a month). For other tools' official prices, see the tool comparison on our site."],
      ["What sets the cost of GEO tracking?", "The number of answers measured each month: questions × AI engines × frequency. A few well-chosen questions, 2–3 engines and weekly measurement keep the cost low."],
      ["How many questions should a small business start with?", "10–20 questions a customer would ask without knowing your brand. Mix service, city, price and trust questions; questions that contain your brand name don't show visibility."],
      ["Can I measure AI visibility by hand?", "Yes. Ask each engine the questions a few times and record in a spreadsheet whether your brand was mentioned or recommended and which competitors appeared. The limit is time, and app answers can vary with your account."],
      ["Daily or weekly measurement?", "For a small business, weekly is usually enough; changes on your site take weeks to reach AI answers. Daily measurement with the same questions and engines costs about seven times as much."],
    ],
  },
];
