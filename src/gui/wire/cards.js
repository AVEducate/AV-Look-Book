/* ═══ gui/wire/cards.js ═══ Wire, what is drawn: the left panel, its cards, hand-made cards, uploaded pictures ═══ */
/* 16kw-r2 (Omar 2026-09-26, answer 2): Wire's Cable Type menus read like the I/O Patch Connector menu (Custom…, — Clear —,
   your own connectors, then the list with its headings), and Custom… types a connector RIGHT ON THE CARD, the way
   Connector › Custom… works in the I/O Patch: the button becomes a box in its own place ("Type name…", holding the typed
   connector it has already), Enter or a click away stores it, Escape (the 16ks rule) or an empty / unchanged box puts the
   button back and writes nothing. Same rules: a built-in's name in any spelling picks the built-in; any other text is its
   own connector with no family (grey cable, grey tile, the "Custom · no colour code" key row), remembered in
   customTypes.connectors and offered again right after — Clear —; one undo step (Undo takes the remembered name back with
   it, as in the I/O Patch); Save lights. STORED where each Wire object already keeps its cable type (_wireConnWrite):
     source / destination / AUX card    the show's source / destination / AUX connectorType (the I/O Patch field: it follows
                                        both ways; a source's tile colour follows, as a pick does)
     custom source / destination / AUX  that card's connectorType (a custom source's tile colour follows, as a pick does)
     a source tile's output point       portConns[k] of that tile (as a pick of that point)
     a converter / switch port          that port's conn (as a pick of that port)
   The data is written at once (a click on Save right after saves it); the Wire redraw runs on the next tick and waits for
   the press that left the box (_sysRenderAfterPress), so that click lands, and the box the focus went to (Tab, or a click
   into it) keeps the focus.
   The box has no type attribute on purpose: _wireAdvTabKeep (input[type="text"]) leaves it to its own Tab rule. */
