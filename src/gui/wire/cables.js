/* ═══ gui/wire/cables.js ═══ Wire, what is drawn: cable paths, hops, looks, dragging a cable's end, the Cable Colour Code ═══ */
/* ══ 16lb-simple (9) THE CONNECTION RULE, in Simple and in Advanced (Omar 2026-09-30: "make a rule output can only connect to
   input and input can only connect to outputs. when a user try to connect any input to an input or and output to an output the
   cable should not attach ... show the warning output X ... can not connect to OUTPUT X. a simple warning flash for a few sec and
   disappears"). A cable runs from an OUTPUT (a source's point, a router's OUT row, a converter's / switch's output port) to an
   INPUT (a destination's / AUX's / multiviewer's point or its backup point, a router's IN row, a device's input port). A cable end
   let go on a point of the SAME kind as the point it comes from does not attach: nothing changes (no undo step, no Save light),
   exactly as a drop on open canvas, and a warning flashes by the pointer for 3 seconds, "<the point it comes from> can not
   connect to <the point it was let go on>", each point by the label the app shows it with (a tile's name and OUT / IN, a
   router's OUT n / IN n, a device's port). A point is a dot, or a tile whose points are all one kind (a source's card: outputs;
   an output's card: inputs); a router's or device's body (both kinds) keeps its rule (the row under the pointer on the side
   that fits). Let go on its own point, or on the card it started from, is a let-go as before (no warning). The warning never
   takes the pointer (pointer-events none), is readable (light text on a dark amber box, above 4.5:1) and is read out by
   screen readers (a polite live region, the same element each time). ══ */
const _WCR_MS = 3000;
let _wcrT1 = null, _wcrT2 = null;
function _wcrEl(){
  let el = document.getElementById('wire-conn-warn');
  if(el) return el;
  el = document.createElement('div');
  el.id = 'wire-conn-warn'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-atomic', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;box-sizing:border-box;max-width:380px;padding:7px 12px 7px 10px;border-radius:8px;background:#2a1405;border:1.5px solid #ff8a3d;color:#ffe2c4;font:600 12.5px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.5);opacity:0;visibility:hidden;transition:opacity .35s ease;display:flex;gap:7px;align-items:flex-start';
  const ic = document.createElement('span'); ic.setAttribute('aria-hidden', 'true'); ic.className = 'wcr-ic'; ic.style.cssText = 'color:#ffb066;font-weight:800;flex:none'; ic.textContent = '⚠︎';
  const tx = document.createElement('span'); tx.className = 'wcr-tx';
  el.appendChild(ic); el.appendChild(tx);
  document.body.appendChild(el);
  return el;
}
/* the warning, by the pointer (clientX / clientY), kept inside the window; it fades after _WCR_MS */
function _wcrFlash(from, to, x, y){
  const el = _wcrEl(), tx = el.querySelector('.wcr-tx'), text = String(from) + ' can not connect to ' + String(to);
  clearTimeout(_wcrT1); clearTimeout(_wcrT2);
  tx.textContent = (tx.textContent === text) ? text + ' ' : text;   /* the same words twice in a row are read out again */
  el.style.visibility = 'visible'; el.style.opacity = '1';
  const vw = window.innerWidth || 1440, vh = window.innerHeight || 900, w = Math.min(380, el.offsetWidth || 300), h = el.offsetHeight || 32;
  const px = isFinite(x) ? x : vw / 2, py = isFinite(y) ? y : vh / 2;
  let L = px + 16, T = py + 18;
  if(L + w > vw - 8) L = Math.max(8, px - w - 12);
  if(T + h > vh - 8) T = Math.max(8, py - h - 14);
  el.style.left = Math.round(L) + 'px'; el.style.top = Math.round(T) + 'px';
  el.dataset.from = String(from); el.dataset.to = String(to);
  _wcrT1 = setTimeout(function(){ el.style.opacity = '0'; }, _WCR_MS - 400);
  _wcrT2 = setTimeout(function(){ el.style.visibility = 'hidden'; tx.textContent = ''; }, _WCR_MS);
}
/* the point under the pointer as the rule reads it: a dot ({ id, kind }), or a card whose points are all one kind ({ id, kind,
   body }); null for a router's / device's body (its rows keep their rule) or open canvas */
