# HANDOVER v1.0.44 — X-Update 2026-12-12 (lokale Testfassung)

Stand: 2026-12-12. **Nicht veröffentlicht.** Veröffentlicht ist weiterhin v1.0.43.

## Ursache des Ausfalls

X.com hat am 2026-12-12 das Frontend auf „x-web“ umgestellt (im Playwright-Profil belegt):

- `article[data-testid="tweet"]` existiert nicht mehr (0 von 11 `article`); nur noch
  2 `data-testid`-Attribute auf der ganzen Seite.
- Tweets: nacktes `<article>` bzw. `div[role="article"][data-href="/user/status/ID"]`.
- Kein `<time>`-Element mehr (getTweetId-Fallback über Status-Links trägt).
- `div[role="group"]` wird auch für die Video-Gruppe benutzt (`aria-label="Video"`);
  die Antwortleiste trägt Zahlen im aria-label (z. B. „1 Antwort“).
- `[data-testid="User-Name" | "tweetPhoto" | "videoPlayer" | "videoComponent"]`
  fehlen; Medienbilder sind `img[src*="pbs.twimg.com/media/"]`, Videos
  `<video poster="…amplify_video_thumb/…">`.
- `/i/api/2/timeline/conversation/<id>.json` → HTTP 404 `code 34`;
  `abs.twimg.com/responsive-web/client-web/main.js` → 404 (Live-Bearer-Quelle).
- `cdn.syndication.twimg.com/tweet-result?id=…&token=…` liefert weiterhin
  `mediaDetails` (Fotos + Video-Varianten). Token:
  `((id/1e15)*Math.PI).toString(36).replace(/(0+|\.)/g,'')`.

## Änderungen in v1.0.44

- `CONFIG.tweetSelector = 'article'` (deckt altes `article[data-testid="tweet"]`
  und neues nacktes `article`).
- Neu `findActionBar(tweet)`: nimmt die `div[role="group"]` mit Ziffern im
  `aria-label`; das erste `role="group"` ist im neuen DOM die Video-Gruppe.
- `createButton`: klont den letzten Wrapper mit genau EINEM Button (der
  Teilen-Container enthält im neuen DOM zwei); entfernt im
  `.x-engagement-pill` alles außer dem SVG.
- `getHandle`: Fallback über `/handle/status/<id>`; `getTweetId`: zusätzlich
  `data-href` des umgebenden Containers.
- `playerBelongsToTweet`: Player in `[data-slot="embedded-tweet-frame"]` immer
  fremd; ohne Status-Link entscheidet der Host-Tweet (neues DOM).
- `fetchTweetData`: zuerst Syndication (kein Bearer nötig), Legacy-Conversation
  nur noch Fallback.
- `findPosterElementByMediaId`/`resolvePosterVideoUrls`: `video[poster]` und
  `div[role="group"]` als Player.
- `processTweet`: eingebettete Quote-Artikel werden übersprungen.

## Nachweise

- `node --check` OK; 128/128 Subtests (11/16/41/23/18/19), Node.js 22.24.0.
  Zwei Test-Mocks an das neue DOM/Verhalten angepasst (`dom-media`, `download-flow`).
- Datei: `Ausgabe/xLoader-v1.0.44.user.js`, 183.569 Bytes,
  SHA-256 `B09271C3B138E96D184DA2D1767E5DEF8D4FD579313274ABB4547D90006F8CC5`.
- Installation: Tampermonkey-Dateiimport im Playwright-Profil (vorher 1.0.42);
  Dashboard zeigt xLoader 1.0.44/183 KB, aktiviert.
- `https://x.com/AISafetyMemes/status/2112387283538313469`: Konsole
  `[xLoader] xLoader v1.0.44 aktiv`, „Initialer Scan: 8 Tweet(s)“, 3 sichtbare
  `button[data-xloader]`, „Prefetch abgeschlossen … (1 Medium)“ (Syndication).
  Screenshot `Ausgabe/xloader-1.0.44-button.png`.

## Grenzen / offen

- Echter Download inkl. nativem Speichern-Dialog nicht automatisiert getestet
  (nativer Picker ist per Playwright nicht bedienbar). Nutzer-Klicktest offen.
- Video-/GIF-Download im neuen Frontend nur über Syndication-Mechanik geprüft,
  nicht mit echtem Transfer.
- Geschützte (nicht öffentliche) Tweets: Syndication liefert keine Medien; die
  alte Conversation-API ist tot. Ersatz (GraphQL) nicht umgesetzt.
- Keine Veröffentlichung: Commit, Tag, GitHub-Release, Greasy-Fork-Sync offen.
