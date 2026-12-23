# xLoader – XL-ROBUST-002 R-A5: Praktische Prüfungen (Review 1.0.69)

Stand: 23.12.2026. Eigener Playwright-Profilpfad
`C:\Users\lolo\AppData\Local\Google\Chrome for Testing\User Data`,
Chromium 155.0.8059.12, Tampermonkey 5.5.1; immer eine Instanz, keine
Yandex-/Fremdprofile, keine Erweiterungsflags/Profilreparaturen. Geprüft mit
Review-Build **1.0.69** (`A52CA1E2…544C`), vorher zum Vergleich Baseline 1.0.67
per Tampermonkey-Dateiimport/Downgrade und danach 1.0.69 per Update.

## 1. Realbrowser-Performancevergleich (1.0.67 vs. 1.0.69)

- Ziel: `https://x.com/maikpi70/status/2135668760094691745`; je Version 3 Kaltnavigationen
  mit `Network.setCacheDisabled(true)`, identisches Profil, selbe Sitzung. Gemessen:
  Zeit von `page.goto` bis `button[data-xloader]` attached (`Date.now`), 1 s später
  `performance.memory.usedJSHeapSize`, sowie sichtbare Seiten-Requests/Zählungen.
- `GM_xmlhttpRequest`-Aufrufe der Erweiterung erscheinen nicht als Seiten-`request`-Events;
  die Request-Zahlen erfassen daher nur den Seitenverkehr. Stichprobe n=3 je Version.

| Wert | Baseline 1.0.67 | Kandidat 1.0.69 | M1-Grenze | Bewertung |
|---|---:|---:|---:|---|
| Zeit bis Button (ms, Einzelwerte) | 1002 / 607 / 862 | 654 / 639 / 805 | – | – |
| Median Zeit bis Button | 862 ms | **654 ms** | max(1,25×862, 862+50) = 1077,5 ms | bestanden (-24,1 %) |
| Median JS-Heap | 108,2 MB (47,6/108,2/134,1) | **127,4 MB** (53,0/127,4/140,4) | max(1,25×108,2, 108,2+15) = 135,25 MB | bestanden (+17,7 %, innerhalb 25 %) |
| Seiten-Requests Median | 112 | 112 | – | gleich |
| Medien-Requests | 5 | 5 | – | gleich |
| Artikel / Buttons sichtbar | 3 / 2 | 3 / 2 | – | gleich |

- Startlogs bestätigten `xLoader v1.0.67 aktiv — überwache article …` bzw.
  `xLoader v1.0.69 aktiv — überwache article, [role="article"], [data-testid="tweet"] …`.
- Grenzen: kleine Stichprobe, Netz-/GC-Rauschen, nur eine Detailseite; Heap-Median
  liegt innerhalb der M1-Formel, aber über dem Baseline-Wert. Offline-Benchmark
  (`perf-final.json`) bestand alle Szenarien ebenfalls (`ok=true`). Keine p95-/Langzeit-
  Aussage aus dieser kurzen Realbrowser-Reihe.

## 2. GIF und Mehrfachmedien (Live)

- Beitrag: `https://x.com/yeodangjeodang/status/2134184767528518070` (2 GIFs).
- Startlog `xLoader v1.0.69 aktiv`; Logs:
  `Lade Medien 1/2 → @yeodangjeodang_2134184767528518070_1.mp4` → `Gespeichert: …_1.mp4`,
  danach `Lade Medien 2/2 → …_2.mp4` → `Gespeichert: …_2.mp4`; kein Fehler-Toast.
- Dateien (Playwright-Fallback, kein nativer Dialog):
  - `_1.mp4`: **436.881 B**, SHA-256 `06F0FA7AF736842643F6A2DB0A771D84E7109B01E97FED8D8FECD7C83E85E6C8`,
    H.264 800×744, 3,500 s, kein Audiostream; ffmpeg-Dekodierung Exit 0.
  - `_2.mp4`: **318.742 B**, SHA-256 `8F36D21B7E4AF5905FEC8BFD9ECB60A75E4CE3A051DB1131222A8AEB2A402B01`,
    H.264 800×800, 2,520 s, kein Audiostream; ffmpeg-Dekodierung Exit 0.
- Größen, Auflösungen und Dauern entsprechen den historischen GIF-Referenzwerten
  (v1.0.57/v1.0.58); beide Medien wurden vollständig gespeichert, keine Dublette.

## 3. Downloadabbruch (Live)

- Großes Video `https://x.com/sch79258/status/2135442852725375055` (hat Video/Audio):
  startete mit Titel `Download läuft – erneut klicken zum Abbrechen`/`Lade Medien`.
- Zweiter Klick öffnete `.xloader-cancel-popup` („Download abbrechen?“, Buttons Nein/Ja);
  Klick auf **Ja**. Danach: Titel wieder `Medien herunterladen`, `disabled=false`,
  Popup entfernt, kein Fehler-Toast (`toast=null`), keine `Gespeichert:`-/
  `Lade Medien`-Abschlusslogs, kein neuer Chrome-Downloadeintrag und keine neue Datei
  im Playwright-Artefaktordner (vorherige letzte IDs 184/185 unverändert).
- Kein falscher Erfolg, kein 0-Byte-Rest.

## 4. Offen [S] – Ursache und Auswirkung

- **Stille-Erkennung:** Kein verifiziertes tatsächlich stummes Live-X-Video in dieser
  Sitzung verfügbar; `originalVideoConfirmedSilent` benötigt dekodierte Video-Bytes,
  0 Audio-Bytes und keinen AudioTrack bei einem echten stillen Original. Die Logik ist
  durch F24–F26 (`fixes.test.cjs`, `hls-fallback.test.cjs`) und M1-Matrix abgedeckt,
  aber **kein Browser-Gegencheck** an einem echten stillen Original. Auswirkung: ein
  falsch-positives „bestätigt still“ bei fehlender Tonspur ist im Realbrowser nicht
  ausgeschlossen nachgewiesen; bleibt [S], Nutzerentscheidung/Testbeispiel nötig.
- **Native Speicherdialoge:** Im Playwright-Pfad wurde die Dateiauswahl nachweislich
  von der Umgebung abgefangen (`Dateiauswahl wurde von der Umgebung abgefangen`); der
  Fallback speicherte Browser-/Memory-basiert. Die native Dialogmatrix (Chrome + Yandex,
  30 Beiträge, 10 Wiederholungen), nativer Dialog-Gegencheck und Escape-Abbruch im echten
  Dialog wurden nicht durchgeführt; dafür wäre eine gesonderte Freigabe/Zugriff auf den
  Nutzerbrowser erforderlich. Auswirkung: native Dialoge/Dateinamen bleiben [S], der
  Playwright-Pfad ist kein Ersatz.
- **Realbrowser-Reihe:** nur 3 Kaltläufe, eine Detailseite, keine Langzeit-/Scroll-Serie;
  quantitative Aussage eingeschränkt.

## 5. Bereinigung

- Browser geschlossen (0 `chrome.exe`-Prozesse); `.playwright-mcp/` entfernt;
  Testdownloads (2 GIF-MP4, historische v1.0.68-Artefakte) und Zwischen-/History-Kopien
  aus `%TEMP%` gelöscht; kompakte Logs nur unter `%TEMP%\opencode\xl-robust-002\`.
- Profil blieb mit Review-Kandidat **1.0.69** installiert (für Anschlussprüfung);
  keine Reparatur-/Flagänderung; `xcodex-costs.user.js` unangetastet.
