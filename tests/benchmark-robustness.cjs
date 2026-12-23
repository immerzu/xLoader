// XL-ROBUST M5: Offline-Performancevergleich gemäß docs/ROBUSTNESS_M1_BASELINE.md.
// Aufruf: node tests/benchmark-robustness.cjs <baseline-user.js> <kandidat-user.js>
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const baselinePath = process.argv[2];
const candidatePath = process.argv[3] || path.join(__dirname, '..', 'xLoader.user.js');
if (!baselinePath) {
  console.error('Aufruf: node tests/benchmark-robustness.cjs <baseline-user.js> [kandidat-user.js]');
  process.exit(2);
}

const WARMUPS = 5;
const RUNS = 15;

function loadRuntime(file) {
  const source = fs.readFileSync(file, 'utf8');
  const stop = source.indexOf("    if (document.readyState === 'loading')");
  if (stop < 0) throw new Error('IIFE-Endmarke fehlt: ' + file);
  const perfState = { entries: [] };
  const exposed = 'globalThis.BENCH={CONFIG,collectVideoSourcesMap,rememberObservedHlsUrl,' +
    'hlsMasterCandidate,findActionBar,getTweetId,mediaCache,prefetchSeen,prefetchSeenAt,' +
    'prefetchRetries,prefetchQueue,pruneMediaState,setCachedItems,markPrefetchSeen,' +
    'hlsObservedById,hlsObservedOrder,hlsMasterOrderByKey,hlsMasterOrderQueue}; })();';
  const ctx = {
    URL, AbortController, Uint8Array, DataView, setTimeout, clearTimeout,
    performance: {
      getEntriesByType(type) { return type === 'resource' ? perfState.entries : []; },
      now() { return 0; }
    },
    console: { log() {}, warn() {}, error() {} },
    location: { origin: 'https://x.com' }, navigator: {}, window: {},
    document: { cookie: '', querySelectorAll() { return []; } },
    localStorage: { getItem() { return null; }, setItem() {} },
    GM_addStyle() {}, GM_registerMenuCommand() {}
  };
  vm.createContext(ctx);
  vm.runInContext(source.slice(0, stop) + exposed, ctx);
  return { ctx, B: ctx.BENCH, perfState };
}

function stats(samples) {
  const sorted = samples.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p95 = sorted[Math.ceil(0.95 * sorted.length) - 1];
  return {
    medianMs: +median.toFixed(3), p95Ms: +p95.toFixed(3),
    minMs: +sorted[0].toFixed(3), maxMs: +sorted[sorted.length - 1].toFixed(3)
  };
}

function measure(fn, setup) {
  for (let i = 0; i < WARMUPS; i++) {
    if (setup) setup();
    fn();
  }
  const samples = [];
  for (let i = 0; i < RUNS; i++) {
    if (setup) setup();
    const t0 = process.hrtime.bigint();
    fn();
    const dt = Number(process.hrtime.bigint() - t0) / 1e6;
    samples.push(dt);
  }
  return stats(samples);
}

// ---- Fixtures ----
function makeResourceEntries() {
  const entries = [];
  for (let i = 0; i < 100; i++) {
    const id = 100000 + (i % 40);
    entries.push({ name: `https://video.twimg.com/amplify_video/${id}/pl/${id}.m3u8?tag=${i}`,
      startTime: i * 10, responseEnd: i * 10 + 5, initiatorType: 'fetch' });
  }
  for (let i = 0; i < 60; i++) {
    const id = 200000 + i;
    entries.push({ name: `https://video.twimg.com/amplify_video/${id}/vid/avc1/1280x720/${id}.mp4` });
  }
  for (let i = 0; i < 40; i++) {
    const id = 300000 + (i % 20);
    entries.push({ name: `https://video.twimg.com/amplify_video/${id}/pl/avc1/1280x720/${id}.m3u8?tag=${i}` });
  }
  for (let i = 0; i < 30; i++) {
    const id = 400000 + (i % 15);
    entries.push({ name: `https://video.twimg.com/amplify_video/${id}/pl/mp4a/128000/${id}.m3u8?tag=${i}` });
  }
  for (let i = 0; i < 20; i++) {
    entries.push({ name: `https://abs.twimg.com/responsive-web/client-web/main-${i}.js` });
  }
  return entries;
}

function makeActionBarFixture() {
  const groups = [];
  const tweet = {
    querySelectorAll(sel) {
      if (/data-engagement-action/.test(sel)) return [];
      if (sel === 'div[role="group"]') return groups;
      return [];
    }
  };
  for (let i = 0; i < 10; i++) {
    const video = i % 2 === 0;
    const g = {
      getAttribute(name) {
        if (name === 'aria-label') return video ? 'Video' : (i === 9 ? '1 Antwort' : null);
        if (name === 'aria-hidden') return null;
        if (name === 'data-press-control') return null;
        return null;
      },
      querySelectorAll(sel) {
        if (sel === 'button') return [1, 2, 3, 4, 5].map(() => ({}));
        return [];
      },
      querySelector(sel) {
        if (sel === 'video' && video) return {};
        return null;
      },
      closest(sel) {
        if (sel === 'article') return tweet;
        return null;
      }
    };
    groups.push(g);
  }
  return { tweet, groups };
}

