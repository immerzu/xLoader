# HANDOVER v1.0.68 — Robustheit (Review, nicht veröffentlicht)

Stand: 2026-12-23. Branch `review/robustness-v1.0.68`; Basis `2178b0e840ae7413e4ab2850842216b662823e7b`;
Zielversion 1.0.68. `main`/`origin/main` = `96879f5740bc445f1c64f681018246270cb9be80`;
Tag/Release `v1.0.67` und Greasy Fork unverändert. Kein Main-Push/Release.

## Umsetzung XL-ROBUST-001 (M1–M6)

- **M1:** Baseline v1.0.67 225/225, Build 16 Module/200.582 B/3.964 Zeilen, SHA-256
  `6CAF5E2A…AAA2`; Abhängigkeitsmatrix D01–D20 und Messprotokoll
  (`docs/ROBUSTNESS_M1_BASELINE.md`).
- **M2:** Kompatibilitätskorpus `tests/robustness.test.cjs` (R01–R16); Baseline 6/16,
  10 rot als TDD-Gates (`docs/ROBUSTNESS_M2_CORPUS.md`).
- **M3:** `findActionBar` prüft Artikelbesitz/`aria-hidden` und Marker-Wrapper (max. 4 Ebenen);
  `getTweetId`/`reactTweetInfo` nur numerisch validierte IDs, `null` statt `Date.now()`;
  `processTweet` ohne ID kein Button/Prefetch; `onDownloadClick` sichtbarer Abbruch ohne Task.
  R01–R05, R16 rot→grün (`docs/ROBUSTNESS_M3_IDENTITAET.md`).
- **M4:** `video[poster]` als DOM-Quelle (GIF→MP4); `apiMediaFromTweet` sammelt nichtleere
  API-Quellen unabhängig und dedupliziert per URL; `mediaDetails`/`media_details`,
  `video_info`/`content_type`/`bitrate`-Aliase; Allowlist unverändert. R06/R07/R10/R11
  rot→grün (`docs/ROBUSTNESS_M4_MEDIEN.md`).
- **M5:** Diagnose-Leak (`scriptUrl` in Fehlermeldung) behoben; `diagnostics.test.cjs` D01
  rot→grün, D02 getrennte Ursachen ohne Secrets; Offline-Benchmark `benchmark-robustness.cjs`
  in 3 Serien unter M1-Grenzen; Grenzen Cache 200, Seen 250, Observer 240/240,
  Master-Order 1000/1000 (`docs/ROBUSTNESS_M5_DIAGNOSE_PERFORMANCE.md`).
- **M6:** Version 1.0.68/Changelog/Init-Log/Build-Test; Build **203.888 B, 4.023 Zeilen**,
  SHA-256 `88AF9D1F7F310AF29264F3262ABF5985D6909F1FA15F537F4C60169437B27335`;
  `Ausgabe/xLoader-v1.0.68.user.js` byteidentisch; Gesamt **243/243** Tests in 15 Dateien.
  Praxis im erlaubten Playwright-Profil: Tampermonkey 5.5.1 auf 1.0.68 aktualisiert;
  Startlog `xLoader v1.0.68 aktiv`; Startseite 12 Artikel/7 Buttons ohne Duplikate;
  Foto-Download 176.242 B JPEG 1200×857 (SHA `4C50A845…4C32D`, 3 Läufe identisch);
  Video-Download 1.370.389 B MP4 H.264+AAC, ffmpeg-Dekodierung Exit 0
  (SHA `1C7985DE…DD48`). Details `docs/ROBUSTNESS_M6_ABSCHLUSS.md`.

## Offene Punkte [S] / Nutzerentscheidung

- Native Speicherdialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen) und
  nativer Dialog-Gegencheck bleiben offen; Playwright-Abfangpfad ist kein nativer Dialog.
- Browser-Gegencheck der Stille-Erkennung an echten stummen/tonspurigen Videos offen.
- Quantitative Baseline/Kandidat-Serie im Realbrowser (Heap/Netz) nicht durchgeführt;
  Offline-Vergleich und Einzelbeobachtungen liegen vor.
- Frische Live-Downloads deckten Foto und Video ab; GIF/Mehrfachmedien/Abbruch live nicht
  wiederholt (automatisierte Matrizen grün).
- M7 (technische Abnahme/Review) und M8 (Veröffentlichung) nicht begonnen; separater Auftrag nötig.

## Belege/Bereinigung

- Kompakte Belege: `docs/ROBUSTNESS_M1_BASELINE.md` … `docs/ROBUSTNESS_M6_ABSCHLUSS.md`,
  `docs/ROBUSTNESS_CHECKLIST.md`, `handoff.md`, `AGENT_STATUS.md`, `docs/CHANGELOG.md`;
  externe Logs `%TEMP%\opencode\xl-robust-001\m*`.
- `.playwright-mcp/` und Testdownloads aus `%TEMP%` gelöscht; Browser geschlossen
  (0 `chrome.exe`-Prozesse); keine Profilreparatur oder Erweiterungsflags geändert;
  `xcodex-costs.user.js` bleibt untracked; Archive v1.0.65–v1.0.67 unangetastet.
