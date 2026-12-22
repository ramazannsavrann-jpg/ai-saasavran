// Kural tabanlı iyileştirme önerileri. Yapay zekâ kullanmaz; ölçüm sonuçları ve site kontrolünden türetilir.
// Her önerinin "neden" alanı veriye dayanır; tahmin yürütülmez.

import type { AuditCheck } from "./audit.ts";

export interface PromptOutcome {
  prompt_text: string;
  answers: number;
  target_mentioned: number;
  target_recommended: number;
  top_competitor: string | null;
}
export interface RecInput {
  brandName: string;
  website: string | null;
  city: string | null;
  sector: string | null;
  aliases: string[];
  activePrompts: number;
  completedRuns: number;
  autoWeekly: boolean;
  measurementType: "live_search" | "model_knowledge" | "simulated";
  prompts: PromptOutcome[];
  audit: { status: "ok" | "unreachable"; checks: AuditCheck[] } | null;
  /** Arayüz dili; verilmezse Türkçe. */
  lang?: "tr" | "en";
  /** Önceki tamamlanmış ölçümün soru sonuçları (aynı ölçüm türü); ilerleme kontrolü için */
  previousPrompts?: PromptOutcome[];
  /** Rakip önerilirken sizin önerilmediğiniz cevaplarda kaynak gösterilen üçüncü taraf siteler (canlı arama) */
  opportunitySites?: { domain: string; count: number }[];
  /** Hedef markanın motorlar arası durumu (motor karşılaştırmasından) */
  engineGap?: { ignoredBy: string[]; high: string | null; highK: number; highN: number; level: "clear" | "large" | "none" } | null;
  /** Ürün doğruluk kontrolünde yanlış bulunan iddialar */
  wrongClaims?: { product: string; claim: string; fact: string }[];
  /** Kendi site payı (canlı arama): kaynak gösterimlerinin kaçı sizin siteniz */
  ownShare?: { own: number; total: number; competitor: number; topRival?: { name: string; n: number } | null } | null;
  /** TruthGuard: yapay zekânın marka hakkında söylediği, bilgi kartıyla çelişen iddialar */
  wrongBrandClaims?: { claim: string; fact: string }[];
  /** Google Shopping: kendi ürününüz rakip üründen geride */
  shoppingBehind?: { product: string; ownPos: number | null; rival: string; rivalPos: number }[];
}
export type Priority = "yüksek" | "orta" | "düşük";
export interface Recommendation {
  id: string; priority: Priority; title: string; why: string; action: string;
  /** Sonraki ölçümde neye bakılacak (başarı ölçütü) */
  check?: string;
  /** Önceki ölçüme göre durum: improved (iyileşti), same (değişmedi), worse (kötüleşti) */
  progress?: { status: "improved" | "same" | "worse"; text: string };
}

const ORDER: Record<Priority, number> = { yüksek: 0, orta: 1, düşük: 2 };

