/* ═══ gui/bars.js ═══ top bar, bottom bar, switching between the tools, the Modifiers menu, zoom, tooltips, the autosave note ═══ */
/* the boxes of the toolbar that show the show's own name, date, venue and canvas size (engine/show.js, _showInfo). The only place, with
   start.js, that knows them: everybody else asks showInfo / setShowInfo */
var _LB_INFO_BOX={name:'show-name',date:'show-date',venue:'show-venue',w:'cv-w',h:'cv-h'};
function _lbInfoBox(k,v){ const e=document.getElementById(_LB_INFO_BOX[k]); if(e&&e.value!==v) e.value=v; }
function _lbInfoTake(){ Object.keys(_LB_INFO_BOX).forEach(function(k){ const e=document.getElementById(_LB_INFO_BOX[k]); if(e&&e.value!==showInfo(k)) setShowInfo(k,e.value); }); }   /* at the start, and once more when the page shows (start.js): what it came with, 1920 x 1080, or what the browser put back into the boxes */
/* whoever writes one of these boxes writes the show, as it always was: what stands in the box is what is saved and printed */
function _lbInfoLive(){ const V=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'); Object.keys(_LB_INFO_BOX).forEach(function(k){ const e=document.getElementById(_LB_INFO_BOX[k]); if(!e) return;
  Object.defineProperty(e,'value',{configurable:true,enumerable:true,get:function(){ return V.get.call(e); },set:function(v){ V.set.call(e,v); const now=V.get.call(e); if(now!==showInfo(k)) setShowInfo(k,now); }}); }); }
function _lbNameTyped(){ const e=document.getElementById(_LB_INFO_BOX.name); if(e) e.dispatchEvent(new Event('input',{bubbles:true})); }   /* the name set in Wire's Project Info counts as typed in the toolbar */
// ── Universal sliding thumb for segmented controls (2026-06-23) ──
// .lb-seg + .lp-mode-toggle slide like the 3-way tool-nav. A registry keyed by
// data-seg remembers each control's last active index, so a re-rendered control
// animates the thumb from its old position. A rAF-debounced MutationObserver
// re-mounts thumbs after ANY render path rebuilds a control.
var _segLastIdx={};
var _segMountQueued=false, _segRetry=0;

// Persistent top-bar machinery — tracks the active view, syncs the
// 3-way nav pill's highlight, and toggles the Exit button between
// active (closes the current overlay) and disabled (Video Presets is
// the home view; "exiting" would close the program). Keeping a single
// nav at a fixed screen coordinate is the muscle-memory win.
var _navThumbX=null, _navThumbDur=0;   /* 16ku-topbar: the duration of the slide the highlight is making, 0 = it snapped */
/* 16ku-topbar: the white follows the sliding highlight. Runs once, at the end of the task, so a switch that passes
   through Video Presets on its way (Wire to I/O Patch closes Wire first) never lights Video Presets; the fade takes the
   duration the last slide took, and snaps when the slide snapped. */
var _lbNavLitQ=false, _lbNavLitT=null;

// ── Advanced Dropdown — wired 2026-06-02. ─────────────────────────────
// v1 ships AOI master visibility toggle. Designed to grow additively:
// Free Position / Blend Zones / Dead Space can join as more menu items.
const _ADV_KEY = 'lookbook_adv_settings';
/* Advanced menu -> Fit Canvas. On the Advanced page it fits the open preset; from a Simple tile's Advanced button that
   tile's preset; from the status-bar Advanced button every preset. */
function fitCanvasFromMenu(){
  let pid=(typeof fsPresetId!=='undefined'&&fsPresetId)?fsPresetId:null;
  if(!pid){ const b=document.querySelector('.preset-row .menu-open'); const row=b&&b.closest('.preset-row[data-pid]'); if(row) pid=row.dataset.pid; }
  closeAdvancedMenu();
  if(!fitCanvasTrim(pid)) showAlert({variant:'info',title:'Canvas already fits',message:'The top-left destination already sits at 0,0, so there is nothing to trim.'});
}

/* 16ku-topbar-fix: the 16ks Canvas boxes have fixed widths (62 / 56 px) and 12 px of padding each side. A number longer
   than that leaves room for first gives up the box's right padding (to 4), then its left one (to 4), so the read-out
   never shows a cut number. The number is measured in the box's own font (a padding change would be read mid-fade),
   only when it changes (the last value measured is kept on the element, not in the DOM); a box hidden by the
   narrow-window step is measured at the first render after it shows again. Display only: the value is never touched. */
