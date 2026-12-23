# HANDOVER v1.0.69 — XL-ROBUST-002: Reviewbefunde R-A1–R-A4 behoben, A5-Praxis

Stand: 2026-12-23. Branch `review/robustness-v1.0.68`; Basis `8768efb4ecff15edcb6da7aa97d81614f720e82f`
(M7-Review), `main`/`origin/main` unverändert `96879f5740bc445f1c64f681018246270cb9be80`.
Ziel-/Reviewversion **1.0.69**, **nicht veröffentlicht** (kein Main-Merge, Tag, Release, GF).

## R-A1 bis R-A4

- Neuer Korpus `tests/robustness-002.test.cjs` (17 Fälle): Baseline v1.0.68 **4/17 grün
  (13 rot)**, Kandidat **17/17 grün**.
- **R-A1:** `apiMediaFromTweet` dedupliziert pro logischer Medienidentität (Video-ID/Foto-ID)
  und wählt die beste zulässige Variante (progressiv vor HLS, Bitrate/Auflösung); echte
  Mehrfachmedien bleiben.
- **R-A2:** `tweetIdentitySignals`/`reactTweetInfo` verwerfen widersprüchliche IDs
  (restId/Permalink-Href/`__id`/direkte ID-Felder): `getTweetId` → `null`, `getHandle` →
  `unknown`, `renderedTweetMedia` verwirft; `processTweet` injiziert keinen Button/Prefetch.
- **R-A3:** `mergeDomItems` dedupliziert direkte Medienquelle + Poster derselben Media-ID
  und doppelte Poster; echte mehrere Poster bleiben.
- **R-A4:** `CONFIG.tweetSelector = 'article, [role="article"], [data-testid="tweet"]'`;
  Scan/MutationObserver/Helper nutzen ihn, Identitäts-/Medienprüfungen bleiben vorgeschaltet.

## Build, Tests, Version

- `@version 1.0.69`, neuer Changelogkopf, Init-Log `xLoader v1.0.69 aktiv`, Build-Test 1.0.69.
- Build `16 Module, 208831 Bytes, 4139 Zeilen`; `node build.mjs --check` OK;
  `node --check` Exit 0.
- SHA-256 `xLoader.user.js` = `Ausgabe/xLoader-v1.0.69.user.js` =
  `A52CA1E2524C9C259B80BB4BD254AE0044FA01C0174ED48B6C592DB2FBEB544C`.
- Gesamtsuite **260/260** in 16 Dateien (225 Bestand + 16 R-Korpus + 17 R-A-Korpus +
  2 Diagnose). `progressive-media`-Testkontext ergänzt um echte `mediaIdOf`-Extraktion
  (keine Assertion abgeschwächt). Offline-Benchmark `ok=true`.

## R-A5 Praxis (eigenes Playwright-Profil, Chromium 155.0.8059.12, TM 5.5.1)

- Realbrowser-Vergleich (3 Kaltläufe, Cache deaktiviert, `maikpi70/status/2135668760094691745`):
  - 1.0.67: Zeit bis Button Median **862 ms**, Heap Median **108,2 MB**, Seiten-Requests 112.
  - 1.0.69: Zeit bis Button Median **654 ms**, Heap Median **127,4 MB**, Seiten-Requests 112.
  - M1-Grenzen: Zeit 1077,5 ms, Heap 135,25 MB → bestanden; kleine Stichprobe/eine Seite,
    Heap-Rauschen, GM-Requests nicht in Seiten-Requests enthalten.
- GIF/Mehrfach live (`yeodangjeodang/status/2134184767528518070`): 2 Dateien
  `@yeodangjeodang_..._1.mp4` **436.881 B** (H.264 800×744, 3,5 s, SHA `06F0FA7A…E6C8`) und
  `..._2.mp4` **318.742 B** (H.264 800×800, 2,52 s, SHA `8F36D21B…2B01`), kein Audio,
  ffmpeg-Dekodierung Exit 0, beide `Gespeichert`.
- Downloadabbruch live (`sch79258/status/2135442852725375055`): Popup „Download abbrechen?“,
  Klick Ja → Titel `Medien herunterladen`, `disabled=false`, Popup weg, kein Toast,
  kein `Gespeichert`, kein neuer Chrome-Downloadeintrag/Artefakt.
- Offen **[S]**: Stille-Browser-Gegencheck (kein verifiziert stilles Live-Video verfügbar;
  Logik F24–F26 grün), native Speicherdialogmatrix (Chrome+Yandex, 30 Beiträge,
  10 Wiederholungen; Playwright fängt Picker ab, kein nativer Dialog), tiefere
  Realbrowser-Reihe. Ursachen/Auswirkungen in `docs/ROBUSTNESS_002_A5_PRAXIS.md`.
- Bereinigung: `.playwright-mcp/` und Testdownloads/Zwischenkopien gelöscht, Browser
  geschlossen (0 chrome.exe); Profil mit Review-Kandidat 1.0.69 belassen; keine Flags/
  Reparaturen; `xcodex-costs.user.js` untracked.

## Doku/Belege

- `docs/ROBUSTNESS_002_FIXES.md`, `docs/ROBUSTNESS_002_A5_PRAXIS.md`,
  `docs/ROBUSTNESS_CHECKLIST.md`, `docs/CHANGELOG.md`, `handoff.md`, `AGENT_STATUS.md`.
- Externe Logs `%TEMP%\opencode\xl-robust-002\*` (`ra-*`, `fix-suite-final.txt`,
  `perf-final.json`).
- M7-Wiederholung durch Agent A und M8-Veröffentlichung stehen aus; offene [S]-Punkte
  benötigen Nutzerentscheidung/Freigabe.
