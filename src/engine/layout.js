/* ═══ engine/layout.js ═══ where everything stands after sizes have changed: from how it stood before and the new sizes to the new places. Only arithmetic ═══ */
/* ══ THE rule (16md-blendpct; Omar 2026-12-13: "the blend zone should keep it percentage size of the new overall destinations") ══
   layoutAgain(m, now, line) knows no show and writes nothing. m = how one preset stood: {ids, at: {id: {x, y, w, h, own}}, off: the ones taken off it};
   now = {id: {w, h}}; line = the tallest of all now. It gives {X, Y}. engine/sizes.js takes the pictures and puts the places into the show.
   First left to right, then top to bottom. On each way a destination goes by the first of these that fits:
     joined      it blends with the one before it: the same share of the NARROWER one (as the red % counts; 1 px at least, its size less 1 at most);
                 or it touches it: it goes on touching it
     in line     it stands in line with a neighbour (same start, same middle or same end): it stays in line with it. Those in line move as one
     a distance  it stands past somebody: the gap to the nearest one stays as it was
     alone       it stays, or goes along with the neighbour whose edge is nearest
   Nobody is run into who was clear before. The left and the top edge of the whole stay where they were.
   One single row keeps to its common line up and down, as + Destination lays it; one set by hand stays as it was set.
   One that stands IN FRONT (wholly covered by bigger ones) belongs to the one behind it: those in front of one keep this same order among themselves and
   their place on it, like a layer. One TAKEN OFF the preset keeps the place that was kept for it; when the others have moved onto that place it counts for nobody. */
function _szOver(a,b,k,d){ return Math.min(a[k]+a[d],b[k]+b[d])-Math.max(a[k],b[k]); }   /* how much two boxes share on one side; below 0 the room between them */

/* Who belongs to whom: the same for every new size, so it is worked out once and kept with the picture.
     sx, sy       how much of the smaller one two share, left to right and top to bottom
     host, cover  the one it stands in front of (or the one on its place, when it is taken off); all the ones that cover it
     base, inner  the ones in front of nobody; per host the ones in front of it, as a picture of their own
     left         the ones it stands right of; side, over, higher: how two stand; column, row: the ones it can be in line with
     group, share the blend it is part of, and the biggest share that blend has one above the other */
