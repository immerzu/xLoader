# HANDOVER v1.0.47 — Videoquellen ohne Medien-API (Player starten + HLS)

Stand: 2026-12-19. **Lokale Testfassung, nicht veröffentlicht** (veröffentlicht ist v1.0.46).

## Fehlerbild

Nutzer: Auf `https://x.com/maikpi70/status/2133781492044370192?s=20`
(Video, `amplify_video_thumb/2133780168271351808`) meldete xLoader beim Klick
„Keine Quelle … gefunden“.

## Analyse (Playwright-Profil, 2026-12-19)

- `cdn.syndication.twimg.com/tweet-result` liefert jetzt **HTTP 403** — auch für
  andere Tweets (GtzFrmming 2026-12-18 war noch 200) und per PowerShell ohne
  Token. Die alte `conversation.json` ist seit 2026-12-12 404. Damit ist die
  Medien-API komplett weg; es bleibt nur DOM + Performance-Buffer.
- Das neue X-Web liefert Videos **nicht mehr als progressive MP4-URL**, sondern
  als HLS: Master-Playlist
  `video.twimg.com/amplify_video/2133780168271351808/pl/XRZ2NxE79E1nD6Bb.m3u8`,
  Video-Varianten `.../pl/avc1/720x1280/….m3u8`, getrennte Audiospuren
  `.../pl/mp4a/128000/….m3u8`, Segmente `.m4s`. Die Master-Playlist ist per
  HTTP 200 abrufbar (Varianten 320x568, 480x852, 720x1280 + Audiogruppen).
- v1.0.46 startete den Player mit `player.click()` = `<video>.click()` — das
  bewirkt im neuen DOM **nichts** (Video bleibt `paused`, keine
  video.twimg.com-Einträge). `resolvePosterVideoUrls` suchte zudem nur
  progressive MP4s. Ergebnis: keine Quelle.

## Änderungen in v1.0.47

- `clickVideoPlayerToPlay(player)`: Bei `<video>` wird der sichtbare
  Abspielen-Button der Video-Gruppe geklickt
  (`closest('div[role="group"]').querySelector('button:not([aria-hidden="true"])')`)
  — im Test der 48-px-Button „Abspielen“. Sonst wie bisher `player.click()`.
- `hlsMasterPlaylistUrl`, `hlsVideoVariantUrl`, `collectVideoSourcesMap`,
  `findVideoSourcesInPerformance`: finden im Performance-Buffer progressive
  MP4s (altes Frontend) oder HLS; Master-Playlist (`/pl/<id>.m3u8`) hat Vorrang
  vor Video-Varianten (`/pl/<name>/<auflösung>/<id>.m3u8`); reine Audiospuren
  (`/pl/mp4a/…`) werden ignoriert.
- `resolvePosterVideoUrls`: startet die Wiedergabe über den Play-Button, pollt
  bis 5 s auf progressive MP4 oder Master-Playlist, weicht erst nach der
  Deadline auf die Video-Variante aus. `finally` pausiert das vom Resolver
  gestartete Video (stumm).
- `performanceHlsFromTweet`: wählt die Master-Playlist vor der Variante (vorher
  wurde die zuletzt geladene Variante ohne Audiospur genommen).
- `loadItemsLive`: Live-Token-Retry nur noch bei 401/403 (nicht bei totem 404).
- `failPrefetch`: kein Retry mehr bei 404 (neben 401/403/429).
- Neuer Test `tests/hls-sources.test.cjs` (5 Subtests).

## Nachweise

- Datei `Ausgabe/xLoader-v1.0.47.user.js`, 189.411 Bytes, SHA-256
  `D71E323BA36946C1298CCA47F7612CE88BBDF3322510EDB17D978ED1914D1996`.
- `node --check` OK; 141 Subtests grün in 9 Dateien: action-bar 8, dom-media 11,
  fixes 16, download-flow 41, hardening 23, progressive-media 18, watchdog 19,
  hls-sources 5.
- Im Playwright-Profil installiert (1.0.46 → 1.0.47, finale Bytes),
  Konsole `xLoader v1.0.47 aktiv`, Buttons vorhanden.
- Mechanik im Browser belegt: frisches Laden → Video `paused`, 0
  video.twimg.com-Einträge; Play-Button der Gruppe (48 px, aria-label
  „Abspielen“) geklickt → Video spielt (`blob:`), Performance-Buffer enthält
  die Master-Playlist `…/pl/XRZ2NxE79E1nD6Bb.m3u8?tag=29&v=f89` sowie
  Varianten/Audio; danach pausiert.
- Master-Playlist per HTTP 200 gelesen (Varianten + Audiogruppen, Subtitle
  `subs` wird von `hlsResolve` ignoriert).

## Offen / Grenzen

- Der vollständige Ablauf Klick → Dateiauswahl → HLS-Segmente → fertige MP4
  ist im Playwright-Profil nicht end-to-end testbar (nativer Speichern-Dialog
  blockiert; bekannte Umgebungsgrenze). Nutzer muss in Yandex bestätigen.
- Broadcast/Player-Cards, die eine API brauchen, bleiben ohne Quelle.
- Veröffentlichung von v1.0.47 nur auf Auftrag.