function _wireConnAsk(trigger){
  const cell=trigger&&trigger.parentNode; if(!cell) return;
  const cur=String(trigger.dataset.sysValue||''); const pre=(cur&&!_sysConnBuiltIn(cur))?cur:'';
  const cs=getComputedStyle(trigger), w=trigger.offsetWidth, h=trigger.offsetHeight;
  trigger.classList.remove('open','menu-above');
  const wrap=document.createElement('div'); wrap.className='wire-conn-ask';
  wrap.style.cssText='width:'+w+'px;height:'+h+'px;flex:0 0 auto;font-size:'+cs.fontSize+';letter-spacing:'+cs.letterSpacing+';margin:'+cs.margin;
  const inp=document.createElement('input'); inp.className='sys-type-input'; inp.setAttribute('value',pre);
  inp.placeholder='Type name…'; inp.setAttribute('aria-label','Type your own connector'); inp.setAttribute('autocomplete','off'); inp.spellcheck=false;
  inp.dataset.sysKind=trigger.dataset.sysKind||''; inp.dataset.sysId=trigger.dataset.sysId||''; inp.dataset.sysField='custom-conn';
  inp._sysPill=trigger; wrap.appendChild(inp); cell.replaceChild(wrap,trigger);
  ['mousedown','pointerdown','click','dblclick'].forEach(function(t){ wrap.addEventListener(t,function(e){ e.stopPropagation(); }); });   /* a press in the box never drags or picks the tile under it */
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); } });
  inp.addEventListener('blur',function(e){ _wireConnCommit(inp,e&&e.relatedTarget); });
  try{ inp.focus(); inp.select(); }catch(e){}
  setTimeout(function(){ if(inp.isConnected&&!inp.dataset.sysDone&&document.activeElement!==inp){ inp.focus(); inp.select(); } },0);
}
/* the question: Wire and the I/O Patch (picked) / Wire only, and Always do this; Cancel, Escape or a click outside adds nothing */
function _lbhcWin(kd){
  const old=document.getElementById('lbhc-overlay'); if(old) old.remove();
  const what=({ src:'source', dst:'destination', dsm:'AUX / DSM' })[kd]||'card';
  const ov=document.createElement('div'); ov.className='sys-modal-overlay'; ov.id='lbhc-overlay';
  ov.innerHTML='<div class="sys-modal" style="max-width:480px" role="dialog" aria-modal="true" aria-labelledby="lbhc-title"><div class="sys-modal-header"><h3 id="lbhc-title"><span class="strip"></span>New '+what+'</h3></div>'
    +'<div class="sys-modal-body"><p class="muted">Where does the new '+what+' go?</p>'
    +'<label class="lb-clash-opt"><input type="radio" name="lbhc-where" value="io" checked><span class="lbhc-txt"><b>Wire and the I/O Patch</b><span class="lbhc-sub">An I/O-only '+what+(kd==='src'?' with the next S number':'')+': on the I/O Patch, its Advanced page 1 and the I/O Excel, and in Wire’s list with the others</span></span></label>'
    +'<label class="lb-clash-opt"><input type="radio" name="lbhc-where" value="wire"><span class="lbhc-txt"><b>Wire only</b><span class="lbhc-sub">A hand-made card, in Wire only</span></span></label>'
    +'<label class="lb-clash-opt"><input type="checkbox" id="lbhc-always"><span class="lbhc-txt"><b>Always do this</b><span class="lbhc-sub">Change it later in Help › Accessibility › Hand-made Wire cards</span></span></label></div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" id="lbhc-cancel">Cancel</button><button class="sys-modal-btn primary" id="lbhc-go">OK</button></div></div>';
  document.body.appendChild(ov);
  const close=function(){ document.removeEventListener('keydown',esc,true); ov.remove(); };
  const esc=function(ev){ if(ev.key==='Escape'&&document.getElementById('lbhc-overlay')===ov){ ev.preventDefault(); ev.stopPropagation(); close(); } };
  const ok=function(){
    const v=((ov.querySelector('input[name="lbhc-where"]:checked')||{}).value==='wire')?'wire':'io', al=!!(ov.querySelector('#lbhc-always')||{}).checked;
    close(); if(al) setA11yWireCards(v);
    if(v==='wire') _lbhcWire(kd); else _lbhcMakeIo(kd);
  };
  ov.querySelector('#lbhc-cancel').addEventListener('click',close);
  ov.querySelector('#lbhc-go').addEventListener('click',ok);
  ov.addEventListener('click',function(ev){ if(ev.target===ov) close(); });
  ov.addEventListener('keydown',function(ev){ if(ev.key==='Enter'&&ev.target&&ev.target.tagName==='INPUT'){ ev.preventDefault(); ok(); } });
  document.addEventListener('keydown',esc,true);
  setTimeout(function(){ const b=ov.querySelector('#lbhc-go'); if(b&&ov.isConnected) try{ b.focus(); }catch(err){} },30);
}
function _lbfWcCard(k,o,i){
  const nm=o.name||'', a=_iogIdAttr(o.id), num='C'+(i+1), what=(k==='wcsrc')?'source':((k==='wcdst')?'destination':'AUX / DSM');
  const slot='Hand-made '+what+' '+num+' (Wire > Advanced only: it is not in the I/O Patch or the presets)';
  let c;
  if(k==='wcsrc'){
    const col=o.wireColor||_WIRE_COLOR_PALETTE[0];
    c={ kind:'src', id:o.id, name:nm, num:num, slot:slot, color:col, thumbKey:'src:'+(nm||o.id), pen:true, conn:o.connectorType||'', res:o.resolution||'', rf:'',
      colorRow:'<div class="wire-color-row"><span class="wire-color-label">CABLE COLOR</span><input type="color" class="wire-color-swatch" value="'+_esc(col)+'" onchange="_lbfWcColour(\'wcsrc\', \''+a+'\', this.value)" onclick="event.stopPropagation()" title="Pick the colour of this source, here and on every layer" aria-label="Colour of '+_esc(nm)+'" />'
        +'<button class="wire-color-shuffle" onclick="event.stopPropagation();_lbfWcColour(\'wcsrc\', \''+a+'\', \'\')" title="Pick a random colour for this source, here and on every layer" aria-label="Random colour for '+_esc(nm)+'"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg></button></div>',
      rootAttrs:' draggable="true" ondragstart="_wireAdvDragStart(event, \''+_iogIdAttr(nm)+'\')" style="cursor:grab"' };
  } else {
    const dst=(k==='wcdst'), col=o.wireColor||_LBF_WC_DEF[k];
    c={ kind:dst?'dest':'aux', id:o.id, name:nm, num:num, slot:slot, color:col, thumbKey:(dst?'dst:':'dsm:')+o.id, conn:o.connectorType||'', res:(o.w&&o.h)?(o.w+'x'+o.h):'', rf:'',
      badge:dst?'<span class="wire-thumb-badge" style="background:rgba(255,138,61,0.25);color:#ff8a3d">Dest</span>':'<span class="wire-thumb-badge" style="background:rgba(240,192,96,0.25);color:#f0c060">AUX/DSM</span>',
      colorRow:_wireNodeColorRowHTML(dst?'dest':'dsm',a,_esc(col),true).replace("_wireSetNodeColor('"+(dst?'dest':'dsm')+"', '"+a+"', this.value)","_lbfWcColour('"+k+"', '"+a+"', this.value)").replace("_wireRandomizeNodeColor('"+(dst?'dest':'dsm')+"', '"+a+"')","_lbfWcColour('"+k+"', '"+a+"', '')"),
      rootAttrs:' draggable="true" ondragstart="'+(dst?'_wireAdvDestDragStart':'_wireAdvDsmDragStart')+'(event, \''+a+'\')" style="cursor:grab"' };
  }
  const k0=c.kind, da='data-sys-kind="'+k0+'" data-sys-id="'+_esc(String(o.id))+'"';
  let h=_iogCardHTML(c).split(da).join('data-sys-kind="'+k+'" data-sys-id="'+_esc(String(o.id))+'"')
    .replace('class="wire-source-card iog-card iog-k-'+k0,'class="wire-source-card iog-card iog-k-'+k0+' lbf-wc')
    .replace('data-iog-key="'+_esc(k0+':'+o.id)+'"','data-iog-key="'+_esc(k+':'+o.id)+'"');
  return _lbfFitCard(h,nm,false);
}
/* its name box: Enter or leaving it renames (one Undo step); an emptied box puts the name back */
function _lbfWcNameBox(el){
  const k=el.dataset.sysKind, id=el.dataset.sysId, nn=String(el.value||'').trim(), on=el.dataset.sysOldName||'';
  if(!nn){ el.value=on; return; }
  if(nn===on) return;
  _lbfWcRename(k,id,nn,el);
}
/* the trash asks in the I/O Patch trash's window; Delete removes the card, its tiles and their cables from every page (one Undo step) */
function _lbfWcDelete(k,id){
  const it=_lbfWcItem(k,id); if(!it) return; const what=(k==='wcsrc')?'source':((k==='wcdst')?'destination':'AUX / DSM');
  _sysConfirmModal({ title:'Delete '+((k==='wcsrc')?'Source':((k==='wcdst')?'Destination':'AUX / DSM')),
    bodyHtml:'Delete the hand-made '+what+' <strong>'+_esc(it.name||'')+'</strong>?<br><br><span style="color:var(--n-red);font-weight:600">This removes it from every Wire page</span> (its tiles and the cables to them).',
    confirmLabel:'Delete', destructive:true, onConfirm:function(){ _wireAdvDeleteCustom(_lbfWcKd(k),id); } });
}
function _cmMvPaneHTML(){
  const list=_cmMvList(), panes=(wireSettings&&wireSettings.panes)||{}, collapsed=(panes.mv===false);
  const chev='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>';
  let h='<div class="wire-pane wire-pane-mv"><div class="wire-pane-hdr'+(collapsed?' collapsed':'')+'" style="top:126px;z-index:3" onclick="_cmMvPaneToggle()">'   /* stops under AUX / DSM's header, as the three above stop under each other (16ke) */
    +'<span class="wire-pane-title"><span class="wire-pane-strip" style="background:var(--n-yellow);box-shadow:0 0 4px var(--n-yellow)"></span>'+chev+'Multiviewers</span>'
    +'<span class="wire-pane-meta"><span class="wire-pane-count">'+list.length+'</span></span></div><div class="wire-pane-body">';
  if(!list.length) h+='<div style="padding:14px 18px;color:var(--text3);font-size:11px;font-style:italic;line-height:1.5">No multiviewer yet. Add one in the I/O Patch.</div>';
  else list.forEach(function(m){ h+=_cmMvCardHTML(m); });
  return h+'</div></div>';
}
function _cmMvCardHTML(m){
  const id=_iogIdAttr(m.id), nm=m.name||'', n=_mvPicNo(m)||1;
  const tri='<svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg>';
  return '<div class="wire-source-card lbm-mirror cm-mv-card" draggable="true" ondragstart="_cmMvDragStart(event, \''+id+'\')" style="cursor:grab" data-cm-mv="'+_esc(String(m.id))+'" title="Drag it onto the drawing">'
    +'<div class="wire-source-info"><div class="wire-source-name"'+_lbuTip(nm)+'>'+_lbuCardName(nm)+'</div>'   /* 16lv-names */
    +'<div class="wire-res-row"><input type="text" class="wire-source-res" value="'+_esc(m.resolution||'')+'" placeholder="resolution, type or pick" onchange="_wireSetDestField(\'mv\', \''+id+'\', \'resolution\', this.value)" onclick="event.stopPropagation()" aria-label="Resolution of '+_esc(nm)+'">'
    +'<button class="wire-res-dropdown-btn" onclick="event.stopPropagation();_cmMvResPick(\''+id+'\', this)" title="Pick common resolution" aria-label="Pick common resolution">'+tri+'</button></div>'
    +_wireCableBtnHTML('mv', m.id, m.connectorType||'')+'</div>'
    +'<div class="wire-thumb-col"><div class="wire-thumb cm-mv-pic" role="button" tabindex="0" data-cm-mvpic="'+_esc(String(m.id))+'" data-mv-pic="'+n+'" style="background:#000'+(_wirePortColor(m.connectorType)?';'+_cableRing(_wirePortColor(m.connectorType)):'')+'" onclick="event.stopPropagation();_cmMvCycle(\''+id+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();event.stopPropagation();_cmMvCycle(\''+id+'\');}" title="Multiviewer picture '+n+' of 4: click for the next one" aria-label="Multiviewer picture '+n+' of 4 of '+_esc(nm)+': show the next one">'
    +'<img src="'+_mvPicSrc(m)+'" alt="'+_esc(nm)+'" draggable="false" style="object-fit:contain" /></div></div></div>';
}