function _loWho(m){
  if(m.who) return m.who;
  const at=m.at, ids=m.ids, w={sx:{},sy:{},host:{},cover:{},inner:{},left:{},group:{},share:{}};
  const off=function(b){ return m.off.has(b); }, size=function(b){ return at[b].w*at[b].h; }, mid=function(b,k,d){ return at[b][k]+at[b][d]/2; };
  ids.forEach(function(a){ w.sx[a]={}; w.sy[a]={}; ids.forEach(function(b){
    w.sx[a][b]=_szOver(at[a],at[b],'x','w')/Math.min(at[a].w,at[b].w); w.sy[a][b]=_szOver(at[a],at[b],'y','h')/Math.min(at[a].h,at[b].h); }); });
  const common=function(a,b){ return Math.max(0,_szOver(at[a],at[b],'x','w'))*Math.max(0,_szOver(at[a],at[b],'y','h')); };
  const most=function(b,L){ return L.slice().sort(function(c,e){ return common(b,e)-common(b,c)||size(c)-size(e)||at[c].x-at[e].x||at[c].y-at[e].y; })[0]; };   /* the one it covers most of; of equals the smaller one */
  /* taken off, and somebody stands on its place now */
  ids.filter(off).forEach(function(b){
    const c=most(b,ids.filter(function(c){ return !off(c)&&Math.min(w.sx[b][c],w.sy[b][c])>.5; })); if(c!==undefined) w.host[b]=c;
  });
  /* in front: bigger ones cover it wholly, one of them or a few side by side (or one above the other) */
  ids.forEach(function(b){ [['x','w','y','h'],['y','h','x','w']].forEach(function(s){
    if(w.host[b]!==undefined) return; const B=at[b], k=s[0], d=s[1];
    const L=ids.filter(function(c){ return c!==b&&size(c)>size(b)&&!(off(c)&&(!off(b)||w.host[c]!==undefined))&&_szOver(B,at[c],s[2],s[3])>=B[s[3]]&&_szOver(B,at[c],k,d)>0; });
    let to=B[k]; L.sort(function(p,q){ return at[p][k]-at[q][k]; }).forEach(function(c){ if(at[c][k]<=to) to=Math.max(to,at[c][k]+at[c][d]); });
    if(L.length&&to>=B[k]+B[d]){ w.host[b]=most(b,L); w.cover[b]=L; }
  }); });
  w.base=ids.filter(function(b){ return w.host[b]===undefined; });
  ids.forEach(function(b){ const c=w.host[b]; if(w.cover[b]) (w.inner[c]=w.inner[c]||{ids:[],at:at,off:new Set()}).ids.push(b); });
  /* side by side when they share more of their height than of their width, one above the other when it is the other way round; a mere corner is a little of both */
  w.side=function(a,b){ const x=w.sx[a][b], y=w.sy[a][b]; return y>0&&!(x>0&&(x>=1||x>y))&&mid(a,'x','w')<mid(b,'x','w'); };
  w.over=function(a,b){ const x=w.sx[a][b], y=w.sy[a][b]; return x>0&&!(y>0&&(y>=1||y>x))&&mid(a,'y','h')<mid(b,'y','h'); };
  w.higher=function(a,b){ return mid(a,'y','h')<mid(b,'y','h'); };
  w.column=function(b){ return w.base.filter(function(c){ return c!==b&&w.sx[b][c]>0&&!w.side(b,c)&&!w.side(c,b); }); };
  w.row=function(b){ return w.base.filter(function(c){ return c!==b&&w.sy[b][c]>0&&!w.over(b,c)&&!w.over(c,b); }); };
  w.base.forEach(function(b){ w.left[b]=w.base.filter(function(a){ return a!==b&&w.side(a,b); }).map(function(a){ return {a:a,t:w.sy[a][b],over:at[a].x+at[a].w-at[b].x}; }); });
  w.single=!w.base.some(function(b){ return w.base.some(function(a){ return a!==b&&w.over(a,b); }); });
  w.base.forEach(function(b){
    if(w.group[b]!==undefined) return; const G=[b]; w.group[b]=b;
    for(let i=0;i<G.length;i++) w.base.forEach(function(c){ if(w.group[c]===undefined&&w.sx[G[i]][c]>0&&w.sy[G[i]][c]>0&&off(c)===off(G[i])){ w.group[c]=b; G.push(c); } });
    w.share[b]=0; G.forEach(function(p){ G.forEach(function(q){ if(p!==q&&w.over(p,q)) w.share[b]=Math.max(w.share[b],w.sy[p][q]); }); });
  });
  return m.who=w;
}

/* One way (k = 'x', d = 'w' or k = 'y', d = 'h') for the destinations ids.
     before[b]    the ones b stands past: {a, t: how much of the smaller one they share, over: how far b reaches into it (below 0 the gap)}, or {a, only: the share b may reach
                  into it and no more}
     mates(b)     the ones b can be in line with; apart(b, c) = the room between those two
     set          places given already; stay = one that stands alone does not go along with anybody
   Those in line with each other move as one (a unit): {m: who is in it, the first one leads, d: how far each stands from the leader, links: who is in line with whom,
   joined: one that is joined (a unit of its own), asks: it stands at a distance from somebody, to: the ones outside it goes by} */
