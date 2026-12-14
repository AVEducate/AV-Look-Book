/* ═══ gui/io-patch/simple.js ═══ I/O Patch, what is drawn: the card grid ═══ */
const _IOG_ICO={
  src:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="4.5" width="12" height="15" rx="2"/><path d="M2.5 12h10.5M10 8.5l3.5 3.5-3.5 3.5"/></svg>',
  dst:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="12" height="15" rx="2"/><path d="M11 12h10.5M18 8.5l3.5 3.5-3.5 3.5"/></svg>',
  aux:'mon', mv:'mv'
};
/* ══ end 16lc-vpcards block ══ */
/* the Simple table's S0 / D0 "Set for all" row, now in the section's title row: the same data-sys-* controls, the same bulk
   paths (one undo step, Custom… asks once). 16ky-r2b: each section has its own; D0 no longer reaches the AUX / DSM outputs. */
/* 16ky-r2b (Omar 2026-09-27, "each section should get its own each should have its own set for all row"): the Set for all
   row of each section changes only that section's cards. [kind of its controls, number chip, chip class, who it sets] */
const _IOG_ALL={ src:['src-all','S0','src-global','every source'], dst:['dst-all','D0','dst-global','every destination and I/O-only destination'],
  aux:['aux-all','A0','aux-global','every AUX / DSM output'], mv:['mv-all','M0','mv-global','every multiviewer'] };
/* the focus survives a redraw: which card (or section) held it, which control, the text being typed */
var _iogBlur=null;

// 2026-06-15: "Global" master row at the top of the Sources / Destinations
// tables (like Global Preset 00). Pick Connector/Type/Resolution here and it
// cascades to every row below; each row can still be overridden afterwards.
// RENDER-ONLY (kind 'src-all'/'dst-all', id '*') — never added to sources[]/
// screens[]/dsms[], so it can never appear in the look book or any export.
function _sysGlobalRowHtml(kind){
  var isSrc=(kind==='src');
  var allKind=isSrc?'src-all':'dst-all';
  var tfield=isSrc?'src-type':'dst-type';
  var badge=isSrc?'S0':'D0';
  var label=isSrc?'Set for all sources':'Set for all destinations';
  var da='data-sys-kind="'+allKind+'" data-sys-id="*"';
  var chev='<span class="pill-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></span>';
  var chipChev='<span class="chip-chev"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg></span>';
  var note=isSrc
    ? 'Set a value here to apply it to every source below, then change any row on its own.'
    : 'Set a value here to apply it to every destination below, then change any row on its own.';
  return '<div class="sys-row sys-row-global">'
    +'<div class="sys-row-icon '+(isSrc?'src-global':'dst-global')+'">'+badge+'</div>'
    +'<div class="sys-global-name">'+label+'</div>'
    +'<div><div class="sys-pill clickable empty" '+da+' data-sys-field="connector" data-sys-value=""><span class="pill-label">\u2014 Set all \u2014</span>'+chev+'</div></div>'
    +'<div><div class="sys-chip clickable empty" '+da+' data-sys-field="'+tfield+'" data-sys-value=""><span class="chip-label">\u2014 Set all \u2014</span>'+chipChev+'</div></div>'
    +'<div class="sys-res-wrap"><div class="sys-pill clickable empty" '+da+' data-sys-field="resolution" data-sys-value=""><span class="pill-label">\u2014 Set all \u2014</span>'+chev+'</div></div>'
    +'<div class="sys-warn-cell"></div>'
    +'<div class="sys-global-note">'+note+'</div>'
    +'<div class="sys-row-actions"></div>'
    +'</div>';
}
/* the Add buttons of the I/O Patch, as they were: Add Source (I/O only, its own undo step), Add Destination (16ky-r2b, Omar: "simple adds it
   everywhere": always a real destination, whatever the old Only Here scope was left at), Add AUX, Add MV (its own undo step). The two that never pushed one are wrapped into ONE undo step. */
