#!/usr/bin/env bash
# Simülatörde uygulama içi güncelleme: 5 numaralı iyi paket uygulanmalı; 6 numaralı bozuk paket açılamayınca 5'e geri dönülmeli.
set -euo pipefail
K="$PWD"; T="$RUNNER_TEMP/gunc"; mkdir -p "$T" "$K/ekran"; export PATH="$PATH:$HOME/.maestro/bin" MAESTRO_CLI_NO_ANALYTICS=1 MAESTRO_DRIVER_STARTUP_TIMEOUT=300000
UDID=$(xcrun simctl list devices booted -j | python3 -c "import json,sys;print([x['udid'] for v in json.load(sys.stdin)['devices'].values() for x in v][0])")
export VITE_GUNCELLEME_URL="http://localhost:8099/u" VITE_GUNCELLEME_BEKLE=0
cd web
PAKET_NO=5 npm run build:mobile >/dev/null; grep -rl "Do AIs recommend your business" dist-mobile/assets | xargs sed -i '' 's/Do AIs recommend your business?/UPDATE FIVE WORKS/g'
(cd dist-mobile && zip -qr "$T/5.zip" .)
rm -rf "$T/b"; mkdir "$T/b"; echo '<!doctype html><html><body>bozuk paket</body></html>' > "$T/b/index.html"; (cd "$T/b" && zip -qr "$T/6.zip" .)
PAKET_NO=0 npm run build:mobile >/dev/null; npx cap sync ios >/dev/null
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity:NSAllowsLocalNetworking bool true" ios/App/App/Info.plist # yalnız bu test derlemesinde
# Eklenti http adresini reddeder (httpsOnly; gerçek uygulamada açık kalır). Yerel test sunucusu http olduğu için yalnız burada kapatılır.
python3 -c "import json;p='ios/App/App/capacitor.config.json';c=json.load(open(p));c['plugins']['CapacitorUpdater']['httpsOnly']=False;json.dump(c,open(p,'w'))"
cd ios/App; xcodebuild -project App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath "$RUNNER_TEMP/dd" CODE_SIGNING_ALLOWED=NO build | tail -3; cd "$K"
echo 5 > "$T/aktif"; python3 web/ios/maestro/guncelleme-sunucu.py "$T" > "$T/sunucu.log" 2>&1 & S=$!
bitir() { r=$?; cat "$T/sunucu.log" || true; [ $r = 0 ] || { xcrun simctl io "$UDID" screenshot "$K/ekran/99-hata.png"; xcrun simctl spawn "$UDID" log show --last 6m --style compact --predicate 'process == "App"' | grep -iE "capgo|updater|guncel|download" | tail -60; } || true; kill $S; exit $r; }
trap bitir EXIT
for i in $(seq 1 60); do curl -sf http://localhost:8099/u >/dev/null && break; sleep 2; done; curl -sf http://localhost:8099/u
bekle() { for i in $(seq 1 60); do grep -q "zip=$1" "$T/sunucu.log" && { sleep 10; return 0; }; sleep 3; done; echo "Paket $1 indirilmedi"; return 1; }
A=com.aisaasavran.app; ac() { xcrun simctl launch "$UDID" $A >/dev/null; }
xcrun simctl terminate "$UDID" $A || true; xcrun simctl uninstall "$UDID" $A; xcrun simctl install "$UDID" "$RUNNER_TEMP/dd/Build/Products/Debug-iphonesimulator/App.app"
gor() { printf 'appId: com.aisaasavran.app\n---\n%s\n- extendedWaitUntil: { visible: "%s", timeout: 90000 }\n- takeScreenshot: %s\n' "$3" "$1" "$2" > "$T/a.yaml"; (cd ekran && maestro --device "$UDID" test "$T/a.yaml"); }
ac; gor "Do AIs recommend your business.*" 10-ilk '- tapOn: "I agree, continue"'
bekle 5; gor "Do AIs recommend your business.*" 11-kullanimda-degismedi ''   # indirildi ama kullanım sırasında uygulanmadı
xcrun simctl terminate "$UDID" $A; ac
gor "UPDATE FIVE WORKS" 12-acilista-guncellendi ''
echo 6 > "$T/aktif"; xcrun simctl terminate "$UDID" $A; ac; bekle 6
xcrun simctl launch "$UDID" com.apple.Preferences >/dev/null; sleep 6; ac; sleep 4   # aradan dönüş (bu derlemede bekleme 0): bozuk paket uygulanır
xcrun simctl io "$UDID" screenshot ekran/13-bozuk-an.png; sleep 25
gor "UPDATE FIVE WORKS" 14-geri-dondu ''
echo "Güncelleme açılışta uygulandı, bozuk paketten geri dönüldü"
