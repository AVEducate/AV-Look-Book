/* ═══ architect/wire/cards.js ═══ Wire, what happens: the left panel, its cards, hand-made cards, uploaded pictures ═══ */
const MIN_DIM=67, MAX_W=7680, MAX_H=4320;
function _wireConnCommit(inp,next){
  if(!inp||inp.dataset.sysDone) return; inp.dataset.sysDone='1';
  const pill=inp._sysPill, wrap=inp.parentNode, cell=wrap&&wrap.parentNode;
  const back=function(){ if(pill&&wrap&&cell&&wrap.isConnected) cell.replaceChild(pill,wrap); };
  const raw=String(inp.value||'').trim(); if(!raw||raw===String(inp.defaultValue||'').trim()){ back(); return; }
  const v=_sysConnBuiltIn(raw)||raw;
  const ds=(pill&&pill.dataset)||{}; const kind=ds.sysKind||'', id=ds.sysId||'';
  if(v===String(ds.sysValue||'')){ back(); return; }
  let done=false;
  _sysWithUndo(function(){ done=_wireConnWrite(kind,id,v); if(done) _sysRememberConn(v); });
  if(!done){ back(); return; }
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  const spot=_wireFocusSpot(next,inp), byKey=!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down);
  /* a Wire redraw can be what took the box away (a tap on the drawing redraws it): the box's blur then runs INSIDE that
     redraw, whose panel was built before this write. So the redraw starts on the next tick, after that one has finished. */
  setTimeout(function(){ _sysRenderAfterPress(function(){ _wireRefocusSpot(spot,byKey); }, function(){ if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen(); if(typeof _sysRefreshIfOpen==='function') _sysRefreshIfOpen(); }); },0);
}
/* the + of a Wire Advanced heading (key: 'src' | 'dst' | 'aux') */
function _lbhcPlus(key){
  const kd=(key==='aux'||key==='dsm')?'dsm':((key==='dst')?'dst':'src'), r=_lbhcRule();
  if(r==='wire'){ _lbhcWire(kd); return; }
  if(r==='io'){ _lbhcMakeIo(kd); return; }
  _lbhcWin(kd);
}
/* a pick from one of its menus (the I/O Patch's: Connector, Resolution, the name list): one Undo step */
function _lbfWcPick(trigger,opt){
  const ds=trigger.dataset, k=ds.sysKind, id=ds.sysId, f=ds.sysField, v=(opt&&opt.value!=null)?String(opt.value):'';
  if(f==='connector'&&opt&&opt.custom){ _sysConnAsk(trigger); return; }   /* Custom... types the connector in the card, as on every card */
  if(f==='resolution'&&opt&&opt.custom){ _sysOpenCustomResModal(k,id,ds.sysValue||''); return; }
  if(f==='src-name'||f==='dst-name'){
    const cell=trigger.closest('.sys-name-cell'), inp=cell?cell.querySelector('.sys-name-input'):null;
    if(opt&&opt.custom){ if(inp){ try{ inp.focus(); inp.select(); }catch(e){} } return; }
    _lbfWcRename(k,id,v,inp); return;
  }
  const field=(f==='connector')?'connectorType':((f==='resolution')?'resolution':''); if(!field) return;
  let ch=false; _sysWithUndo(function(){ ch=_lbfWcSet(k,id,field,v); });
  if(ch) _lbfWcAfter();
}
function _lbfWcRename(k,id,v,inp){
  let ch=false; _sysWithUndo(function(){ ch=_lbfWcSet(k,id,'name',v); });
  const it=_lbfWcItem(k,id); if(inp&&it){ inp.value=it.name||''; inp.dataset.sysOldName=it.name||''; }
  if(ch) _lbfWcAfter();
}
/* Reset asks in the I/O Patch's window (a source: cable type and resolution; a destination / AUX: the cable type) */
function _lbfWcReset(k,id){
  const it=_lbfWcItem(k,id); if(!it) return; const src=(k==='wcsrc');
  _sysConfirmModal({ title:'Reset Metadata',
    bodyHtml:(src?'Clear the <strong>Cable Type</strong> and the <strong>Resolution</strong>':'Clear the <strong>Cable Type</strong>')+' of <strong>'+_esc(it.name||'')+'</strong>?<br><br>'+(src?'The name is kept.':'The name and the resolution (an output’s resolution is its size) are kept.')+' A hand-made card lives on Wire &rsaquo; Advanced only.',
    confirmLabel:'Reset', destructive:false,
    onConfirm:function(){
      if(!(it.connectorType||(src&&it.resolution))) return;   /* nothing to clear: no write, no Undo step */
      _sysWithUndo(function(){ it.connectorType=''; if(src) it.resolution=''; });
      _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave();
      _lbfWcAfter();
    } });
}
function _cmMvCycle(id){   /* the picture on the Wire card: the I/O card's own cycle (one undo step, Save lit), then Wire again */
  const a=document.activeElement, back=!!(a&&a.getAttribute&&a.getAttribute('data-cm-mvpic')===String(id));
  _mvPicCycle(id);
  if(typeof _wireRender==='function') _wireRender();
  if(back){ const e=Array.prototype.find.call(document.querySelectorAll('#wire-sources-panel [data-cm-mvpic]'),function(x){ return x.getAttribute('data-cm-mvpic')===String(id); }); if(e) try{ e.focus({preventScroll:true}); }catch(err){} }
}
function _cmMvResPick(id,btn){
  const m=_cmMvById(id); if(!m||typeof openSharedResPicker!=='function') return;
  openSharedResPicker({ anchor:btn, currentValue:m.resolution||'', onPick:function(p){ if(p&&p.w&&p.h) _wireSetDestField('mv', m.id, 'resolution', p.w+'x'+p.h); } });
}
function _cmMvDragStart(ev,id){ try{ ev.dataTransfer.setData('text/plain','wire-adv-mv:'+id); ev.dataTransfer.effectAllowed='copy'; }catch(e){} }

