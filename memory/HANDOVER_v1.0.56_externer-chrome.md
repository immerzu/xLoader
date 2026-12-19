# HANDOVER v1.0.56 — Nachprüfung im normalen Browser (externer Chrome, Profilkopie)

Stand: 2026-12-19. **Finale, unveränderte Produktfassung v1.0.56**, 207.610 Bytes,
SHA-256 `290A358D4C79C1CE8974F91B5AAA765F2ABA694BC8F2E831A30F0D5A3C2939C0`,
lokaler Commit `6510530` (main, nicht gepusht, nicht veröffentlicht; veröffentlicht bleibt v1.0.49).
Keine Codeänderung in dieser Prüfung, keine Versionserhöhung.

## 1. Prüfumgebung und Abgrenzung

- **Externer Chrome** (eigener Prozess, PID 42960 beendet):
  `chrome.exe --user-data-dir=<Kopie> --profile-directory=Default --remote-debugging-port=9223 ...`
  mit der Chromium-Binary aus `ms-playwright\chromium-1247` (Chrome for Testing).
- **Profilkopie** `C:\Users\lolo\AppData\Local\Temp\opencode\xl-profil-test` (Kopie des
  Playwright-Profils, 338 MB; nach Abschluss gelöscht). **Kein Original-/Nutzerprofil,
  kein Yandex-Profil angefasst.** Die Kopie ist Testumgebung, nicht das persönliche
  Nutzerprofil.
- Anmeldung/Cookies: 16 x.com/twitter.com-Cookies aus dem Playwright-Kontext per CDP
  `Network.setCookies` in die Kopie importiert; temporäre Cookie-Datei danach gelöscht.
- **Kein Playwright-Client, kein `Page.setInterceptFileChooserDialog`, kein Hook, keine
  Debug-/Test-Hook-Fassung** für die abschließenden Läufe. Aktive Erweiterung im externen
  Chrome: Tampermonkey mit finaler **v1.0.56** (Logzeile `xLoader v1.0.56 aktiv — überwache article …`).
  Die zwischenzeitliche Debug-Fassung 1.0.57-dbg wurde nach der TDrygala-Diagnose wieder
  durch v1.0.56 ersetzt und gelöscht; alle hier berichteten Läufe sind mit v1.0.56.
- Steuerung: Navigation/Status per rohem CDP; der Klick auf den xLoader-Button im externen
  Chrome erfolgte als echter Mausklick (`Input.dispatchMouseEvent`) nach Fensteraktivierung
  (`cua-driver` `bring_to_front`); der **echte native Windows-Speicherdialog**
  („Warnung: Website kann vorgenommene Änderungen sehen“) wurde per cua-driver/UIA bedient.
  Keine Dateiauswahl wurde simuliert oder abgefangen.
- **Grenze:** Der normale Browserbetrieb ist damit in einer echten Chrome-Instanz mit
  Profilkopie bestätigt. Der persönliche Chrome/Yandex des Nutzers wurde nicht geprüft und
  bleibt unberührt.

## 2. Ergebnis der 30 vorab festgelegten Videobeiträge

**29 von 30 Beiträgen erfolgreich** (38 eindeutige Video-Dateien + 10 Bilddateien aus diesen
Beiträgen), **1 Beitrag extern nicht verfügbar**. Kein Ersatz für den Fehlschlag.

