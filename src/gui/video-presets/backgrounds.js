/* ═══ gui/video-presets/backgrounds.js ═══ Video Presets, what is drawn: BG colours, pictures, clips and a SOURCE as BG ═══ */
/* drawing (_rcScreenBox, every canvas: Simple, the Advanced tile, the preset cards, Display, the Look Book) */
function _cbBgCss(p,s,R,rw){
  { const _bgsR=_bgsRec(p,s); if(_bgsR){ const _P=(p.positions||{})[s.id]||{x:0,y:0}; return 'background:'+_bgsVal(p,s,_bgsR,rw/Math.max(1,R.w),R.x-_P.x,R.y-_P.y)+';'; } }   /* 16li-bgsrc */
  const img=getPBg(p.id,s.id)||_fuClip(p.id,s.id), col=getPColor(p.id,s.id);   /* 16lj-followup (D6) */
  if(img){
    const name=(typeof getBgName==='function')?getBgName(p.id,s.id):'', it=name?_fsMediaItem(name):null, lm=getLayerMedia(p.id,s.id,0);
    if(it&&!_fsGeomIsDefault(lm)){ const g=_fsMediaGeom(it,lm,R.w,R.h,true); if(g){ const k=rw/Math.max(1,g.lw); return 'background:url('+img+') '+(g.ex*k).toFixed(2)+'px '+(g.ey*k).toFixed(2)+'px / '+(g.ew*k).toFixed(2)+'px '+(g.eh*k).toFixed(2)+'px no-repeat;'; } }
    return 'background:url('+img+') center/cover no-repeat;';
  }
  if(col) return 'background:'+col+';';
  if(s.bg) return 'background:url('+s.bg+') center/cover no-repeat;';
  return 'background:'+(s.color||'#1a1a1a')+';';
}
/* the CSS background: the source's picture or colour in the box (k = canvas px per destination px, ox / oy = where the drawn frame
   starts in the destination's pixels), over the destination's colour */
