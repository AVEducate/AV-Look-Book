/* ═══ architect/video-presets/canvas.js ═══ Video Presets, what happens: drawing the canvas, the preset rows and their boxes, fitting the Simple canvas, the move arrows ═══ */

var _LB_ENG_FREE_STEP=false;   /* 16ko: see _execMove */

// ---- Chip interactions ----
let _layerClickTimer=null;

function setAOIField(el){
  // 2026-06-02: smarter X/Y handling so the inputs actually move the
  // box. Previously X was clamped to (sw - w) which meant a full-bounds
  // AOI couldn't shift its origin at all. Now: when X moves, shrink W
  // to fit (and vice versa for Y/H). When W/H change, shift X/Y if
  // needed to keep the box on-canvas.
  const pid=el.dataset.pid,sid=el.dataset.sid,dim=el.dataset.dim;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const v=Math.max(0,parseInt(el.value)||0);
  const aoi=getAOI(pid,sid)||{x:0,y:0,w:sw,h:sh};
  let fields={};
  if(dim==='w'){
    const newW=Math.max(1,Math.min(sw-aoi.x,v));
    fields={w:newW};
  } else if(dim==='h'){
    const newH=Math.max(1,Math.min(sh-aoi.y,v));
    fields={h:newH};
  } else if(dim==='x'){
    const newX=Math.max(0,Math.min(sw-1,v));
    let newW=aoi.w;
    if(newX+newW>sw) newW=sw-newX;
    fields={x:newX,w:newW};
  } else if(dim==='y'){
    const newY=Math.max(0,Math.min(sh-1,v));
    let newH=aoi.h;
    if(newY+newH>sh) newH=sh-newY;
    fields={y:newY,h:newH};
  }
  const _vpU=_vpSnap();
  setAOI(pid,sid,fields);
  _vpPush(_vpU);
  scheduleRender();
}

// ── Move Symbol ───────────────────────────────────────────────────────────────
// Shows a 4-directional arrow overlay centered on the selected screen.
// Arrows are white=available, grey=blocked. Click arrow to swap positions.

