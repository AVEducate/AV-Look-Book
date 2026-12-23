/* ═══ gui/video-presets/layer-panel.js ═══ Video Presets, what is drawn: the Layer panel, the layer strip and the see-through view ═══ */

/* ══ LAYER STRIP (build 16ks, owner decision 10: "a destination fully covered by a full-screen layer cannot be picked") ══
   One pill in every preset header (Simple and the Advanced tile, both built by _rcPresetRow), between Notes and Actions:
   BG, L1 ... Ln (n = the L columns of the Simple table, getLayerNums) for the destination that is picked in THAT preset.
   Grey = empty, amber = something assigned, slow pulse = the box the user is on; no destination of the preset picked = all
   grey and inert. A click on a filled Ln picks that layer exactly like its chip (layerChipClick), BG picks the destination
   itself (the first-click branch of screenClick), an empty Ln opens what the table cell of that layer opens
   (_homeOpenDropdown, data-home-*). Double-click = the chip's / the destination's double-click.
   GHOST VIEW: after a strip click every layer ABOVE the picked one (a higher number draws on top: _rcScreenBox emits the
   chips in ascending order) carries the class lb-ghost ON THE TWO EDITOR CANVASES ONLY: 15 % and click-through. It is put on
   the live DOM after the fact (never emitted by _rcChip), so the Look Book, the preset cards, the phone picture and the
   Display output can never carry it. _lsGhost is editor-only view state: not in getProjectState, not an undo step, never
   marks the show unsaved, never touches a layer's Level. It follows the pick while the same destination stays picked and
   ends when another destination is picked, the pick is cleared, empty canvas is clicked, Escape, or the page is left. ══ */
var _lsHold=null, _lsHoldT=0;
var _lsGhost=null, _lsObs=null, _lsRaf=0, _lsDown=null, _lsScr={}, _lsLast=null;

