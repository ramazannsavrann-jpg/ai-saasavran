// Metodoloji, marka görünürlüğü ve ürün görünürlüğü sayfaları (TR + EN).
// Kaynak: engine/src/metrics.ts (anılma/öneri/sıra/kaynak, soru bazlı aralık (questionInterval), MIN_SAMPLE=20, MIN_PROMPTS=10, başa baş 10 puan), insights.ts (kendi site payı),
// product.ts (ürün doğruluğu), shopping.ts (Google Shopping), web/site/build.mjs PLAN_ROWS (tekrar sayıları).
// Kod değişirse bu sayfa da güncellenmeli. Ölçmediğimiz bir motoru (Google AI Overviews / AI Mode) yazmayın.

// Her yerde aynı kullanılan tanım cümlesi
export const DEF = {
  en: "AI SaaSavran measures how often ChatGPT, Gemini, Claude and Perplexity mention and recommend brands and products, their position, and which sources they rely on.",
  tr: "AI SaaSavran, markaların ve ürünlerin ChatGPT, Gemini, Claude ve Perplexity'de ne sıklıkla anılıp önerildiğini, kaçıncı sırada çıktığını ve kaynaklarını ölçer.",
};

export const METHOD_PAGES = [
  {
    key: "method", lang: "en", path: "/methodology/", alt: "/tr/metodoloji/",
    title: "Methodology: how AI SaaSavran measures AI visibility",
    short: "Methodology",
    description: "How AI SaaSavran measures mention, recommendation, position and citation in ChatGPT, Gemini, Claude and Perplexity: questions, repetition, live search, limits.",
    body: `
<p class="lede">${DEF.en} This page explains exactly how: which questions are asked, how often, how each metric is calculated and where the limits are.</p>

<h2>Two separate things we measure</h2>
<p><b>Brand visibility</b> asks whether the AI names and recommends your brand when customers ask about your category. <b>Product visibility</b> asks whether a specific product appears in buying recommendations, and whether what the AI says about it is correct. They answer different questions, so we never merge them into one score. See <a href="/brand-visibility/">brand visibility</a> and <a href="/product-visibility/">product visibility</a>.</p>

<h2>Question set</h2>
<ul>
<li>Questions are the ones your customers would ask: you write them or pick from suggestions. Each brand has its own set in Turkish or English, for a chosen country.</li>
<li>Number of questions: it follows from the monthly answer credits: about 20 on Bronze, 60 on Silver, 90 on Gold, 160 on Platinum and 700 on Diamond in total, when measured every week with all the AIs in the plan. Up to 40 questions per brand on Bronze, 100 on the others.</li>
<li>The set stays fixed between runs so results are comparable week to week. If you change questions, the trend restarts from that point.</li>
</ul>

<h2>Run model</h2>
<ul>
<li>Measurements run automatically once a week. On paid plans you can also start a full measurement any time with "Measure now".</li>
<li>Paid plans have a monthly number of answer credits. One credit is one question asked to one AI once. In each measurement every question is asked once to each AI you selected (2 on Bronze, 3 on Silver, up to 4 on the others), with live web search. Measurements run automatically every week; you can start extra ones while you have credits. Credits renew every month on your subscription day. The AI selection can change once a month, so weeks stay comparable.</li>
<li>Answers are requested through the official APIs, without a logged-in user, so there is no personal history or personalisation.</li>
</ul>

<h2>Live web search vs. model knowledge</h2>
<p>An answer with live web search reflects pages on the web today and comes with the sources used. An answer from model knowledge reflects the model's training data and has no sources. Both are useful, but they answer different questions, so every result is labelled with its type and they are never mixed in one number.</p>
<p>Even with search on, an AI sometimes answers without looking at the web (mostly Gemini, on general questions); the report marks those answers. For live-search answers we also record the search phrases the AI used before answering. The pages that rank for those phrases are the ones the AI reads.</p>

<h2>Metric definitions</h2>
<table><thead><tr><th>Metric</th><th>Definition</th></tr></thead><tbody>
<tr><td>Mention rate</td><td>Share of answers in which the brand's name appears at least once. Whole-word matching only: Turkish suffixes ("Garanti'nin") and the brand's domain count; the start of another word ("Ada" in "Adalet") does not.</td></tr>
<tr><td>Recommendation rate</td><td>Share of answers that recommend the brand. Counted when the brand appears in a list (numbered, bulleted or heading) without negative wording, or in the same sentence as a recommendation phrase. Negative wording counts only in the part of the sentence that names the brand; items listed under a heading such as "brands to avoid", and a brand that is ruled out ("Y instead of X", "not X but Y"), are not counted. Plain-text mentions that could be either are sent to a small AI classifier.</td></tr>
<tr><td>Position</td><td>In answers that recommend the brand, its place in the answer's list, counting untracked brands too. If the answer has separate lists (e.g. "Budget" and "Premium"), the position is counted within the brand's own list. Reports show the best position per question.</td></tr>
<tr><td>Win rate</td><td>Share of answers in which the brand is recommended in first place. If the answer names a clear first choice ("if I had to pick one: X"), that brand counts as first, wherever it sits in the list. Most people look at the first suggestion, so it is reported separately from recommendation rate.</td></tr>
<tr><td>Citation rate</td><td>Share of answers whose source list includes the brand's own domain. Only meaningful with live web search. A source is a site the answer itself shows (citation or link); sites the engine searched but did not show are not counted. Perplexity answers usually show none, so they rarely add sources.</td></tr>
<tr><td>Share of recommendations</td><td>The brand's recommendations divided by all recommendations of the tracked brands (you plus competitors).</td></tr>
<tr><td>Owned-source share</td><td>Of all sources cited, the share that is your site, competitors' sites and third-party sites.</td></tr>
</tbody></table>

<h2>Confidence ranges and sample size</h2>
<p>AI assistants can answer the same question differently each time. Every rate comes with a 95% confidence range, so 3 of 5 different questions shows as roughly 16–92%, not as a precise 60%. Answers to the same question tend to agree, both when it is repeated and when different engines answer it, so the unit we count is the question, not the answer: we measure how much results vary from question to question and widen the range accordingly (a Wilson interval on the effective sample size, with a t value based on the number of questions). With few questions the range is deliberately cautious. In our simulations with 25 questions and rates of 20–40%, the range contained the true rate about 95–97% of the time; for rare results (around 5–10%) it can drop to about 92%. When a result rests on fewer than 20 answers or fewer than 10 different questions, the report marks it as low confidence.</p>
<p>When two brands are less than 10 points apart, or their ranges overlap, we call it a tie and do not rank one above the other.</p>
<h2>Confidence score</h2>
<p>Each report also shows a confidence score from 0 to 100. It tells you how solid the result is, not whether the brand is doing well. Half of it (up to 50 points) comes from sample size: how many different question × engine pairs were measured (full at 20) and how many answers were collected (full at 100). The other half (up to 50 points) comes from repeat consistency: when the same question goes to the same engine again, how often the "recommended / not recommended" result stays the same. If a measurement asks each question once, we compare it with the previous measurement of the same brand (up to 35 days earlier). With fewer than 5 comparable questions this part is scaled down; on a first measurement it is 0. 70 and above is high, 40–69 medium, below 40 low. The report lists what lowered the score.</p>

<h2>Product-level checks</h2>
<ul>
<li><b>Product accuracy:</b> we ask each engine about the product and compare up to 8 factual claims (price, specifications, use) with the facts the brand owner entered: correct, wrong or cannot be verified. The comparison is an AI step and can be wrong, so each result is marked "please check".</li>
<li><b>Google Shopping position:</b> where the product and competing products appear in Google Shopping results, with price and seller.</li>
</ul>

<h2>Limits</h2>
<ul>
<li>Results describe the answers on the measurement date. Engines and the web change constantly.</li>
<li>Real users may see different answers because of their account history, location or app version.</li>
<li>Recommendation detection is rule-based plus a small AI step; it is reliable for lists but can misread unusual wording.</li>
<li>We do not currently measure Google's AI answers in search (AI Overviews, AI Mode).</li>
</ul>

<h2>Sample-data policy</h2>
<ul>
<li>Every number shown as a measurement comes from a real API answer. If a connection is missing, no result is shown as real.</li>
<li>Demo screens and examples are labelled as sample data and do not represent a real customer measurement.</li>
<li>Public posts and videos show measured brands as letters, list the brands measured, give the date and sample size, and say that these are the AI's answers.</li>
</ul>
`,
    faq: [
      ["How does AI SaaSavran calculate recommendation rate?", "Recommendation rate is the share of answers that recommend the brand: it appears in a list without negative wording, or next to a recommendation phrase. Ambiguous plain-text mentions are checked by a small AI classifier."],
      ["Does AI SaaSavran use live web search?", "Yes on paid plans: ChatGPT, Gemini, Claude and Perplexity answer with live web search and their sources are recorded."],
      ["How many times is each question asked?", "On paid plans, every measurement asks each question once to each AI you selected, with live web search. Measurements run automatically every week, and you can start extra ones while you have answer credits."],
    ],
  },
  {
    key: "method", lang: "tr", path: "/tr/metodoloji/", alt: "/methodology/",
    title: "Metodoloji: AI SaaSavran yapay zekâ görünürlüğünü nasıl ölçer?",
    short: "Metodoloji",
    description: "AI SaaSavran ChatGPT, Gemini, Claude ve Perplexity'de anılma, önerilme, sıra ve kaynak gösterilmeyi nasıl ölçer: sorular, tekrar, canlı arama, güven aralığı, sınırlar.",
    body: `
<p class="lede">${DEF.tr} Bu sayfa bunu tam olarak nasıl yaptığımızı anlatır: hangi sorular soruluyor, ne sıklıkla, her metrik nasıl hesaplanıyor ve sınırlar neler.</p>

<h2>Ayrı ölçtüğümüz iki şey</h2>
<p><b>Marka görünürlüğü</b>, müşteriler kategorinizi sorduğunda yapay zekânın markanızın adını verip önermediğini ölçer. <b>Ürün görünürlüğü</b> ise belirli bir ürünün satın alma önerilerinde çıkıp çıkmadığını ve yapay zekânın o ürün hakkında söylediklerinin doğru olup olmadığını ölçer. İkisi farklı sorulara cevap verir; bu yüzden asla tek bir puanda birleştirmeyiz. Bkz. <a href="/tr/marka-gorunurlugu/">marka görünürlüğü</a> ve <a href="/tr/urun-gorunurlugu/">ürün görünürlüğü</a>.</p>

<h2>Soru seti</h2>
<ul>
<li>Sorular, müşterilerinizin soracağı sorulardır: siz yazarsınız ya da önerilerden seçersiniz. Her markanın seçilen ülke için Türkçe veya İngilizce kendi soru seti vardır.</li>
<li>Soru sayısı: aylık yanıt hakkına göre belirlenir: paketteki bütün yapay zekâlarla her hafta ölçülünce toplam yaklaşık Bronz 20, Gümüş 60, Altın 90, Platin 160, Elmas 700. Marka başına en çok Bronz'da 40, diğerlerinde 100 soru.</li>
<li>Sonuçlar haftadan haftaya karşılaştırılabilsin diye soru seti ölçümler arasında sabit kalır. Soruları değiştirirseniz eğilim o noktadan yeniden başlar.</li>
</ul>

<h2>Çalıştırma modeli</h2>
<ul>
<li>Ölçümler haftada bir otomatik çalışır. Ücretli paketlerde ayrıca istediğiniz zaman "Şimdi ölç" ile tam ölçüm başlatabilirsiniz.</li>
<li>Ücretli paketlerde aylık yanıt hakkı vardır. 1 yanıt hakkı, bir sorunun bir yapay zekâya bir kez sorulmasıdır. Her ölçümde her soru, seçtiğiniz yapay zekâların her birine (Bronz'da 2, Gümüş'te 3, diğerlerinde 4'e kadar) canlı web aramasıyla bir kez sorulur. Ölçüm her hafta kendiliğinden yapılır; hakkınız varsa istediğiniz zaman ek ölçüm başlatabilirsiniz. Haklar her ay abonelik gününüzde yenilenir. Yapay zekâ seçimi ayda 1 kez değiştirilebilir; böylece haftalar karşılaştırılabilir kalır.</li>
<li>Cevaplar resmî API'ler üzerinden, oturum açmış bir kullanıcı olmadan alınır; kişisel geçmiş veya kişiselleştirme yoktur.</li>
</ul>

<h2>Canlı web araması ve model bilgisi</h2>
<p>Canlı web aramalı cevap bugünkü internet sayfalarını yansıtır ve kullanılan kaynaklarla gelir. Model bilgisine dayalı cevap modelin eğitim verisini yansıtır ve kaynak içermez. İkisi de faydalıdır ama farklı sorulara cevap verir; bu yüzden her sonuç türüyle etiketlenir ve ikisi asla tek bir sayıda karıştırılmaz.</p>
<p>Arama açık olsa da yapay zekâ bazı sorularda (en çok Gemini, genel bilgi sorularında) internete bakmadan cevap verebilir; raporda bu cevaplar ayrıca yazılır. Canlı aramalı cevaplarda yapay zekânın cevap vermeden önce internette kullandığı arama ifadelerini de kaydederiz. Bu ifadelerde çıkan sayfalar yapay zekânın okuduğu sayfalardır.</p>

<h2>Metrik tanımları</h2>
<table><thead><tr><th>Metrik</th><th>Tanım</th></tr></thead><tbody>
<tr><td>Anılma oranı</td><td>Markanın adının en az bir kez geçtiği cevapların oranı. Yalnız tam kelime eşleşmesi sayılır: Türkçe ekli hâli ("Garanti'nin") ve markanın alan adı sayılır; başka bir kelimenin başı ("Adalet" içindeki "Ada") sayılmaz.</td></tr>
<tr><td>Önerilme oranı</td><td>Markayı öneren cevapların oranı. Marka olumsuz bir ifade olmadan bir listede (numaralı, madde işaretli veya başlık) geçiyorsa ya da bir öneri ifadesiyle aynı cümlede geçiyorsa sayılır. Olumsuz ifade yalnız markanın geçtiği cümle parçasında dikkate alınır; "kaçınmanız gerekenler" gibi bir başlığın altındaki maddeler ve "X yerine Y" ya da "X değil, Y" cümlesindeki X önerilmiş sayılmaz ("sadece X değil, Y de" bunun dışındadır). Öneri mi bilgi mi olduğu belirsiz düz metin anılmaları küçük bir yapay zekâ sınıflandırıcısına gider.</td></tr>
<tr><td>Sıra</td><td>Markayı öneren cevaplarda, cevaptaki listede kaçıncı madde olduğu; takip edilmeyen markalar da sayılır. Cevapta ayrı listeler varsa (ör. "Bütçe dostu" ve "Premium") sıra markanın kendi listesinde sayılır. Raporda soru başına en iyi sıra gösterilir.</td></tr>
<tr><td>Kazanma oranı</td><td>Markanın ilk sırada önerildiği cevapların oranı. Cevap açıkça bir ilk seçim söylüyorsa ("tek model söylemem gerekirse X"), listede nerede olursa olsun o marka 1. sayılır. Çoğu kişi ilk öneriye baktığı için önerilme oranından ayrı raporlanır.</td></tr>
<tr><td>Kaynak gösterilme oranı</td><td>Kaynak listesinde markanın kendi alan adının bulunduğu cevapların oranı. Yalnız canlı web aramasında anlamlıdır. Kaynak, cevabın kendisinin gösterdiği sitedir (alıntı ya da bağlantı); motorun aramada bulup cevapta göstermediği siteler sayılmaz. Perplexity cevapları çoğu zaman site göstermez, bu yüzden kaynak sayımına nadiren girer.</td></tr>
<tr><td>Öneri payı</td><td>Markanın önerilerinin, takip edilen tüm markaların (siz + rakipler) önerilerine oranı.</td></tr>
<tr><td>Kendi site payı</td><td>Kaynak gösterilen tüm siteler içinde sizin sitenizin, rakip sitelerin ve üçüncü taraf sitelerin payı.</td></tr>
</tbody></table>

<h2>Güven aralığı ve örneklem</h2>
<p>Yapay zekâ aynı soruya her seferinde farklı cevap verebilir. Her oran %95 güven aralığıyla gösterilir; yani 5 farklı soruda 3, kesin bir %60 olarak değil, yaklaşık %16–92 olarak görünür. Aynı sorunun cevapları hem tekrarlarda hem farklı motorlarda birbirine benzer. Bu yüzden saydığımız birim cevap değil sorudur: sonucun sorudan soruya ne kadar değiştiğini ölçer, aralığı buna göre genişletiriz (etkin örneklem üzerinden Wilson aralığı, soru sayısına bağlı t değeriyle). Az soruda aralık bilerek temkinlidir. Simülasyonlarımızda 25 soru ve %20–40 oranlarda aralık gerçek değeri yaklaşık %95–97 oranında kapsadı; seyrek sonuçlarda (%5–10 civarı) bu %92'ye inebilir. Bir sonuç 20'den az cevaba ya da 10'dan az farklı soruya dayanıyorsa raporda düşük güven olarak işaretlenir.</p>
<p>İki marka arasındaki fark 10 puandan azsa ya da aralıkları çakışıyorsa bunu "başa baş" sayarız ve birini diğerinin önüne koymayız.</p>
<h2>Güven puanı</h2>
<p>Her raporda 0–100 arası bir güven puanı da gösterilir. Puan, sonucun ne kadar sağlam olduğunu anlatır; markanın iyi ya da kötü olduğunu değil. Yarısı (en çok 50 puan) örneklemden gelir: kaç farklı soru × motor ölçüldüğü (20'de tam puan) ve kaç cevap toplandığı (100'de tam puan). Diğer yarısı (en çok 50 puan) tekrar tutarlılığıdır: aynı soru aynı motora yeniden sorulduğunda "önerildi / önerilmedi" sonucunun ne sıklıkla aynı kaldığı. Ölçümde her soru bir kez soruluyorsa markanın önceki ölçümüyle (en çok 35 gün önce) karşılaştırırız. Karşılaştırılabilen soru 5'ten azsa bu kısım orantılı azalır; ilk ölçümde 0'dır. 70 ve üstü yüksek, 40–69 orta, altı düşük sayılır. Rapor, puanı neyin düşürdüğünü de yazar.</p>

<h2>Ürün düzeyindeki kontroller</h2>
<ul>
<li><b>Ürün doğruluğu:</b> her motora ürünü sorar, en fazla 8 somut iddiayı (fiyat, özellik, kullanım) marka sahibinin girdiği bilgilerle karşılaştırırız: doğru, yanlış veya doğrulanamadı. Karşılaştırma bir yapay zekâ adımıdır ve yanılabilir; bu yüzden her sonuç "kontrol edin" notuyla gösterilir.</li>
<li><b>Google Shopping sırası:</b> ürünün ve rakip ürünlerin Google Shopping sonuçlarında kaçıncı sırada, hangi fiyat ve satıcıyla çıktığı.</li>
</ul>

<h2>Sınırlar</h2>
<ul>
<li>Sonuçlar ölçüm tarihindeki cevapları anlatır. Motorlar ve internet sürekli değişir.</li>
<li>Gerçek kullanıcılar hesap geçmişi, konum veya uygulama sürümü yüzünden farklı cevaplar görebilir.</li>
<li>Öneri tespiti kural tabanlıdır, belirsiz durumlarda küçük bir yapay zekâ adımı kullanılır; listelerde güvenilirdir ama alışılmadık ifadeleri yanlış okuyabilir.</li>
<li>Şu an Google arama sonuçlarındaki yapay zekâ cevaplarını (AI Overviews, AI Mode) ölçmüyoruz.</li>
</ul>

<h2>Örnek veri politikası</h2>
<ul>
<li>Ölçüm olarak gösterilen her sayı gerçek bir API cevabından gelir. Bağlantı yoksa hiçbir sonuç gerçekmiş gibi gösterilmez.</li>
<li>Demo ekranları ve örnekler "örnek veri" olarak etiketlenir ve gerçek bir müşteri ölçümünü temsil etmez.</li>
<li>Herkese açık yazı ve videolarda ölçülen markalar harfle gösterilir, ölçülen markalar listelenir, tarih ve örneklem verilir ve bunların yapay zekânın cevapları olduğu yazılır.</li>
</ul>
`,
    faq: [
      ["AI SaaSavran önerilme oranını nasıl hesaplar?", "Önerilme oranı, markayı öneren cevapların oranıdır: marka olumsuz ifade olmadan bir listede veya bir öneri ifadesinin yanında geçer. Belirsiz düz metin anılmaları küçük bir yapay zekâ sınıflandırıcısıyla kontrol edilir."],
      ["AI SaaSavran canlı web araması kullanıyor mu?", "Ücretli paketlerde evet: ChatGPT, Gemini, Claude ve Perplexity canlı web aramasıyla cevap verir ve kaynakları kaydedilir."],
      ["Her soru kaç kez soruluyor?", "Ücretli paketlerde her ölçümde her soru, seçtiğiniz yapay zekâların her birine canlı web aramasıyla bir kez sorulur. Ölçüm her hafta kendiliğinden yapılır; yanıt hakkınız varsa istediğiniz zaman ek ölçüm başlatırsınız."],
    ],
  },
  {
    key: "brand", lang: "en", path: "/brand-visibility/", alt: "/tr/marka-gorunurlugu/",
    title: "Brand visibility in ChatGPT, Gemini, Claude and Perplexity",
    short: "Brand visibility",
    description: "Does the AI name and recommend your brand when customers ask about your category? What AI SaaSavran measures for brand visibility and how to read it.",
    body: `
<p class="lede">Brand visibility answers one question: <b>when customers ask an AI assistant about your category, does it name and recommend your brand, and ahead of which competitors?</b> It is measured separately from <a href="/product-visibility/">product visibility</a>.</p>
<h2>Who it is for</h2>
<p>Local businesses, service companies, online shops, agencies and content creators: anyone whose customers ask questions like "best dentist in Antalya", "which bank for a home loan" or "which online store is reliable".</p>
<h2>What is measured</h2>
<ul>
<li>Mention rate, recommendation rate and position, per engine (ChatGPT, Gemini, Claude, Perplexity).</li>
<li>Share of recommendations against the competitors you track, and untracked brands the AI names instead of you.</li>
<li>Questions where you lose: the competitor named instead, and the reason or source given.</li>
<li>Sources the AI cited, and the share that is your site, competitors' sites and third-party sites.</li>
<li>Whether the AI's statements about your brand (address, hours, services, prices, current models) match your fact card, and whether it presents outdated information (an old model or price) as current. Topics the AIs keep describing but your card doesn't cover are put to you as questions; we never fill in the card for you. A wrong statement is marked fixed only after at least two later checks no longer show it.</li>
</ul>
<h2>How to read it</h2>
<p>Start with recommendation rate per engine, not a total. A low rate with many third-party sources usually means the review and listing sites the AI reads don't cover you well. A brand that is mentioned but not recommended is usually described, not endorsed. Check the confidence range before acting on a change. Definitions and limits are on the <a href="/methodology/">methodology</a> page.</p>
`,
    faq: [
      ["What is AI brand visibility?", "How often AI assistants such as ChatGPT, Gemini, Claude and Perplexity name and recommend a brand when customers ask about its category, compared with competitors."],
      ["Is brand visibility the same as product visibility?", "No. Brand visibility is about the brand in category questions; product visibility is about a specific product in buying recommendations and whether the AI's facts about it are correct."],
      ["Why does my brand appear in one engine but not another?", "Engines use different search providers, sources and training data, so results are reported per engine."],
    ],
  },
  {
    key: "brand", lang: "tr", path: "/tr/marka-gorunurlugu/", alt: "/brand-visibility/",
    title: "ChatGPT, Gemini, Claude ve Perplexity'de marka görünürlüğü",
    short: "Marka görünürlüğü",
    description: "Müşteriler kategorinizi sorduğunda yapay zekâ markanızı söyleyip öneriyor mu? AI SaaSavran marka görünürlüğünde neyi ölçer, nasıl okunur?",
    body: `
<p class="lede">Marka görünürlüğü tek bir soruya cevap verir: <b>müşteriler kategorinizi bir yapay zekâ asistanına sorduğunda, markanızın adını verip öneriyor mu ve hangi rakiplerin önünde?</b> <a href="/tr/urun-gorunurlugu/">Ürün görünürlüğünden</a> ayrı ölçülür.</p>
<h2>Kimler için?</h2>
<p>Yerel işletmeler, hizmet şirketleri, online mağazalar, ajanslar ve içerik üreticileri: müşterisi "Antalya'da en iyi diş hekimi", "konut kredisi için hangi banka" veya "hangi alışveriş sitesi güvenilir" gibi sorular soran herkes.</p>
<h2>Neler ölçülür?</h2>
<ul>
<li>Motor bazında (ChatGPT, Gemini, Claude, Perplexity) anılma oranı, önerilme oranı ve sıra.</li>
<li>Takip ettiğiniz rakiplere karşı öneri payı ve yapay zekânın sizin yerinize andığı, takip edilmeyen markalar.</li>
<li>Kaybettiğiniz sorular: yerinize anılan rakip ve verilen gerekçe ya da kaynak.</li>
<li>Yapay zekânın gösterdiği kaynaklar ve bunlar içinde sizin sitenizin, rakip sitelerin ve üçüncü taraf sitelerin payı.</li>
<li>Yapay zekânın markanız hakkında söyledikleri (adres, saatler, hizmetler, fiyatlar, güncel modeller) doğru bilgi kartınızla uyuşuyor mu; eski bilgiyi (eski model, eski fiyat) güncelmiş gibi sunuyor mu. Yapay zekâların sık anlattığı ama kartınızda olmayan konular size soru olarak gelir; kartı sizin yerinize doldurmayız. Bir yanlış, sonraki en az iki kontrolde görülmezse "düzeldi" yazılır.</li>
</ul>
<h2>Nasıl okunur?</h2>
<p>Toplamdan değil, motor bazında önerilme oranından başlayın. Düşük oran ve çok sayıda üçüncü taraf kaynak genellikle yapay zekânın okuduğu inceleme ve listeleme sitelerinin sizi iyi anlatmadığını gösterir. Anılan ama önerilmeyen bir marka genellikle tavsiye edilmiyor, sadece anlatılıyordur. Bir değişikliğe göre hareket etmeden önce güven aralığına bakın. Tanımlar ve sınırlar <a href="/tr/metodoloji/">metodoloji</a> sayfasında.</p>
`,
    faq: [
      ["Yapay zekâda marka görünürlüğü nedir?", "ChatGPT, Gemini, Claude ve Perplexity gibi yapay zekâ asistanlarının, müşteriler kategoriyi sorduğunda bir markayı rakiplerine göre ne sıklıkla andığı ve önerdiği."],
      ["Marka görünürlüğü ile ürün görünürlüğü aynı şey mi?", "Hayır. Marka görünürlüğü kategori sorularında markayla ilgilidir; ürün görünürlüğü belirli bir ürünün satın alma önerilerinde çıkıp çıkmadığı ve yapay zekânın onun hakkındaki bilgilerinin doğru olup olmadığıyla ilgilidir."],
      ["Markam neden bir motorda çıkıp diğerinde çıkmıyor?", "Motorlar farklı arama sağlayıcıları, kaynaklar ve eğitim verileri kullanır; bu yüzden sonuçlar motor bazında raporlanır."],
    ],
  },
  {
    key: "product", lang: "en", path: "/product-visibility/", alt: "/tr/urun-gorunurlugu/",
    title: "Product visibility in AI shopping answers",
    short: "Product visibility",
    description: "Does a specific product appear when buyers ask ChatGPT, Gemini, Claude or Perplexity what to buy, and are the AI's price and specs right? What AI SaaSavran measures.",
    body: `
<p class="lede">Product visibility answers a different question from brand visibility: <b>when buyers ask an AI assistant what to buy, does your specific product appear, against which competing products, and is what the AI says about it correct?</b></p>
<h2>Who it is for</h2>
<p>Product brands, manufacturers and online stores selling phones, headphones, appliances, cosmetics or any product people compare before buying.</p>
<h2>What is measured</h2>
<ul>
<li>How often the product is named and recommended in buying questions, per engine, and which competing models appear.</li>
<li>Product accuracy: up to 8 claims per answer (price, specifications, use) checked against the facts you enter, marked correct, wrong or cannot be verified.</li>
<li>Google Shopping position: where your product and competing products appear, with price and seller.</li>
<li>Which sources the AI used for its product recommendations.</li>
</ul>
<h2>How to read it</h2>
<p>A brand can be visible while its products are not, and the reverse. A wrong price or spec in AI answers is usually repeated from an outdated source; the cited sources show where to fix it. The accuracy check is an AI step and can be wrong, so confirm before acting. Definitions and limits are on the <a href="/methodology/">methodology</a> page.</p>
`,
    faq: [
      ["What is AI product visibility?", "How often a specific product is named and recommended when buyers ask AI assistants what to buy, and whether the AI's facts about it are correct."],
      ["How does AI SaaSavran check product accuracy?", "It asks each engine about the product and compares up to 8 factual claims with the facts the brand owner entered. The comparison is an AI step and can be wrong, so each result says to check it."],
      ["Does AI SaaSavran track Google Shopping?", "Yes. It records where your product and competing products appear in Google Shopping results, with price and seller."],
    ],
  },
  {
    key: "product", lang: "tr", path: "/tr/urun-gorunurlugu/", alt: "/product-visibility/",
    title: "Yapay zekâ alışveriş cevaplarında ürün görünürlüğü",
    short: "Ürün görünürlüğü",
    description: "Alıcılar ChatGPT, Gemini, Claude veya Perplexity'ye ne alacaklarını sorduğunda ürününüz çıkıyor mu, fiyat ve özellikler doğru mu? AI SaaSavran neyi ölçer?",
    body: `
<p class="lede">Ürün görünürlüğü, marka görünürlüğünden farklı bir soruya cevap verir: <b>alıcılar bir yapay zekâ asistanına ne almaları gerektiğini sorduğunda, sizin ürününüz hangi rakip ürünlere karşı çıkıyor ve yapay zekânın onun hakkında söyledikleri doğru mu?</b></p>
<h2>Kimler için?</h2>
<p>Telefon, kulaklık, beyaz eşya, kozmetik ya da insanların almadan önce karşılaştırdığı her türlü ürünü satan ürün markaları, üreticiler ve online mağazalar.</p>
<h2>Neler ölçülür?</h2>
<ul>
<li>Satın alma sorularında ürünün motor bazında ne sıklıkla anıldığı ve önerildiği, hangi rakip modellerin çıktığı.</li>
<li>Ürün doğruluğu: cevap başına en fazla 8 iddia (fiyat, özellik, kullanım) girdiğiniz bilgilerle karşılaştırılır; doğru, yanlış veya doğrulanamadı olarak işaretlenir.</li>
<li>Google Shopping sırası: ürününüzün ve rakip ürünlerin hangi sırada, hangi fiyat ve satıcıyla çıktığı.</li>
<li>Yapay zekânın ürün önerilerinde kullandığı kaynaklar.</li>
</ul>
<h2>Nasıl okunur?</h2>
<p>Bir marka görünür olup ürünleri görünmez olabilir; tersi de olabilir. Yapay zekâ cevaplarındaki yanlış fiyat veya özellik genellikle eski bir kaynaktan tekrarlanır; kaynak gösterilen siteler nerede düzeltme gerektiğini gösterir. Doğruluk kontrolü bir yapay zekâ adımıdır ve yanılabilir; harekete geçmeden önce doğrulayın. Tanımlar ve sınırlar <a href="/tr/metodoloji/">metodoloji</a> sayfasında.</p>
`,
    faq: [
      ["Yapay zekâda ürün görünürlüğü nedir?", "Alıcılar yapay zekâ asistanlarına ne alacaklarını sorduğunda belirli bir ürünün ne sıklıkla anıldığı ve önerildiği, yapay zekânın o ürün hakkındaki bilgilerinin doğru olup olmadığı."],
      ["AI SaaSavran ürün doğruluğunu nasıl kontrol eder?", "Her motora ürünü sorar ve en fazla 8 somut iddiayı marka sahibinin girdiği bilgilerle karşılaştırır. Karşılaştırma bir yapay zekâ adımıdır ve yanılabilir; bu yüzden her sonuçta kontrol edin notu vardır."],
      ["AI SaaSavran Google Shopping'i takip ediyor mu?", "Evet. Ürününüzün ve rakip ürünlerin Google Shopping sonuçlarında hangi sırada, hangi fiyat ve satıcıyla çıktığını kaydeder."],
    ],
  },
];
