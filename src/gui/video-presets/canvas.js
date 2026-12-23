/* ═══ gui/video-presets/canvas.js ═══ Video Presets, what is drawn: drawing the canvas, the preset rows and their boxes, fitting the Simple canvas, the move arrows ═══ */
let _moveSel=null; // {pid,sid} — which screen shows the move symbol
// Per-screen gap in real pixels (stored on screen.gap, default 0)



// 2026-06-13: while a resize handle is being dragged, the canvas zoom is
// frozen (set in startResize, cleared in its up()) so the handle tracks the
// cursor 1:1 and the layout doesn't re-zoom every frame as content width
// changes. Cleared on mouse-up, where one clean refit happens.
let _vmLock=null;
/* ══ 16lh-fit (r16lp F1, Omar 2026-10-08 ~22:50: "the whole point in Video Preset is i can see what the whole preset looks like ... i
   always want to ideally see the full preset in view"; his answer ~22:55: "Whole preset in view") ══
   Simple (desktop) sizes the canvas so ONE preset tile, its header, its canvas and its AUX band with the pills under it, fits inside the
   visible #canvas-area height (less the area's padding and a tile's bottom margin, so one tile never scrolls), at any window size, with
   the Destination Combinations panel open or closed and its splitter anywhere: sc = min(scByW, scByH). It REPLACES 16iq ("fill left to
   right") where the two conflict: the canvas still fills left to right whenever that fits. scByH comes from the REAL heights of the
   tiles drawn last (_wpfMeasure, after every Simple draw), per tile: what does not scale (header, borders, paddings, the AUX pills, the
   band's gaps) and what does (the canvas, and the AUX boxes: half a destination, so they follow sc); the tallest tile decides, so every
   tile is that size and the area scrolls from tile to tile as before; a show without AUX gives the canvas that room. When the canvas is
   smaller than the width allows, the tile keeps its 16iq width (the header exactly as before) and the canvas and the AUX band sit
   centred in it (equal space left and right; inline styles, no stylesheet rule). renderCanvas draws again (a few times at most, before
   anything is painted) when the measured heights move the scale, and vMetrics then returns exactly the scale the tiles were drawn
   with, so the destination drag, the layer drag, the corner handles and the blend zone pop-up land where the pointer is. While a
   corner handle (_vmLock) or a destination drag (_homeDragSafety) is held the centring stays where it was (the canvas only grows to
   the right, as before); one re-fit follows the release. A ResizeObserver on #canvas-area re-fits when the area changes size without
   a draw (the table panel's 0.2 s height animation after Collapse / Expand or a splitter drag). A re-fit at another scale keeps the
   tile that was at the top of a scrolled area at the top (the tiles now change height with the area, not only with its width).
   Not changed: the Advanced page (16ir fsFitScreen), the phone (frozen: is-mobile keeps 16iq exactly), the Look Book, any data. ══ */
var _wpfFit=null, _wpfRO=null;   /* _wpfFit = {rows:[[a,k],...] per tile drawn last (a: px that do not scale, k: px per unit of sc besides the canvas), mb, tall, lim:{key,over,fit}, drawn:{key,aw,avail,sc,full,mL}, lastSc} */
let _homeDragSafety=null;
/* ══ 16li-blendui (r16lq U2, Omar 2026-10-09 ~08:05: the blend group chip "i just need that back to not disappear behind content.
   can you make it have a 30 percent black BG so its still " transparent" but also still readable"; the PX number "when place a layer
   center both the name and the pixel number are covered up so i want to move the pixel number down right above the percentage only
   when a BG has a name or a layer is played center screen, however i also need to update the percentage width to match that of the
   pixel count so when they are separate or together they match width wise") ══
   The PX box stays centred in its zone EXCEPT when a BG name tag or a layer is drawn where it sits: then it sits right above the red %
   marker (same left / right, _U2GAP apart). Decided from the REAL drawn rectangles (the PX box at its centred place against every
   .bg-tag name pill and layer chip (L1, L2 ...) of the same canvas, less what a later destination box that is not see-through hides),
   per zone, after every draw: _u2Place runs from a MutationObserver (a canvas
   drawn = an .overlap-vis added, in Simple, the Advanced tile and its preset cards; Display clones the Advanced tile with the result)
   and when the body class changes (Blend Zones switched on); a PX box drawn while its canvas was not on screen (the Advanced preset
   cards under the Layers tab, a folded panel) is decided when it comes into view (an IntersectionObserver). The Look Book's canvas picture: _u2LbCanvas decides it on a hidden copy
   (hung off <html>, outside <body>, so the editor's Blend Zones switch cannot hide it) and stacks the same PX boxes in the printed HTML.
   The PX box and the red % are the same width (_U2W, contents centred). Inline styles only (the CSS trap: no stylesheet rule). ══ */
var _U2W=72, _U2GAP=3, _u2MO=null, _u2MB=null, _u2IO=null;
/* 16li-fix (A1, Omar: "the PX and % stay inside the blend zone and go to the right"): in a top / bottom zone (a wide, short band) the red %
   sits at the zone's right end (6 px in) on its bottom line and the PX box right next to it (4 px to its left, same line), or right above it when
   a BG name or a layer covers that place; side by side zones as before */
var _U2YR='calc(100% - 78px)', _U2YP='calc(100% - 154px)';

/* ══ NARROW PRESET HEADER (16kt, owner 2026-09-22) ══
   Four cumulative classes on the .preset-row (lbn-s1 … lbn-s4) drive the stylesheet above. _lbnSync puts every row
   back to step 0 and then walks UP one step at a time, only while the layer strip is not getting the width it asks
   for (--lsw, written by _lsStripHTML) or the Actions group would be cut off by the header's padding. The answer is a
   pure function of the tile's width and the number of layer boxes — no hysteresis and no memory, so the same tile
   width always gives the same step, on the way down and on the way back up.
   WHY A MEASURED CLASS AND NOT A CONTAINER QUERY: the step does not follow the tile's width alone, it follows what
   the strip needs, and that is the layer count — 146 px at 4 layers, 414 px at 12, about 1250 px at 40. A @container
   breakpoint cannot read --lsw, so one fixed breakpoint would either drop Notes on a wide tile carrying 4 layers or
   starve the strip on a narrow one carrying 12.
   WHY THE TILE AND NOT THE WINDOW: every length read here (clientWidth, --lsw) is a LAYOUT length. The Advanced tile
   is narrower than the Simple one at the same window size, so it steps down sooner on its own; and the Advanced
   page's zoom is a CSS transform on #fs-world, which magnifies the tile without changing a single layout length, so
   zooming never moves the ladder. A re-render calls _lbnSync again and the ResizeObserver catches a window resize and
   the side panels folding. */
var _lbnRO=null, _lbnRaf=0;
// 16fm/16fn: "working preset". The preset row the user last pointed at carries .pr-current
// (amber left bar). Stored in _currentPid so the templates re-apply it after render(). 16fn:
// the Destination Combinations table follows it — the preset's rows get .grp-current (amber
// tint) and the table scrolls that group to the top; a table-row click moves the bar up top.
var _currentPid=null;

// ── Copy / Paste Preset ───────────────────────────────────────────────────
let _copiedPreset=null, _copiedRenames=[];   /* every rename since the show was opened, [old, new]: _copiedNameNow */
/* ── the canvas: Simple, Advanced, the preset cards, the phone and the Look Book all draw it through _rcScreenBox.
   Every style is inline, so the exported Look Book prints it as drawn with no new stylesheet rule. ── */
function _bdBox(p,s,pos,sc){
  var pid=p.id, sid=s.id, sp=pos[sid]||{x:0,y:0};
  var vx=Math.round(sp.x*sc), vy=Math.round(sp.y*sc), vw=Math.max(8,Math.round((parseInt(s.w)||0)*sc)), vh=Math.max(8,Math.round((parseInt(s.h)||0)*sc));
  var isSel=!!(sel&&sel.pid===pid&&sel.sid===sid), img=s.bdImg||'';
  var lblSz=Math.max(8,Math.round(vh*0.1)), resSz=Math.max(6,Math.round(vh*0.07));
  var bg=img?'background:'+_BD_SHADE+' url('+img+') center/cover no-repeat;':'background:'+_BD_SHADE+';';
  var mid=img?'':'<div class="lbbd-mark" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none"><span style="font-size:'+Math.max(7,Math.round(vh*0.09))+'px;font-weight:800;letter-spacing:.14em;color:rgba(255,255,255,.78);text-shadow:0 1px 2px rgba(0,0,0,.35)">BACKDROP</span></div>';
  var labels=(getShowMode(pid,sid)==='show')
    ?'<div class="screen-lbl" style="font-size:'+lblSz+'px">'+_esc(getScreenName(pid,sid))+'</div>'
     +'<div class="screen-res" style="font-size:'+resSz+'px;color:#fff;background:rgba(0,0,0,.55);padding:0 4px;border-radius:2px">BACKDROP · '+_esc(_bdSizeTxt(s))+'</div>':'';
  return '<div class="screen-box lbbd-box'+(isSel?' sel':'')+'" data-pid="'+pid+'" data-sid="'+sid+'" data-backdrop="1"'
    +' title="'+_esc((s.name||'Backdrop')+': backdrop, '+_bdLongTxt(s)+'. It takes no video: no layers, no BG.')+'"'
    +' onclick="screenClick(event,\''+pid+'\',\''+sid+'\')"'
    +' ondblclick="openScreenPanel(event,\''+pid+'\',\''+sid+'\')"'
    +' onmousedown="startHomeScreenDrag(event,\''+pid+'\',\''+sid+'\','+sc+')"'
    +' style="position:absolute;left:'+vx+'px;top:'+vy+'px;width:'+vw+'px;height:'+vh+'px;overflow:hidden;box-sizing:border-box;border:1.5px solid rgba(214,222,232,.6);'+bg+'">'
    +mid+labels+'</div>';
}
function _lfxRgba(hex,op){
  const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');
  const a=(Math.max(0,Math.min(256,+op||0))/256).toFixed(3);
  if(!m) return 'rgba(255,255,255,'+a+')';
  const v=parseInt(m[1],16);
  return 'rgba('+(v>>16&255)+','+(v>>8&255)+','+(v&255)+','+a+')';
}
function _wpfHeld(){ try{ return !!_vmLock||!!_homeDragSafety; }catch(e){ return !!_vmLock; } }
/* the area as vMetrics reads it: its width, the height one tile may take, the 16iq scale and a key for "the same area, the same canvas" */
function _wpfGeo(area,cw,ch){
  const aw=Math.max(area.clientWidth||area.offsetWidth||800, 200);
  const cs=getComputedStyle(area), mb=(_wpfFit&&_wpfFit.mb!=null)?_wpfFit.mb:12;
  const avail=area.clientHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0)-mb;
  return {aw:aw, avail:avail, scByW:(aw-56)/cw, key:aw+'|'+avail+'|'+cw+'|'+ch};
}
/* ══ 16lh-fix (D1, the r16lp layout attack 2026-10-09): on a fitted tile a Free Position drag that made the canvas taller re-scaled the
   tile on every mouse move (the drawn scale is keyed by the canvas size), so the box left the pointer, the header shrank and the tile
   jumped on release; v0.8.3 never changed the scale for a taller canvas. While a destination drag is held (_homeDragSafety, one object
   per drag) the scale stays the one the tile was drawn with when the press began: vMetrics, the boxes and the drag's own pointer px /
   scale agree, and the tile keeps its width, so its header does not change under the pointer (_wpfCentre). Only a canvas grown WIDER
   than the room the tile gives it (its 16iq width less the centring) shrinks it, as 16iq did. The first draw with no drag held drops
   the hold (one re-fit after the release, as 16lh-fit says). ══ */
