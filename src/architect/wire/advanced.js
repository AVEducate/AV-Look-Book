/* ═══ architect/wire/advanced.js ═══ Wire, what happens: the Advanced drawing: drawing the page, its tiles, picking, dragging, aligning ═══ */
var _wireEdgeLastClick = null;   // 16et: manual double-click detection on wires
// 16ep: the panel can be dragged by its header (it got in the way); the spot
// is remembered in wireSettings.alignPanelPos; ⟲ docks it back beside the tools.
var _wapDrag = null;
function _wireSelectNode(nodeId, additive){
  // additive (shift/cmd/ctrl click): toggle this node in/out of the selection.
  // non-additive (plain click): if this node is the only one selected, deselect
  // it; otherwise replace the selection with just this node.
  const sel = _wireState.selectedNodes;
  if(additive){
    if(sel.has(nodeId)) sel.delete(nodeId);
    else sel.add(nodeId);
  } else if(sel.size === 1 && sel.has(nodeId)){
    sel.clear();
  } else {
    sel.clear();
    sel.add(nodeId);
  }
  _wireState.selectedEdgeKey = null;
  _wireRender();
}

// Marquee / rubber-band selection — PowerPoint-style click-empty-and-drag
// to draw a selection box, anything intersecting it (nodes only, not
// wires) gets added to the selection. Shift / Cmd / Ctrl extends the
// existing selection; plain drag replaces it.
function _wireStartMarquee(ev, container){
  const svgEl = container.querySelector('svg');
  if(!svgEl) return;
  if(ev.target !== svgEl) return; // only when clicking the SVG background
  ev.preventDefault();
  ev.stopPropagation();
  const svgRect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  if(svgRect.width <= 0 || svgRect.height <= 0) return;
  const scaleX = vb.width  / svgRect.width;
  const scaleY = vb.height / svgRect.height;
  const sx = vb.x + (ev.clientX - svgRect.left) * scaleX;
  const sy = vb.y + (ev.clientY - svgRect.top)  * scaleY;
  const additive = !!(ev.shiftKey || ev.metaKey || ev.ctrlKey);
  // Snapshot the existing selection so additive drags can union with it.
  const baseSel = new Set(_wireState.selectedNodes);
  if(!additive){
    _wireState.selectedNodes.clear();
    _wireState.selectedEdgeKey = null;
  }
  // Temporary rubber-band rect.
  const rb = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rb.setAttribute('x', sx); rb.setAttribute('y', sy);
  rb.setAttribute('width', 0); rb.setAttribute('height', 0);
  rb.setAttribute('fill', 'rgba(var(--n-cyan-rgb),0.08)');
  rb.setAttribute('stroke', 'rgba(var(--n-cyan-rgb),0.85)');
  rb.setAttribute('stroke-width', '1');
  rb.setAttribute('stroke-dasharray', '4 3');
  rb.setAttribute('pointer-events', 'none');
  svgEl.appendChild(rb);
  let cur = { x: sx, y: sy };
  function mv(ev2){
    const x = vb.x + (ev2.clientX - svgRect.left) * scaleX;
    const y = vb.y + (ev2.clientY - svgRect.top)  * scaleY;
    cur = { x: x, y: y };
    const minX = Math.min(sx, x), maxX = Math.max(sx, x);
    const minY = Math.min(sy, y), maxY = Math.max(sy, y);
    rb.setAttribute('x', minX); rb.setAttribute('y', minY);
    rb.setAttribute('width',  maxX - minX);
    rb.setAttribute('height', maxY - minY);
  }
  function up(){
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
    if(rb.parentNode) rb.parentNode.removeChild(rb);
    const minX = Math.min(sx, cur.x), maxX = Math.max(sx, cur.x);
    const minY = Math.min(sy, cur.y), maxY = Math.max(sy, cur.y);
    // Tiny rectangle counts as a plain background click — clear selection
    // (or leave it as snapshotted for additive case).
    if((maxX - minX) < 3 && (maxY - minY) < 3){
      _wireState.selectedNodes = baseSel;
      if(!additive) _wireState.selectedNodes.clear();
      _wireRender();
      return;
    }
    // Hit-test every node's rect against the box. Restore baseSel then
    // add anything inside the marquee.
    _wireState.selectedNodes = new Set(baseSel);
    container.querySelectorAll('.wire-node').forEach(g => {
      const r = g.querySelector('rect');
      if(!r) return;
      const nx = parseFloat(r.getAttribute('x'));
      const ny = parseFloat(r.getAttribute('y'));
      const nw = parseFloat(r.getAttribute('width'));
      const nh = parseFloat(r.getAttribute('height'));
      // AABB intersection
      if(nx < maxX && nx + nw > minX && ny < maxY && ny + nh > minY){
        _wireState.selectedNodes.add(g.getAttribute('data-node-id'));
      }
    });
    _wireRender();
  }
  window.addEventListener('mousemove', mv);
  window.addEventListener('mouseup', up);
}
function _wireCommitRenameSource(inp){
  const old = inp._old || ''; const nn = String(inp.value || '').trim().slice(0, 40);
  if(inp._cancel || !nn || nn === old){ _wireRender(); return; }
  const names = (typeof _wireBuildAllSourceNames === 'function' ? _wireBuildAllSourceNames() : [])
    .concat((typeof sources !== 'undefined' && Array.isArray(sources)) ? sources.map(x => x && x.name) : [])
    .concat((typeof customLibrary !== 'undefined' && Array.isArray(customLibrary)) ? customLibrary.map(c => c && c.l) : [])
    .concat((typeof wireAdvanced === 'object' && wireAdvanced && Array.isArray(wireAdvanced.customSources)) ? wireAdvanced.customSources.map(c => c && c.name) : []);
  if(names.some(x => x === nn)){ if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Name in use', message: '\u201C' + nn + '\u201D is already a source in this show. Pick another name, or rename that one first.' }); _wireRender(); return; }
  if(_lbsSrcNameRefused(nn, old)){ _wireRender(); return; }   /* 16ls-onename */
  if(typeof pushUndo === 'function') pushUndo();
  _sysApplyGlobalRename(old, nn);
  _wireRender();
}
function _cmMvAdvPos(positions,d,W,H){   /* a destination tile of the page (its input dot, its backup input, cabling, drag, Delete: all a destination's) */
  const m=_cmMvById(String(d.refId).slice(3));
  positions['adst:'+d.id]={ x:d.x, y:d.y, w:W, h:H, type:'destination', name:m?(m.name||'MV'):'[deleted multiviewer]', color:_cmMvC(), refId:d.refId, inC:d.inC, mvRef:true };
  if((parseInt(d.inC,10)||1)>=2) positions['adp:'+d.id+':1']={ x:d.x, y:d.y+H/2+18, w:0, h:0, type:'dstport', name:'' };
}
function _wireRenderAdvancedDiagram(container){
  _wireAdvHelpers();
  _lbNotAChange(function(){   /* unsaved-16kr2: follow-ups of the draw, not edits (a destination renamed and saved lit Save on the next look at Wire) */
  _wireAdvSyncRouterCells();   /* 16et: cells follow the wiring */
  _wireAdvSyncPatchTitles();   /* 16ja: patch tiles follow their page's name */
  _wtlSettle();   /* 16ld-fix (B1): a tool from before the tall header makes room for it, once */
  // One-time migration of legacy 'dst:'/'dsm:' wire endpoints into
  // Advanced instance form. No-op once everything's already migrated.
  _wireAdvMigrateLegacyWires();
  if(typeof _wireAdvDropDeadWires === 'function') _wireAdvDropDeadWires();
  }, function(){ return wireAdvanced; }, function(v){ wireAdvanced = v; });
  const selSet = _wireState.selectedNodes;
  // Free-form Advanced: nothing is pre-placed. Destinations and AUX/DSM
  // are dragged onto the canvas as instances (wireAdvanced.dests[] /
  // wireAdvanced.dsms[]); each can be instantiated multiple times.
  const screenById = {};
  (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).forEach(s => { if(s) screenById[s.id] = s; });
  const dsmById = {};
  (typeof dsms !== 'undefined' ? dsms : []).forEach(d => { if(d) dsmById[d.id] = d; });

  const COL_W = 220, NODE_H = 36;
  const TILE_W = 260, TILE_H = 110; // canvas source tile (panel-style card)
  const PAD_TOP = 20, PAD_BOT = 30, PAD_LR = 30;

  if(typeof wireLayout === 'undefined' || wireLayout === null) wireLayout = {};

  const positions = {};
  const COL_SRC = '#5aa9ff', COL_DST = '#ff8a3d', COL_DSM = '#f0c060';   // 16gg: Sources blue · Destinations orange · AUX/DSM amber (status-bar colour rule)
  // Source INSTANCES — each at its own x,y with the rich-tile dimensions.
  wireAdvanced.sources.forEach(s => {
    const _oc = Math.min(6, Math.max(1, parseInt(s.outC, 10) || 1));
    // Tile grows with the out count so every dot stays ON the edge:
    // OUT 1 is pinned to mid-edge by the wire-engine h/2 math, extras hang
    // 18px apart below it, 9px bottom margin -> h = max(110, 36*oc-18).
    const _sh = _wireAdvSrcTileH(s);
    positions['asrc:' + s.id] = { x: s.x, y: s.y, w: TILE_W, h: _sh, type: 'source', name: s.name, color: COL_SRC, outC: _oc, portLabels: !!s.portLabels, portNames: s.portNames || [], portConns: Array.isArray(s.portConns) ? s.portConns : [], inst: s };   // 16je
    // Extra OUT points (multi-output sources, e.g. a Mac with 2 feeds) —
    // zero-size entries like router ports, so the wire endpoint math
    // (a.x + a.w / a.y + a.h/2) lands exactly on each dot. OUT 1 stays the
    // classic 'asrc:' endpoint at mid-edge (existing wires untouched).
    // NO `name` here — these fall through to the legacy-pill fallback in
    // the node loop, whose zero-size ghost rect is LOAD-BEARING for drag
    // endpoint resolution but must render no text (matches router ports).
    for(let k = 1; k < _oc; k++){
      positions['asp:' + s.id + ':' + k] = { x: s.x + TILE_W, y: s.y + _sh / 2 + k * 18, w: 0, h: 0, type: 'srcport', srcId: s.id, portIdx: k };
    }
  });
  // Destination INSTANCES — rich tile, name resolved from screens[].
  wireAdvanced.dests.forEach(d => {
    if(_cmIsMvRef(d.refId)){ _cmMvAdvPos(positions, d, TILE_W, TILE_H); return; }   /* 16la-colour-mv (R): a multiviewer tile */
    if(_bdIsId(d.refId)) return;   /* 16kx-backdrop: its tile and cables wait until it is a screen again */
    const tpl = screenById[d.refId] || _wireAdvGetDestTemplate(d.refId);
    const name = tpl ? (tpl.name || tpl.id) : '[deleted destination]';
    positions['adst:' + d.id] = { x: d.x, y: d.y, w: TILE_W, h: TILE_H, type: 'destination', name: name, color: _cmTileColor('dest', d.refId), refId: d.refId, inC: d.inC };   /* 16la-colour-mv (Q): the card's colour (a hand-made card's own) */
    if((parseInt(d.inC, 10) || 1) >= 2) positions['adp:' + d.id + ':1'] = { x: d.x, y: d.y + TILE_H / 2 + 18, w: 0, h: 0, type: 'dstport', name: '' };   // 16ez backup input
  });
  // AUX/DSM INSTANCES — rich tile, name resolved from dsms[].
  wireAdvanced.dsms.forEach(d => {
    const tpl = dsmById[d.refId] || _wireAdvGetDsmTemplate(d.refId);
    const name = tpl ? (tpl.name || tpl.id) : '[deleted AUX/DSM]';
    positions['adsm:' + d.id] = { x: d.x, y: d.y, w: TILE_W, h: TILE_H, type: 'dsm', name: name, color: _cmTileColor('dsm', d.refId), refId: d.refId, inC: d.inC };   /* 16la-colour-mv (Q) */
    if((parseInt(d.inC, 10) || 1) >= 2) positions['adp:' + d.id + ':1'] = { x: d.x, y: d.y + TILE_H / 2 + 18, w: 0, h: 0, type: 'dstport', name: '' };   // 16ez backup input
  });
  // Router instances — width scales with chosen size so the matrix fits.
  // 10×10 fits at 460, taller routers cap height and let the grid scroll.
  // 2x sized — large enough to be an easy drop target and visually
  // distinct from source/destination tiles (which are 260x110), but not
  // so big that a 40x40 matrix dwarfs the canvas. JS constants and the
  // .wire-router-* CSS row/column locks must stay in sync.
  const ROUTER_W = 820;   // 16el: 6-col tile (Slot columns) for routers too
  const R_TITLE_H = _WTL_HDR, R_SUBTITLE_H = 44, R_HEADER_H = 44, R_ROW_H = 44;   /* 16ld-tools: the title was 56 */
  const R_TOP_OFFSET = R_TITLE_H + R_SUBTITLE_H + R_HEADER_H;
  const R_FOOT_H = 36;   // 16jw: the "+ In / + Out" footer on an editable tile
  wireAdvanced.routers.forEach(r => {
    // Let the tile grow as tall as it needs — capping it (Math.min) leaves
    // the SVG port dots for rows past the cap floating below the tile.
    const ROUTER_H = R_TOP_OFFSET + r.size * R_ROW_H + 4 + (_wireRouterEditable(r) ? R_FOOT_H : 0);   // 16jw
    const _rw = 820;   // 16el: routers + switchers share the 6-col tile
    positions['router:' + r.id] = { x: r.x, y: r.y, w: _rw, h: ROUTER_H, type: 'router', name: r.label, color: 'var(--n-cyan)', router: r };
    // Per-row port positions. rip = router-input port (left edge, accepts
    // wires from sources / from another router's output). rop = router-
    // output port (right edge, drag to wire to destinations / dsm / other
    // router input). Width/height are 0 so the wire endpoint math
    // (a.x + a.w → b.x) lands exactly on the port dot.
    const _ric = r.inC  || r.size;
    const _roc = r.outC || r.size;
    for(let i = 0; i < r.size; i++){
      const portY = r.y + R_TOP_OFFSET + i * R_ROW_H + R_ROW_H / 2;
      if(i < _ric) positions['rip:' + r.id + ':' + i] = { x: r.x,        y: portY, w: 0, h: 0, type: 'rport-in',  color: '#ff8a3d', routerId: r.id, portIdx: i };
      if(i < _roc) positions['rop:' + r.id + ':' + i] = { x: r.x + _rw,  y: portY, w: 0, h: 0, type: 'rport-out', color: 'var(--n-cyan)', routerId: r.id, portIdx: i };
    }
  });

  // 16jd: converter / switch devices — a port on every row, its own cable type each.
  (wireAdvanced.devices || []).forEach(d => {
    if(!d) return;
    const g = _wireAdvDevGeom(d);
    positions['device:' + d.id] = { x: d.x, y: d.y, w: g.w, h: g.h, type: 'device', name: _wireAdvDevLabel(d), color: '#5aa9ff', device: d };
    const nIn = (d.ins || []).length, nOut = (d.kind === 'switch') ? nIn : (d.outs || []).length;
    for(let i = 0; i < g.rows; i++){
      const py = g.portY(i);
      if(i < nIn)  positions['dvi:' + d.id + ':' + i] = { x: d.x,       y: py, w: 0, h: 0, type: 'dport-in',  color: '#5aa9ff', deviceId: d.id, portIdx: i };
      if(i < nOut) positions['dvo:' + d.id + ':' + i] = { x: d.x + g.w, y: py, w: 0, h: 0, type: 'dport-out', color: '#5aa9ff', deviceId: d.id, portIdx: i };
    }
  });

  // Dynamic bbox — start with a minimum visible canvas, then expand to
  // include every instance (and any nodes dragged to negative coords).
  // INFINITE_PAD on every side gives a near-endless workspace that
  // centers the placed content rather than anchoring it top-left.
  const INFINITE_PAD = 2200;
  let bbL = 0, bbT = 0, bbR = PAD_LR + TILE_W + 400, bbB = PAD_TOP + TILE_H + PAD_BOT;
  Object.values(positions).forEach(p => {
    if(p.x - PAD_LR < bbL) bbL = p.x - PAD_LR;
    if(p.y - PAD_TOP < bbT) bbT = p.y - PAD_TOP;
    if(p.x + p.w + PAD_LR > bbR) bbR = p.x + p.w + PAD_LR;
    if(p.y + p.h + PAD_BOT > bbB) bbB = p.y + p.h + PAD_BOT;
  });
  bbL -= INFINITE_PAD; bbT -= INFINITE_PAD;
  bbR += INFINITE_PAD; bbB += INFINITE_PAD;
  // True (un-squared) content extent for Fit — captured BEFORE squaring.
  // Using the squared bbox would overstate the shorter axis (a single wide
  // router would report a square content box), making Fit zoom out further
  // than the content actually needs.
  const _advContentW = Math.max((bbR - bbL) - 2 * INFINITE_PAD, 1);
  const _advContentH = Math.max((bbB - bbT) - 2 * INFINITE_PAD, 1);
  // Square the grid so vertical room matches horizontal — pad whichever
  // axis is shorter until width == height.
  const _bbWa = bbR - bbL, _bbHa = bbB - bbT;
  if(_bbWa > _bbHa){
    const grow = (_bbWa - _bbHa) / 2;
    bbT -= grow; bbB += grow;
  } else if(_bbHa > _bbWa){
    const grow = (_bbHa - _bbWa) / 2;
    bbL -= grow; bbR += grow;
  }
  const bbW = bbR - bbL, bbH = bbB - bbT;

  // Wires — user-drawn only.
  const wireStyle = (wireSettings && wireSettings.wireStyle) ? wireSettings.wireStyle : 'curved';
  let svgEdges = '', svgDots = '';
  // Spread orthogonal wires on both axes (same model as Simple view).
  const ORTHO_SPACING = 32;   // 16jg (Omar): wider — trunks read apart
  const Y_SPACING     = 6;
  const wires = (wireAdvanced.wires || []);
  const orthoCenter = (wires.length - 1) / 2;
  const fromGroups = {}, toGroups = {};
  wires.forEach(w => {
    if(!positions[w.fromId] || !positions[w.toId]) return;
    (fromGroups[w.fromId] = fromGroups[w.fromId] || []).push(w);
    (toGroups[w.toId]     = toGroups[w.toId]     || []).push(w);
  });
  wires.forEach((w, wireIdx) => {
    const a = positions[w.fromId], b = positions[w.toId];
    if(!a || !b) return;
    const x1 = a.x + a.w, y1 = a.y + a.h / 2;
    const x2 = b.x,       y2 = b.y + b.h / 2;
    const midX = (x1 + x2) / 2;
    const orthoOffset = (wireIdx - orthoCenter) * ORTHO_SPACING;
    // User-saved custom nudges per wire (drag the midpoint handle to set).
    const edgeKey = 'adv:' + w.id;
    const customOffset  = _wireGetEdgeOffset(edgeKey);
    const customYOffset = _wireGetEdgeYOffset(edgeKey);
    const finalMidOffset = orthoOffset + customOffset;
    // Per-node lane offsets (clamped to inside the node's vertical bounds).
    const fG = fromGroups[w.fromId] || [w];
    const tG = toGroups[w.toId]     || [w];
    const cap1 = Math.max(0, a.h / 2 - 4);
    const cap2 = Math.max(0, b.h / 2 - 4);
    const y1Off = Math.max(-cap1, Math.min(cap1, (fG.indexOf(w) - (fG.length - 1) / 2) * Y_SPACING));
    const y2Off = Math.max(-cap2, Math.min(cap2, (tG.indexOf(w) - (tG.length - 1) / 2) * Y_SPACING));
    const adjY1 = y1 + y1Off;
    const adjY2 = y2 + y2Off;
    const adjustedMidX_a = midX + finalMidOffset;
    // SELF-LOOP (an output feeding the SAME router/switcher's input): route
    // AROUND the tile — out right, around the nearer top/bottom edge, back in
    // left — instead of cutting across the tile. Staggered per port row so
    // multiple loops nest cleanly. Rounded corners read well in both styles.
    let selfLoopPath = null;
    if(w.fromId.indexOf('rop:') === 0 && w.toId.indexOf('rip:') === 0 && w.fromId.split(':')[1] === w.toId.split(':')[1]){
      const lr = positions['router:' + w.fromId.split(':')[1]];
      if(lr){
        const fromIdx = parseInt(w.fromId.split(':')[2], 10) || 0;
        const out = 46 + (fromIdx % 6) * 14;
        const goTop = ((adjY1 + adjY2) / 2) < (lr.y + lr.h / 2);
        const clearY = goTop ? (lr.y - 30 - (fromIdx % 6) * 12) : (lr.y + lr.h + 30 + (fromIdx % 6) * 12);
        const rx1 = x1 + out, lx2 = x2 - out, rr = 14;
        const sgn = goTop ? -rr : rr;
        selfLoopPath = 'M' + x1 + ' ' + adjY1
          + ' H' + (rx1 - rr) + ' Q' + rx1 + ' ' + adjY1 + ' ' + rx1 + ' ' + (adjY1 + sgn)
          + ' V' + (clearY - sgn) + ' Q' + rx1 + ' ' + clearY + ' ' + (rx1 - rr) + ' ' + clearY
          + ' H' + (lx2 + rr) + ' Q' + lx2 + ' ' + clearY + ' ' + lx2 + ' ' + (clearY - sgn)
          + ' V' + (adjY2 + sgn) + ' Q' + lx2 + ' ' + adjY2 + ' ' + (lx2 + rr) + ' ' + adjY2
          + ' H' + x2;
      }
    }
    let path;
    const _route = _wireGetEdgeRoute(edgeKey);   // 16jg: a hand-shaped route wins over the auto path and the auto-router
    if(selfLoopPath){
      path = selfLoopPath;
    } else if(_route && wireStyle === 'orthogonal' && (path = _wireRoutePath(x1, adjY1, x2, adjY2, _route))){
      /* routed by hand */
    } else if(wireStyle === 'orthogonal'){
      // 5-segment kink when the user has dragged the midpoint up/down.
      if(Math.abs(customYOffset) > 0.5){
        const adjustedMidY_a = (adjY1 + adjY2) / 2 + customYOffset;
        const kneeHalf = 40;
        path = 'M' + x1 + ' ' + adjY1 + ' H' + (adjustedMidX_a - kneeHalf) + ' V' + adjustedMidY_a + ' H' + (adjustedMidX_a + kneeHalf) + ' V' + adjY2 + ' H' + x2;
      } else {
        path = 'M' + x1 + ' ' + adjY1 + ' H' + adjustedMidX_a + ' V' + adjY2 + ' H' + x2;
      }
    } else {
      // Curved bezier: shift control points by both customX and customY so
      // the midpoint handle bends the curve in either direction.
      path = 'M' + x1 + ' ' + adjY1 + ' C' + adjustedMidX_a + ' ' + (adjY1 + customYOffset) + ', ' + adjustedMidX_a + ' ' + (adjY2 + customYOffset) + ', ' + x2 + ' ' + adjY2;
    }
    // 16ej: never behind a tile — re-route around obstacles unless the user
    // nudged this wire by hand (their route wins) or it is a self-loop.
    if(!selfLoopPath && !_route && Math.abs(customOffset) < 0.5 && Math.abs(customYOffset) < 0.5){
      const _routed = _wireAutoRoute(x1, adjY1, x2, adjY2, wireStyle, _wireRectsFromPositions(positions, null), adjustedMidX_a, (adjY1 + adjY2) / 2);   // 16en: own tiles included
      if(_routed) path = _routed;
    }
    const isHighlit = selSet.has(w.fromId) || selSet.has(w.toId) || selSet.has(_wireAdvOwnerId(w.fromId)) || selSet.has(_wireAdvOwnerId(w.toId));
    // Resolve the wire colour from its source. asrc:<id> → look up the
    // instance's name → palette colour. rop:* (router outputs) and other
    // origins fall back to the generic cyan.
    let wireColor = 'var(--n-cyan)';
    let _es = null;   // 16ei: cable type → colour + pattern; RETURN feeds keep their amber dash (routing flag wins)
    if(w.fromId.indexOf('asrc:') === 0){
      const instId = w.fromId.slice(5);
      const inst = wireAdvanced.sources.find(s => s.id === instId);
      if(inst){ _es = _wireSrcPortEdgeStyle(inst, 0); wireColor = _es.color; }   // 16je: the point's own cable type first
    } else if(w.fromId.indexOf('asp:') === 0){
      const inst = wireAdvanced.sources.find(s => s.id === w.fromId.split(':')[1]);
      if(inst){ _es = _wireSrcPortEdgeStyle(inst, parseInt(w.fromId.split(':')[2], 10) || 0); wireColor = _es.color; }
    } else if(w.fromId.indexOf('dvo:') === 0){   // 16jd: a wire leaving a device port takes THAT port's cable type
      const _dp = w.fromId.split(':'); const _dd = (wireAdvanced.devices || []).find(x => x.id === _dp[1]);
      const _pt = _wireAdvDevPort(_dd, 'out', parseInt(_dp[2], 10) || 0);
      const _sp = _pt ? _wireCableSpec(_pt.conn) : null;
      if(_sp){ _es = { color: _sp.color, dash: _sp.dash, sw: _sp.sw, markerEnd: _sp.markerEnd, markerStart: _sp.markerStart, typed: true, spec: _sp }; wireColor = _sp.color; }
      else wireColor = '#5aa9ff';
    }
    if(!_es || !_es.typed){ const _dte = _wireAdvCustomDestEdgeStyle(w.toId); if(_dte){ _es = _dte; wireColor = _dte.color; } }   /* 28b: a typed custom destination / AUX colours the cable that reaches it */
    const _isRet = (w.kind === 'return');
    if(_isRet) _es = null;
    const stroke = isHighlit ? _wireRgba(wireColor, 0.95) : _wireRgba(wireColor, 0.7);
    const sw = isHighlit ? '3.4' : ((_es && _es.typed && _es.sw) ? String(_es.sw) : '2.8');
    const isEdgeSelected = (_wireState.selectedEdgeKey === edgeKey);
    // 16et: wide invisible hit area so a 2.6px wire is easy to click / double-click.
    svgEdges += '<path class="wire-edge-hit" data-edge-key="' + _esc(edgeKey) + '" data-wire-id="' + _esc(w.id) + '" d="' + path + '" stroke="rgba(0,0,0,0.001)" stroke-width="16" fill="none" pointer-events="stroke" style="cursor:pointer"/>';
    svgEdges += '<path class="wire-edge wire-adv-edge' + (_isRet ? ' wire-return-edge' : '') + ((_es && _es.typed) ? ' wire-typed-edge' : '') + '" data-wire-id="' + _esc(w.id) + '" data-edge-key="' + _esc(edgeKey) + '" data-from="' + _esc(w.fromId) + '" data-to="' + _esc(w.toId) + '" data-mid-offset="' + orthoOffset + '" data-mid-y-offset="' + customYOffset + '" data-y1-offset="' + y1Off + '" data-y2-offset="' + y2Off + '" d="' + path + '" stroke="' + stroke + '" stroke-width="' + sw + '" fill="none"' + _wireEdgeExtraAttrs(_es) + ' style="cursor:pointer" />';
    if(isHighlit){
      const ring = _wireRgba(wireColor, 0.95);
      svgDots += '<circle class="wire-end-dot" data-end="from" data-from="' + _esc(w.fromId) + '" data-to="' + _esc(w.toId) + '" data-y1-offset="' + y1Off + '" data-y2-offset="' + y2Off + '" cx="' + x1 + '" cy="' + adjY1 + '" r="4" fill="#ffffff" stroke="' + ring + '" stroke-width="1.4" pointer-events="all" style="cursor:grab"/>';
      svgDots += '<circle class="wire-end-dot" data-end="to" data-from="' + _esc(w.fromId) + '" data-to="' + _esc(w.toId) + '" data-y1-offset="' + y1Off + '" data-y2-offset="' + y2Off + '" cx="' + x2 + '" cy="' + adjY2 + '" r="4" fill="#ffffff" stroke="' + ring + '" stroke-width="1.4" pointer-events="all" style="cursor:grab"/>';
    }
    if(isEdgeSelected && !selfLoopPath){
      // 16jg (Omar): a grab handle on EVERY straight run — a vertical run slides left / right,
      // a horizontal run up / down (the end runs grow a new bend). Double-click a handle to reset the cable.
      const _hp = (wireStyle === 'orthogonal') ? _wireRoutePolyline(path) : null;
      if(_hp && _wireRouteFromPoints(_hp)){
        for(let si = 1; si < _hp.length; si++){
          const P = _hp[si - 1], Q = _hp[si];
          const horiz = Math.abs(Q[1] - P[1]) < 0.01;
          const len = horiz ? Math.abs(Q[0] - P[0]) : Math.abs(Q[1] - P[1]);
          if(len < 16) continue;
          const hx = (P[0] + Q[0]) / 2, hy = (P[1] + Q[1]) / 2;
          svgDots += '<rect class="wire-seg-handle" data-edge-key="' + _esc(edgeKey) + '" data-seg="' + (si - 1) + '" data-orient="' + (horiz ? 'h' : 'v') + '" x="' + (hx - 5) + '" y="' + (hy - 5) + '" width="10" height="10" rx="2" fill="#ffffff" stroke="' + wireColor + '" stroke-width="2" style="cursor:' + (horiz ? 'ns-resize' : 'ew-resize') + '"/>';
        }
      } else {
        const handleX = midX + finalMidOffset;
        const handleY = (adjY1 + adjY2) / 2 + customYOffset;
        svgDots += '<circle class="wire-mid-handle" data-edge-key="' + _esc(edgeKey) + '" cx="' + handleX + '" cy="' + handleY + '" r="7" fill="#ffffff" stroke="' + wireColor + '" stroke-width="2.2" style="cursor:move"/>';
      }
    }
  });

  // Nodes
  if(typeof wireThumbnails === 'undefined' || wireThumbnails === null) wireThumbnails = {};
  const _plugTo = new Set(wires.map(w => w.toId));   // 16jg: ports holding a cable show a grab cursor
  let svgNodes = '';
  Object.keys(positions).forEach(id => {
    const p = positions[id];
    const isSelected = selSet.has(id);
    const strokeW = isSelected ? 2.6 : 1.4;
    const safeName = _esc(p.name);
    svgNodes += '<g class="wire-node wire-adv-node" data-node-id="' + _esc(id) + '" data-node-type="' + p.type + '">';
    if(p.type === 'source'){
      // Rich tile: transparent rect carries position/hit-testing; the
      // visible card lives inside <foreignObject> using the panel CSS.
      svgNodes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
      svgNodes += '<foreignObject x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '">';
      svgNodes += _wireAdvSourceTileHTML(p.name, isSelected);
      svgNodes += '</foreignObject>';
      // Safari-safe thumb slot: image OR colored auto-tile as native SVG
      // (Safari paints neither <img> nor positioned HTML inside foreignObject).
      const _srcTh=(typeof _wireSrcThumb==='function')?_wireSrcThumb(p.name):null;
      svgNodes += _wireAdvThumbSvg(p.x, p.y, _srcTh, p.name, _wireGetSourceColor(p.name));
      // Connector dot for wire drawing — pinned to the right edge of the
      // tile, coloured to the source's assigned cable colour.
      const cx = p.x + p.w, cy = p.y + p.h / 2;
      const srcDotColor = _wireLineColor(p.name);   /* 16mb-onecol: a dark source's dots, numbers and buttons stay visible */
      // 16je: a point with its own cable type wears that colour; the rest keep the source colour.
      const _pcol = function(k){ const c = p.portConns && p.portConns[k]; const sp = c ? _wireCableSpec(c) : null; return sp ? sp.color : (_wirePortColor(_wireGetSourceMeta(p.name).connectorType) || srcDotColor); };   /* 16ld-port: the source's cable type next, as its cable line (_wireSrcPortEdgeStyle); was the tile colour */
      svgNodes += '<circle class="wire-adv-connector" data-source-id="' + _esc(id) + '" cx="' + cx + '" cy="' + cy + '" r="7" fill="' + _pcol(0) + '" stroke="#0a0e16" stroke-width="2" style="cursor:crosshair"/>';
      // Multi-OUT: numbered labels + extra out dots below the main one.
      const _soc = p.outC || 1;
      // 16ej: numbers only from the 3rd output on (1–2 dots stay clean at
      // mid-edge; 3+ start below the info block, see _wireAdvSrcTileH).
      const _numbered = _soc >= 3 || (_soc === 2 && p.portLabels && true);   /* 16lr-twoout */
      if(_soc > 1){
        if(_numbered) svgNodes += '<text class="wire-adv-follow" x="' + (cx - 12) + '" y="' + (cy + 3) + '" text-anchor="end" font-size="9" font-weight="700" fill="' + srcDotColor + '" pointer-events="none">1</text>';
        for(let k = 1; k < _soc; k++){
          const _spy = cy + k * 18;
          const _spId = 'asp:' + id.slice(5) + ':' + k;
          svgNodes += '<circle class="wire-adv-connector" data-source-id="' + _spId + '" cx="' + cx + '" cy="' + _spy + '" r="7" fill="' + _pcol(k) + '" stroke="#0a0e16" stroke-width="2" style="cursor:crosshair"/>';
          if(_numbered) svgNodes += '<text class="wire-adv-follow" x="' + (cx - 12) + '" y="' + (_spy + 3) + '" text-anchor="end" font-size="9" font-weight="700" fill="' + srcDotColor + '" pointer-events="none">' + (k + 1) + '</text>';
        }
      }
      // Port-name fields — one small foreignObject per dot (positioned in
      // SVG coords: Safari won't paint CSS-positioned HTML inside a single
      // big foreignObject, but per-port ones with x/y attributes are safe).
      if(p.portLabels){
        for(let k = 0; k < _soc; k++){
          const _ly = (p.y + p.h / 2) + k * 18 - 9;
          const _lv = _esc((p.portNames && p.portNames[k]) || '');
          svgNodes += '<foreignObject class="wire-srcport-fo" x="' + (p.x + p.w - 150) + '" y="' + _ly + '" width="122" height="18">'
            + '<input xmlns="http://www.w3.org/1999/xhtml" class="wire-srcport-name" data-src-id="' + id.slice(5) + '" data-port="' + k + '" value="' + _lv + '" placeholder="OUT ' + (k + 1) + '" maxlength="18" onchange="_wireAdvSetSrcPortName(this)" onkeydown="if(event.key===\'Enter\')this.blur()"/>'
            + '</foreignObject>';
          // 16je: the point's cable type, left of its name (3+ points sit below the info block, so the row is free).
          if(_numbered && p.inst) svgNodes += '<foreignObject class="wire-srcport-fo wire-srcport-cfo" x="' + (p.x + 12) + '" y="' + _ly + '" width="94" height="18">'
            + '<div xmlns="http://www.w3.org/1999/xhtml" class="wire-srcport-cwrap">' + _wireSrcPortConnBtnHTML(p.inst, k, true) + '</div></foreignObject>';
        }
      }
      // OUT-point management on the TOP line: + on the top-right corner,
      // − to its left — keeps the whole right edge free for dots (max 6).
      // Stripped from exports.
      svgNodes += '<circle class="wire-src-outbtn" data-src-id="' + id.slice(5) + '" data-act="add" cx="' + cx + '" cy="' + p.y + '" r="8" fill="#0a0e16" stroke="' + srcDotColor + '" stroke-width="1.5" style="cursor:pointer"><title>Add an output point</title></circle>';
      svgNodes += '<text class="wire-adv-follow wire-src-outbtn-glyph" x="' + cx + '" y="' + (p.y + 3.5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + srcDotColor + '" pointer-events="none">+</text>';
      if(_soc > 1){
        svgNodes += '<circle class="wire-src-outbtn" data-src-id="' + id.slice(5) + '" data-act="rem" cx="' + (cx - 22) + '" cy="' + p.y + '" r="8" fill="#0a0e16" stroke="' + srcDotColor + '" stroke-width="1.5" style="cursor:pointer"><title>Remove the last output point</title></circle>';
        svgNodes += '<text class="wire-adv-follow wire-src-outbtn-glyph" x="' + (cx - 22) + '" y="' + (p.y + 3.5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + srcDotColor + '" pointer-events="none">\u2212</text>';
      }
      // 16es: "Aa" on the top line (left of −) toggles the output NAME fields — a
      // permanent door to labels, so the 3rd-dot prompt is never the only way in.
      if(_soc >= 2){
        const _lx = cx - 44;
        svgNodes += '<circle class="wire-src-outbtn' + (p.portLabels ? ' wire-src-outbtn-on' : '') + '" data-src-id="' + id.slice(5) + '" data-act="labels" cx="' + _lx + '" cy="' + p.y + '" r="8" fill="' + (p.portLabels ? srcDotColor : '#0a0e16') + '" stroke="' + srcDotColor + '" stroke-width="1.5" style="cursor:pointer"><title>' + (p.portLabels ? 'Hide the output names' : 'Name the outputs (MAIN, BACKUP, TX-2\u2026)') + '</title></circle>';
        svgNodes += '<text class="wire-adv-follow wire-src-outbtn-glyph" x="' + _lx + '" y="' + (p.y + 3) + '" text-anchor="middle" font-size="7.5" font-weight="800" fill="' + (p.portLabels ? '#0a0e16' : srcDotColor) + '" pointer-events="none">Aa</text>';
      }
    } else if(p.type === 'router'){
      // Router I/O matrix — tall foreignObject tile with input/output
      // ports and an "Assigned Source" routing column. Per-row connectors:
      // LEFT edge = input ports (orange) accept wires from sources,
      // RIGHT edge = output ports (cyan) drag-out to destinations.
      svgNodes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
      svgNodes += '<foreignObject x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '">';
      svgNodes += _wireAdvRouterTileHTML(p.router, isSelected);
      svgNodes += '</foreignObject>';
      svgNodes += _wtlPicSVG('router', p.router.id, p.router, p.x, p.y, p.w, _wtlName('router', p.router), false);   /* 16ld-tools: the picture box */
      // Per-row ports — visible dot (r=4) on the edge + transparent
      // hit-test (r=11) for easy clicking.
      const portStartY = p.y + R_TOP_OFFSET + R_ROW_H / 2;
      for(let i = 0; i < p.router.size; i++){
        const portY = portStartY + i * R_ROW_H;
        const ripId = 'rip:' + p.router.id + ':' + i;
        const ropId = 'rop:' + p.router.id + ':' + i;
        const _pin  = i < (p.router.inC  || p.router.size);
        const _pout = i < (p.router.outC || p.router.size);
        // Input port (LEFT edge)
        if(_pin){
        svgNodes += '<circle cx="' + p.x + '" cy="' + portY + '" r="5" fill="rgba(255,138,61,0.95)" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
        svgNodes += '<circle class="wire-adv-rport-in' + (_plugTo.has(ripId) ? ' has-cable' : '') + '" data-rport-id="' + ripId + '" cx="' + p.x + '" cy="' + portY + '" r="16" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
        }
        // Output port (RIGHT edge) — uses .wire-adv-connector so the
        // existing wire-draw mousedown handler picks it up.
        if(_pout){
        svgNodes += '<circle cx="' + (p.x + p.w) + '" cy="' + portY + '" r="5" style="fill:rgba(var(--n-cyan-rgb),0.95)" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
        svgNodes += '<circle class="wire-adv-connector" data-source-id="' + ropId + '" cx="' + (p.x + p.w) + '" cy="' + portY + '" r="16" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
        }
      }
    } else if(p.type === 'device'){
      // 16jd: converter / switch tile — router chrome, a port dot per row on both edges, coloured by the port's cable.
      svgNodes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
      svgNodes += '<foreignObject x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '">';
      svgNodes += _wireAdvDeviceTileHTML(p.device, isSelected);
      svgNodes += '</foreignObject>';
      svgNodes += _wtlPicSVG('device', p.device.id, p.device, p.x, p.y, p.w, _wtlName('device', p.device), false);   /* 16ld-tools: the picture box */
      const _dg = _wireAdvDevGeom(p.device);
      const _dIn = (p.device.ins || []).length, _dOut = (p.device.kind === 'switch') ? _dIn : (p.device.outs || []).length;
      for(let i = 0; i < _dg.rows; i++){
        const py = _dg.portY(i);
        if(i < _dIn){
          const _pc = _wireCableSpec(_wireAdvDevPort(p.device, 'in', i).conn);
          const _c = _pc ? _pc.color : '#ff8a3d';
          svgNodes += '<circle cx="' + p.x + '" cy="' + py + '" r="5" style="fill:' + _c + '" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
          svgNodes += '<circle class="wire-adv-rport-in' + (_plugTo.has('dvi:' + p.device.id + ':' + i) ? ' has-cable' : '') + '" data-rport-id="dvi:' + p.device.id + ':' + i + '" cx="' + p.x + '" cy="' + py + '" r="14" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
        }
        if(i < _dOut){
          const _pc2 = _wireCableSpec(_wireAdvDevPort(p.device, 'out', i).conn);
          const _c2 = _pc2 ? _pc2.color : 'rgba(var(--n-cyan-rgb),0.95)';
          svgNodes += '<circle cx="' + (p.x + p.w) + '" cy="' + py + '" r="5" style="fill:' + _c2 + '" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
          svgNodes += '<circle class="wire-adv-connector" data-source-id="dvo:' + p.device.id + ':' + i + '" cx="' + (p.x + p.w) + '" cy="' + py + '" r="14" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
        }
      }
    } else if(p.type === 'destination' || p.type === 'dsm'){
      // Rich tile (mirrors the source tile) so all three Advanced-canvas
      // instance types look visually consistent.
      svgNodes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
      // Drag-out connector on the LEFT edge of dest / dsm tiles, mirroring
      // the source's right-edge connector. Lets the user pull a wire from
      // a destination back to a source / router output, instead of always
      // having to start the wire at the source.
      const dcx = p.x, dcy = p.y + p.h / 2;
      const _pc = _wirePortColor(_wireOutConn(p.type === 'destination' ? 'dst' : 'dsm', p.refId));   /* 16ld-port: the input dot(s) wear the tile's cable type's colour */
      const dotColor = _pc || ((p.type === 'destination') ? '#ff8a3d' : '#f0c060');   /* 16gg lane rule */
      svgNodes += '<circle class="wire-adv-connector' + (_plugTo.has(id) ? ' has-cable' : '') + '" data-source-id="' + _esc(id) + '" cx="' + dcx + '" cy="' + dcy + '" r="7" fill="' + dotColor + '" stroke="#0a0e16" stroke-width="2" style="cursor:crosshair"/>';
      svgNodes += '<foreignObject x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '">';
      svgNodes += p.mvRef ? _cmMvAdvTileHTML(p, isSelected) : ((p.type === 'destination')   /* 16la-colour-mv (R): a multiviewer tile is a destination tile with its own card */
        ? _wireAdvDestTileHTML(p.refId, isSelected)
        : _wireAdvDsmTileHTML(p.refId, isSelected));
      svgNodes += '</foreignObject>';
      // 16jg: a hit ring ABOVE the tile's HTML so the input dot is easy to grab (the painted dot below sits half under the card).
      svgNodes += '<circle class="wire-adv-connector' + (_plugTo.has(id) ? ' has-cable' : '') + '" data-source-id="' + _esc(id) + '" cx="' + dcx + '" cy="' + dcy + '" r="12" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
      // Safari-safe thumb slot (image OR colored auto-tile as native SVG).
      const _ddTh=(typeof wireThumbnails==='object'&&wireThumbnails)?(wireThumbnails[(p.type==='destination'?'dst:':'dsm:')+p.refId]||null):null;
      svgNodes += p.mvRef ? _cmMvAdvThumbSvg(p) : _wireAdvThumbSvg(p.x, p.y, _ddTh, p.name, p.color, p.w);   /* 16la-colour-mv (Q): was a fixed #0e7490 blue / #2d8a5e green; (R) a multiviewer's picture */   /* 16la-wire-mv (M): at the right end */
      // Static connector dot on the LEFT edge — visual marker that this
      // tile receives wires. Non-interactive: the whole tile is already a
      // drop target so wires can land anywhere on it; this dot just shows
      // the precise endpoint at a glance, matching the source's right-edge
      // dot for visual consistency.
      const inCx = p.x, inCy = p.y + p.h / 2;
      svgNodes += '<circle cx="' + inCx + '" cy="' + inCy + '" r="7" style="fill:' + (_pc || 'rgba(var(--n-cyan-rgb),0.95)') + '" stroke="#0a0e16" stroke-width="2" pointer-events="none"/>';   /* 16ld-port */
      // 16ez (Omar): primary + backup run — a second input point on the tile.
      // + / − on the top-left corner; PRI / BKP tags once the second point exists.
      const _dic = Math.min(2, Math.max(1, parseInt(p.inC, 10) || 1));
      const _dcol = (p.type === 'destination') ? '#ff8a3d' : '#f0c060';
      if(_dic >= 2){
        const _in2 = inCy + 18;
        svgNodes += '<circle class="wire-adv-inport' + (_plugTo.has('adp:' + id.slice(5) + ':1') ? ' has-cable' : '') + '" data-inport-id="adp:' + id.slice(5) + ':1" data-inport-type="' + p.type + '" cx="' + inCx + '" cy="' + _in2 + '" r="7" fill="#0a0e16" stroke="' + (_pc || _dcol) + '" stroke-width="2.2" style="cursor:crosshair"/>';   /* 16ld-port */
        svgNodes += '<text class="wire-adv-follow" x="' + (inCx - 11) + '" y="' + (inCy + 3) + '" text-anchor="end" font-size="8" font-weight="800" fill="' + _dcol + '" letter-spacing="1">PRI</text>';
        svgNodes += '<text class="wire-adv-follow" x="' + (inCx - 11) + '" y="' + (_in2 + 3) + '" text-anchor="end" font-size="8" font-weight="800" fill="' + _dcol + '" letter-spacing="1">BKP</text>';
      }
      svgNodes += '<circle class="wire-dst-inbtn" data-dst-id="' + _esc(id) + '" data-act="' + (_dic >= 2 ? 'rem' : 'add') + '" cx="' + p.x + '" cy="' + p.y + '" r="8" fill="#0a0e16" stroke="' + _dcol + '" stroke-width="1.4" style="cursor:pointer"><title>' + (_dic >= 2 ? 'Remove the backup input' : 'Add a backup input (primary + backup run)') + '</title></circle>';
      svgNodes += '<text class="wire-adv-follow wire-dst-inbtn-glyph" x="' + p.x + '" y="' + (p.y + 3.5) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + _dcol + '" pointer-events="none">' + (_dic >= 2 ? '\u2212' : '+') + '</text>';
    } else {
      // Fallback for legacy types — compact rect-pill look. Source-port
      // ghost nodes (asp: entries) carry no color, so default to the source
      // orange rather than emitting stroke/fill="undefined" into exports.
      const fbColor = p.color || COL_SRC;
      const glow = isSelected ? 'drop-shadow(0 0 14px ' + fbColor + ')' : 'drop-shadow(0 0 6px ' + fbColor + '33)';
      svgNodes += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="6" ry="6" fill="rgba(0,0,0,0.55)" stroke="' + fbColor + '" stroke-width="' + strokeW + '" style="filter:' + glow + ';cursor:grab"/>';
      svgNodes += '<text x="' + (p.x + 12) + '" y="' + (p.y + p.h / 2 + 4) + '" fill="' + fbColor + '" font-size="12" font-weight="600" font-family="-apple-system,Helvetica,Arial,sans-serif" pointer-events="none">' + safeName + '</text>';
    }
    svgNodes += '</g>';
  });

  // 2026-06-16: empty-state hint is now an HTML overlay (#wire-empty-hint)
  // centered in the VISIBLE canvas gap (toggled in _wireRender) — the old SVG
  // text rode the huge padded viewBox and landed up-and-left. Keep svgHint=''.
  let svgHint = '';
  const totalAdvNodes = wireAdvanced.sources.length + wireAdvanced.dests.length + wireAdvanced.dsms.length + wireAdvanced.routers.length + (wireAdvanced.devices || []).length;

  const zoomA = _wireGetZoom();
  // Real-content extent (cards + wires) for Fit zoom calculation; the
  // viewBox itself extends much further to give the user workspace.
  const contentW_A = _advContentW;
  const contentH_A = _advContentH;
  // 2026-06-15: capture the PREVIOUS advanced viewBox origin before replacing
  // the SVG. The auto-fit viewBox is (content bounds +/- INFINITE_PAD); when a
  // drop/drag extends the bounds the origin shifts, which would visually jump
  // the whole canvas. We scroll-compensate by the origin delta below so the
  // content stays put. data-adv guards against comparing to a non-advanced SVG.
  let _waPrev = null;
  const _waOld = container.querySelector('svg[data-adv="1"]');
  if(_waOld){
    const _ovb = _waOld.viewBox.baseVal;
    const _ow = parseFloat(_waOld.getAttribute('width')) || _ovb.width;
    _waPrev = { bbL: _ovb.x, bbT: _ovb.y, zoom: _ovb.width ? (_ow / _ovb.width) : 1 };
  }
  container.innerHTML = '<svg data-adv="1" viewBox="' + bbL + ' ' + bbT + ' ' + bbW + ' ' + bbH + '" width="' + (bbW * zoomA) + '" height="' + (bbH * zoomA) + '" data-content-w="' + contentW_A + '" data-content-h="' + contentH_A + '" style="display:block;margin:0 auto;max-width:none">' + _wireMarkerDefsSVG() + svgHint + svgEdges + svgNodes + svgDots + '</svg>';
  if(_waPrev && Math.abs(_waPrev.zoom - zoomA) < 0.001){
    const _dxPx = (_waPrev.bbL - bbL) * zoomA;
    const _dyPx = (_waPrev.bbT - bbT) * zoomA;
    if(_dxPx || _dyPx){
      let _scp = container;
      while(_scp && _scp !== document.body){
        const _st = getComputedStyle(_scp);
        if(/(auto|scroll)/.test(_st.overflowY + ' ' + _st.overflowX) && (_scp.scrollHeight > _scp.clientHeight + 2 || _scp.scrollWidth > _scp.clientWidth + 2)) break;
        _scp = _scp.parentElement;
      }
      if(_scp && _scp !== document.body){ _scp.scrollLeft += _dxPx; _scp.scrollTop += _dyPx; }
    }
  }
  _wireApplyLineHops(container.querySelector('svg'));   // 16jf: crossings hop
  _wireUpdateZoomReadout();

  // Node drag (reposition) — mousedown on node body. Connector dot has
  // its own handler that supersedes via stopPropagation. Form fields
  // (input/select/textarea/button) inside foreignObject keep their own
  // mousedown so the user can type/edit without starting a drag.
  container.querySelectorAll('.wire-adv-node').forEach(el => {
    el.addEventListener('mousedown', function(ev){
      // Connector dots (output ports) and router input port hit-tests
      // have their own handlers / are drop-only — don't start a drag.
      if(ev.target.classList && (ev.target.classList.contains('wire-adv-connector') || ev.target.classList.contains('wire-adv-rport-in') || ev.target.classList.contains('wire-src-outbtn') || ev.target.classList.contains('wire-dst-inbtn'))) return;
      const tag = (ev.target && ev.target.tagName) || '';
      if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'OPTION') return;
      if(ev.target && ev.target.isContentEditable) return;
      _wireStartNodeDrag(ev, this.dataset.nodeId);
    });
  });
  // Connector dot — start wire draw.
  container.querySelectorAll('.wire-adv-connector').forEach(el => {
    el.addEventListener('mousedown', function(ev){
      // 16jg (Omar): a plugged destination / AUX input hands you its cable; Option-drag an output point
      // to move a cable's source end. Everything else draws a new cable (outputs fan out).
      const sid = this.dataset.sourceId || '';
      const wires = (wireAdvanced && wireAdvanced.wires) || [];
      if(/^(adst|adsm):/.test(sid)){ const w = wires.find(x => x.toId === sid); if(w){ _wireAdvStartEndDrag(ev, w.id, 'to'); return; } }
      else if(ev.altKey){ const ws = wires.filter(x => x.fromId === sid); if(ws.length){ _wireAdvStartEndDrag(ev, ws[ws.length - 1].id, 'from'); return; } }
      _wireAdvStartWireDraw(ev, sid);
    });
  });
  // 16jg: a plugged input port (router / device row, backup point) hands you its cable.
  container.querySelectorAll('.wire-adv-rport-in, .wire-adv-inport').forEach(el => {
    el.addEventListener('mousedown', function(ev){
      const pid = this.dataset.rportId || this.dataset.inportId || '';
      const w = ((wireAdvanced && wireAdvanced.wires) || []).find(x => x.toId === pid);
      if(w) _wireAdvStartEndDrag(ev, w.id, 'to');
    });
  });
  // 16jg: the end dots of a highlighted cable are grab points too.
  container.querySelectorAll('.wire-end-dot').forEach(el => {
    el.addEventListener('mousedown', function(ev){
      const w = ((wireAdvanced && wireAdvanced.wires) || []).find(x => x.fromId === this.dataset.from && x.toId === this.dataset.to);
      if(w) _wireAdvStartEndDrag(ev, w.id, this.dataset.end === 'from' ? 'from' : 'to');
    });
  });
  // Source OUT-point +/- buttons.
  container.querySelectorAll('.wire-src-outbtn').forEach(el => {
    el.addEventListener('mousedown', function(ev){ ev.preventDefault(); ev.stopPropagation(); });
    el.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      _wireAdvSrcOutBtn(this.dataset.srcId, this.dataset.act);
    });
  });
  // 16ez: destination / AUX backup-input +/−.
  container.querySelectorAll('.wire-dst-inbtn').forEach(el => {
    el.addEventListener('mousedown', function(ev){ ev.preventDefault(); ev.stopPropagation(); });
    el.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      _wireAdvDstInBtn(this.dataset.dstId, this.dataset.act);
    });
  });
  // Wire click — select for midpoint editing. (To delete a wire, select
  // it then press Delete / Backspace.)
  container.querySelectorAll('.wire-adv-edge, .wire-edge-hit').forEach(el => {
    el.addEventListener('mousedown', function(ev){
      ev.stopPropagation();
      const edgeKey = el.getAttribute('data-edge-key');
      // 16et: double-click = delete. Detected by hand — each mousedown re-renders
      // the SVG, so the browser never sees two clicks on the SAME element and a
      // native dblclick can't fire.
      const wid = el.getAttribute('data-wire-id');
      const now = Date.now();
      if(wid && _wireEdgeLastClick && _wireEdgeLastClick.id === wid && (now - _wireEdgeLastClick.t) < 400){
        _wireEdgeLastClick = null;
        _wireState.selectedEdgeKey = null;
        _wireAdvDeleteWire(wid);
        return;
      }
      _wireEdgeLastClick = wid ? { id: wid, t: now } : null;
      _wireState.selectedNodes.clear();
      _wireState.selectedEdgeKey = (_wireState.selectedEdgeKey === edgeKey) ? null : edgeKey;
      _wireRender();
    });
    // 16et (Omar): double-click a cable to remove it (Delete on a selected one still works).
    el.addEventListener('dblclick', function(ev){
      ev.stopPropagation(); ev.preventDefault();
      const wid = el.getAttribute('data-wire-id');
      if(wid){ _wireState.selectedEdgeKey = null; _wireAdvDeleteWire(wid); }
    });
  });
  // Midpoint handle drag (Advanced).
  container.querySelectorAll('.wire-mid-handle').forEach(h => h.addEventListener('mousedown', _wireStartMidHandleDrag));
  // 16jg: per-run handles (drag to shape, double-click to reset the cable's route).
  container.querySelectorAll('.wire-seg-handle').forEach(h => { h.addEventListener('mousedown', _wireStartSegHandleDrag); h.addEventListener('dblclick', function(ev){ ev.stopPropagation(); ev.preventDefault(); _wireResetEdgeRoute(this.getAttribute('data-edge-key')); }); });
  // Drop target — accept source drags from the left panel.
  const svgEl = container.querySelector('svg');
  if(svgEl){
    svgEl.addEventListener('mousedown', function(ev){
      if(ev.target === svgEl) _wireStartMarquee(ev, container);
    });
  }
  // Drop on the diagram container (covers area outside the SVG too).
  container.ondragover = function(ev){ ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; };
  container.ondrop = function(ev){ _wireAdvDrop(ev); };
}