function syncLayerPanel(pid,sid,n,w,h){
  const fp=document.getElementById('fs-props');   // 16hu: the engineer Properties panel mirrors the layer panel
  if(fp&&fp.dataset.pid===pid&&fp.dataset.sid===sid&&String(fp.dataset.n)===String(n)&&fp.querySelector('.lfx-geo')) _lfxRefreshGeo(fp,pid,sid,n);
  const pop=document.getElementById('layer-panel');
  if(!pop) return;
  if(pop.dataset.pid!==pid||pop.dataset.sid!==sid||String(pop.dataset.n)!==String(n)) return;
  const wEl=pop.querySelector('.lp-w');
  const hEl=pop.querySelector('.lp-h');
  if(wEl&&document.activeElement!==wEl) wEl.value=w;
  if(hEl&&document.activeElement!==hEl) hEl.value=h;
  if(pop.querySelector('.lfx-geo')) _lfxRefreshGeo(pop,pid,sid,n);   // 16fo accordion
}
function _lsPicked(){
  if(typeof selLayer!=='undefined'&&selLayer) return {pid:selLayer.pid,sid:selLayer.sid,n:selLayer.n};
  var lp=document.getElementById('layer-panel');   /* Simple: an open layer panel is "the layer the user is on" (the chip's second click clears selLayer) */
  if(lp&&lp.dataset&&lp.dataset.pid&&lp.dataset.sid){ var pn=parseInt(lp.dataset.n,10); return {pid:lp.dataset.pid,sid:lp.dataset.sid,n:isNaN(pn)?null:pn}; }
  if(typeof sel!=='undefined'&&sel) return {pid:sel.pid,sid:sel.sid,n:null};
  var sp=document.getElementById('screen-panel');   /* 16ks fix 2: a double-click ends with the pick let go and Destination Properties open: that destination is still the one the user is on */
  if(sp&&sp.dataset&&sp.dataset.pid&&sp.dataset.sid) return {pid:sp.dataset.pid,sid:sp.dataset.sid,n:null};
  return null;
}
function _lsReconcile(){
  var g=_lsGhost; if(!g) return;
  var k=_lsPicked();
  /* 16ks fix 2: the first click of a double-click on the picked destination lets go of it (screenClick's toggle). The ghost is held
     for one double-click interval, so the layers stay click-through for the second click and the dblclick, which land on the destination */
  if(!k&&_lsHold&&_lsHold.pid===g.pid&&_lsHold.sid===g.sid&&Date.now()<_lsHold.until) return;
  if(!k||k.pid!==g.pid||k.sid!==g.sid){ _lsGhost=null; _lsHold=null; return; }
  if(g.had&&!_lsAnyLayer(g)){ _lsGhost=null; _lsHold=null; return; }   /* 16ks fix: this view was fading layers and the destination has none left (Reset window > Reset Layers). The view ends, so a layer added later comes up solid */
  if(k.n!=null&&k.n!==g.n) _lsGhost={pid:g.pid,sid:g.sid,n:k.n};   /* the ghost follows a layer pick on the same destination */
}
function _lsState(p){
  _lsReconcile();
  var k=_lsPicked(); if(k&&k.pid!==p.id) k=null;
  var s=k?screens.find(function(x){ return x.id===k.sid; }):null; if(!s) k=null;
  if(s&&_bdIs(s)){ s=null; k=null; }   /* 16kx-backdrop: no layer strip for a backdrop */
  if(s){ const _cbS=_cbFind(p,s.id); if(_cbS&&_cbS.role==='s'){ s=null; k=null; } }   /* 16lg-blend (R7): no layer strip for a slave of a combined screen (its own layers are hidden) */
  var g=(k&&_lsGhost&&_lsGhost.pid===k.pid&&_lsGhost.sid===k.sid)?_lsGhost:null;
  var on=k?((k.n!=null)?k.n:((g&&g.n===0)?0:-1)):-1;
  var lp=k?document.getElementById('layer-panel'):null;   /* 16ks fix 4: an open layer panel / content list on this destination is the box the user is working on, also while another layer is still picked */
  if(lp&&lp.dataset&&lp.dataset.pid===k.pid&&lp.dataset.sid===k.sid){ var lpn=parseInt(lp.dataset.n,10); if(!isNaN(lpn)) on=lpn; }
  var bg=k?_lsBgInfo(p,s):null, boxes=[{n:0,t:'BG',has:!!(bg&&bg.has),off:false,label:bg?bg.label:''}];
  getLayerNums(p.id).forEach(function(n){ var v=k?getL(p.id,s.id,n):null; boxes.push({n:n,t:'L'+n,has:!!v,off:!!(v&&_lsLayerOff(p,s.id,n)),label:v||'empty'}); });
  var sig=(k?k.sid:'-')+'|'+on+'|'+(g?g.n:'-')+'|'+boxes.map(function(b){ return (b.has?(b.off?'o':'a'):'e')+b.label; }).join('~');
  return {k:k,on:on,boxes:boxes,sig:sig};
}
function _lsBoxesHTML(p,st){
  var k=st.k, sid=k?k.sid:'';
  return st.boxes.map(function(b){
    var tip=b.t+': '+(k?(b.label+(b.off?' (off)':'')):'pick a destination in this preset first');
    var a=' type="button" class="lb-lbox'+(b.has?' has':'')+(b.off?' off':'')+(st.on===b.n?' on':'')+'" data-n="'+b.n+'" title="'+_esc(tip)+'" aria-label="'+_esc(tip)+'"';
    if(!k) return '<button'+a+' aria-disabled="true" tabindex="-1">'+b.t+'</button>';
    if(st.on===b.n) a+=' aria-current="true"';
    if(b.n>0&&!b.has) a+=' data-home-field="layer" data-home-pid="'+p.id+'" data-home-sid="'+sid+'" data-home-n="'+b.n+'"';
    return '<button'+a+' onclick="_lsClick(event,\''+p.id+'\',\''+sid+'\','+b.n+')">'+b.t+'</button>';
  }).join('');
}
/* the room the pill needs to show every box: 26 px a box (wider for L10 and up), 2 px gaps, 3 px padding and the border */
function _lsNeed(st){ var w=8; st.boxes.forEach(function(b,i){ w+=Math.max(26,12+b.t.length*6)+(i?2:0); }); return Math.ceil(w); }
function _lsStripHTML(p){
  _lsWatch();
  var st=_lsState(p);
  return '<div class="lb-lslot" style="--lsw:'+_lsNeed(st)+'px"><div class="lb-lslot-in"><div class="lb-lstrip'+(st.k?'':' inert')+'" data-pid="'+p.id+'" data-sig="'+_esc(st.sig)+'" role="group" aria-label="Layer strip: background and layers of the picked destination"'
    +' onmousedown="event.stopPropagation()" ondblclick="_lsDbl(event,this)" onwheel="_lsWheel(event,this)">'+_lsBoxesHTML(p,st)+'</div></div></div>';
}
/* live DOM: the strips and the ghost classes follow the pick without a redraw (doSelect / updateLayerSelDOM paint live DOM too) */
function _lsSync(){
  if(_lsRaf){ try{ cancelAnimationFrame(_lsRaf); }catch(e){} _lsRaf=0; }
  document.querySelectorAll('#canvas-area .lb-lstrip,#fs-canvas .lb-lstrip').forEach(function(el){
    var p=presets.find(function(x){ return x.id===el.dataset.pid; }); if(!p) return;
    var st=_lsState(p);
    if(el.dataset.sig!==st.sig){ var sl=el.scrollLeft; el.innerHTML=_lsBoxesHTML(p,st); el.dataset.sig=st.sig; el.classList.toggle('inert',!st.k); el.scrollLeft=sl; }
  });
  _lsApplyGhost(); _lsScrollOn();
}
function _lsSoon(){ if(!_lsRaf) _lsRaf=requestAnimationFrame(function(){ _lsRaf=0; _lsSync(); }); }
function _lsApplyGhost(){
  _lsReconcile();
  var g=_lsGhost, want=[];
  if(g){
    document.querySelectorAll('#canvas-area .screen-box[data-pid="'+g.pid+'"][data-sid="'+g.sid+'"],#fs-canvas .screen-box[data-pid="'+g.pid+'"][data-sid="'+g.sid+'"]').forEach(function(box){
      box.querySelectorAll('.layer-chip[data-lid]').forEach(function(c){
        if(!(parseInt(c.dataset.lid,10)>g.n)) return;
        want.push(c);
        /* what _rcChip draws NEXT TO the chip for the same layer: crop lines, border / shadow box, badges */
        for(var e=c.nextElementSibling;e&&!e.classList.contains('layer-chip');e=e.nextElementSibling){ if(e.classList.contains('lfx-ov')||e.classList.contains('lfx-badge')||/^Cropped:/.test(e.getAttribute('title')||'')) want.push(e); }
      });
      box.querySelectorAll('.fs-ovl-outline[data-for]').forEach(function(o){ var ln=parseInt(o.dataset.for,10); if(ln>g.n) want.push(o); });
    });
  }
  if(g&&want.length) g.had=true;   /* this view has faded something: see _lsReconcile */
  document.querySelectorAll('#canvas-area .lb-ghost,#fs-canvas .lb-ghost').forEach(function(el){ if(want.indexOf(el)<0) el.classList.remove('lb-ghost'); });
  want.forEach(function(el){ if(!el.classList.contains('lb-ghost')) el.classList.add('lb-ghost'); });
}
/* the picked box is brought into view once per pick; the user's own sideways scroll survives a redraw */
function _lsScrollOn(){
  document.querySelectorAll('#canvas-area .lb-lstrip,#fs-canvas .lb-lstrip').forEach(function(el){
    var key=(el.closest('#fs-canvas')?'f:':'s:')+el.dataset.pid, m=_lsScr[key]||(_lsScr[key]={x:0,on:-1});
    if(!el._lsSeen){ el._lsSeen=true; if(m.x) el.scrollLeft=m.x; el.addEventListener('scroll',function(){ m.x=el.scrollLeft; }); }
    var b=el.querySelector('.lb-lbox.on'), on=b?parseInt(b.dataset.n,10):-1;
    if(on===m.on) return;
    m.on=on; if(!b||el.scrollWidth<=el.clientWidth+1) return;
    var l=b.offsetLeft, r=l+b.offsetWidth;
    if(l<el.scrollLeft+3) el.scrollLeft=Math.max(0,l-3); else if(r>el.scrollLeft+el.clientWidth-3) el.scrollLeft=r-el.clientWidth+3;
  });
}
/* a redraw rebuilds the chips without the ghost class: put it back before the browser paints (a MutationObserver runs first) */
function _lsWatch(){
  if(_lsObs||typeof MutationObserver!=='function') return;
  _lsObs=new MutationObserver(function(){ _lsApplyGhost(); _lsScrollOn(); });
  ['canvas-area','fs-canvas'].forEach(function(id){ var el=document.getElementById(id); if(el) _lsObs.observe(el,{childList:true,subtree:true}); });
}
function _lsGhostEnd(){ _lsHold=null; if(!_lsGhost) return; _lsGhost=null; _lsSync(); }

