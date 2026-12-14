/* ═══ start.js ═══ what runs when the app opens, in this order ═══ */
document.addEventListener('blur',function(e){ const host=document.getElementById('io-adv'); if(!host||!e.target||!e.target.closest||!host.contains(e.target)) return; const n=e.relatedTarget; _kfBlurTo=(n&&host.contains(n))?{t:Date.now(),el:n}:null; },true);   /* where a Tab or a click is taking the focus, when the blur itself redraws the page (the Rows box) */
document.addEventListener('click',function(e){ const c=e.target&&e.target.closest?e.target.closest('#io-adv .io-note-cell'):null; if(!c) return; e.stopPropagation(); _nwOpen(c); },true);
document.addEventListener('keydown',function(e){
  const t=e.target; if(!t||!t.matches||!t.matches('#io-adv .io-note-cell')) return;
  if(e.key==='Enter'||e.key===' '||(e.key==='ArrowDown'&&e.altKey)){ e.preventDefault(); e.stopPropagation(); _nwOpen(t); }
},true);

// ── Layer FX (2026-09-13, 16fo) ─────────────────────────────────────────────
// Per-preset, per-destination, per-layer properties beyond crop, modelled on
// a switcher's layer Properties panel (Omar's "advance controls" photos):
//   op            opacity 0..256 (switcher scale; the panel also shows 0..100 %)
//   flipH / flipV mirror the source
//   edge          {on,color,op,h,v,round,radius}  border drawn OUTSIDE the visible area
//   shadow        {on,color,op,x,y}               drop shadow of the visible area
// Stored under p.layerFx[sid][n] and rides the preset object (schema v3 stays —
// additive keys; older builds ignore them). Only NON-default records are kept, so
// an untouched layer has no record and renders byte-for-byte as before. Mirrors
// the crop bucket at every lifecycle site: duplicate preset (both clones), copy
// destination, remove destination (both paths), remove layer everywhere; undo is
// the JSON snapshot, so it needs nothing.
const _LFX_DEF = Object.freeze({op:256, flipH:false, flipV:false,
  edge:{on:false, color:'#ffffff', op:256, h:10, v:10, round:false, radius:20},
  shadow:{on:false, color:'#000000', op:160, x:12, y:12}});
if(document.body) _u2Watch(); else document.addEventListener('DOMContentLoaded',_u2Watch);
/* Escape: closes the colour picker (only the picker, not the panel under it); in a table or preset-header cell it cancels the edit (Help: "Escape (in cell) Cancel edit") */
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape') return;
  var dlg=document.getElementById('dlg-overlay'); if(dlg&&dlg.classList.contains('show')) return;
  var cp=document.getElementById('color-pop');
  if(cp&&cp.style.display==='block'&&typeof closeColorPop==='function'){ e.preventDefault(); e.stopImmediatePropagation(); closeColorPop(); return; }   /* 16kp merge: mark the key as handled, or the general "close the top-most thing" handler closes the panel under the picker on the same press */
  var t=e.target;
  if(t&&t.tagName==='INPUT'&&t.closest&&(t.closest('#tbody')||t.closest('.preset-header'))){ t.value=t.defaultValue; t.blur(); }
},true);
/* safety net, same idea as _fsDrowSync: whatever a click or a key did to the pick, the strip and the ghost follow on the next
   frame. A still click on empty canvas ends the ghost view (the end of a pan is not a click on empty canvas). */
var _lsRedirect=null;
window.addEventListener('mousedown',function(e){ _lsDown={x:e.clientX,y:e.clientY};
  if(!_lsHold||!_lsGhost||e.button!==0) return;
  /* 16ks-merge: the hold is decided by the browser's own click count. The second press of a double-click (detail 2) keeps it however
     slow the system's double-click speed; a FRESH press (detail 1) ends it at once and goes to what is really under the pointer */
  if(e.detail>=2){ _lsHold.until=Date.now()+1500; clearTimeout(_lsHoldT); _lsHoldT=setTimeout(function(){ _lsHold=null; _lsSync(); },1520); return; }
  _lsHold=null; clearTimeout(_lsHoldT); _lsSync();
  var hb=(e.target&&e.target.closest)?e.target.closest('.screen-box'):null; if(!hb) return;
  var el=document.elementFromPoint(e.clientX,e.clientY); if(!el||el===e.target||!hb.contains(el)||!el.closest('.layer-chip')) return;
  e.stopImmediatePropagation(); e.preventDefault(); _lsRedirect=el;
  el.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,screenX:e.screenX,screenY:e.screenY,button:0,buttons:1,detail:1,shiftKey:e.shiftKey,metaKey:e.metaKey,ctrlKey:e.ctrlKey,altKey:e.altKey}));
},true);
window.addEventListener('click',function(e){
  if(_lsRedirect){ var rd=_lsRedirect; _lsRedirect=null; if(rd.isConnected){ e.stopImmediatePropagation(); e.preventDefault();
    rd.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,screenX:e.screenX,screenY:e.screenY,button:0,detail:1,shiftKey:e.shiftKey,metaKey:e.metaKey,ctrlKey:e.ctrlKey,altKey:e.altKey})); return; } }
  if(_lsGhost){
    var hb=(e.target&&e.target.closest)?e.target.closest('.screen-box'):null;   /* 16ks fix 2: a click inside the ghost's own destination arms the hold (this listener runs before screenClick) */
    if(hb&&hb.dataset.pid===_lsGhost.pid&&hb.dataset.sid===_lsGhost.sid){ _lsHold={pid:_lsGhost.pid,sid:_lsGhost.sid,until:Date.now()+1200}; clearTimeout(_lsHoldT); _lsHoldT=setTimeout(function(){ _lsHold=null; _lsSync(); },1220); }   /* 16ks-merge: long enough for a slow system double-click */
    else _lsHold=null;
    var t=e.target, still=!_lsDown||(Math.abs(e.clientX-_lsDown.x)<4&&Math.abs(e.clientY-_lsDown.y)<4);
    if(still&&t&&t.closest&&(t.closest('#canvas-area')||t.closest('#fs-viewport'))&&!t.closest('.screen-box,.preset-header,.dsm-box,.dsm-toolbar,.move-symbol,button,input,select,textarea')) _lsGhostEnd();
  }
  _lsSoon();
},true);
window.addEventListener('keyup',function(){ _lsHold=null; _lsSoon(); },true);
let _layerLastClick={pid:null,sid:null,n:null};
document.getElementById('modal').addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();confirmScreen();}
  if(e.key==='Escape') closeModal();
});
document.addEventListener('click',function(e){
  if(window._lbPressInPopup) return;
  if(!document.getElementById('screen-panel')&&!document.getElementById('layer-panel')&&!document.getElementById('dsm-panel')) return;
  if(_lbClickIsInsidePopup(e.target)) return;
  _lbCloseFloatingPanels();
},true);
window.addEventListener('keydown',function(e){ if(typeof _lbBlurKey==='function') _lbBlurKey(e); },true);   /* 16ln-blur: the first key listener on window (see _lbBlurKey) */
window.addEventListener('keydown',_lbCalKeys,true);
window.addEventListener('keyup',function(e){ var c=_lbCal; if(c&&e.target&&e.target.nodeType===1&&c.el.contains(e.target)&&!e.ctrlKey&&!e.metaKey) e.stopImmediatePropagation(); },true);
/* a press anywhere outside closes it (the box's own calendar button toggles it instead) */
window.addEventListener('pointerdown',function(e){
  var c=_lbCal; if(!c) return;
  var t=e.target; if(t&&t.nodeType===1&&(c.el.contains(t)||(c.btn&&(t===c.btn||c.btn.contains(t))))) return;
  _lbCalClose(false);
},true);
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||e.defaultPrevented) return;
  var top=_lbEscTop(); if(!top||!top[1]) return;               /* nothing floating, or it looks after Escape itself */
  e.preventDefault(); e.stopImmediatePropagation();
  try{ top[1](); }catch(err){ console.error('[esc] close failed',err); }
},true);
var _LB_ESC_OWN='#wire-page-rename-input,#io-page-rename,.wire-src-rename,.io-adv-count';   /* these cancel themselves already (old text back, box goes away, page stays) */
document.addEventListener('focusin',function(e){ if(_lbEscIsText(e.target)) _lbEscNote(e.target); },true);
/* Enter kept the text and the cursor stayed: that is the old text from here on. Not for a date / time box: the browser reports a change on every digit there. */
document.addEventListener('change',function(e){ var t=e.target; if(_lbEscOrig&&_lbEscOrig.el===t&&!/^(date|time|datetime-local|month|week)$/.test(t.type||'')) _lbEscNote(t); },true);
/* 16ks-escfix: Escape takes back what was TYPED in the box and nothing else. The show is remembered at the FIRST keystroke (this listener runs in the
   capture phase on window, before the box's own handler writes), not when the cursor went in: a corner handle, an AOI handle and the Wire + / - buttons
   keep the cursor in the box while they edit the show, and that edit has to survive. */
window.addEventListener('input',function(e){
  var r=_lbEscOrig; if(!r||r.el!==e.target) return;   /* the phone build is left alone, as in the key listener below */
  if(r.s1) _lbEscFold(r);
  if(r.typed) return;
  r.typed=true; if(typeof _snapshot==='function') r.s0=_snapshot();
  if(r.el.closest&&r.el.closest('#color-pop')&&typeof _cpH!=='undefined') r.cp=[_cpH,_cpS,_cpV,_cpA];   /* the colour window works in hue / saturation / value: typing the old R G B back lands one off */
},true);
/* the mouse goes down outside the box while the cursor stays in it. On document, so the undo net (window) has already taken its picture of this press. */
document.addEventListener('pointerdown',function(e){
  var r=_lbEscOrig; if(!r||document.activeElement!==r.el||e.target===r.el) return;
  r.away=true;
  if(r.typed&&!r.s1&&typeof _snapshot==='function') r.s1=((typeof _lbUN!=='undefined'&&_lbUN&&_lbUN.down&&_lbUN.ptr&&_lbUN.ptr.snap)||_snapshot());
},true);
window.addEventListener('keydown',function(e){
  var t=e.target;
  if(e.key!=='Escape'){ if(_lbEscIsText(t)){ if(!_lbEscOrig||_lbEscOrig.el!==t) _lbEscNote(t); else if(!_lbEscOrig.typed) _lbEscOrig.val=_lbEscRead(t); } return; }   /* safety net: a box that never reported focus is noted on its first key, before the key changes it */
  if(e.defaultPrevented||e.isComposing) return;
  if(_lbEscIsText(t)){
    if(t.closest&&(t.closest('#qs-modal')||t.closest(_LB_ESC_OWN))) return;
    var top=_lbEscTop(); if(top&&top[0]&&!top[0].contains(t)) return;   /* something floats above the box: that closes first */
    e.preventDefault(); e.stopImmediatePropagation();
    _lbEscLeaveBox(t); return;
  }
  if(typeof fsPresetId==='undefined'||!fsPresetId) return;
  if(_lbEscTop()||(typeof _fsEscProbe==='function'&&_fsEscProbe(e)==='window')) return;
  var ctl=(t&&t.tagName&&/^(INPUT|SELECT)$/.test(t.tagName))?t:null;   /* 16ks-escfix: a fader, tick box, colour swatch or dropdown holds the cursor. That is not a text box: the step-down happens on THIS press */
  var picked=_fsEscPicked(); if(!picked&&!ctl) return;                  /* nothing picked and no control: the page's own handler goes back to Simple, as before */
  e.preventDefault(); e.stopImmediatePropagation();
  if(ctl){ try{ ctl.blur(); }catch(err5){} }
  if(picked) _fsEscLetGo(); else if(typeof closeFullscreen==='function') closeFullscreen();
},true);
/* 16kp-sfk: a press ANYWHERE outside closes the four menus / windows that only listened for a click that bubbles. A
   destination, a layer chip, an AUX box and the Wire drawing stop their clicks, so the preset's Advanced menu, the
   I/O Tools menu, the skin menu and the colour window stayed open over them (same cause as 16jh / round 3). */
