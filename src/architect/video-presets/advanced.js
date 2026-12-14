/* ═══ architect/video-presets/advanced.js ═══ Video Presets, what happens: the Advanced page: opening, its canvas, its side panels and properties ═══ */
let _fsSpaceDown=false;

let _fsDraggingScreen=false;
let fsCanvasLocked=true; // lock=screens must stay inside canvas boundary
// 16hw: the side panels carry a small Simple / Advanced-style pill. Sources: Images | Video. Properties: Preset | Layers.
var _fsSrcTab='images', _fsPropTab='preset';
// ── 16ia: Source block, Media Info, General, per-section tools; Filters / Color / Video / Transition in Omar's order ──
var _fsLookClip={};
var _FS_SEC_FIELDS={geometry:['fit','crop'],color:['hue','sat','bri','con'],filters:['bw','neg','sepia'],transition:['fadeIn','fadeOut']};

// Panel resize drag — handles both left (presets) and right (properties)
let _fsPanelDragging=false;

function setCropField(el){
  const pid=el.dataset.pid,sid=el.dataset.sid,n=parseInt(el.dataset.layer),dim=el.dataset.dim;
  const v=Math.max(0,parseInt(el.value)||0);
  setCrop(pid,sid,n,{[dim]:v});
  scheduleRender();
}
function _fsEscPicked(){ return !!((typeof selLayer!=='undefined'&&selLayer)||(typeof sel!=='undefined'&&sel)||_fsEscAux()); }
function _fsEscLetGo(){
  var hadLayer=(typeof selLayer!=='undefined')&&!!selLayer, hadAux=_fsEscAux();
  if(hadAux) selDSM=null;
  if(typeof sel!=='undefined'&&sel) doSelect(null,null);
  if(typeof hideMoveSymbol==='function') hideMoveSymbol();
  if(typeof _lsGhostEnd==='function') _lsGhostEnd();   /* the layer strip's see-through view ends with the pick, on the same press */
  if(hadLayer&&typeof _fsClearLayer==='function') _fsClearLayer(); else if(typeof renderFullscreen==='function') renderFullscreen();
  if(hadAux){ if(typeof scheduleRender==='function') scheduleRender(); if(typeof renderTable==='function') renderTable(); }   /* what the AUX box's own click redraws */
}
function _fsDrowClick(e,pid,sid){
  if(e&&e.target&&e.target.closest&&e.target.closest('.fs-drow-prop')) return;
  if(typeof hideMoveSymbol==='function') hideMoveSymbol();
  /* same toggle as the Simple table row; the second click of a double-click keeps it selected */
  if(sel&&sel.pid===pid&&sel.sid===sid&&!(e&&e.detail>1)) doSelect(null,null); else doSelect(pid,sid);
  if(sel&&typeof showMoveSymbol==='function') showMoveSymbol(pid,sid);   /* round 4 */
  _fsDrowSync();
}
function _fsDrowProps(e,pid,sid){
  if(e&&e.stopPropagation) e.stopPropagation();
  if(!(sel&&sel.pid===pid&&sel.sid===sid)){ if(typeof hideMoveSymbol==='function') hideMoveSymbol(); doSelect(pid,sid); }
  _fsDrowSync();
  const box=document.querySelector('#fs-canvas .screen-box[data-pid="'+pid+'"][data-sid="'+sid+'"]')||(e&&e.currentTarget)||document.body;
  openScreenPanel({target:box,currentTarget:box,stopPropagation:function(){},preventDefault:function(){}},pid,sid);
}
function _fsTogglePane(k){
  if(!(k in _fsPanesOpen)) return;
  if(typeof _fsPanelCollapse==='object'&&_fsPanelCollapse&&_fsPanelCollapse.left) return;   /* the 38 px strip: only its button counts (as Wire) */
  _fsPanesOpen[k]=!_fsPanesOpen[k];
  try{ localStorage.setItem('lb_fs_panes',JSON.stringify(_fsPanesOpen)); }catch(e){}
  _fsRenderSources(true);
}
/* a + Add card of the Video Presets panel: the I/O Patch's own add, at once (Source N, Destination N, AUX N on in every preset; one Undo step);
   on the Video tab it opens the file picker (a clip or a picture), as the + did. The new card is scrolled into view; a key press keeps the focus
   on the add card, where the next one lands (as on the I/O Patch). */
