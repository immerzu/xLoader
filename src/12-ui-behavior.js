    // ============================ Button-Verhalten =========================

    var runningDownloads = new WeakMap();
    var runningDownloadsByTweet = new Map();
    function setBusy(btn, busy) {
        // Ein laufender Download darf den Button nicht deaktivieren:
        // ein erneuter Klick öffnet die Abbruch-Bestätigung.
        btn.disabled = false;
        if (busy) btn.setAttribute('aria-busy', 'true');
        else btn.removeAttribute('aria-busy');
        btn.title = busy ? 'Download läuft – erneut klicken zum Abbrechen' : 'Medien herunterladen';
    }
    function closeCancelPopup(task) {
        if (!task || !task.popup) return;
        if (task.closePopup) task.closePopup();
    }
    function showCancelPopup(btn, task) {
        if (!task || task.signal.aborted || task.popup) return;
        var popup = document.createElement('div');
        popup.className = 'xloader-cancel-popup';
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-label', 'Download abbrechen?');
        popup.style.cssText = 'position:fixed;z-index:2147483646;padding:12px 14px;' +
            'min-width:205px;background:#20262d;color:#fff;border:1px solid #637082;' +
            'border-radius:11px;box-shadow:0 6px 26px #0007;font:14px/1.5 system-ui,sans-serif;';
        var caption = document.createElement('div');
        caption.textContent = 'Download abbrechen?';
        caption.style.cssText = 'margin-bottom:10px;font-weight:600;';
        popup.appendChild(caption);
        var actions = document.createElement('div');
        actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;';
        function makeButton(label, bg) {
            var el = document.createElement('button');
            el.type = 'button'; el.textContent = label;
            el.style.cssText = 'border:0;border-radius:7px;padding:7px 15px;' +
                'font:600 13px system-ui,sans-serif;cursor:pointer;background:' + bg + ';color:#fff;';
            return el;
        }
        var yes = makeButton('Ja', '#c93543');
        var no = makeButton('Nein', '#4d5968');
        actions.appendChild(no); actions.appendChild(yes);
        popup.appendChild(actions);
        var cleanup = function () {
            popup.removeEventListener('keydown', keydown);
            if (popup.parentNode) popup.remove();
            if (task.popup === popup) task.popup = null;
            task.closePopup = null;
            btn.focus();
        };
        function keydown(ev) {
            if (ev.key === 'Escape') { ev.preventDefault(); cleanup(); }
        }
        popup.addEventListener('keydown', keydown);
        popup.addEventListener('click', function (ev) { ev.stopPropagation(); });
        no.addEventListener('click', function (ev) { ev.stopPropagation(); cleanup(); });
        yes.addEventListener('click', function (ev) {
            ev.stopPropagation();
            cleanup();
            task.controller.abort();
        });
        document.body.appendChild(popup);
        var rect = btn.getBoundingClientRect();
        var size = popup.getBoundingClientRect();
        popup.style.left = Math.max(8, Math.min(window.innerWidth - size.width - 8, rect.right - size.width)) + 'px';
        popup.style.top = (rect.top >= size.height + 12 ? rect.top - size.height - 8 : rect.bottom + 8) + 'px';
        task.popup = popup;
        task.closePopup = cleanup;
        no.focus();
    }

    function getWrap(btn) {
        return btn.closest ? btn.closest('.xloader-wrap') : null;
    }

    function flashError(btn, message) {
        var previousTitle = btn.title;
        var wrap = getWrap(btn);
        btn.classList.add('is-error');
        if (wrap) wrap.classList.add('is-error');
        btn.title = message;
        // Die bisherige 2,5-s-Farbmarkierung war ohne sichtbaren Fehlertext.
        // Nur textContent: API-/Fehlertexte niemals als HTML interpretieren.
        var old = document.getElementById('xloader-error-toast');
        if (old) old.remove();
        var toast = document.createElement('div');
        toast.id = 'xloader-error-toast';
        toast.setAttribute('role', 'alert');
        toast.style.cssText = 'position:fixed;right:20px;bottom:24px;max-width:min(460px,90vw);' +
            'padding:12px 16px;background:#25292f;color:white;border:2px solid #ff6677;' +
            'border-radius:10px;font:14px/1.45 system-ui,sans-serif;z-index:2147483647;' +
            'box-shadow:0 6px 24px #0005;';
        toast.textContent = 'xLoader: ' + String(message).slice(0, 240);
        document.body.appendChild(toast);
        setTimeout(function () { if (toast.parentNode) toast.remove(); }, 12000);
        setTimeout(function () {
            btn.classList.remove('is-error');
            if (wrap) wrap.classList.remove('is-error');
            if (btn.title === message) btn.title = previousTitle;
        }, CONFIG.errorFlashMs);
    }

    /**
     * Sichtbare Fortschrittsanzeige: kleines Badge über dem Button-Wrapper.
     * Erscheint nur während eines Downloads (hideProgress blendet es aus).
     */
    function showProgress(btn, value) {
        var wrap = getWrap(btn) || btn;
        if (!wrap.style.position) wrap.style.position = 'relative';
        var badge = wrap.querySelector('.xloader-progress');
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'xloader-progress';
            badge.setAttribute('aria-hidden', 'true');
            // Klick auf die Prozentanzeige muss die Abbruch-Abfrage ausloesen.
            // Das Badge sitzt im Button (der Wrapper ist im neuen X-DOM
            // breiter als der Button) und leitet den Klick an ihn weiter.
            badge.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                btn.click();
            });
        }
        if (badge.parentNode !== btn) btn.appendChild(badge);
        if (!btn.style.position || btn.style.position === 'static') btn.style.position = 'relative';
        badge.textContent = (typeof value === 'number') ? value + '%' : (value || '…');
        badge.style.display = 'block';
    }

    function hideProgress(btn) {
        var wrap = getWrap(btn) || btn;
        var badge = wrap.querySelector('.xloader-progress');
        if (badge) badge.style.display = 'none';
    }

    function pruneTaskButtons(task) {
        if (!task || !task.buttons) return;
        var retained = [];
        for (var i = 0; i < task.buttons.length; i++) {
            var candidate = task.buttons[i];
            if (candidate && candidate.isConnected !== false) retained.push(candidate);
            else if (candidate) runningDownloads.delete(candidate);
        }
        task.buttons = retained;
        if (task.btn && retained.indexOf(task.btn) === -1) {
            task.btn = retained.length ? retained[retained.length - 1] : null;
        }
    }

    function detachRunningDownloadButton(task, btn, resetUi) {
        if (!task || !btn) return;
        runningDownloads.delete(btn);
        if (task.buttons) task.buttons = task.buttons.filter(function (item) { return item !== btn; });
        if (task.btn === btn) {
            closeCancelPopup(task);
            task.btn = task.buttons && task.buttons.length ? task.buttons[task.buttons.length - 1] : null;
        }
        if (resetUi && btn.isConnected !== false) {
            hideProgress(btn);
            setBusy(btn, false);
        }
    }

    function bindRunningDownloadButton(task, btn) {
        if (!task || !btn || task.signal.aborted) return;
        var priorTask = runningDownloads.get(btn);
        if (priorTask && priorTask !== task) detachRunningDownloadButton(priorTask, btn, false);
        if (!task.buttons) task.buttons = [];
        pruneTaskButtons(task);
        if (task.buttons.indexOf(btn) === -1) task.buttons.push(btn);
        if (task.btn && task.btn !== btn) closeCancelPopup(task);
        task.btn = btn;
        runningDownloads.set(btn, task);
        setBusy(btn, true);
        if (task.progressVisible) showProgress(btn, task.progressValue);
        if (task.statusTitle) btn.title = task.statusTitle;
    }

    function setTaskProgress(task, value, title) {
        if (!task) return;
        task.progressVisible = true;
        task.progressValue = value;
        task.statusTitle = title;
        pruneTaskButtons(task);
        for (var i = 0; i < task.buttons.length; i++) {
            showProgress(task.buttons[i], value);
            task.buttons[i].title = title;
        }
    }

    function hideTaskProgress(task) {
        if (!task) return;
        task.progressVisible = false;
        pruneTaskButtons(task);
        for (var i = 0; i < task.buttons.length; i++) hideProgress(task.buttons[i]);
    }

    function isTweetDetailView(tweetId) {
        if (typeof location === 'undefined') return false;
        return new RegExp('/status/' + String(tweetId).replace(/[^0-9]/g, '') + '(?:/|$)').test(location.pathname || '');
    }

    function refreshItemKey(item) {
        if (!item || !item.url) return '';
        if (item.broadcastId) return 'broadcast:' + item.broadcastId;
        var mediaId = mediaIdOf(item.url);
        if (mediaId) return 'video:' + mediaId;
        try {
            var parsed = new URL(item.url);
            return parsed.hostname + parsed.pathname;
        } catch (e) {
            return String(item.url).split('?')[0].split('#')[0];
        }
    }

    /**
     * Bevorzugt frische Tweet-API-Adressen, ohne bei einer gekürzten Antwort
     * weitere Medien aus React-/Prefetch-Daten zu verlieren.
     */
    function preferFreshItems(current, fresh) {
        if (!fresh || !fresh.length) return current;
        if (!current || fresh.length >= current.length) return fresh.slice();
        var result = current.slice();
        for (var i = 0; i < fresh.length; i++) {
            var key = refreshItemKey(fresh[i]);
            var index = -1;
            for (var j = 0; j < result.length; j++) {
                if (key && refreshItemKey(result[j]) === key) { index = j; break; }
            }
            if (index >= 0) {
                result[index] = fresh[i];
            } else {
                result.push(fresh[i]);
            }
        }
        return result;
    }

    /**
     * URL-Basis ohne Query/Hash und ohne Dateiendung — für die Deduplizierung
     * (die API liefert z. B. ".../X.jpg?name=orig", das DOM ".../X?format=jpg&
     * name=900x900" — beides ist dasselbe Bild).
     */