var _LB_CP_OWN='#color-pop,.color-swatch,.lfx-swatch,.lp-color-swatch,.home-bg-swatch,.home-field-chev[data-home-field="bg"],#sp-bg-btn,[onclick*="openColorPop"],[onclick*="openModalColorPicker"],[onclick*="_lfxOpenColor"]';   /* 16kt-sic (decision 25): the colour window and the controls that open it; a press there re-targets or toggles the window as before, a press anywhere else closes it */
document.addEventListener('mousedown',function(e){
  var t=e.target; if(!t||!t.closest) return;
  var am=document.getElementById('adv-menu');
  if(am&&am.classList.contains('open')&&!t.closest('#adv-menu,#tb-adv,[onclick*="toggleAdvancedMenu"],[onclick*="advancedMenu"]')) closeAdvancedMenu();
  if(document.getElementById('wire-router-menu')&&!t.closest('#wire-router-menu,#wire-router-menu-btn')) _wireCloseRouterMenu();
  var sk=document.getElementById('lb-skin-menu'); if(sk&&!t.closest('#lb-skin-menu,#lb-skin-btn')) sk.remove();
  var cp=document.getElementById('color-pop');
  if(cp&&cp.style.display!=='none'&&!t.closest(_LB_CP_OWN)&&!(colorPopTarget&&colorPopTarget.lfx&&t.closest('#layer-panel,#fs-props'))) closeColorPop();   /* 16kt-sic-fix (3): opened from the layer panel's Edge / Shadow swatch, the panel is the window's owner: a press on its boxes and headers keeps the window (16fq: both usable side by side) */   /* 16kt-sic (decision 25): a press ANYWHERE outside, not only on the canvas areas (16kp). Press, not release: a colour drag that ends outside keeps the window open. Add Destination is not touched here */
},true);

// ---- Keyboard ----
document.addEventListener('click',e=>{
  // Close each popup if click landed outside it
  // 16fp: a press that STARTED inside a popup (slider drag, header drag) and was
  // released outside still fires a click on <body> — that must not close anything.
  if(window._lbPressInPopup) return;
  if(!e.target.closest('#res-warn-pop')) closeResWarn();

  // Screen panel — close if click is outside panel and not on a screen-box (which opens it)
  if(!e.target.closest('#screen-panel')&&!e.target.closest('.screen-box')&&!(e.target.closest('#dlg-overlay'))) closeScreenPanel();   /* 16lm-whcheck: a click in the app's window (its size note's OK) leaves it open, as _lbClickIsInsidePopup already does */

  // Layer panel — close if outside panel, not on a layer chip, not on a layer dot
  if(!e.target.closest('#layer-panel')&&
     !e.target.closest('.layer-chip')&&
     !e.target.closest('.layer-dot')) closeLayerPanel();

  // Color picker — close if outside picker and not on a swatch or lp-color-swatch
  if(!e.target.closest('#color-pop')&&
     !(colorPopTarget&&colorPopTarget.lfx&&e.target.closest&&e.target.closest('#layer-panel,#fs-props'))&&   /* 16kt-merge2: the panel the window was opened from is its owner here too */
     !e.target.classList.contains('color-swatch')&&
     !e.target.closest('.lfx-swatch')&&   // 16ie: the accordion's swatches (Advanced panel is not a .pm popup)
     !e.target.closest('.lp-color-swatch')) closeColorPop();

  // Content type picker — close if outside picker overlay and not on a layer dot/chip
  if(!e.target.closest('#picker')&&
     !e.target.closest('#ov')&&
     !e.target.closest('.layer-dot')&&
     !e.target.closest('.layer-chip')) closePicker();
});

document.addEventListener('keydown',e=>{
  // Don't fire delete when typing in an input
  if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;
  if(typeof _wireOwnsKeys==='function'&&_wireOwnsKeys(e)) return;
  if(e.key==='Escape'){closePicker();doSelect(null,null);closeHelp();}
  // Delete/Backspace priority: selected layer > selected screen.
  // Layer wins because a layer chip on canvas is "smaller" / more
  // specifically-pointed-at than a whole destination.
  if((e.key==='Delete'||e.key==='Backspace')&&typeof selLayer!=='undefined'&&selLayer){
    e.preventDefault();
    if(typeof pushUndo==='function'&&typeof getL==='function'&&getL(selLayer.pid,selLayer.sid,selLayer.n)) pushUndo();   /* round 3: the key delete had no undo step */
    if(typeof setL==='function') setL(selLayer.pid,selLayer.sid,selLayer.n,null);
    selLayer=null;
    scheduleRender();
    if(typeof fsPresetId!=='undefined'&&fsPresetId&&typeof renderFullscreen==='function') renderFullscreen();
    return;
  }
  if((e.key==='Delete'||e.key==='Backspace')&&sel){
    e.preventDefault();   /* round 3 (Omar, 2026-09-21): a key never removes a destination. Destinations go from Destination Properties or the table ✕. preventDefault stays so Backspace cannot leave the page */
  }

  // ── Layer chip nudge (arrow keys) — only when a layer is selected ──
  // 10px normal, 100px with Shift. Source-pixel coords (matches how
  // AV pros think about positioning on the source side).
  if((e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')
     && typeof selLayer!=='undefined' && selLayer){
    e.preventDefault();
    const step = e.shiftKey ? 100 : 10;
    if(e.key==='ArrowLeft')  _moveSelLayer(-step, 0);
    if(e.key==='ArrowRight') _moveSelLayer( step, 0);
    if(e.key==='ArrowUp')    _moveSelLayer(0, -step);
    if(e.key==='ArrowDown')  _moveSelLayer(0,  step);
    return;
  }

  // ── Destination resize (arrow keys) — keyboard equivalent of mouse
  // corner-drag. Fires only when a destination is selected AND no
  // layer is selected (layer nudge wins above). 1px normal, 10px
  // with Shift. Skipped when typing in inputs so Notes etc. keep
  // their normal arrow-key behavior. 2026-06-01. ──
  if((e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')
     && sel && (typeof selLayer==='undefined' || !selLayer)
     && e.target && e.target.tagName!=='INPUT' && e.target.tagName!=='TEXTAREA'){
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    const dw = (e.key==='ArrowRight') ? step : (e.key==='ArrowLeft' ? -step : 0);
    const dh = (e.key==='ArrowDown')  ? step : (e.key==='ArrowUp'   ? -step : 0);
    _resizeSelDest(dw, dh);
    return;
  }

  // ── Tab/Shift+Tab — cycle layers on the same screen ──
  if(e.key==='Tab' && typeof selLayer!=='undefined' && selLayer){
    e.preventDefault();
    _cycleSelLayer(e.shiftKey ? -1 : 1);
    return;
  }

  // ── Number keys 1-9 — scroll to preset N ──
  // No Ctrl modifier so single key works. Skip if any modifier is held
  // so Ctrl+1 / Cmd+1 etc. fall through to browser default.
  if(!e.ctrlKey && !e.metaKey && !e.altKey
     && /^[1-9]$/.test(e.key)
     && Array.isArray(presets) && presets.length > 0
     && !(typeof fsPresetId!=='undefined' && fsPresetId)){   /* 16kt-way W2: the Advanced page picks the preset with these keys itself */
    const idx = parseInt(e.key);
    if(idx <= presets.length){
      e.preventDefault();
      _scrollToPreset(idx);
      return;
    }
  }

  // ── Ctrl/Cmd + D — duplicate selected destination ──
  if((e.ctrlKey||e.metaKey) && (e.key==='d'||e.key==='D') && sel){
    e.preventDefault();
    if(typeof duplicateScreen === 'function') duplicateScreen(sel.sid);
    return;
  }

  // ── Ctrl/Cmd + Shift + N — add a new preset ──
  if((e.ctrlKey||e.metaKey) && e.shiftKey && (e.key==='n'||e.key==='N')){
    e.preventDefault();
    if(typeof actions==='object'&&actions&&typeof actions.addPreset==='function') actions.addPreset();   /* 16kt-way W1 / W3 */
    else if(typeof addPreset === 'function') addPreset();
    return;
  }

  // ── Ctrl/Cmd + N — open Quick Show Setup (new project wizard) ──
  // Without Shift. Note: this overrides the browser's "new window"
  // shortcut, which is intentional for an app-like experience.
  if((e.ctrlKey||e.metaKey) && !e.shiftKey && (e.key==='n'||e.key==='N')){
    e.preventDefault();
    if(typeof _lbKeyNewShow === 'function') _lbKeyNewShow(); else if(typeof openQS === 'function') openQS();   /* shell-toolbar S1 */
    return;
  }

  // Undo: Ctrl+Z (Win/Linux) or Cmd+Z (Mac). Redo: Ctrl+Y / Cmd+Y, OR
  // Cmd+Shift+Z (the Mac convention for redo). Without modifier doesn't
  // count — plain "z" should never undo accidentally.
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&(e.key==='z'||e.key==='Z')){e.preventDefault();doUndo();return;}
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key==='z'||e.key==='Z')){e.preventDefault();doRedo();return;}
  if((e.ctrlKey||e.metaKey)&&(e.key==='y'||e.key==='Y')){e.preventDefault();doRedo();return;}
});
// Wire drop on the handle cells
document.addEventListener('dragover',e=>{
  const cell=e.target.closest('td[draggable]');
  if(!cell){return;}
  e.preventDefault();
  // Clear previous indicators
  document.querySelectorAll('tr.screen-drag-over').forEach(r=>r.classList.remove('screen-drag-over','screen-drag-over-top'));
  const row=cell.closest('tr[data-sid]');
  if(row){
    row.classList.add('screen-drag-over');
    const rect=row.getBoundingClientRect();
    if(e.clientY<rect.top+rect.height/2) row.classList.add('screen-drag-over-top');
  }
});
document.addEventListener('drop',e=>{
  document.querySelectorAll('tr.screen-drag-over').forEach(r=>r.classList.remove('screen-drag-over','screen-drag-over-top'));
  document.querySelectorAll('tr[data-sid]').forEach(r=>r.style.opacity='');
  const cell=e.target.closest('td[draggable]');
  if(!cell||!_dragSid)return;
  e.preventDefault();
  const row=cell.closest('tr[data-sid]');
  if(!row)return;
  const targetSid=row.dataset.sid;
  if(targetSid===_dragSid){_dragSid=null;return;}
  const fromIdx=screens.findIndex(s=>s.id===_dragSid);
  let toIdx=screens.findIndex(s=>s.id===targetSid);
  if(fromIdx<0||toIdx<0){_dragSid=null;return;}
  const rect=row.getBoundingClientRect();
  toIdx=_vpDropIndex(fromIdx,toIdx,e.clientY>=rect.top+rect.height/2);
  if(toIdx===fromIdx){_dragSid=null;return;}
  pushUndo();
  const [moved]=screens.splice(fromIdx,1);
  toIdx=Math.max(0,Math.min(screens.length,toIdx));
  screens.splice(toIdx,0,moved);
  // Repack positions for every preset so canvas x,y coords match new screen order
  presets.forEach(p=>repackPositions(p.id));
  _dragSid=null;
  scheduleRender();
});

