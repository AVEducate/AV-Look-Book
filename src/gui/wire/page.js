/* ═══ gui/wire/page.js ═══ Wire, what is drawn: opening and closing Wire, its bar, zoom, Fit, page tabs, panes, keys ═══ */
/* where the focus went when the box was left (Tab, or a click into another box): its place among the focusable things of
   its Wire panel, counted with the box in it (the redraw puts the button back in the box's place, so the count holds) */
var _WIRE_FOCUSABLE='input,button,select,textarea,a[href],[tabindex]';
/* click-through, Wire Simple: Esc belongs to whatever is open ABOVE the Wire page. The state is read in the capture
   phase, before any other Esc handler can close that window, so the order handlers were added in does not matter. */
var _wireEscTopSeen = false;
function _wireFocusSpot(next,box){
  if(!next||!next.closest||next===box) return null;
  const root=next.closest('#wire-sources-panel,#wire-diagram,#wire-details,#wire-panel-right'); if(!root||!root.id) return null;
  const i=Array.prototype.indexOf.call(root.querySelectorAll(_WIRE_FOCUSABLE),next); return i<0?null:{root:root.id,i:i};
}
function _wireRefocusSpot(spot,byKey){
  if(!spot) return;
  const a=document.activeElement; if(a&&a!==document.body&&a.isConnected) return;
  const r=document.getElementById(spot.root); const t=r?r.querySelectorAll(_WIRE_FOCUSABLE)[spot.i]:null; if(!t) return;
  try{ t.focus({preventScroll:true}); if(/^(INPUT|TEXTAREA)$/.test(t.tagName)&&/^(text|search|)$/.test(t.getAttribute('type')||'')){ if(byKey) t.select(); else { const n=String(t.value||'').length; t.setSelectionRange(n,n); } } }catch(e){}
}
/* 16lt-wirefit (Omar 2026-10-30: "every time i go to it, its blow out and i need to hit fit to see all the I.O ... when i go to wire all
   the information ... should already fit. i should not see a massive blow up in wire"): opening Wire, switching to Simple and picking a
   page tab do what FIT does (_wireZoomFit: never above 100 %, centred). Only while Wire shows (a hidden page measures nothing, and Fit
   would then pick the 10 % floor); the zoom is a view setting (not an edit, no Undo step). Desktop only: the phone fits on its own. */
function _lbtFitWire(){
  if(typeof _wireZoomFit!=='function') return false;
  const sc=document.getElementById('wire-diagram-scroll');
  if(!document.body.classList.contains('wire-open')||!sc||sc.clientWidth<200||sc.clientHeight<120) return false;
  _wireZoomFit(); return true;
}

// Center the scroll wrapper on the SVG's middle (which is where the
// content sits with the symmetric padding). Used on open and after Fit /
// Reset Layout so the user always lands on the diagram.
function _wireScrollToContentCenter(){
  const scroll = document.getElementById('wire-diagram-scroll');
  if(!scroll) return;
  const svg = scroll.querySelector('svg');
  if(!svg) return;
  const svgW = svg.clientWidth  || parseFloat(svg.getAttribute('width'))  || 0;
  const svgH = svg.clientHeight || parseFloat(svg.getAttribute('height')) || 0;
  // Centre the diagram in the VISIBLE gap between the overlay panels
  // (#wire-diagram is padded by the panel widths), not the full scroller.
  const inner = document.getElementById('wire-diagram');
  let insL = 0, insR = 0;
  if(inner && typeof getComputedStyle === 'function'){
    const cs = getComputedStyle(inner);
    insL = parseFloat(cs.paddingLeft)  || 0;
    insR = parseFloat(cs.paddingRight) || 0;
  }
  const gapW = scroll.clientWidth - insL - insR;
  scroll.scrollLeft = Math.max(0, (svgW - gapW) / 2);
  scroll.scrollTop  = Math.max(0, (svgH - (scroll.clientHeight - _wireIoFloatReserve())) / 2);   /* 16ks-fix: centred in the space above the floating I/O Tools button */
}

