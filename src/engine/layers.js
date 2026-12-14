/* ═══ engine/layers.js ═══ a layer's record: content, size, place, crop, mask, AOI, effects, rotation, order, name ═══ */
var _lfxLock=true;   // 16js: a layer keeps the picture's shape unless you unlock it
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
var _FS_LM_DEF=Object.freeze({fit:'fit',in:0,out:null,speed:100,loop:true,level:100,hue:0,sat:0,bri:0,con:0,bw:false,neg:false,sepia:false,fadeIn:0,fadeOut:0,crop:null,zoom:100,zoomV:null,panX:0,panY:0});   // 16jq: crop = {x,y,w,h} source px; zoom %; pan px
let _copiedAOI=null;


// ── Copy / Paste / Reset helpers for properties panel ──────────────────────
const _cpBuf={size:null,pos:null,rot:null,crop:null,layerSize:null,layerPos:null};

// Snapshot of values at the moment a preset was opened — reset targets these
const _fsPanelSnap = {};

// Table-cell commit for layer content: one blur-with-change = one undo step.
// (Direct setL stays snapshot-free — bulk ops like paste push their own.)
function homeSetL(pid,sid,n,v){
  if(v&&_lbsSrcNameRefused(v)){ lbSay('draw the table now'); return; }   /* 16ls-onename */
  const _lbwChg=(getL(pid,sid,n)||'')!==(v||'');   /* 16lw-typedlib */
  if(typeof pushUndo==='function' && _lbwChg) pushUndo();
  setL(pid,sid,n,v);
  if(_lbwChg&&v&&getL(pid,sid,n)===v) _lbwTypedLib(v);   /* 16lw-typedlib: in this same undo step */
  if(v&&typeof _fsSnapAspect==='function') _fsSnapAspect(pid,sid,n);   // 16js: a locked window takes the new picture's shape
}
function getL(pid,sid,n){return((presets.find(p=>p.id===pid)||{}).layers[sid]||{})[n]||null}

function setL(pid,sid,n,v){
  if(v&&_bdIsId(sid)) return;   /* 16kx-backdrop: takes no layer */
  if(v&&_lbsSrcNameRefused(v)) return;   /* 16ls-onename */
  const p=presets.find(p=>p.id===pid);if(!p)return;
  if(!p.layers[sid]){ if(v===null||v===undefined||v==='') return; p.layers[sid]={}; }   /* unsaved-16ks3: clearing a layer that is not there writes nothing (an empty table cell clicked into and left) */
  if(v===null)delete p.layers[sid][n];
  else { const _wasEmpty=!p.layers[sid][n], _was=p.layers[sid][n]; p.layers[sid][n]=v; if(_wasEmpty&&typeof _lbPlaceNewLayer==='function') _lbPlaceNewLayer(pid,sid,n); else if(_was!==v){ const _lm=p.layerMedia&&p.layerMedia[sid]&&p.layerMedia[sid][n]; if(_lm&&_lm.crop) delete _lm.crop; } }   /* 16lq-cropreset (#13, "yes"): the source crop is in the old source's pixels */   /* round 3: new layer = centred PIP */
}
// round 3 (Omar, 2026-09-21): the default for a NEW layer. An empty slot that gets content starts as a CENTRED PIP sized from half
// the destination: half the width and half the height for plain content; for a picture or a clip with the aspect
// lock on, half the width with the height following the picture's shape, never larger than the destination
// (_lfxFitLocked). Whatever a removed layer left behind in the slot (its old size, position and mask) no longer
// comes back with the next layer; the slot's custom name stays. Runs inside setL, so every way of giving a layer
// its first content gets the same rule (table, layer panel, Advanced drop / pick, phone) and it rides the caller's
// undo step. Replacing the content of a layer that already has some does not come through here.
function _lbPlaceNewLayer(pid,sid,n){
  const p=presets.find(x=>x.id===pid); const s=(typeof screens!=='undefined'&&Array.isArray(screens))?screens.find(x=>x.id===sid):null;
  if(!p||!s||!(n>0)) return;
  const sw=parseInt(s.w)||1920, sh=parseInt(s.h)||1080;
  if(p.crops&&p.crops[sid]&&p.crops[sid][n]) delete p.crops[sid][n];
  let w=Math.round(sw/2), h=Math.round(sh/2);
  if(typeof _lfxLock!=='undefined'&&_lfxLock&&typeof _lfxCropDims==='function'&&typeof _lfxFitLocked==='function'){
    let cd=null; try{ cd=_lfxCropDims(pid,sid,n); }catch(e){ cd=null; }
    if(cd&&cd.cw>0&&cd.ch>0){ const f=_lfxFitLocked(w,Math.round(w*cd.ch/cd.cw),cd.ch/cd.cw,sw,sh); w=Math.min(sw,f.w); h=Math.min(sh,f.h); }
  }
  if(!p.layerSizes) p.layerSizes={};
  if(!p.layerSizes[sid]) p.layerSizes[sid]={};
  const nm=p.layerSizes[sid][n]&&p.layerSizes[sid][n].name;
  const _cbB=_cbBox(pid,sid);   /* 16lg-blend-fix (A1, Omar 2026-10-08): on a combined screen's master, centred on the WHOLE combined screen (0..1, the destination itself, for everyone else) */
  p.layerSizes[sid][n]={wf:w/sw,hf:h/sh,xf:((_cbB.x0+_cbB.x1)*sw-w)/2/sw,yf:((_cbB.y0+_cbB.y1)*sh-h)/2/sh};
  if(nm) p.layerSizes[sid][n].name=nm;
}



// Per-layer size overrides (relative to screen box, stored as fraction 0-1)

function getLayerSize(pid,sid,n){const p=presets.find(p=>p.id===pid);return(p&&p.layerSizes&&p.layerSizes[sid]&&p.layerSizes[sid][n])||null}
// ── AOI helpers ──────────────────────────────────────────────────────────────

