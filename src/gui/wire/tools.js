/* ═══ gui/wire/tools.js ═══ Wire, what is drawn: routers, switchers, converters, network switches, the I/O page tile, their title bars and menus ═══ */
const _WTL_PEN_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
// 16iv: saved custom routers (per machine, like the switchers) — listed under the 10×10 default
const _WIRE_SAVED_RT_KEY = 'lbWireCustomRouters';

// ── Router I/O drop-up menu (2026-07-01) ────────────────────────────────
// The bottom-bar trigger opens this. ADD OPTIONS HERE: each {n:N} entry
// drops an N×N router; {custom:true} opens the size prompt. Future
// customizable options (preset labels, default routing, etc.) extend this
// same array + the click handler below.
const _WIRE_ROUTER_MENU = [
  // 16iu (Omar): two entries per section — Custom first, one default below it.
  { section: 'Routers' },
  { custom: true, label: 'Custom router\u2026', sub: 'Pick sources & destinations (1\u201364)' },
  { n: 10, sub: '10 inputs \u00b7 10 outputs \u00b7 default', defaultRt: true },
  { section: 'Switchers' },
  // Brand-agnostic by design (Omar 2026-07-04): no vendor presets. Custom
  // configs the user creates are SAVED (localStorage, cross-show) and are
  // spliced in after the default by _wireToggleRouterMenu.
  { swCustom: true, label: 'Custom switcher\u2026', sub: 'Pick inputs & outputs (1\u201364), saved for reuse' },
  { sw: '8\u00d72 Switcher', nIn: 8, nOut: 2, sub: '8 in \u00b7 2 out \u00b7 default', defaultSw: true },
  // 16jd (Omar, a show drawing): gear that is not a matrix — converters (Decimator, DA, scaler) with a cable
  // type on every port, and network switches that are one list of ports. Both live in wireAdvanced.devices.
  { section: 'Devices' },
  { dev: 'converter', label: 'Converter\u2026', sub: 'In / out ports, a cable type on each' },
  { dev: 'switch', label: 'Switch\u2026', sub: 'One list of ports, Ethernet by default' },
];
// Saved custom switchers — persisted per MACHINE (localStorage), not per
// show, so a config built once ("16\u00d78") is reusable on every future show.
const _WIRE_SAVED_SW_KEY = 'lbWireCustomSwitchers';
function _ipCellVal(router,side,i){ const c=_ipCell(router,side,i); return 'value="'+_esc(c.v)+'"'+(c.ip?' data-ip-auto="'+_esc(c.ip)+'" title="'+_esc((c.auto?c.auto+' · ':'')+'IP '+c.ip)+'"'+_fxSlotStyle(router,c.v):''); }   /* the tooltip names no origin: the IP can be a note's or Details' (16el); 16la-fix (U1): whole in its column */
function _ipPortVal(d,side,i){
  const p=(typeof _wireAdvDevPort==='function'?_wireAdvDevPort(d,side,i):null)||{}, nm=String(p.name||'');
  if(d&&d.kind==='switch'&&!nm.trim()){ const ip=_ipOfSwitchPort(d,i); if(ip) return 'value="'+_esc(ip)+'" data-ip-auto="'+_esc(ip)+'"'; }
  return 'value="'+_esc(nm)+'"';
}
/* inline styles only (the Wire sheets carry only the page's :root / #wire-overlay rules, and the light sheet's own rules would
   paint the bar grey): the bar, the name, the pencil; !important where the light sheet's rules are !important */
/* 16ld-fix2: h = the bar's height (_wtlHdr); one row: the pencil (or the lock) and the
   name side by side (16ld-fix wrapped the bar, so the name went under the pencil beside a 176-wide picture) */
/* 16lc-picsize: pw = the width of the tool's picture box (a converter's _WTL_PW_S, else _WTL_PW): the bar's right padding holds the box */
function _wtlBarStyle(bg, ink, h, pw){ return 'height:' + (h || _WTL_HDR) + 'px;justify-content:flex-start;flex-wrap:nowrap;align-content:center;gap:6px 12px;padding:0 ' + ((pw || _WTL_PW) + _WTL_IN + 14) + 'px 0 16px;background:' + bg + ' !important;color:' + ink + ' !important;border-bottom-color:' + _wireRgba(ink, 0.22) + ' !important'; }
/* 16ld-fix: _wtlNameStyle is gone: the name in a tool's bar is _wtlNameHTML's */
function _wtlPenStyle(ink){ return 'position:relative;top:auto;right:auto;transform:none;flex:none;width:24px;height:24px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid ' + _wireRgba(ink, 0.55) + ';border-radius:999px;background:transparent;color:' + ink + ';cursor:pointer;opacity:1'; }
/* the pencil of a tool that is not resized by it (a converter, a switch, Simple's router): the cursor goes in its name box */
function _wtlPenHTML(ink){ return '<button type="button" class="wtl-pen wtl-ui" style="' + _wtlPenStyle(ink) + '" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wtlPenName(this)" title="Rename this tool" aria-label="Rename this tool">' + _WTL_PEN_SVG + '</button>'; }
/* the name the picture box shows without an image. 16ld-fix2: in the half-size box (55 x 31) on one line or two (split where they come
   out most even), as large as fits, 9 at most, in the room under the upload icon's row and inside the box (49 x 17: A5, it never runs
   under the icon); a line that would need less than 6 is cut with ... (the bar beside the box shows the whole name).
   16lc-picsize: small = a converter's half-size box (exactly as above); else the tile-size box (110 x 62): the same rule in its room
   under the 18 x 18 upload icon's row (98 x 34), 13 at most (a tile's own picture writes its name at 13) */
function _wtlLines(name, small){
  const words = String(name || '').toUpperCase().trim().split(/\s+/).filter(Boolean);
  const F = small ? 9 : 13;
  if(!words.length) return { lines: [], fs: F };
  const W = small ? _WTL_PW_S - 6 : _WTL_PW - 12, H = small ? _WTL_PH_S - 14 : _WTL_PH - 28;
  /* a bold capital is about 0.72 of the size wide, plus the 0.5 letter spacing; a line is 1.18 of the size high */
  {   /* 16lv-names: a tool picture's caption is one row of 12, measured in its own font; a converter's small box too small for it even at 6 px shows the letters that fit and … (the whole name is the bar's tooltip) */
    const L1 = _lbuRows(words.join(' '), 1); if(!L1.length) return { lines: [], fs: F };
    const fs = Math.min(_lbuFitPx(L1, W, F, 6, 800, 0, false, _LBU_SVGF, 0.5), Math.floor(H / 1.18 * 4) / 4);
    return { lines: [_lbuCutTo(L1[0], W, fs, 800, 0, _LBU_SVGF, 0.5)], fs: fs };
  }
}
/* the picture box, drawn after the tile's foreignObject (x, y, w = the tile's box). ro: a sheet or the phone: no upload icon, no x.
   Every part moves with a dragged tile (class wire-adv-thumb / wire-adv-follow, a circle by its centre, as the tiles' pictures) */