const AUDIT_ACTIONS: Record<string, { priority: Priority; title: string; action: string }> = {
  reachable: { priority: "yüksek", title: "Web siteniz açılmıyor", action: "Sitenin çalıştığını ve adresin doğru yazıldığını kontrol edin. Açılmayan bir site yapay zekâ cevaplarında kaynak olamaz." },
  ai_bots: { priority: "yüksek", title: "Yapay zekâ tarayıcılarının engelini kaldırın", action: "robots.txt dosyasında bu tarayıcılar için 'Disallow: /' satırlarını kaldırın veya 'Allow: /' ekleyin. Web sitenizi kim yönetiyorsa bu tek satırlık bir değişikliktir." },
  schema_org: { priority: "yüksek", title: "Sitenize işletme bilgisini makine okunur biçimde ekleyin", action: "Ana sayfaya schema.org Organization veya LocalBusiness (JSON-LD) ekleyin: resmi ad, adres, telefon, çalışma saatleri, sosyal medya hesapları. WordPress kullanıyorsanız Yoast/Rank Math gibi eklentiler bunu yapar." },
  schema_invalid: { priority: "orta", title: "Hatalı yapılandırılmış veriyi düzeltin", action: "Google'ın Zengin Sonuç Testi aracıyla JSON-LD bloklarını kontrol edip hatalarını giderin." },
  title: { priority: "düşük", title: "Ana sayfa başlığını düzeltin", action: "Başlıkta marka adınız ve ne yaptığınız kısaca geçsin: 'Marka adı – ne yaptığınız' (yerel işletmeyseniz şehir de). 10–100 karakter yeterli." },
  brand_in_title: { priority: "orta", title: "Marka adınızı ana sayfa başlığına ekleyin", action: "Sayfa başlığında (title) marka adınız açıkça geçmeli." },
  meta_description: { priority: "orta", title: "Ana sayfaya açıklama ekleyin", action: "120–160 karakterlik, ne sunduğunuzu ve nerede olduğunuzu anlatan bir meta description yazın." },
  content: { priority: "orta", title: "Ana sayfaya okunabilir metin ekleyin", action: "Hizmetlerinizi, bölgenizi ve sizi farklı kılan şeyi anlatan düz metin ekleyin. Metin yalnızca görsellerde veya JavaScript ile geliyorsa tarayıcılar göremeyebilir." },
  faq: { priority: "düşük", title: "Sık sorulan sorular bölümü ekleyin", action: "Müşterilerin gerçekten sorduğu 5–10 soruyu cevaplayan bir SSS bölümü ekleyin ve FAQPage yapılandırılmış verisiyle işaretleyin." },
  https: { priority: "orta", title: "HTTPS'e geçin", action: "Barındırma firmanızdan ücretsiz SSL sertifikası (Let's Encrypt) açmasını isteyin." },
  sitemap: { priority: "düşük", title: "Site haritası ekleyin", action: "sitemap.xml oluşturup robots.txt içinde 'Sitemap:' satırıyla belirtin." },
  viewport: { priority: "düşük", title: "Siteyi mobil uyumlu yapın", action: "Sayfaya viewport meta etiketi ekleyin ve telefonda düzgün göründüğünü kontrol edin." },
  lang: { priority: "düşük", title: "Sayfa dilini belirtin", action: "html etiketine lang=\"tr\" ekleyin." },
};

const AUDIT_ACTIONS_EN: Record<string, { title: string; action: string }> = {
  reachable: { title: "Your website doesn't load", action: "Check that the site is up and the address is correct. A site that doesn't load can't be a source in AI answers." },
  ai_bots: { title: "Unblock AI crawlers", action: "Remove the 'Disallow: /' lines for these crawlers in robots.txt, or add 'Allow: /'. Whoever manages your site can do this in one line." },
  schema_org: { title: "Add machine-readable business details", action: "Add schema.org Organization or LocalBusiness (JSON-LD) to the home page: legal name, address, phone, hours, social profiles. SEO plugins like Yoast or Rank Math can do this on WordPress." },
  schema_invalid: { title: "Fix invalid structured data", action: "Check your JSON-LD blocks with Google's Rich Results Test and fix the errors." },
  title: { title: "Fix the home page title", action: "Say your brand and what you do: 'Brand – what you do' (add the city if you're a local business). 10–100 characters is enough." },
  brand_in_title: { title: "Put your brand name in the home page title", action: "Your brand name should appear clearly in the page title." },
  meta_description: { title: "Add a home page description", action: "Write a 120–160 character meta description that says what you offer and where." },
  content: { title: "Add readable text to the home page", action: "Add plain text about your services, area and what sets you apart. Text that only appears in images or via JavaScript may be invisible to crawlers." },
  faq: { title: "Add an FAQ section", action: "Answer 5–10 questions customers really ask, and mark them up with FAQPage structured data." },
  https: { title: "Switch to HTTPS", action: "Ask your host to enable a free SSL certificate (Let's Encrypt)." },
  sitemap: { title: "Add a sitemap", action: "Create sitemap.xml and reference it in robots.txt with a 'Sitemap:' line." },
  viewport: { title: "Make the site mobile-friendly", action: "Add a viewport meta tag and check that the site looks right on a phone." },
  lang: { title: "Declare the page language", action: "Add a lang attribute to the html tag, e.g. lang=\"en\"." },
};

