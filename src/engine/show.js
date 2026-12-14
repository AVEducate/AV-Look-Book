/* ═══ engine/show.js ═══ the show as a whole: snapshot, restore, Undo / Redo, the unsaved mark and the clean baseline, "looking is not a change", asking for a redraw ═══ */
/* the show as it was when a slider or a number box was picked up: its Undo step */
var _lfxSnap=null;
// Session flag: once the user confirms a DSM/AUX removal, skip the
// confirmation dialog for the rest of the session. Reset on New Show.
let _dsmRemoveConfirmed = false;

// Custom labels added by user — persists for session
let customLibrary=[];

/* 16kt-colours (Omar decision 18): the colours THIS SHOW gives the built-in content types (PGM, CAM,
   CLOCK …), as {'PGM':'#rrggbb'}. It is saved in the show file, covered by Undo and it lights Save. A
   show that has none of its own leaves this empty and the per-computer colours from Help › Accessibility
   are used, which is what every file saved before this build does. Custom library items are not in here:
   they carry their own colour in customLibrary, which the show has always saved. */
let contentColors={};

let screens=[];
let presets=[];
let dsms=[];
let multiviewers=[];
let ioDests=[]; // 2026-06-15: I/O-Patch-only destinations — reference rows shown ONLY in System Mode (never on canvas / in presets / in exports)
// Sources metadata — separate from customLibrary so we can attach
// connector/resolution/notes without disturbing the existing color+label
// shape. Auto-populated by edits in System Mode (Phase 1C).
let sources=[];
let selDSM=null; // {pid,dsmId}

let sel=null; // {pid,sid} or null

// Selected layer: {pid,sid,n}
let selLayer=null;
/* arrow-key nudges: one undo step per burst on the same layer, not one per key press and not zero */
var _vpNudgeT=0, _vpNudgeKey='';
// ── 16is (Omar): a custom machine / device name joins the picker for next time, the way custom content joins the layer
// library. Kept with the project (customTypes) and merged with whatever names the loaded show's rows already use.
var customTypes={machines:[],devices:[]};
/* 16lo-srcorder (the sources rules, Omar 2026-10-17: "a layer is created a source is created in the order its created in S# when the
   user pick primary and back up the source numbers stay the same ... when a source or destination is deleted everything past the
   source gets re-number to match"; SPEC rules 1-4, "One number until gone", "Goes with its last layer"): the S numbers follow the
   order the show's sources were made in, kept WITH the show (srcOrder, names). A source keeps its number while it is on any page
   (it is in the order scan: the library, a preset's layer / BG / AUX box, sources[]); a rename keeps its place (_srcKeepBefore /
   _srcKeepAfter); one that is on no page any more leaves the list and the ones after it move up one; a new one goes at the end.
   Before, the numbers were worked out again on every draw from that scan, so a rename (the library copy it adds) or an I/O
   Patch draw (_sysSyncAllSourcesToCustomLibrary) moved the sources after it (the full test's major 4). An older show (no
   srcOrder in the file) starts from the order it shows today (_srcScanOrder with the 16jh move), so it opens with the same
   numbers; pairing never moves one any more (16lo-nopairs). The phone keeps the order first seen (frozen). */
var srcOrder=[];
var _renderQueued=false;
/* ══ end 16lc-vpfinish block ══ */
/* ══ 16lc-vpcards-fix block (r16lm SPEC section E, Omar 2026-10-07 ~11:30, and the main session's clarification for older shows, 14:05; and
   the attack round on 16lc-vpfinish). Desktop only (_lbcOn) unless said: the phone is frozen and keeps its ways. ══ */
/* ── (N) NUMBERS (E2, Omar: "system be default always assign numbers, user can click on the S1, SX and change it has they want to, change
   happen everyone"; a number already taken: "Don't allow it"). Every source has an S number, every destination a D number, every AUX / DSM
   an A number. The numbers the show keeps (ioNums: src by name, dst / aux by id; saved with the show, in every Undo step, in the browser
   draft) never move; the rest are assigned automatically around them: a source takes the lowest free number in the order the show first
   sees it, a video / picture file goes after every source (16lc-vpfinish D9), a destination / AUX takes the lowest free number in its list's
   order. OPENING a show keeps every S number it already shows (main session 2026-10-07 14:05: "opening an older show must NOT renumber
   anything it already shows"): a show saved before this build has no ioNums, so each of its sources and files keeps the number the build
   that saved it gave (the order first seen, files where they were); a show saved by this build keeps its own; both are written as part of
   opening (no Undo step, no Save light). A source made with + ADD SOURCE keeps the number it is named after (it never moves when a preset
   uses it, the attack round's F1). A number typed on a card's number box is kept; every other number of that kind is kept as it stands at
   that moment, so nothing else moves. The order of every list (I/O Patch, Wire, Video Presets, the I/O Excel, the Look Book) is the number
   order; page 1 of the I/O Patch's Advanced view shows the show's number on a row that stands for a show item. ── */
var ioNums={src:{},dst:{},aux:{}};
/* click-through, Wire Simple: a Wire edit is an undo step, so a new undo step seen by the Wire redraw asks for the
   unsaved check. View-only changes (zoom, select, collapse) behave as before. */
var _wireLastUndoTop = null;
let _dsmLabel='AUX';
let _isDirty=false; // 'AUX' (default) or 'DSM' — toggleable per session

// ── Dynamic Layer Count ──────────────────────────────────────────────────────





// ── Undo / Redo ───────────────────────────────────────────────────────────────
let _undoStack=[];
let _redoStack=[];
// 2026-06-04: Wire Mode layout overrides per node. Keyed by nodeId
// ('src:NAME', 'dst:<sid>', 'dsm:<dsmId>'). Persists in .avlb and
// autosave so a user's signal-flow diagram layout follows the show.
let wireLayout = {};
// 2026-06-04: per-source user-uploaded thumbnails keyed by source name.
// Resized to 240x140 max during upload to keep .avlb size reasonable.
// Embedded as data URLs on source nodes (in-app diagram + exports).
let wireThumbnails = {};
// 2026-06-04: Wire Mode UI preferences (saved per show).
let wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
// 2026-06-04: Advanced Wire Mode state — fully standalone from preset
// data. sources[]   — instantiated sources on canvas:  { id, name, x, y }
//                     (name is a free string copied from sources[]).
// dests[]    NEW   — instantiated destinations:        { id, refId, x, y }
//                     (refId points to screens[].id; multiple instances of
//                     the same screen are allowed in Advanced).
// dsms[]     NEW   — instantiated AUX/DSM outputs:     { id, refId, x, y }
//                     (refId points to dsms[].id).
// wires[]          — user-drawn connections:  { id, fromId, toId }
//                     fromId: 'asrc:<id>' | 'rop:<routerId>:<idx>' | 'adst:<id>' | 'adsm:<id>' (rare)
//                     toId  : 'dst:<sid>' | 'dsm:<dsmId>' (legacy)
//                           | 'adst:<id>' | 'adsm:<id>'  (Phase 2 instances)
//                           | 'rip:<routerId>:<idx>'    (router input port)
//                           | 'router:<routerId>'       (router as whole, legacy)
// routers[]        — router-matrix instances: { id, label, size, x, y,
//                     inputs:[{name}], outputs:[{name, assignedInput}] }.
let wireAdvanced = { sources: [], dests: [], dsms: [], wires: [], routers: [], customSources: [], customDests: [], customDsms: [] };
/* The show's own name, date created, venue and canvas size, always text. They used to live only in the boxes of the toolbar, and every part of
   the app went to read them there. Now the show holds them and the boxes show them: showInfo(k) reads, setShowInfo(k,v) writes, nothing else
   does. k: 'name', 'date', 'venue', 'w', 'h'. Saved in the show file; as before, not part of an Undo step. */
