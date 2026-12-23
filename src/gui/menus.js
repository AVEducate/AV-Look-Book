/* ═══ gui/menus.js ═══ dropdown menus and pickers more than one tool uses: opening, placing, closing, keyboard in a menu ═══ */

/* 16kw-r2 (Omar 2026-09-26): "— Clear —" on an OUTPUT's Resolution is greyed out: it stays second, so the menus still
   match, but it is disabled (no click, no mark, no keyboard stop) with this tooltip. An output's resolution is its size
   (a destination's or an AUX's Clear never changed anything). The kinds: destination, AUX / DSM, multiviewer, I/O-only
   destination, the outputs' Set-for-all row, the Advanced pages' output rows and their Set-for-all rows. Sources keep a
   live Clear. The phone's Resolution sheet asks for the same (mbIoOpenRes, openSharedResPicker's clearOff). */
var _SYS_OUT_RES_CLEAR_TIP="An output's resolution is its size";

// ── Source name library (Phase 1D) ────────────────────────────────────
var _SYS_SOURCE_NAME_LIBRARY=[
  {group:"Cameras / IMAG"},
  {value:"IMAG",label:"IMAG",meta:"camera program"},
  {value:"Camera",label:"Camera"},
  {value:"CAM 1",label:"CAM 1"},
  {value:"CAM 2",label:"CAM 2"},
  {group:"Graphics"},
  {value:"PPT",label:"PPT",meta:"PowerPoint"},
  {value:"Slides",label:"Slides"},
  {value:"GFX",label:"GFX",meta:"graphics generator"},
  {value:"Logo",label:"Logo"},
  {value:"Title",label:"Title"},
  {value:"Bug",label:"Bug",meta:"branding / watermark"},
  {group:"Playback"},
  {value:"Playback",label:"Playback"},
  {value:"Video Playback",label:"Video Playback"},
  {value:"PB",label:"PB",meta:"shorthand"},
  {group:"Overlays"},
  {value:"Lower Thirds",label:"Lower Thirds"},
  {value:"L3",label:"L3",meta:"shorthand"},
  {value:"L3 Notes",label:"L3 Notes"},
  {group:"Utility"},
  {value:"Black",label:"Black"},
  {value:"Color Bars",label:"Color Bars"},
  {value:"Prompter",label:"Prompter",meta:"teleprompter"},
  {value:"Test Pattern",label:"Test Pattern"}
];

// ── Resolution clipboard (Phase 2 parity) ──────────────────────────────
var _sysResClipboard=null;

