# xLoader – Robustheit M6: Gesamtprüfung und Review-Build v1.0.68

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`; Zielversion **1.0.68**.
**Nicht veröffentlicht:** `main` = `96879f5740bc445f1c64f681018246270cb9be80`,
Tag/Release `v1.0.67` und Greasy Fork bleiben unberührt. M7/M8 nicht begonnen.

## 1. Version, Build, Artefakt

- Versioniert: `src/00-metablock.js` `@version 1.0.68` + v1.0.68-Changelogkopf,
  `src/15-ui-init.js` Init-Log `xLoader v1.0.68 aktiv — überwache …`,
  `tests/build.test.cjs` erwartet `1.0.68`, `docs/CHANGELOG.md` v1.0.68.
- `node build.mjs`: `16 Module, 203888 Bytes, 4023 Zeilen`;
  `node build.mjs --check`: `Build OK`; `node --check xLoader.user.js`: Exit 0.
- SHA-256 `xLoader.user.js` = `Ausgabe/xLoader-v1.0.68.user.js` =
  `88AF9D1F7F310AF29264F3262ABF5985D6909F1FA15F537F4C60169437B27335`.
  Vorhandene Archive v1.0.65–v1.0.67 unangetastet.

## 2. Gesamtmatrix und Regressionen

| Kategorie | Belege | Ergebnis |
|---|---|---|
| Beitrag/Identität/UI | R01–R05, R16; `action-bar` 11, `button-click` 7, `progress-badge` 4, `fixes` 46 | grün; Korpus 16/16 (Baseline 6/16) |
| Medien/API-Schema | R06–R15; `dom-media` 12, `progressive-media` 19, `fixes`/`hardening` | grün; Allowlist hält (R09/R12/R15) |
| HLS/Audio/Chronologie | `hls-sources` 15, `hls-fallback` 13, `hls-fragment` 5; Live-Video mit AAC | grün; Module 03–05/13 außer DOM-Poster-Sammlung unverändert |
| Download/Transfer/Abbruch | `download-flow` 49, `watchdog` 19, `hardening` 23, Live-Foto/Video | grün; Live-Dateien vollständig dekodiert |
| Diagnose/Secrets | `diagnostics` 2 (D01 rot→grün, D02 grün) | grün; keine URL/Secrets im Fehlertext |
| Last/Begrenzungen | `benchmark-robustness.cjs`, 3 Serien unter M1-Limits; Cache 200, Seen 250, Observer 240/240, Master-Order 1000/1000 | grün |
| Build/Reproduzierbarkeit | `build` 2; `--check`; SHA-256 identisch mit Archiv | grün |

Gesamtsuite: **243/243** in 15 Dateien (Node.js v26.12.1), 0 Fehler:
action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12,
download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
hls-sources 15, progress-badge 4, progressive-media 19, robustness 16, watchdog 19.
Log extern `%TEMP%\opencode\xl-robust-001\m6-suite.txt`.

## 3. Praktische Prüfung (eigenes Playwright-Profil)

Umgebung: `C:\Users\lolo\AppData\Local\Google\Chrome for Testing\User Data`,
Chromium 155.0.8059.12, Tampermonkey 5.5.1 (dauerhaft installiert, Flags/TM-Installation
unverändert, keine Yandex-/Fremdprofile, immer eine Browserinstanz).

- **Aktualisierung:** `xLoader.user.js` per Tampermonkey-Dateiimport (Hilfsmittel) in
  `options.html`; Bestätigungstabelle `ask.html` zeigte installiert v1.0.67 → neu v1.0.68
  mit passendem Header-Diff; „Update“ bestätigt. Dashboard danach: `xLoader 1.0.68 203 KB`.
  Andere Skripte nicht verändert.
- **Kaltstart Startseite `https://x.com/home`:** Startlog
  `[xLoader] xLoader v1.0.68 aktiv — überwache article …`; **12 Artikel**, **7 xLoader-Buttons**,
  je medientragendem eigenen Artikel genau einer; verschachtelte Zitat-/Repost-Wrapper
  ohne Doppel-Button. Bekannte Alt-Endpunkte lieferten HTTP 404/403; DOM-/Prefetch-Pfad
  griff sichtbar (7 Buttons, Präfix-Log). Button-Zeit bis sichtbar im Kaltlauf ca. **555 ms**
  (Detailseite, inkl. Laden bis erster Button; `performance.memory` nach Lauf 66,8 MB,
  davor 104,3 MB – Einzelwert, keine Baseline-Serie).
