<div align="center">

<img src="build/mark.png" width="82" alt="Kumo Browser">

# Kumo Browser

Чёрная стартовая страница, живое облако из 9 860 точек и поиск с короткими командами.

[English](README.en.md)　·　[Что нового в 1.9](CHANGELOG.md)　·　[Конфиденциальность](PRIVACY.md)

[![Windows x64  ·  EXE](docs/get-windows.svg)][windows] [![Linux Debian  ·  DEB](docs/get-linux.svg)][linux] [![Android 8+  ·  APK](docs/get-android.svg)][android] [![Chrome Desktop  ·  ZIP](docs/get-chrome.svg)][chrome]

[Linux в TAR.GZ][tar]　·　[Android в ZIP][androidzip]　·　[SHA-256][hashes]

</div>

**Windows 1.9** · [Как пользоваться новыми функциями](docs/windows-1.9.md)

В Windows теперь одна чёрная панель инструментов и пульт для четырёх музыкальных сервисов. Нажмите **Ctrl + K** на новой вкладке для поиска по вкладкам и закладкам. В боковой панели можно разместить два окна рядом, включить «Фокус» на 25 минут или передать ссылку на телефон по QR-коду.

## Что выбрать

| Платформа | Что входит |
| --- | --- |
| [Windows x64][windows] | Установщик 1.9 с Chromium 159, отдельным профилем и ярлыком Kumo Browser. Без подписи издателя и автообновления. |
| [Linux][linux] | Kumo 1.6 запускает системный Chromium с отдельным профилем. Пакет Debian добавляет ярлык в меню приложений. Для других дистрибутивов есть [архив][tar]. Нужен обычный Chromium 120+ без Snap и Flatpak. |
| [Android 8+][android] | Kumo Browser 1.6.2 на системном WebView. Вкладки, закладки, поиск по фото и плеер. Расширения Chrome недоступны. |
| [Chrome для ПК][chrome] | Расширение Kumo 1.5 для новой вкладки с боковой панелью. Рамка окна и адресная строка сохраняют тему Chrome. |

> **Если у вас Kumo 1.3, 1.6 или 1.6.1 на Android**, сохраните старое приложение. У новой тестовой сборки другая подпись и отдельный значок **Kumo Browser**. История, закладки и входы на сайты остаются в старом приложении.

**Windows.** Перед обновлением закройте все окна Kumo. После установки открывайте **Kumo Browser** с рабочего стола или из меню «Пуск». Если на панели задач закреплён старый ярлык, открепите его и закрепите новый ярлык с рабочего стола.

## Музыка и быстрый доступ

На новой вкладке нажмите значок настроек внизу слева и выберите **Музыка**. Выберите SoundCloud, Spotify, YouTube или YouTube Music. Введите название трека, имя исполнителя или ссылку на выбранный сервис. Запустите музыку на сайте и оставьте его вкладку открытой. Панель можно закрыть.

Если открыто несколько вкладок сервиса, выберите нужную в списке. Доступность паузы, перехода к соседним трекам и перемотки зависит от сайта. Если кнопки недоступны, перейдите к вкладке сервиса. Может потребоваться вход. Для защищённых треков Spotify нужен Widevine, который не входит в установщик. [Справка Spotify](https://support.spotify.com/us/article/web-player-help/)

На Android нажмите ноту внизу экрана и выберите один аудиофайл. Повторное нажатие открывает паузу, смену трека и остановку. Рядом находятся системные загрузки и список быстрых сайтов.

## Оформление поиска

«Единая тема поиска» делает фон поддерживаемых страниц чёрным и сохраняет цвета фотографий. Оформление можно выключить в настройках Kumo. Некоторые элементы сайтов и адресная строка Chromium могут оставаться серыми.

Поставьте облако на паузу, скройте волну или включите «Фокус», чтобы убрать часы и ярлыки.

![Облако и режим «Фокус»](docs/flow.gif)

## Три способа начать поиск

| Кнопка | Действие |
| --- | --- |
| Лупа со звёздочкой | Открывает режим ИИ Google с вопросом или с пустой строкой. Доступность зависит от Google. |
| Микрофон | Запускает диктовку. Текст остаётся в строке, чтобы его можно было проверить. |
| Объектив | На Android доступны камера, галерея, Google Lens и веб-поиск. На ПК открываются Google Картинки. |

**Enter** запускает обычный поиск. На выбор есть Google, Яндекс, DuckDuckGo, Bing, Brave, Ecosia, YouTube, GitHub и Wikipedia. Короткие команды работают для одного запроса и сохраняют ваш основной поисковик.

| Запрос | Результат |
| --- | --- |
| `!yt jazz in tokyo` | Видео на YouTube |
| `!wiki полярное сияние` | Статьи в Wikipedia |
| `!gh rust graphics` | Проекты на GitHub |
| `!d ночное небо` | Результаты DuckDuckGo |

## Галерея

Иллюстрации версии 1.3. В текущей версии панель инструментов обновлена.

<div align="center">
<img src="docs/mobile.png" width="31%" alt="Мобильная стартовая страница">
<img src="docs/engines.png" width="31%" alt="Выбор поисковой системы">
<img src="docs/lens-android.png" width="31%" alt="Поиск по изображению">
</div>

[Все файлы релиза](docs/downloads.md) · [Релиз на GitHub](https://github.com/FilyaNika/kumo-browser/releases)

[android]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Android.apk
[windows]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/Kumo-Chromium-Setup-x64.exe
[chrome]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Chrome.zip
[androidzip]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Android.zip
[hashes]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/SHA256SUMS.txt
[linux]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Linux.deb
[tar]: https://github.com/FilyaNika/kumo-browser/releases/latest/download/KumoFlow-Linux.tar.gz
