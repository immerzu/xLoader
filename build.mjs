#!/usr/bin/env node
// xLoader Build: fuehrt die Module aus src/ (Dateiname = Reihenfolge) ohne
// externe Abhaengigkeiten zur eigenstaendigen xLoader.user.js zusammen.
// Aufruf: node build.mjs [--check]
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const srcDir = join(root, 'src');
const target = join(root, 'xLoader.user.js');
const files = readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();
if (!files.length || files[0] !== '00-metablock.js') {
    console.error('Build: src/00-metablock.js fehlt');
    process.exit(1);
}
let out = '';
for (const file of files) {
    let text = readFileSync(join(srcDir, file), 'utf8').replace(/\r\n/g, '\n');
    if (!text.endsWith('\n')) text += '\n';
    out += text;
}
if (process.argv.includes('--check')) {
    const current = existsSync(target) ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
    if (current !== out) {
        console.error('Build: xLoader.user.js ist nicht aktuell – bitte "node build.mjs" ausfuehren.');
        process.exit(1);
    }
    console.log(`Build OK: ${files.length} Module, ${Buffer.byteLength(out, 'utf8')} Bytes, ${out.split('\n').length - 1} Zeilen`);
} else {
    writeFileSync(target, out, 'utf8');
    console.log(`Gebaut: ${files.length} Module -> xLoader.user.js (${Buffer.byteLength(out, 'utf8')} Bytes)`);
}
