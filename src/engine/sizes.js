/* ═══ engine/sizes.js ═══ every way a destination's size or a blend changes: a blend typed or taken away, a size typed in the blend window, a corner dragged ═══ */

/* ══ THE rule for every size change (16md-blendpct; Omar 2026-12-13: "the blend zone should keep it percentage size of the new overall destinations") ══
   Two 1920 that blend by 10 % (192 px) and both become 2400 blend by 240; when only one becomes wider it stays 192: the share counts on the NARROWER
   one, as the red % does (_blendPairInfo). Until now it depended on where the size was changed: the neighbour stayed and the blend grew to 672 px, or
   the pixels stayed, or the blend was gone.
   A picture of every preset is taken first (sizesPicture), then the sizes change, then everything is placed again from that picture (sizesPlace). Each
   destination goes by the ones it really stands beside (left to right) or under (top to bottom); what changes in another row leaves it alone:
     it blends with them      at their new far edge, less the same share of the narrower one now (at least 1 px, at most its size less 1)
     it stands past them      the gap to the nearest one stays as it was, and nobody is run into
     it stands in front       it goes along with the one behind it
     nobody is before it      it stays, or goes along with the column (the row) it belongs to
   Up and down a single row is kept on its common line, as ever; a place set by hand stays. In a wall or a stack the upper ones keep their tops, and one
   that stood centred beside a taller one stays centred on it.
   Sizes are as they stand in the preset (a turned destination has its sides swapped). One taken off a preset is placed like the others, so it fits when it
   comes back. */
/* Sizes are mostly changed one after another, and what stands in between (one screen of a wall bigger, the others not yet) has lost who belonged to whom. So the
   picture is the one from BEFORE the first of them, as long as a preset stands as this rule left it (it knows each state it made, also after an Undo): all of a
   wall made 4K one by one ends as if done at once, a size mistyped or taken back as if never typed, arrow presses lose no pixel. Anything moved by hand: a new picture.
   Kept for the open show (its _files), with the place of each layer before a smaller size cut it (reclampLayers). */
const _szKept=new WeakMap();
function _szMemory(){ let m=_szKept.get(_files); if(!m) _szKept.set(_files,m={pic:{},layer:{}}); return m; }
function _szState(pic){ let a=5381, b=52711; const s=JSON.stringify([pic.ids,pic.ids.map(function(id){ const q=pic.at[id]; return [q.x,q.y,q.w,q.h,q.own]; })]); for(let i=0;i<s.length;i++){ const c=s.charCodeAt(i); a=((a*33)^c)>>>0; b=((b*31)+c)>>>0; } return a+':'+b+':'+s.length; }
function _szOver(a,b,k,d){ return Math.min(a[k]+a[d],b[k]+b[d])-Math.max(a[k],b[k]); }   /* how much two boxes share on one side; below 0 the room between them */
function _szDims(p){ return screens.map(function(s){ const r=(p.rotations&&p.rotations[s.id]!=null)?p.rotations[s.id]:s.rotation; return effDimsTurned(parseInt(s.w)||0,parseInt(s.h)||0,parseFloat(r||0)||0); }); }   /* each destination's size as it stands in this preset, in the order of screens */
/* how a preset stands: which destinations (in their order) and their boxes; own = the height without a turn */
function _szNow(p){ const D=_szDims(p), at={}, ids=[]; screens.forEach(function(s,i){ const q=p.positions&&p.positions[s.id]; if(!q) return; ids.push(s.id); at[s.id]={x:q.x,y:q.y,w:D[i].w,h:D[i].h,own:parseInt(s.h)||0}; }); return {ids:ids,at:at}; }
function sizesPicture(){
  const kept=_szMemory().pic;
  return presets.map(function(p){
    initStripPositions(p.id); const pic=_szNow(p), id=_szState(pic); let m=kept[p.id];
    if(!m||!m.seen.has(id)) m=kept[p.id]={id:id,ids:pic.ids,at:pic.at,seen:new Set([id]),off:new Set(screens.filter(function(s){ return _screenHidden(p,s.id); }).map(function(s){ return s.id; }))};
    return {p:p,m:m};
  });
}
/* What a picture tells about who belongs to whom, worked out once (kept with it):
     x[a][b], y[a][b]   how much of the smaller one the two share from left to right, from top to bottom (below 0: the room between them)
     front[b]           the one behind b, when b is wholly covered by bigger ones side by side: of those the one it covers most of
     row, column        do two stand side by side, one above the other
     left[b]            the ones b stands against on its left: [who, how much of the smaller one] */
