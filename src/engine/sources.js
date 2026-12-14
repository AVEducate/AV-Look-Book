/* ═══ engine/sources.js ═══ the sources: order and S numbers, a source's record (type, connector, resolution, refresh, notes, colour), library items, built-in content types and their colours, on / off the I/O Patch ═══ */
// ── Common content types (user spec 2026-05-21) ─────────────────────────
// Showed at the top of the layer-panel Content Type section as a 3×2
// color-coded button grid. When picked, lpPickCommonContent adds the
// label to customLibrary (with the default color) if not present, then
// setL writes the value to the layer.
const _LP_COMMON_CONTENT = [
  {label:'LOGO',  color:'#ff4d5a'},  // Red
  {label:'GFX A', color:'#4ddc8a'},  // Light green
  {label:'GFX B', color:'#2d8a5e'},  // Dark green
  {label:'PBP A', color:'#5aa9ff'},  // Light blue
  {label:'PBP B', color:'#2563eb'},  // Dark blue
  {label:'IMAG',  color:'#f0c060'},  // Yellow / amber
];
// Pressing Enter in the Custom Name field — or clicking Apply when the
// field has text — creates the layer with that custom label in grey.
// Mirrors lpPickCommonContent but with no preset color, just a neutral
// grey to distinguish from the named common types.
const _LP_CUSTOM_GREY = '#6b7280'; // medium slate grey
// Muted palette for custom labels
const CUSTOM_COLORS=['#7a5c3a','#3a5c6e','#4a3a6e','#3a6e4a','#6e3a4a','#5c6e3a','#3a5a5a','#6e5a3a'];
const _LBN_KINDS=['src','dst','aux'], _LBN_L={src:'S',dst:'D',aux:'A'};

const CONTENT=[
  {l:'AUX', c:'#d4a040'}, {l:'BACKUP', c:'#5a8a3a'},
  {l:'BLANK', c:'#3a3e44'}, {l:'BUG', c:'#204070'},
  {l:'CAM', c:'#c0392b'}, {l:'CHROMA KEY', c:'#2d8050'},
  {l:'CLOCK', c:'#a08020'}, {l:'CONFIDENCE', c:'#a06010'},
  {l:'DSK', c:'#6a4cc9'}, {l:'FULL GFX', c:'rgba(var(--n-cyan-rgb),.4)'},
  {l:'GFX', c:'var(--n-cyan)'}, {l:'HANDYCAM', c:'#b04030'},
  {l:'IMAG', c:'#a03020'}, {l:'LOGO', c:'#2a5aaa'},
  {l:'LOWER 3RD', c:'#1a4a8a'}, {l:'LUMA KEY', c:'#3a7060'},
  {l:'MULTIVIEW', c:'#5a6678'}, {l:'NOTES', c:'#555e6a'},
  {l:'PGM', c:'#2d8a5e'}, {l:'PLAYBACK', c:'#1d6244'},
  {l:'PREVIEW', c:'#6a7078'}, {l:'PROMPTER', c:'#8a5010'},
  {l:'PTZ', c:'#c05020'}, {l:'RECORD', c:'#8a2020'},
  {l:'RETURN', c:'#406080'}, {l:'SLIDES', c:'#c47d14'},
  {l:'STREAM', c:'#1a8070'}, {l:'TEAMS', c:'#4050b0'},
  {l:'TEST', c:'#7a8090'}, {l:'TICKER', c:'#183560'},
  {l:'TIMER', c:'#c0a020'}, {l:'USK', c:'#5a3aaa'},
  {l:'WEBEX', c:'#0060a0'}, {l:'ZOOM', c:'#2060b0'},
];
// 16kb: library item whose picture (poster / image data URL) is exactly this one. Indexed by length + tail so a render
// never compares every long data URL; the hit is confirmed with a full compare.
var _bgImgIdx={n:-1,map:null};

// 16hh (Omar's rule): the auto-assigned source palette never hands out the lane colours — orange is
// Destinations and yellow / amber is AUX/DSM. A user can still pick them by hand on the swatch.
const _WIRE_COLOR_PALETTE = [
  '#ff6ed4', // pink
  '#b78fff', // purple
  '#ff5e5e', // red
  '#5b9eff', // blue
  '#e879f9', // magenta
  '#a4f9c8', // mint
  '#84cc16', // lime
  '#fc7575', // salmon
];



function allContent(){return [...CONTENT,...customLibrary];}

function findContent(label){
  /* 16kt-colours: a colour this SHOW gives a built-in type wins over the per-computer one. A custom
     library item of the same name owns its colour itself, so it is never overridden here. */
  const _showC=(typeof contentColors!=='undefined'&&contentColors&&label)?contentColors[label]:null;
  if(_showC&&!(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)&&!!_srcLib(label))) return {l:label, c:_showC};
  // Common content types (LOGO/GFX A/GFX B/PBP A/PBP B/IMAG) own their
  // colors — checked first so they override any conflicting CONTENT /
  // customLibrary entry. _LP_COMMON_CONTENT is defined later in the
  // file (in the layer-panel section); the typeof guard lets findContent
  // run safely during early init before that constant exists.
  if(typeof _LP_COMMON_CONTENT !== 'undefined' && Array.isArray(_LP_COMMON_CONTENT)){
    const common = _LP_COMMON_CONTENT.find(c => c && c.label === label);
    if(common) return {l: label, c: common.color};
  }
  return allContent().find(c=>c.l===label)||_lbwCardCol(label)||{c:'#636870'};   /* 16lw-cardcol: before grey, the source card's colour */
}
/* 16lw-cardcol (a user's report 2026-10-22: "All Layers will be grey when I choose a selfmade input" / "Even when i did choose the
   color, it still was grey"; Omar 2026-10-30: "Yes, follow the card"): a source made with + Add source is I/O-only and never a library
   item, so its layers fell to grey and nothing could colour them. Such a name (and a Wire hand-made source card's) is drawn in its
   card's colour, READ here on every draw (never written: _wireGetSourceColor writes), so the layer follows CABLE COLOR, the random
   button and a picture. Same shape as the grey answer ({c} only). Library items, built-in types, show colours and Custom Names are
   found before this and keep their own colour. Desktop only. */
