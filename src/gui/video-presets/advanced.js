/* ═══ gui/video-presets/advanced.js ═══ Video Presets, what is drawn: the Advanced page: opening, its canvas, its side panels and properties ═══ */
let _fsPanning=false,_fsPanStart={x:0,y:0},_fsPanOrigin={x:0,y:0};
/* a Wire card function (picture, colour bar, shuffle) used on a Video Presets card ends in _wireRender(): the Video Presets panel redraws */
var _lbcWirePend=false;
/* 16lw-cardcol: the colours a layer may follow (I/O-only sources, Wire hand-made source cards), as one string */
var _lbwAwSig=null;

let _fsBoundWheel,_fsBoundKeyDown,_fsBoundKeyUp,_fsBoundMouseDown,_fsBoundMouseMove,_fsBoundMouseUp;

// ── Screen labels toggle ─────────────────────────────────────────────────────
let _fsLabelsHidden=false;
let fsPanX=0,fsPanY=0,fsZoom=1;

// ── Bottom Action Bar ─────────────────────────────────────────────────────────
const BB_PODS=['screen','arrange','layer','view'];
// ── Layer card collapse state ─────────────────────────────────────────────────
const _fsLayerCollapsed = {};
var _FS_TOOLS_SVG={
  copy:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  paste:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><polyline points="9 14 11 16 15 12"/></svg>',
  reset:'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>'
};
/* ── the Advanced page's right-hand list: the destination's header row, and one greyed line instead of BG / L rows ── */
function _bdFsRow(p,s,si){
  var dname=(typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name;
  return '<div class="fs-drow"><div class="fs-drow-h'+_fsDrowAttrs(p,s)+'><span class="fs-crumb-c d" title="A backdrop has no destination number">BD</span><span class="fs-drow-name">'+_esc(dname)+'</span><span class="fs-drow-res">'+_esc(_bdSizeTxt(s))+'</span>'+_fsDrowExtras(p,s)+'</div>'
    +'<div class="fs-lrow empty lbbd-fsrow"><span class="fs-lrow-l">BD</span><span class="fs-lrow-n">Backdrop, no video: no BG, no layers</span></div></div>';
}
function _cbFsRow(p,s,c){
  const dname=(typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name;
  return '<div class="fs-drow"><div class="fs-drow-h'+_fsDrowAttrs(p,s)+'><span class="fs-crumb-c d">D'+String(_bdNo(s)).padStart(2,'0')+'</span><span class="fs-drow-name">'+_esc(dname)+'</span><span class="fs-drow-res">'+_esc(s.w+'×'+s.h)+'</span>'+_fsDrowExtras(p,s)+'</div>'
    +'<div class="fs-lrow empty lbbd-fsrow" title="'+_esc(_cbSlaveTip(p,s,c))+'"><span class="fs-lrow-l">BG</span><span class="fs-lrow-n">Blended with '+_esc(_cbName(p,c.g.master))+' · one combined screen (own BG and layers kept, hidden)</span></div></div>';
}
/* 16ks-escfix: a LIT AUX / DSM box on the Advanced page is a pick too (its click sets selDSM and nothing ever cleared it) */
function _fsEscAux(){ if(typeof selDSM==='undefined'||!selDSM) return false; var b=document.querySelector('#fs-canvas .dsm-box.dsm-sel'); return !!(b&&b.getClientRects().length); }
/* C. Advanced > Layers overview: the destination header row is a real control. A destination covered by a full-size
   layer cannot be reached on the canvas; this row always can. */
function _fsDrowAttrs(p,s){
  const pidA=_esc(p.id), sidA=_esc(s.id), on=!!(sel&&sel.pid===p.id&&sel.sid===s.id), note=getEdidNote(p.id,s.id);
  return (on?' sel':'')+'" data-pid="'+pidA+'" data-sid="'+sidA+'" onclick="_fsDrowClick(event,\''+pidA+'\',\''+sidA+'\')" ondblclick="_fsDrowProps(event,\''+pidA+'\',\''+sidA+'\')"'
    +' title="'+_esc('Click to select this destination, double-click for Destination Properties'+(note?' \u00b7 EDID: '+note:''))+'"';
}
function _fsDrowExtras(p,s){
  const pidA=_esc(p.id), sidA=_esc(s.id), a=_destAspect(s.w,s.h);
  return (a?'<span class="fs-drow-asp" title="Aspect ratio">'+_esc(a)+'</span>':'')
    +'<button type="button" class="fs-drow-prop" title="Destination Properties" aria-label="Destination Properties" onclick="_fsDrowProps(event,\''+pidA+'\',\''+sidA+'\')" ondblclick="event.stopPropagation()">'
    +'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.5" fill="currentColor"/><circle cx="15" cy="17" r="2.5" fill="currentColor"/></svg></button>';
}
function _fsDrowSync(){
  document.querySelectorAll('#fs-toolbar .fs-drow-h[data-sid]').forEach(function(el){ el.classList.toggle('sel',!!sel&&sel.pid===el.dataset.pid&&sel.sid===el.dataset.sid); });
}
function _lbcAfterWire(){
  if(_lbcWirePend) return; const w=document.getElementById('wire-overlay');
  if((w&&w.style.display==='flex')||typeof fsPresetId==='undefined'||!fsPresetId) return;
  _lbcWirePend=true; setTimeout(function(){ _lbcWirePend=false; if(fsPresetId){ _fsRenderSources(); { const g=_lbwCardSig(); if(g!==_lbwAwSig){ _lbwAwSig=g; scheduleRender(); } } } },0);   /* 16lw-cardcol: a card's colour changed on the panel (random, colour bar, picture): the canvas follows; only when a colour changed, so a redraw that ends here again stops */
}
/* Wire's section header (_wireRenderSourcesPanel's paneHdr): strip, double chevron, label, count; the first one carries the panel button */
function _fsPaneHdr(key,label,count,first){
  const chev='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/></svg>';
  const tog=first?'<button class="wire-panel-inline-toggle" onclick="event.stopPropagation();_fsTogglePanel(\'left\')" title="Collapse / expand panel" aria-label="Toggle panel"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="13" y="4" width="8" height="16" rx="1.5" fill="currentColor" opacity=".22"/></svg></button>':'';
  return '<div class="wire-pane-hdr'+(_fsPanesOpen[key]?'':' collapsed')+'" onclick="_fsTogglePane(\''+key+'\')">'
    +'<span class="wire-pane-title"><span class="wire-pane-strip '+(key==='src'?'blue':(key==='dst'?'orange':'amber'))+'"></span>'+chev+label+'</span>'
    +'<span class="wire-pane-meta"><span class="wire-pane-count"'+(key==='src'?' id="fs-src-count"':'')+'>'+count+'</span>'+tog+'</span></div>';
}
/* ══ end 16ls ══ */
/* ══ 16lc-vpfinish block (r16lm SPEC: Omar's answers to step A's questions, 2026-10-06 ~17:00, and to step C's questions and the picture pack,
   2026-10-06 night / 10-07). Every change of this block is desktop only (_lbcOn): the phone is frozen and keeps its ways. ══ */
/* (D2, Omar: "the panel stops at card width") the narrowest the Video Presets > Advanced left panel can be dragged: what its cards need (236 px
   and 12 px on each side, the panel's 1 px edge: 262, its width when it opens) and the list's scroll bar when the system draws one. The widest
   stays 360 (Omar: "leave the resize handle at 360 px"). */
function _lbfPanelMin(){
  const l=document.getElementById('fs-source-list'), sb=l?Math.max(0,l.offsetWidth-l.clientWidth):0;
  return Math.min(360,262+sb);
}
/* ══ end 16lc-vpcards-fix4 block ══ */
function _fsPanelHTML(){
  const vid=(_fsSrcTab==='video');
  const media=(Array.isArray(customLibrary)?customLibrary:[]).filter(function(c){ return c&&c.kind; });
  const names=_fsSourceNames().filter(function(n){ return !_fsMediaItem(n); });   /* media lives on the Video tab */
  const no=_lbcSrcNo();
  const dests=_lbnSortOut('dst',(typeof screens!=='undefined'&&Array.isArray(screens))?_bdNoBd(screens).filter(Boolean):[]);   /* the backdrop stays out (16kx). 16lc-vpcards-fix (E2): number order */
  const auxes=_lbnSortOut('aux',(typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms.filter(Boolean):[]);
  const tabs='<div id="fs-src-tabs" class="fs-tabs"><span class="lb-seg lb-seg-sm" data-seg="fs-src"><button type="button" class="lb-seg-btn'+(vid?'':' on')+'" data-tab="images" onclick="_fsSetSrcTab(\'images\')" title="Images and files the show creates and uses">Images</button><button type="button" class="lb-seg-btn'+(vid?' on':'')+'" data-tab="video" onclick="_fsSetSrcTab(\'video\')" title="Video files added to the show">Video</button></span></div>';
  const sec=function(k,label,count,body){ return '<div class="wire-pane" data-iog-sec="'+k+'">'+_fsPaneHdr(k,label,count,k==='src')+'<div class="wire-pane-body" style="--iog-c:'+({src:'var(--n-blue)',dst:'#ff8a3d',aux:'var(--n-amber)'})[k]+'">'+body+'</div></div>'; };
  let src;
  if(vid){
    src=media.map(_fsMediaCardHTML).join('')+_lbfAddVideoHTML()   /* 16lc-vpfinish (D10, Omar: "the file cards' size, no bottom row") */
      +(media.length?'<div class="fs-src-hint">Drag a video onto a layer, a BG or an AUX box. It plays here; every other page shows its cover.</div>':'<div class="fs-src-empty">No videos yet. Click the card or drop MP4 / MOV / WebM / image files here. The files stay in this app\'s storage, the project keeps their names and covers.</div>');
  } else src=names.map(function(n){ return _lbcSrcCard(n,no[n],'vp'); }).join('')+_iogAddHTML('src','',{fn:'_fsLbcAdd',tip:'Source N in the show, at once: rename it on its card and drag it onto a layer, a BG or an AUX box'});
  return sec('src','All Sources',vid?media.length:names.length,tabs+src)
    +sec('dst','All Destinations',dests.length,dests.map(function(s){ return _lbcOutCard('dest',s,''); }).join('')+_iogAddHTML('dst','',{fn:'_fsLbcAdd'}))
    +sec('aux','AUX / DSM',auxes.length,auxes.map(function(d){ return _lbcOutCard('aux',d,''); }).join('')+_iogAddHTML('aux','',{fn:'_fsLbcAdd',tip:'a 1920×1080 AUX output, on in every preset'}));
}

function openFullscreen(pid){
  if(typeof _wayNoteClear==='function') _wayNoteClear();   /* 16kt-note */
  fsPresetId=pid;
  if(typeof _topbarMeasureHeight==='function') _topbarMeasureHeight();   // 16ht: the overlay hangs under the header like Wire / I/O Patch
  _vpSyncTabs();
  document.body.classList.add('fs-open');   // 16hx: lets the tile's popups stack above the overlay
  _fsMediaRehydrate();   // 16hy: files back from IndexedDB, then a re-render
  _fsSetSrcTab(_fsSrcTab);   // 16hw: renders the sources for the current tab
  _fsSetPropTab('preset');
  fsPanX=0;fsPanY=0;fsZoom=1;
  // Always start Engineer mode LOCKED — the advanced "free-move" mode
  // requires an explicit unlock. Sync the lock-button UI to match.
  fsCanvasLocked=true;
  _fsTakeSnap(pid);
  document.getElementById('fs-overlay').style.display='flex';
  _fsApplyPanelCollapse();   // 16jt: this machine's collapsed sides, before the first fit
  fsApplyTransform();
  fsBindEvents();
  _fsSyncLockUI();
  // Render first so canvas has content, then fit on next frame
  renderFullscreen();
  renderFsPresetList();
  requestAnimationFrame(()=>requestAnimationFrame(()=>fsFitScreen()));
}
function _vpSyncTabs(){
  if(typeof _lsGhostEnd==='function') _lsGhostEnd();   /* 16ks: Simple <-> Advanced = the page is left */
  var adv=(typeof fsPresetId!=='undefined'&&fsPresetId!==null);
  document.querySelectorAll('#vp-tabs .lb-seg-btn,#fs-tabs .lb-seg-btn').forEach(function(b){ b.classList.toggle('on',(b.dataset.vpView==='advanced')===adv); });
  if(typeof _segScheduleMount==='function') _segScheduleMount();
}

function fsApplyTransform(){
  const world=document.getElementById('fs-world');
  if(world) world.style.transform=`translate(${fsPanX}px,${fsPanY}px) scale(${fsZoom})`;
  const lbl=document.getElementById('fs-zoom-lbl');
  if(lbl) lbl.textContent=Math.round(fsZoom*100)+'%';
}

function fsCenterCanvas(){
  const vp=document.getElementById('fs-viewport');
  const canvas=document.getElementById('fs-canvas');
  if(!vp||!canvas)return;
  fsPanX=(vp.clientWidth-canvas.offsetWidth*fsZoom)/2;
  fsPanY=(vp.clientHeight-canvas.offsetHeight*fsZoom)/2;
  fsApplyTransform();
}

function fsBindEvents(){
  const vp=document.getElementById('fs-viewport');
  if(!vp||vp._fsBound)return;
  vp._fsBound=true;
  _fsBoundWheel=e=>{
    e.preventDefault();
    fsZoomBy(-e.deltaY*0.001,e.clientX-vp.getBoundingClientRect().left,e.clientY-vp.getBoundingClientRect().top);
  };
  _fsBoundKeyDown=e=>{
    if((e.code==='Space'||e.key===' '||e.key==='Spacebar')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!e.target.isContentEditable&&!(e.target.closest&&e.target.closest('#fs-left-panel button, #fs-left-panel [role="button"]'))){ e.preventDefault();   /* 16lc-vpcards: not on a card's button */ if(typeof _fsTargetKey==='function'&&_fsTargetKey()){ if(!e.repeat) _fsPlayToggle(); } else { _fsSpaceDown=true; vp.style.cursor='grab'; } }   // 16il: Space starts / stops the player
    if(e.key==='Escape'&&!_fsEscBusy(e)) closeFullscreen();   /* VPADV A1 */
    // Arrow key nudge (skip when typing in inputs)
    if(!_lbEscIsField(e.target)&&e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){   /* 16kp-sfk */
      e.preventDefault();
      const step=e.shiftKey?10:1;
      /* VPADV A4: the tile is the Simple tile since 16hx, so the Simple arrow rules apply here (layer 10 / 100 px, destination resize 1 / 10 px). The old engineer nudge also slid the destination 1 px onto its neighbour. */
    }
    // Preset prev/next
    if(e.target.tagName!=='INPUT'&&!_lbEscIsField(e.target)){   /* 16kp-sfk */
      if(e.key==='[') fsNavPreset(-1);
      if(e.key===']') fsNavPreset(1);
      _wayPresetKey(e);   /* 16kt-way W2 */
    }
  };
  _fsBoundKeyUp=e=>{
    if(e.code==='Space'||e.key===' '||e.key==='Spacebar'){ _fsSpaceDown=false; vp.style.cursor='default'; if(typeof _fsTargetKey==='function'&&_fsTargetKey()&&!(e.target&&e.target.closest&&e.target.closest('#fs-left-panel button, #fs-left-panel [role="button"]'))) e.preventDefault(); }   /* 16lc-vpcards: a card's button takes its Space */
  };
  /* 16kt: a key-up lost to another window (or a hidden tab) must not leave the pan hand on: every later drag would pan instead of moving the destination */
  if(!window._fsBlurBound){ window._fsBlurBound=true; const _fsLetGo=function(){ if(_fsSpaceDown){ _fsSpaceDown=false; const v=document.getElementById('fs-viewport'); if(v) v.style.cursor='default'; } };
    window.addEventListener('blur',_fsLetGo); document.addEventListener('visibilitychange',function(){ if(document.hidden) _fsLetGo(); }); }
  _fsBoundMouseDown=e=>{
    // Pan on: middle-click anywhere, space+left-click anywhere, or left-click on background
    const onBackground=e.target===vp||e.target.id==='fs-world'||e.target.id==='fs-canvas'||e.target.closest('.screens-visual')||e.target.tagName==='DIV'&&!e.target.closest('.screen-box')&&!e.target.closest('.layer-chip')&&!e.target.closest('[id^="layer"]')&&!e.target.closest('button')&&!e.target.closest('input');
    if(e.button===1||_fsSpaceDown||(e.button===0&&onBackground&&_fsDestDragEvt!==e)){
      e.preventDefault();_fsPanning=true;
      _fsPanStart={x:e.clientX,y:e.clientY};
      _fsPanOrigin={x:fsPanX,y:fsPanY};
      vp.style.cursor='grabbing';
    }
  };
  _fsBoundMouseMove=e=>{
    if(_fsPanning){
      fsPanX=_fsPanOrigin.x+(e.clientX-_fsPanStart.x);
      fsPanY=_fsPanOrigin.y+(e.clientY-_fsPanStart.y);
      fsApplyTransform();
    }
    // Show coords
    const rect=vp.getBoundingClientRect();
    const wx=Math.round((e.clientX-rect.left-fsPanX)/fsZoom);
    const wy=Math.round((e.clientY-rect.top-fsPanY)/fsZoom);
    const lbl=document.getElementById('fs-coord-lbl');
    if(lbl) lbl.textContent=wx+'px, '+wy+'px';
  };
  _fsBoundMouseUp=e=>{
    if(_fsPanning){_fsPanning=false;vp.style.cursor=_fsSpaceDown?'grabbing':'grab';}
  };
  vp.addEventListener('wheel',_fsBoundWheel,{passive:false});
  vp.addEventListener('mousedown',_fsBoundMouseDown);
  window.addEventListener('mousemove',_fsBoundMouseMove);
  window.addEventListener('mouseup',_fsBoundMouseUp);
  document.addEventListener('keydown',_fsBoundKeyDown);
  document.addEventListener('keyup',_fsBoundKeyUp);
}

function fsUnbindEvents(){
  const vp=document.getElementById('fs-viewport');
  if(!vp)return;
  vp._fsBound=false;
  if(_fsBoundWheel) vp.removeEventListener('wheel',_fsBoundWheel);
  if(_fsBoundMouseDown) vp.removeEventListener('mousedown',_fsBoundMouseDown);
  if(_fsBoundMouseMove) window.removeEventListener('mousemove',_fsBoundMouseMove);
  if(_fsBoundMouseUp) window.removeEventListener('mouseup',_fsBoundMouseUp);
  if(_fsBoundKeyDown) document.removeEventListener('keydown',_fsBoundKeyDown);
  if(_fsBoundKeyUp) document.removeEventListener('keyup',_fsBoundKeyUp);
}


// ── renderFsPanel helpers ─────────────────────────────────────────────────────
// Each helper has ONE job. renderFsPanel() just assembles them.

// 1. C / P / R buttons — used on every property row
function _fsCPR(type,pid,sid,n){
  const nn=n==null?'null':n;
  return '<div style="display:flex;gap:3px;flex-shrink:0">'
    +'<button class="cpr-btn" onclick="event.stopPropagation();fsCopyProp(\''+type+'\',\''+pid+'\',\''+sid+'\','+nn+')" title="Copy" aria-label="Copy">C</button>'
    +'<button class="cpr-btn" onclick="event.stopPropagation();fsPasteProp(\''+type+'\',\''+pid+'\',\''+sid+'\','+nn+')" title="Paste" aria-label="Paste">P</button>'
    +'<button class="cpr-btn cpr-reset" onclick="event.stopPropagation();fsResetProp(\''+type+'\',\''+pid+'\',\''+sid+'\','+nn+')" title="Reset" aria-label="Reset">R</button>'
    +'</div>';
}

// 2. One layer card (collapsed/expanded, highlighted if selected)
function _fsLayerCard(s,p,n){
  const v=getL(p.id,s.id,n); if(!v)return '';
  const lsz=getLayerSize(p.id,s.id,n)||{wf:0.5,hf:0.5,xf:0.25,yf:0.25};
  const sw=parseInt(s.w),sh=parseInt(s.h);
  const lw=Math.round(sw*lsz.wf),lh=Math.round(sh*lsz.hf);
  const xf=lsz.xf!==undefined?lsz.xf:(1-lsz.wf)/2;
  const yf=lsz.yf!==undefined?lsz.yf:(1-lsz.hf)/2;
  const lx=Math.round(sw*xf),ly=Math.round(sh*yf);
  const ct=findContent(v);
  const key=p.id+':'+s.id+':'+n;
  if(_fsLayerCollapsed[key]===undefined)_fsLayerCollapsed[key]=true;
  const collapsed=_fsLayerCollapsed[key];
  const isSelL=selLayer&&selLayer.pid===p.id&&selLayer.sid===s.id&&selLayer.n===n;
  const lname=(lsz&&lsz.name)?lsz.name:v;
  const cr=getCrop(p.id,s.id,n);
  const RS='display:flex;align-items:center;justify-content:space-between;margin-bottom:2px';
  return '<div class="fs-sub s-cyan'+(isSelL?' is-selected':'')+'" style="border-left:3px solid '+ct.c+'">'
    // Header — Option C sub-panel
    +'<div class="fs-sub-hdr" data-lckey="'+key+'" onclick="fsPanelSelectLayer(event,\''+p.id+'\',\''+s.id+'\','+n+',this)">'
      +'<span class="fs-layer-num">L'+n+'</span>'
      +'<div style="width:8px;height:8px;border-radius:2px;background:'+ct.c+';flex-shrink:0"></div>'
      +'<h5 style="color:'+(collapsed?'var(--text3)':'var(--n-cyan)')+'">'+_esc(lname.slice(0,16))+'</h5>'
      +'<div class="fs-sub-dot"></div>'
      +'<span style="font-size:10px;color:var(--text3);flex-shrink:0">'+(collapsed?'&#9654;':'&#9660;')+'</span>'
    +'</div>'
    // Body
    +'<div style="display:'+(collapsed?'none':'block')+';padding:8px 10px;border-top:1px solid rgba(255,255,255,.04)">'
      // W H
      +'<div style="'+RS+';margin-top:6px">'
        +'<div style="display:flex;align-items:center;gap:3px">'
          +'<span class="fs-num-lbl">W</span>'
          +'<input type="number" value="'+lw+'" min="67" max="'+sw+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="w" class="fs-num-inp wh" onchange="fsPanelLayerSize(this)" onclick="event.stopPropagation()">'
          +'<span class="fs-num-lbl">H</span>'
          +'<input type="number" value="'+lh+'" min="67" max="'+sh+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="h" class="fs-num-inp wh" onchange="fsPanelLayerSize(this)" onclick="event.stopPropagation()">'
        +'</div>'+_fsCPR('lsize',p.id,s.id,n)
      +'</div>'
      // X Y
      +'<div style="'+RS+';margin-bottom:4px">'
        +'<div style="display:flex;align-items:center;gap:3px">'
          +'<span class="fs-num-lbl">X</span>'
          +'<input type="number" value="'+lx+'" min="0" max="'+sw+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="x" class="fs-num-inp xy" onchange="fsPanelLayerPos(this)" onclick="event.stopPropagation()">'
          +'<span class="fs-num-lbl">Y</span>'
          +'<input type="number" value="'+ly+'" min="0" max="'+sh+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="y" class="fs-num-inp xy" onchange="fsPanelLayerPos(this)" onclick="event.stopPropagation()">'
        +'</div>'+_fsCPR('lpos',p.id,s.id,n)
      +'</div>'
      // CROP
      +'<div style="padding-top:4px;border-top:1px solid rgba(255,255,255,.04)">'
        +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:3px">'
          +'<span class="fs-num-lbl" style="width:auto;letter-spacing:.06em;font-weight:700;color:var(--text2)">CROP</span>'
          +_fsCPR('crop',p.id,s.id,n)
        +'</div>'
        +'<div style="display:flex;align-items:center;gap:3px;margin-bottom:2px">'
          +'<span class="fs-num-lbl">T</span>'
          +'<input type="number" value="'+(cr.t||0)+'" min="0" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="t" class="fs-num-inp crop" onchange="setCropField(this)" onclick="event.stopPropagation()">'
          +'<span class="fs-num-lbl">B</span>'
          +'<input type="number" value="'+(cr.b||0)+'" min="0" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="b" class="fs-num-inp crop" onchange="setCropField(this)" onclick="event.stopPropagation()">'
        +'</div>'
        +'<div style="display:flex;align-items:center;gap:3px">'
          +'<span class="fs-num-lbl">L</span>'
          +'<input type="number" value="'+(cr.l||0)+'" min="0" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="l" class="fs-num-inp crop" onchange="setCropField(this)" onclick="event.stopPropagation()">'
          +'<span class="fs-num-lbl">R</span>'
          +'<input type="number" value="'+(cr.r||0)+'" min="0" data-pid="'+p.id+'" data-sid="'+s.id+'" data-layer="'+n+'" data-dim="r" class="fs-num-inp crop" onchange="setCropField(this)" onclick="event.stopPropagation()">'
        +'</div>'
      +'</div>'
    +'</div>'
  +'</div>';
}

// 3. One screen card
function _fsScreenCard(s,p,isSel,isOverlap){
  const spos=(p.positions&&p.positions[s.id])||{x:0,y:0};
  const rot=getRotation(p.id,s.id);
  const chk=checkRes(s);
  const warn=chk.ok===true||chk.approved?'':'<span style="color:var(--n-amber);font-size:11px" title="'+chk.warning+'">⚠</span>';
  const RS='display:flex;align-items:center;justify-content:space-between;margin-bottom:4px';
  const aoi=getAOI(p.id,s.id);
  const _copiedAOI=window._copiedAOI||null;

  return '<div class="fs-sub s-orange'+(isSel?' is-selected':'')+'" onclick="fsPanelSelectScreen(\''+s.id+'\')">'
    // Header — Option C sub-panel (orange = Screen)
    +'<div class="fs-sub-hdr">'
      +'<div class="fs-sub-strip"></div>'
      +'<div style="width:8px;height:8px;border-radius:2px;flex-shrink:0;background:'+(s.bg?'#555':s.color)+'"></div>'
      +'<h5 style="color:'+(isSel?'var(--n-orange)':isOverlap?'#ff8c42':'var(--text2)')+'">'
        +s.name+(isOverlap?'<span style="font-size:11px;font-weight:800;letter-spacing:.1em;color:#ff8c42;margin-left:6px;display:inline-flex;align-items:center;gap:3px;vertical-align:middle"><svg aria-hidden="true" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="13" height="12" rx="1.5"/><rect x="9" y="6" width="13" height="12" rx="1.5" fill="currentColor" fill-opacity="0.2"/></svg>BLEND</span>':'')
      +'</h5>'+warn
      +'<div class="fs-sub-dot"></div>'
    +'</div>'
    // Body wrapper
    +'<div class="fs-sub-body" style="gap:4px">'
    // W H
    +'<div style="'+RS+'">'
      +'<div style="display:flex;align-items:center;gap:3px">'
        +'<span class="fs-num-lbl">W</span>'
        +'<input type="number" value="'+s.w+'" min="67" max="7680" data-sid="'+s.id+'" data-dim="w" class="fs-num-inp wh" onchange="fsPanelScreenSize(this)" onclick="event.stopPropagation()">'
        +'<span class="fs-num-lbl">H</span>'
        +'<input type="number" value="'+s.h+'" min="67" max="4320" data-sid="'+s.id+'" data-dim="h" class="fs-num-inp wh" onchange="fsPanelScreenSize(this)" onclick="event.stopPropagation()">'
      +'</div>'+_fsCPR('size',p.id,s.id,null)
    +'</div>'
    // X Y
    +'<div style="'+RS+'">'
      +'<div style="display:flex;align-items:center;gap:3px">'
        +'<span class="fs-num-lbl">X</span>'
        +'<input type="number" value="'+spos.x+'" step="1" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="x" class="fs-num-inp xy" onchange="fsPanelPosition(this)" onclick="event.stopPropagation()">'
        +'<span class="fs-num-lbl">Y</span>'
        +'<input type="number" value="'+spos.y+'" step="1" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="y" class="fs-num-inp xy" onchange="fsPanelPosition(this)" onclick="event.stopPropagation()">'
      +'</div>'+_fsCPR('pos',p.id,s.id,null)
    +'</div>'
    // Rotation
    +'<div style="'+RS+'">'
      +'<div style="display:flex;align-items:center;gap:3px">'
        +'<span class="fs-num-lbl">↻</span>'
        +'<input type="number" value="'+rot+'" min="-360" max="360" step="1" data-sid="'+s.id+'" class="fs-num-inp rot" oninput="fsPanelRotation(this)" onblur="scheduleRender();renderFullscreen()" onclick="event.stopPropagation()">'
        +'<span style="font-size:10px;color:var(--text3)">°</span>'
      +'</div>'+_fsCPR('rot',p.id,s.id,null)
    +'</div>'
    // Aspect + EDID
    +'<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">'
      +'<span class="fs-num-lbl">⊞</span>'
      +'<span style="font-size:10px;color:var(--text2);font-family:var(--font-mono)">'+(()=>{const g=(a,b)=>b?g(b,a%b):a;const d=g(parseInt(s.w),parseInt(s.h));return(parseInt(s.w)/d)+'\u2236'+(parseInt(s.h)/d);})()+'</span>'
      +'<span style="font-size:10px;color:var(--text3);margin-left:4px">@ 60Hz</span>'
    +'</div>'
    +'<div style="display:flex;align-items:center;gap:4px;margin-bottom:2px">'
      +'<span class="fs-num-lbl">E</span>'
      +'<input type="text" placeholder="EDID note\u2026" value="'+_esc((p.edidNotes&&p.edidNotes[s.id])||'')+'" data-pid="'+p.id+'" data-sid="'+s.id+'" class="fs-edid-inp" onchange="const _p=presets.find(x=>x.id===this.dataset.pid);if(!_p.edidNotes)_p.edidNotes={};_p.edidNotes[this.dataset.sid]=this.value" onclick="event.stopPropagation()">'
    +'</div>'
    // AOI toggle row
    +'<div class="fs-aoi-section" style="display:flex;align-items:center;gap:6px;margin-top:6px;padding-top:6px;border-top:1px solid rgba(240,192,96,.18)">'
      +'<span style="font-size:10px;color:var(--n-amber);flex:1;font-weight:800;letter-spacing:.12em;text-transform:uppercase">AOI</span>'
      +'<button class="cpr-btn" onclick="event.stopPropagation();fsFitAOIToOutput(\''+p.id+'\',\''+s.id+'\')" title="Fit AOI to full output (Aquilon-style Fit Output Format)" aria-label="Fit AOI to full output (Aquilon-style Fit Output Format)">FIT</button>'
      +'<button class="cpr-btn" onclick="event.stopPropagation();copyAOI(\''+p.id+'\',\''+s.id+'\')" title="Copy AOI" aria-label="Copy AOI">CPY</button>'
      +'<button class="cpr-btn" onclick="event.stopPropagation();pasteAOI(\''+p.id+'\',\''+s.id+'\')" '+(_copiedAOI?'':'disabled style="opacity:.35;cursor:not-allowed;pointer-events:none"')+' title="Paste AOI" aria-label="Paste AOI">PST</button>'
      +'<button class="cpr-btn cpr-reset" onclick="event.stopPropagation();fsResetProp(\'aoi\',\''+p.id+'\',\''+s.id+'\',null)" title="Reset AOI" aria-label="Reset AOI">RST</button>'
      +'<div onclick="event.stopPropagation();toggleAOI(\''+p.id+'\',\''+s.id+'\')" style="width:36px;height:18px;border-radius:999px;background:var(--n-track);border:1px solid '+(aoi?'rgba(77,220,138,.5)':'rgba(255,77,90,.5)')+';box-shadow:var(--n-shadow-inset), inset 0 0 6px '+(aoi?'rgba(77,220,138,.15)':'rgba(255,77,90,.12)')+';cursor:pointer;position:relative;transition:all .22s;flex-shrink:0">'
        +'<div style="position:absolute;top:50%;left:'+(aoi?'21px':'2px')+';width:12px;height:12px;border-radius:50%;background:'+(aoi?'radial-gradient(circle at 30% 30%,#7ff5a8 0%,#4ddc8a 60%,#2bb56b 100%)':'radial-gradient(circle at 30% 30%,#ff8a96 0%,#ff4d5a 60%,#c1212f 100%)')+';box-shadow:0 0 8px '+(aoi?'rgba(77,220,138,.55)':'rgba(255,77,90,.5)')+',1px 1px 3px rgba(0,0,0,.5);transform:translateY(-50%);transition:all .22s cubic-bezier(.4,.2,.2,1.2)"></div>'
      +'</div>'
    +'</div>'
    // AOI region fields (if enabled)
    +(aoi?'<div style="margin-top:5px">'
      +'<div style="font-size:10px;color:var(--n-amber);letter-spacing:.12em;margin-bottom:4px;font-weight:800;text-transform:uppercase">AOI Region</div>'
      +'<div style="display:flex;align-items:center;gap:3px;margin-bottom:2px">'
        +'<span class="fs-num-lbl amber">W</span>'
        +'<input type="number" value="'+aoi.w+'" min="1" max="'+parseInt(s.w)+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="w" class="fs-num-inp amber" onchange="setAOIField(this)" onclick="event.stopPropagation()">'
        +'<span class="fs-num-lbl amber">H</span>'
        +'<input type="number" value="'+aoi.h+'" min="1" max="'+parseInt(s.h)+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="h" class="fs-num-inp amber" onchange="setAOIField(this)" onclick="event.stopPropagation()">'
      +'</div>'
      +'<div style="display:flex;align-items:center;gap:3px">'
        +'<span class="fs-num-lbl amber">X</span>'
        +'<input type="number" value="'+aoi.x+'" min="0" max="'+(parseInt(s.w)-aoi.w)+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="x" class="fs-num-inp amber" onchange="setAOIField(this)" onclick="event.stopPropagation()">'
        +'<span class="fs-num-lbl amber">Y</span>'
        +'<input type="number" value="'+aoi.y+'" min="0" max="'+(parseInt(s.h)-aoi.h)+'" data-pid="'+p.id+'" data-sid="'+s.id+'" data-dim="y" class="fs-num-inp amber" onchange="setAOIField(this)" onclick="event.stopPropagation()">'
      +'</div>'
    +'</div>':'')
  +'</div>'   // close fs-sub-body
  +'</div>';  // close fs-sub
}

// 4. Blend zone row between two overlapping adjacent screens
function _fsBlendRow(s,nextS,overlap){
  const bp=Math.round(overlap.w/Math.min(parseInt(s.w),parseInt(nextS.w))*100);
  const bg=bp>=15&&bp<=25;
  const smallerDimRow=Math.min(parseInt(s.w),parseInt(nextS.w));
  return '<div style="width:100%;box-sizing:border-box;background:rgba(255,140,66,.07);border:1px solid rgba(255,140,66,.4);border-radius:6px;padding:8px 12px;display:flex;flex-direction:column;gap:6px;flex-shrink:0">'
    +'<div style="display:flex;align-items:center;gap:6px">'
      +'<span style="font-size:11px;font-weight:800;color:#ff8c42;letter-spacing:.12em;text-transform:uppercase;display:inline-flex;align-items:center;gap:4px"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="13" height="12" rx="1.5"/><rect x="9" y="6" width="13" height="12" rx="1.5" fill="currentColor" fill-opacity="0.2"/></svg>BLEND</span>'
      +'<span style="font-size:11px;color:var(--text2);flex:1">'+s.name+' ↔ '+nextS.name+'</span>'
      +'<span style="font-size:12px;color:'+(bg?'#2d8a5e':'var(--n-amber)')+'" title="'+bp+'%">'+(bg?'✓':'⚠')+'</span>'
    +'</div>'
    +'<div style="display:flex;align-items:center;gap:6px">'
      +'<span style="font-size:10px;font-weight:700;color:#ff8c42;width:14px">W</span>'
      +'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" value="'+overlap.w+'" data-pid="__PID__" data-sid-a="'+s.id+'" data-sid-b="'+nextS.id+'" style="width:64px;font-size:11px;font-weight:600;padding:4px 6px;border:1px solid rgba(255,140,66,.5);border-radius:5px;background:rgba(255,140,66,.08);color:#ff8c42;outline:none;text-align:center;font-family:var(--font-mono)" onchange="fsSetBlendW(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key===\'Enter\')this.blur()">'
      +'<span style="font-size:10px;color:var(--text3);font-family:var(--font-mono)">px</span>'
      +'<span style="width:8px"></span>'
      +'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="'+bp+'" data-movepid="__PID__" data-movesid="'+nextS.id+'" data-anchorsid="'+s.id+'" data-axis="x" data-smallerdim="'+smallerDimRow+'" data-ispx="0" style="width:48px;font-size:11px;font-weight:600;padding:4px 6px;border:1px solid rgba(255,140,66,.5);border-radius:5px;background:rgba(255,140,66,.08);color:#ff8c42;outline:none;text-align:center;font-family:var(--font-mono)" onchange="fsSetBlendOverlap(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key===\'Enter\')this.blur()">'
      +'<span style="font-size:10px;color:var(--text3);font-family:var(--font-mono)">%</span>'
    +'</div>'
  +'</div>';
}

// 5. renderFsPanel — now just 30 lines that assemble the helpers
// 16hu: the right-hand Properties panel. A picked layer gets the layer panel's Advanced accordion (Position & Size,
// Opacity, Crop, Border, Effects — same markup, same setters, rendered here instead of the floating panel; the lfx
// helpers read their context from #fs-props). Nothing picked → the preset overview: every destination with its BG and
// layer slots, each a click target (pick) and a drop target (fill). The old destination cards are gone with the tools.
function _fsCrumb(p,s,n){
  let h='<div class="fs-crumb"><span class="fs-crumb-c p" title="Preset">'+_esc(p.code||'')+'</span>';
  const parts=['Preset '+String(p.code||'').replace(/^P/i,'')];
  if(s){
    const di=_bdNo(s)-1;   /* 16kx-r3 (K): its number without the backdrops; a backdrop has none */
    h+='<span class="fs-crumb-sep">·</span><span class="fs-crumb-c d" title="'+(di<0?'Backdrop: no destination number':'Destination')+'">'+(di<0?'BD':'D'+String(di+1).padStart(2,'0'))+'</span>';
    parts.push(_esc((typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name));
  }
  if(n){ h+='<span class="fs-crumb-sep">·</span><span class="fs-crumb-c l" title="Layer">L'+n+'</span>'; parts.push('Layer '+n); }
  else if(n===0){ h+='<span class="fs-crumb-sep">·</span><span class="fs-crumb-c l" title="Background">BG</span>'; parts.push('Background'); }   // 16jn
  return h+'<span class="fs-crumb-path" title="'+parts.join(' · ')+'">'+parts.join(' · ')+'</span></div>';
}
function _fsSwatchStyle(ct,fallback){
  if(ct&&ct.img) return 'background:#000 url('+ct.img+') center/cover';
  return 'background:'+((ct&&ct.c)||fallback||'transparent');
}
function renderFsPanel(force){
  const panel=document.getElementById('fs-toolbar');
  if(!panel||!fsPresetId)return;
  const p=presets.find(x=>x.id===fsPresetId);
  if(!p)return;
  const kind=document.getElementById('fs-props-kind');
  const keepScroll=panel.scrollTop;
  if(selLayer&&selLayer.pid===p.id){
    const s=screens.find(x=>x.id===selLayer.sid);
    if(s){
      const n=selLayer.n;
      const existing=document.getElementById('fs-props');
      if(!force&&existing&&existing.dataset.pid===p.id&&existing.dataset.sid===s.id&&String(existing.dataset.n)===String(n)&&_lbPanelBusy(existing)){
        _lfxRefreshGeo(existing,p.id,s.id,n);   // the user is typing in here — never rebuild under the cursor
        return;
      }
      const isBg=(n===0);   // 16jn: the BG is picked like a layer
      if(kind) kind.textContent=isBg?'Background':'Layer';
      const v=(isBg?getBgName(p.id,s.id):getL(p.id,s.id,n))||'', cr=getCrop(p.id,s.id,n);
      const ct=v?findContent(v):null;
      const it=v?_fsMediaItem(v):null; const lm=it?getLayerMedia(p.id,s.id,n):null;
      // 16ia (Omar's order): Source block, Media Info, General, Position & Size, Opacity, Crop, Border, Effects, Filters, Color, Video, Transition
      panel.innerHTML=_fsCrumb(p,s,n).replace(/<\/div>$/,'<button type="button" class="fs-props-back" onclick="_fsClearLayer()" title="Back to the preset overview">◀ Preset</button></div>')
        +'<div id="fs-props" data-pid="'+_esc(p.id)+'" data-sid="'+_esc(s.id)+'" data-n="'+n+'">'
        +_fsSourceBlockHTML(p,s,n,v)
        +_fsInfoSectionsHTML(p,s,n,v)
        +(isBg?_bgsPropsHTML(p,s):_lpAdvancedSection(v,cr,p.id,s.id,n,true))   /* 16li-bgsrc */
        +(it?_fsLookSectionsHTML(p,s,n,it,lm):'')
        +_fsMediaSectionHTML(p,s,n,v)
        +(it&&it.kind==='video'?_fsTransitionSectionHTML(it,lm):'')   // 16ie: fades + In / Out
        +'</div>';
      const fp=document.getElementById('fs-props'); if(fp) fp._rebuild=function(){ renderFsPanel(true); };
      if(!isBg) _fsSizeCropPreview(p.id,s.id,n);   // 16ie
      panel.scrollTop=keepScroll;
      return;
    }
  }
  if(kind) kind.textContent='Preset';
  const nums=getLayerNums(p.id);
  const rows=screens.map((s,si)=>{
    if(_bdIs(s)) return _bdFsRow(p,s,si);   /* 16kx-backdrop */
    { const _cbF=_cbFind(p,s.id); if(_cbF&&_cbF.role==='s') return _cbFsRow(p,s,_cbF); }   /* 16lg-blend (R7): greyed, tied to its master */
    const dname=(typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name;
    const bg=(typeof getBgName==='function')?(getBgName(p.id,s.id)||''):'';
    const pidA=_esc(p.id), sidA=_esc(s.id);
    const lrows=nums.map(n=>{
      const v=getL(p.id,s.id,n)||''; const ct=v?findContent(v):null;
      return '<div class="fs-lrow'+(v?'':' empty')+'" data-pid="'+pidA+'" data-sid="'+sidA+'" data-n="'+n+'" onclick="_fsSelectLayer(\''+pidA+'\',\''+sidA+'\','+n+')" ondragover="_fsCanvasDragOver(event)" ondrop="_fsCanvasDrop(event)" title="'+(v?'Pick this layer':'Drop a source here to fill this layer')+'">'
        +'<span class="fs-lrow-l">L'+n+'</span><span class="fs-lrow-sw" style="'+_fsSwatchStyle(ct,'transparent')+'"></span><span class="fs-lrow-n">'+(v?_esc(v):'— drop a source —')+'</span></div>';
    }).join('');
    return '<div class="fs-drow"><div class="fs-drow-h'+_fsDrowAttrs(p,s)+'><span class="fs-crumb-c d">D'+String(_bdNo(s)).padStart(2,'0')+'</span><span class="fs-drow-name">'+_esc(dname)+'</span><span class="fs-drow-res">'+_esc(s.w+'×'+s.h)+'</span>'+_fsDrowExtras(p,s)+'</div>'
      +'<div class="fs-lrow bgrow'+(bg?'':' empty')+'" data-pid="'+pidA+'" data-sid="'+sidA+'" data-n="0" onclick="_fsSelectLayer(\''+pidA+'\',\''+sidA+'\',0)" ondragover="_fsCanvasDragOver(event)" ondrop="_fsCanvasDrop(event)" title="'+(bg?'Pick the background, it has the same options as a layer':'Drop a source here to make it the BG')+'"><span class="fs-lrow-l">BG</span><span class="fs-lrow-sw" style="'+_fsSwatchStyle(bg?findContent(bg):null,'transparent')+'"></span><span class="fs-lrow-n">'+(bg?_esc(bg):'— drop a source —')+'</span></div>'   /* 16jn (Omar): the BG is a layer too */
      +lrows+'</div>';
  }).join('');
  panel.innerHTML=_fsCrumb(p,null,null)
    +'<div class="fs-props-hint">Pick a layer on the canvas or in this list to edit it. Drop a source on a layer or a BG to fill it, or on an AUX box to set what that AUX shows.</div>'
    +rows;
  panel.scrollTop=keepScroll;
}

function renderFsDeadBar(){
  const bar=document.getElementById('fs-dead-bar');
  if(!bar||!fsPresetId)return;
  const gaps=calcDeadSpaces(fsPresetId);
  if(!gaps.length){bar.style.display='none';return;}
  bar.style.display='flex';
  bar.innerHTML=`
    <span style="font-size:11px;font-weight:800;color:#6488c0;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;margin-right:8px">☰ DEAD SPACE</span>
    <div style="display:flex;gap:8px;align-items:center;overflow-x:auto">
      ${gaps.map(g=>{
        // Flag if gap is suspiciously large (possible alignment error)
        const warn=g.px>500;
        return `<div style="display:flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid rgba(100,140,200,.3);border-radius:5px;background:rgba(100,140,200,.06);white-space:nowrap">
          <span style="font-size:10px;color:var(--text3)">${g.axis==='H'?'↔':'↕'}</span>
          <span style="font-size:11px;color:var(--text2)">${g.a} ↔ ${g.b}</span>
          <span style="font-size:11px;font-weight:700;color:#6488c0">${g.px}px</span>
          ${warn?`<span style="font-size:10px;color:var(--n-amber)" title="Large gap, check alignment">⚠</span>`:''}
        </div>`;
      }).join('')}
      <span style="font-size:11px;color:var(--text3);white-space:nowrap;margin-left:6px;font-style:italic">Dead space = physical gap between destinations · not part of usable canvas</span>
    </div>`;
}

function renderFsBlendBar(){
  const bar=document.getElementById('fs-blend-bar');
  if(!bar||!fsPresetId)return;
  const p=presets.find(x=>x.id===fsPresetId); if(!p) return;
  const overlaps=calcOverlaps(fsPresetId);
  if(!overlaps.length){bar.style.display='none';return;}
  bar.style.display='flex';
  bar.innerHTML=`
    <span style="font-size:11px;font-weight:800;color:#ff8c42;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;margin-right:8px;display:inline-flex;align-items:center;gap:5px"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="13" height="12" rx="1.5"/><rect x="9" y="6" width="13" height="12" rx="1.5" fill="currentColor" fill-opacity="0.2"/></svg>BLEND ZONES</span>
    <div style="display:flex;gap:10px;align-items:center;overflow-x:auto">
      ${overlaps.map(o=>{
        const sa=screens.find(s=>s.name===o.a), sb=screens.find(s=>s.name===o.b);
        if(!sa||!sb) return '';
        // Determine left/right (anchor/move) by position so the inputs wire up correctly.
        const posA=p.positions&&p.positions[sa.id]||{x:0,y:0};
        const posB=p.positions&&p.positions[sb.id]||{x:0,y:0};
        const aIsLeft=posA.x<=posB.x;
        const anchor=aIsLeft?sa:sb, move=aIsLeft?sb:sa;
        const smaller=Math.min(parseInt(sa.w),parseInt(sb.w));
        const pct=Math.round(o.w/smaller*100)||0;
        const ok=pct>=15&&pct<=25;
        return `<div style="display:flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid rgba(255,140,66,.35);border-radius:5px;background:rgba(255,140,66,.06);white-space:nowrap">
          <span style="font-size:11px;color:var(--text2)">${o.a} ↔ ${o.b}</span>
          <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" value="${o.w}" data-pid="${p.id}" data-sid-a="${anchor.id}" data-sid-b="${move.id}" onchange="fsSetBlendW(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key==='Enter')this.blur()" style="width:54px;font-size:11px;font-weight:700;padding:3px 6px;border:1px solid rgba(255,140,66,.5);border-radius:4px;background:rgba(255,140,66,.08);color:#ff8c42;outline:none;text-align:center;font-family:var(--font-mono)">
          <span style="font-size:10px;color:var(--text3);font-family:var(--font-mono)">px</span>
          <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${pct}" data-movepid="${p.id}" data-movesid="${move.id}" data-anchorsid="${anchor.id}" data-axis="x" data-smallerdim="${smaller}" data-ispx="0" onchange="fsSetBlendOverlap(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key==='Enter')this.blur()" style="width:40px;font-size:11px;font-weight:700;padding:3px 6px;border:1px solid rgba(255,140,66,.5);border-radius:4px;background:rgba(255,140,66,.08);color:#ff8c42;outline:none;text-align:center;font-family:var(--font-mono)">
          <span style="font-size:10px;color:var(--text3);font-family:var(--font-mono)">%</span>
          ${ok?'<span style="font-size:12px;color:#2d8a5e" title="Within recommended 15–25%">✓</span>':'<span style="font-size:12px;color:var(--n-amber)" title="15–25% recommended">⚠</span>'}
        </div>`;
      }).join('')}
      <span style="font-size:11px;color:var(--text3);white-space:nowrap;margin-left:6px;font-style:italic">Recommended: 15–25% of output width · Hold Shift to disable snap</span>
    </div>`;
}






// ── renderFullscreen helpers ──────────────────────────────────────────────────

// 1. One layer chip in engineer canvas
function _rfChip(p,s,n,sc,aoiVX,aoiVY,aoiVW,aoiVH){
  const v=getL(p.id,s.id,n); if(!v)return '';
  const ct=findContent(v);
  const lsz=getLayerSize(p.id,s.id,n)||{wf:0.5,hf:0.5,xf:0.25,yf:0.25};
  const wf=lsz.wf,hf=lsz.hf;
  const xf=lsz.xf!==undefined?lsz.xf:(1-wf)/2;
  const yf=lsz.yf!==undefined?lsz.yf:(1-hf)/2;
  const cw=Math.round(aoiVW*wf),ch=Math.round(aoiVH*hf);
  const bnd=_layerPosBounds(p.id,s.id,n,wf,hf);
  const cx=aoiVX+Math.round(aoiVW*Math.max(bnd.minX,Math.min(bnd.maxX,xf)));
  const cy=aoiVY+Math.round(aoiVH*Math.max(bnd.minY,Math.min(bnd.maxY,yf)));
  const isSelL=selLayer&&selLayer.pid===p.id&&selLayer.sid===s.id&&selLayer.n===n;
  const vw=Math.round(parseInt(s.w)*sc),vh=Math.round(parseInt(s.h)*sc);
  const cr=getCrop(p.id,s.id,n)||{t:0,b:0,l:0,r:0};
  const cpTop=Math.round(ch*cr.t/100),cpBot=Math.round(ch*cr.b/100);
  const cpL=Math.round(cw*cr.l/100),cpR=Math.round(cw*cr.r/100);
  const _chipBgF=ct.img?('url('+ct.img+') center/cover no-repeat'):ct.c;
  const fxc=_lfxChipParts(p,s,n,_chipBgF,cx,cy,cw,ch,cpTop,cpBot,cpL,cpR,sc,getShowMode(p.id,s.id)==='show',vh);
  // 16fo: bottom inset is cpBot (it was the visible height — a pre-existing slip
  // that clipped cropped layers in the fullscreen view).
  const clipPath=(cr.t||cr.b||cr.l||cr.r)
    ?'clip-path:inset('+cpTop+'px '+cpR+'px '+cpBot+'px '+cpL+'px'+fxc.round+');':'';
  const pid=p.id,sid=s.id;
  const handles=isSelL
    ?'<div class="lrh lrh-tl" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'tl\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-tr" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'tr\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-bl" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'bl\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-br" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'br\','+vw+','+vh+')"></div>':'';
  return '<div class="layer-chip'+(isSelL?' lsel':'')+'" data-lid="'+n+'" data-pid="'+pid+'" data-sid="'+sid+'"'
    +' style="position:absolute;left:'+cx+'px;top:'+cy+'px;width:'+cw+'px;height:'+ch+'px;'+clipPath+'opacity:1"'
    +' onclick="layerChipClick(event,\''+pid+'\',\''+sid+'\','+n+')"'
    +' ondblclick="openLayerPanelWithMode(event,\''+pid+'\',\''+sid+'\','+n+',\'crop\')"'
    +' onmousedown="startLayerDrag(event,\''+pid+'\',\''+sid+'\','+n+','+vw+','+vh+')">'
    +'<div class="chip-inner" style="background:'+(fxc.bg?'none':_chipBgF)+fxc.innerCss+'">'+fxc.bg+'</div>'
    +handles+'</div>'+fxc.overlay;
}

// 2. One screen box in engineer canvas
function _rfScreenBox(p,s,sc,bounds,pad){
  const spos=(p.positions&&p.positions[s.id])||{x:0,y:0};
  const eff=getEffectiveDims(s,p.id);
  const vx=Math.round((spos.x-(bounds.x/sc))*sc)+pad;
  const vy=Math.round((spos.y-(bounds.y/sc))*sc)+pad;
  // Outer wrapper occupies the EFFECTIVE slot in canvas space.
  const vw=Math.round(eff.w*sc),vh=Math.round(eff.h*sc);
  // Inner screen-box keeps RAW dims so layers/AOI/chips use their native coords,
  // then we rotate it to fit the effective slot.
  const iw=Math.round(parseInt(s.w)*sc),ih=Math.round(parseInt(s.h)*sc);
  const isSel=sel&&sel.sid===s.id;
  const lnums=getLayerNums(p.id).filter(n=>getL(p.id,s.id,n));
  const fsAoiData=getAOI(p.id,s.id);
  const aoiVX=fsAoiData?Math.round(fsAoiData.x/parseInt(s.w)*iw):0;
  const aoiVY=fsAoiData?Math.round(fsAoiData.y/parseInt(s.h)*ih):0;
  const aoiVW=fsAoiData?Math.round(fsAoiData.w/parseInt(s.w)*iw):iw;
  const aoiVH=fsAoiData?Math.round(fsAoiData.h/parseInt(s.h)*ih):ih;
  const chips=lnums.map(n=>_rfChip(p,s,n,sc,aoiVX,aoiVY,aoiVW,aoiVH)).join('');
  const rot=getRotation(p.id,s.id);
  const overrideBg=getPBg(p.id,s.id),overrideColor=getPColor(p.id,s.id);
  const bgStyle=overrideBg?'background:url('+overrideBg+') center/cover no-repeat;'
    :overrideColor?'background:'+overrideColor+';'
    :s.bg?'background:url('+s.bg+') center/cover no-repeat;'
    :'background:'+(s.color||'#1a1a1a')+';';
  const pid=p.id,sid=s.id;
  const aoiHandles=fsAoiData
    ?'<div class="rh rh-tl" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'tl\','+sc+')"></div>'
     +'<div class="rh rh-tr" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'tr\','+sc+')"></div>'
     +'<div class="rh rh-bl" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'bl\','+sc+')"></div>'
     +'<div class="rh rh-br" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'br\','+sc+')"></div>':'';
  // AOI overlay computed against RAW dims (lives inside the rotated inner box).
  const aoiBox=fsAoiData
    ?'<div class="aoi-mask" style="left:0;top:0;width:'+iw+'px;height:'+aoiVY+'px"></div>'
     +'<div class="aoi-mask" style="left:0;top:'+(aoiVY+aoiVH)+'px;width:'+iw+'px;height:'+(ih-aoiVY-aoiVH)+'px"></div>'
     +'<div class="aoi-mask" style="left:0;top:'+aoiVY+'px;width:'+aoiVX+'px;height:'+aoiVH+'px"></div>'
     +'<div class="aoi-mask" style="left:'+(aoiVX+aoiVW)+'px;top:'+aoiVY+'px;width:'+(iw-aoiVX-aoiVW)+'px;height:'+aoiVH+'px"></div>'
     +'<div class="aoi-box" style="left:'+aoiVX+'px;top:'+aoiVY+'px;width:'+aoiVW+'px;height:'+aoiVH+'px">'
     +aoiHandles
     +'<div style="position:absolute;bottom:4px;left:4px;font-size:10px;font-weight:700;color:#e03333;background:rgba(0,0,0,.75);padding:1px 4px;border-radius:2px;pointer-events:none;font-family:var(--font-mono)">'+fsAoiData.w+'x'+fsAoiData.h+'</div>'
     +'</div>':'';
  // Resize/rotate handles stay on the OUTER (effective) wrapper.
  const resizeHandles=fsAoiData?''
    :'<div class="rh rh-tl" onmousedown="fsStartResize(event,\''+sid+'\',\'tl\')"></div>'
     +'<div class="rh rh-tr" onmousedown="fsStartResize(event,\''+sid+'\',\'tr\')"></div>'
     +'<div class="rh rh-bl" onmousedown="fsStartResize(event,\''+sid+'\',\'bl\')"></div>'
     +'<div class="rh rh-br" onmousedown="fsStartResize(event,\''+sid+'\',\'br\')"></div>'
     +'<div class="rot-handle" onmousedown="fsStartRotate(event,\''+sid+'\')"></div>';
  // Click/drag are now on the outer wrapper (effective click target).
  return '<div class="fs-box-wrapper" data-pid="'+pid+'" data-sid="'+sid+'"'
    +' onclick="fsBoxClick(event,\''+pid+'\',\''+sid+'\')"'
    +' onmousedown="fsStartScreenDrag(event,\''+pid+'\',\''+sid+'\')"'
    +' style="position:absolute;left:'+vx+'px;top:'+vy+'px;width:'+vw+'px;height:'+vh+'px;overflow:visible">'
    +'<div class="screen-box'+(isSel?' sel':'')+(fsAoiData?' aoi-on':'')+'" data-pid="'+pid+'" data-sid="'+sid+'"'
    +' style="position:absolute;left:50%;top:50%;width:'+iw+'px;height:'+ih+'px;transform:translate(-50%,-50%)'+(rot?' rotate('+rot+'deg)':'')+';'+bgStyle+'">'
    +'<div class="screen-lbl">'+_esc(s.name)+'</div>'
    +'<div class="screen-res">'+s.w+'x'+s.h+(rot?' '+rot+'\u00b0':'')+'</div>'
    +chips+aoiBox
    +'</div>'
    +resizeHandles
    +'</div>';
}

// 3. Overlap indicators in engineer canvas
function _rfOverlapHtml(p,sc,bounds,pad){
  let html='';
  const pos=p.positions||{};
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      const pa=pos[sa.id]||{x:0,y:0},pb=pos[sb.id]||{x:0,y:0};
      const ea=getEffectiveDims(sa,p.id),eb=getEffectiveDims(sb,p.id);
      const aw=ea.w,ah=ea.h,bw=eb.w,bh=eb.h;
      const ix1=Math.max(pa.x,pb.x),iy1=Math.max(pa.y,pb.y);
      const ix2=Math.min(pa.x+aw,pb.x+bw),iy2=Math.min(pa.y+ah,pb.y+bh);
      if(ix2<=ix1||iy2<=iy1)continue;
      const overlapW=ix2-ix1,overlapH=iy2-iy1;
      const vox=Math.round((ix1-(bounds.x/sc))*sc)+pad;
      const voy=Math.round((iy1-(bounds.y/sc))*sc)+pad;
      const vow=Math.round(overlapW*sc),voh=Math.round(overlapH*sc);
      const isH=overlapW<overlapH;
      const blendPx=isH?overlapW:overlapH;
      const smallerDim=isH?Math.min(aw,bw):Math.min(ah,bh);
      const pct=Math.round(blendPx/smallerDim*100);
      const moveSid=isH?(pa.x<pb.x?sb.id:sa.id):(pa.y<pb.y?sb.id:sa.id);
      const anchorSid=isH?(pa.x<pb.x?sa.id:sb.id):(pa.y<pb.y?sa.id:sb.id);
      const blendAxis=isH?'x':'y';
      const pctColor=pct>=15&&pct<=25?'#2d8a5e':pct<15?'#c47d14':'#e03333';
      html+='<div style="position:absolute;left:'+vox+'px;top:'+voy+'px;width:'+vow+'px;height:'+voh+'px;z-index:20;pointer-events:none;overflow:hidden">'
        +'<div class="overlap-hatch" style="opacity:.5"></div>'
        +'<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">'
          +'<div style="background:rgba(0,0,0,.75);border:1px solid '+pctColor+';border-radius:4px;padding:2px 4px 2px 6px;font-size:10px;font-weight:700;color:'+pctColor+';white-space:nowrap;pointer-events:auto;display:inline-flex;align-items:center;gap:2px" title="Edit overlap %">'
            +'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="'+pct+'"'
            +' data-movepid="'+p.id+'" data-movesid="'+moveSid+'" data-anchorsid="'+anchorSid+'" data-axis="'+blendAxis+'" data-smallerdim="'+smallerDim+'" data-ispx="0"'
            +' onchange="fsSetBlendOverlap(this)" onblur="fsSetBlendOverlap(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key===\'Enter\')this.blur()"'
            +' style="width:28px;background:transparent;border:none;color:'+pctColor+';font:inherit;text-align:right;outline:none;padding:0">'
            +'<span>%'+(pct>=15&&pct<=25?' \u2713':pct<15?' \u2191':' \u2193')+'</span>'
          +'</div>'
        +'</div>'
      +'</div>';
    }
  }
  return html;
}

// 4. Dead space lines in engineer canvas
function _rfDeadHtml(p,sc,bounds,pad){
  let html='';
  const pos=p.positions||{};
  const blue='rgba(100,160,255,';
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      const pa=pos[sa.id]||{x:0,y:0},pb=pos[sb.id]||{x:0,y:0};
      const ea=getEffectiveDims(sa,p.id),eb=getEffectiveDims(sb,p.id);
      const aw=ea.w,ah=ea.h,bw=eb.w,bh=eb.h;
      // Horizontal
      const hAB=pa.x+aw<pb.x,hBA=pb.x+bw<pa.x;
      if(hAB||hBA){
        const lp=hAB?pa:pb,rp=hAB?pb:pa,lw=hAB?aw:bw,lh=hAB?ah:bh,rh=hAB?bh:ah;
        const gap=rp.x-(lp.x+lw),sY1=Math.max(lp.y,rp.y),sY2=Math.min(lp.y+lh,rp.y+rh);
        const rightSid=hAB?sb.id:sa.id;
        const leftSid=hAB?sa.id:sb.id;
        if(gap>0&&sY2>sY1&&!screens.some((so,k)=>{if(k===i||k===j)return false;const po=pos[so.id]||{x:0,y:0};const eo=getEffectiveDims(so,typeof pid!=='undefined'?pid:(typeof p!=='undefined'&&p?p.id:undefined));return po.x+eo.w>lp.x+lw&&po.x<rp.x&&po.y+eo.h>sY1&&po.y<sY2;})){
          const x1v=Math.round((lp.x+lw-(bounds.x/sc))*sc)+pad;
          const x2v=Math.round((rp.x-(bounds.x/sc))*sc)+pad;
          const yv=Math.round(((sY1+sY2)/2-(bounds.y/sc))*sc)+pad;
          const gV=x2v-x1v;
          html+='<div style="position:absolute;left:'+x1v+'px;top:'+(yv-12)+'px;width:'+gV+'px;height:24px;pointer-events:none;z-index:15">'
            +'<div style="position:absolute;top:50%;left:0;right:0;height:1px;background:'+blue+'.5)"></div>'
            +'<div style="position:absolute;left:0;top:50%;transform:translateY(-50%);border-top:4px solid transparent;border-bottom:4px solid transparent;border-right:6px solid '+blue+'.7)"></div>'
            +'<div style="position:absolute;right:0;top:50%;transform:translateY(-50%);border-top:4px solid transparent;border-bottom:4px solid transparent;border-left:6px solid '+blue+'.7)"></div>'
            +'<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.8);border:1px solid '+blue+'.4);border-radius:3px;padding:1px 4px 1px 5px;font-size:11px;font-weight:700;color:'+blue+'.9);white-space:nowrap;pointer-events:auto;display:inline-flex;align-items:center;gap:1px" title="Edit gap (px)">'
              +'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" value="'+gap+'"'
              +' data-pid="'+p.id+'" data-movesid="'+rightSid+'" data-leftsid="'+leftSid+'" data-axis="x"'
              +' onchange="fsSetDeadSpace(this)" onblur="fsSetDeadSpace(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key===\'Enter\')this.blur()"'
              +' style="width:36px;background:transparent;border:none;color:'+blue+'.9);font:inherit;text-align:right;outline:none;padding:0">'
              +'<span>px</span>'
            +'</div>'
          +'</div>';
        }
      }
      // Vertical
      const vAB=pa.y+ah<pb.y,vBA=pb.y+bh<pa.y;
      if(vAB||vBA){
        const tp=vAB?pa:pb,bp2=vAB?pb:pa,tw=vAB?aw:bw,th=vAB?ah:bh,bww=vAB?bw:aw;
        const gap=bp2.y-(tp.y+th),sX1=Math.max(tp.x,bp2.x),sX2=Math.min(tp.x+tw,bp2.x+bww);
        const botSid=vAB?sb.id:sa.id;
        const topSid=vAB?sa.id:sb.id;
        if(gap>0&&sX2>sX1&&!screens.some((so,k)=>{if(k===i||k===j)return false;const po=pos[so.id]||{x:0,y:0};const eo=getEffectiveDims(so,typeof pid!=='undefined'?pid:(typeof p!=='undefined'&&p?p.id:undefined));return po.y+eo.h>tp.y+th&&po.y<bp2.y&&po.x+eo.w>sX1&&po.x<sX2;})){
          const y1v=Math.round((tp.y+th-(bounds.y/sc))*sc)+pad;
          const y2v=Math.round((bp2.y-(bounds.y/sc))*sc)+pad;
          const xv=Math.round(((sX1+sX2)/2-(bounds.x/sc))*sc)+pad;
          const gV=y2v-y1v;
          html+='<div style="position:absolute;left:'+(xv-12)+'px;top:'+y1v+'px;width:24px;height:'+gV+'px;pointer-events:none;z-index:15">'
            +'<div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:'+blue+'.5)"></div>'
            +'<div style="position:absolute;top:0;left:50%;transform:translateX(-50%);border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:6px solid '+blue+'.7)"></div>'
            +'<div style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);border-left:4px solid transparent;border-right:4px solid transparent;border-top:6px solid '+blue+'.7)"></div>'
            +'<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,.8);border:1px solid '+blue+'.4);border-radius:3px;padding:1px 4px 1px 5px;font-size:11px;font-weight:700;color:'+blue+'.9);white-space:nowrap;pointer-events:auto;display:inline-flex;align-items:center;gap:1px" title="Edit gap (px)">'
              +'<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" value="'+gap+'"'
              +' data-pid="'+p.id+'" data-movesid="'+botSid+'" data-leftsid="'+topSid+'" data-axis="y"'
              +' onchange="fsSetDeadSpace(this)" onblur="fsSetDeadSpace(this)" onclick="event.stopPropagation()" onfocus="this.select()" onkeydown="if(event.key===\'Enter\')this.blur()"'
              +' style="width:36px;background:transparent;border:none;color:'+blue+'.9);font:inherit;text-align:right;outline:none;padding:0">'
              +'<span>px</span>'
            +'</div>'
          +'</div>';
        }
      }
    }
  }
  return html;
}
/* 16lm-cvtitle (the full test's minor 13, Omar 2026-10-14 "build it"): the Advanced title line reads the canvas size the top bar
   and the status bar show (CANVAS W x H), as it already did with a backdrop. totalW() adds every destination's width, so a 3240 px
   blend read 3840 x 1080. Desktop only; an empty canvas box falls back to the sum, as before. */
function _fsCvShown(){  const w=document.getElementById('cv-w'), h=document.getElementById('cv-h'); return !!(w&&h&&parseInt(w.value,10)>0&&parseInt(h.value,10)>0); }
function renderFullscreen(){
  if(!fsPresetId)return;
  try{ _cbNorm(); }catch(e){}   /* 16lg-blend (R2) */
  try{ _cbSelDrop(); }catch(e){}   /* 16lg-blend-fix (D5) */
  try{ _cbRotSync(); }catch(e){}   /* 16lg-blend-fix2 (R1) */
  let p=presets.find(x=>x.id===fsPresetId);
  if(!p){ if(!presets.length){ closeFullscreen(); return; } fsPresetId=presets[0].id; p=presets[0]; }   // the tile's trash removed the picked preset

  document.getElementById('fs-title').textContent=p.code+' '+p.name;
  renderFsPresetList();
  _fsRenderSources();
  document.getElementById('fs-subtitle').textContent=_bdNoBd(screens).length+' screens · '+((_bdDrawn||_fsCvShown())?(document.getElementById('cv-w').value+'×'+document.getElementById('cv-h').value):(totalW()+'×'+totalH()))+'px';   /* 16kx-backdrop: the canvas size, backdrops left out */

  const vp=document.getElementById('fs-viewport');
  const canvasW=_bdDrawW(parseInt(document.getElementById('cv-w').value)||totalW());
  const canvasH=_bdDrawH(parseInt(document.getElementById('cv-h').value)||totalH());   /* 16kx-backdrop */
  const tileW=Math.max(640,((vp&&vp.clientWidth)||1000)-52);   // 16ir: fills the viewport edge to edge (16 px margins) at 100%
  const sc=tileW/Math.max(1,canvasW);
  _fsTileSc=sc;
  const canvasVW=Math.max(80,Math.round(canvasW*sc)), canvasVH=Math.max(40,Math.round(canvasH*sc));
  const tp=p.minimized?Object.assign(Object.create(p),{minimized:false}):p;   // always expanded here
  let html=_rcPresetRow(tp,sc,canvasVW,canvasVH);
  // no preset reordering inside the tile: source cards are the only drag here
  html=html.replace(' ondragover="presetDragOver(event)" ondrop="presetDrop(event,\''+p.id+'\')"','')
           .replace('draggable="true" ondragstart="presetDragStart(event,\''+p.id+'\')" ondragend="presetDragEnd()" ','');

  const canvas=document.getElementById('fs-canvas');
  canvas.style.width=''; canvas.style.height='';
  canvas.innerHTML=html;
  _lbnSync();   /* 16kt: settle the narrow-header ladder before this frame is painted */
  _fsMountVideos();   // 16hy: <video> in every chip / box that holds one, then the timeline
  renderFsPanel();
}

// Sync the lock-toggle UI (button class, knob icon, label, fit-canvas
// button visibility) to the current fsCanvasLocked state. Called from
// fsToggleLock and from openFullscreen so the static HTML doesn't drift
// out of sync with the actual lock state across Engineer sessions.
function _fsSyncLockUI(){
  const btn=document.getElementById('fs-lock-btn');
  if(btn){
    btn.classList.toggle('locked',fsCanvasLocked);
    const knob=btn.querySelector('.n-lock-knob');
    if(knob) knob.innerHTML=fsCanvasLocked
      ?'<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
      :'<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>';
    const lbl=btn.querySelector('.n-lock-label');
    if(lbl) lbl.textContent=fsCanvasLocked?'Lock':'Free';
  }
  const fitBtn=document.getElementById('fs-fit-canvas-btn');
  if(fitBtn) fitBtn.style.display=fsCanvasLocked?'none':'';
}

// ── Preset prev/next navigation ───────────────────────────────────────────────
function fsNavPreset(dir){
  const idx=presets.findIndex(p=>p.id===fsPresetId);
  if(idx<0)return;
  const next=presets[idx+dir];
  if(!next)return;
  fsPresetId=next.id;
  sel=null;
  selLayer=null;
  renderFullscreen();
  renderFsPanel();
  fsFitScreen();
}
function fsToggleLabels(){
  _fsLabelsHidden=!_fsLabelsHidden;
  const btn=document.getElementById('fs-labels-btn');
  if(btn){
    btn.style.color=_fsLabelsHidden?'#555':'#9aa0aa';
    btn.style.borderColor=_fsLabelsHidden?'#222':'#2a2a2a';
  }
  // Toggle visibility of all .screen-lbl and .screen-res elements
  const canvas=document.getElementById('fs-canvas');
  if(!canvas)return;
  canvas.querySelectorAll('.screen-lbl,.screen-res,.screen-coord').forEach(el=>{
    el.style.opacity=_fsLabelsHidden?'0':'';
  });
}

function fsPanelToggleLayer(e, el){
  e.stopPropagation();
  const key = el.dataset.lckey;
  if(!key) return;
  _fsLayerCollapsed[key] = !_fsLayerCollapsed[key];
  renderFsPanel();
}
function bbClosePods(){
  BB_PODS.forEach(n=>{
    const pop=document.getElementById('bb-pop-'+n);
    const btn=document.getElementById('bb-btn-'+n);
    if(pop) pop.classList.remove('open');
    if(btn) btn.classList.remove('active');
  });
}

// ── Engineer mode right panel ─────────────────────────────────────────────────

// Preset list renderer
// 16hu: the preset strip along the bottom — one row, scrolls sideways. Code pill + name + "N dst · N L".
// (The old left-hand rail with mini canvases is gone; the canvas itself shows the picked preset.)
// 16hw: the Preset tab of the right-hand panel — the pip cards Omar liked from the old rail (aspect-correct mini
// canvas with a pip per filled layer, DSM / AUX toggles), sized to the panel. Click a card to put it on the canvas.
function renderFsPresetList(){
  const el=document.getElementById('fs-preset-list');
  if(!el)return;
  // 16io: each card's preview is a CLONE of the centre tile — the same screen boxes, layer chips, overlap / dead-space /
  // blend marks and the AUX band, drawn at the tile's own scale and shrunk with a CSS transform so nothing re-flows.
  const prevW=Math.max(172,(el.clientWidth||312)-40);
  const vp=document.getElementById('fs-viewport');
  const canvasW=_bdDrawW(parseInt(document.getElementById('cv-w').value)||totalW());
  const canvasH=_bdDrawH(parseInt(document.getElementById('cv-h').value)||totalH());   /* 16kx-backdrop */
  const tileW=Math.max(640,((vp&&vp.clientWidth)||1000)-52);   // same formula as renderFullscreen (16ir)
  const sc=tileW/Math.max(1,canvasW);
  const canvasVW=Math.max(80,Math.round(canvasW*sc)), canvasVH=Math.max(40,Math.round(canvasH*sc));
  const rowW=canvasVW+20;
  const k=prevW/rowW;
  const dsmCount=dsms.length;

  el.innerHTML=`<div style="padding:10px;display:flex;flex-direction:column;gap:6px">`+
  presets.map((p,idx)=>{
    const isActive=p.id===fsPresetId;
    initStripPositions(p.id);
    const pos=p.positions||{};
    const bgFlags=_bgNeighbors(pos,p.id);
    const boxes=screens.map(s=>_rcScreenBox(p,s,pos,sc,bgFlags[s.id])).join('');
    const vis='<div class="screens-visual"><div style="position:relative;width:'+canvasVW+'px;height:'+canvasVH+'px;overflow:visible">'+boxes+_rcOverlapVis(pos,sc,p.id)+_rcDeadVis(pos,sc,p.id)+_rcBlendGroups(pos,sc,p.id)+'</div></div>'+renderDSMVisual(p,sc,canvasVW);

    const dsmRow=dsmCount>0?`<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px;margin-top:6px">
      ${dsms.map(d=>{
        const on=getDSMOn(p.id,d.id);
        return `<button class="dsm-toggle${on?' dsm-on':''}"
          onclick="event.stopPropagation();actions.toggleDSM('${p.id}','${d.id}');renderFsPresetList()"
          title="${on?'Turn off':'Turn on'} ${_esc(d.name)}" aria-label="${on?'Turn off':'Turn on'} ${_esc(d.name)}">${_esc(d.name)}</button>`;
      }).join('')}
    </div>`:'';

    return `<div class="fs-pcard${isActive?' on':''}" onclick="fsSwitchPreset('${p.id}')" title="${_esc(p.code+' '+p.name)}">
      <div style="display:flex;align-items:center;gap:7px;margin-bottom:6px">
        <div class="fs-pcard-code">${_esc(p.code)}</div>
        <div class="fs-pcard-name">${_esc(p.name)}</div>${_fsPresetHasVideo(p)?'<span class="fs-pcard-play" title="Holds video">▶</span>':''}
      </div>
      <div class="fs-pcard-clone" style="width:${prevW}px"><div class="preset-row fs-pcard-row" style="width:${rowW}px;min-width:0;margin:0;zoom:${k}">${vis}</div></div>
      ${dsmRow}
    </div>`;
  }).join('')+`</div>`;
  // shapes only: no selection outlines carried over from the tile
  el.querySelectorAll('.fs-pcard-clone .sel,.fs-pcard-clone .lsel').forEach(function(e){ e.classList.remove('sel','lsel'); });
}
/* W2: 1 to 9 on the Advanced page. Called from the Advanced key handler, inside its text-box guard. */
function _wayPresetKey(e){
  if(!fsPresetId||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return;
  if(!/^[1-9]$/.test(e.key)||!Array.isArray(presets)||!presets.length) return;
  if(_wayWindowUp()) return;
  const idx=parseInt(e.key,10);
  if(idx>presets.length) return;   /* above the preset count the key does nothing, as in Simple */
  e.preventDefault();
  const p=presets[idx-1]; if(!p) return;
  if(p.id!==fsPresetId) fsSwitchPreset(p.id);
  _wayCardIntoView(p.id);
}
/* W1: put the preset's card where it can be seen. Its own scrollTop only: scrollIntoView would also scroll the Simple
   canvas and the window behind the page. */
function _wayCardIntoView(pid){
  const list=document.getElementById('fs-preset-list');
  if(!list||!list.clientHeight) return;
  const i=presets.findIndex(function(x){ return x.id===pid; }); if(i<0) return;
  const card=list.querySelectorAll('.fs-pcard')[i]; if(!card) return;
  const lr=list.getBoundingClientRect(), cr=card.getBoundingClientRect();
  if(cr.top<lr.top+4) list.scrollTop+=cr.top-lr.top-8;
  else if(cr.bottom>lr.bottom-4) list.scrollTop+=Math.min(cr.top-lr.top-8,cr.bottom-lr.bottom+8);
}
/* 16lc-vpcards: the panel is Wire > Simple's sections with the I/O Patch cards (_fsPanelHTML); each section ends with its + Add card (I/O's
   wireframe, rule 16la T; it replaces 16jo's dashed card, which did what the + did). The panel is drawn again only when something on it
   changed (a card's name, resolution, connector, colour, picture or number, a card added or removed, the tab, a section opened or closed);
   then the focus comes back to the same control of the same card, and a press held inside the panel is let finish first. A drag keeps the
   DOM it started from (16hu). */
function _fsRenderSources(force){
  const el=document.getElementById('fs-source-list'); if(!el) return;
  _fsTrashSync();   /* VPADV A7 */
  _lbcCloneCss();
  if(_fsDragNow&&!force) return;
  const html=_fsPanelHTML();
  _lbgSbFit('fs');   /* 16lc-vpcards-fix (G): also once the panel is shown (the first draw comes while it is hidden) */
  if(!force&&html===_fsSrcSig&&el.children.length) return;   /* nothing changed: keep the DOM (a drag, a playing preview, the focus) */
  if(_lbcLater(el,function(){ _fsRenderSources(force); })) return;
  _fsSrcSig=html;
  const spot=_iogSpot(el,document.activeElement), spot2=spot?null:_lbcSpot2(el);
  el.innerHTML=html;
  if(spot) _iogRefocus(el,spot); else _lbcRefocus2(el,spot2);
}
function _fsGeomRefresh(pm){
  const s=screens.find(function(x){ return x.id===pm.sid; }); if(!s) return; const lm=getLayerMedia(pm.pid,pm.sid,pm.n);
  const el=_fsPickedEl();
  if(el){
    if(pm.n){ const chip=el.closest('.layer-chip'); if(chip) _fsApplyFit(el,chip,pm.it,lm,s,pm.pid,pm.sid,pm.n); }
    else { const host=el.parentElement; const box=host&&host.closest('.screen-box'); if(box){ const gB=_fsMediaGeom(pm.it,lm,parseInt(s.w),parseInt(s.h),true); const kB=(parseFloat(box.style.width)||box.offsetWidth||1)/Math.max(1,parseInt(s.w)); if(gB){ _fsPlaceMedia(el,gB,kB,'position:absolute;pointer-events:none;background:transparent;z-index:-1;'); el.style.filter=_fsLookFilter(lm); _fsOutline(host,gB,kB); } } }
  }
  const box=_fsLayerBoxPx(pm.pid,pm.sid,pm.n,s); const g=_fsMediaGeom(pm.it,lm,box.lw,box.lh,!pm.n); if(g) _fsGeomVizUpdate(g);
  const chk=document.getElementById('fs-geom-check'); if(chk) chk.innerHTML=_fsSizeCheckText(pm.it,pm.pid,pm.sid,pm.n);
}
// the crop window drawn over the Source thumbnail
function _fsCropRectHTML(p,s,n,it){ if(!it||!it.media||!it.media.w) return ''; const lm=getLayerMedia(p.id,s.id,n); const c=_fsCropRect(lm,it.media.w,it.media.h); if(c.full) return ''; const W=it.media.w,H=it.media.h; return '<div class="fs-crop-rect" style="left:'+(c.x/W*100).toFixed(2)+'%;top:'+(c.y/H*100).toFixed(2)+'%;width:'+(c.w/W*100).toFixed(2)+'%;height:'+(c.h/H*100).toFixed(2)+'%" title="Source crop '+c.w+'\u00d7'+c.h+' at '+c.x+','+c.y+'"></div>'; }
// one accordion section in the layer panel's idiom (.lfx-acc), optionally with copy / paste / reset
function _fsAccHTML(key,title,body,tools){
  const t=tools?'<span class="lfx-tools" onclick="event.stopPropagation()"><button type="button" title="Copy this section" aria-label="Copy section" onclick="_fsSecAction(\'copy\',\''+key+'\')">'+_FS_TOOLS_SVG.copy+'</button><button type="button" title="Paste into this section" aria-label="Paste section" onclick="_fsSecAction(\'paste\',\''+key+'\')">'+_FS_TOOLS_SVG.paste+'</button><button type="button" title="Reset this section" aria-label="Reset section" onclick="_fsSecAction(\'reset\',\''+key+'\')">'+_FS_TOOLS_SVG.reset+'</button></span>':'';
  return '<div class="lfx-acc'+(_lfxOpen[key]?' open':'')+'" data-sec="'+key+'"><div class="lfx-hd" onclick="_lfxToggleSec(\''+key+'\')" title="Expand or collapse"><span class="lfx-ttl">'+title+'</span>'+t+'<span class="lfx-chev" aria-hidden="true">&#9660;</span></div><div class="lfx-body">'+body+'</div></div>';
}
// the Video / Image section: size check, fit, transport, scope, In / Out, speed, level
// 16ie: Geometry (Omar: "video should technically be geometry") — resize mode + size check. Playback lives in the timeline.
function _fsMediaSectionHTML(p,s,n,v){
  const it=v?_fsMediaItem(v):null; if(!it) return '';
  const lm=getLayerMedia(p.id,s.id,n); const isBg=(n===0);
  if(isBg&&typeof _bgsRec==='function'&&_bgsRec(p,s)) return '';   /* 16li-fix (D4): a SOURCE BG is drawn whole in its box (Position & Size); the crop / fit of a filled BG does not apply to it */
  const mw=(it.media&&it.media.w)||0, mh=(it.media&&it.media.h)||0;
  if(!mw||!mh) return _fsAccHTML('geometry','Source crop','<div class="lfx-hint">No size on this media yet, re-add the file on the Video tab.</div>',true);
  const box=_fsLayerBoxPx(p.id,s.id,n,s); const g=_fsMediaGeom(it,lm,box.lw,box.lh,isBg); const cr=g.crop;
  const fitLabel={fit:'Scale to fit',fill:'Scale to fill',stretch:'Stretch',native:'1:1 native'}[lm.fit]||'Scale to fit';
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  const R=function(k,label,val,min,max,unit,title){ return '<div class="fs-geom-row"><span class="lfx-lbl" title="'+title+'">'+label+'</span><input type="range" class="fs-range fs-geom" data-k="'+k+'" min="'+min+'" max="'+max+'" step="1" value="'+val+'" oninput="_fsGeomLive(this)" onpointerdown="_lfxFocus()" onchange="_fsGeomCommit(this)" aria-label="'+label+'"><input class="lfx-inp fs-num fs-geom" data-k="'+k+'" type="number" step="1" value="'+val+'" onfocus="_lfxFocus()" oninput="_fsGeomLive(this)" onchange="_fsGeomCommit(this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"><span class="fs-unit">'+unit+'</span></div>'; };
  let body='';
  if(isBg) body+=_fsGeomVizHTML(g,it,true)+'<div class="fs-geom-row"><span class="lfx-lbl">Resize mode</span><span class="fs-info fs-geom-span">1:1 native · the BG stays at source size</span></div>';
  else if(!_lfxLock) body+='<div class="fs-geom-row"><span class="lfx-lbl">Resize mode</span><div class="sys-pill clickable fs-fitpill fs-geom-span" data-sys-field="fs-fit" data-sys-value="'+_esc(lm.fit||'fit')+'" onclick="_sysOpenDropdown(this)" title="Aspect is unlocked: how the crop sits in a window of a different shape"><span class="pill-label">'+fitLabel+'</span>'+chev+'</div></div>';
  body+=R('cl','Crop left',cr.x,0,mw-1,'px','Left edge of the window on the source, source pixels')
    +R('cr','Crop right',cr.x+cr.w,1,mw,'px','Right edge, source pixels')
    +R('ct','Crop top',cr.y,0,mh-1,'px','Top edge, source pixels')
    +R('cb','Crop bottom',cr.y+cr.h,1,mh,'px','Bottom edge, source pixels')
    +'<div class="fs-geom-actions"><button type="button" class="lfx-tog" onclick="_fsGeomReset(\'crop\')"'+(cr.full?' disabled':'')+'>Full picture</button></div>'
    +(isBg?'<div class="fs-check"><div class="t">Size check</div><div class="m" id="fs-geom-check">'+_fsSizeCheckText(it,p.id,s.id,n)+'</div></div>':'')
    +'<div class="lfx-hint">'+(isBg?'Crop, then it lands 1:1 in the destination. Simple shows the same slice.':(_lfxLock?'A window on the source. While the aspect is locked the layer follows the crop’s shape, so a push-in is just a tighter crop.':'A window on the source. Aspect unlocked: Resize mode says how it sits in the layer.'))+'</div>';
  return _fsAccHTML('geometry','Source crop',body,true);
}
// the crop preview box in the Advanced panel is sized from the stored crop (the floating panel does this in its own wiring)
function _fsSizeCropPreview(pid,sid,n){
  const fp=document.getElementById('fs-props'); if(!fp) return;
  const inner=fp.querySelector('#lp-crop-inner'); if(!inner) return;
  const cr=getCrop(pid,sid,n)||{};
  inner.style.top=(cr.t||0)+'%'; inner.style.left=(cr.l||0)+'%'; inner.style.width=(100-(cr.l||0)-(cr.r||0))+'%'; inner.style.height=(100-(cr.t||0)-(cr.b||0))+'%';
}

// Filters then Color (Omar's order), each with copy / paste / reset
function _fsLookSectionsHTML(p,s,n,it,lm){
  const slider=function(k,label,min,max,unit,val){ return '<div class="lfx-row"><span class="lfx-lbl">'+label+'</span><span class="fs-sl"><input type="range" class="fs-range" data-k="'+k+'" min="'+min+'" max="'+max+'" value="'+val+'" oninput="_fsLook(this)" onchange="_lfxCommit()" aria-label="'+label+'"><input class="lfx-inp fs-num" data-k="'+k+'" type="number" min="'+min+'" max="'+max+'" value="'+val+'" oninput="_fsLook(this)" onchange="_lfxCommit()" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"><span class="lfx-lbl">'+unit+'</span></span></div>'; };
  const tog=function(k,label,on){ return '<div class="lfx-row"><span class="lfx-lbl">'+label+'</span><button type="button" class="lfx-tog'+(on?' on':'')+'" onclick="_fsToggleLook(\''+k+'\')" aria-pressed="'+on+'">'+(on?'ON':'OFF')+'</button></div>'; };
  const filterBody=tog('bw','B&amp;W',lm.bw)+tog('neg','Negative',lm.neg)+tog('sepia','Sepia',lm.sepia)+'<div class="lfx-hint">Solarize has no browser equivalent, so it is not offered.</div>';
  const colorBody=slider('hue','Hue',-180,180,'°',lm.hue)+slider('sat','Saturation',-100,100,'%',lm.sat)+slider('bri','Brightness',-100,100,'%',lm.bri)+slider('con','Contrast',-100,100,'%',lm.con)
    +'<div class="lfx-hint">A scaler\'s colour controls, shown here only. Simple keeps the plain picture.</div>';
  return _fsAccHTML('filters','Filters',filterBody,true)+_fsAccHTML('color','Color',colorBody,true);
}
// the Source block pinned above the sections: big thumbnail + a dropdown to swap the layer's source in place
function _fsSourceBlockHTML(p,s,n,v){
  const ct=v?findContent(v):null; const it=v?_fsMediaItem(v):null; const isVid=!!(it&&it.kind==='video');
  const pic=(it&&it.img)?it.img:((ct&&ct.img)?ct.img:'');
  const thumb=pic?('background:#000 url('+pic+') center/cover'):(ct?'background:'+(ct.c||'#636870'):'background:#0a0d12');
  const names=_fsSourceNames(); const media=(Array.isArray(customLibrary)?customLibrary:[]).filter(function(c){ return c&&c.kind; }).map(function(c){ return c.l; });
  const common=CONTENT.map(function(c){ return c.l; }); const images=names.filter(function(x){ return media.indexOf(x)<0&&common.indexOf(x)<0; });
  const chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  const body='<div class="fs-srcblk"><div class="fs-srcblk-thumb" data-src="'+_esc(v||'')+'" style="'+thumb+'">'+(v?'':'<span class="fs-srcblk-empty">'+(n?'Empty layer':'No background')+'</span>')+(isVid?_fsPreviewBtnHTML():'')+(v&&!pic?'<span class="fs-srcblk-name">'+_esc(v)+'</span>':'')+_fsCropRectHTML(p,s,n,it)+'</div>'
    +'<div class="fs-srcblk-row"><span class="lfx-lbl">Source</span><div class="sys-pill clickable fs-srcpill'+(v?'':' empty')+'" data-sys-field="fs-source" data-sys-value="'+_esc(v||'')+'" onclick="_sysOpenDropdown(this)" title="Pick the source for this layer, click again to close"><span class="pill-label">'+(v?_esc(v):'— none —')+'</span>'+chev+'</div></div></div>';
  return _fsAccHTML('source','Source',body,false);   // 16id (Omar): a section like the rest, expand to use, collapse to get it out of the way
}
// Media Info (read-only) and General (layer name, source name, colour tag, notes)
function _fsInfoSectionsHTML(p,s,n,v){
  const it=v?_fsMediaItem(v):null; const ct=v?findContent(v):null; const m=(it&&it.media)||null;
  const row=function(label,val){ return '<div class="lfx-row"><span class="lfx-lbl">'+label+'</span><span class="fs-info">'+val+'</span></div>'; };
  let info='';
  if(m){
    const isV=it.kind==='video';
    const audio=m.hasAudio?('yes'+(m.acodec?' · '+m.acodec:'')+(m.channels?' · '+m.channels+' ch':'')+(m.sampleRate?' · '+(Math.round(m.sampleRate/100)/10)+' kHz':'')):'no';
    const store=m.path?'<span class="fs-info" title="'+_esc(m.path)+'">'+_esc(m.path)+'</span>':(_fsMediaUrl(v)?'<span class="fs-info">'+((window.lookbookNative&&window.lookbookNative.isDesktop)?'in this app (added before paths were recorded, re-add to record it)':'in this app (browser storage, no path)')+'</span>':'<span class="fs-info"><b class="warn">missing, relink on the Video tab</b></span>');
    info=row('Kind',isV?'Video':'Image')+row('Dimension',(m.w||'?')+'×'+(m.h||'?')+(isV&&m.fps?' · '+m.fps:''))
      +(isV?row('Duration',m.dur?_fsFmtTime(m.dur):'—')+row('Codecs',(m.vcodec||'—')+(m.acodec?' / '+m.acodec+(m.channels?' ('+m.channels+' ch)':''):''))+row('Bit depth',m.bitDepth?m.bitDepth+'-bit':'—')+row('Audio',audio):'')
      +row('Type',_fsFmtType(m.type))+row('Size',m.size?(m.size/1048576).toFixed(1)+' MB':'—')+row('File',_esc(m.fileName||'—'))
      +'<div class="lfx-row"><span class="lfx-lbl">Storage</span>'+store+'</div>';
  } else if(v){
    const meta=(typeof _wireGetSourceMeta==='function')?_wireGetSourceMeta(v):{}; const isCommon=CONTENT.some(function(c){ return c.l===v; });
    info=row('Kind',isCommon?'Common content':'Library item')+row('Resolution',_esc(meta.resolution||'—'))+row('Connector',_esc(meta.connectorType||'—'))
      +row('Colour','<span class="fs-info-sw" style="background:'+((ct&&ct.c)||'#636870')+'"></span>'+_esc((ct&&ct.c)||'—'));
  } else info='<div class="lfx-hint">'+(n?'Empty layer.':'No background yet.')+' Pick a source above or drop one on it.</div>';
  const cust=(Array.isArray(customLibrary)?customLibrary:[]).find(function(c){ return c&&c.l===v; });
  const lsz=getLayerSize(p.id,s.id,n)||{}; const lname=lsz.name||'';
  const inp=function(val,fn,ph){ return '<input class="lfx-inp fs-text" type="text" value="'+_esc(val)+'" placeholder="'+ph+'" onchange="'+fn+'" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}">'; };
  let gen=(n?row('Layer',inp(lname,'_fsSetLayerNameUI(this.value)','Custom layer name…')):'')   // 16jn: no layer name on the BG
    +row('Source',cust?inp(v,'_fsRenameContentUI(this.value)','Source name'):'<span class="fs-info">'+(v?_esc(v):'—')+'</span>');
  if(cust) gen+=row('Colour tag','<span class="fs-sl"><input type="color" class="fs-color" value="'+((cust.c&&/^#[0-9a-f]{6}$/i.test(cust.c))?cust.c:'#636870')+'" oninput="_fsSetContentColor(this.value)" onchange="_lfxCommit()" aria-label="Colour tag"><span class="fs-info">'+_esc(cust.c||'')+'</span></span>')
    +row('Notes',inp(cust.notes||'','_fsSetContentNotes(this.value)','Notes for this source…'));
  else if(v) gen+='<div class="lfx-hint">Common content keeps its name and colour. Custom sources can be renamed, coloured and annotated here.</div>';
  if(it&&it.kind==='video'){ const lmG=getLayerMedia(p.id,s.id,n); const spG=(lmG.speed==null?100:lmG.speed); const chevG='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>'; gen+='<div class="lfx-row"><span class="lfx-lbl">Speed</span><div class="sys-pill clickable fs-fitpill fs-speedpill" data-sys-field="fs-speed" data-sys-value="'+spG+'" onclick="_sysOpenDropdown(this)" title="Playback speed. 0 holds the clip on a still frame"><span class="pill-label">'+_fsSpeedLabel(spG)+'</span>'+chevG+'</div></div>';   /* 16kf */ gen+=row('Loop','<button type="button" class="lfx-tog'+(lmG.loop?' on':'')+'" onclick="_fsToggleLoop()" aria-pressed="'+(!!lmG.loop)+'" title="Start over at In when the clip reaches Out">'+_lbIcoHTML('loop')+(lmG.loop?'ON':'OFF')+'</button>'); }   // 16ie: playback speed · 16im: loop
  return _fsAccHTML('info','Media Info',info,false)+_fsAccHTML('general','General',gen,false);
}
function _fsApplyPanelCollapse(){
  const st=_fsPanelCollapse||{left:false,right:false};
  const L=document.getElementById('fs-left-panel'), R=document.getElementById('fs-right-panel');
  if(L) L.classList.toggle('fs-collapsed',!!st.left); if(R) R.classList.toggle('fs-collapsed',!!st.right);
  const dl=document.getElementById('fs-left-drag'), dr=document.getElementById('fs-panel-drag');
  if(dl) dl.style.display=st.left?'none':''; if(dr) dr.style.display=st.right?'none':'';
  const bl=document.getElementById('fs-panel-tog-left'), br=document.getElementById('fs-panel-tog-right');
  if(bl) bl.setAttribute('aria-expanded',st.left?'false':'true'); if(br) br.setAttribute('aria-expanded',st.right?'false':'true');
}
