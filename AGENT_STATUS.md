# AGENT_STATUS — xLoader

Laufender Arbeitsstand. Bei Sitzungsbeginn zuerst diese Datei lesen, danach
`memory/MEMORY.md` (Projekt-Index; eine `memory/README.md` gibt es hier nicht)
und `memory/FACT.md`. Marker: `[V]` verifiziert, `[M]` manuell/Nutzerbestätigung,
`[S]` unsicher oder ungeprüft.

Stand: 2026-12-27

## Gesamtziel

xLoader (Tampermonkey-Userscript für X.com/Twitter) stabil und dokumentiert
halten: veröffentlichter Stand **v1.0.67** (GitHub `main`, Tag/Release `v1.0.67`,
Greasy Fork 1.0.67), lokale Tests grün, Doku/Git/Online-Stand konsistent.

## Aktueller Auftrag

**Projektpflege und Synchronisierung (23.12.2026, abgeschlossen):** Branch `review/robustness-v1.0.68` per Fast-Forward auf Agent-A-Review `67f5db538a782c25d13dd67c6f34786f2263b5c9` synchronisiert; keine Codeänderung. README (Entwicklungsstand v1.0.70 vs. veröffentlicht v1.0.67, 268/268, Versions-/Testlisten), `docs/ARCHITECTURE.md`, `memory/FACT.md`, `memory/MEMORY.md`, Checklisten-Journal und Handoff Sitzung 011 aktualisiert. Bestand geprüft: keine `.playwright-mcp/`, `_tmp_*`, `node_modules` oder Testresultate im Projekt; `Ausgabe/` mit 2.447.501 B (6 Archive v1.0.65–v1.0.70 + kompakte historische Nachweise inkl. eines bewusst erhaltenen 1-MB-Nativklick-Belegs v1.0.64) unter dem 10-MiB-Rahmen; `xcodex-costs.user.js` bytegleich untracked (SHA-256 `E391BBEBBFD92EAA0C35A135E144AA7173F36E874A94DC0788655BB848E63F62`). Build/Tests: 16 Module, 215.799 B, 4.266 Zeilen, `--check`/Syntax OK, **268/268** in 17 Dateien. Doku-Commit `58f479ef1222db18bec739b5b66e5b283e8ca488` nach ausdrücklicher Freigabe auf `origin/review/robustness-v1.0.68` gepusht (Remote-HEAD bestätigt); `main`/Tag/Release/GF unverändert. Online-Prüfung 27.12.2026: GitHub-Repo-Metadaten (Beschreibung/Homepage/Wiki/Pages/Topics), Branches, Releases bis v1.0.67, 0 offene Issues/PRs geprüft – keine veraltete öffentliche Angabe, keine Online-Änderung nötig; Konsistenzverweise (Push-Status, Branch-Tip, Einstiegsindex) nachgezogen. Offen [S]: C06.5 native Dialogmatrix/Stille/tiefere Realbrowser-Reihe; C07.2/C07.4/M8; Nutzerentscheidung.

## Vorheriger Auftrag

