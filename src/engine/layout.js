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
   One that stands IN FRONT (wholly covered by bigger ones) belongs to the one behind it: those in front of one keep this same order among themselves and go
   along with it. One TAKEN OFF the preset keeps the place that was kept for it; when the others have moved onto that place it counts for nobody. */
function _szOver(a,b,k,d){ return Math.min(a[k]+a[d],b[k]+b[d])-Math.max(a[k],b[k]); }   /* how much two boxes share on one side; below 0 the room between them */

/* who belongs to whom: the same for every new size, so it is worked out once and kept with the picture */
function _loWho(m){
  if(m.who) return m.who; const at=m.at, ids=m.ids, off=function(b){ return m.off.has(b); }, w={sx:{},sy:{},host:{},cover:{},group:{},share:{},inner:{},left:{}};
  ids.forEach(function(a){ const A=at[a]; w.sx[a]={}; w.sy[a]={}; ids.forEach(function(b){ const B=at[b]; w.sx[a][b]=_szOver(A,B,'x','w')/Math.min(A.w,B.w); w.sy[a][b]=_szOver(A,B,'y','h')/Math.min(A.h,B.h); }); });   /* the share of the smaller one, left to right and top to bottom */
  const size=function(b){ return at[b].w*at[b].h; }, common=function(a,b){ return Math.max(0,_szOver(at[a],at[b],'x','w'))*Math.max(0,_szOver(at[a],at[b],'y','h')); };
  const most=function(b,L){ return L.slice().sort(function(c,e){ return common(b,e)-common(b,c)||size(c)-size(e)||at[c].x-at[e].x||at[c].y-at[e].y; })[0]; };   /* the one it covers most of; of equals the smaller one */
  ids.filter(off).forEach(function(b){ const c=most(b,ids.filter(function(c){ return !off(c)&&Math.min(w.sx[b][c],w.sy[b][c])>.5; })); if(c!==undefined) w.host[b]=c; });   /* taken off, and somebody stands on its place now */
  ids.forEach(function(b){ if(w.host[b]!==undefined) return; const B=at[b];
    [['x','w','y','h'],['y','h','x','w']].forEach(function(s){ if(w.host[b]!==undefined) return;
      const L=ids.filter(function(c){ return c!==b&&size(c)>size(b)&&(!off(c)||off(b))&&!(off(c)&&w.host[c]!==undefined)&&_szOver(B,at[c],s[2],s[3])>=B[s[3]]&&_szOver(B,at[c],s[0],s[1])>0; }).sort(function(p,q){ return at[p][s[0]]-at[q][s[0]]; });
      let to=B[s[0]]; L.forEach(function(c){ const C=at[c]; if(C[s[0]]<=to) to=Math.max(to,C[s[0]]+C[s[1]]); }); if(L.length&&to>=B[s[0]]+B[s[1]]){ w.host[b]=most(b,L); w.cover[b]=L; } }); });
  w.base=ids.filter(function(b){ return w.host[b]===undefined; });
  const mid=function(b,k,d){ return at[b][k]+at[b][d]/2; };
  w.side=function(a,b){ const x=w.sx[a][b], y=w.sy[a][b]; return y>0&&!(x>0&&(x>=1||x>y))&&mid(a,'x','w')<mid(b,'x','w'); };   /* a stands left of b */
  w.over=function(a,b){ const x=w.sx[a][b], y=w.sy[a][b]; return x>0&&!(y>0&&(y>=1||y>x))&&mid(a,'y','h')<mid(b,'y','h'); };   /* a stands above b */
  w.higher=function(a,b){ return mid(a,'y','h')<mid(b,'y','h'); };
  w.column=function(b){ return w.base.filter(function(c){ return c!==b&&w.sx[b][c]>0&&!w.side(b,c)&&!w.side(c,b); }); };   /* above it, below it, or on the same place */
  w.row=function(b){ return w.base.filter(function(c){ return c!==b&&w.sy[b][c]>0&&!w.over(b,c)&&!w.over(c,b); }); };
  w.base.forEach(function(b){ w.left[b]=w.base.filter(function(a){ return a!==b&&w.side(a,b); }).map(function(a){ return {a:a,t:w.sy[a][b],over:at[a].x+at[a].w-at[b].x}; }); });
  w.single=!w.base.some(function(b){ return w.base.some(function(a){ return a!==b&&w.over(a,b); }); });
  /* one blend: all that overlap, one after another; share = the biggest share its members blend by, one above the other */
  w.base.forEach(function(b){ if(w.group[b]!==undefined) return; const G=[b]; w.group[b]=b; for(let i=0;i<G.length;i++) w.base.forEach(function(c){ if(w.group[c]===undefined&&w.sx[G[i]][c]>0&&w.sy[G[i]][c]>0&&off(c)===off(G[i])){ w.group[c]=b; G.push(c); } });
    w.share[b]=0; G.forEach(function(p){ G.forEach(function(q){ if(p!==q&&w.over(p,q)&&w.sy[p][q]>0) w.share[b]=Math.max(w.share[b],w.sy[p][q]); }); }); });
  Object.keys(w.host).forEach(function(b){ if(!w.cover[b]) return; const c=w.host[b]; (w.inner[c]=w.inner[c]||{ids:[],at:at,off:new Set()}).ids.push(b); });
  return m.who=w;
}

