/* ═══ gui/video-presets/advanced-media.js ═══ Video Presets, what is drawn: the Video tab, importing files, playback, fades, level line ═══ */
/* the three new pictures, drawn in the app's icon stroke (the approved mockup's) */
var _LBV_ICO={
  film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3 9.7h4.5M3 14.3h4.5M16.5 9.7H21M16.5 14.3H21"/>',
  pic:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="M21 16.5l-5.2-5.2L6.5 19"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'
};
var _LBV_TRASH='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>';
// ── the timeline under the canvas (16ij: Mitti-style) ───────────────────
// A transport strip on top (Stop / Play / Pause, frame steps, loop, In / Out, the two LCD timecodes, the level fader and
// Cover at the far right like CapCut), then a ruler with the trimmed range and its two drag handles, a video track made of
// real frames and the audio waveform. One blue playhead runs through all three. Click or drag anywhere on the lanes to
// scrub; drag a handle to trim — the tile follows the handle so you see the frame you are trimming to.
var _fsStrips={}, _fsStripGen=0;
// ── 16ik: L/R level meters, one set at each end of the timeline (they show the same signal). Web Audio taps the
// picked <video> once (a media element can only ever be tapped once, so the nodes live on a WeakMap); the audio still
// reaches the speakers through the graph. Peak-reading with a fast attack, a slow fall and a 1.2 s peak hold.
var _fsAC=null, _fsMeterNodes=new WeakMap(), _fsMeterLv=[0,0], _fsMeterPk=[0,0], _fsMeterPkT=[0,0];
// re-place the media inside a layer chip after its box changed under a drag (no full render during the gesture)
function _fsRefitChips(pid,sid,n){ if(!fsPresetId) return; const s=screens.find(function(x){ return x.id===sid; }); if(!s) return; const v=getL(pid,sid,n); const it=v?_fsMediaItem(v):null; if(!it) return; const lm=getLayerMedia(pid,sid,n); const ct=findContent(v); document.querySelectorAll('#fs-canvas .layer-chip[data-pid="'+pid+'"][data-sid="'+sid+'"][data-lid="'+n+'"]').forEach(function(chip){ const vid=chip.querySelector('.fs-vid'); if(vid) _fsApplyFit(vid,chip,it,lm,s,pid,sid,n); else { const inner=chip.querySelector('.chip-inner'); if(inner&&ct&&ct.img&&inner.style.backgroundImage&&inner.style.backgroundImage!=='none') inner.style.background=_fsCoverBg(ct.img,v,pid,sid,n,s,parseFloat(chip.style.width)||chip.offsetWidth||1); } }); }
/* ══ 16lc-vpvideo (Omar 2026-10-05 / 06, r16lm SPEC B): the VIDEO tab's cards are "Option C" (r16ll/check/pictures/video/video_4_option_C.png):
   the source card's frame (the V2 card of the Images tab, at Wire's size) with a video job in every slot. The picture is the cover; a click on
   it, or Enter / Space, plays / pauses the clip right there (this page only), and its corner square shows play / pause where a source card's
   upload square sits. On the picture: the frame rate (top right), VIDEO / IMAGE where CABLE sits, the length (bottom right; 00:04 / 00:12 while
   it plays). The colour bar shows the sound (the clip's waveform, or NO AUDIO) and fills cyan as it plays. The shuffle square is the trash
   (today's confirm; Undo brings the file back). The name box renames the file everywhere with the I/O Patch's own rename (one Undo step) and
   the stored file has a key of its own (16ma-sealed). The two boxes show the file's size and its type (read only). A file missing from this app's
   storage is a dashed card with RELINK on its picture: a click picks the file again. There is no number / Reset row (the trash is the shuffle
   square). The card drags onto a layer chip, a Layers row, a BG box or an AUX box (fs-src:NAME), as before.
   FILES ARE SOURCES EVERYWHERE (Omar: "Show them everywhere ... when you are not in video preset, advancer it should not play out just show the
   cover image. still work to drag and drop anywhere like normal"): a file is listed on Wire's left panel and on the I/O Patch (it always was)
   with its cover as the card's picture (a picture uploaded on the card still wins), its Wire tiles show the cover, and a file dropped on the
   Wire drawing becomes a show source (its sources[] entry, in the same Undo step). SOURCES MADE ON THE I/O PATCH (+ Add source) are listed in
   Simple's content lists too (the layer panel, AUX PROPERTIES) and work on a layer like any source (Omar drops the 16jh "the presets never see
   them" rule); one a preset uses is a preset source (its trash asks first; the Look Book's I/O pages list it). The phone is not touched (frozen):
   each of these is desktop only (_lbcOn). Styles: _lbvCss(), copied after the card rules at run time like the rest (no stylesheet rule); a
   name with no break in it (a file name like The_Graphic_Design_Dilemma) wraps inside a Video Presets or Wire card instead of running out of it. ══ */
