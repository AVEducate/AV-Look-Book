/* ═══ engine/canvas.js ═══ where destinations sit: positions, packing, canvas size, overlaps, blends, combined screens, gaps, the no-overlap guard, move steps ═══ */
// 2026-06-02: pixel-to-feet conversion derived from PPI.
// Default: 16 PPI, because the most common LED tile is 192 px per foot (owner 2026-09-21; it was 96 PPI / 1152 px).
// At 16 PPI, 1 foot = 16 × 12 = 192 pixels. A PPI the user stored (a11y settings, s.ppi) still wins: see _loadPPI.
// User can change PPI in Help → Accessibility → Pixel-Feet Conversion.
let _PPI = 16;
var _bdDrawn=null;   /* the drawn extent {w,h} of the canvas when the show has a backdrop (the Canvas size leaves backdrops out); null otherwise */
var _kzRestoring=false;   /* the app's own restore through doUndo (_ovlRevert, a refused overlap) is never refused */
/* ══ 16lg-blend-fix (r16lo fix step, 2026-10-08: the attack's findings and Omar's answer A1) ══
   D1 a destination drag is HELD (_cbHold, set by startHomeScreenDrag once the press moves): while the mouse is down, and while the drag's
      "Create Blend Zone?" question is open ('dlg', let go by itself once that window is closed), the combined screens are not worked out
      again; the drop does that once. A destination passing over a combined screen and dropped back where it began leaves the combined
      screen, its layer places and its ON / OFF exactly as they were. While held a group is drawn combined only under its own master's entry.
   D4 a group with a turned member (Rotation) is still found (rot): drawn as separate screens as before, no switch; its master's layers go
      back inside the master with their combined places kept (_cbPause, the switch OFF's keep) and come back when the member is turned back
      (_cbResume, the switch ON); a group switched OFF stays OFF through a turn and back.
   D5 a slave's own layers are hidden: no pick stays on one (_cbSelDrop, at every draw).
   D6 the layer window's X / Y on a combined master count from the combined screen's top-left corner (_cbOrg).
   A1 a new layer on a combined master starts centred on the WHOLE combined screen (_lbPlaceNewLayer). ══ */
var _cbHold=false;
/* a backdrop never blends: when the destination that becomes one overlaps another, the row opens up so it sits beside it */
function _bdUnblend(sid){
  presets.forEach(function(p){
    if(!p.positions||!p.positions[sid]) return;
    for(var guard=0; guard<screens.length*2+2; guard++){
      var me=screens.find(function(x){ return x.id===sid; }); if(!me) return;
      var mp=p.positions[sid], me2=getEffectiveDims(me,p.id), hit=null;
      screens.forEach(function(o){
        if(hit||o.id===sid||_screenHidden(p,o.id)) return; var op=p.positions[o.id]; if(!op) return; var oe=getEffectiveDims(o,p.id);
        if(Math.min(mp.x+me2.w,op.x+oe.w)>Math.max(mp.x,op.x)&&Math.min(mp.y+me2.h,op.y+oe.h)>Math.max(mp.y,op.y)) hit={o:o,op:op,oe:oe};
      });
      if(!hit) break;
      var d=0;
      if(hit.op.x<mp.x){ d=hit.op.x+hit.oe.w-mp.x; var from=mp.x; screens.forEach(function(o){ var q=p.positions[o.id]; if(q&&o.id!==hit.o.id&&(o.id===sid||q.x>=from)) q.x+=d; }); }
      else { d=mp.x+me2.w-hit.op.x; var from2=hit.op.x; screens.forEach(function(o){ var q=p.positions[o.id]; if(q&&o.id!==sid&&q.x>=from2) q.x+=d; }); }
      if(!(d>0)) break;
    }
  });
}
/* THE CANVAS SIZE leaves backdrops out: it is what the processor feeds, and a backdrop takes no video. Per preset, the
   span the other destinations reach, less the stretches only a backdrop covers (dead space still counts, as before).
   The backdrop is still drawn to scale in the row: _bdDrawn keeps the full drawn extent for the canvases. */
function _bdOnly(B,N,max){
  var pts=[0,max]; B.concat(N).forEach(function(v){ pts.push(v[0],v[1]); });
  pts=pts.filter(function(x){ return x>=0&&x<=max; }).sort(function(a,b){ return a-b; });
  var tot=0;
  for(var i=0;i+1<pts.length;i++){ var a=pts[i], b=pts[i+1]; if(!(b>a)) continue; var m=(a+b)/2;
    if(B.some(function(v){ return v[0]<=m&&m<v[1]; })&&!N.some(function(v){ return v[0]<=m&&m<v[1]; })) tot+=b-a; }
  return tot;
}
function _bdCanvasReport(tw,th){
  if(!_bdAny()){ _bdDrawn=null; return null; }
  _bdDrawn={w:tw,h:th};
  var nb=screens.filter(function(s){ return !_bdIs(s); }), bd=screens.filter(_bdIs);
  if(!nb.length) return {w:0,h:0};
  if(!presets.length) return {w:nb.reduce(function(a,s){ return a+effW(s)+(parseInt(s.gap)||0); },0), h:nb.reduce(function(a,s){ return Math.max(a,effH(s)); },0)};
  var W=0,H=0;
  presets.forEach(function(p){
    var pos=p.positions||{};
    var iv=function(list,ax){ return list.map(function(s){ var e=getEffectiveDims(s,p.id), q=pos[s.id]||{x:0,y:0}; return ax==='x'?[q.x,q.x+e.w]:[q.y,q.y+e.h]; }); };
    var Nx=iv(nb,'x'), Bx=iv(bd,'x'), Ny=iv(nb,'y'), By=iv(bd,'y');
    var mx=Nx.reduce(function(m,v){ return Math.max(m,v[1]); },0), my=Ny.reduce(function(m,v){ return Math.max(m,v[1]); },0);
    W=Math.max(W,mx-_bdOnly(Bx,Nx,mx)); H=Math.max(H,my-_bdOnly(By,Ny,my));
  });
  return {w:Math.round(W),h:Math.round(H)};
}
function _bdDrawW(v){ return (_bdDrawn&&_bdDrawn.w>v)?_bdDrawn.w:v; }
function _bdDrawH(v){ return (_bdDrawn&&_bdDrawn.h>v)?_bdDrawn.h:v; }

// ── Rotation layout guard (2026-08-20, build 16dp) ────────────────────────────
// When a rotation edit flips a destination's effective footprint (crosses an
// orthogonal boundary), the historical behavior repacked EVERY affected preset
// into the clean strip — silently destroying hand-built blend layouts.
// setRotationSmart keeps the silent repack for untouched auto layouts and asks
// (Keep my layout / Re-arrange everything) when deliberate positioning exists.
// Paste + snapshot-restore keep calling setRotation directly — never prompt.

// Effective dims at an EXPLICIT rotation (getEffectiveDims math, injectable rot).
function _effDimsAt(s, rot){
  const w=parseInt(s.w)||0, h=parseInt(s.h)||0;
  const r=((rot%360)+360)%360;
  if(r===0||r===180)return{w,h};
  if(r===90||r===270)return{w:h,h:w};
  const rad=r*Math.PI/180;
  const c=Math.abs(Math.cos(rad)), si=Math.abs(Math.sin(rad));
  return{w:Math.round(w*c+h*si), h:Math.round(w*si+h*c)};
}

// True when pid's stored positions still match the untouched auto strip that
// repackPositions would produce. sid/baseRot evaluate THAT screen at its
// pre-edit rotation, so detection stays correct even after the rotation value
// itself has been written (the live rotate-drag defers layout to mouse-up).
function _isAutoStripLayout(pid, sid, baseRot){
  const p=presets.find(x=>x.id===pid); if(!p) return true;
  if(!p.positions || !Object.keys(p.positions).length) return true;
  const dims=s=>(s.id===sid && baseRot!==undefined)?_effDimsAt(s,baseRot):getEffectiveDims(s,pid);
  const maxH=screens.reduce((a,s)=>Math.max(a,dims(s).h),1);
  let curX=0;
  for(const s of screens){
    const e=dims(s);
    const pos=p.positions[s.id];
    if(pos && (Math.round(pos.x)!==curX || Math.round(pos.y)!==Math.round((maxH-e.h)/2))) return false;
    curX+=e.w;
  }
  return true;
}

