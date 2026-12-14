/* ═══ architect/video-presets/destination-panel.js ═══ Video Presets, what happens: Destination Properties, the blend window, resolution picker of a destination, approval pills ═══ */
var _BD_TYPE_HINT='Feet and inches: 12\' 6", 12 6, 150" or 12.5 (kept to the nearest inch, 3" to 500\')';   /* 16kx-r2fix */
/* 16ll-blendpop-fix (Omar 2026-10-13 "on and off should slide like the rest of the section"): _cbToggle ends with
   _refreshBlendPopup(), which rebuilt the pop-up (a new switch every flip, no slide). A flip from the switch holds that rebuild
   (_bzpHold) and brings the switch and its line up to date in place, from _cbSwitchHTML (the words stay in one place); the .lb-seg
   observer sees the sides' class change and slides the thumb. No switch after the flip (the group changed): rebuilt as before. */
var _bzpHold=false;







let _resWarnSid=null;
/* D. Copy / paste / reset of a destination's Size, Position and Rotation, between destinations and presets. */
var _spClip={size:null,pos:null,rot:null};
let selModalBg=null;
/* ── Destination Properties of a backdrop: its Length and Height in feet and its picture (the Type is not switched here) ── */
function _bdProps(e,p,s){
  var pid=p.id, sid=s.id, ppf=_pxPerFoot();
  var pop=document.createElement('div');
  pop.id='screen-panel'; pop.classList.add('pm','p-orange','lbbd-props'); pop.dataset.pid=pid; pop.dataset.sid=sid;
  pop.style.cssText='position:fixed;z-index:600;padding:16px;width:260px';
  pop.addEventListener('click',function(ev){ ev.stopPropagation(); });
  var sect=function(t,sub,col){ return '<div class="lbbd-psec" style="color:'+col+'"><span style="background:'+col+';box-shadow:0 0 4px '+col+'"></span>'+t+(sub?' <em>· '+sub+'</em>':'')+'</div>'; };
  var inp=function(id,lab,v){ return '<label class="lbbd-pbox"><span>'+lab+'</span><input id="'+id+'" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+_esc(_bdFtIn(v))+'" data-in="'+v+'" placeholder="12\' 6&quot;" title="'+_esc(_BD_TYPE_HINT)+'" onchange="_bdFmtBox(this)" onfocus="this.select()" aria-label="Backdrop '+lab.toLowerCase()+'"></label>'; };
  var imgBlock=function(){ var cur=screens.find(function(x){ return x.id===sid; })||s; return '<div class="lbbd-pimg" id="lbbd-pimg">'+(cur.bdImg?'<span class="lbbd-pthumb" style="background-image:url('+cur.bdImg+')"></span>':'<span class="lbbd-pthumb lbbd-none">No picture: a plain shaded box labelled BACKDROP</span>')+'<div class="lbbd-pbtns">'+_bdImgBtns(cur.bdImg,'_bdPropsImg(\''+sid+'\')','_bdPropsImgClear(\''+sid+'\')','')+'</div></div>'; };
  pop.innerHTML='<div class="pm-hdr"><div class="pm-strip"></div><h3>Destination Properties</h3><span class="pm-meta">'+_esc(s.name)+'</span><div class="pm-dot"></div>'
    +'<button class="pm-close" onclick="closeScreenPanel()" title="Close destination properties" aria-label="Close destination properties"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg></button></div>'
    +sect('Backdrop','all presets','var(--n-orange)')
    +'<div class="lbbd-pgrid">'+inp('lbbd-l','Length',_bdLi(s))+'<span class="lbbd-px">×</span>'+inp('lbbd-h','Height',_bdHi(s))+'</div>'+'<div class="lbbd-pnote lbbd-hint">'+_esc(_BD_TYPE_HINT)+'</div>'
    +'<div class="lbbd-pnote" id="lbbd-pnote">A scenic piece that takes no video: no layers, no BG, no connector. Drawn at '+Math.round(ppf)+' px per foot ('+_esc(String(s.w))+' × '+_esc(String(s.h))+' px), left out of the canvas size. Its Type is changed in Quick Setup.</div>'
    +sect('Picture','all presets','var(--n-cyan)')+imgBlock()
    +'<div style="display:flex;gap:8px;margin-top:12px"><button id="sp-apply" class="pm-btn-primary is-orange">Apply</button><button onclick="closeScreenPanel()" class="pm-btn-cancel" style="flex:0 0 auto">Cancel</button></div>'
    +'<div style="display:flex;flex-direction:column;gap:5px;margin-top:12px;padding-top:12px;border-top:1px solid var(--n-line)">'
    +'<button id="sp-remove-preset" class="pm-btn-danger" title="Hide this backdrop in this preset only" aria-label="Hide this backdrop in this preset only">↩ Remove from Preset</button>'
    +'<button id="sp-remove" class="pm-btn-danger" title="Delete this backdrop from every preset permanently" aria-label="Delete this backdrop from every preset permanently">✕ Remove Globally, All Presets</button></div>';
  pop._bdImgBlock=imgBlock;
  pop.querySelector('#sp-apply').addEventListener('click',function(){
    var cur=screens.find(function(x){ return x.id===sid; }); if(!cur||!_bdIs(cur)){ closeScreenPanel(); return; }
    var L=_bdParse(pop.querySelector('#lbbd-l').value), H=_bdParse(pop.querySelector('#lbbd-h').value);   /* 16kx-r2: feet and inches */
    if(L==null) L=_bdLi(cur); if(H==null) H=_bdHi(cur);
    if(L!==_bdLi(cur)||H!==_bdHi(cur)||cur.bdL!==undefined){ var snap=_snapshot(); cur.bdLin=L; cur.bdHin=H; delete cur.bdL; delete cur.bdH; _bdResize(cur); pushUndoFrom(snap); }
    closeScreenPanel(); scheduleRender();
  });
  pop.querySelector('#sp-remove-preset').addEventListener('click',function(ev){ ev.stopPropagation(); pushUndo(); var pr=presets.find(function(x){ return x.id===pid; }); if(pr){ if(!pr.hiddenScreens) pr.hiddenScreens={}; pr.hiddenScreens[sid]=true; } closeScreenPanel(); scheduleRender(); });
  pop.querySelector('#sp-remove').addEventListener('click',function(ev){ ev.stopPropagation(); closeScreenPanel(); _lbxRemoveDest(sid); });   /* 16lc-vpaux (C3): asks first, like the I/O Patch trash */
  pop.addEventListener('keydown',function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); pop.querySelector('#sp-apply').click(); } if(ev.key==='Escape') closeScreenPanel(); });
  var anc=(e&&e.target&&e.target.closest&&e.target.closest('.screen-box'))||(e&&e.target)||document.body;
  var r=anc.getBoundingClientRect();
  pop.style.left=Math.min(r.right+8,window.innerWidth-268)+'px';
  pop.style.top=Math.max(_topbarSafeTop(),Math.min(r.top,window.innerHeight-420))+'px';
  document.body.appendChild(pop);
  if(typeof _pmFit==='function') _pmFit(pop);
  if(typeof makeDraggable==='function') makeDraggable(pop,pop.querySelector('div'));
  pop.tabIndex=-1; pop.style.outline='none'; pop.focus();
}
function _bdPropsImg(sid){ _bdPickImage(function(url){ var s=screens.find(function(x){ return x.id===sid; }); if(!s||!_bdIs(s)) return; var snap=_snapshot(); s.bdImg=url; pushUndoFrom(snap); scheduleRender(); _bdPropsRefresh(sid); }); }
function _bdPropsImgClear(sid){ var s=screens.find(function(x){ return x.id===sid; }); if(!s||!_bdIs(s)||!s.bdImg) return; var snap=_snapshot(); delete s.bdImg; pushUndoFrom(snap); scheduleRender(); _bdPropsRefresh(sid); }
/* a Length / Height box: what was typed reads back the way it was understood (or goes back to the last good value) */
function _bdFmtBox(el){
  if(!el) return; var v=_bdParse(el.value), last=parseInt(el.getAttribute('data-in'),10);
  if(v==null) v=(last>0)?last:null;
  if(v!=null){ el.value=_bdFtIn(v); el.setAttribute('data-in',String(v)); }
}

