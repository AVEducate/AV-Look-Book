/* ═══ engine/sizes.js ═══ every way a destination's size or a blend changes: a blend typed or taken away, a size typed in the blend window, a corner dragged ═══ */

/* Every size change (16md-blendpct) goes through here: a picture of every preset is taken first (sizesPicture), then the sizes change, then everything is placed again
   from that picture (sizesPlace). Where it goes is worked out in engine/layout.js: THE rule is written there.
   Sizes are mostly changed one after another, and what stands in between (one screen of a wall bigger, the others not yet) has lost who belonged to whom. So the
   picture is the one from BEFORE the first of them, as long as a preset stands as the rule left it (it knows each state it made, also after an Undo): all of a wall
   made 4K one by one ends as if done at once, a size mistyped or taken back as if never typed, arrow presses lose no pixel. Anything moved by hand: a new picture.
   Kept for the open show (its _files). What a size in between cut off comes back with the size: the place of a layer (layer: {was, cut}) and the switch of a combined
   screen that broke up for a moment (combo). */
const _szKept=new WeakMap();
function _szMemory(){ let m=_szKept.get(_files); if(!m) _szKept.set(_files,m={pic:{},layer:{},combo:{}}); return m; }
function _szBox(z){ return [z.xf||0,z.yf||0,z.wf,z.hf].join(); }
/* a layer's place before and after a cut; cut twice, the first place counts */
function _szNote(pid,sid,n,was,z){ const kept=_szMemory().layer, key=[pid,sid,n].join('|'), k=kept[key], from=_szBox(was), cut=_szBox(z); if(cut===from){ if(k&&k.cut!==cut) delete kept[key]; } else kept[key]={was:k&&k.cut===from?k.was:was,cut:cut}; }
let _szCut=null;   /* the memory while a size change settles, else null: _cbNorm and _cbClampOwn note what they cut */
function _szSettle(ids){ _szCut=_szMemory(); try{ _cbNorm(); } finally{ _szCut=null; } if(ids&&ids.length) reclampLayers(ids); }
function _szState(pic){ let a=5381, b=52711; const s=JSON.stringify([pic.ids,pic.ids.map(function(id){ const q=pic.at[id]; return [q.x,q.y,q.w,q.h,q.own]; })]); for(let i=0;i<s.length;i++){ const c=s.charCodeAt(i); a=((a*33)^c)>>>0; b=((b*31)+c)>>>0; } return a+':'+b+':'+s.length; }
function _szDims(p){ return screens.map(function(s){ const r=(p.rotations&&p.rotations[s.id]!=null)?p.rotations[s.id]:s.rotation; return effDimsTurned(Math.max(1,parseInt(s.w)||0),Math.max(1,parseInt(s.h)||0),parseFloat(r||0)||0); }); }   /* each destination's size as it stands in this preset, in the order of screens (a broken file may hold none) */
/* how a preset stands: which destinations (in their order) and their boxes; own = the height without a turn */
function _szNow(p){ const D=_szDims(p), at={}, ids=[]; screens.forEach(function(s,i){ const q=p.positions&&p.positions[s.id]; if(!q) return; ids.push(s.id); at[s.id]={x:q.x,y:q.y,w:D[i].w,h:D[i].h,own:parseInt(s.h)||0}; }); return {ids:ids,at:at}; }
function sizesState(p){ return _szState(_szNow(p)); }   /* how a preset stands, in one short text */
function sizesPicture(){
  const kept=_szMemory().pic;
  return presets.map(function(p){
    initStripPositions(p.id); const pic=_szNow(p), id=_szState(pic), off=screens.filter(function(s){ return _screenHidden(p,s.id); }).map(function(s){ return s.id; }); let m=kept[p.id];
    if(!m||!m.seen.has(id)) m=kept[p.id]={id:id,ids:pic.ids,at:pic.at,seen:new Set([id])};
    if(!m.off||m.off.size!==off.length||off.some(function(b){ return !m.off.has(b); })){   /* one taken off or put back meanwhile */
      const on=function(q,b){ return q.ids.filter(function(c){ return c!==b&&off.indexOf(c)<0&&_szOver(q.at[b],q.at[c],'x','w')>0&&_szOver(q.at[b],q.at[c],'y','h')>0; }).join(); };
      const back=m.off?Array.from(m.off).filter(function(b){ return off.indexOf(b)<0&&m.at[b]&&pic.at[b]; }):[];
      if(back.some(function(b){ return on(pic,b)!==on(m,b); })) m=kept[p.id]={id:id,ids:pic.ids,at:pic.at,seen:new Set([id])};   /* put back on another place than the picture knows: it counts as it stands now */
      m.off=new Set(off); delete m.who;
    }
    return {p:p,m:m};
  });
}
/* holding = a corner is being dragged: the states in between need not be known again (sizesStand at its end) */
function sizesPlace(picture,holding){
  const done={};   /* most presets stand alike: each layout is worked out once */
  picture.forEach(function(o){
    const m=o.m, D=_szDims(o.p), now={}, key=[m.id]; let line=1, came=false;
    screens.forEach(function(s,i){ line=Math.max(line,D[i].h); if(!m.at[s.id]){ came=true; key.push(D[i].h); return; } now[s.id]=D[i]; key.push(D[i].w+'x'+D[i].h); }); if(m.off.size) key.push(Array.from(m.off).join());
    const k=key.join('|'), w=done[k]||(done[k]=layoutAgain(m,now,line));
    m.ids.forEach(function(id){ const q=o.p.positions&&o.p.positions[id]; if(!q||q.x!==w.X[id]||q.y!==w.Y[id]) setPosition(o.p,id,w.X[id],w.Y[id]); });
    if(came){ initStripPositions(o.p.id); const pic=_szNow(o.p); m.id=_szState(pic); m.ids=pic.ids; m.at=pic.at; m.seen=new Set(); delete m.who; delete m.line; }   /* one that came in between stands at the end, as + Destination puts it */
  });
  if(!holding) sizesStand(picture);
}
function sizesStand(picture){ picture.forEach(function(o){ o.m.seen.add(sizesState(o.p)); }); }   /* how the rule left each preset: from there the same picture counts on */
/* two destinations of one blend (a wall) that only come to touch because the sizes are changed one after another: no new blend, so nothing is asked. stood = sizesState(p) from
   before the action: a place typed along with the new size begins a new picture, and what that place puts on top of each other is asked about */
