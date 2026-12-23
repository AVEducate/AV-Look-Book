/* ═══ engine/outputs.js ═══ destinations, AUX / DSM, multiviewers and I/O-only outputs as records: size, D / A / M numbers, add, duplicate, delete, hide, notes, approval, backdrops and their feet / inches ═══ */
/* ── 16lq-auxsize (#2, "should stop at a 4k resolution 3840x2160" / "continue that then"): an AUX is at most 3840 x 2160, wherever its
   size is set: AUX Properties (says the range and stays open, as Destination Properties does since 16lm-whcheck), the I/O Patch and
   Wire cards, A0, a hand-made AUX card, an I/O-only AUX; the resolution menus grey the sizes above. A size it already has stays. ── */
var _AUX_MAX_W=3840, _AUX_MAX_H=2160, _AUX_SIZE_TIP='An AUX stops at 3840 × 2160 (a 4K resolution)';
/* what a backdrop may not carry, per preset: BG, layers and everything a layer carries, AOI, the EDID note, a turn */
var _BD_KEYS=['layers','active','layerSizes','crops','layerFx','layerMedia','colors','bgs','bgNames','opacities','bgColors','aoi','edidNotes','rotations'];
var _KZ_ONE_SCREEN='A show needs at least one screen';

// Check a single screen resolution — returns {ok, warning, label, approved}


// ══════════════════════════════════════════════════════════════════════
// STATE & DATA HELPERS
// Global state, data accessors, and pure computation helpers.
// ══════════════════════════════════════════════════════════════════════

/* ══ 16kx-backdrop (Omar 2026-09-27): BACKDROP, a fifth destination Type ═══════════════════════════════════════════════
   "I want to add a BACKDROP option to the destination, but when it changes to a BackDrop i need to pixel information to
   change to feet so Feet by Length and Height, and the ability to add an image. that it no other option for the Backdrop,
   and the excel becomes Grayed out for the replacement turning into a Backdrop". A backdrop is a physical scenic piece that
   sits in the row between the screens and takes NO video (his printed Look Book: LED 1 | BACKDROP | LED 2).
   STORAGE (on the destination itself, so the show file, the draft, Undo and Save carry it with no new top-level field):
     deviceType 'Backdrop'   the Type
     bdL, bdH                Length and Height in FEET, rounded to 0.01 ft: THE TRUTH. A PPI change never touches them.
     w, h                    its drawn size in pixels = feet x the current px per foot (_pxPerFoot, Help > Accessibility),
                             kept in step on every draw (_bdSyncPx, not an edit), so a show opened at another PPI, an Undo
                             and a PPI change all draw it to scale while the feet stay exact.
     bdImg                   ONE picture, a JPEG data URL inside the .avlb (longest side at most 1600 px, quality 0.85)
     bdWas                   the Type it had before (LED ...), given back when it becomes a screen again
   Made in Quick Setup's destination row (new show and Edit Show Info), the Type menu of a screen's row on I/O Patch
   Advanced page 1 (Backdrop after Stream; 16ky-r3) and the phone's destination card (16ky-r4fix: comment updated). Turning a destination into a backdrop removes its BG, layers and everything a
   layer carries in every preset, as ONE undo step, after one question (16kx-r3: always asked). It has no other
   option: no layer, BG, connector, resolution, rotation, AOI or note on its layers, no layer strip, no blend. It is left out
   of the Canvas size, the I/O Patch, the I/O Excel and Wire; the cue sheet keeps its column, greyed, reading BACKDROP. ══ */
var _BD_TYPE='Backdrop', _BD_IMG_MAX=1600, _BD_IMG_Q=0.85, _BD_SHADE='#4a525c';
/* ══ 16kx-r2 (Omar 2026-09-27, his four answers to the round-1 questions) ═══════════════════════════════════════════════
   1. AUTO-NAME: a destination that becomes a backdrop is named BACKDROP (then BACKDROP 2, BACKDROP 3 ..., never a name
      the show already uses for a destination, an AUX / DSM, an I/O-only destination or a multiviewer). A backdrop that
      becomes a screen again keeps its name. The rename is part of the conversion's one undo step.
   2. FEET AND INCHES: its size is stored in whole INCHES (bdLin / bdHin, exact) and reads 12' 6" x 8' everywhere (the
      inches left off when zero). Typing accepts 12' 6", 12'6", 12' 6, 12 6, 12'-6", 12-6, 12', 12, 12.5 (decimal feet),
      150" (inches), 6 1/2" (a fraction of an inch), ft / feet / in / inch spelled out, and the curly marks a phone types
      ('' for " too). Rounded to the nearest inch (half an inch rounds up), 3" to 500'. A round-1 show's bdL / bdH (decimal
      feet) is read as inches on its first draw (nearest inch).
   3. START SIZE: a screen that becomes a backdrop starts at its pixels in feet rounded to the NEAREST HALF FOOT
      (1920 x 1080 at 192 px per foot = 10' x 5' 6").
   4. REMOVED, not hidden: in the same undo step as the conversion its Wire Advanced tiles and every cable to or from them
      go on every page, the switcher / router output row that fed it is released (the row is removed, the rows under it
      move up, the tile's IN / OUT label follows), a Wire patch tile's row named after it goes, and its I/O Patch Advanced
      copies go (page 1 and page copies). Page 1's "built from Simple" note loses its entry, so neither Advanced asks
      "Simple changed since Page 1 was built" because of the conversion. Made a screen again, it is a NEW destination for
      the I/O Patch and Wire, as any added destination is. ══ */
var _BD_MIN_IN=3, _BD_MAX_IN=6000;

// 2026-06-01: keyboard alternative for destination drag-resize.
// Mirrors mouse corner-drag (startResize) but uses arrow keys.
// Operates on global screen dims since Video Presets canvas uses global
// resolution (positions auto-arrange in strip mode).
var _kbdResizeAt = 0;
// 2026-06-15: I/O Patch add/remove scope. "global" = real entity everywhere
// (presets/canvas/library); "local" = I/O-Patch-only reference row. Set via the
// segmented pill in each section footer; used by Add and (for sources) Remove.
var _sysScope={src:'global',dst:'global'};
function _bdIs(s){ return !!(s&&s.deviceType===_BD_TYPE); }
function _bdIsId(sid){
  if(!sid||typeof screens==='undefined'||!Array.isArray(screens)) return false;
  for(var i=0;i<screens.length;i++){ if(screens[i]&&screens[i].id===sid) return _bdIs(screens[i]); }
  return false;
}
function _bdAny(){ return typeof screens!=='undefined'&&Array.isArray(screens)&&screens.some(_bdIs); }
/* the list without its backdrops; the SAME array when it has none, so a show without a backdrop runs exactly as before */
function _bdNoBd(a){ if(!Array.isArray(a)) return a; for(var i=0;i<a.length;i++){ if(_bdIs(a[i])) return a.filter(function(s){ return !_bdIs(s); }); } return a; }
function _bdSizeTxt(s){ return _bdFtIn(_bdLi(s))+' × '+_bdFtIn(_bdHi(s)); }   /* 16kx-r2: 12' 6" × 8' */
function _bdLongTxt(s){ return 'Length '+_bdFtIn(_bdLi(s))+' × Height '+_bdFtIn(_bdHi(s)); }   /* 16kx-r2 */
function _bdPx(inch){ return Math.max(1,Math.round((+inch||0)*_pxPerFoot()/12)); }   /* 16kx-r2: from inches */
function _bdNameIs(nm){
  var n=String(nm||'').trim().toLowerCase(); if(!n||typeof screens==='undefined'||!Array.isArray(screens)) return false;
  return screens.some(function(s){ return _bdIs(s)&&String(s.name||'').trim().toLowerCase()===n; });
}
function _bdContent(sid){
  var s=screens.find(function(x){ return x.id===sid; }); var L=0,B=0,P=0;
  if(!s) return {layers:0,bgs:0,presets:0};
  presets.forEach(function(p){
    var ls=(p.layers&&p.layers[sid])||{}, l=0;
    Object.keys(ls).forEach(function(k){ if(ls[k]) l++; });
    var b=(getBgName(p.id,sid)||getPBg(p.id,sid)||getPColor(p.id,sid)||s.bg)?1:0;
    if(l||b){ P++; L+=l; B+=b; }
  });
  return {layers:L,bgs:B,presets:P};
}
function _bdStrip(s){
  var sid=s.id;
  presets.forEach(function(p){ _BD_KEYS.forEach(function(k){ if(p[k]&&typeof p[k]==='object'&&Object.prototype.hasOwnProperty.call(p[k],sid)) delete p[k][sid]; }); });
  delete s.bg; if(s.rotation) delete s.rotation;
  if(typeof selLayer!=='undefined'&&selLayer&&selLayer.sid===sid) selLayer=null;
  lbSay('a destination lost its layers',sid);
}
function _bdHasAny(sid){   /* something set for it in some preset (an empty map, 0 or '' is nothing) */
  return presets.some(function(p){ return _BD_KEYS.some(function(k){
    if(!(p[k]&&typeof p[k]==='object'&&Object.prototype.hasOwnProperty.call(p[k],sid))) return false;
    var v=p[k][sid]; if(v===undefined||v===null||v===''||v===0||v===false) return false;
    return (typeof v==='object')?Object.keys(v).length>0:true; }); });
}
/* its pixel size follows its feet: the destinations after it move along, as a resolution change moves them */
function _bdResize(s){
  var oldW=parseInt(s.w)||0, oldH=parseInt(s.h)||0, w=_bdPx(_bdLi(s)), h=_bdPx(_bdHi(s));   /* 16kx-r2 */
  if(w===oldW&&h===oldH) return false;
  return destSize(s,w,h);
}
/* the destination becomes a backdrop (o = {L,H,img}: feet and picture; without them its size in feet at the current px per foot) */
function _bdMake(s,o){
  if(!s) return;
  var was=_bdIs(s);   /* 16kx-r2: inches; a screen's first size = its pixels to the nearest half foot */
  var L=(o&&o.L!=null)?(_bdIn(o.L)||_bdHalf(parseInt(s.w)||1920)):(was&&_bdLi(s)>0?_bdLi(s):_bdHalf(parseInt(s.w)||1920));
  var H=(o&&o.H!=null)?(_bdIn(o.H)||_bdHalf(parseInt(s.h)||1080)):(was&&_bdHi(s)>0?_bdHi(s):_bdHalf(parseInt(s.h)||1080));
  if(!was){ s.bdWas=s.deviceType||''; s.deviceType=_BD_TYPE; var _ow=parseInt(s.w)||0, _oh=parseInt(s.h)||0; if(!(o&&o.fresh)&&_ow>0&&_oh>0){ s.bdWasW=_ow; s.bdWasH=_oh; } }   /* 16kx-r3 (M): the resolution it had, given back as a screen again */
  s.bdLin=L; s.bdHin=H; delete s.bdL; delete s.bdH;
  if(o&&o.img!==undefined){ if(o.img) s.bdImg=o.img; else delete s.bdImg; }
  sizesChange(function(){ _bdStrip(s); _bdResize(s); });   /* one picture for both: the turn it loses is a new size too */
  _bdUnblend(s.id);
}
/* back to a screen, with no content; its pixel size is px when given (Quick Setup's row), else its feet at the current px per foot */
function _bdUnmake(s,px){
  if(!_bdIs(s)) return;
  var w=(px&&px.w>0)?px.w:(s.bdWasW>0?s.bdWasW:_bdPx(_bdLi(s))), h=(px&&px.h>0)?px.h:(s.bdWasH>0?s.bdWasH:_bdPx(_bdHi(s)));   /* 16kx-r3 (M) */
  s.deviceType=s.bdWas||''; delete s.bdWas; delete s.bdWasW; delete s.bdWasH; delete s.bdL; delete s.bdH; delete s.bdLin; delete s.bdHin; delete s.bdImg;   /* 16kx-r2 */
  destSize(s,w,h);
}
/* every draw: a backdrop's pixels follow its feet at the current px per foot, and it carries nothing (a show opened at
   another PPI, an Undo across a PPI change, an older or hand-edited file). What the draw writes here is not an edit. */
