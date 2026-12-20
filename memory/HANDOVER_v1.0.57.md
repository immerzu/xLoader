# HANDOVER v1.0.57 — keine falsche/verfrühte Dateitypauswahl mehr (0-Byte-Platzhalter)

Stand: 2026-12-19. **Lokale Testfassung, nicht veröffentlicht, kein Push/Tag/Release.**
Veröffentlicht bleibt v1.0.49. Arbeitsdatei **v1.0.57**; urspünglicher Stand vor der
Nachprüfung **211.980 Bytes**, SHA-256
`6F8F994FFFEB9F8AC72FCD27B5F161A21E18848B893FE4E867A0E4B286C1241A`;
Archiv `Ausgabe/xLoader-v1.0.57.user.js` (byteidentisch, unverändert).
**Nachprüfung (Abschnitt 6):** Arbeitsbaum v1.0.57 enthält zwei zusätzliche Fixes,
**212.579 Bytes**, SHA-256 `4CE185E304F1CFACDA63B06085DECF6616E5238D4C00C5F167DBC10485837C2A`;
Version bleibt 1.0.57, Archiv wurde nicht angefasst.

## 1. Fehlerfall und Ursache

- **Gemeldet:** `https://x.com/freiformation/status/2134203393883443357` (#15).
  Bei Cache-Miss schlug `showSaveFilePicker` `@freiformation_…_1.mp4` vor, obwohl das
  erste Medium laut DOM-/Medienreihenfolge ein JPEG ist. Nach dem Speichern blieb eine
  leere `.mp4`-Datei zurück; xLoader verwarf die Auswahl anschließend als
  „passt nicht zum Medium“.
- **Ursache (v1.0.56):** In `onDownloadClick` öffnete der Zweig „kein rendered/cached
  Item“ pauschal einen `.mp4`-Dialog, sobald ein eigener `<video>`-Player im Tweet lag
  (alte `ownPlayers`-Schleife). Das war eine Vermutung **vor** der eigentlichen
  Medienauflösung. `extractDomMedia` liefert dagegen bereits synchron die echte
  DOM-Medienreihenfolge; bei #15: `media/HZ42Jtz…jpg`, `media/HZ42Jtwa…jpg`,
  `amplify_video_thumb/…`, `media/HZ42Jtyb…jpg`, danach 4 weitere Videos – identisch mit
  den später geladenen 8 Medien [1..8].
- **Warum früh?** `showSaveFilePicker` benötigt eine transiente Benutzeraktivierung.
  Sie ist nur unmittelbar im Klick-Handler verfügbar; nach `await loadItemsLive(...)`
  ist sie in der Regel abgelaufen. Deshalb muss die Endung **synchron vor dem ersten
  `await`** feststehen, nicht erst nach der Metadatenauflösung.
- **Weitere Lücke:** Die bisherige Mismatch-Prüfung behandelte nur `.mp4` gegen
  `items[0].ext !== 'mp4'` und verwarf die Datei, statt eine falsche Endung zu verhindern.
  Sie konnte bei jeder unpassenden Endung (und bei Broadcast `.ts`) einen leeren
  Picker-Rest hinterlassen.

## 2. Korrektur in v1.0.57

- **`firstDomMediaExtension(tweet)` (`xLoader.user.js:3411`)** bestimmt synchron und
  konservativ aus `extractDomMedia(tweet)[0]`:
  - `pbs.twimg.com/media/…` (echtes Tweet-Foto) → `jpg`/`png`/`webp`/`gif` über `extFromUrl`;
  - `amplify_video_thumb` / `ext_tw_video_thumb` / `tweet_video_thumb` sowie
    `video.twimg.com`-MP4/HLS → `mp4`;
  - `card_img`, `pscp.tv`/Broadcast oder unbekannte URLs → `null` (bewusst kein früher
    Dialog; nach der Auflösung greift der bestehende Weg).
- **Früher Picker (`3484`):** Die pauschale `ownPlayers`-Schleife wurde entfernt. Bei
  Cache-Miss wird nur dann vor dem Metadatenabruf ein Picker geöffnet, wenn
  `firstDomMediaExtension` eine Endung liefert. Der vorgeschlagene und später erwartete
  Dateiname enthält damit von Anfang an die richtige Endung (z. B. `_1.jpg` bei #15).
  Ohne sichere Erkennung bleibt der Dialog aus; nach dem Auflösen übernimmt der
  bisherige `GM_download`-Weg, ggf. mit korrektem Namen. Keine neue Abhängigkeit, keine
  Änderung an `selectDownloadFile`, HLS-/OPFS-/GM_download-Pfaden oder Abbruchlogik.
- **Reihenfolge-/Endungsabgleich (`3550–3572`):** Weicht die nach `mergeDomItems`
  aufgelöste Reihenfolge von der gewählten Endung ab, wird das erste Medium mit passender
  Endung nach vorn gezogen und in die gewählte Datei geschrieben (alle Medien bleiben
  erhalten, keine falsche Endung, kein zweiter Picker). Gibt es keines, wird wie bisher
  auf `GM_download` mit der richtigen Endung zurückgefallen. Der Dialog-Abbruch wirft
  weiterhin `AbortError`; `onDownloadClick` beendet den Lauf dann ohne Download/Fallback.
- **Version/Log:** `@version 1.0.57` (`xLoader.user.js:4`), Init-Log
  `xLoader v1.0.57 aktiv — überwache article …` (`4045`).

## 3. Regressionstests

- **177/177** Tests in 12 Dateien grün; `node --check xLoader.user.js` OK.
  `download-flow` stieg von 42 auf **49** Tests (+7):
  1. `firstDomMediaExtension` Matrix (JPEG/PNG/WebP, Video-/GIF-Poster, GIF-MP4,
     HLS-MP4; `card_img`/pscp/leer → `null`),
  2. Cache-Miss Bild-zuerst: früher Picker schlägt `.jpg` vor, Bild + Video vollständig,
     Aktivierungsreihenfolge `picker → metadata → merge`,
  3. Cache-Miss Video-zuerst: früher Picker schlägt `.mp4` vor, Video + Bild vollständig,
  4. Cache-Miss Einzelbild: `.jpg`-Picker, Bild in gewählte Datei, kein Legacy-Download,
  5. Cache-Miss GIF: `.mp4`-Picker für `tweet_video`, GIF-Stream vollständig,
  6. Abbruch des frühen Bild-Picker-Dialogs: nur `picker`, keine Metadaten, kein Download,
     kein Fallback, Button freigegeben,
  7. Abweichende aufgelöste Reihenfolge: gewählte Bildendung wird bedient, kein zweiter
     Picker, Video folgt mit korrektem Namen (`_2.mp4`).
  - Bestehender Test „rejected .mp4 picker keeps running with correct extension“ bleibt
    als Sicherheitsnetz für den theoretischen Fall ohne passendes Medium erhalten.
- README-Testzahlen auf 177/`download-flow 49` aktualisiert.

## 4. Praktischer Nachweis mit finaler v1.0.57 und echtem Speicherdialog

**Umgebung:** Eigener externer Chrome (Chrome for Testing 155.0.8059.12, eigener Prozess,
PID 8364), **Profilkopie** der Playwright-Umgebung, Cookies per CDP importiert; **kein
Playwright-Client, kein `setInterceptFileChooserDialog`, kein Debug/Hook**. v1.0.57 per
Tampermonkey-`ask.html`/„Update“ installiert; Logzeile `xLoader v1.0.57 aktiv — überwache
article …`. Klick per echtem Mausereignis nach Fensteraktivierung; Dialog per cua-driver/UIA.
Ausgabe: `Ausgabe/dl-test-v1.0.57/` (16 Dateien; weitere automatisch per `GM_download` in
`E:\Downloads\!rar` gelandete Testdateien wurden nach der Prüfung dorthin verschoben).

| Fall / Beitrag | Öffnungsvorschlag (echter Dialog) | Ergebnis |
|---|---|---|
| **Bild-zuerst gemischt** `freiformation/2134203393883443357` (#15) | **`@freiformation_2134203393883443357_1.jpg`** (kein `.mp4` mehr!) | **8/8 Medien**: `v157_15_ImgFirst_1.jpg` 324.136 B; `_2.jpg` 84.391 B; `_3.mp4` 22.446.444 B (6,96 s, 4K); `_4.jpg` 226.107 B; `_5.mp4` 23.650.231 B (8,26 s, 4K); `_6.mp4` 12.270.449 B (3,77 s, 4K); `_7.mp4` 9.102.628 B (3,14 s, 4K); `_8.mp4` 8.573.595 B (3,02 s, 4K). Keine 0-Byte-Datei, kein `.mp4`-Platzhalter. |
| **Video-zuerst gemischt** `InsidConflict/2134204279858831737` (#14) | `@InsidConflict_2134183337631867207_1.mp4` (Video zuerst → `.mp4` korrekt) | **4/4**: `v157_14_VideoFirst_1.mp4` 1.928.843 B (22,85 s, 720×1280); `_2.mp4` 1.233.976 B (11,67 s, 720×1280); `_3.jpg` 71.653 B; `_4.jpg` 71.947 B. |
| **Einzelbild** `oida_grantler/2133989824885661799` | `@oida_grantler_2133989824885661799_1.jpg` | `v157_img_oida.jpg` **159.971 B**, 1080×1072, SHA-256 `44CB6B77…E19E3F` (identisch mit früherem Wert). |
| **Einzelvideo** `JonasToegel/2134209499397304606` | `@JonasToegel_2134209499397304606_1.mp4` | `v157_video_jonas.mp4` **18.050.844 B**, 29,68 s, 1264×1592, SHA-256 `11E9BF70…14F3` (identisch). |
| **GIFs** `yeodangjeodang/2134184767528518070` | `@yeodangjeodang_2134184767528518070_1.mp4` | **2/2**: `v157_gif_1.mp4` **436.881 B**, 3,5 s, 800×744, SHA-256 `06F0FA7A…E85E6C8`; `v157_gif_2.mp4` **318.742 B**, 2,52 s, 800×800, SHA-256 `8F36D21B…A402B01` (identisch). |

**Abbruch des realen Speicherdialogs (Escape/Tastatur auf dem Dialog):**
- **Bild-zuerst #15:** Dialog zeigte `@freiformation_…_1.jpg`; nach Escape `busy:null`,
  weiterhin 12 Dateien/0 Nullbyte im Testordner, keine neue Datei in `E:\Downloads\!rar`,
  kein GM_download-Fallback.
- **Einzelvideo JonasToegel:** Dialog zeigte `@JonasToegel_…_1.mp4`; nach Escape
  `busy:null`, weiterhin 16 Dateien/0 Nullbyte, keine neue Datei in `E:\Downloads\!rar`,
  kein Download/Fallback.
- (Ein UIA-„Speichern“-Klick auf das oida-Bild schloss den Dialog einmal ohne Datei –
  wie ein Abbruch: keine Datei, kein Fallback; der erneute Lauf mit demselben Dialog
  lieferte das vollständige Bild. Das ist zugleich ein zusätzlicher realer Abbruchbeleg.)

**Validierung der 16 neuen Dateien (`Ausgabe/dl-test-v1.0.57`):**
- **10 MP4** (2 aus #14, 5 aus #15, 2 GIF, 1 Jonas), **6 JPEG**; **0 Dateien mit 0 Bytes**.
- `mp4info`: alle 10 `complete=true`, `bad=0`; Fragment-/Boxzahlen vollständig
  (#15: 18/20/10/10/10 Boxen; #14: 50/26; GIF: 3/3; Jonas: 64).
- **Abspielbarkeit:** lokaler HTTP-Range-Server (127.0.0.1:8766, nur 127.0.0.1) +
  Chromium `<video>`: alle 10 bis `ended` (4K-Clips, GIFs, Jonas 29,73 s).
- **Bilder:** alle 6 per `<img>` geladen (`naturalWidth/Height > 0`), SOI/EOI gültig.
- **Bytegleichheit:** Alle 16 SHA-256-Werte entsprechen den Referenzdateien aus dem
  v1.0.56-Lauf (`memory/HANDOVER_v1.0.56_externer-chrome.md` / `xl-dl-report`):
  #14 `B9FEF225…6D2A`, `3DEC704A…19CF2`, JPEGs `D49EF26B…DC801`/`3429778A…2CE88`;
  #15 `3EF2CDD7…4EC85`, `78E6F5A4…CFE88`, MP4s `305BEA0A…2A92`, `36B5D828…DB69`,
  `B7D7072F…45283`, `75777949…D5BEF`, `0EF7B34A…88BA7E`, `E224E9A5…218EC54`;
  GIFs `06F0FA7A…E85E6C8`, `8F36D21B…A402B01`; oida `44CB6B77…E19E3F`;
  Jonas `11E9BF70…14F3`.
- Alte Evidenz (`Ausgabe/dl-test`, 52 Dateien) unverändert erhalten.

**Aufräumen:** Externer Chrome per `Browser.close` beendet; Profilkopie
`xl-profil-test`, Cookie-Export, History-Kopie und temporäre Skripte gelöscht;
`E:\Downloads\!rar` enthält keine neuen Testreste; keine Debug-/Test-Hook-Fassung im Einsatz.

## 5. Offene Einschränkungen

- Getestet wurde eine echte Chrome-for-Testing-Instanz mit **Profilkopie**; das
  Original-/Yandex-Profil des Nutzers wurde nicht angefasst und nicht getestet.
- Playwright fängt Dateidialoge weiterhin systembedingt ab; der native Picker-Pfad ist
  nur im externen Chrome belegt (dort jetzt mit korrekter Endung und Abbruch).
- `card_img`- und Broadcast-Medien (`pscp`/`ts`) erhalten bewusst keinen frühen
  DOM-Picker; sie laufen nach der Metadatenauflösung über den bestehenden
  `GM_download`-Weg. Das vermeidet Fehlvorschläge, ändert aber nichts an deren Download.
- Kann eine Videoquelle trotz vorhandenem Poster später überhaupt nicht aufgelöst werden
  und liefert der Tweet auch kein anderes Medium mit passender Endung, bleibt der
  bisherige Sicherheits-Fallback (GM_download mit korrigierter Endung) aktiv; eine
  nachträgliche Löschung einer bereits vom Browser angelegten Datei wurde gemäß Vorgabe
  nicht eingebaut (Schutz möglicher Benutzerdateien). Im normalen, aufgelösten Fall
  entsteht keine falsche Datei.

## 6. Nachprüfung 2026-12-19: stille Fehler und DOM-HLS-Endung (Arbeitsbaum, v1.0.57)

Nachauftrag „Alle verfügbaren Video-Beiträge / keine stillen Fehler / korrekte Endung“.
Keine Live-Browserprüfung: kein Browser der Testumgebung lief; ein Start mit
v1.0.57-Installation würde das Playwright-Profil bzw. Tampermonkey ändern (nicht
freigegeben). Belege ausschließlich lokal-reproduzierbar (Node).

- **Fehler 1 — interne AbortErrors galten als Nutzerabbruch (stille Fehler):**
  `isCancellation` behandelte jeden `AbortError` als Abbruch, auch wenn das Task-Signal
  nicht abgebrochen war. `hlsFetchBrowser` bricht seinen Fetch nach 60 s selbst per
  `AbortController` ab; der dabei entstehende `AbortError` wurde in `hlsFetch` als
  Nutzerabbruch gewertet: kein GM-Fallback, danach `downloadAbortError`, in
  `onDownloadClick` stiller `return` ohne Toast und ohne Restmedien. Ebenso hätten
  fremde `AbortError`s (z. B. Dateisystem) still abgebrochen. **Vorher belegt:** 3 neue
  Tests in `tests/hls-fallback.test.cjs` scheitern gegen HEAD `9b679bf` (`6F8F…`):
  Browser-Timeout → GM-Fallback; Browser-Timeout ohne Fallback → sichtbarer
  `HLS-Zugriff`-Fehler statt `AbortError`; fremde vs. gekennzeichnete Abbrüche.
- **Fix 1:** `downloadAbortError()` markiert Nutzerabbrüche mit `xloaderCancelled = true`;
  `isCancellation` prüft nur `signal.aborted` oder diese Markierung;
  `selectDownloadFile` wirft beim echten Dialogabbruch `downloadAbortError()` statt des
  rohen `AbortError`s. `hlsFetch` fällt bei fremdem `AbortError` wieder auf den zweiten
  Transport zurück; scheitern beide, entsteht ein normaler Fehler und damit ein Toast
  (`fehlgeschlagen`), kein stiller Abbruch. Echte Abbrüche (Popup, Dialog-Escape,
  Interception-Fallback) bleiben unverändert Abbruch.
- **Fehler 2 — HLS-Quelle aus dem DOM wurde als `.jpg` geführt:**
  Akzeptiert `extractDomMedia` eine `.m3u8`-URL (z. B. `<video src=…m3u8>`), ließ
  `mergeDomItems` sie bei nicht aufgelöstem Poster durch `extFromUrl` fallen → `ext: 'jpg'`.
  Folge: der frühe Picker wählte `.mp4` (aus `firstDomMediaExtension`), die spätere
  Endungsprüfung fand kein `mp4`-Medium, verwarf die Auswahl (0-Byte-`.mp4`-Platzhalter
  möglich) und der HLS-Download lief mit erwarteter Endung `jpg` in
  `HLS_CONTAINER_MISMATCH`. **Vorher belegt:** neuer Test in
  `tests/progressive-media.test.cjs` scheitert gegen HEAD `9b679bf` (erwartet `mp4`,
  erhält `jpg`).
- **Fix 2:** `mergeDomItems` führt unaufgelöste DOM-HLS-URLs als
  `{ url, ext: 'mp4', hls: true }`; fMP4-HLS lädt damit im ersten Klick unter `.mp4`
  (TS-Aufzeichnungen melden weiterhin sichtbar `HLS_CONTAINER_MISMATCH` und werden beim
  nächsten Klick als `.ts` geladen).
- **Tests:** `node --check xLoader.user.js` OK; **181/181** in 12 Dateien grün
  (hls-fallback 8→11, progressive-media 18→19; +4 Regressionen). Gegen HEAD `9b679bf`
  genau diese 4 Tests rot, die übrigen 177 grün. Lauf Node.js v26.12.1, 2026-12-19.
- **Offen:** Verhalten auf echtem X.com mit v1.0.57-Arbeitsbaum (insbesondere ob X
  derzeit irgendwo `<video src="…m3u8">` rendert) nicht live geprüft; dafür wären
  Browserstart und Installation im Playwright-Profil nötig (Freigabe erforderlich).
  Unverändert bleiben die bekannten Grenzen aus Abschnitt 5 (u. a. kein Löschen
  bereits angelegter Picker-Dateien; unaufgelöste Poster werden im DOM-Merge weiter
  übersprungen). Version bleibt 1.0.57; Archiv `Ausgabe/xLoader-v1.0.57.user.js` bleibt
  alter Stand (`6F8F…`), Arbeitsbaum neuer Stand (`4CE185E3…`). Kein Commit/Push/Tag.
