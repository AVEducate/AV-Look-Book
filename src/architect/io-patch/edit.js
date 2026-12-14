/* ═══ architect/io-patch/edit.js ═══ I/O Patch, what happens: picking and typing on cards and rows, Set for all, reset, renaming boxes ═══ */
/* 16kx-r3 (O): _bdAskText, the question said plainly, is in the 16kx-r3 block */
function _bdAskMake(sid){
  var s=screens.find(function(x){ return x.id===sid; }); if(!s||_bdIs(s)) return;
  if(_kzLastScreen(s)){ _kzOneScreenAlert(); return; }   /* 16kz-answers (F) */
  var go=function(){
    var s2=screens.find(function(x){ return x.id===sid; }); if(!s2||_bdIs(s2)) return;
    _bdConvert(s2);   /* 16kx-r2: named BACKDROP, sized to the half foot, out of Wire and the I/O Patch */
    if(typeof _sysRender==='function'){ try{ _sysRender(); }catch(e){} }
    if(typeof _wireRender==='function'&&typeof wireSettings!=='undefined'){ var wo=document.getElementById('wire-overlay'); if(wo&&wo.style.display==='flex'){ try{ _wireRender(); }catch(e){} } }
    scheduleRender();
  };
  var c=_bdContent(sid);
  /* 16kx-r3 (O): it always asks now, also with no content (the rename and the removals stay one undo step) */
  showConfirm({variant:'warning', title:'Turn into a backdrop?', message:_bdAskText([{s:s,c:c,nm:_bdAutoName(s.name,_bdTaken(s.id)),L:_bdHalf(parseInt(s.w)||1920),H:_bdHalf(parseInt(s.h)||1080)}]), confirmLabel:'Make it a backdrop', cancelLabel:'Cancel',
    onConfirm:function(){ if(typeof pushUndo==='function') pushUndo(); go(); }});
}
function _kzNameBoxBlocked(kind,id,nn,el,on){ var o=_kzOutOf(kind,id); return o?_kzOutRenameBlocked(o,nn,el,on):false; }
function _rfCommit(inp,next){
  if(!inp||inp.dataset.sysDone) return; inp.dataset.sysDone='1';
  const pill=inp._rfPill, wrap=inp.parentNode, cell=wrap&&wrap.parentNode, inIO=!!(cell&&cell.closest&&cell.closest('#sys-overlay'));   /* the box is in the page (the pill is not) */
  const back=function(){ if(pill&&wrap&&cell&&wrap.isConnected) cell.replaceChild(pill,wrap); if(!next&&pill&&pill.isConnected){ try{ pill.focus({preventScroll:true}); }catch(e){} } };
  const raw=String(inp.value||'').trim(); if(!raw||raw===String(inp.defaultValue||'').trim()){ back(); return; }
  const v=_rfParse(raw);
  if(v===null){ back();
    const _fk=(pill&&pill.dataset)||{}, _fb=function(){ const a=document.activeElement; if(a&&a!==document.body&&a.isConnected&&!(a.closest&&a.closest('#dlg-overlay'))) return; if(!(inIO&&_kfFocusField(_fk.sysKind||'',_fk.sysId||'','refresh'))&&pill&&pill.isConnected){ try{ pill.focus({preventScroll:true}); }catch(e){} } };   /* 16kz-fix (H): OK or Escape gives the focus back to the row's Refresh pill (it was left on the page) */
    if(typeof showAlert==='function') showAlert({variant:'warning',title:'Not a refresh rate',message:'"'+raw+'" is not a refresh rate. Type a positive number of hertz with up to 3 decimals, for example 59.94, 47.952 or 100.',onConfirm:_fb,onCancel:_fb}); return; }
  const ds=(pill&&pill.dataset)||{}, kind=ds.sysKind||'', id=ds.sysId||'';
  if(!/-all$/.test(kind)&&v===_rfNorm(ds.sysValue)){ back(); return; }
  if(/-all$/.test(kind)) _rfWrite(kind,id,v); else _sysWithUndo(function(){ _rfWrite(kind,id,v); });
  if(!inIO){ back();  return; }   /* the phone's I/O card */
  const byKey=!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down);
  _sysRenderAfterPress(function(){ if(next) _sysRefocusTwin(next,byKey); else _kfFocusField(kind,id,'refresh'); });
}
function _nwCommit(next,focusCell,tabDir){
  const w=_nwPop; if(!w||w.done) return; w.done=true;
  const v=w.ta.value, changed=(v!==w.was);
  _nwTeardown(w);
  if(changed) _sysWithUndo(function(){ _sysSetMeta(w.kind,w.id,'notes',v); });
  const after=function(){ if(tabDir) _nwTabFrom(w.kind,w.id,tabDir); else if(focusCell) _kfFocusField(w.kind,w.id,'notes'); else if(next&&!next.isConnected) _sysRefocusTwin(next,true); };
  if(changed) _sysRenderAfterPress(after); else after();
}
function _nwCancel(){ const w=_nwPop; if(!w||w.done) return; w.done=true; _nwTeardown(w); _kfFocusField(w.kind,w.id,'notes'); }
function _sysConnCommit(inp,next){
  if(!inp||inp.dataset.sysDone) return; inp.dataset.sysDone='1';
  const pill=inp._sysPill, wrap=inp.parentNode, cell=wrap&&wrap.parentNode;
  const back=function(){ if(pill&&wrap&&cell&&wrap.isConnected) cell.replaceChild(pill,wrap); };
  const raw=String(inp.value||'').trim(); if(!raw||raw===String(inp.defaultValue||'').trim()){ back(); return; }
  const v=_sysConnBuiltIn(raw)||raw;
  const ds=(pill&&pill.dataset)||{}; const kind=ds.sysKind||'', id=ds.sysId||'';
  if(!/-all$/.test(kind)&&v===String(ds.sysValue||'')){ back(); return; }
  const write=function(){ _sysConnWrite(kind,id,v); _sysRememberConn(v); };
  if(/-all$/.test(kind)) write(); else _sysWithUndo(write);
  const byKey=!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down);
  _sysRenderAfterPress(function(){ _sysRefocusTwin(next,byKey); });   /* 16kw-fix: Tab or a click into a box keeps the focus there */
  if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen();
}
function _sysAllCustomCommit(el){
  if(!el||el.dataset.sysDone) return; el.dataset.sysDone='1';
  const k=el.dataset.sysKind||'', f=/src/.test(k)?'src-type':'dst-type', v=String(el.value||'').trim();
  if(!v){ _sysAllCustomBack(el); return; }   /* nothing typed: the chip goes back in place, nothing written, no undo step, no redraw */
  const o={value:'Custom',customName:v,later:true};   /* three-fixes fix: the data first; the bulk path skips its redraw, _sysRenderAfterPress runs it */
  if(/^adv/.test(k)) _ioAdvApplyToAll(k,f,o); else _sysApplyToAll(k,f,o);
  _sysRememberType(f==='src-type',v);   /* offered in the menu from now on, like a name typed on one row; inside the same undo step (the bulk path pushed it first) */
  _sysRenderAfterPress();
}
/* three-fixes fix: the ask box commits from the blur of the press that leaves it, i.e. DURING the mousedown of that click. A
   redraw inside that press replaces the element under the pointer before the mouseup, and the click never fires (the Advanced
   toggle, a row's Type chip, a name box). Empty path: the kept chip goes back into its cell, nothing else is touched. */