function _lbwCardCol(label){
  if(!label) return null;
  const s=(typeof sources!=='undefined'&&Array.isArray(sources))?sources.find(function(x){ return x&&x.ioOnly&&x.name===label; }):null;
  if(s&&s.wireColor) return {c:s.wireColor};
  const w=(typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?wireAdvanced.customSources.find(function(x){ return x&&x.name===label; }):null;
  return (w&&w.wireColor)?{c:w.wireColor}:null;
}
/* 16ku-colours (Omar decision 18): the colour a content type is drawn in RIGHT NOW. findContent already
   knows whether the show has given that type a colour of its own, so every place that used to read the
   colour straight off a CONTENT / customLibrary entry asks here instead: the layer panel's dot and its ✎
   swatch, the picker that swatch opens, the AUX properties list and the phone's content sheet. The table
   cells, the canvas chips and the Advanced source rail already went through findContent. */
function _ccOf(entry){
  if(!entry) return '#636870';
  const c=(entry.l&&typeof findContent==='function')?(findContent(entry.l)||{}).c:null;
  return c||entry.c||'#636870';
}
/* 16lw-typedlib (Omar 2026-10-30, "Yes, like Custom Name"): a name typed straight into a table layer cell that is nobody's (no
   library item, built-in type, show colour, source, Wire card or file of that name) was grey with no way to colour it. It becomes a
   grey library item exactly as the layer panel's Custom Name makes one (_LP_CUSTOM_GREY), so the panel lists it with its colour
   swatch and ×. Called by homeSetL after its pushUndo, so Undo takes the name and the item back together. Desktop only. */
function _lbwTypedLib(v){
  if(!v||typeof v!=='string'||typeof customLibrary==='undefined'||!Array.isArray(customLibrary)) return false;
  const has=function(list,key){ return Array.isArray(list)&&list.some(function(x){ return x&&x[key]===v; }); };
  if(has(customLibrary,'l')||has(CONTENT,'l')||(typeof _LP_COMMON_CONTENT!=='undefined'&&has(_LP_COMMON_CONTENT,'label'))) return false;
  if(typeof contentColors!=='undefined'&&contentColors&&contentColors[v]) return false;
  if(typeof sources!=='undefined'&&has(sources,'name')) return false;
  if(typeof wireAdvanced!=='undefined'&&wireAdvanced&&has(wireAdvanced.customSources,'name')) return false;
  if(typeof _fsMediaItem==='function'&&_fsMediaItem(v)) return false;
  _srcLibBorn({l:v,c:_LP_CUSTOM_GREY});
  return true;
}
function _bgNameFromImage(img){
  if(!img||typeof img!=='string'||img.length<32) return '';
  const lib=(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?customLibrary:[]; const base=(typeof CONTENT!=='undefined'&&Array.isArray(CONTENT))?CONTENT:[];
  const n=lib.length*100003+base.length;
  if(!_bgImgIdx.map||_bgImgIdx.n!==n){ const m=new Map(); base.concat(lib).forEach(c=>{ if(c&&c.l&&typeof c.img==='string'&&c.img.length>=32) m.set(c.img.length+':'+c.img.slice(-48),c); }); _bgImgIdx={n:n,map:m}; }
  const hit=_bgImgIdx.map.get(img.length+':'+img.slice(-48));
  return (hit&&hit.img===img)?hit.l:'';
}

function deleteCustomLabel(label){
  if(typeof _mdbDel==='function'&&typeof _fsMediaItem==='function'&&_fsMediaItem(label)){ _mdbDel(label); if(_fsMediaURL[label]){ try{ URL.revokeObjectURL(_fsMediaURL[label]); }catch(e){} delete _fsMediaURL[label]; } }   // 16hy
  if(!!_srcLib(label)) pushUndo();
  customLibrary=customLibrary.filter(c=>c.l!==label);
  // Also clear from any preset/screen that used it
  presets.forEach(p=>screens.forEach(s=>{
    getLayerNums(p.id).forEach(n=>{if(getL(p.id,s.id,n)===label)setL(p.id,s.id,n,null);});
  }));
  scheduleRender();
}

/* 16kt-colours: the ONE write point for a content type's colour (the ✎ swatch in the layer panel).
   A custom item keeps its colour in customLibrary, where the show has always saved it. A built-in type
   gets it in the show's own map, so it survives a save and reload, Undo takes it back and Save lights.
   A colour that is already the one in force changes nothing and records no undo step. */
function setContentColor(entry,c){
  if(!entry||!c) return false;
  const label=entry.l;
  const isCustom=(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)&&customLibrary.indexOf(entry)>=0);
  const now=isCustom?(entry.c||''):((contentColors&&contentColors[label])||entry.c||'');
  if(now===c) return false;
  if(typeof pushUndo==='function') pushUndo();
  if(isCustom){ _srcPut(entry,{c:c}); delete entry.img; }
  else {
    if(!contentColors||typeof contentColors!=='object') contentColors={};
    contentColors[label]=c;
  }
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  return true;
}
/* a source's own resolution: a file's media size, else the I/O source's (sources[] / Wire's own sources); null = not known */
function _bgsRes(name){
  if(!name) return null;
  const P=function(v){ const m=/(\d{2,5})\s*[x×X]\s*(\d{2,5})/.exec(String(v||'')); return (m&&parseInt(m[1],10)>0&&parseInt(m[2],10)>0)?{w:parseInt(m[1],10),h:parseInt(m[2],10)}:null; };
  const e=(typeof sources!=='undefined'&&Array.isArray(sources))?_srcIo(name):null;
  const q=e?P(e.resolution):null; if(q) return q;   /* 16li-fix (A4): the source card's resolution first (the one value a SOURCE BG's W x H is); a file's own size until its card has one */
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(name):null;
  if(it&&it.media&&it.media.w>0&&it.media.h>0) return {w:Math.round(it.media.w),h:Math.round(it.media.h)};
  if(!(e&&e.resolution)&&typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources)){ const c=_srcWc(name); if(c) return P(c.resolution); }
  return null;
}
/* A4: the BG's new W x H becomes its source's resolution (the source card everywhere); every other SOURCE BG of it follows */
function _bgsResWrite(name,w,h){
  if(!name||!(w>0)||!(h>0)) return false;
  const v=Math.round(w)+'x'+Math.round(h), low=String(name).toLowerCase();
  const src=function(){ return (typeof sources!=='undefined'&&Array.isArray(sources))?_srcIo(name):null; };
  const e=src(), wc=(typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?_srcWc(name):null;
  if(e||!wc){
    if((!e||String(e.resolution||'')!==v)&&typeof _sysSetSourceMeta==='function') _sysSetSourceMeta(name,{resolution:v});
    const e2=src(), pg=(e2&&e2.fromAdv&&typeof _ioP1Page==='function')?_ioP1Page():null;
    if(pg) (pg.sources||[]).forEach(function(r){ if(r&&String(r.name||'').trim().toLowerCase()===low) r.resolution=v; });   /* a source I/O Patch Advanced page 1 made follows its page-1 row: the row takes it too */
  }
  if(wc&&String(wc.resolution||'')!==v) _srcPut(wc,{resolution:v});   /* a Wire hand-made source card */
  _bgsResFollow(name);
  return true;
}
/* W1: the hand-made card of this name becomes the show's source of that name (inside the caller's undo step); true when one did */
function _fuWcAdopt(name){
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||null, arr=(wa&&Array.isArray(wa.customSources))?wa.customSources:null;
  if(!name||!arr) return false;
  const i=arr.findIndex(function(c){ return c&&c.name===name; }); if(i<0) return false;
  if(typeof sources==='undefined'||!Array.isArray(sources)) sources=[];
  const c=arr[i]; let e=_srcIo(name);
  if(!e) e=_srcBorn({name:name});
  ['resolution','connectorType','wireColor','ip','notes','refresh','type','customType'].forEach(function(k){ const v=c[k]; if(v!=null&&v!==''&&(e[k]==null||e[k]==='')) e[k]=v; });   /* what the show's card has kept; the hand-made card fills the rest */
  arr.splice(i,1);
  return true;
}
// Shared first-seen order of every source name the show knows about.
// Passes: customLibrary -> preset content (layers, BG, DSM/AUX) -> sources[].
// 2026-09-11 (Omar): a row must NEVER move because it gained a connector /
// type / resolution. Before, names not yet in sources[] rendered first and
// sources[] last, so the first edit on a row created its sources[] entry and
// dropped the row to the bottom. Now the position a name is first seen in
// wins and sources[] membership is irrelevant. "Add Source" still lands at
// the bottom: it appends to customLibrary (Globally) or only to sources[]
// (Only Here) - the last places a new name can first appear. No alpha sort.
function _srcNameOrder(){ if(_lbnOff()) return _srcNameOrderRaw();   /* 16lc-vpcards-fix4 (H1): the order first seen, as in the v0.8.2 candidate (r16lj/fix) */  const raw=_srcNameOrderRaw(), m=_lbnSrcMap(raw); return raw.slice().sort(function(a,b){ return m.get(a)-m.get(b); }); }   /* 16lc-vpfinish (D9, Omar: "Imported files are numbered after all the show's own sources"): the order every page, number and export reads. 16lc-vpcards-fix (E2): the S number order (_lbnSrcMap: the numbers the show keeps, the rest around them, files after the sources); the phone keeps the order first seen (frozen) */
function _srcNameOrderRaw(){
  if(!Array.isArray(srcOrder)) return _srcScanOrder(true);
  const scan=_srcScanOrder(false), inSet=new Set(scan), out=[], seen=new Set();
  srcOrder.forEach(function(n){ if(inSet.has(n)&&!seen.has(n)){ seen.add(n); out.push(n); } });
  scan.forEach(function(n){ if(!seen.has(n)){ seen.add(n); out.push(n); } });   /* made since: at the end, in the order first seen */
  return out;
}
function _srcOrderOpen(v){ if(Array.isArray(v)) return v.filter(function(n){ return typeof n==='string'&&!!n; }); return _srcScanOrder(true); }   /* a file of this build, else the order it shows today */
function _srcOrderOut(){  return _srcNameOrderRaw(); }   /* what a save, a draft and an Undo step keep */
function _srcOrderSync(){ if(Array.isArray(srcOrder)) srcOrder=_srcNameOrderRaw(); }   /* at the start of every change: a source gone since is forgotten, so made again it goes at the end */
function _srcKeepBefore(old){ if(!Array.isArray(srcOrder)) return null; return { i:_srcNameOrderRaw().indexOf(old) }; }
function _srcKeepAfter(k,old,nw){   /* the renamed source takes the old name's place; a split (the old name still used) is a new source */
  if(!k||k.i<0||!nw||nw===old) return; const now=_srcNameOrderRaw(); if(now.indexOf(old)>=0) return;
  const out=now.filter(function(n){ return n!==nw; }); out.splice(Math.min(k.i,out.length),0,nw); srcOrder=out;
}
function _srcScanOrder(withMove){   /* the order the show's names were first seen in (16lc-vpfinish: what the page-1 fingerprints read, so an older show with files is not "changed since page 1 was built" by this build); 16lo-srcorder: the 16jh move only for an older show's first order */
  const order=[]; const seen=new Set();
  const add=(nm)=>{ if(nm&&typeof nm==='string'&&!seen.has(nm)){ seen.add(nm); order.push(nm); } };
  if(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)){
    customLibrary.forEach(c=>{ if(c&&c.l) add(c.l); });
  }
  if(typeof presets!=='undefined'&&Array.isArray(presets)){
    presets.forEach(p=>{
      if(!p) return;
      if(p.layers){
        Object.values(p.layers).forEach(layerMap=>{
          if(layerMap&&typeof layerMap==='object') Object.values(layerMap).forEach(v=>add(v));
        });
      }
      if(p.bgNames) Object.values(p.bgNames).forEach(v=>add(v));
      if(p.dsmContent) Object.values(p.dsmContent).forEach(v=>add(v));
    });
  }
  if(typeof sources!=='undefined'&&Array.isArray(sources)){
    sources.forEach(s=>{ if(s&&s.name) add(s.name); });
    // 16jh: an auto-made B sits right under its A everywhere the list is shown
    if(withMove) sources.forEach(s=>{ const link=s&&s.name&&(s.autoB||s.pairOf); if(!link) return; const bi=order.indexOf(s.name), ai=order.indexOf(link); if(bi<0||ai<0||bi===ai+1) return; order.splice(bi,1); const ai2=order.indexOf(link); order.splice(ai2+1,0,s.name); });   // 16ji: manual pairs too
  }
  return order;
}
function _sysDiscoverSources(){
  // I/O Patch membership = library + preset content + sources[] = exactly the
  // shared order list. See _srcNameOrder for the (stable) ordering rule.
  return _srcNameOrder();
}