// Interactive entry point for rotation edits (screen panel apply, fullscreen
// rotation input, rotate-drag release). baselineRot: pass the drag-start
// rotation when the value was already written live via reflow:'none'; omit
// for discrete edits. Dialog: confirm/Enter = Keep my layout (safe reflex),
// cancel/Escape = Re-arrange everything (identical to the historical behavior).
function setRotationSmart(pid, sid, val, baselineRot){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop: sized in feet as it stands */
  if(_cbRotLock(pid,sid)) return;   /* 16lg-blend-fix2 (R1): not while it is part of one combined screen (no Undo step, no question) */
  const s=screens.find(x=>x.id===sid); if(!s) return;
  const v=Math.max(-360, Math.min(360, parseFloat(val)||0));
  const base=(baselineRot===undefined||baselineRot===null)?getRotation(pid,sid):baselineRot;
  const swaps=r=>((Math.abs(r)%180)>=45)&&((Math.abs(r)%180)<135);
  if(swaps(base)===swaps(v)){ setRotation(pid,sid,v,{reflow:'none'}); return; }
  // Footprint flips. Same affected-preset set the historical repack used.
  const affected=isGlobalPreset(pid)
    ? presets.filter(p=>!(p.rotations && p.rotations[sid]!==undefined && p.rotations[sid]!==null)).map(p=>p.id)
    : [pid];
  const deliberate=affected.filter(id=>!_isAutoStripLayout(id, sid, base));
  const prevDims=_effDimsAt(s, base);
  if(typeof pushUndo==='function') pushUndo();
  setRotation(pid,sid,v,{reflow:'none'});
  const commit=keep=>{
    affected.forEach(id=>{
      if(keep && deliberate.indexOf(id)>=0) _rotKeepInPlace(id, sid, prevDims);
      else repackPositions(id);
    });
    scheduleRender();
  };
  if(!deliberate.length){ commit(false); return; }
  showConfirm({
    variant:'warning',
    title:'Keep your layout?',
    message:(s.name||'This destination')+' is rotating between landscape and portrait, which changes its footprint. '+(deliberate.length>1?'Affected presets have':'This layout has')+' hand-placed destinations or blend overlaps that a re-arrange would reset. Keep your layout and rotate it in place, or re-arrange everything into a clean strip?',
    confirmLabel:'Keep my layout',
    cancelLabel:'Re-arrange everything',
    onConfirm:function(){ commit(true); },
    onCancel:function(){ commit(false); }
  });
}
/* One combined screen: a click on OFF / ON picks that side; a click on the switch itself (Space / Enter, its label, a script) toggles */
function _bzpCb(e,pid,aSid){
  var sw=document.getElementById('blend-popup-cb'); if(!sw) return;
  var on=sw.getAttribute('aria-checked')==='true';
  var side=(e&&e.target&&e.target.closest)?e.target.closest('.lb-seg-btn'):null;
  var want=side?(side.getAttribute('data-v')==='1'):!on;
  if(want===on) return;
  _bzpHold=true; try{ _cbToggle(pid,aSid); } finally{ _bzpHold=false; }   /* 16ll-blendpop-fix: no rebuild, the thumb slides */
  _bzpCbSync(pid,aSid);
}

function closeBlendPopup(){
  const p = document.getElementById('blend-popup');
  if(p) p.remove();
  document.removeEventListener('mousedown', _blendPopupOutsideClick);
  document.removeEventListener('keydown', _blendPopupEsc);
}

function _blendPopupEsc(e){
  if(e.key === 'Escape') closeBlendPopup();
}