function _sysAllCustomBack(el){
  const wrap=el.parentNode, cell=wrap&&wrap.parentNode, chip=el._sysChip;
  if(!el.isConnected||!cell) return;   /* a draw already put a chip back */
  if(chip) cell.replaceChild(chip,wrap); else _sysRender();
}
function _sysApplyToAll(allKind, field, opt){
  var isSrc=(allKind==='src-all');
  // Custom resolution → reuse the calculator modal, bulk-apply on save.
  if(field==='resolution' && opt && opt.custom){
    _sysOpenCustomResModal(allKind,'*','',{onSave:function(val){ _sysApplyToAll(allKind,'resolution',{value:val}); }});
    return;
  }
  if(_sysAllCustomAsk(allKind,field,opt)) return;   /* three-fixes (io Q6) */
  if(typeof pushUndo==='function') pushUndo(); // one bulk action = one undo
  if(allKind==='aux-all'||allKind==='mv-all') _iogApplyOut(allKind,field,opt);   /* 16ky-r2b: A0 / M0 */
  else if(isSrc){
    var names=_sysIoSources();   /* 16lo-delwin */
    names.forEach(function(nm){
      if(field==='connector'){ _sysSetSourceMeta(nm,{connectorType:opt.value}); }   // 16mb-cablering: the source keeps its colour
      else if(field==='resolution') _sysSetSourceMeta(nm,{resolution:opt.value});
      else if(field==='src-type'){
        if(opt.value==='Custom') _sysSetSourceMeta(nm,opt.customName?{type:'Custom',customType:opt.customName}:{type:'Custom'});
        else _sysSetSourceMeta(nm,{type:opt.value,customType:'',backupOf:null});
      }
    });
    if(field==='connector') _ipGiveAll(names.map(function(nm){ return ['src',nm]; }));   /* 16la-ip (P): each source its own address, same undo step */
  } else {
    var apply=function(fn){
      if(typeof screens!=='undefined'&&Array.isArray(screens)) _bdNoBd(screens).filter(function(s){ return !_outIoOff(s); }).forEach(fn);   /* 16kx-backdrop: Set for all never reaches a backdrop; 16lo-delwin: nor one off the patch */
      /* 16ky-r2b (Omar): D0 no longer reaches the AUX / DSM outputs; A0 in the AUX / DSM title does */
      _lbhcIoOuts(false).forEach(fn);   /* 16lp-wirecards: the I/O-only AUX take A0 */
    };
    if(field==='connector'){ apply(function(o){ o.connectorType=opt.value; });
      _cmCableAll((typeof screens!=='undefined'&&Array.isArray(screens))?_bdNoBd(screens).filter(function(s){ return !_outIoOff(s); }):[],opt.value);   /* 16la-colour-mv (Q): each destination the cable's colour, same undo step */
      const _ipL=[]; apply(function(o){ _ipL.push([(typeof ioDests!=='undefined'&&Array.isArray(ioDests)&&ioDests.indexOf(o)>=0)?'iodest':'dest',o.id]); }); _ipGiveAll(_ipL); }   /* 16la-ip (P): each row its own address */
    else if(field==='resolution'){
      var parts=String(opt.value||'').split('x').map(function(n){return parseInt(n)||0;});
      if(parts[0]&&parts[1]){
        apply(function(o){ o.w=parts[0]; o.h=parts[1]; });
        if(typeof repackPositions==='function'&&typeof presets!=='undefined'&&Array.isArray(presets)) presets.forEach(function(pr){ repackPositions(pr.id); });
        if(typeof render==='function') scheduleRender();
      }
    }
    else if(field==='dst-type'){
      if(opt.value==='Custom') apply(function(o){ o.deviceType='Custom'; if(opt.customName) o.customType=opt.customName; });
      else apply(function(o){ o.deviceType=opt.value; o.customType=''; });
    }
    if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)) ioDests.forEach(function(o){ _ioAdvFollowTwinDest(o,(field==='connector')?['connectorType']:(field==='resolution')?['resolution']:['deviceType','customType']); });   /* excel-tab-fix (16kt): same edit on page 1 */
  }
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof renderTable==='function') renderTable();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  if(!(opt&&opt.later)) _sysRender();   /* three-fixes fix: the ask box redraws after the press (_sysRenderAfterPress) */
}

