---
name: Lolo (Benutzer)
description: Sprache, Tools, Präferenzen und Verhaltensregeln im xLoader-Projekt
type: user
---

## Sprache

- Deutsch — alle Kommunikation auf Deutsch.

## Arbeitsweise (xLoader-spezifisch)

- **Tampermonkey im Playwright-Browser (Dauerregel 2026-12-22):** Der Nutzer hat die Erweiterung manuell hinzugefügt. Nicht entfernen, nicht deaktivieren, nicht aus dem Profil löschen und keine Startflags/Reparaturen anwenden, die Erweiterungen abschalten.
- **Immer nur EINE Browser-Instanz (Dauerregel 2026-12-22):** Niemals parallel eine eigene Profilkopie oder einen zweiten Chrome starten, solange der Playwright-MCP-Browser oder eine andere Instanz läuft. Vor jedem Browserstart die laufenden Browserprozesse prüfen; keine parallelen Instanzen.
- Bestehende Skript-Struktur, Metablock (Grants/`@connect`/`@match`), CONFIG-Muster und UI-Verhalten respektieren; nichts ohne Not umbauen.
- Keine Git-Commits, Pushes, Tags, GitHub-Releases, Greasy-Fork-Veröffentlichungen oder Änderungen der Publikations-/Sync-Konfiguration ohne ausdrückliche Freigabe.
- Release nur nach dem festen Ablauf in `FACT.md` („Build- & Release-Regeln“): Version nie doppelt vergeben, `node --check`, Archivkopie nach `Ausgabe/` (nie committen), Commit+Push → GF-Webhook → Verifikation, GitHub-Release per Windows-`gh` in PowerShell (Git-Bash-`gh` hat keine Credentials), Aufräumen der Release-Notes.
- Git-Autor **immerzu** repo-local setzen (`user.name`/`user.email`), niemals global ändern.
- PowerShell-Befehle ohne `$`-Variablen formulieren (der Bash-Wrapper strippt sie).
- Das Repo `immerzu/xLoader` ist **öffentlich** — keine sensiblen Daten (Tokens, Keys, Secrets, Cookies) in Code, README, Beschreibungen oder Memory-Dateien speichern. Keine externen Abhängigkeiten/Server einführen.
- Dateien komplett lesen, bevor über sie geurteilt oder geändert wird.
