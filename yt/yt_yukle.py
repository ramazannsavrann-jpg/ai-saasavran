"""YouTube'a tek komutla yükleme (TR ve EN kanalı).

Kullanım: python3 yt/yt_yukle.py yt/yukle/<ad>.json
İş dosyası (json):
  kanal       "tr" (AI SaaSavran) | "en" (AI SaaSavran EN)
  video       videolar dalındaki mp4 yolu (ör. shorts/serum-tr.mp4)
  kapak       videolar dalındaki jpg yolu (ör. kapak/serum-tr.jpg) — her yüklemede ZORUNLU
  baslik, aciklama, etiketler[], kategori (28), dil ("tr"|"en")
  yayin       ISO tarih (+03:00 ile), ör. 2026-11-23T02:00:00+03:00 — gelecekte olmalı
  listeler    oynatma listesi kimlikleri
  gizle       video kimliği: yükleme yapmaz, o videonun zamanlamasını kaldırıp gizli bırakır (yalnız kanal + gizle yeter)
  linkler     yükleme yapmaz; yayındaki açıklamalarda uygulama adresini günceller:
              {"satir": {video kimliği: yeni satır}, "aranan": eski adres, "kanal_ekle": kanal açıklamasının sonuna eklenecek metin}
  kanal_gorunumu  yükleme yapmaz; {"aciklama": tam metin, "afis": depodaki jpg}: kanal açıklaması ve afişi değişir
Kurallar (video/README.md): çocuklara özel değil, ücretli tanıtım yok, yapay içerik Evet,
kapak s1 karesi, yayın saati prime'dan 1 saat önce, kanal dili dışında metin yok.
Anahtarlar: TR -> YT_REFRESH_TOKEN (secret). EN -> Supabase yt_channel_tokens (youtube-yetki işi yazar).
"""
import json, os, sys, time, urllib.parse, urllib.request, urllib.error
from datetime import datetime, timezone

RAW = "https://raw.githubusercontent.com/ramazannsavrann-jpg/ai-saasavran/videolar/"
KANAL = {"tr": "UCHL4sdkEenxkpuP4_Hq1RZw", "en": "UCJ3mA2nPzsinfO9MgccFtdA"}
API = "https://www.googleapis.com/youtube/v3"


def refresh_token(kanal):
    if kanal == "tr":
        return os.environ["YT_REFRESH_TOKEN"]
    url = os.environ["SUPABASE_URL"].rstrip("/") + "/rest/v1/yt_channel_tokens?select=refresh_token&channel=eq." + kanal
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    req = urllib.request.Request(url, headers={"apikey": key, "Authorization": f"Bearer {key}"})
    rows = json.load(urllib.request.urlopen(req))
    if not rows:
        sys.exit(f"HATA: '{kanal}' kanalı için izin yok. Önce youtube-yetki işini çalıştırın.")
    return rows[0]["refresh_token"]


def access_token(kanal):
    data = urllib.parse.urlencode({
        "client_id": os.environ["YT_CLIENT_ID"], "client_secret": os.environ["YT_CLIENT_SECRET"],
        "refresh_token": refresh_token(kanal), "grant_type": "refresh_token"}).encode()
    return json.load(urllib.request.urlopen("https://oauth2.googleapis.com/token", data))["access_token"]


def istek(tok, method, url, body=None, ctype="application/json", raw=None, zorunlu=True):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    req = urllib.request.Request(url, method=method, data=data,
                                 headers={"Authorization": f"Bearer {tok}", "Content-Type": ctype})
    try:
        r = urllib.request.urlopen(req, timeout=600)
        txt = r.read().decode()
        return r, (json.loads(txt) if txt else {})
    except urllib.error.HTTPError as e:
        msg = f"HATA {e.code} {method} {url.split('?')[0]}: {e.read().decode()[:500]}"
        if zorunlu: sys.exit(msg)
        print("UYARI (zorunlu değil) " + msg); return None, {}


def indir(yol):
    # YouTube'a dokunmadan önceki indirme: geçici hatada (26 Aralık'ta 503) yeniden denemek güvenli.
    for t in range(5):
        try:
            with urllib.request.urlopen(RAW + yol, timeout=300) as r:
                return r.read()
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if t == 4 or getattr(e, "code", 500) == 404: raise
            print(f"indirme tekrar deneniyor ({e})"); time.sleep(20 * (t + 1))


def kapak_koy(tok, vid, kapak):
    r, _ = istek(tok, "POST", f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}&uploadType=media",
                 raw=kapak, ctype="image/jpeg", zorunlu=False)
    if r is None:
        sys.exit(f"KAPAK KONAMADI {vid}: iş dosyasına \"video_id\": \"{vid}\" ekleyip kota açılınca (11:00 TSİ) yeniden çalıştırın ya da Studio'dan koyun.")
    print("kapak yüklendi")


