/* ═══ engine/names.js ═══ rules for any name: next free default name, clashes, capitals, length, refusing a used name, a rename that reaches everywhere ═══ */
function _kzNameInUse(n,what){ if(typeof showAlert==='function') showAlert({variant:'warning',title:'Name in use',message:'"'+n+'" is already '+what+'. Pick another name, or rename that one first.'}); }
/* may this destination / AUX / multiviewer take that name? true = refused, and the alert is up */
function _kzOutNameWho(self,newName){ var n=String(newName==null?'':newName).trim(); if(!n||!self||_kzLow(self.name)===n.toLowerCase()) return ''; return _kzOutTaken(self)[n.toLowerCase()]||''; }   /* its own name, in any capitals, is free */
function _kzOutNameRefused(self,newName){ var w=_kzOutNameWho(self,newName); if(!w) return false; _kzNameInUse(String(newName).trim(),w); return true; }
/* 1. the name: BACKDROP, BACKDROP 2 ... the first one no other destination, AUX / DSM, I/O-only destination or
   multiviewer is using (a preset's own name for a destination counts too) */
function _bdTaken(exceptSid){
  var t={}, add=function(n){ n=String(n||'').trim().toLowerCase(); if(n) t[n]=1; };
  (Array.isArray(screens)?screens:[]).forEach(function(s){ if(s&&s.id!==exceptSid) add(s.name); });
  (Array.isArray(presets)?presets:[]).forEach(function(p){ if(p&&p.screenName) Object.keys(p.screenName).forEach(function(k){ if(k!==exceptSid) add(p.screenName[k]); }); });
  [typeof dsms!=='undefined'?dsms:null, typeof ioDests!=='undefined'?ioDests:null, typeof multiviewers!=='undefined'?multiviewers:null].forEach(function(l){ (Array.isArray(l)?l:[]).forEach(function(o){ if(o) add(o.name); }); });
  return t;
}
function _bdAutoName(cur,taken){
  var c=String(cur||'').trim();
  if(/^backdrop( \d+)?$/i.test(c)&&!taken[c.toLowerCase()]) return c.toUpperCase();   /* 16kx-r2fix: in capitals */   /* already a backdrop name nobody else has: kept */
  for(var n=1;n<10000;n++){ var nm='BACKDROP'+(n>1?' '+n:''); if(!taken[nm.toLowerCase()]) return nm; }
  return 'BACKDROP';
}
/* ══ 16ky-r4fix (2026-09-28, after the round-4 attacks)
   D1: a new or unnamed destination's default name is its number (counted without the backdrops, 16kx-r3 K), or the next free
       number when a destination already has that name: the screens after a backdrop keep their old names, so Destination 01 |
       BACKDROP | Destination 03 plus a new screen gave a second "Destination 03" (ADD > Destination, + Add destination, Edit Show
       Info's new row, the phone's + DEST). A name a destination, a backdrop, an AUX / DSM, an I/O-only destination, a
       multiviewer or a preset's own name for a destination has is never given again. A Quick Setup / Edit Show Info row that is
       a backdrop defaults to the next free BACKDROP name.
   D9: Quick Setup's screen-reader labels follow the row's own label (destination 2 on the row labelled Destination 2, backdrop
       on a Backdrop row). ══ */
