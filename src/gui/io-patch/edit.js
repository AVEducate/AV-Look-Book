/* ═══ gui/io-patch/edit.js ═══ I/O Patch, what is drawn: picking and typing on cards and rows, Set for all, reset, renaming boxes ═══ */
/* ══ 16kz-refresh (Omar 2026-09-28 ~10:35: "12 and 13 do the recommended … refresh, and all recommended", and his card
   mockup omar_14_card_mirror.png, "this one change will 10x the visual work flow"). Built exactly these:
   (H) his 12: I/O Patch ADVANCED is walked with the keyboard. Tab reaches every control of every row and of the Set for all
       rows, in reading order (name, its ▼, the backup button, connector, Type, resolution, refresh, notes, reset, delete:
       whatever the row has), with the focus ring the Simple grid shows. Enter / Space opens a menu (or the notes box), the
       arrows walk a menu, Enter picks, Escape closes it and the focus stays on its control, as on the Simple grid (the
       grid's own key handler serves both). A redraw gives the focus back to the same control of the same row (_kfSpot /
       _kfRefocus), so Tab no longer drops off the page after the Rows box (its blur redrew the page under the Tab).
   (I) his 13: the name drawn on a card's picture (the I/O Patch grid cards, Wire's side-panel cards, the Advanced rows'
       small pictures) breaks only between words; a word too long for the line shrinks (a card: 13 px down to 8 px) instead
       of breaking; the upload mark never sits on the name's first letter (the lines move down below it, a size smaller
       when they would then reach the badge). _nfFit lays the lines out with the page's own font; the markup is inline, so
       no new CSS rule reaches an export. A word too long even at 8 px (an id) breaks after its hyphens, else ends in …
       The phone's Wire cards are not touched (a wider picture there).
   (J) his R1-R7: a REFRESH column on every I/O Patch Advanced page, between Resolution and Notes, for sources, destinations,
       AUX / DSM, I/O-only destinations, multiviewers and the Set for all rows (S0 / D0 / A0 / M0). The menu: Custom…,
       — Clear —, 23.98 … 120 (_rfOptions); Custom… types a number in place (_rfAsk: a positive number, up to 3 decimals, else
       refused with the reason). Stored as the number's text in `refresh`: on a page-1 row that mirrors a show item it is the
       item's OWN value (refresh sits with Type and notes in _ioP1Fields, 16ky-r3), on pages 2+ the row's own; saved in the
       file, one undo step, Save lit; older files open with none. The I/O Excel prints a Refresh column after Resolution on
       every tab; the Look Book's I/O pages print "1920x1080 · 59.94" only when one is set; the phone's I/O cards get a
       Refresh box next to Resolution. The Notes cell is narrow (the start of the note, … when cut) and opens a box under
       it (_nwOpen). The red bandwidth pill counts a refresh rate when one is set (_RF_CAP); a row without one is judged
       exactly as before.
   (K) his mockup: a DESTINATION, AUX / DSM, I/O-only destination or MULTIVIEWER card is mirrored: its picture on the RIGHT,
       the name / resolution / cable type column on the LEFT, and under the picture the random-colour button on the left and
       the colour bar on the right (the card's outside edge). The picture is NOT mirrored. The markup is written in that
       order, so Tab reads the card left to right. Where: the I/O Patch Simple grid and Wire's side-panel cards (Simple and
       Advanced). The + Add cards are NOT mirrored (16kz-fix: Omar's correction of 22:00, "should keep the plus box on the
       left still"): all four kept the + box on the left (until 16la-colour-mv (T):
       each + Add card is an outline of its section's card, its picture box on the left for a source, on the right for the others).
       Not: the phone, the Advanced mini pictures (the Wire drawing's tiles follow the cards since 16la-wire-mv (M)).
   (L) Omar's four answers of 2026-09-28 ~18:50 ("all recommended"), on top of 16kz-answers:
       (L1) the LAST SCREEN is never deleted: when every other destination is a backdrop (or there is no other), every
            delete refuses it with "A show needs at least one screen": the I/O Patch card's trash and the Remove Destination
            window (_sysRowDelete), the Video Presets table's ✕ and Destination Properties' Remove Globally (deleteScreen; no key
            deletes a destination, round 3), Edit Show Info / Quick Setup taking the count down (qsAdjust; Build / Update refuse such a list
            too, 16kz-answers), the phone's − DEST (mbRemoveDest). Undo / Redo never restore a step with no screen while
            the show has one (a show that already has none, an older file, undoes as before).
       (L2) ADD › Destination refuses a name another output already has (the 16kz-answers (C) rule and alert); the window
            stays open with its own name back in the box.
       (L3) kept: a name a preset gives an output counts as used for every other output in every preset (16kz-answers).
       (L4) Wire Advanced's hand-made destination / AUX cards refuse a SHOW output's name the same way (the alert, the old
            name back, no undo step); two hand-made cards keep today's numbering apart (New Destination 2); a new
            hand-made card is never given a show output's name. ══ */
