# xLoader — Changelog

## v1.0.70 — R-A6: verschachtelte Beitragscontainer korrekt zuordnen (Review, nicht veröffentlicht)

- Kanonischer Tweet-Besitzer in `src/06-dom-media.js` (`resolveTweetContainer`, `queryTweetContainers`): `<article>` bleibt Tweet-Grenze; alternative Container (`[role="article"]`, `[data-testid="tweet"]`) sind eigenständig ohne umgebenden Treffer oder mit eigener Beitragsidentität; Struktur-Wrapper ohne eigene ID gehören zum umgebenden Tweet.
- Aktionsleistenbesitz, Medienzuordnung, Button-Injektion (`scanInitial`/`processTweet`), Klickzuordnung, `findConnectedTweetById`, Broadcast-Anker und MutationObserver verwenden den kanonischen Besitzer. `CONFIG.tweetSelector` bleibt adaptiv (`article, [role="article"], [data-testid="tweet"]`).
- Tests: `tests/robustness-003.test.cjs` 8/8 (Baseline 1.0.69: 5 rot, 3 Kontrollen grün); gesamt **268/268** in 17 Dateien. Details `docs/ROBUSTNESS_003_R-A6.md`.
- Build: **215.799 Bytes, 4.266 Zeilen**, 16 Module, SHA-256 `8D2D26E4D99ECB25B163C5DA44ED133165F27853CDA5FA3CD05354D83E22A6B0`; `Ausgabe/xLoader-v1.0.70.user.js` identisch.
- Praxis 1.0.70 im eigenen Playwright-Profil: Startlog bestätigt, Detail-Foto 176.242 B (SHA-256 `4C50A845…4C32D`) vollständig gespeichert. Offene [S]-Prüflücken (native Dialogmatrix, Stille, tiefere Realbrowser-Reihe) bleiben dokumentiert; `main` unverändert.

## v1.0.69 — Reviewbefunde R-A1 bis R-A4 behoben (Review, nicht veröffentlicht)

- **R-A1:** `apiMediaFromTweet` dedupliziert über logische Medienidentität (Video-ID/Foto-ID) statt nur über URL; pro Medium wird die beste zulässige Variante gewählt (progressiv vor HLS, höhere Bitrate/Auflösung). Echte Mehrfachmedien bleiben erhalten.
- **R-A2:** Widersprüchliche Identitätssignale (`permalink.restId`, Permalink-Href, `__id`, direkte ID-Felder) werden verworfen (`getTweetId` → `null`, `getHandle` → `unknown`, keine Button-/Download-Nutzung); `renderedTweetMedia` verwirft widersprüchliche Tweet-Props ebenfalls. Konsistente Signale bleiben gültig.
- **R-A3:** `mergeDomItems` dedupliziert direkte Medienquellen und Poster derselben Media-ID sowie doppelte Poster; echte mehrere Poster werden weiterhin beide aufgelöst.
- **R-A4:** `CONFIG.tweetSelector` unterstützt neben `article` auch `[role="article"]` und `[data-testid="tweet"]`; Identitäts-/Medienprüfungen bleiben vorgeschaltet.
- Tests: neuer Korpus `tests/robustness-002.test.cjs` 17/17 (Baseline v1.0.68: 4/17, 13 rot); gesamt **260/260** in 16 Dateien. Details `docs/ROBUSTNESS_002_FIXES.md`.
- Build: **208.831 Bytes, 4.139 Zeilen**, 16 Module, SHA-256 `A52CA1E2524C9C259B80BB4BD254AE0044FA01C0174ED48B6C592DB2FBEB544C`; `Ausgabe/xLoader-v1.0.69.user.js` identisch.
- **Praxis R-A5 (eigenes Playwright-Profil, 1.0.69):** Realbrowser-Median bis Button 654 ms (1.0.67: 862 ms), Heap 127,4 MB (Baseline 108,2 MB; innerhalb M1-Grenze 135,25 MB), Seiten-Requests 112 (gleich). GIF/Mehrfach live: 2 MP4s à 436.881 B / 318.742 B, H.264 ohne Audio, ffmpeg Exit 0. Downloadabbruch live: Popup/Ja → Button frei, kein Toast/Datei/Downloadeintrag. Details `docs/ROBUSTNESS_002_A5_PRAXIS.md`.
- Offen **[S]:** Stille-Browser-Gegencheck (kein verifiziertes stilles Live-Video), native Speicherdialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen; Playwright fängt Picker ab) und tiefere Realbrowser-Reihe; Nutzerentscheidung/Freigabe für M7/M8 nötig. `main` unverändert, kein Main/Tag/Release/GF.

## v1.0.68 — robuste Beitragserkennung, Medienquellen und Diagnose (Review, nicht veröffentlicht)