const _showInfo={name:'',date:'',venue:'',w:'1920',h:'1080'};
function showInfo(k){ return _showInfo[k]; }
function setShowInfo(k,v){
  v=String((v===null||v===undefined)?'':v); if(k!=='date'&&k!=='venue') v=v.replace(/[\r\n]/g,'');   /* one line, as a box keeps it */
  _showInfo[k]=v; lbSay('the show is named, dated or sized',k,v);
}
// 16ee: drawing title-block info (RCM-style): the fields BESIDE the show's name, date and venue
// (_showInfo, above). Persisted via getProjectState() as `showMeta`; like
// the show name they are NOT undo-tracked (typing in a text field isn't an
// undo step anywhere else in the app either).
const _SHOW_META_KEYS=['client','jobNo','designer','drawnBy','projectVer','logo','dates','address','format'];   // 16el: logo = data URL (set directly, not via setShowMeta's 60-char cap)
let showMeta={client:'',jobNo:'',designer:'',drawnBy:'',projectVer:'',logo:'',dates:'',address:'',format:''};

/* UNDO-DATA-ONLY-16ks-fix */
/* ── 16ks  VIEW STATE vs DATA. Owner's decision: Undo / Redo NEVER change view state; they restore DATA only and the
   view stays where the user is. _LB_VIEW_KEYS is THE ONE LIST of view keys in the show. Three readers, no copies:
     the unsaved comparison  (_dirtyStateString: a view key never lights Save; the list is documented there),
     the undo safety net     (_lbUNStrip: a view-only gesture records no step),
     Undo / Redo             (_snapshot never holds a view key, _lbRestoreData never writes one).
   wireSettings          Wire Simple / Advanced, the retired cable style, folded panes (left and right), collapsed side
                         panels, tool, zoom, where the Align panel floats
   ioAdvanced            I/O Patch Simple / Advanced and its open page tab
   eachPreset            a folded preset tile
   wireSettingsUndoOnly  the print sheet size: a choice that IS saved and DOES light Save (unsaved-16kr), but it has
                         never been an undo step and an Undo never changes it
   The open Wire Advanced page tab (wireAdvanced._activePageId) cannot be a list entry: the open page's tiles sit on
   wireAdvanced itself and every other page under _pageData. It stays in the snapshot; after a restore the user's own
   tab is opened again (_lbViewStateApply), and two snapshots are compared blind to it (_lbSameShow).
   Never stored in the show, so never touched either: Wire pan (the scroller), the Advanced Video Presets zoom and pan
   (fsZoom, fsPanX, fsPanY) and which page / overlay is open. ── */
var _LB_VIEW_KEYS={ wireSettings:['wireView','wireStyle','panes','rpanes','panelCollapse','tool','zoom','alignPanelPos'], ioAdvanced:['view','page'], eachPreset:['minimized'], wireSettingsUndoOnly:['sheet'] };
var _LB_VIEW_WIRE_KEYS=_LB_VIEW_KEYS.wireSettings.concat(_LB_VIEW_KEYS.wireSettingsUndoOnly);   /* what Undo and the undo safety net leave alone in wireSettings */
var _LB_UN_VIEW_KEYS=_LB_VIEW_WIRE_KEYS;   /* 16ks: ONE list, next to _snapshot */
/* LOOKING IS NOT A CHANGE (patch unsaved-16kr). Owner's decision 2026-09-21: the unsaved warning (gold Save button, the New / Load / close
   question, _isDirty) appears ONLY when the user really changed something.
   (b) VIEW SETTINGS are written to the show file exactly as before (getProjectState is untouched) and are left out of
       the unsaved comparison ONLY. This is the whole list; keep it small:
         wireSettings: Simple / Advanced view, the retired cable style the app rewrites by itself, folded panes (left
                       and right), collapsed side panels, selected tool, zoom, where the Align panel floats;
         ioAdvanced:   Simple / Advanced view, the open page tab;
         any key named "minimized": collapsed preset tiles (Collapse all / Expand all).
       Not in the list on purpose: wireSettings.sheet (the print sheet size is a choice made in the export window),
       .hub, .edgeOffsets, .edgeYOffsets (real wiring data). The open Wire Advanced page tab cannot be a list entry,
       because switching tabs moves a page's tiles between wireAdvanced and wireAdvanced._pageData: _wireSwitchPage
       runs through _lbNotAChange below instead. The phone's Wire override (a non-enumerable toJSON on wireSettings,
       PHONE.md "Wire view") is applied by JSON.stringify BEFORE the replacer sees the value, and the replacer only
       ever returns a COPY, so the live settings object and everything that is written stay as they were.
   (a) AUTOMATIC FIRST-LOOK WRITES (random cable colours, Wire / I/O Patch Advanced page 1 built from Simple, the
       "asked once" note of the rebuild question, the empty default pages of Wire Advanced, the default print sheet
       the Wire export window writes when it opens) run through _lbNotAChange(fn): when the show was clean immediately
       before fn, the baseline is taken again immediately after it, in the same tick; when the show was already
       unsaved nothing is re-captured. The values stay in memory and go out with the next save like everything else.
       Only wrap code that holds NO user edit. The baselines replaced this way are kept (_savedAlso, with the undo
       steps a first look records for itself: pushUndo) so that Undo back past a first look still reads as the saved
       show. Every save, load and New clears them (_captureCleanBaseline). */
var _LB_DIRTY_VIEW_KEYS=_LB_VIEW_KEYS;   /* 16ks: ONE list, next to _snapshot (its wireSettings and ioAdvanced entries are the list described above) */
var _LB_WIRE_PAGE_KEYS=['sources','dests','dsms','wires','routers','devices'];   /* 28a: customSources / customDests / customDsms belong to the show, not to a page */
var _lbFoldsSeen={};   /* 16ks-merge: the fold of every preset as last snapped, so a tile a restore brings back comes back the way it was (folds are never a step) */
var _lbTabFreeMemo=[];
var _lbRedoKept=null;   /* 16ks: the Redo history a recorded step cleared; it comes back when that step turns out to be empty (_lbDropEmptySteps) */




// ── Unsaved changes tracking ─────────────────────────────────────────────────
/* UNDO-NET-16ko-audit */
/* ── UNDO SAFETY NET (undo / unsaved-changes audit, 2026-09-21) ───────────────────────────────────────────────────────
   Rule on record (_spUndoBegin): one user action = ONE undo step that restores the state from BEFORE the action, and
   nothing is recorded when nothing changed. Most operations record their own step and keep doing so. This net covers
   the ones that do not (Add Destination, Add AUX, layer panel list / size / remove, AUX panel Apply, preset name and
   notes, arrow-key nudge, layer corner drag, AOI drag, I/O Simple rows ...) without touching them: it watches each
   user gesture (pointer press to release, a field from focus to commit, a burst of keys) and
     (a) when the gesture changed the show and nobody recorded a step, records the state from before the gesture;
     (b) when the one step that was recorded equals the state AFTER the gesture (recorded too late, it would undo
         nothing: startLayerDrag), swaps in the state from before the gesture;
     (c) when a field's own commit recorded its step after live typing had already written, swaps in the state from
         before the field was entered;
     (d) always refreshes the unsaved dot, and arms the autosave when something changed.
   The answer to a question that a gesture raised ("Keep your layout?" after Apply) rides on that gesture's step.
   It never records: view-only changes (zoom, tool, panes, open page tab, Simple / Advanced view, collapsed presets),
   a gesture that opened or closed Wire, I/O Patch or Advanced (their first draw fills in cable colours and pairs),
   undo / redo themselves, open / new / save, or anything in the phone layout (there is no Undo button there). */
