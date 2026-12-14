/* ═══ gui/keys.js ═══ Escape, shortcut keys, focus, leaving a text box ═══ */
/* ── 16ks-esc: the three Escape rules (owner decision 5, 2026-09-21) ────────────────────────────────────────────────
   (i)   In ANY text / number box Escape puts back the text the box had when the cursor went in, leaves the box, commits
         nothing and does nothing else: the panel, window or page the box sits in stays open. A box that commits on every
         keystroke hears the old text the same way it heard the typing (an 'input' event), so the show goes back too.
         Left alone on purpose: Quick Setup (Escape closes the wizard, as before), the four rename / count boxes that
         already cancel themselves, dropdowns (SELECT), and the phone build. A list, menu or window floating ABOVE the box
         still closes first (the 16kp rule).
   (ii)  Video Presets > Advanced, nothing floating, no box active: the first Escape lets go of the picked layer /
         destination, the next one goes back to Simple (closeFullscreen), the way Wire steps down.
   (iii) Unchanged: Escape on an idle Wire or I/O Patch page goes back to Video Presets.
   Registered on window in the capture phase, so it runs before every other Escape handler on the page. */
var _lbEscOrig=null;   /* 16ks-escfix { el, val, typed, s0, s1, away }: the box the cursor is in, the text it held when the TYPING started, was anything typed, the show before the typing, the show when the mouse went down outside the box after typing, did the mouse go down outside the box at all */
// ── Shared categorized resolution picker ───────────────────────────
// One UI component for every place we ask the user "pick a resolution":
//   • Quick Setup
//   • Destination Combinations table
//   • Wire Mode source / destination / AUX cards
// Pulls from getResolutionCategories() + getResolutionsInUse() so the
// list is identical everywhere. Visual style reuses .sys-dd classes
// (same as the I/O Patch dropdown) so the chrome matches the rest of
// the app's pickers.
//
// Options:
//   anchor:       HTMLElement — the dropdown positions below this
//   currentValue: 'WxH' string — pre-selects the matching item
//   onPick:       fn({w, h, label}) — called when the user picks
//   includeClear: boolean — a "— Clear —" item SECOND, right under Custom (16kw-menus); marked when currentValue is
//                 empty. The phone I/O cards ask for it (mbIoOpenRes, 16kw-fix)
/*   clearOff:     string — the Clear row is there but greyed out (no pick, no mark) with this text as its tooltip:
                   an output's card on the phone (16kw-r2) */
//   showInUse:    boolean (default true) — show "USED IN THIS SHOW"
//
// "Custom resolution…" at the very top opens the I/O Patch custom-
// resolution modal (EDID bandwidth calculator) and forwards the picked
// value to onPick via the modal's onSave callback.
let _activeSharedResMenu=null;
// ── Dropdown machinery ──
var _sysActiveMenu=null;
/* 16ln-blur (the full test's major 5, Omar 2026-10-17: "clicking the pencil or the words should allow me to edit it click outside of that
   should move on to the next thing"): the Wire drawing, the Video Presets canvas and Advanced's canvas take a mouse press without moving
   the focus (their own press handlers stop the browser's default, for dragging), so a box being typed in kept the cursor: Backspace edited
   it instead of removing the picked tile, Cmd+Z and 1-9 went into it, and a later Escape threw the typing away. A press that starts on
   one of them, outside the box, now ends the box once the press is let go (after any drag): its text is kept by its own commit and the
   next key goes to the drawing. A press anywhere else already moved the focus; the pencil still puts the cursor in. Desktop only. */
var _lbBlurBox=null, _lbBlurPend=null;
/* A1: is something open above the Advanced page, or is the key going to a field? Probed in the CAPTURE phase, before the window's own Esc handler closes it, and remembered for the page's handler. */
var _fsEscSeen=null;
/* ── 16kp-sfk (stacking / focus / keys audit): Escape closes ONLY the top-most open thing ────────────────────────────
   Registered at load in the capture phase, so it runs before every other Escape handler. It looks for the top-most
   floating thing (lists first, then dialogs, windows, menus, pop-up panels); if that thing has no Escape handling of
   its own, or one that lets the key travel on to the page, it is closed HERE and the key stops. With nothing floating
   open the page handlers run as before, except that they ask _lbEscBusy() first: Escape typed in a text field, or
   pressed while a window with its own Escape handler is open, never closes Advanced / Wire / I/O Patch. */
