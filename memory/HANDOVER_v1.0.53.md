# HANDOVER v1.0.53 — Videos ohne Dateiauswahl-Dialog und bei mehreren Videos; 20 Video-Beiträge

Stand: 2026-12-19. **Lokaler Stand, nicht veröffentlicht, nicht gepusht.**
Veröffentlicht ist v1.0.49 (`848bf65`). Vorherige lokale Commits: `768b032`
(v1.0.50), `ac8db01` (v1.0.51), `56a5886` (v1.0.52).

## 1. Gemeldete Fälle und Reproduktion

- `https://x.com/TDrygala/status/2133941013274038377` (zitiertes Video von
  `PaPa24972/2133309862746710405`, 01:48, HLS mit Audio)
- `https://x.com/NewEarthquake/status/2134200406486184406` (eigenes Video,
  00:51, HLS ohne separate Audiospur)

Mit der unveränderten v1.0.52 im Playwright-Profil:

- Button vorhanden (in der Engagement-Leiste, auch nach X-Re-Rendern per
  Capture-Listener anklickbar). Mausklick → `onDownloadClick` → `ownPlayers`
  (`<video>` vorhanden) → `selectDownloadFile` → `showSaveFilePicker` →
  Playwright `Page.setInterceptFileChooserDialog()` beendet den Picker mit
  `AbortError` → `isCancellation` → stiller Abbruch, keine Datei.
- Mit Debug-Hook, der wie eine Umgebung **ohne nutzbare Dateiauswahl** `null`
  liefert: `[xLoader] Lade Medien 1/1 → @PaPa24972_…_1.mp4` →
  `[ERROR] Download fehlgeschlagen: HLS-Dateiauswahl benötigt einen neuen
  Klick; erneut klicken` → Toast „xLoader: 1 von 1 fehlgeschlagen:
  HLS-Dateiauswahl benötigt einen neuen Klick; erneut klicken“. Kein Download.
- Mit funktionierendem Datei-Handle (Debug-Hook mit echtem
  `FileSystemFileHandle`, OPFS) laden beide vollständig:
  - TDrygala → `@PaPa24972_2133309862746710405_1.mp4`, 12.959.353 B,
    109,05 s, 720×1280, SHA-256 `1b3c90f8d0e93e35a4c143d5b6f2ae9bea30fc6bb79904f2233d99a59946b47c`
    (HLS: 3 Varianten, 3 Audio-Einträge, 36 Video- + 36 Audiosegmente).
  - NewEarthquake → `@NewEarthquake_2134200406486184406_1.mp4`, 10.959.820 B,
    51,6 s, 964×1920, SHA-256 `4ed457a211fc193385d2f3055819b66c80e51d23c7b65fe37976ecaaf5b8eed8`
    (HLS: 4 Varianten, kein Audio, 17 Videosegmente).

**Ursache:** Der HLS-/Broadcast-Zweig in `onDownloadClick` verlangte zwingend
ein `FileSystemFileHandle` aus `showSaveFilePicker` (`HLS_PICKER_REQUIRED`).
Fehlt die API, ist die transiente Benutzeraktivierung abgelaufen oder
blockiert der Browser den Picker, ist **jedes** HLS-Video nicht ladbar. Die
beiden Beiträge selbst sind mit funktionierendem Handle einwandfrei ladbar –
kein beitragsspezifischer Medienfehler.

## 2. Zweite belegte Schwäche: mehrere HLS-Videos in einem Beitrag

`https://x.com/fz_yuiwazurai/status/2134193627106783422` (12 Medien: 3 Videos
+ 9 Bilder; DOM und `mergeDomItems`: `mp4,mp4,mp4,jpg×9`). Mit v1.0.52 und
einem Picker, der nur beim 1. Aufruf ein Handle liefert (wie die reale
transiente Aktivierung nach dem ersten Dialog):