var _lbUN={ptr:null,fld:null,key:null,keyT:0,down:false,downEl:null,last:null};
// ── Accurate dirty tracking (2026-06-23, build 16cs) ──────────────────────
// Previously render() called _markDirty() on EVERY redraw, so the Save
// indicator + the New-show warning lit up even when nothing actually changed
// (and re-armed the moment any view re-rendered). Now dirtiness = "does the
// current project differ from the snapshot taken when it was last saved/loaded
// /new". getProjectState() is pure project data, so this can't miss a mutation
// and can't false-positive on view-only actions (select / switch view / open a
// panel). canvasW/H are excluded: syncCanvasSize() rewrites them on every
// render, so they'd otherwise read as a change.
var _savedState=null, _dirtyCheckTimer=null;
var _savedAlso=[], _savedAlsoTick=false, _lbCleanLook=0;
/* THE UNSAVED WARNING, third pass (patch unsaved-16ks3). Owner's decision: the warning appears ONLY when the user really changed
   something, and ALWAYS when he did.
   A SAVE TAKES TIME (a file picker, a disk write, the desktop app's write). The JSON that goes into the file is built
   at the click, so the clean baseline is the text taken IN THE SAME TICK as that JSON: _lbSaveBegin(). When the write
   succeeds THAT text becomes the baseline (_lbSaveEnd(t,true), kept baselines replaced, as every save does), followed
   by the exact comparison: an edit made while the file was being written is not in the file, so Save stays gold and
   New / Load / close ask. It used to be taken at write-END (1000 ms later for a download), which swallowed that edit.
   A failed or cancelled write ends with _lbSaveEnd(t,false): nothing moves. A browser download has no "finished"
   signal, so its baseline is set at the click. What the app writes by itself WHILE a save is being written (a first
   look: _lbNotAChange) moves that save's text along exactly as it moves the baseline, so looking during a write still
   is not a change. Every write path uses the pair: Save / Save As (picker and download), Send (share sheet), and the
   desktop app's Save, Save As, first file, 30 s autosave and close hook (_desktopAfterWrite). The browser draft never
   re-baselines. */
var _lbSaving=[], _lbLookOnSaved=0;

// ---- Fullscreen preset view ----
let fsPresetId=null;
function _kzStepNoScreen(d){   /* Undo / Redo: true = refused, the step would give a show with no screen while this one has one */
  if(_kzRestoring||!d||typeof d!=='object'||!Array.isArray(d.screens)) return false;
  if(!_kzOutLists().scr.some(function(o){ return o&&!_bdIs(o); })) return false;
  if(!d.screens.length&&!(Array.isArray(d.presets)&&d.presets.length)) return false;   /* no show yet (before Quick Setup) */
  if(d.screens.some(function(o){ return o&&!_bdIs(o); })) return false;
  if(typeof showAlert==='function') showAlert({variant:'warning',title:_KZ_ONE_SCREEN,message:'That step would leave the show with no screen (every destination a backdrop). '+_KZ_ONE_SCREEN+', so Undo / Redo stops here.'});
  return true;
}
// 16hx: ONE preset tile (header, canvas, AUX band, DSM strip) — Simple draws every preset with it, the Advanced page
// draws the picked preset with it. Same markup, same handlers, so the two pages can never drift.
/* ── VP-SIMPLE-FIXES (click-through 2026-09-21): self-contained helpers, used by the small hooks below. ── */
function _vpSnap(){ try{ return _snapshot(); }catch(e){ return null; } }
/* one undo step for a finished edit (nothing recorded when nothing changed) + the dirty check and autosave a render would have run */
function _vpPush(snap){ try{ if(snap) pushUndoFrom(snap); if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }catch(e){} }
function _vpNudgeUndo(key){ var now=Date.now(); if(key!==_vpNudgeKey || now-_vpNudgeT>900){ try{ pushUndo(); }catch(e){} } _vpNudgeKey=key; _vpNudgeT=now; }
/* a = the show before the typing, b = the show when the mouse went down, c = the show now. Answer: c without what the typing did (a to b), wherever the
   mouse edit (b to c) left that alone. Where both changed the same value the newer edit, the mouse, wins. Keys keep the order of a, rows the order of c. */
function _lbEscById(x){ var m={}; return x.every(function(v){ if(!v||typeof v!=='object'||v.id==null||m[v.id]) return false; m[v.id]=v; return true; })?m:null; }
function _lbEscRebase(a,b,c){
  var sb=JSON.stringify(b), sc=JSON.stringify(c);
  if(sb===sc) return a;
  if(JSON.stringify(a)===sb) return c;
  if(!a||!b||!c||typeof a!=='object'||typeof b!=='object'||typeof c!=='object'||Array.isArray(a)!==Array.isArray(c)||Array.isArray(b)!==Array.isArray(c)) return c;
  if(Array.isArray(c)){
    var ma=_lbEscById(a), mb=_lbEscById(b);   /* destinations, presets, sources, tiles carry an id: matched by id, so an added, removed or re-ordered row does not shift the rest */
    if(ma&&mb&&_lbEscById(c)) return c.map(function(v){ return (ma[v.id]&&mb[v.id])?_lbEscRebase(ma[v.id],mb[v.id],v):v; });
    if(a.length!==c.length||b.length!==c.length) return c;
    return c.map(function(v,i){ return _lbEscRebase(a[i],b[i],v); });
  }
  var out={};
  Object.keys(a).concat(Object.keys(c).filter(function(k){ return !(k in a); })).forEach(function(k){
    var inA=(k in a), inB=(k in b), inC=(k in c);
    if(inB===inC&&JSON.stringify(b[k])===JSON.stringify(c[k])){ if(inA) out[k]=a[k]; return; }
    if(inC) out[k]=(inA&&inB)?_lbEscRebase(a[k],b[k],c[k]):c[k];
  });
  return out;
}
function _lbEscFold(r){
  var s1=r.s1; r.s1=null; if(!s1||!r.s0||typeof _snapshot!=='function') return;
  try{ var now=_snapshot(); if(now!==s1){ r.s0=JSON.stringify(_lbEscRebase(JSON.parse(r.s0),JSON.parse(s1),JSON.parse(now))); r.cp=null; } }catch(err){ console.error('[esc] fold failed',err); }
}
/* A live box is not always undone by typing the old number back (a clip crop also resizes the layer; a mask box leaves a row of zeros behind, which the undo
   net then records as a step). The show as it was when the typing started is kept with the box (16ks-escfix: s0 above, no longer the undo net's focus picture); whatever still differs from it is
   put back IN PLACE, object by object, so the arrays and the objects an open panel works on stay the same ones (doUndo would swap them and close the panel).
   The list below mirrors _snapshot(). Neither undo stack is touched. */
