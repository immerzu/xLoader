# HANDOVER v1.0.56 — JonasToegel/Shinsho_ni (Picker-Interception) + vier lange Videos + RAM

Stand: 2026-12-19. **Lokaler Stand, nicht veröffentlicht, nicht gepusht.**
Veröffentlicht ist v1.0.49 (`848bf65`). Vorherige lokale Commits: `768b032`
(v1.0.50), `ac8db01` (v1.0.51), `56a5886` (v1.0.52), `24bd836` (v1.0.53).
Dieser Commit umfasst v1.0.54–v1.0.56.

## 1. Pflichtfall JonasToegel (gemeldet: „Download nicht möglich“)

`https://x.com/JonasToegel/status/2134209499397304606` — ein Video (29,7 s,
1264×1592, HLS: 4 Varianten, 3 Audio-Gruppen, 10 Video- + 10 Audiosegmente,
`disc=0`, `end=true`).

- **Reproduktion mit der finalen v1.0.53** (Debug-Kopie 1.0.53.1, nur Logs,
  kein Hook): Mausklick → `capture click path` → `button+tweet Medien
  herunterladen ARTICLE 2134209499397304606` → `entry tweetId=…` → `nach bind
  busy=true` → **`picker start @JonasToegel_…_1.mp4 active=true`** →
  **`picker err AbortError Failed to execute 'showSaveFilePicker' on 'Window':
  Intercepted by Page.setInterceptFileChooserDialog().`** → `busy=null`, kein
  Toast, kein „Gespeichert“, keine Datei.
- **Ursache:** v1.0.53 führte `AbortError` von `showSaveFilePicker` immer als
  Nutzerabbruch (`isCancellation`) und kehrte still zurück. Die
  Interception-Meldung ist aber kein Nutzerabbruch; deshalb griff der
  v1.0.53-Blob-Fallback (`HLS_PICKER_REQUIRED`-Ersatz) nie. Das betrifft
  **jedes** Video in dieser Umgebung, nicht den Beitrag.
- **Mit funktionierendem Handle** (Debug-Hook OPFS): `@JonasToegel_…_1.mp4`,
  **18.050.844 B**, 29,73 s, 1264×1592, SHA-256 `11e9bf7008055106c65fcb5665b8b117918dd8d66791788342621d64cf3a14f3`,
  im Browser bis `ended` (29,729773 s) abgespielt. Mit Picker=null (Memory)
  ebenfalls 18.050.844 B.
- **Fix v1.0.54** (`selectDownloadFile`): Ein `AbortError`, dessen Meldung
  `/intercept|abgefangen/i` enthält, wird wie eine fehlende Dateiauswahl
  behandelt (`null` → Browser-Download-Fallback). Ein echter Nutzerabbruch
  (andere `AbortError`-Meldung) wirft weiterhin und bleibt Abbruch.
- **Nachweis mit der finalen v1.0.54** (kein Hook): Logs „Dateiauswahl wurde
  von der Umgebung abgefangen; verwende Browser-Download.“ → „Lade Medien
  1/1 → @JonasToegel_2134209499397304606_1.mp4“ → „Keine Dateiauswahl
  verfügbar — lade Medium 1/1 in den Speicher und speichere per
  Browser-Download.“ → „Gespeichert: @JonasToegel_2134209499397304606_1.mp4“;
  Badge 100 %, busy null. `chrome://downloads`: `blob:https://x.com/…` →
  `playwright-artifacts-od8Cm8\d4b602a5-73bb-4cf8-ab51-ef222cf35625`,
  **18.050.844 B**, SHA-256 `11E9BF7008055106C65FCB5665B8B117918DD8D66791788342621D64CF3A14F3`
  (identisch), ftyp isom, bis `ended` abspielbar.

## 2. Pflichtfall Shinsho_ni („Download nicht möglich“)

`https://x.com/Shinsho_ni/status/2134231502606999884` — **zwei** Videos im
selben Beitrag (Poster `2134231355676315648` und `2134231373531545600`;
Master je 3 Audio-Gruppen 32000/64000/128000 und 3 Varianten 480×270,
640×360, 1280×720; Segmentzählung 10+10 je Video). Beide Video-Gruppen sind
`div[role=group][aria-label="Video"]`; der xLoader-Button sitzt in der
Engagement-Leiste.

