// Statik yasal sayfalar (JavaScript'siz okunabilir; ödeme sağlayıcısı incelemesi için). Uygulamadaki Legal.tsx ile aynı içerik.
const E = "info@aisaasavran.com";
const mail = `<a href="mailto:${E}">${E}</a>`;
const UPDATED_EN = "22 December 2026", UPDATED_TR = "22 Aralık 2026";
const draftEn = `<p class="small">If anything is unclear, email us and we will answer.</p>`;
const draftTr = `<p class="small">Anlaşılmayan bir yer olursa bize yazın, cevaplarız.</p>`;
const faqHtml = (h2, faq) => `<h2>${h2}</h2>` + faq.map(([q, a]) => `<h3>${q}</h3><p>${a}</p>`).join("");
const REFUND_FAQ = [
  ["Can I get a refund on AI SaaSavran?", "Yes. Within 14 days of your first payment for a paid plan bought on the website, you can ask for a full refund, no questions asked."],
  ["What if I forgot to cancel and my plan renewed?", "Write to us within 7 days of the renewal charge. If you haven't used the service since the renewal, we refund it."],
  ["How do I cancel?", "You can cancel at any time. You keep access until the end of the period you've paid for. Plans bought in the iPhone or Android app are cancelled in that store's subscriptions section."],
  ["How long does a refund take?", "Refunds go back to the original payment method, usually within 5–10 business days. Website payments are handled by Paddle, our merchant of record."],
];
const IADE_FAQ = [
  ["AI SaaSavran'da para iadesi var mı?", "Evet. Web sitesinden aldığınız ücretli pakette, ilk ödemenizden sonraki 14 gün içinde sebep sormadan tam iade isteyebilirsiniz."],
  ["İptal etmeyi unuttum, paketim yenilendi. Ne olur?", "Yenileme ödemesinden sonraki 7 gün içinde bize yazın. O dönemde hizmeti kullanmadıysanız ödemeyi iade ederiz."],
  ["Aboneliği nasıl iptal ederim?", "İstediğiniz zaman iptal edebilirsiniz; ödediğiniz dönemin sonuna kadar kullanmaya devam edersiniz. iPhone ya da Android uygulamasından aldığınız abonelik, o mağazanın abonelikler bölümünden iptal edilir."],
  ["İade ne kadar sürede yapılır?", "İade, ödeme yaptığınız yönteme genelde 5–10 iş günü içinde yapılır. Web sitesindeki ödemeleri yetkili satıcımız Paddle alır."],
  ["İade için kime yazmalıyım?", `Hesabınızdaki e-posta adresinden ${E} adresine yazın ya da makbuzunuzdaki bağlantıdan Paddle'a başvurun.`],
];
const wrap = (h1, updated, draft, body) => `<section class="article legal"><h1>${h1}</h1><p class="small">${updated}</p>${draft}${body}</section>`;