function _wireApplyTool(){
  const tool = (wireSettings && wireSettings.tool) || 'select';
  const sel = document.getElementById('wire-tool-select');
  const hand = document.getElementById('wire-tool-hand');
  const scroll = document.getElementById('wire-diagram-scroll');
  if(sel) sel.classList.toggle('wire-tool-active', tool === 'select');
  if(hand) hand.classList.toggle('wire-tool-active', tool === 'hand');
  const al = document.getElementById('wire-tool-align');   // 16en
  if(al) al.classList.toggle('wire-tool-active', tool === 'align');
  if(typeof _wireAlignPanelSync === 'function') _wireAlignPanelSync();
  if(scroll){
    scroll.classList.toggle('wire-tool-hand-on', tool === 'hand');
    // Bind / unbind the pan handler. Idempotent — we keep one reference
    // on the element so re-applying doesn't stack listeners. CRITICAL:
    // use capture phase so we fire BEFORE the SVG marquee / node-drag /
    // wire-mousedown handlers (all of which call stopPropagation, which
    // would otherwise block the wrapper from ever seeing the event).
    if(tool === 'hand'){
      if(!scroll._wireHandPanBound){
        scroll.addEventListener('mousedown', _wireHandPanStart, true);
        scroll._wireHandPanBound = true;
      }
    } else if(scroll._wireHandPanBound){
      scroll.removeEventListener('mousedown', _wireHandPanStart, true);
      scroll._wireHandPanBound = false;
    }
  }
}

