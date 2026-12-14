/* ═══ gui/cards.js ═══ the one card all three tools share, the + Add cards, the delete and add windows shared by the tools ═══ */
/* 16mb-cablering (Omar 2026-12-13: "do a color highlight around the tiles for the cables instead of changing the color from the layer"): a cable
   type is a flat line AROUND the tile in the cable type's colour: the picture of a card on the I/O Patch, Wire and Video Presets > Advanced, the
   whole tile in the Wire drawing and its prints. Sources and outputs alike ("the work flow between both should match"). Written on the element:
   a style rule was beaten by the hover and picked rules of some tiles. Nothing glows (USER_MANUAL 3.5). */
function _cableRing(c){ return 'border-color:#0a0e16;box-shadow:0 0 0 2px '+c; }   /* its own 1 px edge stays dark, so a yellow AUX on a yellow SDI cable still shows it */
function _cableEdge(c){ return 'border-color:'+c+';outline:2px solid '+c+';outline-offset:-2px'; }


// 12 basic screen colors
const SCREEN_COLORS=[
  {c:'#1a1a1a',n:'Black'},
  {c:'#3a3a3a',n:'Dark Grey'},
  {c:'#6b6b6b',n:'Grey'},
  {c:'#ffffff',n:'White'},
  {c:'#c0392b',n:'Red'},
  {c:'#e67e22',n:'Orange'},
  {c:'#f1c40f',n:'Yellow'},
  {c:'#27ae60',n:'Green'},
  {c:'#2980b9',n:'Blue'},
  {c:'#8e44ad',n:'Purple'},
  {c:'#16a085',n:'Teal'},
  {c:'__upload__',n:'Custom Image'},
];

/* ══ 16ky-iogrid (Omar 2026-09-27, his pictures 10.png / 11.png: Blackmagic Videohub next to his mock-ups) ═══════════════
   I/O Patch SIMPLE is a CARD GRID; ADVANCED stays the table ("simple is very visual and advance is the engineer side").
   FOUR titled sections, in this order: Sources, Destinations, AUX / DSM, Multiviewers. Each has a Videohub-style title row
   (an icon and the title, in its kind's colour as the I/O Patch and Wire already use it: sources blue, destinations
   orange, AUX / DSM amber, multiviewers yellow) with the section's Set-for-all and Remove tools on the right.
   Each + Add card of a section ADDS one (16la-wire-mv: they END a section, completing its last row; 16la-colour-mv (T): each an empty outline of
   the section's card) (+ Add source / destination / AUX / multiviewer) and does what the I/O Patch Add buttons do (16ky-r2b: a destination is always a real one,
   one undo step, the Save light). Then the show's items: FOUR ACROSS at 1440 px and wider, fewer on a narrower window,
   never a sideways scroll.
   A CARD is Wire's side-panel card: the same classes (Wire's own card CSS draws it, copied for #io-grid by
   _iogCloneWireCss), the same thumbnail upload / remove, CABLE chip, colour swatch + shuffle and Cable Type button (the
   Wire functions themselves, the same storage). The Simple table's own controls moved onto the card: the name box with
   its library ▼ (a source also keeps Wire's rename pencil), the grey line under the card (like the
   Videohub tile's second line; 16ky-r2: no Type and no notes on a card, both are on the Advanced page), Reset ↺ and Delete, the red bandwidth pill and the S1 / D1 / A1 number. A card's menus
   are the I/O Patch menus (Connector, Resolution, Type, name library: Custom… first, — Clear — second), so Simple and
   Advanced page 1 keep reading alike. Keyboard: Tab reaches every control; Enter / Space / Alt+↓ opens a menu, ↑ ↓ walk
   it, Enter picks, Escape closes; a redraw gives the focus back to the same control of the same card. */
var _iogCssDone=false;
const _IOG_TRI='<svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg>';
/* ══ 16lc-vpcards (Omar 2026-10-05 / 06: "Video Preset Advance Cards are wrong, I/O Patch Cards are correct ... if Source 1 (input 01) is
   millumin A everything that happens to the card anywhere on the program needs to match up everywhere else"; card "V2: + reset, trash, S1
   number"; add card "Same as I/O Patch"; new AUX "ON in every preset"). ONE CARD EVERYWHERE: the I/O Patch > Simple card
   (_iogCardHTML, with the card object _iogSrcObj / _iogOutObj builds for the I/O grid) is also the card of Wire's left panel (Simple and
   Advanced; not on the phone, which keeps Wire's own cards: frozen) and of the Video Presets > Advanced left panel, at Wire's size (236 px in
   the ~260 px panel, mockup V2): Wire's card plus the I/O name box and name menu, Reset, trash and the S1 / D1 / A1 number. Every control is
   the I/O Patch's own (its delegated handlers answer on #wire-panel-left / #fs-left-panel cards too, its menus, its setters), so a change made
   on any page is the same change: one Undo step, Save lit, and every page, the Look Book and the Excel read that item. The card colour is the
   cable colour or the uploaded picture; the layers on the tile keep their own colour. Numbers as the I/O Patch gives them: S = the source's
   place in _srcNameOrder, D = _bdNo, A = its place among the AUX / DSM outputs. Drag: a Wire card onto the Wire drawing (as before); a Video
   Presets SOURCE card onto a layer chip, a Layers row, a BG box or an AUX box (_fsSrcDragStart, unchanged); destination / AUX cards do not
   drag on Video Presets. LOOK: the rules are copied at run time (_lbcCloneCss), the same copy for both panels in the same order, so a Video
   Presets card computes the same styles as a Wire card. ══ */
var _lbcCssDone=false;
/* the rules that fit the I/O card into Wire's card width in a side panel ("@" = the panel). They are the approved mockup's fit rules (r16ll
   M1 / M2 / M4 / M5 / M6 / K2 / K5 / K6); ":not(.lbc-n)" weighs one class, as the mockup's ".mock-v2" did. The last keeps a header at Wire's
   260 px when the Video Presets panel is drawn narrower (200 px): its words stay on one line and the list scrolls sideways, the card never
   squeezed (a header is border-box: nothing changes at 260 px and up, so Wire looks as before; never in a folded 38 px strip) */