function _refreshBlendPopup(){
  if(_bzpHold) return;   /* 16ll-blendpop-fix: a flip of the switch updates the pop-up in place (_bzpCbSync) */
  const popup = document.getElementById('blend-popup');
  if(!popup) return;
  const input = popup.querySelector('#blend-popup-px');
  if(!input) return;
  const pid = input.dataset.pid;
  const aSid = input.dataset.asid;
  const bSid = input.dataset.bsid;
  closeBlendPopup();
  // setBlendPx already triggered render; opening again uses fresh data
  setTimeout(function(){ openBlendPopup(pid, aSid, bSid); }, 10);
}

function setBlendPctFromPopup(input){
  // 2026-06-04: convert percent → px (relative to the smaller member's
  // width, matching _blendPercent) and reuse setBlendPx so the cascade
  // fires. Then refresh the popup so the px field updates too.
  const pid = input.dataset.pid;
  const aSid = input.dataset.asid;
  const bSid = input.dataset.bsid;
  const newPct = Math.max(0, Math.min(100, parseFloat(input.value) || 0));
  const sa = screens.find(x => x.id === aSid);
  const sb = screens.find(x => x.id === bSid);
  if(!sa || !sb) return;
  const _bi = _blendPairInfo(pid, aSid, bSid);
  const minW = _bi ? _bi.smaller : Math.min(parseInt(sa.w), parseInt(sb.w));
  const newPx = Math.max(0, Math.round(newPct / 100 * minW));
  const proxy = { dataset: { pid: pid, asid: aSid, bsid: bSid }, value: String(newPx) };
  setBlendPx(proxy);
  _refreshBlendPopup();
}