function _fsLbcAdd(sec){
  if(sec==='src'&&_fsSrcTab==='video'){ _fsPickMedia(); return; }
  const a=document.activeElement, kb=!!(a&&a.classList&&a.classList.contains('iog-add'));
  _iogAddItem(sec);
  _fsRenderSources(true);
  const el=document.getElementById('fs-source-list'), s=el&&el.querySelector('[data-iog-sec="'+sec+'"]');
  const all=s?s.querySelectorAll('.iog-card'):[], last=all.length?all[all.length-1]:null;
  if(last&&last.scrollIntoView) try{ last.scrollIntoView({block:'nearest'}); }catch(e){}
  if(kb&&s&&!document.querySelector('#dlg-overlay.show')){ const g=s.querySelector('.iog-add'); if(g) try{ g.focus({preventScroll:true}); }catch(e){} }
}

function closeFullscreen(){
  hideMoveSymbol();
  document.getElementById('fs-overlay').style.display='none';
  fsPresetId=null;
  fsUnbindEvents();
  _fsPauseAll();   // 16hy
  document.body.classList.remove('fs-open');
  _vpSyncTabs();
  const _tb=document.getElementById('fs-toolbar'); if(_tb) _tb.innerHTML='';   // 16hu: no stale #fs-props behind the layer panel
  scheduleRender();
}
/* ══ end of Display output ══════════════════════════════════════════════════════════════════════════════════════ */

// 16ht (Omar): Video Presets gets the Simple / Advanced pill the other two pages have. Simple = the
// canvas + presets page; Advanced = engineer mode (pan / zoom, free position, AOI, blend zones, dead
// space), opened against the working preset (amber bar) or P01. Session-only: unlike Wire / I/O Patch
// the choice is not saved in the project, so a show always opens on Simple. The pill lives twice, on
// the home page bar (#vp-tabs) and on the engineer bar (#fs-tabs), and both follow fsPresetId.
function _vpSetView(v){
  var open=(typeof fsPresetId!=='undefined'&&fsPresetId!==null);
  if(v==='advanced'){
    if(open) return;
    if(!Array.isArray(presets)||!presets.length){
      _vpSyncTabs();
      if(typeof showAlert==='function') showAlert({variant:'info',title:'No presets',message:'Add a preset first, engineer mode opens against a specific preset.'});
      return;
    }
    var pid=(typeof _workingPid==='function'&&_workingPid())||presets[0].id;
    openFullscreen(pid);
  } else {
    if(open) closeFullscreen(); else _vpSyncTabs();
  }
}
// Zoom readout click = back to 100%, centred (same meaning as the Wire readout).
function fsZoomReset(){ fsZoom=1; fsCenterCanvas(); }

function fsZoomBy(delta,cx,cy){
  const vp=document.getElementById('fs-viewport');
  if(!vp)return;
  const rect=vp.getBoundingClientRect();
  cx=cx!==undefined?cx:rect.width/2;
  cy=cy!==undefined?cy:rect.height/2;
  const newZoom=Math.max(0.05,Math.min(8,fsZoom+delta*(fsZoom>1?fsZoom*0.5:1)));
  // Zoom toward cursor point
  fsPanX=cx-(cx-fsPanX)*(newZoom/fsZoom);
  fsPanY=cy-(cy-fsPanY)*(newZoom/fsZoom);
  fsZoom=newZoom;
  fsApplyTransform();
}

function fsFitScreen(){
  const vp=document.getElementById('fs-viewport');
  const canvas=document.getElementById('fs-canvas');
  if(!vp||!canvas)return;
  const vpW=vp.clientWidth||vp.offsetWidth;
  const vpH=vp.clientHeight||vp.offsetHeight;
  const cW=canvas.offsetWidth;
  const cH=canvas.offsetHeight;
  if(!cW||!cH||!vpW||!vpH)return;
  // 16ir (Omar): the tile always fills the viewport left to right, whatever the window size. Taller content sits at
  // the top (pan or scroll-zoom to reach the AUX band); shorter content is centred vertically.
  const row=canvas.querySelector('.preset-row'); const rW=(row&&row.offsetWidth)||cW; const m=16;   // fit the tile itself, not the padded world
  fsZoom=Math.min((vpW-2*m)/rW,4);
  fsPanX=(vpW-rW*fsZoom)/2-60*fsZoom;   // the canvas keeps 60 px of padding around the tile; it sits outside the view
  fsPanY=(cH*fsZoom<=vpH)?(vpH-cH*fsZoom)/2:-(60*fsZoom-m);
  fsApplyTransform();
}

// Rotation & opacity helpers (per screen, not per preset — design choice)









function fsUpdateSelControls(){
  // Properties panel handles all controls — just re-render it
  renderFsPanel();
}