function _lpHeader(n, screenName, isAdv){
  // 2026-06-08: the SIMPLE / ADVANCED indicator used to be a static
  // label; now it's a two-button toggle pill so the user can switch
  // modes with a single tap from the open panel (touchscreen-friendly,
  // no more double-click-to-advanced needed). The title uses a short
  // "L<n> · …" form (full text in title attribute on hover) so a long
  // destination name can't squeeze the toggle off the right edge.
  const full=`Layer ${n} · ${screenName}`;
  return `
      <div class="pm-hdr">
        <div class="pm-strip"></div>
        <h3 title="${_esc(full)}">L${n} · ${_esc(screenName)}</h3>
        <div class="lp-mode-toggle" data-seg="lp-mode" role="group" aria-label="Layer panel mode">
          <button type="button" class="lp-mode-btn${!isAdv?' active':''}" data-mode="simple" onclick="_lpSwitchMode(false)" title="Switch to Simple, custom name + content + size" aria-pressed="${!isAdv}">Simple</button>
          <button type="button" class="lp-mode-btn${isAdv?' active':''}" data-mode="advanced" onclick="_lpSwitchMode(true)" title="Switch to Advanced: display, position, size, opacity, mask, border, shadow, effects" aria-pressed="${isAdv}">Advanced</button>
        </div>
        <div class="pm-dot"></div>
        <button class="pm-close" onclick="closeLayerPanel()" title="Close layer properties" aria-label="Close layer properties"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg></button>
      </div>`;
}

/* Show Labels / Shape Only: the look of the lit key and of the other one */
function _lpShowLook(on){ return {border:'1px solid '+(on?'var(--n-cyan)':'var(--n-line)'), background:on?'linear-gradient(180deg,rgba(var(--n-cyan-rgb),.18) 0%,rgba(var(--n-cyan-rgb),.06) 100%)':'linear-gradient(180deg,#1c222c 0%,#14181f 100%)',
  color:on?'var(--n-cyan)':'var(--text2)', 'box-shadow':on?'none':'var(--n-shadow-raised)'}; }
function _lpShowLit(pop,mode){ pop.querySelectorAll('.lp-show-btn').forEach(function(b){ const on=b.dataset.mode===mode, L=_lpShowLook(on); Object.keys(L).forEach(function(k){ b.style.setProperty(k,L[k]); }); b.setAttribute('aria-pressed',on); }); }
function _lpDisplayMode(cm){
  const btn = (mode, label) => {
    const on = cm===mode, L = _lpShowLook(on);
    return `<button class="lp-show-btn" data-mode="${mode}" aria-pressed="${on}" style="flex:1;font-size:10px;font-weight:700;letter-spacing:.06em;padding:7px;border-radius:4px;cursor:pointer;transition:all .15s;${Object.keys(L).map(k=>k+':'+L[k]).join(';')}">${label}</button>`;
  };
  return `
      <div style="font-size:11px;font-weight:800;color:#fff;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block"></span>Layer Display</div>
      <div style="display:flex;gap:6px;margin-bottom:12px">
        ${btn('show','Show Labels')}
        ${btn('shape','Shape Only')}
      </div>`;
}

function _lpNameInput(layerName, pid, sid, n){
  return `
      <div style="font-size:11px;font-weight:800;color:#fff;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block"></span>Custom Name <span style="font-weight:500;text-transform:none;color:var(--text3);letter-spacing:.04em">(optional)</span></div>
      <input class="lp-name" type="text" value="${_esc(layerName)}" placeholder="e.g. Main Cam Feed" maxlength="30"
        style="width:100%;font-size:11px;padding:7px 14px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#fff;outline:none;box-sizing:border-box;margin-bottom:10px;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s"
        data-fx="cyan"
        oninput="setLayerName('${pid}','${sid}',${n},this.value)">`;
}

