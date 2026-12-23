# xLoader — Architektur und Build (v1.0.67)

Stand: 2026-12-23. Die öffentliche Installation und Auto-Updates nutzen weiterhin
ausschließlich die eine eigenständige `xLoader.user.js`. Der Entwicklungsquellcode liegt
in `src/`; `build.mjs` führt ihn ohne externe Abhängigkeiten (nur Node.js-Bordmittel) wieder
zu dieser Datei zusammen. Der Build ist eine reine Quelltext-Zusammenführung – **keine
Minifizierung**.

## Alte und neue Struktur

**Vorher (bis v1.0.62):** eine Monolithdatei `xLoader.user.js` mit 232.940 Bytes, 4.407
Zeilen, davon Zeilen 31–652 ein historischer Changelog-Kommentar. Gesamter Code in einer
IIFE, Funktionen in historisch gewachsener Reihenfolge.

**Nachher (seit v1.0.63):** `src/` mit 16 Dateien (00–15), `build.mjs`, `docs/`, `tests/`.
`xLoader.user.js` ist das reproduzierbare Build-Ergebnis; v1.0.63 hatte 190.163 Bytes /
3.784 Zeilen (42.777 Bytes / 623 Zeilen weniger, ausschließlich durch den ausgelagerten
Changelog). v1.0.64 ergänzt die `missingAudio`-Auswertung und Stille-Erkennung.
v1.0.65 beobachtet HLS-Ressourcen zusätzlich per `PerformanceObserver`, damit Quellen
einen Puffer-Verlust überstehen. v1.0.66 führte die zuletzt gelistete/beobachtete
Master-Auswahl ein; v1.0.67 vergleicht Live-Puffer und asynchronen Observer-Cache streng
chronologisch anhand der Resource-Timing-Zeitstempel (`startTime`, `responseEnd`, stabiler
Fallback ohne Zeitstempel): **200.582 Bytes, 3.964 Zeilen**, SHA-256
`6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`; UI,
Einstellungen, Sicherheitsprüfungen und bestehende Downloadpfade bleiben unverändert.

## Module (`src/`, Reihenfolge = Build-Reihenfolge)

| Datei | Zeilen | Verantwortung |
|---|---:|---|
| `00-metablock.js` | 42 | Userscript-Metablock (Grants/`@connect`/`@match`), Versionskopf v1.0.67, Verweis auf Doku |
| `01-config-logging.js` | 160 | IIFE-Start, `CONFIG` (inkl. Resolver-/Retry-Parameter), CSS, Logging, Abbruch-Helfer |
| `02-network-validation.js` | 70 | Host-/Medien-Allowlists, HTTP-/Größen-/Content-Type-/Prefix-Prüfungen |
| `03-mp4-ts-hls.js` | 245 | MP4-Boxen/Init/Fragment/Audio-Muxing, TS-Validierung, HLS-Playlist-Parser |
| `04-hls-network.js` | 186 | HLS-Abruf (GM/Browser-Fetch), begrenzte Netzwerk-Retries, `hlsResolve` (Master/Audio-Override) |
| `05-hls-download.js` | 197 | Blob-Download, OPFS-Temp, `downloadHlsFallback`, `downloadHlsFile` (Handle/Streaming) |
| `06-dom-media.js` | 196 | Medien-URL-Normalisierung, DOM-Extraktion, `elementBelongsToTweet`, Poster-/Video-Erkennung |
| `07-x-api.js` | 509 | Cookies, GM-Requests, Live-Token, Conversation-API/Syndication, `apiMediaFromTweet`, Broadcast-Lookup |
| `08-cache.js` | 162 | Prefetch-Cache (TTL, Queue, Retries, Aufräumen) |
| `09-identity.js` | 260 | `reactTweetInfo` (Relay-Permalink/`__id`), `getHandle`, `getTweetId`, `ownStatusLinks`, `authorHandleOf`, `findConnectedTweetById`, Dateinamen-Helfer |
| `10-download-picker.js` | 341 | `selectDownloadFile` (nativer Picker/Interception), progressiver Stream in Handle, `downloadUrl` (`GM_download`) |
| `11-settings.js` | 100 | Menü, `saveAs`-Modus, Dateinamen-Template, Cache leeren |
| `12-ui-behavior.js` | 242 | Busy/Fehler-Toast, Abbruch-Popup, Fortschritts-Badge, Task-Button-Bindung, `preferFreshItems` |
| `13-media-resolver.js` | 550 | Videoquellen-Map (`master`/`variant`/`audio`), chronologischer Master-Vergleich über Live-Puffer und `PerformanceObserver`-Cache (`startTime`/`responseEnd`), `pickVideoSource`, Player-Klick, wiederholbarer `resolvePosterVideoUrls`, `originalVideoConfirmedSilent`/`missingAudio`/`silent`, `performanceHlsFromTweet`, `mergeDomItems` (inkl. `unresolved`) |
| `14-download-control.js` | 387 | `loadItemsLive`, `firstDomMediaExtension`, `onDownloadClick` (Auflösung → `missingAudio`-Prüfung → Picker → Transfer, Fehlerzählung) |
| `15-ui-init.js` | 317 | Aktionsleiste, Capture-Klick, Button-Klon, MutationObserver/Recheck, Scan, `init`, IIFE-Ende |

