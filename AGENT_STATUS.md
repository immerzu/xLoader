# AGENT_STATUS — xLoader

Laufender Arbeitsstand. Bei Sitzungsbeginn zuerst diese Datei lesen, danach
`memory/MEMORY.md` (Projekt-Index; eine `memory/README.md` gibt es hier nicht)
und `memory/FACT.md`. Marker: `[V]` verifiziert, `[M]` manuell/Nutzerbestätigung,
`[S]` unsicher oder ungeprüft.

Stand: 2026-12-12

## Gesamtziel

xLoader (Tampermonkey-Userscript für X.com/Twitter) stabil und dokumentiert
halten: veröffentlichte Version v1.0.43, lokale Tests grün, Doku/Git/Online-Stand
konsistent. Releases, Tags, Pushes und Löschungen nur mit Auftrag/Freigabe.

## Aktueller Auftrag

xLoader nach dem X-Update vom 2026-12-12 wieder benutzbar machen und
veröffentlichen. [V] erledigt: v1.0.45 veröffentlicht (Commit `9d7ef7f`,
Tag `v1.0.45`, GitHub-Release, Greasy Fork 1.0.45).

## Erledigt

- 2026-12-19: **v1.0.53 (lokaler Stand, nicht veröffentlicht): HLS-Videos
  ohne Datei-Handle und bei mehreren Videos.** Belegt mit v1.0.52:
  TDrygala/…2133941013274038377 und NewEarthquake/…2134200406486184406
  scheiterten ohne nutzbaren `showSaveFilePicker` an
  `HLS_PICKER_REQUIRED` (Toast „1 von 1 fehlgeschlagen …“); mit OPFS-Handle
  laden beide vollständig (12.959.353 B / 10.959.820 B). fz_yuiwazurai/…
  2134193627106783422 (3 Videos + 9 Bilder) brach beim 2. Video ab (1/12).
  Fix: `saveBlobDownload` + `downloadHlsFile(..., memoryTarget)` (Blob →
  GM_download, Fallback `<a download>`); Handle-Streaming bleibt bevorzugt;
  `NotAllowedError` → Fallback, `AbortError` bleibt Abbruch. 202.420 Bytes,
  SHA-256 `C9631A2A10DA1E8644523A4308015656A188375458B6996A2C5A47C150F1C913`;
  167/167 Tests in 12 Dateien (hls-fallback 5 neu, download-flow 42). Ohne
  Handle: TDrygala 12.959.353 B SHA `1b3c90f8…`, NewEarthquake 10.959.820 B
  SHA `4ed457a2…` – byteidentisch mit Handle-Downloads (GM_download(blob:)
  → Playwright-Artefakt). fz 12/12 Medien (1 Handle + 2 Memory + 9 JPEGs). [V]
- 2026-12-19: **20/20 Video-Beiträge aus /home validiert** (Debug 1.0.53.1
  + OPFS-Handle): 29 Dateien (28 MP4 + 1 JPG), alle `ftyp isom` und
  `<video>`-Metadaten OK; 4K bis 174.911.450 B, Zitate/Reposts/mehrere
  Videos (InsidConflict, freiformation 5×4K). Nicht abgeschlossen/nicht
  gewertet: OliverJanich (1274+1274 Segmente, 52 % in ~5 Min.),
  Deu_Kurier 46:10, MarioNawfal (33 % nach 200 s Testfenster),
  tomregenauer – Browser verlor alle Tabs (about:blank), Dateien 0 B.
  Details + Tabelle: `HANDOVER_v1.0.53.md`. [V]

- 2026-12-19: **v1.0.52 (lokaler Stand, nicht veröffentlicht): toter
  Klon-Button nach X-Re-Render behoben.** Belegt mit v1.0.51: X ersetzt die
  Aktionsleiste durch eine Kopie des Buttons (`data-xloader` bleibt, Listener
  weg); `processTweet` hielt die Kopie für `existingButton`, Klicks blieben
  wirkungslos (SHomburg/…2134177829084356950, fz_yuiwazurai/…2134193627106783422;
  DOM-Trace: id 8 um 107,9 s ohne xLoader-Log). Fix: Capture-Listener
  `handleXLoaderClickCapture` auf `document` (in `init` registriert), direkter
  Button-Listener entfernt. 197.064 Bytes, SHA-256
  `BDF6FB3352E96CA261193244456812B3C5A54A3996876616E76703CF7490CB72`;
  161 Subtests grün in 11 Dateien (button-click 7 neu). Debug-Kopie 1.0.52.2–4:
  Klick → Capture → `onDownloadClick` → `picker start @SHomburg_…_1.mp4
  active=true` bzw. `@fz_yuiwazurai_…_1.mp4 active=true` → `AbortError`
  „Intercepted by Page.setInterceptFileChooserDialog()“. **Regulärer
  Speicherdialog in Playwright nicht erreichbar; Dialog-Download nicht
  bestätigt, manuelle Prüfung in `HANDOVER_v1.0.52.md` Abschnitt 5.**
  Finale 1.0.52 im Profil, Debug gelöscht. [V]
