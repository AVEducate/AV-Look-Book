/* ═══ architect/video-presets/table.js ═══ Video Presets, what happens: the combinations table ═══ */
// ── Table panel resize ────────────────────────────────────────────────────
const PANEL_SNAPS=[32,120,220,360,480]; // px heights to snap to

// ── Screen Reorder ────────────────────────────────────────────────────────
let _dragSid=null;

// Per-preset 2D positions — p.positions[sid]={x,y} in real pixels


// ══════════════════════════════════════════════════════════════════════
// PANEL & UI UTILITIES
// Table panel resize, add-screen modal swatches, modal color/image pickers.
// ══════════════════════════════════════════════════════════════════════

let _tableCollapsed=false;
let _tableHeightBeforeCollapse=220;
// 16fu: ONE definition of the collapse / expand glyph (double chevron) for every
// dynamically drawn collapse button — the table splitter and the preset headers.
// The toolbar's static Collapse-all / Expand-all buttons carry the same shapes in
// markup (~L3376). Change the shape here and there together.
const _CHEV2={ down:'<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>', right:'<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>' };

function rowClick(e,pid,sid){
  // Allow clicks on layer-dot to pass through to their own handler
  if(e.target.classList.contains('layer-dot')) return;
  if(e&&e._lbqPicked) return;   /* 16lq-rowpick: this click picked the row already (its capture) */
  // If clicking an input, still select the row — just don't steal focus
  e.stopPropagation();
  if(sel&&sel.pid===pid&&sel.sid===sid){doSelect(null,null);return;}
  doSelect(pid,sid);
  showMoveSymbol(pid,sid);   /* round 4 */
}
/* table Notes cell: the note belongs to the destination, so the same destination's rows in the other presets follow at once */
function _vpSetDestNotes(sid,value,el){
  var s=screens.find(function(x){ return x.id===sid; }); if(!s) return;
  var v=String(value==null?'':value);
  if(String(s.notes==null?'':s.notes)!==v){
    pushUndo(); s.notes=v;
    document.querySelectorAll('#tbody input[name="t-d-notes"]').forEach(function(i){ if(i!==el && i.id && i.id.slice(-(sid.length+1))==='-'+sid) { i.value=v; i.defaultValue=v; } });
    if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
    if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  }
  if(typeof renderCanvas==='function') renderCanvas();
}

// ---- Modal ----

function screenDragStart(e,sid){
  _dragSid=sid;
  e.dataTransfer.effectAllowed='move';
  // Dim the dragged rows
  document.querySelectorAll(`tr[data-sid="${sid}"]`).forEach(r=>r.style.opacity='.4');
}

function toggleTableCollapse(){
  const panel=document.getElementById('table-panel');
  const btn=document.getElementById('collapse-btn');
  if(!panel)return;
  if(_tableCollapsed){
    // Expand
    _tableCollapsed=false;
    panel.classList.remove('collapsed');
    panel.style.height=_tableHeightBeforeCollapse+'px';
    if(btn){ btn.innerHTML=_CHEV2.down; btn.title='Collapse the table'; btn.setAttribute('aria-label','Collapse the table'); }
  } else {
    // Collapse — save height, shrink to grip+toolbar only
    _tableCollapsed=true;
    _tableHeightBeforeCollapse=panel.offsetHeight;
    panel.classList.add('collapsed');
    const toolbar=document.getElementById('table-toolbar');
    const grip=document.getElementById('table-grip');
    const h=(toolbar?toolbar.offsetHeight:34)+(grip?grip.offsetHeight:14);
    panel.style.height=h+'px';
    if(btn){ btn.innerHTML=_CHEV2.right; btn.title='Expand the table'; btn.setAttribute('aria-label','Expand the table'); }
  }
  scheduleRender();
}