- **Detailseite Foto `https://x.com/maikpi70/status/2135668760094691745`:**
  Log `Lade Medien 1/1 → @maikpi70_2135668760094691745_1.jpg`; Playwright fängt
  `showSaveFilePicker` ab („Dateiauswahl wurde von der Umgebung abgefangen“), Fallback
  Browser-Download, `[xLoader] Gespeichert: @maikpi70_2135668760094691745_1.jpg`.
  Datei **176.242 B**, SHA-256 `4C50A84560539E86390B2B3538421FA8CD8F10F3E69ED614A8B1891E9544C32D`,
  gültiges JPEG SOI/EOI, **1200×857**; drei Wiederholungen byteidentisch. Ablage im
  Playwright-Artefaktordner (`%TEMP%\playwright-artifacts-PHJg7U`), danach gelöscht.
- **Detailseite Video `https://x.com/Dittmar_S/status/2135383195604377788`:**
  Log `Lade Medien 1/1 → @Dittmar_S_2135383195604377788_1.mp4`; HLS-/Memory-Fallback
  über temporären Browser-Speicher + Browser-Download; Logs zeigen
  `Keine Dateiauswahl verfügbar — lade Medium 1/1 über temporären Browser-Speicher …`.
  Datei **1.370.389 B**, SHA-256 `1C7985DE3DF75B60B941B8F0A2BF753959ABD51172A1988468B9656BE303DD48`;
  MP4/MOV-Container, **H.264 576×1024** + **AAC**, Dauer 12,306 s / 12,353 s;
  `ffmpeg -v error -i … -f null -` Exit 0 ohne Fehler; Chrome-Downloadstatus state=1,
  `received_bytes = total_bytes = 1370389`, MIME `video/mp4`. Kein 0-Byte/Rest.
- **Grenze der Praxisprüfung:** Playwright fängt den Speicherpicker ab; **kein nativer
  Speicherdialog**. Frische Live-Downloads in dieser Sitzung: Foto + Video (mit Audio);
  GIF/Mehrfachmedien/Abbrüche wurden in dieser Sitzung nicht zusätzlich live wiederholt –
  dafür stehen die automatisierten Matrizen (16 Korpusfälle, 49 Download-Flow, 23 Hardening,
  19 Watchdog, 19 Progressive Media, 13 HLS-Fallback). Native Dialogmatrix, nativer
  Dialog-Gegencheck, Browser-Gegencheck der Stille und eine quantitative
  Baseline/Kandidat-Serie im Realbrowser bleiben **offen [S]** und sind als
  Nutzerentscheidung/Auflage für M7/M8 zu dokumentieren.

## 4. Bereinigung

- `.playwright-mcp/` (Sitzungs-Snapshots/Logs) entfernt; 3 JPEG- und 1 MP4-Testdownload
  sowie Zwischenkopien/History-Kopien aus `%TEMP%` gelöscht; es bleiben nur kompakte
  Text-/JSON-Belege unter `%TEMP%\opencode\xl-robust-001\`.
- Browser vollständig geschlossen (`chrome.exe`-Prozesse = 0). Keine Profilreparatur,
  keine Erweiterungsflags, keine Profilkopien, keine Nutzerdaten im Projekt.
- `xcodex-costs.user.js` bleibt untracked/projektfremd; bestehende Archive unverändert.

## 5. Fazit

M1–M6 technisch umgesetzt und auf `review/robustness-v1.0.68` belegt. Version 1.0.68 ist
ein Review-Build; **kein Main-Merge, kein Tag/Release, kein Greasy-Fork-Push**.
Offene [S]-Punkte sind vor technischer Abnahme/Veröffentlichung (M7/M8) zu entscheiden.