function _lbEscMerge(a,b){ return (a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b))?_lbEscPutBack(a,b):b; }
function _lbEscPutBack(cur,old){
  var i,keep;
  if(Array.isArray(old)){ for(i=0;i<old.length;i++) cur[i]=_lbEscMerge(cur[i],old[i]); cur.length=old.length; return cur; }
  keep={}; Object.keys(cur).forEach(function(k){ keep[k]=cur[k]; delete cur[k]; });
  Object.keys(old).forEach(function(k){ cur[k]=_lbEscMerge(keep[k],old[k]); });   /* keys go back in the old order: the undo net and the unsaved dot compare text */
  return cur;
}
function _lbEscRestoreShow(snap){
  if(!snap||typeof _snapshot!=='function'||snap===_snapshot()) return false;
  var old=JSON.parse(snap), live={screens:screens,presets:presets,dsms:dsms,customLibrary:customLibrary,customTypes:customTypes,contentColors:contentColors,multiviewers:multiviewers,sources:sources,ioDests:ioDests,ioNums:ioNums,srcOrder:srcOrder,wireLayout:wireLayout,wireThumbnails:wireThumbnails,wireSettings:wireSettings,wireAdvanced:wireAdvanced,ioAdvanced:ioAdvanced};
  Object.keys(live).forEach(function(k){ if(live[k]&&old[k]&&typeof live[k]==='object'&&JSON.stringify(live[k])!==JSON.stringify(old[k])) _lbEscPutBack(live[k],old[k]); });
  if(_snapshot()!==snap) console.error('[esc] the show did not go back exactly');
  return true;
}
/* B. One user action = ONE undo step even when an inner helper (setRotationSmart on a landscape / portrait flip) pushes
   its own: the step always restores the state from BEFORE the action, and nothing is recorded when nothing changed. */
function _spUndoBegin(){ const n=_undoStack.length; return {snap:_snapshot(), n:n, top:n?_undoStack[n-1]:null}; }
function _spUndoEnd(t){
  if(!t) return;
  const n=_undoStack.length, top=n?_undoStack[n-1]:null;
  if(n>t.n){ _undoStack.length=t.n; _undoStack.push(t.snap); _redoStack=[]; _syncUndoButtons(); }
  else if(top!==t.top){ _undoStack[n-1]=t.snap; }   /* the stack was full, the inner push shifted it */
  else pushUndoFrom(t.snap);
}
function _lfxFocus(){ _lfxSnap=_snapshot(); }   // live handlers also snapshot on their first event if focus never fired
function _lfxCommit(){ if(_lfxSnap){ pushUndoFrom(_lfxSnap); _lfxSnap=null; } }
function scheduleRender(){
  if(_renderQueued) return; _renderQueued=true;
  requestAnimationFrame(function(){ _renderQueued=false; render(); _sysRefreshIfOpen(); _wireRefreshIfOpen(); });
}
/* ── 16lr-exportundo (#34, Omar: "remove the hidden undo step."): a Look Book export draws Wire's Simple sheet, and that drawing fills
   in what opening Wire fills in (cable colours, the sources the drawing needs). The undo safety net saw the show change during the
   click and recorded a step that undid nothing you could see. What the export fills in now counts as there already for the gesture
   that exported, the way opening Wire is never recorded; a change made by the same gesture before the export keeps its step. ── */
function _lbUNLookAt(fn){
  const open=[_lbUN.ptr,_lbUN.key,_lbUN.fld].filter(function(t){ return t&&t.snap&&t.stack===_undoStack; });
  const before=open.length?_snapshot():null;
  try{ return fn(); }
  finally{ if(open.length){ try{ const after=_snapshot(); if(after!==before) open.forEach(function(t){ if(t.snap===before) t.snap=after; }); }catch(e){} } }
}
function _lbfWcAfter(){ setTimeout(function(){ if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen(); },0); }
function _lbnRedraw(){
  if(typeof _sysRefreshIfOpen==='function') _sysRefreshIfOpen();
  if(typeof _wireRefreshIfOpen==='function') _wireRefreshIfOpen();
  if(typeof fsPresetId!=='undefined'&&fsPresetId) lbSay('the source list changed');
  if(typeof renderTable==='function') renderTable();
  if(typeof scheduleRender==='function') scheduleRender();
}

/* ══ io-patch click-through: undo, Escape, duplicate names, page-1 twins ═══════════════════════════════════════════ */
/* One undo step for whatever fn changes; nothing is pushed when fn changed nothing. */
function _sysWithUndo(fn){
  const snap=(typeof _snapshot==='function')?_snapshot():null;
  try{ return fn(); }
  finally{ if(snap&&typeof pushUndoFrom==='function') pushUndoFrom(snap); }
}
/* The undo safety net watches the gesture that is open (the click that opened the I/O Patch or the Advanced tab). What
   the draw writes by itself (a mark, a ghost leaving) is not that gesture's edit and must not become its undo step: an
   Undo that only put a ghost back would see it removed by the next draw, and the deletion would need a second press.
   So, like _lbStillClean moving t.saved, the open gesture's "before" picture moves along with the automatic write, but
   only when the gesture had changed nothing else (its picture is still the one from right before the write). */
function _ioAdvNetRebase(pre){
  try{
    if(!pre||typeof _lbUN!=='object'||!_lbUN||typeof _snapshot!=='function') return;
    const now=_snapshot();
    [_lbUN.ptr,_lbUN.fld,_lbUN.key].forEach(function(t){ if(t&&t.snap===pre) t.snap=now; });
  }catch(e){}
}
function _wireDirtyAfterEdit(){
  var top = (typeof _undoStack !== 'undefined' && _undoStack && _undoStack.length) ? _undoStack[_undoStack.length - 1] : null;
  if(top !== _wireLastUndoTop){ _wireLastUndoTop = top; if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck(); }
}
// 16ee: Project Info title block. Values → inputs (skipping whichever input
// is focused so a re-render mid-typing never clobbers the user). Bound ONCE
// (guard flag) because the markup is static, not rebuilt per render.
function _wireTitleBlockRead(field){
  if(field === 'project') return showInfo('name');
  if(field === 'date')    return showInfo('date');
  if(field === 'venue')   return showInfo('venue');
  return (showMeta && typeof showMeta[field] === 'string') ? showMeta[field] : '';
}
function _wireTitleBlockWrite(field, value){
  const v = (value == null ? '' : String(value));
  if(v === _wireTitleBlockRead(field)) return;   /* unsaved-16ks3: clicked in and left, nothing typed: nothing is written. A blank Venue stays blank (the box, the Look Book and the Excel cover already show N/A for a blank one) */
  if(field === 'project'){
    setShowInfo('name', v.trim()); lbSay('the show name was typed');   // as typed in the toolbar (title + autosave)
    if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
    return;
  }
  if(field === 'date' || field === 'venue'){
    setShowInfo(field, (field === 'venue') ? (v.trim() || 'N/A') : v);
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
    if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
    return;
  }
  setShowMeta(field, v.trim());
}
/* 16lc-fix (S3) (found by the fixer 2026-10-02 while fixing S1, real input: a v0.8.0 show whose Advanced page needs room, opened on
   16lc-picsize in Simple, then the ADVANCED switch clicked: undo 0 -> 1 (v0.8.0: 0); the same for the Look Book's Export: the settle's
   writes became that click's undo step (the undo safety net, 16ks, saw the show change during the click), so the first Undo only put
   the old heights back and the next draw made room again). The automatic write moves the open gesture's "before" picture along, as
   _ioAdvNetRebase does for the I/O Patch's writes, also when that gesture changed only the view before the draw (the Simple / Advanced
   switch: its "before" picture and the show right before the write differ in view keys only, _lbUNStrip): the click records no step for
   it; a gesture that changed the show itself (or its open page) keeps its own step. */