// Panel interaction helpers

function fsPanelSelectScreen(sid){
  const p=presets.find(x=>x.id===fsPresetId);
  if(!p)return;
  if(sel&&sel.sid===sid) doSelect(null,null);
  else doSelect(fsPresetId,sid);
  renderFullscreen();
}

function fsPanelPosition(inp){
  const pid=inp.dataset.pid,sid=inp.dataset.sid,dim=inp.dataset.dim;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.positions)p.positions={};
  if(!p.positions[sid])setPosition(p,sid,0,0);
  const val=parseInt(inp.value)||0;
  p.positions[sid][dim]=val;
  scheduleRender();
}

function fsPanelScreenSize(inp){
  if(inp&&inp.dataset&&_bdIsId(inp.dataset.sid)) return;   /* 16kx-backdrop */
  inp.blur&&inp.blur();
  const sid=inp.dataset.sid,dim=inp.dataset.dim;
  const n=parseInt(inp.value);
  const minV=67,maxV=dim==='w'?7680:4320;
  if(!isNaN(n)&&n>=minV&&n<=maxV){
    const s=screens.find(x=>x.id===sid);
    if(s){
      if(dim==='w'){
        const oldW=parseInt(s.w);
        s.w=n;
        const deltaW=n-oldW;
        // Shift screens to the right across all presets
        if(deltaW!==0) presets.forEach(p=>{
          if(!p.positions) return;
          const tp=p.positions[sid]; if(!tp) return;
          screens.forEach(other=>{
            if(other.id===sid) return;
            const op=p.positions[other.id];
            if(op&&op.x>=tp.x+oldW) op.x+=deltaW;
          });
        });
      } else {
        s.h=n;
        // Re-center all screens vertically
        const maxH=screens.reduce((a,ss)=>Math.max(a,parseInt(ss.h)),1);
        presets.forEach(p=>{
          if(!p.positions) return;
          screens.forEach(ss=>{
            const pos=p.positions[ss.id];
            if(pos) pos.y=Math.round((maxH-parseInt(ss.h))/2);
          });
        });
      }
      reclampLayers(sid);
    }
  }
  scheduleRender();
}

function fsPanelLayerSize(inp){
  const pid=inp.dataset.pid,sid=inp.dataset.sid,n=parseInt(inp.dataset.layer);
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const lsz=getLayerSize(pid,sid,n)||{wf:0.5,hf:0.5,xf:0.25,yf:0.25};
  let wf=lsz.wf,hf=lsz.hf;
  const val=parseInt(inp.value);
  if(inp.dataset.dim==='w') wf=Math.max(67/parseInt(s.w),Math.min(1,val/parseInt(s.w)));
  else hf=Math.max(67/parseInt(s.h),Math.min(1,val/parseInt(s.h)));
  setLayerSize(pid,sid,n,wf,hf,lsz.xf,lsz.yf);
  scheduleRender();
}

function fsPanelLayerPos(inp){
  const pid=inp.dataset.pid,sid=inp.dataset.sid,n=parseInt(inp.dataset.layer);
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const lsz=getLayerSize(pid,sid,n)||{wf:0.5,hf:0.5,xf:0.25,yf:0.25};
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const val=parseInt(inp.value)||0;
  let xf=lsz.xf!==undefined?lsz.xf:(1-lsz.wf)/2;
  let yf=lsz.yf!==undefined?lsz.yf:(1-lsz.hf)/2;
  const _pb=_layerPosBounds(pid,sid,n,lsz.wf,lsz.hf);
  if(inp.dataset.dim==='x') xf=Math.max(_pb.minX,Math.min(_pb.maxX,val/sw));
  else yf=Math.max(_pb.minY,Math.min(_pb.maxY,val/sh));
  setLayerSize(pid,sid,n,lsz.wf,lsz.hf,xf,yf);
  scheduleRender();
}

function fsPanelRotation(inp){
  const sid=inp.dataset.sid;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const deg=parseFloat(inp.value)||0;
  setRotationSmart(fsPresetId, sid, deg);
  const liveRot=getRotation(fsPresetId, sid);
  document.querySelectorAll(`.screen-box[data-sid="${sid}"]`).forEach(b=>{
    const hasTranslate=(b.style.transform||'').indexOf('translate')>=0;
    if(hasTranslate) b.style.transform='translate(-50%,-50%)'+(liveRot?' rotate('+liveRot+'deg)':'');
    else b.style.transform=liveRot?'rotate('+liveRot+'deg)':'';
  });
  const inp2=document.getElementById('fs-rot-input');
  if(inp2&&sel&&sel.sid===sid) inp2.value=getRotation(fsPresetId,sid);
}