| # | Beitrag | Ergebnis in v1.0.56 (externer Chrome) | Dateien (Ausgabe in `Ausgabe/dl-test/`) |
|---:|---|---|---|
| 1 | MarioNawfal/2134063784713191772 | OK, 1 Video | `mario_ext.mp4` 103.842.430 B, 124,27 s, 3840×2160 |
| 2 | JonasToegel/2134209499397304606 | OK, 1 Video | `v02_JonasToegel_2134209499397304606.mp4` 18.050.844 B, 29,68 s, 1264×1592 |
| 3 | Shinsho_ni/2134231502606999884 | OK, 2/2 Videos | `v03a_…mp4` 1.991.783 B, 19,01 s, 1280×720; `v03b_…mp4` 1.811.818 B, 17,8 s, 1280×720 |
| 4 | TDrygala/2133941013274038377 | OK, 1 Video (2. identischer Lauf) | `v04_TDrygala_2133941013274038377.mp4` = `v04_TDrygala_final_2133941013274038377.mp4`, je 12.959.353 B, 108,97 s, 720×1280 |
| 5 | NewEarthquake/2134200406486184406 | OK, 1 Video | `v05_NewEarthquake_2134200406486184406.mp4` 10.959.820 B, 51,6 s, 964×1920 |
| 6 | MarioNawfal/2133683914808168921 | OK, 1 Video (2,32 GB) | `v06_MarioNawfal_2133683914808168921.mp4` 2.320.899.276 B, 4137,37 s, 1920×1080 |
| 7 | OliverJanich/2134206230394802464 | OK, 1 Video (445 MB) | `v07_OliverJanich_2134206230394802464.mp4` 445.687.521 B, 3823,16 s, 1268×712 |
| 8 | Deu_Kurier/2134197531764572203 | OK, 1 Video (107 MB) | `v08_Deu_Kurier_2134197531764572203.mp4` 107.886.788 B, 2770,02 s, 854×480 |
| 9 | tomregenauer/2134178202213867561 | OK, 1 Video (1,25 GB; Quelle zitiert MANOVA_Magazin__/2133955950851858858) | `v09_tomregenauer_2134178202213867561.mp4` 1.250.755.511 B, 4064,25 s, 1920×1080 |
| 10 | SHomburg/2134177829084356950 | OK, 1 Video | `v10_SHomburg_2134177829084356950.mp4` 4.651.994 B, 18,41 s, 1920×1080 |
| 11 | KarlKautabak/2134183558516220145 | OK, 1 Video | `v11_KarlKautabak_2134183558516220145.mp4` 7.866.160 B, 76,11 s, 576×1024 |
| 12 | InsidConflict/2134205785697898655 | OK, 5/5 Medien (2 Videos + 3 Bilder) | `v12_…_1.jpg` 145.275 B 1280×720; `_2.mp4` 1.928.843 B 22,85 s 720×1280; `_3.mp4` 1.233.976 B 11,67 s 720×1280; `_4.jpg` 71.653 B 966×1700; `_5.jpg` 71.947 B 1344×1728 |
| 13 | InsidConflict/2134205401336037872 | OK, 5/5 Medien (3 Videos + 2 Bilder) | `v13_…_1.mp4` 770.202 B 58,84 s 432×242; `_2.mp4` 1.928.843 B 22,85 s 720×1280; `_3.mp4` 1.233.976 B 11,67 s 720×1280; `_4.jpg` 71.653 B 966×1700; `_5.jpg` 71.947 B 1344×1728 |
| 14 | InsidConflict/2134204279858831737 | OK, 4/4 Medien (2 Videos + 2 Bilder) | `v14_…_1.mp4` 1.928.843 B 22,85 s 720×1280; `_2.mp4` 1.233.976 B 11,67 s 720×1280; `_3.jpg` 71.653 B 966×1700; `_4.jpg` 71.947 B 1344×1728 |
| 15 | freiformation/2134203393883443357 | OK, 8/8 Medien (5 Videos 4K + 3 Bilder) | Videos 3–8: 22.446.444 B (6,96 s), 23.650.231 B (8,26 s), 12.270.449 B (3,77 s), 9.102.628 B (3,14 s), 8.573.595 B (3,02 s), alle 3840×2160; Bilder `_1.jpg` 324.136 B 1198×2048, `_2.jpg` 84.391 B 1008×567, `_4.jpg` 226.107 B 2048×1152 |
| 16 | OERRBlog/2133989905017786482 | OK, 1 Video | `v16_OERRBlog_2133989905017786482.mp4` 5.221.657 B, 38,97 s, 720×1200 (Containerangabe 720,86) |
| 17 | Conflict_Radar/2134198973636255864 | OK, 1 Video | `v17_Conflict_Radar_2134198973636255864.mp4` 14.971.815 B, 26,07 s, 1920×1080 |
| 18 | Conflict_Radar/2134196542412148920 | **FEHLSCHLAG (extern):** `https://x.com/Conflict_Radar/status/2134196542412148920` und `https://x.com/i/web/status/2134196542412148920` liefern HTTP 404 „Post nicht gefunden“ / „Seite nicht gefunden“; kein Artikel, kein Button, kein Download | — |
| 19 | LilitThyra/2134192075625103555 | OK, 1 Video | `v19_LilitThyra_2134192075625103555.mp4` 6.597.367 B, 169,2 s, 352×624 |
| 20 | lana231023/2133245576384749627 | OK, 1 Video | `v20_lana231023_2133245576384749627.mp4` 21.800.511 B, 179,82 s, 720×1280 |
| 21 | DrLuetke/2134189921791320460 | OK, 1 Video (aus zitiertem KarlKautabak/2134186895638663280) | `v21_DrLuetke_2134189921791320460.mp4` 203.836 B, 2,73 s, 480×852 |
| 22 | hori_____zont/2134189044510937170 | OK, 1 Video | `v22_hori_____zont_2134189044510937170.mp4` 1.864.076 B, 25,26 s, 1280×720 |
| 23 | JamesOKeefeIII/2134188209160810682 | OK, 1 Video (175 MB, 4K) | `v23_JamesOKeefeIII_2134188209160810682.mp4` 174.911.450 B, 71,82 s, 3840×2160 |
| 24 | Donuncutschweiz/2134185796018085960 | OK, 1 Video | `v24_Donuncutschweiz_2134185796018085960.mp4` 4.596.358 B, 100,64 s, 406×720 |
| 25 | HennaCloud/2134180648868843959 | OK, 1 Video | `v25_HennaCloud_2134180648868843959.mp4` 1.649.415 B, 15,47 s, 720×1280 |
| 26 | Shinsho_ni/2134185246602223858 | OK, 1 Video (aus zitiertem DariaLive8/2133113823108136964) | `v26_Shinsho_ni_2134185246602223858.mp4` 13.460.762 B, 25,01 s, 1080×1080 |
| 27 | Donuncutschweiz/2134181975376195859 | OK, 1 Video | `v27_Donuncutschweiz_2134181975376195859.mp4` 5.226.290 B, 53,52 s, 1280×720 |
| 28 | Donuncutschweiz/2134180998711591135 | OK, 1 Video | `v28_Donuncutschweiz_2134180998711591135.mp4` 1.732.295 B, 41,32 s, 406×720 |
| 29 | MyLordBebo/2134193896406098371 | OK, 1 Video | `v29_MyLordBebo_2134193896406098371.mp4` 28.936.570 B, 49,64 s, 1080×1920 |
| 30 | Shinsho_ni/2134184238798823927 | OK, 1 Video | `v30_Shinsho_ni_2134184238798823927.mp4` 19.188.542 B, 55,4 s, 1920×1080 |

