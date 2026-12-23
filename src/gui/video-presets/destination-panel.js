/* ═══ gui/video-presets/destination-panel.js ═══ Video Presets, what is drawn: Destination Properties, the blend window, resolution picker of a destination, approval pills ═══ */

/* ══ 16ll-blendpop (Omar 2026-10-12/13, mock-up approved): the blend options pop-up in the Destination Properties window's style
   (the CSS block of the same name at the end of the stylesheet). openBlendPopup builds: the .pm-hdr header (strip, BLEND ZONE, the
   members' names, the plain red close square), the preview drawn like the Video Presets canvas (_BZP_BOX boxes with the canvas's
   .screen-lbl name tags on its checkerboard, the orange hatch as before), BLEND · <preset code> (the switch, Blend Amount, Blend
   Percent: this preset), RESOLUTION · all presets (the Res rows), one grid for every box, no tick (the % box's colour and title are the
   guide), Break Blend as .pm-btn-danger. Every id, data-* and handler the pop-up had is kept (#blend-popup, #blend-popup-px / -pct /
   -cb / -cbtip / -tip, setBlendPx, setBlendPctFromPopup, setDestResFromPopup, breakBlend, _cbToggle). ══ */
var _BZP_BOX='background:#0d0e0f;border:1px solid var(--n-line);border-radius:3px;overflow:hidden';
var _BZP_TAG='font-size:8px;font-weight:700;letter-spacing:.02em;text-overflow:ellipsis';
/* ══ 16lg-blend-fix2 (r16lo, Omar 2026-10-08 ~14:10: "disable this possibility when a blend has merged two destinations") ══
   R1 while a destination is a member (master or slave) of ONE combined screen (switched on), its Rotation cannot be changed anywhere.
      Destination Properties (the only rotation control the page shows: Simple and Advanced open the same window, from the canvas, the
      table, the layer strip and the Layers list) greys its Rotation box with its Paste and Reset (Copy stays: it changes nothing) and
      says why in the app's tooltip; Apply, Enter, a paste or a reset leave the rotation as it is: setRotationSmart refuses (every
      rotation edit comes through it), and so do the old Advanced rotate handle and its C / P / R (unreachable since 16hu). On the first
      preset a rotation is show-wide, so it is refused there too when it would turn the destination in a preset without its own rotation
      where it is part of one combined screen. Switching One combined screen off, Break Blend or moving the destinations apart makes it
      available again at once (_cbRotSync, at every draw, keeps an open window in step). Not changed: setRotation (the data setter), a
      group with a turned member (16lg-blend-fix D4, not combined: its rotation stays free), full stacks, groups switched off, the
      phone (frozen: nothing is combined there). ══ */
