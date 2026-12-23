# HANDOVER v1.0.60 — Repost-/Antwort-Kontext: Tweet-ID und Autor aus dem Tweet selbst

Stand: 2026-12-23. **Lokale, geprüfte Fassung; nicht veröffentlicht, kein Commit, kein Push,
kein Tag, kein Release, kein Greasy-Fork-Sync.** Veröffentlicht bleibt **v1.0.58**
(Commit `85c3ac8`, Tag/Release `v1.0.58`, Greasy Fork 1.0.58). Der vorherige Review-Stand
v1.0.59 (`a813648` + Doku-Commit) bleibt auf `review/v1.0.59`; die v1.0.60-Änderungen liegen
uncommittet im Arbeitsbaum.

- Branch: `review/v1.0.59` (Änderungen uncommittet; `git status`: `M xLoader.user.js`,
  `M tests/fixes.test.cjs`, weiterhin fremd/unversioniert `xcodex-costs.user.js`).
- Arbeitsdatei: `xLoader.user.js`, `@version 1.0.60`, **223.917 Bytes**, SHA-256
  `696C689EECB546CBD580C652490FF211C02883629732C0F30B576980F30BA1C2`.
  Archiv `Ausgabe/xLoader-v1.0.60.user.js` byteidentisch (223.917 B, gleicher SHA-256).

## 1. Gemeldeter Fall

- URL: `https://x.com/lana231023/status/2135248231663579536?s=20`
  („Eddy the Eagle“ / @lana231023, 22. Dez. 2026, 6:37; Video 00:55,
  Poster `amplify_video_thumb/2135248059135115296/img/T0lSUGq_9cy5kQOy`).
- Im Standard-Downloadordner `E:\Downloads\!rar` lag unmittelbar davor der Fehlerrest
  `@maikpi70_2135248231663579536_1.mp4`, **0 Bytes**, erstellt **23.12.2026 05:00:47**
  (nicht angefasst; Nutzerartefakt).
- Der Dateiname nennt mit `@maikpi70` einen **fremden Handle**, aber die richtige Tweet-ID
  `2135248231663579536` und die Endung `.mp4`.
- Kein Nachweis, ob die 0 Bytes durch Abbruch oder einen Fehler nach dem Bestätigen des
  nativen Speichern-Dialogs entstanden sind (Konsolenlogs des Nutzers liegen nicht vor).
  Belegt ist: Der frühe Speichern-Dialog öffnete vor der Medienauflösung mit dem falschen
  Dateinamen.

## 2. Ursache (belegt im Playwright-MCP-Browser, Originalprofil)

- Der Einzelbeitrag selbst lädt mit v1.0.59 und v1.0.60 im Playwright-Fallback vollständig
  (siehe Abschnitt 4). Der falsche Handle stammt aus dem **Repost-/Antwort-Kontext** des
  x-web-DOM:
  - X-Suche `from:maikpi70 lana231023` (`f=live`) zeigt den Treffer
    „**Maik Pittel hat repostet** Eddy the Eagle @lana231023 …“. Im äußeren `<article>` ist der
    erste reine Profil-Link `/maikpi70` (Repost-Hinweis) **vor** den Tweet-Links
    `/lana231023`; der eigene Status-Link `/lana231023/status/2135248231663579536` folgt.
  - `authorHandleOf(tweet)` nahm bisher den **ersten** reinen Profil-Link → `maikpi70`.
  - `getTweetId(tweet)` fand mit `author = maikpi70` keinen Status-Link dieses Handles und
    fiel auf 2b zurück: erster sichtbarer Status-Link ohne Avatar und ohne
    `/photo|video|analytics` → `/lana231023/status/2135248231663579536` → richtige ID.
  - Kombination: `@maikpi70_2135248231663579536_1.mp4` (Handle des Reposters, ID des
    Original-Tweets).
- Zusätzlich im normalen x-web-DOM desselben Artikels gefunden: Der Avatar des
  **Antwortformulars** (Reply-Composer) ist ein reiner Profil-Link (`/RanzerIngo` im
  Playwright-Profil; im Profil des Nutzers der eigene Account) **im selben `<article>`** wie
  der Tweet, innerhalb eines `<form data-composer="v1">`. `authorHandleOf` hatte keinen
  Formular-Ausschluss und konnte diesen Link ebenfalls als Tweet-Autor nehmen.
- Die reine Profil-Link-Heuristik ist damit grundsätzlich ungeeignet: Repost-Hinweis,
  Antwortfeld-Avatar und Profil-Links von Zitaten sind keine Tweet-Autoren.

## 3. Korrektur (allgemein, kein beitragsspezifischer Fall)

- **`ownStatusLinks(tweet)`** (neu): Status-Links aus dem **eigenen** Artikel; Links in
  eingebetteten Artikeln (`closest(CONFIG.tweetSelector) !== tweet`) werden ausgeschlossen.
- **`getTweetId(tweet)`**: Mehrheits-ID über die sichtbaren Status-Links des eigenen
  Artikels **ohne Handle-Filter**; übersprungen werden `aria-hidden="true"`-Overlays
  (Selbst-Zitat) und Zitat-Badges mit Avatar (`img[src*="profile_images"]`). Der eigene
  Datums-Link plus Analytics/Quotes trägt die Mehrheit; bei Gleichstand gewinnt der letzte
  Link (eigener Datums-Link nach einem Zitat). Fallbacks 2b/3 unverändert.