function showMoveSymbol(pid,sid){
  _moveSel={pid,sid};
  _renderMoveSymbol();
}
/* the on-canvas arrow press (called from _execMove) */
function _lbSwapMove(pid,sid,dir){
  if(!_lbSwapApply(pid,sid,dir)) return false;
  hideMoveSymbol();
  scheduleRender();
  requestAnimationFrame(function(){ showMoveSymbol(pid,sid); });
  return true;
}
function _execMove(pid,sid,dir){
  if((dir==='left'||dir==='right')&&!_LB_ENG_FREE_STEP&&typeof _lbSwapMove==='function'){ _lbSwapMove(pid,sid,dir); return; }   /* round 4: one swap rule, see _lbMovePlan */
  pushUndo();
  const p=presets.find(x=>x.id===pid);if(!p)return;
  initStripPositions(pid);
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const myPos={...(p.positions[sid]||{x:0,y:0})};
  const sh=parseInt(s.h);
  const inEng=!!fsPresetId;

  if(dir==='up'||dir==='down'){
    // Up/down only available in engineer mode — move pixel position vertically
    const step=_getVertStep(p,sid);
    if(!step){hideMoveSymbol();return;}
    const delta=dir==='up'?-step:step;
    const newY=Math.round(myPos.y+delta);
    setPosition(p,sid,myPos.x,newY);
    if(newY<0){
      const shift=-newY;
      screens.forEach(os=>{
        const pos=p.positions[os.id]||{x:0,y:0};
        setPosition(p,os.id,pos.x,Math.round(pos.y+shift));
      });
      setShowInfo('h',Math.round(parseInt(showInfo('h')||0)+shift));
    } else {
      if(newY+sh>parseInt(showInfo('h')||0)) setShowInfo('h',newY+sh);
    }

  } else if(inEng && _LB_ENG_FREE_STEP){
    /* 16ko (Omar): RETIRED. On the old engineer canvas a left / right arrow slid the destination one full width sideways. Advanced now draws the same tile as Simple, where that step parks the destination exactly on top of its neighbour (it looked deleted). The arrows re-order in Advanced exactly as they do in Simple: the swap branch below. */
    // Engineer mode left/right: move by one effective-width step.
    // (Previously this was a swap-with-neighbour which made D2 "replace"
    // D1 when you tried to push D2 leftward — fixed to a free 2D move.)
    const eff=getEffectiveDims(s, p.id);
    const sw=eff.w;
    const step=sw;
    const delta=dir==='left'?-step:step;
    const newX=Math.round(myPos.x+delta);
    setPosition(p,sid,newX,myPos.y);
    if(newX<0){
      // Shift everything right by the overflow + grow cv-w so positions stay
      // non-negative and the Video Presets can still render correctly.
      const shift=-newX;
      screens.forEach(os=>{
        const pos=p.positions[os.id]||{x:0,y:0};
        setPosition(p,os.id,Math.round(pos.x+shift),pos.y);
      });
      setShowInfo('w',Math.round(parseInt(showInfo('w')||0)+shift));
    } else {
      if(newX+sw>parseInt(showInfo('w')||0)) setShowInfo('w',newX+sw);
    }

  } else {
    // 2026-06-03: Video Presets left/right swap — blend-aware version.
    // Old behavior: swap array entries + repackPositions (which RESET
    // every screen's position across all presets, destroying blend
    // overlaps). New behavior: detect blend groups for the moving
    // screen + swap target, then shift positions so the two blocks
    // exchange places while each group preserves its internal offset
    // (= blend amount is preserved).
    const idx = screens.findIndex(x => x.id === sid);
    if(idx < 0){ hideMoveSymbol(); return; }
    // 2026-06-03: determine sid's blend group from the first preset
    // with positions, then walk past any group members to find the
    // first NON-group neighbor in the direction of travel. This makes
    // D2's ▶ correctly target D3 (not D1) when D2 is the right edge of
    // a [D1, D2] blend group, and prevents the degenerate same-group
    // swap that was leaving the group half-moved.
    const _refP = presets.find(pr => pr.positions);
    let _sidGroup = [sid];
    if(_refP && typeof _bgGroups === 'function'){
      const _grps = _bgGroups(_refP.positions, _refP.id);
      for(const g of _grps){
        if(g.length > 1 && g.includes(sid)){ _sidGroup = g.slice(); break; }
      }
    }
    let targetIdx = dir === 'left' ? idx - 1 : idx + 1;
    while(targetIdx >= 0 && targetIdx < screens.length && _sidGroup.includes(screens[targetIdx].id)){
      targetIdx += dir === 'left' ? -1 : 1;
    }
    if(targetIdx < 0 || targetIdx >= screens.length){ hideMoveSymbol(); return; }
    const targetSid = screens[targetIdx].id;

    // Per-preset blend-aware shift. Each block (= screen + its blend
    // group siblings) translates by a single delta so internal offsets
    // are preserved.
    presets.forEach(pr => {
      if(!pr.positions) return;
      const pos = pr.positions;
      const groups = (typeof _bgGroups === 'function') ? _bgGroups(pos, pr.id) : [];
      function findGroup(id){
        for(const g of groups){
          if(g.length > 1 && g.includes(id)) return g.slice();
        }
        return [id];
      }
      function bbox(ids){
        let minX = Infinity, maxX = -Infinity;
        ids.forEach(id => {
          const sp = pos[id];
          const sc = screens.find(x => x.id === id);
          if(!sp || !sc) return;
          const e = getEffectiveDims(sc, pr.id);
          if(sp.x < minX) minX = sp.x;
          if(sp.x + e.w > maxX) maxX = sp.x + e.w;
        });
        return { left: minX, right: maxX, width: maxX - minX };
      }
      const movingBlock = findGroup(sid);
      const targetBlock = findGroup(targetSid);
      const m = bbox(movingBlock);
      const t = bbox(targetBlock);
      if(!isFinite(m.left) || !isFinite(t.left)) return;
      let movingDelta, targetDelta;
      if(dir === 'left'){
        // moving block goes to target block's old left edge
        movingDelta = t.left - m.left;
        // target block shifts right by the moving block's width
        targetDelta = m.width;
      } else {
        // moving block goes past target block's right edge
        movingDelta = t.right - m.right;
        // target block shifts left by the moving block's width
        targetDelta = -m.width;
      }
      movingBlock.forEach(id => { if(pos[id]) pos[id].x += movingDelta; });
      targetBlock.forEach(id => { if(pos[id]) pos[id].x += targetDelta; });
    });

    // Re-sort the global screens array by the first preset's new
    // positions so array order matches the visual order. Stable for
    // typical blend layouts (overlap → distinct left edges).
    const refP = presets.find(pr => pr.positions);
    if(refP){
      screens.sort((a, b) => {
        const ax = (refP.positions[a.id] || {x:0}).x;
        const bx = (refP.positions[b.id] || {x:0}).x;
        return ax - bx;
      });
    }
    scheduleAutoSave();
  }

  hideMoveSymbol();
  if(fsPresetId){scheduleRender();}
  else scheduleRender();
  requestAnimationFrame(()=>showMoveSymbol(pid,sid));
}
function canvasBgClick(e){
  hideMoveSymbol();
  if(e.target===e.currentTarget||e.target.classList.contains('screens-visual')||e.target.classList.contains('preset-row')){
    const hadSel=!!sel;
    doSelect(null,null);
    if(selLayer){selLayer=null;scheduleRender();_tableSyncLayerSel();}
    else if(hadSel){renderCanvas();renderTable();}
  }
}