function _loWay(at,now,ids,k,d,before,mates,apart,set,stay){
  const of={}, by={}, known={}; let units=[]; ids.forEach(function(b){ by[b]=mates(b); });
  const area=function(b){ return at[b].w*at[b].h; }, end=function(b){ return at[b][k]+at[b][d]; };
  const lined=function(i,p,s,t){ return i===0?p:i===1?p+(s-t)/2:p+s-t; };   /* in line with a box at p of size s, for one of size t: 0 = its start, 1 = its middle, 2 = its end */
  const ways=function(a,b){ return [0,1,2].filter(function(i){ return Math.abs(at[b][k]-lined(i,at[a][k],at[a][d],at[b][d]))<=1; }); };
  const step=function(a,b,i){ return lined(i,0,now[a][d],now[b][d])+at[b][k]-lined(i,at[a][k],at[a][d],at[b][d]); };   /* b's new place less a's, in line as before */
  /* how two are in line, -1 = they are not. Two of one size are in line every way: then the way they stand to the nearest of another size */
  const how=function(a,b){
    const q=a+'|'+b; if(known[q]!==undefined) return known[q]; const L=ways(a,b); let i=L.length?L[0]:-1, near=Infinity;
    if(L.length>1) [a,b].forEach(function(c){ by[c].forEach(function(e){ const W=ways(c,e); if(W.length===1&&apart(c,e)<near){ near=apart(c,e); i=W[0]; } }); });
    return known[q]=i;
  };
  /* whom does each go by? main = it shares at least half as much with that one as with the one it shares most with (a mere corner does not count); near = the last of those it stands clear of */
  ids.forEach(function(b){
    const L=before[b].filter(function(e){ return e.only===undefined; }), most=L.reduce(function(m,e){ return Math.max(m,e.t); },0);
    L.forEach(function(e){ e.main=e.t*2>=most; }); const last=L.reduce(function(m,e){ return e.main?Math.max(m,end(e.a)):m; },-Infinity);
    L.forEach(function(e){ e.near=e.main&&e.over<=0&&end(e.a)>=last-1; });
    units.push(of[b]={m:[b],d:{[b]:0},links:[],to:[],joined:!!(set&&set[b]!==undefined)||L.some(function(e){ return e.main&&e.over>0||e.near&&e.over>=-1; }),asks:L.some(function(e){ return e.main||e.over<=0; })});
  });
  const counts=function(e){ return e.only!==undefined||e.main||e.over<=0; };
  /* does u's place hang on v's? */
  const needs=function(u,v){
    const seen=new Set([u]), L=[u];
    while(L.length){ const x=L.pop(), N=x.to.map(function(q){ return of[q.a]; }); x.m.forEach(function(b){ before[b].forEach(function(e){ if(counts(e)) N.push(of[e.a]); }); });
      for(const n of N){ if(n===v) return true; if(!seen.has(n)){ seen.add(n); L.push(n); } } }
    return false;
  };
  /* IN LINE: the nearest neighbours first; never one with somebody its own place hangs on */
  const pairs=[]; ids.forEach(function(a,i){ if(!of[a].joined) by[a].forEach(function(b){
    if(ids.indexOf(b)<=i||of[b].joined) return; const h=how(a,b); if(h>=0) pairs.push({a:a,b:b,how:h,apart:Math.round(apart(a,b)),area:area(a)+area(b)}); }); });
  pairs.sort(function(p,q){ return p.apart-q.apart||p.how-q.how||q.area-p.area; }).forEach(function(q){
    const u=of[q.a], v=of[q.b]; if(u===v||needs(u,v)||needs(v,u)) return;
    v.m.forEach(function(b){ of[b]=u; u.m.push(b); }); u.links=u.links.concat(v.links,[q]); u.asks=u.asks||v.asks; units=units.filter(function(x){ return x!==v; });
  });
  const loose=units.filter(function(u){ return !u.joined; });
  loose.forEach(function(u){   /* the biggest one leads; from it to the others along the links */
    u.m.sort(function(a,b){ return area(b)-area(a)||ids.indexOf(a)-ids.indexOf(b); }); const done=[u.m[0]]; u.d={[done[0]]:0};
    for(let i=0;i<done.length;i++) u.links.forEach(function(q){ [[q.a,q.b],[q.b,q.a]].forEach(function(s){
      if(s[0]===done[i]&&u.d[s[1]]===undefined){ u.d[s[1]]=u.d[s[0]]+step(s[0],s[1],q.how); done.push(s[1]); } }); });
  });
  /* in line with one that is joined: that one leads */
  loose.forEach(function(u){
    const C=[]; u.m.forEach(function(b){ by[b].forEach(function(a){ if(!of[a].joined) return; const h=how(a,b); if(h>=0&&!needs(of[a],u)) C.push({a:a,b:b,how:h,apart:Math.round(apart(a,b))}); }); });
    C.sort(function(p,q){ return p.apart-q.apart||p.how-q.how; }); u.to=C.filter(function(q){ return q.apart===C[0].apart&&q.how===C[0].how; });
  });
  /* ALONE: along with a neighbour, in the middle of several together or by the nearest edge. The ones nobody hangs on choose first, the small ones before the big ones, so the big ones stay */
  const alone=stay?[]:loose.filter(function(u){ return !u.to.length&&!u.asks; }).map(function(u){
    return {u:u,at:at[u.m[0]],led:units.some(function(v){ return v!==u&&needs(v,u); })?1:0,area:u.m.reduce(function(s,b){ return s+area(b); },0)}; });
  alone.sort(function(p,q){ return p.led-q.led||p.area-q.area||q.at[k]-p.at[k]||q.at.x+q.at.y-p.at.x-p.at.y; }).forEach(function(x){
    const u=x.u, C=[], o=k==='x'?'y':'x', e=k==='x'?'h':'w', mid=function(b){ return at[b][o]+at[b][e]/2; };
    u.m.forEach(function(b){ by[b].forEach(function(a){ if(of[a]!==u&&!needs(of[a],u)) C.push({a:a,b:b}); }); }); if(!C.length) return;
    for(const b of u.m) for(const after of [false,true]){
      const M=C.filter(function(q){ return q.b===b&&(mid(q.a)>mid(b))===after; }).map(function(q){ return q.a; }); if(M.length<2) continue;
      const from=Math.min.apply(null,M.map(function(a){ return at[a][k]; })), to=Math.max.apply(null,M.map(end));
      if(Math.abs(at[b][k]+at[b][d]/2-(from+to)/2)<=1){ u.to=M.map(function(a){ return {a:a}; }); u.middle=b; return; }
    }
    C.sort(function(p,q){ return Math.abs(at[p.a][k]-at[p.b][k])-Math.abs(at[q.a][k]-at[q.b][k])||apart(p.a,p.b)-apart(q.a,q.b)||area(q.a)-area(p.a); });
    u.to=[{a:C[0].a,b:C[0].b,along:true}];
  });
  /* the places: what the ones before b ask of it; gaps = with the gap as it was, else only clear of them */
  const past=function(b,gaps){
    let v=-Infinity; before[b].forEach(function(e){
      if(!counts(e)) return; const to=place(e.a)+now[e.a][d], small=Math.min(now[e.a][d],now[b][d]);
      if(e.only!==undefined) v=Math.max(v,to-Math.round(e.only*small));
      else if(e.over>0) v=Math.max(v,to-Math.max(1,Math.min(small-1,Math.round(e.over/Math.min(at[e.a][d],at[b][d])*small))));   /* JOINED: the blend keeps its share */
      else v=Math.max(v,to+(gaps&&e.near?-e.over:0));   /* A DISTANCE */
    }); return v;
  };
  const where=function(u){   /* the place of its leader */
    if(u.at!==undefined) return u.at; const b=u.m[0], most=function(L){ return Math.max.apply(null,L); }; u.at=at[b][k]; let v=u.at;
    if(u.joined) v=set&&set[b]!==undefined?set[b]:past(b,true);
    else if(u.middle!==undefined){ const A=u.to.map(function(q){ return q.a; }); v=(Math.min.apply(null,A.map(place))+most(A.map(function(a){ return place(a)+now[a][d]; }))-now[u.middle][d])/2-u.d[u.middle]; }
    else if(u.to.length) v=most(u.to.map(function(q){ return place(q.a)+(q.along?at[q.b][k]-at[q.a][k]:step(q.a,q.b,q.how))-u.d[q.b]; }));
    else if(u.asks) v=most(u.m.map(function(c){ return past(c,true)-u.d[c]; }));
    return u.at=most([v].concat(u.m.map(function(c){ return past(c,false)-u.d[c]; })));   /* and nobody in it runs into anybody */
  };
  const place=function(b){ return where(of[b])+of[b].d[b]; };
  const out={}; ids.forEach(function(b){ out[b]=place(b); }); return out;
}

