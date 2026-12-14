/* ═══ gui/wire/details.js ═══ Wire, what is drawn: the right panel: Details, Presets, Project Info ═══ */
var _wireTitleBlockBound = false;
function _wireSyncTitleBlock(){
  const box = document.getElementById('wire-title-block');
  if(!box) return;
  const active = document.activeElement;
  box.querySelectorAll('.wire-tb-inp[data-tb]').forEach(inp => {
    if(inp === active) return;
    const v = _wireTitleBlockRead(inp.dataset.tb);
    if(inp.value !== v) inp.value = v;
  });
  const drawn = document.getElementById('wtb-drawn');
  if(drawn) drawn.textContent = _fmtMDY(new Date());
  const lg = document.getElementById('wtb-logo');   // 16el
  if(lg){
    const l = (typeof showMeta === 'object' && showMeta && showMeta.logo) ? showMeta.logo : '';
    lg.innerHTML = (l ? '<img src="' + l + '" alt="Company logo" draggable="false"/><button class="wire-thumb-clear" onclick="event.stopPropagation();_wireRemoveLogo()" title="Remove logo" aria-label="Remove logo">\u2715</button>' : _wireAutoThumbHTML('LOGO', '#3a4250')) + _wireThumbHintHTML();
  }
  if(_wireTitleBlockBound) return;
  _wireTitleBlockBound = true;
  box.querySelectorAll('.wire-tb-inp[data-tb]').forEach(inp => {
    const commit = function(){ _wireTitleBlockWrite(inp.dataset.tb, inp.value); };
    inp.addEventListener('change', commit);
    inp.addEventListener('blur', function(){ commit(); _wireSyncTitleBlock(); }); // re-read so Venue "N/A" fallback shows
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.keyCode === 13){ e.preventDefault(); inp.blur(); } e.stopPropagation(); }); // don't trigger wire shortcuts (Delete/Esc) while typing
  });
}
function _cmMvDetailsHTML(id){
  const m=_cmMvById(id), st=_slbState(), j=st.outs.indexOf('mv:'+String(id));   /* 16lb-simple: its router row, as drawn */
  return '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6">'
    +'<div style="font-size:10px;font-weight:800;color:var(--text3);letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px">Multiviewer</div>'
    +'<div style="font-size:14px;font-weight:700;color:'+_cmMvC()+';margin-bottom:10px;word-break:break-word">'+_lbuDet(m?(m.name||id):id)+'</div>'
    +'<div style="color:var(--text3);font-size:10px;margin-bottom:8px">'+(j>=0?('Fed by the router, output '+(j+1)+'.'):'No cable: drag from its dot to the router.')+'</div>'
    +'<div style="font-size:10px;color:var(--text3);font-style:italic">Press Delete (or the \u00d7 on the tile) to take it off the drawing, its cable with it. It stays in the I/O Patch: drag its card back.</div></div>';
}

