// The layer guard. node layers.mjs <srcDir> <map2.json of the joined page> [--start | --tidy]
//   1. nothing in engine/ touches the screen            (engine/ works things out, it never draws)
//   2. nothing outside engine/ changes the show itself   (the tools ask the Engine)
//   3. nothing in engine/ calls a tool or the GUI        (asking for a redraw is the one exception)
// Today's code still breaks these rules in many places. Those places are listed in src/layers.json and the list may only get SHORTER:
// a function that breaks a rule and is not on the list stops the build. --start writes the first list, --tidy takes mended names off it.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const acorn = createRequire(import.meta.url)('../vendor/acorn.js');
const [, , SRC, MAP, flag] = process.argv; const parts = JSON.parse(readFileSync(join(SRC, 'parts.json'), 'utf8')).filter(f => f.endsWith('.js'));
const home = new Map(); let bad = 0; for (const f of parts) for (const n of acorn.parse(readFileSync(join(SRC, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' }).body) if (n.type === 'FunctionDeclaration') { if (home.has(n.id.name)) { console.log('TWICE: ' + n.id.name + ' in ' + home.get(n.id.name) + ' and ' + f); bad++; } home.set(n.id.name, f); }
const REDRAW = new Set(['scheduleRender', '_sysRefreshIfOpen', '_wireRefreshIfOpen', '_updateDirtyIndicator', '_syncUndoButtons', 'scheduleAutoSave', 'showAlert', 'showConfirm', 'render', '_wireRender', '_sysRender', 'renderTable', 'renderFullscreen']);
const now = { engineTouchesScreen: [], changesShowOutsideEngine: [], engineCallsOut: [] }; const U = JSON.parse(readFileSync(MAP, 'utf8')).units;
for (const u of U) { const f = home.get(u.name); if (!f || u.kind !== 'function') continue; const eng = f.startsWith('engine/');
  if (eng && (u.dom || u.html)) now.engineTouchesScreen.push(u.name);
  if (!eng && (Object.keys(u.writes || {}).length || Object.keys(u.replaces || {}).length)) now.changesShowOutsideEngine.push(u.name);
  if (eng) for (const c of Object.keys(u.calls || {})) { const t = home.get(c); if (t && !t.startsWith('engine/') && !REDRAW.has(c)) now.engineCallsOut.push(u.name + ' > ' + c); } }
for (const k in now) now[k] = [...new Set(now[k])].sort(); const LIST = join(SRC, 'layers.json'); const TEXT = { engineTouchesScreen: 'Engine functions that still touch the screen', changesShowOutsideEngine: 'functions outside the Engine that still change the show', engineCallsOut: 'calls from the Engine into a tool or the GUI' };
if (flag === '--start' || !existsSync(LIST)) { writeFileSync(LIST, JSON.stringify(now, null, 1) + '\n'); console.log('first list written'); for (const k in now) console.log('  ' + String(now[k].length).padStart(5) + '  ' + TEXT[k]); process.exit(bad ? 1 : 0); }
const old = JSON.parse(readFileSync(LIST, 'utf8')); for (const k in now) { const was = new Set(old[k] || []), is = new Set(now[k]); const fresh = now[k].filter(x => !was.has(x)), mended = [...was].filter(x => !is.has(x)); console.log(String(now[k].length).padStart(5) + '  ' + TEXT[k] + (mended.length ? '   (' + mended.length + ' mended)' : '')); if (fresh.length) { bad += fresh.length; console.log('       NEW, not allowed: ' + fresh.slice(0, 12).join(', ')); } if (flag === '--tidy' && !fresh.length) old[k] = now[k]; }
if (flag === '--tidy' && !bad) { writeFileSync(LIST, JSON.stringify(old, null, 1) + '\n'); console.log('list shortened'); } console.log(bad ? 'STOP: ' + bad + ' break a layer rule' : 'layers hold'); process.exit(bad ? 1 : 0);
