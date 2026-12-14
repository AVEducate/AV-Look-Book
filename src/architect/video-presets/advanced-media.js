/* ═══ architect/video-presets/advanced-media.js ═══ Video Presets, what happens: the Video tab, importing files, playback, fades, level line ═══ */

// ══════════════════════════════════════════════════════════════════════
// 16hu (Omar): Video Presets → Advanced is the "video look" page. All Sources (left, switcher-style
// inputs) · the ONE preset picked in the bottom strip (centre) · Properties for the picked layer
// (right) · preset strip (bottom). The old engineer tools (lock / free move, AOI, blend, dead space,
// Fit Canvas, the four pods) are retired here; they live on Simple. Phase 1 = layout + real data +
// drag a source onto a layer or a BG. Phase 2 = video files, posters and playback.
// ══════════════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════════════
// 16hy (Omar): VIDEO. Video / image files become content items in customLibrary
// ({l, c, kind:'video'|'image', img:cover, media:{w,h,dur,type,size,hasAudio,coverTime,peaks}}), so
// they assign to layers and BGs by name like any other source and Simple shows the cover
// through the existing ct.img path. The file bytes live in IndexedDB ('lb-media'; since 16ma-sealed
// under a key of the entry's own, engine/clips.js) and come back as object URLs on load; the project
// file carries only the metadata + cover + that key. The Advanced tile mounts a <video> inside every chip / box that holds a video, with a
// fit mode (fit / fill / stretch / 1:1) and hatched bands where the picture falls outside the
// box. The timeline under the canvas follows the picked layer: transport, scrub, In / Out,
// loop, audio level, cover frame. Per-layer playback settings: p.layerMedia[sid][n] (n=0 = BG).
// ══════════════════════════════════════════════════════════════════════
var _fsVideoEls={}, _fsWantPlay={}, _fsTlKey='', _fsTlRaf=0;
// ── 16im: CLIP buttons act on the picked video, PRESET buttons on every video in the preset together; Space / the Play
// button follow whichever mode is running. 30 / 20 / 10 jump to the last N seconds before Out (rehearsal cue calls).
var _fsPresetPlaying=false;
var _fsVolFineRef=null;
/* 16kf (Omar): speed is picked from fixed steps, like a video player's speed menu. Stored as a percentage (100 = 1.0). */
var _FS_SPEED_STEPS=[0,100,125,150,200,300];
/* Advanced: a combined screen's BG clip / picture is mounted once over the whole screen; a slave's own is not mounted */
function _cbMountBg(p,s,canvas,prev,it,url){
  const c=_cbFind(p,s.id); if(!c) return false;
  if(c.role!=='m') return true;
  const box=canvas.querySelector('.screen-box[data-pid="'+p.id+'"][data-sid="'+s.id+'"]'); if(!box) return true;
  const hosts=box.querySelectorAll('.cb-bg'); if(hosts.length!==1) return true;   /* a stepped group: its slices keep the picture */
  const host=hosts[0], key='BG:'+p.id+':'+s.id, lm=getLayerMedia(p.id,s.id,0), isVid=it.kind==='video', R=c.g.rect;
  const el=isVid?_fsMakeVideo(key,url,prev[key],lm):_fsMakeImg(url);
  const _bgsR=_bgsRec(p,s), _bgsP=(p.positions||{})[s.id]||{x:0,y:0};   /* 16li-bgsrc */
  const g=_bgsR?_bgsGeom(it,_bgsR,R.w,R.h,R.x-_bgsP.x,R.y-_bgsP.y):_fsMediaGeom(it,lm,R.w,R.h,true), k=(parseFloat(host.style.width)||host.offsetWidth||1)/Math.max(1,R.w);
  if(g) _fsPlaceMedia(el,g,k,'position:absolute;pointer-events:none;background:transparent;z-index:0;');
  else el.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:none;pointer-events:none;background:transparent';
  el.style.filter=_fsLookFilter(lm); el.dataset.baseOp='1';
  host.style.background=_bgsR?_bgsBase(p,s):'transparent'; host.appendChild(el);   /* 16li-bgsrc */
  if(isVid){ _fsVideoEls[key]=el; if(_fsWantPlay[key]&&el.paused){ el.play().catch(function(){}); } }
  return true;
}
/* a click on a clip's picture: play / pause it in the picture (one at a time), on Video Presets > Advanced only */
function _lbvPlay(pic){
  const card=pic&&pic.closest?pic.closest('.vc'):null; if(!card||!(typeof fsPresetId!=='undefined'&&fsPresetId)) return;
  const name=card.dataset.src||'', it=_fsMediaItem(name); if(!it||it.kind!=='video') return;
  let vid=pic.querySelector('video.fs-prev');
  if(vid&&!vid.paused){ vid.pause(); return; }
  document.querySelectorAll('video.fs-prev').forEach(function(x){ if(x!==vid){ try{ x.pause(); }catch(e){} } });
  if(!vid){
    const url=_fsMediaUrl(name);
    if(!url){ if(_fsMediaGone(name)) showAlert({variant:'warning',title:'File not in this app',message:'Relink “'+name+'” first: click RELINK on its card.'}); return; }   /* 16ma-sealed: nothing while it is still being fetched */
    vid=document.createElement('video'); vid.className='fs-prev'; vid.src=url; vid.playsInline=true; vid.setAttribute('playsinline',''); vid.loop=true; vid.disablePictureInPicture=true;
    const hint=pic.querySelector('.wire-thumb-upload-hint');
    vid.addEventListener('play',function(){ card.classList.add('vc-playing'); if(hint) hint.innerHTML=_lbIcoHTML('pause'); pic.setAttribute('aria-label','Pause '+name); _lbvTick(card,vid,it); });
    vid.addEventListener('pause',function(){ card.classList.remove('vc-playing'); if(hint) hint.innerHTML=_lbIcoHTML('play'); pic.setAttribute('aria-label','Play '+name+' here'); _lbvTick(card,vid,it,true); });
    vid.addEventListener('timeupdate',function(){ if(!vid.paused) _lbvTick(card,vid,it); });
    pic.appendChild(vid);
  }
  vid.play().catch(function(){});
}
function _fsPreviewToggle(btn){
  const host=btn.parentElement; if(!host) return; const name=host.dataset.src||'';
  let vid=host.querySelector('video.fs-prev');
  if(vid&&!vid.paused){ vid.pause(); return; }
  document.querySelectorAll('video.fs-prev').forEach(function(v){ if(v!==vid){ try{ v.pause(); }catch(e){} } });
  if(!vid){
    const url=_fsMediaUrl(name);
    if(!url){ if(_fsMediaGone(name)) showAlert({variant:'warning',title:'File not in this app',message:'Open the Video tab and relink “'+name+'” first.'}); return; }
    vid=document.createElement('video'); vid.className='fs-prev'; vid.src=url; vid.playsInline=true; vid.setAttribute('playsinline',''); vid.loop=true; vid.disablePictureInPicture=true;
    vid.addEventListener('play',function(){ host.classList.add('previewing'); btn.innerHTML=_lbIcoHTML('pause'); });
    vid.addEventListener('pause',function(){ host.classList.remove('previewing'); btn.innerHTML=_lbIcoHTML('play'); });
    host.appendChild(vid);
  }
  vid.play().catch(function(){});
}
function _fsRemoveMediaAsk(name){
  const it=_fsMediaItem(name); if(!it) return;
  _lbDelAsk('src',name,'vp'); return;
}
/* RELINK on a card whose file is not on this computer. When this app keeps ANOTHER file of its kind under the card's old name it is offered first,
   by name and size: up to v0.8.7 a RELINK took any file and left the old size in the show, so that may be the very clip the show played (16ma-sealed) */