function _wireAdvDrop(ev){
  ev.preventDefault();
  let raw = '';
  try { raw = ev.dataTransfer.getData('text/plain') || ''; } catch(e){}
  if(!raw) return;
  _wireAdvHelpers();
  // Map drop point to SVG coordinates.
  const svgEl = ev.currentTarget.querySelector('svg');
  if(!svgEl) return;
  const rect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  const scaleX = vb.width / rect.width;
  const scaleY = vb.height / rect.height;
  if(raw.indexOf('wire-adv-source:') === 0){
    const name = raw.slice('wire-adv-source:'.length);
    if(!name) return;
    const dropX = vb.x + (ev.clientX - rect.left) * scaleX - 130; // half of TILE_W (260)
    const dropY = vb.y + (ev.clientY - rect.top)  * scaleY - 55;  // half of TILE_H (110)
    if(typeof pushUndo === 'function') pushUndo();
    if(_lbvOffWire(name)) _lbvShowSource(name);   /* 16lc-vpvideo: a file no preset uses yet is a show source from now on, in this drop's Undo step */
    wireAdvanced.sources.push({ id: _wireAdvNewId('a'), name: name, x: dropX, y: dropY });
  } else if(raw.indexOf('wire-adv-dest:') === 0){
    const sid = raw.slice('wire-adv-dest:'.length);
    if(!sid) return;
    const dropX = vb.x + (ev.clientX - rect.left) * scaleX - 130; // half of TILE_W (260)
    const dropY = vb.y + (ev.clientY - rect.top)  * scaleY - 55;  // half of TILE_H (110)
    if(typeof pushUndo === 'function') pushUndo();
    wireAdvanced.dests.push({ id: _wireAdvNewId('ad'), refId: sid, x: dropX, y: dropY });
  } else if(raw.indexOf('wire-adv-dsm:') === 0){
    const dsmId = raw.slice('wire-adv-dsm:'.length);
    if(!dsmId) return;
    const dropX = vb.x + (ev.clientX - rect.left) * scaleX - 130;
    const dropY = vb.y + (ev.clientY - rect.top)  * scaleY - 55;
    if(typeof pushUndo === 'function') pushUndo();
    wireAdvanced.dsms.push({ id: _wireAdvNewId('ad'), refId: dsmId, x: dropX, y: dropY });
  } else if(raw.indexOf('wire-adv-mv:') === 0){   /* 16la-colour-mv (R): a multiviewer; once per page, a second drop moves its tile */
    if(!_cmMvAdvDrop(raw.slice(12), vb.x + (ev.clientX - rect.left) * scaleX - 130, vb.y + (ev.clientY - rect.top) * scaleY - 55)) return;
  } else {
    return;
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}

// Add / remove an OUT point on a source instance. Max 4 per tile (add
// another instance of the source for more feeds); the last point can only
// be removed once its wires are gone — never silently orphan wires.
// Store a port label typed into a source tile's name field. Deliberately
// NO re-render here (it would rebuild the SVG and steal focus mid-typing);
// the stored value re-appears on the next render.
function _wireAdvSetSrcPortName(inp){
  _wireAdvHelpers();
  const s = (wireAdvanced.sources || []).find(x => x.id === inp.dataset.srcId); if(!s) return;
  if(!Array.isArray(s.portNames)) s.portNames = [];
  if((s.portNames[parseInt(inp.dataset.port, 10) || 0] || '') !== inp.value.trim() && typeof pushUndo === 'function') pushUndo();
  s.portNames[parseInt(inp.dataset.port, 10) || 0] = inp.value.trim();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  // 16ju: onchange = the edit is done, so redraw now (the switcher cell fed by this point reads the new name); if focus
  // already moved to the next name field, put it back there after the redraw.
  setTimeout(function(){ const ae = document.activeElement; const k = (ae && ae.classList && ae.classList.contains('wire-srcport-name')) ? [ae.dataset.srcId, ae.dataset.port] : null; _wireRender(); if(k){ const nx = document.querySelector('.wire-srcport-name[data-src-id="' + k[0] + '"][data-port="' + k[1] + '"]'); if(nx){ nx.focus(); try{ nx.select(); }catch(e){} } } }, 0);
}

function _wireAdvSrcOutBtn(srcId, act){
  if(act === 'labels'){ _wireAdvToggleSrcPortLabels(srcId); return; }   // 16es: "Aa" button on the tile
  _wireAdvHelpers();
  const s = (wireAdvanced.sources || []).find(x => x.id === srcId); if(!s) return;
  const oc = Math.min(6, Math.max(1, parseInt(s.outC, 10) || 1));
  if(act === 'add'){
    if(oc >= 6){
      _wireAskModal({ sessionKey: null, title: 'Output limit',
        message: 'A source is a single device, a PC, a Mac, a small DA, so six feeds is the ceiling. Gear with bigger I/O belongs in a custom switcher: build one from I/O Tools and name it for the brand you\u2019re wiring. And remember, each dot can fan out, so one output can feed several destinations.',
        confirmLabel: 'Create switcher', cancelLabel: 'Got it',
        onConfirm: function(){ if(typeof _wireAdvAddSwitcherCustom === 'function') _wireAdvAddSwitcherCustom(); } });
      return;
    }
    if(typeof pushUndo === 'function') pushUndo();
    s.outC = oc + 1;
    // Guided prompts. SYNCHRONOUS on purpose (16du): with a setTimeout,
    // rapid + clicking outran the timer and each queued prompt replaced
    // the previous modal — the 3rd-dot prompt was never seen. Opening the
    // overlay in the same click means the NEXT click hits the overlay
    // (not the +), so the prompt is guaranteed to be seen and answered.
    // The modal lives on document.body — the _wireRender() below doesn't
    // touch it. Both prompts carry the session "don't ask again" checkbox.
    const nowC = s.outC;
    if(nowC >= 3 && nowC < 6 && !s.portLabels){
      _wireAskModal({ sessionKey: 'lbAskPortLabels', autoConfirmOnSkip: true,
        title: 'Label these outputs?',
        message: '\u201C' + (s.name || 'This source') + '\u201D now has ' + nowC + ' output points. Want a name field next to each dot (MAIN, BACKUP, TX-2\u2026)? You can call them anything.',
        confirmLabel: 'Add labels', cancelLabel: 'No thanks',
        onConfirm: function(){ s.portLabels = true; if(!Array.isArray(s.portNames)) s.portNames = []; if(typeof scheduleAutoSave === 'function') scheduleAutoSave(); _wireRender(); } });
    } else if(nowC === 6){
      _wireAskModal({ sessionKey: 'lbAskSwitcher',
        title: 'That\u2019s the max, 6 outputs',
        message: 'A source is a single device, a PC, a Mac, a small DA, so six feeds is the ceiling. Gear with bigger I/O belongs in a custom switcher: build one from I/O Tools and name it for the brand you\u2019re wiring. And remember, each dot can fan out, so one output can feed several destinations.',
        confirmLabel: 'Create switcher', cancelLabel: 'Got it',
        onConfirm: function(){ if(typeof _wireAdvAddSwitcherCustom === 'function') _wireAdvAddSwitcherCustom(); } });
    }
  } else {
    if(oc <= 1) return;
    const lastId = 'asp:' + srcId + ':' + (oc - 1);
    const used = (wireAdvanced.wires || []).some(w => w.fromId === lastId || w.toId === lastId);
    if(used){ if(typeof showAlert === 'function') showAlert({ title: 'Output in use', message: 'OUT ' + oc + ' still has wires, delete them first, then remove the point.' }); return; }
    if(typeof pushUndo === 'function') pushUndo();
    s.outC = oc - 1;
    if(Array.isArray(s.portConns) && s.portConns.length > s.outC) s.portConns.length = s.outC;   // 16je: the removed point's cable type goes with it
    if(s.outC <= 1) delete s.outC;
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}








function _wireStartNodeDrag(ev, nodeId){
  ev.preventDefault();
  ev.stopPropagation();
  const group = ev.currentTarget;
  const svg = group.ownerSVGElement;
  if(!svg) return;

  // Determine the drag set: if the clicked node is in the current
  // multi-selection, drag the whole group together. Otherwise drag just
  // this node (selection is updated on mouseup via _wireSelectNode if no
  // drag occurred — so plain-click vs shift-click behavior is preserved).
  const sel = _wireState.selectedNodes;
  const dragIds = (sel.has(nodeId) && sel.size > 1) ? Array.from(sel) : [nodeId];

  // Capture per-node DOM refs and starting state. Source instances in
  // Advanced mode have <foreignObject> instead of <text> + an optional
  // <circle.wire-adv-connector>; the rect is still authoritative for x/y.
  const dragNodes = [];
  dragIds.forEach(id => {
    const g = svg.querySelector('.wire-node[data-node-id="' + id.replace(/"/g, '\\"') + '"]');
    if(!g) return;
    const r = g.querySelector('rect');
    if(!r) return;
    const t = g.querySelector('text');
    // Advanced thumb visuals are captured separately below (class-based).
    const i = g.querySelector('image:not(.wire-adv-thumb)');
    const fos = Array.from(g.querySelectorAll('foreignObject')).map(el => ({
      el: el,
      dx: parseFloat(el.getAttribute('x')) - parseFloat(r.getAttribute('x')),
      dy: parseFloat(el.getAttribute('y')) - parseFloat(r.getAttribute('y')),
    }));
    const sX = parseFloat(r.getAttribute('x'));
    const sY = parseFloat(r.getAttribute('y'));
    // Routers have many <circle> port dots inside the same group; collect
    // them all (with per-circle offsets relative to the rect's origin) so
    // every dot moves together on drag.
    const circles = Array.from(g.querySelectorAll('circle')).map(c => ({
      el: c,
      dx: parseFloat(c.getAttribute('cx')) - sX,
      dy: parseFloat(c.getAttribute('cy')) - sY,
    }));
    // Advanced thumb-slot visuals (rect / text / image, class wire-adv-thumb)
    // move with the tile using the same offset pattern as the circles.
    const thumbs = Array.from(g.querySelectorAll('.wire-adv-thumb, .wire-adv-follow')).map(el => ({
      el: el,
      dx: parseFloat(el.getAttribute('x')) - sX,
      dy: parseFloat(el.getAttribute('y')) - sY,
    }));
    dragNodes.push({
      id: id, rect: r, text: t, img: i, fos: fos, circles: circles, thumbs: thumbs,
      startX: sX, startY: sY,
      w: parseFloat(r.getAttribute('width')),
      h: parseFloat(r.getAttribute('height')),
      textDX: t ? parseFloat(t.getAttribute('x')) - sX : 0,
      textDY: t ? parseFloat(t.getAttribute('y')) - sY : 0,
      imgDX:  i ? parseFloat(i.getAttribute('x')) - sX : 0,
      imgDY:  i ? parseFloat(i.getAttribute('y')) - sY : 0,
      lastX: sX, lastY: sY,
    });
  });
  if(dragNodes.length === 0) return;
  // All nodes share the same per-node w/h (read off the rect). Dest/DSM
  // pills are 220x36; source tiles in Advanced are 260x110.
  const w = parseFloat(dragNodes[0].rect.getAttribute('width'));
  const h = parseFloat(dragNodes[0].rect.getAttribute('height'));

  // Compute scale: SVG viewBox vs rendered size
  const svgRect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const scaleX = vb.width / svgRect.width;
  const scaleY = vb.height / svgRect.height;

  const sx = ev.clientX, sy = ev.clientY;
  let didDrag = false;

  // Collect edges that touch ANY node in the drag set so we live-route them.
  const draggedIdSet = new Set(dragIds);
  // Routers store their wires under PORT ids (rip:/rop:), not the router node
  // id — so dragging a router would otherwise leave its wires behind (they only
  // snapped back on release). Track the dragged router ids + each port's
  // ORIGINAL position so the mousemove handler can live-route those wires by the
  // drag delta (the port dots move with the tile, the wires must follow).
  const draggedRouterIds = new Set();
  dragIds.forEach(id => { if(id.indexOf('router:') === 0) draggedRouterIds.add(id.slice(7)); });
  const draggedDevIds = new Set();   // 16jd
  dragIds.forEach(id => { if(id.indexOf('device:') === 0) draggedDevIds.add(id.slice(7)); });
  const draggedSrcIds = new Set();
  dragIds.forEach(id => { if(id.indexOf('asrc:') === 0) draggedSrcIds.add(id.slice(5)); });
  const draggedDstIds = new Set();   // 16ez
  dragIds.forEach(id => { if(id.indexOf('adst:') === 0 || id.indexOf('adsm:') === 0) draggedDstIds.add(id.slice(5)); });
  const draggedHub = dragIds.indexOf('hub') >= 0;   // 16ez Simple hub
  function _isPortOfDragged(id){
    if(!id) return false;
    if((id.indexOf('rip:') === 0 || id.indexOf('rop:') === 0) && draggedRouterIds.has(id.split(':')[1])) return true;
    if((id.indexOf('dvi:') === 0 || id.indexOf('dvo:') === 0) && draggedDevIds.has(id.split(':')[1])) return true;   // 16jd
    if(id.indexOf('adp:') === 0 && draggedDstIds.has(id.split(':')[1])) return true;
    if((id.indexOf('hin:') === 0 || id.indexOf('hout:') === 0) && draggedHub) return true;
    return id.indexOf('asp:') === 0 && draggedSrcIds.has(id.split(':')[1]);
  }
  // Analytic port positions — MUST match the render (ROUTER_W=660,
  // R_TOP_OFFSET=144, R_ROW_H=44; ports are zero-size points).
  const origPortXY = {};
  draggedRouterIds.forEach(rid => {
    const rt = (wireAdvanced.routers || []).find(r => r.id === rid);
    if(!rt) return;
    for(let i = 0; i < rt.size; i++){
      const py = rt.y + _WTL_RT_TOP + i * 44 + 22;   /* 16ld-tools */
      origPortXY['rip:' + rid + ':' + i] = { x: rt.x,       y: py };
      origPortXY['rop:' + rid + ':' + i] = { x: rt.x + 820, y: py };   // 16el
    }
  });
  // 16jd: device ports — analytic, from _wireAdvDevGeom.
  draggedDevIds.forEach(did => {
    const dv = (wireAdvanced.devices || []).find(d => d.id === did); if(!dv) return;
    const g = _wireAdvDevGeom(dv);
    for(let i = 0; i < g.rows; i++){ const py = g.portY(i); origPortXY['dvi:' + did + ':' + i] = { x: dv.x, y: py }; origPortXY['dvo:' + did + ':' + i] = { x: dv.x + g.w, y: py }; }
  });
  // Same for dragged source tiles' extra OUT points (asp: ids) — analytic,
  // matching the render (tile 260 wide, height from _wireAdvSrcTileH,
  // dots at mid + 18px steps).
  draggedSrcIds.forEach(sid2 => {
    const st = (wireAdvanced.sources || []).find(s => s.id === sid2);
    if(!st) return;
    const oc2 = Math.min(6, Math.max(1, parseInt(st.outC, 10) || 1));
    const sh2 = _wireAdvSrcTileH(st);
    for(let k = 1; k < oc2; k++){
      origPortXY['asp:' + sid2 + ':' + k] = { x: st.x + 260, y: st.y + sh2 / 2 + k * 18 };
    }
  });
  // 16ez: backup input dot on dragged destination / AUX tiles (mid + 18).
  draggedDstIds.forEach(did => {
    const dt = (wireAdvanced.dests || []).find(d => d.id === did) || (wireAdvanced.dsms || []).find(d => d.id === did);
    if(dt && (parseInt(dt.inC, 10) || 1) >= 2) origPortXY['adp:' + did + ':1'] = { x: dt.x, y: dt.y + 110 / 2 + 18 };
  });
  // 16ez: Simple hub ports — read straight off the rendered dots.
  if(draggedHub){
    svg.querySelectorAll('.wire-hub-port[data-port-id]').forEach(c => {
      origPortXY[c.getAttribute('data-port-id')] = { x: parseFloat(c.getAttribute('cx')), y: parseFloat(c.getAttribute('cy')) };
    });
  }
  const edges = svg.querySelectorAll('.wire-edge');
  const touchingEdges = [];
  edges.forEach(p => {
    const f = p.getAttribute('data-from'), t = p.getAttribute('data-to');
    if(draggedIdSet.has(f) || draggedIdSet.has(t) || _isPortOfDragged(f) || _isPortOfDragged(t)){
      touchingEdges.push(p);
    }
  });
  // Same for the highlighted wire-end dots — they sit at the wire
  // endpoints and need to follow when a wired node is dragged.
  const endDots = svg.querySelectorAll('.wire-end-dot');
  const touchingDots = [];
  endDots.forEach(d => {
    const f = d.getAttribute('data-from'), t = d.getAttribute('data-to');
    if(draggedIdSet.has(f) || draggedIdSet.has(t) || _isPortOfDragged(f) || _isPortOfDragged(t)){
      touchingDots.push(d);
    }
  });

  function _wireGetEdgePath2(fromId, toId, dragMap, midXOffset, y1Off, y2Off, midYOffset, obstacles, edgeKey){
    // Reads moving nodes from dragMap, stationary endpoints from the DOM.
    // midXOffset / midYOffset / y1Off / y2Off preserve the lane offsets
    // assigned at render time so each wire keeps its shape while being dragged.
    function getXYWH(id){
      if(dragMap.has(id)){
        const d = dragMap.get(id);
        return { x: d.x, y: d.y, w: d.w, h: d.h };
      }
      const r = svg.querySelector('.wire-node[data-node-id="' + id.replace(/"/g, '\\"') + '"] rect');
      if(!r){
        // 16fc: the Simple hub's ports are dots, not nodes \u2014 anchor on the dot so
        // a wire into / out of the switcher follows a dragged source or destination.
        const c = svg.querySelector('.wire-hub-port[data-port-id="' + id.replace(/"/g, '\\"') + '"]');
        return c ? { x: parseFloat(c.getAttribute('cx')), y: parseFloat(c.getAttribute('cy')), w: 0, h: 0 } : null;
      }
      return {
        x: parseFloat(r.getAttribute('x')),
        y: parseFloat(r.getAttribute('y')),
        w: parseFloat(r.getAttribute('width')),
        h: parseFloat(r.getAttribute('height')),
      };
    }
    const a = getXYWH(fromId), b = getXYWH(toId);
    if(!a || !b) return null;
    // Source LEFT (right edge) → dest RIGHT (left edge).
    const x1 = a.x + a.w, y1 = a.y + a.h / 2;
    const x2 = b.x,       y2 = b.y + b.h / 2;
    const adjY1 = y1 + (parseFloat(y1Off) || 0);
    const adjY2 = y2 + (parseFloat(y2Off) || 0);
    const midX = (x1 + x2) / 2;
    const wireStyle = (typeof wireSettings === 'object' && wireSettings && wireSettings.wireStyle) ? wireSettings.wireStyle : 'curved';
    const adjustedMidX = midX + (parseFloat(midXOffset) || 0);
    const customY = parseFloat(midYOffset) || 0;
    // 16jg: a hand-shaped route keeps its shape while a tile is dragged (the stubs stretch).
    if(edgeKey && wireStyle === 'orthogonal'){ const _rt = _wireGetEdgeRoute(edgeKey); if(_rt){ const _rp = _wireRoutePath(x1, adjY1, x2, adjY2, _rt); if(_rp) return _rp; } }
    // 16ej: dodge tiles WHILE dragging too (same router as the render).
    if(obstacles && obstacles.length && Math.abs(customY) < 0.5){
      const _routed = _wireAutoRoute(x1, adjY1, x2, adjY2, wireStyle, obstacles, adjustedMidX, (adjY1 + adjY2) / 2);   // 16en: own tiles included
      if(_routed) return _routed;
    }
    if(wireStyle === 'orthogonal'){
      if(Math.abs(customY) > 0.5){
        const adjustedMidY = (adjY1 + adjY2) / 2 + customY;
        const kneeHalf = 40;
        return 'M' + x1 + ' ' + adjY1 + ' H' + (adjustedMidX - kneeHalf) + ' V' + adjustedMidY + ' H' + (adjustedMidX + kneeHalf) + ' V' + adjY2 + ' H' + x2;
      }
      return 'M' + x1 + ' ' + adjY1 + ' H' + adjustedMidX + ' V' + adjY2 + ' H' + x2;
    }
    // Curved bezier: shift control points by customX AND customY.
    return 'M' + x1 + ' ' + adjY1 + ' C' + adjustedMidX + ' ' + (adjY1 + customY) + ', ' + adjustedMidX + ' ' + (adjY2 + customY) + ', ' + x2 + ' ' + adjY2;
  }

  function mv(ev2){
    const dx = (ev2.clientX - sx) * scaleX;
    const dy = (ev2.clientY - sy) * scaleY;
    if(!didDrag && (Math.abs(dx) > 3 || Math.abs(dy) > 3)){
      didDrag = true;
      group.style.cursor = 'grabbing';
    }
    if(!didDrag) return;
    const dragMap = new Map();
    dragNodes.forEach(n => {
      const nx = n.startX + dx;
      const ny = n.startY + dy;
      n.rect.setAttribute('x', nx);
      n.rect.setAttribute('y', ny);
      if(n.text){
        n.text.setAttribute('x', nx + n.textDX);
        n.text.setAttribute('y', ny + n.textDY);
      }
      if(n.img){
        n.img.setAttribute('x', nx + n.imgDX);
        n.img.setAttribute('y', ny + n.imgDY);
      }
      if(n.fos){
        for(let k = 0; k < n.fos.length; k++){
          n.fos[k].el.setAttribute('x', nx + n.fos[k].dx);
          n.fos[k].el.setAttribute('y', ny + n.fos[k].dy);
        }
      }
      // Move every circle in the node (connector dots, router port dots,
      // hit-test circles) by the same delta from their original positions.
      if(n.circles){
        for(let k = 0; k < n.circles.length; k++){
          const c = n.circles[k];
          c.el.setAttribute('cx', nx + c.dx);
          c.el.setAttribute('cy', ny + c.dy);
        }
      }
      if(n.thumbs){
        for(let k = 0; k < n.thumbs.length; k++){
          const th = n.thumbs[k];
          th.el.setAttribute('x', nx + th.dx);
          th.el.setAttribute('y', ny + th.dy);
        }
      }
      n.lastX = nx; n.lastY = ny;
      dragMap.set(n.id, { x: nx, y: ny, w: n.w, h: n.h });
    });
    // Live-position the dragged routers' ports so their port-wires (stored
    // under rip:/rop: ids, not the router node id) route to the new spot.
    Object.keys(origPortXY).forEach(pid => {
      dragMap.set(pid, { x: origPortXY[pid].x + dx, y: origPortXY[pid].y + dy, w: 0, h: 0 });
    });
    if(typeof _wireHubGhostCheck === 'function') _wireHubGhostCheck(svg, dragMap);   // 16fd: ghost the switcher over nodes
    const _obsAll = _wireCollectNodeRects(svg);   // 16ej: current tile rects (moving ones already updated above)
    touchingEdges.forEach(p => {
      // Self-loop on a dragged router: both endpoints move with the tile, so
      // just translate the whole path (re-render rebuilds it clean on drop).
      const _ef = p.getAttribute('data-from') || '', _et = p.getAttribute('data-to') || '';
      if(_ef.indexOf('rop:') === 0 && _et.indexOf('rip:') === 0 && _ef.split(':')[1] === _et.split(':')[1] && draggedRouterIds.has(_ef.split(':')[1])){
        p.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')');
        return;
      }
      const midOffset = p.getAttribute('data-mid-offset');
      const midYOff   = p.getAttribute('data-mid-y-offset');
      const y1Off     = p.getAttribute('data-y1-offset');
      const y2Off     = p.getAttribute('data-y2-offset');
      const d = _wireGetEdgePath2(p.getAttribute('data-from'), p.getAttribute('data-to'), dragMap, midOffset, y1Off, y2Off, midYOff, _obsAll, p.getAttribute('data-edge-key'));
      if(d) p.setAttribute('d', d);
    });
    // Wire-end termination dots — keep them stuck to the endpoint that
    // belongs to the node being dragged.
    touchingDots.forEach(d => {
      const fromId = d.getAttribute('data-from');
      const toId   = d.getAttribute('data-to');
      const end    = d.getAttribute('data-end');
      const y1Off  = parseFloat(d.getAttribute('data-y1-offset')) || 0;
      const y2Off  = parseFloat(d.getAttribute('data-y2-offset')) || 0;
      function look(id){
        if(dragMap.has(id)) return dragMap.get(id);
        const r = svg.querySelector('.wire-node[data-node-id="' + id.replace(/"/g, '\\"') + '"] rect');
        if(!r) return null;
        return {
          x: parseFloat(r.getAttribute('x')),
          y: parseFloat(r.getAttribute('y')),
          w: parseFloat(r.getAttribute('width')),
          h: parseFloat(r.getAttribute('height')),
        };
      }
      if(end === 'from'){
        const a = look(fromId); if(!a) return;
        d.setAttribute('cx', a.x + a.w);
        d.setAttribute('cy', a.y + a.h / 2 + y1Off);
      } else {
        const b = look(toId); if(!b) return;
        d.setAttribute('cx', b.x);
        d.setAttribute('cy', b.y + b.h / 2 + y2Off);
      }
    });
  }
  function up(ev2){
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
    group.style.cursor = '';
    if(didDrag){
      if(typeof pushUndo === 'function') pushUndo();
      if(!(wireSettings && wireSettings.wireView === 'advanced') && typeof _slbFreeze === 'function') _slbFreeze();   /* 16lb-simple: the other tiles stay where they are drawn */
      if(typeof wireLayout === 'undefined' || wireLayout === null) wireLayout = {};
      dragNodes.forEach(n => {
        // Advanced instances persist into their wireAdvanced arrays
        // (not wireLayout) so they survive Reset Layout independently.
        if(wireAdvanced){
          if(n.id.indexOf('asrc:') === 0 && Array.isArray(wireAdvanced.sources)){
            const inst = wireAdvanced.sources.find(s => s.id === n.id.slice(5));
            if(inst){ inst.x = n.lastX; inst.y = n.lastY; return; }
          }
          if(n.id.indexOf('adst:') === 0 && Array.isArray(wireAdvanced.dests)){
            const inst = wireAdvanced.dests.find(d => d.id === n.id.slice(5));
            if(inst){ inst.x = n.lastX; inst.y = n.lastY; return; }
          }
          if(n.id.indexOf('adsm:') === 0 && Array.isArray(wireAdvanced.dsms)){
            const inst = wireAdvanced.dsms.find(d => d.id === n.id.slice(5));
            if(inst){ inst.x = n.lastX; inst.y = n.lastY; return; }
          }
          if(n.id.indexOf('device:') === 0 && Array.isArray(wireAdvanced.devices)){   // 16jd
            const inst = wireAdvanced.devices.find(d => d.id === n.id.slice(7));
            if(inst){ inst.x = n.lastX; inst.y = n.lastY; return; }
          }
          if(n.id.indexOf('router:') === 0 && Array.isArray(wireAdvanced.routers)){
            const inst = wireAdvanced.routers.find(r => r.id === n.id.slice(7));
            if(inst){ inst.x = n.lastX; inst.y = n.lastY; return; }
          }
        }
        wireLayout[n.id] = { x: n.lastX, y: n.lastY };
      });
      if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
      _wireRender();
    } else {
      // Click — modifier key toggles additive selection.
      const additive = !!(ev2 && (ev2.shiftKey || ev2.metaKey || ev2.ctrlKey));
      _wireSelectNode(nodeId, additive);
    }
  }
  window.addEventListener('mousemove', mv);
  window.addEventListener('mouseup', up);
}
function _wireAlignSelectedRects(){
  const out = [];
  if(!wireSettings || wireSettings.wireView !== 'advanced') return out;
  _wireState.selectedNodes.forEach(id => { const r = _wireAdvNodeRect(id); if(r) out.push(r); });
  return out;
}
function _wireAlignSelected(mode){
  const rs = _wireAlignSelectedRects();
  if(rs.length < 2) return;
  let L = Infinity, T = Infinity, R = -Infinity, B = -Infinity;
  rs.forEach(r => { L = Math.min(L, r.x); T = Math.min(T, r.y); R = Math.max(R, r.x + r.w); B = Math.max(B, r.y + r.h); });
  const cx = (L + R) / 2, cy = (T + B) / 2;
  if(typeof pushUndo === 'function') pushUndo();
  rs.forEach(r => {
    if(mode === 'left')        r.obj.x = L;
    else if(mode === 'center') r.obj.x = Math.round(cx - r.w / 2);
    else if(mode === 'right')  r.obj.x = R - r.w;
    else if(mode === 'top')    r.obj.y = T;
    else if(mode === 'middle') r.obj.y = Math.round(cy - r.h / 2);
    else if(mode === 'bottom') r.obj.y = B - r.h;
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}
// 16ep: Distribute — equal gaps between 3+ selected tiles (outer two stay put),
// horizontally, vertically or both ("Evenly"), like Keynote's Distribute menu.
function _wireDistributeSelected(axis){
  const rs = _wireAlignSelectedRects();
  if(rs.length < 3) return;
  if(typeof pushUndo === 'function') pushUndo();
  function spread(key, size){
    const arr = rs.slice().sort((a, b) => a[key] - b[key]);
    const first = arr[0], last = arr[arr.length - 1];
    const span = (last[key] + last[size]) - first[key];
    const total = arr.reduce((s, r) => s + r[size], 0);
    const gap = (span - total) / (arr.length - 1);
    let pos = first[key];
    arr.forEach(r => { r.obj[key] = Math.round(pos); pos += r[size] + gap; });
  }
  if(axis === 'h' || axis === 'both') spread('x', 'w');
  if(axis === 'v' || axis === 'both') spread('y', 'h');
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}
function _wireAlignPanelDragStart(ev){
  if(ev.button !== 0) return;
  if(ev.target && ev.target.closest && ev.target.closest('button')) return;
  const panel = document.getElementById('wire-align-panel'); if(!panel) return;
  const host = panel.offsetParent || panel.parentElement; if(!host) return;
  const pr = panel.getBoundingClientRect(), hr = host.getBoundingClientRect();
  _wapDrag = { dx: ev.clientX - pr.left, dy: ev.clientY - pr.top, hr: hr, w: pr.width, h: pr.height };
  panel.classList.add('wap-floating');
  panel.style.left = (pr.left - hr.left) + 'px'; panel.style.top = (pr.top - hr.top) + 'px'; panel.style.transform = 'none';
  ev.preventDefault(); ev.stopPropagation();
  function mv(e){
    if(!_wapDrag) return;
    let x = e.clientX - _wapDrag.dx - _wapDrag.hr.left, y = e.clientY - _wapDrag.dy - _wapDrag.hr.top;
    x = Math.max(0, Math.min(_wapDrag.hr.width - _wapDrag.w, x));
    y = Math.max(0, Math.min(_wapDrag.hr.height - _wapDrag.h, y));
    panel.style.left = x + 'px'; panel.style.top = y + 'px';
  }
  function up(){
    document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
    _wapDrag = null;   // 16er: position lives only while the panel is showing
  }
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
}
// 16eq (Omar): the panel's corner button is UNDO — mistakes while aligning /
// distributing are one click away. Docking moved to double-click on the header.
function _wireAlignUndo(){ if(typeof doUndo === 'function') doUndo(); }
function _wireAlignPanelDock(){
  const panel = document.getElementById('wire-align-panel'); if(!panel) return;
  panel.classList.remove('wap-floating'); panel.style.left = ''; panel.style.top = ''; panel.style.transform = '';
  if(wireSettings && wireSettings.alignPanelPos) delete wireSettings.alignPanelPos;   // legacy key from 16ep saves
}
