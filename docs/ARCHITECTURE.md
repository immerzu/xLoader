# xLoader — Architektur und Build (Review v1.0.70)

Stand: 2026-12-23. Veröffentlicht auf `main` ist **v1.0.67** (GitHub-Tag/Release
`v1.0.67`, Greasy Fork 1.0.67); der Review-Branch `review/robustness-v1.0.68`
enthält **v1.0.70** (nicht gemerged/veröffentlicht, Agent-A-Review `67f5db5`).
Die Installation und Auto-Updates nutzen weiterhin ausschließlich die eine
eigenständige `xLoader.user.js`. Der Entwicklungsquellcode liegt in `src/`;
`build.mjs` führt ihn ohne externe Abhängigkeiten (nur Node.js-Bordmittel) wieder
zu dieser Datei zusammen — **keine Minifizierung**.

## Struktur und Versionen

- **Bis v1.0.62:** Monolithdatei mit ausgelagertem historischem Changelog im Kopf.
- **Seit v1.0.63:** 16 Module in `src/` (00–15), reproduzierbarer Build über
  `build.mjs`, Tests in 17 Dateien, Architektur/Changelog in `docs/`.
- **v1.0.67 (veröffentlicht):** 200.582 Bytes, 3.964 Zeilen, SHA-256
  `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
  225/225 Tests in 13 Dateien.
- **v1.0.68 (Review):** adaptive Aktionsleisten-/Identitäts-Guards, `video[poster]`
  als DOM-Quelle, unabhängige API-Medienquellen/Schema-Aliase, Diagnose-Leak
  (`scriptUrl`) geschlossen, Offline-Benchmark und Spielraumbegrenzungen;
  243/243 Tests in 15 Dateien.
- **v1.0.69 (Review):** R-A1–R-A4: logische Medienidentität/Dedup, Konfliktprüfung
  widersprüchlicher Identitätssignale, DOM-Merge-Dedup, adaptiver Selektor
  `article, [role="article"], [data-testid="tweet"]`; 260/260 Tests in 16 Dateien.
- **v1.0.70 (Review-Kandidat):** R-A6: kanonischer Tweet-Besitzer trennt
  verschachtelte Struktur-Wrapper von eigenständigen Alternativcontainern und
  echten Zitaten; **215.799 Bytes, 4.266 Zeilen**, SHA-256
  `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`,
  `Ausgabe/xLoader-v1.0.70.user.js` identisch; **268/268 Tests in 17 Dateien**.

## Module (`src/`, Reihenfolge = Build-Reihenfolge)

| Datei | Zeilen | Verantwortung |
|---|---:|---|
| `00-metablock.js` | 42 | Userscript-Metablock (Grants/`@connect`/`@match`), Versionskopf v1.0.70, Verweis auf Doku |
| `01-config-logging.js` | 160 | IIFE-Start, `CONFIG` inkl. `tweetSelector`, Resolver-/Retry-Parameter, CSS, Logging, Abbruch-Helfer |
| `02-network-validation.js` | 70 | Host-/Medien-Allowlists, HTTP-/Größen-/Content-Type-/Prefix-Prüfungen |
| `03-mp4-ts-hls.js` | 245 | MP4-Boxen/Init/Fragment/Audio-Muxing, TS-Validierung, HLS-Playlist-Parser |
| `04-hls-network.js` | 186 | HLS-Abruf (GM/Browser-Fetch), begrenzte Netzwerk-Retries, `hlsResolve` (Master/Audio-Override) |
| `05-hls-download.js` | 197 | Blob-Download, OPFS-Temp, `downloadHlsFallback`, `downloadHlsFile` (Handle/Streaming) |
| `06-dom-media.js` | 265 | Medien-URL-Normalisierung, DOM-Extraktion, `tweetContainerHasOwnIdentity`/`resolveTweetContainer`/`queryTweetContainers`, `elementBelongsToTweet`, Poster-/Spielerzuordnung |
| `07-x-api.js` | 606 | Cookies, GM-Requests, Live-Token, Conversation-API/Syndication, logisch dedupliziertes `apiMediaFromTweet` (beste zulässige Variante), `renderedTweetMedia` mit Identitätskonflikt-Guard, Broadcast |
| `08-cache.js` | 162 | Prefetch-Cache (TTL, Queue, Retries, Aufräumen; Grenzen 200 Cache / 500 Seen / Queue 30) |
| `09-identity.js` | 296 | `tweetIdentitySignals`/`reactTweetInfo` (konfliktsichere Relay-ID), `getHandle`, `getTweetId`, `ownStatusLinks`, `authorHandleOf`, `findConnectedTweetById`, Dateinamen-Helfer |
| `10-download-picker.js` | 341 | `selectDownloadFile` (nativer Picker/Interception), progressiver Stream in Handle, `downloadUrl` (`GM_download`) |
| `11-settings.js` | 100 | Menü, `saveAs`-Modus, Dateinamen-Template, Cache leeren |
| `12-ui-behavior.js` | 242 | Busy/Fehler-Toast, Abbruch-Popup, Fortschritts-Badge, Task-Button-Bindung, `preferFreshItems` |
| `13-media-resolver.js` | 571 | Videoquellen-Map (`master`/`variant`/`audio`), chronologischer Master-Vergleich (`startTime`/`responseEnd`/sequenz), `pickVideoSource`, `resolvePosterVideoUrls`, `originalVideoConfirmedSilent`/`missingAudio`/`silent`, `mergeDomItems` mit Medien-Dedup |
| `14-download-control.js` | 393 | `loadItemsLive`, `firstDomMediaExtension`, `onDownloadClick` (Guards → Auflösung → `missingAudio`-Prüfung → Picker → Transfer, Fehlerzählung) |
| `15-ui-init.js` | 390 | `findActionBar`, Capture-Klick, Button-Klon, IntersectionObserver, MutationObserver/Recheck, `scanInitial`, `init`; Besitzerauflösung für verschachtelte Container |

## Zentrale Robustheitspfade

- **Kanonischer Tweet-Besitzer (`resolveTweetContainer`)**: `<article>` ist immer
  eine eigene Beitragsgrenze (echte verschachtelte Zitate bleiben erhalten).
  `[role="article"]` und `[data-testid="tweet"]` sind eigenständig, wenn sie nicht
  in einem anderen Tweet-Treffer liegen oder eigene Identität besitzen
  (`data-href`, `<time>`-Statuslink, direkter Statuslink außerhalb von
  Aktionsleiste/Mediencontainer). Struktur-Wrapper ohne eigene ID gehören zum
  umgebenden Tweet. `queryTweetContainers` filtert Scan/Mutation auf kanonische
  Container; Aktionsleiste, Klick, Medien-/Spielerzuordnung, `getTweetId`,
  `findConnectedTweetById` und Broadcast nutzen denselben Besitzer.
- **Identität**: Nur numerisch validierte Status-/Relay-IDs; widersprüchliche
  Signale (`permalink.restId`, Href, `__id`, direkte ID-Felder) führen zu
  Ablehnung (`getTweetId` → `null`, `getHandle` → `unknown`, kein Button/Prefetch,
  `renderedTweetMedia` verwirft), nie zu einer geratenen ID.
- **Medien**: `apiMediaFromTweet` sammelt nichtleere Quellen unabhängig und wählt
  pro logischer Medienidentität (Video-ID/Foto-ID) eine zulässige Bestvariante
  (progressiv vor HLS, Bitrate/Auflösung); `mergeDomItems` dedupliziert direkte
  Quelle plus Poster und doppelte Poster über Media-ID/`normBase`. HLS-Master werden
  chronologisch über Live-Puffer und asynchronen Observer-Cache verglichen;
  `missingAudio`/Stille-Prüfung bleibt vor Picker/Transfer aktiv.
- **Diagnose/Sicherheit**: keine Telemetrie, nur `console` mit `[xLoader]`; Fehler
  nennen keine Script-URL/Signatur/Secrets. Allowlists/Hosts/Transferprüfungen
  unverändert; keine neuen Grants oder Abhängigkeiten.

## Build und Tests

Voraussetzung: Node.js (Bordmittel, keine npm-Pakete).

```powershell
node build.mjs          # baut xLoader.user.js aus src/
node build.mjs --check  # Exit 0 nur, wenn xLoader.user.js exakt zu src/ passt
node --check xLoader.user.js
```

`build.mjs` liest alle `src/*.js` in alphabetischer Reihenfolge, normalisiert
Zeilenenden auf LF und schreibt sie hintereinander. `tests/build.test.cjs` prüft
Version 1.0.70, Reproduzierbarkeit, Eigenständigkeit (keine Laufzeit-Imports),
16 Module und zentrale Funktionen.

Die **17 Testdateien** werden einzeln ausgeführt (`node --test tests/` startet
diese Harnesses nicht). Gesamtstand Review v1.0.70: **268/268** in 17 Dateien:
action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12,
download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
hls-sources 15, progress-badge 4, progressive-media 19, robustness 16,
robustness-002 17, robustness-003 8, watchdog 19. Zusätzlich:
`tests/benchmark-robustness.cjs` (Offline-Lastvergleich, kein Testdatei-Harness).

- `tests/robustness.test.cjs` (16 Fälle): Kompatibilitätskorpus R01–R16.
- `tests/robustness-002.test.cjs` (17): R-A1–R-A4 inkl. Kontrollen.
- `tests/robustness-003.test.cjs` (8): R-A6 Containerkombinationen/Klick/Mutation.
- `tests/diagnostics.test.cjs` (2): Diagnose ohne URL/Secret.
- `tests/fixes.test.cjs` (46): u. a. F24–F26 (`missingAudio`/Stille), F20 Relay/ID.

## Verbleibende Einschränkungen / offen [S]

- Native Speicherdialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen)
  und nativer Dialog-Gegencheck: nicht abgeschlossen; Playwright-Pfad fängt den
  Picker ab und ist kein nativer Dialogbeleg. Details `docs/ROBUSTNESS_002_A5_PRAXIS.md`.
- Browser-Gegencheck der Stille-Erkennung an echten stummen/tonspurigen Videos
  offen; die Logik ist synthetisch (F24–F26) abgesichert.
- Tiefere Realbrowser-Performance-Reihe (bisher n=3, eine Detailseite, offline
  Benchmark in `tests/benchmark-robustness.cjs`).
- Synthetische Korpusfälle (R-A1–R-A6) belegen Verträge gegen plausible
  DOM-/API-Varianten; sie behaupten keinen aktuellen Live-Ausfall auf X.
- Review-Kandidat v1.0.70 ist nicht auf `main`, nicht getaggt/veröffentlicht;
  M7-Nutzerentscheidung und M8-Freigabe stehen aus. Details `docs/CHANGELOG.md`,
  `docs/ROBUSTNESS_CHECKLIST.md`, `memory/HANDOVER_v1.0.70.md`.