export const LEGAL = {
  terms: { lang: "en", path: "/terms/", title: "Terms of service | AI SaaSavran", description: "Terms of service for AI SaaSavran.", body: wrap("Terms of service", `Last updated: ${UPDATED_EN}`, draftEn, `
<h2>The service</h2>
<p>AI SaaSavran asks AI assistants the questions you define and measures whether your brand appears in the answers. We keep developing the service: features may change and outages can happen. The service is operated by an individual founder based in Turkey. Contact: ${mail}</p>
<h2>What measurements mean</h2>
<ul><li>Measurements use the AI providers' developer services (APIs). Results may differ from the answers shown in the same provider's consumer app.</li>
<li>Measurements without live web search show what the model learned in training; they don't represent current web results.</li>
<li>AI answers vary from one request to the next. Read rates together with their confidence ranges. Results are not a guarantee or advice.</li></ul>
<h2>Your account and acceptable use</h2>
<ul><li>You are responsible for keeping your account secure.</li>
<li>Don't put other people's personal data, illegal content or infringing content in your questions.</li>
<li>Don't overload the service with automated tools, try to bypass security, or access other users' data.</li>
<li>Measurements stop automatically when plan quotas are reached.</li></ul>
<h2>Plans, payment and cancellation</h2>
<p>Plans and prices are listed on our <a href="/#pricing">pricing section</a>: Bronze ($40/month), Silver ($130/month), Gold ($250/month), Platinum ($400/month), Diamond ($1500/month). Paid plans renew monthly until cancelled. Orders on our website are conducted by our online reseller Paddle.com, which is the merchant of record for all website orders and handles invoices, sales tax, billing enquiries and returns. You can cancel at any time; cancellation takes effect at the end of the period you've paid for. See our <a href="/refund/">refund policy</a>.</p>
<p>Subscriptions bought in the iPhone app are charged and renewed monthly by Apple, and those bought in the Android app by Google Play; the store shows the price before you buy. Cancel in the subscriptions section of the store you bought from. Refund requests go to Apple (reportaproblem.apple.com) or Google Play, and the store decides.</p>
<h2>Limitation of liability</h2>
<p>The service is provided "as is". To the extent the law allows, we are not liable for indirect losses from business decisions based on measurement results.</p>
<h2>Closing your account</h2>
<p>You can close your account at any time with "Delete account" on the Account page or by emailing ${mail} (<a href="/delete-account/">details</a>). We may close accounts that seriously breach these terms.</p>
<h2>Governing law</h2>
<p>These terms are governed by the laws of the Republic of Turkey. Nothing in these terms limits the rights you have as a consumer under the law of your country.</p>`) },

  privacy: { lang: "en", path: "/privacy/", title: "Privacy policy | AI SaaSavran", description: "How AI SaaSavran processes your data.", body: wrap("Privacy policy", `Last updated: ${UPDATED_EN}`, draftEn, `
<h2>Who we are</h2>
<p>AI SaaSavran is a web app and mobile app (iPhone and Android) that measures how visible brands are in AI assistants' answers, operated by an individual founder based in Turkey. Questions and requests: ${mail}</p>
<h2>What we process</h2>
<ul><li><b>Account data:</b> your email address and a hashed password; with Google sign-in, the name, email and picture link Google shares; with Sign in with Apple, the name and email Apple shares (or Apple's relay address if you hide yours).</li>
<li><b>Workspace content:</b> brand and competitor names, websites, sector, city and the questions you write.</li>
<li><b>Measurement results:</b> answers returned by AI services to your questions, and the rates calculated from them.</li>
<li><b>Usage records:</b> number of measurements, error logs and cost records (for quotas and security).</li>
<li><b>Check without sign-up (offered until 22 December 2026):</b> the business name, category and city that were entered, the result counts, the visitor's country, a guess of the visitor type from the browser's user agent and a one-way hash of the IP address (to enforce 2 checks a month); the plain IP address is not stored.</li>
<li><b>Payments:</b> on the website handled by Paddle as merchant of record; in the apps by Apple or Google Play. We don't see or store your card details.</li></ul>
<p>We don't use advertising or tracking cookies. Cloudflare Web Analytics counts page views without cookies.</p>
<h2>Why</h2>
<ul><li>To provide the service (performance of a contract).</li><li>To prevent abuse, enforce quotas and keep the service secure (legitimate interest).</li><li>To meet legal obligations.</li></ul>
<h2>Who we share it with</h2>
<ul><li><b>Supabase</b>: database and sign-in (Frankfurt, Germany).</li>
<li><b>Cloudflare</b>: hosting, domain, cookieless visit counting.</li>
<li><b>Google</b>: Gemini AI and Google sign-in. Because question suggestions use Gemini's unpaid tier, Google may use this content to improve its products. Live-search Gemini measurements on paid plans use Gemini's paid API under Google's paid-service terms. Don't put personal data in your questions.</li>
<li><b>OpenAI</b>: ChatGPT live web-search measurement.</li>
<li><b>Anthropic</b>: Claude live web-search measurement on paid plans.</li>
<li><b>Perplexity</b>: Perplexity live web-search measurement on paid plans.</li>
<li><b>Paddle</b>: payments, invoicing and tax for paid plans on the website.</li>
<li><b>Google Play</b>: subscription and extra-pack payments in the Android app. We never see your payment details; we only verify with Google that the purchase is valid.</li>
<li><b>Apple</b>: Sign in with Apple and App Store subscription payments in the iPhone app. We never see your payment details; we only verify with Apple that the purchase is valid. With Sign in with Apple you can choose to hide your email address.</li>
<li><b>Firebase Cloud Messaging</b>: phone notifications in the mobile app when a measurement is done, if you allow them. We store your phone's notification token and delete it when you turn notifications off or sign out.</li>
<li><b>Resend</b>: sending the weekly summary email (you can turn it off from your account page or with one click in the email).</li>
<li><b>GitHub</b>: the automation that runs measurements.</li></ul>
<p>We send these services only what a measurement needs; your email address and password are not sent. Each provider must protect this data under its own service and data protection terms.</p>
<h2>Your consent</h2>
<p>When you first open the app, we ask for your consent to send the business details and questions you write to these AI services. You can withdraw it at any time: delete your account from My account, or email ${mail}. After that no new questions are sent; measurements can't run without consent.</p>
<p>We don't sell your data or share it for advertising.</p>
<h2>Retention and your rights</h2>
<p>We keep your data while your account is open and delete it within 30 days of a deletion request, except records we must keep by law. You can ask to access, correct, export or delete your data, or object to processing. If you are in the EU/EEA or UK you also have rights under the GDPR, including complaining to your data protection authority. Email ${mail}; we reply within 30 days.</p>
<h2>Children</h2><p>The service is not intended for anyone under 18.</p>`) },

  refund: { lang: "en", path: "/refund/", title: "Refund policy | AI SaaSavran", description: "AI SaaSavran refund policy: full refund within 14 days of your first payment, cancel anytime, and a 7-day rule for unused renewals.", body: wrap("Refund policy", `Last updated: ${UPDATED_EN}`, "", `
<p>We want you to be happy with AI SaaSavran. Orders on our website are conducted by our online reseller Paddle.com, the merchant of record for all website orders. This page covers plans bought on the website.</p>
<h2>Bought in the mobile app</h2>
<p>Subscriptions bought in the iPhone app are charged and renewed monthly by Apple, and those bought in the Android app by Google Play; the store shows the price before you buy. Cancel in the subscriptions section of the store you bought from. Refund requests go to Apple (reportaproblem.apple.com) or Google Play, and the store decides.</p>
<h2>14-day money-back guarantee</h2>
<p>If you're not satisfied, you can request a full refund within 14 days of your first payment for a paid plan. No questions asked.</p>
<h2>Renewals</h2>
<p>Paid plans renew monthly. You can cancel at any time and keep access until the end of the period you've paid for. If you forgot to cancel, contact us within 7 days of a renewal charge and we'll refund it if you haven't used the service since.</p>
<h2>How to request a refund</h2>
<p>Email ${mail} from the address on your account, or contact Paddle through the link on your receipt. Refunds go back to the original payment method, usually within 5–10 business days.</p>
<p>Your legal rights as a consumer in your country are not affected by this policy.</p>
${faqHtml("Frequently asked questions", REFUND_FAQ)}`), faq: REFUND_FAQ, crumb: "Refund policy" },

  iade: { lang: "tr", path: "/iade/", title: "İade politikası | AI SaaSavran", description: "AI SaaSavran iade politikası: ilk ödemeden sonra 14 gün içinde koşulsuz tam iade, istediğiniz zaman iptal, yenilemede 7 gün kuralı.", body: wrap("İade politikası", `Son güncelleme: ${UPDATED_TR}`, "", `
<p>Web sitesindeki siparişler, bu siparişlerin tümünde yetkili satıcı (merchant of record) olan çevrim içi satıcımız Paddle.com üzerinden alınır. Bu sayfa web sitesinden alınan paketler içindir.</p>
<h2>Mobil uygulamadan aldıysanız</h2>
<p>iPhone uygulamasında aldığınız abonelikte ödemeyi Apple, Android uygulamasında aldığınızda Google Play alır ve her ay yeniler; fiyatı satın almadan önce mağaza gösterir. İptal, aboneliği aldığınız mağazanın abonelikler bölümünden yapılır. İade isteği Apple'a (reportaproblem.apple.com) ya da Google Play'e yapılır; kararı mağaza verir.</p>
<h2>14 gün koşulsuz iade</h2>
<p>Memnun kalmazsanız ücretli paketteki ilk ödemenizden sonraki 14 gün içinde tam iade isteyebilirsiniz.</p>
<h2>Yenilemeler</h2>
<p>Ücretli paketler aylık yenilenir. İstediğiniz zaman iptal edebilirsiniz; ödediğiniz dönemin sonuna kadar kullanmaya devam edersiniz. İptal etmeyi unuttuysanız, yenileme ödemesinden sonraki 7 gün içinde yazın; o dönemde hizmeti kullanmadıysanız iade ederiz.</p>
<h2>Nasıl istenir?</h2>
<p>Hesabınızdaki e-posta adresinden ${mail} adresine yazın ya da makbuzunuzdaki bağlantıdan Paddle'a başvurun. İade, ödeme yaptığınız yönteme genelde 5–10 iş günü içinde yapılır.</p>
<p>Bu politika, yasal tüketici haklarınızı kısıtlamaz.</p>
${faqHtml("Sık sorulan sorular", IADE_FAQ)}`), faq: IADE_FAQ, crumb: "İade politikası" },
};
