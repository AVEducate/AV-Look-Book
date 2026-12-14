/* ═══ gui/wire/advanced.js ═══ Wire, what is drawn: the Advanced drawing: drawing the page, its tiles, picking, dragging, aligning ═══ */
function _wirePortPill(conn, before){ const c = _wirePortColor(conn); return c ? ('background:' + _wireRgba(c, 0.12) + ';border-color:' + _wireRgba(c, 0.4) + ';color:' + c) : before; }

// Generic canvas-tile builder used by source / destination / AUX·DSM
// renders. opts: { kind, name, resolution, thumb, badge, badgeStyle,
// pillL, pillR, isSelected, colorClass }.
function _wireAdvGenericTileHTML(opts){
  const safeRes  = _esc(opts.resolution || ''), ink = opts.tint ? _srcInk(opts.tint) : '';   /* a dark colour's name is written lighter, as on a source tile */
  const cls = 'wire-source-card wire-adv-tile' + (opts.colorClass ? ' ' + opts.colorClass : '') + (opts.isSelected ? ' selected' : '') + (opts.cable ? ' has-cbl' : '');
  let h = '<div xmlns="http://www.w3.org/1999/xhtml" class="' + cls + '"' + ((opts.cable || opts.tint) ? ' style="' + (opts.cable ? _cableEdge(opts.cable) : 'border-color:' + ink) + '"' : '') + '>';   /* 16mb-cablering: opts.cable */   /* 16la-colour-mv (Q): opts.tint */
  // SLOT only — visible thumb drawn as native SVG (see _wireAdvThumbSvg).
  /* 16la-wire-mv (M, Omar 2026-09-29): every caller is an OUTPUT tile (a destination or AUX / DSM, the show's or a hand-made one): the info column first, the picture's slot after it; its picture is drawn at the tile's right end */
  h += '<div class="wire-source-info">';
  h += '<div class="wire-source-name"' + (ink ? ' style="color:' + ink + '"' : '') + _lbuTip(opts.name || '') + '>' + _lbuCardName(opts.name || '') + '</div>';   /* 16lv-names */
  h += '<div class="wire-adv-res-text">' + (safeRes ? safeRes : '<em>No resolution set</em>') + '</div>';
  h += '<div class="wire-source-type-toggle">';
  h += '<span class="wire-type-btn' + (opts.pillL && opts.pillL.active ? ' active' : '') + '"' + (opts.pillL && opts.pillL.style ? ' style="' + opts.pillL.style + '"' : '') + '>' + ((opts.pillL && opts.pillL.icon) || '') + _esc((opts.pillL && opts.pillL.label) || '') + '</span>';
  if(opts.pillR){
    h += '<span class="wire-type-btn' + (opts.pillR.active ? ' active' : '') + '"' + (opts.pillR.style ? ' style="' + opts.pillR.style + '"' : '') + '>' + _esc(opts.pillR.label || '') + '</span>';
  }
  h += '</div>';
  if(opts.ip) h += '<div class="wire-adv-ip">' + _esc(opts.ip) + '</div>';   /* 16la-fix (U3): a hand-made destination / AUX tile shows its IP, as a source tile does (16el) */
  h += '</div><div style="width:110px;height:62px;flex-shrink:0"></div></div>';   /* 16la-wire-mv (M): the slot on the right */
  return h;
}

function _wireAdvDestTileHTML(refId, isSelected){
  // Look up screen template by refId (system + Advanced custom library);
  // render the same shape as source tile but in cyan with a "Destination" pill.
  const tpl = ((typeof screens !== 'undefined' ? _bdNoBd(screens) : []).find(s => s && s.id === refId)) || _wireAdvGetDestTemplate(refId);
  const name = tpl ? (tpl.name || tpl.id) : '[deleted destination]';
  const res  = tpl ? _wireScreenRes(tpl) : '';
  const thumb = ((typeof wireThumbnails === 'object' && wireThumbnails) ? wireThumbnails['dst:' + refId] : null);
  return _wireAdvGenericTileHTML({
    name: name,
    resolution: res,
    thumb: thumb,
    colorClass: 't-dest',
    isSelected: !!isSelected,
    badge: 'Dest',
    badgeStyle: 'background:rgba(var(--n-cyan-rgb),0.25);color:var(--n-cyan)',
    autoColour: '#0e7490',
    ip: _fxCustomTileIp('dst', refId),   /* 16la-fix (U3) */
    cable: _wirePortColor(tpl && tpl.connectorType), tint: _cmShowColor('dest', refId),   /* 16la-colour-mv (Q): border and name in the destination's colour, as a source tile's */
    pillL: { icon: _lbConnIcoHTML(tpl && tpl.connectorType), label: (tpl && tpl.connectorType) ? tpl.connectorType : 'Destination', active: true, style: _wirePortPill(tpl && tpl.connectorType, 'background:rgba(var(--n-cyan-rgb),.12);border-color:rgba(var(--n-cyan-rgb),.4);color:var(--n-cyan)') + ';flex:1 1 100%' },   /* 16ld-port */
    pillR: null,
  });
}