function _wpfHoldSc(f,cw){
  let id=null; try{ id=_homeDragSafety; }catch(e){}
  if(!id){ f.hold=null; return 0; }
  if(!f.hold||f.hold.id!==id){ const d=f.drawn; if(!d||!(d.sc>0)) return 0; f.hold={id:id, sc:d.sc, room:(d.mL>0&&d.full!=null)?d.full-d.mL:d.aw-56}; }   /* the room: a centred canvas may grow into the space at its right; a canvas that fills the width: 16iq's (aw-56) */
  return Math.min(f.hold.sc, f.hold.room/Math.max(1,cw));
}
/* this draw is under a held destination drag whose scale _wpfHoldSc keeps */
function _wpfHoldOn(){ try{ return !!(_homeDragSafety&&_wpfFit&&_wpfFit.hold&&_wpfFit.hold.id===_homeDragSafety); }catch(e){ return false; } }
/* min(scByW, scByH); the tiles on screen: exactly the scale they were drawn with */
function _wpfScale(area,cw,ch,scByW){
  if(!area||area.clientHeight<=0||area.clientWidth<=0) return scByW;   /* the phone, or the area not on screen: 16iq */
  const f=_wpfFit; if(!f||!f.rows||!f.rows.length) return scByW;   /* nothing measured yet: the first draw measures and draws again */
  const hs=_wpfHoldSc(f,cw); if(hs>0) return hs;   /* 16lh-fix (D1): a held destination drag keeps the scale its tile was drawn with */
  const g=_wpfGeo(area,cw,ch);
  if(f.drawn&&f.drawn.key===g.key) return f.drawn.sc;
  let s=scByW;
  f.rows.forEach(function(r){ const v=(g.avail-r[0]-2)/(ch+r[1]); if(v<s) s=v; });   /* 2 px for the rounding of the canvas and the AUX boxes */
  s=Math.max(Math.min(scByW,40/ch), s);   /* never a canvas under 40 px tall (the canvas box's own floor): an area too small even for that scrolls */
  const L=f.lim; if(L&&L.key===g.key&&s>=L.over&&L.fit>0) s=L.fit;   /* this area ran over at this scale (an AUX band that wraps onto one more line than the model): the largest scale that fitted */
  return s;
}
/* the tiles just drawn, measured: per tile what does not scale (a) and the AUX boxes per unit of sc (k); false when nothing to measure */
function _wpfMeasure(area,sc){
  if(area.clientHeight<=0||area.clientWidth<=0||!(sc>0)) return false;
  const rows=[]; let mb=null, tall=0;
  area.querySelectorAll(':scope > .preset-row').forEach(function(r){
    const inner=r.querySelector(':scope > .screens-visual > div'); if(!inner||!r.offsetHeight) return;   /* a minimised tile has no canvas */
    if(mb===null) mb=parseFloat(getComputedStyle(r).marginBottom)||0;
    let boxes=0; const band=r.querySelector(':scope > .dsm-visual-row');
    if(band){ const ln={}; band.querySelectorAll(':scope > .dsm-box').forEach(function(b){ const k=b.offsetTop+b.offsetHeight; ln[k]=Math.max(ln[k]||0,b.offsetHeight); }); Object.keys(ln).forEach(function(k){ boxes+=ln[k]; }); }   /* one line of boxes = its tallest box (they sit on its bottom) */
    rows.push([r.offsetHeight-inner.offsetHeight-boxes, boxes/sc]); if(r.offsetHeight>tall) tall=r.offsetHeight;
  });
  if(!rows.length) return false;
  if(!_wpfFit) _wpfFit={};
  _wpfFit.rows=rows; _wpfFit.mb=mb; _wpfFit.tall=tall;
  return true;
}
/* a canvas narrower than the width allows: the tile keeps its 16iq width, the canvas and the AUX band sit centred in it */
function _wpfCentre(area,cw,canvasVW,g,held){
  const d=_wpfFit&&_wpfFit.drawn;
  let full=Math.max(80,Math.round(cw*g.scByW)), mL=Math.max(0,Math.floor((full-canvasVW)/2));
  if(held&&d&&d.full!=null){ full=d.full; mL=d.mL; }   /* a held corner handle / destination drag: the tile does not move under the pointer */
  if(mL<=0&&!(held&&_wpfHoldOn())) return {full:full,mL:0};   /* the canvas fills the width: the 16iq tile, untouched (16lh-fix D1: not under a held destination drag, whose tile keeps its width: a canvas narrowed at the kept scale leaves room at its right) */
  const rows=area.querySelectorAll(':scope > .preset-row'); if(!rows.length) return {full:full,mL:mL};
  const cs=getComputedStyle(rows[0]), bx=(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.borderRightWidth)||0);
  rows.forEach(function(r){
    const sv=r.querySelector(':scope > .screens-visual'), band=r.querySelector(':scope > .dsm-visual-row');
    if(sv){ r.style.minWidth=(full+20+bx)+'px'; sv.style.marginLeft=mL+'px'; } else r.style.width=(full+20)+'px';   /* a minimised tile: its own width rule, at the 16iq width */
    if(band) band.style.marginLeft=mL+'px';
  });
  return {full:full,mL:mL};
}
/* the tiles: drawn as before (_rcPresetRow for every preset, then the narrow-header ladder), measured, drawn again when that moves the scale */
function _wpfDraw(sc,canvasW,canvasH){
  const area=document.getElementById('canvas-area'), held=_wpfHeld();
  let anc=null;   /* a scrolled area: the tile at its top and how far into it, so a re-fit at another scale keeps that tile there */
  if(!held&&area.scrollTop>0){ const ar=area.getBoundingClientRect(), rs=area.querySelectorAll(':scope > .preset-row'); for(let i=0;i<rs.length;i++){ const rr=rs[i].getBoundingClientRect(); if(rr.bottom>ar.top+1){ anc={pid:rs[i].dataset.pid, f:rr.height?(ar.top-rr.top)/rr.height:0}; break; } } }
  for(let pass=0;;pass++){
    const canvasVH=Math.max(40,Math.round(canvasH*sc));
    const canvasVW=Math.max(80,Math.round(canvasW*sc));
    const g=_wpfGeo(area,canvasW,canvasH);   /* the area as vMetrics saw it for this scale */
    area.innerHTML=presets.map(p=>_rcPresetRow(p,sc,canvasVW,canvasVH)).join('');
    const lay=_wpfCentre(area,canvasW,canvasVW,g,held);
    _lbnSync();   /* 16kt: settle the narrow-header ladder before this frame is painted */
    if(area.clientHeight<=0||area.clientWidth<=0){ if(_wpfFit) _wpfFit.drawn=null; _wpfWatch(); return; }   /* not on screen: re-fitted when it shows */
    if(!held&&_wpfMeasure(area,sc)){
      _wpfFit.drawn=null;
      const ok=_wpfFit.tall<=g.avail;   /* the tallest tile drawn now fits */
      let L=_wpfFit.lim; if(!L||L.key!==g.key) L=_wpfFit.lim={key:g.key,over:Infinity,fit:0};   /* what this area has shown: the smallest scale that ran over, the largest that fitted */
      if(ok){ if(sc>L.fit) L.fit=sc; if(sc>=L.over) L.over=Infinity; } else { if(sc<L.over) L.over=sc; if(sc<=L.fit) L.fit=0; }
      let nx=_wpfScale(area,canvasW,canvasH,g.scByW), k=0; _wpfFit.rows.forEach(function(r){ if(r[1]>k) k=r[1]; });
      const px=function(x,y){ return Math.abs(x-y)*(canvasH+k); };   /* a change of scale in px of the tallest tile */
      if(ok&&nx<sc) nx=sc;   /* it fits: never smaller for the model's rounding */
      if(ok&&px(nx,sc)<0.75&&L.over<Infinity&&px(L.over,sc)>=2&&pass<5) nx=(sc+L.over)/2;   /* it fits and a larger scale ran over: try half way (the rest of the gap on the next draws) */
      if(pass<5&&px(nx,sc)>=0.75){ sc=nx; continue; }
      if(!ok&&L.fit>0&&pass<6&&px(L.fit,sc)>=0.75){ sc=L.fit; continue; }   /* out of tries and running over: the largest scale that fitted */
    }
    if(_wpfFit){ const prev=_wpfFit.lastSc; _wpfFit.drawn={key:g.key,aw:g.aw,avail:g.avail,sc:sc,full:lay.full,mL:lay.mL}; if(!held) _wpfFit.lastSc=sc;
      if(anc&&prev&&Math.abs(sc-prev)/prev>0.002){ const r=area.querySelector(':scope > .preset-row[data-pid="'+anc.pid+'"]'); if(r){ const ar=area.getBoundingClientRect(), rr=r.getBoundingClientRect(); area.scrollTop+=Math.round((rr.top-ar.top)+anc.f*rr.height); } } }
    _wpfWatch();
    return;
  }
}
/* #canvas-area changed size without a draw (the table panel's height animation, a splitter drag's end, a view coming back): re-fit once */
function _wpfWatch(){
  if(_wpfRO||typeof ResizeObserver!=='function') return;
  const a=document.getElementById('canvas-area'); if(!a) return;
  _wpfRO=new ResizeObserver(function(){
    try{
      if(_wpfHeld()||!presets.length||!screens.length||a.clientHeight<=0||a.clientWidth<=0) return;
      const d=_wpfFit&&_wpfFit.drawn, g=_wpfGeo(a,1,1);
      if(!d||d.aw!==g.aw||d.avail!==g.avail) scheduleRender();
    }catch(e){}
  });
  _wpfRO.observe(a);
}
function vMetrics(pid){
  if(_vmLock) return _vmLock;
  const area=document.getElementById('canvas-area');
  const aw=Math.max(area.clientWidth||area.offsetWidth||800, 200);
  const ah=Math.max((area.clientHeight||300)-20, 60);
  const canvasW=_bdDrawW(Math.max(parseInt(showInfo('w'))||1920, 1));
  const canvasH=_bdDrawH(Math.max(parseInt(showInfo('h'))||1080, 1));   /* 16kx-backdrop: drawn to scale */
  // 2026-06-15: the preset row = header (~88px) + canvas + AUX/DSM band
  // (~half the canvas height). Size the canvas so all three fit the visible
  // area, otherwise a simple show's destinations scale up tall and push the
  // AUX band off-screen. Wide/complex shows stay width-limited (scByW) so this
  // never shrinks them.
  // 16iq (Omar): the preset always fills the area left to right, whatever the window size — the area scrolls
  // vertically when the header + canvas + AUX band run taller than the visible height.
  const scByW=(aw-56)/canvasW;   // 16 px area padding each side + the row's own 10 px padding and 1 px border
  const sc=_wpfScale(area,canvasW,canvasH,scByW);   /* 16lh-fit (Omar 2026-10-08, "Whole preset in view"): min(scByW, scByH), scByH from the tiles' measured heights; replaces 16iq where they conflict */
  return {sc,maxH:canvasH,canvasW,canvasH};
}


// ══════════════════════════════════════════════════════════════════════
// SELECTION & EVENTS
// Click handlers for canvas background, screen boxes, and table rows.
// ══════════════════════════════════════════════════════════════════════

