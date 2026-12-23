#!/usr/bin/env node
// AV Look Book — smoke runner. No dependencies: Node 22 + Chrome.
//
//   node tests/run_smoke.mjs              compare deploy/lookbook_builder.html against tests/golden/  (exit 1 on any diff)
//   node tests/run_smoke.mjs --golden     rebuild tests/golden/ from the current file (only from a version you trust)
//   node tests/run_smoke.mjs --flows-only skip the three snapshots, run only the user-flow checks (faster while working)
//   node tests/run_smoke.mjs --examples   only the three snapshots (half a minute); with --golden it renews only their reference files
//   node tests/run_smoke.mjs --more       only the checks in tests/more/ (one to two minutes), with every write into the show watched
// Before it starts, the page must be exactly what the files in src/ join into and the layer rules must hold (node tools/build.mjs --check).
//
// Two probes run inside the real app in headless Chrome:
//   tests/smoke_probe.js  snapshots what each example show PRODUCES (model, layouts, exports, wire labels)
//   tests/flows_probe.js  DRIVES the app like a user in Simple and Advanced across all three tools and asserts results
// Page errors (exceptions, console.error) raised anywhere during the run are collected and compared too.
// A flow check that already fails at the trusted version sits in the golden as a KNOWN ISSUE and is listed every run.
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { WATCH, outside } from './who_writes.mjs';
import { layoutRule } from './layout_rule.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DEPLOY = process.env.LB_DEPLOY || join(ROOT, 'deploy');   // LB_DEPLOY / LB_HTTP / LB_CDP / LB_OUT let a second copy of the gate test another page folder (bisecting a merge) without touching the goldens
const GOLDEN = join(ROOT, 'tests', 'golden');
const OUT = process.env.LB_OUT || join(ROOT, 'tests', 'out');
const SHOWS = ['general-session', 'awards-night', 'town-hall'];
const PORT = parseInt(process.env.LB_HTTP, 10) || 8097, CDP = parseInt(process.env.LB_CDP, 10) || 9343;
const golden = process.argv.includes('--golden');
const flowsOnly = process.argv.includes('--flows-only'), moreOnly = process.argv.includes('--more');
if (!process.env.LB_DEPLOY) { const b = spawnSync(process.execPath, [join(ROOT, 'tools', 'build.mjs'), '--check'], { encoding: 'utf8' }); console.log((b.stdout || '').trim()); if (b.status !== 0) { console.log((b.stderr || '').trim() + '\nSMOKE: FAIL (the page and its files)'); process.exit(1); } }
const CHROME = process.env.LB_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const probeSrc = readFileSync(join(ROOT, 'tests', 'smoke_probe.js'), 'utf8');
const flowsSrc = readFileSync(join(ROOT, 'tests', 'flows_probe.js'), 'utf8');
const clipsSrc = readFileSync(join(ROOT, 'tests', 'flows_clips.js'), 'utf8');   // how the older checks hand the app a clip, on today's doors (16ma-sealed)
const doorsSrc = readFileSync(join(ROOT, 'tests', 'flows_doors.js'), 'utf8');   // four functions the app no longer has and older checks still call
// checks in files of their own (tests/more/, help.js first), run after the flows in a fresh page; they count like every other check
const MORE = join(ROOT, 'tests', 'more'), moreSrc = '(async () => {' + ['help.js', ...readdirSync(MORE).filter(f => f.endsWith('.js') && f !== 'help.js').sort()].map(f => readFileSync(join(MORE, f), 'utf8')).join('\n') + '\n await restore(); return out; })()';
// older checks whose rule was changed on purpose: {"a piece of the old name": {"now": "the check that states the rule today, and why", "says": "what the old
// one reports since, word for word"}}. Such a check counts only as long as it says exactly that: anything else it tests still breaks the run. The run names
// each of them, and says so when one passes after all (then it comes off the list). Each piece must fit exactly one check.
const REPLACED = Object.entries(JSON.parse(readFileSync(join(MORE, 'replaced.json'), 'utf8'))), replacedBy = n => REPLACED.find(([k]) => n.includes(k));

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', DEPLOY], { stdio: 'ignore' });
const profile = join(tmpdir(), 'lb-smoke-profile-' + process.pid);
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--mute-audio',
  /* keep a page that Chrome thinks is hidden or covered RUNNING: without these a paused page stops its timers and frames,
     so the probe (and its own per-check watchdog) waits forever. A 16kv run sat 8 h 44 min at check 88 with the page
     'hidden' and requestAnimationFrame dead (2026-09-25). */
  '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', 
  '--autoplay-policy=no-user-gesture-required', '--remote-debugging-port=' + CDP, '--user-data-dir=' + profile, '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { try { chrome.kill('SIGKILL'); } catch {}   /* SIGKILL: a frozen Chrome ignores a polite stop and would be left running */
  try { server.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} };