function _wtlNetRebase(pre){
  try{
    if(!pre || typeof _lbUN !== 'object' || !_lbUN || typeof _snapshot !== 'function') return;
    const now = _snapshot(); if(now === pre) return;
    const same = function(a){ if(a === pre) return true; if(typeof _lbUNStrip !== 'function') return false; try{ const A = JSON.parse(a), B = JSON.parse(pre); if(((A.wireAdvanced || {})._activePageId || '') !== ((B.wireAdvanced || {})._activePageId || '')) return false; return _lbUNStrip(A) === _lbUNStrip(B); }catch(e){ return false; } };
    [_lbUN.ptr, _lbUN.fld, _lbUN.key].forEach(function(t){ if(t && typeof t.snap === 'string' && same(t.snap)) t.snap = now; });
  }catch(e){}
}
function _wireRemoveLogo(){
  if(typeof showMeta === 'object' && showMeta) showMeta.logo = '';
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
  lbSay('the title block changed');
}
function _showMetaFrom(o){ const m={client:'',jobNo:'',designer:'',drawnBy:'',projectVer:'',logo:'',dates:'',address:'',format:''}; if(o&&typeof o==='object') _SHOW_META_KEYS.forEach(k=>{ if(typeof o[k]==='string') m[k]=o[k]; }); return m; }
function setShowMeta(field,value){ if(_SHOW_META_KEYS.indexOf(field)<0) return; showMeta[field]=(value==null?'':String(value)).slice(0,field==='address'?120:60); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck(); }
/* the user's view, read before a restore */
function _lbViewStateGet(){
  const v={wirePage:'p0',wirePageIdx:0,ioView:'simple',ioPage:0,ioPageUid:null,presetView:{}};
  try{
    if(wireAdvanced&&typeof wireAdvanced==='object'){ v.wirePage=wireAdvanced._activePageId||'p0'; v.wirePageIdx=Math.max(0,(Array.isArray(wireAdvanced._pages)?wireAdvanced._pages:[]).findIndex(function(p){ return p&&p.id===v.wirePage; })); }
    if(ioAdvanced&&typeof ioAdvanced==='object'){ v.ioView=(ioAdvanced.view==='advanced')?'advanced':'simple'; v.ioPage=parseInt(ioAdvanced.page)||0; const pg=(ioAdvanced.pages||[])[v.ioPage]; v.ioPageUid=(pg&&pg.uid)||null; }
    (presets||[]).forEach(function(p){ if(!p) return; const o={}; _LB_VIEW_KEYS.eachPreset.forEach(function(k){ if(k in p) o[k]=p[k]; }); v.presetView[p.id]=o; });
  }catch(e){}
  return v;
}
/* ...and put back after it (ioPages = the I/O pages of the restored snapshot). The wireSettings view keys are not in
   here: a restore never takes them off the live object (_lbWireSettingsData), which also keeps the phone's Wire
   override (its toJSON and the real wireView) in place. */
function _lbViewStateApply(v,ioPages){
  /* I/O Patch: Simple / Advanced as it is, the same page tab (by its uid) or the tab in front of a page that is gone */
  const io=_ioAdvNorm({view:v.ioView,page:0,pages:ioPages});
  let k=v.ioPageUid?io.pages.findIndex(function(p){ return p.uid===v.ioPageUid; }):v.ioPage;
  if(k<0) k=v.ioPage-1;
  io.page=Math.max(0,Math.min(io.pages.length-1,k));
  ioAdvanced=io;
  /* folded preset tiles */
  (presets||[]).forEach(function(p){ if(!p) return; const o=v.presetView[p.id]||_lbFoldsSeen[p.id]||{}; _LB_VIEW_KEYS.eachPreset.forEach(function(n){ if(n in o) p[n]=o[n]; else delete p[n]; }); });
  /* the open Wire page tab, LAST (the whole show is in place): the same page when it still exists, else the tab in
     front of it (what closing a page does). Through _lbNotAChange like every tab click (unsaved-16kr), so an Undo back
     to the saved show reads clean from whatever tab the user is on. */
  try{
    if(v.wirePage!==((wireAdvanced&&wireAdvanced._activePageId)||'p0')){
      _wireAdvHelpers();
      const ps=wireAdvanced._pages; let want=v.wirePage;
      if(!ps.some(function(p){ return p&&p.id===want; })){
        want=(ps[Math.max(0,Math.min(ps.length-1,v.wirePageIdx-1))]||ps[0]).id;
        if(typeof _wireState!=='undefined'&&_wireState){ _wireState.selectedNodes=new Set(); _wireState.selectedEdgeKey=null; _wireState.editingPageId=null; }
      }
      if(want!==wireAdvanced._activePageId) _lbNotAChange(function(){ _lbWirePageOpen(want); });
    }
  }catch(e){}
}
/* wireSettings: DATA keys only (switcher name, moved cables). Read: sorted, so equal data always reads the same.
   Write: in place, on the live object, in the order the keys already have (the saved file reads the same again). */
function _lbWireSettingsData(put){
  if(typeof wireSettings!=='object'||!wireSettings) wireSettings={ wireView:'simple', wireStyle:'curved', panes:{ src:true, dst:true, aux:true } };
  const isData=function(k){ return _LB_VIEW_WIRE_KEYS.indexOf(k)<0; };
  if(put===undefined){ const out={}; Object.keys(wireSettings).filter(isData).sort().forEach(function(k){ out[k]=wireSettings[k]; }); return out; }
  const data=(put&&typeof put==='object')?put:{}, order=Object.keys(wireSettings), vals={};
  order.forEach(function(k){ vals[k]=wireSettings[k]; delete wireSettings[k]; });
  order.forEach(function(k){ if(!isData(k)) wireSettings[k]=vals[k]; else if(k in data) wireSettings[k]=data[k]; });
  Object.keys(data).filter(isData).forEach(function(k){ if(!(k in wireSettings)) wireSettings[k]=data[k]; });
}
function _lbWithoutKeys(o,keys){ const c={}; Object.keys(o||{}).forEach(function(k){ if(keys.indexOf(k)<0) c[k]=o[k]; }); return c; }
function _snapshot(){
  const pv=_LB_VIEW_KEYS.eachPreset;
  try{ (presets||[]).forEach(function(p){ if(p&&p.id){ const o={}; pv.forEach(function(k){ if(k in p) o[k]=p[k]; }); _lbFoldsSeen[p.id]=o; } }); }catch(e){}
  return JSON.stringify({screens,
    presets:(presets||[]).map(function(p){ return (p&&pv.some(function(k){ return k in p; }))?_lbWithoutKeys(p,pv):p; }),
    dsms,customLibrary,customTypes,contentColors,multiviewers,sources,ioDests,ioNums,srcOrder:_srcOrderOut(),wireLayout,wireThumbnails,
    wireSettings:_lbWireSettingsData(),wireAdvanced,ioAdvanced:_lbWithoutKeys(ioAdvanced,_LB_VIEW_KEYS.ioAdvanced)});
}
/* Are two snapshots the same show? Text first. When they were taken on different Wire page tabs the text differs
   although the data may not: only then the wireAdvanced part (small: no pictures in it) is read with every page under
   its id and no open tab; everything in front of it and behind it has to be the same text. */
