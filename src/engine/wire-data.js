/* ═══ engine/wire-data.js ═══ the Wire drawings as data: pages, tiles, cables, routers, switchers, Simple's layout, hand-made cards, clean-ups ═══ */
// 16iu: the last page is always a spare — once it holds anything, the next one appears (up to 25), the I/O Patch rule.
const _WIRE_ADV_MAX_PAGES = 25;
/* ══ 16ld-tools (X) (Omar 2026-09-30 ~11:45, his mockup of a "RANDOM SWITCHER" router tile: "all the tools i want to update to add an
   image ... that can be changed out at any time, the name placed it should make the thumbnail if no image is used ... all tools should
   get a talller head to add images the same size has the tiles. this will work on both simple and advance. the left hand side is the
   name center and the edit pencil first. i also want the top bar of the tiles to pick a color from the uploaded logo uploaded or select
   a random color if none is uploaded"; the picture "Like the mockup" (on the RIGHT), the colour on "The whole header bar").
   EVERY Wire tool tile (Advanced: a router, a switcher, a tile made from an I/O Patch page, a converter, a network switch; Simple: the
   Generic Router, so Advanced page 1's router built from it too) has a TALLER header bar, _WTL_HDR = 110 (a tile's height; the router's
   title bar was 56, a converter's / switch's 44):
   - LEFT: the edit pencil first, then the tool's name, centred in the bar's height (a router's / switcher's pencil resizes it, as it
     did from the bar's right end; a converter's, a switch's and Simple's router's pencil puts the cursor in the name box; a tile named
     by its I/O Patch page shows its lock there instead, its name is set on that page);
   - RIGHT: a PICTURE BOX, a Wire tile's picture (110 x 62, 13 in from the right end, drawn in the drawing like the tiles' pictures,
     so it prints): the uploaded image, else the tool's NAME on the tool's colour; the upload icon on it; a click uploads or replaces an
     image at any time (the resize _wireUploadThumbnail uses: 240 x 140 at most, JPEG .85), one undo step, Save lit; the x on a
     hovered picture removes it (one undo step);
   - THE WHOLE BAR in the tool's colour: with an image, the image's dominant colour (_wireDominantColor, as a source upload); without
     one, the tool's palette colour: a random _WIRE_COLOR_PALETTE colour stored when the tool is made, or, for a tool made before this
     build (and Simple's router, which is never "made"), a palette colour worked out from its id: nothing is written and nothing
     re-rolls when a show opens or the drawing redraws. The name, the pencil and the picture's name are white or black, whichever
     reads better on that colour (at least 4.58:1).
   DATA on the tool: color (its palette colour), pic (the image, a data URL), picColor (the image's dominant colour); Simple's router
   keeps pic / picColor in wireSettings.simple, next to its typed title. Rows, ports, counts, cables, the tile's width and every rule
   are unchanged: a router's rows and their points sit 54 px lower (a converter's / switch's 66), on screen, in every sheet and in
   every hit-test (_WTL_RT_TOP, _WTL_DV_TOP). ══ */
/* 16ld-fix (X2) (Omar 2026-09-30 ~17:10, after the tool-header pictures: "the image thumbnail on the tools should be has big has the
   source size and the I/O Patch they are way smaller in the preview photos. so that needs to be bigger"): the picture box was a
   canvas tile's picture, 110 x 62, which is the size of a source card's and an I/O Patch card's picture only at 100 % zoom, so on a
   drawing zoomed out it showed far smaller than them (his mockup, made at about 2/3 zoom, has it about 172 x 96). It is 176 x 99 now,
   the card picture's shape 1.6 times over (at 62.5 % zoom it is on screen exactly the cards' 110 x 62), 13 in from the right end and
   13 down like a tile's picture; the header grows to fit it, 125 high (13 + 99 + 13): a router's rows start at 213, a converter's /
   a switch's at 161. */
/* 16ld-fix2 (X2 REPLACED) (Omar 2026-09-30 21:45, after the 176 x 99 tool pictures: "Longer tool names let make this half the logo size
   then to save on space"; he confirmed it is the TOOL'S picture box): every tool's picture box was HALF a Wire source tile's picture box
   (55 x 31) in a header back at its old height (56; a converter's / network switch's 44). */
/* 16lc-picsize (Omar 2026-10-02, after testing v0.8.0, his pictures of a switcher's and a router's small box next to the LED LEFT /
   LED RIGHT tiles: "everything looks good minus the size, they should match the image size of the tiles, the converters being this
   current smaller size it fine"): the picture box of a ROUTER (every size), a SWITCHER, a tile made from an I/O PATCH page, a NETWORK
   SWITCH and Simple's GENERIC ROUTER (so Advanced page 1's router built from it) is a Wire tile's picture box again, _WTL_PW x _WTL_PH =
   110 x 62 (a source tile's and a destination tile's on the same drawing), 13 in from the right end and 13 down like a tile's, with a
   tile picture's look (_wtlPicSVG). Their header grows to hold it: _WTL_HDR 88 (13 + 62 + 13), so a router's rows start at 176 (were 144)
   and a network switch's at 124 (were 80). A CONVERTER keeps 16ld-fix2's half-size box (_WTL_PW_S x _WTL_PH_S, 55 x 31) and its 44 bar
   (_WTL_HDR_D): it is drawn exactly as before. A show saved with the smaller headers makes room once (_wtlSettle). */
const _WTL_HDR = 88, _WTL_HDR_D = 44, _WTL_RT_TOP = _WTL_HDR + 44 + 44, _WTL_PW = 110, _WTL_PH = 62, _WTL_PW_S = 55, _WTL_PH_S = 31, _WTL_IN = 13;
/* 16ld-fix (A4 / B2, both attackers 2026-09-30: a network switch's name was cut to "NETGEAR ..." on its tile, on the Wire sheet and in
   the Look Book, and with a logo in the picture box the full name showed nowhere): the name in the bar is shown in its own block
   (.wtl-nm-show); the one-line box you type in lies over it and shows while it has the focus (it is not printed: .wtl-ui).
   16ld-fix2 (X2, Omar 21:45: "Longer tool names let make this half the logo size then to save on space"): the half-size picture gives
   the name its width back (beside the pencil: 164 px on the 300-wide network switch, 16ld-fix: 79 under the pencil at 9 px; 304 on a
   converter, was 183; 684 on a router, was 563) and the
   name is drawn at the bar's own size again (18 px on a router / switcher / I/O Patch page tile / the Generic Router, 15 px on a
   converter / network switch; never smaller): in full on one line, or on two where one is too short; a name longer than two lines is
   cut with ... at the end of the second and the WHOLE name is the tooltip of the name (o.tip is added to it). 16ld-fix's _wtlNameFit
   (three lines, letters down to 9 px) is gone. */
const _SLB = { TW: 260, TH: 110, GAP: 20, STEP: 130, HUB_GAP: 180, PAD: 30, SEC: 44, RW: 820, TOP: _WTL_RT_TOP, ROW: 44 };   /* 16ld-tools: TOP was 144 (a 56 px title) */
var _LBF_WC_DEF={wcdst:'#0e7490',wcaux:'#2d8a5e'};   /* the colour a hand-made destination / AUX card and its tiles had before one was picked */
const _WTL_HEX = /^#[0-9a-f]{6}$/i;
/* the router's title: Generic Router until the user types a name (wireSettings.simple.title, _wireSetHubName: one undo step);
   a name cleared reads Generic Router again. The name an older show gave its switcher (wireSettings.hub.name) is not read. */
const _SLB_TITLE = 'Generic Router';
/* 4. removed from Wire Advanced and the I/O Patch Advanced pages */
function _bdReleaseOut(pg,r,k){
  var cnt=r.outC||r.size||(Array.isArray(r.outputs)?r.outputs.length:0)||1;
  if(!Array.isArray(r.outputs)||k<0||k>=cnt) return;
  if(cnt<=1){ var c=r.outputs[k]; if(c){ c.name=''; c.pt=''; c.assignedInput=null; c.wireId=null; c.auto=true; c.ptAuto=true; } return; }   /* a tile keeps one row */
  r.outputs.splice(k,1); r.outC=cnt-1;
  if(typeof _wireAdvRouterPad==='function') _wireAdvRouterPad(r);
  if(typeof _wireAdvRouterRelabel==='function') _wireAdvRouterRelabel(r);
  var re=/^rop:([^:]+):(\d+)$/, remap=function(x){ var m=re.exec(x||''); if(!m||m[1]!==r.id) return x; var j=parseInt(m[2],10); return j>k?('rop:'+r.id+':'+(j-1)):x; };
  (pg.wires||[]).forEach(function(w){ if(w){ w.fromId=remap(w.fromId); w.toId=remap(w.toId); } });
}
function _bdDropWirePage(pg,sid,patchGone){
  if(!pg||typeof pg!=='object') return;
  var inst={}, n=0; (Array.isArray(pg.dests)?pg.dests:[]).forEach(function(d){ if(d&&d.refId===sid){ inst[d.id]=1; n++; } });
  var wires=Array.isArray(pg.wires)?pg.wires:[];
  var hit=function(id){ if(typeof id!=='string') return false; var p=id.split(':'); return (p[0]==='adst'||p[0]==='adp')&&!!inst[p[1]]; };
  var feed=[], hubs={}, _dvs=[];   /* 16kx-r3 (L): _dvs = the devices that sent it a cable */ (Array.isArray(pg.routers)?pg.routers:[]).forEach(function(r){ if(_bdShowHub(pg,r)) hubs[r.id]=1; });   /* 16kx-r2fix: read before its tile goes */
  if(n){
    wires.forEach(function(w){ if(!w) return; var a=hit(w.toId), b=hit(w.fromId); if(!a&&!b) return; var m=/^rop:([^:]+):(\d+)$/.exec(a?w.fromId:w.toId); if(m) feed.push([m[1],parseInt(m[2],10)]); else { var _dv=_bdDevOf(a?w.fromId:w.toId); if(_dv) _dvs.push(_dv); } });
    pg.dests=pg.dests.filter(function(d){ return !(d&&inst[d.id]); });
    pg.wires=wires=wires.filter(function(w){ return !(w&&(hit(w.toId)||hit(w.fromId))); });
    wires=_bdDropDevs(pg,wires,_dvs,feed);   /* 16kx-r3 (L): a converter that fed only it goes, what fed it is freed below */
  }
  var used=function(rid,k){ var p='rop:'+rid+':'+k; return wires.some(function(w){ return w&&(w.fromId===p||w.toId===p); }); };
  var rel={};
  feed.forEach(function(f){ var key=f[0]+':'+f[1]; if(!rel[key]&&!used(f[0],f[1])) rel[key]=f; });
  (Array.isArray(pg.routers)?pg.routers:[]).forEach(function(r){
    if(!r) return;
    var ks=Object.keys(rel).filter(function(key){ return rel[key][0]===r.id; }).map(function(key){ return rel[key][1]; });
    var pgone=null;
    if(patchGone&&(r.patchUid||r.patchPage)) patchGone.forEach(function(g){ if((r.patchUid&&r.patchUid===g.uid)||(!r.patchUid&&r.patchPage===g.id)) pgone=g.names; });
    if(pgone){ var seen={}; (r.outputs||[]).forEach(function(c,k){ if(!c||k>=(r.outC||r.size||0)) return; var nm=String(c.name||'').trim().toLowerCase(), rk=seen[nm]=(seen[nm]||0)+1; if(Array.isArray(pgone[nm])&&pgone[nm].indexOf(rk-1)>=0&&!used(r.id,k)&&ks.indexOf(k)<0) ks.push(k); }); }   /* 16kx-r2fix: its own row among rows of its name */
    var shrink=!!(r.patchUid||r.patchPage)||!!hubs[r.id]; ks.sort(function(a,b){ return b-a; }).forEach(function(k){ if(shrink) _bdReleaseOut(pg,r,k); else _bdFreeOut(r,k); });   /* 16kx-r2fix: a tile added by hand keeps its ports */
  });
}
function _bdSeedDropWire(seed,sid,pre,post){
  try{ var a=JSON.parse(seed); if(!Array.isArray(a)||!Array.isArray(a[1])) return seed;
    a[1]=a[1].filter(function(x){ return String(x).indexOf(sid+'=')!==0; });
    if(a[3]&&typeof a[3]==='object'){ ['in','out','loose'].forEach(function(k){ if(Array.isArray(a[3][k])) a[3][k]=a[3][k].filter(function(p){ return (Array.isArray(p)?p[0]:p)!=='dst:'+sid; }); }); }   /* 16lb-simple: the cable plan (4th part) loses it too */
    if(pre&&post&&JSON.stringify(a[0])===pre) a[0]=JSON.parse(post);
    return JSON.stringify(a); }catch(e){ return seed; }
}
/* the show's own switcher (see 3), read before the backdrop's tile goes */
function _bdShowHub(pg,r){
  if(!r||r.kind!=='switcher'||r.patchUid||r.patchPage) return false;
  var hub=String((typeof _wireHubName==='function'&&_wireHubName())||'').trim().toUpperCase(), t=String(r.title||'').trim().toUpperCase();
  var hub0=String((wireSettings&&wireSettings.hub&&wireSettings.hub.name)||'').trim().toUpperCase();   /* 16lb-simple: the name a show gave its switcher before (a page 1 built then carries it) */
  if(t!=='SWITCHER I/O'&&t!=='GENERIC ROUTER'&&!(hub&&t===hub)&&!(hub0&&t===hub0)) return false;   /* the title it was built with: SWITCHER I/O or the switcher's name from Wire before 16lb-simple; GENERIC ROUTER or the name typed on Simple's router since */
  var ord={}, n=0; (Array.isArray(screens)?screens:[]).forEach(function(s){ if(s) ord[s.id]=n++; }); (typeof dsms!=='undefined'&&Array.isArray(dsms)?dsms:[]).forEach(function(d){ if(d) ord[d.id]=n++; });
  var ref={}; [].concat(Array.isArray(pg.dests)?pg.dests:[],Array.isArray(pg.dsms)?pg.dsms:[]).forEach(function(d){ if(d&&d.id) ref[d.id]=d.refId; });
  var wires=Array.isArray(pg.wires)?pg.wires:[], cnt=r.outC||r.size||0, last=-1, rest=false, any=false;
  for(var k=0;k<cnt;k++){
    var p='rop:'+r.id+':'+k, to=wires.filter(function(w){ return w&&w.fromId===p; }), idx=null;
    if(to.length===1){ var m=/^(adst|adp|adsm):(.+)$/.exec(_bdHubEnd(pg,to[0].toId||'',0)||'');   /* 16kx-r3 (L): a row that reaches its destination through converters, or its backup input, is that destination's row */ if(m&&ref[m[2]]!=null&&ord[ref[m[2]]]!=null) idx=ord[ref[m[2]]]; }
    if(idx===null){ rest=true; continue; }
    if(rest||idx<=last) return false;   /* the show's rows come first, in the show's order */
    last=idx; any=true;
  }
  return any;
}
/* a router or switcher you added: the port that fed the backdrop is left empty, nothing moves */
function _bdFreeOut(r,k){ var c=Array.isArray(r.outputs)?r.outputs[k]:null; if(c){ c.name=''; c.pt=''; c.assignedInput=null; c.wireId=null; c.auto=true; c.ptAuto=true; } }
/* the open Wire page's parked copy (it is saved in the show file) is the page itself */
function _bdParkedFollows(){
  var pd=wireAdvanced._pageData, act=wireAdvanced._activePageId, d=(pd&&act)?pd[act]:null;
  if(!d||typeof d!=='object'||d===wireAdvanced) return;
  ['sources','dests','dsms','wires','routers','devices'].forEach(function(k){ if(Object.prototype.hasOwnProperty.call(d,k)) d[k]=wireAdvanced[k]; });
}
/* (L) Wire: the device a cable end belongs to (a converter's or a network switch's port, or the device itself) */
function _bdDevOf(id){ var m=/^(?:dvi|dvo):([^:]+):\d+$/.exec(id||'')||/^device:(.+)$/.exec(id||''); return m?m[1]:null; }
/* (L) the tile a cable end belongs to: a destination's backup input (adp:<tile>:<n>) is that destination's tile */
function _bdHubTile(id){ return String(id||'').replace(/^adp:/,'adst:').replace(/^(adst|adsm):([^:]+):\d+$/,'$1:$2'); }
/* (L) where a switcher row's cable ends: through converters (a chain of them) that send everything to one tile, that tile */
function _bdHubEnd(pg,id,depth){
  var did=_bdDevOf(id); if(!did||depth>8) return _bdHubTile(id);
  var ends={}; (Array.isArray(pg.wires)?pg.wires:[]).forEach(function(w){ if(w&&_bdDevOf(w.fromId)===did&&_bdDevOf(w.toId)!==did) ends[_bdHubEnd(pg,w.toId,depth+1)]=1; });
  var k=Object.keys(ends); return k.length===1?k[0]:id;
}
/* (L) a device that sent a cable to the backdrop and now sends none goes, with its cables; what fed it joins feed (a switcher /
   router output, freed as a direct feed is) or is looked at the same way (a device before it) */
function _bdDropDevs(pg,wires,cands,feed){
  var devs=Array.isArray(pg.devices)?pg.devices:null; if(!devs||!cands.length) return wires;
  var gone={}, guard=0;
  while(cands.length&&guard++<400){
    var did=cands.shift(); if(!did||gone[did]||!devs.some(function(d){ return d&&d.id===did; })) continue;
    var mine=function(id){ return _bdDevOf(id)===did; };
    if(wires.some(function(w){ return w&&mine(w.fromId)&&!mine(w.toId); })) continue;   /* it still feeds something: it stays, only its cable to the backdrop went */
    gone[did]=1;
    wires.forEach(function(w){ if(!w||!mine(w.toId)||mine(w.fromId)) return; var m=/^rop:([^:]+):(\d+)$/.exec(w.fromId||''); if(m) feed.push([m[1],parseInt(m[2],10)]); else { var o=_bdDevOf(w.fromId); if(o&&!gone[o]) cands.push(o); } });
    wires=wires.filter(function(w){ return !(w&&(mine(w.fromId)||mine(w.toId))); });
  }
  if(Object.keys(gone).length){ pg.devices=devs.filter(function(d){ return !(d&&gone[d.id]); }); pg.wires=wires;
    if(pg===wireAdvanced) lbSay('these tiles left the Wire page',Object.keys(gone).map(function(d){ return 'device:'+d; })); }
  return wires;
}
/* W1: the hand-made source cards whose name is not a show source already, with their C number (Wire's: the card's place in the list) */
function _fuWcList(names){
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{}, arr=Array.isArray(wa.customSources)?wa.customSources:[];
  const have=new Set((names||[]).map(function(n){ return String(n).trim().toLowerCase(); })), out=[];
  arr.forEach(function(c,i){ const k=c&&String(c.name||'').trim().toLowerCase(); if(k&&!have.has(k)){ have.add(k); out.push({c:c,n:i+1}); } });
  return out;
}
/* the writes of a Wire cable pick, without the redraw; false when the object is gone */
function _wireConnWrite(kind,id,v){
  if(kind==='src'||kind==='dest'||kind==='aux'||kind==='mv'){ _sysConnWrite(kind,id,v); return true; }   /* 16la-colour-mv (R): a multiviewer card too */
  if(typeof _wireAdvHelpers==='function') _wireAdvHelpers();
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
  if(kind==='wcustom'||kind==='wcustomd'||kind==='wcustomm'){
    const it=((kind==='wcustom'?wa.customSources:kind==='wcustomd'?wa.customDests:wa.customDsms)||[]).find(function(x){ return x&&x.id===id; }); if(!it) return false;
    it.connectorType=v;
    if(kind==='wcustom'&&typeof _wireCableSpec==='function'){ const sp=_wireCableSpec(v); if(sp) it.wireColor=sp.color; }
    _ipGiveCustom(it);   /* 16la-ip (P); 16la-fix (U3): a hand-made destination / AUX card too, its own IP */
    return true;
  }
  const parts=String(id||'').split(':');
  if(kind==='wsp'&&parts.length>=2){
    const k=parseInt(parts[parts.length-1],10)||0, sid=parts.slice(0,-1).join(':');
    const s=(wa.sources||[]).find(function(x){ return x&&x.id===sid; }); if(!s) return false;
    if(!Array.isArray(s.portConns)) s.portConns=[]; s.portConns[k]=v; _ipGiveInst(s,v); return true;   /* 16la-ip (P) */
  }
  if(kind==='wdev'&&parts.length>=3&&typeof _wireAdvDeviceById==='function'){
    const i=parseInt(parts[parts.length-1],10), side=parts[parts.length-2];
    const p=_wireAdvDevPort(_wireAdvDeviceById(parts.slice(0,-2).join(':')),side,i); if(!p) return false;
    p.conn=v; return true;
  }
  return false;
}
/* Wire: the tiles of a source (ref = its name) / destination ('dst', ref = id) / AUX ('dsm') leave every drawing; forget: it left the show */
function _lbDelWire(k,ref,forget){
  if(typeof _wireAdvEachPage==='function') _wireAdvEachPage(function(pg){
    const f=(k==='src')?'sources':(k==='dst')?'dests':'dsms', arr=Array.isArray(pg[f])?pg[f]:[], n0=arr.length;
    pg[f]=arr.filter(function(x){ return !(x&&((k==='src')?x.name===ref:x.refId===ref)); });
    if(pg[f].length!==n0&&typeof _wireAdvSweepPageWires==='function') _wireAdvSweepPageWires(pg);
  });
  const key=k+':'+ref;
  try{
    const st=_slbState();
    if(st.all[key]){ _slbFreeze(st); _slbMaterialize(st); const M=_slbMw(); _slbUnrow(M,key); _slbSetLoose(M,key,false); if(!Array.isArray(M.off)) M.off=[]; const i=M.off.indexOf(key); if(forget){ if(i>=0) M.off.splice(i,1); } else if(i<0) M.off.push(key); if(typeof wireLayout==='object'&&wireLayout) delete wireLayout[key]; _slbTidy(); }
    else if(forget){ const M=_slbM(); if(M&&Array.isArray(M.off)&&M.off.indexOf(key)>=0){ M.off.splice(M.off.indexOf(key),1); _slbTidy(); } }
  }catch(e){ console.error('[delwin] Wire Simple',e); }
}
function _lbhcWire(kd){ if(kd==='src') _wireAdvAddCustomSource(); else if(kd==='dst') _wireAdvAddCustomDest(); else _wireAdvAddCustomDsm(); }
/* (D4, Omar: "Wire > Advanced hand-made custom cards: I/O standard card too", "same card and resolution menu as everywhere") a hand-made card of
   Wire > Advanced (the + of a section's title) is the I/O Patch card at Wire's size, like every card beside it: the picture (upload, the x
   removes it), the colour bar and the shuffle, the name box with its name list, the resolution box and its menu (Custom resolution..., — Clear —
   (greyed on a destination / AUX: an output's resolution is its size), the sizes used, the list), the cable type, Reset and the trash (each asks
   in the I/O Patch's window), and a number: C1, C2 ... in its section (a hand-made card is not in the I/O Patch, so it has no S / D / A number).
   It keeps its own data (wireAdvanced.customSources / customDests / customDsms) and drags onto the drawing as before. Its controls carry the
   kinds wcsrc / wcdst / wcaux, which the I/O Patch's setters hand to this block (_sysSetMeta, the menus' pick, Reset, the trash, the name box). */