// 16gh: the lane key — Sources / Destinations / AUX-DSM with their colours and
// live counts. Used to be the band across the top of the canvas; it now sits at
// the top of the Details pane as a reference (Omar: give the wiring page the
// real estate back — the left panel already shows the colours and counts).
function _wireLaneKeyHtml(){
  const isAdv = (wireSettings && wireSettings.wireView === 'advanced');
  const _st = isAdv ? null : _slbState();   /* 16lb-simple: Simple counts the tiles on its drawing */
  const srcs = isAdv
    ? ((wireAdvanced && wireAdvanced.sources) ? wireAdvanced.sources : [])
    : _st.on.src;
  const dests = isAdv ? (typeof screens !== 'undefined' ? _bdNoBd(screens) : []) : _st.on.out.filter(o => o.kind === 'dst');
  const dsmNodes = isAdv ? (typeof dsms !== 'undefined' ? dsms : []) : _st.on.out.filter(o => o.kind === 'dsm');
  const row = (name, color, count) => '<div class="wire-lane-row"><span class="wire-lane-strip" style="background:' + color + ';box-shadow:0 0 4px ' + color + '"></span><span>' + _esc(name) + '</span><span class="wire-lane-count">' + count + '</span></div>';
  return '<div class="wire-lane-key"><div class="wire-lane-key-title">Lanes</div>'
    + row('Sources',      '#5aa9ff', srcs.length)
    + row('Destinations', '#ff8a3d', dests.length)
    + row('AUX / DSM',    '#f0c060', dsmNodes.length)
  + '</div>';
}
function _fxIpCustomSelHTML(){   /* Details: the IP box of the selected hand-made destination / AUX tile (the markup of 16el's source box) */
  const sel=(typeof _wireState!=='undefined'&&_wireState&&_wireState.selectedNodes)?_wireState.selectedNodes:null; if(!sel||sel.size!==1) return '';
  const nid=String(sel.values().next().value||''), kind=(nid.indexOf('adst:')===0)?'dst':((nid.indexOf('adsm:')===0)?'dsm':''); if(!kind) return '';
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{}, inst=(((kind==='dsm')?wa.dsms:wa.dests)||[]).find(function(x){ return x&&x.id===nid.slice(5); });
  const it=inst?_fxCustomOut(kind,inst.refId):null; if(!it||!_wireIsIpCable(it.connectorType)) return '';
  const cur=String(it.ip||'').trim(), pre=cur?'':_wireIpPrefill();
  const hint=cur?'Shown on the tile and printed on the drawing sheet.':(pre?'The next free address in this show. Press Enter to use it, or type another.':'Type the device IP.');
  return '<div class="wire-ip-sec">'
    +'<div class="wire-cable-key-title">IP Address · '+_esc(it.connectorType)+'</div>'
    +'<input type="text" class="wire-ip-input" value="'+_esc(cur||pre)+'" placeholder="192.168.0.x" maxlength="45" spellcheck="false" autocomplete="off" data-cout="'+kind+'" data-cid="'+_esc(it.id)+'" data-prefill="" data-suggest="'+_esc(pre)+'" onchange="_fxIpCommitCustom(this)" onkeydown="if(event.key===\'Enter\'||event.keyCode===13){event.preventDefault();if(this.dataset.suggest&&this.value===this.dataset.suggest&&this.value===this.defaultValue)_fxIpCommitCustom(this);else this.blur();}event.stopPropagation();" onclick="event.stopPropagation()" aria-label="IP address"/>'
    +'<div class="wire-ip-hint">'+hint+'</div>'
    +'</div>';
}
/* 16lb-simple: _fxSimpleName (16la-fix (M / R)) is gone with the 220 x 36 Simple node: Simple draws the Advanced tile, whose name wraps in its card */
function _wireIpSectionHTML(selName){
  if(!selName) return '';
  const meta = _wireGetSourceMeta(selName);
  if(!_wireIsIpCable(meta.connectorType)) return '';
  const cur = meta.ip || '';
  const fromNote = cur ? '' : _ipSourceNoteIp(selName);   /* 16la-ip (P): the address in the source's note is its IP: shown, and left as it is when untouched */
  const pre = cur ? '' : (fromNote || _wireIpPrefill());
  const sug = fromNote ? '' : pre;   /* the show's next free address: Enter takes it as it stands */
  const hint = cur ? 'Shown on the tile and printed on the drawing sheet.'
             : (fromNote ? 'From this source\u2019s notes (I/O Patch). Type another address to use that one in Wire instead.'
             : (pre ? 'The next free address in this show. Press Enter to use it, or type another.' : 'Type the device IP.'));
  return '<div class="wire-ip-sec">'
    + '<div class="wire-cable-key-title">IP Address · ' + _esc(meta.connectorType) + '</div>'
    + '<input type="text" class="wire-ip-input" value="' + _esc(cur || pre) + '" placeholder="192.168.0.x" maxlength="45" spellcheck="false" autocomplete="off" data-src="' + _esc(selName) + '" data-prefill="' + _esc(fromNote) + '" data-suggest="' + _esc(sug) + '" onchange="_wireIpCommit(this)" onkeydown="if(event.key===\'Enter\'||event.keyCode===13){event.preventDefault();if(this.dataset.suggest&&this.value===this.dataset.suggest&&this.value===this.defaultValue)_wireIpCommit(this);else this.blur();}event.stopPropagation();" onclick="event.stopPropagation()" aria-label="IP address"/>'
    + '<div class="wire-ip-hint">' + hint + '</div>'
    + '</div>';
}

