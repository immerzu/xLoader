    function hlsFetchBrowser(url, kind, signal) {
        var browserFetch = typeof fetch === 'function' ? fetch :
            (typeof window !== 'undefined' && typeof window.fetch === 'function' ? window.fetch.bind(window) : null);
        if (!browserFetch) return Promise.reject(new Error('Browser-Fetch nicht verfügbar'));
        ensureNotCancelled(signal);
        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, CONFIG.requestTimeoutMs) : null;
        var cleanupAbort = onDownloadAbort(signal, function () { if (controller) controller.abort(); });
        return Promise.resolve().then(function () {
            ensureNotCancelled(signal);
            return browserFetch(url, { method: 'GET', mode: 'cors', credentials: 'omit',
                signal: controller ? controller.signal : undefined });
        }).then(async function (response) {
            if (!response) throw new Error('Browser HTTP ?');
            assertFullHttpResponse(response.status, response.headers && response.headers.get ?
                Array.from(response.headers.entries()).map(function (v) { return v[0] + ': ' + v[1]; }).join('\n') : '', 'Browser');
            var limit = kind === 'text' ? CONFIG.maxHlsManifestBytes : CONFIG.maxHlsSegmentBytes;
            var declared = Number(response.headers && response.headers.get ? response.headers.get('content-length') : 0);
            if (isFinite(declared) && declared > limit) throw new Error('Browser-Fetch: Antwort zu groß');
            if (kind === 'text') {
                var value = await response.text();
                if (value.length > limit) throw new Error('Browser-Fetch: Antwort zu groß');
                return value;
            }
            var data = new Uint8Array(await response.arrayBuffer());
            assertResponseSize('content-length: ' + (declared || ''), data.length, limit, 'Browser-Fetch');
            if (!data.length) throw new Error('Browser-Fetch: leeres Segment');
            return data;
        }).finally(function () {
            if (timer) clearTimeout(timer);
            cleanupAbort();
        });
    }
    function hlsFetchGM(url, kind, signal) {
        ensureNotCancelled(signal);
        return new Promise(function (resolve, reject) {
            var handle = null, settled = false;
            var cleanupAbort = function () {};
            function settle(err, data) {
                if (settled) return;
                settled = true;
                cleanupAbort();
                if (err) reject(err); else resolve(data);
            }
            function abortRequest() {
                try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (_) {}
                settle(downloadAbortError());
            }
            cleanupAbort = onDownloadAbort(signal, abortRequest);
            if (signal && signal.aborted) { abortRequest(); return; }
            var opts = { method: 'GET', url: url, timeout: CONFIG.requestTimeoutMs,
                onload: function (r) {
                    if (signal && signal.aborted) { settle(downloadAbortError()); return; }
                    try {
                        assertFullHttpResponse(r.status, r.responseHeaders, 'GM');
                        var limit = kind === 'text' ? CONFIG.maxHlsManifestBytes : CONFIG.maxHlsSegmentBytes;
                        if (kind === 'text') {
                            var text = r.responseText || r.response;
                            if (typeof text !== 'string' || !text.length) throw new Error('GM: leere Playlist');
                            assertResponseSize(r.responseHeaders, text.length, limit, 'GM');
                            settle(null, text);
                        } else if (r.response && r.response.byteLength) {
                            var bytes = new Uint8Array(r.response);
                            assertResponseSize(r.responseHeaders, bytes.length, limit, 'GM');
                            settle(null, bytes);
                        } else throw new Error('GM: leeres Segment');
                    } catch (e) { settle(e); }
                },
                onerror: function (r) {
                    if (signal && signal.aborted) { settle(downloadAbortError()); return; }
                    var detail = String((r && (r.error || r.statusText)) || '');
                    var category = /not.permitted|not.whitelisted|refused to connect|@connect/i.test(detail) ? 'Zugriff nicht erlaubt' :
                        /blacklist/i.test(detail) ? 'Domain gesperrt' : 'Netzwerkfehler';
                    settle(new Error('GM: ' + category));
                },
                ontimeout: function () { settle(new Error('GM: Timeout')); },
                onabort: function () { settle(signal && signal.aborted ? downloadAbortError() : new Error('GM: abgebrochen')); }
            };
            if (kind !== 'text') opts.responseType = 'arraybuffer';
            try {
                handle = GM_xmlhttpRequest(opts);
                if (signal && signal.aborted) abortRequest();
            } catch (e) { settle(new Error('GM: Aufruf gescheitert')); }
        });
    }
    async function hlsFetchOnce(url, kind, signal) {
        ensureNotCancelled(signal);
        if (!hlsUrl(url) && !hlsMediaPartUrl(url)) throw new Error('HLS: unzulässige Medienadresse');
        var host = new URL(url).hostname;
        var first = hlsPreferBrowserFetch ? hlsFetchBrowser : hlsFetchGM;
        var second = hlsPreferBrowserFetch ? hlsFetchGM : hlsFetchBrowser;
        try { return await first(url, kind, signal); }
        catch (firstError) {
            if (isCancellation(firstError, signal)) throw downloadAbortError();
            try {
                var value = await second(url, kind, signal);
                ensureNotCancelled(signal);
                if (!hlsPreferBrowserFetch) hlsPreferBrowserFetch = true;
                return value;
            } catch (secondError) {
                if (isCancellation(secondError, signal)) throw downloadAbortError();
                throw new Error('HLS-Zugriff auf ' + host + ' fehlgeschlagen: ' +
                    firstError.message + '; zweiter Abruf: ' + secondError.message);
            }
        }
    }
    // Begrenzte Wiederholung bei voruebergehenden Netzwerk-/Serverfehlern.
    // HTTP 4xx (ausser 429) und Zugriffssperren werden nicht wiederholt.
    async function hlsFetch(url, kind, signal) {
        ensureNotCancelled(signal);
        var attempts = Math.max(1, (CONFIG.networkRetries || 0) + 1);
        var lastError = null;
        for (var attempt = 0; attempt < attempts; attempt++) {
            try {
                return await hlsFetchOnce(url, kind, signal);
            } catch (e) {
                if (isCancellation(e, signal)) throw downloadAbortError();
                lastError = e;
                var msg = String((e && e.message) || '');
                var transient = /Netzwerkfehler|Timeout|failed to fetch|network|HTTP 5\d\d|HTTP 429/i.test(msg);
                if (!transient || attempt >= attempts - 1) throw e;
                await abortableDelay(400 * (attempt + 1), signal);
            }
        }
        throw lastError || new Error('HLS: Abruf fehlgeschlagen');
    }
    function hlsMediaPartUrl(url) {
        try {
            var u = new URL(url);
            return u.protocol === 'https:' && allowedVideoHost(u.hostname) &&
                /\.(?:m4s|mp4|cmfv|cmfa|ts|m4a)$/i.test(u.pathname);
        } catch (e) { return false; }
    }
    async function hlsResolve(url, signal, audioUrlOverride) {
        var master = hlsPlaylist(await hlsFetch(url, 'text', signal), url);
        var selected = null, audioUrl = audioUrlOverride || null;
        if (master.variants.length) {
            var isAudioOnly = function (v) {
                return (/mp4a|aac/i.test(v.attr.CODECS || '') && !/avc1|hvc1|hev1/i.test(v.attr.CODECS || '')) ||
                    /\/pl\/mp4a\//.test(v.url);
            };
            var videoVariants = master.variants.filter(function (v) { return !isAudioOnly(v); });
            var audioVariants = master.variants.filter(isAudioOnly);
            videoVariants.sort(function (a, b) {
                return Number(b.attr['AVERAGE-BANDWIDTH'] || b.attr.BANDWIDTH || 0) -
                    Number(a.attr['AVERAGE-BANDWIDTH'] || a.attr.BANDWIDTH || 0);
            });
            audioVariants.sort(function (a, b) { return Number(b.attr.BANDWIDTH || 0) - Number(a.attr.BANDWIDTH || 0); });
            selected = videoVariants[0];
            if (!selected) throw new Error('HLS: keine Video-Variante');
            var group = selected.attr.AUDIO;
            var candidateAudio = master.audio.filter(function (v) { return !group || v.attr['GROUP-ID'] === group; });
            candidateAudio.sort(function (a, b) { return Number(b.attr.DEFAULT === 'YES') - Number(a.attr.DEFAULT === 'YES'); });
            audioUrl = candidateAudio.length ? candidateAudio[0].url :
                (audioVariants.length ? audioVariants[0].url : (audioUrlOverride || null));
        }
        var videoUrl = selected ? selected.url : url;
        var video = selected ? hlsPlaylist(await hlsFetch(videoUrl, 'text', signal), videoUrl) : master;
        // Broadcast-Replays werden haeufig als MPEG-TS statt fMP4 ausgeliefert.
        var transportStream = !video.initUrl && video.segments.length && video.segments.every(function (seg) {
            return /\.ts$/i.test(new URL(seg.url).pathname);
        });
        if ((!video.initUrl && !transportStream) || !video.segments.length)
            throw new Error('HLS: weder fMP4- noch TS-Videosegmente');
        if (video.discontinuities)
            throw new Error('HLS: Zeitachsenwechsel nicht unterstützt');
        if (!video.endlist) throw new Error('HLS: laufender Stream ohne vollständiges Aufnahmeende');
        if (video.segments.length > CONFIG.maxHlsSegments) throw new Error('HLS: Segmentzahl zu groß');
        var audio = null;
        if (audioUrl) {
            audio = hlsPlaylist(await hlsFetch(audioUrl, 'text', signal), audioUrl);
            if (!audio.initUrl || !audio.endlist || !audio.segments.length) throw new Error('HLS: Audio-Aufnahme nicht vollständig');
            if (audio.discontinuities) throw new Error('HLS: Audio-Zeitachsenwechsel nicht unterstützt');
            if (audio.segments.length > CONFIG.maxHlsSegments) throw new Error('HLS: Audio-Segmentzahl zu groß');
        }
        if (transportStream && audio) throw new Error('HLS: TS-Aufnahme mit separater Tonspur nicht unterstuetzt');
        ensureNotCancelled(signal);
        return { video: video, audio: audio, transportStream: transportStream };
    }
    /**
     * Speichert einen aus HLS-/Broadcast-Segmenten zusammengesetzten Blob,
     * wenn kein FileSystemFileHandle verfuegbar ist. Bevorzugt GM_download
     * (liefert onload/onerror); scheitert es (z. B. blob: nicht erlaubt),
     * uebernimmt ein <a download>-Klick. Die Blob-URL wird erst nach dem
     * Speichern freigegeben.
     */
