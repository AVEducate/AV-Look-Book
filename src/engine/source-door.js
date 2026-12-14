/* ═══ engine/source-door.js ═══ the one door to a source: the only code that looks in the lists a source is kept in ═══ */

/* A source is kept in up to three lists of the show: its I/O card (sources[]), its content entry (customLibrary[]: a typed name or a
   file) and, for a card made by hand in Wire, wireAdvanced.customSources[]. Its name, exactly as typed, is the key in all of them.
   Every other function asks here; src/layers.json lists the ones that still reach into the lists themselves, and that list may only get
   shorter. These three find the live entry (null when there is none), never write and keep nothing. */
function _srcIo(n){ return (typeof sources!=='undefined'&&Array.isArray(sources))?(sources.find(function(x){ return x&&x.name===n; })||null):null; }
function _srcLib(n){ return (typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?(customLibrary.find(function(x){ return x&&x.l===n; })||null):null; }
function _srcWc(n){ return (typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?(wireAdvanced.customSources.find(function(x){ return x&&x.name===n; })||null):null; }

/* The only places that make an entry, write a field of one or take one out. They do it with the blank entry the caller had before and ask
   nothing: no Undo step, no redraw, no Save light (the tool that was clicked does that). */
function _srcBorn(rec){ if(typeof sources==='undefined'||!Array.isArray(sources)) sources=[]; sources.push(rec); return rec; }   /* an I/O card */
function _srcLibBorn(it){ if(typeof customLibrary==='undefined') customLibrary=[]; customLibrary.push(it); return it; }   /* a content entry */
function _srcWcBorn(c){ wireAdvanced.customSources.push(c); return c; }   /* a card made by hand in Wire */
function _srcPut(rec,patch){ return Object.assign(rec,patch); }   /* a field of an entry */
function _srcGone(n){ if(Array.isArray(sources)) for(let i=sources.length-1;i>=0;i--){ if(sources[i]&&sources[i].name===n) sources.splice(i,1); } }
function _srcLibGone(n){ if(Array.isArray(customLibrary)) for(let i=customLibrary.length-1;i>=0;i--){ if(customLibrary[i]&&customLibrary[i].l===n) customLibrary.splice(i,1); } }
