/* ═══ gui/colour-window.js ═══ the colour window ═══ */
// ---- Full HSV Color Picker ----
let colorPopTarget=null;
let _cpH=0,_cpS=0,_cpV=0,_cpA=1; // current HSV+alpha state
let _cpModalMode=false;

function openLabelColorPicker(swatchEl, label){
  const entry=CONTENT.find(c=>c.l===label)||_srcLib(label);
  if(!entry)return;

  // Close the layer panel before opening color picker
  closeLayerPanel();

  cpSetFromHex(_ccOf(entry));   /* 16ku-colours: open on the colour in force, not the array's */
  _cpA=1;

  colorPopTarget={labelEntry:entry, swatchEl};

  const hdr=document.getElementById('color-pop-header');
  const lbl=document.getElementById('cp-label');
  hdr.style.display='flex';
  lbl.textContent='Label color: '+label;

  const r=swatchEl.getBoundingClientRect();
  const pop=document.getElementById('color-pop');
  pop.style.display='block';            // show first so offsetWidth/Height are real
  const pw=pop.offsetWidth||268, ph=pop.offsetHeight||440;
  if(!r.width&&!r.height){
    // swatch was inside the just-closed layer panel (detached -> zero rect):
    // center the picker instead of parking it in the corner.
    pop.style.left=Math.max(8,Math.round((window.innerWidth-pw)/2))+'px';
    pop.style.top=Math.max((typeof _topbarSafeTop==='function')?_topbarSafeTop():8,Math.round((window.innerHeight-ph)/2))+'px';
  } else {
    let _l=Math.min(r.right+8,window.innerWidth-pw-8); _l=Math.max(8,_l);
    let _t=Math.max(_topbarSafeTop(),Math.min(r.top,window.innerHeight-ph-8));
    pop.style.left=_l+'px';
    pop.style.top=Math.max(8,_t)+'px';
  }
  requestAnimationFrame(()=>{cpDrawSpectrum();cpUpdateCursor();cpUpdateHueThumb();cpUpdateAlpha();cpUpdateInputs();});
}

function cpDrawSpectrum(){
  const canvas=document.getElementById('cp-spec-canvas');
  if(!canvas)return;
  const ctx=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height;
  // Hue base color
  const [hr,hg,hb]=hsvToRgb(_cpH,1,1);
  const hueCol=`rgb(${hr},${hg},${hb})`;
  // White to hue gradient (saturation)
  const gradS=ctx.createLinearGradient(0,0,W,0);
  gradS.addColorStop(0,'#fff');
  gradS.addColorStop(1,hueCol);
  ctx.fillStyle=gradS;
  ctx.fillRect(0,0,W,H);
  // Transparent to black gradient (value)
  const gradV=ctx.createLinearGradient(0,0,0,H);
  gradV.addColorStop(0,'rgba(0,0,0,0)');
  gradV.addColorStop(1,'#000');
  ctx.fillStyle=gradV;
  ctx.fillRect(0,0,W,H);
}

function cpUpdateCursor(){
  const cursor=document.getElementById('cp-cursor');
  const canvas=document.getElementById('cp-spec-canvas');
  if(!cursor||!canvas)return;
  cursor.style.left=(_cpS*canvas.width)+'px';
  cursor.style.top=((1-_cpV)*canvas.height)+'px';
}

function cpUpdateHueThumb(){
  const thumb=document.getElementById('cp-hue-thumb');
  if(thumb) thumb.style.left=(_cpH/360*100)+'%';
}

function cpUpdateAlpha(){
  const thumb=document.getElementById('cp-alpha-thumb');
  const fill=document.getElementById('cp-alpha-fill');
  const [r,g,b]=hsvToRgb(_cpH,_cpS,_cpV);
  if(thumb) thumb.style.left=(_cpA*100)+'%';
  if(fill) fill.style.background=`linear-gradient(to right,transparent,rgb(${r},${g},${b}))`;
}

