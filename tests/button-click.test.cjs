// Klick-Delegation: Ein Klick auf button[data-xloader] wird in der
// Capture-Phase auf document abgefangen. Das funktioniert auch dann, wenn X
// die Aktionsleiste neu rendert und den Button als Kopie ohne eigenen
// Event-Listener weiterverwendet (data-xloader bleibt erhalten).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

function load() {
  const start = source.indexOf('function handleXLoaderClickCapture(');
  const end = source.indexOf('function createButton(');
  assert.ok(start > -1 && end > start, 'handleXLoaderClickCapture nicht gefunden');
  const calls = [];
  const ctx = {
    CONFIG: { btnAttribute: 'data-xloader', tweetSelector: 'article' },
    onDownloadClick: (tweet, btn) => { calls.push({ tweet, btn }); }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return { ctx, calls };
}

function makeTree({ embedded = false, withTweet = true } = {}) {
  const tweet = withTweet ? {
    closest(sel) {
      if (sel === 'article' && !embedded) return tweet;
      if (sel === '[data-slot="embedded-tweet-frame"]' && embedded) return frame;
      return null;
    }
  } : null;
  const frame = { closest(sel) { return sel === '[data-slot="embedded-tweet-frame"]' ? frame : null; } };
  const btn = {
    closest(sel) {
      if (sel === 'button[data-xloader]') return btn;
      if (sel === '[data-slot="embedded-tweet-frame"]') return embedded ? frame : null;
      if (sel === 'article') return tweet;
      return null;
    }
  };
  const child = {
    closest(sel) {
      if (sel === 'button[data-xloader]') return btn;
      return null;
    },
    parentElement: btn
  };
  return { tweet, btn, child };
}

function makeEvent(target) {
  return {
    target,
    defaultPrevented: false,
    stopped: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.stopped = true; }
  };
}

test('Pfad im geklonten Button: Klick wird abgefangen und startet den Download', () => {
  const { ctx, calls } = load();
  const { tweet, btn, child } = makeTree();
  const ev = makeEvent(child);
  ctx.handleXLoaderClickCapture(ev);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].tweet, tweet);
  assert.strictEqual(calls[0].btn, btn);
  assert.strictEqual(ev.defaultPrevented, true);
  assert.strictEqual(ev.stopped, true);
});

test('Klick auf das Badge (span) im Button wird dem Button zugeordnet', () => {
  const { ctx, calls } = load();
  const { tweet, btn, child } = makeTree();
  ctx.handleXLoaderClickCapture(makeEvent(child));
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].tweet, tweet);
  assert.strictEqual(calls[0].btn, btn);
});

test('Textknoten als Ziel: ueber parentElement wird der Button gefunden', () => {
  const { ctx, calls } = load();
  const { tweet, btn } = makeTree();
  const text = { parentElement: { closest(sel) { return sel === 'button[data-xloader]' ? btn : null; } } };
  ctx.handleXLoaderClickCapture(makeEvent(text));
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].tweet, tweet);
});

test('Klick ausserhalb eines xLoader-Buttons wird nicht behandelt', () => {
  const { ctx, calls } = load();
  const ev = makeEvent({ closest() { return null; } });
  ctx.handleXLoaderClickCapture(ev);
  assert.strictEqual(calls.length, 0);
  assert.strictEqual(ev.defaultPrevented, false);
  assert.strictEqual(ev.stopped, false);
});

test('Button in einem eingebetteten Zitat wird ignoriert', () => {
  const { ctx, calls } = load();
  const { child } = makeTree({ embedded: true });
  const ev = makeEvent(child);
  ctx.handleXLoaderClickCapture(ev);
  assert.strictEqual(calls.length, 0);
  assert.strictEqual(ev.defaultPrevented, false);
});

test('Button ohne umgebenden Tweet wird ignoriert', () => {
  const { ctx, calls } = load();
  const { child } = makeTree({ withTweet: false });
  const ev = makeEvent(child);
  ctx.handleXLoaderClickCapture(ev);
  assert.strictEqual(calls.length, 0);
  assert.strictEqual(ev.defaultPrevented, false);
});

test('createButton haengt keinen direkten Klick-Listener mehr an; init nutzt Capture auf document', () => {
  const start = source.indexOf('function createButton(');
  const end = source.indexOf('function observeForPrefetch(');
  assert.ok(start > -1 && end > start, 'createButton nicht gefunden');
  const createSrc = source.slice(start, end);
  assert.strictEqual(/btn\.addEventListener\(\s*['"]click['"]/.test(createSrc), false);
  assert.ok(createSrc.indexOf('handleXLoaderClickCapture') > -1);
  assert.ok(/document\.addEventListener\(\s*['"]click['"]\s*,\s*handleXLoaderClickCapture\s*,\s*true\s*\)/.test(source));
});
