/* ═══ gui/help.js ═══ Help, the keyboard map, Accessibility, skins, the getting-started tips ═══ */
// ── openLayerPanelWithMode template helpers ─────────────────────────────────
// Extracted from the inner buildHTML() to shrink the template-literal corruption
// surface. Each helper returns a chunk of HTML; the assembler joins them.
// Class names + element IDs must stay in sync with wireEvents() below.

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

// 2026-06-02: Free Position drag on Video Presets canvas. Only fires when
// body has 'adv-free-position' class (set by Advanced > Free Position
// toggle). Updates p.positions[sid] live, pushes undo once when
// actual drag starts.
// 2026-06-02: pixel-to-feet conversion derived from PPI.
// Default: 16 PPI, because the most common LED tile is 192 px per foot (owner 2026-09-21; it was 96 PPI / 1152 px).
// At 16 PPI, 1 foot = 16 × 12 = 192 pixels. A PPI the user stored (a11y settings, s.ppi) still wins: see _loadPPI.
// User can change PPI in Help → Accessibility → Pixel-Feet Conversion.
let _PPI = 16;
// 2026-09-14 (16fx): the Pink ("raycast") skin is retired — pink is now the
// Outputs colour in the status bar and a pink accent skin would collide with it.
// One skin ships (Black); the picker button (#lb-skin-btn) is hidden via CSS and
// the menu code stays for whenever a new skin is chosen.
var LB_SKINS=[
  {id:'black',name:'Black',sub:'Default',dot:'#4ec3e0'}
];
var _kbvLayout=null, _kbvPinned=null;

// ── Accessibility Settings — tab inside Help. v2: 2026-06-01 ──────────
// State stored under one localStorage key. Three settings:
//   scale    : 0.9 / 1 / 1.15
//   motion   : 'on' / 'off' (off = follow OS; on = always reduce)
//   contrast : 'on' / 'off'
const _A11Y_KEY = 'lookbook_a11y_settings';

// ── Content type color customization ─────────────────────────────────
const _A11Y_DEFAULT_CONTENT_COLORS = {
  'LOGO':  '#ff4d5a',
  'GFX A': '#4ddc8a',
  'GFX B': '#2d8a5e',
  'PBP A': '#5aa9ff',
  'PBP B': '#2563eb',
  'IMAG':  '#f0c060'
};

