/* ═══ architect/video-presets/quick-setup.js ═══ Video Presets, what happens: Quick Show Setup and Edit Show Info ═══ */
var _bdQsOk=false;
var _bdQsWas={};   /* Edit Show Info: destination id -> its name when the window opened */
/* ══ 16kz-answers (Omar 2026-09-28 ~10:15: his answers to the questions left after 16ky; exactly these are built)
   (A) answer 2 ("do the recommended"): on I/O Patch Advanced page 1 the Destinations table's Set for all is split like the
       Simple grid: D0 changes the destination rows only; the AUX / DSM rows get their own row A0 (Connector, Type, Resolution,
       as D0), drawn just above the first AUX / DSM row. A row is an AUX / DSM row when it mirrors a show AUX / DSM output (page
       1's map of the show, _ioP1Map, 16ky-r3). Pages 2 and up are hand-made lists (nothing on them says AUX): one D0 for every
       row, as before.
   (B) answer 5 ("agreed dont ask"): Advanced does not ask "Simple changed since page 1 was built" when the only difference
       from what page 1 was built from (or last asked about) is the Type of items page 1 follows (a note is not part of the
       question). An item added, removed or renamed, a connector, a size or a resolution still asks as before.
   (C) answer 8 ("refuse outputs too"): renaming a destination (a backdrop too), an AUX / DSM, an I/O-only destination or a
       multiviewer into a name another output already has is refused the way a source rename is ("Name in use", the old name
       back): trimmed and case-insensitive, like the I/O Patch's source rule (_sysRenameBlocked). A preset's own name for
       another output counts. A show that already has two of a name opens as it is; only a NEW rename into a used name is
       refused. Quick Setup / Edit Show Info refuse a row's name when it is typed (leaving the box) and again at Build My
       Show / Update Show (Enter builds at once).
   (D) answer 9: a new AUX / DSM is named with its number (the count + 1), or the next free number: never a name in use.
   (E) answer 10: the Remove Source window numbers the I/O-only sources the way their cards do (S14, S19 ...).
   (F) answer 11 ("agreed dont allow"): the only screen left never becomes a backdrop: its Backdrop entry in a Type menu is
       greyed with the reason, the Quick Setup / Edit Show Info switch is greyed and says it, and Build / Update never makes
       a show with no screen.
   (G) answer 14 ("yes"): when Quick Setup's first row is a backdrop it reads Backdrop, and the first SCREEN row reads All
       Destinations (sets default for all): its resolution sets the other rows' default. ══ */