/* The common line of one single row: {b: its place on the line now} for those that stand on it. The line may have been counted with the ones taken off or without them (Fit Canvas
   leaves them out), and with the heights from before a turn. The tallest stands on the line whatever the row is: only lower ones tell whether it is one. line = the tallest of all now */
function _loLine(m,w,now,line){
  const at=m.at, off=function(b){ return m.off.has(b); }, shown=w.base.filter(function(b){ return !off(b); }), set={};
  const tall=function(h,seen){ return m.ids.reduce(function(t,c){ return seen&&off(c)?t:Math.max(t,at[c][h]); },0); };
  const lines=[['h',false],['h',true],['own',false],['own',true]].map(function(v){ return {h:v[0],seen:v[1],top:tall(v[0],v[1])}; });
  const on=function(b,v){ return v.top>0&&Math.abs(at[b].y-Math.round((v.top-at[b][v.h])/2))<=1; }, lower=function(v){ return shown.filter(function(b){ return on(b,v)&&at[b][v.h]<v.top-2; }).length; };
  const all=lines.find(function(v){ return shown.every(function(b){ return on(b,v); }); }), v=all||lines.reduce(function(m,x){ return lower(x)>lower(m)?x:m; }); if(!all&&!lower(v)) return set;
  const top=v.seen?m.ids.reduce(function(t,b){ return off(b)?t:Math.max(t,now[b].h); },1):line; w.base.forEach(function(b){ if(on(b,v)) set[b]=(top-now[b].h)/2; }); return set;
}

