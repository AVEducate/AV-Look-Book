/* ═══ engine/presets.js ═══ presets: add, copy, paste, reset, delete, order, codes, and the getters / setters of per-preset values ═══ */

// Delete selected screen (from canvas click + Delete key)

/* ── 16ks preset-reset (Omar 2026-09-21): the amber Reset on a preset header puts THIS preset back to what Quick Setup
   creates (confirmQS: layers {}, active {}, the clean strip, every AUX on), and asks how far back to go first.
   DATA layer. Every per-preset field belongs to exactly one group. NEVER touched: id, code, name, notes, minimized
   and everything show-wide (a destination's size, and its name / colour / rotation when they were set on P01, live
   on the destination; an AUX's size and name live on the AUX; the show-wide background NAMES live in P01.bgNames and
   the show-wide AUX / DSM type of a legacy show lives in P01.dsmType: both stay on P01). The window's sentences say
   what stays: on the first preset they differ (16ks preset-reset-fix), because there rotation / name / colour are show-wide. */
const _PRESET_RESET_FIELDS={
  dest:['rotations','aoi','hiddenScreens','screenName','edidNotes','showMode'],
  layers:['layerSizes','crops','layerFx','layerMedia','colors','bgs','bgNames','opacities','bgColors','layerCount','bgBox'],   /* 16li-bgsrc: bgBox */
  aux:['dsmContent','dsmColor','dsmName','dsmType']
};
// ── Per-preset DSM name + type helpers ───────────────────────────────────────
// Name: per-preset override → falls back to dsm.name
function getDSMName(pid, dsmId){
  const p=presets.find(x=>x.id===pid);
  if(p&&p.dsmName&&p.dsmName[dsmId]) return p.dsmName[dsmId];
  const dsm=dsms.find(x=>x.id===dsmId);
  return dsm?dsm.name:'DSM';
}

// Type: per-preset override ('DSM' or 'AUX') → falls back to global _dsmLabel
function getDSMType(pid, dsmId){
  const p=presets.find(x=>x.id===pid);
  if(p&&p.dsmType&&p.dsmType[dsmId]) return p.dsmType[dsmId];
  return _dsmLabel||'AUX';
}



function getDSMOn(pid,dsmId){
  const p=presets.find(x=>x.id===pid);if(!p)return false;
  return !!(p.dsmOn&&p.dsmOn[dsmId]);
}
function toggleDSM(pid,dsmId){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(typeof pushUndo==='function') pushUndo();   // a toggle is always a real change
  if(!p.dsmOn)p.dsmOn={};
  p.dsmOn[dsmId]=!p.dsmOn[dsmId];
  scheduleRender();
}
function getDSMContent(pid,dsmId){
  const p=presets.find(x=>x.id===pid);if(!p)return '';
  return(p.dsmContent&&p.dsmContent[dsmId])||'';
}
function setDSMContent(pid,dsmId,label){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(((p.dsmContent&&p.dsmContent[dsmId])||'')===(label||'')) return;   /* unsaved-16ks3: clicked in and left, nothing typed: no write (p.dsmContent is not even created), no undo step, no redraw */
  if(label&&_lbsSrcNameRefused(label)){ lbSay('draw the table now'); return; }   /* 16ls-onename */
  // Snapshot only on a real change (blur fires even when nothing was typed).
  // dsmPanelSelContent's follow-up setDSMColor rides this same snapshot.
  if(typeof pushUndo==='function') pushUndo();   /* taken BEFORE the content object is created, so Undo gives back the show exactly as it was saved */
  if(!p.dsmContent)p.dsmContent={};
  p.dsmContent[dsmId]=label;
  scheduleRender();
}
function getDSMColor(pid,dsmId){
  const p=presets.find(x=>x.id===pid);if(!p)return '#1a1a1a';
  return(p.dsmColor&&p.dsmColor[dsmId])||'#1a1a1a';
}
function setDSMColor(pid,dsmId,color){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.dsmColor)p.dsmColor={};
  p.dsmColor[dsmId]=color;
  scheduleRender();
}