const _LBC_FIT=[
  '@ .iog-card.wire-source-card{margin:8px 12px}',
  '@ .iog-add.iog-wf{display:flex;margin:8px 12px;min-height:0}',
  '@ .iog-wf-name{white-space:normal;line-height:1.15}',
  '@ .iog-wf-label{overflow:visible}',
  '@:not(.lbc-n) .iog-card .sys-name-cell.iog-name-cell{display:block;padding-right:12px}',
  '@:not(.lbc-n) .iog-card .iog-name-text{display:inline;overflow-wrap:normal}',
  '@:not(.lbc-n) .iog-card .iog-name-cell .wire-src-pen{display:inline-flex;vertical-align:middle;margin-left:5px}',
  '@:not(.lbc-n) .iog-card .iog-name-cell .sys-name-chev{position:absolute;right:-4px;top:50%;transform:translateY(-50%)}',
  '@ .wire-pane-body > .fs-tabs{background:transparent}',
  '@ .wire-pane-body > .iog-card,@ .wire-pane-body > .iog-add.iog-wf{width:236px;box-sizing:border-box;flex:none}',
  '@ .wire-pane-body > .iog-add.iog-wf:last-child{margin-bottom:10px}',
  '@:not(.wire-panel-collapsed):not(.fs-collapsed) .wire-pane-hdr{min-width:260px}'
];
/* the Video Presets panel's own: its old header is only the collapsed strip now; the Video tab's file cards keep their 10 px from the edge */
const _LBC_FS=[
  '#fs-left-panel:not(.fs-collapsed) > .fs-panel-hdr{display:none}',
  '#fs-left-panel .wire-pane-body > .fs-src,#fs-left-panel .wire-pane-body > .fs-src-empty,#fs-left-panel .wire-pane-body > .fs-src-hint{margin-left:10px;margin-right:10px}',
  '#fs-left-panel .wire-pane-body > .fs-tabs + .fs-src{margin-top:10px}'
];
/* an I/O Patch edit made from a Wire or Video Presets card ends in _sysRender(): the page it was made on redraws too (once, next tick) */
var _lbcSysPend=false;
/* ══ end 16lp-p1rename / 16lp-nameclash / 16lp-wcnames ══ */
/* ══ 16lp-wirecards (the full test's #5, Omar 2026-10-17: "no they should be added to I/O Patch so they all match even when working in
   advance now, ask for the fist time is it just here or in I.O Patch and then also include always follow this rule a check mark for
   it"; a hand-made AUX: "A", an I/O-only AUX on the I/O Patch and Wire only; sources and destinations: "Yes, same as the AUX"; the Always
   choice is changed in Help › Accessibility; the Look Book: "Keep the rule", no I/O-only item prints in it). The + on a Wire Advanced
   heading asks where the new card goes, until Always is ticked (Help › Accessibility › Hand-made Wire cards changes it back):
   - Wire only: a hand-made card, as before (_wireAdvAddCustomSource / Dest / Dsm, which every direct call still makes).
   - Wire and the I/O Patch: a source is an I/O-only source with the next S number, in Wire's Sources list with the others; a
     destination an I/O-only destination (ioDests); an AUX an I/O-only AUX (new: an ioDests row with aux:true). They show on the I/O
     Patch (an IO card; the AUX in the AUX / DSM section), its Advanced page 1 and the I/O Excel (I/O AUX rows right after the AUX
     rows), and in Wire Advanced's lists, every I/O-only destination and AUX (page 1's too), where they drag onto the drawing like any
     card: the tile takes the card's name, size and cable. Not in the Look Book, not in Video Presets.
   - Their trash asks in the grey window (16lo-delwin, "use the same template ... on all sections"): Everywhere, I/O Patch, Wire, the
     page it is on ticked. The I/O Patch is their home, so it is everywhere (as Video Presets is for a destination); Wire alone takes its
     tiles off every drawing. Desktop only: the phone keeps its ways (frozen). ══ */
var _lbhcGo=false;   /* the window's Delete with the I/O Patch ticked: the I/O-only row's own delete runs, no second question */
// Defer first render so layout is painted and offsetWidth is accurate
// ---- Modal screen color swatches ----
let selModalColor='#1a1a1a';
function _kmSwap(h,a,b){ return h.slice(0,a)+h.slice(b)+h.slice(a,b); }   /* the thumb column (from a to b) moves after the info column (from b to the end) */
/* The grid draws with Wire's card CSS: every rule part "#wire-overlay .wire-<card part> …" of the page's stylesheet gets a
   copy for "#io-grid", made once into <style id="iog-wire-css">. Made at run time on purpose: the Wire export copies only
   :root and #wire-overlay rule parts and the Look Book's canvas CSS only its own names, so neither ever sees these; and a
   later change to Wire's card look reaches the I/O grid by itself. Rules inside @media are not copied. */
function _iogCloneWireCss(){
  if(_iogCssDone) return; _iogCssDone=true;
  const want=/\.wire-(source-card|thumb|source-info|source-name|src-pen|res-row|source-res|res-dropdown-btn|color-row|thumb-col|cable-btn|color-label|color-swatch|color-shuffle|thumb-cable-chip|thumb-auto|thumb-badge|thumb-upload-hint|thumb-clear)\b/;
  const skip=/wire-custom-card|wire-pane-body|wire-adv-tile|srcport|\.inherit|mb-color-swatch|wire-card-delete|dv-conn|wire-type-btn/;
  let css='';
  try{
    for(let i=0;i<document.styleSheets.length;i++){
      const sh=document.styleSheets[i]; if(sh.ownerNode&&sh.ownerNode.id==='iog-wire-css') continue;
      let rules; try{ rules=sh.cssRules; }catch(e){ continue; } if(!rules) continue;
      for(let j=0;j<rules.length;j++){
        const r=rules[j]; if(!r||!r.selectorText||!r.style) continue;
        const parts=r.selectorText.split(',').map(function(p){ return p.trim(); }).filter(function(p){ return p.indexOf('#wire-overlay ')===0&&want.test(p)&&!skip.test(p); });
        if(parts.length) css+=parts.map(function(p){ return '#io-grid '+p.slice(14); }).join(',')+'{'+r.style.cssText+'}\n';
      }
    }
  }catch(e){}
  const st=document.createElement('style'); st.id='iog-wire-css'; st.textContent=css; document.head.appendChild(st);
}
function _mvPicSrc(m){ return _IOG_MV_PICS[(_mvPicNo(m)||1)-1]; }
function _mvPicThumbOpen(c){
  const n=c.mvNo||1, nm=c.name||'';
  return '<div class="wire-thumb iog-thumb-fixed iog-mv-thumb iog-mv-cycle" role="button" tabindex="0" data-mv-pic="'+n+'" onclick="_mvPicCycle(\''+_iogIdAttr(c.id)+'\')" title="Multiviewer picture '+n+' of 4: click for the next one" aria-label="Multiviewer picture '+n+' of 4 of '+_esc(nm)+': show the next one">';
}
/* one card. c = { kind, id, name, num, color, thumbKey ('' = no picture slot), badge, colorRow, conn, res, pen }. 16ky-r2 (Omar 2026-09-27): a card is the name, the resolution and the cable type;
   no Type chip and no notes box (the Advanced page keeps both, unchanged, and nothing stored is touched) */
