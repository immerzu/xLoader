# HANDOVER v1.0.62 — strukturelle Medienauflösung, Identität, Audio, keine leeren Dateien

Stand: 2026-12-23. Lokal/Review-Branch `review/v1.0.59`, nicht veröffentlicht. Veröffentlicht bleibt v1.0.58.

- Arbeitsdatei: `xLoader.user.js`, `@version 1.0.62`, **232.940 Bytes**, 4.407 Zeilen,
  SHA-256 `731884D097FBC5D707C24C5B0306D1658AFC904458FDFCC71A9741B31419E9E9`.
  Archiv `Ausgabe/xLoader-v1.0.62.user.js` byteidentisch.

## Umgesetzte strukturelle Änderungen (Auftrag XL-FIX-062)

- **A01 Identität (`reactTweetInfo`)**: Tweet-ID und Handle kommen primär aus dem X-Web-Relay-
  Fragment (`memoizedProps.tweet.permalink.restId/href`, sonst dekodiertes `__id`). Die
  Link-Heuristik (`ownStatusLinks`/`authorHandleOf`/Status-Link-Mehrheit) bleibt Fallback
  für alte DOM-Varianten. Vorteil bei Reposts, Zitaten, Selbstzitaten, Antworten und
  verschachtelten Artikeln.
- **A02 Medienauflösung (`resolvePosterVideoUrls`)**: arbeitet mit Tweet-/Media-ID statt
  einem einzelnen DOM-Knoten. Pro Runde wird der aktuelle verbundene Artikel über
  `findConnectedTweetById` gesucht, Poster/Video/Player neu bestimmt, der Player gestartet
  und der Performance-Buffer bis `videoResolveDeadlineMs` (15 s) gepollt; bis zu
  `videoResolveAttempts` (3) Klicks im Abstand `videoResolveRetryClickMs` (3,5 s).
  Abbrüche werden weitergeworfen; Fehler werden geloggt (kein stilles catch mehr).
- **A03 Audio/Quellen (`collectVideoSourcesMap`, `pickVideoSource`, `hlsResolve`)**:
  Audio-Playlist `/pl/mp4a/...` wird erfasst. Ohne Master wird Video-Variante + Audio-
  Variante kombiniert (`audioUrl` bis `downloadHlsFile`/`downloadHlsFallback`/`hlsResolve`);
  Video-Variante ohne Tonspur ist nur letzter Notnagel nach vollem Zeitbudget.
- **A03 Vollständigkeit (`mergeDomItems`)**: unaufgelöste Videoposter werden nicht still
  übersprungen, sondern nicht-enumerierbar als `items.unresolved` markiert; `onDownloadClick`
  zählt sie als Fehler und meldet sie sichtbar (`N von M fehlgeschlagen: Videoquelle nicht
  auflösbar`). Direkte DOM-`.m3u8`-Quellen werden weiter als HLS-Video behandelt.
- **A03/A04 keine leeren Dateien**: Der frühe Speichern-Dialog vor der Medienauflösung ist
  entfernt. Der Picker wird erst nach `loadItemsLive`/`mergeDomItems` versucht (nur wenn die
  User Activation noch aktiv ist), sonst greift der bestehende OPFS/GM_download-Fallback.
  Damit hinterlässt ein Auflösungsfehler keine 0-Byte-Datei mehr.
- **A04 Netzwerk**: `hlsFetch` wiederholt vorübergehende Netzwerk-/Timeout-/5xx-/429-Fehler
  begrenzt (`CONFIG.networkRetries = 2`, Backoff 400/800 ms), 4xx (außer 429) und
  Zugriffssperren nicht.
- **Player-Start**: Video wird vor dem Play-Klick stummgeschaltet; laufende Videos werden
  nicht erneut geklickt.

## Tests

- `node --check xLoader.user.js` OK.
- **207/207** Tests in 12 Dateien, 0 Fehler: action-bar 11, button-click 7, dom-media 12,
  download-flow 49, fixes 39, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 6,
  progress-badge 4, progressive-media 19, watchdog 19.
- Neue/angepasste Regressionen: F20a–c (Relay-Identität), F21 (Re-Render während der
  Auflösung → frischer Artikel, Quelle gefunden), F23 (unaufgelöster Poster → sichtbarer
  Fehler), HLS-Audio-Kombination (`hls-sources`, `hls-fallback` inkl. `hlsResolve` mit
  `audioUrl`), begrenzter Netzwerk-Retry (`hls-fallback`), `mergeDomItems.unresolved`
  (`progressive-media`), kein früher Picker (`download-flow`-Erwartungen umgestellt).

## Praxis

- Im Playwright-Profil (v1.0.62 installiert): alle fünf gemeldeten Beiträge laden vollständig
  und melden `Gespeichert`:
  `Stephen_1Q/2135096010632568994` (`@Stephen_1Q_…_1.mp4`),
  `lana231023/2135248231663579536` (`@lana231023_…_1.mp4`),
  `europa/2135461259642282060` (`@europa_…_1.mp4`),
  `M3G3MIKEQ__17/2135230258609590488` (`@M3G3MIKEQ__17_…_1.mp4`),
  `maikpi70/2135584240666550771` (`@maikpi70_…_1.mp4`).
- Native Speicherdialoge wurden in dieser Sitzung mit v1.0.60/61 in Chrome for Testing und
  einer Yandex-Profilkopie (26.12.1.2498) praktisch belegt (M3G3MIKEQ 1.009.326 B,
  H.264+AAC, Decode 0; Europa mit v1.0.61 `Gespeichert`). Ein vollständiger nativer
  Dialoglauf mit v1.0.62 in Chrome **und** Yandex, 30 neue Beiträge und 10 Wiederholungen
  unter veränderten Bedingungen wurden **nicht abgeschlossen**. Die 0-Byte-Fehlerursache
  (DOM-Re-Render/fehlende Quelle vor Picker) ist strukturell beseitigt; die vollständige
  Testmatrix bleibt offen und muss vor einer Veröffentlichung nachgeholt werden. [S]
- Nutzer-Yandex und `E:\Downloads\!rar` (0-Byte-Nutzerdateien) unangetastet; Testkopien in
  `%TEMP%\opencode` wurden gelöscht. Debug-Dateien entfernt.

## Grenzen

- `resolvePosterVideoUrls` benötigt weiterhin einen startbaren X-Player für HLS-Quellen;
  direkte HLS-Playlists im DOM/Netzwerk werden erkannt, X-Web liefert die Master-URL aber
  erst beim Abspielen. Ohne Player (z. B. externe Zugriffsbeschränkung) bleibt die Quelle
  unaufgelöst und wird sichtbar als Fehler gemeldet.
- Die Relay-Identität ist an die X-Web-Fiber-Struktur (`__reactFiber$`, `memoizedProps.tweet`)
  gebunden; Änderungen seitens X fallen auf die Link-Heuristik zurück.
- Kein Commit/Push/Tag/Release/GF in diesem Schritt (erfolgt auf ausdrückliche Freigabe).
