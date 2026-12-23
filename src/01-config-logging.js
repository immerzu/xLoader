(function () {
    'use strict';

    // ============================ Konfiguration ============================

    const CONFIG = {
        // Neues X-Web-Frontend (Dez 2026) rendert Tweets als nacktes <article>
        // (teils in div[role="article"][data-href]); das alte data-testid ist
        // dort vollstaendig entfernt. Beide Formen liegen als <article> vor.
        tweetSelector: 'article, [role="article"], [data-testid="tweet"]',
        actionBarSelector: 'div[role="group"]',
        // Kandidaten für Medien-URLs im DOM (Fallback für Bilder)
        mediaSelectors: ['img', 'video', 'source'],
        containerSelector: [
            '[data-testid="videoPlayer"]',
            '[data-testid="videoComponent"]',
            '[data-testid="tweetPhoto"]',
            '[data-testid="tweetVideo"]'
        ].join(','),
        dataUrlAttrs: ['data-src', 'data-url', 'data-image-url', 'data-video-url', 'data-media-url'],
        requestTimeoutMs: 60000,
        recheckDelayMs: 2000,
        errorFlashMs: 2500,
        // Fortschritts-Badge nur bei größeren Videodateien (bei Bildern/
        // kurzen Videos ist die Anzeige sinnlos)
        progressBadgeMinBytes: 5 * 1024 * 1024,
        logPrefix: '[xLoader]',
        btnAttribute: 'data-xloader',
        // Speichern-Dialog-Modus (persistiert): 'first' (nur erstes Medium) | 'all'
        saveAsModeKey: 'xloader-saveas-mode',
        // Dateinamen-Muster (persistiert), Platzhalter:
        // {handle} {id} {index} {ext} {date} {time} {type}
        filenameTemplateKey: 'xloader-filename-template',
        defaultFilenameTemplate: '@{handle}_{id}_{index}.{ext}',
        // Prefetch-Cache
        cacheTtlMs: 5 * 60 * 1000,        // X.com-Medien-URLs sind temporär
        maxParallelPrefetch: 3,           // Rate-Limiting vermeiden
        maxPrefetchQueue: 30,             // Schutz bei schnellem Scrollen
        maxCacheEntries: 200,
        maxPrefetchSeenEntries: 500,
        maxHlsManifestBytes: 2 * 1024 * 1024,
        maxHlsSegmentBytes: 256 * 1024 * 1024,
        maxHlsSegments: 12000,
        performanceEntryMaxAgeMs: 30000,
        // Video-/HLS-Aufloesung: wiederholbar, abbrechbar, mit Gesamtbudget.
        videoResolveDeadlineMs: 15000,
        videoResolvePollMs: 250,
        videoResolveAttempts: 3,
        videoResolveRetryClickMs: 3500,
        networkRetries: 2,
        // X-API (bewährte Strategie aus funktionierendem Referenz-Skript)
        api: {
            endpoint: function (statusId) {
                return location.origin + '/i/api/2/timeline/conversation/' + statusId +
                    '.json?tweet_mode=extended&include_entities=true&include_user_entities=false';
            },
            // Öffentlicher Guest-Bearer-Token (aus der x.com main.js)
            guestBearer: 'AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
            liveTokenRe: /["'](A{20,}[a-zA-Z0-9%_\-]{40,})["']/,
            liveTokenTtlMs: 3600000,
            localStorageKey: 'xloader-live-token'
        }
    };

    const CSS = [
        // Layout kommt vom geklonten X.com-Button; hier nur Zähler ausblenden,
        // Hover-/Fehlerfarben und Icon-Stil.
        '.xloader-wrap > button > div > div:nth-child(2) { display: none; }',
        '.xloader-wrap:hover > button > div,',
        '.xloader-btn:hover > div { color: rgb(29, 155, 240); }',
        '.xloader-wrap:hover > button > div > div > div,',
        '.xloader-btn:hover > div > div > div { background-color: rgba(29, 155, 240, 0.1); }',
        '.xloader-wrap:active > button > div > div > div,',
        '.xloader-btn:active > div > div > div { background-color: rgba(29, 155, 240, 0.2); }',
        '.xloader-btn:disabled { opacity: 0.5; cursor: default; }',
        '.xloader-wrap.is-error > button > div,',
        '.xloader-btn.is-error > div { color: rgb(244, 33, 46); }',
        '.xloader-wrap.is-error > button > div > div > div,',
        '.xloader-btn.is-error > div > div > div { background-color: rgba(244, 33, 46, 0.1); }',
        '.xloader-btn svg path {',
        '  fill: none;',
        '  stroke: currentColor;',
        '  stroke-width: 2;',
        '  stroke-linecap: round;',
        '  stroke-linejoin: round;',
        '}',
        // Fortschritts-Badge: sichtbare Prozent-Anzeige während des Downloads
        '.xloader-progress {',
        '  position: absolute;',
        '  top: -8px;',
        '  right: -8px;',
        '  min-width: 22px;',
        '  height: 18px;',
        '  padding: 0 5px;',
        '  border-radius: 9999px;',
        '  background: rgb(29, 155, 240);',
        '  color: #fff;',
        '  font-size: 11px;',
        '  font-weight: 700;',
        '  line-height: 18px;',
        '  text-align: center;',
        '  z-index: 5;',
        '  pointer-events: auto;',
        '  cursor: pointer;',
        '  box-sizing: border-box;',
        '}'
    ].join('\n');

    // Download-Symbol: Pfeil nach unten mit Basislinie (X-Design angelehnt).
    // Wird in das geklonte X.com-SVG eingesetzt (dessen Größenklassen bleiben).
    const SVG_ICON_INNER =
        '<path d="M12 3.5v10.5"/><path d="M6.5 9.5 12 15l5.5-5.5"/><path d="M4.5 19.5h15"/>';

    // ================================ Logging ==============================

    const log = {
        info: function () {
            console.log.apply(console, [CONFIG.logPrefix].concat(Array.prototype.slice.call(arguments)));
        },
        warn: function () {
            console.warn.apply(console, [CONFIG.logPrefix].concat(Array.prototype.slice.call(arguments)));
        },
        error: function () {
            console.error.apply(console, [CONFIG.logPrefix].concat(Array.prototype.slice.call(arguments)));
        }
    };

    function downloadAbortError() {
        var e = new Error('Download vom Benutzer abgebrochen');
        e.name = 'AbortError';
        // Kennzeichnet ausschliesslich Nutzerabbrueche dieser Erweiterung.
        // Fremde AbortErrors (z. B. Browser-Fetch-Timeout, Dateisystemfehler)
        // sind Fehler und duerfen nicht still als Abbruch gelten.
        e.xloaderCancelled = true;
        return e;
    }
    function ensureNotCancelled(signal) {
        if (signal && signal.aborted) throw downloadAbortError();
    }
    function isCancellation(e, signal) {
        return !!(signal && signal.aborted) ||
            !!(e && e.name === 'AbortError' && e.xloaderCancelled === true);
    }
    function onDownloadAbort(signal, fn) {
        if (!signal) return function () {};
        if (signal.aborted) { fn(); return function () {}; }
        signal.addEventListener('abort', fn, { once: true });
        return function () { signal.removeEventListener('abort', fn); };
    }
    function abortableDelay(ms, signal) {
        ensureNotCancelled(signal);
        return new Promise(function (resolve, reject) {
            var timer = setTimeout(function () { cleanup(); resolve(); }, ms);
            var cleanup = onDownloadAbort(signal, function () {
                clearTimeout(timer);
                cleanup();
                reject(downloadAbortError());
            });
        });
    }
