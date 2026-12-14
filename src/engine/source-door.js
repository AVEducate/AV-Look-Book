/* ═══ engine/source-door.js ═══ the one door to a source: the only code that looks in the lists a source is kept in ═══ */

/* A source is kept in up to three lists of the show: its I/O card (sources[]), its content entry (customLibrary[]: a typed name or a
   file) and, for a card made by hand in Wire, wireAdvanced.customSources[]. Its name, exactly as typed, is the key in all of them.
   Every other function asks here; src/layers.json lists the ones that still reach into the lists themselves, and that list may only get
   shorter. These three find the live entry (null when there is none), never write and keep nothing. */
function _srcIo(n){ return (typeof sources!=='undefined'&&Array.isArray(sources))?(sources.find(function(x){ return x&&x.name===n; })||null):null; }
function _srcLib(n){ return (typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?(customLibrary.find(function(x){ return x&&x.l===n; })||null):null; }
/* the lists themselves, to read through in the order they were made: typed names and files, the cards made by hand in Wire */
function _srcLibAll(){ return Array.isArray(customLibrary)?customLibrary:[]; }
function _srcWcAll(){ return (wireAdvanced&&Array.isArray(wireAdvanced.customSources))?wireAdvanced.customSources:[]; }
function _srcNamesAll(){ return (Array.isArray(sources)?sources.map(function(x){ return x&&x.name; }):[]).concat(_srcLibAll().map(function(x){ return x&&x.l; }),_srcWcAll().map(function(x){ return x&&x.name; })); }   /* every name that is taken */
function _srcIoAll(){ return sources; }   /* every I/O card, as one list: only to put it back as it was (_srcIoAllBack) */
function _srcIoAllBack(list){ sources=list; }
function _srcFiles(){ return (typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?customLibrary.filter(function(x){ return x&&x.kind&&x.l; }):[]; }   /* every picture / video file of the show */
function _srcWc(n){ return (typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?(wireAdvanced.customSources.find(function(x){ return x&&x.name===n; })||null):null; }

/* THE one function that reads a source: a fresh copy of what the show knows under this name. Reading writes nothing and makes no entry;
   writing into the answer changes nothing.
     colour, img       what the name is drawn with on a layer, a background and an AUX (a file: its cover)
     card              the colour of its I/O card, its Wire tile and its untyped cables; '' while nobody gave it one
     wireCard          the same on a card made by hand in Wire (a name can have both)
     connector, resolution, type, notes, ip   as on its card, '' when not set
     kind              'video' / 'image' for a file, '' for anything else
     io, lib, wire     in which of the three lists it has an entry
   colour and card are the two places a show keeps a source's colour in. srcColour(name), below, is the ONE colour it has (16mb-onecol). */
function srcGet(name){
  const io=name?_srcIo(name):null, lib=name?_srcLib(name):null, wc=name?_srcWc(name):null, at=io||wc||{}; let look=null;
  if(name&&(!lib||(!lib.kind&&_srcIsType(name)))&&contentColors&&contentColors[name]) look={c:contentColors[name]};     /* 1. what this SHOW gives a built-in type (16kt-colours), also when the library has an item of its name (16mb-onecol); any other library item owns its colour itself */
  if(!look&&lib&&lib.kind) look=lib;                                                                                       /* a file that has a quick pick's name shows its own cover (16ma-sealed) */
  if(!look){ const q=_LP_COMMON_CONTENT.find(function(c){ return c.label===name; }); if(q) look={c:q.color}; }            /* 2. a quick pick: LOGO, GFX A, GFX B, PBP A, PBP B, IMAG */
  if(!look) look=CONTENT.find(function(c){ return c.l===name; })||lib||_lbwCardCol(name)||{c:(io&&io.wireColor)||(name?_srcNameColour(name):'#636870')};   /* 3. a built-in type, 4. a typed name or a file, 5. its card, 6. the colour its name gives it */
  return { name:name, colour:look.c, img:look.img||'', kind:(lib&&lib.kind)||'', card:(io&&io.wireColor)||'', wireCard:(wc&&wc.wireColor)||'',
    connector:at.connectorType||'', resolution:at.resolution||'', type:at.type||'', notes:at.notes||'', ip:at.ip||'', io:!!io, lib:!!lib, wire:!!wc };
}
/* 16lw-cardcol (a user's report 2026-10-22: "All Layers will be grey when I choose a selfmade input" / "Even when i did choose the
   color, it still was grey"; Omar 2026-10-30: "Yes, follow the card"): a source made with + Add source is I/O-only and never a library
   item, so its layers fell to grey and nothing could colour them. Such a name (and a Wire hand-made source card's) is drawn in its
   card's colour, READ here on every draw (never written: _wireGetSourceColor writes), so the layer follows CABLE COLOR, the random
   button and a picture. Same shape as the grey answer ({c} only). Library items, built-in types, show colours and Custom Names are
   found before this and keep their own colour. Desktop only. */
function _lbwCardCol(label){
  if(!label) return null;
  const s=(typeof sources!=='undefined'&&Array.isArray(sources))?sources.find(function(x){ return x&&x.ioOnly&&x.name===label; }):null;
  if(s&&s.wireColor) return {c:s.wireColor};
  const w=(typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?wireAdvanced.customSources.find(function(x){ return x&&x.name===label; }):null;
  return (w&&w.wireColor)?{c:w.wireColor}:null;
}

/* ══ ONE COLOUR PER SOURCE (16mb-onecol; Omar 2026-12-13, testing 16lw: "when i added a layer to D5 which was logo and it was red, in I/O Patch
   the newest layer added to the patch list in simple should have been red but its pink"; "changing it in one tool changes it in the other
   two"; "layers should be the exception to the system rule about colors") ══
   A source has one colour: on its layers, backgrounds and AUX boxes, its I/O Patch card, its Wire tile, its untyped cables, in every print.
   srcColour(name) reads it, srcColourSet(name, colour) is the only place that changes it, and it writes every copy the show keeps: the card,
   the library entry, what this show gives a built-in type, a card made by hand in Wire, and each background or AUX box that was filled with
   the source and still wore its colour (one the user gave the destination stays). So nothing can drift apart.
   A source nobody coloured has nothing stored: its card shows the colour of its layers (LOGO red), and a name that is no type has the colour
   its name gives it, the same on every computer. A show saved before 16mb may hold two colours for a source: it opens as it was saved, the
   first change joins them (_srcColourOpen). customTypes.one marks a show made since: an older version that only LOOKED at it gives every card a
   random colour, and opening it here takes those off again.
   The colours the app draws from leave out orange (destinations) and yellow (AUX / DSM), 16hh; a layer may be any colour, IMAG is yellow. */
function _srcHex(c){   /* any colour as #rrggbb, '' when it is none */
  const t=String(c||'').trim(); let m;
  if((m=/^#([0-9a-f]{3})$/i.exec(t))) return ('#'+m[1].replace(/./g,'$&$&')).toLowerCase(); if((m=/^#([0-9a-f]{6})/i.exec(t))) return ('#'+m[1]).toLowerCase();
  if((m=/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(t))) return '#'+[m[1],m[2],m[3]].map(function(x){ return Math.min(255,+x).toString(16).padStart(2,'0'); }).join('');
  return '';
}
function _srcIsQuick(name){ return _LP_COMMON_CONTENT.some(function(c){ return c.label===name; }); }
function _srcIsType(name){ return _srcIsQuick(name)||CONTENT.some(function(c){ return c.l===name; }); }
function _srcNameColour(name){ let h=0; const s=String(name).trim().toLowerCase(); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return _WIRE_COLOR_PALETTE[h%_WIRE_COLOR_PALETTE.length]; }
/* the colour a name starts with when it becomes an entry: what its card has, its type's, what a background or an AUX already shows it in, else
   the first palette colour from its name's on that no source has yet */
function _srcFirstColour(name){
  const r=srcGet(name), own=r.card||r.wireCard; if(own) return own; if(_srcIsType(name)||r.io||presets.some(function(p){ return p&&[p.bgNames,p.dsmContent].some(function(m){ return m&&Object.keys(m).some(function(k){ return m[k]===name; }); }); })) return r.colour;
  const used=new Set(); customLibrary.forEach(function(x){ if(x&&x.c) used.add(_srcHex(x.c)); }); (Array.isArray(sources)?sources:[]).forEach(function(x){ if(x&&x.wireColor) used.add(_srcHex(x.wireColor)); });
  const P=_WIRE_COLOR_PALETTE, i0=P.indexOf(_srcNameColour(name)); for(let k=0;k<P.length;k++){ const c=P[(i0+k)%P.length]; if(!used.has(c)) return c; } return P[i0];
}
function srcColour(name){ const r=srcGet(name), lib=r.kind?_srcLib(name):null; return _srcHex(r.card||r.wireCard||(lib&&lib.wireColor)||r.colour)||_srcNameColour(name); }
function srcColourSet(name,value){
  const h=_srcHex(value); if(!name||!h) return false;
  const r=srcGet(name), io=_srcIo(name), lib=_srcLib(name), wc=_srcWc(name), file=!!(lib&&lib.kind), quick=_LP_COMMON_CONTENT.find(function(c){ return c.label===name; }), was=new Set();
  [r.colour,r.card,r.wireCard,lib&&lib.c,lib&&lib.wireColor,contentColors&&contentColors[name],quick&&quick.color].forEach(function(c){ c=_srcHex(c); if(c) was.add(c); });   /* every colour it had: a fill made on another computer, or in an older show, may wear any of them */
  if(_srcIsType(name)&&!file){ if(!contentColors||typeof contentColors!=='object') contentColors={}; contentColors[name]=value; if(lib&&_srcIsQuick(name)&&!lib.notes) _srcLibGone(name); else if(lib) _srcPut(lib,{c:value}); }   /* released versions read the show's colour of GFX A only while the library has no item of that name */
  else if(lib) _srcPut(lib,file?{c:value,wireColor:h}:{c:value});
  else if(!wc&&!(io&&io.ioOnly)) _srcLibBorn({l:name,c:value});   /* a name typed as a background or on an AUX */
  if(io) _srcPut(io,{wireColor:h}); if(wc) _srcPut(wc,{wireColor:h});
  _srcFills(name,was,value);
  return true;
}
/* the backgrounds and AUX boxes filled with a source that wore one of its colours (was) take the new one; a colour the user gave a destination stays */
function _srcFills(name,was,value){
  presets.forEach(function(p,i){ if(!p) return;
    screens.forEach(function(s){ if(!s||getBgName(p.id,s.id)!==name) return; if(p.colors&&was.has(_srcHex(p.colors[s.id]))) p.colors[s.id]=value; if(i===0&&was.has(_srcHex(s.color))) s.color=value; });
    if(p.dsmContent&&p.dsmColor) Object.keys(p.dsmContent).forEach(function(d){ if(p.dsmContent[d]===name&&was.has(_srcHex(p.dsmColor[d]))) p.dsmColor[d]=value; }); });
}
/* a renamed source keeps its colour; renamed INTO a type (LOGO, CAM) it is that type and has its colour. col = srcColour before the rename */
function _srcColourKeep(name,col){
  if(!_srcIsType(name)||_fsMediaItem(name)){ if(_srcHex(srcGet(name).colour)!==col||srcColour(name)!==col) srcColourSet(name,col); return; }
  const c=_srcHex(srcGet(name).colour), io=_srcIo(name), wc=_srcWc(name); if(io&&io.wireColor) _srcPut(io,{wireColor:c}); if(wc) _srcPut(wc,{wireColor:c});
  _srcFills(name,new Set([col]),srcGet(name).colour);
}
/* a show opens, before the clean baseline. One from before this rule: a name nobody had a colour for was drawn grey by default; that grey is
   written down, so the show looks as it was saved and the name can be coloured like any other. One made since, back from an older version that
   only looked at it: the random colour it gave a card goes, the layers' counts */
function _srcColourOpen(){
  if(!customTypes||!customTypes.one){
    const seen=new Set(); presets.forEach(function(p){ if(!p) return; const go=function(m){ if(m&&typeof m==='object') Object.keys(m).forEach(function(k){ if(typeof m[k]==='string'&&m[k].trim()) seen.add(m[k]); }); }; if(p.layers) Object.keys(p.layers).forEach(function(s){ go(p.layers[s]); }); go(p.bgNames); go(p.dsmContent); });
    seen.forEach(function(n){ if(!_srcIsType(n)&&!_srcLib(n)&&!(contentColors&&contentColors[n])&&!_lbwCardCol(n)) _srcLibBorn({l:n,c:'#636870'}); }); return;
  }
  (Array.isArray(sources)?sources:[]).forEach(function(e){ if(!e||!e.name||e.ioOnly||!e.wireColor) return; const c=_srcHex(srcGet(e.name).colour); if(c&&c!==_srcHex(e.wireColor)) delete e.wireColor; });
  _srcFiles().forEach(function(x){ if(x.wireColor&&_srcHex(x.c)&&_srcHex(x.c)!==_srcHex(x.wireColor)) _srcPut(x,{wireColor:_srcHex(x.c)}); });
}

/* The only places that make an entry, write a field of one or take one out. They do it with the blank entry the caller had before and ask
   nothing: no Undo step, no redraw, no Save light (the tool that was clicked does that). */
function _srcBorn(rec){ if(typeof sources==='undefined'||!Array.isArray(sources)) sources=[]; sources.push(rec); return rec; }   /* an I/O card */
function _srcLibBorn(it){ if(typeof customLibrary==='undefined') customLibrary=[]; customLibrary.push(it); return it; }   /* a content entry */
function _srcWcBorn(c){ wireAdvanced.customSources.push(c); return c; }   /* a card made by hand in Wire */
function _srcPut(rec,patch){ return Object.assign(rec,patch); }   /* a field of an entry */
function _srcGone(n){ if(Array.isArray(sources)) for(let i=sources.length-1;i>=0;i--){ if(sources[i]&&sources[i].name===n) sources.splice(i,1); } }
function _srcLibGone(n){ if(Array.isArray(customLibrary)) for(let i=customLibrary.length-1;i>=0;i--){ if(customLibrary[i]&&customLibrary[i].l===n) customLibrary.splice(i,1); } }
