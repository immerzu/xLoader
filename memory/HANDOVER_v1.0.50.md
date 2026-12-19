# HANDOVER v1.0.50 — Fortschritts-Badge: Klick öffnet die Abbruch-Abfrage wieder

Stand: 2026-12-19. **Lokaler Stand, nicht veröffentlicht** (veröffentlicht ist v1.0.49).

## Fehlerbild

Während eines Video-Downloads zeigte der Button ein Prozent-Badge; ein Klick
auf die Prozentanzeige öffnete die Download-Abbruch-Abfrage („Download
abbrechen? Ja/Nein“) nicht mehr. Getestet auf
`https://x.com/tomregenauer/status/2134178202213867561?s=20`.

## Ursache (im Browser belegt)

- `.xloader-progress` hing als Kind des Wrappers `.xloader-wrap` mit
  `right:-8px; top:-8px; pointer-events:none`.
- Im neuen X-DOM ist der Wrapper `min-w-0 flex-1` **122 px** breit, der Button
  darin nur **44 px** (x=807..851). Das Badge saß am rechten Wrapperrand
  (x=903..937) über leerer Fläche.
- `document.elementFromPoint(920, 695)` (Badge-Mitte) lieferte den Wrapper,
  nicht den Button (`isBtnOrChild: false`) → kein Klick auf den Button → keine
  Abbruch-Abfrage.

## Änderung in v1.0.50

- `showProgress`: Badge ist jetzt ein `<span>` **im Button**
  (`btn.style.position='relative'`), Klick-Listener leitet per `btn.click()`
  weiter; alte Badges direkt im Wrapper werden in den Button verschoben.
- CSS `.xloader-progress`: `pointer-events: auto; cursor: pointer`.
- Neuer Test `tests/progress-badge.test.cjs` (4 Subtests: Badge im Button,
  Klick-Weiterleitung, hideProgress, Verschieben alter Badges).

## Nachweise (Playwright-Profil, Debug-Kopie mit OPFS-Picker statt nativem Dialog)

- `node --check` OK; 151 Subtests grün in 10 Dateien (action-bar 8, dom-media 12,
  fixes 16, download-flow 41, hardening 23, progress-badge 4,
  progressive-media 18, hls-sources 5, hls-fragment 5, watchdog 19).
- Datei `Ausgabe/xLoader-v1.0.50.user.js`, 193.563 Bytes, SHA-256
  `A6040CBD9CD70C67C88E26F796CECC9EB3CC252E380746349A82594E23CA16F8`.
- Badge am Button (inBtn true, Text „1%“), **echter Mausklick** auf die
  Badge-Mitte → Popup „Download abbrechen?“ (role=dialog, Buttons Nein/Ja)
  erschien; „Nein“ → Popup zu, Download lief weiter (17 % → 100 %, Datei
  68.916.883 Bytes, „Gespeichert“).

## Grenze der Umgebung

Der native „Speichern unter“-Dateidialog von `showSaveFilePicker` ist im
Playwright-Profil nicht bedienbar (kein Dialogfenster in `list_windows`,
Promise bleibt offen). Für reale Downloads wurde in einer Debug-Kopie
ausschließlich `selectDownloadFile` durch einen OPFS-Picker ersetzt
(`navigator.storage.getDirectory()` → echtes `FileSystemFileHandle` mit echtem
`createWritable`/`write`/`close`); der restliche Ablauf (Button → onDownloadClick
→ Medienauflösung → Transfer → Speicherung) war der Original-Code.
