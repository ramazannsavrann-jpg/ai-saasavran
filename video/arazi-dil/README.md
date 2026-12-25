# Savran Field kullanım videoları — yurt dışı (en, es, de, fr, pt, it)
Her dilde iki uzun video: `d` = bayi/zirai danışman (13 bölüm), `c` = çiftçi (8 bölüm). Türkçeleri: yo2CJ14vr_M, VLvdj8h9wwg.
- `metin/<dil>-<d|c>.txt`: anlatım (`sahne|başlık|konuşma`). Sesler: `../narration-arazidil-*.txt` → `../ses-out/ses-arazidil-*.ogg` (iş: `seslendirme-dil.yml`, ÜCRETLİ Gemini; yalnız eksik parçayı okur. Flash modelin sınırı günde 100 istek, dolunca Pro model).
- `cekim/`: uygulamanın web çıktısını yerel Supabase ile çeken araçlar (`hazirla.sh`, `cek.sh <dil>`, `_cek.mjs` uygulama reposunda e2e/ altına konur). Metinler i18n anahtarından çevrilir.
- `ortak/`: kurgu. `yap.sh <dil> <d|c>` = ses hizalama → katman → çizim → müzik → `son.mp4`; `kapak.py` kapak; `cerceve.py` önizleme.
- 25 Ara ses gideri: 126 parça + 2 tekrar, toplam 1,25 $. Ramazan 25 Ara 21:47: ÜCRETLİ GEMİNİ SESLENDİRME DURDURULDU; `seslendirme-dil.yml` GitHub'da kapatıldı, onu açmadan önce sor.
- Gemini kısa ilk cümleyi atlayabiliyor (fr ve it c02): hiza2 çıktısında `-1` ya da süresi 0 olan sahne = cümle okunmamış.
- Fransızca başlıkta `: ? !` önünde bölünmez boşluk; Almancada `E‑Mail` bölünmez tire.
