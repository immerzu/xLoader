# xLoader – Entwicklungsplan: Nachhaltige Kompatibilität

Stand: 23.12.2026 • Planungsphase • Arbeitskennung XL-ROBUST
Zielbranch: `review/robustness-v1.0.68`; Ausgangscommit `96879f5740bc445f1c64f681018246270cb9be80` (main, veröffentlichte v1.0.67).
Arbeitsdokumente: [Checkliste](ROBUSTNESS_CHECKLIST.md), [Sitzungsübergabe](../handoff.md).

## 1. Ziel und Definition des Problems
xLoader soll bei kleinen und mittleren Änderungen an X.com möglichst unverändert funktionieren. Ziel ist messbare Fehlertoleranz statt einer Garantie für unbekannte zukünftige X-Änderungen. Nutzeroberfläche, Bedienung und korrekte Zuordnung von Medien zum angeklickten Beitrag bleiben erhalten. Bei nicht sicher auflösbaren Medien muss das Skript kontrolliert und verständlich scheitern, niemals falsche oder unvollständige Dateien als Erfolg ausgeben.

## 2. Ausgangslage und Schutz des Releases
- v1.0.67 ist abgenommen, GitHub-Tag v1.0.67 auf bae3819a2738b581a3d5cb72f5855195ac79ab77; Main auf oben genanntem Dokumentationscommit. GitHub und Greasy Fork wurden von Agent A zuvor überprüft.
- Basis: 16 Module, 225/225 Tests in 13 Dateien, reproduzierbares Build, 200.582 Bytes, SHA-256 6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2.
- Quellcode-Vorprüfung: article, div[role=group], Engagement-Marker, Button-Klon, React-Fiber/Relay, Statuslinks, Syndication, Legacy-Conversation und PerformanceObserver existieren bereits. Keine Neuentwicklung funktionierender Standardpfade ohne Befund.
- Main ist Update- und Greasy-Fork-Sync-Quelle; alle Arbeiten zunächst im Review-Branch. Ein Branch-Push kann den dokumentierten Push-Webhook auslösen, dessen Sync-Quelle aber ausschließlich unverändertes main ist. Vor jedem Push Auslösebedingungen prüfen. Main-Merge, Tag, Release und GF-Veröffentlichung erst mit ausdrücklicher Nutzerfreigabe nach Abnahme. Keine Sync-Konfigurationsänderung.

## 3. Scope
**In Scope**: Beitragserkennung, eindeutige Status-ID/Autor/Medienidentität, Aktionsleisten- und Button-Integration, Re-Rendering/SPA/virtuelle Timeline, Medien- und HLS-Quellenwahl, Fallbacks bei unbrauchbaren Metadaten oder temporären URLs, Diagnose, Tests und nachgewiesene Performance-/Sicherheitsregressionen in diesen Pfaden.
**Out of Scope**: neues UI, neue Features, neue externe Dienste oder Abhängigkeiten, weitreichende Rewrite-/Refactor-Projekte, Änderungen an Account-/Browser-/Tampermonkey-Sicherheit, Umgehung von X-Zugriffs-/Inhaltsgrenzen, Veröffentlichung während Entwicklung. Keine projektfremden Dateien verändern (insbesondere xcodex-costs.user.js); keine Nutzerprofile, Downloads oder alte Versionsarchive verändern. Neue Berechtigungen benötigen gesonderte Freigabe.
**Zielversion**: 1.0.68 als reversibler Vorschlag für erstes neues Build; vor Build freie Patchnummer samt vorhandenen lokalen Archiven prüfen. Reproduzierbaren Einzeldatei-Build beibehalten, Versionsregeln aus AGENTS.md beachten.

## 4. Meilensteine, Abhängigkeiten und Gates

