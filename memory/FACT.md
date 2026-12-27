# xLoader — FACT SHEET (Stand: 2026-12-23, Review-Branch `review/robustness-v1.0.68`, Kandidat **v1.0.70 nicht veröffentlicht**; veröffentlicht bleibt **v1.0.67** auf GitHub `main`/Tag/Release `v1.0.67` und Greasy Fork. Review v1.0.70: **215.799 B, 4.266 Zeilen**, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`, **268/268 Tests** in 17 Dateien, Agent-A-Review `67f5db5` bestätigt R-A6; M7-Nutzerentscheidung/M8 offen. Bereinigung 2026-12-23: 5,60 GB Testartefakte entfernt, siehe `memory/CLEANUP_2026-12-23.md`)

Dauerhaftes Projektwissen zum xLoader-Userscript. Bei Änderungen immer die
Stand-Zeile oben aktualisieren. Vollständiger Changelog: Kommentar oben in
`xLoader.user.js` (dort steht der Review-Kopf v1.0.70; die älteren Einträge
reichen bis v1.0.4 zurück, vollständige Historie in `docs/CHANGELOG.md`).

## Kerndaten

- **Projekt-Root:** `F:\001_Coding_Projekte\xLoader\`
- **Quellcode/Build (Review-Kandidat v1.0.70):** `src/` (16 Module: 00-metablock … 15-ui-init), `build.mjs` (Node-Bordmittel, `node build.mjs`, `--check`), `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`, `tests/build.test.cjs`; gebaute `xLoader.user.js` = **215.799 B, 4.266 Zeilen**, `@version 1.0.70`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`; **268/268 Tests** in 17 Dateien (action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 15, progress-badge 4, progressive-media 19, robustness 16, robustness-002 17, robustness-003 8, watchdog 19). **Veröffentlicht bleibt v1.0.67** (200.582 B, 3.964 Zeilen, 225/225 Tests in 13 Dateien); dazwischen Review v1.0.68 (243/243, 15 Dateien) und v1.0.69 (260/260, 16 Dateien). Ältere Stände: v1.0.66 (196.794 B, 221 Tests), v1.0.65 (196.634 B, 218 Tests), v1.0.64 (192.984 B, 216 Tests), v1.0.63 (190.163 B, 209 Tests, Modulstruktur `6aec199`).
- **Arbeitsdatei (Review v1.0.70):** `xLoader.user.js` (Projektstamm, `@version 1.0.70`, **215.799 Bytes**, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`, identisch mit `Ausgabe/xLoader-v1.0.70.user.js`). Enthält kanonischen Tweet-Besitzer (`resolveTweetContainer`/`queryTweetContainers`: `article` immer Grenze, alternative Container nur eigenständig ohne umgebenden Treffer oder mit eigener Identität, Struktur-Wrapper gehören zum äußeren Tweet), adaptive Erkennung `article, [role="article"], [data-testid="tweet"]`, Konfliktprüfung der Identitätssignale, logische Medien-Deduplizierung in API und DOM-Merge, `video[poster]`/API-Schema-Aliase, Diagnose ohne Skript-URL. **Nicht veröffentlicht**; `main`/Installation/Auto-Update zeigen weiterhin auf v1.0.67. Maßgeblich: Changelog-Kopf, `docs/ROBUSTNESS_003_R-A6.md`, `memory/HANDOVER_v1.0.70.md`, `memory/HANDOVER_v1.0.67.md`.
- **Versionsarchive:** seit v1.0.24 `Ausgabe/xLoader-v1.0.X.user.js`, ältere Archive `xLoader-v1.0.X.js`. `Ausgabe/` bleibt gitignored und wird nie committet.
- **Git-Repo:** `immerzu/xLoader` (Branch `main`) — Git-Autor **immerzu** (repo-local `user.name`/`user.email` setzen, NICHT global ändern).
- **Greasy Fork:** Skript **589456** (`https://greasyfork.org/de/scripts/589456-xloader`), Account `immerzu`.
- **Webhook (Hauptweg seit 05.08.2026):** GitHub-Hook 661732365 (push-Event) → GF-Skript-Sync „Automatisch“, Sync-URL `https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js`. Commit+Push genügt; manueller GF-Upload nur Fallback.
- **Auto-Update im Skript:** `@updateURL`/`@downloadURL` = raw GitHub `main`.
- **Install-Link:** `https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js` (Tampermonkey bietet Installation an).
- **Zweck:** Ein Downloadbutton pro Tweet mit Medien. Unterstützte Browser wählen das erste Ziel vor dem Streaming-Transfer; fehlende Benutzeraktivierung/API nutzt GM_download. Prefetch reduziert die Metadatensuche.
- **Aktueller Arbeitsstand:** Veröffentlicht ist **v1.0.67** (2026-12-23, Tag/Release `v1.0.67` auf `bae3819a2738b581a3d5cb72f5855195ac79ab77`, `main`-Doku-HEAD `96879f5740bc445f1c64f681018246270cb9be80`, GitHub-Release `v1.0.67`, Greasy Fork 1.0.67): 200.582 B, 3.964 Zeilen, SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`, 225/225 Tests, 16 Module; Details `HANDOVER_v1.0.67.md` und `docs/ARCHITECTURE.md`. **Aktueller Review-Kandidat v1.0.70** auf `review/robustness-v1.0.68`: 215.799 B, 4.266 Zeilen, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`, 268/268 Tests in 17 Dateien; Agent-A-Review `67f5db5` bestätigt R-A6/C07.1/C07.3, offen bleiben [S] (native Dialogmatrix, Stille-Browsercheck, tiefere Realbrowser-Reihe), C06.5/C07.2/C07.4 und M8 (eigene Freigabe). Details `HANDOVER_v1.0.70.md`, `docs/ROBUSTNESS_003_R-A6.md`, `docs/ROBUSTNESS_CHECKLIST.md`. Vorher veröffentlicht war v1.0.58 (Commit `23a31fd`, Greasy Fork 1.0.58; Details `HANDOVER_v1.0.58.md`). v1.0.66 (196.794 B, 221 Tests), v1.0.65 (196.634 B, 218 Tests), v1.0.64 (192.984 B, 216 Tests), v1.0.63 (`6aec199`, 190.163 B, 209 Tests) und v1.0.62 (`d09f69a`) sind im Gitverlauf enthalten.
- **Geprüfte Arbeitsfassung v1.0.59 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, durch v1.0.60 abgelöst):** 221.112 B, SHA-256 `CEEC1069E7CB565A62FBB4FBCF36CBDA3CB3E5EDF24A687CF7648B4931681854`, 190/190 Tests; Fixes: Zitat-Badge-/Selbst-Zitat-ID & Handle (Mehrheits-/Letzter-Link-Regel, `aria-hidden`-Overlays ignoriert), Player-Gruppe `div[role=group][aria-label="Video"]`; 31 Beiträge praktisch geprüft (48 Dateien, 685.712.956 B, 0 Decode-Fehler; Details `HANDOVER_v1.0.59.md`).
- **Arbeitsbaum:** `main` und `origin/main` auf `96879f5740bc445f1c64f681018246270cb9be80` (Doku zu v1.0.67 veröffentlicht; Tag/Release `v1.0.67` auf `bae3819a2738b581a3d5cb72f5855195ac79ab77`); Review-Branch `review/robustness-v1.0.68` auf `origin`-Stand `58f479ef1222db18bec739b5b66e5b283e8ca488` (Doku-Commit nach Agent-A-Review `67f5db5`; gepusht). Veröffentlichte Version bleibt **v1.0.67**; M8/Veröffentlichung von v1.0.70 benötigt ausdrückliche Freigabe. Weiterhin projektfremd/unversioniert `xcodex-costs.user.js`; keine weiteren offenen Veröffentlichungen.

## Arbeits- und Release-Stand (veröffentlicht v1.0.67)

- **Veröffentlichtes Release v1.0.67, 2026-12-23:** GitHub `main` Commit `bae3819a2738b581a3d5cb72f5855195ac79ab77`, Tag `v1.0.67`, Release https://github.com/immerzu/xLoader/releases/tag/v1.0.67 (Asset `xLoader-v1.0.67.user.js`, 200.582 B, SHA-256 `6CAF5E2A…AAA2`, kein Entwurf/Prerelease), `raw/main` byteidentisch, Greasy Fork 1.0.67 angeboten; GF-Rohdatei 200.558 B (nur `@downloadURL`/`@updateURL`-Zeilen durch GF-URLs ersetzt, nach Entfernen dieser Zeilen byteidentisch/SHA-256 `E60AAE07…2D12`). Native Speicherdialogmatrix und Stille-Gegencheck bleiben offen [S]. Details `memory/HANDOVER_v1.0.67.md`.

