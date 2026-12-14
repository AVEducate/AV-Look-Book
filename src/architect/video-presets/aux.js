/* ═══ architect/video-presets/aux.js ═══ Video Presets, what happens: AUX / DSM boxes and their panel ═══ */

// Removes the LAST DSM/AUX in the list. Mirrors addDSM but with a
// destructive-confirm gate since this wipes the entry from every
// preset's dsmOn / dsmContent / dsmColor maps.
// Session flag: once the user confirms a DSM/AUX removal, skip the
// confirmation dialog for the rest of the session. Reset on New Show.
let _dsmRemoveConfirmed = false;
// Controller seam (2026-06-22, Phase 1 — top toolbar). The view calls actions.*
// instead of reaching for logic/data directly. Wrappers forward to the existing
// functions (which still own their own redraw); Phase 2 swaps those inner
// render() calls to scheduleRender(). One place to find/change each operation.
var actions={
  addPreset:function(){ const _n=presets.length; addPreset(); if(presets.length>_n) _wayAfterAdd(); },   /* 16kt-way W1 / W3 */
  addDestination:function(){ openModal(); },
  editShowInfo:function(){ _lbQsDropPick(); if(screens.length===0&&presets.length===0){ openQS(); return; } openQSEdit(); },   /* 16kt-sic-fix (1): no pick behind the window */   /* 16kt-sic (decision 24): the pencil on the SHOW label row, above the Show name (16ku-topbar); an empty show gets plain Quick Setup, as + Destination does */
  undo:function(){ doUndo(); },
  redo:function(){ doRedo(); },
  collapseAll:function(){ collapseAllPresets(); },
  expandAll:function(){ expandAllPresets(); },
  save:function(e){ saveProject(e); },
  newShow:function(){ newShow(); },
  load:function(){ loadProjectPicker(); },
  exportExcel:function(){ exportExcel(); },
  exportLookBook:function(){ exportLookBook(); },
  send:function(){ sendShow(); },
  advancedMenu:function(e){ toggleAdvancedMenu(e); },
  help:function(){ openHelp(); },
  // preset-row + DSM editing operations (Phase 5 — controller seam rollout)
  copyPreset:function(pid){ copyPreset(pid); },
  pastePreset:function(pid){ pastePreset(pid); },
  deletePreset:function(pid){ deletePreset(pid); },
  resetPreset:function(pid){ resetPreset(pid); },
  toggleMinimize:function(pid){ toggleMinimize(pid); },
  addDSM:function(){ pushUndo(); addDSM(); },
  removeDSM:function(){ removeLastDSM(); },
  toggleDSM:function(pid,dsmId){ toggleDSM(pid,dsmId); },
  setDsmLabel:function(lbl){ if(_dsmLabel!==lbl){ _dsmLabel=lbl; scheduleRender(); } },
  // panel + advanced-canvas operations (Phase 6)
  setShowMode:function(m){ spSetShowMode(m); },
  toggleAdvFeature:function(f){ toggleAdvFeature(f); },
  fitCanvas:function(){ fitCanvasFromMenu(); },
  dsmPanelContent:function(pid,dsmId,label,color){ dsmPanelSelContent(pid,dsmId,label,color); }
};
/* (C3) the band's AUX pill. A click switches the AUX once the double-click window has passed, so the second click of a double-click only
   opens AUX PROPERTIES: the AUX stays as it was and no Undo step is made. A slow double-click whose first click had already switched it
   switches it back and takes that step away again. Enter / Space on the pill (no click count) switch at once. The phone keeps its own. */
var _LBX_DBL=300, _lbxPillT=null, _lbxPillRan=null;
/* ── 16lq-auxsize (#2, "should stop at a 4k resolution 3840x2160" / "continue that then"): an AUX is at most 3840 x 2160, wherever its
   size is set: AUX Properties (says the range and stays open, as Destination Properties does since 16lm-whcheck), the I/O Patch and
   Wire cards, A0, a hand-made AUX card, an I/O-only AUX; the resolution menus grey the sizes above. A size it already has stays. ── */