var _RF_LIST=['23.98','24','25','29.97','30','50','59.94','60','120'];
/* ── (J) R5: the Notes cell of an Advanced row is narrow (the start of the note, … when cut); a click, Enter or Space
   opens a box right under it (above it when there is no room below: it never covers its own cell) with the whole note.
   Enter or a click outside saves it and closes (one undo step when it changed); Escape puts back what was there; Tab
   saves and moves on. ── */
var _nwPop=null;
/* ── the I/O Patch Type menu of a destination row: Backdrop after Stream ── */
function _bdTypeOpts(opts,trigger){
  if(!trigger||!trigger.dataset||!(trigger.dataset.sysKind==='dest'||(trigger.dataset.sysKind==='adv-dst'&&typeof _ioP1Screen==='function'&&!!_ioP1Screen(trigger.dataset.sysId)))) return opts;   /* 16ky-r3 (I): also a page-1 row of a real screen on I/O Patch Advanced (Omar: "Correct") */
  var _kzT=(trigger.dataset.sysKind==='dest')?_kzOutOf('dest',trigger.dataset.sysId):_ioP1Screen(trigger.dataset.sysId);
  if(_kzLastScreen(_kzT)) return opts.concat([{value:_BD_TYPE,label:'Backdrop',family:'backdrop',meta:_KZ_ONE_SCREEN,disabled:true,tip:_KZ_ONE_SCREEN}]);   /* 16kz-answers (F): greyed, never picked */
  return opts.concat([{value:_BD_TYPE,label:'Backdrop',family:'backdrop',meta:'scenic · no video'}]);
}
function _rfOptions(){ return [{value:'__custom__',label:'Custom…',custom:true},{value:'',label:'— Clear —'}].concat(_RF_LIST.map(function(v){ return {value:v,label:v}; })); }
function _rfWrite(kind,id,v){
  if(/^adv(src|dst|aux|mv)-all$/.test(kind)){ _ioAdvApplyToAll(kind,'refresh',{value:v,later:true}); return; }
  _sysSetMeta(kind,id,'refresh',v);
  if(kind==='src') _kxSrcRowRf(id,v);   /* 16kz-fix (R4) */
}
/* R2: Refresh › Custom…: the pill becomes a box in place (the connector's Custom… look), holding a typed rate the row
   already has; Enter or leaving it writes a positive number (up to 3 decimals) as a pick would (one undo step, Save lit);
   anything else is refused with the reason and nothing is written; an empty or unchanged box, or Escape (the 16ks rule
   puts the old text back), puts the pill back. The focus goes back to the pill (or on to where Tab / a click sent it). */
