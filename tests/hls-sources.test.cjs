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
    isProgressiveVideoUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' && u.hostname === 'video.twimg.com' && (/\/vid\/(?:[a-z][a-z0-9_-]*\/)?\d+x\d+\/[^/]+\.mp4$/i.test(u.pathname) || /^\/tweet_video\/[^/]+\.mp4$/i.test(u.pathname)); } catch (e) { return false; } },
    mediaIdOf(url) { var m = String(url || '').match(/(?:amplify_video|ext_tw_video|tweet_video)[^/]*\/([A-Za-z0-9_-]+)/); return m ? m[1] : null; }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return ctx;
}

function loadWithObserver(initialEntries) {
  const start = source.indexOf('function hlsMasterPlaylistUrl(');
  const end = source.indexOf('function clickVideoPlayerToPlay(');
  assert.ok(start > -1 && end > start, 'HLS-Helfer nicht gefunden');
  let clock = 0;
  let callback = null;
  let options = null;
  class FakePerformanceObserver {
    constructor(cb) { callback = cb; }
    observe(opts) { options = opts; }
  }
  function makeEntry(name, startTime, responseEnd) {
    clock += 1;
    const t = typeof startTime === 'number' ? startTime : clock;
    return { name, startTime: t, responseEnd: typeof responseEnd === 'number' ? responseEnd : t + 0.5 };
  }
  let entries = initialEntries.map(name => typeof name === 'string' ? makeEntry(name) : name);
  const ctx = {
    URL,
    window: { PerformanceObserver: FakePerformanceObserver },
    document: {},
    PerformanceObserver: FakePerformanceObserver,
    performance: {
      getEntriesByType: () => entries.map(e => ({ name: e.name, startTime: e.startTime, responseEnd: e.responseEnd })),
      clearResourceTimings() { entries = []; }
    },
    hlsUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' && /\.m3u8$/i.test(u.pathname); } catch (e) { return false; } },
    isProgressiveVideoUrl(url) { try { var u = new URL(url); return u.protocol === 'https:' && u.hostname === 'video.twimg.com' && (/\/vid\/(?:[a-z][a-z0-9_-]*\/)?\d+x\d+\/[^/]+\.mp4$/i.test(u.pathname) || /^\/tweet_video\/[^/]+\.mp4$/i.test(u.pathname)); } catch (e) { return false; } },
    mediaIdOf(url) { var m = String(url || '').match(/(?:amplify_video|ext_tw_video|tweet_video)[^/]*\/([A-Za-z0-9_-]+)/); return m ? m[1] : null; }
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(start, end), ctx);
  return {
    ctx,
    observeOptions: () => options,
    makeEntry,
    appendLive(batch) { entries = entries.concat(batch); },
    deliver(names) {
      const batch = names.map(name => makeEntry(name));
      entries = entries.concat(batch);
      callback({ getEntries: () => batch });
      return batch;
    },
    liveOnly(names) {
      const batch = names.map(name => makeEntry(name));
      entries = entries.concat(batch);
      return batch;
    },
    observeEntries(batch) {
      callback({ getEntries: () => batch });
    },
    observeOnly(names) {
      const batch = names.map(name => makeEntry(name));
      callback({ getEntries: () => batch });
      return batch;
    },
    clear() { entries = []; }
  };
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

test('PerformanceObserver: HLS-Quellen bleiben nach Puffer-Verlust erhalten', () => {
  const h = loadWithObserver([]);
  assert.strictEqual(h.observeOptions().type, 'resource');
  assert.strictEqual(h.observeOptions().buffered, true);

  h.deliver(BUFFER);
  h.clear();
  assert.strictEqual(h.ctx.performance.getEntriesByType('resource').length, 0);

  const src = h.ctx.collectVideoSourcesMap()[ID];
  assert.ok(src, 'beobachtete Quelle fehlt');
  assert.strictEqual(src.master, BASE + '/pl/XRZ2NxE79E1nD6Bb.m3u8?tag=29&v=f89');
  assert.strictEqual(src.variant, BASE + '/pl/avc1/320x568/_y_-f-ujSDNAamof.m3u8');
  assert.strictEqual(src.audio, BASE + '/pl/mp4a/32000/YnrGhgAFDAwj9EmK.m3u8');
  const pick = h.ctx.pickVideoSource(src, false);
  assert.strictEqual(pick.url, src.master);
  assert.strictEqual(pick.missingAudio, false);
});

test('PerformanceObserver: zuletzt beobachteter Master bleibt nach Puffer-Verlust erhalten', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  const variant = BASE + '/pl/avc1/720x1280/BHpZ9mgw2UKBsq0B.m3u8';
  h.deliver([oldMaster]);
  h.deliver([newMaster, variant]);
  h.clear();

  const src = h.ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, newMaster);
  assert.strictEqual(src.variant, variant);
});