- Aktionsleiste/Identität (`src/15-ui-init.js`, `src/09-identity.js`): Engagement-Gruppen eingebetteter Artikel, `aria-hidden`- und Video-/Press-Gruppen werden ausgeschlossen; Engagement-Marker unter zusätzlichem Wrapper werden bis max. 4 Ebenen erkannt. IDs werden nur numerisch validiert; ohne belastbares Signal gibt es keinen Button/Prefetch und beim Klick einen sichtbaren Abbruch (`Beitrags-ID nicht erkennbar`) statt einer erfundenen ID/Datei.
- Medien (`src/06-dom-media.js`, `src/07-x-api.js`): `video[poster]` wird als DOM-Quelle erfasst (GIF-Poster → MP4); API-Quellen werden unabhängig gesammelt und per normalisierter URL dedupliziert, `mediaDetails`/`media_details` sowie `video_info`/`content_type`/`bitrate`-Aliase werden toleriert. Allowlist/Validatoren und HLS-/Audio-/Transferpfade bleiben unverändert.
- Diagnose (`src/07-x-api.js`): Live-Token-Fehler enthalten keine Script-URL/Signatur mehr (`kein Token im geladenen Script`).
- Tests: **243/243** in 15 Dateien (225 Bestand + 16 Kompatibilitätskorpus `tests/robustness.test.cjs` + 2 Diagnose `tests/diagnostics.test.cjs`); Korpus gegen Baseline v1.0.67 6/16, gegen Kandidat 16/16. Offline-Benchmark (`tests/benchmark-robustness.cjs`) unter M1-Grenzen; Details `docs/ROBUSTNESS_M1_BASELINE.md` bis `docs/ROBUSTNESS_M6_ABSCHLUSS.md`.
- Build: **203.888 Bytes, 4.023 Zeilen**, 16 Module, SHA-256 `88AF9D1F7F310AF29264F3262ABF5985D6909F1FA15F537F4C60169437B27335`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.68.user.js`.
- Praxis im eigenen Playwright-Profil (Chromium 155.0.8059.12, Tampermonkey 5.5.1): Startlog `xLoader v1.0.68 aktiv`; Foto-Download `@maikpi70_2135668760094691745_1.jpg` (176.242 B, JPEG 1200×857, SHA-256 `4C50A845…4C32D`, drei Läufe identisch); Video-Download `@Dittmar_S_2135383195604377788_1.mp4` (1.370.389 B, H.264 576×1024 + AAC, 12,31 s, vollständige ffmpeg-Dekodierung).
- **Offen [S]:** native Speicherdialogmatrix (Chrome + Yandex, 30 Beiträge, 10 Wiederholungen), nativer Dialog-Gegencheck, Browser-Gegencheck der Stille-Erkennung, quantitative Baseline/Kandidat-Serie im Realbrowser. Review-Branch `review/robustness-v1.0.68`; `main`, Tag, Release und Greasy Fork unverändert.

## v1.0.67 — HLS-Master streng chronologisch auswählen

- `src/13-media-resolver.js`: Master-Kandidaten aus Live-Puffer und `PerformanceObserver`-Cache tragen Resource-Timing-Zeitstempel (`startTime`, `responseEnd` als Tiebreaker) und eine stabile Entdeckungsreihenfolge als Fallback ohne Zeitstempel. Die tatsächlich neuere Ressource gewinnt unabhängig davon, aus welcher Quelle sie stammt.
- Verspätet zugestellte ältere Beobachtungen überschreiben weder einen neueren Cache-Eintrag noch eine neuere Live-URL. Der Cache verliert seine Funktion nach Leerung des Live-Puffers nicht.
- Tests: `tests/hls-sources.test.cjs` um vier Chronologie-Regressionen erweitert (neuere Live-URL gegen älteren Cache, verspätete ältere Beobachtung gegen neuere Live-URL, verspätete ältere Beobachtung gegen neueren Cache, gleicher `startTime` mit späterem `responseEnd`); hls-sources 11→15, gesamt **225/225** in 13 Dateien. Drei der neuen Tests waren gegen v1.0.66 rot.
- Build: 200.582 Bytes, 3.964 Zeilen, SHA-256 `6CAF5E2AA6B9D4DD60DD3C8AE166A5B7895A59105D1B9F07EE3573E2B6DDAAA2`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.67.user.js`. Nachweise: `memory/HANDOVER_v1.0.67.md`.
- Veröffentlicht am 2026-12-23 auf GitHub (`main` Commit `bae3819a2738b581a3d5cb72f5855195ac79ab77`, Tag/Release `v1.0.67`, https://github.com/immerzu/xLoader/releases/tag/v1.0.67) und Greasy Fork 1.0.67. Release-Asset und `raw/main` byteidentisch mit dem Build; GF-Rohdatei ersetzt nur `@downloadURL`/`@updateURL`, nach Entfernen dieser Zeilen byteidentisch.

## v1.0.66 — erneuerte HLS-Master-URLs zuverlässig auswählen

- `src/13-media-resolver.js`: `collectVideoSourcesMap()` behält bei mehreren Master-Playlists derselben Media-ID nicht mehr die erste, sondern die zuletzt gelistete Live-Puffer-URL. Der `PerformanceObserver`-Cache führt weiterhin die zuletzt beobachtete Master-URL und gewinnt auch gegen einen noch älteren Live-Puffer-Eintrag.
- Die v1.0.65-Funktion (HLS-Quellen bleiben nach Verlust des Resource-Timing-Puffers erhalten) bleibt unverändert bestehen; Picker, Audioverarbeitung, Medienzuordnung und UI wurden nicht geändert.
- Tests: `tests/hls-sources.test.cjs` um drei Regressionen erweitert (alter+neuer Live-Eintrag, neuer beobachteter Master bei altem Live-Puffer, reine Live-Puffer-Reihenfolge ohne Observer); hls-sources 8→11, gesamt **221/221** in 13 Dateien.
- Build: 196.794 Bytes, 3.893 Zeilen, SHA-256 `343BE5B676F83886D4D149B8E7DE0A0F13CFE400AF4B772E2A2638CAD32B4F88`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.66.user.js`. Nachweise: `memory/HANDOVER_v1.0.66.md`.

## v1.0.65 — HLS-Quellen bei Performance-Puffer-Verlust erhalten

- `src/13-media-resolver.js`: Ein `PerformanceObserver` beobachtet ab Skriptstart Ressourcen-Einträge (`type: 'resource'`, `buffered: true`) und merkt sich progressive MP4-/HLS-Master-, Video- und Audio-Playlists je Media-ID (maximal 240 IDs; zuletzt beobachteter Master wird bevorzugt). `collectVideoSourcesMap` führt aktuelle Performance-Einträge mit den beobachteten Quellen zusammen.
- Hintergrund: Der Resource-Timing-Puffer ist auf wenige hundert Einträge begrenzt. Bei bereits laufendem Video und fehlenden HLS-Einträgen fand v1.0.64 keine Quelle mehr (`Keine Medien ... ungefunden`), obwohl der Player weiterlief. Mit den persistierten Beobachtungen wird die vollständige Quelle weiter aufgelöst.
- Tests: `tests/hls-sources.test.cjs` erweitert um zwei Regressionen für Puffer-Verlust und Master-Aktualisierung (hls-sources 6→8, gesamt **218/218** in 13 Dateien).
- Build: 196.634 Bytes, 3.890 Zeilen, SHA-256 `AAFCD1D19DCD30AAF9C28A291FC9CA8F67535CB89C4A9D31EADC895C2A03101D`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.65.user.js`. Nachweise: `memory/HANDOVER_v1.0.65.md`.

## v1.0.64 — missingAudio ausgewertet

- `originalVideoConfirmedSilent` in `src/13-media-resolver.js`: Eine Video-Variante ohne Master/Audio-Playlist gilt nur dann als vollständig, wenn das Original nachweislich stumm ist (Video dekodiert, keine Audiodaten, keine AudioTracks/mozHasAudio). Fehlen die Zähler, bleibt `missingAudio=true`.
- `src/14-download-control.js`: Medien mit `missingAudio=true` werden nicht heruntergeladen, legen keine Datei an und beenden den Lauf mit sichtbarem Fehler `Audiospur nicht aufgelöst (nur Videovariante)`; kein „Gespeichert“.
- Die Dateiauswahl erfolgt erst im Download-Loop nach der `missingAudio`-Prüfung (kein Picker/0-Byte-Rest für unvollständige Videos).
- Tests: F24, F25a–d, F26a/b ergänzt (fixes 39→46, gesamt **216/216** in 13 Dateien).
- Build: 192.984 Bytes, 3.824 Zeilen, SHA-256 `77B1EE77A750F3CF23B22C70C59AAEB419364EE99C15C2A2847E5141C3B2E2AF`; `xLoader.user.js` = `Ausgabe/xLoader-v1.0.64.user.js`. Nachweise: `memory/HANDOVER_v1.0.64.md`.

## v1.0.63 — Modularisierung und reproduzierbarer Build

- Quellcode in `src/` nach Verantwortlichkeiten aufgeteilt (Konfiguration, Validierung, MP4/TS/HLS, HLS-Netzwerk, HLS-Download, DOM-Medien, X-API, Cache, Identitaet, Picker/Stream, Einstellungen, UI, Medien-Resolver, Downloadsteuerung, UI/Init).
- `build.mjs` (Node.js-Bordmittel) baut die eigenstaendige `xLoader.user.js`; `node build.mjs --check` prueft die Reproduzierbarkeit.
- Keine funktionalen Aenderungen gegenueber v1.0.62.

## Historischer Changelog (aus dem frueheren Skriptkopf, unveraendert)

```text
/*
 * xLoader v1.0.62 (strukturelle Medienauflösung, Identitaet, Audio, keine leeren Dateien)
 *  - Identitaet: reactTweetInfo liest Tweet-ID und Handle aus dem X-Web-
 *    Relay-Fragment (permalink.restId/href, __id); die Link-Heuristik bleibt
 *    nur Fallback. Eindeutig auch bei Reposts, Zitaten, Antworten und
 *    verschachtelten Artikeln.
 *  - Medienauflösung: resolvePosterVideoUrls arbeitet mit der Tweet-/Media-ID
 *    statt mit einem einzelnen DOM-Knoten. Je Runde wird der aktuelle,
 *    verbundene Artikel neu gesucht, der Player gestartet und der
 *    Performance-Buffer bis videoResolveDeadlineMs (15 s) gepollt; bei
 *    fehlendem/ersetztem Player wird bis videoResolveAttempts (3) erneut
 *    geklickt. Abbrueche werden weitergeworfen, Fehler geloggt.
 *  - Audio: collectVideoSourcesMap sammelt auch die Audio-Playlist
 *    (/pl/mp4a/...). Ohne Master wird Video-Variante + Audio-Variante
 *    kombiniert (hlsResolve mit audioUrl); die Video-Variante ohne gesicherte
 *    Tonspur ist nur letzter Notnagel nach vollem Zeitbudget.
 *  - Vollstaendigkeit: unaufgeloeste Poster werden in mergeDomItems als
 *    unresolved markiert und in onDownloadClick als Fehler gezaehlt statt
 *    still uebersprungen. hlsFetch wiederholt voruebergehende Netzwerkfehler
 *    begrenzt (networkRetries 2).
 *  - Keine leeren Dateien: kein frueher Speichern-Dialog mehr vor der
 *    Medienaufloesung. Der Picker wird erst nach loadItemsLive/mergeDomItems
 *    versucht (User Activation, sonst bestehender GM_download/OPFS-Fallback).
 *  - Version 1.0.62; Tests: siehe HANDOVER_v1.0.62.md.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.61 (DOM-Re-Render waehrend des Speichern-Dialogs: Medienaufloesung leer)
 *  - X kann den <article> waehrend des nativen Speichern-Dialogs oder beim
 *    Nachladen ersetzen. Der beim Klick uebergebene Knoten ist dann abgehaengt;
 *    Poster/Player darin sind isConnected=false, resolvePosterVideoUrls
 *    ueberspringt sie -> items leer -> "Keine abrufbare Medienquelle gefunden"
 *    und die bereits angelegte Datei bleibt 0 Bytes (praktisch reproduziert:
 *    europa/status/2135461259642282060 mit geleertem Performance-Puffer).
 *  - Neu: findConnectedTweetById(tweetId) sucht den aktuellen, verbundenen
 *    Artikel ueber die ermittelte Tweet-ID. onDownloadClick bindet vor
 *    mergeDomItems auf den frischen Artikel um, wenn der geklickte Knoten
 *    abgehaengt ist oder kein verbundenes Medium mehr traegt.
 *  - Tests: +F18/F19 (fixes 32->34), gesamt 199.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.60 (Repost-/Antwort-Kontext: Tweet-ID und Autor aus dem Tweet selbst)
 *  - authorHandleOf nahm den ersten reinen Profil-Link im Artikel. Im x-web-DOM
 *    stehen dort aber fremde Profil-Links: Der Repost-Hinweis ("Maik Pittel hat
 *    repostet" -> /maikpi70) vor dem Tweet, der Avatar des Antwortformulars
 *    (/eigener_account) im selben <article>, oder Profil-Links eines Zitats.
 *    Folge: falscher Handle im Dateinamen (z. B. @maikpi70_<richtigeID>_1.mp4),
 *    waehrend die Dateiauswahl schon vor der Medienaufloesung oeffnete.
 *  - getTweetId zaehlt die Status-IDs jetzt ohne Handle-Filter: nur sichtbare
 *    Links des eigenen Artikels (nicht aria-hidden, keine Zitat-Badges mit
 *    Avatar, keine Links in eingebetteten Artikeln). Der eigene Datums-Link
 *    plus Analytics/Quotes traegt die Mehrheit; bei Gleichstand gewinnt der
 *    letzte Link (eigener Datums-Link nach einem Zitat).
 *  - getHandle leitet den Handle aus dem Status-Link der ermittelten Tweet-ID
 *    ab (/handle/status/<id>) - unabhaengig von Repost-Hinweis, Antwortfeld
 *    und Zitat. authorHandleOf bleibt Fallback, ueberspringt Formulare
 *    ([data-composer]) und bevorzugt Profil-Links mit Avatar.
 *  - Tests: +7 Regressionen (fixes 25->32), gesamt 197.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.59 (Zitat-Badge im x-web-DOM: eigener Statuslink/Autor statt Zitat-ID)
 *  - X rendert einen zitierten Tweet im x-web-DOM (22.12.2026) nicht mehr als
 *    eingebettetes <article>, sondern als Badge-Link (<a href="/anderer/status/<id>">
 *    mit Avatar) VOR dem eigenen Datums-Link. getTweetId/getHandle nahmen den
 *    ersten Status-Link und ordneten den aeusseren Post damit dem zitierten
 *    Tweet zu (falsche ID/Handle im Dateinamen; Medienaufloesung konnte leer
 *    ausgehen: "Keine abrufbare Medienquelle gefunden").
 *  - Neu: authorHandleOf(tweet) bestimmt den Autor ueber den ersten reinen
 *    Profil-Link (/handle). getTweetId nimmt unter den Status-Links des
 *    Autors die haeufigste ID (Datum + Analytics + Quotes des eigenen Tweets;
 *    bei Gleichstand der letzte Link), ignoriert aria-hidden-Overlays und
 *    ueberspringt Zitat-Badge-Links (Avatar) in allen Fallbacks. So bleiben
 *    auch Selbst-Zitate mit gleichem Handle korrekt. getHandle nutzt denselben
 *    Autor, danach den ersten Status-Link ohne Avatar.
 *  - Player-Aufloesung im neuen x-web-DOM: Poster liegen in einer
 *    div[role="group"][aria-label="Video"] (Wrapper-Div, kein role=button).
 *    clickVideoPlayerToPlay sucht die Video-Gruppe ueber Video/Container und
 *    klickt den sichtbaren Abspielen-Button (statt den Poster-Wrapper);
 *    resolvePosterVideoUrls findet das <video> auch ueber Gruppe/Vorfahren,
 *    damit direkte Quellen und das Pausieren nach dem Resolver-Klick greifen.
 *  - Tests: +7 Zitat-Badge-/Selbstzitat- + 2 Video-Gruppen-Regressionen (fixes 16->25), gesamt 190.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.58 (Nachbesserung: keine stillen Fehler bei Timeouts/fremden AbortErrors, DOM-HLS als Video)
 *  - isCancellation behandelte bisher jeden AbortError als Nutzerabbruch. Auch der
 *    eigene 60-s-Timeout von hlsFetchBrowser und fremde AbortErrors (z. B. aus dem
 *    Dateisystem) endeten dadurch still: kein GM-Fallback, kein Toast, Restmedien
 *    uebersprungen. Jetzt markiert downloadAbortError() echte Nutzerabbrueche
 *    (xloaderCancelled = true); isCancellation akzeptiert nur signal.aborted oder
 *    diese Markierung. selectDownloadFile wirft beim echten Dialogabbruch den
 *    markierten Fehler. Ein fremder AbortError fuehrt in den zweiten Transport
 *    bzw. in einen sichtbaren Fehler.
 *  - Unaufgeloeste HLS-Quelle aus dem DOM (.m3u8, z. B. <video src=...m3u8>)
 *    bekam in mergeDomItems per extFromUrl faelschlich die Endung jpg. Das kollidierte
 *    mit dem fruehen .mp4-Picker (0-Byte-Platzhalter-Risiko) und endete in
 *    HLS_CONTAINER_MISMATCH. Jetzt { ext: 'mp4', hls: true }; fMP4-HLS laedt im
 *    ersten Klick als .mp4, TS-Aufzeichnungen melden weiterhin sichtbar den
 *    Container-Konflikt und werden beim naechsten Klick als .ts geladen.
 *  - Tests: +4 Regressionen (hls-fallback 8->11, progressive-media 18->19), gesamt 181.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.57 (keine falsche/verfrühte Dateitypauswahl mehr)
 *  - Gemischte Beiträge mit Bild als erstem Medium (belegt:
 *    freiformation/2134203393883443357) öffneten bei Cache-Miss einen
 *    .mp4-Dialog, obwohl das erste Medium ein JPEG war. Nach dem Speichern
 *    blieb eine leere Platzhalterdatei zurück, weil die Auswahl verworfen
 *    wurde. Ursache: pauschale ownPlayers-Erkennung vor der Medienauflösung.
 *  - Neu: firstDomMediaExtension leitet synchron aus der DOM-Reihenfolge die
 *    Endung des ersten Mediums ab (Tweet-Foto jpg/png/webp/gif, Video-/GIF-
 *    Poster und video.twimg.com-Streams mp4). Nur dann öffnet der frühe
 *    Picker (weiterhin innerhalb der transienten Benutzeraktivierung); ohne
 *    sichere Erkennung bleibt er aus und der bestehende GM_download-Weg
 *    übernimmt. Weicht die spätere Medienreihenfolge ab, wird ein Medium mit
 *    passender Endung zuerst verwendet; fehlt eines, greift GM_download mit
 *    korrigierter Endung. Abbruch des Dialogs bleibt Abbruch ohne Download.
 *  - Tests: +7 download-flow-Regressionen (Bild-zuerst, Video-zuerst, Bild,
 *    GIF, Abbruch, abweichende Reihenfolge, Endungserkennung).
 * ---------------------------------------------------------------------------
 * xLoader v1.0.56 (grosse Videos ohne RAM-Puffer: temporaere OPFS-Datei)
 *  - Auch Blob-Teile (v1.0.55) liessen den Chromium-Browser-Prozess mit der
 *    Dateigroesse wachsen (Messung MarioNawfal/2133683914808168921,
 *    2,32 GB: Browser-Prozess 313 MB -> 2,3 GB, Gesamt-Working-Set ~6,1 GB,
 *    danach Freigabe). Fuer sehr grosse Dateien ist das ein OOM-Risiko.
 *  - Neu: downloadHlsFallback schreibt HLS/Broadcast-Segmente ohne Handle
 *    in eine temporaere OPFS-Datei (Streaming auf Disk, wie der
 *    Handle-Weg), liest sie als File und speichert per GM_download(blob:)/
 *    <a download>; die Temp-Datei wird 60 s nach dem Download entfernt.
 *    Ist OPFS nicht verfuegbar, bleibt der Blob-Puffer als Fallback.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.55 (Speicher-Fallback puffert als Blob-Teile statt im JS-Heap)
 *  - Der Memory-Fallback hielt alle Init-/Video-/Audiosegmente als
 *    Uint8Array-Array im JS-Heap und baute daraus am Ende einen weiteren
 *    Blob (Summe ~2,3x Dateigroesse im Renderer). Messung v1.0.54 an
 *    OliverJanich/2134206230394802464 (445,7 MB): JS-Heap 495 MB,
 *    Renderer-Working-Set ~1,0 GB. Jetzt wird jedes Segment sofort zu einem
 *    eigenen Blob (Chrome verwaltet/lagert Blob-Daten ausserhalb des
 *    JS-Heaps) und am Ende zu einem Gesamtblob zusammengesetzt. Die Datei
 *    bleibt byteidentisch; der Downloadweg aendert sich nicht.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.54 (abgefangene Dateiauswahl fuehrt in den Browser-Download)
 *  - v1.0.53 behandelte jeden AbortError von showSaveFilePicker als
 *    Nutzerabbruch und brach ohne Download ab. Fing der Browser/die
 *    Umgebung die Dateiauswahl ab (z. B. "Intercepted by
 *    Page.setInterceptFileChooserDialog()"), griff der Blob-Fallback nie
 *    (belegt bei JonasToegel/2134209499397304606). Jetzt fuehrt ein
 *    solcher Interception-AbortError (Meldung enthaelt "intercept" oder
 *    "abgefangen") wie eine fehlende Dateiauswahl in den Fallback; ein
 *    echter Nutzerabbruch bleibt Abbruch.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.53 (Videos auch ohne Dateiauswahl-Dialog / bei mehreren Videos)
 *  - HLS- und Broadcast-Downloads hingen bisher zwingend an
 *    showSaveFilePicker (FileSystemFileHandle). Fehlte die API, war die
 *    Benutzeraktivierung fuer ein zweites Video abgelaufen oder lieferte der
 *    Browser einen Fehler, endete der Lauf mit "HLS-Dateiauswahl benoetigt
 *    einen neuen Klick" und die restlichen Medien wurden uebersprungen.
 *    Betroffen waren alle HLS-Videos (z. B. TDrygala/2133941013274038377,
 *    NewEarthquake/2134200406486184406) und Mischbeitraege mit mehreren
 *    Videos (fz_yuiwazurai/2134193627106783422: 3 Videos + 9 Bilder).
 *  - Neu: Ist kein Datei-Handle verfuegbar, werden Init und alle Video-/
 *    Audiosegmente in den Speicher geladen, als Blob zusammengesetzt und
 *    per GM_download (Fallback: <a download>) gespeichert. Der bisherige
 *    Streaming-Weg ueber das Handle bleibt bevorzugt (speicherschonend).
 *    NotAllowedError der Dateiauswahl fuehrt jetzt ebenfalls in den
 *    Fallback; AbortError (Nutzerabbruch) bleibt Abbruch.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.52 (Download-Button bleibt nach X-Re-Render klickbar)
 *  - X ersetzt die Aktionsleiste beim Re-Rendern (z. B. nach dem Laden von
 *    Video-Medien oder beim Scrollen) durch eine Kopie. Die Kopie traegt
 *    weiter data-xloader, hat aber keinen Event-Listener mehr; processTweet
 *    sah sie als "existingButton" und band keinen neuen Klick-Handler.
 *    Klicks auf den sichtbaren Button (auch echte Mausklicks) liefen
 *    dadurch wirkungslos ins Leere. Neu: Ein einmaliger Capture-Listener
 *    auf document faengt jeden Klick auf button[data-xloader] ab, findet
 *    den Tweet ueber closest() und startet onDownloadClick. Der bisherige
 *    direkte Button-Listener entfaellt (keine Doppelausloesung).
 * ---------------------------------------------------------------------------
 * xLoader v1.0.51 (Engagement-Leiste ohne role="group" in der Timeline)
 *  - In der Timeline rendert X die Engagement-Leiste (Antworten/Repost/
 *    Gefaellt mir/Lesezeichen/Teilen) ohne role="group" und ohne aria-label;
 *    nur die Video-Gruppe traegt role="group". findActionBar fand deshalb
 *    keine Leiste und fuegte keinen Download-Button ein (z. B. frische
 *    Video-Tweets in der Timeline). Jetzt wird die Leiste notfalls ueber
 *    ihre data-engagement-action-Marker (reply/retweet/like) gefunden: der
 *    Container direkt darueber (Video-Gruppen bleiben ausgeschlossen).
 * ---------------------------------------------------------------------------
 * xLoader v1.0.50 (Fortschritts-Badge: Klick oeffnet Abbruch-Abfrage wieder)
 *  - Im neuen X-DOM ist der Button-Wrapper (min-w-0 flex-1, ~122 px) breiter
 *    als der Button (44 px); das Prozent-Badge hing am rechten Rand des
 *    Wrappers ueber leerer Flaeche. Mit pointer-events:none traf ein Klick
 *    auf die Prozentanzeige den Wrapper statt den Button — die Download-
 *    Abbruch-Abfrage erschien nicht. Das Badge sitzt jetzt IM Button
 *    (position:relative), hat pointer-events:auto und leitet Klicks per
 *    btn.click() an den Download-Button weiter.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.49 (Medien zitierter Tweets wieder herunterladbar)
 *  - Im neuen X-DOM ist ein zitierter Tweet ein eigenes <article> innerhalb
 *    des aeusseren Tweets (data-slot "embedded-tweet-frame", ohne eigene
 *    Aktionsleiste). extractDomMedia/performanceHlsFromTweet verwarfen dessen
 *    Medien, weil das naechstgelegene article nicht der aeussere Tweet war —
 *    Bilder/Videos in Zitaten waren nicht herunterladbar ("Keine Medien fuer
 *    Tweet ... gefunden"). elementBelongsToTweet rechnet Medien innerhalb des
 *    Tweets (auch eingebetteter Artikel) dem sichtbaren Tweet zu.
 *  - getHandle liest den Autor eingebetteter Tweets notfalls aus data-href am
 *    Container (/handle/status/<id>) statt "unknown" im Dateinamen.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.48 (HLS-Segmente mit mehreren moof/mdat-Paaren)
 *  - X-Web-HLS-Segmente enthalten bei Keyframe-Wechseln mehrere moof/mdat-
 *    Paare (styp + moof + mdat + moof + mdat). mp4ValidateFragment verlangte
 *    genau EIN moof und brach mit "HLS: unvollstaendiges MP4-Medienfragment"
 *    ab — der in v1.0.47 eingefuehrte HLS-Download scheiterte nach wenigen
 *    Segmenten. Jetzt werden alle Paare validiert (Track-IDs, Zeiten,
 *    Sample-Anzahl ueber alle mdats); decodeTime ist das Minimum.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.47 (Videoquellen ohne Medien-API: Player starten + HLS)
 *  - X hat cdn.syndication.twimg.com/tweet-result abgeschaltet (HTTP 403 fuer
 *    alle Tweets, auch ohne Token). Das neue X-Web liefert Videos nur noch
 *    als HLS (.m3u8-Playlist + .m4s-Segmente) statt direkter MP4-URLs.
 *  - resolvePosterVideoUrls startet die Wiedergabe ueber den sichtbaren
 *    Abspielen-Button der Video-Gruppe (<video>.click() bewirkt nichts) und
 *    findet im Performance-Buffer auch HLS: bevorzugt die Master-Playlist
 *    .../pl/<id>.m3u8 (enthaelt die getrennte Audiospur), sonst die
 *    Video-Variante .../pl/avc1/...; reine Audiospuren werden ignoriert.
 *  - performanceHlsFromTweet waehlt ebenso Master vor Variante.
 *  - Live-Token-Retry nur noch bei 401/403 (der tote 404-Endpunkt wird nicht
 *    mehr sinnlos wiederholt).
 * ---------------------------------------------------------------------------
 * xLoader v1.0.46 (Button nie im Video-Overlay)
 *  - findActionBar schliesst Video-Gruppen aus (enthalten video bzw.
 *    data-press-control) und nimmt als Fallback die LETZTE Gruppe mit
 *    mehreren Buttons. Fehlte beim ersten Render kurz das aria-label der
 *    Antwortleiste, landete der Button zuvor in der Video-Gruppe — ein Klick
 *    aufs Vorschaubild loeste dann einen Download aus statt abzuspielen.
 *  - Der Video-Resolver pausiert auch ein direkt gestartetes video-Element.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.45 (Aktionsleiste auch im alten X-DOM)
 *  - findActionBar hat einen Fallback fuer Leisten ohne aria-label (altes
 *    Frontend). Die 1.0.44-Erkennung nur ueber Zahlen im aria-label liess
 *    dort jeden Download-Button ausbleiben.
 *  - Der Video-Resolver klickt nicht mehr auf div[role="group"] — das ist im
 *    alten Frontend die Antwortleiste, nicht der Player.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.44 (neues X-Web-Frontend und Syndication-Medienpfad)
 *  - Erkennt Tweets auch im neuen X-Frontend ohne data-testid (nacktes
 *    article, div[role="article"][data-href]). Die Aktionsleiste wird anhand
 *    ihres Engagement-Labels gefunden; das erste role="group" ist dort die
 *    Video-Gruppe und nicht mehr die Antwortleiste.
 *  - Handle/Status-ID werden aus den Status-Links gelesen; das time-Element
 *    fehlt im neuen DOM.
 *  - Medien kommen primaer aus der oeffentlichen Syndication-API; die von X
 *    abgeschaltete conversation.json (HTTP 404) bleibt Legacy-Fallback.
 *  - Video-Poster (video[poster]) werden auch ohne die alten Player-Testids
 *    erkannt; Player im eingebetteten Tweet bleiben ausgeschlossen.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.43 (Dateiauswahl und zitierte Videos)
 *  - Ein Video-Player im selben article wird nur noch dem Tweet zugeordnet,
 *    wenn sein Status-Link auf dessen eigene ID zeigt. Ein Video aus einem
 *    zitierten Tweet löst damit keinen falschen .mp4-Dialog mehr aus.
 *  - Passt eine frueh gewaehlte .mp4-Datei nicht zum ersten Medium, bricht der
 *    Lauf nicht mehr ab: Die leere Zieldatei wird verworfen und GM_download
 *    uebernimmt mit korrigierter Endung. Keine 0-Byte-Datei mehr.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.42 (ansichtsunabhängiger Timeline-Metadatenfallback)
 *  - Wenn Timeline-React-Daten und Conversation-API kein Video liefern,
 *    werden öffentliche X-Syndication-Metadaten anhand der Status-ID geladen.
 *  - Die Hauptansicht erhält damit dieselben vollständigen mediaDetails wie
 *    der bereits funktionierende geöffnete Tweet.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.41 (laufende Timeline-Videos und Prozentfortschritt)
 *  - Bereits laufende Timeline-Player werden nicht mehr angehalten; vorhandene
 *    Netzwerkdaten bleiben erhalten und werden vor einem Resolver-Klick geprüft.
 *  - Progressive ext_tw_video-/amplify_video-Quellen werden einheitlich über
 *    ihre Media-ID zugeordnet.
 *  - Ein paralleler HEAD-Abruf ergänzt fehlende Stream-Gesamtgrößen, damit
 *    große direkte Videos wieder Prozentfortschritt anzeigen können.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.40 (frische Videoquelle nach Timeline-Dateiauswahl)
 *  - Der schnelle Speicherdialog bleibt vor dem Datentransfer erhalten.
 *  - Timeline-Videos aus React-/Prefetch-Daten werden nach der Dateiauswahl
 *    noch einmal über die Tweet-API abgeglichen; abgelaufene Quellen erzeugen
 *    dadurch keine leere Zieldatei mehr.
 *  - Unvollständige Live-Antworten ersetzen keine zusätzlichen Cache-Medien.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.39 (Härtung der DOM-Wiederanbindung)
 *  - Wiederverwendete Buttons sicher von Tasks anderer Tweet-IDs lösen.
 *  - Entfernte Buttons sofort aus WeakMap und Taskliste entfernen.
 *  - Fortschritt an alle verbundenen Darstellungen desselben Tweets spiegeln.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.38-dev (Fortschritts-Badge nach Teil-Recycling wiederherstellen)
 *  - Bereits vorhandene xLoader-Buttons bei DOM-Änderungen erneut anbinden.
 *  - Auch reine Entfernungen innerhalb eines Tweets zur Wiederherstellung prüfen.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.37-dev (Fortschritt nach Timeline-DOM-Recycling)
 *  - Laufende Downloads zusätzlich nach Tweet-ID verfolgen.
 *  - Neu gerenderte Downloadbuttons wieder an Status, Prozent und Abbruch binden.
 *  - Fortschritt bleibt nach Weg- und Zurückscrollen sichtbar.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.36-dev (Fortschritt auch ohne bekannte Gesamtgröße)
 *  - Videotransfers zeigen sofort eine neutrale laufende Anzeige.
 *  - Sobald Bytes und Gesamtgröße verfügbar sind, wechselt sie auf Prozent.
 *  - GM_download ohne onprogress/total bleibt damit sichtbar aktiv.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.35-dev (Quoted-Video statt Vorschaubild herunterladen)
 *  - Medien aus verschachtelten quoted_tweet-/GraphQL-Ergebnissen erkennen.
 *  - Syndication-mediaDetails als echte Videoquelle auswerten.
 *  - Ungelöste Video-Poster nie als JPG-Erfolg bzw. Download anbieten.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.34-dev (Härtung von Medienintegrität und Ressourcen)
 *  - HTTP-Teilantworten, Fehlertexte und unplausible Medienantworten ablehnen.
 *  - HLS-Initialisierung, Fragmente, Track-IDs, Zeitachsen, Lücken und
 *    tatsächlichen TS-/MP4-Container vor dem Finalisieren prüfen.
 *  - Abbruchsignal bis in Metadaten-, Token-, Broadcast- und Medienabrufe führen.
 *  - Medienhosts/-pfade strikt validieren; Cache, Retries und Segmentgrößen
 *    begrenzen und Cacheleeren gegen alte Hintergrundaufgaben absichern.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.33 (HLS-/Broadcast-Downloads und Abbruchbestätigung)
 *  - Erneuter Klick auf den laufenden Downloadpfeil zeigt kleine Bestätigung.
 *  - Nein/Schließen setzt ohne Unterbrechung fort; Ja bricht laufende
 *    Tampermonkey-, Browser- und HLS-Segmentabrufe tatsächlich ab.
 *  - Unfertige File-System-Access-Dateien abbrechen, nicht finalisieren;
 *    blaue Fortschrittsanzeige und gewohnter Downloadpfeil bleiben erhalten.
 *  - Nutzerbestätigter Browser-Praxistest; zur Veröffentlichung freigegeben.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.32-dev (TEST – HLS-Netzwerkzugriff)
 *  - Tampermonkey-@connect für alle pscp.tv-Subdomains dokumentationskonform.
 *  - Bei Fehler im Hintergrund-XHR HLS-Quelle über Browser-Fetch versuchen.
 *  - Ursächliche HTTP-/Host-/Netzwerk-Fehler ohne vertrauliche URL-Parameter ausgeben.
 *  - Direkten MP4-Stream und bestehende HLS-Zusammenführung nicht geändert.
 *  - Noch kein Live-Nachweis am RealAmVoice-Beitrag.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.31-dev (TEST – Broadcast-Replay-Erkennung)
 *  - X-Broadcast-ID aus Card/DOM aufloesen, Playback-URL abfragen.
 *  - Wiedergabequellen der Broadcast-Infrastruktur unter *.pscp.tv erkennen.
 *  - Abgeschlossene, unverschluesselte HLS-MPEG-TS-Aufzeichnungen als .ts
 *    speichern (nicht falsch als MP4 deklarieren). Bestehende MP4- und
 *    fMP4-HLS-Pfade beibehalten. Nicht live am Beispiel-Tweet verifiziert.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.30-dev (TEST – HLS/fMP4, nicht veröffentlicht)
 *  - HLS-Player-Cards und Video-/Audio-Varianten erkennen.
 *  - Abgeschlossene HLS-Aufnahmen als echte fragmentierte MP4 mit Tonspur
 *    streamen. Nicht unterstützte/verschlüsselte Streams sicher ablehnen.
 *  - Geprüfte direkte MP4-Downloads beibehalten.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.29-dev (TEST – nicht veröffentlicht)
 *  - Player-Card-Felder (unified_card/media_entities und player_stream_url)
 *    mit Prüfung auf vollständige progressive MP4 auswerten.
 *  - Doppelte Tweet-Objekte mit vollständigerer Medienliste bevorzugen.
 *  - Fehler als sichtbare Meldung statt ausschließlich kurzem Tooltip zeigen.
 *  - Streaming-Dateiauswahl und Downloaddatenpfad unverändert lassen.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.28 (Lokale Testfassung: vollständige progressive MP4)
 * ---------------------------------------------------------------------------
 * v1.0.28:
 *  - HLS-/DASH-Playlisten, Initialisierungssegmente und Fragmente ausschließen.
 *  - Vorhandene Metadaten des exakt passenden gerenderten Tweets nutzen;
 *    progressive MP4 mit höchster Bitrate statt Playback-Initsegment wählen.
 *  - Quellenprüfung auch vor Streaming und GM_download; schneller Picker,
 *    GIFs, Bilder, Mehrfachmedien und bisheriger Fallback bleiben erhalten.
 *  - Grundlage unverändert veröffentlichtes v1.0.26, nicht v1.0.27-dev.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.26 (Lokales Build, 2026-10-21)
 * ---------------------------------------------------------------------------
 * v1.0.26:
 *  - Neue eindeutige Patchversion fuer das korrigierte lokale Build.
 *  - Streamingfix der lokalen v1.0.25 uebernommen; Downloadlogik unveraendert.
 * ---------------------------------------------------------------------------
 * xLoader v1.0.25 (Dateiauswahl vor Datentransfer, Release 2026-10-21)
 * ---------------------------------------------------------------------------
 * v1.0.25:
 *  - Erstes bekanntes Medium: nativer Dateidialog vor dem DOM-/Video-Merge;
 *    anschließend GM_xmlhttpRequest-Stream in die gewählte Datei.
 *  - Tampermonkey-Window-Proxy: nativer Picker mit document.defaultView als
 *    Receiver. Ohne Picker/Benutzeraktivierung bleibt GM_download erhalten.
 *  - Fortschritt, Stillstands-Watchdog, HTTP-/Netzwerkfehler und Dateiabbruch;
 *    weitere Medien behalten die bestehenden first/all-Speicheroptionen.
 *  - Vom Nutzer im Browser erfolgreich getestet: schneller Speichern-Dialog.
 *  - Streaming-Korrektur: Status 0 beim Start zulassen; HTTP-Abschluss vor
 *    Dateiübernahme prüfen. Kein timeout:0 beim Fetch; Stream-Ende anfordern.
 *  - Syntaxprüfung, 43 Regressionstests und 28 gezielte Downloadtests; darunter
 *    realer HTTP-Stream mit Byte-/SHA-256-Vergleich der gespeicherten Datei.
 *    Native Dialogzeiten wurden nicht automatisiert vermessen.
 *    Beide Videos des gemeldeten Tweets mit echtem Tampermonkey 5.5.1
 *    übertragen; Größen und SHA-256 unabhängig verglichen (Datei-Adapter).
 *
 * xLoader v1.0.24 (Download-Fixes, Watchdog, klarere Fehlermeldungen)
 * ---------------------------------------------------------------------------
 * v1.0.24:
 *  - Zehn lokale Korrekturen übernommen: getHandle nutzt den Article des
 *    Medien-Elements (quoted Tweets), Recheck auch bei fehlender Aktionsleiste,
 *    loadItemsLive liefert {items, apiStatus} lokal, gemeinsamer
 *    Video-Poster-Resolver mit einer 5-s-Deadline, mergeDomItems nur einmal,
 *    try/catch/finally in onDownloadClick, failPrefetch ohne Retry bei
 *    401/403/429, prefetchSeen-Freigabe nach Erfolg, gmGet mit Timeout,
 *    releaseDetachedTweets und scheduleProcess mit closest-Filter.
 *  - Download-Watchdog: 5-min-Stillstands-Timeout (onprogress setzt zurück),
 *    abort() und klare Timeout-Meldung; keine starre Gesamtgrenze.
 *  - Klarere GM_download-Fehler: not_enabled/not_permitted/not_whitelisted/
 *    not_succeeded mit Handlungshinweis (Download-Modus auf Nativ/Browser-API).
 *  - Getestet: 13/13 Fix-, 11/11 DOM-, 19/19 Watchdog-Tests; portabler Chrome
 *    und Yandex (Browser-API).
 * ---------------------------------------------------------------------------
 * v1.0.23:
 *  - Kurzbeschreibung (@description) lokalisiert: deutsche Default-Zeile
 *    (= GF-Skript-Locale de) + @description:en + @description:ru — das Skript
 *    ist damit in der Greasy-Fork-Suche unter DE/EN/RU auffindbar. Grund: Die
 *    GF-Suche filtert standardmäßig nach Sprache; die bisherige einzeilige
 *    DE/EN/RU-Mischbeschreibung machte das Skript nur in der deutschen Suche
 *    auffindbar (EN/RU-Suche: unsichtbar). Kein @description:de (wird bei
 *    GF-Skript-Locale de ignoriert), keine @name:xx-Zeilen.
 * ---------------------------------------------------------------------------
 * v1.0.22:
 *  - Projektumzug: Repository liegt jetzt unter F:\001_Coding_Projekte\xLoader
 *    (vorher Downloadhilfe); alle Pfade/Verweise (Skills, Memory, Doku)
 *    entsprechend aktualisiert.
 *  - README: Platzhalter-Angabe korrigiert ({id} statt {tweetId}), Abschnitt
 *    „How it works" um @connect/@noframes/@run-at/@updateURL ergänzt, neuer
 *    Abschnitt „Development" (dreisprachig) mit Repo-/Release-Erläuterung.
 *  - ru-board-Post: Versionsstand auf v1.0.21 aktualisiert.
 * ---------------------------------------------------------------------------
 * v1.0.21:
 *  - Fix: extractDomMedia verwarf ALLE Medien des eigenen Tweets — der Guard
 *    filterte auf div[data-testid="tweet"] (den Body-Container, in dem auch
 *    die Medien liegen) statt auf eingebettete Tweets. DOM-Fallback und
 *    mergeDomItems (DOM-Poster/Standbilder ergänzen) waren damit funktionslos.
 *    Der Guard prüft jetzt gegen das nächstgelegene article[data-testid="tweet"]:
 *    eingebettete Tweets werden ausgeschlossen, die eigenen Medien gefunden.
 * ---------------------------------------------------------------------------
 * v1.0.20:
 *  - Kurzbeschreibung (@description) jetzt EN/DE/RU — die Greasy-Fork-Skript-
 *    seite ist damit dreisprachig (konsistent zur GitHub-README).
 * ---------------------------------------------------------------------------
 * v1.0.17 (zweisprachige Beschreibung)
 * ---------------------------------------------------------------------------
 * v1.0.17:
 *  - Beschreibung (@description) zweisprachig (Englisch + Deutsch) — die
 *    Greasy-Fork-Skriptseite zeigt die Kurzbeschreibung damit immer EN/DE.
 * ---------------------------------------------------------------------------
 * v1.0.16 (Dateinamen-Template)
 * ---------------------------------------------------------------------------
 * v1.0.16:
 *  - Neu: Konfigurierbares Dateinamen-Muster (Tampermonkey-Menü, persistiert
 *    in localStorage). Platzhalter: {handle} {id} {index} {ext} {date} {time}
 *    {type}. Default: @{handle}_{id}_{index}.{ext} (bisheriges Verhalten).
 * ---------------------------------------------------------------------------
 * v1.0.15 (Artikel-Card-Bilder)
 * ---------------------------------------------------------------------------
 * v1.0.15:
 *  - Fix: Bilder von Artikel-Cards (verlinkte Artikel) wurden nicht geladen —
 *    sie liegen auf pbs.twimg.com/card_img/... (nicht pbs.twimg.com/media/)
 *    und wurden gefiltert; außerdem fehlte der Medien-Indikator, sodass bei
 *    solchen Tweets gar kein Download-Button erschien. card_img wird jetzt
 *    als Medium erkannt und heruntergeladen (beste Auflösung via srcset).
 * ---------------------------------------------------------------------------
 * v1.0.14 (mehrere Medien pro Tweet)
 * ---------------------------------------------------------------------------
 * v1.0.14:
 *  - Fix: Bei Tweets mit eingebetteten Medien (Quoted-/Link-Cards auf
 *    Detailseiten) wurde der falsche Tweet adressiert: getTweetId nahm den
 *    ersten Zeitstempel (äußerer Tweet), obwohl die sichtbaren Poster zum
 *    eingebetteten Tweet gehörten. getTweetId/getHandle orientieren sich
 *    jetzt am Medien-Element (findMediaElement) und dessen /status/-Link.
 *  - Fix: Es wurden nicht mehr ALLE sichtbaren Medien eines Tweets geladen —
 *    nur noch die, die die X-API liefert. X.com kürzt Medien in Konversations-
 *    Antworten (v. a. Videos verlinkter Tweets). Jetzt werden die API-Medien
 *    um die im DOM sichtbaren Poster/Standbilder ergänzt (mergeDomItems, mit
 *    Dedup: gleiche Media-ID oder URL-Basis) — auch bei Cache-Treffern.
 *  - Neu: Echte Video-MP4s für Poster, die die API nicht liefert: Das Poster
 *    wird angetippt (X.com startet die Wiedergabe), die Voll-MP4 wird aus dem
 *    Performance-Buffer gelesen (video.twimg.com/amplify_video/<id>/vid/avc1/
 *    0/0/<res>/<hash>.mp4) und das Video sofort stummgeschaltet/pausiert.
 *    Schlägt das fehl, bleibt das Poster als Bild-Notnagel.
 * ---------------------------------------------------------------------------
 * v1.0.12 (Fehlerbehebungen)
 * ---------------------------------------------------------------------------
 * v1.0.12:
 *  - Fix: normalizeMediaUrl akzeptierte wieder ALLE URLs — der isMediaUrl-
 *    Filter ging bei der m3u8-Bereinigung in v1.0.9 verloren. Der DOM-
 *    Fallback hätte dadurch auch Avatare/Icons/Emojis/externe Bilder als
 *    Medien heruntergeladen.
 *  - Fix: GM_download ohne timeout — ein hängender Download (Server ohne
 *    Antwort) deaktivierte den Button dauerhaft ("Lädt Medien …"). Jetzt
 *    greift nach CONFIG.requestTimeoutMs (60 s) der ontimeout-Pfad.
 *  - Fix: Live-Token-Retry wurde auch bei HTTP 429 (Rate-Limit) ausgelöst —
 *    der Token ist dort nicht das Problem, der Retry verschärfte das Limit
 *    nur. Token-Retry jetzt nur bei Auth-/Netzwerkfehlern.
 *  - Fix: Tweets im Prefetch-Retry-Cooldown wurden bei erneutem Erscheinen
 *    im DOM sofort neu gestartet (Doppel-Request). schedulePrefetch wartet
 *    jetzt auf den geplanten Retry.
 *  - Verbessert: Medien-Recheck läuft bis zu 3× (vorher genau 1×) — Tweets,
 *    deren Medien erst später laden (Lazy-Loading), bekommen nun doch einen
 *    Download-Button.
 *  - Fix: GIF-Tweets lieferten im DOM-Fallback (API nicht erreichbar) nichts
 *    ("Keine Medien gefunden") — das Poster (tweet_video_thumb) wurde nicht
 *    erkannt. Aus dem Poster wird jetzt die echte MP4-URL abgeleitet
 *    (pbs.twimg.com/tweet_video_thumb/<id> -> video.twimg.com/tweet_video/<id>.mp4,
 *    live verifiziert) — GIFs sind auf X.com MP4-Streams.
 * ---------------------------------------------------------------------------
 * v1.0.11 (Bugfix: "NaN%" im Fortschritt)
 * ---------------------------------------------------------------------------
 * v1.0.11:
 *  - Fix: Bei Downloads ohne brauchbare Größenangabe zeigte das Fortschritts-
 *    Badge "NaN%" — Tampermonkey liefert in onprogress teils fehlende oder
 *    NaN-Werte für done/total (z. B. unbekannte Gesamtgröße). Fehlende/nicht-
 *    endliche Werte werden jetzt ignoriert (Badge bleibt unverändert), nur
 *    gültige Prozente werden angezeigt.
 *  - Badge jetzt nur noch bei Videodateien ab 5 MB (CONFIG.progressBadgeMinBytes):
 *    Bei Bildern und kurzen Videos erscheint keine Fortschrittsanzeige mehr.
 * ---------------------------------------------------------------------------
 * v1.0.10 (Bugfix Fortschrittsanzeige)
 * ---------------------------------------------------------------------------
 * v1.0.10:
 *  - Fix: Fortschrittsanzeige funktionierte nicht — Tampermonkey liefert im
 *    GM_download-onprogress nur { done, total } (Bytes), kein percent. Der
 *    Prozentwert wird jetzt daraus berechnet (progress.percent wird weiterhin
 *    unterstützt, falls ein Manager ihn liefert).
 *  - Neu: Sichtbares Fortschritts-Badge über dem Button (vorher lief die
 *    Anzeige nur über btn.title = Hover-Tooltip und war praktisch nicht
 *    wahrnehmbar). Das Badge zeigt "42%" und verschwindet nach dem Download
 *    automatisch.
 * ---------------------------------------------------------------------------
 * v1.0.9 (Optimierungen)
 * ---------------------------------------------------------------------------
 * v1.0.9:
 *  - Bugfix: x-guest-token-Header hing fälschlich an der ct0-Länge (32) statt
 *    am Guest-Token selbst — der Header wird jetzt immer mitgesendet, wenn ein
 *    Guest-Token existiert.
 *  - Bugfix: Kaputter Live-Token-Fallback (erfundene main.{Timestamp}.js-URL,
 *    garantiert 404) entfernt; der Token wird zuerst direkt im HTML der
 *    Startseite gesucht, erst dann in den echten Script-URLs. Zusätzlich
 *    @connect abs.twimg.com ergänzt (X.com-Scripts liegen dort und wurden von
 *    GM_xmlhttpRequest bisher blockiert).
 *  - Bugfix: Prefetch-Fehler (401/429/Timeout/leere Antwort) blockierten den
 *    Tweet dauerhaft (prefetchSeen blieb gesetzt). Jetzt max. 2 automatische
 *    Retries mit 10-s-Cooldown, danach Aufgeben bis zum nächsten Klick.
 *  - Bugfix: m3u8→mp4-Umbenennung im DOM-Fallback entfernt (erzeugte
 *    potenziell kaputte Downloads — Playlisten lassen sich nicht einfach
 *    umbenennen).
 *  - Neu: Fortschrittsanzeige beim Download (GM_download onprogress) im
 *    Button-Titel ("Lade i/n … 42%").
 *  - Neu: Prefetch nur für sichtbare Tweets (IntersectionObserver,
 *    rootMargin 200px) — deutlich weniger API-Calls beim schnellen Scrollen.
 *  - Fehlermeldungen differenziert: 429 (Rate-Limit) und 401/403 werden
 *    explizit angezeigt statt "Keine Medien gefunden".
 *  - Konsistenz: Log-Präfix [xLoader], localStorage-Keys, data-Attribute und
 *    CSS-Klassen auf xLoader umgestellt (alter Live-Token-Key wird beim
 *    ersten Lesen migriert).
 *  - Metadaten: @homepageURL/@supportURL/@updateURL/@downloadURL auf GitHub
 *    (immerzu/xLoader) ergänzt.
 * ---------------------------------------------------------------------------
 * v1.0.8:
 *  - Live-Token-Retry wird nicht mehr durch einen gecachten (möglicherweise
 *    veralteten) Live-Token blockiert: Bei API-Fehlern (401/403, z. B. nach
 *    Token-Rotation durch X.com) wird jetzt IMMER versucht, einen frischen
 *    Bearer-Token zu holen. Vorher brachen Video-/GIF-Downloads nach einer
 *    Token-Rotation bis zum Ablauf der 1-h-TTL des Caches („Keine Medien
 *    gefunden“).
 *  - Prefetch-Cache-Verhalten korrigiert: Nach einem Download (Cache wird
 *    invalidiert) wird der Tweet jetzt wieder im Hintergrund vorgeladen, wenn
 *    er erneut im DOM erscheint (prefetchSeen-Eintrag wird geleert). Zudem
 *    blockieren abgelaufene Cache-Einträge (TTL 5 min) keinen neuen Prefetch
 *    mehr (getCachedItems statt mediaCache.has).
 * ---------------------------------------------------------------------------
 * v1.0.7 (Optionale Verbesserungen)
 * ---------------------------------------------------------------------------
 * v1.0.7:
 *  - Tampermonkey-Menü (GM_registerMenuCommand):
 *      * "Speichern unter-Dialog" umschalten: nur erstes Medium (Default) oder
 *        alle Medien (persistiert in localStorage)
 *      * "Medien-Cache leeren" (Prefetch-Cache + Queue zurücksetzen)
 *  - Tweet-ID-Extraktion robuster: bevorzugt den Zeitstempel-Link (garantiert
 *    die Haupt-Tweet-ID), dann Links ohne /photo|/video|/analytics-Suffix.
 *    Behebt Randfälle bei Quoted-Tweets und Analytics-Links.
 *  - saveAs-Logik: Bei Modus "nur erster" bekommt nur das erste Medium den
 *    "Speichern unter"-Dialog, weitere Medien gehen direkt in den Download-
 *    Ordner (deutlich weniger Klicks bei Mehrfachmedien).
 * ---------------------------------------------------------------------------
 * v1.0.6: Projekt-/Skriptname "xLoader" (zuvor Downloadhilfe); @author und
 *  @namespace auf die Veröffentlichungs-Identität gesetzt. Keine
 *  Funktionsänderungen gegenüber v1.0.5.
 * ---------------------------------------------------------------------------
 * v1.0.5 (Layout-Fix: Button "verrutscht"):
 * v1.0.5: Der Download-Button wird nicht mehr als eigenständiges Element mit
 *  fester Größe gebaut, sondern durch Klonen eines vorhandenen X.com-
 *  Aktionsleisten-Buttons (bewährter Ansatz aus X Media Downloader). Damit
 *  werden Größe, Höhe, Abstände und responsives Verhalten der Leiste exakt
 *  übernommen (vorher: fester 36px-Button, der bei manchen Tweet-Fenstern
 *  über die Leiste hinausragte). Nur das Icon (SVG) und der Zähler werden
 *  ersetzt bzw. ausgeblendet.
 * ---------------------------------------------------------------------------
 * v1.0.4: Keine Funktionsänderungen — nur Metadaten für die Veröffentlichung:
 *  - @license MIT ergänzt (Greasy Fork zeigt sonst "Alle Rechte vorbehalten")
 *  - @description überarbeitet
 *  - @author / @namespace sind Platzhalter: vor dem Einfügen bei Greasy Fork
 *    durch eigene Werte ersetzen, z. B.
 *      @author    <dein Name/Handle>
 *      @namespace https://greasyfork.org/users/<deine-User-ID>
 *    (Die User-ID steht in der URL deines Greasy-Fork-Profils.)
 * Injektion:      Ein Download-Button (Pfeil-nach-unten) wird in die
 *                 Aktionsleiste (div[role="group"]) jedes Tweets eingefügt,
 *                 sobald der Tweet ein Medien-Indiz trägt (Bild, Video-
 *                 Poster, <video>-Element). Initialer Scan + MutationObserver
 *                 decken vorhandene und nachgeladene Tweets ab.
 *
 * HINTERGRUND (live auf X.com verifiziert):
 *  X.com rendert Videos/GIFs NUR als Poster-<img>; die direkten MP4-URLs
 *  liefert ausschließlich die X-API (conversation.json mit Bearer-/csrf-
 *  Headern). window.__INITIAL_STATE__ existiert nicht mehr.
 *
 * Änderungen in v1.0.3 (sofortiger "Speichern unter"-Dialog):
 *  - PREFETCH: Sobald ein Tweet mit Medien-Indikator im DOM erscheint, wird
 *    der API-Call asynchron im Hintergrund gestartet (max. 3 parallel,
 *    Queue begrenzt). Die Medien-URLs landen in einem Cache
 *    (Map: tweetId -> { items, fetchedAt }), TTL 5 Minuten (X.com-URLs sind
 *    temporär). 401/429-Fehler beim Prefetch werden still verworfen — der
 *    Klick lädt dann live nach.
 *  - KLICK: Zuerst Cache-Check -> bei Treffer sofortiger Download ohne
 *    API-Call. Cache-Miss -> Live-Fallback (API -> Live-Token-Retry ->
 *    DOM). Nach dem Download wird der Cache-Eintrag invalidiert.
 *  - DOWNLOAD: Direkter GM_download mit der URL (saveAs: true) statt
 *    Blob-Umweg — der "Speichern unter"-Dialog öffnet sich unmittelbar
 *    nach dem Klick; die Datei wird im Hintergrund geladen.
 *    (Blob-Pfad entfernt: er verzögerte den Dialog um die Ladezeit.)
 *  - RACE-SCHUTZ: Button wird beim Klick sofort deaktiviert (Doppelklick-
 *    Guard); parallele Klicks auf verschiedene Tweets sind unabhängig.
 *
 * Fallback-Kette beim Klick (Cache-Miss): API -> Live-Token-Retry -> DOM
 * (Bilder) -> Fehlermeldung.
 * ---------------------------------------------------------------------------
 */
```
