/* ═══ architect/io-patch/advanced.js ═══ I/O Patch, what happens: drawing the Advanced pages, their rows and page tabs ═══ */
let _ioAdvEditing=null;
function _sysMachineClass(meta){ const t=_sysMachineRaw(meta); return t?('mtype-'+t.toLowerCase().replace(/\s+/g,'-')):''; }
function _sysDeviceClass(obj){ const t=_sysDeviceRaw(obj); return t?('dtype-'+t.toLowerCase().replace(/\s+/g,'-')):''; }
function _ioAdvOfferResync(){
  const p0=ioAdvanced.pages[0]; if(!p0||!p0.seed) return;
  const now=_ioSimpleFingerprint(); if(now===p0.seed||now===p0.seedAsked) return;
  if(_kzTypeOnly(p0.seed,now)||_kzTypeOnly(p0.seedAsked,now)) return;   /* 16kz-answers (B): only a Type page 1 already follows */
  _lbNotAChange(function(){ p0.seedAsked=now; }); if(typeof showConfirm!=='function') return;
  showConfirm({ variant:'warning', title:'Simple changed since '+(p0.name||'Page 1')+' was built',
    message:'Sources, destinations, AUX or multiviewers changed on the Simple side. Rebuild '+(p0.name||'Page 1')+' from Simple? This replaces every row on that page. Undo brings it back.',
    confirmLabel:'Rebuild from Simple', cancelLabel:'Keep my page',
    onConfirm:function(){ if(typeof pushUndo==='function') pushUndo(); p0.sources=[]; p0.dests=[]; p0.mvs=[]; ioAdvanced.page=0; _ioAdvSeedFromSimple(true); _sysRender(); } });
}
function _ioSetView(v){
  if(ioAdvanced.view===v) return;
  _lbNotAChange(function(){ _ioSetViewNow(v); });   /* a view choice; the first look at Advanced builds page 1 by itself */
}
function _ioSetViewNow(v){
  const _u0=(typeof _snapshot==='function')?_snapshot():null; _lbKeepIfLooking();   /* 16ks: the switch is VIEW, not an undo step; only what it BUILDS (page 1, the first time) is one */
  ioAdvanced.view=v; _ioAdvEditing=null;
  if(v==='advanced' && _ioAdvSeedFromSimple(true)) ioAdvanced.page=0;   // 16iw: page 1 = the show
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  if(_u0&&typeof pushUndoFrom==='function') pushUndoFrom(_u0);   /* 16ks: records only when the show's data changed */
  _sysRender();
  if(v==='advanced') setTimeout(_ioAdvOfferResync,350);   // 16iw: Simple changed since page 1 was built? offer a rebuild
}
function _ioSetPage(i){ if(ioAdvanced.page===i) return; ioAdvanced.page=i; _ioAdvEditing=null; _sysRender(); }
// 16iv (Omar): × on the active tab closes the page; a page with rows asks first, undo brings it back
function _ioClosePage(i){
  const ps=ioAdvanced.pages; const p=ps[i]; if(!p) return;
  /* 16ks: the x on an empty spare page that would be made again at once only opens the tab in front (no data touched, no undo step) */
  { const _bound=function(x){ let hit=false; const look=function(list){ (list||[]).forEach(function(r){ if(r&&((r.patchUid&&r.patchUid===x.uid)||(!r.patchUid&&r.patchPage&&r.patchPage===x.id))) hit=true; }); }; try{ look(wireAdvanced.routers); Object.keys(wireAdvanced._pageData||{}).forEach(function(k){ look((wireAdvanced._pageData[k]||{}).routers); }); }catch(e){} return hit; };
    const _see=function(x){ return { name:x.name||'', used:_ioAdvPageUsed(x), rows:[(x.sources||[]).length,(x.dests||[]).length,(x.mvs||[]).length], seed:x.seed||'', asked:x.seedAsked||'', bound:_bound(x) }; };
    if(_lbCloseChangesNothing(ps.map(_see), i, _IO_ADV_MAX_PAGES, function(n){ return { name:'Page '+n, used:false, rows:[1,1,0], seed:'', asked:'', bound:false }; })){
      if(ioAdvanced.page===i&&i>0){ ioAdvanced.page=i-1; _ioAdvEditing=null; _sysRender(); }
      return;
    } }
  const doClose=function(){
    if(typeof pushUndo==='function') pushUndo();
    ps.splice(i,1);
    let a=ioAdvanced.page; if(i<a) a=a-1; else if(i===a) a=Math.max(0,i-1);
    ps.forEach(function(x,k){ x.id='p'+(k+1); if(/^page\s*\d+$/i.test(x.name||'')) x.name='Page '+(k+1); });
    _ioAdvEnsurePages(); ioAdvanced.page=Math.min(a, ps.length-1); _ioAdvEditing=null;
    if(typeof _wireAdvSyncPatchTitles==='function') _wireAdvSyncPatchTitles();   // 16ja: a tile whose page closed unlocks
    _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave();
    _sysRender();
  };
  if(_ioAdvPageUsed(p)&&typeof showConfirm==='function') showConfirm({ variant:'warning', title:'Close '+(p.name||'this page')+'?', message:'Every row on this page is deleted. Undo brings it back.', confirmLabel:'Close page', cancelLabel:'Keep it', onConfirm:doClose });
  else doClose();
}
function _ioRenamePage(i){ ioAdvanced.page=i; _ioAdvEditing=i; _sysRender(); setTimeout(function(){ const inp=document.getElementById('io-page-rename'); if(inp){ inp.focus(); inp.select(); } },0); }
function _ioCommitRename(i,val){
  if(_ioAdvEditing!==i) return;
  const pg=ioAdvanced.pages[i]; const nn=(val||'').trim().slice(0,32);
  _ioAdvEditing=null;
  if(pg&&nn&&nn!==pg.name){ if(typeof pushUndo==='function') pushUndo(); pg.name=nn; if(typeof _wireAdvSyncPatchTitles==='function') _wireAdvSyncPatchTitles(); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }
  _sysRender();
}
function _ioRenameKeydown(ev,i){ if(ev.key==='Enter'){ ev.preventDefault(); ev.target.blur(); } else if(ev.key==='Escape'){ ev.preventDefault(); _ioAdvEditing=null; _sysRender(); } }
function _ioAdvAdd(kind){
  const pg=_ioAdvPage();
  if(typeof pushUndo==='function') pushUndo();
  const row=_ioAdvBlank(kind);
  _ioAdvArr(pg,kind).push(row);
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  _sysRender();
  setTimeout(function(){ const inp=document.querySelector('#io-adv .sys-name-input[data-sys-id="'+row.id+'"]'); if(inp) inp.focus(); },0);
}
function _ioAdvCountKey(ev){ if(ev.key==='Enter'){ ev.preventDefault(); ev.target.blur(); } else if(ev.key==='Escape'){ ev.preventDefault(); ev.target.value=String(_ioAdvArr(_ioAdvPage(),ev.target.dataset.kind).length); ev.target.blur(); } }
function _ioAdvCommitCount(inp){ const n=parseInt(inp.value,10); if(isNaN(n)){ _sysRender(); return; } _ioAdvSetCount(inp.dataset.kind, n); }
function _ioRenderAdvanced(){
  const c=document.getElementById('io-adv'); if(!c) return;
  const pg=_ioAdvPage();
  _lbNotAChange(function(){
    if(_ioAdvEnsureAutoPairs(pg)&&typeof scheduleAutoSave==='function') scheduleAutoSave();   /* 16jh */
    _ioAdvSyncPage1ToSimple(pg);   /* 16ji: page 1 rows come back to Simple + Wire */
  }, function(){ return [ioAdvanced,sources,ioDests]; }, function(v){ ioAdvanced=v[0]; sources=v[1]; ioDests=v[2]; });   /* unsaved-16kr2: a follow-up of the draw, not an edit */
  const _isP1=(ioAdvanced&&Array.isArray(ioAdvanced.pages)&&ioAdvanced.pages.indexOf(pg)===0);   /* 16kf (Omar): say what the page really does */
  let h='<div class="io-adv-bar"><div class="hint">'+(_isP1
    ?'Page 1 starts as a copy of this show\u2019s patch. A Type or note set here for a show item is that item\u2019s own: the Look Book and the Excel show it. A source you name here also appears in Simple and in Wire. A destination or multiviewer you name here appears in Simple. Rows added or removed here never change the Video Presets. Each page with rows prints as its own sheet in Export I/O.'
    :'A standalone page. Nothing here reads from or changes the Video Presets, Simple or Wire. Each page with rows prints as its own sheet in Export I/O.')+'</div></div>';
  _ioAdvEnsurePages();
  h+=_ioAdvTable('src', pg.sources, 'Sources');
  h+=_ioAdvTable('dst', pg.dests, 'Destinations');
  h+=_ioAdvTable('mv', pg.mvs||[], 'Multiviewers');
  const _kfS=_kfSpot(c);   /* 16kz-refresh (H): the control that had the focus (or was getting it) */
  c.innerHTML=h;
  _kfRefocus(c,_kfS);
}
