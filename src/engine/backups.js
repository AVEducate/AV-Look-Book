/* ═══ engine/backups.js ═══ primary / backup pairs ═══ */
// ══ 16ix (Omar): BACKUP PAIRS on the Advanced I/O Patch ══════════════════════════════════════════════════════════════
// A source row can name one backup source (r.backupOf on the BACKUP row points at its primary). The loop icon next to a
// source name opens the Backup window with that row as the Primary; pick its backup and the pair moves to the top of
// the list, the backup row lines up right under its primary on the patch, the primary's icon lights green and the
// backup shows a B tag. Names ending in " A" / " B" (PBP A / PBP B, GFX A / GFX B) pair on their own. Export I/O
// prints P / B in a column between Connector and Source Name.
/* 16lp-backups (the full test's #20, Omar 2026-10-17: "it should not matter how many input or output there are and primary and back up
   should be able to be picked mutiple times its a feature in the system i could have 10 machine all back up to one laptop thats playing
   logo if the user wanted to. should never be any issue"): a backup row's backupOf holds every primary it backs up (one id, or a list
   of ids), and a primary can have several backups. A pair is added, never swapped for another (#19: the window replaced a primary's
   backup without asking), and never moves a row (16lo-nopairs). A backup is not a primary of something else. */
function _ioBkPrims(r){ const b=r&&r.backupOf; return Array.isArray(b)?b.filter(Boolean):(b?[b]:[]); }
function _ioBkSetPrims(r,ids){ ids=(ids||[]).filter(function(x,i,a){ return !!x&&a.indexOf(x)===i; }); r.backupOf=ids.length>1?ids:(ids[0]||null); }
function _ioBkForget(rows,id){ (rows||[]).forEach(function(x){ if(x&&_ioBkPrims(x).indexOf(id)>=0) _ioBkSetPrims(x,_ioBkPrims(x).filter(function(p){ return p!==id; })); }); }
function _ioBkPrimariesOf(rows,r){ return _ioBkPrims(r).map(function(id){ return rows.find(function(x){ return x&&x.id===id; }); }).filter(Boolean); }
function _ioBkBackupsOf(rows,r){ return r?rows.filter(function(x){ return x&&_ioBkPrims(x).indexOf(r.id)>=0; }):[]; }
function _ioBkPrimaryOf(rows,r){ return _ioBkPrimariesOf(rows,r)[0]||null; }
function _ioBkBackupOf(rows,r){ return _ioBkBackupsOf(rows,r)[0]||null; }
function _ioBkState(rows,r){ if(!r) return ''; if(_ioBkPrimaryOf(rows,r)) return 'backup'; if(_ioBkBackupOf(rows,r)) return 'primary'; return ''; }
function _ioBkPB(rows,r){ const st=_ioBkState(rows,r); return st==='primary'?'P':(st==='backup'?'B':''); }
/* 16kk: the primary a source backs up, by NAME, from today's pairs: Advanced I/O page 1 (the show's page: the backup
   row's backupOf points at its primary row), else the Simple twin's pairOf / autoB. '' when the source is not a backup. */
function _ioBkPrimaryNameFor(name){
  const nm=String(name||'').trim().toLowerCase(); if(!nm) return '';
  try{
    const pg=(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages[0]:null;
    const rows=(pg&&Array.isArray(pg.sources))?pg.sources:[];
    const r=rows.find(function(x){ return x&&String(x.name||'').trim().toLowerCase()===nm; });
    const _ps=r?_ioBkPrimariesOf(rows,r):[], _pn=_ps.map(function(x){ return String(x.name||'').trim(); }).filter(Boolean).join(', ');   /* 16lp-backups */
    if(_pn) return _pn;
    const m=(typeof _sysGetSourceMeta==='function')?(_sysGetSourceMeta(name)||{}):{};
    return String(m.pairOf||m.autoB||'').trim();
  }catch(e){ return ''; }
}
function _ioBkPair(pg,primaryId,backupId){
  const rows=pg.sources; const p=rows.find(function(x){ return x&&x.id===primaryId; }); const b=rows.find(function(x){ return x&&x.id===backupId; });
  if(!p||!b||p===b) return false;
  { if(_ioBkPrims(p).length||_ioBkBackupsOf(rows,b).length) return false; const _ids=_ioBkPrims(b); if(_ids.indexOf(p.id)>=0) return false; _ids.push(p.id); _ioBkSetPrims(b,_ids); delete p.noAuto; delete b.noAuto; return true; }
}
function _ioBkUnpair(pg,backupId,primaryId){ const b=pg.sources.find(function(x){ return x&&x.id===backupId; }); if(!b) return; if(primaryId){ _ioBkSetPrims(b,_ioBkPrims(b).filter(function(x){ return x!==primaryId; })); return; } const p=_ioBkPrimaryOf(pg.sources,b); b.backupOf=null; b.noAuto=true; if(p) p.noAuto=true; }   /* 16lp-backups: one pair */
function _sysEnsureAutoPairs(){
  /* 16lo-nopairs (SPEC rule 6: "No automatic pairs: typing PBP A / GFX A makes no B; names ending A / B do not pair by themselves
     (Simple or Advanced page 1). Only the user pairs, in the Backup window."; Omar 2026-10-17: "only have the user make the primary
     and back up option but source numbers stay the same"): the 16jh automatic B is off on the desktop (a deleted B never comes
     back: the full test's major 3). Pairs the app already made stay pairs (rule 7). */
  return false;
}
function _ioAdvEnsureAutoPairs(pg){
  return false;
}
function _ioBkAutoPair(pg){
  return 0;
}