function getAOI(pid,sid){
  const p=presets.find(x=>x.id===pid);if(!p)return null;
  if(!p.aoi||!p.aoi[sid]||!p.aoi[sid].enabled) return null;
  return p.aoi[sid];
}

/* a layer leaves its place in one preset; an Undo step only when there was one */
function layerGone(pid,sid,n){ const p=presets.find(function(x){ return x.id===pid; }), L=p&&p.layers&&p.layers[sid]; if(!L) return; if(L[n]) pushUndo(); delete L[n]; }
function setAOI(pid,sid,fields){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop */
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.aoi)p.aoi={};
  if(!p.aoi[sid]){
    const s=screens.find(x=>x.id===sid);
    p.aoi[sid]={enabled:false,x:0,y:0,w:parseInt(s?.w||1920),h:parseInt(s?.h||1080)};
  }
  Object.assign(p.aoi[sid],fields);
}

function copyAOI(pid,sid){
  const p=presets.find(x=>x.id===pid);if(!p||!p.aoi||!p.aoi[sid])return;
  _copiedAOI=Object.assign({},p.aoi[sid]);
  lbSay('what is picked changed'); // refresh so paste button activates
}

// One-click "Fit Output Format" preset — sets AOI to the full destination
// dimensions (x:0, y:0, w:s.w, h:s.h) and enables it. Equivalent to
// Aquilon's "Fit Output Format" mode. User can then add overscan manually
// by editing the W/H/X/Y fields.
function fsFitAOIToOutput(pid, sid){
  const s=screens.find(x=>x.id===sid); if(!s) return;
  const p=presets.find(x=>x.id===pid); if(!p) return;
  pushUndo();
  if(!p.aoi) p.aoi={};
  p.aoi[sid]={enabled:true, x:0, y:0, w:parseInt(s.w), h:parseInt(s.h)};
  scheduleRender();
}

function pasteAOI(pid,sid){
  if(!_copiedAOI)return;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.aoi)p.aoi={};
  // Clamp pasted AOI to target screen bounds
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const w=Math.min(_copiedAOI.w,sw);
  const h=Math.min(_copiedAOI.h,sh);
  const x=Math.min(_copiedAOI.x,sw-w);
  const y=Math.min(_copiedAOI.y,sh-h);
  pushUndo();
  p.aoi[sid]={enabled:true,x,y,w,h};
  scheduleRender();
}

function toggleAOI(pid,sid){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  pushUndo();   /* R3-DEST-FEATURES: AOI on / off is one undo step */
  if(!p.aoi)p.aoi={};
  if(!p.aoi[sid]) p.aoi[sid]={enabled:false,x:0,y:0,w:parseInt(s.w),h:parseInt(s.h)};
  p.aoi[sid].enabled=!p.aoi[sid].enabled;
  // When enabling, reset to full screen
  if(p.aoi[sid].enabled){
    p.aoi[sid].x=0;p.aoi[sid].y=0;
    p.aoi[sid].w=parseInt(s.w);p.aoi[sid].h=parseInt(s.h);
  }
  scheduleRender();
}

// ── Crop helpers ─────────────────────────────────────────────────────────────
// Crop trims pixels off the input source before display (T/B/L/R in pixels)

function getCrop(pid,sid,n){
  const p=presets.find(x=>x.id===pid);
  return(p&&p.crops&&p.crops[sid]&&p.crops[sid][n])||{t:0,b:0,l:0,r:0};
}

// ── Crop-aware layer geometry (2026-09-13, 16fh) ────────────────────────────
// Crop is stored as % of the layer BOX and hidden with clip-path, so the
// cropped strip carries no picture. The box may therefore hang off the
// destination by exactly the cropped amount while the VISIBLE part stays
// inside — that is what lets a cropped PIP reach the far edge. Bounds are
// in the same fraction space as lsz.xf/yf. Single source of truth for every
// position clamp (setter, renderers, drag/resize, panel inputs, mobile).
function _layerPosBounds(pid,sid,n,wf,hf){
  const cr=getCrop(pid,sid,n)||{};
  const l=(cr.l||0)/100, r=(cr.r||0)/100, t=(cr.t||0)/100, b=(cr.b||0)/100;
  const _cb=_cbBox(pid,sid);   /* 16lg-blend (R5): a combined screen's master ranges over the whole combined screen (0..1 for everyone else, as before) */
  return {minX:_cb.x0-wf*l, maxX:_cb.x1-wf*(1-r), minY:_cb.y0-hf*t, maxY:_cb.y1-hf*(1-b)};
}
function _clampLayerPos(pid,sid,n,wf,hf,xf,yf){
  const bd=_layerPosBounds(pid,sid,n,wf,hf);
  return {xf:Math.max(bd.minX,Math.min(bd.maxX,xf)), yf:Math.max(bd.minY,Math.min(bd.maxY,yf))};
}
// Visible (post-crop) pixel size of a layer — what the chip label shows.
function _layerVisibleSize(pid,sid,n,sw,sh,wf,hf){
  const cr=getCrop(pid,sid,n)||{};
  const lw=Math.round(sw*wf), lh=Math.round(sh*hf);
  const w=lw-Math.round(lw*(cr.l||0)/100)-Math.round(lw*(cr.r||0)/100);
  const h=lh-Math.round(lh*(cr.t||0)/100)-Math.round(lh*(cr.b||0)/100);
  return {w:Math.max(0,w), h:Math.max(0,h)};
}

