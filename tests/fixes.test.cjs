// xLoader — gezielter Fixtest für die Befunde aus HANDOVER_v1.0.23 §12.
// Extrahiert die echten Funktionsblöcke aus xLoader.user.js und prüft sie mit
// leichtgewichtigem DOM-/Performance-Mock. Kein Browser, kein Netz.
// Aufruf: node fixes-test.js [Pfad zu xLoader.user.js]
// Erwartung: gegen v1.0.23 (unbehoben) ROT, gegen die lokale Fixfassung GRÜN.
'use strict';
const fs = require('fs');
const path = require('path');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const SRC = fs.readFileSync(SRC_PATH, 'utf8');

function slice(from, to) {
  const a = SRC.indexOf(from);
  const b = a < 0 ? -1 : SRC.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('Marker nicht gefunden: ' + from + ' / ' + to);
  return SRC.slice(a, b);
}

// ---- CONFIG-Mock (nur benötigte Felder) ----
const CONFIG = {
  mediaSelectors: ['img', 'video', 'source'],
  tweetSelector: 'article[data-testid="tweet"]',
  containerSelector: '[data-testid="videoPlayer"],[data-testid="videoComponent"],[data-testid="tweetPhoto"],[data-testid="tweetVideo"]',
  dataUrlAttrs: ['data-src', 'data-url', 'data-image-url', 'data-video-url', 'data-media-url'],
  btnAttribute: 'data-xloader',
  recheckDelayMs: 2000,
  cacheTtlMs: 5 * 60 * 1000,
  maxParallelPrefetch: 3,
  maxPrefetchQueue: 30,
  maxCacheEntries: 200,
  maxPrefetchSeenEntries: 500,
  performanceEntryMaxAgeMs: 30000,
  requestTimeoutMs: 60000
};

// ---- Stubs für Nachbarfunktionen ----
const log = { info() {}, warn() {}, error() {} };
function createButton() { return null; }            // Aktionsleiste fehlt
function observeForPrefetch() {}
const runningDownloadsByTweet = new Map();
function bindRunningDownloadButton(task, btn) { task.reboundButton = btn; }
const runningDownloads = new WeakMap();
function detachRunningDownloadButton(task, btn) { task.detachedButton = btn; runningDownloads.delete(btn); }
let apiResponse = { media: [{ url: 'https://pbs.twimg.com/media/API.jpg?name=orig', ext: 'jpg' }] };
function fetchTweetData() { return Promise.resolve({}); }
function parseApiData() { return apiResponse; }
function renderedTweetMedia() { return []; } // Isolierter Legacy-Fix-Harness; echte Props separat getestet.
function ensureNotCancelled(signal) { if (signal && signal.aborted) throw new Error('abgebrochen'); }
function abortableDelay(ms) { return new Promise(resolve => realSetTimeout(resolve, ms)); }
function isCancellation(err, signal) { return !!(signal && signal.aborted) || !!(err && err.name === 'AbortError'); }

// ---- Timer: kurze Delays (Poll-Schleife) echt, lange Delays nur registriert ----
const realSetTimeout = global.setTimeout;
const longTimers = [];
global.setTimeout = function (fn, ms) {
  if (ms >= 1000) { longTimers.push({ fn, ms }); return longTimers.length; }
  return realSetTimeout(fn, ms);
};
function drainLongTimers(ms) {
  let guard = 0;
  for (;;) {
    const idx = longTimers.findIndex(t => t.ms === ms);
    if (idx < 0 || guard++ > 20) return;
    longTimers.splice(idx, 1)[0].fn();
  }
}

// ---- Performance-Mock: erster Abruf leer, danach Player-Ressourcen sichtbar ----
const perfEntries = [
  'https://video.twimg.com/amplify_video/ID1/vid/avc1/1280x720/a.mp4',
  'https://video.twimg.com/amplify_video/ID2/vid/avc1/1920x1080/b.mp4'
];
const perf = {
  entries: perfEntries,
  totalCalls: 0,
  cycleCalls: 0,
  clears: 0,
  clearResourceTimings() { this.clears++; this.cycleCalls = 0; },
  getEntriesByType() {
    this.totalCalls++;
    this.cycleCalls++;
    return this.cycleCalls >= 2 ? this.entries.map(n => ({ name: n })) : [];
  },
  getEntriesByName() { return []; }
};
Object.defineProperty(globalThis, 'performance', { value: perf, configurable: true, writable: true });