function _wireRenderPresetList(container){
  const activePid = _wireState.activePreset;
  let html = '';
  // 16gi: the 'All Presets' row is gone (Omar). Combined view = no preset
  // active; clicking the active preset again (or Escape) returns to it.
  (presets || []).forEach(p => {
    if(!p) return;
    html += '<div class="wire-preset-item' + (activePid === p.id ? ' active' : '') + '" data-pid="' + _esc(p.id) + '">'
         +    '<div class="wire-preset-label">' + _esc(p.code || '') + ' · ' + _esc(p.name || '') + '</div>'
         +  '</div>';
  });
  if((presets || []).length === 0){
    html += '<div style="padding:18px 14px;color:var(--text3);font-size:11px;font-style:italic">No presets yet.</div>';
  } else if(activePid === null){
    html += '<div style="padding:10px 14px;color:var(--text3);font-size:10px;font-style:italic;line-height:1.5">Showing every preset. Click one to filter the diagram; click it again to show all.</div>';
  }
  container.innerHTML = html;
  container.querySelectorAll('.wire-preset-item').forEach(el => {
    el.addEventListener('click', function(){
      const pid = this.dataset.pid || null;
      _wireSelectPreset(pid === _wireState.activePreset ? null : pid);   // 16gi: second click clears the filter
    });
  });
}