function _bdStale(){
  if(!_bdAny()) return false;
  return screens.some(function(s){ return _bdIs(s)&&(!(s.bdLin>0)||!(s.bdHin>0)||s.bdL!==undefined||s.bdH!==undefined||(parseInt(s.w)||0)!==_bdPx(s.bdLin)||(parseInt(s.h)||0)!==_bdPx(s.bdHin)||!!s.bg||_bdHasAny(s.id)); });
}
function _bdSyncNow(){
  var ppf=_pxPerFoot();
  screens.forEach(function(s){
    if(!_bdIs(s)) return;
    if(!(s.bdLin>0)) s.bdLin=(s.bdL>0?_bdIn(s.bdL*12):0)||_bdHalf(parseInt(s.w)||1920);   /* 16kx-r2: a round-1 show's decimal feet, to the nearest inch */
    if(!(s.bdHin>0)) s.bdHin=(s.bdH>0?_bdIn(s.bdH*12):0)||_bdHalf(parseInt(s.h)||1080);
    delete s.bdL; delete s.bdH;
    if(s.bg||_bdHasAny(s.id)) _bdStrip(s);
    _bdResize(s);
  });
}
function _bdSyncPx(){
  if(!_bdStale()) return;
  var pre=(typeof _snapshot==='function')?_snapshot():null;
  if(typeof _lbNotAChange==='function') _lbNotAChange(_bdSyncNow,function(){ return [screens,presets]; },function(v){ screens=v[0]; presets=v[1]; });
  else _bdSyncNow();
  if(pre&&typeof _ioAdvNetRebase==='function') _ioAdvNetRebase(pre);   /* the open gesture (a PPI typed in Help) records no undo step for it */
}
function _bdIn(v){ var n=+v; if(!isFinite(n)||n<=0) return null; return Math.min(_BD_MAX_IN,Math.max(_BD_MIN_IN,Math.round(n))); }
function _bdLi(s){ if(!s) return 0; if(s.bdLin>0) return s.bdLin; if(s.bdL>0) return _bdIn(s.bdL*12)||0; return 0; }
function _bdHi(s){ if(!s) return 0; if(s.bdHin>0) return s.bdHin; if(s.bdH>0) return _bdIn(s.bdH*12)||0; return 0; }
function _bdHalf(px){ var ft=(+px||0)/_pxPerFoot(); return Math.min(_BD_MAX_IN,Math.max(6,Math.round(ft*2)*6)); }
function _bdFtIn(inch){ var n=Math.max(0,Math.round(+inch||0)), f=Math.floor(n/12), i=n%12; return f+"'"+(i?' '+i+'"':''); }
function _bdParse(t){
  var x=String(t==null?'':t).trim().toLowerCase(); if(!x) return null;
  x=x.replace(/[‘’‚‛′´`]/g,"'").replace(/[“”„‟″]/g,'"').replace(/''/g,'"');
  x=x.replace(/\s*(feet|foot|ft)\.?/g,"'").replace(/\s*(inches|inch|in)\.?/g,'"').replace(/\s+/g,' ').trim();
  var N='(\\d+(?:\\.\\d*)?|\\.\\d+)', FR='(?: (\\d+)/(\\d+))?';
  var num=function(v){ return v==null||v===''?0:parseFloat(v); };
  var frac=function(a,b){ a=parseFloat(a); b=parseFloat(b); return (a>=0&&b>0)?a/b:0; };
  var m, ft=null, inch=0, two=0;
  if((m=new RegExp('^'+N+" ?' ?-? ?"+N+FR+' ?"?$').exec(x))){ ft=num(m[1]); inch=num(m[2])+frac(m[3],m[4]); two=1; }
  else if((m=new RegExp('^'+N+" ?'$").exec(x))){ ft=num(m[1]); }
  else if((m=new RegExp('^'+N+FR+' ?"$').exec(x))){ ft=0; inch=num(m[1])+frac(m[2],m[3]); }
  else if((m=new RegExp('^(\\d+)/(\\d+) ?"$').exec(x))){ ft=0; inch=frac(m[1],m[2]); }
  else if((m=new RegExp('^'+N+' ?[ -] ?'+N+FR+'$').exec(x))){ ft=num(m[1]); inch=num(m[2])+frac(m[3],m[4]); two=1; }
  else if((m=new RegExp('^'+N+'$').exec(x))){ ft=num(m[1]); }
  if(ft===null||!isFinite(ft)||!isFinite(inch)) return null;
  if((two&&inch>=12)||/(^|\s)-\d/.test(x)) return null;   /* 16kx-r2fix: 12' 13" and 12 -3 are refused, not read as 13' 1" / 12' 3" */
  var n=Math.round(ft*12+inch); if(!(n>=_BD_MIN_IN&&n<=_BD_MAX_IN)) return null;   /* 16kx-r2fix: under 3" or over 500' is refused, not raised / cut to fit */
  return n;
}
/* the I/O Patch Type menu (desktop and phone): the name, the Type, the content, Wire and the I/O Patch in ONE step */
function _bdConvert(s){
  if(!s||_bdIs(s)) return;
  var was=String(s.name||''), nm=_bdAutoName(was,_bdTaken(s.id)), pre=_bdSrcParts();
  if(nm!==was) s.name=nm;
  _bdMake(s,null);
  _bdConverted(s,[was,nm],pre);
}
/* what a conversion does besides the Type: a preset's own name for it goes (it reads its name everywhere), and it leaves
   Wire and the I/O Patch (names: what it was called before and now, to find its I/O Patch rows) */
function _bdConverted(s,names,pre){
  (Array.isArray(presets)?presets:[]).forEach(function(p){ if(p&&p.screenName&&Object.prototype.hasOwnProperty.call(p.screenName,s.id)) delete p.screenName[s.id]; });
  _bdDropAdv(s,names,pre);
}
/* the SOURCES part of the two "built from Simple" notes, before and after the conversion: taking its content away can
   change the source list's order (it follows first use) or drop a source only it used; that is the conversion too */
function _bdSrcParts(){
  var o={w:null,i:null};
  try{ if(typeof _wireBuildAllSourceNames==='function') o.w=JSON.stringify(_wireBuildAllSourceNames()); }catch(e){}
  try{ if(typeof _ioSimpleFingerprint==='function') o.i=JSON.stringify(JSON.parse(_ioSimpleFingerprint())[0]); }catch(e){}
  return o;
}
function _bdDropAdv(s,names,pre){
  if(!s) return; var sid=s.id, low={}, patchGone=[], post=_bdSrcParts(); pre=pre||{};
  (names||[]).concat([s.name]).forEach(function(n){ n=String(n||'').trim().toLowerCase(); if(n) low[n]=1; });
  var own={}, seedAt=_bdSeedAt(s); Object.keys(low).forEach(function(n){ own[n]=_bdOwnRank(s,n); });   /* 16kx-r2fix: its place among items of its name */
  /* the I/O Patch Advanced pages: the rows copied from the show for it (page 1, and the pages copied from a page) */
  if(typeof ioAdvanced==='object'&&ioAdvanced&&Array.isArray(ioAdvanced.pages)){
    ioAdvanced.pages.forEach(function(pg,pi){
      if(!pg||!Array.isArray(pg.dests)) return; var rows=pg.dests, gone={}, any=false, mine=_bdIoMine(pg,pi,own,gone);   /* 16kx-r2fix: only ITS OWN rows */
      for(var i=rows.length-1;i>=0;i--){
        var r=rows[i], nm=String((r&&r.name)||'').trim().toLowerCase();
        if(!r||!nm||!low[nm]||mine.indexOf(r)<0) continue;   /* 16kx-r2fix */
        if(!(r.fromShow===true||(pi===0&&r.fromShow===undefined))) continue;   /* a row typed on another page is that page's own */
        _ioBkForget(rows,r.id); rows.forEach(function(x){ if(x&&x.autoB===r.id) delete x.autoB; });   /* 16lp-backups */
        rows.splice(i,1); any=true;   /* 16kx-r2fix */
      }
      if(any){ if(!rows.length) rows.push(_ioAdvBlank('dst')); patchGone.push({uid:pg.uid||'',id:pg.id,names:gone}); }
    });
    var ip=ioAdvanced.pages[0];
    if(ip){ if(ip.seed) ip.seed=_bdSeedDropIo(ip.seed,low,pre.i,post.i,seedAt); if(ip.seedAsked) ip.seedAsked=_bdSeedDropIo(ip.seedAsked,low,pre.i,post.i,seedAt); }
  }
  /* Wire Advanced, every page: its tiles, their cables, the output rows that fed them */
  if(typeof wireAdvanced==='object'&&wireAdvanced&&typeof _wireAdvEachPage==='function'){
    _wireAdvEachPage(function(pg){ _bdDropWirePage(pg,sid,patchGone); });
    _bdParkedFollows();   /* 16kx-r2fix */
    var wp=Array.isArray(wireAdvanced._pages)?wireAdvanced._pages[0]:null;
    if(wp){ if(wp.seed) wp.seed=_bdSeedDropWire(wp.seed,sid,pre.w,post.w); if(wp.seedAsked) wp.seedAsked=_bdSeedDropWire(wp.seedAsked,sid,pre.w,post.w); }
    if(Array.isArray(wireAdvanced.routers)&&typeof _wireAdvSyncRouterCells==='function'){ try{ _wireAdvSyncRouterCells(); }catch(e){} }
  }
}
/* ══ 16kx-r3 (Omar 2026-09-27 ~23:05, his six answers on the BACKDROP; his photo: LED 1 | BACKDROP | LED 2, DSM 1 / DSM 2 below)
   "backdrops should not show up anywhere else besides video preset it a visual understanding of a set piece with in a design
   for a live production … so it does not need to populate in I/O Patch or Wire since it only a set piece for visual reference."
   (J) A backdrop exists ONLY in the Video Presets: the canvas and every preset, its Destination Properties, Quick Setup / Edit
       Show Info (where it is switched), the phone's presets and the Look Book's preset pages. It is in no I/O or Wire list and
       in no destination, port or output count (the bottom bar's DESTINATIONS, the Look Book's cover and breakdown header, the
       Advanced header, the phone's Dest cell, Quick Setup's summary, the connectors in use, the I/O pre-export check).
   (K) NO NUMBER ("no number count drops by one"): every destination is numbered WITHOUT the backdrops (_bdNo) everywhere, so
       one screen has one number in the whole show: LEFT LED | BACKDROP | RIGHT LED reads D1 / D2 (the Advanced crumbs and
       list, the Look Book's breakdown, layer strip and I/O page, the I/O Patch cards, the I/O Excel, Remove Destination, the
       phone's layer rows and I/O cards, Quick Setup's rows, the default name of a new screen). Where a Video Presets list
       shows the backdrop it reads BACKDROP with no number. Names are data and never change.
   (L) NO OUTPUT ("no output backdrop is just for video presets visual"): besides its tiles and cables, a converter (or any
       in-line device) whose every cable out went to the backdrop goes, with its cables, and what fed it is freed exactly as a
       direct feed is (the show's own switcher loses the row; a router / switcher you added keeps its size, the port reads
       "—"). A device that also feeds something else stays; only its cable to the backdrop goes. Same undo step.
   (M) OLD RESOLUTION BACK ("old resolution back"): a screen that becomes a backdrop remembers the resolution it had (bdWasW /
       bdWasH, on the destination, so the file, the draft and Undo carry it) and gets it back as a screen again; one made as a
       backdrop (Quick Setup's new rows) takes its feet at the px per foot, as before.
   (N) ⌘D (duplicateScreen, the only copy path) on a backdrop names the copy with the next free BACKDROP name ("backdrop 2").
   (O) THE QUESTION ("Turn into a backdrop?") always asks, also with no content, and says plainly what happens. Quick Setup /
       Edit Show Info keep 16kx's behaviour (the switch applies on Build My Show / Update Show, asking there when it has
       content), with the same plain words. ══ */
function _bdNo(s){   /* (K) its destination number: its place among the screens that are not backdrops; 0 for a backdrop */
  if(!s||_bdIs(s)||typeof screens==='undefined'||!Array.isArray(screens)) return 0;
  if(typeof _lbnOutMap==='function'&&!_lbnOff()){ var _m=_lbnOutMap('dst');   /* 16lc-vpcards-fix4 (H1): off, the count below as in the v0.8.2 candidate */ if(_m.has(s.id)) return _m.get(s.id); }   /* 16lc-vpcards-fix (E2): the number the show keeps, or the lowest free one */
  var k=0; for(var i=0;i<screens.length;i++){ var x=screens[i]; if(!x||_bdIs(x)) continue; k++; if(x===s||x.id===s.id) return k; }
  return 0;
}
function _kzOutLists(){
  return { scr:(typeof screens!=='undefined'&&Array.isArray(screens))?screens:[], aux:(typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[],
    io:(typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests:[], mv:(typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[] };
}
/* (F) the only screen left (every other destination is a backdrop, or there is none) */
function _kzLastScreen(s){ return !!s&&!_bdIs(s)&&_kzOutLists().scr.filter(function(o){ return o&&!_bdIs(o); }).length<=1; }
/* ── (L1) the last screen is never deleted ── */
function _kzScreenOf(sid){ var a=_kzOutLists().scr; for(var i=0;i<a.length;i++){ if(a[i]&&a[i].id===sid) return a[i]; } return null; }
function _kzDelRefused(s){   /* true = refused, the alert is up: s is the only screen left (_kzLastScreen, 16kz-answers (F)) */
  if(!_kzLastScreen(s)) return false;
  lbSay('tell the user',{variant:'warning',title:'Cannot delete it',message:_KZ_ONE_SCREEN+'. '+(s.name?'"'+s.name+'" is':'This is')+' the only screen left: add another screen, or turn a backdrop back into a screen, first.'});
  return true;
}

// ── DSM helpers ───────────────────────────────────────────────────────────────
function addDSM(){
  const newDsm={id:uid(),name:_kzAuxName(),w:1920,h:1080};   /* 16kz-answers (D): its number, or the next free one */
  dsms.push(newDsm);
  // 2026-05-21: default ON across all presets so the new AUX is
  // immediately visible / usable. Per-preset toggle still works to
  // turn it off in specific presets (click the AUX button in the
  // toolbar). Was off-by-default before — user always had to click
  // once just to "activate" what they'd just added.
  if(Array.isArray(presets)){
    presets.forEach(p=>{
      if(!p.dsmOn) p.dsmOn={};
      p.dsmOn[newDsm.id]=true;
    });
  }
  scheduleRender();
}

// 2026-09-08 (16ec): "Remove from Preset" = hide this destination in THIS
// preset only. p.hiddenScreens[sid] is the flag; these helpers read/restore it.
// Serialized free (rides the preset object in getProjectState).
function _screenHidden(p,sid){ return !!(p && p.hiddenScreens && p.hiddenScreens[sid]); }
function _unhideScreen(pid,sid){
  const pr=presets.find(x=>x.id===pid); if(!pr||!pr.hiddenScreens) return;
  const _ovlT=_ovlBegin();   /* no-overlap guard: its old slot may be taken */
  if(typeof pushUndo==='function') pushUndo();
  delete pr.hiddenScreens[sid];
  if(Object.keys(pr.hiddenScreens).length===0) delete pr.hiddenScreens;
  lbSay('destinations moved',_ovlT);
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw the table now');
  scheduleRender();
}

// Called from DSM panel content list clicks



/* 16ln-anysize (the full test's 7, Omar 2026-10-17: "user can do w.e they like the warning should go up for an engineer to approve said
   resolution since it probably not a common resolution", "Any size, warning up"): a corner drag already made a destination up to
   7680 x 7680 (Simple and Advanced), while Destination Properties, Add Destination and the arrow keys stopped the height at 4320. Each
   now takes 67 to 7680 px both ways. Above DCI 4K the red pill asks for the engineer's approval (checkRes), as before. The phone keeps
   4320 (frozen). */
function _lbMaxH(){ return 7680; }
function updateScreenSize(sid,dim,val){
  if(_bdIsId(sid)) return;   /* 16kx-backdrop: sized in feet (Destination Properties) */
  const s=screens.find(x=>x.id===sid);
  if(!s)return;
  const n=parseInt(val);
  const minV=67, maxV=dim==='w'?7680:_lbMaxH();   /* 16ln-anysize */
  if(isNaN(n)||n<minV||n>maxV) return;

  if(n!==parseInt(s[dim])) sizesChange(function(){ s[dim]=n; }); else s[dim]=n;

  scheduleRender();
}

// ── Screen-level setter (2026-06-22, Phase 4): encapsulate s.approved so the
// bandwidth-override write goes through one place AND records an undo entry. ──
function setScreenApproved(sid, val){
  const s=screens.find(x=>x.id===sid); if(!s||s.approved===val) return;
  pushUndo();
  s.approved=val;
  if(val) s.approvedRes=_resWH(s); else delete s.approvedRes;   /* 16lq-approval */
}
function _resizeSelDest(dw, dh){
  if(!sel || !sel.sid) return;
  const s = screens.find(x => x.id === sel.sid);
  if(!s) return;
  /* 16kq (Omar): the arrow-key resize stays (accessibility, 2026-06-01: the keyboard twin of the corner drag), but it
     wrote the size directly, so one press made the destination 1 px wider ON TOP of its right-hand neighbour (a 1 px
     blend). It now goes through updateScreenSize, the routine Destination Properties uses: a wider destination pushes
     the ones to its right along, in every preset, so a resize can never park it on another destination. The overlap
     guard covers the two-row case. A burst of presses is one undo step. */
  const _now = Date.now(); if(_now - _kbdResizeAt > 700) pushUndo(); _kbdResizeAt = _now;
  const _ovlT = (typeof _ovlBegin === 'function') ? _ovlBegin() : null;
  if(dw) updateScreenSize(s.id, 'w', parseInt(s.w) + dw);
  if(dh) updateScreenSize(s.id, 'h', parseInt(s.h) + dh);
  if(_ovlT) lbSay('destinations moved',_ovlT);
  scheduleRender();
  if(typeof fsPresetId !== 'undefined' && fsPresetId ) lbSay('draw Advanced now');
}

// ---- Export ----

function deleteScreen(sid){
  if(screens.length<=1){lbSay('tell the user',{variant:'warning',title:'Cannot remove',message:'At least one destination is required.'});return;}
  if(_kzDelRefused(_kzScreenOf(sid))) return;   /* 16kz-refresh (L1): the last screen is never deleted (the Video Presets table, Destination Properties, the phone) */
  pushUndo();
  screens=screens.filter(s=>s.id!==sid);
  presets.forEach(p=>{
    delete p.layers[sid];
    delete p.active[sid];
    if(p.colors) delete p.colors[sid];
    if(p.bgs) delete p.bgs[sid];
    if(p.opacities) delete p.opacities[sid];
    if(p.screenName) delete p.screenName[sid];
    if(p.bgNames) delete p.bgNames[sid];
    if(p.layerSizes) delete p.layerSizes[sid];
    if(p.crops) delete p.crops[sid];
    if(p.layerFx) delete p.layerFx[sid];
    if(p.aoi) delete p.aoi[sid]; if(p.edidNotes) delete p.edidNotes[sid];
    if(p.showMode) delete p.showMode[sid];
    if(p.rotations) delete p.rotations[sid];
    // Wipe all positions and rebuild so remaining screens repack left-to-right
    p.positions={};
    repackPositions(p.id);
  });
  if(sel&&sel.sid===sid) sel=null;
  scheduleRender();
}

/* a destination gets another place in the order (its row dragged in the table): one Undo step, every preset a clean strip in the new order */
function destToPlace(from,to){
  pushUndo(); const [moved]=screens.splice(from,1); screens.splice(Math.max(0,Math.min(screens.length,to)),0,moved); presets.forEach(function(p){ repackPositions(p.id); });
}
/* a show has at least one multiviewer: MV 1, as a new show, an opened one without any and the launch get it */
function _mvFirstRec(){ return {id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor',mvPic:_mvPicRandom()}; }
function mvFirst(){ if(Array.isArray(multiviewers)&&multiviewers.length===0) multiviewers.push(_mvFirstRec()); }
/* E. Reduced aspect ratio (16:9, 32:9 ...). 8:5 also reads 16:10; an unfamiliar ratio also reads as n.nn:1. */
function _destAspect(w,h){
  w=parseInt(w)||0; h=parseInt(h)||0; if(w<=0||h<=0) return '';
  let a=w,b=h; while(b){ const t=b; b=a%b; a=t; }
  const rw=w/a, rh=h/a;
  if(rw===8&&rh===5) return '8:5 (16:10)';
  if(rw>64||rh>64) return (w/h).toFixed(2)+':1 ('+rw+':'+rh+')';
  return rw+':'+rh;
}
function _spWrite(pid,sid,key,v){
  const s=screens.find(x=>x.id===sid), p=presets.find(x=>x.id===pid); if(!s||!p||v===null||v===undefined) return;
  if(key==='size'){   /* through updateScreenSize so neighbours reflow and layers re-clamp (the old paste wrote W / H raw) */
    if(parseInt(v.w)!==parseInt(s.w)) updateScreenSize(sid,'w',v.w);
    if(parseInt(v.h)!==parseInt(s.h)) updateScreenSize(sid,'h',v.h);
  } else if(key==='pos'){
    initStripPositions(pid);
    setPosition(p,sid,Math.max(0,parseInt(v.x)||0),Math.max(0,parseInt(v.y)||0));
  } else if(key==='rot'){
    lbSay('turn a destination',pid,sid,v);
  }
}
function _bgsScr(sid){ return (typeof screens!=='undefined'&&Array.isArray(screens))?screens.find(function(x){ return x&&x.id===sid; }):null; }
function _sysResolveDsmType(d){
  if(!d) return 'AUX';
  const name=(d.name||'').trim();
  if(/^DSM/i.test(name)) return 'DSM';
  if(/^AUX/i.test(name)) return 'AUX';
  if(typeof getDSMType==='function'&&presets&&presets.length){
    return getDSMType(presets[0].id,d.id)||'AUX';
  }
  if(typeof _dsmLabel!=='undefined'&&_dsmLabel) return _dsmLabel;
  return 'AUX';
}
function _sysSetMeta(kind,id,field,value){   /* unsaved-16kr2: a destination, AUX or multiviewer renamed in I/O Patch Simple carries what follows from the rename */
  if(_lbfWcK(kind)){ if(_lbfWcSet(kind,id,field,value)) _lbfWcAfter(); return; }   /* 16lc-vpfinish (D4): a Wire > Advanced hand-made card (its own data) */
  const _list=(field==='name')?(kind==='dest'?screens:(kind==='aux'?dsms:(kind==='mv'?multiviewers:null))):null;
  const _o=Array.isArray(_list)?_list.find(function(x){ return x&&x.id===id; }):null; const _was=_o?_o.name:null;
  _sysSetMetaNow(kind,id,field,value);
  if(_o&&_was!==_o.name) _lbRenamedDest(_was,_o.name,kind);   /* three-fixes fix: an mv rename touches page-1 mvs only */
  if(_o&&_was!==_o.name&&(kind==='dest'||kind==='aux')) _lbxOwnNamesGo(kind,id);   /* 16lc-vpaux (C1): renamed in every preset, the names presets had for it go (the phone keeps its ways: frozen) */
}
function _sysSetMetaNow(kind,id,field,value){
  if(field==='customType'&&value) _sysRememberType(/src/.test(kind),value);   // 16is
  if(kind==='src'){
    /* id is the source name. source-notes (decision 30): a source row edits the source's OWN note. The old rule
       wrote a background source's note onto every destination it was the BG of (LOGO rewrote all three LED
       walls); a destination's note is edited on its own row. */
    const patch={};
    patch[field]=value;
    _sysSetSourceMeta(id,patch);
  } else if(kind==='dest'){
    const s=screens.find(x=>x.id===id);
    if(!s) return;
    if(field==='resolution'){
      const parts=String(value||'').split('x').map(n=>parseInt(n)||0);
      if(parts[0]&&parts[1]){
        const _ovlT=_ovlBegin();   /* no-overlap guard */
        destSize(s,parts[0],parts[1]);
        lbSay('destinations moved',_ovlT);
      }
    } else {
      s[field]=value;
    }
    _isDirty=true; lbSay('show whether it is saved');
    if(field==='resolution'){ scheduleRender(); lbSay('draw the table now'); }
  } else if(kind==='aux'){
    const d=dsms.find(x=>x.id===id);
    if(!d) return;
    if(field==='resolution'){
      const parts=String(value||'').split('x').map(n=>parseInt(n)||0);
      if(parts[0]&&parts[1]){ if((parts[0]!==parseInt(d.w,10)||parts[1]!==parseInt(d.h,10))&&_auxSizeRefused(parts[0],parts[1])) return; d.w=parts[0];d.h=parts[1];}   /* 16lq-auxsize */
    } else {
      d[field]=value;
    }
    _isDirty=true; lbSay('show whether it is saved');
    if(field==='resolution'){ scheduleRender(); lbSay('draw the table now'); }
  } else if(kind==='mv'){
    const m=multiviewers.find(x=>x.id===id);
    if(!m) return;
    m[field]=value;
    _isDirty=true; lbSay('show whether it is saved');
    if(field==='resolution'){ scheduleRender(); lbSay('draw the table now'); }
  } else if(kind==='iodest'){
    // I/O-Patch-only destination (lives in ioDests[], never on canvas).
    const d=(typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests.find(x=>x.id===id):null;
    if(!d) return;
    if(field==='resolution'){ const parts=String(value||'').split('x').map(n=>parseInt(n)||0); if(parts[0]&&parts[1]){ if(d.aux&&(parts[0]!==parseInt(d.w,10)||parts[1]!==parseInt(d.h,10))&&_auxSizeRefused(parts[0],parts[1])) return; d.w=parts[0];d.h=parts[1];} }   /* 16lq-auxsize */
    else { d[field]=value; }
    if(field!=='name') _ioAdvFollowTwinDest(d,[field]);   /* excel-tab-fix (16kt): page 1's row takes the same value, same edit */
    _isDirty=true; lbSay('show whether it is saved');
  } else if(kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv'){
    // 16hm: standalone Advanced I/O row (ioAdvanced.pages[n].sources / .dests)
    const r=_ioAdvRow(kind,id); if(!r) return;
    if(field==='name'&&(r.fromShow!==undefined||r.gone!==undefined)&&String(value||'').trim()!==String(r.name||'').trim()){ delete r.fromShow; delete r.gone; }   /* ghost-rows (16kt): renamed by hand, the user's row from here on */
    r[field]=value;
    if(field==='type'||field==='deviceType'||field==='customType'||field==='notes'||field==='refresh') _ioP1ToShow(r,[field]);   /* 16kz-refresh (R4): the refresh rate too */   /* 16ky-r3 (F): page 1's Type / note of a show item is that item's own, same edit */
    if(field!=='name'&&(kind==='adv-dst'||kind==='adv-mv')&&_ioAdvTwinOf(r)) _ioAdvTwinWrite(function(){ _ioAdvTwinFollowRow(r,field); });   /* excel-tab-fix (16kt): the twin takes it with the edit; the draw would only catch up on its next pass */
    _isDirty=true; lbSay('show whether it is saved');
    if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  }
  if(field==='connectorType') _ipGive(kind,id);   /* 16la-ip (P): set to NDI / ST-2110 / Dante / Ethernet, the row's note gets the next free address, same edit */
}
function _mvPicNo(m){ const n=Number(m&&m.mvPic); return (Number.isInteger(n)&&n>=1&&n<=4)?n:0; }   /* 0 = no choice stored */
function _mvPicRandom(){ return 1+Math.min(3,Math.floor(Math.random()*4)); }   /* no const read here: it may run before the table above is made */
function _mvPicFill(list){   /* every multiviewer without a choice gets one at random; returns how many */
  const a=Array.isArray(list)?list:((typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]); let n=0;
  a.forEach(function(m){ if(m&&typeof m==='object'&&!_mvPicNo(m)){ m.mvPic=_mvPicRandom(); n++; } });
  return n;
}
function _mvPicCycle(id){
  const m=((typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]).find(function(x){ return x&&String(x.id)===String(id); }); if(!m) return;
  const next=((_mvPicNo(m)||1)%4)+1;
  _sysWithUndo(function(){ _sysSetMeta('mv',m.id,'mvPic',next); });   /* one undo step, Save lit (the card edit's own setter) */
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw the I/O Patch now');   /* the grid's redraw gives the focus back to the same picture */
}
/* every screens[] entry the grid shows: the ONE place a kind of destination is left out of the grid. Rebase note (16kx):
   a Backdrop is not in the I/O Patch there (_bdIs), so it is left out here too once that build is under this one; on a
   page without _bdIs every destination shows. */
function _iogDests(){ return (typeof screens!=='undefined'&&Array.isArray(screens))?_lbnSortOut('dst',screens.filter(function(s){ return !!s&&!(typeof _bdIs==='function'&&_bdIs(s))&&!_outIoOff(s); })):[]; }   /* 16lo-delwin: not one off the patch */   /* 16lc-vpcards-fix (E2): in D number order */
/* 16lc-vpcards: one item, one Undo step (Add Source, its own; Add Destination and Add AUX, wrapped; Add MV, its own) */
function _iogAddItem(sec){
  if(sec==='src') _sysAddSource();
  else if(sec==='dst') _sysWithUndo(function(){ if(!_sysScope) _sysScope={src:'global',dst:'global'}; const was=_sysScope.dst; _sysScope.dst='global'; try{ _sysAddDestination(); } finally{ _sysScope.dst=was; } });
  else if(sec==='aux') _sysWithUndo(function(){ _sysAddAUX(); });
  else if(sec==='mv') _sysAddMV();
  lbSay('draw Wire if it is open');
}
function _outIoOff(o){ return !!o&&!!o.ioOff; }                               /* a destination / AUX taken off it */
function _lbDelOut(kind,id){ const L=(kind==='dest')?screens:dsms; return (Array.isArray(L)?L:[]).find(function(x){ return x&&x.id===id; })||null; }
function _lbDelItem(kind,id){
  if(kind==='src'){
    const order=_srcNameOrderRaw(), i=order.indexOf(id); if(!id) return null;
    return { name:id, num:i>=0?('S'+(i+1)):'', next:(i>=0&&order[i+1])?order[i+1]:'', word:'source', words:'source' };
  }
  const o=_lbDelOut(kind,id); if(!o) return null;
  if(kind==='dest'){
    const L=screens.filter(function(x){ return x&&!_bdIs(x); }), i=L.indexOf(o);
    return { name:o.name||'(unnamed)', num:'D'+_bdNo(o), next:(i>=0&&L[i+1])?(L[i+1].name||''):'', word:'destination', words:'destination', last:_kzLastScreen(o), bd:_bdIs(o), off:_outIoOff(o) };   /* 16ls-vponly: bd, off */
  }
  const L=_lbnOutList('aux'), i=L.indexOf(o), w=(typeof _sysResolveDsmType==='function')?_sysResolveDsmType(o):'AUX';
  return { name:o.name||'(unnamed)', num:'A'+_lbnOutNo('aux',o), next:(i>=0&&L[i+1])?(L[i+1].name||''):'', word:w, words:'AUX / DSM', off:_outIoOff(o) };   /* 16ls-vponly: off */
}
function _lbDelDo(kind,id,t){
  if(!(t.vp||t.io||t.wire)) return;
  const it=_lbDelItem(kind,id); if(!it) return;
  if(kind==='dest'&&t.vp&&it.last) return;
  _sysWithUndo(function(){
    if(kind==='src'){
      const col=srcColour(id);
      if(t.vp&&t.io&&t.wire) _lbDelSrcAll(id);
      else { if(t.vp) _lbDelSrcVP(id,!t.io); if(t.io) _lbDelSrcIO(id); if(t.wire) _lbDelWire('src',id,false); _srcColourStays(id,col); }   /* 16mb-onecol: where it stays it keeps its colour */
    } else {
      if((t.vp&&t.io&&t.wire)||(t.vp&&it.bd)) _lbDelOutAll(kind,id);
      else if(t.vp) _lbsOutOffVP(kind,id,t);   /* 16ls-vponly */
      else { if(t.io) _lbDelOutIO(kind,id); if(t.wire) _lbDelWire(kind==='dest'?'dst':'dsm',id,false); }
    }
  });
  _isDirty=true; lbSay('show whether it is saved');
  if(sel&&kind==='dest'&&sel.sid===id) sel=null;
  if(typeof scheduleRender==='function') scheduleRender();
  lbSay('draw the table now');
  lbSay('draw the I/O Patch now');
  if(typeof fsPresetId!=='undefined'&&fsPresetId) lbSay('draw Advanced now');
  lbSay('draw Wire if it is open');
}
/* a destination / AUX off the I/O Patch: it keeps its number; its page-1 row goes */
function _lbDelOutIO(kind,id){ const o=_lbDelOut(kind,id); if(!o) return; o.ioOff=true; _ioAdvDropTwin('dest',o.name); }   /* page 1's destination / AUX rows ('dest': not a multiviewer's) */
/* a destination / AUX everywhere (Video Presets ticked) */
function _lbDelOutAll(kind,id){
  const o=_lbDelOut(kind,id); if(!o) return; const nm=o.name;
  if(kind==='dest'){ deleteScreen(id); if(_lbDelOut('dest',id)) return; }   /* deleteScreen first: its own step is the one this delete takes; refused = nothing more */
  else {
    dsms=dsms.filter(function(d){ return !(d&&d.id===id); });
    (Array.isArray(presets)?presets:[]).forEach(function(p){ ['dsmOn','dsmContent','dsmColor','dsmName','dsmType'].forEach(function(k){ if(p&&p[k]&&typeof p[k]==='object') delete p[k][id]; }); });
  }
  _ioAdvDropTwin('dest',nm);
  _lbDelWire(kind==='dest'?'dst':'dsm',id,true);
  if(typeof wireThumbnails==='object'&&wireThumbnails) delete wireThumbnails[(kind==='dest'?'dst:':'dsm:')+id];
}
/* a new destination from its window, at the end of the strip; the canvas is as wide as all of them. One Undo step */
function screenNew(o){
  pushUndo(); const s={id:uid(),name:o.name||'Destination',w:_lbDestDim(o.w,'w'),h:_lbDestDim(o.h,'h'),color:o.bg?'#1a1a1a':(o.color||'#1a1a1a')}; if(o.bg) s.bg=o.bg; screens.push(s);
  if(!presets.length) presets.push({id:uid(),code:'P01',name:'GLOBAL PRESET 00',layers:{},active:{}});
  presets.forEach(function(p){ initStripPositions(p.id); });
  setShowInfo('w',screens.reduce(function(a,x){ return a+parseInt(x.w); },0)); setShowInfo('h',screens.reduce(function(a,x){ return Math.max(a,parseInt(x.h)); },0));
}
function destNotesSet(sid,v){ const s=screens.find(function(x){ return x.id===sid; }); if(!s||String(s.notes==null?'':s.notes)===v) return false; pushUndo(); s.notes=v; return true; }
function dsmSizeSet(d,w,h){ d.w=w; d.h=h; }
/* an AUX / DSM leaves every preset; one Undo step */
function dsmGone(id){ pushUndo(); dsms=dsms.filter(function(d){ return d.id!==id; }); presets.forEach(function(p){ ['dsmOn','dsmContent','dsmColor','dsmName','dsmType'].forEach(function(k){ if(p[k]) delete p[k][id]; }); }); }
/* a backdrop's picture ('' = none) and its size in inches; one Undo step each. false = nothing to do */
function _bdImgSet(sid,url){ const s=screens.find(function(x){ return x.id===sid; }); if(!s||!_bdIs(s)||(!url&&!s.bdImg)) return false; const was=_snapshot(); if(url) s.bdImg=url; else delete s.bdImg; pushUndoFrom(was); return true; }
function _bdSizeSet(s,L,H){ const was=_snapshot(); s.bdLin=L; s.bdHin=H; delete s.bdL; delete s.bdH; _bdResize(s); pushUndoFrom(was); }
/* Reset on a card: what the card shows. An I/O-only output: its cable type (nothing when it has none) ... */
function _ioOutClear(id){ const d=ioDests.find(function(x){ return x.id===id; }); if(!d||!d.connectorType) return; pushUndo(); d.connectorType=''; _ioAdvFollowTwinDest(d,['connectorType']); _isDirty=true; lbSay('show whether it is saved'); }
/* ... a show item: a source its cable type and resolution, an output its cable type (its resolution is its size) */
function _ioItemClear(kind,id,info){
  if(kind==='src') _sysSetSourceMeta(id,{connectorType:'',resolution:''}); else if(info.entity&&(kind==='dest'||kind==='aux'||kind==='mv')) info.entity.connectorType='';
  _isDirty=true; lbSay('show whether it is saved');
}
/* every show keeps one multiviewer: MV 1 comes back when a draw finds none. Not an edit: a show opened clean stays clean */
function _mvOne(){ if(!Array.isArray(multiviewers)) multiviewers=[]; if(!multiviewers.length) _lbNotAChange(function(){ multiviewers.push({id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor · not on canvas',mvPic:_mvPicRandom()}); }); }
/* an I/O-only destination or AUX leaves the show, with its row on page 1 */
function _ioOutGone(id){
  pushUndo(); _ioAdvDropTwinDest(id); for(let i=ioDests.length-1;i>=0;i--) if(ioDests[i]&&ioDests[i].id===id) ioDests.splice(i,1);
  _isDirty=true; lbSay('show whether it is saved');
}
/* SPEC rule 10: a multiviewer's trash deletes it everywhere, no window (its page-1 row, its Wire tiles and cables on every page and
   on Simple), one Undo step */
function _lbMvDelete(id){
  const m=(Array.isArray(multiviewers)?multiviewers:[]).find(function(x){ return x&&x.id===id; }); if(!m) return;
  _sysWithUndo(function(){ _ioAdvDropTwin('mv',m.name); multiviewers=multiviewers.filter(function(x){ return !(x&&x.id===id); }); if(typeof _cmMvDropTiles==='function') _cmMvDropTiles(id); });
  _isDirty=true; lbSay('show whether it is saved');
  if(typeof scheduleRender==='function') scheduleRender();
  lbSay('draw the I/O Patch now'); lbSay('draw Wire if it is open');
}
function _lbMvPush(name){ multiviewers.push({id:uid(),name:name,connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor · not on canvas',mvPic:_mvPicRandom()}); }
function _lbhcIoOuts(aux){ return ((typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests:[]).filter(function(d){ return !!d&&!!d.aux===!!aux; }); }
function _lbhcIoOut(id,aux){ return _lbhcIoOuts(aux).find(function(d){ return d.id===id; })||null; }
/* Wire and the I/O Patch: the I/O-only source / destination / AUX, one Undo step */
function _lbhcMakeIo(kd){
  if(typeof pushUndo==='function') pushUndo();
  if(kd==='src'){
    if(typeof sources==='undefined'||!Array.isArray(sources)) sources=[];
    const n=_lbvNewName('src'); _srcBorn({ name:n, connectorType:'', resolution:'', notes:'', type:'PC', ioOnly:true, wireColor:_srcFirstColour(n) });   /* 16mb-onecol */
  } else {
    if(typeof ioDests==='undefined'||!Array.isArray(ioDests)) ioDests=[];
    const aux=(kd==='dsm'), o={ id:uid(), name:_lbvNewName(aux?'dsm':'dst'), connectorType:'', deviceType:'', customType:'', w:1920, h:1080, notes:'' };
    if(aux) o.aux=true;
    ioDests.push(o);
  }
  _isDirty=true; lbSay('show whether it is saved');
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw Wire now');
  lbSay('draw the I/O Patch now');
}
/* ══ end 16lp-wirecards ══ */
/* ══ 16lq (Round 2, the fixes; Omar 2026-10-17, backups/rounds/sources-names/OMAR_ANSWERS_2026-10-17.md). Desktop only (_lbcOn):
   the phone keeps its ways (frozen). ══ */
/* ── 16lq-approval (#1, "yes": a size change clears the engineer's approval): the approval remembers the size it was given at
   (approvedRes). A destination whose size changes loses it (the red pill comes back) in the same Undo step, so Undo brings both back.
   An older show's approved destination is approved at the size it opens with (before the baseline: no change, no Save light). ── */
function _resWH(s){ return (parseInt(s&&s.w,10)||0)+'x'+(parseInt(s&&s.h,10)||0); }
function _resApproved(s){ if(!s||!s.approved) return false;  return !s.approvedRes||s.approvedRes===_resWH(s); }
function _resApproveSweep(open){
  (Array.isArray(screens)?screens:[]).forEach(function(s){
    if(!s||!s.approved) return;
    if(!s.approvedRes){ if(open) s.approvedRes=_resWH(s); return; }
    if(s.approvedRes!==_resWH(s)){ s.approved=false; delete s.approvedRes; }
  });
}
function _auxSizeOk(w,h){ return ((parseInt(w,10)||0)<=_AUX_MAX_W&&(parseInt(h,10)||0)<=_AUX_MAX_H); }
function _auxSizeRefused(w,h){
  if(_auxSizeOk(w,h)) return false;
  lbSay('tell the user',{variant:'warning',title:'Too big for an AUX',message:'An AUX can be up to 3840 × 2160 (a 4K resolution). It keeps its size.'});
  return true;
}
/* ══ end 16lr ══ */
/* ══ 16ls (Omar 2026-10-18 evening, testing 16lq / 16lr; backups/rounds/r16ls-testfixes/OMAR_ANSWERS_2026-10-18.md). Desktop only
   (_lbcOn): the phone keeps its ways (frozen). ══ */
/* ── 16ls-vponly (Omar: "when i try to select just video preset everything highlights if am looking just for video preset thing its
   just going to be deleted in video preset."; "Off Video Presets only (Recommended)", replacing SPEC rule 8's "Video Presets =
   everywhere" of 2026-10-17): in the delete window Video Presets no longer ticks the I/O Patch and Wire for a destination or an AUX.
   Taken off Video Presets only it leaves the canvas and every preset and stays on the I/O Patch as an I/O-only destination / AUX,
   as a source does: an ioDests row with its own id, so its I/O card, its page-1 row, its Wire Advanced tiles and its tile on Wire's
   Simple drawing (vpOff) stay with it. Off the I/O Patch too, Wire keeps it as a hand-made card (same id: its Advanced tiles stay;
   the Simple drawing shows the show's outputs only). A backdrop lives in Video Presets alone: Video Presets still takes it out of
   the show, as before. One already off the I/O Patch (ioOff) stays in Wire alone, as a hand-made card; with Wire ticked too it
   leaves the show. ── */
function _lbsVpOff(aux){
  return ((typeof ioDests!=='undefined'&&Array.isArray(ioDests))?ioDests:[]).filter(function(d){ return !!d&&!!d.vpOff&&!!d.aux===!!aux; });
}
/* the destination / AUX off Video Presets (t: the window's ticks, t.vp on and not every page) */
function _lbsOutOffVP(kind,id,t){
  const o=_lbDelOut(kind,id); if(!o) return;
  const off=_outIoOff(o);
  if(off&&t.wire){ _lbDelOutAll(kind,id); return; }   /* off the I/O Patch already, now off Wire too: it leaves the show */
  const rec={ id:o.id, name:o.name||'', connectorType:o.connectorType||'', deviceType:o.deviceType||'', customType:o.customType||'', w:parseInt(o.w,10)||1920, h:parseInt(o.h,10)||1080, notes:o.notes||'' };
  ['refresh','type'].forEach(function(k){ if(o[k]!=null&&o[k]!=='') rec[k]=o[k]; });
  if(kind==='aux') rec.aux=true;
  if(kind==='dest'){ deleteScreen(id); if(_lbDelOut('dest',id)) return; }   /* deleteScreen first: its own step is the one this delete takes; refused (the only screen) = nothing more */
  else {
    dsms=dsms.filter(function(d){ return !(d&&d.id===id); });
    (Array.isArray(presets)?presets:[]).forEach(function(p){ ['dsmOn','dsmContent','dsmColor','dsmName','dsmType'].forEach(function(k){ if(p&&p[k]&&typeof p[k]==='object') delete p[k][id]; }); });
  }
  if(t.io||off){   /* off the I/O Patch too (or already): Wire keeps it as a hand-made card */
    _ioAdvDropTwin('dest',rec.name);
    _wireAdvHelpers();
    const card={ id:rec.id, name:rec.name, w:rec.w, h:rec.h };
    ['connectorType','deviceType','customType','notes'].forEach(function(k){ if(rec[k]) card[k]=rec[k]; });
    (kind==='dest'?wireAdvanced.customDests:wireAdvanced.customDsms).push(card);
  } else {
    rec.vpOff=true;
    if(typeof ioDests==='undefined'||!Array.isArray(ioDests)) ioDests=[];
    ioDests.push(rec);
    if(t.wire) _lbDelWire(kind==='dest'?'dst':'dsm',id,false);
  }
}
function _lbnOutList(k){
  if(k==='dst') return ((typeof screens!=='undefined'&&Array.isArray(screens))?screens:[]).filter(function(s){ return !!s&&!(typeof _bdIs==='function'&&_bdIs(s)); });
  return ((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]).filter(Boolean);
}
/* id -> D / A number */
function _lbnOutMap(k){
  const P=_lbnPins(k), list=_lbnOutList(k), out=new Map(), used=new Set();
  if(_lbnOff()){ list.forEach(function(o,i){ if(!out.has(o.id)) out.set(o.id,i+1); }); return out; }   /* 16lc-vpcards-fix4 (H1): its place in its list */
  list.forEach(function(o){ const p=Object.prototype.hasOwnProperty.call(P,o.id)?P[o.id]:0; if(p>0&&!used.has(p)&&!out.has(o.id)){ out.set(o.id,p); used.add(p); } });
  let n=1; list.forEach(function(o){ if(out.has(o.id)) return; while(used.has(n)) n++; out.set(o.id,n); used.add(n); });
  return out;
}
function _lbnOutNo(k,o){ if(_lbnOff()){ if(!o) return 0; if(k==='dst') return _bdNo(o); return _lbnOutList(k).indexOf(o)+1; }   /* 16lc-vpcards-fix4 (H1): as the v0.8.2 candidate counts it (a destination: _bdNo; an AUX / DSM: its place among the outputs) */ return (o&&_lbnOutMap(k).get(o.id))||0; }
/* a list of destinations (backdrops may be in it: they stay where they are among the others) or of AUX / DSM outputs in number order */
function _lbnSortOut(k,list){
  if(_lbnOff()||!Array.isArray(list)) return list;   /* 16lc-vpcards-fix4 (H1): the lists keep their order */
  const m=_lbnOutMap(k), pos=new Map(); list.forEach(function(o,i){ pos.set(o,i); });
  const keyOf=function(o){ return (o&&m.has(o.id))?m.get(o.id):null; };
  const nums=list.filter(function(o){ return keyOf(o)!==null; }).sort(function(a,b){ return (keyOf(a)-keyOf(b))||(pos.get(a)-pos.get(b)); });
  let j=0; return list.map(function(o){ return keyOf(o)!==null?nums[j++]:o; });
}
/* the number a NEW destination / AUX gets: the lowest one free */
function _lbnNextOut(k){ if(_lbnOff()) return (k==='dst')?(_bdNoBd(Array.isArray(screens)?screens:[]).length+1):(_lbnOutList(k).length+1);   /* 16lc-vpcards-fix4 (H1): the count + 1, as the v0.8.2 candidate */ const used=new Set(); _lbnOutMap(k).forEach(function(v){ used.add(v); }); let n=1; while(used.has(n)) n++; return n; }
/* A0 / M0 (the AUX / DSM and Multiviewers titles): every card of the section takes the pick through the setter its own
   card's pick uses (_sysSetMeta), so page 1, Wire and the exports get exactly what the same edit made card by card gives.
   _sysApplyToAll pushed the one undo step first and lights Save after. */
function _iogApplyOut(allKind,field,opt){
  const k=(allKind==='aux-all')?'aux':'mv', f=(field==='connector')?'connectorType':((field==='resolution')?'resolution':'');
  if(!f) return;
  const list=(k==='aux')?((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]):((typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]);
  const v=(opt&&opt.value!=null)?String(opt.value):'';
  if(k==='aux'&&f==='resolution'){ const _pr=v.split('x'); if(_auxSizeRefused(_pr[0],_pr[1])) return; }   /* 16lq-auxsize: one note for the whole row */
  list.filter(Boolean).slice().forEach(function(o){ _sysSetMeta(k,o.id,f,v); });
  if(k==='aux') _lbhcIoOuts(true).slice().forEach(function(o){ _sysSetMeta('iodest',o.id,f,v); });   /* 16lp-wirecards */
}
/* D0 (the Destinations title): every destination on the patch and every I/O-only one takes the pick. A backdrop never does (16kx-backdrop), nor one taken off the patch (16lo-delwin);
   the AUX / DSM outputs have A0 (16ky-r2b). _sysApplyToAll made the Undo step and lights Save after. */
function destsSetAll(field,opt){
  const shown=_bdNoBd(screens).filter(function(s){ return !_outIoOff(s); }), io=_lbhcIoOuts(false), all=shown.concat(io);
  if(field==='connector'){ all.forEach(function(o){ o.connectorType=opt.value; }); _ipGiveAll(shown.map(function(o){ return ['dest',o.id]; }).concat(io.map(function(o){ return ['iodest',o.id]; }))); }   /* 16la-ip (P): each row its own address */
  else if(field==='resolution'){
    const wh=String(opt.value||'').split('x').map(function(n){ return parseInt(n)||0; });
    if(wh[0]&&wh[1]){ sizesChange(function(){ all.forEach(function(o){ o.w=wh[0]; o.h=wh[1]; }); }); scheduleRender(); }   /* 16md-blendpct: a blend keeps its share; until then the strip was laid again and every blend was gone */
  }
  else if(field==='dst-type') all.forEach(function(o){ o.deviceType=opt.value; if(opt.value!=='Custom') o.customType=''; else if(opt.customName) o.customType=opt.customName; });
  if(Array.isArray(ioDests)) ioDests.forEach(function(o){ _ioAdvFollowTwinDest(o,field==='connector'?['connectorType']:field==='resolution'?['resolution']:['deviceType','customType']); });   /* excel-tab-fix (16kt): same edit on page 1 */
}
function _sysResClearOff(kind){ return /^(dest|aux|mv|iodest|dst-all|aux-all|mv-all|adv-dst|adv-mv|advdst-all|advaux-all|advmv-all|wcdst|wcaux)$/.test(String(kind||'')); }   /* 16lc-vpfinish (D4): a hand-made destination / AUX card's too */
function _ioAdvTwinRes(d){ const w=parseInt(d&&d.w,10)||0, h=parseInt(d&&d.h,10)||0; return (w&&h)?(w+'x'+h):''; }
function _sysAddDestination(){
  if(_sysScope && _sysScope.dst==='local'){
    // I/O-Patch-only destination: reference row, never on canvas / in presets.
    if(typeof ioDests==='undefined'||!Array.isArray(ioDests)) ioDests=[];
    ioDests.push({id:uid(),name:'I/O Dest '+(ioDests.length+1),connectorType:'',deviceType:'',customType:'',w:1920,h:1080,notes:''});
    _isDirty=true; lbSay('show whether it is saved');
    lbSay('draw the I/O Patch now');
    return;
  }
  if(typeof screens==='undefined') screens=[];
  const sname=_r4fNewDest();   /* 16kx-r3 (K); 16ky-r4fix (D1): its number, or the next free one */
  screens.push({id:uid(),name:sname,w:1920,h:1080,color:'#1a1a1a'});
  // Auto-position via existing logic
  if(typeof presets!=='undefined'&&Array.isArray(presets)){
    presets.forEach(p=>{
      if(typeof initStripPositions==='function') initStripPositions(p.id);
    });
  }
  _isDirty=true; lbSay('show whether it is saved');
  scheduleRender();
  lbSay('draw the table now');
  lbSay('draw the I/O Patch now');
}
function _sysAddAUX(){
  if(typeof dsms==='undefined') dsms=[];
  const n=dsms.length+1;
  const lbl=(typeof _dsmLabel!=='undefined'&&_dsmLabel)?_dsmLabel:'AUX';
  const _nd={id:uid(),name:_kzAuxName(),w:1920,h:1080}; dsms.push(_nd);   /* 16kz-answers (D) */
  if(Array.isArray(presets)) presets.forEach(function(p){ if(!p.dsmOn) p.dsmOn={}; p.dsmOn[_nd.id]=true; });   /* 16lc-vpcards (Omar 2026-10-06: "New AUX: ON in every preset"): as the band's + (addDSM, 2026-05-21) and the Video Presets > Advanced + Add AUX card; it was off in every preset */
  _isDirty=true; lbSay('show whether it is saved');
  scheduleRender();
  lbSay('draw the table now');
  lbSay('draw the I/O Patch now');
}

// ── Destination ↔ AUX type conversion ──────────────────────────────────
// Destructive: screens[] and dsms[] store different per-preset data.
// Confirm modal explains the data loss before committing.




// ── Row Reset / Delete actions ─────────────────────────────────────────
function _sysGetRowEntity(kind,id){
  if(kind==='src'){
    return {name:id, kindLabel:'Source'};
  }
  if(kind==='dest'){
    const s=(typeof screens!=='undefined'&&Array.isArray(screens))?screens.find(x=>x.id===id):null;
    return {entity:s, name:(s&&s.name)||'(unnamed)', kindLabel:'Destination'};
  }
  if(kind==='aux'){
    const d=(typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms.find(x=>x.id===id):null;
    const tlabel=(typeof _sysResolveDsmType==='function'&&d)?_sysResolveDsmType(d):'AUX';
    return {entity:d, name:(d&&d.name)||'(unnamed)', kindLabel:tlabel};
  }
  if(kind==='mv'){
    const m=(typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers.find(x=>x.id===id):null;
    return {entity:m, name:(m&&m.name)||'(unnamed)', kindLabel:'Multiviewer'};
  }
  return {name:id, kindLabel:''};
}
/* three-fixes fix (source-notes defect): Reset on a row whose connector / resolution / note are already empty changes nothing:
   no write (no sources[] entry is created either), no unsaved mark, no undo step. */
function _sysRowResetNeeded(kind,id,info){
  if(kind==='src'){ const m=_sysGetSourceMeta(id); return !!(m.connectorType||m.resolution); }   /* 16ky-r3 (G): only what the card shows */
  const o=info&&info.entity; return !!(o&&o.connectorType);
}

// ── Add Multiviewer ─────────────────────────────────────────────────
function _sysAddMV(){
  if(typeof multiviewers==='undefined'||!Array.isArray(multiviewers)) multiviewers=[];
  // Find next free "MV N" name
  let n=multiviewers.length+1;
  const existing=new Set(multiviewers.map(function(m){return m&&m.name;}).filter(Boolean));
  let nm='MV '+n;
  while(existing.has(nm)||_lbsSrcHas(nm)){n++;nm='MV '+n;}   /* 16ls-onename: never a source's name */
  if(lbSay('a new multiviewer takes a used name?',nm)) return;   /* 16lp-nameclash: the window adds it */
  if(typeof pushUndo==='function') pushUndo();
  multiviewers.push({id:uid(),name:nm,connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor · not on canvas',mvPic:_mvPicRandom()});
  _isDirty=true; lbSay('show whether it is saved');
  lbSay('draw the I/O Patch now');
}
function _cmOut(kind,id){   /* the show's destination (screen) or AUX / DSM of that id, else null */
  const list=(kind==='dsm'||kind==='aux')?((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]):((typeof screens!=='undefined'&&Array.isArray(screens))?screens:[]);
  return list.find(function(o){ return o&&String(o.id)===String(id); })||null;
}
function _cmShowColor(kind,refId){ const o=_cmOut(kind,refId); return (o&&!(kind==='dest'&&typeof _bdIs==='function'&&_bdIs(o)))?_wireNodeColor(kind==='dest'?'dest':'dsm',o.id):''; }
function _cmUploadColour(key,col){   /* a picture uploaded on a destination / AUX card: its dominant colour, in the upload's own undo step */
  const k=String(key||''), o=(k.indexOf('dst:')===0)?_cmOut('dest',k.slice(4)):((k.indexOf('dsm:')===0)?_cmOut('aux',k.slice(4)):null);
  if(o&&col) o.wireColor=col;
}
/* ══ 16la-colour-mv (R, Omar 2026-09-29: "we also need to add in Wire the MV icon so they can be dragged and used in wire, both
   simple and advance should be able to use it"; Wire Simple: "Only when dragged in"; the switcher output row: "this is fine").
   Wire's side panel (Simple and Advanced, not the phone) has a MULTIVIEWERS pane after AUX / DSM: one card per multiviewer, the
   I/O Patch card's parts (name, resolution, cable type, its picture of (N) on the RIGHT: a click, or Enter / Space on it, shows
   the next one, as on its I/O card: _cmMvCycle). A card is DRAGGED onto the drawing; nothing is placed by itself.
   ADVANCED: the tile is a destination tile of the page (wireAdvanced.dests, refId "mv:<id>"), so it is cabled, moved, deleted,
   saved, printed and undone like one (a second cable makes its backup input, as on a destination); at most ONE per page:
   dragging the card again MOVES that tile to the drop point (_cmMvAdvDrop). Its picture on the right, name / resolution /
   cable on the left, the input dot on its left edge. SIMPLE: wireSettings.mvSimple lists the multiviewers dragged in (their spot in wireLayout["mv:<id>"]); the show's
   switcher feeds each one from one more output row named after it (its OUT count goes up by one); nothing else moves (the
   columns and the switcher keep the places they had without them). Select it and press Delete to take it off (the row goes
   with it). A multiviewer deleted from the show takes its tiles and their cables off every page and off Simple, in the same
   undo step (_cmMvDropTiles). 16lb-simple: mvSimple still lists the multiviewers on Simple; each is a tile cabled to a router row like any other (see _slbState). ══ */
function _cmMvC(){ return '#ffe04a'; }   /* the multiviewer yellow (--n-yellow) */
function _cmMvList(){ return (typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers.filter(Boolean):[]; }
function _cmMvById(id){ return _cmMvList().find(function(m){ return String(m.id)===String(id); })||null; }

// Resolution helpers — destinations and DSMs store w/h, not a string.
function _wireScreenRes(s){ return (s && s.w && s.h) ? (s.w + 'x' + s.h) : ''; }
function _wireDsmRes(d)   { return (d && d.w && d.h) ? (d.w + 'x' + d.h) : ''; }


// 16fc (Omar): destination + AUX cards work like source cards \u2014 resolution and
// connector are editable here and write straight to screens[] / dsms[], the
// same fields the I/O Patch edits, so both views stay in step in real time.
// kind: 'dest' (screens) | 'aux' (dsms) \u2014 the I/O Patch kinds _sysSetMeta knows.
function _wireSetDestField(kind, id, field, value){
  if(field === 'resolution'){
    value = String(value || '').replace(/[×X]/g, 'x').replace(/\s+/g, '');
    if(!/^\d+x\d+$/.test(value)){ lbSay('draw Wire now'); return; }   // not a size \u2014 put the card back
  }
  if(typeof pushUndo === 'function') pushUndo();
  _sysSetMeta(kind, id, field, value);
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw the I/O Patch if it is open');
  lbSay('draw Wire now');
}
// ── 16hf: destination / AUX node colours — same treatment as the source cards (Omar). The pick lives on
// screens[].wireColor / dsms[].wireColor (saved with the project); the default is the lane colour of the
// scheme: Destinations orange, AUX/DSM amber. Used by the card thumb, the badge-free auto thumb and the
// diagram node (border / label), never by the wires themselves (those follow the source).
function _wireNodeColor(kind, id){
  const isDsm = (kind === 'dsm');
  const list = isDsm ? dsms : screens;
  const o = Array.isArray(list) ? list.find(x => x && String(x.id) === String(id)) : null;
  return (o && o.wireColor) || (isDsm ? '#f0c060' : '#ff8a3d');
}
function _wireSetNodeColor(kind, id, value){
  const list = (kind === 'dsm') ? dsms : screens;
  const o = Array.isArray(list) ? list.find(x => x && String(x.id) === String(id)) : null;
  if(!o) return;
  if(typeof pushUndo === 'function') pushUndo();
  o.wireColor = value;
  _isDirty = true; lbSay('show whether it is saved');
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireRandomizeNodeColor(kind, id){
  const cur = _wireNodeColor(kind, id);
  let next = _wireRandomPaletteColor();
  for(let t = 0; t < 6 && next === cur; t++) next = _wireRandomPaletteColor();
  _wireSetNodeColor(kind, id, next);
}

// ── Duplicate screen ─────────────────────────────────────────────────────────
function duplicateScreen(sid){
  pushUndo();
  const src=screens.find(s=>s.id===sid);
  if(!src)return;
  const newId=uid();
  const newS={...src,id:newId,name:_bdIs(src)?_bdAutoName('',_bdTaken(null)):src.name+' Copy'};   /* 16kx-r3 (N): a backdrop's copy is BACKDROP 2, BACKDROP 3 ... (Omar: "backdrop 2") */
  const idx=screens.findIndex(s=>s.id===sid);
  screens.splice(idx+1,0,newS);
  // Copy all per-preset data for this screen to the new one
  presets.forEach(p=>{
    const copy=k=>{if(p[k]&&p[k][sid]!==undefined){if(!p[k])p[k]={};p[k][newId]=JSON.parse(JSON.stringify(p[k][sid]));}}
    ;['layers','colors','bgs','bgNames','showMode','layerSizes','crops','aoi','opacities','layerFx'].forEach(copy); copy('layerMedia');   /* clip settings: fit, In / Out, speed, loop, level, look, fades */
    copy('bgBox');   /* 16li-bgsrc */
    copy('edidNotes');
    // Repack all positions from scratch so every screen gets a clean left-to-right strip slot
    p.positions={};
    repackPositions(p.id);
  });
  scheduleRender();
}
/* S2  Add Destination: the same limits as Destination Properties (67 to 7680 wide, 67 to 4320 high; 16ln-anysize: 7680 high on the desktop); 0, blank or a minus keeps the default */
function _lbDestDim(v,dim){
  var n=parseInt(v,10), def=(dim==='w')?1920:1080, max=(dim==='w')?7680:_lbMaxH();
  if(isNaN(n)||n<=0) return def;
  return Math.max(67,Math.min(max,n));
}
/* ══ 16mf-led (Omar 2026-12-22, the LED modifier: "this should create a mini visual LED that can be added to the AV Look Book"): a destination
   may carry a tile map, s.led = {px, py, cols, rows} (one tile's pixels across and down, how many tiles across and down), saved with the show
   like its size, an Undo step like any edit, never per preset. _ledOf reads it whole or not at all (a map with a 0 or a blank is no map);
   _ledFits says whether the tiles add up to the destination's size (then the tiles ARE its EDID; when they do not, the lit tiles are drawn
   as an AOI inside it, red edge and shade); _ledWords is the one line every place prints after the resolution ("26 × 7 tiles at 192 × 192
   each"); _ledOffWords says by how much the tiles miss. destLed writes it (nothing = the map comes off). The Engine only holds the data. ══ */
function _ledOf(s){
  var l=s&&s.led; if(!l||typeof l!=='object') return null;
  var px=parseInt(l.px,10)||0, py=parseInt(l.py,10)||0, c=parseInt(l.cols,10)||0, r=parseInt(l.rows,10)||0;
  if(!(px>0&&py>0&&c>0&&r>0)) return null;
  return {px:px,py:py,cols:c,rows:r,tw:px*c,th:py*r};
}
function _ledFits(s,l){ l=l||_ledOf(s); if(!l) return true; return l.tw===(parseInt(s.w,10)||0)&&l.th===(parseInt(s.h,10)||0); }
function _ledWords(l){ return l?(l.cols+' \u00d7 '+l.rows+' tiles at '+l.px+' \u00d7 '+l.py+' each'):''; }
function _ledOffWords(s,l){
  l=l||_ledOf(s); if(!l) return '';
  var w=parseInt(s.w,10)||0, h=parseInt(s.h,10)||0, p=[];
  if(l.tw!==w) p.push((l.tw<w?(w-l.tw)+' px short':(l.tw-w)+' px over')+' across');
  if(l.th!==h) p.push((l.th<h?(h-l.th)+' px short':(l.th-h)+' px over')+' down');
  return p.join(', ');
}
/* the write: led = {px,py,cols,rows}, whole numbers above 0, or nothing = the tile map comes off. true = the destination changed */
function destLed(s,led){
  if(!s) return false;
  var l=_ledOf({led:led}), was=_ledOf(s);
  if(!l&&!was){ if(s.led!==undefined) delete s.led; return false; }
  if(l&&was&&l.px===was.px&&l.py===was.py&&l.cols===was.cols&&l.rows===was.rows) return false;
  if(l) s.led={px:l.px,py:l.py,cols:l.cols,rows:l.rows}; else delete s.led;
  _isDirty=true; lbSay('show whether it is saved');
  return true;
}
