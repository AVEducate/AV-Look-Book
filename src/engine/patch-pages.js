/* ═══ engine/patch-pages.js ═══ I/O Patch Advanced pages as data: pages, rows, keeping page 1 and the show in step ═══ */
// ══ 16hm: ADVANCED I/O PATCH — standalone patches, three pages, outside the presets (Omar) ══════════════════════════
// Simple = the I/O Patch that follows the Video Presets (auto-discovered rows). Advanced = a blank builder with three
// pages; each page owns its own Sources / Destinations rows and prints as its own sheet in Export I/O. Rows use the
// same row builder, pickers and handlers as Simple, with kinds 'adv-src' / 'adv-dst' routed to ioAdvanced.
const _IO_ADV_MAX_PAGES=25;
let ioAdvanced = _ioAdvDefault();   // 16hm: standalone I/O Patch pages (see _ioAdvDefault)
function _bdSeedDropIo(seed,low,pre,post,at){   /* 16kx-r2fix: at = its place among the screens page 1 was built from */
  try{ var a=JSON.parse(seed); if(!Array.isArray(a)||!Array.isArray(a[1])) return seed;
    var d0=(at>=0)?a[1][at]:null; if(Array.isArray(d0)&&low[String(d0[0]||'').trim().toLowerCase()]) a[1].splice(at,1); else   /* 16kx-r2fix */
    for(var i=0;i<a[1].length;i++){ var d=a[1][i]; if(Array.isArray(d)&&low[String(d[0]||'').trim().toLowerCase()]){ a[1].splice(i,1); break; } }
    if(pre&&post&&JSON.stringify(a[0])===pre) a[0]=JSON.parse(post);
    return JSON.stringify(a); }catch(e){ return seed; }
}
/* the show's own items of one name, in the order I/O Patch page 1 is built in (screens, AUX / DSM, I/O destinations) */
function _bdSameName(nm){
  var n=String(nm||'').trim().toLowerCase(), c=0; if(!n) return 0;
  var is=function(o){ return !!o&&String(o.name||'').trim().toLowerCase()===n; };
  (Array.isArray(screens)?screens:[]).forEach(function(s){ if(is(s)&&!_bdIs(s)) c++; });
  (typeof dsms!=='undefined'&&Array.isArray(dsms)?dsms:[]).forEach(function(d){ if(is(d)) c++; });
  (typeof ioDests!=='undefined'&&Array.isArray(ioDests)?ioDests:[]).forEach(function(d){ if(is(d)&&!d.fromAdv) c++; });
  return c;
}
/* the converted destination (a backdrop now): its place among the screens of that name before it, and how many items of
   that name the show still has */
function _bdOwnRank(s,nm){
  var n=String(nm||'').trim().toLowerCase(), k=0;
  for(var i=0;i<screens.length;i++){ var x=screens[i]; if(!x) continue; if(x.id===s.id) break; if(!_bdIs(x)&&String(x.name||'').trim().toLowerCase()===n) k++; }
  return {k:k,left:_bdSameName(nm)};
}
function _bdSeedAt(s){ var k=0; for(var i=0;i<screens.length;i++){ var x=screens[i]; if(!x) continue; if(x.id===s.id) return k; if(!_bdIs(x)) k++; } return -1; }
/* the rows of one I/O Patch page that are ITS OWN (see 2); gone[name] = their places among the rows of that name */
function _bdIoMine(pg,pi,own,gone){
  var rows=Array.isArray(pg.dests)?pg.dests:[], out=[];
  Object.keys(own).forEach(function(nm){
    var o=own[nm], hit=rows.filter(function(r){ return r&&String(r.name||'').trim().toLowerCase()===nm&&(r.fromShow===true||(pi===0&&r.fromShow===undefined)); });
    var drop=hit.length-o.left; if(drop<=0) return;
    var at=Math.max(0,Math.min(o.k,hit.length-drop)); gone[nm]=[];
    for(var j=at;j<at+drop;j++){ out.push(hit[j]); gone[nm].push(j); }
  });
  return out;
}
/* (C) the show output an I/O Patch name box renames: a destination, AUX / DSM, multiviewer or I/O-only card, or an Advanced
   page-1 row that mirrors one (a row made by hand and pages 2 and up are the page's own list: not checked) */
function _kzOutOf(kind,id){
  var L=_kzOutLists(), f=function(a){ for(var i=0;i<a.length;i++){ if(a[i]&&a[i].id===id) return a[i]; } return null; };
  if(kind==='dest') return f(L.scr); if(kind==='aux') return f(L.aux); if(kind==='mv') return f(L.mv); if(kind==='iodest') return f(L.io);
  if(kind==='adv-dst'||kind==='adv-mv'){ var p0=_ioP1Page(); if(!p0||_ioAdvPage()!==p0) return null; var r=_ioAdvRow(kind,id), it=r?_ioP1Map(p0).get(r):null; return (it&&it.o)?it.o:null; }
  return null;
}
/* (A) the rows of an Advanced page that mirror a show AUX / DSM output: on page 1 only */
function _kzAdvAuxRows(pg){
  var set=new Set(), p0=_ioP1Page(); if(!pg||!p0||pg!==p0) return set;
  _ioP1Map(p0).forEach(function(it,r){ if(it&&it.t==='aux') set.add(r); });
  return set;
}
function _kzAdvRowsFor(allKind,rows){   /* D0: the destination rows, A0: the AUX / DSM rows (the Destinations table holds both) */
  if(allKind!=='advdst-all'&&allKind!=='advaux-all') return rows;
  var aux=_kzAdvAuxRows(_ioAdvPage());
  return rows.filter(function(r){ return aux.has(r)===(allKind==='advaux-all'); });
}
/* (B) the show's items in the order of page 1's fingerprint: [sources, screens, AUX / DSM, I/O-only, multiviewers] */
function _kzFpItems(){
  var L=_kzOutLists();
  return [_sysDiscoverSources(), L.scr.filter(function(o){ return o&&!_bdIs(o); }), L.aux.filter(Boolean), L.io.filter(Boolean), L.mv.filter(Boolean)];
}
/* (B) true when the two fingerprints differ ONLY in the Type (and its custom name) of items page 1 follows */
function _kzTypeOnly(was,now){
  if(!was||!now||was===now) return false;
  var A,B; try{ A=JSON.parse(was); B=JSON.parse(now); }catch(e){ return false; }
  if(!Array.isArray(A)||!Array.isArray(B)||A.length!==5||B.length!==5) return false;
  var items=null, fol=null, diff=false;
  for(var L=0;L<5;L++){
    var a=A[L], b=B[L]; if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) return false;
    for(var i=0;i<a.length;i++){
      var x=a[i], y=b[i]; if(!Array.isArray(x)||!Array.isArray(y)||x.length!==y.length) return false;
      for(var k=0;k<x.length;k++){
        if(JSON.stringify(x[k])===JSON.stringify(y[k])) continue;
        if(k!==2&&k!==3) return false;   /* a name, a connector, a size or a resolution: a real change */
        if(!fol){ items=_kzFpItems(); fol=new Set(); _ioP1Map(_ioP1Page()).forEach(function(it){ fol.add(it.t==='src'?'src:'+_kzLow(it.name):it.o); }); }
        var o=items[L]?items[L][i]:null; if(o==null) return false;
        if(!fol.has(L===0?'src:'+_kzLow(o):o)) return false;   /* an item page 1 does not follow: asked as before */
        diff=true;
      }
    }
  }
  return diff;
}
/* the writes of a refresh pick, without a redraw (a Set for all row pushes its own undo step first) */
/* 16kz-fix (J R4): a source page 1 made (its fromAdv twin) follows its page-1 row (16ji); a refresh rate set on that source
   itself (the phone's card) is written on the row too, in the same edit, so the next Advanced draw keeps it */