// 2026-06-02: Color-blind quick presets — one-click palettes
// optimized for specific color vision differences. Each palette
// covers the 6 content types (LOGO, GFX A, GFX B, PBP A, PBP B,
// IMAG) with maximally distinguishable colors for that condition.
const _CB_PALETTES = {
  deuteranopia: {
    // Red-green deficiency. Okabe-Ito-based palette avoiding red/green
    // confusion. Uses orange-vermillion, bluish-green, blue, yellow.
    'LOGO':  '#D55E00',  // vermillion
    'GFX A': '#009E73',  // bluish green
    'GFX B': '#056E51',  // darker bluish green
    'PBP A': '#0072B2',  // blue
    'PBP B': '#003D6B',  // dark blue
    'IMAG':  '#F0E442'   // yellow
  },
  protanopia: {
    // Red-green where red appears especially dark. Shift LOGO to
    // orange so it doesn't darken to invisibility.
    'LOGO':  '#E69F00',  // orange
    'GFX A': '#56B4E9',  // sky blue
    'GFX B': '#009E73',  // bluish green
    'PBP A': '#0072B2',  // blue
    'PBP B': '#003D6B',  // dark blue
    'IMAG':  '#F0E442'   // yellow
  },
  tritanopia: {
    // Blue-yellow deficiency. Avoid blue/yellow contrast — use
    // red, green, pink, brown, neutral gray instead.
    'LOGO':  '#C0392B',  // red
    'GFX A': '#2CA02C',  // green
    'GFX B': '#155A15',  // dark green
    'PBP A': '#D62E89',  // magenta/pink
    'PBP B': '#722C5E',  // dark purple
    'IMAG':  '#BDBDBD'   // neutral gray (high luminance)
  }
};
function _lbhcRule(){ const v=(_a11yLoad()||{}).wireCards; return (v==='wire'||v==='io')?v:'ask'; }
function setA11yWireCards(v){ const s=_a11yLoad(); if(v==='wire'||v==='io') s.wireCards=v; else delete s.wireCards; _a11ySave(s); _a11yReflectActive(); }
function _lbApplySkin(){
  try{ if(localStorage.getItem('lbSkin')==='raycast') localStorage.setItem('lbSkin','black'); }catch(e){}
  document.body.setAttribute('data-skin','black');
}
function lbSetSkin(id){
  document.body.setAttribute('data-skin',id);
  try{localStorage.setItem('lbSkin',id);}catch(e){}
  var m=document.getElementById('lb-skin-menu'); if(m) m.remove();
}
function lbToggleSkinMenu(ev){
  if(ev) ev.stopPropagation();
  var ex=document.getElementById('lb-skin-menu'); if(ex){ ex.remove(); return; }
  var cur=document.body.getAttribute('data-skin')||'black';
  var m=document.createElement('div'); m.id='lb-skin-menu';
  m.style.cssText='position:fixed;bottom:32px;right:8px;z-index:9000;background:var(--ss-bg-card,#161a20);border:1px solid var(--ss-border-soft);border-radius:10px;box-shadow:var(--n-shadow-raised);padding:6px;min-width:190px';
  var hdr=document.createElement('div');
  hdr.style.cssText='font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--text3);padding:5px 10px 6px';
  hdr.textContent='Color skin';
  m.appendChild(hdr);
  LB_SKINS.forEach(function(sk){
    var on=(sk.id===cur);
    var b=document.createElement('button');
    b.type='button';
    b.style.cssText='display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:8px 10px;border:none;background:'+(on?'rgba(255,255,255,.06)':'transparent')+';border-radius:7px;cursor:'+(sk.soon?'default':'pointer')+';color:var(--text);font-family:inherit;opacity:'+(sk.soon?'.5':'1');
    b.innerHTML='<span style="width:16px;height:16px;border-radius:50%;flex:0 0 auto;background:'+sk.dot+';box-shadow:0 0 0 1px rgba(255,255,255,.15)"></span>'
      +'<span style="flex:1;min-width:0"><span style="display:block;font-size:13px;font-weight:600">'+sk.name+'</span>'
      +'<span style="display:block;font-size:10px;color:var(--text3)">'+sk.sub+'</span></span>'
      +(on?'<span style="color:var(--n-cyan);font-size:14px">✓</span>':'');
    if(!sk.soon) b.addEventListener('click',function(){ lbSetSkin(sk.id); });
    m.appendChild(b);
  });
  document.body.appendChild(m);
  setTimeout(function(){ document.addEventListener('click',function _c(e){ var mm=document.getElementById('lb-skin-menu'); if(mm && !mm.contains(e.target) && !(e.target.closest&&e.target.closest('#lb-skin-btn'))){ mm.remove(); document.removeEventListener('click',_c); } }); },0);
}

// ── Excel / CSV Export ────────────────────────────────────────────────────────


// ── Help Tab System ───────────────────────────────────────────────────────────