function doSelect(pid,sid){
  sel=(pid&&sid)?{pid,sid}:null;
  if(fsPresetId&&typeof _fsRenderTimeline==='function'){ try{ Promise.resolve().then(_fsRenderTimeline); }catch(e){} }   /* 16kt: the Advanced timeline follows the pick (a BG clip with no working-preset change never reached it) */
  if(typeof _lsSoon==='function') _lsSoon();   /* 16ks: the layer strip and its ghost view follow the pick */
  if(_moveSel&&(!sel||sel.pid!==_moveSel.pid||sel.sid!==_moveSel.sid)&&typeof hideMoveSymbol==='function') hideMoveSymbol();   /* round 4 */
  if(sel&&typeof _setWorkingPreset==='function') _setWorkingPreset(sel.pid,false); // 16fn: amber bar + group tint follow
  // 2026-05-21: ensure selecting a destination clears any stale layer
  // selection so Delete-key behavior is unambiguous (sel and selLayer
  // are no longer both set at the same time).
  if(typeof selLayer!=='undefined' && selLayer){   /* 16kt-merge3 */ /* letting go of the destination lets go of the layer too, and the chip stops LOOKING picked (it kept its lit ring until the next redraw) */
    if(typeof updateLayerSelDOM==='function')
      updateLayerSelDOM(selLayer.pid,selLayer.sid,selLayer.n,false);
    selLayer=null;
  }
  // Update canvas boxes — live DOM, no re-render needed
  document.querySelectorAll('.screen-box').forEach(el=>{
    const match=!!sel&&el.dataset.pid===sel.pid&&el.dataset.sid===sel.sid;
    el.classList.toggle('sel',match);
    if(match){
      // Scroll canvas-area so the box is visible
      const ca=document.getElementById('canvas-area');
      if(ca){
        const caRect=ca.getBoundingClientRect();
        const elRect=el.getBoundingClientRect();
        if(!window._lbSelFromCanvas&&(elRect.top<caRect.top||elRect.bottom>caRect.bottom)){   /* round 3: only a pick made elsewhere (table row) brings the box into view */
          ca.scrollTop+=elRect.top-caRect.top-40;
        }
      }
    }
  });
  // Update table rows — live DOM, scroll into view
  document.querySelectorAll('#tbody tr[data-pid]').forEach(el=>{
    const match=!!sel&&el.dataset.pid===sel.pid&&el.dataset.sid===sel.sid;
    el.classList.toggle('row-sel',match);
    if(match) _scrollTableRowIntoView(el);   // 16gf: header-aware (scrollIntoView parked the row under the sticky header)
  });
  renderStats();
}
function hideMoveSymbol(){
  _moveSel=null;
  document.querySelectorAll('.move-symbol').forEach(el=>el.remove());
}
function _renderMoveSymbol(){
  document.querySelectorAll('.move-symbol').forEach(el=>el.remove());
  if(!_moveSel)return;
  const {pid,sid}=_moveSel;
  const inEng=!!fsPresetId;

  // In engineer mode, search within #fs-canvas only to avoid finding Video Presets box
  const scope=inEng?document.getElementById('fs-canvas'):document;
  if(!scope)return;
  const box=scope.querySelector(`.screen-box[data-pid="${pid}"][data-sid="${sid}"]`);
  if(!box)return;

  // Determine available directions
  const dirs=_getMoveDirections(pid,sid);

  /* blend-arrows (2026-09-21, Omar): a blended group moves as ONE block (_lbMvBlocks / _lbMovePlan), so its ◀ ▶ sit on the
     block's OUTER edges: ◀ on the left edge of the left-most member, ▶ on the right edge of the right-most member,
     whichever member is picked, and never over the blend zone. The offsets are read from the drawn boxes (they share one
     parent), so Simple, Advanced and every zoom level work the same. A destination that is not blended keeps the two
     strings below exactly as they were. The overlay stays inside the PICKED box; only the two buttons are offset. */
  /* 16kr-merge */ /* each arrow is drawn INSIDE the box whose edge it hugs (its own overlay), never offset out of the picked box:
     a destination removed from this preset is a ghost box that clips its children, and the arrow vanished with it */
  const _mvPosL='left:6px;top:50%;transform:translateY(-50%)', _mvPosR='right:6px;top:50%;transform:translateY(-50%)';
  let _mvHostL=box, _mvHostR=box;
  (function(){
    const pr=presets.find(function(x){ return x.id===pid; });
    if(!pr||typeof _lbMvBlocks!=='function') return;
    const blk=_lbMvBlocks(pr).find(function(k){ return k.ids.indexOf(sid)>=0; });
    if(!blk||blk.ids.length<2) return;
    blk.ids.forEach(function(id){
      const m=scope.querySelector('.screen-box[data-pid="'+pid+'"][data-sid="'+id+'"]');
      if(!m||m===box||m.offsetParent!==box.offsetParent) return;
      if(m.offsetLeft<_mvHostL.offsetLeft) _mvHostL=m;
      if(m.offsetLeft+m.offsetWidth>_mvHostR.offsetLeft+_mvHostR.offsetWidth) _mvHostR=m;
    });
  })();

  // Transparent overlay covering the screen box — arrows attach to its edges
  const sym=document.createElement('div');
  sym.className='move-symbol';
  sym.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:50';

  // Edge-anchored arrow button — no background, just the glyph
  const mkEdgeBtn=(dir,arrow,active,pos)=>{
    const b=document.createElement('button');
    const baseColor=active?'var(--n-cyan)':'rgba(255,255,255,.12)';
    const baseShadow='none';   /* 16lz-noglow: a flat arrow; pointed at it turns white and grows */
    b.style.cssText='position:absolute;'+pos+';'+
      'width:30px;height:30px;display:flex;align-items:center;justify-content:center;'+
      'border:none;background:transparent;padding:0;line-height:1;'+
      'font-size:26px;font-weight:900;'+
      'cursor:'+(active?'pointer':'default')+';pointer-events:'+(active?'all':'none')+';'+
      'color:'+baseColor+';text-shadow:'+baseShadow+';'+
      'transition:all .12s ease;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))';
    b.textContent=arrow;
    const _tip=(typeof _lbMoveTip==='function')?_lbMoveTip(pid,sid,dir,active):(active?`Move ${dir}`:`Cannot move ${dir}`);
    b.title=_tip;
    b.setAttribute('aria-label',_tip);
    if(!active) b.setAttribute('aria-disabled','true');
    if(active){
      b.addEventListener('mousedown',ev=>ev.stopPropagation());
      b.addEventListener('click',ev=>{ev.stopPropagation();_execMove(pid,sid,dir);});
      b.addEventListener('mouseover',()=>{
        b.style.color='#fff';
        b.style.textShadow='none';
        b.style.transform='translateY(-50%) scale(1.15)';
      });
      b.addEventListener('mouseout',()=>{
        b.style.color=baseColor;
        b.style.textShadow=baseShadow;
        b.style.transform='translateY(-50%)';
      });
    }
    return b;
  };

  // Position each arrow at the appropriate edge, vertically/horizontally centered
  const left =mkEdgeBtn('left', '◀',dirs.left, _mvPosL);
  const right=mkEdgeBtn('right','▶',dirs.right,_mvPosR);

  const _mvOverlay=function(host){ if(host===box) return sym; const o=document.createElement('div'); o.className='move-symbol'; o.style.cssText=sym.style.cssText; host.appendChild(o); return o; };
  _mvOverlay(_mvHostL).appendChild(left);
  _mvOverlay(_mvHostR).appendChild(right);
  box.appendChild(sym);
}
function _lbMoveTip(pid,sid,dir,active){
  const plan=(dir==='left'||dir==='right')?_lbMovePlan(pid,sid,dir):null;
  if(!plan) return active?('Move '+dir):('Cannot move '+dir);
  if(plan.ok){
    const names=plan.targetIds.map(function(id){ return getScreenName(pid,id); }).join(' + ');
    return 'Swap places with '+names+' in every preset';
  }
  if(plan.why==='blocked') return 'Cannot swap '+dir+': in preset '+((plan.preset&&(plan.preset.code||plan.preset.name))||'')+' it would land on top of another destination';
  return 'Nothing to the '+dir+' to swap with';
}

// ---- Render ----


// ══════════════════════════════════════════════════════════════════════
// HOME PAGE RENDER
// Render the Video Presets — preset rows, screen boxes, layer chips, table, stats.
// ══════════════════════════════════════════════════════════════════════

function render(){
  try{ _cbNorm(); }catch(e){}   /* 16lg-blend (R2): a blend made just now is one combined screen; an un-blended one's entry goes */
  try{ _cbSelDrop(); }catch(e){}   /* 16lg-blend-fix (D5): the arrow keys, Delete and Tab never act on a layer nobody can see */
  try{ _cbRotSync(); }catch(e){}   /* 16lg-blend-fix2 (R1): Destination Properties' Rotation greyed while it is part of one combined screen */
  try{ _resApproveSweep(false); }catch(e){}   /* 16lq-approval: a destination resized since its approval loses it, in the step that resized it */
  syncCanvasSize();renderStats();renderCanvas();renderTable();
  _scheduleDirtyCheck();
  if(fsPresetId) renderFullscreen();
  document.title=(showInfo('name').trim()||'Untitled')+' — Look Book Builder';
  scheduleAutoSave();
  // Re-attach move symbol after DOM rebuild
  if(_moveSel) requestAnimationFrame(()=>_renderMoveSymbol());
}


// ── renderCanvas helpers ──────────────────────────────────────────────────────

// ── Layer FX chip parts (16fo) ──────────────────────────────────────────────
// Shared by _rcChip (canvas — and the look book PDF, which reuses that render)
// and _rfChip (fullscreen). Returns empty strings when the layer has no FX
// record, so untouched layers keep their exact previous markup.
//   bg       : a .chip-bg div carrying the real background with opacity/flip —
//              labels stay readable and un-mirrored on top of it
//   innerCss : border-radius for chip-inner (uncropped + Round)
//   round    : ' round Npx' to append inside the crop clip-path (cropped + Round)
//   overlay  : sibling elements sized to the VISIBLE area — border/shadow box
//              (outside the picture, like a switcher edge) + the badge row
function _lfxChipParts(p,s,n,chipBg,cx,cy,cw,ch,cpT,cpB,cpL,cpR,scale,showBadges,vh){
  const out={bg:'',innerCss:'',round:'',overlay:''};
  if(!(p.layerFx&&p.layerFx[s.id]&&p.layerFx[s.id][n])) return out;
  const fx=getLayerFx(p.id,s.id,n);
  const hasCrop=!!(cpT||cpB||cpL||cpR);
  const visX=cx+cpL, visY=cy+cpT, visW=Math.max(0,cw-cpL-cpR), visH=Math.max(0,ch-cpT-cpB);
  const radPx=0;   // 16if: rounded corners removed from Border & Shadow (Omar); fx.edge.round / radius stay in the data, unused
  const tf=(fx.flipH?'scaleX(-1) ':'')+(fx.flipV?'scaleY(-1)':'');
  if(fx.op<256||tf){
    out.bg='<div class="chip-bg" style="position:absolute;inset:0;background:'+chipBg+';opacity:'+(fx.op/256).toFixed(3)+(tf?';transform:'+tf.trim():'')+'"></div>';
  }
  if(radPx){ if(hasCrop) out.round=' round '+radPx+'px'; else out.innerCss=';border-radius:'+radPx+'px'; }
  if(fx.edge.on||fx.shadow.on){
    const bh=fx.edge.on?Math.max(1,Math.round(fx.edge.h*scale)):0;
    const bv=fx.edge.on?Math.max(1,Math.round(fx.edge.v*scale)):0;
    let st='position:absolute;left:'+(visX-bh)+'px;top:'+(visY-bv)+'px;width:'+(visW+2*bh)+'px;height:'+(visH+2*bv)+'px;box-sizing:border-box;pointer-events:none;z-index:3;';
    st+='border-style:solid;border-width:'+bv+'px '+bh+'px;border-color:'+(fx.edge.on?_lfxRgba(fx.edge.color,fx.edge.op):'transparent')+';';
    if(radPx) st+='border-radius:'+(radPx+Math.max(bh,bv))+'px;';
    if(fx.shadow.on) st+='box-shadow:'+Math.round(fx.shadow.x*scale)+'px '+Math.round(fx.shadow.y*scale)+'px 0 0 '+_lfxRgba(fx.shadow.color,fx.shadow.op)+';';
    out.overlay+='<div class="lfx-ov" style="'+st+'"></div>';
  }
  if(showBadges){
    const b=[];
    if(fx.op<256) b.push(Math.round(fx.op/256*100)+'%');
    if(fx.flipH) b.push('\u21c6');
    if(fx.flipV) b.push('\u21c5');
    if(b.length){
      const fs=Math.max(6,Math.round(vh*0.055));
      out.overlay+='<div class="lfx-badge" style="position:absolute;left:'+visX+'px;top:'+visY+'px;width:'+visW+'px;height:'+visH+'px;display:flex;align-items:flex-end;justify-content:flex-end;padding:2px;box-sizing:border-box;pointer-events:none;z-index:6"><span style="font-size:'+fs+'px;line-height:1.2;color:#fff;background:rgba(0,0,0,.6);padding:1px 3px;border-radius:2px;font-family:var(--font-mono)">'+b.join(' ')+'</span></div>';
    }
  }
  return out;
}