- **Gesicherte Arbeitsfassung v1.0.67, 2026-12-23 (Review-Branch `review/v1.0.59`, `XL-FIX-067`, jetzt veröffentlicht): HLS-Master streng chronologisch auswählen.**
  - **Ursache:** v1.0.66 ließ beim Merge den Observer-Cache pauschal gewinnen (`seen.master` überschrieb Live-Master) und aktualisierte den Cache ohne Zeitvergleich. Enthielt der Live-Puffer bereits eine neuere Master-URL, während der Cache noch die ältere hielt, wurde die alte URL gewählt; verspätete ältere Beobachtungen konnten neuere Quellen verdrängen.
  - **Fix in `src/13-media-resolver.js`:** Master-Kandidaten (`hlsMasterCandidate`) führen `startTime`, `responseEnd` und eine stabile Entdeckungsreihenfolge (`hlsMasterOrderFor`, max. 1000 Schlüssel). `isNewerHlsMasterCandidate` vergleicht zuerst `startTime`, dann `responseEnd`, dann Sequenz (Fallback ohne Zeitstempel). Live-Scan, Cache-Update und Merge nutzen denselben Vergleich; ältere verspätete Beobachtungen werden ignoriert. Puffer-Verlust-Cache, Picker, Audio und UI unverändert.
  - **Tests:** vier neue Chronologie-Regressionen in `tests/hls-sources.test.cjs`: neuere Live-URL gegen älteren Cache, verspätete ältere Beobachtung gegen neuere Live-URL, verspätete ältere Beobachtung gegen neueren Cache, gleicher `startTime` mit späterem `responseEnd`. Drei waren gegen v1.0.66 rot. Gesamt **225/225** in 13 Dateien (hls-sources 15).
  - **Version/Build:** `@version 1.0.67`, Metablock-Changelog, Init-Log, Build-Test; `node build.mjs --check` OK (16 Module, 200.582 B, 3.964 Zeilen), `node --check` OK; SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`; `Ausgabe/xLoader-v1.0.67.user.js` identisch.
  - **Playwright-Praxis:** Tampermonkey-Dashboard `1.0.67`, Startlog `xLoader v1.0.67 aktiv`. `DrLuetke`: alter 404-Master (`startTime` 9430,2 ms) vor neuer gültiger Master-URL (`startTime` 21632,7 ms) im Live-Puffer, neue URL gewählt, `Gespeichert`, Datei 2.127.397 B, SHA-256 `EB39E848…8787E`, H.264 576×1024 + AAC, 30,933 s, Decode 0. `sch79258`: nach `clearResourceTimings()` bei laufendem Video erneut geladen, 105.675.012 B, SHA-256 `18C38510…647C`, H.264 1920×1080 + AAC, 479,419 s, Decode 0. Beide über Playwright-Downloadfallback (File-Chooser abgefangen), kein nativer Speicherdialog [S].
  - **Git:** Ursprünglich auf `review/v1.0.59` gesichert; mit XL-RELEASE-067 auf `main` fast-forwarded, Tag/Release `v1.0.67`, Greasy Fork 1.0.67. Details `memory/HANDOVER_v1.0.67.md`.

- **Gesicherte Arbeitsfassung v1.0.66, 2026-12-23 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, `XL-FIX-066`, durch v1.0.67 abgelöst): aktuelle HLS-Master-URL gewinnt.**
  - **Ursache:** `collectVideoSourcesMap()` übernahm im Live-Puffer-Scan bei `master` nur den ersten Treffer; enthielt der Puffer eine alte und danach eine neue Master-URL derselben Media-ID, blieb die alte URL führend. Der Beobachtungs-Cache füllte nur fehlende Slots und konnte sie nicht ersetzen.
  - **Fix in `src/13-media-resolver.js`:** Live-Scan setzt `slot.master = u` für jeden Master-Treffer (späterer Eintrag gewinnt); beim Merge überschreibt `seen.master` (zuletzt beobachteter Master) einen älteren Live-Eintrag. Picker, Audio, Medienzuordnung und UI unverändert.
  - **Tests:** drei neue Regressionen in `tests/hls-sources.test.cjs`: alter+neuer Live-Eintrag, nur neuer beobachteter Master bei altem Live-Puffer, reine Live-Puffer-Reihenfolge ohne Observer. Erster Test gegen v1.0.65 rot (`old.m3u8` statt `new.m3u8`). Gesamt **221/221** in 13 Dateien (hls-sources 11).
  - **Version/Build:** `@version 1.0.66`, Metablock-Changelog, Init-Log, Build-Test; `node build.mjs --check` OK (16 Module, 196.794 B, 3.893 Zeilen), `node --check` OK; SHA-256 `343BE5B676F83886D4D149B8E7DE0A0F13CFE400AF4B772E2A2638CAD32B4F88`; `Ausgabe/xLoader-v1.0.66.user.js` identisch.
  - **Playwright-Praxis:** Tampermonkey-Dashboard `1.0.66`, Startlog `xLoader v1.0.66 aktiv`. `DrLuetke`: alte ungültige Master-URL(s) vor der neuen gültigen Master-URL im Puffer, neue URL gewählt, `Gespeichert`, Datei 2.127.397 B, SHA-256 `EB39E848…8787E`, H.264 576×1024 + AAC, 30,933 s, Decode 0. `sch79258`: nach `clearResourceTimings()` bei laufendem Video erneut geladen, 105.675.012 B, SHA-256 `18C38510…647C`, H.264 1920×1080 + AAC, 479,419 s, Decode 0. Beide über Playwright-Downloadfallback (File-Chooser abgefangen), kein nativer Speicherdialog [S].
  - **Git:** auf `review/v1.0.59` gesichert; kein main/Tag/Release/GF. Details `memory/HANDOVER_v1.0.66.md`.

- **Gesicherte Arbeitsfassung v1.0.65, 2026-12-23 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, `XL-FIX-065`, durch v1.0.66 abgelöst): HLS-Quellen überleben Performance-Puffer-Verlust.**
  - `PerformanceObserver` in `src/13-media-resolver.js` beobachtet ab Skriptstart Resource-Einträge (`type: 'resource'`, `buffered: true`) und merkt sich Master-/Video-/Audio-Playlists sowie progressive MP4s je Media-ID (max. 240 IDs; zuletzt beobachteter Master bevorzugt). `collectVideoSourcesMap` führt aktuelle Performance-Einträge mit den beobachteten Quellen zusammen.
  - **Ausgangsbefund:** Mit v1.0.64 im Playwright-Profil waren beide gemeldeten Beiträge im frischen Zustand vollständig ladbar; bei laufendem Video und geleertem/fehlendem Resource-Timing-Puffer meldete v1.0.64 `Keine Medien ...` und erzeugte keine Datei. Natürliche Puffergrenze 250 Einträge; Reproduktion per `performance.clearResourceTimings()` nach ca. 3 s Wiedergabe.
  - **Version/Build:** `@version 1.0.65`, Metablock-Changelog, Init-Log und `tests/build.test.cjs` angepasst. `node build.mjs --check` OK (16 Module, 196.634 B, 3.890 Zeilen); `node --check` OK. SHA-256 `AAFCD1D19DCD30AAF9C28A291FC9CA8F67535CB89C4A9D31EADC895C2A03101D`; `Ausgabe/xLoader-v1.0.65.user.js` identisch.
  - **Tests:** **218/218** in 13 Dateien, 0 Fehler (hls-sources 6→8: Puffer-Verlust, zuletzt beobachteter Master; action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, progress-badge 4, progressive-media 19, watchdog 19).
  - **Playwright-Praxis:** Tampermonkey-Dashboard `xLoader 1.0.65`, Startlog `xLoader v1.0.65 aktiv`. `DrLuetke/2135619419560693859`: 2.127.397 B, SHA-256 `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`, H.264 576×1024 + AAC, 30,933 s. `sch79258/2135442852725375055`: 105.675.012 B, SHA-256 `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`, H.264 1920×1080 + AAC, 479,419 s. Beide nach `clearResourceTimings()` bei laufendem Video per Playwright-Klick erneut geladen, ffmpeg-Dekodierung Exit 0, hashes identisch mit v1.0.64-Referenzen. **Playwright-Fallbackpfad**, kein nativer Speicherdialog [S].
  - **Git:** auf `review/v1.0.59` gesichert; kein main/Tag/Release/GF. Details `memory/HANDOVER_v1.0.65.md`.

- **Gesicherte Arbeitsfassung v1.0.64, 2026-12-23 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, `XL-FIX-064-R1`): `missingAudio` ausgewertet.**
  - `originalVideoConfirmedSilent(video)` in `src/13-media-resolver.js`: gilt nur bei keinem `audioTracks`, `mozHasAudio !== true`, `webkitAudioDecodedByteCount === 0`, `webkitVideoDecodedByteCount > 0` und Wiedergabe/Fortschritt als bestätigt stumm; fehlende Zähler gelten nicht als Beweis. Reine Video-Variante bleibt sonst `missingAudio=true`; `mergeDomItems` übernimmt `missingAudio`/`silent`.
  - `src/14-download-control.js`: `missingAudio` wird vor `selectDownloadFile` und Transfer geprüft; unvollständige Medien werden übersprungen, als Fehler gezählt und sichtbar mit `Audiospur nicht aufgelöst (nur Videovariante)` gemeldet (kein Picker, keine Datei, kein falscher Erfolg). Bestätigt stumme Videos bleiben vollständig.
  - **Version/Build:** `@version 1.0.64`, Metablock-Changelog, Init-Log und `tests/build.test.cjs` angepasst. `node build.mjs --check` OK (16 Module, 192.984 B, 3.824 Zeilen); `node --check` OK. SHA-256 `77B1EE77A750F3CF23B22C70C59AAEB419364EE99C15C2A2847E5141C3B2E2AF`; `Ausgabe/xLoader-v1.0.64.user.js` identisch.
  - **Tests:** **216/216** in 13 Dateien, 0 Fehler (fixes 39→46: F24, F25a–d, F26a–b; action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 6, progress-badge 4, progressive-media 19, watchdog 19).
  - **Praxisbeleg (vorhanden, nicht neu ausgeführt):** `Ausgabe/dl-test-v1.0.64/native-chrome/mensch_c01_@M3G3MIKEQ__17_2135230258609590488_1.mp4` 1.009.326 B, H.264+AAC, Decode 0, SHA-256 `A9D41A032278CEE1B5E52F65270FE67AC4983B594B48765E2FAFBA6CAE1E7C1B`; `cdp-mike.log` mit Startlog v1.0.64. Physischer Nutzerklick öffnete den nativen Dialog. Kein neuer Browserlauf; Stille-Erkennung nur synthetisch getestet [S].
  - **Git:** auf `review/v1.0.59` gesichert; kein main/Tag/Release/GF. Details `memory/HANDOVER_v1.0.64.md`.

- **Lokale Arbeitsfassung v1.0.63, 2026-12-23 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, durch v1.0.64 abgelöst): Modularisierung + Build.**
  - `src/` mit 16 Modulen (Metablock, Konfiguration/Logging, Netzwerk-Validierung, MP4/TS/HLS, HLS-Netzwerk, HLS-Download, DOM-Medien, X-API, Cache, Identitaet, Picker/Stream, Einstellungen, UI-Verhalten, Medien-Resolver, Downloadsteuerung, UI/Init); `build.mjs` (Node-Bordmittel) baut `xLoader.user.js` zeichengetreu ohne Minifizierung; `--check` prüft Reproduzierbarkeit.
  - Historischer Changelog (622 Zeilen) nach `docs/CHANGELOG.md`; Architektur in `docs/ARCHITECTURE.md`. Gebaut: 190.163 B, 3.784 Zeilen, SHA-256 `B2B21BF51FE2C08192DF121667F4D9EF0B57E74CB1A88C86F97F7703BBBE42B8`; Archiv `Ausgabe/xLoader-v1.0.63.user.js` identisch. Keine Funktion entfernt, keine Laufzeit-Imports.
  - **Tests:** 209/209 (207 bestehende + 2 Build-Tests in `tests/build.test.cjs`).
  - **Praxis:** v1.0.63 im Playwright-Profil/Tampermonkey installiert (`xLoader v1.0.63 aktiv`); Europa `2135461259642282060` und M3G3MIKEQ `2135230258609590488` → `Gespeichert`. Vollständige native Dialogmatrix (Chrome+Yandex, 30 neue Beiträge, 10 Wiederholungen) weiterhin offen [S].
  - **Git:** v1.0.62 Commit `d09f69a`; v1.0.63 Commit `6aec199` (Review-Branch, kein main/Tag/Release/GF).

- **Lokale Arbeitsfassung v1.0.62, 2026-12-23 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, durch v1.0.63 abgelöst): strukturelle Medienauflösung, Identität, Audio, keine leeren Dateien.**
  - `reactTweetInfo` (Relay-Permalink/`__id`) für eindeutige Tweet-ID/Handle; `resolvePosterVideoUrls` wiederholbar (15 s Deadline, 3 Klicks, aktueller Artikel je Runde, kein stilles catch); Audio-Playlist `/pl/mp4a/` + Kombination Variante+Audio ohne Master; `mergeDomItems.unresolved` wird in `onDownloadClick` als sichtbarer Fehler gezählt; kein früher Speichern-Dialog mehr (Picker erst nach Auflösung); `hlsFetch` mit 2 begrenzten Netzwerk-Retries.
  - **Tests:** 207/207 in 12 Dateien (fixes 39: +F20a–c, F21, F23; hls-fallback 13, hls-sources 6, progressive-media 19; download-flow 49 an Picker-nach-Auflösung angepasst).
  - **Praxis:** Playwright-Profil mit v1.0.62; alle fünf gemeldeten Beiträge (Stephen_1Q, lana231023, europa, M3G3MIKEQ__17, maikpi70) → `Gespeichert`. Native Dialoge mit v1.0.60/61 in Chrome/Yandex-Kopie belegt; vollständige native Matrix mit v1.0.62 (30 neue Beiträge, 10 Wiederholungen, Chrome+Yandex) offen [S].
  - **Artefakt:** 232.940 B, SHA-256 `731884D097FBC5D707C24C5B0306D1658AFC904458FDFCC71A9741B31419E9E9`; `Ausgabe/xLoader-v1.0.62.user.js` identisch. Details `memory/HANDOVER_v1.0.62.md`.
- **Lokale Arbeitsfassung v1.0.61, 2026-12-23 (nicht veröffentlicht, uncommittet auf `review/v1.0.59`, durch v1.0.62 abgelöst): DOM-Re-Render während des Speichern-Dialogs.**
  - **Gemeldet:** `europa/status/2135461259642282060` u. a. → 0-Byte-Datei und `xLoader: Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)`; `MarkelGerald/status/2135593619998363856` funktionierte im selben Browser.
  - **Ursache (im Playwright-Browser reproduziert):** Wird der `<article>` während des Pickers/Dialogs neu gerendert (geleerter Performance-Puffer, geklickter Knoten danach `isConnected=false`), überspringt `resolvePosterVideoUrls` die Poster (`!posterEl.isConnected`) → keine Medien → 0-Byte-Datei + Fehlermeldung. Europa, M3G3MIKEQ und maikpi70 laden dagegen vollständig, wenn der Artikel verbunden bleibt (Playwright-Fallback, externer Chrome und Yandex-Profilkopie mit nativem Dialog).
  - **Fix:** `findConnectedTweetById(tweetId)` sucht den verbundenen Artikel über `getTweetId` (bevorzugt mit Medien); `onDownloadClick` bindet vor `mergeDomItems` neu, wenn der geklickte Knoten oder sein Medien-Element nicht mehr verbunden ist; Log `Artikel nach DOM-Update neu gebunden (<id>).`.
  - **Stand:** `@version 1.0.61`, 226.701 B, SHA-256 `9B1E81E59F3F7F544D3A3A4D47F4ADF405E643695580FC6FD3E580FAA3E99388`; Archiv `Ausgabe/xLoader-v1.0.61.user.js` identisch. `node --check` OK; **199/199** Tests in 12 Dateien (`fixes` 34, +F18/F19; `download-flow` Fixture-Stubs ergänzt). Praxis: v1.0.61 im Playwright-Profil installiert; Europa → `Gespeichert`. Re-Render-Test mit Debug-Picker: Neubindung belegt; echter X-Re-Render mit funktionierendem React-Knoten nicht ausgelöst [S]. **Nicht veröffentlicht/kein Commit/Push.** Details `memory/HANDOVER_v1.0.61.md`. [V]

- **Lokale Arbeitsfassung v1.0.60, 2026-12-23 (nicht veröffentlicht, uncommittet auf `review/v1.0.59`, durch v1.0.61 abgelöst): Repost-/Antwort-Kontext — Tweet-ID und Autor aus dem Tweet selbst.**
  - **Gemeldeter Fall:** `lana231023/status/2135248231663579536?s=20` (Video 00:55, Poster `amplify_video_thumb/2135248059135115296`); in `E:\Downloads\!rar` lag `@maikpi70_2135248231663579536_1.mp4`, 0 B, 05:00:47 (nicht angefasst).
  - **Ursache:** `authorHandleOf` nahm den ersten reinen Profil-Link. Im x-web-DOM steht beim Repost „Maik Pittel hat repostet“ der Link `/maikpi70` vor dem Tweet (`/lana231023`); im selben `<article>` liegt zudem der Avatar-Link des Antwortformulars (`/RanzerIngo` im Playwright-Profil, im `<form data-composer="v1">`). `getTweetId` fand die richtige ID nur über Fallback 2b → Dateiname `@maikpi70_<lana-ID>_1.mp4`, früher Picker vor der Medienauflösung.
  - **Fix:** `ownStatusLinks` (nur Status-Links des eigenen Artikels, eingebettete Artikel ausgeschlossen); `getTweetId` Mehrheit ohne Handle-Filter (aria-hidden und Avatar-Badges übersprungen, Gleichstand letzter Link); `getHandle` leitet den Handle aus `/handle/status/<id>` der ermittelten ID ab; `authorHandleOf` (Fallback) überspringt `form`/`[data-composer]` und bevorzugt Profil-Links mit Avatar.
  - **Stand:** `@version 1.0.60`, 223.917 B, SHA-256 `696C689EECB546CBD580C652490FF211C02883629732C0F30B576980F30BA1C2`; Archiv `Ausgabe/xLoader-v1.0.60.user.js` identisch. `node --check` OK; **197/197** Tests in 12 Dateien (`fixes` 32, +F14a–c/F15a–b/F16/F17; Gegenprobe v1.0.59: F14a, F14c, F15b, F17 rot). Praxis im Playwright-MCP-Browser (eine Instanz, Originalprofil, TM 5.5.1, v1.0.60 per Import): Startlog v1.0.60; `@lana231023_2135248231663579536_1.mp4`, 5.508.956 B, SHA-256 `3633C9342389F5AB9EB90702AAEE4F13F79B46EE8E0D49094C0A46F720630D0D`, H.264 720×1280 + AAC, 55,12 s, Decode 0; drei Downloads byteidentisch. Native Dialog/Handle-Pfad nicht erneut geprüft (Playwright fängt Picker ab); Code dort unverändert. **Nicht veröffentlicht/kein Commit/Push.** Details `memory/HANDOVER_v1.0.60.md`. [V]

- **Arbeitsfassung v1.0.59, 2026-12-22 (Review-Branch `review/v1.0.59`, nicht veröffentlicht, durch v1.0.60 abgelöst): Zitat-/Selbst-Zitat-ID & Handle, Player-Gruppe.**
  - **Ursachen:** (1) Zitat-Badge-Link (`/Juliedonuts/status/…` mit Avatar) bzw. Selbst-Zitat-Overlay (`/RDog861/status/…`, `aria-hidden`) stehen vor dem eigenen Datums-Link; `getTweetId`/`getHandle` nahmen den ersten Status-Link → falsche ID/Handle, Dateiname `@Juliedonuts_…`, leerer Merge/Toast. (2) Poster liegt in `div[role=group][aria-label="Video"]` (Wrapper-Div, kein role=button); `resolvePosterVideoUrls`/`clickVideoPlayerToPlay` fanden Player/Video nicht und klickten den Poster-Wrapper.
  - **Fix:** `authorHandleOf(tweet)` (erster reiner Profil-Link); `getTweetId` nimmt unter den Autor-Statuslinks die häufigste ID (Gleichstand: letzter; `aria-hidden` ignorieren); Fallbacks überspringen `aria-hidden` + Avatar-Badge-Links; `getHandle` analog. `clickVideoPlayerToPlay` sucht die Video-Gruppe (nur mit Video/aria-label Video) und klickt den ersten sichtbaren Button; `resolvePosterVideoUrls` findet das `<video>` über Gruppe/Vorfahren; Pause über `targets[v].video`.
  - **Stand:** `@version 1.0.59`, 221.112 B, SHA-256 `CEEC1069E7CB565A62FBB4FBCF36CBDA3CB3E5EDF24A687CF7648B4931681854`; Archiv `Ausgabe/xLoader-v1.0.59.user.js` identisch. `node --check` OK; **190/190** Tests in 12 Dateien (`fixes` 25, +F11a–d/F12a–b/F13a–c; v1.0.58: 181). Praxis: M01 → `@Stephen_1Q_2135096010632568994_1.mp4` (3.605.667 B, H.264+AAC 68,24 s, 100 %); 30 verfügbare Beiträge + M01 erfolgreich (48 Dateien, 685.712.956 B, 0 Decode-Fehler); wolf137xsc4228 = X-Inhaltswarnung ausgeschlossen; yukivey111 Button nach Recheck, 2/2 JPG; einmalig `GM_download: not_succeeded` (Beitrag 10, nicht reproduzierbar). **Nicht veröffentlicht**; Branch `review/v1.0.59` (Commit `a813648` + Doku-Commit). Details `memory/HANDOVER_v1.0.59.md`. [V]

- **v1.0.58, 2026-12-20 (veröffentlicht): Nachbesserung + Versionsanhebung von 1.0.57 auf 1.0.58.**
  - Übernimmt die zwei uncommitteten Nachprüfungs-Fixes aus dem v1.0.57-Arbeitsbaum (212.579 B, `4CE185E3…837C2A`):
    1. **Keine stillen Fehler bei Timeouts/fremden AbortErrors:** `isCancellation` wertete jeden `AbortError` als Nutzerabbruch; auch der eigene 60-s-Timeout von `hlsFetchBrowser` und fremde `AbortError`s (z. B. Dateisystem) beendeten still ohne GM-Fallback, Toast und Restmedien. Jetzt markiert `downloadAbortError()` echte Nutzerabbrüche (`xloaderCancelled=true`); `isCancellation` akzeptiert nur `signal.aborted` oder diese Markierung; `selectDownloadFile` wirft beim echten Dialogabbruch den markierten Fehler. Fremde `AbortError`s führen in den zweiten Transport bzw. in einen sichtbaren `HLS-Zugriff`-Fehler.
    2. **DOM-HLS-Quelle korrekt als Video:** Eine unaufgelöste `.m3u8`-Quelle aus dem DOM bekam in `mergeDomItems` per `extFromUrl` fälschlich `ext:'jpg'` (Konflikt mit frühem `.mp4`-Picker → 0-Byte-Platzhalter-Risiko; danach `HLS_CONTAINER_MISMATCH`). Jetzt `{ext:'mp4', hls:true}`; fMP4-HLS lädt im ersten Klick als `.mp4`, TS-Aufzeichnungen melden weiterhin sichtbar den Container-Konflikt und werden beim nächsten Klick als `.ts` geladen.
  - **Versionsanhebung:** `@version 1.0.58`, Changelog-Kopf, Init-Log `xLoader v1.0.58 aktiv …`; keine weiteren Funktionseingriffe über die zwei Nachbesserungen hinaus. **213.941 Bytes**, SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`.
  - **Archiv:** `Ausgabe/xLoader-v1.0.58.user.js`, 213.941 B, byteidentisch (gleicher SHA-256). Ältere Archive v1.0.53–v1.0.57 unverändert erhalten.
  - **Prüfungen:** `node --check xLoader.user.js` OK; **181/181** Tests in 12 Dateien grün, 0 Fehler (Node.js v26.12.1, 2026-12-20). Aufschlüsselung: action-bar 11, button-click 7, dom-media 12, download-flow 49, fixes 16, hardening 23, hls-fallback 11, hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 19, watchdog 19. Gegenprobe auf HEAD `9b679bf` (v1.0.57, 177 Tests): genau die 4 neuen Regressionen rot.
  - **Praktische Funktionsprüfung mit finaler v1.0.58 (externer Chrome for Testing 155.0.8059.12, Profilkopie, echter nativer Speicherdialog, kein Playwright-Client, kein Debug/Hook):** Startlog `xLoader v1.0.58 aktiv — überwache article …`. **6 Beiträge, 16/16 Dateien** in `Ausgabe/dl-test-v1.0.58` (10 MP4, 6 JPEG), **0 Nullbyte**; alle MP4 `complete=true, bad=0` mit gültiger Dauer/Auflösung; alle JPEG SOI/EOI und Dimensionen gültig; **alle 16 SHA-256 byteidentisch** mit den in der v1.0.57-Sitzung validierten Referenzdateien (dort alle 10 MP4 bis `ended`, alle 6 JPEG dekodiert). Fälle: #15 `freiformation/2134203393883443357` Bild-zuerst → Dialog `@freiformation_…_1.jpg`, 8/8 (3 JPEG + 5 MP4, davon 4×4K); #14 `InsidConflict/2134204279858831737` Video-zuerst → Dialog `@InsidConflict_…_1.mp4`, 4/4 (2 MP4 + 2 JPEG); Einzelbild `oida_grantler/2133989824885661799` → `…_1.jpg`, 159.971 B (1080×1072); Einzelvideo `JonasToegel/2134209499397304606` → `…_1.mp4`, 18.050.844 B (1264×1592, 29,68 s); 2 GIFs `yeodangjeodang/2134184767528518070` → 436.881 B (800×744, 3,5 s) und 318.742 B (800×800, 2,52 s). **Echter Dialogabbruch** per Escape bei #14: `busy:null`, Titel wieder „Medien herunterladen“, keine neue Datei (16 vorher/nachher), kein Toast, kein Fallback. GM_download-Dateien der Testläufe landeten im Testordner (Downloadordner nur in der Profilkopie umgebogen); Originalprofil und `E:\Downloads\!rar` unangetastet, Profilkopie nach `Browser.close` gelöscht.
  - **Veröffentlichung:** Commit `23a31fd4fc1d2866167167bb23c8946752bf2c59` = `origin/main` (vorher `848bf65`); Tag `v1.0.58` auf denselben Commit gepusht; GitHub-Release `v1.0.58` mit Asset `xLoader-v1.0.58.user.js` (213.941 B, SHA-256 `AEED7D79…C757A5`, kein Entwurf); Release-Asset, GitHub-Raw `main`, Arbeitsdatei und Archiv byteidentisch. Vor dem Push 0 Workflows geprüft → kein Actions-Lauf. **Greasy Fork 1.0.58** automatisch synchronisiert (kein manueller Upload/Admin-Trigger); Skriptseite zeigt Version 1.0.58, Versionsseite führt v1.0.58, Quelltextseite zeigt `@version 1.0.58` (4.077 Zeilen, Metablock ohne `@updateURL`/`@downloadURL`). Release: https://github.com/immerzu/xLoader/releases/tag/v1.0.58 · GF: https://greasyfork.org/de/scripts/589456-xloader. **Nicht abgeschlossen:** vollständiger byteweiser GF-Inhaltsvergleich nach Entfernen der GF-eigenen URL-Zeilen (auf Nutzeranweisung „Stop!“ abgebrochen). Der Nutzer hat das Skript selbst im Playwright-Browser aktualisiert. [V]
  - **Details:** `memory/HANDOVER_v1.0.58.md`.