var _KZ_ONE_SCREEN='A show needs at least one screen';
let _qsScreenNames={};       // index → custom screen name
// Edit mode: when true, openQSEdit() pre-filled the wizard from the live
// show and confirmQS() must RECONCILE (update in place + add/remove only
// the delta) instead of building a fresh show from scratch. See the mobile
// Quick Guide tile (quickGuideCardHTML).
let _qsEditMode=false;
// 16ee: Quick Setup ↔ showMeta (Client / Job No / Designer / Drawn By / Project Ver).
const _QS_META_IDS={client:'qs-client',jobNo:'qs-jobno',designer:'qs-designer',drawnBy:'qs-drawnby',projectVer:'qs-ver',dates:'qs-dates',address:'qs-address',format:'qs-format'};
function _bdQsLive(i){ return (_qsEditMode&&Array.isArray(screens)&&screens[i]&&_bdIs(screens[i]))?screens[i]:null; }
function _bdQsToggle(i){
  if(!_qsBd[i]&&_kzQsOnlyScreen(i)){ _kzOneScreenAlert(); return; }   /* 16kz-answers (F) */
  if(_qsBd[i]){ var o=_qsBd[i], pv=_bdQsPrev[i]; delete _qsBd[i];   /* 16ky-r4fix: a screen again before the other rows are renamed */ if(pv) _bdQsUndoOn(i,pv); else { var _lv=_bdQsLive(i); _qsScreenRes[i]=(_lv&&_lv.bdWasW>0&&_lv.bdWasH>0)?{w:_lv.bdWasW,h:_lv.bdWasH}:{w:_bdPx(o.L),h:_bdPx(o.H)}; } delete _qsBd[i]; }   /* 16kx-r3 (M): the old resolution back */   /* 16kx-r2fix: on and off again = as it was */
  else { var lv=_bdQsLive(i), r=qsGetRes(i), ppf=_pxPerFoot(); _qsBd[i]=lv?{L:_bdLi(lv),H:_bdHi(lv),img:lv.bdImg||''}:{L:_bdHalf(r.w),H:_bdHalf(r.h),img:''}; if(!lv){ var pn=Object.prototype.hasOwnProperty.call(_qsScreenNames,i)?_qsScreenNames[i]:undefined, pr=_qsScreenRes[i]?{w:_qsScreenRes[i].w,h:_qsScreenRes[i].h}:null; _bdQsPrev[i]={name:pn,res:pr,auto:_bdQsAutoName(i)}; } }   /* 16kx-r2: the half foot, the name; 16kx-r2fix: what the row read before */
  _bdQsRefresh(i);
  var t=document.getElementById('qs-bd-'+i); if(t){ try{ t.focus(); }catch(e){} }
}
function _bdQsSetFt(i,dim,el){
  var o=_qsBd[i]; if(!o) return;
  var v=_bdParse(el.value); if(v!=null) o[dim]=v;   /* 16kx-r2: feet and inches, nearest inch */
  el.value=_bdFtIn(o[dim]); el.setAttribute('data-in',String(o[dim]));
  var lbl=document.getElementById('qs-sr-lbl-'+i); if(lbl) lbl.textContent=_bdQsLbl(i,qsGetRes(i));
}
function _bdQsImg(i){ _bdPickImage(function(url){ var o=_qsBd[i]; if(!o) return; o.img=url; _bdQsRefresh(i); }); }
function _bdQsImgClear(i){ var o=_qsBd[i]; if(!o) return; o.img=''; _bdQsRefresh(i); }
/* Edit Show Info: a destination that turns into a backdrop and carries something asks first (one question for all) */
function _bdQsGate(){
  if(_bdQsOk) return false;
  var nm=((document.getElementById('qs-show')||{}).value||'').trim(); if(!nm) return false;
  var list=[], keep=Math.min(Math.max(1,_qs.screens),screens.length);
  for(var i=0;i<keep;i++){ var s=screens[i]; if(_qsBd[i]&&!_bdIs(s)){ var c=_bdContent(s.id); if(c.presets) list.push({s:s,c:c,nm:(_qsScreenNames[i]&&String(_qsScreenNames[i]).trim())||s.name,L:_qsBd[i].L,H:_qsBd[i].H}); }   /* 16kx-r3 (O): the same plain words */ }
  if(!list.length) return false;
  showConfirm({variant:'warning', title:list.length>1?'Turn into backdrops?':'Turn into a backdrop?', message:_bdAskText(list), confirmLabel:'Update Show', cancelLabel:'Cancel',
    onConfirm:function(){ _bdQsOk=true; try{ confirmQSEdit(); } finally{ _bdQsOk=false; } }});
  return true;
}
function _bdQsApply(keep){
  for(var i=0;i<keep;i++){
    var s=screens[i]; if(!s) continue;
    if(_qsBd[i]){ var _bdW=_bdIs(s), _bdP=_bdW?null:_bdSrcParts(); _bdMake(s,_qsBd[i]); if(!_bdW) _bdConverted(s,[_bdQsWas[s.id],s.name],_bdP); }   /* 16kx-r2: out of Wire and the I/O Patch, in Update Show's step */
    else if(_bdIs(s)){ var r=qsGetRes(i); _bdUnmake(s,{w:r.w,h:r.h}); }
  }
}
/* (C) Quick Setup / Edit Show Info: what already has the name row i is given (another row of the list, or in Edit Show Info
   another output of the show), else null. A row keeping the name its destination has is not a rename (a show that already
   has two of a name still updates). */
