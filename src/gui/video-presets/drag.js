/* ═══ gui/video-presets/drag.js ═══ Video Presets, what is drawn: dragging, resizing and rotating destinations, layers and AOI with the pointer, snap guides ═══ */
/* Where a snap guide belongs on screen, measured from the tile that is actually showing (the Advanced tile while the
   Advanced page is open, else the Simple tile): origin = the tile's canvas, k = screen px per real px INCLUDING the
   Advanced zoom and any rescale the drag itself caused. */
function _snapGuideGeom(pid){
  const adv=(typeof fsPresetId!=='undefined'&&fsPresetId)?document.getElementById('fs-canvas'):null;
  const root=adv||document.getElementById('canvas-area')||document;
  const row=root.querySelector('.preset-row[data-pid="'+pid+'"]');
  const inner=row&&row.querySelector('.screens-visual > div');
  const p=presets.find(x=>x.id===pid);
  if(!inner||!p) return null;
  const ir=inner.getBoundingClientRect();
  let k=0, far=0;
  row.querySelectorAll('.screen-box[data-sid]').forEach(bx=>{
    const s=screens.find(x=>x.id===bx.dataset.sid); if(!s) return;
    const pos=(p.positions&&p.positions[s.id])||{x:0,y:0};
    const ext=pos.x+getEffectiveDims(s,pid).w;
    if(ext>far){ far=ext; k=(bx.getBoundingClientRect().right-ir.left)/ext; }
  });
  if(!(k>0)) return null;
  return {row:row.getBoundingClientRect(), ox:ir.left, oy:ir.top, k:k};
}
function _homeDragSafetyOn(up){
  _homeDragSafetyOff();
  const s={ end:function(){ try{ up(); }catch(_){} }, guard:function(ev){ if(ev.buttons===0){ try{ up(); }catch(_){} } } };
  window.addEventListener('blur',s.end);
  window.addEventListener('contextmenu',s.end);
  window.addEventListener('mousemove',s.guard);
  _homeDragSafety=s;
}
function _homeDragSafetyOff(){
  const s=_homeDragSafety; _fsDestDragEvt=null;
  if(!s) return;
  _homeDragSafety=null;
  window.removeEventListener('blur',s.end);
  window.removeEventListener('contextmenu',s.end);
  window.removeEventListener('mousemove',s.guard);
}
/* the click the browser fires right after a drag must not reach the chip (it opened the Layer panel) */
function _vpSwallowClick(){ var f=function(ev){ ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener('click',f,true); setTimeout(function(){ window.removeEventListener('click',f,true); },0); }

function _showHomeSnapGuides(guideX, guideY, sc, pid){
  _clearHomeSnapGuides();
  // Find the preset row to anchor guides in viewport space
  const presetRow = document.querySelector('.preset-row[data-pid="'+pid+'"]');
  if(!presetRow) return;
  // The screen-box positions are inside .canvas-inner / canvas-area context
  // Use canvas-area as reference for guide top/bottom span
  const canvasArea = document.getElementById('canvas-area');
  const ref = canvasArea ? canvasArea : presetRow;
  const refRect = ref.getBoundingClientRect();
  const _gg = _snapGuideGeom(pid); if(!_gg) return;
  const prRect = _gg.row;

  if(guideX !== null && guideX !== undefined){
    const screenX = _gg.ox + guideX * _gg.k;
    const g = document.createElement('div');
    g.className = 'home-snap-guide';
    g.style.cssText = 'position:fixed;left:'+screenX+'px;top:'+prRect.top+'px;width:1px;height:'+prRect.height+'px;pointer-events:none;z-index:9999;border-left:1px dashed rgba(255,100,100,1);box-shadow:0 0 6px rgba(220,60,60,.45)';
    document.body.appendChild(g);
  }
  if(guideY !== null && guideY !== undefined){
    const screenY = _gg.oy + guideY * _gg.k;
    const g = document.createElement('div');
    g.className = 'home-snap-guide';
    g.style.cssText = 'position:fixed;top:'+screenY+'px;left:'+prRect.left+'px;height:1px;width:'+prRect.width+'px;pointer-events:none;z-index:9999;border-top:1px dashed rgba(255,100,100,1);box-shadow:0 0 6px rgba(220,60,60,.45)';
    document.body.appendChild(g);
  }
}

function _clearHomeSnapGuides(){
  document.querySelectorAll('.home-snap-guide').forEach(g => g.remove());
}
function _fsInTile(e){ return !!(typeof fsPresetId!=='undefined'&&fsPresetId&&e&&e.target&&e.target.closest&&e.target.closest('#fs-canvas')); }
function _clearDropIndicators(){
  document.querySelectorAll('.preset-row').forEach(r=>{
    r.classList.remove('drag-over-top','drag-over-bottom');
  });
}
function _lbtGhostStart(ev,card){
  _lbtGhostEnd();
  if(!card||!ev.dataTransfer||typeof ev.dataTransfer.setDragImage!=='function') return;
  const r=card.getBoundingClientRect(); if(!(r.width>0)||!(r.height>0)) return;
  const host=(card.closest&&card.closest('#fs-left-panel'))||document.body;
  const z=(typeof _menuZoom==='function')?(_menuZoom(card)||1):1;   /* the UI Size: the copy's px are drawn that much larger */
  const g=card.cloneNode(true);
  g.classList.add('lbt-ghost'); g.classList.remove('dragging','fs-drop-hot');
  g.removeAttribute('draggable'); g.removeAttribute('ondragstart'); g.removeAttribute('ondragend');
  g.setAttribute('aria-hidden','true'); g.setAttribute('inert','');
  ['data-iog-key','data-src','role','aria-label','title'].forEach(function(a){ g.removeAttribute(a); });   /* a copy, not a card: nothing that finds cards by these finds it */
  g.querySelectorAll('[id],[data-sys-id],[data-sys-kind],[data-iog-key],[name]').forEach(function(e){ ['id','data-sys-id','data-sys-kind','data-iog-key','name'].forEach(function(a){ e.removeAttribute(a); }); });
  g.querySelectorAll('video').forEach(function(v){ try{ v.pause(); v.muted=true; }catch(e){} v.removeAttribute('src'); });
  const ox=ev.clientX-r.left, oy=ev.clientY-r.top;
  g.style.width=(r.width/z)+'px'; g.style.transformOrigin=(ox/z).toFixed(1)+'px '+(oy/z).toFixed(1)+'px';
  host.appendChild(g);
  try{ ev.dataTransfer.setDragImage(_LBT_BLANK,0,0); }catch(e){}
  _lbtGh={el:g,ox:ox,oy:oy,z:z,hot:false};
  _lbtGhostMove(ev.clientX,ev.clientY);
  document.addEventListener('dragover',_lbtGhostOver,true);
  document.addEventListener('drop',_lbtGhostEnd,true);
}
function _lbtGhostMove(x,y){
  const g=_lbtGh; if(!g||!(x||y)) return;   /* the last drag event of a drag reports 0,0 */
  g.el.style.translate=((x-g.ox)/g.z).toFixed(1)+'px '+((y-g.oy)/g.z).toFixed(1)+'px';
  g.el.style.scale=g.hot?'.5':'1';
}
function _lbtGhostOver(ev){
  const g=_lbtGh; if(!g) return;
  const hot=!!_fsDropTarget(ev);
  if(hot!==g.hot){ g.hot=hot; g.el.classList.toggle('lbt-hot',hot); }
  _lbtGhostMove(ev.clientX,ev.clientY);
}
function _lbtGhostEnd(){
  document.removeEventListener('dragover',_lbtGhostOver,true);
  document.removeEventListener('drop',_lbtGhostEnd,true);
  if(_lbtGh&&_lbtGh.el&&_lbtGh.el.parentNode) _lbtGh.el.parentNode.removeChild(_lbtGh.el);
  _lbtGh=null;
}
// What is under the pointer: a layer chip on the canvas, an AUX box in the band, a destination box (→ BG), or a row in the preset overview.
function _fsDropTarget(ev){
  const t=ev.target; if(!t||!t.closest) return null;
  const chip=t.closest('.layer-chip'); if(chip) return {kind:'layer',el:chip,pid:chip.dataset.pid,sid:chip.dataset.sid,n:parseInt(chip.dataset.lid)};
  const row=t.closest('.fs-lrow'); if(row){ if(row.classList.contains('bgrow')) return {kind:'bg',el:row,pid:row.dataset.pid,sid:row.dataset.sid}; return {kind:'layer',el:row,pid:row.dataset.pid,sid:row.dataset.sid,n:parseInt(row.dataset.n)}; }
  const aux=t.closest('.dsm-box');
  if(aux&&aux.closest('#fs-canvas')){
    const ids=/pid:'([^']*)',dsmId:'([^']*)'/.exec(aux.getAttribute('onclick')||'');   /* 16kt: renderDSMVisual writes both ids into the box's own click handler; reading them back here keeps the AUX band's markup - which the Look Book prints - exactly as it is */
    if(ids&&dsms.some(d=>d.id===ids[2])) return {kind:'aux',el:aux,pid:ids[1],dsmId:ids[2]};
  }
  const box=t.closest('.screen-box'); if(box&&box.dataset.pid&&_bdIsId(box.dataset.sid)) return null;   /* 16kx-backdrop: takes no drop */
  if(box&&box.dataset.pid){ const _cbD=_cbFind(box.dataset.pid,box.dataset.sid); if(_cbD) return {kind:'bg',el:box,pid:box.dataset.pid,sid:_cbD.g.master}; }   /* 16lg-blend (R7): a drop anywhere on a combined screen is its BG, the master's */
  if(box&&box.dataset.pid) return {kind:'bg',el:box,pid:box.dataset.pid,sid:box.dataset.sid};   // 16hx: the tile's boxes
  return null;
}
