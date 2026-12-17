#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
(cd kumo && node prepare.cjs)
mkdir -p assets
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
pkg="$stage/pkg"
app="$pkg/usr/lib/kumo-flow"
mkdir -p "$pkg"/{DEBIAN,usr/bin,usr/share/applications} "$app"
cp -R kumo/extension kumo/amoled "$app/"
install -m755 linux/kumo-flow "$app/"
install -m644 chrome/icon.png "$app/kumo-flow.png"
tar -C "$pkg/usr/lib" -czf assets/KumoFlow-Linux.tar.gz kumo-flow
ln -s ../lib/kumo-flow/kumo-flow "$pkg/usr/bin/kumo-flow"
install -Dm644 chrome/icon.png "$pkg/usr/share/icons/hicolor/128x128/apps/kumo-flow.png"
cat > "$pkg/usr/share/applications/kumo-flow.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Kumo Browser
Exec=/usr/bin/kumo-flow
Icon=kumo-flow
StartupWMClass=KumoFlow
Categories=Network;WebBrowser;
Terminal=false
EOF
cat > "$pkg/DEBIAN/control" <<'EOF'
Package: kumo-flow
Version: 1.10.0
Architecture: all
Depends: chromium (>= 120), bash
Maintainer: Kumo Flow <FilyaNika@users.noreply.github.com>
Description: Kumo Browser desktop profile and new tab for Chromium
EOF
dpkg-deb --root-owner-group --build "$pkg" assets/KumoFlow-Linux.deb
(cd kumo/extension && zip -qr ../../assets/KumoFlow-Chrome.zip .)