function _lbEscShown(el){ if(!el||!el.isConnected) return false; var cs=getComputedStyle(el); return cs.display!=='none'&&cs.visibility!=='hidden'; }
function _lbEscIsField(t){ if(!t||!t.tagName) return false; if(t.isContentEditable) return true; if(t.tagName==='TEXTAREA'||t.tagName==='SELECT') return true; return t.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit|color|file)$/.test(t.type||'text'); }
function _lbEscTop(){
  var g=function(id){ return document.getElementById(id); }, q=function(s){ return document.querySelector(s); };
  var list=[
    [g('lb-cal'), function(){ _lbCalClose(true); }],   /* 16kv-dates: the calendar floats above everything but the dialog */
    [g('lb-skin-menu'), function(){ lbToggleSkinMenu(); }],
    [(typeof _sysActiveMenu!=='undefined'&&_sysActiveMenu)?_sysActiveMenu.menu:null, function(){ _sysCloseMenu(); }],
    [q('.io-note-pop'), function(){ _nwCancel(); }],   /* 16kz-refresh (R5): the Notes box of an Advanced row */
    [q('.shared-res-dd'), function(){ closeSharedResPicker(); }],
    [g('wire-router-menu'), null],
    [g('blend-popup'), function(){ closeBlendPopup(); }],
    [q('#dlg-overlay.show'), function(){ var cb=q('#dlg-overlay #dlg-cancel'); if(cb) cb.click(); else _dlgCancel(); }],
    [q('.sys-modal-overlay'), null],
    [g('qs-modal'), function(){ closeQS(); }],
    [g('help-overlay'), function(){ closeHelp(); }],
    [q('#adv-menu.open'), function(){ closeAdvancedMenu(); }],
    [g('validation-panel'), function(){ g('validation-panel').style.display='none'; var b=g('validation-backdrop'); if(b) b.style.display='none'; }],
    [g('wire-export-modal'), function(){ closeWireExportModal(); }],
    [g('pdf-export-modal'), function(){ closePdfExportModal(); }],
    [q('#custom-modal.show'), function(){ closeCustomModal(); }],
    [g('color-pop'), function(){ closeColorPop(); }],
    [g('res-warn-pop'), function(){ closeResWarn(); }],
    [g('picker'), function(){ closePicker(); }],
    [q('#modal.show'), function(){ closeModal(); }],
    [g('layer-panel'), function(){ closeLayerPanel(); }],
    [g('screen-panel'), function(){ closeScreenPanel(); }],
    [g('dsm-panel'), function(){ _lbCloseFloatingPanels(); }]
  ];
  for(var i=0;i<list.length;i++){ if(_lbEscShown(list[i][0])) return list[i]; }
  return null;
}
function _lbEscBusy(e){ return _lbEscIsField(e&&e.target) || !!_lbEscTop(); }
function _lbEscIsText(t){ return _lbEscIsField(t)&&t.tagName!=='SELECT'; }
function _lbEscRead(t){ return t.isContentEditable?t.textContent:t.value; }
function _lbEscNote(t){
  _lbEscOrig={el:t,val:_lbEscRead(t),typed:false,s0:null,s1:null,away:false};
}
function _lbEscLeaveBox(t){
  var rec=(_lbEscOrig&&_lbEscOrig.el===t)?_lbEscOrig:null, put=false; _lbEscOrig=null;
  /* 16ks-escfix: nothing typed = nothing to take back, the text and the show stay as they are. Typed = the box reported input. A text that differs without any
     report still counts (a script that sets .value, as the older gate checks do), but never after the mouse went down outside the box: then the app rewrote the box. */
  var typed=!!(rec&&(rec.typed||(t.validity&&t.validity.badInput)||(!rec.away&&_lbEscRead(t)!==rec.val)));
  if(typed){
    if(rec.s1) _lbEscFold(rec);
    var changed=_lbEscRead(t)!==rec.val||(t.validity&&t.validity.badInput);
    if(t.isContentEditable) t.textContent=rec.val; else t.value=rec.val;
    try{
      put=_lbEscRestoreShow(rec.s0);
      if(changed) t.dispatchEvent(new Event('input',{bubbles:true}));   /* a live box hears the old text the way it heard the typing: the show value and the boxes next to it follow */
      if(_lbEscRestoreShow(rec.s0)) put=true;                          /* and whatever that filled in (a row of zeros) goes again */
    }catch(err){ console.error('[esc] restore failed',err); }
  }
  if(typeof _lfxSnap!=='undefined') _lfxSnap=null;   /* the fader boxes keep an undo bookmark from focus: nothing changed, so no undo step */
  try{ t.blur(); }catch(err2){}
  if(typed&&rec.cp&&typeof cpRefresh==='function'){ _cpH=rec.cp[0]; _cpS=rec.cp[1]; _cpV=rec.cp[2]; _cpA=rec.cp[3]; try{ cpRefresh(); }catch(err4){} }
  if((put||(rec&&rec.away))&&typeof scheduleRender==='function') scheduleRender();   /* away: a mouse edit happened under a box that kept the cursor, its panel may still show the old numbers */
}
/* Commit path: the data is written first; the redraw runs at once when no pointer is down (Enter, Tab), otherwise after the
   press has finished (one-shot pointerup / pointercancel / click, then a timer tick, so mouseup and click reach the element that
   was pressed). A menu that click opened is glued to the redrawn header. A release that never arrives: the timer draws. */