process.on('exit', cleanup);
/* a stopped run closes its Chrome and server too (before, only a normal exit did, and a killed run left both running) */
process.on('SIGINT', () => { cleanup(); process.exit(130); }); process.on('SIGTERM', () => { cleanup(); process.exit(143); });

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + CDP + '/json/list')).json();
      const t = list.find(x => x.type === 'page');
      if (t) return t;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome did not expose a page target on port ' + CDP);
}

const pageErrors = [];   // { where, text } — exceptions and console errors raised by the app while the probes run
let where = 'boot';
function connect(url) {
  const ws = new WebSocket(url); let id = 0; const pending = new Map();
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); return; }
    if (d.method === 'Runtime.exceptionThrown') { const x = d.params.exceptionDetails; pageErrors.push({ where, text: 'exception: ' + ((x.exception && x.exception.description) || x.text || '').split('\n')[0] }); }
    else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') pageErrors.push({ where, text: 'console.error: ' + d.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || '')).join(' ').slice(0, 240) });
    // not app errors: the missing favicon, and Chrome noting the "leave without saving?" prompt when the runner navigates away
    else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon\.ico/.test(d.params.entry.url || '') && !/beforeunload/.test(d.params.entry.text || '')) pageErrors.push({ where, text: 'log: ' + String(d.params.entry.text).slice(0, 200) + ' ' + (d.params.entry.url || '').replace(/^https?:\/\/[^/]+/, '') });
  };
  /* a DevTools socket that closes (the Mac slept, Chrome died) must FAIL every waiting request, not leave it pending:
     2026-09-26 a gate sat 22 h after all 475 flows checks had finished, because the result never came back over a
     socket that had gone quiet, and the outside watchdog below was waiting on the same socket. */
  let closed = false;
  ws.onclose = () => { closed = true; for (const cb of pending.values()) cb({ error: { message: 'the DevTools socket closed' } }); pending.clear(); };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    if (closed) return reject(new Error('the DevTools socket closed'));
    const n = ++id; pending.set(n, d => d.error ? reject(new Error(d.error.message)) : resolve(d.result));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return new Promise((resolve, reject) => { ws.onopen = () => resolve({ ws, send }); ws.onerror = () => reject(new Error('CDP socket failed')); });
}

async function evalJs(send, expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout: 600000 });
  if (r.exceptionDetails) throw new Error('page threw: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}

async function loadApp(send) {
  await send('Page.navigate', { url: 'http://127.0.0.1:' + PORT + '/lookbook_builder.html?smoke=' + Date.now() });
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    try { if (await evalJs(send, "document.readyState==='complete' && typeof lbOpenExample==='function'")) return; } catch {}
  }
  throw new Error('the app did not finish loading');
}

function flatten(v, path = '', acc = {}) {
  if (v !== null && typeof v === 'object') { for (const k of Object.keys(v)) flatten(v[k], path ? path + '.' + k : k, acc); if (!Object.keys(v).length) acc[path] = Array.isArray(v) ? '[]' : '{}'; }
  else acc[path] = v;
  return acc;
}
function diffJson(a, b) {
  const fa = flatten(a), fb = flatten(b), out = [];
  for (const k of new Set([...Object.keys(fa), ...Object.keys(fb)])) {
    if (!(k in fa)) out.push('+ ' + k + ' = ' + JSON.stringify(fb[k]).slice(0, 120));
    else if (!(k in fb)) out.push('- ' + k + ' (was ' + JSON.stringify(fa[k]).slice(0, 120) + ')');
    else if (JSON.stringify(fa[k]) !== JSON.stringify(fb[k])) out.push('~ ' + k + ': ' + JSON.stringify(fa[k]).slice(0, 80) + ' -> ' + JSON.stringify(fb[k]).slice(0, 80));
  }
  return out;
}
function diffText(a, b) {
  const A = a.split('>'), B = b.split('>'); const out = []; const n = Math.max(A.length, B.length);
  for (let i = 0; i < n && out.length < 12; i++) if (A[i] !== B[i]) out.push('@' + i + ': ' + JSON.stringify((A[i] || '').slice(0, 90)) + ' -> ' + JSON.stringify((B[i] || '').slice(0, 90)));
  return { count: A.filter((x, i) => x !== B[i]).length + Math.max(0, B.length - A.length), sample: out };
}

