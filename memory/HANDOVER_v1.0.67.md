# HANDOVER v1.0.67 — HLS-Master streng chronologisch auswählen

Stand: 2026-12-23. Review-Branch `review/v1.0.59`, nicht veröffentlicht.
Auftrag: **XL-FIX-067**, Ausgangscommit `facd5f0e9b48b6cbf63ca90d23ea86ae7f8180fd`
(v1.0.66), Zielversion 1.0.67.

## Reproduzierter Befund

- Harness `loadWithObserver` in `tests/hls-sources.test.cjs` um Resource-Timing-
  Zeitstempel (`startTime`, `responseEnd`), `liveOnly` und verspätete Beobachtungen
  (`observeEntries`) erweitert.
- Drei neue Regressionen waren gegen den v1.0.66-Build rot:
  1. **Neuere Live-URL gegen älteren Observer-Cache:** `deliver([oldMaster])` füllt Cache
     und Puffer; `liveOnly([newMaster])` ergänzt nur den Puffer. v1.0.66 lieferte
     `old.m3u8` statt `new.m3u8`.
  2. **Verspätete ältere Beobachtung gegen neuere Live-URL:** Puffer enthält alten
     Eintrag (`startTime` 10) und neuen (`startTime` 20); Observer liefert den alten
     Eintrag erst danach. v1.0.66 lieferte den alten Master.
  3. **Verspätete ältere Beobachtung gegen neueren Cache:** neuer Master war bereits
     beobachtet; erneute verspätete Zustellung des alten Eintrags überschrieb in v1.0.66
     den Cache und damit die Auswahl.
- Der zusätzliche `responseEnd`-Tiebreaker-Test war bereits grün.
- Ursache in `src/13-media-resolver.js`: v1.0.66 überschrieb beim Merge den Live-Master
  pauschal mit `seen.master` und aktualisierte den Beobachtungs-Cache ohne zeitlichen
  Vergleich. Beide Datenquellen werden asynchron befüllt; ihre bloße Eintreffreihenfolge
  ist kein verlässlicher Zeitindikator.

## Korrektur

- `src/13-media-resolver.js`:
  - `hlsMasterCandidate(entryOrUrl)` führt neben `url` die Resource-Timing-Werte
    `startTime` und `responseEnd` sowie eine stabile Entdeckungsreihenfolge `seq` mit.
  - `hlsMasterOrderFor(entry, url)` vergibt die Sequenz einmalig je Eintragsschlüssel
    (`url|startTime|responseEnd`), begrenzt auf 1000 Schlüssel; sie dient nur als
    Tiebreaker bzw. Fallback, wenn Zeitstempel fehlen (Test-/Sonderumgebung).
  - `isNewerHlsMasterCandidate(candidate, current)` vergleicht zuerst `startTime`, danach
    `responseEnd`, dann `seq`.
  - Live-Scan, `rememberObservedHlsUrl` (Cache-Update) und Merge in
    `collectVideoSourcesMap()` verwenden denselben Vergleich. Ältere verspätete
    Beobachtungen werden ignoriert; die tatsächlich neuere Ressource gewinnt unabhängig
    von der Datenquelle.
  - Der `PerformanceObserver` übergibt jetzt das vollständige Entry-Objekt (statt nur des
    URL-Strings) an `rememberObservedHlsUrl`.
- Puffer-Verlust-Cache (max. 240 Media-IDs) bleibt erhalten; Picker, Audioverarbeitung,
  Downloadpfade, Medienzuordnung und UI wurden nicht geändert.

## Version, Build, Tests

- `@version 1.0.67`, neuer v1.0.67-Changelogkopf, Init-Log `xLoader v1.0.67 aktiv …`,
  Build-Test auf v1.0.67.
- `node build.mjs --check`: **OK** – 16 Module, **200.582 Bytes, 3.964 Zeilen**.
- `node --check xLoader.user.js`: **OK**.
- SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
  `Ausgabe/xLoader-v1.0.67.user.js` byteidentisch.
- **225/225 Tests** in 13 Dateien, 0 Fehler (Node.js v26.12.1): action-bar 11, build 2,
  button-click 7, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13,
  hls-fragment 5, hls-sources 15, progress-badge 4, progressive-media 19, watchdog 19.
- Neue Regressionen in `tests/hls-sources.test.cjs` (hls-sources 11→15):
  1. `Chronologie: neuere Live-URL gewinnt gegen aelteren Observer-Cache`,
  2. `Chronologie: verzoegerte aeltere Beobachtung verdraengt neuere Live-URL nicht`
     (inkl. späterer Bestätigung durch neuen Eintrag und Puffer-Leerung),
  3. `Chronologie: verspaetete aeltere Beobachtung ueberschreibt neueren Cache nicht`,
  4. `Chronologie: bei gleichem Startzeitpunkt gewinnt spaeterer responseEnd`.

## Praktische Funktionsprüfung (Playwright-Profil, Tampermonkey 5.5.1)

- v1.0.67 per Tampermonkey-Dateiimport installiert; Dashboard `xLoader 1.0.67` (200 KB),
  Startlog nach Reload `xLoader v1.0.67 aktiv — überwache article …`.