function _lbfWcK(k){ return k==='wcsrc'||k==='wcdst'||k==='wcaux'; }
function _lbfWcKd(k){ return k==='wcsrc'?'src':(k==='wcdst'?'dst':'dsm'); }
function _lbfWcItem(k,id){
  if(typeof _wireAdvHelpers==='function') _wireAdvHelpers();
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{}, arr=(k==='wcsrc')?wa.customSources:((k==='wcdst')?wa.customDests:wa.customDsms);
  return (Array.isArray(arr)?arr:[]).find(function(x){ return x&&x.id===id; })||null;
}
/* Reset on a hand-made card: its cable type, a source its resolution too. false = there was nothing */
function _lbfWcClear(it,src){ if(!(it.connectorType||(src&&it.resolution))) return false; _sysWithUndo(function(){ it.connectorType=''; if(src) it.resolution=''; }); _isDirty=true; lbSay('show whether it is saved'); scheduleAutoSave(); return true; }
/* a hand-made card's own field, written WITHOUT an Undo step of its own (the caller makes the one step); true when something changed. A
   source's name stays unique and its tiles on every page follow it (as _wireAdvSetCustomField), its picture too; a destination / AUX name a
   show output has is refused (16kz-refresh L4); a cable type gives a source its cable colour and the card its IP (16ej, 16la-ip) */
function _lbfWcSet(k,id,field,value){
  const it=_lbfWcItem(k,id); if(!it) return false; const kd=_lbfWcKd(k);
  if(field==='name'){
    let v=String(value==null?'':value).trim(); if(!v) return false;
    if(kd!=='src'&&_kzWireNameRefused(it,v)) return false;
    if(kd==='src'&&_lbwSrcClash(it,v)) return false;   /* 16lc-vpcards-fix (W) */
    if(_lbwWcClash(kd,it,v)) return false;   /* 16lp-wcnames */
    v=_wireAdvUniqueCustomName(v,id,kd); if(v===it.name) return false;
    if(kd==='src'){
      const old=it.name;
      _wireAdvEachPage(function(pg){ (pg.sources||[]).forEach(function(s){ if(s&&s.name===old) s.name=v; }); });
      if(typeof wireThumbnails==='object'&&wireThumbnails&&wireThumbnails['src:'+old]&&!wireThumbnails['src:'+v]){ wireThumbnails['src:'+v]=wireThumbnails['src:'+old]; delete wireThumbnails['src:'+old]; }
    }
    const was=kd==='src'?[it.name,srcColour(it.name)]:null; if(was) _srcNew(v); it.name=v; if(was) _srcColourStays(was[0],was[1]);   /* a layer that still has the old name keeps its colour */
    if(kd==='src'&&_srcIsType(v)) _srcPut(it,{wireColor:_srcHex(srcGet(v).colour)});   /* 16mb-onecol: named like a type (TIMER), it has the type's colour, as its layers */
  } else if(field==='resolution'){
    if(kd==='src'){ const v=String(value==null?'':value).trim(); if(v===String(it.resolution||'')) return false; _srcPut(it,{resolution:v}); if(typeof _bgsResFollow==='function') _bgsResFollow(it.name); }   /* 16li-fix (A4) */
    else { const m=/^(\d{2,5})\s*[x×X*]\s*(\d{2,5})$/.exec(String(value==null?'':value).trim()); if(!m) return false; const w=parseInt(m[1],10), h=parseInt(m[2],10); if(w===it.w&&h===it.h) return false; if(k==='wcaux'&&_auxSizeRefused(w,h)) return false; it.w=w; it.h=h; }   /* 16lq-auxsize */
  } else if(field==='connectorType'){
    const v=String(value==null?'':value); if(v===String(it.connectorType||'')) return false;
    it.connectorType=v;
    if(typeof _ipGiveCustom==='function') _ipGiveCustom(it);
  } else return false;
  _isDirty=true; lbSay('show whether it is saved');
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  return true;
}
/* the colour bar and the shuffle (a random palette colour, another than its own): one Undo step (_wireAdvSetCustomField's) */
function _lbfWcColour(k,id,v){
  const it=_lbfWcItem(k,id); if(!it) return;
  const cur=it.wireColor||_LBF_WC_DEF[k]||_WIRE_COLOR_PALETTE[0];
  if(!v){ v=_wireRandomPaletteColor(); for(let t=0;t<8&&v===cur;t++) v=_wireRandomPaletteColor(); }
  if(v===it.wireColor) return;
  _wireAdvSetCustomField(_lbfWcKd(k),id,'wireColor',v);
}
function _lbnMoveRow(name,n){
  const M=_slbM(); if(!M||!M.rows||!Array.isArray(M.rows.in)) return;
  const key='src:'+name, a=M.rows.in, i=a.indexOf(key), t=n-1; if(i<0||i===t) return;
  if(t<a.length&&a[t]) return;   /* another cable is on that input: this one stays where it is */
  while(a.length<=t) a.push('');
  _slbForgetCable(_slbCableKey(key,i)); a[i]=''; a[t]=key;
}
// Helper used by every renderer + drag handler to look up the user's
// custom midX nudge for an orthogonal/curved wire.  Simple wires are
// keyed by `simple:<from>→<to>`, advanced wires by `adv:<wireId>`.
function _wireGetEdgeOffset(edgeKey){
  if(!edgeKey) return 0;
  if(edgeKey.indexOf('simple:') === 0){
    if(!wireSettings || !wireSettings.edgeOffsets) return 0;
    return parseFloat(wireSettings.edgeOffsets[edgeKey]) || 0;
  }
  if(edgeKey.indexOf('adv:') === 0){
    if(!wireAdvanced || !Array.isArray(wireAdvanced.wires)) return 0;
    const wire = wireAdvanced.wires.find(w => w.id === edgeKey.slice(4));
    return wire ? (parseFloat(wire.customMidOffset) || 0) : 0;
  }
  return 0;
}
function _wireSetEdgeOffset(edgeKey, value){
  if(!edgeKey) return;
  if(edgeKey.indexOf('simple:') === 0){
    if(!wireSettings) return;
    if(!wireSettings.edgeOffsets) wireSettings.edgeOffsets = {};
    wireSettings.edgeOffsets[edgeKey] = value;
  } else if(edgeKey.indexOf('adv:') === 0){
    if(!wireAdvanced || !Array.isArray(wireAdvanced.wires)) return;
    const wire = wireAdvanced.wires.find(w => w.id === edgeKey.slice(4));
    if(wire) wire.customMidOffset = value;
  }
}
// Vertical equivalent — stored in parallel maps so the midpoint handle
// can move on both axes. Simple wires use wireSettings.edgeYOffsets;
// Advanced wires use wire.customMidYOffset.
function _wireGetEdgeYOffset(edgeKey){
  if(!edgeKey) return 0;
  if(edgeKey.indexOf('simple:') === 0){
    if(!wireSettings || !wireSettings.edgeYOffsets) return 0;
    return parseFloat(wireSettings.edgeYOffsets[edgeKey]) || 0;
  }
  if(edgeKey.indexOf('adv:') === 0){
    if(!wireAdvanced || !Array.isArray(wireAdvanced.wires)) return 0;
    const wire = wireAdvanced.wires.find(w => w.id === edgeKey.slice(4));
    return wire ? (parseFloat(wire.customMidYOffset) || 0) : 0;
  }
  return 0;
}
function _wireSetEdgeYOffset(edgeKey, value){
  if(!edgeKey) return;
  if(edgeKey.indexOf('simple:') === 0){
    if(!wireSettings) return;
    if(!wireSettings.edgeYOffsets) wireSettings.edgeYOffsets = {};
    wireSettings.edgeYOffsets[edgeKey] = value;
  } else if(edgeKey.indexOf('adv:') === 0){
    if(!wireAdvanced || !Array.isArray(wireAdvanced.wires)) return;
    const wire = wireAdvanced.wires.find(w => w.id === edgeKey.slice(4));
    if(wire) wire.customMidYOffset = value;
  }
}

// 16ef: right-panel section collapse (Presets / Details / Project Info).
// Same contract as the left panel's _wireTogglePane: true = open, persisted in
// wireSettings.rpanes (rides in the .avlb via wireSettings), autosaved, and a
// no-op while the whole right panel is collapsed to its 38px rail.
/* the pictures on cards and tiles, by key (src:<name>, dst:<id>, dsm:<id>); the places the user gave the tiles of Simple */
function _wireThumbs(){ if(!wireThumbnails) wireThumbnails={}; return wireThumbnails; }
function _wirePlaces(){ if(!wireLayout) wireLayout={}; return wireLayout; }
/* a card's own picture is set, with the colour it brings, or goes: one Undo step. true = something changed */
function wireThumbSet(key,url,colour){
  pushUndo(); _wireThumbs()[key]=url;
  if(colour&&key.indexOf('src:')===0) _wireSetSourceColorQuiet(key.slice(4),colour); else if(colour) _cmUploadColour(key,colour);   /* 16la-colour-mv (Q): a destination / AUX card too */
  scheduleAutoSave();
}
function wireThumbGone(key){ if(!wireThumbnails||!wireThumbnails[key]) return false; pushUndo(); delete wireThumbnails[key]; scheduleAutoSave(); return true; }
function _wireLogoSet(url){ if(!showMeta||typeof showMeta!=='object') showMeta=_showMetaFrom(null); showMeta.logo=url; scheduleAutoSave(); _scheduleDirtyCheck(); }   /* the logo of the title block */
/* ── Wire's settings. Its view (zoom, tool, open lists, folded panels, print sheet) is saved with the show and is never an edit (_LB_VIEW_KEYS) ── */
function _wireSet(){ if(!wireSettings||typeof wireSettings!=='object') wireSettings={wireView:'simple',wireStyle:'curved',panes:{src:true,dst:true,aux:true}}; return wireSettings; }
function wireViewSet(key,value){ _wireSet()[key]=value; }
function _wireViewDrop(key){ if(wireSettings&&wireSettings[key]) delete wireSettings[key]; }
function _wirePanes(){ const w=_wireSet(); if(!w.panes) w.panes={src:true,dst:true,aux:true}; return w.panes; }   /* the lists of the left panel: open or folded */
/* a list opens or folds: true; not while its whole panel is folded, its heading is no click target then. The multiviewers' list is open until it is folded */
function _wirePaneFlip(name){ const p=_wirePanes(), c=wireSettings.panelCollapse; if(c&&c.left) return false; p[name]=(name==='mv')?(p.mv===false):!p[name]; return true; }
function _wireRightFlip(name){ const p=_wireRightPanes(), c=wireSettings.panelCollapse; if(!(name in p)||(c&&c.right)) return false; p[name]=!p[name]; return true; }
function _wirePanelFlip(side){ const w=_wireSet(); if(!w.panelCollapse) w.panelCollapse={left:false,right:false}; w.panelCollapse[side]=!w.panelCollapse[side]; }
function _wireRightPanes(){
  _wireSet();
  if(!wireSettings.rpanes || typeof wireSettings.rpanes !== 'object') wireSettings.rpanes = { presets: true, details: true, info: true };
  ['presets','details','info'].forEach(k => { if(typeof wireSettings.rpanes[k] !== 'boolean') wireSettings.rpanes[k] = true; });
  return wireSettings.rpanes;
}
/* click-through, Wire Simple: cable moves made in Simple (the white handle on a selected cable) */
function _wireSimpleCableMovesCount(){
  var n = 0;
  if(typeof wireSettings === 'object' && wireSettings){ ['edgeOffsets', 'edgeYOffsets'].forEach(function(k){ var m = wireSettings[k]; if(m && typeof m === 'object') n += Object.keys(m).length; }); }
  const M = (typeof _slbM === 'function') ? _slbM() : null; if(M && M.routes && typeof M.routes === 'object') n += Object.keys(M.routes).length;   /* 16lb-simple: shaped cables */
  return n;
}
function _wireSimpleClearCableMoves(){
  if(typeof wireSettings === 'object' && wireSettings){ wireSettings.edgeOffsets = {}; wireSettings.edgeYOffsets = {}; if(wireSettings.simple && typeof wireSettings.simple === 'object') delete wireSettings.simple.routes; }   /* 16lb-simple: shaped cables too */
}
/* click-through, Wire Simple: a renamed source keeps the place it was dragged to and the route of its cable */
function _wireRenameFollowLayout(oldName, newName){
  if(!oldName || !newName || oldName === newName) return;
  if(typeof wireLayout === 'object' && wireLayout && wireLayout['src:' + oldName] !== undefined && wireLayout['src:' + newName] === undefined){
    wireLayout['src:' + newName] = wireLayout['src:' + oldName]; delete wireLayout['src:' + oldName];
  }
  if(typeof wireSettings === 'object' && wireSettings){
    ['edgeOffsets', 'edgeYOffsets'].forEach(function(k){
      var m = wireSettings[k]; if(!m || typeof m !== 'object') return;
      var pre = 'simple:src:' + oldName + '→';
      Object.keys(m).forEach(function(key){
        if(key.indexOf(pre) !== 0) return;
        var nk = 'simple:src:' + newName + '→' + key.slice(pre.length);
        if(m[nk] === undefined) m[nk] = m[key];
        delete m[key];
      });
    });
  }
  const M = (typeof _slbM === 'function') ? _slbM() : null;   /* 16lb-simple: its router row, its removal / free point, its cable's shape */
  if(M){
    const o = 'src:' + oldName, n = 'src:' + newName;
    if(M.rows && Array.isArray(M.rows.in)) M.rows.in = M.rows.in.map(function(k){ return k === o ? n : k; });
    ['off', 'loose'].forEach(function(k){ if(Array.isArray(M[k])) M[k] = M[k].map(function(x){ return x === o ? n : x; }); });
    if(M.routes && typeof M.routes === 'object'){ const pre = 'simple:' + o + '→'; Object.keys(M.routes).forEach(function(key){ if(key.indexOf(pre) !== 0) return; const nk = 'simple:' + n + '→' + key.slice(pre.length); if(M.routes[nk] === undefined) M.routes[nk] = M.routes[key]; delete M.routes[key]; }); }
  }
}


// Midpoint-handle drag — lets the user shift one wire's middle vertical
// segment left/right to thin out a crowded bus. The handle is a 7 px
// dot rendered at the wire's midX whenever its edge is the currently
// selected edge.
// 16jg (Omar): an orthogonal cable is a list of trunk X / run Y values —
// route = [x0, y0, x1, y1, ..., xn] (odd length): M x1 y1 H x0 V y0 H x1 ... V y2 H x2.
// Stored on the Advanced wire (wire.route) once the user drags a handle; the
// endpoints stay pinned to their ports, so a moved tile just stretches the stubs.
function _wireGetEdgeRoute(edgeKey){
  if(edgeKey && edgeKey.indexOf('simple:') === 0){ const M = (typeof _slbM === 'function') ? _slbM() : null, r = (M && M.routes) ? M.routes[edgeKey] : null; return (Array.isArray(r) && r.length % 2 === 1 && r.every(v => isFinite(v))) ? r : null; }   /* 16lb-simple (5) */
  if(!edgeKey || edgeKey.indexOf('adv:') !== 0 || !wireAdvanced || !Array.isArray(wireAdvanced.wires)) return null;
  const w = wireAdvanced.wires.find(x => x.id === edgeKey.slice(4));
  const r = w && Array.isArray(w.route) ? w.route : null;
  return (r && r.length % 2 === 1 && r.every(v => isFinite(v))) ? r : null;
}
function _wireSetEdgeRoute(edgeKey, route){
  if(edgeKey && edgeKey.indexOf('simple:') === 0){   /* 16lb-simple (5): a Simple cable keeps its shape as an Advanced one does */
    const M = _slbMw(); if(!M.routes || typeof M.routes !== 'object') M.routes = {};
    if(route && route.length){ M.routes[edgeKey] = route.map(v => Math.round(v * 10) / 10); ['edgeOffsets', 'edgeYOffsets'].forEach(k => { if(wireSettings[k] && typeof wireSettings[k] === 'object') delete wireSettings[k][edgeKey]; }); }
    else delete M.routes[edgeKey];
    if(!Object.keys(M.routes).length) delete M.routes;
    return;
  }
  if(!edgeKey || edgeKey.indexOf('adv:') !== 0 || !wireAdvanced || !Array.isArray(wireAdvanced.wires)) return;
  const w = wireAdvanced.wires.find(x => x.id === edgeKey.slice(4)); if(!w) return;
  if(route && route.length){ w.route = route.map(v => Math.round(v * 10) / 10); delete w.customMidOffset; delete w.customMidYOffset; }
  else delete w.route;
}
function _wireResetEdgeRoute(edgeKey){
  if(!_wireGetEdgeRoute(edgeKey)) return;
  if(typeof pushUndo === 'function') pushUndo();
  _wireSetEdgeRoute(edgeKey, null);
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}

function _wireBuildEdges(pidFilter){
  // Returns: { destEdges: {srcName:Set(sid)}, dsmEdges: {srcName:Set(dsmId)} }
  // Walks layers, DSM content, AND BG names. Only matching preset when
  // pidFilter is set.
  const destEdges = {};
  const dsmEdges = {};
  (presets || []).forEach(p => {
    if(!p) return;
    if(pidFilter && p.id !== pidFilter) return;
    if(p.layers){
      Object.keys(p.layers).forEach(sid => {
        const layers = p.layers[sid];
        if(!layers) return;
        Object.keys(layers).forEach(n => {
          const cName = layers[n];
          if(!cName) return;
          if(!destEdges[cName]) destEdges[cName] = new Set();
          destEdges[cName].add(sid);
        });
      });
    }
    if(p.bgNames){
      Object.keys(p.bgNames).forEach(sid => {
        const cName = p.bgNames[sid];
        if(!cName) return;
        if(!destEdges[cName]) destEdges[cName] = new Set();
        destEdges[cName].add(sid);
      });
    }
    if(p.dsmContent){
      Object.keys(p.dsmContent).forEach(dsmId => {
        const cName = p.dsmContent[dsmId];
        if(!cName) return;
        if(!dsmEdges[cName]) dsmEdges[cName] = new Set();
        dsmEdges[cName].add(dsmId);
      });
    }
  });
  return { destEdges: destEdges, dsmEdges: dsmEdges };
}

// ── 16ez: generic SWITCHER hub in Simple ─────────────────────────────────
// Rule (Omar, 2026-09-12): every source feeds a generic switcher and every
// destination / AUX comes out of it, so the Simple sheet is physically true
// again: the source-side wire carries the SOURCE connector colour, the
// destination-side wire the DESTINATION connector colour (HDMI in, SDI out is
// legal), and the hub grows one input per source and one output per
// destination + AUX. Renamable (E2, Spyder, ATEM…), draggable (wireLayout.hub).
/* 16lb-simple (Omar 2026-09-30): it is a ROUTER now, the Advanced router tile, and Simple is a drawing the user edits (see _slbState). */
/* 16lb-simple: the router's sizes are _SLB's (W 820, rows from 144, 44 each: the Advanced router tile's) */
/* 16lb-simple: the NAME TYPED on Simple's router (blank = Generic Router, _slbTitle); the name an older show gave its switcher
   (wireSettings.hub.name, E2 / ATEM ...) is not carried over (Omar 2026-09-30: "the Router should not be called E2 it should be Generic Router") */