let failed = false, known = 0;
if (!process.env.LB_DEPLOY && !golden && !process.argv.includes('--examples')) { const q = layoutRule(ROOT); if (Object.keys(q.broke).length) { failed = true; console.log('✗ the rule for new sizes (tests/layout_rule.mjs): ' + JSON.stringify(q.broke)); for (const k in q.broke) console.log('    ' + k + ': ' + q.first[k]); } else console.log('✓ the rule for new sizes: ' + q.layouts + ' random layouts, every property holds'); }
try {
  const t = await target();
  const { ws, send } = await connect(t.webSocketDebuggerUrl);
  await send('Runtime.enable'); await send('Log.enable');
  // A headless page has no window focus, so el.focus() / el.blur() fire no events and every check that types in a field and leaves it
  // (a rename, a note, a preset name) silently did nothing. Focus emulation makes the page behave like the window the user is in.
  try { await send('Emulation.setFocusEmulationEnabled', { enabled: true }); } catch (e) {}
  mkdirSync(OUT, { recursive: true }); if (golden) mkdirSync(GOLDEN, { recursive: true });

  if (!flowsOnly && !moreOnly) for (const show of SHOWS) {
    where = 'snapshot ' + show;
    await loadApp(send);
    const snap = await evalJs(send, '(' + probeSrc + ')(' + JSON.stringify(show) + ')');
    const lookbook = snap.sections.lookbook; delete snap.sections.lookbook;
    const errs = Object.entries(snap.sections).filter(([, v]) => typeof v === 'string' && v.startsWith('ERR '));
    writeFileSync(join(OUT, show + '.json'), JSON.stringify(snap, null, 1));
    writeFileSync(join(OUT, show + '.lookbook.html'), typeof lookbook === 'string' ? lookbook : String(lookbook));
    if (errs.length) { failed = true; console.log('✗ ' + show + ': probe errors ' + errs.map(([k, v]) => k + ' → ' + v).join(' | ')); }
    if (golden) {
      writeFileSync(join(GOLDEN, show + '.json'), JSON.stringify(snap, null, 1));
      writeFileSync(join(GOLDEN, show + '.lookbook.html'), typeof lookbook === 'string' ? lookbook : String(lookbook));
      console.log('golden written: ' + show + (errs.length ? '  (with probe errors — check the sections)' : ''));
      continue;
    }
    const gj = join(GOLDEN, show + '.json'), gh = join(GOLDEN, show + '.lookbook.html');
    if (!existsSync(gj) || !existsSync(gh)) { failed = true; console.log('✗ ' + show + ': no golden yet (run with --golden from a trusted version)'); continue; }
    const jd = diffJson(JSON.parse(readFileSync(gj, 'utf8')), snap);
    const hd = diffText(readFileSync(gh, 'utf8'), lookbook);
    if (!jd.length && !hd.count && !errs.length) console.log('✓ ' + show + ': matches golden');
    else {
      failed = true;
      console.log('✗ ' + show + ': ' + jd.length + ' model / export differences, ' + hd.count + ' Look Book differences');
      jd.slice(0, 25).forEach(l => console.log('    ' + l)); if (jd.length > 25) console.log('    … ' + (jd.length - 25) + ' more');
      hd.sample.forEach(l => console.log('    lookbook ' + l));
    }
  }
  if (process.argv.includes('--examples')) { cleanup(); console.log(golden ? 'the reference files of the three examples are renewed' : failed ? 'EXAMPLES: DIFFERENT' : 'EXAMPLES: THE SAME'); process.exit(failed && !golden ? 1 : 0); }

  // the checks of tests/more/ in a fresh page, with every write into the show noted with the file it comes from
  const moreStage = async () => {
    where = 'more'; await loadApp(send); try { await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); } catch (e) {}
    await evalJs(send, WATCH); const checks = (await evalJs(send, moreSrc)).map(c => c.ok ? { name: c.name, ok: true } : { name: c.name, ok: false, detail: c.d });
    const w = outside(readFileSync(join(DEPLOY, 'lookbook_builder.html'), 'utf8'), await evalJs(send, 'window.__who'));
    if (w.outside.length || !w.writes) { failed = true; console.log('✗ the show is written from outside src/engine/ (rule 3 of CLAUDE.md)' + (w.writes ? ':' : ': nothing was watched')); w.outside.forEach(x => console.log('    ' + x)); }
    else console.log('✓ who writes the show: ' + w.writes + ' writes watched, all from src/engine/');
    return checks;
  };
  if (moreOnly) {
    const C = await moreStage(), bad = C.filter(c => !c.ok); if (bad.length || pageErrors.length) failed = true;
    console.log((bad.length ? '✗' : '✓') + ' tests/more/: ' + (C.length - bad.length) + ' of ' + C.length + ' checks pass'); bad.forEach(c => console.log('    BROKE: ' + c.name + ' — ' + c.detail)); pageErrors.forEach(e => console.log('    page error [' + e.where + ']: ' + e.text));
    cleanup(); console.log(failed ? 'MORE: FAIL' : 'MORE: PASS'); process.exit(failed ? 1 : 0);
  }

  // user flows, Simple and Advanced, on the General Session example
  where = 'flows';
  await loadApp(send);
  // the snapshot stage opens export windows; make sure THIS page is the focused one again before the flows type into fields
  try { await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', { enabled: true }); } catch (e) {}
  /* A watchdog OUTSIDE the page. The probe's own per-check watchdog lives in the page and cannot fire if the page is paused,
     so the runner watches window.__lbCheckDone once a minute: no check finished in STALL_MIN minutes (longer than the
     in-page limit of 10 min + 2 min settle) = the run is stuck. It then FAILS with the name of the stuck check instead of
     hanging all night. */
  /* The watchdog's own question gets 30 s: a page or a socket that does not answer counts as NO progress (2026-09-27:
     the first version only ever counted answers, so a silent socket kept it silent too). And the whole flows stage has
     a ceiling kept by this process's clock alone, LB_FLOWS_MAX_MIN (default 120; a healthy run is ~30 min). */
  const STALL_MIN = +(process.env.LB_STALL_MIN || 15), FLOWS_MAX_MIN = +(process.env.LB_FLOWS_MAX_MIN || 120);
  const flowsT0 = Date.now(); let lastDone = -1, lastNow = '', lastMove = Date.now(), stalled = null;
  const guard = setInterval(async () => {
    let done = lastDone, now = lastNow, vis;
    try {
      const r = await Promise.race([send('Runtime.evaluate', { expression: 'JSON.stringify([window.__lbCheckDone||0, String(window.__lbCheckNow||""), document.visibilityState])', returnByValue: true }), sleep(30000).then(() => null)]);
      if (r && r.result) [done, now, vis] = JSON.parse(r.result.value); else vis = 'no answer from the page in 30 s';
    } catch (e) { vis = 'DevTools: ' + ((e && e.message) || e); }
    if (done !== lastDone) { lastDone = done; lastNow = now; lastMove = Date.now(); return; }
    if (Date.now() - lastMove > STALL_MIN * 60000) { stalled = { why: 'STALLED — no check finished in ' + STALL_MIN + ' minutes', done, now, vis }; clearInterval(guard); }
  }, 60000);
  await evalJs(send, clipsSrc); await evalJs(send, doorsSrc);
  const flows = await Promise.race([
    evalJs(send, '(' + flowsSrc + ')()'),
    new Promise(res => { const t = setInterval(() => {
      if (!stalled && Date.now() - flowsT0 > FLOWS_MAX_MIN * 60000) stalled = { why: 'RAN OVER ' + FLOWS_MAX_MIN + ' minutes', done: lastDone, now: lastNow, vis: 'still running' };
      if (stalled) { clearInterval(t); res(null); }
    }, 5000); }),
  ]).catch(e => { stalled = { why: 'FAILED — ' + ((e && e.message) || e), done: lastDone, now: lastNow, vis: '' }; return null; })
    .finally(() => clearInterval(guard));
  if (!flows) {
    console.log('✗ flows: ' + stalled.why + '. ' + stalled.done + ' checks done; last check: ' + stalled.now + (stalled.vis ? ' (' + stalled.vis + ')' : ''));
    console.log('SMOKE: FAIL'); process.exit(1);
  }
  flows.checks.push(...await moreStage());
  const old = flows.checks.filter(c => replacedBy(c.name)); flows.checks = flows.checks.filter(c => !replacedBy(c.name));
  for (const [k, r] of REPLACED) { const hit = old.filter(c => c.name.includes(k)), c = hit[0];
    if (hit.length !== 1) { failed = true; console.log('✗ replaced.json: "' + k + '" fits ' + hit.length + ' checks, it must fit one'); }
    else if (c.ok) console.log('    rule changed on purpose, but the old check PASSES (take it off tests/more/replaced.json): ' + k);
    else if (c.detail !== r.says && !new RegExp('^' + r.says.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{a colour\\\}/g, '#[0-9a-f]{6}') + '$').test(c.detail)) {   /* {a colour}: one the app picks at random */ failed = true; console.log('    BROKE (its rule changed on purpose, but it says something new): ' + c.name + '\n        recorded: ' + r.says + '\n        now:      ' + c.detail); }
    else console.log('    rule changed on purpose, the rest as recorded: ' + k + ' -> ' + r.now); }
  const result = { checks: flows.checks, pageErrors };
  writeFileSync(join(OUT, 'flows.json'), JSON.stringify(result, null, 1));
  const bad = flows.checks.filter(c => !c.ok);
  if (golden) {
    writeFileSync(join(GOLDEN, 'flows.json'), JSON.stringify(result, null, 1));
    console.log('golden written: flows (' + flows.checks.length + ' checks, ' + bad.length + ' known issues, ' + pageErrors.length + ' page errors)');
    bad.forEach(c => console.log('    known issue: ' + c.name + ' — ' + c.detail));
    pageErrors.forEach(e => console.log('    page error [' + e.where + ']: ' + e.text));
  } else {
    const gf = join(GOLDEN, 'flows.json');
    if (!existsSync(gf)) { failed = true; console.log('✗ flows: no golden yet (run with --golden from a trusted version)'); }
    else {
      const G = JSON.parse(readFileSync(gf, 'utf8')); G.checks = G.checks.filter(c => !replacedBy(c.name)); const gmap = new Map(G.checks.map(c => [c.name, c]));
      const fresh = [], fixed = [], gone = G.checks.filter(c => !flows.checks.some(x => x.name === c.name)).map(c => c.name), added = [];
      for (const c of flows.checks) {
        const g = gmap.get(c.name);
        if (!g) { added.push(c); continue; }
        if (g.ok && !c.ok) fresh.push(c); else if (!g.ok && c.ok) fixed.push(c); else if (!g.ok && !c.ok) known++;
      }
      const newErrs = pageErrors.filter(e => !(G.pageErrors || []).some(g => g.text === e.text));
      const okCount = flows.checks.filter(c => c.ok).length;
      if (!fresh.length && !gone.length && !added.length && !fixed.length && !newErrs.length) console.log('✓ flows: ' + okCount + ' of ' + flows.checks.length + ' checks pass' + (known ? ', ' + known + ' known issue' + (known > 1 ? 's' : '') : '') + ', no new page errors');
      else {
        failed = true;
        console.log('✗ flows: ' + fresh.length + ' newly failing, ' + fixed.length + ' newly passing, ' + added.length + ' new checks, ' + gone.length + ' missing checks, ' + newErrs.length + ' new page errors');
        fresh.forEach(c => console.log('    BROKE: ' + c.name + ' — ' + c.detail));
        fixed.forEach(c => console.log('    now passes (regenerate the golden on purpose): ' + c.name));
        added.forEach(c => console.log('    new check (regenerate the golden on purpose): ' + c.name + (c.ok ? '' : ' — ' + c.detail)));
        gone.forEach(n => console.log('    check disappeared: ' + n));
        newErrs.forEach(e => console.log('    page error [' + e.where + ']: ' + e.text));
      }
      G.checks.filter(c => !c.ok).forEach(c => { if (flows.checks.some(x => x.name === c.name && !x.ok)) console.log('    known issue: ' + c.name); });
    }
  }
  ws.close();
} catch (e) {
  failed = true; console.log('✗ smoke run failed: ' + e.message);
} finally { cleanup(); }
console.log(golden ? 'goldens in tests/golden/' : (failed ? 'SMOKE: FAIL' : 'SMOKE: PASS'));
process.exit(failed && !golden ? 1 : 0);