// Mousedown → start pan. Track delta from start; convert to scroll
// position on the wrapper. Eats the event so the canvas's own click
// handlers (node selection, marquee, etc.) don't fire while panning.
function _wireHandPanStart(ev){
  if(ev.button !== 0) return;
  // Ignore drags that begin on the tool palette itself — those are
  // button clicks, not pan starts.
  if(ev.target && ev.target.closest && ev.target.closest('#wire-tool-palette')) return;
  const scroll = ev.currentTarget;
  const startX = ev.clientX;
  const startY = ev.clientY;
  const startScrollL = scroll.scrollLeft;
  const startScrollT = scroll.scrollTop;
  scroll.classList.add('wire-tool-hand-grabbing');
  ev.preventDefault();
  ev.stopPropagation();
  function mv(e){
    scroll.scrollLeft = startScrollL - (e.clientX - startX);
    scroll.scrollTop  = startScrollT - (e.clientY - startY);
  }
  function up(){
    scroll.classList.remove('wire-tool-hand-grabbing');
    window.removeEventListener('mousemove', mv);
    window.removeEventListener('mouseup', up);
  }
  window.addEventListener('mousemove', mv);
  window.addEventListener('mouseup', up);
}
function _wireApplyPanelCollapse(){
  const state = (wireSettings && wireSettings.panelCollapse) || { left: false, right: false };
  const L = document.getElementById('wire-panel-left');
  const R = document.getElementById('wire-panel-right');
  if(L) L.classList.toggle('wire-panel-collapsed', !!state.left);
  if(R) R.classList.toggle('wire-panel-collapsed', !!state.right);
  // Flip the chevron / fade the "open" half of each toolbar icon so the
  // button visually reflects whether the panel is currently open.
  const Lbtn = document.getElementById('wire-panel-toggle-left-btn');
  const Rbtn = document.getElementById('wire-panel-toggle-right-btn');
  if(Lbtn) Lbtn.classList.toggle('panel-collapsed-state', !!state.left);
  if(Rbtn) Rbtn.classList.toggle('panel-collapsed-state', !!state.right);
}
function closeWireMode(){
  const ov = document.getElementById('wire-overlay');
  const wasOpen = ov && ov.style.display === 'flex';
  if(ov) ov.style.display = 'none';
  document.body.classList.remove('wire-open');
  document.removeEventListener('keydown', _wireEscClose);
  if(wasOpen){
    const sysOv = document.getElementById('sys-overlay');
    const sysOpen = sysOv && sysOv.classList.contains('open');
    if(!sysOpen){ _topbarSetActiveView('vp'); if(typeof scheduleRender==='function') scheduleRender(); }   /* 16lw-cardcol: back on Video Presets, its canvas draws the cards' colours as they are now */
  }
}
function _wireTopLayerOpen(){
  var ov = document.getElementById('wire-overlay');
  if(!ov || ov.style.display !== 'flex') return false;
  var m = document.getElementById('wire-export-modal');
  if(m && m.style.display === 'flex') return true;
  if(typeof _sysActiveMenu !== 'undefined' && _sysActiveMenu) return true;
  if(typeof _activeSharedResMenu !== 'undefined' && _activeSharedResMenu) return true;
  var top = document.elementFromPoint(Math.round(window.innerWidth / 2), Math.round(window.innerHeight / 2));
  return !!(top && !ov.contains(top));   /* a window or a dialog covers the middle of the page */
}
function _wireEscGuard(e){
  var seen = _wireEscTopSeen; _wireEscTopSeen = false;
  var m = document.getElementById('wire-export-modal');
  if(m && m.style.display === 'flex'){ closeWireExportModal(); return true; }
  if(typeof _sysActiveMenu !== 'undefined' && _sysActiveMenu){ if(typeof _sysCloseMenu === 'function') _sysCloseMenu(); return true; }
  if(typeof _activeSharedResMenu !== 'undefined' && _activeSharedResMenu){ if(typeof closeSharedResPicker === 'function') closeSharedResPicker(); return true; }
  if(seen || _wireTopLayerOpen()) return true;
  var t = e && e.target, tag = (t && t.tagName) || '';
  if(tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)){
    if(t.classList && t.classList.contains('wire-source-res')) t.value = t.defaultValue;   /* Esc in a resolution field puts the old value back */
    if(t.blur) t.blur();
    return true;
  }
  return false;
}
/* 16lt-wiregrid (Omar 2026-10-30: "the BG grid also keeps jumping around every time i add anything"): the grid was a background of the
   scroll area at 30 / 150 screen px from its corner, so whenever the drawing grew, re-centred or zoomed (a tile added, Fit) the tiles moved
   and the grid did not. Now its lines are the drawing's own 30 / 150 unit marks: placed from the drawing's 0,0 and spaced by the zoom, so
   the grid moves and scales with the tiles. The fine lines go when they would be closer than 7 px (the coarse ones stay). It still
   scrolls with the drawing (background-attachment: local). Measured in the scroll area's own px (the UI Size zoom divided out). Desktop
   only (the phone keeps its screen grid). */
function _lbtGridPin(){
  const sc=document.getElementById('wire-diagram-scroll'), svg=sc?sc.querySelector('#wire-diagram > svg'):null;
  if(!sc||!svg) return;
  _lbtGridWatch(sc);
  const vb=svg.viewBox&&svg.viewBox.baseVal, sr=sc.getBoundingClientRect(), r=svg.getBoundingClientRect();
  if(!vb||!(vb.width>0)||!(r.width>0)||!(sc.offsetWidth>0)) return;
  const k=sr.width/sc.offsetWidth;                                                    /* screen px per px of the scroll area (UI Size) */
  const z=(parseFloat(svg.getAttribute('width'))||(r.width/k))/vb.width;              /* px per drawing unit (the Wire zoom) */
  const x0=(r.left-sr.left)/k-sc.clientLeft+sc.scrollLeft-vb.x*z, y0=(r.top-sr.top)/k-sc.clientTop+sc.scrollTop-vb.y*z;   /* the drawing's 0,0 in the scrolled area */
  const big=150*z, fine=(30*z>=7)?30*z:big;
  const m=function(v,p){ return (((v%p)+p)%p).toFixed(2)+'px'; };
  const sf=fine.toFixed(2)+'px '+fine.toFixed(2)+'px', sb=big.toFixed(2)+'px '+big.toFixed(2)+'px';
  const pf=m(x0,fine)+' '+m(y0,fine), pb=m(x0,big)+' '+m(y0,big);
  sc.style.backgroundSize=[sf,sf,sb,sb].join(',');
  sc.style.backgroundPosition=[pf,pf,pb,pb].join(',');
}
function _lbtGridWatch(sc){
  if(sc._lbtGrid||typeof ResizeObserver==='undefined') return; sc._lbtGrid=true;
  const ro=new ResizeObserver(function(){ _lbtGridPin(); });
  ro.observe(sc); const d=document.getElementById('wire-diagram'); if(d) ro.observe(d);
}