var _CB_ROT_OFF='Rotation is off while this destination is blended into one combined screen';
/* ── one picture: a file picker, the picture scaled down to 1600 px on its longest side and kept as a JPEG in the show ── */
function _bdPickImage(cb){
  var old=document.getElementById('lbbd-file'); if(old) old.remove();
  var inp=document.createElement('input'); inp.type='file'; inp.accept='image/*'; inp.id='lbbd-file';
  inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
  document.body.appendChild(inp);
  inp.addEventListener('change',function(){ var f=inp.files&&inp.files[0]; inp.remove(); if(f) _bdImgFromFile(f,cb); });
  inp.click();
}
function _bdImgFromFile(f,cb){
  var fail=function(){ showAlert({variant:'warning',title:'Couldn’t read the picture',message:'That file could not be opened as a picture. Try a JPEG or PNG.'}); };
  if(String(f.type||'').indexOf('image')!==0&&!/\.(png|jpe?g|gif|webp|bmp)$/i.test(f.name||'')){ fail(); return; }
  var rd=new FileReader();
  rd.onerror=fail;
  rd.onload=function(){
    var img=new Image();
    img.onerror=fail;
    img.onload=function(){
      var w=img.naturalWidth||img.width, h=img.naturalHeight||img.height; if(!(w>0&&h>0)){ fail(); return; }
      var k=Math.min(1,_BD_IMG_MAX/Math.max(w,h)), cw=Math.max(1,Math.round(w*k)), ch=Math.max(1,Math.round(h*k));
      var c=document.createElement('canvas'); c.width=cw; c.height=ch; var g=c.getContext('2d');
      g.fillStyle=_BD_SHADE; g.fillRect(0,0,cw,ch); g.drawImage(img,0,0,cw,ch);
      var url=''; try{ url=c.toDataURL('image/jpeg',_BD_IMG_Q); }catch(e){ fail(); return; }
      cb(url,{w:cw,h:ch,srcW:w,srcH:h});
    };
    img.src=rd.result;
  };
  rd.readAsDataURL(f);
}
function _bdImgBtns(img,pick,clear,label){
  return '<button type="button" class="lbbd-imgbtn" onclick="event.stopPropagation();'+pick+'" title="'+(img?'Replace the backdrop picture':'Add a picture of the backdrop: it fills the backdrop on every preset and in the Look Book')+'" aria-label="'+(img?'Replace the backdrop picture':'Add a backdrop picture')+(label?', '+label:'')+'">'
    +(img?'<span class="lbbd-thumb" style="background-image:url('+img+')"></span>Replace':'+ Image')+'</button>'
    +(img?'<button type="button" class="lbbd-imgx" onclick="event.stopPropagation();'+clear+'" title="Remove the picture" aria-label="Remove the backdrop picture">×</button>':'');
}
function _bdPropsRefresh(sid){ var pop=document.getElementById('screen-panel'); if(!pop||pop.dataset.sid!==sid||!pop._bdImgBlock) return; var b=pop.querySelector('#lbbd-pimg'); if(b) b.outerHTML=pop._bdImgBlock(); }
/* ── (L2) ADD › Destination: a new destination's name is refused like a rename (16kz-answers (C)); the box gets its own name back ── */
function _kzAddNameRefused(){
  var el=document.getElementById('ms-n'); if(!el) return false;
  var n=String(el.value||'').trim()||'Destination', w=_kzOutTaken(null)[n.toLowerCase()]; if(!w) return false;
  el.value=_r4fNewDest(); try{ el.focus(); el.select(); }catch(e){}
  _kzNameInUse(n,w);
  return true;
}
function _bzpCbSync(pid,aSid){
  var sw=document.getElementById('blend-popup-cb'), tip=document.getElementById('blend-popup-cbtip'); if(!sw) return;
  var tmp=document.createElement('div'); tmp.innerHTML=_cbSwitchHTML(pid,aSid);
  var nsw=tmp.querySelector('#blend-popup-cb'), ntip=tmp.querySelector('#blend-popup-cbtip');
  if(!nsw){ _refreshBlendPopup(); return; }
  sw.setAttribute('aria-checked',nsw.getAttribute('aria-checked')); sw.setAttribute('title',nsw.getAttribute('title')||'');
  var a=sw.querySelectorAll('.lb-seg-btn'), b=nsw.querySelectorAll('.lb-seg-btn');
  for(var i=0;i<a.length&&i<b.length;i++) a[i].className=b[i].className;
  if(tip&&ntip) tip.innerHTML=ntip.innerHTML;
}
function openBlendPopup(pid, aSid, bSid, ev){
  if(ev && ev.stopPropagation) ev.stopPropagation();
  closeBlendPopup();
  const a = screens.find(x => x.id === aSid);
  const b = screens.find(x => x.id === bSid);
  if(!a || !b) return;
  const p = presets.find(x => x.id === pid);
  if(!p || !p.positions) return;
  const pa = p.positions[aSid] || {x:0,y:0};
  const pb = p.positions[bSid] || {x:0,y:0};
  const ea = (typeof getEffectiveDims === 'function') ? getEffectiveDims(a, pid) : {w:parseInt(a.w), h:parseInt(a.h)};
  const eb = (typeof getEffectiveDims === 'function') ? getEffectiveDims(b, pid) : {w:parseInt(b.w), h:parseInt(b.h)};
  // Identify left vs right by current x (top vs bottom for a top / bottom blend)
  const _bzV = _blendAxisOf(pa,pb,ea,eb)==='y';
  const aIsLeft = _bzV ? (pa.y <= pb.y) : (pa.x <= pb.x);
  const leftSid = aIsLeft ? aSid : bSid;
  const rightSid = aIsLeft ? bSid : aSid;
  const leftName = (aIsLeft ? a : b).name || leftSid;
  const rightName = (aIsLeft ? b : a).name || rightSid;
  const leftPos = aIsLeft ? pa : pb;
  const rightPos = aIsLeft ? pb : pa;
  const leftDims = aIsLeft ? ea : eb;
  const rightDims = aIsLeft ? eb : ea;
  const blendPx = _bzV ? ((leftPos.y + leftDims.h) - rightPos.y) : ((leftPos.x + leftDims.w) - rightPos.x);
  if(blendPx <= 0) return;

  // Mini preview: scale total span into ~PREVIEW_W px wide
  const PREVIEW_W = 190;
  const PREVIEW_H_MAX = 70;
  const totalW = (rightPos.x + rightDims.w) - leftPos.x;
  const totalH = _bzV ? Math.max(leftDims.h, (rightPos.y + rightDims.h) - leftPos.y) : Math.max(leftDims.h, rightDims.h);
  const scale = Math.min(PREVIEW_W / totalW, PREVIEW_H_MAX / totalH);
  const wL = Math.max(1, Math.round(leftDims.w * scale));
  const hL = Math.max(1, Math.round(leftDims.h * scale));
  const wR = Math.max(1, Math.round(rightDims.w * scale));
  const hR = Math.max(1, Math.round(rightDims.h * scale));
  const rxOff = Math.round((rightPos.x - leftPos.x) * scale);
  const ryOff = Math.round((rightPos.y - leftPos.y) * scale);
  const ovW = Math.max(1, Math.round((_bzV ? (Math.min(pa.x+ea.w,pb.x+eb.w)-Math.max(pa.x,pb.x)) : blendPx) * scale));
  const ovH = Math.max(1, Math.round((_bzV ? blendPx : Math.min(leftDims.h, rightDims.h)) * scale));
  const previewW = Math.max(wL, rxOff + wR);
  const previewH = Math.max(hL, ryOff + hR);
  const previewHtml = ''
    + '<div style="position:relative;width:'+previewW+'px;height:'+previewH+'px">'
      + '<div style="position:absolute;left:0;top:0;width:'+wL+'px;height:'+hL+'px;'+_BZP_BOX+'"><div class="screen-lbl" style="'+_BZP_TAG+'">'+_esc(leftName)+'</div></div>'   /* 16ll-blendpop: the canvas's screens */
      + '<div style="position:absolute;left:'+rxOff+'px;top:'+ryOff+'px;width:'+wR+'px;height:'+hR+'px;'+_BZP_BOX+'"><div class="screen-lbl" style="'+_BZP_TAG+'">'+_esc(rightName)+'</div></div>'
      + '<div style="position:absolute;left:'+(_bzV?Math.max(0,rxOff):rxOff)+'px;top:'+Math.max(0, ryOff)+'px;width:'+ovW+'px;height:'+ovH+'px;background:repeating-linear-gradient(45deg,rgba(255,120,0,.55) 0px,rgba(255,120,0,.55) 2px,transparent 2px,transparent 5px);border:1px solid rgba(255,138,61,.7);pointer-events:none;border-radius:1px"></div>'
    + '</div>';

  const popup = document.createElement('div');
  popup.className = 'bzp';   /* 16ll-blendpop: was blend-popup (its old rules stay, unused) */
  popup.id = 'blend-popup';
  popup.onclick = function(e){ e.stopPropagation(); };
  // 2026-06-04: find the blend group containing this pair so we can
  // list resolution editors for every member (2-screen blend → 2 rows;
  // chain blend → 3+ rows).
  const _bgList = (typeof _bgGroups === 'function') ? _bgGroups(p.positions, pid) : [];
  let groupMembers = [aSid, bSid];
  for(const g of _bgList){
    if(g.length > 1 && (g.includes(aSid) || g.includes(bSid))){
      groupMembers = g.slice();
      break;
    }
  }
  // Sort members left-to-right by current x in this preset
  groupMembers.sort((a, b) => {
    const ax = (p.positions[a] || {x:0}).x;
    const bx = (p.positions[b] || {x:0}).x;
    return ax - bx;
  });

  // Compute blend percent (matches the _blendPercent helper's math:
  // pct of overlap relative to the smaller of the two destinations' widths).
  const minW = _bzV ? Math.min(ea.h, eb.h) : Math.min(ea.w, eb.w);
  const blendPct = minW > 0 ? Math.round(blendPx / minW * 100) : 0;
  const _bzGd = _blendGuide(blendPct);

  // Build per-member resolution rows
  let resRowsHtml = '';
  groupMembers.forEach((id, i) => {
    const sc = screens.find(x => x.id === id);
    if(!sc) return;
    const name = sc.name || ('D' + (i + 1));
    const wVal = parseInt(sc.w) || 0;
    const hVal = parseInt(sc.h) || 0;
    resRowsHtml += ''   /* 16ll-blendpop: four cells of the pop-up's one grid */
      + '<span class="bzp-lbl" title="' + _esc(name) + ' Res">' + _esc(name) + ' Res</span>'
      + '<input type="number" min="1" value="' + wVal + '" data-sid="' + id + '" data-pid="' + pid + '" data-asid="' + aSid + '" data-bsid="' + bSid + '" onchange="setDestResFromPopup(this,\'w\')" aria-label="' + _esc(name) + ' width (px)">'
      + '<span class="bzp-x">\u00d7</span>'
      + '<input type="number" min="1" value="' + hVal + '" data-sid="' + id + '" data-pid="' + pid + '" data-asid="' + aSid + '" data-bsid="' + bSid + '" onchange="setDestResFromPopup(this,\'h\')" aria-label="' + _esc(name) + ' height (px)">'
      + '<span class="bzp-unit">PX</span>';
  });

  const _bzpNames = groupMembers.map(id => { const sc = screens.find(x => x.id === id); return _esc(sc ? (sc.name || id) : id); }).join(' + ');
  popup.innerHTML = ''   /* 16ll-blendpop: the Destination Properties window's header, sections and one grid; no tick */
    + '<div class="pm-hdr"><div class="pm-strip"></div><h3>Blend Zone</h3><span class="pm-meta" title="' + _bzpNames + '">' + _bzpNames + '</span><div class="pm-dot"></div>'
      + '<button class="pm-close" onclick="closeBlendPopup()" title="Close blend options" aria-label="Close blend options"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"></line><line x1="20" y1="4" x2="4" y2="20"></line></svg></button></div>'
    + '<div class="bzp-prev">' + previewHtml + '</div>'
    + '<div class="bzp-sec"><i></i>Blend <span>\u00b7 ' + _esc(p.code || '') + '</span></div>'
    + _cbSwitchHTML(pid, aSid)   /* 16lg-blend (R2 / R6): One combined screen */
    + '<div class="bzp-grid" style="margin-top:12px">'
      + '<label class="bzp-lbl" for="blend-popup-px">Blend Amount</label><span></span><span></span>'
      + '<input type="number" min="1" value="' + blendPx + '" id="blend-popup-px" data-pid="' + pid + '" data-asid="' + aSid + '" data-bsid="' + bSid + '" onchange="setBlendPx(this); _refreshBlendPopup()">'
      + '<span class="bzp-unit">PX</span>'
      + '<label class="bzp-lbl" for="blend-popup-pct">Blend Percent</label><span></span><span></span>'
      + '<input type="number" min="0" max="100" step="0.1" value="' + blendPct + '" id="blend-popup-pct" title="' + _bzGd.tip + '" style="color:' + _bzGd.color + ';border-color:' + _bzGd.color + '" data-pid="' + pid + '" data-asid="' + aSid + '" data-bsid="' + bSid + '" onchange="setBlendPctFromPopup(this)">'
      + '<span class="bzp-unit">%</span>'
    + '</div>'
    + '<div id="blend-popup-tip" class="bzp-tip">Recommended: 15-25% of output ' + (_bzV ? 'height' : 'width') + '. Hold Shift to disable snap</div>'
    + '<div class="bzp-block"><div class="bzp-sec"><i></i>Resolution <span>\u00b7 all presets</span></div>'
      + '<div class="bzp-grid">' + resRowsHtml + '</div></div>'
    + '<button class="pm-btn-danger" onclick="breakBlend(\''+pid+'\',\''+aSid+'\',\''+bSid+'\')">Break Blend</button>';
  document.body.appendChild(popup);
  _positionBlendPopup(pid, aSid, bSid, popup);
  // Defer click-outside listener so the triggering dblclick doesn't immediately close
  setTimeout(function(){
    document.addEventListener('mousedown', _blendPopupOutsideClick);
    document.addEventListener('keydown', _blendPopupEsc);
  }, 0);
}