function _r4fDestName(n,taken){   /* 'Destination NN' from number n up: the first one no one has (taken: lower-case names) */
  n=Math.max(1,parseInt(n,10)||1);
  var _w='DESTINATION ';   /* 16lc-vpcards-fix (E1, Omar: "the system default should be to capitalize"); the phone keeps its ways */
  for(var g=0;g<10000;g++,n++){ var nm=_w+String(n).padStart(2,'0'); if(!taken[nm.toLowerCase()]) return nm; }
  return _w+String(n).padStart(2,'0');
}
function _r4fNewDest(){ return _r4fDestName((typeof _lbnNextOut==='function')?_lbnNextOut('dst'):(_bdNoBd(Array.isArray(screens)?screens:[]).length+1),_lbvWithHand(_lbsWithSrc(_bdTaken(null))));   /* 16lv-newnames */ }   /* 16ls-onename: _lbsWithSrc */   /* D1: a new destination's name. 16lc-vpcards-fix (E2): the number it gets (the lowest free one) */
function _kzLow(n){ return String(n==null?'':n).trim().toLowerCase(); }
/* (C) every name an output other than self has: lower-case name -> what has it (noScreens: Quick Setup's rows stand for the screens) */
function _kzOutTaken(self,noScreens,noSrc){   /* 16ls-onename: noSrc = the outputs only */
  var t={}, L=_kzOutLists(), sid=self?self.id:null, put=function(n,w){ n=_kzLow(n); if(n&&!t[n]) t[n]=w; };
  if(!noScreens) L.scr.forEach(function(s){ if(s&&s!==self) put(s.name,_bdIs(s)?'a backdrop in this show':'a destination in this show'); });
  L.aux.forEach(function(d){ if(d&&d!==self) put(d.name,((typeof _sysResolveDsmType==='function'&&_sysResolveDsmType(d)==='DSM')?'a DSM':'an AUX')+' output in this show'); });
  L.io.forEach(function(d){ if(d&&d!==self) put(d.name,'an I/O-only destination in this show'); });
  L.mv.forEach(function(m){ if(m&&m!==self) put(m.name,'a multiviewer in this show'); });
  (Array.isArray(presets)?presets:[]).forEach(function(p){
    if(!p) return; var at=' in '+(p.code||'a preset');
    if(p.screenName) Object.keys(p.screenName).forEach(function(k){ if(k!==sid) put(p.screenName[k],'the name of a destination'+at); });
    if(p.dsmName) Object.keys(p.dsmName).forEach(function(k){ if(k!==sid) put(p.dsmName[k],'the name of an AUX / DSM output'+at); });
  });
  if(!noSrc) _lbsSrcNames().forEach(function(n){ put(n,'a source in this show'); });   /* 16ls-onename */
  return t;
}
/* (D) a new AUX / DSM: the label (AUX, or DSM) with its number, the count + 1, or the next free number */
function _kzAuxName(){
  var lbl=(typeof _dsmLabel!=='undefined'&&_dsmLabel)?_dsmLabel:'AUX', t=_lbvWithHand(_kzOutTaken(null)), n=_kzOutLists().aux.length+1;   /* 16lv-newnames: never a hand-made card's name */
  for(var g=0;g<10000&&t[(lbl+n).toLowerCase()];g++) n++;
  return lbl+n;
}
/* ── (L4) Wire Advanced's hand-made destination / AUX cards and a show output's name ── */
function _kzWireNameRefused(item,value){   /* a rename: true = refused (the alert is up, the card is drawn again with its name) */
  var n=String(value==null?'':value).trim(); if(!n||!item) return false;
  if(_kzLow(item.name)===n.toLowerCase()) return false;
  var w=_kzOutTaken(null)[n.toLowerCase()]; if(!w) return false;
  if(typeof _wireRender==='function'){ try{ _wireRender(); }catch(e){} }
  _kzNameInUse(n,w);
  return true;
}
/* ── 16lv-newnames (Omar 2026-10-30: "a "NEW DESTINATION" doesnt need the new since the number would just increase from the last
   number"; "All three"): a hand-made Wire card and an I/O-only item made from a Wire heading's + are named as + Add names a show item:
   DESTINATION 05 (_r4fDestName from the lowest free D number), AUX3 (_kzAuxName), SOURCE 12 (_lbfNewSource), counting on to the
   first name nobody has: the show's outputs and sources, and the hand-made cards. The other way round too: + Add destination, + AUX
   and + Add source skip a hand-made card's name (Wire finds a source by its NAME, so a show source and a hand-made card must never
   share one). Desktop only: the phone keeps NEW … (frozen). ── */