/* One way (k = 'x', d = 'w' or k = 'y', d = 'h'). before[b] = the ones b stands past: {a, t: how much of the smaller one they share, over: how much b reached into it
   (below 0 the gap)} or {a, only: the share b may reach into it, no more}; mates(b) = the ones it can be in line with; apart(b, c) = the room between those two;
   set = places given already; stay = one that stands alone does not go along with anybody */
function _loWay(at,now,ids,k,d,before,mates,apart,set,stay){
  const area=function(b){ return at[b].w*at[b].h; }, lined=function(i,p,s,t){ return i===0?p:i===1?p+(s-t)/2:p+s-t; };   /* in line with a box at p of size s, for one of size t: 0 its start, 1 its middle, 2 its end */
  const ways=function(a,b){ return [0,1,2].filter(function(i){ return Math.abs(at[b][k]-lined(i,at[a][k],at[a][d],at[b][d]))<=1; }); }, known={};
  const how=function(a,b){ const q=a+'|'+b; if(known[q]!==undefined) return known[q]; const L=ways(a,b); let i=L.length?L[0]:-1;
    if(L.length>1){ let near=Infinity; [a,b].forEach(function(c){ by[c].forEach(function(e){ const W=ways(c,e); if(W.length===1&&apart(c,e)<near){ near=apart(c,e); i=W[0]; } }); }); }   /* two of one size are in line every way: the way they stand to the nearest of another size */
    return known[q]=i; };
  const step=function(a,b,i){ return lined(i,0,now[a][d],now[b][d])+at[b][k]-lined(i,at[a][k],at[a][d],at[b][d]); };   /* b's new place less a's, in line as before */
  const of={}, by={}; let units=[]; ids.forEach(function(b){ by[b]=mates(b); });
  ids.forEach(function(b){
    const L=before[b].filter(function(e){ return e.only===undefined; }), far=function(e){ return at[e.a][k]+at[e.a][d]; }, most=L.reduce(function(m,e){ return Math.max(m,e.t); },0);
    L.forEach(function(e){ e.main=e.t*2>=most; e.near=false; }); const edge=L.reduce(function(m,e){ return e.main?Math.max(m,far(e)):m; },-Infinity); L.forEach(function(e){ e.near=e.main&&e.over<=0&&far(e)>=edge-1; });   /* a mere corner of somebody else does not count */
    const u={m:[b],links:[],to:[],d:{},joined:(set&&set[b]!==undefined)||L.some(function(e){ return e.main&&e.over>0||e.near&&e.over>=-1; }),asks:L.some(function(e){ return e.main||e.over<=0; })}; u.d[b]=0; of[b]=u; units.push(u);
  });
  const counts=function(e){ return e.only!==undefined||e.main||e.over<=0; };
  const needs=function(u,v){ const seen=new Set([u]), L=[u]; while(L.length){ const x=L.pop(), N=[]; x.m.forEach(function(b){ before[b].forEach(function(e){ if(counts(e)) N.push(of[e.a]); }); }); x.to.forEach(function(q){ N.push(of[q.a]); }); for(const n of N){ if(n===v) return true; if(!seen.has(n)){ seen.add(n); L.push(n); } } } return false; };   /* does u's place hang on v's */
  /* those in line with each other become one; the nearest neighbours first; never one with somebody its own place hangs on */
  const L=[]; ids.forEach(function(a,i){ if(of[a].joined) return; by[a].forEach(function(b){ if(ids.indexOf(b)<=i||of[b].joined) return; const h=how(a,b); if(h>=0) L.push({a:a,b:b,how:h,apart:Math.round(apart(a,b)),area:area(a)+area(b)}); }); });
  L.sort(function(p,q){ return p.apart-q.apart||p.how-q.how||q.area-p.area; }).forEach(function(q){ const u=of[q.a], v=of[q.b]; if(u===v||needs(u,v)||needs(v,u)) return; v.m.forEach(function(b){ of[b]=u; u.m.push(b); }); u.links=u.links.concat(v.links,[q]); u.asks=u.asks||v.asks; units=units.filter(function(x){ return x!==v; }); });
  units.forEach(function(u){ if(u.joined) return; u.m.sort(function(a,b){ return area(b)-area(a)||ids.indexOf(a)-ids.indexOf(b); });   /* the biggest one leads */
    const done=[u.m[0]]; u.d={}; u.d[done[0]]=0; for(let i=0;i<done.length;i++) u.links.forEach(function(q){ [[q.a,q.b],[q.b,q.a]].forEach(function(s){ if(s[0]===done[i]&&u.d[s[1]]===undefined){ u.d[s[1]]=u.d[s[0]]+step(s[0],s[1],q.how); done.push(s[1]); } }); }); });
  /* in line with one that is joined: that one leads */
  units.forEach(function(u){ if(u.joined) return; const C=[]; u.m.forEach(function(b){ by[b].forEach(function(a){ if(!of[a].joined||of[a]===u) return; const h=how(a,b); if(h>=0&&!needs(of[a],u)) C.push({a:a,b:b,how:h,apart:Math.round(apart(a,b))}); }); });
    if(!C.length) return; C.sort(function(p,q){ return p.apart-q.apart||p.how-q.how; }); u.to=C.filter(function(q){ return q.apart===C[0].apart&&q.how===C[0].how; }); });
  /* nobody to go by: along with a neighbour. The ones nobody hangs on choose first, the small ones before the big ones, so it is the big ones that stay */
  if(!stay) units.filter(function(u){ return !u.joined&&!u.to.length&&!u.asks; }).map(function(u){ return {u:u,led:units.some(function(v){ return v!==u&&needs(v,u); })?1:0,area:u.m.reduce(function(s,b){ return s+area(b); },0)}; }).sort(function(p,q){ const A=at[p.u.m[0]], B=at[q.u.m[0]]; return p.led-q.led||p.area-q.area||B[k]-A[k]||B.x+B.y-A.x-A.y; }).forEach(function(x){
    const u=x.u, C=[]; u.m.forEach(function(b){ by[b].forEach(function(a){ if(of[a]!==u&&!needs(of[a],u)) C.push({a:a,b:b}); }); }); if(!C.length) return; const o=k==='x'?'y':'x', e=k==='x'?'h':'w';
    for(const b of u.m) for(const after of [false,true]){ const M=C.filter(function(q){ return q.b===b&&(at[q.a][o]+at[q.a][e]/2>at[b][o]+at[b][e]/2)===after; }).map(function(q){ return q.a; }); if(M.length<2) continue;
      const lo=Math.min.apply(null,M.map(function(a){ return at[a][k]; })), hi=Math.max.apply(null,M.map(function(a){ return at[a][k]+at[a][d]; })); if(Math.abs(at[b][k]+at[b][d]/2-(lo+hi)/2)<=1){ u.to=M.map(function(a){ return {a:a}; }); u.middle=b; return; } }   /* it stands in the middle of several together */
    C.sort(function(p,q){ return Math.abs(at[p.a][k]-at[p.b][k])-Math.abs(at[q.a][k]-at[q.b][k])||apart(p.a,p.b)-apart(q.a,q.b)||area(q.a)-area(p.a); }); u.to=[{a:C[0].a,b:C[0].b,along:true}]; });
  const place=function(b){ const u=of[b]; return where(u)+u.d[b]; };
  const past=function(b,gaps){ let v=-Infinity; before[b].forEach(function(e){ if(!counts(e)) return; const z=place(e.a)+now[e.a][d], small=Math.min(now[e.a][d],now[b][d]);
    if(e.only!==undefined) v=Math.max(v,z-Math.round(e.only*small)); else if(e.over>0) v=Math.max(v,z-Math.max(1,Math.min(small-1,Math.round(e.over/Math.min(at[e.a][d],at[b][d])*small)))); else v=Math.max(v,z+(gaps&&e.near?-e.over:0)); }); return v; };
  const where=function(u){
    if(u.at!==undefined) return u.at; const lead=u.m[0]; u.at=at[lead][k]; let v;
    if(u.joined) v=set&&set[lead]!==undefined?set[lead]:past(lead,true);
    else if(u.middle!==undefined){ const A=u.to.map(function(q){ return q.a; }), lo=Math.min.apply(null,A.map(place)), hi=Math.max.apply(null,A.map(function(a){ return place(a)+now[a][d]; })); v=(lo+hi-now[u.middle][d])/2-u.d[u.middle]; }
    else if(u.to.length) v=Math.max.apply(null,u.to.map(function(q){ return place(q.a)+(q.along?at[q.b][k]-at[q.a][k]:step(q.a,q.b,q.how))-u.d[q.b]; }));
    else if(u.asks) v=Math.max.apply(null,u.m.map(function(b){ return past(b,true)-u.d[b]; }));
    else v=at[lead][k];
    return u.at=Math.max.apply(null,[v].concat(u.m.map(function(b){ return past(b,false)-u.d[b]; })));
  };
  const out={}; ids.forEach(function(b){ out[b]=place(b); }); return out;
}

