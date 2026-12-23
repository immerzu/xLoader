# xLoader – Fortlaufende Robustheits-Checkliste

Referenz: [Entwicklungsplan](ROBUSTNESS_PLAN.md) • [handoff.md](../handoff.md)
Status: 23.12.2026 – Review 1.0.70: R-A6 behoben (kanonischer Tweet-Besitzer), 268/268 Tests, Build/Praxis belegt; technische Abnahme M7 und M8 offen, C06.5 [S].
Regel: [x] nur mit Nachweis; [ ] offen; Blocker/Abweichung mit Datum, Ursache und Verantwortlichem direkt ergänzen. Nach jedem Paket aktualisieren und committen/pushen; neue Punkte fortlaufend nummerieren. Keine fehlenden Tests als Erfolg markieren.

## M0 – Planung und Schutz
- [x] C00.1 Main-HEAD 96879f5740bc445f1c64f681018246270cb9be80 über GitHub bestätigt.
- [x] C00.2 Relevante Architektur und Abhängigkeiten vorgeprüft; bestehende Fallbacks berücksichtigt.
- [x] C00.3 Ziel, Scope, Risiken, Annahmen, Abnahme und Meilensteine dokumentiert (ROBUSTNESS_PLAN.md).
- [x] C00.4 Checkliste und initiale Sitzungsübergabe erstellt.
- [x] C00.5 Planungscommit/Review-Branch remote verifiziert: 6c66a597ce285d1f519ccdcb0925d84fbb0dc47c; Main unverändert; alle drei Dateien bytegleich zurückgelesen.

## M1 – Befund und Baseline
- [x] C01.1 Projektregeln, Memory, Browserregeln vor Browserarbeit, Versionsarchive, lokaler Arbeitsstand und Git-Remote prüfen. Beleg: Branch `review/robustness-v1.0.68` = `2178b0e…`, `main`/`origin/main` = `96879f5…`; Archive nur bis v1.0.67, v1.0.68 fehlt/frei; 0 Actions-Workflows.
- [x] C01.2 Unveränderten Baseline-Build, Syntax und 225 Tests ausführen, Ergebnisse sichern. Beleg: `node build.mjs --check` OK 16 Module/200.582 B/3.964 Zeilen; `node --check` Exit 0; 13 Dateien **225/225**, SHA-256 `6CAF5E2A…AAA2` (`docs/ROBUSTNESS_M1_BASELINE.md`, kompaktes Temp-Log außerhalb des Repos).
- [x] C01.3 Abhängigkeitsmatrix aller X-spezifischen Stellen und bestehender Fallbacks mit Fundstellen, Folgen, Priorität und Abdeckung. Beleg: D01–D20 in `docs/ROBUSTNESS_M1_BASELINE.md` Abschnitt 2; konkrete M2-Hypothesen D02/D04/D06/D09/D11 in Abschnitt 3.
- [x] C01.4 Messprotokoll für Last/Performance und begründete Akzeptanzgrenzen festlegen. Beleg: `docs/ROBUSTNESS_M1_BASELINE.md` Abschnitt 4 (Offline-Median/p95, Cache-/Observer-Grenzen, Playwright Kalt/Warm/Last, Heap-/Zeitgrenzen).
- [x] C01.5 Ergebnis/Belege/Checkliste/Handoff sichern und pushen; Agent A reviewt. Beleg: M1-Commit/Push auf `review/robustness-v1.0.68`; Remote-Prüfung im Journal/Handoff.

## M2 – Testkorpus
- [x] C02.1 Positive/negative DOM-/Identitäts-/Aktionsleisten-/Re-Render-Fixtures festlegen. Beleg: R01–R05 in `tests/robustness.test.cjs` (fremde/ausgeblendete/verschachtelte Gruppen, Relay-/Status-Signal, Buttonloses Recheck-Verhalten).
- [x] C02.2 Metadaten-/Netz-/HLS-/Audio-/Cache- und Download-Varianten definieren. Beleg: R06–R15 plus bestehende Pflichtmatrix (`hls-sources` 15, `hls-fallback` 13, `fixes` F24–F26, `download-flow` 49, `watchdog` 19, `hardening` 23).
- [x] C02.3 Relevante Einzel- und kombinierte Änderungen am Altstand testen; konkrete rote Fälle belegen. Beleg: identische Baseline `6CAF5E2A…AAA2` aus Commit `2178b0e`: **9 rot** (R01–R07, R10, R11), **6 grün** (R08, R09, R12–R15); bestehende 225/225 grün.
- [x] C02.4 Aktuelle Baseline-Messungen und reproduzierbare Testdaten gesichert; keine privaten oder großen Inhalte. Beleg: `docs/ROBUSTNESS_M2_CORPUS.md`; kleine synthetische Fixtures, Logs außerhalb des Repos.
- [x] C02.5 Testkorpus/Ergebnis/Checkliste/Handoff committen und pushen; Agent A reviewt. Beleg: M2-Commit/Push `review/robustness-v1.0.68`; rote Tests sind beabsichtigte TDD-Gates für M3/M4.