// ── Destination name library (LED / SCREEN / TV) ───────────────────────
var _SYS_DEST_NAME_LIBRARY=[
  {group:"Generic destinations"},
  {value:"LED",label:"LED",meta:"LED wall / panel"},
  {value:"SCREEN",label:"SCREEN",meta:"projection screen"},
  {value:"TV",label:"TV",meta:"monitor / television"}
];
// Menu rows: the icon takes the dot's colour; anything without an icon keeps the dot.
function _lbMenuIco(kind,val,dot){
  const k=(kind==='conn')?_lbConnIconKey(val):_lbTypeIconKey(kind==='src',val);
  if(!k) return dot;
  const w=document.createElement('span'); w.className='lb-ico-wrap'; w.style.color=dot.style.color; w.innerHTML=_lbIcoHTML(k); return w;
}
function closeSharedResPicker(){
  if(!_activeSharedResMenu) return;
  if(_activeSharedResMenu.menu&&_activeSharedResMenu.menu.parentNode){
    _activeSharedResMenu.menu.parentNode.removeChild(_activeSharedResMenu.menu);
  }
  if(_activeSharedResMenu.outsideHandler){
    document.removeEventListener('mousedown', _activeSharedResMenu.outsideHandler, true);
  }
  if(_activeSharedResMenu.reflowHandler){
    window.removeEventListener('scroll', _activeSharedResMenu.reflowHandler, true);
    window.removeEventListener('resize', _activeSharedResMenu.reflowHandler, true);
  }
  if(_activeSharedResMenu.anchor) _menuMark(_activeSharedResMenu.anchor,false);   // 16go/16gp
  _activeSharedResMenu=null;
}
function openSharedResPicker(opts){
  opts=opts||{};
  if(_activeSharedResMenu&&opts.anchor&&_activeSharedResMenu.anchor===opts.anchor){ closeSharedResPicker(); return null; }   // 16gt: the ▼ is a toggle
  closeSharedResPicker();
  const anchor=opts.anchor;
  if(!anchor) return null;
  _menuMark(anchor,true);   // 16go/16gp: header + ▼ show the open state while the picker is up
  const currentValue=opts.currentValue||'';
  const showInUse=opts.showInUse!==false;
  function pick(w, h, label){
    if(typeof opts.onPick==='function'){
      try { opts.onPick({w:w, h:h, label:label||''}); }
      catch(e){ console.error('Resolution picker callback failed:', e); }
    }
    closeSharedResPicker();
  }
  const menu=document.createElement('div');
  menu.className='sys-dd shared-res-dd';
  if(anchor.classList&&anchor.classList.contains('qs-res-btn')) menu.dataset.fit='header';   // 16gs: Quick Setup body = its field's width
  const wireFit=!!(anchor.closest&&anchor.closest('.wire-res-row'));   // 16gv: Wire card — body cut to the 90px row, compact labels (Omar: "Custom" / "Standards")
  if(wireFit){ menu.dataset.fit='header'; menu.classList.add('wire-fit'); }
  // 1. Custom resolution — open the EDID modal, forward result via onSave.
  const customItem=document.createElement('div');
  customItem.className='sys-dd-item custom';
  const cText=document.createElement('span');
  cText.className='item-text';
  cText.textContent=wireFit?'Custom':'+ Custom resolution…';
  customItem.appendChild(cText);
  const cMeta=document.createElement('span');
  cMeta.className='item-meta';
  cMeta.textContent='type W × H';
  customItem.appendChild(cMeta);
  customItem.addEventListener('click', function(ev){
    ev.stopPropagation();
    closeSharedResPicker();
    if(typeof _sysOpenCustomResModal==='function'){
      _sysOpenCustomResModal('custom', '', currentValue || '1920x1080', {
        onSave: function(val){
          const parts=String(val).split('x');
          const w=parseInt(parts[0])||0, h=parseInt(parts[1])||0;
          const match=RES_STANDARDS.find(r=>r.w===w&&r.h===h);
          pick(w, h, match?match.label:'Custom');
        }
      });
    }
  });
  menu.appendChild(customItem);
  // 2. Used in this show — auto-detected from screens/dsms/sources.
  if(showInUse){
    const inUse=(typeof getResolutionsInUse==='function')?getResolutionsInUse():[];
    if(inUse.length){
      const g=document.createElement('div');
      g.className='sys-dd-group';
      g.textContent='Used in this show';
      menu.appendChild(g);
      inUse.forEach(function(r){
        const it=document.createElement('div');
        const val=r.w+'x'+r.h;
        it.className='sys-dd-item'+(val===currentValue?' selected':'');
        const t=document.createElement('span');
        t.className='item-text';
        t.textContent=r.w+'×'+r.h;
        it.appendChild(t);
        const m=document.createElement('span');
        m.className='item-meta';
        m.textContent='in use';
        it.appendChild(m);
        it.addEventListener('click', function(ev){ ev.stopPropagation(); pick(r.w, r.h, r.label); });
        menu.appendChild(it);
      });
    }
  }
  // 3. Full categorized list — one section per category in display order.
  const cats=(typeof getResolutionCategories==='function')?getResolutionCategories():[];
  cats.forEach(function(cat){
    const g=document.createElement('div');
    g.className='sys-dd-group';
    g.textContent=(wireFit&&cat.label==='Standard HD')?'Standards':cat.label;
    menu.appendChild(g);
    cat.items.forEach(function(r){
      const it=document.createElement('div');
      const val=r.w+'x'+r.h;
      it.className='sys-dd-item'+(val===currentValue?' selected':'');
      const t=document.createElement('span');
      t.className='item-text';
      t.textContent=r.w+'×'+r.h;
      it.appendChild(t);
      const m=document.createElement('span');
      m.className='item-meta';
      m.textContent=r.label;
      it.appendChild(m);
      it.addEventListener('click', function(ev){ ev.stopPropagation(); pick(r.w, r.h, r.label); });
      menu.appendChild(it);
    });
  });
  // ── Mobile (Layer 3): slide in from the right as a narrow sheet over a
  // blurred backdrop, so focus lands on the resolution to fix. The narrow
  // look + numbers-only list come from the .mb-res-sheet CSS (which hides
  // .item-meta). No anchor positioning / scroll-follow needed.
  // Position relative to the anchor — fallback to viewport-safe top
  // (respects the persistent toolbar) if the dropdown would clip.
  document.body.appendChild(menu);
  // Reposition relative to the anchor's CURRENT viewport rect. Extracted
  // so we can re-run it on scroll/resize — important inside the Quick
  // Setup modal, which scrolls INTERNALLY (window.scrollY stays 0), so a
  // position computed once would "pop out" and not follow the anchor.
  function positionMenu(){
    _menuPlace(menu, _menuRectEl(anchor).getBoundingClientRect(), anchor);   // 16gp: the one placement rule (below, flip above, joined corners)
  }
  positionMenu();
  // Follow the anchor on scroll (capture-phase catches scrolls from any
  // nested scroll container, e.g. the QS modal body) and on resize.
  function onReflow(){ positionMenu(); }
  window.addEventListener('scroll', onReflow, true);
  window.addEventListener('resize', onReflow, true);
  // Click-outside to dismiss. Capture-phase so it runs before any
  // anchor-click toggling reopens the menu.
  function onOutside(ev){
    if(menu.contains(ev.target)) return;
    if(anchor.contains&&anchor.contains(ev.target)) return;
    closeSharedResPicker();
  }
  setTimeout(function(){ document.addEventListener('mousedown', onOutside, true); }, 0);
  _activeSharedResMenu={ menu:menu, anchor:anchor, outsideHandler:onOutside, reflowHandler:onReflow };
  return menu;
}
function _auxKindOf(trigger){
  const ds=(trigger&&trigger.dataset)||{}, k=String(ds.sysKind||'');
  if(k==='aux'||k==='aux-all'||k==='wcaux') return true;
  if(k==='iodest'&&typeof _lbhcIoOut==='function') return !!_lbhcIoOut(ds.sysId,true);
  return false;
}
/* ══ end 16lq ══ */
/* ══ 16lr (Round 2, the fixes, part 2: Wire, exports, Help; Omar 2026-10-17 / 18 "do ths fixes"). Desktop only (_lbcOn): the phone
   keeps its ways (frozen). ══ */