function cpUpdateInputs(){
  const [r,g,b]=hsvToRgb(_cpH,_cpS,_cpV);
  const hex=rgbToHex(r,g,b);
  const hexEl=document.getElementById('cp-hex');
  const rEl=document.getElementById('cp-r');
  const gEl=document.getElementById('cp-g');
  const bEl=document.getElementById('cp-b');
  const aEl=document.getElementById('cp-a');
  const prev=document.getElementById('cp-preview');
  if(hexEl&&document.activeElement!==hexEl) hexEl.value=hex;
  if(rEl&&document.activeElement!==rEl) rEl.value=r;
  if(gEl&&document.activeElement!==gEl) gEl.value=g;
  if(bEl&&document.activeElement!==bEl) bEl.value=b;
  if(aEl&&document.activeElement!==aEl) aEl.value=Math.round(_cpA*100);
  if(prev) prev.style.background=`rgba(${r},${g},${b},${_cpA})`;
  _bgsRowSync();   /* 16li-bgsrc: IMAGE · VIDEO · SOURCE only on a destination's BG */
}

function cpRefresh(){cpDrawSpectrum();cpUpdateCursor();cpUpdateHueThumb();cpUpdateAlpha();cpUpdateInputs();}

function cpSetFromHex(hex){
  try{
    const [r,g,b]=hexToRgb(hex);
    [_cpH,_cpS,_cpV]=rgbToHsv(r,g,b);
    cpRefresh();
  }catch(e){}
}

function cpQuickPick(hex){cpSetFromHex(hex);}

function cpApply(){
  /* 16ku-colours: for the ✎ swatch the setter (setContentColor) decides whether the show changed and pushes
     the step itself, so the picker must not push one first — an Apply on the colour already in force has to
     leave the undo stack alone. Every other target keeps the step the picker has always pushed. */
  const _cpLbl=!!(colorPopTarget&&colorPopTarget.labelEntry&&typeof colorPopTarget.onApply!=='function'&&!_cpModalMode);
  if(!_cpLbl) pushUndo();
  const [r,g,b]=hsvToRgb(_cpH,_cpS,_cpV);
  const hex=rgbToHex(r,g,b);
  if(colorPopTarget&&typeof colorPopTarget.onApply==='function'){   // 16fq callback mode (layer FX colours)
    const cb=colorPopTarget.onApply, a=_cpA;
    closeColorPop();
    cb(hex,a);
    return;
  }
  if(_cpModalMode){
    pickModalColor(hex);
    _cpModalMode=false;
    closeColorPop();
  } else if(colorPopTarget){
    // Save BG name if this is a preset override
    const pid=colorPopTarget.pid;
    const sid=colorPopTarget.sid; let fresh='';
    if(pid){
      const nameInp=document.getElementById('cp-name');
      if(nameInp){ const nm=nameInp.value.trim(); fresh=(nm&&_srcNameOrder().indexOf(nm)<0&&_srcNamesAll().indexOf(nm)<0)?nm:''; setBgName(pid,sid,nameInp.value); }
    }
    setScreenColor(sid,hex,pid);
    if(fresh&&_srcHex(hex)!=='#1a1a1a') srcColourSet(fresh,hex);   /* 16mb-onecol: a new name given together with a colour is a source of that colour; the dark of an empty destination is none (_lsBgInfo) */
  }
}

function cpBuildSwatches(){
  const el=document.getElementById('cp-swatches');
  if(!el)return;
  el.innerHTML=SCREEN_COLORS.filter(c=>c.c!=='__upload__').map(c=>
    `<div onclick="cpQuickPick('${c.c}')" title="${c.n}" style="width:14px;height:14px;border-radius:3px;background:${c.c};cursor:pointer;border:1px solid rgba(255,255,255,.15)"></div>`
  ).join('');
}