function _rfAsk(trigger){
  const cell=trigger&&trigger.parentNode; if(!cell) return;
  const cur=_rfNorm(trigger.dataset.sysValue), pre=(cur&&_RF_LIST.indexOf(cur)<0)?cur:'';
  trigger.classList.remove('open','menu-above');
  const wrap=document.createElement('div'); wrap.className='sys-type-cell sys-conn-ask io-rf-ask';
  const inp=document.createElement('input'); inp.type='text'; inp.className='sys-type-input'; inp.setAttribute('value',pre);
  inp.setAttribute('inputmode','decimal'); inp.setAttribute('autocomplete','off'); inp.spellcheck=false;
  inp.placeholder='Hz'; inp.setAttribute('aria-label','Type a refresh rate in hertz: a positive number, up to 3 decimals');
  inp.dataset.sysKind=trigger.dataset.sysKind||''; inp.dataset.sysId=trigger.dataset.sysId||''; inp.dataset.sysField='custom-rf';
  inp._rfPill=trigger; wrap.appendChild(inp); cell.replaceChild(wrap,trigger);
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); inp.blur(); } });
  inp.addEventListener('blur',function(e){ _rfCommit(inp,e&&e.relatedTarget); });
  try{ inp.focus(); inp.select(); }catch(e){}
  setTimeout(function(){ if(inp.isConnected&&!inp.dataset.sysDone&&document.activeElement!==inp){ inp.focus(); inp.select(); } },0);
}
function _kfFocusField(kind,id,field){
  const host=document.getElementById('io-adv'); if(!host) return false;
  const t=Array.prototype.find.call(host.querySelectorAll('[data-sys-field="'+field+'"]'),function(x){ return x.dataset.sysKind===kind&&x.dataset.sysId===id&&x.tabIndex>=0; });
  if(t){ try{ t.focus({preventScroll:true}); }catch(e){} return true; } return false;
}
function _kfTabbables(host){ return Array.prototype.filter.call(host.querySelectorAll('input,button,textarea,select,[tabindex]'),function(e){ return e.tabIndex>=0&&!e.disabled&&e.getClientRects().length>0; }); }
function _nwCell(kind,id){ const host=document.getElementById('io-adv'); return host?(Array.prototype.find.call(host.querySelectorAll('.io-note-cell'),function(x){ return x.dataset.sysKind===kind&&x.dataset.sysId===id; })||null):null; }
function _nwPlace(){
  const w=_nwPop; if(!w) return; let cell=w.cell;
  if(!cell||!cell.isConnected){ cell=_nwCell(w.kind,w.id); if(!cell) return; w.cell=cell; cell.classList.add('open'); }
  const r=cell.getBoundingClientRect(), pw=Math.max(320,Math.round(r.width)), vw=window.innerWidth, vh=window.innerHeight;
  w.pop.style.width=pw+'px';
  const ph=w.pop.offsetHeight; let left=Math.round(r.left), top=Math.round(r.bottom+4);
  if(left+pw>vw-8) left=Math.max(8,vw-pw-8);
  if(top+ph>vh-8&&r.top-4-ph>=8) top=Math.round(r.top-4-ph);
  w.pop.style.left=left+'px'; w.pop.style.top=top+'px';
}
/* 16kz-fix (J R5): the box shows the WHOLE note: it is as tall as the note, as far as the room below or above its cell allows
   (it never covers its own cell); only a note taller than that scrolls. Run when it opens and as you type. */
function _nwFit(){
  const w=_nwPop; if(!w) return; const ta=w.ta;
  _nwPlace();   /* its width first: the note wraps to it */
  const cell=(w.cell&&w.cell.isConnected)?w.cell:_nwCell(w.kind,w.id); if(!cell) return;
  const r=cell.getBoundingClientRect(), vh=window.innerHeight;
  ta.style.height='';
  const base=ta.offsetHeight, extra=w.pop.offsetHeight-base, bord=base-ta.clientHeight;
  const room=Math.max(r.top-4-8,vh-8-(r.bottom+4))-extra, need=ta.scrollHeight+bord;
  if(need>base) ta.style.height=Math.max(base,Math.min(need,room))+'px';
  _nwPlace();
}
function _nwOpen(cell){
  if(!cell||!cell.isConnected) return;
  if(_nwPop) _nwCommit(null,false);
  if(typeof _sysCloseMenu==='function') _sysCloseMenu();
  const d=cell.dataset, full=String(cell.value||''), lab=cell.getAttribute('aria-label')||'Notes';
  const pop=document.createElement('div'); pop.className='io-note-pop'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label',lab);
  const ta=document.createElement('textarea'); ta.className='io-note-ta'; ta.value=full; ta.defaultValue=full; ta.rows=3; ta.placeholder='Add notes…'; ta.setAttribute('aria-label',lab);
  const hint=document.createElement('div'); hint.className='io-note-hint'; hint.textContent='Enter saves · Escape puts it back';
  pop.appendChild(ta); pop.appendChild(hint); document.body.appendChild(pop);
  _nwPop={pop:pop,ta:ta,cell:cell,kind:d.sysKind||'',id:d.sysId||'',was:full,done:false};
  cell.classList.add('open'); cell.setAttribute('aria-expanded','true');
  _nwFit();   /* 16kz-fix (R5): as tall as the whole note, then placed */
  ta.addEventListener('input',function(){ if(/[\r\n]/.test(ta.value)){ const p=ta.selectionStart; ta.value=ta.value.replace(/\r\n?|\n/g,' '); try{ ta.setSelectionRange(p,p); }catch(e){} } _nwFit(); });   /* 16kz-fix: a note is one line (a pasted line break is a space); the box grows as you type */
  ta.addEventListener('keydown',function(e){
    if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); e.stopPropagation(); _nwCommit(null,true); }   /* 16kz-fix: Shift+Enter saves too (it stored a line break the cell cannot show) */
    else if(e.key==='Tab'){ e.preventDefault(); e.stopPropagation(); _nwCommit(null,false,e.shiftKey?-1:1); }
  });
  ta.addEventListener('blur',function(e){ const w=_nwPop; if(!w||w.ta!==ta||w.done) return; const n=e.relatedTarget; if(n&&pop.contains(n)) return; _nwCommit(n,!n&&!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down)); });   /* a press outside keeps the focus where it lands; Escape (the 16ks rule blurs the box) gives it back to the cell */
  window.addEventListener('scroll',_nwPlace,true); window.addEventListener('resize',_nwPlace);
  try{ ta.focus(); const L=ta.value.length; ta.setSelectionRange(L,L); }catch(e){}
}
function _nwTeardown(w){
  if(_nwPop===w) _nwPop=null;
  window.removeEventListener('scroll',_nwPlace,true); window.removeEventListener('resize',_nwPlace);
  if(w&&w.pop&&w.pop.parentNode) w.pop.parentNode.removeChild(w.pop);
  const c=(w&&w.cell&&w.cell.isConnected)?w.cell:(w?_nwCell(w.kind,w.id):null); if(c){ c.classList.remove('open'); c.setAttribute('aria-expanded','false'); }
}
function _nwTabFrom(kind,id,dir){
  const host=document.getElementById('io-adv'), c=_nwCell(kind,id); if(!host||!c) return;
  const all=_kfTabbables(host), i=all.indexOf(c), t=all[i+dir];
  try{ if(t){ t.focus(); if(t.tagName==='INPUT'&&t.type==='text'&&t.select) t.select(); } else c.focus(); }catch(e){}
}
function _sysFocusTypeInput(id){ setTimeout(function(){ const inps=document.querySelectorAll('#sys-overlay .sys-type-input'); for(const inp of inps){ if(inp.dataset.sysId===String(id)){ inp.focus(); inp.select(); break; } } },0); }
/* Connector › Custom…: the pill becomes a box in place (the look of a typed Type cell), holding the row's own typed connector
   when it has one, so a typo is fixed right there. Enter or a click away writes it through the same setters as a menu pick
   (one undo step, the Save light, Advanced page 1 and Simple follow each other) and remembers the name; an empty or unchanged
   box, or Escape (the 16ks rule puts the old text back), puts the pill back and writes nothing. A Set-for-all row gives it to
   every row in one undo step. The redraw waits for the press that left the box (_sysRenderAfterPress), so that click lands. */
