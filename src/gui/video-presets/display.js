/* ═══ gui/video-presets/display.js ═══ Video Presets, what is drawn: the Display output window ═══ */

/* ══ DISPLAY OUTPUT, stage 1 (build 16kk, 2026-09-21, Omar): canvas mirror ═══════════════════════════════════════════════════
   Video Presets > Advanced > Display sends ONLY the open preset to a clean second window (drag it onto the second
   monitor, double-click = full screen). A REFERENCE visualiser next to a hardware switcher, never a replacement.
   How: the output window holds a CLONE of the rendered tile (.screens-visual + the AUX / DSM band from #fs-canvas)
   in which every <video> is replaced by a <canvas> carrying the same inline placement styles. A requestAnimationFrame
   loop that runs IN THE OUTPUT WINDOW draws each editor <video> into its canvas with drawImage, so there is ONE
   decoder per clip and play / pause / seek / step / speed / loop follow by construction. Opacity (fades), filter
   (colour look), flips and crop follow because the canvas copies the editor element's inline style each frame.
   Isolation: everything lives in this block. Nothing here runs until Display is pressed; while the output is open a
   MutationObserver on #fs-canvas marks the clone stale (so no hooks inside renderFullscreen / _fsMountVideos /
   closeFullscreen), and the loop reads fsPresetId to go black when Advanced closes. READ-ONLY: getters only, no data
   setter, no pushUndo, no scheduleAutoSave, no storage. The clean look is CSS in the OUTPUT document only. */
var _dispWin=null, _dispPairs={}, _dispObs=null, _dispPoll=0, _dispRaf=0, _dispDirty=true, _dispLive=false, _dispK=1, _dispVW=0, _dispVH=0, _dispDpr=0, _dispErr=null, _dispStats={ticks:0,draws:0,syncs:0};
var _DISP_CLEAN_CSS=''
  +'html,body{margin:0 !important;padding:0 !important;width:100% !important;height:100% !important;min-width:0 !important;min-height:0 !important;background:#000 !important;overflow:hidden !important;display:block !important}'
  +'html.disp-nocursor,html.disp-nocursor *{cursor:none !important}'
  +'#disp-stage{position:absolute;left:0;top:0;width:max-content;transform-origin:0 0;pointer-events:none;user-select:none;-webkit-user-select:none}'
  +'#disp-stage,#disp-stage *{pointer-events:none !important;transition:none !important;animation:none !important}'
  +'#disp-stage .disp-tile{display:block;width:max-content;background:transparent}'
  /* the checkerboard, the padding look and the band rule */
  +'#disp-stage .screens-visual,#disp-stage .dsm-visual-row{background:none !important;border-color:transparent !important;box-shadow:none !important}'
  /* destination frames, selection / AOI outlines, hover cues */
  +'#disp-stage .screen-box{border-color:transparent !important;box-shadow:none !important;outline:none !important}'
  /* 16lc-fixes (Omar 2026-09-30: "the image i added to the Backdrop should also show on the output screen"): a backdrop is drawn
     as its box's own inline background (its picture, else its shaded box), so the see-through rule kept it off the output (black,
     only its labels). Every other box stays see-through; the backdrop keeps its background as the Advanced canvas draws it. */
  +'#disp-stage .screen-box:not(.lbbd-box){background:transparent !important}'
  +'#disp-stage .layer-chip,#disp-stage .chip-inner{outline:none !important}'
  /* square corners: the tile's 2 / 4 px rounding is editor dressing and grows with the output scale (a real destination has none) */
  +'#disp-stage .screen-box,#disp-stage .screen-inner,#disp-stage .layer-chip,#disp-stage .chip-inner,#disp-stage .chip-bg{border-radius:0 !important}'
  +'#disp-stage .layer-chip.lsel{z-index:3 !important}'
  +'#disp-stage .dsm-box{box-shadow:none !important}'
  /* labels: destination name / resolution, layer name / size, source name, BG tag, opacity / flip badges */
  /* 16kl (Omar): everything the preset SHOWS in the program shows on the output too: destination names and resolutions, layer tags, names and sizes, badges, and the AOI / blend / dead-space overlays when they are switched on in the editor (the body classes are copied over). Only controls and editing aids are hidden. */
  /* handles, reset buttons, AOI, blend, dead space, off-box hatching, full-picture outline, ghosts, crop lines, move symbol, any control */
  +'#disp-stage .rh,#disp-stage .lrh,#disp-stage .lc-reset,#disp-stage .chip-x{display:none !important}'
  +'#disp-stage .aoi-actions,#disp-stage .aoi-btn,#disp-stage .aoi-drag{display:none !important}'
  +'#disp-stage .fs-band,#disp-stage .fs-ovl-outline,#disp-stage .screen-box.screen-hidden,#disp-stage .move-symbol{display:none !important}'
  +'#disp-stage button,#disp-stage select,#disp-stage textarea,#disp-stage input:not(.blend-label *):not(.dead-label *):not(.aoi-dim-row *),#disp-stage .preset-header,#disp-stage .dsm-toolbar{display:none !important}';   /* number boxes inside an information overlay ARE the information, so they stay */