function _kzQsClash(i,nm){
  var n=_kzLow(nm); if(!n) return null;
  var live=(_qsEditMode&&Array.isArray(screens)&&i<screens.length)?screens[i]:null;
  if(live&&_kzLow(live.name)===n) return null;
  for(var j=0;j<_qs.screens;j++){ if(j!==i&&_kzLow(_qsScreenNames[j])===n) return 'the name of another destination in this list'; }
  return _qsEditMode?(_kzOutTaken(live,true)[n]||null):null;
}
function _kzQsFocus(el){ if(el&&el.dataset) el.dataset.kzOld=el.value; }
function _kzQsNameCommit(i,el){   /* the name box's change (it is left, or Tab): a used name goes back to what the box read */
  if(!el) return; var v=String(el.value||'').trim(), w=_kzQsClash(i,v);
  if(!w){ if(el.dataset) el.dataset.kzOld=el.value; return; }
  var live=(_qsEditMode&&Array.isArray(screens)&&i<screens.length)?String(screens[i].name||''):'';
  var back=(el.dataset&&el.dataset.kzOld!=null&&_kzLow(el.dataset.kzOld)!==_kzLow(v))?el.dataset.kzOld:live;
  el.value=back; qsScreenNameChange(i,back);
  _kzNameInUse(v,w);
}
/* (C) + (F): before Build My Show / Update Show; true = refused (the window stays open, nothing is written) */
function _kzQsGate(){
  var scr=0; for(var i=0;i<_qs.screens;i++){ if(!_qsBd[i]) scr++; }
  var had=!!(_qsEditMode&&Array.isArray(screens)&&screens.some(function(s){ return s&&!_bdIs(s); }));
  if(!scr&&(!_qsEditMode||had)){ if(typeof showAlert==='function') showAlert({variant:'warning',title:_KZ_ONE_SCREEN,message:'Every destination in this list is a backdrop. '+_KZ_ONE_SCREEN+': switch Backdrop off on one of them.'}); return true; }
  for(var k=0;k<_qs.screens;k++){ var t=(_qsScreenNames[k]!=null)?String(_qsScreenNames[k]).trim():''; if(!t) continue; var w=_kzQsClash(k,t); if(w){ _kzNameInUse(t,w); return true; } }
  return false;
}
function _kzQsCountRefused(n){   /* Quick Setup / Edit Show Info: the count taken down to n rows that would all be backdrops */
  if(!(n>0)||n>=_qs.screens) return false;
  for(var i=0;i<n;i++){ if(!_qsBd[i]) return false; }
  var had=!!(_qsEditMode&&Array.isArray(screens)&&screens.some(function(s){ return s&&!_bdIs(s); }));
  if(_qsEditMode&&!had) return false;   /* a show that already has no screen (an older file): as before */
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Cannot remove the row',message:_KZ_ONE_SCREEN+'. The rows left would all be backdrops: switch Backdrop off on one of them first.'});
  return true;
}
function _qsApplyMeta(){ Object.keys(_QS_META_IDS).forEach(k=>{ const el=document.getElementById(_QS_META_IDS[k]); if(!el) return; const v=(el.value||'').trim(); if(v!==String(showMeta[k]==null?'':showMeta[k]).trim()) setShowMeta(k,v); }); }   /* 16kt-sic-fix (4): only a changed field is written, through the setter */