function _sysConnAsk(trigger){
  const cell=trigger&&trigger.parentNode; if(!cell) return;
  const cur=String(trigger.dataset.sysValue||''); const pre=(cur&&!_sysConnBuiltIn(cur))?cur:'';
  trigger.classList.remove('open','menu-above');
  const wrap=document.createElement('div'); wrap.className='sys-type-cell sys-conn-ask';
  const inp=document.createElement('input'); inp.type='text'; inp.className='sys-type-input'; inp.setAttribute('value',pre);
  inp.placeholder='Type name…'; inp.setAttribute('aria-label','Type your own connector');
  inp.dataset.sysKind=trigger.dataset.sysKind||''; inp.dataset.sysId=trigger.dataset.sysId||''; inp.dataset.sysField='custom-conn';
  inp._sysPill=trigger; wrap.appendChild(inp); cell.replaceChild(wrap,trigger);
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } });
  inp.addEventListener('blur',function(e){ _sysConnCommit(inp,e&&e.relatedTarget); });   /* 16kw-fix: where the focus went */
  try{ inp.focus(); inp.select(); }catch(e){}
  setTimeout(function(){ if(inp.isConnected&&!inp.dataset.sysDone&&document.activeElement!==inp){ inp.focus(); inp.select(); } },0);
}
/* three-fixes (io Q6): "Set for all" > Type > "Custom..." asks for the name ONCE. The Set-for-all cell becomes the same
   inline box a single row uses; Enter / click away applies the typed name to every row through the bulk path below
   (one undo step). An empty box, or Escape (the 16ks rule puts the empty text back and leaves the box), puts the chip
   back and writes nothing. Returns true when it took the pick. */
function _sysAllCustomAsk(allKind,field,opt){
  if(!(field==='src-type'||field==='dst-type')||!opt||!opt.custom||opt.customName) return false;
  const chip=document.querySelector('#sys-overlay .sys-row-global .sys-chip[data-sys-kind="'+allKind+'"]');
  if(!chip||!chip.parentNode) return false;
  const cell=chip.parentNode;
  chip.classList.remove('open','menu-above');   /* three-fixes fix: the chip is kept as it is, to go back in place when nothing is typed */
  cell.innerHTML='<div class="sys-type-cell"><input class="sys-type-input" data-sys-kind="'+_esc(allKind)+'" data-sys-id="*" data-sys-field="custom-type" value="" placeholder="Type name…"></div>';
  const _box=cell.querySelector('.sys-type-input'); if(_box) _box._sysChip=chip;
  setTimeout(function(){ const inp=cell.querySelector('.sys-type-input'); if(inp&&inp.isConnected){ inp.focus(); inp.select(); } },0);
  return true;
}
/* 16kw-fix: the connector box redraws its row when it commits; the box the focus went to (Tab, or a click into it) is
   replaced by that redraw, so the focus goes to the same box in the new row (a Tab selects its text as a Tab does). */