function _sysRenderAfterPress(after,redraw){   /* 16kw-fix: after() runs once the redraw is done. 16kw-r2: redraw() in place of the I/O Patch draw (a Wire card's box) */
  var scope=(typeof redraw==='function')?'#wire-overlay':'#sys-overlay';
  var done=false, timer=0, kinds=['pointerup','pointercancel','click'];
  var later=function(){ setTimeout(draw,0); };
  function draw(){
    if(done) return; done=true; if(timer) clearTimeout(timer); kinds.forEach(function(t){ window.removeEventListener(t,later,true); });
    if(typeof redraw==='function') redraw(); else _sysRender();
    var m=_sysActiveMenu, old=m&&m.trigger;
    if(old&&!old.isConnected&&old.dataset){ var d=old.dataset; var nt=Array.prototype.find.call(document.querySelectorAll(scope+' [data-sys-field]'),function(x){ return x.dataset.sysKind===d.sysKind&&x.dataset.sysId===d.sysId&&x.dataset.sysField===d.sysField; }); if(nt){ m.trigger=nt; _menuMark(nt,true); _sysRepositionMenu(); } }
    var sr=(typeof _activeSharedResMenu!=='undefined')?_activeSharedResMenu:null, oa=sr&&sr.anchor, oc=oa&&!oa.isConnected&&oa.getAttribute?oa.getAttribute('onclick'):'';   /* 16kw-r2: a resolution ▼ that click opened (a Wire card's) opens again from the redrawn card */
    if(oc&&sr.menu){ var na=Array.prototype.find.call(document.querySelectorAll(scope+' [onclick]'),function(x){ return x.getAttribute('onclick')===oc; }); if(na){ closeSharedResPicker(); na.click(); } }   /* the phone's sheet is not tied to its pill: left as it is */
    if(typeof after==='function'){ try{ after(); }catch(e){} }
  }
  if(!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down)){ draw(); return; }
  kinds.forEach(function(t){ window.addEventListener(t,later,true); });
  timer=setTimeout(draw,1500);
}
/* the focus on a panel control that is not on an I/O card (a multiviewer's picture, a hand-made card, a section header): after a redraw
   the same control again, found by its tag, class, click action and place */
function _lbcSpot2(host){
  const a=document.activeElement; if(!host||!a||a===document.body||!host.contains(a)||(a.closest&&a.closest('[data-iog-key]'))) return null;
  const sp={ tag:a.tagName, cls:String(a.className||''), oc:a.getAttribute('onclick')||'' };
  sp.i=_lbcSame(host,sp).indexOf(a); return sp;
}
function _lbcSame(host,sp){ return Array.prototype.filter.call(host.getElementsByTagName(sp.tag),function(x){ return String(x.className||'')===sp.cls&&(x.getAttribute('onclick')||'')===sp.oc; }); }
function _lbcRefocus2(host,sp){
  if(!sp) return; const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return;
  const t=_lbcSame(host,sp)[Math.max(0,sp.i)]; if(t) try{ t.focus({preventScroll:true}); }catch(e){}
}
/* ── (K) after a source card is dropped on Video Presets > Advanced the keys act on the tile again (the attack round's F6): the card's
   picture box, focused by the press that started the drag, lets go of the focus as the drag starts ── */