- **`getHandle(tweet)`**: Leitet den Handle **aus dem Status-Link der ermittelten Tweet-ID**
  ab (`/handle/status/<id>`); das ist der Tweet-Autor, unabhängig von Repost-Hinweis,
  Antwortfeld und Zitat. Der bisherige `authorHandleOf`-Weg bleibt Fallback.
- **`authorHandleOf(tweet)`** (Fallback): überspringt Links in `form` und `[data-composer]`;
  bevorzugt einen reinen Profil-Link **mit Avatar** (Tweet-Avatar) vor avatarfreien Links
  (Repost-Hinweis).
- Version **1.0.60** in Metablock, Changelog-Kopf und Init-Log; keine weiteren
  Funktionseingriffe.

## 4. Automatisierte Tests

- `node --check xLoader.user.js` OK.
- **197/197** Subtests in 12 Dateien, 0 Fehler (Node.js v26.12.1):
  action-bar 11, button-click 7, dom-media 12, download-flow 49, **fixes 32**, hardening 23,
  hls-fallback 11, hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 19,
  watchdog 19. Log: `Ausgabe/dl-test-v1.0.60/TESTLAUF.txt`.
- **7 neue Regressionen in `tests/fixes.test.cjs` (fixes 25→32):**
  - `F14a` getHandle: Repost-Hinweis `/maikpi70` vor Tweet → `lana231023` (nicht Reposter)
  - `F14b` getTweetId: Repost-Artikel → `2135248231663579536`
  - `F14c` getHandle: Repost ohne Analytics/Quotes → `lana231023`
  - `F15a` getHandle: Avatar des Antwortformulars im Artikel → `lana231023`
  - `F15b` getHandle (Fallback ohne Statuslink): Formular-Avatar zuerst → übersprungen,
    `lana231023`
  - `F16` getTweetId: Status-Links im eingebetteten Artikel verschieben die eigene ID nicht
    (äußere ID bleibt)
  - `F17` getHandle (Fallback ohne Statuslink): Profil-Link mit Avatar vor avatarfreiem
    Repost-Link → `autor`
- **Gegenprobe gegen HEAD (v1.0.59, `git show HEAD:xLoader.user.js`):** F14a, F14c, F15b
  und F17 rot (`maikpi70`, `RanzerIngo`, `reposter`); F14b, F15a und F16 grün. Belegt, dass
  die Regressionen genau den neuen Fehler abbilden.

## 5. Praktische Prüfung (Playwright-MCP-Browser, eine Instanz, Originalprofil)

- Chromium 1247, Tampermonkey 5.5.1, Profil `…\Google\Chrome for Testing\User Data`.
  v1.0.60 per Tampermonkey-Dateiimport (`ask.html`, „Update“ von v1.0.59 auf v1.0.60)
  installiert; Dashboard: xLoader **1.0.60**, 223 KB, aktiviert. Keine Erweiterung
  entfernt/deaktiviert, keine parallele Instanz.
- Startlog auf der echten X-Seite: `xLoader v1.0.60 aktiv — überwache article …`;
  Download-Button am Beitrag `lana231023/status/2135248231663579536` vorhanden.
- Klick (Playwright fängt `showSaveFilePicker` ab → Browser-Download-Fallback):
  `Lade Medien 1/1 → @lana231023_2135248231663579536_1.mp4` → `Gespeichert: …`,
  Badge zurück auf „Medien herunterladen“, keine Toasts.
- Datei: **5.508.956 Bytes**, SHA-256
  `3633C9342389F5AB9EB90702AAEE4F13F79B46EE8E0D49094C0A46F720630D0D`,
  MP4 `ftypiso6`, **H.264 720×1280** (55,124 s) + **AAC** (55,171 s), Container 55,191 s,
  `ffmpeg -v error -i … -f null -` Exit 0 (keine Decode-Fehler).
  Ablage: `Ausgabe/dl-test-v1.0.60/@lana231023_2135248231663579536_1.mp4`.
- Drei unabhängige Playwright-Downloads (05:02:44, 05:06:14, 05:10:56) sind **byteidentisch**
  (5.508.956 B, gleicher SHA-256): Einzelbeitrag, Repost-Suchtreffer (Button im inneren
  Artikel) und v1.0.60 nach dem Update.
- **Nicht erneut prüfbar:** der native Windows-Speichern-Dialog bzw. der
  `FileSystemFileHandle`-Schreibpfad. Playwright fängt `showSaveFilePicker` ab; ein
  Main-World-Hook wurde vom Userscript (Tampermonkey-Sandbox) nicht gesehen. Der
  Handle-Schreibpfad ist seit v1.0.58 unverändert; in v1.0.58 mit externem Chrome und echtem
  Dialog praktisch belegt (16/16 Dateien). Der Main-World-Hook wurde durch Neuladen der
  Seite entfernt (nichts dauerhaft verändert).

## 6. Offen / nicht angefasst

- **Keine Veröffentlichung:** kein Commit, kein Push, kein Tag, kein GitHub-Release, kein
  Greasy-Fork-Sync. v1.0.60 liegt lokal in `xLoader.user.js` und
  `Ausgabe/xLoader-v1.0.60.user.js`; im Playwright-Profil (Tampermonkey) ist sie installiert.
- Der Nutzer sollte v1.0.60 in seinem normalen Browser testen (dort lag der 0-Byte-Rest).
- `E:\Downloads\!rar\@maikpi70_2135248231663579536_1.mp4` (0 B, 05:00:47) bleibt als
  Nutzerartefakt unangetastet.
- `xcodex-costs.user.js` unberührt; `E:\Downloads\!rar` im Übrigen unverändert.
- Browser bleibt mit einem Tab auf der gemeldeten X-URL offen (eine Instanz).