function _lbvCss(){ return [
  '#fs-left-panel .iog-card.vc.wire-source-card{padding-bottom:12px}',
  '#fs-left-panel:not(.lbc-n) .iog-card .iog-name-cell .iog-name-text,#wire-panel-left:not(.lbc-n) .iog-card .iog-name-cell .iog-name-text{overflow-wrap:normal}',   /* 16lc-vpfinish (D8): names break only between words; a word too long is drawn smaller (_lbfFitStyle; only one too long even at 8 px may break inside itself) */
  '#fs-left-panel .vc .wire-thumb .vc-kind{background:rgba(0,0,0,.55);color:#fff;text-shadow:none;z-index:2}',
  '#fs-left-panel .vc-chip{position:absolute;z-index:2;display:inline-flex;align-items:center;gap:3px;height:14px;box-sizing:border-box;padding:0 4px;border-radius:3px;background:rgba(0,0,0,.55);color:#fff;font-family:var(--font-mono);font-size:8px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;line-height:1;pointer-events:none}',
  '#fs-left-panel .vc-tr{top:4px;right:4px}',
  '#fs-left-panel .vc-br{bottom:4px;right:4px}',
  '#fs-left-panel .vc-playing .vc-kind{display:none}',
  '#fs-left-panel .vc-bar{position:relative;flex:1 1 0;min-width:0;height:20px;box-sizing:border-box;border:1px solid rgb(36,42,52);border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0 6px;background:transparent}',
  '#fs-left-panel .vc-bar-fill{position:absolute;left:0;top:0;bottom:0;background:rgba(var(--n-cyan-rgb),.22)}',
  '#fs-left-panel .vc-bar-na{position:relative;display:inline-flex;align-items:center;gap:4px;font-size:8px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:rgb(74,81,96);white-space:nowrap}',
  '#fs-left-panel .vc-bar-na .lb-ico{width:10px;height:10px}',
  '#fs-left-panel .vc-bar-na.vc-bar-snd{color:var(--text2)}',   /* 16lt-prores */
  '#fs-left-panel .vc-nopic .wire-thumb{background:rgb(10,13,18)}',
  '#fs-left-panel .vc-np{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:1px;width:calc(100% - 12px);font-size:8px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;line-height:1.2;text-align:center;color:var(--text2);pointer-events:none}',
  '#fs-left-panel .vc-np b{font-weight:800;color:#e2e4e8;letter-spacing:.06em}',
  '#fs-left-panel .vc-wave{position:absolute;left:5px;top:2px;width:calc(100% - 10px);height:calc(100% - 4px)}',
  '#fs-left-panel .wire-res-row.vc-ro,#fs-left-panel .wire-cable-btn.vc-ro{cursor:default}',
  '#fs-left-panel .vc-ro-t{flex:1;min-width:0;font-family:var(--font-mono);font-size:10px;font-weight:700;letter-spacing:.02em;text-transform:none;color:var(--text2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '#fs-left-panel .wire-cable-btn.vc-file{color:var(--text2);font-weight:800}',
  '#fs-left-panel .wire-cable-btn.vc-file .lb-ico{display:inline-block}',
  '#fs-left-panel .wire-color-shuffle.vc-trash svg{width:11px;height:11px}',
  '#fs-left-panel .wire-color-shuffle.vc-trash:hover,#fs-left-panel .wire-color-shuffle.vc-trash:focus-visible{color:var(--n-red);border-color:rgba(255,77,90,.45);background:var(--n-track)}',
  '#fs-left-panel .vc-c .wire-thumb-upload-hint .lb-ico{width:9px;height:9px;filter:none}',
  '#fs-left-panel .vc-c.vc-playing .wire-thumb-upload-hint{opacity:1;background:rgba(var(--n-cyan-rgb),.85);color:rgb(10,14,22)}',
  '#fs-left-panel .vc .wire-thumb:not([role="button"]){cursor:inherit}',
  '#fs-left-panel .vc .wire-thumb video.fs-prev{object-fit:cover}',
  '#fs-left-panel .wire-source-card.vc.vc-missing{border-style:dashed}',
  '#fs-left-panel .vc-missing .wire-thumb{border:1px dashed rgb(44,50,61);background:rgb(10,13,18)}',
  '#fs-left-panel .vc-missing .wire-thumb:hover,#fs-left-panel .vc-missing .wire-thumb:focus-visible{border:1px dashed var(--n-red);box-shadow:0 0 6px rgba(255,77,90,.25)}',
  '#fs-left-panel .vc-missing .wire-thumb img{opacity:.22;filter:grayscale(1)}',
  '#fs-left-panel .vc-missing .iog-name-text,#fs-left-panel .vc-missing .vc-ro-t,#fs-left-panel .vc-missing .wire-cable-btn.vc-file{color:var(--text3)}',
  '#fs-left-panel .vc-relink{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;display:inline-flex;align-items:center;gap:4px;height:20px;box-sizing:border-box;padding:0 7px;border-radius:4px;border:1px solid rgba(255,77,90,.45);background:rgba(10,13,18,.85);color:var(--n-red);font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}',
  '#fs-left-panel .vc-relink .lb-ico{width:10px;height:10px;filter:none}',
  '#fs-left-panel .vc-missing .wire-thumb:hover .vc-relink,#fs-left-panel .vc-missing .wire-thumb:focus-visible .vc-relink{background:rgba(255,77,90,.14);border-color:var(--n-red)}'
]; }
function _lbvIco(k){ return '<svg class="lb-ico lb-ico-'+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_LBV_ICO[k]+'</svg>'; }
function _lbvFps(f){ f=Number(f)||0; return f?String(Math.round(f*100)/100):''; }
/* the sound as 34 bars (the clip's own peaks, measured at import); played = the share already played (cyan) */
function _lbvWave(peaks,played){
  const n=34, step=peaks.length/n, bw=72/n; let s='';
  for(let i=0;i<n;i++){ let v=0; for(let j=Math.floor(i*step);j<Math.floor((i+1)*step);j++) v=Math.max(v,+peaks[j]||0); const h=Math.max(1.2,v*14);
    s+='<rect x="'+(i*bw+bw*.2).toFixed(2)+'" y="'+((16-h)/2).toFixed(2)+'" width="'+(bw*.6).toFixed(2)+'" height="'+h.toFixed(2)+'" rx=".5" style="fill:'+((i+.5)/n<played?'var(--n-cyan)':'var(--text3)')+'"/>'; }
  return '<svg class="vc-wave" viewBox="0 0 72 16" preserveAspectRatio="none" aria-hidden="true">'+s+'</svg>';
}
/* a file card of the Video tab (Option C) */
function _fsMediaCardHTML(it){
  const m=it.media||{}, nm=it.l, e=_esc(nm), a=_iogIdAttr(nm), has=!_fsMediaGone(nm), v=it.kind==='video';   /* 16ma-sealed: RELINK only when the store has answered that the file is not here */
 
  const np=v&&has&&_lbtCantShow(it), npc=_esc(m.vcodec||'this format');   /* 16lt-prores */
  let h='<div class="wire-source-card iog-card iog-k-src vc vc-c'+(has?'':' vc-missing')+(np?' vc-nopic':'')+'" data-iog-key="'+_esc('src:'+nm)+'" data-src="'+e+'" role="group" aria-label="'+e+' · '+(v?'video':'picture')+' file" draggable="'+(has?'true':'false')+'"'
    +(has?' ondragstart="_fsSrcDragStart(event)" ondragend="_fsClearDropHot()" title="Drag onto a layer, a BG or an AUX box in the canvas" style="cursor:grab"':' title="The file is not in this app\'s storage: click RELINK on its picture to pick it again"')+'>';
  h+='<div class="wire-thumb-col">';
  if(!has) h+='<div class="wire-thumb vc-pic" tabindex="0" role="button" onclick="event.stopPropagation();_fsRelinkAny(\''+a+'\')" title="The file is not in this app\'s storage, click to relink it" aria-label="Relink '+e+'">';
  else if(v) h+='<div class="wire-thumb vc-pic" tabindex="0" role="button" onclick="event.stopPropagation();_lbvPlay(this)" title="'+(np?'This clip is '+npc+'. The app plays its sound but cannot show its picture: export it as H.264 (MP4 or MOV) to see it here':'Click to preview this clip here · drag the card onto a layer, a BG or an AUX box')+'" aria-label="Play '+e+' here">';
  else h+='<div class="wire-thumb vc-pic" title="Drag the card onto a layer, a BG or an AUX box">';
  if(it.img&&!np) h+='<img src="'+it.img+'" alt="" draggable="false">';
  if(np) h+='<span class="vc-np"><span>Can\'t show</span><b>'+npc+'</b></span>';   /* 16lt-prores: instead of the black cover, between the chips */
  if(!has) h+='<span class="vc-relink" aria-hidden="true">'+_lbvIco('link')+'Relink</span>';
  else if(v) h+='<span class="wire-thumb-upload-hint" aria-hidden="true">'+_lbIcoHTML('play')+'</span>';
  if(v&&m.fps) h+='<span class="vc-chip vc-tr">'+_lbvFps(m.fps)+' fps</span>';
  h+='<span class="wire-thumb-cable-chip vc-kind">'+(v?'Video':'Image')+'</span>';
  if(v) h+='<span class="vc-chip vc-br">'+_fsFmtTime(m.dur)+'</span>';
  h+='</div><div class="wire-color-row"><div class="vc-bar"'+(v?' title="'+(m.hasAudio?'The sound of the clip':'No audio in this clip')+'"':'')+'>'+(v?((m.hasAudio&&Array.isArray(m.peaks)&&m.peaks.length)?_lbvWave(m.peaks,0):(m.hasAudio?'<span class="vc-bar-na vc-bar-snd">'+_lbIcoHTML('vol')+'Audio</span>':'<span class="vc-bar-na">'+_lbIcoHTML('mute')+'No audio</span>')):'')+'</div>'
    +'<button type="button" class="wire-color-shuffle vc-trash" draggable="false" onclick="event.stopPropagation();_fsRemoveMediaAsk(\''+a+'\')" ondragstart="event.preventDefault();event.stopPropagation()" title="Remove this file from the show…" aria-label="Remove '+e+' from the show">'+_LBV_TRASH+'</button></div></div>';
  h+='<div class="wire-source-info"><div class="wire-source-name iog-name"><div class="sys-name-cell iog-name-cell">'+_lbfFitCard('<span class="iog-name-text" aria-hidden="true">'+_lbuCardName(nm)+'</span>',nm,true)   /* 16lv-names */   /* 16lc-vpfinish (D8 / D11): fitted, as typed */
    +'<input class="sys-name-input" data-sys-kind="src" data-sys-id="'+e+'"'+_lbuTip(nm)+' value="'+e+'" data-sys-old-name="'+e+'" placeholder="File name" aria-label="Name of the file '+e+'" spellcheck="false" autocomplete="off">'
    +'<button type="button" class="wire-src-pen iog-pen" onclick="event.stopPropagation();_iogPen(this)" title="Rename this file everywhere: every preset, Wire and the I/O Patch" aria-label="Rename '+e+'"><svg aria-hidden="true" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4L8 20H4v-4z"/></svg></button></div></div>';
  h+='<div class="wire-res-row vc-ro" title="The size of the '+(v?'clip':'picture')+'"><span class="vc-ro-t">'+((m.w&&m.h)?(m.w+'x'+m.h):'—')+'</span></div>';
  h+='<div class="wire-cable-btn set vc-ro vc-file" title="The file type">'+_lbvIco(v?'film':'pic')+'<span class="wire-cable-btn-label">'+_esc(_fsFmtType(m.type))+'</span></div>';
  return h+'</div></div>';
}
/* while it plays: the length chip reads 00:04 / 00:12, the colour bar fills and its bars turn cyan as far as it has played */
function _lbvTick(card,vid,it,stop){
  const m=it.media||{}, d=(isFinite(vid.duration)&&vid.duration>0)?vid.duration:(m.dur||0), t=vid.currentTime||0, f=(!stop&&d)?Math.max(0,Math.min(1,t/d)):0;
  const br=card.querySelector('.vc-br'); if(br) br.textContent=stop?_fsFmtTime(m.dur):(_fsFmtTime(t)+' / '+_fsFmtTime(m.dur||d));
  const bar=card.querySelector('.vc-bar'); if(!bar) return;
  let fill=bar.querySelector('.vc-bar-fill');
  if(stop){ if(fill) fill.remove(); }
  else { if(!fill){ fill=document.createElement('span'); fill.className='vc-bar-fill'; bar.insertBefore(fill,bar.firstChild); } fill.style.width=(f*100).toFixed(1)+'%'; }
  const rs=bar.querySelectorAll('.vc-wave rect'); for(let i=0;i<rs.length;i++) rs[i].style.fill=((i+.5)/rs.length<f)?'var(--n-cyan)':'var(--text3)';
}
function _lbqRealDur(v){
  return new Promise(function(res){
    if(!v||isFinite(v.duration)) return res();
    let done=false; const fin=function(){ if(done) return; done=true; v.removeEventListener('durationchange',on); res(); };
    const on=function(){ if(isFinite(v.duration)) fin(); };
    v.addEventListener('durationchange',on); setTimeout(fin,4000);
    try{ v.currentTime=1e101; }catch(e){ fin(); }
  });
}
/* (D10, Omar: "+ ADD VIDEO" = "the file cards' size, no bottom row", as mockup C) the Video tab's add card: an empty outline of the file card
   beside it (the picture box and the colour-bar row on the left, the name and the two boxes on the right), no Reset / trash / number row; one
   control (a click, Enter / Space) that opens the file picker */
