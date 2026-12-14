/* ═══ architect/video-presets/backgrounds.js ═══ Video Presets, what happens: BG colours, pictures, clips and a SOURCE as BG ═══ */
/* ══ 16li-bgsrc (r16lq U1, Omar 2026-10-09 ~08:05, his picture omar_01: "at the bottom is says image and apple, i want to update the
   section to same IMAGE it own button, then Video, Source ... if the destination is 3840x1080 and the source they picked is 1920x1080
   then you only fill half, user need to go in and adjust the resolution"; his answers ~08:10: "Left edge", "Size it like a layer",
   VIDEO "Yes, same as today's clips") ══
   The Preset Background pop-up of a destination (openColorPop) ends in ONE row IMAGE · VIDEO · SOURCE (#cp-bgsrc: the three share the
   Image button's onclick prefix, so every skin's rule for it gives them its ghost look) and APPLY under it, full width (today's Image
   button beside Apply is hidden in this mode only). A layer's FX colour, a content type's colour, the cable colour and Add Destination's
   colour keep their buttons; the phone (frozen) keeps today's row.
   IMAGE = today's Image button (a picture that fills the destination; it now also ends a SOURCE BG of that destination: _bgsDrop).
   VIDEO = a file picker for a clip: imported into the Video library like any clip (_fsImportOne: cover, metadata, the file kept in this
     app) and made this destination's BG with the data path of a clip dropped on its BG in Advanced (_fsAssignBg: the BG name, its cover
     as the picture): the cover everywhere, it plays only in Video Presets › Advanced. One undo step.
   SOURCE = the show's sources (_srcNameOrder: I/O sources and files, S number, colour, resolution) listed inside the pop-up; a pick
     makes it this destination's BG AT ITS OWN RESOLUTION with its top-left at the destination's top-left (a combined screen's master:
     the combined screen's top-left); the rest shows the destination's colour (the preset's own fill of that destination goes; APPLY
     tints the rest again, the box stays); a bigger source is cut by the destination's edge. A
     source with no known resolution fills the destination as before (the Advanced drop's path). One undo step; the pop-up stays open
     on the new size boxes.
   Data: p.bgBox[sid] = {src, x, y, w, h}, destination pixels of that destination (of the master, for a combined screen). It holds while
   the BG's name is src (getBgName): a renamed source carries it along, a BG named, replaced or cleared otherwise is drawn as before; a
   preset that takes P01's BG name (no name or fill of its own) takes P01's box too. Saved with the show, undone, copied by + Preset /
   Paste / Duplicate destination, cleared by a preset's Reset Layers with its BG names (P01 keeps both, its BG names are the show's).
   A show without bgBox draws exactly as before; nothing is written on open.
   Sized like a layer: W × H and X / Y boxes with Fill and ↺ Reset (its own resolution at the top-left) in the pop-up and in Advanced ›
   Properties › Position & Size of the picked BG; corner handles around its box on the canvas while its pop-up is open (Simple) or the
   BG is picked (Advanced): a drag resizes it, Shift keeps its shape, one undo step per drag. Editing a box a preset takes from P01 gives
   that preset its own copy (and its own BG name, so it keeps it).
   Drawing: ONE CSS background on the destination's picture (_rcScreenBox, every canvas: Simple, the Advanced tile, the preset cards,
   Display, the Look Book; _cbBgCss for a combined master): the source's picture (a file's cover, an item's own picture) or its colour in
   the box, over the destination's colour. The BG name tag stays centred. Advanced mounts a file's clip in the same box (_fsMountVideos /
   _cbMountBg). The Look Book / Excel BG text is the source's name, as before. An I/O source with a known resolution dropped on a BG in
   Advanced or picked in its Source box (_fsAssignBg) takes the SOURCE path (one behaviour); a clip / picture dropped there stays VIDEO's. ══ */
