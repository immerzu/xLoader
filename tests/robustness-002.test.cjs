// XL-ROBUST-002: Reviewbefunde R-A1 bis R-A4.
// Aufruf: node tests/robustness-002.test.cjs [Pfad zu xLoader.user.js]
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
const B_PROCESS = slice('function processTweet(', 'function scanInitial(');
const B_SCAN = slice('function scanInitial(', '// ============================ MutationObserver');
const B_MUTATION = slice('var pendingNodes = [];', '// ================================ Initialisierung');
const B_NORMBASE = slice('function normBase(', 'function findPosterElementByMediaId');
const B_MERGE = slice('async function mergeDomItems(', '/**\n     * Live-Fallback für den Klick');

const AT_OB = (s) => Buffer.from(String(s), 'base64').toString('binary');

function apiContext() {
  const ctx = {
    URL, atob: AT_OB,
    CONFIG: { tweetSelector: 'article', api: { localStorageKey: 'xloader-live-token', liveTokenTtlMs: 3600000 } },
    localStorage: { getItem() { return null; }, setItem() {} },
    performance: { getEntriesByType() { return []; } },
    log: { info() {}, warn() {}, error() {} }
  };
  vm.createContext(ctx);
  for (const block of [B_DOM, B_API, B_EXT]) vm.runInContext(block, ctx);
  return ctx;
}

function identityContext() {
  const ctx = {
    URL, atob: AT_OB,
    CONFIG: { tweetSelector: 'article' },
    performance: { getEntriesByType() { return []; } }
  };
  vm.createContext(ctx);
  for (const block of [B_DOM, B_NAMES]) vm.runInContext(block, ctx);
  return ctx;
}

// ===================== R-A1: API-Mediendubletten =====================
function videoMedia(id, resolution, bitrate, filename) {
  return {
    type: 'video',
    video_info: {
      variants: [{
        content_type: 'video/mp4', bitrate,
        url: `https://video.twimg.com/amplify_video/${id}/vid/avc1/${resolution}/${filename}.mp4`
      }]
    }
  };
}

test('R-A1 doppelte Media-ID aus extended_entities und mediaDetails ergibt ein Medium mit besserer Variante', () => {
  const ctx = apiContext();
  const tweet = {
    rest_id: '7001',
    legacy: { extended_entities: { media: [videoMedia('5550001', '640x360', 256000, 'low')] } },
    mediaDetails: [videoMedia('5550001', '1280x720', 2176000, 'high')]
  };
  const media = ctx.parseApiData(tweet, '7001').media;
  assert.strictEqual(media.length, 1);
  assert.match(media[0].url, /1280x720\/high\.mp4$/);
  assert.strictEqual(media[0].ext, 'mp4');
});

test('R-A1 umgekehrte Quellenreihenfolge: hoehere Variante aus mediaDetails gewinnt ebenfalls', () => {
  const ctx = apiContext();
  const tweet = {
    rest_id: '7002',
    legacy: { extended_entities: { media: [videoMedia('5550002', '1280x720', 2176000, 'high')] } },
    mediaDetails: [videoMedia('5550002', '640x360', 256000, 'low')]
  };
  const media = ctx.parseApiData(tweet, '7002').media;
  assert.strictEqual(media.length, 1);
  assert.match(media[0].url, /1280x720\/high\.mp4$/);
});

