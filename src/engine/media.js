/* ═══ engine/media.js ═══ picture and video files: storing, reading their details, covers, relink, trash ═══ */
/* the files of the open show, by name: their bytes and the address the player gets (session only, never in the show file) */
var _fsMediaURL={}, _fsMediaBlob={};
/* A7: remove a video / picture file from the show. Empties every layer, BG and AUX that uses it (with their clip settings), takes the BG poster with it, deletes the stored copy, one undo step. The file bytes wait in memory for the session so Undo brings everything back. */
var _fsTrash={};
/* emptied = the list of sources on the Advanced page is drawn again at its next draw */
var _fsSrcSig='';
/* ── 16lq-webmdur (#14, "a WebM with no length gets a real length"): a clip whose file holds no length (a MediaRecorder WebM) reads
   Infinity; seeking far past its end makes the browser find the real length (as the frame strip already does). A clip imported before
   with 00:00 gets its length on open (filled in, not an edit), tried once a session. ── */
var _lbqDurTried={};
var _lbtSizeTried={};   /* 16lt-prores: an older clip's size is read from its header once a session */
var _fsRehydrating=false;
/* a file's cover, the picture its source card and Wire tile show when no picture was uploaded for it (desktop) */
function _lbvCover(n){  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(n):null; return (it&&it.img)||null; }
/* a file renamed: its stored copy follows the name. The same object URL, so a clip playing on a layer keeps playing; stored under the new
   name and kept under the old one too (Undo, a save and reopen after an Undo, another show of this machine naming that file) */
function _lbvMoveFile(old,nn){
  if(!old||!nn||old===nn) return;
  if(_fsMediaURL[old]){ _fsMediaURL[nn]=_fsMediaURL[old]; delete _fsMediaURL[old]; }
  const b=_fsMediaBlob[old];
  if(b){ _fsMediaBlob[nn]=b; delete _fsMediaBlob[old]; _mdbPut(nn,b); }
  else _mdbGet(old).then(function(x){ if(!x) return; if(_fsMediaURL[nn]) _fsMediaBlob[nn]=x; else _fsAttachBlob(nn,x); _mdbPut(nn,x); _fsSrcSig=''; if(typeof fsPresetId!=='undefined'&&fsPresetId){ lbSay('the source list changed'); lbSay('draw Advanced now'); } });
}
/* a file whose name lost its URL (a rename Undone or Redone) is the same file under another name: found in memory by what the show knows of it */
function _lbvFind(name){
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(name):null, m=it&&it.media; if(!m||!m.size) return '';
  for(const k in _fsMediaBlob){ const b=_fsMediaBlob[k]; if(b&&_fsMediaURL[k]&&b.size===m.size&&(!m.type||b.type===m.type)&&(!m.fileName||!b.name||b.name===m.fileName)){ _fsMediaURL[name]=_fsMediaURL[k]; _fsMediaBlob[name]=b; return _fsMediaURL[name]; } }
  return '';
}
function _lbvShared(name){ const u=_fsMediaURL[name]; return !!u&&Object.keys(_fsMediaURL).some(function(k){ return k!==name&&_fsMediaURL[k]===u; }); }
function _lbnMedia(){ const m=new Set(); (Array.isArray(customLibrary)?customLibrary:[]).forEach(function(c){ if(c&&c.kind&&c.l) m.add(c.l); }); return m; }