| ID | Arbeitspaket / Ergebnis | Voraussetzung | Gate / Verifikation |
|---|---|---|---|
| M0 | Plan, Scope, Checkliste, Handoff und isolierter Branch | bestätigte Basis | nur Dokumentation; Main unverändert |
| M1 | Vollständige Abhängigkeits- und Fehlermatrix; reproduzierbare Baseline | M0 | Build/Syntax/225 Tests; konkrete Fundstellen, vorhandene Fallbacks, echte vs. simulierte Risiken |
| M2 | Vergleichbarer Kompatibilitäts-Testkorpus und rote Regressionen | M1 | Altstand gegen gezielte DOM-, Daten- und Ressourcenvarianten prüfen; Sollverhalten je Fall vor Fix festlegen |
| M3 | Beitrag/Identität/Aktionsleiste/SPA robuster machen | M2 | Varianten robust, genau ein Button pro geeignetem Beitrag, keine falschen Zuordnungen oder Fremdklicks |
| M4 | Medienquellen/Fallbacks resilient gestalten | M2; Identität aus M3 | Quellen pro Status-/Media-ID zugeordnet; alte und neue Pfade, Antwortschema-/Endpunktausfälle, HLS-Audio und Chronologie grün |
| M5 | Fehlerdiagnose, Begrenzungen und Regressionen | M3/M4 | nachvollziehbare Ursachen ohne Secrets, begrenzte Retry-/Observer-/Cache-Last, Sicherheitsprüfungen erhalten |
| M6 | Gesamtprüfung und praktische Vergleichstests | M5 | Testmatrix vollständig ausgewertet, reale verfügbare Beiträge, Browser- und Dateinachweise; Einschränkungen transparent |
| M7 | Unabhängiger Review und technische Abnahme | M6 | Agent A liest gepushten Diff, prüft relevante Pfade und Belege; Nutzer entscheidet über Abnahme |
| M8 | Optionale Veröffentlichung | M7 + ausdrückliche Freigabe | geprüfte Bytes beibehalten; Main, Tag, Release, Greasy Fork und Hashes unabhängig bestätigen |

### M1 – Analyse/Baseline
AGENTS.md, AGENT_STATUS.md und memory-Dateien lesen; vor Browserarbeit zusätzlich verbindliche Browserstartdoku. Git-Status/HEAD/Branch prüfen, fremde Änderungen schützen. Build/Syntax und alle vorhandenen Tests unverändert ausführen. Für jede Abhängigkeit (DOM-Selektoren, Rolle, Wrapper, React-Struktur, Status-URLs, API-Antwortschema, Video-/Audio-URL-Muster, Player, Picker, Cache) dokumentieren: Fundstelle, erwartetes Signal, heutiger Fallback, was bei Ausfall geschieht, Auswirkung, Testabdeckung, Priorität. Dokumentierte Altfehler und Regressionshistorie berücksichtigen; Legacy-Conversation-Ausfall ist aus Code/Projektbericht bekannt, nicht neu live nachgewiesen. Keine bloßen Vermutungen als Fehler bezeichnen.

### M2 – Veränderungssimulation
Kleine synthetische, lizenz-/datenschutzverträgliche Fixtures; anonymisierte minimale Strukturen statt gesamter echter Seiten oder Sessions. Gegen Baseline und Kandidat denselben Korpus laufen lassen. Positive und negative Kontrollen; Veränderungsfälle einzeln sowie sinnvolle Kombinationen. Bestehende Tests nicht abschwächen. Quantitatives Ergebnis: bestandene / erwartete Fälle je Kategorie und Fälle, die erst nach Änderung bestehen. Fälle, für die keine sichere Quelle mehr existiert, erwarten ausdrücklich kontrolliertes Nicht-Speichern.

### M3 – DOM/Identität/Integration
Hierarchische/semantische Erkennung von Beiträgen und passenden Aktionsleisten prüfen; alternative Statuslink- und Medienmerkmale kombinieren. Keine blinde heuristische Auswahl bei mehreren widersprüchlichen Beiträgen/Autoren. Robust gegen Wrapper, Attributumbenennung, Reihenfolge, verschachtelte Zitate, recycelte/neue Artikel und Navigation ohne Reload. Klick/Observer-Lebenszyklus idempotent, keine Duplikate oder Eingriffe in native X-Aktionen. Bestehendes Design und Interaktion beibehalten.

### M4 – Daten-/Medienauflösung
Bestehende DOM-, React-, Syndication-, Legacy- und Resource-Timing-Wege evaluieren; Fallbacks nach belegtem Nutzen und unabhängigen Fehlerursachen, ggf. zentrale Normalisierung statt verstreuter Sonderfälle. Unbekannte oder veränderte Antwortschemas kontrolliert behandeln; API-/Tokenfehler nicht durch unbegrenzte Wiederholungen verschärfen. Player erst bei Bedarf sicher zum konkreten Medium auflösen. HLS-Master/Audio, neuere URL, Pufferverlust, parallele Wiedergabe, Cache-Invalidierung, Abbruch und Transfervalidierung erhalten. Keine Zugriffs-/Berechtigungsumgehungen oder neue unfreigegebene Hosts.

