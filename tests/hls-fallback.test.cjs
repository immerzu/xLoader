// HLS/Broadcast ohne FileSystemFileHandle: Segmente werden gepuffert und als
// Blob per GM_download (Fallback <a download>) gespeichert. Belegt zugleich,
// dass ein Segmentfehler keinen Teil-Download startet.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../xLoader.user.js'), 'utf8');
const stop = source.indexOf("    if (document.readyState === 'loading')");
const exposed = 'globalThis.X={downloadHlsFile,downloadHlsFallback,selectDownloadFile,CONFIG,setHlsFetch:fn=>{hlsFetch=fn}};})();';

function box(type, ...parts) {
  const payload = Buffer.concat(parts.map(Buffer.from));
  const out = Buffer.alloc(payload.length + 8);
  out.writeUInt32BE(out.length, 0);
  out.write(type, 4);
  payload.copy(out, 8);
  return out;
}
function u32(n) { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; }
function validInit(track = 1) {
  const tkhd = box('tkhd', Buffer.concat([Buffer.alloc(12), u32(track), Buffer.alloc(4)]));
  const trak = box('trak', tkhd);
  const trex = box('trex', Buffer.concat([Buffer.alloc(4), u32(track), Buffer.alloc(12)]));
  return new Uint8Array(Buffer.concat([box('ftyp', Buffer.from('iso6')), box('moov', trak, box('mvex', trex))]));
}
function validFragment(track = 1, time = 0) {
  const tfhd = box('tfhd', Buffer.concat([Buffer.alloc(4), u32(track)]));
  const tfdt = box('tfdt', Buffer.concat([Buffer.alloc(4), u32(time)]));
  const trun = box('trun', Buffer.concat([Buffer.alloc(4), u32(1)]));
  const moof = box('moof', bufferOf(box('mfhd', Buffer.concat([Buffer.alloc(4), u32(1)]))), bufferOf(box('traf', tfhd, tfdt, trun)));
  return new Uint8Array(Buffer.concat([box('styp', Buffer.from('msdh')), moof, box('mdat', Buffer.from([1, 2, 3, 4]))]));
}
function bufferOf(b) { return b; }

function runtime({ GM_download: gm } = {}) {
  const saved = [], anchors = [], blobs = new Map();
  let seq = 0, blobSeq = 0;
  const timers = new Map();
  const URLmock = class extends URL {};
  URLmock.createObjectURL = function (blob) { const u = 'blob:test/' + (++blobSeq); blobs.set(u, blob); return u; };
  URLmock.revokeObjectURL = function (u) { blobs.delete(u); };
  const doc = {
    cookie: '', querySelectorAll() { return []; }, documentElement: {},
    body: {
      children: [],
      appendChild(el) { el.parentNode = this; this.children.push(el); },
      removeChild(el) { this.children = this.children.filter(x => x !== el); el.parentNode = null; }
    },
    createElement(tag) {
      const el = { tagName: String(tag).toUpperCase(), style: {}, href: '', download: '', parentNode: null, clicked: 0,
        click() { this.clicked++; anchors.push(this); } };
      return el;
    }
  };
  const win = {};
  doc.defaultView = win;
  const blobCalls = [];
  class TrackedBlob extends Blob {
    constructor(parts, opts) {
      super(parts, opts);
      blobCalls.push({ count: parts ? parts.length : 0, firstIsBlob: !!(parts && parts[0] instanceof Blob) });
    }
  }
  const ctx = {
    URL: URLmock, AbortController, Uint8Array, DataView, ReadableStream, Blob: TrackedBlob,
    performance: { now: () => 100000, getEntriesByType: () => [] },
    console: { log() {}, warn() {}, error() {} }, location: { origin: 'https://x.com' },
    navigator: { userActivation: { isActive: true } }, window: win, document: doc,
    localStorage: { getItem() { return null; }, setItem() {} },
    setTimeout(fn, ms) { const id = ++seq; timers.set(id, { fn, ms }); return id; },
    clearTimeout(id) { timers.delete(id); },
    GM_addStyle() {}, GM_registerMenuCommand() {},
    GM_download: gm || function (opts) { saved.push(opts); queueMicrotask(() => opts.onload()); }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(0, stop) + exposed, ctx);
  return { ctx, X: ctx.X, saved, anchors, blobs, blobCalls, timers };
}