function _lbvHand(){ const wa = (typeof wireAdvanced === 'object' && wireAdvanced) || {}, t = {}; ['customSources', 'customDests', 'customDsms'].forEach(function(k){ (wa[k] || []).forEach(function(c){ if(c && c.name) t[_kzLow(c.name)] = 1; }); }); return t; }
function _lbvHandHas(n){ return !!_lbvHand()[_kzLow(n)]; }
function _lbvWithHand(t){ { const h = _lbvHand(); Object.keys(h).forEach(function(k){ if(!t[k]) t[k] = 1; }); } return t; }
function _lbvNewName(kd){   /* kd: 'dst' | 'dsm' | 'src' */
  const hand = _lbvHand();
  if(kd === 'src'){
    let nm = _lbfNewSource().name; const m = /^(.*?)(\d+)$/.exec(nm), stem = m ? m[1] : 'SOURCE ', srcs = {}; let j = m ? parseInt(m[2], 10) : 1;
    _sysDiscoverSources().forEach(function(n){ srcs[_kzLow(n)] = 1; });
    for(let g = 0; g < 10000 && (hand[_kzLow(nm)] || srcs[_kzLow(nm)] || _lbsOutHas(nm)); g++){ j++; nm = stem + j; }
    return nm;
  }
  if(kd === 'dsm'){
    let nm = _kzAuxName(); const m = /^(.*?)(\d+)$/.exec(nm), stem = m ? m[1] : nm, t = _lbsWithSrc(_kzOutTaken(null)); let j = m ? parseInt(m[2], 10) : 1;
    for(let g = 0; g < 10000 && (hand[_kzLow(nm)] || t[_kzLow(nm)]); g++){ j++; nm = stem + j; }
    return nm;
  }
  return _r4fDestName(_lbnNextOut('dst'), _lbvWithHand(_lbsWithSrc(_bdTaken(null))));
}
// Table NAME column commit: renames the DESTINATION (the top-left badge),
// NOT the BG label (that lives on the BG/COLOR swatch + the color picker's
// BG NAME field). On the GLOBAL preset row the rename is GLOBAL (s.name —
// matching how BG color / rotation treat P01); on any other preset it's a
// per-preset override via setScreenName. One real change = one undo step.
function homeSetScreenName(pid, sid, v){
  const s2=screens.find(x=>x.id===sid); if(!s2) return;
  const cur=(typeof getScreenName==='function')?getScreenName(pid,sid):s2.name;
  const trimmed=String(v||'').trim();
  if(trimmed===cur || (!trimmed && cur===s2.name)) return;   // no-op blur
  if(!trimmed) return;   /* 16lc-vpaux (C1): an emptied box renames nothing (the redraw puts the name back; a destination's name is never blank) */
  if(trimmed&&_kzOutNameRefused(s2,trimmed)) return;   /* 16kz-answers (C): the redraw puts the name back */
  if(typeof pushUndo==='function') pushUndo();
  try{ _scheduleDirtyCheck(); scheduleAutoSave(); }catch(e){}   /* 16ks-merge-u4 */
  { const _was=s2.name; s2.name=trimmed; _lbRenamedDest(_was,trimmed); _lbxOwnNamesGo('dest',sid); }   /* 16lc-vpaux (C1, Omar: "Rename everywhere"): typed on ANY preset's row it renames the destination in every preset and on every page (was: the first preset only, and a name for that preset on every other row); the names presets had for it go */
}
/* ══ end 16lc-vpvideo block ══ */
/* ══ 16lc-vpaux block (r16lm SPEC section C: AUX / DSM and destination names, AUX boxes) ══ */
/* (C1, Omar: "Rename everywhere") a destination or an AUX / DSM renamed from any place (its card's name box or name menu on the I/O Patch,
   Wire or Video Presets > Advanced, AUX PROPERTIES, the Video Presets table on any preset's row, Edit Show Info) is renamed in every preset
   and on every page. The names presets were given for it in an older show (ORGILL P07 calls AUX3 'dsm3') are kept until it is renamed;
   that rename takes them away, so the new name applies to every preset. The phone keeps its own ways (frozen): every change of this block
   is desktop only (_lbcOn). */