- **Erneuerter Master (`DrLuetke/status/2135619419560693859`):**
  - Alter ungültiger Master `.../pl/OLD_EXPIRED.m3u8?tag=29&tp=1` (HTTP 404) wurde
    zuerst geladen (`startTime` 9430,2 ms, `responseEnd` 9676,9 ms).
  - Danach startete der X-Player und lud die neue gültige Master-URL
    `.../pl/vTXHeH-iPSa17Zlj.m3u8?tag=29&tp=1` (`startTime` 21632,7 ms,
    `responseEnd` 21636,7 ms). Beide Einträge lagen gleichzeitig im Live-Puffer.
  - Download per xLoader-Button → `Lade Medien 1/1 → @DrLuetke_2135619419560693859_1.mp4`
    → `Gespeichert`; keine Auswahl des alten 404-Masters.
  - Datei valide: **2.127.397 B**, SHA-256
    `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`,
    H.264 576×1024 + AAC, 30,933 s, ffmpeg-Dekodierung Exit 0, keine Nullbytes.
- **Puffer-Verlust bleibt funktionsfähig (`sch79258/status/2135442852725375055`):**
  - Video gestartet (`paused:false`, ca. 2,94 s), danach
    `performance.clearResourceTimings()` (Live-Puffer: 0 Video-Einträge).
  - Download per xLoader-Button → `Gespeichert`; Datei **105.675.012 B**, SHA-256
    `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`,
    H.264 1920×1080 + AAC, 479,419 s, ffmpeg-Dekodierung Exit 0.
- Beide Dateien wurden zur Validierung aus dem Playwright-Artefaktordner in
  `%TEMP%\opencode\xloader-fix-test-067` kopiert und anschließend gelöscht.
  **Pfad:** Playwright-Downloadfallback (File-Chooser abgefangen; OPFS-Temp +
  `GM_download`/Blob → Playwright-Artefakt). **Kein nativer Speicherdialog** [S].

## Veröffentlichung v1.0.67 (XL-RELEASE-067, 2026-12-23)

- **Freigabe:** Nutzerauftrag `XL-RELEASE-067`; abgenommener Commit
  `bae3819a2738b581a3d5cb72f5855195ac79ab77` auf `review/v1.0.59`; Code unverändert.
- **GitHub `main`:** Fast-Forward von `85c3ac8` auf
  `bae3819a2738b581a3d5cb72f5855195ac79ab77` und Push; Tag `v1.0.67` auf denselben
  Commit gepusht. Vor dem Push: 0 GitHub-Actions-Workflows, keine Actions-Läufe.
- **GitHub-Release:** https://github.com/immerzu/xLoader/releases/tag/v1.0.67 ,
  Titel `v1.0.67 — HLS-Master chronologisch, robuste Downloads, Audiospur-Prüfung`,
  kein Entwurf/Prerelease, Asset `xLoader-v1.0.67.user.js` (200.582 B, SHA-256
  `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`).
- **GitHub-Nachweise:** `raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js`
  heruntergeladen: 200.582 B, SHA-256 `6CAF5E2A…AAA2`; Release-Asset heruntergeladen:
  200.582 B, SHA-256 `6CAF5E2A…AAA2`; lokale Arbeitsdatei (nach LF-Restaurierung via
  `node build.mjs`) und `Ausgabe/xLoader-v1.0.67.user.js` byteidentisch.
- **Greasy Fork:** Automatische Synchronisation nach Main-Push; Skriptseite
  https://greasyfork.org/de/scripts/589456-xloader zeigt Version 1.0.67 (Größe 196 KB),
  Versionsseite führt `v1.0.67` mit Changelog `v1.0.67: HLS-Master chronologisch auswaehlen`.
  Rohdatei `https://update.greasyfork.org/scripts/589456/xLoader.user.js` heruntergeladen:
  200.558 B, SHA-256 `3842F1F3A8FD86951645EA4C2D89D3FEE2D8B6DB7832883BD4B393AF50783C74`;
  GF ersetzt ausschließlich `@downloadURL`/`@updateURL` durch ihre eigenen URLs. Nach
  Entfernen dieser URL-Zeilen aus Quell- und GF-Datei: beide 200.406 B, SHA-256
  `E60AAE072929D28DD4C13858C350D5AFCFC87451AD3AD5BD13243E76B0C92D12`, identisch.
- **Grenzen:** Native Speicherdialoge/Dialogmatrix und Stille-Gegencheck bleiben offen [S];
  `main`-Doku-Commit nach Veröffentlichung ändert den freigegebenen Code nicht.

## Abgrenzung / Grenzen

- **Nicht durchgeführt:** nativer Speicherdialog-Test (Playwright fängt den File-Chooser
  ab; eigener Playwright-Browser), vollständige native Dialogmatrix (Chrome + Yandex,
  30 neue Beiträge, 10 Wiederholungen), Browser-Gegencheck der Stille-Erkennung. [S]
- Ohne Resource-Timing-Zeitstempel (nur Test-/Sonderumgebung) entscheidet die stabile
  Entdeckungsreihenfolge; im Browser liefern Resource-Timing-Einträge `startTime` und
  `responseEnd`.
- Yandex-Browser und `E:\Downloads\!rar` wurden nicht bedient/verändert;
  `xcodex-costs.user.js` bleibt projektfremd/untracked.