### Fehlversuche, Retries, Auffälligkeiten (nicht verschweigen)

- **#18** ist extern nicht mehr abrufbar (404 auf zwei URL-Varianten). Das ist kein
  Produktfehler, aber der Beitrag konnte nicht geladen werden; 30/30 ist damit **nicht**
  erreicht. Kein Ersatzbeitrag.
- **#4** wurde zweimal geladen; beide Dateien sind byteidentisch (gleiche Größe/SHA) und
  beide liegen zur Dokumentation in `dl-test`.
- Zwischenzeitliche Fehlversuche in der frühen Batch-Phase waren **Bedienfehler des
  Testskripts** (synthetischer Klick/alter Dialog noch offen bzw. Seite noch nicht
  navigiert): v19 blieb zunächst ohne Datei, v20–v24 zeigten fälschlich `busy:null`; nach
  Umstellung auf echten Mausklick im Vordergrund und einzelnes Speichern wurden diese
  Beiträge erneut und erfolgreich geprüft. v03a wurde bei einem solchen Zwischenlauf
  zunächst mit falschem Namen abgelegt und korrekt als `v03a`/`v03b` neu geladen; die
  falsch benannte Datei war das Duplikat `v04_TDrygala_final…mp4`.
- **#12–#15 (Mehrfachmedien):** Das erste Medium ging jeweils über den echten
  Speicherdialog in `dl-test`; weitere Medien speicherte Tampermonkey per `GM_download`
  automatisch im im Profil eingestellten Downloadordner `E:\Downloads\!rar` (Dateien
  wurden von dort nach `dl-test` verschoben, ohne fremde Dateien anzutasten). Bei #12–#14
  erschienen für weitere Video-Medien eigene Dialoge, die übrigen Medien liefen ohne
  Dialog. `E:\Downloads\!rar` enthielt danach keine neuen Testreste.