function _kxSrcRowRf(name,v){
  const e=(typeof _sysGetSourceMeta==='function')?_sysGetSourceMeta(name):null; if(!e||!e.fromAdv) return;
  const pg=_ioP1Page(); if(!pg) return; const nm=String(name||'').trim().toLowerCase(); if(!nm) return;
  (pg.sources||[]).forEach(function(r){ if(r&&r.gone!==true&&String(r.name||'').trim().toLowerCase()===nm) r.refresh=v; });
}
function _ioAdvBlank(kind){ const r={ id:'ia'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), name:'', connectorType:'', customType:'', resolution:'', notes:'' }; if(kind==='src') r.type=''; else r.deviceType=''; return r; }
// 16ho: every page starts with the Set-for-all row (rendered) plus one blank row in Sources and Destinations; the
// Multiviewers table starts empty, it's there when a show needs it.
/* unsaved-16ks3: ONE shape for every page (same keys, same order), whoever builds it: a fresh page (launch, New, a show
   file with no I/O Patch Advanced block), a copied page, and a page coming back from a file, a draft, Undo or Redo
   (_ioAdvNorm). A fresh page used to lack seed / seedAsked while Undo and Redo added them, so "edit, Undo" on such a
   show never read as the saved show again. */
function _ioAdvPageShape(n,p){
  p=(p&&typeof p==='object')?p:{};
  return { id:'p'+n, uid:(typeof p.uid==='string'&&p.uid)?p.uid:uid(), name:(typeof p.name==='string'&&p.name.trim())?p.name.trim().slice(0,32):('Page '+n), seed:(typeof p.seed==='string')?p.seed:'', seedAsked:(typeof p.seedAsked==='string')?p.seedAsked:'', sources:Array.isArray(p.sources)?p.sources:[_ioAdvBlank('src')], dests:Array.isArray(p.dests)?p.dests:[_ioAdvBlank('dst')], mvs:Array.isArray(p.mvs)?p.mvs:[] };
}
function _ioAdvNewPage(n){ return _ioAdvPageShape(n,null); }   /* 16ja: uid survives renumbering */
function _ioAdvDefault(){ return { view:'simple', page:0, pages:[1,2,3].map(_ioAdvNewPage) }; }
function _ioAdvNorm(o){
  const d=_ioAdvDefault(); if(!o||typeof o!=='object') return d;
  const src=Array.isArray(o.pages)?o.pages:[]; const n=Math.min(_IO_ADV_MAX_PAGES, Math.max(3, src.length));
  const out={ view:(o.view==='advanced')?'advanced':'simple', page:0, pages:[] };
  for(let i=0;i<n;i++){ const p=(src[i]&&typeof src[i]==='object')?src[i]:{}; out.pages.push(_ioAdvPageShape(i+1,p)); }
  out.page=Math.min(out.pages.length-1, Math.max(0, parseInt(o.page)||0));
  return out;
}
function _ioAdvRowUsed(r){ return !!(r&&((r.name||'').trim()||r.connectorType||r.type||r.deviceType||r.customType||r.resolution||r.refresh||(r.notes||'').trim())); }   /* 16kz-refresh: a rate alone uses a row */
function _ioAdvPageUsed(pg){ return !!pg&&[].concat(pg.sources||[],pg.dests||[],pg.mvs||[]).some(_ioAdvRowUsed); }
// 16ho: the last page is always a spare — once it's used, the next one appears (up to 25)
function _ioAdvEnsurePages(){ const ps=ioAdvanced.pages; if(ps.length>=3&&!(ps.length<_IO_ADV_MAX_PAGES&&_ioAdvPageUsed(ps[ps.length-1]))) return; _lbNotAChange(_ioAdvEnsurePagesNow); }   /* unsaved-16kr2: the spare page is added by the draw */
function _ioAdvEnsurePagesNow(){ const ps=ioAdvanced.pages; while(ps.length<3) ps.push(_ioAdvNewPage(ps.length+1)); while(ps.length<_IO_ADV_MAX_PAGES && _ioAdvPageUsed(ps[ps.length-1])) ps.push(_ioAdvNewPage(ps.length+1)); }
function _ioAdvPage(){ return ioAdvanced.pages[ioAdvanced.page]||ioAdvanced.pages[0]; }
// 16iw (Omar): Advanced opens on the show — page 1 takes the show name and the Simple patch (every discovered source,
// destination, AUX, I/O destination and multiviewer with its connector, type, resolution and notes). Only an EMPTY
// page 1 is seeded; a later change on the Simple side offers a rebuild, asked once per change (same as Wire).
function _ioSimpleFingerprint(){
  const dev=o=>[o.name||'',o.connectorType||'',o.deviceType||'',o.customType||'',o.w||'',o.h||'',o.resolution||''];
  const src=_sysIoSources().map(function(nm){ const m=_sysGetSourceMeta(nm)||{}; return [nm,m.connectorType||'',m.type||'',m.customType||'',m.resolution||'']; });   /* 16lo-delwin: what the patch shows */   /* 16lc-vpfinish (D9). 16lc-vpcards-fix (E2): the number order (an older show keeps the order it was fingerprinted in: its numbers are kept as it opens) */
  const d=(typeof screens!=='undefined'?screens:[]).filter(function(o){ return o&&!_bdIs(o)&&!_outIoOff(o); }).map(dev);
  const a=(typeof dsms!=='undefined'?dsms:[]).filter(function(o){ return !!o&&!_outIoOff(o); }).map(dev);
  const io=(typeof ioDests!=='undefined'?ioDests:[]).filter(Boolean).map(dev);
  const mv=(typeof multiviewers!=='undefined'?multiviewers:[]).filter(Boolean).map(dev);
  return JSON.stringify([src,d,a,io,mv]);
}
function _ioAdvRowFrom(kind,o,name,res){ const r=_ioAdvBlank(kind); r.name=name||''; r.connectorType=o.connectorType||''; r.customType=o.customType||''; r.resolution=res||''; r.notes=o.notes||''; if(kind==='src') r.type=o.type||''; else r.deviceType=o.deviceType||''; if(o.refresh) r.refresh=o.refresh; return r; }   /* 16kz-refresh: page 1 is built with the item's rate */
function _ioAdvSeedFromSimple(noUndo){
  _ioAdvEnsurePages();
  const p0=ioAdvanced.pages[0]; if(!p0) return false;
  const nm=showInfo('name').trim().slice(0,32);
  if(nm && /^page\s*1$/i.test(p0.name||'')) p0.name=nm;
  if(_ioAdvPageUsed(p0)) return false;
  const names=_sysIoSources(); const scr=(typeof screens!=='undefined'?screens:[]).filter(function(o){ return o&&!_bdIs(o)&&!_outIoOff(o); }); const ax=(typeof dsms!=='undefined'?dsms:[]).filter(function(o){ return !!o&&!_outIoOff(o); });   /* 16lo-delwin */ const io=(typeof ioDests!=='undefined'?ioDests:[]).filter(Boolean); const mvs=(typeof multiviewers!=='undefined'?multiviewers:[]).filter(Boolean);
  if(!names.length && !scr.length && !ax.length && !io.length) return false;
  if(!noUndo && typeof pushUndo==='function') pushUndo();
  p0.seed=_ioSimpleFingerprint(); p0.seedAsked='';
  const res=function(o){ return (o.w&&o.h)?(o.w+'x'+o.h):(o.resolution||''); };
  p0.sources=names.map(function(n){ const m=_sysGetSourceMeta(n)||{}; return _ioAdvRowFrom('src',m,n,m.resolution||''); });
  p0.dests=scr.concat(ax,io).map(function(o){ return _ioAdvRowFrom('dst',o,o.name||'',res(o)); });
  p0.mvs=mvs.map(function(m){ return _ioAdvRowFrom('dst',m,m.name||'',m.resolution||''); });
  _ioAdvMarkShowRows(p0);   /* ghost-rows (16kt): every row copied from the show is marked; the automatic B rows added below are not */
  if(!p0.sources.length) p0.sources=[_ioAdvBlank('src')]; if(!p0.dests.length) p0.dests=[_ioAdvBlank('dst')];
  _ioAdvEnsureAutoPairs(p0);   // 16jh: an A without its B gets one
  _ioBkAutoPair(p0);   // 16ix: PBP A / PBP B style names pair on their own
  _ioAdvEnsurePages();
  _isDirty=true; lbSay('show whether it is saved'); if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  return true;
}
function _ioAdvArr(pg,kind){ if(!pg.mvs) pg.mvs=[]; return (kind==='adv-src'||kind==='src')?pg.sources:(kind==='adv-mv'||kind==='mv')?pg.mvs:pg.dests; }
function _ioAdvRow(kind,id){ const arr=_ioAdvArr(_ioAdvPage(),kind); return arr.find(function(x){ return x&&x.id===id; })||null; }
// 16ji (Omar): Advanced page 1 IS the show. A source or destination added there comes back to Simple as an I/O-only
// row (so Wire sees it too); rows page 1 created keep following page 1 (cable, type, resolution, notes, its primary).
function _ioAdvSyncPage1ToSimple(pg){
  if(!pg||!ioAdvanced||!Array.isArray(ioAdvanced.pages)||ioAdvanced.pages.indexOf(pg)!==0) return false;
  if(typeof sources==='undefined'||!Array.isArray(sources)) return false;
  let changed=false; const scan=_ioAdvScanShowRows(pg);   /* ghost-rows (16kt): the copied rows whose item left the show, and the unflagged rows of an older file to mark */
  const lower=new Set(_sysDiscoverSources().map(function(n){ return String(n).toLowerCase(); }));
  (pg.sources||[]).forEach(function(r){
    const nm=String((r&&r.name)||'').trim(); if(!nm) return;
    const prim=_ioBkPrimaryOf(pg.sources,r); const pairOf=prim?String(prim.name||'').trim():'';
    let s=sources.find(function(x){ return x&&x.name&&String(x.name).toLowerCase()===nm.toLowerCase(); });
    if(!s){
      if(lower.has(nm.toLowerCase())) return;   // a preset-side source by that name already exists
      if(scan.gone.indexOf(r)>=0) return;   /* ghost-rows: its source left the show, no I/O-only twin */
      s=_srcBorn({ name:nm, ioOnly:true, fromAdv:true }); lower.add(nm.toLowerCase()); changed=true;
    }
    if(!s.fromAdv) return;
    const patch={ connectorType:r.connectorType||'', resolution:r.resolution||'', notes:r.notes||'', type:r.type||'', customType:r.customType||'', refresh:r.refresh||'' };   /* 16kz-fix (R4): its refresh rate too: the source's own, in the Excel, the Simple card's red pill and the phone */
    const _bgsR0=s.resolution||''; Object.keys(patch).forEach(function(k){ if((s[k]||'')!==patch[k]){ s[k]=patch[k]; changed=true; } }); if((s.resolution||'')!==_bgsR0&&typeof _bgsResFollow==='function') _bgsResFollow(s.name);   /* 16li-fix (A4) */
    if(pairOf){ if(s.pairOf!==pairOf){ s.pairOf=pairOf; changed=true; } } else if(s.pairOf){ delete s.pairOf; changed=true; }
  });
  if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)){
    const have=new Set([].concat((typeof screens!=='undefined'?screens:[]),(typeof dsms!=='undefined'?dsms:[]),ioDests,(typeof multiviewers!=='undefined'?multiviewers:[])).filter(Boolean).map(function(o){ return String(o.name||'').trim().toLowerCase(); }));
    (pg.dests||[]).concat(pg.mvs||[]).forEach(function(r){
      const nm=String((r&&r.name)||'').trim(); if(!nm||have.has(nm.toLowerCase())) return;
      if(scan.gone.indexOf(r)>=0) return;   /* ghost-rows: its destination, AUX or multiviewer left the show, no I/O-only twin */
      const wh=/^(\d+)\s*[x×]\s*(\d+)$/i.exec(r.resolution||'');
      ioDests.push({ id:uid(), name:nm, connectorType:r.connectorType||'', deviceType:r.deviceType||'', customType:r.customType||'', w:wh?parseInt(wh[1],10):1920, h:wh?parseInt(wh[2],10):1080, notes:r.notes||'', fromAdv:true });
      have.add(nm.toLowerCase()); changed=true;
    });
    /* excel-tab-fix (16kt): a twin page 1 created keeps FOLLOWING its page-1 row (cable, type, resolution, notes), as the
       source twins above do. Until now it was made once and never touched again, so the Video I-O tab and the page-1
       tab of one workbook disagreed. In this build the setters keep the two sides equal and the draw finds nothing to
       write; a show saved by an older build catches up here (_ioAdvTwinDiff: a blank side takes the other side's value,
       page 1 wins where both are set). A draw-time write in the same _lbNotAChange form: a look records no undo step
       (the open gesture's "before" picture moves along, _ioAdvNetRebase), a real page-1 edit keeps its own. */
    if(_ioAdvTwinApply(_ioAdvTwinTodo(pg))) changed=true;
  }
  if(_ioAdvApplyScan(pg,scan)) changed=true;   /* ghost-rows (16kt): marks and gone flags written (usually already by _ioAdvFollowShow), the open gesture kept out of it */
  if(changed){ if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }   /* unsaved-16kr2: no hard unsaved flag, the helper around the call compares exactly */
  return changed;
}
// A page-1 row deleted on the Advanced side takes its Simple twin with it (only rows page 1 created).
function _ioAdvUnsyncRow(kind,r){
  const nm=String((r&&r.name)||'').trim().toLowerCase(); if(!nm) return;
  if(kind==='adv-src'&&typeof sources!=='undefined'&&Array.isArray(sources)){ for(let i=sources.length-1;i>=0;i--){ const x=sources[i]; if(x&&x.fromAdv&&x.ioOnly&&String(x.name||'').toLowerCase()===nm) sources.splice(i,1); } }
  if((kind==='adv-dst'||kind==='adv-mv')&&typeof ioDests!=='undefined'&&Array.isArray(ioDests)){ for(let i=ioDests.length-1;i>=0;i--){ const d=ioDests[i]; if(d&&d.fromAdv&&String(d.name||'').toLowerCase()===nm) ioDests.splice(i,1); } }
}
// 16jf (Omar): copy a patch page — every row again on a fresh page named "<name> copy" (new uid, so a Wire
// patch tile stays bound to the original). The spare page at the end takes the copy.
function _ioCopyPage(i){
  const ps=ioAdvanced.pages; const src=ps[i]; if(!src||!_ioAdvPageUsed(src)) return;
  let idx=ps.length-1;
  if(_ioAdvPageUsed(ps[idx])){
    if(ps.length>=_IO_ADV_MAX_PAGES){ lbSay('tell the user',{ variant:'warning', title:'Page limit', message:'The patch holds '+_IO_ADV_MAX_PAGES+' pages. Close one to copy another.' }); return; }
    idx=-1;
  }
  if(typeof pushUndo==='function') pushUndo();
  const cp=_ioAdvPageShape(0,JSON.parse(JSON.stringify(src))); cp.uid=uid(); cp.name=((src.name||'Page')+' copy').slice(0,32); cp.seed=''; cp.seedAsked=''; _ioAdvStripGone(cp);   /* unsaved-16ks3: the copy keeps the one page shape (it was never built from Simple, so both notes are blank, not missing) */
  if(idx<0){ ps.push(cp); idx=ps.length-1; } else ps[idx]=cp;
  ps.forEach(function(x,k){ x.id='p'+(k+1); });
  _ioAdvEnsurePages(); ioAdvanced.page=idx; lbSay('an I/O page was copied');
  _isDirty=true; lbSay('show whether it is saved'); if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw the I/O Patch now');
}
function _ioAdvSetCount(kind, n){
  n=Math.max(0, Math.min(999, n|0));
  const arr=_ioAdvArr(_ioAdvPage(), kind);
  if(n===arr.length){ lbSay('draw the I/O Patch now'); return; }
  if(typeof pushUndo==='function') pushUndo();
  while(arr.length<n) arr.push(_ioAdvBlank(kind));
  while(arr.length>n && !_ioAdvRowUsed(arr[arr.length-1])) arr.pop();   // trims only blank rows from the end
  _isDirty=true; lbSay('show whether it is saved');
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw the I/O Patch now');
}
/* page 1 of the I/O Patch's Advanced view is the show: a row that stands for a show source / destination / AUX shows that item's number
   (S / D / A), in the page, its backup window and its sheet of the I/O Excel; other rows and pages 2 and up keep their own row numbers */
