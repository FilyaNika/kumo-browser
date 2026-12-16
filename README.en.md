<div align="center">

<img src="build/mark.png" width="82" alt="Kumo Flow">

# Kumo Flow

A black new tab with a moving cloud of 9,860 points, a dot clock and search shortcuts.

[Русский](README.md)　·　[Release files](docs/downloads.md)　·　[Privacy](PRIVACY.md)

[![Windows x64  ·  EXE](docs/get-windows.svg)][windows] [![Linux Debian  ·  DEB](docs/get-linux.svg)][linux] [![Android 8+  ·  APK](docs/get-android.svg)][android] [![Chrome Desktop  ·  ZIP](docs/get-chrome.svg)][chrome]

[Linux archive][tar]　·　[Android ZIP][androidzip]　·　[HTML demo 1.3][preview]　·　[SHA-256][hashes]

</div>

## Choose your edition

- **[Linux 1.6][linux]** uses a separate profile with native system Chromium 120+. The Debian package includes an app menu entry. The [archive][tar] is for other distributions with a native Chromium package. Snap and Flatpak are unsupported.
- **[Android 1.6][android]** uses Android System WebView on Android 8+. Chrome extensions are unavailable. This test-signed build installs as **Kumo AMOLED** alongside 1.3. Keep your old app to retain its data. There is no automatic migration.
- **[Windows 1.5][windows]** includes Chromium 159, a dedicated profile and a desktop shortcut. The installer is unsigned and there are no automatic updates.
- **[Chrome 1.5][chrome]** replaces the desktop new tab and adds a side panel. Chrome keeps its own window theme.

## Inside Kumo

The search theme applies black backgrounds to supported results pages while leaving images in color. Some site elements and Chromium controls may stay gray. Pause the cloud or use Focus to hide the clock and shortcuts.

![Focus mode in the earlier 1.3 interface](docs/flow.gif)

Press Enter for your default engine, or try `!yt jazz`, `!gh rust` and `!wiki aurora`. The star lens opens Google AI Mode where available. Voice and image search depend on your device and provider.

On desktop, keep the side panel open to listen to a local playlist while switching tabs. On Android, tap the note to select a track and tap again for controls. The other shortcuts open system downloads and your saved sites.

[android]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Android.apk
[windows]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/Kumo-Chromium-Setup-x64.exe
[chrome]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Chrome.zip
[androidzip]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Android.zip
[preview]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Preview.html
[hashes]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/SHA256SUMS.txt
[linux]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Linux.deb
[tar]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Linux.tar.gz