- Mit der finalen v1.0.54 (Memory-Fallback, kein Hook) neu geladen, Mausklick:
  „Lade Medien 1/2 → …_1.mp4“ → „Gespeichert …_1.mp4“ → „Lade Medien 2/2 →
  …_2.mp4“ → „Gespeichert …_2.mp4“; busy nach 2 s null, Badge 100 %, Heap
  119→105 MB.
- Dateien (Artefakte in `playwright-artifacts-od8Cm8`):
  - `ff44cefe-f91d-410a-9747-5071f4412456` = `_1.mp4`: **1.991.783 B**,
    19,01 s, 1280×720, SHA-256 `1E4B0EF12E9F874782E40D481F50D0172C561CA3BE7393C7EAA57BD799B1A16F`,
    ftyp isom + moov + 12 styp + 13 moof/mdat.
  - `fff3fb59-dafe-41b5-ba47-f45ea39d9bd8` = `_2.mp4`: **1.811.818 B**,
    17,8 s, 1280×720, SHA-256 `36116A003EBFB95272460B7D62DC852E18C3415B3D9B6F26FEA3EBC9343C041E`,
    ftyp isom + moov + 12 styp + 12 moof/mdat.
  - Beide per HTTP-Range-Test bis `ended` abgespielt (19,08 s / 17,86 s).
- **Ursache wie bei JonasToegel:** Mit v1.0.53 endet der Klick im
  Interception-`AbortError` und damit ohne Download; v1.0.54 erkennt die
  abgefangene Dateiauswahl und nutzt den Fallback für beide Videos.

## 3. Vier lange Videos — einzeln, ohne Testzeitlimit

Alle mit der jeweils im Profil installierten finalen Fassung, ohne Hook,
einzeln nacheinander (kein paralleler Download). Start = Klick; Ende =
Status busy null + Badge 100 % + Log „Gespeichert“. RAM per
`Win32_Process` (Summe aller Chrome-Prozesse des Playwright-Profils) und
JS-Heap (`performance.memory`).

| Beitrag | Version / Weg | Start–Ende (UTC) | Zeit | Größe | Länge | Auflösung | SHA-256 (Anfang) | Boxen |
|---|---|---|---:|---:|---:|---|---|---|
| OliverJanich/2134206230394802464 | v1.0.54, Memory (Uint8Array-Array → Blob) | 10:24:01–10:26:38 | ~157 s | 445.687.521 B | 3823,16 s (63:43) | 1268×712 | `D27E25153AD9…BB1649` | ftyp 1, moov 1, styp 2548, moof 2934, mdat 2934; complete |
| Deu_Kurier/2134197531764572203 | v1.0.55, Memory (Blob-Teile) | 10:30:20–~10:32:54 | ~154 s | 107.886.788 B | 2770,02 s (46:10) | 854×480 | `5E3C40DCC594…6B946C6` | ftyp 1, moov 1, styp 1846, moof 2089, mdat 2089; complete |
| MarioNawfal/2133683914808168921 | v1.0.55, Memory (Blob-Teile) | 10:33:56–~10:37:44 | ~228 s | 2.320.899.276 B (2,32 GB) | 4137,37 s (68:57) | 1920×1080 | `09BFB33C248A…F666521` | ftyp 1, moov 1, styp 2758, moof 2759, mdat 2759; complete |
| tomregenauer/2134178202213867561 → MANOVA_Magazin__/2133955950851858858 | v1.0.56, OPFS-Temp | 10:41:45–10:45:25 | ~220 s | 1.250.755.511 B (1,25 GB) | 4064,25 s (67:44) | 1920×1080 | `0D3F77A72900…A4CB7` | ftyp 1, moov 1, styp 2710, moof 2710, mdat 2710; complete |

Artefakte (`playwright-artifacts-od8Cm8\…`): Oliver `c038bbdf-db3f-40fd-9f78-143812ee9bce`,
Deu `65aec447-499b-44f8-87f4-af6ea5ed1e35`, Mario `767d7ff2-6400-4c86-9207-548a5624aefe`,
tomregenauer `1caaab01-2175-4779-afb0-f68585c95b94`.
Die Dateinamen im echten Browser/Tampermonkey sind `@OliverJanich_2134206230394802464_1.mp4`,
`@Deu_Kurier_2134197531764572203_1.mp4`, `@MarioNawfal_2133683914808168921_1.mp4`,
`@MANOVA_Magazin__2133955950851858858_1.mp4` (Playwright speichert GM_download/blobs
unter UUID-Artefaktnamen).