// round 3 (Omar, 2026-09-21): mask limit. Each side 0..99 % and opposite sides together never more than 99 %, so a layer can be
// masked down to a sliver but can never disappear. The side being edited gives way; when both sides of a pair
// arrive together (paste) the bottom / right one does. Every mask writer goes through setCrop, so this is the one rule.
function _lbCropLimit(prev,fields){
  const out=Object.assign({t:0,b:0,l:0,r:0},prev||{},fields||{});
  ['t','b','l','r'].forEach(function(k){ let v=parseFloat(out[k]); if(!isFinite(v)||v<0) v=0; out[k]=Math.min(99,v); });
  [['t','b'],['l','r']].forEach(function(pr){
    const a=pr[0], b=pr[1]; if(out[a]+out[b]<=99) return;
    const give=(fields&&(a in fields)&&!(b in fields))?a:b;
    const keep=(give===a)?b:a;
    out[give]=Math.max(0,99-out[keep]);
  });
  return out;
}
function setCrop(pid,sid,n,fields){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.crops)p.crops={};
  if(!p.crops[sid])p.crops[sid]={};
  const prev=p.crops[sid][n]||{t:0,b:0,l:0,r:0};
  p.crops[sid][n]=_lbCropLimit(prev,fields);   /* round 3: 99 % rule */
  // A crop change moves the bounds — keep any stored position inside them.
  const ls=p.layerSizes&&p.layerSizes[sid]&&p.layerSizes[sid][n];
  if(ls&&ls.xf!==undefined&&ls.wf!==undefined){
    const c=_clampLayerPos(pid,sid,n,ls.wf,ls.hf,ls.xf,ls.yf); ls.xf=c.xf; ls.yf=c.yf;
  }
}
function _lfxNorm(f){
  f=f||{};
  const c=(v,lo,hi,d)=>{ v=Math.round(+v); return isNaN(v)?d:Math.max(lo,Math.min(hi,v)); };
  const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?String(v).toLowerCase():d;
  const e=f.edge||{}, s=f.shadow||{}, D=_LFX_DEF;
  return {op:c(f.op,0,256,256), flipH:!!f.flipH, flipV:!!f.flipV,
    edge:{on:!!e.on, color:hex(e.color,D.edge.color), op:c(e.op,0,256,256), h:c(e.h,0,400,D.edge.h), v:c(e.v,0,400,D.edge.v), round:!!e.round, radius:c(e.radius,0,2000,D.edge.radius)},
    shadow:{on:!!s.on, color:hex(s.color,D.shadow.color), op:c(s.op,0,256,D.shadow.op), x:c(s.x,-2000,2000,D.shadow.x), y:c(s.y,-2000,2000,D.shadow.y)}};
}
function _lfxDefault(){ return _lfxNorm(_LFX_DEF); }
function getLayerFx(pid,sid,n){
  const p=presets.find(x=>x.id===pid);
  const raw=p&&p.layerFx&&p.layerFx[sid]&&p.layerFx[sid][n];
  if(!raw) return _lfxDefault();
  const d=_lfxDefault();
  return _lfxNorm(Object.assign(d, raw, {edge:Object.assign(d.edge, raw.edge||{}), shadow:Object.assign(d.shadow, raw.shadow||{})}));
}
// fields may be partial and nested-partial: {op:128} / {edge:{on:true,h:12}} / {flipH:true}
function setLayerFx(pid,sid,n,fields){
  const p=presets.find(x=>x.id===pid); if(!p||!fields) return;
  const cur=getLayerFx(pid,sid,n);
  if(fields.edge) Object.assign(cur.edge, fields.edge);
  if(fields.shadow) Object.assign(cur.shadow, fields.shadow);
  Object.keys(fields).forEach(k=>{ if(k!=='edge'&&k!=='shadow') cur[k]=fields[k]; });
  const nx=_lfxNorm(cur);
  if(JSON.stringify(nx)===JSON.stringify(_lfxDefault())){
    if(p.layerFx&&p.layerFx[sid]){
      delete p.layerFx[sid][n];
      if(!Object.keys(p.layerFx[sid]).length) delete p.layerFx[sid];
      if(!Object.keys(p.layerFx).length) delete p.layerFx;
    }
    return;
  }
  if(!p.layerFx) p.layerFx={};
  if(!p.layerFx[sid]) p.layerFx[sid]={};
  p.layerFx[sid][n]=nx;
}

function setLayerName(pid,sid,n,name){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.layerSizes)p.layerSizes={};
  if(!p.layerSizes[sid])p.layerSizes[sid]={};
  if(!p.layerSizes[sid][n])p.layerSizes[sid][n]={wf:0.5,hf:0.5,xf:0.25,yf:0.25};
  if(name&&name.trim()) p.layerSizes[sid][n].name=name.trim();
  else delete p.layerSizes[sid][n].name;
  try{ _scheduleDirtyCheck(); scheduleAutoSave(); }catch(e){}   /* 16ks-merge-u4 */
}

function removeLayerGlobally(pid,sid,n){
  /* 16kt: a normal undo step, like every other removal in the app. Nothing to remove = no step. */
  const _rgHas=o=>!!(o&&o[sid]&&Object.prototype.hasOwnProperty.call(o[sid],n));
  if(presets.some(p=>_rgHas(p.layers)||_rgHas(p.layerSizes)||_rgHas(p.crops)||_rgHas(p.layerFx))&&typeof pushUndo==='function') pushUndo();
  presets.forEach(p=>{
    if(p.layers&&p.layers[sid]) delete p.layers[sid][n];
    if(p.layerSizes&&p.layerSizes[sid]) delete p.layerSizes[sid][n];
    if(p.crops&&p.crops[sid]) delete p.crops[sid][n];
    if(p.layerFx&&p.layerFx[sid]) delete p.layerFx[sid][n];
  });
  lbSay('a layer is gone'); selLayer=null;
  scheduleRender();
}