function cpBindEvents(){
  // Pointer normaliser — works for both mouse and touch events.
  function _cpPt(e){ const t=(e.touches&&e.touches[0])||(e.changedTouches&&e.changedTouches[0]); return t||e; }
  // Bind a drag (mouse + touch) on an element to a pick callback. Touch
  // support lets the full-screen mobile cable-colour editor actually work.
  function _cpDrag(el, pick){
    function start(e){
      pick(_cpPt(e));
      function mv(e2){ pick(_cpPt(e2)); if(e2.cancelable) e2.preventDefault(); }
      function up(){
        window.removeEventListener('mousemove',mv);window.removeEventListener('mouseup',up);
        window.removeEventListener('touchmove',mv);window.removeEventListener('touchend',up);window.removeEventListener('touchcancel',up);
      }
      window.addEventListener('mousemove',mv);window.addEventListener('mouseup',up);
      window.addEventListener('touchmove',mv,{passive:false});window.addEventListener('touchend',up);window.addEventListener('touchcancel',up);
      if(e.type==='touchstart'&&e.cancelable) e.preventDefault();
    }
    el.addEventListener('mousedown',start);
    el.addEventListener('touchstart',start,{passive:false});
  }

  // Spectrum drag
  const spec=document.getElementById('cp-spectrum');
  _cpDrag(spec, function(p){
    const r=spec.getBoundingClientRect();
    _cpS=Math.max(0,Math.min(1,(p.clientX-r.left)/r.width));
    _cpV=Math.max(0,Math.min(1,1-(p.clientY-r.top)/r.height));
    cpRefresh();
  });

  // Hue drag
  const hueTrack=document.getElementById('cp-hue-track');
  _cpDrag(hueTrack, function(p){
    const r=hueTrack.getBoundingClientRect();
    _cpH=Math.max(0,Math.min(360,(p.clientX-r.left)/r.width*360));
    cpRefresh();
  });

  // Alpha drag
  const alphaTrack=document.getElementById('cp-alpha-track');
  _cpDrag(alphaTrack, function(p){
    const r=alphaTrack.getBoundingClientRect();
    _cpA=Math.max(0,Math.min(1,(p.clientX-r.left)/r.width));
    cpRefresh();
  });

  // Hex input
  document.getElementById('cp-hex').addEventListener('input',e=>{
    const v=e.target.value;
    if(/^#[0-9a-fA-F]{6}$/.test(v)) cpSetFromHex(v);
  });
  // RGB inputs
  ['r','g','b'].forEach(ch=>{
    document.getElementById('cp-'+ch).addEventListener('input',()=>{
      const r=parseInt(document.getElementById('cp-r').value)||0;
      const g=parseInt(document.getElementById('cp-g').value)||0;
      const b=parseInt(document.getElementById('cp-b').value)||0;
      [_cpH,_cpS,_cpV]=rgbToHsv(r,g,b);
      cpRefresh();
    });
  });
  // Alpha input
  document.getElementById('cp-a').addEventListener('input',e=>{
    _cpA=Math.max(0,Math.min(1,(parseInt(e.target.value)||0)/100));
    cpRefresh();
  });
}

// [MISSING: specPick]

// [MISSING: huePick]

// [MISSING: alphaPick]

function openColorPop(e,sid,pid){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop: no BG */
  colorPopTarget={sid,pid:pid||null};
  const s=screens.find(x=>x.id===sid);
  if(!s) return;   // stale sid — destination no longer exists (e.g. undone away)
  _bgsOpen();   /* 16li-bgsrc */
  const isFirst=!pid||presets[0]&&presets[0].id===pid;
  const activeColor=pid?(getPColor(pid,sid)||s.color):s.color;

  // Init HSV from current color
  cpSetFromHex(activeColor||'#1a1a1a');
  _cpA=1;

  // Header label
  const hdr=document.getElementById('color-pop-header');
  const lbl=document.getElementById('cp-label');
  if(!isFirst&&pid&&(getPColor(pid,sid)||getPBg(pid,sid))){
    hdr.style.display='flex';
    lbl.innerHTML=`Preset override <span onclick="clearPresetColor('${sid}','${pid}')" style="color:var(--n-cyan);cursor:pointer;margin-left:6px">↺ Reset</span>`;
  } else if(!isFirst&&pid){
    hdr.style.display='flex';
    lbl.textContent='Override for this preset';
  } else {
    hdr.style.display='flex';
    lbl.textContent='Preset Background';
  }

  // BG Name field — shown for any preset (pid present), hidden for global default (no pid)
  const nameRow=document.getElementById('cp-name-row');
  const nameInp=document.getElementById('cp-name');
  if(nameRow&&nameInp){
    if(pid){
      nameRow.style.display='block';
      nameInp.value=getBgName(pid,sid);
      setTimeout(()=>nameInp.focus(),50);
    } else {
      nameRow.style.display='none';
      nameInp.value='';
    }
  }

  const pop=document.getElementById('color-pop');
  const r=e.target.getBoundingClientRect();
  pop.style.display='block';            // show first so offsetWidth/Height are real
  const pw=pop.offsetWidth||268, ph=pop.offsetHeight||440;
  // Never tuck the picker's header under the sticky view bar — clamp every
  // branch to the toolbar-safe top (UX sweep 2026-07-09: title/BG-name/close
  // were opening buried beneath the nav).
  const _safeT=(typeof _topbarSafeTop==='function')?_topbarSafeTop():8;
  if(!r.width&&!r.height){
    // anchor was inside a just-closed panel (detached -> zero rect): center it
    pop.style.left=Math.max(8,Math.round((window.innerWidth-pw)/2))+'px';
    pop.style.top=Math.max(_safeT,Math.round((window.innerHeight-ph)/2))+'px';
  } else {
    let _l=Math.min(r.left,window.innerWidth-pw-8); _l=Math.max(8,_l);
    let _t=r.bottom+4;
    if(_t+ph>window.innerHeight-8) _t=r.top-ph-4;        // no room below -> flip above the swatch
    if(_t<_safeT) _t=Math.max(_safeT,window.innerHeight-ph-8);   // clamp below the toolbar
    _t=Math.max(_safeT,_t);
    pop.style.left=_l+'px';
    pop.style.top=_t+'px';
  }
  e.stopPropagation();
  requestAnimationFrame(()=>{cpDrawSpectrum();cpUpdateCursor();cpUpdateHueThumb();cpUpdateAlpha();cpUpdateInputs();});
}




function closeColorPop(){
  if(typeof _homeClearOpen==='function') _homeClearOpen();   // 16go
  const pop=document.getElementById('color-pop');
  pop.style.display='none';
  // 16fq: undo the callback-mode chrome (hidden Image button, raised z-index)
  const _ab=document.getElementById('cp-apply'); const _ib=_ab&&_ab.previousElementSibling; if(_ib) _ib.style.display='';
  pop.style.zIndex='500';
  colorPopTarget=null;
  try{ _cpModalMode=false; }catch(e){}   /* 16kt-sic: closed without Apply (the x, Escape, a press outside): the NEXT Apply must not go to Add Destination's colour */
  _bgsRowSync();   /* 16li-bgsrc */
}

function openModalColorPicker(){
  // Temporarily wire cpApply to set modal color instead
  _cpModalMode=true;
  cpSetFromHex(selModalColor||'#1a1a1a');
  _cpA=1;
  const hdr=document.getElementById('color-pop-header');
  const lbl=document.getElementById('cp-label');
  if(lbl) lbl.textContent='Destination color';
  hdr.style.display='flex';
  colorPopTarget=null; // modal mode
  const pop=document.getElementById('color-pop');
  const btn=document.querySelector('#mbox button[onclick="openModalColorPicker()"]');
  const r=btn?btn.getBoundingClientRect():{left:300,bottom:300};
  pop.style.left=Math.min(r.left,window.innerWidth-252)+'px';
  pop.style.top=Math.min(r.bottom+4,window.innerHeight-380)+'px';
  pop.style.display='block';
  pop.style.top=Math.max(8,Math.min(r.bottom+4,window.innerHeight-(pop.offsetHeight||407)-8))+'px';   /* 16kp-sfk: from the real height */
  requestAnimationFrame(()=>{cpDrawSpectrum();cpUpdateCursor();cpUpdateHueThumb();cpUpdateAlpha();cpUpdateInputs();});
}
