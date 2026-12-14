/* ═══ gui/windows.js ═══ message and question windows, tick-box windows, the rules of a window that is open, small pop-ups ═══ */
// Colour-coded section tag — orange = sources palette, cyan =
// destinations palette, matching the I/O Patch table headers.
function _sysCheckTag(section){
  const color=(section==='SOURCES')?'#ff8a3d':'var(--n-cyan)';
  return '<span style="display:inline-block;font-size:9px;font-weight:800;letter-spacing:.10em;text-transform:uppercase;color:'+color+';background:rgba('+(section==='SOURCES'?'255,138,61':'var(--n-cyan-rgb)')+',.08);padding:1px 6px;border-radius:3px;margin-right:8px;vertical-align:1px">'+section+'</span>';
}
/* ── no blend with a backdrop: a drag or a change that would put a backdrop on a destination (or one on it) is put back ── */
var _BD_NO_BLEND='A backdrop can’t overlap';
var _OVL_BLOCK_TITLE="Destinations can't overlap";
var _SYS_CONN_BW={
  "HDMI":8.16,"HDMI 1.4":8.16,"HDMI 2.0":14.4,"HDMI 2.1":42.6,
  "DP":17.28,"DisplayPort":25.92,"DVI":9.9,
  "3G-SDI":2.97,"6G-SDI":6.0,"12G-SDI":12.0,
  "NDI":0.25,"ST-2110":25.0,"Fiber":Infinity,"Dante":Infinity,"MV":Infinity
};

// ── Neon dialog helpers (replaces native alert/confirm) ───────────────────────
const _DLG_ICONS={info:'ⓘ',warning:'⚠',error:'✕',success:'✓',destructive:'⚠',grey:'⚠'};   /* 16lo-delwin: grey */
let _dlgOnCancel=null;
/* ── 16ks preset-reset-fix: the ONE dialog is modal for the KEYBOARD and for the gesture that opened it ───────────────
   KEYS. While #dlg-overlay is shown no page shortcut may act behind it (before: with a layer picked, the arrow keys
   moved it, Delete / Backspace removed it, Cmd+V pasted a preset ... each with its own undo step, under ANY dialog).
   _dlgKeyGuard sits on WINDOW in the capture phase, so it runs before every document-level key listener of the page.
   The dialog's own keys: Tab / Shift+Tab walk its boxes and buttons and never leave it, Space acts on the box or button
   it is on, Enter and Escape travel on untouched (_dlgKey and the Escape rules answer them). Every other key stops here.
   16kt-sic-fix: the same stand-down while Quick Setup / Edit Show Info (#qs-modal, _qsUp) is showing: typing in its boxes,
   Tab, Enter (its primary button) and Escape (close) are the window's own keys; with the cursor inside the window the
   scroll keys scroll the window. Before, Backspace / Cmd+D / Cmd+Shift+N / Cmd+S / Cmd+Z acted on the show behind it.
   Only keys whose default would act on the page behind are default-prevented; browser and system keys keep working.
   A text box inside a dialog is never touched (typing, and the box's own key listeners, work as anywhere).
   The Space key-up is held back when its key-down was: the Advanced page's key-up handler calls preventDefault with a
   clip picked, which cancels the browser's "Space presses the focused button".
   An auto-repeating Enter is dropped: Enter held on a focused button (the amber Reset, the toolbar's New ...) opened
   the window and its repeats answered it before it could be read (the preset was reset, the show discarded).
   CLICKS. The 2nd / 3rd click of the multi-click that OPENED the window is not for the window: it is dropped (a
   double-click on Reset opened the window and its second click, landing on the dimmed page or on a button of the
   window, cancelled or answered it at once). _dlgOpen raises _dlgOpenGesture; the next NEW click sequence (detail 1)
   lowers it, so a double-click made inside the window counts as two clicks, as before. No timer: a tap or click on
   the window's buttons counts from the first millisecond (the phone gate taps them the moment they appear). A click
   with no pointer (Enter / Space on a button, the app's own btn.click(): detail 0) is never looked at. */