function _wireRenderDiagram(container){
  // View dispatch: Advanced is a fully standalone free-form builder.
  if(wireSettings && wireSettings.wireView === 'advanced'){
    _wireRenderAdvancedDiagram(container);
    return;
  }
  _slbRenderDiagram(container, false);   /* 16lb-simple */
}
/* Tab out of a name box commits it, the tile is redrawn and the focus was lost. Put it on the next / previous text box. */
function _wireAdvTabKeep(e){
  if(!e || e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  const el = e.target; if(!el || el.tagName !== 'INPUT' || !el.closest) return;
  if(el.classList && el.classList.contains('r-slot')) return;   /* ID cells keep their own column rule */
  const root = el.closest('#wire-diagram') || el.closest('#wire-sources-panel'); if(!root) return;
  const Q = 'input[type="text"]';
  const i = Array.prototype.indexOf.call(root.querySelectorAll(Q), el); if(i < 0) return;
  const want = i + (e.shiftKey ? -1 : 1), rootId = root.id;
  setTimeout(function(){
    const ae = document.activeElement; if(ae && ae !== document.body && ae.tagName !== 'BODY') return;   /* the browser's own Tab landed somewhere */
    const r2 = document.getElementById(rootId); if(!r2) return;
    const t = r2.querySelectorAll(Q)[want]; if(!t) return;
    try{ t.focus({ preventScroll: true }); }catch(_e){ t.focus(); } try{ t.select(); }catch(_e){}
  }, 0);
}

function _wireRenderPageTabs(container){
  if(!container) return;
  const view = (wireSettings && wireSettings.wireView) || 'simple';
  if(view !== 'advanced'){
    container.style.display = 'none';
    container.innerHTML = '';
    return;
  }
  _wireAdvHelpers();
  _wireAdvEnsurePages();   // 16iu: spare page rule
  // The container is the "Advanced-only zone" \u2014 sits directly below the
  // unified cyan divider (which lives on the Simple/Advanced tab row's
  // border-bottom) and gets a faint cyan wash so it reads as a distinct
  // section. No own top-border (the divider above is the divider).
  container.style.display = 'flex';
  container.style.borderTop = '';
  container.style.background = '';   // 16hn: sits in the page bar now, no strip of its own
  container.style.padding = '0';
  // 16iv: the tab strip scrolls sideways once it would push the zoom / Fit / Reset / Export controls off the bar
  container.style.flex = '0 1 auto'; container.style.minWidth = '0'; container.style.overflowX = 'auto'; container.style.overflowY = 'hidden'; container.style.justifyContent = 'flex-start';
  const active = wireAdvanced._activePageId;
  const editing = _wireState && _wireState.editingPageId;
  function esc(s){ return (s+'').replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c])); }
  function tabStyle(isActive){ return _pageTabStyle(isActive); }   // 16ho: shared with the I/O Patch pages
  // Outer wrapper \u2014 single grouped pill, matches the zoom widget
  let html = '<div style="display:inline-flex;align-items:center;gap:2px;padding:3px;border:1px solid var(--ss-border-soft);border-radius:4px;background:#0a0d12;box-shadow:var(--n-shadow-inset)">';
  wireAdvanced._pages.forEach((p, i) => {
    const isActive = p.id === active;
    const isEditing = editing === p.id;
    if(isEditing){
      // Inline input \u2014 replaces the button content. Matches the brand
      // form input style (cyan border, dark bg, monospace optional).
      html += '<span style="' + tabStyle(true) + ';padding:3px 8px"><span style="font-family:var(--font-mono);font-size:9px;margin-right:4px">' + (i+1) + '</span>'
           + '<input id="wire-page-rename-input" type="text" value="' + esc(p.name) + '" maxlength="32" '
           + 'onkeydown="_wireRenameKeydown(event,\'' + p.id + '\')" '
           + 'onblur="_wireCommitRenamePage(\'' + p.id + '\', this.value)" '
           + 'style="background:transparent;border:none;outline:none;color:#fff;font-size:10px;font-weight:700;letter-spacing:.10em;text-transform:uppercase;font-family:inherit;width:' + Math.max(60, p.name.length * 8) + 'px;padding:0">'
           + '</span>';
    } else {
      // Active tab gets a small inline edit pencil; inactive tabs just
      // switch on click. Double-click on either also opens rename.
      const pencil = isActive   // 16iv: × closes the page (double-click renames); 16jf: the copy icon duplicates it
        ? _pageCopyBtnHTML("_wireCopyPage('" + p.id + "')") + '<span onclick="event.stopPropagation();_wireClosePage(\'' + p.id + '\')" title="Close this page" style="cursor:pointer;display:inline-flex;align-items:center;margin-left:2px" onmouseover="this.style.color=\'var(--n-red)\'" onmouseout="this.style.color=\'\'"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span>'
        : '';
      html += '<button' + (' class="io-ptab" data-full="' + esc(p.name) + '"') + ' onclick="_wireSwitchPage(\'' + p.id + '\')" ondblclick="_wireBeginRenamePage(\'' + p.id + '\')" style="' + tabStyle(isActive) + '" title="' + esc(p.name) + ', click to open, double-click to rename"><span style="font-family:var(--font-mono);opacity:' + (isActive ? 1 : .55) + ';font-size:9px">' + (i+1) + '</span>' + '<span class="io-ptab-nm">' + esc(p.name) + '</span>' + (pencil ? '<span style="display:inline-flex;align-items:center;flex-shrink:0">' + pencil + '</span>' : '') + '</button>';
    }
  });
  html += '</div>';
  container.innerHTML = html;
  const onTab = container.querySelector('button[style*="var(--sk-pill1)"]'); if(onTab && onTab.scrollIntoView) onTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