## M3 – Identität und DOM
- [x] C03.1 Sichere alternative Beitragserkennung und eindeutig validierte Identität. Beleg: `getTweetId` liefert ohne Signal `null` (kein `Date.now()`); `reactTweetInfo`/`tweetIdentitySignals` verwerfen widersprüchliche Relay-/Permalink-/`__id`-/Direkt-IDs (R-A2; `getTweetId` null, `getHandle` unknown, `renderedTweetMedia` verwirft); R04, R05, R16, R-A2 rot→grün; R-A6 kanonischer Besitzer behebt verschachtelte Struktur-Wrapper (Baseline 1.0.69 5 rot/3 grün, Kandidat 1.0.70 8/8; `docs/ROBUSTNESS_003_R-A6.md`).
- [x] C03.2 Robustere Aktionsleisten-/Button-Integration; unveränderte Bedienung, keine Duplikate/Fremdklicks. Beleg: `findActionBar` prüft Artikelbesitz (`closest`), `aria-hidden`, Marker-Aufstieg max. 4 Ebenen; R01–R03 rot→grün; Button-Klon/Capture unverändert; R08/R09/R12–R15 grün.
- [x] C03.3 Navigation, Re-Rendering, virtualisierte und verschachtelte Beiträge geprüft. Beleg: bestehende Tests F18/F21/F23/F2 in `fixes.test.cjs` sowie `action-bar`/`button-click`/`progress-badge` alle grün; `processTweet`-ID-Guards für bestehende/neue Buttons.
- [x] C03.4 Relevante Rot→Grün-Tests und vollständige Regressionen, Doku/Handoff, Commit/Push; Agent A reviewt. Beleg: Kandidat 12/16 Korpus grün (rot nur M4-Gates R06/R07/R10/R11), **225/225 Bestandstests**, Build `16 Module, 202311 Bytes, 3994 Zeilen`, `node --check` Exit 0; M3-Commit/Push auf `review/robustness-v1.0.68`.

## M4 – Medienquellen
- [x] C04.1 Fallbacks unabhängig, eindeutig zugeordnet und auf belegten Bedarf beschränkt. Beleg: `apiMediaFromTweet` sammelt nichtleere Quellen unabhängig, wählt pro logischer Medien-ID (Video/Foto) die beste zulässige Variante (R-A1 rot→grün, echte Mehrfachmedien erhalten); `mergeDomItems` dedupliziert direkte Quelle + Poster bzw. doppelte Poster (R-A3 rot→grün, mehrere Poster erhalten); DOM-`video[poster]` ergänzt; R-A6 Medienzuordnung über kanonischen Besitzer; 17/17 R-A-Korpus + 8/8 R-A6 (`docs/ROBUSTNESS_002_FIXES.md`, `docs/ROBUSTNESS_003_R-A6.md`).
- [x] C04.2 Veränderte/fehlende Metadaten und temporäre URLs, begrenzte Requests/Retry. Beleg: `media_details`/`mediaDetails`, `video_info`/`videoInfo`, `content_type`/`contentType`, `bitrate`/`bit_rate`; Allowlist und bestehende Refresh-/Retry-Grenzen unverändert; R09/R12/R15 grün, `fixes`/`download-flow` unverändert grün.
- [x] C04.3 HLS-Chronologie, Puffer-Verlust, Parallelläufe, vollständiges Audio/Stille, kein falsch positives Speichern. Beleg: `hls-sources` 15, `hls-fallback` 13, `hls-fragment` 5, R13/R14 grün; Module 03–05/13 nicht geändert; Audio-/Stille-Pfade unverändert.
- [x] C04.4 Relevante Rot→Grün-Tests und vollständige Regressionen, Doku/Handoff, Commit/Push; Agent A reviewt. Beleg: Baseline 6/16 vs. Kandidat 16/16, Gesamt **241/241** in 14 Dateien, Build `16 Module, 203672 Bytes, 4020 Zeilen`, `node --check` Exit 0, SHA-256 `2FA6CBFE…65BE8`; M4-Commit/Push auf `review/robustness-v1.0.68`.