function _dispIsOpen(){ try{ return !!(_dispWin&&!_dispWin.closed); }catch(e){ return false; } }
function _dispBtnSync(){ const b=document.getElementById('fs-display-btn'); if(!b) return; const on=_dispIsOpen(); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); }
function _dispOpen(){
  if(_dispIsOpen()) return;
  let w=null; try{ w=window.open('','lb-display','popup,width=1280,height=480'); }catch(e){ w=null; }
  if(!w){ showAlert({variant:'warning',title:'Display window blocked',message:'The browser blocked the Display window.\nAllow pop-ups for this page, then press Display again.'}); return; }
  try{ _dispBuildDoc(w); }catch(e){ try{ w.close(); }catch(e2){} showAlert({variant:'warning',title:'Display output',message:'The Display window could not be prepared. Close it and press Display again.'}); return; }
  _dispWin=w; _dispPairs={}; _dispDirty=true; _dispLive=false; _dispVW=0; _dispVH=0; _dispDpr=0; _dispErr=null; _dispStats={ticks:0,draws:0,syncs:0};
  const src=document.getElementById('fs-canvas');
  if(src&&typeof MutationObserver==='function'){ _dispObs=new MutationObserver(_dispOnMutations); _dispObs.observe(src,{subtree:true,childList:true,attributes:true,characterData:true}); }
  _dispPoll=setInterval(_dispWatch,400);
  window.addEventListener('pagehide',_dispClose);   /* reloading or closing the editor closes the output */
  _dispRaf=w.requestAnimationFrame(_dispTick);
  _dispBtnSync();
}
function _dispClose(){ const w=_dispWin; _dispTeardown(); try{ if(w&&!w.closed) w.close(); }catch(e){} }
function _dispTeardown(){
  if(_dispObs){ try{ _dispObs.disconnect(); }catch(e){} _dispObs=null; }
  if(_dispPoll){ clearInterval(_dispPoll); _dispPoll=0; }
  try{ if(_dispRaf&&_dispWin&&!_dispWin.closed) _dispWin.cancelAnimationFrame(_dispRaf); }catch(e){}
  _dispRaf=0; window.removeEventListener('pagehide',_dispClose);
  _dispWin=null; _dispPairs={}; _dispLive=false; _dispBtnSync();
}
/* editor-side watchdog (only while open): un-lights the button when the user closes the output, re-arms a reloaded output */
function _dispWatch(){
  if(!_dispIsOpen()){ _dispTeardown(); return; }
  try{ const w=_dispWin; if(!w.document.getElementById('disp-stage')){ _dispBuildDoc(w); _dispPairs={}; _dispDirty=true; _dispLive=false; _dispVW=0; try{ w.cancelAnimationFrame(_dispRaf); }catch(e){} _dispRaf=w.requestAnimationFrame(_dispTick); } }catch(e){}
}
/* the output document: standards mode, the app's own stylesheet rules (so the clone draws exactly like the tile), then the
   output-only clean CSS. No keys, no clicks: the only gesture is a double-click for full screen; the cursor hides after 2 s */
function _dispBuildDoc(w){
  const d=w.document;
  d.open(); d.write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>AV Look Book · Display</title></head><body></body></html>'); d.close();
  let css='';
  for(let i=0;i<document.styleSheets.length;i++){ let rules; try{ rules=document.styleSheets[i].cssRules; }catch(e){ continue; } if(!rules) continue; for(let j=0;j<rules.length;j++){ css+=rules[j].cssText+'\n'; } }
  const a=d.createElement('style'); a.id='disp-app-css'; a.textContent=css; d.head.appendChild(a);
  const c=d.createElement('style'); c.id='disp-clean-css'; c.textContent=_DISP_CLEAN_CSS; d.head.appendChild(c);
  const st=d.createElement('div'); st.id='disp-stage'; d.body.appendChild(st);
  let curT=0;
  const wake=function(){ d.documentElement.classList.remove('disp-nocursor'); if(curT) w.clearTimeout(curT); curT=w.setTimeout(function(){ d.documentElement.classList.add('disp-nocursor'); },2000); };
  d.addEventListener('mousemove',wake); wake();
  d.addEventListener('dblclick',function(ev){ ev.preventDefault(); try{ if(d.fullscreenElement) d.exitFullscreen(); else { const r=d.documentElement.requestFullscreen(); if(r&&r.catch) r.catch(function(){}); } }catch(e){} });
  d.addEventListener('contextmenu',function(ev){ ev.preventDefault(); });
  w.addEventListener('pagehide',function(){ setTimeout(_dispWatch,60); });   /* the user closed the output: un-light the button at once (the editor's own timer; the 400 ms watchdog is the fallback) */
}
/* anything that changes the tile marks the clone stale; a <video>'s own attributes (fade opacity, look filter, re-fit) are
   copied per frame by _dispDraw, so they never force a re-clone */