- **Abgelöster lokaler Zwischenstand v1.0.57 (2026-12-19, nicht veröffentlicht, nicht gepusht; Commit `9b679bf` mit 211.980 B / `6F8F…` / 177 Tests):** Arbeitsbaum mit Nachprüfungs-Fixes 212.579 B `4CE185E3…837C2A` / 181 Tests, nur lokal belegt, kein Live-Browserlauf. Durch v1.0.58 übernommen und veröffentlicht.

- **Lokaler Stand v1.0.57, 2026-12-19 (nicht veröffentlicht, nicht gepusht):**
  - **Nachprüfung (Arbeitsbaum, Version weiter 1.0.57, kein Archiv geändert):**
    1. `isCancellation` wertete jeden `AbortError` als Nutzerabbruch; ein eigener
       Browser-Fetch-Timeout (60 s) oder ein Dateisystem-`AbortError` wurde damit still
       als Abbruch behandelt (kein GM-Fallback, kein Toast, Restmedien übersprungen).
       `downloadAbortError()` trägt jetzt `xloaderCancelled=true`; `isCancellation`
       akzeptiert nur `signal.aborted` oder diese Markierung; `selectDownloadFile`
       wirft beim echten Dialogabbruch `downloadAbortError()`. 3 neue Tests in
       `tests/hls-fallback.test.cjs` (8→11).
    2. Unaufgelöste `.m3u8`-Quelle aus dem DOM bekam in `mergeDomItems` per
       `extFromUrl` die Endung `jpg` (obwohl `firstDomMediaExtension` `.mp4` wählt →
       Endungskonflikt/0-Byte-Platzhalter-Risiko). Jetzt `{ext:'mp4', hls:true}`;
       1 neuer Test in `tests/progressive-media.test.cjs` (18→19).
    Arbeitsdatei **212.579 Bytes**, SHA-256
    `4CE185E304F1CFACDA63B06085DECF6616E5238D4C00C5F167DBC10485837C2A`;
    `node --check` OK; **181/181** Tests in 12 Dateien (Node.js 26.12.1). Gegen HEAD
    `9b679bf` (`6F8F…`) scheitern genau die 4 neuen Tests. Archiv
    `Ausgabe/xLoader-v1.0.57.user.js` bleibt bewusst alter Stand (211.980 B, `6F8F…`).
    Keine Live-Browserprüfung (Browserstart/Installation im Profil nicht freigegeben).
    Details: `HANDOVER_v1.0.57.md` Abschnitt 6.
  - **Ursprünglicher v1.0.57-Stand (211.980 B, `6F8F…`): frühzeitige Dateitypauswahl beseitigt:**
  - **Frühe Dateitypauswahl an tatsächlicher Medienart/Reihenfolge:** v1.0.56 öffnete
    bei Cache-Miss pauschal einen `.mp4`-Dialog, sobald ein eigener Video-Player im
    Tweet lag. Bei `freiformation/2134203393883443357` (erstes Medium JPEG) blieb
    dadurch eine leere `.mp4`-Platzhalterdatei zurück. v1.0.57: `firstDomMediaExtension`
    (`xLoader.user.js:3411`) bestimmt synchron aus `extractDomMedia(tweet)[0]` die
    Endung (Tweet-Foto jpg/png/webp/gif; Video-/GIF-Poster und video.twimg.com mp4;
    `card_img`/pscp bewusst `null`) und öffnet nur damit den frühen Picker innerhalb
    der transienten Benutzeraktivierung (`3484`). Weicht die später aufgelöste
    Reihenfolge ab, wird ein Medium mit passender Endung nach vorn gezogen; fehlt
    eines, bleibt der bisherige GM_download-Fallback. **211.980 Bytes**, SHA-256
    `6F8F994FFFEB9F8AC72FCD27B5F161A21E18848B893FE4E867A0E4B286C1241A`;
    **177/177 Tests** in 12 Dateien (`download-flow` 42→49; +7 Regressionen:
    Endungsmatrix, Bild-zuerst, Video-zuerst, Einzelbild, GIF, Dialogabbruch,
    abweichende Reihenfolge). Details: `HANDOVER_v1.0.57.md`.
  - **Externer Chrome (finale v1.0.57, Profilkopie, echter Dialog, kein Debug/Hook):**
    #15 Bild-zuerst zeigt jetzt `…_1.jpg`, 8/8 Medien (3 JPEG + 5×4K-MP4) ohne
    0-Byte-Rest; #14 Video-zuerst 4/4 (2 MP4 + 2 JPEG); Einzelbild oida 159.971 B
    SHA `44CB6B77…`; Einzelvideo Jonas 18.050.844 B SHA `11E9BF70…`; 2 GIF-MP4
    436.881/318.742 B. 16 Dateien in `Ausgabe/dl-test-v1.0.57`, 0 Nullbyte, alle
    10 MP4 komplett + bis `ended`, alle 6 JPEG dekodiert, alle Hashes identisch mit
    v1.0.56-Referenzen. Echter Dialogabbruch (Escape) bei #15 und Jonas: `busy:null`,
    keine Datei, kein Fallback, keine Reste in `E:\Downloads\!rar`.