// ── Source metadata accessor (sources[] array) ──
function _sysGetSourceMeta(name){
  if(!name||typeof sources==='undefined') return {};
  return _srcIo(name)||{};
}
function _sysSetSourceMeta(name,patch){
  if(!name) return;
  if(patch&&patch.customType) _sysRememberType(true,patch.customType);   // 16is
  if(typeof sources==='undefined') sources=[];
  let entry=_srcIo(name);
  if(!entry){entry={name:name}; const _fc=(typeof _lbnFileCol==='function')?_lbnFileCol(name):null; if(_fc&&!(patch&&patch.wireColor)) _srcPut(entry,{wireColor:_fc}); _srcBorn(entry);}   /* 16lc-vpcards-fix (C): a file keeps its own colour */
  _srcPut(entry,patch);
  if(patch&&Object.prototype.hasOwnProperty.call(patch,'resolution')&&typeof _bgsResFollow==='function') _bgsResFollow(name);   /* 16li-fix (A4): its SOURCE BGs take the new resolution */
  if(typeof _markDirty==='function') _markDirty();
  else { _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
}
function _lbcSrcNo(){ const m={}; _lbnSrcMap().forEach(function(v,n){ m[n]=v-1; }); return m; }   /* each source's I/O number - 1 (16lc-vpcards-fix: its S number, E2) */
function _lbwCardSig(){
  const a=[]; (typeof sources!=='undefined'&&Array.isArray(sources)?sources:[]).forEach(function(x){ if(x&&x.ioOnly) a.push(x.name+'='+(x.wireColor||'')); });
  ((typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?wireAdvanced.customSources:[]).forEach(function(x){ if(x) a.push('w:'+x.name+'='+(x.wireColor||'')); });
  return a.join('|');
}
/* Wire's left panel: the show's sources and every file, in the I/O Patch's order (the phone: as before) */
function _lbvWireNames(){ const w=_wireBuildAllSourceNames();  const s=new Set(w); return _srcNameOrder().filter(function(n){ return s.has(n)||!!_fsMediaItem(n); }); }
/* a file Wire does not draw yet (no preset uses it, no sources[] entry) */
function _lbvOffWire(n){ return !!_fsMediaItem(n)&&_wireBuildAllSourceNames().indexOf(n)<0; }
function _lbvShowSource(n){ if(!(typeof sources!=='undefined'&&Array.isArray(sources)&&!!_srcIo(n))) _sysSetSourceMeta(n,{wireColor:_wireGetSourceMeta(n).wireColor}); }   /* it keeps the cable colour its card showed */
/* does any preset use this name (a layer, a BG, an AUX)? */
function _lbvInPresets(n){
  const has=function(o){ return !!o&&typeof o==='object'&&Object.keys(o).some(function(k){ return o[k]===n; }); };
  return (Array.isArray(presets)?presets:[]).some(function(p){ return !!p&&(has(p.bgNames)||has(p.dsmContent)||(!!p.layers&&Object.keys(p.layers).some(function(s){ return has(p.layers[s]); }))); });
}
/* Simple's content lists: the sources the show has that are not library items (made with + Add source on the I/O Patch), in its order */
function _lbvIoItems(common){
  if(typeof sources==='undefined'||!Array.isArray(sources)) return [];
  const lib=new Set((Array.isArray(customLibrary)?customLibrary:[]).map(function(c){ return c&&c.l; })), base=new Set(CONTENT.map(function(c){ return c.l; }));
  const mine=new Set(sources.filter(function(s){ return s&&s.name; }).map(function(s){ return s.name; }));
  return _srcNameOrder().filter(function(n){ return mine.has(n)&&!lib.has(n)&&!base.has(n)&&!(common&&common.has(n)); }).map(function(n){ return { l:n, c:(findContent(n)||{}).c||'#636870', _lbvIo:true }; });
}
function _srcIoOff(nm){ return !!nm&&!!(_sysGetSourceMeta(nm)||{}).ioOff; }   /* a source taken off the I/O Patch */
function _sysIoSources(){ return _sysDiscoverSources().filter(function(n){ return !_srcIoOff(n); }); }   /* the sources the I/O Patch shows */
/* a source off Video Presets: its uses in every preset and its library entry; keepIO: the I/O Patch keeps it (an I/O-only source) */
function _lbDelSrcVP(nm,keepIO){
  if(typeof _fsMediaItem==='function'&&_fsMediaItem(nm)&&typeof _fsRemoveMedia==='function') _fsRemoveMedia(nm);   /* a file: as the Video tab's trash (first: its own step is the one this delete takes) */
  (Array.isArray(presets)?presets:[]).forEach(function(p){
    if(!p) return;
    if(p.layers) Object.keys(p.layers).forEach(function(sid){ const lm=p.layers[sid]; if(lm&&typeof lm==='object') Object.keys(lm).forEach(function(n){ if(lm[n]===nm){ delete lm[n]; if(p.layerMedia&&p.layerMedia[sid]){ delete p.layerMedia[sid][n]; if(!Object.keys(p.layerMedia[sid]).length) delete p.layerMedia[sid]; } } }); });
    if(p.bgNames) Object.keys(p.bgNames).forEach(function(sid){ if(p.bgNames[sid]===nm){ delete p.bgNames[sid]; if(p.bgBox&&p.bgBox[sid]&&p.bgBox[sid].src===nm) delete p.bgBox[sid]; } });
    if(p.dsmContent) Object.keys(p.dsmContent).forEach(function(did){ if(p.dsmContent[did]===nm) delete p.dsmContent[did]; });
  });
  _srcLibGone(nm);
  if(keepIO){ if(!Array.isArray(sources)) sources=[]; const e=_srcIo(nm); if(e) _srcPut(e,{ioOnly:true}); else _srcBorn({ name:nm, ioOnly:true }); }
}
/* a source off the I/O Patch: its card, page-1 row, Excel and Look Book rows; it keeps its number */
function _lbDelSrcIO(nm){
  if(!Array.isArray(sources)) sources=[];
  let e=_srcIo(nm); if(!e) e=_srcBorn({ name:nm });
  _srcPut(e,{ioOff:true});
  _ioAdvDropTwin('src',nm);
}
/* a source everywhere: it leaves the show */
function _lbDelSrcAll(nm){
  _lbDelSrcVP(nm,false);
  _ioAdvDropTwin('src',nm);
  if(Array.isArray(sources)){
    _srcGone(nm);
    sources.forEach(function(s){ if(s&&s.backupOf===nm){ s.backupOf=null; s.type='Primary'; } if(s&&s.autoB===nm) delete s.autoB; if(s&&s.pairOf===nm) delete s.pairOf; });
  }
  _lbDelWire('src',nm,true);
  if(typeof wireThumbnails==='object'&&wireThumbnails) delete wireThumbnails['src:'+nm];
}
/* ══ 16lo-addback (SPEC rule 8, "+ Add source lists it"): the I/O Patch's + Add source / destination / AUX card lists what is off the
   patch (New first, then each item with its number); with nothing off the patch it adds at once, as before. ══ */
function _lbAddOff(sec){
  if(sec==='src') return _sysDiscoverSources().filter(_srcIoOff).map(function(n){ return { value:'n:'+n, label:n+' (S'+_lbnSrcNo(n)+')' }; });
  if(sec==='dst') return (Array.isArray(screens)?screens:[]).filter(function(s){ return s&&!_bdIs(s)&&s.ioOff; }).map(function(s){ return { value:'d:'+s.id, label:(s.name||'')+' (D'+_bdNo(s)+')' }; });
  if(sec==='aux') return (Array.isArray(dsms)?dsms:[]).filter(function(d){ return d&&d.ioOff; }).map(function(d){ return { value:'a:'+d.id, label:(d.name||'')+' (A'+_lbnOutNo('aux',d)+')' }; });
  return [];
}
function _lbAddPick(sec,opt){
  const v=String((opt&&opt.value)||''); if(!v) return;
  if(v==='new'){ _iogAddItem(sec); return; }
  _sysWithUndo(function(){
    if(v.indexOf('n:')===0){ const e=_srcIo(v.slice(2)); if(e) delete e.ioOff; }
    else { const o=_lbDelOut(v.indexOf('d:')===0?'dest':'aux',v.slice(2)); if(o) delete o.ioOff; }
  });
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  _sysRender(); if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen();
}
/* (D9, Omar: "Imported files are numbered after all the show's own sources") the shared source order puts the video / picture files after every
   other source, so a source's S number never moves when a file is added and the Images tab has no gaps */
function _lbfFilesLast(order){
  if(typeof customLibrary==='undefined'||!Array.isArray(customLibrary)) return order;
  const media=new Set(); customLibrary.forEach(function(c){ if(c&&c.kind&&c.l) media.add(c.l); });
  if(!media.size||!order.some(function(n){ return media.has(n); })) return order;
  return order.filter(function(n){ return !media.has(n); }).concat(order.filter(function(n){ return media.has(n); }));
}
/* the page-1 fingerprints ("Simple changed since page 1 was built"): a list of source names in the order they were first seen (the order before
   D9), so the files moving to the end is not a change of the show */
function _lbfRawOrder(list){
  if(!Array.isArray(list)||list.length<2) return list;
  const pos=new Map(); _srcNameOrderRaw().forEach(function(n,i){ pos.set(n,i); });
  return list.map(function(n,i){ return [n,i]; }).sort(function(a,b){ const x=pos.has(a[0])?pos.get(a[0]):1e9+a[1], y=pos.has(b[0])?pos.get(b[0]):1e9+b[1]; return (x-y)||(a[1]-b[1]); }).map(function(e){ return e[0]; });
}
/* (D12, Omar: "Each imported file gets its own cable colour, the way a new source does") a cable colour of the palette that no source and no
   file has yet; when the show's sources have taken them all, one no other file has; only when the files have taken them all too, any (one at
   random among those). A file gets it as it is imported; a file of an older show gets one the first time a card draws it, as a source does
   (_wireGetSourceColor): looking is not a change (no Undo step, no Save light) */
function _lbfFreeCable(){
  const bySrc=new Set(), byFile=new Set();
  (Array.isArray(sources)?sources:[]).forEach(function(s){ if(s&&s.wireColor) bySrc.add(String(s.wireColor).toLowerCase()); });
  (Array.isArray(customLibrary)?customLibrary:[]).forEach(function(c){ if(c&&c.kind){ const w=c.wireColor||(_srcIo(c.l)||{}).wireColor; if(w) byFile.add(String(w).toLowerCase()); } });
  const pick=function(a){ return a[Math.floor(Math.random()*a.length)]; };
  const free=_WIRE_COLOR_PALETTE.filter(function(c){ c=c.toLowerCase(); return !bySrc.has(c)&&!byFile.has(c); });
  if(free.length) return pick(free);
  const notFile=_WIRE_COLOR_PALETTE.filter(function(c){ return !byFile.has(c.toLowerCase()); });
  return notFile.length?pick(notFile):_wireRandomPaletteColor();
}
function _lbfFileItem(it){ if(it&&!it.wireColor) it.wireColor=_lbfFreeCable(); return it; }
function _lbfFileCable(it){
  if(!it.wireColor){ _lbNotAChange(function(){ _srcPut(it,{wireColor:_lbfFreeCable()}); }); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }
  return it.wireColor;
}
function _lbnOk(x){ return typeof x==='string'&&x!==''&&x!=='__proto__'; }
function _lbnNorm(o){
  const n={src:{},dst:{},aux:{}};
  if(o&&typeof o==='object') _LBN_KINDS.forEach(function(k){ const m=o[k]; if(m&&typeof m==='object') Object.keys(m).forEach(function(x){ const v=parseInt(m[x],10); if(_lbnOk(x)&&v>=1&&v<=999) n[k][x]=v; }); });
  return n;
}
function _lbnPins(k){ if(_lbnOff()) return {};   /* 16lc-vpcards-fix4 (H1): no number is kept (an ioNums a file carries is not read) */ return (ioNums&&typeof ioNums==='object'&&ioNums[k]&&typeof ioNums[k]==='object')?ioNums[k]:{}; }
/* name -> S number for every source the show has (raw: _srcNameOrderRaw(), when the caller has it) */
function _lbnSrcMap(raw){
  raw=raw||_srcNameOrderRaw();
  if(_lbnOff()){ const o=new Map(); raw.forEach(function(n,i){ o.set(n,i+1); }); return o; }   /* 16lc-vpcards-fix4 (H1): its place in the order first seen, as in the v0.8.2 candidate */
  const P=_lbnPins('src'), out=new Map(), used=new Set(), media=_lbnMedia();
  raw.forEach(function(n){ const p=Object.prototype.hasOwnProperty.call(P,n)?P[n]:0; if(p>0&&!used.has(p)){ out.set(n,p); used.add(p); } });
  let k=1; raw.forEach(function(n){ if(out.has(n)||media.has(n)) return; while(used.has(k)) k++; out.set(n,k); used.add(k); });
  let top=0; out.forEach(function(v,n){ if(!media.has(n)&&v>top) top=v; });
  let f=top+1; raw.forEach(function(n){ if(out.has(n)) return; while(used.has(f)) f++; out.set(n,f); used.add(f); });
  return out;
}
function _lbnSrcNo(nm){ return _lbnSrcMap().get(nm)||0; }
function _lbnPin(k,id,n){ if(_lbnOff()) return;   /* 16lc-vpcards-fix4 (H1): no number is kept (the + ADD SOURCE pin F1, the freeze, the B's G2 pin: off) */ if(!_lbnOk(String(id))||!(n>=1&&n<=999)) return; if(!ioNums||typeof ioNums!=='object') ioNums=_lbnNorm(null); if(!ioNums[k]||typeof ioNums[k]!=='object') ioNums[k]={}; ioNums[k][String(id)]=n; }
/* every number of kind k as it stands is kept */
function _lbnFreezeAll(k){
  if(k==='src') _lbnSrcMap().forEach(function(v,nm){ _lbnPin('src',nm,v); });
  else _lbnOutMap(k).forEach(function(v,id){ _lbnPin(k,id,v); });
}
/* a source renamed anywhere keeps its number (_ioAdvRenameTwin('src', ...) runs in every rename of a source) */
function _lbnMoveSrc(oldName,newName){
  if(_lbnOff()) return;   /* 16lc-vpcards-fix4 (H1) */
  if(!oldName||!newName||oldName===newName||!_lbnOk(newName)) return;
  const P=_lbnPins('src'); if(!Object.prototype.hasOwnProperty.call(P,oldName)) return;
  P[newName]=P[oldName]; delete P[oldName];
}
function _lbnNoOf(k,id){
  if(k==='src') return _lbnSrcMap().get(id)||0;
  return _lbnOutMap(k).get(id)||0;
}
/* who has number n (other than id), as its name; null when no one */
function _lbnWho(k,n,id){
  let who=null;
  if(k==='src') _lbnSrcMap().forEach(function(v,nm){ if(who===null&&v===n&&nm!==id) who=nm; });
  else { const m=_lbnOutMap(k); _lbnOutList(k).forEach(function(o){ if(who===null&&o.id!==id&&m.get(o.id)===n) who=o.name||o.id; }); }
  return who;
}
/* one Undo step, Save lit; Wire > Simple's drawing is written as it stands first (as its own first edit does), so only the source's cable
   moves: onto the router input of its new number when that one is free */
function _lbnSet(k,id,n){
  if(_lbnOff()) return;   /* 16lc-vpcards-fix4 (H1) */
  if(typeof pushUndo==='function') pushUndo();
  let st=null;
  try{ const s0=_slbState(); if(s0.items.src.length||s0.items.dst.length||s0.items.dsm.length){ st=s0; _slbFreeze(s0); _slbMaterialize(s0); } }catch(e){ st=null; }
  _lbnFreezeAll(k);
  const P=ioNums[k]; Object.keys(P).forEach(function(x){ if(P[x]===n&&x!==id) delete P[x]; });
  _lbnPin(k,id,n);
  if(st&&k==='src') _lbnMoveRow(id,n);
  if(st) try{ _slbTidy(); }catch(e){}
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave(); if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  _lbnRedraw();
}
/* ── (C) FILE CABLE COLOURS (16lc-vpfinish D12, the attack round): a file's show-source entry is made with the file's own colour (Wire >
   Simple drawing it, a box of its I/O Patch card, a Wire field), never a random one, so the card, its cables and the save keep the colour it got
   at import; a file of an older show that has none gets one as the show opens (part of opening, as the numbers: an Undo never re-rolls it) ── */
function _lbnFileCol(name){ if(typeof _fsMediaItem!=='function') return null; const it=_fsMediaItem(name); return it?_lbfFileCable(it):null; }
/* ══ end 16lc-vpcards-fix3 block ══ */
/* ══ 16lc-vpcards-fix4 block (r16lm SPEC section H, the main session 2026-10-08 00:35; Omar's standing instruction: "the number change
   should not rearrange anything, if that will be any issue then it should be skipped complete for now"). The fix3 verifier found three
   more numbering defects (a B made with the I/O Patch on its Advanced view moved a file added in the session and later itself; ORGILL's
   Advanced page 1 and its Excel sheet not as the previous build; deleting an older show's auto B left Wire Simple's router out of step),
   so the number features of this round are switched off and every number is set by order EXACTLY as in the v0.8.2 candidate (r16lj/fix):
   S = the source's place in the order first seen (_srcNameOrderRaw: the library, the presets, the sources; an automatic or paired B right
   under its A, 16jh; an imported file where that order puts it), D = the place among the destinations that are not backdrops (_bdNo),
   A = the place among the AUX / DSM outputs. Off: 16lc-vpfinish D9 (files after the sources), 16lc-vpcards-fix E2 (numbers kept in
   ioNums, typed on the number box, lists in kept-number order, page 1 rows with the show's numbers) with F1 / F3 (the + ADD SOURCE pin,
   the numbers kept at open), 16lc-vpcards-fix3 G1 / G2 (the auto B made at open, the in-session B pinned). Nothing is kept or saved (no
   ioNums in a saved show or the draft; one a file carries is not read), opening a show writes no number and makes no B (the I/O Patch
   draw makes it, right under its A, as before). Kept: the number box (S1 / D1 / A1 / C1) on every card, shown, not typed in; + ADD SOURCE
   named after the number it lands at; the Look Book's I/O Reference printing the card's S number; a file's own cable colour. The code
   of the number features stays behind this one switch so they can come back in a later round. ══ */
function _lbnOff(){ return true; }   /* the number features of 16lc-vpfinish D9 / 16lc-vpcards-fix E2 / 16lc-vpcards-fix3 G1 G2: off */
function _sysRemoveSourceScoped(nm){
  if(!nm) return;
  if(typeof pushUndo==='function') pushUndo(); // undoable instead of a confirm popup
  if(typeof sources!=='undefined'&&Array.isArray(sources)){ const _e=_srcIo(nm); if(_e&&_e.autoB) _sysSetSourceMeta(_e.autoB,{noAutoB:true}); if(_e&&_e.fromAdv&&typeof ioAdvanced!=='undefined'&&ioAdvanced&&ioAdvanced.pages&&ioAdvanced.pages[0]){ const _p0=ioAdvanced.pages[0]; _p0.sources=(_p0.sources||[]).filter(function(r){ return !(r&&String(r.name||'').trim().toLowerCase()===String(nm).toLowerCase()); }); } }   // 16jh: a removed auto B stays removed · 16ji: a page-1 twin goes with it
  var globalScope=!(_sysScope&&_sysScope.src==='local');
  if(typeof sources!=='undefined'&&Array.isArray(sources)){
    for(var i=sources.length-1;i>=0;i--){ if(sources[i]&&sources[i].name===nm) sources.splice(i,1); }
    sources.forEach(function(s){ if(s&&s.backupOf===nm){ s.backupOf=null; s.type='Primary'; } });
  }
  if(globalScope){
    if(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)){
      for(var j=customLibrary.length-1;j>=0;j--){ if(customLibrary[j]&&customLibrary[j].l===nm) customLibrary.splice(j,1); }
    }
    if(typeof presets!=='undefined'&&Array.isArray(presets)){
      presets.forEach(function(pp){
        if(pp.layers){ Object.keys(pp.layers).forEach(function(sid){ var lm=pp.layers[sid]; if(lm&&typeof lm==='object'){ Object.keys(lm).forEach(function(n){ if(lm[n]===nm) delete lm[n]; }); } }); }
        if(pp.bgNames){ Object.keys(pp.bgNames).forEach(function(sid){ if(pp.bgNames[sid]===nm) delete pp.bgNames[sid]; }); }
        if(pp.dsmContent){ Object.keys(pp.dsmContent).forEach(function(did){ if(pp.dsmContent[did]===nm) delete pp.dsmContent[did]; }); }
      });
    }
  }
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof render==='function') scheduleRender();
  if(typeof renderTable==='function') renderTable();
  _sysRender();
}
function _sysAddSource(){
  if(typeof sources==='undefined') sources=[];
  const existingNames=new Set(_sysDiscoverSources());
  let n=sources.length+1;
  let nm='Source '+n;
  while(existingNames.has(nm)){n++;nm='Source '+n;}
  const _lbnNew=_lbfNewSource(); if(_lbnNew) nm=_lbnNew.name;   /* 16lc-vpfinish (D13, Omar: "+ ADD SOURCE names the new source after its S number"): Source 12 at S12, else the next free number; the phone keeps its ways (frozen). 16lc-vpcards-fix: SOURCE 12 (E1), and it keeps that number (E2, F1) */
  if(true){   // 16jh (Omar): the patch only ever adds I/O-only sources — Wire sees them, the presets never do
    // I/O-Patch-only source: lives in sources[] (ioOnly) but is NOT pushed to
    // the content library and NOT auto-assigned as a background.
    if(typeof pushUndo==='function') pushUndo();
    _srcBorn({name:nm,connectorType:'',resolution:'',notes:'',type:'PC',ioOnly:true});
    if(_lbnNew) _lbnPin('src',nm,_lbnNew.no);   /* 16lc-vpcards-fix (E2, F1): in the same Undo step */
    _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
    _sysRender();
    return;
  }
  sources.push({name:nm,connectorType:'',resolution:'',notes:'',type:'Primary'});
  // Sync to customLibrary so the source is pickable via the existing
  // home-page content picker (layer cells, AUX content, backgrounds).
  _sysSyncSourceToCustomLibrary(nm);
  // Auto-assign as BG to the first destination without one (P01) — so
  // a freshly-created source actually appears on the canvas instead of
  // sitting invisibly in the library.
  _sysAutoAssignBGForSource(nm);
  _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
  if(typeof render==='function') scheduleRender();
  if(typeof renderTable==='function') renderTable();
  _sysRender();
}
// Mirror a source name into customLibrary so the existing content
// picker on the Video Presets can offer it. Color cycles through
// CUSTOM_COLORS like the main app's add-content flow does.
function _sysSyncSourceToCustomLibrary(name){
  if(!name) return;
  if(typeof customLibrary==='undefined') customLibrary=[];
  if(typeof CONTENT!=='undefined'&&CONTENT.find&&CONTENT.find(c=>c.l===name)) return;
  if(_srcLib(name)) return;
  let color='#636870';
  try{
    if(typeof CUSTOM_COLORS!=='undefined'&&Array.isArray(CUSTOM_COLORS)&&CUSTOM_COLORS.length){
      color=CUSTOM_COLORS[customLibrary.length%CUSTOM_COLORS.length];
    }
  }catch(e){}
  _srcLibBorn({l:name,c:color});
}
// One-time sync: any source already in sources[] that lacks a
// customLibrary entry gets one. Call before rendering so existing
// System-only sources become pickable retroactively.
function _sysSyncAllSourcesToCustomLibrary(){
  if(typeof sources==='undefined'||!Array.isArray(sources)) return;
  const need=sources.filter(function(s){ if(!s||!s.name||s.ioOnly) return false; if(typeof CONTENT!=='undefined'&&CONTENT.find&&CONTENT.find(function(c){ return c.l===s.name; })) return false; return !(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary)&&_srcLib(s.name)); });
  if(need.length) _lbNotAChange(function(){ need.forEach(function(s){ _sysSyncSourceToCustomLibrary(s.name); }); });   /* unsaved-16kr2: filled in by the I/O Patch draw, not an edit (GFX A / GFX B / PBP A / PBP B lit Save here) */
}
/* click-through, Wire Simple: the colour sampled from an uploaded thumbnail rides in the upload's own undo step */
function _wireSetSourceColorQuiet(name, value){
  if(!Array.isArray(sources)) sources = [];
  var entry = _srcIo(name);
  if(!entry){ entry = { name: name, connectorType: '', resolution: '', notes: '', type: 'Primary' }; _srcBorn(entry); }
  _srcPut(entry,{wireColor:value});
}