### M5 – Fehlerdiagnose/Performance
Vorhandene Logging- und Fehlerpfade verwenden; unterscheiden, ob kein Beitrag, unklare Zuordnung, Quelle fehlt, Antwortformat geändert, Quelle abgelaufen, Audio fehlt, Transfer scheitert oder Nutzer abbricht. Keine Tokens, Cookies, vollständigen signierten URLs, Nutzerdaten oder externe Telemetrie. Baseline gegen Kandidat bei gleichem Szenario messen: Zeit bis Button, Klick bis Picker/Downloadstart (Cache kalt/warm getrennt), Requests, Cache-/Observer-Größe und CPU/Heap bei Scrolling/Re-Render. Messmethodik, Streuung und Schwellen vor Umsetzung in M1 festlegen; keine unerklärte relevante Verschlechterung. Rate/Retry-/Abbruchgrenzen und Netz-/Datei-Validierung nicht schwächen.

### M6 – Testmatrix (Mindestabdeckung, konkrete Fälle in M2)
| Kategorie | Gezielte Störung | Erwartung |
|---|---|---|
| Beitrag | article/role/Wrapper verändert, Selektor fehlt | sicher erkennen, andernfalls kein falscher Button |
| Identität | React-Props fehlen, Statuslinks umgeordnet, Zitat/Repost/Antwort/Selbstzitat, widersprüchliche IDs | richtige eigene Status-/Autor-/Media-ID oder kontrolliert ablehnen |
| UI | fehlende role/aria-/Engagement-Marker, neu gerenderte/virtuelle DOM-Knoten | genau ein Button, native Aktionen unbeeinträchtigt |
| Medien | img/srcset/source/Poster/MP4/GIF/HLS, 1 bis mehrere Medien | korrekte Anzahl/Reihenfolge/Dateiname, keine fremden Medien |
| API/Metadaten | Teilantwort, Schemaänderung, 404/401/403/429, Timeout, invalide JSON | alternative zulässige Quelle oder Fehler; begrenzte Requests |
| HLS | erneuerter/abgelaufener Master, verspätete Observer-Einträge, Pufferverlust, mehrere Player, fehlende Tonspur | aktuelle korrekt zugeordnete Quelle; vollständiges Audio oder bestätigte Stille; sonst Fehler |
| Download | lange Datei, Abbruch, Picker nicht verfügbar, Transferfehler | vollständige Dateien, keine 0-Byte/falsche Erfolge, Fallback/Abbruch korrekt |
| Sicherheit/Last | unzulässiger Host, ungültige Medien, schnelle Navigation, viele Beiträge | Validatoren greifen; keine Leaks, Duplikate, ungebremste Last |

Praktisch: Agent B nutzt nur das eigene bereits eingerichtete Playwright-Profil gemäß AGENTS und Browserdoku, niemals parallel eine zweite Instanz. Reale Timeline/Detailansicht und verfügbare bekannte Problemfälle plus frische Beispiele (Bilder, GIF, MP4, HLS mit/ohne Audio, mehrere Medien, Zitate/Reposts/Antworten). Für jede Kategorie mindestens ein verfügbares Beispiel oder dokumentierter Blocker; Wiederholung bei zeit-/Cacheabhängigen Fällen. Medienzahl, Dateiname/Zuordnung, Bytes, Hash (wenn stabil/Referenz vorhanden), Container/Streams und vollständige Dekodierung belegen. Keine großen Prüfdaten committen; nur kompakte Nachweise. Native Dialogmatrix und Stille-Gegencheck separat: Playwright-Abfangpfad gilt nicht als nativer Dialog; falls echte Prüfung nur im Nutzerbrowser möglich, vorher Freigabe einholen bzw. Nutzerprüfung anfordern. Fehlende Prüfung nicht als bestanden markieren.

## 5. Risiken und Gegenmaßnahmen
| Risiko | Wirkung | Gegenmaßnahme |
|---|---|---|
| X verändert DOM oder interne Daten | Button fehlt, falsche Identität | unabhängige Signale und negative Kontrollen; sichere Ablehnung |
| X stellt Metadaten/Streams nicht mehr bereit | Download unmöglich | erlaubte alternative Quellen; keine Garantie/Umgehung |
| Mehr Fallbacks erhöhen Last und Fehlzuordnung | Performance/Dateifehler | Priorisierung, kontrollierte Budgets, Identitäts- und Inhaltsprüfung |
| Browser-/API-Unterschiede | native Dialoge oder Audio ungetestet | Testmatrix, getrennte Nachweise, ggf. gezielte Nutzerprüfung |
| Push auf Main löst Auto-Update aus | ungewollte Veröffentlichung | Review-Branch, Main-/Webhook-Check, Freigabe-Gate |
| Tests passen nur zu heutigen Fixtures | falsches Sicherheitsgefühl | gezielte Mutation, Kombinations- und Live-Tests, klarer Geltungsbereich |
| Öffentliches Repo / Profile / Testmedien | Datenabfluss oder fremde Änderungen | minimierte anonymisierte Belege, keine Secrets, Projektregeln |

