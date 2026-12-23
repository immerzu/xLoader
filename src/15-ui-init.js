    function findActionBar(tweet) {
        // Bei extrahierten Einzeltests fehlt gelegentlich der gemeinsame
        // DOM-Helfer; der lokale Fallback loest denselben kanonischen Besitzer
        // auf (article bleibt Grenze, strukturelle Innen-Wrapper ohne eigene
        // Identitaet gehoeren zum umgebenden Tweet).
        function barBackupHasOwnIdentity(el) {
            var ownHref = el.getAttribute && el.getAttribute('data-href');
            if (ownHref && /\/status\/\d+/.test(ownHref)) return true;
            if (el.querySelector) {
                var te = el.querySelector('time');
                var tl = te && te.closest ? te.closest('a[href*="/status/"]') : null;
                if (tl && /\/status\/\d+/.test(tl.getAttribute('href') || '')) return true;
            }
            if (el.querySelectorAll) {
                var ls = el.querySelectorAll('a[href*="/status/"]');
                for (var li = 0; li < ls.length; li++) {
                    var lk = ls[li];
                    if (!lk || !lk.closest) continue;
                    if (lk.closest(CONFIG.tweetSelector) !== el) continue;
                    if (CONFIG.actionBarSelector && lk.closest(CONFIG.actionBarSelector)) continue;
                    if (CONFIG.containerSelector && lk.closest(CONFIG.containerSelector)) continue;
                    if (lk.getAttribute('aria-hidden') === 'true') continue;
                    if (/\/status\/\d+/.test(lk.getAttribute('href') || '')) return true;
                }
            }
            return false;
        }
        function resolveBarOwner(bar) {
            if (typeof resolveTweetContainer === 'function') return resolveTweetContainer(bar);
            if (!bar || !bar.closest) return null;
            var node = bar.closest(CONFIG.tweetSelector);
            var guard = 0;
            while (node && guard++ < 20) {
                if (String(node.tagName || '').toUpperCase() === 'ARTICLE') return node;
                var parent = node.parentElement || node.parent || null;
                var ancestor = parent && parent.closest ? parent.closest(CONFIG.tweetSelector) : null;
                if (!ancestor) return node;
                if (barBackupHasOwnIdentity(node)) return node;
                node = ancestor;
            }
            return node || null;
        }
        var bars = tweet.querySelectorAll(CONFIG.actionBarSelector);
        var fallback = null;
        function usableBar(bar) {
            if (!bar) return false;
            // Gruppen eines eingebetteten Artikels (z. B. Zitat) gehoeren zum
            // inneren Tweet, nicht zur Aktionsleiste des aeusseren Artikels.
            // Strukturelle Innen-Wrapper ohne eigene Identitaet werden dagegen
            // ueber resolveTweetContainer dem umgebenden Tweet zugerechnet.
            var owner = resolveBarOwner(bar);
            if (owner && owner !== tweet) return false;
            if (bar.getAttribute && bar.getAttribute('aria-hidden') === 'true') return false;
            if (bar.querySelector('button[' + CONFIG.btnAttribute + ']')) return false;
            // Video-Overlay-Gruppen NIE als Aktionsleiste verwenden: Fehlt im
            // ersten Render kurz das aria-label der Antwortleiste, wuerde der
            // Button sonst mitten ins Vorschaubild wandern und ein Klick aufs
            // Bild einen Download ausloesen (statt das Video abzuspielen).
            if (bar.querySelector('video')) return false;
            if (bar.getAttribute('data-press-control') !== null) return false;
            return bar.querySelectorAll('button').length >= 2;
        }
        for (var i = 0; i < bars.length; i++) {
            var bar = bars[i];
            if (!usableBar(bar)) continue;
            var label = bar.getAttribute('aria-label') || '';
            if (/\d/.test(label)) return bar;
            // Altes DOM bzw. noch fehlendes Label: die Antwortleiste ist die
            // LETZTE Gruppe mit mehreren Buttons (sie steht unter dem Inhalt).
            if (bar.querySelectorAll('button').length >= 2) fallback = bar;
        }
        if (fallback) return fallback;
        // Neue X-DOM-Variante (z. B. Timeline): Die Engagement-Leiste traegt
        // KEIN role="group" und kein aria-label; ihre Aktionen sind ueber
        // data-engagement-action (reply/retweet/like) markiert. Der Container
        // direkt ueber dem reply-/retweet-/like-Wrapper ist die Leiste.
        var markers = tweet.querySelectorAll(
            '[data-engagement-action="reply"], [data-engagement-action="retweet"], [data-engagement-action="like"]');
        for (var m = 0; m < markers.length; m++) {
            // Marker koennen unter einem zusaetzlichen Wrapper liegen; hoechstens
            // vier Ebenen bis zur Leiste aufsteigen, nie in den Tweet selbst.
            var container = markers[m].parentElement;
            for (var up = 0; container && container !== tweet && up < 4; up++, container = container.parentElement) {
                if (usableBar(container)) return container;
            }
        }
        return null;
    }

    /**
     * Klick auf einen xLoader-Button in der Capture-Phase abfangen. Der
     * frueher direkte Listener am Button ging verloren, sobald X die
     * Aktionsleiste neu renderte und den Button als Kopie (ohne Listener)
     * weiterverwendete. Der Listener auf document bleibt davon unberuehrt
     * und findet den Tweet ueber closest().
     */
    function handleXLoaderClickCapture(ev) {
        var target = ev && ev.target;
        if (!target) return;
        var el = target.closest ? target : (target.parentElement || null);
        var btn = el && el.closest ? el.closest('button[' + CONFIG.btnAttribute + ']') : null;
        if (!btn) return;
        if (btn.closest && btn.closest('[data-slot="embedded-tweet-frame"]')) return;
        var tweet = typeof resolveTweetContainer === 'function' ? resolveTweetContainer(btn) :
            (btn.closest ? btn.closest(CONFIG.tweetSelector) : null);
        if (!tweet) return;
        ev.preventDefault();
        ev.stopPropagation();
        onDownloadClick(tweet, btn);
    }

    function createButton(tweet) {
        var actionBar = findActionBar(tweet);
        if (!actionBar) return null;
        if (actionBar.querySelector('button[' + CONFIG.btnAttribute + ']')) return null;

        // Altes X-DOM: ein Wrapper je Button. Neues X-DOM: der letzte
        // Teilen-Container buendelt zwei Buttons — deshalb den letzten
        // Wrapper mit GENAU einem Button klonen (sonst doppelter Klon).
        var wrappers = Array.prototype.slice.call(actionBar.querySelectorAll(':scope > div'));
        var source = null;
        for (var i = wrappers.length - 1; i >= 0; i--) {
            if (wrappers[i].querySelectorAll('button').length === 1) {
                source = wrappers[i];
                break;
            }
        }
        if (!source) source = actionBar.querySelector('button');
        if (!source) return null;

        var clone = source.cloneNode(true);
        var btn = clone.matches && clone.matches('button') ? clone : clone.querySelector('button');
        if (!btn) return null;

        // Icon ersetzen — das geklonte <svg> behält seine X.com-Größenklassen
        var icon = clone.querySelector('svg');
        if (icon) icon.innerHTML = SVG_ICON_INNER;

        // Neues X-DOM: Zähler/Label neben dem Icon im Pill-Container entfernen,
        // damit nur das Download-Icon sichtbar bleibt.
        var pill = clone.querySelector('.x-engagement-pill');
        if (pill) {
            var pillKids = Array.prototype.slice.call(pill.childNodes);
            for (var pk = 0; pk < pillKids.length; pk++) {
                var kid = pillKids[pk];
                if (kid.nodeType === 1) {
                    var kidTag = String(kid.tagName || '').toLowerCase();
                    if (kidTag === 'svg' || (kid.querySelector && kid.querySelector('svg'))) continue;
                } else if (kid.nodeType === 3 && !String(kid.textContent || '').trim()) {
                    continue;
                }
                if (kid.remove) kid.remove();
                else if (kid.parentNode) kid.parentNode.removeChild(kid);
            }
        }

        // X.com-Test-Attribute entfernen (der Klon darf nicht als echter
        // Leisten-Button behandelt werden) und eigene Markierung setzen
        btn.removeAttribute('data-testid');
        btn.setAttribute(CONFIG.btnAttribute, '1');
        btn.setAttribute('aria-label', 'Medien herunterladen');
        btn.title = 'Medien herunterladen';

        if (clone !== btn) clone.classList.add('xloader-wrap');
        btn.classList.add('xloader-btn');

        // Klicks behandelt handleXLoaderClickCapture (Capture-Listener auf
        // document) — ueberlebt X-Re-Render und geklonte Buttons.
        actionBar.appendChild(clone);
        var createdId = getTweetId(tweet);
        var activeTask = createdId ? runningDownloadsByTweet.get(createdId) : null;
        if (activeTask) bindRunningDownloadButton(activeTask, btn);
        return btn;
    }

    /**
     * Plant den Prefetch erst, wenn der Tweet sichtbar wird (Intersection-
     * Observer, rootMargin 200px). Tweets, die beim Scrollen nur kurz durchs
     * DOM laufen und nie sichtbar werden, kosten so keine API-Calls.
     * Fallback ohne IntersectionObserver: sofortiger Prefetch wie bisher.
     */
    var prefetchObserver = null;

    function observeForPrefetch(tweet) {
        if (!('IntersectionObserver' in window)) {
            schedulePrefetch(tweet);
            return;
        }
        if (!prefetchObserver) {
            prefetchObserver = new IntersectionObserver(function (entries) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].isIntersecting) {
                        var t = entries[i].target;
                        prefetchObserver.unobserve(t);
                        schedulePrefetch(t);
                    }
                }
            }, { rootMargin: '200px 0px' });
        }
        prefetchObserver.observe(tweet);
    }

    /**
     * Entfernte Tweets aus dem IntersectionObserver lösen: X.com hängt Artikel
     * beim Scrollen aus dem DOM; ohne unobserve würde der Observer sie samt
     * Inhalt dauerhaft halten (wachsender Speicher in langen Sitzungen).
     */
    function releaseDetachedTweets(nodes) {
        for (var i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            if (prefetchObserver && node.matches && node.matches(CONFIG.tweetSelector)) prefetchObserver.unobserve(node);
            var detachedButtons = [];
            if (node.matches && node.matches('button[' + CONFIG.btnAttribute + ']')) detachedButtons.push(node);
            if (node.querySelectorAll) {
                var nested = typeof queryTweetContainers === 'function' ? queryTweetContainers(node) :
                    node.querySelectorAll(CONFIG.tweetSelector);
                if (prefetchObserver) {
                    for (var j = 0; j < nested.length; j++) prefetchObserver.unobserve(nested[j]);
                }
                var nestedButtons = node.querySelectorAll('button[' + CONFIG.btnAttribute + ']');
                for (var b = 0; b < nestedButtons.length; b++) detachedButtons.push(nestedButtons[b]);
            }
            for (var d = 0; d < detachedButtons.length; d++) {
                var task = runningDownloads.get(detachedButtons[d]);
                if (task) detachRunningDownloadButton(task, detachedButtons[d], false);
            }
        }
    }

    // Maximale Anzahl Medien-Rechecks pro Tweet (Lazy-Loading-Abdeckung)
    var MAX_TWEET_RECHECKS = 3;

    /**
     * Plant einen erneuten Verarbeitungslauf (max. MAX_TWEET_RECHECKS), wenn
     * Medien oder die Aktionsleiste erst später gerendert werden. Der Zähler im
     * data-Attribut verhindert Endlosschleifen und doppelte Buttons.
     */
    function scheduleTweetRecheck(tweet) {
        var rechecks = parseInt(tweet.dataset.xloaderRechecked || '0', 10);
        if (rechecks >= MAX_TWEET_RECHECKS) return;
        tweet.dataset.xloaderRechecked = String(rechecks + 1);
        setTimeout(function () {
            if (tweet.isConnected && !tweet.querySelector('button[' + CONFIG.btnAttribute + ']')) {
                processTweet(tweet);
            }
        }, CONFIG.recheckDelayMs);
    }

    function processTweet(tweet) {
        if (!tweet || !tweet.isConnected) return;
        // Zitierte Tweets haben keine eigene Engagement-Leiste; ihr Medien-
        // Status wird über den äußeren Post abgewickelt (wie bisher).
        if (tweet.closest && tweet.closest('[data-slot="embedded-tweet-frame"]')) return;
        var existingButton = tweet.querySelector('button[' + CONFIG.btnAttribute + ']');
        if (existingButton) {
            // X recycelt häufig nur Teile eines Tweets: Der xLoader-Button
            // bleibt dabei erhalten, sein Badge-Wrapper kann aber neu aufgebaut
            // werden. Den laufenden Zustand deshalb auch in diesem Pfad erneut
            // anwenden statt die Verarbeitung sofort zu beenden.
            var currentTweetId = getTweetId(tweet);
            if (!currentTweetId) return;
            var mappedTask = runningDownloads.get(existingButton);
            if (mappedTask && mappedTask.tweetId !== currentTweetId) {
                // X kann denselben Artikel/Knopf für einen anderen Timeline-
                // Eintrag wiederverwenden. Niemals den alten Task dort zeigen
                // oder einen Klick als Abbruch des falschen Downloads behandeln.
                detachRunningDownloadButton(mappedTask, existingButton, true);
            }
            var existingTask = runningDownloadsByTweet.get(currentTweetId);
            if (existingTask) bindRunningDownloadButton(existingTask, existingButton);
            return;
        }

        if (hasMediaIndicator(tweet)) {
            // Ohne eindeutig validierte Beitrags-ID keinen Button und keinen
            // Prefetch anlegen: sonst wuerde eine erfundene ID Downloads von
            // fremden/inexistenten Beitraegen ausloesen.
            if (!getTweetId(tweet)) {
                log.warn('Beitrags-ID nicht erkennbar – Download-Button uebersprungen.');
                scheduleTweetRecheck(tweet);
                return;
            }
            var btn = createButton(tweet);
            if (btn) {
                log.info('Download-Button eingefügt für Tweet ' + getTweetId(tweet));
            } else {
                // div[role="group"] (Aktionsleiste) ist evtl. noch nicht gerendert
                scheduleTweetRecheck(tweet);
            }
            // Medien-URLs im Hintergrund vorladen, sobald der Tweet sichtbar ist
            observeForPrefetch(tweet);
        } else {
            // Medien können nachgeladen werden (z. B. Lazy-Loading) — Recheck
            // bis zu MAX_TWEET_RECHECKS Mal, dann aufgeben.
            scheduleTweetRecheck(tweet);
        }
    }

    function scanInitial() {
        var tweets = typeof queryTweetContainers === 'function' ? queryTweetContainers(document) :
            document.querySelectorAll(CONFIG.tweetSelector);
        for (var i = 0; i < tweets.length; i++) processTweet(tweets[i]);
        log.info('Initialer Scan: ' + tweets.length + ' Tweet(s) geprüft.');
    }

    // ============================ MutationObserver =========================

    var pendingNodes = [];
    var scheduled = false;

    function scheduleProcess(nodes) {
        for (var i = 0; i < nodes.length; i++) pendingNodes.push(nodes[i]);
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(function () {
            scheduled = false;
            var batch = pendingNodes;
            pendingNodes = [];
            var tweets = new Set();
            for (var j = 0; j < batch.length; j++) {
                var node = batch[j];
                if (node.nodeType !== Node.ELEMENT_NODE) continue;
                // Liegt der eingefügte Knoten bereits in einem Tweet, reicht
                // dieser Tweet — erspart querySelectorAll über den Teilbaum.
                var host = node.closest ?
                    (typeof resolveTweetContainer === 'function' ? resolveTweetContainer(node) :
                        node.closest(CONFIG.tweetSelector)) : null;
                if (host) {
                    tweets.add(host);
                    continue;
                }
                var nested = node.querySelectorAll ?
                    (typeof queryTweetContainers === 'function' ? queryTweetContainers(node) :
                        node.querySelectorAll(CONFIG.tweetSelector)) : [];
                for (var k = 0; k < nested.length; k++) tweets.add(nested[k]);
            }
            batch = null;
            tweets.forEach(processTweet);
        });
    }

    // ================================ Initialisierung ======================

    function init() {
        GM_addStyle(CSS);
        setupMenu();
        // Einmalig auf document (Capture): findet auch geklonte Buttons, die
        // durch X-Re-Render ihren direkten Listener verloren haben.
        document.addEventListener('click', handleXLoaderClickCapture, true);
        scanInitial();

        var observer = new MutationObserver(function (mutations) {
            var nodes = [];
            var removed = [];
            for (var i = 0; i < mutations.length; i++) {
                var added = mutations[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    if (added[j].nodeType === Node.ELEMENT_NODE) nodes.push(added[j]);
                }
                var gone = mutations[i].removedNodes;
                for (var k = 0; k < gone.length; k++) {
                    if (gone[k].nodeType === Node.ELEMENT_NODE) removed.push(gone[k]);
                }
                // Bei einem teilweisen X-Re-Render kann ausschließlich das
                // Fortschritts-Badge entfernt werden. mutation.target liegt
                // weiterhin im Tweet und muss dann die Wiederanbindung auslösen.
                if (gone.length && mutations[i].target && mutations[i].target.nodeType === Node.ELEMENT_NODE) {
                    var changedTweet = null;
                    if (mutations[i].target.closest) {
                        changedTweet = typeof resolveTweetContainer === 'function' ?
                            resolveTweetContainer(mutations[i].target) :
                            mutations[i].target.closest(CONFIG.tweetSelector);
                    }
                    if (changedTweet) nodes.push(changedTweet);
                }
            }
            if (nodes.length) scheduleProcess(nodes);
            if (removed.length) releaseDetachedTweets(removed);
        });
        observer.observe(document.body, { childList: true, subtree: true });

        log.info('xLoader v1.0.70 aktiv — überwache ' + CONFIG.tweetSelector + ' …');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