function openHelp(){
  const el=document.getElementById('help-overlay');
  if(el){ el.style.display='flex'; helpTab('ref'); }
}
function closeHelp(){
  const el=document.getElementById('help-overlay');
  if(el) el.style.display='none';
}
function helpTab(name){
  ['ref','gloss','kbd','vocab','a11y'].forEach(t=>{
    const panel=document.getElementById('hpanel-'+t);
    const tab=document.getElementById('htab-'+t);
    const active=t===name;
    if(panel) panel.style.display=active?'block':'none';
    if(tab) tab.classList.toggle('active',active);   // .help-tab.active owns the look
  });
  if(name==='kbd'&&typeof _kbvInit==='function') _kbvInit();   // 16fs: build the keyboard map once
}
function _kbvDefaultLayout(){
  let saved=null; try{ saved=localStorage.getItem('lb_kb_layout'); }catch(e){}
  if(saved==='mac'||saved==='pc') return saved;
  const plat=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';
  return /mac|iphone|ipad/i.test(plat)?'mac':'pc';
}
function _kbvBuild(){
  const board=document.getElementById('kbv-board'); if(!board) return;
  const rows=_KBV_LAYOUTS[_kbvLayout]||_KBV_LAYOUTS.pc;
  board.innerHTML=rows.map((row,i)=>'<div class="kbv-line'+(i===0?' fnrow':'')+'">'
    +row.map(k=>'<div class="kbv-key" data-k="'+_esc(k[1])+'" style="flex-grow:'+(k[2]||1)+'" aria-hidden="true">'+_esc(k[0])+'</div>').join('')
    +'</div>').join('');
  document.querySelectorAll('.kbv-sw').forEach(b=>b.classList.toggle('on',b.dataset.layout===_kbvLayout));
}
function _kbvSetLayout(l){
  _kbvLayout=(l==='mac')?'mac':'pc';
  try{ localStorage.setItem('lb_kb_layout',_kbvLayout); }catch(e){}
  _kbvBuild();
  _kbvRestore();
}
// "Ctrl / Cmd + Shift + N" → {keys:['mod','shift','n']}; mouse rows → {mouse:true}
function _kbvParse(text){
  /* 16lr-kbvcal (#31, Omar: "that should be fixed."): a row's "Calendar:" heading is not a key, "(or F4)" is one more key for the
     same thing, ↓ ↑ ← → are the arrow keys and Page Up / Page Down are Fn + ▲ / ▼ (the board has no Page keys) */
  const t=String(text||'').toLowerCase().replace(/\(\s*or\s+([^)]*)\)/g,' / $1').replace(/\(.*?\)/g,'').replace(/^[a-z ]+:\s*/,'').trim();
  if(/click|drag|pill|scroll|wheel/.test(t)) return {mouse:true, keys:[]};
  { const _rng=t.match(/^(\d)\s*[\u2013\u2014-]\s*(\d)$/); if(_rng){ const _k=[]; for(let _d=parseInt(_rng[1],10); _d<=parseInt(_rng[2],10); _d++) _k.push(String(_d)); return {mouse:false, keys:_k}; } }   /* shell-toolbar */
  const keys=[]; let ctrl=false, cmd=false;
  const ARW={'\u2190':'left','\u2191':'up','\u2192':'right','\u2193':'down',left:'left',up:'up',right:'right',down:'down'};
  t.split(/\s*[+\/]\s*/).filter(Boolean).forEach(p=>{
    if(p==='ctrl'||p==='control') ctrl=true;
    else if(p==='cmd'||p==='command') cmd=true;
    else if(p==='shift') keys.push('shift');
    else if(p==='alt'||p==='option'||p==='opt') keys.push('alt');
    else if(p==='escape'||p==='esc') keys.push('esc');
    else if(p==='delete'||p==='backspace'){ if(keys.indexOf('backspace')<0) keys.push('backspace'); }
    else if(p==='arrow keys'||p==='arrows') keys.push('left','up','down','right');
    else if(p==='enter'||p==='return') keys.push('enter');
    else if(p==='tab') keys.push('tab');
    else if(p==='space'||p==='spacebar') keys.push('space');
    else if(p==='page up'||p==='pgup') keys.push('fn','up');
    else if(p==='page down'||p==='pgdn') keys.push('fn','down');
    else if(Object.prototype.hasOwnProperty.call(ARW,p)) keys.push(ARW[p]);
    else if(/^f([1-9]|1[0-2])$/.test(p)) keys.push(p);
    else if(p.length===1) keys.push(p);
  });
  if(ctrl&&cmd) keys.unshift('mod'); else if(ctrl) keys.unshift('ctrl'); else if(cmd) keys.unshift('cmd');
  return {mouse:false, keys:keys.filter(function(k,i){ return keys.indexOf(k)===i; })};
}
function _kbvPretty(text){
  return String(text||'').replace(/ctrl\s*\/\s*cmd/i, _kbvLayout==='mac'?'⌘ Cmd':'Ctrl');
}
function _kbvShow(row){
  const info=row?JSON.parse(row.dataset.kbv||'{}'):null;
  document.querySelectorAll('#kbv-board .kbv-key.on').forEach(k=>k.classList.remove('on'));
  const hint=document.getElementById('kbv-hint');
  if(!row||!info){ if(hint) hint.textContent='Hover or click a shortcut below to light up its keys'; return; }
  const combo=_kbvPretty(row.children[0]?row.children[0].textContent:'');
  const desc=row.children[1]?row.children[1].textContent:'';
  if(info.mouse){ if(hint) hint.innerHTML='<b>'+_esc(combo)+'</b> — mouse action, no key'; return; }
  (info.keys||[]).forEach(k=>{
    const id=(k==='mod')?(_kbvLayout==='mac'?'cmd':'ctrl'):k;
    document.querySelectorAll('#kbv-board .kbv-key[data-k="'+id+'"]').forEach(el=>el.classList.add('on'));
  });
  if(hint) hint.innerHTML='<b>'+_esc(combo)+'</b> — '+_esc(desc);
}
function _kbvRestore(){ _kbvShow(_kbvPinned&&_kbvPinned.isConnected?_kbvPinned:null); }
function _kbvWireRows(){
  document.querySelectorAll('#hpanel-kbd div[style*="width:220px"]').forEach(cell=>{
    const row=cell.parentElement; if(!row||row.classList.contains('kbv-sc')) return;
    row.classList.add('kbv-sc'); row.tabIndex=0;
    row.dataset.kbv=JSON.stringify(_kbvParse(cell.textContent));
    row.title='Click to keep these keys lit';
    row.addEventListener('mouseenter',()=>_kbvShow(row));
    row.addEventListener('focus',()=>_kbvShow(row));
    row.addEventListener('mouseleave',_kbvRestore);
    row.addEventListener('blur',_kbvRestore);
    row.addEventListener('click',()=>{
      const pin=(_kbvPinned!==row);
      document.querySelectorAll('#hpanel-kbd .kbv-sc.kbv-pinned').forEach(r=>r.classList.remove('kbv-pinned'));
      _kbvPinned=pin?row:null; if(pin) row.classList.add('kbv-pinned');
      _kbvShow(pin?row:null);
    });
    row.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); row.click(); } });
  });
}
function _kbvInit(){
  const board=document.getElementById('kbv-board'); if(!board) return;
  if(!_kbvLayout){ _kbvLayout=_kbvDefaultLayout(); _kbvBuild(); }
  _kbvWireRows();
}

