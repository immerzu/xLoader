# xLoader – Robustheit M2: Vergleichbarer Kompatibilitäts-Testkorpus

Stand: 2026-12-23. Branch `review/robustness-v1.0.68`; Baseline v1.0.67
(`6CAF5E2A…AAA2`, 225/225 bestehende Tests). Neue Datei: `tests/robustness.test.cjs`.
Alle Fixtures sind klein, synthetisch und ohne Nutzer-/Sessiondaten; sie laufen per
`node tests/robustness.test.cjs [Pfad-zur-user.js]` gegen Baseline und Kandidat.

## 1. Korpus und Sollverhalten

| ID | Kategorie / Mutation | Erwartung | Baseline v1.0.67 |
|---|---|---|---:|
| R01 | Aktionsleiste eines eingebetteten Artikels steht vor eigener Leiste | nur Leiste des eigenen Artikels wählen | **ROT** (fremde Gruppe) |
| R02 | erste passende Gruppe ist `aria-hidden="true"` | sichtbare eigene Leiste wählen | **ROT** (hidden gewählt) |
| R03 | `data-engagement-action`-Marker liegt unter Zusatz-Wrapper | Bar über begrenzten Elternaufstieg finden | **ROT** (nur `parentElement`) |
| R04 | Artikel ohne Statuslink/Relay/`data-href` | `getTweetId` liefert `null`, keine erfundene ID | **ROT** (`Date.now()`-String) |
| R05 | `processTweet` bei Medien, aber ohne belastbare ID | kein Button, kein Prefetch, Recheck | **ROT** (Button/Prefetch) |
| R06 | `<video poster="…">` ohne separates Poster-`<img>` | Poster-URL aus DOM-Medien erhalten | **ROT** (leer) |
| R07 | GIF-`video[poster]` ohne `<img>` | auf `video.twimg.com/tweet_video/<id>.mp4` normalisieren | **ROT** (leer) |
| R08 | gleiches Poster als `<img>` und `video[poster]` | genau eine URL (Deduplizierung) | grün |
| R09 | Poster von Fremdhost/Profilbild/HTTP | verwerfen, keine URL | grün (Sicherheitskontrolle) |
| R10 | leere `legacy.extended_entities.media` neben vollen `mediaDetails` | vollständige `mediaDetails` nutzen | **ROT** (leer) |
| R11 | API-Schema `media_details` (snake_case) | vollständige Variante auflösen | **ROT** (leer) |
| R12 | `null`/unbekanntes Schema/fremde Variante | kontrolliert leere Medien, kein Absturz | grün |
| R13 | HLS-Master + Variante + Audio | Master bevorzugt | grün |
| R14 | HLS-Variante+Audio / Variante allein | kombinieren bzw. `missingAudio=true` nur Notnagel | grün |
| R15 | HTTP, Fremdhost, Profilbild, `card_img` | Allowlist: ablehnen außer zulässigem `card_img` | grün |
| R16 | Klick auf Button, Artikel ohne Status-/Relay-Signal | sichtbarer Fehler, kein Download, kein Task-Leak | **ROT** (`Date.now()`-ID, Download gestartet) |

## 2. Vergleichsstände und quantitative Baseline

- Baseline v1.0.67 aus `git show 2178b0e840ae7413e4ab2850842216b662823e7b:xLoader.user.js`
  in `%TEMP%\opencode\xl-robust-001\baseline-v1.0.67.user.js`; SHA-256 identisch
  `6CAF5E2A…AAA2`.
- Bestehende Suite gegen diese Baseline: **225/225 grün**.
- Neuer Korpus gegen Baseline: **6/15 grün, 9/15 rot** (R01–R07, R10, R11).
- Die roten Fälle sind absichtliche Soll-Regressionen für M3/M4; sie schwächen keine
  bestehenden Assertions und werden nach den Fixes erneut gegen Baseline und Kandidat
  ausgeführt. Baseline-Erwartung: weiter 6/15, Kandidat: 15/15.

## 3. Einordnung

- **M3 (Identität/DOM/UI):** R01–R05; Wahrung der bestehenden Button-/Capture-/Recheck-Pfade.
- **M4 (Medien/Schema):** R06, R07, R10, R11; R08/R09/R12–R15 sind Gegenkontrollen für
  Dedup, Allowlist, kontrolliertes Scheitern und unveränderte HLS-/Audio-Prioritäten.
- **Bestehende Pflichtmatrix:** HLS-Chronologie/Puffer-Verlust/verspätete Beobachtungen
  (`hls-sources` 15), HLS/Audio (`hls-fallback` 13, `fixes` F24–F26), Transfer/Abbruch
  (`download-flow` 49, `watchdog` 19, `hardening` 23) bleiben unverändert Pflichtteil.
- Keine privacy-/lizenzkritischen Daten; keine großen Artefakte im Repository.
