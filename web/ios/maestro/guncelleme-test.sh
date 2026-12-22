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
echo 5 > "$T/aktif"; python3 web/ios/maestro/guncelleme-sunucu.py "$T" > "$T/sunucu.log" 2>&1 & S=$!; trap 'cat "$T/sunucu.log"; kill $S' EXIT
xcrun simctl terminate "$UDID" com.aisaasavran.app || true; xcrun simctl uninstall "$UDID" com.aisaasavran.app; xcrun simctl install "$UDID" "$RUNNER_TEMP/dd/Build/Products/Debug-iphonesimulator/App.app"
gor() { printf 'appId: com.aisaasavran.app\n---\n%s\n- extendedWaitUntil: { visible: "%s", timeout: 90000 }\n- takeScreenshot: %s\n' "$3" "$1" "$2" > "$T/a.yaml"; (cd ekran && maestro --device "$UDID" test "$T/a.yaml"); }
arka() { xcrun simctl launch "$UDID" com.apple.Preferences >/dev/null; sleep 6; xcrun simctl launch "$UDID" com.aisaasavran.app >/dev/null; sleep 5; }
xcrun simctl launch "$UDID" com.aisaasavran.app; sleep 15
gor "Do AIs recommend your business.*" 10-ilk '- tapOn: "I agree, continue"'
sleep 10; arka
gor "UPDATE FIVE WORKS" 11-guncellendi ''
echo 6 > "$T/aktif"; xcrun simctl terminate "$UDID" com.aisaasavran.app; xcrun simctl launch "$UDID" com.aisaasavran.app; sleep 20; arka; xcrun simctl io "$UDID" screenshot ekran/12-bozuk-an.png; sleep 20
grep -q "zip=6" "$T/sunucu.log" || { echo "Bozuk paket hiç indirilmedi; geri dönüş denenmedi"; exit 1; }
gor "UPDATE FIVE WORKS" 13-geri-dondu ''
echo "Güncelleme uygulandı, bozuk paketten geri dönüldü"