/* ── 16lr-menuzoom (#27, Omar: "27 yes fix the drop down."): Help › Accessibility's UI Size zooms the body, and a menu lives in the
   body, so its left / top / width are in the body's zoomed pixels while the button it hangs from is measured in the window's. A
   menu at Small or Large opened away from its button (Large: down and to the right; Small: up and to the left, over it). Every
   dropdown is placed by _menuPlace, so the one rule converts there; at Default (zoom 1) nothing changes. ── */
function _menuZoom(el){
  let z=1;
  try{ for(let e=el&&el.parentElement; e; e=e.parentElement){ const v=parseFloat(getComputedStyle(e).zoom); if(v>0) z*=v; } }catch(err){ z=1; }
  return (z>0&&isFinite(z))?z:1;
}
function _menuPx(v,z){ return (z===1?Math.round(v):Math.round(v/z*100)/100)+'px'; }
function _sysRepositionMenu(){
  if(!_sysActiveMenu||!_sysActiveMenu.trigger) return;
  _menuPlace(_sysActiveMenu.menu, _menuRectEl(_sysActiveMenu.trigger).getBoundingClientRect(), _sysActiveMenu.trigger);   // 16gn/16gp
}
function _sysCloseMenu(){
  if(_sysActiveMenu){
    window.removeEventListener('scroll',_sysRepositionMenu,true);
    window.removeEventListener('resize',_sysRepositionMenu);
    _sysActiveMenu.menu.remove();
    if(_sysActiveMenu.trigger) _menuMark(_sysActiveMenu.trigger,false);   // 16gp: header + its ▼ both drop the open state
    _sysActiveMenu=null;
  }
}
function _sysBuildResOptions(trigger){   /* 16lc-vpcards: trigger = the control that opened it (a Wire / Video Presets card reads its own panel) */
  const opts=[];
  opts.push({value:"__custom__",label:"Custom resolution…",custom:true});
  opts.push({value:"",label:"— Clear —"});   /* 16kw-menus (Omar 2026-09-25): Custom first, Clear second, then Paste, Used in this show and the list */
  // Paste from clipboard (if a resolution was previously copied)
  if(_sysResClipboard){
    opts.push({value:_sysResClipboard,label:"📋 Paste: "+_sysResClipboard.replace('x','×'),paste:true});
  }
  // "Used in this show" group — current res values in any pill
  const set=new Set();
  const _lbcP=trigger&&trigger.closest?trigger.closest('#wire-panel-left, #fs-left-panel'):null;   /* 16lc-vpcards */
  (_lbcP?_lbcP.querySelectorAll('.iog-card .wire-res-dropdown-btn[data-sys-field="resolution"]'):document.querySelectorAll('#sys-overlay .sys-pill.clickable[data-sys-field="resolution"], #io-grid .wire-res-dropdown-btn[data-sys-field="resolution"]')).forEach(p=>{   /* 16ky-iogrid: the cards' values too */
    const v=p.offsetParent?p.dataset.sysValue:'';   /* only what is on the screen: a page not shown (I/O Advanced) holds the last show until it is drawn again */
    if(v) set.add(v);
  });
  const inUse=[...set];
  if(inUse.length){
    opts.push({group:"Used in this show"});
    inUse.forEach(v=>opts.push({value:v,label:v.replace('x','×'),meta:"in use"}));
  }
  _SYS_RES.forEach(o=>opts.push(o));
  if(_auxKindOf(trigger)) opts.forEach(function(x,i){ const m=(x&&!x.group&&!x.custom)?/^(\d+)x(\d+)$/.exec(String(x.value||'')):null; if(m&&!_auxSizeOk(m[1],m[2])) opts[i]=Object.assign({},x,{disabled:true,tip:_AUX_SIZE_TIP}); });   /* 16lq-auxsize: a copy (the list's own entries are shared with every menu) */
  return opts;
}