test('PerformanceObserver: erneuerte Master-URL gewinnt gegen aelteren Live-Puffer-Eintrag', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  h.deliver([oldMaster]);
  h.deliver([newMaster]);

  // Puffer absichtlich nicht leeren: alt und neu liegen gleichzeitig vor.
  assert.strictEqual(h.ctx.performance.getEntriesByType('resource').length, 2);
  const src = h.ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, newMaster);
  assert.strictEqual(h.ctx.pickVideoSource(src, false).url, newMaster);
});

test('PerformanceObserver: neuer beobachteter Master gewinnt auch bei noch altem Live-Puffer', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  h.deliver([oldMaster]);
  h.observeOnly([newMaster]);

  const src = h.ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, newMaster);
});

test('Live-Puffer ohne Observer: spaeter gelistete Master-URL gewinnt', () => {
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  const ctx = load([oldMaster, newMaster]);
  const src = ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, newMaster);
});

test('Chronologie: neuere Live-URL gewinnt gegen aelteren Observer-Cache', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  h.deliver([oldMaster]);      // Cache und Puffer: alt
  h.liveOnly([newMaster]);    // Nur Puffer: neu, Observer-Callback steht noch aus

  const src = h.ctx.collectVideoSourcesMap()[ID];
  assert.strictEqual(src.master, newMaster);
  assert.strictEqual(h.ctx.pickVideoSource(src, false).url, newMaster);
});

test('Chronologie: verzoegerte aeltere Beobachtung verdraengt neuere Live-URL nicht', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  const oldEntry = h.makeEntry(oldMaster, 10, 10.5);
  const newEntry = h.makeEntry(newMaster, 20, 20.5);
  h.appendLive([oldEntry, newEntry]);

  // Der Observer liefert den aelteren Eintrag erst nach dem neueren Live-Eintrag.
  h.observeEntries([oldEntry]);
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);

  // Auch die verspaetete Beobachtung des neueren Eintrags bestaetigt nur diese URL.
  h.observeEntries([newEntry]);
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);

  // Nach Puffer-Leerung bleibt die zuletzt beobachtete neue URL verfuegbar.
  h.clear();
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);
});

test('Chronologie: verspaetete aeltere Beobachtung ueberschreibt neueren Cache nicht', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  const oldBatch = h.deliver([oldMaster]);
  h.deliver([newMaster]);

  // Alter Eintrag wird nach dem neuen Master erneut/verspaetet zugestellt.
  h.observeEntries([oldBatch[0]]);
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);
  h.clear();
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);
});

test('Chronologie: bei gleichem Startzeitpunkt gewinnt spaeterer responseEnd', () => {
  const h = loadWithObserver([]);
  const oldMaster = BASE + '/pl/old.m3u8?tag=29&tp=1';
  const newMaster = BASE + '/pl/new.m3u8?tag=30&tp=1';
  const oldEntry = h.makeEntry(oldMaster, 50, 50.5);
  const newEntry = h.makeEntry(newMaster, 50, 51.0);
  h.appendLive([oldEntry, newEntry]);
  h.observeEntries([oldEntry, newEntry]);
  assert.strictEqual(h.ctx.collectVideoSourcesMap()[ID].master, newMaster);
});
