// Fortschritts-Badge: sitzt IM Download-Button (nicht am breiten Wrapper) und
// ein Klick darauf leitet an den Button weiter (Abbruch-Abfrage).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

class Node {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.className = '';
    this.style = {};
    this.children = [];
    this.parentNode = null;
    this.listeners = {};
    this._attrs = {};
    this.textContent = '';
    this.disabled = false;
    this.title = '';
    this.clickCount = 0;
  }
  get classList() {
    var self = this;
    return {
      add(c) { if (self.className.split(/\s+/).indexOf(c) === -1) self.className = (self.className + ' ' + c).trim(); }
    };
  }
  setAttribute(k, v) { this._attrs[k] = String(v); }
  removeAttribute(k) { delete this._attrs[k]; }
  appendChild(c) { if (c.parentNode) c.parentNode.children = c.parentNode.children.filter(x => x !== c); c.parentNode = this; this.children.push(c); return c; }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter(f => f !== fn); }
  matches(sel) {
    if (sel.startsWith('.')) return this.className.split(/\s+/).includes(sel.slice(1));
    return this.tagName === sel.toUpperCase();
  }
  closest(sel) { let n = this; while (n) { if (n.matches(sel)) return n; n = n.parentNode; } return null; }
  querySelector(sel) {
    for (const c of this.children) {
      if (c.matches(sel)) return c;
      const deeper = c.querySelector(sel);
      if (deeper) return deeper;
    }
    return null;
  }
  contains(node) { let n = node; while (n) { if (n === this) return true; n = n.parentNode; } return false; }
  dispatch(type) {
    const ev = { type, defaultPrevented: false, stopped: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.stopped = true; } };
    let n = this;
    while (n && !ev.stopped) {
      for (const fn of (n.listeners[type] || []).slice()) fn(ev);
      n = n.parentNode;
    }
  }
  click() {
    this.clickCount++;
    for (const fn of (this.listeners.click || []).slice()) fn({ preventDefault() {}, stopPropagation() {} });
  }
}

function load() {
  const start = source.indexOf('function getWrap(');
  const end = source.indexOf('function pruneTaskButtons(');
  assert.ok(start > -1 && end > start, 'Badge-Funktionen nicht gefunden');
  const document = { createElement: (t) => new Node(t), getElementById: () => null, body: new Node('body') };
  const ctx = { document, setTimeout: () => 0, CONFIG: { errorFlashMs: 2500 } };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return ctx;
}

function setup() {
  const ctx = load();
  const wrap = new Node('div'); wrap.className = 'xloader-wrap';
  const btn = new Node('button'); btn.className = 'xloader-btn';
  wrap.appendChild(btn);
  return { ctx, wrap, btn };
}

test('Badge haengt im Button (nicht am breiten Wrapper) und zeigt den Prozentwert', () => {
  const { ctx, wrap, btn } = setup();
  ctx.showProgress(btn, 42);
  const badge = btn.children.find(c => c.className === 'xloader-progress');
  assert.ok(badge, 'Badge nicht im Button');
  assert.strictEqual(wrap.children.some(c => c.className === 'xloader-progress'), false);
  assert.strictEqual(badge.textContent, '42%');
  assert.strictEqual(badge.style.display, 'block');
  assert.strictEqual(btn.style.position, 'relative');
  assert.ok(wrap.style.position);
});

test('Klick auf das Badge loest den Button-Klick aus (Abbruch-Abfrage)', () => {
  const { ctx, btn } = setup();
  ctx.showProgress(btn, 42);
  const badge = btn.children.find(c => c.className === 'xloader-progress');
  let clicked = 0;
  btn.addEventListener('click', () => { clicked++; });
  badge.click();
  assert.strictEqual(clicked, 1);
});

test('hideProgress blendet das Badge im Button aus', () => {
  const { ctx, btn } = setup();
  ctx.showProgress(btn, 7);
  ctx.hideProgress(btn);
  const badge = btn.children.find(c => c.className === 'xloader-progress');
  assert.strictEqual(badge.style.display, 'none');
});

test('altes Badge direkt im Wrapper wird in den Button verschoben', () => {
  const { ctx, wrap, btn } = setup();
  const old = new Node('div'); old.className = 'xloader-progress'; wrap.appendChild(old);
  ctx.showProgress(btn, '…');
  assert.strictEqual(old.parentNode, btn);
  assert.strictEqual(old.textContent, '…');
});
