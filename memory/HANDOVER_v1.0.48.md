# HANDOVER v1.0.48 — HLS-Segmente mit mehreren moof/mdat-Paaren

Stand: 2026-12-19. **Lokale Testfassung, nicht veröffentlicht** (veröffentlicht ist v1.0.46).

## Fehlerbild

Nutzer mit v1.0.47: Video auf `maikpi70/status/2133781492044370192` lädt
weiterhin nicht. v1.0.47 löste zwar die Medienquelle auf (HLS-Master-Playlist)
und startete `downloadHlsFile`, brach aber nach wenigen Segmenten ab.

## Ursache (im echten Browser mit Debug-Hook nachgestellt)

- `downloadHlsFile` validiert jedes Segment mit `mp4ValidateFragment` und
  verlangte **genau ein** `moof`. X-Web packt bei Keyframe-Wechseln mehrere
  `moof`/`mdat`-Paare in ein Segment, z. B. Video-Segment t=9
  `PAs7nRHjIIfx6_ye.m4s` (565.007 Bytes): `styp` + `moof`(112) + `mdat`(23.614)
  + `moof`(1.176) + `mdat`(540.081).
- Ergebnis: `HLS: unvollständiges MP4-Medienfragment` nach 6 von 114
  Fragmenten (Progress 5 %). `mp4AudioFragment` iterierte schon über alle
  moofs, `mp4ValidateFragment` nicht.

## Änderungen in v1.0.48

- `mp4ValidateFragment`: akzeptiert mehrere moof/mdat-Paare (mindestens ein
  Paar, jedes moof braucht ein mdat); prüft alle trafs (tfhd/tfdt/trun,
  Track-IDs, Zeiten, Samples) und summiert die Samples gegen die Nutzdaten
  aller mdats; `decodeTime` = Minimum.
- Neuer Test `tests/hls-fragment.test.cjs` (5 Subtests: Einzelpaar, zwei
  Paare wie X-Web, fremde Track-ID, fehlendes mdat, zu viele Samples).

## Nachweise

- Datei `Ausgabe/xLoader-v1.0.48.user.js`, 190.312 Bytes, SHA-256
  `24B7EC36B0985B52A0F072B955AE172A6FD1CC77EB67B1EF22159950F3CDE10A`.
- `node --check` OK; 146 Subtests grün in 10 Dateien: action-bar 8, dom-media
  11, fixes 16, download-flow 41, hardening 23, progressive-media 18,
  watchdog 19, hls-sources 5, hls-fragment 5.
- End-to-End mit Original-Code im Browser (Debug-Kopie mit Hook, danach
  entfernt; finale 1.0.48 im Profil installiert):
  `mergeDomItems(article, [])` → Master-Playlist in 259 ms;
  `hlsResolve` → 57 Video- + 57 Audio-Segmente, Init-URLs, endlist;
  `downloadHlsFile(master, Mock-Writable, progress, 'mp4')` → **done, 115
  Writes (Init + 114 Fragmente), 22.356.150 Bytes, 100 %, 0 Fehler**.
- X-Seite mit v1.0.48: `xLoader v1.0.48 aktiv`, 8 Tweets, 2 Buttons, kein
  Debug-Hook.

## Offen

- Der native Speichern-Dialog ist im Playwright-Profil nicht bedienbar, daher
  lief der End-to-End-Test gegen einen Mock-Writable (echtes Netzwerk, echter
  Code). Nutzer muss in Yandex bestätigen.
- Veröffentlichung von v1.0.48 nur auf Auftrag.