/* m, now, line, what comes out: see the top. inner = only those in front of one */
function layoutAgain(m,now,line,inner){
  const w=_loWho(m), at=m.at, ids=w.base, X={}, Y={}, off=function(b){ return m.off.has(b); };
  const least=function(P,k){ return Math.min.apply(null,ids.map(function(b){ return P?P[b]:at[b][k]; })); }, put=function(P,out,by){ ids.forEach(function(b){ out[b]=P[b]+by; }); };
  const room=function(k,d){ return function(a,b){ return Math.max(0,-_szOver(at[a],at[b],k,d)); }; };
  /* left to right */
  const x=_loWay(at,now,ids,'x','w',w.left,w.column,room('y','h')); put(x,X,least(null,'x')-least(x));
  /* who stands above whom counts with the new places. One that did not stand under another before does not run into it (the screens of one blend may by the share the blend has) */
  const above={}; ids.forEach(function(b){ above[b]=[]; ids.forEach(function(a){
    const px=Math.min(X[a]+now[a].w,X[b]+now[b].w)-Math.max(X[a],X[b]), t=px/Math.min(now[a].w,now[b].w); if(a===b||!w.higher(a,b)||px<=.5) return;
    if(w.over(a,b)) above[b].push({a:a,t:t,over:at[a].y+at[a].h-at[b].y});
    else if(off(a)===off(b)&&(w.sx[a][b]<=0||t>w.sx[a][b]+.02)) above[b].push({a:a,only:w.sy[a][b]>0?w.sy[a][b]:w.group[a]===w.group[b]?w.share[w.group[a]]:0});
  }); });
  /* top to bottom; one single row on its common line */
  if(m.line===undefined) m.line=m.ids.reduce(function(h,b){ return Math.max(h,at[b].h); },1);
  const set=w.single&&!inner&&(line!==m.line||m.ids.some(function(b){ return now[b].h!==at[b].h; }))?_loLine(m,w,now,line):null;
  const y=_loWay(at,now,ids,'y','h',above,w.row,room('x','w'),set,w.single); put(y,Y,set&&Object.keys(set).length?Math.max(0,-least(y)):least(null,'y')-least(y));
  /* those in front of one: laid out among themselves, then put where they stood on it: in line with it, else at the same share of its width (height), and never past its edge */
  const span=function(L,from,size){ const a=Math.min.apply(null,L.map(from)); return {at:a,size:Math.max.apply(null,L.map(function(b){ return from(b)+size(b); }))-a}; };
  const along=function(c){
    const G=w.inner[c];
    if(G){
      const r=layoutAgain(G,now,line,true), C=G.ids.reduce(function(L,b){ return L.concat(w.cover[b]); },[]).filter(function(b){ return X[b]!==undefined; });
      [['x','w',X,r.X],['y','h',Y,r.Y]].forEach(function(s){
        const k=s[0], d=s[1], P=s[2], old=function(b){ return at[b][k]; }, size=function(b){ return now[b][d]; }, was=function(b){ return at[b][d]; };
        const A=span(C,old,was), B=span(G.ids,old,was), big=span(C,function(b){ return P[b]; },size), own=span(G.ids,function(b){ return s[3][b]; },size), gap=B.at-A.at, free=A.size-B.size, free2=big.size-own.size;
        const to=Math.abs(gap)<=1?gap:Math.abs(gap-free/2)<=1?free2/2+gap-free/2:Math.abs(gap-free)<=1?free2+gap-free:gap*big.size/A.size;
        const by=big.at+(free2<0?0:Math.max(0,Math.min(free2,to)))-own.at; G.ids.forEach(function(b){ P[b]=s[3][b]+by; });
      });
      G.ids.forEach(along);
    }
    m.ids.forEach(function(b){ if(w.host[b]===c&&!w.cover[b]){ X[b]=at[b].x+X[c]-at[c].x; Y[b]=at[b].y+Y[c]-at[c].y; } });   /* taken off: along with the one on its place */
  };
  ids.forEach(along);
  if(!inner) m.ids.forEach(function(b){ X[b]=Math.round(X[b]); Y[b]=Math.round(Y[b]); });
  return {X:X,Y:Y};
}
