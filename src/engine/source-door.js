/* ═══ engine/source-door.js ═══ the one door to a source: the only code that looks in the lists a source is kept in ═══ */

/* A source is kept in up to three lists of the show: its I/O card (sources[]), its content entry (customLibrary[]: a typed name or a
   file) and, for a card made by hand in Wire, wireAdvanced.customSources[]. Its name, exactly as typed, is the key in all of them.
   Every other function asks here; src/layers.json lists the ones that still reach into the lists themselves, and that list may only get
   shorter. These three find the live entry (null when there is none), never write and keep nothing. */
function _srcIo(n){ return (typeof sources!=='undefined'&&Array.isArray(sources))?(sources.find(function(x){ return x&&x.name===n; })||null):null; }
function _srcLib(n){ return (typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?(customLibrary.find(function(x){ return x&&x.l===n; })||null):null; }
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
   That a source has TWO colours, colour and card, is how a show is saved today. Step 4 of tools/sources/PLAN.md makes them one, here. */
function srcGet(name){
  const io=name?_srcIo(name):null, lib=name?_srcLib(name):null, wc=name?_srcWc(name):null, at=io||wc||{}; let look=null;
  if(!lib&&name&&typeof contentColors!=='undefined'&&contentColors&&contentColors[name]) look={c:contentColors[name]};   /* 1. what this SHOW gives a built-in type (16kt-colours); a library item owns its colour itself */
  if(!look&&lib&&lib.kind) look=lib;                                                                                       /* a file that has a quick pick's name shows its own cover (16ma-sealed) */
  if(!look){ const q=_LP_COMMON_CONTENT.find(function(c){ return c.label===name; }); if(q) look={c:q.color}; }            /* 2. a quick pick: LOGO, GFX A, GFX B, PBP A, PBP B, IMAG */
  if(!look) look=CONTENT.find(function(c){ return c.l===name; })||lib||_lbwCardCol(name)||{c:'#636870'};                  /* 3. a built-in type, 4. a typed name or a file, 5. its card, 6. grey */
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

/* The only places that make an entry, write a field of one or take one out. They do it with the blank entry the caller had before and ask
   nothing: no Undo step, no redraw, no Save light (the tool that was clicked does that). */
function _srcBorn(rec){ if(typeof sources==='undefined'||!Array.isArray(sources)) sources=[]; sources.push(rec); return rec; }   /* an I/O card */
function _srcLibBorn(it){ if(typeof customLibrary==='undefined') customLibrary=[]; customLibrary.push(it); return it; }   /* a content entry */
function _srcWcBorn(c){ wireAdvanced.customSources.push(c); return c; }   /* a card made by hand in Wire */
function _srcPut(rec,patch){ return Object.assign(rec,patch); }   /* a field of an entry */
function _srcGone(n){ if(Array.isArray(sources)) for(let i=sources.length-1;i>=0;i--){ if(sources[i]&&sources[i].name===n) sources.splice(i,1); } }
function _srcLibGone(n){ if(Array.isArray(customLibrary)) for(let i=customLibrary.length-1;i>=0;i--){ if(customLibrary[i]&&customLibrary[i].l===n) customLibrary.splice(i,1); } }
