/* ═══ architect/io-patch/advanced.js ═══ I/O Patch, what happens: drawing the Advanced pages, their rows and page tabs ═══ */
let _ioAdvEditing=null;
function _sysMachineClass(meta){ const t=_sysMachineRaw(meta); return t?('mtype-'+t.toLowerCase().replace(/\s+/g,'-')):''; }
function _sysDeviceClass(obj){ const t=_sysDeviceRaw(obj); return t?('dtype-'+t.toLowerCase().replace(/\s+/g,'-')):''; }
function _ioAdvOfferResync(){
  const p0=ioAdvanced.pages[0]; if(!p0||!p0.seed) return;
  const now=_ioSimpleFingerprint(); if(now===p0.seed||now===p0.seedAsked) return;
  if(_kzTypeOnly(p0.seed,now)||_kzTypeOnly(p0.seedAsked,now)) return;   /* 16kz-answers (B): only a Type page 1 already follows */
  _ioAdvAsked(now);
  showConfirm({ variant:'warning', title:'Simple changed since '+(p0.name||'Page 1')+' was built',
    message:'Sources, destinations, AUX or multiviewers changed on the Simple side. Rebuild '+(p0.name||'Page 1')+' from Simple? This replaces every row on that page. Undo brings it back.',
    confirmLabel:'Rebuild from Simple', cancelLabel:'Keep my page',
    onConfirm:function(){ _ioPage1Again(); _sysRender(); } });
}
function _ioSetView(v){
  if(ioAdvanced.view===v) return;
  _lbNotAChange(function(){ _ioSetViewNow(v); });   /* a view choice; the first look at Advanced builds page 1 by itself */
}
function _ioSetViewNow(v){
  _ioAdvEditing=null; _ioViewSet(v);
  _sysRender();
  if(v==='advanced') laterInShow(_ioAdvOfferResync,350);   // 16iw: Simple changed since page 1 was built? offer a rebuild
}
function _ioSetPage(i){ if(ioAdvanced.page===i) return; _ioPageOpen(i); _ioAdvEditing=null; _sysRender(); }
// 16iv (Omar): × on the active tab closes the page; a page with rows asks first, undo brings it back
function _ioClosePage(i){
  const ps=ioAdvanced.pages; const p=ps[i]; if(!p) return;
  /* 16ks: the x on an empty spare page that would be made again at once only opens the tab in front (no data touched, no undo step) */
  { const _bound=function(x){ let hit=false; const look=function(list){ (list||[]).forEach(function(r){ if(r&&((r.patchUid&&r.patchUid===x.uid)||(!r.patchUid&&r.patchPage&&r.patchPage===x.id))) hit=true; }); }; try{ look(wireAdvanced.routers); Object.keys(wireAdvanced._pageData||{}).forEach(function(k){ look((wireAdvanced._pageData[k]||{}).routers); }); }catch(e){} return hit; };
    const _see=function(x){ return { name:x.name||'', used:_ioAdvPageUsed(x), rows:[(x.sources||[]).length,(x.dests||[]).length,(x.mvs||[]).length], seed:x.seed||'', asked:x.seedAsked||'', bound:_bound(x) }; };
    if(_lbCloseChangesNothing(ps.map(_see), i, _IO_ADV_MAX_PAGES, function(n){ return { name:'Page '+n, used:false, rows:[1,1,0], seed:'', asked:'', bound:false }; })){
      if(ioAdvanced.page===i&&i>0){ _ioPageOpen(i-1); _ioAdvEditing=null; _sysRender(); }
      return;
    } }
  const doClose=function(){ _ioPageGone(i); _ioAdvEditing=null; _sysRender(); };
  if(_ioAdvPageUsed(p)&&typeof showConfirm==='function') showConfirm({ variant:'warning', title:'Close '+(p.name||'this page')+'?', message:'Every row on this page is deleted. Undo brings it back.', confirmLabel:'Close page', cancelLabel:'Keep it', onConfirm:doClose });
  else doClose();
}
function _ioRenamePage(i){ _ioPageOpen(i); _ioAdvEditing=i; _sysRender(); setTimeout(function(){ const inp=document.getElementById('io-page-rename'); if(inp){ inp.focus(); inp.select(); } },0); }
function _ioCommitRename(i,val){
  if(_ioAdvEditing!==i) return;
  _ioAdvEditing=null; _ioPageName(i,val);
  _sysRender();
}
function _ioRenameKeydown(ev,i){ if(ev.key==='Enter'){ ev.preventDefault(); ev.target.blur(); } else if(ev.key==='Escape'){ ev.preventDefault(); _ioAdvEditing=null; _sysRender(); } }
function _ioAdvAdd(kind){
  const row=_ioAdvRowNew(kind); _sysRender();
  setTimeout(function(){ const inp=document.querySelector('#io-adv .sys-name-input[data-sys-id="'+row.id+'"]'); if(inp) inp.focus(); },0);
}
function _ioAdvCountKey(ev){ if(ev.key==='Enter'){ ev.preventDefault(); ev.target.blur(); } else if(ev.key==='Escape'){ ev.preventDefault(); ev.target.value=String(_ioAdvArr(_ioAdvPage(),ev.target.dataset.kind).length); ev.target.blur(); } }
function _ioAdvCommitCount(inp){ const n=parseInt(inp.value,10); if(isNaN(n)){ _sysRender(); return; } _ioAdvSetCount(inp.dataset.kind, n); }
function _ioRenderAdvanced(){
  const c=document.getElementById('io-adv'); if(!c) return;
  const pg=_ioAdvPage();
  _ioAdvReady(pg);
  const _isP1=(ioAdvanced&&Array.isArray(ioAdvanced.pages)&&ioAdvanced.pages.indexOf(pg)===0);   /* 16kf (Omar): say what the page really does */
  let h='<div class="io-adv-bar"><div class="hint">'+(_isP1
    ?'Page 1 starts as a copy of this show\u2019s patch. A Type or note set here for a show item is that item\u2019s own: the Look Book and the Excel show it. A source you name here also appears in Simple and in Wire. A destination or multiviewer you name here appears in Simple. Rows you add here never change the Video Presets; trash on a row they use asks where it goes from. Each page with rows prints as its own sheet in Export I/O.'
    :'A standalone page. Nothing here reads from or changes the Video Presets, Simple or Wire. Each page with rows prints as its own sheet in Export I/O.')+'</div></div>';
  _ioAdvEnsurePages();
  h+=_ioAdvTable('src', pg.sources, 'Sources');
  h+=_ioAdvTable('dst', pg.dests, 'Destinations');
  h+=_ioAdvTable('mv', pg.mvs||[], 'Multiviewers');
  const _kfS=_kfSpot(c);   /* 16kz-refresh (H): the control that had the focus (or was getting it) */
  c.innerHTML=h;
  _kfRefocus(c,_kfS);
}
