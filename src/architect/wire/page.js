/* ═══ architect/wire/page.js ═══ Wire, what happens: opening and closing Wire, its bar, zoom, Fit, page tabs, panes, keys ═══ */
let _wireState = { activePreset: null, selectedNodes: new Set(), selectedEdgeKey: null };

// Snapshot the live editing arrays into the inactive-page store, then
// load the requested page's arrays into the live position. Selection
// state is cleared so wires from the old page can't leak into the new.
// 16iu: the last page is always a spare — once it holds anything, the next one appears (up to 25), the I/O Patch rule.
const _WIRE_ADV_MAX_PAGES = 25;

// Build the foreignObject HTML for a router instance. Read-only-display
// is false here — the inner inputs/selects ARE editable (typing names,
// changing matrix). The drag handler ignores mousedown on form fields.
/* o: { static:true } = (16lb-simple: the { hub:true } variant of 16fb, the old Simple switcher's blank name box, is gone with it) */
// cells print as text instead of inputs (rows are auto-filled, not edited).
// 16jx (Omar): the router as a video hub. Left half = inputs (# · Source · ID), right half = outputs (Destination · ID · #),
// and the numbered keys in the middle are the matrix panel: press an output key (it flashes slowly), then an input key,
// and the route lands (or press the input first, either order works). Press the same key again to cancel; press the
// lit input of an armed output to clear that route. One input can feed many outputs; an output has exactly one input.
// The route is stored as outputs[o].assignedInput = i, so the routed input's name and ID follow through the output.
var _wireRtArmed = null;   // { rid, side:'in'|'out', i } while a key is waiting for its partner (transient, not saved)
// 16ju (Omar): trackpad pinch (Chromium delivers it as wheel + ctrlKey) and Ctrl / Cmd + wheel zoom the diagram about the
// cursor in Simple and Advanced, like a CAD canvas. Plain two-finger scroll still pans. One redraw per frame.
var _wirePinchPend = null, _wirePinchRaf = null;
// ── 3-layer scaffolding (2026-06-22): one redraw path + controller seam ──
// _wireRefreshIfOpen mirrors _sysRefreshIfOpen so scheduleRender can resync
// whichever overlay is open. scheduleRender() is the single rAF-batched redraw;
// it CALLS scheduleRender() (which already chains dirty+autosave+conditional fullscreen)
// and then refreshes the open overlay. actions.* is the controller namespace.
function _wireRefreshIfOpen(){
  var _wo=document.getElementById('wire-overlay');
  if(_wo && _wo.style.display==='flex' && typeof _wireRender==='function') _wireRender();
}

function openWireMode(){
  const ov = document.getElementById('wire-overlay');
  if(!ov) return;
  // Close peer overlays so the three Tools buttons act as proper tabs.
  if(typeof closeSystem === 'function') closeSystem();
  if(typeof fsPresetId!=='undefined'&&fsPresetId!==null&&typeof closeFullscreen==='function') closeFullscreen();   // 16ht
  _wireState = { activePreset: null, selectedNodes: new Set(), selectedEdgeKey: null };
  ov.style.display = 'flex';
  document.body.classList.add('wire-open');   /* windows opened from the toolbar stack above the Wire page */
  _topbarSetActiveView('wire');
  _wireApplyPanelCollapse();
  _wireApplyRightPanes();
  _wireApplyTool();
  _wireRender();
  // Land on the diagram, not the empty top-left. Center the scroll
  // wrapper on the SVG's middle after the layout has settled.
  requestAnimationFrame(function(){ if(!_lbtFitWire()) _wireScrollToContentCenter(); });   /* 16lt-wirefit: the desktop opens Wire fitted */
  document.addEventListener('keydown', _wireEscClose);
}