// "Keep my layout": re-flow the rotated screen's ROW so its new footprint
// slots in with every adjacent relationship preserved verbatim — blend
// overlaps (negative gaps) and deliberate dead space (positive gaps) keep
// their exact pixel values, so rotation can never open an accidental gap
// (2026-08-20, 16dq — was a naive centre-swap that left width-delta holes).
// Screens in other rows (no y-range overlap with the rotated screen) and
// other presets stay exactly where the user put them.
function _rotKeepInPlace(pid, sid, prevDims){
  const p=presets.find(x=>x.id===pid); if(!p||!p.positions||!p.positions[sid]) return;
  const s=screens.find(x=>x.id===sid); if(!s) return;
  const nd=getEffectiveDims(s,pid);
  const rp=p.positions[sid];
  // Row = every positioned screen whose PRE-rotation y-range overlaps the
  // rotated screen's pre-rotation y-range.
  const oldD=o=> o.id===sid ? prevDims : getEffectiveDims(o,pid);
  const y1=rp.y, y2=rp.y+prevDims.h;
  const row=screens.filter(o=>{
    const op=p.positions[o.id]; if(!op) return false;
    const d=oldD(o);
    return op.y<y2 && y1<op.y+d.h;
  }).sort((a,b)=>p.positions[a.id].x-p.positions[b.id].x);
  if(!row.length) return;
  // Capture each adjacent pair's OLD gap before any move.
  const gaps=[];
  for(let i=0;i<row.length-1;i++){
    gaps.push(p.positions[row[i+1].id].x-(p.positions[row[i].id].x+oldD(row[i]).w));
  }
  // Vertical: keep the rotated screen's centre. Horizontal is owned by the
  // strip re-flow below (a centre-swap there would change neighbour gaps).
  setPosition(p, sid, rp.x, Math.max(0, Math.round(rp.y+(prevDims.h-nd.h)/2)));
  // Re-flow the row left-to-right: NEW widths, identical gaps.
  let curX=p.positions[row[0].id].x;
  for(let i=0;i<row.length;i++){
    const o=row[i];
    setPosition(p, o.id, Math.round(curX), p.positions[o.id].y);
    if(i<row.length-1) curX+=getEffectiveDims(o,pid).w+gaps[i];
  }
}

// Effective layout dimensions accounting for rotation.
// For 0/180 → raw {w,h}; for 90/270 → swapped; arbitrary → AABB of rotated rect.
// Optional pid → use per-preset rotation override. Without pid → global s.rotation.
function getEffectiveDims(s, pid){
  const w=parseInt(s.w)||0, h=parseInt(s.h)||0;
  const rotRaw = pid ? getRotation(pid, s.id) : parseFloat(s.rotation||0);
  const r=((rotRaw%360)+360)%360;
  if(r===0||r===180)return{w,h};
  if(r===90||r===270)return{w:h,h:w};
  const rad=r*Math.PI/180;
  const c=Math.abs(Math.cos(rad)), si=Math.abs(Math.sin(rad));
  return{w:Math.round(w*c+h*si), h:Math.round(w*si+h*c)};
}
function totalW(){return screens.reduce((a,s)=>a+getEffectiveDims(s).w+(parseInt(s.gap)||0),0)||1920}

function totalH(){return screens.reduce((a,s)=>Math.max(a,getEffectiveDims(s).h),0)||1080}



// ---- Selection ----






// Initialize strip layout for a preset — places any unpositioned screens after existing ones

function initStripPositions(pid){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.positions)p.positions={};
  // Common vertical center axis: y = maxH/2 (every screen's center sits here).
  const maxH=screens.reduce((a,s)=>Math.max(a,getEffectiveDims(s,pid).h),1);
  // Build ordered list: positioned screens first (in x order), then unpositioned
  const positioned=screens.filter(s=>p.positions[s.id]!==undefined)
    .sort((a,b)=>(p.positions[a.id].x)-(p.positions[b.id].x));
  const unpositioned=screens.filter(s=>p.positions[s.id]===undefined);
  if(unpositioned.length===0) return; // nothing to do
  // Find rightmost edge of all positioned screens
  let curX=positioned.reduce((m,s)=>{const e=getEffectiveDims(s,pid);return Math.max(m,p.positions[s.id].x+e.w);},0);
  // Place each new screen centered on the common axis.
  unpositioned.forEach(s=>{
    const e=getEffectiveDims(s,pid);
    setPosition(p,s.id,curX,Math.round((maxH-e.h)/2));
    curX+=e.w;
  });
}
// Get canvas boundary for a preset (bounding box of all screens)

function getCanvasBounds(pid,sc){
  const p=presets.find(x=>x.id===pid);if(!p)return{x:0,y:0,w:0,h:0};
  if(!p.positions) initStripPositions(pid);
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  screens.forEach(s=>{
    const pos=p.positions[s.id]||{x:0,y:0};
    const e=getEffectiveDims(s,pid);
    minX=Math.min(minX,pos.x);minY=Math.min(minY,pos.y);
    maxX=Math.max(maxX,pos.x+e.w);maxY=Math.max(maxY,pos.y+e.h);
  });
  if(minX===Infinity) return{x:0,y:0,w:0,h:0};
  return{x:minX*sc,y:minY*sc,w:(maxX-minX)*sc,h:(maxY-minY)*sc,rw:maxX-minX,rh:maxY-minY};
}

function _getMoveDirections(pid,sid,inEng,unlocked){
  const dirs={left:false,right:false,up:false,down:false};
  const p=presets.find(x=>x.id===pid);if(!p)return dirs;
  const s=screens.find(x=>x.id===sid);if(!s)return dirs;
  initStripPositions(pid);

  // 2026-06-02: helper — do this screen and another OVERLAP (i.e. are
  // they blend partners)? If yes, the swap arrow pointing toward that
  // partner gets suppressed — you can't swap with what you overlap with.
  function _isBlendPartner(otherSid){
    if(!otherSid) return false;
    const os = screens.find(x => x.id === otherSid);
    if(!os) return false;
    const mp = p.positions[sid] || {x:0,y:0};
    const op = p.positions[otherSid] || {x:0,y:0};
    const me = (typeof getEffectiveDims === 'function') ? getEffectiveDims(s, p.id) : {w:parseInt(s.w), h:parseInt(s.h)};
    const oe = (typeof getEffectiveDims === 'function') ? getEffectiveDims(os, p.id) : {w:parseInt(os.w), h:parseInt(os.h)};
    const ix1 = Math.max(mp.x, op.x), iy1 = Math.max(mp.y, op.y);
    const ix2 = Math.min(mp.x + me.w, op.x + oe.w);
    const iy2 = Math.min(mp.y + me.h, op.y + oe.h);
    return ix2 > ix1 && iy2 > iy1;
  }

  const leftSid  = _findNearestScreen(p,sid,'left');
  const rightSid = _findNearestScreen(p,sid,'right');
  dirs.left  = _lbMovePlan(pid,sid,'left').ok;    /* round 4: the arrow is live exactly when the press would swap */
  dirs.right = _lbMovePlan(pid,sid,'right').ok;
  if(inEng&&unlocked){
    if(_getVertStep(p,sid)) dirs.up=dirs.down=true;
  }
  return dirs;
}

// Find the nearest screen in left/right direction.
// Left = screen with the largest right-edge X that is still <= my left edge.
// Right = screen with the smallest left-edge X that is still >= my right edge.
// Pure X-axis only — Y is irrelevant for left/right movement.
function _findNearestScreen(p,sid,dir){
  const s=screens.find(x=>x.id===sid);if(!s)return null;
  const my=p.positions[sid]||{x:0,y:0};
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const myCx=my.x+sw/2;

  let best=null,bestDist=Infinity;


  screens.forEach(os=>{
    if(os.id===sid)return;
    const op=p.positions[os.id]||{x:0,y:0};
    const ow=parseInt(os.w),oh=parseInt(os.h);
    const yOverlap=my.y<=op.y+oh && my.y+sh>=op.y;
    const oCx=op.x+ow/2;
    const inDir=(dir==='left'&&oCx<myCx)||(dir==='right'&&oCx>myCx);
      if(!yOverlap)return;
    if(!inDir)return;
    const dist=Math.abs(oCx-myCx);
    if(dist<bestDist){bestDist=dist;best=os.id;}
  });
  return best;
}

function _getVertStep(p,sid){
  const rightSid=_findNearestScreen(p,sid,'right');
  if(rightSid){
    const os=screens.find(x=>x.id===rightSid);
    if(os)return parseInt(os.h);
  }
  const leftSid=_findNearestScreen(p,sid,'left');
  if(leftSid){
    const os=screens.find(x=>x.id===leftSid);
    if(os)return parseInt(os.h);
  }
  return null;
}