function _lpSizeInputs(lw, lh, sw, sh){
  const inp = (cls, val, max) => `<input class="${cls}" type="number" value="${val}" min="67" max="${max}" style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#9dd6ff;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center" data-fx="cyan-c">`;
  return `
      <div style="font-size:11px;font-weight:800;color:#fff;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block"></span>Size<button class="lp-reset-pos" title="Reset this layer's position & size to default" aria-label="Reset this layer's position & size to default" style="margin-left:auto;font-size:10px;height:20px;padding:0 8px;border:1px solid rgba(255,255,255,.18);border-radius:4px;background:linear-gradient(180deg,#1c222c 0%,#14181f 100%);color:#fff;cursor:pointer;font-weight:700;letter-spacing:.06em;display:inline-flex;align-items:center;gap:3px;line-height:1;font-family:inherit;text-transform:none">↺ Reset</button></div>
      <div style="display:grid;grid-template-columns:1fr 16px 1fr;gap:6px;align-items:end;margin-bottom:6px">
        <div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Width</div>
          ${inp('lp-w', lw, sw)}
        </div>
        <div style="color:var(--text3);font-size:13px;text-align:center;padding-bottom:8px">×</div>
        <div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Height</div>
          ${inp('lp-h', lh, sh)}
        </div>
      </div>
      <button class="lp-fs-btn pm-btn-cancel" style="width:100%;margin-bottom:6px">Fill (${sw}×${sh})</button>
      <button class="lp-apply pm-btn-primary" style="width:100%;margin-bottom:12px">Apply</button>`;
}

function _lpContentList(pid, sid, n, currentVal){
  // Common content types grid (6 color-coded quick-picks).
  const commonGrid = _LP_COMMON_CONTENT.map(c => {
    const sel = (currentVal === c.label) ? ' selected' : '';
    return '<button type="button" class="lp-common-btn'+sel+'" style="--c:'+(findContent(c.label).c||c.color)+'" '   /* 16mb-onecol: the colour in force */
      + 'onclick="lpPickCommonContent(\''+pid+'\',\''+sid+'\','+n+',\''+c.label+'\',\''+c.color+'\')">'
      + '<span class="swatch"></span>'+c.label+'</button>';
  }).join('');
  return `
      <div style="font-size:11px;font-weight:800;color:#fff;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block"></span>Content Type</div>
      <div class="lp-common-grid">${commonGrid}</div>
      <div style="font-size:11px;font-weight:800;color:var(--text3);letter-spacing:.1em;text-transform:uppercase;margin-bottom:5px;display:flex;align-items:center;gap:5px"><span style="width:2px;height:8px;border-radius:1px;background:var(--text3);display:inline-block"></span>Other library items</div>
      <div class="lp-content-list lp-others-list"></div>`;
}

/* 16kt (Omar, decision 15): BOTH Remove keys in every mode of the panel - the Simple floating panel, the Advanced
   floating panel and the Advanced docked panel. Each key carries its own onclick, because the docked panel is built by
   renderFsPanel and never goes through openLayerPanelWithMode's wireEvents. */
function _lpRemoveLocal(pid,sid,n,adv){
  /* 16ku (decision 15, the phone): a phone opens this panel in SIMPLE mode and has no Undo control, so the
     key that empties a layer out of EVERY preset is not put one tap away there — Simple keeps the one key it
     had at 16ks. The phone's Advanced mode, which 16ks also gave that key, keeps it, and says what the phone
     can actually do. The desktop has both keys in both modes, as decision 15 asked. */
  const _und='Undo brings it back.';
  const _sty='opacity:.85;flex:1 1 0;min-width:0;white-space:normal;line-height:1.15;padding:6px 8px';
  const here=`<button class="lp-remove pm-btn-danger" style="${_sty}" onclick="event.stopPropagation();_lpRemoveHere('${pid}','${sid}',${n})" title="Take Layer ${n} out of this preset only. ${_und}">✕ Remove from this preset</button>`;
  const all=`<button class="lp-remove-global pm-btn-danger" style="${_sty}" onclick="event.stopPropagation();_lpRemoveAll('${pid}','${sid}',${n})" title="Take Layer ${n} out of every preset of this show. ${_und}">✕ Remove from ALL presets</button>`;
  /* 16ku: the keys share ONE row, so the Simple panel is no taller than it was before the second key
     arrived and does not start scrolling on a laptop-height window. */
  return `<div style="display:flex;gap:6px;margin-bottom:10px">${(here+all)}</div>`;
}