function _lbCvFit(el){
  if(!el||el._lbFit===el.value) return;
  if(el.checkVisibility&&!el.checkVisibility()) return;   /* hidden (the phone, the narrow-window step): style only, no layout read */
  var cs=getComputedStyle(el); if(cs.display==='none'||!el.clientWidth) return;
  var c=_lbCvFit.c||(_lbCvFit.c=document.createElement('canvas').getContext('2d'));
  c.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
  var tw=c.measureText(String(el.value)).width, room=el.clientWidth;   /* the inside of the box, padding included */
  el.classList.toggle('lb-cv-long', tw>room-24+0.5);
  el.classList.toggle('lb-cv-longer', tw>room-16+0.5);
  el._lbFit=el.value;
}
function renderStats(){
  const cvwEl=document.getElementById('cv-w');
  const cvhEl=document.getElementById('cv-h');
  const dispW=parseInt(showInfo('w'))||1920;
  const dispH=parseInt(showInfo('h'))||1080;
  _lbCvFit(cvwEl); _lbCvFit(cvhEl);   /* 16ku-topbar-fix */
  document.getElementById('cv-lbl').textContent=`${dispW} × ${dispH} px`;
  /* 16kt: the top bar's CANVAS label always carries the exact size, so the number a narrow bar has dropped
     (the width first, then the height) is one hover away. Display only, nothing here feeds an export. */
  (function(){
    const el=document.getElementById('cv-grp-hdr'); if(!el) return;
    const t='Canvas '+dispW+' \u00d7 '+dispH+', calculated from the destinations'+(_bdDrawn?', backdrops left out (they take no video)':'');
    if(el.dataset.tip!==undefined){   /* the pointer is on it: the app tooltip has parked the title in data-tip */
      el.dataset.tip=t;
      const lt=document.getElementById('lb-tip'); if(lt&&lt.classList.contains('on')) lt.textContent=t;
    } else el.setAttribute('title',t);
  })();
  const bbP=document.getElementById('bb-presets');
  const bbS=document.getElementById('bb-screens');
  const bbD=document.getElementById('bb-dsms');
  if(bbP) bbP.textContent=presets.length;
  if(bbS) bbS.textContent=_bdNoBd(screens).length;   /* 16kx-r3 (J, K): a backdrop is no destination here */
  const activeDsmCount=dsms.filter(d=>presets.some(p=>getDSMOn(p.id,d.id))).length;
  if(bbD) bbD.textContent=activeDsmCount;
  // Outputs = physical destinations + active DSMs (both are switcher outputs).
  const bbOut=document.getElementById('bb-outputs');
  if(bbOut) bbOut.textContent=_bdNoBd(screens).length+activeDsmCount;   /* 16kx-backdrop: not an output */
  // Layers cell = busiest-single-preset layer count. This is the number
  // that needs to fit a per-scene hardware budget — total-across-the-show
  // isn't a meaningful figure for anything (hardware budgets are
  // per-scene, not lifetime).
  const bbL=document.getElementById('bb-layers');
  if(bbL){
    let maxPerPreset=0;
    presets.forEach(p=>{
      let pCount=0;
      screens.forEach(s=>{
        getLayerNums(p.id).forEach(n=>{ if(getL(p.id,s.id,n)) pCount++; }); // progressive: count all visible layers
      });
      if(pCount>maxPerPreset) maxPerPreset=pCount;
    });
    bbL.textContent=String(maxPerPreset);
  }
  const bbPx=document.getElementById('bb-pixels');
  if(bbPx){
    const totalPx=_bdNoBd(screens).reduce((sum,s)=>sum+parseInt(s.w)*parseInt(s.h),0);
    bbPx.textContent=(totalPx/1000000).toFixed(2)+'MP';
  }
  const bbSel=document.getElementById('bb-sel');
  if(bbSel){
    if(sel){
      const ps=presets.find(x=>x.id===sel.pid);
      const sc=screens.find(x=>x.id===sel.sid);
      bbSel.textContent=ps&&sc?`${ps.code} · ${sc.name} · ${_bdIs(sc)?'BACKDROP '+_bdSizeTxt(sc):sc.w+'×'+sc.h}`:'—';
      bbSel.style.opacity='1';
      bbSel.style.color='var(--n-cyan)';
    } else {
      bbSel.textContent='—';
      bbSel.style.opacity='.4';
      bbSel.style.color='var(--text3)';
    }
  }
}

/* 16kt-canvas-draft (decision 22): the Canvas W / H boxes are read-only; their 'input' listeners are gone. syncCanvasSize fills them on every draw. */
/* 16kt-canvas-draft-fix (defect 2): a press on the Canvas group lets go of the picked destination or layer, as a press on the canvas
   background does (canvasBgClick), so the key that follows (Backspace, Delete, an arrow) has nothing to act on. The read-out used to
   take the cursor and swallow that key. No undo step, nothing in the show changes. */