function _wcrAdvPoint(el){
  if(!el || !el.closest) return null;
  const inp = el.closest('.wire-adv-inport'); if(inp) return { id: inp.getAttribute('data-inport-id') || '', kind: 'in' };
  const rip = el.closest('.wire-adv-rport-in'); if(rip) return { id: rip.getAttribute('data-rport-id') || '', kind: 'in' };
  const con = el.closest('.wire-adv-connector'); if(con){ const id = con.getAttribute('data-source-id') || '', k = _wcrAdvKind(id); if(k) return { id: id, kind: k }; }
  const g = el.closest('.wire-adv-node'); if(!g) return null;
  const nid = g.getAttribute('data-node-id') || '', type = g.getAttribute('data-node-type');
  if(type === 'source' && _wcrAdvKind(nid) === 'out') return { id: nid, kind: 'out', body: true };
  if((type === 'destination' || type === 'dsm') && _wcrAdvKind(nid) === 'in') return { id: nid, kind: 'in', body: true };
  return null;
}

// 2026-06-16: TYPE-AWARE router wiring. A destination / AUX wired INTO a router
// input belongs on the OUTPUT (Destination) side, not the Source side. Redirect
// the connection to the matching OUTPUT port (same row) so the name lands in the
// Destination column no matter which way the user dragged. (Sources already land
// on the Source side, and you can't drop onto a source node, so they need no
// change.) Returns the normalized {fromId,toId,type}.
// 16jg (Omar): grab a plugged cable at its port and move that end to another port.
// Where a drop may land: side 'in' = a destination / AUX input (primary, else its
// backup point), a router or device input row; side 'out' = a source point, a
// router or device output row. Returns the port id or null (the cable stays put).
function _wireAdvResolveDrop(e2, side, w){
  const el = document.elementFromPoint(e2.clientX, e2.clientY); if(!el) return null;
  const svgEl = document.querySelector('#wire-diagram svg'); if(!svgEl) return null;
  const sr = svgEl.getBoundingClientRect(); const vb = svgEl.viewBox.baseVal;
  const localY = vb.y + (e2.clientY - sr.top) * (vb.height / sr.height);
  const wires = wireAdvanced.wires || [];
  if(side === 'in'){
    const inp = el.closest('.wire-adv-inport'); if(inp) return inp.getAttribute('data-inport-id');
    const rip = el.closest('.wire-adv-rport-in'); if(rip) return rip.getAttribute('data-rport-id');
    const g = el.closest('.wire-adv-node'); if(!g) return null;
    const nid = g.getAttribute('data-node-id'), type = g.getAttribute('data-node-type');
    if(type === 'destination' || type === 'dsm'){
      if(!wires.some(x => x !== w && x.toId === nid)) return nid;          // primary is free (or already ours)
      const bk = 'adp:' + nid.slice(5) + ':1';
      return wires.some(x => x !== w && x.toId === bk) ? null : bk;        // else the backup point, if free
    }
    if(type === 'router'){
      const r = wireAdvanced.routers.find(x => x.id === nid.slice(7)); if(!r) return null;
      const row = Math.floor((localY - (r.y + _WTL_RT_TOP)) / 44);
      return (row >= 0 && row < (r.inC || r.size)) ? ('rip:' + r.id + ':' + row) : null;
    }
    if(type === 'device'){
      const d = _wireAdvDeviceById(nid.slice(7)); if(!d || !(d.ins || []).length) return null;
      const row = Math.floor((localY - (d.y + _wtlDvTop(d))) / 36); if(row < 0 || row >= _wireAdvDevRows(d)) return null;
      return 'dvi:' + d.id + ':' + Math.min(row, d.ins.length - 1);
    }
    return null;
  }
  const dot = el.closest('.wire-adv-connector');
  if(dot){ const sid = dot.getAttribute('data-source-id') || ''; if(/^(asrc|asp|rop|dvo):/.test(sid)) return sid; }
  const g = el.closest('.wire-adv-node'); if(!g) return null;
  const nid = g.getAttribute('data-node-id'), type = g.getAttribute('data-node-type');
  if(type === 'source') return nid;
  if(type === 'router'){
    const r = wireAdvanced.routers.find(x => x.id === nid.slice(7)); if(!r) return null;
    const row = Math.floor((localY - (r.y + _WTL_RT_TOP)) / 44);
    return (row >= 0 && row < (r.outC || r.size)) ? ('rop:' + r.id + ':' + row) : null;
  }
  if(type === 'device'){
    const d = _wireAdvDeviceById(nid.slice(7)); if(!d) return null;
    const nOut = (d.kind === 'switch') ? (d.ins || []).length : (d.outs || []).length; if(!nOut) return null;
    const row = Math.floor((localY - (d.y + _wtlDvTop(d))) / 36); if(row < 0 || row >= _wireAdvDevRows(d)) return null;
    return 'dvo:' + d.id + ':' + Math.min(row, nOut - 1);
  }
  return null;
}
// <defs>: one arrowhead + one round terminal per family, fixed colours
// (`context-stroke` isn't safe in every engine we ship to). Shared by the live
// Simple/Advanced diagrams and the exports (the Advanced export clones the
// live SVG, so the defs ride along).
function _wireMarkerDefsSVG(){
  let d = '<defs>';
  Object.keys(_WIRE_CABLE_FAMILIES).forEach(fam => {
    const f = _WIRE_CABLE_FAMILIES[fam];
    const c = f.cssVar ? _wireCssVar(f.cssVar, f.color) : f.color;
    d += '<marker id="wire-arrow-' + fam + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0.5 L9.5 5 L0 9.5 Z" fill="' + c + '"/></marker>';
    d += '<marker id="wire-dot-' + fam + '" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.2" fill="#0a0e16" stroke="' + c + '" stroke-width="1.6"/></marker>';
  });
  if(_wireCustomConnInUse()) d += '<marker id="wire-arrow-custom" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0.5 L9.5 5 L0 9.5 Z" fill="' + _WIRE_CABLE_CUSTOM.color + '"/></marker>';   /* 16kw-menus: only with a typed connector in the show, so every other drawing is as before */
  return d + '</defs>';
}
// Cable types currently IN USE on the diagram → [{spec, sources:[names]}],
// ordered like the connector list. Simple: every listed source node.
// Advanced: instances on the canvas + custom-library sources with a type.
function _wireCableTypesInUse(){
  const names = []; const seen = new Set();
  const add = n => { if(n && !seen.has(n)){ seen.add(n); names.push(n); } };
  const extra = [];
  if(wireSettings && wireSettings.wireView === 'advanced'){
    ((wireAdvanced && wireAdvanced.sources) || []).forEach(s => add(s && s.name));
    /* fix-3: the library is the whole show's now, but this key is drawn per PAGE — a custom card counts only when a
       tile of it is on the page being drawn, or every sheet lists devices that are not on it. A custom source is
       counted by the line above through its tile (wireAdvanced.sources), which is the only way it can be on this
       page, so the library itself is not read here any more. */
    ((wireAdvanced && wireAdvanced.sources) || []).forEach(s => { if(!s || !Array.isArray(s.portConns)) return; s.portConns.forEach((c, k) => { if(c) extra.push({ name: (s.name || '') + ' \u00b7 ' + ((s.portNames && s.portNames[k]) || ('OUT ' + (k + 1))), type: c }); }); });   // 16je: typed output points
    { const _rf = function(arr){ const s = new Set(); (arr || []).forEach(function(t){ if(t && t.refId) s.add(t.refId); }); return s; };
      const _dr = _rf(wireAdvanced && wireAdvanced.dests), _mr = _rf(wireAdvanced && wireAdvanced.dsms);
      ((wireAdvanced && wireAdvanced.customDests) || []).forEach(d => { if(d && d.connectorType && _dr.has(d.id)) extra.push({ name: d.name || d.id, type: d.connectorType }); });
      ((wireAdvanced && wireAdvanced.customDsms) || []).forEach(d => { if(d && d.connectorType && _mr.has(d.id)) extra.push({ name: d.name || d.id, type: d.connectorType }); });
      const _o = function(list, refs, pre){ (Array.isArray(list) ? list : []).forEach(function(d){ if(d && d.connectorType && refs.has(pre + d.id)) extra.push({ name: d.name || d.id, type: d.connectorType, tile: true }); }); }; _o(screens, _dr, ''); _o(ioDests, _dr, ''); _o(multiviewers, _dr, 'mv:'); _o(dsms, _mr, ''); }   /* 28b + fix-3: a typed custom destination / AUX whose tile is on THIS page; 16mb-cablering: the show's outputs on it too, so the key explains every highlight, as on Simple. tile: here the type is only the line around the tile, its cable is drawn as the router's: no cable is counted for it */
    ((wireAdvanced && wireAdvanced.devices) || []).forEach(d => {   // 16jd: device ports carry their own cable types — one key row per device per type
      if(!d) return; const dn = _wireAdvDevLabel(d); const seenT = new Set();
      [].concat(d.ins || [], (d.kind === 'switch') ? [] : (d.outs || [])).forEach(p => { if(p && p.conn && !seenT.has(p.conn)){ seenT.add(p.conn); extra.push({ name: dn, type: p.conn }); } });
    });
  } else {
    /* 16lb-simple: the cables drawn on Simple: a source's from its card, a destination's / AUX's / multiviewer's from its own (the router's output side) */
    const _st = _slbState();
    _st.ins.forEach(k => { if(k) add(k.slice(4)); });
    _st.outs.forEach(k => { const o = k ? _st.all[k] : null; if(!o) return; const it = (o.kind === 'dst') ? ((typeof screens !== 'undefined' && Array.isArray(screens)) ? screens : []).find(x => x && x.id === o.id) : (o.kind === 'dsm' ? ((typeof dsms !== 'undefined' && Array.isArray(dsms)) ? dsms : []).find(x => x && x.id === o.id) : _cmMvById(o.id)); if(it && it.connectorType) extra.push({ name: it.name || it.id, type: it.connectorType }); });
  }
  const rows = []; const byType = {};
  const put = (n, ct, tile) => {
    const spec = _wireCableSpec(ct);
    if(!spec) return;
    if(!byType[spec.type]){ byType[spec.type] = { spec: spec, sources: [], tiles: [] }; rows.push(byType[spec.type]); }
    byType[spec.type][tile ? 'tiles' : 'sources'].push(n);
  };
  names.forEach(n => put(n, _wireGetSourceMeta(n).connectorType));
  extra.forEach(x => put(x.name, x.type, x.tile));
  const order = (typeof _SYS_CONNECTORS !== 'undefined' ? _SYS_CONNECTORS : []).map(o => o.value).filter(Boolean);
  const _ox = t => { const i = order.indexOf(t); return i < 0 ? order.length : i; };   /* 16kw-menus: typed connectors after the built-in ones */
  rows.sort((a, b) => _ox(a.spec.type) - _ox(b.spec.type));
  return rows;
}
function _wireCableKeyHTML(selName){
  const rows = [];   /* 16kw-r3fix (Omar's answer 4): this key shows a typed connector in capitals, so one typed as "LEMO" on one card and
     "lemo" on another is ONE row here (their sources added up), as it is one name in the menus. Built-in rows are as before; the printed key is not touched. */
  { const _one = {}; _wireCableTypesInUse().forEach(function(r){ if(!r || !r.spec || r.spec.fam !== 'custom'){ rows.push(r); return; }
      const k = String(r.spec.type).toLowerCase(); if(_one[k]){ _one[k].sources = _one[k].sources.concat(r.sources); _one[k].tiles = _one[k].tiles.concat(r.tiles); return; }
      _one[k] = { spec: r.spec, sources: r.sources.slice(), tiles: r.tiles.slice() }; rows.push(_one[k]); }); }
  let h = '<div class="wire-cable-key">';
  h += '<div class="wire-cable-key-title">Cable Colour Code</div>';
  if(!rows.length){
    h += '<div class="wire-cable-key-empty">No cable types set yet. Pick a <b>Cable Type</b> on a source card and its colour + line pattern shows up here, and on its wires.</div>';
    return h + '</div>';
  }
  rows.forEach(r => {
    const sp = r.spec;
    const hit = !!(selName && r.sources.concat(r.tiles).indexOf(selName) >= 0);
    const _own = sp.fam === 'custom';   /* 16kw-fix: a typed name can be long: it keeps line one (cut with … when longer, whole in its tooltip) and "Custom · no colour code · n" goes under it, inside the panel */
    h += '<div class="wire-cable-key-row' + (hit ? ' hit' : '') + '"' + (_own ? ' style="flex-wrap:wrap"' : '') + ' title="' + _esc(r.sources.concat(r.tiles).join(', ')) + '">';
    h += '<svg class="wire-cable-key-line" width="58" height="14" viewBox="0 0 58 14" aria-hidden="true">'
       + (sp.roundStart ? '<circle cx="5" cy="7" r="3" fill="#0a0e16" stroke="' + sp.color + '" stroke-width="1.6"/>' : '')
       + '<path d="M' + (sp.roundStart ? 9 : 1) + ' 7 H46" stroke="' + sp.color + '" stroke-width="' + sp.sw + '" fill="none"' + (sp.dash ? ' stroke-dasharray="' + sp.dash + '"' : '') + '/>'
       + '<path d="M46 2.5 L56 7 L46 11.5 Z" fill="' + sp.color + '"/>'
       + '</svg>';
    h += '<span class="wire-cable-key-type" style="color:' + sp.color + (_own ? ';flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;text-transform:uppercase' : '') + '"' + (_own ? ' title="' + _esc(sp.type) + '"' : '') + '>' + _lbConnIcoHTML(sp.type) + _esc(sp.type) + '</span>';
    h += '<span class="wire-cable-key-meta"' + (_own ? ' style="flex:0 0 100%;margin-left:0;padding-left:66px;box-sizing:border-box;white-space:normal"' : '') + '>' + _esc(sp.label) + ' · ' + (r.sources.length || 'around a tile') + '</span>';
    h += '</div>';
  });
  return h + '</div>';
}
function _wireCollectNodeRects(svg){
  const out = [];
  if(!svg) return out;
  svg.querySelectorAll('g.wire-node').forEach(g => {
    const id = g.getAttribute('data-node-id'); const r = g.querySelector('rect');
    if(!id || !r) return;
    const w = parseFloat(r.getAttribute('width')) || 0, h = parseFloat(r.getAttribute('height')) || 0;
    if(!(w > 0 && h > 0)) return;
    out.push({ id: id, x: parseFloat(r.getAttribute('x')) || 0, y: parseFloat(r.getAttribute('y')) || 0, w: w, h: h });
  });
  return out;
}
function _wireApplyLineHops(svg){
  if(!svg) return;
  const style = (typeof wireSettings === 'object' && wireSettings && wireSettings.wireStyle) || 'curved';
  if(style !== 'orthogonal') return;
  const paths = Array.from(svg.querySelectorAll('path.wire-edge'));
  if(paths.length < 2) return;
  const recs = paths.map(p => { const d = p.getAttribute('data-hop-src') || p.getAttribute('d'); return { p: p, d: d, segs: _wireParsePathSegs(d) }; });
  const verts = [];
  recs.forEach((r, i) => { if(!r.segs) return; r.segs.forEach(sg => { if(sg.c === 'L' && Math.abs(sg.x - sg.x0) < 0.01 && Math.abs(sg.y - sg.y0) > 1) verts.push({ i: i, x: sg.x, y0: Math.min(sg.y0, sg.y), y1: Math.max(sg.y0, sg.y) }); }); });
  if(!verts.length) return;
  const R = 5, PADH = 4;
  const f = v => Math.round(v * 100) / 100;
  recs.forEach((r, i) => {
    if(!r.segs) return;
    let out = '', changed = false;
    r.segs.forEach(sg => {
      if(sg.c === 'M'){ out += 'M' + f(sg.x) + ' ' + f(sg.y); return; }
      if(sg.c !== 'L'){ out += ' ' + sg.raw; return; }
      const horiz = Math.abs(sg.y - sg.y0) < 0.01 && Math.abs(sg.x - sg.x0) > 2 * R + 2;
      if(!horiz){ out += ' L' + f(sg.x) + ' ' + f(sg.y); return; }
      const lo = Math.min(sg.x0, sg.x), hi = Math.max(sg.x0, sg.x), y = sg.y;
      const xs = [];
      verts.forEach(v => { if(v.i === i) return; if(v.x > lo + R + PADH && v.x < hi - R - PADH && y > v.y0 + PADH && y < v.y1 - PADH) xs.push(v.x); });
      if(!xs.length){ out += ' L' + f(sg.x) + ' ' + f(sg.y); return; }
      const dir = sg.x > sg.x0 ? 1 : -1;
      xs.sort((a, b) => dir > 0 ? a - b : b - a);
      const groups = []; xs.forEach(x => { const g = groups[groups.length - 1]; if(g && Math.abs(x - g[g.length - 1]) < 2 * R + 2) g.push(x); else groups.push([x]); });
      groups.forEach(g => {
        const a = g[0] - dir * R, b = g[g.length - 1] + dir * R;
        out += ' L' + f(a) + ' ' + f(y) + ' A' + f(Math.abs(b - a) / 2) + ' ' + R + ' 0 0 ' + (dir > 0 ? 1 : 0) + ' ' + f(b) + ' ' + f(y);
      });
      out += ' L' + f(sg.x) + ' ' + f(sg.y); changed = true;
    });
    if(changed){ r.p.setAttribute('data-hop-src', r.d); r.p.setAttribute('d', out); }
  });
}