function sizesSameBlend(p,a,b,stood){
  const m=_szMemory().pic[p.id]; if(!m||!m.at[a]||!m.at[b]||m.off.has(a)||m.off.has(b)||!m.seen.has(stood)||!m.seen.has(sizesState(p))) return false;
  const ids=m.ids.filter(function(c){ return !m.off.has(c); }), got=[a]; for(let i=0;i<got.length;i++) ids.forEach(function(c){ if(got.indexOf(c)<0&&_szOver(m.at[got[i]],m.at[c],'x','w')>0&&_szOver(m.at[got[i]],m.at[c],'y','h')>0) got.push(c); }); return got.indexOf(b)>=0;
}
/* THE way to change sizes: change() sets them; then the places, the combined screens, the layers, always in this order */
function sizesChange(change){
  const was=sizesPicture(), had={}; screens.forEach(function(s){ had[s.id]=s.w+'x'+s.h; }); change(); _aoiFitAll(); sizesPlace(was);   /* 16mg-aoioff: an AOI never reaches past its destination */
  _szSettle(screens.filter(function(s){ return had[s.id]!==undefined&&had[s.id]!==s.w+'x'+s.h; }).map(function(s){ return s.id; }));
}
/* the canvas the show would have with these sizes ([{w,h}] for the destinations in their order; more than there are: they stand at the end, fewer: the strip is laid again):
   what Edit Show Info promises before Update Show, worked out by the same rule and measured as syncCanvasSize measures it */