function fsBoxClick(e,pid,sid){
  e.stopPropagation();
  if(_fsPanning||_fsSpaceDown||_fsDraggingScreen) return;
  if(e.target.closest('.move-symbol')) return;

  if(sel&&sel.pid===pid&&sel.sid===sid){
    if(_moveSel&&_moveSel.sid===sid&&_moveSel.pid===pid){
      hideMoveSymbol();
      doSelect(null,null);
    } else {
      showMoveSymbol(pid,sid);
    }
  } else {
    hideMoveSymbol();
    doSelect(pid,sid);
    showMoveSymbol(pid,sid);
  }
  selLayer=null;
  renderFsPanel();
}

function fsSetDeadSpace(inp){
  const pid=inp.dataset.pid;
  const moveSid=inp.dataset.movesid;   // screen being moved (right or bottom)
  const leftSid=inp.dataset.leftsid;   // screen staying fixed (left or top)
  const axis=inp.dataset.axis;
  const targetGap=Math.max(0,parseInt(inp.value)||0);
  const p=presets.find(x=>x.id===pid);if(!p||!p.positions)return;
  const leftPos=p.positions[leftSid]||{x:0,y:0};
  const leftScreen=screens.find(s=>s.id===leftSid);
  if(!leftScreen||!p.positions[moveSid])return;
  if(axis==='x'){
    // Move right screen: its x = left screen's right edge + gap
    p.positions[moveSid].x=leftPos.x+parseInt(leftScreen.w)+targetGap;
  } else {
    // Move bottom screen: its y = top screen's bottom edge + gap
    p.positions[moveSid].y=leftPos.y+parseInt(leftScreen.h)+targetGap;
  }
  scheduleRender();
}

function fsSetBlendOverlap(inp){
  const pid=inp.dataset.movepid;
  const sid=inp.dataset.movesid;       // screen being moved
  const anchorSid=inp.dataset.anchorsid; // screen staying fixed
  const axis=inp.dataset.axis;          // 'x' or 'y'
  const smallerDim=parseInt(inp.dataset.smallerdim);
  const isPx=inp.dataset.ispx==='1';
  const p=presets.find(x=>x.id===pid);if(!p||!p.positions)return;
  const anchorPos=p.positions[anchorSid]||{x:0,y:0};
  const anchorScreen=screens.find(s=>s.id===anchorSid);
  const moveScreen=screens.find(s=>s.id===sid);
  if(!anchorScreen||!moveScreen)return;

  // Calculate desired overlap in pixels
  let targetPx=parseInt(inp.value)||0;
  if(!isPx) targetPx=Math.round(parseFloat(inp.value)/100*smallerDim);
  targetPx=Math.max(0,Math.min(smallerDim-1,targetPx));

  // Move the "right" or "bottom" screen so overlap = targetPx.
  // 2026-08-20 (16dq): rotation-aware anchor edge (effective dims, not raw
  // w/h) + downstream cascade mirroring setBlendPx — every screen past the
  // anchor's far edge shifts by the same delta, so blending pulls the rest
  // of the strip in and never opens a gap further down the row. pushUndo
  // only on a real change (this handler fires on change AND blur).
  const aDims=getEffectiveDims(anchorScreen,pid);
  if(!p.positions[sid]) setPosition(p,sid,0,0);
  const mp=p.positions[sid];
  if(axis==='x'){
    const anchorRight=anchorPos.x+aDims.w;
    const newX=anchorRight-targetPx;
    const deltaX=newX-mp.x;
    if(deltaX!==0){
      pushUndo();
      mp.x=newX;
      screens.forEach(other=>{
        if(other.id===sid||other.id===anchorSid)return;
        const op=p.positions[other.id];
        if(op&&op.x>=anchorRight)op.x+=deltaX;
      });
    }
  } else {
    const anchorBottom=anchorPos.y+aDims.h;
    const newY=anchorBottom-targetPx;
    const deltaY=newY-mp.y;
    if(deltaY!==0){
      pushUndo();
      mp.y=newY;
      screens.forEach(other=>{
        if(other.id===sid||other.id===anchorSid)return;
        const op=p.positions[other.id];
        if(op&&op.y>=anchorBottom)op.y+=deltaY;
      });
    }
  }
  scheduleRender();
}

