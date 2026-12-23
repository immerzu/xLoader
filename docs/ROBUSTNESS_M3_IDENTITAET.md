# xLoader – Robustheit M3: Identität, Aktionsleiste und DOM-Lebenszyklus

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`. Produktversion unverändert
1.0.67; keine Konfigurations-, Grant-, Host- oder UI-Neugestaltung.

## 1. Ausgangslage und Nachweis

- Basis v1.0.67 (`2178b0e`, `6CAF5E2A…AAA2`): 225/225 Bestandstests grün.
- M2-Korpus `tests/robustness.test.cjs` um R16 erweitert (Klick ohne belastbare ID).
  Gegen die unveränderte Baseline: **6/16 grün, 10/16 rot** (R01–R07, R10, R11, R16).
- R16 wurde vor dem Fix gegen die Baseline ausgeführt: rot (`%TEMP%\opencode\xl-robust-001\m2-r16-baseline.txt`).

## 2. Änderungen (kleinster tragfähiger Eingriff)

| Fall | Datei / Funktion | Änderung | Grund |
|---|---|---|---|
| R01 | `src/15-ui-init.js:findActionBar` / `usableBar` | Gruppe wird verworfen, wenn `closest(CONFIG.tweetSelector)` einen anderen Artikel als `tweet` liefert | Engagement-Gruppe eines eingebetteten Zitat-Artikels darf nicht Leiste des äußeren Artikels werden |
| R02 | ebenda | `aria-hidden="true"`-Gruppen sind nicht nutzbar | ausgeblendete Overlay-Gruppe nicht als Aktionsleiste wählen |
| R03 | ebenda (Marker-Pfad) | Aufstieg vom Engagement-Marker maximal 4 Ebenen, Stopp am Tweet, jeweils `usableBar`-Prüfung | Marker unter zusätzlichem Wrapper finden, ohne Video-/Fremd-Container zu wählen |
| R04 | `src/09-identity.js:getTweetId`, `reactTweetInfo` | kein `Date.now()`-Ersatz mehr → `null`; IDs nur rein numerisch (`^\d+$`) akzeptiert | ohne eindeutiges Signal kontrolliert ablehnen statt erfundene Identität |
| R05 | `src/15-ui-init.js:processTweet` | ohne `getTweetId(tweet)` kein Button, kein Prefetch, Recheck (max. bestehende 3) | kein Download-Button mit Phantom-ID; späte ID wird weiter erkannt |
| R16 | `src/14-download-control.js:onDownloadClick` | ohne ID Abbruch vor Task-/Button-Bindung; `log.warn` und `flashError(btn, 'Beitrags-ID nicht erkennbar – Download nicht möglich.')` | Klick endet sichtbar, ohne Download, ohne dauerhaft gesperrten Button |
| Ergänzung | `src/15-ui-init.js:createButton`, `processTweet` (bestehender Button) | Task-Zuordnung nur mit gültiger ID; bestehender Button ohne ID wird nicht umgebunden | `null`-Key in `runningDownloadsByTweet` vermeiden |
| Validierung | `reactTweetInfo` | `restId`/`__id`/Href-ID nur akzeptiert, wenn rein numerisch; Href-Fallback wenn `restId` unbrauchbar | Relay-Fragment bleibt führend, kaputte Felder fallen auf Statuslink zurück |

Bestehende resiliente Pfade (Relay/Fiber, Statuslink-Mehrheit, `ownStatusLinks`, Daten-Attribute,
Recheck-/Capture-Logik, Button-Klon, IntersectionObserver) bleiben unverändert erhalten.

## 3. Ergebnis

- Kandidat: Robustheitskorpus **12/16 grün, 4 rot** – grün: R01–R05, R08, R09, R12–R16;
  rot (M4-Gates): R06, R07, R10, R11.
- Bestandstests: **225/225 grün** (13 Dateien, gleiche Verteilung wie Baseline).
- Build: `Build OK: 16 Module, 202311 Bytes, 3994 Zeilen`; `node --check` Exit 0.
- Einzelne Logs extern unter `%TEMP%\opencode\xl-robust-001\m3-kandidat-1.txt`, `m3-suite.txt`.

## 4. Lebenszyklus-/Risikoeinordnung

- Re-Rendering/virtualisierte Knoten: bestehende Tests F18/F21/F23 (`fixes.test.cjs`) und
  `findConnectedTweetById`-Pfad bleiben grün; `processTweet` bricht bei unklarer ID nur ab,
  entfernt keine vorhandenen Buttons und greift nicht in native Aktionen ein.
- Rechecks: weiterhin auf `MAX_TWEET_RECHECKS = 3` begrenzt; keine neue Lastquelle.
- Fehlerdiagnose (R16) verwendet die vorhandene `flashError`-Anzeige, keine Secrets/URLs.
- Restrisiko: X kann dauerhaft keine Status-/Relay-ID liefern; dann bleibt der Button
  kontrolliert aus (gewollt) und maximal drei Rechecks mit Warnlog pro Artikel.
