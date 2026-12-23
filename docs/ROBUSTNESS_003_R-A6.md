# xLoader – XL-ROBUST-003: R-A6 – verschachtelte Beitragscontainer

Stand: 23.12.2026. Branch `review/robustness-v1.0.68`; Ausgangscommit
`7fedc392a934e7709c55ac2c5b681f9fe0f1ea71` (M7-Wiederholung). Reviewversion **1.0.70**,
nicht veröffentlicht. `main` unverändert `96879f5740bc445f1c64f681018246270cb9be80`.

## 1. Befund und Rot-Nachweis

- Neuer Korpus `tests/robustness-003.test.cjs` (8 Fälle) mit minimalem DOM-Mock
  (tatsächliche `getTweetId`, `hasMediaIndicator`, `findActionBar`, `createButton`,
  `processTweet`, `scanInitial`, `handleXLoaderClickCapture`, `scheduleProcess`,
  `extractDomMedia`, `findConnectedTweetById` und Konfiguration).
- Gegen Baseline **1.0.69** (`Ausgabe/xLoader-v1.0.69.user.js`, SHA-256 `A52CA1E2…544C`):
  **5 rot, 3 grün** (`ra6-baseline-final2.txt`).
  - Rot: kombinierter `article` mit innerem `div[data-testid="tweet"]` (ohne eigene ID) –
    `findActionBar(outer)` liefert `null`, `getTweetId(inner)` `null`, kein Button;
    Scan/Button/Prefetch, Klickzuordnung, MutationObserver, verschachtelte
    `role=article`/`data-testid`-Struktur.
  - Grün (Kontrollen): eigenständige alternative Container (`role=article`,
    `data-testid=tweet`), echte verschachtelte Zitate, `findConnectedTweetById`.
- Mit Kandidat **8/8 grün** (`ra6-kandidat-4.txt`); keine Assertion abgeschwächt.

## 2. Fix: kanonischer Tweet-Besitzer statt bloßem Selector-Treffer

In `src/06-dom-media.js` ergänzt:

- `tweetContainerHasOwnIdentity(el)`: eigene Beitragsidentität eines Containers über
  eigenes `data-href` mit `/status/<id>`, eigenes `<time>`-Statuslink oder direkten
  Statuslink außerhalb von Aktionsleiste/Mediencontainer (nicht in `aria-hidden`).
- `resolveTweetContainer(el)`: geht vom nächsten `CONFIG.tweetSelector`-Treffer aus.
  - `<article>` bleibt **immer** eigene Beitragsgrenze (echte verschachtelte Zitate
    einschließlich `data-slot="embedded-tweet-frame"` bleiben erhalten).
  - Alternative Treffer (`[role="article"]`, `[data-testid="tweet"]`) sind eigenständig,
    wenn kein umgebender Treffer existiert oder eigene Identität vorliegt.
  - Andernfalls sind sie reine Struktur-Wrapper und werden über den umgebenden Treffer
    aufgelöst (z. B. `article > div[data-testid="tweet"]` → äußerer `article`).
- `queryTweetContainers(root)`: filtert die Roh-Treffer auf kanonische Container.

Verwendet in:

- `15-ui-init.js:findActionBar` (Aktionsleistenbesitz; lokaler Fallback für isolierte
  Einzeltests), `handleXLoaderClickCapture` (Klick → kanonischer Tweet),
  `scanInitial`, `releaseDetachedTweets`, MutationObserver `scheduleProcess` und
  `mutations.target` (dynamische DOM-Änderungen), sowie `processTweet`/`createButton`
  über die kanonischen Aufrufer.
- `06-dom-media.js:elementBelongsToTweet`, `playerBelongsToTweet`.
- `09-identity.js:getHandle` (Medien-Scope), `ownStatusLinks`, `getTweetId` (Guard:
  Struktur-Wrapper liefert keine geerbte ID), `findConnectedTweetById`.
- `07-x-api.js:broadcastFromDom` (Ankerbesitz).

Konfiguration unverändert:
`CONFIG.tweetSelector = 'article, [role="article"], [data-testid="tweet"]'` – die
adaptive Erkennung aus R-A4 bleibt vollständig erhalten.

## 3. Regressionen und Build

- `node build.mjs --check`: `Build OK: 16 Module, 215799 Bytes, 4266 Zeilen`;
  `node --check xLoader.user.js` Exit 0.
- SHA-256 `xLoader.user.js` = `Ausgabe/xLoader-v1.0.70.user.js`:
  `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`.
- Gesamtsuite **268/268** in 17 Dateien (260 Bestand + 8 R-A6), 0 Fehler:
  action-bar 11, build 2, button-click 7, diagnostics 2, dom-media 12,
  download-flow 49, fixes 46, hardening 23, hls-fallback 13, hls-fragment 5,
  hls-sources 15, progress-badge 4, progressive-media 19, robustness 16,
  robustness-002 17, robustness-003 8, watchdog 19.
- Test-Harness: `tests/download-flow.test.cjs` lädt für den isolierten
  `playerBelongsToTweet`-Slice zusätzlich die neuen DOM-Helfer; keine Assertion
  geändert. `action-bar`/`button-click` bestehen unverändert mit isolierten Slices.

## 4. Praktische Funktionsprüfung (eigenes Playwright-Profil)

- Chromium 155.0.8059.12, Tampermonkey 5.5.1; xLoader 1.0.70 per TM-Dateiimport/
  `ask.html` „Update“ installiert; Dashboard `xLoader 1.0.70 215 KB`.
- Detailseite `https://x.com/maikpi70/status/2135668760094691745`: Startlog
  `[xLoader] xLoader v1.0.70 aktiv — überwache article, [role="article"], [data-testid="tweet"] …`;
  Zielbeitrag mit eigenem Button; Klick → `Lade Medien 1/1 → @maikpi70_2135668760094691745_1.jpg`
  → Playwright-Picker-Abfang/Fallback → `Gespeichert: …_1.jpg`; Datei **176.242 B**,
  SHA-256 `4C50A84560539E86390B2B3538421FA8CD8F10F3E69ED614A8B1891E9544C32D`,
  JPEG `image/jpeg`. Kein Fehler-Toast, kein 0-Byte-Rest.
- Browser geschlossen, Testartefaktordner + `.playwright-mcp/` gelöscht, 0 `chrome.exe`;
  Profil mit Review-Kandidat 1.0.70 belassen; `xcodex-costs.user.js` unangetastet.

## 5. Offene Punkte [S]

Unverändert offen und nicht als bestanden gewertet: native Speicherdialogmatrix
(Chrome + Yandex, 30 Beiträge, 10 Wiederholungen), nativer Dialog-Gegencheck,
Browser-Gegencheck der Stille-Erkennung, tiefere Realbrowser-Performance-Reihe.
Ursachen/Auswirkungen in `docs/ROBUSTNESS_002_A5_PRAXIS.md` Abschnitt 4. R-A6 ist ein
synthetischer Combination-Test; kein aktueller Live-Ausfall auf X behauptet.
M7-Wiederholung durch Agent A und M8-Veröffentlichung stehen aus.