## 6. Offene Annahmen und Entscheidungen
- A1 (reversibel): Wiederverwendung des modularen Bestands, kein Rewrite; Architekturentscheidung nach M1 überprüfen.
- A2 (reversibel): Review-Branch und Ziel 1.0.68; tatsächliche Buildnummer nach Versionsprüfung.
- A3 (reversibel): Offline-Fixtures plus vorhandenes Testharness ohne externe Laufzeitabhängigkeiten; genaue Variante nach M1/M2 festlegen.
- A4 (offen): Welche DOM-/API-Änderungen X künftig vornimmt, ist unbekannt. Abnahme gilt nur für dokumentierte Szenarien; keine absolute Zukunftsgarantie.
- A5 (offen): Verfügbarkeit realer Referenzposts, native Chrome-/Yandex-Dialoge und bestätigter stummer Medien; bei nicht verfügbarem Referenzmaterial gleichwertige zulässige Beispiele suchen und Lücken festhalten.
- A6 (kritisch): Main-Push/Veröffentlichung, neue Berechtigungen, Änderungen an Profilen oder externen Diensten nur nach expliziter Freigabe. Technische Abnahme kann ohne Veröffentlichung erfolgen; unerfüllte relevante Prüfungen dürfen nur mit ausdrücklicher, dokumentierter Abweichungsentscheidung des Nutzers akzeptiert werden.
- A7 (reversibel): Zeit-/Last-Grenzen werden nach Baseline-Messung begründet festgelegt; keine erfundenen Zeitversprechen oder absoluten Schwellen.

## 7. Definition of Done / technische Abnahme
1. Alle 225 Baseline-Tests (oder nachgewiesen gleichwertige unverändert erhaltene Prüfungen) sowie sämtliche neuen Pflichtfälle bestehen; Alt-/Neukorpus und konkret verbesserte Fälle sind ausgewiesen.
2. Build reproduzierbar, Syntax grün, Version/Init-Log/Archiv/Changelog konsistent; alle relevanten Quellen- und Output-Änderungen reviewbar.
3. Für getestete tolerierbare Änderungen bleiben Button, Beitragsidentität und richtige vollständige Medien erhalten; ohne ausreichende Identität/Quelle korrekter sichtbarer Fehler, keine Fremdmedien, keine Nullbyte-/unvollständigen Erfolge, keine falsche Audio-Stille.
4. Keine unbegründete relevante Regression bei Bedienung, Sicherheit, Last und Leistung; gemessene Vergleiche und Grenzen dokumentiert.
5. Praktische Tests entsprechen M6; jede Lücke mit Ursache und Auswirkung belegt. Offene kritische Befunde verhindern Abnahme. Sonstige Abweichungen nur ausdrücklich vom Nutzer akzeptiert.
6. Plan/Checkliste/Handoff aktuell; Projektstatus, Changelog und Memory entsprechend AGENTS-Regeln aktualisiert. Jeder abgeschlossene Änderungsschritt geprüft, committed und auf Review-Branch gepusht; Commit und Remote-HEAD unabhängig nachgewiesen. Kein unfreigegebener Nebeneffekt.
7. Agent A liest den tatsächlichen gepushten Stand und testet/prüft relevante Fälle nach Möglichkeit unabhängig; Nutzer nimmt konkret ab. M8 ist getrennt und nicht Teil des technischen DoD.

## 8. Laufende Steuerung und Sitzungsabschluss
Agent A verantwortet Plan, Kriterien, Review und Entscheidungsvorlagen; Agent B technische Ausführung. Ein Paket pro logisch zusammenhängendem Meilenstein, ohne unnötige Reparaturserien. Nach jedem Arbeitspaket: Belege, aktualisierte Checkliste, Handoff-Eintrag, Commit/Push und unabhängige Prüfung. Neue Erkenntnisse erhalten neue IDs, Quelle, Priorität, Abhängigkeit, erwarteten Nachweis; Scope-Erweiterungen nur begründet und gegebenenfalls freigegeben. Keine zusätzliche Arbeit nach erreichtem DoD ohne neuen konkreten Bedarf.