function openQS(){
  _qsEditMode=false;
  { const _qx=document.getElementById('qs-examples'); if(_qx) _qx.style.display=''; }   // 16jc
  _qs={screens:4,dsms:2,presets:1}; // match the global default (2 DSM/AUX)
  _qsScreenRes={};
  _qsScreenNames={};
  _qsBd={};   /* 16kx-backdrop */
  _bdQsWas={};   /* 16kx-r2 */
  _bdQsPrev={};   /* 16kx-r2fix */
  _qsSetDefaultForAll=true;
  document.getElementById('qs-show').value='';
  // Default Date to the computer's current date; default Venue to "N/A".
  // User can click either field to override.
  const _qsToday=new Date();
  const _qsYr=_qsToday.getFullYear();
  const _qsMo=String(_qsToday.getMonth()+1).padStart(2,'0');
  const _qsDy=String(_qsToday.getDate()).padStart(2,'0');
  const _qsDateEl=document.getElementById('qs-date');
  if(_qsDateEl) _qsDateEl.value=_qsYr+'-'+_qsMo+'-'+_qsDy;
  const _qsVenueEl=document.getElementById('qs-venue');
  if(_qsVenueEl) _qsVenueEl.value='N/A';
  _qsFillMeta(null); // fresh show → blank drawing info
  // 2026-05-21: explicitly sync the counter displays from _qs so future
  // default changes don't get stuck on stale HTML hardcoded values.
  ['screens','dsms','presets'].forEach(k=>{
    const el=document.getElementById('qs-'+k+'-val');
    if(el) el.textContent=_qs[k];
  });
  // Reset toggle visual — starts ON (blue)
  const tog=document.getElementById('qs-sd-toggle');
  const knob=document.getElementById('qs-sd-knob');
  if(tog){tog.style.background='#1a4a8a';tog.style.borderColor='var(--n-cyan)';}
  if(knob){knob.style.left='18px';knob.style.background='var(--n-cyan)';}
  if(tog) tog.classList.add('lbs-on');   /* 16ls-qsgrey */
  qsRebuildScreenRows();
  qsUpdatePreview();
  _qsApplyModeLabels();
  document.getElementById('qs-modal').style.display='flex';
  if(typeof _lbQsOpened==='function') _lbQsOpened();   /* shell-toolbar S3 */
}

function closeQS(){
  _qsEditMode=false;
  document.getElementById('qs-modal').style.display='none';
}

function qsAdjust(field,delta){
  const _ed=!!_qsEditMode;   /* 16kt-sic-fix (2): in Edit Show Info the counters move by one from the live count; the wizard's caps (24 / 8 / 12) bound a fresh build only. Before, a show with 15 presets snapped to 12 on the first press and Update Show deleted three */
  if(field==='screens'&&delta<0&&_kzQsCountRefused(Math.max(1,_qs.screens+delta))) return;   /* 16kz-refresh (L1): the rows left would all be backdrops */
  if(field==='screens') _qs.screens=Math.max(1,Math.min(_ed?Infinity:24,_qs.screens+delta));
  if(field==='dsms')    _qs.dsms   =Math.max(0,Math.min(_ed?Infinity:8, _qs.dsms+delta));
  if(field==='presets') _qs.presets=Math.max(1,Math.min(_ed?Infinity:12,_qs.presets+delta));
  document.getElementById('qs-'+field+'-val').textContent=_qs[field];
  if(field==='screens') qsRebuildScreenRows();
  qsUpdatePreview();
}

function qsGetRes(idx){
  if(_qsScreenRes[idx]) return _qsScreenRes[idx];
  // Default to first screen's res, or 1080p
  { const _kzL=_kzQsLead(); if(_kzL>=0 && idx!==_kzL && _qsScreenRes[_kzL]) return _qsScreenRes[_kzL]; }   /* 16kz-answers (G): the first SCREEN row's (row 0 while it is a screen) */
  return {w:1920,h:1080};
}

// Quick Setup resolution-picker handlers — replace the legacy
// qsResChange / qsCustomRes pair. Single click opens the shared
// categorized picker; pick fires qsApplyRes(i, w, h, label) which
// writes to _qsScreenRes and cascades to siblings if "Set default for
// all" is on.
function qsOpenResPicker(ev, i){
  ev.stopPropagation();
  const btn=document.getElementById('qs-res-'+i);
  if(!btn) return;
  const r=qsGetRes(i);
  if(typeof openSharedResPicker!=='function') return;
  openSharedResPicker({
    anchor: btn,
    currentValue: r.w+'x'+r.h,
    onPick: function(picked){
      if(picked.w>0 && picked.h>0) qsApplyRes(i, picked.w, picked.h, picked.label||'');
    }
  });
}
function qsApplyRes(i, w, h, label){
  _qsScreenRes[i]={w:w, h:h};
  // Cascade to all when toggle is ON and this is destination 0.
  if(i===_kzQsLead() && _qsSetDefaultForAll){   /* 16kz-answers (G): the first SCREEN row (row 0 while it is a screen) */
    for(let j=0; j<_qs.screens; j++){
      if(j!==i) _qsScreenRes[j]={w:w, h:h};
    }
  }
  qsRefreshAllResBtns();
  qsUpdatePreview();
}

// ── Quick Setup: screen name toggle ──────────────────────────────────────────