// 16ei: Details = the existing node/preset info + the Cable Colour Code key
// (types in use; the selected source's row is highlighted).
function _wireRenderDetails(container){
  _wireRenderDetailsMain(container);
  let selName = null;
  const _sel = _wireState.selectedNodes;
  if(_sel.size === 1){
    const nid = _sel.values().next().value;
    if(nid.indexOf('src:') === 0) selName = nid.slice(4);
    else if(nid.indexOf('asrc:') === 0){ const inst = ((wireAdvanced && wireAdvanced.sources) || []).find(s => s.id === nid.slice(5)); if(inst) selName = inst.name; }
  }
  container.insertAdjacentHTML('beforeend', _fxIpCustomSelHTML());   /* 16la-fix (U3): a hand-made destination / AUX tile's IP box, where a source's shows */
  container.insertAdjacentHTML('beforeend', _wireIpSectionHTML(selName) + _wireCableKeyHTML(selName));   // 16el: IP field for IP cables
}
function _wireRenderDetailsMain(container){
  const sel = _wireState.selectedNodes;
  const isAdvancedView = (wireSettings && wireSettings.wireView === 'advanced');
  if(sel.size === 0){
    if(isAdvancedView){
      container.innerHTML = _wireLaneKeyHtml();   // 16hj: the Free-form how-to block is gone (Omar)
    } else {
      container.innerHTML = _wireLaneKeyHtml();   // 16gh: lane key; the Cable Colour Code block below completes the resting content
    }
    return;
  }
  if(sel.size > 1){
    container.innerHTML = '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6"><div style="font-weight:700;color:var(--n-cyan);letter-spacing:.1em;text-transform:uppercase;font-size:10px;margin-bottom:6px">' + sel.size + ' nodes selected</div>Drag any selected node to move them together. Shift-click a selected node to remove it.</div>';
    return;
  }
  const nodeId = sel.values().next().value;
  const sepIdx = nodeId.indexOf(':');
  const type = nodeId.substring(0, sepIdx);
  const key = nodeId.substring(sepIdx + 1);
  if(type === 'mv'){ container.innerHTML = _cmMvDetailsHTML(key); return; }   /* 16la-colour-mv (R): a Simple multiviewer tile */
  if(nodeId === 'hub' && !isAdvancedView){ const _r = _slbRouter(_slbState()); container.innerHTML = '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6"><div style="font-size:10px;font-weight:800;color:var(--text3);letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px">Router</div><div style="font-size:14px;font-weight:700;color:var(--n-cyan);margin-bottom:8px;word-break:break-word">' + _lbuDet(_r.title) + '</div><div style="color:var(--text3);font-size:10px;margin-bottom:8px">' + _r.nIn + ' in \u00b7 ' + _r.nOut + ' out</div><div style="font-size:10px;color:var(--text3);font-style:italic">Its rows follow the cables. Type its name in its title and an ID in a row\u2019s ID cell. A tile dropped on the drawing is cabled to its next free row.</div></div>'; return; }   /* 16lb-simple */

  let header = '', subhead = '', accent = '', usages = [];

  // Advanced source instance: no preset-cross-reference info to show.
  if(type === 'asrc'){
    const inst = (wireAdvanced && wireAdvanced.sources) ? wireAdvanced.sources.find(s => s.id === key) : null;
    const name = inst ? inst.name : key;
    const wireCount = (wireAdvanced && wireAdvanced.wires) ? wireAdvanced.wires.filter(w => w.fromId === nodeId || w.fromId.indexOf('asp:' + key + ':') === 0).length : 0;   // 16je: every point counts
    // 16je: one row per output point — name + its cable type (inherits the source's until set).
    const _oc = inst ? Math.min(6, Math.max(1, parseInt(inst.outC, 10) || 1)) : 0;
    let _outRows = '';
    for(let k = 0; k < _oc; k++){ _outRows += '<div class="wire-srcport-row"><span class="wire-srcport-num">OUT ' + (k + 1) + '</span><span class="wire-srcport-nm">' + _esc((inst.portNames && inst.portNames[k]) || '\u2014') + '</span>' + _wireSrcPortConnBtnHTML(inst, k, false) + '</div>'; }
    container.innerHTML = '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6">'
      + '<div style="font-weight:700;color:#ff8a3d;letter-spacing:.1em;text-transform:uppercase;font-size:10px;margin-bottom:4px">Source instance</div>'
      + '<div style="font-size:13px;font-weight:600;color:#ff8a3d;margin-bottom:8px">' + _lbuDet(name) + '</div>'
      + '<div style="color:var(--text3);font-size:10px;margin-bottom:10px">' + wireCount + ' wire' + (wireCount === 1 ? '' : 's') + ' from this source</div>'
      + '<div style="font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text3);margin:6px 0 2px">Outputs \u00b7 cable type</div>' + _outRows
      + '<div style="font-size:10px;color:var(--text3);font-style:italic;margin-top:8px">Drag the cyan dot to draw more wires. Press Delete to remove this instance.</div>'
      + '<button type="button" class="wire-detail-btn' + (inst && inst.portLabels ? ' on' : '') + '" onclick="_wireAdvToggleSrcPortLabels(\'' + _esc(key) + '\')" title="Show a name field next to each output dot (MAIN, BACKUP, TX-2…)">'
      +   '<span class="wire-detail-btn-dot"></span>Output labels: ' + (inst && inst.portLabels ? 'ON' : 'OFF') + '</button>'
      + '</div>';
    return;
  }
  // Advanced destination / AUX instance — name resolved via refId.
  if(type === 'adst' || type === 'adsm'){
    const arr   = (type === 'adst') ? wireAdvanced.dests : wireAdvanced.dsms;
    const tplArr = (type === 'adst') ? (typeof screens !== 'undefined' ? _bdNoBd(screens) : []) : (typeof dsms !== 'undefined' ? dsms : []);
    const inst  = arr ? arr.find(d => d.id === key) : null;
    const tpl   = inst ? (tplArr.find(t => t.id === inst.refId) || ((type === 'adst') ? _wireAdvGetDestTemplate(inst.refId) : _wireAdvGetDsmTemplate(inst.refId))) : null;
    const name  = tpl ? (tpl.name || tpl.id) : (inst ? '[deleted]' : key);
    const accentC = (type === 'adst') ? '#ff8a3d' : '#f0c060';   // 16gg lane rule
    const label   = (type === 'adst') ? ((inst && _cmIsMvRef(inst.refId)) ? 'Multiviewer instance' : 'Destination instance') : 'AUX / DSM instance';   /* 16la-colour-mv (R) */
    const wireIn  = (wireAdvanced && wireAdvanced.wires) ? wireAdvanced.wires.filter(w => w.toId === nodeId).length : 0;
    const wireOut = (wireAdvanced && wireAdvanced.wires) ? wireAdvanced.wires.filter(w => w.fromId === nodeId).length : 0;
    container.innerHTML = '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6">'
      + '<div style="font-weight:700;color:' + accentC + ';letter-spacing:.1em;text-transform:uppercase;font-size:10px;margin-bottom:4px">' + label + '</div>'
      + '<div style="font-size:13px;font-weight:600;color:' + accentC + ';margin-bottom:8px">' + _lbuDet(name) + '</div>'
      + '<div style="color:var(--text3);font-size:10px;margin-bottom:10px">' + wireIn + ' wire' + (wireIn === 1 ? '' : 's') + ' in &middot; ' + wireOut + ' wire' + (wireOut === 1 ? '' : 's') + ' out</div>'
      + '<div style="font-size:10px;color:var(--text3);font-style:italic">Press Delete to remove this instance. The template lives in the I/O Patch / Video Presets view.</div>'
      + '</div>';
    return;
  }

  if(type === 'device'){   // 16jd
    const dv = _wireAdvDeviceById(key);
    const isSw = !!(dv && dv.kind === 'switch');
    const nI = dv ? (dv.ins || []).length : 0, nO = dv ? (dv.outs || []).length : 0;
    const pi = 'dvi:' + key + ':', po = 'dvo:' + key + ':';
    const wIn  = (wireAdvanced.wires || []).filter(w => w.toId.indexOf(pi) === 0).length;
    const wOut = (wireAdvanced.wires || []).filter(w => w.fromId.indexOf(po) === 0).length;
    container.innerHTML = '<div style="padding:14px;color:var(--text2);font-size:11px;line-height:1.6">'
      + '<div style="font-weight:700;color:#5aa9ff;letter-spacing:.1em;text-transform:uppercase;font-size:10px;margin-bottom:4px">' + (isSw ? 'Switch' : 'Converter') + '</div>'
      + '<div style="font-size:13px;font-weight:600;color:#5aa9ff;margin-bottom:8px">' + _lbuDet(_wireAdvDevLabel(dv) || key) + '</div>'
      + '<div style="color:var(--text3);font-size:10px;margin-bottom:10px">' + (isSw ? (nI + ' port' + (nI === 1 ? '' : 's')) : (nI + ' in \u00b7 ' + nO + ' out')) + ' \u00b7 ' + wIn + ' wire' + (wIn === 1 ? '' : 's') + ' in \u00b7 ' + wOut + ' wire' + (wOut === 1 ? '' : 's') + ' out</div>'
      + '<div style="font-size:10px;color:var(--text3);font-style:italic">Every port has its own cable type, and a wire leaving a port takes that colour. + adds a port, \u00d7 removes an unwired one. Press Delete to remove the tile.</div>'
      + '</div>';
    return;
  }
  if(type === 'src'){
    accent = '#5aa9ff';   // 16gg lane rule: sources blue
    header = 'Source';
    subhead = key;
    (presets || []).forEach(p => {
      if(!p) return;
      const destSet = new Set(), dsmSet = new Set();
      if(p.layers){
        Object.keys(p.layers).forEach(sid => {
          const layers = p.layers[sid];
          if(!layers) return;
          Object.keys(layers).forEach(n => { if(layers[n] === key) destSet.add(sid); });
        });
      }
      if(p.bgNames){ Object.keys(p.bgNames).forEach(sid => { if(p.bgNames[sid] === key) destSet.add(sid); }); }   /* the BG is a layer */
      if(p.dsmContent){
        Object.keys(p.dsmContent).forEach(dsmId => { if(p.dsmContent[dsmId] === key) dsmSet.add(dsmId); });
      }
      if(destSet.size > 0 || dsmSet.size > 0){
        usages.push({ preset: p, dests: Array.from(destSet), dsms: Array.from(dsmSet) });
      }
    });
  } else if(type === 'dst'){
    accent = '#ff8a3d';   // destinations orange
    header = 'Destination';
    const s = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).find(x => x.id === key);
    subhead = s ? (s.name || key) : key;
    (presets || []).forEach(p => {
      if(!p) return;
      const srcSet = new Set();
      if(p.layers && p.layers[key]){
        Object.keys(p.layers[key]).forEach(n => {
          const cName = p.layers[key][n];
          if(cName) srcSet.add(cName);
        });
      }
      if(p.bgNames && p.bgNames[key]) srcSet.add(p.bgNames[key]);   /* the BG is a layer */
      if(srcSet.size > 0) usages.push({ preset: p, sources: Array.from(srcSet) });
    });
  } else if(type === 'dsm'){
    accent = '#f0c060';   // AUX / DSM amber
    header = 'AUX / DSM';
    const d = (typeof dsms !== 'undefined' ? dsms : []).find(x => x.id === key);
    subhead = d ? (d.name || key) : key;
    (presets || []).forEach(p => {
      if(!p) return;
      if(p.dsmContent && p.dsmContent[key]){
        usages.push({ preset: p, content: p.dsmContent[key] });
      }
    });
  }

  let html = '<div style="padding:14px">';
  html += '<div style="font-size:10px;font-weight:800;color:var(--text3);letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px">' + _esc(header) + '</div>';
  html += '<div style="font-size:14px;font-weight:700;color:' + accent + ';margin-bottom:14px;word-break:break-word">' + _lbuDet(subhead) + '</div>';
  html += '<div style="font-size:10px;font-weight:800;color:var(--text3);letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px">Active in ' + usages.length + ' preset' + (usages.length !== 1 ? 's' : '') + '</div>';
  if(usages.length === 0){
    html += '<div style="color:var(--text3);font-style:italic;font-size:11px">Not referenced in any preset.</div>';
  } else {
    usages.forEach(u => {
      html += '<div style="margin-bottom:12px;padding:10px;background:rgba(var(--n-cyan-rgb),0.04);border:1px solid var(--n-line);border-radius:6px">';
      html += '<div style="font-size:11px;font-weight:700;color:var(--text);letter-spacing:.02em">' + _esc(u.preset.code || '') + ' · ' + _esc(u.preset.name || '') + '</div>';
      if(type === 'src'){
        if(u.dests.length > 0){
          html += '<div style="margin-top:7px;font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.1em">Destinations</div>';
          u.dests.forEach(sid => {
            const s = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).find(x => x.id === sid);
            const name = s ? (s.name || sid) : sid;
            html += '<div style="font-size:11px;color:#ff8a3d;padding:2px 0">\u2022 ' + _esc(name) + '</div>';   // 16gg: destinations orange
          });
        }
        if(u.dsms.length > 0){
          html += '<div style="margin-top:7px;font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.1em">AUX / DSM</div>';
          u.dsms.forEach(dsmId => {
            const d = (typeof dsms !== 'undefined' ? dsms : []).find(x => x.id === dsmId);
            const name = d ? (d.name || dsmId) : dsmId;
            html += '<div style="font-size:11px;color:#f0c060;padding:2px 0">\u2022 ' + _esc(name) + '</div>';   // AUX / DSM amber
          });
        }
      } else if(type === 'dst'){
        html += '<div style="margin-top:7px;font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.1em">Sources</div>';
        u.sources.forEach(srcName => {
          html += '<div style="font-size:11px;color:#ff8a3d;padding:2px 0">\u2022 ' + _esc(srcName) + '</div>';
        });
      } else if(type === 'dsm'){
        html += '<div style="margin-top:7px;font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.1em">Showing</div>';
        html += '<div style="font-size:11px;color:#ff8a3d;padding:2px 0">\u2022 ' + _esc(u.content) + '</div>';
      }
      html += '</div>';
    });
  }
  if(!isAdvancedView && (type === 'src' || type === 'dst' || type === 'dsm')){ const _c = _slbRowOf(_slbState(), nodeId); html += '<div style="margin-top:6px;font-size:10px;color:var(--text3);line-height:1.5">' + (_c ? ('Cabled to the router, ' + (_c.side === 'in' ? 'input ' : 'output ') + (_c.row + 1) + '.') : 'No cable: drag from its dot to the router.') + '</div><div style="margin-top:4px;font-size:10px;color:var(--text3);font-style:italic;line-height:1.5">Press Delete (or the \u00d7 on the tile) to take it off the Simple drawing. It stays in the show: drag its card back.</div>'; }   /* 16lb-simple */
  html += '</div>';
  container.innerHTML = html;
}