## M5 – Diagnose, Last und Sicherheit
- [x] C05.1 Aussagekräftige Fehlerursachen ohne Secrets/Telemetrie. Beleg: Diagnose-Leak D01 (`kein Token in <scriptUrl>`) behoben → `kein Token im geladenen Script`; `diagnostics.test.cjs` D01 rot→grün, D02 (401/Auth-/403-Fälle getrennt, keine Secrets/URLs) grün; Ursachenmatrix in `docs/ROBUSTNESS_M5_DIAGNOSE_PERFORMANCE.md` Abschnitt 1; weiterhin nur `console` mit `[xLoader]`, keine Telemetrie.
- [x] C05.2 Vergleichbare Performance-/Netz-/Heap-/Cache-/Observer-Prüfungen; Abbrüche/Begrenzungen erhalten. Beleg: `tests/benchmark-robustness.cjs` (5 Aufwärmläufe, 15 Messläufe) in 3 Serien unter M1-Limits; `mediaCache` 200, `prefetchSeen` 250, Observer-IDs/Order 240, Master-Order 1000; keine Änderung an Abbrüchen/Queue/Retry/Transfergrenzen.
- [x] C05.3 Netz-, Host- und Dateivalidierung, Sicherheit, UI-/Downloadregressionen geprüft. Beleg: Validatoren/Allowlist unverändert; Gesamtsuite **243/243** in 15 Dateien (u. a. `hardening` 23, `download-flow` 49, `watchdog` 19, `hls-*` 33, `fixes` 46, UI 22), `node --check` Exit 0.
- [x] C05.4 Ergebnisse/Checkliste/Handoff committen und pushen; Agent A reviewt. Beleg: `docs/ROBUSTNESS_M5_DIAGNOSE_PERFORMANCE.md`; Build `16 Module, 203676 Bytes, 4020 Zeilen`, SHA-256 `35E03E15…60082D`; M5-Commit/Push auf `review/robustness-v1.0.68`. Praktische Playwright-/Heap-Messung und native [S]-Lücken bleiben ausdrücklich für M6 offen.

