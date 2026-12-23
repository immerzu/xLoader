    function saveBlobDownload(parts, filename, saveAs, mime) {
        return new Promise(function (resolve, reject) {
            var blob;
            try { blob = new Blob(parts, { type: mime || 'video/mp4' }); }
            catch (e) { reject(e); return; }
            if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
                reject(new Error('Browser-Download: Blob-URL nicht verfügbar'));
                return;
            }
            var url = URL.createObjectURL(blob);
            var revoked = false;
            function revoke() {
                if (revoked) return;
                revoked = true;
                try {
                    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
                } catch (e) {}
            }
            function anchorFallback() {
                try {
                    var a = document.createElement('a');
                    a.href = url;
                    a.download = filename;
                    a.style.display = 'none';
                    var host = document.body || document.documentElement;
                    host.appendChild(a);
                    a.click();
                    setTimeout(function () {
                        if (a.parentNode) a.parentNode.removeChild(a);
                        revoke();
                    }, 1000);
                    resolve();
                } catch (e2) { revoke(); reject(e2); }
            }
            if (typeof GM_download === 'function') {
                var done = false;
                try {
                    GM_download({
                        url: url, name: filename, saveAs: saveAs === true,
                        onload: function () { if (done) return; done = true; revoke(); resolve(); },
                        onerror: function () { if (done) return; done = true; anchorFallback(); },
                        ontimeout: function () { if (done) return; done = true; anchorFallback(); }
                    });
                    return;
                } catch (e) { /* weiter mit <a download> */ }
            }
            anchorFallback();
        });
    }

    /**
     * Temporaere OPFS-Datei fuer einen HLS-/Broadcast-Download ohne
     * Datei-Handle. Liefert {root, name, handle} oder null, wenn OPFS im
     * Browser nicht verfuegbar ist.
     */
    async function createTempOpfsTarget(filename) {
        try {
            if (typeof navigator === 'undefined' || !navigator.storage ||
                typeof navigator.storage.getDirectory !== 'function') return null;
            var root = await navigator.storage.getDirectory();
            var safe = String(filename || 'medium').replace(/[^A-Za-z0-9_.@-]/g, '_').slice(0, 90);
            var name = 'xl-tmp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '-' + safe;
            var handle = await root.getFileHandle(name, { create: true });
            return { root: root, name: name, handle: handle };
        } catch (e) { return null; }
    }

    /**
     * HLS/Broadcast ohne Datei-Handle. Bevorzugt eine temporaere OPFS-Datei:
     * die Segmente werden auf Disk geschrieben (kein RAM-Puffer), danach als
     * File gelesen und per GM_download(blob:)/<a download> gespeichert. Die
     * Temp-Datei bleibt bis 60 s nach dem Download liegen (Anchor-Downloads
     * lesen sie noch) und wird dann entfernt. Ohne OPFS: Blob-Puffer.
     */
    async function downloadHlsFallback(url, filename, saveAs, onProgress, signal, expectedExt, audioUrl) {
        var tmp = await createTempOpfsTarget(filename);
        if (tmp) {
            try {
                await downloadHlsFile(url, tmp.handle, onProgress, signal, expectedExt, null, audioUrl);
                var stored = await tmp.handle.getFile();
                await saveBlobDownload([stored], filename, saveAs,
                    expectedExt === 'ts' ? 'video/mp2t' : 'video/mp4');
            } finally {
                var cleanupRoot = tmp.root;
                var cleanupName = tmp.name;
                try {
                    setTimeout(function () {
                        try { cleanupRoot.removeEntry(cleanupName).catch(function () {}); } catch (e) {}
                    }, 60000);
                } catch (e) {}
            }
            return;
        }
        await downloadHlsFile(url, null, onProgress, signal, expectedExt, { filename: filename, saveAs: saveAs }, audioUrl);
    }

    async function downloadHlsFile(url, file, onProgress, signal, expectedExt, memoryTarget, audioUrl) {
        // Ohne Datei-Handle (keine Dateiauswahl-API, abgelaufene Aktivierung,
        // weitere Medien) werden die Segmente gepuffert und als Blob gespeichert.
        var memory = !file;
        var memoryParts = memory ? [] : null;
        var writable = null;
        if (memory && (!memoryTarget || !memoryTarget.filename)) throw new Error('HLS: keine Zieldatei für den Browser-Download');
        async function writeOut(bytes) {
            // Als einzelne Blobs puffern: die Bytes liegen im Blob-Speicher
            // (von Chrome ggf. ausgelagert) und nicht als Uint8Array im JS-Heap;
            // der Gesamtblob setzt sich am Ende aus diesen Teilen zusammen.
            if (memory) { memoryParts.push(new Blob([bytes])); return; }
            await writable.write(bytes);
        }
        async function finishOut() {
            if (memory) {
                var parts = memoryParts;
                memoryParts = null;
                await saveBlobDownload(parts, memoryTarget.filename, memoryTarget.saveAs,
                    expectedExt === 'ts' ? 'video/mp2t' : 'video/mp4');
                return;
            }
            await writable.close();
            writable = null;
        }
        try {
            ensureNotCancelled(signal);
            var playlist = await hlsResolve(url, signal, audioUrl);
            var actualExt = playlist.transportStream ? 'ts' : 'mp4';
            if (expectedExt && expectedExt.toLowerCase() !== actualExt) {
                var mismatch = new Error('HLS: tatsächlicher Container .' + actualExt +
                    ' stimmt nicht mit .' + expectedExt + ' überein; erneut speichern');
                mismatch.code = 'HLS_CONTAINER_MISMATCH';
                mismatch.actualExt = actualExt;
                throw mismatch;
            }
            ensureNotCancelled(signal);
            // fMP4-Init enthält die Codec-Informationen; erst danach schreiben.
            if (playlist.transportStream) {
                ensureNotCancelled(signal);
                if (!memory) {
                    writable = await file.createWritable();
                    ensureNotCancelled(signal);
                }
                var tsCount = 0;
                for (var si = 0; si < playlist.video.segments.length; si++) {
                    var segment = await hlsFetch(playlist.video.segments[si].url, 'bytes', signal);
                    ensureNotCancelled(signal);
                    validateTsSegment(segment);
                    await writeOut(segment);
                    ensureNotCancelled(signal);
                    tsCount += segment.length;
                    if (onProgress) onProgress({ done: si + 1, total: playlist.video.segments.length,
                        percent: Math.round((si + 1) * 100 / playlist.video.segments.length), segmented: true });
                }
                if (!tsCount) throw new Error('HLS: leere TS-Aufzeichnung');
                ensureNotCancelled(signal);
                await finishOut();
                return;
            }
            var videoInit = await hlsFetch(playlist.video.initUrl, 'bytes', signal);
            var audioInit = playlist.audio ? await hlsFetch(playlist.audio.initUrl, 'bytes', signal) : null;
            var videoTrackIds = mp4ValidateInit(videoInit);
            var audioTrackIds = audioInit ? mp4ValidateInit(audioInit) : null;
            var muxInfo = audioInit ? mp4CombinedInit(videoInit, audioInit) : null;
            var init = muxInfo ? muxInfo.init : videoInit;
            var outputTrackIds = mp4ValidateInit(init);
            var jobs = [];
            playlist.video.segments.forEach(function (s) { jobs.push({ url: s.url, time: s.time, kind: 'video' }); });
            if (playlist.audio) playlist.audio.segments.forEach(function (s) { jobs.push({ url: s.url, time: s.time, kind: 'audio' }); });
            jobs.sort(function (a, b) { return a.time - b.time || (a.kind === 'video' ? -1 : 1); });
            ensureNotCancelled(signal);
            if (!memory) {
                writable = await file.createWritable();
                ensureNotCancelled(signal);
            }
            await writeOut(init);
            var lastTime = { video: -1, audio: -1 };
            for (var i = 0; i < jobs.length; i++) {
                var bytes = await hlsFetch(jobs[i].url, 'bytes', signal);
                ensureNotCancelled(signal);
                var sourceIds = jobs[i].kind === 'audio' ? audioTrackIds : videoTrackIds;
                var fragment = mp4ValidateFragment(bytes, sourceIds);
                if (fragment.decodeTime < lastTime[jobs[i].kind]) throw new Error('HLS: nicht monotone Fragmentzeit');
                lastTime[jobs[i].kind] = fragment.decodeTime;
                if (jobs[i].kind === 'audio') {
                    bytes = mp4AudioFragment(bytes, muxInfo.originalAudioId, muxInfo.newAudioId);
                    mp4ValidateFragment(bytes, outputTrackIds);
                }
                await writeOut(bytes);
                ensureNotCancelled(signal);
                if (onProgress) onProgress({ done: i + 1, total: jobs.length, percent: Math.round((i + 1) * 100 / jobs.length), segmented: true });
            }
            ensureNotCancelled(signal);
            await finishOut();
        } catch (e) {
            memoryParts = null;
            if (writable) try { await writable.abort(); } catch (_) { /* unveränderte Datei schützen */ }
            throw e;
        }
    }
