/* ═══ architect/video-presets/layer-panel.js ═══ Video Presets, what happens: the Layer panel, the layer strip and the see-through view ═══ */
/* what a backdrop may not carry, per preset: BG, layers and everything a layer carries, AOI, the EDID note, a turn */
var _BD_KEYS=['layers','active','layerSizes','crops','layerFx','layerMedia','colors','bgs','bgNames','opacities','bgColors','aoi','edidNotes','rotations'];
let pickerTarget=null;

// Pressing Enter in the Custom Name field — or clicking Apply when the
// field has text — creates the layer with that custom label in grey.
// Mirrors lpPickCommonContent but with no preset color, just a neutral
// grey to distinguish from the named common types.
const _LP_CUSTOM_GREY = '#6b7280'; // medium slate grey
var _lfxLock=true;   // 16js: a layer keeps the picture's shape unless you unlock it
var _lfxClip={};
var _lfxSnap=null;
function _bdStrip(s){
  var sid=s.id;
  presets.forEach(function(p){ _BD_KEYS.forEach(function(k){ if(p[k]&&typeof p[k]==='object'&&Object.prototype.hasOwnProperty.call(p[k],sid)) delete p[k][sid]; }); });
  delete s.bg; if(s.rotation) delete s.rotation;
  if(typeof selLayer!=='undefined'&&selLayer&&selLayer.sid===sid) selLayer=null;
  var lp=document.getElementById('layer-panel'); if(lp&&lp.dataset&&lp.dataset.sid===sid&&typeof closeLayerPanel==='function'){ try{ closeLayerPanel(); }catch(e){} }
}
function _vpApplyLayerSize(pop,pid,sid,n){ var u=_vpSnap(); applyLayerSize(pop,pid,sid,n); _vpPush(u); }
function _lsWheel(ev,el){
  if(!el||el.scrollWidth<=el.clientWidth+1) return;
  var d=Math.abs(ev.deltaX)>Math.abs(ev.deltaY)?ev.deltaX:ev.deltaY; if(!d) return;
  var max=el.scrollWidth-el.clientWidth, can=(d<0)?(el.scrollLeft>0.5):(el.scrollLeft<max-0.5);
  if(!can&&!el.closest('#fs-canvas')) return;   /* 16ks fix 3: at its end the pill lets the wheel go, so the Simple page scrolls on. Advanced keeps it (the wheel would zoom the canvas) */
  if(can) el.scrollLeft+=d;
  ev.preventDefault(); ev.stopPropagation();   /* on the Advanced page the wheel would zoom the canvas instead */
}
function _lsClick(ev,pid,sid,n){
  if(ev&&ev.stopPropagation) ev.stopPropagation();
  var box=ev&&ev.currentTarget; if(box&&box.blur) box.blur();   /* keys keep going to the page, as after a click on a chip */
  if(!presets.some(function(x){ return x.id===pid; })||!screens.some(function(x){ return x.id===sid; })) return;
  _lsLast={pid:pid,sid:sid,n:n,t:Date.now()};
  if(n===0){   /* BG = the destination itself, the way the first click on its box picks it; never the second-click toggle */
    if(typeof closeLayerPanel==='function') closeLayerPanel();
    if(selLayer){ selLayer=null; scheduleRender(); _tableSyncLayerSel(); }
    hideMoveSymbol();
    window._lbSelFromCanvas=true; try{ doSelect(pid,sid); } finally { window._lbSelFromCanvas=false; }
    showMoveSymbol(pid,sid);
    _lsGhost={pid:pid,sid:sid,n:0};
    _lsSync(); return;
  }
  if(!getL(pid,sid,n)){ if(box&&typeof _homeOpenDropdown==='function') _homeOpenDropdown(box); _lsSoon(); return; }   /* empty layer: the table cell's own list, anchored to this box */
  layerChipClick(ev,pid,sid,n);   /* the chip's own click: same selection state, same panel behaviour, Simple and Advanced */
  var k=_lsPicked();
  _lsGhost=(k&&k.pid===pid&&k.sid===sid&&k.n===n)?{pid:pid,sid:sid,n:n}:null;   /* Advanced: a second click on the picked layer lets go of it, and of the ghost */
  _lsSync();
}
/* double-click, handled on the pill: on the Advanced page the second click of a double-click on the picked layer lets go of it
   (the chip does the same), the pill turns inert, and the dblclick that follows still has to open the layer, as it does on a chip */
function _lsDbl(ev,el){
  if(ev&&ev.stopPropagation) ev.stopPropagation();
  var b=(ev&&ev.target&&ev.target.closest)?ev.target.closest('.lb-lbox'):null; if(!b||!el) return;
  var pid=el.dataset.pid, n=parseInt(b.dataset.n,10), k=_lsPicked(), L=_lsLast;
  var sid=(k&&k.pid===pid)?k.sid:((L&&L.pid===pid&&L.n===n&&Date.now()-L.t<900)?L.sid:'');
  if(!sid||isNaN(n)||!presets.some(function(x){ return x.id===pid; })||!screens.some(function(x){ return x.id===sid; })) return;
  if(n===0){
    var box=document.querySelector((fsPresetId?'#fs-canvas':'#canvas-area')+' .screen-box[data-pid="'+pid+'"][data-sid="'+sid+'"]')||b;
    openScreenPanel({target:box,currentTarget:box,stopPropagation:function(){},preventDefault:function(){}},pid,sid);
    _lsGhost={pid:pid,sid:sid,n:0}; _lsSync(); return;
  }
  if(!getL(pid,sid,n)) return;   /* empty: the single click already opened the list */
  openLayerEdit({target:b,currentTarget:b,stopPropagation:function(){},preventDefault:function(){},clientX:ev.clientX,clientY:ev.clientY},pid,sid,n);
  _lsGhost={pid:pid,sid:sid,n:n}; _lsSync();
}