function setDestResFromPopup(input, dim){
  // 2026-06-04: edit one destination's resolution from the popup.
  // Width edits cascade downstream screens (so blend px is preserved
  // and the strip stays tight). Height edits re-center every screen
  // vertically. Other group members do NOT auto-grow — the user is
  // editing this one destination's res explicitly.
  const sid = input.dataset.sid;
  const newVal = Math.max(1, parseInt(input.value) || 0);
  const s = screens.find(x => x.id === sid);
  if(!s) return;
  const oldVal = parseInt(dim === 'w' ? s.w : s.h) || 0;
  if(newVal === oldVal){ _refreshBlendPopup(); return; }
  if(typeof pushUndo === 'function') pushUndo();
  const delta = newVal - oldVal;
  if(dim === 'w'){
    s.w = newVal;
    // Phase 2 cascade per preset
    presets.forEach(pr => {
      if(!pr.positions) return;
      const thisPos = pr.positions[sid];
      if(!thisPos) return;
      const thisX = thisPos.x;
      const _bgList2 = (typeof _bgGroups === 'function') ? _bgGroups(pr.positions, pr.id) : [];
      const _bgOf = {};
      _bgList2.forEach(g => { if(g.length > 1) g.forEach(id => { _bgOf[id] = g; }); });
      const _getGroup = id => _bgOf[id] || [id];
      const _toShift = new Set();
      // Pass 1: cascade rule (op.x >= edited screen's OLD right edge)
      screens.forEach(other => {
        if(other.id === sid) return;
        const op = pr.positions[other.id];
        if(op && op.x >= thisX + oldVal){
          _getGroup(other.id).forEach(id => _toShift.add(id));
        }
      });
      // Pass 2: blend group members to the right of edited screen's center
      const _myGroup = _getGroup(sid);
      if(_myGroup.length > 1){
        const _sidCenter = thisX + oldVal / 2;
        _myGroup.forEach(id => {
          if(id === sid) return;
          const op = pr.positions[id];
          if(!op) return;
          const os = screens.find(x => x.id === id);
          if(!os) return;
          const oCenter = op.x + (parseInt(os.w) || 0) / 2;
          if(oCenter > _sidCenter) _toShift.add(id);
        });
      }
      _toShift.forEach(id => {
        if(id === sid) return;
        const op = pr.positions[id];
        if(op) op.x += delta;
      });
    });
  } else {
    // dim === 'h' — set height + re-center all screens vertically per preset
    s.h = newVal;
    presets.forEach(pr => {
      if(!pr.positions) return;
      const maxH = screens.reduce((a, ss) => Math.max(a, parseInt(ss.h) || 0), 1);
      screens.forEach(ss => {
        const pos = pr.positions[ss.id];
        if(pos) pos.y = Math.round((maxH - (parseInt(ss.h) || 0)) / 2);
      });
    });
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  scheduleRender();
  _refreshBlendPopup();
}

function breakBlend(pid, aSid, bSid){
  if(typeof pushUndo === 'function') pushUndo();
  const p = presets.find(x => x.id === pid);
  if(!p || !p.positions){ closeBlendPopup(); return; }
  const a = screens.find(x => x.id === aSid);
  const b = screens.find(x => x.id === bSid);
  if(!a || !b){ closeBlendPopup(); return; }
  const pa = p.positions[aSid];
  const pb = p.positions[bSid];
  if(!pa || !pb){ closeBlendPopup(); return; }
  const ea = (typeof getEffectiveDims === 'function') ? getEffectiveDims(a, pid) : {w:parseInt(a.w), h:parseInt(a.h)};
  const eb = (typeof getEffectiveDims === 'function') ? getEffectiveDims(b, pid) : {w:parseInt(b.w), h:parseInt(b.h)};
  if(_blendAxisOf(pa,pb,ea,eb)==='y'){ _breakBlendY(p,pid,a,b,pa,pb); return; }
  const aIsLeft = pa.x <= pb.x;
  const leftSid = aIsLeft ? aSid : bSid;
  const leftPos = aIsLeft ? pa : pb;
  const leftDims = aIsLeft ? ea : eb;
  const rightPos = aIsLeft ? pb : pa;
  const blendPx = (leftPos.x + leftDims.w) - rightPos.x;
  if(blendPx <= 0){ closeBlendPopup(); return; }
  // Shift the right member + every screen at or past the right
  // member's old x by blendPx. The left member stays anchored.
  const oldRightX = rightPos.x;
  screens.forEach(other => {
    if(other.id === leftSid) return;
    const op = p.positions[other.id];
    if(!op) return;
    if(op.x >= oldRightX) op.x += blendPx;
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  scheduleRender();
  closeBlendPopup();
}
/* Break Blend on a top / bottom pair: push the lower destination (and everything at or below it) down by the overlap.
   breakBlend has already pushed the undo step. */
function _breakBlendY(p,pid,a,b,pa,pb){
  const aTop=pa.y<=pb.y, top=aTop?a:b, bot=aTop?b:a, topPos=aTop?pa:pb, botPos=aTop?pb:pa;
  const px=(topPos.y+getEffectiveDims(top,pid).h)-botPos.y;
  if(px>0){
    const oldY=botPos.y;
    screens.forEach(o=>{
      if(o.id===top.id) return;
      const op=p.positions[o.id];
      if(op&&op.y>=oldY) setPosition(p,o.id,op.x,op.y+px);
    });
  }
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  scheduleRender();
  closeBlendPopup();
}

function openResWarn(e,sid){
  e.stopPropagation();
  _resWarnSid=sid;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  const chk=checkRes(s);
  const pop=document.getElementById('res-warn-pop');
  document.getElementById('rwp-icon').textContent='⚠️';
  document.getElementById('rwp-title').textContent='Non-Standard Resolution';
  document.getElementById('rwp-res').textContent=s.name+', '+s.w+'×'+s.h+'px';
  document.getElementById('rwp-msg').textContent=chk.warning||'';

  // Find closest standard
  const closest=RES_STANDARDS.slice().sort((a,b)=>{
    const da=Math.abs(a.w-s.w)+Math.abs(a.h-s.h);
    const db=Math.abs(b.w-s.w)+Math.abs(b.h-s.h);
    return da-db;
  }).slice(0,3);
  document.getElementById('rwp-std').innerHTML='<strong style="color:var(--text2);font-size:11px;letter-spacing:.06em">CLOSEST STANDARDS</strong><br>'
    +closest.map(r=>`${r.w}×${r.h} — ${r.label} (${r.std})`).join('<br>');

  const approveRow=document.getElementById('rwp-approve-row');
  const approvedBadge=document.getElementById('rwp-approved-badge');
  const chkBox=document.getElementById('rwp-chk');

  if(chk.ok==='warn'||chk.ok===false){
    approveRow.style.display='flex';
    approvedBadge.style.display='none';
    chkBox.checked=_resApproved(s);   /* 16lq-approval */
    chkBox.onchange=()=>{
      setScreenApproved(_resWarnSid, chkBox.checked);
      if(chkBox.checked){
        approveRow.style.display='none';
        approvedBadge.style.display='block';
        setTimeout(()=>{closeResWarn();scheduleRender();},800);
      } else {
        scheduleRender();
      }
    };
  } else {
    approveRow.style.display='none';
    approvedBadge.style.display='none';
  }

  // Position near the clicked icon
  const r=e.target.getBoundingClientRect();
  pop.style.left=Math.min(r.left+16,window.innerWidth-316)+'px';
  pop.style.top=Math.max(_topbarSafeTop(),Math.min(r.bottom+6,window.innerHeight-260))+'px';
  pop.style.display='block';
}

function closeResWarn(){
  document.getElementById('res-warn-pop').style.display='none';
  _resWarnSid=null;
}

function openModal(){
  // First ever open with no screens/presets — show Quick Setup instead
  if(screens.length===0&&presets.length===0){openQS();return;}
  selModalColor='#1a1a1a';
  selModalBg=null;
  document.getElementById('ms-c').value='#1a1a1a';
  document.getElementById('ms-n').value=_r4fNewDest();   /* 16kx-r3 (K); 16ky-r4fix (D1): its number, or the next free one */
  document.getElementById('ms-w').value='1920';
  document.getElementById('ms-h').value='1080'; document.getElementById('ms-h').max=String(_lbMaxH());   /* 16ln-anysize */
  const hexEl=document.getElementById('ms-hex');
  const prev=document.getElementById('ms-preview');
  if(hexEl) hexEl.value='#1a1a1a';
  if(prev) prev.style.background='#1a1a1a';
  document.getElementById('modal').classList.add('show');
  buildModalSwatches();
  setTimeout(()=>document.getElementById('ms-n').select(),50);
}

function closeModal(){
  document.getElementById('modal').classList.remove('show');
}

function confirmScreen(){
  if(_kzAddNameRefused()) return;   /* 16kz-refresh (L2): a name another output has is refused, the window stays open */
  if(typeof pushUndo==='function') pushUndo();   /* shell-toolbar: Add Destination had no undo step */
  const sc={id:uid(),name:document.getElementById('ms-n').value||'Destination',w:_lbDestDim(document.getElementById('ms-w').value,'w'),h:_lbDestDim(document.getElementById('ms-h').value,'h'),color:selModalBg?'#1a1a1a':(document.getElementById('ms-c').value||'#1a1a1a')};
  if(selModalBg)sc.bg=selModalBg;
  screens.push(sc);
  if(presets.length===0){
    presets.push({id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}});
  }
  presets.forEach(p=>initStripPositions(p.id));
  const totalStripW=screens.reduce((a,s)=>a+parseInt(s.w),0);
  const totalStripH=screens.reduce((a,s)=>Math.max(a,parseInt(s.h)),0);
  document.getElementById('cv-w').value=totalStripW;
  document.getElementById('cv-h').value=totalStripH;
  closeModal();scheduleRender();
}

function openScreenPanel(e,pid,sid){
  e.stopPropagation();
  closeScreenPanel();
  closeLayerPanel();
  const s=screens.find(x=>x.id===sid);
  const p=presets.find(x=>x.id===pid);
  if(!s||!p)return;
  if(_bdIs(s)) return _bdProps(e,p,s);   /* 16kx-backdrop: its feet and picture */
  initStripPositions(pid);
  const pos=(p.positions&&p.positions[sid])||{x:0,y:0};
  // Snapshot the X/Y the form opens with (as primitives) so Apply can tell
  // whether the user actually edited position vs. left it untouched. pos is a
  // live reference to p.positions[sid], so it must NOT be used for that compare.
  const origPosX=pos.x, origPosY=pos.y;
  const rot=getRotation(pid,sid);

  const pop=document.createElement('div');
  pop.id='screen-panel';
  pop.classList.add('pm','p-orange');
  pop.dataset.pid=pid;pop.dataset.sid=sid;
  pop.style.cssText='position:fixed;z-index:600;padding:16px;width:260px';
  pop.addEventListener('click',ev=>ev.stopPropagation());

  pop.innerHTML=`
    <div class="pm-hdr">
      <div class="pm-strip"></div>
      <h3>Destination Properties</h3>
      <span class="pm-meta">${_esc(s.name)}</span>
      <div class="pm-dot"></div>
      <button class="pm-close" onclick="closeScreenPanel()" title="Close destination properties" aria-label="Close destination properties"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg></button>
    </div>

    <!-- GLOBAL: Resolution (identifier is fixed; content is set via the NAME column in the table) -->
    <div style="font-size:11px;font-weight:800;color:var(--n-orange);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-orange);box-shadow:0 0 4px var(--n-orange);display:inline-block"></span>Destination <span style="font-weight:500;color:var(--text3);letter-spacing:.05em">· all presets</span></div>
    ${/* 16lc-vpfinish (D5, Omar: "Destination Properties gets a Name box"): like AUX PROPERTIES', it renames the destination in every preset and on every page; the phone keeps its window (frozen) */ '<div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Name</div><input id="sp-name" value="'+_esc(s.name)+'" style="width:100%;font-size:12px;padding:7px 14px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#fff;outline:none;box-sizing:border-box;margin-bottom:10px;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s" data-fx="orange" aria-label="Destination name (all presets)" spellcheck="false" autocomplete="off">'}
    <div style="display:grid;grid-template-columns:1fr 16px 1fr;gap:6px;align-items:end;margin-bottom:14px">
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Width</div>
        <input id="sp-w" type="number" value="${s.w}" min="67" max="7680"
          style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#9dd6ff;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
          data-fx="orange-c" aria-label="Destination width (px)">
      </div>
      <div style="color:var(--text3);font-size:13px;text-align:center;padding-bottom:8px">×</div>
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Height</div>
        <input id="sp-h" type="number" value="${s.h}" min="67" max="${_lbMaxH()}"
          style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#9dd6ff;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
          data-fx="orange-c" aria-label="Destination height (px)">
      </div>
    </div>

    <!-- LAYERS: quick access for this preset -->
    <div style="border-top:1px solid var(--n-line);padding-top:12px;margin-bottom:12px">
      <div style="font-size:11px;font-weight:800;color:var(--n-cyan);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px">
        <span style="width:2px;height:10px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block"></span>
        <span>Layers <span style="font-weight:500;color:var(--text3);letter-spacing:.05em">· ${_esc(p.code)}</span></span>
        <button id="sp-reset-layer-pos" title="Reset every layer on this destination to its default size and staggered position" aria-label="Reset every layer on this destination to its default size and staggered position" style="margin-left:auto;font-size:10px;padding:2px 8px;border:1px solid rgba(var(--n-cyan-rgb),.35);border-radius:4px;background:linear-gradient(180deg,rgba(var(--n-cyan-rgb),.08) 0%,rgba(var(--n-cyan-rgb),.02) 100%);color:var(--n-cyan);cursor:pointer;font-weight:600;display:flex;align-items:center;gap:3px;line-height:1;font-family:inherit">↺ <span style="letter-spacing:.04em">Reset</span></button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:5px">
        ${getLayerNums(p.id).map(n=>{
          const v=getL(pid,sid,n);
          const ct=v?findContent(v):null;
          const bg=ct?ct.c:'var(--bg3)';
          const col=ct?'#fff':'var(--text3)';
          const bdr=ct?ct.c:'var(--border2)';
          return `<button class="sp-layer-btn" data-layer="${n}"
            style="font-size:11px;font-weight:700;padding:5px 4px;border:1px solid ${bdr};border-radius:5px;background:${bg};color:${col};cursor:pointer;text-align:center;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"
            title="${v?v:'Click to assign L'+n}" aria-label="${v?v:'Click to assign L'+n}">${v?v.slice(0,4):'L'+n}</button>`;
        }).join('')}
      </div>
    </div>

    <!-- PRESET: Position & Rotation -->
    <div style="border-top:1px solid var(--n-line);padding-top:14px;margin-bottom:8px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <div style="font-size:11px;font-weight:800;color:var(--n-orange);letter-spacing:.12em;text-transform:uppercase;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-orange);box-shadow:0 0 4px var(--n-orange);display:inline-block"></span>Preset Override <span style="font-weight:500;color:var(--text3);letter-spacing:.05em">· ${_esc(p.code)}</span></div>
        <button id="sp-bg-btn" style="font-size:10px;padding:3px 8px;border:1px solid #555;border-radius:4px;background:#2a2c30;color:#9aa0aa;cursor:pointer;display:flex;align-items:center;gap:4px">
          <span id="sp-bg-swatch" style="width:10px;height:10px;border-radius:2px;display:inline-block;border:1px solid rgba(255,255,255,.2)"></span>
          BG/Color
        </button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
        <div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">X Position</div>
          <input id="sp-x" type="number" value="${pos.x}" step="1"
            style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#a8e6b6;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
            data-fx="orange-c" aria-label="Destination X position (px)">
        </div>
        <div>
          <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Y Position</div>
          <input id="sp-y" type="number" value="${pos.y}" step="1"
            style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#a8e6b6;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
            data-fx="orange-c" aria-label="Destination Y position (px)">
        </div>
      </div>
      <div>
        <div style="font-size:11px;color:var(--text3);margin-bottom:4px;letter-spacing:.04em">Rotation (°)</div>
        <input id="sp-rot" type="number" value="${rot}" min="-360" max="360" step="1"
          style="width:100%;font-size:12px;padding:7px 12px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#ffd470;outline:none;box-sizing:border-box;appearance:textfield;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:var(--font-mono);text-align:center"
          data-fx="orange-c" aria-label="Destination rotation (degrees)">
      </div>
    </div>

    <div style="display:flex;gap:8px;margin-top:12px">
      <button id="sp-apply" class="pm-btn-primary is-orange">Apply</button>
      <button id="sp-duplicate" class="pm-btn-cancel" style="flex:0 0 auto" title="Copy this destination" aria-label="Copy this destination">Copy</button>
      <button onclick="closeScreenPanel()" class="pm-btn-cancel" style="flex:0 0 auto">Cancel</button>
    </div>

    <div style="margin-top:8px">
      <button id="sp-reset-layout" style="width:100%;font-size:10px;padding:7px;border:1px solid rgba(240,192,96,.35);border-radius:4px;background:linear-gradient(180deg,#1a1408 0%,#120e08 100%);color:var(--n-amber);cursor:pointer;font-weight:600" title="Wipe this preset's positions and rebuild left-to-right" aria-label="Wipe this preset's positions and rebuild left-to-right">↺ Reset Preset Layout</button>
    </div>

    <div style="margin-top:10px;padding-top:12px;border-top:1px solid var(--n-line)">
      <div style="font-size:11px;font-weight:800;color:var(--n-orange);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-orange);box-shadow:0 0 4px var(--n-orange);display:inline-block"></span>Destination Display</div>
      <div style="display:flex;gap:6px;margin-bottom:10px">
        <button id="sp-show-show" onclick="actions.setShowMode('show')"
          style="flex:1;font-size:10px;font-weight:700;letter-spacing:.06em;padding:7px;border-radius:4px;cursor:pointer;transition:all .15s;border:1px solid ${getShowMode(pid,sid)==='show'?'var(--n-orange)':'var(--n-line)'};background:${getShowMode(pid,sid)==='show'?'linear-gradient(180deg,rgba(255,138,61,.18) 0%,rgba(255,138,61,.06) 100%)':'linear-gradient(180deg,#1c222c 0%,#14181f 100%)'};color:${getShowMode(pid,sid)==='show'?'var(--n-orange)':'var(--text2)'};box-shadow:${getShowMode(pid,sid)==='show'?'inset 0 0 8px rgba(255,138,61,.2), 0 0 6px rgba(255,138,61,.2)':'var(--n-shadow-raised)'}">
          Show Labels
        </button>
        <button id="sp-show-shape" onclick="actions.setShowMode('shape')"
          style="flex:1;font-size:10px;font-weight:700;letter-spacing:.06em;padding:7px;border-radius:4px;cursor:pointer;transition:all .15s;border:1px solid ${getShowMode(pid,sid)==='shape'?'var(--n-orange)':'var(--n-line)'};background:${getShowMode(pid,sid)==='shape'?'linear-gradient(180deg,rgba(255,138,61,.18) 0%,rgba(255,138,61,.06) 100%)':'linear-gradient(180deg,#1c222c 0%,#14181f 100%)'};color:${getShowMode(pid,sid)==='shape'?'var(--n-orange)':'var(--text2)'};box-shadow:${getShowMode(pid,sid)==='shape'?'inset 0 0 8px rgba(255,138,61,.2), 0 0 6px rgba(255,138,61,.2)':'var(--n-shadow-raised)'}">
          Remove Labels
        </button>
      </div>
      <!-- Remove buttons, both red, clearly destructive -->
      <div style="display:flex;flex-direction:column;gap:5px;margin-top:10px">
        <button id="sp-remove-preset" class="pm-btn-danger" title="Hide this destination in this preset only" aria-label="Hide this destination in this preset only">↩ Remove from Preset</button>
        <button id="sp-remove" class="pm-btn-danger" title="Delete this destination from every preset permanently" aria-label="Delete this destination from every preset permanently">✕ Remove Globally, All Presets</button>
      </div>
    </div>`;

  _spInstallExtras(pop,pid,sid);   /* copy / paste / reset tools, aspect read-out, EDID note */
  // Duplicate screen button
  pop.querySelector('#sp-duplicate').addEventListener('click',(ev)=>{
    ev.stopPropagation();
    closeScreenPanel();
    duplicateScreen(sid);
  });

  // Layer buttons — open layer panel for each L1-L4
  pop.querySelectorAll('.sp-layer-btn').forEach(btn=>{
    btn.addEventListener('click',(ev)=>{
      ev.stopPropagation();
      const n=parseInt(btn.dataset.layer);
      closeScreenPanel();
      openLayerPanel(ev,pid,sid,n);
    });
  });

  // BG/Color button — init swatch and wire click
  const spBgBtn=pop.querySelector('#sp-bg-btn');
  const spBgSwatch=pop.querySelector('#sp-bg-swatch');
  if(spBgBtn&&spBgSwatch){
    const _bg=getPBg(pid,sid)||_fuClip(pid,sid)||s.bg;   /* 16lj-followup (D6) */
    const _c=getPColor(pid,sid)||s.color||'#1a1a1a';
    if(_bg) spBgSwatch.style.background='url('+_bg+') center/cover';
    else spBgSwatch.style.background=_c;
    spBgBtn.addEventListener('click',(ev)=>{
      ev.stopPropagation();
      closeScreenPanel();
      openColorPop(ev,sid,pid);
    });
  }

  // Apply handler
  pop.querySelector('#sp-apply').addEventListener('click',()=>{
    if(!_spSizeOk(pop,s)) return;   /* 16lm-whcheck: a size out of range is said, nothing is applied */
    const _spU=_spUndoBegin();   /* one Apply = one undo step */
    const _ovlT=_ovlBegin(_spU.snap);   /* no-overlap guard */
    { const _nb=pop.querySelector('#sp-name'); if(_nb){ const _nn=String(_nb.value||'').trim(); if(_nn&&_nn!==s.name&&!(_kzLow(_nn)!==_kzLow(s.name)&&_kzOutRenameBlocked(s,_nn,null))) _sysSetMeta('dest',sid,'name',_nn); } }   /* 16lc-vpfinish (D5): the destination itself, in every preset (16lc-vpaux's rename); an emptied box renames nothing; a name another output has is refused */
    // Global: name + size
    const newW=parseInt(pop.querySelector('#sp-w').value)||s.w;
    const newH=parseInt(pop.querySelector('#sp-h').value)||s.h;
    // Route size changes through updateScreenSize so downstream reflow runs
    if(newW!==s.w) updateScreenSize(sid,'w',newW);
    if(newH!==s.h) updateScreenSize(sid,'h',newH);
    // Preset: position + rotation. Only write X/Y if the user actually
    // changed them from what the form opened with — otherwise preserve the
    // position updateScreenSize's reflow just produced. Stamping the form
    // values verbatim was clobbering the re-centered Y after a resolution
    // edit, leaving destinations offset (the AOI-resize line-up bug).
    const newX=parseInt(pop.querySelector('#sp-x').value);
    const newY=parseInt(pop.querySelector('#sp-y').value);
    const newRot=parseFloat(pop.querySelector('#sp-rot').value)||0;
    if(!p.positions)p.positions={};
    if(!p.positions[sid])setPosition(p,sid,origPosX||0,origPosY||0);
    if(!isNaN(newX)&&newX!==origPosX) p.positions[sid].x=Math.max(0,newX);
    if(!isNaN(newY)&&newY!==origPosY) p.positions[sid].y=Math.max(0,newY);
    // setRotationSmart guards the orthogonal-flip reflow: untouched auto
    // layouts repack silently; hand-built layouts get a Keep / Re-arrange
    // choice (P01 edits still propagate to inheriting presets). No manual
    // repackPositions call is needed here.
    if(!pop.querySelector('#sp-rot').disabled) setRotationSmart(pid,sid,newRot);   /* 16lg-blend-fix2 (R1): not while it is part of one combined screen */
    _spApplyEnd(_spU,pop,pid,sid);
    _ovlEnd(_ovlT);
    closeScreenPanel();
    scheduleRender();
    scheduleRender();
  });

  // Reset Layout — wipe this preset's positions and rebuild clean
  pop.querySelector('#sp-reset-layout').addEventListener('click',(ev)=>{
    ev.stopPropagation();
    pushUndo();
    repackPositions(pid);
    closeScreenPanel();
    scheduleRender();
    scheduleRender();
  });

  // Reset Layer Positions — clear per-layer xf/yf/wf/hf overrides on this
  // screen in this preset. Layers snap back to the cycle-of-4 staggered
  // defaults defined in _rcChip. pushUndo runs inside the helper.
  const spResetLayerBtn=pop.querySelector('#sp-reset-layer-pos');
  if(spResetLayerBtn){
    spResetLayerBtn.addEventListener('click',(ev)=>{
      ev.stopPropagation();
      resetAllLayerPositions(pid,sid);
      // Don't close the panel — user might want to immediately tweak
      // again, and the layer cards in this very panel will refresh.
    });
  }

  // Remove from preset only (hides screen in this preset)
  pop.querySelector('#sp-remove-preset').addEventListener('click',(ev)=>{
    ev.stopPropagation();
    pushUndo();
    const pr=presets.find(x=>x.id===pid);
    if(pr){if(!pr.hiddenScreens)pr.hiddenScreens={};pr.hiddenScreens[sid]=true;}
    closeScreenPanel();
    scheduleRender();
  });

  // Remove globally — delete from all presets
  pop.querySelector('#sp-remove').addEventListener('click',(ev)=>{
    ev.stopPropagation();
    closeScreenPanel();
    _lbxRemoveDest(sid);   /* 16lc-vpaux (C3): asks first, like the I/O Patch trash */
  });
  // Enter key applies
  pop.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'){ev.preventDefault();pop.querySelector('#sp-apply').click();}
    if(ev.key==='Escape') closeScreenPanel();
  });

  // Position popup near the click. e.target is not always inside a .screen-box:
  // the mobile inline opener (mbOpenDestInline) falls back to the panel host or
  // document.body when the tapped destination isn't in the .mb-vis preview, so
  // closest('.screen-box') can be null. Guard it — otherwise getBoundingClientRect
  // throws and the Destination panel never renders (it's then re-anchored by the
  // .mb-inline-panel host on mobile anyway, so the fallback rect is harmless).
  const _anchor=(e.target&&e.target.closest&&e.target.closest('.screen-box'))||e.target||document.body;
  const r=_anchor.getBoundingClientRect();
  pop.style.left=Math.min(r.right+8,window.innerWidth-268)+'px';
  pop.style.top=Math.max(_topbarSafeTop(),Math.min(r.top,window.innerHeight-480))+'px';
  document.body.appendChild(pop);
  _pmFit(pop);   // 16fp: after attach — needs the real height
  makeDraggable(pop,pop.querySelector('div'));
  // Focus the panel itself so its keydown (Enter/Escape) works immediately —
  // without this, Escape is dead until the user clicks a field inside.
  pop.tabIndex=-1; pop.style.outline='none'; pop.focus();
}
function _spApplyEnd(u,pop,pid,sid){
  const el=pop&&pop.querySelector('#sp-edid');
  if(el && String(el.value||'').trim()!==getEdidNote(pid,sid)) setEdidNote(pid,sid,el.value);
  _spUndoEnd(u);
}
function _spTool(action,key){
  const pop=document.getElementById('screen-panel'); if(!pop) return;
  const pid=pop.dataset.pid, sid=pop.dataset.sid;
  const s=screens.find(x=>x.id===sid), p=presets.find(x=>x.id===pid); if(!s||!p) return;
  const fld=function(id){ const el=pop.querySelector(id); return el?parseFloat(el.value):NaN; };
  if(key==='rot'&&action!=='copy'&&_cbRotLock(pid,sid)){ _spFlash(pop,'rot','Off while blended'); _cbRotSync(pop); return; }   /* 16lg-blend-fix2 (R1) */
  if(action==='copy'){   /* copies what the window shows */
    if(key==='size'){ const w=parseInt(fld('#sp-w')), h=parseInt(fld('#sp-h')); _spClip.size={w:(w>=67&&w<=7680)?w:parseInt(s.w), h:(h>=67&&h<=_lbMaxH())?h:parseInt(s.h)}; }   /* 16ln-anysize */
    else if(key==='pos'){ const cur=(p.positions&&p.positions[sid])||{x:0,y:0}; const x=parseInt(fld('#sp-x')), y=parseInt(fld('#sp-y')); _spClip.pos={x:isNaN(x)?cur.x:Math.max(0,x), y:isNaN(y)?cur.y:Math.max(0,y)}; }
    else if(key==='rot'){ const r=fld('#sp-rot'); _spClip.rot=isNaN(r)?getRotation(pid,sid):Math.max(-360,Math.min(360,r)); }
    _spFlash(pop,key,'Copied'); return;
  }
  let v=null;
  if(action==='paste'){ v=_spClip[key]; if(v===null||v===undefined){ _spFlash(pop,key,'Nothing copied'); return; } }
  else if(action==='reset'){ const o=pop._spOrig; if(!o) return; v= key==='size'?{w:o.w,h:o.h} : key==='pos'?{x:o.x,y:o.y} : o.rot; }
  else return;
  const u=_spUndoBegin();
  const _ovlT=_ovlBegin(u.snap);   /* no-overlap guard */
  _spWrite(pid,sid,key,v);
  _spUndoEnd(u);
  _ovlEnd(_ovlT);
  _spRefresh(pop);
  _spFlash(pop,key,action==='paste'?'Pasted':'Reset');
  const dlg=document.getElementById('dlg-overlay');
  if(dlg&&dlg.classList.contains('show')) closeScreenPanel();   /* the Keep / Re-arrange question is up: its answer moves destinations, do not keep stale X / Y on screen */
  scheduleRender();
}

