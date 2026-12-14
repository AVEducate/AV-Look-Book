/* ═══ architect/wire/details.js ═══ Wire, what happens: the right panel: Details, Presets, Project Info ═══ */
function _wireSelectPreset(pid){
  if(pid === null) _wireState.activePreset = null;
  else if(_wireState.activePreset === pid) _wireState.activePreset = null;
  else _wireState.activePreset = pid;
  _wireState.selectedNodes.clear();
  _wireState.selectedEdgeKey = null;
  _wireRender();
}

// Build the auto-placeholder thumbnail (name in white bold on `colour`).
// Used everywhere the user hasn't uploaded an actual image yet, so the
// panel + canvas never look "empty" — there's always a coloured tile
// showing what the slot is named.
// 16el: company logo (Project Info) — same flow as a source thumbnail, stored
// on showMeta.logo (rides in the .avlb) and printed in the sheet's logo cell.
function _wireUploadLogo(){
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.addEventListener('change', function(){
    const file = inp.files && inp.files[0];
    if(!file){ inp.remove(); return; }
    const isPng = /png|gif|svg/i.test(file.type || '');
    const reader = new FileReader();
    reader.onload = function(e){
      const img = new Image();
      img.onload = function(){
        const MAX_W = 560, MAX_H = 240;
        let w = img.width, h = img.height;
        const scale = Math.min(MAX_W / w, MAX_H / h, 1);
        w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        if(typeof showMeta !== 'object' || !showMeta) showMeta = _showMetaFrom(null);
        showMeta.logo = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88);
        if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
        if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
        if(typeof _wireSyncTitleBlock === 'function') _wireSyncTitleBlock();
        inp.remove();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
  inp.click();
}
function _wireIpCommit(inp){
  let v = String(inp.value || '').trim();
  if(v && v === (inp.dataset.prefill || '')) v = '';    // untouched prefill = nothing entered
  v = v.replace(/\.+$/, '');
  _wireSetSourceIp(inp.dataset.src, v);
}
function _fxIpCommitCustom(inp){   /* its own undo step, as _wireSetSourceIp; nothing when the address is unchanged */
  const it=inp?_fxCustomOut(inp.dataset.cout,inp.dataset.cid):null; if(!it) return;
  const v=String(inp.value||'').trim().replace(/\.+$/,'');
  if(v===String(it.ip||'').trim()) return;
  if(typeof pushUndo==='function') pushUndo();
  it.ip=v;
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  _wireRender();
}