const PLAYLIST = '#EXTM3U\n#EXT-X-MAP:URI="init.mp4"\n#EXTINF:1,\na.m4s\n#EXT-X-ENDLIST';
function simpleFetch(u, kind) {
  if (kind === 'text') return PLAYLIST;
  return u.endsWith('init.mp4') ? validInit() : validFragment();
}

test('HLS ohne Handle puffert Init+Segment in Blob und nutzt GM_download', async () => {
  const r = runtime();
  r.X.setHlsFetch(async (u, k) => simpleFetch(u, k));
  const progress = [];
  await r.X.downloadHlsFile('https://video.twimg.com/x/list.m3u8', null, p => progress.push(p.percent), null, 'mp4', { filename: 'video.mp4', saveAs: true });
  assert.equal(r.saved.length, 1);
  assert.equal(r.saved[0].name, 'video.mp4');
  assert.equal(r.saved[0].saveAs, true);
  assert.ok(r.saved[0].url.startsWith('blob:test/'));
  const blob = r.blobs.get(r.saved[0].url);
  assert.ok(blob, 'Blob nicht unter der GM_download-URL abgelegt');
  assert.equal(blob.type, 'video/mp4');
  const bytes = Buffer.from(await blob.arrayBuffer());
  assert.equal(bytes.length, validInit().length + validFragment().length);
  assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
  assert.deepEqual(progress, [100]);
});

test('Memory-Fallback puffert Segmente als Blob-Teile statt als Uint8Array im JS-Heap', async () => {
  const r = runtime();
  r.X.setHlsFetch(async (u, k) => simpleFetch(u, k));
  await r.X.downloadHlsFile('https://video.twimg.com/x/list.m3u8', null, null, null, 'mp4', { filename: 'video.mp4', saveAs: false });
  const parts = r.blobCalls.filter(c => !c.firstIsBlob);
  const totals = r.blobCalls.filter(c => c.firstIsBlob);
  assert.ok(parts.length >= 2, 'Init und Segment muessen als einzelne Blobs gepuffert werden');
  assert.equal(totals.length, 1, 'genau ein Gesamtblob aus den Blob-Teilen');
  assert.equal(totals[0].count, parts.length, 'Gesamtblob muss alle Teil-Blobs enthalten');
});

test('ohne Handle: temporaere OPFS-Datei (Streaming) statt RAM-Puffer, Cleanup nach 60 s', async () => {
  const r = runtime();
  let created = 0, removed = 0, written = 0;
  r.ctx.navigator.storage = { async getDirectory() { return {
    async getFileHandle(name, opts) { created++; let chunks = []; return {
      async createWritable() { return { async write(b) { chunks.push(Buffer.from(b)); written += b.length; }, async close() {}, async abort() {} }; },
      async getFile() { return new Blob(chunks, { type: 'video/mp4' }); }
    }; },
    async removeEntry(name) { removed++; }
  }; } };
  r.X.setHlsFetch(async (u, k) => simpleFetch(u, k));
  await r.X.downloadHlsFallback('https://video.twimg.com/x/list.m3u8', 'video.mp4', false, null, null, 'mp4');
  assert.equal(created, 1);
  assert.equal(written, validInit().length + validFragment().length);
  assert.equal(r.saved.length, 1);
  assert.equal(r.saved[0].name, 'video.mp4');
  const blob = r.blobs.get(r.saved[0].url);
  assert.ok(blob);
  assert.equal(blob.size, written);
  assert.equal(removed, 0, 'Temp-Datei bleibt waehrend des Downloads liegen');
  for (const t of [...r.timers.values()]) { if (t.ms === 60000) t.fn(); }
  await new Promise(res => setImmediate(res));
  assert.ok(removed >= 1, 'Temp-Datei muss nach dem Cleanup entfernt werden');
});