## M6 – Gesamtprüfung
- [x] C06.1 Alle Pflichtfälle der Testmatrix und Baseline-Regressionen ausgewertet. Beleg: **243/243** in 15 Dateien; Korpus 16/16 (Baseline 6/16), Diagnose 2/2 (D01 Baseline rot); Kategorienmatrix in `docs/ROBUSTNESS_M6_ABSCHLUSS.md` Abschnitt 2.
- [x] C06.2 Build, Syntax, Version, Changelog, Init-Log, Artefakt/Hash geprüft. Beleg: `@version 1.0.68`, v1.0.68-Changelogkopf/`docs/CHANGELOG.md`, Init-Log `xLoader v1.0.68 aktiv` im Live-Log; Build `16 Module, 203888 Bytes, 4023 Zeilen`; `--check` OK, `node --check` Exit 0; SHA-256 `88AF9D1F…27335`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.68.user.js`.
- [x] C06.3 Praktische Tests im eigenen erlaubten Playwright-Profil: reale Timeline/Detailansicht, Medienarten/Mehrfachmedien, frühere Probleme; Nachweise je Fall. Beleg: 1.0.68: Startseite 12 Artikel/7 Buttons, Foto (176.242 B JPEG 1200×857, 3× identisch), Video (1.370.389 B H.264+AAC, ffmpeg Exit 0). 1.0.69: Startlog bestätigt neuen Selektor; GIF/Mehrfach live 2 Dateien (`@yeodangjeodang_…_1.mp4` 436.881 B, `_2.mp4` 318.742 B; H.264 800×744/800×800, 3,5/2,52 s, ohne Audio, ffmpeg Exit 0); Abbruch live (`sch79258/…` Popup/Ja → Titel frei, kein Toast/Datei/Download); Realbrowser 1.0.67 vs. 1.0.69 (3 Kaltläufe: Button-Median 862→654 ms, Heap 108,2→127,4 MB innerhalb M1-Grenze, Requests 112=112); 1.0.70: Startlog, Detail-Foto 176.242 B (SHA `4C50A845…4C32D`) gespeichert. Details `docs/ROBUSTNESS_002_A5_PRAXIS.md`, `docs/ROBUSTNESS_003_R-A6.md`, `docs/ROBUSTNESS_M6_ABSCHLUSS.md`. Stille/native Dialoge getrennt in C06.5 offen [S].
- [x] C06.4 Vollständigkeit, Audio, Dateityp, richtige Zuordnung und Abbruch geprüft. Beleg: Live-Video H.264 576×1024 + AAC 12,31 s vollständig dekodiert, Chrome-Status `received=total=1370389`; Foto SOI/EOI 1200×857; Dateinamen `@maikpi70_…jpg`/`@Dittmar_S_…mp4`; Abbruch-/Transferfälle `download-flow` 49, `watchdog` 19, `hardening` 23 grün.
- [ ] C06.5 Native Dialogmatrix und Stille-Gegencheck separat belegt oder dokumentiert offen und Nutzerentscheidung eingeholt, soweit nötig. Beleg: ausdrücklich offen [S] (`docs/ROBUSTNESS_002_A5_PRAXIS.md` Abschnitt 4): native Dialogmatrix (Chrome+Yandex, 30 Beiträge, 10 Wiederholungen) und nativer Dialog-Gegencheck nicht durchgeführt, da Playwright die Dateiauswahl abfängt und für native Dialoge/Yandex gesonderte Freigabe/Zugriff nötig wäre; Stille-Browser-Gegencheck nicht möglich, da kein verifiziertes stilles Live-X-Video vorlag (Synthetik F24–F26 grün). Auswirkung: native Dialoge und echte Stille-Erkennung bleiben [S]; Nutzerentscheidung/Freigabe für M7/M8 erforderlich, keine [S]-Lücke als bestanden gewertet.
- [x] C06.6 Kompakte Befunde, keine großen Testartefakte oder fremden Dateien; Commit/Push und remote Nachweis. Beleg: `.playwright-mcp/` und Testdownloads (3 JPEG, 1 MP4, Kopien/History-Snapshots) gelöscht; Browser geschlossen (0 chrome.exe); `xcodex-costs.user.js` unangetastet untracked; kompakte Doku/Logs; M6-Commit/Push auf `review/robustness-v1.0.68`, `main` unverändert.

## M7 – Technische Abnahme
- [x] C07.1 Agent A prüfte GitHub-Diff, Codepfade, Build, Hash und 15 Testdateien (243/243); Korpus Baseline 6/16, Kandidat 16/16. Drei zusätzliche synthetische Prüffälle rot (R-A1 bis R-A3). Erneuter Review nach Korrektur erforderlich.
- [ ] C07.2 DoD vollständig belegt; kritische Befunde geschlossen, übrige Abweichungen ausdrücklich akzeptiert.
- [ ] C07.3 Aktualisierte Checkliste, Handoff, Projekt-/Versionsdoku gepusht, Main unverändert.
- [ ] C07.4 Nutzerabnahme ausdrücklich erfolgt.

### M7 Review-Befunde (23.12.2026)
- [x] R-A1: `apiMediaFromTweet` sammelt zwei unterschiedliche URLs derselben Media-ID. Behoben in `src/07-x-api.js`: Identität `video:<mediaId>`/`image:<id>`, beste zulässige Variante (progressiv vor HLS, Bitrate/Auflösung) statt zwei Einträge; echte Mehrfachmedien bleiben (R-A1 3 Fälle: 2 rot→grün, 1 Kontrolle grün; `tests/robustness-002.test.cjs`).
- [x] R-A2: `reactTweetInfo` akzeptierte restId 9001 + Permalink 9002. Behoben in `src/09-identity.js`/`07-x-api.js`: widersprüchliche Signale ⇒ Konflikt, `getTweetId` null, `getHandle` unknown, `renderedTweetMedia` verworfen; `processTweet` ohne Button/Prefetch. R-A2 5 Fälle (Baseline: 4 rot, 1 Kontrolle grün; Kandidat alle grün).
- [x] R-A3: Video mit direktem MP4 + Poster erzeugte über `mergeDomItems` zwei gleiche MP4-Einträge. Behoben in `src/13-media-resolver.js`: `sameMedia`/`pushUnique`, direkte Quelle verdrängt Posterauflösung, doppelte Poster einmalig; echte 2 Poster bleiben 2 (R-A3 4 Fälle: 3 rot→grün, 1 Kontrolle grün).
- [x] R-A4: C03.1/C04.1-Ergänzung: `CONFIG.tweetSelector` war nur `article`. Jetzt `article, [role="article"], [data-testid="tweet"]`; Scan/MutationObserver/Helper nutzen den Selektor, Identitäts-/Medien-Guards bleiben. R-A4 5 Fälle (Baseline 2 Kontrollen grün/3 rot, Kandidat 5/5; Baseline-Korpus gesamt 4/17, Kandidat 17/17). R-A6-Kombination mit verschachteltem Struktur-Wrapper in 1.0.70 behoben (`docs/ROBUSTNESS_003_R-A6.md`).
- [x] R-A5: C06.3/C06.5 und Realbrowser-Baseline: soweit möglich nachgeholt; verbleibende Lücken dokumentiert/vorgelegt. Beleg: GIF+Mehrfach live (2 vollständige MP4s, H.264, ffmpeg Exit 0), Downloadabbruch live (Popup/Ja, Button frei, kein Erfolg/Datei/Download), Realbrowservergleich 1.0.67 vs. 1.0.69 (Median Button 862→654 ms, Heap 108,2→127,4 MB innerhalb M1-Grenze, Requests 112=112; 3 Kaltläufe, eine Seite); offen [S] Stille-Browser-Gegencheck und native Dialogmatrix (Playwright fängt Picker ab; kein stilles Live-Video) – Ursachen/Auswirkungen in `docs/ROBUSTNESS_002_A5_PRAXIS.md` Abschnitt 4; Nutzerentscheidung/Freigabe nötig.
- [x] R-A1–R-A4 Build/Regression: Version 1.0.69, Build `16 Module, 208831 Bytes, 4139 Zeilen`, SHA-256 `A52CA1E2524C9C259B80BB4BD254AE0044FA01C0174ED48B6C592DB2FBEB544C`, `Ausgabe/xLoader-v1.0.69.user.js` identisch; Gesamtsuite **260/260** in 16 Dateien; Details `docs/ROBUSTNESS_002_FIXES.md`.

- [x] R-A6 (Agent-A-M7-Wiederholung, behoben in 1.0.70): kombinierter `article` > `div[data-testid="tweet"]` ohne eigene ID wird über kanonischen Besitzer korrekt als ein Beitrag behandelt (Aktionsleiste, Medien, Klick, MutationObserver); eigenständige `role=article`-/`data-testid=tweet`-Container und echte Zitate bleiben erhalten. Rot gegen 1.0.69: **5/8 rot, 3 Kontrollen grün** (`tests/robustness-003.test.cjs`); Kandidat **8/8 grün**; Gesamtsuite **268/268** in 17 Dateien; Build 1.0.70 `16 Module, 215799 Bytes, 4266 Zeilen`, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`, `Ausgabe/xLoader-v1.0.70.user.js` identisch; Live-Praxis Startlog/Detail-Foto 176.242 B `4C50A845…4C32D`; Details `docs/ROBUSTNESS_003_R-A6.md`.

## M8 – Veröffentlichung (separat, nur nach Freigabe)
- [ ] C08.1 Ausdrücklicher Veröffentlichungsauftrag inkl. Main/Tag/Release/GF.
- [ ] C08.2 Automatisierungs-/Webhookprüfung, identische abgenommene Bytes.
- [ ] C08.3 Main, Tag, Release-Asset, GF-Version und Hashvergleich nach Projektregeln bestätigt.
- [ ] C08.4 Abschluss-Handoff, GitHub-Nachweise und Abnahmebericht.

## Änderungsjournal der Checkliste
- 23.12.2026: Initial erstellt. C00.5 nach unabhängiger GitHub-Prüfung geschlossen. Keine Codearbeit begonnen.
