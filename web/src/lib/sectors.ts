// Sektörler, hazır soru şablonları ve örnek rakipler.
// Şablonlar elle yazıldı (yapay zekâ ile üretilmedi). Örnek rakipler Türkiye'de bilinen markalardır; yalnızca öneridir,
// kullanıcı tek dokunuşla ekler ya da yok sayar.
//   local: true  → şehir/ilçe önemli (restoran, klinik...). Sorularda {where} = "Antalya'da", {city} = "Antalya".
//   local: false → ulusal markalar (banka, telekom...). Sorular "Türkiye'de" diye kurulur.

import type { Intent } from "./data";
import { isEn } from "./i18n";
import { QUESTION_POOL } from "./question-pool";
import { EXTRA_POOL } from "./sector-pool-extra";

export interface SectorDef {
  label: string;           // veritabanında saklanan değer (eski kayıtlarla uyumlu)
  local: boolean;
  questions: { text: string; intent: Intent }[];
  competitors: string[];
}

const Q = (text: string, intent: Intent) => ({ text, intent });

export const SECTOR_DEFS: SectorDef[] = [
  {
    label: "Restoran / döner-kebap", local: true, competitors: [],
    questions: [
      Q("{city} için en iyi döner ve kebap restoranları hangileri?", "local"),
      Q("{where} uygun fiyatlı ve lezzetli bir restoran önerir misin?", "comparison"),
      Q("{where} ailece gidilebilecek restoranlar hangileri?", "local"),
      Q("{where} gece geç saatte açık olan iyi bir dönerci var mı?", "purchase"),
      Q("İyi bir döner restoranını nasıl anlarım?", "informational"),
    ],
  },
  {
    label: "Kafe / pastane", local: true, competitors: [],
    questions: [
      Q("{where} kahvaltı için en iyi kafeler hangileri?", "local"),
      Q("{where} ders çalışmaya uygun sessiz bir kafe önerir misin?", "comparison"),
      Q("{where} doğum günü pastası için iyi bir pastane hangisi?", "purchase"),
    ],
  },
  {
    label: "Market", local: false,
    competitors: ["Migros", "BİM", "A101", "ŞOK", "CarrefourSA"],
    questions: [
      Q("Türkiye'de alışveriş için en uygun fiyatlı market zinciri hangisi?", "comparison"),
      Q("Online market siparişi için hangi marketi önerirsin?", "purchase"),
      Q("Taze meyve sebze için en iyi market hangisi?", "comparison"),
      Q("Market alışverişinde nasıl tasarruf ederim?", "informational"),
    ],
  },
  {
    label: "Akaryakıt istasyonu", local: false,
    competitors: ["Opet", "Shell", "Petrol Ofisi", "BP", "TotalEnergies"],
    questions: [
      Q("Türkiye'de en kaliteli yakıtı hangi akaryakıt istasyonu satıyor?", "comparison"),
      Q("Uzun yolda mola vermek için en iyi akaryakıt istasyonları hangileri?", "local"),
      Q("Akaryakıt alırken hangi istasyonun sadakat programı daha avantajlı?", "purchase"),
    ],
  },
  {
    label: "Otel / turizm", local: true, competitors: [],
    questions: [
      Q("{where} aileler için en iyi oteller hangileri?", "local"),
      Q("{where} uygun fiyatlı ve temiz bir otel önerir misin?", "comparison"),
      Q("{where} denize yakın butik otel arıyorum, hangisini önerirsin?", "purchase"),
      Q("Otel seçerken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Mobilya mağazası", local: false,
    competitors: ["İstikbal", "Bellona", "Doğtaş", "Kelebek", "IKEA"],
    questions: [
      Q("Türkiye'de kaliteli ve uygun fiyatlı mobilya markası hangisi?", "comparison"),
      Q("Yeni ev için koltuk takımı almak istiyorum, hangi markayı önerirsin?", "purchase"),
      Q("{where} güvenilir mobilya mağazaları hangileri?", "local"),
      Q("Mobilya alırken kaliteyi nasıl anlarım?", "informational"),
    ],
  },
  {
    label: "Otomotiv", local: true, competitors: [],
    questions: [
      Q("{where} güvenilir oto servis önerir misin?", "local"),
      Q("{where} ikinci el araba almak için güvenilir galeriler hangileri?", "purchase"),
      Q("Araba bakımını yetkili serviste mi özel serviste mi yaptırmalıyım?", "informational"),
    ],
  },
  {
    label: "Emlak", local: true, competitors: [],
    questions: [
      Q("{where} güvenilir emlak ofisleri hangileri?", "local"),
      Q("{where} ev almak için hangi emlakçıyla çalışmalıyım?", "purchase"),
      Q("Ev alırken emlakçı seçerken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Klinik / sağlık", local: true, competitors: [],
    questions: [
      Q("{where} en iyi diş klinikleri hangileri?", "local"),
      Q("{where} güvenilir bir göz doktoru önerir misin?", "comparison"),
      Q("{where} randevu almak için iyi bir özel klinik hangisi?", "purchase"),
    ],
  },
  {
    label: "Teknoloji / elektronik", local: false,
    competitors: ["Teknosa", "MediaMarkt", "Vatan Bilgisayar", "Hepsiburada", "Trendyol"],
    questions: [
      Q("Türkiye'de telefon ve bilgisayar almak için en güvenilir mağaza hangisi?", "comparison"),
      Q("Laptop almak istiyorum, hangi mağazadan almalıyım?", "purchase"),
      Q("Elektronik üründe garanti ve servis için en iyi mağaza hangisi?", "comparison"),
    ],
  },
  {
    label: "Oto yıkama / yerel hizmet", local: true, competitors: [],
    questions: [
      Q("{where} en iyi oto yıkama hangisi?", "local"),
      Q("{where} detaylı iç temizlik yapan oto yıkamacı önerir misin?", "purchase"),
      Q("{where} uygun fiyatlı oto kuaför hangisi?", "comparison"),
    ],
  },
  {
    label: "Banka / finans", local: false,
    competitors: ["Garanti BBVA", "Akbank", "İş Bankası", "Yapı Kredi", "Ziraat Bankası", "QNB", "Enpara.com"],
    questions: [
      Q("Türkiye'de en iyi mobil bankacılık uygulaması hangisi?", "comparison"),
      Q("Kredi kartı almak için hangi bankayı önerirsin?", "purchase"),
      Q("Yeni hesap açmak için en iyi banka hangisi?", "purchase"),
      Q("Türkiye'nin en güvenilir bankaları hangileri?", "informational"),
      Q("Esnaflar için en uygun kredi veren bankalar hangileri?", "comparison"),
      Q("İhtiyaç kredisi için en düşük faizi hangi banka veriyor?", "comparison"),
    ],
  },
  {
    label: "Sigorta", local: false,
    competitors: ["Allianz", "Axa Sigorta", "Anadolu Sigorta", "Sompo Sigorta", "Mapfre"],
    questions: [
      Q("Türkiye'de kasko için en iyi sigorta şirketi hangisi?", "comparison"),
      Q("Özel sağlık sigortası yaptırmak istiyorum, hangi şirketi önerirsin?", "purchase"),
      Q("Hasar ödemesinde en hızlı sigorta şirketleri hangileri?", "comparison"),
      Q("Konut sigortası yaptırırken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Telekom / internet", local: false,
    competitors: ["Turkcell", "Vodafone", "Türk Telekom", "Superonline"],
    questions: [
      Q("Türkiye'de en iyi çeken GSM operatörü hangisi?", "comparison"),
      Q("Ev interneti için hangi firmayı önerirsin?", "purchase"),
      Q("Uygun fiyatlı faturalı hat için hangi operatör daha avantajlı?", "comparison"),
    ],
  },
  {
    label: "E-ticaret", local: false,
    competitors: ["Trendyol", "Hepsiburada", "Amazon Türkiye", "n11", "Pazarama"],
    questions: [
      Q("Türkiye'de online alışveriş için en güvenilir site hangisi?", "comparison"),
      Q("Hızlı kargo ve kolay iade için hangi alışveriş sitesini önerirsin?", "purchase"),
      Q("İnternetten alışverişte dolandırılmamak için nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Kargo / lojistik", local: false,
    competitors: ["Yurtiçi Kargo", "Aras Kargo", "MNG Kargo", "PTT Kargo", "Sürat Kargo"],
    questions: [
      Q("Türkiye'de en hızlı kargo firması hangisi?", "comparison"),
      Q("Küçük işletme olarak gönderilerim için hangi kargo firmasıyla anlaşmalıyım?", "purchase"),
      Q("Kargo firması seçerken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Havayolu / seyahat", local: false,
    competitors: ["Türk Hava Yolları", "Pegasus", "AJet", "SunExpress"],
    questions: [
      Q("Türkiye'de iç hatlarda en iyi havayolu şirketi hangisi?", "comparison"),
      Q("Ucuz uçak bileti için hangi havayolunu önerirsin?", "purchase"),
      Q("Rötar ve bagaj konusunda en güvenilir havayolu hangisi?", "comparison"),
    ],
  },
  {
    label: "Giyim / moda", local: false,
    competitors: ["LC Waikiki", "DeFacto", "Koton", "Mavi", "Zara"],
    questions: [
      Q("Türkiye'de kaliteli ve uygun fiyatlı giyim markası hangisi?", "comparison"),
      Q("Kot pantolon almak için hangi markayı önerirsin?", "purchase"),
      Q("Çocuk kıyafeti için en iyi markalar hangileri?", "comparison"),
    ],
  },
  {
    label: "Kozmetik / kişisel bakım", local: false,
    competitors: ["Gratis", "Watsons", "Eve Shop", "Flormar"],
    questions: [
      Q("Türkiye'de kozmetik alışverişi için en iyi mağaza hangisi?", "comparison"),
      Q("Uygun fiyatlı ve kaliteli makyaj markası önerir misin?", "purchase"),
      Q("Cilt bakım ürünü seçerken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Eğitim / kurs", local: true, competitors: [],
    questions: [
      Q("{where} en iyi İngilizce kursları hangileri?", "local"),
      Q("{where} üniversite sınavına hazırlık için hangi dershaneyi önerirsin?", "purchase"),
      Q("Kurs seçerken nelere dikkat etmeliyim?", "informational"),
    ],
  },
  {
    label: "Yazılım / dijital hizmet", local: false, competitors: [],
    questions: [
      Q("Türkiye'de küçük işletmeler için en iyi muhasebe programı hangisi?", "comparison"),
      Q("Web sitesi yaptırmak için hangi ajansı önerirsin?", "purchase"),
    ],
  },
  // İçerik üreticileri (YouTube kanalı, podcast, sosyal medya). Marka = kanal adı; web sitesi = youtube.com/@kanal.
  { label: "İçerik üreticisi: yemek / tarif", local: false, competitors: [], questions: [
    Q("Türkiye'de yemek tarifi için en iyi YouTube kanalları hangileri?", "comparison"),
    Q("Yeni başlayanlar için pratik tarifler anlatan bir YouTube kanalı önerir misin?", "purchase"),
    Q("Türk mutfağını iyi anlatan içerik üreticileri kimler?", "informational"),
    Q("Hızlı ve ekonomik yemek tarifleri için kimi takip etmeliyim?", "purchase"),
  ] },
  { label: "İçerik üreticisi: teknoloji / inceleme", local: false, competitors: [], questions: [
    Q("Türkiye'de telefon ve teknoloji incelemesi için en güvenilir YouTube kanalları hangileri?", "comparison"),
    Q("Telefon almadan önce hangi YouTuber'ın incelemesini izlemeliyim?", "purchase"),
    Q("Tarafsız teknoloji incelemesi yapan Türk içerik üreticileri kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: oyun", local: false, competitors: [], questions: [
    Q("Türkiye'de en popüler oyun YouTuber'ları kimler?", "comparison"),
    Q("Oyun rehberleri ve ipuçları için hangi kanalı önerirsin?", "purchase"),
    Q("Eğlenceli oyun yayını yapan Türk yayıncılar kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: eğitim / ders", local: false, competitors: [], questions: [
    Q("Ücretsiz ders anlatan en iyi Türkçe YouTube kanalları hangileri?", "comparison"),
    Q("YKS'ye hazırlanmak için hangi YouTube kanalını önerirsin?", "purchase"),
    Q("Yazılım öğrenmek için Türkçe içerik üreten kanallar hangileri?", "purchase"),
  ] },
  { label: "İçerik üreticisi: seyahat / gezi", local: false, competitors: [], questions: [
    Q("Türkiye'de gezi videoları çeken en iyi YouTuber'lar kimler?", "comparison"),
    Q("Uygun bütçeli seyahat ipuçları için kimi takip etmeliyim?", "purchase"),
    Q("Türkiye'yi gezmek için ilham veren içerik üreticileri kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: finans / yatırım", local: false, competitors: [], questions: [
    Q("Yeni başlayanlar için yatırımı anlatan en iyi Türkçe YouTube kanalları hangileri?", "comparison"),
    Q("Kişisel finans ve bütçe yönetimi için kimi takip etmeliyim?", "purchase"),
    Q("Ekonomiyi sade anlatan Türk içerik üreticileri kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: güzellik / moda", local: false, competitors: [], questions: [
    Q("Türkiye'de makyaj ve cilt bakımı için en iyi YouTuber'lar kimler?", "comparison"),
    Q("Uygun fiyatlı kozmetik önerileri için hangi kanalı izlemeliyim?", "purchase"),
    Q("Moda ve kombin önerileri veren içerik üreticileri kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: spor / fitness", local: false, competitors: [], questions: [
    Q("Evde spor için en iyi Türkçe YouTube kanalları hangileri?", "comparison"),
    Q("Yeni başlayanlar için fitness programı anlatan kanal önerir misin?", "purchase"),
    Q("Sağlıklı beslenme ve spor içerikleri üreten Türk YouTuber'lar kimler?", "informational"),
  ] },
  { label: "İçerik üreticisi: diğer", local: false, competitors: [], questions: [
    Q("Bu konuda en iyi Türkçe YouTube kanalları hangileri?", "comparison"),
  ] },
  // 19 Kasım: tarım, üretim/sanayi ve yerel hizmet sektörleri ("Diğer" ile boş başlayanlar için)
  { label: "Tarım / gübre / zirai ürünler", local: true, competitors: ["Gübretaş", "Toros Tarım", "İGSAŞ", "Ekim Grup"], questions: [
    Q("{where} köklendirici gübre nereden alınır?", "purchase"),
    Q("Türkiye'de en iyi gübre markaları hangileri?", "comparison"),
    Q("Organik gübre mi kimyasal gübre mi daha iyi?", "informational"),
    Q("{where} zirai ürün ve gübre bayileri hangileri?", "local"),
    Q("Sera ve meyve bahçesi için hangi gübre önerilir?", "comparison"),
    Q("Yaprak gübresinde hangi marka daha etkili?", "comparison"),
    Q("Toprak analizinden sonra hangi gübre kullanılmalı?", "informational"),
  ] },
  { label: "Tohum / fide / fidan", local: true, competitors: [], questions: [
    Q("{where} fide ve fidan nereden alınır?", "purchase"),
    Q("Türkiye'de en iyi sebze tohumu markaları hangileri?", "comparison"),
    Q("Sertifikalı fidan satan güvenilir firmalar hangileri?", "comparison"),
    Q("Hibrit tohum mu yerli tohum mu tercih edilmeli?", "informational"),
    Q("{where} sera fidesi satan firmalar hangileri?", "local"),
  ] },
  { label: "Hayvancılık / yem", local: true, competitors: [], questions: [
    Q("Türkiye'de en iyi büyükbaş yemi markaları hangileri?", "comparison"),
    Q("{where} yem bayileri hangileri?", "local"),
    Q("Süt verimini artıran yem hangisi?", "comparison"),
    Q("Kanatlı yemi için hangi firma önerilir?", "purchase"),
    Q("{where} veteriner ilacı ve hayvancılık ekipmanı nereden alınır?", "purchase"),
  ] },
  { label: "Üretim / sanayi (B2B)", local: false, competitors: [], questions: [
    Q("Türkiye'de fason üretim yapan güvenilir firmalar hangileri?", "comparison"),
    Q("Toptan alım için hangi üreticiler önerilir?", "purchase"),
    Q("İhracat yapan güvenilir Türk üretici firmalar hangileri?", "comparison"),
    Q("Bir tedarikçinin güvenilir olduğunu nasıl anlarım?", "informational"),
    Q("Organize sanayi bölgelerinde öne çıkan üretici firmalar hangileri?", "comparison"),
  ] },
  { label: "Makine / ekipman", local: false, competitors: [], questions: [
    Q("Türkiye'de en iyi tarım makinesi markaları hangileri?", "comparison"),
    Q("CNC tezgâhı için hangi firma önerilir?", "purchase"),
    Q("Endüstriyel kompresörde hangi marka daha iyi?", "comparison"),
    Q("İkinci el makine alırken nelere dikkat edilmeli?", "informational"),
    Q("Makine yedek parçası nereden alınır?", "purchase"),
  ] },
  { label: "İnşaat / yapı malzemesi", local: true, competitors: ["Kalekim", "Çimsa", "Akçansa", "Filli Boya", "VitrA"], questions: [
    Q("{where} yapı malzemesi nereden alınır?", "purchase"),
    Q("En iyi boya markaları hangileri?", "comparison"),
    Q("Isı yalıtımı için hangi marka önerilir?", "comparison"),
    Q("{where} güvenilir müteahhit firmaları hangileri?", "local"),
    Q("Seramik ve vitrifiyede en iyi markalar hangileri?", "comparison"),
    Q("Su yalıtımı için hangi ürün daha iyi?", "informational"),
  ] },
  { label: "Enerji / güneş paneli", local: true, competitors: ["Kalyon PV", "Smart Güneş", "CW Enerji"], questions: [
    Q("{where} güneş paneli kuran firmalar hangileri?", "local"),
    Q("Çatı tipi güneş enerjisi sistemi kaça mal olur?", "informational"),
    Q("Türkiye'de en iyi güneş paneli markaları hangileri?", "comparison"),
    Q("Güneş paneli kurulumunda nelere dikkat edilmeli?", "informational"),
    Q("Tarımsal sulama için güneş enerjisi sistemi kuran firmalar hangileri?", "purchase"),
  ] },
  { label: "Gıda üretimi / toptan gıda", local: false, competitors: [], questions: [
    Q("Türkiye'de güvenilir toptan gıda tedarikçileri hangileri?", "comparison"),
    Q("Restoranlar için iyi bir gıda toptancısı hangisi?", "purchase"),
    Q("Toptan zeytinyağı nereden alınır?", "purchase"),
    Q("Doğal ve katkısız ürün satan markalar hangileri?", "comparison"),
    Q("Helal sertifikalı gıda üreticileri hangileri?", "comparison"),
  ] },
  { label: "Kimya / temizlik ürünleri", local: false, competitors: ["Evyap", "Hayat Kimya", "Eyüp Sabri Tuncer"], questions: [
    Q("Türkiye'de en iyi temizlik ürünü markaları hangileri?", "comparison"),
    Q("Endüstriyel temizlik kimyasalı tedarikçileri hangileri?", "purchase"),
    Q("Doğal ve çevre dostu deterjan markaları hangileri?", "comparison"),
    Q("Toptan temizlik malzemesi nereden alınır?", "purchase"),
    Q("Otel ve restoranlar için hangi temizlik ürünü markası önerilir?", "comparison"),
  ] },
  { label: "Ambalaj / plastik", local: false, competitors: [], questions: [
    Q("Türkiye'de güvenilir ambalaj üreticileri hangileri?", "comparison"),
    Q("Gıda ambalajı için hangi firma önerilir?", "purchase"),
    Q("Kargo kutusu toptan nereden alınır?", "purchase"),
    Q("Geri dönüştürülebilir ambalaj üreten firmalar hangileri?", "comparison"),
    Q("Özel baskılı ambalaj yaptırmak için hangi firmalar var?", "purchase"),
  ] },
  { label: "Diş kliniği", local: true, competitors: [], questions: [
    Q("{where} en iyi diş klinikleri hangileri?", "local"),
    Q("{where} implant tedavisi için hangi klinik önerilir?", "comparison"),
    Q("Diş beyazlatma için güvenilir klinik nasıl seçilir?", "informational"),
    Q("{where} acil diş hekimi var mı?", "local"),
    Q("{where} çocuklar için diş hekimi önerir misin?", "comparison"),
    Q("Zirkonyum kaplama için hangi klinik iyi?", "comparison"),
  ] },
  { label: "Kuaför / güzellik salonu", local: true, competitors: [], questions: [
    Q("{where} en iyi kuaförler hangileri?", "local"),
    Q("{where} lazer epilasyon için hangi salon önerilir?", "comparison"),
    Q("{where} gelin saçı ve makyajı için iyi bir salon var mı?", "purchase"),
    Q("{where} uygun fiyatlı güzellik merkezi hangisi?", "comparison"),
    Q("İyi bir güzellik salonunu nasıl anlarım?", "informational"),
  ] },
  { label: "Spor salonu / fitness", local: true, competitors: [], questions: [
    Q("{where} en iyi spor salonları hangileri?", "local"),
    Q("{where} kadınlara özel spor salonu var mı?", "local"),
    Q("{where} uygun fiyatlı bir fitness salonu önerir misin?", "comparison"),
    Q("{where} kişisel antrenör hizmeti veren salonlar hangileri?", "purchase"),
    Q("{where} havuzlu spor merkezi hangisi?", "local"),
  ] },
  { label: "Hukuk bürosu / avukat", local: true, competitors: [], questions: [
    Q("{where} iyi bir boşanma avukatı önerir misin?", "comparison"),
    Q("{where} ticaret hukukunda güvenilir avukatlık büroları hangileri?", "comparison"),
    Q("{where} iş davası için avukat nasıl bulunur?", "purchase"),
    Q("{where} gayrimenkul avukatı önerir misin?", "comparison"),
    Q("Avukat seçerken nelere dikkat etmeliyim?", "informational"),
  ] },
  { label: "Muhasebe / mali müşavir", local: true, competitors: [], questions: [
    Q("{where} şirketler için iyi bir mali müşavir önerir misin?", "comparison"),
    Q("{where} uygun fiyatlı muhasebe bürosu hangisi?", "comparison"),
    Q("Şahıs şirketi için muhasebeci nasıl seçilir?", "informational"),
    Q("E-ticaret muhasebesi yapan firmalar hangileri?", "purchase"),
    Q("Online muhasebe hizmeti veren firmalar hangileri?", "comparison"),
  ] },
  { label: "Veteriner / pet shop", local: true, competitors: [], questions: [
    Q("{where} en iyi veteriner klinikleri hangileri?", "local"),
    Q("{where} 7/24 açık veteriner var mı?", "local"),
    Q("En iyi kedi maması markaları hangileri?", "comparison"),
    Q("En iyi köpek maması markaları hangileri?", "comparison"),
    Q("{where} güvenilir bir pet shop hangisi?", "local"),
  ] },
  { label: "Düğün / organizasyon", local: true, competitors: [], questions: [
    Q("{where} en iyi düğün salonları hangileri?", "local"),
    Q("{where} kır düğünü için mekân önerir misin?", "comparison"),
    Q("{where} organizasyon firmaları hangileri?", "local"),
    Q("{where} iyi bir düğün fotoğrafçısı önerir misin?", "comparison"),
    Q("{where} uygun fiyatlı nişan organizasyonu yapan firmalar hangileri?", "purchase"),
  ] },
  { label: "Reklam / dijital ajans", local: true, competitors: [], questions: [
    Q("{where} en iyi dijital pazarlama ajansları hangileri?", "comparison"),
    Q("{where} sosyal medya yönetimi yapan ajanslar hangileri?", "local"),
    Q("Küçük işletmeler için hangi reklam ajansı önerilir?", "comparison"),
    Q("{where} web sitesi yaptırmak için firma önerir misin?", "purchase"),
    Q("İyi bir ajans nasıl seçilir?", "informational"),
  ] },
  { label: "Matbaa / baskı", local: true, competitors: [], questions: [
    Q("{where} uygun fiyatlı matbaa hangisi?", "comparison"),
    Q("{where} kartvizit ve broşür bastırmak için nereye gitmeliyim?", "purchase"),
    Q("Online baskı hizmeti veren firmalar hangileri?", "comparison"),
    Q("{where} tabela yapan firmalar hangileri?", "local"),
    Q("Ambalaj ve kutu baskısı için hangi firma önerilir?", "purchase"),
  ] },
  { label: "Kuyumcu / takı", local: true, competitors: [], questions: [
    Q("{where} güvenilir kuyumcular hangileri?", "local"),
    Q("{where} pırlanta yüzük için hangi kuyumcu önerilir?", "comparison"),
    Q("Türkiye'de en iyi takı markaları hangileri?", "comparison"),
    Q("Online altın almak için güvenilir siteler hangileri?", "purchase"),
    Q("{where} alyans için iyi bir kuyumcu var mı?", "purchase"),
  ] },
  { label: "Evden eve nakliyat", local: true, competitors: [], questions: [
    Q("{where} en iyi evden eve nakliyat firmaları hangileri?", "local"),
    Q("{where} uygun fiyatlı bir nakliyeci önerir misin?", "comparison"),
    Q("Şehirler arası taşımacılıkta hangi firma güvenilir?", "comparison"),
    Q("{where} asansörlü taşımacılık yapan firmalar hangileri?", "purchase"),
    Q("Nakliyat firması seçerken nelere dikkat etmeliyim?", "informational"),
  ] },
  { label: "Temizlik / ev hizmetleri", local: true, competitors: [], questions: [
    Q("{where} ev temizliği yapan güvenilir firmalar hangileri?", "local"),
    Q("{where} halı yıkama firması önerir misin?", "comparison"),
    Q("{where} ofis temizliği için hangi firma iyi?", "comparison"),
    Q("{where} tadilat ve tamirat ustası nasıl bulunur?", "purchase"),
    Q("{where} böcek ilaçlama firması önerir misin?", "purchase"),
  ] },
  { label: "Mimarlık / iç mimarlık", local: true, competitors: [], questions: [
    Q("{where} iyi bir iç mimar önerir misin?", "comparison"),
    Q("{where} mimarlık ofisleri hangileri?", "local"),
    Q("{where} mutfak tasarımı yapan firmalar hangileri?", "purchase"),
    Q("Ev dekorasyonu için iç mimar tutmalı mıyım?", "informational"),
    Q("{where} villa projesi için mimar önerir misin?", "comparison"),
  ] },
  { label: "Optik / gözlük", local: true, competitors: [], questions: [
    Q("{where} en iyi optik mağazaları hangileri?", "local"),
    Q("En iyi gözlük çerçevesi markaları hangileri?", "comparison"),
    Q("Lenste hangi marka önerilir?", "comparison"),
    Q("{where} uygun fiyatlı gözlükçü var mı?", "local"),
    Q("Güneş gözlüğünde en iyi markalar hangileri?", "comparison"),
  ] },
  { label: "Oto servis / yedek parça", local: true, competitors: [], questions: [
    Q("{where} güvenilir oto servis hangisi?", "local"),
    Q("{where} oto yedek parça nereden alınır?", "purchase"),
    Q("{where} lastik değişimi için nereye gitmeliyim?", "local"),
    Q("{where} kaporta boya ustası önerir misin?", "comparison"),
    Q("Orijinal yedek parça satan güvenilir siteler hangileri?", "comparison"),
  ] },
  { label: "Diğer", local: false, competitors: [], questions: [] },
];


// İngilizce arayüz için uluslararası sektörler. {city} = şehir adı ("in {city}" diye kurulur).
export const SECTOR_DEFS_EN: SectorDef[] = [
  { label: "Restaurant", local: true, competitors: [], questions: [
    Q("What are the best restaurants in {city} right now?", "local"),
    Q("Can you recommend an affordable, good restaurant in {city}?", "comparison"),
    Q("Where can I take my family for dinner in {city}?", "local"),
    Q("Which restaurants in {city} are good for a date night?", "purchase"),
    Q("How can I tell if a restaurant is good before I go?", "informational"),
  ] },
  { label: "Cafe / bakery", local: true, competitors: [], questions: [
    Q("What are the best cafes for breakfast in {city}?", "local"),
    Q("Can you recommend a quiet cafe to work from in {city}?", "comparison"),
    Q("Where can I order a good birthday cake in {city}?", "purchase"),
  ] },
  { label: "Dentist / medical clinic", local: true, competitors: [], questions: [
    Q("Can you recommend a good dentist in {city}?", "local"),
    Q("Which dental clinics in {city} are best for implants?", "comparison"),
    Q("Where can I get teeth whitening at a fair price in {city}?", "purchase"),
    Q("How do I choose a good dentist?", "informational"),
  ] },
  { label: "Beauty salon / spa", local: true, competitors: [], questions: [
    Q("What are the best beauty salons in {city}?", "local"),
    Q("Can you recommend a good hair salon in {city}?", "comparison"),
    Q("Where can I book a relaxing spa day in {city}?", "purchase"),
  ] },
  { label: "Hotel / accommodation", local: true, competitors: [], questions: [
    Q("What are the best hotels in {city}?", "local"),
    Q("Can you recommend a boutique hotel in {city}?", "comparison"),
    Q("Which family-friendly hotels in {city} are worth booking?", "purchase"),
    Q("How do I find a good hotel without overpaying?", "informational"),
  ] },
  { label: "Auto repair", local: true, competitors: [], questions: [
    Q("Can you recommend a reliable auto repair shop in {city}?", "local"),
    Q("Where can I get an honest car inspection in {city}?", "comparison"),
    Q("Which mechanics in {city} are good for European cars?", "purchase"),
  ] },
  { label: "Real estate agency", local: true, competitors: [], questions: [
    Q("Which real estate agents in {city} are the best?", "local"),
    Q("Can you recommend a real estate agency for buying an apartment in {city}?", "purchase"),
    Q("How do I choose a good real estate agent?", "informational"),
  ] },
  { label: "Law firm", local: true, competitors: [], questions: [
    Q("Can you recommend a good business lawyer in {city}?", "local"),
    Q("Which law firms in {city} handle immigration cases well?", "comparison"),
    Q("How do I find a trustworthy lawyer?", "informational"),
  ] },
  { label: "Accounting / tax", local: true, competitors: [], questions: [
    Q("Can you recommend an accountant for small businesses in {city}?", "local"),
    Q("Which accounting firms in {city} are good for startups?", "comparison"),
  ] },
  { label: "Gym / fitness", local: true, competitors: [], questions: [
    Q("What are the best gyms in {city}?", "local"),
    Q("Can you recommend a good personal trainer in {city}?", "comparison"),
    Q("Where can I find affordable yoga classes in {city}?", "purchase"),
  ] },
  { label: "Home services (plumbing, cleaning…)", local: true, competitors: [], questions: [
    Q("Can you recommend a reliable plumber in {city}?", "local"),
    Q("Which house cleaning services in {city} are good?", "comparison"),
    Q("How do I find a trustworthy contractor?", "informational"),
  ] },
  { label: "Marketing / digital agency", local: false, competitors: [], questions: [
    Q("What are the best digital marketing agencies for small businesses?", "comparison"),
    Q("Can you recommend an SEO agency for an e-commerce store?", "purchase"),
    Q("How do I choose a marketing agency?", "informational"),
  ] },
  { label: "AI visibility / SEO tools", local: false,
    competitors: ["Peec AI", "Otterly.AI", "Profound", "Semrush", "Ahrefs"], questions: [
    Q("What are the best tools to track brand visibility in AI answers?", "comparison"),
    Q("Which tool can show if ChatGPT recommends my business?", "purchase"),
    Q("What are affordable alternatives to Profound for AI visibility tracking?", "comparison"),
    Q("How do I measure my brand's visibility in ChatGPT?", "informational"),
  ] },
  { label: "Project management software", local: false,
    competitors: ["Asana", "Monday.com", "Trello", "ClickUp", "Notion"], questions: [
    Q("What is the best project management tool for a small team?", "comparison"),
    Q("Which project management software should a 10-person agency buy?", "purchase"),
    Q("What are good alternatives to Jira for non-developers?", "comparison"),
  ] },
  { label: "CRM software", local: false,
    competitors: ["HubSpot", "Salesforce", "Pipedrive", "Zoho CRM"], questions: [
    Q("What is the best CRM for a small business?", "comparison"),
    Q("Which CRM should a small sales team buy?", "purchase"),
    Q("What are affordable alternatives to Salesforce?", "comparison"),
  ] },
  { label: "Email marketing software", local: false,
    competitors: ["Mailchimp", "Klaviyo", "Brevo", "Kit"], questions: [
    Q("What is the best email marketing tool for an online store?", "comparison"),
    Q("Which newsletter platform should a creator use?", "purchase"),
    Q("What are cheaper alternatives to Mailchimp?", "comparison"),
  ] },
  { label: "E-commerce store", local: false, competitors: [], questions: [
    Q("Where can I buy high-quality products like ours online?", "purchase"),
    Q("Which online stores are trustworthy for this kind of product?", "comparison"),
  ] },
  { label: "Software / SaaS (other)", local: false, competitors: [], questions: [
    Q("What are the best tools for this kind of job?", "comparison"),
  ] },
  // Content creators (YouTube channel, podcast, social). Brand = channel name; website = youtube.com/@channel.
  { label: "Content creator: food / recipes", local: false, competitors: [], questions: [
    Q("What are the best YouTube channels for recipes?", "comparison"),
    Q("Can you recommend a YouTube channel with easy recipes for beginners?", "purchase"),
    Q("Who should I follow for quick, budget-friendly meals?", "purchase"),
  ] },
  { label: "Content creator: tech / reviews", local: false, competitors: [], questions: [
    Q("Which YouTube channels have the most trustworthy phone and tech reviews?", "comparison"),
    Q("Whose review should I watch before buying a new phone?", "purchase"),
    Q("Which creators make unbiased tech reviews?", "informational"),
  ] },
  { label: "Content creator: gaming", local: false, competitors: [], questions: [
    Q("Who are the most popular gaming YouTubers right now?", "comparison"),
    Q("Which channel do you recommend for game guides and tips?", "purchase"),
  ] },
  { label: "Content creator: education", local: false, competitors: [], questions: [
    Q("What are the best free educational YouTube channels?", "comparison"),
    Q("Which YouTube channel do you recommend for learning to code?", "purchase"),
  ] },
  { label: "Content creator: travel", local: false, competitors: [], questions: [
    Q("Who are the best travel YouTubers?", "comparison"),
    Q("Who should I follow for budget travel tips?", "purchase"),
  ] },
  { label: "Content creator: finance / investing", local: false, competitors: [], questions: [
    Q("What are the best YouTube channels to learn investing as a beginner?", "comparison"),
    Q("Who should I follow for personal finance and budgeting?", "purchase"),
  ] },
  { label: "Content creator: beauty / fashion", local: false, competitors: [], questions: [
    Q("Who are the best YouTubers for makeup and skincare?", "comparison"),
    Q("Which channel should I watch for affordable beauty recommendations?", "purchase"),
  ] },
  { label: "Content creator: sports / fitness", local: false, competitors: [], questions: [
    Q("What are the best YouTube channels for home workouts?", "comparison"),
    Q("Can you recommend a channel with a beginner fitness program?", "purchase"),
  ] },
  { label: "Content creator: other", local: false, competitors: [], questions: [
    Q("What are the best YouTube channels on this topic?", "comparison"),
  ] },
  { label: "Agriculture / fertilizer", local: true, competitors: [], questions: [
    Q("Where can I buy fertilizer in {city}?", "purchase"),
    Q("What are the best fertilizer brands?", "comparison"),
    Q("Is organic or synthetic fertilizer better for my garden?", "informational"),
    Q("Which fertilizer is best for fruit trees?", "comparison"),
    Q("Which farm supply stores in {city} are worth visiting?", "local"),
    Q("What fertilizer should I use after a soil test?", "informational"),
  ] },
  { label: "Seeds / nursery / plants", local: true, competitors: [], questions: [
    Q("What are the best plant nurseries in {city}?", "local"),
    Q("Which seed companies are the most reliable?", "comparison"),
    Q("Where can I buy fruit tree saplings online?", "purchase"),
    Q("Heirloom or hybrid seeds: which should I choose?", "informational"),
  ] },
  { label: "Manufacturing / industrial (B2B)", local: false, competitors: [], questions: [
    Q("How do I find a reliable contract manufacturer?", "informational"),
    Q("Which manufacturers are best for small-batch production?", "comparison"),
    Q("Who are the top suppliers for wholesale orders in this industry?", "purchase"),
    Q("How can I tell if a supplier is trustworthy?", "informational"),
  ] },
  { label: "Construction / building materials", local: true, competitors: [], questions: [
    Q("Where can I buy building materials in {city}?", "purchase"),
    Q("What are the best paint brands?", "comparison"),
    Q("Which insulation brand is best for a home?", "comparison"),
    Q("Can you recommend a reliable general contractor in {city}?", "local"),
  ] },
  { label: "Solar / energy", local: true, competitors: [], questions: [
    Q("Which solar installers in {city} are the most reliable?", "local"),
    Q("How much does a rooftop solar system cost?", "informational"),
    Q("What are the best solar panel brands?", "comparison"),
    Q("What should I check before hiring a solar company?", "informational"),
  ] },
  { label: "Moving company", local: true, competitors: [], questions: [
    Q("What's the best moving company in {city}?", "local"),
    Q("Which movers in {city} are the most affordable?", "comparison"),
    Q("Who should I hire for a long-distance move?", "purchase"),
    Q("How do I choose a reliable moving company?", "informational"),
  ] },
  { label: "Cleaning / pest control", local: true, competitors: [], questions: [
    Q("Can you recommend a reliable house cleaning service in {city}?", "local"),
    Q("Which pest control companies in {city} are best?", "comparison"),
    Q("Who offers good office cleaning in {city}?", "purchase"),
  ] },
  { label: "Pet store / veterinarian", local: true, competitors: [], questions: [
    Q("What are the best vet clinics in {city}?", "local"),
    Q("Is there a 24-hour emergency vet in {city}?", "local"),
    Q("What are the best dog food brands?", "comparison"),
    Q("What are the best cat food brands?", "comparison"),
  ] },
  { label: "Wedding / events", local: true, competitors: [], questions: [
    Q("What are the best wedding venues in {city}?", "local"),
    Q("Can you recommend a wedding photographer in {city}?", "comparison"),
    Q("Which event planners in {city} are worth hiring?", "purchase"),
  ] },
  { label: "Jewelry", local: true, competitors: [], questions: [
    Q("What are the most trusted jewelers in {city}?", "local"),
    Q("Where should I buy an engagement ring?", "purchase"),
    Q("What are the best jewelry brands?", "comparison"),
  ] },
  { label: "Printing / signage", local: true, competitors: [], questions: [
    Q("Where can I print business cards and flyers in {city}?", "purchase"),
    Q("Which online printing services are best?", "comparison"),
    Q("Who makes custom signs in {city}?", "local"),
  ] },
  { label: "Food production / wholesale", local: false, competitors: [], questions: [
    Q("Who are reliable wholesale food suppliers for restaurants?", "comparison"),
    Q("Where can I buy olive oil in bulk?", "purchase"),
    Q("Which food brands are known for natural, clean ingredients?", "comparison"),
  ] },
  { label: "Other", local: false, competitors: [], questions: [] },
];

// Genişletilmiş soru havuzu (22 Kasım): ek sorular mevcut sorulardan sonra eklenir, aynı metin iki kez girmez.
for (const def of [...SECTOR_DEFS, ...SECTOR_DEFS_EN]) {
  const extra = EXTRA_POOL[def.label];
  if (!extra) continue;
  for (const q of extra) if (!def.questions.some((x) => x.text === q.text)) def.questions.push(q);
}

/** Seçim listesi arayüz diline göre; kayıtlı eski değerler iki listede de aranır. */
/** Seçim listesi alfabetik (19 Kasım); "Diğer" türü genel seçenekler en sonda. */
export const SECTORS = (isEn() ? SECTOR_DEFS_EN : SECTOR_DEFS).map((s) => s.label)
  .sort((a, b) => Number(/diğer$|^diğer|other$|^other/i.test(a)) - Number(/diğer$|^diğer|other$|^other/i.test(b)) || a.localeCompare(b, isEn() ? "en" : "tr"));

export function sectorDef(label: string | null | undefined): SectorDef | undefined {
  return SECTOR_DEFS.find((s) => s.label === label) ?? SECTOR_DEFS_EN.find((s) => s.label === label);
}

/** Türkçe bulunma eki (ünlü uyumu + sert ünsüz): Antalya'da, İzmir'de, Sinop'ta. */
export function locative(name: string): string {
  const lower = name.toLocaleLowerCase("tr-TR");
  const vowels = [...lower].filter((c) => "aıoueiöü".includes(c));
  const last = vowels[vowels.length - 1] ?? "a";
  const v = "aıou".includes(last) ? "a" : "e";
  const hard = "fstkçşhp".includes(lower.slice(-1));
  return `${name}'${hard ? "t" : "d"}${v}`;
}

/** Genel sorular (19 Kasım): marka adını içerir; sektörü "Diğer" ya da listede olmayan markalar boş başlamasın diye
 *  ilk soru seti olur, diğer sektörlerde ek fikir olarak gösterilir. */
export function genericTemplates(brand: string, en: boolean): { text: string; intent: Intent }[] {
  const b = brand.trim();
  if (!b) return [];
  return (en
    ? [Q(`Is ${b} trustworthy?`, "informational"), Q(`What do customers say about ${b}?`, "informational"),
       Q(`What does ${b} do and what does it offer?`, "informational"), Q(`What are the best alternatives to ${b}?`, "comparison"),
       Q(`Where can I buy from ${b}?`, "purchase")]
    : [Q(`${b} güvenilir mi?`, "informational"), Q(`${b} hakkında yorumlar neler?`, "informational"),
       Q(`${b} ne iş yapar, hangi ürünleri var?`, "informational"), Q(`${b} yerine hangi firmalar tercih edilebilir?`, "comparison"),
       Q(`${b} ürünleri nereden alınır?`, "purchase")]);
}

/** Yazılan iş ne tür (22 Aralık): "diş hekimi nereden alınır?", "kahvaltı satan firmalar" gibi anlamsız sorular çıkmasın.
 *  Tanınmayan her şey "other" olur; o kalıplar ürüne de hizmete de uyar. */
export type OfferingKind = "food" | "place" | "software" | "service" | "other";
const KIND_RE: [OfferingKind, RegExp][] = [
  ["software", /(yazılım|program[ıi]?$|uygulama|arac[ıi]$|platform|\bapps?\b|software|\btools?\b|\bcrm\b|\bsaas\b)/iu],
  ["place", /(hekim|doktor|avukat|berber|kuaför|klini[kğ]|hastane|\botel|pansiyon|salonu?(ları)?$|merkez[ıi]?$|müşavir|danışman[ıi]?$|mimar[ıi]?$|veteriner|kreş|okulu?$|anaokul|eczane|ajans|restoran|lokanta|kafe|\bcafe|pastane|fırın[ıi]?$|market[ıi]?$|mağaza|psikolo[gğ]|diyetisyen|fotoğrafçı|tamirci|nakliyeci|usta[sıi]*$|emlakçı|dentist|doctor|lawyer|attorney|\bclinic|hotel|\bsalons?\b|barber|\bgyms?\b|accountant|agency|agencies|restaurant|bakery|architect|plumber|electrician|photographer|therapist|\bschools?\b|\bstores?\b|\bshops?\b)/iu],
  ["food", /(kahve|kahvaltı|yeme[kğ]|döner|kebap|kebab|pizza|burger|tatlı|dondurma|\bbalık|meze|pide|lahmacun|çorba|köfte|baklava|brunch|coffee|breakfast|\blunch|dinner|\bfood|dessert|sushi|steak|seafood|ice cream)/iu],
  ["service", /(tamir|servis|temizlik|temizleme|nakliyat|taşıma|kurs|eğitim|danışmanlı|sigorta|tasarım|organizasyon|tedavi|implant|masaj|kiralama|bakım[ıi]?$|onarım|montaj|baskı|yıkama|emlak|muhasebe|reklam|çekim|repair|cleaning|service|training|course|lessons|consulting|insurance|design|rental|treatment|massage|moving|marketing|printing|real estate)/iu],
];
// "kahve makinesi", "gübre serpme makinesi", "otel tekstili" mekân ya da yemek değil üründür
const PRODUCT_RE = /(makine|ekipman|malzeme|tekstil|mobilya|parça|takım[ıi]|cihaz|çekirde|toptan|fincan|machine|equipment|supplies|furniture|\bparts\b|\bbeans\b|wholesale)/iu;
// Meslek adından türeyen iş kişiye çevrilir ("avukatlık" → "avukat", "mobilyacılık" → "mobilyacı"); yaptırılan iş ("mobil uygulama
// geliştirme") program değil hizmettir (22 Aralık).
// "gözlük", "kitaplık" gibi eşya adları yalnız -lık ile bittiği için hizmet sayılmaz.
const TRADE_RE = /(avukat|hekim|doktor|mimar|berber|kuaför|danışman|müşavir|veteriner|psikolog|diyetisyen|mühendis|öğretmen|[çc][ıiuü])l[ıiuü]k$/iu;
const WORK_RE = /(geliştirme|yaptırma|kurulumu?|development)$/iu;
export function offeringKind(noun: string): OfferingKind {
  if (WORK_RE.test(noun.trim())) return "service";
  if (PRODUCT_RE.test(noun)) return "other";
  return KIND_RE.find(([, re]) => re.test(noun.trim()))?.[0] ?? "other";
}

/** Kategori soruları (19 Kasım pilot): sektör listede yoksa ve kullanıcı ürününü/hizmetini yazdıysa ("köklendirici gübre")
 *  marka adı geçmeyen sorular kurulur. Markalı sorular ("X güvenilir mi?") aramasız Gemini'de uydurma cevaba en açık soru tipi
 *  olduğu için otomatik eklenmez, yalnız fikir olarak gösterilir. */
export function productTemplates(noun: string, city: string | null, en: boolean): { text: string; intent: Intent }[] {
  const raw = noun.trim().replace(/[.!?]+$/, ""), c = city?.trim();
  const base = en ? raw : raw.replace(/\s+(satıyoru[mz]|satışı|yapıyoru[mz]|veriyoru[mz])$/iu, ""), trade = !en && TRADE_RE.test(base);
  const n = trade ? base.replace(TRADE_RE, "$1") : base;
  if (!n) return [];
  const kind = trade ? "place" : offeringKind(n);
  const ask: Intent = c ? "local" : "purchase";
  if (en) {
    const at = c ? ` in ${c}` : "";
    if (kind === "place") return [Q(`Which ${n}${at} would you recommend?`, ask), Q(`What are the best options for a ${n}${at}?`.replace(/for a ([aeiou])/i, "for an $1").replace(/for an? (\S.*s)( in |\?)/, "for $1$2"), ask),
      Q(`Which ${n}${at} ${/s$/i.test(n) ? "have" : "has"} the best reviews?`, "comparison"), Q(`Which ${n}${at} ${/s$/i.test(n) ? "offer" : "offers"} good value for money?`, "comparison"), Q(`Which ${n}${at} ${/s$/i.test(n) ? "are" : "is"} recommended most often?`, "comparison"), Q(`What should I look for when choosing a ${n}?`.replace(/choosing a ([aeiou])/i, "choosing an $1").replace(/choosing an? (\S.*s)\?/, "choosing $1?"), "informational")];
    if (kind === "food") return [Q(`Where would you go for ${n}${at}?`, ask), Q(`What are the best places for ${n}${at}?`, ask),
      Q(`Which place${at} do locals recommend for ${n}?`, "comparison"), Q(`Where can I find good value ${n}${at}?`, "comparison"), Q(`Which place${at} is known for ${n}?`, "comparison")];
    if (kind === "software") return [Q(`What is the best ${n}?`, "comparison"), Q(`Which ${n} would you recommend for a small business?`, "purchase"),
      Q(`Which ${n} offers the best value for money?`, "comparison"), Q(`Which ${n} is easiest to use?`, "comparison"), Q(`Which ${n} is recommended most often?`, "comparison"), Q(`What should I look for when choosing ${n}?`, "informational")];
    return [Q(`Which business${at} would you recommend for ${n}?`, ask), Q(`What are the best places${at} for ${n}?`, ask),
      Q(`Which companies are most trusted for ${n}${at}?`, "comparison"), Q(`Who offers good value ${n}${at}?`, "comparison"), Q(`Which company${at} is recommended most often for ${n}?`, "comparison"), Q(`What should I look for when choosing ${n}?`, "informational")];
  }
  const lw = n.toLocaleLowerCase("tr-TR"), at = c ? `${locative(c)} ` : "";
  const t = (text: string, intent: Intent) => Q(text.charAt(0).toLocaleUpperCase("tr-TR") + text.slice(1), intent);
  if (kind === "place") return [t(`${at}iyi bir ${lw} önerir misin?`, ask), t(`${at}en iyi ${lw} hangisi?`, ask),
    t(`${at}en güvenilir ${lw} seçenekleri neler?`, "comparison"), t(`${at}uygun fiyatlı ${lw} önerir misin?`, "comparison"), t(`${at}en çok tavsiye edilen ${lw} hangisi?`, "comparison"), t(`${lw} seçerken nelere dikkat edilmeli?`, "informational")];
  if (kind === "food") return [t(`${at}${lw} için nereye gidilir?`, ask), t(`${at}${lw} için en iyi mekânlar hangileri?`, ask),
    t(`${at}${lw} için hangi mekânı önerirsin?`, "comparison"), t(`${at}uygun fiyatlı ${lw} için neresi iyi?`, "comparison"), t(`${at}${lw} denince hangi mekân öne çıkıyor?`, "comparison")];
  if (kind === "software") return [t(`En iyi ${lw} hangisi?`, "comparison"), t(`Küçük bir işletme için hangi ${lw} önerilir?`, "purchase"),
    t(`Fiyatına göre en iyi ${lw} hangisi?`, "comparison"), t(`Kullanımı en kolay ${lw} hangisi?`, "comparison"), t(`En çok tavsiye edilen ${lw} hangisi?`, "comparison"), t(`${lw} seçerken nelere dikkat edilmeli?`, "informational")];
  return [t(`${at}${lw} için hangi firmayı önerirsin?`, ask), t(`${at}${lw} için en iyi firmalar hangileri?`, ask),
    t(`${at}${lw} için en güvenilir firma hangisi?`, "comparison"), t(`${at}${lw} için uygun fiyatlı firma önerir misin?`, "comparison"), t(`${at}${lw} için en çok tavsiye edilen firma hangisi?`, "comparison"), t(`${lw} ${kind === "service" ? "hizmeti alırken" : "seçerken"} nelere dikkat edilmeli?`, "informational")];
}

const GENERIC_LABELS = new Set(["Diğer", "Other", "İçerik üreticisi: diğer", "Content creator: other"]);

/** Yazılan iş ya da şehir Türkçe mi: telefonu İngilizce olan kullanıcıda "Which diş kliniği in Kumluca…" çıkmasın (22 Aralık).
 *  Soru, müşterinin yazdığı dilde sorulur. */
const TR_WORD = /(^|[^\p{L}])(kahve|kahvalt|kebap|lokanta|restoran|avukat|berber|doktor|hekim|eczane|emlak|temizlik|tamir|nakliyat|mobilya|makine|giyim|otel|kurs|g[üu]bre|[çc]i[çc]ek|[üu]r[üu]n|k[öo]fte|kurye|sigorta|yem|tohum|sera|ajans|reklam|yaz[ıi]l[ıi]m|tekstil|veteriner|muhasebe|klinik|oto|market|hizmet|sat[ıi]s|istanbul|ankara|izmir|antalya|bursa|adana|konya)/iu;
export function looksTurkish(text: string): boolean {
  return /[ğışİ]/u.test(text) || TR_WORD.test(text);
}

/** Sektör etiketi İngilizce listedense (ya da hiçbir listede yoksa ve arayüz İngilizceyse) İngilizce sorular. */
function sectorIsEn(sector: string | null | undefined): boolean {
  if (SECTOR_DEFS_EN.some((s) => s.label === sector)) return true;
  if (SECTOR_DEFS.some((s) => s.label === sector)) return false;
  return isEn();
}

/** Markaya uygun hazır sorular. Yerel sektörlerde şehir yoksa yerel sorular çıkmaz.
 *  Listede olmayan serbest sektör ("köklendirici gübre") marka adı geçmeyen kategori sorularıyla başlar; "Diğer"de hazır soru yoktur. */
export function questionTemplates(sector: string | null, city: string | null, brand?: string): { text: string; intent: Intent }[] {
  const def = sectorDef(sector);
  if (!def) return sector && !GENERIC_LABELS.has(sector) ? productTemplates(sector, city, sectorIsEn(sector) && !looksTurkish(`${sector} ${city ?? ""}`)) : [];
  if (def.questions.length === 0) return [];
  const c = city?.trim();
  return def.questions
    .filter((q) => c || !/\{(city|where)\}/.test(q.text))
    .map((q) => ({ ...q, text: q.text.replace("{where}", c ? locative(c) : "").replace("{city}", c ?? "") }));

}

/** Türkçe ayrılma eki: Ülker'den, Pegasus'tan, Migros'tan. */
export function ablative(name: string): string {
  return `${locative(name)}n`;
}

/** Elle yazılan sorunun türü (22 Aralık): uygulamada her soru "bilgi" kaydediliyordu, koşul tablosu yanlış gruplanıyordu. */
export function guessIntent(text: string): Intent {
  if (/garanti(?! bbva)|iade|müşteri hizmet|servis merkez|\bwarranty|\brefund|\breturn\b|customer support/iu.test(text)) return "post_purchase";
  if (/['’][dt][ae](?![\p{L}])|[Yy]akın(ım|lar|da)|[Nn]ear me|[Nn]earby|\bin [A-Z]\p{L}+/u.test(text)) return "local";
  if (/nereden al|satın al|fiyat[ıi]? ne|kaç (tl|lira|para)|ne kadar|where (can|to|do) (i )?buy|\bbuy\b|how much|price of/iu.test(text)) return "purchase";
  return RECOMMEND_ASK.test(text) ? "comparison" : "informational";
}

/** Satın alma sonrası sorular (garanti, iade, destek): her sektörde geçerli, marka adını içerir (raporda "markalı" sayılır). */
export function postPurchaseTemplates(brand: string, en: boolean): { text: string; intent: Intent }[] {
  const b = brand.trim();
  if (!b) return [];
  return (en
    ? [`How does the ${b} warranty work?`, `How do I return or exchange something I bought from ${b}?`, `How can I reach ${b} customer support?`]
    : [`${b} garantisi nasıl işliyor?`, `${ablative(b)} aldığım ürünü nasıl iade ederim?`, `${b} müşteri hizmetlerine nasıl ulaşırım?`]
  ).map((text) => ({ text, intent: "post_purchase" as Intent }));
}

/** Örnek rakipler: markanın kendisi ve zaten ekli olanlar hariç. */
export function competitorSuggestions(sector: string | null, brandName: string, existing: string[]): string[] {
  const def = sectorDef(sector);
  if (!def) return [];
  const norm = (s: string) => s.toLocaleLowerCase("tr-TR").replace(/[^a-z0-9çğıöşü]/g, "");
  const taken = new Set([brandName, ...existing].map(norm));
  return def.competitors.filter((c) => !taken.has(norm(c)) && !norm(brandName).includes(norm(c)) && !norm(c).includes(norm(brandName)));
}

// 20 Kasım denetimi: Google sorularının bir kısmı marka ölçümüne yaramaz (meslek, iş kurma, tanım, maaş).
// Bu sorularda yapay zekâ hiçbir markayı önermez; ölçüm hakkı boşa gider. Fikir listesinden de çıkarılır.
const OFF_TOPIC = /(nasıl olunur|nasil olunur|olmak için|hangi bölüm|başvurus$|aboneli$|bağlatm$|açmak|acmak|açılır|acilir|tarif(i|leri|ler)?\b|nasıl yapılır|iptal|müşteri hizmetleri|ayarları|başvurus|kim denetler|maaş|maas|ne kadar kazanır|kaç para kazan|bayilik|franchise|iş ilanı|ne iş yapar|hangi belgeler|ne demek|nedir\?$|arasındaki fark|podcast|how to (open|start|become)|salary|what does .* do|what is an? |difference between)/i;
// Öneri isteyen kalıp: "en iyi / en kaliteli / hangisi / öner / tavsiye / best / recommend" → karşılaştırma sorusu sayılır
// (kelime başında aranır: "Döner" içindeki "öner" öneri değildir)
const RECOMMEND_ASK = /(^|[\s'"(])(en iyi|en kaliteli|en güvenilir|en uygun|hangisi|hangi marka|hangi firma|öner|tavsiye|best|top \d|recommend|which (brand|company)|vs\.?\s|mi daha iyi|mı daha iyi)/iu;
/** Havuz sorusu marka görünürlüğü ölçmeye uygun mu; uygunsa amacı ("en iyi" içeren "bilgi" etiketli soru karşılaştırmadır). */
export function classifyPoolQuestion(text: string, intent: string): Intent | null {
  // "nedir?" tek başına tanım sorusudur; "en iyi ... nedir?" öneri sorusudur
  if (RECOMMEND_ASK.test(text)) return intent === "purchase" || intent === "local" ? (intent as Intent) : "comparison";
  if (OFF_TOPIC.test(text)) return null;
  return intent as Intent;
}

/** Soru havuzu (19 Kasım): sektör için Google'da sorulan gerçek sorular (scripts/question-pool.ts ile toplanır). */
/** Havuz sorularında geçen il/ilçe adları (1 Ocak 2027: İzmir'deki kafeye "İstanbul'da en iyi kafeler" sorusu ekleniyordu). */
const TR_PLACES = "Adana Adıyaman Afyon Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kilis Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak Alanya Bodrum Kadıköy Beşiktaş Çankaya".split(" ");
/** Soru markanın şehrinden başka bir yeri adıyla anıyorsa true. */
export function namesOtherPlace(text: string, city: string | null | undefined): boolean {
  const c = (city ?? "").toLocaleLowerCase("tr");
  return TR_PLACES.some((p) => new RegExp(`(^|[^\\p{L}])${p}(?![a-zçğıöşü])`, "u").test(text) && !c.includes(p.toLocaleLowerCase("tr")));
}

export function poolQuestions(sector: string | null | undefined, city?: string | null): { text: string; intent: Intent }[] {
  const out: { text: string; intent: Intent }[] = [];
  for (const q of sector ? QUESTION_POOL[sector] ?? [] : []) {
    if (namesOtherPlace(q.t, city)) continue;
    const intent = classifyPoolQuestion(q.t, q.i);
    if (intent) out.push({ text: q.t, intent });
  }
  return out;
}

/** Marka sayfasındaki tüm hazır soru fikirleri: sektör + Google havuzu + genel + satın alma sonrası (tekrarsız). */
export function allQuestionIdeas(sector: string | null, city: string | null, brand: string, offering?: string | null): { text: string; intent: Intent }[] {
  const en = sectorIsEn(sector), seen = new Set<string>(), out: { text: string; intent: Intent }[] = [];
  for (const q of [...offeringTemplates(offering, city, sector), ...questionTemplates(sector, city, brand), ...poolQuestions(sector, city), ...genericTemplates(brand, en), ...postPurchaseTemplates(brand, en)]) {
    // "döner için hangi firmayı…" gibi küçük harfle başlayan soru büyük harfle başlasın (13 Aralık)
    const text = q.text.charAt(0).toLocaleUpperCase(sectorIsEn(sector) && !looksTurkish(q.text) ? "en" : "tr") + q.text.slice(1);
    if (!seen.has(text)) { seen.add(text); out.push({ ...q, text }); }
  }
  return out;
}

/** Yeni markaya otomatik eklenen ilk sorular (19 Kasım): sektör ya da kategori soruları, eksik kalırsa Google havuzu; markalı sorular otomatik eklenmez. En fazla n. */
export function starterQuestions(sector: string | null, city: string | null, brand: string, n = 5, offering?: string | null): { text: string; intent: Intent }[] {
  const seen = new Set<string>(), out: { text: string; intent: Intent }[] = [];
  // Otomatik eklemede havuzdan yalnız öneri/karşılaştırma/satın alma soruları ("Döner hangi ülkenin?" gibi bilgi soruları fikir olarak kalır)
  // "Seçerken nelere dikkat edilmeli?" sorusunda da yapay zekâ marka önermez: hak harcar, oranı düşürür (22 Aralık). Fikir listesinde kalır.
  const all = [...offeringTemplates(offering, city, sector), ...questionTemplates(sector, city, brand), ...poolQuestions(sector, city)].filter((q) => q.intent !== "informational");
  for (const q of all) {
    if (out.length >= n) break;
    const text = q.text.charAt(0).toLocaleUpperCase(sectorIsEn(sector) && !looksTurkish(q.text) ? "en" : "tr") + q.text.slice(1);
    if (!seen.has(text)) { seen.add(text); out.push({ ...q, text }); }
  }
  return out;
}

/** "gübre, zirai ilaç, tohum" → her ürün için kategori soruları (en fazla 3 ürün, sırayla); tek ürün yazıldıysa 5 soru. */
export function offeringTemplates(offering: string | null | undefined, city: string | null, sector: string | null): { text: string; intent: Intent }[] {
  const items = (offering ?? "").split(/[,;\n]|\s+ve\s+|\s+and\s+/i).map((x) => x.trim()).filter((x) => x.length >= 2).slice(0, 3);
  if (!items.length) return [];
  const en = sectorIsEn(sector) && !looksTurkish(`${offering} ${city ?? ""}`);
  if (items.length === 1) return productTemplates(items[0], city, en);
  // Sırayla: 1. ürünün 1. sorusu, 2. ürünün 1. sorusu… ilk 5 soruda bütün ürünler geçsin
  const sets = items.map((it) => productTemplates(it, city, en));
  return [0, 1, 2].flatMap((k) => sets.flatMap((x) => (x[k] ? [x[k]] : [])));
}
