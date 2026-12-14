/* ═══ architect/wire/tools.js ═══ Wire, what happens: routers, switchers, converters, network switches, the I/O page tile, their title bars and menus ═══ */
let _wtlPress = null, _wtlRefocus = '';
function _wtlPenName(btn){ const bar = btn && btn.closest ? btn.closest('.wire-router-title') : null, inp = bar ? bar.querySelector('input') : null; if(inp){ inp.focus(); inp.select(); } }
function _wtlDone(){
  if(typeof _markDirty === 'function') _markDirty(); if(typeof scheduleAutoSave === 'function') scheduleAutoSave(); _wireRender();
  if(_wtlRefocus){   /* 16ld-fix (B6): a picture added / removed from the keyboard: the focus goes back to its picture box */
    const p = _wtlRefocus.split(':'), nid = (p[0] === 'hub') ? 'hub' : (p[0] + ':' + p[1]); _wtlRefocus = '';
    const g = Array.from(document.querySelectorAll('#wire-diagram g.wire-node')).find(function(e){ return e.getAttribute('data-node-id') === nid; });
    const el = g ? g.querySelector('.wtl-pic .wtl-hit') : null; if(el && el.focus) el.focus();
  }
}
/* 16ld-fix (A3, attacker 2026-09-30: a tool's name typed without Enter, then its picture box or its x clicked: a router kept showing its
   old name until the next redraw, a converter / a switch threw NotFoundError, the redraw removing the box whose blur redrew again):
   the name (or any box of the drawing) being typed in is committed first, as leaving it would */