// Walks every pixel in a canvas, quantises into a coarse 6-bit-per-
// channel palette (262 144 buckets max), counts occurrences while
// skipping nearly-grayscale / very-dark / very-bright pixels, and
// returns the most populated bucket as a '#rrggbb' string. Used to
// colour-match the wire / tile to whatever brand-colour the user
// uploaded for that source.
function _wireDominantColor(canvas){
  try {
    const ctx = canvas.getContext('2d');
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = img.data;
    const buckets = {};
    let best = null, bestCount = 0;
    // Step through every 4th pixel (16-pixel stride) to stay fast on
    // large images while still being statistically reliable.
    const stride = 16;
    for(let i = 0; i < data.length; i += 4 * stride){
      const a = data[i + 3];
      if(a < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // Drop low-saturation pixels (grayscale-ish backgrounds) and
      // extremes near pure white / pure black.
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if(max - min < 24) continue;        // nearly grayscale
      if(lum < 24 || lum > 232) continue; // near-black / near-white
      // Quantise to 6-bit per channel (64 levels each).
      const qr = r >> 2, qg = g >> 2, qb = b >> 2;
      const k = (qr << 12) | (qg << 6) | qb;
      buckets[k] = (buckets[k] || 0) + 1;
      if(buckets[k] > bestCount){
        bestCount = buckets[k];
        best = k;
      }
    }
    if(best === null) return null;
    const qr = (best >> 12) & 0x3f;
    const qg = (best >>  6) & 0x3f;
    const qb =  best        & 0x3f;
    // Convert quantised channel back up by mid-bucket centre.
    const r = Math.min(255, (qr << 2) + 2);
    const g = Math.min(255, (qg << 2) + 2);
    const b = Math.min(255, (qb << 2) + 2);
    return '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('');
  } catch(e){
    return null;
  }
}
function _fsMediaUses(name){
  const out=[];
  presets.forEach(function(p){ screens.forEach(function(s){
    const dn=(typeof getScreenName==='function')?getScreenName(p.id,s.id):s.name;
    if(p.bgNames&&p.bgNames[s.id]===name) out.push({pid:p.id,sid:s.id,n:0,label:p.code+' '+dn+' BG'});
    const L=p.layers&&p.layers[s.id]; if(L&&typeof L==='object') Object.keys(L).forEach(function(k){ if(L[k]===name) out.push({pid:p.id,sid:s.id,n:parseInt(k),label:p.code+' '+dn+' L'+k}); });
  }); if(p.dsmContent) Object.keys(p.dsmContent).forEach(function(did){ if(p.dsmContent[did]===name){ const d=dsms.find(function(x){ return x.id===did; }); out.push({pid:p.id,dsm:did,label:p.code+' '+((d&&d.name)||'AUX')}); } }); });
  return out;
}
/* after an Undo the library item is back: give it its file again (and store it again); after a Redo take the stored copy away again */
function _fsTrashSync(){
  Object.keys(_fsTrash).forEach(function(name){
    const rec=_fsTrash[name]; const live=!!_fsMediaItem(name);
    if(live&&!rec.inDb){ if(_fsMediaURL[name]){ delete _fsTrash[name]; return; }   /* another file took this name since */ _fsAttachBlob(name,rec.blob); if(typeof _mdbPut==='function') _mdbPut(name,rec.blob); rec.inDb=true; }
    else if(!live&&rec.inDb){ if(typeof _mdbDel==='function') _mdbDel(name); if(_fsMediaURL[name]){ try{ URL.revokeObjectURL(_fsMediaURL[name]); }catch(e){} delete _fsMediaURL[name]; } delete _fsMediaBlob[name]; rec.inDb=false; }
  });
}
function _mdbOpen(){ return new Promise(function(res,rej){ try{ const r=indexedDB.open('lb-media',1); r.onupgradeneeded=function(){ r.result.createObjectStore('files'); }; r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }catch(e){ rej(e); } }); }
function _mdbPut(name,blob){ return _mdbOpen().then(function(db){ return new Promise(function(res,rej){ const tx=db.transaction('files','readwrite'); tx.objectStore('files').put(blob,name); tx.oncomplete=function(){ res(true); }; tx.onerror=function(){ rej(tx.error); }; }); }).catch(function(){ return false; }); }
function _mdbGet(name){ return _mdbOpen().then(function(db){ return new Promise(function(res,rej){ const q=db.transaction('files','readonly').objectStore('files').get(name); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ rej(q.error); }; }); }).catch(function(){ return null; }); }
function _mdbDel(name){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const tx=db.transaction('files','readwrite'); tx.objectStore('files').delete(name); tx.oncomplete=function(){ res(true); }; tx.onerror=function(){ res(false); }; }); }).catch(function(){ return false; }); }
function _fsMediaItem(name){ return (Array.isArray(customLibrary)?customLibrary:[]).find(function(c){ return c&&c.l===name&&c.kind; })||null; }
function _fsIsVideo(name){ const it=_fsMediaItem(name); return !!(it&&it.kind==='video'); }
function _fsMediaUrl(name){ return _fsMediaURL[name]||_lbvFind(name); }   /* 16lc-vpvideo: a rename Undone finds its file again */
function _fsAttachBlob(name,blob){ if(_fsMediaURL[name]&&!_lbvShared(name)){ try{ URL.revokeObjectURL(_fsMediaURL[name]); }catch(e){} } _fsMediaBlob[name]=blob; _fsMediaURL[name]=URL.createObjectURL(blob); }   /* 16lc-vpvideo: a URL another name still uses (a rename) is not revoked */
function _fsMediaRehydrate(){   // after a load: pull the files back from IndexedDB (and fill in what older items lack)
  if(_fsRehydrating) return Promise.resolve();
  const items=(Array.isArray(customLibrary)?customLibrary:[]).filter(function(c){ return c&&c.kind&&(!_fsMediaURL[c.l]||_fsMediaLacksInfo(c)); });
  if(!items.length) return Promise.resolve();
  _fsRehydrating=true;
  return items.reduce(function(chain,it){ return chain.then(function(){
      const have=_fsMediaBlob[it.l]?Promise.resolve(_fsMediaBlob[it.l]):_mdbGet(it.l);
      return have.then(function(b){ if(!b) return; if(!_fsMediaURL[it.l]) _fsAttachBlob(it.l,b); if(_fsMediaLacksInfo(it)) return _fsEnrichMedia(it,b); });
    }); },Promise.resolve())
    .then(function(){ _fsRehydrating=false; _fsSrcSig=''; if(fsPresetId){ lbSay('the source list changed'); lbSay('draw Advanced now'); } })
    .catch(function(){ _fsRehydrating=false; });
}
function _fsProbeAudio(v){ return new Promise(function(res){ try{ if(typeof v.mozHasAudio==='boolean') return res(v.mozHasAudio); if(v.audioTracks&&typeof v.audioTracks.length==='number') return res(v.audioTracks.length>0); if(typeof v.webkitAudioDecodedByteCount==='number'){ v.muted=true; const p=v.play(); Promise.resolve(p).catch(function(){}).then(function(){ setTimeout(function(){ try{ v.pause(); }catch(e){} res(v.webkitAudioDecodedByteCount>0); },400); }); return; } }catch(e){} res(false); }); }
function _fsAudioPeaks(file){
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC||file.size>400*1024*1024) return Promise.resolve(null);
  const ac=new AC();
  return file.arrayBuffer().then(function(buf){ return ac.decodeAudioData(buf); }).then(function(ab){
    const ch=ab.getChannelData(0), N=240, step=Math.max(1,Math.floor(ch.length/N)), peaks=[];
    for(let i=0;i<N;i++){ let m=0; const a=i*step, b=Math.min(ch.length,a+step); for(let j=a;j<b;j+=16){ const x=Math.abs(ch[j]); if(x>m) m=x; } peaks.push(Math.round(m*100)/100); }
    return {peaks:peaks,channels:ab.numberOfChannels||0,sampleRate:ab.sampleRate||0};
  }).catch(function(){ return null; }).then(function(r){ try{ ac.close(); }catch(e){} return r; });
}
function _fsPresetHasVideo(p){ if(!p) return false; return screens.some(function(s){ const bg=(typeof getBgName==='function')?getBgName(p.id,s.id):''; if(bg&&_fsIsVideo(bg)) return true; return getLayerNums(p.id).some(function(n){ const v=getL(p.id,s.id,n); return v&&_fsIsVideo(v); }); }); }
// bit depth of the video track: hvcC / avcC (high profiles carry it), the sample entry's depth field, or the ProRes flavour
function _fsVideoBits(dv,e,ee,fourcc){
  const pr={apch:10,apcn:10,apcs:10,apco:10,ap4h:12,ap4x:12};
  let bits=0;
  try{
    const str=function(o){ return String.fromCharCode(dv.getUint8(o),dv.getUint8(o+1),dv.getUint8(o+2),dv.getUint8(o+3)); };
    let o=e+86;
    while(o+8<=ee){
      const sz=dv.getUint32(o); const t=str(o+4); if(sz<8) break; const b=o+8, end=Math.min(ee,o+sz);
      if(t==='hvcC'&&b+18<=end){ bits=(dv.getUint8(b+17)&7)+8; break; }
      if(t==='avcC'&&b+6<=end){
        const prof=dv.getUint8(b+1);
        if([100,110,122,244,44,83,86,118,128,138,139,134,135].indexOf(prof)>=0){
          let p=b+5; const nS=dv.getUint8(p)&31; p++;
          for(let i=0;i<nS&&p+2<=end;i++){ p+=2+dv.getUint16(p); }
          if(p<end){ const nP=dv.getUint8(p); p++; for(let i=0;i<nP&&p+2<=end;i++){ p+=2+dv.getUint16(p); } if(p+2<=end) bits=(dv.getUint8(p+1)&7)+8; }
        }
        if(!bits) bits=8;
        break;
      }
      o+=sz;
    }
    if(!bits&&e+84<=ee){ const d=dv.getUint16(e+82); bits=(d===24||d===32)?8:((d===30||d===40)?10:(d===36?12:(d===48?16:0))); }
  }catch(x){}
  if(!bits&&pr[fourcc]) bits=pr[fourcc];
  return bits||0;
}