// 16gn: ONE placement rule for dropdown menus (Clarity logic): open below the
// toggle, left-aligned; flip above when there's no room below; never off the
// sides. Call after the menu is in the DOM so its size is real.
// 16gp: the "header" of a menu is sometimes bigger than the element that was clicked (the ▼ button inside the
// I/O name cell, the custom-type cell, or the Wire resolution row). These two helpers resolve that header so the
// body can hang off the whole box and the whole box can show the open state.
function _menuRectEl(anchor){ return (anchor&&anchor.closest&&anchor.closest('.wire-res-row,.sys-name-cell,.sys-type-cell'))||anchor; }
function _menuMark(anchor, on){ const hd=_menuRectEl(anchor); [anchor,hd].forEach(function(el){ if(!el||!el.classList) return; if(on) el.classList.add('open'); else el.classList.remove('open','menu-above'); }); }
function _menuPlace(menu, rect, anchor){
  // 16gp: the body is at least as wide as its header, sits flush on it (1px overlap so the two hairlines read as one),
  // flips above when there is no room below, and never goes off the sides or under the top bar.
  const _z=_menuZoom(menu);   /* 16lr-menuzoom: the menu's own pixels are the window's divided by the UI Size zoom */
  if(rect&&rect.width){
    if(menu.dataset.fit==='header'){ menu.style.width=Math.round(rect.width/_z)+'px'; menu.style.minWidth='0'; }   /* 16gq: body = header width */
    else { const cur=parseFloat(menu.style.minWidth)||parseFloat(getComputedStyle(menu).minWidth)||0; menu.style.minWidth=Math.round(Math.max(cur, rect.width/_z))+'px'; }
  }
  const mw=(menu.offsetWidth||220)*_z, mh=(menu.offsetHeight||200)*_z, vw=window.innerWidth, vh=window.innerHeight;
  const safeTop=Math.max(8,(typeof _topbarSafeTop==='function')?_topbarSafeTop():8);
  let left=rect.left, top=rect.bottom-1, above=false;
  if(left+mw>vw-8) left=Math.max(8, vw-mw-8);
  if(top+mh>vh-8){ const up=rect.top+1-mh; if(up>=safeTop){ top=up; above=true; } else top=Math.max(safeTop, vh-mh-8); }
  menu.style.left=_menuPx(left,_z); menu.style.top=_menuPx(top,_z);   /* 16lr-menuzoom */
  menu.classList.toggle('above', above);
  const hd=_menuRectEl(anchor); [anchor,hd].forEach(function(el){ if(el&&el.classList) el.classList.toggle('menu-above', above); });
}
/* 16kw-fix: the I/O Patch Connector, Type and Resolution menus (Custom... and Clear on top since 16kw-menus).
   _sysMenuFitRoom: a menu with no room below or above its header (the _menuPlace fallback covers the header) is shortened
   to the side with more room and placed there again. 16kw-r2 (Omar 2026-09-26): every menu opens at its TOP, so Custom…
   and — Clear — are the first thing seen; the 16kw-fix scroll to the current value is gone (the value stays marked). */