// ---- Mini-DOM ----
class El {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase();
    this.attrs = attrs;
    this.children = [];
    this.parent = null;
    this.dataset = {};
    this.isConnected = true;
    this.style = {};
    this._src = attrs.src || '';
    this._srcset = attrs.srcset || '';
    this.src = this._src;
    this.currentSrc = this._src;
    this.clicked = 0;
  }
  append(child) { child.parent = this; this.children.push(child); return child; }
  getAttribute(name) {
    if (name === 'src') return this._src || null;
    if (name === 'srcset') return this._srcset || null;
    return (name in this.attrs) ? String(this.attrs[name]) : null;
  }
  matches(sel) { return matchSel(this, sel); }
  closest(sel) { let n = this; while (n) { if (matchSel(n, sel)) return n; n = n.parent; } return null; }
  querySelectorAll(sel) {
    const out = [];
    (function walk(n) { for (const c of n.children) { if (matchSel(c, sel)) out.push(c); walk(c); } })(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  get parentElement() { return this.parent; }
  click() { this.clicked++; }
  pause() { this.pauseCalls = (this.pauseCalls || 0) + 1; this.paused = true; }
}

function matchSel(el, sel) {
  sel = sel.trim();
  if (sel.includes(',')) return sel.split(',').some(s => matchSel(el, s));
  if (sel.includes(' ')) {
    const parts = sel.split(/\s+/);
    const last = parts.pop();
    if (!matchSel(el, last)) return false;
    const ancestor = parts[parts.length - 1];
    let n = el.parent;
    while (n) { if (matchSel(n, ancestor)) return true; n = n.parent; }
    return false;
  }
  const m = sel.match(/^([a-z*]+)?(\[([a-z-]+)(?:(\^?=|\*=)"([^"]*)")?\])?$/i);
  if (!m) return false;
  if (m[1] && m[1] !== '*' && el.tagName !== m[1].toUpperCase()) return false;
  if (m[3]) {
    const v = el.getAttribute(m[3]);
    if (v === null) return false;
    if (m[5] !== undefined) {
      if (m[4] === '^=') return v.indexOf(m[5]) === 0;
      if (m[4] === '*=') return v.indexOf(m[5]) >= 0;
      return v === m[5];
    }
  }
  return true;
}

// ---- DOM-Fabriken ----
const img = (src, srcset) => new El('img', { src, srcset });
const div = testid => new El('div', { 'data-testid': testid });
const article = () => new El('article', { 'data-testid': 'tweet' });
const link = href => new El('a', { href });
const photo = () => new El('div', { 'data-testid': 'tweetPhoto' });

// ---- Funktionsblöcke aus dem Skript extrahieren und evaluieren ----
const B_dom = slice('// ============================ DOM-Medien-Extraktion', '// ============================ X-API');
const B_names = slice('function getHandle(tweet)', 'function sanitizeFilenamePart');
const B_names2 = slice('function sanitizeFilenamePart', '// ============================ Download-Mechanismus');
const B_merge = slice('function normBase(url)', 'async function loadItemsLive');
const B_prefetch = slice('// Cache: tweetId -> { items', '// ============================ Metadaten');
const B_scan = slice('// Maximale Anzahl Medien-Rechecks pro Tweet', 'function scanInitial');

eval([B_dom, B_names, B_names2, B_merge, B_prefetch, B_scan].join('\n') + `
;globalThis.__x = {
  extractDomMedia, findMediaElement, hasMediaIndicator, getHandle, getTweetId, findConnectedTweetById,
  extFromUrl, mediaIdOf, normBase, mergeDomItems, resolvePosterVideoUrls, originalVideoConfirmedSilent, findPosterElementByMediaId, clickVideoPlayerToPlay,
  prefetch, failPrefetch, prefetchSeen, prefetchRetries, mediaCache,
  getCachedItems, prefetchQueue, processTweet, runningDownloadsByTweet, runningDownloads
};`);
const X = globalThis.__x;

// ---- Prüfrahmen ----
let failures = 0;
function check(name, cond, detail) {
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + name + (cond ? '' : '  => ' + detail));
  if (!cond) failures++;
}
const sleep = ms => new Promise(r => realSetTimeout(r, ms));

(async function main() {
  // ===== F1: getHandle bei quoted Tweet =====
  const outer = article();
  const outerName = div('User-Name');
  outerName.append(link('/outer_user'));
  outer.append(outerName);
  const quoted = article();
  const qName = div('User-Name');
  qName.append(link('/quoted_user'));
  quoted.append(qName);
  const qPhoto = photo();
  qPhoto.append(img('https://pbs.twimg.com/media/Q1.jpg?format=jpg&name=large'));
  quoted.append(qPhoto);
  outer.append(quoted);
  check('F1 getHandle: Medien im quoted Tweet => Autor des quoted Tweets',
    X.getHandle(outer) === 'quoted_user', 'erhalten: ' + X.getHandle(outer));
  const plain = article();
  const pName = div('User-Name');
  pName.append(link('/plain_user'));
  plain.append(pName);
  const pPhoto = photo();
  pPhoto.append(img('https://pbs.twimg.com/media/P1.jpg?format=jpg&name=large'));
  plain.append(pPhoto);
  check('F1b getHandle: normaler Tweet => eigener Autor',
    X.getHandle(plain) === 'plain_user', 'erhalten: ' + X.getHandle(plain));

  // ===== F2: processTweet plant Recheck, wenn die Aktionsleiste fehlt =====
  longTimers.length = 0;
  const late = plain; // Medien vorhanden, createButton liefert null (Stub)
  X.processTweet(late);
  const immediateTimers = longTimers.filter(t => t.ms === 2000).length;
  drainLongTimers(2000);
  check('F2 processTweet: fehlende Aktionsleiste => Recheck bis MAX_TWEET_RECHECKS',
    late.dataset.xloaderRechecked === '3' && immediateTimers >= 1,
    'dataset=' + late.dataset.xloaderRechecked + ', Timer=' + immediateTimers);

  // Bereits vorhandener Button, dessen Badge durch X entfernt wurde: Zustand
  // des laufenden Tweet-Downloads muss erneut an denselben Button gebunden werden.
  const recycled = article();
  recycled.append(link('/user/status/123456789'));
  recycled.append(img('https://pbs.twimg.com/media/DOM.jpg'));
  const existingButton = new El('button', { 'data-xloader': '1' });
  recycled.append(existingButton);
  const runningTask = {};
  X.runningDownloadsByTweet.set('123456789', runningTask);
  X.processTweet(recycled);
  check('F2b processTweet: vorhandener Button erhält laufenden Zustand erneut',
    runningTask.reboundButton === existingButton, 'Button wurde nicht erneut gebunden');
  X.runningDownloadsByTweet.delete('123456789');

  const reused = article();
  reused.append(link('/user/status/987654321'));
  reused.append(img('https://pbs.twimg.com/media/REUSED.jpg'));
  const reusedButton = new El('button', { 'data-xloader': '1' });
  reused.append(reusedButton);
  const oldTask = { tweetId: '123456789' };
  X.runningDownloads.set(reusedButton, oldTask);
  X.processTweet(reused);
  check('F2c processTweet: recycelter Button löst falschen alten Tweet-Task',
    oldTask.detachedButton === reusedButton && !X.runningDownloads.has(reusedButton),
    'alter Task blieb am neuen Tweet gebunden');

  // ===== F3: failPrefetch — kein Retry bei 429/401/403, Retry bei transienten Fehlern =====
  longTimers.length = 0;
  X.prefetchSeen.add('T429');
  X.failPrefetch('T429', 'API HTTP 429', 429);
  check('F3a failPrefetch: 429 => kein Retry-Timer',
    longTimers.filter(t => t.ms === 10000).length === 0,
    'Timer: ' + longTimers.map(t => t.ms).join(','));
  longTimers.length = 0;
  X.prefetchSeen.add('TNET');
  X.failPrefetch('TNET', 'API Timeout');
  check('F3b failPrefetch: Timeout (transient) => Retry-Timer bleibt',
    longTimers.filter(t => t.ms === 10000).length === 1,
    'Timer: ' + longTimers.map(t => t.ms).join(','));

  // ===== F4: prefetchSeen nach erfolgreichem Prefetch freigeben =====
  X.prefetchSeen.add('T1');
  X.prefetchQueue.length = 0;
  await X.prefetch('T1');
  check('F4 prefetch: Erfolg => Cache gesetzt, prefetchSeen freigegeben (TTL-Neuladen möglich)',
    X.getCachedItems('T1') !== null && X.prefetchSeen.has('T1') === false,
    'cached=' + (X.getCachedItems('T1') !== null) + ', seen=' + X.prefetchSeen.has('T1'));

  // ===== F5: mergeDomItems löst mehrere Video-Poster in EINEM Poll-Zyklus auf =====
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  const multi = article();
  ['ID1', 'ID2'].forEach(id => {
    const p = photo();
    const player = new El('div', { role: 'button' });
    player.append(img('https://pbs.twimg.com/amplify_video_thumb/' + id + '/img/x.jpg'));
    p.append(player);
    multi.append(p);
  });
  const merged = await X.mergeDomItems(multi, []);
  check('F5a mergeDomItems: beide Poster-MP4s aufgelöst',
    merged.length === 2 && merged.every(i => i.url.indexOf('/vid/avc1/') !== -1),
    JSON.stringify(merged));
  check('F5b mergeDomItems: vorhandene Netzwerkdaten bleiben erhalten (kein clear)',
    perf.clears === 0 && perf.totalCalls >= 2,
    'clears=' + perf.clears + ', calls=' + perf.totalCalls);

  // Bereits laufende Timeline-Videos dürfen nicht durch einen Resolver-Klick
  // pausiert werden; ext_tw_video wird wie amplify_video über die Media-ID erkannt.
  perf.entries = ['https://video.twimg.com/ext_tw_video/ID3/pu/vid/avc1/1280x720/c.mp4'];
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  const playing = article();
  const playingPhoto = photo();
  const playingPlayer = new El('div', { role: 'button' });
  playingPlayer.append(img('https://pbs.twimg.com/ext_tw_video_thumb/ID3/pu/img/x.jpg'));
  const playingVideo = new El('video');playingVideo.paused = false;playingVideo.currentSrc = 'blob:https://x.com/player';
  playingPlayer.append(playingVideo);playingPhoto.append(playingPlayer);playing.append(playingPhoto);
  const playingMerged = await X.mergeDomItems(playing, []);
  check('F5c laufendes ext_tw_video: Quelle erkannt, Player nicht geklickt oder pausiert',
    playingMerged.length === 1 && /ext_tw_video\/ID3/.test(playingMerged[0].url) &&
      playingPlayer.clicked === 0 && !playingVideo.pauseCalls,
    'items=' + JSON.stringify(playingMerged) + ', clicks=' + playingPlayer.clicked + ', pauses=' + playingVideo.pauseCalls);
  perf.entries = perfEntries;

  // ===== F6: Dedup — Poster, dessen Video die API liefert, wird nicht erneut aufgelöst =====
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  const dup = article();
  const dupPhoto = photo();
  const dupPlayer = new El('div', { role: 'button' });
  dupPlayer.append(img('https://pbs.twimg.com/amplify_video_thumb/ID1/img/x.jpg'));
  dupPhoto.append(dupPlayer);
  dup.append(dupPhoto);
  const apiItems = [{ url: perfEntries[0], ext: 'mp4' }];
  const mergedDup = await X.mergeDomItems(dup, apiItems);
  check('F6 mergeDomItems: API-Video + passender DOM-Poster => 1 Item, kein Resolver',
    mergedDup.length === 1 && perf.clears === 0,
    'items=' + mergedDup.length + ', clears=' + perf.clears);

  // ===== F7: getTweetId nimmt den Statuslink am Medien-Element (Regression) =====
  const quotedWithLink = article();
  const qName2 = div('User-Name');
  qName2.append(link('/quoted_user'));
  quotedWithLink.append(qName2);
  const qPhoto2 = photo();
  const mediaLink = link('/quoted_user/status/987654321');
  mediaLink.append(img('https://pbs.twimg.com/media/Q9.jpg?format=jpg&name=large'));
  qPhoto2.append(mediaLink);
  quotedWithLink.append(qPhoto2);
  const outer2 = article();
  const outerName2 = div('User-Name');
  outerName2.append(link('/outer_user'));
  outer2.append(outerName2);
  outer2.append(quotedWithLink);
  check('F7 getTweetId: Statuslink am Medien-Element => quoted Status-ID',
    X.getTweetId(outer2) === '987654321', 'erhalten: ' + X.getTweetId(outer2));

  // ===== F11: x-web-DOM (22.12.2026): Zitat als Badge-Link vor dem eigenen Datums-Link =====
  // Ein Zitat ist kein <article> mehr, sondern ein Link mit Avatar; der eigene
  // Status-Link steht danach im DOM. ID und Handle muessen vom eigenen Post kommen.
  function buildBadgeQuote(withProfileLink) {
    const art = article();
    const badge = link('/Juliedonuts/status/1980664613026066813');
    badge.append(img('https://pbs.twimg.com/profile_images/1/a.jpg'));
    art.append(badge);
    if (withProfileLink) art.append(link('/Stephen_1Q'));
    art.append(link('/Stephen_1Q/status/2135096010632568994'));
    art.append(img('https://pbs.twimg.com/amplify_video_thumb/1980664413393768448/img/x.jpg'));
    return art;
  }
  const badgeWithAuthor = buildBadgeQuote(true);
  check('F11a getTweetId: Zitat-Badge vor eigenem Datums-Link => eigene ID (Handle-Abgleich)',
    X.getTweetId(badgeWithAuthor) === '2135096010632568994', 'erhalten: ' + X.getTweetId(badgeWithAuthor));
  check('F11b getHandle: Zitat-Badge => eigener Autor ueber Profil-Link',
    X.getHandle(badgeWithAuthor) === 'Stephen_1Q', 'erhalten: ' + X.getHandle(badgeWithAuthor));
  const badgeWithoutAuthor = buildBadgeQuote(false);
  check('F11c getTweetId: Zitat-Badge (Avatar) wird ohne Profil-Link uebersprungen',
    X.getTweetId(badgeWithoutAuthor) === '2135096010632568994', 'erhalten: ' + X.getTweetId(badgeWithoutAuthor));
  check('F11d getHandle: Zitat-Badge (Avatar) wird ohne Profil-Link uebersprungen',
    X.getHandle(badgeWithoutAuthor) === 'Stephen_1Q', 'erhalten: ' + X.getHandle(badgeWithoutAuthor));

  // ===== F12: Neues Video-Gruppen-DOM: Play-Button statt Poster-Wrapper klicken =====
  perf.entries = ['https://video.twimg.com/amplify_video/ID9/vid/avc1/1280x720/v9.mp4'];
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  const groupTweet = article();
  const vGroup = new El('div', { role: 'group', 'aria-label': 'Video' });
  const posterWrap = new El('div');
  posterWrap.append(img('https://pbs.twimg.com/amplify_video_thumb/ID9/img/x.jpg'));
  const playBtn = new El('button', { 'aria-label': 'Abspielen' });
  const grpVideo = new El('video'); grpVideo.paused = true;
  vGroup.append(posterWrap); vGroup.append(playBtn); vGroup.append(grpVideo);
  groupTweet.append(vGroup);
  const resolvedGroup = await X.resolvePosterVideoUrls(groupTweet, ['ID9']);
  check('F12a resolvePosterVideoUrls (Video-Gruppe): Play-Button geklickt, nicht der Poster-Wrapper',
    playBtn.clicked === 1 && posterWrap.clicked === 0 && resolvedGroup.ID9 && resolvedGroup.ID9.url === perf.entries[0],
    'playBtn=' + playBtn.clicked + ', posterWrap=' + posterWrap.clicked + ', resolved=' + JSON.stringify(resolvedGroup));
  check('F12b resolvePosterVideoUrls (Video-Gruppe): gefundenes Video pausiert und stummgeschaltet',
    grpVideo.paused === true && grpVideo.pauseCalls === 1 && grpVideo.muted === true,
    'paused=' + grpVideo.paused + ', pauseCalls=' + grpVideo.pauseCalls + ', muted=' + grpVideo.muted);
  perf.entries = perfEntries;
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;

  // ===== F13: Selbst-Zitat: aria-hidden-Overlay mit gleichem Handle vor dem eigenen Datums-Link =====
  function buildSelfQuote(withExtras) {
    const art = article(); const own = 'RDog861', ownId = '2135108923229442067', quotedId = '2135091886989930728';
    art.append(link('/' + own));
    art.append(new El('a', { href: '/' + own + '/status/' + quotedId, 'aria-hidden': 'true' }));
    art.append(link('/' + own + '/status/' + ownId));
    if (withExtras) {
      art.append(link('/' + own + '/status/' + ownId + '/analytics'));
      art.append(link('/' + own + '/status/' + ownId + '/quotes'));
    }
    art.append(img('https://pbs.twimg.com/amplify_video_thumb/ID13/img/x.jpg'));
    return art;
  }
  check('F13a getTweetId: Selbst-Zitat (Overlay gleicher Handle + Analytics/Quotes) => eigene ID',
    X.getTweetId(buildSelfQuote(true)) === '2135108923229442067', 'erhalten: ' + X.getTweetId(buildSelfQuote(true)));
  check('F13b getTweetId: Selbst-Zitat ohne Analytics/Quotes (Gleichstand) => eigener Datums-Link',
    X.getTweetId(buildSelfQuote(false)) === '2135108923229442067', 'erhalten: ' + X.getTweetId(buildSelfQuote(false)));
  check('F13c getHandle: Selbst-Zitat => eigener Autor',
    X.getHandle(buildSelfQuote(true)) === 'RDog861', 'erhalten: ' + X.getHandle(buildSelfQuote(true)));

  // ===== F14: Repost in der Timeline: Repost-Hinweis (/reposter) vor dem Tweet =====
  // Belegt an lana231023/2135248231663579536 (Repost von maikpi70): Der erste
  // reine Profil-Link im <article> ist der Reposter, nicht der Tweet-Autor.
  function buildRepost(withExtras) {
    const art = article();
    art.append(link('/maikpi70')); // "Maik Pittel hat repostet"
    const avatar = link('/lana231023');
    avatar.append(img('https://pbs.twimg.com/profile_images/2050226749623951360/ZIEOz_A0_x96.jpg'));
    art.append(avatar);
    art.append(link('/lana231023')); // Anzeigename
    art.append(link('/lana231023/status/2135248231663579536')); // Datum
    if (withExtras) {
      art.append(link('/lana231023/status/2135248231663579536/analytics'));
      art.append(link('/lana231023/status/2135248231663579536/quotes'));
    }
    art.append(img('https://pbs.twimg.com/amplify_video_thumb/2135248059135115296/img/T0lSUGq_9cy5kQOy?format=webp&name=medium'));
    return art;
  }
  const repost = buildRepost(true);
  check('F14a getHandle: Repost-Hinweis vor dem Tweet => Tweet-Autor statt Reposter',
    X.getHandle(repost) === 'lana231023', 'erhalten: ' + X.getHandle(repost));
  check('F14b getTweetId: Repost-Artikel => Tweet-ID des Original-Tweets',
    X.getTweetId(repost) === '2135248231663579536', 'erhalten: ' + X.getTweetId(repost));
  const repostPlain = buildRepost(false);
  check('F14c getHandle: Repost ohne Analytics/Quotes => Tweet-Autor statt Reposter',
    X.getHandle(repostPlain) === 'lana231023', 'erhalten: ' + X.getHandle(repostPlain));

  // ===== F15: Antwortformular (Reply-Composer) im selben <article> =====
  function buildComposer(composerFirst, withStatus) {
    const art = article();
    const form = new El('form', { 'data-composer': 'v1' });
    const composerAvatar = link('/RanzerIngo');
    composerAvatar.append(img('https://pbs.twimg.com/profile_images/1761322592244305920/7CxNRPU__x96.jpg'));
    form.append(composerAvatar);
    if (composerFirst) art.append(form);
    art.append(link('/lana231023')); // Tweet-Avatar
    if (withStatus) art.append(link('/lana231023/status/2135248231663579536'));
    if (!composerFirst) art.append(form);
    return art;
  }
  const composerLast = buildComposer(false, true);
  check('F15a getHandle: Avatar des Antwortformulars im Artikel => Tweet-Autor',
    X.getHandle(composerLast) === 'lana231023', 'erhalten: ' + X.getHandle(composerLast));
  const composerFirst = buildComposer(true, false);
  check('F15b getHandle (Fallback ohne Statuslink): Formular-Avatar zuerst => uebersprungen, Tweet-Autor',
    X.getHandle(composerFirst) === 'lana231023', 'erhalten: ' + X.getHandle(composerFirst));

  // ===== F16: Eingebetteter Artikel: fremde Statuslinks verschieben die eigene ID nicht =====
  const outerQuote = article();
  outerQuote.append(link('/outer_user'));
  outerQuote.append(link('/outer_user/status/2222222222222222222'));
  const innerQuote = article();
  innerQuote.append(link('/quoted_user'));
  innerQuote.append(link('/quoted_user/status/1111111111111111111'));
  innerQuote.append(link('/quoted_user/status/1111111111111111111/analytics'));
  innerQuote.append(link('/quoted_user/status/1111111111111111111/quotes'));
  outerQuote.append(innerQuote);
  outerQuote.append(link('/outer_user/status/2222222222222222222/analytics'));
  check('F16 getTweetId: Statuslinks im eingebetteten Artikel verschieben die eigene ID nicht',
    X.getTweetId(outerQuote) === '2222222222222222222', 'erhalten: ' + X.getTweetId(outerQuote));

  // ===== F17: Fallback ohne Statuslink: Tweet-Avatar vor avatarfreiem Repost-Link =====
  const fallbackArt = article();
  fallbackArt.append(link('/reposter'));
  const authorAvatar = link('/autor');
  authorAvatar.append(img('https://pbs.twimg.com/profile_images/2/b.jpg'));
  fallbackArt.append(authorAvatar);
  check('F17 getHandle (Fallback ohne Statuslink): Profil-Link mit Avatar vor Repost-Link',
    X.getHandle(fallbackArt) === 'autor', 'erhalten: ' + X.getHandle(fallbackArt));

  // ===== F20: X-Web-Relay-Fragment liefert Identitaet eindeutig =====
  const reactEl = article();
  reactEl['__reactFiber$test'] = {
    memoizedProps: { tweet: { permalink: { restId: '2135999999999999999', href: '/relay_autor/status/2135999999999999999' } } },
    return: null
  };
  check('F20a getTweetId: Relay-Permalink (restId) => eindeutige Tweet-ID',
    X.getTweetId(reactEl) === '2135999999999999999', 'erhalten: ' + X.getTweetId(reactEl));
  check('F20b getHandle: Relay-Permalink (href) => eindeutiger Autor',
    X.getHandle(reactEl) === 'relay_autor', 'erhalten: ' + X.getHandle(reactEl));
  const reactEl2 = article();
  reactEl2['__reactFiber$test'] = {
    memoizedProps: { tweet: { __id: Buffer.from('Tweet:2135888888888888888').toString('base64') } },
    return: null
  };
  check('F20c getTweetId: Relay-__id (base64) ohne Permalink => Tweet-ID',
    X.getTweetId(reactEl2) === '2135888888888888888', 'erhalten: ' + X.getTweetId(reactEl2));

  // ===== F21: Re-Render waehrend der Aufloesung: Resolver bindet frischen Artikel =====
  const perfUrl21 = 'https://video.twimg.com/amplify_video/ID21/vid/avc1/1280x720/v21.mp4';
  perf.entries = [perfUrl21];
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  const oldArt21 = article();
  oldArt21.isConnected = false;
  oldArt21.append(link('/autor/status/2135461259642282060'));
  const freshArt21 = article();
  freshArt21.append(link('/autor/status/2135461259642282060'));
  const fg21 = new El('div', { role: 'group', 'aria-label': 'Video' });
  const fw21 = new El('div');
  fw21.append(img('https://pbs.twimg.com/amplify_video_thumb/ID21/img/x.jpg'));
  const fb21 = new El('button', { 'aria-label': 'Abspielen' });
  const fv21 = new El('video'); fv21.paused = true;
  fg21.append(fw21); fg21.append(fb21); fg21.append(fv21);
  freshArt21.append(fg21);
  const prevDoc21 = globalThis.document;
  globalThis.document = { querySelectorAll: (sel) => sel === CONFIG.tweetSelector ? [freshArt21] : [] };
  let resolved21 = {};
  try {
    resolved21 = await X.resolvePosterVideoUrls(oldArt21, ['ID21'], null, { deadlineMs: 2000, pollMs: 50 });
  } finally {
    if (prevDoc21 === undefined) delete globalThis.document; else globalThis.document = prevDoc21;
    perf.entries = perfEntries;
  }
  check('F21 resolvePosterVideoUrls: abgehaengter Artikel => frischer Artikel, Play-Button geklickt, Quelle gefunden',
    fb21.clicked === 1 && resolved21.ID21 && resolved21.ID21.url === perfUrl21,
    'clicked=' + fb21.clicked + ', resolved=' + JSON.stringify(resolved21));

  // ===== F25: tatsaechlich stummes Originalvideo vs. fehlende Audiospur =====
  check('F25a originalVideoConfirmedSilent: Video dekodiert, keine Audiodaten => still',
    X.originalVideoConfirmedSilent({ audioTracks: [], webkitAudioDecodedByteCount: 0, webkitVideoDecodedByteCount: 5000, currentTime: 0.8, readyState: 4 }) === true);
  check('F25b originalVideoConfirmedSilent: Audiodaten dekodiert => nicht still',
    X.originalVideoConfirmedSilent({ audioTracks: [], webkitAudioDecodedByteCount: 4096, webkitVideoDecodedByteCount: 5000, currentTime: 0.8, readyState: 4 }) === false);
  check('F25c originalVideoConfirmedSilent: AudioTrack vorhanden => nicht still',
    X.originalVideoConfirmedSilent({ audioTracks: [{ id: 'a' }], webkitAudioDecodedByteCount: 0, webkitVideoDecodedByteCount: 5000, currentTime: 0.8, readyState: 4 }) === false);
  check('F25d originalVideoConfirmedSilent: Zaehler fehlen => nicht bestaetigt still',
    X.originalVideoConfirmedSilent({ audioTracks: [], currentTime: 0.8, readyState: 4 }) === false);

  // ===== F26: Variante ohne Tonspur: still bestaetigt vs. unvollstaendig =====
  const variant22 = 'https://video.twimg.com/amplify_video/ID22/pl/avc1/720x1280/v22.m3u8';
  perf.entries = [variant22];
  perf.clears = 0; perf.totalCalls = 0; perf.cycleCalls = 0;
  function buildVariantTweet(videoProps) {
    const art = article();
    const grp = new El('div', { role: 'group', 'aria-label': 'Video' });
    const wrap = new El('div');
    wrap.append(img('https://pbs.twimg.com/amplify_video_thumb/ID22/img/x.jpg'));
    const vid = new El('video');
    vid.paused = false;
    Object.assign(vid, videoProps);
    grp.append(wrap); grp.append(vid);
    art.append(grp);
    return art;
  }
  const silentRes = await X.resolvePosterVideoUrls(buildVariantTweet({ webkitAudioDecodedByteCount: 0, webkitVideoDecodedByteCount: 9000, currentTime: 1.2, readyState: 4 }), ['ID22'], null, { deadlineMs: 700, pollMs: 50 });
  check('F26a resolvePosterVideoUrls: Video-Variante + bestaetigt stummes Original => missingAudio=false, silent=true',
    silentRes.ID22 && silentRes.ID22.url === variant22 && silentRes.ID22.missingAudio === false && silentRes.ID22.silent === true,
    JSON.stringify(silentRes));
  perf.cycleCalls = 0; perf.totalCalls = 0;
  const audioRes = await X.resolvePosterVideoUrls(buildVariantTweet({ webkitAudioDecodedByteCount: 8192, webkitVideoDecodedByteCount: 9000, currentTime: 1.2, readyState: 4 }), ['ID22'], null, { deadlineMs: 700, pollMs: 50 });
  check('F26b resolvePosterVideoUrls: Video-Variante + dekodierte Audiodaten => missingAudio=true (unvollstaendig)',
    audioRes.ID22 && audioRes.ID22.url === variant22 && audioRes.ID22.missingAudio === true && !audioRes.ID22.silent,
    JSON.stringify(audioRes));
  perf.entries = perfEntries; perf.totalCalls = 0; perf.cycleCalls = 0;

  // ===== F18: X-Re-Render waehrend des Speichern-Dialogs: frischen Artikel finden =====
  const oldTweet = article();
  oldTweet.isConnected = false;
  const freshTweet = article();
  freshTweet.append(link('/autor/status/2135461259642282060'));
  freshTweet.append(img('https://pbs.twimg.com/amplify_video_thumb/ID18/img/x.jpg'));
  const unrelatedTweet = article();
  unrelatedTweet.append(link('/other/status/9999999999999999999'));
  const prevDoc = globalThis.document;
  globalThis.document = { querySelectorAll: (sel) => sel === CONFIG.tweetSelector ? [oldTweet, unrelatedTweet, freshTweet] : [] };
  try {
    check('F18 findConnectedTweetById: abgehaengter Artikel => verbundener frischer Artikel mit Medium',
      X.findConnectedTweetById('2135461259642282060') === freshTweet,
      'erhalten: ' + (X.findConnectedTweetById('2135461259642282060') === freshTweet ? 'fresh' : 'nicht fresh'));
  } finally {
    if (prevDoc === undefined) delete globalThis.document; else globalThis.document = prevDoc;
  }

  // ===== F8–F10: onDownloadClick — Fehlerfreigabe, Statuszuordnung, Doppelklick =====
  const B_click = slice('function pruneTaskButtons', 'function normBase') +
    '\n' + slice('async function onDownloadClick', '// ============================ Button-Injektion');
  eval(`var saveAsMode = 'first';
async function selectDownloadFile() { return null; } // Picker tested separately
var lastApiStatus = null; // nur für die Altfassung (v1.0.23) nötig
var flashMessages = []; var downloads = [];
function setBusy(btn, busy) { btn.disabled = busy; }
function hideProgress() {}
function showProgress() {}
function flashError(btn, msg) { flashMessages.push(msg); }
function downloadUrl(url, name, saveAs, onProgress) { downloads.push(name); return Promise.resolve(); }
function hlsUrl() { return false; }
function formatFilename() { return 'f'; }
function getFilenameTemplate() { return 't'; }
function sanitizeFilenamePart(s) { return s; }
function getCachedItems() { return null; }
function broadcastFromDom() { return null; }
var mediaCache = new Map();
var prefetchSeen = new Set();
var prefetchSeenAt = new Map();
var runningDownloads = new WeakMap();
var runningDownloadsByTweet = new Map();
function setCachedItems(id, items) { mediaCache.set(String(id), { items: items, fetchedAt: Date.now() }); }
function showCancelPopup() {}
function closeCancelPopup() {}
function loadItemsLive() { return Promise.resolve({ items: [], apiStatus: 429 }); }
function mergeDomItems() { return Promise.resolve([]); }
function findMediaElement() { return null; }
function firstDomMediaExtension() { return null; }
var freshTweetStub = null;
function findConnectedTweetById() { return freshTweetStub; }
function getTweetId() { return 'ID1'; }
function getHandle() { return 'u'; }
` + B_click + `
;globalThis.__click = {
  onDownloadClick, flashMessages, downloads,
  setLoad: function (f) { loadItemsLive = f; },
  setMerge: function (f) { mergeDomItems = f; },
  setFresh: function (t) { freshTweetStub = t; }
};`);
  const C = globalThis.__click;
  const mkBtn = () => ({ disabled: false, title: '' });

  // F8: Ausnahme im Ablauf => Button muss freigegeben werden (finally)
  C.setMerge(function () { throw new Error('boom'); });
  C.flashMessages.length = 0;
  const b8 = mkBtn();
  try { await C.onDownloadClick({}, b8); } catch (e) { /* alter Code: Exception */ }
  check('F8 onDownloadClick: Ausnahme => Button wieder frei + "Fehler beim Laden"',
    b8.disabled === false && /^Fehler beim Laden/.test(C.flashMessages[0]),
    'disabled=' + b8.disabled + ', msg=' + C.flashMessages[0]);

  // F9: 429 aus dem Live-Abruf => Rate-Limit-Meldung, kein Download
  C.setMerge(function () { return Promise.resolve([]); });
  C.flashMessages.length = 0; C.downloads.length = 0;
  const b9 = mkBtn();
  await C.onDownloadClick({}, b9);
  check('F9 onDownloadClick: apiStatus 429 => Rate-Limit-Meldung, kein Download',
    C.flashMessages[0] === 'Rate-Limit (429) - kurz warten, dann erneut versuchen' &&
      C.downloads.length === 0 && b9.disabled === false,
    'msg=' + C.flashMessages[0] + ', downloads=' + C.downloads.length + ', disabled=' + b9.disabled);

  // F10: Doppelklick-Guard — zweiter Klick während des Laufs wird ignoriert
  C.setLoad(function () { return Promise.resolve({ items: [{ url: 'https://pbs.twimg.com/media/F10.jpg', ext: 'jpg' }], apiStatus: null }); });
  C.setMerge(function (t, items) { return Promise.resolve(items); });
  C.downloads.length = 0;
  const b10 = mkBtn();
  await Promise.all([C.onDownloadClick({}, b10), C.onDownloadClick({}, b10)]);
  check('F10 onDownloadClick: Doppelklick lädt nur einmal',
    C.downloads.length === 1, 'downloads=' + C.downloads.length + ', msg=' + C.flashMessages[C.flashMessages.length - 1]);

  // F19: Artikel waehrend des Pickers neu gerendert => Merge nutzt den frischen Knoten
  C.setLoad(function () { return Promise.resolve({ items: [], apiStatus: 404 }); });
  let mergedArg = null;
  C.setMerge(function (t, items) { mergedArg = t; return Promise.resolve(items); });
  const freshStub = { isConnected: true };
  C.setFresh(freshStub);
  C.flashMessages.length = 0;
  const b19 = mkBtn();
  await C.onDownloadClick({}, b19);
  C.setFresh(null);
  check('F19 onDownloadClick: abgehaengter Artikel => mergeDomItems erhaelt frischen Artikel',
    mergedArg === freshStub,
    'mergedArg=' + (mergedArg === freshStub ? 'fresh' : String(mergedArg)));

  // F23: Unaufgeloester Videoposter wird als Fehler gezaehlt, nicht still verschluckt
  C.setLoad(function () { return Promise.resolve({ items: [{ url: 'https://pbs.twimg.com/media/X.jpg', ext: 'jpg' }], apiStatus: null }); });
  C.setMerge(function () {
    var r = [{ url: 'https://pbs.twimg.com/media/X.jpg', ext: 'jpg' }];
    Object.defineProperty(r, 'unresolved', { value: [{ id: 'missing' }], enumerable: false });
    return Promise.resolve(r);
  });
  C.flashMessages.length = 0; C.downloads.length = 0;
  const b23 = mkBtn();
  await C.onDownloadClick({}, b23);
  check('F23 onDownloadClick: unaufgeloester Videoposter => sichtbarer Fehler, kein stiller Verlust',
    /1 von 2 fehlgeschlagen: Videoquelle nicht auflösbar/.test(C.flashMessages[0] || ''),
    'msg=' + C.flashMessages[0] + ', downloads=' + C.downloads.length);

  // F24: missingAudio (unvollstaendige Tonspur) fuehrt zu keinem Download und keinem Erfolg
  C.setLoad(function () { return Promise.resolve({ items: [{ url: 'https://video.twimg.com/x/v.m3u8', ext: 'mp4', missingAudio: true }], apiStatus: null }); });
  C.setMerge(function () { return Promise.resolve([{ url: 'https://video.twimg.com/x/v.m3u8', ext: 'mp4', missingAudio: true }]); });
  C.flashMessages.length = 0; C.downloads.length = 0;
  const b24 = mkBtn();
  await C.onDownloadClick({}, b24);
  check('F24 onDownloadClick: missingAudio => kein Download, sichtbarer Fehler, kein falscher Erfolg',
    C.downloads.length === 0 && /Audiospur nicht aufgelöst/.test(C.flashMessages[0] || ''),
    'msg=' + C.flashMessages[0] + ', downloads=' + C.downloads.length);

  console.log('\n' + (failures === 0 ? 'ALLE FIXTESTS BESTANDEN' : failures + ' TEST(S) FEHLGESCHLAGEN'));
  process.exitCode = failures === 0 ? 0 : 1;
})();