// ── Tool palette (Wire Mode) — Select (default) vs Hand (pan). Hand
// tool turns mouse-drag on the canvas into a scroll-pan. Useful when
// the diagram is bigger than the viewport at low zoom. Press SPACE to
// temporarily switch to Hand without leaving Select.
function _wireSetTool(tool){
  if(!wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  if(tool !== 'select' && tool !== 'hand' && tool !== 'align') tool = 'select';   // 16en: align mode; 'return' retired
  wireSettings.tool = tool;
  _wireApplyTool();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
}

// Side-panel collapse — wire one of these into wireSettings.panelCollapse
// per side so each panel remembers its state across reloads.
function _wireTogglePanelCollapse(side){
  if(!wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  if(!wireSettings.panelCollapse) wireSettings.panelCollapse = { left: false, right: false };
  wireSettings.panelCollapse[side] = !wireSettings.panelCollapse[side];
  _wireApplyPanelCollapse();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
}
function _wireToggleRightPane(name){
  const rp = _wireRightPanes();
  if(!(name in rp)) return;
  if(wireSettings.panelCollapse && wireSettings.panelCollapse.right) return;
  rp[name] = !rp[name];
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireApplyRightPanes();
}
function _wireApplyRightPanes(){
  const body = document.querySelector('#wire-panel-right .wire-panel-body');
  if(!body) return;
  const rp = _wireRightPanes();
  ['presets','details','info'].forEach(k => {
    body.classList.toggle('rp-' + k + '-off', !rp[k]);
    const h = body.querySelector('.wire-rpane-hdr[data-rpane="' + k + '"]');
    if(h){ h.classList.toggle('collapsed', !rp[k]); h.setAttribute('aria-expanded', rp[k] ? 'true' : 'false'); }
  });
}
function _wireEscClose(e){
  // Delete / Backspace removes the selected source instances or the
  // selected wire in Advanced view. Skip when focus is in a text field.
  if(e.key === 'Delete' || e.key === 'Backspace'){
    const tag = (e.target && e.target.tagName) || '';
    const isField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    const isAdv   = wireSettings && wireSettings.wireView === 'advanced';
    if(!isField && isAdv && _wireState.selectedEdgeKey && _wireState.selectedEdgeKey.indexOf('adv:') === 0){
      // Delete the selected Advanced wire.
      e.preventDefault();
      _wireAdvDeleteWire(_wireState.selectedEdgeKey.slice(4));
      _wireState.selectedEdgeKey = null;
      return;
    }
    if(!isField && isAdv && _wireState.selectedNodes.size > 0){
      e.preventDefault();
      _wireAdvDeleteSelected();
      return;
    }
    if(!isField && !isAdv && _slbDeleteKey()){ e.preventDefault(); return; }   /* 16lb-simple (5) (6): a cable, or tiles, off the Simple drawing */
  }
  if(e.key !== 'Escape') return;
  if(typeof _wireEscPopups === 'function' && _wireEscPopups()){ e.stopPropagation(); return; }
  if(_wireEscGuard(e)) return;   /* a window, a menu or a text field above the Wire page takes Esc first */
  // Cascade: clear edge selection → clear node selection → clear preset filter → close mode.
  if(_wireState.selectedEdgeKey){ _wireState.selectedEdgeKey = null; _wireRender(); return; }
  if(_wireState.selectedNodes.size > 0){ _wireState.selectedNodes.clear(); _wireRender(); return; }
  if(_wireState.activePreset !== null){ _wireState.activePreset = null; _wireRender(); return; }
  closeWireMode();
}
function _wireRender(){
  if(typeof _iogAfterWire==='function') _iogAfterWire();   /* 16ky-iogrid: a card edit made on the I/O Patch grid (thumbnail, colour) redraws the grid too */
  if(typeof _lbcAfterWire==='function') _lbcAfterWire();   /* 16lc-vpcards: and one made on a Video Presets > Advanced card redraws its panel */
  _wireBindPinch();   // 16ju
  if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();   /* wire-advanced click-through 2026-09-21 */
  const dia = document.getElementById('wire-diagram');
  const sources = document.getElementById('wire-sources-panel');
  const plist = document.getElementById('wire-preset-list');
  const details = document.getElementById('wire-details');
  const tabs = document.getElementById('wire-tabs');
  const pageTabs = document.getElementById('wire-page-tabs');
  const headers = document.getElementById('wire-headers');
  const styleBar = document.getElementById('wire-io-float'); _wireIoFloatWatch();   /* 16ks: the floating I/O Tools holder (the bottom strip is gone) */
  if(typeof wireSettings === 'object' && wireSettings && wireSettings.wireStyle !== 'orthogonal') wireSettings.wireStyle = 'orthogonal';   // 16jg (Omar): cables are always orthogonal; a cable only curves while it is being moved
  if(dia) _wireRenderDiagram(dia);
  if(sources) _wireRenderSourcesPanel(sources);
  if(plist) _wireRenderPresetList(plist);
  if(details) _wireRenderDetails(details);
  _wireSyncTitleBlock();
  _wireDirtyAfterEdit();
  _wireApplyRightPanes();   // 16ef: re-sync after load/undo swaps wireSettings
  if(typeof _wireAlignPanelSync === 'function') _wireAlignPanelSync();   // 16en: selection count / enablement
  if(tabs) _wireRenderTabs(tabs);
  if(pageTabs) _wireRenderPageTabs(pageTabs);
  // 16gh: the SOURCES / DESTINATIONS / AUX-DSM band is gone — the left panel carries the colours + counts, Details carries the lane key
  if(styleBar) _wireRenderStyleBar(styleBar);          // desktop (bottom)
  _lbtGridPin();   /* 16lt-wiregrid */
  var _eh = document.getElementById('wire-empty-hint');
  if(_eh){
    var _adv = wireSettings && wireSettings.wireView === 'advanced';
    var _empty = _adv && wireAdvanced && (((wireAdvanced.sources||[]).length + (wireAdvanced.dests||[]).length + (wireAdvanced.dsms||[]).length + (wireAdvanced.routers||[]).length) === 0);
    _eh.style.display = _empty ? 'block' : 'none';
  }
}
function _wireCopyPage(pid){
  _wireAdvHelpers();
  const ps = wireAdvanced._pages; const src = ps.find(p => p.id === pid); const data = _wireAdvPageData(pid);
  if(!src || !data || !_wireAdvPageUsed(pid)) return;   // nothing on an empty page to copy
  let tgt = ps[ps.length - 1];
  if(!tgt || _wireAdvPageUsed(tgt.id)){
    if(ps.length >= _WIRE_ADV_MAX_PAGES){ if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Page limit', message: 'Advanced holds ' + _WIRE_ADV_MAX_PAGES + ' pages. Close one to copy another.' }); return; }
    tgt = null;
  }
  if(typeof pushUndo === 'function') pushUndo();
  if(!tgt){ tgt = { id: _wireAdvNextPageId(), name: 'Page ' + (ps.length + 1) }; ps.push(tgt); }
  const pick = k => JSON.parse(JSON.stringify(Array.isArray(data[k]) ? data[k] : []));
  wireAdvanced._pageData[tgt.id] = { sources: pick('sources'), dests: pick('dests'), dsms: pick('dsms'), wires: pick('wires'), routers: pick('routers'), devices: pick('devices') };   /* 28a: the custom library is the show's, a page copy does not duplicate it */
  tgt.name = ((src.name || 'Page') + ' copy').slice(0, 32); delete tgt.seed; delete tgt.seedAsked;
  if(typeof _markDirty === 'function') _markDirty();
  _wireSwitchPage(tgt.id);   // stashes the current page, loads the copy, autosaves, renders
  _wireAdvEnsurePages(); _wireRender();
}
function _wireClosePage(pid){
  _wireAdvHelpers();
  const ps = wireAdvanced._pages; const idx = ps.findIndex(p => p.id === pid); if(idx < 0) return;
  const p = ps[idx];
  /* 16ks: the x on an empty spare page that would be made again at once only opens the tab in front (no data touched, no undo step) */
  { const _see = function(x){ return { name: x.name || '', used: _wireAdvPageUsed(x.id), seed: x.seed || '', asked: x.seedAsked || '' }; };   /* 28a: the custom library is the show's, it never makes a page used */
    if(_lbCloseChangesNothing(ps.map(_see), idx, _WIRE_ADV_MAX_PAGES, function(n){ return { name: 'Page ' + n, used: false, seed: '', asked: '' }; })){
      if(wireAdvanced._activePageId === pid){ const nb = ps[idx - 1] || ps[idx + 1]; if(nb) _wireSwitchPage(nb.id); }
      return;
    } }
  const doClose = function(){
    if(typeof pushUndo === 'function') pushUndo();
    if(wireAdvanced._activePageId === pid){ const nb = ps[idx - 1] || ps[idx + 1]; if(nb) _wireSwitchPage(nb.id); }
    if(wireAdvanced._pageData) delete wireAdvanced._pageData[pid];
    const at = ps.findIndex(x => x.id === pid); if(at >= 0) ps.splice(at, 1);
    ps.forEach((x, i) => { if(/^page\s*\d+$/i.test(x.name || '')) x.name = 'Page ' + (i + 1); });
    _wireAdvEnsurePages();
    if(typeof _markDirty === 'function') _markDirty();
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
    _wireRender();
  };
  if(_wireAdvPageUsed(pid) && typeof showConfirm === 'function'){
    showConfirm({ variant: 'warning', title: 'Close ' + (p.name || 'this page') + '?', message: 'Everything on this page is deleted: its tiles, routers and wires. Undo brings it back.', confirmLabel: 'Close page', cancelLabel: 'Keep it', onConfirm: doClose });
  } else doClose();
}
function _wireAdvOfferResync(){
  _wireAdvHelpers();
  const p0 = wireAdvanced._pages[0]; if(!p0 || !p0.seed) return;
  const now = _wireSimpleFingerprint();
  if(now === p0.seed || now === p0.seedAsked) return;
  _lbNotAChange(function(){ p0.seedAsked = now; });   /* ask once per change */
  if(typeof showConfirm !== 'function') return;
  showConfirm({ variant: 'warning', title: 'Simple changed since Page 1 was built',
    message: 'The Simple drawing changed: its sources, destinations, AUX or cables. Rebuild ' + (p0.name || 'Page 1') + ' from Simple? This replaces everything on that page \u2014 the tiles, routers and wires you added there. Undo brings it back.',
    confirmLabel: 'Rebuild from Simple', cancelLabel: 'Keep my page',
    onConfirm: function(){
      if(typeof pushUndo === 'function') pushUndo();
      if(wireAdvanced._activePageId !== p0.id) _wireSwitchPage(p0.id);
      wireAdvanced.sources = []; wireAdvanced.dests = []; wireAdvanced.dsms = []; wireAdvanced.routers = []; wireAdvanced.devices = []; wireAdvanced.wires = [];
      _wireAdvSeedFromSimple(true);
      _wireRender();
      requestAnimationFrame(function(){ if(typeof _wireZoomFit === 'function') _wireZoomFit(); });
    } });
}

// Switch the named page into inline-edit mode. Renders an <input> in
// place of the tab label; commit on Enter/blur, cancel on Escape.
function _wireBeginRenamePage(pid){
  _wireAdvHelpers();
  if(!_wireState) _wireState = { activePreset: null, selectedNodes: new Set(), selectedEdgeKey: null };
  _wireState.editingPageId = pid;
  _wireRender();
  // Focus the input once it's in the DOM.
  setTimeout(() => {
    const inp = document.getElementById('wire-page-rename-input');
    if(inp){ inp.focus(); inp.select(); }
  }, 0);
}

function _wireCommitRenamePage(pid, newName){
  _wireAdvHelpers();
  if(!_wireState || _wireState.editingPageId !== pid) return;   /* the redraw below blurs the box and lands here a second time */
  _wireState.editingPageId = null;
  const page = wireAdvanced._pages.find(p => p.id === pid);
  if(page){
    const trimmed = (newName || '').trim().slice(0, 32);
    if(trimmed && trimmed !== page.name){ if(typeof pushUndo === 'function') pushUndo(); page.name = trimmed; }
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}

function _wireCancelRenamePage(){
  if(_wireState) _wireState.editingPageId = null;
  _wireRender();
}

function _wireRenameKeydown(ev, pid){
  if(ev.key === 'Enter'){ ev.preventDefault(); _wireCommitRenamePage(pid, ev.target.value); }
  else if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); _wireCancelRenamePage(); }
}
function _cmMvPaneToggle(){
  if(!wireSettings) return; if(!wireSettings.panes) wireSettings.panes={ src:true, dst:true, aux:true };
  if(wireSettings.panelCollapse&&wireSettings.panelCollapse.left) return;
  wireSettings.panes.mv=(wireSettings.panes.mv===false);
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  _wireRender();
}

/* ── wire-advanced click-through 2026-09-21: helpers ─────────────────────────────────────────────── */
/* Escape closes the thing on top first. Returns true when it closed something (Wire then stays open). */
function _wireEscPopups(){
  try{ if(typeof _sysActiveMenu !== 'undefined' && _sysActiveMenu){ _sysCloseMenu(); return true; } }catch(e){}
  try{ if(typeof _activeSharedResMenu !== 'undefined' && _activeSharedResMenu){ closeSharedResPicker(); return true; } }catch(e){}
  const ex = document.getElementById('wire-export-modal');
  if(ex && ex.style.display && ex.style.display !== 'none'){ closeWireExportModal(); return true; }
  if(typeof _wireRtArmed !== 'undefined' && _wireRtArmed){ _wireRtArmed = null; _wireRender(); return true; }
  return false;
}

function _wireRenderTabs(container){
  if(typeof wireSettings !== 'object' || !wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  const view = wireSettings.wireView || 'simple';
  function pillStyle(active){
    return 'padding:8px 22px;font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;border-radius:8px;cursor:pointer;font-family:inherit;border:1px solid ' + (active ? 'var(--n-cyan)' : 'var(--n-line)') + ';background:' + (active ? 'rgba(var(--n-cyan-rgb),0.1)' : 'var(--n-track)') + ';color:' + (active ? 'var(--n-cyan)' : 'var(--text2)') + ';box-shadow:' + (active ? '0 0 10px rgba(var(--n-cyan-rgb),.22), inset 0 0 6px rgba(var(--n-cyan-rgb),.12)' : 'none') + ';transition:all .15s';
  }
  container.innerHTML = '<span class="lb-seg" data-seg="wire-view">'
    + '<button onclick="_wireSwitchToSimple()" class="lb-seg-btn' + (view === 'simple' ? ' on' : '') + '" title="Simple, auto-wired from preset data">Simple</button>'
    + '<button onclick="_wireSwitchToAdvanced()" class="lb-seg-btn' + (view === 'advanced' ? ' on' : '') + '" title="Advanced, free-form wire builder">Advanced</button>'
    + '</span>';
}

function _wireSwitchToSimple(){
  if((wireSettings && wireSettings.wireView) === 'simple') return;
  _wireSetSetting('wireView', 'simple');
  requestAnimationFrame(_lbtFitWire);   /* 16lt-wirefit */
}

function _wireSwitchToAdvanced(){
  if((wireSettings && wireSettings.wireView) === 'advanced') return;
  // First-time switch: warn that Advanced is standalone (no sync with
  // preset data). Subsequent switches go straight in.
  const firstTime = !wireAdvanced || ((wireAdvanced.sources||[]).length === 0 && (wireAdvanced.wires||[]).length === 0);
  const doSwitch = () => {
    _wireState.selectedNodes.clear();
    _lbNotAChange(function(){
    _wireAdvSeedFromSimple();   /* 16iu: page 1 = the show */
    _wireSetSetting('wireView', 'advanced');
    });
    requestAnimationFrame(function(){ if(typeof _wireZoomFit === 'function') _wireZoomFit(); });
    setTimeout(_wireAdvOfferResync, 350);   // 16iv: Simple changed since page 1 was built? offer a rebuild (asks first)
  };
  if(firstTime && typeof showConfirm === 'function'){
    showConfirm({
      variant: 'info',
      title: 'Advanced Wire Builder',
      message: 'Page 1 opens as this show: a copy of the Simple drawing under the show name, ready to customise. Advanced is a free-form wire builder. Drag sources, destinations, and AUX/DSM from the left panel onto the canvas, and add routers, switchers, converters or network switches from I/O Tools, then draw wires by dragging from the connector dots on a tile\'s edge.\n\nWhat you draw here stays here: tiles, cables and pages never change layers, presets or DSM content. One thing does write back to the show: the rename pencil on a tile renames that source, destination or AUX everywhere. Use Advanced when you want a hand-drawn, comprehensive wiring diagram of your own.\n\nSwitch to Advanced now?',
      confirmLabel: 'Switch to Advanced',
      cancelLabel: 'Stay in Simple',
      onConfirm: doSwitch
    });
  } else {
    doSwitch();
  }
}

// Zoom controls — apply by scaling the rendered SVG's width/height
// (the viewBox stays the same so coordinates / drag math don't shift).
function _wireGetZoom(){
  if(!wireSettings) return 1;
  const z = parseFloat(wireSettings.zoom);
  return (isFinite(z) && z > 0) ? Math.max(0.1, Math.min(3, z)) : 1;   /* 16lb-simple: the zoom floor is 10 % (Fit shows a whole Simple drawing) */
}
function _wireBindPinch(){
  const sc = document.getElementById('wire-diagram-scroll'); if(!sc || sc._lbPinch) return; sc._lbPinch = true;
  sc.addEventListener('wheel', function(e){
    if(!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const svg = sc.querySelector('svg'); if(!svg) return;
    const r = svg.getBoundingClientRect();
    const dy = (e.deltaMode === 1) ? e.deltaY * 16 : (e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY);
    const painted = _wireGetZoom();                       // the zoom the svg is drawn at right now
    const z0 = _wirePinchPend ? _wirePinchPend.z : painted;
    const z = Math.max(0.1, Math.min(3, z0 * Math.exp(-dy * 0.01)));   /* 16lb-simple: the zoom floor is 10 % (Fit shows a whole Simple drawing) */
    _wirePinchPend = { z: z, ux: (e.clientX - r.left) / painted, uy: (e.clientY - r.top) / painted, cx: e.clientX, cy: e.clientY };
    if(!_wirePinchRaf) _wirePinchRaf = requestAnimationFrame(function(){
      _wirePinchRaf = null; const p = _wirePinchPend; _wirePinchPend = null; if(!p) return;
      _wireSetZoom(p.z);
      const svg2 = sc.querySelector('svg'); if(!svg2) return;
      const r2 = svg2.getBoundingClientRect();
      sc.scrollLeft += (r2.left + p.ux * p.z) - p.cx;   // keep the point under the cursor where it was
      sc.scrollTop  += (r2.top  + p.uy * p.z) - p.cy;
    });
  }, { passive: false });
}
function _wireSetZoom(z){
  if(!wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  const clamped = Math.max(0.1, Math.min(3, parseFloat(z) || 1));   /* 16lb-simple: the zoom floor is 10 % (Fit shows a whole Simple drawing) */
  wireSettings.zoom = clamped;
  _wireUpdateZoomReadout();
  _wireRender();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
}
function _wireZoomBy(delta){
  // Snap to nearest 5% so repeated clicks land on clean percentages
  // (100→90→80…) regardless of the prior fractional zoom value.
  const next = _wireGetZoom() + (parseFloat(delta) || 0);
  _wireSetZoom(Math.max(0.1, Math.round(next * 20) / 20));   /* 16ld-fix (A1, attacker 2026-09-30: the - button at 10 % gave 0, which _wireSetZoom reads as 100 %): never under the 10 % floor */
  // 2026-06-15: re-center on the content after every zoom step so the diagram
  // stays in the middle of the visible gap instead of jumping to the top-left
  // (same centering Fit/Reset use — accounts for the overlay panels).
  if(typeof _wireScrollToContentCenter === 'function') setTimeout(_wireScrollToContentCenter, 0);
}
function _wireZoomReset(){ _wireSetZoom(1); if(typeof _wireScrollToContentCenter === 'function') setTimeout(_wireScrollToContentCenter, 0); }
function _wireZoomFit(newId){
  // Pick a zoom that fits the CONTENT bbox (not the padded canvas) into
  // the diagram scroll container. The renderer writes content dimensions
  // to data-content-w / data-content-h so we ignore the infinite padding.
  const container = document.getElementById('wire-diagram');
  const scroller = container ? container.parentElement : null;
  if(!container || !scroller) return;
  const svgEl = container.querySelector('svg');
  if(!svgEl) return;
  const contentW = parseFloat(svgEl.getAttribute('data-content-w')) || svgEl.viewBox.baseVal.width;
  const contentH = parseFloat(svgEl.getAttribute('data-content-h')) || svgEl.viewBox.baseVal.height;
  const padPx = 40;
  // The panels overlay the canvas edges — inset by #wire-diagram's left/
  // right padding so we fit the diagram into the VISIBLE gap, not behind
  // a panel.
  const _cs = (typeof getComputedStyle === 'function') ? getComputedStyle(container) : null;
  const insL = _cs ? (parseFloat(_cs.paddingLeft)  || 0) : 0;
  const insR = _cs ? (parseFloat(_cs.paddingRight) || 0) : 0;
  const availW = Math.max(120, scroller.clientWidth  - insL - insR - padPx);
  const availH = Math.max(120, scroller.clientHeight - padPx - _wireIoFloatReserve());   /* 16ks-fix: the floating I/O Tools button keeps its band at the bottom */
  if(contentW <= 0 || contentH <= 0) return;
  // Fit zooms DOWN to fit, never UP — capping at 1.0 keeps the diagram
  // crisp (1:1 source resolution) when the content already fits, and
  // makes the minus-button steps land on round percentages (100 → 90 →
  // 80…) instead of weird decimals like 119 → 109 → 99. Snapped to 5%
  // so the readout reads cleanly.
  let zFit = Math.min(availW / contentW, availH / contentH);
  zFit = Math.min(zFit, 1);
  const _zx = zFit; zFit = Math.max(0.1, Math.round(zFit * 20) / 20);   /* 16lb-simple: down to 10 %, and never rounded UP past what fits (a cut edge) */
  if(zFit > _zx && (contentW * zFit > availW + padPx || contentH * zFit > availH + padPx)) zFit = Math.max(0.1, Math.floor(_zx * 100) / 100);   /* the largest whole percent that fits */
  _wireSetZoom(zFit);
  // Center the scroll on the content. Since the renderer pads the
  // viewBox equally on all four sides (so the diagram sits in the
  // middle of the workspace), the SVG's center IS the content's center
  // — just split the overflow evenly so the content lands in view.
  setTimeout(function(){ _wireScrollToContentCenter(); _wireIoFloatClearBottom(); if(typeof newId === 'string' && newId) _wireIoFloatClearTile(newId); }, 0);   /* 16ks-fix: a tile that was just dropped ends up clear of I/O Tools */
}

// Toggle a left-panel pane (sources / dests / aux). Persists in
// wireSettings.panes so the same expand/collapse state survives reload.
function _wireTogglePane(name){
  if(!wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  if(!wireSettings.panes) wireSettings.panes = { src: true, dst: true, aux: true };
  // Defense in depth: if the left panel is collapsed, the section
  // header isn't a meaningful click target (only the inline-toggle
  // matters). Bail so the section state can't silently flip and leave
  // the user with hidden cards after re-expanding.
  if(wireSettings.panelCollapse && wireSettings.panelCollapse.left) return;
  wireSettings.panes[name] = !wireSettings.panes[name];
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}
