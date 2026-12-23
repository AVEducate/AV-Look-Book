/* ═══ engine/build-show.js ═══ what Quick Setup asks for: a show built from its list (Build My Show), an open show changed to it (Update Show) ═══ */

/* A row of the list: {name, w, h, bd}; bd = a backdrop's {L, H, img}. The window reads its boxes and makes the rows (_qsRows); nothing here knows it. */
function destsMore(rows){ rows.forEach(function(r){ const s={id:uid(),name:r.name,w:r.w,h:r.h,color:'#1a1a1a'}; screens.push(s); if(r.bd) _bdMake(s,Object.assign({fresh:true},r.bd)); }); }   /* 16kx-r3 (M): fresh = made as a backdrop, no resolution to give back */
/* every AUX / DSM is on in every preset until the user switches it off (2026-05-21) */
function dsmsMore(n){ for(let i=0;i<n;i++){ const d={id:uid(),name:_kzAuxName(),w:1920,h:1080}; dsms.push(d); presets.forEach(function(p){ if(!p.dsmOn) p.dsmOn={}; p.dsmOn[d.id]=true; }); } }
/* a new show: its destinations in a row, P01, empty presets with the same strip, its AUX */
function showBuild(rows,nPresets,nDsms){
  destsMore(rows); const p1={id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}}; presets.push(p1); initStripPositions(p1.id);
  for(let i=2;i<=nPresets;i++){ const code=(i<10?'P0':'P')+i; presets.push({id:uid(),code:code,name:'PRESET '+code,layers:{},active:{},positions:JSON.parse(JSON.stringify(p1.positions||{}))}); }
  dsmsMore(nDsms); setShowInfo('w',rows.reduce(function(a,r){ return a+r.w; },0)); setShowInfo('h',rows.reduce(function(a,r){ return Math.max(a,r.h); },0));
}
/* ── an open show changed in Quick Setup: what stays is changed in place, only the difference comes or goes ── */
function destsKept(rows){
  rows.forEach(function(r,i){
    const s=screens[i], was=s.name; s.w=r.w; s.h=r.h; _aoiFit(s.id);   /* 16mg-aoioff */ if(!r.name) return; s.name=r.name;
    if(!(r.bd&&!_bdIs(s))) _lbRenamedDest(was,r.name);   /* 16kx-r2fix: not one that turns into a backdrop: only ITS rows leave, not an AUX's of the old name */
    if(r.name!==was) _lbxOwnNamesGo('dest',s.id);   /* 16lc-vpaux (C1): renamed here, renamed in every preset */
  });
}
function destsLess(n){
  const gone=screens.slice(n), of=['layers','active','colors','bgs','opacities','layerSizes','crops','layerFx','aoi','edidNotes','screenName','bgNames','showMode','rotations']; screens=screens.slice(0,n);
  gone.forEach(function(s){ presets.forEach(function(p){ of.forEach(function(k){ if(p[k]) delete p[k][s.id]; }); }); if(sel&&sel.sid===s.id) sel=null; });
}
function presetsCount(n){
  if(n>presets.length){ for(let i=presets.length;i<n;i++) _qsClonePreset(); return; } if(n===presets.length) return;
  presets=presets.slice(0,n); if(sel&&!presets.some(function(p){ return p.id===sel.pid; })) sel=null; renumberPresets();
}
function dsmsCount(n){
  if(n>dsms.length){ dsmsMore(n-dsms.length); return; } const gone=dsms.slice(n); dsms=dsms.slice(0,n);
  gone.forEach(function(d){ presets.forEach(function(p){ ['dsmOn','dsmContent','dsmColor','dsmName','dsmType'].forEach(function(k){ if(p[k]) delete p[k][d.id]; }); }); });
}
/* the canvas as wide as all destinations side by side, as high as the highest */
function canvasOfDests(){ let w=0, h=0; screens.forEach(function(s){ w+=parseInt(s.w)||0; h=Math.max(h,parseInt(s.h)||0); }); setShowInfo('w',w); setShowInfo('h',h); }
