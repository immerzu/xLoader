// ==UserScript==
// @name         xLoader
// @namespace    https://github.com/immerzu/xLoader
// @version      1.0.68
// @description  Lädt Bilder, Videos, GIFs und unterstützte HLS-Aufzeichnungen von X.com/Twitter herunter. Schnelle Dateiauswahl vor dem Streaming, zuverlässige Medienauflösung in Timeline und Einzelansicht, Fortschritt, Abbruchbestätigung, GM_download-Fallback und Dateinamenoptionen.
// @description:en Downloads images, videos, GIFs and supported HLS recordings from X.com/Twitter. Fast file selection before streaming, reliable media resolution in timelines and individual posts, progress, cancel confirmation, GM_download fallback and filename options.
// @description:ru Загружает изображения, видео, GIF и поддерживаемые записи HLS с X.com/Twitter. Быстрый выбор файла до потоковой передачи, надёжное определение медиа в ленте и отдельном посте, прогресс, подтверждение отмены, резервный GM_download и настройка имён файлов.
// @author       xLoader
// @license      MIT
// @homepageURL  https://github.com/immerzu/xLoader
// @supportURL   https://github.com/immerzu/xLoader/issues
// @updateURL    https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js
// @downloadURL  https://raw.githubusercontent.com/immerzu/xLoader/main/xLoader.user.js
// @match        https://x.com/*
// @match        https://twitter.com/*
// @grant        GM_download
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @connect      x.com
// @connect      twitter.com
// @connect      pbs.twimg.com
// @connect      video.twimg.com
// @connect      abs.twimg.com
// @connect      pscp.tv
// @connect      cdn.syndication.twimg.com
// @noframes
// @run-at       document-end
// ==/UserScript==

/*
 * xLoader v1.0.68 — robuste Beitragserkennung, Medienquellen und Diagnose
 *  - Aktionsleiste: Gruppen eingebetteter Artikel, aria-hidden-/Video-/Press-
 *    Gruppen werden ausgeschlossen; Engagement-Marker unter zusaetzlichem
 *    Wrapper (max. 4 Ebenen, Stopp am Tweet) werden erkannt.
 *  - Identitaet: nur numerisch validierte Status-/Relay-IDs; ohne belastbares
 *    Signal weder Button noch Prefetch und beim Klick sichtbarer Abbruch
 *    (Beitrags-ID nicht erkennbar) statt erfundener Datei/ID.
 *  - Medien: video[poster] als DOM-Quelle (GIF-Poster -> MP4); API-Quellen
 *    unabhaengig sammeln/deduplizieren, mediaDetails/media_details und
 *    video_info/Feld-Aliase tolerant; ungueltige/fremde URLs bleiben abgelehnt.
 *  - Diagnose: Live-Token-Fehler ohne Script-URL/Signatur; 243/243 Tests in
 *    15 Dateien (225 Bestand, 16 Kompatibilitaetskorpus, 2 Diagnose).
 *    Build aus src/ (16 Module) via build.mjs.
 */
