"""App Store Connect'te uygulama kimliğini (com.aisaasavran.app) hazırlar: yoksa oluşturur, "Apple ile giriş" yeteneğini açar.
Zaten hazırsa bir şey yapmaz. Anahtar: ASC_KEY_P8 (App Store Connect API anahtarı, Savran Arazi Takip ile aynı hesap anahtarı).
Bildirim (push) yeteneği açılmaz: ilk iPhone sürümünde bildirim yok.
"""
import os, time
import jwt, requests

BUNDLE = "com.aisaasavran.app"
ASC = "https://api.appstoreconnect.apple.com/v1"


def token():
    with open(os.environ["ASC_KEY_PATH"]) as f:
        key = f.read()
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                      key, algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})


def asc(method, path, body=None):
    r = requests.request(method, ASC + path, json=body,
                         headers={"Authorization": f"Bearer {token()}", "Content-Type": "application/json"})
    if r.status_code >= 300:
        print(f"ASC {method} {path} -> {r.status_code}: {r.text[:600]}", flush=True)
        r.raise_for_status()
    return r.json() if r.text else {}


found = [b for b in asc("GET", f"/bundleIds?filter[identifier]={BUNDLE}")["data"] if b["attributes"]["identifier"] == BUNDLE]
if found:
    bid = found[0]["id"]
else:
    bid = asc("POST", "/bundleIds", {"data": {"type": "bundleIds", "attributes": {
        "identifier": BUNDLE, "name": "AI SaaSavran", "platform": "IOS"}}})["data"]["id"]
    print("Uygulama kimliği oluşturuldu:", BUNDLE, flush=True)
have = {c["attributes"]["capabilityType"] for c in asc("GET", f"/bundleIds/{bid}/bundleIdCapabilities")["data"]}
print("Açık yetenekler:", sorted(have), flush=True)
if "APPLE_ID_AUTH" not in have:
    asc("POST", "/bundleIdCapabilities", {"data": {"type": "bundleIdCapabilities", "attributes": {
        "capabilityType": "APPLE_ID_AUTH",
        "settings": [{"key": "APPLE_ID_AUTH_APP_CONSENT", "options": [{"key": "PRIMARY_APP_CONSENT"}]}]},
        "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": bid}}}}})
    print("Açıldı: APPLE_ID_AUTH (Apple ile giriş)", flush=True)