/* ══ Destination swap: ONE rule for the on-canvas ◀ ▶, the keyboard ← →, Simple and Advanced (round 4, Omar 2026-09-21) ══
   A press swaps the picked destination with its neighbour on that side, in EVERY preset, with everything that belongs to it
   (all of it is stored by destination id, so only positions and the list order change). A blended group moves as one block
   and never swaps with its own partner. Nothing on that side = greyed. A swap that would put a destination on top of another
   one in ANY preset is greyed too, so a press can never create an overlap. Rows: the neighbour is the nearest block that
   shares the row (real vertical overlap, touching rows do not count). */
function _lbMvBlocks(pr){
  const pos=pr.positions||{};
  const groups=(typeof _bgGroups==='function')?_bgGroups(pos,pr.id):screens.map(function(s){ return [s.id]; });
  const out=[];
  groups.forEach(function(g){
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    g.forEach(function(id){
      const sc=screens.find(function(x){ return x.id===id; }), q=pos[id];
      if(!sc||!q) return;
      const e=getEffectiveDims(sc,pr.id);
      if(q.x<l) l=q.x; if(q.x+e.w>r) r=q.x+e.w; if(q.y<t) t=q.y; if(q.y+e.h>b) b=q.y+e.h;
    });
    if(isFinite(l)&&isFinite(t)) out.push({ids:g.slice(),l:l,r:r,t:t,b:b});
  });
  return out;
}
function _lbMvNeighbour(blocks,me,dir){
  let best=null,bd=Infinity; const mc=(me.l+me.r)/2;
  blocks.forEach(function(k){
    if(k===me) return;
    if(!(k.t<me.b&&k.b>me.t)) return;
    const c=(k.l+k.r)/2;
    if(dir==='left'?(c>=mc):(c<=mc)) return;
    const d=Math.abs(c-mc);
    if(d<bd){ bd=d; best=k; }
  });
  return best;
}
/* new positions of one preset after the two destinations (with their blend partners) trade places: {sid:{x,y}} */
function _lbMvSwapIn(pr,sid,tid){
  const out={}; const pos=pr.positions||{};
  const blocks=_lbMvBlocks(pr);
  const M=blocks.find(function(k){ return k.ids.indexOf(sid)>=0; }), T=blocks.find(function(k){ return k.ids.indexOf(tid)>=0; });
  if(!M||!T||M===T) return out;
  const shift=function(k,dx,dy){ k.ids.forEach(function(id){ if(pos[id]) out[id]={x:Math.round(pos[id].x+dx),y:Math.round(pos[id].y+dy)}; }); };
  if(M.t<T.b&&M.b>T.t){
    /* same row: the two blocks trade slots, the outer edges of the pair stay where they were, anything between them
       slides by the width difference, every gap (dead space) stays in its slot, each block keeps its own height line */
    const L=(M.l<=T.l)?M:T, R=(L===M)?T:M;
    const wL=L.r-L.l, wR=R.r-R.l, d=wR-wL;
    const top=Math.min(L.t,R.t), bot=Math.max(L.b,R.b), cL=(L.l+L.r)/2, cR=(R.l+R.r)/2;
    blocks.forEach(function(k){ if(k===L||k===R) return; const c=(k.l+k.r)/2; if(c>cL&&c<cR&&k.t<bot&&k.b>top) shift(k,d,0); });
    shift(R,L.l-R.l,0);
    shift(L,(R.r-wL)-L.l,0);
  } else {
    /* different rows in this preset: they trade their top-left corners */
    shift(M,T.l-M.l,T.t-M.t);
    shift(T,M.l-T.l,M.t-T.t);
  }
  return out;
}
/* The whole move, worked out without touching the show. {ok:false, why:'edge'|'blocked'|'none', preset} or
   {ok:true, target, targetIds, myIds, moves:{pid:{sid:{x,y}}}} */
function _lbMovePlan(pid,sid,dir){
  const no=function(why,pr){ return {ok:false,why:why,preset:pr||null}; };
  if(dir!=='left'&&dir!=='right') return no('none');
  const p=presets.find(function(x){ return x.id===pid; }), s=screens.find(function(x){ return x.id===sid; });
  if(!p||!s) return no('none');
  presets.forEach(function(pr){ initStripPositions(pr.id); });
  const blocks=_lbMvBlocks(p);
  const me=blocks.find(function(k){ return k.ids.indexOf(sid)>=0; });
  if(!me) return no('none');
  const nb=_lbMvNeighbour(blocks,me,dir);
  if(!nb) return no('edge');
  const tid=nb.ids[0]; const moves={}; let bad=null;
  presets.forEach(function(pr){
    if(bad) return;
    const mv=_lbMvSwapIn(pr,sid,tid); moves[pr.id]=mv;
    if(!Object.keys(mv).length) return;
    const before=_overlapPairsForPreset(pr);
    const after=_overlapPairsForPreset({id:pr.id,positions:Object.assign({},pr.positions,mv)});
    after.forEach(function(k){ if(!before.has(k)) bad=pr; });
  });
  if(bad) return no('blocked',bad);
  return {ok:true,target:tid,targetIds:nb.ids.slice(),myIds:me.ids.slice(),moves:moves};
}
/* Does the swap. One undo step. Returns false (and changes nothing, no undo step) when that side is greyed. */
function _lbSwapApply(pid,sid,dir){
  const plan=_lbMovePlan(pid,sid,dir);
  if(!plan.ok) return false;
  pushUndo();
  presets.forEach(function(pr){
    const mv=plan.moves[pr.id]; if(!mv) return;
    Object.keys(mv).forEach(function(id){ setPosition(pr,id,mv[id].x,mv[id].y); });
  });
  /* list order (Destination Combinations, I/O Patch, Wire, exports): the two blocks trade their places in the list,
     every other destination keeps its place */
  const mine=plan.myIds, theirs=plan.targetIds;
  const slots=[]; screens.forEach(function(x,i){ if(mine.indexOf(x.id)>=0||theirs.indexOf(x.id)>=0) slots.push(i); });
  const inOrder=function(ids){ return screens.filter(function(x){ return ids.indexOf(x.id)>=0; }); };
  const seq=(dir==='right')?inOrder(theirs).concat(inOrder(mine)):inOrder(mine).concat(inOrder(theirs));
  slots.forEach(function(at,i){ screens[at]=seq[i]; });
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  return true;
}

function _overlapPairsForPreset(p){
  // 2026-06-04: returns a Set of "sidA|sidB" (sorted) for every pair
  // of screens that overlap in this preset. Used by startHomeScreenDrag
  // to detect new blend zones introduced by a Free Position drag.
  const pairs = new Set();
  if(!p || !p.positions) return pairs;
  const pos = p.positions;
  const n = screens.length;
  for(let i = 0; i < n; i++){
    for(let j = i + 1; j < n; j++){
      const sa = screens[i], sb = screens[j];
      const pa = pos[sa.id] || {x:0,y:0};
      const pb = pos[sb.id] || {x:0,y:0};
      const ea = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sa, p.id) : {w:parseInt(sa.w), h:parseInt(sa.h)};
      const eb = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sb, p.id) : {w:parseInt(sb.w), h:parseInt(sb.h)};
      const ix1 = Math.max(pa.x, pb.x), iy1 = Math.max(pa.y, pb.y);
      const ix2 = Math.min(pa.x + ea.w, pb.x + eb.w);
      const iy2 = Math.min(pa.y + ea.h, pb.y + eb.h);
      if(ix2 > ix1 && iy2 > iy1){
        const key = [sa.id, sb.id].sort().join('|');
        pairs.add(key);
      }
    }
  }
  return pairs;
}

/* ── NO-OVERLAP GUARD (2026-09-21, Omar: "a destination should never go on top of another destination", Simple or
   Advanced, unless it is a blend). ONE overlap test for the whole app: _overlapPairsForPreset(p), the same test the
   Free Position drag uses. Every path that writes a destination's position, size or rotation outside a blend control
   brackets itself:      var t=_ovlBegin();   ...the change...   _ovlEnd(t);
   _ovlEnd compares the overlapping pairs of EVERY preset (size is global, position and rotation are per preset) with
   the pairs from before the action. A NEW pair raises the drag's own question, "Create Blend Zone?". Add to blend keeps
   the change (the action's one undo step stays). Cancel puts the show back exactly as it was before the action, the
   same answer the drag gives, and drops the undo step the action recorded (nothing happened, nothing to undo).
   Opening a show never comes through here: old shows keep their blends.
   OVL-BLOCK-16kr (Omar, 2026-09-21: "if its off that isnt an option, unless they are in FREE GRID then you need to
   ask"): with Blend Zones OFF and Free Position OFF a new pair is BLOCKED, not asked: the same put-back as Cancel, then
   ONE warning alert that names the pair. With Free Position ON, or Blend Zones ON, the question is asked as before. ── */