function _positionBlendPopup(pid, aSid, bSid, popup){
  let overlapDiv = document.querySelector('.overlap-vis[data-pid="' + pid + '"][data-asid="' + aSid + '"][data-bsid="' + bSid + '"]');
  if(!overlapDiv){
    overlapDiv = document.querySelector('.overlap-vis[data-pid="' + pid + '"][data-asid="' + bSid + '"][data-bsid="' + aSid + '"]');
  }
  if(!overlapDiv){
    // Fallback: center on viewport
    popup.style.left = '50%';
    popup.style.top = '50%';
    popup.style.transform = 'translate(-50%,-50%)';
    return;
  }
  const r = overlapDiv.getBoundingClientRect();
  popup.style.left = (r.right + 12) + 'px';
  popup.style.top = r.top + 'px';
  const pr = popup.getBoundingClientRect();
  // Flip to left of blend if overflows right edge
  if(pr.right > window.innerWidth - 12){
    popup.style.left = (r.left - pr.width - 12) + 'px';
  }
  // Clamp left edge
  const finalLeft = parseInt(popup.style.left, 10);
  if(isNaN(finalLeft) || finalLeft < 12) popup.style.left = '12px';
  // Clamp bottom
  if(pr.bottom > window.innerHeight - 12){
    popup.style.top = (window.innerHeight - pr.height - 12) + 'px';
  }
  // Clamp top
  if(parseInt(popup.style.top, 10) < 12) popup.style.top = '12px';
}

