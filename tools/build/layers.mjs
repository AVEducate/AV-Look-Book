// The layer guard. node layers.mjs <srcDir> <map2.json of the joined page> [--start | --tidy]
//   1. nothing in engine/ touches the screen            (engine/ works things out, it never draws)
//   2. nothing outside engine/ changes the show itself   (the tools ask the Engine)
//   3. nothing in engine/ calls a tool or the GUI        (asking for a redraw is the one exception)
//   4. only engine/source-door.js looks in the lists a source is kept in: sources, customLibrary, contentColors, customSources
// Today's code still breaks these rules in many places. Those places are listed in src/layers.json and the list may only get SHORTER:
// a function that breaks a rule and is not on the list stops the build. --start writes the first list, --tidy takes mended names off it.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const acorn = createRequire(import.meta.url)('../vendor/acorn.js');
const [, , SRC, MAP, flag] = process.argv; const parts = JSON.parse(readFileSync(join(SRC, 'parts.json'), 'utf8')).filter(f => f.endsWith('.js'));
const home = new Map(); let bad = 0; for (const f of parts) for (const n of acorn.parse(readFileSync(join(SRC, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' }).body) if (n.type === 'FunctionDeclaration') { if (home.has(n.id.name)) { console.log('TWICE: ' + n.id.name + ' in ' + home.get(n.id.name) + ' and ' + f); bad++; } home.set(n.id.name, f); }
const REDRAW = new Set(['scheduleRender', '_sysRefreshIfOpen', '_wireRefreshIfOpen', '_updateDirtyIndicator', '_syncUndoButtons', 'scheduleAutoSave', 'showAlert', 'showConfirm', 'render', '_wireRender', '_sysRender', 'renderTable', 'renderFullscreen']);
const now = { engineTouchesScreen: [], changesShowOutsideEngine: [], engineCallsOut: [], reachesSourceLists: [] };
// rule 4: a name that is a variable of the function itself, a key or a field of something else does not count
const LISTS = new Set(['sources', 'customLibrary', 'contentColors']), DOOR = 'engine/source-door.js';
const pat = (p, o) => { if (!p) return; if (p.type === 'Identifier') o.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.type === 'RestElement' ? q.argument : q.value, o)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, o)); else if (p.type === 'AssignmentPattern') pat(p.left, o); else if (p.type === 'RestElement') pat(p.argument, o); };
const reaches = fn => { const own = new Set(), hit = new Set(); const walk = (n, f) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(x => walk(x, f)); return; } if (typeof n.type !== 'string') return; f(n); for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k], f); };
  walk(fn, n => { if (n.type === 'VariableDeclarator') pat(n.id, own); else if (/Function/.test(n.type)) n.params.forEach(p => pat(p, own)); });
  const see = (n, up, key) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(x => see(x, up, key)); return; } if (typeof n.type !== 'string') return;
    if (n.type === 'Identifier' && LISTS.has(n.name) && !own.has(n.name) && !(up.type === 'MemberExpression' && key === 'property' && !up.computed) && !(up.type === 'Property' && key === 'key' && !up.shorthand)) hit.add(n.name);
    if (n.type === 'MemberExpression' && !n.computed && n.property.name === 'customSources') hit.add('customSources'); for (const k in n) if (k !== 'type' && k !== 'start' && k !== 'end') see(n[k], n, k); }; see(fn.body, fn, 'body'); return hit; };
for (const f of parts) if (f !== DOOR) for (const n of acorn.parse(readFileSync(join(SRC, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'script' }).body) if (n.type === 'FunctionDeclaration' && reaches(n).size) now.reachesSourceLists.push(n.id.name);
 const U = JSON.parse(readFileSync(MAP, 'utf8')).units;
for (const u of U) { const f = home.get(u.name); if (!f || u.kind !== 'function') continue; const eng = f.startsWith('engine/');
  if (eng && (u.dom || u.html)) now.engineTouchesScreen.push(u.name);
  if (!eng && (Object.keys(u.writes || {}).length || Object.keys(u.replaces || {}).length)) now.changesShowOutsideEngine.push(u.name);
  if (eng) for (const c of Object.keys(u.calls || {})) { const t = home.get(c); if (t && !t.startsWith('engine/') && !REDRAW.has(c)) now.engineCallsOut.push(u.name + ' > ' + c); } }
// ... and a write through an entry the door handed out counts too: the map follows looked-up entries (a name may stand in both)
for (const u of U) { const f = home.get(u.name); if (f && f !== DOOR && u.kind === 'function' && ['sources', 'customLibrary', 'contentColors'].some(k => (u.writes || {})[k] || (u.replaces || {})[k])) now.reachesSourceLists.push(u.name); }
for (const k in now) now[k] = [...new Set(now[k])].sort(); const LIST = join(SRC, 'layers.json'); const TEXT = { engineTouchesScreen: 'Engine functions that still touch the screen', changesShowOutsideEngine: 'functions outside the Engine that still change the show', engineCallsOut: 'calls from the Engine into a tool or the GUI', reachesSourceLists: 'functions that still look in the source lists, or write to a source, past the door' };
if (flag === '--start' || !existsSync(LIST)) { writeFileSync(LIST, JSON.stringify(now, null, 1) + '\n'); console.log('first list written'); for (const k in now) console.log('  ' + String(now[k].length).padStart(5) + '  ' + TEXT[k]); process.exit(bad ? 1 : 0); }
const old = JSON.parse(readFileSync(LIST, 'utf8')); for (const k in now) { const was = new Set(old[k] || []), is = new Set(now[k]); const fresh = old[k] ? now[k].filter(x => !was.has(x)) : [], mended = [...was].filter(x => !is.has(x)); console.log(String(now[k].length).padStart(5) + '  ' + TEXT[k] + (mended.length ? '   (' + mended.length + ' mended)' : '')); if (fresh.length) { bad += fresh.length; console.log('       NEW, not allowed: ' + fresh.slice(0, 12).join(', ')); } if (flag === '--tidy' && (!fresh.length || !old[k])) old[k] = now[k]; }
if (flag === '--tidy' && !bad) { writeFileSync(LIST, JSON.stringify(old, null, 1) + '\n'); console.log('list shortened'); } console.log(bad ? 'STOP: ' + bad + ' break a layer rule' : 'layers hold'); process.exit(bad ? 1 : 0);