function spSetShowMode(mode){
  const pop=document.getElementById('screen-panel');
  if(!pop)return;
  const pid=pop.dataset.pid, sid=pop.dataset.sid;
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(getShowMode(pid,sid)===mode) return;
  pushUndo();
  if(!p.showMode)p.showMode={};
  p.showMode[sid]=mode;
  const _on='linear-gradient(180deg,rgba(255,138,61,.18) 0%,rgba(255,138,61,.06) 100%)';
  const _off='linear-gradient(180deg,#1c222c 0%,#14181f 100%)';
  const _onShadow='inset 0 0 8px rgba(255,138,61,.2), 0 0 6px rgba(255,138,61,.2)';
  const _offShadow='var(--n-shadow-raised)';
  function paint(btn,active){
    if(!btn)return;
    btn.style.borderColor=active?'var(--n-orange)':'var(--n-line)';
    btn.style.background=active?_on:_off;
    btn.style.color=active?'var(--n-orange)':'var(--text2)';
    btn.style.boxShadow=active?_onShadow:_offShadow;
  }
  paint(pop.querySelector('#sp-show-show'),mode==='show');
  paint(pop.querySelector('#sp-show-shape'),mode==='shape');
  scheduleRender();
}
function closeScreenPanel(){
  if(typeof _homeClearOpen==='function') _homeClearOpen();   // 16go
  const p=document.getElementById('screen-panel');
  if(p)p.remove();
  // Clear the mobile inline flag even if is-mobile flipped off mid-session —
  // a stranded true suppresses the desktop outside-click closers forever.
}