function _rcChip(p,s,n,vw,vh,aoiVX,aoiVY,aoiVW,aoiVH,sc){
  const v=getL(p.id,s.id,n); if(!v)return '';
  const ct=findContent(v);
  const lsz=getLayerSize(p.id,s.id,n);
  const wf=lsz?lsz.wf:0.5, hf=lsz?lsz.hf:0.5;
  const baseXf=(1-wf)/2, baseYf=(1-hf)/2;
  const OFFSETS=[[baseXf,baseYf],[baseXf+0.02,baseYf+0.02],[baseXf+0.04,baseYf+0.04],[baseXf+0.06,baseYf+0.06]]
    .map(([x,y])=>[Math.max(0,Math.min(1-wf,x)),Math.max(0,Math.min(1-hf,y))]);
  // Cycle through 4 stagger offsets so L5,L6,L7... don't all stack at OFFSETS[0]
  const defOff=OFFSETS[((n-1) % 4 + 4) % 4];
  const xf=lsz&&lsz.xf!==undefined?lsz.xf:defOff[0];
  const yf=lsz&&lsz.yf!==undefined?lsz.yf:defOff[1];
  const cw=Math.round(aoiVW*wf), ch=Math.round(aoiVH*hf);
  const bnd=_layerPosBounds(p.id,s.id,n,wf,hf);
  const cx=aoiVX+Math.round(aoiVW*Math.max(bnd.minX,Math.min(bnd.maxX,xf)));
  const cy=aoiVY+Math.round(aoiVH*Math.max(bnd.minY,Math.min(bnd.maxY,yf)));
  const isSelL=selLayer&&selLayer.pid===p.id&&selLayer.sid===s.id&&selLayer.n===n;
  const _vs=_layerVisibleSize(p.id,s.id,n,parseInt(s.w),parseInt(s.h),wf,hf);
  const chipRes=_vs.w+'x'+_vs.h;
  const showMode=getShowMode(p.id,s.id);
  const szL=Math.max(6,Math.round(vh*0.09));
  const szS=Math.max(5,Math.round(vh*0.06));
  const _chipBg=ct.img?_fsCoverBg(ct.img,v,p.id,s.id,n,s,cw):ct.c;   // 16jq: crop / zoom / pan set in Advanced show here too
  // 16fo: crop insets are needed up here now (the FX overlay is sized to the
  // visible area); the clip-path string itself is still built further down.
  const cr2 = getCrop(p.id, s.id, n) || {t:0,b:0,l:0,r:0};
  const cpT = Math.round(ch * cr2.t / 100), cpB = Math.round(ch * cr2.b / 100);
  const cpL = Math.round(cw * cr2.l / 100), cpR = Math.round(cw * cr2.r / 100);
  const hasCrop = !!(cr2.t || cr2.b || cr2.l || cr2.r);
  const fxc=_lfxChipParts(p,s,n,_chipBg,cx,cy,cw,ch,cpT,cpB,cpL,cpR,vw/Math.max(1,parseInt(s.w)),showMode==='show',vh);
  const inner=showMode==='show'
    ?'<div class="chip-inner" style="background:'+(fxc.bg?'none':_chipBg)+';flex-direction:column;gap:1px'+fxc.innerCss+'">'+fxc.bg
      +'<span style="font-size:'+szL+'px;font-weight:700;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:90%">'+v.slice(0,14)+'</span>'
      +'<span class="chip-res" style="font-size:'+szS+'px;color:rgba(255,255,255,.6);text-shadow:0 1px 2px rgba(0,0,0,.7)">'+chipRes+'</span></div>'
    :'<div class="chip-inner" style="background:'+(fxc.bg?'none':_chipBg)+fxc.innerCss+'">'+fxc.bg+'</div>';
  const pid=p.id, sid=s.id;
  const handles=isSelL
    ?'<div class="lrh lrh-tl" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'tl\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-tr" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'tr\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-bl" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'bl\','+vw+','+vh+')"></div>'
     +'<div class="lrh lrh-br" onmousedown="startLayerResize(event,\''+pid+'\',\''+sid+'\','+n+',\'br\','+vw+','+vh+')"></div>':'';
  // Crop state — needed both for the chip's clip-path AND for the
  // red-line indicators rendered as siblings (so they aren't clipped).
  const clip = hasCrop ? 'clip-path:inset('+cpT+'px '+cpR+'px '+cpB+'px '+cpL+'px'+fxc.round+');' : '';

  // 2026-05-22: red lines at the chip's visible (post-clip) edges,
  // rendered as SIBLINGS so they aren't themselves clipped by the
  // chip's clip-path. Visual cue: "this layer is cropped on this side".
  let cropOverlay = '';
  if(hasCrop){
    const visX = cx + cpL;
    const visY = cy + cpT;
    const visW = cw - cpL - cpR;
    const visH = ch - cpT - cpB;
    const lineStyle = 'background:var(--n-red);pointer-events:none;z-index:6';
    if(cr2.t > 0) cropOverlay += '<div style="position:absolute;left:'+visX+'px;top:'+visY+'px;width:'+visW+'px;height:2px;'+lineStyle+'" title="Cropped: top"></div>';
    if(cr2.b > 0) cropOverlay += '<div style="position:absolute;left:'+visX+'px;top:'+(visY+visH-2)+'px;width:'+visW+'px;height:2px;'+lineStyle+'" title="Cropped: bottom"></div>';
    if(cr2.l > 0) cropOverlay += '<div style="position:absolute;left:'+visX+'px;top:'+visY+'px;width:2px;height:'+visH+'px;'+lineStyle+'" title="Cropped: left"></div>';
    if(cr2.r > 0) cropOverlay += '<div style="position:absolute;left:'+(visX+visW-2)+'px;top:'+visY+'px;width:2px;height:'+visH+'px;'+lineStyle+'" title="Cropped: right"></div>';
  }

  return '<div class="layer-chip'+(isSelL?' lsel':'')+'" data-lid="'+n+'" data-pid="'+pid+'" data-sid="'+sid+'"'
    +' style="position:absolute;left:'+cx+'px;top:'+cy+'px;width:'+cw+'px;height:'+ch+'px;opacity:1;'+clip+'"'
    +' onclick="layerChipClick(event,\''+pid+'\',\''+sid+'\','+n+')"'
    +' ondblclick="openLayerEdit(event,\''+pid+'\',\''+sid+'\','+n+')"'
    +' onmousedown="startLayerDrag(event,\''+pid+'\',\''+sid+'\','+n+','+vw+','+vh+')">'+inner+handles
    /* 2026-05-21: "Layer N" label in a corner of the chip, matching the destination's .screen-lbl pattern. Sized relative to
       the chip's own height (ch) so it stays proportional on small chips.
       16lc-fixes (Omar 2026-09-30: "lets make all LAYERS on a layer go on the upper right side not upper left side"): the tag
       sits in the chip's UPPER-RIGHT corner (inline, so the Simple / Advanced canvases, the phone, the Look Book and Display
       all carry it); in the upper-left a full-screen layer's tag hid under its destination's name. .screen-lbl's max-width
       (88 %) keeps it inside the chip; the chip's crop clips it as it clipped the old one. The hover-only reset button below
       was always in that corner: z-index 10 draws it above the tag (9). */
    +'<div class="screen-lbl" style="font-size:'+Math.max(6,Math.round(ch*0.1))+'px;background:rgba(0,0,0,.7);left:auto;right:3px">Layer '+n+'</div>'
    +'<button class="lc-reset" style="z-index:10" onclick="event.stopPropagation();event.preventDefault();resetLayerPosition(\''+pid+'\',\''+sid+'\','+n+')" title="Reset L'+n+' size and position to default" aria-label="Reset L'+n+' size and position to default" onmousedown="event.stopPropagation()">\u21ba</button>'
    +'</div>'
    + cropOverlay + fxc.overlay;
}