// ── Keyboard shortcuts ────────────────────────────────────────────────────
document.addEventListener('keydown',e=>{
  if(['INPUT','TEXTAREA'].includes(e.target.tagName)) return;
  if((e.ctrlKey||e.metaKey)&&(e.key==='s'||e.key==='S')){e.preventDefault();saveProject(e);}
  if((e.ctrlKey||e.metaKey)&&e.key==='v'&&!_lbToolOver()){e.preventDefault();pastePreset();}   /* 16lx-keysbehind */
  // Ctrl+C on selected preset
  if((e.ctrlKey||e.metaKey)&&e.key==='c'&&sel&&!_lbToolOver()){
    const p=presets.find(x=>x.id===sel.pid);
    if(p) copyPreset(p.id);
  }
});
(function(){ var w=document.getElementById('cv-w'), g=w&&w.closest('.tb-grp'); if(g) g.addEventListener('mousedown',_lbCanvasGroupPress); })();
/* keep the row highlight in step with a selection made on the canvas (doSelect paints live DOM, it does not re-render) */
document.addEventListener('click',function(){ if(fsPresetId) requestAnimationFrame(_fsDrowSync); },true);
document.addEventListener('keyup',function(ev){ if(ev.key==='Escape'&&fsPresetId) requestAnimationFrame(_fsDrowSync); },true);


// ══ Layer FX — Advanced accordion controller (2026-09-13, 16fo) ═════════════
// Everything the accordion's inline handlers call. State: which sections are
// open (persisted), the aspect lock for W/H typing, a per-section clipboard,
// and the undo snapshot taken when a live input gains focus (committed on
// change → ONE undo step per edit, see pushUndoFrom).
var _lfxOpen=(function(){
  const d={pos:false,size:true,op:false,crop:false,border:false,shadow:false,fx:false};
  try{ const s=JSON.parse(localStorage.getItem('lb_lfx_open')||'null'); if(s&&typeof s==='object') Object.keys(d).forEach(k=>{ if(typeof s[k]==='boolean') d[k]=s[k]; }); }catch(e){}
  return d;
})();
window.addEventListener('resize', _pmFitAll);
// Remember whether the current press began inside a popup (read by the outside-click closer).
document.addEventListener('pointerdown', function(e){ window._lbPressInPopup=!!(e.target&&e.target.closest&&e.target.closest('.pm,#color-pop,#layer-panel,#dsm-panel,#screen-panel')); }, true);
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',_bgsWatch); else setTimeout(_bgsWatch,0);
_bgsGrabWire();