let _dlgOpenGesture=false,_dlgSpaceHeld=false;
function _bdWhat(c){
  var parts=[]; if(c.layers) parts.push(c.layers+' layer'+(c.layers>1?'s':'')); if(c.bgs) parts.push(c.bgs+' background'+(c.bgs>1?'s':''));
  return parts.join(' and ')+' in '+c.presets+' preset'+(c.presets>1?'s':'');
}
function _bdNoBlendAlert(names){ showAlert({variant:'warning', title:_BD_NO_BLEND, message:'A backdrop takes no video, so it never blends: '+names.join(', ')+'. Nothing was changed.'}); }
/* (C) true = refused: the alert is up and the box (if one is given) reads the old name again */
function _kzOutRenameBlocked(self,newName,inputEl,oldName){
  if(!_kzOutNameWho(self,newName)) return false;
  if(inputEl){ var o=(oldName!=null)?String(oldName):String(self.name||''); inputEl.value=o; if(inputEl.dataset) inputEl.dataset.sysOldName=o; }
  return _kzOutNameRefused(self,newName);
}
function _kzOneScreenAlert(){ if(typeof showAlert==='function') showAlert({variant:'warning',title:'Cannot make it a backdrop',message:_KZ_ONE_SCREEN+'. This is the only screen left: keep or add another screen first.'}); }
/* (O) the question, said plainly: list = [{s, c: its content, nm: the name it gets, L, H: its size in inches}] */
function _bdAskText(list){
  var nmOf=function(x){ return x.s.name||'Destination'; };
  var size=function(x){ return (x.L>0&&x.H>0)?' ('+_bdFtIn(x.L)+' × '+_bdFtIn(x.H)+')':''; };
  var named=function(x){ return (x.nm&&x.nm!==x.s.name)?'renamed '+x.nm:'named '+(x.nm||x.s.name||'BACKDROP'); };
  if(list.length===1){
    var x=list[0], out=['"'+nmOf(x)+'" becomes a backdrop: a set piece shown only in the Video Presets.',
      'It is '+named(x)+' and sized in feet'+size(x)+'.',
      'It leaves the I/O Patch and Wire, with what fed it there (its cables, a converter that fed only it, its switcher output).'];
    if(x.c&&x.c.presets) out.push('Its '+_bdWhat(x.c)+' will be removed.');
    out.push('Undo brings it back.');
    return out.join('\n');
  }
  return 'These destinations become backdrops: set pieces shown only in the Video Presets, sized in feet.\n'
    +list.map(function(x){ return '"'+nmOf(x)+'" is '+named(x)+size(x)+(x.c&&x.c.presets?'; its '+_bdWhat(x.c)+' will be removed':''); }).join('\n')
    +'\nThey leave the I/O Patch and Wire, with what fed them there.\nUndo brings them back.';
}
function _ovlDlgUp(){ const o=document.getElementById('dlg-overlay'); return !!(o&&o.classList.contains('show')); }
function _ovlBlockUp(){ if(!_ovlDlgUp()) return false; const h=document.querySelector('#dlg-box h3'); return !!(h&&h.textContent===_OVL_BLOCK_TITLE); }
function _ovlEnd(tok){
  if(!tok||tok.done) return;
  if(_ovlBlockUp()){   /* a burst (a held key) while the "can't overlap" alert is already on screen: put this one back too, ONE alert, never a pile */
    tok.done=true; let again=[]; try{ again=_ovlNew(tok); }catch(e){ again=[]; }
    if(again.length) _ovlRevert(tok);
    return;
  }
  if(_ovlDlgUp()){   /* the action raised its own question (Keep your layout?): test once its answer has moved things */
    const ov=document.getElementById('dlg-overlay');
    const mo=new MutationObserver(function(){ if(ov.classList.contains('show')) return; mo.disconnect(); setTimeout(function(){ _ovlEnd(tok); },0); });
    mo.observe(ov,{attributes:true,attributeFilter:['class']});
    return;
  }
  tok.done=true;
  let fresh=[]; try{ fresh=_ovlNew(tok); }catch(e){ fresh=[]; }
  if(!fresh.length) return;
  const nameOf=function(id){ const s=screens.find(function(x){ return x.id===id; }); return s?(s.name||id):id; };
  const names=[], codes=[];
  fresh.forEach(function(f){ const t=nameOf(f.a)+' ↔ '+nameOf(f.b); if(names.indexOf(t)<0) names.push(t); if(f.code&&codes.indexOf(f.code)<0) codes.push(f.code); });
  const where=(presets.length>1&&codes.length)?(' ('+codes.slice(0,4).join(', ')+(codes.length>4?', …':'')+')'):'';
  if(fresh.some(function(f){ return _bdIsId(f.a)||_bdIsId(f.b); })){ _ovlRevert(tok); _bdNoBlendAlert(names); return; }   /* 16kx-backdrop: never a blend */
  const _ovlBody=document.body.classList;
  if(_ovlBody.contains('adv-hide-blend')&&!_ovlBody.contains('adv-free-position')){   /* Blend Zones OFF and Free Position OFF: a blend is not on offer, so nothing to ask */
    _ovlRevert(tok);
    showAlert({variant:'warning', title:_OVL_BLOCK_TITLE,
      message:(names.length===1?'That would put one destination on top of another: ':'That would put destinations on top of each other: ')+names.join(', ')+where+'. Nothing was changed. '+'To blend them on purpose, turn on Blend Zones in Modifiers.'});
    return;
  }
  /* the answer belongs to the action that raised the question: the undo safety net must not record the Cancel as a step of its own */
  try{ if(typeof _lbUN!=='undefined'&&_lbUN) _lbUN.last={covered:true,asked:true}; }catch(e){}
  showConfirm({
    title:'Create Blend Zone?',
    message:(names.length===1?'This will create a new blend zone: ':'This will create new blend zones: ')+names.join(', ')+where+'. Add to blend? Cancel puts everything back where it was.',
    confirmLabel:'Add to blend',
    cancelLabel:'Cancel',
    onConfirm:function(){ if(_undoStack.length<=tok.n&&_undoStack[_undoStack.length-1]!==tok.snap) pushUndoFrom(tok.snap);   /* an action that recorded no step of its own still undoes in one */
      scheduleRender(); },
    onCancel:function(){ _ovlRevert(tok); }
  });
}
function _cbDlgUp(){ const o=document.getElementById('dlg-overlay'); return !!(o&&o.classList.contains('show')); }

// round 3 (Omar, 2026-09-21): a click ANYWHERE outside a floating panel closes it. The closer below never hears a click on a
// destination, a layer chip, an AUX box or a table row (their handlers stop the event) and it had no rule at all
// for the AUX panel. This one listens in the capture phase, so it runs first and nothing can swallow the click.
// Left alone: a press that began inside a popup (slider / header drag), anything that belongs to a panel (.pm
// popups, the colour picker, dropdown lists, the dialog, the content picker), the table openers (the chevron is a
// toggle and closes its own panel) and the phone's inline panels.
function _lbClickIsInsidePopup(t){
  return !!(t&&t.closest&&t.closest('.pm,#layer-panel,#screen-panel,#dsm-panel,#color-pop,.sys-dd,#dlg-overlay,#picker,#ov,#custom-modal,.home-field-chev,.layer-dot'));
}
function _lbCloseFloatingPanels(){
  if(document.getElementById('screen-panel')&&typeof closeScreenPanel==='function') closeScreenPanel();
  if(document.getElementById('layer-panel')&&typeof closeLayerPanel==='function') closeLayerPanel();
  const dp=document.getElementById('dsm-panel');
  if(dp){ dp.remove(); if(typeof _homeClearOpen==='function') _homeClearOpen(); }
}

// ── Popup fit (2026-09-13, 16fp) ────────────────────────────────────────────
// Omar: "the panel sometimes gets lost behind the screen and I can't access
// the full panel." Three causes, one helper: #toolbar is z-index 700 (above
// the 600 popups) so anything above its bottom edge is buried; max-height was
// a flat 90vh measured from wherever the popup sat, so the bottom ran off the
// window; and the header scrolled away inside a tall panel (now sticky, CSS).
// _pmFit keeps a fixed popup inside [safeTop, innerHeight-8] and caps its
// height to the room it has, so the inner scroll always reaches the last row.
function _pmFit(pop){
  if(!pop||!pop.isConnected) return;
  const safeTop=(typeof _topbarSafeTop==='function')?_topbarSafeTop():8;
  const vh=window.innerHeight, vw=window.innerWidth;
  pop.style.overflowY='auto';
  pop.style.maxHeight=Math.max(160, vh-safeTop-8)+'px';
  const h=pop.offsetHeight, w=pop.offsetWidth;
  let top=parseFloat(pop.style.top); if(isNaN(top)) top=safeTop;
  let left=parseFloat(pop.style.left); if(isNaN(left)) left=8;
  if(top+h>vh-8) top=vh-8-h;
  if(top<safeTop) top=safeTop;
  if(left+w>vw-8) left=vw-8-w;
  if(left<8) left=8;
  pop.style.top=Math.round(top)+'px'; pop.style.left=Math.round(left)+'px';
}
function _pmFitAll(){ ['layer-panel','dsm-panel','screen-panel'].forEach(id=>_pmFit(document.getElementById(id))); }