/* 16ld-fix: the picture box behaves like a tile's picture: pressing on it starts the tool's drag (the press reaches the tile), a
   plain click (moved 3 px at most, the drag's own rule) uploads, on mouseup, before the drag ends (A6: a drag did not move the tool and
   a short one opened the file window); a name being typed is committed first (A3); the box and its x take the keyboard focus, Enter /
   Space act (B6); the picture's address is escaped (B5: a crafted show file ran script through it) */
function _wtlPicSVG(kind, id, t, x, y, w, name, ro){
  /* 16ld-fix2: the half-size box (55 x 31) 13 in from the right end, centred in the tool's own bar (_wtlHdr); the look of a tile's
     picture halved: corner radius 3, the upload icon 9 x 9 2 in, the name under the icon's row; the x 12 across in the top right corner.
     16lc-picsize: a router's, a switcher's, an I/O Patch page tile's, a network switch's and the Generic Router's box is a tile's picture
     (_WTL_PW x _WTL_PH, 110 x 62) with a tile picture's look: 13 in from the right end and 13 down (centred in its 88 bar), corner radius
     6 (the picture clipped round 5, as a tile's), the upload icon 18 x 18 4 in, the name under the icon's row (13 at most, a tile's), the
     x 16 across; a CONVERTER (sm) keeps the half-size box, drawn exactly as 16ld-fix2 drew it. */
  const sm = _wtlSmall(kind, t), PW = sm ? _WTL_PW_S : _WTL_PW, PH = sm ? _WTL_PH_S : _WTL_PH;
  const k = sm ? { rx: 3, clip: 2.5, sw: 1, top: 12, hint: 2, hs: 9, hr: 2, ico: 3.25, is: 6.5, iw: 2.8, xc: 7, xr: 6, xt: 9.8, xf: 8 }
               : { rx: 6, clip: 5, sw: 1.2, top: 24, hint: 4, hs: 18, hr: 4, ico: 7.5, is: 11, iw: 2.4, xc: 11, xr: 8, xt: 14.5, xf: 10 };
  const px = x + w - _WTL_IN - PW, py = y + (_wtlHdr(kind, t) - PH) / 2, bg = _wtlColor(t, id), ink = _wtlInk(bg);
  const arg = '\'' + kind + '\',\'' + String(id).replace(/[^A-Za-z0-9_-]/g, '') + '\'';
  const call = function(fn){ return fn + '(' + arg + ')'; };
  const nm = _esc(String(name || '').trim() || 'this tool');
  let s = '<g class="wtl-pic" data-wtl="' + _esc(kind + ':' + id) + '">';
  if(t && t.pic) s += '<image class="wire-adv-thumb wtl-img" href="' + _esc(t.pic) + '" x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round ' + k.clip + 'px)" pointer-events="none"/>';
  else {
    s += '<rect class="wire-adv-thumb wtl-auto" x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + k.rx + '" ry="' + k.rx + '" fill="' + bg + '" stroke="' + _wireRgba(ink, 0.45) + '" stroke-width="' + k.sw + '" pointer-events="none"/>';
    const L = _wtlLines(name, sm), lh = L.fs * 1.18, top = Math.max(py + k.top, py + (PH - L.lines.length * lh) / 2);   /* under the icon's row (its inset + its size + 2) */
    L.lines.forEach(function(l, i){
      const ly = top + (i + 0.5) * lh + L.fs * 0.36;
      s += '<text class="wire-adv-thumb wtl-auto-t" x="' + (px + PW / 2) + '" y="' + (Math.round(ly * 100) / 100) + '" text-anchor="middle" fill="' + ink + '" font-size="' + L.fs + '" font-weight="800" letter-spacing="0.5" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif" pointer-events="none">' + _esc(l) + '</text>';
    });
  }
  if(!ro){
    s += '<rect class="wtl-ui wtl-hit wire-adv-follow" x="' + px + '" y="' + py + '" width="' + PW + '" height="' + PH + '" rx="' + k.rx + '" ry="' + k.rx + '" fill="transparent" pointer-events="all" style="cursor:pointer" tabindex="0" role="button" aria-label="' + ((t && t.pic) ? 'Replace the picture of ' : 'Upload a picture for ') + nm + '" onmousedown="_wtlDown(event)" onmouseup="_wtlUp(event,' + arg + ')" onkeydown="_wtlKey(event,' + arg + ',0)"><title>' + ((t && t.pic) ? 'Click to replace the picture, drag to move the tool' : 'Click to upload a picture, drag to move the tool') + '</title></rect>';
    s += '<rect class="wtl-ui wtl-hint wire-adv-follow" x="' + (px + k.hint) + '" y="' + (py + k.hint) + '" width="' + k.hs + '" height="' + k.hs + '" rx="' + k.hr + '" ry="' + k.hr + '" fill="rgba(0,0,0,.55)" pointer-events="none"/>';
    s += '<svg class="wtl-ui wtl-ico wire-adv-follow" x="' + (px + k.ico) + '" y="' + (py + k.ico) + '" width="' + k.is + '" height="' + k.is + '" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="' + k.iw + '" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
    if(t && t.pic){
      s += '<circle class="wtl-ui wtl-clr" cx="' + (px + PW - k.xc) + '" cy="' + (py + k.xc) + '" r="' + k.xr + '" fill="rgba(0,0,0,.7)" pointer-events="all" style="cursor:pointer" tabindex="0" role="button" aria-label="Remove the picture of ' + nm + '" onmousedown="event.preventDefault();event.stopPropagation()" onclick="event.stopPropagation();_wtlCommitName();' + call('_wtlRemovePic') + '" onkeydown="_wtlKey(event,' + arg + ',1)"><title>Remove the picture</title></circle>';
      s += '<text class="wtl-ui wtl-clr wire-adv-follow" x="' + (px + PW - k.xc) + '" y="' + (py + k.xt) + '" text-anchor="middle" font-size="' + k.xf + '" font-weight="700" fill="#ffffff" pointer-events="none">✕</text>';
    }
  }
  return s + '</g>';
}
/* a router renamed on its tile keeps the focus (no redraw, 16ju): its picture box follows the name in place */
function _wtlRefreshPic(kind, id){
  const svg = document.querySelector('#wire-diagram svg'); if(!svg) return;
  const nid = (kind === 'hub') ? 'hub' : (kind + ':' + id);
  const g = Array.from(svg.querySelectorAll('g.wire-node')).find(function(e){ return e.getAttribute('data-node-id') === nid; }); if(!g) return;
  const old = g.querySelector('.wtl-pic'), r = g.querySelector('rect'); if(!old || !r) return;
  const t = _wtlObj(kind, id, false), tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  tmp.innerHTML = _wtlPicSVG(kind, id, t, parseFloat(r.getAttribute('x')), parseFloat(r.getAttribute('y')), parseFloat(r.getAttribute('width')), _wtlName(kind, t), false);
  if(tmp.firstElementChild) old.replaceWith(tmp.firstElementChild);
  const sh = g.querySelector('.wtl-nm-show');   /* 16ld-fix: the name shown in the bar follows too */
  if(sh){ const nm = _wtlName(kind, t), wrap = sh.parentNode; _wtlNmSet(sh, nm); if(wrap && wrap.classList && wrap.classList.contains('wtl-nm')) wrap.setAttribute('title', nm); }   /* 16ld-fix2: drawn at the bar's own size; its tooltip follows (16lc-names: fitted again, up to three lines) */
}
/* o: { name, ph (shown when the name is empty), w (the tile's width), base / ls (the bar's font size and letter spacing), ink,
   lead (the pencil or the lock, '' for none), input (the type box's attributes, '' = read only: a sheet, the phone, a locked tile),
   tip (added to the tooltip) } */