def gizle(tok, kanal, vid):
    url = f"{API}/videos?part=snippet,status&id={vid}"
    v = (istek(tok, "GET", url)[1].get("items") or [None])[0]
    if not v or v["snippet"]["channelId"] != KANAL[kanal]:
        sys.exit(f"HATA: {vid} {kanal} kanalında bulunamadı")
    st = v["status"]
    if st["privacyStatus"] == "public":
        sys.exit(f"HATA: {vid} zaten herkese açık, dokunulmadı")
    yeni = {k: st[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia") if k in st}
    # YouTube, publishAt boş gönderilince eski zamanı koruyor; "liste dışı"na alıp gizliye dönmek zamanlamayı siler
    # her adımdan sonra durum okunup doğrulanır: YouTube değişikliği birkaç saniye geç gösterebiliyor
    for g in (("unlisted", "private") if st.get("publishAt") else ("private",)):
        for _ in range(6):
            istek(tok, "PUT", f"{API}/videos?part=status", {"id": vid, "status": {**yeni, "privacyStatus": g}})
            time.sleep(8)
            son = istek(tok, "GET", url)[1]["items"][0]["status"]
            if son["privacyStatus"] == g and not son.get("publishAt"):
                break
    print(f"SONUÇ {vid}: {son['privacyStatus']}, yayın zamanı: {son.get('publishAt', 'yok')}")
    if son["privacyStatus"] != "private" or son.get("publishAt"):
        sys.exit("HATA: zamanlama kalkmadı")


def linkler(tok, kanal, j):
    """Açıklamada 'aranan' geçen tek satırı yenisiyle değiştirir; kanal açıklamasına metin ekler. Yeniden çalıştırmak zararsız."""
    hata = []
    for vid, satir in j.get("satir", {}).items():
        v = (istek(tok, "GET", f"{API}/videos?part=snippet&id={vid}")[1].get("items") or [None])[0]
        if not v or v["snippet"]["channelId"] != KANAL[kanal]:
            hata.append(f"{vid}: {kanal} kanalında yok"); continue
        sn = v["snippet"]; ls = sn["description"].split("\n"); yer = [i for i, x in enumerate(ls) if j["aranan"] in x]
        if len(yer) != 1:
            hata.append(f"{vid}: '{j['aranan']}' {len(yer)} satırda"); continue
        if ls[yer[0]] == satir:
            print(f"{vid}: zaten güncel"); continue
        ls[yer[0]] = satir
        yeni = {k: sn[k] for k in ("title", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage") if k in sn}
        istek(tok, "PUT", f"{API}/videos?part=snippet", {"id": vid, "snippet": {**yeni, "description": "\n".join(ls)}})
        time.sleep(4)
        son = istek(tok, "GET", f"{API}/videos?part=snippet&id={vid}")[1]["items"][0]["snippet"]
        print(f"SONUÇ {vid}: {'TAMAM' if satir in son['description'] else 'GÖRÜNMÜYOR'} | {son['title'][:60]}")
        if satir not in son["description"]: hata.append(f"{vid}: doğrulanamadı")
    if j.get("kanal_ekle"):
        k = istek(tok, "GET", f"{API}/channels?part=brandingSettings&mine=true")[1]["items"][0]
        if k["id"] != KANAL[kanal]:
            sys.exit(f"HATA: anahtar {k['id']} kanalına ait, beklenen {KANAL[kanal]}")
        bs = k["brandingSettings"]; ac = bs["channel"].get("description", "")
        if j["kanal_ekle"] in ac:
            print("kanal açıklaması zaten güncel")
        elif len(ac) + len(j["kanal_ekle"]) + 2 > 1000:
            hata.append(f"kanal açıklaması 1000 karakteri aşıyor ({len(ac)})")
        else:
            bs["channel"]["description"] = ac.rstrip() + "\n\n" + j["kanal_ekle"]
            istek(tok, "PUT", f"{API}/channels?part=brandingSettings", {"id": k["id"], "brandingSettings": {"channel": bs["channel"]}})
            print("SONUÇ kanal açıklaması güncellendi")
    if hata:
        sys.exit("HATA: " + "; ".join(hata))


def kanal_gorunumu(tok, kanal, j):
    """Kanal açıklamasını (tam metin) ve afişini (depodaki jpg, 2560x1440) değiştirir."""
    k = istek(tok, "GET", f"{API}/channels?part=brandingSettings&mine=true")[1]["items"][0]
    if k["id"] != KANAL[kanal]:
        sys.exit(f"HATA: anahtar {k['id']} kanalına ait, beklenen {KANAL[kanal]}")
    bs = {x: v for x, v in k["brandingSettings"].items() if x in ("channel", "image")}
    if len(j["aciklama"]) > 1000:
        sys.exit("HATA: kanal açıklaması 1000 karakteri aşıyor")
    print("ESKİ AÇIKLAMA: " + json.dumps(bs["channel"].get("description", ""), ensure_ascii=False))
    print("ESKİ AFİŞ: " + bs.get("image", {}).get("bannerExternalUrl", "yok"))
    bs["channel"]["description"] = j["aciklama"]
    afis = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), j["afis"]), "rb").read()
    _, b = istek(tok, "POST", "https://www.googleapis.com/upload/youtube/v3/channelBanners/insert?uploadType=media", raw=afis, ctype="image/jpeg")
    bs.setdefault("image", {})["bannerExternalUrl"] = b["url"]
    istek(tok, "PUT", f"{API}/channels?part=brandingSettings", {"id": k["id"], "brandingSettings": bs})
    time.sleep(5)
    y = istek(tok, "GET", f"{API}/channels?part=brandingSettings&mine=true")[1]["items"][0]["brandingSettings"]
    tamam = y["channel"].get("description", "").strip() == j["aciklama"].strip()
    print(f"SONUÇ {kanal}: açıklama {'TAMAM' if tamam else 'FARKLI'}, afiş {y.get('image', {}).get('bannerExternalUrl', 'yok')}")


def main(is_dosyasi):
    j = json.load(open(is_dosyasi, encoding="utf-8"))
    kanal = j["kanal"]
    if j.get("gizle"):  # hatalı/eski video: zamanlaması kalkar, gizli kalır (silinmez); herkese açık videoya dokunmaz
        gizle(access_token(kanal), kanal, j["gizle"]); return
    if j.get("kanal_gorunumu"):
        kanal_gorunumu(access_token(kanal), kanal, j["kanal_gorunumu"]); return
    if j.get("linkler"):
        linkler(access_token(kanal), kanal, j["linkler"]); return
    if j.get("ertele"):  # birden çok video: yayın zamanını ileri tarihe alır (gizli kalır, silinmez)
        tok = access_token(kanal)
        for vid in j["ertele"]:
            url = f"{API}/videos?part=status&id={vid}"
            st = istek(tok, "GET", url)[1]["items"][0]["status"]
            yeni = {k: st[k] for k in ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids", "containsSyntheticMedia") if k in st}
            istek(tok, "PUT", f"{API}/videos?part=status", {"id": vid, "status": {**yeni, "privacyStatus": "private", "publishAt": j["zaman"]}}, zorunlu=False)
            time.sleep(3)
            son = istek(tok, "GET", url)[1]["items"][0]["status"]
            print(f"SONUÇ {vid}: {son['privacyStatus']}, yayın zamanı: {son.get('publishAt', 'yok')}")
        return
    for k in ("video", "kapak", "baslik", "aciklama", "dil", "yayin"):
        if not j.get(k):
            sys.exit(f"HATA: iş dosyasında '{k}' yok")
    if len(j["baslik"]) > 100:
        sys.exit("HATA: başlık 100 karakteri aşıyor")
    yayin = datetime.fromisoformat(j["yayin"])
    if yayin <= datetime.now(timezone.utc) and not j.get("video_id"):
        sys.exit(f"HATA: yayın zamanı geçmişte: {j['yayin']}")
    tok = access_token(kanal)
    if j.get("video_id"):  # yalnız kapak (ör. kota dolup kapak konamadıysa ertesi gün)
        kapak_koy(tok, j["video_id"], indir(j["kapak"])); return

    # Doğru kanal mı? (yanlış kanala yükleme olmasın)
    _, ch = istek(tok, "GET", f"{API}/channels?part=id&mine=true")
    cid = (ch.get("items") or [{}])[0].get("id")
    if cid != KANAL[kanal]:
        sys.exit(f"HATA: anahtar {cid} kanalına ait, beklenen {KANAL[kanal]} ({kanal}). Yükleme yapılmadı.")

    video = indir(j["video"])
    kapak = indir(j["kapak"])
    print(f"video {len(video)//1024} KB, kapak {len(kapak)//1024} KB")

    meta = {
        "snippet": {"title": j["baslik"], "description": j["aciklama"], "tags": j.get("etiketler", []),
                    "categoryId": str(j.get("kategori", 28)), "defaultLanguage": j["dil"],
                    "defaultAudioLanguage": j["dil"]},
        "status": {"privacyStatus": "private", "publishAt": yayin.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                   "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True},
    }
    r, _ = istek(tok, "POST", "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
                 meta, ctype="application/json; charset=UTF-8")
    yer = r.headers["Location"]
    _, v = istek(tok, "PUT", yer, raw=video, ctype="video/mp4")
    vid = v["id"]
    print(f"YÜKLENDİ {vid} ({kanal}) yayın {j['yayin']}")

    # Kapak önce (21 Kasım: kota ücretli tanıtım adımında dolunca kapak hiç konmadı)
    kapak_koy(tok, vid, kapak)
    # Ücretli tanıtım yok (varsayılan zaten "yok"; kota dolarsa yükleme bozulmasın)
    istek(tok, "PUT", f"{API}/videos?part=paidProductPlacementDetails",
          {"id": vid, "paidProductPlacementDetails": {"hasPaidProductPlacement": False}}, zorunlu=False)
    for pl in j.get("listeler", []):
        istek(tok, "POST", f"{API}/playlistItems?part=snippet",
              {"snippet": {"playlistId": pl, "resourceId": {"kind": "youtube#video", "videoId": vid}}}, zorunlu=False)
        print(f"listeye eklendi {pl}")
    print(f"TAMAM https://youtube.com/shorts/{vid}")


if __name__ == "__main__":
    main(sys.argv[1])
