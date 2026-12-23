    // ============================ X-API (Video-/GIF-URLs) =================

    function getCookies() {
        var cookies = {};
        document.cookie.split(';').forEach(function (item) {
            var idx = item.indexOf('=');
            if (idx > -1) {
                var key = item.slice(0, idx).trim();
                var value = item.slice(idx + 1).trim();
                cookies[key] = value;
            }
        });
        return cookies;
    }

    function gmTextRequest(url, headers, signal, label) {
        ensureNotCancelled(signal);
        return new Promise(function (resolve, reject) {
            var handle = null, settled = false, cleanupAbort = function () {};
            function finish(err, value) {
                if (settled) return;
                settled = true;
                cleanupAbort();
                if (err) reject(err); else resolve(value);
            }
            function abortRequest() {
                try { if (handle && typeof handle.abort === 'function') handle.abort(); } catch (_) {}
                finish(downloadAbortError());
            }
            cleanupAbort = onDownloadAbort(signal, abortRequest);
            if (signal && signal.aborted) { abortRequest(); return; }
            try {
                handle = GM_xmlhttpRequest({
                    method: 'GET', url: url, headers: headers || {}, timeout: CONFIG.requestTimeoutMs,
                    onload: function (res) {
                        if (signal && signal.aborted) { abortRequest(); return; }
                        if (res.status === 200) finish(null, res.responseText);
                        else {
                            var err = new Error(label + ' HTTP ' + res.status);
                            err.status = res.status;
                            finish(err);
                        }
                    },
                    onerror: function () { finish(new Error(label + ' Netzwerk-/CORS-Fehler')); },
                    ontimeout: function () { finish(new Error(label + ' Timeout')); },
                    onabort: function () { finish(signal && signal.aborted ? downloadAbortError() : new Error(label + ' abgebrochen')); }
                });
                if (signal && signal.aborted) abortRequest();
            } catch (e) { finish(new Error(label + ': Aufruf gescheitert')); }
        });
    }

    var liveToken = getCachedLiveToken();

    function getCachedLiveToken() {
        try {
            var raw = localStorage.getItem(CONFIG.api.localStorageKey);
            if (!raw) {
                // Migration vom alten Key (downloadhilfe-live-token)
                var legacy = localStorage.getItem('downloadhilfe-live-token');
                if (legacy) {
                    localStorage.setItem(CONFIG.api.localStorageKey, legacy);
                    raw = legacy;
                }
            }
            if (!raw) return null;
            var cached = JSON.parse(raw);
            if (!cached || !cached.token || !cached.ts) return null;
            if (Date.now() - cached.ts > CONFIG.api.liveTokenTtlMs) return null;
            return cached.token;
        } catch (e) {
            return null;
        }
    }

    function cacheLiveToken(token) {
        try {
            localStorage.setItem(CONFIG.api.localStorageKey, JSON.stringify({
                token: token,
                ts: Date.now()
            }));
        } catch (e) { /* ignore */ }
    }

    /**
     * Lädt die Tweet-Daten von der X-API via GM_xmlhttpRequest. Header:
     * Bearer-Token (Guest oder Live), x-csrf-token aus Cookie ct0,
     * x-twitter-active-user, ggf. x-guest-token.
     */
    async function fetchTweetData(statusId, signal) {
        // Neues X-Web-Frontend (Dez 2026): conversation.json ist abgeschaltet
        // (HTTP 404, code 34) und main.js (Quelle des Live-Bearers) ebenfalls.
        // Die öffentliche Syndication-Antwort liefert dieselben mediaDetails
        // anhand der Status-ID und braucht keinen Bearer. Die alte API bleibt
        // als Legacy-Fallback erhalten.
        try {
            var syndicated = await fetchSyndicationData(statusId, signal);
            ensureNotCancelled(signal);
            if (parseApiData(syndicated, statusId).media.length) return syndicated;
        } catch (syndicationErr) {
            ensureNotCancelled(signal);
            log.warn('Syndication-Metadaten nicht verfügbar: ' + syndicationErr.message);
        }

        var url = CONFIG.api.endpoint(statusId);
        var cookies = getCookies();
        var headers = {
            authorization: 'Bearer ' + (liveToken || CONFIG.api.guestBearer),
            'x-twitter-active-user': 'yes',
            'x-twitter-client-language': cookies.lang || 'en',
            'x-csrf-token': cookies.ct0 || ''
        };
        if (cookies.gt) {
            headers['x-guest-token'] = cookies.gt;
        }

        var text = await gmTextRequest(url, headers, signal, 'API');
        ensureNotCancelled(signal);
        try { return JSON.parse(text); }
        catch (e) { throw new Error('API JSON-Parse-Fehler'); }
    }

    /**
     * Sammelt alle Tweet-Objekte (id -> Tweet) aus einer API-Antwort,
     * rekursiv mit Besuchs-Guard.
     */
    function collectTweetObjects(json) {
        var map = new Map();
        var seen = new WeakSet();
        (function walk(obj) {
            if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
            seen.add(obj);
            if (Array.isArray(obj)) {
                for (var i = 0; i < obj.length; i++) walk(obj[i]);
                return;
            }
            var id = obj.rest_id || obj.id_str || obj.id ||
                (obj.legacy && obj.legacy.id_str) || null;
            if (id && (obj.extended_entities || obj.entities || obj.mediaDetails || obj.media_details || obj.full_text || obj.text ||
                obj.card || obj.quoted_tweet || obj.quoted_status_result ||
                (obj.legacy && (obj.legacy.extended_entities || obj.legacy.card)))) {
                var prior = map.get(String(id));
                // Ein späteres abgespecktes Objekt darf die vollständigere
                // Tweet-/Card-Repräsentation nicht überschreiben.
                if (!prior || apiMediaFromTweet(obj).length > apiMediaFromTweet(prior).length) {
                    map.set(String(id), obj);
                }
            }
            for (var key in obj) {
                var v = obj[key];
                if (v && typeof v === 'object') walk(v);
            }
        })(json);
        return map;
    }

    /**
     * Extrahiert Medien aus einem Tweet-Objekt:
     *  - photo:          media_url_https mit name=orig (höchste Auflösung)
     *  - video/animated_gif: MP4-Variante mit höchster Bitrate
     * GIFs sind MP4-Streams und werden wie Videos mit .mp4 benannt.
     */
    // Player-Card-Bindings werden von X sowohl als Liste mit {key,value}
    // als auch als Objekt mit direkten keys geliefert (manchmal unter legacy).
    function cardBinding(card, name) {
        var values = card && (card.binding_values || (card.legacy && card.legacy.binding_values));
        if (!values) return null;
        var raw = null;
        if (Array.isArray(values)) {
            for (var i = 0; i < values.length; i++) {
                if (values[i] && values[i].key === name) { raw = values[i].value; break; }
            }
        } else {
            raw = values[name];
        }
        if (typeof raw === 'string') return raw;
        if (!raw || typeof raw !== 'object') return null;
        return typeof raw.string_value === 'string' ? raw.string_value :
            (raw.value && typeof raw.value.string_value === 'string' ? raw.value.string_value : null);
    }

    function broadcastIdOf(url) {
        if (!url || typeof url !== 'string') return null;
        try {
            var parsed = new URL(url, location.origin);
            if (!['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'].includes(parsed.hostname)) return null;
            var match = parsed.pathname.match(/^\/i\/broadcasts\/([A-Za-z0-9]+)(?:\/|$)/);
            return match ? match[1] : null;
        } catch (e) { return null; }
    }
    function broadcastItem(id) {
        return { url: 'https://x.com/i/broadcasts/' + id, ext: 'ts', broadcastId: id };
    }
    function broadcastFromDom(tweet) {
        var anchors = tweet.querySelectorAll('a[href*="/i/broadcasts/"]');
        for (var i = 0; i < anchors.length; i++) {
            var anchorOwner = typeof resolveTweetContainer === 'function' ? resolveTweetContainer(anchors[i]) :
                (anchors[i].closest ? anchors[i].closest(CONFIG.tweetSelector) : null);
            if (anchorOwner !== tweet) continue;
            var id = broadcastIdOf(anchors[i].href || anchors[i].getAttribute('href'));
            if (id) return broadcastItem(id);
        }
        return null;
    }
    async function gmBroadcastJson(url, signal) {
        var cookies = getCookies();
        var headers = {authorization: 'Bearer ' + (liveToken || CONFIG.api.guestBearer),
            'x-twitter-active-user': 'yes', 'x-csrf-token': cookies.ct0 || '',
            'x-twitter-client-language': cookies.lang || 'en'};
        if (cookies.gt) headers['x-guest-token'] = cookies.gt;
        var text = await gmTextRequest(url, headers, signal, 'Broadcast API');
        ensureNotCancelled(signal);
        try { return JSON.parse(text); }
        catch (e) { throw new Error('Broadcast: Antwort unlesbar'); }
    }
    async function broadcastPlaybackUrl(id, signal) {
        // X-Broadcast-Aufloesung: Broadcast-ID -> media_key -> Replay-Manifest.
        log.info('Lade Broadcast-Metadaten (ID: ' + id + ')');
        var show = await gmBroadcastJson(location.origin + '/i/api/1.1/broadcasts/show.json?ids=' + encodeURIComponent(id), signal);
        ensureNotCancelled(signal);
        var entry = show.broadcasts && show.broadcasts[id];
        var mediaKey = entry && entry.media_key;
        if (!mediaKey) throw new Error('Broadcast: media_key nicht verfuegbar');
        log.info('Broadcast-Medienschluessel gefunden; lade Replay-Adresse.');
        var data = await gmBroadcastJson(location.origin + '/i/api/1.1/live_video_stream/status/' +
            encodeURIComponent(mediaKey) + '?client=web&use_syndication_guest_id=false&cookie_set_host=x.com', signal);
        ensureNotCancelled(signal);
        var source = data.source || {};
        var candidates = [source.noRedirectPlaybackUrl, source.location, source.url];
        for (var i = 0; i < candidates.length; i++) {
            var raw = candidates[i];
            if (!raw) continue;
            if (hlsUrl(raw)) { log.info('Replay-CDN: ' + new URL(raw).hostname); return raw; }
            try {
                // X kann die eigentliche CDN-URL in einem erlaubten Redirect-Link kapseln.
                var wrapped = new URL(raw);
                if (['x.com', 'twitter.com'].includes(wrapped.hostname)) {
                    var nested = wrapped.searchParams.get('url');
                    if (nested && hlsUrl(nested)) { log.info('Replay-CDN: ' + new URL(nested).hostname); return nested; }
                }
            } catch (e) { /* naechster Kandidat */ }
        }
        throw new Error('Broadcast: keine zulaessige Replay-Playlist erhalten');
    }

    function cardMediaFromTweet(tweetObj) {
        var found = [];
        var card = tweetObj.card || (tweetObj.legacy && tweetObj.legacy.card);
        if (!card || typeof card !== 'object') {
            var tweetUrls = (tweetObj.legacy || tweetObj).entities;
            var expanded = tweetUrls && tweetUrls.urls;
            if (Array.isArray(expanded)) {
                expanded.forEach(function (u) {
                    var id = broadcastIdOf(u.expanded_url || u.url);
                    if (id && !found.some(function (f) { return f.broadcastId === id; })) found.push(broadcastItem(id));
                });
            }
            return found;
        }
        var broadcastId = broadcastIdOf(cardBinding(card, 'broadcast_url')) ||
            broadcastIdOf(cardBinding(card, 'player_url')) ||
            broadcastIdOf(cardBinding(card, 'url')) || broadcastIdOf(card.url);
        var ent = (tweetObj.legacy || tweetObj).entities;
        var links = ent && ent.urls;
        if (!broadcastId && Array.isArray(links)) {
            for (var li = 0; li < links.length; li++) {
                broadcastId = broadcastIdOf(links[li].expanded_url || links[li].url);
                if (broadcastId) break;
            }
        }
        if (broadcastId && (/(?:^|:)broadcast$/.test(card.name || '') ||
            (links && links.some && links.some(function (v) { return broadcastIdOf(v.expanded_url) === broadcastId; })))) {
            // Broadcast und dessen generischer Player-Link sind dieselbe Aufnahme.
            found.push(broadcastItem(broadcastId));
            return found;
        }

        function addVideoInfo(entry) {
            if (!entry || !entry.video_info || !Array.isArray(entry.video_info.variants)) return;
            var best = null, playlist = null;
            for (var i = 0; i < entry.video_info.variants.length; i++) {
                var v = entry.video_info.variants[i];
                if (!v || !v.url) continue;
                if (v.content_type === 'video/mp4' && isProgressiveVideoUrl(v.url) &&
                    (!best || (v.bitrate || 0) > (best.bitrate || 0))) best = v;
                else if (hlsUrl(v.url) && !playlist) playlist = v;
            }
            if (best || playlist) {
                var chosen = (best || playlist).url;
                var replay = !!playlist && new URL(chosen).hostname !== 'video.twimg.com';
                found.push({ url: chosen, ext: replay ? 'ts' : 'mp4', hls: !best, broadcast: replay });
            }
        }

        // Unified Cards enthalten echte media_entities (nicht nur Poster).
        var unified = cardBinding(card, 'unified_card');
        if (unified && unified.length < 1024 * 1024) {
            try {
                var data = JSON.parse(unified);
                var entities = data && data.media_entities;
                if (entities && typeof entities === 'object') {
                    Object.keys(entities).forEach(function (id) { addVideoInfo(entities[id]); });
                }
            } catch (e) { log.warn('Player-Card: unified_card nicht lesbar.'); }
        }
        // Einige Card-Antworten liefern media_entities ohne JSON-Wrapper.
        var directEntities = card.media_entities || (card.legacy && card.legacy.media_entities);
        if (directEntities && typeof directEntities === 'object') {
            Object.keys(directEntities).forEach(function (id) { addVideoInfo(directEntities[id]); });
        }
        // Player Cards können stattdessen eine direkte Videodatei nennen.
        // Manifest-/Segmentadressen werden ausdrücklich NICHT übernommen.
        var playerUrl = cardBinding(card, 'player_stream_url');
        if (playerUrl && (isProgressiveVideoUrl(playerUrl) || hlsUrl(playerUrl))) {
            var isReplay = hlsUrl(playerUrl) && new URL(playerUrl).hostname !== 'video.twimg.com';
            found.push({ url: playerUrl, ext: isReplay ? 'ts' : 'mp4', hls: hlsUrl(playerUrl), broadcast: isReplay });
        }
        return found;
    }

    function apiMediaFromTweet(tweetObj) {
        if (!tweetObj || typeof tweetObj !== 'object') return [];
        var legacy = tweetObj.legacy || tweetObj;
        var entries = [];
        var entryByIdentity = {};
        // Quellen unabhaengig sammeln: eine leere oder nur teilweise gefuellte
        // Liste (z. B. leeres extended_entities.media) darf vollstaendige
        // mediaDetails/media_details nicht verdecken. Jede Quelle durchlaeuft
        // dieselbe Allowlist; pro logischer Medienidentitaet wird die beste
        // zulaessige Variante deterministisch ausgewaehlt.
        var sources = [];
        function addSource(list) {
            if (!Array.isArray(list) || !list.length) return;
            if (sources.indexOf(list) === -1) sources.push(list);
        }
        addSource(legacy.extended_entities && legacy.extended_entities.media);
        addSource(tweetObj.extended_entities && tweetObj.extended_entities.media);
        addSource(tweetObj.mediaDetails);
        addSource(tweetObj.media_details);
        addSource(legacy.mediaDetails);
        addSource(legacy.media_details);
        addSource(legacy.entities && legacy.entities.media);
        addSource(tweetObj.entities && tweetObj.entities.media);

        function mediaIdentity(url) {
            var videoId = mediaIdOf(url);
            if (videoId) return 'video:' + videoId;
            try {
                var parsed = new URL(url);
                var pm = parsed.pathname.match(/^\/(?:media|card_img)\/([^/]+)/);
                if (pm) return 'image:' + pm[1].replace(/\.(?:jpe?g|png|webp|gif)$/i, '');
            } catch (e) {}
            return 'url:' + String(url).split('?')[0].split('#')[0];
        }
        function rankOf(item, meta) {
            var hls = !!(meta && meta.hls);
            var bitrate = Number(meta && meta.bitrate) || 0;
            var area = 0;
            var match = String(item.url).match(/\/(\d{2,5})x(\d{2,5})\//);
            if (match) area = Number(match[1]) * Number(match[2]);
            return { hls: hls, bitrate: bitrate, area: area };
        }
        function isBetter(candidate, current) {
            if (candidate.hls !== current.hls) return !candidate.hls;
            if (candidate.bitrate && current.bitrate && candidate.bitrate !== current.bitrate) {
                return candidate.bitrate > current.bitrate;
            }
            if (candidate.area !== current.area) return candidate.area > current.area;
            if (candidate.bitrate !== current.bitrate) return candidate.bitrate > current.bitrate;
            return false;
        }
        function addItem(item, meta) {
            if (!item || !item.url) return;
            var rank = rankOf(item, meta);
            var key = mediaIdentity(item.url);
            var existing = entryByIdentity[key];
            if (existing) {
                if (isBetter(rank, existing.rank)) { existing.item = item; existing.rank = rank; }
                return;
            }
            entryByIdentity[key] = { item: item, rank: rank };
            entries.push(entryByIdentity[key]);
        }

        for (var s = 0; s < sources.length; s++) {
            var source = sources[s];
            for (var i = 0; i < source.length; i++) {
                var m = source[i];
                if (!m) continue;
                var isPhoto = m.type === 'photo';
                var info = m.video_info || m.videoInfo || null;
                var isVideo = m.type === 'video' || m.type === 'animated_gif' ||
                    (!isPhoto && info && typeof info === 'object');
                if (isPhoto && m.media_url_https) {
                    var imageUrl = originalImageUrl(m.media_url_https);
                    if (imageUrl && downloadableImageUrl(imageUrl)) {
                        addItem({ url: imageUrl, ext: extFromUrl(imageUrl) || 'jpg' }, { hls: false, bitrate: 0 });
                    }
                } else if (isVideo) {
                    var variants = (info && (info.variants || [])) || [];
                    var best = null, bestBitrate = -1, playlist = null;
                    for (var j = 0; j < variants.length; j++) {
                        var v = variants[j];
                        if (!v || !v.url) continue;
                        var contentType = v.content_type || v.contentType || '';
                        var bitrate = Number(v.bitrate || v.bit_rate || 0);
                        if (contentType === 'video/mp4' && isProgressiveVideoUrl(v.url)) {
                            if (!best || bitrate > bestBitrate) { best = v; bestBitrate = bitrate; }
                        } else if (hlsUrl(v.url) && !playlist) playlist = v;
                    }
                    if (best || playlist) {
                        var chosen = best || playlist;
                        addItem({ url: chosen.url, ext: 'mp4', hls: !best },
                            { hls: !best, bitrate: best ? bestBitrate : 0 });
                    }
                }
            }
        }
        var media = entries.map(function (entry) { return entry.item; });
        // Gezielt Card-Medien ergänzen, ohne bereits vorhandene MP4 doppelt
        // herunterzuladen. Ein echtes Tweet-Video hat dabei Vorrang.
        var cardItems = cardMediaFromTweet(tweetObj);
        for (var k = 0; k < cardItems.length; k++) {
            var candidate = cardItems[k];
            var id = mediaIdOf(candidate.url);
            if (!media.some(function (item) {
                return item.url === candidate.url || (id && mediaIdOf(item.url) === id);
            })) media.push(candidate);
        }
        return media;
    }

    function unwrapTweetResult(value) {
        var seen = new Set();
        while (value && typeof value === 'object' && !seen.has(value)) {
            seen.add(value);
            if (value.legacy || value.extended_entities || value.entities || value.mediaDetails || value.media_details) return value;
            if (value.result && typeof value.result === 'object') value = value.result;
            else if (value.tweet && typeof value.tweet === 'object') value = value.tweet;
            else break;
        }
        return value && typeof value === 'object' ? value : null;
    }

    function nestedRelatedTweets(tweetObj) {
        if (!tweetObj || typeof tweetObj !== 'object') return [];
        var legacy = tweetObj.legacy || {};
        var candidates = [
            tweetObj.quoted_tweet, tweetObj.retweeted_status,
            tweetObj.quoted_status_result, tweetObj.retweeted_status_result,
            legacy.quoted_tweet, legacy.retweeted_status,
            legacy.quoted_status_result, legacy.retweeted_status_result
        ];
        var result = [];
        for (var i = 0; i < candidates.length; i++) {
            var related = unwrapTweetResult(candidates[i]);
            if (related && result.indexOf(related) === -1) result.push(related);
        }
        return result;
    }

    /**
     * Widerspruechliche Identitaetssignale in einem Tweet-Objekt erkennen.
     * Muss inhaltlich zu tweetIdentitySignals in 09-identity.js passen;
     * dieser Block wird von Einzeltests ohne Modul 09 extrahiert.
     */
    function tweetIdentityConflicted(tweetObj) {
        if (!tweetObj || typeof tweetObj !== 'object') return false;
        var ids = [];
        function addId(value) {
            if (value === null || value === undefined) return;
            var text = String(value);
            if (/^\d+$/.test(text) && ids.indexOf(text) === -1) ids.push(text);
        }
        var perm = tweetObj.permalink || {};
        addId(perm.restId);
        var href = String(perm.href || perm.canonicalUrl || '');
        var hm = href.match(/(?:^|\/)([A-Za-z0-9_]+)\/status\/(\d+)/);
        if (hm) addId(hm[2]);
        if (typeof tweetObj.__id === 'string' && tweetObj.__id) {
            try {
                if (typeof atob === 'function') {
                    var dm = atob(tweetObj.__id).match(/^Tweet:(\d+)$/);
                    if (dm) addId(dm[1]);
                }
            } catch (e) {}
        }
        addId(tweetObj.rest_id);
        addId(tweetObj.id_str);
        if (tweetObj.legacy && typeof tweetObj.legacy === 'object') addId(tweetObj.legacy.id_str);
        return ids.length > 1;
    }

    function renderedTweetMedia(tweet, statusId) {
        // Ausschließlich den Ziel-Tweet lesen, nicht dessen Nachbarn/Replies.
        // React-Metadaten sind optional; kein Eingriff in X oder dessen APIs.
        try {
            var key = Object.keys(tweet).filter(function (k) { return k.indexOf('__reactFiber$') === 0; })[0];
            var fiber = key && tweet[key];
            for (var depth = 0; fiber && depth < 30; depth++, fiber = fiber.return) {
                var value = fiber.memoizedProps && fiber.memoizedProps.tweet;
                if (!value) continue;
                if (tweetIdentityConflicted(value)) continue;
                var legacy = value.legacy || value;
                if (String(value.rest_id || legacy.id_str || legacy.id) !== String(statusId)) continue;
                var media = apiMediaFromTweet(value);
                if (media.length) return media;
            }
        } catch (e) { /* X kann die internen Props ändern: regulärer Fallback. */ }
        return [];
    }

    function originalImageUrl(src) {
        try {
            var u = new URL(src);
            if (!allowedImageUrl(u.href)) return null;
            u.searchParams.set('name', 'orig');
            return u.toString();
        } catch (e) {
            return null;
        }
    }

    /**
     * Findet den Ziel-Tweet in der API-Antwort und liefert seine Medien.
     * Fallback auf Quoted-/Retweet-Tweet, wenn der Tweet selbst keine Medien
     * hat (aber ein Quoted/Retweet existiert).
     */
    function parseApiData(data, statusId) {
        var map = collectTweetObjects(data);
        var tweet = map.get(String(statusId)) || null;
        var media = tweet ? apiMediaFromTweet(tweet) : [];

        if (!media.length && tweet) {
            var nested = nestedRelatedTweets(tweet);
            for (var n = 0; n < nested.length && !media.length; n++) {
                media = apiMediaFromTweet(nested[n]);
            }
        }

        if (!media.length && tweet) {
            var quotedSource = tweet.legacy || tweet;
            var quotedId = quotedSource.quoted_status_id_str || quotedSource.retweeted_status_id_str ||
                quotedSource.quoted_status_id || quotedSource.retweeted_status_id;
            if (quotedId) {
                var quoted = map.get(String(quotedId));
                if (quoted) media = apiMediaFromTweet(quoted);
            }
        }
        return { media: media };
    }

    /**
     * Extrahiert einen frischen Live-Bearer-Token aus den x.com-JS-Dateien
     * (Regex auf das bekannte AAAA...-Muster). Wird bei API-Auth-Fehlern
     * verwendet und in localStorage gecacht (TTL 1 h).
     */
    function fetchLiveBearerToken(signal) {
        var TOKEN_RE = CONFIG.api.liveTokenRe;

        function gmGet(url) {
            return gmTextRequest(url, {}, signal, 'Token');
        }

        return (function () {
            var scriptUrls = [];
            return gmGet(location.origin + '/').then(function (html) {
                ensureNotCancelled(signal);
                // 1) Zuerst direkt im HTML suchen — Inline-Scripts enthalten den
                //    Token oft bereits.
                var inline = TOKEN_RE.exec(html);
                if (inline && inline[1]) return inline[1];

                // 2) Externe Script-URLs aus dem HTML einsammeln (nur echte
                //    src-URLs — keine erfundenen Cache-Buster-URLs).
                var srcRe = /<script[^>]+src=["']([^"']+)["']/gi;
                var m;
                while ((m = srcRe.exec(html)) !== null) {
                    var url = m[1];
                    if (url.indexOf('//') === 0) url = 'https:' + url;
                    try {
                        var parsedScript = new URL(url, location.origin);
                        if (parsedScript.protocol !== 'https:' ||
                            !['abs.twimg.com', 'x.com', 'twitter.com'].includes(parsedScript.hostname)) continue;
                        scriptUrls.push(parsedScript.href);
                    } catch (e) { continue; }
                }

                if (!scriptUrls.length) throw new Error('keine Scripts im HTML');

                var chain = Promise.reject(new Error('keine Scripts'));
                scriptUrls.slice(0, 5).forEach(function (scriptUrl) {
                    chain = chain.catch(function () {
                        ensureNotCancelled(signal);
                        return gmGet(scriptUrl).then(function (js) {
                            ensureNotCancelled(signal);
                            var match = TOKEN_RE.exec(js);
                            if (match && match[1]) return match[1];
                            throw new Error('kein Token im geladenen Script');
                        });
                    });
                });
                return chain;
            });
        })();
    }