function _lbxOwnNamesGo(kind,id){
  (Array.isArray(presets)?presets:[]).forEach(function(p){
    const m=p&&((kind==='dest')?p.screenName:p.dsmName);
    if(m&&Object.prototype.hasOwnProperty.call(m,id)) delete m[id];
  });
}
/* AUX PROPERTIES' Name box: the I/O Patch's own rename (dsms[].name, and the rows Wire and the I/O Patch keep of it), then the presets' names go */
function _lbxAuxRename(dsm,nn){
  if(!dsm||!nn) return;
  _sysSetMeta('aux',dsm.id,'name',nn);
  _lbxOwnNamesGo('aux',dsm.id);
}
/* ══ 16lp-nameclash (the full test's #22, Omar 2026-10-17: "we should just asked which one get the new name and what do they want to
   change the old name out too" / "a new pop up ... was created to help solve this type of mistake"): + Add multiviewer named the new one
   MV 2 although an I/O-only destination (his AVE TEST File) already was MV 2: two outputs of one name. Now, when the name it would
   take is another output's, a window asks which one gets the name and what the other one is called (the next free name filled in);
   one Undo step; Cancel adds nothing. ══ */
function _lbOutFree(base){   /* the first "BASE n" no output has (any capitals) */
  const t=_kzOutTaken(null), m=/^(.*?)\s*(\d+)$/.exec(String(base||'').trim()), stem=m?m[1]:String(base||'').trim();
  let n=m?parseInt(m[2],10):1, v=base; while(t[_kzLow(v)]){ n++; v=stem+' '+n; } return v;
}
/* ══ 16lp-wcnames (the full test's #25, Omar 2026-10-17: "didnt we make a rule about warning when there was double name? people would
   have to change them"): two hand-made Wire cards took "Record Deck" and "RECORD DECK" (only an exact match was numbered). A name
   another hand-made card has, in any capitals, now says Name in use and keeps the old name, as a show source's name already did. ══ */
function _lbwWcClash(kd,it,v){
  const lo=String(v==null?'':v).trim().toLowerCase(); if(!lo) return false;
  const lists=(kd==='src')?['customSources']:['customDests','customDsms'];
  const hit=lists.some(function(k){ return ((typeof wireAdvanced==='object'&&wireAdvanced&&wireAdvanced[k])||[]).some(function(c){ return c&&c!==it&&c.id!==(it&&it.id)&&String(c.name||'').trim().toLowerCase()===lo; }); });
  if(!hit) return false;
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Name in use',message:'"'+String(v).trim()+'" is already a hand-made card in Wire. Pick another name, or rename that one first.'});
  return true;
}
/* ── 16ls-onename (Omar: "in testing I created the same word in AUX and in SOURCES, TEST 05 and both got added with zero issue on the
   I/O Patch page"; "One name, one item (Recommended)"): a source cannot take a name an output has (a destination, an AUX / DSM, a
   multiviewer, an I/O-only output, a hand-made Wire output card) and an output cannot take a source's name (_kzOutTaken lists the
   sources too), in any case, wherever the name is given. Name in use says which one has it. A name an older show already shares is
   left as it is, and a source that has it can still be used. ── */