test('R-A1 echte Mehrfachmedien verschiedener Media-IDs bleiben erhalten', () => {
  const ctx = apiContext();
  const tweet = {
    rest_id: '7003',
    legacy: { extended_entities: { media: [videoMedia('5550003', '640x360', 256000, 'a')] } },
    mediaDetails: [
      { type: 'photo', media_url_https: 'https://pbs.twimg.com/media/PHOTO7003.jpg' },
      videoMedia('5550004', '1280x720', 2176000, 'b')
    ]
  };
  const media = ctx.parseApiData(tweet, '7003').media;
  assert.strictEqual(media.length, 3);
  assert.match(media[0].url, /amplify_video\/5550003\//);
  assert.match(media[1].url, /^https:\/\/pbs\.twimg\.com\/media\/PHOTO7003\.jpg\?name=orig$/);
  assert.match(media[2].url, /amplify_video\/5550004\//);
});

// ===================== R-A2: widerspruechliche Identitaet =====================
test('R-A2 widerspruechliche Relay-restId und Permalink-ID werden abgelehnt', () => {
  const ctx = identityContext();
  const tweet = {
    __reactFiber$test: {
      memoizedProps: { tweet: { permalink: { restId: '9001', href: '/author/status/9002' } } },
      return: null
    }
  };
  assert.strictEqual(ctx.getTweetId(tweet), null);
  const info = ctx.reactTweetInfo(tweet);
  assert.ok(info && info.conflict === true && !info.id, 'Konflikt muss markiert sein: ' + JSON.stringify(info));
});

test('R-A2 widerspruechliche __id gegen restId wird abgelehnt', () => {
  const ctx = identityContext();
  const tweet = {
    __reactFiber$test: {
      memoizedProps: { tweet: {
        permalink: { restId: '9003', href: '/author/status/9003' },
        __id: Buffer.from('Tweet:9004').toString('base64')
      } },
      return: null
    }
  };
  assert.strictEqual(ctx.getTweetId(tweet), null);
});

test('R-A2 konsistente Signale liefern ID und Handle weiterhin', () => {
  const ctx = identityContext();
  const tweet = {
    __reactFiber$test: {
      memoizedProps: { tweet: { permalink: { restId: '9005', href: '/author/status/9005' } } },
      return: null
    }
  };
  const info = ctx.reactTweetInfo(tweet);
  assert.strictEqual(info.id, '9005');
  assert.strictEqual(info.handle, 'author');
  assert.strictEqual(ctx.getTweetId(tweet), '9005');
});

test('R-A2 processTweet injiziert bei Identitaetskonflikt keinen Button und keinen Prefetch', () => {
  const ctx = identityContext();
  vm.runInContext(B_PROCESS, ctx);
  let created = 0, prefetched = 0, rechecks = 0;
  Object.assign(ctx, {
    runningDownloads: new Map(), runningDownloadsByTweet: new Map(),
    log: { info() {}, warn() {}, error() {} },
    hasMediaIndicator() { return true; },
    createButton() { created++; return {}; },
    observeForPrefetch() { prefetched++; },
    scheduleTweetRecheck() { rechecks++; },
    bindRunningDownloadButton() {}, detachRunningDownloadButton() {}
  });
  const tweet = {
    isConnected: true, dataset: {},
    closest() { return null; },
    querySelector() { return null; },
    __reactFiber$test: {
      memoizedProps: { tweet: { permalink: { restId: '9001', href: '/author/status/9002' } } },
      return: null
    }
  };
  ctx.processTweet(tweet);
  assert.strictEqual(created, 0);
  assert.strictEqual(prefetched, 0);
  assert.strictEqual(rechecks, 1);
});

test('R-A2 renderedTweetMedia verwirft widerspruechliche Tweet-Props', () => {
  const ctx = apiContext();
  const conflictTweet = {
    rest_id: '9001',
    permalink: { restId: '9001', href: '/author/status/9002' },
    legacy: { extended_entities: { media: [videoMedia('9001', '1280x720', 2176000, 'bad')] } }
  };
  const el = {
    __reactFiber$test: { memoizedProps: { tweet: conflictTweet }, return: null }
  };
  assert.strictEqual(ctx.renderedTweetMedia(el, '9001').length, 0);
});

// ===================== R-A3: DOM-Mediendubletten =====================
function mergeContext(domUrls, resolvedMap) {
  const ctx = {
    URL, atob: AT_OB,
    CONFIG: { tweetSelector: 'article' },
    ensureNotCancelled() {},
    performanceHlsFromTweet() { return []; },
    renderedTweetMedia() { return []; },
    getTweetId() { return '8001'; },
    extractDomMedia() { return domUrls.slice(); },
    resolvePosterVideoUrls: async () => resolvedMap,
    hlsUrl: url => /\.m3u8(?:\?|$)/i.test(url),
    isVideoPosterUrl: url => /^https:\/\/pbs\.twimg\.com\/(?:amplify_video_thumb|ext_tw_video_thumb)\//.test(url)
  };
  vm.createContext(ctx);
  for (const block of [B_EXT, B_NORMBASE, B_MERGE]) vm.runInContext(block, ctx);
  return ctx;
}

const DIRECT_MP4 = 'https://video.twimg.com/amplify_video/555/vid/avc1/1280x720/v.mp4';
const POSTER_555 = 'https://pbs.twimg.com/amplify_video_thumb/555/img/poster.jpg';

test('R-A3 direkte MP4-Quelle plus Poster mit gleicher Media-ID ergibt genau ein Medium', async () => {
  const ctx = mergeContext([DIRECT_MP4, POSTER_555], { '555': { url: DIRECT_MP4 } });
  const items = await ctx.mergeDomItems({}, []);
  assert.strictEqual(items.length, 1);
  assert.strictEqual(items[0].url, DIRECT_MP4);
  assert.strictEqual(items[0].ext, 'mp4');
  assert.strictEqual(items.unresolved.length, 0);
});

test('R-A3 Poster vor direkter MP4-Quelle ergibt ebenfalls genau ein Medium', async () => {
  const ctx = mergeContext([POSTER_555, DIRECT_MP4], { '555': { url: DIRECT_MP4 } });
  const items = await ctx.mergeDomItems({}, []);
  assert.strictEqual(items.length, 1);
  assert.strictEqual(items[0].url, DIRECT_MP4);
  assert.strictEqual(items.unresolved.length, 0);
});

test('R-A3 doppeltes Poster derselben Media-ID wird nur einmal verarbeitet', async () => {
  const poster = 'https://pbs.twimg.com/amplify_video_thumb/777/img/p.jpg';
  const resolved = 'https://video.twimg.com/amplify_video/777/vid/avc1/640x360/x.mp4';
  const ctx = mergeContext([poster, poster], { '777': { url: resolved } });
  const items = await ctx.mergeDomItems({}, []);
  assert.strictEqual(items.length, 1);
  assert.strictEqual(items[0].url, resolved);
});

test('R-A3 echte mehrere Poster werden weiterhin beide aufgeloest', async () => {
  const p1 = 'https://pbs.twimg.com/amplify_video_thumb/601/img/p.jpg';
  const p2 = 'https://pbs.twimg.com/amplify_video_thumb/602/img/p.jpg';
  const u1 = 'https://video.twimg.com/amplify_video/601/vid/avc1/640x360/a.mp4';
  const u2 = 'https://video.twimg.com/amplify_video/602/vid/avc1/640x360/b.mp4';
  const ctx = mergeContext([p1, p2], { '601': { url: u1 }, '602': { url: u2 } });
  const items = await ctx.mergeDomItems({}, []);
  assert.strictEqual(items.length, 2);
  assert.deepStrictEqual(Array.from(items, i => i.url), [u1, u2]);
});

// ===================== R-A4: adaptive Beitragserkennung =====================
const selectorMatch = source.match(/tweetSelector:\s*'([^']+)'/);
assert.ok(selectorMatch, 'CONFIG.tweetSelector nicht gefunden');
const actualTweetSelector = selectorMatch[1];

function selectorMatches(el, selector) {
  return String(selector).split(',').some(part => {
    part = part.trim();
    if (part === 'article') return el.tagName === 'ARTICLE';
    if (part === '[role="article"]' || part === "[role='article']") {
      return el.getAttribute && el.getAttribute('role') === 'article';
    }
    if (part === '[data-testid="tweet"]' || part === "[data-testid='tweet']") {
      return el.getAttribute && el.getAttribute('data-testid') === 'tweet';
    }
    if (part === 'button[data-xloader]') {
      return el.tagName === 'BUTTON' && el.getAttribute && el.getAttribute('data-xloader') !== null;
    }
    if (part === '[data-slot="embedded-tweet-frame"]') {
      return el.getAttribute && el.getAttribute('data-slot') === 'embedded-tweet-frame';
    }
    return false;
  });
}

function containerMock(tagName, attrs) {
  const el = {
    tagName, attrs: attrs || {}, isConnected: true, dataset: {}, parentElement: null,
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null; },
    matches(sel) { return selectorMatches(this, sel); },
    closest(sel) {
      let n = this;
      while (n) {
        if (selectorMatches(n, sel)) return n;
        n = n.parentElement || null;
      }
      return null;
    },
    querySelectorAll(sel) {
      if (sel === 'button[data-xloader]' || sel === 'video' || sel === 'img' || sel === 'time') return [];
      return [];
    },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  };
  return el;
}

