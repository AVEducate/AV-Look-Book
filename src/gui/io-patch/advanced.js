/* ═══ gui/io-patch/advanced.js ═══ I/O Patch, what is drawn: drawing the Advanced pages, their rows and page tabs ═══ */
/* ── (H) the keyboard on the Advanced page: the focus survives a redraw ── */
var _kfBlurTo=null;
// 16ji (Omar): the backup mark is his logo — two interlocking arrows. Same icon on every row: the primary lights up
// once it has a backup, the backup's own icon sits greyed out (no B tag; P / B live only in the Excel export).
const _IO_BK_ICON='<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M2 5h11V2l9 6.5-9 6.5V10H2z"/><path d="M22 19H11v3l-9-6.5 9-6.5V13h11z"/></svg>';
const _IO_ADV_COLS='<div></div> <div>Name</div> <div></div> <div>Connector</div> <div>Type</div> <div>Resolution</div> <div>Refresh</div> <div></div> <div>Notes</div> <div style="text-align:right">Actions</div>';   /* 16kz-refresh (R1) */
/* 16ky-r2b (Omar 2026-09-27, 12_mv.png: "i could give you a multiviewer image to used though that would help visualize it so its only MV"):
   the picture of every Multiviewer card on Simple and of every Multiviewer row's small card picture on the Advanced pages.
   His drawing (a 2 + 8 multiview: preview green, program red), scaled by area averaging to 224 x 126, embedded. */
const _IOG_MV_PIC='data:image/png;base64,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';
/* 11.png: an Advanced table row shows its item's small card picture in place of the S1 / D1 / M1 badge (the number stays
   under it). The row's name finds the show's item: a source's picture or cable colour, a destination's or AUX's picture
   or colour; a row with no show item of that name (a page of its own, a hand-typed row) shows its kind's colour. */
var _iogMiniMap=null;
function _kzAdvAllNote(kind){
  if(kind==='aux') return 'Set a value here to apply it to every AUX / DSM row, then change any row on its own.';
  if(kind==='dst'&&_kzAdvAuxRows(_ioAdvPage()).size) return 'Set a value here to apply it to every destination row (the AUX / DSM rows have their own, A0), then change any row on its own.';
  return 'Set a value here to apply it to every row below, then change any row on its own.';
}
/* the Refresh pill of an Advanced row / Set for all row (and, with mb, the phone card's box) */
function _rfPillHTML(kind,id,v,name){
  const s=_rfNorm(v), all=/-all$/.test(kind);
  const lab=s?s:(all?'— Set all —':'— Set Hz —');
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  return '<div class="sys-pill clickable io-rf-pill'+(s?'':' empty')+'" data-sys-kind="'+_esc(kind)+'" data-sys-id="'+_esc(String(id))+'" data-sys-field="refresh" data-sys-value="'+_esc(s)+'"'
    +' tabindex="0" role="button" aria-haspopup="listbox"'
    +' aria-label="Refresh rate'+(all?' of every row':(name?' of '+_esc(name):''))+(s?': '+_esc(s)+' Hz':'')+'" title="Refresh rate'+(s?': '+_esc(s)+' Hz':', pick or type one')+'"><span class="pill-label">'+_esc(lab)+'</span>'+chev+'</div>';
}
function _kfDesc(el){
  if(!el||!el.dataset) return null; const d=el.dataset, txt=(el.tagName==='INPUT'&&el.type==='text');
  return { tag:el.tagName.toLowerCase(), cls:String(el.className||'').split(/\s+/)[0]||'', kind:d.sysKind||'', id:d.sysId||'', field:d.sysField||'', action:d.sysAction||'', ck:d.kind||'',
    val:(txt&&el.value!==el.defaultValue)?el.value:null, ss:txt?el.selectionStart:null, se:txt?el.selectionEnd:null };
}
function _kfSpot(host){
  if(!host) return null; const a=document.activeElement;
  if(a&&a!==document.body&&host.contains(a)){ _kfBlurTo=null; return _kfDesc(a); }
  const b=(_kfBlurTo&&Date.now()-_kfBlurTo.t<400&&_kfBlurTo.el&&_kfBlurTo.el.isConnected&&host.contains(_kfBlurTo.el))?_kfBlurTo.el:null; _kfBlurTo=null;
  const d=b?_kfDesc(b):null; if(d) d.moving=true; return d;
}
function _kfFind(host,d){
  return Array.prototype.find.call(host.querySelectorAll(d.tag+(d.cls?'.'+d.cls:'')),function(x){ const e=x.dataset||{}; return (e.sysKind||'')===d.kind&&(e.sysId||'')===d.id&&(e.sysField||'')===d.field&&(e.sysAction||'')===d.action&&(e.kind||'')===d.ck; })||null;
}
function _kfRefocus(host,d){
  if(!host||!d) return; const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return;
  const t=_kfFind(host,d); if(!t) return;
  try{ t.focus({preventScroll:true});
    if(t.tagName==='INPUT'&&t.type==='text'){ if(d.val!==null) t.value=d.val;
      if(d.moving){ if(!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down)) t.select(); } else if(d.ss!=null) t.setSelectionRange(d.ss,d.se); } }catch(e){}
}