- **Lokaler Stand v1.0.56, 2026-12-19 (nicht veröffentlicht, nicht gepusht):**
  - v1.0.54: `AbortError` mit `/intercept|abgefangen/i` (Playwright
    `Page.setInterceptFileChooserDialog`) gilt nicht mehr als Nutzerabbruch →
    Blob-Fallback; behebt JonasToegel/2134209499397304606 (18.050.844 B, SHA
    `11e9bf70…`) und Shinsho_ni/2134231502606999884 (2 Videos: 1.991.783 B
    19,01 s, 1.811.818 B 17,8 s, 1280×720).
  - v1.0.55: Memory-Fallback puffert Segmente als Blob-Teile statt
    Uint8Array-Array (JS-Heap sank von 495 MB auf ≤155 MB).
  - v1.0.56: `downloadHlsFallback` schreibt ohne Handle in eine temporäre
    OPFS-Datei (Streaming auf Disk), liest sie als File, speichert per
    GM_download(blob:)/`<a download>`, entfernt sie nach 60 s; OPFS-Fehler →
    Blob-Puffer. **207.610 Bytes**, SHA-256
    `290A358D4C79C1CE8974F91B5AAA765F2ABA694BC8F2E831A30F0D5A3C2939C0`;
    170/170 Tests in 12 Dateien (hls-fallback 8, download-flow 42).
  - Browser-Nachweise (finale Fassung, einzeln): OliverJanich 445.687.521 B
    (63:43, 1268×712, ~157 s, v1.0.54; Renderer 1.003 MB/Heap 495 MB),
    Deu_Kurier 107.886.788 B (46:10, 854×480, ~154 s, v1.0.55),
    MarioNawfal 2.320.899.276 B (68:57, 1920×1080, ~228 s, v1.0.55;
    Browser-Prozess bis 2.320 MB, WS 6.121 MB, danach Freigabe),
    tomregenauer → MANOVA 1.250.755.511 B (67:44, 1920×1080, ~220 s, v1.0.56;
    WS konstant 4,13–4,21 GB, Browser 277–281 MB, OPFS-Temp 1,25 GB, nach 60 s
    entfernt). Alle vier + Jonas + 2 Shinsho per HTTP-Range bis `ended`.
  - Regressionen: oida-Bild 159.971 B (SHA `44CB6B77…`), 2 GIFs 436.881 B /
    318.742 B – unverändert. Details: `HANDOVER_v1.0.56.md`.
  - Normaler Browser (externer Chrome, Profilkopie, finale v1.0.56, kein Debug/Hook):
    30 vorab festgelegte Beiträge → 29 erfolgreich, #18
    (`Conflict_Radar/2134196542412148920`) extern HTTP 404; 52 Dateien in
    `Ausgabe/dl-test` (41 MP4/11 JPEG), alle MP4 komplett und bis `ended`, alle
    JPEG dekodiert. #15 hinterließ beim frühen `.mp4`-Picker eine 0-Byte-Datei
    (mit v1.0.57 behoben). Details: `HANDOVER_v1.0.56_externer-chrome.md`.

- **Lokaler Stand v1.0.53, 2026-12-19 (nicht veröffentlicht, nicht gepusht):**
  HLS-/Broadcast-Downloads hingen zwingend an `showSaveFilePicker`
  (`HLS_PICKER_REQUIRED`); ohne Handle (API fehlt, Aktivierung abgelaufen,
  weitere Videos) kein Download (TDrygala/…2133941013274038377,
  NewEarthquake/…2134200406486184406; und 2. Video bei
  fz_yuiwazurai/…2134193627106783422 → Abbruch bei 1/12). Fix:
  `saveBlobDownload` + `downloadHlsFile(..., memoryTarget)` puffert Init und
  alle Video-/Audiosegmente ohne Handle als Blob und speichert per
  `GM_download({url: blob:})` bzw. `<a download>`; Handle-Streaming bleibt
  bevorzugt. `NotAllowedError` → Fallback; `AbortError` bleibt Abbruch.
  202.420 Bytes, SHA-256
  `C9631A2A10DA1E8644523A4308015656A188375458B6996A2C5A47C150F1C913`;
  167 Tests grün in 12 Dateien (hls-fallback 5 neu, download-flow 42).
  Belege: TDrygala ohne Handle 12.959.353 B (SHA `1b3c90f8…`), NewEarthquake
  ohne Handle 10.959.820 B (SHA `4ed457a2…`) – jeweils byteidentisch mit
  Handle-Download; fz 12/12 Medien (1 Handle + 2 Memory-Videos + 9 JPEGs);
  20/20 Video-Beiträge aus /home mit OPFS-Handle validiert (28 MP4 + 1 JPG),
  4 lange Läufe (OliverJanich 1274+1274 Segmente, Deu_Kurier 46:10,
  MarioNawfal, tomregenauer) beim Browser-Neustart/Testfenster nicht
  abgeschlossen – nicht gewertet. Nativdialog in Playwright weiterhin durch
  `Page.setInterceptFileChooserDialog` blockiert. Details + Tabelle:
  `HANDOVER_v1.0.53.md`.