function _lbkDragBlur(card){ try{ const a=document.activeElement; if(card&&a&&a!==document.body&&card.contains(a)&&a.blur) a.blur(); }catch(e){} }
function _iogSpot(host,a){
  if(!host||!a||a===document.body||!a.closest||!host.contains(a)) return null;
  const sec=a.closest('[data-iog-sec]'), card=a.closest('[data-iog-key]'), box=card||sec; if(!box) return null;
  const sel=a.tagName.toLowerCase()+(a.classList&&a.classList.length?'.'+a.classList[0]:'');
  const cards=sec?Array.prototype.slice.call(sec.querySelectorAll('[data-iog-key]')):[];
  return { key:card?card.dataset.iogKey:'', sec:sec?sec.dataset.iogSec:'', ci:card?cards.indexOf(card):-1, sel:sel, add:!card&&!!(a.classList&&a.classList.contains('iog-add')), i:Array.prototype.indexOf.call(box.querySelectorAll(sel),a),
    val:(a.tagName==='INPUT'&&a.type!=='color'&&a.value!==a.defaultValue)?a.value:null, ss:(a.tagName==='INPUT'&&a.type==='text')?a.selectionStart:null, se:(a.tagName==='INPUT'&&a.type==='text')?a.selectionEnd:null };
}
function _iogRefocus(host,sp){
  if(!sp) return; const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return;
  let box=null; const sec=sp.sec?host.querySelector('[data-iog-sec="'+sp.sec+'"]'):null;
  if(sp.key) box=Array.prototype.find.call(host.querySelectorAll('[data-iog-key]'),function(x){ return x.dataset.iogKey===sp.key; })||null;
  if(!box&&sec) box=(sp.ci>=0)?(sec.querySelectorAll('[data-iog-key]')[sp.ci]||null):sec;
  if(!box) return;
  let t=box.querySelectorAll(sp.sel)[sp.i];
  if(sp.add&&sec&&(!t||!t.getClientRects().length)) t=_iogFirstAdd(sec);   /* 16la-wire-mv (O): a + Add card that is gone or hidden after the redraw: the section's first one */
  if(!t) return;
  try{ t.focus({preventScroll:true}); if(sp.val!==null&&t.tagName==='INPUT') t.value=sp.val;
    if(sp.moving){ if(t.tagName==='INPUT'&&t.type==='text'){ if(!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down)) t.select(); else { const n=String(t.value||'').length; t.setSelectionRange(n,n); } } }   /* the box the focus was moving INTO when the redraw came: as a Tab leaves it (the text selected), as the table's _sysRefocusTwin does */
    else if(sp.ss!=null&&t.setSelectionRange) t.setSelectionRange(sp.ss,sp.se); }catch(e){}
}
/* Escape belongs to the top-most thing. Returns true when Escape must NOT close the I/O Patch page. */
function _sysEscGuard(e){
  try{
    if(typeof _sysActiveMenu!=='undefined'&&_sysActiveMenu){ _sysCloseMenu(); return true; }
    if(document.querySelector('.sys-modal-overlay')) return true;   /* each window has its own Escape */
    const shown=function(id){ const el=document.getElementById(id); if(!el) return false; const cs=getComputedStyle(el); return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getBoundingClientRect().width>0; };
    const dlg=document.getElementById('dlg-overlay'); if(dlg&&dlg.classList.contains('show')) return true;
    if(shown('validation-panel')){ const p=document.getElementById('validation-panel'); p.style.display='none'; const b=document.getElementById('validation-backdrop'); if(b) b.style.display='none'; return true; }
    if(shown('modal')||shown('help-overlay')||shown('pdf-export-modal')) return true;
    const t=e&&e.target;
    if(t&&t.tagName&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)){
      if(t.isConnected){
        if(t.classList.contains('sys-name-input')&&t.dataset.sysOldName!==undefined) t.value=t.dataset.sysOldName;
        else if(t.classList.contains('sys-notes-input')||t.classList.contains('sys-type-input')) t.value=t.defaultValue;
        if(typeof t.blur==='function') t.blur();
      }
      return true;
    }
  }catch(err){}
  return false;
}
/* While Wire or the I/O Patch is up, the keys that edit Video Presets (delete a layer, nudge, resize, cycle, duplicate, jump) stop here.
   16lx-keysbehind (2026-12-13): the I/O Patch let them through: Delete there took the layer picked in Video Presets, the arrows resized the
   picked wall, Cmd + D duplicated it, all out of sight; and Cmd + V pasted over a preset behind Wire and the I/O Patch (_lbToolOver). */