// Set-for-all on an Advanced page: the whole table takes the pick (one undo step), like the Simple rows
function _ioAdvApplyToAll(allKind, field, opt){
  const kind=allKind.replace('-all','').replace('adv','adv-');   // advsrc-all → adv-src
  if(field==='resolution' && opt && opt.custom){ _sysOpenCustomResModal(allKind,'*','',{onSave:function(val){ _ioAdvApplyToAll(allKind,'resolution',{value:val}); }}); return; }
  if(_sysAllCustomAsk(allKind,field,opt)) return;   /* three-fixes (io Q6) */
  if(typeof pushUndo==='function') pushUndo();
  const rows=_kzAdvRowsFor(allKind,_ioAdvArr(_ioAdvPage(),kind));   /* 16kz-answers (A): D0 the destination rows, A0 the AUX / DSM rows */
  rows.forEach(function(r){
    if(field==='connector') r.connectorType=opt.value;
    else if(field==='resolution') r.resolution=opt.value;
    else if(field==='src-type'){ r.type=opt.value; if(opt.value!=='Custom') r.customType=''; else if(opt.customName) r.customType=opt.customName; }
    else if(field==='refresh') r.refresh=opt.value;   /* 16kz-refresh (R1) */
    else if(field==='dst-type'){ r.deviceType=opt.value; if(opt.value!=='Custom') r.customType=''; else if(opt.customName) r.customType=opt.customName; }
  });
  if(field==='connector') _cmCableRows(rows,opt.value);   /* 16la-colour-mv (Q): page 1's destinations / AUX take the cable's colour */
  if(field==='connector') _ipGiveAll(rows.map(function(r){ return [(kind==='adv-aux')?'adv-dst':kind,r.id]; }));   /* 16la-ip (P): each row its own address (page 1: the item's own note) */
  if(field==='refresh') rows.forEach(function(r){ _ioP1ToShow(r,['refresh']); if(_ioAdvTwinOf(r)) _ioAdvTwinWrite(function(){ _ioAdvTwinFollowRow(r,'refresh'); }); });   /* 16kz-refresh (R4): page 1's show items take it, same step */
  if(field==='src-type'||field==='dst-type') rows.forEach(function(r){ _ioP1ToShow(r,[field==='src-type'?'type':'deviceType','customType']); });   /* 16ky-r3 (F): page 1's rows of show items, same step */
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  if(!(opt&&opt.later)) _sysRender();   /* three-fixes fix: the ask box redraws after the press (_sysRenderAfterPress) */
}
/* a resolution typed in a card's box: W x H (× and spaces are fine); a source also takes any text or an empty box (Clear),
   as its Wire card does; an output keeps a size (an output's resolution is its size). One undo step; the redraw waits for
   the press that left the box. */