- **Lokaler Stand v1.0.52, 2026-12-19 (nicht veröffentlicht, nicht gepusht):**
  X klont beim Re-Rendern der Aktionsleiste den xLoader-Button (Kopie mit
  `data-xloader`, ohne Event-Listener). `processTweet` hielt die Kopie für
  `existingButton`; Klicks (auch echte Mausklicks) blieben wirkungslos
  (belegt auf SHomburg/…2134177829084356950 und fz_yuiwazurai/…2134193627106783422;
  DOM-Trace: id 8 um 107,9 s ohne xLoader-Log eingefügt). Fix: einmaliger
  Capture-Listener `handleXLoaderClickCapture` auf `document`
  (`init`: `document.addEventListener('click', handleXLoaderClickCapture, true)`)
  findet `button[data-xloader]` über `closest`, schließt eingebettete Zitate
  aus und ruft `onDownloadClick(tweet, btn)`; der direkte Button-Listener in
  `createButton` entfällt. 197.064 Bytes, SHA-256
  `BDF6FB3352E96CA261193244456812B3C5A54A3996876616E76703CF7490CB72`;
  161 Subtests grün in 11 Dateien (button-click 7 neu).
  Browserbelege (Debug-Kopie 1.0.52.2–4, gleicher Code + Logs): Klick →
  Capture → `onDownloadClick` → `picker start @SHomburg_…_1.mp4 active=true`
  bzw. `@fz_yuiwazurai_…_1.mp4 active=true` → Playwrights
  `Page.setInterceptFileChooserDialog` bricht mit `AbortError` ab. Der native
  „Speichern unter“-Dialog ist in der Playwright-Umgebung nicht erreichbar;
  der Dialog-Download ist **nicht bestätigt** (manuelle Prüfung nötig, siehe
  `HANDOVER_v1.0.52.md` Abschnitt 5). Kein Push/Tag/Release.

- **Lokaler Stand v1.0.51, 2026-12-19 (nicht veröffentlicht, nicht gepusht):**
  In der Timeline rendert X die Engagement-Leiste ohne `role="group"` und ohne
  `aria-label`; Aktionen sind `div/span[data-engagement-action="reply|retweet|like|bookmark"]`.
  `findActionBar` fand nur die Video-Gruppe → kein Button (z. B.
  `KarlKautabak/status/2134183558516220145`). Neu: Fallback über die
  `data-engagement-action`-Marker (Container direkt über dem Marker; Video-
  Gruppen weiter ausgeschlossen). 195.108 Bytes, SHA-256
  `06BA315689FFC26530C35A329E132A968E60F381E05BFE0DF267826A7E812CC7`;
  154 Subtests grün (action-bar 11). 20-Beiträge-Prüfung: 20/20 Beiträge,
  23/23 Medien (Bilder, 2- und 3-Bilder, Videos bis 1,25 GB / 260 MB / 68 MB,
  GIFs, WebP, Karte, Bild im Zitat) vollständig geladen und validiert
  (Summenzeile im damaligen Bericht „22/22“ war ein Rechenfehler: 18×1 + 3 + 2
  = 23); `colon_radio/…2134184824927879426` extern 404. Details:
  `HANDOVER_v1.0.51.md`.

- **Lokaler Stand v1.0.50, 2026-12-19 (nicht veröffentlicht):** Prozent-Badge
  hing am rechten Rand des 122-px-Wrappers (Button nur 44 px) über leerer
  Fläche; mit `pointer-events:none` traf ein Klick auf die Prozentanzeige den
  Wrapper statt den Button → Abbruch-Abfrage erschien nicht. Badge sitzt jetzt
  IM Button (`position:relative`, `pointer-events:auto`, Klick → `btn.click()`).
  193.563 Bytes, SHA-256
  `A6040CBD9CD70C67C88E26F796CECC9EB3CC252E380746349A82594E23CA16F8`;
  151 Subtests grün in 10 Dateien (progress-badge 4). Reale Download-Prüfung
  gegen echtes FileSystemWritableFileStream (OPFS-Picker statt nativem Dialog):
  Video 4.651.994 B (1920×1080, 18,49 s), Bilder JPEG/PNG, 2 PNGs, GIF-MP4
  31.431 B, Video 68.916.883 B; Badge-Klick (Maus) öffnet „Download abbrechen?“.
  Details: `HANDOVER_v1.0.50.md`.

- **v1.0.49, 2026-12-19 (veröffentlicht):** Im neuen
  X-DOM ist ein zitierter Tweet ein eigenes `<article>` innerhalb des äußeren
  Tweets (`data-slot="embedded-tweet-frame"`, ohne Aktionsleiste). Dessen
  Medien verwarfen `extractDomMedia`/`performanceHlsFromTweet`, weil das
  nächste `article` nicht der äußere Tweet war → Bilder/Videos in Zitaten nicht
  herunterladbar. `elementBelongsToTweet(el, tweet)` zählt Elemente innerhalb
  des Tweets (auch eingebetteter Artikel) zum sichtbaren Tweet. `getHandle`
  akzeptiert absolute Status-Links (`https://x.com/handle/status/…`) und
  `data-href`. 192.291 Bytes, SHA-256
  `1F42833ACFB26833EFE52605ED239ECB2B1F76870235C1C1D8B696997E924BD8`;
  147 Subtests grün (dom-media 12). Browser-Belege: unblogd-Bild 74.400 Bytes
  (JPEG), maikpi70-Bild aufgelöst, KarlKautabak-HLS 68.916.883 Bytes (100 %),
  snicklink-HLS 30.179.887 Bytes (100 %), oida_grantler-Button 39×36 vorhanden.
  Details: `HANDOVER_v1.0.49.md`.

- **v1.0.48, 2026-12-19 (veröffentlicht):** v1.0.47 löste die Videoquelle
  (HLS-Master-Playlist) und startete `downloadHlsFile`, brach aber nach 6/114
  Fragmenten ab: `mp4ValidateFragment` verlangte genau EIN `moof`;
  X-Web-Segmente enthalten bei Keyframe-Wechseln mehrere moof/mdat-Paare (z. B.
  `styp`+`moof`+`mdat`+`moof`+`mdat`, Segment `PAs7nRHjIIfx6_ye.m4s`).
  v1.0.48 validiert alle Paare (decodeTime = Minimum). 190.312 Bytes, SHA-256
  `24B7EC36B0985B52A0F072B955AE172A6FD1CC77EB67B1EF22159950F3CDE10A`;
  146 Subtests grün in 10 Dateien (hls-sources 5, hls-fragment 5). End-to-End
  im Browser mit Original-Code gegen Mock-Writable: `hlsResolve` 57 Video- +
  57 Audio-Segmente, `downloadHlsFile` done, 115 Writes, 22.356.150 Bytes,
  100 %. Veröffentlicht: Commit `bbb1b9c`, Tag `v1.0.48`, GitHub-Release
  (Asset hashgleich), GitHub-Raw byteidentisch, Greasy Fork 1.0.48 inhaltlich
  identisch; 0 Workflows vor dem Push. Details: `HANDOVER_v1.0.48.md`.
- **v1.0.47, 2026-12-19 (nicht veröffentlicht, durch v1.0.48 abgelöst):**
  `cdn.syndication.twimg.com/tweet-result` liefert jetzt **HTTP 403** (generell,
  auch ohne Token); alte conversation-API seit 12.12. 404. X-Web liefert Videos
  nur noch als **HLS** (Master `…/pl/<id>.m3u8`, Varianten `…/pl/avc1/<res>/…`,
  Audio `…/pl/mp4a/…`, Segmente `.m4s`), keine progressiven MP4-URLs.
  `<video>.click()` startet nichts; der sichtbare Abspielen-Button der
  Video-Gruppe (`button:not([aria-hidden="true"])`) schon. v1.0.47 klickt diesen
  Button, sammelt HLS-Quellen aus dem Performance-Buffer (Master vor Variante,
  Audio ignoriert), `performanceHlsFromTweet` bevorzugt die Master-Playlist,
  Live-Token-Retry nur 401/403, kein Prefetch-Retry bei 404. 189.411 Bytes,
  SHA-256 `D71E323BA36946C1298CCA47F7612CE88BBDF3322510EDB17D978ED1914D1996`,
  141 Subtests grün (hls-sources 5). Details: `HANDOVER_v1.0.47.md`.

- **v1.0.46, 2026-12-18 (veröffentlicht):** Der xLoader-Button landete bei kurz
  fehlendem `aria-label` der Antwortleiste in der Video-Gruppe
  (`div[role="group"][aria-label="Video"]`, enthält `video` und
  `data-press-control`) — ein Klick aufs Vorschaubild öffnete deshalb einen
  Download. `findActionBar` überspringt jetzt Video-Gruppen und nimmt als
  Fallback die LETZTE Gruppe mit ≥ 2 Buttons; der Video-Resolver pausiert auch
  ein direkt gestartetes `video`. 185.579 Bytes, SHA-256
  `7D17D70AF820230A58A7CD925E84D0FCAACE3381FC33B0D7AB58EC2D1752BFFB`;
  136 Subtests grün (action-bar 8). Veröffentlicht: Commit `0c85a05`, Tag
  `v1.0.46`, GitHub-Release (Asset hashgleich), GitHub-Raw byteidentisch,
  Greasy Fork 1.0.46 inhaltlich identisch; 0 Workflows vor dem Push geprüft.
  Details: `HANDOVER_v1.0.46.md`.

- **v1.0.45, 2026-12-12 (veröffentlicht):** X hat sein Frontend auf „x-web“
  umgestellt. `article[data-testid="tweet"]` existiert nicht mehr; Tweets sind
  nackte `article` bzw. `div[role="article"][data-href]`, `<time>` fehlt, und
  das ERSTE `div[role="group"]` im Tweet ist die Video-Gruppe
  (`aria-label="Video"`), nicht die Antwortleiste. Zusätzlich abgeschaltet:
  `/i/api/2/timeline/conversation/<id>.json` (HTTP 404, code 34) und
  `abs.twimg.com/responsive-web/client-web/main.js` (404, Live-Bearer).
  Weiter verfügbar: `cdn.syndication.twimg.com/tweet-result?id=…&token=…` mit
  `mediaDetails` (Token = `((id/1e15)*PI).toString(36)` ohne `0`/`.`).
  Umsetzung: `tweetSelector: 'article'`; `findActionBar` bevorzugt Leisten mit
  Zahlen im `aria-label` (neues DOM) und fällt auf die Leiste mit ≥ 2 Buttons
  zurück (altes DOM ohne `aria-label`); Handle/Status-ID aus Status-Links;
  Syndication als primärer Medienpfad (Legacy-Conversation nur Fallback);
  `video[poster]` als Posterquelle; eingebettete
  `[data-slot="embedded-tweet-frame"]`-Artikel werden übersprungen.
  184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`,
  133/133 Subtests grün (neu: `tests/action-bar.test.cjs`, 5).
  Veröffentlicht: Commit `9d7ef7f`, Tag `v1.0.45`, GitHub-Release (Asset
  hashgleich), GitHub-Raw byteidentisch, Greasy Fork 1.0.45 (180 KB) nach
  Entfernen der GF-eigenen URL-Zeilen inhaltlich identisch; vor dem Push
  0 Actions-Workflows im Repo geprüft. Details: `HANDOVER_v1.0.45.md`.

- **Lokale Testfassung v1.0.45, 2026-12-12 (nicht veröffentlicht):** Ergänzt
  v1.0.44 um den Fallback für das ALTE X-DOM: Dort hat die Antwortleiste kein
  `aria-label`; `findActionBar` nimmt dann die erste `div[role="group"]` mit
  mindestens zwei Buttons. Der Video-Resolver nutzt kein `div[role="group"]`
  mehr als Player (im alten DOM die Antwortleiste). 184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`,
  5 neue Subtests in `tests/action-bar.test.cjs`, alle Suiten grün. Im
  Playwright-Profil installiert; `euroboma/status/2131806349180952596`
  (2 Buttons stabil) und `AISafetyMemes/status/2112387283538313469`
  (3 Buttons) geprüft. Details: `HANDOVER_v1.0.45.md`.