function _lbToolOver(){
  const w = document.getElementById('wire-overlay'), s = document.getElementById('sys-overlay');
  return !!((w && w.style.display === 'flex') || (s && s.classList.contains('open')));
}
function _wireOwnsKeys(e){
  if(!_lbToolOver()) return false;
  const k = e.key;
  if(k === 'Delete' || k === 'Backspace'){ e.preventDefault(); return true; }
  if(k === 'Tab' || k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') return true;
  if((e.ctrlKey || e.metaKey) && (k === 'd' || k === 'D')) return true;
  if(!e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(k)) return true;
  return false;
}
function _lbUNIsField(el){ return !!(el&&el.tagName&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable)); }
/* true while the user holds a control inside el: Chrome sends the first `input` of a range BEFORE it focuses it */
function _lbPanelBusy(el){ try{ return !!(el&&(el.contains(document.activeElement)||(_lbUN.down&&_lbUN.downEl&&el.contains(_lbUN.downEl))||el.querySelector('input:active,select:active,textarea:active'))); }catch(e){ return !!(el&&el.contains(document.activeElement)); } }
function _lbKeyNewShow(){
  if(document.querySelector('#dlg-overlay.show')) return;
  var qs=document.getElementById('qs-modal'); if(qs&&getComputedStyle(qs).display!=='none') return;
  if(typeof newShow==='function') newShow(); else if(typeof openQS==='function') openQS();
}
/* S5  Escape closes the top window first. Before: the Look Book window, the Pre-Export Check and (with the cursor outside it) Add Destination
       and Quick Setup ignored Escape; with a resolution list open over Quick Setup, Escape closed the whole wizard and left the list on screen;
       a picked layer stayed picked after Escape. The dialog, the small I/O windows, Advanced, Wire and I/O Patch keep their own Escape. */
function _lbShellEscape(e){
  if(e.key!=='Escape') return;
  if(document.querySelector('#dlg-overlay.show')) return;
  var shown=function(el){ return !!el&&getComputedStyle(el).display!=='none'; };
  var stop=function(){ e.preventDefault(); e.stopPropagation(); };
  if(typeof _activeSharedResMenu!=='undefined'&&_activeSharedResMenu&&typeof closeSharedResPicker==='function'){ closeSharedResPicker(); stop(); return; }
  var small=document.querySelectorAll('.sys-modal-overlay'); for(var i=0;i<small.length;i++){ if(shown(small[i])) return; }
  var vp=document.getElementById('validation-panel');
  if(shown(vp)){ vp.style.display='none'; var bd=document.getElementById('validation-backdrop'); if(bd) bd.style.display='none'; stop(); return; }
  if(shown(document.getElementById('pdf-export-modal'))&&typeof closePdfExportModal==='function'){ closePdfExportModal(); stop(); return; }
  var m=document.getElementById('modal');
  if(m&&m.classList.contains('show')){
    if(shown(document.getElementById('color-pop'))&&typeof closeColorPop==='function') closeColorPop(); else if(typeof closeModal==='function') closeModal();
    stop(); return;
  }
  if(shown(document.getElementById('qs-modal'))&&typeof closeQS==='function'){ closeQS(); stop(); return; }
  var t=e.target; if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')) return;
  if(typeof fsPresetId!=='undefined'&&fsPresetId) return;
  var wo=document.getElementById('wire-overlay'), so=document.getElementById('sys-overlay');
  if((wo&&wo.style.display==='flex')||(so&&so.classList.contains('open'))) return;
  if(document.getElementById('layer-panel')||document.getElementById('screen-panel')||document.getElementById('dsm-panel')) return;
  if(typeof selLayer!=='undefined'&&selLayer){
    var l=selLayer; selLayer=null;
    if(typeof updateLayerSelDOM==='function') updateLayerSelDOM(l.pid,l.sid,l.n,false);
  }
}
/* S6  Cmd / Ctrl + S works while the cursor is in a field (Help: "Global, Works Everywhere"): the field is committed, then the show saves.
       Before, the browser's own "save page" took the key. With Quick Setup or Add Destination open there is nothing to save yet. */