function _iogResTyped(inp){
  if(!inp) return; const k=inp.dataset.sysKind||'', id=inp.dataset.sysId||'';
  let v=String(inp.value||'').trim(); const m=/^(\d+)\s*[x×X*]\s*(\d+)$/.exec(v); if(m) v=m[1]+'x'+m[2];
  const was=String(inp.defaultValue||'').trim();
  if(v===was||(k!=='src'&&!m)){ inp.value=was; return; }
  _sysWithUndo(function(){ _sysSetMeta(k,id,'resolution',v); });
  inp.defaultValue=v;
  setTimeout(function(){ _sysRenderAfterPress(); if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen(); },0);   /* after the Tab (or the press) that left the box has moved the focus, so the redraw keeps it there */
}
/* a page-1 row copied from the show is that item on the I/O Patch: its trash asks in the window too (Omar: "use the same template
   to answer this question on all sections"); a multiviewer's row deletes it everywhere; a row typed by hand, or on another page, as before */
function _lbDelAdvRow(kind,id){
  if(typeof ioAdvanced!=='object'||!ioAdvanced||ioAdvanced.page!==0) return false;
  const pg=_ioAdvPage(), arr=_ioAdvArr(pg,kind), r=(arr||[]).find(function(x){ return x&&x.id===id; });
  if(!r||r.fromShow!==true||r.gone===true) return false;
  const low=String(r.name||'').trim().toLowerCase(); if(!low) return false;
  const same=function(o){ return !!o&&String(o.name||'').trim().toLowerCase()===low; };
  if(kind==='adv-src'){ const nm=_sysDiscoverSources().find(function(n){ return String(n).trim().toLowerCase()===low; }); if(!nm) return false; _lbDelAsk('src',nm,'io'); return true; }
  if(kind==='adv-mv'){ const m=(Array.isArray(multiviewers)?multiviewers:[]).find(same); if(!m) return false; _lbMvDelete(m.id); return true; }
  const sc=(Array.isArray(screens)?screens:[]).find(function(o){ return same(o)&&!_bdIs(o); }); if(sc){ _lbDelAsk('dest',sc.id,'io'); return true; }
  const ax=(Array.isArray(dsms)?dsms:[]).find(same); if(ax){ _lbDelAsk('aux',ax.id,'io'); return true; }
  return false;
}
/* ══ end 16lo-delwin / 16lo-addback ══ */
/* ══ 16lp-p1rename (the full test's #21, Omar 2026-10-17: "just rename it not make a new card"): a page-1 row copied from the show IS
   that item on the I/O Patch. Typing a new name over it renamed only the row, so page 1 made a new I/O-only card for the typed name and
   the item kept its old one. Now it renames the item everywhere, as its I/O card's name box does (a source: _sysApplyGlobalRename,
   with its number kept, 16lo-srcorder; a destination, AUX or multiviewer: _sysSetMeta). A row typed by hand, or on another page, as
   before. ══ */
