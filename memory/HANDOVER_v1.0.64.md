# HANDOVER v1.0.64 — `missingAudio` ausgewertet

Stand: 2026-12-23. Review-Branch `review/v1.0.59`, nicht veröffentlicht.
Gegenstand: Sicherung und Dokumentation des vorhandenen Arbeitsstands zu
`XL-FIX-064-R1`; keine neue Funktion, keine Browser-Testreihe.

## Umgesetzte Korrekturen

1. **Stummes Original erkennen (`src/13-media-resolver.js`)**
   - Neue Funktion `originalVideoConfirmedSilent(video)` akzeptiert ein Original
     nur dann als bestätigt stumm, wenn keine `audioTracks` vorliegen,
     `mozHasAudio !== true` ist, `webkitAudioDecodedByteCount === 0` und
     `webkitVideoDecodedByteCount > 0` sind sowie Wiedergabe/Fortschritt
     (`currentTime > 0` oder `readyState >= 2`) vorliegt. Fehlende
     Chrome/Chromium-Zähler gelten nicht als Stillebeweis.
   - `pickVideoSource` liefert für eine reine Video-Variante weiterhin
     `missingAudio: true`. `resolvePosterVideoUrls` setzt dieses Flag nur dann
     auf `false` und `silentConfirmed` auf `true`, wenn das Original nachweislich
     stumm ist; sonst bleibt `missingAudio: true`.
   - Ergebnisobjekte führen `missingAudio` und `silent`; `mergeDomItems`
     übernimmt beide Felder ins Medienobjekt. Log unterscheidet Warnung
     („Audiospur nicht aufgelöst“) und Info („Originalvideo ohne Tonspur“).
2. **Unvollständige Videos nicht speichern (`src/14-download-control.js`)**
   - Die Dateiauswahl wurde aus dem Vorbereitungsblock in den Download-Loop
     verschoben, hinter die `missingAudio`-Prüfung.
   - Medien mit `missingAudio: true` werden vor `selectDownloadFile` und vor
     jedem Transfer übersprungen: kein Picker, keine Datei, kein „Gespeichert“.
     Der Lauf zählt sie als Fehler und meldet sichtbar
     `Audiospur nicht aufgelöst (nur Videovariante)`.
   - Bestätigt stumme Videos (`silent`) bleiben vollständig downloadbar und
     werden im Log als solche gekennzeichnet.
3. **Versionskonsistenz**
   - `@version 1.0.64` im Metablock (`src/00-metablock.js`), v1.0.64-Kopf im
     Skript-Changelog, Init-Log `xLoader v1.0.64 aktiv …`
     (`src/15-ui-init.js`) und Build-Test auf v1.0.64 (`tests/build.test.cjs`).
   - `xLoader.user.js` wird unverändert reproduzierbar aus `src/` gebaut:
     **192.984 Bytes, 3.824 Zeilen**, SHA-256
     `77B1EE77A750F3CF23B22C70C59AAEB419364EE99C15C2A2847E5141C3B2E2AF`;
     identisch mit `Ausgabe/xLoader-v1.0.64.user.js`.
   - `docs/CHANGELOG.md` beschreibt den Fix; bestehende Nutzerregeln in
     `AGENT_STATUS.md`, `memory/MEMORY.md` und `memory/JOURNAL.jsonl` bleiben
     erhalten.

## Tests und Nachweise

- `node build.mjs --check`: **Build OK** – 16 Module, 192.984 Bytes, 3.824 Zeilen.
- `node --check xLoader.user.js`: **OK**.
- Alle 13 Testdateien einzeln mit Node.js v26.12.1: **216/216 bestanden, 0 Fehler**.
  Aufschlüsselung: action-bar 11, build 2, button-click 7, dom-media 12,
  download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
  hls-sources 6, progress-badge 4, progressive-media 19, watchdog 19.
- Neue Regressionen in `tests/fixes.test.cjs` (fixes 39 → 46):
  - **F24:** `onDownloadClick` bei `missingAudio: true` → kein Download,
    sichtbarer Fehler `Audiospur nicht aufgelöst`, kein falscher Erfolg.
  - **F25a–d:** `originalVideoConfirmedSilent` – bestätigt still / Audiodaten
    dekodiert / `AudioTrack` vorhanden / Zähler fehlen.
  - **F26a–b:** `resolvePosterVideoUrls` mit reiner Video-Variante – bestätigt
    stumm → `missingAudio=false, silent=true`; Audiodaten dekodiert →
    `missingAudio=true`, nicht `silent`.
- **Vorhandener Praxisbeleg** (nicht in dieser Sitzung neu ausgeführt):
  `Ausgabe/dl-test-v1.0.64/native-chrome/mensch_c01_@M3G3MIKEQ__17_2135230258609590488_1.mp4`
  (1.009.326 Bytes, H.264+AAC, Decode 0; SHA-256
  `A9D41A032278CEE1B5E52F65270FE67AC4983B594B48765E2FAFBA6CAE1E7C1B`)
  sowie `cdp-mike.log` mit Startlog `xLoader v1.0.64 aktiv`. Laut
  Nutzerregel/Journal öffnete der physische Klick den nativen Dialog und
  speicherte die Datei; der automatisierte CDP-Klick allein öffnete keinen
  Dialog.

## Git und Abgrenzung

- Gesichert auf `review/v1.0.59`; kein Push auf `main`, kein Tag/Release,
  keine Greasy-Fork-Veröffentlichung.
- `xcodex-costs.user.js` ist projektfremd und bleibt unversioniert/untracked.
- Die Projektbereinigung vom 2026-12-23 (`memory/CLEANUP_2026-12-23.md`) bleibt
  unverändert; große Testmedien werden nicht wieder aufgenommen.

## Offene Punkte / Grenzen

- Die vollständige native Dialogmatrix (Chrome + Yandex, 30 neue Beiträge,
  10 Wiederholungen) bleibt offen [S].
- Die Stille-Erkennung ist über die Chrome/Chromium-Zähler und die
  Regressionen F25/F26 synthetisch abgesichert. In dieser Sitzung wurde kein
  Browser-Gegencheck an einem echten stummen und einem tonspurigen Video
  durchgeführt; die vorhandene Praxisdatei belegt nur den nativen
  Speichervorgang des gemeldeten Falls, nicht die Stille-Erkennung.
