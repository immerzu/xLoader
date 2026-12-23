# HANDOVER v1.0.66 — erneuerte HLS-Master-URLs zuverlässig auswählen

Stand: 2026-12-23. Review-Branch `review/v1.0.59`, nicht veröffentlicht.
Auftrag: **XL-FIX-066**, Ausgangscommit `cd8a21619bc1f354d06b8593971df744e6129f57`
(v1.0.65), Zielversion 1.0.66.

## Reproduzierter Befund

- In `tests/hls-sources.test.cjs` neuer Test mit vorhandenem `loadWithObserver`-Harness:
  `deliver(oldMaster)` und danach `deliver(newMaster)` derselben Media-ID, **ohne**
  Performance-Puffer zu leeren. Gegen v1.0.65 (`218 Tests`) schlug der Test fehl:
  `collectVideoSourcesMap()[ID].master` war `.../pl/old.m3u8?tag=29&tp=1` statt
  `.../pl/new.m3u8?tag=30&tp=1`.
- Ursache in `src/13-media-resolver.js`: Der Live-Puffer-Scan übernahm bei `master`
  nur den ersten Treffer (`if (!slot.master) slot.master = u`). Der anschließende
  Merge aus `hlsObservedById` füllte nur leere Slots (`if (!target.master && seen.master)`)
  und konnte die ältere Live-URL deshalb nicht durch den neueren beobachteten Master
  ersetzen.

## Korrektur

- `src/13-media-resolver.js`:
  - Live-Puffer-Scan setzt bei jedem Master-Treffer `slot.master = u`; der später
    gelistete (erneuerte) Eintrag gewinnt.
  - Beim Merge überschreibt `seen.master` (zuletzt beobachteter Master) einen älteren
    Live-Treffer. Variante, Audio und progressive MP4 werden weiterhin nur ergänzt,
    wenn sie fehlen.
- Keine Änderung an Picker, Audioverarbeitung, Medienzuordnung, Downloadpfad oder UI.
- Die v1.0.65-Funktion (persistenter `PerformanceObserver`-Cache, HLS-Quellen
  überstehen Puffer-Verlust) bleibt erhalten.

## Version, Build, Tests

- `@version 1.0.66`, neuer v1.0.66-Changelogkopf, Init-Log `xLoader v1.0.66 aktiv …`,
  Build-Test auf v1.0.66.
- `node build.mjs --check`: **OK** – 16 Module, **196.794 Bytes, 3.893 Zeilen**.
- `node --check xLoader.user.js`: **OK**.
- SHA-256 `343BE5B676F83886D4D149B8E7DE0A0F13CFE400AF4B772E2A2638CAD32B4F88`;
  `Ausgabe/xLoader-v1.0.66.user.js` byteidentisch.
- **221/221 Tests** in 13 Dateien, 0 Fehler (Node.js v26.12.1): action-bar 11, build 2,
  button-click 7, dom-media 12, download-flow 49, fixes 46, hardening 23, hls-fallback 13,
  hls-fragment 5, hls-sources 11, progress-badge 4, progressive-media 19, watchdog 19.
- Neue Regressionen in `tests/hls-sources.test.cjs` (hls-sources 8→11):
  1. `erneuerte Master-URL gewinnt gegen aelteren Live-Puffer-Eintrag` (alter + neuer
     Eintrag gleichzeitig im Puffer, kein Clear; gegen v1.0.65 rot),
  2. `neuer beobachteter Master gewinnt auch bei noch altem Live-Puffer`
     (`observeOnly(newMaster)`, Live-Puffer behält nur die alte URL),
  3. `Live-Puffer ohne Observer: spaeter gelistete Master-URL gewinnt`
     (reine Puffer-Reihenfolge ohne Observer-Cache).

## Praktische Funktionsprüfung (Playwright-Profil, Tampermonkey 5.5.1)

- v1.0.66 per Tampermonkey-Dateiimport installiert; Dashboard zeigt `xLoader 1.0.66`
  (196 KB), Startlog nach Reload `xLoader v1.0.66 aktiv — überwache article …`.
- **Erneuerter Master (`DrLuetke/status/2135619419560693859`):**
  - Im echten X-Seitendokument vor dem Download zwei alte ungültige Master-Einträge
    `https://video.twimg.com/amplify_video/2135619403714633728/pl/OLD_EXPIRED.m3u8?tag=29&tp=1`
    (HTTP 404) eingebracht und danach den X-Player gestartet; dadurch lag die neue
    gültige Master-URL `.../pl/vTXHeH-iPSa17Zlj.m3u8?tag=29&tp=1` **nach** den alten
    URLs im Live-Puffer (3 Master-Einträge) und im Beobachtungs-Cache.
  - Download per xLoader-Button → `Lade Medien 1/1 → @DrLuetke_2135619419560693859_1.mp4`
    → `Gespeichert`; keine 404-Auswahl der alten Master-URL.
  - Datei valide: **2.127.397 B**, SHA-256
    `EB39E848177502CD8DC8207738FD25EF4E946403C17842B1842DC670D8D8787E`,
    H.264 576×1024 + AAC, 30,933 s, ffmpeg-Dekodierung Exit 0, keine Nullbytes.
- **Puffer-Verlust bleibt funktionsfähig (`sch79258/status/2135442852725375055`):**
  - Video gestartet (`paused:false`, ca. 2,9 s), danach
    `performance.clearResourceTimings()` (Live-Puffer: 0 Video-Einträge).
  - Download per xLoader-Button → `Gespeichert`; Datei **105.675.012 B**, SHA-256
    `18C385108B8B4A4619DEF6A9157F94860EFD8A791E1C2B60FDE0E0AB3050647C`,
    H.264 1920×1080 + AAC, 479,419 s, ffmpeg-Dekodierung Exit 0.
- Beide Dateien wurden zur Validierung aus dem Playwright-Artefaktordner in
  `%TEMP%\opencode\xloader-fix-test-066` kopiert und anschließend gelöscht.
  **Pfad:** Playwright-Downloadfallback (File-Chooser abgefangen; OPFS-Temp +
  `GM_download`/Blob → Playwright-Artefakt). **Kein nativer Speicherdialog** [S].

## Abgrenzung / Grenzen

- **Nicht durchgeführt:** nativer Speicherdialog-Test (Playwright fängt den File-Chooser
  ab; eigener Playwright-Browser), vollständige native Dialogmatrix (Chrome + Yandex,
  30 neue Beiträge, 10 Wiederholungen), Browser-Gegencheck der Stille-Erkennung. [S]
- Der Beobachtungs-Cache erfasst weiterhin nur Ressourcen ab Skriptstart. Läuft ein
  Player bereits vor der Skriptinitialisierung und fehlt zugleich der Puffer, bleibt die
  Quelle unaufgelöst.
- Yandex-Browser und `E:\Downloads\!rar` wurden nicht bedient/verändert;
  `xcodex-costs.user.js` bleibt projektfremd/untracked. Kein main-Push, Tag, Release oder
  Greasy-Fork-Sync.