function _sysMenuFitRoom(menu,trigger){
  const hd=_menuRectEl(trigger).getBoundingClientRect(), mr=menu.getBoundingClientRect();
  if(!(mr.top<hd.bottom-2&&mr.bottom>hd.top+2)) return;
  const safeTop=Math.max(8,(typeof _topbarSafeTop==='function')?_topbarSafeTop():8);
  const room=Math.max(window.innerHeight-8-(hd.bottom-1), hd.top+1-safeTop);
  const extra=menu.offsetHeight-(parseFloat(getComputedStyle(menu).height)||0), _z=_menuZoom(menu);   /* 16lr-menuzoom: the room in the menu's own pixels */
  if(!(room/_z-extra>=90)) return;
  menu.style.maxHeight=Math.floor(room/_z-extra)+'px';
  _menuPlace(menu, hd, trigger);
}
function _sysOpenDropdown(trigger){
  if(_sysActiveMenu&&_sysActiveMenu.trigger===trigger){_sysCloseMenu();return;}
  _sysCloseMenu();
  const field=trigger.dataset.sysField;
  const currentVal=trigger.dataset.sysValue||'';
  let opts;
  if(field==='connector') opts=_sysConnOptions();   /* 16kw-menus. 16kw-r2 (Omar 2026-09-26): Wire's Cable Type menus read the same (Custom…, — Clear —, your own, the list) */
  else if(field==='resolution') opts=_sysBuildResOptions(trigger);   /* 16lc-vpcards: the trigger */
  else if(field==='src-name') opts=_sysBuildNameOptions();
  else if(field==='dst-name') opts=_sysBuildDstNameOptions(trigger.dataset.sysKind,trigger);   /* three-fixes fix: a multiviewer's menu lists multiviewer names */
  else if(field==='src-type') opts=_sysTypeOptions(true);    // 16is: system types + the show's custom names
  else if(field==='dst-type') opts=_bdTypeOpts(_sysTypeOptions(false),trigger);   /* 16kx-backdrop: Backdrop after Stream, on a destination row only */
  else if(field==='refresh') opts=_rfOptions();   /* 16kz-refresh (R2): Custom…, — Clear —, then the rates */
  else if(field==='fs-source') opts=_fsBuildSourceOptions();   // 16ib: the Advanced layer Source picker is one of these menus
  else if(field==='bk-primary'||field==='bk-backup') opts=_ioBkOptions(field);   // 16ix: the Backup window's pickers
  else if(field==='fs-speed') opts=_fsSpeedOptions(currentVal);   /* 16kf */
  else if(field==='io-add') opts=_lbAddOptions(trigger.dataset.sysKind);   /* 16lo-addback */
  else if(field==='led-dest') opts=_ledDestOptions(trigger);   /* 16mf-led: the LED window's Destination menu (Custom… renames everywhere, then the show's destinations) */
  else if(field==='fs-fit') opts=[{value:'fit',label:'Scale to fit',meta:'bars if needed'},{value:'fill',label:'Scale to fill',meta:'crops the overflow'},{value:'stretch',label:'Stretch',meta:'to the layer box'},{value:'native',label:'1:1 native',meta:'overflow cut'}];   // 16ie: Geometry resize mode
  else return;
  const menu=document.createElement('div');
  menu.className='sys-dd';
  if(/^bk-/.test(field)) menu.style.zIndex='1200';   // 16ix: above the Backup window
  if(field==='led-dest'){ menu.style.zIndex='10000'; menu.classList.add('led-dd'); }   /* 16mf-led: above the LED window (.bzp, z 9999) */
  // 16gq: I/O Patch menus line up with their column (Omar's diagram): name / connector / resolution bodies take
  // exactly the header's width; the type menu stays wider than its compact header so label + meta sit on one line.
  // Wire's cable button shares this opener but its card field is ~90px, so it keeps the free-width behaviour.
  menu.dataset.fit='header';   // 16gr: every column's body is cut to its header
  if(trigger.dataset.wireOrigin) menu.classList.add('wire-fit');   // 16gv: Wire card fields are ~90px — compact items, no metas
  if(trigger.closest&&trigger.closest('#io-grid, #wire-panel-left .iog-card, #fs-left-panel .iog-card')) menu.classList.add('wire-fit','iog-dd',field==='resolution'?'iog-res':'iog-dd-x');   /* 16lc-vpcards: a Wire / Video Presets card is the I/O card */   /* 16ky-iogrid: a card's field is about 150 px: the Wire card's compact menu (the body stays its field's width, 16gq) */
  if(trigger.dataset.sysKind==='wdev'||trigger.dataset.sysKind==='wsp'){ delete menu.dataset.fit; menu.classList.remove('wire-fit'); menu.classList.add('port-dd'); }   // 16jg (Omar): a port's menu pops out full size, like the Patch
  opts.forEach(opt=>{
    if(opt.group){
      const g=document.createElement('div');
      g.className='sys-dd-group';
      g.textContent=opt.group;
      menu.appendChild(g);
      return;
    }
    const item=document.createElement('div');
    const curCustom=trigger.dataset.sysCustom; const isSel=opt.ownConn?(String(opt.value).toLowerCase()===String(currentVal).toLowerCase()):opt.customName?(currentVal==='Custom'&&curCustom!==undefined&&opt.customName.toLowerCase()===String(curCustom).toLowerCase()):(opt.value===currentVal&&!(opt.value==='Custom'&&curCustom));
    const off=(field==='resolution'&&opt.value===''&&!opt.custom&&_sysResClearOff(trigger.dataset.sysKind))||opt.disabled===true;   /* 16kz-answers (F): an entry that says why it cannot be picked */   /* 16kw-r2: an output's Resolution Clear: greyed, no pick, no mark */
    item.className='sys-dd-item'+(isSel&&!off?' selected':'')+(opt.custom?' custom':'')+((opt.customName||opt.ownConn)?' custom-val':'')+(off?' disabled':'');   /* 16jb: a user's own name reads white, caps. 16kw-menus: a typed connector too */
    if(off){ item.title=opt.tip||_SYS_OUT_RES_CLEAR_TIP; item.setAttribute('aria-disabled','true'); }
    if(field==='connector'){
      const dot=document.createElement('span');
      dot.className='dot';
      const famColors={hdmi:'#6ee7a8',dp:'var(--n-purple)',sdi:'var(--n-amber)',ndi:'var(--n-cyan)',dante:'var(--n-orange)',mv:'var(--n-yellow)',ethernet:'#5aa9ff',genlock:'#c3ccd8',ltc:'#ff4e8b',stream:'#2dd4bf','':'var(--text3)'};
      dot.style.color=famColors[opt.family]||'var(--text3)';
      if(opt.value) item.appendChild(_lbMenuIco('conn',opt.value,dot));   // 16jj
    } else if(field==='src-type'){
      const dot=document.createElement('span');
      dot.className='dot';
      const mcol={pc:'var(--n-cyan)',mac:'var(--n-purple)',camera:'var(--n-green)',mediaserver:'var(--n-yellow)',switcher:'var(--n-red)',prompter:'var(--n-orange)',custom:'var(--text3)'};
      dot.style.color=mcol[opt.family]||'var(--text3)';
      if(!opt.clear) item.appendChild(_lbMenuIco('src',opt.customName?'':opt.value,dot));   /* 16jj. 16kw-menus: Clear keeps the plain look it has in the other menus */
    } else if(field==='dst-type'){
      const dot=document.createElement('span');
      dot.className='dot';
      const dcol={led:'var(--n-orange)',proj:'var(--n-purple)',mon:'var(--n-amber)',stream:'var(--n-cyan)',custom:'var(--text3)'};
      dot.style.color=dcol[opt.family]||'var(--text3)';
      if(!opt.clear) item.appendChild(_lbMenuIco('dst',opt.customName?'':opt.value,dot));   /* 16jj. 16kw-menus */
    }
    const t=document.createElement('span');
    t.className='item-text';
    t.textContent=opt.label;
    item.appendChild(t);
    if(opt.meta && field!=='connector'){   // 16iy: the connector menu is the short version
      const m=document.createElement('span');
      m.className='item-meta';
      m.textContent=opt.meta;
      item.appendChild(m);
    }
    if(opt.disabled===true&&opt.tip){ item.style.flexWrap='wrap'; item.style.rowGap='2px'; const _kzT=item.querySelector('.item-text'); if(_kzT) _kzT.style.flex='1 0 auto'; const _kzM=item.querySelector('.item-meta'); if(_kzM) _kzM.style.cssText='flex:1 0 100%;margin-left:0;padding-left:22px;white-space:normal;text-align:left;line-height:1.3'; }   /* 16kz-answers (F): the greyed entry keeps its label, its reason under it */
    item.addEventListener('click',function(ev){
      ev.stopPropagation();
      if(off) return;   /* 16kw-r2: a greyed row does nothing, the menu stays open */
      _sysHandlePick(trigger,opt);
      _sysCloseMenu();
    });
    menu.appendChild(item);
  });
  document.body.appendChild(menu);
  _menuMark(trigger,true);   // 16gp: the whole header shows the open state (colour, flipped ▼, joined corners)
  _menuPlace(menu, _menuRectEl(trigger).getBoundingClientRect(), trigger);   // 16gn: after attach — needs the real size
  if(/^(connector|src-type|dst-type|resolution|refresh)$/.test(field)&&trigger.dataset.wireOrigin!=='1'&&!menu.classList.contains('port-dd')){ _sysMenuFitRoom(menu,trigger); }   /* 16kw-fix. 16kw-r2: placement only, the menu opens at its top */
  _sysActiveMenu={trigger:trigger,menu:menu};
  // Menu is position:fixed on <body>; keep it glued to its trigger when the
  // I/O Patch scrolls or the window resizes (capture:true catches nested scroll).
  window.addEventListener('scroll',_sysRepositionMenu,true);
  window.addEventListener('resize',_sysRepositionMenu);
}
function _sysBuildNameOptions(){
  const opts=[];
  opts.push({value:"__custom__",label:"Type your own name…",custom:true});
  const inUse=_sysDiscoverSources();
  if(inUse.length){
    opts.push({group:"Used in this show"});
    inUse.forEach(v=>opts.push({value:v,label:v,meta:"in use"}));
  }
  _SYS_SOURCE_NAME_LIBRARY.forEach(o=>opts.push(o));
  return opts;
}
function _sysBuildDstNameOptions(forKind,trigger){   /* three-fixes fix: forKind = the kind of the row whose menu this is ('mv' / 'adv-mv': a multiviewer). 16lc-vpcards: trigger = its control (a Wire / Video Presets card reads its own panel) */
  const opts=[];
  opts.push({value:"__custom__",label:"Type your own name\u2026",custom:true});
  const set=new Set(), mvMenu=/mv/.test(forKind||'');
  const _lbcP=trigger&&trigger.closest?trigger.closest('#wire-panel-left, #fs-left-panel'):null;   /* 16lc-vpcards */
  (_lbcP?_lbcP.querySelectorAll('.iog-card .sys-name-input'):document.querySelectorAll('#sys-overlay .sys-name-input')).forEach(i=>{
    const k=i.dataset.sysKind||'';
    const v=(/src/.test(k)||(/mv/.test(k)!==mvMenu)||!i.offsetParent)?'':i.value; if(v) set.add(v);   /* "Used in this show": destination names for a destination, multiviewer names for a multiviewer */
  });
  const inUse=[...set];
  if(inUse.length){
    opts.push({group:"Used in this show"});
    inUse.forEach(v=>opts.push({value:v,label:v,meta:"in use"}));
  }
  _SYS_DEST_NAME_LIBRARY.forEach(o=>opts.push(o));
  return opts;
}
