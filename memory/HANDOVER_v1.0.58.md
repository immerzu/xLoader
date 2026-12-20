# HANDOVER v1.0.58 — Nachbesserung: keine stillen Fehler bei Timeouts/fremden AbortErrors, DOM-HLS als Video

Stand: 2026-12-20. **Veröffentlicht:** GitHub-Commit `23a31fd4fc1d2866167167bb23c8946752bf2c59`
(Remote `origin/main`), Tag `v1.0.58`, GitHub-Release
https://github.com/immerzu/xLoader/releases/tag/v1.0.58, Greasy Fork 1.0.58
(https://greasyfork.org/de/scripts/589456-xloader). Arbeitsdatei =
`Ausgabe/xLoader-v1.0.58.user.js` = **213.941 Bytes**,
SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`.

## 1. Ausgangsstand und Umfang

- Ausgangscommit: `9b679bf` (v1.0.57: 211.980 B, `6F8F994F…C1241A`, 177 Tests).
  `origin/main` stand vor der Veröffentlichung auf `848bf65` (v1.0.49); seitdem
  lagen sieben lokale Commits v1.0.50–v1.0.57.
- Der Arbeitsbaum enthielt auf `9b679bf` zwei uncommittete Nachbesserungen
  (aus der Nachprüfung „alle verfügbaren Video-Beiträge / keine stillen Fehler“)
  in `xLoader.user.js` sowie 4 zugehörige Regressionstests. Diese wurden
  unverändert übernommen und unter **v1.0.58** veröffentlicht.
- **Versionsanhebung 1.0.57 → 1.0.58:** `@version 1.0.58` (Metablock),
  neuer Changelog-Block `xLoader v1.0.58 …` oben im Kommentarkopf, Init-Log
  `xLoader v1.0.58 aktiv — überwache article …`. Keine weiteren funktionalen
  Änderungen. Der bisherige v1.0.57-Changelogblock bleibt als Historie erhalten.

## 2. Die Nachbesserungen im Einzelnen

### 2.1 Keine stillen Fehler bei Timeouts/fremden AbortErrors

- **Fehler:** `isCancellation` behandelte jeden Fehler mit `name === 'AbortError'`
  als Nutzerabbruch, auch wenn das Task-Signal nicht abgebrochen war.
  `hlsFetchBrowser` bricht seinen Browser-Fetch nach 60 s per eigenem
  `AbortController` ab. Dieser interne `AbortError` wurde in `hlsFetch` als
  Nutzerabbruch gewertet: kein GM-Fallback, danach `downloadAbortError`, in
  `onDownloadClick` stiller `return` ohne Toast und ohne Restmedien. Ebenso
  hätten fremde `AbortError`s (z. B. Dateisystem) still abgebrochen.
- **Fix:** `downloadAbortError()` markiert ausschließlich Nutzerabbrüche dieser
  Erweiterung mit `xloaderCancelled = true`. `isCancellation(e, signal)` liefert
  nur noch `true` bei `signal.aborted` oder gesetzter Markierung.
  `selectDownloadFile` wirft beim echten Dialogabbruch `downloadAbortError()`
  statt des rohen `AbortError`s. Ein fremder `AbortError` führt in `hlsFetch`
  in den zweiten Transport; scheitern beide, entsteht ein normaler Fehler mit
  sichtbarem Toast (`fehlgeschlagen`, `HLS-Zugriff`), kein stiller Abbruch.
  Echte Abbrüche (Popup, Dialog-Escape, Interception-Fallback) bleiben Abbruch.

### 2.2 Unaufgelöste DOM-HLS-Quelle korrekt als Video (`.mp4`, `hls: true`)

- **Fehler:** Akzeptiert `extractDomMedia` eine `.m3u8`-URL (z. B.
  `<video src="…m3u8">`), ließ `mergeDomItems` sie bei nicht aufgelöstem Poster
  durch `extFromUrl` als `ext: 'jpg'` fallen. Der frühe Picker wählte `.mp4`
  (aus `firstDomMediaExtension`), die spätere Endungsprüfung fand kein
  `mp4`-Medium, verwarf die Auswahl (0-Byte-`.mp4`-Platzhalter möglich), und
  der HLS-Download lief mit erwarteter Endung `jpg` in `HLS_CONTAINER_MISMATCH`.
- **Fix:** `mergeDomItems` führt unaufgelöste DOM-HLS-URLs als
  `{ url, ext: 'mp4', hls: true }`. fMP4-HLS lädt damit im ersten Klick unter
  `.mp4`; TS-Aufzeichnungen melden weiterhin sichtbar `HLS_CONTAINER_MISMATCH`
  und werden beim nächsten Klick als `.ts` geladen.

### 2.3 Nachweis der Gegenprobe

Gegen HEAD `9b679bf` (177 Tests) sind genau die 4 neuen Regressionen rot
(`tests/hls-fallback.test.cjs` 3, `tests/progressive-media.test.cjs` 1), die
übrigen 177 grün. Mit v1.0.58 sind alle **181/181** grün.

## 3. Automatisierte Prüfungen (Lauf 2026-12-20, Node.js v26.12.1)

- `node --check xLoader.user.js`: OK.
- **181/181** Subtests in 12 Dateien, 0 Fehler:

| Datei | Tests | Datei | Tests |
|---|---:|---|---:|
| `action-bar.test.cjs` | 11 | `hardening.test.cjs` | 23 |
| `button-click.test.cjs` | 7 | `hls-fallback.test.cjs` | 11 |
| `dom-media.test.cjs` | 12 | `hls-fragment.test.cjs` | 5 |
| `download-flow.test.cjs` | 49 | `hls-sources.test.cjs` | 5 |
| `fixes.test.cjs` | 16 | `progress-badge.test.cjs` | 4 |
| `progressive-media.test.cjs` | 19 | `watchdog.test.cjs` | 19 |

- Hinweis: `node --test tests/` steuert diese Harnesses nicht; die Dateien
  werden einzeln im Projektstamm ausgeführt (siehe README).

## 4. Praktische Funktionsprüfung mit der finalen v1.0.58

**Umgebung:** Eigener externer Chrome for Testing 155.0.8059.12 mit
**Profilkopie** der Playwright-Umgebung (Kopie nach `…\Temp\opencode\xl-profil-test58`,
Cookies enthalten); **kein Playwright-Client, kein `setInterceptFileChooserDialog`,
kein Debug-/Test-Hook.** v1.0.58 wurde per Tampermonkey-Dateiimport/Update in
der Kopie installiert (vorherige Version dort 1.0.56); echtes Mausereignis per
CDP-`Input.dispatchMouseEvent`, native Speicherdialoge per cua-driver/UIA
bedient. In der Profilkopie wurde der Standard-Downloadordner auf den
Testordner umgebogen, damit die `GM_download`-Dateien nicht im echten
`E:\Downloads\!rar` landen. Originalprofil und Nutzer-Downloadordner wurden
nicht verändert.

**Startnachweis (echtes X.com):** Logzeile
`[xLoader] xLoader v1.0.58 aktiv — überwache article …`; Buttons
`button[data-xloader]` wurden eingefügt. Die bekannten X-Befunde bleiben:
Syndication HTTP 403, conversation-API HTTP 404 → Videoauflösung über
HLS/Performance.

**Testfälle und Ergebnisse** (Ausgabe: `Ausgabe/dl-test-v1.0.58/`, gitignored):

| Fall / Beitrag | Öffnungsvorschlag im echten Dialog | Ergebnis |
|---|---|---|
| **Bild-zuerst gemischt** `freiformation/2134203393883443357` (#15) | `@freiformation_2134203393883443357_1.jpg` (v1.0.57-Fix: kein `.mp4` mehr) | **8/8 Medien**: 3 JPEG + 5 MP4; 1. JPEG über Handle-Datei, Medien 2–4 per `GM_download`, Medien 5–8 (`_5.mp4` bis `_8.mp4`, 4K) jeweils über den nativen Datei-Dialog. Keine 0-Byte-Datei. |
| **Video-zuerst gemischt** `InsidConflict/2134204279858831737` (#14) | `@InsidConflict_2134183337631867207_1.mp4` | **4/4**: 2 MP4 (Dialoge `_1.mp4`, `_2.mp4`) + 2 JPEG (`GM_download`). |
| **Einzelbild** `oida_grantler/2133989824885661799` | `@oida_grantler_2133989824885661799_1.jpg` | 159.971 B JPEG, 1080×1072. |
| **Einzelvideo** `JonasToegel/2134209499397304606` | `@JonasToegel_2134209499397304606_1.mp4` | 18.050.844 B MP4, 1264×1592, 29,68 s. |
| **2 GIFs** `yeodangjeodang/2134184767528518070` | `@yeodangjeodang_2134184767528518070_1.mp4` | **2/2**: 436.881 B (800×744, 3,5 s) + 318.742 B (800×800, 2,52 s, per `GM_download`). |
| **Echter Dialogabbruch** `InsidConflict/…` (#14 erneut) | Dialog erschien, wurde per **Escape** geschlossen | `busy:null`, Titel wieder „Medien herunterladen“, Badge null, **keine neue Datei** (16 vorher/nachher), kein Toast, kein Fallback/Download. |

**Abschlussstatus nach jedem erfolgreichen Lauf:** `busy:null`, Titel
„Medien herunterladen“, keine Fehler-Toasts; bei den Handle/GM_download-Läufen
Badge `100%` (beim GIF-Lauf mit `GM_download` neutral `…`, ohne Toast).

**Validierung aller 16 Dateien** (`xl58-report.cjs`, `mp4info.cjs`,
`xl58-dl-report-v158.json`): **0 Nullbyte**, alle 10 MP4 `complete=true, bad=0`
mit gültiger Dauer/Auflösung, alle 6 JPEG mit gültigem SOI/EOI und
Dimensionen. **Alle 16 SHA-256 sind byteidentisch mit den 16 Dateien des
v1.0.57-Referenzlaufs** (`Ausgabe/dl-test-v1.0.57`); dort wurden alle 10 MP4
per lokalem HTTP-Range-Server in `<video>` bis `ended` abgespielt und alle
6 JPEG per `<img>` dekodiert. Diese Abspielbarkeits-/Dekodiernachweise
übertragen sich per Byteidentität auf die v1.0.58-Dateien.

| Datei in `Ausgabe/dl-test-v1.0.58` | Typ | Bytes | Dauer / Auflösung | SHA-256 |
|---|---|---:|---|---|
| `v158_15_ImgFirst_1.jpg` | jpg | 324.136 | 1198×2048 | `3EF2CDD76DC8EFDD1CCAFCBD5E4C32D77D392566B5A4081927EEF09C3B94EC85` |
| `@freiformation_2134203393883443357_2.jpg` | jpg | 84.391 | 1008×567 | `78E6F5A4DD8E7D395115E740B4378021F58EAF34EAA24472A01172CCCB7CFE88` |
| `@freiformation_2134203393883443357_3.mp4` | mp4 | 22.446.444 | 6,96 s, 3840×2160 | `305BEA0A93AD1204E6D0E746C7D235475F3EC4014E25AE3410B6C97DB5C92A92` |
| `@freiformation_2134203393883443357_4.jpg` | jpg | 226.107 | 2048×1152 | `E224E9A509BDDFA1866CF571F190617B7C0B1096F606EBF9D2F1F9D96718EC54` |
| `v158_15_ImgFirst_5.mp4` | mp4 | 23.650.231 | 8,26 s, 3840×2160 | `36B5D8287964CA65260EFA14103CD7C03CDAEA077B5B892E2EF367D97A23DB69` |
| `v158_15_ImgFirst_6.mp4` | mp4 | 12.270.449 | 3,77 s, 3840×2160 | `B7D7072F541DE7481676E2CA25A026CB63B0BA92C7EA76EE0B72DA1D5D645283` |
| `v158_15_ImgFirst_7.mp4` | mp4 | 9.102.628 | 3,14 s, 3840×2160 | `75777949EFB1361AB39ECCF64B22946EF3EBD240B3E8ACEB76B0B7D8BE7D5BEF` |
| `v158_15_ImgFirst_8.mp4` | mp4 | 8.573.595 | 3,02 s, 3840×2160 | `0EF7B34A0C8D7F3C74F09E6B2F9BB80DE35D1FE18458B3E0E8DF97CEA488BA7E` |
| `v158_14_VideoFirst_1.mp4` | mp4 | 1.928.843 | 22,85 s, 720×1280 | `B9FEF225915A635C57EFE88169184FA813F1CC9A8DA35E31506880BFC43E6D2A` |
| `v158_14_VideoFirst_2.mp4` | mp4 | 1.233.976 | 11,67 s, 720×1280 | `3DEC704A1003A208E026DC80ADEAAB4DB3EC7B4C1497A8A3FA6A3E7340219CF2` |
| `@InsidConflict_2134183337631867207_3.jpg` | jpg | 71.653 | 966×1700 | `D49EF26BF3D483852B55F56C79C1C400EDC68231A4961916AF5C09106AFDC801` |
| `@InsidConflict_2134183337631867207_4.jpg` | jpg | 71.947 | 1344×1728 | `3429778A3C5E5E5B003C0813A645F1FDC663E380689B001866B6ECE7D2D2CE88` |
| `v158_img_oida.jpg` | jpg | 159.971 | 1080×1072 | `44CB6B7748A27C8CC6FEF1D4A115E354E9A2ABC694276103EF46F0A222B19E3F` |
| `v158_video_jonas.mp4` | mp4 | 18.050.844 | 29,68 s, 1264×1592 | `11E9BF7008055106C65FCB5665B8B117918DD8D66791788342621D64CF3A14F3` |
| `v158_gif_1.mp4` | mp4 | 436.881 | 3,5 s, 800×744 | `06F0FA7AF736842643F6A2DB0A771D84E7109B01E97FED8D8FECD7C83E85E6C8` |
| `@yeodangjeodang_2134184767528518070_2.mp4` | mp4 | 318.742 | 2,52 s, 800×800 | `8F36D21B7E4AF5905FEC8BFD9ECB60A75E4CE3A051DB1131222A8AEB2A402B01` |

**Aufräumen:** Externer Chrome per `Browser.close` beendet (0 Prozesse der
Kopie und des Original-Profils), Profilkopie `xl-profil-test58` gelöscht.
`E:\Downloads\!rar` unverändert (nur die 5 vorbestehenden Dateien, darunter
zwei Nutzerdownloads vom 20.12.2026 08:33/08:34, die nicht angefasst wurden).
Die 16 Testdateien liegen ausschließlich in `Ausgabe/dl-test-v1.0.58`
(gitignored). Die temporären Hilfsskripte der Prüfung liegen unter
`…\Temp\opencode\xl58-*` außerhalb des Repos.

## 5. Was seit dem vorherigen Release v1.0.49 in v1.0.50–v1.0.58 steckt (Kurzüberblick)

- v1.0.50: Prozent-Badge sitzt im Button; Klick öffnet wieder die Abbruchabfrage.
- v1.0.51: Engagement-Leiste in der Timeline auch ohne `role="group"`/`aria-label` über `data-engagement-action`-Marker gefunden.
- v1.0.52: Capture-Listener auf `document`; geklonte Buttons nach X-Re-Render bleiben klickbar.
- v1.0.53: HLS/Broadcast ohne Datei-Handle und bei mehreren Videos per Blob → `GM_download`/`<a download>`; Handle-Streaming bleibt bevorzugt.
- v1.0.54: abgefangene Dateiauswahl (Interception-`AbortError`) → Blob-Fallback; echter Abbruch bleibt Abbruch.
- v1.0.55: Speicher-Fallback puffert Segmente als Blob-Teile statt als Uint8Array im JS-Heap.
- v1.0.56: ohne Handle temporäre OPFS-Datei (Streaming auf Disk) → File → `GM_download(blob:)`; Cleanup nach 60 s; OPFS-Fehler → Blob-Puffer.
- v1.0.57: frühe Dateitypauswahl aus der synchronen DOM-Reihenfolge (`firstDomMediaExtension`) statt pauschal `.mp4`; korrekte Endung, kein falscher 0-Byte-Platzhalter.
- v1.0.58: die zwei Nachbesserungen aus Abschnitt 2.

## 6. Verbleibende Einschränkungen

- **Timeout-/Abort-Fix nicht live provoziert:** Der 60-s-Timeout in
  `hlsFetchBrowser` und fremde `AbortError`s sind durch VM-Regressionstests
  belegt; im Praxislauf wurde kein künstlicher Timeout erzeugt. Der echte
  Dialogabbruch wurde praktisch geprüft (Abschnitt 4).
- **DOM-`.m3u8`-Quelle:** Der Fix ist durch einen Regressionstest belegt; ob X
  derzeit irgendwo `<video src="…m3u8">` rendert, wurde nicht live beobachtet
  (die üblichen Videoquellen kommen über den gestarteten Player/HLS).
- **`GM_download`-Fallback bei nicht auflösbarer Videoquelle:** Bleibt als
  Sicherheitsnetz; bereits vom Browser angelegte Dateien werden nicht
  nachträglich gelöscht (Schutz möglicher Benutzerdateien).
- **`card_img`/Broadcast/TS:** bewusst kein früher DOM-Picker; sie laufen nach
  der Metadatenauflösung über den bestehenden `GM_download`-Weg.
  TS-Aufzeichnungen melden ggf. beim ersten Klick sichtbar
  `HLS_CONTAINER_MISMATCH` und laden beim nächsten Klick als `.ts`.
- **OPFS-Temp:** Wird 60 s nach dem Download entfernt; bei Absturz in diesem
  Fenster kann `xl-tmp-*` liegen bleiben. Ohne OPFS greift der Blob-Puffer im
  RAM (bei Riesen-Videos speicherhungrig).
- **Testumgebung:** Praktisch belegt mit externem Chrome und Profilkopie;
  Original-/Yandex-Profil des Nutzers wurden nicht verändert und nicht in
  dieser Sitzung getestet. Playwright fängt Dateidialoge weiterhin ab.
- **Lange Einzelvideos:** Die großen Nachweise aus v1.0.54–v1.0.56 (445 MB,
  108 MB, 1,25 GB, 2,32 GB, alle bis `ended`) wurden in dieser Sitzung nicht
  erneut geladen; sie bleiben als Nice-to-have-/Vorgängernachweise dokumentiert.
- **GitHub Actions:** Die Repository-Berechtigung meldet `enabled: true`, es
  sind aber 0 Workflows definiert; durch den Push wurde kein Actions-Lauf und
  kein kostenpflichtiger Prozess ausgelöst (Prüfung vor dem Push, siehe
  Abschnitt 7).

## 7. Veröffentlichung

- **GitHub:** Commit `23a31fd4fc1d2866167167bb23c8946752bf2c59` auf `main` gepusht
  (`848bf65..23a31fd`); `origin/main` = lokaler HEAD = Remote-HEAD. Leichtgewichtiger
  Tag `v1.0.58` auf denselben Commit gepusht. GitHub-Release `v1.0.58` erstellt
  (kein Entwurf, kein Prerelease, Ziel `main`, Asset `xLoader-v1.0.58.user.js`).
  **Release-Asset, GitHub-Raw `main`, lokale Arbeitsdatei und Archiv sind
  byteidentisch:** je 213.941 Bytes, SHA-256
  `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`;
  Raw liefert `@version 1.0.58`.
  - Release-URL: https://github.com/immerzu/xLoader/releases/tag/v1.0.58
  - Asset: https://github.com/immerzu/xLoader/releases/download/v1.0.58/xLoader-v1.0.58.user.js
- **GitHub-Workflows:** Vor dem Push geprüft: `actions/permissions` meldet
  `enabled: true`, aber `actions/workflows` = **0 Workflows**, kein `.github`-Verzeichnis
  im Remote oder lokal; durch den Push wurde kein Actions-Lauf und kein
  kostenpflichtiger Prozess ausgelöst.
- **Greasy Fork:** Der GitHub-Webhook hat v1.0.58 automatisch synchronisiert
  (kein manueller Upload und kein Admin-Trigger durch den Agenten). Unabhängig
  im Browser (Playwright, angemeldet als `immerzu`) abgerufen:
  - Skriptseite https://greasyfork.org/de/scripts/589456-xloader zeigt **Version 1.0.58**
    (Größe 209 KB);
  - Versionsseite https://greasyfork.org/de/scripts/589456-xloader/versions führt oben
    **v1.0.58** mit Eintrag „v1.0.58: keine stillen Abort-/Timeout-Fehler,
    DOM-HLS als MP4; 181 Tests“;
  - Quelltextseite https://greasyfork.org/de/scripts/589456-xloader/code zeigt
    `@version      1.0.58`, 4.077 Zeilen in der Ansicht; Metablock ohne
    `@updateURL`/`@downloadURL`.
  - **Grenze:** Ein vollständiger byteweiser Inhaltsvergleich der GF-Fassung
    gegen die lokale Quelle (nach Entfernen der GF-eigenen URL-Zeilen) wurde
    **nicht abgeschlossen**. Bestätigt sind der automatische Sync und die
    Versions-/Quelltextanzeige 1.0.58; der `innerText` der Quelltextansicht eignet
    sich nicht als Byte-Vergleich (213.123 Zeichen, Hash `55C4D70E…FE8C7`, die
    Ansicht normalisiert Zeilen/Leerzeichen). Der noch laufende Vergleich wurde
    auf Nutzeranweisung „Stop!“ abgebrochen; der lokale Hilfsprozess wurde beendet.
- **Browser-Vorkommnis:** Eine Navigation auf `update.greasyfork.org` löste im
  Playwright-Browser Tampermonkeys Installationsseite aus; der Agent hat dort
  nichts bestätigt oder geklickt und keine Installation ausgelöst. Der Nutzer
  hat das Skript anschließend selbst im Playwright-Browser aktualisiert; der
  Browser wurde vom Agenten nicht geschlossen und das Profil nicht weiter
  verändert.