function _wireBuildAllSourceNames(){
  // Union of all content names referenced anywhere (layers, DSM content, BG
  // names) plus sources[] entries even if unreferenced - unchanged membership.
  // ORDER (2026-09-11): exactly the I/O Patch order (_srcNameOrder: first-seen,
  // sources[] membership irrelevant) so a source never jumps to the bottom of
  // the wire column / All Sources palette when it gains a connector.
  const want=new Set();
  (presets || []).forEach(p => {
    if(p && p.layers){
      Object.values(p.layers).forEach(layers => {
        if(!layers) return;
        Object.values(layers).forEach(n => { if(n) want.add(n); });
      });
    }
    if(p && p.dsmContent){ Object.values(p.dsmContent).forEach(n => { if(n) want.add(n); }); }
    if(p && p.bgNames){ Object.values(p.bgNames).forEach(n => { if(n) want.add(n); }); }
  });
  if(Array.isArray(sources)){ sources.forEach(s => { if(s && s.name) want.add(s.name); }); }
  return _srcNameOrder().filter(nm => want.has(nm));
}

function _wireRandomPaletteColor(){
  return _WIRE_COLOR_PALETTE[Math.floor(Math.random() * _WIRE_COLOR_PALETTE.length)];
}

// Returns the source's assigned wire color. If the source doesn't have
// one yet, assigns a random palette color, saves it to sources[], and
// returns it. Persists in the .avlb / autosave.
// Note: Advanced custom sources are checked FIRST so we don't accidentally
// create a pollute-the-home-view entry in sources[] just to fetch a colour.
function _wireGetSourceColor(name){
  if(wireAdvanced && Array.isArray(wireAdvanced.customSources)){
    const custom = _srcWc(name);
    if(custom){
      if(!custom.wireColor){
        _lbNotAChange(function(){ _srcPut(custom,{wireColor:_wireRandomPaletteColor()}); });
        if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
      }
      return custom.wireColor;
    }
  }
  if(!Array.isArray(sources)) sources = [];
  let entry = _srcIo(name);
  if(!entry){
    // In Advanced, NEVER auto-create a sources[] entry for an unknown
    // name — Advanced canvas instances reference custom-library names
    // that may have been renamed, and silently pushing a phantom entry
    // surfaces as a duplicate source card in the panel. Return a stable
    // fallback colour instead.
    if(typeof wireSettings === 'object' && wireSettings && wireSettings.wireView === 'advanced'){
      return _lbnFileCol(name) || _wireRandomPaletteColor();   /* 16lc-vpcards-fix (C) */
    }
    entry = { name: name, connectorType: '', resolution: '', notes: '', type: 'Primary' };
    _lbNotAChange(function(){ _srcBorn(entry); _srcPut(entry,{wireColor:_lbnFileCol(name) || _wireRandomPaletteColor()}); });   /* 16lc-vpcards-fix (C) */
  }
  if(!entry.wireColor){
    _lbNotAChange(function(){ _srcPut(entry,{wireColor:_lbnFileCol(name) || _wireRandomPaletteColor()}); });   /* 16lc-vpcards-fix (C) */
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  }
  return entry.wireColor;
}