function screenClick(e,pid,sid){
  e.stopPropagation();
  if(e.target.closest('.layer-chip')||e.target.closest('.lrh')) return;
  if(e.target.closest('.move-symbol')) return; // let arrow clicks pass
  // 2026-05-21: if a layer was previously selected, clear it AND continue
  // to select this destination in the same click. (Previously this branch
  // had an early `return` which left `sel` empty after the click, so
  // pressing Delete afterwards couldn't find a destination to remove.)
  if(selLayer){selLayer=null;scheduleRender();_tableSyncLayerSel();}

  if(sel&&sel.pid===pid&&sel.sid===sid){
    // Second click on already-selected screen — toggle move symbol
    if(_moveSel&&_moveSel.sid===sid&&_moveSel.pid===pid){
      hideMoveSymbol();
      doSelect(null,null);
    } else {
      showMoveSymbol(pid,sid);
    }
  } else {
    hideMoveSymbol();
    window._lbSelFromCanvas=true;   /* round 3: the box was clicked, so it is on screen: scrolling it moved the preset under the pointer and the second click of a double-click missed */
    try{ doSelect(pid,sid); } finally { window._lbSelFromCanvas=false; }
    showMoveSymbol(pid,sid);
  }
}

function _rcBlendGroups(pos,sc,pid){
  // 2026-06-02: when destinations overlap (blend zones), the connected
  // component forms one logical ultra-wide screen. Show its total
  // resolution as a chip at the group's bottom-right corner.
  // Math: bounding box of the connected component = sum of widths minus
  // sum of blend overlaps for a horizontal chain. Same rule works for
  // vertical stacks and L-shapes — we just take the bbox.
  const n = screens.length;
  if(n < 2) return '';
  const _hp = presets.find(x=>x.id===pid);
  const parent = screens.map((_, i) => i);
  function find(i){ while(parent[i] !== i){ parent[i] = parent[parent[i]]; i = parent[i]; } return i; }
  function union(i, j){ const ri = find(i), rj = find(j); if(ri !== rj) parent[ri] = rj; }
  // Pair-wise overlap → union
  for(let i = 0; i < n; i++){
    for(let j = i + 1; j < n; j++){
      const sa = screens[i], sb = screens[j];
      const pa = pos[sa.id] || {x:0,y:0};
      const pb = pos[sb.id] || {x:0,y:0};
      const ea = getEffectiveDims(sa, pid);
      const eb = getEffectiveDims(sb, pid);
      const ix1 = Math.max(pa.x, pb.x), iy1 = Math.max(pa.y, pb.y);
      const ix2 = Math.min(pa.x + ea.w, pb.x + eb.w);
      const iy2 = Math.min(pa.y + ea.h, pb.y + eb.h);
      if(_screenHidden(_hp,sa.id)||_screenHidden(_hp,sb.id)) continue;
      if(ix2 > ix1 && iy2 > iy1) union(i, j);
    }
  }
  // Bucket indices by root
  const buckets = {};
  for(let i = 0; i < n; i++){
    const r = find(i);
    (buckets[r] = buckets[r] || []).push(i);
  }
  let html = '';
  for(const r in buckets){
    const idx = buckets[r];
    if(idx.length < 2) continue;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for(const i of idx){
      const s = screens[i];
      const ps = pos[s.id] || {x:0,y:0};
      const e = getEffectiveDims(s, pid);
      if(ps.x < minX) minX = ps.x;
      if(ps.y < minY) minY = ps.y;
      if(ps.x + e.w > maxX) maxX = ps.x + e.w;
      if(ps.y + e.h > maxY) maxY = ps.y + e.h;
    }
    const totW = maxX - minX;
    const totH = maxY - minY;
    // 2026-06-02: find the rightmost destination in the group so the
    // chip lives inside its bottom-right corner (opposite the per-dest
    // 1920x1080 label at bottom-left).
    let rmx = -Infinity, rmy = 0, rmw = 0, rmh = 0;
    for(const i of idx){
      const s = screens[i];
      const ps = pos[s.id] || {x:0,y:0};
      const e = getEffectiveDims(s, pid);
      if(ps.x + e.w > rmx + rmw){ rmx = ps.x; rmy = ps.y; rmw = e.w; rmh = e.h; }
    }
    const inset = 6;
    // Place chip with its bottom-right corner at (rightmost.bottomRight - inset)
    // using translate(-100%,-100%) so the chip's own width/height don't
    // need to be known up-front.
    const cx = Math.round(maxX * sc) - inset;   /* 16li-fix (A1, Omar: "the blend group goes bottom right of the blend destinations"): the whole group's bottom-right corner (a top / bottom blend: the bottom destination's, clear of the zone; side by side: the same place as before) */
    const cy = Math.round(maxY * sc) - inset;
    html += '<div class="blend-group-chip" style="left:'+cx+'px;top:'+cy+'px;transform:translate(-100%,-100%);align-items:flex-end;text-align:right;background:rgba(0,0,0,.30)">'   /* 16li-blendui (Omar: "a 30 percent black BG so its still transparent but also still readable"): inline, it replaces the stylesheet's pale orange wash; z 9 keeps it above every BG, layer and the hatch */
         +    '<div class="bgc-label">Blend Group · '+idx.length+' Dests</div>'
         +    '<div class="bgc-res">'+totW+' × '+totH+'</div>'
         +  '</div>';
  }
  return html;
}