function _blendPopupOutsideClick(e){
  const popup = document.getElementById('blend-popup');
  if(popup && !popup.contains(e.target)) closeBlendPopup();
}
/* 16lm-pxcap (the full test's major 6, Omar 2026-10-14 "build it"): a blend typed in PX (the canvas box, or the blend options
   pop-up's PX or %) is at most the narrower destination's width less 1 px (its height for a top / bottom blend, which
   _setBlendPxY already held to that without a word). Before, 5000 px on a 1920 pair put RIGHT to the left of LEFT, onto other
   destinations, and the combined screen was gone, with no message. A bigger number is set to the most, and a short note says
   so. The blend options pop-up sits above the app's windows: it closes for the note and opens again after it. Desktop only. */
function _blendPxCap(pid,sa,sb,pa,pb,px){
  const da=getEffectiveDims(sa,pid), db=getEffectiveDims(sb,pid), y=_blendAxisOf(pa,pb,da,db)==='y';
  const side=y?Math.min(da.h,db.h):Math.min(da.w,db.w), most=Math.max(0,side-1);
  if(!(px>most)) return px;
  const back=!!document.getElementById('blend-popup'); if(back) closeBlendPopup();
  const again=back?function(){ setTimeout(function(){ if(!document.getElementById('blend-popup')) openBlendPopup(pid,sa.id,sb.id); },10); }:null;
  if(typeof showAlert==='function') showAlert({variant:'info',title:'Blend too big',message:'A blend can be at most '+most+' px here: the '+(y?'shorter':'narrower')+' destination is '+side+' px '+(y?'high':'wide')+'. The blend is set to '+most+' px.',onConfirm:again,onCancel:again});
  return most;
}
function _cbRotTip(pid,q){ return _CB_ROT_OFF+((q&&q.id!==pid)?' in '+(q.code||'another preset')+' (a rotation set on the first preset turns it in every preset without its own)':'')+'. To rotate it, switch One combined screen off or break the blend (double-click the blend zone or its % chip).'; }
/* Destination Properties' Rotation row, greyed or not as the destination stands now (pop: the window being built, else the open one) */
function _cbRotSync(pop){
  pop=pop||document.getElementById('screen-panel'); if(!pop||!pop.dataset) return;
  const rIn=pop.querySelector('#sp-rot'), row=rIn&&rIn.parentElement; if(!row) return;
  const q=_cbRotLock(pop.dataset.pid,pop.dataset.sid), tip=q?_cbRotTip(pop.dataset.pid,q):'';
  if(rIn.disabled===!!q&&(row.dataset.cbRot||'')===tip) return;
  row.dataset.cbRot=tip; rIn.disabled=!!q; rIn.style.opacity=q?'.45':''; rIn.style.pointerEvents=q?'none':'';
  if(q){ row.setAttribute('title',tip); row.style.cursor='not-allowed'; } else { row.removeAttribute('title'); delete row.dataset.tip; row.style.cursor=''; }
  const lb=row.querySelector('[data-sp-flash="rot"]'); if(lb) lb.style.opacity=q?'.45':'';
  row.querySelectorAll('[data-sp-key="rot"][data-sp-tool="paste"],[data-sp-key="rot"][data-sp-tool="reset"]').forEach(function(b){
    if(b.dataset.cbT===undefined) b.dataset.cbT=b.getAttribute('title')||b.dataset.tip||'';
    b.disabled=!!q; b.style.opacity=q?'.35':''; b.style.pointerEvents=q?'none':'';
    if(q){ b.setAttribute('aria-disabled','true'); b.setAttribute('title',tip); } else { b.removeAttribute('aria-disabled'); b.setAttribute('title',b.dataset.cbT); }
  });
}
function _cbSwitchHTML(pid,aSid){
  const p=presets.find(function(x){ return x.id===pid; }); const g=p?_cbGroupOf(p,aSid):null; if(!g) return '';   /* a full stack, a rotated member: no switch, as before */
  const on=_cbOnG(p,g), m=_esc(_cbName(p,g.master)), others=g.ids.filter(function(id){ return id!==g.master; }).map(function(id){ return _esc(_cbName(p,id)); }).join(', ');
  const sz=g.rect.w+' × '+g.rect.h;
  return '<div class="bzp-row">'   /* 16ll-blendpop: the app's sliding switch (.lb-seg), still the role="switch" button it was */
    +'<label class="bzp-lbl" for="blend-popup-cb">One combined screen</label>'
    +'<button type="button" class="lb-seg bzp-cb" data-seg="blend-cb" id="blend-popup-cb" role="switch" aria-checked="'+on+'" onclick="_bzpCb(event,\''+pid+'\',\''+aSid+'\')" title="'+(on?'On: switch off to give every destination its own BG and layers again':'Off: switch on to make '+m+' the master of one '+sz+' screen')+'">'
      +'<span class="lb-seg-btn'+(on?'':' on')+'" data-v="0">OFF</span><span class="lb-seg-btn'+(on?' on':'')+'" data-v="1">ON</span></button>'
    +'</div>'
    +'<div id="blend-popup-cbtip" class="bzp-tip">'
    +(on?(m+'’s BG and layers cover the whole '+sz+' screen; '+others+' '+(g.ids.length>2?'are':'is')+' greyed (own BG and layers kept, hidden).')
        :('Each destination shows its own BG and layers. On: '+m+' becomes the master of one '+sz+' screen.'))
    +'</div>';
}
function _spToolsHTML(key,what){
  const b=function(a,t){ return '<button type="button" data-sp-tool="'+a+'" data-sp-key="'+key+'" title="'+t+'" aria-label="'+t+'" onclick="event.stopPropagation();_spTool(\''+a+'\',\''+key+'\')">'+_FS_TOOLS_SVG[a]+'</button>'; };
  return '<span class="lfx-tools" style="display:inline-flex;flex-shrink:0;margin-left:auto" onclick="event.stopPropagation()">'+b('copy','Copy '+what)+b('paste','Paste '+what)+b('reset','Reset '+what+' to what it was when this window opened')+'</span>';
}
function _spFlash(pop,key,msg){
  const t=pop&&pop.querySelector('[data-sp-flash="'+key+'"]'); if(!t) return;
  const orig=t.dataset.orig||t.textContent; t.dataset.orig=orig; t.textContent=msg; t.style.color='var(--n-cyan)';   /* same idiom as _lfxFlash: the row label answers */
  clearTimeout(t._fl); t._fl=setTimeout(function(){ t.textContent=orig; t.style.color=''; },1000);
}
function _spAspectSync(pop){
  const el=pop&&pop.querySelector('#sp-aspect'); if(!el) return;
  const a=_destAspect(pop.querySelector('#sp-w').value, pop.querySelector('#sp-h').value);
  el.textContent=a?('Aspect '+a):'';
}
function _spRefresh(pop){
  if(!pop||!pop.isConnected) return;
  const pid=pop.dataset.pid, sid=pop.dataset.sid;
  const s=screens.find(x=>x.id===sid), p=presets.find(x=>x.id===pid); if(!s||!p) return;
  const pos=(p.positions&&p.positions[sid])||{x:0,y:0};
  const set=function(id,v){ const el=pop.querySelector(id); if(el) el.value=v; };
  set('#sp-w',s.w); set('#sp-h',s.h); set('#sp-x',pos.x); set('#sp-y',pos.y); set('#sp-rot',getRotation(pid,sid));
  _spAspectSync(pop);
}
/* Called once by openScreenPanel after the form is built: adds the tools, the aspect read-out and the EDID note. */
function _spInstallExtras(pop,pid,sid){
  const s=screens.find(x=>x.id===sid), p=presets.find(x=>x.id===pid); if(!pop||!s||!p) return;
  const pos=(p.positions&&p.positions[sid])||{x:0,y:0};
  pop._spOrig={w:parseInt(s.w),h:parseInt(s.h),x:pos.x,y:pos.y,rot:getRotation(pid,sid)};
  const wIn=pop.querySelector('#sp-w'), hIn=pop.querySelector('#sp-h'), xIn=pop.querySelector('#sp-x'), rIn=pop.querySelector('#sp-rot');
  const lbl='font-size:11px;color:var(--text3);letter-spacing:.04em';
  const sizeGrid=wIn&&wIn.parentElement&&wIn.parentElement.parentElement;
  const row='display:flex;align-items:center;gap:8px;margin-bottom:6px';
  if(sizeGrid){
    sizeGrid.insertAdjacentHTML('beforebegin','<div style="'+row+'"><span data-sp-flash="size" style="'+lbl+'">Size</span>'
      +'<span id="sp-aspect" title="Aspect ratio of this destination" style="font-size:11px;font-weight:600;color:var(--text2);font-family:var(--font-mono);letter-spacing:.04em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span>'+_spToolsHTML('size','size')+'</div>');
    [wIn,hIn].forEach(function(el){ if(el) el.addEventListener('input',function(){ _spAspectSync(pop); }); });
  }
  const posGrid=xIn&&xIn.parentElement&&xIn.parentElement.parentElement;
  if(posGrid) posGrid.insertAdjacentHTML('beforebegin','<div style="'+row+'"><span data-sp-flash="pos" style="'+lbl+'">Position</span>'+_spToolsHTML('pos','position')+'</div>');
  if(rIn){
    const rl=rIn.previousElementSibling;
    if(rl){ rl.style.display='flex'; rl.style.alignItems='center'; rl.style.gap='8px'; rl.innerHTML='<span data-sp-flash="rot">'+_esc(rl.textContent.trim())+'</span>'+_spToolsHTML('rot','rotation'); }
    rIn.parentElement.insertAdjacentHTML('afterend','<div style="margin-top:8px"><div style="'+lbl+';margin-bottom:4px">EDID Note</div>'
      +'<input id="sp-edid" type="text" maxlength="160" placeholder="EDID note for this destination in this preset\u2026" value="'+_esc(getEdidNote(pid,sid))+'"'
      +' style="width:100%;font-size:12px;padding:7px 10px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:var(--text);outline:none;box-sizing:border-box;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);transition:all .15s;font-family:inherit"'
      +' data-fx="orange-c" aria-label="EDID note for this destination in this preset"></div>');
  }
  _spAspectSync(pop);
  _cbRotSync(pop);   /* 16lg-blend-fix2 (R1): greyed while the destination is part of one combined screen */
}