function _a11yLoad(){
  try { return JSON.parse(localStorage.getItem(_A11Y_KEY) || '{}'); }
  catch(e){ return {}; }
}
function _a11ySave(obj){
  try { localStorage.setItem(_A11Y_KEY, JSON.stringify(obj)); }
  catch(e){}
}

/* 16ln-a11yfit: the body's height follows the UI Size (see the rule at the end of the stylesheet) */
function _a11yFit(){
  const b=document.body; if(!b) return;
  const z=parseFloat(b.style.zoom)||1;
  if(z!==1){ b.style.setProperty('--lb-z',String(z)); b.classList.add('lb-zfit'); }
  else { b.style.removeProperty('--lb-z'); b.classList.remove('lb-zfit'); }
}
function setA11yScale(scale){
  document.body.style.zoom = scale;
  _a11yFit();   /* 16ln-a11yfit */
  const s = _a11yLoad(); s.scale = scale; _a11ySave(s);
  _a11yReflectActive();
}
function toggleA11yMotion(){
  const s = _a11yLoad();
  const isOn = s.motion === 'on';
  setA11yMotion(isOn ? 'off' : 'on');
}
function toggleA11yContrast(){
  const s = _a11yLoad();
  const isOn = s.contrast === 'on';
  setA11yContrast(isOn ? 'off' : 'on');
}

function setA11yMotion(state){
  document.body.classList.toggle('a11y-reduce-motion', state === 'on');
  const s = _a11yLoad(); s.motion = state; _a11ySave(s);
  _a11yReflectActive();
}
function setA11yContrast(state){
  document.body.classList.toggle('a11y-high-contrast', state === 'on');
  const s = _a11yLoad(); s.contrast = state; _a11ySave(s);
  _a11yReflectActive();
}
// 2026-06-02: pixel-to-feet conversion calibration (PPI).
function setA11yPPI(input){
  const ppi = Math.max(1, parseFloat(input.value) || 16);
  _PPI = ppi;
  // Update the live display
  const lbl = document.getElementById('a11y-px-per-ft');
  if(lbl) lbl.textContent = Math.round(ppi * 12);
  // Persist under a11y settings
  const s = _a11yLoad();
  s.ppi = ppi;
  _a11ySave(s);
  // Re-render canvas so FT labels reflect new conversion
  if(typeof render === 'function') scheduleRender();
}
function _loadPPI(){
  try {
    const s = _a11yLoad();
    if(s.ppi != null){
      const v = parseFloat(s.ppi);
      if(!isNaN(v) && v > 0) _PPI = v;
    }
  } catch(e){}
  /* 16kr-merge: the Help field and its "1 ft = N px" read-out show the value in force, not the default */
  try{ const _pi=document.getElementById('a11y-ppi-input'); if(_pi) _pi.value=_PPI; const _pl=document.getElementById('a11y-px-per-ft'); if(_pl) _pl.textContent=Math.round(_PPI*12); }catch(e){}
}