function _rcAoiOverlay(p,s,vw,vh,aoiData,aoiVX,aoiVY,aoiVW,aoiVH,sc){
  if(!aoiData)return '';
  const pid=p.id, sid=s.id;
  const lblSz=Math.max(6,Math.round(aoiVH*0.07));
  return '<div class="aoi-mask" style="left:0;top:0;width:'+vw+'px;height:'+aoiVY+'px"></div>'
    +'<div class="aoi-mask" style="left:0;top:'+(aoiVY+aoiVH)+'px;width:'+vw+'px;height:'+(vh-(aoiVY+aoiVH))+'px"></div>'
    +'<div class="aoi-mask" style="left:0;top:'+aoiVY+'px;width:'+aoiVX+'px;height:'+aoiVH+'px"></div>'
    +'<div class="aoi-mask" style="left:'+(aoiVX+aoiVW)+'px;top:'+aoiVY+'px;width:'+(vw-(aoiVX+aoiVW))+'px;height:'+aoiVH+'px"></div>'
    +'<div class="aoi-box" style="left:'+aoiVX+'px;top:'+aoiVY+'px;width:'+aoiVW+'px;height:'+aoiVH+'px">'
      +'<div class="aoi-drag" onmousedown="startAOIMove(event,\''+pid+'\',\''+sid+'\','+sc+')" title="Drag to move AOI" aria-label="Drag to move AOI"></div>'
      +'<div class="rh rh-tl" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'tl\','+sc+')"></div>'
      +'<div class="rh rh-tr" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'tr\','+sc+')"></div>'
      +'<div class="aoi-actions active" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'
        +'<button class="aoi-btn off" style="font-size:8px;letter-spacing:0" onclick="event.stopPropagation();aoiTurnOff(\''+pid+'\',\''+sid+'\')" title="Turn this AOI off" aria-label="Turn AOI off">OFF</button>'
        +'<button class="aoi-btn paste" onclick="event.stopPropagation();pasteAOI(\''+pid+'\',\''+sid+'\')" title="Paste copied AOI here" aria-label="Paste AOI">P</button>'
        +'<button class="aoi-btn copy"  onclick="event.stopPropagation();copyAOI(\''+pid+'\',\''+sid+'\')" title="Copy this AOI" aria-label="Copy AOI">C</button>'
        +'<button class="aoi-btn main reset" onclick="event.stopPropagation();resetAOIFull(\''+pid+'\',\''+sid+'\')" title="Reset AOI to full destination" aria-label="Reset AOI to full destination">↺</button>'
      +'</div>'
      +'<div class="rh rh-bl" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'bl\','+sc+')"></div>'
      +'<div class="rh rh-br" onmousedown="startAOIResize(event,\''+pid+'\',\''+sid+'\',\'br\','+sc+')"></div>'
      +'<div class="aoi-dim-row" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'+'<label>X</label><input type="number" data-pid="'+pid+'" data-sid="'+sid+'" data-dim="x" value="'+aoiData.x+'" onchange="setAOIField(this)">'+'<label>Y</label><input type="number" data-pid="'+pid+'" data-sid="'+sid+'" data-dim="y" value="'+aoiData.y+'" onchange="setAOIField(this)">'+'<label>W</label><input type="number" data-pid="'+pid+'" data-sid="'+sid+'" data-dim="w" value="'+aoiData.w+'" onchange="setAOIField(this)">'+'<label>H</label><input type="number" data-pid="'+pid+'" data-sid="'+sid+'" data-dim="h" value="'+aoiData.h+'" onchange="setAOIField(this)">'+'</div>'
    +'</div>';
}
function _rcScreenBox(p,s,pos,sc,bgF){
  // Hidden in this preset: dashed ghost placeholder in the slot with an
  // in-place restore control (a hidden box has nothing to click otherwise).
  if(_screenHidden(p,s.id)){
    const _gp=pos[s.id]||{x:0,y:0}, _ge=getEffectiveDims(s,p.id);
    const _gx=Math.round(_gp.x*sc), _gy=Math.round(_gp.y*sc);
    const _gw=Math.max(40,Math.round(_ge.w*sc)), _gh=Math.max(22,Math.round(_ge.h*sc));
    return '<div class="screen-box screen-hidden" data-pid="'+p.id+'" data-sid="'+s.id+'" style="position:absolute;left:'+_gx+'px;top:'+_gy+'px;width:'+_gw+'px;height:'+_gh+'px;border:1px dashed rgba(255,255,255,.28);background:repeating-linear-gradient(45deg,rgba(255,255,255,.03),rgba(255,255,255,.03) 6px,transparent 6px,transparent 12px);border-radius:6px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden">'
      +'<button onclick="event.stopPropagation();_unhideScreen(\''+p.id+'\',\''+s.id+'\')" onmousedown="event.stopPropagation()" title="Show this destination in this preset again" style="display:flex;align-items:center;gap:5px;max-width:92%;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.2);color:var(--text2);border-radius:5px;padding:4px 8px;font-size:10px;font-weight:600;cursor:pointer;white-space:nowrap;overflow:hidden">'
      +'<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>'
      +'<span style="overflow:hidden;text-overflow:ellipsis">'+_esc(s.name)+', hidden</span></button>'
      +'</div>';
  }
  // bgF: {l,r,t,b} flags - which edges have blend-group neighbors.
  // Adds bg-hide-* classes so inner-facing rh handles get hidden by CSS.
  if(_bdIs(s)) return _bdBox(p,s,pos,sc);   /* 16kx-backdrop: its picture or the shaded box, BACKDROP and its feet */
  const _cbR=_cbFind(p,s.id);   /* 16lg-blend: a member of a combined screen ('m' its master, 's' a slave), null for everyone else */
  const _bgClass = bgF ? (
    (bgF.l ? ' bg-hide-l' : '') +
    (bgF.r ? ' bg-hide-r' : '') +
    (bgF.t ? ' bg-hide-t' : '') +
    (bgF.b ? ' bg-hide-b' : '')
  ) : '';
  const sp=pos[s.id]||{x:0,y:0};
  const eff=getEffectiveDims(s,p.id);
  const vx=Math.round(sp.x*sc), vy=Math.round(sp.y*sc);
  // Outer box uses EFFECTIVE dims so it fits in the layout slot.
  const vw=Math.max(8,Math.round(eff.w*sc));
  const vh=Math.max(8,Math.round(eff.h*sc));
  // Inner content wrapper uses RAW dims so layers, BG, labels keep their
  // native coordinate system, then we rotate the wrapper to fit the slot.
  const iw=Math.max(8,Math.round(parseInt(s.w)*sc));
  const ih=Math.max(8,Math.round(parseInt(s.h)*sc));
  const isSel=sel&&sel.pid===p.id&&sel.sid===s.id;
  const lnums=getLayerNums(p.id).filter(n=>getL(p.id,s.id,n)); // progressive: all visible layers, not just L1-L4
  const showMode=getShowMode(p.id,s.id);
  const mainRot=getRotation(p.id,s.id);
  const overrideBg=getPBg(p.id,s.id)||_fuClip(p.id,s.id), overrideColor=getPColor(p.id,s.id), _bgsR=_bgsRec(p,s);   /* 16li-bgsrc; 16lj-followup (D6): P01's clip cover where this preset follows it */
  const bgStyle=_bgsR?'background:'+_bgsVal(p,s,_bgsR,iw/Math.max(1,parseInt(s.w)||1),0,0)+';':overrideBg?'background:'+_fsCoverBg(overrideBg,(typeof getBgName==='function')?getBgName(p.id,s.id):'',p.id,s.id,0,s,iw)+';'   /* 16jq: the BG slice shows in Simple too */
    :overrideColor?'background:'+overrideColor+';'
    :s.bg?'background:url('+s.bg+') center/cover no-repeat;'
    :'background:'+(s.color||'#1a1a1a')+';';
  const aoiData=getAOI(p.id,s.id);
  // AOI + chips compute against the RAW (inner) dims since they're inside
  // the rotated wrapper.
  const aoiVX=aoiData?Math.round(aoiData.x/parseInt(s.w)*iw):0;
  const aoiVY=aoiData?Math.round(aoiData.y/parseInt(s.h)*ih):0;
  const aoiVW=aoiData?Math.round(aoiData.w/parseInt(s.w)*iw):iw;
  const aoiVH=aoiData?Math.round(aoiData.h/parseInt(s.h)*ih):ih;
  const chips=_cbR?'':lnums.map(n=>_rcChip(p,s,n,iw,ih,aoiVX,aoiVY,aoiVW,aoiVH,sc)).join('');   /* 16lg-blend (R5): a combined screen's layers are drawn once, above every member (_cbLayersHTML); a slave's own are hidden */
  const aoiOverlay=_rcAoiOverlay(p,s,iw,ih,aoiData,aoiVX,aoiVY,aoiVW,aoiVH,sc);
  const resWarn=(()=>{const ch=checkRes(s);return ch.ok===true||ch.approved?'':' <span style="display:inline-block;width:3px;height:10px;border-radius:2px;background:var(--n-red);box-shadow:0 0 3px var(--n-red),0 0 6px rgba(255,77,90,.45);vertical-align:middle;margin-left:3px"></span>';})();
  const bgBadge=(()=>{
    const bgn=getBgName(p.id,s.id); if(!bgn)return '';
    const ct=findContent(bgn);
    // Small centred content tag — sized to not visually compete with layer
    // chips. (Earlier large stamp made a BG + 1 layer look like 2 layers.)
    const fsz=Math.max(7,Math.round(ih*0.08));
    return '<div class="bg-tag" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2">'
      +'<div style="font-size:'+fsz+'px;font-weight:700;color:#fff;background:'+(ct.c||'rgba(0,0,0,.55)')+';padding:2px 6px;border-radius:3px;letter-spacing:.03em;white-space:nowrap;max-width:80%;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px rgba(0,0,0,.5);opacity:.92">'+_esc(bgn)+'</div></div>';   /* 16lh-fix (D2): the BG name escaped like every other name (it was HTML: text in angle brackets vanished, markup in a name ran; the Look Book's canvas pictures draw this too) */
  })();
  const pid=p.id, sid=s.id;
  // Resize handles stay on the OUTER (effective) box corners.
  const resizeHandles=aoiData?'':'<div class="rh rh-tl" onmousedown="startResize(event,\''+sid+'\',\'tl\')"></div>'
    +'<div class="rh rh-tr" onmousedown="startResize(event,\''+sid+'\',\'tr\')"></div>'
    +'<div class="rh rh-bl" onmousedown="startResize(event,\''+sid+'\',\'bl\')"></div>'
    +'<div class="rh rh-br" onmousedown="startResize(event,\''+sid+'\',\'br\')"></div>';
  const lblSz=Math.max(8,Math.round(ih*0.1));
  const resSz=Math.max(6,Math.round(ih*0.07));
  const _ledL=_cbR?null:_ledOf(s), ledHtml=_ledL?_ledBoxHTML(s,_ledL,_ledFits(s,_ledL)):'';   /* 16mf-led: the box IS the LED picture (not on a member of one combined screen: that is one picture) */
  const labels=showMode==='show'
    ?'<div class="screen-lbl" style="font-size:'+lblSz+'px">'+_esc(getScreenName(p.id,s.id))+'</div>'
     +'<div class="screen-res" style="font-size:'+resSz+'px'+(_ledL?';max-width:calc(100% - 6px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis':'')+'">'+_lsTopTag(p,s)+s.w+'x'+s.h+(mainRot?' '+mainRot+'\u00b0':'')+(_ledL?' \u00b7 '+_esc(_ledWords(_ledL)):'')+resWarn+'</div>':'';   /* 16mf-led (Omar: the resolution first, "so that stay in the same place every time", then the tiles) */
  // Rotated inner wrapper — sized at raw dims, centered on outer box,
  // rotated so its bounding box equals the effective dims.
  const innerStyle=(_lbBookDraw?_lbrInnerPos(iw,ih,mainRot):('position:absolute;left:50%;top:50%;width:'+iw+'px;height:'+ih+'px;'
    +'transform:translate(-50%,-50%)'+(mainRot?' rotate('+mainRot+'deg)':'')+';'))   /* 16lr-bookprint: the Look Book places it without the transform */
    +(_cbR?'background:transparent;':bgStyle);   /* 16lg-blend (R4): the master draws the combined picture (_cbSlicesHTML), a slave is see-through */
  return '<div class="screen-box'+(isSel?' sel':'')+(aoiData?' aoi-on':'')+_bgClass+'" data-pid="'+pid+'" data-sid="'+sid+'"'
    +' onclick="screenClick(event,\''+pid+'\',\''+sid+'\')"'
    +' ondblclick="openScreenPanel(event,\''+pid+'\',\''+sid+'\')"'
    +' onmousedown="startHomeScreenDrag(event,\''+pid+'\',\''+sid+'\','+sc+')"'
    +' style="position:absolute;left:'+vx+'px;top:'+vy+'px;width:'+vw+'px;height:'+vh+'px;overflow:visible'+((_cbR&&_cbR.role==='s')?';background:transparent" title="'+_esc(_cbSlaveTip(p,s,_cbR)):'')+'">'   /* 16lg-blend (R4): a slave's box is see-through, the master's picture shows */
    +'<div class="screen-inner" style="'+innerStyle+'">'
    +((_cbR&&_cbR.role==='m')?_cbSlicesHTML(p,s,_cbR.g,sc):'')+ledHtml+labels+(_cbR?((_cbR.role==='m')?_cbBadge(bgBadge,p,s,_cbR.g,sc):''):bgBadge)+chips+aoiOverlay
    +'</div>'
    +resizeHandles+((_cbR&&_cbR.role==='m')?_cbLayersHTML(p,s,lnums,iw,ih,sc):'')
    +(!aoiData?'<div class="aoi-actions inactive" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'
      +'<button class="aoi-btn paste" onclick="event.stopPropagation();pasteAOI(\''+pid+'\',\''+sid+'\')" title="Paste copied AOI here" aria-label="Paste AOI">P</button>'
      +'<button class="aoi-btn copy"  onclick="event.stopPropagation();copyAOI(\''+pid+'\',\''+sid+'\')" title="Copy this AOI" aria-label="Copy AOI">C</button>'
      +'<button class="aoi-btn reset" onclick="event.stopPropagation();toggleAOI(\''+pid+'\',\''+sid+'\')" title="Activate AOI at full destination" aria-label="Activate AOI">↺</button>'
      +'<button class="aoi-btn main activate" onclick="event.stopPropagation();toggleAOI(\''+pid+'\',\''+sid+'\')" title="Activate AOI" aria-label="Activate AOI">A</button>'
      +'</div>':'')
    +'</div>';
}
/* 16mf-led: the destination's face as its LED wall. The lit tiles are cols × rows cells drawn with two gradients (a 120 × 60 wall costs
   one element): the whole box when they add up to its size; when they do not, the lit part only, with the AOI's red edge, the rest of
   the box under the AOI's shade (Omar: "when it does not match it AOI, when it match its EDID"). Inline styles only: the Look Book's
   canvas pictures and the Display copy the markup, not the stylesheet. Under the BG name (z 2), the layers (z 3) and the labels (z 9). */
function _ledBoxHTML(s,l,ok){
  const w=parseInt(s.w,10)||1, h=parseInt(s.h,10)||1;
  const fw=ok?100:Math.min(100,l.tw/w*100), fh=ok?100:Math.min(100,l.th/h*100);
  const grid='position:absolute;left:0;top:0;width:'+(+fw.toFixed(3))+'%;height:'+(+fh.toFixed(3))+'%;z-index:1;box-sizing:border-box;pointer-events:none;'
    +'background-color:rgba(16,32,41,.88);background-image:linear-gradient(to right,#1d2128 1px,transparent 1px),linear-gradient(to bottom,#1d2128 1px,transparent 1px);'
    +'background-size:'+(100/l.cols)+'% '+(100/l.rows)+'%;box-shadow:inset -1px -1px 0 #1d2128'+(ok?'':';outline:2px solid #e03333;outline-offset:-2px');
  return (ok?'':'<div class="screen-led-mask" style="position:absolute;inset:0;z-index:1;background:rgba(0,0,0,.45);pointer-events:none"></div>')
    +'<div class="screen-led" data-tiles="'+l.cols+'x'+l.rows+'" style="'+grid+'"></div>';
}
/* Warning mark for a dead-space gap over 500 px (from the old renderFsDeadBar). Screen only: _pdfStaticizeAdv drops it. */
function _gapWarnHtml(gap){
  return gap>500?'<span class="gap-warn" title="Large gap, check alignment" style="color:#f0c060;font-weight:800;font-size:11px;margin-left:2px;cursor:help">\u26A0</span>':'';
}
/* a pick on a slave's hidden layer goes */
function _cbSelDrop(){ if(typeof selLayer==='undefined'||!selLayer) return; const c=_cbFind(selLayer.pid,selLayer.sid); if(c&&c.role==='s') selLayer=null; }
function _cbGeo(p,s,g,sc){
  const P=(p.positions||{})[s.id]||{x:0,y:0}, R=g.rect, rx=Math.round(R.x*sc), ry=Math.round(R.y*sc);
  return {px:Math.round(P.x*sc), py:Math.round(P.y*sc), rx:rx, ry:ry, rw:Math.max(8,Math.round((R.x+R.w)*sc)-rx), rh:Math.max(8,Math.round((R.y+R.h)*sc)-ry)};
}
/* inside the master's .screen-inner (drawn under every later box, which a combined slave leaves see-through): the master's BG over the
   whole combined rectangle, one slice per member box (one for the whole rectangle when the members fill it) */
