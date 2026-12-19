# HANDOVER v1.0.52 — toter Klon-Button behoben; 23-Medien-Korrektur; Dialoggrenze

Stand: 2026-12-19. **Lokaler Stand, nicht veröffentlicht, nicht gepusht.**
Veröffentlicht ist v1.0.49 (`848bf65`). Vorherige lokale Commits: `768b032`
(v1.0.50), `ac8db01` (v1.0.51).

## 1. Widerspruch 22 vs. 23 Medien (Prüfbericht v1.0.51)

Die Tabelle in `HANDOVER_v1.0.51.md` listet 20 Beiträge mit **23** Medien:
18 Beiträge mit je 1 Medium = 18; `hota_pachi/…2134185338868527233` mit 3
Bildern = 3; `yeodangjeodang/…2134184767528518070` mit 2 GIFs = 2 → 18 + 3 + 2
= 23. Geladen/validiert wurden ebenfalls 23 (17 OPFS-Dateien + 3 GM-Artefakte
bei hota_pachi + 1 OPFS-GIF + 1 OPFS-GIF + 1 GM-GIF = 23). Die Summenzeile
„22/22 erwartete Medien“ war ein Rechenfehler, kein fehlender Download.
Korrigiert: **20/20 Beiträge, 23/23 Medien**.

## 2. WebP-Bild mit 940 Bytes (`Sharkgta777D2nd/…2134185340076486985`)

Das 940-Byte-WebP ist das vollständige Medium, kein Vorschaubild:

- Header `52 49 46 46 a4 03 00 00 57 45 42 50` (RIFF/WebP): RIFF-Größe
  0x3A4 = 932; 8 + 932 = 940 = exakte Dateigröße, kein abgeschnittenes Ende.
- `createImageBitmap`: 200×200; VP8-Bitstream 200×200 (Seitenverhältnis 1:1).
- Varianten derselben Medien-ID `GxJIrSUagAAK-ZP`: `?format=webp&name=240x240`
  940 B, `?format=webp&name=large` 940 B, `?format=jpg&name=orig` 3.012 B
  (JPEG 200×200), `?format=jpg&name=large` 3.012 B. Eine höhere Auflösung
  bietet X für dieses Bild nicht an; das Original ist ein unscharfes
  200×200-Bild. `?name=orig` ohne `format` → 404.

## 3. Neu belegter Programmfehler: toter Klon-Button nach X-Re-Render

Reproduziert im Playwright-Profil mit der unveränderten v1.0.51:

- `SHomburg/status/2134177829084356950` (Video) und
  `fz_yuiwazurai/status/2134193627106783422` (3 Videos + 9 Bilder im DOM):
  Button `button[data-xloader]` vorhanden, Tooltip „Medien herunterladen“,
  `document.elementsFromPoint` trifft `<path>` im Button, Maus-Klick ist
  `trusted` mit aktiver User Activation, Capture- und Bubble-Listener am
  Button sehen den Klick – **`btn.click()` und Mausklick setzen weder
  `aria-busy` noch erscheint ein Log oder Dialog.**
- DOM-Trace (MutationObserver, reine Beobachtung) auf SHomburg: Buttons
  id 1–3 um 843 ms eingefügt, um 860 ms entfernt; id 4–5 um 1356 ms; id 6 um
  1985 ms; id 7 um 2670 ms; **id 8 um 107927 ms erneut eingefügt, ohne
  xLoader-Log „Download-Button eingefügt“.** id 7 reagierte noch auf
  `btn.click()` (`aria-busy=true`, Titel „Download läuft…“), id 8 nicht mehr.
- Ursache: X ersetzt die Aktionsleiste beim Re-Rendern (Medien/Scrollen) durch
  eine Kopie des xLoader-Buttons. Die Kopie trägt `data-xloader`, aber keinen
  Event-Listener mehr. `processTweet` sah sie als `existingButton` und band
  keinen neuen Klick-Handler; `createButton` fügte nur bei fehlendem Button
  einen neuen ein. Damit blieb der sichtbare Button dauerhaft tot.
- Gleiches Muster beim gemischten Beitrag `fz_yuiwazurai/…2134193627106783422`.

### Fix in v1.0.52

- `handleXLoaderClickCapture(ev)` (vor `createButton`): Ein einmaliger
  **Capture-Listener auf `document`** (`init`: `document.addEventListener('click',
  handleXLoaderClickCapture, true)`) fängt jeden Klick auf
  `button[data-xloader]` ab, findet den umgebenden Tweet über
  `btn.closest(CONFIG.tweetSelector)`, prüft, dass der Button nicht in einem
  eingebetteten Zitat (`[data-slot="embedded-tweet-frame"]`) liegt, und ruft
  `onDownloadClick(tweet, btn)`. Damit ist der Listener unabhängig von
  geklonten Buttons; er läuft in der Capture-Phase vor X-Listenern.
- Der direkte `btn.addEventListener('click', …)` in `createButton` entfällt
  (keine Doppelauslösung). Badge-Klicks werden über `closest` dem Button
  zugeordnet.
- 7 neue Tests `tests/button-click.test.cjs` (Pfad/Badge/Textknoten im Button,
  Klick außerhalb, eingebettetes Zitat, Button ohne Tweet, statischer Check
  auf Capture-Registrierung ohne direkten Listener). Gesamt **161 Subtests in
  11 Dateien, 0 Fehler**; `node --check` OK.