function _iogCardHTML(c){
  const k=c.kind, nm=c.name||'', da='data-sys-kind="'+_esc(k)+'" data-sys-id="'+_esc(String(c.id))+'"';
  const tk=c.thumbKey?_iogIdAttr(c.thumbKey):'', pic=c.thumbKey&&(typeof wireThumbnails==='object'&&wireThumbnails)?(wireThumbnails[c.thumbKey]||null):null;
  const over=_sysOverCable(c.conn||'',c.res||'',c.rf);   /* 16kz-refresh (R7): the item's own rate (set on Advanced page 1 or the phone) */
  const _km=(k!=='src');   /* 16kz-refresh (K): an output's card is mirrored: the info column first, the picture on the right */
  const _cb=_wirePortColor(c.conn);   /* 16mb-cablering */
  let h='<div class="wire-source-card iog-card iog-k-'+k+(_km?' iog-mirror':'')+'" data-iog-key="'+_esc(k+':'+c.id)+'" role="group" aria-label="'+_esc(c.num+' · '+nm)+'"'+(c.rootAttrs||'')+'>';   /* 16lc-vpcards: c.rootAttrs = the drag of a Wire / Video Presets card (none on the I/O Patch) */
  const _k0=h.length;
  h+='<div class="wire-thumb-col">';
  if(c.thumbKey) h+='<div class="wire-thumb" tabindex="0" role="button" aria-label="Upload a picture for '+_esc(nm)+'" onclick="_wireUploadThumbnail(\''+tk+'\')" title="Click to upload a custom thumbnail">';
  else if(c.mvCycle) h+=_mvPicThumbOpen(c);   /* 16la-wire-mv (N): the multiviewer's picture is a button: a click or Enter / Space shows the next one */
  else h+='<div class="wire-thumb iog-thumb-fixed'+(c.fixedPic?' iog-mv-thumb':'')+'" title="'+_esc(nm)+'">';
  if(_cb) h=h.replace(/<div class="wire-thumb(?=[ "])/,'<div style="'+_cableRing(_cb)+'" class="wire-thumb has-cbl');
  if(pic) h+='<img src="'+pic+'" alt="'+_esc(nm)+'" draggable="false" /><button class="wire-thumb-clear" onclick="_wireRemoveThumbnail(\''+tk+'\', event)" title="Remove thumbnail" aria-label="Remove the picture of '+_esc(nm)+'">\u2715</button>';
  else if(k==='src'&&_lbvCover(c.id)) h+='<img class="lbv-cover" src="'+_lbvCover(c.id)+'" alt="'+_esc(nm)+'" draggable="false" />';   /* 16lc-vpvideo: a video / picture file shows its cover (no remove: it is the file's own) */
  else if(c.fixedPic) h+='<img class="iog-fixed-pic" src="'+c.fixedPic+'" alt="'+_esc(nm)+'" draggable="false" />';   /* 16ky-r2b: the multiviewer picture (no upload, no remove) */
  else h+=_wireAutoThumbHTML(nm, c.color, k==='src'?{hint:1,badge:'CABLE',bls:0.08}:(k==='iodest'?{badge:'I/O only'}:{hint:!!c.thumbKey,badge:k==='aux'?'AUX/DSM':'Dest'}));   /* 16kz-refresh (I) */
  if(c.thumbKey) h+=_wireThumbHintHTML();
  h+=(k==='src')?('<span class="wire-thumb-cable-chip" style="background:'+_esc(_cb||c.color)+';color:'+_lbuInk(_cb||c.color)+(_lbuInk(_cb||c.color)==='#ffffff'?';text-shadow:none':'')+'" title="'+(_cb?'Cable type: '+_esc(c.conn):'No cable type yet')+'">CABLE</span>'):((pic||k==='iodest')?(c.badge||''):'');   /* 16lc-vpcards-fix (F4): never over the automatic name picture */
  h+='</div>'+(c.colorRow||'')+'</div>';
  const _k1=h.length;
  h+='<div class="wire-source-info">';
  h+='<div class="wire-source-name iog-name"><div class="sys-name-cell iog-name-cell"><span class="iog-name-text" aria-hidden="true">'+_lbuCardName(nm)+'</span>'   /* 16lv-names */
    +'<input class="sys-name-input" '+da+_lbuTip(nm)+' value="'+_esc(nm)+'" data-sys-old-name="'+_esc(nm)+'" placeholder="'+(k==='src'?'Source name':(k==='mv'?'Multiviewer name':'Destination name'))+'" aria-label="Name of '+_esc(c.num)+'" spellcheck="false" autocomplete="off">'
    +(c.pen?'<button type="button" class="wire-src-pen iog-pen" onclick="event.stopPropagation();_iogPen(this)" title="Rename this source everywhere: Simple, Advanced, Wire and every preset" aria-label="Rename '+_esc(nm)+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4L8 20H4v-4z"/></svg></button>':'')
    +'<button class="sys-name-chev" '+da+' data-sys-field="'+(k==='src'?'src-name':'dst-name')+'" title="Pick from library" aria-label="Pick a name for '+_esc(nm)+' from the library" aria-haspopup="listbox">'+_IOG_TRI+'</button></div></div>';
  h+='<div class="wire-res-row"><input type="text" class="wire-source-res" '+da+' value="'+_esc(c.res||'')+'" placeholder="resolution, type or pick" onchange="_iogResTyped(this)" aria-label="Resolution of '+_esc(nm)+'" spellcheck="false" autocomplete="off">'
    +'<button type="button" class="wire-res-dropdown-btn" '+da+' data-sys-field="resolution" data-sys-value="'+_esc(c.res||'')+'" onclick="event.stopPropagation();_sysOpenDropdown(this)" title="Pick a resolution" aria-label="Pick the resolution of '+_esc(nm)+'" aria-haspopup="listbox">'+_IOG_TRI+'</button></div>';
  h+=_wireCableBtnHTML(k,c.id,c.conn||'').replace(' data-wire-origin="1"','').replace(' aria-label="Cable type"',' aria-label="Connector of '+_esc(nm)+'" aria-haspopup="listbox"');   /* the I/O Patch's own pick: one undo step, Custom… types in place */
  h+='</div>';
  if(_km) h=_kmSwap(h,_k0,_k1);   /* 16kz-refresh (K) */
  const acts='<div class="iog-acts">'
    +'<button class="sys-icon-btn reset" '+da+' data-sys-action="reset" title="Reset metadata (keep name)" aria-label="Reset '+_esc(nm)+' (keep the name)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>'
    +'<button class="sys-icon-btn del" '+da+' data-sys-action="delete" title="Delete this '+(k==='src'?'source':(k==='mv'?'multiviewer':(k==='aux'?'AUX':'destination')))+'" aria-label="Delete '+_esc(nm)+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg></button></div>';
  h+='<div class="iog-foot">'   /* 16ky-r2: the grey line without the notes */
    +(over?'<span class="sys-warn-pill active iog-warn" role="img" aria-label="Bandwidth exceeded" title="'+(_rfNorm(c.rf)?_esc(_rfTip(c.conn,c.res,c.rf)):'Bandwidth exceeded, '+_esc(c.res).replace('x','×')+' is over '+_esc(c.conn)+' capacity')+'"></span>':'')
    +acts+_lbnChipHTML(c)+'</div>';   /* 16lc-vpcards-fix (E2): the number box; a card made with numEd types a number on the desktop */
  h+='</div>';
  return h;
}
function _iogPen(btn){ const cell=btn&&btn.closest('.sys-name-cell'); const inp=cell&&cell.querySelector('.sys-name-input'); if(inp){ try{ inp.focus(); inp.select(); }catch(e){} } }
function _iogAddHTML(sec,cls,o){   /* 16la-wire-mv (O): cls = the iog-add-xC classes of an add card that completes the last row. 16lc-vpcards: o = { fn, label, tip } of a Video Presets > Advanced add card (none: the I/O Patch's) */
  const t0={ src:['Add source','an I/O-only source: Wire and Video Presets list it too, and a preset can use it'],   /* 16lc-vpvideo (Omar: "Show them everywhere") */
            dst:['Add destination','a 1920×1080 destination at the end of the canvas'],
            aux:['Add AUX','a 1920×1080 AUX output'],
            mv:['Add multiviewer','an operator monitor, not on the canvas'] }[sec];
  const t=o?[o.label||t0[0],o.tip||t0[1]]:t0, fn=(o&&o.fn)||'_iogAdd';
  /* 16la-colour-mv (T, Omar 2026-09-29 ~15:40, his add_card_outline_mockup.png: "i want the icons to look like this that are empty
     ... more of a wire diagram of what the current tiles look like"): the + Add card is a dim, EMPTY WIREFRAME of its section's
     real card, the same size and layout: an empty dashed picture box, empty outline boxes where the resolution and the cable
     type sit, an empty colour bar + shuffle square under the picture (not on a multiviewer's, which has none), the grey bottom
     line with a dim Reset and trash and an empty number chip; the label ("+ Add source" with a dim pencil, as his mockup) where
     the card's name sits. A SOURCE add card has the picture box on the LEFT, a destination / AUX / multiviewer one on the RIGHT,
     like the cards beside it (this replaces 16kz-fix's "the + box stays on the left"; the big + box and the long description
     are gone, the description is the tooltip). The whole card is ONE control, as before (a click anywhere, or Enter / Space:
     one item, one Undo step); the outline is decoration (aria-hidden, no clicks of its own), its accessible name "Add source". */
  const out=(sec!=='src'), H=' aria-hidden="true"';
  const svg=function(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'; };
  const col='<div class="iog-wf-col"'+H+'><div class="iog-wf-pic"></div>'+((sec==='mv')?'':('<div class="iog-wf-crow">'+(out?'<span class="iog-wf-sq"></span><span class="iog-wf-bar"></span>':'<span class="iog-wf-bar"></span><span class="iog-wf-sq"></span>')+'</div>'))+'</div>';
  const info='<div class="iog-wf-info"'+H+'><div class="iog-wf-name"><span class="iog-wf-label">+ '+t[0]+'</span>'+((sec==='src')?svg('<path d="M17 3l4 4L8 20H4v-4z"/>'):'')+'</div><div class="iog-wf-box"></div><div class="iog-wf-box"></div></div>';
  const foot='<div class="iog-wf-foot"'+H+'><span class="iog-wf-ico">'+svg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>')+'</span><span class="iog-wf-ico">'+svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>')+'</span><span class="iog-wf-chip"></span></div>';
  return '<div class="iog-add iog-wf'+(out?' iog-wf-out':'')+(cls||'')+'" role="button" tabindex="0" data-iog-add="'+sec+'" onclick="'+fn+'(\''+sec+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();'+fn+'(\''+sec+'\');}" title="'+t[0]+': '+t[1]+'" aria-label="'+t[0]+'">'
    +(out?(info+col):(col+info))+foot+'</div>';
}
function _lbcCloneCss(){
  if(_lbcCssDone) return; _lbcCssDone=true;
  const wWant=/\.wire-(source-card|thumb|source-info|source-name|source-res|src-pen|res-row|res-dropdown-btn|color-row|color-label|color-swatch|color-shuffle|cable-btn|pane|panel-inline-toggle|panel-body)\b|#wire-sources-panel|\.lbm-mirror|\.lb-ico/;
  const wSkip=/wire-adv-tile|wire-custom-card|srcport|\.rp-|rp-details|rp-info|rp-presets|wire-panel-collapsed|mb-color-swatch|wire-card-delete|dv-conn|wire-type-btn|#wire-panel-right|wire-rpane|#wire-diagram|#wire-details|#wire-body|wire-side-section|wire-source-type-toggle|is-mobile|\.inherit/;
  const iWant=/\.iog-(card|name|pen|acts|foot|num|mirror|wf|add|thumb-fixed|warn)\b|\.iog-k-|\.sys-conn-ask\b/;   /* and the box Connector › Custom… types in (_sysConnAsk) */
  const iSkip=/iog-grid|iog-sec|iog-hd|iog-all|iog-add-x|iog-mv|iog-mini|iog-rm|is-mobile/;
  const off=/blend|overlap|dead-|aoi|:root|screens-visual|screen-box|screen-inner|screen-lbl|screen-res|layer-chip|chip-inner|chip-res|dsm-box|dsm-visual|bg-hide/;   /* the CSS trap: never a name the Look Book's canvas CSS copies */
  const P=[['#fs-left-panel','#fs-left-panel #fs-source-list'],['#wire-panel-left','#wire-panel-left #wire-sources-panel']];
  const io=['',''], wr=['',''];
  const add=function(a,k,parts,body){ const ok=parts.filter(function(p){ return !off.test(p)&&p.indexOf('#wire-overlay')!==0; }); if(ok.length) a[k]+=ok.join(',')+'{'+body+'}\n'; };
  try{
    for(let i=0;i<document.styleSheets.length;i++){
      const sh=document.styleSheets[i]; if(sh.ownerNode&&(sh.ownerNode.id==='iog-wire-css'||sh.ownerNode.id==='lbc-card-css')) continue;
      let rules; try{ rules=sh.cssRules; }catch(e){ continue; } if(!rules) continue;
      for(let j=0;j<rules.length;j++){
        const r=rules[j]; if(!r||!r.selectorText||!r.style) continue;
        const parts=r.selectorText.split(',').map(function(p){ return p.trim(); });
        const ip=parts.filter(function(p){ return p.indexOf('#io-grid ')===0&&iWant.test(p)&&!iSkip.test(p); });
        const wp=parts.filter(function(p){ return p.indexOf('#wire-overlay ')===0&&wWant.test(p)&&!wSkip.test(p); });
        for(let k=0;k<2;k++){
          if(ip.length) add(io,k,ip.map(function(p){ return P[k][0]+' '+p.slice(9); }),r.style.cssText);
          if(wp.length) add(wr,k,wp.map(function(p){ return p.replace(/^#wire-overlay #wire-sources-panel(?![\w-])/,P[k][1]).replace(/^#wire-overlay #wire-panel-left(?![\w-])/,P[k][0]).replace(/^#wire-overlay /,P[k][0]+' '); }),r.style.cssText);
        }
      }
    }
  }catch(e){}
  let css='';
  for(let k=0;k<2;k++) css+=io[k]+wr[k]+_LBC_FIT.map(function(x){ return x.split('@').join(P[k][0]); }).join('\n')+'\n';   /* the I/O card rules, then Wire's, then the fit: the order the I/O page and the mockup have */
  css+=_LBC_FS.join('\n')+'\n'+_lbvCss().join('\n')+'\n'+_lbfCss().join('\n')+'\n';   /* 16lc-vpvideo: the Video tab's Option C cards. 16lc-vpfinish: + ADD VIDEO at a file card's size, a file card's name as typed */
  const st=document.createElement('style'); st.id='lbc-card-css'; st.textContent=css; document.head.appendChild(st);
}
/* a source card; drag 'wire' (onto the Wire drawing), 'vp' (onto a Video Presets layer / BG / AUX) or '' */
function _lbcSrcCard(nm,i,drag){
  if(typeof i!=='number'||i<0) i=(_lbnSrcNo(nm)-1);   /* 16lc-vpcards-fix (E2) */
  const c=_iogSrcObj(nm,i);
  if(drag==='wire') c.rootAttrs=' draggable="true" ondragstart="_wireAdvDragStart(event, \''+_iogIdAttr(nm)+'\')" style="cursor:grab"';
  else if(drag==='vp') c.rootAttrs=' draggable="true" data-src="'+_esc(nm)+'" ondragstart="_fsSrcDragStart(event)" ondragend="_fsClearDropHot()" title="Drag onto a layer, a BG or an AUX box in the canvas" style="cursor:grab"';
  return _lbfFitCard(_iogCardHTML(c),nm,false);   /* 16lc-vpfinish (D8): a long one-word name is drawn smaller to fit */
}
/* a destination ('dest') or AUX / DSM ('aux') card, numbered as the I/O Patch numbers it; drag 'wire' or '' */
function _lbcOutCard(kind,o,drag){
  let num, slot;
  if(kind==='iodest'){ num='IO'; slot=o.aux?'I/O-only AUX':'I/O-only destination'; }   /* 16lp-wirecards: as its I/O Patch card */
  else if(kind==='dest'){ const n=_bdNo(o); num='D'+n; slot='Destination '+n; }   /* 16lc-vpcards-fix (E2): _bdNo is its D number */
  else { const n=_lbnOutNo('aux',o); num='A'+n; slot=(_sysResolveDsmType(o)||'AUX')+' '+n; }   /* 16lc-vpcards-fix (E2): its A number */
  const c=_iogOutObj(kind,o,num,slot);
  if(drag==='wire') c.rootAttrs=' draggable="true" ondragstart="'+((kind==='dest'||(kind==='iodest'&&!o.aux))?'_wireAdvDestDragStart':'_wireAdvDsmDragStart')+'(event, \''+_iogIdAttr(o.id)+'\')" style="cursor:grab"';
  return _lbfFitCard(_iogCardHTML(c),o.name||'',false);   /* 16lc-vpfinish (D8, Omar: never CONFIDENC / E) */
}
/* a press held inside host (a name box left by pressing another card's control): fn runs after it, so that press lands where it was aimed */
function _lbcLater(host,fn){
  if(!(typeof _lbUN==='object'&&_lbUN&&_lbUN.down&&_lbUN.downEl&&_lbUN.downEl.isConnected&&host&&host.contains(_lbUN.downEl))) return false;
  if(host._lbcWait) return true; host._lbcWait=true;
  let done=false, tm=0; const kinds=['pointerup','pointercancel','click'];
  const go=function(){ if(done) return; done=true; clearTimeout(tm); kinds.forEach(function(t){ window.removeEventListener(t,later,true); }); host._lbcWait=false; fn(); };
  const later=function(){ setTimeout(go,0); };
  kinds.forEach(function(t){ window.addEventListener(t,later,true); }); tm=setTimeout(go,1500);
  return true;
}
function _lbcAfterSys(){
  if(_lbcSysPend) return;
  const s=document.getElementById('sys-overlay'), w=document.getElementById('wire-overlay');
  if(s&&s.classList.contains('open')) return;
  if(!(typeof fsPresetId!=='undefined'&&fsPresetId)&&!(w&&w.style.display==='flex')) return;
  _lbcSysPend=true; setTimeout(function(){ _lbcSysPend=false; if(typeof scheduleRender==='function') scheduleRender(); },0);
}
/* (C3) Destination Properties' "Remove Globally" and AUX PROPERTIES' "Remove AUX Globally" ask first in the I/O Patch trash's own window,
   with its own words (one place for them: _sysRowDelete reads them here too). Cancel changes nothing; Delete is one Undo step. */
function _lbxDelBody(kind,info){
  let bodyHtml='';
  if(kind==='src'){
    bodyHtml='Delete the source <strong>'+_esc(info.name)+'</strong>?<br><br><span style="color:var(--n-red);font-weight:600">This removes the source from every preset where it\'s used</span> (layer assignments, backgrounds, AUX/DSM content) and from the home-page content picker.';
  } else if(kind==='dest'){
    bodyHtml='Delete the destination <strong>'+_esc(info.name)+'</strong>?<br><br><span style="color:var(--n-red);font-weight:600">This removes the destination from the canvas and from every preset</span> (positions, layers, backgrounds, AOI assignments).';
  } else if(kind==='aux'){
    bodyHtml='Delete the '+_esc(info.kindLabel)+' <strong>'+_esc(info.name)+'</strong>?<br><br><span style="color:var(--n-red);font-weight:600">This removes the '+_esc(info.kindLabel)+' from every preset</span> (assigned content, per-preset names, enable flags).';
  } else if(kind==='mv'){
    bodyHtml='Delete the Multiviewer <strong>'+_esc(info.name)+'</strong>?<br><br>Most shows keep an MV, operators rely on it. You can re-add via + Add multiviewer.';
  }
  return bodyHtml;
}
function _lbDelNote(kind,it,t){
  const any=t.vp||t.io||t.wire; if(!any) return { ok:false, note:'Tick where '+it.name+' goes from.' };
  const out=(kind!=='src');
  if(out&&t.vp&&it.last) return { ok:false, note:it.name+' is the only screen left: it cannot leave Video Presets. Add another screen first.' };
  if((t.vp&&t.io&&t.wire)||(out&&t.vp&&it.bd)){   /* 16ls-vponly: a destination / AUX off Video Presets only stays I/O-only */
    return { ok:true, note:it.name+' leaves the show.'+(it.next?(' '+it.next+' becomes '+it.num+' and every '+it.words+' after it moves up one.'):'') };
  }
  if(out&&t.vp) return _lbsDelNoteVP(kind,it,t);   /* 16ls-vponly */
  const pages=[]; if(!t.vp) pages.push('Video Presets'); if(!t.io) pages.push('the I/O Patch'); if(!t.wire) pages.push('Wire');
  let n=it.name+' stays in '+pages.join(' and ')+(it.num?(' and keeps '+it.num):'')+'.';
  if(t.io) n+=' + Add '+(kind==='src'?'source':kind==='dest'?'destination':'AUX')+' on the I/O Patch puts it back.';
  if(t.wire) n+=' Its card stays in Wire’s list to drag back.';
  return { ok:true, note:n };
}
/* the window. from: 'vp' | 'io' | 'wire' (the page the trash is on); done: after a Delete (Destination Properties closes) */
function _lbDelAsk(kind,id,from,done){
  const it=_lbDelItem(kind,id); if(!it) return;
  from=from||_lbDelPage();
  const out=(kind!=='src');
  const pre={ vp:from==='vp', io:from==='io'||(!!it.bd&&from==='vp'), wire:from==='wire'||(!!it.bd&&from==='vp') };   /* 16ls-vponly: a backdrop as before */
  const H={ vp:out?_lbsDelHintVP(kind,it):'Every preset’s layers, backgrounds and AUX boxes',   /* 16ls-vponly */
            io:'Its card, the I/O Excel and the Look Book’s I/O pages', wire:'Every Wire drawing (its card stays in Wire’s list)' };
  let msg='Take '+it.name+(it.num?' ('+it.num+')':'')+' off:';
  if(kind==='src'&&typeof _fsMediaItem==='function'&&_fsMediaItem(id)&&typeof _fsMediaUses==='function'){ const u=_fsMediaUses(id); msg+='\n'+(u.length?('Used in '+u.length+' place'+(u.length===1?'':'s')+': '+u.slice(0,8).map(function(x){ return x.label; }).join(', ')+(u.length>8?' and '+(u.length-8)+' more':'')+'.'):'Not used in any preset.'); }   /* a file: where it is used, as its trash said before (16lc-vpvideo) */
  showConfirm({ variant:'grey', title:'Delete '+it.name, message:msg,
    checks:[ { key:'all', label:'Everywhere', all:true, checked:pre.vp&&pre.io&&pre.wire },
             { key:'vp', label:'Video Presets', hint:H.vp, checked:pre.vp },
             { key:'io', label:'I/O Patch', hint:H.io, checked:pre.io },
             { key:'wire', label:'Wire', hint:H.wire, checked:pre.wire } ],
    checksTie: (out&&it.bd)?function(key,on,set){ if(key==='vp'&&on){ set('io',true); set('wire',true); } if((key==='io'||key==='wire')&&!on) set('vp',false); if(key==='all'&&!on){ set('vp',false); } }:null,
    checksState:function(t){ return _lbDelNote(kind,it,t||{}); },
    confirmLabel:'Delete', cancelLabel:'Cancel',
    onConfirm:function(t){ _lbDelDo(kind,id,t||{}); if(typeof done==='function') done(); } });
}
function _lbMvClash(nm){
  const low=_kzLow(nm), L=_kzOutLists(), find=function(a){ return (a||[]).find(function(x){ return x&&_kzLow(x.name)===low; }); };
  let k='iodest', o=find(L.io); if(!o){ k='dest'; o=find(L.scr); } if(!o){ k='aux'; o=find(L.aux); }
  if(!o) return false;
  const what=((k==='iodest'&&o.aux)?'the I/O-only AUX':({ iodest:'the I/O-only destination', dest:'the destination', aux:'the AUX' })[k])+' '+o.name;
  _lbClashAsk({ name:nm, newWhat:'The new multiviewer', otherWhat:what, suggest:_lbOutFree(nm),
    go:function(newGets,other){
      pushUndo();
      if(newGets){ const was=o.name; if(k==='iodest'){ _sysSetMeta('iodest',o.id,'name',other); _ioAdvRenameTwin('dest',was,other); } else _sysSetMeta(k,o.id,'name',other); _lbMvPush(nm); }
      else _lbMvPush(other);
      _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
      if(typeof scheduleRender==='function') scheduleRender(); _sysRender(); if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen();
    } });
  return true;
}
/* the trash of an I/O-only destination / AUX card (the I/O Patch, Wire's list, the Remove lists) */
function _lbhcDelAsk(id,from){
  const d=_lbhcIoOut(id,false)||_lbhcIoOut(id,true); if(!d) return;
  from=from||_lbDelPage();
  const nm=d.name||'(unnamed)', aux=!!d.aux, w=aux?'AUX':'destination', k=aux?'dsm':'dst', io=(from!=='wire');
  showConfirm({ variant:'grey', title:'Delete '+nm, message:'Take '+nm+' (an I/O-only '+w+') off:',
    checks:[ { key:'all', label:'Everywhere', all:true, checked:io },
             { key:'io', label:'I/O Patch', hint:'Its card, page 1 and the I/O Excel; an I/O-only '+w+' lives on the I/O Patch, so off it, it leaves the show', checked:io },
             { key:'wire', label:'Wire', hint:'Every Wire drawing (its card stays in Wire’s list)', checked:true } ],
    checksTie:function(key,on,set){ if(key==='io'&&on) set('wire',true); if(key==='wire'&&!on) set('io',false); },
    checksState:function(t){ t=t||{}; if(!t.io&&!t.wire) return { ok:false, note:'Tick where '+nm+' goes from.' };
      return { ok:true, note:t.io?(nm+' leaves the show.'):(nm+' stays on the I/O Patch. Its card stays in Wire’s list to drag back.') }; },
    confirmLabel:'Delete', cancelLabel:'Cancel',
    onConfirm:function(t){ t=t||{}; if(!t.io&&!t.wire) return;
      _sysWithUndo(function(){ if(t.io){ _lbhcGo=true; try{ _sysRowDelete('iodest',id); } finally{ _lbhcGo=false; } _lbDelWire(k,id,true); } else _lbDelWire(k,id,false); });
      _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
      _sysRender(); if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen(); } });
}
function _lbsDelHintVP(kind,it){
  if(it.bd) return 'The canvas and every preset (a backdrop is only in Video Presets)';
  if(it.off) return (kind==='dest'?'The canvas and every preset':'Every preset')+'; it is off the I/O Patch, so Wire keeps it as a hand-made card unless Wire is ticked too';
  return (kind==='dest'?'The canvas and every preset':'Every preset')+'; the I/O Patch keeps it as an I/O-only '+(kind==='dest'?'destination':it.word)+' unless that is ticked too';
}
function _lbsDelNoteVP(kind,it,t){
  const w=(kind==='dest')?'destination':it.word, gone=(kind==='dest')?'the canvas and every preset':'every preset';
  if(it.off&&t.wire) return { ok:true, note:it.name+' leaves the show.'+(it.next?(' '+it.next+' becomes '+it.num+' and every '+it.words+' after it moves up one.'):'') };   /* off the I/O Patch already: off all three */
  if(t.io||it.off) return { ok:true, note:it.name+' leaves '+gone+((t.io&&!it.off)?' and the I/O Patch':'')+'. Wire keeps it as a hand-made card: its tiles stay on Wire Advanced’s pages (the Simple drawing shows the show’s outputs only).' };
  return { ok:true, note:it.name+' leaves '+gone+'. The I/O Patch keeps it as an I/O-only '+w+(t.wire?'; its tiles leave every Wire drawing (its card stays in Wire’s list).':', and Wire keeps its tiles.') };
}
/* the number box of a card (I/O Patch, Wire, Video Presets): S3 / D1 / A2 as before; on the desktop a click (or Enter / Space) on it types a number */
function _lbnChipHTML(c){
  const k={src:'src',dest:'dst',aux:'aux'}[c.kind];
  if(!c.numEd||!k||_lbnOff()) return '<span class="iog-num" title="'+_esc(c.slot||c.num)+'">'+_esc(c.num)+'</span>';   /* 16lc-vpcards-fix4 (H1): the number box is shown on every card, not typed in (no click / Enter / Space editing, no warning) */
  return '<span class="iog-num lbn-num" tabindex="0" role="button" style="cursor:pointer" data-lbn-k="'+k+'" data-lbn-id="'+_esc(String(c.id))+'" title="'+_esc((c.slot||c.num)+' · click to change the number')+'" aria-label="'+_esc('Number '+c.num+' of '+(c.name||'')+': press to change it')+'" onclick="_lbnEdit(this,event)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();_lbnEdit(this,event);}">'+_esc(c.num)+'</span>';
}
function _lbnEdit(chip,ev){
  if(_lbnOff()) return;   /* 16lc-vpcards-fix4 (H1) */
  if(ev){ ev.stopPropagation(); }
  if(!chip||chip.querySelector('input')) return;
  const k=chip.dataset.lbnK, id=chip.dataset.lbnId, cur=_lbnNoOf(k,id); if(!_LBN_L[k]||!cur) return;
  chip.classList.add('lbn-editing');
  chip.innerHTML=_LBN_L[k]+'<input class="lbn-num-in" type="text" inputmode="numeric" maxlength="3" value="'+cur+'" aria-label="'+_esc('The number of '+(chip.closest('.iog-card')?((chip.closest('.iog-card').querySelector('.sys-name-input')||{}).value||''):''))+'" spellcheck="false" autocomplete="off" draggable="false" style="width:3.4ch;padding:0;margin:0;border:0;outline:0;background:transparent;color:var(--text);font:inherit;letter-spacing:inherit;text-align:left" onkeydown="_lbnKey(event,this)" onblur="_lbnCommit(this,false)" onclick="event.stopPropagation()" onmousedown="event.stopPropagation()" ondragstart="event.preventDefault();event.stopPropagation()">';
  const inp=chip.querySelector('input'); if(inp){ try{ inp.focus(); inp.select(); }catch(e){} }
}
function _lbnKey(e,inp){
  if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); _lbnCommit(inp,false); }
  else if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); _lbnCommit(inp,true); }
}
function _lbnChipBack(chip,k,n){ chip.classList.remove('lbn-editing'); chip.textContent=_LBN_L[k]+n; }
function _lbnCommit(inp,cancel){
  if(!inp||inp._lbnDone) return; inp._lbnDone=true;
  const chip=inp.closest('.lbn-num'); if(!chip) return;
  const k=chip.dataset.lbnK, id=chip.dataset.lbnId, cur=_lbnNoOf(k,id), v=String(inp.value||'').trim();
  const n=/^\d{1,3}$/.test(v)?parseInt(v,10):NaN;
  if(cancel||!(n>=1&&n<=999)||n===cur){ _lbnChipBack(chip,k,cur); return; }
  const who=_lbnWho(k,n,id);
  if(who!==null){
    _lbnChipBack(chip,k,cur); chip.style.borderColor='var(--n-red)'; chip.style.color='var(--n-red)'; setTimeout(function(){ chip.style.borderColor=''; chip.style.color=''; },1800);   /* the box says so: red for a moment, the old number back */
    if(typeof showAlert==='function') showAlert({variant:'warning',title:'Number in use',message:_LBN_L[k]+n+' is already '+who+'’s number. Pick another number, or change that one first.'});
    return;
  }
  _lbnSet(k,id,n);
}
/* ── (G) ALWAYS-SHOWN SCROLL BARS (the attack round; macOS "Show scroll bars: Always", or a mouse): a side panel's list that draws a scroll
   bar is widened by it, so its 236 px cards are never cut and nothing scrolls sideways: Video Presets > Advanced's panel is never narrower
   than _lbfPanelMin() (its cards and the bar), Wire's panel is 260 px and the bar. Overlay scroll bars take no room: nothing changes. ── */
function _lbgSbFit(which){
  try{
    if(which==='fs'){
      const p=document.getElementById('fs-left-panel'), l=document.getElementById('fs-source-list'); if(!p||!l||p.classList.contains('fs-collapsed')||!p.offsetWidth) return;
      if(l.offsetWidth-l.clientWidth<=0) return;   /* overlay scroll bars take no room: nothing to do (the usual case) */
      const need=_lbfPanelMin(); if((parseFloat(p.style.width)||p.offsetWidth)<need) p.style.width=need+'px';   /* its cards (260), its 1 px edge and the bar */
    } else {
      const p=document.getElementById('wire-panel-left'), l=document.getElementById('wire-sources-panel'); if(!p||!l||p.classList.contains('wire-panel-collapsed')) return;
      const sb=Math.max(0,l.offsetWidth-l.clientWidth), w=sb>0?(261+sb)+'px':'260px'; if(p.style.width!==w) p.style.width=w;   /* the cards' 260, its 1 px edge and the bar (the panel's width glides, so nothing is measured but the bar) */
    }
  }catch(e){}
}
function _iogFirstAdd(secEl){ return secEl?(Array.prototype.find.call(secEl.querySelectorAll('.iog-add'),function(x){ return x.getClientRects().length>0; })||null):null; }
/* 16lc-vpcards: the card object of a source (i = its place in _srcNameOrder) and of an output, as _iogRender built them; the Wire and
   Video Presets > Advanced left panels draw the same card (_lbcSrcCard / _lbcOutCard) */
function _iogSrcObj(nm,i){
    const meta=_sysGetSourceMeta(nm)||{}, col=_wireGetSourceMeta(nm).wireColor||_WIRE_COLOR_PALETTE[0], a=_iogIdAttr(nm);
    return { kind:'src', id:nm, name:nm, num:'S'+(i+1), slot:'Source '+(i+1), numEd:1, color:col, thumbKey:'src:'+nm, pen:true, conn:meta.connectorType||'', res:meta.resolution||'', rf:meta.refresh||'',   /* 16lc-vpcards-fix (E2): numEd, its number box types a number */
      colorRow:'<div class="wire-color-row"><span class="wire-color-label">CABLE COLOR</span><input type="color" class="wire-color-swatch" value="'+_esc(col)+'" onchange="_wireSetSourceField(\''+a+'\', \'wireColor\', this.value)" onclick="event.stopPropagation()" title="Pick the colour of this source, here and on every layer" aria-label="Colour of '+_esc(nm)+'" />'
        +'<button class="wire-color-shuffle" onclick="event.stopPropagation();_wireRandomizeSourceColor(\''+a+'\')" title="Pick a random colour for this source, here and on every layer" aria-label="Random colour for '+_esc(nm)+'"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg></button></div>' };
}
function _iogOutObj(kind,o,num,slot){
    const nm=o.name||'';
    const c={ kind:kind, id:o.id, name:nm, num:num, slot:slot, numEd:(kind==='dest'||kind==='aux')?1:0, conn:o.connectorType||'', res:(kind==='mv')?(o.resolution||''):((o.w&&o.h)?(o.w+'x'+o.h):''), rf:o.refresh||'' };   /* 16kz-refresh (R7) */
    if(kind==='dest'||kind==='aux'){
      const wk=(kind==='dest')?'dest':'dsm'; c.color=_wireNodeColor(wk,o.id); c.thumbKey=((kind==='dest')?'dst:':'dsm:')+o.id;
      c.badge=(kind==='dest')?'<span class="wire-thumb-badge" style="background:rgba(255,138,61,0.25);color:#ff8a3d">Dest</span>':'<span class="wire-thumb-badge" style="background:rgba(240,192,96,0.25);color:#f0c060">AUX/DSM</span>';
      c.colorRow=_wireNodeColorRowHTML(wk,_iogIdAttr(o.id),_esc(c.color),true);   /* 16kz-refresh (K): the random-colour button left, the colour bar right */
    } else {
      c.color=(kind==='mv')?'rgba(255,224,74,.22)':'rgba(var(--n-cyan-rgb),.20)'; c.thumbKey=''; if(kind==='mv'){ c.fixedPic=_mvPicSrc(o); c.mvCycle=1; c.mvNo=_mvPicNo(o)||1; }   /* 16ky-r2b; 16la-wire-mv (N): the multiviewer's own picture (1-4), a button that shows the next one */
      c.badge=(kind==='mv')?'':'<span class="wire-thumb-badge" style="background:rgba(var(--n-cyan-rgb),0.22);color:var(--n-cyan)">I/O only</span>';
    }
    return c;
}
function _sysRowDelete(kind,id){
  if(_lbfWcK(kind)){ _lbfWcDelete(kind,id); return; }   /* 16lc-vpfinish (D4): asks first, like the I/O Patch trash */
  if((kind==='src'||kind==='dest'||kind==='aux')){ _lbDelAsk(kind,id,null); return; }   /* 16lo-delwin: the page the card is on is ticked */
  if(kind==='mv'){ _lbMvDelete(id); return; }   /* 16lo-delwin (SPEC rule 10) */
  if((kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv')&&_lbDelAdvRow(kind,id)) return;   /* 16lo-delwin: a copied page-1 row */
  if(kind==='dest'&&_kzDelRefused(_kzScreenOf(id))) return;   /* 16kz-refresh (L1): the I/O Patch card's trash and the Remove Destination window */
  if(kind==='src'){ const _e=_sysGetSourceMeta(id); if(_e&&_e.ioOnly&&!_lbvInPresets(id)){ _sysRemoveSourceScoped(id); return; } }   /* 16lc-vpvideo: one a preset uses asks first, as any preset source */   // 16jh: an I/O-only row goes straight away (undoable), no preset warning
  if(kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv'){ const pg=_ioAdvPage(); const arr=_ioAdvArr(pg,kind); const i=arr.findIndex(x=>x&&x.id===id); if(i>=0){ if(typeof pushUndo==='function') pushUndo(); const _d=arr[i]; if(_d&&_d.autoB){ const _a=arr.find(x=>x&&x.id===_d.autoB); if(_a) _a.noAutoB=true; } if(ioAdvanced.page===0) _ioAdvUnsyncRow(kind,_d); arr.splice(i,1); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); } _sysRender(); return; }   // 16hm
  if(kind==='iodest'&&!_lbhcGo){ _lbhcDelAsk(id,null); return; }   /* 16lp-wirecards: in the grey window, as every trash */
  if(kind==='iodest'){
    if(typeof pushUndo==='function') pushUndo();
    _ioAdvDropTwinDest(id);
    if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)){ for(var _i=ioDests.length-1;_i>=0;_i--){ if(ioDests[_i]&&ioDests[_i].id===id) ioDests.splice(_i,1); } }
    _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
    _sysRender();
    return;
  }
  const info=_sysGetRowEntity(kind,id);
  const bodyHtml=_lbxDelBody(kind,info);   /* 16lc-vpaux (C3): its words live in one place; Destination Properties' and AUX PROPERTIES' Remove Globally ask with them too */
  _sysConfirmModal({
    title:'Delete '+(info.kindLabel||'Row'),
    bodyHtml:bodyHtml,
    confirmLabel:'Delete',
    destructive:true,
    onConfirm:function(){
      if(kind==='src'){
        if(typeof sources!=='undefined'&&Array.isArray(sources)){
          _ioAdvDropTwin('src',id);
          for(let i=sources.length-1;i>=0;i--){if(sources[i]&&sources[i].name===id) sources.splice(i,1);}
          sources.forEach(function(s){if(s&&s.backupOf===id){s.backupOf=null;s.type='Primary';}});
        }
        if(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)){
          for(let i=customLibrary.length-1;i>=0;i--){if(customLibrary[i]&&customLibrary[i].l===id) customLibrary.splice(i,1);}
        }
        if(typeof presets!=='undefined'&&Array.isArray(presets)){
          presets.forEach(function(p){
            if(p.layers){Object.keys(p.layers).forEach(function(sid){const lm=p.layers[sid];if(lm&&typeof lm==='object'){Object.keys(lm).forEach(function(n){if(lm[n]===id) delete lm[n];});}});}
            if(p.bgNames){Object.keys(p.bgNames).forEach(function(sid){if(p.bgNames[sid]===id) delete p.bgNames[sid];});}
            if(p.dsmContent){Object.keys(p.dsmContent).forEach(function(did){if(p.dsmContent[did]===id) delete p.dsmContent[did];});}
          });
        }
      } else if(kind==='dest'){
        if(typeof screens!=='undefined'&&Array.isArray(screens)){
          _ioAdvDropTwin('dst',info.name);
          for(let i=screens.length-1;i>=0;i--){if(screens[i]&&screens[i].id===id) screens.splice(i,1);}
        }
        if(typeof presets!=='undefined'&&Array.isArray(presets)){
          presets.forEach(function(p){
            if(p.positions&&p.positions[id]) delete p.positions[id];
            if(p.rotations&&p.rotations[id]!=null) delete p.rotations[id];
            if(p.layers&&p.layers[id]) delete p.layers[id];
            if(p.bgNames&&p.bgNames[id]) delete p.bgNames[id];
            if(p.bgColors&&p.bgColors[id]) delete p.bgColors[id];
            if(p.aoi&&p.aoi[id]) delete p.aoi[id];
            if(p.edidNotes&&p.edidNotes[id]) delete p.edidNotes[id];
            if(p.screenName&&p.screenName[id]) delete p.screenName[id];
          });
        }
      } else if(kind==='aux'){
        if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
          _ioAdvDropTwin('dst',info.name);
          for(let i=dsms.length-1;i>=0;i--){if(dsms[i]&&dsms[i].id===id) dsms.splice(i,1);}
        }
        if(typeof presets!=='undefined'&&Array.isArray(presets)){
          presets.forEach(function(p){
            if(p.dsmContent&&p.dsmContent[id]) delete p.dsmContent[id];
            if(p.dsmType&&p.dsmType[id]) delete p.dsmType[id];
            if(p.dsmName&&p.dsmName[id]) delete p.dsmName[id];
            if(p.dsmOn&&p.dsmOn[id]!=null) delete p.dsmOn[id];
          });
        }
      } else if(kind==='mv'){
        if(typeof multiviewers!=='undefined'&&Array.isArray(multiviewers)){
          _ioAdvDropTwin('dst',info.name);
          for(let i=multiviewers.length-1;i>=0;i--){if(multiviewers[i]&&multiviewers[i].id===id) multiviewers.splice(i,1);}
          _cmMvDropTiles(id);   /* 16la-colour-mv (R): its Wire tiles and their cables, every page and Simple, same undo step */
        }
      }
      _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
      if(typeof render==='function') scheduleRender();
      if(typeof renderTable==='function') renderTable();
      _sysRender();
    }
  });
}
// Upload icon shown on EVERY thumb (system + custom cards, with or without a
// photo) — 16el, Omar: it vanished after a photo was set and never existed on
// custom cards.
function _wireThumbHintHTML(){
  return '<span class="wire-thumb-upload-hint" aria-hidden="true" title="Click anywhere to upload"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg></span>';
}
function _wireAutoThumbHTML(name, colour, nf){
  if(nf) return '<div class="wire-thumb-auto"' + _lbuTip(name || '') + ' style="background:' + (colour || '#444') + '">' + _nfSpanHTML(_lbuOne(name || ''), Object.assign(_nfCardOpts(nf), { one: true })) + '</div>';   /* 16lv-names: one row of 12 */   /* 16kz-refresh (I): breaks between words only, a long word shrinks, clear of the upload mark */
  return '<div class="wire-thumb-auto" style="background:' + (colour || '#444') + '"><span>' + _esc(name || '') + '</span></div>';
}