function makeIdentityTweet() {
  const tweet = {
    isConnected: true, dataset: {},
    querySelectorAll(sel) {
      if (sel === 'a[href*="/status/"]') return links;
      if (sel === 'img') return [];
      return [];
    },
    querySelector(sel) {
      if (sel === 'video' || sel === 'time') return null;
      return null;
    },
    closest(sel) {
      if (sel === 'article') return tweet;
      return null;
    }
  };
  const links = [];
  for (let i = 0; i < 20; i++) {
    links.push({
      getAttribute(name) {
        if (name !== 'href') return null;
        return i < 12 ? 'https://x.com/user/status/1234567890123456789' :
          'https://x.com/other/status/' + (9000 + i);
      },
      querySelector() { return null; },
      closest(sel) { return sel === 'article' ? tweet : null; }
    });
  }
  return tweet;
}

function makeObserverEntries() {
  const entries = [];
  for (let i = 0; i < 5000; i++) {
    const id = 500000 + (i % 300);
    const slot = i % 5;
    let name;
    if (slot === 0) name = `https://video.twimg.com/amplify_video/${id}/pl/${id}.m3u8?tag=${i}`;
    else if (slot === 1) name = `https://video.twimg.com/amplify_video/${id}/vid/avc1/640x360/${id}.mp4`;
    else if (slot === 2) name = `https://video.twimg.com/amplify_video/${id}/pl/avc1/640x360/${id}.m3u8?tag=${i}`;
    else if (slot === 3) name = `https://video.twimg.com/amplify_video/${id}/pl/mp4a/128000/${id}.m3u8?tag=${i}`;
    else name = `https://abs.twimg.com/responsive-web/client-web/main-${i}.js`;
    entries.push({ name, startTime: i * 3, responseEnd: i * 3 + 2 });
  }
  return entries;
}

const resourceEntries = makeResourceEntries();
const obsEntries = makeObserverEntries();

function benchScenario(rt, name) {
  const B = rt.B;
  if (name === 'collectVideoSourcesMap 250 Eintraege x 200') {
    rt.perfState.entries = resourceEntries;
    return measure(() => { for (let i = 0; i < 200; i++) B.collectVideoSourcesMap(); });
  }
  if (name === 'findActionBar 10 Gruppen x 1000') {
    const f = makeActionBarFixture();
    return measure(() => { for (let i = 0; i < 1000; i++) B.findActionBar(f.tweet); });
  }
  if (name === 'getTweetId 20 Statuslinks x 5000') {
    const t = makeIdentityTweet();
    return measure(() => { for (let i = 0; i < 5000; i++) B.getTweetId(t); });
  }
  if (name === 'Cache-Pruning 10000 Cache / 500 Seen') {
    const setup = () => {
      B.mediaCache.clear(); B.prefetchSeen.clear(); B.prefetchSeenAt.clear();
      const now = Date.now();
      for (let i = 0; i < 10000; i++) {
        B.mediaCache.set('c' + i, { items: [], fetchedAt: (i % 2) ? now : now - 600000 });
      }
      for (let i = 0; i < 500; i++) {
        B.prefetchSeen.add('p' + i);
        B.prefetchSeenAt.set('p' + i, (i % 2) ? now : now - 600000);
      }
    };
    return measure(() => B.pruneMediaState(), setup);
  }
  if (name === 'Observer-Aufnahme 5000 Ressourcen') {
    const setup = () => {
      for (const k in B.hlsObservedById) delete B.hlsObservedById[k];
      B.hlsObservedOrder.length = 0;
      for (const k in B.hlsMasterOrderByKey) delete B.hlsMasterOrderByKey[k];
      B.hlsMasterOrderQueue.length = 0;
    };
    return measure(() => {
      for (let i = 0; i < obsEntries.length; i++) B.rememberObservedHlsUrl(obsEntries[i]);
    }, setup);
  }
  throw new Error('Unbekanntes Szenario: ' + name);
}

function sizesAfter(name, B) {
  if (name.includes('Cache-Pruning')) {
    return { mediaCache: B.mediaCache.size, prefetchSeen: B.prefetchSeen.size };
  }
  if (name.includes('Observer-Aufnahme')) {
    return {
      observedIds: Object.keys(B.hlsObservedById).length,
      observedOrder: B.hlsObservedOrder.length,
      masterOrderKeys: Object.keys(B.hlsMasterOrderByKey).length,
      masterOrderQueue: B.hlsMasterOrderQueue.length
    };
  }
  return null;
}

const SCENARIOS = [
  'collectVideoSourcesMap 250 Eintraege x 200',
  'findActionBar 10 Gruppen x 1000',
  'getTweetId 20 Statuslinks x 5000',
  'Cache-Pruning 10000 Cache / 500 Seen',
  'Observer-Aufnahme 5000 Ressourcen'
];

const base = loadRuntime(baselinePath);
const cand = loadRuntime(candidatePath);
const results = [];
let ok = true;
for (const name of SCENARIOS) {
  const b = benchScenario(base, name);
  const bSizes = sizesAfter(name, base.B);
  const c = benchScenario(cand, name);
  const cSizes = sizesAfter(name, cand.B);
  // Messzustand fuer naechstes Szenario sauber zuruecksetzen (nicht gemessen).
  base.perfState.entries = []; cand.perfState.entries = [];
  const medianLimit = Math.max(2 * b.medianMs, b.medianMs + 5);
  const p95Limit = Math.max(2 * b.p95Ms, b.p95Ms + 10);
  const pass = c.medianMs <= medianLimit && c.p95Ms <= p95Limit;
  if (!pass) ok = false;
  results.push({ scenario: name, baseline: b, candidate: c, medianLimitMs: +medianLimit.toFixed(3),
    p95LimitMs: +p95Limit.toFixed(3), pass,
    baselineSizes: bSizes, candidateSizes: cSizes });
}
console.log(JSON.stringify({ runs: RUNS, warmups: WARMUPS, node: process.version, ok, results }, null, 2));
process.exit(ok ? 0 : 1);