/* 16lm-whcheck (the full test's minor 22, Omar 2026-10-14 "build it"): a Width / Height in Destination Properties outside what a
   destination can be (67 to 7680 px wide, 67 to 4320 px high: updateScreenSize's limits) was dropped without a word as the window
   closed. Now Apply (or Enter) says the range, the box shows the size again and the window stays open; nothing is applied (no Undo
   step). An empty box, or one that is not a number, keeps the size, as before. */
function _spSizeOk(pop,s){
  const wb=pop.querySelector('#sp-w'), hb=pop.querySelector('#sp-h'); if(!wb||!hb) return true;
  const bad=[], chk=function(b,cur,max,word){ const v=String(b.value||'').trim(); if(v==='') return; const n=parseInt(v,10); if(isNaN(n)||n===cur) return; if(n<67||n>max) bad.push({b:b,cur:cur,max:max,word:word}); };
  chk(wb,parseInt(s.w,10)||0,7680,'width'); chk(hb,parseInt(s.h,10)||0,_lbMaxH(),'height');   /* 16ln-anysize: 7680 high too (the phone 4320) */
  if(!bad.length) return true;
  bad.forEach(function(x){ x.b.value=String(x.cur); }); if(typeof _spAspectSync==='function') _spAspectSync(pop);   /* the Aspect line follows the box */
  const msg=(bad.length>1)
    ? ((_lbMaxH()===7680?'Width and height can be 67 to 7680 px':'Width can be 67 to 7680 px and height 67 to 4320 px')+'. They stay '+bad[0].cur+' \u00d7 '+bad[1].cur+' px.')   /* 16ln-anysize */
    : (bad[0].word.charAt(0).toUpperCase()+bad[0].word.slice(1)+' can be 67 to '+bad[0].max+' px. It stays '+bad[0].cur+' px.');
  const back=function(){ try{ bad[0].b.focus(); bad[0].b.select(); }catch(e){} };
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Size out of range',message:msg,onConfirm:back,onCancel:back});
  return false;
}