function _lbfAddVideoHTML(){
  const t='Add video', tip='import video or picture files (MP4, MOV, WebM, image), or drop them on this list', H=' aria-hidden="true"';
  return '<div class="iog-add iog-wf vc-add" role="button" tabindex="0" data-iog-add="src" onclick="_fsLbcAdd(\'src\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();_fsLbcAdd(\'src\');}" title="'+t+': '+tip+'" aria-label="'+t+'">'
    +'<div class="iog-wf-col"'+H+'><div class="iog-wf-pic"></div><div class="iog-wf-crow"><span class="iog-wf-bar"></span><span class="iog-wf-sq"></span></div></div>'
    +'<div class="iog-wf-info"'+H+'><div class="iog-wf-name"><span class="iog-wf-label">+ '+t+'</span></div><div class="iog-wf-box"></div><div class="iog-wf-box"></div></div></div>';
}
/* the run-time rules of this round, copied after the card rules (_lbcCloneCss), as the rest: the Video tab's add card at a file card's size
   (236 x 114: the file card's 12 px padding all round, its 26 px name row and two 26 px boxes 5 px apart beside the 62 px picture and the
   20 px bar row), and a file card's name as typed (D11) */
function _lbfCss(){ return [
  '#fs-left-panel .iog-add.iog-wf.vc-add{display:flex;margin:8px 12px;min-height:0;padding-bottom:12px}',
  '#fs-left-panel .iog-add.iog-wf.vc-add .iog-wf-info{gap:5px}',
  '#fs-left-panel .iog-add.iog-wf.vc-add .iog-wf-name{height:26px}',
  '#fs-left-panel .iog-add.iog-wf.vc-add .iog-wf-box{height:26px}',
  '#fs-left-panel .vc .iog-name-cell .iog-name-text,#fs-left-panel .vc .iog-name-cell .sys-name-input{text-transform:none}'
]; }
// 16jp (Omar): the play glyph on a clip thumbnail is a real button, centred; it plays the clip right there as its own
// preview without touching the canvas. One preview at a time; the button flips to pause while it runs.
function _fsPreviewBtnHTML(){ return '<button type="button" class="fs-src-play" draggable="false" onclick="event.stopPropagation();_fsPreviewToggle(this)" onmousedown="event.stopPropagation()" ondragstart="event.preventDefault();event.stopPropagation()" title="Preview this clip here">'+_lbIcoHTML('play')+'</button>'; }
function _fsRemoveBtnHTML(){ return '<button type="button" class="fs-src-x" draggable="false" onclick="event.stopPropagation();_fsRemoveMediaAsk(this.parentElement.dataset.src)" onmousedown="event.stopPropagation()" ondragstart="event.preventDefault();event.stopPropagation()" title="Remove this file from the show…" aria-label="Remove this file from the show">×</button>'; }
function _fsShrink(src,w,h){ const W=480; const s=Math.min(1,W/Math.max(1,w)); const cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(w*s)); cv.height=Math.max(1,Math.round(h*s)); cv.getContext('2d').drawImage(src,0,0,cv.width,cv.height); try{ return cv.toDataURL('image/jpeg',.82); }catch(e){ return ''; } }
function _fsFrameAt(v,t){ return new Promise(function(res){ let done=false; const fin=function(){ if(done) return; done=true; v.removeEventListener('seeked',fin); try{ res(_fsShrink(v,v.videoWidth,v.videoHeight)); }catch(e){ res(''); } }; v.addEventListener('seeked',fin); try{ v.currentTime=Math.max(0,Math.min(t,(v.duration||1)-0.05)); }catch(e){ fin(); } setTimeout(fin,3000); }); }
function _fsMakeVideo(key,url,prev,lm){
  let vid=prev&&prev.dataset&&prev.dataset.url===url?prev:null;
  if(!vid){ vid=document.createElement('video'); vid.className='fs-vid'; vid.dataset.url=url; vid.src=url; vid.playsInline=true; vid.preload='metadata'; vid.disablePictureInPicture=true; vid.setAttribute('playsinline',''); vid.addEventListener('timeupdate',function(){ _fsOnTime(key,vid); }); vid.addEventListener('ended',function(){ _fsOnEnded(key,vid); }); vid.addEventListener('loadedmetadata',function(){ if(!isFinite(vid.duration)){ const back=vid.currentTime||0; vid.addEventListener('durationchange',function(){ if(isFinite(vid.duration)){ try{ vid.currentTime=back; }catch(e){} if(_fsTlKey===key) _fsTlSync(); } },{once:true}); try{ vid.currentTime=1e101; }catch(e){} } if(_fsTlKey===key) _fsTlSync(); });   /* 16ij: endless-duration WebMs get a real length */ if(prev){ try{ vid.currentTime=prev.currentTime||0; }catch(e){} } }
  vid.dataset.key=key;
  vid.loop=!!(lm.loop&&lm.out==null);
  vid.playbackRate=_fsRateOf(lm);   /* 16kf: 0 = hold a still frame */
  vid.volume=Math.max(0,Math.min(1,(lm.level==null?100:lm.level)/100)); vid.muted=(lm.level===0); _fsApplyGain(vid,lm.level);
  return vid;
}
// place the media element (full scaled source) so the crop window lands where the geometry says; clip away the rest
function _fsPlaceMedia(el,g,k,base){
  el.style.cssText=base+'left:'+(g.ex*k)+'px;top:'+(g.ey*k)+'px;width:'+(g.ew*k)+'px;height:'+(g.eh*k)+'px;object-fit:fill';
  if(!g.crop.full) el.style.clipPath='inset('+(g.crop.y*g.sy*k)+'px '+((g.mw-g.crop.x-g.crop.w)*g.sx*k)+'px '+((g.mh-g.crop.y-g.crop.h)*g.sy*k)+'px '+(g.crop.x*g.sx*k)+'px)';
}
function _fsApplyFit(vid,chip,it,lm,s,pid,sid,n){
  chip.querySelectorAll('.fs-band').forEach(function(b){ b.remove(); });
  const cw=parseFloat(chip.style.width)||chip.offsetWidth||1;
  const base='position:absolute;pointer-events:none;background:transparent;z-index:-1;';   // 16jr: alpha and bars show what is behind
  const box=s?_fsLayerBoxPx(pid,sid,n,s):null; const g=(box&&it)?_fsMediaGeom(it,lm,box.lw,box.lh,!n):null;
  if(!g){ vid.style.cssText=base+'inset:0;width:100%;height:100%;object-fit:'+(lm.fit==='stretch'?'fill':lm.fit==='fill'?'cover':lm.fit==='native'?'none':'contain'); _fsOutline(chip,null,1); return; }
  const k=cw/g.lw;   // chip px per destination px
  _fsPlaceMedia(vid,g,k,base);
  _fsBands(chip,g,k);
  _fsOutline(chip,g,k);
}
// red hatching where the picture runs past the box, labelled in destination pixels
function _fsBands(chip,g,k){
  const cw=g.lw*k, ch=g.lh*k;
  const mk=function(cls,style,label){ const d=document.createElement('div'); d.className='fs-band '+cls; d.style.cssText=style; if(label){ const l=document.createElement('span'); l.textContent=label; d.appendChild(l); } chip.appendChild(d); };
  if(g.offT>0.5) mk('top','left:0;right:0;top:0;height:'+Math.min(ch/2,g.offT*k)+'px','▲ '+Math.round(g.offT)+'px off top');
  if(g.offB>0.5) mk('bot','left:0;right:0;bottom:0;height:'+Math.min(ch/2,g.offB*k)+'px','▼ '+Math.round(g.offB)+'px off bottom');
  if(g.offL>0.5) mk('l','top:0;bottom:0;left:0;width:'+Math.min(cw/2,g.offL*k)+'px','◀ '+Math.round(g.offL)+'px');
  if(g.offR>0.5) mk('r','top:0;bottom:0;right:0;width:'+Math.min(cw/2,g.offR*k)+'px',Math.round(g.offR)+'px ▶');
}
// Advanced only: a dashed wire outline of the whole picture when it is bigger than the box (push-ins, 1:1 oversize)
function _fsOutline(chip,g,k){
  const box=chip.closest('.screen-box'); if(!box) return;
  const id=(chip.dataset.lid||'bg')+':'+(chip.dataset.sid||box.dataset.sid||'');   // the BG host is .screen-inner; the id lives on the box
  box.querySelectorAll('.fs-ovl-outline[data-for="'+id+'"]').forEach(function(e){ e.remove(); });
  if(!g||!(g.offL>0.5||g.offT>0.5||g.offR>0.5||g.offB>0.5)) return;
  const cl=parseFloat(chip.style.left)||0, ct=parseFloat(chip.style.top)||0;
  const d=document.createElement('div'); d.className='fs-ovl-outline'; d.dataset.for=id;
  d.style.cssText='left:'+(cl+g.dx*k)+'px;top:'+(ct+g.dy*k)+'px;width:'+(g.dw*k)+'px;height:'+(g.dh*k)+'px';
  box.appendChild(d);
}
function _fsTargetKeys(){ const t=_fsTargetKey(); return _fsVideoEls[t]?[t]:[]; }
function _fsScopeKeys(){ return _fsPresetPlaying?Object.keys(_fsVideoEls):_fsTargetKeys(); }
function _fsPlayKeys(keys){ keys.forEach(function(k){ const vid=_fsVideoEls[k]; const q=_fsKeyParts(k); const lm=getLayerMedia(q.pid,q.sid,q.n); if(lm.out!=null&&vid.currentTime>=lm.out-0.05) vid.currentTime=lm.in||0; if(vid.currentTime<(lm.in||0)) vid.currentTime=lm.in||0; _fsWantPlay[k]=true; vid.play().catch(function(){}); _fsMeterAttach(vid); _fsApplyGain(vid,lm.level); }); _fsTlLoop(); _fsTlSync(); }
function _fsPauseKeys(keys){ keys.forEach(function(k){ const vid=_fsVideoEls[k]; delete _fsWantPlay[k]; try{ vid.pause(); }catch(e){} }); _fsResetFades(); _fsTlSync(); }
function _fsPlayToggle(){ const keys=_fsScopeKeys(); if(!keys.length) return; const anyPlaying=keys.some(function(k){ return !_fsVideoEls[k].paused; }); if(anyPlaying) _fsPauseKeys(keys); else _fsPlayKeys(keys); }
function _fsVolSync(level){ const el=document.querySelector('#fs-timeline .fs-tl-vol'); if(!el) return; level=Math.max(0,Math.min(200,level==null?100:level)); el.style.top=((1-level/200)*100)+'%'; const b=el.querySelector('b'); el.setAttribute('aria-valuenow',String(Math.round(level))); if(b){ b.textContent=Math.round(level)+'%'; b.style.top=level>150?'4px':''; } }
function _fsOnTime(key,vid){ const q=_fsKeyParts(key); const lm=getLayerMedia(q.pid,q.sid,q.n); if(lm.out!=null&&vid.currentTime>=lm.out&&!vid.paused){   /* 16il: only while playing, so a paused scrub can sit past Out */ if(lm.loop){ vid.currentTime=lm.in||0; } else { vid.pause(); delete _fsWantPlay[key]; vid.currentTime=lm.out; } } if(_fsTlKey===key) _fsTlSync(); }
function _fsOnEnded(key,vid){ const q=_fsKeyParts(key); const lm=getLayerMedia(q.pid,q.sid,q.n); if(lm.loop){ vid.currentTime=lm.in||0; vid.play().catch(function(){}); } else { delete _fsWantPlay[key]; } if(_fsTlKey===key) _fsTlSync(); }
function _fsMarkSync(lm){ const hasIn=!!(lm&&lm.in>0), hasOut=!!(lm&&lm.out!=null); const i=document.getElementById('fs-tl-in'), o=document.getElementById('fs-tl-out'), x=document.getElementById('fs-tl-clr'); if(i) i.classList.toggle('on',hasIn); if(o) o.classList.toggle('on',hasOut); if(x) x.disabled=!(hasIn||hasOut); }
function _fsTlMarkHTML(d){ const b=function(id,fn,title,txt){ return '<button type="button" class="fs-tl-tb" id="'+id+'" onclick="'+fn+'" title="'+title+'"'+d+'>'+txt+'</button>'; }; return '<span class="fs-tl-grp">'+b('fs-tl-in','_fsSetIn()','Mark In at the playhead, frame-exact (I). Works while the clip plays','In')+b('fs-tl-out','_fsSetOut()','Mark Out at the playhead, frame-exact (O). Works while the clip plays','Out')+b('fs-tl-clr','_fsClearInOut()','Clear In and Out (the fades stay)','&#10005;')+'</span>'; }
function _fsTlLanes(){ const tl=document.getElementById('fs-timeline'); return tl?tl.querySelector('.fs-tl-lanes'):null; }
function _fsTlFrac(e){ const ln=_fsTlLanes(); if(!ln) return 0; const r=ln.getBoundingClientRect(); return Math.max(0,Math.min(1,(e.clientX-r.left)/Math.max(1,r.width))); }
function _fsTlBarHTML(on,lm,lvl,it){
  const d=on?'':' disabled'; const dp=Object.keys(_fsVideoEls).length?'':' disabled';
  const b=function(cls,id,fn,title,txt,dis){ return '<button type="button" class="fs-tl-tb'+(cls?' '+cls:'')+'"'+(id?' id="'+id+'"':'')+' onclick="'+fn+'" title="'+title+'"'+dis+'>'+txt+'</button>'; };
  return '<div class="fs-tl-bar">'
    +'<b class="fs-tl-lcd" id="fs-tl-cur" title="Count up from In">00:00:00:00</b>'
    +'<span class="fs-tl-grp"><span class="fs-tl-cap">Clip</span>'+b('','fs-tl-stop','_fsStop()','Stop the clip, back to In',_lbIcoHTML('stop'),d)+b('play','fs-tl-play','_fsClipPlayToggle()','Play / pause this layer\'s clip (Space)',_lbIcoHTML('play'),d)+b('','fs-tl-pause','_fsPause()','Pause the clip',_lbIcoHTML('pause'),d)+'</span>'
    +'<span class="fs-tl-grp">'+b('num','','_fsGoToLast(30)','Go to the last 30 seconds','30',d)+b('num','','_fsGoToLast(20)','Go to the last 20 seconds','20',d)+b('num','','_fsGoToLast(10)','Go to the last 10 seconds','10',d)+'</span>'
    +_fsTlMarkHTML(d)
    +'<span class="fs-tl-grp"><span class="fs-tl-cap">Preset</span>'+b('','fs-tl-pstop','_fsPresetStop()','Stop every video in the preset',_lbIcoHTML('stop'),dp)+b('play','fs-tl-pplay','_fsPresetPlayToggle()','Play / pause every video in the preset together',_lbIcoHTML('play'),dp)+b('','fs-tl-ppause','_fsPresetPause()','Pause every video in the preset',_lbIcoHTML('pause'),dp)+'</span>'
    +'<span class="fs-tl-grp">'+b('num','fs-tl-p30','_fsPresetGoToLast(30)','Every video in the preset: go to its last 30 seconds','30',dp)+b('num','fs-tl-p20','_fsPresetGoToLast(20)','Every video in the preset: go to its last 20 seconds','20',dp)+b('num','fs-tl-p10','_fsPresetGoToLast(10)','Every video in the preset: go to its last 10 seconds','10',dp)+'</span>'   /* 16kl (Omar): the same jump for the whole preset, for long clips in rehearsal */
    +'<span class="fs-tl-spacer"></span>'
    +'<button type="button" class="fs-tl-cover" onclick="_fsSetCover()" title="Use the frame at the playhead as the cover Simple shows"'+d+'><span class="fs-tl-cover-frame"'+(it&&it.img?' style="background:#000 url('+it.img+') center/cover"':'')+'></span><span class="fs-tl-cap">Cover ✎</span></button>'
    +'<b class="fs-tl-lcd" id="fs-tl-rem" title="Count down to Out">-00:00:00:00</b>'
    +'</div>';
}
function _fsTlBodyHTML(it,hint){
  const meter='<div class="fs-tl-meter" title="Audio level, left and right"><canvas class="fs-tl-meterc"></canvas></div>';
  return '<div class="fs-tl-body">'+meter
    +'<div class="fs-tl-lanes"'+(it?' onmousedown="_fsTlScrubStart(event)" title="Click or drag to scrub"':'')+'>'
    +'<div class="fs-tl-ruler"><canvas class="fs-tl-rulerc"></canvas><div class="fs-tl-range"><div class="fs-tl-range-in"></div>'+(it?'<div class="fs-tl-hdl in" onmousedown="_fsTlTrimStart(event,\'in\')" title="Drag to set In"></div><div class="fs-tl-hdl out" onmousedown="_fsTlTrimStart(event,\'out\')" title="Drag to set Out"></div>':'')+'</div></div>'
    +'<div class="fs-tl-tracks"><div class="fs-tl-track video">'+(it?'<canvas class="fs-tl-stripc"></canvas>':'<span class="fs-tl-hint">'+hint+'</span>')+'</div>'
    +'<div class="fs-tl-track audio"><canvas class="fs-tl-wavec"></canvas>'+((it&&it.media&&it.media.hasAudio)?'':'<span class="fs-tl-noaudio">'+(it?'no audio':'')+'</span>')+(it?'<div class="fs-tl-vol" tabindex="0" role="slider" aria-label="Audio level" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="200" onmousedown="_fsVolStart(event)" onkeydown="_fsVolKey(event)" ondblclick="_fsVolReset(event)" title="Audio level — drag up or down (5% steps, hold Shift for 1%), arrow keys step 1%, double-click for 100%"><b id="fs-tl-lvl">100%</b></div>':'')+'</div>'
    +'<div class="fs-tl-dim l"></div><div class="fs-tl-dim r"></div></div>'
    +(it?'<div class="fs-tl-head"></div>':'')+'</div>'+meter+'</div>';
}
function _fsStopOthers(keep){ if(_fsPresetPlaying) return; Object.keys(_fsVideoEls).forEach(function(k){ if(k===keep) return; const v=_fsVideoEls[k]; if(v.paused) return; delete _fsWantPlay[k]; try{ v.pause(); }catch(e){} }); _fsResetFades(); }
function _fsRenderTimeline(force){
  const tl=document.getElementById('fs-timeline'); if(!tl) return;
  const key=_fsTargetKey();
  if(key!==_fsTlKey) _fsStopOthers(key);   // 16il: picking another layer or video stops the last one
  if(!key||!_fsVideoEls[key]){
    if(_fsTlKey!==''||force||!tl.classList.contains('empty')||!tl.firstElementChild||tl.dataset.nvid!==String(Object.keys(_fsVideoEls).length)){ tl.dataset.nvid=String(Object.keys(_fsVideoEls).length); _fsTlKey=''; _fsStripGen++; tl.classList.add('empty'); delete tl.dataset.dur;
      tl.innerHTML=_fsTlBarHTML(false,null,100,null)+_fsTlBodyHTML(null,Object.keys(_fsVideoEls).length?'Pick a layer that holds a video to trim it and set its cover':'Drop a video from the Video tab onto a layer or a BG, then pick it');
      _fsDrawWave(tl.querySelector('.fs-tl-wavec'),null); _fsMeterDraw(); }
    return;
  }
  const q=_fsKeyParts(key); const name=q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid); const it=_fsMediaItem(name); const lm=getLayerMedia(q.pid,q.sid,q.n);
  if(_fsTlKey!==key||force){
    _fsTlKey=key; tl.classList.remove('empty'); delete tl.dataset.dur;
    tl.innerHTML=_fsTlBarHTML(true,lm,lm.level,it)+_fsTlBodyHTML(it,'');
    _fsDrawWave(tl.querySelector('.fs-tl-wavec'),it);
    _fsStripStart(name);
    if(_fsAC&&_fsAC.state==='running') _fsMeterAttach(_fsVideoEls[key]);
    _fsMeterDraw();
  }
  _fsTlSync();
}
// the ruler: Mitti's labels — minutes at whole minutes, seconds inside the minute — with a tick every fifth of a step
function _fsRulerLbl(t,step){ t=Math.round(t); if(t%60===0||step>=60) return (t/60)+'m'; return (t%60)+'s'; }
function _fsDrawRuler(cv,dur,fpsTxt){
  if(!cv) return; const w=cv.clientWidth||300, h=cv.clientHeight||20; const dpr=window.devicePixelRatio||1; cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); const g=cv.getContext('2d'); g.scale(dpr,dpr); g.clearRect(0,0,w,h);
  if(!dur||!isFinite(dur)) return;
  const steps=[1,2,5,10,15,30,60,120,300,600,1800,3600]; let step=steps[steps.length-1]; for(let i=0;i<steps.length;i++){ if(w*steps[i]/dur>=56){ step=steps[i]; break; } }
  const minor=step/5; g.font='700 9px '+'ui-monospace,SF Mono,Menlo,monospace'; g.fillStyle='#8a93a8'; g.strokeStyle='#454c58'; g.lineWidth=1; g.textBaseline='top';
  const keep=fpsTxt?58:24;
  for(let k=0;k*minor<=dur+1e-6;k++){ const t=k*minor; const x=Math.round(t/dur*w)+.5; const major=(k%5===0); g.beginPath(); g.moveTo(x,h-(major?10:5)); g.lineTo(x,h); g.stroke(); if(major&&x<w-keep) g.fillText(_fsRulerLbl(t,step),x+3,0); }
  if(fpsTxt){ g.textAlign='right'; g.fillStyle='#6b7488'; g.fillText(fpsTxt,w-2,0); }
}
// the video track: frames pulled from a second <video> on the same file, drawn side by side (wide clips crop to 4:3 so
// more of them fit). Cached per file; a lane that changes a lot regenerates
function _fsStripStart(name){
  const tl=document.getElementById('fs-timeline'); const cv=tl&&tl.querySelector('.fs-tl-stripc'); if(!cv) return;
  const laneW=cv.clientWidth||600, laneH=cv.clientHeight||64; const url=_fsMediaUrl(name); if(!url) return;
  const gen=++_fsStripGen; const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(laneW*dpr); cv.height=Math.round(laneH*dpr); const g=cv.getContext('2d');
  const cached=_fsStrips[name];
  if(cached&&cached.url===url){ g.drawImage(cached.cv,0,0,cv.width,cv.height); if(Math.abs(cached.laneW-laneW)<laneW*0.25) return; }
  else { g.fillStyle='#0a0d12'; g.fillRect(0,0,cv.width,cv.height); }
  const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.preload='auto'; v.src=url;
  let done=false; const finish=function(){ if(done) return; done=true; try{ v.removeAttribute('src'); v.load(); }catch(e){} };
  v.addEventListener('error',finish,{once:true});
  const go=function(){
    if(gen!==_fsStripGen) return finish();
    const dur=v.duration; if(!isFinite(dur)||!dur||!v.videoWidth) return finish();
    const asp=Math.max(.75,Math.min(4/3,v.videoWidth/v.videoHeight));
    const th=cv.height, tw=Math.max(8,Math.round(th*asp)); const n=Math.max(1,Math.min(60,Math.ceil(cv.width/tw))); const tw2=cv.width/n;
    const sh=v.videoHeight, sw=Math.min(v.videoWidth,Math.round(sh*asp)); const sx=Math.round((v.videoWidth-sw)/2);
    const strip=document.createElement('canvas'); strip.width=cv.width; strip.height=cv.height; const sg=strip.getContext('2d'); sg.fillStyle='#0a0d12'; sg.fillRect(0,0,strip.width,strip.height);
    let i=0, armed=false, wd=0;
    const next=function(){ clearTimeout(wd); if(gen!==_fsStripGen) return finish(); if(i>=n){ _fsStrips[name]={url:url,cv:strip,laneW:laneW}; return finish(); } armed=true; wd=setTimeout(function(){ armed=false; i++; next(); },1500); try{ v.currentTime=Math.max(0,Math.min(dur-0.05,(i+0.5)/n*dur)); }catch(e){ finish(); } };
    v.addEventListener('seeked',function(){ if(!armed||gen!==_fsStripGen) return; armed=false; clearTimeout(wd); try{ sg.drawImage(v,sx,0,sw,sh,Math.round(i*tw2),0,Math.ceil(tw2),th); }catch(e){} g.drawImage(strip,0,0); i++; next(); });
    next();
  };
  v.addEventListener('loadedmetadata',function(){ if(isFinite(v.duration)) return go(); v.addEventListener('durationchange',function(){ if(isFinite(v.duration)) go(); else finish(); },{once:true}); try{ v.currentTime=1e101; }catch(e){ finish(); } },{once:true});
}
function _fsMeterAttach(vid){
  if(!vid||vid.tagName!=='VIDEO') return null; if(_fsMeterNodes.has(vid)) return _fsMeterNodes.get(vid);
  try{
    if(!_fsAC) _fsAC=new (window.AudioContext||window.webkitAudioContext)();
    if(_fsAC.state!=='running'){ _fsAC.resume().then(function(){ if(_fsAC.state==='running') _fsMeterAttach(vid); }).catch(function(){}); return null; }
    const src=_fsAC.createMediaElementSource(vid); const sp=_fsAC.createChannelSplitter(2); const aL=_fsAC.createAnalyser(), aR=_fsAC.createAnalyser();
    aL.fftSize=aR.fftSize=1024; aL.smoothingTimeConstant=aR.smoothingTimeConstant=0;
    const gn=_fsAC.createGain(); src.connect(gn); gn.connect(sp); sp.connect(aL,0); sp.connect(aR,1); gn.connect(_fsAC.destination);
    const rec={src:src,gain:gn,aL:aL,aR:aR,buf:new Float32Array(1024)}; _fsMeterNodes.set(vid,rec);
    const k=Object.keys(_fsVideoEls).find(function(x){ return _fsVideoEls[x]===vid; }); if(k){ const q=_fsKeyParts(k); gn.gain.value=Math.max(1,(getLayerMedia(q.pid,q.sid,q.n).level||0)/100); }
    return rec;
  }catch(e){ _fsMeterNodes.set(vid,null); return null; }
}
function _fsMeterTick(){
  const vid=_fsVideoEls[_fsTlKey]; const rec=vid?_fsMeterNodes.get(vid):null; const now=performance.now(); const pk=[0,0];
  if(rec&&!vid.paused&&!vid.muted){ [rec.aL,rec.aR].forEach(function(a,i){ a.getFloatTimeDomainData(rec.buf); let m=0; for(let k=0;k<rec.buf.length;k++){ const v=rec.buf[k]<0?-rec.buf[k]:rec.buf[k]; if(v>m) m=v; } pk[i]=m; });
    const q=_fsKeyParts(_fsTlKey); const it=_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid)); if(it&&it.media&&it.media.channels===1) pk[1]=pk[0]; }
  let hot=false;
  for(let i=0;i<2;i++){ const db=pk[i]>0?20*Math.log10(pk[i]):-100; const fr=Math.max(0,Math.min(1,(db+60)/60));
    _fsMeterLv[i]=fr>_fsMeterLv[i]?fr:_fsMeterLv[i]*0.9; if(_fsMeterLv[i]<0.004) _fsMeterLv[i]=0;
    if(_fsMeterLv[i]>=_fsMeterPk[i]){ _fsMeterPk[i]=_fsMeterLv[i]; _fsMeterPkT[i]=now; } else if(now-_fsMeterPkT[i]>1200){ _fsMeterPk[i]=Math.max(_fsMeterLv[i],_fsMeterPk[i]-0.012); }
    if(_fsMeterLv[i]>0||_fsMeterPk[i]>0) hot=true; }
  _fsMeterDraw(); return hot;
}
function _fsMeterDraw(){
  const tl=document.getElementById('fs-timeline'); if(!tl) return; const tr=tl.querySelector('.fs-tl-tracks'); const H=(tr&&tr.clientHeight)||115, W=20; const dpr=window.devicePixelRatio||1;
  tl.querySelectorAll('.fs-tl-meterc').forEach(function(cv){
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); cv.style.width=W+'px'; cv.style.height=H+'px'; }
    const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
    const bw=8, gap=2, x0=(W-(bw*2+gap))/2, top=1, bot=H-11, bh=bot-top;
    for(let i=0;i<2;i++){ const x=x0+i*(bw+gap);
      g.fillStyle='#0a0d12'; g.fillRect(x,top,bw,bh); g.strokeStyle='#252a33'; g.lineWidth=1; g.strokeRect(x+.5,top+.5,bw-1,bh-1);
      const lv=_fsMeterLv[i]; if(lv>0){ const gr=g.createLinearGradient(0,bot,0,top); gr.addColorStop(0,'#4ddc8a'); gr.addColorStop(.7,'#4ddc8a'); gr.addColorStop(.8,'#f0c060'); gr.addColorStop(.92,'#ff4d5a'); gr.addColorStop(1,'#ff4d5a'); g.fillStyle=gr; g.fillRect(x+1,bot-lv*bh,bw-2,lv*bh); }
      g.fillStyle='rgba(16,19,26,.6)'; for(let y=bot-3;y>top+1;y-=3) g.fillRect(x+1,y,bw-2,1);
      const pk=_fsMeterPk[i]; if(pk>0){ g.fillStyle='#fff'; g.fillRect(x+1,Math.max(top,bot-pk*bh-1),bw-2,1); }
      g.fillStyle='#8a93a8'; g.font='700 8px ui-monospace,Menlo,monospace'; g.textAlign='center'; g.textBaseline='alphabetic'; g.fillText(i?'R':'L',x+bw/2,H-2); }
  });
}
function _fsDrawWave(cv,it){
  if(!cv) return; const w=cv.clientWidth||300, h=cv.clientHeight||30; cv.width=w; cv.height=h; const g=cv.getContext('2d'); g.clearRect(0,0,w,h);
  const peaks=(it&&it.media&&it.media.peaks)||null;
  if(!peaks){ g.strokeStyle='rgba(78,195,224,.25)'; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke(); return; }
  const N=peaks.length, bw=w/N; let mx=0; for(let i=0;i<N;i++){ if(peaks[i]>mx) mx=peaks[i]; } mx=mx||1; g.fillStyle='rgba(78,195,224,.7)';   // 16ik: normalised so the loudest peak fills the lane
  for(let i=0;i<N;i++){ const ph=Math.max(1,(peaks[i]/mx)*(h-2)); g.fillRect(i*bw+0.5,(h-ph)/2,Math.max(1,bw-1),ph); }
}
function _fsTlSync(){
  const tl=document.getElementById('fs-timeline'); if(!tl) return;
  const anyP=Object.keys(_fsVideoEls).some(function(k){ return !_fsVideoEls[k].paused; }); const pp=document.getElementById('fs-tl-pplay'); if(pp) pp.classList.toggle('on',_fsPresetPlaying&&anyP); const pq=document.getElementById('fs-tl-ppause'); if(pq) pq.classList.toggle('on',_fsPresetPlaying&&!anyP);
  const key=_fsTlKey; const vid=_fsVideoEls[key]; if(!vid) return;
  const q=_fsKeyParts(key); const lm=getLayerMedia(q.pid,q.sid,q.n); const dur=isFinite(vid.duration)&&vid.duration>0?vid.duration:0;
  const f=dur?Math.max(0,Math.min(1,vid.currentTime/dur)):0; const fi=dur?(lm.in||0)/dur:0; const fo=dur&&lm.out!=null?lm.out/dur:1;
  const set=function(sel,prop,val){ const e=tl.querySelector(sel); if(e) e.style[prop]=val; };
  set('.fs-tl-head','left',(f*100)+'%'); set('.fs-tl-dim.l','width',(fi*100)+'%'); set('.fs-tl-dim.r','width',((1-fo)*100)+'%'); set('.fs-tl-hdl.in','left',(fi*100)+'%'); set('.fs-tl-hdl.out','left',(fo*100)+'%'); set('.fs-tl-range-in','left',(fi*100)+'%'); set('.fs-tl-range-in','width',(Math.max(0,fo-fi)*100)+'%');
  if(dur&&tl.dataset.dur!==String(dur)){ tl.dataset.dur=String(dur); const itR=_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid)); const fpsR=itR&&itR.media&&itR.media.fps; _fsDrawRuler(tl.querySelector('.fs-tl-rulerc'),dur,fpsR?(Math.round(fpsR*100)/100)+' fps':''); }
  const fpsTC=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid)));   // 16ii: frames in the readout
  const cur=document.getElementById('fs-tl-cur'); if(cur) cur.textContent=_fsFmtTC(Math.max(0,vid.currentTime-(lm.in||0)),fpsTC);   // 16im: count up from In
  _fsVolSync(lm.level); _fsMarkSync(lm);
  const rem=document.getElementById('fs-tl-rem'); if(rem) rem.textContent='-'+_fsFmtTC(Math.max(0,(lm.out!=null?lm.out:dur)-vid.currentTime),fpsTC);
  const playing=!vid.paused; const pb=document.getElementById('fs-tl-play'); if(pb) pb.classList.toggle('on',playing); const pz=document.getElementById('fs-tl-pause'); if(pz) pz.classList.toggle('on',!playing&&vid.currentTime>(lm.in||0)+0.01);
}
function _fsTlLoop(){ if(_fsTlRaf) cancelAnimationFrame(_fsTlRaf); const step=function(){ const any=Object.keys(_fsVideoEls).some(function(k){ return !_fsVideoEls[k].paused; }); _fsFadeTick(); _fsTlSync(); const hot=_fsMeterTick(); if(any||hot) _fsTlRaf=requestAnimationFrame(step); else { _fsTlRaf=0; _fsResetFades(); } }; _fsTlRaf=requestAnimationFrame(step); }
// ── the Video section in the layer properties (Advanced only) ──────────
// ── 16hz: the look (Color / Filters / Transition), a scaler's colour controls on the mounted media ──
function _fsMakeImg(url){ const im=document.createElement('img'); im.className='fs-vid fs-img'; im.src=url; im.draggable=false; im.alt=''; return im; }
// the chip's effects layer (opacity / flips) paints a .chip-bg over the cover; the media takes its opacity + flip and the
// .chip-bg steps aside so it never covers the picture
function _fsTakeChipBg(inner,el){ const bg=inner.querySelector('.chip-bg'); el.dataset.baseOp=(bg&&bg.style.opacity)?bg.style.opacity:'1'; if(bg){ if(bg.style.transform) el.style.transform=bg.style.transform; bg.style.display='none'; } inner.style.background='transparent'; el.style.opacity=el.dataset.baseOp; }   // 16jr: the box goes clear, alpha + bars show the BG
function _fsPickedEl(){ const pm=_fsPickedMedia(); if(!pm) return null; if(pm.n){ const chip=document.querySelector('#fs-canvas .layer-chip[data-pid="'+pm.pid+'"][data-sid="'+pm.sid+'"][data-lid="'+pm.n+'"]'); return chip?chip.querySelector('.fs-vid'):null; } const box=document.querySelector('#fs-canvas .screen-box[data-pid="'+pm.pid+'"][data-sid="'+pm.sid+'"]'); return box?box.querySelector('.fs-vid'):null; }
// opacity ramps across the In / Out points while a video plays; paused or stopped it shows the picture
function _fsFadeTick(){
  Object.keys(_fsVideoEls).forEach(function(key){
    const vid=_fsVideoEls[key]; if(vid.paused) return;
    const q=_fsKeyParts(key); const lm=getLayerMedia(q.pid,q.sid,q.n); const base=parseFloat(vid.dataset.baseOp||'1');
    if(!lm.fadeIn&&!lm.fadeOut){ if(vid.style.opacity!==String(base)) vid.style.opacity=base; return; }
    const t=vid.currentTime, tin=lm.in||0, tout=(lm.out!=null)?lm.out:(isFinite(vid.duration)?vid.duration:0);
    let f=1;
    if(lm.fadeIn>0&&t<tin+lm.fadeIn) f=Math.max(0,(t-tin)/lm.fadeIn);
    if(lm.fadeOut>0&&tout&&t>tout-lm.fadeOut) f=Math.min(f,Math.max(0,(tout-t)/lm.fadeOut));
    vid.style.opacity=(base*f).toFixed(3);
  });
}
function _fsResetFades(){ Object.keys(_fsVideoEls).forEach(function(key){ const vid=_fsVideoEls[key]; vid.style.opacity=vid.dataset.baseOp||'1'; }); }
function _fsTransitionSectionHTML(it,lm){
  const m=(it&&it.media)||{};
  const num=function(k,label,val){ return '<div class="lfx-row"><span class="lfx-lbl">'+label+'</span><span class="fs-sl"><input class="lfx-inp fs-num" type="number" min="0" max="10" step="0.1" value="'+val+'" onchange="_fsSetFade(\''+k+'\',this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur()}"><span class="lfx-lbl">s</span></span></div>'; };
  const fpsTC=_fsClipFps(it); const io='<div class="lfx-row"><span class="lfx-lbl">In / Out</span><span class="fs-io"><b>'+_fsFmtTC(lm.in||0,fpsTC)+'</b> → <b>'+(lm.out!=null?_fsFmtTC(lm.out,fpsTC):_fsFmtTC(m.dur,fpsTC))+'</b> <i>'+(m.fps?'':'~30 fps assumed · ')+'set with In / Out under the timeline</i></span></div>';
  return _fsAccHTML('transition','Transition',io+num('fadeIn','Fade in',lm.fadeIn||0)+num('fadeOut','Fade out',lm.fadeOut||0)+'<div class="lfx-hint">Fades from and to black across the In / Out points while it plays.</div>',true);
}
