    function syndicationToken(statusId) {
        var numericId = Number(statusId);
        if (!isFinite(numericId) || numericId <= 0) return '';
        return ((numericId / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '');
    }

    async function fetchSyndicationData(statusId, signal) {
        var token = syndicationToken(statusId);
        if (!token) throw new Error('Syndication: ungültige Tweet-ID');
        var url = 'https://cdn.syndication.twimg.com/tweet-result?id=' +
            encodeURIComponent(statusId) + '&lang=en&token=' + encodeURIComponent(token);
        var text = await gmTextRequest(url, {}, signal, 'Syndication');
        ensureNotCancelled(signal);
        try { return JSON.parse(text); }
        catch (e) { throw new Error('Syndication JSON-Parse-Fehler'); }
    }

    /**
     * Live-Fallback für den Klick (Cache-Miss): API -> Live-Token-Retry.
     * Liefert { items, apiStatus } — der Fehlerstatus wird bewusst lokal
     * zurückgegeben statt global gespeichert, damit parallele Klicks auf
     * verschiedene Tweets sich die Fehlermeldung nicht überschreiben.
     */
    async function loadItemsLive(tweetId, signal) {
        var items = [];
        var apiFailed = false;
        var apiStatus = null;
        try {
            var data = await fetchTweetData(tweetId, signal);
            items = parseApiData(data, tweetId).media;
        } catch (apiErr) {
            apiFailed = true;
            apiStatus = apiErr.status || null;
            log.warn('API-Fehler (' + apiErr.message + ').');
        }

        // Live-Token-Retry auch bei bereits gecachtem (möglicherweise veraltetem)
        // Token versuchen — X.com rotiert diese Tokens regelmäßig; ein stale
        // Token würde sonst jeden 401-Fall blockieren (Videos/GIFs brechen).
        // Live-Token-Retry nur bei echten Auth-Fehlern (401/403) der API; ein
        // abgeschalteter Endpunkt (404) wird durch keinen Token wiederbelebt.
        if (!items.length && (apiStatus === 401 || apiStatus === 403)) {
            log.info('Versuche Live-Bearer-Token-Retry …');
            try {
                var token = await fetchLiveBearerToken(signal);
                if (token) {
                    liveToken = token;
                    cacheLiveToken(token);
                    log.info('Live-Bearer-Token ermittelt.');
                    var data2 = await fetchTweetData(tweetId, signal);
                    items = parseApiData(data2, tweetId).media;
                    apiStatus = null; // zweiter Call war erfolgreich
                }
            } catch (retryErr) {
                log.warn('Live-Token-Retry fehlgeschlagen: ' + retryErr.message);
            }
        }

        // Die Timeline enthält je nach X-Rendering weder vollständige React-
        // Props noch eine erfolgreiche Conversation-Antwort. Die öffentliche
        // Syndication-Antwort ist an die Status-ID gebunden und liefert dieselben
        // mediaDetails unabhängig davon, ob der Tweet geöffnet wurde.
        if (!items.length) {
            log.info('Versuche ansichtsunabhängigen Syndication-Fallback …');
            try {
                var syndication = await fetchSyndicationData(tweetId, signal);
                items = parseApiData(syndication, tweetId).media;
                if (items.length) {
                    apiStatus = null;
                    log.info('Syndication-Medien ermittelt (' + items.length + ').');
                }
            } catch (syndicationErr) {
                log.warn('Syndication-Fallback fehlgeschlagen: ' + syndicationErr.message);
            }
        }

        return { items: items, apiStatus: apiStatus };
    }

    /**
     * Bestimmt synchron aus der DOM-Medienreihenfolge die Endung des ersten
     * Mediums, bevor der Speicherdialog geöffnet wird. Der Picker darf nur
     * innerhalb der transienten Benutzeraktivierung aufgerufen werden; die
     * Endung muss deshalb schon vor dem asynchronen Metadatenabruf feststehen.
     * Konservativ: Tweet-Fotos (media) liefern ihre Bildendung, Video-/GIF-
     * Poster und video.twimg.com-Streams liefern mp4. Karten- oder
     * Broadcast-Medien (z. B. card_img, pscp) sind hier absichtlich nicht
     * enthalten und fallen in den normalen Weg ohne verfrühten Dialog.
     */
    function firstDomMediaExtension(tweet) {
        if (!tweet || typeof tweet.querySelectorAll !== 'function') return null;
        var urls;
        try { urls = extractDomMedia(tweet); } catch (e) { return null; }
        if (!urls || !urls.length) return null;
        var url = urls[0], parsed;
        try { parsed = new URL(url); } catch (e) { return null; }
        if (parsed.protocol !== 'https:') return null;
        if (parsed.hostname === 'pbs.twimg.com') {
            if (/^\/(?:amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb)\//.test(parsed.pathname)) return 'mp4';
            if (/^\/media\//.test(parsed.pathname)) {
                var ext = String(extFromUrl(url) || '').toLowerCase();
                if (ext === 'jpeg') ext = 'jpg';
                return /^(?:jpg|png|webp|gif)$/.test(ext) ? ext : null;
            }
            return null;
        }
        if (parsed.hostname === 'video.twimg.com') {
            return (isProgressiveVideoUrl(url) || hlsUrl(url)) ? 'mp4' : null;
        }
        return null;
    }

    /**
     * Klick-Fluss: 1) Cache prüfen (Treffer -> sofortiger Download, kein
     * API-Call). 2) Cache-Miss -> Live-Fallback. 3) DOM-Poster/Standbilder
     * genau einmal ergänzen. 4) Download pro Medium mit saveAs nach Modus.
     * 5) Cache invalidieren. Fehler und Ausnahmen geben den Button in jedem
     * Fall wieder frei (finally), sonst bliebe er dauerhaft gesperrt.
     */
    async function onDownloadClick(tweet, btn) {
        var tweetId = getTweetId(tweet);
        if (!tweetId) {
            var idError = 'Beitrags-ID nicht erkennbar – Download nicht möglich.';
            log.warn(idError);
            if (btn) flashError(btn, idError);
            return;
        }
        var active = runningDownloads.get(btn) || runningDownloadsByTweet.get(tweetId);
        if (active) {
            bindRunningDownloadButton(active, btn);
            showCancelPopup(btn, active);
            return;
        }
        var controller = new AbortController();
        var task = { controller: controller, signal: controller.signal, popup: null, closePopup: null,
            tweetId: tweetId, btn: null, buttons: [], progressVisible: false,
            progressValue: null, statusTitle: null };
        runningDownloadsByTweet.set(tweetId, task);
        bindRunningDownloadButton(task, btn);

        var handle = sanitizeFilenamePart(getHandle(tweet));
        var items = [];
        var apiStatus = null;
        var failed = 0;
        var firstFailure = null;
        var errorMessage = null;
        var selectedFile = null;
        var selectedFilename = null;
        var retryItems = null;
        var usedFastItems = false;

        try {
            ensureNotCancelled(task.signal);
            var rendered = renderedTweetMedia(tweet, tweetId).filter(function (item) {
                return !isVideoPosterUrl(item.url);
            });
            var cached = rendered.length ? rendered : getCachedItems(tweetId);
            if (cached) cached = cached.filter(function (item) { return !isVideoPosterUrl(item.url); });
            var domBroadcast = broadcastFromDom(tweet);
            if ((!cached || !cached.length) && domBroadcast) cached = [domBroadcast];
            if (cached && cached.length) {
                log.info('Cache-Treffer für Tweet ' + tweetId + ' — sofortiger Download.');
                items = cached;
                usedFastItems = true;
            } else {
                if (mediaCache.has(tweetId)) mediaCache.delete(tweetId); // abgelaufen
                var live = await loadItemsLive(tweetId, task.signal);
                items = live.items;
                apiStatus = live.apiStatus;
            }
            ensureNotCancelled(task.signal);
            // React-/Prefetch-URLs können in einer langen Timeline bereits
            // abgelaufen oder unvollständig sein. Vor der Medienauflösung und
            // vor jeder Dateierstellung frisch nachladen.
            if (usedFastItems && items.length &&
                (items[0].ext === 'mp4' || items[0].ext === 'ts') &&
                !isTweetDetailView(tweetId)) {
                setTaskProgress(task, '…', 'Aktualisiere Videoquelle …');
                var refreshed = await loadItemsLive(tweetId, task.signal);
                ensureNotCancelled(task.signal);
                if (refreshed.items && refreshed.items.length) {
                    items = preferFreshItems(items, refreshed.items);
                    apiStatus = refreshed.apiStatus;
                    log.info('Videoquelle vor Medienauflösung aktualisiert.');
                } else {
                    log.warn('Frische Timeline-Metadaten nicht verfügbar; verwende vorgeladene Quelle.');
                }
            }
            // X kann den Artikel waehrend des nativen Speichern-Dialogs oder
            // beim Nachladen neu rendern. Der geklickte Knoten ist dann
            // abgehaengt; Poster/Player darin sind isConnected=false und die
            // Medienaufloesung endet leer ("Keine abrufbare Medienquelle").
            // Deshalb vor dem Merge ueber die Tweet-ID neu binden.
            var liveTweet = tweet;
            var nowMedia = findMediaElement(liveTweet);
            if (!liveTweet.isConnected || !nowMedia || nowMedia.isConnected === false) {
                var freshTweet = findConnectedTweetById(tweetId);
                if (freshTweet) {
                    liveTweet = freshTweet;
                    log.info('Artikel nach DOM-Update neu gebunden (' + tweetId + ').');
                }
            }
            // Kein früher Speichern-Dialog: erst wenn die Medienquelle
            // feststeht, wird die Datei gewaehlt. Sonst hinterliesse ein
            // Auflösungsfehler eine 0-Byte-Datei. Innerhalb der transienten
            // Benutzeraktivierung erscheint der Picker sofort; andernfalls
            // greift der bestehende GM_download/OPFS-Fallback.
            if (firstDomMediaExtension(liveTweet) === 'mp4' || domBroadcast) {
                setTaskProgress(task, '…', 'Ermittle Videoquelle …');
            }
            // Immer DOM-Poster/Standbilder ergänzen — auch bei Cache-Treffer,
            // sonst fehlen Medien, die die API (bzw. der Prefetch) nicht liefert.
            items = await mergeDomItems(liveTweet, items, task.signal);
            ensureNotCancelled(task.signal);
            var unresolvedMedia = items.unresolved || [];
            // Dateiauswahl erst im Download-Loop, nachdem missingAudio geprueft
            // wurde: Ein unvollstaendiges Video darf weder einen Picker noch
            // eine Datei anlegen und nicht als Erfolg gelten.
            ensureNotCancelled(task.signal);
            if (!items.length) {
                errorMessage = 'Keine abrufbare Medienquelle gefunden (auch Broadcast geprueft)';
                if (apiStatus === 429) {
                    errorMessage = 'Rate-Limit (429) - kurz warten, dann erneut versuchen';
                } else if (apiStatus === 401 || apiStatus === 403) {
                    errorMessage = 'Zugriff verweigert (' + apiStatus + ')';
                }
                log.warn('Keine Medien für Tweet ' + tweetId + ' gefunden (Cache + API + DOM, unaufgelöst: ' +
                    unresolvedMedia.length + '). API-Status: ' + apiStatus);
            } else {
                for (var i = 0; i < items.length; i++) {
                    ensureNotCancelled(task.signal);
                    var filename = sanitizeFilenamePart(formatFilename(getFilenameTemplate(), {
                        handle: handle,
                        id: tweetId,
                        index: i + 1,
                        ext: items[i].ext
                    }));
                    if (items[i].missingAudio) {
                        // Nur Video-Variante, Audiospur nicht aufgeloest und
                        // Original nicht als stumm bestaetigt: nicht speichern.
                        failed++;
                        if (!firstFailure) firstFailure = 'Audiospur nicht aufgelöst (nur Videovariante)';
                        log.error('Download unvollständig: Medium ' + (i + 1) + '/' + items.length +
                            ' – Audiospur nicht aufgelöst, nur Videovariante.');
                        continue;
                    }
                    if (i === 0 && selectedFile) filename = selectedFilename;
                    var saveAs = (saveAsMode === 'all') || (i === 0);
                    // Fortschritts-Badge nur bei Videos relevant (Bilder/kurze Videos: nein)
                    var isVideo = (items[i].ext === 'mp4' || items[i].ext === 'ts');
                    if (items[i].silent) log.info('Originalvideo ohne Tonspur (bestätigt still) – vollständig.');
                    try {
                        log.info('Lade Medien ' + (i + 1) + '/' + items.length + ' → ' + filename);
                        // GM_download liefert im Browser-API-/Native-Modus nicht
                        // zuverlässig onprogress oder eine Gesamtgröße. Deshalb
                        // den laufenden Videotransfer sofort neutral anzeigen.
                        if (isVideo) {
                            setTaskProgress(task, '…', 'Lade ' + (i + 1) + '/' + items.length + ' …');
                        }
                        var reportProgress = function (progress) {
                            // Badge nur bei Videodateien ab einer Mindestgröße — bei
                            // Bildern und kurzen Videos wird nichts angezeigt.
                            if (!progress || !isVideo) return;
                            var total = Number(progress.total);
                            if (!isFinite(total) || total <= 0) {
                                setTaskProgress(task, '…', 'Lade ' + (i + 1) + '/' + items.length + ' …');
                                return;
                            }
                            if (!progress.segmented && total < CONFIG.progressBadgeMinBytes) {
                                hideTaskProgress(task);
                                return;
                            }
                            // Tampermonkey liefert { done, total } (Bytes) — percent
                            // existiert dort nicht, wird aber unterstützt, falls ein
                            // anderer Manager ihn liefert. done kann fehlen oder NaN
                            // sein (z. B. unbekannte Gesamtgröße) — dann wird kein
                            // Prozentwert angezeigt statt "NaN%".
                            var pct = progress.percent;
                            if (typeof pct !== 'number') {
                                var done = Number(progress.done);
                                if (isFinite(done) && isFinite(total) && total > 0) {
                                    pct = Math.round((done / total) * 100);
                                }
                            }
                            if (typeof pct === 'number' && isFinite(pct)) {
                                pct = Math.max(0, Math.min(100, Math.round(pct)));
                                setTaskProgress(task, pct,
                                    'Lade ' + (i + 1) + '/' + items.length + ' … ' + pct + '%');
                            }
                        };
                        if (i === 0 && !selectedFile) {
                            selectedFilename = filename;
                            selectedFile = await selectDownloadFile(filename);
                        }
                        if (items[i].broadcastId) {
                            var broadcastUrl = await broadcastPlaybackUrl(items[i].broadcastId, task.signal);
                            var broadcastFile = (i === 0 && selectedFile) ? selectedFile : await selectDownloadFile(filename);
                            var manifest = await hlsResolve(broadcastUrl, task.signal);
                            if (!manifest.transportStream) throw new Error('Broadcast: Replay ist kein MPEG-TS (MP4-Ausgabe noch nicht unterstuetzt)');
                            if (broadcastFile) {
                                await downloadHlsFile(broadcastUrl, broadcastFile, reportProgress, task.signal, 'ts');
                            } else {
                                log.info('Keine Dateiauswahl verfügbar — lade Aufzeichnung über temporären Browser-Speicher und speichere per Browser-Download.');
                                await downloadHlsFallback(broadcastUrl, filename, saveAs === true, reportProgress, task.signal, 'ts');
                            }
                        } else if (hlsUrl(items[i].url)) {
                            if (items[i].broadcast) {
                                var broadcastManifest = await hlsResolve(items[i].url, task.signal);
                                if (!broadcastManifest.transportStream) throw new Error('Broadcast: Playlist ist kein MPEG-TS');
                            }
                            // Bevorzugt in die gewaehlte Datei streamen (speicherschonend).
                            // Ist keine Dateiauswahl verfuegbar (API fehlt, Aktivierung
                            // abgelaufen, weitere Medien), alle Segmente puffern und als
                            // Blob per GM_download/<a download> speichern — nie die
                            // HLS-Playlist selbst als Video ablegen.
                            var hlsFile = (i === 0 && selectedFile) ? selectedFile : await selectDownloadFile(filename);
                            if (hlsFile) {
                                await downloadHlsFile(items[i].url, hlsFile, reportProgress, task.signal, items[i].ext, null, items[i].audioUrl);
                            } else {
                                log.info('Keine Dateiauswahl verfügbar — lade Medium ' + (i + 1) + '/' + items.length + ' über temporären Browser-Speicher und speichere per Browser-Download.');
                                await downloadHlsFallback(items[i].url, filename, saveAs === true, reportProgress, task.signal, items[i].ext, items[i].audioUrl);
                            }
                        } else if (i === 0 && selectedFile) {
                            await downloadSelectedFile(items[i].url, selectedFile, reportProgress, task.signal);
                        } else {
                            await downloadUrl(items[i].url, filename, saveAs, reportProgress, task.signal);
                        }
                        ensureNotCancelled(task.signal);
                        log.info('Gespeichert: ' + filename);
                    } catch (err) {
                        if (isCancellation(err, task.signal)) return;
                        failed++;
                        if (!firstFailure) firstFailure = (err && err.message) || 'unbekannter Fehler';
                        log.error('Download fehlgeschlagen: ' + ((err && err.message) || 'unbekannter Fehler'));
                        if (err && err.code === 'HLS_CONTAINER_MISMATCH') {
                            retryItems = items.slice(i).map(function (item) { return Object.assign({}, item); });
                            retryItems[0].ext = err.actualExt;
                            break;
                        }
                    }
                }

                // Cache invalidieren: X.com-URLs sind temporär; ein erneuter Klick
                // lädt die Medien frisch (Live-Fallback). Zusätzlich prefetchSeen
                // leeren, damit der Tweet beim nächsten Erscheinen wieder im
                // Hintergrund vorgeladen werden kann (Cache füllen).
                if (retryItems && retryItems.length) setCachedItems(tweetId, retryItems);
                else mediaCache.delete(tweetId);
                prefetchSeen.delete(tweetId);
                prefetchSeenAt.delete(tweetId);

                if (unresolvedMedia.length) {
                    failed += unresolvedMedia.length;
                    if (!firstFailure) firstFailure = 'Videoquelle nicht auflösbar';
                    log.warn('Unaufgelöste Videoposter: ' + unresolvedMedia.map(function (u) { return u.id; }).join(', '));
                }
                if (failed > 0) {
                    errorMessage = failed + ' von ' + (items.length + unresolvedMedia.length) +
                        ' fehlgeschlagen: ' + firstFailure;
                }
            }
        } catch (err) {
            if (isCancellation(err, task.signal)) return;
            errorMessage = 'Fehler beim Laden: ' + ((err && err.message) || 'unbekannter Fehler');
            log.error('Download-Ablauf fehlgeschlagen (Tweet ' + tweetId + '): ' + (err && err.message ? err.message : err));
        } finally {
            closeCancelPopup(task);
            if (runningDownloadsByTweet.get(tweetId) === task) runningDownloadsByTweet.delete(tweetId);
            for (var taskButtonIndex = 0; taskButtonIndex < task.buttons.length; taskButtonIndex++) {
                runningDownloads.delete(task.buttons[taskButtonIndex]);
                hideProgress(task.buttons[taskButtonIndex]);
                setBusy(task.buttons[taskButtonIndex], false);
            }
        }
        if (errorMessage) flashError(task.btn || btn, errorMessage);
    }

    // ============================ Button-Injektion =========================

    /**
     * Erzeugt den Download-Button durch Klonen eines vorhandenen X.com-
     * Aktionsleisten-Buttons (letzter div-Wrapper mit Button). Dadurch werden
     * Größe, Höhe, Abstände und responsives Verhalten der Leiste exakt
     * übernommen — kein eigenständiger, fest dimensionierter Button mehr.
     * Nur das Icon wird ersetzt, der Zähler per CSS ausgeblendet.
     */
    /**
     * Liefert die Engagement-Leiste (Antworten/Repost/Gefällt mir/Teilen).
     * Neues X-DOM: Antwortleiste trägt Zahlen im aria-label, das erste
     * div[role="group"] ist die Video-Gruppe. Altes X-DOM: Die Leiste hat
     * KEIN aria-label — dort dient sie als Fallback (mehrere Buttons im
     * Container), damit die Version auf beiden Frontends funktioniert.
     */
