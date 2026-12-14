/* ═══ architect/video-presets/drag.js ═══ Video Presets, what happens: dragging, resizing and rotating destinations, layers and AOI with the pointer, snap guides ═══ */
/* Destination drag: the mousedown event that armed a drag inside the Advanced tile (the viewport's own mousedown skips
   its pan for that one event), and the lost-mouse-up safety from the old fsStartScreenDrag (blur, right-click, button
   released outside the window). */
let _fsDestDragEvt=null;
/* ── the Video Presets > Advanced left panel: Wire > Simple's sections ── */
var _fsDragNow=false;   /* a source card is being dragged: the panel keeps the DOM it started from */

// 5. renderFullscreen — slim assembler
// 16hx (Omar): "preset should be a clone of each other in both sections" — the Advanced centre draws the SAME preset
// tile Simple draws (header with code / name / notes / Advanced menu / actions, the canvas, the AUX band, the DSM strip),
// one preset at a time, sized to the viewport at 100% and zoomed by #fs-world. Advanced adds the playback tools around it.
var _fsTileSc=1;

// ── Preset drag-to-reorder ────────────────────────────────────────────────────
let _dragPid=null;
function _bdDragBlocked(p,orig,group,sid,startPos,origGroupPos){
  if(!_bdAny()) return false;
  var now=_overlapPairsForPreset(p), bad=[];
  now.forEach(function(k){ if(orig.has(k)) return; var ab=k.split('|'); if(_bdIsId(ab[0])||_bdIsId(ab[1])) bad.push(ab); });
  if(!bad.length) return false;
  if(group){ group.forEach(function(id){ var o=origGroupPos[id]; if(o&&p.positions[id]) setPosition(p,id,o.x,o.y); }); }
  else if(p.positions[sid]) setPosition(p,sid,startPos.x,startPos.y);
  scheduleRender();
  var nameOf=function(id){ var s=screens.find(function(x){ return x.id===id; }); return s?(s.name||id):id; };
  _bdNoBlendAlert(bad.map(function(ab){ return nameOf(ab[0])+' ↔ '+nameOf(ab[1]); }));
  return true;
}

// ---- Picker ----