function _dispOnMutations(recs){ for(let i=0;i<recs.length;i++){ const r=recs[i]; if(r.type==='attributes'&&r.target&&r.target.tagName==='VIDEO') continue; _dispDirty=true; return; } }
/* deep clone into the output document WITHOUT ever cloning a <video> (a cloned one would open a second decoder): a video
   becomes its canvas, kept across re-clones by its _fsVideoEls key so the picture never blinks. Inline on* handlers are dropped */
function _dispClone(n,d,old,next){
  if(n.nodeType!==1) return d.importNode(n,false);
  if(n.tagName==='VIDEO'){
    const key=(n.dataset&&n.dataset.key)||('?'+Object.keys(next).length);
    let p=old[key];
    if(!p||p.cv.ownerDocument!==d){ const cv=d.createElement('canvas'); cv.width=2; cv.height=2; const cx=cv.getContext('2d'); cx.globalCompositeOperation='copy'; p={cv:cv,ctx:cx,vid:null,css:null,t:-1,seek:false,ready:false,idle:0,resize:true,dead:false,cover:null,coverTried:false,coverDone:false,settle:0}; }
    if(p.vid!==n){ p.vid=n; p.t=-1; p.ready=false; p.dead=false; p.cover=null; p.coverTried=false; p.coverDone=false; p.settle=4; }
    p.cv.className=n.className; p.cv.setAttribute('data-key',key); p.css=null; p.resize=true;
    next[key]=p; return p.cv;
  }
  const c=d.importNode(n,false);
  if(c.attributes){ for(let i=c.attributes.length-1;i>=0;i--){ const an=c.attributes[i].name; if(an.length>2&&an.slice(0,2)==='on') c.removeAttribute(an); } }
  for(let k=n.firstChild;k;k=k.nextSibling) c.appendChild(_dispClone(k,d,old,next));
  return c;
}
function _dispSync(){
  const w=_dispWin, d=w.document, stage=d.getElementById('disp-stage'); if(!stage) return;
  _dispStats.syncs++;
  const src=document.getElementById('fs-canvas');
  if(!_dispLive||!src){ stage.replaceChildren(); _dispPairs={}; return; }   /* Advanced is closed: black, the window stays */
  if(d.body.className!==document.body.className) d.body.className=document.body.className;   /* skin / view classes the tile CSS keys on */
  const skin=document.body.getAttribute('data-skin'); if(skin!=null) d.body.setAttribute('data-skin',skin); else d.body.removeAttribute('data-skin');
  const old=_dispPairs, next={};
  const tile=d.createElement('div'); tile.className='disp-tile';
  src.querySelectorAll('.screens-visual,.dsm-visual-row').forEach(function(n){ tile.appendChild(_dispClone(n,d,old,next)); });
  stage.replaceChildren(tile);
  _dispPairs=next; _dispVW=0;   /* forces a re-fit (the picture's bounding box may have changed) on this same frame */
}
/* uniform fit of the REAL bounding box of the picture (every shown destination + every AUX / DSM box), centred on black */
function _dispFit(){
  const w=_dispWin, d=w.document, stage=d.getElementById('disp-stage'); if(!stage) return;
  const W=w.innerWidth||1, H=w.innerHeight||1;
  _dispVW=w.innerWidth; _dispVH=w.innerHeight; _dispDpr=w.devicePixelRatio||1;
  stage.style.transform='none';
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  stage.querySelectorAll('.screen-box:not(.screen-hidden),.dsm-box').forEach(function(e){ const r=e.getBoundingClientRect(); if(!(r.width>0)||!(r.height>0)) return; if(r.left<x0) x0=r.left; if(r.top<y0) y0=r.top; if(r.right>x1) x1=r.right; if(r.bottom>y1) y1=r.bottom; });
  if(!(x1>x0)||!(y1>y0)){ _dispK=1; stage.style.clipPath=''; return; }
  { const sr=stage.getBoundingClientRect(); stage.style.clipPath='inset('+(y0-sr.top).toFixed(2)+'px '+(sr.right-x1).toFixed(2)+'px '+(sr.bottom-y1).toFixed(2)+'px '+(x0-sr.left).toFixed(2)+'px)'; }   /* nothing (a border, a shadow) is drawn outside the picture's outer box */
  const k=Math.min(W/(x1-x0),H/(y1-y0)); _dispK=k;
  stage.style.transform='translate('+((W-(x1-x0)*k)/2-x0*k).toFixed(3)+'px,'+((H-(y1-y0)*k)/2-y0*k).toFixed(3)+'px) scale('+k.toFixed(5)+')';
  Object.keys(_dispPairs).forEach(function(key){ _dispPairs[key].resize=true; });
}
/* one clip, one frame: copy the editor element's inline style (placement, crop, flip, opacity, filter) when it changed, size
   the canvas for the pixels it really covers on this monitor (never above the clip's own size), then copy the current frame */
