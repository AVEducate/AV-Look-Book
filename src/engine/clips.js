/* ═══ engine/clips.js ═══ the picture and video files of the open show: their keys, the store, finding one, keeping one, taking one out ═══ */

/* 16ma-sealed (Omar 2026-12-13: "every show is complete new and seperate from any other show, they should not be sharing anything ... the
   system should not be reading new session from old sessions"). Until now the bytes of a clip lay in this app's store under its bare NAME, so
   two shows with an OPENER shared one: the second import replaced the first show's clip, a delete took it from both.
   Now every file entry of the library has a KEY of its own (media.key, saved in the show file) and the bytes lie under that key, written once
   and never over. Who has the show has the key; no other show can change or lose them.
     a new file           f_<time><random>
     an older show's      <its name>|<its size>, given while the show opens (_filesKeysOpen), before the clean baseline; a .bmp also has a mark of
                          its cover, because all BMPs of one resolution have the same size
   Looking one up (_fileFetch): its key; then, for an older show's, the bare name the key was made from; then the clip's own name today (a
   computer with an older version keeps it there). Always with the size the show knows, and never a .bmp by its name alone: another file of that
   name is never taken by itself. Found under today's name only, the bytes are kept under the key too, so a rename does not lose them.
   _files = what the open show has in memory, by key. It is replaced as a whole where a show is taken (_lbShowTaken), so work that still runs
   for the last show holds the old one and cannot reach the new. Nothing the app does deletes stored bytes, except those of an import that
   never landed. The design, what three attackers found in the first one and the random test of these rules: tools/sealed/DESIGN_v2.md. */
var _files=_filesNew();
/* blob / url: the bytes and the address the player gets · gone: the store answered, it is not on this computer · other: a different file lies
   under its old name (an older version's RELINK took any file without noting its size) · tried: what was looked for once already · busy: how many
   files are being read and copied in right now, in no save yet: the doors ask before they leave such a show (_lbLeaveAsk) · pick: the last file
   picked for a card's RELINK, by the card's key: read for seconds, so a later pick overtakes an earlier one and has to win */
function _filesNew(){ return { blob:{}, url:{}, gone:{}, other:{}, tried:{}, run:null, again:false, busy:0, pick:{} }; }
function _fileBmp(m){ return /bmp/i.test((m&&m.type)||'')||/\.bmp$/i.test((m&&m.fileName)||''); }
function _fileMark(s){ let h=0; s=String(s||''); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h.toString(36); }
/* in a moment, but only while the same show is open: what one show still had to say is not done to the next */
function laterInShow(fn,ms){ const F=_files; setTimeout(function(){ if(F===_files) fn(); },ms); }
function _fileBusy(F,p){ const off=function(){ F.busy--; }; F.busy++; p.then(off,off); return p; }
function _filesSettled(ms){ const F=_files, t0=Date.now(); return new Promise(function(res){ const look=function(){ if(!F.busy||F!==_files||Date.now()-t0>=ms) res(); else setTimeout(look,60); }; look(); }); }   /* when the last one has landed, or after ms */
function _fileKeyNew(){ return 'f_'+Date.now().toString(36)+Math.random().toString(36).slice(2,10); }
function _fileKey(it){ return (it&&it.media&&it.media.key)||''; }
function _filePut(F,key,blob){ _fileDrop(F,key); F.blob[key]=blob; F.url[key]=URL.createObjectURL(blob); }
function _fileDrop(F,key){ if(F.url[key]){ try{ URL.revokeObjectURL(F.url[key]); }catch(e){} } delete F.url[key]; delete F.blob[key]; delete F.gone[key]; delete F.other[key]; }
function _fileTried(it,what){ const k=what+_fileKey(it), was=!!_files.tried[k]; _files.tried[k]=1; return was; }   /* true = looked for before; asking marks it */

function _fileByKey(key){ return _srcFiles().find(function(c){ return _fileKey(c)===key; })||null; }
function _fsMediaItem(name){ return _srcFiles().find(function(c){ return c.l===name; })||null; }
function _fsIsVideo(name){ const it=_fsMediaItem(name); return !!(it&&it.kind==='video'); }
function _fsMediaUrl(name){ const k=_fileKey(_fsMediaItem(name)); return (k&&_files.url[k])||''; }
function _fsMediaGone(name){ const it=_fsMediaItem(name); return !!it&&!_fsMediaUrl(name)&&!!_files.gone[_fileKey(it)]; }   /* until the store has answered a card just shows its cover; a store that cannot be opened is an answer too: RELINK is the way out, and the same file goes under the same key */

