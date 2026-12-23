// Static map v2 of the Look Book page script (read only). Follows the show's data through local names, helper returns and arguments
// (fixpoint), so "who changes the show" includes `const p = presets.find(...); p.x = ...` and `helper(p)`.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const acorn = createRequire(import.meta.url)('../vendor/acorn.js');
const html = readFileSync(process.argv[2], 'utf8'), OUT = process.argv[3];
const a = html.indexOf('<script>') + 8, e = html.lastIndexOf('</script>'), js = html.slice(a, e), off = html.slice(0, a).split('\n').length - 1;
const ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
const STATE = new Set('screens presets customLibrary customTypes contentColors dsms multiviewers sources ioDests wireLayout wireThumbnails wireSettings wireAdvanced ioAdvanced showMeta'.split(' '));
const isFn = n => n && /^(FunctionExpression|ArrowFunctionExpression|FunctionDeclaration)$/.test(n.type);
const pat = (p, o = []) => { if (!p) return o; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.type === 'RestElement' ? q.argument : q.value, o)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, o)); else if (p.type === 'RestElement') pat(p.argument, o); else if (p.type === 'AssignmentPattern') pat(p.left, o); return o; };
const kids = n => Object.keys(n).filter(k => k !== 'type' && k !== 'loc' && k !== 'start' && k !== 'end' && n[k] && typeof n[k] === 'object');
const hoist = (n, o = []) => { if (!n || typeof n !== 'object') return o; if (Array.isArray(n)) { n.forEach(x => hoist(x, o)); return o; } if (n.type === 'FunctionDeclaration') { o.push(n.id.name); return o; } if (isFn(n)) return o; if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => pat(d.id, o)); if (typeof n.type === 'string') kids(n).forEach(k => hoist(n[k], o)); return o; };
const lexical = b => { const o = []; (b || []).forEach(n => { if (n.type === 'VariableDeclaration' && n.kind !== 'var') n.declarations.forEach(d => pat(d.id, o)); else if (n.type === 'ClassDeclaration' || n.type === 'FunctionDeclaration') o.push(n.id.name); }); return o; };
// ---- nodes: top-level functions, methods of top-level object APIs (actions.foo), top-level statements
const top = new Map(), nodes = []; const add = (name, fn, kind, loc) => nodes.push({ name, fn, kind, line: loc.start.line + off, lines: loc.end.line - loc.start.line + 1 });
for (const n of ast.body) {
  if (n.type === 'FunctionDeclaration') { top.set(n.id.name, 'function'); add(n.id.name, n, 'function', n.loc); }
  else if (n.type === 'VariableDeclaration') for (const d of n.declarations) { for (const nm of pat(d.id)) top.set(nm, isFn(d.init) ? 'function' : n.kind);
    const nm = d.id.type === 'Identifier' ? d.id.name : pat(d.id).join(',');
    if (isFn(d.init)) add(nm, d.init, 'function', d.loc);
    else if (d.init && d.init.type === 'ObjectExpression' && d.init.properties.some(p => p.value && isFn(p.value))) { for (const p of d.init.properties) { if (p.value && isFn(p.value) && !p.computed) add(nm + '.' + (p.key.name || p.key.value), p.value, 'method', p.loc); else if (p.value) add(nm + '.' + ((p.key && (p.key.name || p.key.value)) || '?'), { type: 'Wrap', body: p.value }, 'value', p.loc); } }
    else if (d.init) add(nm, { type: 'Wrap', body: d.init }, 'value', d.loc); }
  else if (n.type === 'ClassDeclaration') { top.set(n.id.name, 'class'); add(n.id.name, { type: 'Wrap', body: n.body }, 'class', n.loc); }
  else add('(statement @' + (n.loc.start.line + off) + ')', { type: 'Wrap', body: n }, 'statement', n.loc);
}
const API = new Set(nodes.filter(n => n.kind === 'method').map(n => n.name.split('.')[0]));
const GET = {}, PARAM = {};   /* helper -> states its return value belongs to ; helper -> per argument states */
const DOMP = new Set('innerHTML outerHTML insertAdjacentHTML classList querySelector querySelectorAll getElementById appendChild insertBefore removeChild getBoundingClientRect setAttribute getAttribute removeAttribute addEventListener removeEventListener offsetWidth offsetHeight offsetLeft offsetTop clientWidth clientHeight scrollLeft scrollTop textContent innerText dataset closest parentElement firstElementChild dispatchEvent createElement cssText'.split(' '));
const HTMLRE = /<\/?(div|span|button|input|select|option|table|thead|tbody|tr|td|th|svg|path|rect|g|label|ul|li|b|i|p|h\d|img|video|textarea|text|line|circle|foreignObject|section|style|html|body)\b/i;
const HAND = /\bon[a-z]+\s*=\s*\\?(["'])([\s\S]*?)(?:\1|$)/g, CALL = /([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)\s*\(/g;
const MUT = new Set('push pop shift unshift splice sort reverse fill copyWithin set add delete clear'.split(' '));
const SAME = new Set('find at pop shift get'.split(' ')), FRESH = new Set('filter slice concat map flatMap values entries keys'.split(' '));   // FRESH: new container, same objects inside
const U = (x, y) => { const r = new Set(x); y.forEach(v => r.add(v)); return r; };
let changed;
function run(nd, rec) {
  const u = rec && { name: nd.name, kind: nd.kind, line: nd.line, lines: nd.lines, calls: {}, writes: {}, replaces: {}, dom: 0, html: 0, handlers: {}, lbcOn: 0, mobile: 0, vars: {}, reads: {} };
  const bump = (o, k) => { if (rec) o[k] = (o[k] || 0) + 1; };
  const sc = [], al = [], NONE = new Set();
  const at = n => { for (let i = sc.length - 1; i >= 0; i--) if (sc[i].has(n)) return i; return -1; };
  const local = n => at(n) >= 0;
  const get = n => { const i = at(n); if (i < 0) return STATE.has(n) ? { b: new Set([n]), f: false } : { b: NONE, f: false }; return (al[i] && al[i][n]) || { b: NONE, f: false }; };
  const put = (n, v) => { const i = at(n); if (i < 0 || !v.b.size) return; al[i] = al[i] || {}; const o = al[i][n]; al[i][n] = o ? { b: U(o.b, v.b), f: o.f && v.f } : v; };
  const E = { b: NONE, f: false };
  const base = x => { if (!x) return E; switch (x.type) {
    case 'Identifier': return get(x.name);
    case 'MemberExpression': { const v = base(x.object); return { b: v.b, f: false }; }
    case 'ChainExpression': return base(x.expression);
    case 'AwaitExpression': return base(x.argument);
    case 'CallExpression': { const c = x.callee; if (c.type === 'MemberExpression' && !c.computed) { const p = c.property.name; if (SAME.has(p)) return { b: base(c.object).b, f: false }; if (FRESH.has(p)) return { b: base(c.object).b, f: true }; if (c.object.type === 'Identifier' && c.object.name === 'Object' && p === 'assign' && x.arguments[0]) return base(x.arguments[0]); } if (c.type === 'Identifier' && !local(c.name) && GET[c.name]) return { b: GET[c.name], f: false }; return E; }
    case 'LogicalExpression': { const l = base(x.left), r = base(x.right); return { b: U(l.b, r.b), f: l.f && r.f }; }
    case 'ConditionalExpression': { const l = base(x.consequent), r = base(x.alternate); return { b: U(l.b, r.b), f: l.f && r.f }; }
    case 'AssignmentExpression': return base(x.right);
    case 'SequenceExpression': return base(x.expressions[x.expressions.length - 1]);
    case 'ArrayExpression': return { b: x.elements.reduce((s, q) => q ? U(s, base(q.type === 'SpreadElement' ? q.argument : q).b) : s, NONE), f: true };
  } return E; };
  const bindPat = (p, v) => { if (!p) return; if (p.type === 'Identifier') put(p.name, v); else if (p.type === 'AssignmentPattern') bindPat(p.left, v); else if (p.type === 'ObjectPattern') p.properties.forEach(q => bindPat(q.type === 'RestElement' ? q.argument : q.value, { b: v.b, f: false })); else if (p.type === 'ArrayPattern') p.elements.forEach(q => bindPat(q, { b: v.b, f: false })); };
  const wr = (b) => b.forEach(s => bump(u && u.writes, s));
  const fnBody = (n, paramV, selfName) => { const s = new Set(['arguments']); if (selfName) s.add(selfName); n.params.forEach(p => pat(p).forEach(x => s.add(x))); if (n.body.type === 'BlockStatement') { hoist(n.body.body).forEach(x => s.add(x)); lexical(n.body.body).forEach(x => s.add(x)); } sc.push(s); al[sc.length - 1] = null; n.params.forEach((p, i) => { if (paramV && paramV[i]) bindPat(p, paramV[i]); walkDefault(p); }); if (n.body.type === 'BlockStatement') { n.body.body.forEach(walk); } else { walk(n.body); ret(n.body); } sc.pop(); al.length = sc.length; };
  const walkDefault = p => { if (!p) return; if (p.type === 'AssignmentPattern') { walk(p.right); walkDefault(p.left); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => walkDefault(q.type === 'RestElement' ? q.argument : q.value)); else if (p.type === 'ArrayPattern') p.elements.forEach(walkDefault); };
  let depth = 0; const ret = x => { if (depth === 1 && nd.kind === 'function') { const v = base(x); if (v.b.size && !v.f) { const o = GET[nd.name] || NONE, m = U(o, v.b); if (m.size !== o.size) { GET[nd.name] = m; changed = true; } } } };
  const str = t => { if (!rec) return; if (HTMLRE.test(t)) u.html++; let m; HAND.lastIndex = 0; while ((m = HAND.exec(t))) { let c; CALL.lastIndex = 0; while ((c = CALL.exec(m[2]))) bump(u.handlers, c[1]); } if (/is-mobile/.test(t)) u.mobile++; };
  const ref = n => { if (!local(n) && top.has(n)) { if (top.get(n) === 'function') bump(u && u.calls, n); else bump(u && u.reads, n); } };
  function walk(n) {
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; }
    switch (n.type) {
      case 'Wrap': walk(n.body); return;
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': depth++; fnBody(n, n === nd.fn ? (PARAM[nd.name] || []).map(b => b && { b, f: false }) : n._pv, n.type === 'FunctionExpression' && n.id ? n.id.name : null); depth--; return;
      case 'BlockStatement': sc.push(new Set(lexical(n.body))); al[sc.length - 1] = null; n.body.forEach(walk); sc.pop(); al.length = sc.length; return;
      case 'ForStatement': sc.push(new Set(n.init && n.init.type === 'VariableDeclaration' ? n.init.declarations.flatMap(d => pat(d.id)) : [])); al[sc.length - 1] = null; walk(n.init); walk(n.test); walk(n.update); walk(n.body); sc.pop(); al.length = sc.length; return;
      case 'ForInStatement': case 'ForOfStatement': { const L = n.left; sc.push(new Set(L.type === 'VariableDeclaration' ? L.declarations.flatMap(d => pat(d.id)) : [])); al[sc.length - 1] = null; walk(n.right); if (n.type === 'ForOfStatement') { const v = base(n.right); (L.type === 'VariableDeclaration' ? L.declarations.map(d => d.id) : [L]).forEach(p => bindPat(p, { b: v.b, f: false })); } walk(n.body); sc.pop(); al.length = sc.length; return; }
      case 'SwitchStatement': walk(n.discriminant); sc.push(new Set(n.cases.flatMap(c => lexical(c.consequent)))); al[sc.length - 1] = null; n.cases.forEach(c => { walk(c.test); c.consequent.forEach(walk); }); sc.pop(); al.length = sc.length; return;
      case 'CatchClause': sc.push(new Set(pat(n.param))); al[sc.length - 1] = null; walk(n.body); sc.pop(); al.length = sc.length; return;
      case 'VariableDeclaration': n.declarations.forEach(d => { walkDefault(d.id); walk(d.init); if (d.init) bindPat(d.id, base(d.init)); }); return;
      case 'ReturnStatement': walk(n.argument); if (n.argument) ret(n.argument); return;
      case 'Identifier': ref(n.name); if (!local(n.name) && n.name === 'document' && rec) u.dom++; return;
      case 'MemberExpression': if (!n.computed && DOMP.has(n.property.name) && rec) u.dom++; if (n.object.type === 'Identifier' && API.has(n.object.name) && !n.computed && !local(n.object.name)) { bump(u && u.calls, n.object.name + '.' + n.property.name); return; } walk(n.object); if (n.computed) walk(n.property); return;
      case 'Property': case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) walk(n.key); walk(n.value); return;
      case 'LabeledStatement': walk(n.body); return; case 'BreakStatement': case 'ContinueStatement': return;
      case 'CallExpression': case 'NewExpression': {
        const c = n.callee;
        if (c.type === 'Identifier') { if (c.name === '_lbcOn' && rec) u.lbcOn++; ref(c.name);
          if (!local(c.name) && top.get(c.name) === 'function') n.arguments.forEach((x, i) => { const v = base(x); if (v.b.size && !v.f) { const P = PARAM[c.name] = PARAM[c.name] || []; const o = P[i] || NONE, m = U(o, v.b); if (m.size !== o.size) { P[i] = m; changed = true; } } });
        } else if (c.type === 'MemberExpression' && !c.computed) {
          const p = c.property.name, v = base(c.object);
          if (MUT.has(p) && v.b.size && !v.f && !(p === 'set' || p === 'add' || p === 'delete' || p === 'clear')) wr(v.b);
          if (c.object.type === 'Identifier' && c.object.name === 'Object' && p === 'assign' && n.arguments[0]) wr(base(n.arguments[0]).b);
          // callbacks over the show's lists: presets.forEach(p => ...)
          if (v.b.size) n.arguments.forEach(x => { if (isFn(x)) x._pv = /^(reduce)$/.test(p) ? [null, { b: v.b, f: false }] : [{ b: v.b, f: false }]; });
          walk(c);
        } else walk(c);
        n.arguments.forEach(walk); return; }
      case 'AssignmentExpression': { const t = n.left; if (t.type === 'Identifier') { if (!local(t.name)) { if (STATE.has(t.name)) bump(u && u.replaces, t.name); if (top.has(t.name)) bump(u && u.vars, t.name); } } else if (t.type === 'MemberExpression') { const v = base(t.object); if (v.b.size) wr(v.b); else { let r = t; while (r.type === 'MemberExpression') r = r.object; if (r.type === 'Identifier' && !local(r.name) && top.has(r.name)) bump(u && u.vars, r.name); } walk(t); } else walk(t); walk(n.right); if (t.type === 'Identifier' && local(t.name)) put(t.name, base(n.right)); return; }
      case 'UpdateExpression': { const t = n.argument; if (t.type === 'Identifier') { if (!local(t.name) && top.has(t.name)) bump(u && u.vars, t.name); } else if (t.type === 'MemberExpression') { const v = base(t.object); if (v.b.size) wr(v.b); walk(t); } return; }
      case 'UnaryExpression': if (n.operator === 'delete' && n.argument.type === 'MemberExpression') { const v = base(n.argument.object); if (v.b.size) wr(v.b); } walk(n.argument); return;
      case 'Literal': if (typeof n.value === 'string') str(n.value); return;
      case 'TemplateLiteral': n.quasis.forEach(q => str(q.value.cooked || q.value.raw)); n.expressions.forEach(walk); return;
      default: kids(n).forEach(k => walk(n[k]));
    }
  }
  walk(nd.fn); return u;
}
let it = 0; do { changed = false; nodes.forEach(n => run(n, false)); it++; } while (changed && it < 12);
const units = nodes.map(n => run(n, true));
// static markup handlers (the page's own HTML, outside the script)
const mk = html.slice(0, html.indexOf('<script>')), mh = {}; let m; HAND.lastIndex = 0; while ((m = HAND.exec(mk))) { let c; CALL.lastIndex = 0; while ((c = CALL.exec(m[2]))) mh[c[1]] = (mh[c[1]] || 0) + 1; }
writeFileSync(OUT, JSON.stringify({ off, top: [...top], units, markupHandlers: mh, helpers: Object.fromEntries(Object.entries(GET).map(([k, v]) => [k, [...v]])), passes: it }));
const f = units.filter(u => u.kind === 'function' || u.kind === 'method');
const writers = f.filter(u => Object.keys(u.writes).length || Object.keys(u.replaces).length);
console.log('functions + methods', f.length, '| helper passes', it, '| helpers that hand back show objects', Object.keys(GET).length);
console.log('functions that change the show\'s data:', writers.length, '| of those, also touch the screen (DOM or HTML):', writers.filter(u => u.dom || u.html).length);
const per = {}; writers.forEach(u => new Set([...Object.keys(u.writes), ...Object.keys(u.replaces)]).forEach(s => per[s] = (per[s] || 0) + 1)); console.log('writers per list', JSON.stringify(per));
console.log('DOM/HTML functions', f.filter(u => u.dom || u.html).length, '| neither screen nor show (pure)', f.filter(u => !u.dom && !u.html && !Object.keys(u.writes).length && !Object.keys(u.replaces).length).length);
console.log('functions asking desktop-or-phone', f.filter(u => u.lbcOn || u.mobile).length);
