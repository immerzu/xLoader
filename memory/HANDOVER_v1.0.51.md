# HANDOVER v1.0.51 — Engagement-Leiste ohne role="group" (Timeline) + 20-Beiträge-Prüfung

Stand: 2026-12-19. **Lokaler Stand, nicht veröffentlicht, nicht gepusht**
(veröffentlicht ist v1.0.49).

## Gemeldeter Fall

`https://x.com/KarlKautabak/status/2134183558516220145?s=20` — in der Timeline
(/home) kein Download-Button; in der Detailansicht vorhanden.

## Ursache (im Browser belegt)

- Auf /home rendert X die Engagement-Leiste (Antworten/Repost/Gefällt mir/
  Lesezeichen/Teilen) **ohne** `role="group"` und **ohne** `aria-label`; der
  Container `div.-mx-2.flex.h-5…` hat 4 Kinder, die Aktionen sind als
  `div[data-engagement-action="reply|retweet|like"]` bzw.
  `span[data-engagement-action="bookmark"]` markiert. Nur die Video-Gruppe
  trägt `role="group"` (`aria-label="Video"`, `data-press-control`).
- `findActionBar` suchte ausschließlich `div[role="group"]`, übersprang die
  Video-Gruppe → null → 3 Rechecks (`data-xloader-rechecked="3"`) → kein Button.
  In der Detailansicht hat dieselbe Leiste `role="group"` + `aria-label="64 Aufrufe"`.

## Änderung in v1.0.51

- `findActionBar`: nach dem bisherigen Pfad (`div[role="group"]` mit Ziffern im
  aria-label bzw. letzte Gruppe mit ≥ 2 Buttons) neuer Fallback über die
  `data-engagement-action`-Marker (reply/retweet/like): Der Container direkt
  über dem Marker ist die Leiste, sofern er `usableBar` erfüllt (≥ 2 Buttons,
  kein `video`, kein `data-press-control`, kein eigener xLoader-Button).
  Video-Gruppen bleiben ausgeschlossen.
- Tests `tests/action-bar.test.cjs` um 3 Fälle erweitert (Timeline-Leiste ohne
  role=group; Marker-Container mit Video abgelehnt; vorhandene Leiste nicht
  doppelt) → action-bar 11, gesamt 154.

## Nachweis des gemeldeten Falls

- Timeline /home: Button vorhanden (`inGroup: kein-role-group`, 39×36 px).
- Download über den Button (OPFS-Picker statt nativem Dialog): `@KarlKautabak_2134183558516220145_1.mp4`,
  7.866.160 Bytes, SHA-256 `d7879f52…`, ftyp isom, `<video>` 76,18 s, 576×1024
  abspielbar; Badge während des Downloads (28 %).

## 20-Beiträge-Prüfung (Timeline /home + GIF-Live-Suche, 2026-12-19)

Test-Harness: Debug-Kopie 1.0.51.x mit OPFS-Picker (echtes
`FileSystemFileHandle`/`createWritable`) statt `showSaveFilePicker`; alles
andere Original-Code. 1. Medium → OPFS-Datei; weitere Medien → GM_download
(Playwright leitet sie in `playwright-artifacts-*` um; dort geprüft). Dateien
wurden im Browser validiert (Header, SHA-256, `createImageBitmap` bzw.
`<video>`-Metadaten); GM-Dateien per Node (JPEG SOI/EOI/Dimensionen bzw.
MP4-Boxen ftyp/moov/mdat). OPFS-Testdateien nach der Prüfung entfernt.