function fsToggleLock(){
  fsCanvasLocked=!fsCanvasLocked;
  _fsSyncLockUI();
  // When switching to Free, immediately fit canvas to actual screen positions
  if(!fsCanvasLocked) _fsFitNow();
  else renderFullscreen();
}

// ── Canvas fit to screens ─────────────────────────────────────────────────────
function fsFitCanvasToScreens(){
  if(fsCanvasLocked){showAlert({variant:'info',title:'Canvas is locked',message:'Unlock the canvas first (🔓 Free) to resize it.'});return;}
  _fsFitNow();
  scheduleRender(); // also update Video Presets canvas view
}



// Keep old fsScreenClick/fsApplySize for backward compat (no-op now)

function fsScreenClick(){}

function fsApplySize(){}
// Select layer from properties panel + toggle collapse
function fsPanelSelectLayer(e, pid, sid, n, el){
  e.stopPropagation();
  // Select or deselect the layer
  const alreadySel = selLayer&&selLayer.pid===pid&&selLayer.sid===sid&&selLayer.n===n;
  if(alreadySel){
    // Second click — toggle collapse
    fsPanelToggleLayer(e, el);
  } else {
    // First click — select layer, expand card
    if(selLayer) updateLayerSelDOM(selLayer.pid,selLayer.sid,selLayer.n,false);
    selLayer={pid,sid,n};
    _fsLayerCollapsed[el.dataset.lckey]=false; // expand on select
    renderFullscreen();
    renderFsPanel();
  }
}