function _wireAdvDsmTileHTML(refId, isSelected){
  // Look up DSM template by refId (system + Advanced custom library);
  // render cyan-equivalent in green for AUX/DSM. Pill says "AUX / DSM".
  const tpl = ((typeof dsms !== 'undefined' ? dsms : []).find(d => d && d.id === refId)) || _wireAdvGetDsmTemplate(refId);
  const name = tpl ? (tpl.name || tpl.id) : '[deleted AUX/DSM]';
  const res  = tpl ? _wireDsmRes(tpl) : '';
  const thumb = ((typeof wireThumbnails === 'object' && wireThumbnails) ? wireThumbnails['dsm:' + refId] : null);
  return _wireAdvGenericTileHTML({
    name: name,
    resolution: res,
    thumb: thumb,
    colorClass: 't-dsm',
    isSelected: !!isSelected,
    badge: 'AUX/DSM',
    badgeStyle: 'background:rgba(240,192,96,0.25);color:#f0c060',
    autoColour: '#2d8a5e',
    ip: _fxCustomTileIp('dsm', refId),   /* 16la-fix (U3) */
    cable: _wirePortColor(tpl && tpl.connectorType), tint: _cmShowColor('dsm', refId),   /* 16la-colour-mv (Q) */
    pillL: { icon: _lbConnIcoHTML(tpl && tpl.connectorType), label: (tpl && tpl.connectorType) ? tpl.connectorType : 'Output', active: true, style: _wirePortPill(tpl && tpl.connectorType, 'background:rgba(240,192,96,.12);border-color:rgba(240,192,96,.4);color:#f0c060') + ';flex:1 1 100%' },   /* 16ld-port */
    pillR: null,
  });
}

