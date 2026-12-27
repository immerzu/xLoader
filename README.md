# xLoader

**English 🇬🇧**

Media downloader userscript for X.com/Twitter. Recognized tweet media gets a download button. Supported browsers offer an early Save As dialog for the first medium; other media follow the configured save mode. Supported HLS/broadcast recordings, progress display and a cancel confirmation are included.

**Deutsch 🇩🇪**

Medien-Downloader-Userscript für X.com/Twitter. Bei erkannten Medien erscheint ein Download-Button. Unterstützte Browser öffnen den ersten Speicherdialog frühzeitig; weitere Medien folgen dem eingestellten Modus. Unterstützte HLS-/Broadcast-Aufzeichnungen, Fortschrittsanzeige und eine Abbruchbestätigung sind enthalten.

**Русский 🇷🇺**

Скрипт для загрузки медиа с X.com/Twitter. Для распознанных медиа появляется кнопка загрузки. В поддерживаемых браузерах первый диалог сохранения открывается заранее, остальные файлы сохраняются согласно выбранному режиму. Есть поддержка некоторых HLS/трансляций, прогресс и подтверждение отмены.

---

## Installation / Установка

**English 🇬🇧**
1. Install [Tampermonkey](https://www.tampermonkey.net/) (Chrome/Edge/Firefox).
2. Install the script: open [xLoader.user.js](https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js) — Tampermonkey will offer the installation. (Alternative: clone the repo and import the file via the Tampermonkey dashboard.)
3. Open [x.com](https://x.com) — every tweet with media gets a download button in the action bar.

**Deutsch 🇩🇪**
1. [Tampermonkey](https://www.tampermonkey.net/) installieren (Chrome/Edge/Firefox).
2. Skript installieren: [xLoader.user.js](https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js) öffnen — Tampermonkey bietet die Installation an. (Alternativ: Repo klonen und die Datei im Tampermonkey-Dashboard importieren.)
3. [x.com](https://x.com) öffnen — unter jedem Tweet mit Medien erscheint ein Download-Button in der Aktionsleiste.

**Русский 🇷🇺**
1. Установите [Tampermonkey](https://www.tampermonkey.net/) (Chrome/Edge/Firefox).
2. Установите скрипт: откройте [xLoader.user.js](https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js) — Tampermonkey предложит установку. (Альтернатива: склонируйте репозиторий и импортируйте файл через панель Tampermonkey.)
3. Откройте [x.com](https://x.com) — под каждым твитом с медиа появится кнопка загрузки в панели действий.

## Current development status / Aktueller Entwicklungsstand / Текущее состояние разработки

- **EN:** Review branch `review/robustness-v1.0.68` carries **v1.0.70** (**not yet merged or published**); the latest published version remains **v1.0.67** on `main`. The review line adds adaptive post-container detection (`article, [role="article"], [data-testid="tweet"]`) with a canonical tweet owner for nested structural wrappers versus real quotes, conflict-safe identity validation, logical media deduplication, DOM-poster/API schema fallbacks and diagnostics without script URLs. **268/268 tests in 17 files**; build `215.799 bytes / 4.266 lines`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`; own-profile Playwright smoke test (start log and photo download) passed; Agent A M7 code review confirmed R-A6. Remaining [S]: native save-dialog matrix (Chrome+Yandex), browser counter-check of silent detection and a deeper real-browser performance series; user decision and M8 publication approval pending.
- **DE:** Der Review-Branch `review/robustness-v1.0.68` enthält **v1.0.70** (**noch nicht gemerged oder veröffentlicht**); zuletzt veröffentlicht bleibt **v1.0.67** auf `main`. Die Review-Linie ergänzt adaptive Beitragscontainer-Erkennung (`article, [role="article"], [data-testid="tweet"]`) mit kanonischem Tweet-Besitzer für verschachtelte Struktur-Wrapper gegenüber echten Zitaten, konfliktsichere Identitätsprüfung, logische Medien-Deduplizierung, DOM-Poster-/API-Schema-Fallbacks und Diagnose ohne Skript-URLs. **268/268 Tests in 17 Dateien**; Build `215.799 Bytes / 4.266 Zeilen`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`; Praxis-Smoke-Test im eigenen Playwright-Profil (Startlog und Foto-Download) erfolgreich; Agent-A-M7-Review hat R-A6 bestätigt. Offen [S]: native Speicherdialogmatrix (Chrome+Yandex), Browser-Gegencheck der Stille-Erkennung und tiefere Realbrowser-Performance-Reihe; Nutzerentscheidung und M8-Veröffentlichungsfreigabe ausstehend.
- **RU:** В ветке review `review/robustness-v1.0.68` находится **v1.0.70** (**ещё не объединена и не опубликована**); последней опубликованной остаётся **v1.0.67** в `main`. В review-линию добавлены адаптивное определение контейнеров постов (`article, [role="article"], [data-testid="tweet"]`) с каноническим владельцем твита для вложенных структурных обёрток и настоящих цитат, конфликтобезопасная проверка идентичности, логическая дедупликация медиа, DOM-постеры/резервные схемы API и диагностика без URL скриптов. **268/268 тестов в 17 файлах**; сборка `215.799 байт / 4.266 строк`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`; практический smoke-тест в собственном профиле Playwright (стартовый лог и загрузка фото) пройден; проверка кода Agent A M7 подтвердила R-A6. Остаются [S]: матрица нативных диалогов сохранения (Chrome+Yandex), браузерная проверка определения тишины и более глубокая серия производительности в реальном браузере; решение пользователя и разрешение на публикацию M8 ожидаются.

## Features / Funktionen / Возможности

**English 🇬🇧**
- **Images, videos and GIFs** — one button per tweet; the **"Save as" dialog appears for the first medium** by default (configurable: all media via the Tampermonkey menu).
- **Choose first, download afterwards:** supported Chromium browsers open the first file picker before streaming the media to disk; the proposed extension follows the actual first DOM medium. Further HLS videos use handle streaming while the browser allows a picker; without an active gesture, file handle or via the OPFS/blob fallback, the existing `GM_download`/`<a download>` path is used. Subsequent media retain the first/all save modes.
- **Media resolution:** uses visible DOM media and the rendered/started video player, captures HLS playlists from the performance buffer and evaluates supported progressive/HLS/broadcast candidates. Since X's December 2026 update the old conversation API returns 404 and Syndication returns 403; neither is required any more. Only supported recording formats are assembled; manifests and initialization segments are not standalone videos.
- **Filenames:** default `@{handle}_{id}_{index}.{ext}` (e.g. `@elonmusk_123456789_1.mp4`) — configurable via the Tampermonkey menu: placeholders `{handle}` `{id}` `{index}` `{ext}` `{date}` `{time}` `{type}`.
- **Layout:** the button is cloned from an existing X.com action-bar button, so it adapts perfectly (desktop and mobile).
- **Tampermonkey menu:** toggle "Save as" mode (first medium only / all media), change the filename template and clear the media cache.
- No tracking, no analytics, no remote dependencies.

**Deutsch 🇩🇪**
- **Bilder, Videos und GIFs** — ein Button pro Tweet; der **„Speichern unter“-Dialog erscheint standardmäßig nur für das erste Medium** (umschaltbar über das Tampermonkey-Menü).
- **Erst auswählen, dann herunterladen:** unterstützte Chromium-Browser öffnen die erste Dateiauswahl vor dem Streaming auf die Festplatte; die vorgeschlagene Endung folgt der tatsächlichen ersten DOM-Medienart. Weitere HLS-Videos nutzen Handle-Streaming, solange der Browser einen Dialog zulässt; ohne aktive Benutzeraktion, Datei-Handle oder über den OPFS-/Blob-Fallback greift der bisherige `GM_download`-/`<a download>`-Pfad. Weitere Medien behalten die Speicheroptionen first/all.
- **Medienauflösung:** nutzt sichtbare DOM-Medien und den gerenderten/gestarteten Video-Player, liest HLS-Playlists aus dem Performance-Puffer und prüft unterstützte progressive/HLS-/Broadcast-Kandidaten. Seit dem X-Update im Dezember 2026 liefert die alte conversation-API 404 und Syndication 403; beides wird nicht mehr vorausgesetzt. Nur unterstützte Aufzeichnungen werden zusammengesetzt; Manifeste und Initialisierungssegmente sind keine eigenständigen Videos.
- **Dateinamen:** Standard `@{handle}_{id}_{index}.{ext}` (z. B. `@elonmusk_123456789_1.mp4`) — konfigurierbar über das Tampermonkey-Menü: Platzhalter `{handle}` `{id}` `{index}` `{ext}` `{date}` `{time}` `{type}`.
- **Layout:** Der Button wird aus einem vorhandenen X.com-Aktionsleisten-Button geklont und passt sich damit exakt an (Desktop und mobil).
- **Tampermonkey-Menü:** „Speichern unter“-Modus umschalten (nur erstes Medium / alle Medien), Dateinamen-Muster ändern und Medien-Cache leeren.
- Kein Tracking, keine Analyse, keine externen Abhängigkeiten.

**Русский 🇷🇺**
- **Изображения, видео и GIF** — одна кнопка на твит; по умолчанию диалог «Сохранить как» открывается для первого медиа (настраивается: все медиа через меню Tampermonkey).
- **Сначала выбор файла, затем загрузка:** поддерживаемые Chromium-браузеры открывают первый диалог выбора файла до потоковой записи на диск; предлагаемое расширение соответствует реальному первому медиа в DOM. Последующие HLS-видео используют handle-поток, пока браузер позволяет диалог; без активного действия пользователя, файлового handle или через резервный путь OPFS/Blob применяется прежняя схема `GM_download`/`<a download>`. Для остальных медиа сохраняются режимы first/all.
- **Поиск медиа:** используются видимые медиа из DOM и отрисованный/запущенный видеоплеер, HLS-плейлисты из performance buffer и поддерживаемые progressive/HLS/трансляции. После обновления X в декабре 2026 старый conversation API возвращает 404, а Syndication — 403; они больше не требуются. Собираются только поддерживаемые записи; манифесты и начальные сегменты не являются самостоятельными видео.
- **Имена файлов:** по умолчанию `@{handle}_{id}_{index}.{ext}` (например `@elonmusk_123456789_1.mp4`) — настраивается через меню Tampermonkey: плейсхолдеры `{handle}` `{id}` `{index}` `{ext}` `{date}` `{time}` `{type}`.
- **Макет:** кнопка клонируется из существующей кнопки панели действий X.com и идеально подстраивается (десктоп и мобильные).
- **Меню Tampermonkey:** переключение режима «Сохранить как» (только первое медиа / все), смена шаблона имени файла и очистка кэша медиа.
- Нет аналитики, нет внешних зависимостей, нет сервера.

## How it works / Technik / Как это работает

**English 🇬🇧:** Greasemonkey metadata: `@match https://x.com/*` and `https://twitter.com/*`; grants `GM_download`, `GM_addStyle`, `GM_xmlhttpRequest`, `GM_registerMenuCommand`; `@connect` for `x.com`, `twitter.com`, `pbs.twimg.com`, `video.twimg.com`, `abs.twimg.com`, `pscp.tv`, `cdn.syndication.twimg.com`; `@noframes`, `@run-at document-end`, auto-update via `@updateURL`/`@downloadURL` (raw GitHub `main`). Media resolution uses visible DOM media, the rendered/started video player and HLS playlists from the performance buffer plus supported progressive/HLS/broadcast candidates (the old conversation API returns 404, Syndication currently 403). No external dependencies, no server.

**Deutsch 🇩🇪:** Greasemonkey-Metadaten: `@match https://x.com/*` und `https://twitter.com/*`; Grants `GM_download`, `GM_addStyle`, `GM_xmlhttpRequest`, `GM_registerMenuCommand`; `@connect` für `x.com`, `twitter.com`, `pbs.twimg.com`, `video.twimg.com`, `abs.twimg.com`, `pscp.tv`, `cdn.syndication.twimg.com`; `@noframes`, `@run-at document-end`, Auto-Update via `@updateURL`/`@downloadURL` (raw GitHub `main`). Medienauflösung über sichtbare DOM-Medien, den gerenderten/gestarteten Video-Player und HLS-Playlists aus dem Performance-Puffer sowie unterstützte progressive/HLS-/Broadcast-Kandidaten (die alte conversation-API liefert 404, Syndication derzeit 403). Keine externen Abhängigkeiten, keine Server.

**Русский 🇷🇺:** Метаданные Greasemonkey: `@match https://x.com/*` и `https://twitter.com/*`; гранты `GM_download`, `GM_addStyle`, `GM_xmlhttpRequest`, `GM_registerMenuCommand`; `@connect` для `x.com`, `twitter.com`, `pbs.twimg.com`, `video.twimg.com`, `abs.twimg.com`, `pscp.tv`, `cdn.syndication.twimg.com`; `@noframes`, `@run-at document-end`, автообновление через `@updateURL`/`@downloadURL` (raw GitHub `main`). Медиа определяются по видимому DOM, отрисованному/запущенному видеоплееру и HLS-плейлистам из performance buffer, а также по поддерживаемым progressive/HLS/трансляциям (старый conversation API возвращает 404, Syndication сейчас — 403). Без внешних зависимостей и серверов.

## Version history / Versionshistorie / История версий

**English 🇬🇧:** Latest published version: **v1.0.67** on `main` / Greasy Fork. Current review development on `review/robustness-v1.0.68`: **v1.0.70** (not published) — the full changelog lives in the comment at the top of `xLoader.user.js`.

- **v1.0.70 (review, not published)** — canonical tweet owner separates nested structural wrappers (`article > div[data-testid="tweet"]`) from standalone alternate containers and genuine nested quotes; action bar, media, click, button injection and MutationObserver share the ownership model; R-A6 regression suite 8/8; 268/268 tests.

- **v1.0.69 (review, not published)** — review fixes R-A1–R-A4: logical media identity deduplication with best allowed variant, conflict-safe identity validation (`null`/`unknown` on contradictory signals), DOM merge duplicate elimination, adaptive `article, [role="article"], [data-testid="tweet"]` detection; 260/260 tests.

- **v1.0.68 (review, not published)** — robust action-bar/ID guards, `video[poster]` DOM source, independent API media sources/schemas, diagnostics without script URLs; 243/243 tests.

- **v1.0.67 (published)** — chronological HLS master selection between live buffer and asynchronous observer cache (Resource Timing timestamps, delayed older observations ignored), observed source cache survives performance-buffer loss, audio-track validation rejects incomplete video-only variants with a visible error, relay-based identity and repeatable HLS/audio resolution for reposts, replies and quotes; 225/225 tests, practical Playwright checks with renewed master and buffer loss, native save-dialog matrix open.

- **v1.0.58** — X x-web frontend support (new post/action-bar DOM, quoted media, button survives re-renders), video resolution via the started player and HLS performance playlists, multiple/large HLS downloads via handle streaming or Blob/OPFS + `GM_download` fallback, early picker with the real first DOM medium extension, no silent abort on internal fetch timeouts/foreign `AbortError`s, DOM `.m3u8` treated as MP4/HLS. Includes the local intermediate builds v1.0.50–v1.0.57; 181/181 subtests, practical run 16/16 files without zero-byte files.

- **v1.0.49** — media inside quoted posts are downloadable again: embedded quote articles count towards the visible post; handles are read from absolute status links and `data-href`.

- **v1.0.48** — HLS video downloads work again without the media API: start playback via the Play button, pick the HLS master playlist, assemble fMP4 fragments including segments with several `moof`/`mdat` pairs.

- **v1.0.46** — the download button is never placed in X's video group: a click on a video thumbnail plays the video again instead of starting a download.

- **v1.0.45** — support for X's new frontend: post detection via `article`/`role="article"`, action bar in both layouts, handle/ID from status links, media via the public Syndication API (the old conversation API returns 404).

- **v1.0.43** — a quoted tweet's video player no longer triggers an early `.mp4` picker for the outer post; a mismatched early file choice is discarded and `GM_download` uses the corrected extension, so no empty file is left behind.

- **v1.0.42** — view-independent public tweet metadata fallback, refreshed timeline video URLs after file selection and restored percentage progress for large progressive videos.

- **v1.0.39** — hardened media/HLS integrity and cancellation, fixed nested/quoted media, complete multi-media downloads, and persistent progress across timeline DOM recycling.

- **v1.0.33** — supported HLS/Player-Card/broadcast recordings, MPEG-TS output, progress and confirmed cancellation on a second click.

- **v1.0.26** — save dialog before media transfer; correct streaming startup, timeout handling and completion prevent empty first video files. The user confirmed the fast dialog and both saved videos on Windows.

- **v1.0.25 (local only)** — first file picker before DOM/video merge and media transfer; streaming write with progress, stall watchdog and error cleanup. Existing filenames, multi-media options and `GM_download` fallback remain. The user confirmed the faster dialog in their browser; no automated native dialog timing is claimed.

- **v1.0.24** — download fixes: quoted-tweet handle, recheck without action bar, local API status, shared video resolver, single DOM merge; robust error handling and a 5-minute stall watchdog; clearer `GM_download` errors. Tested: 13/13 fix, 11/11 DOM, 19/19 watchdog tests; portable Chrome and Yandex (Browser API).

- **v1.0.23** — short description localized: German default `@description` (= Greasy Fork script locale `de`) + `@description:en` + `@description:ru` — the script is now findable in the Greasy Fork search under DE/EN/RU (GF language filter; the previous one-line DE/EN/RU mix made it visible only in the German search).
- **v1.0.22** — project move: repository now lives under `F:\001_Coding_Projekte\xLoader` (previously `Downloadhilfe`); all paths/refs (skills, memory, docs) updated accordingly. README: placeholder corrected (`{id}` instead of `{tweetId}`), „How it works“ extended (`@connect`/`@noframes`/`@run-at`/`@updateURL`), new „Development“ section (trilingual). ru-board post: version bumped to v1.0.21.
- **v1.0.21** — DOM-fallback fix: `extractDomMedia` discarded all media of the own tweet (the guard checked the body container `div[data-testid="tweet"]` instead of embedded tweets); DOM fallback and `mergeDomItems` work again.
- **v1.0.20** — short description now trilingual DE/EN/RU in `@description` (`:de`/`:ru` lines removed).
- **v1.0.19** — metadata descriptions unified to the Greasy Fork i18n format (EN + `@description:de` + `@description:ru`).
- **v1.0.18** — trilingual description EN/DE/RU (`@description` + `description.md` for Greasy Fork).
- **v1.0.17** — bilingual description (`@description` EN+DE) for the Greasy Fork script page.
- **v1.0.16** — configurable filename template (Tampermonkey menu, persisted in localStorage).
- **v1.0.15** — article-card images (`card_img`) + multi-media fix: media-based tweet ID, DOM/API merge with dedup, video MP4 resolver (performance buffer).
- **v1.0.12** — fixes: isMediaUrl regression (v1.0.9), GM_download timeout, no token retry on 429, prefetch retry guard, recheck up to 3×, GIF poster → MP4.
- **v1.0.11** — "NaN%" progress fix; progress badge only for videos ≥ 5 MB.
- **v1.0.10** — progress display fixed: badge element, percent computed from `done`/`total`.
- **v1.0.9** — optimizations: guest-token fix, live-token fallback, prefetch retry, progress display, IntersectionObserver prefetch, error messages, metadata.
- **v1.0.8** — live-token retry also with cached token; re-prefetch after cache invalidation.
- **v1.0.7** — Tampermonkey menu (save-as mode, clear cache), robust tweet-ID extraction.
- **v1.0.6** — renamed to "xLoader" (previously "Downloadhilfe").

**Deutsch 🇩🇪:** Neueste veröffentlichte Version: **v1.0.67** auf `main` / Greasy Fork. Aktueller Review-Stand auf `review/robustness-v1.0.68`: **v1.0.70** (nicht veröffentlicht) — der vollständige Changelog steht im Kommentar oben in `xLoader.user.js`.

- **v1.0.70 (Review, nicht veröffentlicht)** — kanonischer Tweet-Besitzer trennt verschachtelte Struktur-Wrapper (`article > div[data-testid="tweet"]`) von eigenständigen Alternativcontainern und echten Zitaten; Aktionsleiste, Medien, Klick, Button-Injektion und MutationObserver nutzen dasselbe Besitzmodell; R-A6-Regressionskorpus 8/8; 268/268 Tests.

- **v1.0.69 (Review, nicht veröffentlicht)** — Review-Fixes R-A1–R-A4: logische Medienidentitäts-Deduplizierung mit bester zulässiger Variante, konfliktsichere Identitätsvalidierung (`null`/`unknown` bei widersprüchlichen Signalen), DOM-Merge-Dublettenbeseitigung, adaptive Erkennung `article, [role="article"], [data-testid="tweet"]`; 260/260 Tests.

- **v1.0.68 (Review, nicht veröffentlicht)** — robuste Aktionsleisten-/ID-Guards, `video[poster]` als DOM-Quelle, unabhängige API-Medienquellen/-Schemas, Diagnose ohne Skript-URLs; 243/243 Tests.

- **v1.0.67 (veröffentlicht)** — chronologische HLS-Master-Auswahl zwischen Live-Puffer und asynchronem Observer-Cache (Resource-Timing-Zeitstempel, verspätete ältere Beobachtungen ignoriert), beobachteter Quellen-Cache überlebt Verlust des Performance-Puffers, Audiospur-Prüfung lehnt unvollständige reine Video-Varianten sichtbar ab, Relay-basierte Identität und wiederholbare HLS-/Audio-Auflösung für Reposts, Antworten und Zitate; 225/225 Tests, praktische Playwright-Prüfungen mit erneuertem Master und Puffer-Verlust, native Speicherdialogmatrix offen.

- **v1.0.58** — Unterstützung für X' x-web-Frontend (neues Post-/Aktionsleisten-DOM, Medien in Zitaten, Button übersteht Re-Renders), Videoauflösung über den gestarteten Player und HLS-Performance-Playlists, mehrere/große HLS-Downloads über Handle-Streaming oder Blob/OPFS- + `GM_download`-Fallback, früher Picker mit der echten ersten DOM-Medienendung, kein stiller Abbruch bei internen Fetch-Timeouts/fremden `AbortError`s, DOM-`.m3u8` als MP4/HLS. Enthält die lokalen Zwischenstände v1.0.50–v1.0.57; 181/181 Subtests, Praxislauf 16/16 Dateien ohne 0-Byte-Dateien.

- **v1.0.49** — Medien in zitierten Posts sind wieder herunterladbar: eingebettete Zitat-Artikel zählen zum sichtbaren Post; Handles kommen auch aus absoluten Status-Links und `data-href`.

- **v1.0.48** — HLS-Videodownloads funktionieren wieder ohne Medien-API: Wiedergabe über den Abspielen-Button starten, HLS-Master-Playlist wählen, fMP4-Fragmente zusammensetzen — auch Segmente mit mehreren `moof`/`mdat`-Paaren.

- **v1.0.46** — der Download-Button landet nie in X' Video-Gruppe: Ein Klick aufs Video-Vorschaubild spielt wieder ab, statt einen Download zu starten.

- **v1.0.45** — Unterstützung für X' neues Frontend: Post-Erkennung über `article`/`role="article"`, Aktionsleiste in beiden Layouts, Handle/ID aus Status-Links, Medien über die öffentliche Syndication-API (die alte Conversation-API liefert 404).

- **v1.0.43** — der Video-Player eines zitierten Tweets löst beim äußeren Post keinen frühen `.mp4`-Dialog mehr aus; eine unpassende frühe Dateiauswahl wird verworfen und `GM_download` nutzt die korrigierte Endung, sodass keine leere Datei zurückbleibt.

- **v1.0.42** — ansichtsunabhängiger Metadatenfallback für öffentliche Tweets, erneuerte Timeline-Video-URLs nach der Dateiauswahl und wiederhergestellter Prozentfortschritt für große progressive Videos.

- **v1.0.39** — Medien-/HLS-Integrität und Abbruch gehärtet, verschachtelte/zitierte Medien korrigiert, vollständige Mehrfachdownloads sowie dauerhafte Fortschrittsanzeige beim Timeline-DOM-Recycling.

- **v1.0.33** — unterstützte HLS-/Player-Card-/Broadcast-Aufzeichnungen, MPEG-TS-Ausgabe, Fortschritt und bestätigter Abbruch per erneutem Klick.

- **v1.0.26** — Dateiauswahl vor dem Datentransfer; korrigierter Streamstart, Timeout und Abschluss verhindern leere erste Videodateien. Der Nutzer bestätigt unter Windows den schnellen Dialog und beide gespeicherten Videos.

- **v1.0.25 (nur lokal)** — erste Dateiauswahl vor DOM-/Video-Merge und Datentransfer; Streaming mit Fortschritt, Stillstands-Watchdog und Fehlerbereinigung. Dateinamen, Mehrfachmedienoptionen und `GM_download`-Fallback bleiben erhalten. Der Nutzer hat den schnellen Dialog im Browser bestätigt; keine automatisch gemessenen nativen Dialogzeiten.

- **v1.0.24** — Download-Fixes: quoted-Tweet-Handle, Recheck ohne Aktionsleiste, lokaler API-Status, gemeinsamer Video-Resolver, einmaliger DOM-Merge; robuste Fehlerbehandlung und 5-Minuten-Stillstands-Watchdog; klarere `GM_download`-Fehler. Getestet: 13/13 Fix-, 11/11 DOM-, 19/19 Watchdog-Tests; portabler Chrome und Yandex (Browser-API).

- **v1.0.23** — Kurzbeschreibung lokalisiert: deutsche Default-`@description` (= GF-Skript-Locale `de`) + `@description:en` + `@description:ru` — das Skript ist damit in der Greasy-Fork-Suche unter DE/EN/RU auffindbar (GF-Sprachfilter; die bisherige einzeilige DE/EN/RU-Mischbeschreibung machte es nur in der deutschen Suche sichtbar).
- **v1.0.22** — Projekt-Umzug: Repository liegt jetzt unter `F:\001_Coding_Projekte\xLoader` (vorher `Downloadhilfe`); alle Pfade/Verweise (Skills, Memory, Doku) entsprechend aktualisiert. README: Platzhalter korrigiert (`{id}` statt `{tweetId}`), „How it works“ erweitert (`@connect`/`@noframes`/`@run-at`/`@updateURL`), neuer Abschnitt „Development“ (dreisprachig). ru-board-Post: Versionsstand auf v1.0.21 aktualisiert.
- **v1.0.21** — DOM-Fallback-Fix: `extractDomMedia` verwarf alle Medien des eigenen Tweets (der Guard prüfte den Body-Container `div[data-testid="tweet"]` statt eingebettete Tweets); DOM-Fallback und `mergeDomItems` funktionieren wieder.
- **v1.0.20** — Kurzbeschreibung jetzt dreisprachig DE/EN/RU in `@description` (`:de`/`:ru`-Zeilen entfernt).
- **v1.0.19** — Metablock-Beschreibungen auf das Greasy-Fork-i18n-Format vereinheitlicht (EN + `@description:de` + `@description:ru`).
- **v1.0.18** — Dreisprachige Beschreibung EN/DE/RU (`@description` + `description.md` für Greasy Fork).
- **v1.0.17** — Zweisprachige Beschreibung (`@description` EN+DE) für die Greasy-Fork-Skriptseite.
- **v1.0.16** — konfigurierbares Dateinamen-Muster (Tampermonkey-Menü, in localStorage gespeichert).
- **v1.0.15** — Artikel-Card-Bilder (`card_img`) + Multi-Medien-Fix: medienbasierte Tweet-ID, DOM/API-Merge mit Dedup, Video-MP4-Resolver (Performance-Buffer).
- **v1.0.12** — Fixes: isMediaUrl-Regression (v1.0.9), GM_download-Timeout, kein Token-Retry bei 429, Prefetch-Retry-Guard, Recheck bis 3×, GIF-Poster → MP4.
- **v1.0.11** — „NaN%“-Fix in der Fortschrittsanzeige; Badge nur noch bei Videos ≥ 5 MB.
- **v1.0.10** — Fortschrittsanzeige repariert: Badge-Element, Prozent aus `done`/`total` berechnet.
- **v1.0.9** — Optimierungen: Guest-Token-Fix, Live-Token-Fallback, Prefetch-Retry, Fortschrittsanzeige, IntersectionObserver-Prefetch, Fehlermeldungen, Metadaten.
- **v1.0.8** — Live-Token-Retry auch bei gecachtem Token; Re-Prefetch nach Cache-Invalidierung.
- **v1.0.7** — Tampermonkey-Menü (Speichern-Modus, Cache leeren), robustere Tweet-ID-Extraktion.
- **v1.0.6** — Umbenennung auf „xLoader“ (zuvor „Downloadhilfe“).

**Русский 🇷🇺:** Последняя опубликованная версия: **v1.0.67** в `main` / Greasy Fork. Текущий review-кандидат в `review/robustness-v1.0.68`: **v1.0.70** (не опубликована) — полный журнал изменений находится в комментарии в начале `xLoader.user.js`.

- **v1.0.70 (review, не опубликована)** — канонический владелец твита отделяет вложенные структурные обёртки (`article > div[data-testid="tweet"]`) от самостоятельных альтернативных контейнеров и настоящих цитат; панель действий, медиа, клик, вставка кнопки и MutationObserver используют одну модель владельца; регрессионный корпус R-A6 8/8; 268/268 тестов.

- **v1.0.69 (review, не опубликована)** — исправления R-A1–R-A4: дедупликация по логической идентичности медиа с лучшим допустимым вариантом, конфликтобезопасная проверка идентичности (`null`/`unknown` при противоречивых сигналах), устранение дублей при DOM-слиянии, адаптивное определение `article, [role="article"], [data-testid="tweet"]`; 260/260 тестов.

- **v1.0.68 (review, не опубликована)** — надёжные проверки панели действий/ID, `video[poster]` как DOM-источник, независимые API-источники/схемы медиа, диагностика без URL скриптов; 243/243 теста.

- **v1.0.67 (опубликована)** — хронологический выбор HLS-master между живым буфером и асинхронным кэшем observer (метки Resource Timing, запоздалые старые наблюдения игнорируются), кэш наблюдаемых источников переживает потерю performance buffer, проверка аудиодорожки отклоняет неполные video-only варианты с видимой ошибкой, relay-идентичность и повторяемое определение HLS/аудио для репостов, ответов и цитат; 225/225 тестов, практические проверки в Playwright с обновлённым master и потерей буфера, матрица нативных диалогов сохранения открыта.

- **v1.0.58** — поддержка нового фронтенда x-web (новый DOM постов и панели действий, медиа в цитатах, кнопка переживает перерисовку), определение видео через запущенный плеер и HLS-плейлисты из performance buffer, несколько/больших HLS-загрузок через handle-поток или резервный путь Blob/OPFS + `GM_download`, ранний выбор файла с реальным расширением первого медиа в DOM, без тихой отмены при внутренних таймаутах fetch/чужих `AbortError`, DOM-`.m3u8` как MP4/HLS. Включает локальные промежуточные сборки v1.0.50–v1.0.57; 181/181 подтестов, практический прогон 16/16 файлов без файлов нулевого размера.

- **v1.0.49** — медиа в цитируемых постах снова доступны для скачивания: встроенные статьи цитат относятся к видимому посту; Handle читается также из абсолютных ссылок на статус и `data-href`.

- **v1.0.48** — загрузка HLS-видео снова работает без медиа-API: воспроизведение запускается кнопкой «Воспроизвести», выбирается мастер-плейлист HLS, fMP4-фрагменты собираются — включая сегменты с несколькими парами `moof`/`mdat`.

- **v1.0.46** — кнопка загрузки больше никогда не попадает в видеогруппу X: клик по обложке видео снова воспроизводит его вместо запуска загрузки.

- **v1.0.45** — поддержка нового фронтенда X: определение постов через `article`/`role="article"`, панель действий в обеих вёрстках, handle/ID из ссылок на статус, медиа через публичный Syndication API (старый conversation API возвращает 404).

- **v1.0.43** — видеоплеер цитируемого поста больше не вызывает ранний `.mp4`-диалог для внешнего поста; неподходящий ранний выбор файла отбрасывается, а `GM_download` использует исправленное расширение, поэтому пустой файл не остаётся.

- **v1.0.42** — независимое от вида определение медиа публичных постов, обновление URL видео из ленты после выбора файла и восстановленный процентный прогресс для больших progressive-видео.

- **v1.0.39** — усилена целостность медиа/HLS и отмена, исправлены вложенные/цитируемые медиа, полная загрузка нескольких файлов и сохранение прогресса при переработке DOM.

- **v1.0.33** — поддерживаемые HLS/Player Card/трансляции, вывод MPEG-TS, прогресс и подтверждение отмены при повторном нажатии.

- **v1.0.26** — выбор файла до передачи данных; исправлены запуск потока, таймаут и завершение загрузки первого видео. Пользователь подтвердил быстрый диалог и сохранение обоих видео в Windows.

- **v1.0.25 (только локально)** — первый выбор файла до DOM/video-merge и передачи данных; потоковая запись с прогрессом, watchdog и обработкой ошибок. Сохранены имена файлов, режимы нескольких медиа и запасной `GM_download`. Пользователь подтвердил быстрый диалог в браузере; автоматический замер нативного диалога не проводился.

- **v1.0.24** — исправления загрузки: handle для quoted-твитов, повторная проверка без панели действий, локальный статус API, общий видео-резолвер, однократный DOM-merge; надёжная обработка ошибок и 5-минутный watchdog; понятные ошибки `GM_download`. Проверено: 13/13 fix, 11/11 DOM, 19/19 watchdog; портативный Chrome и Yandex (Browser API).

- **v1.0.23** — Краткое описание локализовано: немецкое описание по умолчанию `@description` (= локаль скрипта Greasy Fork `de`) + `@description:en` + `@description:ru` — скрипт теперь находится в поиске Greasy Fork на DE/EN/RU (языковой фильтр GF; прежнее однострочное DE/EN/RU-описание делало его видимым только в немецком поиске).
- **v1.0.22** — перенос проекта: репозиторий теперь находится в `F:\001_Coding_Projekte\xLoader` (ранее `Downloadhilfe`); все пути/ссылки (скиллы, память, документация) обновлены. README: исправлен плейсхолдер (`{id}` вместо `{tweetId}`), раздел «How it works» расширен (`@connect`/`@noframes`/`@run-at`/`@updateURL`), добавлен раздел «Development» (трёхъязычный). Пост на Ru.Board: версия обновлена до v1.0.21.
- **v1.0.21** — Исправление DOM-запасного пути: `extractDomMedia` отбрасывал все медиа собственного твита (проверка смотрела на контейнер `div[data-testid="tweet"]`, а не на встроенные твиты); DOM-запасной путь и `mergeDomItems` снова работают.
- **v1.0.20** — Краткое описание теперь на трёх языках DE/EN/RU в `@description` (строки `:de`/`:ru` удалены).
- **v1.0.19** — Описания в метаблоке приведены к формату i18n Greasy Fork (EN + `@description:de` + `@description:ru`).
- **v1.0.18** — Трёхъязычное описание EN/DE/RU (`@description` + `description.md` для Greasy Fork).
- **v1.0.17** — Двуязычное описание (`@description` EN+DE) для страницы скрипта на Greasy Fork.
- **v1.0.16** — настраиваемый шаблон имени файла (меню Tampermonkey, сохраняется в localStorage).
- **v1.0.15** — изображения карточек статей (`card_img`) + исправление нескольких медиа: ID твита на основе медиа, объединение DOM/API с дедупликацией, резолвер видео-MP4 (performance buffer).
- **v1.0.12** — исправления: регрессия isMediaUrl (v1.0.9), таймаут GM_download, без повторного запроса токена при 429, защита повторного prefetch, повторная проверка до 3×, GIF-постер → MP4.
- **v1.0.11** — исправление «NaN%»; бейдж прогресса только для видео ≥ 5 МБ.
- **v1.0.10** — исправлена индикация прогресса: элемент-бейдж, процент из `done`/`total`.
- **v1.0.9** — оптимизации: исправление guest-токена, запасной live-токен, повторный prefetch, индикация прогресса, prefetch через IntersectionObserver, сообщения об ошибках, метаданные.
- **v1.0.8** — повторный запрос live-токена также с кэшированным токеном; повторный prefetch после инвалидации кэша.
- **v1.0.7** — меню Tampermonkey (режим сохранения, очистка кэша), надёжное извлечение ID твита.
- **v1.0.6** — переименование в «xLoader» (ранее «Downloadhilfe»).

Git tags / Git-Tags / теги: v1.0.6 – v1.0.12, v1.0.15, v1.0.16, v1.0.21, v1.0.22, v1.0.23, v1.0.24, v1.0.26, v1.0.33, v1.0.39, v1.0.42, v1.0.43, v1.0.45, v1.0.46, v1.0.48, v1.0.49, v1.0.58, v1.0.67 (v1.0.25 was local only / war nur lokal / была только локальной; v1.0.50–v1.0.57 were local intermediate builds bundled in v1.0.58 / waren lokale Zwischenstände, in v1.0.58 enthalten / были локальными промежуточными сборками, вошли в v1.0.58; v1.0.59–v1.0.66 were untagged review/intermediate builds now included in v1.0.67 / waren ungetaggte Review-/Zwischenstände und sind in v1.0.67 enthalten / были промежуточными сборками без тега и включены в v1.0.67; v1.0.13/v1.0.14 never published / wurden nie veröffentlicht / никогда не публиковались; v1.0.17–v1.0.20 were documentation-only updates without a tag / waren reine Beschreibungs-Updates ohne Tag / были только обновлениями описания без тега). Current review builds v1.0.68–v1.0.70 are untagged, unpublished builds on `review/robustness-v1.0.68`. Latest release on [GitHub](https://github.com/immerzu/xLoader/releases/tag/v1.0.67) and [Greasy Fork](https://greasyfork.org/de/scripts/589456-xloader).

## Development / Entwicklung / Разработка

Published source / veröffentlichte Quelle: **v1.0.67** (200.582 bytes, 3.964 lines, SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`; GitHub `main` commit `bae3819a2738b581a3d5cb72f5855195ac79ab77`, tag/release `v1.0.67`, Greasy Fork 1.0.67). It includes the review builds v1.0.59–v1.0.66. Live buffer and asynchronous observer cache are compared chronologically using Resource Timing `startTime`/`responseEnd`, with a stable discovery-order fallback when timestamps are unavailable. The genuinely newer master URL wins in both directions; delayed older observations cannot downgrade a newer source. Includes the persistent source cache (survives buffer loss) and `missingAudio` handling. Modular source in `src/` (16 modules) assembled by `build.mjs` into the standalone `xLoader.user.js`; historical changelog in [docs/CHANGELOG.md](docs/CHANGELOG.md), architecture in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md); **225/225 tests** in thirteen files (hls-sources 15). Full native-dialog matrix (Chrome+Yandex, 30 new posts, 10 repeats) and a browser counter-check of silent detection remain open. See [HANDOVER v1.0.67](memory/HANDOVER_v1.0.67.md). Earlier builds remain historical local archives.

Current review candidate / aktueller Review-Kandidat: **v1.0.70** on `review/robustness-v1.0.68` (not merged or published; branch tip `58f479ef1222db18bec739b5b66e5b283e8ca488`, Agent-A-review `67f5db5`), **215.799 bytes, 4.266 lines**, `@version 1.0.70`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`. Adds adaptive container detection and a canonical tweet owner (R-A4/R-A6), conflict-safe identity validation, logical media deduplication and DOM merge duplicate elimination (R-A1–R-A3), `video[poster]`/independent API sources and diagnostics fixes. **268/268 local tests in 17 files** (2026-12-23): action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 15, progress-badge 4, progressive-media 19, robustness 16, robustness-002 17, robustness-003 8, watchdog 19. Agent A M7 code review confirmed R-A6; remaining [S]: native save-dialog matrix, browser counter-check of silent detection and a deeper real-browser performance series. Details: [HANDOVER v1.0.70](memory/HANDOVER_v1.0.70.md), [R-A6](docs/ROBUSTNESS_003_R-A6.md), [R-A1–R-A4](docs/ROBUSTNESS_002_FIXES.md).

**English 🇬🇧:** Edit `src/` and rebuild [xLoader.user.js](xLoader.user.js) with `node build.mjs`; its opening comment is the authoritative script changelog. There is no npm dependency installation. Tests use Node.js built-ins and run per file from the project root — `node --test tests/` does not drive these harnesses. Last full run 2026-12-23 (Node.js 26.12.1; review candidate v1.0.70, 17 test files, 268 tests): 268 passing subtests, 0 failures; published v1.0.67 remains at 225/225. Archives and evidence belong in ignored `Ausgabe/`; retain only compact reports/hashes, not large test media. Release steps require explicit permission; see [FACT.md](memory/FACT.md).

**Deutsch 🇩🇪:** Quellcode in `src/` bearbeiten und [xLoader.user.js](xLoader.user.js) mit `node build.mjs` bauen; der Kommentar am Anfang enthält den maßgeblichen Skript-Changelog. Kein Installieren von npm-Abhängigkeiten nötig. Tests verwenden Node.js-Bordmittel und werden im Projektstamm einzeln ausgeführt — `node --test tests/` startet diese Harnesses nicht. Letzter vollständiger Lauf 2026-12-23 (Node.js 26.12.1; Review-Kandidat v1.0.70, 17 Testdateien, 268 Tests): 268 bestandene Subtests, 0 Fehler; veröffentlichte Fassung v1.0.67 bleibt bei 225/225. Versionsarchive und kompakte Prüfnachweise gehören nach `Ausgabe/` (ignoriert); keine dauerhaften großen Testmedien. Release-Schritte und Push benötigen ausdrückliche Freigabe; Ablauf in [FACT.md](memory/FACT.md).

**Русский 🇷🇺:** Исходный код находится в `src/`; [xLoader.user.js](xLoader.user.js) собирается командой `node build.mjs`, основной журнал изменений — в начальном комментарии. Установка npm-зависимостей не нужна. Тесты используют встроенные модули Node.js и запускаются пофайлово из корня проекта — `node --test tests/` эти harnesses не запускает. Последний полный прогон 2026-12-23 (Node.js 26.12.1; review-кандидат v1.0.70, 17 тестовых файлов, 268 тестов): 268 успешных подтестов, 0 ошибок; опубликованная v1.0.67 остаётся с 225/225. Архивы и компактные результаты проверок хранятся в игнорируемом `Ausgabe/`; большие тестовые медиафайлы постоянно не сохраняются. Публикация и push требуют явного разрешения; порядок — в [FACT.md](memory/FACT.md).

```powershell
node build.mjs
node build.mjs --check
node --check xLoader.user.js
node tests/build.test.cjs
node tests/action-bar.test.cjs
node tests/button-click.test.cjs
node tests/diagnostics.test.cjs
node tests/dom-media.test.cjs
node tests/download-flow.test.cjs
node tests/fixes.test.cjs
node tests/hardening.test.cjs
node tests/hls-fallback.test.cjs
node tests/hls-fragment.test.cjs
node tests/hls-sources.test.cjs
node tests/progress-badge.test.cjs
node tests/progressive-media.test.cjs
node tests/robustness.test.cjs
node tests/robustness-002.test.cjs
node tests/robustness-003.test.cjs
node tests/watchdog.test.cjs
```

Passing subtests per file (2026-12-23, review candidate v1.0.70; 268/268): action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 15, progress-badge 4, progressive-media 19, robustness 16, robustness-002 17, robustness-003 8, watchdog 19.

The v1.0.34-dev hardening and later fixes remain documented in their handovers. **v1.0.58** passed the full local suite (181/181 subtests) and a practical run in an external Chrome for Testing with a profile copy and native save dialogs (final v1.0.58, no debug hook): 6 posts, 16/16 files (10 MP4, 6 JPEG), 0 zero-byte files, all hashes identical to the v1.0.57 references, real dialog cancel via Escape without a file or fallback. Publication evidence is recorded in [HANDOVER v1.0.58](memory/HANDOVER_v1.0.58.md); earlier evidence remains in the historical handovers.

| Path / Pfad / Путь | Purpose / Zweck / Назначение |
|---|---|
| [xLoader.user.js](xLoader.user.js) | Source, metadata and full changelog / Quelle, Metadaten und Changelog |
| [tests/](tests/) | Local regression tests / lokale Regressionstests |
| [description.md](description.md) | Greasy Fork additional-info sync source, DE → RU → EN |
| [memory/MEMORY.md](memory/MEMORY.md) | Current instructions and historical handovers / Projektgedächtnis |
| [ru-board_xloader_post.md](ru-board_xloader_post.md) | Historical forum draft, v1.0.24; review before reuse / historischer Entwurf |
| `Ausgabe/` | Ignored regular version archives, compact reports/evidence (incl. one retained historical v1.0.64 native-click media proof) and cleanup inventory; not part of a fresh clone |

Local cleanup candidates and retained artifacts: [CLEANUP_2026-10-21.md](memory/CLEANUP_2026-10-21.md). Historical handovers retain the facts from their respective dates; the current starting point is the memory index.

**Aufbewahrung / Retention (2026-12-23):** Große Testmedien und temporäre Browserprofilkopien gehören nicht dauerhaft in den Projektordner; Testdownloads standardmäßig außerhalb in ein temporäres Verzeichnis schreiben und nach der Prüfung löschen. Schreibt ein Werkzeug zwingend lokal (`Ausgabe/dl-test-*`, `.playwright-mcp/`), nach der Testreihe nur kompakte Berichte/Hashes/Logs behalten und Medien entfernen. Reguläre Archive, Git-Historie, Nutzerdaten und `xcodex-costs.user.js` bleiben unberührt. Verbindliche Regel: [AGENTS.md](AGENTS.md#testartefakte-und-aufbewahrung); Bestand und Bereinigung: [CLEANUP_2026-12-23.md](memory/CLEANUP_2026-12-23.md).

## License / Lizenz / Лицензия

MIT — see [LICENSE](LICENSE) (or `@license MIT` in the script metadata block). / MIT — siehe [LICENSE](LICENSE) (bzw. `@license MIT` im Skript-Metadatenblock). / MIT — см. [LICENSE](LICENSE) (или `@license MIT` в метаданных скрипта).