function _lbCanvasGroupPress(){
  try{
    if(typeof hideMoveSymbol==='function') hideMoveSymbol();
    var hadSel=!!sel; doSelect(null,null);
    if(selLayer){ selLayer=null; scheduleRender(); if(typeof _tableSyncLayerSel==='function') _tableSyncLayerSel(); }
    else if(hadSel){ renderCanvas(); renderTable(); }
  }catch(e){}
}
function _segOne(grp, btnSel, activeCls){
  var btns=[].slice.call(grp.querySelectorAll(btnSel));
  if(!btns.length) return;
  var newIdx=0;
  for(var i=0;i<btns.length;i++){ if(btns[i].classList.contains(activeCls)){ newIdx=i; break; } }
  var thumb=grp.querySelector('.seg-thumb');
  var fresh=!thumb;
  if(fresh){ thumb=document.createElement('div'); thumb.className='seg-thumb'; thumb.setAttribute('aria-hidden','true'); grp.insertBefore(thumb, grp.firstChild); }
  var key=grp.getAttribute('data-seg');
  var oldIdx=(key && (key in _segLastIdx)) ? _segLastIdx[key] : newIdx;
  function place(idx, animate){
    var b=btns[idx]; if(!b || !b.offsetWidth) return false;   // hidden/unlaid-out → leave .on pill as fallback
    thumb.style.transition=animate ? 'transform .3s var(--ss-ease), width .3s var(--ss-ease)' : 'none';
    thumb.style.width=b.offsetWidth+'px'; thumb.style.height=b.offsetHeight+'px';
    thumb.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)'; thumb.style.opacity='1';
    grp.classList.add('seg-on');   // only now hide the active button's own pill
    return true;
  }
  if(fresh){
    if(oldIdx!==newIdx && btns[oldIdx] && place(oldIdx,false)){ void thumb.offsetWidth; requestAnimationFrame(function(){ place(newIdx,true); }); }
    else { place(newIdx,false); }
  } else if(oldIdx!==newIdx){
    place(newIdx,true);   // in-place toggle (no re-render) → animate
  } else if(!grp.classList.contains('seg-on')){
    place(newIdx,false);  // thumb exists but never positioned (mounted while hidden) → position now
  }
  if(key) _segLastIdx[key]=newIdx;
}
function _mountSegThumbs(scope){
  scope=scope||document; var pending=0;
  var a=scope.querySelectorAll('.lb-seg'); for(var i=0;i<a.length;i++){ _segOne(a[i],'.lb-seg-btn','on'); if(!a[i].classList.contains('seg-on') && a[i].offsetParent) pending++; }
  var b=scope.querySelectorAll('.lp-mode-toggle'); for(var j=0;j<b.length;j++){ _segOne(b[j],'.lp-mode-btn','active'); if(!b[j].classList.contains('seg-on') && b[j].offsetParent) pending++; }
  return pending;   // controls that are visible but couldn't position yet (layout settling)
}
function _segScheduleMount(){
  if(_segMountQueued) return; _segMountQueued=true;
  requestAnimationFrame(function(){
    _segMountQueued=false;
    var pending=_mountSegThumbs(document);
    if(pending>0 && _segRetry<6){ _segRetry++; _segScheduleMount(); }   // retry a few frames while layout settles
    else { _segRetry=0; }
  });
}
/* ══ end 16lc-vpaux block ══ */
/* ══ 16lo-delwin (the sources rules, Omar 2026-10-17: "provide the option when someone tried to delete a source file Video Preset, I.O
   patch, wire just make a check box option like in the look book option so the user pick which place the source goes away from. same
   rule applys for destination and aux but not MV, MV it delete that from everywhere"; "Only the page you're on"; "Video Presets =
   everywhere"; "grey for the delete window"; "use the same template to answer this question on all sections"; SPEC rules 8-10).
   Every trash of a source, destination or AUX card (the I/O Patch, Wire's list, Video Presets > Advanced), the Video Presets table's
   ✕, Destination Properties' and AUX Properties' Remove and the three Remove lists ask in ONE grey window: Everywhere, Video Presets,
   I/O Patch, Wire. The page the trash is on is ticked when it opens; for a destination or an AUX, Video Presets is everywhere
   (ticking it ticks the other two). One Undo step.
   - Video Presets: a source leaves every preset's layers, backgrounds and AUX boxes and the library (a file: as the Video tab's trash,
     Undo brings it back; the app keeps its copy, 16ma-sealed); the I/O Patch keeps it as an I/O-only source unless it is ticked too.
     A destination / AUX leaves the show (the canvas, every preset, the I/O Patch with its page-1 row, every Wire drawing).
   - I/O Patch: off the patch (ioOff on its sources[] entry / on the destination / AUX): no card, no I/O Excel row, no Look Book
     I/O row, no page-1 row; it keeps its number and "+ Add" on the I/O Patch lists it to put it back (16lo-addback).
   - Wire: its tiles and their cables leave every Wire drawing (Simple: off the drawing as its ×; Advanced: every page); its card
     stays in Wire's list to drag back.
   - Everywhere: it leaves the show; the numbers after it move up one (16lo-srcorder). Nothing is left behind as a NOT IN THE SHOW
     row (the full test's #17). Desktop only: the phone keeps its ways (frozen). ══ */
function _lbDelPage(){   /* the page the user is on */
  const w=document.getElementById('wire-overlay'); if(w&&w.style.display==='flex') return 'wire';
  const io=document.getElementById('sys-overlay'); if(io&&io.classList.contains('open')) return 'io';
  return 'vp';
}
/* ── 16lq-ptabs (#16, "you should be able to type anything if its to long it break into two row and if that not enough when you hover
   over the tile it should pop up below it with the full name like any file would do in general"): an I/O Patch Advanced page tab's
   name wraps to two lines inside the tab, its copy and close buttons stay in it; a name longer than two lines ends in … and pops up
   in full under the tab on hover (or keyboard focus). ── */
