# xLoader — Projektgedächtnis

Dieses Verzeichnis ist das Gedächtnis für die Arbeit am xLoader-Userscript
(`immerzu/xLoader`, Greasy Fork 589456, Tampermonkey, X.com/Twitter-Medien-
Downloader). Angelegt am 05.09.2026 — nach dem Projekt-Umzug (v1.0.22) fehlte
der `memory/`-Ordner, den alle Nachbarprojekte besitzen.

- [AGENT_STATUS.md](../AGENT_STATUS.md) – laufender Arbeitsstand (bei Sitzungsbeginn zuerst lesen)
- [Lolo (Benutzer)](user_lolo.md) – Sprache, Tools, Präferenzen und projektübergreifende Arbeitsregeln
- [Fakten](FACT.md) – dauerhaftes Projektwissen: Kerndaten, Architektur, Fallback-Kette, Release-Ablauf, Fallstricke
- [Arbeitsjournal](JOURNAL.jsonl) – kurze chronologische Arbeitsnotizen und wichtige Sitzungsereignisse
- [Browser-Neustartfehler und verbindliche Lösung](BROWSER_STARTUP_2026-10-21.md) – **Pflichtlektüre vor Browserarbeiten**: persistentes Profil, dauerhafte Tampermonkey-Installation, Herkunftssperre 12, gültige Startpfade und Neustart-Abnahme. Ersetzt ältere Empfehlungen, Tampermonkey per `--load-extension` zu starten.
- [HANDOVER v1.0.61](HANDOVER_v1.0.61.md) – **lokale Arbeitsfassung v1.0.61, 2026-12-23 (nicht veröffentlicht, uncommittet auf `review/v1.0.59`):** 0-Byte-Dateien + „Keine abrufbare Medienquelle“ bei `europa/2135461259642282060` u. a. im Nutzer-Yandex; im Playwright reproduziert: X rendert den `<article>` während des Speichern-Dialogs neu, der geklickte Knoten ist abgehängt (`isConnected=false`) → `resolvePosterVideoUrls` ohne Targets → 0 Bytes. Fix: `findConnectedTweetById` + Neubindung in `onDownloadClick` vor `mergeDomItems`. `@version 1.0.61`, 226.701 B, SHA-256 `9B1E81E59F3F7F544D3A3A4D47F4ADF405E643695580FC6FD3E580FAA3E99388`, 199/199 Tests (fixes 34, +F18/F19). v1.0.61 im Playwright-Profil; Europa → Gespeichert; echter X-Re-Render mit React-Knoten nicht ausgelöst [S]. Kein Commit/Push/Tag/Release/GF.
- [HANDOVER v1.0.60](HANDOVER_v1.0.60.md) – **lokale Arbeitsfassung v1.0.60, 2026-12-23 (nicht veröffentlicht, uncommittet auf `review/v1.0.59`, durch v1.0.61 abgelöst):** Repost-/Antwort-Kontext-Fix: `authorHandleOf` nahm den Repost-Hinweis (`/maikpi70`) bzw. konnte den Antwortformular-Avatar als Tweet-Autor nehmen → Dateiname `@maikpi70_2135248231663579536_1.mp4` (0 B in `E:\Downloads\!rar`, 05:00:47). Jetzt: `ownStatusLinks`, `getTweetId` ohne Handle-Filter, `getHandle` aus `/handle/status/<id>`, `authorHandleOf` nur Fallback (Formulare übersprungen, Avatar bevorzugt). `@version 1.0.60`, 223.917 B, SHA-256 `696C689EECB546CBD580C652490FF211C02883629732C0F30B576980F30BA1C2`, 197/197 Tests (fixes 32, +F14a–c/F15a–b/F16/F17; Gegenprobe: 4 rot gegen v1.0.59); Praxis: `@lana231023_2135248231663579536_1.mp4` 5.508.956 B, H.264 720×1280 + AAC 55,12 s, Decode 0, 3 Downloads byteidentisch; v1.0.60 im Playwright-Profil installiert. Kein Commit/Push/Tag/Release/GF.
- [HANDOVER v1.0.59](HANDOVER_v1.0.59.md) – **geprüfte Arbeitsfassung auf Review-Branch `review/v1.0.59`, 2026-12-22 (nicht veröffentlicht, durch v1.0.60 abgelöst):** Fixes: Zitat-Badge-/Selbst-Zitat-ID & Handle (Mehrheits-/Letzter-Link-Regel, `aria-hidden`-Overlays ignoriert), Player-Gruppe `div[role=group][aria-label="Video"]`. `@version 1.0.59`, 221.112 B, SHA-256 `CEEC1069E7CB565A62FBB4FBCF36CBDA3CB3E5EDF24A687CF7648B4931681854`, 190/190 Tests (fixes 25, +F11a–d/F12a–b/F13a–c). Praxis: M01 → `@Stephen_1Q_2135096010632568994_1.mp4` (100 %, H.264+AAC 68,24 s, 3.605.667 B); 30 verfügbare Beiträge + M01 erfolgreich, wolf137xsc4228 = X-Inhaltswarnung ausgeschlossen, yukivey111 nach Recheck 2/2 JPG, 48 Dateien / 685.712.956 B validiert, 0 Decode-Fehler. Kein Push auf `main`, keine Veröffentlichung; veröffentlicht bleibt v1.0.58.
- [HANDOVER v1.0.58](HANDOVER_v1.0.58.md) – **veröffentlicht, 2026-12-20:** Nachbesserung (keine stillen Fehler durch Timeouts/fremde AbortErrors, DOM-HLS korrekt als Video) und Versionsanhebung 1.0.57→1.0.58. 213.941 B, SHA-256 `AEED7D791F8298F218026709A4A4F101B1E5C284984C51D35EB1C7D3D4C757A5`, 181/181 Tests in 12 Dateien. Praktische Prüfung im externen Chrome (Profilkopie, echter Dialog): 16/16 Dateien, 0 Nullbyte, alle byteidentisch (SHA-256) mit den v1.0.57-Referenzen; Dialogabbruch per Escape ohne Datei/Fallback. Archiv `Ausgabe/xLoader-v1.0.58.user.js` hashgleich. Version 1.0.58 ist **veröffentlicht**: Commit `23a31fd` auf `origin/main`, Tag/Release `v1.0.58` (https://github.com/immerzu/xLoader/releases/tag/v1.0.58), Greasy Fork 1.0.58 automatisch synchronisiert und auf Versions-/Quelltextseite bestätigt (https://greasyfork.org/de/scripts/589456-xloader); vollständiger GF-Bytevergleich nach URL-Zeilen-Entfernung nicht abgeschlossen (Nachweise im Handover).
- [HANDOVER v1.0.57](HANDOVER_v1.0.57.md) – abgelöster lokaler Zwischenstand 2026-12-19: keine falsche/verfrühte Dateitypauswahl mehr (211.980 B, `6F8F…`, 177 Tests, externer Chrome, Commit `9b679bf`); **Nachtrag Abschnitt 6:** Nachprüfung mit zwei lokalen Fixes im Arbeitsbaum (stille AbortError-Fehlbehandlung, DOM-HLS-Endung) → 212.579 B, `4CE185E3…837C2A`, 181 Tests. Diese Nachbesserungen sind in v1.0.58 übernommen und dort veröffentlicht.
- [HANDOVER v1.0.56](HANDOVER_v1.0.56.md) – lokaler Stand 2026-12-19: JonasToegel/Shinsho_ni (Picker-Interception als Nutzerabbruch), Speicher-Fix (Blob-Teile → OPFS-Temp-Fallback), vier lange Videos vollständig, RAM-Messungen, Regressionen; nicht veröffentlicht.
- [HANDOVER v1.0.56 – externer Chrome](HANDOVER_v1.0.56_externer-chrome.md) – Nachprüfung 2026-12-19 im normalen Browser (echter Chrome, Profilkopie, echter nativer Dialog): 29/30 Beiträge erfolgreich, #18 extern HTTP 404, 52 Dateien/41 MP4/11 JPEG vollständig validiert, alle MP4 bis `ended`; Code unverändert v1.0.56.
- [HANDOVER v1.0.53](HANDOVER_v1.0.53.md) – lokaler Stand 2026-12-19: HLS-/Broadcast-Downloads ohne Datei-Handle per Blob+GM_download/<a download> (Videos auch ohne Speicherdialog und bei mehreren Videos); 20/20 Video-Beiträge validiert, 4 lange Läufe nicht abgeschlossen; nicht veröffentlicht.
- [HANDOVER v1.0.52](HANDOVER_v1.0.52.md) – lokaler Stand 2026-12-19: toter Klon-Button nach X-Re-Render behoben (Capture-Listener auf `document`), 23-Medien-Korrektur (20/20 Beiträge, 23/23 Medien), WebP-Klärung, Dialoggrenze/Manuelle Prüfung; nicht veröffentlicht.
- [HANDOVER v1.0.51](HANDOVER_v1.0.51.md) – lokaler Stand 2026-12-19: Engagement-Leiste ohne role=group in der Timeline (data-engagement-action-Fallback) + 20-Beiträge-Prüfung (20/20, 23/23 Medien; frühere Summe „22/22“ rechnerisch falsch); nicht veröffentlicht.
- [HANDOVER v1.0.50](HANDOVER_v1.0.50.md) – lokaler Stand 2026-12-19: Fortschritts-Badge im Button, Klick öffnet Abbruch-Abfrage wieder; nicht veröffentlicht.
- [HANDOVER v1.0.49](HANDOVER_v1.0.49.md) – veröffentlicht 2026-12-19: Medien zitierter Tweets wieder herunterladbar (elementBelongsToTweet), Handle aus absoluten Status-Links/data-href.
- [HANDOVER v1.0.48](HANDOVER_v1.0.48.md) – veröffentlicht 2026-12-19: HLS-Segmente mit mehreren moof/mdat-Paaren.
- [HANDOVER v1.0.47](HANDOVER_v1.0.47.md) – lokale Testfassung 2026-12-19: Syndication-API 403, Videoquellen aus HLS (Play-Button starten, Master-Playlist bevorzugen); durch v1.0.48 fortgeführt.
- [HANDOVER v1.0.46](HANDOVER_v1.0.46.md) – veröffentlicht 2026-12-18: Button nie im Video-Overlay (findActionBar schließt Video-Gruppen aus, Fallback = letzte Gruppe).
- [HANDOVER v1.0.45](HANDOVER_v1.0.45.md) – lokale Testfassung 2026-12-12: Aktionsleiste im alten und neuen X-DOM (findActionBar-Fallback); seit 12.12.2026 veröffentlicht.
- [HANDOVER v1.0.44](HANDOVER_v1.0.44.md) – lokale Testfassung 2026-12-12 zum X-Update (neues DOM ohne data-testid, Syndication-Medienpfad); nicht veröffentlicht.
- [HANDOVER v1.0.43](HANDOVER_v1.0.43.md) – aktueller Release-Stand: Dateiauswahl bei zitierten Videos, keine 0-Byte-Dateien.
- [HANDOVER v1.0.42](HANDOVER_v1.0.42.md) – vorheriger Release-Stand: ansichtsunabhängige Timeline-Auflösung, frische Videoquellen und Prozentfortschritt.
- [HANDOVER v1.0.39](HANDOVER_v1.0.39.md) – historischer Release-Stand: Härtung, Mehrfachmedien, Fortschrittsbindung und Veröffentlichungsnachweise.
- [HANDOVER v1.0.33](HANDOVER_v1.0.33.md) – historischer Quell-/Release-Stand: Agent-A-Freigabe, HLS und Abbruch, Integritätsnachweise.
- [Übergabe 2026-11-22](UEBERGABE_2026-11-22.md) – aktueller Chatfenster-Stand: Projektpflege, Online-Abgleich, Prüfungen und offene Kandidaten.
- [Übergabe 2026-11-01](UEBERGABE_2026-11-01.md) – historische Chatfenster-Übergabe unter v1.0.42 (`91c079c`).
- [HANDOVER v1.0.38-dev](HANDOVER_v1.0.38-dev.md) – historischer lokaler Badge-Fix; durch v1.0.39 gehärtet.
- [HANDOVER v1.0.37-dev](HANDOVER_v1.0.37-dev.md) – historischer lokaler Fix für vollständigen Buttonersatz; durch v1.0.38-dev erweitert.
- [HANDOVER v1.0.36-dev](HANDOVER_v1.0.36-dev.md) – historischer lokaler Fortschrittsfix ohne verwertbares GM_download-total; durch v1.0.37-dev fortgeführt.
- [HANDOVER v1.0.35-dev](HANDOVER_v1.0.35-dev.md) – historischer lokaler Fix für verschachtelte Quoted-Videos und falsche JPG-Poster; durch v1.0.36-dev fortgeführt.
- [HANDOVER v1.0.34-dev](HANDOVER_v1.0.34-dev.md) – historischer lokaler Härtungsstand H1–H7; durch v1.0.35-dev fortgeführt.
- [HANDOVER v1.0.28](HANDOVER_v1.0.28.md) – historische lokale Testfassung; 903-Byte-Initsegment-Bug, Nachweise und Grenzen; nicht veröffentlicht.
- [HANDOVER v1.0.26](HANDOVER_v1.0.26.md) – historischer Release-Stand: bestätigter Windows-Test, unveränderte Freigabedatei und Veröffentlichung.
- [HANDOVER v1.0.25](HANDOVER_v1.0.25.md) – historischer lokaler Zwischenstand mit Streamingdiagnose; durch v1.0.26 abgelöst.
- [HANDOVER v1.0.24](HANDOVER_v1.0.24.md) – historischer Release-Stand v1.0.24, Download-Fixes, Tests, Release-Nachweise
- [HANDOVER v1.0.23 (vollständig)](HANDOVER_v1.0.23.md) – historischer kompletter Bericht (Architektur mit Zeilen v1.0.23, Datenflüsse, Tests, Release, Schwachstellen, Stand)

- [HANDOVER v1.0.22](HANDOVER_v1.0.22.md) – historischer Snapshot nach dem Projektumzug.
- [Bestandsaufnahme und offene Bereinigungskandidaten](CLEANUP_2026-10-21.md) – lokale Profile, Archive und Werkzeugdaten; Freigabe und Löschung am 2026-11-22 dokumentiert.

Aktueller Einstieg: `AGENTS.md` → dieses Verzeichnis → `FACT.md`, [HANDOVER v1.0.58](HANDOVER_v1.0.58.md) (veröffentlicht), [HANDOVER v1.0.61](HANDOVER_v1.0.61.md) (lokale Arbeitsfassung, nicht veröffentlicht), [HANDOVER v1.0.60](HANDOVER_v1.0.60.md) und [HANDOVER v1.0.59](HANDOVER_v1.0.59.md) (Review-Branch, durch v1.0.61 abgelöst); die [Übergabe 2026-11-01](UEBERGABE_2026-11-01.md) beschreibt einen historischen Chatfenster-Stand unter v1.0.42. Ältere Release-Nachweise bleiben in den historischen Handovers. Ältere Handovers und Journal-Einträge beschreiben historische Zustände und sind keine aktuellen Browser- oder Release-Anweisungen.

## Pflege-Regeln

- Die Projektanweisungen in `../AGENTS.md` beachten; Browserreparaturen erst nach zwei erfolgreichen vollständigen Neustartprüfungen als dauerhaft behoben melden.

- **FACT.md** nach jeder relevanten Änderung aktualisieren (Stand-Zeile oben immer mitziehen!).
- **JOURNAL.jsonl** bei jeder Arbeitssitzung um Ereignisse ergänzen (JSONL: `{"ts":…,"tags":[…],"text":"…"}`).
- Bei größeren Meilensteinen eine **HANDOVER_<version>.md** als Stand-Snapshot anlegen.
- Keine sensiblen Daten (Tokens, Keys, Secrets, Cookies) in Gedächtnis-Dateien ablegen.
