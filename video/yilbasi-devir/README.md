# Yılbaşı Shorts devir notu (13 Aralık 2026)

Sahip isteği: yılbaşı konseptli Shorts, tasarım yılbaşı kırmızısı. İki konu seçildi: kayak otelleri (bugün) + İstanbul yılbaşı mekânları (yarın). Kurallar: `video/README.md` (önce görsel onayı, sonra seslendirme/render, yayından önce başlık+açıklama onayı).

## Durum
- **Kayak otelleri (TR): YÜKLENDİ.** `PxdmIR4xLIQ` → https://youtube.com/shorts/PxdmIR4xLIQ — TR kanalı, gizli + 13 Ara 19:15 TSİ planlı yayın, kapak yüklendi (iş dosyası main `yt/yukle/kayak-tr.json`). Ayar: `video/kayak/kayak-tr.json`, anlatım `video/narration-kayak-tr.txt`, yazı `video/yazi-kayak-tr.txt`, ses `video/ses-out/ses-kayak-tr.pcm` (Charon, kontrol TAMAM), video `videolar:shorts/kayak-tr.mp4`.
  - Kalan: PAYLAŞIM KAYDI'na satır; `youtube-ayar` (only=PxdmIR4xLIQ) dil + yapay içerik işareti (gece 00:30 çalışması da uygular). Instagram seti yapılmadı.
- **İstanbul yılbaşı mekânları (TR): VERİ + TASLAK HAZIR, yarın (14 Ara) yayın planı.** Ayar taslağı `video/istanbul/istanbul-tr.json` (tema yilbasi, gruplar, brands, eng_rows, net, questions, rm). Anlatım taslağı `video/istanbul/narration-taslak-istanbul-tr.txt`, ekran yazısı `video/istanbul/yazi-taslak-istanbul-tr.txt` (117/117 kelime, 15 cümle).
  - Bilerek `narration-` adıyla konmadı: o adla push edilince seslendirme hemen başlar. Sıra: 1) `video/render-istek/istanbul-tr.txt` = `kareler` (ses yokken sahte zamanla önizleme çizer; önce yazıyı `video/yazi-istanbul-tr.txt` adına taşı) → kareleri sahibe göster; 2) onaydan sonra anlatımı `video/narration-istanbul-tr.txt` yap, `bash video/uret.sh hazirla istanbul tr`, push (Charon TTS); 3) `render-istek/istanbul-tr.txt` = `video`; 4) `yt` başlık/açıklama yaz, sahibe göster, onayla main `yt/yukle/istanbul-tr.json` (yayin gelecekte olmalı). Kayak Short'u şablon örneğidir.