function resetA11y(){
  try { localStorage.removeItem(_A11Y_KEY); } catch(e){}
  document.body.style.zoom = '';
  _a11yFit();   /* 16ln-a11yfit */
  document.body.classList.remove('a11y-reduce-motion');
  document.body.classList.remove('a11y-high-contrast');
  // Reset all content type colors to defaults
  if(typeof _LP_COMMON_CONTENT !== 'undefined'){
    _LP_COMMON_CONTENT.forEach(c => {
      const def = _A11Y_DEFAULT_CONTENT_COLORS[c.label];
      if(def) c.color = def;
    });
  }
  // Reflect on picker inputs back to defaults
  document.querySelectorAll('input[data-a11y-color]').forEach(inp => {
    const def = _A11Y_DEFAULT_CONTENT_COLORS[inp.dataset.a11yColor];
    if(def) inp.value = def;
  });
  // Reset PPI to the default 16 (1 ft = 192 px)
  _PPI = 16;
  const ppiInput = document.getElementById('a11y-ppi-input');
  if(ppiInput) ppiInput.value = 16;
  const ppiLbl = document.getElementById('a11y-px-per-ft');
  if(ppiLbl) ppiLbl.textContent = 192;
  _a11yReflectActive();
  _a11yReflectColorSwatches();
  if(typeof render === 'function') scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}

function applyCBPalette(type){
  const palette = _CB_PALETTES[type];
  if(!palette) return;
  // Mutate live content type colors
  if(typeof _LP_COMMON_CONTENT !== 'undefined'){
    Object.entries(palette).forEach(([label, color]) => {
      const c = _LP_COMMON_CONTENT.find(x => x.label === label);
      if(c) c.color = color;
    });
  }
  // Persist all 6 as overrides
  const s = _a11yLoad();
  s.colors = s.colors || {};
  Object.entries(palette).forEach(([label, color]) => {
    s.colors[label] = color;
  });
  _a11ySave(s);
  // Sync the color picker inputs in the Accessibility tab
  document.querySelectorAll('input[data-a11y-color]').forEach(inp => {
    const label = inp.dataset.a11yColor;
    if(palette[label]) inp.value = palette[label];
  });
  _a11yReflectColorSwatches();
  // Re-render everywhere
  if(typeof render === 'function') scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}

function setA11yContentColor(label, color){
  // Mutate the live content type array
  if(typeof _LP_COMMON_CONTENT !== 'undefined'){
    const c = _LP_COMMON_CONTENT.find(x => x.label === label);
    if(c) c.color = color;
  }
  // Persist override
  const s = _a11yLoad();
  s.colors = s.colors || {};
  s.colors[label] = color;
  _a11ySave(s);
  // Reflect on swatch + re-render canvas
  _a11yReflectColorSwatches();
  if(typeof render === 'function') scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}
function resetA11yContentColor(label){
  const def = _A11Y_DEFAULT_CONTENT_COLORS[label];
  if(!def) return;
  // Revert in-memory color
  if(typeof _LP_COMMON_CONTENT !== 'undefined'){
    const c = _LP_COMMON_CONTENT.find(x => x.label === label);
    if(c) c.color = def;
  }
  // Remove override
  const s = _a11yLoad();
  if(s.colors && s.colors[label]){
    delete s.colors[label];
    if(Object.keys(s.colors).length === 0) delete s.colors;
    _a11ySave(s);
  }
  // Reflect picker + swatch + re-render
  const input = document.querySelector(`input[data-a11y-color="${label}"]`);
  if(input) input.value = def;
  _a11yReflectColorSwatches();
  if(typeof render === 'function') scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId && typeof renderFullscreen === 'function') renderFullscreen();
}
function _a11yReflectColorSwatches(){
  document.querySelectorAll('[data-a11y-color-swatch]').forEach(sw => {
    const label = sw.dataset.a11yColorSwatch;
    const c = (typeof _LP_COMMON_CONTENT !== 'undefined')
      ? (_LP_COMMON_CONTENT.find(x => x.label === label) || {}).color
      : _A11Y_DEFAULT_CONTENT_COLORS[label];
    if(c){
      sw.style.background = c;
      sw.style.boxShadow = `0 0 6px ${c}88, inset 0 0 0 1px rgba(255,255,255,.15)`;
    }
  });
}