// Setter: change blend overlap to a specific pixel value by moving
// the rightmost destination. Pushes undo.
function setBlendPx(input){
  const pid = input.dataset.pid;
  const aSid = input.dataset.asid, bSid = input.dataset.bsid;
  let newPx = Math.max(0, parseInt(input.value) || 0);   /* 16lm-pxcap: capped below */
  const p = presets.find(x => x.id === pid); if(!p) return;
  if(!p.positions) initStripPositions(pid);
  const sa = screens.find(x => x.id === aSid);
  const sb = screens.find(x => x.id === bSid);
  if(!sa || !sb) return;
  const pa = {...(p.positions[aSid]||{x:0,y:0})};
  const pb = {...(p.positions[bSid]||{x:0,y:0})};
  newPx = _blendPxCap(pid,sa,sb,pa,pb,newPx);   /* 16lm-pxcap */
  if(_blendAxisOf(pa,pb,getEffectiveDims(sa,pid),getEffectiveDims(sb,pid))==='y'){ _setBlendPxY(p,pid,sa,sb,pa,pb,newPx); return; }
  let leftSid, rightSid, leftPos, rightPos, leftDims;
  if(pa.x <= pb.x){ leftSid = aSid; rightSid = bSid; leftPos = pa; rightPos = pb; leftDims = getEffectiveDims(sa, pid); }
  else            { leftSid = bSid; rightSid = aSid; leftPos = pb; rightPos = pa; leftDims = getEffectiveDims(sb, pid); }
  pushUndo();
  // 2026-06-04: capture original right-member x + cascade threshold,
  // then shift every downstream screen by the same delta so D3 + D4
  // don't accidentally become new blends and any chain blends with
  // the right member stay intact.
  const oldRightX = rightPos.x;
  const cascadeFrom = leftPos.x + leftDims.w; // left member's right edge
  rightPos.x = leftPos.x + leftDims.w - newPx;
  const deltaX = rightPos.x - oldRightX;
  setPosition(p,rightSid,rightPos);
  if(deltaX !== 0){
    screens.forEach(other => {
      if(other.id === aSid || other.id === bSid) return;
      const op = p.positions[other.id];
      if(!op) return;
      if(op.x >= cascadeFrom) op.x += deltaX;
    });
  }
  scheduleRender();
}
function _lbxRemoveDest(sid){
  _lbDelAsk('dest',sid,'vp'); return;   /* 16lo-delwin (the only screen: the window says why Video Presets cannot be ticked) */
  if(screens.length<=1||_kzLastScreen(_kzScreenOf(sid))){ deleteScreen(sid); return; }   /* the only screen left: deleteScreen says why, there is nothing to ask */
  const info=_sysGetRowEntity('dest',sid);
  _sysConfirmModal({title:'Delete '+(info.kindLabel||'Row'),bodyHtml:_lbxDelBody('dest',info),confirmLabel:'Delete',destructive:true,onConfirm:function(){ deleteScreen(sid); }});
}