function _ovlPairs(p){
  const out=new Set(); if(!p||!p.positions||typeof _overlapPairsForPreset!=='function') return out;
  _overlapPairsForPreset(p).forEach(function(k){
    const ab=k.split('|');
    if(!p.positions[ab[0]]||!p.positions[ab[1]]) return;   /* not placed yet in this preset */
    if(_screenHidden(p,ab[0])||_screenHidden(p,ab[1])) return;   /* removed from this preset: not on its canvas */
    out.add(k);
  });
  return out;
}
function _ovlBegin(snap){
  try{ const pairs={}; presets.forEach(function(p){ pairs[p.id]=_ovlPairs(p); }); return {snap:snap||_snapshot(), pairs:pairs, n:_undoStack.length, redo:_redoStack.slice(), done:false}; }   /* 16kr-merge2 */
  catch(e){ return null; }
}
function _ovlNew(tok){
  const out=[];
  presets.forEach(function(p){
    const was=tok.pairs[p.id]; if(!was) return;   /* a preset the action itself created: it only inherits */
    _ovlPairs(p).forEach(function(k){ if(!was.has(k)){ const ab=k.split('|'); out.push({pid:p.id,code:p.code||'',a:ab[0],b:ab[1]}); } });
  });
  return out;
}
function _ovlRevert(tok){
  try{
    _undoStack.push(tok.snap); _kzRestoring=true; try{ doUndo(); } finally{ _kzRestoring=false; } _redoStack.pop();   /* the app's own restore; the undo / redo history is left as it was; 16kz-refresh (L1): never refused as a step with no screen */
    while(_undoStack.length>tok.n) _undoStack.pop();
    if(_undoStack.length&&_undoStack[_undoStack.length-1]===_snapshot()) _undoStack.pop();
    if(tok.redo){ _redoStack.length=0; Array.prototype.push.apply(_redoStack,tok.redo); }   /* "nothing was changed" includes Redo */
    _syncUndoButtons();
    if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  }catch(e){}
}

function _bgGroups(pos,pid){
  // 2026-06-03: returns blend groups as an array of arrays of sids.
  // Two screens are in the same group iff they overlap on this preset.
  // Used by the Phase-2 resize cascade so groups shift as rigid units.
  const n = screens.length;
  if(n < 1) return [];
  const parent = screens.map((_, i) => i);
  function find(i){ while(parent[i] !== i){ parent[i] = parent[parent[i]]; i = parent[i]; } return i; }
  function union(i, j){ const ri = find(i), rj = find(j); if(ri !== rj) parent[ri] = rj; }
  for(let i = 0; i < n; i++){
    for(let j = i + 1; j < n; j++){
      const sa = screens[i], sb = screens[j];
      const pa = pos[sa.id] || {x:0,y:0};
      const pb = pos[sb.id] || {x:0,y:0};
      const ea = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sa, pid) : {w:parseInt(sa.w), h:parseInt(sa.h)};
      const eb = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sb, pid) : {w:parseInt(sb.w), h:parseInt(sb.h)};
      const ix1 = Math.max(pa.x, pb.x), iy1 = Math.max(pa.y, pb.y);
      const ix2 = Math.min(pa.x + ea.w, pb.x + eb.w);
      const iy2 = Math.min(pa.y + ea.h, pb.y + eb.h);
      if(ix2 > ix1 && iy2 > iy1) union(i, j);
    }
  }
  const buckets = {};
  for(let i = 0; i < n; i++){
    const r = find(i);
    (buckets[r] = buckets[r] || []).push(screens[i].id);
  }
  return Object.values(buckets);
}

function _bgNeighbors(pos,pid){
  // 2026-06-02: For each destination, compute which edges (l/r/t/b)
  // have a blend-group neighbor — i.e. another destination that
  // overlaps this one AND extends past this edge. Used by _rcScreenBox
  // to hide the inner-facing resize handles via bg-hide-* classes.
  const map = {};
  const n = screens.length;
  for(let i = 0; i < n; i++){
    const sa = screens[i];
    const pa = pos[sa.id] || {x:0,y:0};
    const ea = getEffectiveDims(sa, pid);
    let l = false, r = false, t = false, b = false;
    for(let j = 0; j < n; j++){
      if(i === j) continue;
      const sb = screens[j];
      const pb = pos[sb.id] || {x:0,y:0};
      const eb = getEffectiveDims(sb, pid);
      const ix1 = Math.max(pa.x, pb.x), iy1 = Math.max(pa.y, pb.y);
      const ix2 = Math.min(pa.x + ea.w, pb.x + eb.w);
      const iy2 = Math.min(pa.y + ea.h, pb.y + eb.h);
      if(ix2 <= ix1 || iy2 <= iy1) continue;
      if(pb.x < pa.x) l = true;
      if(pb.x + eb.w > pa.x + ea.w) r = true;
      if(pb.y < pa.y) t = true;
      if(pb.y + eb.h > pa.y + ea.h) b = true;
    }
    map[sa.id] = {l, r, t, b};
  }
  return map;
}

/* ── adv-canvas merge (round 3): blend axis + 15-25% guidance, large-gap warning, snap-guide geometry, destination-drag
   safety, Fit Canvas. Self-contained helpers; the live functions below call into them. ── */
/* Which way two overlapping destinations blend. 'y' (top / bottom) only when the overlap is wider than it is tall AND the
   two centres sit more above / below each other than side by side. Everything else stays 'x', exactly as before. */
function _blendAxisOf(pa,pb,ea,eb){
  const ow=Math.min(pa.x+ea.w,pb.x+eb.w)-Math.max(pa.x,pb.x), oh=Math.min(pa.y+ea.h,pb.y+eb.h)-Math.max(pa.y,pb.y);
  const dcx=Math.abs((pa.x+ea.w/2)-(pb.x+eb.w/2)), dcy=Math.abs((pa.y+ea.h/2)-(pb.y+eb.h/2));
  return (ow>=oh&&dcy>dcx)?'y':'x';
}
/* One pair's blend numbers on the right axis, from EFFECTIVE (rotation-aware) sizes: {axis, px, smaller, pct}. */
function _blendPairInfo(pid,aSid,bSid){
  const p=presets.find(x=>x.id===pid), sa=screens.find(x=>x.id===aSid), sb=screens.find(x=>x.id===bSid);
  if(!p||!sa||!sb) return null;
  const pos=p.positions||{}, pa=pos[aSid]||{x:0,y:0}, pb=pos[bSid]||{x:0,y:0};
  const ea=getEffectiveDims(sa,pid), eb=getEffectiveDims(sb,pid);
  const axis=_blendAxisOf(pa,pb,ea,eb);
  const px=axis==='y'?(Math.min(pa.y+ea.h,pb.y+eb.h)-Math.max(pa.y,pb.y)):(Math.min(pa.x+ea.w,pb.x+eb.w)-Math.max(pa.x,pb.x));
  const smaller=axis==='y'?Math.min(ea.h,eb.h):Math.min(ea.w,eb.w);
  return {axis:axis,px:px,smaller:smaller,pct:smaller>0?Math.round(px/smaller*100):0};
}
/* 15-25% guidance (from the old _rfOverlapHtml): green tick inside, amber up-arrow under, red down-arrow over. */
function _blendGuide(pct){
  const ok=pct>=15&&pct<=25, low=pct<15;
  return {key:ok?'ok':low?'low':'high', color:ok?'#4ddc8a':low?'#f0c060':'#ff4d5a', mark:ok?'\u2713':low?'\u2191':'\u2193',
    tip:ok?'Inside the recommended 15-25%':low?'Under 15%: widen the blend':'Over 25%: narrow the blend'};
}
/* Top / bottom blend typed in pixels (from the axis y branch of the old fsSetBlendOverlap): the LOWER destination moves,
   everything at or below the upper one's bottom edge rides along. One undo step, only on a real change. */
function _setBlendPxY(p,pid,sa,sb,pa,pb,newPx){
  const aTop=pa.y<=pb.y, top=aTop?sa:sb, bot=aTop?sb:sa, topPos=aTop?pa:pb, botPos=aTop?pb:pa;
  const tD=getEffectiveDims(top,pid), bD=getEffectiveDims(bot,pid);
  const px=Math.max(0,Math.min(Math.min(tD.h,bD.h)-1,newPx));
  const anchorBottom=topPos.y+tD.h, newY=anchorBottom-px, dY=newY-botPos.y;
  if(dY===0){ scheduleRender(); return; }
  pushUndo();
  setPosition(p,bot.id,botPos.x,newY);
  screens.forEach(o=>{
    if(o.id===sa.id||o.id===sb.id) return;
    const op=p.positions[o.id];
    if(op&&op.y>=anchorBottom) setPosition(p,o.id,op.x,op.y+dY);
  });
  scheduleRender();
}
/* Fit Canvas (from the old _fsFitNow, now per preset and rotation-proof because only positions move; canvas W x H follows
   through syncCanvasSize). Visible destinations decide the trim, hidden ones ride along. */