function _lbSnapParts(s){
  const i=s.lastIndexOf(',"wireAdvanced":'), j=s.lastIndexOf(',"ioAdvanced":'); if(i<0||j<i) return null;
  const wa=s.slice(i+16,j), key='"_activePageId":"', k=wa.lastIndexOf(key);
  return {head:s.slice(0,i),wa:wa,tail:s.slice(j),tab:k<0?'p0':wa.slice(k+key.length,wa.indexOf('"',k+key.length))};
}
function _lbTabFree(waText){
  for(let i=0;i<_lbTabFreeMemo.length;i++){ if(_lbTabFreeMemo[i][0]===waText) return _lbTabFreeMemo[i][1]; }
  let wa=JSON.parse(waText);
  if(wa&&typeof wa==='object'&&Array.isArray(wa._pages)&&wa._pages.length){
    const act=wa._activePageId||'p0', from=(wa._pageData&&typeof wa._pageData==='object')?wa._pageData:{}, pd={};
    wa._pages.forEach(function(p){ if(!p) return; const src=(p.id===act)?wa:(from[p.id]||{}), pg={}; _LB_WIRE_PAGE_KEYS.forEach(function(k){ pg[k]=Array.isArray(src[k])?src[k]:[]; }); pd[p.id]=pg; });
    const rest={}; Object.keys(wa).sort().forEach(function(k){ if(k!=='_activePageId'&&k!=='_pageData'&&_LB_WIRE_PAGE_KEYS.indexOf(k)<0) rest[k]=wa[k]; });
    rest._pageData=pd; wa=rest;
  }
  const out=JSON.stringify(wa);
  _lbTabFreeMemo.unshift([waText,out]); if(_lbTabFreeMemo.length>4) _lbTabFreeMemo.pop();
  return out;
}
function _lbSameShow(a,b){
  if(a===b) return true;
  if(typeof a!=='string'||typeof b!=='string') return false;
  const A=_lbSnapParts(a), B=_lbSnapParts(b);
  if(!A||!B||A.tab===B.tab) return false;   /* same tab, other text: other data */
  if(A.head!==B.head||A.tail!==B.tail) return false;
  try{ return _lbTabFree(A.wa)===_lbTabFree(B.wa); }catch(e){ return false; }
}
/* Would closing page idx leave every tab exactly as it is? It does when the page is an empty spare that is made again
   at once under the same name. list = what the user can see of each page ({name, used, ...}); fresh(n) = the same for a
   new spare page n. Then the x only opens the tab in front: no data is touched, so there is no step to undo. */
function _lbCloseChangesNothing(list,idx,max,fresh){
  try{
    const after=list.filter(function(x,k){ return k!==idx; }).map(function(x,k){ const c=Object.assign({},x); if(/^page\s*\d+$/i.test(c.name||'')) c.name='Page '+(k+1); return c; });
    while(after.length<3) after.push(fresh(after.length+1));
    while(after.length<max&&after[after.length-1].used) after.push(fresh(after.length+1));
    return JSON.stringify(after)===JSON.stringify(list);
  }catch(e){ return false; }
}
function _lbKeepIfLooking(){ if(typeof _lbCleanLook!=='undefined'&&_lbCleanLook>0){ try{ _lbKeepAlso(); }catch(e){} } }   /* unsaved-16kr: a step recorded inside a first look on a clean show */
function pushUndo(){
  _srcOrderSync();   /* 16lo-srcorder */
  const s=_snapshot(); let n=_undoStack.length;
  /* 16ks: a step equal to the one under it would undo nothing (the action before this one changed nothing) */
  if(!n||!_lbSameShow(_undoStack[n-1],s)){ _undoStack.push(s); } else { while(n&&_lbSameShow(_undoStack[n-1],s)) n--; }
  if(_redoStack.length) _lbRedoKept={stack:_undoStack,n:n,top:n?_undoStack[n-1]:null,snap:s,redo:_redoStack};
  else if(_lbRedoKept&&!_lbSameShow(_lbRedoKept.snap,s)) _lbRedoKept=null;
  if(typeof _lbCleanLook!=='undefined'&&_lbCleanLook>0){ try{ _lbKeepAlso(); }catch(e){} }   /* unsaved-16kr: a step recorded inside a first look on a clean show */
  if(_undoStack.length>50){ _undoStack.shift(); _lbRedoKept=null; }
  _redoStack=[];
  _syncUndoButtons(true);
}
// 16fo: push a PRE-mutation snapshot only if the state actually changed — lets
// live inputs (opacity slider, border fields) make ONE undo step per edit
// instead of one per keystroke, and skips no-op commits entirely.
function pushUndoFrom(snap){
  if(!snap||_lbSameShow(snap,_snapshot())) return;
  if(!_undoStack.length||!_lbSameShow(_undoStack[_undoStack.length-1],snap)){ _undoStack.push(snap); if(_undoStack.length>50)_undoStack.shift(); }   /* 16ks: never the same step twice */
  _redoStack=[]; _lbRedoKept=null;
  _syncUndoButtons(true);
}
/* 16ks: Undo / Redo restore DATA only (see _lbViewStateGet) and a press never does nothing: steps equal to the show as
   it stands are dropped on the way. */
function _lbRestoreData(s){
  const view=_lbViewStateGet();
  screens=s.screens;presets=s.presets;dsms=s.dsms||[];customLibrary=s.customLibrary||[];
  if(typeof _fsTrashSync==='function') _fsTrashSync();   /* 16lo-delwin: a file deleted from any page (the I/O Patch, Wire, the table,
     a Remove list) gets its file and its stored copy back on the Undo itself; only the Video tab's draw did that (VPADV A7), so after
     an Undo on another page the file had no picture / video and no stored copy until the Video tab drew again. Redo takes it away. */
  if(typeof _fsMediaRehydrate==='function')_fsMediaRehydrate();customTypes=(s.customTypes&&typeof s.customTypes==='object')?s.customTypes:{machines:[],devices:[]};
  contentColors=(s.contentColors&&typeof s.contentColors==='object')?s.contentColors:{};   /* 16kt-colours: Undo / Redo cover the show's content colours */
  multiviewers=Array.isArray(s.multiviewers)?s.multiviewers:[];
  if(typeof _mvPicFill==='function') _mvPicFill();   /* 16la-wire-mv (N): a step without a picture (this build never records one) gets one */
  sources=Array.isArray(s.sources)?s.sources:[];
  ioDests=Array.isArray(s.ioDests)?s.ioDests:[];
  ioNums=_lbnNorm(s.ioNums);   /* 16lc-vpcards-fix (E2) */
  if(Array.isArray(s.srcOrder)) srcOrder=s.srcOrder.slice();   /* 16lo-srcorder */
  wireLayout=(s.wireLayout&&typeof s.wireLayout==='object')?s.wireLayout:{};
  wireThumbnails=(s.wireThumbnails&&typeof s.wireThumbnails==='object')?s.wireThumbnails:{};
  _lbWireSettingsData(s.wireSettings||null);
  wireAdvanced=(s.wireAdvanced&&typeof s.wireAdvanced==='object')?s.wireAdvanced:{sources:[],dests:[],dsms:[],wires:[],routers:[],customSources:[],customDests:[],customDsms:[]};
  _lbViewStateApply(view,s.ioAdvanced&&s.ioAdvanced.pages);   /* the user's I/O view and page tab (16hm), folded presets, Wire page tab */
  sel=null;selDSM=null;
  /* Close open property panels / pickers: they hold references to the pre-undo objects and would silently edit dead state. */
  lbSay('the show was put back');
  scheduleRender();
  _syncUndoButtons();
}
/* steps on top that equal the show as it stands would undo nothing: they go. When the step that cleared Redo goes this
   way (the click changed nothing after all) and nothing else happened since, Redo comes back with it. */
