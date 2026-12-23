// HLS-Quellen im Performance-Buffer: Das neue X-Web liefert Videos als
// Master-Playlist .../pl/<id>.m3u8 + Varianten .../pl/avc1/... und
// .../pl/mp4a/... (Audio). Master muss Vorrang vor der Variante haben.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { test } = require('node:test');

const SRC_PATH = process.argv[2] || path.join(__dirname, '..', 'xLoader.user.js');
const source = fs.readFileSync(SRC_PATH, 'utf8');

function load(entries) {
  const start = source.indexOf('function hlsMasterPlaylistUrl(');
  const end = source.indexOf('function clickVideoPlayerToPlay(');
  assert.ok(start > -1 && end > start, 'HLS-Helfer nicht gefunden');
  const ctx = {
    URL,
    performance: { getEntriesByType: () => entries.map(name => ({ name })) },
    hlsUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' && /\.m3u8$/i.test(u.pathname); } catch (e) { return false; } },
    isProgressiveVideoUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' && /\.mp4$/i.test(u.pathname); } catch (e) { return false; } },
    mediaIdOf(url) { var m = String(url || '').match(/(?:amplify_video|ext_tw_video|tweet_video)[^/]*\/([A-Za-z0-9_-]+)/); return m ? m[1] : null; }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return ctx;
}

const ID = '2133780168271351808';
const BASE = 'https://video.twimg.com/amplify_video/' + ID;
const BUFFER = [
  BASE + '/pl/XRZ2NxE79E1nD6Bb.m3u8?tag=29&v=f89',
  BASE + '/pl/mp4a/32000/YnrGhgAFDAwj9EmK.m3u8',
  BASE + '/pl/avc1/320x568/_y_-f-ujSDNAamof.m3u8',
  BASE + '/pl/mp4a/128000/qW-SeDgtnJjg8v9-.m3u8',
  BASE + '/pl/avc1/720x1280/BHpZ9mgw2UKBsq0B.m3u8',
  BASE + '/vid/avc1/0/0/720x1280/Vx09B8ghwvaH7GE4.mp4',
  BASE + '/vid/avc1/0/3000/720x1280/GQ2ObdARHL514STW.m4s',
  BASE + '/aud/mp4a/0/3000/128000/yBNwbDk8uAsN9Ebd.m4s'
];

test('Master-Playlist, Video- und Audio-Variante getrennt erfasst; Segmente ignoriert', () => {
  const ctx = load(BUFFER);
  const src = ctx.collectVideoSourcesMap()[ID];
  assert.ok(src, 'Quelle nicht gefunden');
  assert.strictEqual(src.master, BASE + '/pl/XRZ2NxE79E1nD6Bb.m3u8?tag=29&v=f89');
  assert.strictEqual(src.variant, BASE + '/pl/avc1/320x568/_y_-f-ujSDNAamof.m3u8');
  assert.strictEqual(src.audio, BASE + '/pl/mp4a/32000/YnrGhgAFDAwj9EmK.m3u8');
});

test('pickVideoSource: Master bevorzugt, sonst Variante+Audio, Variante ohne Audio nur als Notnagel', () => {
  const ctx = load(BUFFER);
  const src = { progressive: null, master: BASE + '/pl/XRZ2NxE79E1nD6Bb.m3u8?tag=29&v=f89', variant: BASE + '/pl/avc1/320x568/_y_-f-ujSDNAamof.m3u8', audio: BASE + '/pl/mp4a/32000/YnrGhgAFDAwj9EmK.m3u8' };
  const master = ctx.pickVideoSource(src, false);
  assert.strictEqual(master.url, src.master);
  assert.strictEqual(master.audioUrl, null);
  const variantOnly = { variant: BASE + '/pl/avc1/720x1280/BHpZ9mgw2UKBsq0B.m3u8', audio: null };
  assert.strictEqual(ctx.pickVideoSource(variantOnly, false), null);
  const lastResort = ctx.pickVideoSource(variantOnly, true);
  assert.strictEqual(lastResort.url, variantOnly.variant);
  assert.strictEqual(lastResort.missingAudio, true);
  const withAudio = { variant: variantOnly.variant, audio: BASE + '/pl/mp4a/128000/qW-SeDgtnJjg8v9-.m3u8' };
  const combined = ctx.pickVideoSource(withAudio, false);
  assert.strictEqual(combined.url, withAudio.variant);
  assert.strictEqual(combined.audioUrl, withAudio.audio);
  assert.strictEqual(combined.missingAudio, false);
});

test('nur Varianten (kein Master): master null, variant gesetzt', () => {
  const ctx = load([BASE + '/pl/avc1/720x1280/BHpZ9mgw2UKBsq0B.m3u8']);
  const src = ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, null);
  assert.strictEqual(src.variant, BASE + '/pl/avc1/720x1280/BHpZ9mgw2UKBsq0B.m3u8');
});

test('progressive MP4 hat Vorrang und wird erkannt', () => {
  const ctx = load([BASE + '/vid/avc1/1280x720/a.mp4']);
  const src = ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.progressive, BASE + '/vid/avc1/1280x720/a.mp4');
  assert.strictEqual(src.master, null);
});

test('reine Audiospur wird als Audio erfasst, aber nie als Videoquelle geliefert', () => {
  const ctx = load([BASE + '/pl/mp4a/128000/qW-SeDgtnJjg8v9-.m3u8']);
  const src = ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, null);
  assert.strictEqual(src.variant, null);
  assert.strictEqual(src.audio, BASE + '/pl/mp4a/128000/qW-SeDgtnJjg8v9-.m3u8');
  assert.strictEqual(ctx.pickVideoSource(src, false), null);
  assert.strictEqual(ctx.pickVideoSource(src, true), null);
});

test('unbekannte Media-ID liefert leere Quelle', () => {
  const ctx = load(BUFFER);
  const src = ctx.findVideoSourcesInPerformance('111');
  assert.strictEqual(src.master, null);
  assert.strictEqual(src.variant, null);
  assert.strictEqual(src.progressive, null);
});
