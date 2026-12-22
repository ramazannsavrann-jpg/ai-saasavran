// Gizlilik politikası ve kullanım koşulları (yürürlükte). Hukukçu incelemesi yapılmadı.
import { Link } from "react-router-dom";
import { isEn } from "../lib/i18n";

export const CONTACT_EMAIL = "info@aisaasavran.com";
const UPDATED = "22 Aralık 2026";
const UPDATED_EN = "22 December 2026";

function DraftNotice() {
  if (isEn()) return (
    <aside className="notice notice-sim" role="note">
      <p>If anything is unclear, email us and we will answer.</p>
    </aside>
  );
  return (
    <aside className="notice notice-sim" role="note">
      <p>Anlaşılmayan bir yer olursa bize yazın, cevaplarız.</p>
    </aside>
  );
}

function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="content legal">
      <p><Link to="/giris" className="back">AI SaaSavran</Link></p>
      <h1>{title}</h1>
      <p className="muted">{isEn() ? `Last updated: ${UPDATED_EN}` : `Son güncelleme: ${UPDATED}`}</p>
      <DraftNotice />
      {children}
      <hr />
      <p className="muted">
        {isEn() ? "Contact" : "İletişim"}: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ·{" "}
        <Link to="/gizlilik">{isEn() ? "Privacy policy" : "Gizlilik politikası"}</Link> · <Link to="/kosullar">{isEn() ? "Terms of use" : "Kullanım koşulları"}</Link>
      </p>
    </main>
  );
}