// _SYS_RES — kept as a name for backward compatibility, but now DERIVED
// from RES_STANDARDS so there's a single source of truth. The legacy
// I/O Patch picker reads {group, value, label, meta} entries — same
// shape as before, just generated from the canonical list.
var _SYS_RES=(function(){
  const out=[];
  getResolutionCategories().forEach(cat=>{
    out.push({group:cat.label});
    cat.items.forEach(r=>{
      out.push({
        value: r.w+'x'+r.h,
        label: r.w+'×'+r.h,
        meta:  r.label
      });
    });
  });
  return out;
})();
// 16fl: also watch CLASS changes — controls that toggle .on / .active in place (I/O Patch
// Globally|Only Here, DSM label, wire format/theme, PDF theme…) never re-render, so a
// childList-only observer left their thumb parked. _segScheduleMount is rAF-debounced and
// _segOne is a no-op when the active index is unchanged, so the extra events are cheap.
try{ new MutationObserver(_segScheduleMount).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']}); }catch(e){}
_segScheduleMount();
document.addEventListener('pointerdown',function(e){
  var row=e.target&&e.target.closest?e.target.closest('.preset-row'):null;
  if(!row||!row.dataset.pid) return;
  _setWorkingPreset(row.dataset.pid,true);
},true);
/* ══ 16la-wire-mv (N, Omar 2026-09-29: "add to the MV section 3 more but different MV examples that can be used since there
   static i want user to able to select one of the 4 Pre-Created MV options. by default you should put them in randomly but the
   user by clicking the MV image can change it to any other MV option. it should just cycle when they click the image no need to
   create a new pop up style"; a show saved before this build: "Give them a random one").
   FOUR multiviewer pictures: 1 is the 16ky-r2b drawing (_IOG_MV_PIC), 2-4 are his mv2 / mv3 / mv4.png, area-averaged to
   224 x 126 the same way (PNG data URIs). A multiviewer stores which one it shows in mvPic (1-4; saved in the .avlb, in Undo /
   Redo and in the Save comparison; a missing or bad value reads as none). A NEW multiviewer gets one at random (Math.random) in
   every place one is made: + Add multiviewer (_sysAddMV), the MV 1 of a new show, of the launch, of a file that has none, and
   the one the I/O Patch puts back when the last was deleted. One saved WITHOUT a choice gets one at random ONCE: _mvPicFill runs
   when a show is opened (after its clean baseline, so it then reads as changed and asks to be saved), restored from a draft (the
   same) or undone into. The three EXAMPLE shows carry a picture in their embedded data (each drawn at random once, when this
   build was made), so an example opens clean and draws no random number. Once stored it never changes by itself. The picture on a multiviewer's Simple card is a button (_mvPicThumbOpen): a click, or
   Enter / Space with the focus on it (the grid's own key handler clicks it), shows the next picture, 1 -> 2 -> 3 -> 4 -> 1, one
   Undo step, Save lit (_mvPicCycle); no pop-up. The multiviewer rows of an Advanced page show the picture of the show's
   multiviewer of that name (_iogMiniFor; a row of a page of its own that names none shows picture 1). The phone's cards, the
   Look Book, the Excel and Wire never showed a multiviewer picture and still do not. ══ */
const _IOG_MV_PICS=[_IOG_MV_PIC,'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOAAAAB+CAIAAACyI4qFAAAMh0lEQVR42u2d7U9b1QPHTymlj4OWwmCUgeOhEzYY4Jhh07GHqNOgi9Gp2QvNYjTRaPRf8I3vfOWb+WqZZsmSRRKM2wgzsglzQIFusnQqbNB2bYG29IGWlsqlvxfnx+WGsrs+0lv2/bzZvfT09txzvjvP53wJAQAAAMA2RET/qaurO3DggGBjef36dZ1O19zcjAxLC6Ojo2azuaKiQiQSCTOGgUDA5/MRQvJZgb7zzjuCTdCbN2/W19cLOYa5hdPpNJvN3377bUFBgTBj2Nvb++OPP64LlBBy+fJliUTC8x273f7ll19mN97RaDRtdYdQC48tw+v13r59WywW84SpqqpqaWnJYiTXBSqXy0+fPs1fz2Y9TXt6epRKZVryprGxcd++fc+yQP1+v16v50+Ea9euCUWgOYFCoXjllVdSf47NZvN6vajrhU8ekgAImfUSVKvVXrt2jSfo8vIy0ms7IZFIRkdHrVYrT5is96LWBfrSSy8JP00ZhnE6nak/x+PxoJO0a9euDz74IGdK0Jxg//79FoslLY/S6/UoRHOpir906dL09LTQ4ldcXPz555+zt0ajcWhoCNmWNGfPnt2/fz+99vl84+PjAowkd85oXaAWi8VkMgktruXl5dxbt9s9MzMDnSVNMBhkr10u18WLFwUYyS+++AK9eEAwzAQABAogUAAgUAAgUACBAgCBAggUAAgUAAgUQKAAQKAAAgUAAgUAAgUQKAAQKIBAAYBAAYBAAQQKAAQKAAQKIFAAIFAAgQIAgQJAeE63U6lUarVaaPErLCxEJkGghBCSdQePeDh37ty5c+eQbWlBp9N98803AoxYeXn57du3Nwq0t7eXOpJEIpEdO3bQA789Hs97772XuaiYTKb//vuPJ4BcLueeNDs+Pu5yuTaEEYvFJ0+evHHjRqxJTUlJSVtbW64ryWg0puVcaYZhmpqaKisrydqZ7pOTk/S6tbXVaDSStVOCq6qqMvQuq6urDMM8pdTMz9+kBA2FQm+//TYhpK+vLxwOv/rqq4SQnp6ejCa9yWQ6fPgwT4CRkRGuQF0uF40Yl76+PkJINBqN/UgI1jmpMzs7+/rrr5N0+HdZrVZWoAsLC3v27GloaLDZbDMzM0qlsrOzMxKJDAwMZE6gg4ODTqdToVCQJ5vj1NXVCeUIcJVKVVFRQXh9Z1AXbzOOHz9eXFz8pE8dDofdbkcvHuRaJykrzM3NjY2N8QSIbXGCXGdlZYWn47GysrK5QEtLS6lPklwuLywspNfc5mom6OrqWl1d5QlQU1Ozofkca+YUCoUIIT6fL/YjmUy2DXJUJpPxW1jFyfLycmNjI3srlUoNBoPVal1aWqqtrb17925fXx/DMCUlJZl7l/r6+vv37/OHaW5uZjuFWfZJ0mq1CYU/ceLEkz46c+bMNm60ZeKxFRUV3ERramoiW2LOtGvXroSr+Lm5uZGREcHmUCQSmZ2dFXIMcwvacAqHw/zVVxbhH3wEQCj83w6wo6MjLSNtGeK7776rrKxsb29HhpE0DUZOTU199dVXme5jJM34+Hh/f/96FV9UVFRaWvpUu9idO3dmZ6whP7+6ujp2HB4kx6NHj6amplpaWvLynjLOmJeXR+cXt5hNOklXr17du3cvv6g/+eST7Kas1+tdXFxMy6N27twplUqfZZlardbh4WH+iRKv10vnF0nWx0GVSuULL7zAE3R+fl4IddOGgaekewl+v3/fvn3PeFHa0tLCnwhpGd56htyOCwoKuCN5SWOz2bxeL+p6kkMzSaFQiN9Mdm5uDum1zfB4PPzZmvVxqHWBdnZ2cq1wY8nKSD7IHCUlJR6Px2KxkPicsbMs0ITG97PF8vLyX3/9lZY2aFlZ2TMuUIVCIfyRuxxrgx49epS/mI+/8Eh0lhVkWaCXLl16+PCh0OJXWlr62WefEc7a5Fu3biHbkubjjz9ubW1lOxXd3d0CjOQbb7yxiUAtFsvff/8ttLhuGPUMBoMLCwvQGUlhVQN7HQgEhoeHBRjJF198kWDBMiDYFw8ABAogUAAgUAAgUACBAgCBAggUAAgUAAgUQKAAQKAAAgUAAgUAAgUQKAAQKIBAAYBAAYBAAQQKAAQKAAQKIFAAIFAAgQJAsnx4mE6nC4fDRHiHhyGTMmdNIcwj/goKCjYR6Icffog8e6aorq7+/vvvhRm33t7ejQJlGIae9ywSiUQiEXstKCudtrY2jUYDbSXN7t27c7WKv3jxIj1k2eFwFBYWKpVKQsg///zz9ddfZ+7nf/75Z/4AUqm0q6uLcE4MFIlEsV4+XV1dv/zyy6YthI6OjlxX1Z07d1jfIJKazTDXCstsNg8MDGi12sXFRb1ePzw8XFVVxTCMVqvt7OzM0LuYzWaj0RibiSzRaPTQoUObCFSj0VCzub6+PkIIdc3iHieZCZRK5alTp3gC0MhwBfrWW29tGkYmk8U6fV2/fn0bFHterzf2rUlS7lhWq3XPnj1kzSCho6OjoaHBZrNZLJbm5ubOzs5IJDIwMJC5dzGbzUePHi0uLn5SAIfDYbfb0YsHBMNMAKSvDRoMBqmBxsLCglwup9dpafrwsLCwwO9lFgqFkEkkk5aYO3bsoB6CHo/n8ePHmfbBlsvlt27d4jGhXFpaev755zcR6GuvvUbHQY8fPy6RSKiZRqYtkM+ePZtQeJVKdfXq1dhmNSEkHA7HfrQ9uvxFRUWxr0aSMmFvbm5mb8vLy8PhsNvtFovFDQ0NCoXC7XYTQlpaWjL3Lu3t7fF43zx+/HijQDcMifM0Y7PI4cOHn/RRWroRwoTnrVMszLg+XWq1WrhV/MTExPnz5wWbQ4FAwGq13rx5E5VyWpidnSWEdHd3Z8VqOx4E6IgEwCaIMv0DEokkRZf5UCh04cKFAwcOHDlyJJXnGAwGg8Fw5syZ3J3fdzqdV65cOXbsGDcp6MwfSXAi0WAwfPrppylOE54/fz7TbrMZn8YUi8XT09Pl5eVkzQf7zTffTGiNgt/vv3DhglQqnZqa0ul09I92u/2jjz5KKCbz8/MGg6G1tbW/v7+ysjKedkVtbS23V5F1ZmZmrly5EgwGx8bGWG9Vp9OZaF+T+nfZ7Xb2/2ogEKipqUnUOvaHH37YDl6dUqmUYRhWr3l5yQy+5uXlicVi9jncBS8k8cUy7HOeWvwLsByVyWRSqZQdD0p6RZJMJuOmgzBfdisEqlaruabkv/76a0Jfb2xspGvDNozL/vTTTyTBaVU2Y+Ic3x0dHR0dHSWCMdIlHLdml8vF3k5NTSXU6KL/vdVqtc1mY/8+NjY2NjYW/3O2pm7ZCoEODw8/ePAg6a+rVCpCSDAYHBwcTCUa7777Lr34/fffPR5PzjVA9Xo9tRBfXFy8e/duKhUaXQty7949g8FAUhilIpjqBARz8QBAoABAoAACBQACBQACBRAoABAogEABgEABIFmZiy8sLExlAwndYCUWi9O1C0Wj0SS6gJII6cQimUxWW1tLUlihS9YWOaSSpFszF78VAm1tbT148ODc3FxbW9tzzz1H4tgw5XA42Fu6nEyhUJw8eVKr1brd7lOnTsWTOvfu3WMPnhCJRBaLhV4fOXKE/j0ajXZ0dIyMjNBVt9Fo9ODBg/EsFU0j3EiSpx2l5Pf7qUD1er1GowkGg++///5Tv7i6utrf388V6KNHjwghjY2NdXV1S0tLlZWV8awEdblc09PT7G1FRcXly5e3g0DdbrdcLheLxTMzM/EIdGJioq2tjaxthr5//z69UKlUg4OD7e3t4XA4HoGaTKYTJ07Q6z/++IPdfyMWi0+fPk0IsVqt8/PzUqmUHknicrkePny4xQKdnJx8+eWXSRz7sycnJ+lqpkAgUFZWZrFY4owqwzA+n+/YsWP09rfffiNri76LiooYhnE4HPEI1GQylZWVsXvr/vzzz21Sgubn50ejUY/HE2fFtHv37qGhIbK2pbimpoZW9A6Ho76+3uFwxLm0VqPRsM+RSCTs5gSv19vT00MIiUQihw4dmpiYoLcrKytNTU1bXHErlUo2kjzQ0n1lZYVWzX6/v6qqim4NJ3FsaigqKjIajWRttzEtQZVKZTgcDgaDcVb01dXV3GOV9u7dux0EyjCMTCYjhOh0OofDwa27eVAoFIRzmg8hxOfz0RRRq9V37tyJM2O4z6FrKIeGhtgl6AqF4t9//+VuUTKbzfTntvKQzjg3Bj148IDuW3c6nQ0NDZFIRCKRdHd3J/GjVKB5eXlyuVwul4dCoRs3biS06JsQYrPZ6IkEAAAABMn/AJR5pT9eu7mDAAAAAElFTkSuQmCC','data:image/png;base64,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','data:image/png;base64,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'];
/* a press in a card's box (its name, resolution or colour) works the box: it never drags the card (a Wire / Video Presets card is draggable,
   its boxes are not; the picture and the rest of the card still drag it); a Video Presets destination / AUX card does not drag at all */
var _lbcFieldDown=false;
document.addEventListener('pointerdown',function(e){ const t=e.target; _lbcFieldDown=!!(t&&t.matches&&t.closest&&t.matches('input, textarea')&&t.closest('#fs-left-panel .iog-card, #wire-panel-left .iog-card')); },true);
window.addEventListener('pointerup',function(){ _lbcFieldDown=false; },true);
document.addEventListener('dragstart',function(e){
  const c=e.target&&e.target.closest?e.target.closest('#fs-left-panel .iog-card'):null;
  if(_lbcFieldDown||(c&&c.getAttribute('draggable')!=='true')){ e.preventDefault(); e.stopPropagation(); }   /* nor does a Video Presets destination / AUX card's picture start the browser's own image drag */
},true);
var _fsPanesOpen=(function(){ const d={src:true,dst:true,aux:true}; try{ const s=JSON.parse(localStorage.getItem('lb_fs_panes')||'null'); if(s&&typeof s==='object') ['src','dst','aux'].forEach(function(k){ if(typeof s[k]==='boolean') d[k]=s[k]; }); }catch(e){} return d; })();   /* per machine, like lb_fs_panels: not in the show */
/* ── 16lq-rowpick (#11, "the way you descripe it is how it was" / "yes"): a click anywhere on a Video Presets table row picks that
   destination and moves the working-preset bar, as the row's narrow red-pill column always did; the cell's own job (its name, notes,
   a layer, the BG swatch, a chevron, the trash) still happens. A click on the picked row's cells keeps it picked. ── */
document.addEventListener('click',function(e){
  const tr=(e.target&&e.target.closest)?e.target.closest('#tbody tr[data-pid][data-sid]'):null; if(!tr) return;
  if(e.target.classList&&e.target.classList.contains('layer-dot')) return;
  const pid=tr.dataset.pid, sid=tr.dataset.sid;
  if(typeof sel!=='undefined'&&sel&&sel.pid===pid&&sel.sid===sid) return;
  doSelect(pid,sid); if(typeof showMoveSymbol==='function') showMoveSymbol(pid,sid);
  e._lbqPicked=true;   /* rowClick (the row's own click, after the cell's) does not take the pick away again */
},true);
document.addEventListener('mouseover',function(e){  _lbqTabTip(e.target); },true);
document.addEventListener('focusin',function(e){  _lbqTabTip(e.target); },true);
document.addEventListener('mouseout',function(e){ if(!e.relatedTarget){ const t=document.getElementById('io-ptab-tip'); if(t) t.remove(); } },true);
['io-page-tabs','wire-page-tabs'].forEach(function(id){ const el=document.getElementById(id); if(el) el.addEventListener('wheel',_lbrTabWheel,{passive:false}); });
document.addEventListener('blur',function(e){ const host=document.getElementById('io-grid'); if(!host||!e.target||!e.target.closest||!host.contains(e.target)) return; const n=e.relatedTarget; const sp=(n&&host.contains(n))?_iogSpot(host,n):null; if(sp) sp.moving=true; _iogBlur=sp?{t:Date.now(),spot:sp}:null; },true);   /* registered before the I/O Patch's own blur handlers (a rename redraws inside them) */
/* keyboard: a control of the grid that is not a real button (a Set-for-all pill, a picture) opens with Enter,
   Space or Alt+↓; a menu opened from the grid walks with ↑ ↓ (Home / End), Enter or Space picks the lit row, Tab closes it
   and moves on, Escape closes it (the page's own Escape rule). The first ↓ / ↑ goes from the marked (current) row. The focus
   stays on the control that opened it. */
document.addEventListener('keydown',function(e){
  const m=(typeof _sysActiveMenu!=='undefined')?_sysActiveMenu:null;
  if(m&&m.menu&&m.trigger&&m.trigger.closest&&m.trigger.closest('#io-grid,#io-adv,#wire-panel-left .iog-card,#fs-left-panel .iog-card')){   /* 16kz-refresh (H): an Advanced page's menus walk the same way (16lc-vpcards: and a Wire / Video Presets card's) */
    if(e.metaKey||e.ctrlKey) return;
    const items=Array.prototype.filter.call(m.menu.querySelectorAll('.sys-dd-item'),function(x){ return !x.classList.contains('disabled'); });
    if(!items.length) return;
    let i=items.findIndex(function(x){ return x.classList.contains('iog-kbd'); });
    if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Home'||e.key==='End'){
      e.preventDefault(); e.stopPropagation();
      if(e.key==='Home') i=0; else if(e.key==='End') i=items.length-1;
      else if(i<0){ const s=items.findIndex(function(x){ return x.classList.contains('selected'); }); i=(e.key==='ArrowUp')?(s>=0?Math.max(0,s-1):items.length-1):(s>=0?Math.min(items.length-1,s+1):0); }   /* from the marked row, as a list box does */
      else i=(e.key==='ArrowDown')?Math.min(items.length-1,i+1):Math.max(0,i-1);
      items.forEach(function(x){ x.classList.remove('iog-kbd'); }); items[i].classList.add('iog-kbd'); try{ items[i].scrollIntoView({block:'nearest'}); }catch(x){}
      return;
    }
    if((e.key==='Enter'||e.key===' ')&&i>=0){ e.preventDefault(); e.stopPropagation(); items[i].click(); return; }
    if(e.key==='Tab'){ _sysCloseMenu(); return; }
    return;
  }
  const t=e.target; if(!t||!t.matches||!t.matches('#io-grid [role="button"][tabindex="0"]:not(button), #io-adv [role="button"][tabindex="0"]:not(button), #wire-panel-left .iog-card [role="button"][tabindex="0"]:not(button), #fs-left-panel [role="button"][tabindex="0"]:not(button)')) return;   /* 16lc-vpcards: a Wire / Video Presets card's picture, a Video Presets + Add card */
  if(e.key==='Enter'||e.key===' '||(e.key==='ArrowDown'&&e.altKey)){ e.preventDefault(); e.stopPropagation(); t.click(); }
},true);
document.addEventListener('click',function(e){
  if(_sysActiveMenu&&!_sysActiveMenu.menu.contains(e.target)&&e.target!==_sysActiveMenu.trigger&&!_sysActiveMenu.trigger.contains(e.target)){
    _sysCloseMenu();
  }
});
// 16jh (Omar): a press anywhere else closes the menu too — the Wire canvas swallows clicks (drag / marquee handlers
// stop them), so the click listener above never saw a press on the diagram.
document.addEventListener('mousedown',function(e){
  if(_sysActiveMenu&&!_sysActiveMenu.menu.contains(e.target)&&e.target!==_sysActiveMenu.trigger&&!_sysActiveMenu.trigger.contains(e.target)){
    _sysCloseMenu();
  }
},true);