var _bgsListOn=false, _bgsObs=null, _bgsRaf=0;
/* ══ end 16li-bgsrc helpers ══ */
/* ══ 16li-fix (r16lq fix step, 2026-10-09): the SOURCE BG defects the attacks found on the combined page, and Omar's additions A3 / A4 ══
   D1 A corner of a SOURCE BG that the destination's edge cuts off works on what SHOWS: the dashed outline and its handles sit on the
      visible part, so a press there drags the visible edge (it follows the mouse, the picture shrinks or grows on screen); dragged
      outwards, the hidden part grows as before (_bgsStartResize).
   D2 / D7 The outline and its four handles are drawn ABOVE the canvas (one layer over the destinations, the blend hatch, the PX box and
      the BLEND GROUP chip, z 12, the same place and turn as the destination's picture: .bgs-wrap), so a neighbour's box, a combined
      screen's other members or the blend hatch never cover a handle (_bgsFrameSync).
   D3 The Preset Background pop-up never runs off the window: when it is taller than the room under the toolbar it gets that height and
      scrolls, with APPLY kept on screen at its bottom (_bgsFit).
   A3 (Omar "yes" to drag-to-move) While the BG's outline shows (its pop-up open in Simple, the BG picked in Advanced) a press anywhere on
      the BG that is not under something drawn above it (a layer, a handle, the hatch, the PX box) grabs it and a drag moves it like a
      layer chip: 3 px before it moves, kept inside the destination (a BG bigger than it: covering it), snapping to the destination's
      edges and middle and the layers' edges (Shift: no snap), one undo step per drag (_bgsGrabDown, _bgsStartMove).
   A4 (Omar: "make sure the re-sized size resolution update the source resolution to match and vice verse for this situation") A SOURCE
      BG's W x H and its source's resolution are one value: resizing the BG (the boxes, Fill, a corner drag) sets the source's resolution
      (its card: I/O Patch, Wire, the Video Presets cards; _bgsResWrite, same undo step), and a resolution changed anywhere resizes every
      SOURCE BG of that source, its X / Y kept (_bgsResFollow, and _bgsRec on every draw). A file's own size counts until its card has a
      resolution. Layers that use the source keep their own sizes. ══ */
var _bgsHold=null, _bgsGrabOn=false, _bgsFitRaf=0;
function setScreenColor(sid,c,pid){
  // Handle label color mode
  if(colorPopTarget&&colorPopTarget.labelEntry){
    setContentColor(colorPopTarget.labelEntry,c);   /* 16kt-colours: one undo step, saved with the show */
    // Update swatch in panel immediately
    if(colorPopTarget.swatchEl){ colorPopTarget.swatchEl.style.background=c; colorPopTarget.swatchEl.style.backgroundImage=''; }
    closeColorPop();
    scheduleRender();
    return;
  }
  const isFirst=!pid||presets[0]&&presets[0].id===pid;
  if(isFirst){
    const s=screens.find(x=>x.id===sid);
    if(s){s.color=c;delete s.bg;} _vpDropFirstOverride(sid,pid);
  } else {
    setPColor(pid,sid,c,null);scheduleRender();closeColorPop();return;
  }
  closeColorPop();
  scheduleRender();
}

