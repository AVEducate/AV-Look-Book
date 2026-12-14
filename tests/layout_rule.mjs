// THE rule for new sizes (src/engine/layout.js) by itself: no browser, no app. Random layouts, each with one or more new sizes, against what must always hold:
//   same     no size changed: nothing moves                      share   a blend keeps its share of the narrower one, and never gets more
//   clear    who was clear of somebody stays clear               line    neighbours whose tops, middles or bottoms line up still do
//   corner   the left and the top edge of the whole stay         order   the order of the destination list does not matter (a single row goes by it)
//   off      one taken off whose place is in use now changes nothing for the others
//   smooth   while sizes change step by step nobody jumps, unless somebody slides past another (a few of these in a thousand are let through)
// node tests/layout_rule.mjs [layouts] [seed] shows what breaks; run_smoke.mjs runs 2,000 every time (a few seconds).
import { readFileSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';

const W0 = 640, H0 = 480, GAPS = [0, 0, 0, 100, 480, -96, -192, -300];   // below 0: a blend of so many px
export function layoutRule(root, layouts = 2000, seed = 7) {
  const F = new Function(readFileSync(join(root, 'src/engine/layout.js'), 'utf8') + '\nreturn {go:layoutAgain, over:_szOver};')();
  let r = seed; const rnd = n => { r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff; return Math.floor(r / 0x80000000 * n); }, pick = a => a[rnd(a.length)], W = () => W0 + rnd(24) * 80, H = () => H0 + rnd(20) * 60;
  const corner0 = L => { const x = Math.min(...L.map(b => b[0])), y = Math.min(...L.map(b => b[1])); return L.map(b => [Math.round(b[0] - x), Math.round(b[1] - y), b[2], b[3]]); };
  const kinds = {
    row(n) { const L = []; let x = 0; for (let i = 0; i < n; i++) { const w = W(); L.push([x, 0, w, H()]); x += w + Math.max(80 - w, pick(GAPS)); } const hi = Math.max(...L.map(b => b[3])), way = pick(['line', 'line', 'top', 'bottom']); L.forEach(b => { b[1] = way === 'line' ? Math.round((hi - b[3]) / 2) : way === 'top' ? 0 : hi - b[3]; }); if (!rnd(3)) L[rnd(n)][1] += rnd(9) * 40; return L; },
    wall(n) { const c = 1 + rnd(3), rows = Math.ceil(n / c), cw = Array.from({ length: c }, W), rh = Array.from({ length: rows }, H), gx = pick([0, 0, 100, -.1, -.2]), gy = pick([0, 0, 60, -.1, -.2]), L = [], step = (g, a, b) => a + (g < 0 ? Math.round(g * Math.min(a, b || a)) : g); let y = 0; for (let j = 0; j < rows; j++) { let x = 0; for (let i = 0; i < c && L.length < n; i++) { L.push([x, y, cw[i], rh[j]]); x += step(gx, cw[i], cw[i + 1]); } y += step(gy, rh[j], rh[j + 1]); } return L; },
    floor(n) { const L = kinds.row(Math.max(1, n - 1)), x0 = Math.min(...L.map(b => b[0])), x1 = Math.max(...L.map(b => b[0] + b[2])), y1 = Math.max(...L.map(b => b[1] + b[3])), w = pick([x1 - x0, W(), 2 * W()]), h = 300 + rnd(6) * 60; L.push([pick([x0, (x0 + x1 - w) / 2, x1 - w, x0 + rnd(10) * 80]), rnd(4) ? y1 + pick([0, 0, 60]) : -h, w, h]); return corner0(L); },
    stage(n) { const L = [[1920, 0, 3840, 2160]]; for (let i = 1; i < n; i++) { const w = W(), h = H(), y = pick([0, (2160 - h) / 2, 2160 - h]); L.push(i === 1 ? [1920 - w, y, w, h] : i === 2 ? [5760, y, w, h] : i === 3 ? [pick([1920, 0, 1920 + (3840 - w) / 2]), 2160, pick([3840, 7680, w]), h] : [W() * 4, 2160 + H(), w, h]); } return corner0(L); },
    heap(n) { return Array.from({ length: n }, () => [rnd(60) * 100, rnd(30) * 100, W(), H()]); } };
  const broke = {}, first = {}; let checks = 0; const note = (k, text) => { broke[k] = (broke[k] || 0) + 1; if (!first[k] || text.length < first[k].length) first[k] = text; };
  for (let t = 0; t < layouts; t++) {
    const kind = pick(Object.keys(kinds)), at = {}, ids = []; const add = (b, x, y, w, h) => { ids.push(b); at[b] = { x, y, w, h, own: h }; }; kinds[kind](1 + rnd(7)).forEach((b, i) => add('d' + i, ...b));
    if (!rnd(6)) { const C = at[pick(ids)], w = Math.round(C.w * (.2 + rnd(5) / 10)), h = Math.round(C.h * (.2 + rnd(5) / 10)); add('front', C.x + rnd(C.w - w), C.y + rnd(C.h - h), w, h); }
    if (!rnd(9)) { const C = at[pick(ids)]; add('twin', C.x, C.y, C.w, C.h); }
    const off = new Set(rnd(4) ? [] : [pick(ids)]), tall = D => Math.max(...ids.map(b => D[b].h)), old = Object.fromEntries(ids.map(b => [b, { w: at[b].w, h: at[b].h }])), D = JSON.parse(JSON.stringify(old)), m = { ids, at, off };
    (rnd(3) ? [pick(ids)] : ids).forEach(b => { if (rnd(4)) D[b].w = W(); if (rnd(4)) D[b].h = H(); });
    const same = F.go(m, old, tall(old)), R = F.go(m, D, tall(D)), w = m.who, N = Object.fromEntries(ids.map(b => [b, { x: R.X[b], y: R.Y[b], w: D[b].w, h: D[b].h }])), box = Q => ids.map(b => b + (off.has(b) ? ' (off) ' : ' ') + Q[b].w + 'x' + Q[b].h + ' @' + Q[b].x + ',' + Q[b].y).join(' | '), say = more => kind + ': ' + box(at) + '\n      now ' + box(N) + (more ? '\n      ' + more : '');
    checks++; if (ids.some(b => same.X[b] !== at[b].x || same.Y[b] !== at[b].y)) note('same', say());
    if (ids.some(b => !Number.isFinite(R.X[b]) || !Number.isFinite(R.Y[b]))) { note('corner', say('not a number')); continue; }
    const on = w.base.filter(b => !off.has(b)), ox = (Q, a, b) => F.over(Q[a], Q[b], 'x', 'w'), oy = (Q, a, b) => F.over(Q[a], Q[b], 'y', 'h');
    for (const a of on) for (const b of on) if (a < b) { checks++;
      if (!(ox(at, a, b) > 0 && oy(at, a, b) > 0)) { if (ox(N, a, b) > 1 && oy(N, a, b) > 1 + (w.group[a] === w.group[b] ? w.share[w.group[a]] : 0) * Math.min(D[a].h, D[b].h)) note('clear', say(a + ' and ' + b)); continue; }   /* the screens of one blend may meet by the share the blend has */
      const pair = w.side(a, b) ? [a, b] : w.side(b, a) ? [b, a] : null; if (!pair || w.over(a, b) || w.over(b, a)) continue; const E = w.left[pair[1]], e = E.find(q => q.a === pair[0]), most = Math.max(...E.map(q => q.t)); if (e.t * 2 < most) continue;
      const small = Math.min(D[a].w, D[b].w), want = Math.max(1, Math.min(small - 1, Math.round(w.sx[a][b] * small))), got = ox(N, ...pair); if (got > want + 1 || (got < want - 1 && E.filter(q => q.t * 2 >= most).length === 1 && !E.some(q => q.over <= 0))) note('share', say(pair.join(' and ') + ': ' + got + ' px, not ' + want)); }
    checks++; const lo = (Q, k) => Math.min(...w.base.map(b => Q[b][k])); if (lo(N, 'x') !== lo(at, 'x') || (!w.single && lo(N, 'y') !== lo(at, 'y')) || ids.some(b => w.host[b] === undefined && (R.X[b] < 0 || R.Y[b] < 0))) note('corner', say());
    if (kind !== 'heap' && kind !== 'stage' && !ids.includes('twin')) for (const a of on) for (const b of on) if (a < b && Math.abs(at[a].h - at[b].h) > 2 && oy(at, a, b) > 0 && Math.abs(ox(at, a, b)) <= 1 && ![a, b].some(c => w.base.some(q => q !== c && (w.over(q, c) || w.over(c, q))))) { checks++;
      const line = Q => [Math.abs(Q[a].y - Q[b].y), Math.abs(Q[a].y + Q[a].h / 2 - Q[b].y - Q[b].h / 2), Math.abs(Q[a].y + Q[a].h - Q[b].y - Q[b].h)], i = line(at).findIndex(v => v <= 1), is = line(N); if (i >= 0 && is[i] > 2 && is[1] > 2) note('line', say(a + ' and ' + b + ': ' + ['tops', 'middles', 'bottoms'][i])); }   /* a single row may take them onto its common line */
    if (!w.single && !ids.includes('twin')) { checks++; const L = ids.slice(); for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } const q = F.go({ ids: L, at, off }, D, tall(D)); if (ids.some(b => Math.abs(q.X[b] - R.X[b]) > 1 || Math.abs(q.Y[b] - R.Y[b]) > 1)) note('order', say('as ' + L.join(', '))); }
    const gone = ids.filter(b => off.has(b) && w.host[b] !== undefined); if (gone.length && !w.single) { checks++; const L = ids.filter(b => !gone.includes(b)), q = F.go({ ids: L, at, off: new Set() }, D, tall(D)); if (L.some(b => q.X[b] !== R.X[b] || q.Y[b] !== R.Y[b])) note('off', say()); }
    if (t % 3 === 0) { const span = Math.max(1, ...ids.map(b => Math.max(Math.abs(D[b].w - at[b].w), Math.abs(D[b].h - at[b].h)))), K = Math.ceil(span / 8); let was = null;
      for (let i = 0; i <= K; i++) { const Q = Object.fromEntries(ids.map(b => [b, { w: Math.round(at[b].w + (D[b].w - at[b].w) * i / K), h: Math.round(at[b].h + (D[b].h - at[b].h) * i / K) }])), z = F.go(m, Q, tall(Q)), sum = d => was ? ids.reduce((s, b) => s + Math.abs(Q[b][d] - was.Q[b][d]), 0) : 0;
        const above = w.base.map(b => { const S = w.base.filter(a => a !== b && w.higher(a, b)).map(a => [a, (Math.min(z.X[a] + Q[a].w, z.X[b] + Q[b].w) - Math.max(z.X[a], z.X[b])) / Math.min(Q[a].w, Q[b].w)]).filter(s => s[1] > 0), top = Math.max(0, ...S.map(s => s[1])); return S.map(s => s[0] + (s[1] * 2 >= top) + (s[1] > w.sx[s[0]][b] + .02)).join(); }).join('/');
        if (was && was.above === above && !(w.single && i <= 2)) { checks++; const j = ids.find(b => Math.abs(z.X[b] - was.z.X[b]) > sum('w') + 3 || Math.abs(z.Y[b] - was.z.Y[b]) > sum('h') + 3); if (j) { note('smooth', say(j + ' at step ' + i + ' of ' + K)); break; } } was = { Q, z, above }; } }
  }
  if ((broke.smooth || 0) <= layouts * .004) delete broke.smooth;
  return { layouts, checks, broke, first };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const q = layoutRule(join(dirname(fileURLToPath(import.meta.url)), '..'), +process.argv[2] || 2000, +process.argv[3] || 7); console.log(q.layouts + ' layouts, ' + q.checks + ' checks: ' + (Object.keys(q.broke).length ? 'BROKE ' + JSON.stringify(q.broke) : 'every property holds')); for (const k in q.broke) console.log('  ' + k + ': ' + q.first[k]); process.exit(Object.keys(q.broke).length ? 1 : 0); }