/* ── the store: one table, the key and the bytes. The same database and version as ever: on the day of an update an old window runs beside a new one ── */
function _mdbOpen(){ return new Promise(function(res,rej){ try{ const r=indexedDB.open('lb-media',1); r.onupgradeneeded=function(){ r.result.createObjectStore('files'); }; r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }catch(e){ rej(e); } }); }
/* keeps the bytes under a key nobody has: true = kept (or there already), false = not kept. A full disk ends in 'abort', which nobody listened to */
function _mdbAdd(key,blob){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const tx=db.transaction('files','readwrite'), q=tx.objectStore('files').add(blob,key);
  q.onerror=function(e){ if(q.error&&q.error.name==='ConstraintError'){ e.preventDefault(); e.stopPropagation(); } }; tx.oncomplete=function(){ res(true); }; tx.onabort=function(){ res(false); }; tx.onerror=function(){ res(false); }; }); }).catch(function(){ return false; }); }
/* the bytes, null = not there, undefined = the store did not answer */
function _mdbGet(key){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const q=db.transaction('files','readonly').objectStore('files').get(key); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ res(undefined); }; }); }).catch(function(){ return undefined; }); }
/* only for an import that never landed: its key is in no show */
function _mdbDel(key){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const tx=db.transaction('files','readwrite'); tx.objectStore('files').delete(key); tx.oncomplete=function(){ res(true); }; tx.onerror=tx.onabort=function(){ res(false); }; }); }).catch(function(){ return false; }); }

/* an entry's bytes: {blob}, or {other} when they are not here (other: the file that lies under the old name instead) */
function _fileFetch(it){
  const m=it.media||{}, key=_fileKey(it), i=key.lastIndexOf('|'), old=i>0?key.slice(0,i):'', names=[key]; if(old) names.push(old); if(it.l&&names.indexOf(it.l)<0) names.push(it.l);
  let other=null;
  return names.reduce(function(chain,n){ return chain.then(function(hit){ return hit||_mdbGet(n).then(function(b){
      if(!b) return null; if(m.size>0&&b.size===m.size&&(n===key||!_fileBmp(m))) return {blob:b,byName:n!==key&&n!==old}; if(n===old||_fileBmp(m)) other=b; return null; }); }); },Promise.resolve(null))
    .then(function(r){ return r||{other:other}; });
}
/* the open show's files from the store: all of them first, drawn at once, then what older entries lack (length, frame rate ...) */
function _fsMediaRehydrate(){
  const F=_files, all=_srcFiles().filter(_fileKey);
  if(F.run){ F.again=true; return F.run; }
  const want=all.filter(function(c){ return !F.url[_fileKey(c)]; }), lack=all.filter(_fsMediaLacksInfo); if(!want.length&&!lack.length) return Promise.resolve();
  const draw=function(){ if(F!==_files) return; _fsSrcSig=''; if(fsPresetId){ lbSay('the source list changed'); lbSay('draw Advanced now'); } };
  F.run=Promise.all(want.map(function(c){ const k=_fileKey(c); return _fileFetch(c).then(function(r){ if(F.url[k]) return; if(r.blob){ _filePut(F,k,r.blob); if(r.byName) _mdbAdd(k,r.blob); } else { F.gone[k]=true; if(r.other) F.other[k]=r.other; } }); }))
    .then(function(){ if(want.length) draw(); return lack.reduce(function(chain,c){ return chain.then(function(){ const b=F.blob[_fileKey(c)]; return (F===_files&&b&&_fsMediaLacksInfo(c))?lbSay('read what this file lacks',c,b):null; }); },Promise.resolve()); })
    .then(function(){ if(lack.length) draw(); }).catch(function(e){ try{ console.warn('files of the show',e); }catch(e2){} })
    .then(function(){ F.run=null; if(F.again){ F.again=false; if(F===_files) return _fsMediaRehydrate(); } });
  return F.run;
}
/* from here on the app's own copy plays: the drive the file came from may go */
function _fileOwnCopy(F,key){ return _mdbGet(key).then(function(b){ if(b&&F===_files&&F.url[key]) _filePut(F,key,b); }); }
/* a show opens: every file entry has its key before the clean baseline, so it is no edit; of two files with one name the second is numbered */
function _filesKeysOpen(){
  const seen=new Set(); _srcFiles().forEach(function(c){
    const m=(c.media&&typeof c.media==='object')?c.media:{}; if(!m.key) _srcPut(c,{media:Object.assign(m,{key:c.l+'|'+(m.size||0)+(_fileBmp(m)?'-'+_fileMark(c.img):'')})});
    if(seen.has(c.l)) _srcPut(c,{l:_lbfUniqueFile(String(c.l))}); seen.add(c.l); });
}
/* the show is put back to a moment ago (Escape in a text box, Cancel in Create Blend Zone?): files that landed since then stay in it */
function _filesStay(putBack){
  const now=_srcFiles().slice(), r=putBack(), have=new Set(_srcFiles().map(_fileKey)); now.forEach(function(c){ if(!have.has(_fileKey(c))) _srcLibBorn(c); }); return r;
}
/* another show is the open one now: called at the END of every door (a file, an example, a restored draft, New), never before the show is
   taken, so a refused file touches nothing. The desktop app has a window per show; a browser tab carried all of this into the next one. */