// ---- Layer Edit Panel ----



function openLayerPanel(e,pid,sid,n,_adv){
  _adv = _adv === true; // default simple (false), pass true explicitly for advanced
  openLayerPanelWithMode(e,pid,sid,n,_adv);
}
function openLayerPanelSimple(e,pid,sid,n){
  openLayerPanelWithMode(e,pid,sid,n,false);
}

function lpPickCommonContent(pid, sid, n, label, defaultColor){
  // No longer pushes to customLibrary — findContent now reads
  // _LP_COMMON_CONTENT directly for the 6 common labels so their
  // color is authoritative without polluting the user's library.
  // One user pick = one undo step (snapshot only on a real change).
  if(label&&_lbsSrcNameRefused(label)) return;   /* 16ls-onename: before the Undo step (an output called IMAG) */
  if(typeof pushUndo==='function' && (getL(pid,sid,n)||'')!==(label||'')) pushUndo();
  if(typeof setL === 'function') setL(pid, sid, n, label);
  if(typeof render === 'function') scheduleRender();
  if(typeof closeLayerPanel === 'function') closeLayerPanel();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}
function lpApplyCustomName(pid, sid, n){
  const pop = document.getElementById('layer-panel');
  if(!pop) return;
  const nameInput = pop.querySelector('.lp-name');
  if(!nameInput) return;
  const customName = (nameInput.value || '').trim();
  if(!customName){
    // No custom name typed → fall back to plain size-only apply
    if(typeof applyLayerSize === 'function') _vpApplyLayerSize(pop, pid, sid, n);
    return;
  }
  if(_lbsSrcNameRefused(customName)) return;   /* 16ls-onename */
  // One Apply = one undo step (past the early-returns, before any mutation).
  if(typeof pushUndo==='function') pushUndo();
  // Add to customLibrary as grey if it's a fresh name
  if(typeof customLibrary !== 'undefined' && Array.isArray(customLibrary)){
    const existing = customLibrary.find(c => c && c.l === customName);
    if(!existing){
      customLibrary.push({l: customName, c: _LP_CUSTOM_GREY});
      _isDirty = true;
      if(typeof _updateDirtyIndicator === 'function') _updateDirtyIndicator();
    }
  }
  // Set the layer value to the custom name
  if(typeof setL === 'function') setL(pid, sid, n, customName);
  // Apply any size changes that were also pending in the inputs
  if(typeof applyLayerSize === 'function') applyLayerSize(pop, pid, sid, n);
  if(typeof closeLayerPanel === 'function') closeLayerPanel();
  if(typeof render === 'function') scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}
function _lpRemoveHere(pid,sid,n){
  const p=presets.find(x=>x.id===pid);
  if(p&&p.layers&&p.layers[sid]&&p.layers[sid][n]&&typeof pushUndo==='function') pushUndo();
  if(p&&p.layers&&p.layers[sid]) delete p.layers[sid][n];
  closeLayerPanel(); selLayer=null;
  scheduleRender();
}
function _lpRemoveAll(pid,sid,n){
  showConfirm({
    variant:'destructive',
    title:'Remove layer everywhere?',
    message:'Remove Layer '+n+' from ALL presets?\n'+'Undo brings it back.',   /* 16ku: the phone has no Undo control, so it is told the truth */
    confirmLabel:'Remove from all',
    onConfirm:()=>removeLayerGlobally(pid,sid,n)
  });
}



// Global handler for the Simple/Advanced toggle pill in the layer
// panel header. Resolves to the open popup's exposed in-place switcher
// (set up inside openLayerPanelWithMode). No-ops if the panel isn't
// open or is in a transitional state.
function _lpSwitchMode(toAdv){
  const pop=document.getElementById('layer-panel');
  if(pop && typeof pop._switchMode === 'function') pop._switchMode(toAdv);
}