- 2026-12-19: **Widerspruch 22/23 Medien geklärt:** Die 20-Beiträge-Tabelle
  enthält 23 Medien (18×1 + hota_pachi 3 + yeodangjeodang 2 = 23), geladen
  23/23; die Summenzeile „22/22“ in `HANDOVER_v1.0.51.md` war ein
  Rechenfehler und ist korrigiert. [V]
- 2026-12-19: **WebP 940 B** (`Sharkgta777D2nd/…2134185340076486985`):
  RIFF-Größe 932 + 8 = 940 = Dateigröße; VP8 200×200; `?format=jpg&name=orig`
  und `name=large` liefern ebenfalls nur 200×200 (3.012 B JPEG) bzw. 940 B
  WebP → vollständiges Originalmedium, kein Vorschaubild. [V]

- 2026-12-19: Gemeldeter Fall `KarlKautabak/status/2134183558516220145` (in der
  Timeline kein Button): Ursache belegt — in /home hat die Engagement-Leiste
  kein `role="group"`/`aria-label`; Aktionen über
  `data-engagement-action="reply|retweet|like"` markiert, nur Video-Gruppe
  trägt `role="group"`. v1.0.51 (195.108 Bytes, SHA-256 `06BA3156…812CC7`):
  `findActionBar`-Fallback über die Marker (Container über dem Marker, Video-
  Gruppen ausgeschlossen); 3 neue action-bar-Tests (11), gesamt 154 grün.
  In Timeline geladen: 7.866.160 B, 576×1024, 76,18 s abspielbar. [V]
- 2026-12-19: 20-Beiträge-Prüfung (Timeline /home + GIF-Live-Suche): 20/20
  Beiträge, **23/23 Medien** (18×1 + hota_pachi 3 + yeodangjeodang 2; frühere
  Summe „22/22“ war ein Rechenfehler) vollständig geladen und validiert (u. a. Video
  1.250.755.511 B 68 Min., 260.675.704 B 73 Min., 68.916.883 B, 2/3-Bilder
  inkl. GM_download-Artefakte, GIF-MP4, WebP, card_img, Bild im Zitat).
  `colon_radio/…2134184824927879426` war extern HTTP 404 (gelöscht); Ersatz
  `yeodangjeodang/…2134184767528518070` (2 GIFs). Details + Tabelle in
  `HANDOVER_v1.0.51.md`. [V]

- 2026-12-19: v1.0.49 veröffentlicht (Commit `848bf65`, Tag `v1.0.49`,
  GitHub-Release mit Asset 192.291 Bytes / `1F42833A…E924BD8`, GitHub-Raw
  byteidentisch, Greasy Fork 1.0.49 inhaltlich identisch 3708 Zeilen; 0
  Workflows vor dem Push). Doku-Abschluss nachgezogen. [V]
- 2026-12-19: v1.0.50 (Badge-Fix): Prozent-Badge hing am 122-px-Wrapper über
  leerer Fläche (Button 44 px); Klick traf den Wrapper statt den Button → keine
  Abbruch-Abfrage. Badge jetzt im Button (`span`, `pointer-events:auto`,
  Klick → `btn.click()`). 4 neue `progress-badge`-Tests, gesamt 151 grün in 10
  Dateien. Reale Downloads im Profil (OPFS-Picker statt nativem Dialog):
  SHomburg-Video 4.651.994 B (1920×1080, 18,49 s, abspielbar), oida-Bild
  159.971 B (JPEG), welt-Bild im Zitat 74.400 B (JPEG), 2 PNGs (848.954 B OPFS
  + 807.492 B GM_download-Artefakt), GIF 31.431 B (200×200, 2,26 s), KarlKautabak
  Video 68.916.883 B; Badge-Klick per Maus öffnet „Download abbrechen?“,
  „Nein“ setzt fort. [V]