**Abspielbarkeit:** Alle vier (plus JonasToegel und die zwei Shinsho_ni-Dateien)
über einen lokalen HTTP-Range-Server (127.0.0.1:8765, nur 127.0.0.1) in
`<video>` geladen: `loadedmetadata` OK, `currentTime = duration - 0,3 s` →
`ended` bei 3823,23 s / 2770,11 s / 4137,43 s / 4064,33 s. Server danach beendet.

### RAM-Messungen

- **Basis** vor OliverJanich: WS 2.838 MB, Private 2.185 MB (19 Prozesse).
- **OliverJanich v1.0.54 (Array + Blob):** größter Renderer 568 → 1.003 MB
  innerhalb von 56 s (bei ~80 %), JS-Heap 448–495 MB; nach Ende WS 4.795 MB,
  Private 4.005 MB, Browser-Prozess 698 MB. Der Blob hielt den Speicher nach
  Abschluss (Heap 495 MB), bis der Tab geschlossen wurde.
- **Deu_Kurier v1.0.55 (Blob-Teile):** Basis WS 3.263 MB; Renderer 385 → 562 MB
  über ~2,5 min; JS-Heap 62–69 MB (Ende 59 MB); Ende WS 3.979 MB, Private
  3.233 MB. Deutlich weniger Renderer-Wachstum, Browser-Prozess blieb klein.
- **MarioNawfal v1.0.55 (Blob-Teile):** Basis WS 3.239 MB; Renderer 697–820 MB
  (schwankend, kein monotones Wachstum), JS-Heap max 127 MB (Ende 62 MB);
  **Browser-Prozess 313 → 2.320 MB** bis 11:37:39 (Datei 2,32 GB), dann
  Freigabe auf 313 MB; WS max **6.121 MB** um 11:37:39, danach 4.147 MB.
  Kein Absturz, Datei vollständig. Die Blob-Teile wurden also erst im
  Browser-Prozess akkumuliert und beim Abschluss freigegeben (RAM ≈ Dateigröße).
- **tomregenauer v1.0.56 (OPFS-Temp):** Basis WS 3.392 MB, Private 2.728 MB.
  Während des gesamten Downloads WS **4,13–4,21 GB konstant**, Private
  3,35–3,43 GB, Renderer 772–865 MB (schwankend), Browser-Prozess
  **277–281 MB konstant**, JS-Heap 65–155 MB. OPFS: `.crswap`-Datei
  **564.577.598 B bei 45 %** (10:43:12), Zieldatei **1.038.676.530 B bei 83 %**
  (10:44:30), final **1.250.755.511 B**; Temp-Datei 60 s nach dem Download
  automatisch entfernt (um 10:46:07 nicht mehr vorhanden). Ende WS 3.980 MB,
  Private 3.207 MB, Renderer 615 MB.
- **Bewertung:** Der Memory-Fallback wuchs in v1.0.54 mit ~2,3× Dateigröße im
  Renderer; v1.0.55 hielt den JS-Heap klein, akkumulierte aber ~Dateigröße im
  Browser-Prozess (bei 2,32 GB: 6,1 GB Working Set gesamt). v1.0.56 schreibt
  auf Disk (OPFS) und hält den RAM konstant. Das ist die nachhaltige Lösung
  für sehr lange/große Videos.

## 4. Ursache des beobachteten Tab-Verlusts (Vorserie v1.0.53)

- In der Vorserie (24bd836, Debug 1.0.53.1) verliefen zwei lange
  OPFS-Handle-Downloads (OliverJanich, Deu_Kurier) parallel zu 4K-Downloads
  (JamesOKeefe 175 MB, freiformation 5×4K); danach war nur noch ein Tab
  `about:blank` vorhanden, die 0-B-Dateien wurden nicht gewertet.
- **Kein Crash-Log** (`chrome_debug.log` im Profil nicht vorhanden,
  `playwright-mcp`-Logordner nicht auffindbar). Die Ursache ist daher nicht
  dokumentarisch belegt. Die aktuellen Messungen zeigen jedoch erhebliche
  Speicherlast der früheren Fallbacks (bis 6,1 GB Working Set für eine
  2,32-GB-Datei) und in der Vorserie zusätzlich zwei parallele Lang-Downloads.
  Speicher-/Ressourcendruck ist als Ursache plausibel.
- In dieser Runde liefen alle Downloads **einzeln**; mit v1.0.56 blieb der RAM
  konstant, kein Tab-Verlust, kein Absturz.

## 5. Regressionen (finale v1.0.56, kein Hook)