function _lbsSrcNames(){
  const out=[], seen={}, add=function(n){ const k=String(n==null?'':n).trim().toLowerCase(); if(k&&!seen[k]){ seen[k]=1; out.push(String(n).trim()); } };
  (typeof _sysDiscoverSources==='function'?_sysDiscoverSources():[]).forEach(add);
  const wa=(typeof wireAdvanced==='object'&&wireAdvanced)||{};
  (Array.isArray(wa.customSources)?wa.customSources:[]).forEach(function(c){ if(c) add(c.name); });
  return out;
}
/* what output has the name (lower case), else '' */
function _lbsOutWho(lo){
  let w=_kzOutTaken(null,false,true)[lo]||'';
  if(!w){ const wa=(typeof wireAdvanced==='object'&&wireAdvanced)||{}; if((Array.isArray(wa.customDests)?wa.customDests:[]).concat(Array.isArray(wa.customDsms)?wa.customDsms:[]).some(function(c){ return !!c&&String(c.name||'').trim().toLowerCase()===lo; })) w='a hand-made Wire output card'; }
  return w;
}
/* a source name: true = refused (Name in use is up); own: the source's name before (its own name, in any case, is fine) */
function _lbsSrcNameRefused(nm,own){
  const n=String(nm==null?'':nm).trim(), lo=n.toLowerCase(); if(!lo) return false;
  if(own!=null&&String(own).trim().toLowerCase()===lo) return false;
  if(_lbsSrcNames().some(function(x){ return x.toLowerCase()===lo; })) return false;   /* already a source: using it is fine */
  const w=_lbsOutWho(lo); if(!w) return false;
  _kzNameInUse(n,w);
  return true;
}
/* a default source name skips the names outputs have */
function _lbsOutHas(nm){ return !!_lbsOutWho(String(nm==null?'':nm).trim().toLowerCase()); }
/* a name a source has (any case) */
function _lbsSrcHas(nm){  const lo=String(nm==null?'':nm).trim().toLowerCase(); return !!lo&&_lbsSrcNames().some(function(x){ return x.toLowerCase()===lo; }); }
/* lower-case taken names t with the sources' added: a new destination's default name skips them */
function _lbsWithSrc(t){ _lbsSrcNames().forEach(function(n){ t[n.toLowerCase()]=1; }); return t; }
/* I/O Patch Advanced page 1 (each row there makes the show's I/O-only twin): a source row cannot take an output's name, a
   destination / AUX / multiviewer row a source's; true = refused (Name in use is up). Pages 2 and up are the user's own lists. */
function _lbsP1Refused(k,nn,on){
  if(!/^adv-/.test(String(k||''))||typeof ioAdvanced!=='object'||!ioAdvanced||ioAdvanced.page!==0) return false;
  if(k==='adv-src') return _lbsSrcNameRefused(nn,on);
  const n=String(nn==null?'':nn).trim(); if(!n||(on!=null&&String(on).trim().toLowerCase()===n.toLowerCase())||!_lbsSrcHas(n)) return false;
  _kzNameInUse(n,'a source in this show');
  return true;
}
/* (D13, Omar: "+ ADD SOURCE names the new source after its S number") Source 12 when it lands at S12 (after every source of the show, before
   the files); the next free number when another source already has that name (any case) */
function _lbfNewSourceName(){
  const ord=_srcNameOrder(), media=new Set(); (Array.isArray(customLibrary)?customLibrary:[]).forEach(function(c){ if(c&&c.kind&&c.l) media.add(c.l); });
  const taken=new Set(ord.map(function(x){ return String(x).toLowerCase(); }));
  let n=ord.filter(function(x){ return !media.has(x); }).length+1;
  while(taken.has(('source '+n))||_lbsOutHas('Source '+n)) n++;   /* 16ls-onename */
  return 'Source '+n;
}
/* (D11, Omar: "the system default should be to capitalize but user can do it however they want") an imported file is named after its file in
   capitals (Walk In Loop.webm -> WALK IN LOOP), never a name another source or library item has in any case (WALK IN LOOP 2); renamed, it
   keeps the name exactly as typed (its Video tab card shows it so) */