function _szWho(m){
  if(m.who) return m.who; const at=m.at, ids=m.ids, w={x:{},y:{},front:{},left:{}};
  ids.forEach(function(a){ const A=at[a]; w.x[a]={}; w.y[a]={}; ids.forEach(function(b){ const B=at[b]; w.x[a][b]=_szOver(A,B,'x','w')/Math.min(A.w,B.w); w.y[a][b]=_szOver(A,B,'y','h')/Math.min(A.h,B.h); }); });
  ids.forEach(function(b,i){ [['x','w','y','h'],['y','h','x','w']].forEach(function(s){
    if(w.front[b]) return; const B=at[b], L=ids.filter(function(c,j){ const C=at[c]; return c!==b&&(C.w*C.h>B.w*B.h||(C.w*C.h===B.w*B.h&&j<i))&&_szOver(B,C,s[2],s[3])>=B[s[3]]&&_szOver(B,C,s[0],s[1])>0; }).sort(function(p,q){ return at[p][s[0]]-at[q][s[0]]; }); if(!L.length) return;
    let to=B[s[0]], most=0, c0; L.forEach(function(c){ const C=at[c], n=_szOver(B,C,s[0],s[1]); if(C[s[0]]<=to) to=Math.max(to,C[s[0]]+C[s[1]]); if(n>most){ most=n; c0=c; } }); if(to>=B[s[0]]+B[s[1]]) w.front[b]=c0; }); });
  w.mid=function(b,k,d){ return at[b][k]+at[b][d]/2; };
  w.row=function(a,b){ return w.y[a][b]>=.5&&w.x[a][b]<w.y[a][b]; }; w.column=function(a,b){ return w.x[a][b]>=.5&&w.y[a][b]<w.x[a][b]; };
  w.over=function(a,b){ if(w.front[a]||w.front[b]||!(w.mid(a,'y','h')<w.mid(b,'y','h'))) return false; const y=w.y[a][b], x=w.x[a][b]; return !(y>0&&(x<=0||y>=1||y>x)); };   /* a is above b (whether they stand under each other is asked with the new places) */
  ids.forEach(function(b){ w.left[b]=[]; ids.forEach(function(a){ if(a===b||w.front[a]||!(w.mid(a,'x','w')<w.mid(b,'x','w'))) return; const y=w.y[a][b], x=w.x[a][b]; if(y>0&&!(x>0&&(x>=1||x>y))) w.left[b].push([a,y]); }); });
  w.oneRow=!ids.some(function(b){ return ids.some(function(a){ return a!==b&&w.over(a,b)&&w.x[a][b]>0; }); });
  if(!w.oneRow){ w.head={}; ids.forEach(function(b){ let t; ids.forEach(function(c){ if(c!==b&&!w.front[b]&&!w.front[c]&&at[c].h>at[b].h+1&&w.row(c,b)&&Math.abs(w.mid(c,'y','h')-w.mid(b,'y','h'))<=1&&(t===undefined||at[c].h>at[t].h)) t=c; });
    if(t!==undefined&&!ids.some(function(a){ return a!==b&&a!==t&&w.row(a,t)&&w.x[a][b]>0&&(w.over(a,b)||w.over(b,a)); })) w.head[b]=t; }); }   /* centred beside a taller one: they share one line; not the middle one of a stack beside a column */
  return m.who=w;
}
/* Places the boxes along one side (k = 'x', d = 'w' or k = 'y', d = 'h'). against(b): [who, how much] of the ones b stands against that are before it;
   first(b, place): the place of one with nobody before it; instead(b, place): the place of one that goes by another rule, else undefined */
