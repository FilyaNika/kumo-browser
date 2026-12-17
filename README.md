<div align="center">

<img src="build/mark.png" width="82" alt="Kumo Browser">

# Kumo Browser

Чёрная стартовая страница, живое облако из 9 860 точек и поиск с короткими командами.

[English](README.en.md)　·　[Что нового в 1.10](CHANGELOG.md)　·　[Конфиденциальность](PRIVACY.md)

[![Windows x64  ·  EXE](docs/get-windows.svg)][windows] [![Linux Debian  ·  DEB](docs/get-linux.svg)][linux] [![Android 8+  ·  APK](docs/get-android.svg)][android] [![Chrome Desktop  ·  ZIP](docs/get-chrome.svg)][chrome]

[Linux в TAR.GZ][tar]　·　[Android в ZIP][androidzip]　·　[SHA-256][hashes]

</div>

## Kumo Browser 1.10

- **Продолжить на телефоне.** На ПК откройте «Музыка» и нажмите «Продолжить на телефоне · QR». Для обычного ролика YouTube код содержит позицию просмотра на момент создания. Наведите камеру телефона на код или скопируйте ссылку. Для других сайтов передаётся обычный адрес.
- **Погода из точек.** Нажмите на значок справа от часов и выберите город. Виджет показывает температуру и погодные условия. Для смены города нажмите на температуру. Геолокация устройства не нужна.
- **Windows, Linux и Chrome.** Пульт для SoundCloud, Spotify, YouTube и YouTube Music. Выбор вкладки, пауза, перемотка и переключение треков зависят от сайта. Для Spotify может понадобиться Widevine.
- **Android.** Нажмите ноту, введите исполнителя или трек и выберите сервис. Поиск откроется в приложении или браузере. В меню страницы доступна кнопка «Поделиться ссылкой». Для обычных роликов YouTube Kumo попробует добавить текущую позицию. Исправлен конфликт выбора фото для Lens и аудиофайлов.

## Что выбрать

| Платформа | Что входит |
| --- | --- |
| [Windows x64][windows] | Установщик 1.10 с Chromium 159, отдельным профилем и ярлыком Kumo Browser. Без подписи издателя и автообновления. |
| [Linux][linux] | Kumo 1.10 запускает системный Chromium с отдельным профилем. Пакет Debian добавляет ярлык в меню приложений. Для других дистрибутивов есть [архив][tar]. Нужен обычный Chromium 120+ без Snap и Flatpak. |
| [Android 8+][android] | Kumo Browser 1.10 на системном WebView. Вкладки, закладки, поиск по фото и музыкальный поиск. Расширения Chrome недоступны. |
| [Chrome для ПК][chrome] | Расширение Kumo 1.10 для новой вкладки с боковой панелью. Рамка окна и адресная строка сохраняют тему Chrome. |

> **Android 8+.** Сборка подписана тестовым ключом и устанавливается рядом с предыдущими версиями, включая 1.6.2. История, закладки и входы остаются в старом приложении. Не удаляйте его, если эти данные нужны.

**Windows.** Перед обновлением закройте все окна Kumo. После установки открывайте **Kumo Browser** с рабочего стола или из меню «Пуск». Если на панели задач закреплён старый ярлык, открепите его и закрепите новый ярлык с рабочего стола.

## Музыка и быстрый доступ

На новой вкладке нажмите значок настроек внизу слева и выберите **Музыка**. Выберите SoundCloud, Spotify, YouTube или YouTube Music. Введите название трека, имя исполнителя или ссылку на выбранный сервис. Запустите музыку на сайте и оставьте его вкладку открытой. Панель можно закрыть.

Если открыто несколько вкладок сервиса, выберите нужную в списке. Доступность паузы, перехода к соседним трекам и перемотки зависит от сайта. Если кнопки недоступны, перейдите к вкладке сервиса. Может потребоваться вход. Для защищённых треков Spotify нужен Widevine, который не входит в установщик. [Справка Spotify](https://support.spotify.com/us/article/web-player-help/)

На Android для поиска музыки нажмите ноту и выберите сервис. Чтобы отправить страницу, откройте меню и нажмите «Поделиться ссылкой».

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