function _cbSlicesHTML(p,s,g,sc){
  const G=_cbGeo(p,s,g,sc), bg=_cbBgCss(p,s,g.rect,G.rw);
  const parts=_cbFull(g)?[g.rect]:g.boxes;
  return parts.map(function(b){
    const bx=Math.round(b.x*sc), by=Math.round(b.y*sc), bw=Math.max(8,Math.round((b.x+b.w)*sc)-bx), bh=Math.max(8,Math.round((b.y+b.h)*sc)-by);
    return '<div class="cb-sl" style="position:absolute;left:'+(bx-G.px)+'px;top:'+(by-G.py)+'px;width:'+bw+'px;height:'+bh+'px;overflow:hidden;pointer-events:none">'
      +'<div class="cb-bg" style="position:absolute;left:'+(G.rx-bx)+'px;top:'+(G.ry-by)+'px;width:'+G.rw+'px;height:'+G.rh+'px;'+bg+'"></div></div>';
  }).join('');
}
function _cbBadge(badge,p,s,g,sc){ if(!badge) return ''; const G=_cbGeo(p,s,g,sc); return badge.replace('position:absolute;inset:0;','position:absolute;left:'+(G.rx-G.px)+'px;top:'+(G.ry-G.py)+'px;width:'+G.rw+'px;height:'+G.rh+'px;'); }
/* the master's layers, once, in a zero-size layer at the master box's corner (the chips' own frame), above every box and the hatch */
function _cbLayersHTML(p,s,lnums,iw,ih,sc){
  const ch=lnums.map(function(n){ return _rcChip(p,s,n,iw,ih,0,0,iw,ih,sc); }).join('');
  return ch?'<div class="cb-lay" data-pid="'+p.id+'" data-sid="'+s.id+'" style="position:absolute;left:0;top:0;width:0;height:0;overflow:visible;z-index:7">'+ch+'</div>':'';
}
function _cbSlaveTip(p,s,c){ const m=_cbName(p,c.g.master); return _cbName(p,s.id)+' is blended with '+m+': one combined screen. '+m+'’s BG and layers cover it; its own BG and layers are kept, hidden, and come back when the blend is broken or One combined screen is switched off (double-click the blend zone or its % chip).'; }
/* ══ end 16lg-blend block ══ */
function _rcOverlapVis(pos,sc,pid){
  let html='';
  const _hp=presets.find(x=>x.id===pid);
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      if(_screenHidden(_hp,sa.id)||_screenHidden(_hp,sb.id))continue;
      const pa=pos[sa.id]||{x:0,y:0},pb=pos[sb.id]||{x:0,y:0};
      const ea=getEffectiveDims(sa,pid),eb=getEffectiveDims(sb,pid);
      const ix1=Math.max(pa.x,pb.x),iy1=Math.max(pa.y,pb.y);
      const ix2=Math.min(pa.x+ea.w,pb.x+eb.w);
      const iy2=Math.min(pa.y+ea.h,pb.y+eb.h);
      if(ix2<=ix1||iy2<=iy1)continue;
      const vox=Math.round(ix1*sc),voy=Math.round(iy1*sc);
      const vow=Math.round((ix2-ix1)*sc),voh=Math.round((iy2-iy1)*sc);
      const isH=_blendAxisOf(pa,pb,ea,eb)==='x';
      const dir1=isH?'to right':'to bottom', dir2=isH?'to left':'to top';
      const ovPx = isH ? (ix2 - ix1) : (iy2 - iy1);
      const blendPct = isH ? _blendPercent(ovPx, ea.w, eb.w) : _blendPercent(ovPx, ea.h, eb.h);
      const _bzG = _blendGuide(blendPct);
      const _cbOv=(function(){ const c=_cbFind(_hp,sa.id); return !!(c&&c.g.ids.indexOf(sb.id)>=0); })();   /* 16lg-blend (R6): a pair inside a combined screen */
      const _bzMk='<div class="blend-label" style="bottom:2px;'+(isH?'left:50%;transform:translateX(-50%);':'left:'+_U2YR+';transform:none;')+'width:'+_U2W+'px;box-sizing:border-box;justify-content:center;color:'+_bzG.color+';border:1px solid '+_bzG.color+';cursor:pointer" title="'+_bzG.tip+'. Double-click for blend options" data-guide="'+_bzG.key+'" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()" ondblclick="openBlendPopup(\''+pid+'\',\''+sa.id+'\',\''+sb.id+'\',event)">'
          +'<span>'+blendPct+'</span><span class="suffix" style="color:'+_bzG.color+'">%</span>'+''   /* 16lm-chipmark (Omar 2026-10-13 "the check mark is not needed", 2026-10-14 "Remove them"): the colour alone, the advice in its tip; the phone (frozen) keeps the mark */
        +'</div>';   /* 16lg-blend (R6): a double-click on the red % opens the blend options too */
      html+='<div class="overlap-vis" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" style="position:absolute;left:'+vox+'px;top:'+voy+'px;width:'+vow+'px;height:'+voh+'px;pointer-events:none;overflow:visible">'   /* 16li-blendui: no stacking layer of its own, so the PX box and the % (z 11) sit above the layers and the chip; the hatch and its shading keep z 6 */
        +'<div class="overlap-hatch" style="pointer-events:auto;cursor:pointer;z-index:6" title="Double-click for blend options" onclick="event.stopPropagation()" ondblclick="openBlendPopup(\''+pid+'\',\''+sa.id+'\',\''+sb.id+'\',event)"></div>'
        +'<div style="position:absolute;inset:0;z-index:6;background:linear-gradient('+dir1+',rgba(0,0,0,.2),transparent)"></div>'
        +'<div style="position:absolute;inset:0;z-index:6;background:linear-gradient('+dir2+',rgba(0,0,0,.2),transparent)"></div>'
        +'<div class="blend-label" data-bz="'+(isH?'x':'y')+'" style="'+_u2PxCss(isH?'x':'y',false)+'width:'+_U2W+'px;box-sizing:border-box;justify-content:center" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'   /* 16li-blendui: as wide as the red %; _u2Place moves it right above the % when a BG name or a layer is drawn where it sits */
          +'<input type="number" min="1" value="'+ovPx+'" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" onfocus="this.select()" onchange="setBlendPx(this)">'
          +'<span class="suffix">PX</span>'
        +'</div>'
        +(_cbOv?'':_bzMk)
      +'</div>'+(_cbOv?'<div class="overlap-vis" data-cb-mark="1" style="position:absolute;left:'+vox+'px;top:'+voy+'px;width:'+vow+'px;height:'+voh+'px;pointer-events:none;z-index:11;overflow:visible">'+_bzMk+'</div>':'');   /* 16lg-blend (R6): above the layers (z 7), so it can always be reached; 16li-blendui: z 8 -> 11, above the BLEND GROUP chip (z 9) too, level with the PX box */
    }
  }
  return html;
}
/* the PX box's place: centred in its zone (as before; a top / bottom zone: next to the red % at its right end), or stacked right above the red % (mk = the % box's height) on the % box's own line */
function _u2PxCss(ax,stk,mk){ if(ax==='y') return stk?('top:auto;bottom:'+(2+(mk||19)+_U2GAP)+'px;left:'+_U2YR+';transform:none;'):('top:auto;bottom:2px;left:'+_U2YP+';transform:none;'); return stk?('top:auto;bottom:'+(2+(mk||19)+_U2GAP)+'px;left:50%;transform:translateX(-50%);'):'top:50%;left:50%;transform:translate(-50%,-50%);'; }
/* every PX box under root, with what covers it at its centred place: [{px, zone, cov, ax, mk}]; a box not on screen (Blend Zones off, a hidden page) is left out (into hid, when given) */
function _u2Scan(root,hid){
  const out=[];
  (root||document).querySelectorAll('.overlap-vis[data-pid] > .blend-label[data-bz]').forEach(function(px){
    const zone=px.parentElement, cv=zone&&zone.parentElement; if(!cv) return;
    const b=px.getBoundingClientRect(); if(!(b.width>0&&b.height>0)){ if(hid) hid.push(px); return; }
    const z=zone.getBoundingClientRect(), cx=z.left+z.width/2, cy=z.top+z.height/2;
    const zw=zone.offsetWidth||z.width||1, zh=zone.offsetHeight||z.height||1, kx=z.width/zw, ky=z.height/zh, py=(px.dataset.bz==='y');   /* 16li-fix (A1): a top / bottom zone's PX box sits next to the red % at the right end */
    const L=py?z.left+(zw-154)*kx:cx-b.width/2, R=L+b.width, T=py?z.top+(zh-2)*ky-b.height:cy-b.height/2, B=T+b.height;   /* where the PX box sits when it is not stacked (it may be stacked right now) */
    let cov=false;
    const els=cv.querySelectorAll('.bg-tag > div, .layer-chip[data-lid]:not([data-lid="0"])'), boxes=[].filter.call(cv.children,function(e){ return e.classList.contains('screen-box')&&!e.classList.contains('screen-hidden'); });
    for(let i=0;i<els.length&&!cov;i++){
      const q=els[i].getBoundingClientRect(); if(!(q.width>0&&q.height>0&&q.left<R-0.5&&q.right>L+0.5&&q.top<B-0.5&&q.bottom>T+0.5)) continue;
      const I={l:Math.max(q.left,L), r:Math.min(q.right,R), t:Math.max(q.top,T), b:Math.min(q.bottom,B)};   /* the part of the name / layer the PX box would sit on */
      cov=!_u2Under(els[i],I,boxes);
    }
    let mk=zone.querySelector('.blend-label[data-guide]');
    if(!mk){ const n=zone.nextElementSibling; if(n&&n.dataset&&n.dataset.cbMark) mk=n.querySelector('.blend-label[data-guide]'); }   /* a combined screen: its % has its own layer, right after */
    out.push({px:px, zone:zone, cov:cov, ax:px.dataset.bz, mk:mk?(mk.offsetHeight||19):19});
  });
  return out;
}
/* that part hidden under a later destination box that is not see-through (a side-by-side blend that is not one combined screen: the
   destination drawn after covers the first one's BG name and layers in the zone, as the canvas always drew it); a combined screen's
   layers (.cb-lay, z 7) are above every box */
function _u2Under(el,I,boxes){
  if(el.closest('.cb-lay')) return false;
  const own=el.closest('.screen-box'), k=boxes.indexOf(own); if(k<0) return false;
  const solid=function(e){ if(!e) return false; const c=getComputedStyle(e), bc=c.backgroundColor||'', a=(bc==='transparent'||!bc)?0:(bc.indexOf('rgba')===0?parseFloat(bc.slice(bc.lastIndexOf(',')+1)):1); return c.backgroundImage!=='none'||a>0; };   /* a colour that is not fully see-through, or a picture */
  for(let j=k+1;j<boxes.length;j++){
    const r=boxes[j].getBoundingClientRect(); if(!(r.left<=I.l+0.5&&r.right>=I.r-0.5&&r.top<=I.t+0.5&&r.bottom>=I.b-0.5)) continue;
    if(solid(boxes[j])||solid(boxes[j].querySelector(':scope > .screen-inner'))) return true;
  }
  return false;
}
/* the live canvases: each PX box stacked or centred as its zone needs; nothing is touched when it is already right */
function _u2Place(root){
  try{
    const hid=[];
    _u2Scan(root,hid).forEach(function(h){
      const px=h.px, on=px.dataset.stk==='1';
      if(h.cov){
        const bt=(2+h.mk+_U2GAP)+'px';
        if(on&&px.style.bottom===bt) return;
        px.style.top='auto'; px.style.bottom=bt; if(h.ax==='y'){ px.style.left=_U2YR; px.style.transform='none'; } else px.style.transform='translateX(-50%)'; px.dataset.stk='1';   /* 16li-fix (A1) */
      } else if(on){
        px.style.top='50%'; px.style.bottom=''; if(h.ax==='y'){ px.style.top='auto'; px.style.bottom='2px'; px.style.left=_U2YP; px.style.transform='none'; } else px.style.transform='translate(-50%,-50%)'; delete px.dataset.stk;
      }
    });
    if(typeof IntersectionObserver==='function'){   /* the boxes not on screen now: decided when they come into view (only those of the last draw are watched) */
      if(!_u2IO) _u2IO=new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })) _u2Place(document); });
      _u2IO.disconnect(); hid.forEach(function(px){ if(px.isConnected&&!document.body.classList.contains('adv-hide-blend')) _u2IO.observe(px); });
    }
  }catch(e){}
}
/* a canvas drawn anywhere on the page (Simple, the Advanced tile, its preset cards), or Blend Zones switched on: place the PX boxes before the frame is painted */
function _u2Watch(){
  if(_u2MO||typeof MutationObserver!=='function'||!document.body) return;
  _u2MO=new MutationObserver(function(recs){
    for(let i=0;i<recs.length;i++){ const a=recs[i].addedNodes;
      for(let j=0;j<a.length;j++){ const n=a[j]; if(n.nodeType===1&&((n.classList&&n.classList.contains('overlap-vis'))||(n.querySelector&&n.querySelector('.overlap-vis')))){ _u2Place(document); return; } } }
  });
  _u2MO.observe(document.body,{childList:true,subtree:true});
  _u2MB=new MutationObserver(function(){ _u2Place(document); });
  _u2MB.observe(document.body,{attributes:true,attributeFilter:['class']});
}
/* ══ end 16li-blendui helpers ══ */