function _sysRefocusTwin(el,byKey){
  if(!el||el.isConnected||!el.tagName) return;
  const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return;
  const d=el.dataset||{}, cls=String(el.className||'').split(/\s+/)[0];
  const tw=Array.prototype.find.call(document.querySelectorAll('#sys-overlay '+el.tagName.toLowerCase()+(cls?'.'+cls:'')),function(x){ const e=x.dataset; return e.sysKind===d.sysKind&&e.sysId===d.sysId&&e.sysField===d.sysField&&e.sysAction===d.sysAction; });
  if(!tw) return;
  try{ tw.focus(); if(/^(INPUT|TEXTAREA)$/.test(tw.tagName)){ if(byKey) tw.select(); else { const n=String(tw.value||'').length; tw.setSelectionRange(n,n); } } }catch(e){}
}
/* Same rule as Wire and Video Presets: two sources never share a name. */
function _sysRenameBlocked(oldName,newName,inputEl){
  const o=String(oldName||''), n=String(newName||'').trim(); if(!o||!n||o===n) return false;
  const clash=(typeof _sysDiscoverSources==='function'?_sysDiscoverSources():[]).some(function(x){ return x!==o&&String(x).trim().toLowerCase()===n.toLowerCase(); });
  if(!clash){ if(_lbsSrcNameRefused(n,o)){ if(inputEl){ inputEl.value=o; inputEl.dataset.sysOldName=o; } return true; } return false; }   /* 16ls-onename */
  if(inputEl){ inputEl.value=o; inputEl.dataset.sysOldName=o; }
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Name in use',message:'"'+n+'" is already a source in this show. Pick another name, or rename that one first.'});
  return true;
}

