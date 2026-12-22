# HANDOVER v1.0.59 — Zitat-Badge im x-web-DOM: eigener Statuslink/Autor statt Zitat-ID

Stand: 2026-12-22. **Lokale Testfassung, nicht veröffentlicht, kein Commit/Push/Tag/Release.**
Veröffentlicht bleibt **v1.0.58** (Commit `85c3ac8`, Tag/Release `v1.0.58`, Greasy Fork 1.0.58).

Arbeitsdatei: `xLoader.user.js`, `@version 1.0.59`, **217.295 Bytes**, SHA-256
`8C72905613DDF6E2CF9AEA41A27BB2F07E6178C7D760DE3BB1A76265D4F006D9`.
Archiv: `Ausgabe/xLoader-v1.0.59.user.js`, byteidentisch (gleicher SHA-256).

## 1. Gemeldeter Fall

- URL: `https://x.com/Stephen_1Q/status/2135096010632568994?s=20`
- Nutzer-Toast: **„xLoader: Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)“**.
- Der Beitrag enthält ein Video (`amplify_video_thumb/1980664413393768448`) und einen
  zitierten Tweet von `Juliedonuts/1980664613026066813`.
- Im Browserlauf mit v1.0.58 zeigte sich außerdem: Der Button lud `1/1` als
  `@Juliedonuts_1980664613026066813_1.mp4` (ID/Handle des **zitierten** Tweets)
  und im Vorlauf `Keine Medien für Tweet 2135096010632568994 gefunden
  (Cache + API + DOM). API-Status: 404`.

## 2. Ursache (neues x-web-DOM seit 22.12.2026)

- Im äußeren `<article>` steht der zitierte Tweet nicht mehr als eingebettetes
  `<article data-slot="embedded-tweet-frame">`, sondern als **Badge-Link**
  `<a href="/Juliedonuts/status/1980664613026066813">` mit Avatar-Bild
  (`pbs.twimg.com/profile_images/…`), Text „🇺🇸🍩 JULIE DONUTS 🇺🇸🍩 01:08“.
- Die Status-Links im Artikel in DOM-Reihenfolge:
  1. `/Juliedonuts/status/1980664613026066813` (Zitat-Badge, enthält Avatar)
  2. `/Stephen_1Q/status/2135096010632568994` (eigener Datums-Link „20:32 · 21. Dez. 2026“)
  3. `/Stephen_1Q/status/2135096010632568994/analytics`
  4. `/Stephen_1Q/status/2135096010632568994/quotes`
- `getTweetId` (Schritt 2: erster sauberer Status-Link) und `getHandle`
  (erster Status-Link) nahmen den **Zitat-Badge-Link** → falsche ID/Handle
  (`1980664613026066813` / `Juliedonuts`).
- Folgen: Prefetch/API unter falscher ID (404; Syndication 403), Dateiname mit
  falscher ID/Handle; die Medienauflösung unter der falschen Zuordnung konnte
  leer ausgehen (Toast „Keine abrufbare Medienquelle gefunden“). Das eigene
  Medien-Element (Poster im `div[role="group"][aria-label="Video"]`) liegt
  NICHT in einem Status-Link.
- Es gibt keinen `<time>`-Element mehr im Artikel (`querySelector('time')` → null);
  der Autor ist über reine Profil-Links (`/Stephen_1Q`, 3×) bestimmbar.

## 3. Fix v1.0.59 (nur Namens-/Zuordnungslogik, kein Downloadpfad geändert)

- **Neu `authorHandleOf(tweet)`:** erster reiner Profil-Link (`^/[A-Za-z0-9_]+/?$`,
  ohne App-Pfade wie `home`, `explore`, `i`, `search`, …) im Artikel.
- **`getTweetId(tweet)`:**
  - Schritt 2 neu: bevorzugt den Status-Link, dessen Pfad-Handle dem
    Artikel-Autor entspricht (`Stephen_1Q` → `/Stephen_1Q/status/2135096010632568994`).
  - Schritt 2b/3: Zitat-Badge-Links (enthalten `img[src*="profile_images"]`)
    werden übersprungen; bestehende Reihenfolge/Fallbacks sonst unverändert.
  - Schritt 0 (Statuslink am Medien-Element, Regression F7) bleibt erhalten.