// Delegated click + input handlers — only attach once
if(!window._sysHandlersAttached){
  window._sysHandlersAttached=true;
  document.addEventListener('click',function(e){
    const pill=e.target.closest('#sys-overlay .sys-pill.clickable, #sys-overlay .sys-chip.clickable');
    if(pill){
      e.stopPropagation();
      _sysOpenDropdown(pill);
      return;
    }
    const chev=e.target.closest('#sys-overlay .sys-name-chev, #wire-panel-left .iog-card .sys-name-chev, #fs-left-panel .iog-card .sys-name-chev');   /* 16lc-vpcards: a Wire / Video Presets card's name menu */
    if(chev){
      e.stopPropagation();
      _sysOpenDropdown(chev);
      return;
    }
    // Resolution copy button
    const copyBtn=e.target.closest('#sys-overlay .sys-res-icon-btn[data-sys-action="copy-res"]');
    if(copyBtn){
      e.stopPropagation();
      const row=copyBtn.closest('.sys-row');
      const resPill=row?row.querySelector('.sys-pill[data-sys-field="resolution"]'):null;
      const val=resPill?(resPill.dataset.sysValue||''):'';
      if(val){
        _sysResClipboard=val;
        copyBtn.classList.add('just-copied');
        setTimeout(function(){copyBtn.classList.remove('just-copied');},700);
      }
      return;
    }
    // Reset / Delete row action buttons
    const actBtn=e.target.closest('#sys-overlay .sys-icon-btn[data-sys-action], #wire-panel-left .iog-card .sys-icon-btn[data-sys-action], #fs-left-panel .iog-card .sys-icon-btn[data-sys-action]');   /* 16lc-vpcards: a Wire / Video Presets card's Reset and trash */
    if(actBtn){
      e.stopPropagation();
      const action=actBtn.dataset.sysAction;
      const kind=actBtn.dataset.sysKind;
      const id=actBtn.dataset.sysId;
      if(action==='reset') _sysRowReset(kind,id);
      else if(action==='delete') _sysRowDelete(kind,id);
      return;
    }
  });
  document.addEventListener('change',function(e){
    if(e.target.matches('#sys-overlay .sys-notes-input')){
      const kind=e.target.dataset.sysKind;
      const id=e.target.dataset.sysId;
      _sysNotesCommit(e.target);
    }
  });
  document.addEventListener('blur',function(e){
    if(e.target.matches('#sys-overlay .sys-notes-input')){
      const kind=e.target.dataset.sysKind;
      const id=e.target.dataset.sysId;
      _sysNotesCommit(e.target);
    } else if(e.target.matches('#sys-overlay .sys-name-input, #wire-panel-left .iog-card .sys-name-input, #fs-left-panel .iog-card .sys-name-input')){   /* 16lc-vpcards: a Wire / Video Presets card's name box renames the same way */
      if(_lbfWcK(e.target.dataset.sysKind)){ _lbfWcNameBox(e.target); return; }   /* 16lc-vpfinish (D4): a Wire > Advanced hand-made card's name */
      if(e.target.dataset.sysKind==='iodest'){
        _sysIoDestRename(e.target);
        e.target.dataset.sysOldName=e.target.value;
        return;
      }
      // 2026-09-08 (16eb): real destination / AUX(DSM) / MV rename. These
      // rows show an editable name field but previously fell through to the
      // source-rename path and silently no-oped (nothing named e.g.
      // "Destination 01" exists in sources[]). Route them to _sysSetMeta,
      // which writes the GLOBAL name (screens[].name / dsms[].name /
      // multiviewers[].name) — the same field the table + canvas read.
      const _k=e.target.dataset.sysKind;
      if(_k==='dest'||_k==='aux'||_k==='mv'||_k==='adv-src'||_k==='adv-dst'||_k==='adv-mv'){   // 16hm
        const _nn=(e.target.value||'').trim();
        const _on=e.target.dataset.sysOldName||'';
        if(_nn){
          if(_nn!==_on){
            if(_kzNameBoxBlocked(_k,e.target.dataset.sysId,_nn,e.target,_on)) return;   /* 16kz-answers (C): a name another output has */
            if(_lbsP1Refused(_k,_nn,_on)){ e.target.value=_on; return; }   /* 16ls-onename: page 1, the other kind's name */
            { const _p1=(/^adv-/.test(_k))?_lbP1Rename(_k,e.target.dataset.sysId,_on,_nn,e.target):false; if(_p1==='refused'){ e.target.value=_on; return; } if(_p1){ e.target.dataset.sysOldName=_nn; return; } }   /* 16lp-p1rename */
            pushUndo();
            _sysSetMeta(_k, e.target.dataset.sysId, 'name', _nn);
            e.target.dataset.sysOldName=_nn;
            scheduleRender();
            if(typeof renderTable==='function') renderTable();
          }
        } else {
          e.target.value=_on;  // empty -> revert, never blank a name
        }
        return;
      }
      // Source name renamed via direct typing
      const oldName=e.target.dataset.sysOldName||'';
      const newName=(e.target.value||'').trim();
      if(newName&&newName!==oldName){
        _sysWithUndo(function(){ _sysHandleSourceRename(oldName,newName,e.target); });
      } else if(!newName){
        // empty — revert
        e.target.value=oldName;
      }
    } else if(e.target.matches('#sys-overlay .sys-type-input')){
      if(e.target.dataset.sysField==='custom-conn'||e.target.dataset.sysField==='custom-rf') return;   /* 16kz-refresh: the refresh box commits through its own listener */   /* 16kw-menus: the connector box commits through its own listener */
      const k=e.target.dataset.sysKind, i2=e.target.dataset.sysId;
      if(/-all$/.test(k||'')){ _sysAllCustomCommit(e.target); return; }   /* three-fixes (io Q6) */
      const v=(e.target.value||'').trim();
      if(v===String(e.target.defaultValue||'').trim()) return;   /* unsaved-16ks3: clicked in and left, nothing typed: no write, no undo step, and the name is not "remembered" as if it were new (the type picker already lists every name a row uses: _sysInUseTypes) */
      _sysWithUndo(function(){ if(k==='src') _sysSetSourceMeta(i2,{customType:v}); else _sysSetMeta(k,i2,'customType',v); });
      e.target.defaultValue=e.target.value;   /* the committed name is what "unchanged" and Escape mean from here on */
      { const _ch=e.target.parentNode&&e.target.parentNode.querySelector('.sys-name-chev'); if(_ch) _ch.dataset.sysCustom=v; }   /* 16kw-r3fix (Omar's answer 1: the current value stays marked): the row is not redrawn, so the ▼ beside the box learns the name the Type menu marks */
    }
  },true);
  // 2026-06-15: Enter finishes a name/type/notes edit (blur fires the handlers
  // above) so the user doesn't have to click away.
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'||!e.target||!e.target.matches) return;
    if(e.target.matches('#sys-overlay .sys-name-input, #sys-overlay .sys-type-input, #sys-overlay .sys-notes-input, #wire-panel-left .iog-card .sys-name-input, #fs-left-panel .iog-card .sys-name-input')){ e.preventDefault(); e.target.blur(); }   /* 16lc-vpcards */
  });
}
window.addEventListener('load', function(){ _topbarMeasureHeight(); _topbarSetActiveView('vp'); _lbApplySkin(); if(typeof _fsMediaRehydrate==='function') _fsMediaRehydrate(); });
window.addEventListener('resize', function(){ if(typeof _topbarMoveNavThumb==='function') _topbarMoveNavThumb(); });
window.addEventListener('resize', _topbarMeasureHeight);
/* 16ks-fix: when 'resize' fires the toolbar is still wrapped the old way (it settles a frame later), so the one
   measurement above left --toolbar-h too big and Wire / I/O Patch / the Advanced page started too low until the
   next view switch. Measure again on the next frames, and let a ResizeObserver follow the toolbar from then on. */
window.addEventListener('resize', function(){ requestAnimationFrame(function(){ _topbarMeasureHeight(); requestAnimationFrame(_topbarMeasureHeight); }); setTimeout(_topbarMeasureHeight, 300); });
window.addEventListener('load', _lbToolbarWatch);
/* a page tab the user picks (a click, or Enter / Space on the tab, which arrive as a click) opens that page fitted. Never inside
   _wireSwitchPage: the Wire export and the Look Book walk every page through it, and copying, closing or rebuilding a page keeps the view. */
document.addEventListener('click',function(e){
  if(typeof wireAdvanced!=='object'||!wireAdvanced) return;
  const b=e.target&&e.target.closest?e.target.closest('#wire-page-tabs button[onclick*="_wireSwitchPage"]'):null; if(!b) return;
  const m=/_wireSwitchPage\('([^']+)'\)/.exec(b.getAttribute('onclick')||''), was=wireAdvanced._activePageId;
  if(!m||m[1]===was) return;
  requestAnimationFrame(function(){ if(wireAdvanced._activePageId===m[1]) _lbtFitWire(); });
},true);
window.addEventListener('keydown', function(e){ if(e.key === 'Escape') _wireEscTopSeen = _wireTopLayerOpen(); }, true);

