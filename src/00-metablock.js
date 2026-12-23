// ==UserScript==
// @name         xLoader
// @namespace    https://github.com/immerzu/xLoader
// @version      1.0.69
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
 * xLoader v1.0.69 — Reviewbefunde R-A1 bis R-A4 behoben
 *  - API-Medien: gleiche logische Media-ID (Video/Foto) wird ueber Quellen
 *    hinweg einmal gewaehlt (progressiv vor HLS, hoehere Bitrate/Aufloesung).
 *  - Identitaet: widerspruechliche Relay-ID/Permalink-Href/__id/direkte IDs
 *    werden verworfen statt geraten; konsistente Signale bleiben gueltig.
 *  - DOM-Merge: direkte MP4-/HLS-Quelle plus Poster bzw. doppelte Poster
 *    derselben Media-ID erzeugen nur ein Medium; echte Mehrfachmedien bleiben.
 *  - Beitragscontainer: article, [role="article"], [data-testid="tweet"];
 *    Identitaets-/Medienpruefungen bleiben vorgeschaltet.
 *    Build aus src/ (16 Module) via build.mjs.
 */