// Per-preset color override helpers

function getPColor(pid,sid){const p=presets.find(p=>p.id===pid);return p&&p.colors?p.colors[sid]:null}

function getPBg(pid,sid){const p=presets.find(p=>p.id===pid);return p&&p.bgs?p.bgs[sid]:null}

function getBgName(pid,sid){
  // Mirror the BG FILL resolution (own override -> global): a preset that
  // inherits the global background must inherit its NAME too, or the canvas
  // shows a BG that Excel / the Look Book never mention.
  const p=presets.find(p=>p.id===pid);
  const own=p&&p.bgNames&&p.bgNames[sid];
  if(own) return own;
  // 16kb (Omar): a BG whose picture IS a library clip / image is that item, name stored or not.
  if(p&&p.bgs&&p.bgs[sid]){ const nm=_bgNameFromImage(p.bgs[sid]); if(nm) return nm; }
  // A preset with its OWN fill override keeps its own (possibly empty) name.
  if(p&&((p.colors&&p.colors[sid])||(p.bgs&&p.bgs[sid]))) return '';
  const g=presets[0];
  const gn=(g&&g.bgNames&&g.bgNames[sid])||''; if(gn) return gn;
  const sc=(typeof screens!=='undefined'&&Array.isArray(screens))?screens.find(x=>x&&x.id===sid):null;   // the destination's own cover
  return (sc&&sc.bg)?_bgNameFromImage(sc.bg):'';
}
function setBgName(pid,sid,name){
  if(name&&String(name).trim()&&_bdIsId(sid)) return;   /* 16kx-backdrop */
  if(name&&String(name).trim()&&_lbsSrcNameRefused(name)) return;   /* 16ls-onename */
  const p=presets.find(p=>p.id===pid);if(!p)return;
  if(p.bgBox&&p.bgBox[sid]&&p.bgBox[sid].src!==String(name||'').trim()) delete p.bgBox[sid];   /* 16li-bgsrc: the box belongs to the source it was made for */
  if(!p.bgNames)p.bgNames={};
  if(name.trim()) p.bgNames[sid]=name.trim();
  else delete p.bgNames[sid];
}

function setPColor(pid,sid,c,bg){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop */
  const p=presets.find(p=>p.id===pid);if(!p)return;
  if(!p.colors)p.colors={};
  if(!p.bgs)p.bgs={};
  if(c){p.colors[sid]=c;delete p.bgs[sid];}
  if(bg){p.bgs[sid]=bg;delete p.colors[sid];}
}

// Show mode: 'show' (default, name+res visible) or 'shape' (color/image only)

/* shown with its name and layers, or as a plain shape, in one preset. Its own Undo step, none when it is so already */
function setShowMode(pid,sid,mode){ const p=presets.find(function(x){ return x.id===pid; }); if(!p) return; if(getShowMode(pid,sid)!==mode) pushUndo(); if(!p.showMode) p.showMode={}; p.showMode[sid]=mode; }
function destHide(pid,sid){ pushUndo(); const p=presets.find(function(x){ return x.id===pid; }); if(p){ if(!p.hiddenScreens) p.hiddenScreens={}; p.hiddenScreens[sid]=true; } }   /* Remove from Preset */
/* a preset moves in the strip; one that was copied is put over another, which keeps its place, code, name and notes */
function presetMove(from,to){ const m=presets.splice(from,1)[0]; presets.splice(Math.max(0,Math.min(presets.length,to)),0,m); }
function presetPutCopy(pid,copy){ const i=presets.findIndex(function(x){ return x.id===pid; }), t=presets[i]; if(!t) return; copy.id=t.id; copy.code=t.code; copy.name=t.name; copy.notes=t.notes; presets[i]=copy; }
function getShowMode(pid,sid){const p=presets.find(p=>p.id===pid);return(p&&p.showMode&&p.showMode[sid])||'show'}

