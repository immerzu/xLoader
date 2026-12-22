# HANDOVER v1.0.59 — Zitat-/Selbstzitat-ID und Handle, Player-Gruppe im x-web-DOM

Stand: 2026-12-22. **Lokale, geprüfte Fassung auf Review-Branch `review/v1.0.59`; nicht
veröffentlicht, kein Push auf `main`, kein Tag, kein Release, kein Greasy-Fork-Sync.**
Veröffentlicht bleibt **v1.0.58** (Commit `85c3ac8`, Tag/Release `v1.0.58`, Greasy Fork 1.0.58).

- Branch: `review/v1.0.59` (von `main` `85c3ac8`), gepusht auf `origin/review/v1.0.59`.
- Erster Commit (Code/Tests/Doku-Zwischenstand): `a8136484cba0681ea245412d8054ac94d00a8ee5`.
- Zweiter Commit (finale Doku): HEAD von `review/v1.0.59` (`git log --oneline -1`).
- Arbeitsdatei: `xLoader.user.js`, `@version 1.0.59`, **221.112 Bytes**, SHA-256
  `CEEC1069E7CB565A62FBB4FBCF36CBDA3CB3E5EDF24A687CF7648B4931681854`.
  Archiv `Ausgabe/xLoader-v1.0.59.user.js` byteidentisch (gitignored).

## 1. Ursachen und Korrekturen

### 1.1 M01 — gemeldeter Beitrag `Stephen_1Q/status/2135096010632568994`

- **Symptom (v1.0.58, veröffentlicht):** Button am Beitrag, Klick endete beim Nutzer in
  `xLoader: Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)` und einer
  0-Byte-Datei `@Juliedonuts_1980664613026066813_1.mp4`; im Playwright-Nachvollzug mit v1.0.58:
  `Download-Button eingefügt für Tweet 1980664613026066813` (falscher Tweet) und
  `Lade Medien 1/1 → @Juliedonuts_1980664613026066813_1.mp4`.
- **DOM (belegt):** X rendert den zitierten Tweet (seit 22.12.2026) nicht mehr als
  eingebettetes `<article>`, sondern als **Badge-Link** `a[href="/Juliedonuts/status/1980664613026066813"]`
  mit Avatar und Text **vor** dem eigenen Datums-Link
  `a[href="/Stephen_1Q/status/2135096010632568994"]` (Text „20:32 · 21. Dez. 2026“); kein
  `<time>` mehr; der Video-Poster (`amplify_video_thumb/1980664413393768448`) liegt in
  `div[role="group"][aria-label="Video"]` und in keinem Status-Link.
- **Ursache:** `getTweetId` (erster „sauberer“ Status-Link) und `getHandle` (erster
  Status-Link) nahmen den Zitat-Badge-Link. Folge: falsche ID/Handle → Dateiname
  `@Juliedonuts_…`; API/Prefetch unter falscher ID (404), Syndication 403; Medienauflösung
  bzw. Picker-Auswahl unter falscher Zuordnung → 0 Bytes/Toast.
- **Korrektur (allgemein, kein beitragsspezifischer Fall):**
  - Neu `authorHandleOf(tweet)`: erster reiner Profil-Link `/handle` im Artikel.
  - `getTweetId`: unter allen Status-Links mit Autor-Handle wird die **häufigste ID**
    gewählt (eigener Tweet: Datum + Analytics + Quotes); bei Gleichstand gewinnt der
    **letzte** Link im DOM; `aria-hidden="true"`-Overlays werden ignoriert; in den Fallbacks
    2b/3 werden `aria-hidden`-Overlays und Zitat-Badge-Links mit Avatar übersprungen.
  - `getHandle`: `data-testid="User-Name"` → `authorHandleOf` → erster sichtbarer
    Status-Link ohne Avatar → `data-href`.
- **Zusatzfall Selbst-Zitat (`RDog861/status/2135108923229442067`):** Der Zitat-Overlay-Link
  (`<a aria-hidden="true" class="absolute inset-0 pointer-events-none" href="/RDog861/status/2135091886989930728">`)
  trägt denselben Handle wie der Autor. Deshalb die Mehrheits-/Letzter-Link-Regel statt
  „erster Link mit Autor-Handle“ (sonst wieder falsche Zitat-ID).

### 1.2 Player-Auflösung in `div[role="group"][aria-label="Video"]`

