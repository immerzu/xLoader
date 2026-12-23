# xLoader – Robustheit M4: Medienquellen und Schema-Toleranz

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`. Produktversion noch 1.0.67.

## 1. Ausgangslage

- Nach M3: Robustheitskorpus 12/16 grün; rot R06/R07 (DOM-`video[poster]`) und
  R10/R11 (API-Schema). Alle 225 Bestandstests grün.
- R16 in den Korpus aufgenommen; Baseline v1.0.67 (`6CAF5E2A…AAA2`) damit **6/16 grün,
  10/16 rot** (R01–R07, R10, R11, R16).

## 2. Änderungen

| Fall | Datei / Funktion | Änderung | Sicherung |
|---|---|---|---|
| R06/R07 | `src/06-dom-media.js:collectVideoUrls` | `video[poster]` (Attribut bzw. Property) als DOM-URL mit aufnehmen; bestehende Normalisierung/Dedup | `normalizeMediaUrl`: GIF-Poster (`tweet_video_thumb`) → `https://video.twimg.com/tweet_video/<id>.mp4`; Fremdhost/HTTP/`profile_images` weiter abgelehnt (R09) |
| R10 | `src/07-x-api.js:apiMediaFromTweet` | API-Quellen unabhängig sammeln statt `if/else if`-Kettenabbruch bei leerer Liste; nichtleere Quellen zusammenführen und per normalisierter URL deduplizieren | Jede Quelle durchläuft dieselben Validatoren (`originalImageUrl`/`downloadableImageUrl`, `isProgressiveVideoUrl`, `hlsUrl`); Card-Merge/Dedup unverändert |
| R11 | ebenda | Quellen: `extended_entities.media` (legacy/tweet), `mediaDetails`, `media_details`, `entities.media` (legacy/tweet); Video-Felder tolerant `video_info`/`videoInfo`, `content_type`/`contentType`, `bitrate`/`bit_rate`; Video-Erkennung auch über vorhandenes Info-Objekt ohne expliziten Typ | Fremde/ungültige URLs und unbekannte Schemata liefern weiter leer (R12); Master/Variante/Audio-Priorität unverändert (R13/R14, `hls-sources`, `hls-fallback`) |
| Ergänzung | `src/07-x-api.js:collectTweetObjects`, `unwrapTweetResult` | `media_details` als Medien-/Erkennungsfeld berücksichtigt | Besuchs-Guard/Map-Größen unverändert; keine neuen Hosts/Grants |

Bestehende Pfade für HLS-Auswahl, Observer-Cache, Audio-/Stille-Prüfung, Picker,
Transfer-/Prefix-Validierung, Cache-/Retry-Grenzen und Abbruch wurden **nicht** geändert.

## 3. Testkorpus-Hinweis

- `tests/robustness.test.cjs`: Im `apiContext` werden zusätzlich die bestehenden echten
  Helfer `extFromUrl` und `mediaIdOf` aus `src/09-identity.js` geladen, da der Foto-Zweig
  von `apiMediaFromTweet` sie regulär nutzt. Keine Erwartung/Assertion wurde abgeschwächt;
  die Baseline bleibt mit demselben Korpus 6/16 (10 rot), der Kandidat 16/16.

## 4. Ergebnis

- Robustheitskorpus Kandidat: **16/16 grün** (Baseline 6/16).
- Bestandstests: **225/225 grün**; Gesamt **241/241** in 14 Dateien.
- Build: `16 Module, 203672 Bytes, 4020 Zeilen`; `node --check` Exit 0;
  SHA-256 `2FA6CBFE532A10CDB50EA2BAB48C4E905308E8EF7C7C3144F0C7DE1878565BE8`.
- HLS/Audio-Schutz: `hls-sources` 15, `hls-fallback` 13, `hls-fragment` 5 grün;
  Transfer/Sicherheit: `download-flow` 49, `hardening` 23, `watchdog` 19, `fixes` 46 grün.
- Logs extern `%TEMP%\opencode\xl-robust-001\m4-kandidat-2.txt`, `m4-baseline-16.txt`, `m4-suite.txt`.

## 5. Einordnung/Restrisiken

- Mehrere Quellen kosten nur bei deren Vorhandensein; URL-Deduplizierung verhindert
  Doppelmedien. Keine neuen Requests/Endpunkte; Antwortgröße begrenzt weiter der
  bestehende Abruf/Validierungspfad.
- Unbekannte künftige Schemata ohne diese Feldnamen bleiben kontrolliert leer (M5-Diagnose).
- Poster aus DOM durchläuft dieselbe Allowlist; `card_img`/`pbs`-zulässige Pfade bleiben gültig.
