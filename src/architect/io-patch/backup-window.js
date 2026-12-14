/* ═══ architect/io-patch/backup-window.js ═══ I/O Patch, what happens: the Backup window ═══ */
var _ioBk={primary:'',backup:''};
// Backup window: a name typed in the empty cell (or the + Add source button) becomes a new source row on this page.
function _ioBkAddNamed(name){
  const pg=_ioAdvPage(); if(!pg) return;
  const nm=String(name||'').trim();
  if(nm&&_lbsP1Refused('adv-src',nm,null)) return;   /* 16ls-onename */
  if(typeof pushUndo==='function') pushUndo();
  const r=_ioAdvBlank('src'); r.name=nm||('SOURCE '+(pg.sources.length+1)); pg.sources.push(r);   /* 16lc-vpcards-fix (E1) */
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  _ioBackupRender();
  setTimeout(function(){ const inp=document.querySelector('#sys-bk-overlay .bk-new'); if(inp&&nm) inp.focus(); },30);
}
function _ioBackupOpen(primaryId){
  const pg=_ioAdvPage(); if(!pg) return;
  if(_lbNotAChange(function(){ return _ioBkAutoPair(pg); })){ if(typeof _recomputeDirty==='function') _recomputeDirty(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }   /* unsaved-16kr2: opening the Backup window pairs "X A" / "X B" by itself */
  const p=pg.sources.find(function(x){ return x&&x.id===primaryId; });
  _ioBk={primary:(p&&!_ioBkPrimaryOf(pg.sources,p))?p.id:'', backup:''};
  _ioBackupRender();
}
function _ioBackupClose(){ const o=document.getElementById('sys-bk-overlay'); if(o) o.remove(); document.removeEventListener('keydown',_ioBkEsc,true); if(typeof _sysCloseMenu==='function') _sysCloseMenu(); _sysRender(); }
function _ioBkEsc(e){ if(e.key==='Escape'){ e.stopPropagation(); _ioBackupClose(); } }
function _ioBkOptions(field){
  const pg=_ioAdvPage(); const rows=pg.sources||[]; const out=[];
  rows.forEach(function(r,i){
    if(!r||!(r.name||'').trim()) return;
    const st=_ioBkState(rows,r);
    if(field==='bk-primary'){ if(st==='backup') return; }                                   // a backup can't be a primary
    else { if(st==='primary'||r.id===_ioBk.primary||(_ioBk.primary&&_ioBkPrims(r).indexOf(_ioBk.primary)>=0)) return; }   /* 16lp-backups */                                          // used ones are blocked
    out.push({ value:r.id, label:r.name, meta:_lbnRowLab(pg,'src',r,'S'+(i+1)) });
  });
  if(!out.length) out.push({ value:'', label:'— nothing free —', meta:'' });
  return out;
}
function _ioBkPick(field,value){ if(field==='bk-primary'){ _ioBk.primary=value; if(_ioBk.backup===value) _ioBk.backup=''; } else _ioBk.backup=value; _ioBackupRender(); }
function _ioBkCommit(){
  const pg=_ioAdvPage(); if(!_ioBk.primary||!_ioBk.backup) return;
  if(typeof pushUndo==='function') pushUndo();
  if(_ioBkPair(pg,_ioBk.primary,_ioBk.backup)){ _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }
  _ioBk={primary:'',backup:''}; _ioBackupRender();
}
function _ioBkRemove(backupId,primaryId){ const pg=_ioAdvPage(); if(typeof pushUndo==='function') pushUndo(); _ioBkUnpair(pg,backupId,primaryId); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); _ioBackupRender(); }
