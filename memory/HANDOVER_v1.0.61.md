# HANDOVER v1.0.61 — DOM-Re-Render während des Speichern-Dialogs: Medienauflösung leer

Stand: 2026-12-23. **Lokale, geprüfte Fassung; nicht veröffentlicht, kein Commit, kein Push,
kein Tag, kein Release, kein Greasy-Fork-Sync.** Veröffentlicht bleibt **v1.0.58**
(Commit `85c3ac8`, Tag/Release `v1.0.58`, Greasy Fork 1.0.58). v1.0.59/v1.0.60 liegen
uncommittet auf `review/v1.0.59`; v1.0.61 baut darauf auf (uncommittet).

- Arbeitsdatei: `xLoader.user.js`, `@version 1.0.61`, **226.701 Bytes**, SHA-256
  `9B1E81E59F3F7F544D3A3A4D47F4ADF405E643695580FC6FD3E580FAA3E99388`.
  Archiv `Ausgabe/xLoader-v1.0.61.user.js` byteidentisch.

## 1. Gemeldete Fälle (2026-12-23)

- `M3G3MIKEQ__17/status/2135230258609590488`, `maikpi70/status/2135584240666550771`,
  `europa/status/2135461259642282060`, u. a.: Datei wird im nativen Speichern-Dialog
  angelegt, bleibt aber **0 Bytes**; Fehlermeldung des Nutzers (Yandex):
  `xLoader: Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)`.
- `MarkelGerald/status/2135593619998363856` funktionierte im selben Browser
  (27.523.993 B). Der Fehler ist also nicht bei jedem Video reproduzierbar.
- In `E:\Downloads\!rar` lagen die 0-Byte-Dateien des Nutzers (u. a.
  `@europa_2135461259642282060_1.mp4`, `@M3G3MIKEQ__17_…mp4`, `@maikpi70_…mp4`);
  nicht angefasst.

## 2. Analyse

- Die gemeldeten Videos sind HLS-Videos mit Poster in `div[role=group][aria-label="Video"]`.
  Die Medien-ID des Posters stimmt mit der HLS-Playlist überein (z. B. Europa:
  `amplify_video_thumb/2135430616975888384` ↔ `…/amplify_video/2135430616975888384/pl/…`).
- Im Playwright-Browser (Picker wird abgefangen → Browser-Download-Fallback) werden
  Europa (284 s, `Gespeichert`), M3G3MIKEQ und maikpi70 vollständig geladen.
- Im externen Chrome bzw. Yandex mit **Kopie des Yandex-Profils** (v1.0.60, gleicher
  Yandex-Build 26.12.1.2498) wurden M3G3MIKEQ vollständig geladen (1.009.326 B, H.264+AAC,
  Decode 0) — mit simuliertem wie mit echtem Dialog-Input. Ein pauschales
  Yandex-/Handle-/Schreibpfad-Problem liegt daher nicht vor.
- **Reproduktion im Playwright-Browser (Debug-Picker mit 6 s Verzögerung, OPFS-Handle):**
  Wird `performance.clearResourceTimings()` aufgerufen und der `<article>` während der
  6 s durch einen Klon ersetzt (der geklickte Knoten ist danach `isConnected=false`),
  loggt xLoader v1.0.60 exakt:
  `Keine Medien für Tweet 2135461259642282060 gefunden (Cache + API + DOM). API-Status: 404`
  und zeigt `xLoader: Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)`.
- **Ursache:** X kann den `<article>` während des nativen Speichern-Dialogs oder beim
  Nachladen neu rendern. xLoader arbeitete nach dem Dialog mit dem beim Klick übergebenen,
  inzwischen abgehängten Knoten weiter. `resolvePosterVideoUrls` überspringt Poster mit
  `!posterEl.isConnected` → keine Targets → `resolved = {}` → `items = []` → Fehlermeldung;
  die bereits angelegte Datei bleibt 0 Bytes. Beim funktionierenden MarkelGerald-Fall war
  der Artikel offenbar noch verbunden bzw. die Quelle bereits im Performance-Puffer.

## 3. Korrektur (allgemein)

- Neu `findConnectedTweetById(tweetId)`: sucht den aktuellen, verbundenen Artikel über
  `getTweetId(el) === tweetId`; bevorzugt einen Artikel mit Medien-Element.