function _lbfUniqueFile(base){
  const taken=new Set(); (typeof allContent==='function'?allContent():[]).forEach(function(c){ if(c&&c.l) taken.add(String(c.l).toLowerCase()); });
  _srcNameOrder().forEach(function(x){ taken.add(String(x).toLowerCase()); });
  let nm=base, k=2; while(taken.has(nm.toLowerCase())||_lbsOutHas(nm)){ nm=base+' '+k; k++; }   /* 16ls-onename: never an output's name */
  return nm;
}
/* a new source made with + ADD SOURCE: the lowest S number free (after the show's own sources, before the files that are numbered
   automatically) and its name: SOURCE 12 at S12 (E1: new names are in capitals), the next free number in the name when another source has it */
function _lbfNewSource(){
  if(_lbnOff()){ const raw=_srcNameOrderRaw(), k=raw.length+1, taken=new Set(raw.map(function(x){ return String(x).toLowerCase(); })); let j=k; while(taken.has('source '+j)||_lbsOutHas('SOURCE '+j)||_lbvHandHas('SOURCE '+j)) j++; return { name:'SOURCE '+j, no:0 }; }   /* 16ls-onename */   /* 16lc-vpcards-fix4 (H1): a new I/O-only source lands at the end of the order: SOURCE 12 at S12, or the next free number in its name; no number is kept */
  const m=_lbnSrcMap(), media=_lbnMedia(), P=_lbnPins('src'), used=new Set();
  m.forEach(function(v,n){ if(!media.has(n)||P[n]===v) used.add(v); });
  let k=1; while(used.has(k)) k++;
  const taken=new Set(); m.forEach(function(v,n){ taken.add(String(n).toLowerCase()); });
  let j=k; while(taken.has('source '+j)||_lbsOutHas('SOURCE '+j)||_lbvHandHas('SOURCE '+j)) j++;   /* 16ls-onename */
  return { name:'SOURCE '+j, no:k };
}
/* ── (W) a hand-made Wire > Advanced source (the I/O standard card, 16lc-vpfinish D4) refuses a name a show source has in any case, an
   imported file's too, as the I/O Patch card does ("Name in use"); its own name in another case is fine ── */
function _lbwSrcClash(it,v){
  const n=String(v==null?'':v).trim(), lo=n.toLowerCase(), own=String((it&&it.name)||'');
  if(!lo) return false;
  const hit=(typeof _sysDiscoverSources==='function'?_sysDiscoverSources():[]).some(function(x){ return x!==own&&String(x).trim().toLowerCase()===lo; });
  if(!hit) return _lbsSrcNameRefused(n,own);   /* 16ls-onename */
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Name in use',message:'"'+n+'" is already a source in this show. Pick another name, or rename that one first.'});
  return true;
}

