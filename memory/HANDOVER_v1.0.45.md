# HANDOVER v1.0.45 — Aktionsleiste im alten und neuen X-DOM

Stand: 2026-12-12. **Nicht veröffentlicht.** Veröffentlicht ist v1.0.43.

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

## Offen

- Ob der Nutzer-Fall (Button fehlt direkt nach dem Öffnen, nach Navigation da)
  damit vollständig behoben ist, muss der Nutzer mit 1.0.45 prüfen. Ursache des
  Timing-Effekts nicht reproduziert; die 1.0.45 behebt die Aktionsleisten-
  Erkennung, nicht zwingend jedes späte Rendern.
- Veröffentlichung (Commit, Tag, Release, GF-Sync) nur auf Auftrag.
