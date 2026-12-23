// XL-ROBUST-003: R-A6 – verschachtelte Beitragscontainer und kanonische Besitzer.
// Aufruf: node tests/robustness-003.test.cjs [Pfad zu xLoader.user.js]
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');
const AT_OB = (s) => Buffer.from(String(s), 'base64').toString('binary');

function slice(from, to) {
  const a = source.indexOf(from);
  const b = a < 0 ? -1 : source.indexOf(to, a);
  assert.ok(a > -1 && b > a, 'Quellbereich fehlt: ' + from + ' … ' + to);
  return source.slice(a, b);
}

const B_DOM = slice('// ============================ DOM-Medien-Extraktion', '// ============================ X-API');
const B_NAMES = slice('function getHandle(tweet)', 'function sanitizeFilenamePart');
const B_ACTION = slice('function findActionBar(', 'function createButton(');
const B_CREATE = slice('function createButton(', 'function observeForPrefetch(');
const B_PROCESS = slice('function processTweet(', 'function scanInitial(');
const B_SCAN = slice('function scanInitial(', '// ============================ MutationObserver');
const B_MUTATION = slice('var pendingNodes = [];', '// ================================ Initialisierung');

const selectorMatch = source.match(/tweetSelector:\s*'([^']+)'/);
assert.ok(selectorMatch, 'CONFIG.tweetSelector nicht gefunden');
const actualTweetSelector = selectorMatch[1];

// ---- Minimaler DOM-Mock mit Listen-/Attribut-/Klassen-/Nachfahren-Selektoren ----
function splitTopLevel(str, sepChar) {
  const out = []; let cur = ''; let bracket = 0; let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '[') bracket++;
    if (ch === ']') bracket--;
    if (ch === sepChar && bracket === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}
function splitWhitespace(str) {
  const out = []; let cur = ''; let bracket = 0; let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === '[') bracket++;
    if (ch === ']') bracket--;
    if (/\s/.test(ch) && bracket === 0) { if (cur) { out.push(cur); cur = ''; } continue; }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
function simpleMatches(node, part) {
  part = part.trim();
  if (!part) return false;
  if (part === '*') return true;
  if (part[0] === '.') return node.classList.contains(part.slice(1));
  const tagM = part.match(/^([a-zA-Z][\w-]*)/);
  let rest = part;
  if (tagM) {
    if (node.tagName !== tagM[1].toUpperCase()) return false;
    rest = part.slice(tagM[0].length);
  }
  while (rest.length) {
    if (rest[0] === '.') {
      const m = rest.slice(1).match(/^([\w-]+)/);
      if (!m || !node.classList.contains(m[1])) return false;
      rest = rest.slice(1 + m[1].length);
    } else if (rest[0] === '[') {
      let end = -1, quote = null;
      for (let i = 1; i < rest.length; i++) {
        const ch = rest[i];
        if (quote) { if (ch === quote) quote = null; continue; }
        if (ch === '"' || ch === "'") { quote = ch; continue; }
        if (ch === ']') { end = i; break; }
      }
      if (end < 0) return false;
      const content = rest.slice(1, end);
      const am = content.match(/^([\w:-]+)(?:(\^=|\*=|\$=|=|~=)"([^"]*)")?$/);
      if (!am) return false;
      const name = am[1], op = am[2], val = am[3];
      const got = node.getAttribute(name);
      if (got === null) return false;
      if (op) {
        if (op === '=' && got !== val) return false;
        if (op === '*=' && got.indexOf(val) === -1) return false;
        if (op === '^=' && got.indexOf(val) !== 0) return false;
        if (op === '$=' && got.slice(-val.length) !== val) return false;
        if (op === '~=' && got.split(/\s+/).indexOf(val) === -1) return false;
      }
      rest = rest.slice(end + 1);
    } else {
      return false;
    }
  }
  return true;
}
function matchesSelector(node, selector) {
  if (!node || node.nodeType !== 1) return false;
  return splitTopLevel(String(selector), ',').some(part => {
    part = part.trim();
    if (!part || part.indexOf(':scope') === 0) return false;
    const chain = splitWhitespace(part);
    if (!chain.length || !simpleMatches(node, chain[chain.length - 1])) return false;
    let i = chain.length - 2;
    let anc = node.parentElement;
    while (i >= 0 && anc) {
      if (simpleMatches(anc, chain[i])) i--;
      anc = anc.parentElement;
    }
    return i < 0;
  });
}