function _wireGetSourceMeta(name){
  // Look up sources[] entry by name. Also falls back to the Advanced
  // custom library so canvas instances of custom sources resolve the
  // right name/colour/resolution. Returns {name, resolution, type,
  // connectorType, wireColor} with sensible defaults.
  if(Array.isArray(sources)){
    const entry = _srcIo(name);
    if(entry){
      return {
        name: entry.name,
        resolution: entry.resolution || '',
        type: entry.type || 'Primary',
        connectorType: entry.connectorType || '',
        wireColor: entry.wireColor || _wireGetSourceColor(name),
        ip: entry.ip || ''
      };
    }
  }
  // Fall back to the Advanced custom library.
  if(wireAdvanced && Array.isArray(wireAdvanced.customSources)){
    const custom = _srcWc(name);
    if(custom){
      return {
        name: custom.name,
        resolution: custom.resolution || '',
        type: 'Primary',
        connectorType: custom.connectorType || '',
        wireColor: custom.wireColor || _WIRE_COLOR_PALETTE[0],
        ip: custom.ip || ''
      };
    }
  }
  if(typeof _fsMediaItem === 'function'){ const _lbfIt = _fsMediaItem(name); if(_lbfIt) return { name: name, resolution: '', type: 'Primary', connectorType: '', wireColor: _lbfFileCable(_lbfIt), ip: '' }; }   /* 16lc-vpfinish (D12, Omar: "Each imported file gets its own cable colour"): a file's own (all were the palette's first, pink) */
  return { name: name, resolution: '', type: 'Primary', connectorType: '', wireColor: _WIRE_COLOR_PALETTE[0], ip: '' };
}