function bbTogglePod(name){
  const isOpen=document.getElementById('bb-pop-'+name).classList.contains('open');
  bbClosePods();
  if(!isOpen){
    document.getElementById('bb-pop-'+name).classList.add('open');
    const btn=document.getElementById('bb-btn-'+name);
    if(btn) btn.classList.add('active');
  }
}
function bbAct(fn,...args){
  bbClosePods();
  const map={fsAlignScreens,fsMakeSameSize,fsSwapScreens,repackPositions,
    fsDistribute,fsFitCanvasToScreens,fsCenterCanvas,fsAlignLayer,
    fsResetPositions,fsToggleLabels,collapseAllPresets,expandAllPresets};
  // Mutation operations require unlocked canvas. View-only operations
  // (label toggle, collapse/expand, pan-center, fit-canvas) pass through.
  const _LOCK_GATED=new Set([
    'fsAlignScreens','fsMakeSameSize','fsSwapScreens','fsDistribute',
    'fsAlignLayer','fsResetPositions','repackPositions'
  ]);
  if(_LOCK_GATED.has(fn) && fsCanvasLocked){
    showAlert({variant:'info', title:'Canvas is locked',
      message:'Unlock the canvas first (🔓 Free) to rearrange destinations.'});
    return;
  }
  if(map[fn]) map[fn](...args);
}
function bbZoom(factor){
  if(factor===0){fsZoom=1;fsPanX=0;fsPanY=0;fsApplyTransform();}
  else fsZoomBy(Math.log(factor));
  bbClosePods();
}
/* ══ end 16kt-way ══ */
function fsSwitchPreset(pid){
  fsPresetId=pid;
  sel=null;
  selLayer=null;   // 16hu: a layer pick never survives a preset switch
  _fsTakeSnap(pid);
  renderFullscreen();
  renderFsPanel();
  renderFsPresetList();
  requestAnimationFrame(()=>requestAnimationFrame(()=>fsFitScreen()));
}
/* ══ VPADV-CLICKTHROUGH-1 (2026-09-21): Video Presets > Advanced click-through fixes. Self-contained: helpers + three listeners. ══ */
/* A3: the source name of whatever is picked, a layer or the BG */
function _fsAssignLayer(pid,sid,n,name){
  if(!pid||!sid||!n) return;
  if(typeof homeSetL==='function') homeSetL(pid,sid,n,name); else setL(pid,sid,n,name);
  selLayer={pid:pid,sid:sid,n:n};
  _fsSetPropTab('layers');
  scheduleRender(); renderFullscreen();
}
function _fsSelectLayer(pid,sid,n){ selLayer={pid:pid,sid:sid,n:n}; _fsSetPropTab('layers'); renderFullscreen(); }
function _fsClearLayer(){ selLayer=null; renderFullscreen(); }
function _fsSetSrcTab(t){
  _fsSrcTab=(t==='video')?'video':'images';
  const lp=document.getElementById('fs-left-panel'); if(lp) lp.dataset.tab=_fsSrcTab;
  document.querySelectorAll('#fs-src-tabs .lb-seg-btn').forEach(b=>b.classList.toggle('on',b.dataset.tab===_fsSrcTab));
  _fsRenderSources(true);
}
function _fsSetPropTab(t){
  _fsPropTab=(t==='layers')?'layers':'preset';
  const rp=document.getElementById('fs-right-panel'); if(rp) rp.dataset.tab=_fsPropTab;
  document.querySelectorAll('#fs-prop-tabs .lb-seg-btn').forEach(b=>b.classList.toggle('on',b.dataset.tab===_fsPropTab));
}
// ── import ──────────────────────────────────────────────────────────────
function _fsAddSource(){ if(_fsSrcTab==='video') _fsPickMedia(); else { pickerTarget=null; openCustomModal(); } }
function _fsSetFit(mode){ const t=_fsTargetKey(); if(!t) return; _fsSetLM({fit:mode}); renderFullscreen(); }
// 16js: crop faders / numbers update the model, the canvas, the visualizer and the size check live; undo on release.
// With the aspect locked the layer window follows the crop's shape (height from width), so cropping in is the push-in.
function _fsGeomLive(inp){
  const pm=_fsPickedMedia(); if(!pm) return; if(!_lfxSnap) _lfxFocus();
  const k=inp.dataset.k; let v=parseFloat(inp.value); if(!isFinite(v)) return;
  const lm=getLayerMedia(pm.pid,pm.sid,pm.n); const mw=(pm.it.media&&pm.it.media.w)||0, mh=(pm.it.media&&pm.it.media.h)||0; const c=_fsCropRect(lm,mw,mh);
  let L=c.x,T=c.y,Rr=c.x+c.w,B=c.y+c.h; v=Math.round(v);
  if(k==='cl') L=Math.max(0,Math.min(Rr-1,v)); else if(k==='cr') Rr=Math.max(L+1,Math.min(mw,v)); else if(k==='ct') T=Math.max(0,Math.min(B-1,v)); else if(k==='cb') B=Math.max(T+1,Math.min(mh,v)); else return;
  const full=(L===0&&T===0&&Rr===mw&&B===mh);
  setLayerMedia(pm.pid,pm.sid,pm.n,{crop:full?null:{x:L,y:T,w:Rr-L,h:B-T}});
  v=(k==='cl')?L:(k==='cr')?Rr:(k==='ct')?T:B;
  document.querySelectorAll('#fs-props .fs-geom[data-k="'+k+'"]').forEach(function(e){ if(e!==inp) e.value=v; });
  if(pm.n&&_lfxLock&&_fsSnapAspect(pm.pid,pm.sid,pm.n)){ renderFullscreen(); _lfxMirror(pm.pid,pm.sid,pm.n); return; }   // the window keeps the crop's shape
  _fsGeomRefresh(pm);
}
function _fsGeomCommit(inp){ _lfxCommit(); if(inp&&document.activeElement===inp) inp.blur(); renderFullscreen(); if(typeof scheduleRender==='function') scheduleRender(); }   // 16js: release = the panel redraws (Full picture state, crop rect)
function _fsGeomReset(what){ const pm=_fsPickedMedia(); if(!pm) return; if(typeof pushUndo==='function') pushUndo(); setLayerMedia(pm.pid,pm.sid,pm.n,{crop:null,zoom:100,zoomV:null,panX:0,panY:0}); _fsSnapAspect(pm.pid,pm.sid,pm.n);
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); renderFullscreen(); if(typeof scheduleRender==='function') scheduleRender(); }
function _fsApplyLook(){ const pm=_fsPickedMedia(); if(!pm) return; const el=_fsPickedEl(); if(el) el.style.filter=_fsLookFilter(getLayerMedia(pm.pid,pm.sid,pm.n)); }
function _fsLook(el){
  const k=el.dataset.k; let v=parseInt(el.value); if(isNaN(v)) return;
  const lim=(k==='hue')?180:100; v=Math.max(-lim,Math.min(lim,v));
  const pm=_fsPickedMedia(); if(!pm) return;
  if(!_lfxSnap) _lfxSnap=_snapshot();
  const patch={}; patch[k]=v; setLayerMedia(pm.pid,pm.sid,pm.n,patch);
  const box=el.closest('.fs-sl'); if(box) box.querySelectorAll('[data-k="'+k+'"]').forEach(function(o){ if(o!==el) o.value=v; });
  _fsApplyLook();
}
function _fsToggleLook(k){ const pm=_fsPickedMedia(); if(!pm) return; if(typeof pushUndo==='function') pushUndo(); const lm=getLayerMedia(pm.pid,pm.sid,pm.n); const patch={}; patch[k]=!lm[k]; setLayerMedia(pm.pid,pm.sid,pm.n,patch); _fsApplyLook(); renderFsPanel(true); }
function _fsResetColor(){ const pm=_fsPickedMedia(); if(!pm) return; if(typeof pushUndo==='function') pushUndo(); setLayerMedia(pm.pid,pm.sid,pm.n,{hue:0,sat:0,bri:0,con:0}); _fsApplyLook(); renderFsPanel(true); }
function _fsSecAction(action,key){
  const pm=_fsPickedMedia(); if(!pm) return; const fields=_FS_SEC_FIELDS[key]; if(!fields) return;
  const lm=getLayerMedia(pm.pid,pm.sid,pm.n);
  if(action==='copy'){ const c={}; fields.forEach(function(f){ c[f]=lm[f]; }); _fsLookClip[key]=c; return; }
  const patch={};
  if(action==='paste'){ const c=_fsLookClip[key]; if(!c) return; fields.forEach(function(f){ patch[f]=c[f]; }); }
  else fields.forEach(function(f){ patch[f]=_FS_LM_DEF[f]; });
  if(typeof pushUndo==='function') pushUndo();
  setLayerMedia(pm.pid,pm.sid,pm.n,patch); if(key==='geometry') _fsSnapAspect(pm.pid,pm.sid,pm.n);   // 16js: the window follows the pasted / reset crop
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();   // 16ih: the clicked tool button held focus, which kept the panel from redrawing
  renderFullscreen();
  renderFsPanel(true);
}
// the picker's list: none, then Video / Images / Common groups (16ib)
function _fsBuildSourceOptions(){
  const v=(selLayer&&fsPresetId)?((selLayer.n?getL(selLayer.pid,selLayer.sid,selLayer.n):getBgName(selLayer.pid,selLayer.sid))||''):'';   // 16jn
  const names=_fsSourceNames(); const lib=(Array.isArray(customLibrary)?customLibrary:[]);
  const media=lib.filter(function(c){ return c&&c.kind; });
  const common=CONTENT.map(function(c){ return c.l; });
  const images=names.filter(function(x){ return !lib.some(function(c){ return c&&c.kind&&c.l===x; })&&common.indexOf(x)<0; });
  const opts=[{value:'',label:'— none —',meta:'empty layer'}];
  if(media.length){ opts.push({group:'Video'}); media.forEach(function(c){ const m=c.media||{}; opts.push({value:c.l,label:c.l,meta:(m.w?m.w+'×'+m.h:'')+(c.kind==='video'&&m.dur?' · '+_fsFmtTime(m.dur):'')+(c.kind==='image'?' · image':'')}); }); }
  if(images.length){ opts.push({group:'Images'}); images.forEach(function(nm){ const meta=(typeof _wireGetSourceMeta==='function')?_wireGetSourceMeta(nm):{}; opts.push({value:nm,label:nm,meta:meta.resolution||''}); }); }
  opts.push({group:'Common'}); common.forEach(function(nm){ opts.push({value:nm,label:nm}); });
  return opts;
}
function _fsSwapSource(val){ if(!selLayer||!fsPresetId) return; const nm=val||null;
  if(selLayer.n===0){ if((getBgName(selLayer.pid,selLayer.sid)||null)===nm) return; if(nm) _fsAssignBg(selLayer.pid,selLayer.sid,nm); else { if(typeof pushUndo==='function') pushUndo(); const _old=getBgName(selLayer.pid,selLayer.sid); const _ct=_old?findContent(_old):null; const _pp=presets.find(x=>x.id===selLayer.pid); if(_pp&&_pp.bgs&&_ct&&_ct.img&&_pp.bgs[selLayer.sid]===_ct.img) delete _pp.bgs[selLayer.sid];   /* 16kb: the cleared clip takes its poster with it */ setBgName(selLayer.pid,selLayer.sid,''); scheduleRender(); renderFullscreen(); } return; }   // 16jn: the BG row ('' clears it)
  if((getL(selLayer.pid,selLayer.sid,selLayer.n)||null)===nm) return; homeSetL(selLayer.pid,selLayer.sid,selLayer.n,nm); scheduleRender(); renderFullscreen(); }