function setLayerSize(pid,sid,n,wf,hf,xf,yf){
  const p=presets.find(p=>p.id===pid);if(!p)return;
  if(!p.layerSizes)p.layerSizes={};
  if(!p.layerSizes[sid])p.layerSizes[sid]={};
  const prev=p.layerSizes[sid][n]||{};
  const s=screens.find(x=>x.id===sid);
  const sw=s?parseInt(s.w):1920, sh=s?parseInt(s.h):1080;
  const minWf=Math.min(1, 67/sw), minHf=Math.min(1, 67/sh);
  const _cbM=_cbMaxF(pid,sid);   /* 16lg-blend (R5): a combined master's layer may be as big as the combined screen (1 = its own size otherwise) */
  wf=Math.max(minWf,Math.min(_cbM.w,wf));
  hf=Math.max(minHf,Math.min(_cbM.h,hf));
  const bnd=_layerPosBounds(pid,sid,n,wf,hf);
  xf=(xf!==undefined)?Math.max(bnd.minX,Math.min(bnd.maxX,xf)):(prev.xf!==undefined?prev.xf:(1-wf)/2);
  yf=(yf!==undefined)?Math.max(bnd.minY,Math.min(bnd.maxY,yf)):(prev.yf!==undefined?prev.yf:(1-hf)/2);
  const prevName=p.layerSizes[sid][n]?p.layerSizes[sid][n].name:undefined;
  p.layerSizes[sid][n]={wf,hf,xf,yf};
  if(prevName!==undefined) p.layerSizes[sid][n].name=prevName;
  // Keep open layer panel in sync
  lbSay('a layer has a new size',pid,sid,n,Math.round(sw*wf),Math.round(sh*hf));
}

// ── Layer position reset (per-screen + per-layer) ───────────────────────
// Clears stored layerSize entries so the natural staggered defaults from
// _rcChip OFFSETS take over again. Both helpers call pushUndo first so
// the operation is reachable via the toolbar undo arrow.
function resetLayerPosition(pid,sid,n){
  const p=presets.find(x=>x.id===pid);if(!p||!p.layerSizes||!p.layerSizes[sid])return;
  if(p.layerSizes[sid][n]==null)return; // already at default — no-op
  pushUndo();
  // Keep the custom name (same record) — reset geometry only.
  const nm=p.layerSizes[sid][n].name;
  if(nm) p.layerSizes[sid][n]={wf:0.5,hf:0.5,name:nm};
  else delete p.layerSizes[sid][n];
  // If this leaves an empty per-screen map, prune it so the data model
  // stays tidy (matches the shape of an untouched screen).
  if(Object.keys(p.layerSizes[sid]).length===0) delete p.layerSizes[sid];
  scheduleRender();
  if(fsPresetId) lbSay('draw Advanced now');
}
function resetAllLayerPositions(pid,sid){
  const p=presets.find(x=>x.id===pid);if(!p||!p.layerSizes||!p.layerSizes[sid])return;
  if(Object.keys(p.layerSizes[sid]).length===0)return; // already clean
  pushUndo();
  // Clear GEOMETRY only — custom layer names live in the same record and must
  // survive a layout reset. A kept record needs explicit default size (the
  // renderer reads wf/hf off any truthy record); dropping xf/yf sends the
  // position back to the cycle-of-4 stagger default.
  Object.keys(p.layerSizes[sid]).forEach(n=>{
    const nm=p.layerSizes[sid][n]&&p.layerSizes[sid][n].name;
    if(nm) p.layerSizes[sid][n]={wf:0.5,hf:0.5,name:nm};
    else delete p.layerSizes[sid][n];
  });
  if(Object.keys(p.layerSizes[sid]).length===0) delete p.layerSizes[sid];
  scheduleRender();
  if(fsPresetId) lbSay('draw Advanced now');
}
function getRotation(pid, sid){
  const p=pid?presets.find(x=>x.id===pid):null;
  if(p && p.rotations && p.rotations[sid]!==undefined && p.rotations[sid]!==null) {
    return parseFloat(p.rotations[sid])||0;
  }
  const s=screens.find(x=>x.id===sid);
  return s ? parseFloat(s.rotation||0) : 0;
}
function setRotation(pid, sid, val, opts){
  const v=Math.max(-360, Math.min(360, parseFloat(val)||0));
  const s=screens.find(x=>x.id===sid);
  if(!s) return;
  // Snapshot the previous effective rotation so we can detect an orthogonal
  // flip (when effective width and height swap places) and reflow positions.
  const prevRot = getRotation(pid, sid);
  if(isGlobalPreset(pid)){
    // Editing P01 → updates the global default. Clear P01's own override
    // (if any) so it inherits the new global cleanly.
    s.rotation = v;
    const p=presets.find(x=>x.id===pid);
    if(p && p.rotations) delete p.rotations[sid];
  } else {
    // Per-preset override on any preset other than P01.
    const p=presets.find(x=>x.id===pid);
    if(p){
      if(!p.rotations) p.rotations={};
      p.rotations[sid]=v;
    }
  }
  // Auto-reflow: if rotation crossed an orthogonal boundary the screen's
  // effective W×H swapped, so stored positions are now stale. Repack affected
  // presets cleanly. When editing P01, repack every preset that inherits
  // (has no override) — their inherited rotation changed too.
  const newRot = getRotation(pid, sid);
  const prevSwap = ((Math.abs(prevRot)%180)>=45) && ((Math.abs(prevRot)%180)<135);
  const nextSwap = ((Math.abs(newRot)%180)>=45) && ((Math.abs(newRot)%180)<135);
  if(!(opts && opts.reflow==='none') && prevSwap !== nextSwap){
    if(isGlobalPreset(pid)){
      presets.forEach(p=>{
        const hasOverride = p.rotations && p.rotations[sid]!==undefined && p.rotations[sid]!==null;
        if(!hasOverride) repackPositions(p.id);
      });
    } else {
      repackPositions(pid);
    }
  }
}
/* a destination's layers back inside it (its own 0..1 box, the mask allowance kept), straight in the data */
function _cbClampOwn(p,sid){
  const L=p&&p.layerSizes&&p.layerSizes[sid]; if(!L) return;
  const s=screens.find(function(x){ return x.id===sid; }), sw=Math.max(1,parseInt(s&&s.w)||1920), sh=Math.max(1,parseInt(s&&s.h)||1080);
  const mw=Math.min(1,67/sw), mh=Math.min(1,67/sh);
  Object.keys(L).forEach(function(n){
    const r=L[n]; if(!r||typeof r!=='object') return;
    if(typeof r.wf==='number') r.wf=Math.max(mw,Math.min(1,r.wf));
    if(typeof r.hf==='number') r.hf=Math.max(mh,Math.min(1,r.hf));
    const cr=(p.crops&&p.crops[sid]&&p.crops[sid][n])||{}, wf=(typeof r.wf==='number')?r.wf:0.5, hf=(typeof r.hf==='number')?r.hf:0.5;
    if(typeof r.xf==='number') r.xf=Math.max(-wf*(cr.l||0)/100,Math.min(1-wf*(1-(cr.r||0)/100),r.xf));
    if(typeof r.yf==='number') r.yf=Math.max(-hf*(cr.t||0)/100,Math.min(1-hf*(1-(cr.b||0)/100),r.yf));
  });
}
/* there is no layer on / off switch in the app today: p.active is kept empty. The strip and the top-layer tag honour it the day it is written */
function _lsLayerOff(p,sid,n){ return !!(p&&p.active&&p.active[sid]&&p.active[sid][n]===false); }
function _lsAnyLayer(g){ var p=presets.find(function(x){ return x.id===g.pid; }), L=(p&&p.layers&&p.layers[g.sid])||{}; return Object.keys(L).some(function(k){ return !!L[k]; }); }