// ── Row HTML — clickable pills + editable notes + warn pill ──
function _sysRowHtml(opts){
  const icon=opts.icon||'';
  const iconClass=opts.iconClass||'';
  const name=opts.name||'';
  const conn=opts.conn||'';
  const type=opts.type||'';
  const typeClass=opts.typeClass||'';
  const res=opts.res||'';
  const notes=opts.notes||'';
  const kind=opts.kind||'';
  const id=opts.id||'';
  const backupOf=opts.backupOf||'';
  const connEmpty=!conn;
  const resEmpty=!res;
  const connFam=_sysClassifyConnector(conn);
  const connInner=connEmpty
    ? '<span class="pill-label">— Set type —</span>'
    : '<span class="pill-label">'+_lbPillIcoHTML(conn)+'<span>'+_esc(conn)+'</span></span>';   // 16jj: icon in place of the dot
  const resInner=resEmpty
    ? '<span class="pill-label">— Set resolution —</span>'
    : '<span class="pill-label">'+_esc(res).replace('x','×')+'</span>';
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  const dataAttrs='data-sys-kind="'+_esc(kind)+'" data-sys-id="'+_esc(id)+'"';
  const overCable=_sysOverCable(conn,res,opts.rf);   /* 16kz-refresh (R7) */
  const _kzA=/^adv-/.test(kind), _kb=function(what){ return _kzA?' tabindex="0" role="button" aria-haspopup="listbox" aria-label="'+what+(name?' of '+_esc(name):'')+'"':''; };   /* 16kz-refresh (H): an Advanced row's pills take Tab */
  // ── Name cell — editable input + library chevron for sources AND destinations ──
  let nameCell;
  if(kind==='src'){
    nameCell='<div class="sys-name-cell">'
      +'<input class="sys-name-input" '+dataAttrs+' value="'+_esc(name)+'" data-sys-old-name="'+_esc(name)+'" placeholder="Source name">'
      +'<button class="sys-name-chev" '+dataAttrs+' data-sys-field="src-name" title="Pick from library" aria-label="Pick from library">'
      +'<svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg>'
      +'</button>'
      +'</div>';
  } else if(kind==='dest'||kind==='aux'||kind==='iodest'||kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv'||kind==='mv'){   /* three-fixes (io Q4): the multiviewer is a name box too */
    const _advSrc=(kind==='adv-src');   // 16hm: Advanced rows are plain editable names; the chevron still offers the library
    nameCell='<div class="sys-name-cell">'
      +'<input class="sys-name-input" '+dataAttrs+' value="'+_esc(name)+'" data-sys-old-name="'+_esc(name)+'" placeholder="'+(_advSrc?'Source name':'Destination name')+'">'
      +'<button class="sys-name-chev" '+dataAttrs+' data-sys-field="'+(_advSrc?'src-name':'dst-name')+'" title="Pick from library" aria-label="Pick from library">'
      +'<svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg>'
      +'</button>'
      +'</div>';
  } else {
    /* three-fixes: no row is a plain label any more; kept for an unknown kind */
    nameCell='<div class="sys-name">'+_esc(name)+'</div>';
  }
  // ── Type cell — clickable for sources (Primary/Backup) and destinations (Destination/AUX); static for MV ──
  let typeCell;
  {
    const isSrc=(kind==='src'||kind==='adv-src');   // 16hm
    const tfield=isSrc?'src-type':'dst-type';
    const promptTxt=isSrc?'— Set machine —':'— Set device —';
    const chipChev='<span class="chip-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span>';
    if(opts.isCustomType){
      const editChev='<button class="sys-name-chev" '+dataAttrs+' data-sys-field="'+tfield+'" data-sys-value="Custom" data-sys-custom="'+_esc(opts.customVal||'')+'" title="Change type" aria-label="Change type"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></button>';
      typeCell='<div class="sys-type-cell"><input class="sys-type-input" '+dataAttrs+' data-sys-field="custom-type" value="'+_esc(opts.customVal||'')+'" placeholder="Type name…">'+editChev+'</div>';
    } else {
      const lbl=opts.typeLabel?_esc(opts.typeLabel):promptTxt;
      const emptyCls=opts.typeLabel?'':' empty';
      typeCell='<div><div class="sys-chip clickable '+typeClass+emptyCls+'" '+dataAttrs+' data-sys-field="'+tfield+'" data-sys-value="'+_esc(opts.typeRaw||'')+'"'+_kb('Type')+'><span class="chip-label">'+_lbTypeIcoHTML(isSrc,opts.typeRaw)+lbl+'</span>'+chipChev+'</div></div>';
    }
  }
  return '<div class="sys-row">'
    +(opts.mini?'<div class="sys-row-icon iog-mini-cell" title="'+_esc(icon)+' · '+_esc(name)+'">'+opts.mini+'</div>':'<div class="sys-row-icon '+iconClass+'">'+_esc(icon)+'</div>')   /* 16ky-iogrid (11.png): the item's small card picture in place of the badge */
    +nameCell
    +((kind==='adv-src')?'<div class="sys-bk-cell">'+_ioBkCellHtml(opts)+'</div>':((kind==='adv-dst'||kind==='adv-mv')?'<div></div>':''))   // 16iy: the backup column (Advanced rows)
    +'<div><div class="sys-pill clickable '+connFam+(connEmpty?' empty':'')+'" '+dataAttrs+' data-sys-field="connector" data-sys-value="'+_esc(conn)+'"'+_kb('Connector')+'>'+connInner+chev+'</div></div>'
    +typeCell
    +'<div class="sys-res-wrap">'
      +'<div class="sys-pill clickable'+(resEmpty?' empty':'')+'" '+dataAttrs+' data-sys-field="resolution" data-sys-value="'+_esc(res)+'"'+_kb('Resolution')+'>'+resInner+chev+'</div>'
    +'</div>'
    +(_kzA?'<div class="sys-res-wrap io-rf-wrap">'+_rfPillHTML(kind,id,opts.rf,name)+'</div>':'')   /* 16kz-refresh (R1): the Refresh cell, between Resolution and Notes */
    +'<div class="sys-warn-cell"><div class="sys-warn-pill'+(overCable?' active':'')+'"'+(overCable?(' title="'+(_rfNorm(opts.rf)?_esc(_rfTip(conn,res,opts.rf)):'Bandwidth exceeded, '+_esc(res).replace('x','×')+' is over '+_esc(conn)+' capacity')+'"'):'')+'></div></div>'
    +(_kzA?'<div class="io-note-wrap" style="min-width:0"><input class="sys-notes-input io-note-cell" '+dataAttrs+' data-sys-field="notes" value="'+_esc(notes)+'" placeholder="Add notes…" readonly aria-haspopup="dialog" aria-expanded="false" aria-label="Notes'+(name?' of '+_esc(name):'')+'" title="'+(notes?_esc(notes):'Add notes')+'"></div>'   /* 16kz-refresh (R5): the start of the note; a click, Enter or Space opens the box under it */
      :'<div><input class="sys-notes-input" '+dataAttrs+' data-sys-field="notes" value="'+_esc(notes)+'" placeholder="Add notes…"></div>')
    +'<div class="sys-row-actions">'
      +'<button class="sys-icon-btn reset" '+dataAttrs+' data-sys-action="reset" title="Reset metadata (keep name)" aria-label="Reset metadata (keep name)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>'
      +'<button class="sys-icon-btn del" '+dataAttrs+' data-sys-action="delete" title="Delete this row" aria-label="Delete this row"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button>'
    +'</div>'
    +'</div>';
}
function _ioBkCellHtml(opts){
  if(opts.bk==='backup') return '<button type="button" class="sys-bk-btn off" disabled title="Backup of '+_esc(opts.bkOf||'')+'" aria-label="Backup of '+_esc(opts.bkOf||'')+'">'+_IO_BK_ICON+'</button>';
  return '<button type="button" class="sys-bk-btn'+(opts.bk==='primary'?' on':'')+'" data-sys-kind="adv-src" data-sys-id="'+_esc(opts.id)+'" onclick="event.stopPropagation();_ioBackupOpen(\''+_esc(opts.id)+'\')" title="'+(opts.bk==='primary'?'Primary · backup: '+_esc(opts.bkOf||''):'Set a backup source for this input')+'" aria-label="Backup source">'+_IO_BK_ICON+'</button>';
}
function _ioAdvGlobalRowHtml(kind){
  const isSrc=(kind==='src'), isMv=(kind==='mv');
  const allKind='adv'+kind+'-all', tfield=isSrc?'src-type':'dst-type';
  const isAux=(kind==='aux');   /* 16kz-answers (A): A0, the AUX / DSM rows' own */
  const badge=isSrc?'S0':(isMv?'M0':(isAux?'A0':'D0')), label='Set for all '+(isSrc?'sources':(isMv?'multiviewers':(isAux?'AUX / DSM':'destinations')));
  const da='data-sys-kind="'+allKind+'" data-sys-id="*"';
  const _kzkb=function(what){ return ' tabindex="0" role="button" aria-haspopup="listbox" aria-label="'+what+' of every row: '+label+'"'; };   /* 16kz-refresh (H) */
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  const chipChev='<span class="chip-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span>';
  return '<div class="sys-row sys-row-global">'
    +'<div class="sys-row-icon '+(isSrc?'src-global':(isAux?'aux-global':'dst-global'))+'">'+badge+'</div>'
    +'<div class="sys-global-name">'+label+'</div>'
    +'<div></div>'   // 16iy: the backup column
    +'<div><div class="sys-pill clickable empty" '+da+' data-sys-field="connector" data-sys-value=""'+_kzkb('Connector')+'><span class="pill-label">\u2014 Set all \u2014</span>'+chev+'</div></div>'
    +'<div><div class="sys-chip clickable empty" '+da+' data-sys-field="'+tfield+'" data-sys-value=""'+_kzkb('Type')+'><span class="chip-label">\u2014 Set all \u2014</span>'+chipChev+'</div></div>'
    +'<div class="sys-res-wrap"><div class="sys-pill clickable empty" '+da+' data-sys-field="resolution" data-sys-value=""'+_kzkb('Resolution')+'><span class="pill-label">\u2014 Set all \u2014</span>'+chev+'</div></div>'
    +'<div class="sys-res-wrap io-rf-wrap">'+_rfPillHTML(allKind,'*','')+'</div>'   /* 16kz-refresh (R1): the Set for all row's Refresh */
    +'<div class="sys-warn-cell"></div>'
    +'<div class="sys-global-note">'+_kzAdvAllNote(kind)+'</div>'   /* 16kz-answers (A) */
    +'<div class="sys-row-actions"></div>'
    +'</div>';
}
function _ioRenderTabs(){
  const c=document.getElementById('io-tabs'); if(!c) return;
  const v=ioAdvanced.view;
  c.innerHTML='<span class="lb-seg" data-seg="io-view">'
    +'<button type="button" onclick="_ioSetView(\'simple\')" class="lb-seg-btn'+(v==='simple'?' on':'')+'" title="Simple, the patch follows the Video Presets">Simple</button>'
    +'<button type="button" onclick="_ioSetView(\'advanced\')" class="lb-seg-btn'+(v==='advanced'?' on':'')+'" title="Advanced, build standalone I/O patches, one per page">Advanced</button>'
    +'</span>';
  // 16hn/16ho: Advanced page tabs sit in the page bar next to the toggle, in the Wire look; the last page is a spare
  const pc=document.getElementById('io-page-tabs');
  if(pc){
    if(v!=='advanced'){ pc.innerHTML=''; pc.style.display='none'; }
    else {
      _ioAdvEnsurePages();
      const num=function(i,on){ return '<span style="font-family:var(--font-mono);opacity:'+(on?1:.55)+';font-size:9px;margin-right:4px">'+(i+1)+'</span>'; };
      let h='<div class="io-adv-pages">';
      ioAdvanced.pages.forEach(function(p,i){
        const on=(i===ioAdvanced.page);
        if(_ioAdvEditing===i){
          h+='<span style="'+_pageTabStyle(true)+';padding:3px 8px">'+num(i,true)+'<input id="io-page-rename" type="text" value="'+_esc(p.name)+'" maxlength="32" onkeydown="_ioRenameKeydown(event,'+i+')" onblur="_ioCommitRename('+i+', this.value)"></span>';
        } else {
          const pencil=on?_pageCopyBtnHTML('_ioCopyPage('+i+')')+'<span onclick="event.stopPropagation();_ioClosePage('+i+')" title="Close this page" style="cursor:pointer;display:inline-flex;align-items:center;margin-left:2px" onmouseover="this.style.color=\'var(--n-red)\'" onmouseout="this.style.color=\'\'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" width="10" height="10"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>':'';   // 16iv: × closes the page
          h+='<button type="button"'+(' class="io-ptab" data-full="'+_esc(p.name)+'"')+' onclick="_ioSetPage('+i+')" ondblclick="_ioRenamePage('+i+')" style="'+_pageTabStyle(on)+'" title="'+_esc(p.name)+', click to open, double-click to rename">'+num(i,on)+('<span class="io-ptab-nm">'+_esc(p.name)+'</span>')+pencil+'</button>';   /* 16lq-ptabs */
        }
      });
      h+='</div>';
      pc.innerHTML=h; pc.style.display='flex'; pc.style.flex='0 1 auto'; pc.style.minWidth='0'; pc.style.overflowX='auto'; pc.style.overflowY='hidden';   // 16iv: scrolls sideways past the bar's room
      const onTab=pc.querySelector('button[style*="var(--sk-pill1)"]'); if(onTab&&onTab.scrollIntoView) onTab.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  }
}
function _ioAdvTable(kind, rows, title){
  const isSrc=(kind==='src'), isMv=(kind==='mv'); const k='adv-'+kind;
  const titleCls=isSrc?'sources':(isMv?'destinations':'destinations'); const badge=isSrc?'S':(isMv?'M':'D'); const one=isSrc?'Source':(isMv?'Multiviewer':'Destination');
  // 16hq: quick-fill count box (000–999) — type how many rows this table needs; adds blanks up to the number, trims only unused trailing rows
  const countBox='<span class="io-adv-countset" title="How many '+title.toLowerCase()+' does this page need? Type a number (up to 999) and press Enter. Rows with data are never removed."><span class="io-adv-countcap">Rows</span><input class="io-adv-count" type="text" inputmode="numeric" maxlength="3" value="'+rows.length+'" data-kind="'+kind+'" onkeydown="_ioAdvCountKey(event)" onblur="_ioAdvCommitCount(this)" onclick="event.stopPropagation()" oninput="this.value=this.value.replace(/[^0-9]/g,\'\').slice(0,3)" aria-label="Number of '+title.toLowerCase()+'"></span>';
  let h='<div class="sys-section"><div class="sys-section-header"><div class="sys-section-title '+titleCls+'"><div class="strip"></div><h2>'+title+'</h2><span class="count">'+rows.length+' total</span>'+countBox+'</div></div>';
  h+='<div class="sys-cols">'+_IO_ADV_COLS+'</div><div class="io-adv-rows">'+_ioAdvGlobalRowHtml(kind);
  if(!rows.length) h+='<div class="sys-empty-row">No '+title.toLowerCase()+' on this page yet. Add one below.</div>';
  const _kzAux=(kind==='dst')?_kzAdvAuxRows(_ioAdvPage()):null; let _kzA0=false;   /* 16kz-answers (A) */
  rows.forEach(function(r,i){
    if(_kzAux&&!_kzA0&&_kzAux.has(r)){ h+=_ioAdvGlobalRowHtml('aux'); _kzA0=true; }   /* A0, just above the first AUX / DSM row */
    const raw=isSrc?_sysMachineRaw(r):_sysDeviceRaw(r); const t=isSrc?r.type:r.deviceType; const isCustom=(t==='Custom');
    const _bkp=isSrc?_ioBkPrimaryOf(rows,r):null;
    h+=_ioAdvGoneRow(r,_sysRowHtml({ icon:_lbnRowLab(_ioAdvPage(),kind,r,badge+(i+1)), mini:_iogMiniFor(kind,r,_lbnRowLab(_ioAdvPage(),kind,r,badge+(i+1))), bk:isSrc?_ioBkState(rows,r):'', bkOf:isSrc?(_ioBkPrimariesOf(rows,r).map(function(x){ return x.name||''; }).join(', ')||_ioBkBackupsOf(rows,r).map(function(x){ return x.name||''; }).join(', ')):'', iconClass:isSrc?'':'dest', name:r.name||'', conn:r.connectorType||'', typeRaw:raw, typeLabel:isCustom?(r.customType||''):raw, typeClass:isSrc?_sysMachineClass(r):_sysDeviceClass(r), isCustomType:isCustom, customVal:r.customType||'', res:r.resolution||'', rf:r.refresh||'', notes:r.notes||'', kind:k, id:r.id }));   /* 16kz-refresh (R1) */
  });
  h+='</div><div class="sys-section-footer"><button class="sys-add-btn '+(isSrc?'green':(isMv?'':'orange'))+'" onclick="_ioAdvAdd(\''+kind+'\')">+ Add '+one+'</button><div class="hint">'+((ioAdvanced&&Array.isArray(ioAdvanced.pages)&&ioAdvanced.pages.indexOf(_ioAdvPage())===0)?(isSrc?'Named sources on page 1 also appear in Simple and in Wire.':'Named rows on page 1 also appear in Simple.'):'Rows here live only on this page.')+'</div></div></div>';
  return h;
}
function _iogMiniFor(kind,r,num){
  if(!_iogMiniMap){
    const low=function(s){ return String(s||'').trim().toLowerCase(); }, mp={src:{},dst:{},mv:{}};
    try{ _sysDiscoverSources().forEach(function(n){ const o={c:_wireGetSourceMeta(n).wireColor,p:_wireSrcThumb(n)}; mp.src['='+n]=o; mp.src[low(n)]=o; }); }catch(e){}
    const th=(typeof wireThumbnails==='object'&&wireThumbnails)?wireThumbnails:{};
    _iogDests().forEach(function(s){ if(!mp.dst[low(s.name)]) mp.dst[low(s.name)]={c:_wireNodeColor('dest',s.id),p:th['dst:'+s.id]||null}; });
    ((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]).forEach(function(d){ if(d&&!mp.dst[low(d.name)]) mp.dst[low(d.name)]={c:_wireNodeColor('dsm',d.id),p:th['dsm:'+d.id]||null}; });
    ((typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests:[]).forEach(function(d){ if(d&&!mp.dst[low(d.name)]) mp.dst[low(d.name)]={c:'rgba(var(--n-cyan-rgb),.20)',p:null}; });
    ((typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]).forEach(function(m){ if(m&&!mp.mv[low(m.name)]) mp.mv[low(m.name)]={c:'#000',p:_mvPicSrc(m)}; });   /* 16la-wire-mv (N) */
    _iogMiniMap={ low:low, mp:mp }; setTimeout(function(){ _iogMiniMap=null; },0);
  }
  const nm=String((r&&r.name)||'').trim(), M=_iogMiniMap.mp[kind==='src'?'src':(kind==='mv'?'mv':'dst')], hit=M['='+nm]||M[_iogMiniMap.low(nm)];   /* VT 1 and Vt 1 are two sources: the exact name first */
  const col=hit?hit.c:(kind==='src'?'rgba(var(--n-blue-rgb),.22)':(kind==='mv'?'#000':'rgba(255,138,61,.22)'));
  const pic=(kind==='mv')?((hit&&hit.p)||_IOG_MV_PIC):(hit&&hit.p);   /* 16ky-r2b: every multiviewer row shows the multiviewer picture; 16la-wire-mv (N): its multiviewer's own one (a row that names none: picture 1) */
  const _cb=_wirePortColor(r&&r.connectorType);   /* 16mb-cablering: the row's little picture too */
  return '<span class="iog-mini'+(pic?' iog-mini-pic':'')+(kind==='mv'?' iog-mini-mv':'')+'" style="background:'+_esc(col)+(_cb?';outline:2px solid '+_cb+';outline-offset:-2px':'')+'">'+(pic?'<img src="'+pic+'" alt="" draggable="false">':_nfMini(nm))
    +(kind==='src'?'<span class="iog-mini-cable" style="background:'+_esc(_cb||col)+'"></span>':'')+'</span><span class="iog-mini-num">'+_esc(num)+'</span>';
}
function _ioAdvGoneRow(r,html){
  if(!r||r.gone!==true) return html;
  if(_bdNameIs(r.name)) return '';   /* 16kx-backdrop: its page-1 row waits, unseen and unprinted, until it is a screen again */
  return html.replace('<div class="sys-row">','<div class="sys-row io-gone" title="Not in the show any more. The row keeps its connector, type, resolution and notes, is left out of the I/O Excel, and is a normal row again the moment an item of this name is back in the show. Rebuild from Simple or the trash removes it.">');
}
