"""Ses yokken sahne önizlemesi için yaklaşık kelime zamanları (13 Aralık).
Kural: sahne görselleri seslendirmeden ÖNCE onaya gider. Ses olmadan çizebilmek için
ekran yazısından (yazi-<ad>.txt; yoksa narration) kelime başına sabit süreli sahte zaman üretir.
Kullanım: python3 sahte_kelime.py <yazi_veya_narration.txt> <cikti kelimeler.json>
Yalnız önizleme karesi içindir; gerçek video uret.sh ile gerçek sesten yapılır."""
import json, re, sys
kelimeler = [w for w in open(sys.argv[1], encoding="utf-8").read().split() if w != "_"]
kel, c, t = [], 0, 0.2
for w in kelimeler:
    kel.append({"w": w, "s": round(t, 3), "e": round(t + 0.30, 3), "c": c})
    t += 0.34
    if re.search(r"[.?!]$", w):
        c += 1
        t += 0.25
json.dump(kel, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
print(f"{len(kel)} kelime, {c} cümle (sahte zaman, ses yok)")
