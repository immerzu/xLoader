# xLoader – XL-ROBUST-002: Reviewbefunde R-A1 bis R-A4 behoben

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`; Ausgangscommit
`8768efb4ecff15edcb6da7aa97d81614f720e82f` (M7-Review). Ziel-/Reviewversion
**1.0.69**, nicht veröffentlicht. `main` = `96879f5740bc445f1c64f681018246270cb9be80`.

## 1. Reproduktion gegen Ausgangsstand

- Baseline v1.0.68 (`xLoader.user.js` aus `8768efb`, SHA-256
  `88AF9D1F7F310AF29264F3262ABF5985D6909F1FA15F537F4C60169437B27335`) in
  `%TEMP%\opencode\xl-robust-002\baseline-v1.0.68.user.js`.
- Neuer Korpus `tests/robustness-002.test.cjs` (17 Fälle) gegen Baseline:
  **4 grün (Kontrollen), 13 rot** (`ra-baseline-final2.txt`).
- Rot reproduziert: R-A1 doppelte Media-ID liefert 2 Medien; R-A2 widersprüchliche
  restId/Permalink-ID und `__id` werden akzeptiert; R-A2 `processTweet`/`renderedTweetMedia`
  nutzen die widersprüchliche Identität; R-A3 direkte MP4-Quelle + Poster bzw. doppeltes
  Poster ergeben 2 Einträge; R-A4 `CONFIG.tweetSelector` ist nur `article`, Scan und
  MutationObserver erkennen `div[role="article"]`/`div[data-testid="tweet"]` nicht.
- Kandidat: **17/17 grün** (`ra-kandidat-2.txt`).

## 2. Fixes (kleinster tragfähiger Eingriff)

| Befund | Datei | Änderung |
|---|---|---|
| R-A1 | `src/07-x-api.js:apiMediaFromTweet` | Kandidaten werden pro logischer Medienidentität gesammelt: Video über `mediaIdOf`, Foto/Card über Pfad-ID (`/media|card_img/<id>`), sonst normalisierte URL. Pro Identität wird die beste zulässige Variante gewählt: progressiv vor HLS, dann höhere Bitrate (wenn beide bekannt), dann höhere Auflösung, sonst stabile erste Quelle. Echte verschiedene Media-IDs bleiben erhalten; Card-Merge unverändert. |
| R-A2 | `src/09-identity.js:tweetIdentitySignals`, `reactTweetInfo`, `getTweetId`, `getHandle` | Alle vorhandenen IDs (`permalink.restId`, Permalink-/`canonicalUrl`-Href, `__id`, `rest_id`, `id_str`, `legacy.id_str`) werden gesammelt. Mehr als eine unterschiedliche numerische ID ⇒ `conflict: true`; `getTweetId` liefert `null` (kein Fallback auf andere DOM-Heuristik), `getHandle` liefert `unknown`. Konsistente Signale liefern ID/Handle wie bisher. |
| R-A2 | `src/07-x-api.js:renderedTweetMedia` (+ lokaler `tweetIdentityConflicted`) | Widersprüchliche Tweet-Props werden auch im React-/Fiber-Schnellpfad verworfen. Der lokale Helfer hält den Test-Slice ohne Modul 09 lauffähig; Inhalt muss zu `tweetIdentitySignals` passen. |
| R-A3 | `src/13-media-resolver.js:mergeDomItems` | `sameMedia` vergleicht Media-ID (falls vorhanden) und `normBase`; `pushUnique` verhindert doppelte Einträge in Ergebnislisten. Poster mit derselben Media-ID wie eine direkte MP4-/HLS-/`tweet_video`-Quelle werden nicht mehr zusätzlich aufgelöst; doppelte Poster werden nur einmal vorgemerkt. Mehrere verschiedene Poster bleiben unabhängig. |
| R-A4 | `src/01-config-logging.js` | `tweetSelector: 'article, [role="article"], [data-testid="tweet"]'` — semantische Rolle und Legacy-Test-ID als sichere Alternativen zu `article`. Identitäts-/Medien-Guards (`getTweetId`, `processTweet`) bleiben vorgeschaltet; keine neue Heuristik ohne ID/Mediennachweis. |
| Version | `src/00-metablock.js`, `src/15-ui-init.js`, `tests/build.test.cjs` | `@version 1.0.69`, v1.0.69-Changelogkopf, Init-Log `xLoader v1.0.69 aktiv …`, Build-Test auf 1.0.69. |
| Test-Harness | `tests/progressive-media.test.cjs` | Der Kontext lädt zusätzlich die unveränderte echte Funktion `mediaIdOf` aus Modul 09, da `apiMediaFromTweet` sie nun für die Identitätsbildung nutzt. Keine Assertion abgeschwächt; progressive-media weiter 19/19. |

## 3. Build und Tests

- `node build.mjs --check`: `Build OK: 16 Module, 208831 Bytes, 4139 Zeilen`.
- `node --check xLoader.user.js`: Exit 0.
- SHA-256 `xLoader.user.js` = `Ausgabe/xLoader-v1.0.69.user.js`:
  `A52CA1E2524C9C259B80BB4BD254AE0044FA01C0174ED48B6C592DB2FBEB544C`.
- Gesamtsuite: **260/260** in 16 Dateien (225 Bestand + 16 R-Korpus + 17 R-A1–R-A4 +
  2 Diagnose), 0 Fehler. `fix-suite-final.txt`.
  Verteilung: action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12,
  download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
  hls-sources 15, progress-badge 4, progressive-media 19, robustness 16,
  robustness-002 17, watchdog 19.

## 4. Risiken/Grenzen

- Synthetische Mutationen belegen die isolierten Fälle; R-A4 ist eine Vorsorge für
  künftige DOM-Änderungen, kein Nachweis eines aktuellen Live-Ausfalls. Live-Praxis
  und verbleibende R-A5-Punkte folgen gesondert (Checkliste C06.3/C06.5).
- `renderedTweetMedia` und `tweetIdentitySignals` enthalten die Konfliktfeldliste
  bewusst doppelt (getrennte Test-Slices); bei künftigen ID-Feldern beide stellen.