function _lbqTabTip(el){
  let tip=document.getElementById('io-ptab-tip');
  const tab=(el&&el.closest)?el.closest('#io-page-tabs .io-ptab,#wire-page-tabs .io-ptab'):null, nm=tab?tab.querySelector('.io-ptab-nm'):null;   /* 16lr-wirebar */
  if(!nm||nm.scrollHeight<=nm.clientHeight+1){ if(tip) tip.remove(); return; }   /* it fits: no pop-up */
  if(!tip){ tip=document.createElement('div'); tip.id='io-ptab-tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); }
  tip.textContent=tab.dataset.full||nm.textContent;
  const r=tab.getBoundingClientRect(), _z=_menuZoom(tip);   /* 16lr-menuzoom */
  tip.style.top=_menuPx(r.bottom+4,_z); tip.style.left=_menuPx(Math.max(8,Math.min(window.innerWidth-tip.offsetWidth*_z-8,r.left)),_z);
}
/* ── 16lr-wirebar (#23, Omar: "23 yes"): the Wire page bar keeps zoom / Fit, Reset Layout and Export whole at any page count; only
   the page tabs give way and scroll (the stylesheet rule). The mouse wheel scrolls a page-tab strip that is too long sideways (it
   took a sideways wheel only). Wire's tabs get the I/O Patch tab's two-line name and its pop-up (16lq-ptabs, one tab look, 16ho). ── */
function _lbrTabWheel(e){
  if(e.ctrlKey||e.metaKey) return;
  const strip=e.currentTarget; if(!strip||strip.scrollWidth<=strip.clientWidth+1) return;
  const dy=(Math.abs(e.deltaY)>Math.abs(e.deltaX))?e.deltaY:0; if(!dy) return;
  strip.scrollLeft+=dy*(e.deltaMode===1?16:(e.deltaMode===2?strip.clientWidth:1));
  e.preventDefault();
}

/* another show is open: each of its pages starts at the top, as in a window just opened. The browser keeps the place of a page that is not shown, so such a page is laid out for a
   moment, unseen, and put back as it was */
function pagesToTop(){
  const put=[];
  ['canvas-area','table-scroll','fs-source-list','fs-preset-list','fs-toolbar','sys-overlay','wire-sources-panel','wire-details','wire-title-block'].forEach(function(id){
    const e=document.getElementById(id); if(!e) return;
    for(let x=e;x&&x!==document.body;x=x.parentElement) if(getComputedStyle(x).display==='none'){ put.push([x,x.style.display,x.style.visibility]); x.style.visibility='hidden'; x.style.display='block'; }
    e.scrollTop=0; e.scrollLeft=0;
  });
  put.reverse().forEach(function(q){ q[0].style.display=q[1]; q[0].style.visibility=q[2]; });
}
function openSystem(){
  const overlay=document.getElementById('sys-overlay');
  if(!overlay) return;
  // Make I/O Patch peer to Wire — opening it closes Wire Mode (and any
  // other overlay) so the three tools never stack.
  if(typeof closeWireMode === 'function') closeWireMode();
  if(typeof fsPresetId!=='undefined'&&fsPresetId!==null&&typeof closeFullscreen==='function') closeFullscreen();   // 16ht
  overlay.classList.add('open');
  document.body.style.overflow='hidden';
  _sysRender();
  _topbarSetActiveView('patch');
}

// "Video Presets" tab — the Video Presets view IS Video Presets. There's no
// separate overlay; we just close whatever overlay is currently open so
// the Video Presets canvas/table comes back into view. Mirrors closeSystem/
// closeWireMode so the three Tools buttons feel like peer tabs.
function openVideoPresets(){
  if(typeof closeWireMode === 'function') closeWireMode();
  if(typeof closeSystem === 'function') closeSystem();
  _topbarSetActiveView('vp');
}
function _topbarMoveNavThumb(){
  var grp=document.querySelector('.wire-nav-pillgroup'); if(!grp) return;
  var thumb=grp.querySelector('.wire-nav-thumb');
  var active=grp.querySelector('.wire-nav-btn.wire-nav-active');
  if(!thumb||!active||!active.offsetWidth){ _navThumbDur=0; return; }
  var first=!thumb.style.width;            // first placement: no slide-from-zero
  var newX=active.offsetLeft;
  var dist=(_navThumbX===null)?0:Math.abs(newX-_navThumbX);
  var dur=Math.min(0.35, 0.2+dist*0.00075);   // distance-scaled, capped at --ss-dur-slow (350ms)
  if(first) thumb.style.transition='none';
  else thumb.style.transition='transform '+dur+'s var(--ss-ease), width '+dur+'s var(--ss-ease)';
  thumb.style.width=active.offsetWidth+'px';
  thumb.style.height=active.offsetHeight+'px';
  thumb.style.transform='translate('+newX+'px,'+active.offsetTop+'px)';
  thumb.style.opacity='1';
  if(first){ void thumb.offsetWidth; thumb.style.transition=''; }
  if(first||dist) _navThumbDur=first?0:dur;   /* the same target again (Video Presets is set twice on the way home) does not restart the slide in flight: it keeps its duration */
  _navThumbX=newX;
}
function _lbNavLitSoon(){
  if(_lbNavLitQ) return; _lbNavLitQ=true;
  Promise.resolve().then(function(){
    _lbNavLitQ=false;
    var grp=document.querySelector('.wire-nav-pillgroup'); if(!grp) return;
    var d=_navThumbDur||0;
    grp.style.setProperty('--lb-nav-dur', d+'s'); grp.classList.add('lb-nav-sliding');
    grp.querySelectorAll('.wire-nav-btn').forEach(function(b){ b.classList.toggle('lb-nav-lit', b.classList.contains('wire-nav-active')); });
    if(d>0) _lbNavOneClock(grp);   /* 16ku-topbar-fix */
    clearTimeout(_lbNavLitT); _lbNavLitT=setTimeout(function(){ grp.classList.remove('lb-nav-sliding'); }, Math.round(d*1000)+80);
  });
}
/* 16ku-topbar-fix: ONE clock for the slide. The highlight's move (its transform) runs on the compositor and starts on the
   frame the switch is made; its width and the two colour fades run in the page, and when a second tool is picked
   while the highlight is still sliding Chromium started them 50-70 ms after the move, so the white landed that long
   after the highlight. Once the move has its start time, the highlight's width and the colour fades are given the
   same one: the new tool turns white as the highlight lands, the old one greys as it leaves. */
function _lbNavOneClock(grp){
  var th=grp.querySelector('.wire-nav-thumb'); if(!th||typeof th.getAnimations!=='function') return;
  var mv=th.getAnimations().filter(function(a){ return a.transitionProperty==='transform'; })[0]; if(!mv) return;
  mv.ready.then(function(){
    var t=mv.startTime; if(t===null||t===undefined) return;
    [th].concat([].slice.call(grp.querySelectorAll('.wire-nav-btn'))).forEach(function(el){
      el.getAnimations().forEach(function(a){
        if(a===mv || a.playState==='finished' || !(a.transitionProperty==='color' || (el===th && a.transitionProperty==='width'))) return;
        if(a.startTime===null || a.startTime>t) a.startTime=t;   /* only what this switch started: a fade still running from the switch before keeps its own clock */
      });
    });
  }).catch(function(){});
}
function _topbarSetActiveView(view){
  if(typeof _lsGhostEnd==='function') _lsGhostEnd();   /* 16ks: Wire / I/O Patch opened or closed = the page is left */
  if(typeof _wayNoteClear==='function') _wayNoteClear();   /* 16kt-note */
  // 16fm: the toolbar can wrap AFTER the load-time measure (e.g. a restored draft widens
  // HISTORY & PRESETS), which parked the Wire/I/O Patch strip 26px under the nav row.
  // Re-measure on every view switch so --toolbar-h matches the toolbar the user sees.
  if(typeof _topbarMeasureHeight==='function') _topbarMeasureHeight();
  const wire = document.getElementById('topbar-nav-wire');
  const vp   = document.getElementById('topbar-nav-vp');
  const iop  = document.getElementById('topbar-nav-iop');
  const exit = document.getElementById('topbar-exit');
  const info = document.getElementById('topbar-view-info');
  if(wire) wire.classList.toggle('wire-nav-active', view === 'wire');
  if(vp)   vp.classList.toggle('wire-nav-active', view === 'vp');
  if(iop)  iop.classList.toggle('wire-nav-active', view === 'patch');
  document.body.classList.toggle('lb-page-open', view === 'wire' || view === 'patch');   /* shell-toolbar: lets the Add Destination window stack above the open page */
  _topbarMoveNavThumb();
  _lbNavLitSoon();   /* 16ku-topbar */
  if(exit){
    const disabled = view === 'vp';
    exit.classList.toggle('topbar-exit-disabled', disabled);
    exit.dataset.activeView = view;
    exit.setAttribute('title', disabled
      ? 'Exit, disabled on Video Presets (it is the home view)'
      : (view === 'wire' ? 'Exit Wire Mode back to Video Presets' : 'Close I/O Patch back to Video Presets'));
  }
  // View-info: icon + name + description, swapped per view so the user
  // can read at a glance which page they're on. SVG icons match the
  // ones used in the nav pill (visual cohesion).
  if(info){
    const VIEWS = {
      vp: {
        icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2" ry="2"/><polygon points="10 9 15 11 10 13" fill="currentColor" stroke="none"/></svg>',
        name: 'Video Presets',
        desc: 'Canvas, presets, and layer assignments'
      },
      wire: {
        icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="11.49"/></svg>',
        name: 'Wire Mode',
        desc: 'Signal flow diagram: Simple draws the show, Advanced is your own drawing'
      },
      patch: {
        icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="6" y1="8" x2="10" y2="8"/><line x1="6" y1="12" x2="14" y2="12"/></svg>',
        name: 'I/O Patch',
        desc: 'I/O inventory, sources & destinations'
      }
    };
    const data = VIEWS[view] || VIEWS.vp;
    info.innerHTML = '<span class="view-info-icon">' + data.icon + '</span>'
                   + '<span class="view-info-name">' + data.name + '</span>'
                   + '<span class="view-info-sep">·</span>'
                   + '<span class="view-info-desc">' + data.desc + '</span>';
  }
}

function _topbarExitClick(){
  const exit = document.getElementById('topbar-exit');
  if(!exit || exit.classList.contains('topbar-exit-disabled')) return;
  const view = exit.dataset.activeView;
  if(view === 'wire' && typeof closeWireMode === 'function') closeWireMode();
  else if(view === 'patch' && typeof closeSystem === 'function') closeSystem();
}

// Measure the toolbar's actual rendered height and publish it as
// --toolbar-h so the wire-overlay and sys-overlay can position
// themselves immediately below it. Re-measures on resize so the layout
// stays correct when the toolbar wraps.
function _topbarMeasureHeight(){
  const tb = document.getElementById('toolbar');
  if(!tb) return;
  document.documentElement.style.setProperty('--toolbar-h', tb.offsetHeight + 'px');
}

// Safe top-edge for floating popups (layer panel, screen panel, DSM
// panel, resolution-warning, color picker). Sits just below the
// persistent two-row toolbar so popups never get tucked behind it.
// Falls back to 100 px if the toolbar isn't found.
function _topbarSafeTop(){
  const tb = document.getElementById('toolbar');
  if(!tb) return 100;
  return Math.ceil(tb.getBoundingClientRect().bottom) + 8;
}
function _lbToolbarWatch(){
  const tb = document.getElementById('toolbar'); if(!tb || tb._lbWatch || typeof ResizeObserver === 'undefined') return;
  tb._lbWatch = new ResizeObserver(function(){ _topbarMeasureHeight(); }); tb._lbWatch.observe(tb);
}
function closeSystem(){
  const overlay=document.getElementById('sys-overlay');
  if(!overlay) return;
  const wasOpen = overlay.classList.contains('open');
  overlay.classList.remove('open');
  document.body.style.overflow='';
  // If I/O Patch was the active view, falling back lands on VP.
  if(wasOpen){
    const wireOv = document.getElementById('wire-overlay');
    const wireOpen = wireOv && wireOv.style.display === 'flex';
    if(!wireOpen){ _topbarSetActiveView('vp'); if(typeof scheduleRender==='function') scheduleRender(); }   /* 16lw-cardcol: back on Video Presets, its canvas draws the cards' colours as they are now */
  }
}
// 16iv (Omar): the × on the active tab closes the page (double-click still renames). A page with content asks first; undo brings it back.
// 16jf (Omar): copy a page — the same tiles, routers, devices and wires on a fresh page named
// "<name> copy". The spare page at the end takes the copy (a new one is added when it is in use).
function _pageCopyBtnHTML(js){
  return '<span onclick="event.stopPropagation();' + js + '" title="Copy this page to a new page" style="cursor:pointer;display:inline-flex;align-items:center;margin-left:6px"><svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></span>';
}

// Page tabs \u2014 only render in Advanced view. The bar sits in a framed
// "Advanced-only zone" between the Simple/Advanced tabs and the column
// headers, marked by a thin cyan accent line so it reads as a distinct
// section. Tabs use the same pill idiom as Simple/Advanced. Click a tab
// to switch; double-click (or click the small pencil on the active tab)
// to rename inline. The framed strip also reserves room for future
// Advanced-only controls (e.g. duplicate page, snap-to-grid).
// 16ho: ONE page-tab look for Wire and the I/O Patch (Omar: the patch tabs must match Wire)
/* 16lc-picsize (Y2) (Omar 2026-10-02, "get rid of the cyan color", his picture of the page tabs with "1 TEST FILE" in cyan): the open
   tab's number, name, copy and x read WHITE on its lifted pill (no cyan in its words or its inset line), the other tabs GREY, the grey
   the top toolbar's idle tools read (--ss-t3, 16ku); the open tab is found by its pill (--sk-pill1), no longer by its cyan */
function _pageTabStyle(isActive){ return 'padding:0 14px;height:26px;font-size:10px;font-weight:700;letter-spacing:.10em;text-transform:uppercase;cursor:pointer;font-family:inherit;border:none;background:' + (isActive ? 'linear-gradient(180deg,var(--sk-pill1),var(--sk-pill2))' : 'transparent') + ';color:' + (isActive ? '#fff' : 'var(--ss-t3)') + ';box-shadow:' + (isActive ? '0 1px 3px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.05)' : 'none') + ';transition:all .18s;display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:4px'; }

function _showAutoSaveIndicator(failed,label){
  if(!failed && !label) return;   // 16hj: a routine autosave runs silently, no corner pill (Omar); failures and labelled progress (Saved / Preparing files) still show
  let el=document.getElementById('bb-autosave');
  if(!el){
    el=document.createElement('div');
    el.id='bb-autosave';
    el.style.cssText='position:fixed;right:14px;bottom:34px;z-index:900;font-size:10px;font-weight:700;letter-spacing:.06em;padding:4px 10px;border-radius:4px;pointer-events:none;opacity:0;transition:opacity .4s;font-family:var(--font-mono,monospace)';
    document.body.appendChild(el);
  }
  if(failed){
    el.textContent='AUTO-SAVE FAILED, SAVE YOUR FILE';
    el.style.background='rgba(60,10,14,.92)'; el.style.color='#ff8a94'; el.style.border='1px solid rgba(255,77,90,.5)';
  } else {
    el.textContent=label||'Auto-saved';
    el.style.background='rgba(10,20,28,.9)'; el.style.color='#7dd8ef'; el.style.border='1px solid rgba(78,195,224,.3)';
  }
  el.style.opacity='1';
  clearTimeout(el._hideT);
  el._hideT=setTimeout(()=>{el.style.opacity='0';},failed?6000:2500);
}
function _syncUndoButtons(cur){
  const u=document.getElementById('tb-undo');
  const r=document.getElementById('tb-redo');
  /* 16ks: lit only when a press will do something, i.e. a step differs from the show as it stands. cur = the current
     snapshot when the caller has it; true = a step was recorded this instant, BEFORE its action has changed anything:
     light Undo as before, the exact answer follows once the action has settled (_lbUndoTidy). */
  if(cur===true){ if(u)u.style.opacity=_undoStack.length?'1':'.35'; if(r)r.style.opacity=_redoStack.length?'1':'.35'; return; }
  if(typeof cur!=='string'){ cur=null; if(_undoStack.length||_redoStack.length){ try{ cur=_snapshot(); }catch(e){} } }
  const can=function(st){ for(let i=st.length-1;i>=0;i--){ if(!_lbSameShow(st[i],cur)) return true; } return false; };
  if(u)u.style.opacity=can(_undoStack)?'1':'.35';
  if(r)r.style.opacity=can(_redoStack)?'1':'.35';
}
function _lbUNPages(){ var w=document.getElementById('wire-overlay'), s=document.getElementById('sys-overlay'); return ((w&&w.style.display==='flex')?'W':'-')+((s&&s.classList.contains('open'))?'S':'-')+((typeof fsPresetId!=='undefined'&&fsPresetId)?'F':'-'); }
function _updateDirtyIndicator(){
  const el=document.getElementById('tb-dirty');
  if(el){ el.style.display='none'; const b=el.closest('button'); if(b) b.classList.toggle('save-dirty', !!_isDirty); }
}
function _wayPageUp(){
  const w=document.getElementById('wire-overlay'), s=document.getElementById('sys-overlay');
  return !!((w&&w.style.display==='flex')||(s&&s.classList.contains('open')));
}
/* W1 / W3: what the app shows after + Preset. Advanced: open it and show its card. Wire / I/O Patch: the note.
   Simple: nothing new, the tile is already on screen. */
function _wayAfterAdd(){
  const p=presets[presets.length-1]; if(!p) return;
  if(typeof fsPresetId!=='undefined'&&fsPresetId){
    if(typeof fsSwitchPreset==='function') fsSwitchPreset(p.id);
    _wayCardIntoView(p.id);
    return;
  }
  if(_wayPageUp()) _wayNote(p.code+' added');
}

function _advLoad(){
  try { return JSON.parse(localStorage.getItem(_ADV_KEY) || '{}'); }
  catch(e){ return {}; }
}
function _advSave(obj){
  try { localStorage.setItem(_ADV_KEY, JSON.stringify(obj)); }
  catch(e){}
}

function toggleAdvancedMenu(ev){
  if(ev && ev.stopPropagation) ev.stopPropagation();
  // 2026-06-02: anchor menu below whichever button was clicked
  // (top toolbar Advanced OR per-preset Advanced). Fall back to
  // #tb-adv if called without an event (programmatic open).
  const btn = (ev && ev.currentTarget) || document.getElementById('tb-adv');
  if(!btn) return;   /* 16kq: the status-bar button is gone (it is the Educator placeholder now); the menu opens from a preset tile only */
  const menu = document.getElementById('adv-menu');
  if(!menu || !btn) return;
  if(menu.classList.contains('open')){
    menu.classList.remove('open');
    _advClearToggles();
    return;
  }
  menu.classList.add('open');
  _advClearToggles(); btn.classList.add('menu-open');   // 16go: the ▼ flips while the menu is open
  // 16gs: from the preset row the body is cut to the button's width (like the I/O menus); the status-bar button has
  // no box of its own and sits at the screen edge, so there the body keeps its natural width.
  if(btn.id==='tb-adv'){ delete menu.dataset.fit; menu.style.width=''; menu.style.minWidth=''; }
  else {   /* 16lu-modmenu (Omar 2026-10-30, #27: "the modifer words opened correctly but the background they are in did not"):
       the body is the button's width only when its words fit in it. On Video Presets > Advanced the preset row's button is the gear
       alone at Default and Large UI Size (55 / 63 px) and the words wrapped in a body that narrow (v0.8.7 too): there the body keeps
       its own width, never narrower than the button. */
    delete menu.dataset.fit; menu.style.width=''; menu.style.minWidth='0';
    const _mz=_menuZoom(menu), _bw=btn.getBoundingClientRect().width/_mz;
    if(menu.offsetWidth<=_bw+0.5) menu.dataset.fit='header'; else menu.style.minWidth=Math.round(_bw)+'px';
  }
  _menuPlace(menu, btn.getBoundingClientRect(), btn);   // 16gp: body hangs off the button — below, or above from the status bar
  _advReflectMenu();
}
function closeAdvancedMenu(){
  const menu = document.getElementById('adv-menu');
  if(menu) menu.classList.remove('open');
  _advClearToggles();
}
function _advClearToggles(){ document.querySelectorAll('.menu-open').forEach(b=>b.classList.remove('menu-open','menu-above')); }

function toggleAdvFeature(feature){
  // 2026-06-02: default-OFF for all features. AOI/Blend/Dead use
  // 'hide' classes (body class on by default, removed when shown).
  // Free Position uses an 'enable' class (no class by default, added
  // when shown).
  const s = _advCur();   /* 16lh-mods: what this window shows (the phone: the stored value, as before); kept for the next launch */
  const wasShown = s[feature] === 'shown';
  const nowShown = !wasShown;
  if(nowShown) s[feature] = 'shown';
  else delete s[feature];
  _advSave(s);
  if(feature === 'aoi')     document.body.classList.toggle('adv-hide-aoi',   !nowShown);
  if(feature === 'aoi'){ aoiSwitchSet(nowShown); if(typeof scheduleRender === 'function') scheduleRender(); if(document.getElementById('layer-panel')&&typeof closeLayerPanel==='function') closeLayerPanel(); if(typeof fsPresetId!=='undefined'&&fsPresetId&&typeof renderFullscreen==='function') renderFullscreen(); }   /* 16mg-aoioff: off means off: the layers move; an open layer popup closes (it counts its frame when it opens), the Advanced panel is rebuilt */
  if(feature === 'blend')   document.body.classList.toggle('adv-hide-blend', !nowShown);
  if(feature === 'dead')    document.body.classList.toggle('adv-hide-dead',  !nowShown);
  if(feature === 'freePos') document.body.classList.toggle('adv-free-position', nowShown);
  if(feature === 'led')     document.body.classList.toggle('adv-led', nowShown);   /* 16mf-led: with it on, a click on a destination opens its LED window (the tile picture itself is show data and shows either way) */
  // Free Position: when turning OFF, PRESERVE p.positions in memory
  // and just trigger a re-render. Custom positions (whether set here
  // or in Engineer Mode) survive. Toggling back ON shows them again.
  // To explicitly reset to strip layout, use Engineer Mode's reset.
  if(feature === 'freePos'){
    if(typeof render === 'function') scheduleRender();
  }
  _advReflectMenu();
  _advReflectBtn();
  // 2026-06-02: auto-close the menu after a selection, matching the
  // rest of the app's menu UX (click-elsewhere/Esc/select all close).
  closeAdvancedMenu();
}

function _advReflectMenu(){
  const s = _advCur();   /* 16lh-mods */
  document.querySelectorAll('.adv-item[data-adv]').forEach(item => {
    const f = item.dataset.adv;
    const on = s[f] === 'shown';
    item.classList.toggle('on', on);
    const chk = item.querySelector('.chk');
    if(chk) chk.textContent = on ? '✓' : '';
  });
}
function _advReflectBtn(){
  // Dot signals when ANY advanced feature is actively shown.
  // All features default OFF — dot only lights when user opts in.
  const s = _advCur();   /* 16lh-mods */
  const anyActive = (s.aoi === 'shown') || (s.blend === 'shown') || (s.dead === 'shown') || (s.freePos === 'shown') || (s.led === 'shown');   /* 16mf-led */
  const btn = document.getElementById('tb-adv');
  if(btn) btn.classList.toggle('has-active', anyActive);
}

/* ══ 16lh-mods (r16lp F2, Omar 2026-10-08: "Remember all Modifiers", every switch "stays the way you left it") ══
   AOI Overlays, Blend Zones, Dead Space and Free Position are remembered on this computer (localStorage _ADV_KEY, written by every
   flip since 2026-06-02) and put back when the app starts: a page load is an app launch, and every desktop window (New, Open, a
   recent, an example) is a page load. New Show and opening a show leave them as they are. They are still NOT in the show file, never
   an Undo step and never the Save light. This replaces, on the desktop, the 2026-06-02 rule "a fresh start every time the app
   launches". The menu ticks and a flip read what this window shows (its body classes); a switch flipped in another window of the app
   (the desktop windows share one localStorage) is applied here too, so every open window and the next launch agree. The phone
   (is-mobile, frozen) keeps the 2026-06-02 rule exactly as before: all off at every load and on New Show, the stored value cleared,
   its menu reading the stored value. ══ */
/* what this window shows, in the stored form ({aoi:'shown', ...}) */
function _advNow(){
  var c=document.body?document.body.classList:null, s={}; if(!c) return s;
  if(!c.contains('adv-hide-aoi')) s.aoi='shown';
  if(!c.contains('adv-hide-blend')) s.blend='shown';
  if(!c.contains('adv-hide-dead')) s.dead='shown';
  if(c.contains('adv-free-position')) s.freePos='shown';
  if(c.contains('adv-led')) s.led='shown';   /* 16mf-led */
  return s;
}
/* 16mf-led: is the LED switch on in this window? (read by the destination click; the Engine never asks) */
function _ledOn(){ return !!(document.body&&document.body.classList.contains('adv-led')); }
/* the switches as the menu and a flip read them: the window's own on the desktop, the stored value on the phone (as before) */
function _advCur(){ return _advNow(); }
/* the four body classes, the menu ticks and the (gone since 16kq) status-bar mark from one stored-form object */
function _advApply(s){
  s=s||{}; var c=document.body.classList, _aoiWas=(typeof _aoiSwitch!=='undefined')&&!!_aoiSwitch;
  c.toggle('adv-hide-aoi', s.aoi!=='shown');
  if(typeof aoiSwitchSet==='function') aoiSwitchSet(s.aoi==='shown');   /* 16mg-aoioff: the Engine knows; a change redraws */
  if(_aoiWas!==(s.aoi==='shown')&&typeof scheduleRender==='function') scheduleRender();
  c.toggle('adv-hide-blend', s.blend!=='shown');
  c.toggle('adv-hide-dead', s.dead!=='shown');
  c.toggle('adv-free-position', s.freePos==='shown');
  c.toggle('adv-led', s.led==='shown');   /* 16mf-led */
  _advReflectMenu();
  _advReflectBtn();
}
function loadAdvSettings(){
  _advApply(_advLoad());
}