// Highlight active buttons inside the Accessibility tab to match
// current saved state.
function _a11yReflectActive(){
  const s = _a11yLoad();
  const scale    = s.scale != null ? s.scale : 1;
  const motion   = s.motion || 'off';
  const contrast = s.contrast || 'off';
  document.querySelectorAll('[data-a11y-scale]').forEach(b => {
    const on = Math.abs(parseFloat(b.dataset.a11yScale) - scale) < 0.01;
    _a11yStyleBtn(b, on, '0.9'===b.dataset.a11yScale || '1'===b.dataset.a11yScale || '1.15'===b.dataset.a11yScale);
  });
  document.querySelectorAll('[data-a11y-wirecards]').forEach(b => { _a11yStyleBtn(b, b.dataset.a11yWirecards === _lbhcRule()); });   /* 16lp-wirecards */
  // Slide-toggle for motion + contrast (DSM ↔ AUX pattern, cyan accent)
  function _setSlideToggle(group, on){
    if(!group) return;
    const knob = group.querySelector('.a11y-slide-knob');
    const offLbl = group.querySelector('.a11y-slide-lbl-off');
    const onLbl  = group.querySelector('.a11y-slide-lbl-on');
    if(knob) knob.style.left = on ? '17px' : '2px';
    if(offLbl){
      offLbl.style.color = on ? 'var(--text3)' : 'var(--n-cyan)';
      offLbl.style.textShadow = on ? 'none' : '0 0 6px rgba(var(--n-cyan-rgb),.45)';
    }
    if(onLbl){
      onLbl.style.color = on ? 'var(--n-cyan)' : 'var(--text3)';
      onLbl.style.textShadow = on ? '0 0 6px rgba(var(--n-cyan-rgb),.45)' : 'none';
    }
  }
  _setSlideToggle(document.querySelector('[data-a11y-motion-toggle]'), motion === 'on');
  _setSlideToggle(document.querySelector('[data-a11y-contrast-toggle]'), contrast === 'on');
  // Sync color picker inputs to current _LP_COMMON_CONTENT values
  if(typeof _LP_COMMON_CONTENT !== 'undefined'){
    document.querySelectorAll('input[data-a11y-color]').forEach(inp => {
      const label = inp.dataset.a11yColor;
      const c = _LP_COMMON_CONTENT.find(x => x.label === label);
      if(c) inp.value = c.color;
    });
  }
  _a11yReflectColorSwatches();
  // Sync PPI input + display to current value
  const ppiInput = document.getElementById('a11y-ppi-input');
  if(ppiInput) ppiInput.value = _PPI;
  const ppiLbl = document.getElementById('a11y-px-per-ft');
  if(ppiLbl) ppiLbl.textContent = Math.round(_PPI * 12);
}
function _a11yStyleBtn(b, on){
  if(on){
    b.style.borderColor = 'var(--n-cyan)';
    b.style.color = 'var(--n-cyan)';
    b.style.background = 'linear-gradient(180deg,rgba(var(--n-cyan-rgb),.15) 0%,rgba(var(--n-cyan-rgb),.04) 100%)';
    b.style.boxShadow = 'inset 0 0 8px rgba(var(--n-cyan-rgb),.2), 0 0 8px rgba(var(--n-cyan-rgb),.25)';
  } else {
    b.style.borderColor = 'var(--n-line)';
    b.style.color = 'var(--text2)';
    b.style.background = 'var(--n-track)';
    b.style.boxShadow = '';
  }
}

function loadA11ySettings(){
  const s = _a11yLoad();
  if(s.scale != null && s.scale !== 1) document.body.style.zoom = s.scale;
  _a11yFit();   /* 16ln-a11yfit */
  if(s.motion === 'on') document.body.classList.add('a11y-reduce-motion');
  if(s.contrast === 'on') document.body.classList.add('a11y-high-contrast');
  // Apply saved content type color overrides BEFORE first render so
  // canvases pick them up automatically.
  if(s.colors && typeof _LP_COMMON_CONTENT !== 'undefined'){
    _LP_COMMON_CONTENT.forEach(c => {
      if(s.colors[c.label]) c.color = s.colors[c.label];
    });
  }
}
