    // ============================ Metadaten (Dateiname) ====================

    function getHandle(tweet) {
        // Neues X-Web-DOM: Relay-Fragment liefert den Autor des Artikels
        // unabhaengig von Link-Reihenfolge, Repost-Hinweis oder Zitat-Badge.
        var reactInfo = reactTweetInfo(tweet);
        if (reactInfo && reactInfo.conflict) return 'unknown';
        if (reactInfo && reactInfo.handle) return reactInfo.handle;
        // Bevorzugt den Tweet, in dem das Medien-Element liegt: bei
        // eingebetteten Tweets gehört der Dateiname zu deren Autor (getTweetId
        // liefert ebenfalls die ID des eingebetteten Tweets). Ein closest() auf
        // div[data-testid="User-Name"] greift nicht — dort liegen keine Medien.
        var mediaEl = findMediaElement(tweet);
        var mediaArticle = mediaEl ? resolveTweetContainer(mediaEl) : null;
        var scope = (mediaArticle && mediaArticle !== tweet) ? mediaArticle : tweet;
        var userLink = scope.querySelector('div[data-testid="User-Name"] a[href^="/"]');
        var href = userLink ? (userLink.getAttribute('href') || '') : '';
        var m = href.match(/^\/([^/?#]+)/);
        if (m) return m[1];
        // Neues X-DOM: Der Handle steht eindeutig im Status-Link der eigenen
        // Tweet-ID (/handle/status/<id>). Reine Profil-Links sind hier nicht
        // verlaesslich: Der Repost-Hinweis (/reposter) steht vor dem Tweet,
        // der Avatar des Antwortformulars (/eigener_account) im selben
        // <article>, und Zitate koennen weitere Profil-Links beisteuern.
        var ownId = getTweetId(scope);
        if (ownId) {
            var ownLinks = ownStatusLinks(scope);
            for (var oi = 0; oi < ownLinks.length; oi++) {
                if (ownLinks[oi].getAttribute('aria-hidden') === 'true') continue;
                var oh = ownLinks[oi].getAttribute('href') || '';
                var om = oh.match(/^(?:(?:https?:)?\/\/(?:www\.)?(?:x|twitter)\.com)?\/([^/?#]+)\/status\/(\d+)/i);
                if (om && om[2] === String(ownId)) return om[1];
            }
        }
        // Fallback: erster reiner Profil-Link (/handle), bevorzugt mit Avatar
        // und ohne Antwortformular.
        var author = authorHandleOf(scope);
        if (author) return author;
        // Fallback: erster Status-Link, der kein Zitat-Badge mit Avatar ist.
        var statusLinks = scope.querySelectorAll('a[href*="/status/"]');
        for (var s = 0; s < statusLinks.length; s++) {
            if (statusLinks[s].querySelector && statusLinks[s].querySelector('img[src*="profile_images"]')) continue;
            var statusHref = statusLinks[s].getAttribute('href') || '';
            // Manche Status-Links sind absolut (https://x.com/handle/status/...).
            var statusMatch = statusHref.match(/^(?:(?:https?:)?\/\/(?:www\.)?(?:x|twitter)\.com)?\/([^/?#]+)\/status\/\d+/i);
            if (statusMatch) return statusMatch[1];
        }
        // Eingebettete Tweets haben oft keinen Status-<a>-Link; der Container
        // traegt /handle/status/<id> in data-href.
        var dataHrefEl = scope.closest ? scope.closest('[data-href]') : null;
        var dataHref = dataHrefEl ? (dataHrefEl.getAttribute('data-href') || '') : '';
        var dataMatch = dataHref.match(/^\/([^/?#]+)\/status\/\d+/);
        return dataMatch ? dataMatch[1] : 'unknown';
    }

    /**
     * Sammelt alle vorhandenen numerischen Identitaetssignale eines Tweet-
     * Objekts (Relay-permalink, Permalink-Href, __id, direkte ID-Felder).
     * Widersprechen sie sich, ist keine eindeutige Zuordnung moeglich.
     */
    function tweetIdentitySignals(t) {
        var ids = [];
        var hrefHandle = null, hrefId = null;
        function addId(value) {
            if (value === null || value === undefined) return;
            var text = String(value);
            if (!/^\d+$/.test(text)) return;
            if (ids.indexOf(text) === -1) ids.push(text);
        }
        if (!t || typeof t !== 'object') return { ids: ids, hrefHandle: null, hrefId: null };
        var perm = t.permalink || {};
        addId(perm.restId);
        var href = String(perm.href || perm.canonicalUrl || '');
        var hm = href.match(/(?:^|\/)([A-Za-z0-9_]+)\/status\/(\d+)/);
        if (hm) { hrefHandle = hm[1]; hrefId = hm[2]; addId(hrefId); }
        if (typeof t.__id === 'string' && t.__id) {
            try {
                if (typeof atob === 'function') {
                    var dm = atob(t.__id).match(/^Tweet:(\d+)$/);
                    if (dm) addId(dm[1]);
                }
            } catch (e) {}
        }
        addId(t.rest_id);
        addId(t.id_str);
        if (t.legacy && typeof t.legacy === 'object') addId(t.legacy.id_str);
        return { ids: ids, hrefHandle: hrefHandle, hrefId: hrefId };
    }

    /**
     * Liest Tweet-ID und Autor aus dem X-Web-Relay-Fragment am Artikel
     * (memoizedProps.tweet). Das permalink-Fragment traegt restId und href
     * (/handle/status/<id>), __id ist base64 "Tweet:<id>". Widerspruechliche
     * Signale werden nicht geraten, sondern als conflict markiert.
     */
    function reactTweetInfo(tweet) {
        if (!tweet || typeof tweet !== 'object') return null;
        try {
            var key = Object.keys(tweet).filter(function (k) { return k.indexOf('__reactFiber$') === 0; })[0];
            var fiber = key && tweet[key];
            for (var depth = 0; fiber && depth < 35; depth++, fiber = fiber.return) {
                var props = fiber.memoizedProps;
                var t = props && props.tweet;
                if (!t || typeof t !== 'object') continue;
                var info = tweetIdentitySignals(t);
                if (info.ids.length > 1) return { id: null, handle: null, conflict: true };
                if (!info.ids.length) continue;
                var id = info.ids[0];
                return { id: id, handle: (info.hrefId === id) ? info.hrefHandle : null };
            }
        } catch (e) { /* X kann die internen Props aendern: regulaerer Fallback. */ }
        return null;
    }

    /**
     * Status-Links, die direkt zum Artikel gehoeren. Links in eingebetteten
     * Artikeln (zitierte Tweets) wuerden sonst mitgezaehlt und koennten die
     * Mehrheits-ID des eigenen Tweets verschieben.
     */
    function ownStatusLinks(tweet) {
        var all = tweet.querySelectorAll('a[href*="/status/"]');
        var out = [];
        for (var i = 0; i < all.length; i++) {
            var owner = all[i].closest ? resolveTweetContainer(all[i]) : null;
            if (owner && owner !== tweet) continue;
            out.push(all[i]);
        }
        return out;
    }

    /**
     * Autor-Handle eines Artikels ueber reine Profil-Links (/handle).
     * Fallback fuer Faelle ohne Status-Link: Antwortformulare sind kein Tweet-
     * Inhalt und werden uebersprungen; ein Profil-Link mit Avatar (Tweet-Avatar)
     * hat Vorrang vor einem avatarfreien Link (z. B. Repost-Hinweis).
     */
    function authorHandleOf(tweet) {
        if (!tweet || !tweet.querySelectorAll) return null;
        var links = tweet.querySelectorAll('a[href]');
        var firstWithoutAvatar = null;
        for (var i = 0; i < links.length; i++) {
            if (links[i].closest && links[i].closest('form, [data-composer]')) continue;
            var href = links[i].getAttribute('href') || '';
            var m = href.match(/^\/([A-Za-z0-9_]+)\/?$/);
            if (!m) continue;
            if (/^(home|explore|notifications|messages|i|search|settings|compose|login|signup|tos|privacy|about|download|jobs)$/i.test(m[1])) continue;
            if (links[i].querySelector && links[i].querySelector('img[src*="profile_images"]')) return m[1];
            if (!firstWithoutAvatar) firstWithoutAvatar = m[1];
        }
        return firstWithoutAvatar;
    }

    function getTweetId(tweet) {
        // Struktur-Wrapper innerhalb eines anderen Tweets sind keine eigene
        // Identitaet; insbesondere darf ein data-href des aeusseren Artikels
        // nicht auf den Innenwrapper durchschlagen.
        if (typeof resolveTweetContainer === 'function') {
            var resolvedOwner = resolveTweetContainer(tweet);
            if (resolvedOwner && resolvedOwner !== tweet) return null;
        }
        // 0) Neues X-Web-DOM: Relay-Fragment (permalink.restId / __id) ist die
        //    eindeutige Identitaet des Artikel-Tweets.
        var reactInfo = reactTweetInfo(tweet);
        if (reactInfo && reactInfo.conflict) return null;
        if (reactInfo && reactInfo.id) return reactInfo.id;
        // 0) Medien-Element: dessen /status/-Link gehört zum Medien-Tweet.
        //    Wichtig bei eingebetteten Tweets (Quoted-/Link-Cards auf Detail-
        //    seiten), wo der erste Zeitstempel den ÄUSSEREN Tweet liefert und
        //    sonst der falsche Tweet (bzw. nur dessen erstes Medium) geladen
        //    würde.
        var mediaEl = findMediaElement(tweet);
        if (mediaEl) {
            var mediaLink = mediaEl.closest('a[href*="/status/"]');
            var mm0 = mediaLink ? (mediaLink.getAttribute('href') || '').match(/\/status\/(\d+)/) : null;
            if (mm0) return mm0[1];
        }

        // 0b) Neues X-DOM: data-href am umgebenden role="article"-Container.
        var hostHref = tweet.closest ? tweet.closest('[data-href]') : null;
        var hostMatch = hostHref ? (hostHref.getAttribute('data-href') || '').match(/\/status\/(\d+)/) : null;
        if (hostMatch) return hostMatch[1];

        // 1) Zeitstempel-Link: zeigt garantiert auf die Haupt-Tweet-ID
        var timeEl = tweet.querySelector('time');
        var timeLink = timeEl ? timeEl.closest('a[href*="/status/"]') : null;
        var m = timeLink ? (timeLink.getAttribute('href') || '').match(/\/status\/(\d+)/) : null;
        if (m) return m[1];

        // 2) Eigene ID: Mehrheit ueber die sichtbaren Status-Links des eigenen
        //    Artikels. aria-hidden-Overlays (Selbst-Zitat) und Zitat-Badges mit
        //    Avatar werden uebersprungen. Der Handle taugt hier nicht als
        //    Filter: Im Repost-Hinweis steht der Reposter vor dem Autor, im
        //    selben <article> liegt der Avatar des Antwortformulars.
        //    Eigener Datums-Link + Analytics + Quotes tragen die eigene ID;
        //    bei Gleichstand gewinnt der letzte Link (Datum nach dem Zitat).
        var links = tweet.querySelectorAll('a[href*="/status/"]');
        var ownLinks = ownStatusLinks(tweet);
        var idCounts = {}, idLast = {}, idOrder = [];
        for (var a = 0; a < ownLinks.length; a++) {
            if (ownLinks[a].getAttribute('aria-hidden') === 'true') continue;
            if (ownLinks[a].querySelector && ownLinks[a].querySelector('img[src*="profile_images"]')) continue;
            var ah = ownLinks[a].getAttribute('href') || '';
            var am = ah.match(/^(?:(?:https?:)?\/\/(?:www\.)?(?:x|twitter)\.com)?\/([^/?#]+)\/status\/(\d+)/i);
            if (!am) continue;
            var aid = am[2];
            if (!idCounts[aid]) { idCounts[aid] = 0; idOrder.push(aid); }
            idCounts[aid]++;
            idLast[aid] = a;
        }
        var bestId = null;
        for (var oi = 0; oi < idOrder.length; oi++) {
            var cid = idOrder[oi];
            if (bestId === null || idCounts[cid] > idCounts[bestId] ||
                (idCounts[cid] === idCounts[bestId] && idLast[cid] > idLast[bestId])) bestId = cid;
        }
        if (bestId) return bestId;
        // 2b) Bevorzugt saubere Links; aria-hidden-Overlays und Zitat-Badge-
        //     Links (Avatar im Link) werden uebersprungen.
        for (var i = 0; i < links.length; i++) {
            if (links[i].getAttribute('aria-hidden') === 'true') continue;
            if (links[i].querySelector && links[i].querySelector('img[src*="profile_images"]')) continue;
            var h = links[i].getAttribute('href') || '';
            if (!/\/status\/\d+\/(photo|video|analytics)/.test(h)) {
                var mm = h.match(/\/status\/(\d+)/);
                if (mm) return mm[1];
            }
        }
        // 3) Letzter Fallback: irgendein sichtbarer /status/-Link ohne Zitat-Badge.
        for (var j = 0; j < links.length; j++) {
            if (links[j].getAttribute('aria-hidden') === 'true') continue;
            if (links[j].querySelector && links[j].querySelector('img[src*="profile_images"]')) continue;
            var mm2 = (links[j].getAttribute('href') || '').match(/\/status\/(\d+)/);
            if (mm2) return mm2[1];
        }
        // Keine erfundene Ersatz-ID (frueher Date.now()): ohne belastbares
        // Signal wird der Tweet kontrolliert abgelehnt.
        return null;
    }

    /**
     * Sucht den aktuellen, verbundenen Artikel zu einer Tweet-ID. X kann
     * Artikel waehrend eines nativen Speichern-Dialogs oder beim Nachladen
     * neu rendern; der beim Klick uebergebene Knoten ist dann abgehaengt und
     * seine Medien sind isConnected=false.
     */
    function findConnectedTweetById(tweetId) {
        if (!tweetId || typeof document === 'undefined' || !document.querySelectorAll) return null;
        var wanted = String(tweetId);
        var all = typeof queryTweetContainers === 'function' ? queryTweetContainers(document) :
            document.querySelectorAll(CONFIG.tweetSelector);
        var fallback = null;
        for (var i = 0; i < all.length; i++) {
            var el = all[i];
            if (!el || !el.querySelectorAll || !el.isConnected) continue;
            var id = null;
            try { id = getTweetId(el); } catch (e) { id = null; }
            if (String(id) !== wanted) continue;
            if (findMediaElement(el)) return el;
            if (!fallback) fallback = el;
        }
        return fallback;
    }

    function sanitizeFilenamePart(str) {
        var value = String(str).replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '_')
            .replace(/[ .]+$/g, '').trim();
        if (!value) value = 'download';
        var dot = value.lastIndexOf('.');
        var stem = dot > 0 ? value.slice(0, dot) : value;
        var suffix = dot > 0 ? value.slice(dot) : '';
        if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(stem)) stem = '_' + stem;
        var maxLength = 180;
        if (stem.length + suffix.length > maxLength) {
            stem = stem.slice(0, Math.max(1, maxLength - suffix.length)).replace(/[ .]+$/g, '');
        }
        return (stem || 'download') + suffix;
    }

    function extFromUrl(url) {
        if (/[?&]format=gif/i.test(url)) return 'gif';
        var extMatch = url.match(/\.(mp4|gif|webp|png|jpe?g)(\?|#|$)/i);
        if (extMatch) return extMatch[1].toLowerCase() === 'jpeg' ? 'jpg' : extMatch[1].toLowerCase();
        var fmtMatch = url.match(/[?&]format=([a-z0-9]+)/i);
        if (fmtMatch) return fmtMatch[1].toLowerCase();
        return 'jpg';
    }

    /**
     * Extrahiert die Media-ID aus einer X.com-Medien-URL (amplify_video,
     * ext_tw_video, tweet_video ...). Dient der Deduplizierung: Ein Poster,
     * dessen Video die API bereits liefert, wird nicht doppelt geladen.
     */
    function mediaIdOf(url) {
        var m = String(url).match(/(?:amplify_video|ext_tw_video|tweet_video)[^/]*\/([A-Za-z0-9_-]+)/);
        return m ? m[1] : null;
    }
