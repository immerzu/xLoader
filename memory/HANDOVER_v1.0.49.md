# HANDOVER v1.0.49 — Medien zitierter Tweets wieder herunterladbar

Stand: 2026-12-19. **Veröffentlicht als v1.0.49** (Commit `848bf65`, Tag
`v1.0.49`, GitHub-Release, Greasy Fork 1.0.49).

## Veröffentlichung (2026-12-19)

- Commit `848bf65` auf `main`, gepusht; Tag `v1.0.49` am selben Commit.
- GitHub-Release `v1.0.49` (kein Entwurf), Asset `xLoader-v1.0.49.user.js`
  192.291 Bytes, SHA-256 `1F42833A…E924BD8`; Asset = Quelle; GitHub-Raw
  byteidentisch.
- Greasy Fork 1.0.49; Rohdatei nach Entfernen der GF-eigenen URL-Zeilen
  identisch (3708 Zeilen beiderseits).
- Vor dem Push: `actions/workflows` = 0 → kein CI-Lauf.

## Fehlerbilder (Nutzer, 2026-12-19)

- `maikpi70/status/2134160173916737930` (Bild im zitierten Tweet), `unblogd/status/2134172510803431732`
  (Bild im zitierten WELT-Tweet), `KarlKautabak/status/2134011499253580049` (Video im zitierten Tweet):
  kein Download möglich.
- `oida_grantler/status/2134175780229804381`: Nutzer sah keinen Button (im Testbrowser ist der
  Button vorhanden, 39×36 px, und die Medien werden aufgelöst).
- `snicklink/status/2134020987398021198`: Video; mit v1.0.48 im Testbrowser einwandfrei
  (HLS-Download 30.179.887 Bytes, 100 %).

## Ursache (im Browser belegt)

- Im neuen X-DOM ist ein zitierter Tweet ein eigenes `<article>` innerhalb des äußeren
  Tweets (`[data-slot="embedded-tweet-frame"]`, `data-href`, **ohne** eigene Aktionsleiste).
  `extractDomMedia`/`performanceHlsFromTweet` prüften `el.closest('article') !== tweet` und
  verwarfen damit alle Medien des zitierten Tweets. Der äußere Button (der einzige) fand keine
  DOM-Medien: `Keine Medien für Tweet 2133776213634064527 gefunden (Cache + API + DOM)`.
  Der zitierte Artikel selbst wird in `processTweet` übersprungen (kein Button).
- `getHandle` lieferte bei eingebetteten/verlinkten Medien `unknown`, weil der Status-Link
  absolut (`https://x.com/handle/status/…`) oder gar nicht als `<a>` vorhanden war.

## Änderungen in v1.0.49

- Neu `elementBelongsToTweet(el, tweet)`: Element gehört zum Tweet, wenn das nächste
  `article` der Tweet selbst ist ODER ein Artikel innerhalb des Tweets (eingebetteter
  zitierter Tweet). Verwendet in `extractDomMedia` (Bild/Video + Container), in
  `performanceHlsFromTweet` (inkl. aktive Videos) und im `ownPlayers`-Block.
- `getHandle`: Status-Link-Regex akzeptiert auch absolute `https://x.com/handle/status/…`
  und `https://twitter.com/…`; zusätzlicher Fallback auf `data-href` des Containers.
- Test `tests/dom-media.test.cjs`: `El.contains`, Test B umgekehrt (Quoted-Bild wird dem
  äußeren Tweet zugerechnet), neuer Test B2 (`elementBelongsToTweet`: Quote true, fremd false)
  → dom-media 12 Subtests.

## Nachweise

- Datei `Ausgabe/xLoader-v1.0.49.user.js`, 192.291 Bytes, SHA-256
  `1F42833ACFB26833EFE52605ED239ECB2B1F76870235C1C1D8B696997E924BD8`.
- `node --check` OK; 147 Subtests grün in 9 Dateien (dom-media 12, action-bar 8, fixes 16,
  download-flow 41, hardening 23, progressive-media 18, watchdog 19, hls-sources 5,
  hls-fragment 5).
- Im Browser mit Debug-Kopie (danach entfernt; finale 1.0.49 im Profil, `v1.0.49 aktiv`):
  - `unblogd`: `mergeDomItems` → Quote-Bild `pbs.twimg.com/media/HZ36xkkXAAAzyiT` (vorher 0);
    `downloadSelectedFile` → done, 74.400 Bytes, 7 Writes, JPEG-Header `ff d8 ff e0`, 294 ms.
  - `maikpi70/2134160173916737930`: `mergeDomItems` → Bild `media/HZyyIsRWUAAFHdE` (jpg).
  - `KarlKautabak`: `mergeDomItems` → HLS-Master `…/pl/1n2r5ik678Kz9GPP.m3u8`; `downloadHlsFile`
    → done, 747 Writes, 68.916.883 Bytes, 100 %, 41 s.
  - `snicklink`: HLS-Master `…/pl/grT6FK5WKNT7HMUO.m3u8`; `downloadHlsFile` → done, 153 Writes,
    30.179.887 Bytes, 100 %.
  - `oida_grantler`: Button vorhanden (39×36, x=821/y=13), `mergeDomItems` → Bild
    `media/HZ10bovWYAAu8rM` (jpg).

## Offen

- Veröffentlichung von v1.0.49 nur auf Auftrag.
- `getHandle`-Regex-Erweiterung nach dem Debug-Bau eingefügt (nicht separat im Browser
  gegengeprüft; Logik per Node/`node --check` geprüft).
