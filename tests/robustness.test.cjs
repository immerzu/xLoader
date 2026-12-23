// XL-ROBUST M2: Kompatibilitätstests gegen kleine/mittlere X-Änderungen.
// Positive und negative Mutationen; derselbe Korpus läuft gegen Baseline und Kandidat.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

function slice(from, to) {
  const a = source.indexOf(from);
  const b = a < 0 ? -1 : source.indexOf(to, a);
  assert.ok(a > -1 && b > a, 'Quellbereich fehlt: ' + from + ' … ' + to);
  return source.slice(a, b);
}

const B_DOM = slice('// ============================ DOM-Medien-Extraktion', '// ============================ X-API');
const B_API = slice('// ============================ X-API', '// ============================ Prefetch-Cache');
const B_NAMES = slice('function getHandle(tweet)', 'function sanitizeFilenamePart');
const B_EXT = slice('function extFromUrl(', '// ============================ Download-Mechanismus');
const B_ACTION = slice('function findActionBar(', 'function createButton(');
const B_PROCESS = slice('function processTweet(', 'function scanInitial(');
const B_CLICK = slice('async function onDownloadClick(', '// ============================ Button-Injektion');
const B_HLS = slice('function hlsMasterPlaylistUrl(', 'async function resolvePosterVideoUrls');

const CONFIG_BASE = {
  tweetSelector: 'article',
  actionBarSelector: 'div[role="group"]',
  btnAttribute: 'data-xloader',
  mediaSelectors: ['img', 'video', 'source'],
  containerSelector: '[data-testid="videoPlayer"],[data-testid="videoComponent"],[data-testid="tweetPhoto"],[data-testid="tweetVideo"]',
  dataUrlAttrs: ['data-src', 'data-url', 'data-image-url', 'data-video-url', 'data-media-url'],
  api: { localStorageKey: 'xloader-live-token', liveTokenTtlMs: 3600000 }
};

function context(extra, blocks) {
  const ctx = Object.assign({ URL, CONFIG: Object.assign({}, CONFIG_BASE) }, extra || {});
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const block of blocks) vm.runInContext(block, ctx);
  return ctx;
}

function domContext() {
  return context({
    performance: { getEntriesByType() { return []; } }
  }, [B_DOM]);
}

function apiContext() {
  return context({
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    performance: { getEntriesByType() { return []; } }
  }, [B_DOM, B_API, B_EXT]);
}

function identityContext() {
  return context({
    performance: { getEntriesByType() { return []; } }
  }, [B_DOM, B_NAMES]);
}

function hlsContext(entries) {
  return context({
    performance: { getEntriesByType() { return (entries || []).map(name => ({ name })); } }
  }, [B_DOM, B_HLS]);
}