var _AUX_MAX_W=3840, _AUX_MAX_H=2160, _AUX_SIZE_TIP='An AUX stops at 3840 × 2160 (a 4K resolution)';
function removeLastDSM(){
  if(!Array.isArray(dsms) || dsms.length === 0) return;
  const last = dsms[dsms.length - 1];
  const lastName = (last && last.name) || (_dsmLabel||'AUX');
  const _doRemove = function(){
    if(typeof pushUndo === 'function') pushUndo();
    const lastId = last.id;
    dsms = dsms.filter(d => d.id !== lastId);
    presets.forEach(pr => {
      if(pr.dsmOn) delete pr.dsmOn[lastId];
      if(pr.dsmContent) delete pr.dsmContent[lastId];
      if(pr.dsmColor) delete pr.dsmColor[lastId];
      if(pr.dsmName) delete pr.dsmName[lastId];
      if(pr.dsmType) delete pr.dsmType[lastId];
    });
    scheduleRender();
  };
  // Once confirmed this session, remove directly — no dialog. Cancel does
  // NOT set the flag, so it keeps asking until an actual Remove.
  if(_dsmRemoveConfirmed){
    _doRemove();
    return;
  }
  if(typeof showConfirm === 'function'){
    showConfirm({
      variant: 'destructive',
      title: 'Remove ' + lastName + '?',
      message: 'This will remove "' + lastName + '" from every preset.\nThis cannot be undone (except via Undo).',
      confirmLabel: 'Remove',
      onConfirm: function(){ _dsmRemoveConfirmed = true; _doRemove(); }
    });
  } else {
    _doRemove();
  }
}
// DSM single-click now handled inline (select only)

function dsmPanelSelContent(pid,dsmId,label,color){
  setDSMContent(pid,dsmId,label);
  if(color) setDSMColor(pid,dsmId,color);
  const pop=document.getElementById('dsm-panel');
  if(pop)pop.remove();
  scheduleRender();
}


// ══════════════════════════════════════════════════════════════════════
// SCREEN MANAGEMENT
// Add, delete, resize, rename screens. Screen properties popup.
// ══════════════════════════════════════════════════════════════════════