function makeDraggable(el, handle){
  handle=handle||el;
  handle.style.cursor='move';
  handle.addEventListener('mousedown',function(e){
    if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'||
       e.target.tagName==='SPAN'&&e.target.style.cursor==='pointer') return;
    e.preventDefault();
    const r=el.getBoundingClientRect();
    const ox=e.clientX-r.left, oy=e.clientY-r.top;
    const sx=e.clientX, sy=e.clientY; let moved=false;
    function mv(e){
      if(Math.abs(e.clientX-sx)>3||Math.abs(e.clientY-sy)>3) moved=true;
      // 16fp: never above the toolbar (z-index 700 would bury the handle) and never off the bottom.
      const safeTop=(typeof _topbarSafeTop==='function')?_topbarSafeTop():0;
      el.style.left=Math.max(0,Math.min(window.innerWidth-el.offsetWidth,e.clientX-ox))+'px';
      el.style.top=Math.max(safeTop,Math.min(window.innerHeight-el.offsetHeight,e.clientY-oy))+'px';
    }
    function up(){
      window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);
      // 16fp: a drag that ends with the pointer outside the panel (the panel
      // stops at the clamp, the pointer keeps going) fires a document click
      // that the outside-click closers read as "close me". Swallow that one.
      if(moved){
        const eat=function(ev){ ev.stopPropagation(); ev.preventDefault(); window.removeEventListener('click',eat,true); };
        window.addEventListener('click',eat,true);
        setTimeout(()=>window.removeEventListener('click',eat,true),0);
      }
    }
    window.addEventListener('mousemove',mv);
    window.addEventListener('mouseup',up);
  });
}
/* the window: o = { name, newWhat, otherWhat, suggest, go(newGets, otherName) } */
function _lbClashAsk(o){
  const old=document.getElementById('lb-clash-overlay'); if(old) old.remove();
  const e=function(v){ return _esc(String(v==null?'':v)); };
  const ov=document.createElement('div'); ov.className='sys-modal-overlay'; ov.id='lb-clash-overlay';
  ov.innerHTML='<div class="sys-modal" style="max-width:480px"><div class="sys-modal-header"><h3><span class="strip"></span>Name in use</h3></div>'
    +'<div class="sys-modal-body"><p class="muted">“'+e(o.name)+'” is already the name of '+e(o.otherWhat)+'. Which one gets “'+e(o.name)+'”?</p>'
    +'<label class="lb-clash-opt"><input type="radio" name="lb-clash" value="new" checked> '+e(o.newWhat)+'</label>'
    +'<label class="lb-clash-opt"><input type="radio" name="lb-clash" value="old"> '+e(o.otherWhat.charAt(0).toUpperCase()+o.otherWhat.slice(1))+'</label>'
    +'<label class="lb-clash-name">The other one is named <input id="lb-clash-name" type="text" maxlength="40" value="'+e(o.suggest)+'"></label>'
    +'<div class="lb-clash-note" id="lb-clash-note" role="status" aria-live="polite"></div></div>'
    +'<div class="sys-modal-footer"><button class="sys-modal-btn" id="lb-clash-cancel">Cancel</button><button class="sys-modal-btn primary" id="lb-clash-go">OK</button></div></div>';
  document.body.appendChild(ov);
  const close=function(){ document.removeEventListener('keydown',esc,true); ov.remove(); };
  const esc=function(ev){ if(ev.key==='Escape'&&document.getElementById('lb-clash-overlay')===ov){ ev.preventDefault(); ev.stopPropagation(); close(); } };
  const ok=function(){
    const box=ov.querySelector('#lb-clash-name'), v=String(box.value||'').trim(), newGets=!!ov.querySelector('input[name="lb-clash"][value="new"]').checked;
    const note=ov.querySelector('#lb-clash-note'); const t=_kzOutTaken(null);
    if(!v||_kzLow(v)===_kzLow(o.name)||t[_kzLow(v)]){ note.textContent=v?('“'+v+'” is in use too. Pick another name.'):'Type a name for the other one.'; try{ box.focus(); box.select(); }catch(err){} return; }
    close(); o.go(newGets,v);
  };
  ov.querySelector('#lb-clash-cancel').addEventListener('click',close);
  ov.querySelector('#lb-clash-go').addEventListener('click',ok);
  ov.querySelector('#lb-clash-name').addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); ok(); } });
  ov.addEventListener('click',function(ev){ if(ev.target===ov) close(); });
  document.addEventListener('keydown',esc,true);
  setTimeout(function(){ const b=ov.querySelector('#lb-clash-go'); if(b&&ov.isConnected) try{ b.focus(); }catch(err){} },30);
}
/* ── 16ls-delsize (Omar: "when i click the everywhere option. size of the box changes size that should not happen"; 2026-10-19
   about a preset's Reset window: "yes i want it steady and i did mention that"): a window with tick boxes keeps one size (the two
   delete windows, _lbDelAsk's and an I/O-only output's, and a preset's Reset): when it opens, the note under the ticks is given
   the room of its longest wording (every combination of the ticks is measured once, the window's own ticks put back) ── */
function _lbsNoteRoom(box,opts,kids,note){
  if(typeof opts.checksState!=='function'||!kids.length||kids.length>6||!note.isConnected||!note.offsetParent) return;
  const was=kids.map(function(k){ return k.checked; }), say=function(){ let st=null; try{ st=opts.checksState(_dlgTicksRead(box)); }catch(e){ st=null; } note.textContent=(st&&st.note)||''; };
  let h=0;
  note.style.boxSizing='border-box';
  try{ for(let m=0;m<(1<<kids.length);m++){ kids.forEach(function(k,i){ k.checked=!!(m&(1<<i)); }); say(); h=Math.max(h,note.offsetHeight); } }
  finally{ kids.forEach(function(k,i){ k.checked=was[i]; }); say(); }
  if(h>0) note.style.minHeight=h+'px';
}