- 2026-12-19: Medien zitierter Tweets wieder herunterladbar (v1.0.49, 192.291
  Bytes, SHA-256 `1F42833A…E924BD8`): Im neuen X-DOM ist ein Zitat ein eigenes
  `<article>` innerhalb des äußeren Tweets (ohne Aktionsleiste);
  `extractDomMedia`/`performanceHlsFromTweet` verwarfen dessen Medien. Neu
  `elementBelongsToTweet` (auch eingebettete Artikel innerhalb des Tweets
  zählen); `getHandle` akzeptiert absolute Status-Links und `data-href`.
  dom-media-Test B umgekehrt + B2, dom-media 12 → gesamt 147 grün. Im Browser
  belegt: unblogd-Bild 74.400 Bytes (JPEG, 100 %), maikpi70-Bild aufgelöst,
  KarlKautabak-Video 68.916.883 Bytes (100 %), snicklink 30.179.887 Bytes
  (100 %); oida_grantler-Button vorhanden (39×36, Bild aufgelöst). Finale
  1.0.49 im Profil, Debug-Hook entfernt. Nicht veröffentlicht. [V]
- 2026-12-19: v1.0.48 auf Auftrag veröffentlicht: Commit `bbb1b9c` auf `main`,
  Tag `v1.0.48`, GitHub-Release (Asset 190.312 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.48 inhaltlich identisch
  (3676 Zeilen); vor dem Push 0 Workflows. [V]
- 2026-12-19: „lädt Video immer noch nicht“ (v1.0.47) analysiert: End-to-End
  mit Debug-Hook im Browser nachgestellt. `downloadHlsFile` scheiterte nach
  6/114 Fragmenten an `mp4ValidateFragment` (verlangte genau 1 moof);
  X-Web-Segmente enthalten bei Keyframe-Wechseln zwei moof/mdat-Paare (z. B.
  `PAs7nRHjIIfx6_ye.m4s`: styp+moof+mdat+moof+mdat). v1.0.48 validiert alle
  Paare (decodeTime = Minimum). 5 neue `hls-fragment`-Tests, gesamt 146 grün.
  End-to-End im Browser: `hlsResolve` 57+57 Segmente; `downloadHlsFile` done,
  115 Writes, 22.356.150 Bytes, 100 %. Finale 1.0.48 (190.312 Bytes, SHA-256
  `24B7EC36B0985B52A0F072B955AE172A6FD1CC77EB67B1EF22159950F3CDE10A`) im Profil
  installiert (Debug-Hook entfernt); nicht veröffentlicht. [V]
- 2026-12-19: „Keine Quelle“ auf `maikpi70/status/2133781492044370192` (Video)
  analysiert: `cdn.syndication.twimg.com/tweet-result` liefert jetzt generell
  HTTP 403 (auch andere Tweets, auch ohne Token); alte API 404. Das neue X-Web
  liefert Videos nur noch als HLS (Master-Playlist `.../pl/<id>.m3u8`,
  Varianten `/pl/avc1/…`, Audio `/pl/mp4a/…`, Segmente `.m4s`). v1.0.46 rief
  `<video>.click()` auf (wirkungslos) und suchte nur progressive MP4s. [V]
- 2026-12-19: v1.0.47 gebaut (189.411 Bytes, SHA-256
  `D71E323BA36946C1298CCA47F7612CE88BBDF3322510EDB17D978ED1914D1996`):
  Play-Button der Video-Gruppe klicken, HLS-Quellen im Performance-Buffer
  finden (Master vor Variante, Audiospur ignoriert), `performanceHlsFromTweet`
  bevorzugt Master, Token-Retry nur 401/403, kein Prefetch-Retry bei 404.
  5 neue Tests (`hls-sources`), gesamt 141 grün. Im Profil installiert; im
  Browser belegt: Play-Button (48 px) startet Wiedergabe, Master-Playlist im
  Buffer, Master per HTTP 200 gelesen. Nicht veröffentlicht. [V]
- 2026-12-18: v1.0.46 auf Auftrag veröffentlicht: Commit `0c85a05` auf `main`,
  Tag `v1.0.46`, GitHub-Release (Asset 185.579 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.46 inhaltlich identisch
  (3591 Zeilen); vor dem Push 0 Workflows geprüft. [V]
- 2026-12-18: Fehler „Klick auf Video-Vorschaubild öffnet Download“ (Yandex, frisch
  geladener Tweet) als Ursache belegt: Fehlt beim ersten Render kurz das
  `aria-label` der Engagement-Leiste, wählte `findActionBar` (v1.0.45) im
  Fallback die erste Gruppe mit ≥ 2 Buttons — die Video-Gruppe
  (`role="group"`, `aria-label="Video"`, `data-press-control`). Der Button
  landete im Video-Overlay; Klick aufs Bild traf den Download-Button. Im Browser
  nachgestellt (`oldLogicPicksVideoGroup: true`). [V]
- 2026-12-18: v1.0.46 gebaut (185.579 Bytes, SHA-256 `7D17D70A…52BFFB`):
  `findActionBar` überspringt Gruppen mit `video`/`data-press-control`, Fallback
  ist die LETZTE Gruppe mit ≥ 2 Buttons; Video-Resolver pausiert auch direkt
  gestartete `video`-Elemente. 3 neue Tests (action-bar 8), gesamt 136 grün.
  Im Playwright-Profil installiert und geprüft: Button in der Engagement-Leiste
  (x=802/y=562), Klick aufs Vorschaubild spielt ab (`blob:`, `paused: false`).
  Nicht veröffentlicht. [V]

- 2026-12-12: Nutzer bestätigt v1.0.45 im eigenen Chrome („da funktioniert
  alles“). Im Testbrowser bleibt der Klick am nativen Speichern-Dialog stehen
  (Konsole endet nach „Cache-Treffer“, kein Download-Eintrag, keine Datei);
  Playwright kann den OS-Dialog nicht bedienen. [V] [M]

- 2026-12-12: v1.0.45 veröffentlicht: Commit `9d7ef7f` auf `main`, Tag
  `v1.0.45`, GitHub-Release (Asset 184.347 Bytes, Hash = Quelle),
  GitHub-Raw byteidentisch, Greasy Fork 1.0.45 inhaltlich identisch.
  Vor dem Push geprüft: 0 Workflows im Repo → kein CI-Lauf. [V]
- 2026-12-12: Ursache des Ausfalls belegt — X hat sein Frontend auf „x-web“
  umgestellt: `article[data-testid="tweet"]` existiert nicht mehr (0 von 11),
  Tweets jetzt `article` / `div[role="article"][data-href]`, `data-testid`
  praktisch entfallen, `<time>` weg. Zusätzlich abgeschaltet:
  `/i/api/2/timeline/conversation/<id>.json` → HTTP 404 code 34 und
  `abs.twimg.com/responsive-web/client-web/main.js` → 404 (Live-Bearer).
  Syndication (`cdn.syndication.twimg.com/tweet-result?id=…&token=…`) liefert
  weiterhin mediaDetails. [V]
- 2026-12-12: Lokale Testfassung v1.0.44 (183.569 Bytes, SHA-256
  `B09271C3B138E96D184DA2D1767E5DEF8D4FD579313274ABB4547D90006F8CC5`)
  gebaut: `tweetSelector` auf `article`, Aktionsleiste über Engagement-Label
  (`findActionBar`, erstes `role="group"` ist die Video-Gruppe), Handle/ID aus
  Status-Links, Syndication als primärer Medienpfad, `video[poster]`-Poster,
  Quote-Artikel übersprungen. `node --check` OK; 128/128 Subtests grün
  (11/16/41/23/18/19), zwei Test-Mocks an das neue DOM angepasst. [V]
- 2026-12-12: v1.0.45 (184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`):
  `findActionBar` fällt auf Leisten ohne `aria-label` zurück (altes X-DOM),
  Video-Resolver nutzt kein `div[role="group"]` mehr als Player. 5 neue
  Subtests (`tests/action-bar.test.cjs`). Im Profil installiert und auf
  `euroboma/status/2131806349180952596` (2 Buttons stabil) sowie
  `AISafetyMemes/status/2112387283538313469` (3 Buttons) geprüft. [V]
- 2026-12-12: v1.0.44 per Tampermonkey-Dateiimport im Playwright-Profil
  installiert (vorher 1.0.42, aktiv). Auf
  `https://x.com/AISafetyMemes/status/2112387283538313469`: Startprotokoll
  v1.0.44, „Initialer Scan: 8 Tweet(s)“, 3 sichtbare
  `button[data-xloader]`, Prefetch über Syndication erfolgreich
  („1 Medium“). Screenshot: `Ausgabe/xloader-1.0.44-button.png`. [V]

- 2026-12-01: GitHub-„About“-Beschreibung neu gesetzt: Englisch, Deutsch und
  Russisch mit Bildern/Videos/GIFs/HLS, frühzeitigem Speichern-Dialog, Fortschritt
  und Abbruch; das bisherige Feld ersetzt. Remote geprüft. [V]
- 2026-12-01: GitHub-Repo `immerzu/xLoader` geprüft: `README.md` vollständig und
  identisch mit `origin/main`; Homepage-URL leer, keine Topics; Wiki vorhanden,
  aber ohne projektgepflegte Inhalte. [V]

- 2026-11-25: Ordnereingang erneut geprüft (Struktur, Git, Doku, Tests). Quelle
  unverändert (`FEFDD396…D26F`), 128/128 Subtests grün, `main` = `origin/main` =
  `8c40129`. Die drei Dateien aus der Status-Einführung sind weiterhin
  uncommittet (siehe Offene Aufgaben). [V]

- v1.0.43 veröffentlicht und geprüft: Commit `4ffe39d`, Tag `v1.0.43`,
  GitHub-Release, Greasy Fork 1.0.43. [V] [M]
- Doku-Abgleich 2026-11-19: README/FACT/MEMORY/CLEANUP auf v1.0.43; Commit
  `48cdbd8`, gepusht. [V]
- Projektpflege 2026-11-22: Online-Abgleich (GitHub-Raw = Quelle, Release
  v1.0.43, GF 1.0.43 inhaltlich identisch); README-Testlauf 2026-11-22 /
  Node.js 22.23.5; neue Übergabe `memory/UEBERGABE_2026-11-22.md`; Commit
  `1636b43`, gepusht. [V]
- Bereinigung 2026-11-22 nach Freigabe: drei `_tmp_*`-Profilordner
  (15.346 Dateien, 2.700.914.373 Bytes), `Ausgabe/!old/` (126 Dateien,
  90.378.397 Bytes) und Stash `13d788b0…` entfernt; SHA-256-Inventar unter
  `Ausgabe/!old-file-inventory-2026-11-22.txt`; Commit `8c40129`, gepusht. [V] [M]

## Offene Aufgaben

- Lokale Commits ohne Push/Tag/Release: `768b032` (v1.0.50), `ac8db01`
  (v1.0.51), `56a5886` (v1.0.52) und v1.0.53 (dieser Commit). Veröffentlicht
  ist v1.0.49 (`848bf65`); der Nutzer testet die neue Fassung im Yandex.
- **Weiter offen (nativ):** Der native „Speichern unter“-Dialog ist in
  Playwright durch `Page.setInterceptFileChooserDialog` blockiert; der
  dialogfreie GM_download(blob:)-Weg und der OPFS-Handle-Weg sind praktisch
  bestätigt, der native OS-Dialog nicht. `AbortError` (Playwright) wird
  bewusst als Nutzerabbruch behandelt – kein Fallback.
- **Nicht abgeschlossen/nicht gewertet:** sehr lange Videos (OliverJanich
  63 Min. mit 2548 Segmenten, Deu_Kurier 46:10, MarioNawfal,
  tomregenauer): sequenzieller Segmentdownload dauert mehrere Minuten;
  während der Serie verlor der Playwright-Browser alle Tabs (`about:blank`),
  Dateien 0 B. Ursache des Browser-Neustarts nicht belegt. Funktionale
  Auflösung/Fortschritt war sichtbar (OliverJanich 52 %), kein Medienfehler.
- Bei freiformation (5 Videos + 5 Bilder) wurden nur die 5 Videos validiert;
  die 5 Begleitbilder per GM_download nicht einzeln geprüft. Die leere
  `freiformation_…_1.mp4` entstand durch den OPFS-Hook (Datei vor
  `createWritable` angelegt), nicht durch die finale Fassung.
- `xcodex-costs.user.js`: fremd, nicht angefasst/committet.
- Nutzer hat v1.0.45 in seinem Chrome installiert und bestätigt: „da funktioniert
  alles“ (2026-12-12). Der Testbrowser kann den nativen Speichern-Dialog nicht
  bedienen (Klick bleibt in der Dateiauswahl stehen, kein Download, kein Fehler)
  — Umgebungsgrenze, kein Skriptfehler.
- Uncommittet: nur `xcodex-costs.user.js` (fremd, nicht angefasst).
- Keine offene Pflichtaufgabe aus dem letzten Auftrag.
- Optional, nicht beauftragt: GitHub-Homepage (Greasy Fork) und Repository-Topics
  setzen; beides ist derzeit leer.
- Vorgefunden und nicht angefasst: `xcodex-costs.user.js` (34.638 Bytes,
  2026-11-28) im Projektstamm; gehört nicht zu xLoader.
- Bewusst erhalten: `ru-board_xloader_post.md` (historischer Entwurf v1.0.24,
  nicht posten).
- Nicht durchgeführt: Browser-/Tampermonkey-Lauf und Profiländerung (nicht
  beauftragt; für reine Doku-/Skriptpflege nicht nötig).

## Entscheidungen

- Veröffentlichter Stand ist v1.0.45 (vorher v1.0.43; v1.0.44 war nur lokale
  Testfassung). Doku-Pflege erhöht keine Version.
- `memory/MEMORY.md` ist der Projekt-Index; keine zusätzliche
  `memory/README.md` angelegt.
- Löschungen nur nach ausdrücklicher Freigabe; erteilte Freigabe am 2026-11-22
  vollständig umgesetzt.

## Nächster konkreter Schritt

Nutzer testet den Download auf x.com mit v1.0.45. Bei verbleibendem Timing-Fall
(Button fehlt direkt nach dem Öffnen) gezielt mit der Browser-Konsole prüfen;
sonst keine offene Arbeit. Neue Versionen nur nach Auftrag (Build-Regeln in
`memory/FACT.md`).

## Belege

- Ursache 2026-12-12: DOM-Analyse im Playwright-Profil (0/11
  `data-testid="tweet"`, neue `article`/`role="article"`-Struktur,
  `div[role="group"][aria-label="Video"]` vor der Engagement-Leiste);
  `conversation.json` 404 code 34, `main.js` 404. [V]
- Testfassung: `Ausgabe/xLoader-v1.0.45.user.js`, 184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`
  (v1.0.44: 183.569 Bytes, `B09271C3…6F8CC5`). [V]
- Browser-Nachweis: Konsole `[xLoader] xLoader v1.0.44 aktiv`, „Initialer
  Scan: 8 Tweet(s)“, 3 Download-Buttons, „Prefetch abgeschlossen … (1
  Medium)“; Screenshot `Ausgabe/xloader-1.0.44-button.png`. [V]
- Tests 2026-12-12: `node --check` OK; 128/128 Subtests (dom-media 11,
  fixes 16, download-flow 41, hardening 23, progressive-media 18,
  watchdog 19), Node.js 22.24.0. [V]

- Quelle: `xLoader.user.js`, `@version 1.0.45`, 184.347 Bytes, SHA-256
  `6418BC4DB03DB3BE144E778362116F5830D0178B3607A934AAC1497B232C1216`
  (veröffentlichter Stand; vorher v1.0.43, 178.364 Bytes,
  `FEFDD396DC93C4243818DFF68CC217C15285C90B986EDC317FA6A95C7871D26F`).
- Tests 2026-11-25: `node --check` OK; 128/128 Subtests
  (dom-media 11, fixes 16, download-flow 41, hardening 23,
  progressive-media 18, watchdog 19), Node.js 22.23.5. [V]
- Git: `main` = `origin/main` = `8c40129`; Arbeitsbaum sauber, kein Stash. [V]
- Online: GitHub-Raw byteidentisch zur Quelle; GitHub-Release `v1.0.43` kein
  Entwurf; Greasy Fork 1.0.43 (178.340 Bytes) nach Entfernen der GF-eigenen
  `@updateURL`/`@downloadURL`-Zeilen identisch. [V]
- Details: `memory/HANDOVER_v1.0.43.md`, `memory/UEBERGABE_2026-11-22.md`,
  `memory/CLEANUP_2026-10-21.md`, `memory/JOURNAL.jsonl`.
