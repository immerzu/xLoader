// XL-ROBUST M5: Diagnose ohne Secrets/Telemetrie und unterscheidbare Fehlerursachen.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');
const stop = source.indexOf("    if (document.readyState === 'loading')");
assert.ok(stop > 0, 'IIFE-Endmarke fehlt');

function runtime(handler) {
  const logs = [];
  const exposed = `globalThis.X={fetchLiveBearerToken,loadItemsLive}; })();`;
  const ctx = {
    URL, AbortController, setTimeout, clearTimeout,
    console: {
      log(...a) { logs.push(a.join(' ')); },
      warn(...a) { logs.push(a.join(' ')); },
      error(...a) { logs.push(a.join(' ')); }
    },
    location: { origin: 'https://x.com' }, navigator: {}, window: {},
    document: { cookie: 'session=TOP_SECRET_COOKIE', querySelectorAll() { return []; } },
    localStorage: { getItem() { return null; }, setItem() {} },
    GM_addStyle() {}, GM_registerMenuCommand() {},
    GM_xmlhttpRequest(o) {
      queueMicrotask(() => handler(o));
      return { abort() {} };
    }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(0, stop) + exposed, ctx);
  return { X: ctx.X, logs };
}

test('D01 Live-Token-Fehler nennt keinen Script-URL/Signaturparameter', async () => {
  const r = runtime(o => {
    if (o.url === 'https://x.com/') {
      o.onload({ status: 200, responseText: '<script src="https://abs.twimg.com/responsive-web/client-web/main.js?sig=SECRET_SIG_VALUE"></script>' });
    } else {
      o.onload({ status: 200, responseText: 'console.log("ohne Token")' });
    }
  });
  await assert.rejects(r.X.fetchLiveBearerToken(), err => {
    assert.match(String(err.message), /kein Token/);
    assert.ok(!/SECRET_SIG|sig=|abs\.twimg\.com|https?:\/\//.test(err.message),
      'URL/Signatur im Fehlertext: ' + err.message);
    return true;
  });
});

test('D02 Fehlerursachen bleiben getrennt und Logs enthalten keine Secrets/URLs', async () => {
  const r = runtime(o => {
    if (/\/i\/api\/2\/timeline\/conversation\//.test(o.url)) {
      o.onload({ status: 401, responseText: '' });
    } else if (/cdn\.syndication\.twimg\.com/.test(o.url)) {
      o.onload({ status: 403, responseText: '' });
    } else {
      o.onload({ status: 200, responseText: '<html>kein Script</html>' });
    }
  });
  const result = await r.X.loadItemsLive('1234567890123456789');
  assert.deepStrictEqual(Array.from(result.items), []);
  assert.strictEqual(result.apiStatus, 401);
  const joined = r.logs.join('\n');
  assert.match(joined, /API-Fehler \(API HTTP 401\)/);
  assert.match(joined, /Live-Token-Retry fehlgeschlagen: keine Scripts im HTML/);
  assert.match(joined, /Syndication-Fallback fehlgeschlagen: Syndication HTTP 403/);
  assert.ok(!/TOP_SECRET_COOKIE|SECRET|Bearer\s+[A-Za-z0-9]|https?:\/\//.test(joined),
    'Secret/URL im Log: ' + joined);
});
