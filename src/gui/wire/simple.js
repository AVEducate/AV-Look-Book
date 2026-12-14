/* ═══ gui/wire/simple.js ═══ Wire, what is drawn: the Simple drawing and its handles ═══ */
/* 16lb-simple: the old switcher's geometry, its row table, its live tile and its printed replica (_wireHubGeom, _wireHubRouter,
   _wireHubLiveSVG, _wireHubTileSVG) are gone: Simple draws the Advanced router tile (_slbRouterTileHTML) and prints what it draws. */

// 16fd (Omar): "ghost while over nodes" — the Simple switcher goes translucent
// with an amber edge whenever its box overlaps a source / destination / AUX
// node: live while dragging (either the hub or a node) and at rest after a
// drop. Nothing is blocked; the tile just shows you what's underneath.
function _wireHubGhostCheck(svg, dragMap){
  if(!svg) return;
  const hubG = svg.querySelector('.wire-node[data-node-id="hub"]');
  if(!hubG) return;
  const rectOf = function(id, g){
    if(dragMap && dragMap.has(id)){ const d = dragMap.get(id); return { x: d.x, y: d.y, w: d.w, h: d.h }; }
    const r = g.querySelector('rect');
    return r ? { x: parseFloat(r.getAttribute('x')), y: parseFloat(r.getAttribute('y')), w: parseFloat(r.getAttribute('width')), h: parseFloat(r.getAttribute('height')) } : null;
  };
  const hub = rectOf('hub', hubG);
  if(!hub) return;
  let over = false;
  svg.querySelectorAll('.wire-node[data-node-id^="src:"], .wire-node[data-node-id^="dst:"], .wire-node[data-node-id^="dsm:"], .wire-node[data-node-id^="mv:"]').forEach(g => {   /* 16la-colour-mv (R): a multiviewer tile too */
    if(over) return;
    const r = rectOf(g.getAttribute('data-node-id'), g);
    if(!r || !(r.w > 0) || !(r.h > 0)) return;
    if(r.x < hub.x + hub.w && r.x + r.w > hub.x && r.y < hub.y + hub.h && r.y + r.h > hub.y) over = true;
  });
  hubG.classList.toggle('wire-hub-ghost', over);
}
/* 16lm-slbtab (the full test's minor 8, Omar 2026-10-14 "build it"): Tab / Shift+Tab in a router ID cell of Wire Simple goes to
   the next / previous ID cell of the SAME column, as on Advanced (16kk, _wireAdvPtTabKey). The ID commits on the way (one Undo
   step when it changed) and the drawing is redrawn a moment later (_slbSetPt 'later'): that rebuilt the box the browser's Tab had
   moved to, and the focus was lost. Off either end of the column Tab behaves as the browser does, as on Advanced. */