- **Lokale Testfassung v1.0.44, 2026-12-12 (nicht veröffentlicht):** X hat sein
  Frontend auf „x-web“ umgestellt. `article[data-testid="tweet"]` existiert nicht
  mehr; Tweets sind nackte `article` bzw. `div[role="article"][data-href]`,
  `<time>` fehlt, und das ERSTE `div[role="group"]` im Tweet ist die
  Video-Gruppe (`aria-label="Video"`), nicht die Antwortleiste. Zusätzlich
  abgeschaltet: `/i/api/2/timeline/conversation/<id>.json` (HTTP 404, code 34)
  und `abs.twimg.com/responsive-web/client-web/main.js` (404, Quelle des
  Live-Bearers). Weiter verfügbar: `cdn.syndication.twimg.com/tweet-result?id=…&token=…`
  mit `mediaDetails` (Token = `((id/1e15)*PI).toString(36)` ohne `0`/`.`).
  v1.0.44: `tweetSelector: 'article'`, `findActionBar` über Engagement-Label,
  Handle/Status-ID aus Status-Links, Syndication als primärer Medienpfad
  (Legacy-Conversation bleibt Fallback), `video[poster]` als Posterquelle,
  eingebettete `[data-slot="embedded-tweet-frame"]`-Artikel übersprungen.
  183.569 Bytes, SHA-256 `B09271C3B138E96D184DA2D1767E5DEF8D4FD579313274ABB4547D90006F8CC5`,
  128/128 Subtests grün. Im Playwright-Profil installiert und auf
  `https://x.com/AISafetyMemes/status/2112387283538313469` geprüft (Scan 8
  Tweets, 3 Buttons, Syndication-Prefetch 1 Medium). Nutzer-Klicktest und
  Veröffentlichung offen.