/* ══ 16mf-led (Omar 2026-12-22): the LED window. With Modifiers › LED on, a click on a destination opens it beside the box, in the blend
   window's style (.bzp, 16ll-blendpop; its own class .led for the five-column grid). Top: the destination, a menu like the program's name
   menus (Custom… first: a new name typed here renames the destination everywhere; then the show's destinations: picking another shows that
   one here). Then Destination Resolution (H × V in one row, the size everywhere, as the blend window's Resolution row), Pixel H × V (one tile,
   one row), Columns and Rows (each its own row), Total Resolution (greyed, worked out: pixels × columns, pixels × rows) with its mark under it:
   green "✓ 4992 × 1344 · the destination's EDID" when it adds up, red "AOI · 4992 × 1152 lit inside 4992 × 1344 · 192 px short down" when it
   does not. The preview above draws the destination's frame and the lit tiles the way the canvas draws them. Apply saves (the architect's
   _ledApply). This file only draws and reads the boxes; nothing here writes the show. ══ */
var _LED_PREV_W=276, _LED_PREV_H=96;
function openLedPopup(pid,sid,ev){
  if(ev&&ev.stopPropagation) ev.stopPropagation();
  const was=document.getElementById('led-popup'), keep=(was&&was.dataset.pid===pid)?{left:was.style.left,top:was.style.top}:null;   /* Apply, a pick in the menu: the window stays where it is */
  closeLedPopup();
  const s=screens.find(function(x){ return x.id===sid; }), p=presets.find(function(x){ return x.id===pid; }); if(!s||!p||_bdIs(s)) return;
  const popup=document.createElement('div'); popup.className='bzp led'; popup.id='led-popup'; popup.dataset.pid=pid; popup.dataset.sid=sid;
  popup.onclick=function(e){ e.stopPropagation(); };
  popup.innerHTML=_ledPopupHTML(p,s,_ledOf(s));
  document.body.appendChild(popup);
  _ledPreviewSync(popup);
  if(keep&&keep.left){ popup.style.left=keep.left; popup.style.top=keep.top; } else _positionLedPopup(pid,sid,popup);
  setTimeout(function(){ document.addEventListener('mousedown',_ledOutsideClick); },0);   /* deferred so the click that opened it does not close it */
}
function _ledPopupHTML(p,s,l){
  const nm=_esc(s.name||''), code=_esc(p.code||''), w=parseInt(s.w,10)||0, h=parseInt(s.h,10)||0;
  const box=function(id,v,lab,min){ return '<input type="number" min="'+(min===0?0:1)+'" id="'+id+'" value="'+(v===''||v===null||v===undefined?'':v)+'" aria-label="'+lab+'" oninput="_ledPreviewSync()" onkeydown="_ledKey(event)">'; };
  return ''
    +'<div class="pm-hdr"><div class="pm-strip"></div><h3>LED Wall</h3><span class="pm-meta" id="led-meta" title="'+code+' \u00b7 '+nm+'">'+code+' \u00b7 '+nm+'</span><div class="pm-dot"></div>'
      +'<button class="pm-close" onclick="closeLedPopup()" title="Close the LED window" aria-label="Close the LED window"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"></line><line x1="20" y1="4" x2="4" y2="20"></line></svg></button></div>'
    +'<div class="bzp-prev"><div class="led-frame" id="led-frame"><div class="led-grid" id="led-grid"></div></div><div class="led-cap" id="led-cap"></div></div>'
    +'<div class="bzp-sec"><i></i>Destination <span>\u00b7 name everywhere</span></div>'
    +'<div class="led-sel" id="led-dd" role="button" tabindex="0" aria-haspopup="menu" aria-label="Destination: pick another, or Custom\u2026 to rename this one everywhere" data-sys-field="led-dest" data-sys-id="'+_esc(s.id)+'" data-sys-value="'+_esc(s.id)+'" onclick="_sysOpenDropdown(this)" onkeydown="_ledSelKey(event)">'
      +'<span class="led-sel-name" id="led-dd-name">'+nm+'</span><span class="led-sel-chev">\u25be</span></div>'
    +'<div class="bzp-block"><div class="bzp-sec"><i></i>Resolution <span>\u00b7 all presets</span></div>'
      +'<div class="bzp-grid"><label class="bzp-lbl" for="led-dw">Destination Resolution</label>'+box('led-dw',w,'Destination width (px)')+'<span class="bzp-x">\u00d7</span>'+box('led-dh',h,'Destination height (px)')+'<span class="bzp-unit">PX</span></div></div>'
    +'<div class="bzp-block"><div class="bzp-sec"><i></i>LED Tiles <span>\u00b7 what the wall is built of</span></div>'
      +'<div class="bzp-grid">'
        +'<label class="bzp-lbl" for="led-px">Pixel H \u00d7 V</label>'+box('led-px',l?l.px:'','Tile pixels across')+'<span class="bzp-x">\u00d7</span>'+box('led-py',l?l.py:'','Tile pixels down')+'<span class="bzp-unit">PX</span>'
        +'<label class="bzp-lbl" for="led-cols">Columns</label>'+box('led-cols',l?l.cols:'','Columns of tiles',0)+'<span></span><span></span><span class="bzp-unit">TILES</span>'
        +'<label class="bzp-lbl" for="led-rows">Rows</label>'+box('led-rows',l?l.rows:'','Rows of tiles',0)+'<span></span><span></span><span class="bzp-unit">TILES</span>'
        +'<label class="bzp-lbl" for="led-tw">Total Resolution</label><input type="number" id="led-tw" disabled aria-label="Total width, worked out"><span class="bzp-x">\u00d7</span><input type="number" id="led-th" disabled aria-label="Total height, worked out"><span class="bzp-unit">PX</span>'
        +'<div class="led-mark" id="led-mark" aria-live="polite"></div>'
      +'</div></div>'
    +'<button type="button" class="pm-btn-primary is-orange led-apply" id="led-apply" onclick="_ledApply()">Apply</button>'
    +'<div class="bzp-tip" id="led-tip">Apply saves the tile map with the destination: its box is the LED picture in every preset and in the Look Book. Empty Columns and Rows and Apply to take it off.</div>';
}
/* the boxes as typed: a whole number above 0, else 0 */
function _ledNum(pop,id){ const el=pop.querySelector('#'+id); if(!el) return 0; const t=String(el.value||'').trim(); if(t==='') return 0; const v=parseInt(t,10); return (isFinite(v)&&v>0)?v:0; }
function _ledRead(pop){
  const dw=_ledNum(pop,'led-dw'), dh=_ledNum(pop,'led-dh'), px=_ledNum(pop,'led-px'), py=_ledNum(pop,'led-py'), cols=_ledNum(pop,'led-cols'), rows=_ledNum(pop,'led-rows');
  return {dw:dw,dh:dh,px:px,py:py,cols:cols,rows:rows,l:(px&&py&&cols&&rows)?{px:px,py:py,cols:cols,rows:rows,tw:px*cols,th:py*rows}:null};
}
/* the greyed total, its mark and the preview follow every keystroke */
function _ledPreviewSync(pop){
  pop=pop||document.getElementById('led-popup'); if(!pop||!pop.querySelector) return;
  const r=_ledRead(pop), l=r.l, dw=r.dw, dh=r.dh, ok=!l||(l.tw===dw&&l.th===dh);
  const tw=pop.querySelector('#led-tw'), th=pop.querySelector('#led-th'); if(tw) tw.value=l?l.tw:''; if(th) th.value=l?l.th:'';
  const mark=pop.querySelector('#led-mark');
  if(mark){ mark.className='led-mark'+(l?(ok?' ok':' off'):''); mark.textContent=!l?'':(ok?('\u2713 '+dw+' \u00d7 '+dh+' \u00b7 the destination\u2019s EDID'):('AOI \u00b7 '+l.tw+' \u00d7 '+l.th+' lit inside '+dw+' \u00d7 '+dh+' \u00b7 '+_ledOffWords({w:dw,h:dh},l))); }
  const fr=pop.querySelector('#led-frame'), g=pop.querySelector('#led-grid'), cap=pop.querySelector('#led-cap');
  const sc=Math.min(_LED_PREV_W/Math.max(dw,l?l.tw:0,1), _LED_PREV_H/Math.max(dh,l?l.th:0,1));
  if(fr){ fr.style.width=Math.max(8,Math.round(dw*sc))+'px'; fr.style.height=Math.max(8,Math.round(dh*sc))+'px'; fr.className='led-frame'+((l&&!ok)?' miss':''); }
  if(g){ if(l){ g.style.display=''; g.style.width=Math.max(2,Math.round(l.tw*sc))+'px'; g.style.height=Math.max(2,Math.round(l.th*sc))+'px'; g.style.backgroundSize=(100/l.cols)+'% '+(100/l.rows)+'%'; g.className='led-grid'+(ok?'':' miss'); } else g.style.display='none'; }
  if(cap) cap.textContent=l?(dw+' \u00d7 '+dh+' \u00b7 '+_ledWords(l)):((dw&&dh)?(dw+' \u00d7 '+dh+' \u00b7 no tile map yet'):'');
}
/* beside the destination's box (the one on screen: Simple or Advanced), as the blend window sits beside its zone; flipped left, kept on screen */
function _positionLedPopup(pid,sid,popup){
  const roots=((typeof fsPresetId!=='undefined'&&fsPresetId)?['#fs-canvas ','#fs-overlay ']:['#canvas-area ']).concat(['']);   /* the page in front first: the Simple canvas keeps its boxes under the Advanced page */
  const boxes=[].concat.apply([],roots.map(function(r){ return Array.prototype.slice.call(document.querySelectorAll(r+'.screen-box[data-pid="'+pid+'"][data-sid="'+sid+'"]')); }));
  const box=boxes.find(function(b){ const r=b.getBoundingClientRect(); return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight; });
  if(!box){ popup.style.left='50%'; popup.style.top='50%'; popup.style.transform='translate(-50%,-50%)'; return; }
  const r=box.getBoundingClientRect();
  popup.style.left=(r.right+12)+'px'; popup.style.top=r.top+'px';
  const pr=popup.getBoundingClientRect();
  if(pr.right>window.innerWidth-12) popup.style.left=(r.left-pr.width-12)+'px';
  const left=parseInt(popup.style.left,10); if(isNaN(left)||left<12) popup.style.left='12px';
  if(pr.bottom>window.innerHeight-12) popup.style.top=(window.innerHeight-pr.height-12)+'px';
  if(parseInt(popup.style.top,10)<12) popup.style.top='12px';
}
/* the Destination menu's rows: Custom… first, then every destination of the show (a backdrop has no video, so it is not here) */
function _ledDestOptions(trigger){
  const opts=[{value:'__custom__',label:'Custom\u2026',custom:true,meta:'rename it everywhere'}];
  (Array.isArray(screens)?screens:[]).forEach(function(s){ if(!s||_bdIs(s)) return; const l=_ledOf(s); opts.push({value:s.id,label:s.name||s.id,meta:l?(l.cols+' \u00d7 '+l.rows+' tiles'):((parseInt(s.w,10)||0)+' \u00d7 '+(parseInt(s.h,10)||0))}); });
  return opts;
}
/* Custom…: a name box in place of the menu's words (Enter or leaving the box renames the destination everywhere: the architect's _ledNameDone) */
function _ledNameBox(){
  const dd=document.getElementById('led-dd'), nm=document.getElementById('led-dd-name'); if(!dd||!nm) return;
  const cur=nm.textContent; dd.dataset.ledCur=cur;
  dd.innerHTML='<input type="text" id="led-name" class="led-sel-input" maxlength="60" value="'+_esc(cur)+'" aria-label="New name for this destination, used everywhere" onclick="event.stopPropagation()" onkeydown="_ledNameKey(event)" onblur="_ledNameDone(this,true)"><span class="led-sel-chev">\u23ce</span>';
  const inp=document.getElementById('led-name'); try{ inp.focus(); inp.select(); }catch(e){}
}
/* the words back in place of the name box, and the header's name */
function _ledNameWords(name){
  const dd=document.getElementById('led-dd'), pop=document.getElementById('led-popup'); if(!dd) return;
  dd.innerHTML='<span class="led-sel-name" id="led-dd-name">'+_esc(name)+'</span><span class="led-sel-chev">\u25be</span>'; delete dd.dataset.ledCur;
  const meta=document.getElementById('led-meta'), p=pop?presets.find(function(x){ return x.id===pop.dataset.pid; }):null;
  if(meta){ meta.textContent=_esc(p?(p.code||''):'')+' \u00b7 '+name; meta.title=meta.textContent; }
}