function startResize(e,sid,corner){
  const _fsZ=_fsPointerZoom(e), _inTile=_fsInTile(e);   // 16hx: the Advanced tile is zoomed by #fs-world
  e.preventDefault();e.stopPropagation();
  const s=screens.find(x=>x.id===sid);if(!s)return;
  // Block screen resize when AOI is active — AOI handles take over
  if(sel&&getAOI(sel.pid,sid)) return;
  const sx=e.clientX,sy=e.clientY;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const MIN_PX=67, MAX_PX=7680; const _vpU=_vpSnap(); const _ovlT=_ovlBegin(_vpU);   /* no-overlap guard */
  const boxes=document.querySelectorAll(`.screen-box[data-sid="${sid}"]`);
  // Freeze the canvas zoom for the whole drag (see _vmLock note on vMetrics).
  _vmLock=null; _vmLock=vMetrics();

  // 2026-06-03: blend-group-as-unit resize. Capture each preset's
  // group containing s. Members will grow by the same delta and
  // shift positions so the leftmost stays anchored and the blend
  // overlap stays constant in pixels.
  const _grpState = {}; // {pid: {members: [sortedIds], orig: {sid: {w,h,x,y}}}}
  presets.forEach(pr => {
    if(!pr.positions) return;
    const grps = (typeof _bgGroups === 'function') ? _bgGroups(pr.positions, pr.id) : [];
    let myGrp = null;
    for(const g of grps){
      if(g.length > 1 && g.includes(sid)){ myGrp = g.slice(); break; }
    }
    if(!myGrp) return;
    const sorted = myGrp.slice().sort((a, b) => {
      const ax = (pr.positions[a] || {x:0}).x;
      const bx = (pr.positions[b] || {x:0}).x;
      return ax - bx;
    });
    const orig = {};
    myGrp.forEach(id => {
      const osc = screens.find(x => x.id === id);
      if(osc && pr.positions[id]){
        orig[id] = { w: parseInt(osc.w), h: parseInt(osc.h),
                     x: pr.positions[id].x, y: pr.positions[id].y };
      }
    });
    _grpState[pr.id] = { members: sorted, orig: orig };
  });
  const _hasGroup = Object.keys(_grpState).length > 0;
  // Reference group for global sibling-dim updates. All presets where s
  // is in a group will have siblings; if siblings differ across presets,
  // the union is grown (because s.w is global).
  const _refSibs = new Set();
  Object.values(_grpState).forEach(state => {
    state.members.forEach(id => { if(id !== sid) _refSibs.add(id); });
  });

  // 2026-06-13: snapshot every preset's positions so the non-group cascade can
  // run on EVERY mousemove (live re-flow) instead of only on release. Each call
  // recomputes from this snapshot, so repeated calls never accumulate/drift —
  // the committed result on mouse-up is identical to before, we just also show
  // it live during the drag (no jarring snap). Mirrors the blend-group path.
  const _origPosAll = {};
  presets.forEach(pr => {
    if(!pr.positions) return;
    const snap = {};
    Object.keys(pr.positions).forEach(id => {
      const p0 = pr.positions[id];
      if(p0) snap[id] = { x: p0.x, y: p0.y };
    });
    _origPosAll[pr.id] = snap;
  });
  function _restoreOrigPositions(){
    for(const pid in _origPosAll){
      const pr = presets.find(x => x.id === pid);
      if(!pr || !pr.positions) continue;
      const snap = _origPosAll[pid];
      for(const id in snap){
        if(pr.positions[id]){ pr.positions[id].x = snap[id].x; pr.positions[id].y = snap[id].y; }
      }
    }
  }
  function _nonGroupCascade(deltaW, deltaH){
    _restoreOrigPositions();
    presets.forEach(p => {
      if(!p.positions) return;
      const thisPos = p.positions[sid];
      if(!thisPos) return;
      const thisX = thisPos.x;
      const _bgList = (typeof _bgGroups === 'function') ? _bgGroups(p.positions || {}, p.id) : [];
      const _bgOf = {};
      _bgList.forEach(g => { if(g.length > 1) g.forEach(id => { _bgOf[id] = g; }); });
      const _getGroup = id => _bgOf[id] || [id];
      const _toShift = new Set();
      screens.forEach(other => {
        if(other.id === sid) return;
        const op = p.positions[other.id];
        if(op && op.x >= thisX + sw){
          _getGroup(other.id).forEach(id => _toShift.add(id));
        }
      });
      const _myGroup = _getGroup(sid);
      if(_myGroup.length > 1){
        const _sidCenter = thisX + sw / 2;
        _myGroup.forEach(id => {
          if(id === sid) return;
          const op = p.positions[id];
          if(!op) return;
          const os = screens.find(x => x.id === id);
          if(!os) return;
          const oCenter = op.x + parseInt(os.w) / 2;
          if(oCenter > _sidCenter) _toShift.add(id);
        });
      }
      _toShift.forEach(id => {
        if(id === sid) return;
        const op = p.positions[id];
        if(op) op.x += deltaW;
      });
      if(deltaH !== 0){
        const maxH = screens.reduce((a, ss) => Math.max(a, parseInt(ss.h)), 1);
        screens.forEach(ss => {
          const pos = p.positions[ss.id];
          if(pos) pos.y = Math.round((maxH - parseInt(ss.h)) / 2);
        });
      }
    });
  }

  function mv(ev){
    const sc=_inTile?_fsTileSc:vMetrics().sc;
    const dx=Math.round((ev.clientX-sx)/(sc*_fsZ));
    const dy=Math.round((ev.clientY-sy)/(sc*_fsZ));
    let nw=sw, nh=sh;
    if(corner==='br'||corner==='tr') nw=sw+dx;
    if(corner==='bl'||corner==='tl') nw=sw-dx;
    if(corner==='br'||corner==='bl') nh=sh+dy;
    if(corner==='tr'||corner==='tl') nh=sh-dy;
    const fw=Math.max(MIN_PX, Math.min(MAX_PX, nw));
    const fh=Math.max(MIN_PX, Math.min(MAX_PX, nh));
    s.w=fw; s.h=fh;
    const deltaW = fw - sw, deltaH = fh - sh;

    // 2026-06-03: also grow blend-group siblings live (full delta each)
    if(_hasGroup){
      _refSibs.forEach(id => {
        const osc = screens.find(x => x.id === id);
        if(!osc) return;
        // Capture original from any preset's orig (siblings share global w/h)
        let origData = null;
        for(const pid in _grpState){
          if(_grpState[pid].orig[id]){ origData = _grpState[pid].orig[id]; break; }
        }
        if(!origData) return;
        osc.w = origData.w + deltaW;
        osc.h = origData.h + deltaH;
      });
      // Per-preset position updates: anchor leftmost, shift others
      presets.forEach(pr => {
        const state = _grpState[pr.id];
        if(!state || !pr.positions) return;
        state.members.forEach((id, i) => {
          if(i === 0){
            // anchor leftmost: position unchanged
            const o = state.orig[id];
            if(o) setPosition(pr,id,o.x,o.y);
            return;
          }
          const o = state.orig[id];
          if(!o) return;
          setPosition(pr,id,o.x + i * deltaW,o.y);
        });
      });
    }

    if(_hasGroup){
      // Full render rebuilds the canvas — sibling boxes, blend zone
      // overlay, dead-space arrows, blend group chip, resolution
      // labels all update live each mousemove. Cheap for typical
      // destination counts (< 10) and keeps everything in sync.
      render();
    } else {
      // Non-group resize: live re-flow so downstream destinations shift and
      // every box re-centers vertically in real time \u2014 what you see during
      // the drag IS the final layout, with no snap on release. Idempotent via
      // the start snapshot. Cheap for typical destination counts (< 10).
      _nonGroupCascade(deltaW, deltaH);
      render();
    }
  }

  function up(){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    _vmLock=null; // unfreeze zoom — the final scheduleRender() below refits the canvas
    const deltaW=parseInt(s.w)-sw;
    const deltaH=parseInt(s.h)-sh;
    if(deltaW!==0||deltaH!==0){
      if(_hasGroup){
        // Group-as-unit cascade: external screens past group's OLD right
        // edge shift by N * deltaW (each member grew by deltaW, so the
        // group's right edge moved by N * deltaW).
        presets.forEach(pr => {
          const state = _grpState[pr.id];
          if(!state || !pr.positions) return;
          let oldGroupRight = -Infinity;
          state.members.forEach(id => {
            const o = state.orig[id];
            if(!o) return;
            const r = o.x + o.w;
            if(r > oldGroupRight) oldGroupRight = r;
          });
          const N = state.members.length;
          const groupRightDelta = N * deltaW;
          const memberSet = new Set(state.members);
          screens.forEach(other => {
            if(memberSet.has(other.id)) return;
            const op = pr.positions[other.id];
            if(op && op.x >= oldGroupRight){
              op.x += groupRightDelta;
            }
          });
          // Vertical re-center if height changed
          if(deltaH !== 0){
            const maxH = screens.reduce((a, ss) => Math.max(a, parseInt(ss.h)), 1);
            screens.forEach(ss => {
              const pos = pr.positions[ss.id];
              if(pos) pos.y = Math.round((maxH - parseInt(ss.h)) / 2);
            });
          }
        });
      } else {
        // Non-group cascade — same logic, now shared with the live mv path.
        _nonGroupCascade(deltaW, deltaH);
      }
      reclampLayers(sid);
    }
    _vpPush(_vpU);
    _ovlEnd(_ovlT);
    scheduleRender();
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

// ---- Presets ----

function startLayerResize(e,pid,sid,n,corner,vw,vh){
  e.preventDefault();e.stopPropagation();
  const _fsZ=_fsPointerZoom(e);   // 16hx
  const lsz=getLayerSize(pid,sid,n);
  const startWf=lsz?lsz.wf:0.5;
  const startHf=lsz?lsz.hf:0.5;
  const startXf=lsz&&lsz.xf!==undefined?lsz.xf:(1-startWf)/2;
  const startYf=lsz&&lsz.yf!==undefined?lsz.yf:(1-startHf)/2;
  const sx=e.clientX,sy=e.clientY;
  const boxes=document.querySelectorAll(`.layer-chip[data-pid="${pid}"][data-sid="${sid}"][data-lid="${n}"]`);
  const _rzScr=(typeof screens!=='undefined')?screens.find(x=>x.id===sid):null; const _vpU=_vpSnap();
  function mv(ev){
    const dx=(ev.clientX-sx)/_fsZ/vw,dy=(ev.clientY-sy)/_fsZ/vh;
    let nwf=startWf,nhf=startHf,nxf=startXf,nyf=startYf;
    if(corner==='br'||corner==='tr'){nwf=startWf+dx;}
    if(corner==='bl'||corner==='tl'){nwf=startWf-dx;nxf=startXf+dx;}
    if(corner==='br'||corner==='bl'){nhf=startHf+dy;}
    if(corner==='tr'||corner==='tl'){nhf=startHf-dy;nyf=startYf+dy;}
    const _cbM=_cbMaxF(pid,sid);   /* 16lg-blend (R5) */
    nwf=Math.max(0.1,Math.min(_cbM.w,nwf));
    nhf=Math.max(0.1,Math.min(_cbM.h,nhf));
    if(_lfxLock&&_rzScr){   // 16js: the lock keeps the picture's shape on a corner drag too (dominant axis wins)
      const cd=_lfxCropDims(pid,sid,n); const _sw=parseInt(_rzScr.w)||1, _sh=parseInt(_rzScr.h)||1; const ar=cd?(cd.ch/cd.cw):((startHf*_sh)/Math.max(1,startWf*_sw));
      if(Math.abs(dx*vw)>=Math.abs(dy*vh)) nhf=nwf*_sw*ar/_sh; else nwf=nhf*_sh/ar/_sw;
      if(nwf>_cbM.w){ nwf=_cbM.w; nhf=nwf*_sw*ar/_sh; } if(nhf>_cbM.h){ nhf=_cbM.h; nwf=nhf*_sh/ar/_sw; }   /* 16lg-blend (R5) */
      if(corner==='tl'||corner==='tr') nyf=startYf+startHf-nhf;
      if(corner==='tl'||corner==='bl') nxf=startXf+startWf-nwf;
    }
    const _rb=_layerPosBounds(pid,sid,n,nwf,nhf);
    nxf=Math.max(_rb.minX,Math.min(_rb.maxX,nxf));
    nyf=Math.max(_rb.minY,Math.min(_rb.maxY,nyf));
    const nw=Math.round(vw*nwf),nh=Math.round(vh*nhf);
    const nx=Math.round(vw*nxf),ny=Math.round(vh*nyf);
    const _rvs=_rzScr?_layerVisibleSize(pid,sid,n,parseInt(_rzScr.w),parseInt(_rzScr.h),nwf,nhf):null;
    const resTxt=_rvs?(_rvs.w+'x'+_rvs.h):null;
    boxes.forEach(b=>{b.style.width=nw+'px';b.style.height=nh+'px';b.style.left=nx+'px';b.style.top=ny+'px';if(resTxt){const rEl=b.querySelector('.chip-res');if(rEl)rEl.textContent=resTxt;}});
    setLayerSize(pid,sid,n,nwf,nhf,nxf,nyf);
    _fsRefitChips(pid,sid,n); _lfxMirror(pid,sid,n);   // 16js: the picture follows the box, the panel follows the drag
  }
  function up(){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    _vpPush(_vpU);
    // Don't call scheduleRender() — chip is already updated live, handles stay intact.
    // Swallow the click the browser fires right after the drag so the layer
    // Properties panel doesn't open when you were only resizing.
    const _swallow=function(ev){ev.stopPropagation();ev.preventDefault();};
    window.addEventListener('click',_swallow,true);
    setTimeout(function(){window.removeEventListener('click',_swallow,true);},0);
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

function startLayerDrag(e,pid,sid,n,vw,vh){
  if(e.target.classList.contains('lrh')) return;
  e.stopPropagation();
  const _fsZ=_fsPointerZoom(e);   // 16hx
  const lsz=getLayerSize(pid,sid,n);
  const wf=lsz?lsz.wf:0.5;
  const hf=lsz?lsz.hf:0.5;
  const startXf=lsz&&lsz.xf!==undefined?lsz.xf:(1-wf)/2;
  const startYf=lsz&&lsz.yf!==undefined?lsz.yf:(1-hf)/2;
  const bnd=_layerPosBounds(pid,sid,n,wf,hf); // crop-aware travel limits
  const sx=e.clientX,sy=e.clientY;
  const chips=document.querySelectorAll(`.layer-chip[data-pid="${pid}"][data-sid="${sid}"][data-lid="${n}"]`);
  let didDrag=false, _vpU=null; const _vpWasSel=!!(selLayer&&selLayer.pid===pid&&selLayer.sid===sid&&selLayer.n===n);   /* a drag of the chip that is already selected must not act as its second click */

  // Snap targets in fraction space: screen edges + center + other layer positions
  function layerSnapTargets(){
    const targets=[];
    const lw=wf,lh=hf;
    // Screen edges and centers (in fraction space)
    // Edges/centres of the VISIBLE (post-crop) area — bnd already folds
    // the cropped strips in, so a cropped PIP snaps flush to the edge.
    targets.push({xf:bnd.minX, yf:null,  axis:'x',label:'left edge'});
    targets.push({xf:bnd.maxX, yf:null,  axis:'x',label:'right edge'});
    targets.push({xf:(bnd.minX+bnd.maxX)/2,yf:null, axis:'x',label:'center H'});
    targets.push({xf:null,   yf:bnd.minY, axis:'y',label:'top edge'});
    targets.push({xf:null,   yf:bnd.maxY, axis:'y',label:'bottom edge'});
    targets.push({xf:null,   yf:(bnd.minY+bnd.maxY)/2,axis:'y',label:'center V'});
    // Other layers on same screen — all visible, not just L1-L4
    getLayerNums(pid).forEach(ln=>{
      if(ln===n)return;
      const osz=getLayerSize(pid,sid,ln);if(!osz)return;
      const oxf=osz.xf!==undefined?osz.xf:(1-osz.wf)/2;
      const oyf=osz.yf!==undefined?osz.yf:(1-osz.hf)/2;
      targets.push({xf:oxf,yf:null,axis:'x'});
      targets.push({xf:null,yf:oyf,axis:'y'});
    });
    return targets;
  }

  function tryLayerSnap(nxf,nyf){
    if(e.shiftKey) return{xf:nxf,yf:nyf};
    const SNAP=0.015; // fraction threshold (~15px on a 1080 screen)
    const targets=layerSnapTargets();
    let rx=nxf,ry=nyf;
    for(const t of targets){
      if(t.axis==='x'&&t.xf!==null&&Math.abs(nxf-t.xf)<SNAP) rx=t.xf;
      if(t.axis==='y'&&t.yf!==null&&Math.abs(nyf-t.yf)<SNAP) ry=t.yf;
    }
    return{xf:rx,yf:ry};
  }

  function mv(ev){
    const dx=(ev.clientX-sx)/_fsZ/vw,dy=(ev.clientY-sy)/_fsZ/vh;
    if(!didDrag&&Math.abs(ev.clientX-sx)<3&&Math.abs(ev.clientY-sy)<3) return;
    if(!didDrag) _vpU=_vpSnap();
    didDrag=true;
    // Map screen-frame drag delta into the destination's pre-rotation local
    // frame. xf/yf are stored in local space; the wrapper's rotate() applies
    // afterward at render. At 0° local and screen axes match. At 90°/180°/
    // 270° we orthogonally remap. Non-orthogonal angles (e.g. 45°) get no
    // remap by design — drag stays in local frame there.
    const rot=getRotation(pid,sid);
    const norm=((Math.round(rot)%360)+360)%360;
    let ldx=dx, ldy=dy;
    if(norm===90){       ldx= dy*(vh/vw); ldy=-dx*(vw/vh); }
    else if(norm===180){ ldx=-dx;          ldy=-dy; }
    else if(norm===270){ ldx=-dy*(vh/vw); ldy= dx*(vw/vh); }
    const rawXf=Math.max(bnd.minX,Math.min(bnd.maxX,startXf+ldx));
    const rawYf=Math.max(bnd.minY,Math.min(bnd.maxY,startYf+ldy));
    const{xf:nxf,yf:nyf}=tryLayerSnap(rawXf,rawYf);
    chips.forEach(b=>{b.style.left=Math.round(vw*nxf)+'px';b.style.top=Math.round(vh*nyf)+'px';});
    setLayerSize(pid,sid,n,wf,hf,nxf,nyf);
    _lfxMirror(pid,sid,n);   // 16js
  }
  function up(){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    if(didDrag){_vpPush(_vpU);if(_vpWasSel)_vpSwallowClick();scheduleRender();}
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

// Fullscreen layer chip click — select only (no picker), same chip again = open panel



// ---- Resize ----

function startAOIResize(e,pid,sid,corner,sc){
  const _fsZ=_fsPointerZoom(e);   // 16hx
  e.preventDefault();e.stopPropagation();
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  const aoi=p.aoi&&p.aoi[sid];if(!aoi||!aoi.enabled)return;
  const sx=e.clientX,sy=e.clientY;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const startX=aoi.x,startY=aoi.y,startW=aoi.w,startH=aoi.h; const _vpU=_vpSnap();

  function mv(ev){
    const dx=Math.round((ev.clientX-sx)/(sc*_fsZ));
    const dy=Math.round((ev.clientY-sy)/(sc*_fsZ));
    let nx=startX,ny=startY,nw=startW,nh=startH;
    if(corner==='br'){nw=startW+dx;nh=startH+dy;}
    else if(corner==='bl'){nx=startX+dx;nw=startW-dx;nh=startH+dy;}
    else if(corner==='tr'){nw=startW+dx;ny=startY+dy;nh=startH-dy;}
    else if(corner==='tl'){nx=startX+dx;nw=startW-dx;ny=startY+dy;nh=startH-dy;}
    // Clamp to screen bounds
    nw=Math.max(10,Math.min(sw-Math.max(0,nx),nw));
    nh=Math.max(10,Math.min(sh-Math.max(0,ny),nh));
    nx=Math.max(0,Math.min(sw-nw,nx));
    ny=Math.max(0,Math.min(sh-nh,ny));
    aoi.x=Math.round(nx);aoi.y=Math.round(ny);
    aoi.w=Math.round(nw);aoi.h=Math.round(nh);
    render();
    scheduleRender();
  }
  function up(){
    _vpPush(_vpU);
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

// 2026-06-02: drag-to-move the AOI box. Keeps W/H constant, shifts
// X/Y based on mouse delta. Clamped to destination bounds so the
// AOI box can't slide off-screen.
function startAOIMove(e,pid,sid,sc){
  const _fsZ=_fsPointerZoom(e);   // 16hx
  e.preventDefault();e.stopPropagation();
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  const aoi=p.aoi&&p.aoi[sid];if(!aoi||!aoi.enabled)return;
  const sx=e.clientX,sy=e.clientY;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const startX=aoi.x,startY=aoi.y; const _vpU=_vpSnap();
  const w=aoi.w,h=aoi.h;

  function mv(ev){
    const dx=Math.round((ev.clientX-sx)/(sc*_fsZ));
    const dy=Math.round((ev.clientY-sy)/(sc*_fsZ));
    let nx=startX+dx, ny=startY+dy;
    // Clamp: box can't go past destination edges (W/H stay constant)
    nx=Math.max(0,Math.min(sw-w,nx));
    ny=Math.max(0,Math.min(sh-h,ny));
    aoi.x=Math.round(nx);aoi.y=Math.round(ny);
    render();
    scheduleRender();
  }
  function up(){
    _vpPush(_vpU);
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

// 2026-06-02: Snap-guide helpers for Video Presets canvas drag. Mirrors
// engineer mode's trySnap logic. Snap threshold is 8 real-pixels
// (corresponds to ~8*sc visual pixels at Video Presets canvas zoom).
function _homeTrySnap(nx, ny, sw, sh, sid, pid, threshold, shiftHeld, excludeSids){
  if(shiftHeld) return {x: Math.round(nx), y: Math.round(ny), guideX: null, guideY: null};
  const p = presets.find(x => x.id === pid);
  if(!p) return {x: Math.round(nx), y: Math.round(ny), guideX: null, guideY: null};
  let snappedX = nx, snappedY = ny, guideX = null, guideY = null;
  let bestX = threshold + 1, bestY = threshold + 1;
  // 2026-06-04: skip snap to screens passed in excludeSids (used by
  // group-drag so the dragged screen doesn't snap to its own blend
  // partners).
  const _skip = excludeSids ? new Set(excludeSids) : null;

  screens.forEach(os => {
    if(os.id === sid) return;
    if(_skip && _skip.has(os.id)) return;
    const op = (p.positions && p.positions[os.id]) || {x:0, y:0};
    const oDims = (typeof getEffectiveDims === 'function') ? getEffectiveDims(os, pid) : {w: parseInt(os.w), h: parseInt(os.h)};
    const ow = oDims.w, oh = oDims.h;

    // X axis: other screen's left edge, right edge, center
    const oxTargets = [op.x, op.x + ow, op.x + ow/2];
    // My X edges: left, right, center
    const mxEdges = [
      {v: nx,         snap: v => v},
      {v: nx + sw,    snap: v => v - sw},
      {v: nx + sw/2,  snap: v => v - sw/2}
    ];
    for(const t of oxTargets){
      for(const m of mxEdges){
        const d = Math.abs(m.v - t);
        if(d < bestX){ bestX = d; snappedX = m.snap(t); guideX = t; }
      }
    }

    // Y axis
    const oyTargets = [op.y, op.y + oh, op.y + oh/2];
    const myEdges = [
      {v: ny,         snap: v => v},
      {v: ny + sh,    snap: v => v - sh},
      {v: ny + sh/2,  snap: v => v - sh/2}
    ];
    for(const t of oyTargets){
      for(const m of myEdges){
        const d = Math.abs(m.v - t);
        if(d < bestY){ bestY = d; snappedY = m.snap(t); guideY = t; }
      }
    }
  });
  return {x: Math.round(snappedX), y: Math.round(snappedY), guideX, guideY};
}

function startHomeScreenDrag(e,pid,sid,sc){
  const _fsZ=_fsPointerZoom(e);   // 16hx
  const freeMode = document.body.classList.contains('adv-free-position');
  const blendMode = !document.body.classList.contains('adv-hide-blend');
  // Free Position = both X and Y. Blend mode (no Free Position) = X only.
  if(!freeMode && !blendMode) return;
  if(!freeMode && _bdIsId(sid)) return;   /* 16kx-backdrop: the blend drag is not for a backdrop */
  if(e.button!==0) return;
  if(e.target.classList && e.target.classList.contains('rh')) return;
  if(e.target.closest && (e.target.closest('.layer-chip') || e.target.closest('.lrh') ||
     e.target.closest('.aoi-box') || e.target.closest('.aoi-actions') ||
     e.target.closest('button') || e.target.closest('input'))) return;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.positions) initStripPositions(pid);
  const startPos={...(p.positions[sid]||{x:0,y:0})};
  const sx=e.clientX,sy=e.clientY;
  let didDrag=false;

  /* Advanced page: Space + drag stays the pan; otherwise this press is a destination drag, not a pan. Then the lost-mouse-up safety. */
  if(_fsInTile(e)&&_fsSpaceDown) return;
  _homeDragSafetyOn(up);
  if(_fsInTile(e)) _fsDestDragEvt=e;
  // Snap config — drag-relative threshold in real pixels
  const _SNAP_PX = 8;
  // Dragged destination's dims (for edge calculations)
  const _draggedScreen = screens.find(x => x.id === sid);
  const _draggedDims = _draggedScreen ? ((typeof getEffectiveDims === 'function') ? getEffectiveDims(_draggedScreen, pid) : {w: parseInt(_draggedScreen.w), h: parseInt(_draggedScreen.h)}) : {w: 1920, h: 1080};

  // 2026-06-04: detect blend group containing sid for group-as-unit
  // drag. Capture original positions so we can translate all members
  // by the same (effDx, effDy) on each mousemove.
  let _dragGroup = null;
  const _origGroupPos = {};
  if(typeof _bgGroups === 'function'){
    const _grps = _bgGroups(p.positions, pid);
    for(const g of _grps){
      if(g.length > 1 && g.includes(sid)){ _dragGroup = g.slice(); break; }
    }
  }
  if(_dragGroup){
    _dragGroup.forEach(id => {
      const pos0 = p.positions[id];
      if(pos0) _origGroupPos[id] = { x: pos0.x, y: pos0.y };
    });
  }
  const _snapExcludes = _dragGroup ? _dragGroup.filter(id => id !== sid) : null;
  // 2026-06-04: snapshot current overlap pairs so we can detect NEW
  // ones at drag end (used to show the blend-zone confirm popup).
  const _origPairs = (typeof _overlapPairsForPreset === 'function') ? _overlapPairsForPreset(p) : new Set();

  function mv(ev){
    const dx = Math.round((ev.clientX - sx) / (sc*_fsZ));
    const dyFull = Math.round((ev.clientY - sy) / (sc*_fsZ));
    const dy = freeMode ? dyFull : 0;  // blend-only mode: horizontal lock
    if(!didDrag && (Math.abs(dx) > 1 || Math.abs(dyFull) > 1)){
      pushUndo();
      didDrag = true;
      _cbHold=true;   /* 16lg-blend-fix (D1): the combined screens are worked out on the drop */
    }
    if(didDrag){
      // Compute pre-snap target
      let nx = startPos.x + dx, ny = startPos.y + dy;
      // Try snap (skipped if shift held). In blend-only mode, only X snap.
      // Group siblings are excluded from snap targets so the dragged
      // screen doesn't jitter onto its blend partner.
      const snap = _homeTrySnap(nx, ny, _draggedDims.w, _draggedDims.h, sid, pid, _SNAP_PX, ev.shiftKey, _snapExcludes);
      nx = snap.x;
      if(freeMode) ny = snap.y;
      // 2026-09-08 (16ea): keep the drag inside the preset window (Omar:
      // D4 dragged above the canvas, over the header). Single screen: floor
      // at the origin. Group: clamp the SHARED delta so the leftmost/topmost
      // member stops at 0 and the blend pair stays rigid.
      nx = Math.max(0, nx);
      if(freeMode) ny = Math.max(0, ny);
      if(_dragGroup){
        // Apply the effective delta from drag start to every group
        // member, so the blend group translates as a rigid unit.
        let effDx = nx - startPos.x;
        let effDy = ny - startPos.y;
        let _gMinX = Infinity, _gMinY = Infinity;
        _dragGroup.forEach(id => { const o = _origGroupPos[id]; if(o){ if(o.x < _gMinX) _gMinX = o.x; if(o.y < _gMinY) _gMinY = o.y; } });
        if(isFinite(_gMinX) && _gMinX + effDx < 0) effDx = -_gMinX;
        if(isFinite(_gMinY) && _gMinY + effDy < 0) effDy = -_gMinY;
        _dragGroup.forEach(id => {
          const o = _origGroupPos[id];
          if(!o) return;
          setPosition(p,id,o.x + effDx,o.y + effDy);
        });
      } else {
        setPosition(p,sid,nx,ny);
      }

      // 2026-06-15: blend-aware gap-collapse REMOVED. It used to slide every
      // downstream destination left to close gaps when a blend formed, which
      // pulled a third (non-overlapping) destination into contact and let the
      // next drag/adjust absorb it into a 3-way blend. Blends now affect only
      // the destinations you actually overlap; the rigid group-drag above
      // keeps an existing blend pair locked together as a unit.
      render();
      _showHomeSnapGuides(snap.guideX, freeMode ? snap.guideY : null, sc, pid);
    }
  }
  function up(){
    _clearHomeSnapGuides();
    _homeDragSafetyOff();
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
    const _cbW=_cbHold; _cbHold=false;   /* 16lg-blend-fix (D1) */

    // 2026-06-04: in Free Position mode, if the drag created any NEW
    // overlapping pair involving the dragged screen (or its group),
    // ask the user before accepting the blend zone.
    if(freeMode && didDrag){
      const _endPairs = _overlapPairsForPreset(p);
      const _draggedSet = _dragGroup ? new Set(_dragGroup) : new Set([sid]);
      const _newPairs = [];
      _endPairs.forEach(key => {
        if(_origPairs.has(key)) return;
        const parts = key.split('|');
        if(_draggedSet.has(parts[0]) || _draggedSet.has(parts[1])){
          _newPairs.push({ a: parts[0], b: parts[1] });
        }
      });
      if(_bdDragBlocked(p,_origPairs,_dragGroup,sid,startPos,_origGroupPos)) return;   /* 16kx-backdrop */
      if(_newPairs.length === 0) _fitCanvasAfterDrop(p);
      if(_newPairs.length > 0){
        const _nameOf = id => {
          const s = screens.find(x => x.id === id);
          return s ? (s.name || id) : id;
        };
        const pairStrs = _newPairs.map(pp => _nameOf(pp.a) + ' ↔ ' + _nameOf(pp.b));
        const msg = (_newPairs.length === 1 ? 'This will create a new blend zone: ' : 'This will create new blend zones: ')
                    + pairStrs.join(', ') + '. Add to blend?';
        if(_cbW) _cbHold='dlg';   /* 16lg-blend-fix (D1): Add to blend or Cancel decides; let go once the window is closed */
        showConfirm({
          title: 'Create Blend Zone?',
          message: msg,
          confirmLabel: 'Add to blend',
          cancelLabel: 'Cancel',
          onConfirm: function(){ _fitCanvasAfterDrop(p); scheduleRender(); },
          onCancel: function(){
            if(_dragGroup){
              _dragGroup.forEach(id => {
                const o = _origGroupPos[id];
                if(o && p.positions[id]) setPosition(p,id,o.x,o.y);
              });
            } else if(p.positions[sid]){
              setPosition(p,sid,startPos.x,startPos.y);
            }
            scheduleRender();
          }
        });
      }
    }
    if(_cbW&&_cbHold!=='dlg') render();   /* 16lg-blend-fix (D1) */
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}
function _fsPointerZoom(e){ return _fsInTile(e)?(fsZoom||1):1; }

function fsStartScreenDrag(e,pid,sid,sc){
  if(e.button!==0) return;
  // Locked canvas = destinations are frozen. Only allow drag when unlocked.
  if(fsCanvasLocked) return;
  if(e.target.classList.contains('rh')||e.target.classList.contains('layer-chip')||
     e.target.closest('.layer-chip')||e.target.closest('.lrh')) return;
  e.stopPropagation();
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.positions) initStripPositions(pid);
  const startPos={...(p.positions[sid]||{x:0,y:0})};
  const sx=e.clientX,sy=e.clientY;
  const s=screens.find(x=>x.id===sid);
  const sw=parseInt(s.w),sh=parseInt(s.h);
  // Render scale used by renderFullscreen (engineer-mode canvas projection).
  // Screen pixel = canvas_coord * FS_SC * fsZoom, so drag-delta in canvas
  // coords = mouse_delta / (fsZoom * FS_SC).
  const FS_SC = 0.12;
  const wrapper=document.querySelector(`.fs-box-wrapper[data-sid="${sid}"][data-pid="${pid}"]`);
  // Snapshot the canvas bounds at drag-start so the live visual update
  // doesn't shift as bounds.x changes with the dragged screen's own
  // position. Use FS_SC consistently — the original code used `sc` which
  // was undefined (never passed by the onmousedown handler).
  const _startBounds=getCanvasBounds(pid, FS_SC);
  const _startWrapperLeft = wrapper ? (parseFloat(wrapper.style.left)||0) : 0;
  const _startWrapperTop  = wrapper ? (parseFloat(wrapper.style.top) ||0) : 0;
  let didDrag=false;
  const SNAP_THRESH=16; // visual pixels

  // ── Snap guide lines (red dashed, viewport-relative) ─────────────────────────
  function showGuides(guideX,guideY){
    clearGuides();
    const vp=document.getElementById('fs-viewport');
    if(!vp)return;
    const vpRect=vp.getBoundingClientRect();
    // Convert real-pixel canvas coord → screen pixel inside viewport
    // canvas padding is 40px inside fs-canvas, which is inside fs-world
    const pad=40;
    if(guideX!==null){
      const screenX=vpRect.left+(guideX*FS_SC*fsZoom+fsPanX)+pad*fsZoom;
      const g=document.createElement('div');
      g.className='fs-snap-guide-v';
      g.style.cssText=`position:fixed;top:${vpRect.top}px;height:${vpRect.height}px;`+
        `left:${screenX}px;width:1px;pointer-events:none;z-index:9999;`+
        `background:rgba(220,60,60,.85);border-left:1px dashed rgba(255,100,100,1)`;
      document.body.appendChild(g);
    }
    if(guideY!==null){
      const screenY=vpRect.top+(guideY*FS_SC*fsZoom+fsPanY)+pad*fsZoom;
      const g=document.createElement('div');
      g.className='fs-snap-guide-h';
      g.style.cssText=`position:fixed;left:${vpRect.left}px;width:${vpRect.width}px;`+
        `top:${screenY}px;height:1px;pointer-events:none;z-index:9999;`+
        `background:rgba(220,60,60,.85);border-top:1px dashed rgba(255,100,100,1)`;
      document.body.appendChild(g);
    }
  }
  function clearGuides(){
    document.querySelectorAll('.fs-snap-guide-v,.fs-snap-guide-h').forEach(g=>g.remove());
  }

  // ── Axis snap: edges + centers of other screens ───────────────────────────────
  function trySnap(nx,ny){
    if(e.shiftKey) return {x:Math.round(nx),y:Math.round(ny),guideX:null,guideY:null};
    const snapR=SNAP_THRESH/(fsZoom*FS_SC); // SNAP_THRESH in screen pixels → canvas coords
    let snappedX=nx,snappedY=ny,guideX=null,guideY=null;
    let bestX=snapR+1,bestY=snapR+1;

    screens.forEach(os=>{
      if(os.id===sid)return;
      const op=p.positions[os.id]||{x:0,y:0};
      const ow=parseInt(os.w),oh=parseInt(os.h);

      // X axis targets on other screen: left edge, right edge, center
      const oxTargets=[op.x, op.x+ow, op.x+ow/2];
      // My X edges: left, right, center
      const mxEdges=[
        {v:nx,      snap:v=>v},
        {v:nx+sw,   snap:v=>v-sw},
        {v:nx+sw/2, snap:v=>v-sw/2},
      ];
      for(const t of oxTargets){
        for(const m of mxEdges){
          const d=Math.abs(m.v-t);
          if(d<bestX){bestX=d;snappedX=m.snap(t);guideX=t;}
        }
      }

      // Y axis targets on other screen: top edge, bottom edge, center
      const oyTargets=[op.y, op.y+oh, op.y+oh/2];
      // My Y edges: top, bottom, center
      const myEdges=[
        {v:ny,      snap:v=>v},
        {v:ny+sh,   snap:v=>v-sh},
        {v:ny+sh/2, snap:v=>v-sh/2},
      ];
      for(const t of oyTargets){
        for(const m of myEdges){
          const d=Math.abs(m.v-t);
          if(d<bestY){bestY=d;snappedY=m.snap(t);guideY=t;}
        }
      }
    });
    return {x:Math.round(snappedX),y:Math.round(snappedY),guideX,guideY};
  }

  function mv(ev){
    // 1:1 mouse tracking — divide by combined screen→canvas scale.
    const dx=(ev.clientX-sx)/(fsZoom*FS_SC);
    const dy=(ev.clientY-sy)/(fsZoom*FS_SC);
    if(!didDrag&&Math.abs(ev.clientX-sx)<4&&Math.abs(ev.clientY-sy)<4) return;
    if(!didDrag){
      didDrag=true;
      _fsDraggingScreen=true;
      hideMoveSymbol();
      e.preventDefault();
    }
    let nx=startPos.x+dx;
    let ny=startPos.y+dy;

    // Snap + guides
    const snapped=trySnap(nx,ny);
    nx=snapped.x; ny=snapped.y;
    showGuides(snapped.guideX,snapped.guideY);

    // Update ONLY the dragged screen's position
    setPosition(p,sid,nx,ny);

    // Move the DOM wrapper directly — no full re-render during drag.
    // Compute the visual position delta from the START position so the
    // wrapper follows the mouse 1:1 without bounds-shift cancellation.
    if(wrapper){
      const dxCanvas = nx - startPos.x;
      const dyCanvas = ny - startPos.y;
      wrapper.style.left = (_startWrapperLeft + dxCanvas*FS_SC) + 'px';
      wrapper.style.top  = (_startWrapperTop  + dyCanvas*FS_SC) + 'px';
    }

    // Update panel X/Y inputs live
    renderFsPanel();
  }

  function up(){
    clearGuides();
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    if(didDrag){
      _fsDraggingScreen=false;
      pushUndo();
      if(!fsCanvasLocked){
        _fsFitNow();
        scheduleRender();
      } else {
        scheduleRender();
      }
    }
    // Tear down safety listeners every up() — keeps things idempotent
    // even if up() got triggered via the safety path.
    try{
      window.removeEventListener('blur', safetyUp);
      window.removeEventListener('contextmenu', safetyUp);
      window.removeEventListener('mousemove', buttonGuard);
    }catch(_){}
    _fsDraggingScreen=false;
  }
  // Safety net: alt-tab / right-click / losing focus mid-drag can prevent
  // mouseup from firing. Without this, _fsDraggingScreen stays true and
  // fsBoxClick early-returns — selection appears dead until reload.
  function safetyUp(){ try{ up(); }catch(_){} }
  function buttonGuard(ev){
    if(ev.buttons===0){ safetyUp(); }
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
  window.addEventListener('blur', safetyUp, {once:true});
  window.addEventListener('contextmenu', safetyUp, {once:true});
  window.addEventListener('mousemove', buttonGuard);
}

// [MISSING: getSnapTargets]

// [MISSING: trySnap]

function fsStartResize(e,sid,corner,sc){
  const _fsZ=_fsPointerZoom(e);   // 16hx (legacy engineer box handles, unreachable since the tile)
  e.preventDefault();e.stopPropagation();
  // Block screen resize when AOI is active
  if(sel&&getAOI(sel.pid,sid)) return;
  // Locked = frozen; only allow resize when unlocked.
  if(fsCanvasLocked) return;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const sx=e.clientX,sy=e.clientY;
  // Match the engineer-mode render scale so 1px mouse = 1px in canvas coords
  // adjusted for current zoom. If sc wasn't passed, fall back to FS_SC.
  if(!sc) sc = 0.12 * (typeof fsZoom!=='undefined'?fsZoom:1);
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const MIN_PX=67,MAX_PX=7680;
  const boxes=document.querySelectorAll(`.screen-box[data-sid="${sid}"]`);
  function mv(ev){
    const dx=Math.round((ev.clientX-sx)/(sc*_fsZ));
    const dy=Math.round((ev.clientY-sy)/(sc*_fsZ));
    let nw=sw,nh=sh;
    if(corner==='br'||corner==='tr') nw=sw+dx;
    if(corner==='bl'||corner==='tl') nw=sw-dx;
    if(corner==='br'||corner==='bl') nh=sh+dy;
    if(corner==='tr'||corner==='tl') nh=sh-dy;
    s.w=Math.max(MIN_PX,Math.min(MAX_PX,nw));
    s.h=Math.max(MIN_PX,Math.min(MAX_PX,nh));
    boxes.forEach(box=>{
      box.style.width=Math.round(s.w*sc)+'px';
      box.style.height=Math.round(s.h*sc)+'px';
      const res=box.querySelector('.screen-res');
      if(res) res.textContent=s.w+'×'+s.h;
    });
  }
  function up(){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    if(!fsCanvasLocked) _fsFitNow();
    renderFullscreen();scheduleRender();
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}

function fsStartRotate(e,sid,vw,vh){
  e.preventDefault();e.stopPropagation();
  // Locked = destinations frozen (matches drag + resize lock guards).
  if(fsCanvasLocked) return;
  if(_cbRotLock(fsPresetId,sid)) return;   /* 16lg-blend-fix2 (R1) */
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const box=document.querySelector(`.screen-box[data-pid="${fsPresetId}"][data-sid="${sid}"]`);
  if(!box)return;

  // Calculate center from the un-rotated box position (stored in layout)
  // Use the parent's coordinate system — box center doesn't change as we rotate
  const r=box.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const startAngle=Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI;
  const startRot=getRotation(fsPresetId, sid);

  function mv(ev){
    const angle=Math.atan2(ev.clientY-cy,ev.clientX-cx)*180/Math.PI;
    let deg=startRot+(angle-startAngle);
    // Snap to 15° increments when holding Shift
    if(ev.shiftKey) deg=Math.round(deg/15)*15;
    // Allow full 360 rotation in either direction
    const rounded=Math.round(deg*10)/10;
    setRotation(fsPresetId, sid, rounded, {reflow:'none'});
    const liveRot=getRotation(fsPresetId, sid);

    // Live visual — update transform directly on all matching boxes (main + fs)
    document.querySelectorAll(`.screen-box[data-sid="${sid}"]`).forEach(b=>{
      const hasTranslate=(b.style.transform||'').indexOf('translate')>=0;
      if(hasTranslate) b.style.transform='translate(-50%,-50%) rotate('+liveRot+'deg)';
      else b.style.transform='rotate('+liveRot+'deg)';
      const res=b.querySelector('.screen-res');
      if(res) res.textContent=`${s.w}×${s.h} ${liveRot}°`;
    });

    // Sync toolbar input
    const inp=document.getElementById('fs-rot-input');
    if(inp) inp.value=getRotation(fsPresetId,sid);
  }

  function up(){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    // Clamp to -360..360 on release
    {
      let cur=getRotation(fsPresetId, sid);
      cur=((cur%360)+360)%360;
      if(cur>180) cur=cur-360;
      cur=Math.round(cur*10)/10;
      setRotationSmart(fsPresetId, sid, cur, startRot);
    }
    const inp=document.getElementById('fs-rot-input');
    if(inp) inp.value=getRotation(fsPresetId,sid);
    scheduleRender();
  }

  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}
function presetDragStart(e,pid){
  _dragPid=pid;
  e.dataTransfer.effectAllowed='move';
  e.stopPropagation();
  // Dim the dragged row
  setTimeout(()=>{
    const row=document.querySelector(`.preset-row[data-pid="${pid}"]`);
    if(row) row.style.opacity='.4';
  },0);
}
function presetDragOver(e){
  e.preventDefault();
  e.dataTransfer.dropEffect='move';
  const row=e.target.closest('.preset-row');
  if(!row)return;
  _clearDropIndicators();
  // Determine if cursor is in top or bottom half of the row
  const rect=row.getBoundingClientRect();
  const mid=rect.top+rect.height/2;
  if(e.clientY<mid) row.classList.add('drag-over-top');
  else row.classList.add('drag-over-bottom');
}
function presetDragEnd(){
  _dragPid=null;
  _clearDropIndicators();
  document.querySelectorAll('.preset-row').forEach(r=>r.style.opacity='');
}
function presetDrop(e,targetPid){
  e.preventDefault();e.stopPropagation();
  _clearDropIndicators();
  document.querySelectorAll('.preset-row').forEach(r=>r.style.opacity='');
  if(!_dragPid||_dragPid===targetPid){_dragPid=null;return;}
  pushUndo();
  const fromIdx=presets.findIndex(p=>p.id===_dragPid);
  let toIdx=presets.findIndex(p=>p.id===targetPid);
  if(fromIdx<0||toIdx<0){_dragPid=null;return;}
  // Adjust for top/bottom half drop position
  const row=e.target.closest('.preset-row');
  if(row){
    const rect=row.getBoundingClientRect();
    toIdx=_vpDropIndex(fromIdx,toIdx,e.clientY>=rect.top+rect.height/2);
    if(toIdx===fromIdx){ _undoStack.pop(); _syncUndoButtons(); _dragPid=null; return; }   /* dropped where it already sits: no undo step */
  }
  const [moved]=presets.splice(fromIdx,1);
  toIdx=Math.max(0,Math.min(presets.length,toIdx));
  presets.splice(toIdx,0,moved);
  _dragPid=null;
  scheduleRender();
}
/* ══ end VPADV-CLICKTHROUGH-1 ══ */
function _fsSrcDragStart(ev){
  const card=ev.currentTarget; const name=(card&&card.dataset)?card.dataset.src:'';
  if(!name||!ev.dataTransfer) return;
  _lbkDragBlur(card);   /* 16lc-vpcards-fix (F6): the keys act on the tile again after the drop */
  ev.dataTransfer.setData('text/plain','fs-src:'+name);
  ev.dataTransfer.effectAllowed='copy';
  _lbtGhostStart(ev,card);   /* 16lt-dragshrink: before the card is marked as dragged (the copy is the card as it looks) */
  card.classList.add('dragging');
  _fsDragNow=true;   /* 16lc-vpcards: the panel keeps this DOM until the drag ends */
}
function _fsClearDropHot(){
  _lbtGhostEnd();   /* 16lt-dragshrink */
  document.querySelectorAll('.fs-drop-hot').forEach(e=>e.classList.remove('fs-drop-hot'));
  document.querySelectorAll('.fs-src.dragging, #fs-source-list .dragging').forEach(e=>e.classList.remove('dragging'));   /* 16lc-vpcards: a card too */
  _fsDragNow=false;
}
function _fsCanvasDragOver(ev){
  const dt=ev.dataTransfer; if(!dt) return;
  const types=dt.types?Array.prototype.slice.call(dt.types):[];
  if(types.indexOf('text/plain')<0) return;
  const tgt=_fsDropTarget(ev);
  document.querySelectorAll('.fs-drop-hot').forEach(e=>{ if(!tgt||e!==tgt.el) e.classList.remove('fs-drop-hot'); });
  if(!tgt) return;
  ev.preventDefault(); dt.dropEffect='copy';
  tgt.el.classList.add('fs-drop-hot');
}
function _fsCanvasDrop(ev){
  const raw=ev.dataTransfer?ev.dataTransfer.getData('text/plain'):'';
  if(!raw||raw.indexOf('fs-src:')!==0) return;
  const tgt=_fsDropTarget(ev); _fsClearDropHot();
  if(!tgt) return;
  ev.preventDefault(); ev.stopPropagation();
  const name=raw.slice(7);
  if(tgt.kind==='layer') _fsAssignLayer(tgt.pid,tgt.sid,tgt.n,name);
  else if(tgt.kind==='aux') _fsAssignAux(tgt.pid,tgt.dsmId,name);
  else _fsAssignBg(tgt.pid,tgt.sid,name);
}