// ── Per-preset rotation with P01-as-global semantics ─────────────────
// presets[0] is the "Global Preset 00" — editing rotation there writes
// to s.rotation (the global default) so every other preset without its
// own override sees the change. Editing on any other preset writes to
// p.rotations[sid] (a per-preset override) and only affects that preset.
function isGlobalPreset(pid){return presets.length>0 && presets[0].id===pid;}
function _cbName(p,sid){ const s=screens.find(function(x){ return x.id===sid; }); if(!s) return String(sid||''); const n=(typeof getScreenName==='function'&&p)?getScreenName(p.id,sid):s.name; return n||s.name||String(sid); }
/* preset tile: code / name / notes. One undo step on a real change, returns true when something changed */
function _vpSetPresetField(pid,field,value){
  var p=presets.find(function(x){ return x.id===pid; }); if(!p) return false;
  var v=String(value==null?'':value);
  if(String(p[field]==null?'':p[field])===v) return false;
  pushUndo(); p[field]=v;
  if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  return true;
}
/* a preset's own background goes: it follows P01 again (on P01: the show-wide name) */
function bgClear(pid,sid){ const p=presets.find(function(x){ return x.id===pid; }); if(!p) return; ['colors','bgs','bgNames','bgBox'].forEach(function(k){ if(p[k]) delete p[k][sid]; }); }
/* the source of a background goes, and the cover it had brought; one Undo step */
function bgSourceGone(pid,sid){
  pushUndo(); const old=getBgName(pid,sid), ct=old?findContent(old):null, p=presets.find(function(x){ return x.id===pid; });
  if(p&&p.bgs&&ct&&ct.img&&p.bgs[sid]===ct.img) delete p.bgs[sid]; setBgName(pid,sid,'');
}
/* the colour or the picture every preset shows until it has its own: kept on the destination */
function bgColourAll(sid,c,pid){ const s=screens.find(function(x){ return x.id===sid; }); if(s){ s.color=c; delete s.bg; } _vpDropFirstOverride(sid,pid); }
function bgPictureAll(sid,url){ const s=screens.find(function(x){ return x.id===sid; }); if(s){ s.bg=url; s.color='#1a1a1a'; } }
/* a clip is the background: its name and its cover */
function bgClip(pid,sid,it){
  setBgName(pid,sid,it.l); const s=screens.find(function(x){ return x.id===sid; }); if(presets[0]&&presets[0].id===pid&&s&&s.bg) delete s.bg;   /* 16lq-bgone */
  if(it.img) setPColor(pid,sid,null,it.img); else if(it.c) setPColor(pid,sid,it.c,null);
}
/* a colour picked on the first preset is the show-wide colour: drop that preset's own override so the pick is visible */
function _vpDropFirstOverride(sid,pid){
  var p=(pid&&presets.find(function(x){ return x.id===pid; }))||presets[0]; if(!p) return;
  if(p.colors&&p.colors[sid]!=null) delete p.colors[sid];
  if(p.bgs&&p.bgs[sid]!=null) delete p.bgs[sid];
}
/* the same "is a background set" test the BG / Color cell of the Simple table uses */
function _lsBgInfo(p,s){
  var nm=(typeof getBgName==='function')?getBgName(p.id,s.id):'';
  var img=!!(getPBg(p.id,s.id)||s.bg);
  var col=getPColor(p.id,s.id)||((s.color&&s.color!=='#1a1a1a')?s.color:'');
  return {has:!!(nm||img||col), label:nm||(img?'Image':(col?('Color '+col):'empty'))};
}
// ── Per-preset screen name helpers ───────────────────────────────────────────
function getScreenName(pid, sid){
  const p=presets.find(x=>x.id===pid);
  if(p&&p.screenName&&p.screenName[sid]) return p.screenName[sid];
  const s=screens.find(x=>x.id===sid);
  return s?s.name:'Destination';
}
function setScreenName(pid, sid, name){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  if(!p.screenName)p.screenName={};
  const trimmed=name.trim();
  if(trimmed&&trimmed!==s.name){
    p.screenName[sid]=trimmed;
  } else {
    delete p.screenName[sid]; // revert to global
  }
}