function _wireHubName(){ const M = (wireSettings && wireSettings.simple && typeof wireSettings.simple === 'object') ? wireSettings.simple : null; return (M && String(M.title || '').trim()) || ''; }
function _wireSetHubName(v){
  if(!wireSettings) return;
  const nv = String(v || '').trim().slice(0, 40);
  if(nv === _wireHubName()) return;
  if(typeof pushUndo === 'function') pushUndo();
  const M = _slbMw(); if(nv) M.title = nv; else delete M.title;
  if(typeof _markDirty === 'function') _markDirty();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
}
function _wtlSmall(kind, t){ return kind === 'device' && !(t && t.kind === 'switch'); }   /* a converter: the half-size box in the 44 bar */
function _wtlHdr(kind, t){ return _wtlSmall(kind, t) ? _WTL_HDR_D : _WTL_HDR; }   /* the bar's height of a tool ('hub' = Simple's router; t = the tool) */
function _wtlDvTop(d){ return _wtlHdr('device', d) + 36; }   /* where a converter's / network switch's rows start: its bar + the 36 column header */
/* the tool's palette colour: the one stored when it was made, else one worked out from its id (the same every time) */
function _wtlPalette(t, id){ const c = t ? String(t.color || '') : ''; return _WTL_HEX.test(c) ? c.toLowerCase() : _WIRE_COLOR_PALETTE[_wtlHash(id) % _WIRE_COLOR_PALETTE.length]; }
/* the header bar's colour: the uploaded image's dominant colour, else the palette colour */
function _wtlColor(t, id){ const p = t ? String(t.picColor || '') : ''; return (t && t.pic && _WTL_HEX.test(p)) ? p.toLowerCase() : _wtlPalette(t, id); }
/* the tool behind a header: 'hub' = Simple's router (wireSettings.simple; make = create it), 'router' / 'device' = on the page shown */
function _wtlObj(kind, id, make){
  if(kind === 'hub') return make ? _slbMw() : _slbM();
  _wireAdvHelpers();
  const list = (kind === 'device') ? (wireAdvanced.devices || []) : (wireAdvanced.routers || []);
  return list.find(function(x){ return x && x.id === id; }) || null;
}
function _wtlName(kind, t){ if(kind === 'hub') return _slbTitle(); if(kind === 'device') return _wireAdvDevLabel(t); return (t && String(t.title || '').trim()) || 'ROUTER I/O'; }
/* page 1 built from Simple: its router wears Simple's router's colour and picture */
function _wtlCopyLook(to, M){ to.hdr = _WTL_HDR; to.color = _wtlPalette(M, 'hub'); if(M && M.pic){ to.pic = M.pic; if(M.picColor) to.picColor = M.picColor; } }
/* 16ld-fix (B1, the regression attacker 2026-09-30: on page 1 of one of Omar's shows the router's taller header covered the Decimator under it and
   the cable between them vanished under the two tiles; in AVE_TEST_File a hand-drawn cable under a converter ran inside the taller
   converter). A tool drawn before the tall header (no hdr stored on it) grows ONCE, as a tile that grows does (16kf): the tiles stacked
   right under it move down to stay clear (16kf's push-below rule, worked out for every tool of the page together), and a hand-drawn
   cable path that now runs through a tile that grew or moved, and did not run through it before, goes back to the automatic path. It
   is done when the page is drawn, inside the draw's _lbNotAChange (no undo step, no Save light: what Omar approved for older shows on
   Simple, "older shows keep their stored positions, overlaps pushed down"); hdr is stored on the tool, so it is done once. A tool made
   by this build has hdr from the start. */
/* 16lc-fix (S2): the height a tool was drawn with before this build: its stored hdr, never more than v0.8.0's (old: 56; 44 on a network
   switch / converter: a 16ld test build stored 110 / 125, which v0.8.0 drew at 56 / 44); a tool marked with this build's height (now)
   has made room already. A converter (now 44) never grows. */
function _wtlWas(o, old, now){ const st = (typeof o.hdr === 'number' && o.hdr > 0) ? o.hdr : old; return (st === now) ? now : Math.min(st, old); }
/* the first draw of an older page: _wtlSettle0 makes room (no undo step, no Save light; S3: and not the open click's step either) */
/* the picture in a tool's title bar, with its colour (none for a grey picture: the bar keeps its palette colour), or gone */
function _wtlPicSet(kind,id,url,colour){ pushUndo(); const t=_wtlObj(kind,id,true); t.pic=url; if(colour) t.picColor=colour; else delete t.picColor; }
function _wtlPicGone(kind,id){
  const t=_wtlObj(kind,id,false); if(!t||!t.pic) return false; pushUndo(); delete t.pic; delete t.picColor;
  if(kind==='hub'&&wireSettings&&wireSettings.simple&&!Object.keys(wireSettings.simple).length) delete wireSettings.simple; return true;
}
function _wtlSettle(){
  const need = (wireAdvanced.routers || []).some(function(r){ return !!r && _wtlWas(r, 56, _WTL_HDR) < _WTL_HDR; })
    || (wireAdvanced.devices || []).some(function(d){ return !!d && _wtlWas(d, 44, _wtlHdr('device', d)) < _wtlHdr('device', d); });
  if(!need) return;   /* the usual draw: nothing grows, nothing compared */
  const pre = (typeof _snapshot === 'function') ? _snapshot() : null;
  _wtlSettle0();
  _wtlNetRebase(pre);
}
function _wtlSettle0(){
  const grow = {};
  /* 16ld-fix2: the headers were their old heights again (56; a converter's / network switch's 44): a tool from an older show had nothing
     to grow. Only a header that GROWS makes room, as 16ld-fix did; a tool saved with a taller one (hdr 110 / 125, from a test build) is
     drawn shorter and the tiles under it stay where they are.
     16lc-picsize: a router's, a switcher's, an I/O Patch page tile's and a NETWORK SWITCH's header grows to 88 for the tile-size picture
     (from 56; a network switch's from 44): a tool saved before (hdr 56 / 44 stored by v0.8.0, or none from an older build) grows ONCE when
     its page is first drawn, and ONLY a tile it would now cover moves: a tile under it (sharing some of its width) whose top was at or
     below the tool's old bottom and is now above its new bottom moves down to 40 under it (16kf's gap), and a tile that one would then
     cover moves the same way, and so on down; a tile still clear stays where it is (16ld-fix also moved a tile less than 20 clear, 16kf's
     margin: on that show's page 1 that moved the Decimator 32 down and the automatic path of the router's cable into it then ran under the two
     tiles); a hand-drawn cable path that now runs through a tool that grew or a tile that moved goes back to the automatic path. Inside
     the draw's _lbNotAChange: no undo step, no Save light. A converter's header stays 44: nothing is written or moved for it. */
  /* 16lc-fix (S2) (the like-Omar attacker 2026-10-02: a router saved by a 16ld test build stores hdr 125; v0.8.0 drew it with its 56
     bar and the page was arranged against that, so the 88 bar covered a tile placed 12 under it and nothing moved, 125 counting as its
     old height): the old height is what v0.8.0 drew, whatever a test build stored (_wtlWas) */
  const mark = function(o, nid, old, now){ if(!o) return; const was = _wtlWas(o, old, now); if(was >= now) return; o.hdr = now; grow[nid] = now - was; };
  (wireAdvanced.routers || []).forEach(function(r){ mark(r, 'router:' + (r && r.id), 56, _WTL_HDR); });
  (wireAdvanced.devices || []).forEach(function(d){ mark(d, 'device:' + (d && d.id), 44, _wtlHdr('device', d)); });
  if(!Object.keys(grow).length) return;
  const tiles = _wireAdvTileList(), byId = {}, before = {};
  tiles.forEach(function(t){ byId[t.id] = t; before[t.id] = { x: t.x, y: t.y, w: t.w, h: t.h - (grow[t.id] || 0) }; });
  const G = 40, queue = Object.keys(grow).filter(function(id){ return byId[id] && grow[id] > 0; }).map(function(id){ return { id: id, ob: before[id].y + before[id].h }; });
  let guard = 0;
  while(queue.length && guard++ < 600){
    const q = queue.shift(), me = byId[q.id]; if(!me) continue;
    const nb = me.y + me.h; if(nb <= q.ob) continue;
    tiles.forEach(function(t){
      if(t === me) return;
      if(t.x >= me.x + me.w || t.x + t.w <= me.x) return;          /* not under it */
      if(t.y < q.ob - 1 || t.y >= nb) return;                      /* it was overlapping already, or the taller tool does not reach it (16lc-picsize: 16ld-fix used 16kf's 20 margin) */
      const ob = t.y + t.h; t.y = nb + G; t.obj.y = t.y; queue.push({ id: t.id, ob: ob });
    });
  }
  const moved = tiles.filter(function(t){ const b = before[t.id]; return b.y !== t.y || b.h !== t.h; });
  if(!moved.length) return;
  /* a stored path [x1, y1, x2, ...] runs H x1 V y1 H x2 ...: its inner runs are the ones between two stored numbers */
  const runs = function(r){ const L = []; for(let i = 2; i < r.length; i++) L.push({ hz: i % 2 === 0, at: r[i - 1], a: r[i - 2], b: r[i] }); return L; };
  const cuts = function(l, R){ const lo = Math.min(l.a, l.b), hi = Math.max(l.a, l.b); return l.hz ? (l.at > R.y && l.at < R.y + R.h && hi > R.x && lo < R.x + R.w) : (l.at > R.x && l.at < R.x + R.w && hi > R.y && lo < R.y + R.h); };
  (wireAdvanced.wires || []).forEach(function(wr){
    if(!wr || !Array.isArray(wr.route) || wr.route.length < 3) return;
    const L = runs(wr.route);
    if(moved.some(function(t){ return L.some(function(l){ return cuts(l, t) && !cuts(l, before[t.id]); }); })){ delete wr.route; delete wr.customMidOffset; delete wr.customMidYOffset; }
  });
}
function _slbM(){ const ws = (typeof wireSettings === 'object' && wireSettings) ? wireSettings : null; return (ws && ws.simple && typeof ws.simple === 'object') ? ws.simple : null; }
function _slbMw(){
  if(typeof wireSettings !== 'object' || !wireSettings) wireSettings = { wireView: 'simple', wireStyle: 'orthogonal', panes: { src: true, dst: true, aux: true } };
  if(!wireSettings.simple || typeof wireSettings.simple !== 'object') wireSettings.simple = {};
  return wireSettings.simple;
}
function _slbKind(key){ const k = String(key || ''); return k.indexOf('src:') === 0 ? 'src' : (k.indexOf('dst:') === 0 ? 'dst' : (k.indexOf('dsm:') === 0 ? 'dsm' : (k.indexOf('mv:') === 0 ? 'mv' : ''))); }
/* the show's items that can be on the drawing, in the old switcher's order */
function _slbItems(){
  const src = _wireBuildAllSourceNames().map(function(n){ return { key: 'src:' + n, name: n, kind: 'src' }; });
  const dst = ((typeof screens !== 'undefined' && Array.isArray(screens)) ? _bdNoBd(screens) : []).filter(Boolean).map(function(s){ return { key: 'dst:' + s.id, id: s.id, name: s.name || s.id, kind: 'dst' }; }).concat(_lbsVpOff(false).map(function(d){ return { key: 'dst:' + d.id, id: d.id, name: d.name || d.id, kind: 'dst' }; }));   /* 16ls-vponly */
  const dsm = ((typeof dsms !== 'undefined' && Array.isArray(dsms)) ? dsms : []).filter(Boolean).map(function(d){ return { key: 'dsm:' + d.id, id: d.id, name: d.name || d.id, kind: 'dsm' }; }).concat(_lbsVpOff(true).map(function(d){ return { key: 'dsm:' + d.id, id: d.id, name: d.name || d.id, kind: 'dsm' }; }));   /* 16ls-vponly */
  const mv = _cmMvSimpleNodes().map(function(m){ return { key: 'mv:' + m.id, id: m.id, name: m.name, kind: 'mv' }; });
  return { src: src, dst: dst, dsm: dsm, mv: mv };
}
/* the drawing as it stands: the tiles on it, which router row each cable is on, the loose tiles (no cable) */
function _slbState(){
  const it = _slbItems(), M = _slbM();
  const off = new Set((M && Array.isArray(M.off)) ? M.off.map(String) : []);
  const on = { src: it.src.filter(function(o){ return !off.has(o.key); }), out: it.dst.concat(it.dsm, it.mv).filter(function(o){ return !off.has(o.key); }) };
  const all = {}; on.src.concat(on.out).forEach(function(o){ all[o.key] = o; });
  const loose = new Set(((M && Array.isArray(M.loose)) ? M.loose.map(String) : []).filter(function(k){ return !!all[k]; }));
  let ins, outs;
  if(M && M.rows && Array.isArray(M.rows.in) && Array.isArray(M.rows.out)){
    const seen = new Set();
    /* 16ld-fix (A2, attacker 2026-09-30: an item added after the last Simple edit sits on the next free row without being stored; when an
       item was deleted from the show its row came free and the added one moved onto it, with that row's typed ID): a row whose item is
       no longer in the show is free (drawn empty, its ID kept, the next edit may use it) but is not handed to an item placed
       automatically, so nothing on the drawing moves when something else is deleted */
    const GONE = '\u0000gone';
    const keep = function(k, side){ k = String(k || ''); if(k && !all[k] && !off.has(k)) return GONE; if(!k || !all[k] || seen.has(k) || loose.has(k) || ((side === 'in') !== (all[k].kind === 'src'))) return ''; seen.add(k); return k; };
    ins = M.rows.in.map(function(k){ return keep(k, 'in'); });
    outs = M.rows.out.map(function(k){ return keep(k, 'out'); });
    const put = function(arr, k){ const f = arr.indexOf(''); if(f >= 0) arr[f] = k; else arr.push(k); seen.add(k); };   /* (7) the next free row */
    on.src.forEach(function(o){ if(!seen.has(o.key) && !loose.has(o.key)) put(ins, o.key); });
    on.out.forEach(function(o){ if(!seen.has(o.key) && !loose.has(o.key)) put(outs, o.key); });
    ins = ins.map(function(k){ return k === GONE ? '' : k; }); outs = outs.map(function(k){ return k === GONE ? '' : k; });   /* 16ld-fix (A2) */
  } else {
    ins = on.src.filter(function(o){ return !loose.has(o.key); }).map(function(o){ return o.key; });
    outs = on.out.filter(function(o){ return !loose.has(o.key); }).map(function(o){ return o.key; });
  }
  while(ins.length && !ins[ins.length - 1]) ins.pop();
  while(outs.length && !outs[outs.length - 1]) outs.pop();
  return { items: it, on: on, all: all, off: off, loose: loose, ins: ins, outs: outs };
}
/* the rows the old switcher drew: every source in order, then every destination, AUX and multiviewer dragged in */
function _slbDefaultRows(it){ return { ins: it.src.map(function(o){ return o.key; }), outs: it.dst.concat(it.dsm, it.mv).map(function(o){ return o.key; }) }; }
function _slbRowOf(st, key){ let i = st.ins.indexOf(key); if(i >= 0) return { side: 'in', row: i }; i = st.outs.indexOf(key); return (i >= 0) ? { side: 'out', row: i } : null; }
function _slbCableKey(key, row){ return (_slbKind(key) === 'src') ? ('simple:' + key + '→hin:' + row) : ('simple:hout:' + row + '→' + key); }
function _slbRouterH(st){ return _SLB.TOP + Math.max(st.ins.length, st.outs.length, 1) * _SLB.ROW + 4; }
/* where everything sits: { tiles: {key: {x, y}}, hub: {x, y, w, h} }. Default = today's columns at the tile size. Positions
   stored before this build (220 x 36 nodes) are kept; a tile that would now sit on another one is pushed down just enough,
   worked out from the stored numbers only (a tile never jumps because another one moved). After the first edit (lay) every
   stored position is used as it is; a tile with none (an item added later) goes under the last tile of its column. */
function _slbGeo(st){
  const S = _SLB, M = _slbM(), lay = (typeof wireLayout === 'object' && wireLayout) ? wireLayout : {};
  const it = st.items, span = function(k){ return k > 0 ? k * S.STEP - S.GAP : 0; };
  const srcSpan = span(it.src.length), dstSpan = span(it.dst.length), dsmSpan = span(it.dsm.length);
  const rightSpan = dstSpan + (dstSpan > 0 && dsmSpan > 0 ? S.SEC : 0) + dsmSpan;
  const innerH = Math.max(srcSpan, rightSpan, S.TH);   /* the router's height is left out: a cable edit never moves the columns */
  const snap = function(v){ return Math.round(v / 30) * 30; };
  const colSrcX = S.PAD, colHubX = colSrcX + S.TW + S.HUB_GAP, colDstX = colHubX + S.RW + S.HUB_GAP;
  const srcY0 = snap(S.PAD + (innerH - srcSpan) / 2), dstY0 = snap(S.PAD + (innerH - rightSpan) / 2);
  const dsmY0 = snap(dstY0 + dstSpan + (dstSpan > 0 && dsmSpan > 0 ? S.SEC : 0));
  const mvY0 = (it.dsm.length ? dsmY0 + dsmSpan : dstY0 + dstSpan) + S.SEC;
  const def = {};
  it.src.forEach(function(o, i){ def[o.key] = { x: colSrcX, y: srcY0 + i * S.STEP }; });
  it.dst.forEach(function(o, i){ def[o.key] = { x: colDstX, y: dstY0 + i * S.STEP }; });
  it.dsm.forEach(function(o, i){ def[o.key] = { x: colDstX, y: dsmY0 + i * S.STEP }; });
  it.mv.forEach(function(o, i){ def[o.key] = { x: colDstX, y: mvY0 + i * S.STEP }; });
  const hubH = _slbRouterH(st), hv = lay.hub;
  const hub = { x: (hv && typeof hv.x === 'number') ? hv.x : colHubX, y: (hv && typeof hv.y === 'number') ? hv.y : snap(S.PAD + (innerH - hubH) / 2), w: S.RW, h: hubH };
  const stored = function(k){ const v = lay[k]; return (v && typeof v.x === 'number' && typeof v.y === 'number') ? { x: v.x, y: v.y } : null; };
  const keys = st.on.src.concat(st.on.out).map(function(o){ return o.key; });
  const tiles = {};
  if(M && M.lay){
    const later = [];
    keys.forEach(function(k){ const p = stored(k); if(p) tiles[k] = p; else later.push(k); });
    later.forEach(function(k){
      const grp = (_slbKind(k) === 'src') ? 'src' : 'out'; let low = null;
      Object.keys(tiles).forEach(function(q){ if(((_slbKind(q) === 'src') ? 'src' : 'out') === grp && (!low || tiles[q].y > low.y)) low = tiles[q]; });
      tiles[k] = low ? { x: low.x, y: low.y + S.TH + S.GAP } : def[k];
    });
  } else {
    const list = keys.map(function(k){ return { k: k, p: stored(k) || def[k] }; }).sort(function(a, b){ return (a.p.y - b.p.y) || (a.p.x - b.p.x); });
    const placed = [];
    list.forEach(function(e){
      let x = e.p.x, y = e.p.y, moved = true, guard = 0;
      while(moved && guard++ < 400){
        moved = false;
        for(let i = 0; i < placed.length; i++){
          const q = placed[i];
          if(x < q.x + S.TW && x + S.TW > q.x && y < q.y + S.TH + S.GAP && y + S.TH + S.GAP > q.y){ y = q.y + S.TH + S.GAP; moved = true; }
        }
      }
      tiles[e.k] = { x: x, y: y }; placed.push({ x: x, y: y });
    });
  }
  return { tiles: tiles, hub: hub };
}
/* 16lc-fix (S1) (both attackers 2026-10-02, on 16lc-picsize: a Simple drawing arranged by hand on v0.8.0, a tile 12 under the Generic
   Router, opened with the router's 88 bar grown 32 down onto it: the router turned see-through over it (16fd's ghost) on screen, in the
   Look Book and on the Wire sheet, nothing moved and Save stayed unlit; _wtlSettle makes room on Advanced only). Simple's router makes
   room as Advanced's tools do, ONCE: when its top is pinned by a stored place (wireLayout.hub: the drawing was arranged by hand, or kept
   from an older show) and the drawing was not arranged against this build's bar (wireSettings.simple.hdr 88, written by _slbFreeze and
   here), the router has grown 32 (every released build drew it with the 56 bar; a 16ld test build's taller bar only kept the tiles
   lower) and ONLY a tile it would now cover moves: a tile under it (sharing some of its width) whose top was at or below its old bottom
   and is now above its new bottom moves down to 40 under it, a tile that one would then cover moves the same way, and so on down
   (_wtlSettle's rule: a tile still clear stays, even a close one); a hand-drawn cable path that now runs through the router's new
   bottom or a moved tile goes back to its automatic path. The moved tiles' places (wireLayout) and hdr 88 (wireSettings.simple) are
   written inside _lbNotAChange (_slbSettleOnce): no undo step, no Save light. It runs at the drawing's first draw (screen, Look Book,
   Wire sheet), before page 1 is built from it and before its first edit writes the layout. A router centred on its columns (nothing
   stored) is drawn for its 88 bar from the start: nothing is moved or written. */