function reclampLayers(sid){
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const minWf=Math.min(1,67/sw),minHf=Math.min(1,67/sh);
  presets.forEach(p=>{
    if(!p.layerSizes||!p.layerSizes[sid])return;
    Object.keys(p.layerSizes[sid]).forEach(ln=>{
      const lsz=p.layerSizes[sid][ln];
      lsz.wf=Math.max(minWf,Math.min(_cbMaxF(p.id,sid).w,lsz.wf));   /* 16lg-blend (R5) */
      lsz.hf=Math.max(minHf,Math.min(_cbMaxF(p.id,sid).h,lsz.hf));
      const _c=_clampLayerPos(p.id,sid,parseInt(ln),lsz.wf,lsz.hf,lsz.xf||0,lsz.yf||0);
      lsz.xf=_c.xf; lsz.yf=_c.yf;
    });
  });
}
// ── Layer-chip nudge helper (used by arrow keys) ───────────────────────
// Moves the currently-selected canvas layer chip by (dxPx, dyPx) in
// source-pixel coords. Updates p.layerSizes[sid][n].xf/yf via the
// existing setLayerSize helper so all the clamping rules apply.
function _moveSelLayer(dxPx, dyPx){
  if(typeof selLayer === 'undefined' || !selLayer) return;
  const {pid, sid, n} = selLayer;
  const s = screens.find(x => x.id === sid);
  if(!s) return;
  const lsz = getLayerSize(pid, sid, n) || {wf:0.5, hf:0.5};
  const sw = parseInt(s.w) || 1920, sh = parseInt(s.h) || 1080;
  const curXf = (lsz.xf !== undefined) ? lsz.xf : (1 - lsz.wf) / 2;
  const curYf = (lsz.yf !== undefined) ? lsz.yf : (1 - lsz.hf) / 2;
  const newXf = curXf + dxPx / sw;
  const newYf = curYf + dyPx / sh;
  _vpNudgeUndo(pid+'|'+sid+'|'+n);
  setLayerSize(pid, sid, n, lsz.wf, lsz.hf, newXf, newYf);
  scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId ) lbSay('draw Advanced now');
}

/* ── R3-DEST-FEATURES (destination-level merge-back). Reference implementation: the old _fsScreenCard / _fsCPR /
   fsCopyProp / fsPasteProp / fsResetProp cards (unreachable since 16hu), adapted to the Destination Properties popup. ── */
/* A. AOI off: the only live OFF path. One undo step. */
function aoiTurnOff(pid,sid){
  if(!getAOI(pid,sid)) return;
  pushUndo();
  setAOI(pid,sid,{enabled:false});
  scheduleRender();
}
// Box geometry in destination px (x/y = top-left of the UNCROPPED box). Layers
// without a stored position use the same stagger the canvas draws them with.
function _lfxGeo(pid,sid,n,sw,sh){
  const lsz=getLayerSize(pid,sid,n);
  const wf=lsz?lsz.wf:0.5, hf=lsz?lsz.hf:0.5;
  const k=((n-1)%4+4)%4;
  const dx=Math.max(0,Math.min(1-wf,(1-wf)/2+0.02*k)), dy=Math.max(0,Math.min(1-hf,(1-hf)/2+0.02*k));
  const xf=(lsz&&lsz.xf!==undefined)?lsz.xf:dx, yf=(lsz&&lsz.yf!==undefined)?lsz.yf:dy;
  return {x:Math.round(sw*xf), y:Math.round(sh*yf), w:Math.round(sw*wf), h:Math.round(sh*hf)};
}
// ── 16js (Omar): the window is the picture ──────────────────────────────
// Position and Size are their own sections. Size carries the window in pixels and, when the layer holds media, the same
// window as Scale H / V in percent of the cropped source. The lock keeps the picture's shape (any of the four moves the
// rest); unlocked, width and height are independent and the picture stretches. Faders and numbers stay together and
// drive the canvas live; undo lands on release.
function _lfxCropDims(pid,sid,n){ const v=getL(pid,sid,n); const it=v?_fsMediaItem(v):null; if(!it||!it.media||!it.media.w) return null; const c=_fsCropRect(getLayerMedia(pid,sid,n),it.media.w,it.media.h); return {cw:c.w,ch:c.h,it:it}; }
// keep the shape and fit inside the destination: a window can't be bigger than the screen it sits on
function _lfxFitLocked(w,h,ar,sw,sh){ if(w>sw){ w=sw; h=Math.round(w*ar); } if(h>sh){ h=sh; w=Math.round(h/ar); } return {w:Math.max(67,w),h:Math.max(67,h)}; }
// the layer window follows the picture's shape (crop aspect) while the lock is on; true when it changed anything
function _fsSnapAspect(pid,sid,n){ if(!n||!_lfxLock) return false; const cd=_lfxCropDims(pid,sid,n); if(!cd) return false; const s=screens.find(function(x){ return x.id===sid; }); if(!s) return false; const sw=parseInt(s.w)||1, sh=parseInt(s.h)||1; const g=_lfxGeo(pid,sid,n,sw,sh); const _cbM=_cbMaxF(pid,sid); const f=_lfxFitLocked(g.w,Math.round(g.w*cd.ch/cd.cw),cd.ch/cd.cw,Math.round(sw*_cbM.w),Math.round(sh*_cbM.h));   /* 16lg-blend (R5) */ if(f.w===g.w&&f.h===g.h) return false; setLayerSize(pid,sid,n,f.w/sw,f.h/sh,g.x/sw,g.y/sh); return true; }
function _lfxSetPath(c,path,value){
  const parts=String(path||'').split('.');
  if(!parts[0]) return;
  if(parts.length===1) setLayerFx(c.pid,c.sid,c.n,{[parts[0]]:value});
  else setLayerFx(c.pid,c.sid,c.n,{[parts[0]]:{[parts[1]]:value}});
}