function _lbnRowNo(pg,kind,r){
  if(_lbnOff()) return null;   /* 16lc-vpcards-fix4 (H1): page 1's rows, its backup window and its Excel sheet keep their own row numbers, as in the v0.8.2 candidate */
  if(!r||r.gone===true||!pg||typeof _ioP1Page!=='function'||_ioP1Page()!==pg) return null;
  const nm=String(r.name||'').trim(); if(!nm) return null;
  if(kind==='src'){
    const m=_lbnSrcMap(); let n=m.get(nm)||0;
    if(!n){ const lo=nm.toLowerCase(); m.forEach(function(v,x){ if(!n&&String(x).trim().toLowerCase()===lo) n=v; }); }
    return n?{t:'S',n:n}:null;
  }
  const it=_ioP1Map(pg).get(r); if(!it||!it.o) return null;
  if(it.t==='dest'){ const n=_bdNo(it.o); return n?{t:'D',n:n}:null; }
  if(it.t==='aux'){ const n=_lbnOutNo('aux',it.o); return n?{t:'A',n:n}:null; }
  return null;
}
function _lbnRowLab(pg,kind,r,dflt){ const x=_lbnRowNo(pg,kind,r); return x?(x.t+x.n):dflt; }
function _lbnRowSlot(pg,kind,r,dflt){ const x=_lbnRowNo(pg,kind,r); return x?({S:'Source ',D:'Destination ',A:'AUX '}[x.t]+x.n):dflt; }
/* Advanced page 1 is the show: a row there follows a rename or a delete made on the Simple side, so the old name
   does not come back as an I/O-only row the next time Advanced is opened. Pages 2 and up stand alone. */