// Cycle selLayer to the next/prev visible layer on the same screen.
// Wraps at ends. Updates the DOM highlight in place via scheduleRender().
function _cycleSelLayer(direction){
  if(typeof selLayer === 'undefined' || !selLayer) return;
  const {pid, sid, n} = selLayer;
  let L = (typeof getLayerNums === 'function') ? getLayerNums(pid) : [1,2,3,4];
  { const _F = L.filter(function(k){ return k === n || !!getL(pid, sid, k); }); if(_F.length) L = _F; }   /* 16lq-tabskip (#9, "yes"): an empty slot is skipped */
  if(!L.length) return;
  const i = L.indexOf(n);
  if(i < 0) return;
  const next = L[((i + direction) % L.length + L.length) % L.length];
  if(typeof updateLayerSelDOM === 'function') updateLayerSelDOM(pid, sid, n, false);
  selLayer = {pid, sid, n: next};
  if(typeof updateLayerSelDOM === 'function') updateLayerSelDOM(pid, sid, next, true);
}


// ══════════════════════════════════════════════════════════════════════
// LAYER MANAGEMENT
// Layer selection, drag, resize, AOI resize, layer panel popup, crop.
// ══════════════════════════════════════════════════════════════════════

function layerChipClick(e,pid,sid,n){
  e.stopPropagation();
  clearTimeout(_layerClickTimer);

  const same=selLayer&&selLayer.pid===pid&&selLayer.sid===sid&&selLayer.n===n;
  if(same){
    // Already selected — click again → open panel (16hu: in engineer mode the right-hand Properties panel is the panel)
    selLayer=null;
    updateLayerSelDOM(pid,sid,n,false);
    if(typeof fsPresetId!=='undefined'&&fsPresetId){ renderFullscreen(); return; }
    openLayerPanel(e,pid,sid,n);
    return;
  }

  // Deselect previous
  if(selLayer) updateLayerSelDOM(selLayer.pid,selLayer.sid,selLayer.n,false);

  // Select this layer
  selLayer={pid,sid,n};
  updateLayerSelDOM(pid,sid,n,true);
  if(typeof fsPresetId!=='undefined'&&fsPresetId){ _fsSetPropTab('layers'); renderFullscreen(); }   // 16hu / 16hw / 16hx: the tile chip lights via _rcChip
}