function clearPresetColor(sid,pid){
  const p=presets.find(x=>x.id===pid);
  if(p){
    if(p.colors)delete p.colors[sid];
    if(p.bgs)delete p.bgs[sid];
    if(p.bgNames)delete p.bgNames[sid];
    if(p.bgBox)delete p.bgBox[sid];   /* 16li-bgsrc */
  }
  closeColorPop();
  scheduleRender();
}
/* Advanced: a file's clip / picture mounted in the box (its whole picture, stretched to the box); _fsPlaceMedia's geometry shape */
function _bgsGeom(it,r,lw,lh,ox,oy){
  const mw=(it&&it.media&&it.media.w)||r.w, mh=(it&&it.media&&it.media.h)||r.h, dx=r.x-ox, dy=r.y-oy, dw=r.w, dh=r.h;
  return {mw:mw,mh:mh,crop:{x:0,y:0,w:mw,h:mh,full:true},fit:'stretch',zoom:100,zoomV:null,sx:dw/mw,sy:dh/mh,dw:dw,dh:dh,dx:dx,dy:dy,ex:dx,ey:dy,ew:dw,eh:dh,lw:lw,lh:lh,
    offL:Math.max(0,-dx),offT:Math.max(0,-dy),offR:Math.max(0,dx+dw-lw),offB:Math.max(0,dy+dh-lh),barL:Math.max(0,dx),barT:Math.max(0,dy),barR:Math.max(0,lw-dx-dw),barB:Math.max(0,lh-dy-dh)};
}
function _bgsAfter(){
  if(typeof scheduleRender==='function') scheduleRender();
  if(typeof fsPresetId!=='undefined'&&fsPresetId&&typeof renderFullscreen==='function') renderFullscreen();
  _bgsSizeSync(); _bgsFrameSoon();
}
/* a box typed in (pop-up or Advanced Properties) */
function _bgsInput(el){
  const host=el&&el.closest?el.closest('#fs-props,#cp-bgsrc-size'):null; if(!host) return;
  let pid, sid;
  if(host.id==='fs-props'){ pid=host.dataset.pid; sid=host.dataset.sid; } else { if(!_bgsDestMode()) return; pid=colorPopTarget.pid; sid=colorPopTarget.sid; }
  const patch={}; host.querySelectorAll('.bgs-inp').forEach(function(i){ const v=parseInt(i.value,10); if(isFinite(v)) patch[i.dataset.k]=v; });
  _bgsSetBox(pid,sid,patch);
}
/* openColorPop: a fresh pop-up starts with the list closed */
function _bgsOpen(){ if(_bgsListOn) _bgsListShow(false); _bgsRowSync(); }
function _bgsListPick(el){
  if(!el||!_bgsDestMode()) return;
  const nm=el.dataset.src||'', t=colorPopTarget; if(!nm) return;
  _bgsListShow(false);
  _bgsPick(t.pid,t.sid,nm);
  const ni=document.getElementById('cp-name'); if(ni) ni.value=(typeof getBgName==='function')?getBgName(t.pid,t.sid):nm;   /* APPLY keeps the new BG's name */
  const p=_bgsPre(t.pid), s=_bgsScr(t.sid); if(p&&s&&typeof cpSetFromHex==='function'){ cpSetFromHex(_bgsBase(p,s)); _cpA=1; }   /* the picker shows the colour around the source now, so APPLY does not bring the old fill back */
}
/* VIDEO: a clip from a file picker, imported like any clip, then this destination's BG the way a clip dropped on it in Advanced is */
function _bgsVideo(sid,pid){
  closeColorPop();
  const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return;
  const inp=document.createElement('input'); inp.type='file'; inp.accept='video/*';
  inp.onchange=function(){
    const f=inp.files&&inp.files[0]; if(!f) return;
    if(!/^video\//.test(f.type||'')){ if(typeof showAlert==='function') showAlert({variant:'info',title:'Not a video',message:'Pick a video file (MP4, MOV, WebM). For a picture use IMAGE.'}); return; }
    let stepped=false; const land=function(){ if(stepped) return; stepped=true; if(typeof pushUndo==='function') pushUndo(); };
    const n0=Array.isArray(customLibrary)?customLibrary.length:0;
    Promise.resolve().then(function(){ return _fsImportOne(f,land); }).catch(function(e){ try{ console.warn('BG video import failed',f.name,e); }catch(e2){} }).then(function(){
      const it=(Array.isArray(customLibrary)?customLibrary.slice(n0):[]).find(function(c){ return c&&c.kind==='video'; });
      if(!it){ if(typeof showAlert==='function') showAlert({variant:'warning',title:'Video not read',message:'This file could not be read as a video in this app.'}); return; }
      land();
      setBgName(pid,sid,it.l);
      if(presets[0]&&presets[0].id===pid&&s.bg) delete s.bg;   /* 16lq-bgone */
      if(typeof setPColor==='function'){ if(it.img) setPColor(pid,sid,null,it.img); else if(it.c) setPColor(pid,sid,it.c,null); }   /* _fsAssignBg's data path: the BG name and its cover as the picture */
      try{ _fsSrcSig=''; if(typeof _fsRenderSources==='function') _fsRenderSources(true); }catch(e){}
      if(typeof _isDirty!=='undefined'){ _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
      if(typeof scheduleAutoSave==='function') scheduleAutoSave();
      _bgsAfter();
    });
  };
  inp.click();
}
/* the IMAGE · VIDEO · SOURCE row's own buttons (IMAGE is triggerScreenImageUpload's own path) */
function _bgsMode(sid,pid,mode){
  if(mode==='source'){ if(_bgsDestMode()) _bgsListShow(!_bgsListOn); return true; }
  if(mode==='video'){ _bgsVideo(sid,pid); return true; }
  return false;
}
function _bgsFrameSoon(){ if(_bgsRaf) return; _bgsRaf=requestAnimationFrame(function(){ _bgsRaf=0; _bgsFrameSync(); }); }
function _bgsFrameSync(){
  _bgsWatch();
  const t=_bgsTarget(); let want=null;
  if(t){
    const p=_bgsPre(t.pid), s=_bgsScr(t.sid), r=(p&&s)?_bgsRec(p,s):null, root=document.getElementById(t.root);
    const box=(r&&root)?root.querySelector('.screen-box[data-pid="'+t.pid+'"][data-sid="'+t.sid+'"]'):null, inner=box?box.querySelector(':scope > .screen-inner'):null, host=box?(box.offsetParent||box.parentElement):null;
    if(inner&&host&&root.contains(host)){
      const iw=parseFloat(inner.style.width)||inner.offsetWidth||1, ih=parseFloat(inner.style.height)||inner.offsetHeight||1, k=iw/Math.max(1,parseInt(s.w)||1), f=_bgsFrame(p,s);
      let x0=Math.max(r.x,f.x), y0=Math.max(r.y,f.y), x1=Math.min(r.x+r.w,f.x+f.w), y1=Math.min(r.y+r.h,f.y+f.h);   /* the part of the box that shows */
      if(x1-x0<8){ x0=Math.min(Math.max(r.x,f.x),f.x+f.w-8); x1=x0+8; } if(y1-y0<8){ y0=Math.min(Math.max(r.y,f.y),f.y+f.h-8); y1=y0+8; }
      const L=Math.round(x0*k), T=Math.round(y0*k), W=Math.max(6,Math.round((x1-x0)*k)), H=Math.max(6,Math.round((y1-y0)*k));
      const cx=box.offsetLeft+box.clientLeft+box.clientWidth/2, cy=box.offsetTop+box.clientTop+box.clientHeight/2, tf=inner.style.transform||'translate(-50%,-50%)';   /* the destination picture's own place and turn, one layer up */
      want={inner:inner,box:box,host:host,pid:t.pid,sid:t.sid,key:cx+'|'+cy+'|'+iw+'|'+ih+'|'+tf+'|'+L+'|'+T+'|'+W+'|'+H,
        wcss:'position:absolute;left:'+cx+'px;top:'+cy+'px;width:'+iw+'px;height:'+ih+'px;transform:'+tf+';display:block;margin:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;pointer-events:none;z-index:12',
        css:'position:absolute;left:'+L+'px;top:'+T+'px;width:'+W+'px;height:'+H+'px;display:block;margin:0;padding:0;box-sizing:border-box;border:1px dashed rgba(var(--n-cyan-rgb),.95);background:transparent;border-radius:0;box-shadow:0 0 0 1px rgba(0,0,0,.45);pointer-events:none;z-index:1'};
    }
  }
  document.querySelectorAll('#canvas-area .bgs-wrap,#fs-canvas .bgs-wrap').forEach(function(wr){ if(!want||wr.parentElement!==want.host||wr.dataset.pid!==want.pid||wr.dataset.sid!==want.sid||wr._bgsBox!==want.box){ const bx=wr._bgsBox; wr.remove(); if(bx&&(!want||bx!==want.box)) bx.querySelectorAll(':scope > .rh').forEach(function(h){ h.style.display=''; }); } });   /* the destination's own handles come back with it */
  if(!want) return;
  let wr=want.host.querySelector(':scope > .bgs-wrap'), fr=wr?wr.querySelector(':scope > .bgs-frame'):null;
  if(!wr||!fr){
    if(wr) wr.remove();
    wr=document.createElement('div'); wr.className='lrh bgs-wrap'; wr.dataset.pid=want.pid; wr.dataset.sid=want.sid; wr.setAttribute('aria-hidden','true');
    fr=document.createElement('div'); fr.className='lrh bgs-frame'; fr.dataset.pid=want.pid; fr.dataset.sid=want.sid;
    [['tl','left:-5px;top:-5px;cursor:nw-resize'],['tr','right:-5px;top:-5px;cursor:ne-resize'],['bl','left:-5px;bottom:-5px;cursor:sw-resize'],['br','right:-5px;bottom:-5px;cursor:se-resize']].forEach(function(c){
      const h=document.createElement('div'); h.className='lrh bgs-h color-swatch'; h.dataset.corner=c[0]; h.title='Drag to size the BG source (Shift keeps its shape)';
      h.style.cssText='position:absolute;display:block;width:9px;height:9px;box-sizing:border-box;background:#fff;border:1px solid var(--n-cyan);border-radius:2px;box-shadow:0 0 4px rgba(0,0,0,.7);vertical-align:baseline;pointer-events:auto;z-index:13;'+c[1];
      const pid=want.pid, sid=want.sid; h.addEventListener('mousedown',function(ev){ _bgsStartResize(ev,pid,sid,c[0],h); });
      fr.appendChild(h);
    });
    wr.appendChild(fr); wr.dataset.key=''; want.host.appendChild(wr);
  }
  wr._bgsInner=want.inner; wr._bgsBox=want.box;
  if(wr.dataset.key!==want.key){ wr.dataset.key=want.key; wr.style.cssText=want.wcss; fr.style.cssText=want.css; _fuCursors(fr,want.pid,want.sid); }   /* 16lj-followup (R1) */
  want.box.querySelectorAll(':scope > .rh').forEach(function(h){ if(h.style.display!=='none') h.style.display='none'; });   /* the destination's own corner handles sit at the same corners: hidden while its BG is being sized */
}
function _bgsStartResize(e,pid,sid,corner,h){
  if(e.button!==0) return;
  e.preventDefault(); e.stopPropagation();
  window._lbPressInPopup=true;   /* the click after the drag must not close the BG's pop-up */
  const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return;
  const r0=_bgsRec(p,s); if(!r0) return;
  const wr=h&&h.closest?h.closest('.bgs-wrap'):null, inner=wr&&wr._bgsInner; if(!inner) return;
  const k=(parseFloat(inner.style.width)||inner.offsetWidth||1)/Math.max(1,parseInt(s.w)||1), z=(typeof _fsPointerZoom==='function')?_fsPointerZoom(e):1;
  const sx=e.clientX, sy=e.clientY, st={x:r0.x,y:r0.y,w:r0.w,h:r0.h}, ar=r0.h/Math.max(1,r0.w), u=(typeof _vpSnap==='function')?_vpSnap():null;
  const f=_bgsFrame(p,s), fL=f.x, fT=f.y, fR=f.x+f.w, fB=f.y+f.h, mL=(corner==='tl'||corner==='bl'), mT=(corner==='tl'||corner==='tr');
  /* 16li-fix (D1): a side the destination's edge cuts off starts where it shows (the handle sits there): pulled in, the visible edge
     follows the mouse; pushed out, the hidden part grows as before */
  const lo=function(e0,f0,d){ if(e0>=f0) return e0+d; const v=f0+d; return (v>f0)?v:e0+d; };
  const hi=function(e0,f1,d){ if(e0<=f1) return e0+d; const v=f1+d; return (v<f1)?v:e0+d; };
  let r=null, moved=false;
  const rot=_fuRot(pid,sid);   /* 16lj-followup (R1) */
  function mv(ev){
    if(!moved&&Math.abs(ev.clientX-sx)<2&&Math.abs(ev.clientY-sy)<2) return;
    if(!moved){ moved=true; r=_bgsOwn(p,s); _bgsHold=r; }
    if(!r) return;
    let dx=(ev.clientX-sx)/z/k, dy=(ev.clientY-sy)/z/k;
    if(rot===90){ const q=dx; dx=dy; dy=-q; } else if(rot===180){ dx=-dx; dy=-dy; } else if(rot===270){ const q=dx; dx=-dy; dy=q; }   /* 16lj-followup (R1): a turned destination's axes, as the move reads them */
    let L=st.x, R=st.x+st.w, T=st.y, B=st.y+st.h;
    if(mL) L=lo(st.x,fL,dx); else R=hi(st.x+st.w,fR,dx);
    if(mT) T=lo(st.y,fT,dy); else B=hi(st.y+st.h,fB,dy);
    let w=R-L, hh=B-T;
    if(ev.shiftKey){ if(Math.abs(dx)>=Math.abs(dy)) hh=w*ar; else w=hh/ar; }
    w=Math.max(16,Math.round(w)); hh=Math.max(16,Math.round(hh));
    r.w=w; r.h=hh; r.x=mL?Math.round(R-w):st.x; r.y=mT?Math.round(B-hh):st.y;
    _bgsPaint(p,s); _bgsFrameSync(); _bgsSizeSync(true);
  }
  function up(){
    window.removeEventListener('mousemove',mv); window.removeEventListener('mouseup',up);
    _bgsHold=null;
    if(!moved) return;
    if(r) _bgsResWrite(r.src,r.w,r.h);   /* 16li-fix (A4): the source's resolution is the BG's new W x H, same undo step */
    if(typeof _vpPush==='function') _vpPush(u);
    if(typeof _isDirty!=='undefined'){ _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
    if(typeof _vpSwallowClick==='function') _vpSwallowClick();
    _bgsAfter();
  }
  window.addEventListener('mousemove',mv); window.addEventListener('mouseup',up);
}
function _bgsGrabDown(e){
  if(!e||e.button!==0||e.ctrlKey||e.metaKey||e.altKey) return;
  const t=_bgsTarget(); if(!t) return;
  const tg=e.target, root=document.getElementById(t.root); if(!tg||!tg.closest||!root||!root.contains(tg)) return;
  if(typeof _fsSpaceDown!=='undefined'&&_fsSpaceDown) return;   /* Advanced: Space + drag stays the pan */
  if(tg.closest('.bgs-h,.layer-chip,.lrh,.rh,.aoi-box,.aoi-actions,.aoi-drag,.aoi-dim-row,.move-symbol,.lc-reset,.chip-x,button,input,select,textarea,a')) return;   /* what is drawn above the BG keeps its own press, as a layer drawn above another does */
  const sb=tg.closest('.screen-box'); if(!sb||sb.dataset.pid!==t.pid) return;
  const p=_bgsPre(t.pid), s=_bgsScr(t.sid); if(!p||!s) return;
  if(sb.dataset.sid!==t.sid){ const c=(typeof _cbFind==='function')?_cbFind(p,t.sid):null; if(!(c&&c.role==='m'&&c.g&&Array.isArray(c.g.ids)&&c.g.ids.indexOf(sb.dataset.sid)>=0)) return; }   /* a combined screen: its other members' boxes are see-through over the master's BG */
  const w=root.querySelector('.bgs-wrap[data-pid="'+t.pid+'"][data-sid="'+t.sid+'"]'), fr=w?w.querySelector(':scope > .bgs-frame'):null; if(!fr) return;
  const pe=fr.style.pointerEvents; let hit=false;
  try{ fr.style.pointerEvents='auto'; hit=document.elementFromPoint(e.clientX,e.clientY)===fr; } finally { fr.style.pointerEvents=pe; }   /* inside the part of the BG that shows (any turn, any zoom) */
  if(!hit) return;
  e.preventDefault(); e.stopPropagation(); if(e.stopImmediatePropagation) e.stopImmediatePropagation();
  _bgsStartMove(e,t.pid,t.sid,w);
}
/* A3: the drag itself (startLayerDrag's feel: 3 px dead zone, clamped, snapped, a turned destination's axes, one undo step) */
function _bgsStartMove(e,pid,sid,w){
  window._lbPressInPopup=true;   /* the click after the drag must not close the BG's pop-up */
  const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return;
  const r0=_bgsRec(p,s), inner=w&&w._bgsInner; if(!r0||!inner) return;
  const sw=Math.max(1,parseInt(s.w)||1920), sh=Math.max(1,parseInt(s.h)||1080);
  const k=(parseFloat(inner.style.width)||inner.offsetWidth||1)/sw, z=(typeof _fsPointerZoom==='function')?_fsPointerZoom(e):1;
  const f=_bgsFrame(p,s), st={x:r0.x,y:r0.y,w:r0.w,h:r0.h}, noSnap=!!e.shiftKey, sx=e.clientX, sy=e.clientY, u=(typeof _vpSnap==='function')?_vpSnap():null;
  /* the travel: inside the destination (a layer's rule); a BG bigger than it keeps covering it; never farther out than where it started */
  const span=function(o,len,fo,fl){ const a=(len<=fl)?fo:fo+fl-len, b=(len<=fl)?fo+fl-len:fo; return [Math.min(a,o),Math.max(b,o)]; };
  const RX=span(st.x,st.w,f.x,f.w), RY=span(st.y,st.h,f.y,f.h);
  const tx=[f.x,f.x+f.w-st.w,Math.round(f.x+(f.w-st.w)/2)], ty=[f.y,f.y+f.h-st.h,Math.round(f.y+(f.h-st.h)/2)];
  try{ const a=(typeof getAOI==='function')?getAOI(pid,sid):null, ox=a?a.x:0, oy=a?a.y:0, ow=a?a.w:sw, oh=a?a.h:sh;
    getLayerNums(pid).forEach(function(n){ if(!getL(pid,sid,n)) return; const q=getLayerSize(pid,sid,n); if(!q) return; tx.push(Math.round(ox+ow*(q.xf!==undefined?q.xf:(1-q.wf)/2))); ty.push(Math.round(oy+oh*(q.yf!==undefined?q.yf:(1-q.hf)/2))); }); }catch(err){}   /* the layers' left / top edges, as a layer snaps to the others */
  const SX=0.015*sw, SY=0.015*sh;   /* a layer's snap distance (1.5 % of the destination) */
  const snap=function(v,ts,th){ if(noSnap) return v; let b=v, d=th; ts.forEach(function(q){ const dd=Math.abs(v-q); if(dd<d){ d=dd; b=q; } }); return b; };
  const cl=function(v,R){ return Math.max(R[0],Math.min(R[1],v)); };
  const rot=((Math.round((typeof getRotation==='function')?(getRotation(pid,sid)||0):0)%360)+360)%360;
  let r=null, moved=false;
  function mv(ev){
    if(!moved&&Math.abs(ev.clientX-sx)<3&&Math.abs(ev.clientY-sy)<3) return;
    if(!moved){ moved=true; r=_bgsOwn(p,s); _bgsHold=r; }
    if(!r) return;
    let dx=(ev.clientX-sx)/z/k, dy=(ev.clientY-sy)/z/k;
    if(rot===90){ const q=dx; dx=dy; dy=-q; } else if(rot===180){ dx=-dx; dy=-dy; } else if(rot===270){ const q=dx; dx=-dy; dy=q; }
    r.x=Math.round(cl(snap(cl(st.x+dx,RX),tx,SX),RX)); r.y=Math.round(cl(snap(cl(st.y+dy,RY),ty,SY),RY));
    _bgsPaint(p,s); _bgsFrameSync(); _bgsSizeSync(true);
  }
  function up(){
    window.removeEventListener('mousemove',mv); window.removeEventListener('mouseup',up);
    _bgsHold=null;
    if(typeof _vpSwallowClick==='function') _vpSwallowClick();   /* the click after the press must not pick the destination (or drop the picked BG in Advanced) */
    if(!moved) return;
    if(typeof _vpPush==='function') _vpPush(u);
    if(typeof _isDirty!=='undefined'){ _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
    _bgsAfter();
  }
  window.addEventListener('mousemove',mv); window.addEventListener('mouseup',up);
}
/* ══ end 16lj-followup helpers ══ */
function triggerScreenImageUpload(sid,pid,mode){
  if(mode&&_bgsMode(sid,pid,mode)) return;   /* 16li-bgsrc: VIDEO / SOURCE; IMAGE (no mode) is the path below, unchanged */
  // Capture the content-label target (layer/content color mode) BEFORE
  // closeColorPop() nulls colorPopTarget, so the image can land on the label.
  const _labelEntry=(colorPopTarget&&colorPopTarget.labelEntry)||null;
  closeColorPop();
  // Images persist ONLY on customLibrary entries (custom names). Built-in
  // CONTENT labels live in a static array that never serializes — writing an
  // image there would look fine, then silently vanish on save/reload.
  if(_labelEntry && (typeof customLibrary==='undefined' || customLibrary.indexOf(_labelEntry)<0)){
    if(typeof showAlert==='function') showAlert({variant:'info',title:'Images need a custom type',message:'Images can be added to your own custom content types.\nCreate the layer with a Custom Name first, then add the image to it.\nBuilt-in types keep their color.'});
    return;
  }
  const isFirst=!pid||presets[0]&&presets[0].id===pid;
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';
  inp.onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{
      if(_labelEntry){
        pushUndo();
        _lbDownscaleImage(ev.target.result, 512, function(scaled){
          _labelEntry.img=scaled;   // logo image on the content type
          scheduleRender();
        });
        return;
      }
      if(typeof pushUndo==='function') pushUndo(); _lbqBgOne(pid,sid,isFirst);   /* 16lq-bgone */
      _bgsDrop(pid,sid);   /* 16li-bgsrc: the picture replaces a SOURCE BG */
      if(isFirst){
        const s=screens.find(x=>x.id===sid);
        if(s){s.bg=ev.target.result;s.color='#1a1a1a';}
      } else {
        setPColor(pid,sid,null,ev.target.result);closeColorPop();scheduleRender();return;
      }
      scheduleRender();
    };
    reader.readAsDataURL(file);
  };
  inp.click();
}
function _fsAssignBg(pid,sid,name){
  if(!pid||!sid) return;
  if(name&&!_fsMediaItem(name)&&_bgsRes(name)){ _bgsPick(pid,sid,name); selLayer={pid:pid,sid:sid,n:0}; _fsSetPropTab('layers'); scheduleRender(); renderFullscreen(); return; }   /* 16li-bgsrc: one behaviour with the pop-up's SOURCE (a clip / picture keeps the path below: VIDEO) */
  if(typeof pushUndo==='function') pushUndo();
  const ct=(typeof findContent==='function')?findContent(name):null;
  setBgName(pid,sid,name);
  if(ct&&typeof setPColor==='function'){ if(ct.img) setPColor(pid,sid,null,ct.img); else if(ct.c) setPColor(pid,sid,ct.c,null); }
  selLayer={pid:pid,sid:sid,n:0}; _fsSetPropTab('layers');   // 16jn: a dropped BG is picked like a layer, so the timeline takes it
  scheduleRender(); renderFullscreen();
}