- **Ursache:** `resolvePosterVideoUrls` suchte den Player über
  `div[role="button"]`/data-testid oder `posterEl.parentElement`. Im neuen x-web-DOM liegt der
  Poster nur in einem Wrapper-Div innerhalb der Video-Gruppe; `player` enthielt kein
  `<video>`, `clickVideoPlayerToPlay` klickte den Poster-Wrapper statt des sichtbaren
  Abspielen-Buttons; das Video wurde nicht gefunden/pausiert.
- **Korrektur:** `clickVideoPlayerToPlay` sucht die Video-Gruppe über Video/Container
  (`div[role="group"]`, nur mit `<video>` oder `aria-label` „Video“; Antwortleisten werden
  nie als Player benutzt) und klickt den ersten sichtbaren `button` (ohne `aria-hidden`);
  `resolvePosterVideoUrls` findet das `<video>` zusätzlich über die Gruppe bzw. den nächsten
  Vorfahren mit Video; das Pausieren im `finally` nutzt `targets[v].video`.
- **Hinweis:** Der separate Einzelvideo-Fall lief bereits; die Korrektur macht die Auflösung
  für Poster in der Video-Gruppe (u. a. M01) zuverlässig.

### 1.3 Weitere v1.0.59-Punkte (aus vorheriger Runde, in `a813648` bzw. `main`-Vorgänger)

- In v1.0.58 bereits enthalten: keine stillen Fehler bei 60-s-Timeout/fremden `AbortError`s
  (`downloadAbortError`/`xloaderCancelled`), DOM-`.m3u8` → `{ext:'mp4', hls:true}`,
  `firstDomMediaExtension`-Endungen, Blob/OPFS- und `GM_download`-Fallbacks.
- Neu in v1.0.59: zusätzlich zu 1.1/1.2 der Player-Gruppen-Fix und die Selbst-Zitat-Regel.

## 2. Automatisierte Tests (vor/nach)

- Vorher (`main` `85c3ac8` / v1.0.58): **181/181** in 12 Dateien (`fixes` 16).
- Nachher (`review/v1.0.59`, v1.0.59): **190/190** in 12 Dateien, 0 Fehler
  (Node.js v26.12.1, `node --check` OK), einzeln im Projektstamm:
  action-bar 11, button-click 7, dom-media 12, download-flow 49, fixes 25, hardening 23,
  hls-fallback 11, hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 19,
  watchdog 19.
- **Neue Regressionstests in `tests/fixes.test.cjs` (9):**
  - `F11a` getTweetId: Zitat-Badge vor eigenem Datums-Link → eigene ID (Handle-Abgleich)
  - `F11b` getHandle: Zitat-Badge → eigener Autor über Profil-Link
  - `F11c` getTweetId: Zitat-Badge (Avatar) wird ohne Profil-Link übersprungen
  - `F11d` getHandle: Zitat-Badge (Avatar) wird ohne Profil-Link übersprungen
  - `F12a` resolvePosterVideoUrls (Video-Gruppe): Play-Button geklickt, nicht Poster-Wrapper
  - `F12b` resolvePosterVideoUrls (Video-Gruppe): Video pausiert und stummgeschaltet
  - `F13a` getTweetId: Selbst-Zitat (Overlay gleicher Handle + Analytics/Quotes) → eigene ID
  - `F13b` getTweetId: Selbst-Zitat ohne Analytics/Quotes (Gleichstand) → eigener Datums-Link
  - `F13c` getHandle: Selbst-Zitat → eigener Autor
- Gegenproben: F11a–d rot gegen v1.0.58; F12a/b gegen die Zwischenfassung rot
  (Play-Button 0, Poster-Wrapper geklickt).

## 3. Praktische Prüfung (Playwright-MCP-Browser, eine Instanz, Originalprofil)

- Browser: Chromium 1247, PID 31216, Profil `…\Google\Chrome for Testing\User Data`,
  Tampermonkey 5.5.1; v1.0.59 (221.112 B) per Tampermonkey-Update im Browser installiert.
  Keine Erweiterung entfernt/deaktiviert; keine parallele Instanz.