test('GM_download-Verweigerung faellt auf <a download> zurueck', async () => {
  const r = runtime({ GM_download: opts => queueMicrotask(() => opts.onerror({ error: 'not_enabled' })) });
  r.X.setHlsFetch(async (u, k) => simpleFetch(u, k));
  await r.X.downloadHlsFile('https://video.twimg.com/x/list.m3u8', null, null, null, 'mp4', { filename: 'video.mp4', saveAs: false });
  assert.equal(r.anchors.length, 1);
  assert.equal(r.anchors[0].tagName, 'A');
  assert.equal(r.anchors[0].download, 'video.mp4');
  assert.ok(r.anchors[0].href.startsWith('blob:test/'));
  assert.equal(r.anchors[0].clicked, 1);
  assert.ok(r.blobs.get(r.anchors[0].href), 'Blob muss bis zum Klick vorhanden sein');
});

test('TS-Aufzeichnung ohne Handle wird als video/mp2t-Blob gespeichert', async () => {
  const r = runtime();
  const ts = new Uint8Array(188); ts[0] = 0x47; ts[1] = 0x40; ts[3] = 0x10;
  r.X.setHlsFetch(async (u, k) => k === 'text' ? '#EXTM3U\n#EXTINF:1,\na.ts\n#EXT-X-ENDLIST' : ts);
  await r.X.downloadHlsFile('https://video.twimg.com/x/live.m3u8', null, null, null, 'ts', { filename: 'live.ts', saveAs: false });
  assert.equal(r.saved.length, 1);
  assert.equal(r.saved[0].name, 'live.ts');
  const blob = r.blobs.get(r.saved[0].url);
  assert.equal(blob.type, 'video/mp2t');
  assert.equal(blob.size, 188);
});

test('Segmentfehler bricht ab, ohne Blob-Download oder Anchor-Klick zu starten', async () => {
  const r = runtime();
  r.X.setHlsFetch(async (u, k) => {
    if (k === 'text') return PLAYLIST;
    if (u.endsWith('init.mp4')) return validInit();
    throw new Error('Segment HTTP 503');
  });
  await assert.rejects(
    r.X.downloadHlsFile('https://video.twimg.com/x/list.m3u8', null, null, null, 'mp4', { filename: 'video.mp4', saveAs: false }),
    /Segment HTTP 503/);
  assert.equal(r.saved.length, 0);
  assert.equal(r.anchors.length, 0);
});

test('NotAllowedError der Dateiauswahl fuehrt in den Fallback (null), AbortError bleibt Abbruch', async () => {
  const r = runtime();
  r.ctx.window.showSaveFilePicker = function () { const e = new Error('blocked'); e.name = 'NotAllowedError'; throw e; };
  assert.equal(await r.X.selectDownloadFile('a.mp4'), null);
  r.ctx.window.showSaveFilePicker = function () { const e = new Error('cancelled'); e.name = 'AbortError'; throw e; };
  await assert.rejects(r.X.selectDownloadFile('a.mp4'), e => e && e.name === 'AbortError');
});

test('abgefangene Dateiauswahl (AbortError Intercepted) nutzt den Fallback, Nutzerabbruch bleibt Abbruch', async () => {
  const r = runtime();
  r.ctx.window.showSaveFilePicker = function () {
    const e = new Error("Failed to execute 'showSaveFilePicker' on 'Window': Intercepted by Page.setInterceptFileChooserDialog().");
    e.name = 'AbortError';
    throw e;
  };
  assert.equal(await r.X.selectDownloadFile('a.mp4'), null);
  r.ctx.window.showSaveFilePicker = function () { const e = new Error('The user aborted a request.'); e.name = 'AbortError'; throw e; };
  await assert.rejects(r.X.selectDownloadFile('a.mp4'), e => e && e.name === 'AbortError');
});