- **`getHandle(tweet)`:** nach dem bisherigen `data-testid="User-Name"`-Pfad
  zuerst `authorHandleOf(scope)`; danach erster Status-Link ohne Avatar
  (Zitat-Badge übersprungen); danach unveränderter `data-href`-Fallback.
- Eingebettete `<article>`-Zitate (alte Struktur, `scope = mediaArticle`) bleiben
  über den bisherigen Pfad korrekt.

## 4. Tests

- `node --check xLoader.user.js` OK.
- **185/185** Subtests in 12 Dateien grün, 0 Fehler (Node.js v26.12.1, 2026-12-22):
  `fixes` **20/20** (+4 neue F11a–F11d), übrige 11 Dateien unverändert
  (action-bar 11, button-click 7, dom-media 12, download-flow 49, fixes 20,
  hardening 23, hls-fallback 11, hls-fragment 5, hls-sources 5, progress-badge 4,
  progressive-media 19, watchdog 19).
- Neue Regressionen in `tests/fixes.test.cjs`:
  - F11a `getTweetId`: Zitat-Badge vor eigenem Datums-Link → eigene ID (Handle-Abgleich)
  - F11b `getHandle`: Zitat-Badge → eigener Autor über Profil-Link
  - F11c `getTweetId`: Zitat-Badge (Avatar) wird ohne Profil-Link übersprungen
  - F11d `getHandle`: Zitat-Badge (Avatar) wird ohne Profil-Link übersprungen
- Gegenprobe gegen HEAD `85c3ac8` (v1.0.58, 181 Tests): F11a–F11d scheitern,
  die übrigen Tests bleiben grün.

## 5. Praxisprüfung mit der finalen v1.0.59

**Umgebung:** Playwright-MCP-Browser (Chromium 1247, PID 31216, **eine** Instanz),
dauerhaftes Profil `C:\Users\lolo\AppData\Local\Google\Chrome for Testing\User Data`.
Tampermonkey 5.5.1 im Profil; v1.0.59 per Tampermonkey-Dateiimport/Update
(1.0.58 → 1.0.59) im Browser installiert. Die Erweiterung wurde nicht entfernt
oder deaktiviert; der Browser blieb offen.

- Seite `https://x.com/Stephen_1Q/status/2135096010632568994?s=20` geladen.
- Startlog: `[xLoader] xLoader v1.0.59 aktiv — überwache article …`
- Button: `Download-Button eingefügt für Tweet 2135096010632568994` (nur 1 Button
  auf der Seite, Titel „Medien herunterladen“).
- Klick (Playwright, echter Mausklick):
  - `Lade Medien 1/1 → @Stephen_1Q_2135096010632568994_1.mp4`
  - `Dateiauswahl wurde von der Umgebung abgefangen; verwende Browser-Download.`
    (Playwright-Umgebungsgrenze, erwartet)
  - `Keine Dateiauswahl verfügbar — lade Medium 1/1 über temporären Browser-Speicher und speichere per Browser-Download.`
  - `Gespeichert: @Stephen_1Q_2135096010632568994_1.mp4`
  - Status: `busy:null`, Badge `100%`, keine Toasts.

**Hinweis:** Der Download lief im Playwright-Browser (Browser-Download); im
Nutzer-Downloadordner `E:\Downloads\!rar` landete durch diese Testläufe keine
neue Datei. Dort lag bereits vor der Sitzung der Fehlerrest
`@Juliedonuts_1980664613026066813_1.mp4` (0 Bytes, 22.12.2026 06:40:05);
er wurde nicht angefasst.

## 6. Offen

- **Veröffentlichung v1.0.59:** nicht erfolgt (kein Commit/Push/Tag/Release;
  Arbeitsbaum mit v1.0.59 + Tests + Doku uncommittet). GitHub/Greasy Fork
  bleiben auf v1.0.58. Veröffentlichung nur auf ausdrücklichen Auftrag.
- In Playwright ist der Dateidialog weiterhin abgefangen (Fallback belegt);
  nativer Dialogpfad wie in HANDOVER_v1.0.58 (externer Chrome) nicht erneut
  geprüft.
- Der 60-s-Timeout/fremde `AbortError`-Fix und DOM-`.m3u8`-Fix aus v1.0.58
  bleiben automatisiert belegt (unverändert).