function _fsSetLayerNameUI(val){ if(!selLayer) return; if(typeof pushUndo==='function') pushUndo(); setLayerName(selLayer.pid,selLayer.sid,selLayer.n,(val||'').trim().slice(0,40)); scheduleRender(); renderFullscreen(); }
function _fsRenameContentUI(val){
  if(!selLayer) return; const old=selLayer.n?getL(selLayer.pid,selLayer.sid,selLayer.n):getBgName(selLayer.pid,selLayer.sid); if(!old) return;   // 16jn
  const nn=(val||'').trim().slice(0,40);
  if(!nn||nn===old){ renderFsPanel(true); return; }
  if(allContent().some(function(c){ return c.l===nn; })){ if(typeof showAlert==='function') showAlert({variant:'warning',title:'Name in use',message:'"'+nn+'" is already a source in this show. Pick another name.'}); renderFsPanel(true); return; }
  if(_lbsSrcNameRefused(nn,old)){ renderFsPanel(true); return; }   /* 16ls-onename */
  _fsRenameContent(old,nn);
}
function _fsSetContentColor(hex){
  if(!selLayer) return; const v=_fsPickedSrcName(); if(!v||!_srcLib(v)) return; if(!_lfxSnap) _lfxSnap=_snapshot();
  srcColourSet(v,hex); _isDirty=true; _updateDirtyIndicator(); scheduleRender();   /* 16mb-onecol */
  const sw=document.querySelector('#fs-props .fs-color+.fs-info'); if(sw) sw.textContent=hex;
  document.querySelectorAll('#fs-props .fs-srcblk-thumb').forEach(function(x){ if(x.dataset.src===v&&!/url\(/.test(x.style.background)) x.style.background=hex; });   /* the panel's own picture of it, while the colour window is open */
  document.querySelectorAll('#fs-right-panel .fs-info-sw').forEach(function(x){ x.style.background=hex; const t=x.nextSibling; if(t&&t.nodeType===3) t.nodeValue=hex; });   /* and Media Info */
}
function _fsTogglePanel(side){
  if(side!=='left'&&side!=='right') return;
  _fsPanelCollapse[side]=!_fsPanelCollapse[side];
  try{ localStorage.setItem('lb_fs_panels',JSON.stringify(_fsPanelCollapse)); }catch(e){}
  _fsApplyPanelCollapse();
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  if(fsPresetId){ renderFullscreen(); requestAnimationFrame(fsFitScreen); }   // same as a window resize: the tile refills the width
}
function fsPanelResizeStart(e, side){
  e.preventDefault();
  _fsPanelDragging=true;
  const panel=document.getElementById(side==='left'?'fs-left-panel':'fs-right-panel');
  const startX=e.clientX;
  const startW=panel.offsetWidth;
  function mm(ev){
    if(!_fsPanelDragging)return;
    // Left panel: dragging right = wider. Right panel: dragging left = wider.
    const delta=ev.clientX-startX;
    const newW=side==='left'
      ? Math.max(_lbfPanelMin(),Math.min(360, startW+delta))   /* 16lc-vpfinish (D2, Omar: "the panel stops at card width"; D3: the widest stays 360) */
      : Math.max(160,Math.min(520, startW-delta));
    panel.style.width=newW+'px';
  }
  function mu(){
    _fsPanelDragging=false;
    window.removeEventListener('mousemove',mm);
    window.removeEventListener('mouseup',mu);
  }
  window.addEventListener('mousemove',mm);
  window.addEventListener('mouseup',mu);
}
// ── Session 5: Editable blend zone width ─────────────────────────────────────
function fsSetBlendW(inp){
  const pid=inp.dataset.pid,sidA=inp.getAttribute('data-sid-a'),sidB=inp.getAttribute('data-sid-b');
  const newW=Math.max(0,parseInt(inp.value)||0);
  const p=presets.find(x=>x.id===pid),sA=screens.find(x=>x.id===sidA);
  if(!p||!sA)return;
  if(!p.positions)p.positions={};
  const posA=p.positions[sidA]||{x:0,y:0};
  // 2026-08-20 (16dq): rotation-aware anchor edge + downstream cascade —
  // see fsSetBlendOverlap. The strip stays flush when the blend width moves
  // the right member.
  const aRight=posA.x+getEffectiveDims(sA,pid).w;
  const newX=aRight-newW;
  const oldB=p.positions[sidB]||{x:0,y:0};
  const deltaX=newX-oldB.x;
  if(deltaX!==0){
    pushUndo();
    setPosition(p,sidB,newX,oldB.y);
    screens.forEach(other=>{
      if(other.id===sidA||other.id===sidB)return;
      const op=p.positions[other.id];
      if(op&&op.x>=aRight)op.x+=deltaX;
    });
  }
  scheduleRender();renderFsPanel();
}
