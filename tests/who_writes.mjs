// WHO WRITES THE SHOW, measured while the checks run (since 2026-12-14). Rule 3 of CLAUDE.md: only src/engine/ changes the show. tools/build.mjs reads the source text
// and cannot see a write behind a callback, in a listener or through a variable; here every list of the show is watched (a Proxy around it, also around everything
// inside), each write is noted with the line of the page it comes from, and the line tells the file. A write from a file outside src/engine/ breaks the run.
// Found that way on the first day: five places the build had let through. run_smoke.mjs puts WATCH into the page before the checks and asks outside() after them.
export const WATCH = `(() => { if (window.__who) return; const seen = new WeakMap(), raw = new WeakMap(), who = window.__who = {}; window.__whoN = 0;
  const un = v => (v && typeof v === 'object' && raw.get(v)) || v, plain = v => { if (!v || typeof v !== 'object') return false; const p = Object.getPrototypeOf(v); return p === Object.prototype || p === Array.prototype || p === null; };
  const __watch__note = (root, k) => { window.__whoN++; const o = Error.stackTraceLimit; Error.stackTraceLimit = 14; const s = new Error().stack.split('\\n').slice(1); Error.stackTraceLimit = o; for (const f of s) { if (/__watch__/.test(f)) continue; const m = /(?:at (?:async )?([^ (]+)?.*?)?(?:127\\.0\\.0\\.1:\\d+\\/[^:]*|<anonymous>):(\\d+):(\\d+)\\)?$/.exec(f); if (!m) continue; if (/eval at|evaluate|<anonymous>:\\d+:\\d+\\)?$/.test(f) && !/127\\.0\\.0\\.1/.test(f)) { const x = 'TEST'; who[x] = (who[x] || 0) + 1; return; } const x = m[2] + '|' + (m[1] || '') + '|' + root + '.' + String(k).replace(/^[a-z]*\\d[\\w]*$/i, '#'); who[x] = (who[x] || 0) + 1; return; } };
  const deep = (v, root) => { if (!plain(v)) return v; if (raw.has(v)) return v; let p = seen.get(v); if (p) return p;
    p = new Proxy(v, { get: function __watch__g(t, k, r) { const x = Reflect.get(t, k); if (Array.isArray(t) && (k === 'indexOf' || k === 'includes' || k === 'lastIndexOf')) return function __watch__i(a, ...z) { return t[k](un(a), ...z) === (k === 'includes') || t[k](un(a), ...z); }; if (typeof k === 'symbol') return x; const d = Object.getOwnPropertyDescriptor(t, k); if (d && !d.configurable && !d.writable) return x; return deep(x, root); },
      set: function __watch__s(t, k, x) { const n = un(x); if (t[k] !== n || !(k in t)) __watch__note(root, k); t[k] = n; return true; }, deleteProperty: function __watch__d(t, k) { if (k in t) __watch__note(root, 'delete ' + String(k)); delete t[k]; return true; }, defineProperty: function __watch__p(t, k, d) { __watch__note(root, k); if ("value" in d) d = { ...d, value: un(d.value) }; return Reflect.defineProperty(t, k, d); } });
    seen.set(v, p); raw.set(p, v); return p; };
  const names = ['screens', 'presets', 'dsms', 'sources', 'multiviewers', 'ioDests', 'customLibrary', 'contentColors', 'wireAdvanced', 'wireSettings', 'wireNodes', 'ioAdvanced', 'customTypes', 'showMeta', 'ioNums', 'srcOrder'];
  const wrap = names.map(n => new Function('deep', 'try{ if(typeof ' + n + "!=='undefined'&&" + n + '&&typeof ' + n + "==='object') " + n + '=deep(' + n + ',"' + n + '"); }catch(e){}')); window.__whoOn = function __watch__on() { for (const f of wrap) f(deep); }; window.__whoDeep = deep; window.__whoOn(); setInterval(window.__whoOn, 15);
  const sc = window.structuredClone; window.structuredClone = v => sc(JSON.parse(JSON.stringify(v))); })()`;

/* page = the text of the page; who = window.__who after the checks. Gives {writes, outside: ["file: function wrote screens.w (12 x)", ...]} */
export function outside(page, who) {
  const where = []; let cur = 'the page itself', writes = 0; for (const l of page.split('\n')) { const m = /\/\* ═══ ([\w/.-]+) ═══/.exec(l); if (m) cur = m[1]; where.push(cur); }
  const bad = {}; for (const k in who || {}) { writes += who[k]; if (k === 'TEST') continue;   /* a check that sets something up by itself */
    const [line, fn, what] = k.split('|'), f = where[+line - 1] || '?'; if (f.startsWith('engine/')) continue; const x = f + ', line ' + line + ' of the page' + (fn && !/^http/.test(fn) ? ' (' + fn + ')' : ''); (bad[x] = bad[x] || { n: 0, what: new Set() }).n += who[k]; bad[x].what.add(what); }
  return { writes, outside: Object.entries(bad).map(([k, v]) => k + ': wrote ' + [...v.what].slice(0, 4).join(', ') + ' (' + v.n + ' x)') };
}