// ── Source rename — global replace across presets ─────────────────────
function _sysApplyGlobalRename(oldName,newName){
  if(!oldName||!newName||oldName===newName) return;
  const _soK=_srcKeepBefore(oldName);   /* 16lo-srcorder */
  const _lbvF=(typeof _fsMediaItem==='function')?_fsMediaItem(oldName):null;   /* 16lc-vpvideo: a video / picture file */
  // Update sources[] entry
  if(typeof sources!=='undefined'&&Array.isArray(sources)){
    sources.forEach(s=>{if(s&&s.name===oldName)s.name=newName;});
    // Also update any backupOf references that pointed at the renamed source
    sources.forEach(s=>{if(s&&s.backupOf===oldName)s.backupOf=newName;});
    sources.forEach(s=>{ if(s&&s.autoB===oldName) s.autoB=newName; if(s&&s.pairOf===oldName) s.pairOf=newName; });   /* 16lo-nopairs ("Keep them as pairs"): a renamed A keeps its B */
  }
  _ioAdvRenameTwin('src',oldName,newName);   /* io-patch click-through: Advanced page 1 is the show */
  // Update customLibrary entries
  if(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)){
    customLibrary.forEach(c=>{if(c&&c.l===oldName)c.l=newName;});
    if(_lbvF) _lbvMoveFile(oldName,newName);   /* 16lc-vpvideo: its stored copy follows the name (it plays, and comes back after a save and reopen) */
  }
  // 16ju (Omar): a rename reaches everywhere. A built-in library item keeps its picture and colour under the new name
  // through a custom copy; Wire Advanced tiles (every page), custom Wire sources and uploaded thumbnails follow the name.
  if(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)&&typeof CONTENT!=='undefined'&&Array.isArray(CONTENT)&&!!!_srcLib(newName)){ const b=CONTENT.find(c=>c&&c.l===oldName); if(b) _srcLibBorn(Object.assign({},b,{l:newName})); }
  if(typeof wireAdvanced==='object'&&wireAdvanced){ const pages=[wireAdvanced].concat(Object.values(wireAdvanced._pageData||{})); pages.forEach(pg=>{ if(!pg||typeof pg!=='object') return; ['sources','customSources'].forEach(k=>{ (Array.isArray(pg[k])?pg[k]:[]).forEach(x=>{ if(x&&x.name===oldName) x.name=newName; }); }); }); }
  if(typeof wireThumbnails==='object'&&wireThumbnails&&wireThumbnails['src:'+oldName]!==undefined&&wireThumbnails['src:'+newName]===undefined){ wireThumbnails['src:'+newName]=wireThumbnails['src:'+oldName]; delete wireThumbnails['src:'+oldName]; }
  if(typeof _wireRenameFollowLayout==='function') _wireRenameFollowLayout(oldName,newName);
  // Scan every preset for layer content, bg names, dsm content
  if(typeof presets!=='undefined'&&Array.isArray(presets)){
    presets.forEach(p=>{
      if(p.layers){
        Object.keys(p.layers).forEach(sid=>{
          const lm=p.layers[sid];
          if(lm&&typeof lm==='object'){
            Object.keys(lm).forEach(n=>{if(lm[n]===oldName)lm[n]=newName;});
          }
        });
      }
      if(p.bgNames){
        Object.keys(p.bgNames).forEach(sid=>{if(p.bgNames[sid]===oldName)p.bgNames[sid]=newName;});
        if(p.bgBox) Object.keys(p.bgBox).forEach(sid=>{const _b=p.bgBox[sid]; if(_b&&_b.src===oldName) _b.src=newName;});   /* 16li-bgsrc */
      }
      if(p.dsmContent){
        Object.keys(p.dsmContent).forEach(did=>{if(p.dsmContent[did]===oldName)p.dsmContent[did]=newName;});
      }
    });
  }
  _srcKeepAfter(_soK,oldName,newName);   /* 16lo-srcorder */
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof render==='function') scheduleRender();
  if(typeof renderTable==='function') renderTable();
}
function _sysApplyLocalRename(oldName,newName){
  // Just update the sources[] entry — preset references stay as oldName
  if(typeof sources==='undefined') sources=[];
  let entry=_srcIo(oldName);
  if(entry){ entry.name=newName; }
  else { sources.push({name:newName}); }
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
}