function _sysHandleSourceRename(oldName,newName,inputEl){
  if(_sysRenameBlocked(oldName,newName,inputEl)) return;
  if(!oldName||!newName||oldName===newName){
    if(inputEl) inputEl.dataset.sysOldName=newName;
    return;
  }
  // 2026-06-15: no modal — the footer "Apply to" pill governs scope (matches the
  // AUX/DSM toggle). Globally = rename everywhere; Only Here = System-Mode only
  // (preset references keep the old name). Default pill state is Globally.
  if(true){
    var _globalScope=!(_sysScope&&_sysScope.src==='local');
    if(_globalScope) _sysApplyGlobalRename(oldName,newName);
    else _sysApplyLocalRename(oldName,newName);
    if(inputEl) inputEl.dataset.sysOldName=newName;
    _sysRender();
    return;
  }
  // ── legacy modal (no longer reached) ──────────────────────────────────
  const safe=_esc(newName);
  const safeOld=_esc(oldName);
  const html=
    '<div class="sys-modal-overlay" id="sys-rename-overlay">'
    +'<div class="sys-modal" style="max-width:480px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Rename Source</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseRenameModal(true)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body">'
      +'<p class="confirm-msg">Renaming <strong>'+safeOld+'</strong> to <strong>'+safe+'</strong>.<br><br>'
      +'<strong>Apply Globally</strong> — replace the name everywhere in the show (all preset layers, backgrounds, and AUX/DSM assignments).<br>'
      +'<strong>Just Here</strong> — only rename in System Mode. Preset references stay as the old name.</p>'
    +'</div>'
    +'<div class="sys-modal-footer">'
      +'<button class="sys-modal-btn" onclick="_sysCloseRenameModal(true)">Cancel</button>'
      +'<button class="sys-modal-btn" id="sys-rename-local">Just Here</button>'
      +'<button class="sys-modal-btn primary" id="sys-rename-global">Apply Globally</button>'
    +'</div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-rename-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-rename-overlay') _sysCloseRenameModal(true);
  });
  document.addEventListener('keydown',_sysRenameEscClose);
  document.getElementById('sys-rename-global').onclick=function(){
    _sysApplyGlobalRename(oldName,newName);
    if(inputEl) inputEl.dataset.sysOldName=newName;
    _sysCloseRenameModal(false);
    _sysRender();
  };
  document.getElementById('sys-rename-local').onclick=function(){
    _sysApplyLocalRename(oldName,newName);
    if(inputEl) inputEl.dataset.sysOldName=newName;
    _sysCloseRenameModal(false);
    _sysRender();
  };
}
function _sysUpdateScopePill(section){
  var el=document.getElementById('sys-scope-'+section);
  if(!el) return;
  var g=!(_sysScope&&_sysScope[section]==='local');
  var segs=el.querySelectorAll('[data-scope]');
  if(segs.length){ segs.forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-scope')===(g?'global':'local')); }); return; }
  el.classList.toggle('global',g);
  el.classList.toggle('local',!g);
  el.textContent=g?'Globally':'Only Here';
}

// ── Remove Destination (covers screens + dsms, not MV) ──────────────
function _sysOpenRemoveDestModal(only){   /* 16ky-r2b: only==='dst' = the Destinations title's Remove (no AUX; the grid's destinations) */
  const items=[];
  if(typeof screens!=='undefined'&&Array.isArray(screens)){
    screens.forEach(function(s,i){   /* 16kx-r3 (K): numbered without the backdrops (Omar: "no number count drops by one"), one number per destination in the whole show */
      if(_bdIs(s)) return;   /* 16kx-backdrop */
      items.push({
        kind:'dest', id:s.id, slot:'Destination '+_bdNo(s),
        name:s.name||'(unnamed)',
        meta:(s.connectorType||'\u2014')+' \u00b7 '+((s.w&&s.h)?(s.w+'\u00d7'+s.h):'\u2014')
      });
    });
  }
  if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
    dsms.forEach(function(d,i){
      const tlabel=(typeof _sysResolveDsmType==='function')?_sysResolveDsmType(d):'AUX';
      items.push({
        kind:'aux', id:d.id, slot:tlabel+' '+_lbnOutNo('aux',d),
        name:d.name||'(unnamed)',
        meta:(d.connectorType||'\u2014')+' \u00b7 '+((d.w&&d.h)?(d.w+'\u00d7'+d.h):'\u2014')+' \u00b7 '+tlabel
      });
    });
  }
  if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)){
    _lbhcIoOuts(false).forEach(function(d,i){   /* 16lp-wirecards: the I/O-only AUX are in Remove AUX */
      items.push({ kind:'iodest', id:d.id, slot:'I/O '+(i+1), name:d.name||'(unnamed)',
        meta:(d.connectorType||'\u2014')+' \u00b7 '+((d.w&&d.h)?(d.w+'\u00d7'+d.h):'\u2014')+' \u00b7 I/O-only' });
    });
  }
  if(only==='dst'){ const _ok=new Set(_iogDests().map(function(s){ return s.id; })); for(let _i=items.length-1;_i>=0;_i--){ const _it=items[_i]; if(_it.kind==='aux'||(_it.kind==='dest'&&!_ok.has(_it.id))) items.splice(_i,1); } }
  let body;
  if(items.length===0){
    body='<div class="sys-picker-empty">'+(only==='dst'?'No destinations to remove yet.':'No destinations or AUXes to remove yet.')+'</div>';
  } else {
    const list=items.map(function(it,i){
      return '<div class="sys-src-picker-item" data-rm-kind="'+_esc(it.kind)+'" data-rm-id="'+_esc(it.id)+'" data-rm-name="'+_esc(it.name)+'">'
        +'<div class="picker-icon" style="background:rgba(255,138,61,0.08);border-color:rgba(255,138,61,0.35);color:var(--n-orange)">'+_esc(it.slot.split(' ')[0].slice(0,3))+'</div>'
        +'<div class="picker-info"><div class="picker-name">'+_esc(it.name)+'</div><div class="picker-meta">'+_esc(it.slot)+' \u00b7 '+_esc(it.meta)+'</div></div>'
        +'<div class="picker-arrow"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>'
        +'</div>';
    }).join('');
    body='<p class="muted">'+(only==='dst'?'Pick a destination to remove.':'Pick a destination or AUX to remove.')+' Removal is permanent and scrubs preset references (positions, layers, backgrounds, AUX/DSM content).</p>'
      +'<div class="sys-src-picker">'+list+'</div>';
  }
  const html=
    '<div class="sys-modal-overlay" id="sys-rmdest-overlay">'
    +'<div class="sys-modal" style="max-width:560px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Remove Destination</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseRemoveDestModal()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body">'+body+'</div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" onclick="_sysCloseRemoveDestModal()">Cancel</button></div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-rmdest-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-rmdest-overlay') _sysCloseRemoveDestModal();
  });
  document.addEventListener('keydown',_sysRmDestEscClose);
  document.querySelectorAll('#sys-rmdest-overlay .sys-src-picker-item').forEach(function(it){
    it.addEventListener('click',function(){
      const kind=it.dataset.rmKind;
      const id=it.dataset.rmId;
      const name=it.dataset.rmName;
      _sysCloseRemoveDestModal();
      // Delegate to the existing per-row delete (gives a confirm modal
      // with the proper scrub logic for either dest or aux).
      if(typeof _sysRowDelete==='function') _sysRowDelete(kind,id);
    });
  });
}