function _slbSettle(){
  const L0 = (typeof wireLayout === 'object' && wireLayout) ? wireLayout : null, hv = L0 ? L0.hub : null, M0 = _slbM();
  if(!hv || typeof hv.x !== 'number' || typeof hv.y !== 'number' || (M0 && M0.hdr === _WTL_HDR)) return;
  const st = _slbState(), it = st.items;
  if(!it.src.length && !it.dst.length && !it.dsm.length) return;   /* nothing drawn yet ("No signal flow yet"): nothing to make room for */
  _slbMw().hdr = _WTL_HDR;
  const S = _SLB, g = _slbGeo(st), hub = g.hub, grow = _WTL_HDR - 56, G = 40;
  const T = Object.keys(g.tiles).map(function(k){ return { id: k, x: g.tiles[k].x, y: g.tiles[k].y, w: S.TW, h: S.TH }; }), before = {};
  T.forEach(function(t){ before[t.id] = { x: t.x, y: t.y, w: t.w, h: t.h }; });
  const H = { id: 'hub', x: hub.x, y: hub.y, w: hub.w, h: hub.h }, queue = [{ me: H, ob: hub.y + hub.h - grow }];
  let guard = 0;
  while(queue.length && guard++ < 600){
    const q = queue.shift(), me = q.me, nb = me.y + me.h; if(nb <= q.ob) continue;
    T.forEach(function(t){
      if(t === me) return;
      if(t.x >= me.x + me.w || t.x + t.w <= me.x) return;          /* not under it */
      if(t.y < q.ob - 1 || t.y >= nb) return;                      /* it was overlapping already, or the taller one does not reach it */
      const ob = t.y + t.h; t.y = nb + G; queue.push({ me: t, ob: ob });
    });
  }
  const moved = T.filter(function(t){ return t.y !== before[t.id].y; });
  moved.forEach(function(t){ wireLayout[t.id] = { x: t.x, y: Math.round(t.y * 10) / 10 }; });
  const M = _slbM(), R = (M && M.routes && typeof M.routes === 'object') ? M.routes : null;
  if(!R) return;
  /* a stored path [x1, y1, x2, ...] runs H x1 V y1 H x2 ...: its inner runs are the ones between two stored numbers (_wtlSettle's test) */
  const runs = function(r){ const L = []; for(let i = 2; i < r.length; i++) L.push({ hz: i % 2 === 0, at: r[i - 1], a: r[i - 2], b: r[i] }); return L; };
  const cuts = function(l, Q){ const lo = Math.min(l.a, l.b), hi = Math.max(l.a, l.b); return l.hz ? (l.at > Q.y && l.at < Q.y + Q.h && hi > Q.x && lo < Q.x + Q.w) : (l.at > Q.x && l.at < Q.x + Q.w && hi > Q.y && lo < Q.y + Q.h); };
  const now = [H].concat(moved), was = [{ x: hub.x, y: hub.y, w: hub.w, h: hub.h - grow }].concat(moved.map(function(t){ return before[t.id]; }));
  Object.keys(R).forEach(function(ek){
    const r = R[ek]; if(!Array.isArray(r) || r.length < 3) return;
    const L = runs(r);
    if(now.some(function(t, i){ return L.some(function(l){ return cuts(l, t) && !cuts(l, was[i]); }); })) _slbForgetCable(ek);
  });
}
function _slbSettleOnce(){   /* the usual draw: two cheap tests, nothing compared; else _slbSettle as an automatic follow-up, not an edit */
  const L0 = (typeof wireLayout === 'object' && wireLayout) ? wireLayout : null, hv = L0 ? L0.hub : null, M0 = _slbM();
  if(!hv || typeof hv.x !== 'number' || typeof hv.y !== 'number' || (M0 && M0.hdr === _WTL_HDR)) return;
  const pre = (typeof _snapshot === 'function') ? _snapshot() : null;
  _lbNotAChange(_slbSettle, function(){ return { L: wireLayout, W: wireSettings }; }, function(v){ wireLayout = v.L; wireSettings = v.W; });
  _wtlNetRebase(pre);   /* 16lc-fix (S3): nor the open click's undo step */
}
/* the first edit writes the layout as drawn (and marks it), so nothing moves when positions start to be used as stored */
function _slbFreeze(st){
  _slbSettleOnce();   /* 16lc-fix (S1): an older drawing makes room for the taller router before its places are written */
  const M = _slbMw(); if(M.lay) return;
  st = st || _slbState();
  const g = _slbGeo(st);
  if(typeof wireLayout !== 'object' || !wireLayout) wireLayout = {};
  Object.keys(g.tiles).forEach(function(k){ wireLayout[k] = { x: Math.round(g.tiles[k].x * 10) / 10, y: Math.round(g.tiles[k].y * 10) / 10 }; });
  wireLayout.hub = { x: g.hub.x, y: g.hub.y };
  M.lay = 1;
  M.hdr = _WTL_HDR;   /* 16lc-fix (S1): arranged against the 88 bar: nothing to make room for later */
}
/* ...and writes the rows as drawn, so a later item takes the next free row instead of moving the others */
function _slbMaterialize(st){
  const M = _slbMw();
  M.rows = { in: st.ins.slice(), out: st.outs.slice() };
  M.loose = Array.from(st.loose);
  M.off = Array.from(st.off);
}
function _slbTidy(){
  const M = _slbM(); if(!M || !M.rows) return;
  ['in', 'out'].forEach(function(s){ const a = M.rows[s]; if(Array.isArray(a)){ for(let i = 0; i < a.length; i++) if(!a[i]) a[i] = ''; while(a.length && !a[a.length - 1]) a.pop(); } });
  if(Array.isArray(M.loose) && !M.loose.length) delete M.loose;
  if(Array.isArray(M.off) && !M.off.length) delete M.off;
}
/* one edit of the drawing: ONE undo step (only when something will change: the caller checks first), the layout frozen and
   the rows written as drawn, then fn(M, st); redraw: 'later' = on the next tick (a box that commits on blur must not redraw inside
   its own blur: the NotFoundError 16la-fix found on Advanced's ID cells), 'none' = the caller is drawing already */
function _slbEdit(fn, redraw){
  if(typeof pushUndo === 'function') pushUndo();
  const st = _slbState();
  _slbFreeze(st); _slbMaterialize(st);
  fn(_slbMw(), st);
  _slbTidy();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
  if(redraw === 'later') setTimeout(function(){ lbSay('draw Wire now'); }, 0); else if(redraw !== 'none') lbSay('draw Wire now');
}
function _slbForgetCable(k){   /* a cable's hand moves go with it (a re-plugged cable takes a fresh path, as in Advanced) */
  if(!k) return;
  ['edgeOffsets', 'edgeYOffsets'].forEach(function(n){ const o = wireSettings && wireSettings[n]; if(o && typeof o === 'object') delete o[k]; });
  const M = _slbM(); if(M && M.routes && typeof M.routes === 'object'){ delete M.routes[k]; if(!Object.keys(M.routes).length) delete M.routes; }
}
function _slbArr(M, side){ return M.rows[side === 'in' ? 'in' : 'out']; }
function _slbFree(arr){ const f = arr.indexOf(''); return f >= 0 ? f : arr.length; }
function _slbUnrow(M, key){ ['in', 'out'].forEach(function(s){ const a = M.rows[s]; const i = a.indexOf(key); if(i >= 0){ _slbForgetCable(_slbCableKey(key, i)); a[i] = ''; } }); }
function _slbSetLoose(M, key, on){ const l = Array.isArray(M.loose) ? M.loose : (M.loose = []); const i = l.indexOf(key); if(on && i < 0) l.push(key); if(!on && i >= 0) l.splice(i, 1); }
/* (6) take tiles off the drawing (the item stays in the show and in the side panel) */
function _slbRemoveTiles(keys){
  const st = _slbState(); keys = (keys || []).filter(function(k){ return !!st.all[k]; });
  if(!keys.length) return false;
  _slbEdit(function(M){
    keys.forEach(function(k){
      _slbUnrow(M, k); _slbSetLoose(M, k, false);
      if(_slbKind(k) === 'mv'){ if(typeof _cmMvSimpleForget === 'function') _cmMvSimpleForget([k.slice(3)]); }
      else { if(!Array.isArray(M.off)) M.off = []; if(M.off.indexOf(k) < 0) M.off.push(k); }
      if(typeof wireLayout === 'object' && wireLayout) delete wireLayout[k];
    });
    lbSay('the picked tiles are gone');
  });
  return true;
}
/* a cable's two ends: { key: the tile, side: 'in'|'out', row } (null for a key that is not a cable on the drawing) */
function _slbCableOf(ek, st){
  const m = /^simple:(.+)→(.+)$/.exec(String(ek || '')); if(!m) return null;
  let key, side, row;
  if(m[2].indexOf('hin:') === 0){ key = m[1]; side = 'in'; row = parseInt(m[2].slice(4), 10); }
  else if(m[1].indexOf('hout:') === 0){ key = m[2]; side = 'out'; row = parseInt(m[1].slice(5), 10); }
  else return null;
  st = st || _slbState();
  const a = (side === 'in') ? st.ins : st.outs;
  return (a[row] === key) ? { key: key, side: side, row: row } : null;
}
/* (5) delete a cable: its tile stays on the drawing with a free point, its row is free */
function _slbDeleteCable(ek){
  const c = _slbCableOf(ek); if(!c) return false;
  _slbEdit(function(M){ _slbUnrow(M, c.key); _slbSetLoose(M, c.key, true); });
  return true;
}
/* (5) a NEW cable: tile key onto router row (side, row; row = null = the next free row). A taken row gives the next free
   row; a tile that is cabled already is moved to that row (it keeps ONE cable). */
function _slbConnect(key, row, viaRow){
  const st = _slbState(); if(!st.all[key]) return false;
  const side = (_slbKind(key) === 'src') ? 'in' : 'out', cur = _slbRowOf(st, key), arr = (side === 'in') ? st.ins : st.outs;
  if(row != null && (row < 0 || !isFinite(row) || row >= arr.length)) row = null;   /* not a row of this side: the next free row */
  if(row != null && arr[row] && arr[row] !== key){ if(viaRow) return false; row = null; }   /* from a free row onto a cabled tile: that row is free, see below; onto a taken row: the next free one */
  if(cur && row != null && cur.row === row) return false;
  if(cur && row == null) return false;   /* already cabled and no row asked for: nothing to do */
  _slbEdit(function(M){
    const a = _slbArr(M, side);
    if(cur){ _slbForgetCable(_slbCableKey(key, cur.row)); a[cur.row] = ''; }
    const r = (row == null) ? _slbFree(a) : row;
    while(a.length < r) a.push('');
    a[r] = key; _slbSetLoose(M, key, false);
  });
  return true;
}
/* (5) an END of a cable moved: to another tile of its kind (end 'tile') or to another router row (end 'row'); a target
   that has a cable swaps with it */
function _slbMoveEnd(ek, end, target){
  const st = _slbState(), c = _slbCableOf(ek, st); if(!c) return false;
  const a0 = (c.side === 'in') ? st.ins : st.outs;
  if(end === 'row'){
    const r = target;
    if(!(r >= 0) || r >= a0.length || r === c.row) return false;   /* a row the side does not have is not a target (Advanced's rule) */
    _slbEdit(function(M){
      const a = _slbArr(M, c.side);
      const other = a[r] || '';
      _slbForgetCable(_slbCableKey(c.key, c.row)); if(other) _slbForgetCable(_slbCableKey(other, r));
      a[r] = c.key; a[c.row] = other;
    });
    return true;
  }
  const k2 = String(target || ''); if(!st.all[k2] || k2 === c.key) return false;
  if(((_slbKind(k2) === 'src') ? 'in' : 'out') !== c.side) return false;
  const r2 = _slbRowOf(st, k2);
  _slbEdit(function(M){
    const a = _slbArr(M, c.side);
    _slbForgetCable(_slbCableKey(c.key, c.row));
    if(r2){ _slbForgetCable(_slbCableKey(k2, r2.row)); a[r2.row] = c.key; a[c.row] = k2; }   /* both cabled: they swap rows */
    else { a[c.row] = k2; _slbSetLoose(M, k2, false); _slbSetLoose(M, c.key, true); }   /* onto a loose tile: the cable moves to it, the first tile keeps its free point */
  });
  return true;
}
/* (2) a typed ID cell: per router row, as Advanced (it stays through a re-cable); cleared = the automatic label again */
function _slbSetPt(side, i, value, now){
  const M0 = _slbM(), cur = String(((M0 && M0.pt && M0.pt[side]) || {})[i] || ''), v = String(value || '').trim().slice(0, 40);
  if(v === cur) return;   /* nothing typed (a cell that shows an IP and was left as it is, or cleared back to it) */
  _slbEdit(function(M){ if(!M.pt || typeof M.pt !== 'object') M.pt = {}; if(!M.pt[side]) M.pt[side] = {}; if(v) M.pt[side][i] = v; else delete M.pt[side][i]; if(!Object.keys(M.pt[side]).length) delete M.pt[side]; if(!Object.keys(M.pt).length) delete M.pt; }, now ? 'none' : 'later');
}
function _slbTitle(){ return _wireHubName() || _SLB_TITLE; }
function _slbSetTitle(value, now){
  const v = String(value || '').trim().slice(0, 40), cur = _wireHubName();
  if(v === cur || (!cur && v.toUpperCase() === _SLB_TITLE.toUpperCase())) return;   /* nothing typed (the default left as it is) */
  _wireSetHubName(v);
  if(!now) setTimeout(function(){ lbSay('draw Wire now'); }, 0);
}
/* (4) a side-panel card dropped on Simple: its tile comes back (cabled to the next free row) or, when it is there, moves */
function _slbDropCard(kind, id, x, y){
  const it = _slbItems();
  let key = '', _lbvAdd = false;
  if(kind === 'src' && it.src.some(function(o){ return o.name === id; })) key = 'src:' + id;
  else if(kind === 'src' && _lbvOffWire(id)){ key = 'src:' + id; _lbvAdd = true; }   /* 16lc-vpvideo: a file no preset uses yet */
  else if(kind === 'dst' && it.dst.some(function(o){ return String(o.id) === String(id); })) key = 'dst:' + id;
  else if(kind === 'dsm' && it.dsm.some(function(o){ return String(o.id) === String(id); })) key = 'dsm:' + id;
  else if(kind === 'mv' && typeof _cmMvById === 'function' && _cmMvById(id)) key = 'mv:' + _cmMvById(id).id;
  if(!key) return false;
  const st = _slbState(), here = !!st.all[key];
  _slbEdit(function(M){
    if(_lbvAdd) _lbvShowSource(id);   /* 16lc-vpvideo: it is a show source from now on (its sources[] entry), in this drop's Undo step */
    if(typeof wireLayout !== 'object' || !wireLayout) wireLayout = {};
    if(x != null && y != null) wireLayout[key] = { x: x, y: y };
    if(here) return;   /* one tile per item: it moves to the drop point */
    if(kind === 'mv'){ if(!Array.isArray(wireSettings.mvSimple)) wireSettings.mvSimple = []; if(wireSettings.mvSimple.indexOf(key.slice(3)) < 0) wireSettings.mvSimple.push(key.slice(3)); }
    if(Array.isArray(M.off)){ const i = M.off.indexOf(key); if(i >= 0) M.off.splice(i, 1); }
    _slbSetLoose(M, key, false);
    const a = _slbArr(M, kind === 'src' ? 'in' : 'out'); if(a.indexOf(key) < 0) a[_slbFree(a)] = key;
  });
  return true;
}
/* the router Simple draws: the Advanced router tile's 6-column markup; the name cells follow the cables, the ID cells type */
function _slbRouter(st){
  const n = Math.max(st.ins.length, st.outs.length, 1), M = _slbM(), pt = (M && M.pt) || {};
  const nm = function(k){ const o = st.all[k]; return o ? o.name : ''; };
  const cell = function(side, i){ const t = String(((pt[side] || {})[i]) || ''), k = (side === 'in') ? st.ins[i] : st.outs[i]; return { key: k || '', name: nm(k), typed: t }; };
  const ins = [], outs = []; for(let i = 0; i < n; i++){ ins.push(cell('in', i)); outs.push(cell('out', i)); }
  return { title: _slbTitle(), nIn: st.ins.length, nOut: st.outs.length, size: n, ins: ins, outs: outs };
}
function _slbIdCell(c){   /* { v, ip, tip }: a typed ID wins; else the IP of the item on its cable (a Simple point has no automatic label) */
  if(c.typed) return { v: c.typed, ip: '', tip: '' };
  const ip = c.key ? _slbIp(c.key) : '';
  return { v: ip, ip: ip, tip: ip ? ('IP ' + ip) : '' };
}
/* Advanced page 1 = the Simple drawing (16iu "Advanced opens as this show"; 16lb-simple (8)): the same tiles at the same
   places, the router as a 6-column router tile with Simple's title, rows, typed IDs and cables (their shapes too) */
function _slbBuildPage1(p0){
  _slbSettleOnce();   /* 16lc-fix (S1): page 1 is built from the drawing as it is drawn: an older one makes room first */
  const st = _slbState(), g = _slbGeo(st), M = _slbM(), pt = (M && M.pt) || {};
  const nIn = st.ins.length, nOut = st.outs.length, rows = Math.max(nIn, nOut, 1);
  const cells = function(side, n){ return Array.from({ length: rows }, function(_, i){ const t = String(((pt[side] || {})[i]) || ''); const c = { name: '', slot: '' }; if(side === 'out') c.assignedInput = null; if(t){ c.pt = t; c.ptAuto = false; } return c; }); };
  const hub = { id: _wireAdvNewId('r'), kind: 'switcher', title: _slbTitle().toUpperCase(), label: nIn + ' IN · ' + nOut + ' OUT', size: rows, inC: Math.max(1, nIn), outC: Math.max(1, nOut), x: g.hub.x, y: g.hub.y, inputs: cells('in'), outputs: cells('out') };
  _wtlCopyLook(hub, M);   /* 16ld-tools: Simple's router's colour and picture */
  wireAdvanced.routers.push(hub);
  const inst = {};
  st.on.src.forEach(function(o){ const p = g.tiles[o.key]; if(!p) return; const s = { id: _wireAdvNewId('a'), name: o.name, x: p.x, y: p.y }; wireAdvanced.sources.push(s); inst[o.key] = 'asrc:' + s.id; });
  st.on.out.forEach(function(o){
    const p = g.tiles[o.key]; if(!p) return; const d = { id: _wireAdvNewId('ad'), refId: (o.kind === 'mv') ? ('mv:' + o.id) : o.id, x: p.x, y: p.y };
    if(o.kind === 'dsm'){ wireAdvanced.dsms.push(d); inst[o.key] = 'adsm:' + d.id; } else { wireAdvanced.dests.push(d); inst[o.key] = 'adst:' + d.id; }
  });
  const wid = function(){ return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); };
  const shape = function(w, ek){ const r = _wireGetEdgeRoute(ek); if(r) w.route = r.slice(); else { const a = _wireGetEdgeOffset(ek), b = _wireGetEdgeYOffset(ek); if(a) w.customMidOffset = a; if(b) w.customMidYOffset = b; } return w; };
  st.ins.forEach(function(k, i){ if(k && inst[k]) wireAdvanced.wires.push(shape({ id: wid(), fromId: inst[k], toId: 'rip:' + hub.id + ':' + i }, _slbCableKey(k, i))); });
  st.outs.forEach(function(k, j){ if(k && inst[k]) wireAdvanced.wires.push(shape({ id: wid(), fromId: 'rop:' + hub.id + ':' + j, toId: inst[k] }, _slbCableKey(k, j))); });
}
/* "Simple changed since page 1 was built": the three parts it has always had; a fourth, the cable plan, only when the
   cabling is not the one the old switcher drew (so every page 1 built before this build keeps matching until Simple really
   changes, and a tile moved, a view or an open never asks) */
function _slbFingerprintPart(){
  const st = _slbState(), d = _slbDefaultRows(st.items);
  if(!st.loose.size && JSON.stringify([st.ins, st.outs]) === JSON.stringify([d.ins, d.outs])) return null;
  const pairs = function(a){ const o = []; a.forEach(function(k, i){ if(k) o.push([k, i]); }); return o; };
  return { in: pairs(st.ins), out: pairs(st.outs), loose: Array.from(st.loose).sort() };
}
/* Simple: a point is { key } (a tile's one point: a source's output, an output's input) or { side, row } (a router row: IN n is
   an input, OUT n an output); hit is what _slbHit found (a router body hit carries hub) */
function _wcrSlbKind(p){ return p.key ? ((_slbKind(p.key) === 'src') ? 'out' : 'in') : p.side; }
function _wcrSlbLabel(p){
  if(p.key){ const st = _slbState(), o = st.all[p.key], nm = o ? o.name : String(p.key).replace(/^[a-z]+:/, ''); return nm + ((_slbKind(p.key) === 'src') ? ' OUT' : ' IN'); }
  return (p.side === 'in' ? 'IN ' : 'OUT ') + (p.row + 1);
}
function _wcrSlbSame(a, b){ return !!a && !!b && (a.key ? a.key === b.key : (!b.key && a.side === b.side && a.row === b.row)); }
/* Advanced: the kind and the label of a point id (asrc / asp: a source's output, rop: a router's OUT row, dvo: a device's output
   port; adst / adsm: a destination's / AUX's / multiviewer's input, adp: its backup input, rip: a router's IN row, dvi: a device's
   input port) */
function _wcrAdvKind(pid){ const p = String(pid || ''); return /^(asrc|asp|rop|dvo):/.test(p) ? 'out' : (/^(adst|adsm|adp|rip|dvi):/.test(p) ? 'in' : ''); }
function _wcrAdvLabel(pid, body){
  if(typeof _wireAdvHelpers === 'function') _wireAdvHelpers();
  const p = String(pid || '').split(':'), wa = (typeof wireAdvanced === 'object' && wireAdvanced) ? wireAdvanced : {};
  const k = parseInt(p[2], 10) || 0;
  if(p[0] === 'asrc' || p[0] === 'asp'){
    const s = (wa.sources || []).find(function(x){ return x && x.id === p[1]; }); const nm = s ? (s.name || 'Source') : 'Source', n = s ? (parseInt(s.outC, 10) || 1) : 1, i = (p[0] === 'asp') ? k : 0;
    if(body) return nm + ' OUT';
    const own = (s && s.portLabels && Array.isArray(s.portNames)) ? String(s.portNames[i] || '').trim() : '';
    return nm + ' ' + (own || (n > 1 ? 'OUT ' + (i + 1) : 'OUT'));
  }
  if(p[0] === 'rop') return 'OUT ' + (k + 1);
  if(p[0] === 'rip') return 'IN ' + (k + 1);
  if(p[0] === 'dvo' || p[0] === 'dvi'){
    const d = (typeof _wireAdvDeviceById === 'function') ? _wireAdvDeviceById(p[1]) : null, o = p[0] === 'dvo', pt = d ? _wireAdvDevPort(d, o ? 'out' : 'in', k) : null;
    const nm = (pt && String(pt.name || '').trim()) ? String(pt.name).trim() : ((d && d.kind === 'switch') ? 'PORT ' + (k + 1) + (o ? ' OUT' : ' IN') : (o ? 'OUT ' : 'IN ') + (k + 1));
    return (d ? _wireAdvDevLabel(d) + ' ' : '') + nm;
  }
  if(p[0] === 'adst' || p[0] === 'adsm' || p[0] === 'adp'){
    const o = (typeof _wireAdvInstOf === 'function') ? _wireAdvInstOf(pid) : null, nm = o ? _wireAdvAutoCellName(o.ownerId) : '', two = !!o && (parseInt(o.inst.inC, 10) || 1) >= 2;
    return (nm || 'Destination') + ((p[0] === 'adp') ? ' BKP IN' : ((two && !body) ? ' PRI IN' : ' IN'));
  }
  return String(pid || '');
}