function _wireSetSourceField(name, field, value){
  // 2026-06-04: write back to sources[] so I/O Patch reflects edits
  // from the Wire Mode source cards. Creates a sources[] entry if one
  // doesn't exist yet (e.g. for BG-only names).
  if(!Array.isArray(sources)) sources = [];
  let entry = _srcIo(name);
  if(typeof pushUndo === 'function') pushUndo();   /* 16lc-vpcards-fix (C): before the entry is made, so the step holds it */
  if(!entry){
    entry = { name: name, connectorType: '', resolution: '', notes: '', type: 'Primary' };
    const _fc = _lbnFileCol(name); if(_fc && field !== 'wireColor') _srcPut(entry,{wireColor:_fc});
    _srcBorn(entry);
  }
  _srcPut(entry,{[field]:value});
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  _wireRender();
}

// Resolve the legacy lookup that the SVG render uses (by source NAME) to
// the prefixed map key.
function _wireSrcThumb(name){
  if(!wireThumbnails) return _lbvCover(name);   /* 16lc-vpvideo */
  return wireThumbnails['src:' + name] || _lbvCover(name);   /* 16lc-vpvideo: a video / picture file shows its cover when no picture was uploaded for it */
}

// Shuffle helper \u2014 pick another random palette color, avoiding the
// current one if possible.
function _wireRandomizeSourceColor(name){
  const meta = _wireGetSourceMeta(name);
  const current = meta.wireColor;
  let next = _wireRandomPaletteColor();
  for(let tries = 0; tries < 6 && next === current; tries++) next = _wireRandomPaletteColor();
  _wireSetSourceField(name, 'wireColor', next);
}
function _fsSourceNames(){
  const names=(typeof _srcNameOrder==='function')?_srcNameOrder():[];
  return names.filter(n=>n&&String(n).trim());
}
function _fsSetContentNotes(val){ if(!selLayer) return; const v=_fsPickedSrcName(); const it=_srcLib(v); if(!it) return; if(typeof pushUndo==='function') pushUndo(); _srcPut(it,{notes:(val||'').slice(0,200)}); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
