// HLS-Segmente mit mehreren moof/mdat-Paaren (X-Web bei Keyframe-Wechseln)
// muessen von mp4ValidateFragment akzeptiert werden.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

function load() {
  const start = source.indexOf('function mp4Boxes(');
  const end = source.indexOf('function validateTsSegment(');
  assert.ok(start > -1 && end > start, 'MP4-Helfer nicht gefunden');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return ctx;
}
const ctx = load();

function u32(v) { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v); return b; }
function cat(parts) {
  const len = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// Synthetisches fMP4-Fragment: styp + moof(traf(tfhd,tfdt,trun)) + mdat
function fragment(time, samples, payloadBytes) {
  const styp = ctx.mp4Box('styp', new Uint8Array(8));
  const tfhd = ctx.mp4Box('tfhd', cat([u32(0), u32(1)]));
  const tfdt = ctx.mp4Box('tfdt', cat([u32(0), u32(time)]));
  const trun = ctx.mp4Box('trun', cat([u32(0), u32(samples)]));
  const moof = ctx.mp4Box('moof', ctx.mp4Box('traf', cat([tfhd, tfdt, trun])));
  const mdat = ctx.mp4Box('mdat', new Uint8Array(payloadBytes));
  return { styp, moof, mdat, bytes: cat([styp, moof, mdat]) };
}

test('einzelnes moof/mdat-Paar (bisheriges Format) bleibt gueltig', () => {
  const f = fragment(0, 3, 100);
  const res = ctx.mp4ValidateFragment(f.bytes, [1]);
  assert.strictEqual(res.samples, 3);
  assert.strictEqual(res.decodeTime, 0);
});

test('zwei moof/mdat-Paare in einem Segment werden akzeptiert (X-Web-Keyframe-Wechsel)', () => {
  const a = fragment(9000, 1, 20);
  const b = fragment(12000, 9, 500);
  const two = cat([a.styp, a.moof, a.mdat, b.moof, b.mdat]);
  const res = ctx.mp4ValidateFragment(two, [1]);
  assert.strictEqual(res.samples, 10);
  assert.strictEqual(res.decodeTime, 9000);
});

test('fremde Track-ID wird abgelehnt', () => {
  const f = fragment(0, 1, 20);
  assert.throws(() => ctx.mp4ValidateFragment(f.bytes, [2]), /unbekannte Fragment-Track-ID/);
});

test('fehlendes mdat wird abgelehnt', () => {
  const f = fragment(0, 1, 20);
  assert.throws(() => ctx.mp4ValidateFragment(cat([f.styp, f.moof]), [1]), /unvollständiges MP4-Medienfragment/);
});

test('zu viele Samples fuer die Mediendaten werden abgelehnt', () => {
  const f = fragment(0, 500, 10);
  assert.throws(() => ctx.mp4ValidateFragment(f.bytes, [1]), /Sampleanzahl passt nicht/);
});