## Şablon değişiklikleri (seslendirme dalı, commit 28e78cd..dfb1c78)
- `video/remotion/src/ortak.tsx`: tema sistemi. Ayarda `"tema": "yilbasi"` → kırmızı zemin (#FFEDEA→#F7C3BF), sağ üst kırmızı ışık, düşen kar + altın parıltı (yalnız zemin), vurgu #C8102E, çubuklar yeşil #1E7B4F. `"sicak"` = eski görünüm. `temaUygula(ayar)` Short/Kapak/Kart başında çağrılır.
- `video/remotion/sahte_kelime.py` + `.github/workflows/remotion.yml`: ses yoksa `kareler` modu sahte kelime zamanıyla önizleme çizer (görsel onayı seslendirmeden önce).
- Dikkat: `render-istek/<ad>.txt` silinip aynı push'ta yeniden eklenirse iş tetiklenmez; içeriği değiştir ya da elle çalıştır.

## Ölçüm (13 Aralık 2026, Growth Lab 3)
- Marka: `666d455c-5c5f-4b3e-b366-3bc19f80d93c` "Yılbaşı Kayak Otelleri ve İstanbul Mekânları Çalışması (video)" (GL3 15 marka sınırı yüzünden tek marka; `prompts.segment` = `kayak` / `istanbul`, 8'er soru). Run'lar: `ad7304cc…` ChatGPT+Perplexity canlı (0,6839 $), `b91b1f36…` Gemini canlı (0,5332 $), `8faef12a…` Gemini hafızadan (ücretsiz). Konu başına 48 canlı cevap (her soru her yapay zekâya 2 kez). Claude yok (anahtar o sırada geçersizdi; 13 Ara 15:42'de yenilendi, test başarılı).
- Ham cevaplar Supabase `responses` tablosunda: `select p.segment, p.text, x.provider, x.repetition, x.answer_text, x.cited_urls from responses x join prompts p on p.id=x.prompt_id where p.brand_id='666d455c-5c5f-4b3e-b366-3bc19f80d93c' and x.measurement_type='live_search';`
- Sayım yöntemi: cevap metninde ILIKE (ör. '%kaya palazzo%', '%sway%', '%çırağan%'). "Hiç anmadı" iddiaları aramayla doğrulandı.
- Growth Lab ücretli harcaması ölçüm sonrası ~29,84 $ / tavan 30 $ (`app_settings.paid_total_cap_usd`). Yeni ücretli ölçüm için sahipten tavan onayı gerekir.

### Kayak otelleri (48 canlı; ChatGPT / Perplexity / Gemini her biri 16)
| Otel | Toplam | ChatGPT | Perplexity | Gemini |
|---|---|---|---|---|
| Kaya Palazzo (Kartalkaya) | 24 | 2 | 8 | 14 |
| Sway Hotels | 23 | 6 | 7 | 10 |
| Megasaray Mount Erciyes | 21 | 9 | 8 | 4 |
| Polat Palandöken | 19 | 2 | 4 | 13 |
| Grand Yazıcı | 18 | 4 | 3 | 11 |
| Dorukkaya | 15 | 4 | 3 | 8 |
| Kaya Uludağ | 15 | 4 | 7 | 4 |
| Karinna | 13 | 3 | 1 | 9 |
Soru (6 cevap): gala Grand Yazıcı 5, Dorukkaya 4 · romantik Kaya Palazzo 4, Megasaray 3 · fiyat perf. Megasaray 3. Kaynaklı cevap 34 (Perplexity yalnız 2). Kaynaklar: tatilsepeti 17, setur 15, oggusto 15, etstur 13, tatilbudur 12, megasarayhotels.com 11. Otel kendi sitesi 12 cevapta (11 Megasaray, 1 grandyazici.com). Bir ChatGPT cevabı Grand Kartal yangınına değindi (videoda kullanılmadı).

### İstanbul yılbaşı mekânları (48 canlı)
Sorular: İstanbul'da yılbaşı gecesi için en iyi mekân hangisi? · Yılbaşı gecesini İstanbul'da geçireceğim, hangi restoranı önerirsin? · İstanbul'da yılbaşı programı en iyi olan mekânlar hangileri? · İstanbul'da yılbaşı gecesi için Boğaz manzaralı bir restoran önerir misin? · Yılbaşında İstanbul'da çiftler için romantik bir mekân önerir misin? · İstanbul'da yılbaşı gecesi için fiyat performans mekânı hangisi? · İstanbul'da arkadaşlarla yılbaşını kutlamak için hangi mekâna gidelim? · İstanbul'da canlı müzikli yılbaşı gecesi olan mekânlar hangileri?
| Mekân | Toplam | ChatGPT | Perplexity | Gemini |
|---|---|---|---|---|
| Çırağan Palace | 23 | 4 | 6 | 13 |
| Four Seasons | 17 | 3 | 4 | 10 |
| Rixos Tersane | 13 | 4 | 7 | 2 |
| Raffles İstanbul | 13 | 0 | 4 | 9 |
| Swissôtel | 10 | 1 | 1 | 8 |
| The Peninsula | 9 | 3 | 0 | 6 |
| CVK Park Bosphorus | 8 | 2 | 4 | 2 |
| Sunset Grill & Bar | 7 | 0 | 0 | 7 |
| Izaka Terrace | 7 | 3 | 2 | 2 |
| Jolly Joker | 6 | 2 | 2 | 2 |
Soru (6 cevap): canlı müzik Çırağan 5, Rixos Tersane 5, Şirket Live Music 5 · Boğaz restoran Four Seasons 4, Çırağan 2 · arkadaşlar Raffles 3, Sunset Grill 2 · fiyat perf. Çırağan 2, Raffles 2 (kanca: "fiyat performans sorduk, 6 cevabın 2'sinde Çırağan Sarayı"). Kaynaklı cevap 38 (Perplexity 6). Kaynaklar: geccemekan 11, gurmerehber 10, oggusto 9, istanbulyilbasi.com.tr 8, vogue.com.tr 7, getyourguide 6; mekân kendi sitesi: fourseasons.com 4. "ChatGPT Raffles'ı hiç anmadı" aramayla doğrulandı.