function _lbShowTaken(){
  const was=_files; lbSay('another show is open'); _files=_filesNew(); Object.keys(was.url).forEach(function(k){ try{ URL.revokeObjectURL(was.url[k]); }catch(e){} });
  _bgImgIdx={n:-1,map:null}; _dsmRemoveConfirmed=false; _lfxSnap=null; _copiedAOI=null; selDSM=null; _wireLastUndoTop=null;
  return _fsMediaRehydrate();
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
/* a preset that follows P01's background and holds a copy of a cover (older versions wrote one into each at Cover or RELINK) lets it go, so it
   follows again */
function _fileCoverLoose(img){ if(img) presets.forEach(function(p){ if(p.bgs) Object.keys(p.bgs).forEach(function(sid){ if(p.bgs[sid]===img&&!(p.bgNames&&p.bgNames[sid])) delete p.bgs[sid]; }); }); }
/* a file's new cover picture: every background that shows the file takes it */
function _fileCover(it,img){ if(it.img!==img) _fileCoverLoose(it.img); _srcPut(it,{img:img}); presets.forEach(function(p){ screens.forEach(function(s){ if(p.bgNames&&p.bgNames[s.id]===it.l) setPColor(p.id,s.id,null,img); }); }); }
/* A7: takes a video / picture file out of the show: every layer, BG and AUX that uses it with their clip settings, its picture wherever a BG
   still shows it, its SOURCE box; one Undo step. The app keeps its copy on this computer (16ma-sealed), so Undo and an older save of this show
   find it again. */
/* what a stored file tells about itself later (an entry of an older show lacks it: codecs, frame rate, size ...): written into its entry, and no edit of the user's.
   was = fileFactsFrom(entry); fileFacts(entry, {...}) as often as needed, gives the entry's details; fileFactsDone(was) */
function fileFacts(it,f){ if(!it.media) it.media={}; return Object.assign(it.media,f); }
function fileFactsFrom(it){ const get=function(){ return it.media||null; }, set=function(v){ if(v===null) delete it.media; else it.media=v; }; return {get:get,set:set,a:_lbPart(get)}; }
function fileFactsDone(w){ if(w.a!==null) _lbNotAChangeDone(w.a,w.get,w.set); _recomputeDirty(); }
function _fsRemoveMedia(name){
  const it=_fsMediaItem(name); if(!it) return false;
  const col=srcColour(name); if(typeof pushUndo==='function') pushUndo();
  lbSay('a file leaves the show');
  _fsMediaUses(name).forEach(function(u){
    const p=presets.find(function(x){ return x.id===u.pid; }); if(!p) return;
    if(u.dsm){ delete p.dsmContent[u.dsm]; return; }
    if(u.n===0){ delete p.bgNames[u.sid]; if(p.bgs&&it.img&&p.bgs[u.sid]===it.img) delete p.bgs[u.sid]; }
    else if(p.layers&&p.layers[u.sid]) delete p.layers[u.sid][u.n];
    if(p.layerMedia&&p.layerMedia[u.sid]){ delete p.layerMedia[u.sid][u.n]; if(!Object.keys(p.layerMedia[u.sid]).length) delete p.layerMedia[u.sid]; }
  });
  presets.forEach(function(p){
    if(p.bgBox) Object.keys(p.bgBox).forEach(function(sid){ if(p.bgBox[sid]&&p.bgBox[sid].src===name) delete p.bgBox[sid]; });
  });
  _fileCoverLoose(it.img);
  customLibrary=customLibrary.filter(function(c){ return !(c&&c.l===name&&c.kind); });
  _fsSrcSig=''; _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave();
  scheduleRender(); if(fsPresetId) lbSay('draw Advanced now');
  _srcColourStays(name,col);   /* 16mb-onecol: its card in the I/O Patch or Wire, if it has one */
  return true;
}