function _wireAdvDragStart(ev, name){
  // Source card → canvas drag. Legacy signature preserved.
  try {
    _lbkDragBlur(ev.currentTarget);   /* 16lc-vpcards-fix (F6) */
    ev.dataTransfer.setData('text/plain', 'wire-adv-source:' + name);
    ev.dataTransfer.effectAllowed = 'copy';
  } catch(e){}
}
function _wireAdvDestDragStart(ev, sid){
  // Destination card → canvas drag (creates an `adst:` instance on drop).
  try {
    _lbkDragBlur(ev.currentTarget);   /* 16lc-vpcards-fix (F6) */
    ev.dataTransfer.setData('text/plain', 'wire-adv-dest:' + sid);
    ev.dataTransfer.effectAllowed = 'copy';
  } catch(e){}
}
function _wireAdvDsmDragStart(ev, dsmId){
  // AUX/DSM card → canvas drag (creates an `adsm:` instance on drop).
  try {
    _lbkDragBlur(ev.currentTarget);   /* 16lc-vpcards-fix (F6) */
    ev.dataTransfer.setData('text/plain', 'wire-adv-dsm:' + dsmId);
    ev.dataTransfer.effectAllowed = 'copy';
  } catch(e){}
}

function _wireUploadThumbnail(key){
  // key is a prefixed thumbnail key: 'src:<name>', 'dst:<sid>', or 'dsm:<dsmId>'.
  // Resize via canvas to 240x140 max → store as data URL in wireThumbnails.
  // For source uploads, also sample the dominant colour and assign it
  // as the source's cable colour so wires / tiles instantly match the
  // brand of whatever image the user just dropped in.
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.addEventListener('change', function(){
    const file = inp.files && inp.files[0];
    if(!file){ inp.remove(); return; }
    const reader = new FileReader();
    reader.onload = function(e){
      const img = new Image();
      img.onload = function(){
        const MAX_W = 240, MAX_H = 140;
        let w = img.width, h = img.height;
        const scale = Math.min(MAX_W / w, MAX_H / h, 1);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const dominant = _wireDominantColor(canvas);
        if(typeof pushUndo === 'function') pushUndo();
        if(typeof wireThumbnails === 'undefined' || wireThumbnails === null) wireThumbnails = {};
        wireThumbnails[key] = dataUrl;
        // Auto-apply the dominant colour to the source's cable colour.
        if(dominant && key.indexOf('src:') === 0){
          const name = key.slice(4);
          _wireSetSourceColorQuiet(name, dominant);
        }
        else if(dominant) _cmUploadColour(key, dominant);   /* 16la-colour-mv (Q): a destination / AUX card too, in the upload's own undo step */
        if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
        _wireRender();
        inp.remove();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
  inp.click();
}

function _wireRemoveThumbnail(key, ev){
  if(ev) ev.stopPropagation();
  if(!wireThumbnails || !wireThumbnails[key]) return;
  if(typeof pushUndo === 'function') pushUndo();
  delete wireThumbnails[key];
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}

function _wireRenderSourcesPanel(container){
  // Left panel \u2014 three collapsible panes: Sources, Destinations, AUX\u00b7DSM.
  // Each pane uses the same card pattern (thumbnail + name + resolution).
  // Sources additionally have a Primary/Backup toggle (source-specific).
  // Collapse state persists in wireSettings.panes.
  if(typeof wireThumbnails === 'undefined' || wireThumbnails === null) wireThumbnails = {};
  if(!wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  if(!wireSettings.panes) wireSettings.panes = { src: true, dst: true, aux: true };
  const panes = wireSettings.panes;
  const names = _lbvWireNames();   /* 16lc-vpvideo: and every video / picture file (Omar: "Show them everywhere"), in the I/O Patch's order */
  const dests = _lbnSortOut('dst', (typeof screens !== 'undefined' ? _bdNoBd(screens) : []));   /* 16lc-vpcards-fix (E2): number order */
  const dsmList = _lbnSortOut('aux', (typeof dsms !== 'undefined' ? dsms : []));
  const isAdvanced = (wireSettings.wireView === 'advanced');
  const _lbcN = _lbcSrcNo(), _lbcD = 'wire';   /* 16lc-vpcards: the I/O Patch card at Wire's size (the phone keeps Wire's own: frozen); it drags onto the drawing as before */
  _lbcCloneCss();

  const chev = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>';   // 16fz: double chevron, matches every other collapse/expand control
  // "+" icon shown in Advanced view at the right end of each pane header
  // — clicking it adds a blank custom card (Source / Destination / AUX·DSM).
  const plusIcon = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
  // panelSide: pass 'left' on the very first pane header to render the
  // panel-level collapse toggle inline at the right edge. The button
  // matches the size/shape of the "+" button so they sit naturally side
  // by side. Click stops propagation so the section doesn't also toggle.
  function paneHdr(key, label, count, addFn, panelSide){
    const collapsed = !panes[key];
    const plus = (isAdvanced && addFn)
      ? '<button class="wire-pane-add" title="Add a custom ' + (key === 'src' ? 'source' : (key === 'dst' ? 'destination' : 'AUX / DSM')) + '" onclick="event.stopPropagation();' + ('_lbhcPlus(\'' + key + '\')') + '">' + plusIcon + '</button>'
      : '';
    const panelToggle = panelSide
      ? '<button class="wire-panel-inline-toggle" onclick="event.stopPropagation();_wireTogglePanelCollapse(\'' + panelSide + '\')" title="Collapse / expand panel" aria-label="Toggle panel"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5" fill="currentColor" opacity=".22"/></svg></button>'
      : '';
    return '<div class="wire-pane-hdr' + (collapsed ? ' collapsed' : '') + '" onclick="_wireTogglePane(\'' + key + '\')">'
         +   '<span class="wire-pane-title"><span class="wire-pane-strip ' + (key === 'src' ? 'blue' : key === 'dst' ? 'orange' : 'amber') + '"></span>' + chev + label + '</span>'
         +   '<span class="wire-pane-meta">'
         +     '<span class="wire-pane-count">' + count + '</span>'
         +     plus
         +     panelToggle
         +   '</span>'
         + '</div>';
  }
  function emptyBody(message){
    return '<div style="padding:14px 18px;color:var(--text3);font-size:11px;font-style:italic;line-height:1.5">' + message + '</div>';
  }

  let html = '';

  // Pull the Advanced custom library so we can append it to each pane.
  const customSources = (isAdvanced && wireAdvanced && Array.isArray(wireAdvanced.customSources)) ? wireAdvanced.customSources : [];
  const customDests   = (isAdvanced && wireAdvanced && Array.isArray(wireAdvanced.customDests))   ? wireAdvanced.customDests   : [];
  const customDsms    = (isAdvanced && wireAdvanced && Array.isArray(wireAdvanced.customDsms))    ? wireAdvanced.customDsms    : [];
  const _lbhcD = (isAdvanced) ? _lbhcIoOuts(false) : [], _lbhcA = (isAdvanced) ? _lbhcIoOuts(true) : [];   /* 16lp-wirecards: every I/O-only destination / AUX, with the others */

  // \u2500\u2500 Sources pane \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  html += '<div class="wire-pane">';
  html += paneHdr('src', 'All Sources', names.length + customSources.length, '_wireAdvAddCustomSource', 'left');
  html += '<div class="wire-pane-body">';
  if(names.length === 0 && customSources.length === 0){
    html += emptyBody('No sources yet. Add layer content, BGs, or sources in I/O Patch to populate this list.');
  } else {
    names.forEach(n => { html += _lbcSrcCard(n, _lbcN[n], _lbcD); });   /* 16lc-vpcards */
    customSources.forEach((s, i) => { html += _lbfWcCard('wcsrc', s, i); });   /* 16lc-vpfinish (D4, Omar: "I/O standard card too"); the phone keeps its own (frozen) */
  }
  html += '</div></div>';

  // \u2500\u2500 Destinations pane \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  html += '<div class="wire-pane">';
  html += paneHdr('dst', 'All Destinations', dests.length + customDests.length + _lbhcD.length, '_wireAdvAddCustomDest');
  html += '<div class="wire-pane-body">';
  if(dests.length === 0 && customDests.length === 0 && !_lbhcD.length){
    html += emptyBody('No destinations yet. Add screens in the Video Presets view.');
  } else {
    dests.forEach(s => { html += _lbcOutCard('dest', s, _lbcD); });   /* 16lc-vpcards */
    _lbhcD.forEach(d => { html += _lbcOutCard('iodest', d, _lbcD); });   /* 16lp-wirecards */
    customDests.forEach((d, i) => { html += _lbfWcCard('wcdst', d, i); });   /* 16lc-vpfinish (D4) */
  }
  html += '</div></div>';

  // \u2500\u2500 AUX\u00b7DSM pane \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  html += '<div class="wire-pane">';
  html += paneHdr('aux', 'AUX / DSM', dsmList.length + customDsms.length + _lbhcA.length, '_wireAdvAddCustomDsm');
  html += '<div class="wire-pane-body">';
  if(dsmList.length === 0 && customDsms.length === 0 && !_lbhcA.length){
    html += emptyBody('No AUX or DSM outputs yet. Add them from the DSM toolbar in the Video Presets view.');
  } else {
    dsmList.forEach(d => { html += _lbcOutCard('aux', d, _lbcD); });   /* 16lc-vpcards */
    _lbhcA.forEach(d => { html += _lbcOutCard('iodest', d, _lbcD); });   /* 16lp-wirecards */
    customDsms.forEach((d, i) => { html += _lbfWcCard('wcaux', d, i); });   /* 16lc-vpfinish (D4) */
  }
  html += '</div></div>';
  html += _cmMvPaneHTML();   /* 16la-colour-mv (R): the Multiviewers pane, after AUX / DSM */

  if(_lbcLater(container, function(){ _wireRenderSourcesPanel(container); })) return;   /* 16lc-vpcards: a press held on a card: after it */
  const _lbcSp = _iogSpot(container, document.activeElement), _lbcSp2 = (!_lbcSp) ? _lbcSpot2(container) : null;   /* 16lc-vpcards: the focus comes back to the same control of the same card (or the same panel control) */
  container.innerHTML = html;
  _lbgSbFit('wire');   /* 16lc-vpcards-fix (G) */
  if(_lbcSp) _iogRefocus(container, _lbcSp); else if(_lbcSp2) _lbcRefocus2(container, _lbcSp2);
}