// ── Custom Resolution modal ──
// kind/id are used by the default save path (writes back to sources[]
// / screens[] / dsms[] via _sysSetMeta). Optional opts.onSave(value)
// overrides the save path so callers like Wire Mode can write into
// their own data model. opts.title overrides the modal title.
function _sysOpenCustomResModal(kind,id,initialRes,opts){
  opts = opts || {};
  _sysCloseMenu();
  const parts=initialRes?initialRes.split('x').map(n=>parseInt(n)||0):[1920,1080];
  const html=
    '<div class="sys-modal-overlay" id="sys-cf-overlay">'
    +'<div class="sys-modal">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>Custom Resolution</h3>'
      +'<div class="hdr-meta">'
        +'<span class="beta-pill">Beta</span>'
        +'<button class="sys-modal-close" onclick="_sysCloseCustomResModal()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
      +'</div>'
    +'</div>'
    +'<div class="sys-modal-body">'
      +'<p class="muted">Set width, height, and refresh rate. The calculator shows required bandwidth and which connectors can carry it.</p>'
      +'<div class="sys-res-form">'
        +'<div class="sys-form-field"><label>Width (px)</label><input type="number" id="sys-cf-w" value="'+parts[0]+'" min="1" step="1"></div>'
        +'<div class="x-sep">×</div>'
        +'<div class="sys-form-field"><label>Height (px)</label><input type="number" id="sys-cf-h" value="'+parts[1]+'" min="1" step="1"></div>'
        +'<div class="sys-form-field"><label>Refresh (Hz)</label>'
          +'<select id="sys-cf-hz">'
            +'<option value="23.976">23.976 Hz</option>'
            +'<option value="24">24 Hz</option>'
            +'<option value="25">25 Hz</option>'
            +'<option value="29.97">29.97 Hz</option>'
            +'<option value="30">30 Hz</option>'
            +'<option value="50">50 Hz</option>'
            +'<option value="59.94">59.94 Hz</option>'
            +'<option value="60" selected>60 Hz</option>'
            +'<option value="120">120 Hz</option>'
          +'</select>'
        +'</div>'
      +'</div>'
      +'<div id="sys-cf-hint" role="alert" style="display:none;margin:-8px 0 14px;font-size:11px;font-weight:600;color:var(--n-red)"></div>'
      +'<div class="sys-calc-tabs" id="sys-cf-tabs">'
        +'<button class="sys-calc-tab active" data-depth="8">8-bit</button>'
        +'<button class="sys-calc-tab" data-depth="10">10-bit</button>'
        +'<button class="sys-calc-tab" data-depth="12">12-bit</button>'
      +'</div>'
      +'<div class="sys-calc-panel">'
        +'<h4>Bandwidth, <span id="sys-cf-depth-label">8-bit</span></h4>'
        +'<div class="sys-calc-rows">'
          +'<div class="sys-calc-row"><span class="calc-label">Total pixels</span><span class="calc-value" id="sys-cv-pixels">—</span></div>'
          +'<div class="sys-calc-row"><span class="calc-label">Pixel rate</span><span class="calc-value" id="sys-cv-rate">—</span></div>'
          +'<div class="sys-calc-row"><span class="calc-label">4:4:4 (RGB / full)</span><span class="calc-value highlight" id="sys-cv-bw444">—</span></div>'
          +'<div class="sys-calc-row"><span class="calc-label">4:2:0 (half chroma)</span><span class="calc-value" id="sys-cv-bw420">—</span></div>'
        +'</div>'
      +'</div>'
      +'<div class="sys-compat-panel">'
        +'<h4>Connector Compatibility (<span id="sys-cf-compat-depth">8-bit</span> 4:4:4)</h4>'
        +'<div class="sys-compat-grid" id="sys-cf-compat-grid"></div>'
      +'</div>'
    +'</div>'
    +'<div class="sys-modal-footer">'
      +'<div class="left-text">Cable bandwidths are nominal, real-world figures depend on signaling and cabling.</div>'
      +'<button class="sys-modal-btn" onclick="_sysCloseCustomResModal()">Cancel</button>'
      +'<button class="sys-modal-btn primary" id="sys-cf-save">Save</button>'
    +'</div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  document.getElementById('sys-cf-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-cf-overlay') _sysCloseCustomResModal();
  });
  document.addEventListener('keydown',_sysCfEscClose);
  var BPP={"8":{full:24,half:12},"10":{full:30,half:15},"12":{full:36,half:18}};
  var activeDepth='8';
  function recalc(){
    var w=parseInt(document.getElementById('sys-cf-w').value)||0;
    var h=parseInt(document.getElementById('sys-cf-h').value)||0;
    var hz=parseFloat(document.getElementById('sys-cf-hz').value)||60;
    _sysCfGate(w,h);   /* three-fixes (io Q10) */
    var pixels=w*h;
    var pixRate=pixels*hz;
    var bppFull=BPP[activeDepth].full;
    var bppHalf=BPP[activeDepth].half;
    var bw444=_sysBwGbps(w,h,hz,bppFull);
    var bw420=_sysBwGbps(w,h,hz,bppHalf);
    document.getElementById('sys-cv-pixels').textContent=pixels.toLocaleString();
    document.getElementById('sys-cv-rate').textContent=(pixRate/1e6).toFixed(2)+' MHz';
    document.getElementById('sys-cv-bw444').textContent=bw444.toFixed(2)+' Gbps';
    document.getElementById('sys-cv-bw420').textContent=bw420.toFixed(2)+' Gbps';
    document.getElementById('sys-cf-depth-label').textContent=activeDepth+'-bit';
    document.getElementById('sys-cf-compat-depth').textContent=activeDepth+'-bit';
    var families=["HDMI 1.4","HDMI 2.0","HDMI 2.1","DP","DisplayPort","DVI","3G-SDI","6G-SDI","12G-SDI","NDI","ST-2110","Fiber"];
    var grid=document.getElementById('sys-cf-compat-grid');
    grid.innerHTML=families.map(function(f){
      var cap=_SYS_CONN_BW[f];
      var cls='ok';
      if(cap===Infinity) cls='ok';
      else if(bw444>cap) cls='over';
      else if(bw444>cap*0.85) cls='tight';
      var label=(f==='DP')?'DP 1.2':(f==='DisplayPort'?'DP 1.4':f);
      return '<div class="sys-compat-item '+cls+'"><span class="dot"></span>'+label+'</div>';
    }).join('');
  }
  document.getElementById('sys-cf-w').addEventListener('input',recalc);
  document.getElementById('sys-cf-h').addEventListener('input',recalc);
  document.getElementById('sys-cf-hz').addEventListener('change',recalc);
  document.querySelectorAll('.sys-calc-tab').forEach(function(t){
    t.addEventListener('click',function(){
      document.querySelectorAll('.sys-calc-tab').forEach(function(x){x.classList.remove('active');});
      t.classList.add('active');
      activeDepth=t.dataset.depth;
      recalc();
    });
  });
  recalc();
  document.getElementById('sys-cf-save').onclick=function(){
    var w=parseInt(document.getElementById('sys-cf-w').value)||0;
    var h=parseInt(document.getElementById('sys-cf-h').value)||0;
    if(!_sysCfGate(w,h)) return;   /* three-fixes (io Q10): the window says why, Save is disabled */
    var val=w+'x'+h;
    if(typeof opts.onSave==='function'){
      // Caller-provided save path (e.g. Wire Mode → sources[]).
      try { opts.onSave(val); } catch(e) { console.error('Custom-resolution save failed:', e); }
      _sysCloseCustomResModal();
    } else {
      _sysWithUndo(function(){ _sysSetMeta(kind,id,'resolution',val); });
      _sysCloseCustomResModal();
      _sysRender();
    }
  };
}
/* three-fixes (io Q10): Save waits while Width or Height is blank or 0; the reason is said inside the window, the bad box is
   outlined, and no browser alert is used. Returns true when both are 1 px or more. */