// ── Advanced Wire Mode (free-form, standalone) ─────────────────────────────
function _wireAdvHelpers(){
  if(!wireAdvanced || typeof wireAdvanced !== 'object') wireAdvanced = { sources: [], dests: [], dsms: [], wires: [], routers: [], customSources: [], customDests: [], customDsms: [] };
  if(!Array.isArray(wireAdvanced.sources)) wireAdvanced.sources = [];
  if(!Array.isArray(wireAdvanced.dests))   wireAdvanced.dests   = [];
  if(!Array.isArray(wireAdvanced.dsms))    wireAdvanced.dsms    = [];
  if(!Array.isArray(wireAdvanced.wires))   wireAdvanced.wires   = [];
  if(!Array.isArray(wireAdvanced.routers)) wireAdvanced.routers = [];
  if(!Array.isArray(wireAdvanced.customSources)) wireAdvanced.customSources = [];
  if(!Array.isArray(wireAdvanced.customDests))   wireAdvanced.customDests   = [];
  if(!Array.isArray(wireAdvanced.customDsms))    wireAdvanced.customDsms    = [];
  if(!Array.isArray(wireAdvanced.devices))       _lbNotAChange(function(){ wireAdvanced.devices = []; });   /* 16jd: converters / network switches */
  _wireAdvMergeCustomLibrary();   /* wire-custom decision 28 2026-09-22 */   /* 28a: an older show's per-page custom lists become the one library */
  // 16en: older shows may hold several custom sources with the same name —
  // number the duplicates so each card resolves to itself from now on.
  { const _seen = new Set();
    wireAdvanced.customSources.forEach(c => {
      if(!c) return;
      let nm = String(c.name || 'New Source');
      if(_seen.has(nm)){ const stem = nm.replace(/\s+\d+$/, ''); let n = 2; while(_seen.has(stem + ' ' + n)) n++; nm = stem + ' ' + n; _lbNotAChange(function(){ c.name = nm; }); }   /* unsaved-16kr2: a repair of an old show, written with the next save */
      _seen.add(nm);
    }); }
  // Multi-page Advanced — 3 independent canvas slots so a system
  // engineer can keep e.g. "Front of House", "Video Only", "Screen
  // Switcher" on separate pages. Active page's data lives directly on
  // wireAdvanced.{sources,dests,...}; the other two are stashed in
  // _pageData[id] until the user switches to them. _pages stores the
  // (id, name) tuples in display order so tabs render consistently.
  if(!Array.isArray(wireAdvanced._pages) || wireAdvanced._pages.length === 0){
    _lbNotAChange(function(){ wireAdvanced._pages = [
      { id: 'p0', name: 'Page 1' },
      { id: 'p1', name: 'Page 2' },
      { id: 'p2', name: 'Page 3' }
    ]; });   /* the three empty pages every show has: a Look Book with an Advanced wire sheet lit Save with this alone */
  }
  if(!wireAdvanced._activePageId) _lbNotAChange(function(){ wireAdvanced._activePageId = 'p0'; });
  if(!wireAdvanced._pageData || typeof wireAdvanced._pageData !== 'object') _lbNotAChange(function(){ wireAdvanced._pageData = {}; });
}
function _wireAdvPageData(pid){ _wireAdvHelpers(); return (pid === wireAdvanced._activePageId) ? wireAdvanced : (wireAdvanced._pageData[pid] || null); }
function _wireAdvPageUsed(pid){ const d = _wireAdvPageData(pid); if(!d) return false; return ((d.sources||[]).length + (d.dests||[]).length + (d.dsms||[]).length + (d.routers||[]).length + (d.devices||[]).length + (d.wires||[]).length) > 0; }
function _wireAdvNextPageId(){ const ps = wireAdvanced._pages; let n = ps.length, id = 'p' + n; while(ps.some(p => p.id === id) || (wireAdvanced._pageData && wireAdvanced._pageData[id])) id = 'p' + (++n); return id; }
/* a page of Wire > Advanced leaves with everything on it; the pages that only have a number are numbered again */
function _wirePageGone(pid){
  const ps=wireAdvanced._pages; if(wireAdvanced._pageData) delete wireAdvanced._pageData[pid];
  const at=ps.findIndex(function(x){ return x.id===pid; }); if(at>=0) ps.splice(at,1);
  ps.forEach(function(x,i){ if(/^page\s*\d+$/i.test(x.name||'')) x.name='Page '+(i+1); }); _wireAdvEnsurePages();
}
function _wirePageName(pid,name){ const p=wireAdvanced._pages.find(function(x){ return x.id===pid; }), n=String(name||'').trim().slice(0,32); if(p&&n&&n!==p.name){ pushUndo(); p.name=n; } }
/* a copy of a page, on the empty last page or on a new one: that page's id, '' when there is nothing to copy, 'full' when no page more may be made. The cards
   made by hand belong to the show, a copy does not double them (28a) */