- **#15:** Der frühe Picker schlug zuerst `@freiformation_…_1.mp4` vor, obwohl das erste
  Medium tatsächlich ein JPG ist (die Medienliste beginnt mit Bildern). Der Lauf erkannte
  `.mp4` vs. `.jpg` und verwarf die Dateiauswahl; alle 8 echten Medien wurden geladen. Die
  dabei entstandene **0-Byte-Platzhalterdatei `v15_…_1.mp4`** wurde nicht vom Skript
  entfernt, sondern nach der Prüfung manuell gelöscht. Das ist ein verbleibender
  UX-Nebeneffekt des frühen Pickers bei gemischten Beiträgen mit Bild als erstem Medium
  (kein Downloadausfall; keine Codeänderung während der Abschlussprüfung).
- Root-Ursache des ursprünglich gemeldeten Fehlers (JonasToegel/Shinsho_ni, Picker-
  Interception) und der lange-Video-Speicherfix sind bereits in v1.0.54–v1.0.56 behoben
  und in `HANDOVER_v1.0.56.md` belegt; hier wurde die unveränderte finale Fassung im
  normalen Browser geprüft.

## 3. Regressionen (finale v1.0.56, externer Chrome)

| Fall | Ergebnis |
|---|---|
| Bild `oida_grantler/2133989824885661799` | `regress_img_oida_grantler_2133989824885661799.jpg`: **159.971 B**, 1080×1072, SHA-256 `44CB6B7748A27C8CC6FEF1D4A115E354E9A2ABC694276103EF46F0A222B19E3F`, JPEG SOI/EOI, per `<img>` dekodiert – identisch mit früheren Werten |
| GIFs `yeodangjeodang/2134184767528518070` | 2/2: `regress_gif_…_1.mp4` **436.881 B**, 3,5 s, 800×744, SHA-256 `06F0FA7AF736842643F6A2DB0A771D84E7109B01E97FED8D8FECD7C83E85E6C8`; `regress_gif_…_2.mp4` **318.742 B**, 2,52 s, 800×800, SHA-256 `8F36D21B7E4AF5905FEC8BFD9ECB60A75E4CE3A051DB1131222A8AEB2A402B01` – beide vollständig, bis `ended` abgespielt |
| Mehrfachmedien | #3 (2 Videos), #12–#14 (Bilder+Videos), #15 (5 4K-Videos + 3 Bilder) vollständig geladen, siehe Tabelle |

## 4. Technische Validierung aller Dateien in `Ausgabe/dl-test`

- **52 Dateien** (49 aus den 30 Beiträgen inkl. eines v04-Duplikats + 3 Regressionen):
  **41 MP4** (39 aus Beiträgen inkl. v04-Duplikat = 38 eindeutige Beitragsvideos, dazu
  2 GIF-MP4) und **11 JPEG**.
- `mp4info` (Top-Level-Boxen, `complete`/`bad`): **alle 41 MP4 strukturell vollständig**
  (`complete=true`, `bad=0`, `ftyp isom`/`isom`-kompatibel; Fragmentzählungen vollständig).
- **Abspielbarkeit:** lokaler HTTP-Range-Server (127.0.0.1:8765, nur lokal) + Chromium
  `<video>`: **alle 41 MP4** `loadedmetadata` → Sprung auf `duration − 0,35 s` → `ended`,
  `videoWidth/Height` gesetzt, inklusive 2,32 GB / 4137,37 s, 1,25 GB / 4064,25 s,
  445,7 MB / 3823,16 s, 107,9 MB / 2770,02 s. Server danach beendet.
- **Bilder:** alle 11 JPEG per `<img>` mit `naturalWidth/Height > 0` geladen; SOI/EOI und
  Dimensionen siehe Anhang.