function _rcDeadVis(pos,sc,pid,_print){
  let html='';
  const arrow='rgba(100,160,255,';
  const _hp=presets.find(x=>x.id===pid);
  for(let i=0;i<screens.length;i++){
    for(let j=i+1;j<screens.length;j++){
      const sa=screens[i],sb=screens[j];
      if(_screenHidden(_hp,sa.id)||_screenHidden(_hp,sb.id))continue;
      const pa=pos[sa.id]||{x:0,y:0},pb=pos[sb.id]||{x:0,y:0};
      const ea=getEffectiveDims(sa,pid),eb=getEffectiveDims(sb,pid);
      const aw=ea.w,ah=ea.h,bw=eb.w,bh=eb.h;
      const hAB=pa.x+aw<pb.x,hBA=pb.x+bw<pa.x;
      if(hAB||hBA){
        const lp=hAB?pa:pb,rp=hAB?pb:pa,lw=hAB?aw:bw,lh=hAB?ah:bh,rh=hAB?bh:ah;
        const gap=rp.x-(lp.x+lw),sY1=Math.max(lp.y,rp.y),sY2=Math.min(lp.y+lh,rp.y+rh);
        if(gap>0&&sY2>sY1&&!screens.some((so,k)=>{if(k===i||k===j)return false;const po=pos[so.id]||{x:0,y:0};const eo=getEffectiveDims(so,typeof pid!=='undefined'?pid:(typeof p!=='undefined'&&p?p.id:undefined));return po.x+eo.w>lp.x+lw&&po.x<rp.x&&po.y+eo.h>sY1&&po.y<sY2;})){
          const x1v=Math.round((lp.x+lw)*sc),x2v=Math.round(rp.x*sc),yv=Math.round(((sY1+sY2)/2)*sc),gV=x2v-x1v;
          const _dsStk=gV<(_print?48+6.1*(String(gap).length+_pxToFt(gap).length):(gap>500?148:136));   /* on screen the one-line read-out is a fixed 132 px (two 44 px boxes, PX, FT, padding), 144 px with the large-gap mark; printed it is plain text, 44 px + 6 px a character. Under that plus 2 px clear each side it stacks, PX over FT. Inline styles only: the dead- CSS rules travel into every exported Look Book */
          html+='<div class="dead-vis" style="position:absolute;left:'+x1v+'px;top:'+(yv-22)+'px;width:'+gV+'px;height:'+(_dsStk?62:44)+'px;pointer-events:none;z-index:7">'
            +'<div style="position:absolute;top:8px;left:0;right:0;height:1px;background:'+arrow+'.6)"></div>'
            +'<div style="position:absolute;left:0;top:8px;transform:translateY(-50%);border-top:3px solid transparent;border-bottom:3px solid transparent;border-right:5px solid '+arrow+'.7)"></div>'
            +'<div style="position:absolute;right:0;top:8px;transform:translateY(-50%);border-top:3px solid transparent;border-bottom:3px solid transparent;border-left:5px solid '+arrow+'.7)"></div>'
            +'<div class="dead-label" style="top:18px;left:50%;transform:translateX(-50%)'+(_dsStk?';flex-direction:column;align-items:flex-start;gap:2px':'')+'" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'
              +(_dsStk?'<span style="display:inline-flex;align-items:center;gap:3px">':'')
              +'<input type="number" min="0" value="'+gap+'" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" data-dir="h" onfocus="this.select()" onchange="setDeadPx(this)">'
              +'<span class="suffix">PX</span>'
              +(_dsStk?'</span><span style="display:inline-flex;align-items:center;gap:3px">':'')
              +'<input type="number" min="0" step="0.1" value="'+_pxToFt(gap)+'" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" data-dir="h" onfocus="this.select()" onchange="setDeadFt(this)">'
              +'<span class="suffix">FT</span>'+_gapWarnHtml(gap)
              +(_dsStk?'</span>':'')
            +'</div>'
          +'</div>';
        }
      }
      const vAB=pa.y+ah<pb.y,vBA=pb.y+bh<pa.y;
      if(vAB||vBA){
        const tp=vAB?pa:pb,bp2=vAB?pb:pa,tw=vAB?aw:bw,th=vAB?ah:bh,bww=vAB?bw:aw;
        const gap=bp2.y-(tp.y+th),sX1=Math.max(tp.x,bp2.x),sX2=Math.min(tp.x+tw,bp2.x+bww);
        if(gap>0&&sX2>sX1&&!screens.some((so,k)=>{if(k===i||k===j)return false;const po=pos[so.id]||{x:0,y:0};const eo=getEffectiveDims(so,typeof pid!=='undefined'?pid:(typeof p!=='undefined'&&p?p.id:undefined));return po.y+eo.h>tp.y+th&&po.y<bp2.y&&po.x+eo.w>sX1&&po.x<sX2;})){
          const y1v=Math.round((tp.y+th)*sc),y2v=Math.round(bp2.y*sc),xv=Math.round(((sX1+sX2)/2)*sc),gV=y2v-y1v;
          html+='<div class="dead-vis" style="position:absolute;left:'+(xv-50)+'px;top:'+y1v+'px;width:100px;height:'+gV+'px;pointer-events:none;z-index:7">'
            +'<div style="position:absolute;left:50px;top:0;bottom:0;width:1px;background:'+arrow+'.6)"></div>'
            +'<div style="position:absolute;top:0;left:50px;transform:translateX(-50%);border-left:3px solid transparent;border-right:3px solid transparent;border-bottom:5px solid '+arrow+'.7)"></div>'
            +'<div style="position:absolute;bottom:0;left:50px;transform:translateX(-50%);border-left:3px solid transparent;border-right:3px solid transparent;border-top:5px solid '+arrow+'.7)"></div>'
            +'<div class="dead-label" style="top:50%;left:55px;transform:translateY(-50%)" onmousedown="event.stopPropagation()" onclick="event.stopPropagation()">'
              +'<input type="number" min="0" value="'+gap+'" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" data-dir="v" onfocus="this.select()" onchange="setDeadPx(this)">'
              +'<span class="suffix">PX</span>'
              +'<input type="number" min="0" step="0.1" value="'+_pxToFt(gap)+'" data-pid="'+pid+'" data-asid="'+sa.id+'" data-bsid="'+sb.id+'" data-dir="v" onfocus="this.select()" onchange="setDeadFt(this)">'
              +'<span class="suffix">FT</span>'+_gapWarnHtml(gap)
            +'</div>'
          +'</div>';
        }
      }
    }
  }
  return html;
}