// 16ei: Cable Type control for a source card. kind 'src' → id is the source
// NAME (sources[] is name-keyed, like the I/O Patch); kind 'wcustom' → id is the
// Advanced custom-library entry id. Opens the shared I/O Patch dropdown.
function _wireCableBtnHTML(kind, id, connectorType){
  const spec = _wireCableSpec(connectorType);
  const fam = spec ? spec.fam : '';
  const label = spec ? spec.type : 'Cable Type';
  return '<button type="button" class="wire-cable-btn' + (spec ? ' set ' + fam : '') + '" data-sys-kind="' + _esc(kind) + '" data-sys-id="' + _esc(String(id)) + '" data-sys-field="connector" data-sys-value="' + _esc(connectorType || '') + '" data-wire-origin="1" onclick="event.stopPropagation();_sysOpenDropdown(this)" title="' + (spec ? 'Cable type: ' + _esc(spec.type) + ', click to change' : 'Pick the cable / connector type, sets the wire colour + line pattern') + '" aria-label="Cable type">'
       + _lbPillIcoHTML(connectorType)
       + '<span class="wire-cable-btn-label">' + _esc(label) + '</span>'
       + '<span class="wire-cable-btn-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span>'
       + '</button>';
}
function _wireNodeColorRowHTML(kind, safeId, color, mirror){
  if(mirror){ const _o='<div class="wire-color-row">', _r=_wireNodeColorRowHTML(kind, safeId, color), _i=_r.indexOf('<button class="wire-color-shuffle"'); return _o + _r.slice(_i, _r.length - 6) + _r.slice(_o.length, _i) + '</div>'; }   /* 16kz-refresh (K): the random-colour button first, the colour bar at the outside edge */
  return '<div class="wire-color-row">'
    + '<input type="color" class="wire-color-swatch" value="' + color + '" onchange="_wireSetNodeColor(\'' + kind + '\', \'' + safeId + '\', this.value)" onclick="event.stopPropagation()" title="Click to pick a custom colour" />'
    + '<button class="wire-color-shuffle" onclick="event.stopPropagation();_wireRandomizeNodeColor(\'' + kind + '\', \'' + safeId + '\')" title="Pick a random colour from the palette" aria-label="Randomize colour">' + '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>' + '</button>'
    + '</div>';
}

