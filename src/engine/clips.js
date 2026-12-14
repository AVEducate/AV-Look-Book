/* ═══ engine/clips.js ═══ the picture and video files of the open show: their keys, the store, finding one, keeping one, taking one out ═══ */

/* 16ma-sealed (Omar 2026-12-13: "every show is complete new and seperate from any other show, they should not be sharing anything ... the
   system should not be reading new session from old sessions"). Until now the bytes of a clip lay in this app's store under its bare NAME, so
   two shows with an OPENER shared one: the second import replaced the first show's clip, a delete took it from both.
   Now every file entry of the library has a KEY of its own (media.key, saved in the show file) and the bytes lie under that key, written once
   and never over. Who has the show has the key; no other show can change or lose them.
     a new file           f_<time><random>
     an older show's      <its name>|<its size>, given while the show opens (_filesKeysOpen), before the clean baseline
   Looking one up (_fileFetch): its key; then, for an older show's, the bare name the key was made from; then the clip's own name today (a
   computer with an older version keeps it there). Always with the size the show knows: another file of that name is never taken by itself.
   _files = what the open show has in memory, by key. It is replaced as a whole where a show is taken (_lbShowTaken), so work that still runs
   for the last show holds the old one and cannot reach the new. Nothing the app does deletes stored bytes, except those of an import that
   never landed. The design, what three attackers found in the first one and the random test of these rules: tools/sealed/DESIGN_v2.md. */
var _files=_filesNew();
/* blob / url: the bytes and the address the player gets · gone: the store answered, it is not on this computer · other: a different file lies
   under its old name (an older version's RELINK took any file without noting its size) · tried: what was looked for once already */
function _filesNew(){ return { blob:{}, url:{}, gone:{}, other:{}, tried:{}, run:null, again:false }; }
function _fileKeyNew(){ return 'f_'+Date.now().toString(36)+Math.random().toString(36).slice(2,10); }
function _fileKey(it){ return (it&&it.media&&it.media.key)||''; }
function _filePut(F,key,blob){ _fileDrop(F,key); F.blob[key]=blob; F.url[key]=URL.createObjectURL(blob); }
function _fileDrop(F,key){ if(F.url[key]){ try{ URL.revokeObjectURL(F.url[key]); }catch(e){} } delete F.url[key]; delete F.blob[key]; delete F.gone[key]; delete F.other[key]; }
function _fileTried(it,what){ const k=what+_fileKey(it), was=!!_files.tried[k]; _files.tried[k]=1; return was; }   /* true = looked for before; asking marks it */

function _fsMediaItem(name){ return _srcFiles().find(function(c){ return c.l===name; })||null; }
function _fsIsVideo(name){ const it=_fsMediaItem(name); return !!(it&&it.kind==='video'); }
function _fsMediaUrl(name){ const k=_fileKey(_fsMediaItem(name)); return (k&&_files.url[k])||''; }
function _fsMediaGone(name){ const it=_fsMediaItem(name); return !!it&&!_fsMediaUrl(name)&&!!_files.gone[_fileKey(it)]; }   /* only an answer "not there" says RELINK; until the store has answered a card just shows its cover */

/* ── the store: one table, the key and the bytes. The same database and version as ever: on the day of an update an old window runs beside a new one ── */
function _mdbOpen(){ return new Promise(function(res,rej){ try{ const r=indexedDB.open('lb-media',1); r.onupgradeneeded=function(){ r.result.createObjectStore('files'); }; r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }catch(e){ rej(e); } }); }
/* keeps the bytes under a key nobody has: true = kept (or there already), false = not kept. A full disk ends in 'abort', which nobody listened to */
function _mdbAdd(key,blob){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const tx=db.transaction('files','readwrite'), q=tx.objectStore('files').add(blob,key);
  q.onerror=function(e){ if(q.error&&q.error.name==='ConstraintError'){ e.preventDefault(); e.stopPropagation(); } }; tx.oncomplete=function(){ res(true); }; tx.onabort=function(){ res(false); }; tx.onerror=function(){ res(false); }; }); }).catch(function(){ return false; }); }