// Setter: change dead-space gap to a specific pixel value by moving
// the rightmost destination. Pushes undo. dir='h' or 'v'.
function setDeadPx(input){
  const pid = input.dataset.pid;
  const aSid = input.dataset.asid, bSid = input.dataset.bsid;
  const dir = input.dataset.dir || 'h';
  const newPx = Math.max(0, parseInt(input.value) || 0);
  const p = presets.find(x => x.id === pid); if(!p) return;
  if(!p.positions) initStripPositions(pid);
  const sa = screens.find(x => x.id === aSid);
  const sb = screens.find(x => x.id === bSid);
  if(!sa || !sb) return;
  const pa = {...(p.positions[aSid]||{x:0,y:0})};
  const pb = {...(p.positions[bSid]||{x:0,y:0})};
  const _ovlT=_ovlBegin();   /* no-overlap guard: a wider gap can push this destination onto the next one */
  pushUndo();
  if(dir === 'h'){
    let leftSid, rightSid, leftPos, rightPos, leftDims;
    if(pa.x <= pb.x){ leftSid = aSid; rightSid = bSid; leftPos = pa; rightPos = pb; leftDims = getEffectiveDims(sa, pid); }
    else            { leftSid = bSid; rightSid = aSid; leftPos = pb; rightPos = pa; leftDims = getEffectiveDims(sb, pid); }
    rightPos.x = leftPos.x + leftDims.w + newPx;
    setPosition(p,rightSid,rightPos);
  } else {
    let topSid, botSid, topPos, botPos, topDims;
    if(pa.y <= pb.y){ topSid = aSid; botSid = bSid; topPos = pa; botPos = pb; topDims = getEffectiveDims(sa, pid); }
    else            { topSid = bSid; botSid = aSid; topPos = pb; botPos = pa; topDims = getEffectiveDims(sb, pid); }
    botPos.y = topPos.y + topDims.h + newPx;
    setPosition(p,botSid,botPos);
  }
  _ovlEnd(_ovlT);
  scheduleRender();
}

// Setter: change dead-space gap via feet input (converts to px first).
function setDeadFt(input){
  const ft = Math.max(0, parseFloat(input.value) || 0);
  const px = _ftToPx(ft);
  // Reuse setDeadPx by spoofing the input value
  const proxy = {dataset: input.dataset, value: String(px)};
  setDeadPx(proxy);
}

function _safeToggleMinimize(e,pid){
  if(e.target.closest('input,textarea,select,button')) return;
  toggleMinimize(pid);
}
/* CONTROLLER: one undo step for the whole reset whatever is ticked; no step when nothing changes. Only this preset. */
function _presetResetRun(pid,parts){
  const p=presets.find(function(x){ return x.id===pid; }); if(!p||!parts) return false;
  const need=_presetResetNeeds(p);
  if(!((parts.dest&&need.dest)||(parts.layers&&need.layers)||(parts.aux&&need.aux))) return false;
  const snap=_vpSnap();
  _presetResetApply(p,{dest:!!parts.dest,layers:!!parts.layers,aux:!!parts.aux});
  if(parts.layers&&typeof selLayer!=='undefined'&&selLayer&&selLayer.pid===pid) selLayer=null;   /* the picked layer is gone */
  if(typeof _lbCloseFloatingPanels==='function') _lbCloseFloatingPanels();   /* an open panel would edit what was just cleared */
  if(typeof closeColorPop==='function') closeColorPop();
  _vpPush(snap);   /* pushUndoFrom + dirty check + autosave */
  scheduleRender();
  return true;
}
function resetPreset(pid){
  const p=presets.find(function(x){ return x.id===pid; }); if(!p) return;
  const need=_presetResetNeeds(p);
  const first=presets.length>0&&presets[0].id===p.id;   /* 16ks preset-reset-fix: on the first preset rotation / name / colour are written to the destination (show-wide); a per-preset reset never touches those, and the window says so */
  const ttl=('Reset '+(p.code||'')+' '+(p.name||'')).replace(/\s+/g,' ').trim()+'?';
  showConfirm({
    variant:'warning', title:_esc(ttl), confirmLabel:'Reset',
    message:'Choose how far back this preset goes. The other presets are not changed. One Undo brings everything back.',
    checks:[
      {key:'all',all:true,label:'Reset All',hint:first?'This preset goes back to the way Quick Setup made it. What the first preset gives to the whole show stays (named under each line); change that in Destination Properties.':'This preset goes back to the way Quick Setup made it.'},
      {key:'dest',label:'Reset Destinations',hint:first
        ?'Clean left-to-right strip: clears this preset\'s blends, free placement, AOI, hidden destinations and EDID notes. Stays: a destination\'s size, rotation and name (on the first preset they belong to the whole show).'
        :'Clean left-to-right strip: clears this preset\'s own blends, free placement, rotation, AOI, hidden destinations, names and EDID notes. Stays: a destination\'s size, and a rotation or name given on the first preset (they belong to the whole show).'},
      {key:'layers',label:'Reset Layers',hint:first
        ?'Removes every layer. Stays: a destination\'s background colour, picture and name (on the first preset they are the show\'s backgrounds).'
        :'Removes every layer and this preset\'s own backgrounds.'},
      {key:'aux',label:'Reset AUX',hint:'Switches every AUX / DSM output on and clears its content and name in this preset.'}
    ],
    checksState:function(t){
      if(!t||!(t.dest||t.layers||t.aux)) return {ok:false,note:'Tick at least one line.'};
      if((t.dest&&need.dest)||(t.layers&&need.layers)||(t.aux&&need.aux)) return {ok:true,note:''};
      return {ok:false,note:'Nothing to reset: what is ticked is already the way Quick Setup made it.'+(first?' A rotation, name or background given on the first preset belongs to the whole show: change it in Destination Properties.':'')};
    },
    onConfirm:function(t){ if(t) _presetResetRun(pid,t); }
  });
}