- **Bild:** oida_grantler/2133989824885661799 → GM_download
  `pbs.twimg.com/media/HZ10bovWYAAu8rM?format=jpg&name=large`, Artefakt
  `6b69f93d-a89c-4a4b-ad5d-3618af94ba46`: **159.971 B**, SHA-256
  `44CB6B7748A27C8CC6FEF1D4A115E354E9A2ABC694276103EF46F0A222B19E3F`,
  JPEG `ff d8 ff e0` — identisch mit früheren Werten.
- **GIFs:** yeodangjeodang/2134184767528518070 → 2 GM_downloads:
  `9838e8f8-1fd1-4984-8201-7257de232442` = **436.881 B**, 3,5 s, 800×744,
  SHA-256 `06F0FA7AF736842643F6A2DB0A771D84E7109B01E97FED8D8FECD7C83E85E6C8`;
  `9b7e61cc-9945-4477-9504-8196a6532006` = **318.742 B**, 2,52 s, 800×800,
  SHA-256 `8F36D21B7E4AF5905FEC8BFD9ECB60A75E4CE3A051DB1131222A8AEB2A402B01`;
  ftyp is5 + moov + mdat. Identisch mit früheren Werten.
- Ein ursprünglich für den GIF-Test gedachter Link
  (`zombieketamine/2134182289374589270`) zeigte bei diesem Lauf einen anderen
  Tweet (nicht mehr verfügbar/geändert) – daher yeodangjeodang verwendet.

## 6. Versionen / Dateien / Tests

- **v1.0.54** (Interception-AbortError → Fallback): 203.586 B, SHA-256
  `A27D9EB714A10F38D8871501E07275D18545F790C4135A2B292B2A3716FAE211`
  (Archiv `Ausgabe/xLoader-v1.0.54.user.js`).
- **v1.0.55** (Blob-Teile statt Uint8Array): 204.557 B, SHA-256
  `B692162B997BA747376DBF9455FAA440719770A203152542B2EB1B918BE66BB4`
  (Archiv `Ausgabe/xLoader-v1.0.55.user.js`).
- **v1.0.56** (OPFS-Temp-Fallback): **207.610 B**, SHA-256
  `290A358D4C79C1CE8974F91B5AAA765F2ABA694BC8F2E831A30F0D5A3C2939C0`
  (Archiv `Ausgabe/xLoader-v1.0.56.user.js`). Im Playwright-Profil installiert
  (Tampermonkey „Update“), Logzeile „xLoader v1.0.56 aktiv“; Debug-Datei
  gelöscht; OPFS-Testdateien (`xl-*`) entfernt.
- **Tests:** 170/170 grün in 12 Dateien (action-bar 11, button-click 7,
  dom-media 12, download-flow 42, fixes 16, hardening 23, hls-fallback 8,
  hls-fragment 5, hls-sources 5, progress-badge 4, progressive-media 18,
  watchdog 19). Neu/geändert: Interception-AbortError-Test,
  Blob-Teile-Test, OPFS-Temp-Test (Streaming + Cleanup), download-flow-Mock
  auf `downloadHlsFallback` umgestellt.
- **Lokaler Commit** (v1.0.56), **kein Push, Tag, Release, keine
  Veröffentlichung**.

## 7. Verbleibende Einschränkungen

- Der native „Speichern unter“-Dialog (`showSaveFilePicker`) ist in
  Playwright weiterhin durch `Page.setInterceptFileChooserDialog` blockiert.
  Die Erkennung der Interception erfolgt über die Fehlermeldung
  (`/intercept|abgefangen/i`); ein echter Nutzerabbruch bleibt Abbruch.
  Der dialogfreie Weg ist der in dieser Umgebung praktizierte (Fallback);
  im normalen Browser mit funktionierendem Picker bleibt der Handle-Weg
  bevorzugt.
- In Playwright erscheinen GM_download-/Blob-Downloads als UUID-Artefakte in
  `playwright-artifacts-*`; die Zielnamen sind nur im echten
  Tampermonkey-Betrieb sichtbar (Logs nennen sie).
- `downloadHlsFallback` nutzt OPFS (`navigator.storage.getDirectory`); ist es
  nicht verfügbar, greift der Blob-Puffer (v1.0.55-Verhalten).
- Die Temp-Datei wird 60 s nach dem Download gelöscht; bei einem Absturz in
  diesem Fenster kann eine `xl-tmp-*`-Datei in OPFS liegen bleiben.
- Die Ursache des Tab-Verlusts der Vorserie ist ohne Crash-Log nicht
  abschließend belegt (siehe Abschnitt 4).
