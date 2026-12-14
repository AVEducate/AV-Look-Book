/* ═══ architect/wire/cables.js ═══ Wire, what happens: cable paths, hops, looks, dragging a cable's end, the Cable Colour Code ═══ */

// ── 16ej: obstacle-aware wire routing ──────────────────────────────────
// Rule (Omar, 2026-09-11): a cable may NEVER run behind a tile. The default
// path (the fanned H-V-H / bezier exactly as before) is tried first; only when
// it cuts through a tile is the wire re-routed on a coarse Manhattan grid (A*
// with a turn penalty) that keeps a margin from every tile. The wire's own
// endpoint tiles are ignored (it has to leave / enter them) and a manual
// midpoint nudge is respected (the user's route wins). Used by the live
// Simple + Advanced renders and by the drag loop, so wires dodge tiles while
// you drag as well as on drop. Exports clone / recompute the same paths.
const _WR_CELL = 10, _WR_MARGIN = 12, _WR_TURN = 4;
function _wireRoutePath(x1, y1, x2, y2, route){
  if(!route || route.length % 2 !== 1) return null;
  let d = 'M' + x1 + ' ' + y1;
  for(let i = 0; i < route.length; i++) d += (i % 2 === 0 ? ' H' : ' V') + route[i];
  return d + ' V' + y2 + ' H' + x2;
}
// The straight runs of a rendered path as points (null when it holds a curve).
function _wireRoutePolyline(d){
  const segs = _wireParsePathSegs(d); if(!segs || !segs.length || segs[0].c !== 'M') return null;
  const pts = [[segs[0].x, segs[0].y]];
  for(let i = 1; i < segs.length; i++){ const sg = segs[i]; if(sg.c !== 'L') return null; pts.push([sg.x, sg.y]); }
  // merge collinear / zero-length steps
  const out = [pts[0]];
  for(let i = 1; i < pts.length; i++){
    const P = out[out.length - 1], Q = pts[i];
    if(Math.abs(Q[0] - P[0]) < 0.01 && Math.abs(Q[1] - P[1]) < 0.01) continue;
    if(out.length >= 2){
      const O = out[out.length - 2];
      const prevH = Math.abs(P[1] - O[1]) < 0.01, curH = Math.abs(Q[1] - P[1]) < 0.01;
      const prevV = Math.abs(P[0] - O[0]) < 0.01, curV = Math.abs(Q[0] - P[0]) < 0.01;
      if((prevH && curH) || (prevV && curV)){ out[out.length - 1] = Q; continue; }
    }
    out.push(Q);
  }
  return out.length >= 2 ? out : null;
}
// Points → route (H, V, H, ... H). null when the polyline is not a clean orthogonal chain.
function _wireRouteFromPoints(pts){
  if(!pts || pts.length < 2) return null;
  const n = pts.length - 1; if(n % 2 !== 1) return null;
  const route = [];
  for(let i = 0; i < n; i++){
    const P = pts[i], Q = pts[i + 1];
    const H = Math.abs(Q[1] - P[1]) < 0.01, V = Math.abs(Q[0] - P[0]) < 0.01;
    if(i % 2 === 0 ? !H : !V) return null;
    if(i >= 1 && i <= n - 2) route.push(V ? P[0] : P[1]);
  }
  return route;
}
// Drag a handle: a vertical run slides left / right, a horizontal run up / down.
// The first / last run (pinned to a port) grows a short stub and a new bend.
function _wireStartSegHandleDrag(ev){
  ev.stopPropagation(); ev.preventDefault();
  const h = ev.currentTarget;
  const edgeKey = h.getAttribute('data-edge-key'); const seg = parseInt(h.getAttribute('data-seg'), 10) || 0; const orient = h.getAttribute('data-orient');
  const svgEl = h.ownerSVGElement; if(!svgEl) return;
  const pathEl = Array.prototype.find.call(svgEl.querySelectorAll('path.wire-adv-edge'), p => p.getAttribute('data-edge-key') === edgeKey); if(!pathEl) return;   /* 16lb-simple: by its key, an Advanced cable (adv:<id>) or a Simple one */
  const pts = _wireRoutePolyline(pathEl.getAttribute('data-hop-src') || pathEl.getAttribute('d')); if(!pts) return;
  const base = _wireRouteFromPoints(pts); if(!base) return;
  const x1 = pts[0][0], y1 = pts[0][1], x2 = pts[pts.length - 1][0], y2 = pts[pts.length - 1][1];
  const nSeg = pts.length - 1, STUB = 24;
  const rect = svgEl.getBoundingClientRect(); const vb = svgEl.viewBox.baseVal;
  const sX = vb.width / rect.width, sY = vb.height / rect.height;
  const startX = ev.clientX, startY = ev.clientY;
  function build(dx, dy){
    const r = base.slice();
    if(nSeg === 1) return [x1 + STUB, y1 + dy, x2 - STUB];
    if(orient === 'v'){ const ti = (seg - 1) / 2; r[2 * ti] = base[2 * ti] + dx; return r; }
    if(seg === 0) return [x1 + STUB, y1 + dy].concat(r);
    if(seg === nSeg - 1) return r.concat([y2 + dy, x2 - STUB]);
    const ri = seg / 2 - 1; r[2 * ri + 1] = base[2 * ri + 1] + dy; return r;
  }
  let moved = false;
  function mv(e2){
    const dx = (e2.clientX - startX) * sX, dy = (e2.clientY - startY) * sY;
    if(!moved){ if(Math.abs(dx) < 1 && Math.abs(dy) < 1) return; moved = true; if(typeof pushUndo === 'function') pushUndo(); }
    _wireSetEdgeRoute(edgeKey, build(dx, dy));
    _wireRender();
  }
  function up(){
    window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up);
    if(moved && typeof scheduleAutoSave === 'function') scheduleAutoSave();
  }
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
}
function _wireStartMidHandleDrag(ev){
  ev.stopPropagation();
  ev.preventDefault();
  const handle = ev.currentTarget;
  const edgeKey = handle.getAttribute('data-edge-key');
  const svgEl = handle.ownerSVGElement;
  if(!svgEl) return;
  const svgRect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  const scaleX = vb.width  / svgRect.width;
  const scaleY = vb.height / svgRect.height;
  const startX  = ev.clientX;
  const startY  = ev.clientY;
  const startXOffset = _wireGetEdgeOffset(edgeKey);
  const startYOffset = _wireGetEdgeYOffset(edgeKey);
  const _undo0 = (typeof _snapshot === 'function') ? _snapshot() : null;
  function mv(ev2){
    const dx = (ev2.clientX - startX) * scaleX;
    const dy = (ev2.clientY - startY) * scaleY;
    _wireSetEdgeOffset(edgeKey,  startXOffset + dx);
    _wireSetEdgeYOffset(edgeKey, startYOffset + dy);
    _wireRender();
  }
  function up(){
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
    if(_undo0 && typeof pushUndoFrom === 'function') pushUndoFrom(_undo0);
    if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  }
  window.addEventListener('mousemove', mv);
  window.addEventListener('mouseup', up);
}
// Connector-based edge style for a destination / AUX (mirror of _wireEdgeStyle).
function _wireDestEdgeStyle(kind, refId, fallbackColor){
  const list = (kind === 'dsm') ? ((typeof dsms !== 'undefined' && Array.isArray(dsms)) ? dsms : []) : ((typeof screens !== 'undefined' && Array.isArray(screens)) ? _bdNoBd(screens) : []);
  const obj = list.find(o => o && o.id === refId);
  const spec = obj ? _wireCableSpec(obj.connectorType) : null;
  if(spec) return { color: spec.color, dash: spec.dash, sw: spec.sw, markerEnd: spec.markerEnd, markerStart: spec.markerStart, typed: true, spec: spec };
  return { color: fallbackColor, dash: '', sw: 0, markerEnd: '', markerStart: '', typed: false, spec: null };
}
/* from: the point the cable comes from (a new cable's start, a moved end's other end); cur: the point the moved end is on now */
function _wcrSlbRefuse(from, hit, cur, ev){
  if(!hit || hit.hub || (hit.key === undefined && hit.side === undefined)) return false;   /* the router's body or nothing: as before */
  const t = hit.key ? { key: hit.key } : { side: hit.side, row: hit.row };
  if(_wcrSlbSame(t, from) || _wcrSlbSame(t, cur)) return false;   /* its own point / its own card: let go, as before */
  if(_wcrSlbKind(t) !== _wcrSlbKind(from)) return false;
  _wcrFlash(_wcrSlbLabel(from), _wcrSlbLabel(t), ev ? ev.clientX : NaN, ev ? ev.clientY : NaN);
  return true;
}
/* from: the point the cable comes from (a new cable's start, a moved end's other end); cur: the point the moved end is on now */
function _wcrAdvRefuse(from, el, cur, ev){
  const t = _wcrAdvPoint(el); if(!t || !from) return false;
  const own = function(a){ return !!a && (t.id === a || (t.body && typeof _wireAdvOwnerId === 'function' && _wireAdvOwnerId(a) === t.id)); };
  if(own(from) || own(cur)) return false;   /* its own point / its own card: let go, as before */
  if(t.kind !== _wcrAdvKind(from)) return false;
  _wcrFlash(_wcrAdvLabel(from), _wcrAdvLabel(t.id, t.body), ev ? ev.clientX : NaN, ev ? ev.clientY : NaN);
  return true;
}
function _cmMvEdgeStyle(id,fallback){   /* the cable from the switcher to a multiviewer: its own connector's colour and line, as a destination's */
  const m=_cmMvById(id), sp=(m&&typeof _wireCableSpec==='function')?_wireCableSpec(m.connectorType):null;
  if(sp) return { color:sp.color, dash:sp.dash, sw:sp.sw, markerEnd:sp.markerEnd, markerStart:sp.markerStart, typed:true, spec:sp };
  return { color:fallback, dash:'', sw:0, markerEnd:'', markerStart:'', typed:false, spec:null };
}
function _wireAdvStartEndDrag(ev, wireId, end){
  ev.preventDefault(); ev.stopPropagation();
  _wireAdvHelpers();
  const w = (wireAdvanced.wires || []).find(x => x.id === wireId); if(!w) return;
  const svg = document.querySelector('#wire-diagram svg'); if(!svg) return;
  const pathEl = svg.querySelector('path.wire-adv-edge[data-wire-id="' + String(wireId).replace(/"/g, '\\"') + '"]'); if(!pathEl) return;
  const segs = _wireParsePathSegs(pathEl.getAttribute('data-hop-src') || pathEl.getAttribute('d')); if(!segs || !segs.length) return;
  const last = segs[segs.length - 1];
  const fixX = (end === 'to') ? segs[0].x : last.x, fixY = (end === 'to') ? segs[0].y : last.y;
  const rect = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal;
  const scaleX = vb.width / rect.width, scaleY = vb.height / rect.height;
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  tmp.setAttribute('stroke', pathEl.getAttribute('stroke') || 'rgba(var(--n-cyan-rgb),0.9)'); tmp.setAttribute('stroke-width', '2.4');
  tmp.setAttribute('fill', 'none'); tmp.setAttribute('stroke-dasharray', '6 4'); tmp.setAttribute('pointer-events', 'none');
  svg.appendChild(tmp);
  pathEl.style.opacity = '0.22';
  const hit = svg.querySelector('path.wire-edge-hit[data-wire-id="' + String(wireId).replace(/"/g, '\\"') + '"]'); if(hit) hit.style.pointerEvents = 'none';
  let moved = false;
  function mv(e2){
    const mx = vb.x + (e2.clientX - rect.left) * scaleX, my = vb.y + (e2.clientY - rect.top) * scaleY;
    moved = true;
    // curved while it moves (Omar); it snaps back to orthogonal where it lands
    const ax = (end === 'to') ? fixX : mx, ay = (end === 'to') ? fixY : my, bx = (end === 'to') ? mx : fixX, by = (end === 'to') ? my : fixY;
    const midX = (ax + bx) / 2;
    tmp.setAttribute('d', 'M' + ax + ' ' + ay + ' C' + midX + ' ' + ay + ', ' + midX + ' ' + by + ', ' + bx + ' ' + by);
  }
  function up(e2){
    window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up);
    if(tmp.parentNode) tmp.parentNode.removeChild(tmp);
    pathEl.style.opacity = ''; if(hit) hit.style.pointerEvents = '';
    if(!moved){ _wireRender(); return; }
    if(_wcrAdvRefuse(end === 'to' ? w.fromId : w.toId, document.elementFromPoint(e2.clientX, e2.clientY), end === 'to' ? w.toId : w.fromId, e2)){ _wireRender(); return; }   /* 16lb-simple (9): the end let go on a point of its other end's kind: the cable stays, a warning */
    const target = _wireAdvResolveDrop(e2, end === 'to' ? 'in' : 'out', w);
    if(!target || target === (end === 'to' ? w.toId : w.fromId)){ _wireRender(); return; }   // open canvas or the same port: the cable stays
    const nf = (end === 'to') ? w.fromId : target, nt = (end === 'to') ? target : w.toId;
    if(_wireAdvOwnerId(nf) === _wireAdvOwnerId(nt) && nf.indexOf('rop:') !== 0){ _wireRender(); return; }   // a tile can't feed itself (router loops excepted)
    if((wireAdvanced.wires || []).some(x => x !== w && x.fromId === nf && x.toId === nt)){ _wireRender(); return; }
    if(typeof pushUndo === 'function') pushUndo();
    if(target.indexOf('adp:') === 0){ const o = _wireAdvInstOf(target); if(o && (parseInt(o.inst.inC, 10) || 1) < 2) o.inst.inC = 2; }
    w.fromId = nf; w.toId = nt;
    delete w.route; delete w.customMidOffset; delete w.customMidYOffset;   // a re-plugged cable takes a fresh path
    _wireAdvSyncRouterCells();
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
    _wireRender();
  }
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
}
function _wireAdvStartWireDraw(ev, sourceNodeId){
  ev.preventDefault();
  ev.stopPropagation();
  _wireAdvHelpers();
  const dotEl = ev.currentTarget;
  const svg = dotEl.ownerSVGElement;
  if(!svg) return;
  const startX = parseFloat(dotEl.getAttribute('cx'));
  const startY = parseFloat(dotEl.getAttribute('cy'));
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const scaleX = vb.width / rect.width;
  const scaleY = vb.height / rect.height;
  const wireStyle = (wireSettings && wireSettings.wireStyle) ? wireSettings.wireStyle : 'curved';
  // Insert a temporary preview path.
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  tmp.setAttribute('stroke', 'rgba(var(--n-cyan-rgb),0.9)');
  tmp.setAttribute('stroke-width', '2');
  tmp.setAttribute('fill', 'none');
  tmp.setAttribute('stroke-dasharray', '6 4');
  tmp.setAttribute('pointer-events', 'none');
  svg.appendChild(tmp);
  function mv(ev2){
    const mx = vb.x + (ev2.clientX - rect.left) * scaleX;
    const my = vb.y + (ev2.clientY - rect.top)  * scaleY;
    const midX = (startX + mx) / 2;
    const d = 'M' + startX + ' ' + startY + ' C' + midX + ' ' + startY + ', ' + midX + ' ' + my + ', ' + mx + ' ' + my;   // 16jg: curved while it moves, orthogonal once it lands
    tmp.setAttribute('d', d);
  }
  function up(ev2){
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
    if(tmp.parentNode) tmp.parentNode.removeChild(tmp);
    const el = document.elementFromPoint(ev2.clientX, ev2.clientY);
    if(!el) return;
    if(_wcrAdvRefuse(sourceNodeId, el, null, ev2)) return;   /* 16lb-simple (9): output onto output / input onto input: no cable, a warning by the pointer */
    let tid = null;
    let type = null; // 'destination' | 'dsm' | 'router' | 'rport-in'
    let _autoBackup = null;   // 16ez: tile whose second input pops up for this run
    // PRIORITY 0 (16ez): the backup input dot on a destination / AUX tile.
    const inpEl = el.closest('.wire-adv-inport');
    // PRIORITY 1: router input port (per-row), Phase 2 wiring path.
    const ripEl = el.closest('.wire-adv-rport-in');
    if(inpEl){
      tid  = inpEl.getAttribute('data-inport-id');          // 'adp:<instId>:1'
      type = inpEl.getAttribute('data-inport-type') || 'destination';
    } else if(ripEl){
      tid  = ripEl.getAttribute('data-rport-id'); // 'rip:routerId:idx'
      type = 'rport-in';
    } else {
      // Fall back to whole-node drop (destination / dsm / router as a whole).
      const g = el.closest('.wire-adv-node');
      if(!g) return;
      tid  = g.getAttribute('data-node-id');
      type = g.getAttribute('data-node-type');
      if(type === 'source' && /^(adst|adsm):/.test(sourceNodeId)){ const _t = sourceNodeId; sourceNodeId = tid; tid = _t; type = (_t.indexOf('adsm:') === 0) ? 'dsm' : 'destination'; }   /* pulled from the input dot back to a source */
      if(type !== 'destination' && type !== 'dsm' && type !== 'router' && type !== 'device') return;   // 16jd: devices too
      // 16ez (Omar): the primary input is already fed by ANOTHER source, so this
      // run is the BACKUP — the second point pops up and takes the new line.
      if((type === 'destination' || type === 'dsm') && (wireAdvanced.wires || []).some(w => w.toId === tid && w.fromId !== sourceNodeId)){
        const _bk = 'adp:' + tid.slice(5) + ':1';
        if((wireAdvanced.wires || []).some(w => w.toId === _bk)){
          if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Both inputs in use', message: 'This tile already has a primary and a backup feed. Delete one of them first.' });
          return;
        }
        _autoBackup = _wireAdvInstOf(tid); tid = _bk;
      }
      // If the drop landed on a router's body (not on a specific input
      // port dot), infer which input row the cursor was over and treat
      // it as a row-level drop. Without this, the source name never
      // autofills because the autofill only fires on rport-in targets.
      if(type === 'router' && tid.indexOf('router:') === 0){
        const routerId = tid.slice(7);
        const router = wireAdvanced.routers.find(rr => rr.id === routerId);
        const svgEl2 = document.querySelector('#wire-diagram svg');
        if(router && svgEl2){
          const svgRect2 = svgEl2.getBoundingClientRect();
          const vb2 = svgEl2.viewBox.baseVal;
          const scaleY2 = vb2.height / svgRect2.height;
          const localY = vb2.y + (ev2.clientY - svgRect2.top) * scaleY2;
          /* R_TOP_OFFSET = _WTL_RT_TOP (16ld-tools: 110 + 44 + 44, was 144); R_ROW_H = 44 (2x scaled). */
          const rowY = localY - (router.y + _WTL_RT_TOP);
          const rowIdx = Math.floor(rowY / 44);
          if(rowIdx >= 0 && rowIdx < (router.inC || router.size)){
            tid  = 'rip:' + router.id + ':' + rowIdx;
            type = 'rport-in';
          }
        }
      }
      // 16jd: a drop on a converter / switch body lands on the port row under the cursor.
      if(type === 'device' && tid.indexOf('device:') === 0){
        const dev = _wireAdvDeviceById(tid.slice(7));
        const svgEl3 = document.querySelector('#wire-diagram svg');
        if(!dev || !svgEl3 || !(dev.ins || []).length) return;
        const sr3 = svgEl3.getBoundingClientRect(); const vb3 = svgEl3.viewBox.baseVal;
        const localY3 = vb3.y + (ev2.clientY - sr3.top) * (vb3.height / sr3.height);
        const rowIdx3 = Math.floor((localY3 - (dev.y + _wtlDvTop(dev))) / 36);   /* _wireAdvDevGeom: title (16ld-tools: 110) + header 36, rows 36 */
        if(rowIdx3 < 0 || rowIdx3 >= _wireAdvDevRows(dev)) return;
        tid = 'dvi:' + dev.id + ':' + Math.min(rowIdx3, dev.ins.length - 1); type = 'rport-in';
      }
    }
    // Type-aware: a destination/AUX dropped on a router INPUT goes to the
    // OUTPUT (Destination) side instead of the Source side.
    const _norm = _wireAdvNormalizeRouterEndpoints(sourceNodeId, tid, type);
    sourceNodeId = _norm.fromId; tid = _norm.toId; type = _norm.type;
    // Self-loop wires (an output feeding an input of the SAME router/switcher)
    // are ALLOWED — real system diagrams do this (e.g. ATEM outputs looping
    // back through converters into its own inputs). Only exact duplicates are
    // blocked below.
    // 16ez: a backup input takes exactly one cable.
    if(tid && tid.indexOf('adp:') === 0 && (wireAdvanced.wires || []).some(w => w.toId === tid && w.fromId !== sourceNodeId)){
      if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Backup input in use', message: 'That backup input already has a cable. Delete it first.' });
      return;
    }
    // Prevent duplicate wires.
    const dup = (wireAdvanced.wires || []).some(w => w.fromId === sourceNodeId && w.toId === tid);
    if(dup) return;
    if(typeof pushUndo === 'function') pushUndo();
    if(_autoBackup) _autoBackup.inst.inC = 2;
    wireAdvanced.wires.push({ id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2,5), fromId: sourceNodeId, toId: tid,
      // Return tool: tag the wire as a RETURN feed (renders dashed amber).
      kind: (wireSettings && wireSettings.tool === 'return') ? 'return' : undefined });
    // Auto-fill the router's Source / Destination cell from the wired endpoint.
    _wireAdvAutofillRouterCells(sourceNodeId, tid, type);
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
    _wireRender();
  }
  window.addEventListener('mousemove', mv);
  window.addEventListener('mouseup', up);
}
function _wireSrcPortEdgeStyle(inst, k){
  const c = (inst && inst.portConns && inst.portConns[k]) || '';
  if(c){ const sp = _wireCableSpec(c); if(sp) return { color: sp.color, dash: sp.dash, sw: sp.sw, markerEnd: sp.markerEnd, markerStart: sp.markerStart, typed: true, spec: sp }; }
  return _wireEdgeStyle(inst.name);
}
/* 28b: the cable type of a CUSTOM destination / AUX, read from the tile a cable ends on. Mirrors _wireDestEdgeStyle
   (Simple already draws a destination's connector). System screens / AUX keep the colour they have today. */
function _wireAdvCustomDestEdgeStyle(toId){
  if(typeof _wireAdvInstOf !== 'function') return null;
  const hit = _wireAdvInstOf(toId);
  if(!hit || !hit.inst) return null;
  const refId = hit.inst.refId;
  const tpl = (hit.kind === 'dsm')
    ? ((wireAdvanced && wireAdvanced.customDsms) || []).find(function(x){ return x && x.id === refId; })
    : ((wireAdvanced && wireAdvanced.customDests) || []).find(function(x){ return x && x.id === refId; });
  if(!tpl || !tpl.connectorType) return null;
  const sp = _wireCableSpec(tpl.connectorType);
  if(!sp) return null;
  return { color: sp.color, dash: sp.dash, sw: sp.sw, markerEnd: sp.markerEnd, markerStart: sp.markerStart, typed: true, spec: sp };
}
// Edge style for a wire leaving source `name` (see colour rule above).
function _wireEdgeStyle(name){
  const meta = _wireGetSourceMeta(name);
  const spec = _wireCableSpec(meta.connectorType);
  if(spec) return { color: spec.color, dash: spec.dash, sw: spec.sw, markerEnd: spec.markerEnd, markerStart: spec.markerStart, typed: true, spec: spec };
  return { color: _wireGetSourceColor(name), dash: '', sw: 0, markerEnd: '', markerStart: '', typed: false, spec: null };
}
// Extra <path> attributes for a TYPED edge (dash + arrowhead + round terminal).
function _wireEdgeExtraAttrs(es){
  if(!es || !es.typed) return '';
  let a = '';
  if(es.dash) a += ' stroke-dasharray="' + es.dash + '"';
  if(es.markerEnd) a += ' marker-end="' + es.markerEnd + '"';
  if(es.markerStart) a += ' marker-start="' + es.markerStart + '"';
  return a;
}
/* ── 16lu-cablekey (Omar 2026-10-30, the Wire export's CABLE COLOUR CODE "where empty on every page. that is wrong"; his answer:
   "Every cable on the page"): the PRINTED key (the sheet's box, the key under an SVG / PNG, the Look Book's Wire pages) lists the
   cable types in use as before, then one row per source whose cables on the page have no Cable Type, in its own colour with its
   name, counted in cables, so the key is never empty while cables are drawn. The Details panel's key on screen is unchanged (it
   still teaches the Cable Type pick). Desktop only (_lbcOn). ── */
function _lbuKeyRows(){
  const rows = _wireCableTypesInUse();
  const grp = new Map();   /* one row per name and colour, counted in cables */
  const add = function(nm, col){ nm = String(nm == null ? '' : nm).trim(); col = String(col || '').trim(); if(!nm || !col) return; const k = nm + '\u0001' + col; const g = grp.get(k); if(g) g.n++; else grp.set(k, { name: nm, color: col, n: 1 }); };
  try{
    if(wireSettings && wireSettings.wireView === 'advanced'){   /* the colours _wireRenderAdvancedDiagram gives a cable that has no type */
      const wa = wireAdvanced || {};
      (wa.wires || []).forEach(function(w){
        if(!w || w.kind === 'return') return;   /* a return feed keeps its own amber dash */
        if(_wireAdvCustomDestEdgeStyle(w.toId)) return;   /* coloured by a typed hand-made destination: a typed row */
        const f = String(w.fromId || '');
        if(f.indexOf('asrc:') === 0 || f.indexOf('asp:') === 0){
          const sp = f.indexOf('asp:') === 0, id = sp ? f.split(':')[1] : f.slice(5), k = sp ? (parseInt(f.split(':')[2], 10) || 0) : 0;
          const inst = (wa.sources || []).find(function(x){ return x && x.id === id; }); if(!inst) return;
          const es = _wireSrcPortEdgeStyle(inst, k); if(es && !es.typed) add(inst.name, es.color);
        } else if(f.indexOf('dvo:') === 0){
          const dp = f.split(':'), d = (wa.devices || []).find(function(x){ return x && x.id === dp[1]; }); if(!d) return;
          const pt = _wireAdvDevPort(d, 'out', parseInt(dp[2], 10) || 0); if(pt && _wireCableSpec(pt.conn)) return;
          add(_wireAdvDevLabel(d), '#5aa9ff');
        } else if(f.indexOf('rop:') === 0){
          const r = (wa.routers || []).find(function(x){ return x && x.id === f.split(':')[1]; });
          add(r ? _wtlName('router', r) : 'ROUTER I/O', _wireCssVar('--n-cyan', '#00e5ff'));   /* the name on its title bar */
        }
      });
    } else {   /* Simple: as _slbCables draws them */
      const st = _slbState();
      st.ins.forEach(function(k){ if(!k) return; const n = k.slice(4), es = _wireEdgeStyle(n); if(es && !es.typed) add(n, es.color); });
      st.outs.forEach(function(k){ const o = k ? st.all[k] : null; if(!o) return; const kd = _slbKind(k);
        const es = (kd === 'mv') ? _cmMvEdgeStyle(o.id, _cmMvC()) : _wireDestEdgeStyle(kd, o.id, _wireNodeColor(kd === 'dst' ? 'dest' : 'dsm', o.id));
        if(!es || es.typed) return;
        const it = (kd === 'dst') ? (screens || []).find(function(x){ return x && x.id === o.id; }) : (kd === 'dsm' ? (dsms || []).find(function(x){ return x && x.id === o.id; }) : _cmMvById(o.id));
        add((it && it.name) || o.name || o.id, es.color); });
    }
  }catch(e){}
  grp.forEach(function(g){
    rows.push({ spec: { fam: 'none', untyped: true, type: g.name, label: 'No cable type', color: g.color, dash: '', sw: 2.5, roundStart: false, markerEnd: '', markerStart: '' }, sources: new Array(g.n).fill(g.name) });
  });
  return rows;
}
function _wireRectsFromPositions(positions, skipIds){
  const out = [];
  Object.keys(positions).forEach(id => {
    const p = positions[id];
    if(!p || !(p.w > 0) || !(p.h > 0)) return;
    if(skipIds && skipIds.indexOf(id) >= 0) return;
    out.push({ id: id, x: p.x, y: p.y, w: p.w, h: p.h });
  });
  return out;
}
function _wireSegHitsRect(ax, ay, bx, by, r, m){
  const L = r.x - m, T = r.y - m, R = r.x + r.w + m, B = r.y + r.h + m;
  const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), y0 = Math.min(ay, by), y1 = Math.max(ay, by);
  return !(x1 < L || x0 > R || y1 < T || y0 > B);
}
function _wirePolyHitsAny(pts, rects, m){
  for(let i = 1; i < pts.length; i++){
    for(let j = 0; j < rects.length; j++){
      if(_wireSegHitsRect(pts[i-1][0], pts[i-1][1], pts[i][0], pts[i][1], rects[j], m)) return true;
    }
  }
  return false;
}
function _wireBezierPts(x1, y1, cx1, cy1, cx2, cy2, x2, y2, n){
  const pts = [];
  for(let i = 0; i <= n; i++){
    const t = i / n, mt = 1 - t;
    pts.push([mt*mt*mt*x1 + 3*mt*mt*t*cx1 + 3*mt*t*t*cx2 + t*t*t*x2, mt*mt*mt*y1 + 3*mt*mt*t*cy1 + 3*mt*t*t*cy2 + t*t*t*y2]);
  }
  return pts;
}
// Manhattan A* from (x1,y1) heading right to (x2,y2) arriving from the left.
// Returns the turn vertices (excluding endpoints) or null when no route fits.
function _wireRouteGrid(x1, y1, x2, y2, rects){
  const C = _WR_CELL, M = _WR_MARGIN, PADG = 160;
  let gx0 = Math.min(x1, x2) - PADG, gy0 = Math.min(y1, y2) - PADG, gx1 = Math.max(x1, x2) + PADG, gy1 = Math.max(y1, y2) + PADG;
  // Pull in every tile near the corridor so a detour has room to go AROUND it.
  rects.forEach(r => {
    if(r.x + r.w + M < gx0 - PADG || r.x - M > gx1 + PADG || r.y + r.h + M < gy0 - PADG || r.y - M > gy1 + PADG) return;
    gx0 = Math.min(gx0, r.x - M - 40); gy0 = Math.min(gy0, r.y - M - 40);
    gx1 = Math.max(gx1, r.x + r.w + M + 40); gy1 = Math.max(gy1, r.y + r.h + M + 40);
  });
  const W = Math.ceil((gx1 - gx0) / C) + 1, H = Math.ceil((gy1 - gy0) / C) + 1;
  if(W * H > 300000) return null;
  const blocked = new Uint8Array(W * H);
  rects.forEach(r => {
    const cx0 = Math.max(0, Math.floor((r.x - M - gx0) / C)), cx1 = Math.min(W - 1, Math.ceil((r.x + r.w + M - gx0) / C));
    const cy0 = Math.max(0, Math.floor((r.y - M - gy0) / C)), cy1 = Math.min(H - 1, Math.ceil((r.y + r.h + M - gy0) / C));
    for(let y = cy0; y <= cy1; y++) for(let x = cx0; x <= cx1; x++) blocked[y * W + x] = 1;
  });
  const sx = Math.round((x1 - gx0) / C), sy = Math.round((y1 - gy0) / C);
  const tx = Math.round((x2 - gx0) / C), ty = Math.round((y2 - gy0) / C);
  if(sx < 0 || sy < 0 || tx < 0 || ty < 0 || sx >= W || sy >= H || tx >= W || ty >= H) return null;
  blocked[sy * W + sx] = 0; blocked[ty * W + tx] = 0;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  const N4 = W * H * 4;
  const g = new Float32Array(N4); g.fill(Infinity);
  const par = new Int32Array(N4); par.fill(-1);
  const heap = [];
  function hpush(f, st){ heap.push([f, st]); let i = heap.length - 1; while(i > 0){ const q = (i - 1) >> 1; if(heap[q][0] <= heap[i][0]) break; const t = heap[q]; heap[q] = heap[i]; heap[i] = t; i = q; } }
  function hpop(){ const top = heap[0]; const last = heap.pop(); if(heap.length){ heap[0] = last; let i = 0; for(;;){ const l = 2*i+1, r = l+1; let m = i; if(l < heap.length && heap[l][0] < heap[m][0]) m = l; if(r < heap.length && heap[r][0] < heap[m][0]) m = r; if(m === i) break; const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return top; }
  const hfn = (x, y) => Math.abs(x - tx) + Math.abs(y - ty);
  const s0 = (sy * W + sx) * 4 + 0;              // leave the tile heading RIGHT
  g[s0] = 0; hpush(hfn(sx, sy), s0);
  let found = -1, iter = 0;
  while(heap.length){
    const cur = hpop(); const st = cur[1];
    const cell = st >> 2, d = st & 3; const cx = cell % W, cy = (cell - cx) / W;
    if(cx === tx && cy === ty && d === 0){ found = st; break; }   // arrive moving RIGHT (into the left edge)
    if(++iter > 250000) break;
    const gc = g[st];
    if(cur[0] > gc + hfn(cx, cy) + 0.001) continue;                  // stale heap entry
    for(let nd = 0; nd < 4; nd++){
      if(nd === ((d + 2) & 3)) continue;                             // no U-turns
      const nx = cx + DX[nd], ny = cy + DY[nd];
      if(nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const nc = ny * W + nx;
      if(blocked[nc] && !(nx === tx && ny === ty)) continue;
      const ng = gc + 1 + (nd === d ? 0 : _WR_TURN);
      const ns = nc * 4 + nd;
      if(ng < g[ns]){ g[ns] = ng; par[ns] = st; hpush(ng + hfn(nx, ny), ns); }
    }
  }
  if(found < 0) return null;
  const chain = []; for(let st = found; st >= 0; st = par[st]) chain.push(st);
  chain.reverse();
  const verts = [];
  // 16en: scan from the START cell too — a route that turns immediately
  // (right → up) otherwise lost that vertex and the "pin first vertex to y1"
  // step then bent the NEXT vertex into a diagonal.
  for(let i = 0; i < chain.length - 1; i++){
    const d0 = chain[i] & 3, d1 = chain[i + 1] & 3;
    if(d0 !== d1){ const c = chain[i] >> 2; const cx = c % W, cy = (c - cx) / W; verts.push([gx0 + cx * C, gy0 + cy * C]); }
  }
  // The stubs leave/enter horizontally: pin the first/last turn to the true
  // endpoint y so the route is exactly axis-aligned.
  if(verts.length){ verts[0][1] = y1; verts[verts.length - 1][1] = y2; }
  return verts;
}
// Path string for endpoints + turn vertices. Orthogonal = crisp corners,
// curved = the same route with rounded corners.
function _wireRoutedPathString(x1, y1, verts, x2, y2, style){
  const pts = [[x1, y1]].concat(verts, [[x2, y2]]);
  if(style !== 'orthogonal'){
    const R = 12; let d = 'M' + x1 + ' ' + y1;
    for(let i = 1; i < pts.length - 1; i++){
      const P = pts[i - 1], V = pts[i], N = pts[i + 1];
      const l1 = Math.hypot(V[0] - P[0], V[1] - P[1]), l2 = Math.hypot(N[0] - V[0], N[1] - V[1]);
      const r = Math.min(R, l1 / 2, l2 / 2);
      if(!(r > 0.5)){ d += ' L' + V[0] + ' ' + V[1]; continue; }
      const A = [V[0] + (P[0] - V[0]) * r / l1, V[1] + (P[1] - V[1]) * r / l1];
      const B = [V[0] + (N[0] - V[0]) * r / l2, V[1] + (N[1] - V[1]) * r / l2];
      d += ' L' + A[0] + ' ' + A[1] + ' Q' + V[0] + ' ' + V[1] + ' ' + B[0] + ' ' + B[1];
    }
    return d + ' L' + x2 + ' ' + y2;
  }
  let d = 'M' + x1 + ' ' + y1;
  for(let i = 1; i < pts.length; i++) d += ' L' + pts[i][0] + ' ' + pts[i][1];
  return d;
}
// Entry point: returns a routed path string when the DEFAULT path would cut
// through a tile, otherwise null (keep the default — nothing changes).
// 16jf (Omar): auto line hops. Where an orthogonal wire crosses another, its
// HORIZONTAL run jumps over the other wire's vertical run with a small arc —
// drawing-office convention, so crossings never read as junctions. Runs as a
// post-pass on the rendered SVG (Simple + Advanced; the export clones it).
function _wireParsePathSegs(d){
  const toks = String(d || '').match(/[MLHVQCA][^MLHVQCAZz]*/g); if(!toks) return null;
  const segs = []; let cx = 0, cy = 0;
  for(let i = 0; i < toks.length; i++){
    const t = toks[i]; const c = t[0]; const n = t.slice(1).trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if(n.some(v => !isFinite(v))) return null;
    if(c === 'M'){ cx = n[0]; cy = n[1]; segs.push({ c: 'M', x: cx, y: cy }); }
    else if(c === 'L'){ segs.push({ c: 'L', x0: cx, y0: cy, x: n[0], y: n[1] }); cx = n[0]; cy = n[1]; }
    else if(c === 'H'){ segs.push({ c: 'L', x0: cx, y0: cy, x: n[0], y: cy }); cx = n[0]; }
    else if(c === 'V'){ segs.push({ c: 'L', x0: cx, y0: cy, x: cx, y: n[0] }); cy = n[0]; }
    else if(c === 'Q'){ segs.push({ c: 'Q', raw: t.trim(), x0: cx, y0: cy, x: n[2], y: n[3] }); cx = n[2]; cy = n[3]; }
    else if(c === 'C'){ segs.push({ c: 'C', raw: t.trim(), x0: cx, y0: cy, x: n[4], y: n[5] }); cx = n[4]; cy = n[5]; }
    else if(c === 'A'){ segs.push({ c: 'A', raw: t.trim(), x0: cx, y0: cy, x: n[5], y: n[6] }); cx = n[5]; cy = n[6]; }
    else return null;
  }
  return segs;
}
function _wireAutoRoute(x1, y1, x2, y2, style, rects, midX, midY){
  if(!rects || !rects.length) return null;
  // 16en: the wire's OWN tiles are obstacles too. It leaves / enters through a
  // short horizontal stub (S px) that may sit inside their margin; everything
  // between the stubs must clear EVERY tile — so a wire whose destination sits
  // to the LEFT of its source (rack output → switcher input) now goes around
  // both tiles instead of cutting straight through them (the 16ej gap).
  const S = _WR_MARGIN + _WR_CELL + 2;
  const sx = x1 + S, ex = x2 - S;
  let pts;
  if(style === 'orthogonal') pts = [[sx, y1], [midX, y1], [midX, y2], [ex, y2]];
  else pts = _wireBezierPts(sx, y1, midX, y1, midX, y2, ex, y2, 24);
  if(!_wirePolyHitsAny(pts, rects, 4)) return null;
  const verts = _wireRouteGrid(sx, y1, ex, y2, rects);
  if(!verts) return null;
  return _wireRoutedPathString(x1, y1, [[sx, y1]].concat(verts, [[ex, y2]]), x2, y2, style);
}