function _fsRelinkAny(name){
  const it=_fsMediaItem(name), kept=it&&_files.other[_fileKey(it)]; if(!kept||(/^video\//.test(kept.type||'')?'video':'image')!==it.kind){ _fsPickMedia(name); return; }
  const m=it.media||{};
  showConfirm({variant:'warning',title:'Use the file this app keeps?',message:'This app keeps a file under this name: '+(kept.name||name)+' ('+_fsSizeSay(kept.size)+'). “'+name+'” was made from '+(m.fileName||'another file')+(m.size?' ('+_fsSizeSay(m.size)+')':'')+'. Use the kept file, or pick yours? Another show on this computer may have put it there.',
    confirmLabel:'Use the kept file',onConfirm:function(){ _fsRelinkTake(name,kept); },other:{label:'Pick a file',run:function(){ _fsPickMedia(name); }}});
}
function _fsSizeSay(n){ n=n||0; return n>=1048576?(n/1048576).toFixed(1)+' MB':(n>=1024?Math.round(n/1024)+' KB':n+' bytes'); }
function _fsPickMedia(relinkName){
  let inp=document.getElementById('fs-media-file');
  if(!inp){ inp=document.createElement('input'); inp.type='file'; inp.id='fs-media-file'; inp.accept='video/*,image/*'; inp.style.display='none'; document.body.appendChild(inp);
    inp.addEventListener('change',function(){ const files=inp.files; const rl=inp.dataset.relink||''; inp.dataset.relink=''; if(rl&&files&&files[0]){ _fsRelinkFile(rl,files[0]); } else { _fsImportFiles(files); } inp.value=''; }); }
  inp.multiple=!relinkName; inp.dataset.relink=relinkName||'';
  inp.click();
}
function _fsSrcListDragOver(ev){ const dt=ev.dataTransfer; if(!dt||!dt.types) return; if(Array.prototype.indexOf.call(dt.types,'Files')<0) return; ev.preventDefault(); dt.dropEffect='copy'; const el=document.getElementById('fs-source-list'); if(el) el.classList.add('fs-files-hot'); }
function _fsSrcListDragLeave(ev){ const el=document.getElementById('fs-source-list'); if(el) el.classList.remove('fs-files-hot'); }
function _fsSrcListDrop(ev){ const dt=ev.dataTransfer; const el=document.getElementById('fs-source-list'); if(el) el.classList.remove('fs-files-hot'); if(!dt||!dt.files||!dt.files.length) return; ev.preventDefault(); ev.stopPropagation(); _fsImportFiles(dt.files); }
function _fsImportFiles(files){
  const all=Array.prototype.slice.call(files||[]), list=all.filter(function(f){ return /^(video|image)\//.test(f.type); });
  if(!list.length){ if(typeof showAlert==='function') showAlert({variant:'info',title:'Not a video or image',message:'Drop or pick video (MP4, MOV, WebM) or image files.'}); return; }
  /* 16ks: the import's ONE undo step is recorded when its first file LANDS (seconds after the pick for a clip). A step recorded at the pick equals the show until then and would be dropped as an empty step.
     16ma-sealed: worked on meanwhile (another edit, an Undo)? Then the next clip has a step of its own, so an Undo, or a Redo of what was undone, never takes clips with it that landed after. */
  let mine=null; const _land=function(){ if(mine!==null&&!_redoStack.length&&_undoStack[_undoStack.length-1]===mine) return; pushUndo(); mine=_undoStack[_undoStack.length-1]; };
  const F=_files, bad=all.filter(function(f){ return list.indexOf(f)<0; }).map(function(f){ return f.name||'a file'; }), full=[];   /* bad: what cannot be added; first the files the browser calls neither a video nor a picture (MXF, BRAW, WAV, PDF ...) */
  _fsSetSrcTab('video');
  const el=document.getElementById('fs-source-list'); if(el) el.classList.add('fs-importing');
  return _fileBusy(F,list.reduce(function(chain,f){ return chain.then(function(){ if(F!==_files) return; return _fsImportOne(f,_land).then(function(r){ if(r&&!r.kept) full.push(f.name||'a file'); },function(e){ console.warn('media import failed',f.name,e); bad.push(f.name||'a file'); }); }); },Promise.resolve())
    .then(function(){ const el2=document.getElementById('fs-source-list'); [el,el2].forEach(function(x){ if(x) x.classList.remove('fs-importing'); }); if(F!==_files) return;   /* another show is open */
      _fsSrcSig=''; _fsRenderSources(true); _isDirty=true; _updateDirtyIndicator(); scheduleAutoSave(); scheduleRender(); if(fsPresetId) renderFullscreen(); _fsImportSay(bad,full); }));
}
/* a note that comes by itself, seconds after a drop or a pick, waits until the question on the screen is answered (it took its place, and the answer with it) */
function _fsSay(o){ if(_lbUNDlg()){ const F=_files; setTimeout(function(){ if(F===_files) _fsSay(o); },400); return; } showAlert(o); }
/* one window at the end of a drop for what did not go well (16ma-sealed; before, nothing was said and a full disk stopped the rest of the drop) */
function _fsImportSay(bad,full){
  if(!bad.length&&!full.length) return; const q=function(a){ return a.slice(0,8).map(function(x){ return '“'+x+'”'; }).join(', ')+(a.length>8?' and '+(a.length-8)+' more':''); };
  _fsSay({variant:'warning',title:full.length?'Not kept on this computer':'Not added',message:(full.length?q(full)+(full.length>1?' play':' plays')+' until you close this show, but there is no room on this computer to keep '+(full.length>1?'them':'it')+'. Free some space, open the show again and click RELINK on '+(full.length>1?'their cards.':'its card.'):'')+(full.length&&bad.length?'\n\n':'')+(bad.length?q(bad)+' could not be read by this app and '+(bad.length>1?'were':'was')+' not added.':'')});
}
/* a file's kind, details and cover, as the browser reads them; refuses one it cannot read */
function _fileRead(file,url){
  const isVideo=/^video\//.test(file.type||''), media={type:file.type,size:file.size,fileName:file.name||'',w:0,h:0,dur:0,hasAudio:false,coverTime:0,peaks:null}; let img='', p;
  if(isVideo){
    const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.preload='auto'; v.src=url;
    p=new Promise(function(res,rej){ v.onloadedmetadata=function(){ res(); }; v.onerror=function(){ rej(new Error('video metadata')); }; setTimeout(res,8000); }).then(function(){ return _lbqRealDur(v); })   /* 16lq-webmdur */
      .then(function(){ media.w=v.videoWidth||0; media.h=v.videoHeight||0; media.dur=isFinite(v.duration)?v.duration:0; media.coverTime=Math.min(1,media.dur/2); return _fsFrameAt(v,media.coverTime); })
      .then(function(im){ img=im; return _fsProbeAudio(v); })
      .then(function(has){ media.hasAudio=!!has; return _fsAudioPeaks(file); })
      .then(function(res){ media.peaks=(res&&res.peaks)||null; if(res){ media.channels=res.channels||0; media.sampleRate=res.sampleRate||0; } if(media.peaks&&media.peaks.some(function(x){ return x>0.01; })) media.hasAudio=true; return _fsParseIsoBmff(file); })
      .then(function(info){ _fsApplyBoxInfo(media,info); _lbtNoPic(media,info,v); if(!media.fps) return _fsProbeFps(v).then(function(f){ media.fps=f||0; }); })
      .then(function(){ try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(e){} });
  } else {
    const im=new Image(); im.src=url;
    p=new Promise(function(res,rej){ im.onload=function(){ res(); }; im.onerror=function(){ rej(new Error('image')); }; }).then(function(){ media.w=im.naturalWidth; media.h=im.naturalHeight; img=_fsShrink(im,im.naturalWidth,im.naturalHeight); });
  }
  return p.then(function(){ return {kind:isVideo?'video':'image',img:img,media:media}; });
}
/* one file into the show: kept under a key of its own and read at the same time, its card lands when both are done. Gives {it: its entry,
   kept: is it in the store?}, null when another show was opened meanwhile; fails when the file cannot be read (nothing is left behind) */
function _fsImportOne(file,land){
  const base=((file.name||'media').replace(/\.[^.]+$/,'').slice(0,40)||'media').toUpperCase();   /* 16lc-vpfinish (D11, Omar: "the system default should be to capitalize but user can do it however they want") */
  const F=_files, key=_fileKeyNew(), kept=_mdbAdd(key,file), gone=function(){ _fileDrop(F,key); kept.then(function(ok){ if(ok) _mdbDel(key); }); };
  _filePut(F,key,file);
  return _fileBusy(F,_fileRead(file,F.url[key]).then(function(r){ return kept.then(function(ok){ return ok?_fileOwnCopy(F,key).then(function(){ return true; }):false; }).then(function(ok){
    if(F!==_files){ gone(); return null; }
    if(typeof land==='function') land();   /* 16ks: the undo step, straight before the write */
    const c=CUSTOM_COLORS[customLibrary.length%CUSTOM_COLORS.length]; r.media.key=key; r.media.path=_fsPathFor(file);   // path: desktop shell only; '' in a browser
    return {it:_srcLibBorn(_lbfFileItem({l:_lbfUniqueFile(base),c:c,kind:r.kind,img:r.img,media:r.media})),kept:ok};   /* 16lc-vpfinish (D12): its own cable colour, in the import's Undo step. The name is chosen now: two files of one name never land as one */
  }); },function(e){ gone(); throw e; }));
}
/* 16lm-relink (the full test's minor 11, Omar 2026-10-14 "build it"): RELINK on a missing file's card took ANY file without a
   word and kept the old file's details (length, size, resolution, picture). Now the file picked is compared with the one the show
   knows: the same file relinks as before; another file asks first. 16ma-sealed: the same = the same number of bytes, whatever it is
   called (a download is 'Walk In (1).webm', a Mac writes ó as two signs): asked by name, the card got a key of its own and every move
   to the other computer asked for RELINK again. Only a .bmp needs its name too (all of one resolution have the same size). Use this file takes its details as an
   import reads them (length, size, resolution, frame rate, codecs, audio, type, file name, place on disk, cover picture, also as
   the cover of every BG it is on), one Undo step. A picture for a video (or a video for a picture) is refused with a note. Undo
   puts the card back as it was: it asks for its file again (16ma-sealed). Desktop only. */
function _fsRelinkAsk(name,file){
  const it=_fsMediaItem(name); if(!it||!file) return false;
  const m=it.media||{}, t=String(file.type||''), fk=/^video\//.test(t)?'video':(/^image\//.test(t)?'image':''), vid=it.kind==='video', what=vid?'video':'picture';
  if(fk!==(vid?'video':'image')){ if(typeof showAlert==='function') showAlert({variant:'warning',title:'Not a '+what,message:'\u201c'+name+'\u201d is a '+what+'. Pick a '+what+' file to relink it.'}); return true; }
  const named=!m.fileName||m.fileName===file.name; if(m.size?(m.size===file.size&&(named||!_fileBmp(m))):named) return false;   /* the same file: relinked as before */
  const sz=_fsSizeSay;
  const was=(m.fileName||'another file')+(m.size?' ('+sz(m.size)+')':''), now=(file.name||'this file')+' ('+sz(file.size)+')';
  if(typeof showConfirm!=='function') return false;
  showConfirm({variant:'warning',title:'A different file',message:'\u201c'+name+'\u201d was made from '+was+'. You picked '+now+'. Use this file? Its length, size and picture replace the old ones.',confirmLabel:'Use this file',cancelLabel:'Cancel',onConfirm:function(){ _fsRelinkTake(name,file); }});
  return true;
}
/* the details of the file picked, read as _fsImportOne reads them; the Undo step is recorded when they land (16ks) */
function _fsRelinkTake(name,file){
  const it0=_fsMediaItem(name); if(!it0) return Promise.resolve(); const was=_fileKey(it0), F=_files, key=_fileKeyNew(), kept=_mdbAdd(key,file), gone=function(){ _fileDrop(F,key); kept.then(function(ok){ if(ok) _mdbDel(key); }); };
  _filePut(F,key,file); F.pick[was]=key;
  return _fileBusy(F,_fileRead(file,F.url[key]).then(function(r){ return kept.then(function(ok){ return ok?_fileOwnCopy(F,key).then(function(){ return true; }):false; }).then(function(ok){
    const it=(F===_files&&F.pick[was]===key?customLibrary:[]).find(function(c){ return c&&c.kind&&_fileKey(c)===was; }); if(!it){ gone(); return; }   /* 16ma-sealed: the card it began with, whatever it is called now; a later pick for that card wins */
    pushUndo();
    r.media.key=key; r.media.path=_fsPathFor(file);   /* desktop shell only; '' in a browser */
    _srcPut(it,{media:r.media}); if(r.img) _fileCover(it,r.img);
    _fsSrcSig=''; _fsRenderSources(true);
    _isDirty=true; _updateDirtyIndicator(); scheduleAutoSave();
    scheduleRender(); if(fsPresetId) renderFullscreen(); if(!ok) _fsImportSay([],[file.name||name]);
  }); },function(e){ console.warn('media relink: the file could not be read',file.name,e); gone(); if(F===_files) _fsSay({variant:'warning',title:'File not read',message:'“'+(file.name||'This file')+'” could not be read by this app. Nothing was changed.'}); }));
}
/* the same file again (its name and size are what the show knows): it goes under the key the card already has. The show does not change: no Undo
   step, no Save light, and another computer, an older save or an Undo keep the link (16ma-sealed) */
function _fsRelinkFile(name,file){
  if(_fsRelinkAsk(name,file)) return;   /* 16lm-relink */
  const it=_fsMediaItem(name); if(!it) return; const F=_files, key=_fileKey(it), draw=function(){ if(F!==_files) return; _fsSrcSig=''; _fsRenderSources(true); if(fsPresetId) renderFullscreen(); }; delete F.pick[key]; _filePut(F,key,file); draw();
  _fileBusy(F,_mdbAdd(key,file).then(function(ok){ if(ok) return _fileOwnCopy(F,key).then(draw); if(F===_files) _fsImportSay([],[file.name||name]); }));
}
// ── the tile: mount a <video> in every chip / box that holds one ───────
function _fsLayerKey(pid,sid,n){ return 'L:'+pid+':'+sid+':'+n; }
function _fsKeyParts(key){ const a=key.split(':'); return a[0]==='BG'?{pid:a[1],sid:a[2],n:0}:{pid:a[1],sid:a[2],n:parseInt(a[3])}; }
function _fsMountVideos(){
  const canvas=document.getElementById('fs-canvas'); if(!canvas||!fsPresetId) return;
  const prev=_fsVideoEls; _fsVideoEls={};
  const p=presets.find(function(x){ return x.id===fsPresetId; }); if(!p) return;
  canvas.querySelectorAll('.layer-chip[data-pid][data-sid][data-lid]').forEach(function(chip){
    const pid=chip.dataset.pid, sid=chip.dataset.sid, n=parseInt(chip.dataset.lid);
    const v=getL(pid,sid,n); const it=v?_fsMediaItem(v):null; if(!it) return;
    const url=_fsMediaUrl(v); if(!url){ if(_fsMediaGone(v)){ chip.classList.add('fs-vid-missing'); chip.title='Media file missing, open the Video tab to relink it'; } return; }
    const inner=chip.querySelector('.chip-inner')||chip;   // absolute + inset:0 = the layer window (16hz: never re-positioned, that shrank it to the label)
    const key=_fsLayerKey(pid,sid,n); const s=screens.find(function(x){ return x.id===sid; }); const lm=getLayerMedia(pid,sid,n);
    const isVid=it.kind==='video';
    const el=isVid?_fsMakeVideo(key,url,prev[key],lm):_fsMakeImg(url);
    inner.style.zIndex='0';   // stacking context: the media sits at z -1, above the cover, under the name / res labels
    _fsApplyFit(el,chip,it,lm,s,pid,sid,n);
    el.style.filter=_fsLookFilter(lm);
    _fsTakeChipBg(inner,el);
    inner.insertBefore(el,inner.firstChild);
    if(isVid){ _fsVideoEls[key]=el; if(_fsWantPlay[key]&&el.paused){ el.play().catch(function(){}); } }
  });
  screens.forEach(function(s){
    const bg=(typeof getBgName==='function')?getBgName(p.id,s.id):''; const it=bg?_fsMediaItem(bg):null; if(!it) return;
    const url=_fsMediaUrl(bg); if(!url) return;
    if(_cbMountBg(p,s,canvas,prev,it,url)) return;   /* 16lg-blend (R4): a combined screen's BG once, over the whole screen; a slave's own is hidden */
    const box=canvas.querySelector('.screen-box[data-pid="'+p.id+'"][data-sid="'+s.id+'"]'); if(!box) return;
    const key='BG:'+p.id+':'+s.id; const lm=getLayerMedia(p.id,s.id,0); const isVid=it.kind==='video';
    const vid=isVid?_fsMakeVideo(key,url,prev[key],lm):_fsMakeImg(url);
    const host=box.querySelector('.screen-inner')||box;   // 16jp: the cover paints on .screen-inner; a clip mounted above it in the box played unseen underneath
    if(!host.style.zIndex) host.style.zIndex='0'; if(getComputedStyle(host).position==='static') host.style.position='relative';
    const _bgsR=_bgsRec(p,s), gB=_bgsR?_bgsGeom(it,_bgsR,parseInt(s.w),parseInt(s.h),0,0):_fsMediaGeom(it,lm,parseInt(s.w),parseInt(s.h),true);   /* 16li-bgsrc */ const kB=(parseFloat(box.style.width)||box.offsetWidth||1)/Math.max(1,parseInt(s.w));   // 16jq: BG = 1:1 + crop
    if(gB){ _fsPlaceMedia(vid,gB,kB,'position:absolute;pointer-events:none;background:transparent;z-index:-1;'); host.style.overflow='hidden'; }
    else vid.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:none;z-index:-1;pointer-events:none;background:transparent';
    vid.style.filter=_fsLookFilter(lm); vid.dataset.baseOp='1';
    host.style.background=_bgsR?_bgsBase(p,s):'transparent';   /* 16jr: no cover behind a mounted BG clip; 16li-bgsrc: the destination's colour around a SOURCE file's box */
    host.insertBefore(vid,host.firstChild);
    if(gB&&!_bgsR) _fsOutline(host,gB,kB);   /* 16li-bgsrc: a SOURCE box has its own outline while it is picked */
    if(isVid){ _fsVideoEls[key]=vid; if(_fsWantPlay[key]&&vid.paused){ vid.play().catch(function(){}); } }
  });
  Object.keys(prev).forEach(function(k){ if(!_fsVideoEls[k]){ try{ prev[k].pause(); }catch(e){} delete _fsWantPlay[k]; } });
  _fsRenderTimeline();
}
// ── transport ───────────────────────────────────────────────────────────
function _fsTargetKey(){ if(!fsPresetId) return ''; if(selLayer&&selLayer.pid===fsPresetId){ const v=selLayer.n?getL(selLayer.pid,selLayer.sid,selLayer.n):getBgName(selLayer.pid,selLayer.sid); if(v&&_fsIsVideo(v)) return selLayer.n?_fsLayerKey(selLayer.pid,selLayer.sid,selLayer.n):('BG:'+selLayer.pid+':'+selLayer.sid); } if(sel&&sel.pid===fsPresetId){ const bg=getBgName(sel.pid,sel.sid); if(bg&&_fsIsVideo(bg)) return 'BG:'+sel.pid+':'+sel.sid; } return ''; }
function _fsStopKeys(keys){ keys.forEach(function(k){ const vid=_fsVideoEls[k]; delete _fsWantPlay[k]; try{ vid.pause(); const q=_fsKeyParts(k); vid.currentTime=getLayerMedia(q.pid,q.sid,q.n).in||0; }catch(e){} }); _fsResetFades(); _fsTlSync(); }
function _fsPlay(){ _fsPresetPlaying=false; _fsPlayKeys(_fsTargetKeys()); }
function _fsClipPlayToggle(){ const keys=_fsTargetKeys(); if(!keys.length) return; const playing=keys.some(function(k){ return !_fsVideoEls[k].paused; }); if(playing) _fsPauseKeys(keys); else _fsPlay(); }   // 16in: CLIP play is always the picked layer alone
function _fsPause(){ _fsPauseKeys(_fsTargetKeys()); }
function _fsStop(){ _fsStopKeys(_fsTargetKeys()); if(!Object.keys(_fsVideoEls).some(function(k){ return !_fsVideoEls[k].paused; })) _fsPresetPlaying=false; }
function _fsPauseAll(){ _fsPresetPlaying=false; Object.keys(_fsVideoEls).forEach(function(k){ try{ _fsVideoEls[k].pause(); }catch(e){} }); _fsWantPlay={}; if(_fsTlRaf){ cancelAnimationFrame(_fsTlRaf); _fsTlRaf=0; } _fsMeterLv=[0,0]; _fsMeterPk=[0,0]; _fsMeterDraw(); }   /* the loop that lets the meters fall has stopped too */
function _fsPresetPlay(){ const keys=Object.keys(_fsVideoEls); if(!keys.length) return; _fsPresetPlaying=true; _fsPlayKeys(keys); }
function _fsPresetPlayToggle(){ const keys=Object.keys(_fsVideoEls); if(!keys.length) return; const any=keys.some(function(k){ return !_fsVideoEls[k].paused; }); if(any&&_fsPresetPlaying) _fsPresetPause(); else _fsPresetPlay(); }
function _fsPresetPause(){ _fsPauseKeys(Object.keys(_fsVideoEls)); }
function _fsPresetStop(){ _fsStopKeys(Object.keys(_fsVideoEls)); _fsPresetPlaying=false; }
function _fsGoToLast(n){ const t=_fsTargetKey(); const vid=_fsVideoEls[t]; if(!vid||!isFinite(vid.duration)||!vid.duration) return; const q=_fsKeyParts(t); const lm=getLayerMedia(q.pid,q.sid,q.n); const fps=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid))); const end=lm.out!=null?lm.out:vid.duration; const tt=_fsSnapFrame(Math.max(lm.in||0,end-n),fps); try{ vid.currentTime=Math.max(0,Math.min(vid.duration-0.001,tt)); }catch(e){} _fsTlSync(); }
/* 16kl (Omar): the Preset group's 30 / 20 / 10: every video in the preset jumps to ITS OWN last n seconds (before its Out, never before its In). Playback state is left alone, so a playing preset keeps playing from there. */
function _fsPresetGoToLast(n){ Object.keys(_fsVideoEls).forEach(function(t){ const vid=_fsVideoEls[t]; if(!vid||!isFinite(vid.duration)||!vid.duration) return; const q=_fsKeyParts(t); const lm=getLayerMedia(q.pid,q.sid,q.n); const fps=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid))); const end=lm.out!=null?lm.out:vid.duration; const tt=_fsSnapFrame(Math.max(lm.in||0,end-n),fps); try{ vid.currentTime=Math.max(0,Math.min(vid.duration-0.001,tt)); }catch(e){} }); _fsTlSync(); }
// the audio level line across the waveform: bottom = 0 %, middle = 100 %, top = 200 % (boost through the audio graph)
function _fsApplyGain(vid,level){ const rec=vid?_fsMeterNodes.get(vid):null; if(rec&&rec.gain) rec.gain.gain.value=Math.max(1,(level==null?100:level)/100); }
function _fsVolStart(ev){ if(ev.button!==0) return; ev.stopPropagation(); ev.preventDefault(); if(!_fsVideoEls[_fsTargetKey()]) return; const track=ev.currentTarget.parentNode; _fsVolFineRef=null; try{ ev.currentTarget.focus({preventScroll:true}); }catch(e2){} const _lvSnap=(typeof _snapshot==='function')?_snapshot():null; const move=function(e){ const r=track.getBoundingClientRect(); const f=1-Math.max(0,Math.min(1,(e.clientY-r.top)/Math.max(1,r.height))); _fsSetLevel(_fsVolFine(e,Math.round(f*200/5)*5)); }; if(ev.shiftKey) _fsVolFine(ev,0); const up=function(){ window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); if(_lvSnap&&typeof pushUndoFrom==='function') pushUndoFrom(_lvSnap); }; window.addEventListener('mousemove',move); window.addEventListener('mouseup',up); }
function _fsVolFine(e,coarse){ if(!e.shiftKey){ _fsVolFineRef=null; return coarse; } if(!_fsVolFineRef){ const t=_fsTargetKey(); const q=t?_fsKeyParts(t):null; _fsVolFineRef={y:e.clientY,lvl:q?getLayerMedia(q.pid,q.sid,q.n).level:coarse}; } return Math.max(0,Math.min(200,Math.round(_fsVolFineRef.lvl+(_fsVolFineRef.y-e.clientY)))); }
function _fsVolKey(e){ const up=(e.key==='ArrowUp'||e.key==='ArrowRight'), dn=(e.key==='ArrowDown'||e.key==='ArrowLeft'); if(!up&&!dn) return; e.preventDefault(); e.stopPropagation();   /* the arrows must not nudge the picked layer */ const t=_fsTargetKey(); if(!_fsVideoEls[t]) return; const q=_fsKeyParts(t); const cur=Math.round(getLayerMedia(q.pid,q.sid,q.n).level); const nx=Math.max(0,Math.min(200,cur+(up?1:-1)*(e.shiftKey?10:1))); if(nx===cur) return; if(!e.repeat&&typeof pushUndo==='function') pushUndo();   /* a held key is one undo step */ _fsSetLevel(nx); }
function _fsVolReset(ev){ ev.stopPropagation(); ev.preventDefault(); if(!_fsVideoEls[_fsTargetKey()]) return; const _s=(typeof _snapshot==='function')?_snapshot():null; _fsSetLevel(100); if(_s&&typeof pushUndoFrom==='function') pushUndoFrom(_s); }
function _fsSetLM(patch){ const pm=_fsPickedMedia(); if(!pm) return; if(typeof pushUndo==='function') pushUndo(); setLayerMedia(pm.pid,pm.sid,pm.n,patch); const t=pm.n?_fsLayerKey(pm.pid,pm.sid,pm.n):'BG:'+pm.pid+':'+pm.sid; const vid=_fsVideoEls[t]; const lm=getLayerMedia(pm.pid,pm.sid,pm.n); if(vid){ vid.loop=!!(lm.loop&&lm.out==null); vid.playbackRate=_fsRateOf(lm); vid.volume=Math.max(0,Math.min(1,lm.level/100)); vid.muted=(lm.level===0); _fsApplyGain(vid,lm.level); } }
function _fsToggleLoop(){ const t=_fsTargetKey(); if(!t) return; const q=_fsKeyParts(t); _fsSetLM({loop:!getLayerMedia(q.pid,q.sid,q.n).loop}); _fsRenderTimeline(true); renderFsPanel(true); }
function _fsSetLevel(v){ const t=_fsTargetKey(); if(!t) return; const q=_fsKeyParts(t); setLayerMedia(q.pid,q.sid,q.n,{level:Math.max(0,Math.min(200,parseInt(v)||0))}); const vid=_fsVideoEls[t]; const lm=getLayerMedia(q.pid,q.sid,q.n); if(vid){ vid.volume=Math.min(1,lm.level/100); vid.muted=(lm.level===0); _fsApplyGain(vid,lm.level); } _fsVolSync(lm.level); const l2=document.getElementById('fs-props-lvl'); if(l2) l2.textContent=lm.level+'%'; }
function _fsSetSpeed(v){ const n=parseInt(v,10); _fsSetLM({speed:isNaN(n)?100:Math.max(0,Math.min(400,n))}); renderFsPanel(true); }   /* 16kf: 0 is a real value (still frame) */
function _fsRateOf(lm){ const sp=(!lm||lm.speed==null)?100:Number(lm.speed); if(!isFinite(sp)) return 1; return sp<=0?0:Math.max(.1,Math.min(4,sp/100)); }   /* the one place a stored speed becomes a playback rate */
function _fsSpeedOptions(cur){ const c=parseInt(cur,10); const list=_FS_SPEED_STEPS.slice(); if(!isNaN(c)&&list.indexOf(c)<0){ list.push(c); list.sort(function(a,b){ return a-b; }); }
  return list.map(function(p){ return {value:String(p),label:_fsSpeedLabel(p),meta:(p===0?'still frame':(p===100?'normal':(_FS_SPEED_STEPS.indexOf(p)<0?'set before':'')))}; }); }