function _fitCanvasPlan(p){
  if(!p||!p.positions) return null;
  let minX=Infinity, minY=Infinity;
  screens.forEach(s=>{
    if(_screenHidden(p,s.id)) return;
    const pos=p.positions[s.id]||{x:0,y:0};
    if(pos.x<minX) minX=pos.x;
    if(pos.y<minY) minY=pos.y;
  });
  if(!isFinite(minX)||!isFinite(minY)) return null;
  minX=Math.max(0,Math.round(minX)); minY=Math.max(0,Math.round(minY));
  return (minX>0||minY>0)?{dx:minX,dy:minY}:null;
}
function _fitCanvasApply(p,plan){
  screens.forEach(s=>{
    const pos=p.positions[s.id]; if(!pos) return;
    setPosition(p,s.id,Math.round(pos.x-plan.dx),Math.round(pos.y-plan.dy));
  });
}
/* User action: ONE undo step, then the batched redraw. pid empty = every preset. Returns false when nothing needed trimming. */
function fitCanvasTrim(pid){
  const list=(pid?presets.filter(x=>x.id===pid):presets).map(p=>({p:p,plan:_fitCanvasPlan(p)})).filter(x=>x.plan);
  if(!list.length) return false;
  pushUndo();
  list.forEach(x=>_fitCanvasApply(x.p,x.plan));
  scheduleRender();
  return true;
}
/* End of a Free Position drag: the drag already pushed its undo step, so the trim rides in the same step. */
function _fitCanvasAfterDrop(p){
  const plan=_fitCanvasPlan(p); if(!plan) return false;
  _fitCanvasApply(p,plan); scheduleRender(); return true;
}

/* ══ 16lg-blend block (r16lo, Omar 2026-10-07 / 08, his picture of KENNY B: "when doing blends the combined screen should allow layers to
   move between both screen ... PJ 1 and PJ 2 are one image now ... the first destination now becomes the master the second one should
   grey out on the bottom excel sheet since it now tied to the first Destination ... BG should look like one solid image across both
   screens, and Layers should sit on top of everything and be able to be placed any where on the screens ... but clicking on the red line
   can still bring the pop up to change thing"; his answers 2026-10-08: the slave's own BG / layers are hidden and kept, back on
   un-blend; the bottom table's slave row greyed, tied to the master; the Look Book the same as the app).
   ONE COMBINED SCREEN, per preset, per EDGE blend group: destinations whose boxes overlap partly (side by side or top / bottom), found
   the way the BLEND GROUP chip finds them (_cbGroups: hidden destinations and backdrops left out); never a full stack or one box inside
   another (ORGILL's P04 / P05 stay exactly as they are), never a group with a rotated member. The MASTER is the group's first
   destination in the destination list (D1 before D2, whatever the canvas order); the others are slaves. Stored in the preset:
   p.combo[<master id>] = {on, ids[, keep]}, saved, undone and copied with + Preset / Paste like positions.
   While on: the master's BG (colour, picture, clip, with its fit / crop) is ONE picture over the group's bounding box (the BLEND GROUP
   chip's W x H), each member box showing its slice (_cbSlicesHTML, worked out again at every draw, so it follows a move or a new blend
   amount); the master's layers keep their record {wf,hf,xf,yf} in fractions of the master's own size, measured from the master's own
   corner, and may sit anywhere inside the combined rectangle (_cbBox widens _layerPosBounds, so the drag, the arrow nudge, the corner
   resize and the layer panel all follow); a layer keeps its place on screen when its group becomes combined; the layers are drawn above
   every member box and the blend zone (_cbLayersHTML, z 7), under the red % marker (z 8, a double-click on it opens the blend options).
   The slaves' own BG and layers are hidden and kept (their table row reads "Blended with <master>", greyed).
   A blend made with this build is combined at once (_cbNorm, run at every draw); a show opened from an older build, a file or a
   draft, gets {on:false} for every edge group it already has (_cbOpen, before the baseline: it opens exactly as before, no change, no
   Undo step); the blend options pop-up's "One combined screen" switch turns a group on or off (_cbToggle, one Undo step: off keeps the
   combined layer places and puts the layers back inside the master, on brings them back). Un-blended (Break Blend, 0 px, dragged
   apart): the entry goes and the master's layers go back inside the master (clamped). The phone (frozen) draws and keeps everything as
   before (_cbLive). Inline styles only, no stylesheet rule (the CSS trap). ══ */
function _cbP(p){ return (p&&typeof p==='object')?p:((typeof presets!=='undefined'&&Array.isArray(presets))?presets.find(function(x){ return x&&x.id===p; }):null); }
/* the master's layers back inside it, each one's combined place kept in ne.keep for _cbResume */
function _cbPause(p,m,ne){
  const L=(p.layerSizes&&p.layerSizes[m])||{}, Q=['wf','hf','xf','yf'], before=JSON.parse(JSON.stringify(L));
  delete ne.keep; _cbClampOwn(p,m);
  const keep={}; Object.keys(before).forEach(function(n){ const a=before[n], b=L[n]; if(!a||!b||typeof a!=='object') return; const ka={}, kb={}; Q.forEach(function(q){ if(a[q]!==undefined) ka[q]=a[q]; if(b[q]!==undefined) kb[q]=b[q]; }); keep[n]={a:ka,b:kb}; });
  if(Object.keys(keep).length) ne.keep=keep;
}
/* the kept combined places back, for every layer not moved since (a layer moved meanwhile stays where it was put) */
function _cbResume(p,m,ne){
  const L=(p.layerSizes&&p.layerSizes[m])||{}, Q=['wf','hf','xf','yf'], keep=ne.keep; delete ne.keep;
  if(keep) Object.keys(keep).forEach(function(n){ const cur=L[n], k=keep[n]; if(!cur||!k||!k.a||!k.b) return; if(!Q.every(function(q){ return cur[q]===k.b[q]; })) return; Q.forEach(function(q){ if(k.a[q]!==undefined) cur[q]=k.a[q]; }); });
}
/* where a combined screen's top-left corner is, in its master's own pixels (0, 0 for everyone else) */
function _cbOrg(pid,sid,sw,sh){ const b=_cbBox(pid,sid); return {x:Math.round(b.x0*sw), y:Math.round(b.y0*sh)}; }
/* the preset where turning sid on preset pid would turn a member of ONE combined screen (pid itself; on the first preset also every
   preset that follows its rotation, having none of its own); null when the rotation is free */
