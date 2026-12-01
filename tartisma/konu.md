MOD: arge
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
