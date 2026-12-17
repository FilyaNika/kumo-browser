#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
: "${sdk:?Set ANDROID_HOME to the Android SDK directory}"
bt="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
mkdir -p out
dir="$(mktemp -d)"
trap 'rm -rf "$dir"' EXIT
cp -R assets "$dir/assets"
node mobile.cjs "$dir/assets/start.html"
node theme.cjs > "$dir/assets/theme.js"
mkdir "$dir/classes" "$dir/dex"
"$bt/aapt2" compile --dir res -o "$dir/res.zip"
"$bt/aapt2" link -I "$jar" -o "$dir/app.apk" --manifest AndroidManifest.xml -A "$dir/assets" "$dir/res.zip"
javac -source 8 -target 8 -encoding UTF-8 -classpath "$jar" -d "$dir/classes" src/app/kumoflow/mobile/*.java
"$bt/d8" --lib "$jar" --min-api 26 --output "$dir/dex" "$dir"/classes/app/kumoflow/mobile/*.class
(cd "$dir/dex" && zip -q ../app.apk classes.dex)
"$bt/zipalign" -f -P 16 4 "$dir/app.apk" "$dir/aligned.apk"
if [[ -z "${KUMO_KEYSTORE:-}" ]]; then
 KUMO_KEYSTORE="$HOME/.android/kumo-debug.jks"
 mkdir -p "$HOME/.android"
 export KUMO_STORE_PASS=android
 if [[ ! -f "$KUMO_KEYSTORE" ]]; then
  keytool -genkeypair -keystore "$KUMO_KEYSTORE" -alias androiddebugkey -storepass:env KUMO_STORE_PASS -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Kumo Debug"
 fi
fi
"$bt/apksigner" sign --ks "$KUMO_KEYSTORE" --ks-pass env:KUMO_STORE_PASS --out out/KumoFlow.apk "$dir/aligned.apk"
"$bt/apksigner" verify --verbose out/KumoFlow.apk