// Canvas tile HTML — visually identical to the left-panel source card
// but read-only (no editable inputs/buttons) so the SVG drag handler
// has clean ownership of mousedown over the whole tile.
// 16ju (Omar): rename a source from Wire, Simple or Advanced. The name is the key everywhere, so the rename runs through
// _sysApplyGlobalRename (sources[], the library, every preset layer / BG / AUX) which now also reaches the Advanced tiles.
function _wireSrcPenHTML(name){
  const a = String(name || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
  return '<button type="button" class="wire-src-pen" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireBeginRenameSource(this,\'' + a + '\')" title="Rename this source everywhere: Simple, Advanced, I/O Patch and every preset" aria-label="Rename source"><svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>';
}
function _wireBeginRenameSource(btn, name){
  const box = (btn && btn.closest) ? btn.closest('.wire-source-name') : null; if(!box) return;
  box.innerHTML = '<input type="text" class="wire-src-rename" value="' + _esc(name) + '" maxlength="40" spellcheck="false" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}else if(event.key===\'Escape\'){event.preventDefault();this._cancel=true;this.blur();}" onblur="_wireCommitRenameSource(this)" />';
  const inp = box.querySelector('input'); if(inp){ inp._old = name; inp.focus(); try{ inp.select(); }catch(e){} }
}
function _wireAdvSourceTileHTML(name, isSelected){
  const meta = (typeof _wireGetSourceMeta === 'function') ? _wireGetSourceMeta(name) : { resolution: '', wireColor: _WIRE_COLOR_PALETTE[0] };
  const thumb = _wireSrcThumb(name);
  const safeRes  = _esc(meta.resolution || '');
  const wireColor = meta.wireColor || _WIRE_COLOR_PALETTE[0];
  // Border + name use the wire color so each source's tile matches the
  // color of the cables running from it. Inline style on the root tile
  // overrides the type-themed border-color from CSS.
  const _cb = _wirePortColor(meta.connectorType), _ink = _srcInk(wireColor);   /* 16mb-cablering */
  let h = '<div xmlns="http://www.w3.org/1999/xhtml" class="wire-source-card wire-adv-tile' + (_cb ? ' has-cbl' : '') + (isSelected ? ' selected' : '') + '" style="' + (_cb ? _cableEdge(_cb) : 'border-color:' + _ink) + '">';
  // SLOT only — Safari doesn't paint positioned HTML inside foreignObject;
  // the visible thumb (image or colored auto-tile) is drawn as native SVG by
  // _wireAdvThumbSvg in the diagram renderer. This spacer reserves the layout.
  h += '<div style="width:110px;height:62px;flex-shrink:0"></div>';
  h += '<div class="wire-source-info">';
  h += '<div class="wire-source-name" style="color:' + _ink + '"' + _lbuTip(name) + '>' + _lbuCardName(name) + _wireSrcPenHTML(name) + '</div>';   /* 16lv-names */   // 16ju: rename here, it lands everywhere
  h += '<div class="wire-adv-res-text">' + (safeRes || '<em>No resolution set</em>') + '</div>';
  h += '<div class="wire-source-type-toggle">';
  // 16ej: the chip reads the CABLE TYPE (HDMI / 3G-SDI / NDI…) once set — the
  // resolution sits right above it — and falls back to SOURCE until then.
  const portColor = _wirePortColor(meta.connectorType) || _ink;   /* 16ld-port: the chip wears its cable type's colour; untyped ("SOURCE"), the tile colour as before */
  h += '<span class="wire-type-btn active" style="background:' + portColor + '22;border-color:' + portColor + ';color:' + _srcInk(portColor) + ';flex:1 1 100%">' + (meta.connectorType ? _lbConnIcoHTML(meta.connectorType) + _esc(meta.connectorType) : 'Source') + '</span>';
  h += '</div>';
  if(meta.ip) h += '<div class="wire-adv-ip">' + _esc(meta.ip) + '</div>';   // 16el
  h += '</div>';
  h += '</div>';
  return h;
}
function _cmMvAdvTileHTML(p,sel){   /* its card: name, resolution, cable type on the left, the picture's slot on the right */
  const m=_cmMvById(String(p.refId).slice(3)), conn=m?(m.connectorType||''):'';
  return _wireAdvGenericTileHTML({ name:p.name, resolution:m?(m.resolution||''):'', colorClass:'t-dest', isSelected:!!sel, cable:_wirePortColor(conn), tint:_cmMvC(),
    pillL:{ icon:_lbConnIcoHTML(conn), label:conn||'Multiviewer', active:true, style:_wirePortPill(conn,'background:rgba(255,224,74,.12);border-color:rgba(255,224,74,.4);color:'+_cmMvC())+';flex:1 1 100%' }, pillR:null });   /* 16ld-port */
}
function _cmMvAdvThumbSvg(p){   /* the picture at the RIGHT end, 13 in, as a destination tile's; whole on black, never cut */
  const m=_cmMvById(String(p.refId).slice(3)), tx=p.x+p.w-123, ty=p.y+13;
  return '<rect class="wire-adv-thumb" x="'+tx+'" y="'+ty+'" width="110" height="62" rx="6" ry="6" fill="#000000" pointer-events="none"/>'
    +(m?'<image class="wire-adv-thumb" href="'+_mvPicSrc(m)+'" x="'+tx+'" y="'+ty+'" width="110" height="62" preserveAspectRatio="xMidYMid meet" pointer-events="none"/>':'');
}
// Native-SVG thumb slot for Advanced canvas tiles (Safari-safe). Draws the
// uploaded image when one exists, else the colored auto-tile (rect + name) —
// replicating .wire-thumb-auto. All elements carry class wire-adv-thumb so
// the node-drag handler can move them with the tile.
function _wireAdvThumbSvg(x, y, thumb, name, colour, w){
  const tx=(w>0)?(x+w-123):(x+13), ty=y+13, tw=110, th=62;   /* 16la-wire-mv (M): w = the tile's width, given for a destination / AUX tile: its picture sits at the RIGHT end, 13 in (a source's sits 13 in from the left) */
  let h='';
  if(thumb){
    h+='<image class="wire-adv-thumb" href="'+thumb+'" x="'+tx+'" y="'+ty+'" width="'+tw+'" height="'+th+'" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round 5px)" pointer-events="none"/>';
  } else {
    h+='<rect class="wire-adv-thumb" x="'+tx+'" y="'+ty+'" width="'+tw+'" height="'+th+'" rx="6" ry="6" fill="'+(colour||'#444')+'" pointer-events="none"/>';
    h+='<text class="wire-adv-thumb" x="'+(tx+tw/2)+'" y="'+(ty+th/2+4)+'" text-anchor="middle" fill="#ffffff" font-size="'+_lbuCapPx(name)+'" font-weight="800" letter-spacing="0.5" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" pointer-events="none">'+_esc(_lbuCap(name))+'</text>';   /* 16lv-names: one row of 12 */
  }
  return h;
}

// 16ej: manual switch for output name fields (Details panel) — no longer
// hostage to the 3rd-dot prompt.
// 16je (Omar): each output point of a source instance can carry its OWN cable type
// (a laptop with TB>DP, TB>HDMI and a USB capture out). Stored per instance in
// portConns[k]; '' = inherit the source's cable type. Wires, dots, the key and
// the router cells all read the port first, then the source.
function _wireSrcPortConnBtnHTML(inst, k, compact){
  const own = (inst.portConns && inst.portConns[k]) || '';
  const meta = _wireGetSourceMeta(inst.name);
  const spec = _wireCableSpec(own || meta.connectorType);
  const fam = spec ? spec.fam : '';
  return '<button type="button" class="wire-cable-btn' + (compact ? ' wire-srcport-conn' : '') + (spec ? ' set ' + fam : '') + (own ? '' : ' inherit') + '" data-sys-kind="wsp" data-sys-id="' + _esc(inst.id + ':' + k) + '" data-sys-field="connector" data-sys-value="' + _esc(own) + '" data-wire-origin="1" onclick="event.stopPropagation();_sysOpenDropdown(this)" onmousedown="event.stopPropagation()" title="' + (own ? 'Cable type on this output: ' + _esc(spec ? spec.type : own) + ', click to change' : 'Uses the source’s cable type' + (spec ? ' (' + _esc(spec.type) + ')' : '') + ', click to give this output its own') + '">'
    + _lbPillIcoHTML(own || meta.connectorType) + '<span class="wire-cable-btn-label">' + _esc(spec ? spec.type : 'Cable Type') + '</span>'
    + '<span class="wire-cable-btn-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span></button>';
}
function _wireAlignPanelSync(){
  const panel = document.getElementById('wire-align-panel');
  if(!panel) return;
  const on = !!(wireSettings && wireSettings.tool === 'align');
  const adv = !!(wireSettings && wireSettings.wireView === 'advanced');
  const n = adv ? _wireAlignSelectedRects().length : 0;
  // 16eo (Omar): switching the tool on is silent — the panel pops up only once
  // something is selected, and disappears as soon as the selection is cleared
  // (click on empty canvas, Esc, or switching tools).
  const selCount = (_wireState && _wireState.selectedNodes) ? _wireState.selectedNodes.size : 0;
  panel.hidden = !(on && selCount >= 1);
  // 16er (Omar): a move is one-time — the moment the panel goes away (selection
  // cleared) it forgets the spot and pops back up beside the tools next time.
  if(panel.hidden){ panel.classList.remove('wap-floating'); panel.style.left = ''; panel.style.top = ''; panel.style.transform = ''; return; }
  const cnt = document.getElementById('wap-count');
  if(cnt) cnt.textContent = adv ? (n + ' selected') : 'Simple view';
  panel.querySelectorAll('.wap-btn[data-align]').forEach(b => { b.disabled = !(adv && n >= 2); });
  panel.querySelectorAll('.wap-btn[data-dist]').forEach(b => { b.disabled = !(adv && n >= 3); });   // 16ep: distribute needs 3+
  const ub = panel.querySelector('.wap-undo'); if(ub) ub.disabled = !(typeof _undoStack !== 'undefined' && _undoStack.length > 0);   // 16eq
  const hint = document.getElementById('wap-hint');
  if(hint) hint.textContent = !adv
    ? 'Alignment works on the Advanced canvas. Clean up resets the Simple layout.'
    : (n >= 3 ? 'Align uses the outer edges / centre; Distribute spaces the gaps equally. Undo reverts either.' : (n >= 2 ? 'Aligns to the outer edges or the centre of the selection. Select 3 or more to distribute.' : 'Drag a box around tiles (or shift-click) to select 2 or more, then pick an alignment.'));
}