- Video 1 (Handle): HLS 5 Varianten, 3 Audio, 3+3 Segmente → gespeichert.
- Video 2: `selectDownloadFile` → null → `HLS_PICKER_REQUIRED` → Abbruch;
  Toast „1 von 12 fehlgeschlagen …“; Medien 3–12 wurden nicht geladen
  (`break` im Fehlerpfad).

## 3. Fix in v1.0.53

- **`saveBlobDownload(parts, filename, saveAs, mime)`** (neu, vor
  `downloadHlsFile`): setzt Init- und Segmente zu einem Blob zusammen und
  speichert ihn bevorzugt per `GM_download({url: blob:…, name, saveAs})`;
  scheitert GM_download (onerror/ontimeout/Ausnahme), Klick auf ein
  `<a download>`-Element; Blob-URL wird erst danach freigegeben.
- **`downloadHlsFile(url, file, onProgress, signal, expectedExt, memoryTarget)`**:
  mit `file` unverändert Streaming in `file.createWritable()` (bevorzugt,
  speicherschonend). Ohne `file` (`memory = true`) werden Init, Video- und
  Audiosegmente in `memoryParts` gepuffert (`writeOut`), am Ende
  `finishOut()` → `saveBlobDownload`. `memoryTarget` = `{filename, saveAs}`.
  Fehler setzen `memoryParts = null`; kein Blob-Download bei Fehlern.
- **`onDownloadClick`**: HLS-Zweig und Broadcast-/TS-Zweig: `selectDownloadFile`
  → Handle vorhanden: `downloadHlsFile(..., handle, ...)`; Handle null:
  Log „Keine Dateiauswahl verfügbar — lade Medium i/N in den Speicher und
  speichere per Browser-Download.“ → `downloadHlsFile(..., null, ..., {filename, saveAs})`.
  `HLS_PICKER_REQUIRED` entfällt; der Retry-Cache bleibt nur für
  `HLS_CONTAINER_MISMATCH`.
- **`selectDownloadFile`**: `NotAllowedError` führt jetzt wie
  `SecurityError`/`NotSupportedError`/`TypeError` zu `null` (Fallback) mit
  Warnung; `AbortError` (Nutzerabbruch) wirft weiterhin und wird nicht
  überbrückt.
- Version/Metablock/Changelog/Logzeile: **1.0.53**.

### Tests

- `tests/hls-fallback.test.cjs` (neu, 5): Blob+GM_download, GM-Fehler →
  `<a download>`, TS-Blob `video/mp2t`, Segmentfehler ohne Download,
  `NotAllowedError`→null / `AbortError` wirft.
- `tests/download-flow.test.cjs`: 42 statt 41 (`NotAllowedError` in der
  Error-Liste; Test „expired second HLS picker“ auf einen Durchlauf mit
  Handle für Video 1 und Memory-Ziel für Video 2 umgestellt).
- **Gesamt 167/167 grün in 12 Dateien**, `node --check` OK.

## 4. Browser-Nachweise der Korrektur (Debug 1.0.53.1, gleicher Code + Logs)

- **TDrygala ohne Handle** (`picker` → null): HLS 3 Varianten/3 Audio, 36+36
  Segmente, `memory=true` → `GM_download(blob:)` → Playwright-Artefakt
  `18a4bfb3-…` **12.959.353 B**, SHA-256
  `1B3C90F8D0E93E35A4C143D5B6F2AE9BEA30FC6BB79904F2233D99A59946B47C` –
  **byteidentisch** mit der Handle-Datei. Log „Gespeichert:
  @PaPa24972_2133309862746710405_1.mp4“, Badge 100 %.
- **NewEarthquake ohne Handle**: 17 Segmente, `memory=true` → Artefakt
  `1b789b52-…` **10.959.820 B**, SHA-256
  `4ED457A211FC193385D2F3055819B66C80E51D23C7B65FE37976ECAAF5B8EED8` –
  byteidentisch mit der Handle-Datei.