/* 16kj+ clip-transport: Mark In / Mark Out / Clear act at the playhead, snapped to a whole frame, one undo step each, and never pause the clip (usable while it plays). Keys I and O. */
function _fsMarkCtx(){ const t=_fsTargetKey(); const vid=_fsVideoEls[t]; if(!vid||!isFinite(vid.duration)||!vid.duration) return null; const q=_fsKeyParts(t); const fps=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid))); return {t:t,vid:vid,q:q,fps:fps,dur:vid.duration,lm:getLayerMedia(q.pid,q.sid,q.n)}; }
function _fsMarkApply(c,patch){ if(typeof pushUndo==='function') pushUndo(); setLayerMedia(c.q.pid,c.q.sid,c.q.n,patch); const lm=getLayerMedia(c.q.pid,c.q.sid,c.q.n); c.vid.loop=!!(lm.loop&&lm.out==null); _fsTlSync(); renderFsPanel(true); }
function _fsSetIn(){ const c=_fsMarkCtx(); if(!c) return; let tIn=Math.max(0,Math.min(c.dur-1/c.fps,_fsSnapFrame(c.vid.currentTime,c.fps))); if(tIn<0.5/c.fps) tIn=0; const out=(c.lm.out!=null&&(c.lm.out-tIn)<(1/c.fps-1e-4))?null:c.lm.out;   /* an In at or past Out sends Out back to the clip end (the old rule), otherwise one frame minimum like the handles */ if(Math.abs(tIn-(c.lm.in||0))<1e-6&&out===c.lm.out) return; _fsMarkApply(c,{in:tIn,out:out}); }
function _fsSetOut(){ const c=_fsMarkCtx(); if(!c) return; const tOut=Math.max((c.lm.in||0)+1/c.fps,_fsSnapFrame(c.vid.currentTime,c.fps)); const out=(tOut>=c.dur-0.5/c.fps)?null:tOut;   /* within half a frame of the end = clip end, like the handles */ if(out===c.lm.out||(out!=null&&c.lm.out!=null&&Math.abs(out-c.lm.out)<1e-6)) return; _fsMarkApply(c,{out:out}); }
function _fsClearInOut(){ const c=_fsMarkCtx(); if(!c) return; if(!(c.lm.in>0)&&c.lm.out==null) return; _fsMarkApply(c,{in:0,out:null}); }
function _fsSeekFrac(f){ const t=_fsTargetKey(); const vid=_fsVideoEls[t]; if(!vid||!isFinite(vid.duration)) return; f=Math.max(0,Math.min(1,f)); const q=_fsKeyParts(t); const fps=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid))); const tt=_fsSnapFrame(f*(vid.duration||0),fps); const keys=_fsPresetPlaying?Object.keys(_fsVideoEls):[t]; keys.forEach(function(k){ const v2=_fsVideoEls[k]; try{ v2.currentTime=tt; }catch(e){} }); _fsTlSync(); }
function _fsSetCover(){ const t=_fsTargetKey(); const vid=_fsVideoEls[t]; if(!vid||!vid.videoWidth) return; const q=_fsKeyParts(t); const name=q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid); const it=_fsMediaItem(name); if(!it) return; if(typeof pushUndo==='function') pushUndo(); _fileCover(it,_fsShrink(vid,vid.videoWidth,vid.videoHeight)); it.media.coverTime=vid.currentTime; _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); scheduleRender(); renderFullscreen(); _fsRenderTimeline(true); }   // 16ij: the Cover thumb in the transport strip
function _fsTlScrubStart(ev){ if(ev.button!==0) return; const move=function(e){ _fsSeekFrac(_fsTlFrac(e)); }; move(ev); const up=function(){ window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); }; window.addEventListener('mousemove',move); window.addEventListener('mouseup',up); ev.preventDefault(); }
function _fsTlTrimStart(ev,which){
  if(ev.button!==0) return; ev.stopPropagation(); ev.preventDefault();
  const t=_fsTargetKey(); const vid=_fsVideoEls[t]; if(!vid||!isFinite(vid.duration)||!vid.duration) return;
  const q=_fsKeyParts(t); const it=_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid)); const fps=_fsClipFps(it); const dur=vid.duration;
  if(typeof pushUndo==='function') pushUndo();
  delete _fsWantPlay[t]; try{ vid.pause(); }catch(e){}
  const move=function(e){
    const lm=getLayerMedia(q.pid,q.sid,q.n); let tt=_fsSnapFrame(_fsTlFrac(e)*dur,fps);
    if(which==='in'){ const hi=(lm.out!=null?lm.out:dur)-1/fps; tt=Math.max(0,Math.min(hi,tt)); setLayerMedia(q.pid,q.sid,q.n,{in:tt}); }
    else { tt=Math.max((lm.in||0)+1/fps,tt); setLayerMedia(q.pid,q.sid,q.n,{out:(tt>=dur-0.5/fps)?null:tt}); }
    _fsTlSync();   // 16il: the playhead stays where it is while you trim
  };
  move(ev);
  const up=function(){ window.removeEventListener('mousemove',move); window.removeEventListener('mouseup',up); const lm=getLayerMedia(q.pid,q.sid,q.n); vid.loop=!!(lm.loop&&lm.out==null); const lo=lm.in||0, hi=lm.out!=null?lm.out:dur; if(vid.currentTime<lo||vid.currentTime>hi){ try{ vid.currentTime=Math.min(Math.max(vid.currentTime,lo),hi); }catch(e){} } renderFsPanel(true); _fsTlSync(); };
  window.addEventListener('mousemove',move); window.addEventListener('mouseup',up);
}
function _fsLookFilter(lm){ const f=[]; if(lm.hue) f.push('hue-rotate('+lm.hue+'deg)'); if(lm.sat) f.push('saturate('+(100+lm.sat)+'%)'); if(lm.bri) f.push('brightness('+(100+lm.bri)+'%)'); if(lm.con) f.push('contrast('+(100+lm.con)+'%)'); if(lm.bw) f.push('grayscale(1)'); if(lm.neg) f.push('invert(1)'); if(lm.sepia) f.push('sepia(1)'); return f.length?f.join(' '):'none'; }
function _fsPickedMedia(){
  if(!fsPresetId) return null;
  if(selLayer&&selLayer.pid===fsPresetId){ const v=selLayer.n?getL(selLayer.pid,selLayer.sid,selLayer.n):getBgName(selLayer.pid,selLayer.sid); const it=v?_fsMediaItem(v):null; if(it) return {pid:selLayer.pid,sid:selLayer.sid,n:selLayer.n,name:v,it:it}; }
  if(sel&&sel.pid===fsPresetId){ const bg=getBgName(sel.pid,sel.sid); const it=bg?_fsMediaItem(bg):null; if(it) return {pid:sel.pid,sid:sel.sid,n:0,name:bg,it:it}; }
  return null;
}
function _fsSetFade(k,v){ const pm=_fsPickedMedia(); if(!pm) return; if(typeof pushUndo==='function') pushUndo(); const patch={}; patch[k]=Math.max(0,Math.min(10,Math.round((parseFloat(v)||0)*10)/10)); setLayerMedia(pm.pid,pm.sid,pm.n,patch); renderFsPanel(true); }
function _fsStepFrame(dir){ const key=_fsTargetKey(); const vid=_fsVideoEls[key]; if(!vid) return; const q=_fsKeyParts(key); const fps=_fsClipFps(_fsMediaItem(q.n?getL(q.pid,q.sid,q.n):getBgName(q.pid,q.sid))); delete _fsWantPlay[key]; try{ vid.pause(); }catch(e){} const dur=isFinite(vid.duration)?vid.duration:1e9; const f=Math.round(vid.currentTime*fps)+dir; try{ vid.currentTime=Math.max(0,Math.min(dur-1/fps,f/fps+0.0005)); }catch(e){} _fsResetFades(); _fsTlSync(); }
// older items: the file name comes back with the stored File, codecs / fps / channels from the file itself
function _fsEnrichMedia(it,blob){
  const _get=function(){ return it.media||null; }, _set=function(v){ if(v===null) delete it.media; else it.media=v; }, _a=_lbPart(_get);   /* unsaved-16kr2: what this fills in is not an edit */
  const m=it.media=it.media||{}; const todo=[];
  if(!m.fileName&&blob&&blob.name) m.fileName=blob.name;
  if(it.kind==='video'){
    if(m.vcodec&&!(m.w>0)&&!_fileTried(it,'size')){ todo.push(_fsParseIsoBmff(blob).then(function(info){ if(info&&info.vcodec&&info.w>0&&info.h>0&&!(m.w>0)){ m.w=info.w; m.h=info.h; m.noPic=true; } })); }   /* 16lt-prores: no size at import = no picture */
    if(m.vcodec===undefined||m.bitDepth===undefined||!m.fps){
      todo.push(_fsParseIsoBmff(blob).then(function(info){ _fsApplyBoxInfo(m,info); if(m.vcodec===undefined) m.vcodec=null; if(m.fps) return;
        const v=document.createElement('video'); v.playsInline=true; v.muted=true; v.preload='auto'; v.src=_fsMediaUrl(it.l);
        return new Promise(function(r){ v.oncanplay=function(){ r(); }; v.onerror=function(){ r(); }; setTimeout(r,6000); }).then(function(){ return _fsProbeFps(v); }).then(function(f){ m.fps=f||0; try{ v.removeAttribute('src'); v.load(); }catch(e){} }); }));
    }
    if(!(m.dur>0)&&!_fileTried(it,'dur')){ todo.push(new Promise(function(r){ const v=document.createElement('video'); v.playsInline=true; v.muted=true; v.preload='auto'; v.src=_fsMediaUrl(it.l); let ok=false; const fin=function(){ if(ok) return; ok=true; try{ v.removeAttribute('src'); v.load(); }catch(e){} r(); }; v.onloadedmetadata=function(){ _lbqRealDur(v).then(function(){ if(isFinite(v.duration)&&v.duration>0){ m.dur=v.duration; if(!m.coverTime) m.coverTime=Math.min(1,m.dur/2); } fin(); }); }; v.onerror=fin; setTimeout(fin,9000); })); }   /* 16lq-webmdur */
    if(m.hasAudio&&!m.channels&&blob&&blob.size<400*1024*1024) todo.push(_fsAudioPeaks(blob).then(function(res){ if(res){ if(!m.peaks) m.peaks=res.peaks; m.channels=res.channels||0; m.sampleRate=res.sampleRate||0; } }));
  }
  return Promise.all(todo).then(function(){ if(_a!==null) _lbNotAChangeDone(_a,_get,_set); if(typeof _recomputeDirty==='function') _recomputeDirty(); });   /* unsaved-16kr2: no hard unsaved flag; was the show, without this fill-in, the saved show? */
}