function renderCanvas(){
  if(_wpfFit&&!_wpfHeld()) _wpfFit.drawn=null;   /* 16lh-fit: a fresh draw works the scale out from the tiles' measured heights */
  const {sc,canvasW,canvasH}=vMetrics();
  if(presets.length===0||screens.length===0){
    // the launch mark as plain grey lines (16lz-noglow; it was a glowing cyan wireframe)
    const brandIcon =
      '<svg viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">'
      // 16ew (Omar): the launch mark is the QUICK START icon (wide screen with a
      // PIP inset + two screens below) — app/Quick Start Icon/lookbook_mark_neon.svg.
      // Serves desktop AND mobile (same onboarding card). The three-tile mark
      // lives on as the app/installer icon (PRIMARY set).
      + '<g>'
      +   '<rect x="11" y="11" width="78" height="45" rx="5" fill="none" stroke="currentColor" stroke-width="1.4"/>'
      +   '<rect x="11" y="60" width="37" height="29" rx="5" fill="none" stroke="currentColor" stroke-width="1.4"/>'
      +   '<rect x="52" y="60" width="37" height="29" rx="5" fill="none" stroke="currentColor" stroke-width="1.4"/>'
      +   '<rect x="53" y="32" width="32" height="20" rx="4" fill="none" stroke="#5d6778" stroke-width="0.9"/>'
      + '</g>'
      + '</svg>';
    document.getElementById('canvas-area').innerHTML=
      '<div class="ob-wrap"><div class="ob-card" onclick="lbStartShow(this)">'
      +'<div class="ob-icon">'+brandIcon+'</div>'
      +'<div class="ob-title">No Preset Yet</div>'
      +'<div class="ob-sub">Your show canvas is empty</div>'
      +'<div class="ob-cta"><span style="font-size:15px">\uff0b</span> Click here to start</div>'
      +'<div class="ob-alt" onclick="event.stopPropagation();openQS();" title="Quick Show Setup has three finished example shows">or open an example show</div>'   // 16jc
      +'</div></div>';
    return;
  }
  _wpfDraw(sc,canvasW,canvasH);   /* 16lh-fit: the tiles as before (_rcPresetRow, then _lbnSync), measured, drawn again when the measured heights move the scale */
}
/* bottom-left label of a destination: the top-most DISPLAYED layer in front of the resolution ("L3 · 1920x1080") */
function _lsTopTag(p,s){
  { const _cbS=_cbFind(p,s.id); if(_cbS&&_cbS.role==='s') return ''; }   /* 16lg-blend (R7): a slave's own layers / BG are hidden */
  var L=(p&&p.layers&&p.layers[s.id])||{}, top=0;
  Object.keys(L).forEach(function(k){ var n=parseInt(k,10); if(n>top&&n<=64&&L[k]&&!_lsLayerOff(p,s.id,n)) top=n; });
  if(top) return 'L'+top+' \u00b7 ';
  return _lsBgInfo(p,s).has?'BG \u00b7 ':'';
}
function _lbnApply(row,n){ for(var i=1;i<=4;i++) row.classList.toggle('lbn-s'+i,i<=n); }
/* the Advanced tile is drawn zoomed: rect lengths carry the zoom, layout lengths do not */
function _lbnScale(h){ var r=h.getBoundingClientRect().width, o=h.offsetWidth; return (o>0&&r>0)?(r/o):1; }
/* how far the Actions group runs past the header's right padding, in layout px (0 or less = nothing is cut off) */
function _lbnCut(h){
  var a=h.querySelector('.pr-actions'); if(!a) return 0;
  var k=_lbnScale(h)||1, pr=parseFloat(getComputedStyle(h).paddingRight)||0;
  return (a.getBoundingClientRect().right-h.getBoundingClientRect().right)/k+pr;
}
function _lbnFits(h,slot,need){
  if(slot&&need>0&&slot.clientWidth+0.5<need) return false;   /* the strip would have to scroll */
  return _lbnCut(h)<=0.5;
}
function _lbnWatch(){
  if(typeof ResizeObserver!=='function') return;
  if(!_lbnRO) _lbnRO=new ResizeObserver(function(){ _lbnSoon(); });
  /* #canvas-area and #fs-viewport are sized by the window and the side panels, never by what is inside them, so
     writing a step class can never resize the box being observed and the observer can never feed itself */
  ['canvas-area','fs-viewport'].forEach(function(id){ var el=document.getElementById(id); if(el&&!el._lbnSeen){ el._lbnSeen=true; _lbnRO.observe(el); } });
}
function _lbnSync(){
  _lbnRaf=0;
  _lbnWatch();
  var rows=[].slice.call(document.querySelectorAll('#canvas-area .preset-row,#fs-canvas .preset-row'));
  if(!rows.length) return;
  var _lbnMC=document.body.classList, _lbnMHad=_lbnMC.contains('lbn-measuring');
  _lbnMC.add('lbn-measuring');   /* 16kt-fix: read SETTLED geometry, never a width that is still animating */
  try{
  rows.forEach(function(r){ _lbnApply(r,0); });                /* one write pass: every row back to full size */
  void document.body.offsetWidth;   /* 16kt-fix: rung 0 is real before a single length is read */
  var jobs=[];
  rows.forEach(function(row){                                  /* one read pass: the tile's width and what its strip asks for */
    var h=row.querySelector('.preset-header'); if(!h||h.clientWidth<=0) return;   /* a tile on the page that is not showing keeps step 0 */
    var slot=h.querySelector('.lb-lslot');
    var need=slot?(parseFloat(slot.style.getPropertyValue('--lsw'))||0):0;
    jobs.push({row:row,h:h,slot:slot,need:need,key:((row.parentNode&&row.parentNode.id)||'')+'|'+h.clientWidth+'|'+need});
  });
  var memo={};
  jobs.forEach(function(j){
    if(memo[j.key]!=null){ _lbnApply(j.row,memo[j.key]); return; }   /* same container, same strip: same answer */
    var n=0;
    while(n<4&&!_lbnFits(j.h,j.slot,j.need)){ n++; _lbnApply(j.row,n); }
    memo[j.key]=n;
  });
  } finally { if(!_lbnMHad) _lbnMC.remove('lbn-measuring'); }
}
function _lbnSoon(){ if(!_lbnRaf) _lbnRaf=requestAnimationFrame(_lbnSync); }
function _rcPresetRow(p,sc,canvasVW,canvasVH){
    initStripPositions(p.id);
    const pos=p.positions||{};
    const bgFlags=_bgNeighbors(pos,p.id);
    const boxes=screens.map(s=>_rcScreenBox(p,s,pos,sc,bgFlags[s.id])).join('');
    const overlapVis=_rcOverlapVis(pos,sc,p.id);
    const deadVis=_rcDeadVis(pos,sc,p.id);
    const blendGroups=_rcBlendGroups(pos,sc,p.id);
    const szd=p.minimized?'border-radius:7px;width:'+(canvasVW+20)+'px':'min-width:'+(canvasVW+20)+'px';
    const cp=_copiedPreset;
    const _cur=_workingPid();
    return '<div class="preset-row'+(p.id===_cur?' pr-current':'')+'" data-pid="'+p.id+'" style="'+szd+'" ondragover="presetDragOver(event)" ondrop="presetDrop(event,\''+p.id+'\')">'
      +'<div class="preset-header" ondblclick="_safeToggleMinimize(event,\''+p.id+'\')">'
        +'<div draggable="true" ondragstart="presetDragStart(event,\''+p.id+'\')" ondragend="presetDragEnd()" style="display:flex;align-items:center;padding:0 6px 0 0;cursor:grab;color:var(--text3);opacity:.5;user-select:none;flex-shrink:0" title="Drag to reorder"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg></div>'
        +'<div style="display:flex;flex-direction:column;gap:1px">'
          +'<span style="font-size:9px;font-weight:800;color:var(--text3);letter-spacing:.1em;text-transform:uppercase">Preset</span>'
          +'<div style="display:flex;align-items:center;gap:5px">'
            +'<input class="p-code" id="pc-'+p.id+'" name="p-code" maxlength="4" value="'+_esc(p.code)+'" onblur="if(_vpSetPresetField(\''+p.id+'\',\'code\',this.value))renderTable()" onkeydown="if(event.key===\'Enter\')this.blur()">'
            +'<input class="p-name" id="pn-'+p.id+'" name="p-name" value="'+_esc(p.name)+'" onblur="if(_vpSetPresetField(\''+p.id+'\',\'name\',this.value))renderTable()" onkeydown="if(event.key===\'Enter\')this.blur()">'
          +'</div>'
        +'</div>'
        +'<div style="display:flex;flex-direction:column;gap:1px">'
          +'<span style="font-size:9px;font-weight:800;color:var(--text3);letter-spacing:.1em;text-transform:uppercase">Notes</span>'
          +'<input class="p-name" value="'+_esc(p.notes||'')+'" id="pnotes-'+p.id+'" name="p-notes" placeholder="Notes\u2026" style="width:180px;color:var(--text2)" onblur="if(_vpSetPresetField(\''+p.id+'\',\'notes\',this.value))renderTable()" onkeydown="if(event.key===\'Enter\')this.blur()">'
        +'</div>'
        +_lsStripHTML(p)
        +'<div style="display:flex;flex-direction:column;gap:1px;align-items:flex-end">'
          +'<span style="font-size:9px;font-weight:800;color:var(--text3);letter-spacing:.1em;text-transform:uppercase">Actions</span>'
          +'<div class="pr-actions" style="display:flex;align-items:center;gap:4px">'
            +'<button class="del-btn v-cyan" onclick="toggleAdvancedMenu(event)" title="Modifiers: options you switch on or off for the preset view (AOI Overlays, Blend Zones, Dead Space, Free Position). A switch shows on every preset, stays the way you left it on this computer and is not saved in the show. Fit Canvas trims this preset. This is not the Simple / Advanced page switch." aria-label="Modifiers: AOI Overlays, Blend Zones, Dead Space, Free Position, Fit Canvas"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>Modifiers<svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8" style="margin-left:4px;opacity:.7;vertical-align:-1px"><path d="M2 4l3 3 3-3z"/></svg></button>'
            +'<div style="width:1px;height:18px;background:var(--n-line)"></div>'
            +'<button class="del-btn '+(cp?'v-green':'v-off')+'" onclick="'+(cp?'actions.pastePreset(\''+p.id+'\')':'')+'" title="'+(cp?'Paste \''+cp.name+'\' \u2192 '+p.name+' (overwrites this preset)':'Copy a preset first')+'" aria-label="'+(cp?'Paste \''+cp.name+'\' \u2192 '+p.name+' (overwrites this preset)':'Copy a preset first')+'"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><polyline points="9 14 11 16 15 12"/></svg>Paste</button>'
            +'<button class="del-btn h-cyan" onclick="actions.copyPreset(\''+p.id+'\')" title="Copy preset (Ctrl/Cmd+C with a destination selected)" aria-label="Copy preset (Ctrl/Cmd+C with a destination selected)"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy</button>'
            +'<button class="del-btn h-amber" onclick="actions.resetPreset(\''+p.id+'\')" title="Reset this preset to the way Quick Setup made it. Asks what to reset: destinations, layers, AUX. One Undo brings it back." aria-label="Reset this preset: choose destinations, layers, AUX"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>Reset</button>'
            +'<div style="width:1px;height:18px;background:var(--n-line)"></div>'
            +'<button class="del-btn h-dim" onclick="actions.toggleMinimize(\''+p.id+'\')" style="padding:3px 8px" title="'+(p.minimized?'Expand':'Minimize')+'" aria-label="'+(p.minimized?'Expand':'Minimize')+'">'+(p.minimized?_CHEV2.right:_CHEV2.down)+'</button>'
            +'<button class="del-btn v-red" onclick="if(event.detail>1)return;actions.deletePreset(\''+p.id+'\')" style="padding:3px 8px" title="Remove preset" aria-label="Remove preset"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button>'   /* 16ln-presetbin (the full test's 6, Omar 2026-10-17: "click the trash can of the preset should only kill that one preset"): the trash deletes at once and the next preset moves up under the pointer, so the second click of a double-click deleted that one too. The second and later clicks of one multi-click (event.detail, the system's own double-click count) do nothing; a click, the keyboard and Undo as before. Desktop only */
          +'</div>'
        +'</div>'
      +'</div>'
      +(p.minimized?''
        :'<div class="screens-visual"><div style="position:relative;width:'+canvasVW+'px;height:'+canvasVH+'px;overflow:visible">'+boxes+overlapVis+deadVis+blendGroups+'</div></div>'
        +renderDSMVisual(p,sc,canvasVW)+renderDSMToolbar(p))
    +'</div>';
}

// Scrolls the canvas area to a specific preset (1-indexed).
function _scrollToPreset(idx1based){
  if(!Array.isArray(presets) || presets.length === 0) return;
  const idx = idx1based - 1;
  if(idx < 0 || idx >= presets.length) return;
  const target = document.querySelector('.preset-row[data-pid="' + presets[idx].id + '"]');
  if(target && typeof target.scrollIntoView === 'function'){
    target.scrollIntoView({behavior:'smooth', block:'start'});
  }
}
function updateLayerSelDOM(pid,sid,n,selected){
  if(typeof _lsSoon==='function') _lsSoon();   /* 16ks: the layer strip and its ghost view follow the pick */
  _tableSyncLayerSel();
  const chips=[...document.querySelectorAll(`.layer-chip[data-pid="${pid}"][data-sid="${sid}"][data-lid="${n}"]`)];   /* 16kt-merge3: Simple and Advanced each hold one, and only the first was ever cleared */
  chips.forEach(c=>c.classList.toggle('lsel',selected));
  const chip=chips[chips.length-1];
  if(!chip) return;
  chip.querySelectorAll('.lrh').forEach(h=>h.remove());
  if(selected){
    const screenBox=chip.closest('.screen-box');
    const vw=screenBox?screenBox.offsetWidth:parseInt(chip.parentElement?.style.width)||100;
    const vh=screenBox?screenBox.offsetHeight:parseInt(chip.parentElement?.style.height)||100;
    ['tl','tr','bl','br'].forEach(corner=>{
      const h=document.createElement('div');
      h.className=`lrh lrh-${corner}`;
      h.addEventListener('mousedown',(ev)=>startLayerResize(ev,pid,sid,n,corner,vw,vh));
      chip.appendChild(h);
    });
  }
}

function copyPreset(pid){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  _copiedPreset=JSON.parse(JSON.stringify(p)); _copiedPreset._worn=srcWornIn(p);   /* 16mb-onecol */ _copiedPreset._as=sizesAs(p.id);
  // Re-render so inline paste buttons update their state
  renderCanvas();
  // After re-render, briefly flash the (newly-rendered) CPY button green.
  // The previous version queried the button BEFORE re-render, so its
  // setTimeout restore ran against a stale (DOM-replaced) element.
  requestAnimationFrame(()=>{
    const copyBtn=document.querySelector(`button[onclick="actions.copyPreset('${pid}')"]`);
    if(!copyBtn) return;
    const origHtml=copyBtn.innerHTML;
    const origColor=copyBtn.style.color, origBorder=copyBtn.style.borderColor;
    copyBtn.innerHTML='\u2713 COPIED';
    copyBtn.style.color='var(--n-green)';
    copyBtn.style.borderColor='var(--n-green)';
    copyBtn.style.boxShadow='var(--n-shadow-raised)';
    setTimeout(()=>{
      // Restore only if the button still exists and hasn't been re-rendered.
      const stillBtn=document.querySelector(`button[onclick="actions.copyPreset('${pid}')"]`);
      if(stillBtn){
        stillBtn.innerHTML=origHtml;
        stillBtn.style.color=origColor;
        stillBtn.style.borderColor=origBorder;
        stillBtn.style.boxShadow='';
      }
    },1100);
  });
}
function _workingPid(){
  if(_currentPid&&Array.isArray(presets)&&presets.some(function(x){return x.id===_currentPid;})) return _currentPid;
  return (Array.isArray(presets)&&presets[0])?presets[0].id:null;
}
function _setWorkingPreset(pid,scrollTable){
  if(!pid) return;
  var changed=(pid!==_currentPid);
  _currentPid=pid;
  document.querySelectorAll('.preset-row.pr-current').forEach(function(r){ if(r.dataset.pid!==pid) r.classList.remove('pr-current'); });
  var row=document.querySelector('.preset-row[data-pid="'+pid+'"]'); if(row) row.classList.add('pr-current');
  var first=null;
  document.querySelectorAll('#tbody tr[data-pid]').forEach(function(tr){
    var on=(tr.dataset.pid===pid); tr.classList.toggle('grp-current',on);
    if(on&&!first) first=tr;
  });
  if(scrollTable&&changed&&first) _scrollTableToPreset(pid);
}
function _lbrInnerPos(iw,ih,rot){ return 'position:absolute;left:calc(50% - '+(iw/2)+'px);top:calc(50% - '+(ih/2)+'px);width:'+iw+'px;height:'+ih+'px;transform:'+(rot?'rotate('+rot+'deg)':'none')+';isolation:isolate;'; }
// Simple + the cover in Advanced: the same geometry as a CSS background (read-only there; the picture, not the clip)
function _fsCoverBg(img,name,pid,sid,n,s,chipW){
  const plain='url('+img+') center/cover no-repeat';
  const it=name?_fsMediaItem(name):null; const lm=getLayerMedia(pid,sid,n);
  if(!it||_fsGeomIsDefault(lm)||!s) return plain;
  const box=_fsLayerBoxPx(pid,sid,n,s); const g=_fsMediaGeom(it,lm,box.lw,box.lh,!n); if(!g) return plain;
  const k=chipW/g.lw;
  return 'url('+img+') '+(g.ex*k).toFixed(2)+'px '+(g.ey*k).toFixed(2)+'px / '+(g.ew*k).toFixed(2)+'px '+(g.eh*k).toFixed(2)+'px no-repeat';
}