// ── Remove MV (Multiviewer picker) ───────────────────────────────────
// \u2500\u2500 Remove AUX (AUX/DSM picker) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
function _sysOpenRemoveAUXModal(){
  const items=[];
  if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
    dsms.forEach(function(d,i){
      const tlabel=(typeof _sysResolveDsmType==='function')?_sysResolveDsmType(d):'AUX';
      items.push({ id:d.id, slot:tlabel+' '+_lbnOutNo('aux',d), name:d.name||'(unnamed)',
        meta:(d.connectorType||'\u2014')+' \u00b7 '+((d.w&&d.h)?(d.w+'\u00d7'+d.h):'\u2014')+' \u00b7 '+tlabel });
    });
  }
  _lbhcIoOuts(true).forEach(function(d,i){ items.push({ kind:'iodest', id:d.id, slot:'I/O AUX '+(i+1), name:d.name||'(unnamed)', meta:(d.connectorType||'\u2014')+' \u00b7 '+((d.w&&d.h)?(d.w+'\u00d7'+d.h):'\u2014')+' \u00b7 I/O-only' }); });   /* 16lp-wirecards */
  let body;
  if(items.length===0){
    body='<div class="sys-picker-empty">No AUX / DSM outputs to remove yet. Use <strong>Add AUX</strong> to create one.</div>';
  } else {
    const list=items.map(function(it){
      return '<div class="sys-src-picker-item"'+(it.kind?' data-rm-kind="'+_esc(it.kind)+'"':'')+' data-rm-id="'+_esc(it.id)+'" data-rm-name="'+_esc(it.name)+'">'   /* 16lp-wirecards */
        +'<div class="picker-icon" style="background:rgba(255,224,74,0.10);border-color:rgba(255,224,74,0.4);color:var(--n-yellow)">'+_esc(it.slot.split(' ')[0].slice(0,3))+'</div>'
        +'<div class="picker-info"><div class="picker-name">'+_esc(it.name)+'</div><div class="picker-meta">'+_esc(it.slot)+' \u00b7 '+_esc(it.meta)+'</div></div>'
        +'<div class="picker-arrow"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>'
        +'</div>';
    }).join('');
    body='<p class="muted">Pick an AUX / DSM to remove. Removal is permanent and scrubs its content, per-preset names, and enable flags from every preset.</p>'
      +'<div class="sys-src-picker">'+list+'</div>';
  }
  const html=
    '<div class="sys-modal-overlay" id="sys-rmaux-overlay">'
    +'<div class="sys-modal" style="max-width:560px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Remove AUX / DSM</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseRemoveAUXModal()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body">'+body+'</div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" onclick="_sysCloseRemoveAUXModal()">Cancel</button></div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-rmaux-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-rmaux-overlay') _sysCloseRemoveAUXModal();
  });
  document.addEventListener('keydown',_sysRmAUXEscClose);
  document.querySelectorAll('#sys-rmaux-overlay .sys-src-picker-item').forEach(function(it){
    it.addEventListener('click',function(){
      const id=it.dataset.rmId;
      _sysCloseRemoveAUXModal();
      if(typeof _sysRowDelete==='function') _sysRowDelete(it.dataset.rmKind||'aux',id);   /* 16lp-wirecards: an I/O-only AUX */
    });
  });
}