// 2026-06-02: reset AOI to full destination bounds (x:0, y:0, w:full,
// h:full). Same as toggleAOI's reset-on-enable but without flipping
// the enabled flag.
function resetAOIFull(pid,sid){
  const s=screens.find(x=>x.id===sid);if(!s)return;
  pushUndo();
  setAOI(pid,sid,{x:0,y:0,w:parseInt(s.w),h:parseInt(s.h)});
  scheduleRender();
  scheduleRender();
}
/* ══ end 16li-fix SOURCE BG helpers ══ */
/* ══ 16lj-followup (r16lr, Omar 2026-10-09 ~19:05 "fix this after this run"): the three items left open after r16lq ══
   D6 A clip set as P01's BG (VIDEO, or a clip dropped on P01 in Advanced): a later preset that follows P01's BG there (no fill and no
      SOURCE box of its own, its BG name is P01's, the clip's) draws the clip's cover as P01 does, in every canvas that draws the preset
      picture (Simple, the Advanced tile, the preset cards, Display, the Look Book: _rcScreenBox, _cbBgCss) and in the BG swatch of the
      table and of the destination panel. The clip still plays only in Video Presets › Advanced (by its name, as before). Draw only:
      nothing in the show's data changes (_fuClip).
   R1 A SOURCE BG's corner handles on a destination turned 90 / 180 / 270: the drag is read along the turned axes (as the move already
      is), so the handle under the pointer follows it; the handles' cursors follow the turn (_bgsStartResize, _fuCursors).
   W1 A source card made by hand in Wire › Advanced is offered by the pop-up's SOURCE list ("Made in Wire", its C number). Picked, it
      becomes a source of the show in the same undo step: its resolution, cable type, colour, IP and notes go to the show's source card
      (I/O Patch, Wire, every page) and the hand-made card goes, so ONE card holds the one resolution the BG's W x H is (A4 both ways).
      Its tiles on the Wire pages keep their place and cables: they go by name (_fuWcAdopt, run by _bgsPick). ══ */
function _fuRot(pid,sid){ return ((Math.round((typeof getRotation==='function')?(getRotation(pid,sid)||0):0)%360)+360)%360; }

// ── GROUP 3: Layer alignment within a screen ──────────────────────────────────

function fsAlignLayer(edge){
  pushUndo();
  if(!sel)return;
  const s=screens.find(x=>x.id===sel.sid);if(!s)return;
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  // Apply to all layers on selected screen that have content
  getLayerNums(p.id).forEach(n=>{
    const v=getL(p.id,s.id,n);if(!v)return;
    const lsz=getLayerSize(p.id,s.id,n)||{wf:0.5,hf:0.5,xf:0.25,yf:0.25};
    let xf=lsz.xf!==undefined?lsz.xf:0.25;
    let yf=lsz.yf!==undefined?lsz.yf:0.25;
    const wf=lsz.wf,hf=lsz.hf;
    const _ab=_layerPosBounds(p.id,s.id,n,wf,hf); // crop-aware edges (16fi)
    if(edge==='left')    xf=_ab.minX;
    if(edge==='right')   xf=_ab.maxX;
    if(edge==='top')     yf=_ab.minY;
    if(edge==='bottom')  yf=_ab.maxY;
    if(edge==='centerH') xf=(_ab.minX+_ab.maxX)/2;
    if(edge==='centerV') yf=(_ab.minY+_ab.maxY)/2;
    if(edge==='fill'){xf=0;yf=0;setLayerSize(p.id,s.id,n,1,1,0,0);return;}
    setLayerSize(p.id,s.id,n,wf,hf,xf,yf);
  });
  scheduleRender();
}