// Deep-copy Global Preset 00 into a new preset (mirrors addPreset's inherit
// logic) WITHOUT its own pushUndo/render — used by the edit-mode reconciler
// so one "Update Show" is a single undo step.
function _qsClonePreset(){
  const master=presets[0];
  const n=presets.length+1;
  const code=n<10?'P0'+n:'P'+n;
  if(!master){ presets.push({id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}}); return; }
  const inherit=field=>master[field]?JSON.parse(JSON.stringify(master[field])):undefined;
  const np={
    id:uid(), code, name:'New Preset',
    layers: inherit('layers')||{}, active:{},
    colors:inherit('colors'), bgs:inherit('bgs'), showMode:inherit('showMode'),
    layerSizes:inherit('layerSizes'), crops:inherit('crops'), aoi:inherit('aoi'),
    positions:inherit('positions'), dsmOn:inherit('dsmOn'), dsmContent:inherit('dsmContent'),
    dsmColor:inherit('dsmColor'), dsmName:inherit('dsmName'), dsmType:inherit('dsmType'),
    screenName:inherit('screenName'), bgNames:inherit('bgNames'), rotations:inherit('rotations'), opacities:inherit('opacities'), layerFx:inherit('layerFx'), bgBox:inherit('bgBox')   /* 16li-bgsrc */
  };
  Object.keys(np).forEach(k=>{ if(np[k]===undefined) delete np[k]; });
  presets.push(np);
}
/* F. EDID note: free text per destination per preset. Field name kept (preset.edidNotes[sid]) so old shows read back. */
function getEdidNote(pid,sid){ const p=presets.find(x=>x.id===pid); return (p&&p.edidNotes&&p.edidNotes[sid])||''; }
function setEdidNote(pid,sid,text){
  const p=presets.find(x=>x.id===pid); if(!p) return;
  const v=String(text==null?'':text).trim();
  if(v){ if(!p.edidNotes) p.edidNotes={}; p.edidNotes[sid]=v; }
  else if(p.edidNotes){ delete p.edidNotes[sid]; if(!Object.keys(p.edidNotes).length) delete p.edidNotes; }
}


// ══════════════════════════════════════════════════════════════════════
// PRESET MANAGEMENT
// Add, delete, copy, paste, minimize presets.
// ══════════════════════════════════════════════════════════════════════

function addPreset(){
  if(screens.length===0){lbSay('tell the user',{variant:'warning',title:'No destinations yet',message:'Add at least one destination first before creating a preset.'});return;}
  pushUndo();
  const n=presets.length+1;
  const code=n<10?'P0'+n:'P'+n;
  const master=presets[0];

  // If no master exists yet, create a clean first preset
  if(!master){
    presets.push({id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}});
    scheduleRender();
    return;
  }

  // Deep copy all per-preset data from Global Preset 00
  // Fields to inherit: layers, colors, bgs, showMode, layerSizes, crops,
  //                    aoi, positions, dsmOn, dsmContent, dsmColor, opacities
  const inherit=field=>master[field]?JSON.parse(JSON.stringify(master[field])):undefined;

  const newPreset={
    id:uid(),
    code,
    name:'New Preset',
    layers:    inherit('layers')    || {},
    active:    {},
    colors:    inherit('colors'),
    bgs:       inherit('bgs'),
    showMode:  inherit('showMode'),
    layerSizes:inherit('layerSizes'),
    crops:     inherit('crops'),
    aoi:       inherit('aoi'),
    positions: inherit('positions'),
    dsmOn:     inherit('dsmOn'),
    dsmContent:inherit('dsmContent'),
    dsmColor:  inherit('dsmColor'),
    dsmName:   inherit('dsmName'),
    dsmType:   inherit('dsmType'),
    screenName:inherit('screenName'),
    bgNames:   inherit('bgNames'),
    rotations: inherit('rotations'),
    opacities: inherit('opacities'),
    layerFx:   inherit('layerFx'),
    combo:     inherit('combo'),   /* 16lg-blend (R2): one combined screen goes with the positions */
    bgBox:     inherit('bgBox'),   /* 16li-bgsrc */
  };

  // Strip undefined fields so the object stays clean
  Object.keys(newPreset).forEach(k=>{if(newPreset[k]===undefined)delete newPreset[k];});

  presets.push(newPreset);
  scheduleRender();
}