// ── 16ic: what the file itself can tell us ───────────────────────────────────────────────────
// MP4 / MOV (ISO base media): walk the boxes to moov → trak → mdia (mdhd timescale, hdlr) → stbl (stsd codec entry,
// stts first sample delta). Exact frame rate = timescale / delta (60000/1001 = 59.94). Codec names from the fourcc.
function _fsBoxCodec(t){
  const V={avc1:'H.264',avc3:'H.264',hvc1:'HEVC',hev1:'HEVC',dvh1:'Dolby Vision',dvhe:'Dolby Vision',ap4h:'ProRes 4444',ap4x:'ProRes 4444 XQ',apch:'ProRes 422 HQ',apcn:'ProRes 422',apcs:'ProRes 422 LT',apco:'ProRes 422 Proxy',mp4v:'MPEG-4',vp09:'VP9',av01:'AV1',jpeg:'MJPEG',mjpa:'MJPEG',mjpb:'MJPEG',png:'PNG',encv:'encrypted'};
  const A={mp4a:'AAC','ac-3':'AC-3','ec-3':'E-AC-3',lpcm:'PCM',sowt:'PCM',twos:'PCM',in24:'PCM 24',in32:'PCM 32',fl32:'PCM float',fl64:'PCM float',alac:'ALAC',Opus:'Opus',opus:'Opus',flac:'FLAC','.mp3':'MP3',mp3:'MP3',enca:'encrypted'};
  return {v:V[t]||null,a:A[t]||null};
}
function _fsSnapFps(x){ if(!x||!isFinite(x)) return 0; const std=[23.976,24,25,29.97,30,48,50,59.94,60,100,119.88,120]; for(let i=0;i<std.length;i++){ if(Math.abs(x-std[i])/std[i]<0.01) return std[i]; } return Math.round(x*100)/100; }
function _fsParseIsoBmff(file){
  if(!file||!file.slice||file.size<16) return Promise.resolve(null);
  const rd=function(off,len){ return file.slice(off,off+len).arrayBuffer().then(function(b){ return new DataView(b); }); };
  const str=function(dv,o){ if(o+4>dv.byteLength) return ''; return String.fromCharCode(dv.getUint8(o),dv.getUint8(o+1),dv.getUint8(o+2),dv.getUint8(o+3)); };
  const findMoov=function(off){
    if(off+8>file.size) return Promise.resolve(null);
    return rd(off,Math.min(16,file.size-off)).then(function(dv){
      if(dv.byteLength<8) return null;
      let size=dv.getUint32(0); const type=str(dv,4);
      if(size===1&&dv.byteLength>=16){ size=Number(dv.getBigUint64(8)); } else if(size===0){ size=file.size-off; }
      if(size<8) return null;
      if(type==='moov') return file.slice(off,off+Math.min(size,64*1024*1024)).arrayBuffer().then(function(b){ return new DataView(b); });
      return findMoov(off+size);
    });
  };
  return rd(0,12).then(function(dv){ const t=str(dv,4); if(['ftyp','moov','mdat','wide','free','skip','pnot'].indexOf(t)<0) return null; return findMoov(0); }).then(function(moov){
    if(!moov) return null;
    const out={vcodec:null,acodec:null,channels:0,sampleRate:0,fps:0,w:0,h:0,bits:0};
    const commit=function(c){
      if(c.handler==='vide'||c.vcodec){ if(!out.vcodec&&!out.fps){ out.vcodec=c.vcodec||null; out.w=c.w||0; out.h=c.h||0; out.bits=c.bits||0; if(c.timescale&&c.delta) out.fps=_fsSnapFps(c.timescale/c.delta); } }
      else if(c.handler==='soun'||c.acodec){ if(!out.acodec){ out.acodec=c.acodec||null; out.channels=c.channels||0; out.sampleRate=c.sampleRate||0; } }
    };
    const walk=function(start,end,ctx){
      let o=start;
      while(o+8<=end){
        let size=moov.getUint32(o); const type=str(moov,o+4); let hdr=8;
        if(size===1&&o+16<=end){ size=Number(moov.getBigUint64(o+8)); hdr=16; } else if(size===0){ size=end-o; }
        if(size<8) break;
        const bs=o+hdr, be=Math.min(end,o+size);
        if(type==='trak'){ const c={}; walk(bs,be,c); commit(c); }
        else if(type==='mdia'||type==='minf'||type==='stbl'){ walk(bs,be,ctx); }
        else if(type==='mdhd'&&bs+24<=be){ const ver=moov.getUint8(bs); ctx.timescale=(ver===1&&bs+24<=be)?moov.getUint32(bs+20):moov.getUint32(bs+12); }
        else if(type==='hdlr'&&bs+12<=be){ ctx.handler=str(moov,bs+8); }
        else if(type==='stsd'&&bs+16<=be){ const n=moov.getUint32(bs+4); if(n>0){ const e=bs+8; const fourcc=str(moov,e+4); const c=_fsBoxCodec(fourcc); if((ctx.handler==='vide'||c.v)&&e+36<=be){ ctx.vcodec=c.v||fourcc; ctx.w=moov.getUint16(e+32); ctx.h=moov.getUint16(e+34); ctx.bits=_fsVideoBits(moov,e,Math.min(be,e+moov.getUint32(e)),fourcc); } else if((ctx.handler==='soun'||c.a)&&e+34<=be){ ctx.acodec=c.a||fourcc; ctx.channels=moov.getUint16(e+24); ctx.sampleRate=moov.getUint16(e+32); } } }
        else if(type==='stts'&&bs+16<=be){ const n=moov.getUint32(bs+4); if(n>0) ctx.delta=moov.getUint32(bs+12); }
        o+=size;
      }
    };
    let first=8; if(moov.getUint32(0)===1) first=16;
    walk(first,moov.byteLength,{});
    return (out.vcodec||out.acodec||out.fps)?out:null;
  }).catch(function(){ return null; });
}
/* 16lt-prores (Omar 2026-10-30: a .mov "show no video and say no [audio] yet plays audio"): AV505_GCS26_CaptureNowPromo_v1.mov is Apple
   ProRes 422 LT with PCM sound. The app's browser engine has no ProRes decoder: it plays the sound and shows a black picture, so the
   import measured no size (0 x 0) and kept a black cover; and the card's sound bar read NO AUDIO whenever it had no wave, which is never
   drawn for a file over 400 MB. Now: a file whose video track the engine cannot open (its details loaded, no picture size) is marked
   media.noPic and takes the size its header states (2880 x 1620); its card says it cannot show the picture, names the format and how to
   fix it (export H.264); and a clip with sound but no wave reads AUDIO. An older show's clip is told by its codec and missing size. */
