    function normBase(url) {
        return String(url).split('?')[0].split('#')[0].replace(/\.(jpe?g|png|gif|webp|mp4)$/i, '');
    }

    function findPosterElementByMediaId(tweet, mediaId) {
        if (!mediaId) return null;
        var imgs = tweet.querySelectorAll('img, video[poster]');
        for (var i = 0; i < imgs.length; i++) {
            var src = (imgs[i].getAttribute('src') || '') + ' ' + (imgs[i].getAttribute('srcset') || '') +
                ' ' + (imgs[i].getAttribute('poster') || '');
            if (src.indexOf('_thumb/' + mediaId) !== -1) return imgs[i];
        }
        return null;
    }

    /**
     * Löst die echten Video-MP4s mehrerer Poster gemeinsam: alle Poster einmal
     * antippen (X.com startet die Wiedergabe), dann den Performance-Buffer bis
     * zu 5 s lang auswerten. Früher wurde pro Poster sequenziell bis zu 5 s
     * gewartet — bei mehreren Video-Postern entsprechend länger; außerdem
     * verwarf jedes clearResourceTimings() die bereits geladenen Einträge der
     * vorherigen Poster. Die Wiedergabe wird in jedem Fall wieder gestoppt.
     */
    function hlsMasterPlaylistUrl(url) {
        try { return hlsUrl(url) && /\/pl\/[^\/]+\.m3u8$/i.test(new URL(url).pathname); } catch (e) { return false; }
    }
    function hlsVideoVariantUrl(url) {
        try {
            var p = new URL(url).pathname;
            return hlsUrl(url) && /\/pl\/[^\/]+\/[^\/]+\/[^\/]+\.m3u8$/i.test(p) && !/\/pl\/mp4a\//i.test(p);
        } catch (e) { return false; }
    }
    /**
     * Sucht im Performance-Buffer Videoquellen einer Media-ID: progressive MP4
     * (altes Frontend) oder HLS (neues X-Web liefert Master-Playlist
     * .../pl/<id>.m3u8 und Varianten .../pl/avc1/<aufloesung>/<id>.m3u8 statt
     * einer direkten MP4). Reine Audiospuren (.../pl/mp4a/...) werden ignoriert.
     */
    function hlsAudioPlaylistUrl(url) {
        try {
            return hlsUrl(url) && /\/pl\/mp4a\/[^\/]+\/[^\/]+\.m3u8$/i.test(new URL(url).pathname);
        } catch (e) { return false; }
    }
    var hlsObservedById = Object.create(null);
    var hlsObservedOrder = [];
    var hlsResourceObserver = null;
    var HLS_OBSERVED_LIMIT = 240;
    var hlsMasterOrderByKey = Object.create(null);
    var hlsMasterOrderQueue = [];
    var hlsMasterOrderSeq = 0;
    var HLS_MASTER_ORDER_LIMIT = 1000;

    function hlsMasterEntryKey(entry, url) {
        var start = entry && typeof entry.startTime === 'number' && isFinite(entry.startTime) ? entry.startTime : '';
        var end = entry && typeof entry.responseEnd === 'number' && isFinite(entry.responseEnd) ? entry.responseEnd : '';
        return url + '|' + start + '|' + end;
    }

    function hlsMasterOrderFor(entry, url) {
        var key = hlsMasterEntryKey(entry, url);
        var known = hlsMasterOrderByKey[key];
        if (known) return known;
        var seq = ++hlsMasterOrderSeq;
        hlsMasterOrderByKey[key] = seq;
        hlsMasterOrderQueue.push(key);
        while (hlsMasterOrderQueue.length > HLS_MASTER_ORDER_LIMIT) {
            var oldestKey = hlsMasterOrderQueue.shift();
            if (oldestKey) delete hlsMasterOrderByKey[oldestKey];
        }
        return seq;
    }

    function hlsMasterCandidate(entryOrUrl, fallbackUrl) {
        var entry = (typeof entryOrUrl === 'string') ? { name: entryOrUrl } : entryOrUrl;
        var url = (entry && typeof entry.name === 'string' && entry.name) || fallbackUrl || '';
        if (!url) return null;
        var start = entry && typeof entry.startTime === 'number' && isFinite(entry.startTime) ? entry.startTime : null;
        var end = entry && typeof entry.responseEnd === 'number' && isFinite(entry.responseEnd) ? entry.responseEnd : null;
        return { url: url, startTime: start, responseEnd: end, seq: hlsMasterOrderFor(entry, url) };
    }

    function isNewerHlsMasterCandidate(candidate, current) {
        if (!candidate || !candidate.url) return false;
        if (!current || !current.url) return true;
        if (typeof candidate.startTime === 'number' && typeof current.startTime === 'number') {
            if (candidate.startTime !== current.startTime) return candidate.startTime > current.startTime;
            if (typeof candidate.responseEnd === 'number' && typeof current.responseEnd === 'number' &&
                candidate.responseEnd !== current.responseEnd) {
                return candidate.responseEnd > current.responseEnd;
            }
            return candidate.seq > current.seq;
        }
        // Test-/Umgebungsfall ohne Resource-Timing-Zeitstempel: stabile
        // Entdeckungsreihenfolge dient nur als Rueckfall, nie gegen Zeitstempel.
        return candidate.seq > current.seq;
    }

    function collectVideoSourcesMap() {
        var map = {};
        var liveMasters = Object.create(null);
        if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
            var entries = performance.getEntriesByType('resource');
            for (var i = 0; i < entries.length; i++) {
                var entry = entries[i];
                var u = entry && entry.name;
                if (!u) continue;
                var id = mediaIdOf(u);
                if (!id) continue;
                var slot = map[id] || (map[id] = { progressive: null, master: null, variant: null, audio: null });
                if (!slot.progressive && isProgressiveVideoUrl(u)) { slot.progressive = u; continue; }
                if (!hlsUrl(u)) continue;
                if (hlsMasterPlaylistUrl(u)) {
                    // Mehrere Master-URLs derselben Media-ID werden nach ihrer
                    // tatsaechlichen Ladezeit (startTime/responseEnd) verglichen,
                    // nicht nach ihrer Position allein.
                    var liveCandidate = hlsMasterCandidate(entry, u);
                    if (isNewerHlsMasterCandidate(liveCandidate, liveMasters[id])) {
                        liveMasters[id] = liveCandidate;
                        slot.master = liveCandidate.url;
                    }
                } else if (hlsAudioPlaylistUrl(u)) { if (!slot.audio) slot.audio = u; }
                else if (hlsVideoVariantUrl(u)) { if (!slot.variant) slot.variant = u; }
            }
        }
        // Der Resource-Timing-Puffer ist auf wenige hundert Eintraege begrenzt
        // und kann waehrend laufender Wiedergabe oder in langen SPA-Sitzungen
        // HLS-Playlists verdraengen. Bereits beobachtete Quellen bleiben daher
        // zusaetzlich erhalten, damit ein spaeter Klick sie noch findet.
        if (typeof hlsObservedById !== 'undefined' && hlsObservedById) {
            for (var observedId in hlsObservedById) {
                if (!Object.prototype.hasOwnProperty.call(hlsObservedById, observedId)) continue;
                var seen = hlsObservedById[observedId];
                if (!seen) continue;
                var target = map[observedId] || (map[observedId] = { progressive: null, master: null, variant: null, audio: null });
                if (!target.progressive && seen.progressive) target.progressive = seen.progressive;
                // Live-Puffer und Observer-Cache sind asynchron. Nur der nach
                // Zeitstempel tatsaechlich neuere Master darf den anderen
                // verdraengen; eine verspaetet zugestellte alte Beobachtung
                // darf eine neuere Live-URL nicht ueberschreiben.
                if (seen.masterCandidate && isNewerHlsMasterCandidate(seen.masterCandidate, liveMasters[observedId])) {
                    target.master = seen.masterCandidate.url;
                }
                if (!target.variant && seen.variant) target.variant = seen.variant;
                if (!target.audio && seen.audio) target.audio = seen.audio;
            }
        }
        return map;
    }
    /**
     * Waehlt die beste Quelle einer Media-ID. Master bevorzugt (enthaelt die
     * Audio-Rendition); ohne Master nur Video-Variante + Audio-Variante
     * gemeinsam. Variante ohne Tonspur ist erst nach vollem Zeitbudget ein
     * Notnagel (allowVariantOnly).
     */
    function pickVideoSource(slot, allowVariantOnly) {
        if (!slot) return null;
        if (slot.progressive) return { url: slot.progressive, audioUrl: null, missingAudio: false };
        if (slot.master) return { url: slot.master, audioUrl: null, missingAudio: false };
        if (slot.variant && slot.audio) return { url: slot.variant, audioUrl: slot.audio, missingAudio: false };
        if (allowVariantOnly && slot.variant) return { url: slot.variant, audioUrl: null, missingAudio: true };
        return null;
    }
    function findVideoSourcesInPerformance(mediaId) {
        var map = collectVideoSourcesMap();
        var slot = (mediaId && map[mediaId]) || null;
        return slot || { progressive: null, master: null, variant: null, audio: null };
    }

    function rememberObservedHlsUrl(entryOrUrl) {
        var entry = (typeof entryOrUrl === 'string') ? { name: entryOrUrl } : entryOrUrl;
        var url = entry && entry.name;
        if (typeof url !== 'string' || !url) return;
        var id = mediaIdOf(url);
        if (!id) return;
        var progressive = isProgressiveVideoUrl(url);
        var playlist = hlsUrl(url);
        if (!progressive && !playlist) return;
        var slot = hlsObservedById[id];
        if (!slot) {
            slot = hlsObservedById[id] = { progressive: null, master: null, masterCandidate: null, variant: null, audio: null };
            hlsObservedOrder.push(id);
            while (hlsObservedOrder.length > HLS_OBSERVED_LIMIT) {
                var oldest = hlsObservedOrder.shift();
                if (oldest && oldest !== id) delete hlsObservedById[oldest];
            }
        }
        if (progressive) { if (!slot.progressive) slot.progressive = url; return; }
        // Master-URLs tragen zeitlich begrenzte Tokens. Nur eine tatsaechlich
        // spaetere Ressource ersetzt den bisherigen Master; eine verspaetet
        // eintreffende aeltere Beobachtung wird ignoriert.
        if (hlsMasterPlaylistUrl(url)) {
            var candidate = hlsMasterCandidate(entry, url);
            if (!slot.masterCandidate || isNewerHlsMasterCandidate(candidate, slot.masterCandidate)) {
                slot.masterCandidate = candidate;
                slot.master = candidate.url;
            }
        } else if (hlsAudioPlaylistUrl(url)) { if (!slot.audio) slot.audio = url; }
        else if (hlsVideoVariantUrl(url)) { if (!slot.variant) slot.variant = url; }
    }

    function ensureHlsResourceObserver() {
        if (hlsResourceObserver || typeof window === 'undefined' || typeof document === 'undefined') return;
        var Observer = (typeof window.PerformanceObserver === 'function') ? window.PerformanceObserver :
            (typeof PerformanceObserver === 'function' ? PerformanceObserver : null);
        if (!Observer) return;
        try {
            hlsResourceObserver = new Observer(function (list) {
                var items = list && typeof list.getEntries === 'function' ? list.getEntries() : [];
                for (var i = 0; i < items.length; i++) {
                    if (items[i] && items[i].name) rememberObservedHlsUrl(items[i]);
                }
            });
            try { hlsResourceObserver.observe({ type: 'resource', buffered: true }); }
            catch (e) { hlsResourceObserver.observe({ entryTypes: ['resource'] }); }
        } catch (e2) { hlsResourceObserver = null; }
    }
    ensureHlsResourceObserver();

    function clickVideoPlayerToPlay(player) {
        if (!player) return false;
        // Neues X-Web-Frontend: Der sichtbare Abspielen-Button in der Video-
        // Gruppe startet die Wiedergabe und fuellt den Performance-Buffer mit
        // der HLS-Playlist. Der Poster liegt in diesem DOM oft nur in einem
        // Wrapper-Div innerhalb der Gruppe (kein role=button/data-testid);
        // deshalb die Gruppe ueber das Video ODER den Player-Container suchen.
        // Antwortleisten (alte DOM-Variante, div[role=group] ohne Video) werden
        // nie als Player missbraucht.
        var video = player.tagName === 'VIDEO' ? player :
            (player.querySelector ? player.querySelector('video') : null);
        var anchor = video || player;
        var group = anchor.closest ? anchor.closest('div[role="group"]') : null;
        if (group && !(group.querySelector('video') || /video/i.test(group.getAttribute('aria-label') || ''))) group = null;
        if (!group && video && video.closest) group = video.closest('div[role="group"]');
        if (group && !(group.querySelector('video') || /video/i.test(group.getAttribute('aria-label') || ''))) group = null;
        // Stumm vorbereiten, damit der Start auch ohne (verbrauchte)
        // Benutzeraktivierung nicht an der Autoplay-Richtlinie scheitert.
        if (video) { try { video.muted = true; } catch (e) {} }
        var buttons = group ? group.querySelectorAll('button') :
            (player.querySelectorAll ? player.querySelectorAll('button') : []);
        for (var i = 0; i < buttons.length; i++) {
            if (buttons[i].getAttribute('aria-hidden') === 'true') continue;
            buttons[i].click();
            return true;
        }
        player.click();
        return true;
    }

    /**
     * Erkennt ein tatsaechlich stummes Originalvideo: Der Browser hat bereits
     * Videodaten dekodiert, aber keine Audiodaten; keine AudioTracks und kein
     * mozHasAudio. Chrome/Chromium liefern webkitAudioDecodedByteCount und
     * webkitVideoDecodedByteCount. Fehlen die Zaehler, gilt das Video nicht
     * als bestaetigt still – dann bleibt missingAudio true und der Download
     * wird als unvollstaendig gemeldet statt als Erfolg gespeichert.
     */
    function originalVideoConfirmedSilent(video) {
        if (!video) return false;
        try {
            if (video.audioTracks && video.audioTracks.length > 0) return false;
            if (video.mozHasAudio === true) return false;
            var audioBytes = (typeof video.webkitAudioDecodedByteCount === 'number') ? video.webkitAudioDecodedByteCount : null;
            var videoBytes = (typeof video.webkitVideoDecodedByteCount === 'number') ? video.webkitVideoDecodedByteCount : null;
            var played = (typeof video.currentTime === 'number' && video.currentTime > 0) || (video.readyState >= 2);
            return audioBytes === 0 && videoBytes !== null && videoBytes > 0 && played;
        } catch (e) { return false; }
    }

    async function resolvePosterVideoUrls(tweet, mediaIds, signal, options) {
        options = options || {};
        var deadlineMs = Math.max(500, Number(options.deadlineMs || CONFIG.videoResolveDeadlineMs || 15000));
        var pollMs = Math.max(50, Number(options.pollMs || CONFIG.videoResolvePollMs || 250));
        var maxAttempts = Math.max(1, Number(options.attempts || CONFIG.videoResolveAttempts || 3));
        var retryClickMs = Math.max(500, Number(options.retryClickMs || CONFIG.videoResolveRetryClickMs || 3500));
        var tweetId = null;
        try { tweetId = getTweetId(tweet); } catch (e) { tweetId = null; }
        var targets = [];
        for (var i = 0; i < mediaIds.length; i++) {
            if (!mediaIds[i]) continue;
            targets.push({ id: mediaIds[i], url: null, audioUrl: null, missingAudio: false,
                silentConfirmed: false, missing: false, attempts: 0, lastClickAt: 0, startedVideo: null, player: null, video: null });
        }
        if (!targets.length) return {};
        var deadline = Date.now() + deadlineMs;
        var lastError = null;

        function resolveCurrentTweet() {
            if (tweet && tweet.isConnected) {
                var m = findMediaElement(tweet);
                if (m && m.isConnected !== false) return tweet;
            }
            var fresh = null;
            try { fresh = findConnectedTweetById(tweetId); } catch (e) { fresh = null; }
            return fresh || tweet;
        }
        function applyMap(allowVariantOnly) {
            var map = collectVideoSourcesMap();
            for (var k = 0; k < targets.length; k++) {
                var target = targets[k];
                if (target.url) continue;
                var pick = pickVideoSource(map[target.id], allowVariantOnly);
                if (pick) {
                    target.url = pick.url;
                    target.audioUrl = pick.audioUrl || null;
                    target.missingAudio = !!pick.missingAudio;
                    if (target.missingAudio && originalVideoConfirmedSilent(target.startedVideo || target.video)) {
                        // Original ist nachweislich stumm (Video dekodiert,
                        // keine Audiodaten): kein unvollstaendiger Download.
                        target.missingAudio = false;
                        target.silentConfirmed = true;
                    }
                }
            }
        }
        function startPlayerFor(target, currentTweet) {
            if (!currentTweet || target.url || target.missing) return false;
            var now = Date.now();
            var posterEl = findPosterElementByMediaId(currentTweet, target.id);
            var video = null, player = null;
            if (posterEl && posterEl.isConnected) {
                var pSrc = (posterEl.getAttribute('src') || '') + ' ' + (posterEl.getAttribute('srcset') || '') +
                    ' ' + (posterEl.getAttribute('poster') || '');
                if (pSrc.indexOf('tweet_video_thumb') !== -1) { target.missing = true; return false; }
                player = posterEl.tagName === 'VIDEO' ? posterEl :
                    (posterEl.closest('[data-testid="videoPlayer"], [data-testid="videoComponent"], div[role="button"]') || posterEl.parentElement);
                video = posterEl.tagName === 'VIDEO' ? posterEl : (player && player.querySelector ? player.querySelector('video') : null);
                if (!video) {
                    var vGroup = posterEl.closest ? posterEl.closest('div[role="group"]') : null;
                    if (vGroup && !(vGroup.querySelector('video') || /video/i.test(vGroup.getAttribute('aria-label') || ''))) vGroup = null;
                    if (vGroup) video = vGroup.querySelector('video');
                    var vUp = posterEl.parentElement, hops = 0;
                    while (!video && vUp && vUp !== currentTweet && hops < 8) {
                        if (vUp.querySelector && vUp.querySelector('video')) video = vUp.querySelector('video');
                        vUp = vUp.parentElement; hops++;
                    }
                }
            } else {
                var vids = currentTweet.querySelectorAll ? currentTweet.querySelectorAll('video') : [];
                for (var vi = 0; vi < vids.length; vi++) {
                    var vv = vids[vi];
                    var idOf = mediaIdOf((vv.getAttribute('poster') || '') + ' ' + (vv.currentSrc || '') + ' ' + (vv.getAttribute('src') || ''));
                    if (idOf === target.id) { video = vv; player = vv; break; }
                }
            }
            if (!player) { target.player = null; target.video = null; return false; }
            target.player = player;
            target.video = video;
            var directUrls = video ? collectVideoUrls(video) : [];
            for (var du = 0; du < directUrls.length; du++) {
                if (isProgressiveVideoUrl(directUrls[du]) && mediaIdOf(directUrls[du]) === target.id) {
                    target.url = directUrls[du]; target.audioUrl = null; target.missingAudio = false;
                    return true;
                }
            }
            // Laufendes Video (Nutzer oder vorheriger Klick) nicht erneut klicken.
            if (video && !video.paused) return false;
            if (target.attempts >= maxAttempts) return false;
            if (target.attempts > 0 && now - target.lastClickAt < retryClickMs) return false;
            var clicked = clickVideoPlayerToPlay(player);
            if (clicked) {
                target.attempts++;
                target.lastClickAt = now;
                if (video) target.startedVideo = video;
            }
            return clicked;
        }

        try {
            ensureNotCancelled(signal);
            applyMap(false);
            var current = resolveCurrentTweet();
            for (var ti = 0; ti < targets.length; ti++) {
                if (!targets[ti].url) startPlayerFor(targets[ti], current);
            }
            applyMap(false);
            while (Date.now() < deadline) {
                ensureNotCancelled(signal);
                var open = targets.filter(function (x) { return !x.url && !x.missing; });
                if (!open.length) break;
                current = resolveCurrentTweet();
                for (var oi = 0; oi < open.length; oi++) {
                    startPlayerFor(open[oi], current);
                }
                applyMap(false);
                open = targets.filter(function (x) { return !x.url && !x.missing; });
                if (!open.length) break;
                await abortableDelay(pollMs, signal);
            }
            // Erst nach vollem Zeitbudget: Video-Variante ohne Tonspur als
            // letzter Notnagel (z.B. stumme Videos).
            applyMap(true);
        } catch (e) {
            if (isCancellation(e, signal)) throw e;
            lastError = e;
            log.warn('Videoauflösung fehlgeschlagen: ' + ((e && e.message) || e));
        } finally {
            for (var v = 0; v < targets.length; v++) {
                var sv = targets[v].startedVideo;
                if (sv) {
                    try { sv.muted = true; sv.pause(); } catch (e2) {}
                }
            }
        }
        var resolved = {};
        for (var r = 0; r < targets.length; r++) {
            var tr = targets[r];
            if (!tr.url) {
                log.warn('Videoquelle für Medien-ID ' + tr.id + ' nicht auflösbar (Versuche: ' + tr.attempts +
                    (lastError ? ', Fehler: ' + lastError.message : '') + ').');
                continue;
            }
            resolved[tr.id] = { url: tr.url, audioUrl: tr.audioUrl || null, missingAudio: !!tr.missingAudio,
                silent: !!tr.silentConfirmed };
            if (tr.missingAudio) {
                log.warn('Videoquelle ' + tr.id + ': nur Video-Variante, Audiospur nicht aufgelöst – wird nicht als Erfolg gespeichert.');
            } else if (tr.silentConfirmed) {
                log.info('Videoquelle ' + tr.id + ': Originalvideo ohne Tonspur (bestätigt still).');
            }
        }
        return resolved;
    }

    /**
     * Ergänzt API-Medien um die im DOM sichtbaren Poster/Standbilder, die die
     * API nicht liefert (X.com kürzt Medien in Konversations-Antworten).
     * Video-Poster werden gemeinsam aufgelöst; bleibt die MP4 aus, bleibt das
     * Poster als Bild-Notnagel. Überspringt Medien, die bereits vorhanden sind
     * (gleiche Media-ID oder URL-Basis). Idempotent.
     */
    function performanceHlsFromTweet(tweet) {
        if (typeof performance === 'undefined' || typeof performance.getEntriesByType !== 'function') return [];
        var ids = new Set();
        var visible = tweet.querySelectorAll('img, video');
        for (var i = 0; i < visible.length; i++) {
            if (!elementBelongsToTweet(visible[i], tweet)) continue;
            var urls = [visible[i].getAttribute('src'), visible[i].getAttribute('poster'), visible[i].currentSrc];
            for (var j = 0; j < urls.length; j++) {
                var id = mediaIdOf(urls[j] || '');
                if (id) ids.add(id);
            }
        }
        if (!ids.size) {
            var activeVideos = Array.prototype.slice.call(tweet.querySelectorAll('video')).filter(function (v) {
                return elementBelongsToTweet(v, tweet) && !v.paused;
            });
            if (activeVideos.length !== 1) return [];
            var playingAnywhere = document.querySelectorAll('video');
            var countPlaying = 0;
            for (var ai = 0; ai < playingAnywhere.length; ai++) if (!playingAnywhere[ai].paused) countPlaying++;
            if (countPlaying !== 1) return [];
            var now = typeof performance.now === 'function' ? performance.now() : Infinity;
            var pscpUrls = performance.getEntriesByType('resource').filter(function (entry) {
                    var observed = Number(entry.responseEnd || entry.startTime || 0);
                    return isFinite(now) && observed > 0 && now - observed <= CONFIG.performanceEntryMaxAgeMs;
                }).map(function (e) { return e.name; }).filter(function (url) {
                    try { return hlsUrl(url) && new URL(url).hostname !== 'video.twimg.com'; }
                    catch (e) { return false; }
                });
            // Nie eine Playlist eines anderen Players blind zuordnen.
            var unique = Array.from(new Set(pscpUrls));
            return unique.length === 1 ? [{ url: unique[0], ext: 'ts', hls: true, broadcast: true }] : [];
        }
        var found = [];
        var sourcesMap = collectVideoSourcesMap();
        ids.forEach(function (mediaId) {
            var sources = sourcesMap[mediaId];
            if (!sources) return;
            // Ohne Master nur mit gesicherter Audio-Variante; eine nackte
            // Video-Variante ist kein vollstaendiges Medium.
            var pick = sources.master || ((sources.variant && sources.audio) ? sources.variant : null);
            if (!pick) return;
            var perfItem = { url: pick, ext: 'mp4', hls: true };
            if (!sources.master && sources.variant && sources.audio) perfItem.audioUrl = sources.audio;
            found.push(perfItem);
        });
        return found;
    }

    async function mergeDomItems(tweet, items, signal) {
        ensureNotCancelled(signal);
        var result = items.slice();
        var unresolved = [];
        function sameMedia(urlA, urlB) {
            if (!urlA || !urlB) return false;
            var idA = mediaIdOf(urlA);
            var idB = mediaIdOf(urlB);
            if (idA && idB && idA === idB) return true;
            return normBase(urlA) === normBase(urlB);
        }
        function isDuplicateResult(url) {
            for (var k = 0; k < result.length; k++) {
                if (sameMedia(url, result[k].url)) return true;
            }
            return false;
        }
        function pushUnique(item) {
            if (!item || !item.url || isDuplicateResult(item.url)) return false;
            result.push(item);
            return true;
        }
        var performanceItems = performanceHlsFromTweet(tweet);
        for (var perf = 0; perf < performanceItems.length; perf++) {
            pushUnique(performanceItems[perf]);
        }
        var rendered = renderedTweetMedia(tweet, getTweetId(tweet));
        for (var r = 0; r < rendered.length; r++) {
            pushUnique(rendered[r]);
        }
        var domUrls = extractDomMedia(tweet);
        // Direkte Quellen (MP4, HLS, tweet_video) haben Vorrang vor der
        // Aufloesung desselben Posters. Poster derselben Media-ID werden nur
        // einmal zur Aufloesung vorgemerkt.
        var directIds = {};
        for (var pre = 0; pre < domUrls.length; pre++) {
            var preUrl = domUrls[pre];
            var preId = mediaIdOf(preUrl);
            if (!preId) continue;
            var preNeedsResolve = preUrl.indexOf('.mp4') === -1 &&
                preUrl.indexOf('tweet_video/') === -1 && !hlsUrl(preUrl);
            if (!preNeedsResolve) directIds[preId] = true;
        }
        var pending = [];
        var resolveIds = [];

        for (var d = 0; d < domUrls.length; d++) {
            var domUrl = domUrls[d];
            var domId = mediaIdOf(domUrl);
            if (isDuplicateResult(domUrl)) continue;
            // GIFs liegen bereits als MP4 vor; direkte HLS-Playlists sind
            // Quellen, keine Poster. Nur echte Video-Poster auflösen.
            var needsResolve = !!domId && domUrl.indexOf('.mp4') === -1 &&
                domUrl.indexOf('tweet_video/') === -1 && !hlsUrl(domUrl);
            if (needsResolve && directIds[domId]) continue;
            var pendingDuplicate = false;
            for (var q = 0; q < pending.length; q++) {
                if (sameMedia(domUrl, pending[q].url)) { pendingDuplicate = true; break; }
            }
            if (pendingDuplicate) continue;
            pending.push({ url: domUrl, id: needsResolve ? domId : null });
            if (needsResolve && resolveIds.indexOf(domId) === -1) resolveIds.push(domId);
        }

        var resolved = resolveIds.length ? await resolvePosterVideoUrls(tweet, resolveIds, signal) : {};
        ensureNotCancelled(signal);
        for (var p = 0; p < pending.length; p++) {
            var item = pending[p];
            var hit = item.id ? resolved[item.id] : null;
            if (hit) {
                var hitItem = { url: (typeof hit === 'object') ? hit.url : hit, ext: 'mp4' };
                if (hit && typeof hit === 'object') {
                    if (hit.audioUrl) hitItem.audioUrl = hit.audioUrl;
                    if (hit.missingAudio) hitItem.missingAudio = true;
                    if (hit.silent) hitItem.silent = true;
                }
                pushUnique(hitItem);
            } else if (hlsUrl(item.url)) {
                // HLS-Playlist aus dem DOM ist eine Videoquelle (fMP4 -> mp4),
                // kein Bild. extFromUrl wuerde hier sonst faelschlich jpg liefern.
                pushUnique({ url: item.url, ext: 'mp4', hls: true });
            } else if (item.id) {
                // Unaufgeloester Videoposter: nicht still ueberspringen,
                // sondern als fehlendes Medium melden (onDownloadClick zaehlt
                // unresolved als Fehler und meldet ihn sichtbar).
                unresolved.push({ id: item.id, url: item.url, reason: 'Videoquelle nicht auflösbar' });
            } else if (!isVideoPosterUrl(item.url)) {
                pushUnique({ url: item.url, ext: extFromUrl(item.url) });
            }
        }
        Object.defineProperty(result, 'unresolved', { value: unresolved, enumerable: false });
        return result;
    }