// ── Custom Advanced library — sources, destinations, AUX/DSM the user
// adds via the '+' in each pane header. Live only in wireAdvanced (don't
// pollute the show's home-canvas data). Editable name + resolution +
// (sources only) wire colour.
// 16en: custom SOURCES are referenced by NAME (canvas instances, thumbnails,
// colours) — four cards all called "New Source" resolved to card 1, so every
// tile took one colour and ignored its own swatch (Omar's bug). Names are now
// kept unique on add, on rename and on load (older shows).
function _wireAdvUniqueCustomName(base, exceptId, kind){
  base = String(base || 'New Source').trim() || 'New Source';
  const taken = new Set();
  /* fix-4: ONE library for the whole show, so a custom destination / AUX name has to be as unique as a source name. */
  const _lk = (kind === 'dst') ? 'customDests' : (kind === 'dsm') ? 'customDsms' : 'customSources';   /* wire-custom fix 2026-09-22 */
  ((wireAdvanced && wireAdvanced[_lk]) || []).forEach(c => { if(c && c.id !== exceptId && c.name) taken.add(c.name); });
  if(_lk === 'customSources') (Array.isArray(sources) ? sources : []).forEach(s => { if(s && s.name) taken.add(s.name); });
  if(!taken.has(base)) return base;
  const m = base.match(/^(.*?)(?:\s+(\d+))?$/);
  const stem = (m && m[1]) ? m[1] : base;
  let n = (m && m[2]) ? parseInt(m[2], 10) + 1 : 2;
  while(taken.has(stem + ' ' + n)) n++;
  return stem + ' ' + n;
}
function _lbRenamedDest(oldName,newName,kind){   /* three-fixes fix: kind 'mv' for a multiviewer; anything else is a destination / AUX */
  if(!oldName||!newName||oldName===newName) return;
  try{ if(typeof _ioAdvRenameTwin==='function') _ioAdvRenameTwin(kind==='mv'?'mv':'dest',oldName,newName); }catch(e){}   /* I/O Patch Advanced page 1 is the show: its row follows the name, so the old name never comes back as an I/O-only row */
  try{ if(typeof wireAdvanced==='object'&&wireAdvanced&&Array.isArray(wireAdvanced.routers)&&wireAdvanced.routers.length&&typeof _wireAdvSyncRouterCells==='function') _wireAdvSyncRouterCells(); }catch(e){}   /* Wire Advanced: the switcher cells that show the name */
}
// rename a custom source everywhere it is used (layers, BGs, DSM content, sources[]) and move its file under the new key
function _fsRenameContent(old,nn){
  const it=_srcLib(old); if(!it) return;
  if(typeof pushUndo==='function') pushUndo();
  const _soK=_srcKeepBefore(old);   /* 16lo-srcorder */
  it.l=nn;
  presets.forEach(function(p){
    if(p.layers) Object.keys(p.layers).forEach(function(sid){ const L=p.layers[sid]; if(L) Object.keys(L).forEach(function(k){ if(L[k]===old) L[k]=nn; }); });
    if(p.bgNames) Object.keys(p.bgNames).forEach(function(sid){ if(p.bgNames[sid]===old) p.bgNames[sid]=nn; });
    if(p.bgBox) Object.keys(p.bgBox).forEach(function(sid){ const _b=p.bgBox[sid]; if(_b&&_b.src===old) _b.src=nn; });   /* 16li-bgsrc */
    if(p.dsmContent) Object.keys(p.dsmContent).forEach(function(k){ if(p.dsmContent[k]===old) p.dsmContent[k]=nn; });
  });
  if(Array.isArray(sources)) sources.forEach(function(x){ if(x&&x.name===old) x.name=nn; });
  if(Array.isArray(sources)) sources.forEach(function(x){ if(x&&x.autoB===old) x.autoB=nn; if(x&&x.pairOf===old) x.pairOf=nn; });   /* 16lo-nopairs */
  if(typeof _ioAdvRenameTwin==='function') _ioAdvRenameTwin('src',old,nn);   /* ghost-rows (16kt): the page-1 row follows the name with its mark and notes, as the I/O Patch Simple and Wire renames do */
  if(it.kind) _lbvMoveFile(old,nn);   /* 16lc-vpvideo: the move every rename makes (the copy under the old name is kept, so an Undo and a reopen find it) */
  _srcKeepAfter(_soK,old,nn);   /* 16lo-srcorder */
  _fsSrcSig=''; _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  scheduleRender(); renderFullscreen();
}