function _szAlong(m,now,k,d,against,first,instead){
  const at=m.at, done={}, part=function(a,b,over){ const small=Math.min(now[a][d],now[b][d]); return Math.max(1,Math.min(small-1,Math.round(over/Math.min(at[a][d],at[b][d])*small))); };
  const place=function(b){
    if(done[b]!==undefined) return done[b]; done[b]=at[b][k]; const other=instead(b,place); if(other!==undefined) return done[b]=other;
    const L=against(b).map(function(x){ return {a:x[0],t:x[1],far:at[x[0]][k]+at[x[0]][d]}; }); if(!L.length) return done[b]=first(b,place);
    const most=Math.max.apply(null,L.map(function(x){ return x.t; })), far=Math.max.apply(null,L.map(function(x){ return x.t*2>=most?x.far:-Infinity; })); let v=-Infinity;
    L.forEach(function(x){ const end=place(x.a)+now[x.a][d], over=x.far-at[b][k], main=x.t*2>=most;
      if(over>0){ if(main) v=Math.max(v,end-part(x.a,b,over)); }   /* a blend; a mere corner of somebody else does not count */
      else v=Math.max(v,end+(main&&x.far>=far-1?-over:0)); });      /* the nearest one: the same gap; everybody else is just not run into */
    return done[b]=v;
  };
  m.ids.forEach(place); return done;
}
/* the new places {X, Y} of one layout. now = the sizes as they are, line = the tallest of all */
function _szWork(m,now,line){
  const at=m.at, ids=m.ids, w=_szWho(m), wide=ids.some(function(id){ return at[id].w!==now[id].w; }), high=ids.some(function(id){ return at[id].h!==now[id].h; });
  const along=function(b,k,place,mates){ let best=null; ids.forEach(function(c){ if(c===b||w.front[c]||!mates(c,b)) return; const n=k==='x'?_szOver(at[c],at[b],'x','w'):_szOver(at[c],at[b],'y','h'), by=place(c)-at[c][k];
    if(!best||n>best.n+1||(n>=best.n-1&&Math.abs(by)<Math.abs(best.by))) best={n:Math.max(n,best?best.n:0),by:by}; }); return at[b][k]+(best?best.by:0); };   /* what its column (its row) moved by: the one it stands most with, of equals the one that moved least */
  const behind=function(k){ return function(b,place){ const c=w.front[b]; return c===undefined?undefined:at[b][k]+place(c)-at[c][k]; }; };
  let X={}, Y={}; ids.forEach(function(id){ X[id]=at[id].x; Y[id]=at[id].y; });
  if(wide) X=_szAlong(m,now,'x','w',function(b){ return w.left[b]; },function(b,place){ return along(b,'x',place,w.column); },behind('x'));
  if(high||line!==m.line){
    if(w.oneRow){   /* on its line, when its place is one the strip gave it (also before higher ones came to its right, or with the ones taken off left out) */
      const ever=function(b,h,seen){ let top=0; return ids.some(function(c){ if(!seen||!m.off.has(c)) top=Math.max(top,at[c][h]); return ids.indexOf(c)>=ids.indexOf(b)&&top>0&&Math.abs(at[b].y-Math.round((top-at[b][h])/2))<=1; }); };
      ids.forEach(function(b){ if(['h','own'].some(function(h){ return ever(b,h,false)||ever(b,h,true); })) Y[b]=Math.round((line-now[b].h)/2); });
    } else {
      const head=w.head, tall={}; Object.keys(head).forEach(function(b){ const t=head[b]; tall[t]=Math.max(tall[t]||now[t].h,now[b].h); });
      const back=behind('y'), flat=_szAlong(m,now,'y','h',function(b){ const L=[]; ids.forEach(function(a){ if(a===b||!w.over(a,b)) return; const n=(Math.min(X[a]+now[a].w,X[b]+now[b].w)-Math.max(X[a],X[b]))/Math.min(now[a].w,now[b].w); if(n>0) L.push([a,n]); }); return L; },
        function(b,place){ return along(b,'y',place,w.row); },function(b,place){ const t=head[b]; return t!==undefined&&head[t]===undefined?place(t)+Math.round((tall[t]-now[b].h)/2):back(b,place); });
      ids.forEach(function(b){ Y[b]=flat[b]+(tall[b]?Math.round((tall[b]-now[b].h)/2):0); });
    }
  }
  return {X:X,Y:Y};
}
/* holding = a corner is being dragged: the states in between need not be known again (sizesStand at its end) */
function sizesPlace(picture,holding){
  const done={};   /* most presets stand alike: each layout is worked out once */
  picture.forEach(function(o){
    const m=o.m, D=_szDims(o.p), now={}, key=[m.id]; let line=1, came=false;
    screens.forEach(function(s,i){ line=Math.max(line,D[i].h); if(!m.at[s.id]){ came=true; key.push(D[i].h); return; } now[s.id]=D[i]; key.push(D[i].w+'x'+D[i].h); }); if(m.off.size) key.push(Array.from(m.off).join());
    if(m.line===undefined) m.line=m.ids.reduce(function(h,id){ return Math.max(h,m.at[id].h); },1);
    const k=key.join('|'), w=done[k]||(done[k]=_szWork(m,now,line));
    m.ids.forEach(function(id){ const q=o.p.positions&&o.p.positions[id]; if(!q||q.x!==w.X[id]||q.y!==w.Y[id]) setPosition(o.p,id,w.X[id],w.Y[id]); });
    if(came){ initStripPositions(o.p.id); const pic=_szNow(o.p); m.id=_szState(pic); m.ids=pic.ids; m.at=pic.at; m.seen=new Set(); delete m.who; delete m.line; }   /* one that came in between stands at the end, as + Destination puts it */
  });
  if(!holding) sizesStand(picture);
}
function sizesStand(picture){ picture.forEach(function(o){ o.m.seen.add(_szState(_szNow(o.p))); }); }   /* how the rule left each preset: from there the same picture counts on */
/* two destinations of one blend (a wall) that only come to touch because the sizes are changed one after another: no new blend, so nothing is asked */
function sizesSameBlend(p,a,b){
  const m=_szMemory().pic[p.id]; if(!m||!m.at[a]||!m.at[b]||!m.seen.has(_szState(_szNow(p)))) return false;
  const ids=m.ids, got=[a]; for(let i=0;i<got.length;i++) ids.forEach(function(c){ if(got.indexOf(c)<0&&_szOver(m.at[got[i]],m.at[c],'x','w')>0&&_szOver(m.at[got[i]],m.at[c],'y','h')>0) got.push(c); }); return got.indexOf(b)>=0;
}
function sizesChange(change){ const was=sizesPicture(); change(); sizesPlace(was); }
/* a destination gets another resolution, wherever it is typed or picked */
function destSize(s,w,h){ if((parseInt(s.w)||0)===w&&(parseInt(s.h)||0)===h) return false; sizesChange(function(){ s.w=w; s.h=h; }); reclampLayers(s.id); return true; }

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
   with it in any preset grow by the same amount (2026-06-03: a blend is sized as one) */
function destSizing(sid){
  const s0=screens.find(function(x){ return x.id===sid; }), was=sizesPicture(), w0=parseInt(s0.w), h0=parseInt(s0.h), all=new Set([sid]);
  presets.forEach(function(p){ if(p.positions) _bgGroups(p.positions,p.id).forEach(function(g){ if(g.length>1&&g.includes(sid)) g.forEach(function(id){ all.add(id); }); }); });
  const L=screens.filter(function(s){ return all.has(s.id); }).map(function(s){ return {s:s,w:parseInt(s.w),h:parseInt(s.h)}; }), fit=function(v){ return Math.max(67,Math.min(7680,v)); };
  return {
    to:function(w,h){ L.forEach(function(x){ x.s.w=x.s.id===sid?w:fit(x.w+w-w0); x.s.h=x.s.id===sid?h:fit(x.h+h-h0); }); sizesPlace(was,true); },
    end:function(){ sizesStand(was); if(parseInt(s0.w)!==w0||parseInt(s0.h)!==h0) L.forEach(function(x){ reclampLayers(x.s.id); }); }
  };
}