/* ghost-rows (16kt, decision 31): page 1 is the show. A row page 1 COPIED from the show carries fromShow:true (saved in
   the file with the row); a row typed by hand on page 1 has no flag. A copied row whose source, destination, AUX or
   multiviewer is not in the show (deleted or no longer used in Video Presets) is marked gone:true (saved with the row)
   and STAYS on page 1 with its connector, type, resolution and notes: drawn dimmed with a "not in the show" tag
   (_ioAdvGoneRow), never an I/O-only twin in Simple (_ioAdvSyncPage1ToSimple skips it), left out of the page-1 sheet
   of the I/O Excel (_ioAdvRowPrints) and of a page copy (_ioAdvStripGone), no automatic B for it. The mark clears by
   itself when an item of that name is back in the show. Only "Rebuild from Simple" and the row's own trash remove a
   gone row. A rename made in Video Presets (the Advanced layer panel's Source box), I/O Patch Simple or Wire renames
   the row instead (_ioAdvRenameTwin), so a rename is never a row that left. Files from older builds have no flag: an
   unflagged row whose name is a show item's own (not the twin page 1 itself made) is marked on that draw. A copied row
   renamed by hand drops both flags (_sysSetMetaNow). The scan runs on EVERY I/O Patch draw, whatever view or page tab
   is open (_ioAdvFollowShow, in front of the view branch of _sysRender), and once more in the I/O Excel export. None of
   these writes is an edit or an undo step (see _ioAdvNetRebase). */