function _lbtNoPic(media,info,v){
  if(!info||!info.vcodec) return;   /* no picture track at all (sound only) */
  if(!(media.w>0&&media.h>0)&&info.w>0&&info.h>0){ media.w=info.w; media.h=info.h; }
  if(v&&v.readyState>=1&&!(v.videoWidth>0)) media.noPic=true; else delete media.noPic;
}
function _lbtCantShow(it){ const m=(it&&it.media)||{}; return !!(it&&it.kind==='video'&&(m.noPic||(m.vcodec&&!(m.w>0)))); }
function _fsApplyBoxInfo(media,info){ if(info&&info.bits) media.bitDepth=info.bits; if(media.bitDepth===undefined) media.bitDepth=null; if(!info) return; if(info.vcodec) media.vcodec=info.vcodec; if(info.acodec){ media.acodec=info.acodec; media.hasAudio=true; } if(info.channels) media.channels=info.channels; if(info.sampleRate) media.sampleRate=info.sampleRate; if(info.fps) media.fps=info.fps; if(media.vcodec===undefined) media.vcodec=null; }
// measured frame rate for containers we do not parse (WebM): frames presented over ~1.5 s of muted playback
function _fsProbeFps(v){
  return new Promise(function(res){
    if(!v||typeof v.requestVideoFrameCallback!=='function') return res(0);
    let first=null, last=null, n=0, done=false;
    const finish=function(){ if(done) return; done=true; try{ v.pause(); }catch(e){} if(first&&last&&n>=12&&last.mediaTime>first.mediaTime){ const f=_fsSnapFps((last.presentedFrames-first.presentedFrames)/(last.mediaTime-first.mediaTime)); res((f>=10&&f<=130)?f:0); } else res(0); };   // a measurement needs a real run of frames; otherwise say nothing rather than a wrong rate
    const cb=function(now,md){ if(done) return; if(!first) first=md; last=md; n++; if(n<48&&(md.mediaTime-first.mediaTime)<1.5) v.requestVideoFrameCallback(cb); else finish(); };
    try{ v.muted=true; if(isFinite(v.duration)&&v.duration>0) v.currentTime=0; v.requestVideoFrameCallback(cb); Promise.resolve(v.play()).catch(function(){ finish(); }); }catch(e){ finish(); }   // no seek on clips without a duration (MediaRecorder WebM)
    setTimeout(finish,4500);
  });
}
// 16ii: frames (Omar: "add frame to this video player") — HH:MM:SS:FF from the clip's own rate (30 assumed when unknown)
function _fsClipFps(it){ const f=it&&it.media&&it.media.fps; return (f&&f>=10&&f<=130)?f:30; }
function _fsSnapFrame(t,fps){ fps=fps||30; return Math.round(t*fps)/fps+0.0005; }
function _fsPathFor(f){ try{ const nat=window.lookbookNative; if(nat&&typeof nat.pathForFile==='function') return nat.pathForFile(f)||''; }catch(e){} return ''; }
function _fsMediaLacksInfo(it){ const m=it.media||{}; if(!m.fileName) return true; if(it.kind==='video'&&(m.vcodec===undefined||m.bitDepth===undefined||!m.fps)) return true; if(it.kind==='video'&&m.vcodec&&!(m.w>0)&&!_lbtSizeTried[it.l]) return true; if(it.kind==='video'&&!(m.dur>0)&&!_lbqDurTried[it.l]) return true; return false; }   /* 16lq-webmdur */