function _sysCfGate(w,h){
  const bad=[]; if(!(w>=1)) bad.push('width'); if(!(h>=1)) bad.push('height');
  const hint=document.getElementById('sys-cf-hint'), save=document.getElementById('sys-cf-save');
  if(hint){ hint.textContent=bad.length?('Type a '+bad.join(' and a ')+' of 1 px or more to save.'):''; hint.style.display=bad.length?'':'none'; }
  if(save) save.disabled=bad.length>0;
  [['sys-cf-w',!(w>=1)],['sys-cf-h',!(h>=1)]].forEach(function(p){ const el=document.getElementById(p[0]); if(!el) return; el.style.borderColor=p[1]?'var(--n-red)':''; if(p[1]) el.setAttribute('aria-invalid','true'); else el.removeAttribute('aria-invalid'); });
  return bad.length===0;
}
function _sysCloseCustomResModal(){
  var o=document.getElementById('sys-cf-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysCfEscClose);
}
function _sysCfEscClose(e){if(e.key==='Escape') _sysCloseCustomResModal();}

// ── Custom confirm modal ───────────────────────────────────────────────
function _sysConfirmModal(opts){
  opts=opts||{};
  if(document.getElementById('sys-confirm-overlay')) return;   /* 16ln-modalkeys: a second press never stacks a second question (its buttons answered the first one's callbacks) */
  const title=opts.title||'Confirm';
  const bodyHtml=opts.bodyHtml||'';
  const confirmLabel=opts.confirmLabel||'OK';
  const cancelLabel=opts.cancelLabel||'Cancel';
  const destructive=!!opts.destructive;
  const onConfirm=opts.onConfirm||function(){};
  const onCancel=opts.onCancel||function(){};
  const btnCls=destructive?'sys-modal-btn danger-solid':'sys-modal-btn primary';
  const html=
    '<div class="sys-modal-overlay" id="sys-confirm-overlay">'
    +'<div class="sys-modal" style="max-width:480px">'
    +'<div class="sys-modal-header">'
      +'<h3><span class="strip"></span>'+_esc(title)+'</h3>'
      +'<button class="sys-modal-close" onclick="_sysCloseConfirmModal(false)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>'
    +'</div>'
    +'<div class="sys-modal-body"><p class="confirm-msg">'+bodyHtml+'</p></div>'
    +'<div class="sys-modal-footer">'
      +'<button class="sys-modal-btn" onclick="_sysCloseConfirmModal(false)">'+_esc(cancelLabel)+'</button>'
      +'<button class="'+btnCls+'" id="sys-confirm-go">'+_esc(confirmLabel)+'</button>'
    +'</div>'
    +'</div>'
    +'</div>';
  const root=document.createElement('div');
  root.innerHTML=html;
  document.body.appendChild(root.firstChild);
  window._sysConfirmPending={onConfirm:onConfirm,onCancel:onCancel};
  document.getElementById('sys-confirm-overlay').addEventListener('click',function(e){
    if(e.target.id==='sys-confirm-overlay') _sysCloseConfirmModal(false);
  });
  document.getElementById('sys-confirm-go').onclick=function(){_sysCloseConfirmModal(true);};
  document.addEventListener('keydown',_sysConfirmEsc);
}
function _sysCloseConfirmModal(confirmed){
  const o=document.getElementById('sys-confirm-overlay');
  if(o) o.remove();
  document.removeEventListener('keydown',_sysConfirmEsc);
  const pending=window._sysConfirmPending;
  window._sysConfirmPending=null;
  if(pending){
    try{
      if(confirmed) _sysWithUndo(pending.onConfirm); else pending.onCancel();
    }catch(e){console.warn('sys confirm callback failed',e);}
  }
}
function _sysConfirmEsc(e){if(e.key==='Escape') _sysCloseConfirmModal(false);}

// Small ask-modal (sys-modal family) with a "don't ask again this session"
// checkbox. sessionKey: sessionStorage flag that suppresses the prompt for
// the rest of the browser session (null = always show). The checkbox is
// honoured on EVERY way out (yes / no / X / outside / Escape).
function _wireAskModal(o){
  // 16ej: "don't ask again" remembers the ANSWER, not just the silence —
  // 'yes' auto-applies the action (only for prompts that opt in via
  // autoConfirmOnSkip, e.g. output labels); 'no' or the legacy '1' skips.
  // Before this, ticking the box once locked port labels out for the whole
  // tab session (sessionStorage survives reloads) with no other way in.
  try{
    if(o.sessionKey){
      let _v = sessionStorage.getItem(o.sessionKey);
      // 16es: a flag written before 16ej ('1') can't tell us the answer — drop it
      // and ASK. (Omar's tab still carried one, so the 3rd-dot prompt stayed silent.)
      if(_v && _v !== 'yes' && _v !== 'no'){ try{ sessionStorage.removeItem(o.sessionKey); }catch(e){} _v = null; }
      if(_v === 'yes' && o.autoConfirmOnSkip){ if(typeof o.onConfirm === 'function') o.onConfirm(); return; }
      if(_v === 'no') return;
    }
  }catch(e){}
  var ex = document.getElementById('wire-ask-overlay'); if(ex) ex.remove();
  var wrap = document.createElement('div');
  wrap.id = 'wire-ask-overlay'; wrap.className = 'sys-modal-overlay';
  wrap.innerHTML = '<div class="sys-modal" style="max-width:420px">'
    + '<div class="sys-modal-header"><h3><span class="strip"></span>' + _esc(o.title || '') + '</h3>'
    + '<button class="sys-modal-close" id="wire-ask-x"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>'
    + '<div class="sys-modal-body"><div style="font-size:12px;line-height:1.55;color:var(--text)">' + _esc(o.message || '') + '</div>'
    + (o.sessionKey ? '<label style="display:flex;align-items:center;gap:7px;margin-top:12px;font-size:10px;color:var(--text3);cursor:pointer"><input id="wire-ask-skip" type="checkbox" style="accent-color:#ff8a3d">' + _esc(o.checkLabel || 'Don\u2019t ask again this session') + '</label>' : '')
    + '</div>'
    + '<div class="sys-modal-footer"><button class="sys-modal-btn" id="wire-ask-no">' + _esc(o.cancelLabel || 'No thanks') + '</button>'
    + '<button class="sys-modal-btn primary" id="wire-ask-yes">' + _esc(o.confirmLabel || 'Yes') + '</button></div></div>';
  document.body.appendChild(wrap);
  function saveSkip(ans){ try{ var c = document.getElementById('wire-ask-skip'); if(c && c.checked && o.sessionKey) sessionStorage.setItem(o.sessionKey, ans === 'yes' ? 'yes' : 'no'); }catch(e){} }
  function close(ans){ saveSkip(ans); var w = document.getElementById('wire-ask-overlay'); if(w) w.remove(); document.removeEventListener('keydown', esc2, true); }
  function esc2(e){ if(e.key === 'Escape'){ e.stopPropagation(); close('no'); } }
  document.getElementById('wire-ask-x').onclick = function(){ close('no'); };
  document.getElementById('wire-ask-no').onclick = function(){ close('no'); if(typeof o.onCancel === 'function') o.onCancel(); };
  document.getElementById('wire-ask-yes').onclick = function(){ close('yes'); if(typeof o.onConfirm === 'function') o.onConfirm(); };
  wrap.addEventListener('click', function(e){ if(e.target === wrap) close('no'); });
  document.addEventListener('keydown', esc2, true);
}
function _lbUNDlg(){ var o=document.getElementById('dlg-overlay'); return !!((o&&o.classList.contains('show'))||document.getElementById('sys-confirm-overlay')); }
/* 16kp merge: the shell's _lbShellSaveKey owns Cmd / Ctrl + S inside a field (it stands down while Quick Setup, Add Destination or a dialog is open); registering this second listener as well saved the show twice */
/* the browser draft must not be overwritten while the Restore Draft question is still unanswered (a second reload used to wipe it) */
function _lbDraftPromptOpen(){
  if(!window._lbDraftPending) return false;
  const ov=document.getElementById('dlg-overlay'), h=ov&&ov.querySelector('h3');
  if(ov && ov.classList.contains('show') && h && /restore draft/i.test(h.textContent||'')) return true;
  window._lbDraftPending=false; return false;
}
function _dlgCancel(){
  const cb=_dlgOnCancel; _dlgClose();
  if(cb) cb();
}
function _dlgClose(){
  const ov=document.getElementById('dlg-overlay');
  if(ov){ov.classList.remove('show');ov.style.display='none';}
  _dlgOnCancel=null;
  document.removeEventListener('keydown',_dlgKey,true);
}
/* ── 16ks preset-reset: an optional block of tick boxes in the ONE dialog ─────────────────────────────────────────────
   opts.checks=[{key,label,hint,all,checked}]: the entry with all:true is the master of the others (un-tick a child and
   the master un-ticks, re-tick the last child and it ticks again, the master ticks / un-ticks every child).
   opts.checksState(ticks) may return {ok:false,note:'...'} to grey the confirm button and say why. With no child ticked
   the confirm button is greyed. onConfirm receives the ticks ({key:true|false}). A dialog without opts.checks is
   untouched: every helper returns at once. */
function _dlgTicksHTML(opts){
  const list=(opts&&Array.isArray(opts.checks))?opts.checks:null; if(!list||!list.length) return '';
  const e=function(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); };
  return '<div class="dlg-ticks" role="group" aria-label="Options">'+list.map(function(c){
    const k=e(c.key);
    return '<label class="dlg-tick'+(c.all?'':' dlg-tick-sub')+'"><input type="checkbox" id="dlg-tick-'+k+'" name="dlg-tick-'+k+'" data-tick="'+k+'"'+(c.all?' data-tick-all="1"':'')+(c.checked===false?'':' checked')+(c.hint?' aria-describedby="dlg-tick-hint-'+k+'"':'')+'>'
      +'<span class="dlg-tick-txt"><b>'+e(c.label)+'</b>'+(c.hint?'<i id="dlg-tick-hint-'+k+'">'+e(c.hint)+'</i>':'')+'</span></label>';
  }).join('')+'</div><div class="dlg-tick-note" id="dlg-tick-note" role="status" aria-live="polite"></div>';
}
function _dlgTicksRead(box){
  const boxes=box?box.querySelectorAll('.dlg-ticks input[data-tick]'):[]; if(!boxes.length) return null;
  const t={}; boxes.forEach(function(b){ t[b.dataset.tick]=!!b.checked; }); return t;
}
function _dlgTicksWire(box,opts,btn){
  const wrap=box.querySelector('.dlg-ticks'); if(!wrap||!btn) return;
  const all=wrap.querySelector('input[data-tick-all]');
  const kids=[].slice.call(wrap.querySelectorAll('input[data-tick]:not([data-tick-all])'));
  const note=box.querySelector('.dlg-tick-note');
  const sync=function(){
    if(all) all.checked=kids.length>0&&kids.every(function(k){ return k.checked; });
    let st=null; if(typeof opts.checksState==='function'){ try{ st=opts.checksState(_dlgTicksRead(box)); }catch(err){ st=null; } }
    btn.disabled=!kids.some(function(k){ return k.checked; })||!!(st&&st.ok===false);
    if(note) note.textContent=(st&&st.note)||'';
  };
  wrap.addEventListener('change',function(ev){
    const t=ev.target; if(!t||!t.dataset||!t.dataset.tick) return;
    if(all&&t===all) kids.forEach(function(k){ k.checked=all.checked; });
    if(typeof opts.checksTie==='function'){ try{ opts.checksTie(t.dataset.tick,!!t.checked,function(key,on){ const k=kids.find(function(x){ return x.dataset.tick===key; }); if(k) k.checked=!!on; }); }catch(err){ console.error('[dlg] checksTie',err); } }   /* 16lo-delwin */
    sync();
  });
  sync();
  if(note) requestAnimationFrame(function(){ _lbsNoteRoom(box,opts,kids,note); });   /* 16ls-delsize: measured once it shows */
}
function _dlgUp(){ const o=document.getElementById('dlg-overlay'); return !!(o&&o.classList.contains('show')); }
function _qsUp(){ const m=document.getElementById('qs-modal'); return !!(m&&getComputedStyle(m).display!=='none'); }   /* 16kt-sic-fix (1): Quick Setup / Edit Show Info is a modal window for the keyboard too */
function _qsOnTop(t){ try{ const r=t.getBoundingClientRect(); if(!r.width&&!r.height) return false; const x=Math.min(innerWidth-1,Math.max(0,r.left+Math.min(6,r.width/2))), y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)); const e=document.elementFromPoint(x,y); return !!e&&(e===t||t.contains(e)); }catch(err){ return false; } }   /* 16kt-sic-fix: the focused control is visibly on top, so it belongs to a window floating ABOVE Quick Setup, not to the page behind it */
function _dlgIsTextBox(t){
  if(!t||t.nodeType!==1) return false;
  if(t.isContentEditable||t.tagName==='TEXTAREA'||t.tagName==='SELECT') return true;
  return t.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|reset|range|color|file|image)$/i.test(t.type||'');
}
function _dlgKeyGuard(e){
  const k=e.key, sp=(k===' '||k==='Spacebar');
  if(e.type==='keyup'){ if(sp&&_dlgSpaceHeld){ _dlgSpaceHeld=false; e.stopPropagation(); } return; }
  const dlg=_dlgUp(), _sm=(!dlg&&!_qsUp())?_sysModalTop():null; if(!dlg&&!_qsUp()&&!_sm) return;   /* 16kt-sic-fix (1): the dialog first, else Quick Setup / Edit Show Info; 16ln-modalkeys: else an older window (.sys-modal-overlay) */
  const box=_sm||document.getElementById(dlg?'dlg-box':'qs-modal'); if(!box) return;
  if((k==='Enter'||sp)&&e.repeat){ e.preventDefault(); e.stopPropagation(); return; }   /* 16ks-merge */ /* a HELD Enter or Space is the press that opened the window (or the Advanced pan hand), never its answer */
  if(_sm&&(k==='Enter'||sp)&&!(e.target&&e.target.nodeType===1&&_sm.contains(e.target))){ e.preventDefault(); e.stopPropagation(); _sysModalFocus(_sm); return; }   /* 16ln-modalkeys: Enter or Space from the page behind never presses again what opened the window: the window gets the focus */
  if(k==='Escape'||k==='Enter'||k==='Shift'||k==='Control'||k==='Alt'||k==='Meta') return;
  const t=e.target, inBox=!!(t&&t.nodeType===1&&box.contains(t));
  if(!_sm&&!dlg&&!inBox&&t&&t.nodeType===1&&t!==document.body&&_qsOnTop(t)){ if(_dlgIsTextBox(t)) return; e.stopPropagation(); return; }   /* 16kt-merge2: typing in that window's boxes is its own; every other key stops here, so no page shortcut runs behind it */   /* 16kt-sic-fix (1): the cursor sits in a window ABOVE Quick Setup (the custom resolution box, a list): that window keeps its keys, Tab included; anything the overlay covers is behind */
  if(inBox&&k!=='Tab'&&_dlgIsTextBox(t)) return;
  e.stopPropagation();
  if(k==='Tab'){
    e.preventDefault();
    const f=[].slice.call(box.querySelectorAll('input,select,textarea,button,a[href],[tabindex]')).filter(function(el){ return !el.disabled&&el.tabIndex>=0&&el.getClientRects().length>0; });
    if(!f.length) return;
    let i=f.indexOf(document.activeElement);
    i=(i<0)?(e.shiftKey?f.length-1:0):((i+(e.shiftKey?-1:1)+f.length)%f.length);
    f[i].focus(); return;
  }
  if(sp){ _dlgSpaceHeld=true; if(dlg&&!(inBox&&/^(BUTTON|INPUT|A|SUMMARY)$/.test(t.tagName))) e.preventDefault(); return; }   /* 16kt-merge2 */
  const mod=e.ctrlKey||e.metaKey;
  if(!mod&&/^(Backspace|Delete)$/.test(k)) e.preventDefault();
  else if(!mod&&/^(Arrow(Left|Right|Up|Down)|PageUp|PageDown|Home|End)$/.test(k)){ if(dlg) e.preventDefault(); }   /* 16kt-merge2: in Quick Setup the key stops here and the browser scrolls the window, as it did before */   /* 16kt-sic-fix (1): with the cursor inside Quick Setup these scroll the window, not the page behind */
  else if(mod&&!e.altKey&&/^[szydn]$/i.test(k)) e.preventDefault();
}
function _dlgClickGuard(e){
  if(!(e.detail>=1)) return;
  if(e.detail===1){ _dlgOpenGesture=false; return; }   /* a new click sequence. For the click that opens a window this runs first (window, capture), then _dlgOpen raises the flag */
  if(!_dlgOpenGesture||!_dlgUp()) return;
  const ov=document.getElementById('dlg-overlay'), t=e.target;
  if(ov&&t&&t.nodeType===1&&ov.contains(t)){ e.preventDefault(); e.stopPropagation();
    const b=document.getElementById('dlg-confirm'), box=document.getElementById('dlg-box'), first=box?box.querySelector('.dlg-ticks input[data-tick]'):null;
    try{ ((b&&!b.disabled)?b:(first||b)).focus({preventScroll:true}); }catch(err){} }
}
/* 16ln-modalkeys (the full test's major 2, Omar 2026-10-17 "yes, build it"): the older windows (.sys-modal-overlay: the I/O Patch's
   questions, the Remove pickers, Backup, Rename, Custom resolution, Wire's count / ask windows) left the keyboard on the page: Enter
   pressed again the button behind (a second window whose Reset / Delete did nothing), Backspace / Cmd+Z acted on the page (a Wire
   tile was deleted behind an open question). Now the top one is modal like the one dialog (_dlgKeyGuard above): it takes the focus
   when it opens (its main button, else its box, else the window), Tab stays inside, a held Enter / Space is dropped, no other key
   reaches the page. Each window keeps answering Escape itself (_lbEscTop lists it with no closer). Desktop only. */
