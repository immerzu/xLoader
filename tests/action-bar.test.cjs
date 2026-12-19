// findActionBar: neues X-DOM (Zahlen im aria-label, erste group = Video) und
// altes X-DOM (Leiste ohne aria-label) muessen beide erkannt werden.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

function load() {
  const start = source.indexOf('function findActionBar(');
  const end = source.indexOf('function createButton(');
  assert.ok(start > -1 && end > start, 'findActionBar nicht gefunden');
  const ctx = { CONFIG: { actionBarSelector: 'div[role="group"]', btnAttribute: 'data-xloader' } };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return ctx;
}

// Minimaler DOM-Mock: nur die von findActionBar genutzten Methoden.
function group({ ariaLabel = null, buttons = 0, ownButton = false, video = false, press = false }) {
  return {
    getAttribute(name) {
      if (name === 'aria-label') return ariaLabel;
      if (name === 'data-press-control') return press ? '' : null;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === 'button') return Array.from({ length: buttons }, () => ({}));
      if (sel === 'button[data-xloader]') return ownButton ? [{}] : [];
      return [];
    },
    querySelector(sel) {
      if (sel === 'button[data-xloader]') return ownButton ? {} : null;
      if (sel === 'video') return video ? {} : null;
      return null;
    }
  };
}

function tweet(groups, markers) {
  return {
    querySelectorAll(sel) {
      if (/data-engagement-action/.test(sel)) return markers || [];
      return groups;
    }
  };
}

test('neues DOM: Engagement-Leiste mit Zahlen wird gewaehlt, Video-Gruppe nicht', () => {
  const ctx = load();
  const video = group({ ariaLabel: 'Video', buttons: 3 });
  const engagement = group({ ariaLabel: '1 Antwort', buttons: 5 });
  assert.strictEqual(ctx.findActionBar(tweet([video, engagement])), engagement);
});

test('altes DOM: Leiste ohne aria-label dient als Fallback', () => {
  const ctx = load();
  const bar = group({ buttons: 5 });
  assert.strictEqual(ctx.findActionBar(tweet([bar])), bar);
});

test('altes DOM: einzelner Button ohne Leiste wird nicht als Leiste missbraucht', () => {
  const ctx = load();
  const solo = group({ buttons: 1 });
  assert.strictEqual(ctx.findActionBar(tweet([solo])), null);
});

test('bereits eingefuegter xLoader-Button wird nicht erneut gewaehlt', () => {
  const ctx = load();
  const done = group({ ariaLabel: '1 Antwort', buttons: 5, ownButton: true });
  const next = group({ ariaLabel: '2 Antworten', buttons: 5 });
  assert.strictEqual(ctx.findActionBar(tweet([done, next])), next);
});

test('keine Leiste vorhanden: null', () => {
  const ctx = load();
  assert.strictEqual(ctx.findActionBar(tweet([])), null);
});

test('Video-Gruppe zuerst, Antwortleiste noch ohne aria-label: Antwortleiste gewinnt', () => {
  const ctx = load();
  const video = group({ ariaLabel: 'Video', buttons: 2, video: true, press: true });
  const engagement = group({ buttons: 5 });
  assert.strictEqual(ctx.findActionBar(tweet([video, engagement])), engagement);
});

test('nur Video-Gruppe vorhanden: niemals als Aktionsleiste nehmen', () => {
  const ctx = load();
  const video = group({ ariaLabel: 'Video', buttons: 3, video: true, press: true });
  assert.strictEqual(ctx.findActionBar(tweet([video])), null);
  const press = group({ buttons: 3, press: true });
  assert.strictEqual(ctx.findActionBar(tweet([press])), null);
});

test('mehrere Gruppen ohne Label: die letzte (unter dem Inhalt) gewinnt', () => {
  const ctx = load();
  const first = group({ buttons: 3 });
  const last = group({ buttons: 5 });
  assert.strictEqual(ctx.findActionBar(tweet([first, last])), last);
});

test('Timeline-Variante: Leiste ohne role=group wird ueber data-engagement-action gefunden', () => {
  const ctx = load();
  const video = group({ ariaLabel: 'Video', buttons: 2, video: true, press: true });
  const bar = group({ buttons: 5 });
  const marker = { parentElement: bar };
  assert.strictEqual(ctx.findActionBar(tweet([video], [marker])), bar);
});

test('Marker-Container mit Video wird nicht als Leiste genommen', () => {
  const ctx = load();
  const videoCol = group({ buttons: 4, video: true });
  const marker = { parentElement: videoCol };
  assert.strictEqual(ctx.findActionBar(tweet([], [marker])), null);
});

test('bereits eingefuegte Leiste wird auch im Marker-Pfad nicht doppelt gewaehlt', () => {
  const ctx = load();
  const bar = group({ buttons: 5, ownButton: true });
  const marker = { parentElement: bar };
  assert.strictEqual(ctx.findActionBar(tweet([], [marker])), null);
});