/* the bytes, null = not there, undefined = the store did not answer */
function _mdbGet(key){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const q=db.transaction('files','readonly').objectStore('files').get(key); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ res(undefined); }; }); }).catch(function(){ return undefined; }); }
/* only for an import that never landed: its key is in no show */
function _mdbDel(key){ return _mdbOpen().then(function(db){ return new Promise(function(res){ const tx=db.transaction('files','readwrite'); tx.objectStore('files').delete(key); tx.oncomplete=function(){ res(true); }; tx.onerror=tx.onabort=function(){ res(false); }; }); }).catch(function(){ return false; }); }

/* an entry's bytes: {blob}, or {gone:true, other} when the store has answered that they are not here, or {} when it did not answer */
function _fileFetch(it){
  const m=it.media||{}, key=_fileKey(it), i=key.lastIndexOf('|'), old=(i>0&&!/^f_/.test(key))?key.slice(0,i):'', names=[key]; if(old) names.push(old); if(it.l&&names.indexOf(it.l)<0) names.push(it.l);
  let answered=true, other=null;
  return names.reduce(function(chain,n){ return chain.then(function(hit){ return hit||_mdbGet(n).then(function(b){
      if(b===undefined) answered=false; if(!b) return null; if(m.size>0&&b.size===m.size) return b; if(n===old) other=b; return null; }); }); },Promise.resolve(null))
    .then(function(b){ return b?{blob:b}:(answered?{gone:true,other:other}:{}); });
}
/* the open show's files from the store: all of them first, drawn at once, then what older entries lack (length, frame rate ...) */
function _fsMediaRehydrate(){
  const F=_files, all=_srcFiles().filter(_fileKey);
  if(F.run){ F.again=true; return F.run; }
  const want=all.filter(function(c){ return !F.url[_fileKey(c)]; }), lack=all.filter(_fsMediaLacksInfo); if(!want.length&&!lack.length) return Promise.resolve();
  const draw=function(){ if(F!==_files) return; _fsSrcSig=''; if(fsPresetId){ lbSay('the source list changed'); lbSay('draw Advanced now'); } };
  F.run=Promise.all(want.map(function(c){ const k=_fileKey(c); return _fileFetch(c).then(function(r){ if(F.url[k]) return; if(r.blob) _filePut(F,k,r.blob); else if(r.gone){ F.gone[k]=true; if(r.other) F.other[k]=r.other; } }); }))
    .then(function(){ if(want.length) draw(); return lack.reduce(function(chain,c){ return chain.then(function(){ const b=F.blob[_fileKey(c)]; return (F===_files&&b&&_fsMediaLacksInfo(c))?lbSay('read what this file lacks',c,b):null; }); },Promise.resolve()); })
    .then(function(){ if(lack.length) draw(); }).catch(function(e){ try{ console.warn('files of the show',e); }catch(e2){} })
    .then(function(){ F.run=null; if(F.again){ F.again=false; if(F===_files) return _fsMediaRehydrate(); } });
  return F.run;
}
/* a show opens: every file entry has its key before the clean baseline, so it is no edit; of two files with one name the second is numbered */
function _filesKeysOpen(){
  const seen=new Set(); _srcFiles().forEach(function(c){
    const m=(c.media&&typeof c.media==='object')?c.media:{}; if(!m.key) _srcPut(c,{media:Object.assign(m,{key:c.l+'|'+(m.size||0)})});
    if(seen.has(c.l)) _srcPut(c,{l:_lbfUniqueFile(String(c.l))}); seen.add(c.l); });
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
/* A7: takes a video / picture file out of the show: every layer, BG and AUX that uses it with their clip settings, its picture wherever a BG
   still shows it, its SOURCE box; one Undo step. The app keeps its copy on this computer (16ma-sealed), so Undo and an older save of this show
   find it again. */
function _fsRemoveMedia(name){
  const it=_fsMediaItem(name); if(!it) return false;
  if(typeof pushUndo==='function') pushUndo();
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
    if(p.bgs&&it.img) Object.keys(p.bgs).forEach(function(sid){ if(p.bgs[sid]===it.img&&!(p.bgNames&&p.bgNames[sid])) delete p.bgs[sid]; });   /* a preset that follows P01 kept the picture a RELINK or a Cover had written there */
  });
  customLibrary=customLibrary.filter(function(c){ return !(c&&c.l===name&&c.kind); });
  _fsSrcSig=''; _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave();
  scheduleRender(); if(fsPresetId) lbSay('draw Advanced now');
  return true;
}