function _lbP1Rename(kind,rowId,oldName,newName,el){
  if(typeof ioAdvanced!=='object'||!ioAdvanced||ioAdvanced.page!==0) return false;
  const pg=_ioAdvPage(), r=(_ioAdvArr(pg,kind)||[]).find(function(x){ return x&&x.id===rowId; });
  if(!r||r.fromShow!==true||r.gone===true) return false;
  const low=String(oldName||'').trim().toLowerCase(); if(!low) return false;
  const same=function(o){ return !!o&&String(o.name||'').trim().toLowerCase()===low; };
  if(kind==='adv-src'){
    const nm=_sysDiscoverSources().find(function(n){ return String(n).trim().toLowerCase()===low; }); if(!nm) return false;
    if(_sysRenameBlocked(nm,newName,el)) return 'refused';
    pushUndo(); _sysApplyGlobalRename(nm,newName);
  } else {
    let k=null, o=null;
    if(kind==='adv-mv'){ o=(Array.isArray(multiviewers)?multiviewers:[]).find(same); k='mv'; }
    else { o=(Array.isArray(screens)?screens:[]).find(function(x){ return same(x)&&!_bdIs(x); }); k='dest'; if(!o){ o=(Array.isArray(dsms)?dsms:[]).find(same); k='aux'; } }
    if(!o) return false;
    if(_kzNameBoxBlocked(k,o.id,newName,el,oldName)) return 'refused';   /* a name another output has: Name in use, as its card's name box */
    pushUndo(); _sysSetMeta(k,o.id,'name',newName);
  }
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof scheduleRender==='function') scheduleRender(); if(typeof renderTable==='function') renderTable(); _sysRender();
  return 'done';
}
/* A Notes box commits only a real edit: one undo step, and a click in and out writes nothing. */
function _sysNotesCommit(el){
  if(!el||el.value===el.defaultValue) return;
  const kind=el.dataset.sysKind, id=el.dataset.sysId;
  _sysWithUndo(function(){ _sysSetMeta(kind,id,'notes',el.value); });
  el.defaultValue=el.value;
}
function _sysIoDestRename(el){
  const id=el.dataset.sysId, was=el.dataset.sysOldName||'', nn=(el.value||'').trim()||was;
  if(nn!==was&&_kzNameBoxBlocked('iodest',id,nn,el,was)) return;   /* 16kz-answers (C) */
  _sysWithUndo(function(){ if(nn!==was) _ioAdvRenameTwin('dest',was,nn); _sysSetMeta('iodest',id,'name',nn); });   /* three-fixes fix: page-1 dests only */
  el.value=nn;
}
/* A menu pick in the I/O Patch is one undo step. The Set-for-all rows, the Backup window, the Advanced layer menus and
   everything picked from a Wire card keep pushing their own. */