## Build

Voraussetzung: Node.js (Bordmittel, keine npm-Pakete).

```powershell
node build.mjs          # baut xLoader.user.js aus src/
node build.mjs --check  # Exit 0 nur, wenn xLoader.user.js exakt zu src/ passt
node --check xLoader.user.js
node tests/build.test.cjs
```

`build.mjs` liest alle `src/*.js` in alphabetischer Reihenfolge, normalisiert Zeilenenden
auf LF und schreibt sie hintereinander. Neue Module erhalten einfach eine fortlaufende
Nummer; die Reihenfolge ist durch die Dateinamen bestimmt.

## Tests

Die 13 Testdateien lesen die gebaute `xLoader.user.js` und werden einzeln ausgeführt.
`tests/build.test.cjs` prüft die Reproduzierbarkeit (`build.mjs --check`), Version 1.0.67,
Eigenständigkeit (keine Laufzeit-Imports), 16 Module und zentrale Funktionen (2 Tests).
`tests/fixes.test.cjs` enthält seit v1.0.64 zusätzlich F24 (`missingAudio` → kein Download,
sichtbarer Fehler), F25a–d (`originalVideoConfirmedSilent`) und F26a–b (Video-Variante:
bestätigt still vs. `missingAudio=true`). `tests/hls-sources.test.cjs` prüft seit v1.0.65
zusätzlich den Erhalt beobachteter Quellen nach Puffer-Verlust sowie den zuletzt
beobachteten Master. Seit v1.0.66 kommen drei Regressionen zur Auswahl erneuerter
Master-URLs hinzu (zuletzt gelistet/beobachtet gewinnt, auch ohne Observer); seit v1.0.67
vier Chronologie-Regressionen für Live-Puffer gegen asynchronen Observer-Cache,
verspätete Beobachtungen und `responseEnd`-Tiebreaker.
Gesamt: **225/225** in 13 Dateien (v1.0.64: 216).

## Entfernter/verschobener Code

- Historischer Changelog (622 Zeilen Kommentar) aus dem Skriptkopf nach
  `docs/CHANGELOG.md` verschoben; im Skript bleibt nur ein kurzer Kopf mit Verweis.
- Keine Funktionen entfernt; kein Code minifiziert. Bereits in v1.0.62 entfernt wurden der
  frühe Picker-Pfad und `pickerRejected`.
- Doppelte JS-Nutzlast durch die Zusammenführung entsteht nicht: der Build enthält jede
  Funktion genau einmal.

## Verbleibende Einschränkungen

- HLS-Master-URLs liefert X-Web weiterhin erst beim Abspielen; der Resolver braucht einen
  startbaren X-Player (15 s Budget, 3 Versuche) und meldet sonst sichtbar „Videoquelle nicht
  auflösbar“ statt still zu überspringen. Der `PerformanceObserver` puffert die ab Skriptstart
  beobachteten Quellen (maximal 240 Media-IDs) über einen Resource-Timing-Puffer-Verlust
  hinweg; ohne vorherige Beobachtung (z. B. Skript erst nach laufendem Player gestartet)
  bleibt der Puffer die einzige Quelle.
- Die Relay-Identität hängt an `__reactFiber$`/`memoizedProps.tweet`; bei X-Änderungen greift
  die Link-Heuristik als Fallback.
- Die vollständige native Dialogmatrix (Chrome + Yandex, 30 neue Beiträge, 10 Wiederholungen)
  ist mit v1.0.67 nicht abgeschlossen; praktisch belegt sind die fünf gemeldeten Beiträge im
  Playwright-Profil (v1.0.62/v1.0.63), die beiden Beiträge `DrLuetke/2135619419560693859`
  und `sch79258/2135442852725375055` mit v1.0.65 im Playwright-Downloadpfad (inkl.
  Puffer-Verlust-Test), mit v1.0.66/67 erneut `DrLuetke` bei erneuertem Master (alte
  ungültige plus neue gültige URL im Puffer) und `sch79258` nach Puffer-Verlust, native
  Dialoge mit v1.0.60/61 in Chrome/Yandex-Profilkopien und der vorhandene Nutzerklick-Beleg
  mit v1.0.64. Die Stille-Erkennung stützt
  sich auf Chrome/Chromium-Zähler und ist synthetisch per F25/F26 abgesichert; ein realer
  Browser-Gegencheck an stummen und tonspurigen Videos steht aus [S].