function openDSMPanel(e,pid,dsmId){
  e.stopPropagation();
  const dsm=dsms.find(x=>x.id===dsmId);
  const p=presets.find(x=>x.id===pid);
  if(!dsm||!p)return;
  const existing=document.getElementById('dsm-panel');
  if(existing)existing.remove();

  const curLabel=getDSMContent(pid,dsmId);
  const curColor=getDSMColor(pid,dsmId);

  // Build content type rows — matches layer panel pattern (2026-05-21):
  //   1. Common 6 (LOGO/GFX A/B/PBP A/B/IMAG) render as a colored button
  //      grid above. Their labels are filtered out of the library list
  //      so they don't double-list.
  //   2. customLibrary entries first (newest first), then CONTENT.
  //   3. Malformed entries (no .l field) are dropped.
  const _commonLabels = new Set(_LP_COMMON_CONTENT.map(c=>c.label));
  const _customItems = (Array.isArray(customLibrary)?customLibrary:[])
    .filter(c => c && c.l && !_commonLabels.has(c.l))
    .slice().reverse();
  const _contentItems = CONTENT.filter(c => !_commonLabels.has(c.l));
  const _orderedItems = [..._customItems, ..._lbvIoItems(_commonLabels), ..._contentItems];   /* 16lc-vpvideo: and the sources made with + Add source on the I/O Patch (Omar: "Show them everywhere") */
  const contentRows=_orderedItems.map(ct=>{
    const esc=ct.l.replace(/\\/g,'\\\\').replace(/'/g,"\\'");
    const isSel=ct.l===curLabel;
    const _cc=_ccOf(ct);   /* 16ku-colours: the colour in force — shown in the dot, and the one this row hands the AUX */
    return `<div onclick="actions.dsmPanelContent('${pid}','${dsmId}','${esc}','${_cc}')"
      style="display:flex;align-items:center;gap:7px;padding:3px 6px;border-radius:4px;cursor:pointer;background:${isSel?'#262c36':'transparent'}"
      onmouseover="this.style.background='#252830'" onmouseout="this.style.background='${isSel?'#262c36':'transparent'}'">
      <div style="width:10px;height:10px;border-radius:2px;flex-shrink:0;background:${_lbvBg(ct,_cc)}"></div>
      <span style="font-size:11px;color:${isSel?'#c8dff5':'#aaa'}">${isSel?'✓ ':''}${_esc(ct.l)}</span>
    </div>`;
  }).join('');
  // Common content-type button grid — same component as layer panel.
  // Clicking one calls dsmPanelSelContent directly (same handler as the
  // library list rows), so the existing setDSMContent/setDSMColor chain
  // and the panel-close-on-pick flow apply unchanged.
  const commonGrid = _LP_COMMON_CONTENT.map(c => {
    const sel = (curLabel === c.label) ? ' selected' : '';
    return '<button type="button" class="lp-common-btn'+sel+'" style="--c:'+c.color+'" '
      + 'onclick="actions.dsmPanelContent(\''+pid+'\',\''+dsmId+'\',\''+c.label+'\',\''+c.color+'\')">'
      + '<span class="swatch"></span>'+c.label+'</button>';
  }).join('');

  const pop=document.createElement('div');
  pop.id='dsm-panel';
  pop.classList.add('pm','p-amber');
  pop.style.cssText='position:fixed;z-index:600;padding:16px;width:250px;max-height:90vh;overflow-y:auto';
  pop.addEventListener('click',ev=>ev.stopPropagation());
  // Section header style — reused so the panel reads as a sibling of
  // the layer panel (same amber-bullet headers, same spacing).
  const _sh = function(label, suffix){
    return '<div style="font-size:11px;font-weight:800;color:var(--n-amber);letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px;display:flex;align-items:center;gap:6px">'
      + '<span style="width:2px;height:10px;border-radius:1px;background:var(--n-amber);box-shadow:0 0 4px var(--n-amber);display:inline-block"></span>'
      + label + (suffix?' <span style="font-weight:500;color:var(--text3);letter-spacing:.04em;text-transform:none">'+suffix+'</span>':'') + '</div>';
  };

  pop.innerHTML=`
    <div class="pm-hdr">
      <div class="pm-strip"></div>
      <h3>AUX Properties</h3>
      <span class="pm-meta">${_esc(dsm.name)}</span>
      <div class="pm-dot"></div>
      <button class="pm-close" onclick="document.getElementById('dsm-panel').remove();if(typeof _homeClearOpen==='function')_homeClearOpen()" title="Close AUX properties" aria-label="Close AUX properties"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg></button>
    </div>

    ${_sh('Name','· all presets')}
    <input id="dsmp-name" value="${_esc(getDSMName(pid,dsmId))}"
      style="width:100%;font-size:12px;padding:7px 14px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#fff;outline:none;box-sizing:border-box;margin-bottom:12px;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s"
      data-fx="amber" aria-label="AUX name (${'all presets'})">

    ${_sh('Content Type','')}
    ${curLabel?('<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px"><span style="font-size:10px;color:var(--n-cyan)">'+_esc(curLabel)+'</span><span onclick="actions.dsmPanelContent(\''+pid+'\',\''+dsmId+'\',\'\',\'\')" style="font-size:11px;color:#555;cursor:pointer;padding:1px 5px;border:1px solid #333;border-radius:3px">✕ Clear</span></div>'):''}
    <div class="lp-common-grid" style="margin-bottom:12px">${commonGrid}</div>

    ${_sh('Content Library','')}
    <div style="max-height:140px;overflow-y:auto;border:1px solid var(--n-line);border-radius:8px;padding:4px;background:linear-gradient(180deg,#10131a 0%,#0b0d11 100%);box-shadow:inset 0 2px 6px rgba(0,0,0,.5);margin-bottom:12px">
      ${contentRows}
    </div>

    ${_sh('Size','')}
    <div style="display:grid;grid-template-columns:1fr 16px 1fr;gap:6px;align-items:end;margin-bottom:10px">
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Width</div>
        <input id="dsmp-w" type="number" value="${dsm.w}" min="67" max="${_AUX_MAX_W}"
          style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#9dd6ff;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
          data-fx="amber-c" aria-label="AUX width (px)">
      </div>
      <div style="color:var(--text3);font-size:13px;text-align:center;padding-bottom:8px">×</div>
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Height</div>
        <input id="dsmp-h" type="number" value="${dsm.h}" min="67" max="${_AUX_MAX_H}"
          style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#9dd6ff;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
          data-fx="amber-c" aria-label="AUX height (px)">
      </div>
    </div>

    <div style="display:flex;gap:8px;margin-top:10px;margin-bottom:10px">
      <button id="dsmp-apply" class="pm-btn-primary is-amber">Apply</button>
      <button onclick="document.getElementById('dsm-panel').remove();if(typeof _homeClearOpen==='function')_homeClearOpen()" class="pm-btn-cancel" style="flex:0 0 auto">Cancel</button>
    </div>


    <div style="padding-top:10px;border-top:1px solid var(--n-line);margin-top:10px">
      <button id="dsmp-remove" class="pm-btn-danger">✕ Remove AUX Globally</button>
    </div>`;

  pop.querySelector('#dsmp-apply').addEventListener('click',()=>{
    if(!_lbqAuxSizeOk(pop,dsm)) return;   /* 16lq-auxsize */
    const _vpU=_vpSnap();
    const newName=pop.querySelector('#dsmp-name').value.trim()||dsm.name;
    const newW=Math.max(67,Math.min(7680,parseInt(pop.querySelector('#dsmp-w').value)||dsm.w));
    const newH=Math.max(67,Math.min(4320,parseInt(pop.querySelector('#dsmp-h').value)||dsm.h));
    if(newName!==getDSMName(pid,dsmId)&&!(_kzLow(newName)!==_kzLow(getDSMName(pid,dsmId))&&_kzOutRenameBlocked(dsm,newName,null))) _lbxAuxRename(dsm,newName);   /* 16kz-answers (C) */
      dsm.w=newW;dsm.h=newH;
    _vpPush(_vpU);
    pop.remove();scheduleRender();
  });
  // Custom label input removed from the panel (2026-05-21 redesign).
  // Custom labels can be added via the Library editor or by typing
  // directly into an AUX cell in the table; no per-panel handler needed.
  pop.querySelector('#dsmp-remove').addEventListener('click',()=>{
    pop.remove();   /* 16lc-vpaux (C3): asks first, like the I/O Patch trash; Cancel changes nothing */
    _lbxRemoveAux(dsmId,function(){
    pushUndo();
    dsms=dsms.filter(x=>x.id!==dsmId);
    presets.forEach(pr=>{
      if(pr.dsmOn)delete pr.dsmOn[dsmId];
      if(pr.dsmContent)delete pr.dsmContent[dsmId];
      if(pr.dsmColor)delete pr.dsmColor[dsmId];
      if(pr.dsmName)delete pr.dsmName[dsmId];
      if(pr.dsmType)delete pr.dsmType[dsmId];
    });
    scheduleRender();
    });
  });
  pop.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'){ev.preventDefault();pop.querySelector('#dsmp-apply').click();}
    if(ev.key==='Escape')pop.remove();
  });

  const r=e.target.getBoundingClientRect();
  pop.style.left=Math.min(r.right+8,window.innerWidth-258)+'px';
  pop.style.top=Math.max(_topbarSafeTop(),Math.min(r.top,window.innerHeight-500))+'px';
  document.body.appendChild(pop);
  _pmFit(pop);   // 16fp: after attach — needs the real height
  makeDraggable(pop,pop.querySelector('div'));
  setTimeout(()=>pop.querySelector('#dsmp-name').select(),50);
}
function _lbxPill(e,pid,dsmId){
  const n=(e&&e.detail)|0;
  if(n>=2){
    if(_lbxPillT&&_lbxPillT.pid===pid&&_lbxPillT.dsmId===dsmId){ clearTimeout(_lbxPillT.t); _lbxPillT=null; }
    else if(_lbxPillRan&&_lbxPillRan.pid===pid&&_lbxPillRan.dsmId===dsmId&&Date.now()-_lbxPillRan.at<1500) _lbxPillBack(_lbxPillRan);
    _lbxPillRan=null;
    selDSM={pid:pid,dsmId:dsmId}; openDSMPanel(e,pid,dsmId);
    return;
  }
  _lbxPillRan=null;
  if(_lbxPillT){ const w0=_lbxPillT; clearTimeout(w0.t); _lbxPillT=null; _lbxPillRun(w0,false); }   /* another pill's click still waiting: it runs now */
  if(n===1){ const w={pid:pid,dsmId:dsmId}; w.t=setTimeout(function(){ if(_lbxPillT!==w) return; _lbxPillT=null; _lbxPillRun(w,true); },_LBX_DBL); _lbxPillT=w; return; }
  _lbxPillRun({pid:pid,dsmId:dsmId},false);
}
function _lbxPillRun(w,mouse){
  const n0=_undoStack.length;
  actions.toggleDSM(w.pid,w.dsmId);
  _lbxPillRan=mouse?{pid:w.pid,dsmId:w.dsmId,at:Date.now(),pushed:_undoStack.length>n0}:null;
}
function _lbxRemoveAux(dsmId,go){
  _lbDelAsk('aux',dsmId,'vp'); return;   /* 16lo-delwin */
  const info=_sysGetRowEntity('aux',dsmId);
  _sysConfirmModal({title:'Delete '+(info.kindLabel||'Row'),bodyHtml:_lbxDelBody('aux',info),confirmLabel:'Delete',destructive:true,onConfirm:go});
}
/* 16kt (Omar, decision 13): a source dropped on an AUX box sets what that AUX shows in THIS preset - the one thing the
   Simple table could do and the Advanced page could not. It goes through the SAME setter as the Simple table's AUX cell
   (setDSMContent): one undo step, and no step at all when that AUX already shows that name. An AUX switched off in this
   preset has no box to drop on, exactly as it has no cell in the Simple table. */
function _fsAssignAux(pid,dsmId,name){
  if(!pid||!dsmId) return;
  setDSMContent(pid,dsmId,name);
  scheduleRender(); if(fsPresetId) renderFullscreen();
}