function _wtlNameRoom(o, paper){ return (+o.w || 0) - 2 - 16 - (_WTL_PW + _WTL_IN + 14) - ((o.lead && !paper) ? (o.leadW || 24) + 12 : 0); }   /* the tile's border, the bar's left padding, its right padding (the picture box), the pencil and the gap after it */
/* the style of the name shown in the bar (.wtl-nm-show): lines = drawn as its lines; else the 16ld-fix2 block (one line or two) */
function _wtlNmStyle(fs, ls, ink, lines){ return (lines ? 'display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis' : 'display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;text-overflow:ellipsis;white-space:normal;overflow-wrap:anywhere') + ';line-height:1.15;width:100%;text-align:left;font-size:' + fs + 'px;letter-spacing:' + ls + 'em;color:' + ink + ' !important;background:transparent !important'; }
/* [its style, its inside]; room 0 (a converter): as before */
function _wtlNmShow(shown, room, base, ls, ink){
  {   /* 16lv-names: replaces the 16lc-names / -midword / -onlyword fit (up to three lines, smaller to 11 px) */
    const R = _lbuRows(shown, 2), fs = (room > 0 && R.length) ? _lbuFitPx(R, room, base, 7, 800, ls, true) : base;   /* down to 7 px only for rows of wide letters (emoji) */
    return [_wtlNmStyle(fs, ls, ink, true), R.map(_esc).join('<br/>')];
  }   /* 16lc-midword-fix: mid = the last resort */
}
/* a name renamed in place (a router keeps the focus, 16ju: _wtlRefreshPic) is fitted again to its room on screen */
function _wtlNmSet(sh, nm){
  const p = String(sh.getAttribute('data-wtl-fit') || '').split('|');
  if(p.length < 5){ sh.innerHTML = _lbuRows(nm, 2).map(_esc).join('<br/>'); return; }   /* 16lv-names: the rows */
  const N = _wtlNmShow(nm, +p[0], +p[2], +p[3], p[4]); sh.setAttribute('style', N[0]); sh.innerHTML = N[1];
}
/* 16lc-names: o.big = a tool with the tile-size picture (its name fitted on up to three lines); o.leadW = the width of what comes
   before the name when it is not the 24 px pencil (the lock: 12). data-wtl-fit (an editable tool only: the room on screen | on
   paper | the size | the letter spacing | the ink) lets a rename in place and the paper fit it again. 16lc-onlyword-fix: o.paper = a
   name drawn only on paper (Simple's sheet), fitted at 100 % only (_wtlNmPap). */