function _wirePageCopy(pid){
  _wireAdvHelpers(); const ps=wireAdvanced._pages, src=ps.find(function(x){ return x.id===pid; }), data=_wireAdvPageData(pid); if(!src||!data||!_wireAdvPageUsed(pid)) return '';
  let to=ps[ps.length-1]; if(!to||_wireAdvPageUsed(to.id)){ if(ps.length>=_WIRE_ADV_MAX_PAGES) return 'full'; to=null; }
  pushUndo(); if(!to){ to={id:_wireAdvNextPageId(),name:'Page '+(ps.length+1)}; ps.push(to); }
  const pick=function(k){ return JSON.parse(JSON.stringify(Array.isArray(data[k])?data[k]:[])); };
  wireAdvanced._pageData[to.id]={sources:pick('sources'),dests:pick('dests'),dsms:pick('dsms'),wires:pick('wires'),routers:pick('routers'),devices:pick('devices')};
  to.name=((src.name||'Page')+' copy').slice(0,32); delete to.seed; delete to.seedAsked; return to.id;
}
function _wireAdvAsked(now){ _lbNotAChange(function(){ wireAdvanced._pages[0].seedAsked=now; }); }   /* the question "Simple changed" is asked once per change */
/* page 1 built again from Simple: everything on it goes, one Undo step */
function _wirePage1Again(p0){
  pushUndo(); if(wireAdvanced._activePageId!==p0.id) _wireSwitchPage(p0.id);
  ['sources','dests','dsms','routers','devices','wires'].forEach(function(k){ wireAdvanced[k]=[]; }); _wireAdvSeedFromSimple(true);
}
function _wireAdvEnsurePages(){
  _wireAdvHelpers();
  const ps = wireAdvanced._pages;
  if(ps.length >= 3 && !(ps.length < _WIRE_ADV_MAX_PAGES && _wireAdvPageUsed(ps[ps.length - 1].id))) return;
  _lbNotAChange(_wireAdvEnsurePagesNow);   /* unsaved-16kr2: the spare page is added by the draw */
}
function _wireAdvEnsurePagesNow(){
  const ps = wireAdvanced._pages;
  while(ps.length < 3) ps.push({ id: _wireAdvNextPageId(), name: 'Page ' + (ps.length + 1) });
  while(ps.length < _WIRE_ADV_MAX_PAGES && _wireAdvPageUsed(ps[ps.length - 1].id)) ps.push({ id: _wireAdvNextPageId(), name: 'Page ' + (ps.length + 1) });
}
// 16iv: what Page 1 was built from — so a later change on the Simple side can offer a rebuild
function _wireSimpleFingerprint(){
  const d = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).filter(Boolean).map(x => x.id + '=' + (x.name || ''));
  const m = (typeof dsms !== 'undefined' ? dsms : []).filter(Boolean).map(x => x.id + '=' + (x.name || ''));
  const a = [_wireBuildAllSourceNames(), d, m];   /* 16lc-vpcards-fix (E2): the number order (an older show keeps the order it was fingerprinted in: its numbers are kept as it opens) */
  const x = (typeof _slbFingerprintPart === 'function') ? _slbFingerprintPart() : null; if(x) a.push(x);   /* 16lb-simple (8): the cable plan, only when the user changed the cabling (every page 1 built before keeps matching) */
  return JSON.stringify(a);
}
/* 16lb-simple (8): page 1 is a copy of the Simple drawing now (its tiles where they are, its router, rows, typed IDs, cables and their shapes: _slbBuildPage1) */
// 16iu (Omar): Advanced opens on the show — page 1 takes the show name and the Simple wiring (every source into the
// switcher hub, every destination and AUX out of it), so custom work starts from the real system, not a blank sheet.
// Only an EMPTY page 1 is seeded; a page the user has built is never touched.
function _wireAdvSeedFromSimple(noUndo){
  _wireAdvHelpers();
  const p0 = wireAdvanced._pages[0]; if(!p0) return;
  const nm = showInfo('name').trim().slice(0, 32);
  if(nm && /^page\s*1$/i.test(p0.name || '')) p0.name = nm;
  if(_wireAdvPageUsed(p0.id)) return;
  if(wireAdvanced._activePageId !== p0.id) _wireSwitchPage(p0.id);
  const srcs = _wireBuildAllSourceNames();
  const dests = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).filter(Boolean).map(s => ({ id: s.id, name: s.name || s.id }));
  const dsmNodes = (typeof dsms !== 'undefined' ? dsms : []).filter(Boolean).map(d => ({ id: d.id, name: d.name || d.id }));
  if(!srcs.length && !dests.length && !dsmNodes.length) return;
  if(!noUndo && typeof pushUndo === 'function') pushUndo();
  p0.seed = _wireSimpleFingerprint(); p0.seedAsked = '';
  _slbBuildPage1(p0);   /* 16lb-simple (8): page 1 = the Simple drawing: its tiles where they are, its router, rows, typed IDs and cables */
  _wireAdvSyncRouterCells();
  if(typeof _markDirty === 'function') _markDirty();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
}
function _wireSwitchPage(pid){
  _wireAdvHelpers();
  if(!pid || pid === wireAdvanced._activePageId) return;
  _lbNotAChange(function(){ _wireSwitchPageNow(pid); });   /* the open page tab is a view choice */
}
function _wireSwitchPageNow(pid){
  const cur = wireAdvanced._activePageId;
  wireAdvanced._pageData[cur] = {
    sources: wireAdvanced.sources,
    dests: wireAdvanced.dests,
    dsms: wireAdvanced.dsms,
    wires: wireAdvanced.wires,
    routers: wireAdvanced.routers,
    devices: wireAdvanced.devices   // 16jd
  };
  const nxt = wireAdvanced._pageData[pid] || {
    sources: [], dests: [], dsms: [], wires: [], routers: []
  };
  wireAdvanced.sources       = Array.isArray(nxt.sources) ? nxt.sources : [];
  wireAdvanced.dests         = Array.isArray(nxt.dests)   ? nxt.dests   : [];
  wireAdvanced.dsms          = Array.isArray(nxt.dsms)    ? nxt.dsms    : [];
  wireAdvanced.wires         = Array.isArray(nxt.wires)   ? nxt.wires   : [];
  wireAdvanced.routers       = Array.isArray(nxt.routers) ? nxt.routers : [];
  /* 28a: customSources / customDests / customDsms stay where they are — one library for the whole show */
  wireAdvanced.devices       = Array.isArray(nxt.devices)       ? nxt.devices       : [];   // 16jd
  wireAdvanced._activePageId = pid;
  lbSay('another Wire page is open');
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvAddCustomSource(){
  _wireAdvHelpers();
  if(typeof pushUndo === 'function') pushUndo();
  _srcWcBorn({
    id: _wireAdvNewId('cs'),
    name: _lbvNewName('src'),   /* 16lv-newnames: SOURCE 12, not NEW SOURCE */   /* 16lc-vpcards-fix (E1) */   /* 16ls-onename: never an output's name */
    resolution: '',
    wireColor: _wireRandomPaletteColor()
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvAddCustomDest(){
  _wireAdvHelpers();
  if(typeof pushUndo === 'function') pushUndo();
  wireAdvanced.customDests.push({
    id: _wireAdvNewId('cd'),
    name: _lbvNewName('dst'),   /* 16lv-newnames: DESTINATION 05, not NEW DESTINATION */   /* 16lc-vpcards-fix (E1) */   /* 16kt-wire2: the same numbering the source + already has; 16kz-refresh (L4): never a show output's name */
    w: 1920, h: 1080
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvAddCustomDsm(){
  _wireAdvHelpers();
  if(typeof pushUndo === 'function') pushUndo();
  wireAdvanced.customDsms.push({
    id: _wireAdvNewId('cm'),
    name: _lbvNewName('dsm'),   /* 16lv-newnames: AUX3, not NEW AUX/DSM */   /* 16lc-vpcards-fix (E1) */   /* 16kt-wire2; 16kz-refresh (L4) */
    w: 1920, h: 1080
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}

function _wireAdvSetCustomField(kind, id, field, value){
  _wireAdvHelpers();
  const arr = kind === 'src' ? wireAdvanced.customSources
            : kind === 'dst' ? wireAdvanced.customDests
            : kind === 'dsm' ? wireAdvanced.customDsms : null;
  if(!arr) return;
  const item = arr.find(x => x.id === id);
  if(!item) return;
  if(field === 'name' && (kind === 'dst' || kind === 'dsm') && _kzWireNameRefused(item, value)) return;   /* 16kz-refresh (L4): a show output's name is refused */
  if(typeof pushUndo === 'function') pushUndo();
  // Cascade rename: canvas source instances reference the custom-library
  // entry by NAME (wireAdvanced.sources[i].name). If we only update the
  // library entry's name, the canvas instance is left dangling with the
  // OLD name — which then triggers _wireGetSourceColor / _wireGetSourceMeta
  // to silently auto-create a phantom entry in sources[], showing up as a
  // duplicate source in the panel. Cascade the rename to keep refs in sync.
  if(field === 'name' && (kind === 'src' || String(value || '').trim())) value = _wireAdvUniqueCustomName(value, id, kind);   /* 16en + fix-4: no two cards of a kind may share a name */
  if(kind === 'src' && field === 'name' && item.name !== value){
    const oldName = item.name;
    /* fix-2: the card belongs to the SHOW, so a rename from any page has to reach that card's tiles on EVERY page —
       the same walk the x already has. Without it a tile on another page keeps the old name, loses the card's
       resolution, colour and cable type, and the x can no longer remove it. */
    _wireAdvEachPage(function(pg){ (pg.sources || []).forEach(function(s){ if(s && s.name === oldName) s.name = value; }); });
  }
  const was = kind === 'src' ? [item.name, srcColour(item.name)] : null;   /* 16mb-onecol */
  if(was && field === 'wireColor') srcColourSet(item.name, value);   /* first: it has to know the colour the backgrounds wear */
  item[field] = value; if(was && field === 'name' && was[0] !== value) _srcColourStays(was[0], was[1]);
  if(field === 'connectorType') _ipGiveCustom(item);   /* 16la-ip (P): a custom source has no note: its own IP takes the address; 16la-fix (U3): a hand-made destination / AUX card too */
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}

function _wireAdvDeleteCustom(kind, id){
  _wireAdvHelpers();
  const arrKey = kind === 'src' ? 'customSources'
              : kind === 'dst' ? 'customDests'
              : kind === 'dsm' ? 'customDsms' : null;
  if(!arrKey) return;
  const was = kind === 'src' ? _srcWcAll().filter(function(x){ return x && x.id === id; }).map(function(x){ return [x.name, srcColour(x.name)]; })[0] : null;   /* 16mb-onecol */
  if(typeof pushUndo === 'function') pushUndo();
  _wireAdvDropCustomTiles(kind, id);   /* 28a: the card is the show's, so its tiles and their cables go from EVERY page */
  wireAdvanced[arrKey] = wireAdvanced[arrKey].filter(x => x.id !== id); if(was) _srcColourStays(was[0], was[1]);
  // Also drop any canvas instances + wires referencing this template (the open page; 28a already did every page).
  if(kind === 'dst'){
    const orphanedInstIds = wireAdvanced.dests.filter(d => d.refId === id).map(d => 'adst:' + d.id);
    wireAdvanced.dests = wireAdvanced.dests.filter(d => d.refId !== id);
    wireAdvanced.wires = wireAdvanced.wires.filter(w => !orphanedInstIds.includes(w.fromId) && !orphanedInstIds.includes(w.toId));
  } else if(kind === 'dsm'){
    const orphanedInstIds = wireAdvanced.dsms.filter(d => d.refId === id).map(d => 'adsm:' + d.id);
    wireAdvanced.dsms = wireAdvanced.dsms.filter(d => d.refId !== id);
    wireAdvanced.wires = wireAdvanced.wires.filter(w => !orphanedInstIds.includes(w.fromId) && !orphanedInstIds.includes(w.toId));
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}

// Look up a destination/DSM template by refId from BOTH the home-canvas
// arrays and the Advanced custom library. Used by the Advanced renderer
// so canvas-placed custom items resolve correctly.
function _wireAdvGetDestTemplate(refId){
  if(_cmIsMvRef(refId)) return _cmMvById(String(refId).slice(3));   /* 16la-colour-mv (R): a multiviewer tile names its router cell, its IP */
  const sys = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).find(s => s && s.id === refId);
  if(sys) return sys;
  return ((wireAdvanced && wireAdvanced.customDests) ? wireAdvanced.customDests.find(d => d.id === refId) : null) || _lbhcIoOut(refId, false);   /* 16lp-wirecards */
}
function _wireAdvGetDsmTemplate(refId){
  const sys = (typeof dsms !== 'undefined' ? dsms : []).find(d => d && d.id === refId);
  if(sys) return sys;
  return ((wireAdvanced && wireAdvanced.customDsms) ? wireAdvanced.customDsms.find(d => d.id === refId) : null) || _lbhcIoOut(refId, true);   /* 16lp-wirecards */
}

// One-time migration: when a show loaded with older Advanced wires
// references screens/dsms directly (`dst:<sid>` / `dsm:<dsmId>`), create
// Advanced instances and rewrite the wires to point at them. Runs every
// time the Advanced view renders, but is a no-op once migrated.
function _wireAdvMigrateLegacyWires(){
  _wireAdvHelpers();
  if(!Array.isArray(wireAdvanced.wires) || wireAdvanced.wires.length === 0) return;
  const map = {}; // legacyId → newInstanceNodeId
  function ensureDest(sid){
    const legacy = 'dst:' + sid;
    if(map[legacy]) return map[legacy];
    // Use last-known wireLayout position if any, else default offset.
    const ov = (typeof wireLayout === 'object' && wireLayout) ? wireLayout[legacy] : null;
    const x = (ov && typeof ov.x === 'number') ? ov.x : 480;
    const y = (ov && typeof ov.y === 'number') ? ov.y : 60 + wireAdvanced.dests.length * 48;
    const id = _wireAdvNewId('ad');
    wireAdvanced.dests.push({ id: id, refId: sid, x: x, y: y });
    map[legacy] = 'adst:' + id;
    return map[legacy];
  }
  function ensureDsm(dsmId){
    const legacy = 'dsm:' + dsmId;
    if(map[legacy]) return map[legacy];
    const ov = (typeof wireLayout === 'object' && wireLayout) ? wireLayout[legacy] : null;
    const x = (ov && typeof ov.x === 'number') ? ov.x : 480;
    const y = (ov && typeof ov.y === 'number') ? ov.y : 200 + wireAdvanced.dsms.length * 48;
    const id = _wireAdvNewId('ad');
    wireAdvanced.dsms.push({ id: id, refId: dsmId, x: x, y: y });
    map[legacy] = 'adsm:' + id;
    return map[legacy];
  }
  let mutated = false;
  wireAdvanced.wires.forEach(w => {
    if(typeof w.fromId === 'string' && w.fromId.indexOf('dst:') === 0){ w.fromId = ensureDest(w.fromId.slice(4)); mutated = true; }
    else if(typeof w.fromId === 'string' && w.fromId.indexOf('dsm:') === 0){ w.fromId = ensureDsm(w.fromId.slice(4)); mutated = true; }
    if(typeof w.toId === 'string' && w.toId.indexOf('dst:') === 0){ w.toId = ensureDest(w.toId.slice(4)); mutated = true; }
    else if(typeof w.toId === 'string' && w.toId.indexOf('dsm:') === 0){ w.toId = ensureDsm(w.toId.slice(4)); mutated = true; }
  });
  if(mutated && typeof scheduleAutoSave === 'function') scheduleAutoSave();
}
function _wireOutConn(kind, id){ const t = (kind === 'dsm') ? _wireAdvGetDsmTemplate(id) : ((kind === 'mv') ? _cmMvById(id) : _wireAdvGetDestTemplate(id)); return (t && t.connectorType) || ''; }

// Add a new router matrix to the Advanced canvas. n is 10 / 20 / 30 / 40.
function _wireAdvAddRouter(n){
  _wireAdvHelpers();
  const size = Math.max(2, Math.min(40, parseInt(n, 10) || 10));
  // Pre-fill input/output names empty; assignedInput=null means no route.
  const inputs  = Array.from({ length: size }, () => ({ name: '' }));
  const outputs = Array.from({ length: size }, () => ({ name: '', assignedInput: null }));
  // 2x router constants must match _wireRenderAdvancedDiagram and the
  // .wire-router-* CSS row/column locks.
  const ROUTER_W = 820;   // 16el: 6-col tile (Slot columns) for routers too
  const ROUTER_H = _WTL_RT_TOP + size * 44 + 4;   /* title + subtitle + header + rows + bottom (16ld-tools: the 110 px title) */
  const ROUTER_GAP = 40;
  let cx, cy;
  // Placement rule: if there are existing routers on this page, drop the
  // new one immediately to the LEFT of the leftmost existing router so
  // additions stack right-to-left without overlapping. The very first
  // router lands at the visible viewport centre as before.
  if(wireAdvanced.routers.length > 0){
    let leftmost = wireAdvanced.routers[0];
    for(let i = 1; i < wireAdvanced.routers.length; i++){
      if(wireAdvanced.routers[i].x < leftmost.x) leftmost = wireAdvanced.routers[i];
    }
    cx = leftmost.x - ROUTER_W - ROUTER_GAP;
    cy = leftmost.y;
  } else {
    // First router: anchor at a small FIXED offset near the content origin —
    // NOT the current visible-viewport center. The viewBox is a huge padded
    // "infinite" canvas, so the visible center maps to a SCROLL-DEPENDENT
    // coordinate; if the canvas happened to be scrolled toward a corner the
    // router landed ~2000px out in the void, which blew up the content bbox
    // and forced Fit to clamp to 25% with the router off-screen. A fixed
    // origin keeps the bbox tight; the auto-frame below brings it into view
    // at a sane zoom no matter where the canvas was scrolled.
    cx = 80; cy = 80;
  }
  { const _spot = _wireAdvFreeSpot(820, _WTL_RT_TOP + 4 + size * 44 + 36, cx, cy); cx = _spot.x; cy = _spot.y; }   /* 16kf */
  if(typeof pushUndo === 'function') pushUndo();
  const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  wireAdvanced.routers.push({
    id: id, color: _wireRandomPaletteColor(), hdr: _WTL_HDR,   /* 16ld-tools: the tool's palette colour, stored when it is made */
    title: 'ROUTER I/O',
    label: 'UNTITLED ' + size + 'X' + size + ' ENGINEERING RACK',
    size: size,
    x: cx, y: cy,
    inputs: inputs,
    outputs: outputs,
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
  // Auto-fit so the user immediately sees the newly-added router —
  // especially helpful for 30x40 matrices that wouldn't otherwise fit on
  // screen at the current zoom. requestAnimationFrame waits for the SVG
  // re-render to settle before Fit reads its dimensions.
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view',id); });
}
// Asymmetric router (Sources count ≠ Destinations count allowed) — same plain
// router tile; rows past the smaller side render dead on that side.
function _wireAdvAddRouterAsym(nIn, nOut){
  _wireAdvHelpers();
  const inC  = Math.max(1, Math.min(64, parseInt(nIn, 10)  || 16));
  const outC = Math.max(1, Math.min(64, parseInt(nOut, 10) || 16));
  const size = Math.max(inC, outC);
  const inputs  = Array.from({ length: size }, () => ({ name: '' }));
  const outputs = Array.from({ length: size }, () => ({ name: '', assignedInput: null }));
  const ROUTER_W = 820, ROUTER_GAP = 40;   // 16el
  let cx, cy;
  if(wireAdvanced.routers.length > 0){
    let leftmost = wireAdvanced.routers[0];
    for(let i = 1; i < wireAdvanced.routers.length; i++){
      if(wireAdvanced.routers[i].x < leftmost.x) leftmost = wireAdvanced.routers[i];
    }
    cx = leftmost.x - ROUTER_W - ROUTER_GAP; cy = leftmost.y;
  } else { cx = 80; cy = 80; }
  { const _spot = _wireAdvFreeSpot(820, _WTL_RT_TOP + 4 + size * 44 + 36, cx, cy); cx = _spot.x; cy = _spot.y; }   /* 16kf */
  if(typeof pushUndo === 'function') pushUndo();
  const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  wireAdvanced.routers.push({
    id: id, color: _wireRandomPaletteColor(), hdr: _WTL_HDR, title: 'ROUTER I/O',   /* 16ld-tools */
    label: 'UNTITLED ' + inC + 'X' + outC + ' ENGINEERING RACK',
    size: size, inC: inC, outC: outC,
    x: cx, y: cy, inputs: inputs, outputs: outputs,
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view',id); });
}

// ── Switcher I/O (2026-07-04) — a router-tile variant with ASYMMETRIC in/out
// counts and per-row SLOT fields (modeled on real show books: PixelHue Q8,
// ATEM, Barco E2). Lives in wireAdvanced.routers with kind:'switcher' so ALL
// router plumbing (ports, wires, drag, delete, save/undo/export) applies.
function _wireAdvAddSwitcher(model, nIn, nOut){
  _wireAdvHelpers();
  const inC  = Math.max(1, Math.min(64, parseInt(nIn, 10)  || 8));
  const outC = Math.max(1, Math.min(64, parseInt(nOut, 10) || 8));
  const size = Math.max(inC, outC);   // row count drives tile height + port math
  const inputs  = Array.from({ length: size }, () => ({ name: '', slot: '' }));
  const outputs = Array.from({ length: size }, () => ({ name: '', slot: '', assignedInput: null }));
  const SW_W = 820, SW_GAP = 40;      // wider than routers: 6 columns w/ slots
  let cx, cy;
  if(wireAdvanced.routers.length > 0){
    let leftmost = wireAdvanced.routers[0];
    for(let i = 1; i < wireAdvanced.routers.length; i++){
      if(wireAdvanced.routers[i].x < leftmost.x) leftmost = wireAdvanced.routers[i];
    }
    cx = leftmost.x - SW_W - SW_GAP;
    cy = leftmost.y;
  } else { cx = 80; cy = 80; }
  { const _spot = _wireAdvFreeSpot(820, _WTL_RT_TOP + 4 + size * 44 + 36, cx, cy); cx = _spot.x; cy = _spot.y; }   /* 16kf */
  if(typeof pushUndo === 'function') pushUndo();
  const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  wireAdvanced.routers.push({
    id: id, kind: 'switcher', color: _wireRandomPaletteColor(), hdr: _WTL_HDR,   /* 16ld-tools */
    title: String(model || 'SWITCHER I/O').toUpperCase(),
    label: inC + ' IN \u00b7 ' + outC + ' OUT',
    size: size, inC: inC, outC: outC,
    x: cx, y: cy, inputs: inputs, outputs: outputs,
  });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view',id); });
}
// 16ix: a tile built from an Advanced I/O Patch page — inputs = its sources (backup right under its primary),
// outputs = its destinations then multiviewers, names typed in (they stay until a wire renames them).
function _wireAdvAddPatchTile(pageIdx){
  _wireAdvHelpers();
  const pg=(typeof ioAdvanced!=='undefined'&&ioAdvanced&&ioAdvanced.pages)?ioAdvanced.pages[pageIdx]:null; if(!pg) return;
  const ins=(pg.sources||[]).filter(function(r){ return r&&(r.name||'').trim()&&_ioAdvRowPrints(r); });   /* 16kt-merge */ /* a row 'not in the show' stays off the tile, as off the page-1 sheet */
  const outs=(pg.dests||[]).concat(pg.mvs||[]).filter(function(r){ return r&&(r.name||'').trim()&&_ioAdvRowPrints(r); });
  const inC=Math.max(1,ins.length), outC=Math.max(1,outs.length), size=Math.max(inC,outC);
  const inputs=Array.from({ length: size }, function(_, i){ const r=ins[i]; return { name: r?r.name:'', slot: '', auto: !r, wireId: null }; });
  const outputs=Array.from({ length: size }, function(_, i){ const r=outs[i]; return { name: r?r.name:'', slot: '', assignedInput: null, auto: !r, wireId: null }; });
  const SW_W=820, SW_GAP=40; let cx, cy;
  if(wireAdvanced.routers.length>0){ let lm=wireAdvanced.routers[0]; for(let i=1;i<wireAdvanced.routers.length;i++){ if(wireAdvanced.routers[i].x<lm.x) lm=wireAdvanced.routers[i]; } cx=lm.x-SW_W-SW_GAP; cy=lm.y; } else { cx=80; cy=80; }
  { const _spot = _wireAdvFreeSpot(820, _WTL_RT_TOP + 4 + size * 44, cx, cy); cx = _spot.x; cy = _spot.y; }
  if(typeof pushUndo==='function') pushUndo();
  wireAdvanced.routers.push({ id: 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), kind: 'switcher', color: _wireRandomPaletteColor(), hdr: _WTL_HDR, title: String(pg.name||'PATCH').toUpperCase(), label: inC+' IN \u00b7 '+outC+' OUT', size: size, inC: inC, outC: outC, x: cx, y: cy, inputs: inputs, outputs: outputs, patchPage: pg.id, patchUid: pg.uid || '' });
  if(typeof scheduleAutoSave==='function') scheduleAutoSave();
  lbSay('draw Wire now');
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view',(wireAdvanced.routers[wireAdvanced.routers.length - 1] || {}).id); });
}
// 16ja (Omar): a tile built from a patch page keeps that page's name — the tile's name box is locked and a rename on the
// patch side flows here (and to the I/O Tools list, which reads the page name live). A tile whose page is gone unlocks.
function _wireAdvSyncPatchTitles(){
  if(typeof ioAdvanced==='undefined'||!ioAdvanced||!Array.isArray(ioAdvanced.pages)) return false;
  _wireAdvHelpers();
  const pages=ioAdvanced.pages; let changed=false;
  const fix=function(list){ (list||[]).forEach(function(r){ if(!r||!(r.patchUid||r.patchPage)) return; let pg=r.patchUid?pages.find(function(p){ return p&&p.uid===r.patchUid; }):null; if(!pg&&!r.patchUid) pg=pages.find(function(p){ return p&&p.id===r.patchPage; }); if(!pg){ delete r.patchUid; delete r.patchPage; changed=true; return; } if(!r.patchUid&&pg.uid){ r.patchUid=pg.uid; changed=true; } const want=String(pg.name||'PATCH').toUpperCase(); if(r.title!==want){ r.title=want; changed=true; } }); };
  fix(wireAdvanced.routers);
  Object.keys(wireAdvanced._pageData||{}).forEach(function(k){ fix(wireAdvanced._pageData[k]&&wireAdvanced._pageData[k].routers); });
  return changed;
}
// 16jw (Omar): the converter's way, on switchers and routers too. "+ In" / "+ Out" add a row at the bottom; × on a row
// removes it (refused while it holds a cable) and the rows below move up, wires and routes following. The pencil stays
// for a bulk resize. Tiles sized by an I/O Patch page keep their rows.
function _wireRouterEditable(r){ return !!r && !(r.patchUid || r.patchPage); }
function _wireAdvRouterRelabel(r){ if(/^UNTITLED \d+X\d+ ENGINEERING RACK$/.test(r.label || '')){ r.label = 'UNTITLED ' + (r.inC || r.size) + 'X' + (r.outC || r.size) + ' ENGINEERING RACK'; return; } if(!r.label || /^\d+ IN \u00b7 \d+ OUT$/.test(r.label) || /^Router \d+x\d+$/.test(r.label)) r.label = (r.inC || r.size) + ' IN \u00b7 ' + (r.outC || r.size) + ' OUT'; }
function _wireAdvRouterPad(r){ if(r.inC == null) r.inC = r.size || (r.inputs || []).length || 1; if(r.outC == null) r.outC = r.size || (r.outputs || []).length || 1;   /* 16jx: menu routers carry no counts yet */ const size = Math.max(r.inC || 1, r.outC || 1, 1); if(!Array.isArray(r.inputs)) r.inputs = []; if(!Array.isArray(r.outputs)) r.outputs = []; while(r.inputs.length < size) r.inputs.push({ name: '', slot: '' }); while(r.outputs.length < size) r.outputs.push({ name: '', slot: '', assignedInput: null }); r.inputs.length = size; r.outputs.length = size; r.size = size; }
function _wireAdvRouterAddPort(id, side){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === id); if(!r || !_wireRouterEditable(r)) return;
  const cur = (side === 'in') ? (r.inC || r.size) : (r.outC || r.size); if(cur >= 64) return;
  if(typeof pushUndo === 'function') pushUndo();
  const _ob = _wireAdvTileBottom('router:' + id);   /* 16kf */
  if(side === 'in') r.inC = cur + 1; else r.outC = cur + 1;
  _wireAdvRouterPad(r); _wireAdvRouterRelabel(r);
  _wireAdvPushBelow('router:' + id, _ob);   /* 16kf: a taller tile pushes the tiles stacked under it down */
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvRouterRemovePort(id, side, idx){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === id); if(!r || !_wireRouterEditable(r)) return;
  const cnt = (side === 'in') ? (r.inC || r.size) : (r.outC || r.size); if(idx < 0 || idx >= cnt) return;
  if(cnt <= 1){ lbSay('tell the user',{ variant: 'warning', title: 'Last row', message: 'A tile keeps at least one ' + (side === 'in' ? 'input' : 'output') + '.' }); return; }
  const tag = (side === 'in') ? 'rip' : 'rop'; const pid = tag + ':' + id + ':' + idx;
  if((wireAdvanced.wires || []).some(w => w.fromId === pid || w.toId === pid)){ lbSay('tell the user',{ variant: 'warning', title: 'Port in use', message: 'That row still has a cable on it. Delete the cable first, then remove the row.' }); return; }
  if(typeof pushUndo === 'function') pushUndo();
  const arr = (side === 'in') ? r.inputs : r.outputs; arr.splice(idx, 1);
  if(side === 'in') r.inC = cnt - 1; else r.outC = cnt - 1;
  _wireAdvRouterPad(r); _wireAdvRouterRelabel(r);
  const remap = function(x){ const m = x && x.match(/^(rip|rop):([^:]+):(\d+)$/); if(!m || m[2] !== id || m[1] !== tag) return x; const k = parseInt(m[3], 10); return (k > idx) ? (tag + ':' + id + ':' + (k - 1)) : x; };
  (wireAdvanced.wires || []).forEach(w => { w.fromId = remap(w.fromId); w.toId = remap(w.toId); });
  if(side === 'in') r.outputs.forEach(o => { if(o && o.assignedInput != null){ if(o.assignedInput === idx) o.assignedInput = null; else if(o.assignedInput > idx) o.assignedInput--; } });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}

// ── Devices (16jd, Omar / a show drawing) ─────────────────────────────────
// Converter = two independent port lists (In | Out), each port with its own
// cable type + name, "+" per side, "×" per port, dead cells where a side is
// shorter. Switch = one list of ports (a network switch: every port is in AND
// out, so dvi:/dvo: share the row). Tile geometry is analytic (the drag code
// and the drop-row inference read it too) — keep _wireAdvDevGeom the one truth.
function _wireAdvDevRows(d){ return (d && d.kind === 'switch') ? (d.ins || []).length : Math.max(((d && d.ins) || []).length, ((d && d.outs) || []).length); }
function _wireAdvDevGeom(d){
  const rows = _wireAdvDevRows(d);
  const w = (d.kind === 'switch') ? 300 : 440;
  const h = _wtlDvTop(d) + rows * 36 + 36 + 4;   /* title + header + rows + the "+" row + border (16lc-picsize: a network switch's title is 88, a converter's 44) */
  return { w: w, h: h, rows: rows, portY: function(i){ return d.y + _wtlDvTop(d) + i * 36 + 18; } };
}
function _wireAdvDevPort(d, side, i){ if(!d) return null; const arr = (side === 'out' && d.kind !== 'switch') ? d.outs : d.ins; return (arr && arr[i]) || null; }
function _wireAdvDeviceById(id){ _wireAdvHelpers(); return (wireAdvanced.devices || []).find(x => x.id === id) || null; }
function _wireAdvDevLabel(d){ return d ? (d.name || (d.kind === 'switch' ? 'Switch' : 'Converter')) : ''; }
function _wireAdvDeviceField(id, field, value){
  const d = _wireAdvDeviceById(id); if(!d) return;
  if(typeof pushUndo === 'function') pushUndo();
  d[field] = String(value || '').trim();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');   // onchange fires on blur / Enter, so nothing loses focus; router cells fed by this device pick up the name
}
function _wireAdvDevicePortName(id, side, i, value){
  const d = _wireAdvDeviceById(id); const p = _wireAdvDevPort(d, side, i); if(!p) return;
  if(typeof pushUndo === 'function') pushUndo();
  p.name = String(value || '').trim();
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
// key = '<devId>:<side>:<i>' — what the shared connector dropdown carries in data-sys-id.
function _wireAdvDevicePortConn(key, value){
  const parts = String(key || '').split(':'); if(parts.length < 3) return;
  const i = parseInt(parts[parts.length - 1], 10); const side = parts[parts.length - 2]; const id = parts.slice(0, parts.length - 2).join(':');
  const d = _wireAdvDeviceById(id); const p = _wireAdvDevPort(d, side, i); if(!p) return;
  if(typeof pushUndo === 'function') pushUndo();
  p.conn = value || '';
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvDeviceAddPort(id, side){
  const d = _wireAdvDeviceById(id); if(!d) return;
  const arr = (side === 'out' && d.kind !== 'switch') ? d.outs : d.ins;
  if(arr.length >= 64) return;
  if(typeof pushUndo === 'function') pushUndo();
  const last = arr[arr.length - 1];
  const _ob = _wireAdvTileBottom('device:' + id);
  arr.push({ conn: last ? (last.conn || '') : (d.kind === 'switch' ? 'Ethernet' : ''), name: '' });   // a new port copies the cable type above it
  _wireAdvPushBelow('device:' + id, _ob);
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvDeviceRemovePort(id, side, i){
  const d = _wireAdvDeviceById(id); if(!d) return;
  const isSw = d.kind === 'switch';
  const arr = (side === 'out' && !isSw) ? d.outs : d.ins;
  if(!arr[i]) return;
  // A port with a cable on it stays — delete the cable first, never orphan a wire.
  const pin = 'dvi:' + id + ':' + i, pout = 'dvo:' + id + ':' + i;
  const used = (wireAdvanced.wires || []).some(w => {
    if(isSw) return w.fromId === pout || w.toId === pin || w.fromId === pin || w.toId === pout;
    return side === 'in' ? (w.toId === pin || w.fromId === pin) : (w.fromId === pout || w.toId === pout);
  });
  if(used){ lbSay('tell the user',{ title: 'Port in use', message: 'That port still has a cable on it. Delete the cable first, then remove the port.' }); return; }
  if(typeof pushUndo === 'function') pushUndo();
  arr.splice(i, 1);
  // The ports below move up one row — their wires follow.
  const remap = function(pid){
    const m = pid && pid.match(/^(dvi|dvo):([^:]+):(\d+)$/); if(!m || m[2] !== id) return pid;
    const k = parseInt(m[3], 10);
    const sameSide = isSw ? true : ((m[1] === 'dvi') === (side === 'in'));
    return (sameSide && k > i) ? (m[1] + ':' + id + ':' + (k - 1)) : pid;
  };
  (wireAdvanced.wires || []).forEach(w => { w.fromId = remap(w.fromId); w.toId = remap(w.toId); });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvAddDevice(kind, nIn, nOut){
  _wireAdvHelpers();
  const isSw = kind === 'switch';
  const inC = Math.max(1, Math.min(64, parseInt(nIn, 10) || (isSw ? 8 : 2)));
  const outC = isSw ? 0 : Math.max(0, Math.min(64, parseInt(nOut, 10) || 2));
  const mk = function(n, conn){ return Array.from({ length: n }, () => ({ conn: conn, name: '' })); };
  // Land below everything already on the page (routers stack at the top-left, sources fan down the left).
  let bottom = 20;
  const all = [].concat(
    wireAdvanced.sources.map(s => 'asrc:' + s.id), wireAdvanced.dests.map(d => 'adst:' + d.id),
    wireAdvanced.dsms.map(d => 'adsm:' + d.id), wireAdvanced.routers.map(r => 'router:' + r.id),
    (wireAdvanced.devices || []).map(d => 'device:' + d.id));
  all.forEach(nid => { const r = _wireAdvNodeRect(nid); if(r && r.y + r.h > bottom) bottom = r.y + r.h; });
  if(typeof pushUndo === 'function') pushUndo();
  const id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  wireAdvanced.devices.push({ id: id, kind: isSw ? 'switch' : 'converter', color: _wireRandomPaletteColor(), hdr: isSw ? _WTL_HDR : _WTL_HDR_D, name: '', x: 80, y: (all.length ? bottom + 60 : 80), ins: mk(inC, isSw ? 'Ethernet' : ''), outs: mk(outC, '') });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view',id); });
}

// Field-update callbacks from the router tile's inputs/selects.
function _wireAdvRouterField(routerId, field, value){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === routerId);
  if(!r) return;
  if(typeof pushUndo === 'function') pushUndo();
  r[field] = value;
  if(field === 'title') lbSay('a tool has a new name','router', routerId);   /* 16ld-tools: the picture box shows the new name, nothing redraws */
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  // Skip full re-render here — input is already at its new value and we
  // don't want the field to lose focus mid-edit.
}
function _wireAdvRouterInputName(routerId, idx, value){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === routerId);
  if(!r || !r.inputs[idx]) return;
  if(typeof pushUndo === 'function') pushUndo();
  r.inputs[idx].name = value;
  r.inputs[idx].auto = !String(value || '').trim();   // 16et: typed = yours; cleared = back to auto
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now'); // re-render so the Assigned-Source dropdown labels refresh
}
function _wireAdvRouterOutputName(routerId, idx, value){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === routerId);
  if(!r || !r.outputs[idx]) return;
  if(typeof pushUndo === 'function') pushUndo();
  r.outputs[idx].name = value;
  r.outputs[idx].auto = !String(value || '').trim();   // 16et
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _cmTileColor(kind,refId){
  const c=_cmShowColor(kind,refId); if(c) return c;
  const wa=(typeof wireAdvanced==='object'&&wireAdvanced)||{}, h=((kind==='dsm'?wa.customDsms:wa.customDests)||[]).find(function(x){ return x&&x.id===refId; });
  if(!h&&_lbhcIoOut(refId,kind==='dsm')) return '#0e7490';   /* 16lp-wirecards */
  return (h&&h.wireColor)||(kind==='dsm'?'#2d8a5e':'#0e7490');   /* a hand-made card's own colour, as its card shows it */
}
function _cmIsMvRef(ref){ return typeof ref==='string'&&ref.indexOf('mv:')===0; }
/* ADVANCED */
function _cmMvAdvDrop(mvId,x,y){
  const m=_cmMvById(mvId); if(!m) return false;
  _wireAdvHelpers();
  const ref='mv:'+m.id, have=(wireAdvanced.dests||[]).find(function(d){ return d&&d.refId===ref; });
  if(typeof pushUndo==='function') pushUndo();
  if(have){ have.x=x; have.y=y; } else wireAdvanced.dests.push({ id:_wireAdvNewId('ad'), refId:ref, x:x, y:y });
  return true;
}
/* SIMPLE */
function _cmMvSimpleIds(){ return (typeof wireSettings==='object'&&wireSettings&&Array.isArray(wireSettings.mvSimple))?wireSettings.mvSimple:[]; }
function _cmMvSimpleNodes(){ const out=[]; _cmMvSimpleIds().forEach(function(id){ const m=_cmMvById(id); if(m&&!out.some(function(o){ return o.id===m.id; })) out.push({ id:m.id, name:m.name||'MV' }); }); return out; }
function _cmMvSimpleForget(ids){   /* Simple: the multiviewers taken off (the list, their spot, their cable's moves) */
  if(!ids||!ids.length) return;
  if(wireSettings&&Array.isArray(wireSettings.mvSimple)){ wireSettings.mvSimple=wireSettings.mvSimple.filter(function(x){ return ids.indexOf(x)<0; }); if(!wireSettings.mvSimple.length) delete wireSettings.mvSimple; }
  ids.forEach(function(id){
    if(typeof wireLayout==='object'&&wireLayout) delete wireLayout['mv:'+id];
    ['edgeOffsets','edgeYOffsets'].forEach(function(k){ const o=wireSettings&&wireSettings[k]; if(o&&typeof o==='object') Object.keys(o).forEach(function(key){ if(key.slice(-(id.length+4))==='→mv:'+id) delete o[key]; }); });
  });
}
/* 16lb-simple: _cmSimpleMvDelete is gone: Delete / the × takes any tile off Simple (_slbDeleteKey, _slbRemoveTiles) */
function _cmMvDropTiles(mvId){   /* a multiviewer deleted from the show: its tiles and their cables go from every page, and from Simple */
  const ref='mv:'+mvId;
  if(typeof _wireAdvEachPage==='function') _wireAdvEachPage(function(pg){ const n0=(pg.dests||[]).length; pg.dests=(pg.dests||[]).filter(function(d){ return !(d&&d.refId===ref); }); if(pg.dests.length!==n0&&typeof _wireAdvSweepPageWires==='function') _wireAdvSweepPageWires(pg); });
  _cmMvSimpleForget([String(mvId)]);
}
// Source-tile height for a given out count (1-6). 110 baseline; grows so
// the extra OUT dots (mid + 18px steps) keep a 9px bottom margin.
function _wireAdvSrcTileH(s){
  const oc = Math.min(6, Math.max(1, parseInt(s && s.outC, 10) || 1));
  // 16ej (Omar): 1–2 outputs sit at mid-edge on the 110px tile. From the 3rd
  // output the tile grows so OUT 1 (pinned to h/2 by the wire-engine math)
  // starts BELOW the name / resolution / type block (block bottom ≈ 74px →
  // h/2 ≥ 86) and the numbered dots + any name fields stack under it with a
  // 9px bottom margin (h ≥ 36·oc − 18).
  if(oc < 3 && !(oc === 2 && s && s.portLabels)) return 110;   /* 16lr-twoout (#26, Omar: "this need to be fixed. that should not happen.") */
  return Math.max(172, 36 * oc - 18);
}
function _wireAdvNormalizeRouterEndpoints(fromId, toId, type){
  // 16jd: a destination / AUX pulled onto a converter or switch hangs off that row's OUT port.
  if(type === 'rport-in' && toId.indexOf('dvi:') === 0 && (fromId.indexOf('adst:') === 0 || fromId.indexOf('adsm:') === 0)){
    const dp = toId.split(':'); const dev = _wireAdvDeviceById(dp[1]);
    const nOut = dev ? ((dev.kind === 'switch') ? (dev.ins || []).length : (dev.outs || []).length) : 0;
    if(nOut > 0){
      const k = Math.min(parseInt(dp[2], 10) || 0, nOut - 1);
      return { fromId: 'dvo:' + dp[1] + ':' + k, toId: fromId, type: (fromId.indexOf('adsm:') === 0) ? 'dsm' : 'destination' };
    }
  }
  if(type === 'rport-in' && toId.indexOf('rip:') === 0 && (fromId.indexOf('adst:') === 0 || fromId.indexOf('adsm:') === 0)){
    const rp = toId.split(':');   // ['rip', routerId, idx]
    return { fromId: 'rop:' + rp[1] + ':' + rp[2], toId: fromId, type: (fromId.indexOf('adsm:') === 0) ? 'dsm' : 'destination' };
  }
  return { fromId: fromId, toId: toId, type: type };
}

// When a wire lands on a router input port, copy the source's name into
// the router's input row Source cell. When a router OUTPUT wire lands on
// a destination / DSM, copy the target's name into the router's output
// row Destination cell. User-edited names are preserved unless empty.
// 16et: router / switcher cells FOLLOW their wiring. Auto-filled cells carry
// auto:true and are recomputed on every render (source renamed, output
// relabeled, wire moved or deleted); a cell the user typed (auto:false) is left
// alone, and clearing it hands it back to auto. Rule (Omar): the FIRST output
// reads the source name; later outputs read their own label, or "PPT 2" until
// they are named. Output-side cells read the destination they feed.
function _wireAdvAutoCellName(fromId){
  _wireAdvHelpers();
  if(fromId.indexOf('asrc:') === 0){ const s = wireAdvanced.sources.find(x => x.id === fromId.slice(5)); return s ? (s.name || '') : ''; }   // 16jv: the Source cell is the machine; its point lives in the ID cell
  if(fromId.indexOf('asp:') === 0){ const p = fromId.split(':'); const s = wireAdvanced.sources.find(x => x.id === p[1]); return s ? (s.name || '') : ''; }   // 16jv
  if(fromId.indexOf('rop:') === 0){ const p = fromId.split(':'); const r = wireAdvanced.routers.find(x => x.id === p[1]); const o = r && r.outputs[parseInt(p[2], 10)]; if(!o) return ''; const src = (o.assignedInput != null && r.inputs[o.assignedInput]) ? r.inputs[o.assignedInput] : null; if(src && src.name) return src.name; return r.title || r.label || 'Router'; }   // 16jx: the routed input follows through; otherwise the router itself, never the device this output feeds
  if(fromId.indexOf('adst:') === 0){ const inst = wireAdvanced.dests.find(d => d.id === fromId.slice(5)); const s = inst ? _wireAdvGetDestTemplate(inst.refId) : null; return s ? (s.name || s.id) : ''; }
  if(fromId.indexOf('adsm:') === 0){ const inst = wireAdvanced.dsms.find(d => d.id === fromId.slice(5)); const d = inst ? _wireAdvGetDsmTemplate(inst.refId) : null; return d ? (d.name || d.id) : ''; }
  if(fromId.indexOf('dvo:') === 0){ const p = fromId.split(':'); const d = _wireAdvDeviceById(p[1]); return d ? _wireAdvDevLabel(d) : ''; }   // 16jd · 16jv: the port moves to the ID cell
  return '';
}
function _wireAdvAutoTargetName(toId){
  _wireAdvHelpers();
  if(toId.indexOf('adst:') === 0 || toId.indexOf('adsm:') === 0) return _wireAdvAutoCellName(toId);
  if(toId.indexOf('adp:') === 0){ const o = _wireAdvInstOf(toId); return o ? _wireAdvAutoCellName(o.ownerId) : ''; }   // 16ez · 16jv: BKP moves to the ID cell
  if(toId.indexOf('dst:') === 0){ const s = (typeof screens !== 'undefined' ? _bdNoBd(screens) : []).find(x => x.id === toId.slice(4)); return s ? (s.name || s.id) : ''; }
  if(toId.indexOf('dsm:') === 0){ const d = (typeof dsms !== 'undefined' ? dsms : []).find(x => x.id === toId.slice(4)); return d ? (d.name || d.id) : ''; }
  if(toId.indexOf('rip:') === 0){ const p = toId.split(':'); const r = wireAdvanced.routers.find(x => x.id === p[1]); return r ? (r.title || r.label || 'Router') : ''; }   // 16jv: IN n moves to the ID cell
  if(toId.indexOf('dvi:') === 0){ const p = toId.split(':'); const d = _wireAdvDeviceById(p[1]); return d ? _wireAdvDevLabel(d) : ''; }   // 16jd · 16jv
  return '';
}
// 16jv (Omar): the ID cell. Input side = the source's output point (its name, OUT n on a multi-point machine, blank on a
// plain single-output one), a converter / switch output port, or OUT n of an upstream router. Output side = BKP on a
// destination's backup input, a device input port, IN n of a downstream router; blank otherwise.
function _wireAdvAutoCellPt(fromId){
  _wireAdvHelpers();
  if(fromId.indexOf('asrc:') === 0 || fromId.indexOf('asp:') === 0){
    const p = fromId.split(':'); const s = wireAdvanced.sources.find(x => x.id === p[1]); if(!s) return '';
    const k = (fromId.indexOf('asp:') === 0) ? (parseInt(p[2], 10) || 0) : 0;
    const lbl = (s.portLabels && s.portNames && s.portNames[k]) ? String(s.portNames[k]).trim() : '';
    if(lbl) return lbl;
    return ((parseInt(s.outC, 10) || 1) > 1) ? ('OUT ' + (k + 1)) : '';
  }
  if(fromId.indexOf('dvo:') === 0){ const p = fromId.split(':'); const d = _wireAdvDeviceById(p[1]); if(!d) return ''; const k = parseInt(p[2], 10) || 0; const pt = _wireAdvDevPort(d, 'out', k); return (pt && pt.name) ? pt.name : ((d.kind === 'switch' ? 'Port ' : 'Out ') + (k + 1)); }
  if(fromId.indexOf('rop:') === 0){ const p = fromId.split(':'); const r = wireAdvanced.routers.find(x => x.id === p[1]); const o = r && r.outputs[parseInt(p[2], 10) || 0]; const src = (o && o.assignedInput != null && r.inputs[o.assignedInput]) ? r.inputs[o.assignedInput] : null; if(src) return src.pt || ''; return 'OUT ' + ((parseInt(p[2], 10) || 0) + 1); }   // 16jx
  return '';
}
function _wireAdvAutoTargetPt(toId){
  _wireAdvHelpers();
  if(toId.indexOf('adp:') === 0) return 'BKP';
  if(toId.indexOf('dvi:') === 0){ const p = toId.split(':'); const d = _wireAdvDeviceById(p[1]); if(!d) return ''; const k = parseInt(p[2], 10) || 0; const pt = _wireAdvDevPort(d, 'in', k); return (pt && pt.name) ? pt.name : ((d.kind === 'switch' ? 'Port ' : 'In ') + (k + 1)); }
  if(toId.indexOf('rip:') === 0){ const p = toId.split(':'); return 'IN ' + ((parseInt(p[2], 10) || 0) + 1); }
  return '';
}
function _wireAdvSwitcherPt(routerId, side, idx, value){
  _wireAdvHelpers();
  const r = wireAdvanced.routers.find(x => x.id === routerId); if(!r) return;
  const arr = (side === 'in') ? r.inputs : r.outputs; if(!arr || !arr[idx]) return;
  if(typeof pushUndo === 'function') pushUndo();
  arr[idx].pt = String(value || '').trim();
  arr[idx].ptAuto = !arr[idx].pt;   // typed = yours; cleared = back to auto
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _wireAdvSyncRouterCells(){
  _wireAdvHelpers();
  const wires = wireAdvanced.wires || [];
  let changed = false;
  for(let pass = 0; pass < 2; pass++) (wireAdvanced.routers || []).forEach(r => {   // 16jx: two passes, a router's routed name reaches the next tile in one render
    // 16eu (Omar: "super important"): the port always reflects what is plugged
    // into it. Each cell remembers the wire that named it (wireId); the moment
    // that cable is removed, swapped or re-attached the port takes the NEW
    // source's name (or clears) — even if the user had typed something for the
    // old cable. Only while the SAME cable stays connected is typed text kept.
    const _isDefaultName = n => /^New (Source|Destination)( \d+)?$/i.test(n || '');
    function settle(cell, w, want, wantPt){
      const wid = w ? w.id : null;
      if(cell.wireId === undefined){
        cell.wireId = wid;   // older shows: untouched, matching or default-named = auto
        if(cell.auto === undefined) cell.auto = (!cell.name) || (!!w && cell.name === want) || _isDefaultName(cell.name);
      } else if(cell.wireId !== wid){
        cell.wireId = wid; cell.auto = true;   /* 16kk: the ID cell is NOT reset here. A typed ID stays through a plug, pull or swap; a cell still on auto (ptAuto) follows the new cable below */
      }
      // 16jv: the ID cell follows the same rule. A Slot typed before 16jv becomes a typed ID, once.
      if(cell.ptAuto === undefined){
        if(!cell.pt && cell.slot && String(cell.slot).trim()){ cell.pt = String(cell.slot).trim(); delete cell.slot; }
        cell.ptAuto = !(cell.pt && String(cell.pt).trim()) || (!!w && cell.pt === wantPt);
      }
      if(cell.ptAuto && (cell.pt || '') !== (wantPt || '')){ cell.pt = wantPt || ''; changed = true; }
      if(!cell.auto) return;
      if((cell.name || '') !== want){ cell.name = want; changed = true; }
    }
    (r.inputs || []).forEach((cell, i) => {
      if(!cell) return;
      const w = wires.find(x => x.toId === 'rip:' + r.id + ':' + i);
      settle(cell, w, w ? _wireAdvAutoCellName(w.fromId) : '', w ? _wireAdvAutoCellPt(w.fromId) : '');
    });
    (r.outputs || []).forEach((cell, i) => {
      if(!cell) return;
      const w = wires.find(x => x.fromId === 'rop:' + r.id + ':' + i);
      settle(cell, w, w ? _wireAdvAutoTargetName(w.toId) : '', w ? _wireAdvAutoTargetPt(w.toId) : '');
    });
  });
  return changed;
}
// Kept for the wire-draw call site — the sync pass does the work now.
function _wireAdvAutofillRouterCells(fromId, toId, targetType){ _wireAdvSyncRouterCells(); }
function _wireAdvDeleteWire(wireId){
  _wireAdvHelpers();
  const idx = wireAdvanced.wires.findIndex(w => w.id === wireId);
  if(idx === -1) return;
  if(typeof pushUndo === 'function') pushUndo();
  wireAdvanced.wires.splice(idx, 1);
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
// key = '<instId>:<k>' (what the shared connector dropdown carries in data-sys-id); '' clears back to inherit.
function _wireAdvSetSrcPortConn(key, value){
  _wireAdvHelpers();
  const parts = String(key || '').split(':'); if(parts.length < 2) return;
  const k = parseInt(parts[parts.length - 1], 10) || 0; const id = parts.slice(0, -1).join(':');
  const s = (wireAdvanced.sources || []).find(x => x.id === id); if(!s) return;
  if(typeof pushUndo === 'function') pushUndo();
  if(!Array.isArray(s.portConns)) s.portConns = [];
  s.portConns[k] = value || '';
  _ipGiveInst(s, value || '');   /* 16la-ip (P): the tile's source gets the next free address, same undo step */
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
/* the output points of a source's tile: their names, one more (six at most: the tool asks), the last one gone */
function _wirePointName(srcId,i,name){
  const s=wireAdvanced.sources.find(function(x){ return x.id===srcId; }); if(!s) return false; if(!Array.isArray(s.portNames)) s.portNames=[];
  if((s.portNames[i]||'')!==name) pushUndo(); s.portNames[i]=name; scheduleAutoSave(); return true;
}
function _wirePointMore(s){ pushUndo(); s.outC=Math.min(6,Math.max(1,parseInt(s.outC,10)||1))+1; scheduleAutoSave(); return s.outC; }
function _wirePointLess(s){
  pushUndo(); s.outC=Math.min(6,Math.max(1,parseInt(s.outC,10)||1))-1; if(Array.isArray(s.portConns)&&s.portConns.length>s.outC) s.portConns.length=s.outC;   /* 16je: its cable type goes with it */
  if(s.outC<=1) delete s.outC; scheduleAutoSave();
}
function _wirePointLabels(s){ s.portLabels=true; if(!Array.isArray(s.portNames)) s.portNames=[]; scheduleAutoSave(); }
function _wireAdvToggleSrcPortLabels(srcId){
  _wireAdvHelpers();
  const s = (wireAdvanced.sources || []).find(x => x.id === srcId); if(!s) return;
  if(typeof pushUndo === 'function') pushUndo();
  s.portLabels = !s.portLabels;
  if(s.portLabels && !Array.isArray(s.portNames)) s.portNames = [];
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
/* a tile dropped on the open Advanced page: a source by name, a destination or an AUX by id. false = nothing to drop */
function _wireTileNew(kind,ref,x,y){
  if(!ref) return false; pushUndo();
  if(kind==='src'){ if(_lbvOffWire(ref)) _lbvShowSource(ref); wireAdvanced.sources.push({id:_wireAdvNewId('a'),name:ref,x:x,y:y}); }   /* 16lc-vpvideo: a file no preset uses yet is a show source from now on, in this drop's Undo step */
  else wireAdvanced[kind==='dsm'?'dsms':'dests'].push({id:_wireAdvNewId('ad'),refId:ref,x:x,y:y});
  return true;
}
/* tiles let go in a new place ([{id, lastX, lastY}]), one Undo step: a tile of Advanced keeps its place itself, so Reset Layout does not move it; one of
   Simple in wireLayout, and the others are frozen where they are drawn (16lb-simple) */
function _wireTilesMoved(list){
  pushUndo(); if(!(wireSettings&&wireSettings.wireView==='advanced')) _slbFreeze(); const L=_wirePlaces(), K={'asrc:':'sources','adst:':'dests','adsm:':'dsms','device:':'devices','router:':'routers'};
  list.forEach(function(n){
    const k=Object.keys(K).find(function(p){ return n.id.indexOf(p)===0; }), arr=k&&wireAdvanced&&wireAdvanced[K[k]], it=Array.isArray(arr)&&arr.find(function(x){ return x.id===n.id.slice(k.length); });
    if(it){ it.x=n.lastX; it.y=n.lastY; } else L[n.id]={x:n.lastX,y:n.lastY};
  });
  scheduleAutoSave();
}
/* a new cable; backup: the tile whose second input it goes into (it gets one). The cells of a router follow (_wireAdvAutofillRouterCells) */
function _wireCableNew(from,to,type,backup){
  pushUndo(); if(backup) backup.inst.inC=2;
  wireAdvanced.wires.push({id:'w'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),fromId:from,toId:to,kind:(wireSettings&&wireSettings.tool==='return')?'return':undefined});
  _wireAdvAutofillRouterCells(from,to,type); scheduleAutoSave();
}
/* a cable's end plugged somewhere else: it takes a fresh path; an AUX or destination gets its backup input when the end lands there */
function _wireCableTo(w,from,to,target){
  pushUndo(); if(target.indexOf('adp:')===0){ const o=_wireAdvInstOf(target); if(o&&(parseInt(o.inst.inC,10)||1)<2) o.inst.inC=2; }
  w.fromId=from; w.toId=to; delete w.route; delete w.customMidOffset; delete w.customMidYOffset; _wireAdvSyncRouterCells(); scheduleAutoSave();
}
/* an output of a router takes an input, or lets go of it when it had that one. false = no such output */
function _wireRouteFlip(r,o,i){ const c=r.outputs[o]; if(!c) return false; pushUndo(); c.assignedInput=(c.assignedInput===i)?null:i; scheduleAutoSave(); return true; }
/* a router or switcher gets another size: [] = done, else the ports a cable still hangs on, and nothing is changed */
function _wireRouterSize(r,nIn,nOut){
  const held=[]; (wireAdvanced.wires||[]).forEach(function(w){ const a=String(w.toId||'').split(':'), b=String(w.fromId||'').split(':');
    if(a[0]==='rip'&&a[1]===r.id&&(parseInt(a[2],10)||0)>=nIn) held.push('input '+((parseInt(a[2],10)||0)+1)); if(b[0]==='rop'&&b[1]===r.id&&(parseInt(b[2],10)||0)>=nOut) held.push('output '+((parseInt(b[2],10)||0)+1)); });
  if(held.length) return held;
  pushUndo(); const size=Math.max(nIn,nOut); if(!Array.isArray(r.inputs)) r.inputs=[]; if(!Array.isArray(r.outputs)) r.outputs=[];
  while(r.inputs.length<size) r.inputs.push({name:'',slot:''}); while(r.outputs.length<size) r.outputs.push({name:'',slot:'',assignedInput:null}); r.inputs.length=size; r.outputs.length=size;
  for(let i=nIn;i<size;i++) r.inputs[i]={name:'',slot:''}; for(let i=nOut;i<size;i++) r.outputs[i]={name:'',slot:'',assignedInput:null};
  r.outputs.forEach(function(o){ if(o&&o.assignedInput!=null&&o.assignedInput>=nIn) o.assignedInput=null; });
  if(!r.label||/^\d+ IN \u00b7 \d+ OUT$/.test(r.label)||/^Router \d+x\d+$/.test(r.label)) r.label=nIn+' IN \u00b7 '+nOut+' OUT';
  const was=_wireAdvTileBottom('router:'+r.id); r.size=size; r.inC=nIn; r.outC=nOut; _wireAdvRouterRelabel(r); _wireAdvPushBelow('router:'+r.id,was);   /* 16kf: the tiles below make room */
  scheduleAutoSave(); return held;
}
/* what Wire > Advanced needs before it is drawn: the cells follow the cables, a patch tile its page's name, an old tool makes room for its bar, old cable ends
   are carried over, dead cables go. Follow-ups of the drawing, not edits (unsaved-16kr2) */
function _wireAdvReady(){
  _lbNotAChange(function(){ _wireAdvSyncRouterCells(); _wireAdvSyncPatchTitles(); _wtlSettle(); _wireAdvMigrateLegacyWires(); _wireAdvDropDeadWires(); },function(){ return wireAdvanced; },function(v){ wireAdvanced=v; });
}
// 16ez: destination / AUX instance lookup by any of its ids ('adst:x' / 'adsm:x' / 'adp:x:1').
function _wireAdvInstOf(id){
  _wireAdvHelpers();
  let key = null;
  if(id && id.indexOf('adp:') === 0) key = id.split(':')[1];
  else if(id && (id.indexOf('adst:') === 0 || id.indexOf('adsm:') === 0)) key = id.slice(5);
  if(!key) return null;
  const d = (wireAdvanced.dests || []).find(x => x.id === key); if(d) return { inst: d, kind: 'destination', ownerId: 'adst:' + d.id };
  const m = (wireAdvanced.dsms  || []).find(x => x.id === key); if(m) return { inst: m, kind: 'dsm', ownerId: 'adsm:' + m.id };
  return null;
}
// The tile a port id belongs to (selection / highlight follow the tile).
function _wireAdvOwnerId(id){
  if(!id) return id;
  if(id.indexOf('adp:') === 0){ const o = _wireAdvInstOf(id); return o ? o.ownerId : id; }
  if(id.indexOf('asp:') === 0) return 'asrc:' + id.split(':')[1];
  if(id.indexOf('rip:') === 0 || id.indexOf('rop:') === 0) return 'router:' + id.split(':')[1];
  if(id.indexOf('dvi:') === 0 || id.indexOf('dvo:') === 0) return 'device:' + id.split(':')[1];   // 16jd
  return id;
}
// + / − backup input on a destination / AUX tile (max 2 inputs: primary + backup).
function _wireAdvDstInBtn(nodeId, act){
  const o = _wireAdvInstOf(nodeId); if(!o) return;
  const cur = Math.min(2, Math.max(1, parseInt(o.inst.inC, 10) || 1));
  if(act === 'add'){
    if(cur >= 2) return;
    if(typeof pushUndo === 'function') pushUndo();
    o.inst.inC = 2;
  } else {
    if(cur <= 1) return;
    const bk = 'adp:' + o.inst.id + ':1';
    if((wireAdvanced.wires || []).some(w => w.toId === bk || w.fromId === bk)){
      lbSay('tell the user',{ variant: 'warning', title: 'Backup input in use', message: 'The backup input still has a cable, delete it first, then remove the point.' });
      return;
    }
    if(typeof pushUndo === 'function') pushUndo();
    o.inst.inC = 1;
  }
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
/* A cable whose tile is gone is never drawn but still counted as "in use". Drop those. Unknown id shapes are kept. */
function _wireAdvDropDeadWires(){
  if(!wireAdvanced || !Array.isArray(wireAdvanced.wires) || !wireAdvanced.wires.length) return 0;
  const has = function(arr, id){ return (arr || []).some(function(x){ return x && x.id === id; }); };
  const alive = function(pid){
    if(typeof pid !== 'string') return false;
    const p = pid.split(':'), k = p[0], id = p[1];
    if(k === 'asrc' || k === 'asp') return has(wireAdvanced.sources, id);
    if(k === 'adst') return has(wireAdvanced.dests, id);
    if(k === 'adsm') return has(wireAdvanced.dsms, id);
    if(k === 'adp') return has(wireAdvanced.dests, id) || has(wireAdvanced.dsms, id);
    if(k === 'rip' || k === 'rop' || k === 'router') return has(wireAdvanced.routers, id);
    if(k === 'dvi' || k === 'dvo' || k === 'device') return has(wireAdvanced.devices, id);
    return true;
  };
  const n0 = wireAdvanced.wires.length;
  wireAdvanced.wires = wireAdvanced.wires.filter(function(w){ return w && alive(w.fromId) && alive(w.toId); });
  return n0 - wireAdvanced.wires.length;
}
/* ── DECISION 28 (2026-09-22): the custom library belongs to the SHOW ────────────────────────────────────────── */
/* Every page's data, the open page first (its arrays live on wireAdvanced itself, the others under _pageData).
   _pageData still holds the OPEN page's entry from the last time it was parked, and that entry shares its arrays with
   the live ones, so it is skipped: it is the same page. */
function _wireAdvEachPage(fn){
  if(!wireAdvanced || typeof wireAdvanced !== 'object') return;
  fn(wireAdvanced);
  const pd = wireAdvanced._pageData, act = wireAdvanced._activePageId;
  if(pd && typeof pd === 'object') Object.keys(pd).forEach(function(k){ const d = pd[k]; if(k !== act && d && typeof d === 'object' && d !== wireAdvanced) fn(d); });
}
/* _wireAdvDropDeadWires' rule for ONE page's data: a cable whose source / destination / AUX tile is gone. Routers and
   devices are never removed here, so their ends are left alone. */
function _wireAdvSweepPageWires(pg){
  if(!pg || !Array.isArray(pg.wires) || !pg.wires.length) return;
  const has = function(arr, id){ return (arr || []).some(function(x){ return x && x.id === id; }); };
  const alive = function(pid){
    if(typeof pid !== 'string') return false;
    const p = pid.split(':'), k = p[0], id = p[1];
    if(k === 'asrc' || k === 'asp') return has(pg.sources, id);
    if(k === 'adst') return has(pg.dests, id);
    if(k === 'adsm') return has(pg.dsms, id);
    if(k === 'adp') return has(pg.dests, id) || has(pg.dsms, id);
    return true;
  };
  pg.wires = pg.wires.filter(function(w){ return w && alive(w.fromId) && alive(w.toId); });
}
/* Removing a custom card takes its tiles (and their cables) off EVERY page: the card was the show's, not one page's.
   A custom SOURCE is referenced by name, a custom destination / AUX by refId. */
function _wireAdvDropCustomTiles(kind, id){
  let goneName = null;
  if(kind === 'src'){
    const c = ((wireAdvanced && wireAdvanced.customSources) || []).find(function(x){ return x && x.id === id; });
    if(!c || !c.name) return;
    if(typeof _wireBuildAllSourceNames === 'function' && _wireBuildAllSourceNames().indexOf(c.name) >= 0) return;   /* a show source owns that name */
    goneName = c.name;
  } else if(kind !== 'dst' && kind !== 'dsm') return;
  _wireAdvEachPage(function(pg){
    if(kind === 'src') pg.sources = (pg.sources || []).filter(function(s){ return !(s && s.name === goneName); });
    else if(kind === 'dst') pg.dests = (pg.dests || []).filter(function(d){ return !(d && d.refId === id); });
    else pg.dsms = (pg.dsms || []).filter(function(d){ return !(d && d.refId === id); });
    _wireAdvSweepPageWires(pg);
  });
}

function _wireAdvDeleteTiles(sel){
  // sel: a Set of tile ids (asrc: / adst: / adsm: / device: / router:); it is emptied when they are gone. Delete / Backspace in
  // Wire Advanced: _wireAdvDeleteSelected hands over what is picked.
  if(sel.size === 0) return;
  // Undo snapshot BEFORE the mutation (pushUndo captures current state;
  // pushing after deletion made node deletes un-undoable). A stale-id
  // no-op push is harmless — undo just becomes a blank step.
  if(Array.from(sel).some(id => /^(asrc:|adst:|adsm:|router:|device:)/.test(id)) && typeof pushUndo === 'function') pushUndo();
  let changed = false;
  sel.forEach(id => {
    if(id.startsWith('asrc:')){
      const before = wireAdvanced.sources.length;
      const instId = id.slice(5);
      wireAdvanced.sources = wireAdvanced.sources.filter(s => s.id !== instId);
      const aspPrefix = 'asp:' + instId + ':';
      wireAdvanced.wires   = wireAdvanced.wires.filter(w => w.fromId !== id && w.toId !== id && w.fromId.indexOf(aspPrefix) !== 0 && w.toId.indexOf(aspPrefix) !== 0);
      if(wireAdvanced.sources.length !== before) changed = true;
    } else if(id.startsWith('adst:')){
      const before = wireAdvanced.dests.length;
      const instId = id.slice(5);
      wireAdvanced.dests = wireAdvanced.dests.filter(d => d.id !== instId);
      wireAdvanced.wires = wireAdvanced.wires.filter(w => w.fromId !== id && w.toId !== id);
      if(wireAdvanced.dests.length !== before) changed = true;
    } else if(id.startsWith('adsm:')){
      const before = wireAdvanced.dsms.length;
      const instId = id.slice(5);
      wireAdvanced.dsms = wireAdvanced.dsms.filter(d => d.id !== instId);
      wireAdvanced.wires = wireAdvanced.wires.filter(w => w.fromId !== id && w.toId !== id);
      if(wireAdvanced.dsms.length !== before) changed = true;
    } else if(id.startsWith('device:')){   // 16jd
      const before = wireAdvanced.devices.length;
      const did = id.slice(7);
      wireAdvanced.devices = wireAdvanced.devices.filter(d => d.id !== did);
      const pi = 'dvi:' + did + ':', po = 'dvo:' + did + ':';
      wireAdvanced.wires = wireAdvanced.wires.filter(w => w.fromId !== id && w.toId !== id && w.fromId.indexOf(pi) !== 0 && w.toId.indexOf(pi) !== 0 && w.fromId.indexOf(po) !== 0 && w.toId.indexOf(po) !== 0);
      if(wireAdvanced.devices.length !== before) changed = true;
    } else if(id.startsWith('router:')){
      const before = wireAdvanced.routers.length;
      const rid = id.slice(7);
      wireAdvanced.routers = wireAdvanced.routers.filter(r => r.id !== rid);
      // Cleanup: drop wires referencing this router as a whole AND any
      // wires referencing its per-row input/output ports.
      const ripPrefix = 'rip:' + rid + ':';
      const ropPrefix = 'rop:' + rid + ':';
      wireAdvanced.wires = wireAdvanced.wires.filter(w =>
        w.fromId !== id && w.toId !== id &&
        w.fromId.indexOf(ripPrefix) !== 0 && w.toId.indexOf(ripPrefix) !== 0 &&
        w.fromId.indexOf(ropPrefix) !== 0 && w.toId.indexOf(ropPrefix) !== 0
      );
      if(wireAdvanced.routers.length !== before) changed = true;
    }
  });
  if(changed){
    sel.clear();
    if(typeof _wireAdvDropDeadWires === 'function') _wireAdvDropDeadWires();
    if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
    lbSay('draw Wire now');
  }
}

function _wireSetSetting(key, value){
  if(typeof wireSettings !== 'object' || wireSettings === null) wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
  if(wireSettings[key] === value) return;
  /* 16ks: a view setting is not an undo step and keeps Redo. The first switch to Advanced records its step in _wireAdvSeedFromSimple (it builds page 1). */
  wireSettings[key] = value;
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
function _fxIpSet(kind,id,ip){ const it=_fxCustomOut(kind,id); if(!it||ip===String(it.ip||'').trim()) return false; pushUndo(); it.ip=ip; scheduleAutoSave(); _scheduleDirtyCheck(); return true; }   /* the IP of a hand-made output card */
function _fxCustomOut(kind,refId){   /* a hand-made destination (kind 'dst') / AUX ('dsm') card of Wire Advanced, else null */
  const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
  return (((kind==='dsm')?wa.customDsms:wa.customDests)||[]).find(function(x){ return x&&x.id===refId; })||null;
}

// ── 16em: Clean up — tidy the Advanced canvas into columns ────────────────
// Omar: tiles stay drag-anywhere, but one click lines them up. Columns left→
// right: sources · routers/switchers · destinations + AUX/DSM. Order inside a
// column follows the tiles' current top-to-bottom order (no surprise
// shuffles); spacing is HALF A TILE (55px vertical, 130px between columns);
// the block keeps the layout's current top-left corner. Undoable. Simple view
// auto-lays out already, so there it just resets the layout.
// ── 16en: Align tool — the third palette slot is a MODE (like Select / Hand). ──
// While it is on, #wire-align-panel beside the palette offers Left / Center /
// Right / Top / Middle / Bottom for the current selection (2+ tiles), plus the
// one-click Clean up columns. Advanced canvas only (Simple auto-lays out).
/* 16kf (Omar): a new router or switcher never lands on another tile. The old rule (left of the leftmost router) is
   kept when that spot is free. Otherwise the new tile goes in the routers' own column, under whatever is already
   there. With no router yet it goes just right of the source column. */
function _wireAdvFreeSpot(w, h, px, py){
  const M = 40, rects = [];
  const add = function(id, extra){ const r = _wireAdvNodeRect(id); if(r) rects.push({ x: r.x, y: r.y, w: r.w, h: r.h + (extra || 0) }); };
  (wireAdvanced.sources || []).forEach(function(o){ add('asrc:' + o.id); });
  (wireAdvanced.dests || []).forEach(function(o){ add('adst:' + o.id); });
  (wireAdvanced.dsms || []).forEach(function(o){ add('adsm:' + o.id); });
  (wireAdvanced.routers || []).forEach(function(o){ add('router:' + o.id, 36); });
  (wireAdvanced.devices || []).forEach(function(o){ add('device:' + o.id); });
  const hitAt = function(x, y){ for(let i = 0; i < rects.length; i++){ const r = rects[i]; if(x < r.x + r.w + M && x + w + M > r.x && y < r.y + r.h + M && y + h + M > r.y) return r; } return null; };
  if(px >= 40 && !hitAt(px, py)) return { x: px, y: py };
  let x, y;
  const rt = wireAdvanced.routers || [];
  if(rt.length){ let lm = rt[0]; rt.forEach(function(r){ if(r.x < lm.x) lm = r; }); x = lm.x; y = lm.y; }
  else { let right = 0; (wireAdvanced.sources || []).forEach(function(o){ right = Math.max(right, (o.x || 0) + 260); }); x = right ? right + 180 : 80; y = 80; }
  for(let i = 0; i < 400; i++){ const r = hitAt(x, y); if(!r) break; y = r.y + r.h + M; }
  return { x: x, y: y };
}
/* 16kf: a tile that grows (+ In / + Out, or the pencil) pushes the tiles stacked right under it down by the same
   amount, so a taller switcher never buries the router below it. Tiles that were not touching are left alone. */
function _wireAdvTileList(){
  const o = []; const add = function(nid, extra){ const r = _wireAdvNodeRect(nid); if(r) o.push({ id: nid, obj: r.obj, x: r.x, y: r.y, w: r.w, h: r.h + (extra || 0) }); };
  (wireAdvanced.sources || []).forEach(function(t){ add('asrc:' + t.id); });
  (wireAdvanced.dests || []).forEach(function(t){ add('adst:' + t.id); });
  (wireAdvanced.dsms || []).forEach(function(t){ add('adsm:' + t.id); });
  (wireAdvanced.routers || []).forEach(function(t){ add('router:' + t.id, 36); });
  (wireAdvanced.devices || []).forEach(function(t){ add('device:' + t.id); });
  return o;
}
function _wireAdvTileBottom(nid){ const t = _wireAdvTileList().find(function(x){ return x.id === nid; }); return t ? t.y + t.h : null; }
function _wireAdvPushBelow(nid, oldBottom){
  if(oldBottom == null) return;
  const G = 40, moved = {}; const queue = [{ id: nid, oldBottom: oldBottom }]; let guard = 0;
  while(queue.length && guard++ < 300){
    const q = queue.shift(); const tiles = _wireAdvTileList(); const me = tiles.find(function(t){ return t.id === q.id; }); if(!me) continue;
    const nb = me.y + me.h; if(nb <= q.oldBottom) continue;
    tiles.forEach(function(t){
      if(t.id === me.id || moved[t.id]) return;
      if(t.x >= me.x + me.w || t.x + t.w <= me.x) return;          /* not under it */
      if(t.y < q.oldBottom - 1 || t.y >= nb + 20) return;          /* was already overlapping, or still clear */
      const ob = t.y + t.h; t.obj.y = nb + G; moved[t.id] = 1; queue.push({ id: t.id, oldBottom: ob });
    });
  }
}
function _wireAdvNodeRect(id){
  _wireAdvHelpers();
  const TILE_W = 260, TILE_H = 110;
  if(id.indexOf('asrc:') === 0){ const s = wireAdvanced.sources.find(x => x.id === id.slice(5)); return s ? { obj: s, x: s.x, y: s.y, w: TILE_W, h: _wireAdvSrcTileH(s) } : null; }
  if(id.indexOf('adst:') === 0){ const d = wireAdvanced.dests.find(x => x.id === id.slice(5)); return d ? { obj: d, x: d.x, y: d.y, w: TILE_W, h: TILE_H } : null; }
  if(id.indexOf('adsm:') === 0){ const d = wireAdvanced.dsms.find(x => x.id === id.slice(5)); return d ? { obj: d, x: d.x, y: d.y, w: TILE_W, h: TILE_H } : null; }
  if(id.indexOf('router:') === 0){ const r = wireAdvanced.routers.find(x => x.id === id.slice(7)); return r ? { obj: r, x: r.x, y: r.y, w: 820, h: _WTL_RT_TOP + (parseInt(r.size, 10) || 10) * 44 + 4 } : null; }   /* 16ld-tools */
  if(id.indexOf('device:') === 0){ const d = (wireAdvanced.devices || []).find(x => x.id === id.slice(7)); if(!d) return null; const g = _wireAdvDevGeom(d); return { obj: d, x: d.x, y: d.y, w: g.w, h: g.h }; }   // 16jd
  return null;
}
function _wireCleanUp(){
  if(!wireSettings || wireSettings.wireView !== 'advanced'){ if(typeof _wireResetLayout === 'function') _wireResetLayout(); return; }
  _wireAdvHelpers();
  const TILE_W = 260, TILE_H = 110, ROUTER_W = 820;
  const GAP_Y = TILE_H / 2, GAP_X = TILE_W / 2;
  const R_TOP = _WTL_RT_TOP, R_ROW = 44;   /* 16ld-tools */
  const srcs = (wireAdvanced.sources || []).slice();
  const routers = (wireAdvanced.routers || []).slice();
  const dsts = (wireAdvanced.dests || []).slice();
  const dsmz = (wireAdvanced.dsms || []).slice();
  const all = srcs.concat(routers, dsts, dsmz);
  if(!all.length) return;
  const byPos = (a, b) => ((a.y || 0) - (b.y || 0)) || ((a.x || 0) - (b.x || 0));
  srcs.sort(byPos); routers.sort(byPos); dsts.sort(byPos); dsmz.sort(byPos);
  let x0 = Infinity, y0 = Infinity;
  all.forEach(t => { if(t.x < x0) x0 = t.x; if(t.y < y0) y0 = t.y; });
  x0 = isFinite(x0) ? Math.max(0, Math.round(x0)) : 100;
  y0 = isFinite(y0) ? Math.max(0, Math.round(y0)) : 100;
  if(typeof pushUndo === 'function') pushUndo();
  let y = y0;
  srcs.forEach(s => { s.x = x0; s.y = y; y += _wireAdvSrcTileH(s) + GAP_Y; });
  let x = x0 + TILE_W + GAP_X;
  if(routers.length){
    y = y0;
    routers.forEach(r => { r.x = x; r.y = y; y += (R_TOP + (parseInt(r.size, 10) || 10) * R_ROW + 4) + GAP_Y; });
    x += ROUTER_W + GAP_X;
  }
  y = y0;
  dsts.forEach(d => { d.x = x; d.y = y; y += TILE_H + GAP_Y; });
  dsmz.forEach(d => { d.x = x; d.y = y; y += TILE_H + GAP_Y; });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
  requestAnimationFrame(function(){ lbSay('Wire: bring it into view'); });
}
function _wireResetLayout(){
  if(wireSettings && wireSettings.wireView === 'advanced'){ _wireCleanUp(); return; }   /* Advanced: the three columns (undoable); the Simple layout is left alone */
  // Clear all node-position overrides so the diagram snaps back to the
  // default 3-column auto-layout. Undoable.
  if(typeof wireLayout === 'undefined' || wireLayout === null){ lbSay('draw Wire now'); return; }
  const _cableMoves = _wireSimpleCableMovesCount();
  if(Object.keys(wireLayout).length === 0 && !_cableMoves){ lbSay('draw Wire now'); return; }
  if(typeof pushUndo === 'function') pushUndo();
  if(_cableMoves) _wireSimpleClearCableMoves();
  wireLayout = {};
  if(wireSettings && wireSettings.simple && typeof wireSettings.simple === 'object') delete wireSettings.simple.lay;   /* 16lb-simple: back to the columns */
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  lbSay('draw Wire now');
}
/* what _wireSwitchPage does to the data (park the open page under _pageData, bring the other one up), without its
   redraw, autosave and selection reset */
function _lbWirePageOpen(pid){
  const wa=wireAdvanced, keep={}, nxt=(wa._pageData&&wa._pageData[pid])||{};
  _LB_WIRE_PAGE_KEYS.forEach(function(k){ keep[k]=wa[k]; });
  wa._pageData[wa._activePageId]=keep;
  _LB_WIRE_PAGE_KEYS.forEach(function(k){ wa[k]=Array.isArray(nxt[k])?nxt[k]:[]; });
  wa._activePageId=pid;
}