function _cbRotLock(pid,sid){
  if(!pid||!sid||typeof presets==='undefined'||!Array.isArray(presets)) return null;
  const glob=isGlobalPreset(pid);
  for(let i=0;i<presets.length;i++){
    const q=presets[i]; if(!q) continue;
    const own=!!(q.rotations&&q.rotations[sid]!==undefined&&q.rotations[sid]!==null);
    if(q.id!==pid&&!(glob&&!own)) continue;
    if(_cbFind(q,sid)) return q;
  }
  return null;
}
function _cbGroups(p){
  p=_cbP(p); if(!p||typeof screens==='undefined'||!Array.isArray(screens)) return [];
  const pos=p.positions||{};
  const list=screens.filter(function(s){ return s&&!_bdIs(s)&&!_screenHidden(p,s.id)&&pos[s.id]; });
  const r=list.map(function(s){ const q=pos[s.id], e=getEffectiveDims(s,p.id); return {x:+q.x||0,y:+q.y||0,w:+e.w||0,h:+e.h||0}; });
  const par=list.map(function(_,i){ return i; }), stack={};
  const f=function(i){ while(par[i]!==i){ par[i]=par[par[i]]; i=par[i]; } return i; };
  for(let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++){
    const a=r[i], b=r[j];
    if(Math.min(a.x+a.w,b.x+b.w)<=Math.max(a.x,b.x)||Math.min(a.y+a.h,b.y+b.h)<=Math.max(a.y,b.y)) continue;
    par[f(i)]=f(j);
    if((a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h)||(b.x>=a.x&&b.y>=a.y&&b.x+b.w<=a.x+a.w&&b.y+b.h<=a.y+a.h)){ stack[i]=1; stack[j]=1; }   /* a full stack / one box inside another: not a blend edge */
  }
  const by={};
  list.forEach(function(s,i){ const k=f(i); (by[k]=by[k]||[]).push(i); });
  const out=[];
  Object.keys(by).forEach(function(k){
    const ix=by[k].slice().sort(function(a,b){ return a-b; }); if(ix.length<2) return;
    if(ix.some(function(i){ return stack[i]; })) return;
    const rot=ix.some(function(i){ return !!(((getRotation(p.id,list[i].id)%360)+360)%360); });   /* 16lg-blend-fix (D4): a turned member: still this group (its entry is kept), drawn as separate screens */
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    ix.forEach(function(i){ x0=Math.min(x0,r[i].x); y0=Math.min(y0,r[i].y); x1=Math.max(x1,r[i].x+r[i].w); y1=Math.max(y1,r[i].y+r[i].h); });
    const ids=ix.map(function(i){ return list[i].id; });
    out.push({ids:ids, master:ids[0], rect:{x:x0,y:y0,w:x1-x0,h:y1-y0}, boxes:ix.map(function(i){ return {sid:list[i].id,x:r[i].x,y:r[i].y,w:r[i].w,h:r[i].h}; }), first:ix[0], rot:rot});
  });
  out.sort(function(a,b){ return a.first-b.first; });
  return out;
}
/* the entry a group goes by: the one under its master, else one that shares a member (the list was reordered, a destination deleted) */
function _cbMatch(c,g,used){
  if(!c||!g) return null;
  if(c[g.master]&&!(used&&used[g.master])) return g.master;
  const ks=Object.keys(c);
  for(let i=0;i<ks.length;i++){ const k=ks[i], e=c[k]; if(used&&used[k]) continue; if(e&&(g.ids.indexOf(k)>=0||(Array.isArray(e.ids)&&e.ids.some(function(id){ return g.ids.indexOf(id)>=0; })))) return k; }
  return null;
}
function _cbOnG(p,g){
  if(!g||g.rot) return false;   /* 16lg-blend-fix (D4) */
  if(_cbHold){ const e=p&&p.combo&&p.combo[g.master]; return !!(e&&e.on); }   /* 16lg-blend-fix (D1): while a drag is held, only under its own master's entry */
  const k=_cbMatch(p&&p.combo,g); return !!(k!==null&&p.combo[k]&&p.combo[k].on);
}
/* {g, p, role: 'm' master / 's' slave} when sid is in a COMBINED group of preset p; null otherwise (and always on the phone) */
function _cbFind(p,sid){
  p=_cbP(p); if(!p||!p.combo) return null;
  const gs=_cbGroups(p);
  for(let i=0;i<gs.length;i++){ const g=gs[i]; if(g.ids.indexOf(sid)>=0) return _cbOnG(p,g)?{g:g,p:p,role:g.master===sid?'m':'s'}:null; }
  return null;
}
function _cbGroupOf(p,sid){ const gs=_cbGroups(p); for(let i=0;i<gs.length;i++) if(gs[i].ids.indexOf(sid)>=0) return gs[i].rot?null:gs[i]; return null; }   /* 16lg-blend-fix (D4): a turned member: no switch, as before */
/* the master's frame in its own fractions: the combined rectangle for a combined master, 0..1 for everyone else (as before) */
function _cbBox(pid,sid){
  const c=_cbFind(pid,sid); if(!c||c.role!=='m') return {x0:0,x1:1,y0:0,y1:1};
  const s=screens.find(function(x){ return x.id===sid; }), sw=Math.max(1,parseInt(s&&s.w)||1), sh=Math.max(1,parseInt(s&&s.h)||1);
  const P=(c.p.positions||{})[sid]||{x:0,y:0}, R=c.g.rect;
  return {x0:(R.x-P.x)/sw, x1:(R.x+R.w-P.x)/sw, y0:(R.y-P.y)/sh, y1:(R.y+R.h-P.y)/sh};
}
function _cbMaxF(pid,sid){ const b=_cbBox(pid,sid); return {w:Math.max(1,b.x1-b.x0), h:Math.max(1,b.y1-b.y0)}; }
/* every draw (and asOpen = as a show opens, before its baseline): each edge group gets its entry, a group without one is NEW (made with
   this build: combined at once; as a show opens: kept separate); an entry whose group is gone goes, its master's layers back inside it */
function _cbNorm(asOpen){
  if(typeof presets==='undefined'||!Array.isArray(presets)) return;
  if(asOpen) _cbHold=false;
  else if(_cbHold){ if(_cbHold!=='dlg'||lbSay('is the question window open?')) return; _cbHold=false; }   /* 16lg-blend-fix (D1): a held drag (or its open Create Blend Zone? question) changes nothing; the drop does */
  presets.forEach(function(p){
    if(!p) return;
    const c=p.combo||null, gs=_cbGroups(p);
    if(!c&&!gs.length) return;
    const out={}, used={}; let ch=false;
    gs.forEach(function(g){
      const k=_cbMatch(c,g,used); let e;
      if(k===null){ e={on:!asOpen&&!g.rot,ids:g.ids.slice()}; if(g.rot&&!asOpen) e.rot=1; ch=true; }   /* 16lg-blend-fix (D4): made now with a turned member: one screen once it is turned back */
      else {
        used[k]=1; e=c[k];
        if(k!==g.master){ ch=true; if(e&&e.on) _cbClampOwn(p,k); e=Object.assign({},e); delete e.keep; }   /* a new master (the list reordered, the old one deleted): the old one's layers back inside it */
        if(!Array.isArray(e.ids)||e.ids.join('|')!==g.ids.join('|')){ e=Object.assign({},e,{ids:g.ids.slice()}); ch=true; }
        if(g.rot&&e.on){ e=Object.assign({},e,{on:false,rot:1}); _cbPause(p,g.master,e); ch=true; }   /* 16lg-blend-fix (D4): a member turned: separate screens, the master's layers back inside it, their combined places kept */
        else if(!g.rot&&e.rot){ e=Object.assign({},e,{on:true}); delete e.rot; _cbResume(p,g.master,e); ch=true; }   /* turned back: one combined screen again, the places back */
      }
      out[g.master]=e;
    });
    if(c) Object.keys(c).forEach(function(k){ if(!used[k]){ ch=true; if(c[k]&&c[k].on&&!out[k]) _cbClampOwn(p,k); } });
    if(ch){ if(Object.keys(out).length) p.combo=out; else delete p.combo; }
  });
}
function _cbOpen(){ _cbNorm(true); }
/* the blend options pop-up's switch: one Undo step */
function _cbToggle(pid,aSid){
  const p=presets.find(function(x){ return x.id===pid; }); if(!p) return;
  _cbNorm();
  const g=_cbGroupOf(p,aSid), e=g&&p.combo&&p.combo[g.master]; if(!e) return;
  pushUndo();
  const ne=Object.assign({},e);
  if(e.on){ ne.on=false; p.combo[g.master]=ne; _cbPause(p,g.master,ne); }   /* 16lg-blend-fix (D4): the same keep as a turned member */
  else { ne.on=true; p.combo[g.master]=ne; _cbResume(p,g.master,ne); }   /* a layer moved while it was off stays where it was put */
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  scheduleRender();
  lbSay('a combined screen was switched');
}
function _cbFull(g){   /* the members cover the whole combined rectangle (no step in it): one slice is enough */
  const ux=[], uy=[];
  g.boxes.forEach(function(b){ [b.x,b.x+b.w].forEach(function(v){ if(ux.indexOf(v)<0) ux.push(v); }); [b.y,b.y+b.h].forEach(function(v){ if(uy.indexOf(v)<0) uy.push(v); }); });
  ux.sort(function(a,b){ return a-b; }); uy.sort(function(a,b){ return a-b; });
  for(let i=0;i<ux.length-1;i++) for(let j=0;j<uy.length-1;j++){ const cx=(ux[i]+ux[i+1])/2, cy=(uy[j]+uy[j+1])/2; if(!g.boxes.some(function(b){ return cx>b.x&&cx<b.x+b.w&&cy>b.y&&cy<b.y+b.h; })) return false; }
  return true;
}
// ── Per-preset canvas position setter (2026-06-22, Phase 4): the single write
// point for p.positions[sid]. Accepts (p,sid,x,y) or (p,sid,{x,y}). ──
function setPosition(p, sid, x, y){
  if(!p) return;
  if(!p.positions) p.positions={};
  // 2026-09-08 (16ea): destinations live INSIDE the preset window. The
  // canvas grows right/down with content, so the only way to escape it is
  // a negative coordinate — floor at the origin here, the single write point.
  let nx = (x && typeof x==='object') ? x.x : x;
  let ny = (x && typeof x==='object') ? x.y : y;
  if(typeof nx==='number' && nx<0) nx=0;
  if(typeof ny==='number' && ny<0) ny=0;
  p.positions[sid]={x:nx, y:ny};
}

