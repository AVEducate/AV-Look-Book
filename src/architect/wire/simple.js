/* ═══ architect/wire/simple.js ═══ Wire, what happens: the Simple drawing and its handles ═══ */
/* Delete / Backspace on Simple: the selected cable, else the selected tiles */
function _slbDeleteKey(){
  if(typeof _wireState !== 'object' || !_wireState) return false;
  const ek = _wireState.selectedEdgeKey;
  if(ek && ek.indexOf('simple:') === 0){ _wireState.selectedEdgeKey = null; _slbDeleteCable(ek); return true; }
  const sel = Array.from(_wireState.selectedNodes || []).filter(function(n){ return !!_slbKind(n); });
  if(!sel.length) return false;
  _slbRemoveTiles(sel);
  return true;
}
/* the Simple drawing (live, or headless for a sheet: print) */
function _slbRenderDiagram(container, print){
  const st = _slbState(), it = st.items;
  if(!print){ container.ondragover = _cmSimpleDragOver; container.ondrop = _cmSimpleDrop; }   /* (4) every card drops here */
  if(it.src.length === 0 && it.dst.length === 0 && it.dsm.length === 0){
    container.innerHTML = '<div style="text-align:center;color:var(--text3);padding:80px 20px;font-size:13px;font-style:italic">No signal flow yet. Add destinations, layer content, or DSMs in the Video Presets view to see the diagram light up here.</div>';
    return;
  }
  if(typeof wireLayout === 'undefined' || wireLayout === null) wireLayout = {};
  if(typeof wireThumbnails === 'undefined' || wireThumbnails === null) wireThumbnails = {};
  _slbSettleOnce();   /* 16lc-fix (S1): an older drawing makes room for the taller router, once (screen, Look Book, Wire sheet) */
  if(!print){   /* a router box being typed in when the drawing is redrawn (a click elsewhere starts a box-select): its text is kept first */
    const ae = document.activeElement;
    if(ae && ae.tagName === 'INPUT' && container.contains(ae) && ae.value !== ae.defaultValue){
      if(ae.classList.contains('wire-hub-name')) _slbSetTitle(ae.value, true);
      else if(ae.classList.contains('slb-pt')) _slbSetPt(ae.dataset.slbSide, parseInt(ae.dataset.slbRow, 10), ae.value, true);
    }
  }
  const g = _slbGeo(st), S = _SLB, hub = g.hub;
  const ro = print || false;   /* the phone shows the drawing, it does not edit it (no taps under 44 px) */
  const pid = print ? null : _wireState.activePreset;
  const selSet = print ? new Set() : _wireState.selectedNodes;
  const selEdge = print ? null : _wireState.selectedEdgeKey;
  /* the preset filter: what a look does not use fades (as today) */
  const activeSet = new Set();
  if(pid !== null){
    const ed = _wireBuildEdges(pid);
    Object.keys(ed.destEdges).forEach(function(n){ activeSet.add('src:' + n); ed.destEdges[n].forEach(function(sid){ activeSet.add('dst:' + sid); }); });
    Object.keys(ed.dsmEdges).forEach(function(n){ activeSet.add('src:' + n); ed.dsmEdges[n].forEach(function(d){ activeSet.add('dsm:' + d); }); });
    it.mv.forEach(function(m){ activeSet.add(m.key); });
  }
  const positions = {};
  Object.keys(g.tiles).forEach(function(k){ positions[k] = { x: g.tiles[k].x, y: g.tiles[k].y, w: S.TW, h: S.TH }; });
  positions.hub = { x: hub.x, y: hub.y, w: hub.w, h: hub.h };
  const portY = function(i){ return hub.y + S.TOP + i * S.ROW + S.ROW / 2; };
  /* viewBox: the drawing plus the near-endless workspace, squared (as today) */
  let bbL = 0, bbT = 0, bbR = 0, bbB = 0, first = true;
  Object.keys(positions).forEach(function(k){ const p = positions[k]; if(first){ bbL = p.x; bbT = p.y; bbR = p.x + p.w; bbB = p.y + p.h; first = false; } else { bbL = Math.min(bbL, p.x); bbT = Math.min(bbT, p.y); bbR = Math.max(bbR, p.x + p.w); bbB = Math.max(bbB, p.y + p.h); } });
  bbL -= S.PAD; bbT -= S.PAD; bbR += S.PAD; bbB += S.PAD;
  const contentW = Math.max(bbR - bbL, 1), contentH = Math.max(bbB - bbT, 1);
  const PADI = 2200; bbL -= PADI; bbT -= PADI; bbR += PADI; bbB += PADI;
  { const w0 = bbR - bbL, h0 = bbB - bbT; if(w0 > h0){ bbT -= (w0 - h0) / 2; bbB += (w0 - h0) / 2; } else if(h0 > w0){ bbL -= (h0 - w0) / 2; bbR += (h0 - w0) / 2; } }
  const bbW = bbR - bbL, bbH = bbB - bbT;
  /* cables */
  const cables = [];
  st.ins.forEach(function(k, i){ if(k && positions[k]) cables.push({ key: k, side: 'in', row: i, from: k, to: 'hin:' + i }); });
  st.outs.forEach(function(k, j){ if(k && positions[k]) cables.push({ key: k, side: 'out', row: j, from: 'hout:' + j, to: k }); });
  const wireStyle = 'orthogonal';
  const rects = _wireRectsFromPositions(positions, null);
  const nIn = cables.filter(function(c){ return c.side === 'in'; }).length, nOut = cables.length - nIn;
  const SPc = function(n){ return Math.max(4, Math.min(32, (S.HUB_GAP * 0.7) / Math.max(1, n))); };
  let svgEdges = '', svgDots = '', kIn = 0, kOut = 0;
  cables.forEach(function(c){
    const t = positions[c.key];
    const x1 = (c.side === 'in') ? t.x + t.w : hub.x + hub.w, y1 = (c.side === 'in') ? t.y + t.h / 2 : portY(c.row);
    const x2 = (c.side === 'in') ? hub.x : t.x, y2 = (c.side === 'in') ? portY(c.row) : t.y + t.h / 2;
    const ek = _slbCableKey(c.key, c.row);
    const idx = (c.side === 'in') ? kIn++ : kOut++, cnt = (c.side === 'in') ? nIn : nOut;
    const orthoOffset = (idx - (cnt - 1) / 2) * SPc(cnt);
    const cX = _wireGetEdgeOffset(ek), cY = _wireGetEdgeYOffset(ek);
    const loX = Math.min(x1, x2) + 14, hiX = Math.max(x1, x2) - 14;
    let midX = (x1 + x2) / 2 + orthoOffset + cX; if(hiX > loX) midX = Math.max(loX, Math.min(hiX, midX));
    const route = _wireGetEdgeRoute(ek);
    let path = route ? _wireRoutePath(x1, y1, x2, y2, route) : null;
    if(!path){
      if(Math.abs(cY) > 0.5){ const mY = (y1 + y2) / 2 + cY, k1 = (hiX > loX) ? Math.max(loX, midX - 40) : midX - 40, k2 = (hiX > loX) ? Math.min(hiX, midX + 40) : midX + 40; path = 'M' + x1 + ' ' + y1 + ' H' + k1 + ' V' + mY + ' H' + k2 + ' V' + y2 + ' H' + x2; }
      else path = 'M' + x1 + ' ' + y1 + ' H' + midX + ' V' + y2 + ' H' + x2;
      if(Math.abs(cX) < 0.5 && Math.abs(cY) < 0.5){ const rr = _wireAutoRoute(x1, y1, x2, y2, wireStyle, rects, midX, (y1 + y2) / 2); if(rr) path = rr; }
    }
    const kd = _slbKind(c.key), o = st.all[c.key];
    const es = (kd === 'src') ? _wireEdgeStyle(o.name) : (kd === 'mv' ? _cmMvEdgeStyle(o.id, _cmMvC()) : _wireDestEdgeStyle(kd, o.id, _wireNodeColor(kd === 'dst' ? 'dest' : 'dsm', o.id)));
    const col = es ? es.color : 'var(--n-cyan)';
    const hi = !print && (selSet.has(c.key) || selSet.has('hub'));
    const dim = (pid !== null) && !activeSet.has(c.key);
    const stroke = hi ? _wireRgba(col, 0.95) : _wireRgba(col, 0.7);
    const sw = hi ? '3.4' : ((es && es.typed && es.sw) ? String(es.sw) : '2.8');
    if(!print) svgEdges += '<path class="wire-edge-hit" data-edge-key="' + _esc(ek) + '" d="' + path + '" stroke="rgba(0,0,0,0.001)" stroke-width="16" fill="none" pointer-events="stroke" style="cursor:pointer"/>';
    svgEdges += '<path class="wire-edge wire-adv-edge slb-edge' + ((es && es.typed) ? ' wire-typed-edge' : '') + (dim ? ' wire-edge-dim' : '') + '" data-edge-key="' + _esc(ek) + '" data-from="' + _esc(c.from) + '" data-to="' + _esc(c.to) + '" data-mid-offset="' + orthoOffset + '" data-mid-y-offset="' + cY + '" data-y1-offset="0" data-y2-offset="0" d="' + path + '" stroke="' + stroke + '" stroke-width="' + sw + '" fill="none"' + _wireEdgeExtraAttrs(es) + ' style="cursor:pointer"/>';
    if(hi){
      const ring = _wireRgba(col, 0.95);
      svgDots += '<circle class="wire-end-dot" data-end="from" data-from="' + _esc(c.from) + '" data-to="' + _esc(c.to) + '" data-edge-key="' + _esc(ek) + '" data-y1-offset="0" data-y2-offset="0" cx="' + x1 + '" cy="' + y1 + '" r="4" fill="#ffffff" stroke="' + ring + '" stroke-width="1.4" pointer-events="all" style="cursor:grab"/>';
      svgDots += '<circle class="wire-end-dot" data-end="to" data-from="' + _esc(c.from) + '" data-to="' + _esc(c.to) + '" data-edge-key="' + _esc(ek) + '" data-y1-offset="0" data-y2-offset="0" cx="' + x2 + '" cy="' + y2 + '" r="4" fill="#ffffff" stroke="' + ring + '" stroke-width="1.4" pointer-events="all" style="cursor:grab"/>';
    }
    if(!print && selEdge === ek){   /* Advanced's handles: one per straight run, else the midpoint handle */
      const hp = _wireRoutePolyline(path);
      if(hp && _wireRouteFromPoints(hp)){
        for(let si = 1; si < hp.length; si++){
          const P = hp[si - 1], Q = hp[si], horiz = Math.abs(Q[1] - P[1]) < 0.01, len = horiz ? Math.abs(Q[0] - P[0]) : Math.abs(Q[1] - P[1]);
          if(len < 16) continue;
          const hx = (P[0] + Q[0]) / 2, hy = (P[1] + Q[1]) / 2;
          svgDots += '<rect class="wire-seg-handle" data-edge-key="' + _esc(ek) + '" data-seg="' + (si - 1) + '" data-orient="' + (horiz ? 'h' : 'v') + '" x="' + (hx - 5) + '" y="' + (hy - 5) + '" width="10" height="10" rx="2" fill="#ffffff" stroke="' + col + '" stroke-width="2" style="cursor:' + (horiz ? 'ns-resize' : 'ew-resize') + '"/>';
        }
      } else svgDots += '<circle class="wire-mid-handle" data-edge-key="' + _esc(ek) + '" cx="' + midX + '" cy="' + ((y1 + y2) / 2 + cY) + '" r="7" fill="#ffffff" stroke="' + col + '" stroke-width="2.2" style="cursor:move"/>';
    }
  });
  /* tiles and the router */
  let svgNodes = '';
  const cabled = new Set(st.ins.concat(st.outs).filter(Boolean));
  st.on.src.concat(st.on.out).forEach(function(o){
    const p = g.tiles[o.key]; if(!p) return;
    const op = (pid !== null && !activeSet.has(o.key)) ? 0.25 : 1;
    svgNodes += _slbTileSVG(o.key, p, o, !print && selSet.has(o.key), ro, cabled.has(o.key), op);
  });
  { const r = _slbRouter(st), sel = !print && selSet.has('hub');
    let s = '<g class="wire-node wire-hub" data-node-id="hub" data-node-type="hub">';
    s += '<rect x="' + hub.x + '" y="' + hub.y + '" width="' + hub.w + '" height="' + hub.h + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
    s += '<foreignObject x="' + hub.x + '" y="' + hub.y + '" width="' + hub.w + '" height="' + hub.h + '">' + _slbRouterTileHTML(r, sel, ro) + '</foreignObject>';
    s += _wtlPicSVG('hub', 'hub', _slbM(), hub.x, hub.y, hub.w, r.title, ro);   /* 16ld-tools: the picture box (read only on a sheet and the phone) */
    for(let i = 0; i < r.nIn; i++){
      s += '<circle class="wire-hub-port" data-port-id="hin:' + i + '" cx="' + hub.x + '" cy="' + portY(i) + '" r="5" fill="rgba(255,138,61,0.95)" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
      if(!ro) s += '<circle class="wire-hub-port slb-rport wire-adv-rport-in' + (st.ins[i] ? ' has-cable' : '') + '" data-port-id="hin:' + i + '" cx="' + hub.x + '" cy="' + portY(i) + '" r="16" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
    }
    for(let j = 0; j < r.nOut; j++){
      s += '<circle class="wire-hub-port" data-port-id="hout:' + j + '" cx="' + (hub.x + hub.w) + '" cy="' + portY(j) + '" r="5" style="fill:rgba(var(--n-cyan-rgb),0.95)" stroke="#0a0e16" stroke-width="1.5" pointer-events="none"/>';
      if(!ro) s += '<circle class="wire-hub-port slb-rport wire-adv-connector' + (st.outs[j] ? ' has-cable' : '') + '" data-port-id="hout:' + j + '" cx="' + (hub.x + hub.w) + '" cy="' + portY(j) + '" r="16" fill="transparent" pointer-events="all" style="cursor:crosshair"/>';
    }
    svgNodes += s + '</g>'; }
  const zoom = print ? 1 : _wireGetZoom();
  container.innerHTML = '<svg viewBox="' + bbL + ' ' + bbT + ' ' + bbW + ' ' + bbH + '" width="' + (bbW * zoom) + '" height="' + (bbH * zoom) + '" data-content-w="' + contentW + '" data-content-h="' + contentH + '" data-slb="1" style="display:block;margin:0 auto;max-width:none">' + _wireMarkerDefsSVG() + svgEdges + svgNodes + svgDots + '</svg>';
  const svgEl = container.querySelector('svg');
  _wireHubGhostCheck(svgEl, null);   /* 16fd: the router goes see-through over a tile */
  _wireApplyLineHops(svgEl);   /* 16jf: crossings hop */
  if(print) return;
  _wireUpdateZoomReadout();
  container.querySelectorAll('.wire-node').forEach(function(el){
    el.addEventListener('mousedown', function(ev){
      const t = ev.target, cl = (t && t.classList) ? t.classList : null;
      if(cl && (cl.contains('slb-dot') || cl.contains('slb-rport') || cl.contains('slb-x'))) return;
      const tag = (t && t.tagName) || '';
      if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'OPTION') return;
      _wireStartNodeDrag(ev, this.dataset.nodeId);
    });
  });
  container.querySelectorAll('.wire-hub-name').forEach(function(inp){ inp.addEventListener('keydown', function(ev){ ev.stopPropagation(); if(ev.key === 'Enter'){ ev.preventDefault(); inp.blur(); } }); });
  container.querySelectorAll('.slb-dot, .slb-rport').forEach(function(el){ el.addEventListener('mousedown', function(ev){ _slbPointDown(ev, this.dataset.slbKey || this.dataset.portId || ''); }); });
  container.querySelectorAll('.slb-x').forEach(function(el){
    el.addEventListener('mousedown', function(ev){ ev.preventDefault(); ev.stopPropagation(); });
    el.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); _slbRemoveTiles([this.dataset.slbKey]); });
  });
  container.querySelectorAll('.wire-end-dot').forEach(function(el){ el.addEventListener('mousedown', function(ev){ _slbStartEndDrag(ev, this.dataset.edgeKey, this.dataset.end === 'from' ? 'from' : 'to'); }); });
  container.querySelectorAll('.slb-edge, .wire-edge-hit').forEach(function(el){
    el.addEventListener('mousedown', function(ev){
      ev.stopPropagation();
      const ek = el.getAttribute('data-edge-key'), now = Date.now();
      if(_wireEdgeLastClick && _wireEdgeLastClick.id === ek && (now - _wireEdgeLastClick.t) < 400){ _wireEdgeLastClick = null; _wireState.selectedEdgeKey = null; _slbDeleteCable(ek); return; }   /* 16et: a double-click deletes it */
      _wireEdgeLastClick = { id: ek, t: now };
      _wireState.selectedNodes.clear();
      _wireState.selectedEdgeKey = (_wireState.selectedEdgeKey === ek) ? null : ek;
      _wireRender();
    });
  });
  container.querySelectorAll('.wire-mid-handle').forEach(function(h){ h.addEventListener('mousedown', _wireStartMidHandleDrag); });
  container.querySelectorAll('.wire-seg-handle').forEach(function(h){ h.addEventListener('mousedown', _wireStartSegHandleDrag); h.addEventListener('dblclick', function(ev){ ev.stopPropagation(); ev.preventDefault(); _wireResetEdgeRoute(this.getAttribute('data-edge-key')); }); });
  if(svgEl) svgEl.addEventListener('mousedown', function(ev){ if(ev.target === svgEl) _wireStartMarquee(ev, container); });
}
/* a press on a point: a plugged point hands you its cable's end (Advanced 16jg), a free one draws a new cable */
function _slbPointDown(ev, pid){
  const st = _slbState();
  if(/^h(in|out):\d+$/.test(pid)){
    const side = pid.charAt(1) === 'i' ? 'in' : 'out', row = parseInt(pid.split(':')[1], 10), k = (side === 'in' ? st.ins : st.outs)[row];
    if(k){ _slbStartEndDrag(ev, _slbCableKey(k, row), side === 'in' ? 'to' : 'from'); return; }
    _slbStartCable(ev, { side: side, row: row }); return;
  }
  if(!st.all[pid]) return;
  const r = _slbRowOf(st, pid);
  if(r){ _slbStartEndDrag(ev, _slbCableKey(pid, r.row), r.side === 'in' ? 'from' : 'to'); return; }
  _slbStartCable(ev, { key: pid });
}
function _slbCurve(ax, ay, bx, by){ const m = (ax + bx) / 2; return 'M' + ax + ' ' + ay + ' C' + m + ' ' + ay + ', ' + m + ' ' + by + ', ' + bx + ' ' + by; }   /* 16jg: curved while it moves */
/* an END of a cable grabbed (a plugged point, or an end dot of the selected cable) and dropped elsewhere */
function _slbStartEndDrag(ev, ek, end){
  ev.preventDefault(); ev.stopPropagation();
  const svg = document.querySelector('#wire-diagram svg'); if(!svg) return;
  const pathEl = Array.prototype.find.call(svg.querySelectorAll('path.slb-edge'), function(p){ return p.getAttribute('data-edge-key') === ek; }); if(!pathEl) return;
  const c = _slbCableOf(ek); if(!c) return;
  const segs = _wireParsePathSegs(pathEl.getAttribute('data-hop-src') || pathEl.getAttribute('d')); if(!segs || !segs.length) return;
  const last = segs[segs.length - 1], fixX = (end === 'to') ? segs[0].x : last.x, fixY = (end === 'to') ? segs[0].y : last.y;
  const rect = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, kx = vb.width / rect.width, ky = vb.height / rect.height;
  const tmp = _slbTemp(svg, pathEl.getAttribute('stroke'));
  pathEl.style.opacity = '0.22';
  const hitP = Array.prototype.find.call(svg.querySelectorAll('path.wire-edge-hit'), function(p){ return p.getAttribute('data-edge-key') === ek; }); if(hitP) hitP.style.pointerEvents = 'none';
  let moved = false;
  function mv(e2){
    const mx = vb.x + (e2.clientX - rect.left) * kx, my = vb.y + (e2.clientY - rect.top) * ky; moved = true;
    tmp.setAttribute('d', (end === 'to') ? _slbCurve(fixX, fixY, mx, my) : _slbCurve(mx, my, fixX, fixY));
  }
  function up(e2){
    window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up);
    if(tmp.parentNode) tmp.parentNode.removeChild(tmp);
    pathEl.style.opacity = ''; if(hitP) hitP.style.pointerEvents = '';
    if(!moved){ _wireRender(); return; }
    const hit = _slbHit(e2);
    /* which end moves: the router end (a row) or the tile end (a tile of the same kind) */
    const routerEnd = (c.side === 'in') ? (end === 'to') : (end === 'from');
    const fixed = routerEnd ? { key: c.key } : { side: c.side, row: c.row }, cur = routerEnd ? { side: c.side, row: c.row } : { key: c.key };
    if(hit && _wcrSlbRefuse(fixed, hit, cur, e2)){ _wireRender(); return; }   /* (9) the end let go on a point of the fixed end's kind: the cable stays, a warning */
    let done = false;
    if(hit && routerEnd && hit.row != null) done = _slbMoveEnd(ek, 'row', hit.row);   /* the row under the pointer, on the cable's side */
    else if(hit && !routerEnd && hit.key) done = _slbMoveEnd(ek, 'tile', hit.key);
    if(!done) _wireRender();   /* open canvas, or the same point: the cable stays */
  }
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
}
/* 16lb-simple: _cmMvSimplePic is gone: a multiviewer tile on Simple is the Advanced one (_cmMvAdvTileHTML, _cmMvAdvThumbSvg) */
function _cmSimpleDragOver(ev){ ev.preventDefault(); try{ ev.dataTransfer.dropEffect='copy'; }catch(e){} }
function _cmSimpleDrop(ev){   /* 16lb-simple (4): any side-panel card; one tile per item (a second drop moves its tile), cabled to the router's next free row */
  ev.preventDefault();
  let raw=''; try{ raw=ev.dataTransfer.getData('text/plain')||''; }catch(e){}
  const k=/^wire-adv-(source|dest|dsm|mv):([\s\S]+)$/.exec(raw); if(!k||!wireSettings) return;
  const svgEl=ev.currentTarget&&ev.currentTarget.querySelector?ev.currentTarget.querySelector('svg'):null; let x=null, y=null;
  if(svgEl){ const r=svgEl.getBoundingClientRect(), vb=svgEl.viewBox&&svgEl.viewBox.baseVal; if(vb&&r.width&&r.height){ x=Math.round(vb.x+(ev.clientX-r.left)*(vb.width/r.width)-_SLB.TW/2); y=Math.round(vb.y+(ev.clientY-r.top)*(vb.height/r.height)-_SLB.TH/2); } }   /* centred on the pointer, as an Advanced drop */
  _slbDropCard({ source:'src', dest:'dst', dsm:'dsm', mv:'mv' }[k[1]], k[2], x, y);
}