function _lpAdvancedSection(v, cr, pid, sid, n, isAdv){
  // 2026-05-22: crop inputs show PIXELS of the layer's source dims; storage
  // stays % (lpCropChange converts). 2026-09-13 (16fo): the Advanced tab is an
  // ACCORDION — Position & Size, Opacity, Crop, Border, Effects — modelled on a
  // switcher's layer Properties panel (Omar's mock). Each header carries
  // copy / paste / reset for that section only (_lfxSecAction) and a chevron;
  // open state persists per browser (_lfxOpen). Crop IDs/classes are unchanged
  // so updateCropPreview + lpCropChange keep working.
  const _s = (typeof screens !== 'undefined' && Array.isArray(screens)) ? screens.find(x=>x.id===sid) : null;
  const _f0 = _layerFrame(pid, sid, _s ? parseInt(_s.w) : 1920, _s ? parseInt(_s.h) : 1080);   /* 16mg-aoioff: counted in the AOI when one is in effect */
  const _sw = _f0.w;
  const _sh = _f0.h;
  const _lsz = (typeof getLayerSize === 'function') ? (getLayerSize(pid,sid,n) || {wf:0.5,hf:0.5}) : {wf:0.5,hf:0.5};
  const _layerW = Math.round(_sw * _lsz.wf);
  const _layerH = Math.round(_sh * _lsz.hf);
  const _topPx = Math.round((cr.t||0) * _layerH / 100);
  const _botPx = Math.round((cr.b||0) * _layerH / 100);
  const _lftPx = Math.round((cr.l||0) * _layerW / 100);
  const _rgtPx = Math.round((cr.r||0) * _layerW / 100);
  // Max pixel per side = 99% of the layer dim; lpCropChange / setCrop keep opposite sides within 99% together (round 3)
  const _maxTB = Math.floor(_layerH * 0.99);
  const _maxLR = Math.floor(_layerW * 0.99);
  const cropInp = (dim, label, val, maxPx) => `<div>
                <div class="lfx-lbl" style="margin-bottom:4px">${label} <span style="opacity:.55;font-weight:400">(px)</span></div>
                <input class="lp-cr-inp lfx-inp" type="number" value="${val}" min="0" max="${maxPx}" data-dim="${dim}" data-layer-w="${_layerW}" data-layer-h="${_layerH}" style="color:#ff9aa8" data-fx="pink-c" onfocus="_lfxFocus()" onchange="_lfxCommit()" oninput="lpCropChange(this,'${pid}','${sid}',${n})">
              </div>`;
  const ct = findContent(v);
  const innerBg = ct ? (ct.img ? 'url('+ct.img+') center/cover no-repeat' : ct.c) : 'var(--n-cyan)';   // 16ie: the cover / picture, not just the colour
  const geo = _lfxGeo(pid,sid,n,_sw,_sh);
  const fx = getLayerFx(pid,sid,n);
  const num = (path,val,min,max) => `<input class="lfx-inp lfx-num" data-path="${path}" type="number" value="${val}" min="${min}" max="${max}" oninput="_lfxNumInput(this)" onfocus="_lfxFocus()" onchange="_lfxCommit()" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}">`;   /* 16ln-blur: Enter leaves the box, so the wheel no longer steps it */
  const tog = (path,on,sub) => `<button type="button" class="lfx-tog${on?' on':''}" data-path="${path}"${sub?' data-sub="'+sub+'"':''} onclick="_lfxTog(this)" aria-pressed="${on}">${on?'ON':'OFF'}</button>`;
  // 16if (Omar): a number with a fader under it — slide in real time or type, the two stay together
  const slide = (path,val,min,max) => `<div class="lfx-ns">${num(path,val,min,max)}<input type="range" class="fs-range lfx-slide" data-path="${path}" min="${min}" max="${max}" value="${val}" oninput="_lfxNumInput(this)" onpointerdown="_lfxFocus()" onchange="_lfxCommit()" aria-label="${path}"></div>`;
  const row = (label,ctl) => `<div class="lfx-row"><span class="lfx-lbl">${label}</span>${ctl}</div>`;
  const color = (path,val) => `<div style="display:flex;gap:6px;align-items:center"><button type="button" class="lfx-swatch" data-path="${path}" style="background:${val}" onclick="_lfxOpenColor(this)" title="Open the colour picker" aria-label="Open the colour picker"></button><input type="text" class="lfx-inp lfx-hex" data-path="${path}" value="${val}" maxlength="7" spellcheck="false" oninput="_lfxHexInput(this)" onfocus="_lfxFocus()" onchange="_lfxCommit()" title="Hex colour"></div>`;
  const sec = (key,title,body) => `<div class="lfx-acc${_lfxOpen[key]?' open':''}" data-sec="${key}">
        <div class="lfx-hd" onclick="_lfxToggleSec('${key}')" title="Expand or collapse"><span class="lfx-ttl">${title}</span><span class="lfx-tools" onclick="event.stopPropagation()"><button type="button" title="Copy this section" aria-label="Copy section" onclick="_lfxSecAction('copy','${key}')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button><button type="button" title="Paste into this section" aria-label="Paste section" onclick="_lfxSecAction('paste','${key}')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><polyline points="9 14 11 16 15 12"/></svg></button><button type="button" title="Reset this section" aria-label="Reset section" onclick="_lfxSecAction('reset','${key}')"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button></span><span class="lfx-chev" aria-hidden="true">&#9660;</span></div>
        <div class="lfx-body">${body}</div>
      </div>`;
  const geoInp = (dim,label,val) => `<div><div class="lfx-lbl" style="margin-bottom:4px">${label} <span style="opacity:.55;font-weight:400">(px)</span></div><input class="lfx-inp lfx-geo" data-dim="${dim}" type="number" value="${val}" onchange="_lfxGeoChange(this)" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}"></div>`;
  const posBody = _lfxPosBody(pid,sid,n,_sw,_sh);   // 16js: faders + numbers, the same window the chip drag edits
  const sizeBody = _lfxSizeBody(pid,sid,n,_sw,_sh);
  const opBody = `${row('0 \u2013 256',`<input class="lfx-inp lfx-op256" type="number" min="0" max="256" value="${fx.op}" oninput="_lfxOpInput(this,'v256')" onfocus="_lfxFocus()" onchange="_lfxCommit()" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}">`)}
          ${row('Percent',`<input class="lfx-inp lfx-oppct" type="number" min="0" max="100" value="${Math.round(fx.op/256*100)}" oninput="_lfxOpInput(this,'pct')" onfocus="_lfxFocus()" onchange="_lfxCommit()" onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur()}">`)}
          <input type="range" class="lfx-range lfx-op256" min="0" max="256" value="${fx.op}" oninput="_lfxOpInput(this,'v256')" onpointerdown="_lfxFocus()" onchange="_lfxCommit()" aria-label="Opacity">`;
  const cropBody = `<div style="position:relative;width:100%;padding-bottom:56.25%;background:#10131a;border:1px solid var(--n-line);border-radius:4px;margin:6px 0 8px;overflow:hidden;box-shadow:inset 0 2px 6px rgba(0,0,0,.6)" id="lp-crop-prev">
            <div id="lp-crop-inner" style="position:absolute;background:${innerBg};transition:all .1s;border:1px solid rgba(255,255,255,.3)"></div>
            <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none">
              <span style="font-size:11px;color:rgba(255,255,255,.3)">preview</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
            ${cropInp('t','Top',    _topPx, _maxTB)}
            ${cropInp('b','Bottom', _botPx, _maxTB)}
            ${cropInp('l','Left',   _lftPx, _maxLR)}
            ${cropInp('r','Right',  _rgtPx, _maxLR)}
          </div>
          <div class="lfx-hint">Trims the layer's edges in destination pixels, max keeps ~2% visible. Source crop (what the picture shows) is its own section.</div>`;
  const edgeBody = `${row('Edge',tog('edge.on',fx.edge.on,'edge'))}
          <div class="lfx-sub${fx.edge.on?'':' off'}" data-sub="edge"><div class="lfx-subttl">Edge</div>
            ${row('Color',color('edge.color',fx.edge.color))}
            ${row('Opacity',slide('edge.op',fx.edge.op,0,256))}
            ${row('H Size',slide('edge.h',fx.edge.h,0,400))}
            ${row('V Size',slide('edge.v',fx.edge.v,0,400))}
          </div>
          <div class="lfx-hint">Sizes in destination pixels. The edge sits outside the visible picture; opacity is 0\u2013256.</div>`;
  const shadowBody = `${row('Shadow',tog('shadow.on',fx.shadow.on,'shadow'))}
          <div class="lfx-sub${fx.shadow.on?'':' off'}" data-sub="shadow"><div class="lfx-subttl">Shadow</div>
            ${row('Color',color('shadow.color',fx.shadow.color))}
            ${row('Opacity',slide('shadow.op',fx.shadow.op,0,256))}
            ${row('Offset X',slide('shadow.x',fx.shadow.x,-Math.max(1,Math.round(geo.w/2)),Math.max(1,Math.round(geo.w/2))))}
            ${row('Offset Y',slide('shadow.y',fx.shadow.y,-Math.max(1,Math.round(geo.h/2)),Math.max(1,Math.round(geo.h/2))))}
          </div>
          <div class="lfx-hint">Offsets in destination pixels; opacity is 0\u2013256.</div>`;
  const fxBody = `${row('Flip H',tog('flipH',fx.flipH,''))}
          ${row('Flip V',tog('flipV',fx.flipV,''))}
          <div class="lfx-hint">Mirrors the source. Shows on the canvas when the layer has a thumbnail; the chip badge and the look book always note it.</div>`;
  return `
      <div class="lp-adv-section" style="display:${isAdv?'block':'none'}">
        <div style="border-top:1px solid var(--n-line);padding-top:10px;margin-bottom:10px">
          ${sec('pos','Position',posBody)}
          ${sec('size','Size',sizeBody)}
          ${sec('op','Opacity',opBody)}
          ${sec('crop','Mask',cropBody)}
          ${sec('border','Border',edgeBody)}
          ${sec('shadow','Shadow',shadowBody)}
          ${sec('fx','Effects',fxBody)}
        </div>
        ${_lpRemoveLocal(pid,sid,n,true)}
      </div>`;
}
function _lfxPanelCtx(){
  const pop=document.getElementById('layer-panel')||document.getElementById('fs-props'); if(!pop) return null;   // 16hu
  const sid=pop.dataset.sid, s=screens.find(x=>x.id===sid); if(!s) return null;
  const _f=_layerFrame(pop.dataset.pid,sid,parseInt(s.w)||1,parseInt(s.h)||1);   /* 16mg-aoioff */
  return {pop, pid:pop.dataset.pid, sid, n:parseInt(pop.dataset.n), s, sw:_f.w, sh:_f.h};
}
function _lfxGeoRow(dim,label,val,min,max,unit){ return '<div class="fs-geom-row"><span class="lfx-lbl">'+label+'</span><input type="range" class="fs-range lfx-geo" data-dim="'+dim+'" min="'+min+'" max="'+max+'" step="1" value="'+val+'" oninput="_lfxGeoLive(this)" onpointerdown="_lfxFocus()" onchange="_lfxGeoCommit()" aria-label="'+label+'"><input class="lfx-inp fs-num lfx-geo" data-dim="'+dim+'" type="number" step="1" value="'+val+'" onfocus="_lfxFocus()" oninput="_lfxGeoLive(this)" onchange="_lfxGeoCommit()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"><span class="fs-unit">'+unit+'</span></div>'; }
function _lfxPosBody(pid,sid,n,sw,sh){ const g=_lfxGeo(pid,sid,n,sw,sh); const bd=_layerPosBounds(pid,sid,n,g.w/sw,g.h/sh);   /* 16kj: a masked layer may sit past the edge by the masked amount, so its faders start below 0 */
  const _cbB=_cbBox(pid,sid), _cbC=_cbFind(pid,sid), _cbO=_cbOrg(pid,sid,sw,sh);   /* 16lg-blend (R5): a combined master's layer sits on the whole combined screen; 16lg-blend-fix (D6): its X / Y from the combined screen's top-left corner */
  return _lfxGeoRow('x','X',g.x-_cbO.x,Math.min(0,Math.round(bd.minX*sw)-_cbO.x),Math.max(sw,Math.round((_cbB.x1-_cbB.x0)*sw)),'px')+_lfxGeoRow('y','Y',g.y-_cbO.y,Math.min(0,Math.round(bd.minY*sh)-_cbO.y),Math.max(sh,Math.round((_cbB.y1-_cbB.y0)*sh)),'px')+'<div class="lfx-hint">'+((_cbC&&_cbC.role==='m')?('Where the layer window sits on the '+_cbC.g.rect.w+'×'+_cbC.g.rect.h+' combined screen ('+_esc(_cbC.g.ids.map(function(id){ return _cbName(_cbC.p,id); }).join(' + '))+'), measured from its top-left corner. Dragging the chip on the canvas does the same.'):('Where the layer window sits on the '+sw+'×'+sh+' destination. Dragging the chip on the canvas does the same.'))+'</div>'; }