function _sysModalTop(){ const L=document.querySelectorAll('.sys-modal-overlay'); for(let i=L.length-1;i>=0;i--){ const o=L[i]; if(o.isConnected&&o.getClientRects().length) return o; } return null; }
function _sysModalFocus(o){
  if(!o||!o.isConnected) return;
  const a=document.activeElement; if(a&&a!==document.body&&o.contains(a)) return;   /* the window put the cursor somewhere itself */
  let f=o.querySelector('#sys-confirm-go, .sys-modal-btn.primary, .sys-modal-btn.danger-solid')||o.querySelector('.sys-modal input:not([type=hidden]):not([disabled]), .sys-modal textarea')||o.querySelector('.sys-modal-footer .sys-modal-btn')||o.querySelector('.sys-modal');
  if(!f) return;
  if(f.classList&&f.classList.contains('sys-modal')&&!f.hasAttribute('tabindex')) f.setAttribute('tabindex','-1');
  try{ f.focus({ preventScroll: true }); }catch(e){ try{ f.focus(); }catch(_e){} }
}
/* a tick-box dialog's own rule: Enter on the Cancel button cancels (everywhere else in the window Enter = the confirm
   button, as in every dialog). Tab and Space are answered for every dialog by _dlgKeyGuard above. */
function _dlgTicksKey(e){
  const box=document.getElementById('dlg-box'); if(!box||!box.querySelector('.dlg-ticks')) return false;
  const ae=document.activeElement;
  if(e.key==='Enter'&&ae&&ae.id==='dlg-cancel'){ e.preventDefault(); e.stopPropagation(); ae.click(); return true; }   /* Tab to Cancel then Enter must cancel, never run the action */
  return false;
}
function _dlgKey(e){
  if(_dlgTicksKey(e)) return;   /* 16ks preset-reset */
  if(e.key==='Escape'){
    e.preventDefault();
    // Route Escape through the Cancel button so it inherits that button's
    // scramble behavior (Restore-draft "Start fresh" scrambles; unsaved-changes
    // "Cancel" just dismisses). Falls back for alert dialogs with no Cancel.
    var ov=document.getElementById('dlg-overlay');
    var cb=ov&&ov.querySelector('#dlg-cancel');
    if(cb) cb.click(); else _dlgCancel();
  }
  else if(e.key==='Enter'){
    const ov=document.getElementById('dlg-overlay');
    const ae=document.activeElement;
    if(ae&&(ae.id==='dlg-cancel'||ae.id==='dlg-other')&&ov&&ov.contains(ae)){ e.preventDefault(); e.stopPropagation(); ae.click(); return; }   /* 16lx-entercancel (2026-12-13): Tab to Cancel, then Enter, threw the show away: in every window Enter now presses Cancel when Cancel is the lit button (the tick-box windows did, _dlgTicksKey) */
    const btn=ov&&ov.querySelector('.dlg-btn-primary');
    if(btn){e.preventDefault();btn.click();}
  }
}
function _dlgOpen(opts){
  const variant=opts.variant||'info';
  const title=opts.title||({info:'Note',warning:'Heads up',error:'Error',success:'Done',destructive:'Are you sure?'})[variant];
  const ov=document.getElementById('dlg-overlay');
  const box=document.getElementById('dlg-box');
  if(!ov||!box)return;
  box.className='dlg-box v-'+variant;
  const isConfirm=opts.isConfirm===true;
  const confirmLabel=opts.confirmLabel||(isConfirm?({destructive:'Yes, do it',warning:'Continue',info:'OK',success:'OK'})[variant]||'OK':opts.okLabel||'OK');
  const cancelLabel=opts.cancelLabel||'Cancel';
  const ico=_DLG_ICONS[variant]||'';
  box.innerHTML=
    '<div class="dlg-hdr"><div class="dlg-strip"></div>'+(ico?'<span class="dlg-icon">'+ico+'</span>':'')+'<h3>'+title+'</h3></div>'
    +'<div class="dlg-body">'+String(opts.message||'').replace(/</g,'&lt;')+'</div>'+_dlgTicksHTML(opts)
    +'<div class="dlg-foot">'
      +(isConfirm?'<button class="dlg-btn-cancel" id="dlg-cancel">'+cancelLabel+'</button>':'')
      +(opts.other?'<button class="dlg-btn-cancel" id="dlg-other">'+opts.other.label+'</button>':'')   /* 16ma-sealed: a second answer, {label, run}, between Cancel and the main button */
      +'<button class="dlg-btn-primary v-'+variant+'" id="dlg-confirm">'+confirmLabel+'</button>'
    +'</div>';
  _dlgOnCancel=opts.onCancel||null;
  const _cfBtn=box.querySelector('#dlg-confirm');
  _dlgTicksWire(box,opts,_cfBtn);   /* 16ks preset-reset: no-op without opts.checks */
  _dlgOpenGesture=true;   /* 16ks preset-reset-fix: the rest of the click sequence that opened this window is not for this window */
  _cfBtn.addEventListener('click',function(){
    var cb=opts.onConfirm;
    var go=function(){ var tk=_dlgTicksRead(box); _dlgClose(); if(cb){ if(tk) cb(tk); else cb(); } };
    // Text-scramble flourish ONLY when the caller opts in (scrambleConfirm).
    // CANCEL-SAFE: if the dialog was dismissed (Cancel / Escape / overlay click)
    // while the ~0.5s scramble ran, the button has no client rects — the action
    // must NOT fire (pre-fix, a mid-scramble Escape still wiped the show).
    var goSafe=function(){ if(_cfBtn.isConnected && _cfBtn.getClientRects().length) go(); };
    if(opts.scrambleConfirm && typeof lbScramble==='function') lbScramble(_cfBtn, goSafe); else go();
  });
  const cBtn=box.querySelector('#dlg-cancel');
  if(cBtn) cBtn.addEventListener('click',function(){
    var cancelSafe=function(){ if(cBtn.isConnected && cBtn.getClientRects().length) _dlgCancel(); };
    if(opts.scrambleCancel && typeof lbScramble==='function') lbScramble(cBtn, cancelSafe); else _dlgCancel();
  });
  if(opts.other) box.querySelector('#dlg-other').addEventListener('click',function(){ _dlgClose(); opts.other.run(); });
  ov.classList.add('show'); ov.style.display='flex';
  document.addEventListener('keydown',_dlgKey,true);
  setTimeout(()=>{const b=box.querySelector('#dlg-confirm');const t=box.querySelector('.dlg-ticks input');if(b&&b.disabled&&t)t.focus();else if(b)b.focus();},20);
}
function showAlert(opts){ _dlgOpen(Object.assign({variant:'info',isConfirm:false},opts)); }
function showConfirm(opts){ _dlgOpen(Object.assign({variant:'warning',isConfirm:true},opts)); }
// 2026-06-21 StyleSeed: text-scramble on commit/CTA buttons (a "load identifier"
// on click). Scrambles ONLY the button text node (keeps the SVG icon); the label
// goes mono during the scramble so width does not jitter; restores exact label.
function lbScramble(btn, onDone){
  function fin(){ if(typeof onDone==='function') onDone(); }
  if(!btn){ fin(); return; }
  if(btn._lbScr) return;   // already scrambling: ignore re-entry (no double-fire)
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tn=null, i;
  for(i=btn.childNodes.length-1;i>=0;i--){ if(btn.childNodes[i].nodeType===3 && btn.childNodes[i].nodeValue.trim()){ tn=btn.childNodes[i]; break; } }
  if(!tn || reduce){ fin(); return; }
  var target=tn.nodeValue, CHARS='!<>-_/[]{}=+*^?#@%&', frame=0, STEPS=16;
  btn.classList.add('lb-scrambling');
  btn._lbScr=setInterval(function(){
    var reveal=Math.floor(frame/STEPS*target.length), out='';
    for(var k=0;k<target.length;k++){ out += (target[k]===' ') ? ' ' : (k < reveal ? target[k] : CHARS[Math.floor(Math.random()*CHARS.length)]); }
    tn.nodeValue=out;
    if(frame++ >= STEPS){ clearInterval(btn._lbScr); btn._lbScr=null; tn.nodeValue=target; btn.classList.remove('lb-scrambling'); fin(); }
  },30);
}
// scramble, THEN run fn -- only if the button is still visible (cancel-safe).
function lbScrambleThen(btn, fn){
  lbScramble(btn, function(){ if(btn && btn.isConnected && btn.getClientRects().length && typeof fn==='function') fn(); });
}