- **Tests/Syntax (unveränderte v1.0.56):** `node --check xLoader.user.js` OK; **170/170**
  Tests in 12 Testdateien grün (action-bar 11, button-click 7, dom-media 12,
  download-flow 42, fixes 16, hardening 23, hls-fallback 8, hls-fragment 5, hls-sources 5,
  progress-badge 4, progressive-media 18, watchdog 19).
- Datei v1.0.56 unverändert: 207.610 B, SHA-256 `290A358D4C79C1CE8974F91B5AAA765F2ABA694BC8F2E831A30F0D5A3C2939C0`.

## 5. Aufräumen

- Externer Chrome per `Browser.close` beendet (PID 42960 weg, CDP 9223 aus).
- Profilkopie `xl-profil-test`, Cookie-Export `xl-cookies.json`, History-Kopie und
  temporäre Dialog-Screenshots gelöscht; Testdownloads aus `E:\Downloads\!rar` restlos
  nach `dl-test` verschoben; Debug-Datei `Ausgabe/xLoader-debug.user.js` gelöscht.
- Playwright-Browser blieb unangetastet; dessen Profil wurde nicht verändert.

## Anhang: vollständige Dateiliste mit SHA-256

Alle Dateien in `Ausgabe/dl-test/` (52 Dateien, 4.689.111.904 Bytes gesamt; 41 MP4 = 4.687.741.224 B, 11 JPEG = 1.370.680 B).