**XL-ROBUST-003 — R-A6 behoben (Review-Build 1.0.70, nicht veröffentlicht); Agent-A-Review `67f5db5` bestätigt.**
Ausgangscommit `7fedc392…`. Neuer Korpus `tests/robustness-003.test.cjs` (8 Fälle):
Baseline 1.0.69 **5 rot / 3 Kontrollen grün**, Kandidat **8/8**; Gesamt **268/268**
in 17 Dateien. Kanonischer Tweet-Besitzer (`resolveTweetContainer`/`queryTweetContainers`):
`article` bleibt Grenze, strukturelle `role=article`/`data-testid=tweet`-Wrapper ohne eigene
ID gehören zum äußeren Tweet; eigenständige Alternativcontainer und echte Zitate bleiben.
Version **1.0.70**; Build 16 Module/**215.799 B/4.266 Zeilen**, SHA-256
`8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`,
`Ausgabe/xLoader-v1.0.70.user.js` identisch. Live-Praxis 1.0.70: Startlog bestätigt,
Detail-Foto 176.242 B SHA `4C50A845…4C32D` gespeichert. Doku
`docs/ROBUSTNESS_003_R-A6.md`, `memory/HANDOVER_v1.0.70.md`. Offen [S]: C06.5
(Stille-Browser-Gegencheck, native Speicherdialogmatrix, tiefere Realbrowser-Reihe);
M7-Nutzerentscheidung/M8. `main` unverändert `96879f5…`; `xcodex-costs.user.js` untracked.
Details M1–M6/A5 in den `ROBUSTNESS_*`-Dokumenten und `handoff.md`.

## Frühere Aufträge

**XL-RELEASE-067 (abgeschlossen):** v1.0.67 auf GitHub `main`/Tag/Release und Greasy Fork
veröffentlicht; Code-Commit `bae3819a2738b581a3d5cb72f5855195ac79ab77`, Main-Doku-HEAD
`96879f5740bc445f1c64f681018246270cb9be80`. Release-/Raw-Asset byteidentisch 200.582 B,
SHA-256 `6CAF5E2A…AAA2`; GF 1.0.67 nach URL-Zeilen-Normalisierung byteidentisch. Details
`memory/HANDOVER_v1.0.67.md`; Release https://github.com/immerzu/xLoader/releases/tag/v1.0.67 .
Offene native Dialogmatrix/Stille bleiben [S].


**XL-FIX-067 (v1.0.67):** HLS-Master streng chronologisch auswählen; 225/225 Tests,
praktische Playwright-Downloads mit erneuertem Master und Puffer-Verlust. Details
`memory/HANDOVER_v1.0.67.md`.


**XL-FIX-066 (v1.0.66):** zuletzt gelistete/beobachtete Master-URL bevorzugt; 196.794 B,
SHA-256 `343BE5B6…4F88`, 221/221 Tests; auf `review/v1.0.59` gesichert.
Details `memory/HANDOVER_v1.0.66.md`.


**XL-FIX-065 (v1.0.65):** Persistenter `PerformanceObserver` für HLS-Quellen (max. 240 IDs),
196.634 B, SHA-256 `AAFCD1D1…101D`, 218/218 Tests; auf `review/v1.0.59` gesichert.
Details `memory/HANDOVER_v1.0.65.md`.


**XL-FIX-064-R1 (v1.0.64):** `missingAudio` ausgewertet; 192.984 B, SHA-256
`77B1EE77…E2AF`, 216/216 Tests, auf `review/v1.0.59` gesichert. Details
`memory/HANDOVER_v1.0.64.md`.

**XL-FIX-062 (v1.0.62) und XL-FIX-063 (v1.0.63):** v1.0.62 (Commit `d09f69a`, gepusht)
strukturelle Medienauflösung, Relay-Identität, Audio-Kombination, sichtbare unaufgelöste
Poster, keine leeren Dateien durch frühen Picker; 207/207 Tests; fünf gemeldete Beiträge im
Playwright-Profil geladen. v1.0.63 (Commit `6aec199`, gepusht): Modularisierung in `src/`
(16 Module), `build.mjs`, `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`, 190.163 B,
3.784 Zeilen, 209/209 Tests; im Playwright-Profil/Tampermonkey geladen (Europa + M3G3MIKEQ
→ `Gespeichert`). Details: `memory/HANDOVER_v1.0.62.md`, `memory/HANDOVER_v1.0.63.md`.

**XL-FIX-061 — 0-Byte-Videos / „Keine abrufbare Medienquelle“ (`europa/2135461259642282060`,
`M3G3MIKEQ__17/2135230258609590488`, `maikpi70/2135584240666550771` u. a.) analysieren und
fixen** (Auftrag 2026-12-23). **Stand:** [V] Fix gebaut als lokale Fassung **v1.0.61**
(226.701 B, SHA-256 `9B1E81E59F3F7F544D3A3A4D47F4ADF405E643695580FC6FD3E580FAA3E99388`,
**199/199 Tests**, fixes 34). Ursache (im Playwright reproduziert): X rendert den `<article>`
während des nativen Speichern-Dialogs neu; der geklickte Knoten ist abgehängt
(`isConnected=false`), `resolvePosterVideoUrls` überspringt die Poster → keine Medien →
0-Byte-Datei + Fehlermeldung. Fix: `findConnectedTweetById(tweetId)` und Neubindung in
`onDownloadClick` vor `mergeDomItems`. Praxis: v1.0.61 im Playwright-Profil; Europa →
`Gespeichert`; M3G3MIKEQ/maikpi70/Europa laden mit nativem Dialog in Chrome/Yandex-Kopie
vollständig, solange der Artikel verbunden bleibt. **Nicht veröffentlicht; kein
Commit/Push/Tag/Release/GF** (v1.0.60/v1.0.61 uncommittet auf `review/v1.0.59`). Der
Nutzer muss v1.0.61 in seinem Yandex selbst importieren (`Ausgabe\xLoader-v1.0.61.user.js`).
Details: `memory/HANDOVER_v1.0.61.md`. Veröffentlicht bleibt v1.0.58 (`main` `85c3ac8`).

## Vorheriger Auftrag (abgeschlossen)

**XL-FIX-060 — Download `lana231023/status/2135248231663579536` analysieren und nachhaltig
fixen** (Auftrag 2026-12-23). **Stand:** [V] erledigt – lokale Fassung **v1.0.60**
(223.917 B, SHA-256 `696C689EECB546CBD580C652490FF211C02883629732C0F30B576980F30BA1C2`,
**197/197 Tests**, fixes 32). Ursache: `authorHandleOf` nahm im Repost-/Antwort-Kontext den
ersten reinen Profil-Link (`/maikpi70` aus „Maik Pittel hat repostet“ bzw. Avatar des
Antwortformulars) statt des Tweet-Autors → `@maikpi70_2135248231663579536_1.mp4` (0 B,
05:00:47 in `E:\Downloads\!rar`). Fix: `ownStatusLinks`, `getTweetId` ohne Handle-Filter,
`getHandle` aus `/handle/status/<id>`, `authorHandleOf` als Fallback mit Formular-Ausschluss
und Avatar-Bevorzugung. Praxis im Playwright-MCP-Browser (eine Instanz, Originalprofil,
TM 5.5.1, v1.0.60 per Import): `@lana231023_2135248231663579536_1.mp4`, 5.508.956 B,
H.264 720×1280 + AAC, 55,12 s, Decode 0, 3 Downloads byteidentisch. **Nicht veröffentlicht;
kein Commit/Push/Tag/Release/GF** (v1.0.60 uncommittet auf `review/v1.0.59`). Details:
`memory/HANDOVER_v1.0.60.md`. Veröffentlicht bleibt v1.0.58 (`main` `85c3ac8`).

## Vorheriger Auftrag (abgeschlossen)

**XL-FIX-059-F1 — v1.0.59 abschließen** (Auftrag 2026-12-22; Bezug XL-FIX-059):
M01 nachweisen/beheben, yukivey111 klären, Beiträge 25–30 testen, Medienabdeckung,
Doku, Commit/Push auf **Review-Branch `review/v1.0.59`** (kein `main`, keine
Veröffentlichung). **Stand:** [V] erledigt – v1.0.59 final (221.112 B, SHA-256
`CEEC1069…681854`, **190/190 Tests**, fixes 25) auf `review/v1.0.59` gepusht
(Code-/Test-Commit `a813648`, Doku-Commit als HEAD); 30 verfügbare Beiträge + M01
erfolgreich (48 Dateien, 685.712.956 B, 0 Decode-Fehler), wolf137xsc4228 extern
(X-Inhaltswarnung), yukivey111 nach Recheck 2/2 JPG, einmalig `GM_download:
not_succeeded` bei Beitrag 10 (nicht reproduzierbar). Details:
`memory/HANDOVER_v1.0.59.md`. Veröffentlicht bleibt v1.0.58 (`main` `85c3ac8`).

## Erledigt

- 2026-12-23: **XL-RELEASE-067 – v1.0.67 auf GitHub und Greasy Fork veröffentlicht.**
  - **GitHub `main`:** Fast-Forward `85c3ac8` → `bae3819a2738b581a3d5cb72f5855195ac79ab77`,
    Push erfolgreich; vorher 0 Actions-Workflows/0 Läufe. Tag `v1.0.67` auf denselben
    Commit gepusht.
  - **GitHub-Release:** https://github.com/immerzu/xLoader/releases/tag/v1.0.67 ,
    Titel `v1.0.67 — HLS-Master chronologisch, robuste Downloads, Audiospur-Prüfung`,
    Asset `xLoader-v1.0.67.user.js`, kein Entwurf/Prerelease. Heruntergeladenes Asset
    **200.582 B**, SHA-256 `6CAF5E2A…AAA2`; `raw/main` ebenfalls 200.582 B,
    `6CAF5E2A…AAA2`; lokale Arbeitsdatei und Archiv byteidentisch.
  - **Greasy Fork:** Nach Main-Push automatisch auf **1.0.67** aktualisiert. Skriptseite
    zeigt Version 1.0.67, Größe 196 KB; Versionsseite führt `v1.0.67` mit Changelog.
    Rohdatei 200.558 B, SHA-256 `3842F1F3…3C74`; GF ersetzt nur `@downloadURL`/`@updateURL`.
    Nach Entfernen dieser Zeilen aus Quell- und GF-Datei: 200.406 B, SHA-256
    `E60AAE072929D28DD4C13858C350D5AFCFC87451AD3AD5BD13243E76B0C92D12`, identisch.
  - **Grenzen:** Native Speicherdialoge/Dialogmatrix und Stille-Gegencheck bleiben offen [S].
  - **Doku:** `README.md`, `memory/FACT.md`, `memory/MEMORY.md`,
    `memory/HANDOVER_v1.0.67.md`, `memory/JOURNAL.jsonl`, `AGENT_STATUS.md`; Code in
    `xLoader.user.js`/`src/` unverändert.

- 2026-12-23: **XL-FIX-067 – v1.0.67: HLS-Master streng chronologisch auswählen.**
  - **Reproduktion:** Harness um Resource-Timing-Zeitstempel, `liveOnly` und verspätete
    Beobachtungen erweitert. Gegen v1.0.66 rot: (1) neuere Live-URL gegen älteren
    Observer-Cache → alte Cache-URL gewählt; (2) verspätete ältere Beobachtung gegen
    neuere Live-URL → alte URL gewählt; (3) verspätete ältere Beobachtung überschrieb
    neueren Cache. Der `responseEnd`-Tiebreaker-Test war grün.
  - **Ursache:** v1.0.66 überschrieb beim Merge den Live-Master pauschal mit
    `seen.master` und aktualisierte den Cache unabhängig von der zeitlichen Reihenfolge.
  - **Fix in `src/13-media-resolver.js`:** `hlsMasterCandidate` führt `startTime`,
    `responseEnd` und stabile Entdeckungsreihenfolge (`hlsMasterOrderFor`, begrenzt auf
    1000 Schlüssel); `isNewerHlsMasterCandidate` vergleicht zuerst `startTime`, dann
    `responseEnd`, dann Sequenz/Fallback. Live-Scan, Cache-Update und Merge verwenden
    denselben Vergleich; ältere verspätete Beobachtungen werden ignoriert.
  - **Build/Tests:** `node build.mjs --check` OK (16 Module, **200.582 B, 3.964 Zeilen**),
    `node --check` OK, 13 Dateien **225/225** bestanden, 0 Fehler; hls-sources 15
    (+4 Regressionen). SHA-256
    `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
    `Ausgabe/xLoader-v1.0.67.user.js` identisch.
  - **Playwright-Praxis v1.0.67:** Tampermonkey-Dashboard `1.0.67`, Startlog `xLoader
    v1.0.67 aktiv`. `DrLuetke`: alte ungültige 404-Master-Requests (`startTime` 9430 ms)
    vor neuer gültiger Master-URL (`startTime` 21632 ms) im Live-Puffer; Download wählte
    die neue URL, `Gespeichert`, Datei 2.127.397 B, SHA-256 `EB39E848…8787E`, H.264
    576×1024 + AAC, 30,933 s, Decode 0. `sch79258`: laufendes Video, danach
    `clearResourceTimings()` (0 Video-Einträge) → `Gespeichert`, 105.675.012 B, SHA-256
    `18C38510…647C`, H.264 1920×1080 + AAC, 479,419 s, Decode 0. **Playwright-
    Downloadfallback**, kein nativer Speicherdialog [S].
  - **Git/Doku:** `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `README.md`,
    `memory/HANDOVER_v1.0.67.md`, `memory/FACT.md`, `memory/MEMORY.md`,
    `memory/JOURNAL.jsonl`; Code-/Doku-Commit `110f849`, Push auf `review/v1.0.59` (kein main/Tag/Release/GF).
    Browser bleibt mit einem Tab auf `sch79258` offen; Yandex und `E:\Downloads\!rar`
    unangetastet.

- 2026-12-23: **XL-FIX-066 – v1.0.66: erneuerte HLS-Master-URLs zuverlässig auswählen.**
  - **Reproduktion:** Neuer Harness-Test in `tests/hls-sources.test.cjs` gegen v1.0.65 rot:
    Nach `deliver(oldMaster)` und `deliver(newMaster)` ohne Puffer-Leerung lieferte
    `collectVideoSourcesMap()` die alte URL (`old.m3u8`) statt `new.m3u8`.
  - **Ursache:** Der Live-Puffer-Scan übernahm bei `master` nur den ersten Treffer
    (`if (!slot.master) slot.master = u`); der Beobachtungs-Cache füllte nur fehlende
    Slots und konnte die ältere Live-URL daher nicht ersetzen.
  - **Fix:** Live-Scan nimmt die letzte Master-URL (`slot.master = u`); beim Merge
    überschreibt der zuletzt beobachtete Master (`seen.master`) einen älteren
    Live-Treffer. Variante/Audio/progressive MP4 sowie Picker/UI/Downloadpfade unverändert.
  - **Build/Tests:** `node build.mjs --check` OK (16 Module, **196.794 B, 3.893 Zeilen**),
    `node --check` OK, 13 Dateien **221/221** bestanden, 0 Fehler; hls-sources 11
    (+3 Regressionen: alter+neuer Live-Eintrag, nur neuer beobachteter Master bei altem
    Live-Puffer, reine Live-Puffer-Reihenfolge ohne Observer). SHA-256
    `343BE5B676F83886D4D149B8E7DE0A0F13CFE400AF4B772E2A2638CAD32B4F88`;
    `Ausgabe/xLoader-v1.0.66.user.js` identisch.
  - **Playwright-Praxis v1.0.66:** Tampermonkey-Dashboard `1.0.66`, Startlog `xLoader
    v1.0.66 aktiv`. `DrLuetke`: künstlich alte ungültige Master-URL plus durch X-Player
    neu geladene gültige Master-URL gleichzeitig im Puffer; Download wählte die neue URL,
    `Gespeichert`, Datei 2.127.397 B, SHA-256 `EB39E848…8787E`, H.264 576×1024 + AAC,
    30,933 s, Decode 0. `sch79258`: nach laufendem Video + `clearResourceTimings()` ->
    `Gespeichert`, 105.675.012 B, SHA-256 `18C38510…647C`, H.264 1920×1080 + AAC,
    479,419 s, Decode 0. **Playwright-Downloadfallback**, kein nativer Speicherdialog [S].
  - **Git/Doku:** `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `README.md`,
    `memory/HANDOVER_v1.0.66.md`, `memory/FACT.md`, `memory/MEMORY.md`,
    `memory/JOURNAL.jsonl`; Code-/Doku-Commit `3b9c8a7`, Push auf `review/v1.0.59` (kein main/Tag/Release/GF).
    Browser bleibt mit einem Tab auf `sch79258` offen; Yandex und `E:\Downloads\!rar`
    unangetastet.

- 2026-12-23: **XL-FIX-065 – v1.0.65: HLS-Quellen überleben Performance-Puffer-Verlust.**
  - **Aktiv geprüft:** Playwright-Profil, Tampermonkey 5.5.1, Startlog `xLoader v1.0.64 aktiv`.
  - **Gemeldete Fälle:** Beide Beiträge im frischen Playwright-Pfad mit v1.0.64 vollständig
    geladen (2.127.397 B / 105.675.012 B; H.264+AAC, 30,93 s / 479,42 s, Decode 0). Die
    gemeldete Störung im frischen Zustand nicht reproduziert; keinen falschen Fehler behauptet.
  - **Reproduzierte Ursache:** Bei bereits laufendem Video und fehlenden HLS-Einträgen im
    Resource-Timing-Puffer (250er-Grenze; per `clearResourceTimings()` nachgestellt) fand
    v1.0.64 keine Quelle: `Keine Medien für Tweet ... gefunden`, keine Datei. Der Player war
    `paused:false`, der Puffer hatte 0 Video-Einträge.
  - **Fix:** `PerformanceObserver` ab Skriptstart (resource, buffered) mit begrenztem Cache
    (240 IDs) in `src/13-media-resolver.js`; neueste Master-URL bevorzugt;
    `collectVideoSourcesMap` mischt Live-Puffer und persistierte Beobachtungen.
  - **Build/Tests:** `node build.mjs --check` OK (16 Module, 196.634 B, 3.890 Zeilen),
    `node --check` OK, 13 Testdateien **218/218** bestanden, 0 Fehler; hls-sources 8
    (+2 Regressionen). SHA-256 `AAFCD1D19DCD30AAF9C28A291FC9CA8F67535CB89C4A9D31EADC895C2A03101D`;
    `Ausgabe/xLoader-v1.0.65.user.js` byteidentisch.
  - **Playwright-Praxis v1.0.65:** Tampermonkey-Dashboard 1.0.65, Startlog v1.0.65. Beide
    Beiträge nach laufendem Video + geleertem Performance-Puffer per Playwright-Klick geladen:
    `DrLuetke` 2.127.397 B (SHA-256 `EB39E848…8787E`, H.264 576×1024 + AAC, 30,933 s),
    `sch79258` 105.675.012 B (SHA-256 `18C38510…647C`, H.264 1920×1080 + AAC, 479,419 s);
    beide ffmpeg-Dekodierung Exit 0, keine Nullbytes, Hashes identisch mit v1.0.64-Referenzen.
    **Pfad:** Playwright-Downloadfallback (File-Chooser abgefangen, OPFS/GM_download →
    Playwright-Artefakt, danach zur Prüfung nach `%TEMP%\opencode\xloader-fix-test` kopiert);
    **kein nativer Speicherdialog** [S].
  - **Git/Doku:** `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `README.md`,
    `memory/HANDOVER_v1.0.65.md`, `memory/FACT.md`, `memory/MEMORY.md`, `memory/JOURNAL.jsonl`;
    Code-/Doku-Commit `8b27a02`, Push auf `review/v1.0.59` (kein main/Tag/Release/GF). Browser bleibt mit einem Tab
    auf `DrLuetke` offen; Yandex und `E:\Downloads\!rar` unangetastet.

- 2026-12-23: **XL-FIX-064-R1 – v1.0.64 geprüft, dokumentiert und auf `review/v1.0.59` gesichert.**
  - **Korrekturen:** `originalVideoConfirmedSilent` in `src/13-media-resolver.js` erkennt
    ein Original nur bei dekodiertem Video, `webkitAudioDecodedByteCount === 0`, keinen
    AudioTracks/`mozHasAudio` und Wiedergabefortschritt als bestätigt stumm; fehlende Zähler
    gelten nicht als Nachweis. Reine Video-Varianten behalten sonst `missingAudio=true`.
    `mergeDomItems` übernimmt `missingAudio`/`silent`. `src/14-download-control.js` prüft
    `missingAudio` vor `selectDownloadFile` und Transfer: unvollständige Medien werden
    übersprungen, als Fehler gezählt und sichtbar mit `Audiospur nicht aufgelöst
    (nur Videovariante)` gemeldet; bestätigt stumme Videos bleiben downloadbar.
  - **Version/Build:** `@version 1.0.64`, Changelog-Kopf, Init-Log und Build-Test angepasst.
    `node build.mjs --check`: OK, 16 Module, 192.984 B, 3.824 Zeilen; `node --check`: OK.
    SHA-256 `77B1EE77A750F3CF23B22C70C59AAEB419364EE99C15C2A2847E5141C3B2E2AF`;
    `Ausgabe/xLoader-v1.0.64.user.js` identisch.
  - **Tests:** 13 Dateien, **216/216 bestanden, 0 Fehler** (fixes 39→46: F24, F25a–d,
    F26a–b; Gesamtzahlen: action-bar 11, build 2, button-click 7, dom-media 12,
    download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
    hls-sources 6, progress-badge 4, progressive-media 19, watchdog 19).
  - **Praxisbeleg (vorhanden, nicht neu ausgeführt):**
    `Ausgabe/dl-test-v1.0.64/native-chrome/mensch_c01_@M3G3MIKEQ__17_2135230258609590488_1.mp4`
    1.009.326 B, H.264+AAC, Decode 0; `cdp-mike.log` mit Startlog v1.0.64. Physischer
    Nutzerklick öffnete den nativen Dialog; CDP-Klick allein nicht. Die Stille-Erkennung
    selbst wurde in dieser Sitzung nicht im Browser gegengeprüft [S].
  - **Git/Doku:** `memory/HANDOVER_v1.0.64.md`, `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`,
    `README.md`, `memory/FACT.md`, `memory/MEMORY.md` aktualisiert; `xcodex-costs.user.js`
    bleibt untracked. Kein `main`-Push, Tag, Release oder Greasy-Fork-Sync.

- 2026-12-23: **XL-FIX-061 – v1.0.61 lokal (nicht veröffentlicht, uncommittet auf `review/v1.0.59`).**
  - **Gemeldet:** 0-Byte-Videos + `xLoader: Keine abrufbare Medienquelle gefunden (auch
    Broadcast geprueft)` bei `europa/2135461259642282060`, `M3G3MIKEQ__17/2135230258609590488`,
    `maikpi70/2135584240666550771` u. a. im Nutzer-Yandex; `MarkelGerald/2135593619998363856`
    funktionierte (27.523.993 B).
  - **Analyse:** Europa/M3G3MIKEQ/maikpi70 laden im Playwright-Fallback sowie im externen
    Chrome und in einer Yandex-Profilkopie (Build 26.12.1.2498, v1.0.60, nativer Dialog)
    vollständig (Europa 284 s; M3G3MIKEQ 1.009.326 B, H.264+AAC, Decode 0). Kein pauschales
    Yandex-/Handle-Problem. **Reproduktion:** Mit geleertem Performance-Puffer und während
    des 6-s-Debug-Pickers durch Klon ersetztem `<article>` (`isConnected=false`) loggt
    v1.0.60 `Keine Medien für Tweet 2135461259642282060 gefunden …` und zeigt exakt die
    Nutzermeldung. Ursache: `resolvePosterVideoUrls` überspringt Poster mit
    `!posterEl.isConnected` → keine Quelle → 0-Byte-Datei.
  - **Fix:** `findConnectedTweetById(tweetId)` (verbundener Artikel mit passender ID,
    bevorzugt mit Medium) + Neubindung in `onDownloadClick` vor `mergeDomItems`. Version
    1.0.61.
  - **Tests:** `node --check` OK; **199/199** in 12 Dateien (fixes 32→34: F18/F19;
    download-flow-Fixture um Stubs ergänzt, 49/49).
  - **Praxis:** v1.0.61 per TM-Import im Playwright-Profil (Debug 1.0.61.1 entfernt);
    Europa → `Lade Medien 1/1 → @europa_2135461259642282060_1.mp4` → `Gespeichert`.
    Debug-Re-Render-Test (1.0.61.1): `Artikel nach DOM-Update neu gebunden
    (2135461259642282060).`; künstlicher Klon ohne React-Handler bleibt danach leer → echter
    X-Re-Render mit funktionierendem React-Knoten nicht ausgelöst [S].
  - **Artefakte:** 226.701 B, SHA-256
    `9B1E81E59F3F7F544D3A3A4D47F4ADF405E643695580FC6FD3E580FAA3E99388`;
    `Ausgabe/xLoader-v1.0.61.user.js` identisch; Debug-Dateien entfernt; Testlogs/Testvideos
    unter `Ausgabe/dl-test-v1.0.60/` (gitignored).
  - **Git:** uncommittet auf `review/v1.0.59` (`xLoader.user.js`, `tests/fixes.test.cjs`,
    `tests/download-flow.test.cjs` + Doku); kein Commit/Push/Tag/Release/GF. Nutzer-Yandex
    nicht verändert; 0-Byte-Nutzerdateien in `E:\Downloads\!rar` unangetastet.

- 2026-12-23: **XL-FIX-060 – v1.0.60 lokal (nicht veröffentlicht, uncommittet auf `review/v1.0.59`).**
  - **Gemeldeter Fall:** `lana231023/status/2135248231663579536?s=20` (Video 00:55). In
    `E:\Downloads\!rar` lag `@maikpi70_2135248231663579536_1.mp4`, 0 B, 05:00:47 (nicht
    angefasst).
  - **Ursache (belegt):** Repost-Treffer „Maik Pittel hat repostet“ (X-Suche
    `from:maikpi70 lana231023`) hat `/maikpi70` als ersten reinen Profil-Link vor
    `/lana231023`; `authorHandleOf` nahm ihn → falscher Handle, richtige ID über Fallback
    2b. Zusätzlich liegt der Avatar-Link des Antwortformulars (`/RanzerIngo` im
    Playwright-Profil) als reiner Profil-Link im `<form data-composer="v1">` desselben
    `<article>`.
  - **Fix:** `ownStatusLinks` (nur Links des eigenen Artikels; eingebettete Artikel
    ausgeschlossen); `getTweetId` Mehrheit ohne Handle-Filter (aria-hidden und Avatar-Badges
    übersprungen, Gleichstand letzter Link); `getHandle` aus `/handle/status/<id>`;
    `authorHandleOf` Fallback überspringt `form`/`[data-composer]`, bevorzugt Avatar-Links.
    Version 1.0.60 (Metablock, Changelog, Init-Log).
  - **Tests:** `node --check` OK; **197/197** in 12 Dateien (fixes 25→32; +F14a–c, F15a–b,
    F16, F17). Gegenprobe HEAD v1.0.59: F14a, F14c, F15b, F17 rot. Log:
    `Ausgabe/dl-test-v1.0.60/TESTLAUF.txt`.
  - **Praxis:** v1.0.60 per Tampermonkey-Import im Playwright-Profil (eine Instanz, PID
    7092, TM 5.5.1, Dashboard 1.0.60 aktiv); Startlog v1.0.60; Klick auf der Detailseite →
    `@lana231023_2135248231663579536_1.mp4`, **5.508.956 B**, SHA-256
    `3633C9342389F5AB9EB90702AAEE4F13F79B46EE8E0D49094C0A46F720630D0D`, H.264 720×1280
    + AAC, 55,12 s, Decode 0; drei Playwright-Downloads (05:02/05:06/05:10) byteidentisch.
    Native Dialog-/Handle-Pfad nicht erneut geprüft (Playwright fängt Picker ab; Hook von
    TM-Sandbox nicht gesehen); Handle-Code unverändert. Browser bleibt mit Tab auf der
    gemeldeten URL offen. Details: `memory/HANDOVER_v1.0.60.md`. [V]
  - **Artefakte:** 223.917 B, SHA-256
    `696C689EECB546CBD580C652490FF211C02883629732C0F30B576980F30BA1C2`;
    `Ausgabe/xLoader-v1.0.60.user.js` identisch; `Ausgabe/dl-test-v1.0.60/`.
  - **Git:** uncommittet auf `review/v1.0.59` (`M xLoader.user.js`, `M tests/fixes.test.cjs`);
    kein Commit/Push/Tag/Release/GF.

- 2026-12-22: **XL-FIX-059-F1 abgeschlossen – v1.0.59 geprüft auf `review/v1.0.59` (nicht veröffentlicht).**
  - **Fixes:** (1) Zitat-Badge-/Selbst-Zitat-ID & Handle: `authorHandleOf`, `getTweetId` mehrheitlich/letzter Autor-Statuslink (`aria-hidden` ignoriert), `getHandle` analog; (2) `clickVideoPlayerToPlay`/`resolvePosterVideoUrls` für Poster in `div[role=group][aria-label="Video"]` (Play-Button statt Poster-Wrapper, Video über Gruppe/Vorfahren, Pause über `targets[v].video`).
  - **Tests:** **190/190** in 12 Dateien (`fixes` 25; +F11a–d, F12a–b, F13a–c; v1.0.58-Vorstand 181/181), `node --check` OK.
  - **Praxis:** M01 mit v1.0.58 falsch (`@Juliedonuts_…`), mit v1.0.59 richtig (`@Stephen_1Q_2135096010632568994_1.mp4`, 3.605.667 B, H.264+AAC 68,24 s, 100 %); 30 verfügbare Testbeiträge + M01 erfolgreich (48 Dateien, 685.712.956 B, 31 MP4/16 JPG/1 WebP-Vorschau, 0 Decode-Fehler); wolf137xsc4228 = X-Inhaltswarnung ausgeschlossen; yukivey111 Button nach Recheck → 2/2 JPG; einmalig `GM_download: not_succeeded` bei Beitrag 10 (Einzelwiederholung OK, nicht reproduzierbar); DTS-Muxer-Hinweise bei 013/015/029 (Decode 0).
  - **Artefakte:** 221.112 B, SHA-256 `CEEC1069E7CB565A62FBB4FBCF36CBDA3CB3E5EDF24A687CF7648B4931681854`; `Ausgabe/dl-test-v1.0.59` (`validierung.json`, `TESTBERICHT_v1.0.59.md`).
  - **Git:** `review/v1.0.59`; Code-/Test-Commit `a813648` + Doku-Commit; kein Push auf `main` (`85c3ac8`), kein Tag/Release/GF.

- 2026-12-22: **Downloadfehler `Stephen_1Q/status/2135096010632568994` behoben – lokale Fassung v1.0.59 (nicht veröffentlicht).**
  - **Ursache (belegt im Playwright-Browser):** Das x-web-DOM rendert den zitierten Tweet seit 22.12.2026 als Badge-Link `/Juliedonuts/status/1980664613026066813` (mit Avatar) vor dem eigenen Datums-Link `/Stephen_1Q/status/2135096010632568994`. `getTweetId`/`getHandle` nahmen den ersten Status-Link → falsche ID/Handle (`1980664613026066813`/`Juliedonuts`); Prefetch/API 404, Medienauflösung leer → Toast „Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)“, im Playwright-Lauf zuvor Datei `@Juliedonuts_1980664613026066813_1.mp4`.
  - **Fix:** `authorHandleOf(tweet)` (erster reiner Profil-Link `/handle`); `getTweetId` bevorzugt den Status-Link mit dem Autor-Handle und überspringt Zitat-Badge-Links mit Avatar in allen Fallbacks; `getHandle` nutzt denselben Autor, dann den ersten Status-Link ohne Avatar. Kein Downloadpfad geändert. Version 1.0.59 (Metablock, Changelog, Init-Log). **217.295 B**, SHA-256 `8C72905613DDF6E2CF9AEA41A27BB2F07E6178C7D760DE3BB1A76265D4F006D9`; Archiv `Ausgabe/xLoader-v1.0.59.user.js` byteidentisch. [V]
  - **Tests:** `node --check` OK; **185/185** in 12 Dateien (Node.js 26.12.1), `fixes` 20 (+F11a–d); Gegenprobe gegen v1.0.58: genau F11a–d rot. [V]
  - **Praxis (Playwright-MCP-Browser, eine Instanz PID 31216, Originalprofil, TM 5.5.1, v1.0.59 per TM-Import aktualisiert):** Startlog `xLoader v1.0.59 aktiv`; `Download-Button eingefügt für Tweet 2135096010632568994`; Klick → `Lade Medien 1/1 → @Stephen_1Q_2135096010632568994_1.mp4` → `Gespeichert: @Stephen_1Q_2135096010632568994_1.mp4`, Badge `100%`, `busy:null`, keine Toasts. Erweiterung nicht entfernt/deaktiviert, Browser bleibt offen. `E:\Downloads\!rar` durch den Agenten unverändert (dort vorbestehender 0-Byte-Fehlerrest `@Juliedonuts_1980664613026066813_1.mp4` von 06:40, nicht angefasst). Details: `memory/HANDOVER_v1.0.59.md`. [V]
  - **Nicht veröffentlicht:** kein Commit/Push/Tag/Release; GitHub/Greasy Fork bleiben v1.0.58.

- 2026-12-20: **v1.0.58 veröffentlicht (GitHub + Greasy Fork).**
  - **Versionsanhebung 1.0.57 → 1.0.58:** Metablock `@version 1.0.58`, neuer Changelog-Block v1.0.58, Init-Log `xLoader v1.0.58 aktiv …`; zwei uncommittete Nachbesserungen aus dem v1.0.57-Arbeitsbaum unverändert übernommen (keine stillen Fehler: `downloadAbortError()` markiert echte Abbrüche, `isCancellation` nur `signal.aborted`/Markierung, `selectDownloadFile` wirft markierten Fehler; DOM-`.m3u8` in `mergeDomItems` → `{ext:'mp4', hls:true}`). Keine weiteren Funktionseingriffe. **213.941 Bytes**, SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`. [V]
  - **Archiv:** `Ausgabe/xLoader-v1.0.58.user.js`, 213.941 B, gleicher SHA-256; ältere Archive unverändert. [V]
  - **Prüfungen:** `node --check` OK; **181/181** Tests in 12 Dateien grün, 0 Fehler (Node.js 26.12.1, 2026-12-20; hls-fallback 11, progressive-media 19). Gegenprobe auf `9b679bf`: genau die 4 neuen Regressionen rot. [V]
  - **Praxistest mit finaler v1.0.58** (externer Chrome for Testing 155.0.8059.12, Profilkopie, echter nativer Dialog, kein Playwright/Hook; Startlog `xLoader v1.0.58 aktiv — überwache article …`): 6 Beiträge, **16/16 Dateien** in `Ausgabe/dl-test-v1.0.58` (10 MP4, 6 JPEG), **0 Nullbyte**, alle MP4 `complete=true, bad=0`, alle JPEG SOI/EOI + Dimensionen gültig, **alle 16 SHA-256 byteidentisch** mit den v1.0.57-Referenzdateien. #15 `freiformation/2134203393883443357` → Dialog `@freiformation_…_1.jpg`, 8/8 (3 JPEG + 5 MP4, 4×4K); #14 `InsidConflict/2134204279858831737` → Dialog `@InsidConflict_…_1.mp4`, 4/4; Einzelbild oida 159.971 B; Einzelvideo Jonas 18.050.844 B (29,68 s, 1264×1592); 2 GIFs 436.881/318.742 B. **Dialogabbruch per Escape** bei #14: `busy:null`, keine neue Datei (16 vorher/nachher), kein Toast/Fallback. Originalprofil und `E:\Downloads\!rar` unangetastet, Profilkopie gelöscht. Details: `memory/HANDOVER_v1.0.58.md`. [V]
  - **Veröffentlichung GitHub:** Commit `23a31fd4fc1d2866167167bb23c8946752bf2c59` auf `origin/main` gepusht (`848bf65..23a31fd`), Remote-HEAD = lokaler HEAD; Tag `v1.0.58` auf denselben Commit gepusht; GitHub-Release `v1.0.58` erstellt (kein Entwurf/Prerelease, Asset `xLoader-v1.0.58.user.js`, 213.941 B, SHA-256 `AEED7D79…C757A5`). Vor dem Push 0 Workflows geprüft – kein Actions-Lauf. Release: https://github.com/immerzu/xLoader/releases/tag/v1.0.58. Release-Asset, GitHub-Raw `main`, Arbeitsdatei und Archiv byteidentisch (213.941 B, `AEED7D79…C757A5`; Raw `@version 1.0.58`). [V]
  - **Greasy Fork:** Automatischer Sync auf **1.0.58** (kein manueller Upload/Admin-Trigger durch den Agenten). Im Browser unabhängig bestätigt: Skriptseite https://greasyfork.org/de/scripts/589456-xloader zeigt Version 1.0.58; Versionsseite führt v1.0.58 mit Eintrag „v1.0.58: keine stillen Abort-/Timeout-Fehler, DOM-HLS als MP4; 181 Tests“; Quelltextseite zeigt `@version 1.0.58` (4.077 Zeilen, Metablock ohne `@updateURL`/`@downloadURL`). **Nicht abgeschlossen:** vollständiger byteweiser GF-Inhaltsvergleich nach Entfernen der GF-eigenen URL-Zeilen (auf „Stop!“ abgebrochen). Der Nutzer hat das Skript selbst im Playwright-Browser aktualisiert; der Agent hat den Browser nicht geschlossen. [V] [M]
  - **Doku:** `memory/HANDOVER_v1.0.58.md` angelegt; `FACT.md`, `MEMORY.md`, `README.md`, `JOURNAL.jsonl`, `AGENT_STATUS.md` auf v1.0.58 aktualisiert (Versions-/Standangaben bereinigt) und Veröffentlichungsnachweise nachgetragen. Doku-Commit nach dem Veröffentlichungs-Commit `23a31fd`. [V]

- 2026-12-19: **Nachprüfung „alle verfügbaren Video-Beiträge / keine stillen Fehler“ (Arbeitsbaum v1.0.57, unveröffentlicht):** zwei lokale, reproduzierbare Fehler belegt und behoben. (1) `isCancellation` wertete jeden `AbortError` als Nutzerabbruch; der eigene 60-s-Timeout von `hlsFetchBrowser` (und fremde `AbortError`s, z. B. Dateisystem) führte zu stillem `return` ohne GM-Fallback/Toast/Restmedien. Fix: `downloadAbortError()` markiert `xloaderCancelled=true`; `isCancellation` nur `signal.aborted` oder Markierung; `selectDownloadFile` wirft beim echten Dialogabbruch `downloadAbortError()`. (2) Unaufgelöste DOM-`.m3u8`-Quelle erhielt in `mergeDomItems` fälschlich `ext:'jpg'` (Konflikt mit frühem `.mp4`-Picker → 0-Byte-Platzhalter-Risiko); jetzt `{ext:'mp4', hls:true}`. **Vorher:** 4 neue Tests scheitern gegen HEAD `9b679bf` (`6F8F…`); **nachher:** 181/181 in 12 Dateien grün (`hls-fallback` 8→11, `progressive-media` 18→19), `node --check` OK, Node.js v26.12.1. Arbeitsdatei **212.579 B**, SHA-256 `4CE185E304F1CFACDA63B06085DECF6616E5238D4C00C5F167DBC10485837C2A`; Version bleibt 1.0.57, Archiv `Ausgabe/xLoader-v1.0.57.user.js` unverändert (`6F8F…`). Kein Live-Browserlauf (Browserstart/Installation im Profil nicht freigegeben). Details: `memory/HANDOVER_v1.0.57.md` Abschnitt 6. [V] (lokal/automatisiert; Live-X.com-Nachweis offen)
- 2026-12-19: **v1.0.57 (lokale Testfassung, nicht veröffentlicht): falsche/verfrühte
  Dateitypauswahl beseitigt, keine 0-Byte-Platzhalter mehr.**
  - **Ursache:** v1.0.56 öffnete bei Cache-Miss pauschal einen `.mp4`-Picker, sobald
    ein eigener Video-Player im Tweet lag – vor der Medienauflösung. Bei
    `freiformation/2134203393883443357` ist das erste Medium ein JPEG; die
    zurückgelassene `.mp4`-Auswahl blieb als 0-Byte-Datei liegen.
  - **Fix:** `firstDomMediaExtension` (`xLoader.user.js:3411`) bestimmt synchron aus
    der DOM-Reihenfolge die erste Endung (jpg/png/webp/gif für `pbs…/media/`;
    mp4 für Video-/GIF-Poster und `video.twimg.com`; `card_img`/pscp bewusst nicht)
    und öffnet nur damit den frühen Picker innerhalb der Benutzeraktivierung
    (`3484`). Weicht die aufgelöste Reihenfolge ab, wird ein Medium mit passender
    Endung zuerst verwendet (`3550–3572`); sonst bestehender GM_download-Fallback.
    Dialogabbruch bleibt Abbruch ohne Download. **211.980 Bytes**, SHA-256
    `6F8F994FFFEB9F8AC72FCD27B5F161A21E18848B893FE4E867A0E4B286C1241A`.
  - **Tests:** `node --check` OK; **177/177** in 12 Dateien grün, `download-flow`
    42→49 (+7: Endungsmatrix, Bild-zuerst, Video-zuerst, Einzelbild, GIF,
    Dialogabbruch, abweichende Reihenfolge). [V]
  - **Externer Chrome, finale v1.0.57, Profilkopie, echte native Dialoge, kein
    Debug/Hook:** #15 Bild-zuerst → Dialog `@freiformation…_1.jpg`, 8/8 Medien
    (3 JPEG + 5×4K-MP4), kein 0-Byte-Rest; #14 Video-zuerst → Dialog
    `@InsidConflict…_1.mp4`, 4/4; Einzelbild oida 159.971 B (SHA `44CB6B77…`);
    Einzelvideo Jonas 18.050.844 B (SHA `11E9BF70…`); 2 GIFs 436.881/318.742 B.
    **16 Dateien** in `Ausgabe/dl-test-v1.0.57`, 0 Nullbyte, alle 10 MP4 komplett
    + bis `ended`, alle 6 JPEG dekodiert, Hashes identisch mit v1.0.56-Referenzen.
    Echter Dialogabbruch per Escape bei #15 und Jonas: `busy:null`, keine Datei,
    kein Fallback, keine Reste in `E:\Downloads\!rar`. Profilkopie/Cookies/History
    gelöscht, externer Chrome beendet. Details: `memory/HANDOVER_v1.0.57.md`. [V]
  - **Offen:** Profiltest nur mit Kopie (nicht Original/Yandex); Playwright fängt
    Dialoge weiter ab; `card_img`/Broadcast erhalten bewusst keinen frühen Picker;
    bei komplett nicht auflösbarer Videoquelle bleibt der GM_download-Fallback
    (keine nachträgliche Löschung bereits angelegter Dateien). [S]

- 2026-12-19: **Normaler Browser, finale unveränderte v1.0.56 (externer Chrome,
  Profilkopie, echter nativer Speicherdialog, kein Playwright/Debug/Hook):**
  - **30 vorab festgelegte Videobeiträge:** **29 erfolgreich**, #18
    (`Conflict_Radar/2134196542412148920`) extern HTTP 404 (auch
    `/i/web/status/…`), kein Ersatz. Geladen: 38 eindeutige Beitragsvideos +
    10 Bilder; #3 2 Videos, #12–#15 Mehrfachmedien inkl. 5×4K-Videos (#15:
    8/8), lange Videos: MarioNawfal 2.320.899.276 B (4137,37 s, 1920×1080),
    tomregenauer→MANOVA 1.250.755.511 B (4064,25 s), OliverJanich
    445.687.521 B (3823,16 s), Deu_Kurier 107.886.788 B (2770,02 s),
    JamesOKeefeIII 174.911.450 B (71,82 s, 4K). [V]
  - **Validierung:** 52 Dateien in `Ausgabe/dl-test` (41 MP4 inkl. v04-Duplikat
    und 2 GIF-MP4, 11 JPEG). Alle MP4 `complete=true, bad=0`, per lokalem
    HTTP-Range + `<video>` bis `ended` (alle 41); alle JPEG per `<img>`
    dekodiert. Regressionen: oida-Bild 159.971 B, GIFs 436.881/318.742 B
    identisch. `node --check` OK; 170/170 Tests in 12 Dateien grün. [V]
  - **Befund #15:** früher Picker schlug `.mp4` vor, erstes Medium war JPEG;
    0-Byte-Platzhalter `v15_…_1.mp4` blieb liegen und wurde nach der Prüfung
    manuell entfernt; alle 8 echten Medien geladen. Offener UX-Nebeneffekt,
    keine Codeänderung (Version bleibt v1.0.56, Commit `6510530`). Details:
    `memory/HANDOVER_v1.0.56_externer-chrome.md`. Externer Chrome beendet,
    Profilkopie/Cookies/History-Kopie gelöscht, Testdownloads aus
    `E:\Downloads\!rar` nach `dl-test` verschoben. [V]

- 2026-12-19: **v1.0.54–v1.0.56 (lokaler Stand, nicht veröffentlicht):**
  - **JonasToegel/2134209499397304606:** Ursache belegt – v1.0.53 behandelte
    den `AbortError` von `showSaveFilePicker` als Nutzerabbruch, obwohl die
    Umgebung die Auswahl abfing (`Intercepted by
    Page.setInterceptFileChooserDialog()`); der Blob-Fallback griff nie.
    v1.0.54: `AbortError` mit `/intercept|abgefangen/i` → Fallback, echter
    Abbruch bleibt Abbruch. Nachweis finale v1.0.54 (kein Hook):
    `@JonasToegel_…_1.mp4` 18.050.844 B, SHA `11E9BF70…14F3`, 29,73 s,
    1264×1592, bis `ended`. Mit OPFS-Handle ebenfalls 18.050.844 B. [V]
  - **Shinsho_ni/2134231502606999884:** 2 Videos; mit v1.0.54 beide geladen
    (1.991.783 B 19,01 s 1280×720; 1.811.818 B 17,8 s 1280×720; bis `ended`);
    gleiche Interception-Ursache wie JonasToegel, mit v1.0.54 behoben. [V]
  - **Vier lange Videos einzeln, final, ohne Hook:** OliverJanich
    445.687.521 B (63:43, 1268×712, ~157 s, v1.0.54), Deu_Kurier
    107.886.788 B (46:10, 854×480, ~154 s, v1.0.55), MarioNawfal
    2.320.899.276 B (68:57, 1920×1080, ~228 s, v1.0.55), tomregenauer →
    MANOVA 1.250.755.511 B (67:44, 1920×1080, ~220 s, v1.0.56); alle Boxen
    komplett, alle per HTTP-Range bis `ended`. [V]
  - **Speicher:** v1.0.54 (Uint8Array+Blob) Renderer bis 1.003 MB, Heap
    495 MB; v1.0.55 (Blob-Teile) Heap ≤127 MB, aber Browser-Prozess bis
    2.320 MB (WS 6.121 MB), danach Freigabe; v1.0.56 (OPFS-Temp) WS konstant
    4,13–4,21 GB, Browser 277–281 MB, `.crswap` 564,6 MB bei 45 %, Temp nach
    60 s entfernt. Regressionen: Bild 159.971 B, 2 GIFs 436.881/318.742 B
    identisch. 170/170 Tests in 12 Dateien. Details:
    `HANDOVER_v1.0.56.md`. [V]

- 2026-12-19: **v1.0.53 (lokaler Stand, nicht veröffentlicht): HLS-Videos
  ohne Datei-Handle und bei mehreren Videos.** Belegt mit v1.0.52:
  TDrygala/…2133941013274038377 und NewEarthquake/…2134200406486184406
  scheiterten ohne nutzbaren `showSaveFilePicker` an
  `HLS_PICKER_REQUIRED` (Toast „1 von 1 fehlgeschlagen …“); mit OPFS-Handle
  laden beide vollständig (12.959.353 B / 10.959.820 B). fz_yuiwazurai/…
  2134193627106783422 (3 Videos + 9 Bilder) brach beim 2. Video ab (1/12).
  Fix: `saveBlobDownload` + `downloadHlsFile(..., memoryTarget)` (Blob →
  GM_download, Fallback `<a download>`); Handle-Streaming bleibt bevorzugt;
  `NotAllowedError` → Fallback, `AbortError` bleibt Abbruch. 202.420 Bytes,
  SHA-256 `C9631A2A10DA1E8644523A4308015656A188375458B6996A2C5A47C150F1C913`;
  167/167 Tests in 12 Dateien (hls-fallback 5 neu, download-flow 42). Ohne
  Handle: TDrygala 12.959.353 B SHA `1b3c90f8…`, NewEarthquake 10.959.820 B
  SHA `4ed457a2…` – byteidentisch mit Handle-Downloads (GM_download(blob:)
  → Playwright-Artefakt). fz 12/12 Medien (1 Handle + 2 Memory + 9 JPEGs). [V]
- 2026-12-19: **20/20 Video-Beiträge aus /home validiert** (Debug 1.0.53.1
  + OPFS-Handle): 29 Dateien (28 MP4 + 1 JPG), alle `ftyp isom` und
  `<video>`-Metadaten OK; 4K bis 174.911.450 B, Zitate/Reposts/mehrere
  Videos (InsidConflict, freiformation 5×4K). Nicht abgeschlossen/nicht
  gewertet: OliverJanich (1274+1274 Segmente, 52 % in ~5 Min.),
  Deu_Kurier 46:10, MarioNawfal (33 % nach 200 s Testfenster),
  tomregenauer – Browser verlor alle Tabs (about:blank), Dateien 0 B.
  Details + Tabelle: `HANDOVER_v1.0.53.md`. [V]

- 2026-12-19: **v1.0.52 (lokaler Stand, nicht veröffentlicht): toter
  Klon-Button nach X-Re-Render behoben.** Belegt mit v1.0.51: X ersetzt die
  Aktionsleiste durch eine Kopie des Buttons (`data-xloader` bleibt, Listener
  weg); `processTweet` hielt die Kopie für `existingButton`, Klicks blieben
  wirkungslos (SHomburg/…2134177829084356950, fz_yuiwazurai/…2134193627106783422;
  DOM-Trace: id 8 um 107,9 s ohne xLoader-Log). Fix: Capture-Listener
  `handleXLoaderClickCapture` auf `document` (in `init` registriert), direkter
  Button-Listener entfernt. 197.064 Bytes, SHA-256
  `BDF6FB3352E96CA261193244456812B3C5A54A3996876616E76703CF7490CB72`;
  161 Subtests grün in 11 Dateien (button-click 7 neu). Debug-Kopie 1.0.52.2–4:
  Klick → Capture → `onDownloadClick` → `picker start @SHomburg_…_1.mp4
  active=true` bzw. `@fz_yuiwazurai_…_1.mp4 active=true` → `AbortError`
  „Intercepted by Page.setInterceptFileChooserDialog()“. **Regulärer
  Speicherdialog in Playwright nicht erreichbar; Dialog-Download nicht
  bestätigt, manuelle Prüfung in `HANDOVER_v1.0.52.md` Abschnitt 5.**
  Finale 1.0.52 im Profil, Debug gelöscht. [V]
- 2026-12-19: **Widerspruch 22/23 Medien geklärt:** Die 20-Beiträge-Tabelle
  enthält 23 Medien (18×1 + hota_pachi 3 + yeodangjeodang 2 = 23), geladen
  23/23; die Summenzeile „22/22“ in `HANDOVER_v1.0.51.md` war ein
  Rechenfehler und ist korrigiert. [V]
- 2026-12-19: **WebP 940 B** (`Sharkgta777D2nd/…2134185340076486985`):
  RIFF-Größe 932 + 8 = 940 = Dateigröße; VP8 200×200; `?format=jpg&name=orig`
  und `name=large` liefern ebenfalls nur 200×200 (3.012 B JPEG) bzw. 940 B
  WebP → vollständiges Originalmedium, kein Vorschaubild. [V]

- 2026-12-19: Gemeldeter Fall `KarlKautabak/status/2134183558516220145` (in der
  Timeline kein Button): Ursache belegt — in /home hat die Engagement-Leiste
  kein `role="group"`/`aria-label`; Aktionen über
  `data-engagement-action="reply|retweet|like"` markiert, nur Video-Gruppe
  trägt `role="group"`. v1.0.51 (195.108 Bytes, SHA-256 `06BA3156…812CC7`):
  `findActionBar`-Fallback über die Marker (Container über dem Marker, Video-
  Gruppen ausgeschlossen); 3 neue action-bar-Tests (11), gesamt 154 grün.
  In Timeline geladen: 7.866.160 B, 576×1024, 76,18 s abspielbar. [V]
- 2026-12-19: 20-Beiträge-Prüfung (Timeline /home + GIF-Live-Suche): 20/20
  Beiträge, **23/23 Medien** (18×1 + hota_pachi 3 + yeodangjeodang 2; frühere
  Summe „22/22“ war ein Rechenfehler) vollständig geladen und validiert (u. a. Video
  1.250.755.511 B 68 Min., 260.675.704 B 73 Min., 68.916.883 B, 2/3-Bilder
  inkl. GM_download-Artefakte, GIF-MP4, WebP, card_img, Bild im Zitat).
  `colon_radio/…2134184824927879426` war extern HTTP 404 (gelöscht); Ersatz
  `yeodangjeodang/…2134184767528518070` (2 GIFs). Details + Tabelle in
  `HANDOVER_v1.0.51.md`. [V]

- 2026-12-19: v1.0.49 veröffentlicht (Commit `848bf65`, Tag `v1.0.49`,
  GitHub-Release mit Asset 192.291 Bytes / `1F42833A…E924BD8`, GitHub-Raw
  byteidentisch, Greasy Fork 1.0.49 inhaltlich identisch 3708 Zeilen; 0
  Workflows vor dem Push). Doku-Abschluss nachgezogen. [V]
- 2026-12-19: v1.0.50 (Badge-Fix): Prozent-Badge hing am 122-px-Wrapper über
  leerer Fläche (Button 44 px); Klick traf den Wrapper statt den Button → keine
  Abbruch-Abfrage. Badge jetzt im Button (`span`, `pointer-events:auto`,
  Klick → `btn.click()`). 4 neue `progress-badge`-Tests, gesamt 151 grün in 10
  Dateien. Reale Downloads im Profil (OPFS-Picker statt nativem Dialog):
  SHomburg-Video 4.651.994 B (1920×1080, 18,49 s, abspielbar), oida-Bild
  159.971 B (JPEG), welt-Bild im Zitat 74.400 B (JPEG), 2 PNGs (848.954 B OPFS
  + 807.492 B GM_download-Artefakt), GIF 31.431 B (200×200, 2,26 s), KarlKautabak
  Video 68.916.883 B; Badge-Klick per Maus öffnet „Download abbrechen?“,
  „Nein“ setzt fort. [V]
- 2026-12-19: Medien zitierter Tweets wieder herunterladbar (v1.0.49, 192.291
  Bytes, SHA-256 `1F42833A…E924BD8`): Im neuen X-DOM ist ein Zitat ein eigenes
  `<article>` innerhalb des äußeren Tweets (ohne Aktionsleiste);
  `extractDomMedia`/`performanceHlsFromTweet` verwarfen dessen Medien. Neu
  `elementBelongsToTweet` (auch eingebettete Artikel innerhalb des Tweets
  zählen); `getHandle` akzeptiert absolute Status-Links und `data-href`.
  dom-media-Test B umgekehrt + B2, dom-media 12 → gesamt 147 grün. Im Browser
  belegt: unblogd-Bild 74.400 Bytes (JPEG, 100 %), maikpi70-Bild aufgelöst,
  KarlKautabak-Video 68.916.883 Bytes (100 %), snicklink 30.179.887 Bytes
  (100 %); oida_grantler-Button vorhanden (39×36, Bild aufgelöst). Finale
  1.0.49 im Profil, Debug-Hook entfernt. Nicht veröffentlicht. [V]
- 2026-12-19: v1.0.48 auf Auftrag veröffentlicht: Commit `bbb1b9c` auf `main`,
  Tag `v1.0.48`, GitHub-Release (Asset 190.312 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.48 inhaltlich identisch
  (3676 Zeilen); vor dem Push 0 Workflows. [V]
- 2026-12-19: „lädt Video immer noch nicht“ (v1.0.47) analysiert: End-to-End
  mit Debug-Hook im Browser nachgestellt. `downloadHlsFile` scheiterte nach
  6/114 Fragmenten an `mp4ValidateFragment` (verlangte genau 1 moof);
  X-Web-Segmente enthalten bei Keyframe-Wechseln zwei moof/mdat-Paare (z. B.
  `PAs7nRHjIIfx6_ye.m4s`: styp+moof+mdat+moof+mdat). v1.0.48 validiert alle
  Paare (decodeTime = Minimum). 5 neue `hls-fragment`-Tests, gesamt 146 grün.
  End-to-End im Browser: `hlsResolve` 57+57 Segmente; `downloadHlsFile` done,
  115 Writes, 22.356.150 Bytes, 100 %. Finale 1.0.48 (190.312 Bytes, SHA-256
  `24B7EC36B0985B52A0F072B955AE172A6FD1CC77EB67B1EF22159950F3CDE10A`) im Profil
  installiert (Debug-Hook entfernt); nicht veröffentlicht. [V]
- 2026-12-19: „Keine Quelle“ auf `maikpi70/status/2133781492044370192` (Video)
  analysiert: `cdn.syndication.twimg.com/tweet-result` liefert jetzt generell
  HTTP 403 (auch andere Tweets, auch ohne Token); alte API 404. Das neue X-Web
  liefert Videos nur noch als HLS (Master-Playlist `.../pl/<id>.m3u8`,
  Varianten `/pl/avc1/…`, Audio `/pl/mp4a/…`, Segmente `.m4s`). v1.0.46 rief
  `<video>.click()` auf (wirkungslos) und suchte nur progressive MP4s. [V]
- 2026-12-19: v1.0.47 gebaut (189.411 Bytes, SHA-256
  `D71E323BA36946C1298CCA47F7612CE88BBDF3322510EDB17D978ED1914D1996`):
  Play-Button der Video-Gruppe klicken, HLS-Quellen im Performance-Buffer
  finden (Master vor Variante, Audiospur ignoriert), `performanceHlsFromTweet`
  bevorzugt Master, Token-Retry nur 401/403, kein Prefetch-Retry bei 404.
  5 neue Tests (`hls-sources`), gesamt 141 grün. Im Profil installiert; im
  Browser belegt: Play-Button (48 px) startet Wiedergabe, Master-Playlist im
  Buffer, Master per HTTP 200 gelesen. Nicht veröffentlicht. [V]
- 2026-12-18: v1.0.46 auf Auftrag veröffentlicht: Commit `0c85a05` auf `main`,
  Tag `v1.0.46`, GitHub-Release (Asset 185.579 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.46 inhaltlich identisch
  (3591 Zeilen); vor dem Push 0 Workflows geprüft. [V]
- 2026-12-18: Fehler „Klick auf Video-Vorschaubild öffnet Download“ (Yandex, frisch
  geladener Tweet) als Ursache belegt: Fehlt beim ersten Render kurz das
  `aria-label` der Engagement-Leiste, wählte `findActionBar` (v1.0.45) im
  Fallback die erste Gruppe mit ≥ 2 Buttons — die Video-Gruppe
  (`role="group"`, `aria-label="Video"`, `data-press-control`). Der Button
  landete im Video-Overlay; Klick aufs Bild traf den Download-Button. Im Browser
  nachgestellt (`oldLogicPicksVideoGroup: true`). [V]
- 2026-12-18: v1.0.46 gebaut (185.579 Bytes, SHA-256 `7D17D70A…52BFFB`):
  `findActionBar` überspringt Gruppen mit `video`/`data-press-control`, Fallback
  ist die LETZTE Gruppe mit ≥ 2 Buttons; Video-Resolver pausiert auch direkt
  gestartete `video`-Elemente. 3 neue Tests (action-bar 8), gesamt 136 grün.
  Im Playwright-Profil installiert und geprüft: Button in der Engagement-Leiste
  (x=802/y=562), Klick aufs Vorschaubild spielt ab (`blob:`, `paused: false`).
  Nicht veröffentlicht. [V]

- 2026-12-12: Nutzer bestätigt v1.0.45 im eigenen Chrome („da funktioniert
  alles“). Im Testbrowser bleibt der Klick am nativen Speichern-Dialog stehen
  (Konsole endet nach „Cache-Treffer“, kein Download-Eintrag, keine Datei);
  Playwright kann den OS-Dialog nicht bedienen. [V] [M]

- 2026-12-12: v1.0.45 veröffentlicht: Commit `9d7ef7f` auf `main`, Tag
  `v1.0.45`, GitHub-Release (Asset 184.347 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.45 inhaltlich identisch.
  Vor dem Push geprüft: 0 Workflows im Repo → kein CI-Lauf. [V]
- 2026-12-12: Ursache des Ausfalls belegt — X hat sein Frontend auf „x-web“
  umgestellt: `article[data-testid="tweet"]` existiert nicht mehr (0 von 11),
  Tweets jetzt `article` / `div[role="article"][data-href]`, `data-testid`
  praktisch entfallen, `<time>` weg. Zusätzlich abgeschaltet:
  `/i/api/2/timeline/conversation/<id>.json` → HTTP 404 code 34 und
  `abs.twimg.com/responsive-web/client-web/main.js` → 404 (Live-Bearer).
  Syndication (`cdn.syndication.twimg.com/tweet-result?id=…&token=…`) liefert
  weiterhin mediaDetails. [V]
- 2026-12-12: Lokale Testfassung v1.0.44 (183.569 Bytes, SHA-256
  `B09271C3B138E96D184DA2D1767E5DEF8D4FD579313274ABB4547D90006F8CC5`)
  gebaut: `tweetSelector` auf `article`, Aktionsleiste über Engagement-Label
  (`findActionBar`, erstes `role="group"` ist die Video-Gruppe), Handle/ID aus
  Status-Links, Syndication als primärer Medienpfad, `video[poster]`-Poster,
  Quote-Artikel übersprungen. `node --check` OK; 128/128 Subtests grün
  (11/16/41/23/18/19), zwei Test-Mocks an das neue DOM angepasst. [V]
- 2026-12-12: v1.0.45 (184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`):
  `findActionBar` fällt auf Leisten ohne `aria-label` zurück (altes X-DOM),
  Video-Resolver nutzt kein `div[role="group"]` mehr als Player. 5 neue
  Subtests (`tests/action-bar.test.cjs`). Im Profil installiert und auf
  `euroboma/status/2131806349180952596` (2 Buttons stabil) sowie
  `AISafetyMemes/status/2112387283538313469` (3 Buttons) geprüft. [V]
- 2026-12-12: v1.0.44 per Tampermonkey-Dateiimport im Playwright-Profil
  installiert (vorher 1.0.42, aktiv). Auf
  `https://x.com/AISafetyMemes/status/2112387283538313469`: Startprotokoll
  v1.0.44, „Initialer Scan: 8 Tweet(s)“, 3 sichtbare
  `button[data-xloader]`, Prefetch über Syndication erfolgreich
  („1 Medium“). Screenshot: `Ausgabe/xloader-1.0.44-button.png`. [V]

- 2026-12-01: GitHub-„About“-Beschreibung neu gesetzt: Englisch, Deutsch und
  Russisch mit Bildern/Videos/GIFs/HLS, frühzeitigem Speichern-Dialog, Fortschritt
  und Abbruch; das bisherige Feld ersetzt. Remote geprüft. [V]
- 2026-12-01: GitHub-Repo `immerzu/xLoader` geprüft: `README.md` vollständig und
  identisch mit `origin/main`; Homepage-URL leer, keine Topics; Wiki vorhanden,
  aber ohne projektgepflegte Inhalte. [V]

- 2026-11-25: Ordnereingang erneut geprüft (Struktur, Git, Doku, Tests). Quelle
  unverändert (`FEFDD396…D26F`), 128/128 Subtests grün, `main` = `origin/main` =
  `8c40129`. Die drei Dateien aus der Status-Einführung sind weiterhin
  uncommittet (siehe Offene Aufgaben). [V]

- v1.0.43 veröffentlicht und geprüft: Commit `4ffe39d`, Tag `v1.0.43`,
  GitHub-Release, Greasy Fork 1.0.43. [V] [M]
- Doku-Abgleich 2026-11-19: README/FACT/MEMORY/CLEANUP auf v1.0.43; Commit
  `48cdbd8`, gepusht. [V]
- Projektpflege 2026-11-22: Online-Abgleich (GitHub-Raw = Quelle, Release
  v1.0.43, GF 1.0.43 inhaltlich identisch); README-Testlauf 2026-11-22 /
  Node.js 22.23.5; neue Übergabe `memory/UEBERGABE_2026-11-22.md`; Commit
  `1636b43`, gepusht. [V]
- Bereinigung 2026-11-22 nach Freigabe: drei `_tmp_*`-Profilordner
  (15.346 Dateien, 2.700.914.373 Bytes), `Ausgabe/!old/` (126 Dateien,
  90.378.397 Bytes) und Stash `13d788b0…` entfernt; SHA-256-Inventar unter
  `Ausgabe/!old-file-inventory-2026-11-22.txt`; Commit `8c40129`, gepusht. [V] [M]

## Offene Aufgaben

- **v1.0.67 ist veröffentlicht** (GitHub `main` `bae3819a2738b581a3d5cb72f5855195ac79ab77`, Tag/Release `v1.0.67`, Greasy Fork 1.0.67). Offen bleibt die vollständige native Dialogmatrix (Chrome + Yandex, 30 neue Beiträge, 10 Wiederholungen), der native Speicherdialog-Gegencheck sowie ein Browser-Gegencheck der Stille-Erkennung an echten stummen und tonspurigen Video-Varianten [S]. Details `memory/HANDOVER_v1.0.67.md`.
- **v1.0.66 und ältere Zwischenstände (durch v1.0.67 abgelöst):** im Gitverlauf enthalten; Details in den jeweiligen Handover-Dateien.
- **Vorherige veröffentlichte Version v1.0.58** (GitHub-Commit `23a31fd`, Tag/Release `v1.0.58`, Greasy Fork 1.0.58) ist historisch; v1.0.67 löst sie ab.
- **Nur automatisiert belegt (nicht live provoziert):** Der eigene 60-s-Timeout von `hlsFetchBrowser` und fremde `AbortError`s sind durch VM-Regressionstests abgesichert; im Praxislauf wurde kein künstlicher Timeout erzeugt. Der echte Dialogabbruch (Escape) mit v1.0.58 ist praktisch bestätigt (`busy:null`, keine Datei, kein Fallback). Der DOM-`.m3u8`-Fix ist per Regressionstest belegt; ob X derzeit irgendwo `<video src="…m3u8">` rendert, wurde nicht live beobachtet. [S]
- **Bekannte Grenzen (unverändert):** Picker-Platzhalter werden nicht nachträglich gelöscht (Schutz bestehender Dateien); unaufgelöste Video-Poster werden in `mergeDomItems` übersprungen (kein Fehler-Toast bei teilweise unaufgelösten Mehrfachmedien); komplett nicht auflösbare Videoquelle → `GM_download`-Fallback; `card_img`/`pscp`/Broadcast/TS bewusst ohne frühen DOM-Picker (TS meldet ggf. sichtbar `HLS_CONTAINER_MISMATCH` beim 1. Klick und lädt beim 2. als `.ts`). `downloadHlsFallback` nutzt OPFS-Temp und entfernt sie 60 s nach dem Download (bei Absturz evtl. `xl-tmp-*`); ohne OPFS greift der Blob-Puffer im RAM (v1.0.55; bis 6,1 GB WS bei 2,32 GB). Sehr lange Einzelvideos (445 MB, 108 MB, 1,25 GB, 2,32 GB) wurden in der v1.0.58-Sitzung nicht erneut geladen; die vollständigen Nachweise aus v1.0.54–v1.0.56 bleiben Referenz.
- **Ursache Tab-Verlust der Vorserie** (alle Tabs `about:blank`, 0-B-Dateien) nicht abschließend belegt; kein Crash-Log. Speicherdruck ist plausibel; mit v1.0.56 einzeln kein Absturz, RAM konstant. Die 0-B-Dateien der Vorserie wurden nicht gewertet/entfernt.
- **Playwright-Umgebung:** Der native „Speichern unter“-Dialog ist in Playwright durch `Page.setInterceptFileChooserDialog` blockiert; v1.0.54 erkennt die Interception (`/intercept|abgefangen/i`) und nutzt den Fallback. In Playwright werden GM_download-/Blob-Downloads als UUID-Artefakte in `playwright-artifacts-*` gespeichert (Zielnamen nur im Log). Die praktische v1.0.58-Prüfung lief deshalb im externen Chrome mit Profilkopie; Original-/Yandex-Profil des Nutzers wurden nicht angefasst. [V]
- **Nutzerprüfung:** Laut Auftrag ist die Funktion augenscheinlich bestätigt. [M] Die eigene Prüfung vom 2026-12-20 (16/16 Dateien, 0 Nullbyte, SHA-256-identisch mit v1.0.57-Referenzen) ist davon unabhängig. [V]
- **Fremd/unangetastet:** `xcodex-costs.user.js` (34.638 Bytes, 2026-11-28; nicht committet/angefasst) im Projektstamm; `ru-board_xloader_post.md` (historischer Entwurf v1.0.24, nicht posten). In `E:\Downloads\!rar` lagen zwei neue Nutzerdownloads vom 20.12.2026 08:33/08:34; nicht angefasst.
- Optional, nicht beauftragt: GitHub-Homepage (Greasy Fork) und Repository-Topics setzen; Wiki ohne projektgepflegte Inhalte.

## Entscheidungen

- **Bei Bedienproblemen anhalten und den Nutzer fragen („Merken!“, Nutzeranweisung 2026-12-23):** Klappt die Bedienung nicht (native Dialoge, Browser, Test-Harness, simulierte Klicks), keine langen Alleingänge; anhalten, Lage kurz schildern, um Hilfe bitten. Physische Klicks des Nutzers sind ein zulässiger, bevorzugter Weg, wenn automatisierte Eingaben keine gültige Benutzergeste erzeugen. [V] Anlass: v1.0.64-Praxistest 2026-12-23 – CDP-Klick löste `Lade Medien` aus, `showSaveFilePicker` warf im Tampermonkey-Kontext aber `AbortError` ohne Dialog (Main World öffnete den Dialog); physischer Klick des Nutzers öffnete den Dialog, Datei `mensch_c01_@M3G3MIKEQ__17_2135230258609590488_1.mp4` (1.009.326 B, H.264+AAC, Decode 0).
- Veröffentlichter Stand ist **v1.0.67** (2026-12-23, GitHub `main`/Tag/Release, Greasy Fork 1.0.67); vorherige Veröffentlichung war v1.0.58. v1.0.50–v1.0.57 und v1.0.59–v1.0.66 waren Zwischenstände. Doku-Pflege erhöht keine Version.
- `memory/MEMORY.md` ist der Projekt-Index; keine zusätzliche `memory/README.md` angelegt.
- Löschungen nur nach ausdrücklicher Freigabe; erteilte Freigabe am 2026-11-22 vollständig umgesetzt.
- v1.0.58 übernimmt die zwei Nachprüfungs-Fixes unverändert unter neuer Patchversion; das alte Archiv `xLoader-v1.0.57.user.js` bleibt als historischer Stand erhalten.

## Nächster konkreter Schritt

v1.0.67 ist auf GitHub (`main`, Tag/Release `v1.0.67`) und Greasy Fork veröffentlicht. Keine weitere Pflichtarbeit ohne neuen Auftrag. Bei künftigen X-Änderungen zuerst Startprotokoll/Button und echte Medien-Downloads mit der aktuellen veröffentlichten Fassung prüfen; die offene native Dialogmatrix nicht als erledigt werten.

## Belege — XL-RELEASE-067 (v1.0.67, 2026-12-23)

- **GitHub `main`:** `bae3819a2738b581a3d5cb72f5855195ac79ab77` = `origin/main`
  (Fast-Forward von `85c3ac8`, 13 Commits); Tag `v1.0.67` = derselbe Commit;
  `gh release view v1.0.67`: `isDraft=false`, `isPrerelease=false`,
  https://github.com/immerzu/xLoader/releases/tag/v1.0.67 . [V]
- **Dateien:** Release-Asset `xLoader-v1.0.67.user.js` heruntergeladen 200.582 B,
  SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
  `raw/main` heruntergeladen 200.582 B, gleicher SHA-256; lokale Arbeitsdatei nach
  LF-Restaurierung und `Ausgabe/xLoader-v1.0.67.user.js` gleich. [V]
- **Greasy Fork:** Skriptseite zeigt Version 1.0.67 (196 KB), Versionsseite enthält
  `v1.0.67: HLS-Master chronologisch auswaehlen`; GF-Rohdatei 200.558 B
  (`3842F1F3…3C74`), nur `@downloadURL`/`@updateURL` durch GF-URLs ersetzt; ohne diese
  Zeilen GF = Quelltext (200.406 B, SHA-256 `E60AAE07…2D12`). [V]
- **Actions:** 0 Workflows im Repo, `gh run list` leer; kein CI-/Actions-Lauf. [V]
- **Teststand:** 225/225 bestätigt (Agent A) und lokal; Code gegenüber `bae3819` unverändert. [V]
- **Offene Grenzen:** native Speicherdialogmatrix, nativer Dialog-Gegencheck und
  Stille-Gegencheck [S]. Haupt-Doku-Commit nach Release ändert nur Doku.

## Belege — v1.0.67 (2026-12-23)

- **Build:** `node build.mjs --check` OK (16 Module, 200.582 B, 3.964 Zeilen);
  `node --check xLoader.user.js` OK; SHA-256
  `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
  `xLoader.user.js` = `Ausgabe/xLoader-v1.0.67.user.js`. [V]
- **Tests:** 13 Testdateien einzeln, **225/225 bestanden, 0 Fehler** (Node.js v26.12.1,
  2026-12-23): action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49,
  fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 15, progress-badge 4,
  progressive-media 19, watchdog 19. Neue Chronologie-Regressionen in
  `tests/hls-sources.test.cjs`; drei waren gegen v1.0.66 rot. [V]
- **Playwright-Profil:** Tampermonkey-Dashboard `xLoader 1.0.67`, 200 KB; Startlog
  `xLoader v1.0.67 aktiv — überwache article …`. [V]
- **Praxis erneuerter Master (`DrLuetke`, Playwright-Fallbackpfad):** Im Live-Puffer lagen
  alter 404-Master (`startTime` 9430,2 ms) und danach neue gültige Master-URL
  (`startTime` 21632,7 ms). Download -> `Gespeichert`, Datei 2.127.397 B, SHA-256
  `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`, H.264 576×1024
  + AAC, 30,933 s, ffmpeg-Dekodierung Exit 0. [V]
- **Praxis Puffer-Verlust (`sch79258`):** Video lief (~2,94 s), danach
  `performance.clearResourceTimings()` (0 Video-Einträge), Download -> `Gespeichert`,
  Datei 105.675.012 B, SHA-256
  `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`, H.264 1920×1080
  + AAC, 479,419 s, ffmpeg-Dekodierung Exit 0. [V]
- **Grenze:** Beide Praxisdownloads liefen über den Playwright-Downloadfallback
  (File-Chooser abgefangen, OPFS/GM_download → Playwright-Artefakt); kein nativer
  Speicherdialog. Native Dialogmatrix bleibt [S]. [V]

## Belege — v1.0.66 (2026-12-23)

- **Build:** `node build.mjs --check` OK (16 Module, 196.794 B, 3.893 Zeilen);
  `node --check xLoader.user.js` OK; SHA-256
  `343BE5B676F83886D4D149B8E7DE0A0F13CFE400AF4B772E2A2638CAD32B4F88`;
  `xLoader.user.js` = `Ausgabe/xLoader-v1.0.66.user.js`. [V]
- **Tests:** 13 Testdateien einzeln, **221/221 bestanden, 0 Fehler** (Node.js v26.12.1,
  2026-12-23): action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49,
  fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 11, progress-badge 4,
  progressive-media 19, watchdog 19. Neue Regressionen in `tests/hls-sources.test.cjs`;
  der erste neue Test war gegen v1.0.65 rot (`old.m3u8` statt `new.m3u8`). [V]
- **Playwright-Profil:** Tampermonkey-Dashboard `xLoader 1.0.66`, 196 KB; Startlog
  `xLoader v1.0.66 aktiv — überwache article …`. [V]
- **Praxis erneuerter Master (`DrLuetke`, Playwright-Fallbackpfad):** Im Puffer lagen
  zwei alte ungültige Master-Einträge (`OLD_EXPIRED.m3u8`, HTTP 404) vor der vom
  X-Player geladenen gültigen neuen Master-URL; Download nach manuellem Playerstart:
  `Gespeichert`, Datei 2.127.397 B, SHA-256
  `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`, H.264 576×1024
  + AAC, 30,933 s, ffmpeg-Dekodierung Exit 0. [V]
- **Praxis Puffer-Verlust (`sch79258`):** Video lief (~2,9 s), danach
  `performance.clearResourceTimings()` (0 Video-Einträge), Download -> `Gespeichert`,
  Datei 105.675.012 B, SHA-256
  `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`, H.264 1920×1080
  + AAC, 479,419 s, ffmpeg-Dekodierung Exit 0. [V]
- **Grenze:** Beide Praxisdownloads liefen über den Playwright-Downloadfallback
  (File-Chooser abgefangen, OPFS/GM_download → Playwright-Artefakt); kein nativer
  Speicherdialog. Native Dialogmatrix bleibt [S]. [V]

## Belege — v1.0.65 (2026-12-23)

- **Build:** `node build.mjs --check` OK (16 Module, 196.634 B, 3.890 Zeilen);
  `node --check xLoader.user.js` OK; SHA-256
  `AAFCD1D19DCD30AAF9C28A291FC9CA8F67535CB89C4A9D31EADC895C2A03101D`;
  `xLoader.user.js` = `Ausgabe/xLoader-v1.0.65.user.js`. [V]
- **Tests:** 13 Testdateien einzeln, **218/218 bestanden, 0 Fehler** (Node.js v26.12.1,
  2026-12-23): action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49,
  fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 8, progress-badge 4,
  progressive-media 19, watchdog 19. Neue Regressionen: Puffer-Verlust hält beobachtete
  HLS-Quellen; zuletzt beobachteter Master bleibt erhalten (je `tests/hls-sources.test.cjs`). [V]
- **Playwright-Profil:** Tampermonkey-Dashboard zeigt `xLoader 1.0.65`, 196 KB, zuletzt
  aktualisiert; Startlog `xLoader v1.0.65 aktiv — überwache article …`. [V]
- **Praxisfälle (Playwright-Downloadpfad, kein nativer Dialog):** Nach laufendem Video
  (`paused:false`, ca. 2,9 s) und `performance.clearResourceTimings()` (0 Video-Einträge)
  jeweils Download per Klick ausgelöst, Meldung `Gespeichert` und Datei im Playwright-
  Artefaktordner validiert:
  `@DrLuetke_2135619419560693859_1.mp4` 2.127.397 B, SHA-256
  `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`, H.264 576×1024
  + AAC, 30,933 s; `@sch79258_2135442852725375055_1.mp4` 105.675.012 B, SHA-256
  `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`, H.264 1920×1080
  + AAC, 479,419 s; beide ffmpeg-Dekodierung Exit 0; vorher/nachher byteidentisch. [V]
- **Grenze:** Native Speicherdialoge werden von Playwright abgefangen; beide Downloads
  liefen über den Browser-Download-Fallback (OPFS-Temp + GM_download/Playwright-Artefakt).
  Native Dialogmatrix bleibt [S]. [V]

## Belege — v1.0.64 (2026-12-23)

- **Build:** `node build.mjs --check` OK (16 Module, 192.984 B, 3.824 Zeilen);
  `node --check xLoader.user.js` OK. SHA-256
  `77B1EE77A750F3CF23B22C70C59AAEB419364EE99C15C2A2847E5141C3B2E2AF`;
  `xLoader.user.js` = `Ausgabe/xLoader-v1.0.64.user.js`. [V]
- **Tests:** 13 Testdateien einzeln, 216/216 bestanden, 0 Fehler (Node.js v26.12.1,
  2026-12-23): action-bar 11, build 2, button-click 7, dom-media 12,
  download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
  hls-sources 6, progress-badge 4, progressive-media 19, watchdog 19. [V]
- **Neue Regressionen:** F24 (kein Download/Fehler bei `missingAudio`), F25a–d
  (Stille-Erkennung: still / Audiodaten / AudioTrack / Zähler fehlen), F26a–b
  (Resolver: still bestätigt vs. `missingAudio=true`). [V]
- **Praxisbeleg:** vorhandene Datei `Ausgabe/dl-test-v1.0.64/native-chrome/`
  (1.009.326 B, H.264+AAC, Decode 0) und `cdp-mike.log`; kein neuer Browserlauf
  in dieser Sitzung. [M]/[S] wie in `memory/HANDOVER_v1.0.64.md` beschrieben.

## Belege — v1.0.58 (2026-12-20)

- **Quelle/Archiv:** `xLoader.user.js` = `Ausgabe/xLoader-v1.0.58.user.js`, `@version 1.0.58`, 213.941 Bytes, SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`. [V]
- **Syntax/Tests:** `node --check xLoader.user.js` OK; 181/181 Subtests in 12 Dateien grün, 0 Fehler (Node.js v26.12.1, 2026-12-20): action-bar 11, button-click 7, dom-media 12, download-flow 49, fixes 16, hardening 23, hls-fallback 11, hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 19, watchdog 19. Gegenprobe auf HEAD `9b679bf`: genau die 4 neuen Tests rot. [V]
- **Praxistest (finale v1.0.58):** externer Chrome for Testing 155.0.8059.12, Profilkopie, echter nativer Dialog, kein Playwright/Hook; Startlog `xLoader v1.0.58 aktiv — überwache article …`. 6 Beiträge → 16 Dateien in `Ausgabe/dl-test-v1.0.58` (10 MP4, 6 JPEG), 0 Nullbyte, alle MP4 `complete=true, bad=0`, alle JPEG SOI/EOI + Dimensionen gültig, 16/16 SHA-256 byteidentisch mit `Ausgabe/dl-test-v1.0.57`. Dialogabbruch per Escape bei #14: `busy:null`, keine neue Datei, kein Toast/Fallback. Externer Chrome beendet, Profilkopie gelöscht, `E:\Downloads\!rar` unverändert. Details/Tabelle: `memory/HANDOVER_v1.0.58.md`. [V]
- **Veröffentlichung:** Commit `23a31fd4fc1d2866167167bb23c8946752bf2c59` = `origin/main` = Remote-HEAD; Tag `v1.0.58` gepusht; GitHub-Release https://github.com/immerzu/xLoader/releases/tag/v1.0.58 (Asset, GitHub-Raw, Arbeitsdatei und Archiv byteidentisch: 213.941 B, SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`; Raw `@version 1.0.58`). Greasy Fork 1.0.58 automatisch synchronisiert; Skriptseite https://greasyfork.org/de/scripts/589456-xloader, Versions- und Quelltextseite im Browser unabhängig bestätigt. **Nicht abgeschlossen:** vollständiger byteweiser GF-Inhaltsvergleich nach Entfernen der GF-eigenen URL-Zeilen (auf „Stop!“ abgebrochen). [V]

### Historische Belege (frühere Stände)

- Ursache 2026-12-12: DOM-Analyse im Playwright-Profil (0/11
  `data-testid="tweet"`, neue `article`/`role="article"`-Struktur,
  `div[role="group"][aria-label="Video"]` vor der Engagement-Leiste);
  `conversation.json` 404 code 34, `main.js` 404. [V]
- Testfassung: `Ausgabe/xLoader-v1.0.45.user.js`, 184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`
  (v1.0.44: 183.569 Bytes, `B09271C3…6F8CC5`). [V]
- Browser-Nachweis: Konsole `[xLoader] xLoader v1.0.44 aktiv`, „Initialer
  Scan: 8 Tweet(s)“, 3 Download-Buttons, „Prefetch abgeschlossen … (1
  Medium)“; Screenshot `Ausgabe/xloader-1.0.44-button.png`. [V]
- Tests 2026-12-12: `node --check` OK; 128/128 Subtests (dom-media 11,
  fixes 16, download-flow 41, hardening 23, progressive-media 18,
  watchdog 19), Node.js 22.24.0. [V]

- Quelle: `xLoader.user.js`, `@version 1.0.45`, 184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`
  (veröffentlichter Stand; vorher v1.0.43, 178.364 Bytes,
  `FEFDD396DC93C4243818DFF68CC217C15285C90B986EDC317FA6A95C7871D26F`).
- Tests 2026-11-25: `node --check` OK; 128/128 Subtests
  (dom-media 11, fixes 16, download-flow 41, hardening 23,
  progressive-media 18, watchdog 19), Node.js 22.23.5. [V]
- Git: `main` = `origin/main` = `8c40129`; Arbeitsbaum sauber, kein Stash. [V]
- Online: GitHub-Raw byteidentisch zur Quelle; GitHub-Release `v1.0.43` kein
  Entwurf; Greasy Fork 1.0.43 (178.340 Bytes) nach Entfernen der GF-eigenen
  `@updateURL`/`@downloadURL`-Zeilen identisch. [V]
- Details: `memory/HANDOVER_v1.0.43.md`, `memory/UEBERGABE_2026-11-22.md`,
  `memory/CLEANUP_2026-10-21.md`, `memory/JOURNAL.jsonl`.