function sizesCanvas(list){
  const n=list.length, have=screens.length; let W=0, H=0;
  sizesPicture().forEach(function(o){
    const now={}, N={X:[],Y:[]}, B={X:[],Y:[]}; let line=1, P={X:{},Y:{}}, x=0;
    screens.slice(0,n).forEach(function(s,i){ now[s.id]=effDimsTurned(Math.max(1,list[i].w),Math.max(1,list[i].h),parseFloat((o.p.rotations&&o.p.rotations[s.id]!=null?o.p.rotations[s.id]:s.rotation)||0)||0); line=Math.max(line,now[s.id].h); });
    if(n<have) screens.slice(0,n).forEach(function(s){ P.X[s.id]=x; P.Y[s.id]=Math.round((line-now[s.id].h)/2); x+=now[s.id].w; }); else P=layoutAgain(o.m,now,line);
    screens.slice(0,n).forEach(function(s){ if(P.X[s.id]===undefined) return; const T=_bdIs(s)?B:N; T.X.push([P.X[s.id],P.X[s.id]+now[s.id].w]); T.Y.push([P.Y[s.id],P.Y[s.id]+now[s.id].h]); });
    const far=function(k){ const m=N[k].reduce(function(a,v){ return Math.max(a,v[1]); },0); return m-(B[k].length?_bdOnly(B[k],N[k],m):0); }; W=Math.max(W,far('X')); H=Math.max(H,far('Y'));
  });
  list.slice(have).forEach(function(r){ W+=r.w; H=Math.max(H,r.h); }); return {w:Math.round(W),h:Math.round(H)};
}
/* a destination gets another resolution, wherever it is typed or picked */
function destSize(s,w,h){ if((parseInt(s.w)||0)===w&&(parseInt(s.h)||0)===h) return false; sizesChange(function(){ s.w=w; s.h=h; }); return true; }
/* a destination turned between landscape and portrait, which is a new size for it. was = sizesPicture() of the presets it turned in, from before; kept = those that keep their
   layout (everything goes by the rule); the others get a clean strip */