| # | Beitrag | Art | erwartet | geladen | Datei / Prüfung | Ergebnis |
|---|---------|-----|---------:|--------:|-----------------|----------|
| 1 | x.com/KarlKautabak/status/2134183558516220145 | Video (Timeline) | 1 | 1 | 7.866.160 B, 576×1024, 76,18 s, ftyp | ✓ (gemeldeter Fall) |
| 2 | x.com/CharlotteH1601/status/2134183382007308653 | Video | 1 | 1 | 16.319.980 B, 1080×1080, 68,63 s, SHA `9a21b24a…` | ✓ |
| 3 | x.com/InsidConflict/status/2134183337631867207 | Video (Zitat) | 1 | 1 | 444.817 B, 352×640, 12,33 s (Medien-ID 2134182704459751851) | ✓ |
| 4 | x.com/Donuncutschweiz/status/2134182846428225576 | Video | 1 | 1 | 6.677.987 B, 852×480, 116,49 s | ✓ |
| 5 | x.com/Donuncutschweiz/status/2134181975376195859 | Video | 1 | 1 | 5.226.290 B, 1280×720, 53,6 s | ✓ |
| 6 | x.com/InsidConflict/status/2134182704459751851 | Video | 1 | 1 | 444.817 B, 352×640, 12,33 s | ✓ |
| 7 | x.com/punktpreradovic/status/2134182685111144551 | Video (73 Min.) | 1 | 1 | 260.675.704 B, 1280×720, 4416,79 s | ✓ |
| 8 | x.com/tomregenauer/status/2134178202213867561 | Video (68 Min.) | 1 | 1 | 1.250.755.511 B, 1920×1080, 4064,33 s, SHA `0d3f77a7…` | ✓ |
| 9 | x.com/SHomburg/status/2134177829084356950 | Video | 1 | 1 | 4.651.994 B, 1920×1080, 18,49 s, SHA `750a3629…` | ✓ |
| 10 | x.com/KarlKautabak/status/2134011499253580049 | Video (Zitat) | 1 | 1 | 68.916.883 B, 720×850, 1118,67 s | ✓ |
| 11 | x.com/oida_grantler/status/2133989824885661799 | Bild | 1 | 1 | 159.971 B JPEG, 1080×1072, SHA `44cb6b77…` | ✓ |
| 12 | x.com/KarlKautabak/status/2134179974978417046 | Bild | 1 | 1 | 131.891 B JPEG, 885×768 | ✓ |
| 13 | x.com/Iran_in_India/status/2134177321854910693 | Bild | 1 | 1 | 150.976 B JPEG, 864×1152 | ✓ |
| 14 | x.com/hori_____zont/status/2134175446329897419 | Bild | 1 | 1 | 394.649 B JPEG, 1674×2048 | ✓ |
| 15 | x.com/unblogd/status/2134172510803431732 | Bild (Zitat) | 1 | 1 | 74.400 B JPEG, 1200×675 (`@welt_2134137534170988883`) | ✓ |
| 16 | x.com/ZentraleV/status/2134174392573935870 | Link-Karte (card_img) | 1 | 1 | 53.315 B JPEG, 1200×630 | ✓ |
| 17 | x.com/Sharkgta777D2nd/status/2134185340076486985 | Bild (WebP) | 1 | 1 | 940 B WebP, 200×200 (Detailseite: 1 Medium) | ✓ |
| 18 | x.com/hota_pachi/status/2134185338868527233 | 3 Bilder | 3 | 3 | 649.315 B JPEG 1536×2048 (OPFS) + GM 613.424 B + GM 602.024 B (JPEG 1536×2048, SOI/EOI) | ✓ |
| 19 | x.com/zombieketamine/status/2134182289374589270 | GIF | 1 | 1 | 31.431 B MP4, 200×200, 2,26 s, SHA `4e4fbd76…` | ✓ |
| 20 | x.com/yeodangjeodang/status/2134184767528518070 | 2 GIFs | 2 | 2 | 436.881 B MP4 800×744, 3,5 s (OPFS) + GM 318.742 B MP4 ftyp/moov/mdat | ✓ |

**Erfolgsquote: 20/20 Beiträge, 23/23 erwartete Medien erfolgreich.**
(Korrektur 2026-12-19: Die frühere Summenzeile „22/22“ war ein Rechenfehler;
18×1 + 3 + 2 = 23 Medien. Siehe `HANDOVER_v1.0.52.md` Abschnitt 1.)

### Externes Hindernis (dokumentiert, nicht gewertet)

`https://x.com/colon_radio/status/2134184824927879426` (GIF aus der
GIF-Live-Suche) war beim Laden **HTTP 404 „Post nicht gefunden“** (Beitrag
Minuten nach dem Sammeln gelöscht). Nicht prüfbar, nicht als bestanden
gewertet; als Ersatz für Platz 20 wurde `yeodangjeodang/status/2134184767528518070`
aus derselben GIF-Timeline genommen.

## Galerie-/Mehrmedien-Verhalten

- 1. Medium → Picker-Datei (OPFS), weitere Medien → GM_download mit
  `saveAs=false` (Playwright fängt sie als Artefakte ab). Alle Dateien geprüft.
- Sharkgta: Detailseite enthält nur 1 Medien-ID (die Timeline-Zählung 2 kam
  nicht aus der Detailansicht) — 1 erwartet, 1 geladen.

## Weitere Nachweise

- Datei `Ausgabe/xLoader-v1.0.51.user.js`, 195.108 Bytes, SHA-256
  `06BA315689FFC26530C35A329E132A968E60F381E05BFE0DF267826A7E812CC7`.
- `node --check` OK; 154 Subtests grün in 10 Dateien (action-bar 11, dom-media
  12, fixes 16, download-flow 41, hardening 23, progress-badge 4,
  progressive-media 18, hls-sources 5, hls-fragment 5, watchdog 19).
- Finale 1.0.51 im Playwright-Profil installiert (Debug-Kopie entfernt, kein
  Hook); /home nach Neuladen: 5 Buttons.
- **Grenze der Umgebung:** Der native „Speichern unter“-Dialog
  (`showSaveFilePicker`) ist im Playwright-Profil nicht bedienbar (kein
  Dialogfenster, Promise bleibt offen); Downloads liefen deshalb über den
  OPFS-Picker (echtes `FileSystemWritableFileStream`). Der Dialog selbst wurde
  nicht in dieser Umgebung geprüft; im echten Browser war er bis v1.0.43 in
  Gebrauch.