function _lfxSizeBody(pid,sid,n,sw,sh){
  const g=_lfxGeo(pid,sid,n,sw,sh); const cd=_lfxCropDims(pid,sid,n);
  let h='';
  if(cd){ const geom=_fsMediaGeom(cd.it,getLayerMedia(pid,sid,n),g.w,g.h,false); if(geom) h+=_fsGeomVizHTML(geom,cd.it,false); }
  const _cbM=_cbMaxF(pid,sid);   /* 16lg-blend (R5) */
  h+=_lfxGeoRow('w','Width',g.w,67,Math.round(sw*_cbM.w),'px')+_lfxGeoRow('h','Height',g.h,67,Math.round(sh*_cbM.h),'px');
  if(cd){ let shMax=Math.max(10,Math.floor(sw*_cbM.w/cd.cw*100)), svMax=Math.max(10,Math.floor(sh*_cbM.h/cd.ch*100)); if(_lfxLock) shMax=svMax=Math.min(shMax,svMax); h+=_lfxGeoRow('sh','Scale H',Math.round(g.w/cd.cw*100),10,shMax,'%')+_lfxGeoRow('sv','Scale V',Math.round(g.h/cd.ch*100),10,svMax,'%'); }
  const mis=!!(cd&&_lfxLock&&Math.abs(g.w/Math.max(1,g.h)-cd.cw/cd.ch)>0.01);   // a box from before the lock, or a mismatch left by an unlocked edit
  h+='<div class="fs-geom-row"><span class="lfx-lbl">Aspect</span><span class="fs-geom-span" style="display:flex;align-items:center;gap:8px"><button type="button" class="fs-lock'+(_lfxLock?' on':'')+'" onclick="_lfxAspectLock(this)" title="'+(_lfxLock?'Locked: width, height and scale move together. Click to unlock and stretch':'Unlocked: width and height are independent, the picture stretches. Click to lock')+'" aria-pressed="'+_lfxLock+'">'+_lbIcoHTML(_lfxLock?'lock':'unlock')+'</button><span class="fs-info">'+(_lfxLock?(mis?'locked · not the shape yet':'locked · keeps shape'):'unlocked · stretch')+'</span>'+(mis?'<button type="button" class="lfx-tog" style="height:20px;padding:0 8px;font-size:9px;white-space:nowrap" onclick="_lfxSnapNow()" title="Reshape the window to the cropped source, width kept">Snap to picture</button>':'')+'</span></div>';
  if(cd) h+='<div class="fs-check"><div class="t">Size check</div><div class="m" id="fs-geom-check">'+_fsSizeCheckText(cd.it,pid,sid,n)+'</div></div>';
  h+='<div class="lfx-hint">'+(cd?'Pixels and percent are one window: scale is the window as a share of the cropped source. Bigger scale, bigger picture on the destination.':'Window size in destination pixels.')+'</div>';
  return h;
}
function _lfxVizSync(c){ const cd=_lfxCropDims(c.pid,c.sid,c.n); if(!cd) return; const g=_lfxGeo(c.pid,c.sid,c.n,c.sw,c.sh); const geom=_fsMediaGeom(cd.it,getLayerMedia(c.pid,c.sid,c.n),g.w,g.h,false); if(geom) _fsGeomVizUpdate(geom); const chk=document.getElementById('fs-geom-check'); if(chk) chk.innerHTML=_fsSizeCheckText(cd.it,c.pid,c.sid,c.n); }
function _lfxRefreshGeo(pop,pid,sid,n){
  const s=screens.find(x=>x.id===sid); if(!s) return;
  const _ff=_layerFrame(pid,sid,parseInt(s.w)||1,parseInt(s.h)||1), _fw=_ff.w, _fh=_ff.h;   /* 16mg-aoioff */
  const g=_lfxGeo(pid,sid,n,_fw,_fh);
  const _cbO=_cbOrg(pid,sid,_fw,_fh); g.x-=_cbO.x; g.y-=_cbO.y;   /* 16lg-blend-fix (D6) */
  const cd=_lfxCropDims(pid,sid,n); if(cd){ g.sh=Math.round(g.w/cd.cw*100); g.sv=Math.round(g.h/cd.ch*100); }   // 16js: the percent rows follow too
  const _bd=_layerPosBounds(pid,sid,n,g.w/_fw,g.h/_fh);   /* 16kj: keep the X / Y fader floors in step with the mask */
  pop.querySelectorAll('input[type=range].lfx-geo').forEach(i=>{ if(i.dataset.dim==='x') i.min=Math.min(0,Math.round(_bd.minX*_fw)-_cbO.x); else if(i.dataset.dim==='y') i.min=Math.min(0,Math.round(_bd.minY*_fh)-_cbO.y); });   /* 16lg-blend-fix (D6) */
  pop.querySelectorAll('.lfx-geo').forEach(i=>{ if(document.activeElement!==i&&g[i.dataset.dim]!==undefined) i.value=g[i.dataset.dim]; });
}
function _lfxEditAr(inp,cur){   /* 16kp-sfk: the shape when this edit began (cleared when the edit is committed or the field is left) */
  var now=(cur&&cur.w>0&&cur.h>0)?cur.h/cur.w:9/16; if(!inp) return now;
  if(!inp._lfxAr0){ inp._lfxAr0=now; var clr=function(){ inp._lfxAr0=0; inp.removeEventListener('change',clr); inp.removeEventListener('blur',clr); }; inp.addEventListener('change',clr); inp.addEventListener('blur',clr); }
  return inp._lfxAr0;
}
function _lfxFlash(pop,key,msg){
  const t=pop.querySelector('.lfx-acc[data-sec="'+key+'"] .lfx-ttl'); if(!t) return;
  const orig=t.dataset.orig||t.textContent; t.dataset.orig=orig; t.textContent=msg;
  clearTimeout(t._fl); t._fl=setTimeout(()=>{ t.textContent=orig; },900);
}


