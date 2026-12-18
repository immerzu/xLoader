# HANDOVER v1.0.46 — Button nie im Video-Overlay

Stand: 2026-12-18. **Veröffentlicht als v1.0.46** (Commit `0c85a05`, Tag `v1.0.46`,
GitHub-Release, Greasy Fork 1.0.46).

## Fehlerbild

Nutzer (Yandex Browser, frisch geladener Tweet): Klick auf das Video-Vorschaubild
öffnete einen Download-Dialog statt das Video abzuspielen. Zeitweise nicht
reproduzierbar („jetzt funktioniert es komischerweise“).

## Ursache (im Playwright-Profil belegt)

- Der xLoader-Button muss in die Engagement-Leiste (unter dem Tweet). Im neuen
  X-DOM steht davor die Video-Gruppe (`div[role="group"][aria-label="Video"]`,
  `data-press-control=""`, enthält das `<video>`).
- `findActionBar` erkannte die Engagement-Leiste an Ziffern im `aria-label` und
  nahm sonst die **erste** Gruppe mit ≥ 2 Buttons als Fallback.
- Fehlt beim ersten Render kurz das `aria-label` der Engagement-Leiste, wählte
  der Fallback die Video-Gruppe → der geklonte Download-Button landete im
  Video-Overlay. Ein Klick aufs Vorschaubild traf dann den xLoader-Button und
  öffnete den Download.
- Nachgestellt im Browser: ohne `aria-label` wählte die v1.0.45-Logik die
  Video-Gruppe (`oldLogicPicksVideoGroup: true`).

## Änderungen in v1.0.46

- `findActionBar`: Gruppen mit `video` oder `data-press-control` werden immer
  übersprungen; Fallback ist die **letzte** Gruppe mit ≥ 2 Buttons (die
  Antwortleiste steht unter dem Inhalt).
- `resolvePosterVideoUrls`: pausiert auch ein direkt gestartetes
  `video`-Element (`player.tagName === 'VIDEO'`).
- Tests: `tests/action-bar.test.cjs` um 3 Fälle erweitert (Video-Gruppe zuerst +
  Antwortleiste ohne Label; nur Video-Gruppe; mehrere Gruppen ohne Label) →
  8 Subtests.

## Nachweise

- `node --check` OK; Suiten grün: action-bar 8, dom-media 11, fixes 16,
  download-flow 41, hardening 23, progressive-media 18, watchdog 19 = 136.
- Datei `Ausgabe/xLoader-v1.0.46.user.js`, 185.579 Bytes, SHA-256
  `7D17D70AF820230A58A7CD925E84D0FCAACE3381FC33B0D7AB58EC2D1752BFFB`.
- Im Playwright-Profil installiert (1.0.45 → 1.0.46). Auf
  `x.com/GtzFrmming/status/2133823116321140779`: Konsole `xLoader v1.0.46 aktiv`,
  Button bei x=802/y=562 in der Engagement-Leiste (nicht in der Video-Gruppe),
  echter Klick auf das Vorschaubild → Video spielt (`blob:`, `paused: false`).

## Veröffentlichung (2026-12-18)

- Commit `0c85a05` auf `main`, gepusht; Tag `v1.0.46` am selben Commit.
- GitHub-Release `v1.0.46` (kein Entwurf), Asset `xLoader-v1.0.46.user.js`
  185.579 Bytes; neu geladen, SHA-256 `7D17D70A…52BFFB` = Quelle;
  `raw.githubusercontent.com/…/main/xLoader.user.js` byteidentisch.
- Greasy Fork 1.0.46; Rohdatei nach Entfernen der GF-eigenen
  `@updateURL`/`@downloadURL`-Zeilen identisch (3591 Zeilen beiderseits).
- Vor dem Push: `actions/workflows` = 0 → kein CI-Lauf.

## Offen

- Nutzer muss v1.0.46 im Yandex installieren (Auto-Update oder Dateiimport) und
  den Video-Klick bestätigen.