/* ══ 16lb-simple (Omar 2026-09-30, testing 16la: "the wire page simple i should still be able to drag and drop sources
   destinations, AUX/DSM and MV ... the tile should look the same has the tiles from the left columm same has advance ...
   in simple the tiles is just a single cable drag. wires or cables should always work the same in both places", and his
   answers (1)-(8) of the same day). Wire SIMPLE is a drawing the user edits:
   (1) it starts as today's drawing: every source -> the central device -> every destination / AUX (and the multiviewers
       dragged in, 16la); a show opens as it drew (stored positions kept, nothing written, no Save light, nothing re-rolled);
   (2) the central device is a ROUTER: the 6-column Router I/O tile Advanced draws (# / Source / ID / # / Destination / ID),
       titled "Generic Router" (Omar 2026-09-30: "the Router should not be called E2 it should be Generic Router": the name
       an older show gave its switcher is NOT carried over; the title is renamable, wireSettings.simple.title), "n IN · n OUT",
       ID cells with 16la's IP labels and typed IDs; its rows follow the cables;
   (3) every tile is its card's Advanced tile (picture or colour, name, resolution, cable chip; picture left for a source,
       right for an output) with ONE point: a source's output dot on its right edge, an output's input dot on its left;
   (4) every side-panel card drags onto Simple; one tile per item (dragging it again moves its tile); a dropped tile arrives
       cabled to the router's next free row;
   (5) cables work as in Advanced: drawn from a dot to a dot or a router row, a plugged end grabbed and moved, selected,
       deleted (Delete, a double-click), shaped by their handles, the cable type's colour, pattern and arrow, routed around
       tiles, following a dragged tile; one cable per tile dot and per router row: a NEW cable joins two free points (a drop
       on a taken row takes the next free row, a free row dropped on a cabled tile moves that tile's cable to it) and an END
       dropped on a point that has a cable swaps the two cables (nothing is ever unplugged by a drop);
   (6) Delete or the tile's × takes a tile and its cable off Simple only; its card stays, to drag it back;
   (7) an item added to the show later appears cabled to the next free row, unless it was taken off Simple; an item deleted
       from the show takes its tile and cable with it;
   (8) the Wire sheets, the Look Book's Simple Wire page and Advanced page 1 are built from this drawing.
   DATA: wireSettings.simple, a data key (saved, undone, compared, like 16la's mvSimple): { rows:{in:[key|''],out:[key|'']},
   off:[key], loose:[key], pt:{in:{},out:{}}, routes:{cable key:route}, lay:1, title:'typed router name' }. Keys are Simple's node ids (src:<name>,
   dst:<id>, dsm:<id>, mv:<id>), a cable is simple:<from>→<to> with the router ports hin:<row> / hout:<row> (today's edge
   keys, so a cable moved by hand before this build keeps its move). NOTHING is written by a draw: the drawing is a function
   of the show and that key (_slbState, _slbGeo); until the first edit the rows are derived exactly as the old switcher's
   (source i on row i, then destinations, AUX, multiviewers). The FIRST edit writes the rows as drawn (_slbMaterialize) and
   freezes the layout (_slbFreeze), inside its own undo step. ══ */
/* ══ 16ld-tools (X) (Omar 2026-09-30 ~11:45, his mockup of a "RANDOM SWITCHER" router tile: "all the tools i want to update to add an
   image ... that can be changed out at any time, the name placed it should make the thumbnail if no image is used ... all tools should
   get a talller head to add images the same size has the tiles. this will work on both simple and advance. the left hand side is the
   name center and the edit pencil first. i also want the top bar of the tiles to pick a color from the uploaded logo uploaded or select
   a random color if none is uploaded"; the picture "Like the mockup" (on the RIGHT), the colour on "The whole header bar").
   EVERY Wire tool tile (Advanced: a router, a switcher, a tile made from an I/O Patch page, a converter, a network switch; Simple: the
   Generic Router, so Advanced page 1's router built from it too) has a TALLER header bar, _WTL_HDR = 110 (a tile's height; the router's
   title bar was 56, a converter's / switch's 44):
   - LEFT: the edit pencil first, then the tool's name, centred in the bar's height (a router's / switcher's pencil resizes it, as it
     did from the bar's right end; a converter's, a switch's and Simple's router's pencil puts the cursor in the name box; a tile named
     by its I/O Patch page shows its lock there instead, its name is set on that page);
   - RIGHT: a PICTURE BOX, a Wire tile's picture (110 x 62, 13 in from the right end, drawn in the drawing like the tiles' pictures,
     so it prints): the uploaded image, else the tool's NAME on the tool's colour; the upload icon on it; a click uploads or replaces an
     image at any time (the resize _wireUploadThumbnail uses: 240 x 140 at most, JPEG .85), one undo step, Save lit; the x on a
     hovered picture removes it (one undo step);
   - THE WHOLE BAR in the tool's colour: with an image, the image's dominant colour (_wireDominantColor, as a source upload); without
     one, the tool's palette colour: a random _WIRE_COLOR_PALETTE colour stored when the tool is made, or, for a tool made before this
     build (and Simple's router, which is never "made"), a palette colour worked out from its id: nothing is written and nothing
     re-rolls when a show opens or the drawing redraws. The name, the pencil and the picture's name are white or black, whichever
     reads better on that colour (at least 4.58:1).
   DATA on the tool: color (its palette colour), pic (the image, a data URL), picColor (the image's dominant colour); Simple's router
   keeps pic / picColor in wireSettings.simple, next to its typed title. Rows, ports, counts, cables, the tile's width and every rule
   are unchanged: a router's rows and their points sit 54 px lower (a converter's / switch's 66), on screen, in every sheet and in
   every hit-test (_WTL_RT_TOP, _WTL_DV_TOP). ══ */
/* 16ld-fix (X2) (Omar 2026-09-30 ~17:10, after the tool-header pictures: "the image thumbnail on the tools should be has big has the
   source size and the I/O Patch they are way smaller in the preview photos. so that needs to be bigger"): the picture box was a
   canvas tile's picture, 110 x 62, which is the size of a source card's and an I/O Patch card's picture only at 100 % zoom, so on a
   drawing zoomed out it showed far smaller than them (his mockup, made at about 2/3 zoom, has it about 172 x 96). It is 176 x 99 now,
   the card picture's shape 1.6 times over (at 62.5 % zoom it is on screen exactly the cards' 110 x 62), 13 in from the right end and
   13 down like a tile's picture; the header grows to fit it, 125 high (13 + 99 + 13): a router's rows start at 213, a converter's /
   a switch's at 161. */
/* 16ld-fix2 (X2 REPLACED) (Omar 2026-09-30 21:45, after the 176 x 99 tool pictures: "Longer tool names let make this half the logo size
   then to save on space"; he confirmed it is the TOOL'S picture box): every tool's picture box was HALF a Wire source tile's picture box
   (55 x 31) in a header back at its old height (56; a converter's / network switch's 44). */
/* 16lc-picsize (Omar 2026-10-02, after testing v0.8.0, his pictures of a switcher's and a router's small box next to the LED LEFT /
   LED RIGHT tiles: "everything looks good minus the size, they should match the image size of the tiles, the converters being this
   current smaller size it fine"): the picture box of a ROUTER (every size), a SWITCHER, a tile made from an I/O PATCH page, a NETWORK
   SWITCH and Simple's GENERIC ROUTER (so Advanced page 1's router built from it) is a Wire tile's picture box again, _WTL_PW x _WTL_PH =
   110 x 62 (a source tile's and a destination tile's on the same drawing), 13 in from the right end and 13 down like a tile's, with a
   tile picture's look (_wtlPicSVG). Their header grows to hold it: _WTL_HDR 88 (13 + 62 + 13), so a router's rows start at 176 (were 144)
   and a network switch's at 124 (were 80). A CONVERTER keeps 16ld-fix2's half-size box (_WTL_PW_S x _WTL_PH_S, 55 x 31) and its 44 bar
   (_WTL_HDR_D): it is drawn exactly as before. A show saved with the smaller headers makes room once (_wtlSettle). */
const _WTL_HDR = 88, _WTL_HDR_D = 44, _WTL_RT_TOP = _WTL_HDR + 44 + 44, _WTL_PW = 110, _WTL_PH = 62, _WTL_PW_S = 55, _WTL_PH_S = 31, _WTL_IN = 13;
/* 16ld-fix (A4 / B2, both attackers 2026-09-30: a network switch's name was cut to "NETGEAR ..." on its tile, on the Wire sheet and in
   the Look Book, and with a logo in the picture box the full name showed nowhere): the name in the bar is shown in its own block
   (.wtl-nm-show); the one-line box you type in lies over it and shows while it has the focus (it is not printed: .wtl-ui).
   16ld-fix2 (X2, Omar 21:45: "Longer tool names let make this half the logo size then to save on space"): the half-size picture gives
   the name its width back (beside the pencil: 164 px on the 300-wide network switch, 16ld-fix: 79 under the pencil at 9 px; 304 on a
   converter, was 183; 684 on a router, was 563) and the
   name is drawn at the bar's own size again (18 px on a router / switcher / I/O Patch page tile / the Generic Router, 15 px on a
   converter / network switch; never smaller): in full on one line, or on two where one is too short; a name longer than two lines is
   cut with ... at the end of the second and the WHOLE name is the tooltip of the name (o.tip is added to it). 16ld-fix's _wtlNameFit
   (three lines, letters down to 9 px) is gone. */
const _WTL_RIGHT = _WTL_PW + _WTL_IN + 14;   /* the bar's right padding (_wtlBarStyle): the picture box and the gap before it */
const _SLB = { TW: 260, TH: 110, GAP: 20, STEP: 130, HUB_GAP: 180, PAD: 30, SEC: 44, RW: 820, TOP: _WTL_RT_TOP, ROW: 44 };   /* 16ld-tools: TOP was 144 (a 56 px title) */
document.addEventListener('keydown', _slbPtTabKey, true);
document.addEventListener('keydown', _wireAdvPtTabKey, true);
document.addEventListener('keydown', _wireAdvTabKeep, true);