- `onDownloadClick` bindet vor `mergeDomItems` neu: Ist der geklickte Knoten nicht mehr
  verbunden oder sein Medien-Element nicht mehr verbunden/fehlt, wird der frische Artikel
  über die bereits ermittelte Tweet-ID gesucht und für `mergeDomItems` (Medienauflösung,
  Player-Start, Download) verwendet. Log: `Artikel nach DOM-Update neu gebunden (<id>).`
- Version **1.0.61** in Metablock, Changelog-Kopf und Init-Log; keine weiteren Eingriffe.

## 4. Tests

- `node --check xLoader.user.js` OK.
- **199/199** Subtests in 12 Dateien, 0 Fehler (Node.js v26.12.1); fixes 32→34:
  - `F18` findConnectedTweetById: abgehängter Artikel → verbundener frischer Artikel mit Medium.
  - `F19` onDownloadClick: abgehängter Artikel → `mergeDomItems` erhält den frischen Artikel.
- `tests/download-flow.test.cjs`: Fixture um die neuen Stubs `findMediaElement` und
  `findConnectedTweetById` ergänzt (49/49 grün).
- Gegenprobe: F18/F19 gegen v1.0.60 nicht vorhanden/rot; ohne `ownStatusLinks`-Fix wären
  F14a/c, F15b, F17 rot (vgl. HANDOVER v1.0.60).

## 5. Praktische Prüfung

- **Playwright-Profil** (Tampermonkey 5.5.1): v1.0.61 installiert (Dashboard/Startlog
  `xLoader v1.0.61 aktiv`), zuvor verwendete Debug-Fassung 1.0.61.1 entfernt. Europa
  (finale v1.0.61, Browser-Download-Fallback): `Lade Medien 1/1 → @europa_2135461259642282060_1.mp4`
  → `Gespeichert`.
- **Debug-Re-Render-Test (v1.0.61.1-debug, nur Testfassung):** `performance` geleert,
  Picker 6 s simuliert, Artikel durch Klon ersetzt → Log
  `Artikel nach DOM-Update neu gebunden (2135461259642282060).` Die Neubindung greift.
  **Grenze:** Der künstliche `cloneNode(true)`-Artikel hat keine React-Fiber/Handler; der
  Player startet darin nicht, sodass der Test danach erwartungsgemäß leer bleibt. Ein
  echter, von X neu gerenderter React-Artikel mit funktionierenden Handlern wurde nicht
  ausgelöst; der vollständige Download nach echtem X-Re-Render bleibt [S]. Der Merge-Pfad
  selbst ist mit F19 und dem normalen Europa-Download belegt.
- **Nicht reproduziert / offen:** Warum genau der Nutzer-Yandex bei einigen Videos den
  Artikel neu rendert und bei MarkelGerald nicht, ist nicht direkt belegt (keine
  Konsolenlogs aus dem Nutzer-Yandex). Die gemeldete Fehlermeldung ist mit dem
  Re-Render-Szenario exakt reproduziert; weitere Ursachen (z. B. leere Medienauflösung aus
  anderen Gründen) sind nicht ausgeschlossen und bräuchten bei Fortbestehen die
  xLoader-Konsolenzeilen `Lade Medien …`, `Keine Medien …`, `Artikel nach DOM-Update …`.

## 6. Offen / nicht angefasst

- **Keine Veröffentlichung:** kein Commit/Push/Tag/Release/GF. v1.0.61 liegt in
  `xLoader.user.js`, `Ausgabe/xLoader-v1.0.61.user.js` und ist im Playwright-Profil
  installiert. Der Nutzer muss v1.0.61 in seinem Yandex selbst importieren
  (`Ausgabe\xLoader-v1.0.61.user.js`); der Agent hat den Nutzer-Yandex nicht verändert.
- Debug-Fassungen `Ausgabe/xLoader-v1.0.60-dbg.user.js`, `xLoader-v1.0.61-dbg.user.js`
  sind entfernt. Testartefakte/Logs unter `Ausgabe/dl-test-v1.0.60/` (gitignored).
- Der Nutzer-Yandex wurde für die Tests mit Erlaubnis geschlossen; die eigenen
  Test-Profile (Chrome/Yandex-Kopien) lagen in `%TEMP%\opencode` und wurden gelöscht.
  `E:\Downloads\!rar` wurde nicht verändert (außer eigenen Testdateien, die in den
  Testordner verschoben wurden); die 0-Byte-Nutzerdateien sind unangetastet.
- `xcodex-costs.user.js` unberührt.
