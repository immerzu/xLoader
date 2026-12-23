    // ============================ Menü & Konfiguration ====================

    // 'first' = nur erstes Medium bekommt den "Speichern unter"-Dialog
    // 'all'   = jedes Medium bekommt einen eigenen Dialog (früheres Verhalten)
    var saveAsMode = getSaveAsMode();

    function getSaveAsMode() {
        try {
            var m = localStorage.getItem(CONFIG.saveAsModeKey);
            return (m === 'all' || m === 'first') ? m : 'first';
        } catch (e) {
            return 'first';
        }
    }

    function persistSaveAsMode() {
        try {
            localStorage.setItem(CONFIG.saveAsModeKey, saveAsMode);
        } catch (e) { /* ignore */ }
    }

    function toggleSaveAsMode() {
        saveAsMode = (saveAsMode === 'first') ? 'all' : 'first';
        persistSaveAsMode();
        log.info('Speichern unter-Dialog-Modus: ' + (saveAsMode === 'first' ? 'nur erstes Medium' : 'alle Medien'));
    }

    // ============================ Dateinamen-Template ====================

    function getFilenameTemplate() {
        try {
            var t = localStorage.getItem(CONFIG.filenameTemplateKey);
            return (t && t.trim()) ? t.trim() : CONFIG.defaultFilenameTemplate;
        } catch (e) {
            return CONFIG.defaultFilenameTemplate;
        }
    }

    function setFilenameTemplate(t) {
        try {
            localStorage.setItem(CONFIG.filenameTemplateKey, t);
        } catch (e) { /* ignore */ }
    }

    function pad2(n) {
        return (n < 10 ? '0' : '') + n;
    }

    /**
     * Ersetzt die Platzhalter {handle} {id} {index} {ext} {date} {time} {type}
     * im Dateinamen-Muster. Unbekannte Platzhalter werden entfernt.
     */
    function formatFilename(template, data) {
        var now = new Date();
        var type = (/^(jpe?g|png|webp)$/i.test(data.ext || '')) ? 'image' : 'video';
        var map = {
            handle: data.handle || 'unknown',
            id: data.id || '',
            index: data.index || 1,
            ext: data.ext || 'jpg',
            date: now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()),
            time: pad2(now.getHours()) + '-' + pad2(now.getMinutes()) + '-' + pad2(now.getSeconds()),
            type: type
        };
        return String(template).replace(/\{([a-zA-Z]+)\}/g, function (m, key) {
            return (key in map) ? String(map[key]) : '';
        });
    }

    function clearMediaCache() {
        var before = mediaCache.size;
        cacheGeneration++;
        mediaCache.clear();
        prefetchSeen.clear();
        prefetchSeenAt.clear();
        prefetchRetries.clear();
        prefetchQueue.length = 0;
        prefetchRetryTimers.forEach(function (timer) { clearTimeout(timer); });
        prefetchRetryTimers.clear();
        log.info('Medien-Cache geleert (' + before + ' Einträge entfernt).');
    }

    function setupMenu() {
        if (typeof GM_registerMenuCommand !== 'function') return;
        GM_registerMenuCommand(
            'Speichern unter: ' + (saveAsMode === 'first' ? 'nur erstes Medium (klicken → alle)' : 'alle Medien (klicken → nur erstes)'),
            toggleSaveAsMode
        );
        GM_registerMenuCommand('Medien-Cache leeren', clearMediaCache);
        GM_registerMenuCommand('Dateinamen-Muster ändern: ' + getFilenameTemplate(), function () {
            var t = prompt(
                'Dateinamen-Muster (Platzhalter: {handle} {id} {index} {ext} {date} {time} {type}):',
                getFilenameTemplate()
            );
            if (t !== null && t.trim()) {
                setFilenameTemplate(t.trim());
                log.info('Dateinamen-Muster: ' + getFilenameTemplate());
            }
        });
    }