function scanContext(container) {
  const created = [];
  const ctx = {
    CONFIG: { tweetSelector: actualTweetSelector, btnAttribute: 'data-xloader' },
    document: {
      querySelectorAll(sel) {
        return selectorMatches(container, sel) ? [container] : [];
      }
    },
    runningDownloads: new Map(), runningDownloadsByTweet: new Map(),
    log: { info() {}, warn() {}, error() {} },
    hasMediaIndicator() { return true; },
    getTweetId() { return '9100'; },
    createButton(t) { created.push(t); return {}; },
    observeForPrefetch() {},
    scheduleTweetRecheck() {},
    bindRunningDownloadButton() {},
    detachRunningDownloadButton() {}
  };
  vm.createContext(ctx);
  vm.runInContext(B_PROCESS + B_SCAN, ctx);
  return { ctx, created };
}

test('R-A4 Konfiguration unterstuetzt role=article und data-testid=tweet als Fallback', () => {
  assert.ok(/\barticle\b/.test(actualTweetSelector), 'article muss erhalten bleiben');
  assert.ok(/\[role=["']article["']\]/.test(actualTweetSelector),
    'role=article-Fallback fehlt: ' + actualTweetSelector);
  assert.ok(/\[data-testid=["']tweet["']\]/.test(actualTweetSelector),
    'data-testid=tweet-Fallback fehlt: ' + actualTweetSelector);
});

test('R-A4 initialer Scan erkennt div role=article statt article', () => {
  const container = containerMock('DIV', { role: 'article', 'data-href': '/author/status/9100' });
  const r = scanContext(container);
  r.ctx.scanInitial();
  assert.strictEqual(r.created.length, 1);
  assert.strictEqual(r.created[0], container);
});

test('R-A4 MutationObserver-Aufnahme erkennt neu eingefuegten role=article-Container', () => {
  const container = containerMock('DIV', { role: 'article' });
  const processed = [];
  const ctx = {
    CONFIG: { tweetSelector: actualTweetSelector },
    Node: { ELEMENT_NODE: 1 },
    requestAnimationFrame(fn) { fn(); },
    processTweet(t) { processed.push(t); }
  };
  vm.createContext(ctx);
  vm.runInContext(B_MUTATION, ctx);
  const wrapper = {
    nodeType: 1,
    closest() { return null; },
    querySelectorAll(sel) { return selectorMatches(container, sel) ? [container] : []; }
  };
  ctx.scheduleProcess([wrapper]);
  assert.deepStrictEqual(processed, [container]);
});

test('R-A4 initialer Scan erkennt div mit data-testid=tweet', () => {
  const container = containerMock('DIV', { 'data-testid': 'tweet', 'data-href': '/author/status/9102' });
  const r = scanContext(container);
  r.ctx.scanInitial();
  assert.strictEqual(r.created.length, 1);
});

test('R-A4 native article-Container bleiben erkannt', () => {
  const container = containerMock('ARTICLE', { 'data-href': '/author/status/9101' });
  const r = scanContext(container);
  r.ctx.scanInitial();
  assert.strictEqual(r.created.length, 1);
});
