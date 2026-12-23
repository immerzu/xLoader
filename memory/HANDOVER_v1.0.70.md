# HANDOVER v1.0.70 — XL-ROBUST-003: R-A6 verschachtelte Beitragscontainer

Stand: 2026-12-23. Branch `review/robustness-v1.0.68`; Basis
`7fedc392a934e7709c55ac2c5b681f9fe0f1ea71`; `main`/`origin/main` unverändert
`96879f5740bc445f1c64f681018246270cb9be80`. Reviewversion **1.0.70**, **nicht veröffentlicht**.

## Befund R-A6

- `CONFIG.tweetSelector = 'article, [role="article"], [data-testid="tweet"]'` wurde
  gleichzeitig als Besitzgrenze genutzt. Ein `div[data-testid="tweet"]` innerhalb eines
  `article` (mit Medien/Aktionsleiste, ohne eigene ID) galt dadurch als eigener Tweet:
  `findActionBar(outer)` lehnte die Leiste ab, der Innenwrapper hatte keine ID → kein
  Button/geeigneter Kandidat (Regression gegen 1.0.68).
- Neuer Korpus `tests/robustness-003.test.cjs` (8 Fälle) gegen 1.0.69: **5 rot,
  3 Kontrollen grün** (`%TEMP%\opencode\xl-robust-003\ra6-baseline-final2.txt`).

## Fix

- `src/06-dom-media.js`: `tweetContainerHasOwnIdentity`, `resolveTweetContainer`,
  `queryTweetContainers`.
  - `<article>` ist immer eigene Tweet-Grenze (echte Zitate bleiben erhalten).
  - `[role="article"]`/`[data-testid="tweet"]` sind eigenständig, wenn sie nicht
    verschachtelt sind oder eigene Beitragsidentität besitzen (eigenes `data-href`,
    eigenes `<time>`/direkter Statuslink außerhalb Aktionsleiste/Mediencontainer).
  - Struktur-Wrapper ohne eigene ID gehören zum umgebenden Tweet.
- Verwendet in `findActionBar` (inkl. lokalem Fallback für isolierte Action-Bar-Tests),
  `handleXLoaderClickCapture`, `scanInitial`, `releaseDetachedTweets`, MutationObserver
  (`scheduleProcess` + removed/progress `target`), `elementBelongsToTweet`,
  `playerBelongsToTweet`, `getHandle`/`ownStatusLinks`/`getTweetId`/`findConnectedTweetById`
  und `broadcastFromDom`. `CONFIG.tweetSelector` bleibt adaptiv unverändert.
- Tests: `download-flow.test.cjs` lädt für den isolierten `playerBelongsToTweet`-Slice
  die neuen DOM-Helfer nach; keine Assertion geändert.

## Ergebnis

- Kandidat: R-A6-Korpus **8/8 grün**; Gesamtsuite **268/268** in 17 Dateien
  (260 Bestand + 8 R-A6).
- Build: **215.799 Bytes, 4.266 Zeilen**, 16 Module; `node build.mjs --check` OK;
  `node --check` Exit 0.
- SHA-256 `xLoader.user.js` = `Ausgabe/xLoader-v1.0.70.user.js`:
  `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`.
- Praxis 1.0.70 im eigenen Playwright-Profil: TM-Update per Dateiimport/`ask.html`
  bestätigt (Dashboard `xLoader 1.0.70 215 KB`); Live-Detailseite
  `maikpi70/status/2135668760094691745`: Startlog
  `xLoader v1.0.70 aktiv — überwache article, [role="article"], [data-testid="tweet"] …`;
  Foto-Download `@maikpi70_…_1.jpg` **176.242 B**, SHA-256
  `4C50A84560539E86390B2B3538421FA8CD8F10F3E69ED614A8B1891E9544C32D`, `Gespeichert`,
  kein Toast/0-Byte-Rest. Danach Browser geschlossen und Testartefakte gelöscht.

## Offen [S]

- Native Speicherdialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen),
  nativer Dialog-Gegencheck, Browser-Gegencheck der Stille-Erkennung, tiefere
  Realbrowser-Performance-Reihe (siehe `docs/ROBUSTNESS_002_A5_PRAXIS.md` Abschnitt 4).
- R-A6 ist ein synthetischer Kombinationstest; kein aktueller Live-Ausfall auf X behauptet.
- M7-Wiederholung durch Agent A und M8-Veröffentlichung stehen aus.

## Doku/Belege

- `docs/ROBUSTNESS_003_R-A6.md`, `docs/CHANGELOG.md`, `docs/ROBUSTNESS_CHECKLIST.md`,
  `handoff.md` (Sitzung 009), `AGENT_STATUS.md`, `memory/MEMORY.md`.
- Externe Logs `%TEMP%\opencode\xl-robust-003\*` (`ra6-baseline-final2.txt`,
  `ra6-kandidat-4.txt`, `ra6-suite-final.txt`).