function toggleMinimize(pid){
  const p=presets.find(x=>x.id===pid);
  if(p) p.minimized=!p.minimized;
  scheduleRender();
}

function deletePreset(pid){
  pushUndo();
  if(sel&&sel.pid===pid)sel=null;
  presets=presets.filter(p=>p.id!==pid);
  // If all presets gone, wipe screens too and start clean
  if(presets.length===0){
    screens=[{id:uid(),name:'Destination 01',w:1920,h:1080,color:'#1a1a1a'}];
    setShowInfo('w',1920);
    setShowInfo('h',1080);
    setShowInfo('name','');
    sel=null;selLayer=null;
  }
  renumberPresets();
  scheduleRender();
}
function _presetResetApply(p,parts){   /* p = a preset object: the live one, or a copy for a dry run */
  if(!p||!parts) return p;
  if(parts.dest){
    _PRESET_RESET_FIELDS.dest.forEach(function(k){ delete p[k]; });
    p.positions={};   /* the strip Quick Setup and repackPositions build; the preset's own turns are gone by now, so the show-wide turn counts */
    const maxH=screens.reduce(function(a,s){ return Math.max(a,getEffectiveDims(s).h); },1); let curX=0;
    screens.forEach(function(s){ const e=getEffectiveDims(s); setPosition(p,s.id,curX,Math.round((maxH-e.h)/2)); curX+=e.w; });
  }
  if(parts.layers){
    const first=presets.length>0&&presets[0].id===p.id;   /* P01's bgNames are the SHOW-WIDE background names (getBgName falls back to them for every preset): never touched */
    _PRESET_RESET_FIELDS.layers.forEach(function(k){ if(first&&(k==='bgNames'||k==='bgBox')) return; delete p[k]; });   /* 16li-bgsrc: bgBox */
    p.layers={}; p.active={};
  }
  if(parts.aux){
    const master=presets.length>0&&presets[0].id===p.id;   /* 16ks preset-reset-fix: P01's dsmType (legacy shows only) is what _sysResolveDsmType reads SHOW-WIDE to tell AUX from DSM in I/O Patch: never touched, like P01's bgNames */
    _PRESET_RESET_FIELDS.aux.forEach(function(k){ if(master&&k==='dsmType') return; delete p[k]; });
    if(dsms.length){ p.dsmOn={}; dsms.forEach(function(d){ p.dsmOn[d.id]=true; }); } else delete p.dsmOn;
  }
  return p;
}
/* compare two states the way the user sees them: a missing map and an empty map are the same thing */
function _presetResetNorm(v){
  if(Array.isArray(v)) return v.map(_presetResetNorm);
  if(v&&typeof v==='object'){
    const out={};
    Object.keys(v).sort().forEach(function(k){ const c=_presetResetNorm(v[k]); if(c===undefined) return; if(c&&typeof c==='object'&&!Array.isArray(c)&&!Object.keys(c).length) return; out[k]=c; });
    return out;
  }
  return v;
}
function _presetResetNeeds(p){   /* which groups differ from the Quick Setup state: a dry run on a copy, the show is not touched */
  const out={dest:false,layers:false,aux:false}; if(!p) return out;
  const base=JSON.stringify(_presetResetNorm(p));
  Object.keys(out).forEach(function(k){ const parts={}; parts[k]=true; out[k]=JSON.stringify(_presetResetNorm(_presetResetApply(JSON.parse(JSON.stringify(p)),parts)))!==base; });
  return out;
}
function _bgsPre(pid){ return (typeof presets!=='undefined'&&Array.isArray(presets))?presets.find(function(x){ return x&&x.id===pid; }):null; }
/* the box that holds for preset p's BG of s: its own, or P01's when p takes P01's BG; null = the BG is drawn as before */
function _bgsRec(p,s){
  if(!p||!s||(typeof _bdIs==='function'&&_bdIs(s))) return null;
  const nm=(typeof getBgName==='function')?getBgName(p.id,s.id):''; if(!nm) return null;
  let r=p.bgBox&&p.bgBox[s.id], ok=!!(r&&typeof r==='object'&&r.src===nm);
  if(!r){ const g=presets[0], fill=(p.colors&&p.colors[s.id])||(p.bgs&&p.bgs[s.id]);
    if(!fill&&g&&g.id!==p.id){ const q=g.bgBox&&g.bgBox[s.id]; if(q&&typeof q==='object'&&q.src===getBgName(g.id,s.id)&&(q.src===nm)){ r=q; ok=true; } } }   /* 16ln-bgown (the full test's major 3, Omar 2026-10-17): a later preset with a BG name of its own (MEDIA SERVER) keeps its own BG; it drew P01's SOURCE box while the table and the Excel said MEDIA SERVER. P01's box fills only the presets whose BG is P01's (no name of their own, or the same name), as P01's clip does (_fuClip) */   /* 16li-fix (D5): a later preset without a fill of its own follows P01's SOURCE BG, as it follows P01's IMAGE and APPLY (its own BG name or not) */
  if(!ok||!(r.w>0&&r.h>0)) return null;
  if(!lbSay('is this background in the hand?',r)){ const R=_bgsRes(r.src); if(R&&(r.w!==R.w||r.h!==R.h)){ r.w=R.w; r.h=R.h; } }   /* 16li-fix (A4): the source's resolution changed somewhere: the BG takes it (its X / Y kept) */
  return r;
}
/* the destination's colour around the box */
function _bgsBase(p,s){ return ((typeof getPColor==='function')&&getPColor(p.id,s.id))||s.color||'#1a1a1a'; }
/* IMAGE (and anything else that replaces the BG's picture) ends a SOURCE BG of this preset's destination */
function _bgsDrop(pid,sid){ const p=_bgsPre(pid); if(p&&p.bgBox&&p.bgBox[sid]) delete p.bgBox[sid]; }
/* SOURCE: source name becomes the BG of (pid, sid) at its own resolution, its top-left at the frame's top-left. One undo step. */
function _bgsPick(pid,sid,name,noStep){
  const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s||!name) return false;
  if(!noStep&&typeof pushUndo==='function') pushUndo();
  _fuWcAdopt(name);   /* 16lj-followup (W1): one card for the one resolution (the step above holds the hand-made card) */
  const res=_bgsRes(name);
  const ct=(typeof findContent==='function')?findContent(name):null;
  if(!res){ setBgName(pid,sid,name); if(presets[0]&&presets[0].id===pid&&s.bg) delete s.bg; if(ct&&typeof setPColor==='function'){ if(ct.img) setPColor(pid,sid,null,ct.img); else if(ct.c) setPColor(pid,sid,ct.c,null); } }   /* no known resolution: it fills the destination, as the Advanced drop always did */
  else {
    setBgName(pid,sid,name);
    if(presets[0]&&presets[0].id===pid&&s.bg) delete s.bg;   /* P01: the destination's own picture was its BG; the source replaces it */
    if(p.bgs&&p.bgs[sid]!=null) delete p.bgs[sid];
    if(p.colors&&p.colors[sid]!=null) delete p.colors[sid];   /* the rest shows the DESTINATION's colour (an older fill of this preset, often the last source's colour, goes; APPLY can tint it again) */
    const f=_bgsFrame(p,s);
    if(!p.bgBox) p.bgBox={};
    p.bgBox[sid]={src:name,x:f.x,y:f.y,w:res.w,h:res.h};
  }
  if(typeof _isDirty!=='undefined'){ _isDirty=true; lbSay('show whether it is saved'); }
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('a source background changed');
  return true;
}
/* a box a preset takes from P01 becomes its own copy (with its own BG name, so it keeps it) before it is edited */
function _bgsOwn(p,s){
  const r=_bgsRec(p,s); if(!r) return null;
  if(p.bgBox&&p.bgBox[s.id]===r) return r;
  if(!p.bgBox) p.bgBox={};
  p.bgBox[s.id]={src:r.src,x:r.x,y:r.y,w:r.w,h:r.h};
  if(!p.bgNames) p.bgNames={}; p.bgNames[s.id]=r.src;
  return p.bgBox[s.id];
}
function _bgsPut(r,x,y,w,h){ r.x=x; r.y=y; if(w!==undefined){ r.w=w; r.h=h; } }   /* a SOURCE background while it is dragged */
function _bgsClamp(r){ r.w=Math.max(16,Math.min(32768,Math.round(r.w))); r.h=Math.max(16,Math.min(32768,Math.round(r.h))); r.x=Math.max(-32768,Math.min(32768,Math.round(r.x))); r.y=Math.max(-32768,Math.min(32768,Math.round(r.y))); return r; }
/* W × H / X / Y from a box, Fill, Reset: one undo step, none when nothing changes */
function _bgsSetBox(pid,sid,patch){
  const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return false;
  const r0=_bgsRec(p,s); if(!r0) return false;
  const nx=_bgsClamp({x:r0.x,y:r0.y,w:r0.w,h:r0.h});
  ['x','y','w','h'].forEach(function(k){ if(patch&&patch[k]!=null&&isFinite(patch[k])) nx[k]=Number(patch[k]); });
  _bgsClamp(nx);
  if(nx.x===r0.x&&nx.y===r0.y&&nx.w===r0.w&&nx.h===r0.h){ lbSay('a source background keeps its size'); return false; }
  const sized=(nx.w!==r0.w||nx.h!==r0.h);
  const u=(typeof _vpSnap==='function')?_vpSnap():null;
  const r=_bgsOwn(p,s); if(!r) return false;
  r.x=nx.x; r.y=nx.y; r.w=nx.w; r.h=nx.h;
  if(sized) _bgsResWrite(r.src,r.w,r.h);   /* 16li-fix (A4): the source's resolution is the BG's new W x H, same undo step */
  if(typeof _vpPush==='function') _vpPush(u);
  if(typeof _isDirty!=='undefined'){ _isDirty=true; lbSay('show whether it is saved'); }
  lbSay('a source background changed');
  return true;
}
function _bgsFill(pid,sid){ const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return; const f=_bgsFrame(p,s); _bgsSetBox(pid,sid,{x:f.x,y:f.y,w:f.w,h:f.h}); }
function _bgsReset(pid,sid){ const p=_bgsPre(pid), s=_bgsScr(sid); if(!p||!s) return; const r=_bgsRec(p,s); if(!r) return; const f=_bgsFrame(p,s), res=_bgsRes(r.src)||{w:r.w,h:r.h}; _bgsSetBox(pid,sid,{x:f.x,y:f.y,w:res.w,h:res.h}); }
/* A4: every SOURCE BG of this source takes its resolution as its W x H (its X / Y kept); the box being dragged is left alone */
function _bgsResFollow(name){
  if(!name||typeof presets==='undefined'||!Array.isArray(presets)) return 0;
  const R=_bgsRes(name); if(!R) return 0;
  let n=0;
  presets.forEach(function(p){ if(p&&p.bgBox&&typeof p.bgBox==='object') Object.keys(p.bgBox).forEach(function(sid){ const b=p.bgBox[sid]; if(b&&b.src===name&&(b.w!==R.w||b.h!==R.h)&&!lbSay('is this background in the hand?',b)){ b.w=R.w; b.h=R.h; n++; } }); });
  if(n){ lbSay('a source background has a new size'); if(typeof scheduleRender==='function') scheduleRender(); if(typeof fsPresetId!=='undefined'&&fsPresetId) setTimeout(function(){ lbSay('draw Advanced now'); },0); }   /* every canvas draws the new size (a resolution changed in I/O Patch or Wire does not redraw Video Presets by itself) */
  return n;
}
/* D6: the cover P01 draws for destination sid when its BG there is a clip and preset pid follows it; '' otherwise */
function _fuClip(pid,sid){
  const P=(typeof presets!=='undefined'&&Array.isArray(presets))?presets:[], g=P[0], p=P.find(function(x){ return x&&x.id===pid; });
  if(!g||!p||g.id===p.id||!sid) return '';
  if((p.colors&&p.colors[sid])||(p.bgs&&p.bgs[sid])||(p.bgBox&&p.bgBox[sid])) return '';   /* a fill or a SOURCE box of its own: its own BG */
  const img=g.bgs&&g.bgs[sid]; if(!img||typeof img!=='string') return '';
  const nm=(typeof getBgName==='function')?getBgName(g.id,sid):''; if(!nm||getBgName(p.id,sid)!==nm) return '';   /* the presets whose BG is P01's clip: the ones Advanced plays it in */
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(nm):null;
  return (it&&it.kind==='video')?img:'';
}
function _lbxPillBack(r){
  const p=presets.find(function(x){ return x.id===r.pid; }); if(!p||!p.dsmOn) return;
  p.dsmOn[r.dsmId]=!p.dsmOn[r.dsmId];
  if(r.pushed&&_undoStack.length&&_lbSameShow(_undoStack[_undoStack.length-1],_snapshot())){ _undoStack.pop(); lbSay('show whether there is an Undo',true); }
  if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
  scheduleRender();
}
/* ── 16lq-bgone (#15, "BG should only ever by able to be one thing image, source, or BG. they would replace each other cause BG layer
   can only be one thing at a time. we should add an undo step though for BG"): IMAGE takes the place of a VIDEO or SOURCE background
   (its name, its cover, its box), on P01 too, in one Undo step; VIDEO and SOURCE take the place of P01's picture. APPLY's colour still
   tints the destination around a SOURCE box (16li-bgsrc). ── */