- **M01 vor/nach:**
  - v1.0.58: Startlog `xLoader v1.0.58 aktiv`; Button für `1980664613026066813`; Klick →
    `Lade Medien 1/1 → @Juliedonuts_1980664613026066813_1.mp4` (falscher Name); native
    Picker-Situation beim Nutzer: 0-Byte-Datei + Toast.
  - v1.0.59: Startlog `xLoader v1.0.59 aktiv`; `Download-Button eingefügt für Tweet
    2135096010632568994`; Klick → `Lade Medien 1/1 → @Stephen_1Q_2135096010632568994_1.mp4`
    → `Gespeichert`, Badge `100%`, keine Toasts. Datei 3.605.667 B, H.264 888×1104 + AAC,
    68,24 s, Decode Exit 0.
- **Medienabdeckung:** Einzelvideo (Jonas, TDrygala), Langvideo (OliverJanich 63:43, 445 MB),
  HLS (alle Videos; explizit KarlKautabak/2134183558516220145, TDrygala, Shinsho),
  mehrere Videos (Shinsho_ni 2, freiformation 5×4K, InsidConflict 2), Bilder (Einzel- und
  Mehrfachbilder), GIFs (yeodangjeodang 2), zitierte Beiträge (u. a. self RDog861, fremde
  Zitate aus Video-Suche), gemischte Medien (freiformation 8, InsidConflict 4,
  Iran_in_India, yukivey111).

## 4. Testreihe (≥30 Beiträge, Einzelergebnisse)

Testordner: `Ausgabe/dl-test-v1.0.59/` (gitignored). **48 Mediendateien**, gesamt
**685.712.956 Bytes** (31 MP4, 16 JPEG, 1 WebP-Vorschau). `validierung.json`: ffprobe-Streams,
Dauer, Magic, Größe, SHA-256, Decode-Exit/stderr. **0 Decode-Fehler.** Alle MP4 enthalten
Audio (AAC), außer den beiden GIF-MP4s (026, naturgemäß stumm). ffmpeg-Muxer-Hinweise
(„non monotonically increasing dts“) bei 013_C4Defence, 015_at_kaya05, 029_JonasToegel –
Streams und Decoder vollständig (Exit 0, H.264+AAC).