function openLayerPanelWithMode(e,pid,sid,n,_adv){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop: no layers */
  if(typeof fsPresetId!=='undefined'&&fsPresetId){   // 16hu: engineer mode shows the layer in the right-hand Properties panel instead
    selLayer={pid:pid,sid:sid,n:n};
    _fsSetPropTab('layers');
    renderFullscreen();
    return;
  }
  closeLayerPanel();
  const s=screens.find(x=>x.id===sid); if(!s)return;
  const lsz=getLayerSize(pid,sid,n)||{wf:0.5,hf:0.5};
  const layerW=Math.round(parseInt(s.w)*lsz.wf);
  const layerH=Math.round(parseInt(s.h)*lsz.hf);
  const v=getL(pid,sid,n)||'';
  const crop=getCrop(pid,sid,n);
  const curMode=getShowMode(pid,sid);
  const sw=parseInt(s.w), sh=parseInt(s.h);
  const layerName=(lsz&&lsz.name)||'';
  let isAdv=(_adv===true); // 2026-05-21: respect the _adv arg (was always overridden to false, so dblclick → advanced never worked)

  const pop=document.createElement('div');
  pop.id='layer-panel';
  pop.classList.add('pm','p-cyan');
  pop.style.cssText='position:fixed;z-index:600;padding:16px;width:300px;max-height:90vh;overflow-y:auto';
  pop.dataset.pid=pid; pop.dataset.sid=sid; pop.dataset.n=n;

  function buildHTML(){
    const cr=getCrop(pid,sid,n);
    const lsz2=getLayerSize(pid,sid,n)||{wf:0.5,hf:0.5};
    const lw=Math.round(sw*lsz2.wf), lh=Math.round(sh*lsz2.hf);
    const cm=getShowMode(pid,sid);
    const ln=(lsz2&&lsz2.name)||'';
    const screenName=s.name;

    // 2026-05-21 redesign: simple vs advanced are now TWO distinct
    // popups. Simple = chevron click (Custom Name + Content + Size).
    // Advanced = double-click (Layer Display + Crop). No mode toggle.
    if(isAdv){
      pop.innerHTML=
        _lpHeader(n, screenName, isAdv)
        + _lpDisplayMode(cm)
        + _lpAdvancedSection(v, cr, pid, sid, n, true);
    } else {
      pop.innerHTML=
        _lpHeader(n, screenName, isAdv)
        + _lpNameInput(ln, pid, sid, n)
        + _lpContentList(pid, sid, n, v)
        + _lpSizeInputs(lw, lh, sw, sh)
        + _lpRemoveLocal(pid, sid, n);
    }


    // Re-wire events after innerHTML rebuild
    wireEvents();
  }

  function updateCropPreview(){
    const prev=pop.querySelector('#lp-crop-prev');
    const inner=pop.querySelector('#lp-crop-inner');
    if(!prev||!inner)return;
    const cr=getCrop(pid,sid,n);
    const tPct=cr.t||0, bPct=cr.b||0, lPct=cr.l||0, rPct=cr.r||0;
    inner.style.top=tPct+'%';
    inner.style.left=lPct+'%';
    inner.style.width=(100-lPct-rPct)+'%';
    inner.style.height=(100-tPct-bPct)+'%';
  }

  function wireEvents(){
    // Content list (simple panel only)
    const listEl=pop.querySelector('.lp-content-list');
    const curV=getL(pid,sid,n)||'';
    if(listEl){
    // Build a deduped + reordered list:
    //   1. Strip any label that's in _LP_COMMON_CONTENT (those 6 live in
    //      the button grid above — no double entry in the list below).
    //   2. Drop malformed customLibrary entries (no .l field) from
    //      earlier buggy pushes so they don't ghost-render as blanks.
    //   3. customLibrary entries on TOP (newest first), then CONTENT.
    //      So the user's custom-named layers are immediately visible.
    const _commonLabels = new Set(_LP_COMMON_CONTENT.map(c=>c.label));
    const _customItems = (Array.isArray(customLibrary)?customLibrary:[])
      .filter(c => c && c.l && !_commonLabels.has(c.l))
      .slice().reverse();
    const _contentItems = CONTENT.filter(c => !_commonLabels.has(c.l));
    const _orderedItems = [..._customItems, ..._lbvIoItems(_commonLabels), ..._contentItems];   /* 16lc-vpvideo: and the sources made with + Add source on the I/O Patch (Omar: "Show them everywhere") */
    listEl.innerHTML=_orderedItems.map(ct=>{
      const isCur=ct.l===curV;
      const isCust=!CONTENT.find(x=>x.l===ct.l)&&!ct._lbvIo;   /* 16lc-vpvideo: a source made on the I/O Patch is not a library item: no ×, no colour swatch (it is removed on the I/O Patch) */
      const _cc=_ccOf(ct);   /* 16ku-colours: the colour in force, not the one the array shipped with */
      return `<div data-label="${_esc(ct.l)}"
        style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:4px;cursor:pointer;background:${isCur?'rgba(var(--n-cyan-rgb),.25)':'transparent'};margin-bottom:1px"
        onmouseover="if(!this.classList.contains('cur'))this.style.background='#1e2228'"
        onmouseout="this.style.background='${isCur?'rgba(var(--n-cyan-rgb),.25)':'transparent'}'">
        <div style="width:10px;height:10px;border-radius:2px;background:${_lbvBg(ct,_cc)};flex-shrink:0"></div>
        <span style="font-size:11px;color:${isCur?'#c8dff5':'#9aa0aa'};flex:1">${_esc(ct.l)}</span>
        ${isCur?'<span style="color:var(--n-cyan);font-size:10px">✓</span>':''}
        ${isCust?`<span class="lp-del" data-label="${_esc(ct.l)}" style="color:#555;cursor:pointer;font-size:12px;padding:0 4px">×</span>`:''}
        <div class="lp-color-swatch" data-label="${_esc(ct.l)}"
          style="width:18px;height:18px;border-radius:3px;background:${_cc};flex-shrink:0;cursor:pointer;border:1px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center${ct._lbvIo?';display:none':''}" title="Change color">
          <span style="font-size:10px;color:rgba(255,255,255,.7);pointer-events:none">✎</span>
        </div>
      </div>`;
    }).join('');

    listEl.addEventListener('click',ev=>{
      const del=ev.target.closest('.lp-del');
      if(del){ev.stopPropagation();const _f2=del.dataset.label;
        closeLayerPanel(); if(_fsMediaItem(_f2)) _fsRemoveMediaAsk(_f2); else _lpNameRemoveAsk(_f2); return;}
      const sw2=ev.target.closest('.lp-color-swatch');
      if(sw2){ev.stopPropagation();openLabelColorPicker(sw2,sw2.dataset.label);return;}
      const row=ev.target.closest('[data-label]');
      if(!row)return;
      const label=row.dataset.label;
      if(label==='__custom__'){lpCustom(pid,sid,n);return;}
      if((getL(pid,sid,n)||'')!==(label||'')) pushUndo();
      setL(pid,sid,n,label);
      closeLayerPanel();
      scheduleRender();
    });
    } // end if(listEl)

    // Size controls (simple panel only) — each guarded so the advanced
    // panel (which has no size inputs) doesn't crash.
    const fsBtn=pop.querySelector('.lp-fs-btn');
    if(fsBtn){
      fsBtn.addEventListener('click',()=>{
        const wEl=pop.querySelector('.lp-w'); const hEl=pop.querySelector('.lp-h');
        if(wEl) wEl.value=sw;
        if(hEl) hEl.value=sh;
        _vpApplyLayerSize(pop,pid,sid,n);
      });
    }
    // 2026-05-22: per-layer position+size reset (clears xf/yf/wf/hf
    // overrides). Same target as the chip-hover ↺ button, just
    // exposed in the panel for discoverability. Closes the panel so
    // the now-stale W/H inputs don't linger.
    const resetBtn=pop.querySelector('.lp-reset-pos');
    if(resetBtn){
      resetBtn.addEventListener('click',()=>{
        resetLayerPosition(pid,sid,n);
        closeLayerPanel();
      });
    }
    const applyBtn=pop.querySelector('.lp-apply');
    if(applyBtn) applyBtn.addEventListener('click',()=>lpApplyCustomName(pid,sid,n));
    // Enter in Custom Name field also commits — creates layer with that
    // name (grey) + applies size + closes panel.
    const nameInp=pop.querySelector('.lp-name');
    if(nameInp) nameInp.addEventListener('keydown',ev=>{
      if(ev.key==='Enter'){
        ev.preventDefault();
        lpApplyCustomName(pid,sid,n);
      }
    });
    const wInp=pop.querySelector('.lp-w');
    if(wInp) wInp.addEventListener('keydown',ev=>{if(ev.key==='Enter')_vpApplyLayerSize(pop,pid,sid,n);});
    const hInp=pop.querySelector('.lp-h');
    if(hInp) hInp.addEventListener('keydown',ev=>{if(ev.key==='Enter')_vpApplyLayerSize(pop,pid,sid,n);});

    // Show/Shape
    pop.querySelectorAll('.lp-show-btn').forEach(btn=>{
      btn.addEventListener('click',ev=>{
        ev.stopPropagation();
        const p2=presets.find(x=>x.id===pid);if(!p2)return;
        if(getShowMode(pid,sid)!==btn.dataset.mode) pushUndo();
        if(!p2.showMode)p2.showMode={};
        p2.showMode[sid]=btn.dataset.mode;
        pop.querySelectorAll('.lp-show-btn').forEach(b=>{
          const a=b.dataset.mode===btn.dataset.mode;
          b.style.borderColor=a?'var(--n-cyan)':'var(--n-line)';
          b.style.background=a?'linear-gradient(180deg,rgba(var(--n-cyan-rgb),.18) 0%,rgba(var(--n-cyan-rgb),.06) 100%)':'linear-gradient(180deg,#1c222c 0%,#14181f 100%)';
          b.style.color=a?'var(--n-cyan)':'var(--text2)';
          b.style.boxShadow=a?'inset 0 0 8px rgba(var(--n-cyan-rgb),.2), 0 0 6px rgba(var(--n-cyan-rgb),.2)':'var(--n-shadow-raised)';
        });
        scheduleRender();
      });
    });

    /* 16kt: both Remove keys carry their own onclick (_lpRemoveLocal), so the docked Advanced panel is wired too */

    // 2026-05-21 redesign: simple/advanced is now two separate popups,
    // entered from two different surfaces (chevron vs double-click).
    // The in-panel mode toggle was removed, so its handler is gone too.

    // Crop preview on load (advanced panel only)
    if(isAdv) updateCropPreview();
  }

  function positionPop(){
    const ph=pop.offsetHeight||480;
    const pw=pop.offsetWidth||300;
    const r=e.target.getBoundingClientRect();
    const safeTop=_topbarSafeTop();
    let lx=r.right+8, ly=r.top;
    if(lx+pw>window.innerWidth-8) lx=r.left-pw-8;
    if(lx<8) lx=8;
    if(ly+ph>window.innerHeight-8) ly=window.innerHeight-ph-8;
    if(ly<safeTop) ly=safeTop;
    pop.style.left=lx+'px';
    pop.style.top=ly+'px';
    _pmFit(pop);
  }

  // Expose an in-place mode switcher so the Simple/Advanced pill in the
  // header can toggle the panel without close-and-reopen. Keeps the same
  // popup element, same position, same draggable handle — just swaps
  // the body content for the other mode's section.
  pop._switchMode = function(toAdv){
    if(isAdv === !!toAdv) return;
    isAdv = !!toAdv;
    buildHTML();   // buildHTML() ends with wireEvents() — the extra call here doubled every listener (16fo)
    _pmFit(pop);
  };
  // 16fo: section copy/paste/reset re-render the body in place (same popup, same spot).
  pop._rebuild = function(){ buildHTML(); _pmFit(pop); };
  buildHTML();
  document.body.appendChild(pop);
  positionPop();
  pop.addEventListener('click',ev=>ev.stopPropagation());
  // Escape closes (Help promises it; the handler was missing) — panel-scoped
  // keydown + immediate panel focus so it works before any field is clicked.
  pop.addEventListener('keydown',ev=>{ if(ev.key==='Escape'){ ev.stopPropagation(); closeLayerPanel(); } });
  pop.tabIndex=-1; pop.style.outline='none'; pop.focus();
  makeDraggable(pop,pop.querySelector('div'));
  // 2026-05-21: removed auto-focus on the Width input. With the redesigned
  // simple panel (Custom Name first, then Content Type, then Size), the
  // Width field is no longer the entry point — auto-focusing it pulled
  // attention to the wrong control and gave the impression it was "highlighted"
  // when really it was just receiving focus. Let users click what they want.
}