/* 16ks-fix (bottom bar): the floating I/O Tools button (#wire-io-float, Wire Advanced on the desktop).
   _wireVisibleGap     the part of the drawing area that really shows, between the two side panes, in window px.
   _wireIoFloatReserve how many px at the bottom of the drawing area belong to the button (its height, the 20 px under
                       it and 12 px of air); 0 when the button is not shown (Simple, the phone). Fit and the centre
                       scroll keep the drawing above that band.
   _wireIoFloatPlace   puts the button in the middle of the visible gap; _wireIoFloatWatch keeps it there while a
                       pane folds, the window resizes or Wire opens (one ResizeObserver, armed once).
   _wireIoFloatClearBottom after Fit only: when the drawing is too tall even at the 25 % zoom floor, the lowest tile is
                       lined up above the button and the part that does not fit is off the TOP (before, the overflow
                       was split between top and bottom, which put the lowest tile under the button).
   _wireIoFloatClearTile scrolls a tile that was just dropped from I/O Tools into the visible drawing above the
                       button. Needed when the drawing is too big to fit even at the 25 % zoom floor. */
function _wireVisibleGap(){
  const sc = document.getElementById('wire-diagram-scroll'); if(!sc) return null;
  const v = sc.getBoundingClientRect(); let x0 = v.left, x1 = v.left + sc.clientWidth;
  const L = document.getElementById('wire-panel-left'), R = document.getElementById('wire-panel-right');
  const l = L ? L.getBoundingClientRect() : null, r = R ? R.getBoundingClientRect() : null;
  if(l && l.width && l.height) x0 = Math.max(x0, l.right);
  if(r && r.width && r.height) x1 = Math.min(x1, r.left);
  return { left: x0, right: x1, top: v.top, bottom: v.top + sc.clientHeight };
}
function _wireIoFloatReserve(){
  const f = document.getElementById('wire-io-float'), sc = document.getElementById('wire-diagram-scroll'); if(!f || !sc) return 0;
  const r = f.getBoundingClientRect(); if(!r.height) return 0;
  return Math.max(0, Math.round(sc.getBoundingClientRect().top + sc.clientHeight - r.top)) + 12;
}
function _wireIoFloatPlace(){
  const f = document.getElementById('wire-io-float'); if(!f || !f.parentElement) return;
  const g = _wireVisibleGap(), w = f.parentElement.getBoundingClientRect();
  if(!g || !w.width || g.right - g.left < 40){ f.style.left = ''; return; }
  f.style.left = ((g.left + g.right) / 2 - w.left).toFixed(1) + 'px';
}
function _wireIoFloatWatch(){
  const f = document.getElementById('wire-io-float'); if(!f || f._lbWatch) return; f._lbWatch = true;
  _wireIoFloatPlace();
  window.addEventListener('resize', _wireIoFloatPlace);
  if(typeof ResizeObserver === 'undefined') return;
  const ro = new ResizeObserver(function(){ _wireIoFloatPlace(); });
  ['wire-panel-left', 'wire-panel-right', 'wire-diagram-scroll'].forEach(function(id){ const e = document.getElementById(id); if(e) ro.observe(e); });
}
function _wireIoFloatClearBottom(){
  const resv = _wireIoFloatReserve(), sc = document.getElementById('wire-diagram-scroll'), dia = document.getElementById('wire-diagram'), gap = _wireVisibleGap(); if(!resv || !sc || !dia || !gap) return;
  let low = 0; dia.querySelectorAll('.wire-node').forEach(function(n){ const r = n.getBoundingClientRect(); if(r.width && r.bottom > low) low = r.bottom; });
  const over = low - (gap.bottom - resv); if(over > 0) sc.scrollTop += over;
}
function _wireIoFloatClearTile(id){
  const sc = document.getElementById('wire-diagram-scroll'), dia = document.getElementById('wire-diagram'), gap = _wireVisibleGap(); if(!sc || !dia || !gap) return;
  if(!_wireIoFloatReserve()) return;   /* no floating button (the phone): nothing to clear, the view stays exactly as Fit left it */
  let g = null; dia.querySelectorAll('.wire-node').forEach(function(n){ const k = n.getAttribute('data-node-id'); if(k === 'router:' + id || k === 'device:' + id) g = n; });
  if(!g) return;
  const t = g.getBoundingClientRect(), M = 16; if(!t.width || !t.height) return;
  const left = gap.left + M, right = gap.right - M, top = gap.top + M, bottom = gap.bottom - Math.max(M, _wireIoFloatReserve());
  let dx = 0, dy = 0;
  if(t.width <= right - left){ if(t.left < left) dx = t.left - left; else if(t.right > right) dx = t.right - right; } else dx = t.left - left;
  if(t.height <= bottom - top){ if(t.top < top) dy = t.top - top; else if(t.bottom > bottom) dy = t.bottom - bottom; }
  else { dy = t.top - top;   /* taller than the drawing area: show its top, and stand it beside the button when there is room */
    const f = document.getElementById('wire-io-float'), b = f ? f.getBoundingClientRect() : null;
    if(b && b.width && t.width <= b.left - 12 - (gap.left + 4)) dx = t.right - (b.left - 12); }
  if(dx) sc.scrollLeft += dx;
  if(dy) sc.scrollTop += dy;
}
function _wireUpdateZoomReadout(){
  const el = document.getElementById('wire-zoom-readout');
  if(el) el.textContent = Math.round(_wireGetZoom() * 100) + '%';
}
