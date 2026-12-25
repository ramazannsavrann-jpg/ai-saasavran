# Savran Field kullanım videoları — yurt dışı (en, es, de, fr, pt, it)
Her dilde iki uzun video: `d` = bayi/zirai danışman (13 bölüm), `c` = çiftçi (8 bölüm). Türkçeleri: yo2CJ14vr_M, VLvdj8h9wwg.
- `metin/<dil>-<d|c>.txt`: anlatım (`sahne|başlık|konuşma`). Sesler: `../narration-arazidil-*.txt` → `../ses-out/ses-arazidil-*.ogg` (iş: `seslendirme-dil.yml`, ÜCRETLİ Gemini; yalnız eksik parçayı okur. Flash modelin sınırı günde 100 istek, dolunca Pro model).
- `cekim/`: uygulamanın web çıktısını yerel Supabase ile çeken araçlar (`hazirla.sh`, `cek.sh <dil>`, `_cek.mjs` uygulama reposunda e2e/ altına konur). Metinler i18n anahtarından çevrilir.
- `ortak/`: kurgu. `yap.sh <dil> <d|c>` = ses hizalama → katman → çizim → müzik → `son.mp4`; `kapak.py` kapak; `cerceve.py` önizleme.
- 25 Ara ses gideri: 126 parça, toplam 1,2329 $ (`../ses-out/arazidil-kullanim.json`).
- Fransızca başlıkta `: ? !` önünde bölünmez boşluk; Almancada `E‑Mail` bölünmez tire.