function _sysHandlePick(trigger,opt){
  const ds=(trigger&&trigger.dataset)||{}; const k=ds.sysKind||'', f=ds.sysField||'';
  if(f==='io-add'){ _lbAddPick(k,opt); return; }   /* 16lo-addback */
  if(_lbfWcK(k)){ _lbfWcPick(trigger,opt); return; }   /* 16lc-vpfinish (D4): a Wire > Advanced hand-made card's menu: one Undo step */
  if(f==='refresh'&&opt&&opt.custom){ _rfAsk(trigger); return; }   /* 16kz-refresh (R2): Refresh › Custom… types in place; nothing is written yet */
  if(f==='connector'&&opt&&opt.custom){ if(ds.wireOrigin==='1') _wireConnAsk(trigger); else _sysConnAsk(trigger); return; }   /* 16kw-r2: on a Wire card too */   /* 16kw-menus: Connector › Custom… asks in the cell; nothing is written yet */
  const own=/^(bk-|fs-)/.test(f)||/-all$/.test(k)||k==='wsp'||k==='wdev'||k==='wcustom'||ds.wireOrigin==='1';
  if(own) return _sysHandlePickCore(trigger,opt);
  return _sysWithUndo(function(){ return _sysHandlePickCore(trigger,opt); });
}
function _sysHandlePickCore(trigger,opt){
  const field=trigger.dataset.sysField;
  const kind=trigger.dataset.sysKind;
  const id=trigger.dataset.sysId;
  if(field==='bk-primary'||field==='bk-backup'){ _ioBkPick(field,opt.value||''); return; }   // 16ix
  if(field==='fs-source'){ _fsSwapSource(opt.value||''); return; }   // 16ib
  if(field==='fs-fit'){ _fsSetFit(opt.value||'fit'); return; }   // 16ie
  if(field==='fs-speed'){ _fsSetSpeed(opt.value); return; }   /* 16kf */
  if(/^(src|dst|aux|mv)-all$/.test(kind)){ _sysApplyToAll(kind,field,opt); return; }   /* 16ky-r2b: A0 / M0 too */
  if(/^adv(src|dst|aux|mv)-all$/.test(kind)){ _ioAdvApplyToAll(kind,field,opt); return; }
  if(field==='refresh'){ _rfWrite(kind,id,(opt&&opt.value)||''); _sysRender();  return; }   /* 16kz-refresh (R4 / R6): a row's own rate, or the item's own (page 1, the phone) */   // 16ho: Set-for-all rows on the Advanced pages
  if(kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv'){   // 16hm: Advanced (standalone) rows write to ioAdvanced only
    if(field==='src-name'||field==='dst-name'){
      const cell=trigger.closest('.sys-name-cell'); const input=cell?cell.querySelector('.sys-name-input'):null; if(!input) return;
      if(opt.custom){ input.focus(); input.select(); return; }
      if(_kzNameBoxBlocked(kind,id,opt.value,input,input.dataset.sysOldName||input.value)) return;   /* 16kz-answers (C): a page-1 row of a show output */
      input.value=opt.value; _sysSetMeta(kind,id,'name',opt.value); _sysRender(); return;
    }
    if(field==='src-type'||field==='dst-type'){
      if(opt.value===_BD_TYPE){ const _bs=(field==='dst-type')?_ioP1Screen(id):null; if(_bs) _bdAskMake(_bs.id); return; }   /* 16ky-r3 (I): page 1 converts that screen the 16kx way; never written as a row's Type */
      _sysSetMeta(kind,id,(field==='src-type')?'type':'deviceType',opt.value);
      if(opt.value!=='Custom') _sysSetMeta(kind,id,'customType',''); else if(opt.customName) _sysSetMeta(kind,id,'customType',opt.customName);
      _sysRender(); if(opt.value==='Custom'&&!opt.customName) _sysFocusTypeInput(id); return;
    }
    if(field==='resolution'&&opt.custom){ _sysOpenCustomResModal(kind,id,trigger.dataset.sysValue||''); return; }
    _sysSetMeta(kind,id,field==='connector'?'connectorType':'resolution',opt.value); _sysRender(); return;
  }
  if(field==='resolution'&&opt.custom){
    _sysOpenCustomResModal(kind,id,trigger.dataset.sysValue||'');
    return;
  }
  if(field==='src-name'){
    const cell=trigger.closest('.sys-name-cell');
    if(!cell) return;
    const input=cell.querySelector('.sys-name-input');
    if(!input) return;
    if(opt.custom){ input.focus(); input.select(); return; }
    const oldName=input.dataset.sysOldName||input.value;
    input.value=opt.value;
    _sysHandleSourceRename(oldName, opt.value, input);
    return;
  }
  if(field==='dst-name'){
    // Destination/AUX name from library — set directly (no rename modal).
    const cell=trigger.closest('.sys-name-cell');
    if(!cell) return;
    const input=cell.querySelector('.sys-name-input');
    if(!input) return;
    if(opt.custom){ input.focus(); input.select(); return; }
    if(_kzNameBoxBlocked(kind,id,opt.value,input,input.dataset.sysOldName||input.value)) return;   /* 16kz-answers (C) */
    input.value=opt.value;
    _sysSetMeta(kind,id,'name',opt.value);
    _sysRender();
    return;
  }
  if(field==='src-type'){
    if(opt.value==='Custom'){
      _sysSetSourceMeta(id,opt.customName?{type:'Custom',customType:opt.customName}:{type:'Custom'});
      _sysRender(); if(!opt.customName) _sysFocusTypeInput(id);
    } else {
      _sysSetSourceMeta(id,{type:opt.value,customType:'',backupOf:null});
      _sysRender();
    }
    return;
  }
  if(field==='dst-type'){
    if(opt.value==='Backdrop'){ if(kind==='dest') _bdAskMake(id); return; }   /* 16kx-backdrop; 16kx-r3 (O): always asks first */
    if(opt.value==='Custom'){
      _sysSetMeta(kind,id,'deviceType','Custom'); if(opt.customName) _sysSetMeta(kind,id,'customType',opt.customName);
      _sysRender(); if(!opt.customName) _sysFocusTypeInput(id);
    } else {
      _sysSetMeta(kind,id,'deviceType',opt.value);
      _sysSetMeta(kind,id,'customType','');
      _sysRender();
    }
    return;
  }
  // 16ei: picks that came from a Wire source card. 'wcustom' = Advanced
  // custom-library source (lives in wireAdvanced.customSources, never in
  // sources[]); regular Wire picks push an undo step like every other card edit.
  if(kind==='wsp'){ if(typeof _wireAdvSetSrcPortConn==='function') _wireAdvSetSrcPortConn(id, opt.value||''); return; }   // 16je: one output point's cable type
  if(kind==='wdev'){ if(typeof _wireAdvDevicePortConn==='function') _wireAdvDevicePortConn(id, opt.value||''); return; }   // 16jd: a converter / switch port's cable type
  if(kind==='wcustomd'||kind==='wcustomm'){   /* 28b: a custom destination / AUX card, stored like a custom source's */
    if(typeof _wireAdvSetCustomField==='function') _wireAdvSetCustomField(kind==='wcustomd'?'dst':'dsm', id, field==='connector'?'connectorType':'resolution', opt.value);
    return;
  }
  if(kind==='wcustom'){
    if(typeof _wireAdvSetCustomField==='function') _wireAdvSetCustomField('src', id, field==='connector'?'connectorType':'resolution', opt.value);
    // 16ej: tile + swatch follow the cable colour on pick (the user may recolour the panel afterwards).
    return;
  }
  if(trigger.dataset.wireOrigin==='1' && typeof pushUndo==='function') pushUndo();
  _sysSetMeta(kind,id,field==='connector'?'connectorType':'resolution',opt.value);
  // 16ej: a source's swatch (panel chip / tile) jumps to the cable colour when a
  // cable is picked, so cable + tile match. Changing the swatch afterwards only
  // recolours the panel/tile — the wire keeps the cable colour (16ei rule).
  _sysRender();
  if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen();
}
function _sysCloseRenameModal(revert){
  var o=document.getElementById('sys-rename-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysRenameEscClose);
  if(revert){
    // Re-render to revert any visible name change in the input
    _sysRender();
  }
}
function _sysRenameEscClose(e){if(e.key==='Escape') _sysCloseRenameModal(true);}

function _sysSetScope(section, mode){
  if(!_sysScope) _sysScope={src:'global',dst:'global'};
  _sysScope[section]=mode;
  _sysUpdateScopePill(section);
}
/* the trash of a card or row: each kind has its own question, or none (a multiviewer, a typed row) */
function _sysRowDelete(kind,id){
  if(_lbfWcK(kind)){ _lbfWcDelete(kind,id); return; }   /* a card made by hand in Wire */
  if(kind==='src'||kind==='dest'||kind==='aux'){ _lbDelAsk(kind,id,null); return; }   /* the page the card is on is ticked */
  if(kind==='mv'){ _lbMvDelete(id); return; }
  if(kind==='iodest'){ _lbhcDelAsk(id,null); return; }   /* an I/O-only destination or AUX */
  if(!/^adv-(src|dst|mv)$/.test(kind)||_lbDelAdvRow(kind,id)) return;   /* a copied row of page 1 asks as its item */
  _ioAdvRowGone(kind,id); _sysRender();
}
function _sysRowReset(kind,id){
  if(_lbfWcK(kind)){ _lbfWcReset(kind,id); return; }   /* 16lc-vpfinish (D4) */
  if(kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv'){ const r=_ioAdvRow(kind,id); if(r&&(r.connectorType||r.resolution||r.notes||r.refresh)){ if(typeof pushUndo==='function') pushUndo(); r.connectorType=''; r.resolution=''; r.notes=''; if(r.refresh) r.refresh=''; _ioP1ToShow(r,['notes','refresh']); /* 16kz-refresh: Reset clears the rate with the resolution */ /* 16ky-r3 (F) */ if((kind==='adv-dst'||kind==='adv-mv')&&_ioAdvTwinOf(r)) _ioAdvTwinWrite(function(){ ['connectorType','resolution','notes','refresh'].forEach(function(k){ _ioAdvTwinFollowRow(r,k); }); }); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); } _sysRender(); return; }   /* 16hm */
  if(kind==='iodest'){
    var _rd=(typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests.find(x=>x.id===id):null;
    if(_rd&&_rd.connectorType){ if(typeof pushUndo==='function') pushUndo(); _rd.connectorType=''; _ioAdvFollowTwinDest(_rd,['connectorType']);   /* 16ky-r3 (G, Omar: "Only what the card shows"): the cable type only; its Type and note stay */ _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }   /* three-fixes fix: already empty = nothing; excel-tab-fix: same edit on page 1 */
    _sysRender();
    return;
  }
  const info=_sysGetRowEntity(kind,id);
  _sysConfirmModal({
    title:'Reset Metadata',
    bodyHtml:(kind==='src'?'Clear the <strong>Cable Type</strong> and the <strong>Resolution</strong>':'Clear the <strong>Cable Type</strong>')+' of <strong>'+_esc(info.name)+'</strong>?<br><br>'+(kind==='src'?'The name, the type and the notes are kept.':'The name, the resolution (an output\u2019s resolution is its size), the type and the notes are kept.')+' The type and the notes are set on an Advanced page.',   /* 16ky-r3 (G): says exactly what it clears */
    confirmLabel:'Reset',
    destructive:false,
    onConfirm:function(){
      if(!_sysRowResetNeeded(kind,id,info)) return;   /* three-fixes fix: nothing to clear = no write, no unsaved mark, no undo step */
      if(kind==='src'){
        _sysSetSourceMeta(id,{connectorType:'',resolution:''});   /* 16ky-r3 (G): the note stays */   /* source-notes (decision 30): its own note only */
      } else if(kind==='dest'){
        const s=info.entity; if(s){s.connectorType='';}   /* 16ky-r3 (G) */
      } else if(kind==='aux'){
        const d=info.entity; if(d){d.connectorType='';}
      } else if(kind==='mv'){
        const m=info.entity; if(m){m.connectorType='';}
      }
      _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
      if(typeof render==='function') scheduleRender();
      if(typeof renderTable==='function') renderTable();
      _sysRender();
    }
  });
}
function _sysCloseRemoveDestModal(){
  const o=document.getElementById('sys-rmdest-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysRmDestEscClose);
}
function _sysRmDestEscClose(e){if(e.key==='Escape') _sysCloseRemoveDestModal();}
function _sysCloseRemoveAUXModal(){
  const o=document.getElementById('sys-rmaux-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysRmAUXEscClose);
}
function _sysRmAUXEscClose(e){if(e.key==='Escape') _sysCloseRemoveAUXModal();}
function _sysCloseRemoveMVModal(){
  const o=document.getElementById('sys-rmmv-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysRmMVEscClose);
}
function _sysRmMVEscClose(e){if(e.key==='Escape') _sysCloseRemoveMVModal();}
function _sysCloseRemoveSourceModal(){
  const o=document.getElementById('sys-remove-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysRemoveEscClose);
}
function _sysRemoveEscClose(e){if(e.key==='Escape') _sysCloseRemoveSourceModal();}