| # | Beitrag (URL-Pfad) | Typ | Dateien (Nummer_Name) | Bytes | Validierung |
|---|---|---|---|---|---|
| M01 | /Stephen_1Q/status/2135096010632568994 | Zitat + Video | 000_Stephen_1Q…_1.mp4 | 3.605.667 | H.264 888×1104 + AAC 68,24 s, decode 0 |
| 1 | /FrankSteppat/status/2134910665311621259 | Video | 001_FrankSteppat…_1.mp4 | 4.049.267 | H.264 1280×720 + AAC 58,64 s, 0 |
| 2 | /17thletterQQ/status/2135069244442218560 | Video | 002_17thletterQQ…_1.mp4 | 4.371.617 | H.264 640×350 + AAC 183,16 s, 0 |
| 3 | /Mathias73901401/status/2134719698080268709 | Video | 003_Mathias73901401…_1.mp4 | 11.941.262 | H.264 576×1024 + AAC 97,24 s, 0 |
| 4 | /Fa21519230/status/2135050627734708731 | Video | 004_Fa21519230…_1.mp4 | 12.243.211 | H.264 528×640 + AAC 422,14 s, 0 |
| 5 | /Iran_in_India/status/2135258213821927596 | Bild | 005_Iran_in_India…_1.jpg | 111.497 | JPEG 1200×675, decode 0 |
| 6 | /RDog861/status/2135108923229442067 | Selbst-Zitat + Video | 006_RDog861…_1.mp4 | 959.429 | H.264 352×640 + AAC 13,57 s, 0 |
| 7 | /DeepLeaksHQ/status/2135109476927852894 | Video | 007_DeepLeaksHQ…_1.mp4 | 1.277.927 | H.264 480×256 + AAC 130,87 s, 0 |
| 8 | /HassanAusSyrien/status/2135111725036773819 | Bild | 008_HassanAusSyrien…_1.jpg | 230.407 | JPEG 1280×720, 0 |
| 9 | /oida_grantler/status/2135258510107595212 | Bild | 009_oida_grantler…_1.jpg | 92.009 | JPEG 1059×683, 0 |
| 10 | /KarlKautabak/status/2135256330243871227 | Bild | 010_KarlKautabak…_1.jpg | 35.249 | JPEG 478×645, 0 (2. Versuch) |
| 11 | /kensyshy/status/2135260909475885219 | Video + Zitat | 011_kensyshy…_1.mp4 | 2.046.935 | H.264 1280×720 + AAC 11,42 s, 0 |
| 12 | /Yksel40768523/status/2135260905881403394 | Video + Zitat | 012_Yksel40768523…_1.mp4 | 14.223.653 | H.264 848×480 + AAC 267,5 s, 0 |
| 13 | /wolf137xsc4228/status/2135260905361269018 | **X-Inhaltswarnung** | 014_wolf137…webp | 940 | nur Vorschau-WebP 200×200 – ausgeschlossen |
| 14 | /C4Defence/status/2135260902576316674 | Video | 013_C4Defence…_1.mp4 | 15.986.264 | H.264 1920×1080 + AAC 51,3 s, 0 (DTS-Hinweis) |
| 15 | /at_kaya05/status/2135260901188276445 | Video | 015_at_kaya05…_1.mp4 | 1.694.878 | H.264 1280×592 + AAC 10,05 s, 0 (DTS-Hinweis) |
| 16 | /99per_cent_vivi/status/2135260900424610074 | Video + Zitat | 016_99per_cent_vivi…_1.mp4 | 918.776 | H.264 720×716 + AAC 10,34 s, 0 |
| 17 | /prettyvitchk/status/2135260899665448968 | Video + Zitat | 017_prettyvitchk…_1.mp4 | 281.933 | H.264 720×726 + AAC 6,73 s, 0 |
| 18 | /bakedbysaku/status/2135260899451768901 | Video + Zitat | 018_bakedbysaku…_1.mp4 | 2.798.062 | H.264 1080×1920 + AAC 8,75 s, 0 |
| 19 | /Alohappee/status/2135260899439259995 | Video | 019_Alohappee…_1.mp4 | 2.492.292 | H.264 720×1280 + AAC 12,08 s, 0 |
| 20 | /trulyhumanIST/status/2135260899283984543 | Video | 020_trulyhumanIST…_1.mp4 | 35.042.724 | H.264 1080×1920 + AAC 62,07 s, 0 |
| 21 | /retona/status/2135261019127873601 | 4 Bilder | 021_retona…_1..4.jpg | 277.897 / 526.986 / 623.658 / 347.345 | JPEG 2048×1365 (3×), 1365×2048, 0 |
| 22 | /ch_mitsch/status/2134909945397035145 | Bild (Ersatz) | 022_ch_mitsch…_1.jpg | 36.389 | JPEG 640×360, 0 |
| 23 | /yukivey111/status/2135261017206923470 | 2 Bilder + Zitat | 025_yukivey111…_1.jpg, _2.jpg | 67.464 / 321.716 | JPEG 1108×534, 1200×1500, 0 |
| 24 | /freiformation/status/2134203393883443357 | gemischt (3 JPG + 5×4K) | 023_freiformation…_1..8 | 324.136 / 84.391 / 22.446.444 / 226.107 / 23.650.231 / 12.270.449 / 9.102.628 / 8.573.595 | 5 MP4 H.264 3840×2160 + AAC, 7,0/8,3/3,82/3,18/3,06 s, 0; JPEG dekodiert |
| 25 | /InsidConflict/status/2134204279858831737 | gemischt (2 MP4 + 2 JPG) | 024_InsidConflict…_1..4 | 1.928.843 / 1.233.976 / 71.653 / 71.947 | 2 MP4 720×1280 + AAC 22,91/11,73 s, 0; JPEG 966×1700, 1344×1728 |
| 26 | /yeodangjeodang/status/2134184767528518070 | 2 GIFs | 026_yeodangjeodang…_1.mp4, _2.mp4 | 436.881 / 318.742 | H.264 800×744 (3,5 s) / 800×800 (2,52 s), 0; GIFs ohne Audio |
| 27 | /KarlKautabak/status/2134183558516220145 | HLS-Einzelvideo | 027_KarlKautabak…_1.mp4 | 7.866.160 | H.264 576×1024 + AAC 76,18 s, 0 |
| 28 | /TDrygala/status/2133941013274038377 | HLS | 028_TDrygala…_1.mp4 | 12.959.353 | H.264 720×1280 + AAC 109,05 s, 0 |
| 29 | /JonasToegel/status/2134209499397304606 | Einzelvideo | 029_JonasToegel…_1.mp4 | 18.050.844 | H.264 1264×1592 + AAC 29,73 s, 0 (DTS-Hinweis) |
| 30 | /Shinsho_ni/status/2134231502606999884 | 2 Videos | 030_Shinsho_ni…_1.mp4, _2.mp4 | 1.991.783 / 1.811.818 | H.264 1280×720 + AAC 19,08 s / 17,86 s, 0 |
| 31 | /OliverJanich/status/2134206230394802464 | Langvideo 63:43 | 031_OliverJanich…_1.mp4 | 445.687.521 | H.264 1268×712 + AAC 3823,23 s, decode 0 |

