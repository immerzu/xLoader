    // ============================ Download-Mechanismus ====================

    /**
     * Dateiauswahl vor dem Datentransfer. Der Picker muss
     * innerhalb der Benutzeraktivierung aufgerufen werden; deshalb vor dem
     * asynchronen DOM-/Video-Merge. Ohne API/Benutzeraktivierung bleibt der
     * bestehende GM_download-Pfad erhalten. Abbrechen startet keinen Download.
     */
    async function selectDownloadFile(filename) {
        if (typeof window.showSaveFilePicker !== 'function' ||
            (navigator.userActivation && !navigator.userActivation.isActive)) return null;
        try {
            // Tampermonkeys window ist ein Proxy. Der native Aufruf benötigt
            // als Receiver das echte Window aus dem DOM (sonst TypeError:
            // Illegal invocation). Kein zusätzlicher unsafeWindow-Grant nötig.
            return await window.showSaveFilePicker.call(document.defaultView, { suggestedName: filename });
        } catch (err) {
            if (err.name === 'AbortError') {
                // Abgefangene/blockierte Dateiauswahl ist kein Nutzerabbruch:
                // wie eine fehlende Auswahl behandeln, damit der Blob-Fallback
                // (GM_download/<a download>) greift.
                if (/intercept|abgefangen/i.test(String(err.message || ''))) {
                    log.warn('Dateiauswahl wurde von der Umgebung abgefangen; verwende Browser-Download.');
                    return null;
                }
                throw downloadAbortError();
            }
            if (err.name === 'SecurityError' || err.name === 'NotSupportedError' ||
                err.name === 'NotAllowedError' || err.name === 'TypeError') {
                log.warn('Direkte Dateiauswahl nicht verfügbar; verwende Browser-Download.');
                return null;
            }
            throw err;
        }
    }

    function mediaTotalFromHeaders(headers) {
        var contentRange = responseHeader(headers, 'content-range');
        var rangeMatch = contentRange.match(/\/(\d+)\s*$/);
        if (rangeMatch) return Number(rangeMatch[1]) || 0;
        var contentLength = Number(responseHeader(headers, 'content-length'));
        return isFinite(contentLength) && contentLength > 0 ? contentLength : 0;
    }

    /**
     * Tampermonkeys Fetch-Stream liefert beim onloadstart häufig Status 0 und
     * noch keine Header. Ein paralleler HEAD-Abruf ermittelt dann die Größe,
     * ohne Mediendaten vorab herunterzuladen. Fehler sind nicht fatal: Der
     * eigentliche Stream läuft mit neutraler Fortschrittsanzeige weiter.
     */
    function beginDirectMediaSizeProbe(url, signal, onSize) {
        if (typeof onSize !== 'function' || !isMediaUrl(url) || hlsUrl(url)) return function () {};
        var handle = null;
        var settled = false;
        var cleanupAbort = function () {};
        function finish(size) {
            if (settled) return;
            settled = true;
            cleanupAbort();
            if (size > 0) onSize(size);
        }
        function cancel() {
            if (settled) return;
            settled = true;
            cleanupAbort();
            try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (e) {}
        }
        cleanupAbort = onDownloadAbort(signal, cancel);
        if (signal && signal.aborted) { cancel(); return function () {}; }
        try {
            handle = GM_xmlhttpRequest({
                method: 'HEAD', url: url, timeout: Math.min(CONFIG.requestTimeoutMs, 15000),
                onload: function (res) {
                    if (res.status >= 200 && res.status < 400) finish(mediaTotalFromHeaders(res.responseHeaders));
                    else finish(0);
                },
                onerror: function () { finish(0); },
                ontimeout: function () { finish(0); },
                onabort: function () { finish(0); }
            });
        } catch (e) { finish(0); }
        return cancel;
    }

    /**
     * Erst nach der Dateiauswahl anfordern. GM-Streaming umgeht Seiten-CORS,
     * hält keine vollständige Mediendatei im RAM und erhält Fortschritt sowie
     * einen 5-min-Stillstands-Watchdog. createWritable/abort schützt vorhandene
     * Dateiinhalte bei Übertragungsfehlern; erst close übernimmt das Ergebnis.
     */
    async function downloadSelectedFile(url, file, onProgress, signal) {
        if (!isMediaUrl(url) || hlsUrl(url)) throw new Error('Download: unzulässige direkte Medienadresse');
        ensureNotCancelled(signal);
        var cleanupAbort = function () {};
        var request = null;
        var reader = null;
        var writable = null;
        var timer = null;
        var transferError = null;
        var rejectResponse = null;
        var rejectComplete = null;
        var latestResponse = null;
        var probedTotal = 0;
        var latestDone = 0;
        var stopSizeProbe = function () {};
        var resolveComplete;
        var rejectCancelled;
        var cancelled = new Promise(function (resolve, reject) { rejectCancelled = reject; });
        cancelled.catch(function () {});
        var complete = new Promise(function (resolve, reject) {
            resolveComplete = resolve;
            rejectComplete = reject;
        });
        // Fehler können vor dem ersten Stream-Chunk eintreffen.
        complete.catch(function () {});
        function fail(err) {
            if (transferError) return;
            transferError = err;
            rejectCancelled(err);
            if (rejectResponse) rejectResponse(err);
            if (rejectComplete) rejectComplete(err);
            try { if (request) request.abort(); } catch (e) {}
            if (reader) reader.cancel().catch(function () {});
        }
        function arm() {
            if (timer) clearTimeout(timer);
            timer = setTimeout(function () {
                fail(new Error('Download: keine Antwort/Fortschritt (Timeout)'));
            }, 5 * 60 * 1000);
        }
        try {
            cleanupAbort = onDownloadAbort(signal, function () { fail(downloadAbortError()); });
            ensureNotCancelled(signal);
            if (typeof onProgress === 'function') {
                stopSizeProbe = beginDirectMediaSizeProbe(url, signal, function (size) {
                    probedTotal = size;
                    if (latestDone > 0) onProgress({ done: latestDone, total: probedTotal });
                });
            }
            arm();
            var response = await new Promise(function (resolve, reject) {
                rejectResponse = reject;
                request = GM_xmlhttpRequest({
                    // Bei Tampermonkeys Fetch-Transport kann timeout: 0 sofort
                    // abbrechen. Ausschließlich der Fortschritts-Watchdog gilt.
                    method: 'GET', url: url, responseType: 'stream',
                    onloadstart: function (res) {
                        // Tampermonkey startet den Fetch-Stream mit Status 0,
                        // bevor HTTP-Status und Header verfügbar sind.
                        try {
                            if (res.status) assertFullHttpResponse(res.status, res.responseHeaders, 'Download');
                            if (res.status) assertMediaContentType(res.responseHeaders, url);
                        } catch (e) { fail(e); return; }
                        if (!res.response || typeof res.response.getReader !== 'function') {
                            fail(new Error('Tampermonkey liefert keinen Download-Stream'));
                        } else resolve(res);
                    },
                    onreadystatechange: function (res) {
                        if (res.readyState < 2) return;
                        latestResponse = res;
                        try {
                            if (res.status) assertFullHttpResponse(res.status, res.responseHeaders, 'Download');
                            if (res.status) assertMediaContentType(res.responseHeaders, url);
                        } catch (e) { fail(e); }
                    },
                    onload: function (res) {
                        latestResponse = res;
                        try {
                            assertFullHttpResponse(res.status, res.responseHeaders, 'Download');
                            assertMediaContentType(res.responseHeaders, url);
                            resolveComplete(res);
                        } catch (e) { fail(e); }
                    },
                    // Tampermonkey fordert damit auch das Stream-Endsignal an.
                    onloadend: function (res) {
                        try { assertFullHttpResponse(res.status, res.responseHeaders, 'Download'); }
                        catch (e) { fail(e); }
                    },
                    onerror: function () { fail(new Error('Download: Netzwerkfehler')); },
                    ontimeout: function () { fail(new Error('Download: Timeout')); },
                    onabort: function () { fail(new Error('Download abgebrochen')); }
                });
            });
            if (transferError) throw transferError;
            ensureNotCancelled(signal);
            reader = response.response.getReader();
            writable = await file.createWritable();
            ensureNotCancelled(signal);
            function contentLength(res) {
                return mediaTotalFromHeaders(res && res.responseHeaders) || probedTotal;
            }
            var total = contentLength(response);
            var done = 0;
            var prefixParts = [], prefixLength = 0;
            while (true) {
                var part = await Promise.race([reader.read(), cancelled]);
                if (transferError) throw transferError;
                ensureNotCancelled(signal);
                if (part.done) break;
                arm();
                await writable.write(part.value);
                ensureNotCancelled(signal);
                if (prefixLength < 64) {
                    var keep = part.value.subarray(0, Math.min(part.value.byteLength, 64 - prefixLength));
                    prefixParts.push(new Uint8Array(keep));
                    prefixLength += keep.byteLength;
                }
                done += part.value.byteLength;
                latestDone = done;
                total = contentLength(latestResponse || response);
                if (typeof onProgress === 'function') onProgress({ done: done, total: total });
            }
            // Stream-Ende allein beweist keinen erfolgreichen HTTP-Abschluss.
            var finalResponse = await complete;
            if (transferError) throw transferError;
            assertFullHttpResponse(finalResponse.status, finalResponse.responseHeaders, 'Download');
            total = contentLength(finalResponse);
            if (!done || (total && done !== total)) throw new Error('Download unvollständig');
            var prefix = new Uint8Array(prefixLength), prefixOffset = 0;
            prefixParts.forEach(function (part) { prefix.set(part, prefixOffset); prefixOffset += part.byteLength; });
            assertMediaPrefix(prefix, url);
            ensureNotCancelled(signal);
            await writable.close();
            writable = null;
        } catch (err) {
            fail(err);
            if (writable) { try { await writable.abort(); } catch (e) {} }
            throw err;
        } finally {
            cleanupAbort();
            stopSizeProbe();
            if (timer) clearTimeout(timer);
            if (reader) try { reader.releaseLock(); } catch (_) {}
        }
    }

    /**
     * Bestehender Browser-Download für weitere Medien und Browser ohne Picker.
     * saveAs fordert einen Dialog an; wann er sichtbar wird, bestimmt der
     * Browser/Downloadmodus (im Standardmodus ggf. erst nach dem Transfer).
     */
    function downloadUrl(url, filename, saveAs, onProgress, signal) {
        if (!isMediaUrl(url) || hlsUrl(url)) return Promise.reject(new Error('Download: unzulässige direkte Medienadresse'));
        ensureNotCancelled(signal);
        return new Promise(function (resolve, reject) {
            var settled = false;
            var handle = null;
            var cleanupAbort = function () {};
            var lastActivity = Date.now();
            // 5 Minuten Stillstand statt starrer 65 s: der native Modus liefert
            // keinen onprogress, ein laufender 5-MB-Download über 75 s darf
            // nicht abgebrochen werden. Mit onprogress wird der Timer bei
            // jedem Fortschritt zurückgesetzt.
            var watchdogMs = 5 * 60 * 1000;
            var timer = null;

            function fail(message) {
                if (settled) return;
                settled = true;
                if (timer) clearTimeout(timer);
                cleanupAbort();
                try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (e) {}
                reject(new Error(message));
            }

            // Watchdog nur bei fehlender Aktivität: Ein laufender Download, der
            // Fortschritt meldet, darf nicht an einer starren Gesamtgrenze
            // scheitern. Ohne Download-Berechtigung hängt GM_download dagegen
            // ohne Callback; dann greift der Timer nach watchdogMs.
            function arm() {
                if (timer) clearTimeout(timer);
                timer = setTimeout(function () {
                    if (settled) return;
                    if (Date.now() - lastActivity < watchdogMs) { arm(); return; }
                    fail('GM_download: keine Antwort/Fortschritt (Timeout)');
                }, watchdogMs);
            }
            arm();

            function settle(fn) {
                return function (arg) {
                    if (settled) return;
                    settled = true;
                    if (timer) clearTimeout(timer);
                    cleanupAbort();
                    fn(arg);
                };
            }

            var opts = {
                url: url,
                name: filename,
                saveAs: saveAs,
                // Kein starrer Gesamt-Timeout: der Fortschritts-Watchdog unten
                // übernimmt die Überwachung (große Videos können länger dauern).
                timeout: 0,
                onload: settle(function () {
                    resolve();
                }),
                onerror: settle(function (err) {
                    var reason = err && err.error ? err.error : 'unbekannter Fehler';
                    var hint = '';
                    if (reason === 'not_enabled') hint = ' – Tampermonkey-Download ist deaktiviert (Download-Modus auf Nativ stellen)';
                    else if (reason === 'not_permitted') hint = ' – keine Download-Berechtigung (Modus Nativ oder Berechtigung erteilen)';
                    else if (reason === 'not_whitelisted') hint = ' – Dateiendung ist in Tampermonkey nicht erlaubt';
                    else if (reason === 'not_succeeded') hint = ' – Download konnte nicht gestartet werden';
                    reject(new Error('GM_download: ' + reason + hint));
                }),
                ontimeout: settle(function () {
                    reject(new Error('GM_download: Timeout'));
                })
            };
            if (typeof onProgress === 'function') {
                opts.onprogress = function (progress) {
                    if (settled || (signal && signal.aborted)) return;
                    lastActivity = Date.now();
                    onProgress(progress);
                };
            }
            cleanupAbort = onDownloadAbort(signal, function () {
                if (settled) return;
                settled = true;
                if (timer) clearTimeout(timer);
                cleanupAbort();
                try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (_) {}
                reject(downloadAbortError());
            });
            if (signal && signal.aborted) {
                fail('Download abgebrochen');
                return;
            }
            try {
                handle = GM_download(opts);
                if (signal && signal.aborted) {
                    try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (_) {}
                }
            } catch (err) {
                fail('GM_download: ' + (err && err.message ? err.message : String(err)));
            }
        });
    }