function _slbPtCell(side, row){ return document.querySelector('#wire-diagram input.slb-pt[data-slb-side="' + side + '"][data-slb-row="' + row + '"]'); }
function _slbPtTabKey(e){
  if(!e || e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target; if(!el || el.tagName !== 'INPUT' || !el.classList || !el.classList.contains('slb-pt')) return;
  const side = el.dataset.slbSide, row = parseInt(el.dataset.slbRow, 10); if(!side || isNaN(row)) return;
  const next = row + (e.shiftKey ? -1 : 1); if(next < 0 || !_slbPtCell(side, next)) return;
  e.preventDefault();
  const go = function(){ const t = _slbPtCell(side, next); if(!t) return; try{ t.focus({ preventScroll: true }); }catch(_e){ t.focus(); } try{ t.select(); }catch(_e){} };
  el.blur();   /* a changed ID commits here (onchange -> _slbSetPt -> one Undo step; the redraw is queued) */
  go(); setTimeout(go, 0);   /* and again on the redrawn tile, after the queued redraw */
}
function _slbFit(text){ const n = String(text || '').length; if(!n) return ''; const fs = Math.max(6, Math.floor(Math.min(12, 137 / (n * 0.61)) * 4) / 4); return (fs < 12) ? (' style="font-size:' + fs + 'px"') : ''; }   /* 16la-fix's _fxSlotStyle for a tile with no row × */
function _slbRouterTileHTML(r, sel, ro){   /* ro: read only (a sheet, the phone): the title and the ID cells are text */
  const q = function(v){ return _esc(v || ''); };
  let h = '<div xmlns="http://www.w3.org/1999/xhtml" class="wire-router-tile' + (sel ? ' selected' : '') + '">';
  const _wb = _wtlColor(_slbM(), 'hub'), _wi = _wtlInk(_wb);   /* 16ld-tools: the tool's colour on the whole bar, the pencil first, then the name */
  h += '<div class="wire-router-title" style="' + _wtlBarStyle(_wb, _wi) + '">' + _wtlNameHTML({ name: r.title, ph: 'Generic Router', w: _SLB.RW, base: 18, ls: 0.18, ink: _wi, big: true, paper: ro, lead: ro ? '' : _wtlPenHTML(_wi),
    input: ro ? '' : ('class="wire-hub-name wtl-name wtl-ui" value="' + q(r.title) + '" onchange="_slbSetTitle(this.value)" onmousedown="event.stopPropagation()" placeholder="Generic Router" maxlength="40" aria-label="Router name"') }) + '</div>';   /* 16ld-fix: the name in full, the box you type in over it */
  h += '<div class="wire-router-subtitle"><span>' + r.nIn + ' IN · ' + r.nOut + ' OUT</span></div>';
  h += '<div class="wire-router-grid wire-switcher-grid">';
  h += '<div class="r-hdr">#</div><div class="r-hdr">Source</div><div class="r-hdr">ID</div><div class="r-hdr">#</div><div class="r-hdr">Destination</div><div class="r-hdr">ID</div>';
  const side = function(s, i, c, live){
    if(!live) return '<div class="rc rc-num rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-dead"></div>';
    const id = _slbIdCell(c);
    return '<div class="rc rc-num">' + (i + 1) + '</div>'
      + '<div class="rc"><span class="r-static" data-slb-row="' + s + ':' + i + '">' + (q(c.name) || '—') + '</span></div>'
      + (ro ? ('<div class="rc"><span class="r-static r-slot slb-pt" data-slb-side="' + s + '" data-slb-row="' + i + '"' + (id.tip ? ' title="' + q(id.tip) + '"' : '') + _slbFit(id.v) + '>' + (q(id.v) || '\u2014') + '</span></div>') : '')
      + (ro ? '' : '<div class="rc"><input type="text" class="r-slot slb-pt" data-slb-side="' + s + '" data-slb-row="' + i + '" value="' + q(id.v) + '"' + (id.ip ? ' data-ip-auto="' + q(id.ip) + '"' : '') + (id.tip ? ' title="' + q(id.tip) + '"' : '') + _slbFit(id.v) + ' placeholder="—" onchange="_slbSetPt(\'' + s + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}event.stopPropagation();" aria-label="' + (s === 'in' ? 'Input ' : 'Output ') + (i + 1) + ' ID" /></div>');
  };
  for(let i = 0; i < r.size; i++) h += side('in', i, r.ins[i], i < r.nIn) + side('out', i, r.outs[i], i < r.nOut);
  return h + '</div></div>';
}
/* one tile: the Advanced tile of its card, its ONE point, the × that takes it off (not on paper, not on the phone) */
function _slbTileSVG(key, p, o, sel, ro, cabled, opacity){   /* ro: read only (a sheet, the phone): no hit ring, no ×, no rename pen */
  const kd = _slbKind(key), W = _SLB.TW, H = _SLB.TH, x = p.x, y = p.y;
  let s = '<g class="wire-node slb-tile' + (sel ? ' slb-sel' : '') + '" data-node-id="' + _esc(key) + '" data-node-type="' + (kd === 'src' ? 'source' : (kd === 'dst' ? 'destination' : (kd === 'dsm' ? 'dsm' : 'mv'))) + '"' + (opacity < 1 ? ' style="opacity:' + opacity + '"' : '') + '>';
  s += '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="8" ry="8" fill="transparent" stroke="none" pointer-events="none"/>';
  s += '<foreignObject x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '">';
  if(kd === 'src'){ const th = _wireAdvSourceTileHTML(o.name, sel); s += ro ? th.replace(_wireSrcPenHTML(o.name), '') : th; }
  else if(kd === 'dst') s += _wireAdvDestTileHTML(o.id, sel);
  else if(kd === 'dsm') s += _wireAdvDsmTileHTML(o.id, sel);
  else s += _cmMvAdvTileHTML({ name: o.name, refId: 'mv:' + o.id }, sel);
  s += '</foreignObject>';
  if(kd === 'src') s += _wireAdvThumbSvg(x, y, _wireSrcThumb(o.name), o.name, _wireGetSourceColor(o.name));
  else if(kd === 'mv') s += _cmMvAdvThumbSvg({ x: x, y: y, w: W, refId: 'mv:' + o.id });
  else s += _wireAdvThumbSvg(x, y, (typeof wireThumbnails === 'object' && wireThumbnails) ? (wireThumbnails[key] || null) : null, o.name, _cmTileColor(kd === 'dst' ? 'dest' : 'dsm', o.id), W);
  const px = (kd === 'src') ? x + W : x, py = y + H / 2;
  const dotCol = (kd === 'src') ? (function(){ const sp = _wireCableSpec(_wireGetSourceMeta(o.name).connectorType); return sp ? sp.color : _wireGetSourceColor(o.name); })() : (_wirePortColor(_wireOutConn(kd, o.id)) || (kd === 'dst' ? '#ff8a3d' : (kd === 'dsm' ? '#f0c060' : _cmMvC())));   /* 16ld-port: an output's dot wears its cable type's colour */
  s += '<circle class="slb-dot-paint" cx="' + px + '" cy="' + py + '" r="7" fill="' + dotCol + '" stroke="#0a0e16" stroke-width="2" pointer-events="none"/>';
  if(!ro){
    s += '<circle class="slb-dot wire-adv-connector' + (cabled ? ' has-cable' : '') + '" data-slb-key="' + _esc(key) + '" cx="' + px + '" cy="' + py + '" r="12" fill="transparent" pointer-events="all" style="cursor:crosshair"><title>' + (cabled ? 'Drag to move this cable' : 'Drag to the router to cable it') + '</title></circle>';
    {
      const bx = x + W, by = y;   /* the tile's top-right corner (Advanced puts a source's + there; Simple has no second point) */
      s += '<circle class="slb-x" data-slb-key="' + _esc(key) + '" cx="' + bx + '" cy="' + by + '" r="8" fill="#0a0e16" stroke="rgba(255,255,255,.55)" stroke-width="1.4" style="cursor:pointer"><title>Take it off the Simple drawing (it stays in the show; drag its card back)</title></circle>';
      s += '<text class="slb-x wire-adv-follow" x="' + bx + '" y="' + (by + 3.5) + '" text-anchor="middle" font-size="11" font-weight="700" fill="rgba(255,255,255,.8)" pointer-events="none">×</text>';
    }
  }
  return s + '</g>';
}
/* what is under the pointer: a tile ({key}) or a router row ({side, row}; row null = the router, not on a row) */
function _slbHit(ev){
  const el = document.elementFromPoint(ev.clientX, ev.clientY); if(!el) return null;
  const rp = el.closest('.slb-rport'); if(rp){ const m = /^h(in|out):(\d+)$/.exec(rp.getAttribute('data-port-id') || ''); if(m) return { side: m[1], row: parseInt(m[2], 10) }; }
  const g = el.closest('.wire-node'); if(!g) return null;
  const id = g.getAttribute('data-node-id') || '';
  if(id === 'hub'){   /* the router's body: the row under the pointer; the side that fits the cable is used (Advanced's rule), so (9) reads only its dots */
    const svg = g.ownerSVGElement, r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const X = vb.x + (ev.clientX - r.left) * (vb.width / r.width), Y = vb.y + (ev.clientY - r.top) * (vb.height / r.height);
    const hr = g.querySelector('rect'), hx = parseFloat(hr.getAttribute('x')), hy = parseFloat(hr.getAttribute('y')), hw = parseFloat(hr.getAttribute('width'));
    const row = Math.floor((Y - (hy + _SLB.TOP)) / _SLB.ROW);
    return { side: (X < hx + hw / 2) ? 'in' : 'out', row: row >= 0 ? row : null, hub: true };
  }
  return _slbKind(id) ? { key: id } : null;
}
function _slbTemp(svg, stroke){
  const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  tmp.setAttribute('stroke', stroke || 'rgba(var(--n-cyan-rgb),0.9)'); tmp.setAttribute('stroke-width', '2.4');
  tmp.setAttribute('fill', 'none'); tmp.setAttribute('stroke-dasharray', '6 4'); tmp.setAttribute('pointer-events', 'none');
  svg.appendChild(tmp); return tmp;
}
/* a NEW cable from a free point (a loose tile's dot, a free router row) */
function _slbStartCable(ev, from){
  ev.preventDefault(); ev.stopPropagation();
  const dot = ev.currentTarget, svg = dot && dot.ownerSVGElement; if(!svg) return;
  const sx = parseFloat(dot.getAttribute('cx')), sy = parseFloat(dot.getAttribute('cy'));
  const rect = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, kx = vb.width / rect.width, ky = vb.height / rect.height;
  const tmp = _slbTemp(svg);
  function mv(e2){ const mx = vb.x + (e2.clientX - rect.left) * kx, my = vb.y + (e2.clientY - rect.top) * ky; tmp.setAttribute('d', _slbCurve(sx, sy, mx, my)); }
  function up(e2){
    window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up);
    if(tmp.parentNode) tmp.parentNode.removeChild(tmp);
    const hit = _slbHit(e2); if(!hit) return;
    if(_wcrSlbRefuse(from, hit, null, e2)) return;   /* (9) a point of the same kind: no cable, a warning by the pointer */
    if(from.key){   /* onto the router: the row under the pointer on the tile's side (as Advanced reads a drop by its height), else the next free row */
      if(hit.side !== undefined) _slbConnect(from.key, hit.row, false);
      return;
    }
    if(hit.key){ const side = (_slbKind(hit.key) === 'src') ? 'in' : 'out'; if(side === from.side) _slbConnect(hit.key, from.row, true); }
  }
  window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
}
