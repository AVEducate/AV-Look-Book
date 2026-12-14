/* ═══ engine/source-door.js ═══ the one door to a source: the only code that looks in the lists a source is kept in ═══ */

/* A source is kept in up to three lists of the show: its I/O card (sources[]), its content entry (customLibrary[]: a typed name or a
   file) and, for a card made by hand in Wire, wireAdvanced.customSources[]. Its name, exactly as typed, is the key in all of them.
   Every other function asks here; src/layers.json lists the ones that still reach into the lists themselves, and that list may only get
   shorter. These three find the live entry (null when there is none), never write and keep nothing. */
function _srcIo(n){ return (typeof sources!=='undefined'&&Array.isArray(sources))?(sources.find(function(x){ return x&&x.name===n; })||null):null; }
function _srcLib(n){ return (typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?(customLibrary.find(function(x){ return x&&x.l===n; })||null):null; }
function _srcWc(n){ return (typeof wireAdvanced!=='undefined'&&wireAdvanced&&Array.isArray(wireAdvanced.customSources))?(wireAdvanced.customSources.find(function(x){ return x&&x.name===n; })||null):null; }