function _wtlCommitName(){ const a = document.activeElement; if(a && a !== document.body && a.closest && a.closest('#wire-diagram') && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && typeof a.blur === 'function') a.blur(); }
function _wtlDown(ev){ _wtlPress = (ev && ev.button === 0) ? { x: ev.clientX, y: ev.clientY } : null; }   /* no stopPropagation: the press is the tile's, it starts the drag */
function _wtlUp(ev, kind, id){
  const p = _wtlPress; _wtlPress = null;
  if(!p || !ev || ev.button !== 0 || ev.shiftKey || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if(Math.abs(ev.clientX - p.x) > 3 || Math.abs(ev.clientY - p.y) > 3) return;   /* a drag moved the tool (the drag's own 3 px rule) */
  _wtlCommitName(); _wtlUpload(kind, id);
}
function _wtlKey(ev, kind, id, rm){
  if(!ev || (ev.key !== 'Enter' && ev.key !== ' ')) return;
  ev.preventDefault(); ev.stopPropagation(); _wtlCommitName(); _wtlRefocus = kind + ':' + id;
  if(rm) _wtlRemovePic(kind, id); else _wtlUpload(kind, id);
}
/* a click on the picture box: the image the user picks, resized as a tile's (_wireUploadThumbnail), its dominant colour for the bar */
function _wtlUpload(kind, id){
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.addEventListener('change', function(){
    const file = inp.files && inp.files[0];
    if(!file){ inp.remove(); return; }
    const reader = new FileReader();
    reader.onload = function(e){
      const img = new Image();
      img.onload = function(){
        const MAX_W = 240, MAX_H = 140, sc = Math.min(MAX_W / img.width, MAX_H / img.height, 1);
        const w = Math.max(1, Math.round(img.width * sc)), h = Math.max(1, Math.round(img.height * sc));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85), dominant = _wireDominantColor(canvas);
        if(kind !== 'hub' && !_wtlObj(kind, id, false)){ inp.remove(); return; }   /* the tool went while the file was read */
        if(typeof pushUndo === 'function') pushUndo();
        const t = _wtlObj(kind, id, true);
        t.pic = dataUrl;
        if(dominant) t.picColor = dominant; else delete t.picColor;   /* a grey image: the bar keeps the palette colour */
        _wtlDone();
        inp.remove();
      };
      img.onerror = function(){ inp.remove(); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
  inp.click();
}
function _wtlRemovePic(kind, id){
  const t = _wtlObj(kind, id, false); if(!t || !t.pic) return;
  if(typeof pushUndo === 'function') pushUndo();
  delete t.pic; delete t.picColor;
  if(kind === 'hub' && wireSettings && wireSettings.simple && !Object.keys(wireSettings.simple).length) delete wireSettings.simple;
  _wtlDone();
}
// Custom router grid — prompt for an N×N size (2–40), then drop that router.
function _wireAdvAddRouterCustom(){
  _wireOpenIOCountModal({
    title: 'Custom Router', leftLabel: 'Sources', rightLabel: 'Destinations',
    leftDefault: 16, rightDefault: 16, confirmLabel: 'Add router',
    onConfirm: function(nIn, nOut){ _wireSaveCustomRouter(nIn, nOut); _wireAdvAddRouterAsym(nIn, nOut); }   // 16iv: remembered like switchers
  });
}
function _wireSaveCustomRouter(nIn, nOut){ try{ nIn = parseInt(nIn, 10); nOut = parseInt(nOut, 10); if(!(nIn >= 1 && nOut >= 1)) return; let arr = _wireSavedRouters().filter(function(c){ return !(c.nIn === nIn && c.nOut === nOut); }); arr.unshift({ nIn: nIn, nOut: nOut }); if(arr.length > 8) arr = arr.slice(0, 8); localStorage.setItem(_WIRE_SAVED_RT_KEY, JSON.stringify(arr)); }catch(e){} }
function _wireAdvAddSwitcherCustom(){
  _wireOpenIOCountModal({
    title: 'Custom Switcher', leftLabel: 'Inputs', rightLabel: 'Outputs',
    leftDefault: 16, rightDefault: 8, confirmLabel: 'Add switcher',
    onConfirm: function(nIn, nOut){
      _wireSaveCustomSwitcher(nIn, nOut);        // remember for future shows
      _wireAdvAddSwitcher('SWITCHER I/O', nIn, nOut);
    }
  });
}
function _wireAdvResizeRouter(id){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === id); if(!r) return;
  const isSw = (r.kind === 'switcher');
  _wireOpenIOCountModal({
    title: (r.title || (isSw ? 'Switcher' : 'Router')) + ' \u00b7 size', leftLabel: isSw ? 'Inputs' : 'Sources', rightLabel: isSw ? 'Outputs' : 'Destinations',
    leftDefault: r.inC || r.size, rightDefault: r.outC || r.size, confirmLabel: 'Apply',
    onConfirm: function(nIn, nOut){
      const blocked = [];
      (wireAdvanced.wires || []).forEach(w => {
        const a = String(w.toId || '').split(':'), b = String(w.fromId || '').split(':');
        if(a[0] === 'rip' && a[1] === id && (parseInt(a[2], 10) || 0) >= nIn) blocked.push('input ' + ((parseInt(a[2], 10) || 0) + 1));
        if(b[0] === 'rop' && b[1] === id && (parseInt(b[2], 10) || 0) >= nOut) blocked.push('output ' + ((parseInt(b[2], 10) || 0) + 1));
      });
      if(blocked.length){ if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Ports still wired', message: 'Unplug ' + blocked.join(', ') + ' first, then shrink the tile.' }); return; }
      if(typeof pushUndo === 'function') pushUndo();
      const size = Math.max(nIn, nOut);
      if(!Array.isArray(r.inputs)) r.inputs = []; if(!Array.isArray(r.outputs)) r.outputs = [];
      while(r.inputs.length < size) r.inputs.push({ name: '', slot: '' });
      while(r.outputs.length < size) r.outputs.push({ name: '', slot: '', assignedInput: null });
      r.inputs.length = size; r.outputs.length = size;
      for(let i = nIn; i < size; i++) r.inputs[i] = { name: '', slot: '' };
      for(let i = nOut; i < size; i++) r.outputs[i] = { name: '', slot: '', assignedInput: null };
      r.outputs.forEach(o => { if(o && o.assignedInput != null && o.assignedInput >= nIn) o.assignedInput = null; });
      if(!r.label || /^\d+ IN \u00b7 \d+ OUT$/.test(r.label) || /^Router \d+x\d+$/.test(r.label)) r.label = nIn + ' IN \u00b7 ' + nOut + ' OUT';
      const _ob = _wireAdvTileBottom('router:' + id);   /* 16kf */
      r.size = size; r.inC = nIn; r.outC = nOut; _wireAdvRouterRelabel(r);
      _wireAdvPushBelow('router:' + id, _ob);   /* 16kf */
      if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
      _wireRender();
    }
  });
}
function _wireAdvAddDeviceCustom(kind){
  const isSw = kind === 'switch';
  _wireOpenIOCountModal({
    title: isSw ? 'Switch' : 'Converter', leftLabel: isSw ? 'Ports' : 'Inputs', rightLabel: 'Outputs',
    leftDefault: isSw ? 8 : 2, rightDefault: 2, single: isSw, confirmLabel: isSw ? 'Add switch' : 'Add converter',
    onConfirm: function(nIn, nOut){ _wireAdvAddDevice(kind, nIn, nOut); }
  });
}
function _wireSaveCustomSwitcher(nIn, nOut){
  try{
    let arr = _wireSavedSwitchers().filter(function(c){ return !(c.nIn === nIn && c.nOut === nOut); });
    arr.unshift({ nIn: nIn, nOut: nOut });        // most recent first, deduped
    if(arr.length > 8) arr = arr.slice(0, 8);     // keep the list tidy
    localStorage.setItem(_WIRE_SAVED_SW_KEY, JSON.stringify(arr));
  }catch(e){}
}
function _wireRtClick(rid, side, i){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === rid); if(!r) return;
  const a = _wireRtArmed;
  if(a && a.rid === rid && a.side === side && a.i === i){ _wireRtArmed = null; _wireRender(); return; }   // same key again: cancel
  if(!a || a.rid !== rid || a.side === side){ _wireRtArmed = { rid: rid, side: side, i: i }; _wireRender(); return; }   // first pick, or a new pick on the same side
  const o = (side === 'out') ? i : a.i, inp = (side === 'in') ? i : a.i;
  const cell = r.outputs[o]; if(!cell){ _wireRtArmed = null; _wireRender(); return; }
  if(typeof pushUndo === 'function') pushUndo();
  cell.assignedInput = (cell.assignedInput === inp) ? null : inp;   // the pair again = clear the route
  _wireRtArmed = null;
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}

function _wireRenderStyleBar(container){
  if(typeof wireSettings !== 'object' || !wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  const style = wireSettings.wireStyle || 'curved';
  const isAdv = (wireSettings.wireView === 'advanced');
  function pillStyle(active){
    return 'padding:6px 14px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-radius:6px;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;border:1px solid ' + (active ? 'var(--n-cyan)' : 'var(--n-line)') + ';background:' + (active ? 'rgba(var(--n-cyan-rgb),0.1)' : 'var(--n-track)') + ';color:' + (active ? 'var(--n-cyan)' : 'var(--text2)') + ';box-shadow:' + (active ? '0 0 8px rgba(var(--n-cyan-rgb),.22)' : 'none') + ';transition:all .12s';
  }
  function flatPillStyle(){
    return 'height:32px;box-sizing:border-box;padding:0 14px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-radius:4px;cursor:pointer;font-family:inherit;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--n-line);background:var(--n-track);color:var(--text2);transition:all .12s';
  }
  // Tiny SVG icons that match the style
  const orthoIcon = '<svg width="20" height="10" viewBox="0 0 20 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 8 H7 V2 H20"/></svg>';
  const curveIcon = '<svg width="20" height="10" viewBox="0 0 20 10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 8 C7 8, 13 2, 20 2"/></svg>';
  const routerIcon = '<svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="10" height="6" rx="1"/><circle cx="4.5" cy="5" r="0.8" fill="currentColor"/><circle cx="7" cy="5" r="0.8" fill="currentColor"/><circle cx="9.5" cy="5" r="0.8" fill="currentColor"/></svg>';
  // 16hh: no "Wire Style" caption — the toggle sits centred on its own (Omar)
  let html = '';   // 16jg (Omar): the Orthogonal / Curved toggle is gone — cables are always orthogonal
  if(isAdv){
    // Router I/O menu — Advanced view only. ONE recess-pill trigger opens a
    // drop-UP menu. Options live in _WIRE_ROUTER_MENU — extend the array to
    // add more (each entry: {n:N} drops an N×N router, {custom:true} prompts).
    html += '<button id="wire-router-menu-btn" onclick="_wireToggleRouterMenu(event)" title="Add a router, a switcher, a converter, a network switch or an I/O Patch page tile" aria-label="Router I/O menu" aria-haspopup="true">' + routerIcon + 'I/O Tools <svg width="9" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" style="margin-left:2px"><path d="M1 5l4-4 4 4"/></svg></button>';
  }
  container.innerHTML = html;
}