function _lbDropEmptySteps(cur){
  while(_undoStack.length&&_lbSameShow(_undoStack[_undoStack.length-1],cur)) _undoStack.pop();
  const k=_lbRedoKept; _lbRedoKept=null;
  if(k&&k.stack===_undoStack&&!_redoStack.length&&_undoStack.length===k.n&&(k.n?_undoStack[k.n-1]:null)===k.top&&_lbSameShow(k.snap,cur)) _redoStack=k.redo;
}
function doUndo(){
  const cur=_snapshot();
  _lbDropEmptySteps(cur);
  if(!_undoStack.length){ _syncUndoButtons(cur); return; }
  const _kzS=JSON.parse(_undoStack[_undoStack.length-1]); if(_kzStepNoScreen(_kzS)){ _syncUndoButtons(cur); return; }   /* 16kz-refresh (L1): never a show with no screen */
  _redoStack.push(cur);
  _undoStack.pop(); _lbRestoreData(_kzS);
}
function doRedo(){
  const cur=_snapshot();
  _lbDropEmptySteps(cur);
  while(_redoStack.length&&_lbSameShow(_redoStack[_redoStack.length-1],cur)) _redoStack.pop();
  if(!_redoStack.length){ _syncUndoButtons(cur); return; }
  const _kzS=JSON.parse(_redoStack[_redoStack.length-1]); if(_kzStepNoScreen(_kzS)){ _syncUndoButtons(cur); return; }   /* 16kz-refresh (L1) */
  if(!_undoStack.length||!_lbSameShow(_undoStack[_undoStack.length-1],cur)) _undoStack.push(cur);
  _redoStack.pop(); _lbRestoreData(_kzS);
}
/* once an action has settled (the undo safety net calls this at the end of every gesture): a step on top that equals
   the show as it stands would undo nothing, so it goes. Not while a press is held or a question is still open. */
function _lbUndoTidy(){
  try{
    if((!_undoStack.length&&!_lbRedoKept)||_lbUN.down||lbSay('is a question open?')) return;
    const cur=_snapshot();
    _lbDropEmptySteps(cur);
    _syncUndoButtons(cur);
  }catch(e){}
}
function _lbUNStrip(o){ (o.presets||[]).forEach(function(p){ if(p) _LB_VIEW_KEYS.eachPreset.forEach(function(k){ delete p[k]; }); }); if(o.wireSettings) _LB_UN_VIEW_KEYS.forEach(function(k){ delete o.wireSettings[k]; }); if(o.ioAdvanced) _LB_VIEW_KEYS.ioAdvanced.forEach(function(k){ delete o.ioAdvanced[k]; }); return JSON.stringify(o); }   /* 16ks: reads the ONE list */
function _lbUNSameContent(a,b){ try{ var A=JSON.parse(a), B=JSON.parse(b); if((((A.wireAdvanced||{})._activePageId)||'')!==(((B.wireAdvanced||{})._activePageId)||'')) return true; return _lbUNStrip(A)===_lbUNStrip(B); }catch(e){ return false; } }
function _lbUNOpen(kind,el){ var n=_undoStack.length; return {kind:kind,el:el||null,snap:_snapshot(),stack:_undoStack,n:n,top:n?_undoStack[n-1]:null,saved:_savedState,pages:lbSay('which pages are open?'),dlg:lbSay('is a question open?')}; }
function _lbUNSettle(t){ try{ _lbUNSettle0(t); }finally{ if(t) _lbUndoTidy(); } }   /* 16ks */
function _lbUNSettle0(t){
  if(!t) return;
  try{
    if(_undoStack!==t.stack||_savedState!==t.saved){ _lbUN.last=null; return; }
    if(typeof _scheduleDirtyCheck==='function') _scheduleDirtyCheck();
    /* the answer to a question the last gesture raised ("Keep your layout?") belongs to that gesture's step */
    var follow=!!(t.dlg&&_lbUN.last&&_lbUN.last.asked&&_lbUN.last.covered);
    var n=_undoStack.length, top=n?_undoStack[n-1]:null, cur=_snapshot(), pushed=(n!==t.n||top!==t.top), covered=pushed||follow;
    if(cur!==t.snap){
      if(typeof scheduleAutoSave==='function') scheduleAutoSave();
      if(lbSay('which pages are open?')===t.pages&&!_lbUNSameContent(t.snap,cur)){
        if(!pushed){ if(!follow){ pushUndoFrom(t.snap); covered=true; } }
        else if(((n===t.n+1)||(n===t.n&&n>=50))&&top!==t.snap&&(top===cur||t.kind==='fld')){ _undoStack[n-1]=t.snap; }
      }
    }
    var dlgNow=lbSay('is a question open?');
    if(t.dlg&&dlgNow&&cur===t.snap&&!pushed) return;
    _lbUN.last={covered:covered,asked:dlgNow&&(!t.dlg||follow||pushed||cur!==t.snap)};
  }catch(e){}
}
function _lbUNCloseKey(){ if(_lbUN.keyT){ clearTimeout(_lbUN.keyT); _lbUN.keyT=0; } var t=_lbUN.key; _lbUN.key=null; _lbUNSettle(t); }
function _lbUNCloseFld(){ var t=_lbUN.fld; _lbUN.fld=null; _lbUNSettle(t); }
function _lbUNClosePtr(){ var t=_lbUN.ptr; _lbUN.ptr=null; _lbUNSettle(t); }
function _lbUNFieldTx(el){ if(_lbUN.fld&&_lbUN.fld.el===el) return; if(_lbUN.fld) _lbUNCloseFld(); _lbUN.fld=_lbUNOpen('fld',el); }

