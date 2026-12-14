/* ═══ engine/sizes.js ═══ every way a destination's size or a blend changes: a blend typed or taken away, a size typed in the blend window, a corner dragged ═══ */

/* They stand together because they ought to be ONE rule. Today each does what it did where it came from: the blend window keeps the overlap in pixels, the
   corner drag and the other boxes let a blend grow. Omar's rule for all of them (2026-12-13, not built yet): "the blend zone should keep it percentage size of
   the new overall destinations": the red % stays, the pixels are worked out again. */

/* the overlap of two destinations in pixels; everything after the pair moves with its right one, so no new blend and no gap comes further down. true = done */
function blendPxSet(pid,aSid,bSid,newPx){
  const p = presets.find(x => x.id === pid); if(!p) return false;
  if(!p.positions) initStripPositions(pid);
  const sa = screens.find(x => x.id === aSid);
  const sb = screens.find(x => x.id === bSid);
  if(!sa || !sb) return false;
  const pa = {...(p.positions[aSid]||{x:0,y:0})};
  const pb = {...(p.positions[bSid]||{x:0,y:0})};
  if(_blendAxisOf(pa,pb,getEffectiveDims(sa,pid),getEffectiveDims(sb,pid))==='y'){ _setBlendPxY(p,pid,sa,sb,pa,pb,newPx); return false; }
  let leftSid, rightSid, leftPos, rightPos, leftDims;
  if(pa.x <= pb.x){ leftSid = aSid; rightSid = bSid; leftPos = pa; rightPos = pb; leftDims = getEffectiveDims(sa, pid); }
  else            { leftSid = bSid; rightSid = aSid; leftPos = pb; rightPos = pa; leftDims = getEffectiveDims(sb, pid); }
  pushUndo();
  // 2026-06-04: capture original right-member x + cascade threshold,
  // then shift every downstream screen by the same delta so D3 + D4
  // don't accidentally become new blends and any chain blends with
  // the right member stay intact.
  const oldRightX = rightPos.x;
  const cascadeFrom = leftPos.x + leftDims.w; // left member's right edge
  rightPos.x = leftPos.x + leftDims.w - newPx;
  const deltaX = rightPos.x - oldRightX;
  setPosition(p,rightSid,rightPos);
  if(deltaX !== 0){
    screens.forEach(other => {
      if(other.id === aSid || other.id === bSid) return;
      const op = p.positions[other.id];
      if(!op) return;
      if(op.x >= cascadeFrom) op.x += deltaX;
    });
  }
  return true;
}
/* a blend taken away: the right (or lower) destination, and all at or past its place, move by the overlap. One Undo step. true = something moved */
function blendBreak(pid,aSid,bSid){
  pushUndo(); const p = presets.find(x => x.id === pid), a = screens.find(x => x.id === aSid), b = screens.find(x => x.id === bSid); if(!p || !p.positions || !a || !b) return false;
  const pa = p.positions[aSid], pb = p.positions[bSid]; if(!pa || !pb) return false; const ea = getEffectiveDims(a, pid), eb = getEffectiveDims(b, pid);
  if(_blendAxisOf(pa,pb,ea,eb)==='y'){
    const aTop=pa.y<=pb.y, top=aTop?a:b, topPos=aTop?pa:pb, botPos=aTop?pb:pa, px=(topPos.y+getEffectiveDims(top,pid).h)-botPos.y, oldY=botPos.y;
    if(px>0) screens.forEach(function(o){ const op=p.positions[o.id]; if(o.id!==top.id&&op&&op.y>=oldY) setPosition(p,o.id,op.x,op.y+px); });
    return true;
  }
  const aIsLeft = pa.x <= pb.x;
  const leftSid = aIsLeft ? aSid : bSid;
  const leftPos = aIsLeft ? pa : pb;
  const leftDims = aIsLeft ? ea : eb;
  const rightPos = aIsLeft ? pb : pa;
  const blendPx = (leftPos.x + leftDims.w) - rightPos.x;
  if(blendPx <= 0) return false;
  // Shift the right member + every screen at or past the right
  // member's old x by blendPx. The left member stays anchored.
  const oldRightX = rightPos.x;
  screens.forEach(other => {
    if(other.id === leftSid) return;
    const op = p.positions[other.id];
    if(!op) return;
    if(op.x >= oldRightX) op.x += blendPx;
  });
  return true;
}
/* a size typed in the blend window: the destination alone changes; what stood right of it moves along, a blended group as one. One Undo step. false = the same */
function destSizeInBlend(sid,dim,newVal){
  const s = screens.find(x => x.id === sid); if(!s) return false;
  const oldVal = parseInt(dim === 'w' ? s.w : s.h) || 0; if(newVal === oldVal) return false;
  pushUndo();
  const delta = newVal - oldVal;
  if(dim === 'w'){
    s.w = newVal;
    // Phase 2 cascade per preset
    presets.forEach(pr => {
      if(!pr.positions) return;
      const thisPos = pr.positions[sid];
      if(!thisPos) return;
      const thisX = thisPos.x;
      const _bgList2 = (typeof _bgGroups === 'function') ? _bgGroups(pr.positions, pr.id) : [];
      const _bgOf = {};
      _bgList2.forEach(g => { if(g.length > 1) g.forEach(id => { _bgOf[id] = g; }); });
      const _getGroup = id => _bgOf[id] || [id];
      const _toShift = new Set();
      // Pass 1: cascade rule (op.x >= edited screen's OLD right edge)
      screens.forEach(other => {
        if(other.id === sid) return;
        const op = pr.positions[other.id];
        if(op && op.x >= thisX + oldVal){
          _getGroup(other.id).forEach(id => _toShift.add(id));
        }
      });
      // Pass 2: blend group members to the right of edited screen's center
      const _myGroup = _getGroup(sid);
      if(_myGroup.length > 1){
        const _sidCenter = thisX + oldVal / 2;
        _myGroup.forEach(id => {
          if(id === sid) return;
          const op = pr.positions[id];
          if(!op) return;
          const os = screens.find(x => x.id === id);
          if(!os) return;
          const oCenter = op.x + (parseInt(os.w) || 0) / 2;
          if(oCenter > _sidCenter) _toShift.add(id);
        });
      }
      _toShift.forEach(id => {
        if(id === sid) return;
        const op = pr.positions[id];
        if(op) op.x += delta;
      });
    });
  } else {
    // dim === 'h' — set height + re-center all screens vertically per preset
    s.h = newVal;
    presets.forEach(pr => {
      if(!pr.positions) return;
      const maxH = screens.reduce((a, ss) => Math.max(a, parseInt(ss.h) || 0), 1);
      screens.forEach(ss => {
        const pos = pr.positions[ss.id];
        if(pos) pos.y = Math.round((maxH - (parseInt(ss.h) || 0)) / 2);
      });
    });
  }
  return true;
}
/* a place typed in Destination Properties: only a box that was changed counts, so the place a new size just gave it stays */
function posTyped(p,sid,x0,y0,x,y){
  if(!p.positions) p.positions={}; if(!p.positions[sid]) setPosition(p,sid,x0||0,y0||0);
  if(!isNaN(x)&&x!==x0) p.positions[sid].x=Math.max(0,x); if(!isNaN(y)&&y!==y0) p.positions[sid].y=Math.max(0,y);
}
/* a corner is dragged: remembers how everything stands, to(w, h) works the strip out again from there on every move, end() once at the end */
function destSizing(sid){
  const s=screens.find(x=>x.id===sid), sw=parseInt(s.w), sh=parseInt(s.h);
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

  return {
    to: function(fw,fh){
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

    if(!_hasGroup) _nonGroupCascade(deltaW, deltaH);   // live: what you see during the drag IS the final layout
    },
    end: function(){
    const deltaW=parseInt(s.w)-sw, deltaH=parseInt(s.h)-sh;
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
    }
  };
}