function layoutAgain(m,now,line,inner){
  const w=_loWho(m), at=m.at, ids=w.base, X={}, Y={}, off=function(b){ return m.off.has(b); }, least=function(P,k){ return Math.min.apply(null,ids.map(function(b){ return P?P[b]:at[b][k]; })); };
  const room=function(k,d){ return function(a,b){ return Math.max(0,-_szOver(at[a],at[b],k,d)); }; }, put=function(P,out,by){ ids.forEach(function(b){ out[b]=P[b]+by; }); };
  const x=_loWay(at,now,ids,'x','w',w.left,w.column,room('y','h')); put(x,X,least(null,'x')-least(x));
  const above={}; ids.forEach(function(b){ above[b]=[]; ids.forEach(function(a){
    if(a===b||!w.higher(a,b)) return; const px=Math.min(X[a]+now[a].w,X[b]+now[b].w)-Math.max(X[a],X[b]), t=px/Math.min(now[a].w,now[b].w); if(px<=.5) return;   /* who stands above whom counts with the new places */
    if(w.over(a,b)) above[b].push({a:a,t:t,over:at[a].y+at[a].h-at[b].y});
    else if(off(a)===off(b)&&(w.sx[a][b]<=0||t>w.sx[a][b]+.02)) above[b].push({a:a,only:w.sy[a][b]>0?w.sy[a][b]:w.group[a]===w.group[b]?w.share[w.group[a]]:0}); }); });   /* it did not stand under that one before: it does not run into it (the screens of one blend may by the share the blend has) */
  let set=null; if(m.line===undefined) m.line=m.ids.reduce(function(h,b){ return Math.max(h,at[b].h); },1);
  if(w.single&&!inner&&(line!==m.line||m.ids.some(function(b){ return now[b].h!==at[b].h; }))){
    /* a single row: its common line. ways = how the line may have been counted: with the ones taken off, or without them (Fit Canvas leaves them out), and with the
       heights from before a turn. line0 = on the line as the row stands; ever = on the line it once had, before higher ones came to its right */
    const ways=[['h',false],['h',true],['own',false],['own',true]], tall=function(v,upTo){ return m.ids.reduce(function(t,c,i){ return i<=upTo&&!(v[1]&&off(c))?Math.max(t,at[c][v[0]]):t; },0); }, on=function(b,v,upTo){ const top=tall(v,upTo); return top>0&&Math.abs(at[b].y-Math.round((top-at[b][v[0]])/2))<=1; };
    const line0=function(b,v){ return on(b,v,m.ids.length); }, ever=function(b,v){ return m.ids.some(function(c,i){ return i>=m.ids.indexOf(b)&&on(b,v,i); }); }, shown=ids.filter(function(b){ return !off(b); });
    const proof=function(v){ const top=tall(v,m.ids.length); return shown.filter(function(b){ return line0(b,v)&&at[b][v[0]]<top-2; }).length; };   /* the tallest stands on the line whatever the row is: only lower ones tell */
    const all=ways.find(function(v){ return shown.every(function(b){ return ever(b,v); }); }), v=all||ways.reduce(function(m,w){ return proof(w)>proof(m)?w:m; }), now0=v[1]?m.ids.reduce(function(h,b){ return off(b)?h:Math.max(h,now[b].h); },1):line;
    set={}; if(all||proof(v)) ids.forEach(function(b){ if(all?ever(b,v):line0(b,v)) set[b]=(now0-now[b].h)/2; });
  }
  const y=_loWay(at,now,ids,'y','h',above,w.row,room('x','w'),set,w.single), lined=set&&Object.keys(set).length>0; put(y,Y,lined?Math.max(0,-least(y)):least(null,'y')-least(y));
  /* those in front of one: laid out among themselves, then along with it, and kept inside what they stand in front of */
  const along=function(c){ const G=w.inner[c]; if(G){ const r=layoutAgain(G,now,line,true), by=[X[c]-at[c].x,Y[c]-at[c].y]; [['x','w',X,r.X,by[0]],['y','h',Y,r.Y,by[1]]].forEach(function(s){ const k=s[0], d=s[1], P=s[2], lo=Math.min.apply(null,G.ids.map(function(b){ return s[3][b]; }))+s[4], hi=Math.max.apply(null,G.ids.map(function(b){ return s[3][b]+now[b][d]; }))+s[4];
      const C=G.ids.reduce(function(L,b){ return L.concat(w.cover[b]); },[]).filter(function(b){ return P[b]!==undefined; }), from=Math.min.apply(null,C.map(function(b){ return P[b]; })), to=Math.max.apply(null,C.map(function(b){ return P[b]+now[b][d]; })), by2=s[4]+(hi-lo>to-from||lo<from?from-lo:hi>to?to-hi:0); G.ids.forEach(function(b){ P[b]=s[3][b]+by2; }); }); G.ids.forEach(along); }
    m.ids.forEach(function(b){ if(w.host[b]===c&&!w.cover[b]){ X[b]=at[b].x+X[c]-at[c].x; Y[b]=at[b].y+Y[c]-at[c].y; } }); };   /* taken off: along with the one on its place */
  ids.forEach(along);
  if(!inner) m.ids.forEach(function(b){ X[b]=Math.round(X[b]); Y[b]=Math.round(Y[b]); });
  return {X:X,Y:Y};
}