function _markDirty(){
  if(!_isDirty){
    _isDirty=true;
    _updateDirtyIndicator();
    scheduleAutoSave();
  }
}
function _dirtyStateString(){
  try{ var st=getProjectState(); st.canvasW=0; st.canvasH=0;
    if(typeof st.showVenue==='string'&&/^\s*n\/a\s*$/i.test(st.showVenue)) st.showVenue='';   /* 16ks-merge-u4: exact, so "NA" typed by hand is an edit */   /* unsaved-16ks3: a blank venue and the "N/A" the app fills in for a blank one (Quick Setup, the Show card, a venue typed and deleted again in Wire) are the same venue: every reader shows N/A for both. The file is written as before */
    return JSON.stringify(st,function(k,v){
      if(_LB_VIEW_KEYS.eachPreset.indexOf(k)>=0) return undefined;   /* shell-toolbar: Collapse all / Expand all lit the unsaved marker for good */
      var drop=(this===st&&v&&typeof v==='object')?_LB_DIRTY_VIEW_KEYS[k]:null;
      if(!drop) return v;
      var c={}; Object.keys(v).forEach(function(n){ if(drop.indexOf(n)<0) c[n]=v[n]; }); return c;
    }); }
  catch(e){ return null; }
}
function _captureCleanBaseline(){ _savedState=_dirtyStateString(); _savedAlso=[]; _savedAlsoTick=false; try{ if(typeof _lbSaving!=='undefined') _lbSaving.length=0; }catch(e){} }   /* 16ks-merge-u4: a write still running belongs to the show that was open */
function _lbShowIsClean(){ if(_savedState===null) return false; var now=_dirtyStateString(); return now!==null&&(now===_savedState||_savedAlso.indexOf(now)>=0); }
function _lbStillClean(){
  var now=_dirtyStateString(); if(now===null) return;
  if(now!==_savedState){
    var old=_savedState, i=_savedAlso.indexOf(now); if(i>=0) _savedAlso.splice(i,1);
    /* one draw can fill in a dozen colours: keep the baseline from before that draw, not every step in between */
    if(!_savedAlsoTick){ _savedAlso.push(old); if(_savedAlso.length>12) _savedAlso.shift(); _savedAlsoTick=true; Promise.resolve().then(function(){ _savedAlsoTick=false; }); }
    _savedState=now;
    /* the undo net reads _savedState to notice a show being opened or saved in the middle of a gesture: this is neither */
    try{ [_lbUN.ptr,_lbUN.fld,_lbUN.key].forEach(function(t){ if(t&&t.saved===old) t.saved=now; }); }catch(e){}
  }
  if(_isDirty){ _isDirty=false; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
}
/* an undo step recorded INSIDE a first look on a clean show (page 1 is built under its own undo step) is still the saved show */
function _lbKeepAlso(){ var now=_dirtyStateString(); if(now===null) return;
  if(_lbLookOnSaved>0&&now!==_savedState&&_savedAlso.indexOf(now)<0){ _savedAlso.push(now); if(_savedAlso.length>12) _savedAlso.shift(); }
  _lbSaving.forEach(function(t){ if(t.look>0&&now!==t.base&&t.also.indexOf(now)<0){ t.also.push(now); if(t.also.length>12) t.also.shift(); } }); }
function _lbSaveBegin(){ var t={base:_dirtyStateString(),also:[],look:0,tick:false}; _lbSaving.push(t); if(_lbSaving.length>8) _lbSaving.shift(); return t; }
function _lbSaveEnd(t,ok){ /* 16ks-merge-u4 */
  var i=_lbSaving.indexOf(t); if(i>=0) _lbSaving.splice(i,1); else if(t) return;   /* a token of a show that was closed while it was writing: that file is not this show */
  if(!ok) return;
  _lbFromDraft=false;   /* 16kt-canvas-draft-fix: the show is in a file now */
  if(t&&typeof t.base==='string'){ var _old=_savedState; _savedState=t.base; _savedAlso=t.also; _savedAlsoTick=false;
    /* a gesture open across the write (the cursor in a name box, a held key, a pointer) keeps its mark, so its commit is still seen */
    try{ [_lbUN.ptr,_lbUN.fld,_lbUN.key].forEach(function(g){ if(g&&g.saved===_old) g.saved=_savedState; }); }catch(e){} }
  else { _isDirty=false; _captureCleanBaseline(); }
  _recomputeDirty();
  if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator();
}
function _lbSavingAt(){ if(!_lbSaving.length) return []; var now=_dirtyStateString(); if(now===null) return []; return _lbSaving.filter(function(t){ return now===t.base||t.also.indexOf(now)>=0; }); }
function _lbSavingMove(list){
  if(!list.length) return; var now=_dirtyStateString(); if(now===null) return;
  list.forEach(function(t){
    if(now===t.base) return;
    var i=t.also.indexOf(now); if(i>=0) t.also.splice(i,1);
    if(!t.tick){ t.also.push(t.base); if(t.also.length>12) t.also.shift(); t.tick=true; Promise.resolve().then(function(){ t.tick=false; }); }
    t.base=now;
  });
}
/* LOOKING IS NOT A CHANGE, second pass (patch unsaved-16kr2). Same owner's decision, the writes the first pass missed:
   - _lbNotAChange(fn,get,set) is the SAME helper for an automatic follow-up that runs inside EVERY draw (Wire Advanced:
     switcher cells, patch tile titles, old cable endpoints, dead cables; I/O Patch Advanced: the automatic B twin and
     page 1 coming back to Simple). `get` returns the small part of the show fn may write, `set` puts a value back in
     that place. Cost: one small JSON per draw. The full unsaved comparison runs only when fn really wrote something,
     and then asks the same question as always: was the show, WITHOUT this automatic write, the saved show? If so the
     baseline moves along; if not nothing is re-captured and Save is lit by the exact comparison. fn must hold no user
     edit and record no undo step.
   - What follows from renaming a destination, AUX or multiviewer is written WITH the rename (same edit, same undo
     step): _lbRenamedDest. The draws keep their sync, through the helper, for shows saved by older builds. */
function _lbNotAChange(fn,get,set){
  if(typeof get==='function'&&typeof set==='function'){ var a=_lbPart(get); if(a!==null){ var r=fn(); _lbNotAChangeDone(a,get,set); return r; } }
  var clean=_lbShowIsClean(), pend=_lbSavingAt(), look=clean||pend.length>0;   /* unsaved-16ks3: pend = saves being written whose text is the show as it is now */
  if(look) _lbCleanLook++; if(clean) _lbLookOnSaved++; pend.forEach(function(t){ t.look++; });
  try{ return fn(); } finally{ if(look) _lbCleanLook--; if(clean){ _lbLookOnSaved--; _lbStillClean(); } pend.forEach(function(t){ t.look--; }); _lbSavingMove(pend); } }
function _lbPart(get){ try{ var v=JSON.stringify(get()); return (typeof v==='string')?v:null; }catch(e){ return null; } }
function _lbNotAChangeDone(a,get,set){
  var b=_lbPart(get); if(b===null||b===a) return false;   /* the usual draw: nothing written, nothing compared */
  var live=get(), clean=false, pend=[];
  try{ set(JSON.parse(a)); clean=_lbShowIsClean(); pend=_lbSavingAt(); } finally{ set(live); }   /* the show as it was immediately before the write; the live objects go straight back */
  if(clean) _lbStillClean(); else _recomputeDirty();
  _lbSavingMove(pend);   /* unsaved-16ks3: the same question for a save that is being written */
  return clean;
}
function _recomputeDirty(){
  if(_savedState===null) return;            // no baseline yet → leave _isDirty as-is
  var now=_dirtyStateString(); if(now===null) return;
  var d=(now!==_savedState&&_savedAlso.indexOf(now)<0);
  if(d!==_isDirty){ _isDirty=d; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); }
}
function _scheduleDirtyCheck(){ clearTimeout(_dirtyCheckTimer); _dirtyCheckTimer=setTimeout(_recomputeDirty,350); }