function _lbShellSaveKey(e){
  if(!(e.ctrlKey||e.metaKey)||e.altKey) return;
  if(e.key!=='s'&&e.key!=='S') return;
  var t=e.target; if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName||'')) return;
  e.preventDefault();
  if(document.querySelector('#dlg-overlay.show')) return;
  var qs=document.getElementById('qs-modal'), m=document.getElementById('modal');
  if((qs&&getComputedStyle(qs).display!=='none')||(m&&m.classList.contains('show'))) return;
  try{ t.blur(); }catch(err){}
  if(typeof saveProject==='function') saveProject(e);
}

/* exports-send patch r1 */
function _lbExportEsc(e){
  if(!e || e.key!=='Escape') return;
  const dlg=document.getElementById('dlg-overlay'); if(dlg && dlg.classList.contains('show')) return;   /* the app dialog answers its own Esc */
  const vp=document.getElementById('validation-panel');
  if(vp && getComputedStyle(vp).display!=='none'){
    vp.style.display='none'; const bd=document.getElementById('validation-backdrop'); if(bd) bd.style.display='none';
    e.preventDefault(); e.stopPropagation(); return;
  }
  const pm=document.getElementById('pdf-export-modal');
  if(pm && getComputedStyle(pm).display!=='none'){ closePdfExportModal(); e.preventDefault(); e.stopPropagation(); }
}
/* Cmd / Ctrl + S while typing in a field: Help lists it as working everywhere; before, the key fell through to the browser's own Save Page */
function _lbSaveKeyInField(e){
  if(!e || !(e.ctrlKey||e.metaKey) || (e.key!=='s' && e.key!=='S')) return;
  const t=e.target; if(!t || ['INPUT','TEXTAREA'].indexOf(t.tagName)<0) return;
  e.preventDefault(); e.stopPropagation();
  try{ t.blur(); }catch(err){}   /* commits the field the way clicking away does */
  saveProject(e);
}
function _lbBlurDown(e){
  _lbBlurBox=null; if(!e||e.button!==0) return;
  const a=document.activeElement, t=e.target; if(!a||a===document.body||!_lbEscIsText(a)||!t||!t.closest||a.contains(t)) return;
  if(t.closest('#wire-diagram,#fs-viewport,#canvas-area')) _lbBlurBox=a;
}
function _lbBlurNow(){ const a=_lbBlurPend; _lbBlurPend=null; if(a&&document.activeElement===a) a.blur(); }
function _lbBlurUp(){ const a=_lbBlurBox; _lbBlurBox=null; if(!a) return; _lbBlurPend=a; setTimeout(function(){ if(_lbBlurPend===a) _lbBlurNow(); },0); }
/* A key pressed after the press but before the box has gone (the press's own redraw can hold the page for a moment, and a key that
   waits then runs before the timer): the box goes first and the key goes to the page, as it would a moment later, never into the box
   (a quick click on a layer, then Delete, took a letter out of the box). Its listener is the first key listener on window (at
   _lbCalKeys), so no other listener sees the key in the box. */
function _lbBlurKey(e){
  const a=_lbBlurPend; if(!a||!e||e.target!==a||e.isComposing) return;
  _lbBlurNow(); if(document.activeElement===a) return;
  e.preventDefault(); e.stopImmediatePropagation();
  (document.body||document.documentElement).dispatchEvent(new KeyboardEvent('keydown',{ key: e.key, code: e.code, keyCode: e.keyCode, location: e.location, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true }));
}
function _fsEscProbe(e){
  const vis=function(el){ if(!el) return false; const cs=getComputedStyle(el); return cs.display!=='none'&&cs.visibility!=='hidden'&&el.getClientRects().length>0; };
  const ids=['dlg-overlay','modal','custom-modal','help-overlay','pdf-export-modal','validation-panel','color-pop','picker','res-warn-pop','qs-modal','wire-export-modal','adv-menu'];
  for(let i=0;i<ids.length;i++){ if(vis(document.getElementById(ids[i]))) return 'window'; }
  const pops=document.querySelectorAll('body > .pm, body > .sys-dd, body > .sys-modal-overlay, #screen-panel, #layer-panel, #dsm-panel');   /* 16lc-vpaux: a confirm window (the I/O Patch trash's, Remove Globally's) is open too */
  for(let i=0;i<pops.length;i++){ if(vis(pops[i])) return 'window'; }
  const t=e&&e.target; if(t&&t!==document.body&&t.tagName&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)) return 'field';
  return '';
}
function _fsEscBusy(e){ if(_fsEscSeen&&_fsEscSeen.ev===e) return !!_fsEscSeen.busy; return !!_fsEscProbe(e); }