function _ioAdvMarkShowRows(pg){
  [].concat(pg.sources||[],pg.dests||[],pg.mvs||[]).forEach(function(r){ if(r&&String(r.name||'').trim()) r.fromShow=true; });
}
function _ioAdvScanShowRows(pg){
  /* gone: every copied row whose item is not in the show, marked already or not (the twin loops skip them all);
     back: rows marked gone whose item is in the show again; mark: unflagged rows of an older file; writes: what would change */
  const out={ gone:[], back:[], mark:[], writes:0 }; if(!pg) return out;
  const low=function(list,key){ return new Set((list||[]).filter(Boolean).map(function(o){ return String((key?o[key]:o)||'').trim().toLowerCase(); })); };
  const srcArr=(typeof sources!=='undefined'&&Array.isArray(sources))?sources:[];
  const scr=(typeof screens!=='undefined'?screens:[]), ax=(typeof dsms!=='undefined'?dsms:[]), io=(typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests:[], mv=(typeof multiviewers!=='undefined'?multiviewers:[]);
  const src=low(_sysIoSources()), srcTwin=low(srcArr.filter(function(s){ return s&&s.fromAdv; }),'name');   /* 16lo-delwin */
  const dst=low([].concat(_bdNoBd(scr).filter(function(o){ return !_outIoOff(o); }),ax.filter(function(o){ return !_outIoOff(o); }),io,mv),'name'), dstTwin=low(io.filter(function(d){ return d&&d.fromAdv; }),'name');
  const scan=function(rows,have,twin){ (rows||[]).forEach(function(r){
    const nm=String((r&&r.name)||'').trim().toLowerCase(); if(!nm) return;
    if(r.fromShow===true){ if(!have.has(nm)){ out.gone.push(r); if(r.gone!==true) out.writes++; } else if(r.gone===true){ out.back.push(r); out.writes++; } }
    else { if(r.gone===true){ out.back.push(r); out.writes++; } if(r.fromShow===undefined&&have.has(nm)&&!twin.has(nm)){ out.mark.push(r); out.writes++; } }
  }); };
  scan(pg.sources,src,srcTwin); scan(pg.dests,dst,dstTwin); scan(pg.mvs,dst,dstTwin);
  return out;
}
function _ioAdvRowPrints(r){ return !!r&&r.gone!==true; }
function _ioAdvStripGone(pg){
  ['sources','dests','mvs'].forEach(function(k){ const rows=pg&&pg[k]; if(!Array.isArray(rows)) return;
    for(let i=rows.length-1;i>=0;i--){ const r=rows[i]; if(!r||r.gone!==true) continue; _ioBkForget(rows,r.id); rows.forEach(function(x){ if(x&&x.autoB===r.id) delete x.autoB; }); rows.splice(i,1); }   /* 16lp-backups */
  });
}
function _ioAdvApplyScan(pg,scan){
  if(!scan||!scan.writes) return false;
  const pre=(typeof _snapshot==='function')?_snapshot():null;
  scan.mark.forEach(function(r){ r.fromShow=true; });
  scan.gone.forEach(function(r){ if(r.gone!==true) r.gone=true; });
  scan.back.forEach(function(r){ delete r.gone; });
  _ioAdvNetRebase(pre);
  return true;
}
/* Every I/O Patch draw's pass, and the I/O Excel export's: only when there is something to write (the usual draw
   costs one scan and no JSON). */
function _ioAdvFollowShow(){
  const pg=(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages[0]:null; if(!pg) return false;
  const scan=_ioAdvScanShowRows(pg); if(!scan.writes) return _ioP1Follow(pg);   /* 16ky-r3 (F): page 1 shows the show's own Type and note */
  _lbNotAChange(function(){ _ioAdvApplyScan(pg,scan); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }, function(){ return ioAdvanced; }, function(v){ ioAdvanced=v; });
  _ioP1Follow(pg);   /* 16ky-r3 (F) */
  return true;
}
/* ══ 16ky-r3 (Omar 2026-09-27 ~21:40, "Yes, page 1 sets it"): on I/O Patch Advanced PAGE 1 the Type and the note of a row
   that mirrors a SHOW item (a source, a destination, an AUX / DSM, an I/O-only destination, a multiviewer) ARE that item's
   own. A Type or a note typed, picked, cleared (— Clear —, Reset) or set by page 1's Set for all writes the item's own value
   in the same undo step (_ioP1ToShow), so the Look Book, both Excel tabs, the phone's I/O cards and the Video Presets
   Notes column show it. Every I/O Patch draw and the I/O Excel export give page 1 the show's own value (_ioP1Follow, after
   the ghost-rows pass of _ioAdvFollowShow; a draw's own write, not an edit), so a Type or note changed elsewhere (the phone's
   I/O cards, the Video Presets Notes column) shows on page 1 and, where an older file has the two apart, the show's own
   value wins. A row mirrors an item when page 1 copied it from the show (fromShow, not gone) and it holds the item's own
   place among the rows of its name (screens, AUX / DSM, I/O destinations: the order page 1 is built in, 16kx-r2fix's rule).
   Rows typed by hand on page 1 keep the 16kt twin rules; pages 2 and up are their own lists. (I) the Type menu of a page-1
   row that mirrors a real screen offers Backdrop (_ioP1Screen, _bdTypeOpts) and converts it the 16kx way (_bdAskMake). ══ */
function _ioP1Fields(it){ return (it&&it.t==='src')?['type','customType','notes','refresh']:['deviceType','customType','notes','refresh']; }   /* 16kz-refresh (R4): the refresh rate is the item's own too */
function _ioP1Page(){ return (typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?(ioAdvanced.pages[0]||null):null; }
function _ioP1Map(pg){
  const m=new Map(); if(!pg) return m;
  const low=function(x){ return String((x&&x.name)||'').trim().toLowerCase(); }, put=function(o,k,it){ if(k) (o[k]=o[k]||[]).push(it); };
  const src={}, dst={}, mv={};
  _sysDiscoverSources().forEach(function(n){ const k=String(n||'').trim().toLowerCase(); if(!k||src[k]) return; const e=_sysGetSourceMeta(n)||{}; src[k]=e.fromAdv?[]:[{t:'src',name:n}]; });   /* a source page 1 made keeps its twin rule */
  (typeof screens!=='undefined'&&Array.isArray(screens)?screens:[]).forEach(function(s){ if(s&&!_bdIs(s)) put(dst,low(s),{t:'dest',o:s}); });
  (typeof dsms!=='undefined'&&Array.isArray(dsms)?dsms:[]).forEach(function(d){ if(d) put(dst,low(d),{t:'aux',o:d}); });
  (typeof ioDests!=='undefined'&&Array.isArray(ioDests)?ioDests:[]).forEach(function(d){ if(d&&!d.fromAdv) put(dst,low(d),{t:'iodest',o:d}); });
  (typeof multiviewers!=='undefined'&&Array.isArray(multiviewers)?multiviewers:[]).forEach(function(x){ if(x) put(mv,low(x),{t:'mv',o:x}); });
  const walk=function(rows,have,twins){ const seen={}; (rows||[]).forEach(function(r){
    if(!r||r.fromShow!==true||r.gone===true) return; const k=low(r); if(!k) return; const i=seen[k]||0; seen[k]=i+1;
    if(twins&&_ioAdvTwinOf(r)) return; const it=(have[k]||[])[i]; if(it) m.set(r,it); }); };
  walk(pg.sources,src,false); walk(pg.dests,dst,true); walk(pg.mvs,mv,true);
  return m;
}
/* page 1 -> the item: the row's own field(s), written with the edit (same undo step); page 1's "asked" note moves along */
function _ioP1ToShow(r,fields){
  const it=r?_ioP1Map(_ioP1Page()).get(r):null; if(!it) return false;
  const cur=(it.t==='src')?(_sysGetSourceMeta(it.name)||{}):it.o;
  const fs=(fields||[]).filter(function(f){ return _ioP1Fields(it).indexOf(f)>=0&&String(cur[f]==null?'':cur[f])!==String(r[f]==null?'':r[f]); }); if(!fs.length) return false;   /* only what changes: an unchanged value never creates a sources[] entry */
  _ioAdvTwinWrite(function(){
    if(it.t==='src'){ const p={}; fs.forEach(function(f){ p[f]=(r[f]==null)?'':r[f]; }); _sysSetSourceMeta(it.name,p); }
    else fs.forEach(function(f){ it.o[f]=(r[f]==null)?'':r[f]; });
  });
  if(it.t==='dest'&&fs.indexOf('notes')>=0) lbSay('draw the table now');   /* the Video Presets table's Notes column reads it */
  return true;
}
/* the item -> page 1: what the draw writes (the show's own value wins) */
function _ioP1Todo(pg){
  const out=[]; _ioP1Map(pg).forEach(function(it,r){ const o=(it.t==='src')?(_sysGetSourceMeta(it.name)||{}):it.o;
    _ioP1Fields(it).forEach(function(f){ const v=(o[f]==null)?'':String(o[f]); if(((r[f]==null)?'':String(r[f]))!==v) out.push([r,f,v]); }); });
  return out;
}
function _ioP1Follow(pg){
  const todo=_ioP1Todo(pg); if(!todo.length) return false;
  _lbNotAChange(function(){ const pre=(typeof _snapshot==='function')?_snapshot():null; todo.forEach(function(x){ x[0][x[1]]=x[2]; }); if(pre) _ioAdvNetRebase(pre); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }, function(){ return ioAdvanced; }, function(v){ ioAdvanced=v; });
  return true;
}
/* (I) the real screen a page-1 destination row on the open page mirrors, else null (AUX / DSM, I/O-only, hand-added, pages 2+) */
function _ioP1Screen(id){
  const p0=_ioP1Page(); if(!p0||_ioAdvPage()!==p0) return null;
  const r=_ioAdvRow('adv-dst',id), it=r?_ioP1Map(p0).get(r):null;
  return (it&&it.t==='dest'&&!_bdIs(it.o))?it.o:null;
}
function _ioAdvTwinRows(kind){
  const pg=(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages[0]:null; if(!pg) return [];
  if(kind==='mv') return [pg.mvs||[]];   /* three-fixes fix: a rename follows its own kind: a multiviewer's twin is a page-1 mv row, */
  if(kind==='dest') return [pg.dests||[]];   /* a destination's / AUX's / I/O-only destination's twin a page-1 dest row; 'dst' (both) stays for the Delete paths, which key by the deleted entity's own name */
  return (kind==='src')?[pg.sources||[]]:[pg.dests||[],pg.mvs||[]];
}
/* excel-tab-fix (16kt, after the attack on decision 32): an I/O-only destination that page 1 created (its fromAdv twin
   in ioDests) follows its page-1 row BOTH ways, the way its name already does (_ioAdvRenameTwin / _sysIoDestRename).
   Page 1 -> twin: the Advanced row setter writes the twin's field WITH the edit (_ioAdvTwinFollowRow; the Notes box and
   the Custom type box commit without a redraw, so a draw alone would leave the twin one edit behind). Twin -> page 1:
   the I/O-only row's Simple setters (pill, type, custom type, note, resolution, Reset, Set for all) write the page-1 row
   as part of the SAME edit, same undo step (_ioAdvFollowTwinDest). The Advanced draw (_ioAdvSyncPage1ToSimple) then
   finds the two sides equal; where a show saved by an older build still has them apart, the draw brings them together
   (_ioAdvTwinDiff): a blank side takes the other side's value, page 1 wins where both are set, so a look never blanks
   a field the user set on either side. A write page 1 makes to Simple through its twin is page 1 keeping Simple in
   step, not a "Simple changed since page 1 was built" to ask about (_ioAdvTwinWrite). */
function _ioAdvTwinOf(r){
  if(!r||typeof ioDests==='undefined'||!Array.isArray(ioDests)) return null;
  if(!_ioAdvTwinRows('dst').some(function(rows){ return rows.indexOf(r)>=0; })) return null;   /* a page-1 row only */
  const nm=String(r.name||'').trim().toLowerCase(); if(!nm) return null;
  return ioDests.find(function(x){ return x&&x.fromAdv&&String(x.name||'').trim().toLowerCase()===nm; })||null;
}
function _ioAdvTwinFollowRow(r,field){
  const d=_ioAdvTwinOf(r); if(!d) return false;
  if(field==='resolution'){ const wh=_ioAdvTwinWH(r.resolution); d.w=wh?wh[0]:1920; d.h=wh?wh[1]:1080; return true; }
  if(field==='connectorType'||field==='deviceType'||field==='customType'||field==='notes'||field==='refresh'){ d[field]=r[field]||''; return true; }   /* 16kz-refresh */
  return false;
}
function _ioAdvFollowTwinDest(d,fields){
  if(!d||!d.fromAdv||!Array.isArray(fields)||!fields.length) return false;
  const nm=String(d.name||'').trim().toLowerCase(); if(!nm) return false; let hit=false;
  _ioAdvTwinRows('dst').forEach(function(rows){ rows.forEach(function(r){
    if(!r||String(r.name||'').trim().toLowerCase()!==nm) return;
    fields.forEach(function(k){ if(k==='resolution') r.resolution=_ioAdvTwinRes(d); else r[k]=d[k]||''; });
    hit=true;
  }); });
  return hit;
}
function _ioAdvTwinDiff(r,d){
  const w=[]; const pc=r.connectorType||'', tc=d.connectorType||'';
  if(pc!==tc&&(!pc||!tc)) w.push(pc?[d,'connectorType',pc]:[r,'connectorType',tc]);   /* 16kt-merge: blanks are filled; two different values set on purpose are left to the user */
  const pt=r.deviceType||'', pct=r.customType||'', tt=d.deviceType||'', tct=d.customType||'';
  if((pt!==tt||pct!==tct)&&(!(pt||pct)||!(tt||tct))){
    const toTwin=!!pt||(!tt&&!!pct);   /* the type and its custom name travel as one: page 1 wins when it names a type */
    const from=toTwin?r:d, to=toTwin?d:r;
    ['deviceType','customType'].forEach(function(k){ if((to[k]||'')!==(from[k]||'')) w.push([to,k,from[k]||'']); });
  }
  const wh=_ioAdvTwinWH(r.resolution);
  if(wh){ if(((parseInt(d.w,10)||0)!==wh[0]||(parseInt(d.h,10)||0)!==wh[1])&&_ioAdvTwinRes(d)==='1920x1080') w.push([d,'w',wh[0]],[d,'h',wh[1]]); }
  else if(!String(r.resolution||'').trim()){ const tr=_ioAdvTwinRes(d); if(tr&&tr!=='1920x1080') w.push([r,'resolution',tr]); }   /* a blank page-1 resolution and the twin's 1920x1080 default are the same thing */
  { const pr=r.refresh||'', tr=d.refresh||''; if(pr!==tr&&(!pr||!tr)) w.push(pr?[d,'refresh',pr]:[r,'refresh',tr]); }   /* 16kz-refresh: the rate like the note */
  const pn=r.notes||'', tn=d.notes||'';
  if(pn!==tn&&(!pn||!tn)) w.push(pn?[d,'notes',pn]:[r,'notes',tn]);
  return w;
}
function _ioAdvTwinWrite(fn){
  const p0=(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages[0]:null;
  const before=(p0&&p0.seed&&typeof _ioSimpleFingerprint==='function')?_ioSimpleFingerprint():null;
  const out=fn();
  if(before!==null&&(before===p0.seed||before===p0.seedAsked)){ const now=_ioSimpleFingerprint(); if(now!==before) p0.seedAsked=now; }
  return out;
}
/* The draws' pass for a show saved by an older build (the two sides apart): what to write, and the write itself as a
   draw's own (the open gesture's "before" picture moves along, _ioAdvNetRebase). The Simple draw runs it like
   _ioAdvDropShowGhosts, so the IO rows are in step from the moment the I/O Patch opens, before any export or Advanced
   look; the Advanced draw runs it inside its own _lbNotAChange (_ioAdvSyncPage1ToSimple). The usual draw costs one
   scan and no JSON. */
function _ioAdvTwinTodo(pg){ const todo=[]; if(pg) (pg.dests||[]).concat(pg.mvs||[]).forEach(function(r){ const d=_ioAdvTwinOf(r); if(d) todo.push.apply(todo,_ioAdvTwinDiff(r,d)); }); return todo; }
function _ioAdvTwinApply(todo){
  if(!todo||!todo.length) return false;
  const pre=(typeof _snapshot==='function')?_snapshot():null;
  _ioAdvTwinWrite(function(){ todo.forEach(function(x){ x[0][x[1]]=x[2]; }); });
  if(pre&&typeof _ioAdvNetRebase==='function') _ioAdvNetRebase(pre);
  return true;
}
function _ioAdvTwinCatchUp(){
  const pg=(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages[0]:null; if(!pg) return false;
  const todo=_ioAdvTwinTodo(pg); if(!todo.length) return false;
  _lbNotAChange(function(){ _ioAdvTwinApply(todo); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }, function(){ return [ioAdvanced,ioDests]; }, function(v){ ioAdvanced=v[0]; ioDests=v[1]; });
  return true;
}
function _ioAdvRenameTwin(kind,oldName,newName){
  if(kind==='src'&&typeof _lbnMoveSrc==='function') _lbnMoveSrc(oldName,newName);   /* 16lc-vpcards-fix (E2): every rename of a source runs here; its number follows the name (a change of case too) */
  const o=String(oldName||'').trim().toLowerCase(), n=String(newName||'').trim(); if(!o||!n||o===n.toLowerCase()) return false;
  let hit=false;
  _ioAdvTwinRows(kind).forEach(function(rows){ rows.forEach(function(r){ if(r&&String(r.name||'').trim().toLowerCase()===o){ r.name=n; hit=true; } }); });
  return hit;
}
function _ioAdvDropTwin(kind,name){
  const o=String(name||'').trim().toLowerCase(); if(!o) return false; let hit=false;
  _ioAdvTwinRows(kind).forEach(function(rows){
    for(let i=rows.length-1;i>=0;i--){ const r=rows[i]; if(!r||String(r.name||'').trim().toLowerCase()!==o) continue;
      _ioBkForget(rows,r.id);   /* 16lp-backups */
      rows.splice(i,1); hit=true; }
  });
  return hit;
}
/* ── the pages of the I/O Patch > Advanced ── */
function _ioPageOpen(i){ ioAdvanced.page=i; }
/* Simple or Advanced: the switch is view and no Undo step; only what it builds the first time (page 1 = the show) is one (16ks, 16iw) */
function _ioViewSet(v){
  const was=_snapshot(); _lbKeepIfLooking(); ioAdvanced.view=v; if(v==='advanced'&&_ioAdvSeedFromSimple(true)) ioAdvanced.page=0;
  _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave(); pushUndoFrom(was);
}
function _ioPageName(i,name){ const pg=ioAdvanced.pages[i], nn=(name||'').trim().slice(0,32); if(pg&&nn&&nn!==pg.name){ pushUndo(); pg.name=nn; _wireAdvSyncPatchTitles(); _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave(); } }
/* a page leaves with its rows; the next one in front opens; a Wire tile tied to it unlocks (16ja) */
function _ioPageGone(i){
  const ps=ioAdvanced.pages; pushUndo(); ps.splice(i,1); let a=ioAdvanced.page; if(i<a) a=a-1; else if(i===a) a=Math.max(0,i-1);
  ps.forEach(function(x,k){ x.id='p'+(k+1); if(/^page\s*\d+$/i.test(x.name||'')) x.name='Page '+(k+1); });
  _ioAdvEnsurePages(); ioAdvanced.page=Math.min(a,ps.length-1); _wireAdvSyncPatchTitles(); _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave();
}
/* what a page needs before it is drawn: its automatic B rows, and page 1's names back in Simple and Wire. A follow-up of the drawing, not an edit */
function _ioAdvReady(pg){
  _lbNotAChange(function(){ if(_ioAdvEnsureAutoPairs(pg)) scheduleAutoSave(); _ioAdvSyncPage1ToSimple(pg); },function(){ return [ioAdvanced,_srcIoAll(),ioDests]; },function(v){ ioAdvanced=v[0]; _srcIoAllBack(v[1]); ioDests=v[2]; });
}
function _ioAdvAsked(now){ _lbNotAChange(function(){ ioAdvanced.pages[0].seedAsked=now; }); }   /* the question "Simple changed" is asked once per change */
function _ioPage1Again(){ const p=ioAdvanced.pages[0]; pushUndo(); p.sources=[]; p.dests=[]; p.mvs=[]; ioAdvanced.page=0; _ioAdvSeedFromSimple(true); }
/* a new row on the open page; name: from the Backup window, '' = the next SOURCE n */
function _ioAdvRowNew(kind,name){
  const arr=_ioAdvArr(_ioAdvPage(),kind); pushUndo(); const r=_ioAdvBlank(kind); if(name!==undefined) r.name=name||('SOURCE '+(arr.length+1)); arr.push(r);
  _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave(); return r;
}
/* a heading's Set for all: one Undo step. Page 1's show items take it too (type, refresh), a cable type gives each row its address and an output its colour */
function _ioAdvSetAll(allKind,kind,field,opt){
  pushUndo(); const rows=_kzAdvRowsFor(allKind,_ioAdvArr(_ioAdvPage(),kind));   /* D0 the destination rows, A0 the AUX / DSM rows */
  rows.forEach(function(r){
    if(field==='connector') r.connectorType=opt.value; else if(field==='resolution') r.resolution=opt.value; else if(field==='refresh') r.refresh=opt.value;
    else if(field==='src-type'||field==='dst-type'){ r[field==='src-type'?'type':'deviceType']=opt.value; if(opt.value!=='Custom') r.customType=''; else if(opt.customName) r.customType=opt.customName; }
  });
  if(field==='connector'){ _cmCableRows(rows,opt.value); _ipGiveAll(rows.map(function(r){ return [(kind==='adv-aux')?'adv-dst':kind,r.id]; })); }
  if(field==='refresh') rows.forEach(function(r){ _ioP1ToShow(r,['refresh']); if(_ioAdvTwinOf(r)) _ioAdvTwinWrite(function(){ _ioAdvTwinFollowRow(r,'refresh'); }); });
  if(field==='src-type'||field==='dst-type') rows.forEach(function(r){ _ioP1ToShow(r,[field==='src-type'?'type':'deviceType','customType']); });
  _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave();
}
/* Reset on a row: cable type, resolution, note and refresh; its item and the copies on other pages follow */
function _ioAdvRowClear(kind,id){
  const r=_ioAdvRow(kind,id); if(!r||!(r.connectorType||r.resolution||r.notes||r.refresh)) return;
  pushUndo(); r.connectorType=''; r.resolution=''; r.notes=''; if(r.refresh) r.refresh=''; _ioP1ToShow(r,['notes','refresh']);
  if((kind==='adv-dst'||kind==='adv-mv')&&_ioAdvTwinOf(r)) _ioAdvTwinWrite(function(){ ['connectorType','resolution','notes','refresh'].forEach(function(k){ _ioAdvTwinFollowRow(r,k); }); });
  _isDirty=true; lbSay('show whether it is saved');
}
/* a row leaves the open Advanced page, with its own Undo step; on page 1 its item follows (_ioAdvUnsyncRow) */
function _ioAdvRowGone(kind,id){
  const arr=_ioAdvArr(_ioAdvPage(),kind), i=arr.findIndex(function(x){ return x&&x.id===id; }); if(i<0) return;
  pushUndo(); const r=arr[i]; if(r.autoB){ const a=arr.find(function(x){ return x&&x.id===r.autoB; }); if(a) a.noAutoB=true; }
  if(ioAdvanced.page===0) _ioAdvUnsyncRow(kind,r);
  arr.splice(i,1); _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave();
}
function _ioAdvDropTwinDest(id){
  const d=(typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests.find(function(x){ return x&&x.id===id; }):null;
  return d?_ioAdvDropTwin('dst',d.name):false;
}
