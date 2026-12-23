# HANDOVER v1.0.65 — HLS-Quellen überstehen Performance-Puffer-Verlust

Stand: 2026-12-23. Review-Branch `review/v1.0.59`, nicht veröffentlicht.
Gegenstand: Medien-Downloads der beiden gemeldeten Beiträge
`DrLuetke/status/2135619419560693859` und `sch79258/status/2135442852725375055`.

## Ausgangsbefund (Playwright-Browser, Tampermonkey 5.5.1)

- Aktive Version im bestehenden Playwright-Profil: **xLoader v1.0.64** (Startprotokoll
  `xLoader v1.0.64 aktiv — überwache article …`, Tampermonkey-Kontext).
- Beide Beiträge laden im **frischen** Playwright-Downloadpfad mit v1.0.64 vollständig:
  - `DrLuetke`: `@DrLuetke_2135619419560693859_1.mp4`, 2.127.397 B, SHA-256
    `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`,
    H.264 576×1024 + AAC, 30,933 s.
  - `sch79258`: `@sch79258_2135442852725375055_1.mp4`, 105.675.012 B, SHA-256
    `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`,
    H.264 1920×1080 + AAC, 479,419 s.
- Beide Dateien: ffmpeg-Dekodierung ohne Fehler (Exit 0), keine Nullbytes, sichtbare
  Medieninhalte stimmen mit den Beiträgen überein. Damit war die gemeldete Störung im
  frischen Playwright-Pfad **nicht** reproduzierbar.

## Nachgewiesene Fehlerursache

- Der Bereich `performance.getEntriesByType('resource')` ist auf **250 Einträge** begrenzt.
- Bei bereits **laufendem Video** (`paused:false`) und fehlenden HLS-Einträgen im Puffer
  (im Playwright-Test nach ca. 3 s Wiedergabe per `performance.clearResourceTimings()`
  nachgestellt, 0 Video-Einträge) fand v1.0.64 keine Quelle mehr:
  `Keine Medien für Tweet 2135442852725375055 gefunden (Cache + API + DOM, unaufgelöst: 0)`
  und erzeugte keine Datei. Die API-/Syndication-Pfade sind weiterhin 404/403; der
  Player war bereits aktiv und wurde deshalb nicht neu gestartet.
- Allgemeiner Hintergrund: In langen SPA-Sitzungen bzw. bei längerer Wiedergabe können
  HLS-Playlist-Einträge aus dem flüchtigen Resource-Timing-Puffer verdrängt werden;
  xLoader benötigt sie bislang erst beim Klick.

## Korrektur

- `src/13-media-resolver.js`:
  - `ensureHlsResourceObserver()` richtet ab Skriptstart einen `PerformanceObserver`
    für `resource`-Einträge ein (`{ type: 'resource', buffered: true }`, Fallback
    `entryTypes`).
  - `rememberObservedHlsUrl(url)` merkt sich progressive MP4- und HLS-Quellen je
    Media-ID in `hlsObservedById` (LRU-artig auf **240 IDs** begrenzt). Master-URLs
    werden stets mit der zuletzt beobachteten URL aktualisiert (Tokens), Variante/Audio
    werden ergänzt.
  - `collectVideoSourcesMap()` führt aktuelle Performance-Einträge mit den persistenten
    Beobachtungen zusammen; aktuelle Einträge haben Vorrang, fehlende Kategorien kommen
    aus dem Beobachtungs-Cache.
- Keine Änderung an Picker, `missingAudio`-Logik, UI oder Netzwerkpfaden.

## Version, Build, Tests

- `@version 1.0.65`, v1.0.65-Changelogkopf, Init-Log `xLoader v1.0.65 aktiv …`,
  Build-Test auf v1.0.65.
- `node build.mjs --check`: **OK** – 16 Module, **196.634 Bytes, 3.890 Zeilen**.
- `node --check xLoader.user.js`: **OK**.
- SHA-256 `AAFCD1D19DCD30AAF9C28A291FC9CA8F67535CB89C4A9D31EADC895C2A03101D`;
  `Ausgabe/xLoader-v1.0.65.user.js` byteidentisch.
- **218/218 Tests** in 13 Dateien, 0 Fehler (Node.js v26.12.1): action-bar 11, build 2,
  button-click 7, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13,
  hls-fragment 5, hls-sources 8, progress-badge 4, progressive-media 19, watchdog 19.
- Neue Regressionen in `tests/hls-sources.test.cjs`: beobachtete HLS-Quellen bleiben nach
  Puffer-Verlust erhalten; zuletzt beobachteter Master bleibt erhalten.

## Praxis mit v1.0.65 (Playwright-Downloadpfad)

- Tampermonkey-Dashboard im bestehenden Playwright-Profil: `xLoader 1.0.65`, 196 KB;
  Startlog nach Reload: `xLoader v1.0.65 aktiv — überwache article …`.
- Jeweils Video gestartet (`paused:false`, ca. 2,9 s), dann
  `performance.clearResourceTimings()` (0 Video-/Master-Einträge), danach Downloadbutton
  per Playwright-Klick. Ergebnis jeweils `Gespeichert`, keine Fehlermeldung, kein
  `missingAudio`-Abbruch; Datei im Playwright-Artefaktordner validiert:
  - `DrLuetke`: 2.127.397 B, SHA-256 `EB39E848…8787E`, H.264 576×1024 + AAC, 30,933 s.
  - `sch79258`: 105.675.012 B, SHA-256 `18C38510…647C`, H.264 1920×1080 + AAC, 479,419 s.
- Beide Post-Fix-Dateien sind **byteidentisch** mit den v1.0.64-Referenzdateien; ffmpeg
  `-f null -` Exit 0.

## Abgrenzung / Grenzen

- **Playwright-Downloadpfad**, kein nativer Speicherdialog: Playwright fängt
  `showSaveFilePicker` ab (`Dateiauswahl wurde von der Umgebung abgefangen`); xLoader
  nutzt den Browser-Download-Fallback (OPFS-Temporärdatei + `GM_download`/Blob), der in
  Playwright als UUID-Artefakt ankommt. Zur Validierung in
  `%TEMP%\opencode\xloader-fix-test` benannt kopiert, geprüft und danach gelöscht.
- Native Dialoge waren im bestehenden Playwright-MCP-Browser nicht erreichbar; der native
  Speicherdialog-Pfad für diese beiden Beiträge bleibt [S]. Ebenfalls offen: vollständige
  native Dialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen) und ein realer
  Browser-Gegencheck der Stille-Erkennung.
- Der neue Beobachtungs-Cache greift nur für Ressourcen, die nach Skriptstart beobachtet
  wurden; bei einem bereits vor der Skriptinitialisierung laufenden Player bleibt der
  Resource-Timing-Puffer die einzige Quelle.
- Yandex-Browser und `E:\Downloads\!rar` wurden nicht bedient/verändert.