function _wtlNameHTML(o){
  const shown = String(o.name || '').trim() || String(o.ph || '');
  let s = (o.lead || '') + '<span class="wtl-nm" title="' + _esc(shown + (o.tip || '')) + '" style="position:relative;flex:1 1 110px;min-width:0;min-height:34px;display:flex;align-items:center;color:' + o.ink + ' !important">';
  const room = o.big ? _wtlNameRoom(o, false) : Math.max(0, (+o.w || 0) - 2 - 16 - (_WTL_PW_S + _WTL_IN + 14) - (o.lead ? (o.leadW || 24) + 12 : 0)), pp = _wtlNmPap; let N;   /* 16lv-names: a converter's bar has a room too, so a wide row is set smaller, never cut */
  if(o.paper) _wtlNmPap = true; try { N = _wtlNmShow(shown, room, o.base, o.ls, o.ink); } finally { _wtlNmPap = pp; }   /* 16lc-onlyword-fix: o.paper fits at 100 % */
  s += '<span class="wtl-nm-show"' + (o.input ? ' aria-hidden="true"' : '') + ' style="' + N[0] + '"' + ((o.big && o.input) ? ' data-wtl-fit="' + room + '|' + _wtlNameRoom(o, true) + '|' + o.base + '|' + o.ls + '|' + o.ink + '"' : '') + '>' + N[1] + '</span>';
  if(o.input) s += '<input type="text" ' + o.input + ' style="position:absolute;left:0;top:0;width:100%;height:100%;margin:0;padding:0 4px;box-sizing:border-box;opacity:0;cursor:text;text-align:left;letter-spacing:' + o.ls + 'em;color:' + o.ink + ' !important;background:transparent !important" />';
  return s + '</span>';
}
function _wireSavedRouters(){ try{ const arr = JSON.parse(localStorage.getItem(_WIRE_SAVED_RT_KEY) || '[]'); return Array.isArray(arr) ? arr.filter(function(c){ return c && c.nIn >= 1 && c.nOut >= 1; }) : []; }catch(e){ return []; } }
function _wireRemoveSavedRouter(idx){ try{ const arr = _wireSavedRouters(); arr.splice(idx, 1); localStorage.setItem(_WIRE_SAVED_RT_KEY, JSON.stringify(arr)); }catch(e){} }
// 16ju (Omar): got the first configuration wrong? The pencil on the tile reopens the size popup with the current counts.
// Growing adds blank rows; shrinking is refused while a removed port still holds a cable.
function _wireRouterPenHTML(id, ink){   /* 16ld-tools: first on the left of the taller header, in the ink of its coloured bar */
  return '<button type="button" class="wire-router-pen wtl-ui"' + (ink ? ' style="' + _wtlPenStyle(ink) + '"' : '') + ' onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvResizeRouter(\'' + id + '\')" title="Change the number of inputs and outputs" aria-label="Resize this tile"><svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>';
}
function _wireDevConnBtnHTML(devId, side, i, conn){
  const spec = _wireCableSpec(conn);
  const fam = spec ? spec.fam : '';
  return '<button type="button" class="wire-cable-btn dv-conn' + (spec ? ' set ' + fam : '') + '" data-sys-kind="wdev" data-sys-id="' + _esc(devId + ':' + side + ':' + i) + '" data-sys-field="connector" data-sys-value="' + _esc(conn || '') + '" data-wire-origin="1" onclick="event.stopPropagation();_sysOpenDropdown(this)" onmousedown="event.stopPropagation()" title="' + (spec ? 'Cable type: ' + _esc(spec.type) + ', click to change' : 'Pick the cable type for this port') + '">'
    + _lbPillIcoHTML(conn) + '<span class="wire-cable-btn-label">' + _esc(spec ? spec.type : 'Type') + '</span>'
    + '<span class="wire-cable-btn-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span></button>';
}
function _wireAdvDeviceTileHTML(d, isSelected){
  const isSw = d.kind === 'switch';
  const rows = _wireAdvDevRows(d);
  let h = '<div xmlns="http://www.w3.org/1999/xhtml" class="wire-router-tile wire-device-tile' + (isSelected ? ' selected' : '') + '">';
  const _wb = _wtlColor(d, d.id), _wi = _wtlInk(_wb);   /* 16ld-tools: the tool's colour on the whole bar, the pencil first, then the name */
  h += '<div class="wire-router-title wire-device-title" style="' + _wtlBarStyle(_wb, _wi, _wtlHdr('device', d), _wtlSmall('device', d) ? _WTL_PW_S : _WTL_PW) + '">' + _wtlNameHTML({ name: d.name || '', ph: isSw ? 'SWITCH' : 'CONVERTER', w: _wireAdvDevGeom(d).w, base: 15, ls: 0.12, ink: _wi, big: !_wtlSmall('device', d), lead: _wtlPenHTML(_wi),
    input: 'class="wtl-name wtl-ui" value="' + _esc(d.name || '') + '" onchange="_wireAdvDeviceField(\'' + d.id + '\', \'name\', this.value)" onmousedown="event.stopPropagation()" placeholder="' + (isSw ? 'SWITCH' : 'CONVERTER') + '" maxlength="40" aria-label="' + (isSw ? 'Switch' : 'Converter') + ' name"' }) + '</div>';   /* 16ld-fix: the name in full, the box you type in over it */
  h += '<div class="wire-router-grid wire-device-grid' + (isSw ? ' one' : '') + '">';
  h += isSw ? '<div class="r-hdr">Ports</div>' : '<div class="r-hdr">In</div><div class="r-hdr">Out</div>';
  const cell = function(side, i){
    const p = _wireAdvDevPort(d, side, i);
    if(!p) return '<div class="rc rc-dead"></div>';
    const ph = (isSw ? 'Port ' : (side === 'in' ? 'In ' : 'Out ')) + (i + 1);
    return '<div class="rc dv-cell">' + _wireDevConnBtnHTML(d.id, side, i, p.conn)
      + '<input type="text" class="dv-name" ' + _ipPortVal(d, side, i) + ' placeholder="' + ph + '" onchange="_wireAdvDevicePortName(\'' + d.id + '\', \'' + side + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" maxlength="40" />'
      + '<button type="button" class="dv-x" title="Remove this port" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvDeviceRemovePort(\'' + d.id + '\', \'' + side + '\', ' + i + ')">×</button></div>';
  };
  for(let i = 0; i < rows; i++){ h += cell('in', i); if(!isSw) h += cell('out', i); }
  const add = function(side){ return '<div class="dv-foot"><button type="button" class="dv-add" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvDeviceAddPort(\'' + d.id + '\', \'' + side + '\')">+ ' + (isSw ? 'Port' : (side === 'in' ? 'In' : 'Out')) + '</button></div>'; };
  h += add('in'); if(!isSw) h += add('out');
  h += '</div></div>';
  return h;
}
function _wireSavedSwitchers(){
  try{
    const raw = localStorage.getItem(_WIRE_SAVED_SW_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter(function(c){ return c && c.nIn >= 1 && c.nOut >= 1; }) : [];
  }catch(e){ return []; }
}
function _wireRemoveSavedSwitcher(idx){
  try{
    const arr = _wireSavedSwitchers();
    arr.splice(idx, 1);
    localStorage.setItem(_WIRE_SAVED_SW_KEY, JSON.stringify(arr));
  }catch(e){}
}

// Two-number popup used by BOTH custom builders (router: Sources/Destinations,
// switcher: Inputs/Outputs). Replaces the old chained prompt()s.
function _wireOpenIOCountModal(o){
  var ex=document.getElementById('wire-iocount-overlay'); if(ex) ex.remove();
  var wrap=document.createElement('div');
  wrap.id='wire-iocount-overlay'; wrap.className='sys-modal-overlay'; wrap.style.zIndex='990';
  wrap.innerHTML='<div class="sys-modal" style="max-width:400px">'
    +'<div class="sys-modal-header"><h3><span class="strip"></span>'+_esc(o.title||'Custom size')+'</h3>'
    +'<button class="sys-modal-close" id="wire-ioc-x"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>'
    +'<div class="sys-modal-body"><div style="display:flex;gap:14px">'
    +'<label style="flex:1;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text3)">'+_esc(o.leftLabel||'Inputs')
    +'<input id="wire-ioc-left" type="number" min="1" max="64" value="'+(o.leftDefault||16)+'" style="width:100%;margin-top:6px;font-size:14px;padding:8px 12px;border:1px solid var(--ss-border-soft);border-radius:4px;background:var(--n-track);color:var(--n-cyan);outline:none;box-sizing:border-box;text-align:center;font-family:var(--font-mono);box-shadow:inset 2px 2px 4px rgba(0,0,0,.5)"></label>'
    +'<label style="flex:1;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text3)'+(o.single?';display:none':'')+'">'+_esc(o.rightLabel||'Outputs')
    +'<input id="wire-ioc-right" type="number" min="1" max="64" value="'+(o.rightDefault||8)+'" style="width:100%;margin-top:6px;font-size:14px;padding:8px 12px;border:1px solid var(--ss-border-soft);border-radius:4px;background:var(--n-track);color:var(--n-cyan);outline:none;box-sizing:border-box;text-align:center;font-family:var(--font-mono);box-shadow:inset 2px 2px 4px rgba(0,0,0,.5)"></label>'
    +'</div><div style="font-size:10px;color:var(--text3);margin-top:10px">'+(o.single?'1\u201364 ports. Add or remove more on the tile.':'1\u201364 each. Rows past the smaller side stay blank on that side.')+'</div></div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" id="wire-ioc-cancel">Cancel</button>'
    +'<button class="sys-modal-btn primary" id="wire-ioc-go">'+_esc(o.confirmLabel||'Add')+'</button></div></div>';
  document.body.appendChild(wrap);
  function close(){ var w=document.getElementById('wire-iocount-overlay'); if(w) w.remove(); document.removeEventListener('keydown',esc2,true); }
  function esc2(e){ if(e.key==='Escape'){ e.stopPropagation(); close(); } }
  function go(){
    var l=parseInt(document.getElementById('wire-ioc-left').value,10);
    var r2=parseInt(document.getElementById('wire-ioc-right').value,10);
    if(!(l>=1&&l<=64)||(!o.single&&!(r2>=1&&r2<=64))){
      if(typeof showAlert==='function') showAlert({variant:'warning',title:'Invalid size',message:'Enter whole numbers between 1 and 64 for both fields.'});
      return;
    }
    close(); if(typeof o.onConfirm==='function') o.onConfirm(l,r2);
  }
  document.getElementById('wire-ioc-x').onclick=close;
  document.getElementById('wire-ioc-cancel').onclick=close;
  document.getElementById('wire-ioc-go').onclick=go;
  wrap.addEventListener('click',function(e){ if(e.target===wrap) close(); });
  wrap.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); go(); } });
  document.addEventListener('keydown',esc2,true);
  setTimeout(function(){ var f=document.getElementById('wire-ioc-left'); if(f){ f.focus(); f.select(); } },30);
}
function _wireCloseRouterMenu(){
  var m = document.getElementById('wire-router-menu'); if(m) m.remove();
  document.removeEventListener('keydown', _wireRouterMenuEsc, true);
}
function _wireRouterMenuEsc(e){ if(e.key === 'Escape'){ e.stopPropagation(); _wireCloseRouterMenu(); } }
function _wireToggleRouterMenu(ev){
  if(ev) ev.stopPropagation();
  var ex = document.getElementById('wire-router-menu'); if(ex){ _wireCloseRouterMenu(); return; }
  // The style bar renders into BOTH containers (desktop bottom + mobile top),
  // so this id is duplicated and getElementById returns the HIDDEN top copy
  // (rect all zeros -> menu positioned above the viewport = 'never opens').
  // Anchor to the button that was actually clicked.
  var btn = (ev && ev.currentTarget && ev.currentTarget.id === 'wire-router-menu-btn')
    ? ev.currentTarget
    : document.getElementById('wire-router-menu-btn');
  if(!btn) return;
  var r = btn.getBoundingClientRect();
  if(!r.width && !r.height){
    // hidden duplicate — find a VISIBLE instance instead
    var all = document.querySelectorAll('#wire-router-menu-btn, [id="wire-router-menu-btn"]');
    for(var qi = 0; qi < all.length; qi++){
      var rr = all[qi].getBoundingClientRect();
      if(rr.width && rr.height){ btn = all[qi]; r = rr; break; }
    }
  }
  var m = document.createElement('div'); m.id = 'wire-router-menu';
  m.style.cssText = 'position:fixed;z-index:9000;background:var(--ss-bg-card,#161a20);border:1px solid var(--ss-border-soft);border-radius:10px;box-shadow:var(--n-shadow-raised);padding:6px;min-width:210px';
  // Merge the static config with the user's saved custom switchers.
  var _menuItems = [];
  _WIRE_ROUTER_MENU.forEach(function(it){
    _menuItems.push(it);
    if(it.custom){   // 16iz (Omar): Custom first, its saved customs right under it, the default last
      _wireSavedRouters().forEach(function(cfg, ci){
        if(cfg.nIn === 10 && cfg.nOut === 10) return;
        _menuItems.push({ rt: true, label: cfg.nIn + '\u00d7' + cfg.nOut + ' Router', nIn: cfg.nIn, nOut: cfg.nOut,
          sub: cfg.nIn + ' sources \u00b7 ' + cfg.nOut + ' destinations \u00b7 saved custom', saved: true, savedIdx: ci, savedKind: 'router' });
      });
    }
    if(it.swCustom){   // 16iz: same for switchers
      _wireSavedSwitchers().forEach(function(cfg, ci){
        if(cfg.nIn === 8 && cfg.nOut === 2) return;   // the default already covers it
        _menuItems.push({ sw: cfg.nIn + '\u00d7' + cfg.nOut + ' Switcher', nIn: cfg.nIn, nOut: cfg.nOut,
          sub: cfg.nIn + ' in \u00b7 ' + cfg.nOut + ' out \u00b7 saved custom', saved: true, savedIdx: ci });
      });
    }
  });
  // 16ix (Omar): a patch page that holds rows is a pickable tile — every input and output already labelled
  try{ if(typeof ioAdvanced!=='undefined'&&ioAdvanced&&Array.isArray(ioAdvanced.pages)){ const pgs=ioAdvanced.pages.map(function(p,i){ return {p:p,i:i}; }).filter(function(x){ return _ioAdvPageUsed(x.p); }); if(pgs.length){ _menuItems.push({ section: 'I/O Patch pages' }); pgs.forEach(function(x){ const nIn=(x.p.sources||[]).filter(function(r){ return r&&(r.name||'').trim()&&_ioAdvRowPrints(r); }).length, nOut=(x.p.dests||[]).concat(x.p.mvs||[]).filter(function(r){ return r&&(r.name||'').trim()&&_ioAdvRowPrints(r); }).length; _menuItems.push({ patch: x.i, label: x.p.name||('Page '+(x.i+1)), sub: nIn+' in \u00b7 '+nOut+' out \u00b7 from the I/O Patch' }); }); } } }catch(e){}
  _menuItems.forEach(function(opt, _oi){
    if(opt.section){
      var sh = document.createElement('div');
      sh.style.cssText = 'font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--text3);padding:' + (_oi === 0 ? '5px 10px 4px' : '9px 10px 4px;border-top:1px solid var(--ss-border-soft);margin-top:5px');
      sh.textContent = opt.section;
      m.appendChild(sh);
      return;
    }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'wire-router-menu-item';
    b.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:8px 10px;border:none;background:transparent;border-radius:7px;cursor:pointer;color:var(--text);font-family:inherit';
    var label = opt.sw ? opt.sw : ((opt.rt || opt.dev || opt.patch !== undefined) ? opt.label : ((opt.custom || opt.swCustom) ? (opt.label || 'Custom\u2026') : (opt.n + '\u00d7' + opt.n + ' Router')));
    b.innerHTML = '<span style="flex:1;min-width:0"><span style="display:block;font-size:13px;font-weight:600">' + label + '</span>'
      + '<span style="display:block;font-size:10px;color:var(--text3)">' + (opt.sub || '') + '</span></span>';
    if(opt.saved){
      b.innerHTML += '<span class="wire-router-menu-del" title="Remove from this list">\u00d7</span>';
      b.querySelector('.wire-router-menu-del').addEventListener('click', function(e){
        e.stopPropagation();
        if(opt.savedKind === 'router') _wireRemoveSavedRouter(opt.savedIdx); else _wireRemoveSavedSwitcher(opt.savedIdx);
        _wireCloseRouterMenu(); _wireToggleRouterMenu();   // rebuild in place
      });
    }
    b.addEventListener('click', function(){
      _wireCloseRouterMenu();
      if(opt.swCustom) _wireAdvAddSwitcherCustom();
      else if(opt.patch !== undefined) _wireAdvAddPatchTile(opt.patch);
      else if(opt.dev) _wireAdvAddDeviceCustom(opt.dev);   // 16jd
      else if(opt.rt) _wireAdvAddRouterAsym(opt.nIn, opt.nOut);
      else if(opt.sw) _wireAdvAddSwitcher(opt.sw, opt.nIn, opt.nOut);
      else if(opt.custom) _wireAdvAddRouterCustom();
      else _wireAdvAddRouter(opt.n);
    });
    m.appendChild(b);
  });
  document.body.appendChild(m);
  // Drop-UP above the trigger when there's room; flip to drop-DOWN when the
  // trigger sits high (mobile top bar). Always clamped into the viewport.
  var _z = _menuZoom(m), mw = (m.offsetWidth || 210) * _z, mh = (m.offsetHeight || 300) * _z;   /* 16lr-menuzoom: Wire's router menu too */
  m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - mw - 8)) / _z + 'px';
  if(r.top - 8 >= mh){
    m.style.bottom = Math.max(8, (window.innerHeight - r.top + 8)) / _z + 'px';
  } else {
    var _mt = Math.min(r.bottom + 8, window.innerHeight - mh - 8);
    m.style.top = Math.max(8, _mt) / _z + 'px';
  }
  document.addEventListener('keydown', _wireRouterMenuEsc, true);
  setTimeout(function(){
    document.addEventListener('click', function _c(e){
      var mm = document.getElementById('wire-router-menu');
      if(!mm){ document.removeEventListener('click', _c); return; }
      if(!mm.contains(e.target) && !(e.target.closest && e.target.closest('#wire-router-menu-btn'))){ _wireCloseRouterMenu(); document.removeEventListener('click', _c); }
    });
  }, 0);
}
function _wireAdvMatrixGridHTML(router, rx){
  const inC = router.inC || router.size, outC = router.outC || router.size;
  const a = (_wireRtArmed && _wireRtArmed.rid === router.id) ? _wireRtArmed : null;
  const litIn = (a && a.side === 'out' && router.outputs[a.i]) ? router.outputs[a.i].assignedInput : null;
  const q = function(v){ return _esc(v || ''); };
  let h = '<div class="wire-router-grid wire-switcher-grid wire-matrix-grid">';
  h += '<div class="r-hdr">#</div><div class="r-hdr">Source</div><div class="r-hdr">ID</div><div class="r-hdr">In</div><div class="r-hdr">Out</div><div class="r-hdr">Destination</div><div class="r-hdr">ID</div><div class="r-hdr">#</div>';
  for(let i = 0; i < router.size; i++){
    const cin = router.inputs[i], cout = router.outputs[i];
    if(i < inC && cin){
      const fed = router.outputs.filter((o, k) => o && k < outC && o.assignedInput === i).length;
      const cls = 'rt-btn rt-in' + ((a && a.side === 'in' && a.i === i) ? ' armed' : (litIn === i ? ' lit' : (fed ? ' routed' : '')));
      h += '<div class="rc rc-num">' + (i + 1) + '</div>';
      h += '<div class="rc"><input type="text" value="' + q(cin.name) + '" placeholder="\u2014" onchange="_wireAdvRouterInputName(\'' + router.id + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" /></div>';
      h += '<div class="rc"><input type="text" class="r-slot" ' + _ipCellVal(router, 'in', i) + ' placeholder="\u2014" onchange="_wireAdvSwitcherPt(\'' + router.id + '\', \'in\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" />' + rx('in', i) + '</div>';
      h += '<div class="rc rc-rt"><button type="button" class="' + cls + '" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireRtClick(\'' + router.id + '\', \'in\', ' + i + ')" title="Input ' + (i + 1) + (fed ? ', feeds ' + fed + ' output' + (fed > 1 ? 's' : '') : '') + '">' + (i + 1) + '</button></div>';
    } else h += '<div class="rc rc-num rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-rt rc-dead"></div>';
    if(i < outC && cout){
      const src = (cout.assignedInput != null && router.inputs[cout.assignedInput]) ? cout.assignedInput : null;
      const cls = 'rt-btn rt-out' + ((a && a.side === 'out' && a.i === i) ? ' armed' : ((a && a.side === 'in' && src === a.i) ? ' lit' : (src != null ? ' routed' : '')));
      h += '<div class="rc rc-rt"><button type="button" class="' + cls + '" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireRtClick(\'' + router.id + '\', \'out\', ' + i + ')" title="Output ' + (i + 1) + (src != null ? ', fed by input ' + (src + 1) : ', press, then pick an input') + '">' + (i + 1) + (src != null ? '<span class="rt-src">' + (src + 1) + '</span>' : '') + '</button></div>';
      h += '<div class="rc"><input type="text" value="' + q(cout.name) + '" placeholder="\u2014" onchange="_wireAdvRouterOutputName(\'' + router.id + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" /></div>';
      h += '<div class="rc"><input type="text" class="r-slot" ' + _ipCellVal(router, 'out', i) + ' placeholder="\u2014" onchange="_wireAdvSwitcherPt(\'' + router.id + '\', \'out\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" />' + rx('out', i) + '</div>';
      h += '<div class="rc rc-num">' + (i + 1) + '</div>';
    } else h += '<div class="rc rc-rt rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-num rc-dead"></div>';
  }
  return h;
}
function _wireAdvRouterTileHTML(router, isSelected, o){
  o = o || {};
  const canEdit = !o.static && _wireRouterEditable(router);   /* 16jw: footer + row × */
  const rx = function(side, i){ return canEdit ? ('<button type="button" class="r-x" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvRouterRemovePort(\'' + router.id + '\', \'' + side + '\', ' + i + ')" title="Remove this ' + (side === 'in' ? 'input' : 'output') + '" aria-label="Remove row">\u00d7</button>') : ''; };
  const safeTitle = _esc(router.title || 'ROUTER I/O');
  const safeLabel = _esc(router.label || ('Router ' + router.size + 'x' + router.size));
  let h = '<div xmlns="http://www.w3.org/1999/xhtml" class="wire-router-tile' + (isSelected ? ' selected' : '') + '">';
  const _wb = _wtlColor(router, router.id), _wi = _wtlInk(_wb);   /* 16ld-tools: the tool's colour on the whole bar; the pencil (or the lock) first, then the name */
  if(router.patchUid || router.patchPage){   /* 16ja: named by its I/O Patch page */
    h += '<div class="wire-router-title wire-title-locked" title="Named by its I/O Patch page \u2014 rename it there" style="' + _wtlBarStyle(_wb, _wi) + '">' + _wtlNameHTML({ name: router.title || 'ROUTER I/O', ph: '', w: 820, base: 18, ls: 0.18, ink: _wi, big: true, leadW: 12, input: '', tip: ' — named by its I/O Patch page, rename it there',   /* 16ld-fix2: the tooltip */
      lead: '<svg aria-hidden="true" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:' + _wi + ' !important;flex:none;opacity:.85"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>' }) + '</div>';   /* 16ld-fix: the lock first, then the name in full */
    h += '<div class="wire-router-subtitle"><span>' + safeLabel + '</span></div>';   /* 16ld-tools: the IN / OUT band every router tile has; a tile from an I/O Patch page drew none, so its rows sat 44 px above their points */
  } else {
    h += '<div class="wire-router-title" style="' + _wtlBarStyle(_wb, _wi) + '">' + _wtlNameHTML({ name: router.title || 'ROUTER I/O', ph: 'ROUTER I/O', w: 820, base: 18, ls: 0.18, ink: _wi, big: true, lead: o.static ? '' : _wireRouterPenHTML(router.id, _wi),
      input: o.static ? '' : ('class="wtl-name wtl-ui" value="' + safeTitle + '" onchange="_wireAdvRouterField(\'' + router.id + '\', \'title\', this.value)" onmousedown="event.stopPropagation()" placeholder="ROUTER I/O" aria-label="Router name"') }) + '</div>';   /* 16ju: the pencil resizes the tile (16ld-tools: first on the left; 16ld-fix: the name in full, the box you type in over it) */
    h += '<div class="wire-router-subtitle"><input type="text" value="' + safeLabel + '" onchange="_wireAdvRouterField(\'' + router.id + '\', \'label\', this.value)" onmousedown="event.stopPropagation()" placeholder="Model / rack name" /></div>';
  }
  const isSw = !(router.kind !== 'switcher' && canEdit);   // 16el: one 6-column tile for both tools · 16jx: an editable ROUTER draws the matrix grid instead
  if(!isSw) h += _wireAdvMatrixGridHTML(router, rx);
  const swInC = router.inC || router.size;
  const swOutC = router.outC || router.size;
  if(isSw){
    // Switcher variant: 6-column grid with per-row SLOT fields and
    // asymmetric input/output counts (rows past a side's count go dead).
    h += '<div class="wire-router-grid wire-switcher-grid">';
    h += '<div class="r-hdr">#</div><div class="r-hdr">Source</div><div class="r-hdr">ID</div><div class="r-hdr">#</div><div class="r-hdr">Destination</div><div class="r-hdr">ID</div>';   // 16jv (Omar): Slot → ID
    for(let i = 0; i < router.size; i++){
      const inName  = router.inputs[i]  ? _esc(router.inputs[i].name  || '') : '';
      const outName = router.outputs[i] ? _esc(router.outputs[i].name || '') : '';
      const inSlot  = router.inputs[i]  ? _esc(router.inputs[i].pt  || '') : '';   // 16jv: the ID cell
      const outSlot = router.outputs[i] ? _esc(router.outputs[i].pt || '') : '';
      if(i < swInC){
        h += '<div class="rc rc-num">' + (i + 1) + '</div>';
        h += o.static ? ('<div class="rc"><span class="r-static">' + (inName || '\u2014') + '</span></div>')
                      : ('<div class="rc"><input type="text" value="' + inName + '" placeholder="\u2014" onchange="_wireAdvRouterInputName(\'' + router.id + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" /></div>');
        h += o.static ? ('<div class="rc"><span class="r-static r-slot">' + (inSlot || '\u2014') + '</span></div>')
                      : ('<div class="rc"><input type="text" class="r-slot" ' + _ipCellVal(router, 'in', i) + ' placeholder="\u2014" onchange="_wireAdvSwitcherPt(\'' + router.id + '\', \'in\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" />' + rx('in', i) + '</div>');
      } else {
        h += '<div class="rc rc-num rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-dead"></div>';
      }
      if(i < swOutC){
        h += '<div class="rc rc-num">' + (i + 1) + '</div>';
        h += o.static ? ('<div class="rc"><span class="r-static">' + (outName || '\u2014') + '</span></div>')
                      : ('<div class="rc"><input type="text" value="' + outName + '" placeholder="\u2014" onchange="_wireAdvRouterOutputName(\'' + router.id + '\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" /></div>');
        h += o.static ? ('<div class="rc"><span class="r-static r-slot">' + (outSlot || '\u2014') + '</span></div>')
                      : ('<div class="rc"><input type="text" class="r-slot" ' + _ipCellVal(router, 'out', i) + ' placeholder="\u2014" onchange="_wireAdvSwitcherPt(\'' + router.id + '\', \'out\', ' + i + ', this.value)" onmousedown="event.stopPropagation()" />' + rx('out', i) + '</div>');
      } else {
        h += '<div class="rc rc-num rc-dead"></div><div class="rc rc-dead"></div><div class="rc rc-dead"></div>';
      }
    }
  }
  h += '</div>';
  if(canEdit) h += '<div class="wire-router-foot"><button type="button" class="dv-add" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvRouterAddPort(\'' + router.id + '\', \'in\')" title="Add an input row">+ In</button><button type="button" class="dv-add" onmousedown="event.stopPropagation()" onclick="event.stopPropagation();_wireAdvRouterAddPort(\'' + router.id + '\', \'out\')" title="Add an output row">+ Out</button></div>';   // 16jw (Omar): the converter's footer, here too
  h += '</div>';
  return h;
}
/* 16kk: Tab / Shift+Tab in an ID cell goes to the next / previous ID cell of the SAME column. Committing an ID
   re-renders every tile (the box that had focus is rebuilt), so the move is done by hand: commit, then focus the
   rebuilt neighbour. Off either end of the column Tab behaves as the browser does. */
function _wireAdvPtCellKey(el){
  const m = /_wireAdvSwitcherPt\('([^']+)',\s*'(in|out)',\s*(\d+)/.exec((el && el.getAttribute && el.getAttribute('onchange')) || '');
  return m ? { rid: m[1], side: m[2], idx: parseInt(m[3], 10) } : null;
}
function _wireAdvPtCellEl(rid, side, idx){
  const all = document.querySelectorAll('#wire-diagram input.r-slot');
  for(let i = 0; i < all.length; i++){ const k = _wireAdvPtCellKey(all[i]); if(k && k.rid === rid && k.side === side && k.idx === idx) return all[i]; }
  return null;
}
function _wireAdvPtTabKey(e){
  if(!e || e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target; if(!el || el.tagName !== 'INPUT' || !el.classList || !el.classList.contains('r-slot')) return;
  const k = _wireAdvPtCellKey(el); if(!k) return;
  const next = k.idx + (e.shiftKey ? -1 : 1);
  if(next < 0 || !_wireAdvPtCellEl(k.rid, k.side, next)) return;
  e.preventDefault();
  el.blur();   /* a changed value commits here (onchange -> _wireAdvSwitcherPt -> one undo step -> re-render) */
  const t = _wireAdvPtCellEl(k.rid, k.side, next);
  if(t){ try{ t.focus({ preventScroll: true }); }catch(_e){ t.focus(); } try{ t.select(); }catch(_e){} }
}
/* ══ 16la-fix (2026-09-30): Omar's answers to the IP builder's questions (U1, U3) and the fixes of the two attacks on 16la-colour-mv.
   (U1) "OUT 1 · 192.168.0.1": a router's / switcher's ID cell the user has not typed shows its automatic label AND the IP of the
        item on its cable ("OUT 2 · 10.1.1.9", "BKP · 192.168.0.1", "PRIMARY · 192.168.0.10": a port label typed on a source
        tile is an automatic label of the cell too), just the IP where the cell had no label; a typed cell always wins. It replaces
        16la-ip's "IP in place of the auto ID", which lost those labels on screen and on paper (three MEDIA SERVER rows read the
        same address). A text too long for the column at 12 px is drawn smaller (_fxSlotStyle), so it is whole on screen and on
        the printed sheet: the column is 104 px on a matrix router, 115 px on a switcher that can be edited (the row's x keeps its
        22 px), 137 px on one that cannot, measured on the 820-px tile; 0.61 em a character (SF Mono / Menlo 0.60); 6 px at least.
   (U3) Wire Advanced's HAND-DRAWN destination and AUX cards / tiles "get an IP box like hand-drawn sources have": the same Details
        box as a hand-made source's (16el: the same look, shown for an NDI / ST-2110 / Dante cable), stored on the card
        (wireAdvanced.customDests[].ip / customDsms[].ip, like customSources[].ip), its own undo step, Save lit; its tiles show it
        (the source tile's 16el line); the show's numbering counts it as used (_ipUsed); a router / switcher ID cell or a network
        switch port cabled to one of its tiles shows it as it shows a show item's (_ipOfEnd); a cable type set to NDI, ST-2110,
        Dante or Ethernet on the card gives it the show's next free address in the same undo step, as on a hand-made source
        (_ipGiveCustom, 16la-ip). (U2) and (U4) are kept as they are.
   (M / R) In Wire Simple a destination / AUX / multiviewer tile has its picture at its RIGHT end: a name that would run into the
        picture is drawn smaller (12 down to 9 px), then cut after a whole word with "…" (_fxSimpleName); a name that fits, and
        every tile without a picture there, is drawn exactly as before (live drawing and export alike). 16lb-simple: Simple draws the Advanced tile now, so this fitting is gone. ══ */
function _fxSlotStyle(router,text){
  const ed=(typeof _wireRouterEditable==='function')?_wireRouterEditable(router):false, mx=ed&&!!router&&router.kind!=='switcher';
  const room=mx?104:(ed?115:137), n=String(text||'').length; if(!n) return '';
  const fs=Math.max(6,Math.floor(Math.min(12,room/(n*0.61))*4)/4);
  return (fs<12)?(' style="font-size:'+fs+'px"'):'';
}