function qsScreenNameChange(i,val){
  _qsScreenNames[i]=val;
  if(typeof _bdQsRenum==='function') _bdQsRenum();   /* 16ky-r4fix (D1): the other rows' default names follow a typed one */
}


function qsToggleScreen(i){
  const body=document.getElementById('qs-sr-body-'+i);
  const arr=document.getElementById('qs-sr-arr-'+i);
  if(!body)return;
  const open=body.classList.toggle('open');
  arr.textContent=open?'▼':'▶';
  if(open){
    // Focus the name field when expanding
    setTimeout(()=>{const inp=document.getElementById('qs-sn-'+i);if(inp)inp.focus();},50);
  }
}


function qsToggleSetDefault(){
  _qsSetDefaultForAll=!_qsSetDefaultForAll;
  const tog=document.getElementById('qs-sd-toggle');
  const knob=document.getElementById('qs-sd-knob');
  if(tog){
    tog.classList.toggle('lbs-on',!!_qsSetDefaultForAll);   /* 16ls-qsgrey */
    tog.style.borderColor=_qsSetDefaultForAll?'rgba(77,220,138,.5)':'rgba(255,77,90,.5)';
    tog.style.boxShadow=_qsSetDefaultForAll
      ?'var(--n-shadow-inset), inset 0 0 6px rgba(77,220,138,.15)'
      :'var(--n-shadow-inset), inset 0 0 6px rgba(255,77,90,.15)';
  }
  if(knob){
    knob.style.left=_qsSetDefaultForAll?'20px':'1px';
    knob.style.background=_qsSetDefaultForAll
      ?'radial-gradient(circle at 30% 30%,#7ff5a8 0%,#4ddc8a 60%,#2bb56b 100%)'
      :'radial-gradient(circle at 30% 30%,#ff8a96 0%,#ff4d5a 60%,#c1212f 100%)';
    knob.style.boxShadow=_qsSetDefaultForAll
      ?'var(--n-glow-green), 1px 1px 3px rgba(0,0,0,.5)'
      :'0 0 10px rgba(255,77,90,.55), 1px 1px 3px rgba(0,0,0,.5)';
  }
  qsRebuildScreenRows();
  qsUpdatePreview();
}


function confirmQS(){
  if(_qsEditMode){ confirmQSEdit(); return; }
  // 2026-09-12 (Omar): the show name is required. The desktop app saves the
  // build to <name>.avlb the moment it's created, so a nameless build can't exist.
  const _qsNameRaw=document.getElementById('qs-show').value.trim();
  if(!_qsNameRaw){ _qsRequireName(); return; }
  if(_kzQsGate()) return;   /* 16kz-answers (C) (F): no used name, at least one screen */
  pushUndo();
  const showName=_qsNameRaw;
  const snEl=document.getElementById('show-name');
  if(snEl) snEl.value=showName;
  document.title=showName+' — Look Book Builder';
  // Pull Date + Venue from the wizard and push them into the matching
  // toolbar inputs so the show metadata persists in the .avlb save path.
  const qsDateV=(document.getElementById('qs-date')||{}).value||'';
  const qsVenueV=((document.getElementById('qs-venue')||{}).value||'').trim()||'N/A';
  const sdEl=document.getElementById('show-date');
  if(sdEl) sdEl.value=qsDateV;
  const svEl=document.getElementById('show-venue');
  if(svEl) svEl.value=qsVenueV;
  _qsApplyMeta();

  // Build screens — use custom names if enabled
  for(let i=0;i<_qs.screens;i++){
    const r=qsGetRes(i);
    const sname=(_qsScreenNames[i]&&_qsScreenNames[i].trim())||_bdQsDef(i);   /* 16kx-r3 (K) */
    screens.push({id:uid(),name:sname,w:r.w,h:r.h,color:'#1a1a1a'});
    if(_qsBd[i]) _bdMake(screens[screens.length-1],Object.assign({fresh:true},_qsBd[i]));   /* 16kx-backdrop; 16kx-r3 (M): made as a backdrop, no resolution to give back */
  }

  const gp0={id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}};
  presets.push(gp0);
  initStripPositions(gp0.id);

  for(let i=1;i<_qs.presets;i++){
    const n=i+1;
    const code=n<10?'P0'+n:'P'+n;
    const np={
      id:uid(),code,
      name:'PRESET '+(n<10?'P0'+n:'P'+n),
      layers:{},active:{},
      positions:JSON.parse(JSON.stringify(gp0.positions||{}))
    };
    presets.push(np);
  }

  // Build DSMs — default ON for every preset created above (2026-05-21,
  // matches the addDSM toolbar behavior). User can toggle off per-preset
  // via the AUX button in the DSM toolbar.
  for(let i=0;i<_qs.dsms;i++){
    const newDsm={id:uid(),name:_kzAuxName(),w:1920,h:1080};   /* 16kz-answers (D) */
    dsms.push(newDsm);
    presets.forEach(p=>{
      if(!p.dsmOn) p.dsmOn={};
      p.dsmOn[newDsm.id]=true;
    });
  }

  // Update canvas size
  let totalW=0,maxH=0;
  for(let i=0;i<_qs.screens;i++){const r=qsGetRes(i);totalW+=r.w;maxH=Math.max(maxH,r.h);}
  document.getElementById('cv-w').value=totalW;
  document.getElementById('cv-h').value=maxH;

  closeQS();
  scheduleRender();
  // Desktop: write <show name>.avlb into Documents/AV Look Book right away
  // (after the first render so strip positions are part of the baseline).
  if(_lbNative()) setTimeout(()=>_desktopCreateFile(showName),80);
}