document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    const o=document.getElementById('sys-overlay');
    if(o&&o.classList.contains('open')&&!_sysEscGuard(e)){closeSystem();}
  }
});
window.addEventListener('resize',function(){ clearTimeout(window._fsFitRz); window._fsFitRz=setTimeout(function(){ if(typeof fsPresetId!=='undefined'&&fsPresetId&&document.body.classList.contains('fs-open')){ renderFullscreen(); requestAnimationFrame(fsFitScreen); } },220); });
// The shell awaits this right before a window closes so the last edits land
// in the file. Returns a promise.
window.__lbFlushSave=function(){
  var _pend=false; try{ _pend=!!_autoSaveTimer; clearTimeout(_autoSaveTimer); _autoSaveTimer=null; }catch(e){}   /* a view setting or a first-look colour is not "unsaved" any more, but it still goes into the file on close */
  if(!_lbNative()||!_desktopPath) return Promise.resolve(false);
  try{ _recomputeDirty(); }catch(e){}
  return (_isDirty||_pend) ? _desktopAutoSave() : Promise.resolve(true);
};
// Flush the draft the moment the tab hides/closes (the throttled timer alone
// could lose up to 30s of work), and warn before closing with unsaved changes.
window.addEventListener('pagehide',function(){ try{ clearTimeout(_autoSaveTimer); _autoSaveTimer=null; _writeAutoSaveNow(); }catch(e){} });
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden'){ try{ _writeAutoSaveNow(); }catch(e){} } });
window.addEventListener('beforeunload',function(e){
  try{ if(typeof _recomputeDirty==='function') _recomputeDirty(); }catch(err){}
  if(typeof _isDirty!=='undefined' && _isDirty){ e.preventDefault(); e.returnValue=''; }
});
let ioAdvanced = _ioAdvDefault();   // 16hm: standalone I/O Patch pages (see _ioAdvDefault)
var _LB_VIEW_WIRE_KEYS=_LB_VIEW_KEYS.wireSettings.concat(_LB_VIEW_KEYS.wireSettingsUndoOnly);   /* what Undo and the undo safety net leave alone in wireSettings */
var _LB_UN_VIEW_KEYS=_LB_VIEW_WIRE_KEYS;   /* 16ks: ONE list, next to _snapshot */
(function _lbUNInit(){
  if(typeof window==='undefined'||window._lbUNBound) return; window._lbUNBound=true;
  var on=function(type,fn){ window.addEventListener(type,function(e){ try{ fn(e); }catch(err){} },true); };
  on('pointerdown',function(e){
    _lbUNCloseKey();
    if(_lbUN.fld&&document.activeElement!==_lbUN.fld.el) _lbUNCloseFld();
    if(_lbUN.ptr) _lbUNClosePtr();
    _lbUN.down=true; _lbUN.downEl=e.target||null; _lbUN.ptr=_lbUNOpen('ptr');
  });
  var up=function(){ _lbUN.down=false; if(_lbUN.ptr&&!_lbUN.ptr.dnd) setTimeout(function(){ if(!_lbUN.down) _lbUNClosePtr(); },0); };
  on('pointerup',up);
  on('pointercancel',function(){ _lbUN.down=false; if(_lbUN.ptr&&!_lbUN.ptr.dnd) setTimeout(function(){ if(!_lbUN.down&&_lbUN.ptr&&!_lbUN.ptr.dnd) _lbUNClosePtr(); },0); });
  on('dragstart',function(){ if(!_lbUN.ptr) _lbUN.ptr=_lbUNOpen('ptr'); _lbUN.ptr.dnd=true; });
  var dropped=function(){ _lbUN.down=false; setTimeout(function(){ if(!_lbUN.down) _lbUNClosePtr(); },0); };
  on('drop',dropped); on('dragend',dropped);
  /* a click always comes after the release: a click while the press is still open means the release never arrived (a scripted press, a release outside the window), so the click ends the gesture */
  on('click',function(){ if(_lbUN.down){ up(); return; } if(_lbUN.ptr) return; _lbUNCloseKey(); _lbUN.ptr=_lbUNOpen('ptr'); setTimeout(function(){ if(!_lbUN.down) _lbUNClosePtr(); },0); });
  on('focusin',function(e){ if(_lbUNIsField(e.target)) _lbUNFieldTx(e.target); });
  on('focusout',function(e){ var el=e.target; if(_lbUN.fld&&_lbUN.fld.el===el) setTimeout(function(){ if(_lbUN.fld&&_lbUN.fld.el===el&&document.activeElement!==el) _lbUNCloseFld(); },0); });
  on('input',function(e){ if(_lbUNIsField(e.target)) _lbUNFieldTx(e.target); });
  on('change',function(e){ var el=e.target; if(!_lbUNIsField(el)) return; _lbUNFieldTx(el); setTimeout(function(){ if(_lbUN.fld&&_lbUN.fld.el===el){ _lbUNCloseFld(); if(document.activeElement===el&&el.isConnected) _lbUN.fld=_lbUNOpen('fld',el); } },0); });
  on('keydown',function(e){
    if(_lbUNIsField(e.target)){ _lbUNFieldTx(e.target); return; }
    if(e.key==='Shift'||e.key==='Control'||e.key==='Alt'||e.key==='Meta') return;
    if((e.ctrlKey||e.metaKey)&&(e.key==='z'||e.key==='Z'||e.key==='y'||e.key==='Y')){ _lbUNCloseKey(); if(_lbUN.fld&&document.activeElement!==_lbUN.fld.el) _lbUNCloseFld(); return; }
    if(_lbUN.fld&&document.activeElement!==_lbUN.fld.el) _lbUNCloseFld();
    if(!_lbUN.key) _lbUN.key=_lbUNOpen('key');
    if(_lbUN.keyT) clearTimeout(_lbUN.keyT);
    _lbUN.keyT=setTimeout(_lbUNCloseKey,500);
  });
})();
/* LOOKING IS NOT A CHANGE (patch unsaved-16kr). Owner's decision 2026-09-21: the unsaved warning (gold Save button, the New / Load / close
   question, _isDirty) appears ONLY when the user really changed something.
   (b) VIEW SETTINGS are written to the show file exactly as before (getProjectState is untouched) and are left out of
       the unsaved comparison ONLY. This is the whole list; keep it small:
         wireSettings: Simple / Advanced view, the retired cable style the app rewrites by itself, folded panes (left
                       and right), collapsed side panels, selected tool, zoom, where the Align panel floats;
         ioAdvanced:   Simple / Advanced view, the open page tab;
         any key named "minimized": collapsed preset tiles (Collapse all / Expand all).
       Not in the list on purpose: wireSettings.sheet (the print sheet size is a choice made in the export window),
       .hub, .edgeOffsets, .edgeYOffsets (real wiring data). The open Wire Advanced page tab cannot be a list entry,
       because switching tabs moves a page's tiles between wireAdvanced and wireAdvanced._pageData: _wireSwitchPage
       runs through _lbNotAChange below instead. The phone's Wire override (a non-enumerable toJSON on wireSettings,
       PHONE.md "Wire view") is applied by JSON.stringify BEFORE the replacer sees the value, and the replacer only
       ever returns a COPY, so the live settings object and everything that is written stay as they were.
   (a) AUTOMATIC FIRST-LOOK WRITES (random cable colours, Wire / I/O Patch Advanced page 1 built from Simple, the
       "asked once" note of the rebuild question, the empty default pages of Wire Advanced, the default print sheet
       the Wire export window writes when it opens) run through _lbNotAChange(fn): when the show was clean immediately
       before fn, the baseline is taken again immediately after it, in the same tick; when the show was already
       unsaved nothing is re-captured. The values stay in memory and go out with the next save like everything else.
       Only wrap code that holds NO user edit. The baselines replaced this way are kept (_savedAlso, with the undo
       steps a first look records for itself: pushUndo) so that Undo back past a first look still reads as the saved
       show. Every save, load and New clears them (_captureCleanBaseline). */
var _LB_DIRTY_VIEW_KEYS=_LB_VIEW_KEYS;   /* 16ks: ONE list, next to _snapshot (its wireSettings and ioAdvanced entries are the list described above) */
document.addEventListener('keydown',_lbShellEscape,true);
document.addEventListener('keydown',_lbShellSaveKey,true);
/* S7  the Advanced overlays menu closes on ANY click outside it. Destinations, layer chips and table rows stop their click, so the
       older closer never heard them and the menu stayed open. The button that opened it still toggles it. */
document.addEventListener('click',function(e){
  var menu=document.getElementById('adv-menu'); if(!menu||!menu.classList.contains('open')) return;
  var t=e.target; if(t&&t.closest&&(t.closest('#adv-menu')||t.closest('#tb-adv')||t.closest('.menu-open'))) return;
  if(typeof closeAdvancedMenu==='function') closeAdvancedMenu();
},true);
document.addEventListener('keydown',_lbExportEsc,true);

window.addEventListener('resize',render);

// ══════════════════════════════════════════════════════════════════════
// INITIALISATION
// App bootstrap — keyboard shortcuts, event listeners, initial render.
// ══════════════════════════════════════════════════════════════════════

// Reset modal color when opening


requestAnimationFrame(()=>requestAnimationFrame(()=>{
  // Build Add Screen modal swatches
  buildModalSwatches();
  // Try to restore auto-saved draft before first render (browser). Inside the
  // desktop shell the Welcome window hands this window a file (or "new").
  if(_lbNative()){ _desktopBoot(); } else { restoreAutoSave(); }
  scheduleRender();
  if(Array.isArray(multiviewers)&&multiviewers.length===0) multiviewers.push({id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor',mvPic:_mvPicRandom()});   /* unsaved-16kr2: the launch state gets its MV 1 the way New and Load give it, BEFORE the baseline, so the first look at I/O Patch has nothing to add */
  _isDirty=false; _captureCleanBaseline();
  _updateDirtyIndicator();
  _syncUndoButtons();
  cpBindEvents();
  cpBuildSwatches();
  // Update tab title when show name changes
  document.getElementById('show-name').addEventListener('input',()=>{
    const v=document.getElementById('show-name').value.trim();
    document.title=(v||'Untitled')+' — Look Book Builder';
    scheduleAutoSave(); try{ _scheduleDirtyCheck(); }catch(e){}   /* 16ks-merge-u4 */
  });
  // Make static popups draggable
  makeDraggable(document.getElementById('color-pop'),document.getElementById('color-pop-header'));
  const pickerEl=document.getElementById('picker');
  if(pickerEl) makeDraggable(pickerEl,pickerEl.querySelector('div')||pickerEl);
  document.getElementById('ms-hex').addEventListener('input',e=>{
    const v=e.target.value;
    if(/^#[0-9a-fA-F]{6}$/.test(v)){
      document.getElementById('ms-c').value=v;
      selModalColor=v;
      const prev=document.getElementById('ms-preview');
      if(prev) prev.style.background=v;
      buildModalSwatches();
    }
  });
  // Quick Setup wizard — Enter to confirm, Escape to cancel
  document.getElementById('qs-modal').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();confirmQS();}
    if(e.key==='Escape'){e.preventDefault();closeQS();}
  });
  document.getElementById('custom-input').addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();confirmCustom();}
    if(e.key==='Escape'){e.preventDefault();closeCustomModal();}
  });
}));

// Delegated chev-click handler — single capture-phase listener so it
// fires before any row-level click handlers swallow the event. Attached
// once via the _homeHandlersAttached guard.
if(!window._homeHandlersAttached){
  window._homeHandlersAttached=true;
  document.addEventListener('click',function(e){
    const chev=e.target.closest('.home-field-chev');
    if(chev){
      e.stopPropagation();
      _homeOpenDropdown(chev);
    }
  },true);
}