function buildModalSwatches(){
  const msSwatches=document.getElementById('ms-swatches');
  if(!msSwatches)return;
  msSwatches.innerHTML=SCREEN_COLORS.map(sc=>{
    if(sc.c==='__upload__'){
      return `<div class="sc" style="background:#222;border:1.5px dashed #888;display:flex;align-items:center;justify-content:center;font-size:13px;color:#aaa" title="Upload custom image" onclick="pickModalImage()">🖼</div>`;
    }
    return `<div class="sc${sc.c===selModalColor?' active':''}" style="background:${sc.c}" title="${sc.n}" onclick="pickModalColor('${sc.c}')"></div>`;
  }).join('');
}

function pickModalColor(c){
  selModalColor=c;
  selModalBg=null;
  document.getElementById('ms-c').value=c;
  const hexEl=document.getElementById('ms-hex');
  const prev=document.getElementById('ms-preview');
  if(hexEl) hexEl.value=c;
  if(prev) prev.style.background=c;
  buildModalSwatches();
}

function pickModalImage(){
  const inp=document.createElement('input');
  inp.type='file';inp.accept='image/*';
  inp.onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    const reader=new FileReader();
    reader.onload=ev=>{
      selModalBg=ev.target.result;
      selModalColor='__upload__';
      buildModalSwatches();
    };
    reader.readAsDataURL(file);
  };
  inp.click();
}