// ── Dynamic Layer Count — Progressive Disclosure (2026-05-20) ────────────────
// Visible-column count is derived from CONTENT, not from p.layerCount.
//   - Floor: 4 (always show L1-L4 so empty projects look like the app)
//   - Reveal next: max-filled-layer + 1, so users always see one empty
//     slot at the end as their affordance to add the next layer
//   - Cap: 64 (matches the historical p.layerCount ceiling)
//   - Scope: GLOBAL — every preset shows the same N columns
//   - Auto-collapse: a layer with no content anywhere collapses out
//
// Old `p.layerCount` field is preserved in the save format for back-compat
// but is no longer READ for display. addLayer() is a legacy no-op.
function _computeVisibleLayerCount(){
  let maxFilled=0;
  if(typeof presets==='undefined'||!Array.isArray(presets))return 4;
  if(typeof screens==='undefined'||!Array.isArray(screens))return 4;
  presets.forEach(function(p){
    if(!p||!p.layers)return;
    screens.forEach(function(s){
      const layerMap=p.layers[s.id];
      if(!layerMap)return;
      Object.keys(layerMap).forEach(function(k){
        const n=parseInt(k);
        // Layer counts as "filled" only if it has a non-empty value
        if(!isNaN(n)&&layerMap[k])if(n>maxFilled)maxFilled=n;
      });
    });
  });
  return Math.max(4,Math.min(64,maxFilled+1));
}
function getLayerNums(pid){
  // pid arg kept for back-compat with every caller, but unused now
  // (count is global, derived from content across all presets).
  const n=_computeVisibleLayerCount();
  return Array.from({length:n},(_,i)=>i+1);
}

// Legacy: bumps the deprecated p.layerCount field. UI no longer calls
// this. Left for any external/saved-bookmarklet calls. Triggers a render
// so it doesn't appear broken if invoked, even though it has no visible
// effect under the new system (content drives reveal, not a counter).
function addLayer(pid){
  const p=presets.find(x=>x.id===pid);
  if(!p)return;
  p.layerCount=Math.min(64,((p.layerCount)||4)+1);
  scheduleRender();
}
// ── per-layer playback settings (n=0 = the BG) ──────────────────────────
function getLayerMedia(pid,sid,n){ const p=presets.find(function(x){ return x.id===pid; }); const rec=(p&&p.layerMedia&&p.layerMedia[sid]&&p.layerMedia[sid][n])||{}; return Object.assign({},_FS_LM_DEF,rec); }
function setLayerMedia(pid,sid,n,patch){ const p=presets.find(function(x){ return x.id===pid; }); if(!p) return; if(!p.layerMedia) p.layerMedia={}; if(!p.layerMedia[sid]) p.layerMedia[sid]={}; p.layerMedia[sid][n]=Object.assign({},getLayerMedia(pid,sid,n),patch||{}); _isDirty=true; lbSay('show whether it is saved'); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }
// fit: contain / cover / stretch / 1:1 in destination pixels; bands mark what falls outside the box
// ── 16jq: the scaler, the way an E2 / Aquilon layer does it ─────────────
// Source crop (a window on the input, in source pixels) → scale per fit mode → zoom → pan. Everything in destination
// pixels of the layer box (lw×lh); the caller multiplies by its own px-per-destination-px. The BG is pinned to 1:1 with
// no zoom / pan, so its crop is the slice that lands in the destination.
function _fsCropRect(lm,mw,mh){
  const c=lm&&lm.crop; if(!c||!(c.w>0)||!(c.h>0)) return {x:0,y:0,w:mw,h:mh,full:true};
  const x=Math.max(0,Math.min(mw-1,Math.round(c.x||0))), y=Math.max(0,Math.min(mh-1,Math.round(c.y||0)));
  const w=Math.max(1,Math.min(mw-x,Math.round(c.w))), h=Math.max(1,Math.min(mh-y,Math.round(c.h)));
  return {x:x,y:y,w:w,h:h,full:(x===0&&y===0&&w===mw&&h===mh)};
}
function _fsLayerBoxPx(pid,sid,n,s){ const lsz=n?(getLayerSize(pid,sid,n)||{wf:.5,hf:.5}):{wf:1,hf:1}; return {lw:Math.max(1,Math.round(lsz.wf*parseInt(s.w))), lh:Math.max(1,Math.round(lsz.hf*parseInt(s.h)))}; }
function _fsMediaGeom(it,lm,lw,lh,isBg){
  const mw=(it&&it.media&&it.media.w)||0, mh=(it&&it.media&&it.media.h)||0;
  if(!mw||!mh||!lw||!lh) return null;
  const c=_fsCropRect(lm,mw,mh);
  const fit=isBg?'native':(lm.fit||'fit');
  let sx,sy;
  if(fit==='native'){ sx=sy=1; }
  else if(fit==='stretch'){ sx=lw/c.w; sy=lh/c.h; }
  else { const k=(fit==='fill')?Math.max(lw/c.w,lh/c.h):Math.min(lw/c.w,lh/c.h); sx=sy=k; }
  // 16js: no push-in. The window is the picture; scale lives in the window size (Size section).
  const dw=c.w*sx, dh=c.h*sy;
  const dx=(lw-dw)/2, dy=(lh-dh)/2;
  return {mw:mw,mh:mh,crop:c,fit:fit,zoom:100,zoomV:null,sx:sx,sy:sy,dw:dw,dh:dh,dx:dx,dy:dy,ex:dx-c.x*sx,ey:dy-c.y*sy,ew:mw*sx,eh:mh*sy,lw:lw,lh:lh,
          offL:Math.max(0,-dx),offT:Math.max(0,-dy),offR:Math.max(0,dx+dw-lw),offB:Math.max(0,dy+dh-lh),
          barL:Math.max(0,dx),barT:Math.max(0,dy),barR:Math.max(0,lw-dx-dw),barB:Math.max(0,lh-dy-dh)};
}
function _fsGeomIsDefault(lm){ return !(lm&&lm.crop&&lm.crop.w>0); }

