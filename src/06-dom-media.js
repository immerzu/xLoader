    function isProgressiveVideoUrl(url) {
        try {
            var u = new URL(url);
            if (u.protocol !== 'https:' || u.hostname !== 'video.twimg.com') return false;
            // HLS-Initsegmente enthalten vor der Auflösung Zeitbereiche /0/0/.
            // Nur progressive MP4-Pfade (inkl. älterem /pu/vid/) und GIF-MP4.
            return /\/vid\/(?:[a-z][a-z0-9_-]*\/)?\d+x\d+\/[^/]+\.mp4$/i.test(u.pathname) ||
                /^\/tweet_video\/[^/]+\.mp4$/i.test(u.pathname);
        } catch (e) { return false; }
    }

    function isMediaUrl(url) {
        if (!url || typeof url !== 'string') return false;
        var parsed;
        try {
            parsed = new URL(url);
        } catch (e) {
            return false;
        }
        if (parsed.protocol !== 'https:') return false;
        if (parsed.hostname === 'pbs.twimg.com') return allowedImageUrl(url);
        if (parsed.hostname === 'video.twimg.com') return isProgressiveVideoUrl(url) || hlsUrl(url);
        return hlsUrl(url);
    }

    function normalizeMediaUrl(url) {
        if (!url || typeof url !== 'string') return null;
        url = url.trim();
        if (!url || url.indexOf('blob:') === 0 || url.indexOf('data:') === 0) return null;
        // GIF-Poster (tweet_video_thumb) -> echte MP4-URL ableiten (X.com-GIFs
        // sind MP4-Streams): pbs.twimg.com/tweet_video_thumb/<id>?format=jpg
        // liefert nur das Poster; video.twimg.com/tweet_video/<id>.mp4 das GIF.
        var gifMatch = url.match(/pbs\.twimg\.com\/tweet_video_thumb\/([A-Za-z0-9_-]+)/);
        if (gifMatch) {
            return 'https://video.twimg.com/tweet_video/' + gifMatch[1] + '.mp4';
        }
        // Nur echte X.com-Medien-URLs akzeptieren (Avatar-/Icon-/Emoji-Bilder
        // und externe URLs gehören nicht in den Download).
        if (!isMediaUrl(url)) return null;
        // m3u8-Playlisten NICHT in .mp4 umbenennen — das erzeugt kaputte
        // Downloads (die Server liefern dann 404 oder falschen Content-Type).
        return url;
    }

    function bestImageUrl(img) {
        var srcset = img.getAttribute('srcset');
        if (srcset) {
            var entries = srcset.split(',').map(function (e) {
                return e.trim().split(/\s+/)[0];
            }).filter(Boolean);
            if (entries.length) {
                var original = null;
                for (var i = 0; i < entries.length; i++) {
                    if (/name=(orig|4096x4096)/.test(entries[i])) {
                        original = entries[i];
                        break;
                    }
                }
                return original || entries[entries.length - 1];
            }
        }
        return img.currentSrc || img.src || null;
    }

    function collectVideoUrls(videoEl) {
        var urls = [];
        var sources = videoEl.querySelectorAll('source');
        for (var i = 0; i < sources.length; i++) {
            urls.push(sources[i].getAttribute('src') || sources[i].src);
        }
        urls.push(videoEl.getAttribute('src') || videoEl.src);
        urls.push(videoEl.currentSrc);
        // Poster ist oft die einzige DOM-Quelle (z. B. bevor der Player
        // startet); normalizeMediaUrl leitet GIF-Poster in MP4 um und lehnt
        // Fremd-/Profilbilder weiterhin ab. Dedup erfolgt ueber seen.
        urls.push(videoEl.getAttribute('poster') || videoEl.poster);
        for (var j = 0; j < CONFIG.dataUrlAttrs.length; j++) {
            urls.push(videoEl.getAttribute(CONFIG.dataUrlAttrs[j]));
        }
        return urls;
    }

    function urlsFromStyle(el) {
        var style = el.getAttribute('style');
        if (!style) return [];
        var urls = [];
        var re = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
        var m;
        while ((m = re.exec(style))) {
            if (m[2]) urls.push(m[2]);
        }
        return urls;
    }

    /**
     * Kanonischer Beitragscontainer zu einem DOM-Knoten.
     *
     * Der erweiterte tweetSelector kann mehrere ineinanderliegende Treffer
     * haben. <article> bleibt immer eine eigene Tweet-Grenze (auch bei echten
     * verschachtelten Zitaten). Alternative Container ([role="article"],
     * [data-testid="tweet"]) sind eigenstaendig, wenn sie keinen umgebenden
     * Treffer haben oder eine eigene Beitragsidentitaet (data-href, Zeit-/
     * Statuslink ausserhalb von Aktionsleiste/Mediencontainer) besitzen.
     * Andernfalls sind sie reine Struktur-Wrapper und gehoeren zum umgebenden
     * Tweet. So erzeugt z. B. article > div[data-testid="tweet"] mit Medien
     * und Aktionsleiste, aber ohne eigene ID, keinen Scheinbeitrag.
     */
    function tweetContainerHasOwnIdentity(el) {
        if (!el || !el.getAttribute) return false;
        var ownHref = el.getAttribute('data-href');
        if (ownHref && /\/status\/\d+/.test(ownHref)) return true;
        if (typeof el.querySelector === 'function') {
            var timeEl = el.querySelector('time');
            var timeLink = timeEl && timeEl.closest ? timeEl.closest('a[href*="/status/"]') : null;
            if (timeLink && /\/status\/\d+/.test(timeLink.getAttribute('href') || '')) return true;
        }
        if (typeof el.querySelectorAll !== 'function') return false;
        var links = el.querySelectorAll('a[href*="/status/"]');
        for (var i = 0; i < links.length; i++) {
            var link = links[i];
            if (!link || !link.closest) continue;
            if (link.closest(CONFIG.tweetSelector) !== el) continue;
            if (CONFIG.actionBarSelector && link.closest(CONFIG.actionBarSelector)) continue;
            if (CONFIG.containerSelector && link.closest(CONFIG.containerSelector)) continue;
            if (link.getAttribute('aria-hidden') === 'true') continue;
            var href = link.getAttribute('href') || '';
            if (/\/status\/\d+/.test(href)) return true;
        }
        return false;
    }

    function resolveTweetContainer(el) {
        if (!el || !el.closest) return null;
        var node = el.closest(CONFIG.tweetSelector);
        var guard = 0;
        while (node && guard++ < 20) {
            var tag = String(node.tagName || '').toUpperCase();
            if (tag === 'ARTICLE') return node;
            var parent = node.parentElement || node.parent || null;
            var ancestor = parent && parent.closest ? parent.closest(CONFIG.tweetSelector) : null;
            if (!ancestor) return node;
            if (tweetContainerHasOwnIdentity(node)) return node;
            node = ancestor;
        }
        return node || null;
    }

    function queryTweetContainers(root) {
        if (!root || !root.querySelectorAll) return [];
        var matches = root.querySelectorAll(CONFIG.tweetSelector);
        var out = [];
        for (var i = 0; i < matches.length; i++) {
            var el = matches[i];
            if (resolveTweetContainer(el) === el && out.indexOf(el) === -1) out.push(el);
        }
        return out;
    }

    /**
     * Gehört das Element zu diesem Tweet? Eigene Medien liegen direkt im
     * Tweet-Container; im neuen X-DOM ist ein zitierter Tweet ein eigenes,
     * eingebettetes <article> INNERHALB des äußeren Tweets (data-slot
     * "embedded-tweet-frame", ohne eigene Aktionsleiste). Dessen Medien
     * gehören zum sichtbaren äußeren Post — sonst wären sie gar nicht
     * herunterladbar. Struktur-Wrapper ohne eigene Identitaet werden ueber
     * resolveTweetContainer ihrem kanonischen Tweet zugeordnet.
     */
    function elementBelongsToTweet(el, tweet) {
        var owner = resolveTweetContainer(el);
        if (owner === tweet) return true;
        return !!(owner && tweet.contains && tweet.contains(owner));
    }

    function extractDomMedia(tweet) {
        var urls = [];
        var seen = {};

        function add(rawUrl) {
            var url = normalizeMediaUrl(rawUrl);
            if (!url || seen[url]) return;
            seen[url] = true;
            urls.push(url);
        }

        var candidates = tweet.querySelectorAll(CONFIG.mediaSelectors.join(','));
        for (var i = 0; i < candidates.length; i++) {
            var el = candidates[i];
            // Elemente in EINGEBETTETEN Tweets überspringen (deren nächst-
            // gelegenes article ist nicht der Ziel-Tweet). Der eigene Body-
            // Container div[data-testid="tweet"] ist dagegen normal — dort
            // liegen auch die Medien (tweetPhoto/videoPlayer); ein Filter auf
            // div[data-testid="tweet"] würde ALLE Medien des eigenen Tweets
            // verwerfen und den DOM-Fallback/mergeDomItems lahmlegen.
            if (!elementBelongsToTweet(el, tweet)) continue;

            if (el.tagName === 'IMG') {
                add(bestImageUrl(el));
                for (var a = 0; a < CONFIG.dataUrlAttrs.length; a++) {
                    add(el.getAttribute(CONFIG.dataUrlAttrs[a]));
                }
            } else if (el.tagName === 'VIDEO') {
                var videoUrls = collectVideoUrls(el);
                for (var v = 0; v < videoUrls.length; v++) add(videoUrls[v]);
            } else if (el.tagName === 'SOURCE') {
                add(el.getAttribute('src') || el.src);
            }
        }

        var containers = tweet.querySelectorAll(CONFIG.containerSelector);
        for (var c = 0; c < containers.length; c++) {
            var box = containers[c];
            if (!elementBelongsToTweet(box, tweet)) continue;
            var bgUrls = urlsFromStyle(box);
            for (var b = 0; b < bgUrls.length; b++) add(bgUrls[b]);
            for (var d = 0; d < CONFIG.dataUrlAttrs.length; d++) {
                add(box.getAttribute(CONFIG.dataUrlAttrs[d]));
            }
        }

        return urls;
    }

    /**
     * Liefert das erste Medien-Element eines Tweets (Bild oder Video-Poster).
     * Wird von hasMediaIndicator und getTweetId genutzt.
     */
    function findMediaElement(tweet) {
        var imgs = tweet.querySelectorAll('img');
        for (var i = 0; i < imgs.length; i++) {
            var src = (imgs[i].getAttribute('src') || '') + ' ' + (imgs[i].getAttribute('srcset') || '');
            if (src.indexOf('pbs.twimg.com/media/') !== -1) return imgs[i];
            if (src.indexOf('pbs.twimg.com/card_img/') !== -1) return imgs[i];
            if (/amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb/.test(src)) return imgs[i];
        }
        return tweet.querySelector('video') || null;
    }

    /**
     * Medien-Indikator für die Button-Injektion: true, wenn der Tweet Bilder
     * (pbs.twimg.com/media) ODER Video-/GIF-Poster (amplify_video_thumb,
     * ext_tw_video_thumb, tweet_video_thumb) ODER ein <video>-Element trägt.
     */
    function hasMediaIndicator(tweet) {
        return !!findMediaElement(tweet);
    }

    /**
     * Ein Video-Player im selben <article> kann zum zitierten Tweet gehören,
     * weil X Quotes inline ohne eigenes article rendert. Maßgeblich ist der
     * Status-Link des Players: fehlt er oder zeigt er auf eine andere ID,
     * gehört der Player nicht zu diesem Tweet. Ohne diese Prüfung würde für
     * einen Tweet mit Bildern ein .mp4-Dialog geöffnet und die Auswahl später
     * verworfen (0-Byte-Datei).
     */
    function playerBelongsToTweet(player, tweetId) {
        if (!player || !player.closest) return false;
        // Player in einem zitierten Tweet gehören nie zum äußeren Post.
        if (player.closest('[data-slot="embedded-tweet-frame"]')) return false;
        var link = player.closest('a[href*="/status/"]');
        var match = link ? (link.getAttribute('href') || '').match(/\/status\/(\d+)/) : null;
        if (match) return match[1] === String(tweetId);
        // Neues X-DOM: Der Player liegt ohne Status-Link direkt im Tweet.
        var host = resolveTweetContainer(player);
        return !!host && getTweetId(host) === String(tweetId);
    }
