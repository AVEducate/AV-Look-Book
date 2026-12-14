/* ═══ gui/io-patch/backup-window.js ═══ I/O Patch, what is drawn: the Backup window ═══ */
function _ioBackupRender(){
  const pg=_ioAdvPage(); const rows=pg.sources||[]; const dests=(pg.dests||[]).concat(pg.mvs||[]);
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  const nameOf=function(id){ const r=rows.find(function(x){ return x&&x.id===id; }); return r?(r.name||''):''; };
  const slot=function(id){ const i=rows.findIndex(function(x){ return x&&x.id===id; }); return i>=0?_lbnRowLab(pg,'src',rows[i],'S'+(i+1)):''; };
  const pill=function(field,val,prompt){ return '<div class="sys-pill clickable'+(val?'':' empty')+'" data-sys-kind="bk" data-sys-id="'+field+'" data-sys-field="'+field+'" data-sys-value="'+_esc(val)+'" onclick="event.stopPropagation();_sysOpenDropdown(this)"><span class="pill-label">'+(val?_esc(nameOf(val)):prompt)+'</span>'+chev+'</div>'; };
  let pairs='';
  rows.forEach(function(r){ _ioBkPrimariesOf(rows,r).forEach(function(p){ pairs+='<div class="bk-pair"><span class="bk-name"><span class="bk-slot">'+slot(p.id)+'</span>'+_esc(p.name||'')+'</span><span class="bk-arrow">'+_IO_BK_ICON+'</span><span class="bk-name"><span class="bk-slot">'+slot(r.id)+'</span>'+_esc(r.name||'')+'</span><button type="button" class="sys-icon-btn del" onclick="_ioBkRemove(\''+_esc(r.id)+'\',\''+_esc(p.id)+'\')" title="Remove this pair" aria-label="Remove this pair">×</button></div>'; }); });
  const canPair=!!(_ioBk.primary&&_ioBk.backup);
  let grid='';
  // 16jh (Omar): the grid reads PRIMARY | BACKUP — every primary-capable source on the left, its backup (or nothing yet)
  // on the right, and an empty cell at the bottom to type a source that is missing from the page.
  const prim=rows.filter(function(r){ return r&&_ioBkState(rows,r)!=='backup'; });
  prim.forEach(function(r,i){ const bs=_ioBkBackupsOf(rows,r), b=bs[0]||null; grid+='<div class="bk-cell bk-num">'+(i+1)+'</div><div class="bk-cell">'+_esc(r.name||'')+''+'</div><div class="bk-cell bk-num">'+(b?(i+1):'')+'</div><div class="bk-cell'+(b?'':' bk-dead')+'">'+(b?_esc(bs.map(function(x){ return x.name||''; }).join(', ')):'')+'</div>'; });   /* 16lp-backups */
  const _bkNew='<div class="bk-cell bk-num"></div><div class="bk-cell"><input class="bk-new" type="text" placeholder="Type a missing source, Enter adds it" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}" onchange="if(this.value.trim())_ioBkAddNamed(this.value)"></div><div class="bk-cell bk-num"></div><div class="bk-cell bk-dead"></div>';
  const nBk=rows.filter(function(r){ return r&&_ioBkState(rows,r)==='backup'; }).length;
  const html='<div class="sys-modal-overlay" id="sys-bk-overlay" onclick="if(event.target===this)_ioBackupClose()">'
    +'<div class="sys-modal bk-modal">'
    +'<div class="sys-modal-header"><h3><span class="strip"></span>Backup · '+_esc(pg.name||'Page')+'</h3><div class="hdr-meta"><button class="sys-modal-close" onclick="_ioBackupClose()" title="Close" aria-label="Close"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div></div>'
    +'<div class="sys-modal-body">'
      +'<div class="bk-head"><span>Primary</span><span></span><span>Backup</span><span></span></div>'
      +(pairs||'<div class="bk-empty">No pairs yet. Pick a primary and the source that falls back for it.</div>')
      +'<div class="bk-assign">'+pill('bk-primary',_ioBk.primary,'— Primary —')+'<span class="bk-arrow">'+_IO_BK_ICON+'</span>'+pill('bk-backup',_ioBk.backup,'— Backup —')+'<button type="button" class="sys-add-btn green" onclick="_ioBkCommit()"'+(canPair?'':' disabled')+'>Pair</button><button type="button" class="sys-add-btn green" onclick="_ioBkAddNamed(\'\')" title="Add a source row to this page">+ Add source</button></div>'
      +'<div class="bk-router"><div class="bk-title">'+_esc(pg.name||'Page').toUpperCase()+'</div><div class="bk-sub">'+prim.length+' PRIMARY \u00b7 '+nBk+' BACKUP</div><div class="bk-grid"><div class="bk-hdr">#</div><div class="bk-hdr">Primary</div><div class="bk-hdr">#</div><div class="bk-hdr">Backup</div>'+grid+''+'</div>'+('<div class="bk-grid bk-grid-new">'+_bkNew+'</div>')+'</div>'
    +'</div></div></div>';
  const old=document.getElementById('sys-bk-overlay');
  if(old){ const bodyEl=old.querySelector('.sys-modal-body'); const tmp=document.createElement('div'); tmp.innerHTML=html; const fresh=tmp.querySelector('.sys-modal-body'); if(bodyEl&&fresh){ bodyEl.innerHTML=fresh.innerHTML; return; } old.remove(); }   // 16iy: swap the body only, so the window never blinks
  document.body.insertAdjacentHTML('beforeend',html);
  document.addEventListener('keydown',_ioBkEsc,true);
}

// ── Primary picker modal (for Backup type selection) ──────────────────

function _sysClosePrimaryPickerModal(){
  var o=document.getElementById('sys-pp-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysPpEscClose);
}
function _sysPpEscClose(e){if(e.key==='Escape') _sysClosePrimaryPickerModal();}