function fsCopyProp(type,pid,sid,n){
  const s=screens.find(x=>x.id===sid);
  const p=presets.find(x=>x.id===pid);
  if(type==='size'&&s){_cpBuf.size={w:s.w,h:s.h};}
  else if(type==='pos'&&p){const sp=(p.positions&&p.positions[sid])||{x:0,y:0};_cpBuf.pos={x:sp.x,y:sp.y};}
  else if(type==='rot'&&s){_cpBuf.rot=getRotation(pid,sid);}
  else if(type==='crop'){_cpBuf.crop=Object.assign({},getCrop(pid,sid,n));}
  else if(type==='lsize'&&s){const lsz=getLayerSize(pid,sid,n)||{wf:.5,hf:.5};_cpBuf.layerSize={wf:lsz.wf,hf:lsz.hf};}
  else if(type==='lpos'&&s){const lsz=getLayerSize(pid,sid,n)||{wf:.5,hf:.5,xf:.25,yf:.25};const xf=lsz.xf!==undefined?lsz.xf:(1-lsz.wf)/2;const yf=lsz.yf!==undefined?lsz.yf:(1-lsz.hf)/2;_cpBuf.layerPos={xf,yf};}
}

function fsPasteProp(type,pid,sid,n){
  const s=screens.find(x=>x.id===sid);
  const p=presets.find(x=>x.id===pid);
  if(type==='size'&&_cpBuf.size&&s){s.w=_cpBuf.size.w;s.h=_cpBuf.size.h;reclampLayers(sid);scheduleRender();}
  else if(type==='pos'&&_cpBuf.pos&&p){if(!p.positions)p.positions={};p.positions[sid]=Object.assign({},_cpBuf.pos);scheduleRender();}
  else if(type==='rot'&&_cpBuf.rot!==null&&s){if(!_cbRotLock(pid,sid)) setRotation(pid,sid,_cpBuf.rot);scheduleRender();}   /* 16lg-blend-fix2 (R1) */
  else if(type==='crop'&&_cpBuf.crop){setCrop(pid,sid,n,_cpBuf.crop);scheduleRender();}
  else if(type==='lsize'&&_cpBuf.layerSize){const lsz=getLayerSize(pid,sid,n)||{xf:.25,yf:.25};setLayerSize(pid,sid,n,_cpBuf.layerSize.wf,_cpBuf.layerSize.hf,lsz.xf,lsz.yf);scheduleRender();}
  else if(type==='lpos'&&_cpBuf.layerPos){const lsz=getLayerSize(pid,sid,n)||{wf:.5,hf:.5};setLayerSize(pid,sid,n,lsz.wf,lsz.hf,_cpBuf.layerPos.xf,_cpBuf.layerPos.yf);scheduleRender();}
}

function _fsTakeSnap(pid){
  _fsPanelSnap[pid] = {};
  const p = presets.find(x=>x.id===pid);
  screens.forEach(s=>{
    const spos = (p&&p.positions&&p.positions[s.id])||{x:0,y:0};
    const lnums = getLayerNums(pid);
    const layers = {};
    lnums.forEach(n=>{
      const lsz = getLayerSize(pid,s.id,n)||{wf:.5,hf:.5,xf:.25,yf:.25};
      const xf = lsz.xf!==undefined?lsz.xf:(1-lsz.wf)/2;
      const yf = lsz.yf!==undefined?lsz.yf:(1-lsz.hf)/2;
      layers[n] = {
        wf:lsz.wf, hf:lsz.hf, xf, yf,
        crop: Object.assign({},getCrop(pid,s.id,n))
      };
    });
    // Capture AOI state at open time
    const aoiNow = (p&&p.aoi&&p.aoi[s.id]) ? Object.assign({},p.aoi[s.id]) : null;
    _fsPanelSnap[pid][s.id] = {
      w: s.w, h: s.h,
      x: spos.x, y: spos.y,
      rot: parseFloat(s.rotation||0),
      layers,
      aoi: aoiNow
    };
  });
}

function fsResetProp(type,pid,sid,n){
  const s  = screens.find(x=>x.id===sid);
  const p  = presets.find(x=>x.id===pid);
  const snap = _fsPanelSnap[pid] && _fsPanelSnap[pid][sid];

  if(type==='size'&&s){
    s.w = snap ? snap.w : s.w;
    s.h = snap ? snap.h : s.h;
    reclampLayers(sid);
  }
  else if(type==='pos'&&p){
    if(!p.positions) p.positions={};
    setPosition(p,sid, snap ? {x:snap.x,y:snap.y} : {x:0,y:0});
  }
  else if(type==='rot'&&s){
    const _rp=sel && sel.pid ? sel.pid : (presets[0] && presets[0].id);
    if(!_cbRotLock(_rp,s.id)) setRotation(_rp, s.id, snap ? snap.rot : 0);   /* 16lg-blend-fix2 (R1) */
  }
  else if(type==='crop'){
    const snapL = snap&&snap.layers&&snap.layers[n];
    setCrop(pid,sid,n, snapL ? Object.assign({},snapL.crop) : {t:0,b:0,l:0,r:0});
  }
  else if(type==='lsize'){
    const snapL = snap&&snap.layers&&snap.layers[n];
    if(snapL) setLayerSize(pid,sid,n,snapL.wf,snapL.hf,snapL.xf,snapL.yf);
    else      setLayerSize(pid,sid,n,.5,.5,.25,.25);
  }
  else if(type==='lpos'){
    const snapL = snap&&snap.layers&&snap.layers[n];
    const lsz   = getLayerSize(pid,sid,n)||{wf:.5,hf:.5};
    if(snapL) setLayerSize(pid,sid,n,lsz.wf,lsz.hf,snapL.xf,snapL.yf);
    else      setLayerSize(pid,sid,n,lsz.wf,lsz.hf,(1-lsz.wf)/2,(1-lsz.hf)/2);
  }
  else if(type==='aoi'){
    if(!s||!p) return;
    if(!p.aoi) p.aoi={};
    if(snap && snap.aoi){
      p.aoi[sid] = Object.assign({},snap.aoi,{enabled:true});
    } else {
      // No AOI was set at open — reset to full screen but keep enabled
      p.aoi[sid] = {enabled:true, x:0, y:0, w:parseInt(s.w), h:parseInt(s.h)};
    }
  }
  scheduleRender();
}