- **fz_yuiwazurai** (Handle nur 1. Aufruf, danach null): **12/12 Medien
  gespeichert in einem Lauf**, kein Toast: Video 1 per Handle (OPFS,
  31.779.443 B, 9,38 s, 2160×3840, SHA `4a9ae0f2…`), Video 2 per Memory
  (Artefakt 20.755.314 B), Video 3 per Memory (Artefakt 34.863.257 B),
  9 JPEGs per GM_download (Artefakte 214.214–611.523 B, Signatur
  `ff d8 ff e0`).
- Die per GM_download(blob:) gespeicherten Videos erscheinen in
  `chrome://downloads` als `blob:https://x.com/…` mit Datei im
  `playwright-artifacts-*`-Ordner; Playwright vergibt UUID-Dateinamen
  (der `name`-Parameter von GM_download wird von der Playwright-Abfangung
  nicht als Dateiname übernommen).

## 5. 20 Video-Beiträge aus der regulären Timeline (/home)

Gesammelt durch Scrollen in `https://x.com/home` (40 Video-Beiträge,
scrollY bis 57.313). Getestet wurde die Debug-Kopie 1.0.53.1 (gleicher Code
wie die finale 1.0.53, nur Logs + Picker-Hook) mit **echtem
`FileSystemHandle` (OPFS)** – der Streaming-Weg. Jeder Klick wurde als
Mausklick auf den Button des Haupt-Artikels ausgeführt; Dateien anschließend
in OPFS geprüft (Größe, `ftyp`-Header, `<video>`-Metadaten:
`loadedmetadata`/Dauer/Auflösung). Zusätzlich beide gemeldeten Fälle ohne
Handle per Blob/GM_download (Abschnitt 4).

| # | Beitrag (x.com/…) | Typ | Dateien | Nachweis | Erg. |
|---|---|---|---:|---|---|
| 1 | TDrygala/status/2133941013274038377 | Video (zitiert PaPa24972/2133309862746710405) | 1 | 12.959.353 B, 109,05 s, 720×1280, SHA `1b3c90f8…`; auch ohne Handle byteidentisch | ✓ |
| 2 | NewEarthquake/status/2134200406486184406 | Video | 1 | 10.959.820 B, 51,6 s, 964×1920, SHA `4ed457a2…`; auch ohne Handle byteidentisch | ✓ |
| 3 | InsidConflict/status/2134205785697898655 | 1 Bild + 2 Videos | 3 | JPG 145.275 B 1280×720; MP4 1.928.843 B 22,91 s 720×1280; MP4 1.233.976 B 11,73 s 720×1280 | ✓ |
| 4 | InsidConflict/status/2134205401336037872 | Zitat von 2134204279858831737, 3 Videos | 3 | 770.202 B 58,92 s 432×242; 1.928.843 B 22,91 s 720×1280; 1.233.976 B 11,73 s 720×1280 | ✓ |
| 5 | InsidConflict/status/2134204279858831737 | Zitat von 2134183337631867207, 2 Videos | 2 | 1.928.843 B 22,91 s 720×1280; 1.233.976 B 11,73 s 720×1280 | ✓ |
| 6 | OERRBlog/status/2133989905017786482 | Video | 1 | 5.221.657 B, 39,07 s, 721×1200 | ✓ |
| 7 | freiformation/status/2134203393883443357 | Karussell: 5 Videos + 5 Bilder | 5 Videos (+5 Bilder per GM) | 4K 3840×2160: 22.446.444 B 7 s; 23.650.231 B 8,3 s; 12.270.449 B 3,82 s; 9.102.628 B 3,18 s; 8.573.595 B 3,06 s | ✓ |
| 8 | Conflict_Radar/status/2134198973636255864 | Video | 1 | 14.971.815 B, 26,13 s, 1920×1080 | ✓ |
| 9 | SHomburg/status/2134177829084356950 | Video | 1 | 4.651.994 B, 18,49 s, 1920×1080 | ✓ |
| 10 | LilitThyra/status/2134192075625103555 | Video | 1 | 6.597.367 B, 169,27 s, 352×624 | ✓ |
| 11 | lana231023/status/2133245576384749627 | Video (Repost) | 1 | 21.800.511 B, 179,94 s, 720×1280 | ✓ |
| 12 | DrLuetke/status/2134189921791320460 | Repost → KarlKautabak/2134186895638663280 | 1 | 203.836 B, 2,8 s, 480×852 | ✓ |
| 13 | hori_____zont/status/2134189044510937170 | Video | 1 | 1.864.076 B, 25,36 s, 1280×720 | ✓ |
| 14 | JamesOKeefeIII/status/2134188209160810682 | Video (4K) | 1 | 174.911.450 B, 71,87 s, 3840×2160 | ✓ |
| 15 | KarlKautabak/status/2134183558516220145 | Repost → Shinsho_ni/2133646646550598045 | 1 | 7.866.160 B, 76,18 s, 576×1024 | ✓ |
| 16 | Donuncutschweiz/status/2134185796018085960 | Video | 1 | 4.596.358 B, 100,72 s, 406×720 | ✓ |
| 17 | Shinsho_ni/status/2134185246602223858 | Repost/Zitat → DariaLive8/2133113823108136964 | 1 | 13.460.762 B, 25,07 s, 1080×1080 | ✓ |
| 18 | HennaCloud/status/2134180648868843959 | Video | 1 | 1.649.415 B, 15,57 s, 720×1280 | ✓ |
| 19 | Donuncutschweiz/status/2134181975376195859 | Video | 1 | 5.226.290 B, 53,6 s, 1280×720 | ✓ |
| 20 | Donuncutschweiz/status/2134180998711591135 | Video | 1 | 1.732.295 B, 41,4 s, 406×720 | ✓ |

