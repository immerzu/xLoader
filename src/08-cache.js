    // ============================ Prefetch-Cache ===========================

    // Cache: tweetId -> { items: [{url, ext}], fetchedAt: number }
    var mediaCache = new Map();
    // Tweet-IDs, für die bereits ein Prefetch geplant/gestartet wurde
    var prefetchSeen = new Set();
    var prefetchSeenAt = new Map();
    // Fehlversuche pro Tweet-ID (max. MAX_PREFETCH_RETRIES, dann aufgeben)
    var prefetchRetries = new Map();
    var prefetchQueue = [];
    var prefetchRetryTimers = new Map();
    var cacheGeneration = 0;
    var activePrefetches = 0;
    var MAX_PREFETCH_RETRIES = 2;
    var PREFETCH_RETRY_DELAY_MS = 10000;

    function pruneMediaState() {
        var now = Date.now();
        mediaCache.forEach(function (entry, id) {
            if (!entry || now - entry.fetchedAt > CONFIG.cacheTtlMs) mediaCache.delete(id);
        });
        while (mediaCache.size > CONFIG.maxCacheEntries) mediaCache.delete(mediaCache.keys().next().value);
        prefetchSeen.forEach(function (id) {
            var seenAt = prefetchSeenAt.get(id) || 0;
            if (now - seenAt > CONFIG.cacheTtlMs) {
                prefetchSeen.delete(id);
                prefetchSeenAt.delete(id);
            }
        });
        while (prefetchSeen.size > CONFIG.maxPrefetchSeenEntries) {
            var oldest = prefetchSeen.values().next().value;
            prefetchSeen.delete(oldest);
            prefetchSeenAt.delete(oldest);
        }
    }
    function setCachedItems(tweetId, items) {
        pruneMediaState();
        mediaCache.delete(tweetId);
        mediaCache.set(tweetId, { items: items, fetchedAt: Date.now() });
        pruneMediaState();
    }
    function markPrefetchSeen(tweetId) {
        prefetchSeen.delete(tweetId);
        prefetchSeen.add(tweetId);
        prefetchSeenAt.set(tweetId, Date.now());
        pruneMediaState();
    }
    function queuePrefetch(tweetId, generation) {
        if (prefetchQueue.length >= CONFIG.maxPrefetchQueue) return false;
        markPrefetchSeen(tweetId);
        prefetchQueue.push({ tweetId: tweetId, generation: generation });
        drainPrefetchQueue();
        return true;
    }

    /**
     * Liefert gecachte Medien-Items für eine Tweet-ID oder null.
     * Abgelaufene Einträge (TTL 5 min) werden dabei entfernt.
     */
    function getCachedItems(tweetId) {
        pruneMediaState();
        var entry = mediaCache.get(tweetId);
        if (!entry) return null;
        mediaCache.delete(tweetId);
        mediaCache.set(tweetId, entry);
        return entry.items;
    }

    /**
     * Plant einen Hintergrund-Prefetch für einen Tweet. Nicht blockierend;
     * maximal CONFIG.maxParallelPrefetch parallele API-Calls (Queue).
     * 401/429/leere Antworten werden still verworfen — der Klick lädt dann
     * live nach (Live-Token-Retry ist bewusst nur dem Klick vorbehalten).
     */
    function schedulePrefetch(tweet) {
        if (!tweet || !tweet.isConnected) return;
        var tweetId = getTweetId(tweet);
        if (!tweetId || getCachedItems(tweetId) !== null || prefetchSeen.has(tweetId)) return;
        // Tweet im Retry-Cooldown (z. B. nach 429) nicht sofort neu starten —
        // der geplante Retry übernimmt das nach PREFETCH_RETRY_DELAY_MS.
        if (prefetchRetries.has(tweetId)) return;
        queuePrefetch(tweetId, cacheGeneration);
    }

    async function prefetch(tweetId, generation) {
        generation = generation == null ? cacheGeneration : generation;
        activePrefetches++;
        try {
            if (generation !== cacheGeneration) return;
            var data = await fetchTweetData(tweetId);
            if (generation !== cacheGeneration) return;
            var parsed = parseApiData(data, tweetId);
            if (parsed.media && parsed.media.length) {
                setCachedItems(tweetId, parsed.media);
                prefetchRetries.delete(tweetId);
                // Freigeben, sobald der Cache den Tweet abdeckt: Nach Ablauf der
                // TTL (5 min) und erneutem Sichtbarwerden darf wieder vorgeladen
                // werden — der Cache-Guard verhindert Doppel-Prefetches vorher.
                prefetchSeen.delete(tweetId);
                prefetchSeenAt.delete(tweetId);
                log.info('Prefetch abgeschlossen für Tweet ' + tweetId +
                    ' (' + parsed.media.length + ' Medium/Medien).');
            } else {
                failPrefetch(tweetId, 'leere Medien-Antwort', null, generation);
            }
        } catch (err) {
            if (generation === cacheGeneration) failPrefetch(tweetId, err.message, err.status, generation);
        } finally {
            activePrefetches--;
            drainPrefetchQueue();
        }
    }

    /**
     * Behandelt einen fehlgeschlagenen Prefetch.
     * Auth- und Rate-Limit-Fehler (401/403/429) sind nicht transient: ein Retry
     * nach 10 s scheitert am selben Token bzw. verschärft das Limit — der Klick
     * lädt in diesen Fällen live nach (dort greift der Live-Token-Retry).
     * Netzwerk-/Timeout-/Parse-Fehler und leere Antworten werden bis zu
     * MAX_PREFETCH_RETRIES Mal mit PREFETCH_RETRY_DELAY_MS Cooldown wiederholt.
     */
    function failPrefetch(tweetId, reason, status, generation) {
        generation = generation == null ? cacheGeneration : generation;
        if (generation !== cacheGeneration) return;
        // 404 (abgeschalteter Endpunkt) wird durch Wiederholung ebenfalls nicht besser.
        if (status === 401 || status === 403 || status === 404 || status === 429) {
            prefetchRetries.delete(tweetId);
            prefetchSeen.delete(tweetId);
            prefetchSeenAt.delete(tweetId);
            log.warn('Prefetch für Tweet ' + tweetId + ' ohne Retry (HTTP ' + status + '): ' + reason);
            return;
        }
        var tries = (prefetchRetries.get(tweetId) || 0) + 1;
        if (tries >= MAX_PREFETCH_RETRIES) {
            prefetchRetries.delete(tweetId);
            prefetchSeen.delete(tweetId);
            prefetchSeenAt.delete(tweetId);
            log.warn('Prefetch für Tweet ' + tweetId + ' endgültig aufgegeben: ' + reason);
            return;
        }
        prefetchRetries.set(tweetId, tries);
        prefetchSeen.delete(tweetId); // Retry erlauben
        prefetchSeenAt.delete(tweetId);
        var oldTimer = prefetchRetryTimers.get(tweetId);
        if (oldTimer) clearTimeout(oldTimer);
        var timer = setTimeout(function () {
            prefetchRetryTimers.delete(tweetId);
            if (generation !== cacheGeneration) return;
            if (prefetchSeen.has(tweetId) || getCachedItems(tweetId) !== null) return;
            log.info('Prefetch-Retry (' + tries + '/' + MAX_PREFETCH_RETRIES + ') für Tweet ' + tweetId);
            queuePrefetch(tweetId, generation);
        }, PREFETCH_RETRY_DELAY_MS);
        prefetchRetryTimers.set(tweetId, timer);
    }

    function drainPrefetchQueue() {
        while (activePrefetches < CONFIG.maxParallelPrefetch && prefetchQueue.length) {
            var job = prefetchQueue.shift();
            if (!job || job.generation !== cacheGeneration) continue;
            prefetch(job.tweetId, job.generation); // fire-and-forget
        }
    }