export function buildRecommendations(i: RecInput): Recommendation[] {
  const en = i.lang === "en";
  const recs: Recommendation[] = [];
  const add = (r: Recommendation) => recs.push(r);

  // --- Site
  if (!i.website) {
    add(en
      ? { id: "no_website", priority: "yüksek", title: "Add a website to the brand", why: "No website is set, so we can't check your site.", action: "Edit the brand, enter the website address, then tap 'Check site'." }
      : { id: "no_website", priority: "yüksek", title: "Markaya web sitesi ekleyin", why: "Web sitesi tanımlı değil; sitenizi kontrol edemiyoruz.", action: "Markayı düzenleyip web sitesi adresini girin, sonra 'Siteyi kontrol et'e basın." });
  } else if (i.audit) {
    for (const c of i.audit.checks) {
      if (c.ok || c.severity === "info") continue;
      const a = AUDIT_ACTIONS[c.id];
      const ae = AUDIT_ACTIONS_EN[c.id];
      if (a) add({ id: `audit_${c.id}`, priority: a.priority, title: en && ae ? ae.title : a.title, why: en ? (c.detail_en ?? c.detail) : c.detail, action: en && ae ? ae.action : a.action });
    }
  }

  // --- Ölçüm sonuçları
  const measured = i.prompts.filter((p) => p.answers > 0);
  const absent = measured.filter((p) => p.target_mentioned === 0);
  const mentionedOnly = measured.filter((p) => p.target_mentioned > 0 && p.target_recommended === 0);
  if (absent.length > 0) {
    const comps = [...new Set(absent.map((p) => p.top_competitor).filter(Boolean))] as string[];
    add({
      id: "absent_prompts", priority: absent.length >= measured.length / 2 ? "yüksek" : "orta",
      title: en ? `Not mentioned at all in ${absent.length} question${absent.length === 1 ? "" : "s"}` : `${absent.length} soruda hiç anılmıyorsunuz`,
      why: en
        ? `You're missing from the answers to: ${absent.slice(0, 4).map((p) => `"${p.prompt_text}"`).join(", ")}${absent.length > 4 ? " and more" : ""}.${comps.length ? ` Leading in these: ${comps.slice(0, 3).join(", ")}.` : ""}`
        : `Şu sorularda cevapta yoksunuz: ${absent.slice(0, 4).map((p) => `"${p.prompt_text}"`).join(", ")}${absent.length > 4 ? " ve diğerleri" : ""}.${comps.length ? ` Bu sorularda öne çıkanlar: ${comps.slice(0, 3).join(", ")}.` : ""}`,
      action: en
        ? "Publish pages or FAQ entries on your site that answer these questions directly. Use the question as the heading and give a clear answer in the first paragraph. Being featured on trusted outside sources (local guides, news sites, industry lists) also helps."
        : "Sitenizde bu soruları doğrudan cevaplayan sayfalar veya SSS maddeleri hazırlayın. Soru cümlesini başlık olarak kullanın ve ilk paragrafta net bir cevap verin. Güvenilir dış kaynaklarda (yerel rehberler, haber siteleri, sektör listeleri) yer almak da etkilidir.",
    });
  }
  if (mentionedOnly.length > 0) {
    add({
      id: "mentioned_not_recommended", priority: "orta",
      title: en ? `Mentioned but not recommended in ${mentionedOnly.length} question${mentionedOnly.length === 1 ? "" : "s"}` : `${mentionedOnly.length} soruda anılıyor ama önerilmiyorsunuz`,
      why: en ? `Example: "${mentionedOnly[0].prompt_text}". Your name appears, but not on the recommended list.` : `Örnek: "${mentionedOnly[0].prompt_text}". Adınız geçiyor ama öneri listesinde değilsiniz.`,
      action: en
        ? "State the concrete facts that set you apart (price range, specialties, service area, awards, number of customers) on your site and business profiles. AI recommendations rely on comparable information."
        : "Sizi rakiplerden ayıran somut bilgileri (fiyat aralığı, uzmanlık, hizmet bölgesi, ödüller, müşteri sayısı) sitenizde ve işletme profillerinizde açıkça yazın. Yapay zekâ öneri yaparken karşılaştırılabilir bilgilere dayanır.",
    });
  }

  // --- Ölçüm kalitesi
  if (i.activePrompts < 10) {
    add(en
      ? { id: "more_prompts", priority: "orta", title: "Add more questions", why: `You have ${i.activePrompts} active questions; read results with wide ranges.`, action: "Add at least 10 questions across the customer journey (research, comparison, purchase). Keep most unbranded: 'What's the best X?' rather than 'Is X good?'." }
      : { id: "more_prompts", priority: "orta", title: "Daha fazla soru ekleyin", why: `Şu an ${i.activePrompts} aktif soru var; sonuçlar geniş aralıklarla okunmalı.`, action: "Müşteri yolculuğunun her aşamasından (bilgi arama, karşılaştırma, satın alma) en az 10 soru ekleyin. Çoğu markasız olsun: 'X iyi mi?' yerine 'En iyi X hangisi?'." });
  }
  if (i.aliases.length === 0) {
    add(en
      ? { id: "aliases", priority: "düşük", title: "Add other spellings of your brand", why: "No abbreviations or alternate spellings are set; some mentions may be missed.", action: "Edit the brand and add abbreviations and common spellings under 'Other spellings'." }
      : { id: "aliases", priority: "düşük", title: "Markanızın diğer yazılışlarını ekleyin", why: "Kısaltmalar veya farklı yazılışlar tanımlı değil; bazı anılmalar kaçabilir.", action: "Markayı düzenleyip 'Diğer yazılışlar' alanına kısaltmaları ve yaygın yazım biçimlerini ekleyin." });
  }
  if (!i.autoWeekly) {
    add(en
      ? { id: "weekly", priority: "düşük", title: "Turn on weekly measurement", why: "Regular measurement is needed to see the effect of changes.", action: "Edit the brand and turn on 'Measure automatically every week'." }
      : { id: "weekly", priority: "düşük", title: "Haftalık otomatik ölçümü açın", why: "Değişikliklerin etkisini görmek için düzenli ölçüm gerekir.", action: "Markayı düzenleyip 'Her hafta otomatik ölç' seçeneğini açın." });
  }
  if (i.measurementType === "model_knowledge" && measured.length > 0) {
    add(en
      ? { id: "model_knowledge_note", priority: "düşük", title: "Changes can take time to show",
        why: "These measurements were made without live web search; model knowledge only updates with new training.",
        action: "No-search measurement reflects the model's training data. Whether and when changes to your site show up in it can't be predicted; a live-search measurement reads current web results." }
      : { id: "model_knowledge_note", priority: "düşük", title: "Değişikliklerin etkisi zaman alabilir",
        why: "Bu ölçümler canlı web araması olmadan yapıldı; modelin bilgisi ancak yeni eğitimlerle güncellenir.",
        action: "Aramasız ölçüm modelin eğitim verisini yansıtır. Sitenizdeki değişikliklerin bu ölçümde ne zaman görüneceği önceden bilinemez; canlı aramalı ölçüm ise güncel web sonuçlarını kullanır." });
  }

  // --- Kanıta dayalı ek maddeler (iyileştirme rehberi)
  const prov = (p: string) => (p === "openai" ? "ChatGPT" : p === "claude" ? "Claude" : p === "gemini" ? "Gemini" : p === "perplexity" ? "Perplexity" : p);
  if (i.engineGap && i.engineGap.ignoredBy.length > 0 && i.engineGap.high) {
    const g = i.engineGap, names = g.ignoredBy.map(prov).join(", ");
    add({
      id: "engine_gap", priority: g.level === "clear" ? "yüksek" : "orta",
      title: en ? `${names} doesn't mention you at all` : `${names} sizi hiç anmıyor`,
      why: en ? `In the same measurement ${prov(g.high!)} recommended you in ${g.highK} of ${g.highN} answers.${g.level === "clear" ? "" : " The sample is small; confirm with the next measurement."}`
        : `Aynı ölçümde ${prov(g.high!)} sizi ${g.highN} cevabın ${g.highK} tanesinde önerdi.${g.level === "clear" ? "" : " Örneklem küçük; sonraki ölçümle doğrulayın."}`,
      action: en ? `Open "Engine comparison" in the report and look at the sites only ${names} reads; aim to be featured there. Engines that search the web rely on different sources.`
        : `Rapordaki "Motor karşılaştırması" bölümünde yalnız ${names} motorunun baktığı sitelere bakın; oralarda yer almayı hedefleyin. Web'de arama yapan motorlar farklı kaynaklara dayanır.`,
      check: en ? `Next measurement: is ${names} mentioning you at least once?` : `Sonraki ölçüm: ${names} sizi en az bir kez anıyor mu?`,
    });
  }
  if (i.opportunitySites && i.opportunitySites.length > 0) {
    const top = i.opportunitySites.slice(0, 3);
    add({
      id: "source_sites", priority: "orta",
      title: en ? "Get featured on the sites that recommend your competitors" : "Rakiplerinizi öneren sitelerde yer alın",
      why: en ? `When a competitor was recommended instead of you, the AI read: ${top.map((d) => `${d.domain} (${d.count})`).join(", ")}.`
        : `Rakibiniz sizin yerinize önerildiğinde yapay zekâ şu sitelere baktı: ${top.map((d) => `${d.domain} (${d.count})`).join(", ")}.`,
      action: en ? "Reach out to these sites: reviews, comparison lists, buying guides, price listings. Make sure your product data there is complete and current."
        : "Bu sitelerle iletişime geçin: inceleme, karşılaştırma listesi, satın alma rehberi, fiyat listesi. Oradaki ürün/işletme bilgilerinizin eksiksiz ve güncel olduğundan emin olun.",
      check: en ? "Next measurement: are these sites cited in answers that recommend you?" : "Sonraki ölçüm: bu siteler sizi öneren cevaplarda kaynak gösteriliyor mu?",
    });
  }
  if (i.wrongClaims && i.wrongClaims.length > 0) {
    const w = i.wrongClaims[0];
    // İddia zaten tırnaklı ya da noktalı gelebilir ("“X” görünmüyor."): çift tırnak/nokta olmasın
    const bare = String(w.claim ?? "").trim().replace(/^"+|"+$/g, "").replace(/[.\s]+$/, "");
    const claim = /["“”]/.test(bare) ? bare : `"${bare}"`;
    add({
      id: "wrong_claims", priority: "yüksek",
      title: en ? `AI states ${i.wrongClaims.length} wrong product fact${i.wrongClaims.length > 1 ? "s" : ""}` : `Yapay zekâ ürününüz hakkında ${i.wrongClaims.length} yanlış bilgi veriyor`,
      // Ürün adı ile iddia ayrı okunmalı ("Gümüş paketi: “X” görünmüyor" karışık okunuyordu, 20 Aralık)
      why: en ? `About ${w.product}, the AI says: ${claim}. Correct: ${w.fact}` : `${w.product} hakkında yapay zekâ şunu söylüyor: ${claim}. Doğrusu: ${w.fact}`,
      action: en ? "Fix this fact on your product page, marketplace listings and structured data (Product/Offer). Old reviews and price sites that repeat it also matter."
        : "Bu bilgiyi ürün sayfanızda, pazar yeri ilanlarında ve yapılandırılmış veride (Product/Offer) düzeltin. Eski bilgiyi tekrarlayan inceleme ve fiyat siteleri de önemlidir.",
      check: en ? "Next accuracy check: is the claim now correct?" : "Sonraki doğruluk kontrolü: bu iddia doğru çıkıyor mu?",
    });
  }
  if (i.wrongBrandClaims && i.wrongBrandClaims.length > 0) {
    const w = i.wrongBrandClaims[0], n = i.wrongBrandClaims.length;
    add({
      id: "truth_wrong", priority: "yüksek",
      title: en ? `AI says ${n} wrong thing${n > 1 ? "s" : ""} about your brand` : `Yapay zekâ markanız hakkında ${n} yanlış bilgi veriyor`,
      why: en ? `"${w.claim}". Your fact card says: ${w.fact}` : `"${w.claim}". Bilgi kartınıza göre doğrusu: ${w.fact}`,
      action: en ? "Correct this on your website (about, contact, pricing pages), business profiles and directory listings; outdated pages on other sites that repeat it matter too."
        : "Bu bilgiyi sitenizde (hakkımızda, iletişim, fiyat sayfaları), işletme profillerinizde ve rehber kayıtlarında düzeltin; eski bilgiyi tekrarlayan başka sitelerdeki sayfalar da önemlidir.",
      check: en ? "Next TruthGuard check: is the claim gone or correct?" : "Sonraki TruthGuard kontrolü: bu iddia kayboldu mu ya da doğru mu?",
    });
  }
  if (i.shoppingBehind && i.shoppingBehind.length > 0) {
    const sb = i.shoppingBehind[0];
    add({
      id: "shopping_behind", priority: "orta",
      title: en ? "A rival product ranks above yours on Google Shopping" : "Google Shopping'de rakip ürün sizden önde",
      why: en ? `${sb.product}: ${sb.ownPos ? `position ${sb.ownPos}` : "not in the results"}; ${sb.rival}: position ${sb.rivalPos}.`
        : `${sb.product}: ${sb.ownPos ? `${sb.ownPos}. sıra` : "sonuçlarda yok"}; ${sb.rival}: ${sb.rivalPos}. sıra.`,
      action: en ? "Check your product feed in Merchant Center: title with the exact model name, price, stock, images, and reviews. Listings on major marketplaces also count."
        : "Merchant Center ürün akışınızı kontrol edin: tam model adı içeren başlık, fiyat, stok, görseller ve yorumlar. Büyük pazar yerlerindeki ilanlar da sayılır.",
      check: en ? "Next Shopping check: did your position improve?" : "Sonraki Shopping kontrolü: sıranız yükseldi mi?",
    });
  }

  // 22 Aralık: sabit %10 sınırı neredeyse herkese uyarı veriyordu (gerçek ortalama %2,4). Artık yalnız bir rakibin sitesi
  // sizinkinden belirgin çok kaynak gösterildiyse yazılır (en az 3 kaynak ve en az 2 kat).
  const tr = i.ownShare?.topRival;
  if (i.ownShare && i.website && i.ownShare.total >= 5 && tr && tr.n >= 3 && tr.n >= 2 * Math.max(1, i.ownShare.own)) {
    const o = i.ownShare;
    add({
      id: "own_source_low", priority: o.own === 0 ? "yüksek" : "orta",
      title: en ? `AI cites ${tr.name}'s site more than yours` : `Yapay zekâ rakibinizin sitesini sizinkinden çok kaynak gösteriyor`,
      why: en ? `In this measurement ${tr.name}'s own site was cited ${tr.n} times, yours ${o.own} (${o.total} citations in total).`
        : `Bu ölçümde ${tr.name} sitesi ${tr.n} kez, sizin siteniz ${o.own} kez kaynak gösterildi (toplam ${o.total} kaynak).`,
      action: en ? "Add pages that directly answer your customers' questions (FAQ, comparison, pricing, 'best for…' pages), with clear headings and structured data; make sure AI crawlers are allowed."
        : "Müşterilerinizin sorularını doğrudan cevaplayan sayfalar ekleyin (SSS, karşılaştırma, fiyat, \"… için en iyisi\" sayfaları); net başlıklar ve yapılandırılmış veri kullanın; yapay zekâ botlarına izin verildiğinden emin olun.",
      check: en ? "Next measurement: did your own-site share rise?" : "Sonraki ölçüm: kendi site payınız arttı mı?",
    });
  }

  // --- Başarı ölçütleri ve önceki ölçüme göre ilerleme
  const prev = new Map((i.previousPrompts ?? []).filter((p) => p.answers > 0).map((p) => [p.prompt_text, p]));
  for (const r of recs) {
    if (r.id === "absent_prompts") {
      r.check = en ? "Next measurement: are you mentioned in these questions?" : "Sonraki ölçüm: bu sorularda anılıyor musunuz?";
      // 20 Kasım denetimi: "o zaman da yoktunuz" yalnız önceki ölçümde de anılmayan sorular; kazanılan ve kaybedilen ayrı ayrı yazılır
      const stillAbsent = absent.filter((p) => { const b = prev.get(p.prompt_text); return b && b.target_mentioned === 0; }).length;
      const wasAbsent = [...prev.values()].filter((p) => p.target_mentioned === 0);
      // Ortak soru yoksa (soru seti değişti) kıyas yapılmaz; "önceki ölçümle aynı" denmez
      const overlap = measured.filter((p) => prev.has(p.prompt_text)).length;
      if (prev.size > 0 && overlap > 0) {
        const fixed = wasAbsent.filter((p) => measured.some((m) => m.prompt_text === p.prompt_text && m.target_mentioned > 0)).length;
        const newly = absent.filter((p) => { const b = prev.get(p.prompt_text); return b && b.target_mentioned > 0; }).length;
        const both = fixed > 0 && newly > 0
          ? (en ? ` (gained ${fixed}, lost ${newly})` : ` (${fixed} soru kazanıldı, ${newly} soru kaybedildi)`)
          : "";
        // Aynı soru tekrar sorulunca anılma ~%13 kendiliğinden değişir (22 Aralık, gerçek tekrar verisi); bu payın içindeki fark ilerleme sayılmaz
        const net = Math.abs(fixed - newly), chance = net > 0 && net <= 1.96 * Math.sqrt(0.13 * overlap);
        r.progress = chance
          ? { status: "same", text: en ? `Since the previous measurement you appear in ${net} ${fixed > newly ? "more" : "fewer"} question${net > 1 ? "s" : ""}${both}. A change this small can be chance; AI answers vary on their own. Confirm with the next measurement.`
            : `Önceki ölçüme göre ${net} soruda daha ${fixed > newly ? "çok" : "az"} anılıyorsunuz${both}. Bu kadar küçük fark şans olabilir; yapay zekâ cevapları kendiliğinden de değişir. Sonraki ölçümle doğrulayın.` }
          : fixed > newly
          ? { status: "improved", text: en ? `Since the previous measurement you appear in ${fixed - newly} more question${fixed - newly > 1 ? "s" : ""}${both}.` : `Önceki ölçüme göre ${fixed - newly} soruda daha anılıyorsunuz${both}.` }
          : newly > fixed
            ? { status: "worse", text: en ? `You dropped out of ${newly - fixed} more question${newly - fixed > 1 ? "s" : ""} than you gained since the previous measurement${both}.` : `Önceki ölçüme göre ${newly - fixed} soruda daha az anılıyorsunuz${both}.` }
            : fixed === 0 && stillAbsent === 0 ? undefined // eksik sorular yeni eklenmiş: kıyas yok
            : { status: "same", text: fixed > 0
              ? (en ? `Net unchanged since the previous measurement${both}.` : `Önceki ölçüme göre net değişim yok${both}.`)
              : (en ? `Same as the previous measurement (${stillAbsent} of these were missing then too).` : `Önceki ölçümle aynı (bunların ${stillAbsent} tanesinde o zaman da yoktunuz).`) };
      }
    } else if (r.id === "mentioned_not_recommended") {
      r.check = en ? "Next measurement: are you on the recommended list in these questions?" : "Sonraki ölçüm: bu sorularda öneri listesine giriyor musunuz?";
    } else if (r.id.startsWith("audit_")) {
      r.check ??= en ? "Next site check: is this item passing?" : "Sonraki site kontrolü: bu madde geçiyor mu?";
    }
  }

  return recs.sort((a, b) => ORDER[a.priority] - ORDER[b.priority]);
}

/**
 * İlerleme kontrolü için önceki ölçüm: aynı ölçüm türünde, mevcut (en son) ölçümle KIYASLANABİLİR tamamlanmış ölçüm.
 * Kıyaslanabilir = aynı "kısa haftalık" (light) durumu ve (ikisinde de kayıtlıysa) aynı motor seti.
 * 1 Aralık denetimi: kısa haftalık ölçüm (ChatGPT + Gemini, tek tekrar) tam ölçümle (4 motor) kıyaslanınca motor sayısı arttığı için
 * "daha çok soruda anılıyorsunuz" gibi sahte ilerleme çıkıyordu. Runs en yeniden en eskiye sıralı beklenir.
 */
export function previousSameTypeRun<T extends { status: string; measurement_type: string; light?: boolean | null; engines?: string[] | null }>(runs: T[], type: string): T | undefined {
  const done = runs.filter((r) => r.status === "done" && r.measurement_type === type);
  const cur = done[0];
  if (!cur) return undefined;
  const key = (e?: string[] | null) => (e && e.length ? [...e].sort().join(",") : null);
  return done.slice(1).find((r) => !!r.light === !!cur.light && (key(r.engines) === null || key(cur.engines) === null || key(r.engines) === key(cur.engines)));
}
