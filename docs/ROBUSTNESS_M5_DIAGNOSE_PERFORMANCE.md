# xLoader – Robustheit M5: Diagnose, Last und Sicherheit

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`. Produktversion noch 1.0.67.

## 1. Diagnose/Fehlerursachen ohne Secrets/Telemetrie

- Einziger Ausgabekanal bleibt `console` mit Präfix `[xLoader]` (`src/01-config-logging.js`);
  keine externe Telemetrie, keine neuen Requests/Hosts/Grants.
- **Befund D01 (Leak):** `fetchLiveBearerToken` warf `'kein Token in ' + scriptUrl` und legte
  damit Script-URL inkl. Query/Signatur in Fehlertext/Log. Fix in `src/07-x-api.js`:
  `'kein Token im geladenen Script'`.
- Neuer Test `tests/diagnostics.test.cjs`: **D01 gegen Baseline rot**, gegen Kandidat grün.
  D02 (Kontrollfall) war bereits grün: API 401, Live-Token-Retry-Fehler und
  Syndication 403 bleiben getrennt sichtbar; Logs enthalten weder Cookie noch Secret,
  Bearer-Wert noch `https://`-URL. Baseline: 1/2, Kandidat: 2/2.

| Ursache | Erkennung/Diagnose | Keine Inhalte |
|---|---|---|
| Beitrag unklar | `Beitrags-ID nicht erkennbar` (Warnung bei `processTweet`/Klick, M3) | nur Text, keine DOM-Dumps |
| Quelle fehlt | `Keine Medien für Tweet <id> gefunden (Cache + API + DOM, unaufgelöst: n). API-Status: <status>` | Tweet-/Medien-IDs |
| Antwortformat geändert | `API JSON-Parse-Fehler` / `Syndication JSON-Parse-Fehler` / `Broadcast: Antwort unlesbar` | keine Rohantwort |
| Quelle abgelaufen | `Rendere/Videoquelle vor Medienauflösung aktualisiert` bzw. `Frische Timeline-Metadaten nicht verfügbar; verwende vorgeladene Quelle.` | keine signierte URL |
| Audio fehlt | `Audiospur nicht aufgelöst (nur Videovariante)` + `missingAudio`-Abbruch; bestätigte Stille separat (`Originalvideo ohne Tonspur (bestätigt still)`) | nur Medien-ID/Index |
| Transfer scheitert | `Download unvollständig`, `Download fehlgeschlagen: <klassifizierter Fehler>`, `Rate-Limit (429)`, `Zugriff verweigert (401/403)` | Validatormeldungen statt URL |
| Nutzerabbruch | `isCancellation`/`downloadAbortError` beendet ohne Fehler-Toast | kein Log mit Token |

## 2. Offline-Performancevergleich (M1-Protokoll)

- Werkzeug: `tests/benchmark-robustness.cjs`; Aufruf
  `node tests/benchmark-robustness.cjs <baseline-v1.0.67.user.js> xLoader.user.js`.
- Umgebung: Windows, Node v26.12.1, identischer Arbeitsbaum; je Szenario 5 Aufwärmläufe,
  15 Messläufe; Median/p95 in ms. Baseline = unveränderte v1.0.67 (`6CAF5E2A…AAA2`).
- Akzeptanz (M1): Median Kandidat ≤ `max(2×Baseline, Baseline+5 ms)`; p95 ≤
  `max(2×Baseline, Baseline+10 ms)`.

Repräsentative Serie (`m5-perf-run3.json`; zwei weitere Serien pass, absolute Rauschwerte
schwanken, keine Serie über Limit):

| Szenario | Baseline Median / p95 | Kandidat Median / p95 | Median-Limit | p95-Limit | Ergebnis |
|---|---:|---:|---:|---:|---|
| `collectVideoSourcesMap` 250 Einträge × 200 | 93,240 / 96,371 | 92,731 / 93,649 | 186,480 | 192,742 | bestanden |
| `findActionBar` 10 Gruppen × 1000 | 0,428 / 0,475 | 0,443 / 0,589 | 5,428 | 10,475 | bestanden |
| `getTweetId` 20 Statuslinks × 5000 | 29,367 / 30,504 | 29,220 / 29,525 | 58,734 | 61,008 | bestanden |
| Cache-Pruning 10.000 Cache / 500 Seen | 1,968 / 2,017 | 1,561 / 3,807 | 6,968 | 12,017 | bestanden |
| Observer-Aufnahme 5.000 Ressourcen | 8,587 / 9,039 | 8,631 / 9,325 | 17,174 | 19,039 | bestanden |

Weitere Serien: `m5-perf.json` (erste Serie, `collect` 99,8/101,5 vs. 145,2/156,1 – innerhalb
Limit, Rauschauffälligkeit dokumentiert), `m5-perf-run2.json` (alle Werte nah beieinander).
Alle drei Serien: `ok=true`, Exit 0.

Gemessene Begrenzungen nach Last (gleich Baseline/Kandidat):
- `mediaCache`: **200** nach 10.000 Einträgen (Grenze `maxCacheEntries=200`);
  `prefetchSeen`: **250** nach 500 Einträgen (Grenze `maxPrefetchSeenEntries=500`).
- Observer: `observedIds` **240**, `observedOrder` **240** (Grenze 240);
  `masterOrderKeys` **1000**, `masterOrderQueue` **1000** (Grenze 1000).
- Unverändert: Queue 30, Retry max. 2, Timeout-/Abbruchgrenzen, HLS-Segment-/Byte-Limits,
  Median-/Recheck-Grenzen; M3/M4 fügten keine Vollscans pro Ereignis hinzu.

## 3. Sicherheit und Regressionen

- Keine Änderung an Allowlist/Validatoren/Hosts/Transferprüfungen; jede neue Medienquelle
  (DOM-Poster, API-Alias) läuft durch bestehende URL-/Content-/Signaturprüfungen.
- Gesamtsuite: **243/243** in 15 Dateien (Baseline 225, M2-Korpus 16, Diagnose 2).
  `hardening` 23, `download-flow` 49, `watchdog` 19, `hls-fragment` 5, `hls-sources` 15,
  `hls-fallback` 13, `progress-badge` 4, `fixes` 46, `progressive-media` 19,
  `dom-media` 12, `action-bar` 11, `button-click` 7, `build` 2, `robustness` 16,
  `diagnostics` 2.
- Build: `16 Module, 203676 Bytes, 4020 Zeilen`; `node --check` Exit 0;
  SHA-256 `35E03E15B7AF0D95E1A2A2F315AEAEE7CB7D3D815AB0B24F29EEBA768360082D`.

## 4. Offene Punkte (M6/M7)

- Praktische Playwright-Messung/Realprüfung (Kalt/Warm/Last, Netzwerkrequests, `JSHeapUsedSize`)
  im eigenen Profil steht in M6 aus; native Dialogmatrix und Stille-Gegencheck bleiben [S].
- Keine Aussage über künftige unbekannte X-interne APIs/Schemata; kontrolliertes Scheitern belegt.