Ergebnis: **30 verfügbare Testbeiträge + M01 = 31 erfolgreich**, dazu 1 ausgeschlossener
Beitrag (wolf137xsc4228, Inhaltswarnung). yukivey111 zählt als 23. Beitrag (2/2 JPG).
**Kein stiller Abbruch, keine 0-Byte-Datei.**

### 4.1 yukivey111 — Einordnung (geklärt, kein xLoader-Fehler)

- Beitrag: 2 Medienbilder (`pbs.twimg.com/media/…`) + Zitat-Link `/CDP2017/status/2134952016464220486`;
  kein `<article>`-Zitat; Engagement-Leiste `div[role=group]` („1 Repost …“) + `data-engagement-action`.
- Erster Test: nach 4,5 s kein Button (`browser_find` leer). Ursache: X rendert Medien/Leiste
  verzögert; `processTweet` plant dann `scheduleTweetRecheck` (bis 3×2 s). Logs zeigen
  `Download-Button eingefügt für Tweet 2135261017206923470` **nach** `Initialer Scan: 4`.
- Nach 8 s: Button vorhanden; Klick → `Lade Medien 1/2 → @yukivey111_…_1.jpg`,
  `Gespeichert`, `Lade Medien 2/2 → …_2.jpg`, `Gespeichert`; keine Toasts. Kein Fix nötig;
  Testrunner wartete zu kurz (jetzt Button-Wartezeit bis 14 s).

### 4.2 wolf137xsc4228 — externe Zugriffsbeschränkung

- Beitrag mit X-Inhaltswarnung („Nicht jugendfreier Inhalt“): Das Medium ist verdeckt; im
  DOM liegt nur ein 940-Byte-WebP-Vorschaubild (`pbs.twimg.com/media/GxJIrSUagAAK-ZP?format=webp&name=240x240`).
  xLoader hat dieses Vorschaubild (als einziges sichtbares Medium) geladen – **nicht als
  Erfolg gewertet**, sondern als externe Beschränkung dokumentiert (014_wolf137…webp).

### 4.3 Weitere Beobachtungen

- **Einmalig `GM_download: not_succeeded`** bei Beitrag 10 (KarlKautabak-Bild) im direkten
  Batch (5. Download schnell nacheinander): Toast „1 von 1 fehlgeschlagen: GM_download:
  not_succeeded – Download konnte nicht gestartet werden“. Einzelwiederholung sofort
  erfolgreich (35.249 B JPEG, decode 0). Nicht reproduzierbar; als verbleibender
  Umgebungs-/GM_download-Mangel dokumentiert (kein Fallback für `not_succeeded` in
  `downloadUrl`; klare Fehlermeldung vorhanden).
- **ffmpeg-DTS-Hinweise** (013, 015, 029): Decode Exit 0, Audio/Video vollständig; nur
  Muxer-Warnungen über doppelte Zeitstempel aus den X-HLS-Segmenten.
- **API/Syndication:** conversation-API 404, Syndication 403 (extern) – Download über
  DOM/HLS/Performance-Puffer; Playwright fängt den Dateidialog ab (Browser-Download-Fallback);
  nativer Dialogpfad wurde nicht erneut geprüft.

## 5. Veröffentlichung / Git

- Review-Branch `review/v1.0.59`: Code-/Test-Commit `a813648` (erster Push) + finaler
  Doku-Commit (HEAD). Kein Push auf `main` (`main` = `85c3ac8`), kein Tag, kein Release,
  keine Greasy-Fork-Veröffentlichung; `actions/workflows` = 0.
- Nicht angefasst: `E:\Downloads\!rar` (dort weiterhin der vorbestehende 0-Byte-Rest
  `@Juliedonuts_1980664613026066813_1.mp4` von 06:40), `xcodex-costs.user.js`,
  Original-Profil-Erweiterungen; Browser läuft als eine Instanz (PID 31216).
- Testartefakte: `Ausgabe/dl-test-v1.0.59/` (48 Mediendateien, `validierung.json`,
  `testliste.json`, `TESTBERICHT_v1.0.59.md`); nicht versioniert (`Ausgabe/` ignoriert).