/* 16ma-sealed: a copied preset is pasted with the names its sources have in the show NOW: one renamed since the copy has its new name, one whose
   rename was undone its old one. The copy stays as it was made; a name the show does not have is looked for along the renames, newest first */
function _copiedNameNow(n){
  const has=function(x){ return _srcNameOrder().indexOf(x)>=0||!!_srcLib(x)||!!_srcIo(x); }; if(!n||has(n)) return n;
  const seen=new Set([n]), next=[n]; while(next.length){ const a=next.shift(); for(let i=_copiedRenames.length-1;i>=0;i--){ const r=_copiedRenames[i], b=r[0]===a?r[1]:(r[1]===a?r[0]:''); if(!b||seen.has(b)) continue; if(has(b)) return b; seen.add(b); next.push(b); } }
  return n;
}
function _copiedNamesNow(p){
  const go=function(m){ if(m&&typeof m==='object') Object.keys(m).forEach(function(k){ if(typeof m[k]==='string') m[k]=_copiedNameNow(m[k]); }); };
  if(p.layers) Object.keys(p.layers).forEach(function(sid){ go(p.layers[sid]); }); go(p.bgNames); go(p.dsmContent); if(p.bgBox) Object.keys(p.bgBox).forEach(function(sid){ if(p.bgBox[sid]) p.bgBox[sid].src=_copiedNameNow(p.bgBox[sid].src); });
}
function pastePreset(targetPid){
  if(!_copiedPreset)return;
  // When called from Ctrl+V without an explicit target, fall back to the
  // preset of whatever destination is currently selected.
  if(!targetPid){
    targetPid = sel && sel.pid;
  }
  if(!targetPid){
    showAlert({variant:'info', title:'Choose a target preset',
      message:'Click Paste on the preset row you want to update.'});
    return;
  }
  const target=presets.find(x=>x.id===targetPid);
  if(!target) return;
  pushUndo();
  // Clone the source's full state, then preserve the TARGET's slot
  // identity (id, code, name, notes). Result: the target keeps its
  // position in the strip + its label, but its content snapshot is
  // replaced by the copied preset's content.
  const cloned=JSON.parse(JSON.stringify(_copiedPreset)); _copiedNamesNow(cloned);
  cloned.id=target.id;
  cloned.code=target.code;
  cloned.name=target.name;
  cloned.notes=target.notes;
  const idx=presets.findIndex(x=>x.id===targetPid);
  if(idx>=0) presets[idx]=cloned;
  scheduleRender();
  scheduleAutoSave();
  // Scroll the updated preset into view + brief green highlight pulse.
  requestAnimationFrame(()=>{
    const row=document.querySelector(`.preset-row[data-pid="${target.id}"]`);
    if(!row) return;
    row.scrollIntoView({behavior:'smooth', block:'nearest'});
    const origBorder=row.style.borderColor||'';
    const origShadow=row.style.boxShadow||'';
    row.style.transition='all .3s ease';
    row.style.borderColor='var(--n-green)';
    row.style.boxShadow='0 0 16px rgba(77,220,138,.4)';
    setTimeout(()=>{
      row.style.borderColor=origBorder;
      row.style.boxShadow=origShadow;
    }, 900);
  });
}
function lbStartShow(card){ if(typeof openModal==='function') openModal(); }