function _dispDraw(p,key){
  const v=p.vid, cv=p.cv; if(!v||!cv) return;
  const css=v.style.cssText; if(css!==p.css){ p.css=css; cv.style.cssText=css; p.resize=true; }
  const dead=!!v.error||(v.readyState>=1&&!v.videoWidth);   /* a clip this app cannot decode (ProRes, HAP): its cover picture instead */
  if(dead!==p.dead){ p.dead=dead; p.resize=true; p.t=-1; p.coverDone=false; }
  if(dead&&!p.cover&&!p.coverTried){ p.coverTried=true; const q=_fsKeyParts(key); const nm=q.n?getL(q.pid,q.sid,q.n):((typeof getBgName==='function')?getBgName(q.pid,q.sid):''); const it=nm?_fsMediaItem(nm):null; if(it&&it.img){ p.cover=new Image(); p.cover.src=it.img; } }
  const sw=dead?((p.cover&&p.cover.naturalWidth)||0):(v.videoWidth||0), sh=dead?((p.cover&&p.cover.naturalHeight)||0):(v.videoHeight||0);
  if(p.resize&&sw&&sh){
    p.resize=false;
    const s=_dispK*_dispDpr;
    const f=(v.style.objectFit==='none')?1:Math.min(1,Math.max((cv.offsetWidth*s)/sw,(cv.offsetHeight*s)/sh));
    const of=v.style.objectFit; let bw, bh;
    if(of&&of!=='fill'){ bw=sw; bh=sh; }   /* contain / cover / none: the bitmap keeps the clip's exact shape, so the picture is never bent */
    else { bw=Math.max(2,Math.min(sw,Math.ceil(sw*f/16)*16)); bh=Math.max(2,Math.min(sh,Math.ceil(sh*f/16)*16)); }
    if(cv.width!==bw||cv.height!==bh){ cv.width=bw; cv.height=bh; p.ctx.globalCompositeOperation='copy'; p.t=-1; p.coverDone=false; }
  }
  if(!sw||!sh) return;
  if(dead){ if(!p.coverDone&&p.cover&&p.cover.complete){ try{ p.ctx.drawImage(p.cover,0,0,cv.width,cv.height); }catch(e){} p.coverDone=true; } return; }
  const t=v.currentTime, ready=v.readyState>=2;
  /* playing: every output frame. Paused: when the time moved (scrub, step, stop), while a seek is landing and for a few frames
     after it (the decoder can hand the new picture over a moment later), and twice a second regardless */
  if(v.paused&&(t!==p.t||p.seek||v.seeking||!p.ready)) p.settle=4;
  if(!v.paused||p.settle>0||(++p.idle>=30)){
    try{ p.ctx.drawImage(v,0,0,cv.width,cv.height); _dispStats.draws++; }catch(e){ _dispErr=String((e&&e.message)||e); }   /* no frame decoded yet = the browser draws nothing and the canvas keeps what it had */
    p.t=t; p.seek=v.seeking; p.ready=ready; p.idle=0; if(p.settle>0) p.settle--;
  }
}
/* runs on the OUTPUT window's requestAnimationFrame, so drawing is paced by the monitor the picture is on */
function _dispTick(){
  _dispRaf=0;
  if(!_dispIsOpen()){ _dispTeardown(); return; }
  const w=_dispWin;
  try{
    _dispStats.ticks++;
    const ov=document.getElementById('fs-overlay');
    const live=!!fsPresetId&&!!ov&&ov.style.display!=='none';
    if(live!==_dispLive){ _dispLive=live; _dispDirty=true; }
    if(_dispDirty){ _dispDirty=false; _dispSync(); }
    if(w.innerWidth!==_dispVW||w.innerHeight!==_dispVH||(w.devicePixelRatio||1)!==_dispDpr) _dispFit();
    if(_dispLive){ const ks=Object.keys(_dispPairs); for(let i=0;i<ks.length;i++) _dispDraw(_dispPairs[ks[i]],ks[i]); }
  }catch(e){ _dispErr=String((e&&e.message)||e); try{ console.warn('Display output closed after an error: '+_dispErr); }catch(e2){} _dispClose(); return; }   /* fail closed: never loop on an error */
  try{ _dispRaf=w.requestAnimationFrame(_dispTick); }catch(e){}
}