function destTurned(was,sid,kept){ const K=was.filter(function(o){ return kept.indexOf(o.p.id)>=0; }); was.forEach(function(o){ if(K.indexOf(o)<0) repackPositions(o.p.id); }); sizesPlace(K); _szSettle([sid]); }
/* a preset that is a copy of another: what is known of its places and layers goes along */
function sizesCopied(from,to){
  const M=_szMemory(), m=M.pic[from]; if(m) M.pic[to]={id:m.id,ids:m.ids,at:m.at,seen:new Set(m.seen)};
  Object.keys(M.layer).forEach(function(k){ const q=k.split('|'); if(q[0]===from) M.layer[[to,q[1],q[2]].join('|')]=M.layer[k]; });
}
/* for the preset that is copied to be pasted later: the sizes its places were made for, and what a size in between had cut from its layers (plain data) */
function sizesAs(pid){ const cut={}, kept=_szMemory().layer; Object.keys(kept).forEach(function(k){ const q=k.split('|'); if(q[0]===pid) cut[q[1]+'|'+q[2]]=kept[k]; }); return {w:screens.map(function(s){ return [s.id,parseInt(s.w)||0,parseInt(s.h)||0]; }),cut:cut}; }
/* pasted: p holds the copy now. What was known of its place is gone; sizes that changed since the copy was made: its places and layers follow, as those of every other preset did */
function sizesPasted(p,as){
  const M=_szMemory(); delete M.pic[p.id]; [M.layer,M.combo].forEach(function(o){ Object.keys(o).forEach(function(k){ if(k.split('|')[0]===p.id) delete o[k]; }); }); if(!as) return;
  Object.keys(as.cut).forEach(function(k){ M.layer[p.id+'|'+k]=as.cut[k]; });
  const had={}; as.w.forEach(function(q){ had[q[0]]=q; }); const other=screens.filter(function(s){ return had[s.id]&&(had[s.id][1]!==(parseInt(s.w)||0)||had[s.id][2]!==(parseInt(s.h)||0)); }).map(function(s){ return s.id; }); if(!other.length) return;
  const at={}, ids=screens.filter(function(s){ return had[s.id]&&p.positions&&p.positions[s.id]; }).map(function(s){ const q=p.positions[s.id], r=(p.rotations&&p.rotations[s.id]!=null)?p.rotations[s.id]:s.rotation, e=effDimsTurned(Math.max(1,had[s.id][1]),Math.max(1,had[s.id][2]),parseFloat(r||0)||0); at[s.id]={x:q.x,y:q.y,w:e.w,h:e.h,own:had[s.id][2]}; return s.id; });
  const m=M.pic[p.id]={id:_szState({ids:ids,at:at}),ids:ids,at:at,seen:new Set(),off:new Set(ids.filter(function(id){ return _screenHidden(p,id); }))}; m.seen.add(m.id); sizesPlace([{p:p,m:m}]); _szSettle(other);
}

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
/* a size typed in the blend window; one Undo step. false = the same */
function destSizeInBlend(sid,dim,v){
  const s=screens.find(function(x){ return x.id===sid; }); if(!s||v===(parseInt(dim==='w'?s.w:s.h)||0)) return false;
  pushUndo(); return destSize(s,dim==='w'?v:(parseInt(s.w)||0),dim==='w'?(parseInt(s.h)||0):v);
}
/* a place typed in Destination Properties: only a box that was changed counts, so the place a new size just gave it stays */
function posTyped(p,sid,x0,y0,x,y){
  if(!p.positions) p.positions={}; if(!p.positions[sid]) setPosition(p,sid,x0||0,y0||0);
  if(!isNaN(x)&&x!==x0) p.positions[sid].x=Math.max(0,x); if(!isNaN(y)&&y!==y0) p.positions[sid].y=Math.max(0,y);
}
/* a corner is dragged: to(w, h) on every move, from the picture at the press, so moving back ends where it began; end() at the end. Destinations that blend
   with it in any preset grow by the same amount (2026-06-03: a blend is sized as one); one behind it or in front of it, or taken off that preset, does not blend with it */
function destSizing(sid){
  const s0=screens.find(function(x){ return x.id===sid; }), was=sizesPicture(), w0=parseInt(s0.w), h0=parseInt(s0.h), all=new Set([sid]);
  was.forEach(function(o){ const on=o.m.ids.filter(function(b){ return !o.m.off.has(b); }), got=[sid]; if(on.indexOf(sid)<0) return; const D=_szNow(o.p).at;
    const inside=function(a,b){ return a.x>=b.x&&a.y>=b.y&&a.x+a.w<=b.x+b.w&&a.y+a.h<=b.y+b.h&&a.w*a.h<b.w*b.h; };
    for(let i=0;i<got.length;i++) on.forEach(function(b){ const a=D[got[i]], c=D[b]; if(a&&c&&got.indexOf(b)<0&&_szOver(a,c,'x','w')>0&&_szOver(a,c,'y','h')>0&&!inside(a,c)&&!inside(c,a)){ got.push(b); all.add(b); } }); });
  const L=screens.filter(function(s){ return all.has(s.id); }).map(function(s){ return {s:s,w:parseInt(s.w),h:parseInt(s.h)}; }), fit=function(v){ return Math.max(67,Math.min(7680,v)); };
  _szCut=_szMemory();   /* until the end: what is cut on the way comes back */
  return {
    to:function(w,h){ L.forEach(function(x){ x.s.w=x.s.id===sid?w:fit(x.w+w-w0); x.s.h=x.s.id===sid?h:fit(x.h+h-h0); }); sizesPlace(was,true); },
    end:function(){ _szCut=null; _aoiFitAll(); sizesStand(was);   /* 16mg-aoioff */ if(parseInt(s0.w)!==w0||parseInt(s0.h)!==h0) _szSettle(L.map(function(x){ return x.s.id; })); }
  };
}