// ---- Kleiner DOM-Mock für extractDomMedia / getTweetId ----
class El {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.attrs = attrs;
    this.children = [];
    this.parent = null;
    this._src = attrs.src || '';
    this._srcset = attrs.srcset || '';
    this.src = this._src;
    this.currentSrc = this._src;
  }
  append(child) { child.parent = this; this.children.push(child); return child; }
  getAttribute(name) {
    if (name === 'src') return this._src || null;
    if (name === 'srcset') return this._srcset || null;
    return (name in this.attrs) ? String(this.attrs[name]) : null;
  }
  matches(sel) { return matchSel(this, sel); }
  contains(node) { let n = node; while (n) { if (n === this) return true; n = n.parent; } return false; }
  closest(sel) { let n = this; while (n) { if (matchSel(n, sel)) return n; n = n.parent; } return null; }
  querySelectorAll(sel) {
    const out = [];
    (function walk(n) { for (const c of n.children) { if (matchSel(c, sel)) out.push(c); walk(c); } })(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}

function matchOne(el, sel) {
  sel = sel.trim();
  if (!sel) return false;
  const m = sel.match(/^([a-z*]+)?(?:\[([a-z-]+)(?:(\^?=|\*=)"([^"]*)")?\])?$/i);
  if (!m) return false;
  if (m[1] && m[1] !== '*' && el.tagName !== m[1].toUpperCase()) return false;
  if (m[2]) {
    const v = el.getAttribute(m[2]);
    if (v === null) return false;
    if (m[4] !== undefined) {
      if (m[3] === '^=') return v.indexOf(m[4]) === 0;
      if (m[3] === '*=') return v.indexOf(m[4]) !== -1;
      return v === m[4];
    }
  }
  return true;
}

function matchSel(el, sel) {
  sel = sel.trim();
  if (sel.includes(',')) return sel.split(',').some(s => matchSel(el, s));
  if (sel.includes(' ')) {
    const parts = sel.split(/\s+/);
    const last = parts.pop();
    if (!matchOne(el, last)) return false;
    let n = el.parent;
    const ancestor = parts[parts.length - 1];
    while (n) { if (matchSel(n, ancestor)) return true; n = n.parent; }
    return false;
  }
  return matchOne(el, sel);
}

// ---- Aktionsleisten-Mock mit Besitz-/Zwischen-Wrapper-Verhalten ----
function makeGroup(opts = {}) {
  const g = {
    _owner: opts.owner || null,
    _embedded: !!opts.embedded,
    _aria: opts.ariaLabel === undefined ? null : opts.ariaLabel,
    _hidden: opts.ariaHidden === undefined ? null : opts.ariaHidden,
    _video: !!opts.video,
    _press: !!opts.press,
    _buttons: opts.buttons || 0,
    _ownButton: !!opts.ownButton,
    getAttribute(name) {
      if (name === 'aria-label') return g._aria;
      if (name === 'aria-hidden') return g._hidden;
      if (name === 'data-press-control') return g._press ? '' : null;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === 'button') return Array.from({ length: g._buttons }, () => ({}));
      if (sel === 'button[data-xloader]') return g._ownButton ? [{}] : [];
      return [];
    },
    querySelector(sel) {
      if (sel === 'button[data-xloader]') return g._ownButton ? {} : null;
      if (sel === 'video') return g._video ? {} : null;
      return null;
    },
    closest(sel) {
      if (sel === CONFIG_BASE.tweetSelector) return g._owner;
      if (sel === '[data-slot="embedded-tweet-frame"]') return g._embedded ? g : null;
      return null;
    }
  };
  return g;
}

function makeTweet(groups, markers) {
  const t = {
    querySelectorAll(sel) {
      if (/data-engagement-action/.test(sel)) return markers || [];
      if (sel === CONFIG_BASE.actionBarSelector) return groups || [];
      return [];
    }
  };
  (groups || []).forEach(g => { if (!g._owner) g._owner = t; });
  return t;
}

// ===================== M2-A: Aktionsleiste / Identität =====================
test('R01 Aktionsleiste: Engagement-Gruppe eines eingebetteten Artikels wird ignoriert', () => {
  const ctx = context({}, [B_ACTION]);
  const groups = [];
  const outer = makeTweet(groups);
  const quotedOwner = { querySelectorAll() { return []; } };
  const foreign = makeGroup({ ariaLabel: '1 Antwort', buttons: 5, owner: quotedOwner });
  const own = makeGroup({ ariaLabel: '2 Antworten', buttons: 5, owner: outer });
  groups.push(foreign, own);
  assert.strictEqual(ctx.findActionBar(outer), own);
});

test('R02 Aktionsleiste: ausgeblendete aria-hidden-Gruppe wird nicht gewaehlt', () => {
  const ctx = context({}, [B_ACTION]);
  const groups = [];
  const outer = makeTweet(groups);
  const hidden = makeGroup({ ariaLabel: '1 Antwort', buttons: 5, owner: outer, ariaHidden: 'true' });
  const visible = makeGroup({ ariaLabel: '2 Antworten', buttons: 5, owner: outer });
  groups.push(hidden, visible);
  assert.strictEqual(ctx.findActionBar(outer), visible);
});

test('R03 Aktionsleiste: Engagement-Marker unter zusaetzlichem Wrapper wird gefunden', () => {
  const ctx = context({}, [B_ACTION]);
  const outer = makeTweet([]);
  const bar = makeGroup({ buttons: 5, owner: outer });
  const wrapper = {
    parentElement: bar,
    querySelectorAll() { return []; },
    querySelector() { return null; },
    getAttribute() { return null; }
  };
  const marker = { parentElement: wrapper };
  const withMarker = makeTweet([], [marker]);
  bar._owner = withMarker;
  assert.strictEqual(ctx.findActionBar(withMarker), bar);
});

test('R04 Identitaet: Artikel ohne Status-/Relay-Signal liefert keine erfundene ID', () => {
  const ctx = identityContext();
  const tweet = {
    querySelectorAll() { return []; },
    querySelector() { return null; },
    closest() { return null; }
  };
  assert.strictEqual(ctx.getTweetId(tweet), null);
});

test('R05 UI: processTweet injiziert ohne belastbare Beitrags-ID keinen Button und plant Recheck', () => {
  let created = 0, rechecks = 0, prefetched = 0;
  const ctx = context({
    runningDownloads: new Map(),
    runningDownloadsByTweet: new Map(),
    log: { info() {}, warn() {}, error() {} },
    getTweetId() { return null; },
    hasMediaIndicator() { return true; },
    createButton() { created++; return {}; },
    observeForPrefetch() { prefetched++; },
    scheduleTweetRecheck() { rechecks++; },
    bindRunningDownloadButton() {},
    detachRunningDownloadButton() {}
  }, [B_PROCESS]);
  const tweet = {
    isConnected: true, dataset: {},
    closest() { return null; },
    querySelector() { return null; }
  };
  ctx.processTweet(tweet);
  assert.strictEqual(created, 0);
  assert.strictEqual(prefetched, 0);
  assert.strictEqual(rechecks, 1);
});

test('R16 UI/Diagnose: Klick ohne belastbare Beitrags-ID endet sichtbar ohne Download', async () => {
  const warnings = [], errors = [], downloads = [];
  const ctx = context({
    getTweetId() { return null; },
    log: { info() {}, warn(m) { warnings.push(m); }, error(m) { errors.push(m); } },
    flashError(btn, msg) { btn._flashed = msg; },
    runningDownloads: new WeakMap(),
    runningDownloadsByTweet: new Map(),
    bindRunningDownloadButton(task, btn) { runningDownloadsSet(ctx, task, btn); },
    getHandle() { return 'u'; },
    renderedTweetMedia() { return []; },
    getCachedItems() { return null; },
    broadcastFromDom() { return null; },
    loadItemsLive() { return Promise.resolve({ items: [{ url: 'https://pbs.twimg.com/media/ID.jpg', ext: 'jpg' }], apiStatus: null }); },
    ensureNotCancelled() {},
    setTaskProgress() {},
    findMediaElement() { return null; },
    findConnectedTweetById() { return null; },
    firstDomMediaExtension() { return null; },
    mergeDomItems(t, items) { return Promise.resolve(items); },
    selectDownloadFile() { return Promise.resolve(null); },
    formatFilename(t, d) { return '@' + d.handle + '_' + d.id + '.' + d.ext; },
    getFilenameTemplate() { return ''; },
    sanitizeFilenamePart(v) { return v; },
    saveAsMode: 'first',
    downloadUrl(url, name) { downloads.push(name); return Promise.resolve(); },
    hideProgress() {},
    setBusy() {},
    closeCancelPopup() {},
    isCancellation() { return false; }
  }, [B_CLICK]);
  function runningDownloadsSet(c, task, btn) { c.runningDownloads.set(btn, task); }
  const btn = { disabled: false, title: '', classList: { add() {}, remove() {} } };
  let thrown = null;
  try { await ctx.onDownloadClick({}, btn); } catch (e) { thrown = e; }
  assert.ifError(thrown);
  assert.strictEqual(downloads.length, 0);
  assert.match(String(btn._flashed || ''), /Beitrags-ID nicht erkennbar/);
  assert.ok(warnings.some(w => /Beitrags-ID nicht erkennbar/.test(w)));
});

// ===================== M2-B: DOM-Medien / Poster =====================
test('R06 DOM-Medien: video[poster] ohne separates Poster-img bleibt als Quelle erhalten', () => {
  const ctx = domContext();
  const tweet = new El('article', { 'data-testid': 'tweet' });
  const poster = 'https://pbs.twimg.com/amplify_video_thumb/POSTER_ONLY/img/x.jpg?format=jpg&name=medium';
  tweet.append(new El('video', { poster }));
  assert.deepStrictEqual(Array.from(ctx.extractDomMedia(tweet)), [poster]);
});

test('R07 DOM-Medien: GIF-Poster auf video ohne img wird zur echten MP4-Quelle normalisiert', () => {
  const ctx = domContext();
  const tweet = new El('article', { 'data-testid': 'tweet' });
  tweet.append(new El('video', { poster: 'https://pbs.twimg.com/tweet_video_thumb/GIF_ONLY?format=jpg&name=small' }));
  assert.deepStrictEqual(Array.from(ctx.extractDomMedia(tweet)), ['https://video.twimg.com/tweet_video/GIF_ONLY.mp4']);
});

test('R08 DOM-Medien: gleiches Poster als img und video[poster] wird dedupliziert', () => {
  const ctx = domContext();
  const tweet = new El('article', { 'data-testid': 'tweet' });
  const poster = 'https://pbs.twimg.com/amplify_video_thumb/DEDUP/img/x.jpg?format=jpg&name=medium';
  tweet.append(new El('img', { src: poster }));
  tweet.append(new El('video', { poster }));
  assert.strictEqual(ctx.extractDomMedia(tweet).length, 1);
});

test('R09 Sicherheit: unzulaessige Poster-/Fremd-URLs werden verworfen', () => {
  const ctx = domContext();
  const tweet = new El('article', { 'data-testid': 'tweet' });
  tweet.append(new El('video', { poster: 'https://evil.example/poster.jpg' }));
  tweet.append(new El('video', { poster: 'https://pbs.twimg.com/profile_images/1/avatar.jpg' }));
  tweet.append(new El('video', { poster: 'http://pbs.twimg.com/amplify_video_thumb/X/img/x.jpg' }));
  assert.deepStrictEqual(Array.from(ctx.extractDomMedia(tweet)), []);
});

// ===================== M2-C: API-Schema / HLS-Fallbacks =====================
test('R10 API-Schema: leere extended_entities verdraengt vollstaendige mediaDetails nicht', () => {
  const ctx = apiContext();
  const data = {
    rest_id: '9001',
    legacy: { extended_entities: { media: [] } },
    mediaDetails: [{ type: 'photo', media_url_https: 'https://pbs.twimg.com/media/COMPLETE.jpg' }]
  };
  const media = ctx.parseApiData(data, '9001').media;
  assert.strictEqual(media.length, 1);
  assert.strictEqual(media[0].url, 'https://pbs.twimg.com/media/COMPLETE.jpg?name=orig');
  assert.strictEqual(media[0].ext, 'jpg');
});

test('R11 API-Schema: snake_case media_details wird tolerant erkannt', () => {
  const ctx = apiContext();
  const data = {
    rest_id: '9002',
    media_details: [{
      type: 'video',
      video_info: {
        variants: [
          { content_type: 'video/mp4', bitrate: 832000, url: 'https://video.twimg.com/amplify_video/9002/vid/avc1/640x360/ok.mp4' },
          { content_type: 'application/x-mpegURL', url: 'https://video.twimg.com/amplify_video/9002/pl/master.m3u8' }
        ]
      }
    }]
  };
  const media = ctx.parseApiData(data, '9002').media;
  assert.strictEqual(media.length, 1);
  assert.strictEqual(media[0].url, 'https://video.twimg.com/amplify_video/9002/vid/avc1/640x360/ok.mp4');
  assert.strictEqual(media[0].ext, 'mp4');
});

test('R12 API-Schema: unbrauchbare/fremde Varianten liefern kontrolliert leere Medien', () => {
  const ctx = apiContext();
  assert.deepStrictEqual(Array.from(ctx.parseApiData(null, '9003').media), []);
  assert.deepStrictEqual(Array.from(ctx.parseApiData({ unknown: { nested: [] } }, '9003').media), []);
  const foreign = ctx.apiMediaFromTweet({
    legacy: { extended_entities: { media: [{
      type: 'video', video_info: { variants: [{ content_type: 'video/mp4', url: 'https://evil.example/v.mp4' }] }
    }] } }
  });
  assert.deepStrictEqual(Array.from(foreign), []);
});

test('R13 HLS-Auswahl: Master bleibt vor Variante/Audio bevorzugt', () => {
  const ctx = hlsContext();
  const slot = {
    progressive: null,
    master: 'https://video.twimg.com/amplify_video/ID/pl/master.m3u8?tag=29&tp=1',
    variant: 'https://video.twimg.com/amplify_video/ID/pl/avc1/1280x720/v.m3u8',
    audio: 'https://video.twimg.com/amplify_video/ID/pl/mp4a/128000/a.m3u8'
  };
  const pick = ctx.pickVideoSource(slot, false);
  assert.strictEqual(pick.url, slot.master);
  assert.strictEqual(pick.audioUrl, null);
  assert.strictEqual(pick.missingAudio, false);
});

test('R14 HLS-Audio: Variante+Audio kombiniert, Variante allein nur als markierter Notnagel', () => {
  const ctx = hlsContext();
  const variant = 'https://video.twimg.com/amplify_video/ID/pl/avc1/1280x720/v.m3u8';
  const audio = 'https://video.twimg.com/amplify_video/ID/pl/mp4a/128000/a.m3u8';
  const combined = ctx.pickVideoSource({ variant, audio }, false);
  assert.strictEqual(combined.url, variant);
  assert.strictEqual(combined.audioUrl, audio);
  assert.strictEqual(combined.missingAudio, false);
  assert.strictEqual(ctx.pickVideoSource({ variant, audio: null }, false), null);
  const last = ctx.pickVideoSource({ variant, audio: null }, true);
  assert.strictEqual(last.url, variant);
  assert.strictEqual(last.missingAudio, true);
});

test('R15 Sicherheit: Medien-Allowlist lehnt HTTP, Fremdhosts und Profilbilder ab', () => {
  const ctx = domContext();
  assert.strictEqual(ctx.normalizeMediaUrl('http://video.twimg.com/tweet_video/A.mp4'), null);
  assert.strictEqual(ctx.normalizeMediaUrl('https://evil.example/tweet_video/A.mp4'), null);
  assert.strictEqual(ctx.normalizeMediaUrl('https://pbs.twimg.com/profile_images/1/a.jpg'), null);
  assert.strictEqual(ctx.normalizeMediaUrl('https://pbs.twimg.com/card_img/POSTER'),
    'https://pbs.twimg.com/card_img/POSTER');
});