function _bgsVal(p,s,r,k,ox,oy){
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(r.src):null, ct=(typeof findContent==='function')?findContent(r.src):null;
  const img=(it&&it.img)||(ct&&ct.img)||'', c=(ct&&ct.c)||'#636870';
  const at=((r.x-ox)*k).toFixed(2)+'px '+((r.y-oy)*k).toFixed(2)+'px / '+(r.w*k).toFixed(2)+'px '+(r.h*k).toFixed(2)+'px no-repeat';
  return (img?'url('+img+') ':'linear-gradient('+c+','+c+') ')+at+','+_bgsBase(p,s);
}
/* the four boxes and the two buttons (pop-up: compact, the hex boxes' look; Advanced: the Properties look) */
function _bgsSizeHTML(p,s,r,adv){
  const f=_bgsFrame(p,s), res=_bgsRes(r.src), cb=(typeof _cbFind==='function')&&_cbFind(p,s.id);
  const lbl=adv?'class="lfx-lbl" style="margin-bottom:4px"':'style="font-size:10px;color:var(--text3);margin-bottom:4px;text-align:center;letter-spacing:.1em;font-weight:700"';
  const ist=adv?'':' style="width:100%;font-size:12px;padding:6px 4px;border:1px solid rgba(255,255,255,.06);border-radius:4px;background:var(--n-track);color:#fff;outline:none;text-align:center;box-shadow:inset 2px 2px 4px rgba(0,0,0,.5);font-family:var(--font-mono);box-sizing:border-box"';
  const inp=function(k,t,v){ return '<div style="min-width:0"><div '+lbl+'>'+t+'</div><input class="bgs-inp'+(adv?' lfx-inp':'')+'" data-k="'+k+'" type="number" value="'+v+'"'+ist+' onchange="_bgsInput(this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}" aria-label="BG source '+(k==='w'?'width':k==='h'?'height':k.toUpperCase())+' in pixels"></div>'; };
  const btn='style="flex:1;font-size:10px;padding:6px 4px;min-width:0"';
  return '<div style="display:grid;grid-template-columns:repeat('+(adv?2:4)+',1fr);gap:'+(adv?6:5)+'px;margin-bottom:6px">'+inp('w',adv?'Width (px)':'W',r.w)+inp('h',adv?'Height (px)':'H',r.h)+inp('x',adv?'X (px)':'X',r.x)+inp('y',adv?'Y (px)':'Y',r.y)+'</div>'
    +'<div style="display:flex;gap:6px"><button type="button" class="pm-btn-cancel bgs-fill" '+btn+' onclick="_bgsFill(\''+p.id+'\',\''+s.id+'\')" title="Stretch the source over the whole '+(cb?'combined screen':'destination')+'">Fill ('+f.w+'×'+f.h+')</button>'
    +'<button type="button" class="pm-btn-cancel bgs-reset" '+btn+' onclick="_bgsReset(\''+p.id+'\',\''+s.id+'\')" title="Back to the source\'s own resolution in the top-left corner">↺ Reset'+(res?' ('+res.w+'×'+res.h+')':'')+'</button></div>';
}
/* Advanced › Properties of the picked BG: Position & Size, when the BG is a SOURCE at its own size */
function _bgsPropsHTML(p,s){
  const r=_bgsRec(p,s); if(!r) return '';
  if(typeof _lfxOpen==='object'&&_lfxOpen&&_lfxOpen.bgsrc===undefined) _lfxOpen.bgsrc=true;
  const cb=(typeof _cbFind==='function')&&_cbFind(p,s.id);
  const body=_bgsSizeHTML(p,s,r,true)+'<div class="lfx-hint">'+_esc(r.src)+' is the BG at its own place and size, in pixels of '+(cb?'the combined screen (from '+_esc((typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name)+'’s top-left)':'the destination')+'. The rest shows the destination’s colour; a bigger source is cut at the edge. Drag a corner of its outline on the canvas to size it, or press inside it and drag to move it. Its W × H is '+_esc(r.src)+'’s resolution: change one and the other follows.</div>';   /* 16li-fix (A3, A4) */
  return _fsAccHTML('bgsrc','Position &amp; Size',body,false);
}
/* the pop-up is on a destination's BG (not a layer FX / content type / cable / Add Destination colour; not the phone) */
function _bgsDestMode(){
  const t=(typeof colorPopTarget!=='undefined')?colorPopTarget:null;
  let modal=false; try{ modal=!!_cpModalMode; }catch(e){}
  return !!(t&&t.sid&&t.pid&&!t.labelEntry&&typeof t.onApply!=='function'&&!t.lfx&&!modal);
}
/* show the row in destination mode only; today's Image button beside Apply hides there and comes back for the other modes */
function _bgsRowSync(){
  const box=document.getElementById('cp-bgsrc'); if(!box) return;
  const ab=document.getElementById('cp-apply'), ib=ab&&ab.previousElementSibling, on=_bgsDestMode();
  if(on){
    if(box.style.display!=='block') box.style.display='block';
    if(ib&&ib.style.display!=='none'){ ib.style.display='none'; box.dataset.hid='1'; }
  } else {
    if(box.style.display!=='none') box.style.display='none';
    if(_bgsListOn) _bgsListShow(false);
    if(box.dataset.hid==='1'){ box.dataset.hid=''; if(ib&&!(colorPopTarget&&(typeof colorPopTarget.onApply==='function'||colorPopTarget.lfx))) ib.style.display=''; }
  }
  _bgsSizeSync(); _bgsFrameSoon(); _bgsFitSoon();   /* 16li-fix (D3) */
}
/* the size boxes in the pop-up (shown while the BG is a SOURCE at its own size) and in Advanced's Properties, kept current */
function _bgsSizeSync(force){
  const row=document.getElementById('cp-bgsrc-size');
  if(row){
    const t=_bgsDestMode()?colorPopTarget:null, p=t?_bgsPre(t.pid):null, s=t?_bgsScr(t.sid):null, r=(p&&s)?_bgsRec(p,s):null;
    if(!r){ if(row.style.display!=='none'||row.innerHTML){ row.style.display='none'; row.innerHTML=''; row.dataset.k=''; _bgsFitSoon(); } }   /* 16li-fix (D3) */
    else {
      const k=p.id+'|'+s.id+'|'+r.src+'|'+_bgsFrame(p,s).w+'|'+((_bgsRes(r.src)||{}).w||'');
      if(row.dataset.k!==k||!row.innerHTML){ row.dataset.k=k; row.innerHTML='<div style="font-size:10px;font-weight:800;color:var(--n-cyan);letter-spacing:.12em;text-transform:uppercase;margin-bottom:5px;display:flex;align-items:center;gap:5px;min-width:0"><span style="width:2px;height:9px;border-radius:1px;background:var(--n-cyan);box-shadow:0 0 4px var(--n-cyan);display:inline-block;flex-shrink:0"></span>Source size <span style="font-weight:500;opacity:.6;color:var(--text3);letter-spacing:.04em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-transform:none">· '+_esc(r.src)+'</span></div>'+_bgsSizeHTML(p,s,r,false); }
      row.querySelectorAll('.bgs-inp').forEach(function(i){ if(document.activeElement!==i||force) i.value=r[i.dataset.k]; });
      if(row.style.display!=='block'){ row.style.display='block'; _bgsFitSoon(); }   /* 16li-fix (D3) */
    }
  }
  const fp=document.getElementById('fs-props');
  if(fp&&String(fp.dataset.n)==='0'){ const p=_bgsPre(fp.dataset.pid), s=_bgsScr(fp.dataset.sid), r=(p&&s)?_bgsRec(p,s):null; if(r) fp.querySelectorAll('.bgs-inp').forEach(function(i){ if(document.activeElement!==i||force) i.value=r[i.dataset.k]; }); }
}
/* SOURCE: the list of the show's sources inside the pop-up */
function _bgsListHTML(){
  const t=colorPopTarget, cur=(t&&t.pid&&typeof getBgName==='function')?getBgName(t.pid,t.sid):'';
  const names=((typeof _srcNameOrder==='function')?_srcNameOrder():[]).filter(function(n){ return n&&String(n).trim(); });
  const _fuW=_fuWcList(names);   /* 16lj-followup (W1) */
  if(!names.length&&!_fuW.length) return '<div class="sys-dd-group" style="text-transform:none;letter-spacing:.02em;line-height:1.4">No sources in this show yet. Add one in I/O Patch, or import a file in Video Presets › Advanced.</div>';
  let no=null; try{ no=(typeof _lbnSrcMap==='function')?_lbnSrcMap():null; }catch(e){ no=null; }
  return (names.length?'<div class="sys-dd-group">Sources</div>':'')+names.map(function(nm,i){
    const res=_bgsRes(nm), ct=findContent(nm)||{}, it=(typeof _fsMediaItem==='function')?_fsMediaItem(nm):null, n=(no&&no.get(nm))||(i+1);
    const sw=(it&&it.img)?('#000 url('+it.img+') center/cover'):(ct.img?('#000 url('+ct.img+') center/cover'):(ct.c||'#636870'));
    const tip=nm+(res?' · '+res.w+'×'+res.h+': placed at its own resolution, top-left':' · no resolution set: fills the destination');
    return '<div class="sys-dd-item'+(nm===cur?' selected':'')+'" role="option" aria-selected="'+(nm===cur)+'" tabindex="0" data-src="'+_esc(nm)+'" onclick="_bgsListPick(this)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();_bgsListPick(this)}" title="'+_esc(tip)+'" style="padding:6px 8px;gap:7px;min-width:0">'
      +'<span style="font:700 9px var(--font-mono);color:var(--text3);min-width:20px;flex-shrink:0">S'+n+'</span>'
      +'<span style="width:10px;height:10px;border-radius:2px;flex-shrink:0;background:'+sw+';border:1px solid rgba(255,255,255,.22)"></span>'
      +'<span class="item-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">'+_esc(nm)+'</span>'
      +'<span class="item-meta" style="font-family:var(--font-mono);flex-shrink:0">'+(res?res.w+'×'+res.h:'fills')+'</span></div>';
  }).join('')+_fuWcRows(_fuW,cur);   /* 16lj-followup (W1) */
}
function _bgsListShow(on){
  const el=document.getElementById('cp-bgsrc-list'), b=document.getElementById('cp-bgsrc-src');
  _bgsListOn=!!on;
  if(b){ b.setAttribute('aria-pressed',on?'true':'false'); if(on) b.style.setProperty('border-color','var(--n-cyan)','important'); else b.style.removeProperty('border-color'); }
  if(!el) return;
  if(!on){ el.style.display='none'; _bgsFitSoon(); return; }   /* 16li-fix (D3): refitted. The rows stay in the DOM until the next open: a row's own click is still inside the pop-up when the page's outside-click closer reads it */
  el.innerHTML=_bgsListHTML(); el.style.display='block';
  const sel=el.querySelector('.sys-dd-item.selected'); if(sel){ const d=sel.getBoundingClientRect().top-el.getBoundingClientRect().top; el.scrollTop=Math.max(0,el.scrollTop+d-(el.clientHeight-sel.offsetHeight)/2); }
  _bgsFit();   /* 16li-fix (D3): it moves up, and scrolls with APPLY kept on screen when even that is not enough */
}
/* ── the corner handles: live DOM only (never emitted by _rcScreenBox, so the Look Book, the preset cards and the phone picture
   never carry them; class lrh, so Display's clean output and every clone that drops handles drops them too) ── */
function _bgsTarget(){
  if(typeof fsPresetId!=='undefined'&&fsPresetId){
    const ov=document.getElementById('fs-overlay'); if(ov&&ov.style.display==='none') return null;
    return (typeof selLayer!=='undefined'&&selLayer&&selLayer.pid===fsPresetId&&selLayer.n===0)?{pid:selLayer.pid,sid:selLayer.sid,root:'fs-canvas'}:null;
  }
  const cp=document.getElementById('color-pop');
  return (cp&&cp.style.display==='block'&&_bgsDestMode())?{pid:colorPopTarget.pid,sid:colorPopTarget.sid,root:'canvas-area'}:null;
}
function _bgsWatch(){
  if(_bgsObs||typeof MutationObserver!=='function') return;
  const a=document.getElementById('canvas-area'), b=document.getElementById('fs-canvas'); if(!a&&!b) return;
  _bgsObs=new MutationObserver(function(){ _bgsFrameSync(); });
  [a,b].forEach(function(el){ if(el) _bgsObs.observe(el,{childList:true,subtree:true}); });
}
/* the BG picture repainted in place while a handle is held (the full draw follows the release) */
function _bgsPaint(p,s){
  const r=_bgsRec(p,s); if(!r) return;
  const c=(typeof _cbFind==='function')?_cbFind(p,s.id):null, sw=Math.max(1,parseInt(s.w)||1), sh=Math.max(1,parseInt(s.h)||1);
  document.querySelectorAll('#canvas-area .screen-box[data-pid="'+p.id+'"][data-sid="'+s.id+'"],#fs-canvas .screen-box[data-pid="'+p.id+'"][data-sid="'+s.id+'"]').forEach(function(box){
    const inner=box.querySelector(':scope > .screen-inner'); if(!inner) return;
    if(c&&c.role==='m'){ const P=(p.positions||{})[s.id]||{x:0,y:0}, R=c.g.rect; box.querySelectorAll('.cb-bg').forEach(function(el){ const kk=(parseFloat(el.style.width)||el.offsetWidth||1)/Math.max(1,R.w), md=el.querySelector('video,img'); if(md){ _bgsPlace(md,r,R.w,R.h,R.x-P.x,R.y-P.y,kk,'z-index:0;'); return; } el.style.background=_bgsVal(p,s,r,kk,R.x-P.x,R.y-P.y); }); }
    else { const md=inner.querySelector(':scope > video, :scope > img'), kk=(parseFloat(inner.style.width)||inner.offsetWidth||1)/sw; if(md) _bgsPlace(md,r,sw,sh,0,0,kk,'z-index:-1;'); else inner.style.background=_bgsVal(p,s,r,kk,0,0); }   /* 16li-fix: a mounted clip / picture (Advanced) follows the drag too */
  });
}
/* A3: one capture listener (before the page's own: the colour pop-up's outside-press closer, a destination's drag, Advanced's pan) */
function _bgsGrabWire(){ if(_bgsGrabOn||typeof window==='undefined') return; _bgsGrabOn=true; window.addEventListener('mousedown',_bgsGrabDown,true); window.addEventListener('resize',function(){ _bgsFitSoon(); }); }   /* D3: a window made smaller refits the pop-up too */
/* Advanced: a file's clip / picture mounted in the BG box follows a drag live (_fsMountVideos' own geometry; its look kept) */
function _bgsPlace(md,r,lw,lh,ox,oy,k,zc){
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(r.src):null; if(!it||typeof _fsPlaceMedia!=='function') return;
  const fl=md.style.filter, op=md.style.opacity;
  _fsPlaceMedia(md,_bgsGeom(it,r,lw,lh,ox,oy),k,'position:absolute;pointer-events:none;background:transparent;'+zc);
  md.style.filter=fl; if(op) md.style.opacity=op;
}
/* D3: the Preset Background pop-up of a destination fits the window: taller than the room under the toolbar, it takes that height and
   scrolls, APPLY kept on screen at its bottom; otherwise it only moves up as far as needed (the other uses of the pop-up: untouched) */
function _bgsFit(){
  const pop=document.getElementById('color-pop'); if(!pop) return;
  const ab=document.getElementById('cp-apply'), row=ab?ab.parentElement:null;
  if(pop.dataset.bgsFit==='1'){ pop.style.maxHeight=''; pop.style.overflowY=''; pop.style.scrollPaddingBottom=''; if(row){ row.style.position=''; row.style.bottom=''; row.style.zIndex=''; row.style.background=''; row.style.paddingTop=''; row.style.paddingBottom=''; row.style.marginBottom=''; } delete pop.dataset.bgsFit; }
  if(pop.style.display!=='block'||!_bgsDestMode()) return;
  const safe=(typeof _topbarSafeTop==='function')?_topbarSafeTop():8, vh=window.innerHeight, room=vh-safe-8, r=pop.getBoundingClientRect();
  if(r.height<=room){ if(r.bottom>vh-8) pop.style.top=Math.max(safe,Math.round(vh-8-r.height))+'px'; return; }
  const cs=getComputedStyle(pop), ex=(cs.boxSizing==='border-box')?0:((parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)+(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0));
  pop.dataset.bgsFit='1'; pop.style.maxHeight=Math.max(160,Math.floor(room-ex))+'px'; pop.style.overflowY='auto'; pop.style.top=safe+'px';
  if(row){ const pb=parseFloat(cs.paddingBottom)||0; row.style.position='sticky'; row.style.bottom=(-pb)+'px'; row.style.zIndex='3'; row.style.background='#0b0d11'; row.style.paddingTop='6px'; row.style.paddingBottom=pb+'px'; row.style.marginBottom=(-pb)+'px'; pop.style.scrollPaddingBottom=(row.offsetHeight+4)+'px'; }   /* a row brought into view (a list row, a box) is never left under APPLY */
}
function _bgsFitSoon(){ if(_bgsFitRaf) return; _bgsFitRaf=requestAnimationFrame(function(){ _bgsFitRaf=0; _bgsFit(); }); }
/* R1: each corner handle's cursor is the corner it shows at on screen */
function _fuCursors(fr,pid,sid){
  if(!fr) return; const q=Math.round(_fuRot(pid,sid)/90)%4, ord=['tl','tr','br','bl'], cur=['nw','ne','se','sw'];
  fr.querySelectorAll('.bgs-h').forEach(function(h){ const i=ord.indexOf(h.dataset.corner); if(i>=0) h.style.cursor=cur[(i+q)%4]+'-resize'; });
}
function _fuWcRows(list,cur){
  if(!list||!list.length) return '';
  return '<div class="sys-dd-group">Made in Wire</div>'+list.map(function(o){
    const nm=String(o.c.name), res=_bgsRes(nm), sw=String(o.c.wireColor||'#636870');
    const tip=nm+' · made by hand in Wire › Advanced'+(res?' · '+res.w+'×'+res.h+': placed at its own resolution, top-left':' · no resolution set: fills the destination')+'. Picked, it becomes a source of the show (I/O Patch, Wire, every page).';
    return '<div class="sys-dd-item'+(nm===cur?' selected':'')+'" role="option" aria-selected="'+(nm===cur)+'" tabindex="0" data-src="'+_esc(nm)+'" data-wc="1" onclick="_bgsListPick(this)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();_bgsListPick(this)}" title="'+_esc(tip)+'" style="padding:6px 8px;gap:7px;min-width:0">'
      +'<span style="font:700 9px var(--font-mono);color:var(--text3);min-width:20px;flex-shrink:0">C'+o.n+'</span>'
      +'<span style="width:10px;height:10px;border-radius:2px;flex-shrink:0;background:'+_esc(sw)+';border:1px solid rgba(255,255,255,.22)"></span>'
      +'<span class="item-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">'+_esc(nm)+'</span>'
      +'<span class="item-meta" style="font-family:var(--font-mono);flex-shrink:0">'+(res?res.w+'×'+res.h:'fills')+'</span></div>';
  }).join('');
}