// Rebuild positions as a clean left-to-right strip for the current screens array

function repackPositions(pid){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  p.positions={};
  // Common vertical center axis: every screen's center sits at y = maxH/2.
  const maxH=screens.reduce((a,s)=>Math.max(a,getEffectiveDims(s,pid).h),1);
  let curX=0;
  screens.forEach(s=>{
    const e=getEffectiveDims(s,pid);
    setPosition(p,s.id,curX,Math.round((maxH-e.h)/2));
    curX+=e.w;
  });
}
function _pxPerFoot(){ return _PPI * 12; }
function _pxToFt(px){ return (px / _pxPerFoot()).toFixed(2); }
function _ftToPx(ft){ return Math.round(ft * _pxPerFoot()); }

// Compute the percentage a blend zone covers relative to the smaller
// of the two overlapping destinations.
function _blendPercent(ovPx, awWidth, bwWidth){
  const minW = Math.min(awWidth, bwWidth);
  if(minW <= 0) return 0;
  return Math.round(ovPx / minW * 100);
}
/* the frame a BG box lives in, in the destination's own pixels: the destination, or the combined screen for its master */
function _bgsFrame(p,s){
  const sw=Math.max(1,parseInt(s.w)||1920), sh=Math.max(1,parseInt(s.h)||1080);
  const b=(typeof _cbBox==='function')?_cbBox(p.id,s.id):{x0:0,x1:1,y0:0,y1:1};
  return {x:Math.round(b.x0*sw), y:Math.round(b.y0*sh), w:Math.round((b.x1-b.x0)*sw), h:Math.round((b.y1-b.y0)*sh)};
}

// ── Reflow canvas after a screen resize ──
// Mirrors the inline reflow logic in the drag-resize handler. Shifts
// all screens whose left edge is to the right of the resized screen's
// right edge by the width delta. Re-centers all vertically if height
// changed. Operates across every preset's positions map.
function _sysReflowAfterResize(sid, oldW, oldH){
  if(typeof screens==='undefined'||!Array.isArray(screens)) return;
  if(typeof presets==='undefined'||!Array.isArray(presets)) return;
  const s=screens.find(x=>x.id===sid);
  if(!s) return;
  const newW=parseInt(s.w)||0;
  const newH=parseInt(s.h)||0;
  const deltaW=newW-oldW;
  const deltaH=newH-oldH;
  if(deltaW===0&&deltaH===0) return;
  presets.forEach(p=>{
    if(!p.positions) return;
    const thisPos=p.positions[sid];
    if(!thisPos) return;
    const thisX=thisPos.x;
    screens.forEach(other=>{
      if(other.id===sid) return;
      const op=p.positions[other.id];
      if(op&&op.x>=thisX+oldW) op.x+=deltaW;
    });
    if(deltaH!==0){
      const maxH=screens.reduce((a,ss)=>Math.max(a,parseInt(ss.h)),1);
      screens.forEach(ss=>{
        const pos=p.positions[ss.id];
        if(pos) pos.y=Math.round((maxH-parseInt(ss.h))/2);
      });
    }
  });
  if(typeof reclampLayers==='function') reclampLayers(sid);
}
/* ── 16lr-cvcheck (#29, Omar: "29. yes"): the export check's canvas size is the one the destinations need once Fit Canvas has trimmed
   every preset, measured as the Canvas size is (syncCanvasSize: positions, so a blend's overlap and moved destinations count;
   backdrops left out as _bdCanvasReport does), no longer the sum of the destinations' widths. A blended show no longer gets a
   warning that Fit Canvas cannot clear; a canvas Fit Canvas would trim still gets it. ── */
function _lbrCanvasNeed(){
  if(typeof presets==='undefined'||!Array.isArray(presets)||!presets.length||!Array.isArray(screens)) return null;
  const nb=screens.filter(function(s){ return !_bdIs(s); }), bd=screens.filter(_bdIs);
  let W=0, H=0;
  presets.forEach(function(p){
    if(!p) return;
    const plan=_fitCanvasPlan(p)||{dx:0,dy:0}, pos=p.positions||{};
    const iv=function(list,ax){ return list.map(function(s){ const e=getEffectiveDims(s,p.id), q=pos[s.id]||{x:0,y:0}; const v=Math.max(0,Math.round(ax==='x'?q.x-plan.dx:q.y-plan.dy)); return [v, v+(ax==='x'?e.w:e.h)]; }); };
    const Nx=iv(nb,'x'), Ny=iv(nb,'y');
    const mx=Nx.reduce(function(m,v){ return Math.max(m,v[1]); },0), my=Ny.reduce(function(m,v){ return Math.max(m,v[1]); },0);
    W=Math.max(W, bd.length?mx-_bdOnly(iv(bd,'x'),Nx,mx):mx); H=Math.max(H, bd.length?my-_bdOnly(iv(bd,'y'),Ny,my):my);
  });
  if(!bd.length){ W=W||1920; H=H||1080; }
  return {w:Math.round(W), h:Math.round(H)};
}

function calcDeadSpaces(pid){
  // Find all pairs of screens that are NOT overlapping — measure the gap between closest edges
  const p=presets.find(x=>x.id===pid);if(!p||!p.positions)return[];
  const gaps=[];
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      const pa=p.positions[sa.id]||{x:0,y:0};
      const pb=p.positions[sb.id]||{x:0,y:0};
      const aw=parseInt(sa.w),ah=parseInt(sa.h);
      const bw=parseInt(sb.w),bh=parseInt(sb.h);
      // Check overlap — if they overlap, skip (handled by blend zone bar)
      const ix1=Math.max(pa.x,pb.x),iy1=Math.max(pa.y,pb.y);
      const ix2=Math.min(pa.x+aw,pb.x+bw),iy2=Math.min(pa.y+ah,pb.y+bh);
      if(ix2>ix1&&iy2>iy1) continue; // overlapping — not dead space
      // Horizontal gap (A is left of B or B is left of A)
      const hGapAB=(pa.x+aw<=pb.x)?pb.x-(pa.x+aw):null;
      const hGapBA=(pb.x+bw<=pa.x)?pa.x-(pb.x+bw):null;
      // Vertical gap (A is above B or B is above A)
      const vGapAB=(pa.y+ah<=pb.y)?pb.y-(pa.y+ah):null;
      const vGapBA=(pb.y+bh<=pa.y)?pa.y-(pb.y+bh):null;
      const hGap=hGapAB!==null?hGapAB:(hGapBA!==null?hGapBA:null);
      const vGap=vGapAB!==null?vGapAB:(vGapBA!==null?vGapBA:null);
      // Only report if screens are roughly aligned (share some axis overlap)
      const hAligned=(Math.max(pa.y,pb.y)<Math.min(pa.y+ah,pb.y+bh));
      const vAligned=(Math.max(pa.x,pb.x)<Math.min(pa.x+aw,pb.x+bw));
      if(hGap!==null&&hGap>0&&hAligned){
        gaps.push({a:sa.name,b:sb.name,px:hGap,axis:'H',desc:`${hGap}px horizontal gap`});
      } else if(vGap!==null&&vGap>0&&vAligned){
        gaps.push({a:sa.name,b:sb.name,px:vGap,axis:'V',desc:`${vGap}px vertical gap`});
      }
    }
  }
  return gaps;
}

function calcOverlaps(pid){
  const p=presets.find(x=>x.id===pid);if(!p||!p.positions)return[];
  const overlaps=[];
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      const pa=p.positions[sa.id]||{x:0,y:0};
      const pb=p.positions[sb.id]||{x:0,y:0};
      const ix1=Math.max(pa.x,pb.x),iy1=Math.max(pa.y,pb.y);
      const ix2=Math.min(pa.x+parseInt(sa.w),pb.x+parseInt(sb.w));
      const iy2=Math.min(pa.y+parseInt(sa.h),pb.y+parseInt(sb.h));
      if(ix2>ix1&&iy2>iy1) overlaps.push({a:sa.name,b:sb.name,w:ix2-ix1,h:iy2-iy1});
    }
  }
  return overlaps;
}

// Internal fit — skips the lock check, used by auto-fit on unlock and on drop
function _fsFitNow(){
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  screens.forEach(s=>{
    const pos=(p.positions&&p.positions[s.id])||{x:0,y:0};
    minX=Math.min(minX,pos.x);minY=Math.min(minY,pos.y);
    maxX=Math.max(maxX,pos.x+parseInt(s.w));
    maxY=Math.max(maxY,pos.y+parseInt(s.h));
  });
  if(minX===Infinity)return;
  // Normalise to 0,0
  if(minX!==0||minY!==0){
    screens.forEach(s=>{
      const pos=(p.positions&&p.positions[s.id])||{x:0,y:0};
      if(!p.positions)p.positions={};
      setPosition(p,s.id,Math.round(pos.x-minX),Math.round(pos.y-minY));
    });
    maxX-=minX;maxY-=minY;
  }
  document.getElementById('cv-w').value=Math.round(maxX);
  document.getElementById('cv-h').value=Math.round(maxY);
  renderFullscreen();
}