function _sysOpenRemoveMVModal(){
  if(typeof multiviewers==='undefined'||!Array.isArray(multiviewers)||multiviewers.length===0){
    if(typeof showAlert==='function'){
      showAlert({variant:'info',title:'No Multiviewer',message:'There\'s no Multiviewer to remove right now. Use Add MV to create one.'});
    }
    return;
  }
  // Single MV — skip picker, go straight to confirm
  // Multiple — show picker
  const items=multiviewers.map(function(m,i){
    return '<div class="sys-src-picker-item" data-rm-id="'+_esc(m.id)+'">'
      +'<div class="picker-icon" style="background:rgba(255,224,74,0.08);border-color:rgba(255,224,74,0.35);color:var(--n-yellow)">MV</div>'
      +'<div class="picker-info"><div class="picker-name">'+_esc(m.name||'(unnamed)')+'</div><div class="picker-meta">'+_esc(m.connectorType||'MV')+' \u00b7 '+_esc(m.resolution||'\u2014')+'</div></div>'
      +'<div class="picker-arrow"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>'
      +'</div>';
  }).join('');
  const html=
    '<div class="sys-modal-overlay" id="sys-rmmv-overlay">'
    +'<div class="sys-modal" style="max-width:520px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Remove Multiviewer</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseRemoveMVModal()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body">'
      +'<p class="muted">Pick a Multiviewer to remove.</p>'
      +'<div class="sys-src-picker">'+items+'</div>'
    +'</div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" onclick="_sysCloseRemoveMVModal()">Cancel</button></div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-rmmv-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-rmmv-overlay') _sysCloseRemoveMVModal();
  });
  document.addEventListener('keydown',_sysRmMVEscClose);
  document.querySelectorAll('#sys-rmmv-overlay .sys-src-picker-item').forEach(function(it){
    it.addEventListener('click',function(){
      const id=it.dataset.rmId;
      _sysCloseRemoveMVModal();
      if(typeof _sysRowDelete==='function') _sysRowDelete('mv',id);
    });
  });
}

// ── Remove Source — picker + scope choice modal ───────────────────────
// Pattern matches the Rename modal: user picks a source, then chooses
// "Apply Globally" (remove from sources[], customLibrary[], and scrub
// all preset references — full hard delete) or "Just Here" (clear only
// the System metadata; auto-discovery may re-surface the name with
// empty fields if it's still used in presets).
function _sysOpenRemoveSourceModal(){
  const sourceNames=((typeof _sysDiscoverSources==='function')?_sysDiscoverSources():[]).filter(function(nm){ const m=_sysGetSourceMeta(nm); return !!(m&&m.ioOnly)&&!_lbvInPresets(nm)&&!_srcIoOff(nm); });   /* 16lc-vpvideo: one a preset uses leaves with the presets; 16lo-delwin: not one off the patch */   // 16jh: only I/O-only sources leave from here; a preset source leaves with the presets
  let body;
  if(sourceNames.length===0){
    body='<div class="sys-picker-empty">Nothing to remove here. Only sources added on this patch (I/O-only) can be removed; a source that lives in the presets leaves when it leaves the presets.</div>';
  } else {
    const items=sourceNames.map(function(nm,i){
      const meta=(typeof _sysGetSourceMeta==='function')?_sysGetSourceMeta(nm):{};
      const conn=meta.connectorType||'\u2014';
      const res=(meta.resolution||'\u2014').replace('x','\u00d7');
      const _mr2=(typeof _sysMachineRaw==='function')?_sysMachineRaw(meta):'';
      const srcType=(_mr2==='Custom')?(meta.customType||'Custom'):(_mr2||'\u2014');
      return '<div class="sys-src-picker-item" data-src-name="'+_esc(nm)+'">'
        +'<div class="picker-icon">S'+_lbnSrcNo(nm)+'</div>'   /* 16lc-vpcards-fix (E2) */
        +'<div class="picker-info"><div class="picker-name">'+_esc(nm)+'</div><div class="picker-meta">'+_esc(conn)+' \u00b7 '+_esc(res)+' \u00b7 '+srcType+'</div></div>'
        +'<div class="picker-arrow"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></div>'
        +'</div>';
    }).join('');
    body='<p class="muted">Pick an I/O-only source to remove. It leaves this patch, Wire and Advanced page 1. Undo brings it back.</p>'
      +'<div class="sys-src-picker">'+items+'</div>';
  }
  const html=
    '<div class="sys-modal-overlay" id="sys-remove-overlay">'
    +'<div class="sys-modal" style="max-width:520px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Remove Source</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseRemoveSourceModal()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body">'+body+'</div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" onclick="_sysCloseRemoveSourceModal()">Cancel</button></div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-remove-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-remove-overlay') _sysCloseRemoveSourceModal();
  });
  document.addEventListener('keydown',_sysRemoveEscClose);
  document.querySelectorAll('#sys-remove-overlay .sys-src-picker-item').forEach(function(item){
    item.addEventListener('click',function(){
      const nm=item.dataset.srcName;
      _sysCloseRemoveSourceModal();
      _lbDelAsk('src',nm,'io'); return;
    });
  });
}


function _sysCloseScopeRemoveModal(){
  const o=document.getElementById('sys-rmscope-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysScopeRemoveEsc);
}
function _sysScopeRemoveEsc(e){if(e.key==='Escape') _sysCloseScopeRemoveModal();}