## 4. Prüfung der finalen Originalfassung v1.0.52 (ohne Hook)

- `xLoader.user.js` v1.0.52, **197.064 Bytes**, SHA-256
  `BDF6FB3352E96CA261193244456812B3C5A54A3996876616E76703CF7490CB72`.
  Archiv `Ausgabe/xLoader-v1.0.52.user.js` (identisch). Im Playwright-Profil
  installiert (Tampermonkey „Update“ von 1.0.51 → 1.0.52); Debug-Kopie
  gelöscht; `document.documentElement.__xlTest` nicht vorhanden; Konsole
  „xLoader v1.0.52 aktiv — überwache article …“.
- **Gemeldeter Fall / Video:** Auf `SHomburg/status/2134177829084356950` und
  `fz_yuiwazurai/status/2134193627106783422` wurde der Klick auf den
  (geklonten) Button mit der finalen v1.0.52 angenommen. Mit der
  Debug-Kopie 1.0.52.2/1.0.52.3/1.0.52.4 (nur zusätzliche Logzeilen, gleicher
  Code) belegt: `capture click path` → `button+tweet Medien herunterladen
  ARTICLE` → `onDownloadClick` → `entry tweetId=… active=false` → `nach bind
  busy=true` → **`picker start @SHomburg_2134177829084356950_1.mp4
  active=true`** bzw. **`picker start @fz_yuiwazurai_2134193627106783422_1.mp4
  active=true`** → `picker err AbortError Failed to execute
  'showSaveFilePicker' on 'Window': Intercepted by
  Page.setInterceptFileChooserDialog().`
- **Bild:** `oida_grantler/status/2133989824885661799` mit finaler v1.0.52:
  Maus-Klick → Log „Lade Medien 1/1 → @oida_grantler_2133989824885661799_1.jpg“.
  Danach greift derselbe Picker-Aufruf; Playwright bricht ab (kein
  „Gespeichert“, keine Datei). Der GM_download-Fallback wurde in dieser
  Runde nicht erneut zum Abschluss gebracht, weil `navigator.userActivation`
  in der Playwright-Seite aktiv blieb und der reguläre Picker-Pfad gewählt
  wurde.

### Warum der reguläre Speicherdialog hier nicht prüfbar ist

Der native Dialog wird nicht von xLoader, sondern von Chromium geöffnet.
Playwright setzt in jeder gesteuerten Page `Page.setInterceptFileChooserDialog`
und beantwortet `showSaveFilePicker` mit `AbortError` („Intercepted by
Page.setInterceptFileChooserDialog()“). Versuche, das in der laufenden
Playwright-Page abzuschalten (`page.removeAllListeners('filechooser')` auf
allen Pages, `cdp.send('Page.setInterceptFileChooserDialog', {enabled:false})`,
Klick per rohem CDP `Input.dispatchMouseEvent` ohne zwischenzeitliche
Playwright-Aktion) änderten nichts: Der Picker brach weiter mit derselben
Meldung ab; kein Dialogfenster in `list_windows`, kein Desktop-Dialog,
keine Datei. `AbortError` wird von xLoader als Nutzerabbruch behandelt
(`isCancellation`), daher bleibt der Klick ohne Toast/Datei.

**Ergebnis: Der reguläre Weg ist bis zum Aufruf von `showSaveFilePicker`
mit korrektem Dateinamen und aktiver User Activation belegt; der native
Dialog selbst und damit ein Download über den Dialog sind in der
Playwright-Umgebung nicht bestätigt.** Kein vollständiger Erfolgsnachweis
für den Dialogweg.

## 5. Kurze manuelle Prüfung für den Nutzer (normaler Chrome, nicht Playwright)

1. `https://x.com/SHomburg/status/2134177829084356950` öffnen, Download-Button
   unten in der Aktionsleiste klicken. Erwartung: nativer „Speichern unter“-
   Dialog mit `@SHomburg_2134177829084356950_1.mp4`. Speichern; Datei prüfen:
   4.651.994 Bytes, MP4, 1920×1080, 18,49 s, SHA-256 beginnt mit
   `750a3629114b917c` (vollständiger Wert nicht notiert).
2. `https://x.com/fz_yuiwazurai/status/2134193627106783422` (Bilder + Videos
   im selben Beitrag) öffnen, Download-Button klicken. Erwartung: Dialog für
   `@fz_yuiwazurai_2134193627106783422_1.mp4`; nach dem Speichern sollten
   weitere Dialoge für die übrigen Medien folgen (DOM-Analyse: 3 Video-
   Thumbnails + 9 Bilder = 12 unterschiedliche Medien-IDs; wie viele xLoader
   nach `mergeDomItems` tatsächlich lädt, konnte ohne funktionierenden
   Picker nicht ermittelt werden – offen).
3. Während eines großen Videos auf das Prozent-Badge klicken: „Download
   abbrechen?“ muss erscheinen; „Nein“ setzt fort.
4. Rückmeldung mit Dateigröße/Abspielbarkeit, damit der Dialogweg als
   bestätigt gilt.

## 6. Offene Punkte

- Regulärer Dialog-Download (siehe 5) praktisch unbestätigt; Playwright-
  Interception blockiert ihn.
- Gemischter Beitrag `fz_yuiwazurai`: Picker-Aufruf für Medium 1 belegt;
  vollständige Medienanzahl/Dateien ohne Dialog nicht geprüft.
- v1.0.52 ist lokaler Stand (kein Push, Tag, Release, keine Veröffentlichung).