function startPanelResize(e){
  e.preventDefault();
  const panel=document.getElementById('table-panel');
  const startY=e.clientY;
  const startH=panel.offsetHeight;
  let moved=false;

  function mv(ev){
    const dy=startY-ev.clientY; // dragging up = larger panel
    moved=true;
    const newH=Math.max(32,Math.min(window.innerHeight*0.8, startH+dy));
    panel.style.height=newH+'px';
    render(); // re-scale canvas as available height changes
  }
  function up(ev){
    window.removeEventListener('mousemove',mv);
    window.removeEventListener('mouseup',up);
    if(!moved){
      // Single click = cycle through snap points
      const cur=panel.offsetHeight;
      const next=PANEL_SNAPS.find(h=>h>cur+4)||PANEL_SNAPS[0];
      panel.style.height=next+'px';
      scheduleRender();
    } else {
      // Snap to nearest snap point if within 20px
      const cur=panel.offsetHeight;
      const nearest=PANEL_SNAPS.reduce((a,b)=>Math.abs(b-cur)<Math.abs(a-cur)?b:a);
      if(Math.abs(nearest-cur)<20){panel.style.height=nearest+'px';scheduleRender();}
    }
  }
  window.addEventListener('mousemove',mv);
  window.addEventListener('mouseup',up);
}
function _homeClearOpen(){ _homeOpenKey=null; document.querySelectorAll('#tbody .home-field.open,#tbody .home-field-bg.open').forEach(f=>f.classList.remove('open')); }
function _homeOpenDropdown(chev){
  if(typeof _sysCloseMenu==='function') _sysCloseMenu();
  const field=chev.dataset.homeField;
  // 16gt: the ▼ is a toggle — a second click on the field that is already open closes its panel (Omar: the only
  // way to close was the red square). The capture-phase dispatcher stops propagation, so the generic
  // outside-click closer never sees this click and can't race us.
  const openField=chev.closest('.home-field,.home-field-bg');
  const panelUp=(field==='layer'&&!!document.getElementById('layer-panel'))||(field==='name'&&!!document.getElementById('screen-panel'))
    ||(field==='aux'&&!!document.getElementById('dsm-panel'))||(field==='bg'&&!!document.getElementById('color-pop')&&document.getElementById('color-pop').style.display==='block');
  if(openField&&openField.classList.contains('open')&&!panelUp) openField.classList.remove('open');   // stale mark (panel never came up) — fall through and open
  if(openField&&openField.classList.contains('open')&&panelUp){
    if(field==='layer'&&typeof closeLayerPanel==='function') closeLayerPanel();
    else if(field==='name'&&typeof closeScreenPanel==='function') closeScreenPanel();
    else if(field==='bg'&&typeof closeColorPop==='function') closeColorPop();
    else if(field==='aux'){ const dp=document.getElementById('dsm-panel'); if(dp) dp.remove(); }
    _homeClearOpen();
    return;
  }
  setTimeout(function(){ _homeMarkOpen(chev); },0);   // after the panel opener's own closeXPanel() has run

  const pid=chev.dataset.homePid;
  const sid=chev.dataset.homeSid;
  const dsmId=chev.dataset.homeDsmid;
  const nStr=chev.dataset.homeN;
  const n=nStr?parseInt(nStr):null;

  // openScreenPanel positions itself relative to e.target.closest('.screen-box').
  // From a home-table chevron that ancestor doesn't exist, so for the 'name'
  // field we look up the matching canvas screen-box and use it as event target.
  // The other three modals position from e.target.getBoundingClientRect()
  // directly and accept the chev as target without issue.
  function _pickTarget(){
    if(field==='name'){
      const sb=document.querySelector('.screen-box[data-pid="'+pid+'"][data-sid="'+sid+'"]')
            ||document.querySelector('.screen-box[data-sid="'+sid+'"]');
      return sb||chev;
    }
    return chev;
  }
  const targetEl=_pickTarget();
  const fakeE={target:targetEl,stopPropagation:function(){},preventDefault:function(){},currentTarget:targetEl,clientX:0,clientY:0};

  if(field==='bg'){
    if(typeof openColorPop==='function') openColorPop(fakeE,sid,pid);
  } else if(field==='name'){
    if(typeof openScreenPanel==='function') openScreenPanel(fakeE,pid,sid);
  } else if(field==='layer'){
    if(n!==null&&!isNaN(n)&&typeof openLayerPanelSimple==='function'){
      openLayerPanelSimple(fakeE,pid,sid,n);
    }
  } else if(field==='aux'){
    if(typeof selDSM!=='undefined') selDSM={pid:pid,dsmId:dsmId};
    if(typeof openDSMPanel==='function') openDSMPanel(fakeE,pid,dsmId);
  }
  // Notes: chevron is stripped from the HTML in Phase 2d — this branch
  // is intentionally unreachable.
}