- **v1.0.43, 2026-11-09:** Ein Video-Player im zitierten Tweet wurde dem äußeren Post zugeordnet (X rendert Quotes im selben `article`). Dadurch öffnete xLoader eine frühe `.mp4`-Dateiauswahl, obwohl der Post nur Bilder hat; nach der Auflösung brach der Lauf mit `Videokarte ohne Videodatei` ab und hinterließ eine 0-Byte-Datei. Neu: `playerBelongsToTweet` prüft den Status-Link des Players; unpassende frühe Auswahlen werden verworfen und `GM_download` übernimmt mit korrekter Endung. 128 lokale Subtests erfolgreich. Veröffentlicht: Commit `4ffe39d`, Tag `v1.0.43`, GitHub-Release mit Asset 178.364 Bytes / SHA-256 `FEFDD396…D26F`; Greasy Fork liefert 1.0.43 (178.340 Bytes) und ist nach Entfernung der GF-eigenen URL-Zeilen inhaltlich identisch. Nutzer bestätigte den gemeldeten Fall am 2026-11-09 („Alles korrekt"). Details: `HANDOVER_v1.0.43.md`.

- **v1.0.42, 2026-10-30:** Öffentliche Tweet-Medien über einen ansichtsunabhängigen Syndication-Fallback auflösen; veraltete Timeline-Videoquellen nach der frühen Dateiauswahl erneuern; laufende Player/Performance-Quellen erhalten und fehlende direkte Gesamtgrößen für Prozentfortschritt per HEAD ergänzen. Nutzer bestätigte die Korrektur unter Windows/Tampermonkey und gab die Veröffentlichung frei. Veröffentlicht: Commit `b6ba6b4`, Tag `v1.0.42`, GitHub-Release mit Asset 176.465 Bytes / SHA-256 `FDA18B75…5E17`; Greasy Fork liefert 1.0.42 (176.441 Bytes) und ist nach Entfernung der GF-eigenen `@updateURL`/`@downloadURL`-Zeilen inhaltlich identisch. Details: `HANDOVER_v1.0.42.md`.

- **v1.0.39, 2026-10-23:** Downloadintegrität, HLS, Abbruch, Medienauswahl und DOM-Wiederanbindung gehärtet. Ein von X für einen anderen Tweet recycelter Button wird vom alten Task getrennt; entfernte Buttons werden bereinigt; mehrere Darstellungen erhalten synchron denselben Fortschritt. Syntax und 75 lokale Subtests erfolgreich. Nutzer bestätigte Fortschrittsanzeige sowie vollständige Mehrfachmedien-Downloads unter Windows/Tampermonkey. GitHub und Greasy Fork veröffentlicht und inhaltlich geprüft. Details: `HANDOVER_v1.0.39.md`.
- **v1.0.38-dev, 2026-10-23:** Bereits vorhandene xLoader-Buttons werden nach DOM-Änderungen wieder an laufende Tweet-Tasks gebunden. Der Observer berücksichtigt auch reine Entfernungen innerhalb eines Tweets, sodass ein von X entferntes Badge wiederhergestellt wird. Syntax und 73 lokale Subtests erfolgreich; echter Tampermonkey-Scrolltest noch offen. Details: `HANDOVER_v1.0.38-dev.md`.
- **v1.0.37-dev, 2026-10-23:** Laufende Downloads werden zusätzlich nach Tweet-ID geführt. Neu gerenderte Buttons übernehmen Fortschritt, Busy- und Abbruchzustand; Abschluss bereinigt alle Bindungen. Syntax und 73 lokale Subtests erfolgreich; echter Scrolltest mit Tampermonkey noch offen. Details: `HANDOVER_v1.0.37-dev.md`.
- **v1.0.36-dev, 2026-10-23:** Videotransfers zeigen sofort eine neutrale laufende Anzeige; bei brauchbarer Gesamtgröße ab 5 MiB wechselt sie auf Prozent. Damit bleibt der GM_download-Fallback auch sichtbar, wenn Browser/Tampermonkey keine Fortschrittswerte liefern. Syntax und 72 lokale Subtests erfolgreich; echter Tampermonkey-Test noch offen. Details: `HANDOVER_v1.0.36-dev.md`.
- **v1.0.35-dev, 2026-10-23:** Verschachtelte `quoted_tweet`-/GraphQL-Medien und Syndication-`mediaDetails` werden ausgewertet. Vollständige Videodaten haben Vorrang vor unvollständigem `entities.media`; ungelöste Video-Poster werden nicht mehr als JPG gespeichert. Referenz-Tweet mit aktueller Live-Metadatenform, vollständiger 22.847.955-Byte-MP4 und lokaler Gesamtsuite geprüft; echter Tampermonkey-Test der neuen Fassung noch offen. Details: `HANDOVER_v1.0.35-dev.md`.
- **v1.0.34-dev, 2026-10-22:** H1–H7 aus `HARDENING_2026-10-22.md` behoben: vollständige HTTP-Antwort und Mediensignatur, strengere fMP4-/TS-Prüfung, eindeutige Ablehnung von MAP-Wechsel/GAP/Discontinuity, Container-/Endungsabgleich, AbortSignal für Metadaten und Transfers, zentrale HTTPS-/Host-/Pfadprüfung sowie Größen-, Cache-, Queue- und Generationsgrenzen. Zusätzliche Fälle für HLS-Folgeauswahl, Abbruch beim Schreiben, Windows-Dateinamen und veraltete Broadcast-Performance-Einträge geprüft. Syntax und vollständige lokale Suite erfolgreich; kein Browserlauf, keine Veröffentlichung. Details: `HANDOVER_v1.0.34-dev.md`.

## Veröffentlichte Stände

- **v1.0.33, 2026-10-21:** Nutzerbestätigter Browser-Praxistest von v1.0.33-dev: HLS-/Broadcast-Download und Abbruchbestätigung beim erneuten Klick, Fortschrittsanzeige beibehalten. Offizielle Fassung v1.0.33: nur Release-Metadaten/-Beschreibungen (Name, Namespace, Versionsangabe, Auto-Update-URLs, Init-Log), Downloadlogik unverändert. Unterstützte Player-Cards, HLS/fMP4, Broadcast-/TS-Streams, `@connect pscp.tv` und Browser-Netzwerk-Fallback; nicht alle geschützten Streams. Tag v1.0.33 und GitHub-Asset erstellt und erneut geprüft; GF-Seite/Rohdatei 1.0.33, Inhalt bis auf Update-URLs identisch. Nachweise in HANDOVER_v1.0.33.md.

- **v1.0.26, 2026-10-21:** Auf Nutzeranweisung jedes neue Build mit höherer Patchversion ausgeben. Metablock, Changelog, Init-Log und README angepasst, Downloadlogik unverändert. Lokales Build Ausgabe/xLoader-v1.0.26.user.js, SHA-256 E673B1F25F022598A6F114EB46001D953DB6C7956D431E5795F4BC0FF95FD808. Alte Archive erhalten. GitHub-Asset und Raw-Quellen byte-identisch; GF automatisch synchronisiert, nur GF-Update-/Download-URLs abweichend. Nutzer bestätigt schnelle native Windows-Dateiauswahl und beide gespeicherten Videos; Veröffentlichung der unveränderten Bytes ausdrücklich freigegeben. Regel für neue Builds verbindlich in AGENTS.md; bestehende freigegebene Version bei reiner Veröffentlichung nicht erneut erhöhen.

- **v1.0.25, 2026-10-21:** Nutzer bestätigt die getestete Dialogoptimierung und den schnellen Speichern-Dialog im eigenen Browser; Veröffentlichung ausdrücklich freigegeben. Grundlage vor dem anschließend vom Nutzer beauftragten Streamingfix: `Ausgabe/xLoader-v1.0.24-dialog-test-20261021.user.js` (SHA-256 `58847020F66CECABABCD4780E745BE2DB17D9F6A20AF286C6F05890317D73F6B`). Erste Dateiauswahl vor DOM-/Video-Merge; Streaming mit Fortschritt und Fehlerbereinigung. Weitere Medien und Browser ohne Picker behalten GM_download. Keine automatisch ermittelte native Millisekundenmessung; kein allgemeiner Nachweis für alle Browser. Streamingfix mit echtem Tampermonkey 5.5.1 an beiden gemeldeten Videos geprüft: 42.683.448 und 558.184 Bytes, SHA-256 unabhängig identisch; Datei-Adapter statt nativer Speicherdialog. 43 Regressionstests und 28 Downloadtests bestanden. Tests und Release-Hash im Handover.
- **Browser 2026-10-21:** Dauerhaftes Playwright-Nutzerprofil mit regulär installiertem Tampermonkey 5.5.1. Tampermonkey **nicht per `--load-extension` starten**: wiederholtes Installationsereignis sperrte alle vorhandenen Skripte wegen unbekannter Herkunft (Code 12), trotz grünem Schalter. Nach Reparatur blieben die fünf zuvor aktiven Skripte nach Neustarts aktiv (Code 0), xLoader 1.0.24 zeigte auf echtem X.com wieder den Downloadbutton. **Verbindliche Details:** [BROWSER_STARTUP_2026-10-21.md](BROWSER_STARTUP_2026-10-21.md), vor Browserarbeiten lesen; ältere Startflag-Empfehlungen sind überholt. Die Browserreparatur ist unabhängig vom Release; bei Releasearbeiten keine Browserprofile oder Einstellungen verändern.
- **v1.0.24** — Release: zehn lokale Download-Korrekturen, 5-min-Stillstands-Watchdog, klarere `GM_download`-Fehler (`not_enabled`/`not_permitted`/`not_whitelisted`/`not_succeeded`). Getestet: 13/13 Fix-, 11/11 DOM-, 19/19 Watchdog-Tests; portabler Chrome + Yandex (Browser-API).
- **v1.0.23** — Kurzbeschreibung lokalisiert: `@description` = deutsche Default-Zeile (= GF-Skript-Locale `de`) + `@description:en` + `@description:ru`. Grund: Die GF-Suche filtert standardmäßig nach Sprache (Quellcode-belegt: greasyfork-org/greasyfork `script.rb` `set_locale`/`update_localized_attribute`, `script_indexing.rb:131`, `script_listings.rb` `filter_locale`) — die einzeilige DE/EN/RU-Mischbeschreibung (v1.0.20–22) machte das Skript nur in der **deutschen** Suche auffindbar (Live-Test: EN-Suche fand xLoader nicht). Mit Lokalisierung erscheint es in DE/EN/RU-Suchen. Kein `@description:de` (wird bei Locale `de` ignoriert), keine `@name:xx`-Zeilen. Init-Log + Changelog-Kopf auf v1.0.23.
- **v1.0.22** — Projekt-Umzug: Repo liegt jetzt unter `F:\001_Coding_Projekte\xLoader` (vorher „Downloadhilfe“); Pfade/Verweise (Skills, Memory, Doku) aktualisiert. README: Platzhalter `{id}` korrigiert (statt `{tweetId}`), „How it works“ + neuer „Development“-Abschnitt (dreisprachig). ru-board-Post auf v1.0.21 aktualisiert.
- **v1.0.21** — Fix DOM-Fallback: `extractDomMedia` verwarf ALLE Medien des eigenen Tweets — der Guard filterte auf `div[data-testid="tweet"]` (Body-Container) statt auf eingebettete Tweets. Guard prüft jetzt gegen das nächstgelegene `article[data-testid="tweet"]`.
- Live auf X.com verifizierte Hintergrund-Tatsache: **`window.__INITIAL_STATE__` existiert nicht mehr**; X.com rendert Videos/GIFs nur als Poster-`<img>`, echte MP4-URLs liefert nur die X-API.

## Metablock & Greasy-Fork-Format (WICHTIG)

- **`@match`:** `https://x.com/*` und `https://twitter.com/*`; **Grants:** `GM_download`, `GM_addStyle`, `GM_xmlhttpRequest`, `GM_registerMenuCommand`; **`@connect`:** `x.com`, `twitter.com`, `pbs.twimg.com`, `video.twimg.com`, `abs.twimg.com`, `pscp.tv`, `cdn.syndication.twimg.com`; **`@noframes`, `@run-at document-end`, `@license MIT`.**
- **`@description`-Format (seit v1.0.23):** **lokalisiert** — `@description` = deutsche Kurzbeschreibung (Default; entspricht der GF-Skript-Locale `de` von xLoader) + `@description:en` + `@description:ru` (je eigene Zeile). Damit ist das Skript in der GF-Suche unter DE/EN/RU auffindbar. **Kein** `@description:de` (wird bei Skript-Locale `de` von GF ignoriert), keine `@name:xx`-Zeilen ohne passendes `@description:xx` (GF-Validierung), keine einzeiligen DE/EN/RU-Mischtexte (v1.0.20–22: machten das Skript nur in EINER Sprache auffindbar). Vor v1.0.20: v1.0.19 = EN + `@description:de` + `@description:ru` (GF-i18n), davor zweisprachig.
- **`description.md`** (Repo-Root): Quelle für Greasy Fork „Zusätzliche Informationen“ — DE → RU → EN, jeweils ein Absatz, KEINE Flaggen-Überschriften; im GF-Admin als zusätzliche Sync-Quelle hinterlegt (Format **markdown**).
- **GF-Admin-Falle:** es gibt ZWEI Sync-Felder mit gleichem Platzhalter „(Internetadresse)“: `script[sync_identifier]` = Skript-URL (`…/xLoader.user.js`) vs. `additional_info_sync[0][sync_identifier]` = Beschreibungsdatei (`…/description.md`). Nicht verwechseln — falsches Feld synchronisiert das Skript aus der Beschreibungsdatei.

## Architektur / Orientierung

Eine Userscript-Quelldatei ohne Buildsystem oder externe Laufzeit-Abhängigkeiten.
Die Funktionsnamen sind die stabilen Suchpunkte; historische Zeilennummern
gelten nur für die jeweilige alte Version.

- Medien: `extractDomMedia`, `parseApiData`, `mergeDomItems`, `resolvePosterVideoUrls`.
- Cache/Prefetch: `getCachedItems`, `schedulePrefetch`, `failPrefetch`.
- Download: `onDownloadClick`, `selectDownloadFile`, `downloadSelectedFile`, `downloadHlsFile`, `downloadUrl`; Abbruch über `showCancelPopup`.
- UI: `createButton`, `showProgress`, `processTweet`, `init`.

Historischer Funktionskatalog und alte Datenflüsse:
[HANDOVER v1.0.23 §5](HANDOVER_v1.0.23.md#5-funktionskatalog-zeilen--v1023).
Aktueller Prüf- und Release-Stand: [HANDOVER v1.0.58](HANDOVER_v1.0.58.md). Frühere Release-Nachweise bleiben in ihren historischen Handovers eingeordnet.
Keine zweite veraltete Zeilentabelle hier fortschreiben.

## Kernabläufe

> **Aktualitätshinweis (Stand v1.0.58):** Punkte 2–6 beschreiben die historische API-Kette bis v1.0.44. Seit dem X-Update vom 2026-12-12 sind die conversation-API (HTTP 404) und Syndication (HTTP 403) nicht mehr nutzbar; xLoader löst Medien heute über DOM und den gestarteten Video-Player/Performance-Buffer (HLS, v1.0.47–v1.0.58) auf. Aktuell gilt der Ablauf in [HANDOVER v1.0.58](HANDOVER_v1.0.58.md) und das Changelog im Skriptkopf. Die alten Punkte bleiben als historische Erklärung stehen.

1. **Injektion:** Initial-Scan + MutationObserver; `processTweet` fügt pro Tweet mit Medien-Indikator einen geklonten Button ein; Lazy-Loading wird bis 3× nachgeprüft.
2. **Prefetch:** erst wenn der Tweet sichtbar wird (IntersectionObserver) → API-Call im Hintergrund (max. 3 parallel, Queue max. 30) → Cache `Map<tweetId,{items,fetchedAt}>`, TTL 5 min. 401/403/429 werden ohne automatischen Retry verworfen. Transiente Fehler und leere Antworten: maximal 2 Retries mit 10-s-Cooldown.
3. **Klick (Cache-Miss-Fallback-Kette):** X-API (`conversation.json`) → **Live-Token-Retry** (nur bei 401/403/Netzwerkfehler, **NICHT bei 429**) → **DOM-Merge** (`mergeDomItems`: Poster/Standbilder, `card_img`; Video-MP4 via `resolvePosterVideoUrl`) → differenzierte Fehlermeldung (429 / 401+403 / sonst). Cache-Treffer: sofortiger Download ohne API-Call.
4. **Progressiver Download (Basis v1.0.26):** Bei verfügbaren APIs und aktiver Benutzeraktion erste Dateiauswahl vor dem DOM-Merge; danach GM_xmlhttpRequest-Stream in die gewählte Datei (Fortschritt und Stillstands-Watchdog). Weitere Medien laufen weiterhin über GM_download mit dem first/all-Modus. Ohne Picker/Benutzeraktivierung GM_download auch für das erste Medium. Abbruch der Dateiauswahl beendet die Serie; Fehler geben den Button frei.
5. **HLS/Abbruch (v1.0.34-dev lokal):** Unterstützte Player-Cards und abgeschlossene Aufzeichnungen mit validierten HLS-/fMP4-/MPEG-TS-Segmenten; TS nur als `.ts`. MAP-Wechsel, Lücken, Zeitachsenwechsel und unvollständige Fragmente werden abgelehnt. `pscp.tv` und alternativer Netzwerkabruf bleiben erhalten. Fortschritt und Ja/Nein-Abbruch bleiben; die Härtungsfassung ist lokal synthetisch geprüft, noch nicht im Browser abgenommen.
6. **Token:** Guest-Bearer (fest im Code, aus x.com main.js) + dynamischer Live-Bearer-Token (Regex `A{20,}…`, TTL 1 h, localStorage `xloader-live-token`, Migration alter Key beim ersten Lesen). Header `x-guest-token` immer senden, wenn Guest-Token existiert.

## Medien-Domains & Typen

- `pbs.twimg.com/media/…` — normale Bilder (Originalgröße via `originalImageUrl`).
- `pbs.twimg.com/card_img/…` — **Artikel-Card-Bilder** (seit v1.0.15 als Medium erkannt; beste Auflösung via srcset).
- `video.twimg.com/amplify_video/<id>/vid/avc1/…mp4` — echte Videos (Resolver via Performance-Buffer).
- `video.twimg.com/tweet_video/<id>.mp4` — **GIFs** (auf X.com MP4-Streams; Poster `pbs.twimg.com/tweet_video_thumb/…` wird umgebaut).
- `abs.twimg.com` — X.com-Scripts (für Live-Token-Suche, `@connect` nötig).
- `pscp.tv` und Unterdomains — unterstützte Broadcast-/HLS-Aufzeichnungen, gemäß Metablock freigegeben.
- `cdn.syndication.twimg.com` — öffentliche Tweet-Metadaten als ansichtsunabhängiger Fallback für die Timeline.

## Bekannte Fallstricke & Erkenntnisse

- **Tampermonkey im Playwright-Browser nicht entfernen (Dauerregel 2026-12-22):** Der Nutzer hat die Erweiterung manuell hinzugefügt. Nicht entfernen/deaktivieren, nicht aus dem Profil löschen, keine Flags oder Reparaturen, die Erweiterungen abschalten; Profilzustand erhalten. Der Playwright-MCP-Browser startet mit `--load-extension=better-deepseek,adguard`; Tampermonkey muss als Profil-Erweiterung eingetragen bleiben und darf nicht nur per Kommandozeile geladen sein. Nach dem Herkunftswechsel standen die Userscripte in der Optionsliste auf „Herkunft nicht bestimmbar“ (durchgestrichen) – nur über Tampermonkeys regulären Bestätigungsweg freigeben.
- **Immer nur EINE Browser-Instanz (Dauerregel 2026-12-22):** Vor jedem Browserstart die Main-Prozesse prüfen; niemals parallel zum Playwright-MCP-Browser eine Profilkopie oder einen zweiten Chrome starten. Eigene Kopien ausschließlich in `%TEMP%\opencode\…` und nach Gebrauch beenden und löschen; Originalprofile nie löschen.
- **Nie dieselbe Version zweimal veröffentlichen** — Greasy Fork lehnt identische Versionen ab (auch nach mehreren Änderungen: erneut anheben).
- **DOM-Fallback-Guard (v1.0.21-Lektion):** Filter gegen `article[data-testid="tweet"]` (nächstgelegenes) — niemals gegen den Body-Container `div[data-testid="tweet"]` prüfen, sonst werden eigene Medien verworfen.
- **Eingebettete Tweets (v1.0.14-Lektion):** Tweet-ID/Handle vom Medien-Element aus ableiten (Status-Link), nicht vom ersten Zeitstempel.
- **Token-Retry nicht bei 429** (Rate-Limit) auslösen — verschärft nur das Limit.
- **Prefetch-Retry nur bei transienten Fehlern** (v1.0.23-Fixfassung 2026-10-18): `failPrefetch(tweetId, reason, status)` verwirft 401/403/429 ohne Retry — ein 10-s-Retry scheitert am selben Token bzw. verschärft das Limit; der Klick lädt live nach. Netzwerk-/Timeout-/Parse-Fehler und leere Antworten werden wie bisher 2× mit 10 s Cooldown wiederholt.
- **Recheck auch ohne Aktionsleiste** (Fixfassung 2026-10-18): `processTweet` plant über `scheduleTweetRecheck` bis zu 3 Rechecks à 2 s, wenn der Medien-Indikator da ist, `createButton` aber kein `div[role="group"]` findet. Vorher blieb der Button in diesem Fall dauerhaft weg.
- **Video-Resolver nur gemeinsam** (Fixfassung 2026-10-18): `resolvePosterVideoUrls` löst alle Poster eines Tweets in EINEM Poll-Zyklus mit 5-s-Gesamtdeadline. Nicht wieder pro Poster sequenziell machen (n×5 s Wartezeit; das damalige `clearResourceTimings()` je Poster verwarf bereits geladene Einträge der vorherigen Poster).
- **`getHandle` über den Medien-Article** (Fixfassung 2026-10-18): maßgeblich ist `article[data-testid="tweet"]`, in dem das Medien-Element liegt — `closest('div[data-testid="User-Name"]')` greift nie, weil dort keine Medien liegen (falscher Handle bei quoted Tweets).
- **GM_download-Timeout:** ohne `ontimeout`-Pfad deaktiviert ein hängender Download den Button dauerhaft.
- **Download-Modus/Permission** (Befund 2026-10-18): Im portablen Originalprofil ist `downloads_mode` Default und `downloads` nicht als API-Permission erteilt. Dann hängt `GM_download` ohne Callback (Button bleibt „Lädt Medien …", keine Datei). `off` liefert `not_enabled`. Abhilfe: Modus `native` (oder `downloads` erteilen). Die Fixfassung hat in `downloadUrl` einen 5-min-Stillstands-Watchdog (Fortschritt resettet; SHA-256 `8FA1B0EB…`), der hängende Aufrufe abbricht und `not_enabled`/`not_permitted` mit Handlungshinweis meldet.
- **Manifeste und Fragmente:** Eine Playlist oder ein einzelnes Initialisierungssegment ist kein vollständiges Video. Unterstützte HLS-Aufzeichnungen werden in v1.0.33 zusammengesetzt; MPEG-TS erhält gegebenenfalls `.ts`. Die frühe Dateiauswahl bleibt vom eigentlichen Transfer getrennt.
- **GF-Admin:** zwei Sync-Felder nicht verwechseln (siehe oben); **„Zusätzliche Informationen“ ≠ Changelog-Textarea**.
- **Manueller GF-Upload (Fallback):** Greasy Forks „Choose File“-Button befüllt die Textarea per Playwright NICHT → FileReader-Trick (eval-basierter Handler) nötig. **Der eval-Trick funktioniert auf greasyfork.org, NICHT auf x.com** (CSP).
- **Playwright-/DOM-Tests auf x.com:** CSP blockt Inline-Injektion → Skript-Install/-Update nur über offiziellen Tampermonkey-Import bzw. `tm-import.mjs`-Weg (Skill `tampermonkey-install-update`).
- **PowerShell-Befehle im Bash-Wrapper:** keine `$`-Variablen verwenden (Wrapper strippt sie).
- Kein Tracking, keine Analyse, keine externen Abhängigkeiten/Server.

## Versionshistorie

Der maßgebliche Changelog steht im Kommentar am Anfang von `xLoader.user.js`.
Die dreisprachige Übersicht steht in [README.md](../README.md#version-history--versionshistorie--история-версий).
Historische Zustände bleiben in den versionsbezogenen Handovers und im Journal
erhalten. v1.0.25 war nur lokal; veröffentlichter Nachfolger von v1.0.24 ist
v1.0.26; der aktuelle Stand ist v1.0.58 (Einzelheiten oben und in [HANDOVER v1.0.58](HANDOVER_v1.0.58.md)). Lokale Tags lassen sich mit `git tag --list` kontrollieren.

## Build- & Release-Regeln (verbindlich)

Diese Schritte sind eine Anleitung, keine Freigabe. Neue Builds und Veröffentlichungen
benötigen den jeweiligen Nutzerauftrag; reine Dokumentationspflege ändert keine Version.

1. **Freigabe und Ausgangsstand:** `git status --short --branch`, Projektanweisungen
   und zugehörige Änderungen prüfen; bestehende Nutzerarbeiten schützen.
2. **Version:** Neues Build erhält eine höhere Patchversion (Metablock, Changelog,
   Init-Log). Eine bereits getestete, ausdrücklich freigegebene Fassung zur
   Veröffentlichung unverändert verwenden; nicht erneut hochzählen.
3. **Prüfungen:** Syntaxbefehl und Einordnung historischer Tests in [README.md](../README.md#development--entwicklung--разработка).
   Node.js-Bordmittel, kein npm-Install nötig. Native Dialog-/Speichertests und
   lokale Simulationen als unterschiedliche Nachweise ausweisen.
4. **Archiv:** Quelle byte-identisch nach `Ausgabe/xLoader-v<VERSION>.user.js`
   kopieren; ältere Archive erhalten. Größe und SHA-256 prüfen (`Get-FileHash
   -Algorithm SHA256`); `Ausgabe/` nie committen.
5. **Commit/Push/Tag:** Nur zugehörige Dateien explizit stagen; Diff und Index
   prüfen. Autor repo-local immerzu. Commit und Push auf `main`, anschließend
   passenden Tag erstellen/pushen. Bereits ausgeführte Schritte erst prüfen.
6. **GitHub:** Windows-`gh` verwenden, Release-Notes aus einer Datei übernehmen
   (`--notes-file`), Tag mit `--verify-tag` prüfen und das kontrollierte
   `.user.js`-Archiv als Asset hochladen. Asset erneut herunterladen und Hash
   gegen Quelle vergleichen. Keine globalen Authentifizierungsänderungen.
7. **Greasy Fork:** `main`-Push löst den Webhook aus. Seite und tatsächliche
   Rohdatei kontrollieren; gesamte Fassung nach Entfernung ausschließlich
   von `@updateURL`/`@downloadURL` vergleichen (GF ersetzt/verschiebt diese).
   Falls nötig im GF-Admin nur „Jetzt aktualisieren und synchronisieren“
   (`input[name="update-and-sync"]`) auslösen; vorher automatische Aktualisierung
   abwarten. Sync-Felder für Skript und Zusatzbeschreibung nicht verwechseln.
8. **Abschluss:** Git-Endzustand, Commit/Tag, Asset-Hash und GF-Inhaltsvergleich
   im aktuellen Handover/Journal festhalten. Erfolg erst nach realer Prüfung
   beider Dienste melden.

Das lokale, werkzeugverwaltete Release-Playbook unter `.reasonix/` bleibt
unangetastet; Nutzerauftrag und `AGENTS.md` haben Vorrang. Historische externe
Testpfade und manuelle Upload-Umwege sind in [HANDOVER v1.0.23](HANDOVER_v1.0.23.md)
dokumentiert; der reguläre Ablauf benötigt keine Skriptinstallation im Browser.

## Wichtige Pfade

| Pfad | Zweck |
|------|-------|
| `F:\001_Coding_Projekte\xLoader\xLoader.user.js` | **Arbeitsdatei** v1.0.58; Metablock + Changelog oben |
| `F:\001_Coding_Projekte\xLoader\Ausgabe\` | reguläre Archive `xLoader-v1.0.X.user.js`, kompakte Prüfbelege und Bereinigungsinventar (gitignored); keine dauerhaften großen Testmedien; `!old/` am 2026-11-22 gelöscht, Inventar in `!old-file-inventory-2026-11-22.txt` |
| `F:\001_Coding_Projekte\xLoader\README.md` | Projekt-README (dreisprachig, Versionshistorie, Development) |
| `F:\001_Coding_Projekte\xLoader\description.md` | Greasy-Fork „Zusätzliche Informationen“ (DE → RU → EN) |
| `F:\001_Coding_Projekte\xLoader\ru-board_xloader_post.md` | historischer Ru.Board-Entwurf v1.0.24; Ziel-/Kontodaten vor Verwendung prüfen |
| `F:\001_Coding_Projekte\xLoader\memory\` | Projektgedächtnis (dieses Verzeichnis) |
| `F:\001_Coding_Projekte\xLoader\.reasonix\skills\greasy-fork-release\SKILL.md` | lokales Release-Playbook (Spiegel in `!Wichtiges\Meine _Skills\projekt_weit\xLoader\`) |
| `node /c/Users/lolo/dh-test/xloader/dom-media-test.js xLoader.user.js` | älterer lokaler DOM-Test außerhalb des Repos (Stand v1.0.24); maßgeblich ist `tests/` im Repo |


## Lokale Bereinigung

- **2026-12-23:** Alte Testmedien (`Ausgabe/dl-test`, `dl-test-v1.0.57/58` und
  Mediendateien aus `dl-test-v1.0.59/60`) sowie `.playwright-mcp/` entfernt:
  **1.190 Dateien, 5.602.778.539 Bytes (5.602,78 MB; 99,794 %)**. Vorher
  5.614.337.514 Bytes, unmittelbar danach inkl. SHA-256-Inventar 11.708.986
  Bytes. Erhalten: Quellcode, Tests, Doku, neun reguläre Archive v1.0.56–v1.0.64,
  kompakte Testberichte/Validierung/Logs, aktueller v1.0.64-Nutzerklick-Beleg,
  Git-Historie/-Konfiguration, `xcodex-costs.user.js`. Details, Inventarverweis
  und **verbindliche Aufbewahrungsregel**: [CLEANUP_2026-12-23.md](CLEANUP_2026-12-23.md)
  und [`AGENTS.md`](../AGENTS.md#testartefakte-und-aufbewahrung). Große künftige
  Testmedien außerhalb des Projekts in `%TEMP%` schreiben; im Projekt dürfen
  Testartefakte/nicht versionierte Prüfnachweise zusammen höchstens 10 MiB
  belegen (ohne `.git` und Versionsarchive).
- Frühere Bestandsaufnahme und unklare Kandidaten: [CLEANUP_2026-10-21.md](CLEANUP_2026-10-21.md).
  Die früheren Kandidaten (`_tmp_*`-Profile, `Ausgabe/!old/`, Stash) wurden am
  2026-11-22 nach ausdrücklicher Freigabe gelöscht; Einzelheiten und Inventar
  stehen dort.
- `.gitignore` deckt lokale Profile, `Ausgabe/`, `.playwright-mcp/` und übliche
  Playwright-/Werkzeugdaten ab; Ignorieren ersetzt keine Aufbewahrungsregel.

## Lokale Fehlerkorrektur v1.0.28

Historisch, durch v1.0.33 abgelöst. Initialisierungssegment-Bug belegt und lokal korrigiert;
83 Tests sowie reale TM-/Windows-Dateien geprüft. Native Pickerlogik bleibt
unverändert; keine neue Dialogzeitmessung. Details: [HANDOVER v1.0.28](HANDOVER_v1.0.28.md).

## Härtung 2026-10-22

Analyse des v1.0.33-Quellstands und Umsetzung in v1.0.34-dev:
[Befunde, Korrekturen und Nachweisgrenzen](HARDENING_2026-10-22.md).
Die aktuelle Gesamtfassung v1.0.58 ist lokal geprüft: zwölf Testdateien, 181
bestandene Subtests, 0 Fehler (2026-12-20, Node.js 26.12.1; Aufschlüsselung
siehe [README](../README.md#development--entwicklung--разработка) und
[HANDOVER v1.0.58](HANDOVER_v1.0.58.md)). Die historische Härtungsfassung
v1.0.34-dev umfasste sechs Testdateien mit 128 bestandenen Subtests
(11/16/41/23/18/19), Stand v1.0.43, Nachlauf 2026-11-22 mit Node.js 22.23.5.
Ältere Handovers nennen für ihren jeweiligen Stand andere Summen (75 bzw. 83)
ohne Aufschlüsselung. Der Nutzer bestätigte
die korrigierte Hauptansicht und Fortschrittsanzeige unter v1.0.42 und am
2026-11-09 den zitierten-Video-Fall unter v1.0.43 („Alles korrekt.“);
beide Veröffentlichungen sind belegt.
