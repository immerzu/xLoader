# HANDOVER v1.0.45 — Aktionsleiste im alten und neuen X-DOM

Stand: 2026-12-12. **Veröffentlicht als v1.0.45** (Commit `9d7ef7f`, Tag `v1.0.45`,
GitHub-Release, Greasy Fork 1.0.45).

## Anlass

Nutzer meldete auf `https://x.com/euroboma/status/2131806349180952596` keinen
Download-Button mit v1.0.44 (im Playwright-Profil war er vorhanden). X rollt das
neue Frontend offenbar gestaffelt aus; im alten DOM hat die Antwortleiste
**kein** `aria-label`. Die 1.0.44-Erkennung von `findActionBar` verlangte aber
Ziffern im `aria-label` → im alten Frontend blieb jeder Button aus.

Zusätzlich: Der Video-Resolver nutzte `div[role="group"]` als Player — im alten
Frontend ist das die Antwortleiste.

## Änderungen

- `findActionBar`: zuerst Leiste mit Ziffern im `aria-label` (neues DOM), sonst
  Fallback auf die erste `div[role="group"]` mit mindestens zwei Buttons
  (altes DOM). Bereits eingehängte xLoader-Leisten werden übersprungen.
- `resolvePosterVideoUrls`: Poster sitzt im neuen DOM am `video`-Element; das
  `video` ist dann selbst der Player. Kein `div[role="group"]` mehr als Player.
- Neuer Test `tests/action-bar.test.cjs` (5 Subtests: neues DOM, altes DOM,
  Einzelbutton, vorhandener Button, keine Leiste).

## Nachweise

- `node --check` OK; alle Suiten grün inkl. der 5 neuen action-bar-Tests.
- Datei: `Ausgabe/xLoader-v1.0.45.user.js`, 184.347 Bytes,
  SHA-256 `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`.
- Tampermonkey-Update im Playwright-Profil 1.0.44 → 1.0.45 (Diff geprüft).
- `x.com/euroboma/status/2131806349180952596`: Konsole `xLoader v1.0.45 aktiv`,
  „Initialer Scan: 3 Tweet(s)“, 2 Buttons **stabil ab dem ersten Messpunkt**
  (1.0.44 schwankte dort in den ersten ~2 s zwischen 1 und 2).
- Regression `x.com/AISafetyMemes/status/2112387283538313469`: 3 Buttons stabil,
  Prefetch 1 Medium.

## Veröffentlichung (2026-12-12)

- Commit `9d7ef7f` auf `main`, gepusht; Tag `v1.0.45` am selben Commit.
- GitHub-Release `v1.0.45` (kein Entwurf) mit Asset `xLoader-v1.0.45.user.js`
  (184.347 Bytes); Asset neu geladen, SHA-256
  `6418BC4D…2C1216` = Quelle.
- `raw.githubusercontent.com/…/main/xLoader.user.js` byteidentisch zur Quelle.
- Greasy Fork: Version 1.0.45, letzte Aktualisierung 12.12.2026, 180 KB;
  Rohdatei nach Entfernen der GF-eigenen `@updateURL`/`@downloadURL`-Zeilen
  inhaltlich identisch (3574 Zeilen beiderseits).
- Vor dem Push geprüft: `actions/permissions` → `enabled: true`, aber
  `actions/workflows` → 0 Workflows; kein CI-Lauf ausgelöst.

## Offen

- Timing-Fall (Button fehlt direkt nach dem Öffnen, nach Navigation sichtbar)
  wurde seit v1.0.45 nicht erneut gemeldet; Ursache nicht reproduziert.
- Der Playwright-Testbrowser kann den nativen Speichern-Dialog nicht bedienen:
  Ein Klick bleibt in der Dateiauswahl stehen (Konsole endet nach
  „Cache-Treffer“, kein Download-Eintrag, keine Datei). Umgebungsgrenze, kein
  Skriptfehler — im echten Chrome hat der Nutzer v1.0.45 bestätigt
  („da funktioniert alles“).