| Datei | Typ | Größe (B) | Dauer (s) / Auflösung | MP4-Boxen / JPEG SOI+EOI | SHA-256 |
|---|---|---:|---|---|---|
| mario_ext.mp4 | MP4 | 103842430 | 124.27 s, 3840×2160 | 306 Boxen, complete=true, bad=0 | 283D16675ED9C641DB1A74E6C6CAB9E810152E63798BA52CF09CE5745B8AFE2E |
| regress_gif_yeodangjeodang_2134184767528518070_1.mp4 | MP4 | 436881 | 3.5 s, 800×744 | 3 Boxen, complete=true, bad=0 | 06F0FA7AF736842643F6A2DB0A771D84E7109B01E97FED8D8FECD7C83E85E6C8 |
| regress_gif_yeodangjeodang_2134184767528518070_2.mp4 | MP4 | 318742 | 2.52 s, 800×800 | 3 Boxen, complete=true, bad=0 | 8F36D21B7E4AF5905FEC8BFD9ECB60A75E4CE3A051DB1131222A8AEB2A402B01 |
| regress_img_oida_grantler_2133989824885661799.jpg | JPEG | 159971 | 1080×1072 | SOI=true, EOI=true | 44CB6B7748A27C8CC6FEF1D4A115E354E9A2ABC694276103EF46F0A222B19E3F |
| v02_JonasToegel_2134209499397304606.mp4 | MP4 | 18050844 | 29.68 s, 1264×1592 | 64 Boxen, complete=true, bad=0 | 11E9BF7008055106C65FCB5665B8B117918DD8D66791788342621D64CF3A14F3 |
| v03a_Shinsho_ni_2134231502606999884.mp4 | MP4 | 1991783 | 19.01 s, 1280×720 | 40 Boxen, complete=true, bad=0 | 1E4B0EF12E9F874782E40D481F50D0172C561CA3BE7393C7EAA57BD799B1A16F |
| v03b_Shinsho_ni_2134231502606999884.mp4 | MP4 | 1811818 | 17.8 s, 1280×720 | 38 Boxen, complete=true, bad=0 | 36116A003EBFB95272460B7D62DC852E18C3415B3D9B6F26FEA3EBC9343C041E |
| v04_TDrygala_2133941013274038377.mp4 | MP4 | 12959353 | 108.97 s, 720×1280 | 234 Boxen, complete=true, bad=0 | 1B3C90F8D0E93E35A4C143D5B6F2AE9BEA30FC6BB79904F2233D99A59946B47C |
| v04_TDrygala_final_2133941013274038377.mp4 | MP4 | 12959353 | 108.97 s, 720×1280 | 234 Boxen, complete=true, bad=0 | 1B3C90F8D0E93E35A4C143D5B6F2AE9BEA30FC6BB79904F2233D99A59946B47C |
| v05_NewEarthquake_2134200406486184406.mp4 | MP4 | 10959820 | 51.6 s, 964×1920 | 65 Boxen, complete=true, bad=0 | 4ED457A211FC193385D2F3055819B66C80E51D23C7B65FE37976ECAAF5B8EED8 |
| v06_MarioNawfal_2133683914808168921.mp4 | MP4 | 2320899276 | 4137.37 s, 1920×1080 | 8278 Boxen, complete=true, bad=0 | 09BFB33C248A2191D690D908A11A8DACF4840C5874B193D794B62EE31F666521 |
| v07_OliverJanich_2134206230394802464.mp4 | MP4 | 445687521 | 3823.16 s, 1268×712 | 8418 Boxen, complete=true, bad=0 | D27E25153AD960D96CB7DFCAE49ED7DD35806C378BB6C014E0DD94A38FBB1649 |
| v08_Deu_Kurier_2134197531764572203.mp4 | MP4 | 107886788 | 2770.02 s, 854×480 | 6026 Boxen, complete=true, bad=0 | 5E3C40DCC594040F7500A49B8E879E71408B89C57E1A8D115BEF16A366B946C6 |
| v09_tomregenauer_2134178202213867561.mp4 | MP4 | 1250755511 | 4064.25 s, 1920×1080 | 8132 Boxen, complete=true, bad=0 | 0D3F77A729004ED49A41A5A322582AF4508FC710C5214628380E5D35937A4CB7 |
| v10_SHomburg_2134177829084356950.mp4 | MP4 | 4651994 | 18.41 s, 1920×1080 | 40 Boxen, complete=true, bad=0 | 750A3629114B917CA461B871BC2A7BCB0BD504EF9CD219EB97CC1BEFC149C97D |
| v11_KarlKautabak_2134183558516220145.mp4 | MP4 | 7866160 | 76.11 s, 576×1024 | 172 Boxen, complete=true, bad=0 | D7879F529A143880A90C433C4A2483C1BC4D857E99654063B4C61C390E6E7C56 |
| v12_InsidConflict_2134205785697898655_1.jpg | JPEG | 145275 | 1280×720 | SOI=true, EOI=true | 149669181CBFC6E912393AE62E44954026870D2DF7D4B7C0B89868CA0E6C9F64 |
| v12_InsidConflict_2134205785697898655_2.mp4 | MP4 | 1928843 | 22.85 s, 720×1280 | 50 Boxen, complete=true, bad=0 | B9FEF225915A635C57EFE88169184FA813F1CC9A8DA35E31506880BFC43E6D2A |
| v12_InsidConflict_2134205785697898655_3.mp4 | MP4 | 1233976 | 11.67 s, 720×1280 | 26 Boxen, complete=true, bad=0 | 3DEC704A1003A208E026DC80ADEAAB4DB3EC7B4C1497A8A3FA6A3E7340219CF2 |
| v12_InsidConflict_2134205785697898655_4.jpg | JPEG | 71653 | 966×1700 | SOI=true, EOI=true | D49EF26BF3D483852B55F56C79C1C400EDC68231A4961916AF5C09106AFDC801 |
| v12_InsidConflict_2134205785697898655_5.jpg | JPEG | 71947 | 1344×1728 | SOI=true, EOI=true | 3429778A3C5E5E5B003C0813A645F1FDC663E380689B001866B6ECE7D2D2CE88 |
| v13_InsidConflict_2134205401336037872_1.mp4 | MP4 | 770202 | 58.84 s, 432×242 | 134 Boxen, complete=true, bad=0 | 31291602E4198680EC58D070DB8BA13075B62C4C1EA64F535C94D89414A5B8A4 |
| v13_InsidConflict_2134205401336037872_2.mp4 | MP4 | 1928843 | 22.85 s, 720×1280 | 50 Boxen, complete=true, bad=0 | B9FEF225915A635C57EFE88169184FA813F1CC9A8DA35E31506880BFC43E6D2A |
| v13_InsidConflict_2134205401336037872_3.mp4 | MP4 | 1233976 | 11.67 s, 720×1280 | 26 Boxen, complete=true, bad=0 | 3DEC704A1003A208E026DC80ADEAAB4DB3EC7B4C1497A8A3FA6A3E7340219CF2 |
| v13_InsidConflict_2134205401336037872_4.jpg | JPEG | 71653 | 966×1700 | SOI=true, EOI=true | D49EF26BF3D483852B55F56C79C1C400EDC68231A4961916AF5C09106AFDC801 |
| v13_InsidConflict_2134205401336037872_5.jpg | JPEG | 71947 | 1344×1728 | SOI=true, EOI=true | 3429778A3C5E5E5B003C0813A645F1FDC663E380689B001866B6ECE7D2D2CE88 |
| v14_InsidConflict_2134204279858831737_1.mp4 | MP4 | 1928843 | 22.85 s, 720×1280 | 50 Boxen, complete=true, bad=0 | B9FEF225915A635C57EFE88169184FA813F1CC9A8DA35E31506880BFC43E6D2A |
| v14_InsidConflict_2134204279858831737_2.mp4 | MP4 | 1233976 | 11.67 s, 720×1280 | 26 Boxen, complete=true, bad=0 | 3DEC704A1003A208E026DC80ADEAAB4DB3EC7B4C1497A8A3FA6A3E7340219CF2 |
| v14_InsidConflict_2134204279858831737_3.jpg | JPEG | 71653 | 966×1700 | SOI=true, EOI=true | D49EF26BF3D483852B55F56C79C1C400EDC68231A4961916AF5C09106AFDC801 |
| v14_InsidConflict_2134204279858831737_4.jpg | JPEG | 71947 | 1344×1728 | SOI=true, EOI=true | 3429778A3C5E5E5B003C0813A645F1FDC663E380689B001866B6ECE7D2D2CE88 |
| v15_freiformation_2134203393883443357_1.jpg | JPEG | 324136 | 1198×2048 | SOI=true, EOI=true | 3EF2CDD76DC8EFDD1CCAFCBD5E4C32D77D392566B5A4081927EEF09C3B94EC85 |
| v15_freiformation_2134203393883443357_2.jpg | JPEG | 84391 | 1008×567 | SOI=true, EOI=true | 78E6F5A4DD8E7D395115E740B4378021F58EAF34EAA24472A01172CCCB7CFE88 |
| v15_freiformation_2134203393883443357_3.mp4 | MP4 | 22446444 | 6.96 s, 3840×2160 | 18 Boxen, complete=true, bad=0 | 305BEA0A93AD1204E6D0E746C7D235475F3EC4014E25AE3410B6C97DB5C92A92 |
| v15_freiformation_2134203393883443357_4.jpg | JPEG | 226107 | 2048×1152 | SOI=true, EOI=true | E224E9A509BDDFA1866CF571F190617B7C0B1096F606EBF9D2F1F9D96718EC54 |
| v15_freiformation_2134203393883443357_5.mp4 | MP4 | 23650231 | 8.26 s, 3840×2160 | 20 Boxen, complete=true, bad=0 | 36B5D8287964CA65260EFA14103CD7C03CDAEA077B5B892E2EF367D97A23DB69 |
| v15_freiformation_2134203393883443357_6.mp4 | MP4 | 12270449 | 3.77 s, 3840×2160 | 10 Boxen, complete=true, bad=0 | B7D7072F541DE7481676E2CA25A026CB63B0BA92C7EA76EE0B72DA1D5D645283 |
| v15_freiformation_2134203393883443357_7.mp4 | MP4 | 9102628 | 3.14 s, 3840×2160 | 10 Boxen, complete=true, bad=0 | 75777949EFB1361AB39ECCF64B22946EF3EBD240B3E8ACEB76B0B7D8BE7D5BEF |
| v15_freiformation_2134203393883443357_8.mp4 | MP4 | 8573595 | 3.02 s, 3840×2160 | 10 Boxen, complete=true, bad=0 | 0EF7B34A0C8D7F3C74F09E6B2F9BB80DE35D1FE18458B3E0E8DF97CEA488BA7E |
| v16_OERRBlog_2133989905017786482.mp4 | MP4 | 5221657 | 38.97 s, 720.86083984375×1200 | 86 Boxen, complete=true, bad=0 | B4DCCBC2D66F62471248EE737E7E0D6ECE6A03AACD22D1799EDE7CB6FFE63D43 |
| v17_Conflict_Radar_2134198973636255864.mp4 | MP4 | 14971815 | 26.07 s, 1920×1080 | 62 Boxen, complete=true, bad=0 | ADC020866424DD50BDE32F18EBB118953423E0B3607F494D2C9D2F26EA221800 |
| v19_LilitThyra_2134192075625103555.mp4 | MP4 | 6597367 | 169.2 s, 352×624 | 376 Boxen, complete=true, bad=0 | CA389FA95ABA69CCD37B1D4077812F0EF4F5C401C853ED7D0923F89EEEA277F2 |
| v20_lana231023_2133245576384749627.mp4 | MP4 | 21800511 | 179.82 s, 720×1280 | 400 Boxen, complete=true, bad=0 | 167A3629AEC7C360C37AD47B4D586BE317A2B56D3A563880CAC1FF4429C2DDB3 |
| v21_DrLuetke_2134189921791320460.mp4 | MP4 | 203836 | 2.73 s, 480×852 | 8 Boxen, complete=true, bad=0 | 42DA58A2106225C1CA3DE4987FF4E5E65AE1441BBA88383B49DE70AA5F881FB9 |
| v22_hori_____zont_2134189044510937170.mp4 | MP4 | 1864076 | 25.26 s, 1280×720 | 52 Boxen, complete=true, bad=0 | 9E46DB0C19324153D3A3B7BE755B0DBDE7A231CEF8BD3731DEF31D1C84C26DA7 |
| v23_JamesOKeefeIII_2134188209160810682.mp4 | MP4 | 174911450 | 71.82 s, 3840×2160 | 160 Boxen, complete=true, bad=0 | CDD062F83B4C5F7590B386953EAC86B0D250F9952C194F6512FAE94566F91C88 |
| v24_Donuncutschweiz_2134185796018085960.mp4 | MP4 | 4596358 | 100.64 s, 406×720 | 218 Boxen, complete=true, bad=0 | 6977767E69FF19C6BF6A5A45E2DF887A048253C0A8CD246E8CC3CBB94F029BA9 |
| v25_HennaCloud_2134180648868843959.mp4 | MP4 | 1649415 | 15.47 s, 720×1280 | 36 Boxen, complete=true, bad=0 | B88CA25381FB5F47B9F6D23A22CC321B79A3B7C96434E2D661660E4525B00430 |
| v26_Shinsho_ni_2134185246602223858.mp4 | MP4 | 13460762 | 25.01 s, 1080×1080 | 52 Boxen, complete=true, bad=0 | AECDEFCF8AA39803176BDF7C2740F723C93917A29BC4F5D368869698E40D0A08 |
| v27_Donuncutschweiz_2134181975376195859.mp4 | MP4 | 5226290 | 53.52 s, 1280×720 | 122 Boxen, complete=true, bad=0 | 65FB0161F3242861E366D50653C4F2043E73F3963942CCB40A1D87EA50242F97 |
| v28_Donuncutschweiz_2134180998711591135.mp4 | MP4 | 1732295 | 41.32 s, 406×720 | 90 Boxen, complete=true, bad=0 | 923AA6329404FF2B32F84E1E3D3B3CFFE30195630835C188B4805F4AC8A6A343 |
| v29_MyLordBebo_2134193896406098371.mp4 | MP4 | 28936570 | 49.64 s, 1080×1920 | 110 Boxen, complete=true, bad=0 | 78DB79E7949CBE2DB94F3DE87FB0761F46E2C3BF95645BFD5306752B756B50AE |
| v30_Shinsho_ni_2134184238798823927.mp4 | MP4 | 19188542 | 55.4 s, 1920×1080 | 122 Boxen, complete=true, bad=0 | 95C0E3607627687B87199C0B390024726094D5C09227C39B5B7FA1424C9AA1D4 |