function _iogAdd(sec){
  if(sec==='src'||sec==='dst'||sec==='aux'){ const _ev=window.event, _c=(_ev&&_ev.target&&_ev.target.closest)?_ev.target.closest('#io-grid .iog-add'):null; if(_lbAddAsk(sec,_c||document.querySelector('#io-grid .iog-add[data-iog-add="'+sec+'"]'))) return; }   /* 16lo-addback */
  const _laA=document.activeElement, _laK=!!(_laA&&_laA.classList&&_laA.classList.contains('iog-add'));   /* 16la-wire-mv (O) */
  _iogAddItem(sec);   /* 16lc-vpcards: the add itself, which the Video Presets > Advanced + Add cards make too */
  const s=document.querySelector('#io-grid [data-iog-sec="'+sec+'"]'); const all=s?s.querySelectorAll('.iog-card'):[]; const last=all.length?all[all.length-1]:null;
  if(last&&last.scrollIntoView) try{ last.scrollIntoView({block:'nearest'}); }catch(e){}
  if(_laK&&!document.querySelector('#dlg-overlay.show')) _iogFocusAdd(sec);   /* 16la-wire-mv (O): the focus stays on the section's first + Add card, where the next one will land */
}
/* the + Add card of the I/O Patch: the list when something is off the patch */
function _lbAddAsk(sec,card){
  if(!card||!_lbAddOff(sec).length) return false;
  card.dataset.sysField='io-add'; card.dataset.sysKind=sec;
  _sysOpenDropdown(card);
  return true;
}
function _iogAllHTML(kind){
  const K=_IOG_ALL[kind]||_IOG_ALL.dst, allKind=K[0], da='data-sys-kind="'+allKind+'" data-sys-id="*"';
  const chev='<span class="pill-chev">'+_IOG_TRI+'</span>';   /* 16ky-r2: the bar has no Type box (Type is set on the Advanced page) */
  const who=K[3];
  return '<div class="iog-all sys-row-global" title="Set a value here to apply it to '+who+', then change any card on its own.">'
    +'<div class="sys-row-icon '+K[2]+'">'+K[1]+'</div><span class="iog-all-cap">Set for all</span>'
    +'<div class="iog-all-cell"><div class="sys-pill clickable empty" '+da+' data-sys-field="connector" data-sys-value="" tabindex="0" role="button" aria-haspopup="listbox" aria-label="Set the connector of '+who+'"><span class="pill-label">Connector</span>'+chev+'</div></div>'
    +'<div class="iog-all-cell sys-res-wrap"><div class="sys-pill clickable empty" '+da+' data-sys-field="resolution" data-sys-value="" tabindex="0" role="button" aria-haspopup="listbox" aria-label="Set the resolution of '+who+'"><span class="pill-label">Resolution</span>'+chev+'</div></div>'
    +'</div>';
}
function _iogHeadHTML(sec,title,n,tools){
  const ico=_IOG_ICO[sec]; const icon=(ico.charAt(0)==='<')?ico:_lbIcoHTML(ico);
  return '<div class="iog-hd"><span class="iog-hd-ico">'+icon+'</span><h2 class="iog-hd-title">'+title+'</h2><span class="iog-hd-count" title="'+n+' in this show">'+n+'</span>'
    +'<div class="iog-hd-tools">'+(tools||'')+'</div></div>';
}
function _iogRmHTML(fn,what){ return '<button type="button" class="sys-add-btn iog-rm" onclick="'+fn+'()" title="Remove '+what+'…" aria-label="Remove '+what+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>Remove</button>'; }
/* ══ 16la-wire-mv (O, Omar 2026-09-29 12:05: "lets do the 4 Row still but at the bottom if we are 1 or 2 or 3 the rest of the row
   should be ... + add X this applies for all the section source, Destination, AUX/DSM and MV. example we have 10 sources row 1
   and 2 are full but row 3 is only 2 source there should be 2 blank add x for that section so the user just add right where it
   end a new X"). A section's cards come first, in the same order; its "+ Add ..." card is no longer the first card: the LAST ROW
   is completed with "+ Add ..." cards (10 sources four across: 4 + 4 + 2 sources and 2 add cards). Each one is the add card as
   it was (the same words and behaviour; its look since 16la-colour-mv (T): an outline of the section's card; click / Enter / Space: ONE item, one Undo step, landing at the end of the
   section, where the add card was). How many show follows the columns the grid shows: add card k carries iog-add-xC for every
   column count C (4, 3, 2, 1) it is not needed at, and four CSS rules next to the .iog-grid column rules hide it there, so a
   window resize re-fills the row with no redraw. A full last row (8 sources four across) and an empty section get one full
   row of add cards (Omar's defaults, not yet answered by him); an empty section has no note (16la-colour-mv S1). After an
   add made from an add card the focus is on the section's first add card (where the next one lands). ══ */
function _iogAddFillHTML(sec,n){
  const need=function(c){ const r=n%c; return r?(c-r):c; }, K=Math.max(need(4),need(3),need(2),need(1));
  let h='';
  for(let k=0;k<K;k++){ let x=''; [4,3,2,1].forEach(function(c){ if(k>=need(c)) x+=' iog-add-x'+c; }); h+=_iogAddHTML(sec,x); }
  return h;
}
function _iogFocusAdd(sec){ const a=_iogFirstAdd(document.querySelector('#io-grid [data-iog-sec="'+sec+'"]')); if(a&&document.activeElement!==a) try{ a.focus({preventScroll:true}); }catch(e){} }
function _iogSecHTML(sec,title,cards,tools){   /* 16la-fix: the empty-section note's argument is gone (16la-colour-mv S1 dropped the note) */
  return '<section class="iog-sec iog-'+sec+'" data-iog-sec="'+sec+'" aria-label="'+title+'">'+_iogHeadHTML(sec,title,cards.length,tools)
    +'<div class="iog-grid">'+cards.join('')+_iogAddFillHTML(sec,cards.length)+'</div></section>';   /* 16la-colour-mv (S1, Omar 2026-09-29 ~15:20: "do not keep note"): an empty section shows only its row of + Add cards, no note */   /* 16la-wire-mv (O): the cards first, then the + Add cards that complete the last row */
}
function _iogRender(){
  const host=document.getElementById('io-grid'); if(!host) return;
  if(typeof _lbUN==='object'&&_lbUN&&_lbUN.down&&_lbUN.downEl&&_lbUN.downEl.isConnected&&host.contains(_lbUN.downEl)&&typeof _sysRenderAfterPress==='function'){ _sysRenderAfterPress(); return; }   /* a press inside the grid (a name box left by clicking another card): redraw after it, so that click lands */
  _iogCloneWireCss();
  const spot=_iogSpot(host,document.activeElement)||((_iogBlur&&Date.now()-_iogBlur.t<400)?_iogBlur.spot:null); _iogBlur=null;
  const _lbnNo=_lbcSrcNo();   /* 16lc-vpcards-fix (E2): each card its S number */
  const srcCards=_sysIoSources().map(function(nm,i){ return _iogCardHTML(_iogSrcObj(nm,(_lbnNo&&Object.prototype.hasOwnProperty.call(_lbnNo,nm))?_lbnNo[nm]:i)); });   /* 16lc-vpcards: the card object Wire and Video Presets use too */
  const outCard=function(kind,o,num,slot){ return _iogCardHTML(_iogOutObj(kind,o,num,slot)); };
  const dstCards=_iogDests().map(function(s){ const i=_bdNo(s)-1; return outCard('dest',s,'D'+(i+1),'Destination '+(i+1)); })   /* 16kx-r3 (K): numbered without the backdrops, one number per destination (around a backdrop D1, D2) */
    .concat(_lbhcIoOuts(false).map(function(d){ return outCard('iodest',d,'IO','I/O-only destination (it prints after the AUX rows in the I/O Excel)'); }));   /* 16lp-wirecards: an I/O-only AUX is in the AUX / DSM section */
  const auxCards=_lbnSortOut('aux',((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]).filter(function(d){ return !!d&&!_outIoOff(d); })).map(function(d,i){ const _n=_lbnOutNo('aux',d); return outCard('aux',d,'A'+_n,(_sysResolveDsmType(d)||'AUX')+' '+_n); }).concat(_lbhcIoOuts(true).map(function(d){ return outCard('iodest',d,'IO','I/O-only AUX (it prints after the AUX rows in the I/O Excel)'); }));   /* 16lp-wirecards */   /* 16lc-vpcards-fix (E2): in number order, each its A number */
  const mvCards=((typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]).filter(Boolean).map(function(m,i){ return outCard('mv',m,'MV'+(i+1),'Multiviewer '+(i+1)); });
  /* a section's Set for all row shows when the section has a card, as the table's Set-for-all rows did; 16ky-r2b: every section
     has its own (D0: the destinations and I/O-only destinations only) and a Remove at the right end of its title */
  host.innerHTML=
      _iogSecHTML('src','Sources',srcCards,(srcCards.length?_iogAllHTML('src'):'')+_iogRmHTML('_sysOpenRemoveSourceModal','an I/O-only source'))
    + _iogSecHTML('dst','Destinations',dstCards,(dstCards.length?_iogAllHTML('dst'):'')+_iogRmHTML('_iogRmDest','a destination'))
    + _iogSecHTML('aux','AUX / DSM',auxCards,(auxCards.length?_iogAllHTML('aux'):'')+_iogRmHTML('_sysOpenRemoveAUXModal','an AUX / DSM output'))
    + _iogSecHTML('mv','Multiviewers',mvCards,(mvCards.length?_iogAllHTML('mv'):'')+_iogRmHTML('_sysOpenRemoveMVModal','a multiviewer'));
  _iogRefocus(host,spot);
}