/* ══ 16kt-way (owner decision 19, 2026-09-22): finding your way around the Advanced page ═════════════════════════════
   W1  a preset added while Advanced is open OPENS there (centred by fsFitScreen, exactly as clicking its card does)
       and its card is scrolled into view, instead of landing below the fold with the centre left on the old preset.
   W2  1 to 9 pick that preset while Advanced is open. Simple's rule, to the letter: no Ctrl / Cmd / Alt, nothing
       above the preset count (the key is then left alone), never with the cursor in a text box, never under an open
       window. The call sits inside the Advanced key handler's own field guard; _wayWindowUp covers the windows that
       open over Advanced but do not stop keys themselves (#dlg-overlay already does, through _dlgKeyGuard).
   W3  + Preset from Wire or I/O Patch draws a short note that fades by itself. One element, body level, so it is in
       no export (the Look Book PDF and the Excel sheets are built from the data, the Wire drawing from #wire-diagram);
       pointer-events:none so it can never block a click, and it is never focused (aria-live tells a screen reader).
   Nothing here writes show data, pushes an undo step or lights Save: switching the open preset is view state. */
function _wayWindowUp(){
  if(document.querySelector('#dlg-overlay.show')) return true;
  const m=document.getElementById('modal'); if(m&&m.classList.contains('show')) return true;
  const ids=['qs-modal','help-overlay','pdf-export-modal','wire-export-modal','validation-panel'];
  for(let i=0;i<ids.length;i++){ const el=document.getElementById(ids[i]); if(el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length) return true; }
  return false;
}
/* W3: the note. The app had no toast; this is the smallest one that fits it (the pill / mono / green of the Add
   group in the toolbar). Web Animations, as lbConfetti does, so it carries no CSS rule and no timer of its own. */
