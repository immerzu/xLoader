// Build-Reproduzierbarkeit: xLoader.user.js muss exakt aus src/ gebaut werden.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

test('build.mjs --check: xLoader.user.js ist reproduzierbar aus src/ gebaut', () => {
  const r = spawnSync(process.execPath, [path.join(root, 'build.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, (r.stderr || '') + (r.stdout || ''));
  assert.match(r.stdout, /Build OK/);
});

test('gebautes Userscript: v1.0.66, eigenstaendig, 16 Module, keine Laufzeit-Imports', () => {
  const out = fs.readFileSync(path.join(root, 'xLoader.user.js'), 'utf8');
  assert.match(out, /^\/\/ ==UserScript==/);
  assert.match(out, /\/\/ @version\s+1\.0\.66/);
  assert.match(out, /\(function \(\) \{/);
  assert.match(out, /\}\)\(\);\s*$/);
  assert.doesNotMatch(out, /^\s*import\s/m);
  assert.doesNotMatch(out, /\brequire\s*\(/);
  assert.equal(fs.readdirSync(path.join(root, 'src')).filter(f => f.endsWith('.js')).length, 16);
  for (const marker of ['reactTweetInfo', 'resolvePosterVideoUrls', 'findConnectedTweetById', 'downloadHlsFile', 'onDownloadClick', 'handleXLoaderClickCapture']) {
    assert.ok(out.includes(marker), 'Funktion fehlt im Build: ' + marker);
  }
});