function _lbqBgOne(pid,sid,isFirst){
  const p=(pid&&presets.find(function(x){ return x.id===pid; }))||(isFirst?presets[0]:null); if(!p) return;
  if(p.bgNames) delete p.bgNames[sid];
  if(p.bgs) delete p.bgs[sid];
  if(isFirst&&p.colors) delete p.colors[sid];
}

// ── Add Source / Destination / AUX (Phase 1D) ────────────────────────
// Return every (preset, screen) pair where the given source name is
// the assigned Background. Sources with no BG assignment return [].
function _sysFindBGAssignments(sourceName){
  const result=[];
  if(!sourceName) return result;
  if(typeof presets==='undefined'||!Array.isArray(presets)) return result;
  presets.forEach(p=>{
    if(p.bgNames){
      Object.keys(p.bgNames).forEach(sid=>{
        if(p.bgNames[sid]===sourceName) result.push({pid:p.id,sid:sid});
      });
    }
  });
  return result;
}
// Auto-assign a source as BG to the first destination in P01 that
// doesn't already have one. Skipped if the source is already a BG
// anywhere, or if there are no presets/destinations yet, or if every
// destination already has a BG. Returns {pid,sid} on success, null otherwise.
function _sysAutoAssignBGForSource(sourceName){
  if(!sourceName) return null;
  if(typeof presets==='undefined'||!Array.isArray(presets)||!presets.length) return null;
  if(typeof screens==='undefined'||!Array.isArray(screens)||!screens.length) return null;
  if(_sysFindBGAssignments(sourceName).length>0) return null;
  const p=presets[0];
  if(!p.bgNames) p.bgNames={};
  const target=screens.find(s=>!p.bgNames[s.id]);
  if(!target) return null;
  p.bgNames[target.id]=sourceName;
  return {pid:p.id,sid:target.id};
}

// ── Renumber presets after delete ─────────────────────────────────────────────
function renumberPresets(){
  presets.forEach((p,i)=>{
    const n=i+1;
    // Only renumber if it looks like an auto-generated code (P01, P02 etc)
    if(/^P\d+$/.test(p.code)){
      p.code=n<10?'P0'+n:'P'+n;
    }
  });
}

function collapseAllPresets(){ presets.forEach(p=>p.minimized=true); scheduleRender(); }
function expandAllPresets(){ presets.forEach(p=>p.minimized=false); scheduleRender(); }