// ══ Help › Keyboard map (2026-09-14, 16fs) ═══════════════════════════════════
// Omar: a visual keyboard in the Help › Keyboard tab, in the Look Book style,
// with Mac and PC versions the user can switch (wireless keyboards differ);
// hovering / clicking a shortcut row lights the keys. Rows are the existing
// static list — wired at runtime by reading each row's combo text, so the
// list stays the single source of truth. Key widths are flex units; every
// row sums to 15 so the right edges line up like a real board.
var _KBV_LAYOUTS=(function(){
  const F=[['F1','f1',1.133],['F2','f2',1.133],['F3','f3',1.133],['F4','f4',1.133],['F5','f5',1.133],['F6','f6',1.133],['F7','f7',1.133],['F8','f8',1.133],['F9','f9',1.133],['F10','f10',1.133],['F11','f11',1.133],['F12','f12',1.133]];
  const D=[['`','`'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8'],['9','9'],['0','0'],['-','-'],['=','=']];
  const R1=[['Q','q'],['W','w'],['E','e'],['R','r'],['T','t'],['Y','y'],['U','u'],['I','i'],['O','o'],['P','p'],['[','['],[']',']']];
  const R2=[['A','a'],['S','s'],['D','d'],['F','f'],['G','g'],['H','h'],['J','j'],['K','k'],['L','l'],[';',';'],["'","'"]];
  const R3=[['Z','z'],['X','x'],['C','c'],['V','v'],['B','b'],['N','n'],['M','m'],[',',','],['.','.'],['/','/']];
  const AR=[['◀','left',.8],['▲','up',.8],['▼','down',.8],['▶','right',.8]];
  return {
    mac:[
      [['esc','esc',1.4]].concat(F),
      D.concat([['delete','backspace',2]]),
      [['tab','tab',1.6]].concat(R1,[['\\','\\',1.4]]),
      [['caps lock','caps',2]].concat(R2,[['return','enter',2]]),
      [['shift','shift',2.5]].concat(R3,[['shift','shift',2.5]]),
      [['fn','fn',1],['control','ctrl',1.15],['option','alt',1.15],['⌘ cmd','cmd',1.4],['','space',4.5],['⌘','cmd',1.4],['option','alt',1.15]].concat(AR)
    ],
    pc:[
      [['Esc','esc',1.4]].concat(F),
      D.concat([['Backspace','backspace',2]]),
      [['Tab','tab',1.5]].concat(R1,[['\\','\\',1.5]]),
      [['Caps Lock','caps',1.85]].concat(R2,[['Enter','enter',2.15]]),
      [['Shift','shift',2.35]].concat(R3,[['Shift','shift',2.65]]),
      [['Ctrl','ctrl',1.3],['⊞','win',1.1],['Alt','alt',1.1],['','space',4.8],['Alt','alt',1.1],['Fn','fn',1],['Ctrl','ctrl',1.3]].concat([['◀','left',.825],['▲','up',.825],['▼','down',.825],['▶','right',.825]])
    ]
  };
})();
window.addEventListener('keydown',_dlgKeyGuard,true);
window.addEventListener('keyup',_dlgKeyGuard,true);
window.addEventListener('mousedown',_lbBlurDown,true);
window.addEventListener('mouseup',_lbBlurUp,true);
(function(){ const go=function(){ if(typeof MutationObserver!=='function'||!document.body) return; new MutationObserver(function(ms){
  ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n&&n.nodeType===1&&n.classList&&n.classList.contains('sys-modal-overlay')) setTimeout(function(){ _sysModalFocus(n); },40); }); });   /* after the window's own focus code (the Backup window's 30 ms) */
}).observe(document.body,{ childList: true }); }; if(document.body) go(); else document.addEventListener('DOMContentLoaded',go); })();
window.addEventListener('click',_dlgClickGuard,true);
document.addEventListener('click',e=>{ if(!e.target.closest('.bb-pod')) bbClosePods(); },true);
// 2026-06-22 StyleSeed: press "squish" on buttons (replaces the ripple) — quick
// scale-down + spring-back on click. Respects reduced-motion; primary pointer only.
(function(){
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.addEventListener('pointerdown', function(e){
    if(reduce) return;
    if(e.button !== undefined && e.button !== 0) return;
    var btn = (e.target && e.target.closest) ? e.target.closest('button') : null;
    if(!btn || btn.disabled || btn.matches('.layer-dot')) return;
    btn.classList.remove('lb-squish-on');
    void btn.offsetWidth;
    btn.classList.add('lb-squish-on');
    btn.addEventListener('animationend', function(){ btn.classList.remove('lb-squish-on'); }, {once:true});
  }, true);
})();
document.addEventListener('click', function(e){
  var b=(e.target && e.target.closest) ? e.target.closest('[onclick="openPdfExportModal()"]') : null;
  if(b) lbConfetti(b);
}, false);
/* A2: true while a pointer is held inside the Properties panel. A press on a fader TRACK fires its first input BEFORE the fader takes focus, so the "user is typing in here" guard in renderFsPanel missed it and rebuilt the panel under the pointer. */
var _fsPropsHeld=false;
document.addEventListener('pointerdown',function(e){ _fsPropsHeld=!!(e.target&&e.target.closest&&e.target.closest('#fs-props')); },true);
window.addEventListener('pointerup',function(){ if(_fsPropsHeld) setTimeout(function(){ _fsPropsHeld=false; },0); },true);
window.addEventListener('pointercancel',function(){ _fsPropsHeld=false; },true);
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||typeof fsPresetId==='undefined'||!fsPresetId){ _fsEscSeen=null; return; }
  const busy=_fsEscProbe(e); _fsEscSeen={ev:e,busy:busy};
  if(busy==='field'&&e.target&&e.target.blur){ try{ e.target.blur(); }catch(err){} }   /* Esc in a field leaves the field, not the page */
},true);
/* A5: the tile's Name / Notes fields only redraw the Simple table; keep the Advanced title and the preset cards in step */
document.addEventListener('focusout',function(e){
  if(typeof fsPresetId==='undefined'||!fsPresetId) return; const t=e.target;
  if(!t||!t.closest||!t.closest('#fs-canvas')||!/^p-(name|notes|code)$/.test(t.name||'')) return;
  setTimeout(function(){ if(!fsPresetId) return; const p=presets.find(function(x){ return x.id===fsPresetId; }); if(!p) return; const ti=document.getElementById('fs-title'); if(ti) ti.textContent=p.code+' '+p.name; if(typeof renderFsPresetList==='function') renderFsPresetList(); },0);
},true);
/* 16lt-dragshrink (Omar 2026-10-30: "once a video hovers over a layer or BG it can be dropped into, it should shrink to half it size and
   width, its a visual clue for the user"): the browser's own drag picture is fixed once a drag starts, so on the desktop it is a blank
   pixel and a copy of the card follows the pointer instead (inside the panel, so it keeps the card's look). Over a place the card can
   be dropped (_fsDropTarget: a layer, a BG, an AUX box, a row of the layer list) the copy is half its width and height, shrinking
   about the point it was picked up by; off it, full size again. Every card dragged from the Video Presets > Advanced panel (video
   and picture files, sources). Gone on drop or when the drag ends (_fsClearDropHot). */
var _lbtGh=null, _LBT_BLANK=(function(){ const i=new Image(); i.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; return i; })();

if(typeof _lfxOpen==='object'&&_lfxOpen){ if(_lfxOpen.geometry===undefined) _lfxOpen.geometry=true; if(_lfxOpen.source===undefined) _lfxOpen.source=true; if(_lfxOpen.info===undefined) _lfxOpen.info=true; if(_lfxOpen.general===undefined) _lfxOpen.general=false; }   // Video + Media Info start open
var _FS_LM_DEF=Object.freeze({fit:'fit',in:0,out:null,speed:100,loop:true,level:100,hue:0,sat:0,bri:0,con:0,bw:false,neg:false,sepia:false,fadeIn:0,fadeOut:0,crop:null,zoom:100,zoomV:null,panX:0,panY:0});   // 16jq: crop = {x,y,w,h} source px; zoom %; pan px
window.addEventListener('resize',function(){ clearTimeout(window._fsTlRz); window._fsTlRz=setTimeout(function(){ if(typeof fsPresetId!=='undefined'&&fsPresetId&&document.getElementById('fs-timeline')) _fsRenderTimeline(true); },200); });
document.addEventListener('keydown',function(e){ if(typeof fsPresetId==='undefined'||!fsPresetId) return; const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable)) return; if(e.key===','){ _fsStepFrame(-1); e.preventDefault(); } else if(e.key==='.'){ _fsStepFrame(1); e.preventDefault(); } else if((e.key==='i'||e.key==='I'||e.key==='o'||e.key==='O')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&!document.querySelector('#dlg-overlay.show')&&_fsVideoEls[_fsTargetKey()]){ if(e.key==='i'||e.key==='I') _fsSetIn(); else _fsSetOut(); e.preventDefault(); } });
// 16jt (Omar): collapse either side panel to a 38 px strip, the way Wire does, so a laptop gets a bigger working area.
// Per machine (localStorage), not in the show file: the same show opens wide on a desktop and tight on a laptop.
var _fsPanelCollapse=(function(){ const d={left:false,right:false}; try{ const s=JSON.parse(localStorage.getItem('lb_fs_panels')||'null'); if(s&&typeof s==='object'){ d.left=!!s.left; d.right=!!s.right; } }catch(e){} return d; })();
// Load PPI on init
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', _loadPPI);
} else { _loadPPI(); }
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', loadA11ySettings);
} else {
  loadA11ySettings();
}
/* another window of the app flipped a switch: this window follows (a Free Position change redraws, as a flip here does) */
window.addEventListener('storage', function(e){
  try{
    if(e.storageArea&&e.storageArea!==window.localStorage) return;
    if(e.key!==null&&e.key!==_ADV_KEY) return;
    var fp=document.body.classList.contains('adv-free-position');
    _advApply(_advLoad());
    if(fp!==document.body.classList.contains('adv-free-position')&&typeof scheduleRender==='function') scheduleRender();
  }catch(err){}
});
/* ══ end 16lh-mods block ══ */
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', loadAdvSettings);
} else {
  loadAdvSettings();
}

document.addEventListener('click', e => {
  const menu = document.getElementById('adv-menu');
  if(menu && menu.classList.contains('open')
     && !e.target.closest('#adv-menu')
     && !e.target.closest('#tb-adv')){
    closeAdvancedMenu();
  }
});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){
    const menu = document.getElementById('adv-menu');
    if(menu && menu.classList.contains('open')) closeAdvancedMenu();
  }
});

// ── 16hi: app tooltips — the note style instead of the OS box. On hover the element's title is parked in data-tip
// (so Chromium doesn't also draw its own) and shown in #lb-tip after a short delay; it goes back on leave. The words
// are unchanged and aria-label still carries them for screen readers. Mobile keeps the native behaviour.
(function(){
  if(window._lbTipInit) return; window._lbTipInit=true;
  let tip=null, cur=null, timer=null;
  function ensure(){ if(!tip){ tip=document.createElement('div'); tip.id='lb-tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); } return tip; }
  function place(el){ const t=ensure(); const r=el.getBoundingClientRect(); const tw=t.offsetWidth, th=t.offsetHeight, vw=window.innerWidth, vh=window.innerHeight; let left=r.left+r.width/2-tw/2, top=r.bottom+8; if(left+tw>vw-8) left=vw-tw-8; if(left<8) left=8; if(top+th>vh-8) top=r.top-8-th; if(top<8) top=8; t.style.left=Math.round(left)+'px'; t.style.top=Math.round(top)+'px'; }
  function show(el){ const text=el.dataset.tip; if(!text) return; const t=ensure(); t.textContent=text; place(el); t.classList.add('on'); }
  function hide(){ clearTimeout(timer); timer=null; if(tip) tip.classList.remove('on'); if(cur){ if(cur.dataset.tip!==undefined && !cur.getAttribute('title')) cur.setAttribute('title', cur.dataset.tip); delete cur.dataset.tip; cur=null; } }
  function enter(e){
    const el=(e.target&&e.target.closest)?e.target.closest('[title],[data-tip]'):null;
    if(cur && (!el || el!==cur)){ if(!(el&&cur.contains(el))) hide(); }   // pointer left the element (covers a missed mouseout)
    if(!el || el===cur) return;
    const text=el.getAttribute('title'); if(!text) return;
    cur=el; el.dataset.tip=text; el.removeAttribute('title');
    timer=setTimeout(function(){ if(cur===el) show(el); }, 350);
  }
  document.addEventListener('mouseover', enter, true);
  document.addEventListener('mousemove', enter, true);
  document.addEventListener('mouseout', function(e){ if(cur && !(e.relatedTarget && cur.contains(e.relatedTarget))) hide(); }, true);
  ['mousedown','keydown','wheel'].forEach(function(ev){ document.addEventListener(ev, hide, true); });
  window.addEventListener('scroll', hide, true);
  window.addEventListener('blur', hide);
})();