export function Privacy() {
  if (isEn()) return <PrivacyEn />;
  return (
    <LegalShell title="Gizlilik politikası ve aydınlatma metni">
      <h2>Biz kimiz</h2>
      <p>AI SaaSavran, markaların yapay zekâ asistanlarının cevaplarında ne kadar görünür olduğunu ölçen bir web ve mobil (iPhone ve Android) uygulamasıdır. Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında hangi verileri neden işlediğimizi açıklar. Sorularınız ve talepleriniz için: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>

      <h2>Hangi verileri işliyoruz</h2>
      <ul className="plain">
        <li><strong>Hesap bilgileri:</strong> e-posta adresiniz ve şifrenizin şifrelenmiş hali. Google ile giriş yaparsanız Google'ın paylaştığı ad, e-posta ve profil resmi bağlantısı; Apple ile giriş yaparsanız Apple'ın paylaştığı ad ve e-posta (gizlediyseniz Apple'ın yönlendirme adresi).</li>
        <li><strong>Çalışma alanı içeriği:</strong> eklediğiniz marka ve rakip adları, web siteleri, sektör, şehir ve yazdığınız sorular.</li>
        <li><strong>Ölçüm sonuçları:</strong> sorularınıza yapay zekâ servislerinden gelen cevaplar ve bunlardan hesaplanan oranlar.</li>
        <li><strong>Kullanım kayıtları:</strong> ölçüm sayısı, hata kayıtları ve maliyet hesapları (kota ve güvenlik için).</li>
        <li><strong>Üye olmadan kontrol (22 Aralık 2026'ya kadar sunuldu):</strong> girilen işletme adı, sektör ve şehir, sonuç sayıları, ziyaretçinin ülkesi, tarayıcı bilgisinden tahmin edilen ziyaretçi türü ve IP adresinin geri çevrilemez özeti (ayda 2 kontrol sınırı için); IP adresi açık hâliyle saklanmaz.</li>
        <li><strong>Yapay zekâ ziyaretçi sayacı (isteğe bağlı):</strong> müşterimiz kendi sitesine sayaç kodumuzu eklerse, o siteye bir yapay zekâ asistanından (ChatGPT, Gemini vb.) gelen ziyaretler için yalnız tarih, asistanın adı ve sayfa yolu sayılır. IP adresi, çerez, tarayıcı bilgisi veya ziyaretçiyi tanımlayan başka bir veri saklanmaz; sayfa yolundaki e-posta ve uzun sayılar maskelenir. Müşterimiz bot sayacını (WordPress eklentisi veya Cloudflare kodu) kurarsa, yalnız yapay zekâ botlarının istekleri için bot adı, sayfa yolu ve cevap kodu sayılır; botun IP adresi yalnız gerçek bot olduğunu doğrulamak için kullanılır ve saklanmaz. İnsan ziyaretçilerin bilgisi gönderilmez.</li>
      </ul>
      <p>Reklam veya analiz amaçlı çerez kullanmıyoruz. Ziyaretçi sayısını görmek için Cloudflare'ın çerez kullanmayan, kişiyi tanımlamayan sayfa görüntüleme sayımı (Cloudflare Web Analytics) açıktır. Tarayıcınızda yalnızca oturumunuzu açık tutmak ve seçtiğiniz çalışma alanını hatırlamak için gerekli bilgiler saklanır.</p>

      <h2>Neden işliyoruz (hukuki sebep)</h2>
      <ul className="plain">
        <li>Hesabınızı oluşturmak ve hizmeti sunmak (sözleşmenin kurulması ve ifası, KVKK m. 5/2-c).</li>
        <li>Kötüye kullanımı önlemek, kota ve maliyet sınırlarını uygulamak, güvenliği sağlamak (meşru menfaat, KVKK m. 5/2-f).</li>
        <li>Yasal yükümlülükler (KVKK m. 5/2-ç).</li>
      </ul>

      <h2>Kimlerle paylaşıyoruz ve yurt dışına aktarım</h2>
      <p>Hizmeti sunmak için aşağıdaki hizmet sağlayıcıları kullanıyoruz. Bu sağlayıcıların sunucuları Türkiye dışında olduğundan verileriniz yurt dışına aktarılır:</p>
      <ul className="plain">
        <li><strong>Supabase</strong> (veritabanı ve giriş sistemi; sunucu: Frankfurt, Almanya).</li>
        <li><strong>Cloudflare</strong> (web sitesinin barındırılması, alan adı ve çerezsiz ziyaret sayımı).</li>
        <li><strong>Google</strong> (Gemini yapay zekâ servisi ve Google ile giriş). Ölçüm yaparken yazdığınız sorular Gemini'ye gönderilir. Soru önerilerinde Gemini'nin ücretsiz katmanını kullandığımız için <strong>Google bu içerikleri kendi ürünlerini geliştirmek için kullanabilir</strong>. Ücretli paketlerdeki canlı aramalı Gemini ölçümleri Gemini'nin ücretli API'siyle yapılır ve Google'ın ücretli hizmet koşulları geçerlidir. Her durumda sorulara kişisel veri (ad, telefon, adres vb.) yazmayın.</li>
        <li><strong>OpenAI</strong> (ücretli paketlerde ChatGPT ile canlı web aramalı ölçüm).</li>
        <li><strong>Anthropic</strong> (ücretli paketlerde Claude ile canlı web aramalı ölçüm).</li>
        <li><strong>Perplexity</strong> (ücretli paketlerde Perplexity ile canlı web aramalı ölçüm).</li>
        <li><strong>Paddle</strong> (sitede ücretli paketlerde ödeme, fatura ve vergi; kart bilginizi biz görmeyiz).</li>
        <li><strong>Google Play</strong> (Android uygulamasında abonelik ve ek paket ödemesi; ödeme bilginizi biz görmeyiz, yalnız satın almanın geçerli olup olmadığını Google'dan doğrularız).</li>
        <li><strong>Apple</strong> (iPhone uygulamasında Apple ile giriş ve App Store abonelik ödemesi; ödeme bilginizi biz görmeyiz, yalnız satın almanın geçerli olup olmadığını Apple'dan doğrularız. Apple ile girişte e-posta adresinizi gizlemeyi seçebilirsiniz).</li>
        <li><strong>Firebase Cloud Messaging</strong> (mobil uygulamada, izin verirseniz ölçüm bitince telefon bildirimi; telefonunuzun bildirim anahtarını saklarız, bildirimleri kapatınca ya da çıkış yapınca sileriz).</li>
        <li><strong>Resend</strong> (haftalık özet e-postasının gönderimi; hesap sayfanızdan ya da e-postadaki bağlantıyla kapatabilirsiniz).</li>
        <li><strong>GitHub</strong> (ölçümleri çalıştıran otomasyon altyapısı).</li>
      </ul>
      <p>Servislere yalnız ölçüm için gereken bilgiyi göndeririz; e-posta adresinizi ve şifrenizi göndermeyiz. Her sağlayıcı bu veriyi kendi hizmet ve veri koruma koşullarıyla korumakla yükümlüdür.</p>
      <h3>Onayınız</h3>
      <p>Uygulamayı ilk açtığınızda, yazdığınız işletme bilgisi ve soruların bu yapay zekâ servislerine gönderilmesi için onayınızı isteriz. Onayınızı istediğiniz zaman geri alabilirsiniz: Hesabım sayfasından hesabınızı silin ya da {CONTACT_EMAIL} adresine yazın. Onayı geri alınca yeni soru gönderilmez; ölçüm onaysız yapılamaz.</p>
      <p>Verilerinizi satmıyoruz ve reklam amacıyla kimseyle paylaşmıyoruz.</p>

      <h2>Ne kadar süre saklıyoruz</h2>
      <p>Hesabınız açık olduğu sürece. Hesabınızın silinmesini istediğinizde verilerinizi en geç 30 gün içinde sileriz; yasal olarak saklamamız gereken kayıtlar bunun dışındadır.</p>

      <h2>Haklarınız (KVKK m. 11)</h2>
      <p>Verilerinizin işlenip işlenmediğini öğrenme, bilgi isteme, düzeltilmesini veya silinmesini isteme, aktarıldığı tarafları öğrenme, itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Talepleriniz için <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> adresine kayıtlı e-postanızdan yazın; en geç 30 gün içinde cevap veririz.</p>

      <h2>Çocuklar</h2>
      <p>Hizmet 18 yaşından küçükler için tasarlanmamıştır.</p>

      <h2>Değişiklikler</h2>
      <p>Bu metni güncellersek sayfadaki tarihi değiştiririz; önemli değişiklikleri e-postayla bildiririz.</p>
    </LegalShell>
  );
}

export function Terms() {
  if (isEn()) return <TermsEn />;
  return (
    <LegalShell title="Kullanım koşulları">
      <h2>Hizmet</h2>
      <p>AI SaaSavran, yapay zekâ asistanlarına sizin belirlediğiniz soruları sorar ve markanızın cevaplarda anılıp anılmadığını ölçer. Hizmeti geliştirmeyi sürdürüyoruz; özellikler değişebilir, kesintiler olabilir.</p>

      <h2>Ölçümlerin anlamı</h2>
      <ul className="plain">
        <li>Ölçümler yapay zekâ sağlayıcılarının geliştirici servisleri (API) üzerinden yapılır. Sonuçlar, aynı sağlayıcının tüketici uygulamasında görülen cevaplarla birebir aynı olmayabilir.</li>
        <li>Canlı web araması kapalıyken yapılan ölçümler, modelin eğitim verisinden bildiğini gösterir; güncel internet sonuçlarını temsil etmez.</li>
        <li>Yapay zekâ cevapları her seferinde değişebilir. Oranlar güven aralığıyla birlikte değerlendirilmelidir. Sonuçlar bir garanti veya tavsiye değildir.</li>
      </ul>

      <h2>Hesabınız ve kullanım kuralları</h2>
      <ul className="plain">
        <li>Hesap bilgilerinizin güvenliğinden siz sorumlusunuz.</li>
        <li>Sorulara başkalarına ait kişisel veri, yasa dışı veya hak ihlali içeren içerik yazmayın.</li>
        <li>Hizmeti otomatik araçlarla zorlamayın, güvenlik önlemlerini aşmaya çalışmayın, başka kullanıcıların verilerine erişmeye çalışmayın.</li>
        <li>Paket kotaları aşıldığında ölçümler otomatik olarak durur.</li>
      </ul>

      <h2>Ücretler, iptal ve iade</h2>
      <p>Paketler ve fiyatlar ana sayfadaki fiyat bölümünde yazar: Bronz (aylık 40 $), Gümüş (aylık 130 $), Altın (aylık 250 $), Platin (aylık 400 $), Elmas (aylık 1500 $).</p>
      <ul className="plain">
        <li>Ücretli paketler aylık yenilenir. Web sitesindeki siparişler, bu siparişlerin tümünde yetkili satıcı (merchant of record) olan çevrim içi satıcımız Paddle.com üzerinden alınır; faturayı, vergileri ve ödeme sorularını Paddle düzenler.</li>
        <li>Aboneliğinizi istediğiniz zaman iptal edebilirsiniz; iptal, ödenmiş dönemin sonunda geçerli olur.</li>
        <li>iPhone uygulamasında aldığınız abonelikte ödemeyi Apple, Android uygulamasında aldığınızda Google Play alır ve her ay yeniler; fiyatı satın almadan önce mağaza gösterir. İptal, aboneliği aldığınız mağazanın abonelikler bölümünden yapılır. İade isteği Apple&apos;a (reportaproblem.apple.com) ya da Google Play&apos;e yapılır; kararı mağaza verir.</li>
        <li>Web sitesinden aldığınız pakette memnun kalmazsanız ilk ödemenizden sonraki 14 gün içinde {CONTACT_EMAIL} adresine yazarak tam iade isteyebilirsiniz.</li>
      </ul>

      <h2>Sorumluluğun sınırı</h2>
      <p>Hizmet "olduğu gibi" sunulur. Ölçüm sonuçlarına dayanarak verdiğiniz iş kararlarından doğan dolaylı zararlardan, yürürlükteki mevzuatın izin verdiği ölçüde sorumlu değiliz.</p>

      <h2>Hesabın kapatılması</h2>
      <p>Hesabınızı istediğiniz zaman Hesap sayfasındaki "Hesabı sil" ile ya da <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> adresine yazarak kapatabilirsiniz (<a href="/tr/hesap-silme/">ayrıntılar</a>). Bu koşulları ağır şekilde ihlal eden hesapları kapatabiliriz.</p>

      <h2>Uygulanacak hukuk</h2>
      <p>Bu koşullar Türkiye Cumhuriyeti hukukuna tabidir.</p>
    </LegalShell>
  );
}

function PrivacyEn() {
  return (
    <LegalShell title="Privacy policy">
      <h2>Who we are</h2>
      <p>AI SaaSavran is a web app and mobile app (iPhone and Android) that measures how visible brands are in AI assistants' answers. It is operated by an individual founder based in Turkey. This policy explains what data we process and why. Questions and requests: {CONTACT_EMAIL}</p>

      <h2>What we process</h2>
      <ul className="plain">
        <li><strong>Account data:</strong> your email address and a hashed password. If you sign in with Google: the name, email and profile picture link Google shares. With Apple: the name and email Apple shares (or Apple's relay address if you hide yours).</li>
        <li><strong>Workspace content:</strong> brand and competitor names, websites, sector, city and the questions you write.</li>
        <li><strong>Measurement results:</strong> answers returned by AI services to your questions, and the rates calculated from them.</li>
        <li><strong>Usage records:</strong> number of measurements, error logs and cost records (for quotas and security).</li>
        <li><strong>Check without sign-up (offered until 22 December 2026):</strong> the business name, category and city that were entered, the result counts, the visitor's country, a guess of the visitor type from the browser's user agent and a one-way hash of the IP address (to enforce 2 checks a month); the plain IP address is not stored.</li>
        <li><strong>AI visitor counter (optional):</strong> if a customer adds our counter code to their own site, visits to that site coming from an AI assistant (ChatGPT, Gemini, etc.) are counted by date, assistant name and page path only. No IP address, cookie, browser details or anything else identifying the visitor is stored; emails and long numbers in page paths are masked. If a customer installs the crawler counter (WordPress plugin or Cloudflare code), only AI crawler requests are counted by bot name, page path and response code; the bot's IP address is used only to verify it is the real bot and is not stored. Nothing about human visitors is sent.</li>
      </ul>
      <p>We don't use advertising or tracking cookies. Cloudflare Web Analytics counts page views without cookies and without identifying you. Your browser stores only what's needed to keep you signed in and remember your workspace and language.</p>

      <h2>Why (legal basis)</h2>
      <ul className="plain">
        <li>To create your account and provide the service (performance of a contract).</li>
        <li>To prevent abuse, enforce quotas and cost limits, and keep the service secure (legitimate interest).</li>
        <li>To meet legal obligations.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We use these service providers. Some of them process data outside your country:</p>
      <ul className="plain">
        <li><strong>Supabase</strong>: database and sign-in (servers in Frankfurt, Germany).</li>
        <li><strong>Cloudflare</strong>: website hosting, domain and cookieless visit counting.</li>
        <li><strong>Google</strong>: the Gemini AI service and Google sign-in. Your questions are sent to Gemini when measuring. Question suggestions use Gemini's free tier, so <strong>Google may use this content to improve its products</strong>. Live-search Gemini measurements on paid plans use Gemini's paid API under Google's paid-service terms. In all cases, don't put personal data (names, phone numbers, addresses) in your questions.</li>
        <li><strong>OpenAI</strong>: ChatGPT live web-search measurement on paid plans.</li>
        <li><strong>Anthropic</strong>: Claude live web-search measurement on paid plans.</li>
        <li><strong>Perplexity</strong>: Perplexity live web-search measurement on paid plans.</li>
        <li><strong>Paddle</strong>: payments, invoicing and tax for paid plans on the website. We never see your card details.</li>
        <li><strong>Google Play</strong>: subscription and extra-pack payments in the Android app. We never see your payment details; we only verify with Google that the purchase is valid.</li>
        <li><strong>Apple</strong>: Sign in with Apple and App Store subscription payments in the iPhone app. We never see your payment details; we only verify with Apple that the purchase is valid. With Sign in with Apple you can choose to hide your email address.</li>
        <li><strong>Firebase Cloud Messaging</strong>: phone notifications in the mobile app when a measurement is done, if you allow them. We store your phone's notification token and delete it when you turn notifications off or sign out.</li>
        <li><strong>Resend</strong>: sending the weekly summary email (turn it off from your account page or with one click in the email).</li>
        <li><strong>GitHub</strong>: the automation that runs measurements.</li>
      </ul>
      <p>We send these services only what a measurement needs; your email address and password are not sent. Each provider must protect this data under its own service and data protection terms.</p>
      <h3>Your consent</h3>
      <p>When you first open the app, we ask for your consent to send the business details and questions you write to these AI services. You can withdraw it at any time: delete your account from My account, or email {CONTACT_EMAIL}. After that no new questions are sent; measurements can't run without consent.</p>
      <p>We don't sell your data or share it for advertising.</p>

      <h2>How long we keep it</h2>
      <p>As long as your account is open. When you ask us to delete your account, we delete your data within 30 days, except records we are legally required to keep.</p>

      <h2>Your rights</h2>
      <p>You can ask to access, correct, export or delete your data, object to processing, and ask who we've shared it with. If you are in the EU/EEA or UK, you also have the rights under the GDPR, including complaining to your data protection authority. Email {CONTACT_EMAIL} from your registered address; we reply within 30 days.</p>

      <h2>Children</h2>
      <p>The service is not intended for anyone under 18.</p>

      <h2>Changes</h2>
      <p>If we update this policy we change the date above and email you about important changes.</p>
    </LegalShell>
  );
}

function TermsEn() {
  return (
    <LegalShell title="Terms of use">
      <h2>The service</h2>
      <p>AI SaaSavran asks AI assistants the questions you define and measures whether your brand appears in the answers. We keep developing the service: features may change and outages can happen.</p>

      <h2>What measurements mean</h2>
      <ul className="plain">
        <li>Measurements use the AI providers' developer services (APIs). Results may differ from the answers shown in the same provider's consumer app.</li>
        <li>Measurements without live web search show what the model learned in training; they don't represent current web results.</li>
        <li>AI answers vary from one request to the next. Read rates together with their confidence ranges. Results are not a guarantee or advice.</li>
      </ul>

      <h2>Your account and acceptable use</h2>
      <ul className="plain">
        <li>You are responsible for keeping your account secure.</li>
        <li>Don't put other people's personal data, illegal content or infringing content in your questions.</li>
        <li>Don't overload the service with automated tools, try to bypass security, or access other users' data.</li>
        <li>Measurements stop automatically when plan quotas are reached.</li>
      </ul>

      <h2>Fees, cancellation and refunds</h2>
      <p>Plans and prices are listed in the pricing section of our home page: Bronze ($40/month), Silver ($130/month), Gold ($250/month), Platinum ($400/month), Diamond ($1500/month).</p>
      <ul className="plain">
        <li>Paid plans renew monthly. Orders on our website are conducted by our online reseller Paddle.com, the merchant of record for all website orders, which handles invoices, sales tax and billing enquiries.</li>
        <li>You can cancel at any time; cancellation takes effect at the end of the period you've paid for.</li>
        <li>Subscriptions bought in the iPhone app are charged and renewed monthly by Apple, and those bought in the Android app by Google Play; the store shows the price before you buy. Cancel in the subscriptions section of the store you bought from. Refund requests go to Apple (reportaproblem.apple.com) or Google Play, and the store decides.</li>
        <li>For plans bought on our website: if you're not satisfied, email {CONTACT_EMAIL} within 14 days of your first payment for a full refund.</li>
      </ul>

      <h2>Limitation of liability</h2>
      <p>The service is provided "as is". To the extent the law allows, we are not liable for indirect losses from business decisions based on measurement results.</p>

      <h2>Closing your account</h2>
      <p>You can close your account at any time with "Delete account" on the Account page or by emailing {CONTACT_EMAIL} (<a href="/delete-account/">details</a>). We may close accounts that seriously breach these terms.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Republic of Turkey.</p>
    </LegalShell>
  );
}