// ══════════════════════════════════════════════════════════════════════
// CONTENT PICKER
// Quick content type picker dropdown and custom label modal.
// ══════════════════════════════════════════════════════════════════════





function openCustomModal(){
  // Safely close picker if open
  const picker=document.getElementById('picker');
  const ov=document.getElementById('ov');
  if(picker) picker.style.display='none';
  if(ov) ov.style.display='none';
  const inp=document.getElementById('custom-input');
  if(!inp)return;
  inp.value='';
  document.getElementById('custom-modal').classList.add('show');
  setTimeout(()=>inp.focus(),50);
}
function _fsSizeCheckText(it,pid,sid,n){
  if(!it||!it.media||!it.media.w) return '';
  const s=screens.find(function(x){ return x.id===sid; }); if(!s) return '';
  const box=_fsLayerBoxPx(pid,sid,n,s); const lm=getLayerMedia(pid,sid,n); const g=_fsMediaGeom(it,lm,box.lw,box.lh,!n); if(!g) return '';
  const mw=g.mw, mh=g.mh, c=g.crop, lw=g.lw, lh=g.lh;
  let out=(c.full?mw+'×'+mh:'<b>crop '+c.w+'×'+c.h+'</b> of '+mw+'×'+mh)+' into '+lw+'×'+lh;
  const dw=Math.round(g.dw), dh=Math.round(g.dh);
  if(dw===lw&&dh===lh&&!g.offL&&!g.offT&&!g.offR&&!g.offB) return out+((g.fit==='stretch'&&Math.abs(c.w/c.h-lw/lh)>0.01)?' · <b>stretched</b> to '+lw+'×'+lh:' · <b class="ok">exact match</b>');   // 16js: a stretched window is not a match
  if(g.fit==='native') out+=' · 1:1'; else if(g.fit==='stretch') out+=' · stretched to '+dw+'×'+dh; else out+=' · '+(g.fit==='fill'?'fills':'fits')+' as '+dw+'×'+dh;
  if(g.zoom!==100||(g.zoomV!=null&&g.zoomV!==100)) out+=' · scale '+g.zoom+'%'+((g.zoomV!=null&&g.zoomV!==g.zoom)?' / '+g.zoomV+'%':'');
  const cut=[]; if(g.offT>0.5) cut.push(Math.round(g.offT)+'px off top'); if(g.offB>0.5) cut.push(Math.round(g.offB)+'px off bottom'); if(g.offL>0.5) cut.push(Math.round(g.offL)+'px off left'); if(g.offR>0.5) cut.push(Math.round(g.offR)+'px off right');
  const bar=[]; if(g.barT>0.5) bar.push(Math.round(g.barT)+'px top'); if(g.barB>0.5) bar.push(Math.round(g.barB)+'px bottom'); if(g.barL>0.5) bar.push(Math.round(g.barL)+'px left'); if(g.barR>0.5) bar.push(Math.round(g.barR)+'px right');
  if(cut.length) out+=' · <b>cut: '+cut.join(', ')+'</b>';
  if(bar.length) out+=' · bars: '+bar.join(', ');
  if(g.fit==='stretch'){ const ar=(c.w/c.h)/(lw/lh); if(Math.abs(ar-1)>0.01) out+=' · <b>'+(ar>1?'squeezed':'pulled')+' '+Math.round(Math.abs(ar-1)*100)+'%</b>'; }
  return out;
}
// ── the visualizer: layer box (cyan), the full picture (ghost), what lands (white); outside the box is dimmed ──
function _fsGeomVizRects(g){
  const W=252,H=132,pad=10;
  const ux0=Math.min(0,g.ex), uy0=Math.min(0,g.ey), ux1=Math.max(g.lw,g.ex+g.ew), uy1=Math.max(g.lh,g.ey+g.eh);
  const k=Math.min((W-2*pad)/Math.max(1,ux1-ux0),(H-2*pad)/Math.max(1,uy1-uy0));
  const ox=pad+((W-2*pad)-(ux1-ux0)*k)/2-ux0*k, oy=pad+((H-2*pad)-(uy1-uy0)*k)/2-uy0*k;
  const r=function(x,y,w,h){ return 'left:'+(ox+x*k).toFixed(1)+'px;top:'+(oy+y*k).toFixed(1)+'px;width:'+Math.max(1,w*k).toFixed(1)+'px;height:'+Math.max(1,h*k).toFixed(1)+'px'; };
  return {box:r(0,0,g.lw,g.lh), src:r(g.ex,g.ey,g.ew,g.eh), res:r(g.dx,g.dy,g.dw,g.dh)};
}
function _fsGeomVizHTML(g,it,isBg){
  const R=_fsGeomVizRects(g); const pic=(it&&it.img)?it.img:'';
  return '<div class="fs-gviz" id="fs-gviz" title="What the scaler sees: cyan = the '+(isBg?'destination':'layer box')+', dashed = the whole picture, white = the crop window after scale and position; anything outside cyan is cut">'
    +'<div class="g-src" id="fs-gv-src" style="'+R.src+(pic?';background-image:url('+pic+')':'')+'"></div>'
    +'<div class="g-res" id="fs-gv-res" style="'+R.res+'"></div>'
    +'<div class="g-box" id="fs-gv-box" style="'+R.box+'"></div>'
    +'<span class="g-lbl">'+(isBg?'destination':'layer box')+' · dashed = full picture · white = what lands</span></div>';
}
function _fsGeomVizUpdate(g){
  const R=_fsGeomVizRects(g);
  const set=function(id,st){ const e=document.getElementById(id); if(!e) return; const bg=e.style.backgroundImage; e.style.cssText=st+(bg?';background-image:'+bg:''); };
  set('fs-gv-src',R.src); set('fs-gv-res',R.res); set('fs-gv-box',R.box);
}