// Live crop update from panel inputs
function lpCropChange(inp,pid,sid,n){
  if(typeof _lfxSnap!=='undefined'&&!_lfxSnap&&typeof _snapshot==='function') _lfxSnap=_snapshot();   /* round 3: one undo step per Mask edit, committed on change (_lfxCommit) */
  // 2026-05-22: input is now in pixels of the layer's source dimensions.
  // Convert to percentage before storing (the rest of the app still
  // works in % — clip-path render, etc.).
  const dim = inp.dataset.dim;
  const isVertical = (dim === 't' || dim === 'b');
  const dimSize = isVertical
    ? (parseInt(inp.dataset.layerH) || 1080)
    : (parseInt(inp.dataset.layerW) || 1920);
  const _oppPct = ((typeof getCrop==='function'?getCrop(pid,sid,n):null)||{})[({t:'b',b:'t',l:'r',r:'l'})[dim]]||0;
  const maxPx = Math.max(0, Math.floor(dimSize * Math.min(99, 99 - _oppPct) / 100));   /* round 3: was 49 % per side */
  const px = Math.max(0, Math.min(maxPx, parseInt(inp.value) || 0));
  inp.value = px;
  const pct = dimSize > 0 ? (px * 100 / dimSize) : 0;
  setCrop(pid, sid, n, {[dim]: pct});
  scheduleRender();
  if(fsPresetId) renderFullscreen();
  // Update preview box (still uses percentages)
  const pop = document.getElementById('layer-panel')||document.getElementById('fs-props');   // 16ie
  if(pop){
    const inner = pop.querySelector('#lp-crop-inner');
    if(inner){
      const cr = getCrop(pid, sid, n);
      inner.style.top    = (cr.t||0) + '%';
      inner.style.left   = (cr.l||0) + '%';
      inner.style.width  = (100 - (cr.l||0) - (cr.r||0)) + '%';
      inner.style.height = (100 - (cr.t||0) - (cr.b||0)) + '%';
    }
  }
}
function _lfxToggleSec(key){
  _lfxOpen[key]=!_lfxOpen[key];
  try{ localStorage.setItem('lb_lfx_open',JSON.stringify(_lfxOpen)); }catch(e){}
  const pop=document.getElementById('layer-panel')||document.getElementById('fs-props'); if(!pop) return;   // 16hu
  const acc=pop.querySelector('.lfx-acc[data-sec="'+key+'"]'); if(acc) acc.classList.toggle('open',_lfxOpen[key]);
  if(pop.id==='layer-panel') _pmFit(pop);   // 16fp: a section opening must not push the panel off the window
}
function _lfxAspectLock(btn){ _lfxLock=!_lfxLock; const c=_lfxPanelCtx();
  if(c){ const snap=_snapshot(); let changed=false;
    if(_lfxLock) changed=_fsSnapAspect(c.pid,c.sid,c.n);
    else if(c.n&&_lfxCropDims(c.pid,c.sid,c.n)&&(getLayerMedia(c.pid,c.sid,c.n).fit||'fit')==='fit'){ setLayerMedia(c.pid,c.sid,c.n,{fit:'stretch'}); changed=true; }   // unlock = stretch (Omar); Resize mode can still pick fit / fill / 1:1
    if(changed){ pushUndoFrom(snap); _lfxApply(); } }
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); if(c&&typeof c.pop._rebuild==='function') c.pop._rebuild(); else if(fsPresetId) renderFsPanel(true); }
function _lfxSnapNow(){ const c=_lfxPanelCtx(); if(!c) return; const snap=_snapshot(); if(_fsSnapAspect(c.pid,c.sid,c.n)){ pushUndoFrom(snap); _lfxApply(); } if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); if(typeof c.pop._rebuild==='function') c.pop._rebuild(); }
function _lfxGeoLive(inp){
  const c=_lfxPanelCtx(); if(!c) return; if(!_lfxSnap) _lfxFocus();
  const cur=_lfxGeo(c.pid,c.sid,c.n,c.sw,c.sh); const dim=inp.dataset.dim; const val=parseFloat(inp.value); if(!isFinite(val)) return;
  const cd=_lfxCropDims(c.pid,c.sid,c.n); const ar=cd?(cd.ch/cd.cw):_lfxEditAr(inp,cur);   /* 16kp-sfk: height per width, from the START of this edit */
  let x=cur.x,y=cur.y,w=cur.w,h=cur.h;
  if(dim==='x') x=Math.round(val)+_cbOrg(c.pid,c.sid,c.sw,c.sh).x; else if(dim==='y') y=Math.round(val)+_cbOrg(c.pid,c.sid,c.sw,c.sh).y;   /* 16lg-blend-fix (D6): typed from the combined screen's corner */
  else if(dim==='w'){ w=Math.round(val); if(_lfxLock) h=Math.round(w*ar); }
  else if(dim==='h'){ h=Math.round(val); if(_lfxLock) w=Math.round(h/ar); }
  else if(dim==='sh'&&cd){ w=Math.round(cd.cw*val/100); if(_lfxLock) h=Math.round(cd.ch*val/100); }
  else if(dim==='sv'&&cd){ h=Math.round(cd.ch*val/100); if(_lfxLock) w=Math.round(cd.cw*val/100); }
  else return;
  { const _cbM=_cbMaxF(c.pid,c.sid), _fw=Math.round(c.sw*_cbM.w), _fh=Math.round(c.sh*_cbM.h);   /* 16lg-blend (R5) */
    if(_lfxLock){ const f=_lfxFitLocked(w,h,ar,_fw,_fh); w=f.w; h=f.h; } else { w=Math.max(67,Math.min(_fw,w)); h=Math.max(67,Math.min(_fh,h)); } }
  { const _bd=_layerPosBounds(c.pid,c.sid,c.n,w/c.sw,h/c.sh);   /* 16kj: the same mask-aware limits a drag uses. 16js clamped X / Y at 0 here, so a masked layer parked past the edge jumped back to 0 on any Size edit and a negative X could not be typed */
    x=Math.max(Math.round(_bd.minX*c.sw),Math.min(Math.round(_bd.maxX*c.sw),x)); y=Math.max(Math.round(_bd.minY*c.sh),Math.min(Math.round(_bd.maxY*c.sh),y)); }
  setLayerSize(c.pid,c.sid,c.n,w/c.sw,h/c.sh,x/c.sw,y/c.sh);
  _lfxApply();   // Advanced: the canvas redraws, the panel guard keeps the input under the cursor
  _lfxRefreshGeo(c.pop,c.pid,c.sid,c.n); _lfxVizSync(c);
}
// canvas → panel: a corner or move drag on the preset updates the Position / Size rows, the visualizer and the size check
function _lfxMirror(pid,sid,n){ const c=_lfxPanelCtx(); if(!c||c.pid!==pid||c.sid!==sid||c.n!==n) return; _lfxRefreshGeo(c.pop,pid,sid,n); _lfxVizSync(c); }
function _lfxGeoCommit(){ _lfxCommit(); _lfxApply(); }
function _lfxGeoChange(inp){
  const c=_lfxPanelCtx(); if(!c) return;
  const cur=_lfxGeo(c.pid,c.sid,c.n,c.sw,c.sh);
  const dim=inp.dataset.dim, val=parseInt(inp.value);
  if(isNaN(val)){ inp.value=cur[dim]; return; }
  let x=cur.x, y=cur.y, w=cur.w, h=cur.h;
  const _cbM=_cbMaxF(c.pid,c.sid);   /* 16lg-blend (R5) */
  if(dim==='w'){ w=Math.max(67,Math.min(Math.round(c.sw*_cbM.w),val)); if(_lfxLock&&cur.w>0) h=Math.round(w*cur.h/cur.w); }
  else if(dim==='h'){ h=Math.max(67,Math.min(Math.round(c.sh*_cbM.h),val)); if(_lfxLock&&cur.h>0) w=Math.round(h*cur.w/cur.h); }
  else if(dim==='x') x=val; else y=val;
  const snap=_snapshot();
  setLayerSize(c.pid,c.sid,c.n,w/c.sw,h/c.sh,x/c.sw,y/c.sh);
  pushUndoFrom(snap);
  _lfxApply();
  _lfxRefreshGeo(c.pop,c.pid,c.sid,c.n);
}
function _lfxApply(){ scheduleRender(); if(fsPresetId) renderFullscreen(); }
function _lfxOpInput(el,kind){
  const c=_lfxPanelCtx(); if(!c) return;
  if(!_lfxSnap) _lfxSnap=_snapshot();
  const v=parseFloat(el.value); if(isNaN(v)) return;
  const op=kind==='pct'?Math.round(Math.max(0,Math.min(100,v))/100*256):Math.round(Math.max(0,Math.min(256,v)));
  setLayerFx(c.pid,c.sid,c.n,{op});
  c.pop.querySelectorAll('.lfx-op256').forEach(i=>{ if(i!==el) i.value=op; });
  c.pop.querySelectorAll('.lfx-oppct').forEach(i=>{ if(i!==el) i.value=Math.round(op/256*100); });
  _lfxApply();
}
function _lfxNumInput(el){
  const c=_lfxPanelCtx(); if(!c) return;
  if(!_lfxSnap) _lfxSnap=_snapshot();
  const v=parseInt(el.value); if(isNaN(v)) return;
  const lo=parseInt(el.min), hi=parseInt(el.max);
  const cv=Math.max(isNaN(lo)?-9999:lo,Math.min(isNaN(hi)?9999:hi,v));
  _lfxSetPath(c,el.dataset.path,cv);
  c.pop.querySelectorAll('.lfx-num[data-path="'+el.dataset.path+'"],.lfx-slide[data-path="'+el.dataset.path+'"]').forEach(function(o){ if(o!==el&&document.activeElement!==o) o.value=cv; });   // 16if: number ↔ fader
  _lfxApply();
}
function _lfxHexInput(el){
  const hex=String(el.value||'').trim().toLowerCase().replace(/^([0-9a-f]{6})$/,'#$1');
  if(!/^#[0-9a-f]{6}$/.test(hex)) return;
  const c=_lfxPanelCtx(); if(!c) return;
  if(!_lfxSnap) _lfxSnap=_snapshot();
  _lfxSetPath(c,el.dataset.path,hex);
  const sw=el.parentElement&&el.parentElement.querySelector('.lfx-swatch'); if(sw) sw.style.background=hex;
  _lfxApply();
}
// 16fq: the Edge / Shadow swatches open the app's own colour picker (#color-pop)
// in callback mode — same spectrum / hue / alpha / hex / swatches as everywhere
// else. The picker's A% drives the section's 0–256 opacity. Apply commits (one
// undo step, pushed by cpApply); Close leaves the values as they were.
function _lfxOpenColor(btn){
  const c=_lfxPanelCtx(); if(!c) return;
  const path=String(btn.dataset.path||''); const sec=path.split('.')[0];
  if(sec!=='edge'&&sec!=='shadow') return;
  const cur=getLayerFx(c.pid,c.sid,c.n)[sec];
  const pop=document.getElementById('color-pop'); if(!pop) return;
  cpSetFromHex(cur.color); _cpA=Math.max(0,Math.min(1,cur.op/256));
  colorPopTarget={lfx:true, onApply:function(hex,a){
    const c2=_lfxPanelCtx(); if(!c2) return;
    const op=Math.round(Math.max(0,Math.min(1,a))*256);
    setLayerFx(c2.pid,c2.sid,c2.n,{[sec]:{color:hex, op:op}});
    const sw=c2.pop.querySelector('.lfx-swatch[data-path="'+path+'"]'); if(sw) sw.style.background=hex;
    const hx=c2.pop.querySelector('.lfx-hex[data-path="'+path+'"]'); if(hx) hx.value=hex;
    const opI=c2.pop.querySelector('.lfx-num[data-path="'+sec+'.op"]'); if(opI) opI.value=op;
    _lfxApply();
  }};
  const hdr=document.getElementById('color-pop-header'); if(hdr) hdr.style.display='flex';
  const lbl=document.getElementById('cp-label'); if(lbl) lbl.textContent='Layer '+c.n+' \u00b7 '+(sec==='edge'?'Edge colour':'Shadow colour');
  const nameRow=document.getElementById('cp-name-row'); if(nameRow) nameRow.style.display='none';
  const applyBtn=document.getElementById('cp-apply'); const imgBtn=applyBtn&&applyBtn.previousElementSibling; if(imgBtn) imgBtn.style.display='none';
  pop.style.zIndex='650';                      // above the layer panel (600) so both stay usable
  pop.style.display='block';
  const pw=pop.offsetWidth||268, ph=pop.offsetHeight||440;
  const pr=c.pop.getBoundingClientRect(), br=btn.getBoundingClientRect();
  const safeT=(typeof _topbarSafeTop==='function')?_topbarSafeTop():8;
  let left=pr.right+8; if(left+pw>window.innerWidth-8) left=pr.left-pw-8; if(left<8) left=8;
  let top=br.top-8; if(top+ph>window.innerHeight-8) top=window.innerHeight-8-ph; if(top<safeT) top=safeT;
  pop.style.left=Math.round(left)+'px'; pop.style.top=Math.round(top)+'px';
  requestAnimationFrame(cpRefresh);
}
function _lfxTog(btn){
  const c=_lfxPanelCtx(); if(!c) return;
  const on=!btn.classList.contains('on');
  const snap=_snapshot();
  _lfxSetPath(c,btn.dataset.path,on);
  pushUndoFrom(snap);
  btn.classList.toggle('on',on); btn.textContent=on?'ON':'OFF'; btn.setAttribute('aria-pressed',on);
  const sub=btn.dataset.sub?c.pop.querySelector('.lfx-sub[data-sub="'+btn.dataset.sub+'"]'):null;
  if(sub) sub.classList.toggle('off',!on);
  _lfxApply();
}
// Header tools: copy / paste / reset for ONE section of the open layer.
function _lfxSecAction(action,key){
  const c=_lfxPanelCtx(); if(!c) return;
  const pid=c.pid, sid=c.sid, n=c.n, sw=c.sw, sh=c.sh, pop=c.pop;
  if(action==='copy'){
    if(key==='pos'||key==='size') _lfxClip[key]=_lfxGeo(pid,sid,n,sw,sh);
    else if(key==='crop') _lfxClip.crop=Object.assign({},getCrop(pid,sid,n));
    else { const fx=getLayerFx(pid,sid,n); _lfxClip[key]= key==='op'?{op:fx.op} : key==='border'?{edge:fx.edge} : key==='shadow'?{shadow:fx.shadow} : {flipH:fx.flipH,flipV:fx.flipV}; }
    _lfxFlash(pop,key,'Copied'); return;
  }
  const snap=_snapshot();
  if(action==='paste'){
    const cp=_lfxClip[key]; if(!cp){ _lfxFlash(pop,key,'Nothing copied'); return; }
    if(key==='pos'){ const g=_lfxGeo(pid,sid,n,sw,sh); setLayerSize(pid,sid,n,g.w/sw,g.h/sh,cp.x/sw,cp.y/sh); }
    else if(key==='size'){ const g=_lfxGeo(pid,sid,n,sw,sh); setLayerSize(pid,sid,n,cp.w/sw,cp.h/sh,g.x/sw,g.y/sh); }
    else if(key==='crop') setCrop(pid,sid,n,Object.assign({},cp));
    else setLayerFx(pid,sid,n,JSON.parse(JSON.stringify(cp)));
    pushUndoFrom(snap);
  } else if(action==='reset'){
    if(key==='pos'){ const g=_lfxGeo(pid,sid,n,sw,sh), _cbB=_cbBox(pid,sid); setLayerSize(pid,sid,n,g.w/sw,g.h/sh,((_cbB.x0+_cbB.x1)*sw-g.w)/2/sw,((_cbB.y0+_cbB.y1)*sh-g.h)/2/sh); pushUndoFrom(snap); }   /* 16js: centre, keep the size; 16lg-blend (R5): the centre of a combined screen */
    else if(key==='size'){ resetLayerPosition(pid,sid,n); _fsSnapAspect(pid,sid,n); }   // pushes its own undo step
    else if(key==='crop'){ setCrop(pid,sid,n,{t:0,b:0,l:0,r:0}); pushUndoFrom(snap); }
    else { const d=_lfxDefault(); setLayerFx(pid,sid,n, key==='op'?{op:d.op} : key==='border'?{edge:d.edge} : key==='shadow'?{shadow:d.shadow} : {flipH:false,flipV:false}); pushUndoFrom(snap); }
  } else return;
  _lfxApply();
  if(typeof pop._rebuild==='function') pop._rebuild();
}

function closeLayerPanel(){
  if(typeof _homeClearOpen==='function') _homeClearOpen();   // 16go
  const p=document.getElementById('layer-panel');
  if(p) p.remove();
  if(p&&colorPopTarget&&colorPopTarget.lfx&&typeof closeColorPop==='function') closeColorPop();   // 16fq; 16ie: only when a floating panel really closed (the Advanced panel keeps its picker)
  // Clear the mobile inline flag even if is-mobile flipped off mid-session —
  // a stranded true suppresses the desktop outside-click closers forever.
}

function applyLayerSize(pop,pid,sid,n){
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const w=parseInt(pop.querySelector('.lp-w').value);
  const h=parseInt(pop.querySelector('.lp-h').value);
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const wf=Math.max(67/sw,Math.min(1,w/sw));
  const hf=Math.max(67/sh,Math.min(1,h/sh));
  const lsz=getLayerSize(pid,sid,n);
  const xf=lsz&&lsz.xf!==undefined?lsz.xf:(1-wf)/2;
  const yf=lsz&&lsz.yf!==undefined?lsz.yf:(1-hf)/2;
  setLayerSize(pid,sid,n,wf,hf,xf,yf);
  scheduleRender();
  if(fsPresetId) renderFullscreen();
  pop.querySelector('.lp-w').value=Math.round(sw*wf);
  pop.querySelector('.lp-h').value=Math.round(sh*hf);
}





function lpCustom(pid,sid,n){
  closeLayerPanel();
  selLayer={pid,sid,n};
  // Open custom label modal wired to this layer
  pickerTarget={pid,sid,n};
  openCustomModal();
}





function openLayerEdit(e,pid,sid,n){
  e.stopPropagation();
  if(selLayer) updateLayerSelDOM(selLayer.pid,selLayer.sid,selLayer.n,false);
  selLayer=null;
  openLayerPanel(e,pid,sid,n,true);
}

function closeCustomModal(){
  document.getElementById('custom-modal').classList.remove('show');
  pickerTarget=null;
}

function confirmCustom(){
  const v=document.getElementById('custom-input').value.trim().slice(0,40);
  if(!v)return;
  if(_lbsSrcNameRefused(v)) return;   /* 16ls-onename: before the library takes it (the window stays open) */
  // Add to library if not already there
  if(!customLibrary.find(c=>c.l===v)&&!CONTENT.find(c=>c.l===v)){
    const c=CUSTOM_COLORS[customLibrary.length%CUSTOM_COLORS.length];
    customLibrary.push({l:v,c});
  }
  if(pickerTarget) setL(pickerTarget.pid,pickerTarget.sid,pickerTarget.n,v);
  scheduleRender();
  document.getElementById('custom-modal').classList.remove('show');
  pickerTarget=null;
}
/* 16lc-vpcards-fix2 (Omar, F1b): the × beside a typed name in the Layer panel's list asks first, in the window of the trash on a file's
   card (_fsRemoveMediaAsk) with the same words pattern. It lists the layers that use the name, exactly the ones deleteCustomLabel
   empties (every preset, every destination, every layer); a background or AUX box that shows the name keeps it (as today), so the
   window says so. Remove = deleteCustomLabel, unchanged (one Undo step); Cancel / Escape change nothing. */
function _lpNameRemoveAsk(label){
  const uses=[], keep=[];
  presets.forEach(p=>{ screens.forEach(s=>{
    const dn=(typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name;
    getLayerNums(p.id).forEach(n=>{ if(getL(p.id,s.id,n)===label) uses.push(p.code+' '+dn+' L'+n); });
    if(p.bgNames&&p.bgNames[s.id]===label) keep.push(p.code+' '+dn+' BG');
  }); if(p.dsmContent) Object.keys(p.dsmContent).forEach(did=>{ if(p.dsmContent[did]===label){ const d=dsms.find(x=>x.id===did); keep.push(p.code+' '+((d&&d.name)||'AUX')); } }); });
  const few=a=>a.slice(0,8).join(', ')+(a.length>8?' and '+(a.length-8)+' more':'');
  const msg='Remove “'+label+'” from the library?\n\n'
    +(uses.length?('It is used in '+uses.length+' place'+(uses.length===1?'':'s')+': '+few(uses)+'.\nThose will be emptied.'):(keep.length?'It is not on any layer.':'It is not used in any preset.'))
    +(keep.length?('\n'+(keep.length===1?'This background or AUX box keeps it: ':'These backgrounds and AUX boxes keep it: ')+few(keep)+'.'):'')
    +'\n\nUndo brings it back.';
  showConfirm({variant:'destructive',title:'Remove name',message:msg,confirmLabel:'Remove',cancelLabel:'Cancel',onConfirm:function(){ deleteCustomLabel(label); }});
}

function closePicker(){
  document.getElementById('picker').style.display='none';
  document.getElementById('ov').style.display='none';
  pickerTarget=null;
}
/* the dot of a row in Simple's lists: a file shows its cover */
function _lbvBg(ct,cc){ return (ct&&ct.kind&&ct.img)?('#000 url('+ct.img+') center/cover;width:18px'):cc; }