class MockEl {
  constructor(tag, attrs) {
    this.nodeType = 1;
    this.isConnected = true;
    this.tagName = String(tag).toUpperCase();
    this.attrs = Object.assign({}, attrs || {});
    this.children = [];
    this.parentElement = null;
    this.parent = null;
    this.dataset = {};
    this.title = '';
    this.style = {};
    this.textContent = '';
    this._classes = new Set(String(this.attrs.class || '').split(/\s+/).filter(Boolean));
    const self = this;
    this.classList = {
      add() { for (const c of arguments) if (c) self._classes.add(String(c)); },
      remove() { for (const c of arguments) self._classes.delete(String(c)); },
      contains(c) { return self._classes.has(String(c)); }
    };
    if (this.tagName === 'IMG') { this.src = this.attrs.src || ''; this.currentSrc = this.attrs.src || ''; }
    if (this.tagName === 'A') this.href = this.attrs.href || '';
    if (this.tagName === 'BUTTON') this.disabled = false;
  }
  getAttribute(name) {
    if (name === 'class') return this._classes.size ? Array.from(this._classes).join(' ') : null;
    if (Object.prototype.hasOwnProperty.call(this.attrs, name)) return String(this.attrs[name]);
    if (name === 'src' && this.tagName === 'IMG') return this.src || null;
    if (name === 'href' && this.tagName === 'A') return this.href || null;
    return null;
  }
  setAttribute(name, value) {
    if (name === 'class') { this._classes = new Set(String(value).split(/\s+/).filter(Boolean)); return; }
    this.attrs[name] = String(value);
  }
  removeAttribute(name) { delete this.attrs[name]; }
  appendChild(child) {
    child.parentElement = this; child.parent = this;
    this.children.push(child);
    return child;
  }
  append(child) { return this.appendChild(child); }
  contains(node) {
    let n = node;
    while (n) { if (n === this) return true; n = n.parentElement; }
    return false;
  }
  matches(sel) { return matchesSelector(this, sel); }
  closest(sel) {
    let n = this;
    while (n) { if (matchesSelector(n, sel)) return n; n = n.parentElement; }
    return null;
  }
  querySelectorAll(sel) {
    const trimmed = String(sel).trim();
    if (trimmed === ':scope > div') return this.children.filter(c => c.tagName === 'DIV');
    const out = [];
    const walk = (n) => {
      for (const c of n.children) {
        if (matchesSelector(c, sel)) out.push(c);
        walk(c);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  cloneNode(deep) {
    const copy = new MockEl(this.tagName, Object.assign({}, this.attrs));
    copy.title = this.title;
    copy.textContent = this.textContent;
    copy._classes = new Set(this._classes);
    copy.dataset = Object.assign({}, this.dataset);
    if (deep) {
      for (const child of this.children) copy.appendChild(child.cloneNode(true));
    }
    return copy;
  }
  remove() {
    if (!this.parentElement) return;
    const idx = this.parentElement.children.indexOf(this);
    if (idx >= 0) this.parentElement.children.splice(idx, 1);
    this.parentElement = null; this.parent = null;
  }
}

const el = (tag, attrs) => new MockEl(tag, attrs);

function makeActionBar(label) {
  const bar = el('div', { role: 'group', 'aria-label': label || '1 Antwort' });
  const w1 = el('div'); w1.appendChild(el('button')); bar.appendChild(w1);
  const w2 = el('div'); w2.appendChild(el('button')); bar.appendChild(w2);
  return bar;
}
function appendTimeLink(parent, handle, id) {
  const a = el('a', { href: '/' + handle + '/status/' + id });
  a.appendChild(el('time'));
  parent.appendChild(a);
  return a;
}
function appendPhoto(parent, name) {
  const box = el('div', { 'data-testid': 'tweetPhoto' });
  const img = el('img', { src: 'https://pbs.twimg.com/media/' + name + '.jpg?format=jpg&name=large' });
  box.appendChild(img); parent.appendChild(box);
  return img;
}

function uiContext(root) {
  const ctx = {
    CONFIG: {
      tweetSelector: actualTweetSelector,
      actionBarSelector: 'div[role="group"]',
      btnAttribute: 'data-xloader',
      mediaSelectors: ['img', 'video', 'source'],
      containerSelector: '[data-testid="videoPlayer"],[data-testid="videoComponent"],[data-testid="tweetPhoto"],[data-testid="tweetVideo"]',
      dataUrlAttrs: ['data-src', 'data-url', 'data-image-url', 'data-video-url', 'data-media-url'],
      requestTimeoutMs: 60000, recheckDelayMs: 2000, cacheTtlMs: 300000, maxCacheEntries: 200, maxPrefetchSeenEntries: 500
    },
    URL, atob: AT_OB,
    log: { info() {}, warn() {}, error() {} },
    runningDownloads: new Map(), runningDownloadsByTweet: new Map(),
    performance: { getEntriesByType() { return []; } },
    prefetched: [], rechecks: [],
    observeForPrefetch(t) { ctx.prefetched.push(t); },
    scheduleTweetRecheck(t) { ctx.rechecks.push(t); },
    bindRunningDownloadButton() {}, detachRunningDownloadButton() {},
    Node: { ELEMENT_NODE: 1 },
    requestAnimationFrame(fn) { fn(); },
    document: {
      querySelectorAll(sel) { return root ? root.querySelectorAll(sel) : []; },
      querySelector(sel) { return root ? root.querySelector(sel) : null; }
    }
  };
  ctx.onDownloadClick = (tweet, btn) => { ctx.clicks = ctx.clicks || []; ctx.clicks.push({ tweet, btn }); };
  vm.createContext(ctx);
  for (const block of [B_DOM, B_NAMES, B_ACTION, B_CREATE, B_PROCESS, B_SCAN, B_MUTATION]) {
    vm.runInContext(block, ctx);
  }
  return ctx;
}

function makeR_A6Tree() {
  const root = el('main');
  const outer = el('article');
  appendTimeLink(outer, 'author', '9001');
  const inner = el('div', { 'data-testid': 'tweet' });
  const img = appendPhoto(inner, 'R-A6');
  const bar = makeActionBar('1 Antwort');
  inner.appendChild(bar);
  outer.appendChild(inner);
  root.appendChild(outer);
  return { root, outer, inner, bar, img };
}

function canonical(ctx, node) {
  if (typeof ctx.resolveTweetContainer === 'function') return ctx.resolveTweetContainer(node);
  return node && node.closest ? node.closest(ctx.CONFIG.tweetSelector) : null;
}

test('R-A6 kombinierter article/article-wrapper: Innenwrapper ohne ID gehoert zum aeusseren Beitrag', () => {
  const { root, outer, inner, bar, img } = makeR_A6Tree();
  const ctx = uiContext(root);
  assert.strictEqual(ctx.getTweetId(outer), '9001');
  assert.strictEqual(ctx.getTweetId(inner), null);
  assert.strictEqual(canonical(ctx, inner), outer);
  assert.strictEqual(ctx.findActionBar(outer), bar);
  assert.strictEqual(ctx.findActionBar(inner), null);
  assert.strictEqual(ctx.elementBelongsToTweet(img, outer), true);
  assert.deepStrictEqual(Array.from(ctx.extractDomMedia(outer)), ['https://pbs.twimg.com/media/R-A6.jpg?format=jpg&name=large']);
});

test('R-A6 scanInitial injiziert genau einen Button und beobachtet Prefetch nur fuer den kanonischen Beitrag', () => {
  const { root, outer, inner, bar } = makeR_A6Tree();
  const ctx = uiContext(root);
  ctx.scanInitial();
  assert.strictEqual(outer.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(inner.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(bar.querySelectorAll('button').length, 3); // 2 native + 1 xLoader
  assert.strictEqual(ctx.prefetched.length, 1);
  assert.strictEqual(ctx.prefetched[0], outer);
  assert.strictEqual(ctx.rechecks.length, 0);
  // Zweiter Lauf darf keinen zweiten Button erzeugen.
  ctx.scanInitial();
  assert.strictEqual(outer.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(ctx.prefetched.length, 1);
});

test('R-A6 Klick auf Button im Struktur-Wrapper wird dem kanonischen aeusseren Beitrag zugeordnet', () => {
  const { root, outer } = makeR_A6Tree();
  const ctx = uiContext(root);
  ctx.scanInitial();
  const btn = outer.querySelector('button[data-xloader]');
  assert.ok(btn);
  const ev = {
    target: btn, defaultPrevented: false, stopped: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.stopped = true; }
  };
  ctx.handleXLoaderClickCapture(ev);
  assert.strictEqual(ctx.clicks.length, 1);
  assert.strictEqual(ctx.clicks[0].tweet, outer);
  assert.strictEqual(ctx.clicks[0].btn, btn);
  assert.strictEqual(ev.defaultPrevented, true);
  assert.strictEqual(ev.stopped, true);
});

test('R-A6 MutationObserver ordnet neu eingefuegten Struktur-Wrapper dem aeusseren Beitrag zu', () => {
  const { root, outer, inner } = makeR_A6Tree();
  const ctx = uiContext(root);
  const processed = [];
  ctx.processTweet = (t) => processed.push(t);
  ctx.scheduleProcess([inner]);
  assert.deepStrictEqual(processed, [outer]);
  processed.length = 0;
  ctx.scheduleProcess([outer, inner]);
  assert.deepStrictEqual(processed, [outer]);
});

test('R-A6 kombinierte role=article- und data-testid=tweet-Strukturen inkl. mehrerer Struktur-Wrapper', () => {
  const root = el('main');
  const outer = el('div', { role: 'article' });
  appendTimeLink(outer, 'role_author', '9101');
  const middle = el('div', { 'data-testid': 'tweet' });
  const inner = el('div', { role: 'article' }); // ohne eigene ID -> Struktur-Wrapper
  const img = appendPhoto(inner, 'ROLE9101');
  const bar = makeActionBar('2 Antworten');
  inner.appendChild(bar);
  middle.appendChild(inner);
  outer.appendChild(middle);
  root.appendChild(outer);
  const ctx = uiContext(root);
  assert.strictEqual(canonical(ctx, middle), outer);
  assert.strictEqual(canonical(ctx, inner), outer);
  assert.strictEqual(ctx.getTweetId(outer), '9101');
  assert.strictEqual(ctx.getTweetId(inner), null);
  assert.strictEqual(ctx.findActionBar(outer), bar);
  assert.strictEqual(ctx.findActionBar(inner), null);
  assert.strictEqual(ctx.getHandle(outer), 'role_author');
  ctx.scanInitial();
  assert.strictEqual(outer.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(ctx.prefetched.length, 1);
  assert.strictEqual(ctx.prefetched[0], outer);
  assert.strictEqual(ctx.elementBelongsToTweet(img, outer), true);
});

test('R-A6 eigenstaendige alternative Container (role=article und data-testid=tweet) bleiben unterstuetzt', () => {
  const root = el('main');
  const roleTweet = el('div', { role: 'article' });
  appendTimeLink(roleTweet, 'role_only', '9201');
  const roleImg = appendPhoto(roleTweet, 'ROLE9201');
  const roleBar = makeActionBar('1 Antwort');
  roleTweet.appendChild(roleBar);
  root.appendChild(roleTweet);
  const testIdTweet = el('div', { 'data-testid': 'tweet' });
  appendTimeLink(testIdTweet, 'testid_only', '9301');
  const testImg = appendPhoto(testIdTweet, 'TESTID9301');
  const testBar = makeActionBar('3 Antworten');
  testIdTweet.appendChild(testBar);
  root.appendChild(testIdTweet);
  const ctx = uiContext(root);
  assert.strictEqual(canonical(ctx, roleTweet), roleTweet);
  assert.strictEqual(canonical(ctx, testIdTweet), testIdTweet);
  assert.strictEqual(ctx.getTweetId(roleTweet), '9201');
  assert.strictEqual(ctx.getTweetId(testIdTweet), '9301');
  assert.strictEqual(ctx.findActionBar(roleTweet), roleBar);
  assert.strictEqual(ctx.findActionBar(testIdTweet), testBar);
  assert.strictEqual(ctx.getHandle(roleTweet), 'role_only');
  assert.strictEqual(ctx.getHandle(testIdTweet), 'testid_only');
  ctx.scanInitial();
  assert.strictEqual(roleTweet.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(testIdTweet.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(ctx.prefetched.length, 2);
  assert.strictEqual(ctx.rechecks.length, 0);
  assert.strictEqual(ctx.elementBelongsToTweet(roleImg, roleTweet), true);
  assert.strictEqual(ctx.elementBelongsToTweet(testImg, testIdTweet), true);
});

test('R-A6 echte verschachtelte Zitate (article bzw. role=article mit eigener ID) bleiben eigene Grenzen', () => {
  const root = el('main');
  const outer = el('article');
  appendTimeLink(outer, 'outer_author', '9401');
  appendPhoto(outer, 'OUTER9401');
  const outerBar = makeActionBar('1 Antwort');
  outer.appendChild(outerBar);

  const quote = el('article', { 'data-slot': 'embedded-tweet-frame' });
  appendTimeLink(quote, 'quoted_author', '9501');
  appendPhoto(quote, 'QUOTE9501');
  const quoteBar = makeActionBar('2 Antworten');
  quote.appendChild(quoteBar);
  outer.appendChild(quote);

  const altQuote = el('div', { role: 'article' });
  appendTimeLink(altQuote, 'alt_quoted_author', '9601');
  appendPhoto(altQuote, 'ALTQUOTE9601');
  const altQuoteBar = makeActionBar('3 Antworten');
  altQuote.appendChild(altQuoteBar);
  outer.appendChild(altQuote);

  root.appendChild(outer);
  const ctx = uiContext(root);
  assert.strictEqual(canonical(ctx, quote), quote);
  assert.strictEqual(canonical(ctx, altQuote), altQuote);
  assert.strictEqual(ctx.getTweetId(outer), '9401');
  assert.strictEqual(ctx.getTweetId(quote), '9501');
  assert.strictEqual(ctx.getTweetId(altQuote), '9601');
  assert.strictEqual(ctx.findActionBar(outer), outerBar);
  assert.strictEqual(ctx.findActionBar(quote), quoteBar);
  assert.strictEqual(ctx.findActionBar(altQuote), altQuoteBar);
  // Medien des eingebetteten Zitats bleiben fuer den aeusseren Beitrag sichtbar,
  // ohne dass dessen Aktionsleiste fremd zugeordnet wird.
  const outerMedia = Array.from(ctx.extractDomMedia(outer));
  assert.ok(outerMedia.some(u => /QUOTE9501/.test(u)));
  assert.ok(outerMedia.some(u => /ALTQUOTE9601/.test(u)));
  // Der eingebettete Frame selbst wird von processTweet uebersprungen; der
  // aeussere Beitrag erhaelt genau einen Button an seiner eigenen Leiste.
  // Das echte alternative Zitat mit eigener ID bleibt eigenstaendig und
  // erhaelt an seiner eigenen Leiste genau einen Button.
  ctx.scanInitial();
  assert.strictEqual(outerBar.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(quoteBar.querySelectorAll('button[data-xloader]').length, 0);
  assert.strictEqual(altQuoteBar.querySelectorAll('button[data-xloader]').length, 1);
  assert.strictEqual(ctx.prefetched.length, 2);
  assert.ok(ctx.prefetched.includes(outer));
  assert.ok(ctx.prefetched.includes(altQuote));
  assert.ok(!ctx.prefetched.includes(quote));
});

test('R-A6 findConnectedTweetById findet den kanonischen Container trotz Innenwrapper', () => {
  const { root, outer, inner } = makeR_A6Tree();
  const ctx = uiContext(root);
  assert.strictEqual(ctx.findConnectedTweetById('9001'), outer);
  assert.notStrictEqual(ctx.findConnectedTweetById('9001'), inner);
});
