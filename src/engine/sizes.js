/* ═══ engine/sizes.js ═══ every way a destination's size or a blend changes: a blend typed or taken away, a size typed in the blend window, a corner dragged ═══ */

/* ══ THE rule for every size change (16md-blendpct; Omar 2026-12-13: "the blend zone should keep it percentage size of the new overall destinations") ══
   Two 1920 that blend by 10 % (192 px) and both become 2400 blend by 240; when only one becomes wider it stays 192: the share counts on the NARROWER
   one, as the red % does (_blendPairInfo). Until now it depended on where the size was changed: the neighbour stayed and the blend grew to 672 px, or
   the pixels stayed, or the blend was gone.
   A picture of every preset is taken first (sizesPicture), then the sizes change, then everything is placed again from that picture (sizesPlace), in
   each preset, from left to right and from top to bottom:
     blended with one before it   at that one's new far edge, less the same share of the narrower one now (at least 1 px, at most its size less 1)
     past another one's far edge  moves by what that edge moved; gaps stay as they are
     centred on the common line   stays centred on it (only up and down)
     anything else                stays where it is: a place set by hand, one in front of another
   Sizes are as they stand in the preset (a turned destination has its sides swapped). One removed from a preset blends with nobody there. */
function sizesPicture(){
  return presets.map(function(p){
    initStripPositions(p.id); const at={}; let high=1;
    screens.forEach(function(s){ const q=p.positions&&p.positions[s.id]; if(!q) return; const e=getEffectiveDims(s,p.id); at[s.id]={x:q.x,y:q.y,w:e.w,h:e.h,off:_screenHidden(p,s.id)}; high=Math.max(high,e.h); });
    return {p:p,at:at,high:high};
  });
}
function sizesPlace(picture){
  picture.forEach(function(o){
    const at=o.at, ids=[], now={}, to={}; let high=1, same=true;
    screens.forEach(function(s){ const e=getEffectiveDims(s,o.p.id), a=at[s.id]; high=Math.max(high,e.h); if(!a){ same=false; return; } ids.push(s.id); now[s.id]={w:e.w,h:e.h}; to[s.id]={x:a.x,y:a.y}; if(a.w!==e.w||a.h!==e.h) same=false; });
    if(same){ ids.forEach(function(id){ setPosition(o.p,id,at[id].x,at[id].y); }); return; }   /* no size changed here: everything stands as it did */
    [['x','w'],['y','h']].forEach(function(ax){
      const k=ax[0], d=ax[1], order=ids.slice().sort(function(a,b){ return at[a][k]-at[b][k]||ids.indexOf(a)-ids.indexOf(b); }), moved=[], before={};
      const keep=function(b,small){ return Math.max(1,Math.min(small-1,Math.round(b.share*small))); };
      order.forEach(function(id,i){
        for(let j=i-1;j>=0;j--){ const a=at[order[j]], b=at[id], small=Math.min(a[d],b[d]), over=Math.min(a[k]+a[d],b[k]+b[d])-b[k];   /* the nearest one before it that it blends with on this side */
          if(a.off||b.off||over<=0||over>=small||Math.min(a.x+a.w,b.x+b.w)<=Math.max(a.x,b.x)||Math.min(a.y+a.h,b.y+b.h)<=Math.max(a.y,b.y)||_blendAxisOf(a,b,a,b)!==k) continue;
          before[id]={id:order[j],share:over/small,over:over}; break; }
        const grew=now[id][d]-at[id][d]; if(grew) moved.push([at[id][k]+at[id][d],grew]);
      });
      order.forEach(function(id){
        const b=before[id], me=at[id]; let v;
        if(k==='y'&&Math.abs(me.y-Math.round((o.high-me.h)/2))<=1) v=Math.round((high-now[id].h)/2);
        else if(b){ const over=keep(b,Math.min(now[b.id][d],now[id][d])); v=to[b.id][k]+now[b.id][d]-over; moved.push([me[k],b.over-over]); }
        else v=me[k]+moved.reduce(function(sum,m){ return sum+(m[0]<=me[k]?m[1]:0); },0);
        to[id][k]=v;
      });
    });
    ids.forEach(function(id){ setPosition(o.p,id,to[id].x,to[id].y); });
    initStripPositions(o.p.id);   /* one that came in between stands at the end, as + Destination puts it */
  });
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
    to:function(w,h){ L.forEach(function(x){ x.s.w=x.s.id===sid?w:fit(x.w+w-w0); x.s.h=x.s.id===sid?h:fit(x.h+h-h0); }); sizesPlace(was); },
    end:function(){ if(parseInt(s0.w)!==w0||parseInt(s0.h)!==h0) L.forEach(function(x){ reclampLayers(x.s.id); }); }
  };
}