function _wayNoteClear(){   /* 16kt-note: the note belongs to the page it was raised on; leaving that page takes it with you */
  const n=document.getElementById('lb-note'); if(!n) return;
  try{ (n.getAnimations?n.getAnimations():[]).forEach(function(a){ a.cancel(); }); }catch(e){}
  if(n.parentNode) n.parentNode.removeChild(n);
}
function _wayNote(text){
  _wayNoteClear();
  const el=document.createElement('div');
  el.id='lb-note'; el.setAttribute('role','status'); el.setAttribute('aria-live','polite');
  el.textContent=text;
  el.style.cssText='position:fixed;left:50%;top:calc(var(--toolbar-h,129px) + 14px);transform:translateX(-50%);z-index:600;'   /* 16kt-note: above the Wire / I/O Patch pages (500), under Help (900), the export windows and Quick Setup (1000) and the app's dialog */
    +'pointer-events:none;user-select:none;padding:7px 16px;border:1px solid rgba(77,220,138,.45);border-radius:999px;'
    +'background:linear-gradient(180deg,#141a16 0%,#0b0d11 100%);color:var(--n-green,#4ddc8a);font-family:var(--font-mono,monospace);'
    +'font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;'
    +'box-shadow:0 10px 30px rgba(0,0,0,.6), 0 0 14px rgba(77,220,138,.18);opacity:0';
  document.body.appendChild(el);
  const done=function(){ if(el.parentNode) el.parentNode.removeChild(el); };
  if(typeof el.animate==='function'){
    const a=el.animate([{opacity:0,transform:'translate(-50%,-6px)',offset:0},{opacity:1,transform:'translate(-50%,0)',offset:.12},
      {opacity:1,transform:'translate(-50%,0)',offset:.75},{opacity:0,transform:'translate(-50%,-6px)',offset:1}],
      {duration:2400,easing:'ease-out',fill:'forwards'});
    a.onfinish=done; a.oncancel=done;
    setTimeout(done,3200);
  } else { el.style.opacity='1'; setTimeout(done,2400); }
}
