// THE build command: node tools/build.mjs            joins src/ into the one page, deploy/lookbook_builder.html, then checks it
//                    node tools/build.mjs --tidy     the same, and takes the mended names off src/layers.json
//                    node tools/build.mjs --check    writes nothing: is the page exactly the files of src/, and does it pass the checks?
// The page is never edited by hand: change the file in src/ that owns the thing, then run this (about one second).
// It STOPS when: there is not exactly one build stamp - the script does not read - a used name exists nowhere - a function is written
// twice - the Engine newly touches the screen or calls a tool - something outside the Engine newly changes the show (src/layers.json)
// - (--check, so also every test run) MAP.md does not name every function in the file it lives in: node tools/build/mapmd.mjs
// - the Engine does not run by itself (tools/build/alone.mjs: the files of src/engine/ alone open, change, undo, check and save a show)
// - a tracked path is one Windows cannot hold (AUX, CON, NUL ... with any extension; the Windows installer build checks the files out on Windows).
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = join(ROOT, 'src'), B = join(ROOT, 'tools', 'build');
const PAGE = join(ROOT, 'deploy', 'lookbook_builder.html');
const check = process.argv.includes('--check'), t0 = performance.now();
let tmp = null;
const die = m => { if (tmp) rmSync(tmp, { recursive: true, force: true }); console.error('STOP: ' + m); process.exit(1); };

// ── join ──
const parts = JSON.parse(readFileSync(join(SRC, 'parts.json'), 'utf8'));
const page = parts.map(f => readFileSync(join(SRC, f), 'utf8')).join('');
const stamps = page.match(/build 20\d\d-\d\d-\d\d[a-z]+/g) || [];
if (stamps.length !== 1) die('the page must hold exactly one build stamp, found ' + stamps.length + ' (installed copies read it to know what is newer)');
if (page.includes('\r')) die('a file has Windows line ends');
// ── paths Windows cannot hold (2026-12-22: the Windows installer build of v0.10.0 failed at checkout: AUX is a device name there, so no file may be called aux.js) ──
const ls = spawnSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' });
if (ls.status === 0) {
  const seen = new Map(), bad = [];
  for (const f of ls.stdout.split('\0').filter(Boolean)) {
    if (f.split('/').some(part => /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i.test(part) || /[<>:"|?*\x00-\x1f]/.test(part) || /[. ]$/.test(part))) bad.push(f);
    const low = f.toLowerCase(); if (seen.has(low)) bad.push(f + ' / ' + seen.get(low) + ' (the same name in other capitals)'); else seen.set(low, f);
  }
  if (bad.length) die('Windows cannot hold these paths (a device name such as AUX or CON, a character it refuses, a name ending in a dot or a space, or two names that differ only in capitals): ' + bad.join(', '));
}
if (check && readFileSync(PAGE, 'utf8') !== page) die('deploy/lookbook_builder.html is not what the files in src/ join into: it was edited by hand, or a file was changed without running node tools/build.mjs');

// ── check ──
tmp = mkdtempSync(join(tmpdir(), 'lb-build-'));
const P = join(tmp, 'page.html'), M = join(tmp, 'map.json'), J = join(tmp, 'script.js');
const run = (what, ...a) => { const r = spawnSync(process.execPath, a, { encoding: 'utf8' }); if (r.status !== 0) die(what + '\n' + (r.stderr || r.stdout).split('\n').slice(0, 14).join('\n')); return r.stdout; };
writeFileSync(P, page); writeFileSync(J, page.slice(page.indexOf('<script>') + 8, page.lastIndexOf('</script>')));
run('the script does not read', '--check', J);
const names = run('the names check did not run', join(B, 'names.mjs'), P), miss = /exist nowhere: (\[[^\n]*)/.exec(names);
if (!miss || miss[1].trim() !== '[]') die('used names that exist nowhere: ' + (miss ? miss[1] : names.slice(0, 300)));
run('the map of the functions did not run', join(B, 'map.mjs'), P, M);
const layers = run('a layer rule is newly broken (src/layers.json may only get shorter: put the change where it belongs)', join(B, 'layers.mjs'), SRC, M, ...(process.argv.includes('--tidy') ? ['--tidy'] : []));
const alone = run('the Engine does not run on its own any more (no page, no tools): something in src/engine/ needs the screen', join(B, 'alone.mjs'), SRC);
const map = spawnSync(process.execPath, [join(B, 'mapmd.mjs'), '--check'], { encoding: 'utf8' }); if (check && map.status !== 0) die(map.stdout.trim());
rmSync(tmp, { recursive: true, force: true }); tmp = null;

if (!check) writeFileSync(PAGE, page);
console.log((check ? 'checked ' : 'joined ') + parts.length + ' files, ' + (page.split('\n').length - 1) + ' lines, ' + stamps[0] + ', ' + createHash('sha1').update(page).digest('hex').slice(0, 8) + ', ' + Math.round(performance.now() - t0) + ' ms');
console.log(layers.trimEnd());
if (map.status !== 0) console.log('    BEFORE THE NEXT TEST RUN: ' + map.stdout.trim());
console.log('    ' + alone.trimEnd().split('\n').pop().replace('the Engine runs on its own', 'the Engine runs on its own: opens, changes, undoes, checks and saves a show without a screen'));