// Non-destructive apply for the Quick Guide / edit mode. Updates show info
// in place and reconciles destination / preset / DSM counts by the DELTA
// only — existing destinations, presets and their layer data are preserved
// when counts are unchanged (the common case). One pushUndo / one render.
function confirmQSEdit(){
  if(_kzQsGate()) return;   /* 16kz-answers (C) (F): no used name, at least one screen */
  if(_bdQsGate()) return;   /* 16kx-backdrop: asks first when a destination that carries content becomes a backdrop */
  const showName=document.getElementById('qs-show').value.trim();
  if(!showName){ _qsRequireName(); return; }   /* 16kt-sic-fix (5): the wizard's rule; the window stays open, nothing is written (before: renamed to "Untitled Show" unasked) */
  pushUndo();
  const _qsGeo0=_lbQsGeoSig();
  // 1 — Show name / date / venue → live toolbar inputs. 16kt-sic-fix (4): each written only when its trimmed value differs from the
  // trimmed value the show holds (a blank venue and N/A are the same venue), so an unchanged Update Show writes nothing and Save stays off.
  const snEl=document.getElementById('show-name');
  if(snEl&&(snEl.value||'').trim()!==showName){ snEl.value=showName; document.title=showName+' — Look Book Builder'; }
  const qsDateV=(document.getElementById('qs-date')||{}).value||'';
  const qsVenueV=((document.getElementById('qs-venue')||{}).value||'').trim()||'N/A';
  const sdEl=document.getElementById('show-date'); if(sdEl&&(sdEl.value||'')!==qsDateV) sdEl.value=qsDateV;
  const svEl=document.getElementById('show-venue'); if(svEl&&(((svEl.value||'').trim())||'N/A')!==qsVenueV) svEl.value=qsVenueV;
  _qsApplyMeta();

  // 2 — Destinations: update kept ones in place, then add / remove the delta.
  const targetS=Math.max(1,_qs.screens), curS=screens.length;
  const keepS=Math.min(targetS,curS);
  for(let i=0;i<keepS;i++){
    const r=qsGetRes(i);
    if(r){ screens[i].w=r.w; screens[i].h=r.h; }
    const nm=_qsScreenNames[i]&&String(_qsScreenNames[i]).trim();
    if(nm){ const _was=screens[i].name; screens[i].name=nm; if(!(_qsBd[i]&&!_bdIs(screens[i]))) _lbRenamedDest(_was,nm); if(nm!==_was) _lbxOwnNamesGo('dest',screens[i].id); }   /* 16lc-vpaux (C1): renamed here, renamed in every preset */   /* 16kx-r2fix: not for one turning into a backdrop: only ITS rows leave, not an AUX's of the old name */
  }
  _bdQsApply(keepS);   /* 16kx-backdrop: made, updated or back to a screen, inside this one undo step */
  if(targetS>curS){
    for(let i=curS;i<targetS;i++){
      const r=qsGetRes(i);
      const nm=(_qsScreenNames[i]&&String(_qsScreenNames[i]).trim())||_bdQsDef(i);   /* 16kx-r3 (K) */
      screens.push({id:uid(),name:nm,w:r.w,h:r.h,color:'#1a1a1a'});
      if(_qsBd[i]) _bdMake(screens[screens.length-1],Object.assign({fresh:true},_qsBd[i]));   /* 16kx-backdrop; 16kx-r3 (M): made as a backdrop, no resolution to give back */
    }
  } else if(targetS<curS){
    const removed=screens.slice(targetS);
    screens=screens.slice(0,targetS);
    removed.forEach(function(rs){
      const sid=rs.id;
      presets.forEach(function(p){
        if(p.layers) delete p.layers[sid];
        if(p.active) delete p.active[sid];
        if(p.colors) delete p.colors[sid];
        if(p.bgs) delete p.bgs[sid];
        if(p.opacities) delete p.opacities[sid];
        if(p.layerSizes) delete p.layerSizes[sid];
        if(p.crops) delete p.crops[sid];
        if(p.layerFx) delete p.layerFx[sid];
        if(p.aoi) delete p.aoi[sid]; if(p.edidNotes) delete p.edidNotes[sid];
        if(p.screenName) delete p.screenName[sid];
        if(p.bgNames) delete p.bgNames[sid];
        if(p.showMode) delete p.showMode[sid];
        if(p.rotations) delete p.rotations[sid];
      });
      if(typeof sel!=='undefined' && sel && sel.sid===sid) sel=null;
    });
  }
  // Rebuild every preset's destination strip so positions follow the new
  // set / sizes (mirrors deleteScreen's repack).
  if(_lbQsGeoSig()!==_qsGeo0) presets.forEach(function(p){ if(typeof repackPositions==='function') repackPositions(p.id); });

  // 3 — Presets: clone P01 for increases, drop from the end for decreases.
  const targetP=Math.max(1,_qs.presets), curP=presets.length;
  if(targetP>curP){
    for(let i=curP;i<targetP;i++) _qsClonePreset();
  } else if(targetP<curP){
    presets=presets.slice(0,targetP);
    if(typeof sel!=='undefined' && sel && !presets.some(p=>p.id===sel.pid)) sel=null;
    if(typeof renumberPresets==='function') renumberPresets();
  }

  // 4 — DSM / AUX: add / remove the delta (full per-preset cleanup on remove).
  const targetD=Math.max(0,_qs.dsms), curD=dsms.length;
  if(targetD>curD){
    for(let i=curD;i<targetD;i++){
      const nd={id:uid(),name:_kzAuxName(),w:1920,h:1080};   /* 16kz-answers (D) */
      dsms.push(nd);
      presets.forEach(function(p){ if(!p.dsmOn) p.dsmOn={}; p.dsmOn[nd.id]=true; });
    }
  } else if(targetD<curD){
    const dropped=dsms.slice(targetD);
    dsms=dsms.slice(0,targetD);
    dropped.forEach(function(dd){
      const lid=dd.id;
      presets.forEach(function(pr){
        if(pr.dsmOn) delete pr.dsmOn[lid];
        if(pr.dsmContent) delete pr.dsmContent[lid];
        if(pr.dsmColor) delete pr.dsmColor[lid];
        if(pr.dsmName) delete pr.dsmName[lid];
        if(pr.dsmType) delete pr.dsmType[lid];
      });
    });
  }

  // 5 — Canvas from the reconciled destinations.
  let totalW=0,maxH=0;
  screens.forEach(function(s){ totalW+=parseInt(s.w)||0; maxH=Math.max(maxH,parseInt(s.h)||0); });
  const cw=document.getElementById('cv-w'); if(cw) cw.value=totalW;
  const ch=document.getElementById('cv-h'); if(ch) ch.value=maxH;

  _qsEditMode=false;
  closeQS();
  scheduleRender();
}