// ── Arrow key nudge ───────────────────────────────────────────────────────────
function fsNudge(dx,dy){
  if(!sel||!fsPresetId)return;
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return;
  pushUndo();
  if(!p.positions)p.positions={};
  const pos=p.positions[sel.sid]||{x:0,y:0};
  setPosition(p,sel.sid,Math.round(pos.x+dx),Math.round(pos.y+dy));
  renderFullscreen();
  lbSay('what is picked changed');
}

// Reset all positions for current preset back to strip layout

function fsResetPositions(){
  pushUndo();
  const p=presets.find(x=>x.id===fsPresetId);
  if(p){delete p.positions;}
  initStripPositions(fsPresetId);
  renderFullscreen();
}

// ── Alignment helpers ─────────────────────────────────────────────────────────

function fsGetScreenRects(){
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return[];
  // Use per-preset EFFECTIVE dims so alignment/distribute/swap operate on
  // the rotated bounding box (the box the user actually sees), not the
  // pre-rotation raw resolution.
  return screens.map(s=>{
    const pos=(p.positions&&p.positions[s.id])||{x:0,y:0};
    const e=getEffectiveDims(s, fsPresetId);
    return {sid:s.id,x:pos.x,y:pos.y,w:e.w,h:e.h};
  });
}

function fsSetPos(sid,x,y){
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return;
  if(!p.positions)p.positions={};
  if(!p.positions[sid])setPosition(p,sid,0,0);
  p.positions[sid].x=Math.round(x);
  p.positions[sid].y=Math.round(y);
}

// ── GROUP 1: Screen-level alignment ──────────────────────────────────────────

function fsAlignScreens(edge){
  pushUndo();
  const rects=fsGetScreenRects();if(rects.length<2)return;
  let ref;
  if(edge==='left')   ref=Math.min(...rects.map(r=>r.x));
  if(edge==='right')  ref=Math.max(...rects.map(r=>r.x+r.w));
  if(edge==='top')    ref=Math.min(...rects.map(r=>r.y));
  if(edge==='bottom') ref=Math.max(...rects.map(r=>r.y+r.h));
  if(edge==='centerH'){
    const l=Math.min(...rects.map(r=>r.x));
    const r2=Math.max(...rects.map(r=>r.x+r.w));
    ref=(l+r2)/2;
  }
  if(edge==='centerV'){
    const t=Math.min(...rects.map(r=>r.y));
    const b=Math.max(...rects.map(r=>r.y+r.h));
    ref=(t+b)/2;
  }
  rects.forEach(r=>{
    let nx=r.x,ny=r.y;
    if(edge==='left')    nx=ref;
    if(edge==='right')   nx=ref-r.w;
    if(edge==='top')     ny=ref;
    if(edge==='bottom')  ny=ref-r.h;
    if(edge==='centerH') nx=ref-r.w/2;
    if(edge==='centerV') ny=ref-r.h/2;
    fsSetPos(r.sid,nx,ny);
  });
  scheduleRender();
}

function fsSwapScreens(){
  pushUndo();
  const rects=fsGetScreenRects();if(rects.length<2)return;
  const p=presets.find(x=>x.id===fsPresetId);if(!p)return;
  // Swap first two screens
  const a=rects[0],b=rects[1];
  fsSetPos(a.sid,b.x,b.y);
  fsSetPos(b.sid,a.x,a.y);
  // Also swap sizes
  const sa=screens.find(s=>s.id===a.sid);
  const sb=screens.find(s=>s.id===b.sid);
  if(sa&&sb){
    [sa.w,sb.w]=[sb.w,sa.w];
    [sa.h,sb.h]=[sb.h,sa.h];
  }
  scheduleRender();
}

// ── GROUP 2: Distribution ─────────────────────────────────────────────────────

function fsDistribute(axis,mode){
  pushUndo();
  const rects=fsGetScreenRects();if(rects.length<2)return;
  if(axis==='h'){
    const sorted=[...rects].sort((a,b)=>a.x-b.x);
    if(mode==='remove'){
      // Flush left-to-right with zero gap
      let cursor=sorted[0].x;
      sorted.forEach(r=>{fsSetPos(r.sid,cursor,r.y);cursor+=r.w;});
    } else {
      // Distribute centers evenly
      const totalW=sorted.reduce((a,r)=>a+r.w,0);
      const span=sorted[sorted.length-1].x+sorted[sorted.length-1].w-sorted[0].x;
      const gap=(span-totalW)/(sorted.length-1);
      const step=mode==='inc'?gap+10:mode==='dec'?Math.max(0,gap-10):gap;
      let cursor=sorted[0].x;
      sorted.forEach(r=>{fsSetPos(r.sid,cursor,r.y);cursor+=r.w+step;});
    }
  } else {
    const sorted=[...rects].sort((a,b)=>a.y-b.y);
    if(mode==='remove'){
      let cursor=sorted[0].y;
      sorted.forEach(r=>{fsSetPos(r.sid,r.x,cursor);cursor+=r.h;});
    } else {
      const totalH=sorted.reduce((a,r)=>a+r.h,0);
      const span=sorted[sorted.length-1].y+sorted[sorted.length-1].h-sorted[0].y;
      const gap=(span-totalH)/(sorted.length-1);
      const step=mode==='inc'?gap+10:mode==='dec'?Math.max(0,gap-10):gap;
      let cursor=sorted[0].y;
      sorted.forEach(r=>{fsSetPos(r.sid,r.x,cursor);cursor+=r.h+step;});
    }
  }
  scheduleRender();
}
/* destination geometry the strip layout depends on: confirmQSEdit re-lays the strip only when this changed */
function _lbQsGeoSig(){ try{ return (screens||[]).map(function(s){ return s.id+':'+s.w+'x'+s.h; }).join('|'); }catch(e){ return ''; } }


// ── Global button click flash ─────────────────────────────────────────────────
// On mousedown: add flash class. On mouseup/mouseleave: remove it.
// Works on <button>, and any element with onclick that acts as a button.
// (legacy cyan click-flash effect removed 2026-06-22 — neutral ripple is the press feedback)


// ── Session 5: Rotation-aware sizing ─────────────────────────────────────────
function effW(s,pid){const rotV=pid?getRotation(pid,s.id):parseFloat(s.rotation||0);const r=Math.abs(rotV)%180;return(r>45&&r<135)?parseInt(s.h):parseInt(s.w);}
function effH(s,pid){const rotV=pid?getRotation(pid,s.id):parseFloat(s.rotation||0);const r=Math.abs(rotV)%180;return(r>45&&r<135)?parseInt(s.w):parseInt(s.h);}
function syncCanvasSize(){
  _bdSyncPx();   /* 16kx-backdrop: a backdrop's pixels follow its feet at the current px per foot (not an edit) */
  // Canvas total = bounding box of every destination across every preset.
  // Use actual positions (not sum-of-widths) so the dotted boundary
  // expands with destinations moved in Engineer mode and the home-page
  // canvas can always contain them. Positions are kept non-negative by
  // _fsFitNow / arrow-nav shifts, so just measure right+bottom edges.
  let tw=0, th=0;
  if(presets.length){
    presets.forEach(p=>{
      let maxX=0, maxY=0;
      screens.forEach(s=>{
        const e=getEffectiveDims(s,p.id);
        const pos=(p.positions&&p.positions[s.id])||{x:0,y:0};
        maxX=Math.max(maxX, pos.x+e.w);
        maxY=Math.max(maxY, pos.y+e.h);
      });
      tw=Math.max(tw,maxX);
      th=Math.max(th,maxY);
    });
  } else {
    // No presets yet — fall back to global rotation, sum-of-widths layout.
    tw=screens.reduce((a,s)=>a+effW(s)+(parseInt(s.gap)||0),0);
    th=screens.reduce((a,s)=>Math.max(a,effH(s)),0);
  }
  tw=tw||1920; th=th||1080;
  { const _bdR=_bdCanvasReport(tw,th); if(_bdR){ tw=_bdR.w; th=_bdR.h; } }   /* 16kx-backdrop: the Canvas size leaves backdrops out */
  const cw=document.getElementById('cv-w');const ch=document.getElementById('cv-h');
  if(cw)cw.value=tw;if(ch)ch.value=th;
}
