# xLoader – Robustheit M1: Baseline, Abhängigkeiten und Messprotokoll

Stand: 2026-12-23. Branch `review/robustness-v1.0.68`; Basis
`2178b0e840ae7413e4ab2850842216b662823e7b`; Produktversion 1.0.67.
Keine Codeänderung in M1.

## 1. Baseline (unverändert)

- `node build.mjs --check`: `Build OK: 16 Module, 200582 Bytes, 3964 Zeilen`.
- `node --check xLoader.user.js`: Exit 0.
- Alle 13 Testdateien: **225/225 bestanden, 0 Fehler** (Node.js v26.12.1).
  action-bar 11, build 2, button-click 7, dom-media 12, download-flow 49,
  fixes 46, hardening 23, hls-fallback 13, hls-fragment 5, hls-sources 15,
  progress-badge 4, progressive-media 19, watchdog 19.
- SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`;
  `xLoader.user.js` = `Ausgabe/xLoader-v1.0.67.user.js` = GitHub-Release-Asset.
- Vorhandene Archive v1.0.65–v1.0.67; `Ausgabe/xLoader-v1.0.68.user.js` fehlt;
  Tag v1.0.68 fehlt. Zielversion **1.0.68** ist frei.
- GitHub: `main`/Release bleiben unberührt; 0 Actions-Workflows im Repository.

## 2. Abhängigkeits- und Ausfallmatrix

Priorität: **H** = Kernfunktion/Identität/Sicherheit, **M** = wichtiger Fallback,
**N** = bekannte Nische mit dokumentierter Grenze. „Heute“ beschreibt v1.0.67.

| ID | Bereich / Fundstelle | X-Abhängigkeit und erwartetes Signal | Heutiger Fallback | Verhalten bei Ausfall | Abdeckung | Prio |
|---|---|---|---|---|---|---:|---:|
| D01 | Beitragserkennung `src/01-config-logging.js`, `06`, `09`, `15` | `article`, `div[role=article]`, `data-href`, Statuslinks, Medien-Indikator | Status-/Relay-Links; Rechecks; Medienarten | Ohne `article` kein Button; ohne Medienmerkmal Recheck bis 3× | action-bar/dom/fixes | H |
| D02 | Aktionsleiste `src/15-ui-init.js:findActionBar` | `div[role=group]`, Label mit Zahlen, `data-engagement-action`, Positions-Fallback | letzte Gruppe mit ≥2 Buttons; Marker-Elterncontainer | Kann Gruppe eines eingebetteten Artikels oder falsche Gruppe wählen, wenn Struktur leicht abweicht | action-bar 11 | H |
| D03 | Button-Klon/Capture `src/15-ui-init.js`, `12-ui-behavior.js` | Quell-Button, SVG, Wrapper, Klick-Capture auf `document` | letzter Einzelbutton-Wrapper, sonst erster Button; keine direkten Listener | Ohne passenden Button kein Klon; geklonte Buttons bleiben über Capture klickbar | button-click, progress-badge, fixes F2 | H |
| D04 | Beitrags-ID `src/09-identity.js` | Relay-Fiber `__reactFiber$`/`memoizedProps.tweet`/`permalink.restId`; Statuslinks; `data-href` | Medienlink, Host-`data-href`, Zeitstempel, Link-Mehrheit | **Bekannte HärteLücke:** letzter Fallback liefert `String(Date.now())` statt kontrollierter Ablehnung | fixes F7/F11/F13–F16/F20 | H |
| D05 | Autor/Handle `src/09-identity.js` | Relay-Permalink-Handle, `/handle/status/<id>`, Profil-Link mit Avatar | `authorHandleOf`; `data-href`; `unknown` | Falscher/unbekannter Handle möglich, ID bleibt gültig | fixes F1/F11/F14/F15/F17 | M |
| D06 | DOM-Medien `src/06-dom-media.js`, `02-network-validation.js` | `img/video/source`, `src/srcset/currentSrc`, alte `data-testid`-Container | sichtbare DOM-URLs, Normalisierung, Allowlist | **HärteLücke:** `video[poster]` wird nur indirekt über separates Poster-`<img>` erfasst; fehlt es, bleibt die DOM-Quelle leer | dom-media, progressive-media | H |
| D07 | Medien-Allowlist `src/02-network-validation.js`, `06` | HTTPS, `pbs.twimg.com`-Medienpfade, `video.twimg.com`, erlaubte Broadcast-Hosts | strenge URL-/Prefix-/Content-Type-/Größenprüfung | Fremde/ungültige Medien werden verworfen; Sicherheitsregression wäre kritisch | hardening H1–H7, dom-media | H |
| D08 | Metadatenquellen `src/07-x-api.js`, `14-download-control.js` | Syndication `tweet-result` (heute 403) und Legacy-Conversation-API (heute 404) | Live-Token-Retry nur 401/403; Syndication-Fallback; DOM/React/Performance | Kein Retry bei 404/429, sichtbarer Fehler; bekannte Ausfälle sind Altstand, nicht neu live zu prüfen | fixes F8/F9/F20, progressive-media | H |
| D09 | API-Antwortschema `src/07-x-api.js` | `legacy.extended_entities.media`, `mediaDetails`, `entities.media`, `media/video_info/variants`, Cards | rekursive Objektsammlung, `unwrapTweetResult`, Card-Bindings | Unbekanntes Schema liefert leere Medien; teils nur Log, kein eigenes Fehlerbild | progressive-media, hls-sources, fixes | H |
| D10 | React-gerenderte Medien `src/07-x-api.js:renderedTweetMedia`, `13:reactTweetInfo` | Fiber-Key beginnt `__reactFiber$`; `memoizedProps.tweet`; ID am Tweet | leer + DOM/Performance/API-Fallback | Unbekannter Fiber-Aufbau verliert nur den Schnellpfad | fixes F20, progressive-media | M |
| D11 | Player/HLS-Quellen `src/13-media-resolver.js` | `/pl/<id>.m3u8`, `/pl/avc1/...`, `/pl/mp4a/...`, progressive `/vid/...`, `/tweet_video/` | Play-Button, Polling 15 s, 3 Klicks, Audio-Kombination, Progressiv-Fallback | Sichtbarer Fehler `Videoquelle nicht aufgelöst`; kein 0-Byte-Download | fixes F12/F21/F23/F26, hls-sources, hls-fallback | H |
| D12 | HLS-Validierung/Muxing `src/03-mp4-ts-hls.js`, `04`, `05` | fMP4-Boxen, Init/Track-IDs, monotone Zeit, vollständiges ENDLIST, kein GAP/Discontinuity/Key | Validierer und Fehler statt Speichern | Unvollständige/ungültige Medien werden abgelehnt; kein Fallback auf schwächere Prüfung | hardening H2–H4, hls-fragment, hls-fallback | H |
| D13 | HLS-Chronologie/Cache `src/13-media-resolver.js` | Resource-Timing `startTime`/`responseEnd`; 250er-Puffer; Observer max. 240 IDs, 1000 Order-Schlüssel | Live-Puffer + persistenter Observer-Cache, chronologischer Vergleich | Ältere verspätete Beobachtung kann neuere Quelle nicht verdrängen | hls-sources 15 | H |
| D14 | Audio-/Stille-Prüfung `src/13`, `14` | getrennte Audio-Playlist; `webkitAudioDecodedByteCount`, `webkitVideoDecodedByteCount`, `audioTracks`/`mozHasAudio` | Variante+Audio, `missingAudio`, bestätigte Stille | Ohne Audioquelle kein Download/Erfolg; bestätigt stumme Originale bleiben zulässig | fixes F24–F26, hls-fallback | H |
| D15 | Dateiauswahl `src/10-download-picker.js` | `showSaveFilePicker`, User Activation, Interception-Meldung | Browser-Download/OPFS/GM_download; Abbruch markiert | Abbruch bleibt Abbruch; abgefangener Picker fällt zurück | download-flow, hls-fallback, Chat-Fix | H |
| D16 | Transfer/Dateiprüfung `src/10`, `05`, `02` | GM-Stream/GM_download, Header, Gesamtgröße, Media-Prefix | Größen-/Content-Type-/Signaturprüfung, Watchdog, Abort-Cleanup | Unvollständige/ungültige Dateien werden nicht als Erfolg übernommen | download-flow, hardening H1/H5, watchdog | H |
| D17 | Cache/Last `src/08-cache.js`, `11-settings.js`, `13` | API-URLs temporär; TTL 5 min, parallel 3, Queue 30, Cache 200, Seen 500, Retries 2 | Prune/Generation/Queue; Cache-Leeren stoppt Retry-Timer | Begrenzte Last; kein unbegrenztes Nachladen | hardening H7, fixes F3/F4, hls-fallback Retry | H |
| D18 | DOM-Lebenszyklus `src/15-ui-init.js`, `09:findConnectedTweetById`, `12` | Re-Render/Entfernen/Recycling, MutationObserver, IntersectionObserver | Neubindung, Capture-Listener, Unobserve, Task-Umbenennung | Abgehängter Artikel kann Quellen leer machen; Rebind/Unresolved-Fehler vorhanden | fixes F2/F10/F18/F19/F21/F23, download-flow | H |
| D19 | Broadcasts `src/07-x-api.js`, `14`, `README` | `pscp.tv`/Broadcast-API, Replay-HLS/TS | Broadcast-Lookup, HLS/TS-Validierung | Eigene Fehler; Live-Abdeckung begrenzt | hls-fallback, hardening (teilweise) | N |
| D20 | UI/Nebenwirkungen `src/12`, CSS `01`, `15` | X-Buttonklassen, SVG, aria, Toast/Popup, Fortschrittsbadge | geklonter Button, eigenes Icon, textbasierte Fehler, Abbruchdialog | Kein Eingriff in native Aktionen außerhalb des geklonten Buttons; UI-Tests/Playwright | progress-badge, button-click, Playwright | M |

## 3. Priorisierte M2-Hypothesen (vor jeder Implementierung rot zu prüfen)

1. **D02:** Eingebetteter Artikel mit Engagement-Gruppe wird von `findActionBar()` des
   äußeren Artikels gewählt; Marker mit zusätzlichem Zwischen-Wrapper werden nicht gefunden.
2. **D04:** Artikel mit Medien, aber ohne verwertbare ID erhält einen `Date.now()`-Button
   und kann einen Download mit erfundener ID auslösen.
3. **D06:** `<video poster="…">` ohne separates Poster-`<img>` liefert `extractDomMedia()`
   leer und verliert die Videoquelle im DOM-Fallback.
4. **D09:** Kleine Schemavarianten (`media_details`, `legacy.id`, Varianten-`contentType`)
   werden heute nicht erkannt, obwohl die Daten fachlich vollständig sind.
5. **D11/13/14/16:** vor allem Kontroll-/Negativfälle: fremde Medien, beschädigte/leere
   Antworten, alte/verspätete HLS-Quellen, fehlende Audioquelle, Abbruch/Teilantwort.

## 4. Messprotokoll und Akzeptanzgrenzen (vor M2/M5 festgelegt)

Umgebung: Windows, Node.js v26.12.1, gleicher Arbeitsbaum/Rechner, Playwright-MCP-Profil
nur einmalige Instanz gemäß Browserregeln. Jede Messung verwendet denselben Fixture-Korpus
für Baseline v1.0.67 und Kandidat; keine großen Medien im Projekt.

### 4.1 Deterministische Offline-Messungen

- Je Szenario 5 Aufwärmläufe, danach 15 Messläufe; Median und p95 ausgeben.
- Szenarien: `collectVideoSourcesMap` mit 250 Resource-Einträgen (200 Aufrufe),
  `findActionBar` mit 10 Gruppen (1.000 Aufrufe), `getTweetId` (5.000 Aufrufe),
  Cache-Pruning mit 10.000/500 Einträgen, Observer-Aufnahme von 5.000 Ressourcen.
- Akzeptanz: Median des Kandidaten ≤ `max(2 × Baseline-Median, Baseline-Median + 5 ms)`;
  p95 ≤ `max(2 × Baseline-p95, Baseline-p95 + 10 ms)`. Begründung: kleine Konstanten-
  overheads sind auf dieser Auflösung sonst Rauschen; relevante Regressionen (neue
  Vollscans/Schleifen pro Ereignis) überschreiten die Schwelle deutlich.
- Speichergrenzen: `mediaCache ≤ 200`, `prefetchSeen ≤ 500`, Queue-Kapazität 30,
  Observer-Quellen ≤ 240 Media-IDs, Order-Schlüssel ≤ 1000, Retry ≤ 2. Diese Grenzen
  dürfen nicht erhöht werden; gemessene Map-/Set-Größen werden berichtet.
- Funktionale Erwartung: gleiche oder höhere Trefferquote im Kompatibilitätskorpus;
  jeder nicht sicher zuordenbare Fall endet ohne fremde/ungültige Datei.

### 4.2 Playwright-Praxismessungen (später M5/M6)

- Ein eigenes Playwright-Profil; vorher eine Haupt-Chrome-Instanz prüfen; keine parallele
  Instanz, kein Yandex-/Nutzerprofil.
- Szenarien: Kaltnavigation auf Detailseite, Warm-Reload/Wiederholung, Timeline mit
  Scroll/Re-Render. Erfasst werden Zeit bis Download-Button, Klick bis Dateiauswahl bzw.
  Downloadstart, sichtbare Netzwerkrequests, Buttonanzahl pro Beitrag, Cache-/Observer-
  Größen und `Performance.getMetrics` (`JSHeapUsedSize`) vor/nach Last.
- Akzeptanz: exakt ein Button pro geeignetem Beitrag; keine Requests außerhalb der
  dokumentierten Quellen; Zeit/Heap-Median nicht über `max(1,25 × Baseline, Baseline + 50 ms)`
  bzw. Heap nicht über `max(1,25 × Baseline, Baseline + 15 MB)`; sichtbare Fehler statt
  falscher Dateien. Native Dialoge und Stille-Gegencheck bleiben getrennt und werden nur
  als tatsächlich durchgeführt als bestanden markiert.

## 5. M1-Ergebnis

- C01.1–C01.5 erfüllt; keine Produktcode- oder Versionsänderung.
- Nächster Schritt M2: die Hypothesen als positive/negative Fixtures gegen v1.0.67
  reproduzieren, rot dokumentieren und erst danach in M3/M4 beheben.