**Gewertet: 20/20 Videobeiträge, 29 validierte Dateien (28 MP4 + 1 JPG) in
OPFS** (alle MP4 mit `00 00 00 1c 66 74 79 70 69 73 6f 36` = `ftyp isom` und
`<video>`-Metadaten OK). Dazu bei #7 fünf Begleitbilder per GM_download
(nicht einzeln validiert) und bei den gemeldeten Fällen die byteidentischen
GM_download(blob:)-Dateien. Die teilweise abweichenden Dateinamen-IDs
(#12, #15, #17; Zitate/Reposts) sind die Tweet-IDs der Medien-Quelle laut
`getTweetId`.

Hinweis #7: Der OPFS-Hook legt die Datei bereits beim Picker-Aufruf an;
`freiformation_…_1.mp4` blieb mit 0 B liegen, weil `items[0]` ein Bild ist
und xLoader das `.mp4`-Handle verwirft (Log „Dateiauswahl (.mp4) passt
nicht zum Medium“) und das Bild per GM_download lädt. Im echten Browser
wird `createWritable` vor dem Verwerfen nicht gerufen (kein Leerfile durch
xLoader); Harness-Artefakt, nicht als Datei gezählt.

### Nicht abgeschlossen – nicht als Erfolg gewertet

| Beitrag | Beobachtung |
|---|---|
| OliverJanich/status/2134206230394802464 | HLS auflösbar: 3 Varianten, 3 Audio, **1274 Video- + 1274 Audiosegmente** (63 Minuten Video); Fortschritt 2 % → 52 % in ca. 5 Min. (sequenziell ~2548 Requests). Beim anschließenden Browser-Neustart abgebrochen; OPFS-Datei 0 B. |
| Deu_Kurier/status/2134197531764572203 | 46:10 Video; Download gestartet; beim Browser-Neustart abgebrochen; Datei 0 B. |
| MarioNawfal/status/2133683914808168921 | nach 200 s Testfenster bei 33 %, dann Tab-Wechsel/Abbruch (Testfenster); Datei 0 B. |
| tomregenauer/status/2134178202213867561 | Zitat → MANOVA_Magazin__/2133955950851858858; beim Browser-Neustart abgebrochen; Datei 0 B. |

Der Playwright-Browser verlor während der Testserie alle Tabs (nur noch
`about:blank`); Ursache nicht belegt (vermutlich Ressourcenlast durch zwei
parallele Lang-Downloads mit >1000 Segmenten und mehrere 4K-Downloads).
Die betroffenen 0-Byte-Dateien wurden nicht als Erfolg gewertet und beim
Aufräumen entfernt. Diese Langläufe zeigen: sehr lange Videos sind
funktional auflösbar, aber der sequenzielle Segmentdownload dauert mehrere
Minuten und wurde im Test nicht abgeschlossen.

## 6. Regulärer Downloadweg

- **Praktisch bestätigt (dialogfreier Weg):** Ohne Datei-Handle speichert
  xLoader v1.0.53 das Video als Blob über `GM_download` (bzw. `<a download>`).
  Für TDrygala und NewEarthquake wurden reale Dateien geschrieben
  (`playwright-artifacts-1QOtUK\18a4bfb3-…` bzw. `1b789b52-…`), Größe und
  SHA-256 sind identisch mit den Handle-Downloads. In Playwright fängt der
  Server GM_download ab (UUID-Dateiname); im Tampermonkey-Normalbetrieb
  vergibt GM_download den Zielnamen.
- **Native „Speichern unter“-Dialog (`showSaveFilePicker`):** In der
  Playwright-Umgebung weiterhin nicht prüfbar. Playwright setzt
  `Page.setInterceptFileChooserDialog`; der Aufruf endet mit
  `AbortError: Intercepted by Page.setInterceptFileChooserDialog()`.
  `AbortError` wird bewusst als Nutzerabbruch behandelt (kein Fallback).
  Der Dialogweg mit Handle ist über den OPFS-Picker (echtes
  `FileSystemFileHandle`/`createWritable`) praktisch nachgewiesen, nicht
  über den nativen OS-Dialog.

## 7. Version / Dateien

- `xLoader.user.js` **v1.0.53**, **202.420 Bytes**, SHA-256
  `C9631A2A10DA1E8644523A4308015656A188375458B6996A2C5A47C150F1C913`.
- Archiv `Ausgabe/xLoader-v1.0.53.user.js` identisch. Im Playwright-Profil
  installiert (Tampermonkey „Downgrade“ von Debug 1.0.53.1 → 1.0.53);
  Logzeile „xLoader v1.0.53 aktiv — überwache article …“; Debug-Datei
  gelöscht; `__xlTest` nicht vorhanden; OPFS-Testdateien (45 `xl-*`)
  entfernt.
- Tests: **167/167 grün in 12 Dateien** (action-bar 11, button-click 7,
  dom-media 12, download-flow 42, fixes 16, hardening 23, hls-fallback 5,
  hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 18,
  watchdog 19).
- Lokaler Commit (dieser Stand), **kein Push, Tag, Release, keine
  Veröffentlichung**.

## 8. Offene Punkte

- Nativdialog in Playwright nicht bedienbar (Umgebungsgrenze); der
  dialogfreie GM_download-Weg ist bestätigt, der Handle-Streaming-Weg über
  OPFS.
- Sehr lange Videos (>1000 Segmente) sequenziell langsam; im Test nicht
  abgeschlossen (nicht gewertet). Kein Hinweis auf einen Medienfehler; die
  Playlists wurden aufgelöst und Fortschritt wurde angezeigt.
- Browser-Neustart während der Testserie (Ursache nicht belegt).
- Die 5 Begleitbilder bei freiformation wurden nicht einzeln validiert
  (Bildpfad unverändert; separate Bild-Regression in v1.0.51/1.0.52).
