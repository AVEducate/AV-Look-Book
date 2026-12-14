/* ═══ engine/connectors.js ═══ connector, cable and device types and their colours, resolution lists and parsing, refresh rates, IP addresses ═══ */
// ── Resolution Standards Library ─────────────────────────────────────────
// Sources: SMPTE ST 2036, VESA DMT/CVT, CEA-861, DCI, ITU-R BT.2020
// 2026-06-08: added `category` field so the categorized dropdown
// (Quick Setup, Destination table, Wire Mode source/dest tiles) can all
// pull from one source. _SYS_RES is now derived from this list instead
// of duplicating ten of its rows.
const RES_STANDARDS=[
  // SD
  {w:640,h:480,label:'VGA / NTSC SD',std:'VESA',category:'SD'},
  {w:720,h:480,label:'NTSC DV',std:'SMPTE',category:'SD'},
  {w:720,h:576,label:'PAL DV',std:'SMPTE',category:'SD'},
  {w:800,h:600,label:'SVGA',std:'VESA',category:'SD'},
  // HD — XGA family + 720p + 1080p
  {w:1024,h:768,label:'XGA',std:'VESA',category:'HD'},
  {w:1280,h:720,label:'720p HD',std:'SMPTE',category:'HD'},
  {w:1280,h:800,label:'WXGA',std:'VESA',category:'HD'},
  {w:1280,h:1024,label:'SXGA',std:'VESA',category:'HD'},
  {w:1366,h:768,label:'WXGA+',std:'VESA',category:'HD'},
  {w:1400,h:1050,label:'SXGA+',std:'VESA',category:'HD'},
  {w:1440,h:900,label:'WXGA++',std:'VESA',category:'HD'},
  {w:1600,h:900,label:'HD+',std:'VESA',category:'HD'},
  {w:1600,h:1200,label:'UXGA',std:'VESA',category:'HD'},
  {w:1680,h:1050,label:'WSXGA+',std:'VESA',category:'HD'},
  {w:1920,h:1080,label:'1080p Full HD',std:'SMPTE',category:'HD'},
  {w:1920,h:1200,label:'WUXGA',std:'VESA',category:'HD'},
  // DCI / Cinema — 2K + 4K DCI variants
  {w:2048,h:1080,label:'2K DCI',std:'SMPTE/DCI',category:'DCI'},
  {w:2048,h:1152,label:'2K Flat DCI',std:'SMPTE/DCI',category:'DCI'},
  {w:4096,h:2160,label:'4K DCI',std:'SMPTE/DCI',category:'DCI'},
  {w:4096,h:2304,label:'4K Full Aperture',std:'SMPTE/DCI',category:'DCI'},
  // QHD / Ultra-wide
  {w:2560,h:1080,label:'UW-FHD',std:'VESA',category:'QHD'},
  {w:2560,h:1440,label:'QHD / 1440p',std:'VESA',category:'QHD'},
  {w:2560,h:1600,label:'WQXGA',std:'VESA',category:'QHD'},
  {w:3440,h:1440,label:'UW-QHD',std:'VESA',category:'QHD'},
  // 4K UHD (consumer / broadcast)
  {w:3840,h:2160,label:'4K UHD',std:'SMPTE/CEA',category:'UHD'},
  // 5K / 6K / 8K
  {w:5120,h:2160,label:'5K UW',std:'VESA',category:'5K_UP'},
  {w:5120,h:2880,label:'5K Retina',std:'VESA',category:'5K_UP'},
  {w:6016,h:3384,label:'6K',std:'VESA',category:'5K_UP'},
  {w:7680,h:4320,label:'8K UHD',std:'SMPTE/CEA',category:'5K_UP'},
  // LED / AV — non-standard panel sizes widely used in event production
  {w:1536,h:1152,label:'LED Panel 4:3',std:'AV',category:'LED'},
  {w:1920,h:1152,label:'LED 5:3',std:'AV',category:'LED'},
  {w:3072,h:1152,label:'LED 8:3',std:'AV',category:'LED'},
  {w:4224,h:1152,label:'LED Wide',std:'AV',category:'LED'},
  {w:1920,h:1440,label:'LED 4:3 HD',std:'AV',category:'LED'},
  {w:3840,h:1080,label:'Dual 1080p Wide',std:'AV',category:'LED'},
];

// Category display order + human-readable header labels for the
// categorized dropdown. "USED" and "CUSTOM" are pseudo-categories
// injected at the top of the list by the picker, not stored on entries.
const RES_CATEGORY_LABELS={
  SD:    'SD',
  HD:    'Standard HD',
  DCI:   'DCI / Cinema',
  QHD:   'QHD / Ultra-wide',
  UHD:   'UHD / 4K',
  '5K_UP':'5K & up',
  LED:   'LED / AV',
};
const RES_CATEGORY_ORDER=['HD','UHD','DCI','QHD','5K_UP','LED','SD'];
/* R7: the refresh each connector's pixel cap assumes: [w, h, Hz] = the cap is w × h pixels at Hz frames a second
   (the standards: HDMI 1.4 1080p60, HDMI 2.0 2160p60, HDMI 2.1 4320p60, HDBaseT 2160p60 (4:2:0), DisplayPort 1.2 2160p60,
   DVI single link 1920x1200 at 60, 3G-SDI 1080p60 (SMPTE ST 424), 6G-SDI 2160p30 (ST 2081), 12G-SDI 2160p60 (ST 2082)) */
var _RF_CAP={"HDMI 1.4":[1920,1080,60],"HDMI 2.0":[3840,2160,60],"HDMI 2.1":[7680,4320,60],"HDBaseT":[3840,2160,60],"DP":[3840,2160,60],"DVI":[1920,1200,60],"3G-SDI":[1920,1080,60],"6G-SDI":[3840,2160,30],"12G-SDI":[3840,2160,60]};

// ---- Layer Resize ----


// ══════════════════════════════════════════════════════════════════════
// ENGINEER MODE
// Full-screen engineer view — pan/zoom, canvas, drag, resize, rotate, AOI,
// alignment tools, dead space, blend zones, properties panel.
// ══════════════════════════════════════════════════════════════════════

// ── System Mode (Phase 1A) ───────────────────────────────────────────────
// ── System Mode — Phase 1C interactive render + edit handlers ─────────
// Resolves DSM/AUX type from name first, then per-preset getDSMType, then global.
// ── Type system (2026-06-14): inputs carry a MACHINE type (PC/Mac/Custom),
// outputs a DEVICE type (LED/Projection/Monitor/Custom). Custom => free text in
// .customType. Replaces old Primary/Backup (sources) & Destination/AUX (outputs).
// '' = unset (chip shows a "set" prompt).
const _SYS_MACHINE_TYPES=['PC','Workstation','Mac','Camera','PTZ','Media Server','Switcher','Teleprompter','Custom'];   // 16iw: Teleprompter (Omar) · 16jj: Workstation + PTZ (icon pack)
const _SYS_DEVICE_TYPES=['LED','Projection','Monitor','Stream','Custom','Backdrop'];   /* 16kx-backdrop: a destination row's fifth Type */

// ── Connector + resolution option libraries ──
var _SYS_CONNECTORS=[
  {group:"HDMI"},
  {value:"HDMI",label:"HDMI",family:"hdmi"},
  {value:"HDMI 1.4",label:"HDMI 1.4",family:"hdmi",meta:"≤ 1080p60"},
  {value:"HDMI 2.0",label:"HDMI 2.0",family:"hdmi",meta:"≤ 4K60"},
  {value:"HDMI 2.1",label:"HDMI 2.1",family:"hdmi",meta:"≤ 8K60"},
  {value:"HDBaseT",label:"HDBaseT",family:"hdmi",meta:"HDMI over Cat · ≤ 100 m"},   /* 16jl */
  {group:"DP / DVI"},   /* 16gq: short group title (items keep the full spelling) */
  {value:"DP",label:"DisplayPort",family:"dp",meta:"≤ 4K60"},
  {value:"DVI",label:"DVI",family:"dp",meta:"≤ 1920×1200"},
  {value:"USB-C",label:"USB-C / Thunderbolt",family:"dp",meta:"DP alt mode"},   /* 16jj */
  {group:"SDI"},
  {value:"3G-SDI",label:"3G-SDI",family:"sdi",meta:"≤ 1080p60"},
  {value:"6G-SDI",label:"6G-SDI",family:"sdi",meta:"≤ 4K30"},
  {value:"12G-SDI",label:"12G-SDI",family:"sdi",meta:"≤ 4K60"},
  {group:"IP / Specialty"},
  {value:"NDI",label:"NDI",family:"ndi",meta:"~1080p60 typical"},
  {value:"ST-2110",label:"ST-2110",family:"ndi",meta:"uncompressed · 25G"},   /* 16gq: fits the fitted 210px connector body */
  {value:"SRT",label:"SRT",family:"stream",meta:"stream out"},   /* 16jl: streaming, its own colour */
  {value:"RTMP",label:"RTMP",family:"stream",meta:"stream out"},
  {value:"RTSP",label:"RTSP",family:"stream",meta:"stream · IP"},
  {value:"Fiber",label:"Fiber",family:"ndi",meta:"depends on transceiver"},
  {value:"SFP",label:"SFP / QSFP",family:"ndi",meta:"transceiver cage"},   /* 16jj: Omar wanted both fibre looks, the cage and the LC eye */
  {value:"Dante",label:"Dante",family:"dante",meta:"audio over IP"},
  {value:"MV",label:"MV (Multiviewer)",family:"mv"},
  {group:"Network / Sync"},   /* 16jd (Sibos drawing): network + sync lines get their own colours */
  {value:"Ethernet",label:"Ethernet",family:"ethernet",meta:"RJ45 · Cat6"},
  {value:"Genlock",label:"Genlock",family:"genlock",meta:"ref · tri-level"},
  {value:"LTC",label:"LTC",family:"ltc",meta:"timecode"},
  {value:"",label:"— Clear —",family:""}
];
var _SYS_CONN_CAP_PX={"HDMI 1.4":1920*1080,"HDMI 2.0":3840*2160,"HDMI 2.1":7680*4320,"HDBaseT":3840*2160,"DP":3840*2160,"DVI":1920*1200,"3G-SDI":1920*1080,"6G-SDI":3840*2160-1,"12G-SDI":3840*2160};

// ── Persistence dispatch by row kind ──
/* ══ 16la-ip (P, Omar 2026-09-29 ~12:40, chosen over a new IP field: "maybe instead of making a whole new work flow you just
   put the IP address rules i wrote in the notes, it just auto populates there … then when that source is used in wire for a
   router the IP address can show up there"; cables "yes to all three" (Ethernet, Dante, NDI) and "ST-2110 yes"; numbering
   "should start at 192.168.0.1 and then continue up … 192.168.0.1, 192.168.0.5, .10, .15, .20, .25 so on", after .250 "Next
   range: 192.168.1.1, .5 …"; Wire: "Router Slot column fills in", "Network switch ports show it"; "the user should still be
   able to change this number them selve").
   WHEN a row's connector is SET to NDI, ST-2110, Dante or Ethernet (the library's four IP connectors, whatever spelling picked
   them; _sysClassifyConnector's ndi / st2110 / dante / ethernet: Fiber and SFP / QSFP are NOT, nor a typed Custom… connector),
   by any path (a Simple card, a Set for all, an Advanced row on any page and its Set for all, the phone's I/O cards, Wire's
   cards), the row's NOTE gets the show's next free address IN THE SAME EDIT (the same undo step, Save lit): _ipGive, called by
   _sysSetMetaNow after its connector write, by _sysApplyToAll / _ioAdvApplyToAll after theirs (_ipGiveAll: each row its own,
   in row order). Numbering: 192.168.0.1, .5, .10 … .250, then 192.168.1.1, .5 … (_ipSeq); ONE count per show: an address
   already in any note (every item, every Advanced page's rows, the presets) or typed in Wire's Details (sources[].ip /
   customSources[].ip, 16el) is skipped (_ipUsed). An empty note becomes the address; a note with text keeps it after the
   address ("192.168.0.5 · Stage left"); a note that already holds an IPv4 address, or a source that has its own Wire IP,
   gets nothing. It is plain note text (edit or delete it like any note); a later change away from IP leaves the note alone;
   a show is never changed as it opens. A Wire custom source has no note: its own IP (customSources[].ip) takes the address.
   A source tile's output point set to an IP cable (Wire Advanced) gives its source the address the same way.
   THE ITEM'S IP (Wire) = Wire's own 16el IP when set, else the first IPv4 address in its note (_ipOfSource / _ipOfEnd).
   WIRE ADVANCED, derived at draw time and never written into the show: a router's or switcher's ID cell (the 16el Slot
   column, 16jv's ID) that the user has not typed shows the IP of the source feeding that input / the destination on that
   output (before the OUT n / BKP it shows already), a typed ID always wins, clearing it shows the IP again (_ipCell); a
   network switch's port with no name shows the IP of what is cabled to it (_ipPortVal). Both print on the Wire sheets and
   the Look Book's Wire page (the export draws the same tiles). Wire Simple's switcher, the converters and everything else in
   Wire are untouched. 16el's Details box prefills the source's note address, else the show's next free address (Enter takes
   it); its old rule (the first three numbers of the first IP + a dot) is gone. ══ */
var _ipBatch=null;
const _WIRE_CABLE_FAMILIES = {
  hdmi:   { label: 'HDMI',              color: '#6ee7a8',                        dash: '',         sw: 2.6, roundStart: false },
  dp:     { label: 'DisplayPort / DVI', color: '#b06bff', cssVar: '--n-purple', dash: '',         sw: 2.6, roundStart: false },
  sdi:    { label: 'SDI',               color: '#f0c060', cssVar: '--n-amber',  dash: '',         sw: 2.6, roundStart: false },
  ndi:    { label: 'NDI · IP',          color: '#22e4ff', cssVar: '--n-cyan',   dash: '7 5',      sw: 2.6, roundStart: true  },
  st2110: { label: 'ST-2110 · IP',      color: '#22e4ff', cssVar: '--n-cyan',   dash: '7 5',      sw: 2.6, roundStart: true  },
  fiber:  { label: 'Fiber',             color: '#22e4ff', cssVar: '--n-cyan',   dash: '10 4 2 4', sw: 2.6, roundStart: false },
  hdbaset:{ label: 'HDBaseT · HDMI over Cat', color: '#6ee7a8',                   dash: '14 5',     sw: 2.6, roundStart: false },   // 16jl
  stream: { label: 'Stream · SRT / RTMP / RTSP', color: '#2dd4bf',                dash: '3 4',      sw: 2.4, roundStart: true  },   // 16jl
  dante:  { label: 'Dante · audio IP',  color: '#ff8a3d', cssVar: '--n-orange', dash: '7 5',      sw: 2.6, roundStart: true  },
  mv:     { label: 'Multiviewer',       color: '#ffe04a', cssVar: '--n-yellow', dash: '',         sw: 1.8, roundStart: false },
  ethernet: { label: 'Ethernet · network',  color: '#5aa9ff',                      dash: '4 3',      sw: 2.4, roundStart: true  },   // 16jd
  genlock:  { label: 'Genlock · reference', color: '#c3ccd8',                      dash: '2 5',      sw: 2.0, roundStart: false },
  ltc:      { label: 'LTC · timecode',      color: '#ff4e8b',                      dash: '12 4',     sw: 2.0, roundStart: false }
};
/* 16kw-menus: a connector the user typed (Custom…) belongs to no family, so it has no colour code: its cable draws in a
   neutral grey, solid, with the grey arrowhead, and the Cable Colour Code lists it under its own name as exactly that. */
const _WIRE_CABLE_CUSTOM = { label: 'Custom · no colour code', color: '#9ca3af', dash: '', sw: 2.6, roundStart: false };

// Group RES_STANDARDS by category in display order. Returns an ordered
// array of {category, label, items[]}. Used by the categorized picker.
function getResolutionCategories(){
  const buckets={};
  RES_STANDARDS.forEach(r=>{
    if(!buckets[r.category]) buckets[r.category]=[];
    buckets[r.category].push(r);
  });
  return RES_CATEGORY_ORDER
    .filter(k=>buckets[k]&&buckets[k].length)
    .map(k=>({category:k,label:RES_CATEGORY_LABELS[k]||k,items:buckets[k]}));
}

// Scan the live show for resolutions in active use (destinations + DSMs
// + sources with declared resolutions). Used by the "USED IN THIS SHOW"
// pseudo-category at the top of the categorized picker. Returns an
// array of unique {w, h, label} where label is the matching standard
// label (or "Custom" if not in RES_STANDARDS).
function getResolutionsInUse(){
  const seen={};
  const out=[];
  function add(w,h){
    if(!w||!h) return;
    const key=w+'x'+h;
    if(seen[key]) return;
    seen[key]=true;
    const match=RES_STANDARDS.find(r=>r.w===w&&r.h===h);
    out.push({w:w,h:h,label:match?match.label:'Custom'});
  }
  if(typeof screens!=='undefined'&&Array.isArray(screens)){
    screens.forEach(s=>add(parseInt(s.w),parseInt(s.h)));
  }
  if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
    dsms.forEach(d=>add(parseInt(d.w),parseInt(d.h)));
  }
  if(typeof sources!=='undefined'&&Array.isArray(sources)){
    sources.forEach(s=>{
      if(!s||!s.resolution) return;
      const parts=String(s.resolution).split('x');
      add(parseInt(parts[0]),parseInt(parts[1]));
    });
  }
  return out;
}
function _rfNorm(v){ const s=String(v==null?'':v).trim(); if(!s) return ''; const n=Number(s); return (isFinite(n)&&n>0)?String(n):''; }
/* a typed refresh rate: a positive number with up to 3 decimals ("59.94", "59,94", "60 Hz"); null = refused */
function _rfParse(t){
  const s=String(t==null?'':t).trim().replace(/\s*hz$/i,'').replace(',','.');
  if(!/^(\d+(\.\d{0,3})?|\.\d{1,3})$/.test(s)) return null;
  const n=Number(s); if(!isFinite(n)||!(n>0)) return null;
  return String(n);
}
/* R7: with a refresh rate the row is red when width × height × Hz is more than the connector carries; null = no rate
   (or a connector with no cap): the old rule decides */
function _rfOver(conn,res,hz){
  const c=_RF_CAP[conn], f=Number(_rfNorm(hz)); if(!c||!f) return null;
  const p=String(res||'').split('x').map(function(n){ return parseInt(n)||0; });
  return (p[0]*(p[1]||0)*f)>(c[0]*c[1]*c[2]);
}
function _rfTip(conn,res,hz){
  const f=_rfNorm(hz), c=_RF_CAP[conn];
  return 'Bandwidth exceeded, '+String(res||'').replace('x','×')+(f?' at '+f+' Hz':'')+' is over '+conn+' capacity'+((f&&c)?' ('+c[0]+'×'+c[1]+' at '+c[2]+' Hz)':'');
}
function _sysMachineRaw(meta){ return (meta&&_SYS_MACHINE_TYPES.includes(meta.type))?meta.type:''; }
function _sysDeviceRaw(obj){ return (obj&&_SYS_DEVICE_TYPES.includes(obj.deviceType))?obj.deviceType:''; }
function _sysCustomTypeList(isSrc){ if(!customTypes||typeof customTypes!=='object') customTypes={machines:[],devices:[]}; const key=isSrc?'machines':'devices'; if(!Array.isArray(customTypes[key])) customTypes[key]=[]; return customTypes[key]; }
function _sysRememberType(isSrc,name){ name=String(name||'').trim(); if(!name) return; const low=name.toLowerCase(); const sys=isSrc?_SYS_MACHINE_TYPES:_SYS_DEVICE_TYPES; if(sys.some(function(t){ return t.toLowerCase()===low; })) return; const list=_sysCustomTypeList(isSrc); if(list.some(function(t){ return String(t).toLowerCase()===low; })) return; list.push(name); _isDirty=true; if(typeof _updateDirtyIndicator==='function') _updateDirtyIndicator(); if(typeof scheduleAutoSave==='function') scheduleAutoSave(); }
function _sysInUseTypes(isSrc){ const out=[]; const add=function(o){ if(!o||typeof o!=='object') return; const t=isSrc?o.type:o.deviceType; if(t==='Custom'&&o.customType) out.push(String(o.customType).trim()); }; const each=function(x){ if(Array.isArray(x)) x.forEach(add); else if(x&&typeof x==='object') Object.keys(x).forEach(function(k){ add(x[k]); }); }; try{ const adv=(typeof ioAdvanced!=='undefined'&&ioAdvanced)||{}; const pages=Array.isArray(adv.pages)?adv.pages:[]; if(isSrc){ each(typeof sources!=='undefined'?sources:null); pages.forEach(function(pg){ each(pg&&pg.sources); }); } else { each(typeof ioDests!=='undefined'?ioDests:null); each(typeof multiviewers!=='undefined'?multiviewers:null); each(typeof screens!=='undefined'?screens:null); each(typeof dsms!=='undefined'?dsms:null); pages.forEach(function(pg){ each(pg&&pg.dests); each(pg&&pg.mvs); }); } }catch(e){} /* 16jb: Advanced pages count too */ return out; }
function _sysTypeOptions(isSrc){
  const base=isSrc?[
    {value:"PC",label:"PC",family:"pc",meta:"Windows"},
    {value:"Workstation",label:"Workstation",family:"pc",meta:"desktop + monitor"},   /* 16jj */
    {value:"Mac",label:"Mac",family:"mac",meta:"Apple"},
    {value:"Camera",label:"Camera",family:"camera",meta:"camera / IMAG"},
    {value:"PTZ",label:"PTZ",family:"camera",meta:"robotic camera"},   /* 16jj */
    {value:"Media Server",label:"Media Server",family:"mediaserver",meta:"playback"},
    {value:"Switcher",label:"Switcher",family:"switcher",meta:"vision mixer"},
    {value:"Teleprompter",label:"Teleprompter",family:"prompter",meta:"prompter feed"}
  ]:[
    {value:"LED",label:"LED",family:"led",meta:"LED wall"},
    {value:"Projection",label:"Projection",family:"proj",meta:"projector"},
    {value:"Monitor",label:"Monitor",family:"mon",meta:"monitor / DSM"},
    {value:"Stream",label:"Stream",family:"stream",meta:"broadcast / web"}
  ];
  const seen={}; base.forEach(function(o){ seen[o.value.toLowerCase()]=1; });
  const customs=[]; _sysCustomTypeList(isSrc).concat(_sysInUseTypes(isSrc)).forEach(function(n){ n=String(n||'').trim(); const k=n.toLowerCase(); if(!n||seen[k]) return; seen[k]=1; customs.push({value:"Custom",label:n,family:"custom",meta:"custom",customName:n}); });
  customs.sort(function(a,b){ return a.label.localeCompare(b.label); });
  return [{value:"Custom",label:"Custom…",family:"custom",meta:"your own",custom:true},{value:"",label:"— Clear —",family:"",clear:true}].concat(customs,base);   /* 16jb: the custom look in the menu. 16kw-menus (Omar 2026-09-25): Custom… first, — Clear — second (empties the type through the same pick path as any type), then your own names, then the list */
}
// Connector value → icon key. Mirrors _sysClassifyConnector but keeps the
// port shapes apart (DP vs DVI vs USB-C, SFP cage vs LC eye, RJ45 for NDI + Ethernet).
function _lbConnIconKey(t){
  if(!t) return '';
  const s=String(t);
  if(/HDBaseT|HDBT/i.test(s)) return 'rj45';
  if(/SRT|RTMP|RTSP/i.test(s)) return 'stream';
  if(/HDMI/i.test(s)) return 'hdmi';
  if(/USB-?C|Thunderbolt/i.test(s)) return 'usbc';
  if(/USB/i.test(s)) return 'usb';
  if(/DVI/i.test(s)) return 'dvi';
  if(/^DP$|DisplayPort/i.test(s)) return 'dp';
  if(/SDI|BNC/i.test(s)) return 'sdi';
  if(/ST-?2110/i.test(s)) return 'st2110';
  if(/SFP/i.test(s)) return 'sfp';
  if(/Fiber|Fibre|\bLC\b/i.test(s)) return 'fiber';
  if(/NDI|Ethernet|RJ-?45|\bCat ?[5-8]/i.test(s)) return 'rj45';
  if(/Dante/i.test(s)) return 'dante';
  if(/Genlock|Tri-?level|Black ?burst|\bRef\b/i.test(s)) return 'genlock';
  if(/\bLTC\b|Timecode/i.test(s)) return 'ltc';
  if(/^MV$|Multiview/i.test(s)) return 'mv';
  if(/XLR/i.test(s)) return 'xlr';
  if(/GPIO|Tally/i.test(s)) return 'gpio';
  if(/^AC\b|IEC|Power/i.test(s)) return 'ac';
  return '';
}
// Machine / device type → icon key (system types only; a custom name keeps the dot).
function _lbTypeIconKey(isSrc,raw){
  const s=String(raw||'').trim().toLowerCase();
  if(!s) return '';
  if(isSrc){
    if(s==='pc') return 'tower';
    if(s==='workstation') return 'desktop';
    if(s==='mac') return 'laptop';
    if(s==='camera') return 'cam';
    if(s==='ptz') return 'ptz';
    if(s==='media server') return 'server';
    if(s==='switcher') return 'switcher';
    if(s==='teleprompter') return 'prompter';
    return '';
  }
  if(s==='led') return 'led';
  if(s==='projection') return 'proj';
  if(s==='monitor') return 'mon';
  if(s==='stream') return 'stream';
  return '';
}
function _sysClassifyConnector(t){
  if(!t) return 'empty';
  const s=String(t);
  if(s.trim()&&!_sysConnKnown(s)) return 'custom';   /* 16kw-fix: typed through Custom…, whatever words it holds (Cat6, fibre, HDMI) */
  if(/HDBaseT|HDBT/i.test(s)) return 'hdbaset';   // 16jl: HDMI over Cat, same green, long dash
  if(/HDMI/i.test(s)) return 'hdmi';
  if(/SRT|RTMP|RTSP/i.test(s)) return 'stream';   // 16jl: streaming out
  if(/SDI/i.test(s)) return 'sdi';
  if(/^DP$|DisplayPort|DVI|USB-?C|Thunderbolt/i.test(s)) return 'dp';   // 16jj: USB-C rides the DP colour (alt mode)
  if(/NDI/i.test(s)) return 'ndi';
  if(/Fiber|Fibre|SFP/i.test(s)) return 'fiber';   // 16jj: SFP cage is a fibre line too
  if(/ST-?2110/i.test(s)) return 'st2110';
  if(/Dante/i.test(s)) return 'dante';
  if(/Ethernet|RJ-?45|\bCat ?[5-8]/i.test(s)) return 'ethernet';   // 16jd
  if(/Genlock|Tri-?level|Black ?burst|\bRef\b/i.test(s)) return 'genlock';
  if(/\bLTC\b|Timecode/i.test(s)) return 'ltc';
  if(/^MV$/i.test(s)) return 'mv';
  return s.trim()?'custom':'empty';   /* 16kw-menus: a connector typed by the user (Custom…) has no family: white in the patch, a neutral grey cable in Wire */
}
/* ── 16kw-menus (Omar, 2026-09-25): "Connector, Type, Resolution: the drop down menus should always be Custom then -clear-
   followed by the built in library". Every I/O Patch menu that has a Custom entry and a Clear entry reads Custom… first,
   — Clear — second, then its helper rows (Paste, Used in this show, your own names) and then the built-in list. This
   replaces the 2026-09-14 "destructive items last" rule for Clear. The Connector menu gains Custom…: the user types a
   connector of their own (LEMO, opticalCON). STORAGE: the text itself in connectorType, exactly as typed, so a v0.4.0
   build reads it as plain text (pill, Excel, Look Book); the names are remembered in customTypes.connectors (v0.4.0 keeps
   the key as it is) and every typed connector a row uses is offered again, like a typed machine / device type. A built-in's
   name typed in any spelling ("hdmi", "12g sdi", "DisplayPort") picks the built-in value. A typed connector has no family:
   _sysClassifyConnector calls it 'custom' (white label in the patch, a neutral grey cable in Wire, its own row in the Cable
   Colour Code that says it has no colour code). 16kw-r2 (Omar 2026-09-26): Wire's Cable Type menus (cards, custom cards,
   output points, converter / switch ports) use this list too, and their Custom… types on the card (_wireConnAsk). */
function _sysConnKey(s){ return String(s||'').toLowerCase().replace(/[\s\-_.\/()]+/g,''); }
function _sysConnBuiltIn(s){ const k=_sysConnKey(s); if(!k) return ''; const o=_SYS_CONNECTORS.find(function(x){ return !!(x&&x.value)&&(_sysConnKey(x.value)===k||_sysConnKey(x.label)===k); }); return o?o.value:''; }
/* 16kw-fix (Omar's decision 2: a typed connector has no family): is s a built-in connector, in any spelling? Cached per
   text (the list never changes). _sysClassifyConnector calls every other text 'custom', whatever words it holds. */
function _sysConnKnown(s){
  if(typeof _SYS_CONNECTORS==='undefined'||!Array.isArray(_SYS_CONNECTORS)) return true;
  const c=_sysConnKnown.c||(_sysConnKnown.c=Object.create(null)); const k=String(s);
  if(!(k in c)) c[k]=!!_sysConnBuiltIn(k);
  return c[k];
}
function _sysCustomConns(){ const l=(customTypes&&typeof customTypes==='object')?customTypes.connectors:null; return Array.isArray(l)?l:[]; }
function _sysRememberConn(name){
  name=String(name||'').trim(); if(!name||_sysConnBuiltIn(name)) return;
  if(!customTypes||typeof customTypes!=='object') customTypes={machines:[],devices:[]};
  if(!Array.isArray(customTypes.connectors)) customTypes.connectors=[];
  const low=name.toLowerCase(); if(customTypes.connectors.some(function(t){ return String(t).toLowerCase()===low; })) return;
  customTypes.connectors.push(name);
}
function _sysInUseConns(){
  const out=[]; const add=function(o){ const c=(o&&typeof o==='object')?String(o.connectorType||'').trim():''; if(c&&!_sysConnBuiltIn(c)) out.push(c); };
  const each=function(x){ if(Array.isArray(x)) x.forEach(add); };
  try{
    each(typeof sources!=='undefined'?sources:null); each(typeof screens!=='undefined'?_bdNoBd(screens):null); each(typeof dsms!=='undefined'?dsms:null);   /* 16kx-r3 (J) */
    each(typeof multiviewers!=='undefined'?multiviewers:null); each(typeof ioDests!=='undefined'?ioDests:null);
    const adv=(typeof ioAdvanced!=='undefined'&&ioAdvanced)||{}; (Array.isArray(adv.pages)?adv.pages:[]).forEach(function(pg){ if(pg){ each(pg.sources); each(pg.dests); each(pg.mvs); } });
  }catch(e){}
  return out;
}
/* The I/O Patch Connector menu: Custom…, — Clear —, your own connectors (A-Z), then the built-in groups in their order. */
function _sysConnOptions(){
  const seen={}, own=[];
  _sysCustomConns().concat(_sysInUseConns()).forEach(function(n){ n=String(n||'').trim(); const k=n.toLowerCase(); if(!n||seen[k]||_sysConnBuiltIn(n)) return; seen[k]=1; own.push({value:n,label:n,family:'custom',ownConn:true}); });
  own.sort(function(a,b){ return a.label.localeCompare(b.label); });
  return [{value:'__custom__',label:'Custom…',family:'custom',custom:true},{value:'',label:'— Clear —',family:''}].concat(own,_SYS_CONNECTORS.filter(function(o){ return !!(o.group||o.value); }));
}
/* the writes of a connector pick, without its redraw (the bulk paths push their own undo step first) */
function _sysConnWrite(kind,id,v){
  if(/^(src|dst|aux|mv)-all$/.test(kind)){ lbSay('set for all',kind,'connector',{value:v,later:true}); return; }
  if(/^adv(src|dst|aux|mv)-all$/.test(kind)){ lbSay('set for all on a page',kind,'connector',{value:v,later:true}); return; }
  _sysSetMeta(kind,id,'connectorType',v);
  if(kind==='src'&&typeof _wireCableSpec==='function'){ const sp=_wireCableSpec(v); if(sp) _sysSetSourceMeta(id,{wireColor:sp.color}); }
}
function _sysOverCable(conn,res,hz){
  if(!conn||!res) return false;
  { const _rf=_rfOver(conn,res,hz); if(_rf!==null) return _rf; }   /* 16kz-refresh (R7): with a refresh rate set, w x h x Hz against the connector's cap; none: as before */
  const cap=_SYS_CONN_CAP_PX[conn];
  if(cap==null) return false;
  const parts=res.split('x').map(n=>parseInt(n)||0);
  return (parts[0]*parts[1])>cap;
}
function _sysBwGbps(w,h,hz,bpp){return (w*h*hz*bpp)/1e9;}
function _ipIsIpConn(c){ if(!c||typeof _sysClassifyConnector!=='function') return false; const f=_sysClassifyConnector(c); return f==='ndi'||f==='st2110'||f==='dante'||f==='ethernet'; }
function _ipFind(t){   /* every IPv4 address in a text, as typed, in order (1.2.3.4.5 and 10.0.0.1234 are not addresses) */
  const out=[], s=(t==null)?'':String(t), re=/(^|[^0-9.])((?:\d{1,3}\.){3}\d{1,3})(?![0-9]|\.[0-9])/g; let m;
  while((m=re.exec(s))){ if(m[2].split('.').every(function(n){ return +n<=255; })) out.push(m[2]); }
  return out;
}
function _ipKey(a){ return String(a).split('.').map(function(n){ return String(+n); }).join('.'); }
function _ipFirst(t){ const a=_ipFind(t); return a.length?a[0]:''; }
function _ipSeq(k){ const r=Math.floor(k/51), j=k%51; return (r>255)?'':('192.168.'+r+'.'+(j?j*5:1)); }   /* .1, .5, .10 … .250: 51 a range */
function _ipUsed(){
  const u=new Set(), add=function(t){ _ipFind(t).forEach(function(a){ u.add(_ipKey(a)); }); };
  const each=function(arr,f){ if(Array.isArray(arr)) arr.forEach(function(o){ if(o&&typeof o==='object') f(o); }); };
  const note=function(o){ add(o.notes); };
  try{
    each(typeof sources!=='undefined'?sources:null,function(o){ add(o.notes); add(o.ip); });
    each(typeof screens!=='undefined'?screens:null,note); each(typeof dsms!=='undefined'?dsms:null,note);
    each(typeof multiviewers!=='undefined'?multiviewers:null,note); each(typeof ioDests!=='undefined'?ioDests:null,note);
    each(typeof presets!=='undefined'?presets:null,note);
    const io=(typeof ioAdvanced!=='undefined'&&ioAdvanced)||{};
    each(io.pages,function(pg){ each(pg.sources,note); each(pg.dests,note); each(pg.mvs,note); });
    const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
    each(wa.customSources,function(o){ add(o.ip); add(o.notes); });
    each(wa.customDests,function(o){ add(o.ip); }); each(wa.customDsms,function(o){ add(o.ip); });   /* 16la-fix (U3): a hand-made destination's / AUX's own IP */
  }catch(e){}
  return u;
}
function _ipNextFree(used){ const u=used||_ipUsed(); for(let k=0;k<256*51;k++){ const a=_ipSeq(k); if(!u.has(a)) return a; } return ''; }
function _ipNoteWith(note,a){ const n=(note==null)?'':String(note); return /\S/.test(n)?(a+' · '+n.replace(/^\s+/,'')):a; }
function _ipRowObj(kind,id){
  const find=function(arr){ return (Array.isArray(arr)?arr:[]).find(function(x){ return x&&x.id===id; })||null; };
  if(kind==='src') return (typeof sources!=='undefined'&&Array.isArray(sources))?(_srcIo(id)||null):null;
  if(kind==='dest') return find(typeof screens!=='undefined'?screens:null);
  if(kind==='aux') return find(typeof dsms!=='undefined'?dsms:null);
  if(kind==='mv') return find(typeof multiviewers!=='undefined'?multiviewers:null);
  if(kind==='iodest') return find(typeof ioDests!=='undefined'?ioDests:null);
  if(kind==='adv-src'||kind==='adv-dst'||kind==='adv-mv') return (typeof _ioAdvRow==='function')?_ioAdvRow(kind,id):null;
  return null;
}
/* after a connector write on one row: its note gets the next free address (through the row's own notes setter, so page 1,
   an I/O-only twin and the Video Presets Notes column follow in the same edit); conn = the cable that was set when it is not
   the row's own connector (a source tile's output point). Returns the address given, '' when none. */
function _ipGive(kind,id,used,conn){
  const o=_ipRowObj(kind,id); if(!o&&kind!=='src') return '';
  const e=o||{};
  if(!_ipIsIpConn(conn!==undefined?conn:e.connectorType)) return '';
  if(_ipFind(e.notes).length) return '';
  if(kind==='src'&&String(e.ip||'').trim()) return '';   /* the source has Wire's own IP (16el) already */
  const u=used||_ipUsed(), a=_ipNextFree(u); if(!a) return '';
  u.add(a);
  _sysSetMetaNow(kind,id,'notes',_ipNoteWith(e.notes,a));
  if(kind==='dest'){ if(_ipBatch) _ipBatch.dest=true; else if(typeof renderTable==='function') renderTable(); }
  return a;
}
function _ipGiveAll(list){   /* a Set for all: [[kind, id], …] in row order, each row its own address */
  const u=_ipUsed(), got=[]; _ipBatch={dest:false};
  try{ (list||[]).forEach(function(x){ const a=_ipGive(x[0],x[1],u); if(a) got.push(a); }); }
  finally{ const b=_ipBatch; _ipBatch=null; if(b&&b.dest&&typeof renderTable==='function') renderTable(); }
  return got;
}
function _ipGiveCustom(item,conn){   /* a Wire custom source (no note): its own IP, 16el's customSources[].ip */
  if(!item||!_ipIsIpConn(conn!==undefined?conn:item.connectorType)) return '';
  if(String(item.ip||'').trim()||_ipFind(item.notes).length) return '';
  const a=_ipNextFree(); if(a) item.ip=a;
  return a;
}
function _ipGiveInst(inst,conn){   /* a source tile's output point (Wire Advanced) set to an IP cable: the tile's source */
  if(!inst||!inst.name||!_ipIsIpConn(conn)) return '';
  const nm=inst.name, wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
  const sys=(typeof sources!=='undefined'&&Array.isArray(sources))?_srcIo(nm):null;
  const c=_srcWc(nm);
  if(!sys&&c) return _ipGiveCustom(c,conn);
  return _ipGive('src',nm,null,conn);
}
function _ipSourceNoteIp(name){
  const e=(typeof sources!=='undefined'&&Array.isArray(sources))?_srcIo(name):null;
  if(e) return _ipFirst(e.notes);
  const c=_srcWc(name);
  return c?_ipFirst(c.notes):'';
}
function _ipOfSource(name){   /* Wire's own IP (16el) wins, else the first address in its note */
  const e=(typeof sources!=='undefined'&&Array.isArray(sources))?_srcIo(name):null;
  if(e) return String(e.ip||'').trim()||_ipFirst(e.notes);
  const c=_srcWc(name);
  return c?(String(c.ip||'').trim()||_ipFirst(c.notes)):'';
}
function _ipOfEnd(pid){   /* a Wire Advanced port id -> the IP of the show item (source / destination / AUX) it belongs to */
  pid=String(pid||''); const wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
  const inst=function(arr,id){ return (arr||[]).find(function(x){ return x&&x.id===id; })||null; };
  if(pid.indexOf('asrc:')===0){ const s=inst(wa.sources,pid.slice(5)); return s?_ipOfSource(s.name):''; }
  if(pid.indexOf('asp:')===0){ const s=inst(wa.sources,pid.split(':')[1]); return s?_ipOfSource(s.name):''; }
  if(pid.indexOf('adst:')===0){ const d=inst(wa.dests,pid.slice(5)); const t=(d&&typeof _wireAdvGetDestTemplate==='function')?_wireAdvGetDestTemplate(d.refId):null; return t?(String(t.ip||'').trim()||_ipFirst(t.notes)):''; }   /* 16la-fix (U3): a hand-made destination's / AUX's own IP (a show item has none: its note's) */
  if(pid.indexOf('adsm:')===0){ const d=inst(wa.dsms,pid.slice(5)); const t=(d&&typeof _wireAdvGetDsmTemplate==='function')?_wireAdvGetDsmTemplate(d.refId):null; return t?(String(t.ip||'').trim()||_ipFirst(t.notes)):''; }   /* 16la-fix (U3): a hand-made destination's / AUX's own IP (a show item has none: its note's) */
  if(pid.indexOf('adp:')===0){ const o=(typeof _wireAdvInstOf==='function')?_wireAdvInstOf(pid):null; return (o&&o.ownerId)?_ipOfEnd(o.ownerId):''; }
  if(pid.indexOf('dst:')===0){ const s=((typeof screens!=='undefined'&&Array.isArray(screens))?screens:[]).find(function(x){ return x&&x.id===pid.slice(4); }); return s?_ipFirst(s.notes):''; }
  if(pid.indexOf('dsm:')===0){ const d=((typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[]).find(function(x){ return x&&x.id===pid.slice(4); }); return d?_ipFirst(d.notes):''; }
  return '';
}
/* a router's / switcher's ID cell as drawn: a typed ID as it is; else the IP of the item on its cable AFTER the automatic ID
   (16la-fix (U1), Omar 2026-09-29 ~22:10: "OUT 1 · 192.168.0.1" / "BKP · 192.168.0.1" where the cell had an automatic label, just
   the IP where it had none; it replaces 16la-ip's "in place of the auto ID"); drawn smaller when the column is too narrow (_fxSlotStyle) */
function _ipCell(router,side,i){
  const cells=router?((side==='in')?router.inputs:router.outputs):null, cell=Array.isArray(cells)?cells[i]:null;
  const pt=String((cell&&cell.pt)||'');
  if(!cell||!router||router.id==='hub') return { v:pt, ip:'' };
  if(cell.ptAuto===false||(cell.ptAuto===undefined&&pt.trim())) return { v:pt, ip:'' };   /* typed by the user: it wins */
  const key=((side==='in')?'rip:':'rop:')+router.id+':'+i, wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{};
  const w=(wa.wires||[]).find(function(x){ return x&&((side==='in')?x.toId===key:x.fromId===key); });
  const ip=w?_ipOfEnd((side==='in')?w.fromId:w.toId):'';
  if(!ip) return { v:pt, ip:'' };
  const a=pt.trim(); return { v:a?(a+' · '+ip):ip, ip:ip, auto:a };   /* 16la-fix (U1): the automatic label and the IP together */
}
function _ipOfSwitchPort(d,i){   /* the IP(s) of the item(s) cabled to port i of a network switch */
  if(!d||d.kind!=='switch') return '';
  const pin='dvi:'+d.id+':'+i, pout='dvo:'+d.id+':'+i, wa=(typeof wireAdvanced!=='undefined'&&wireAdvanced)||{}, got=[];
  (wa.wires||[]).forEach(function(w){ if(!w) return; let o=null;
    if(w.toId===pin||w.toId===pout) o=w.fromId; else if(w.fromId===pin||w.fromId===pout) o=w.toId;
    const ip=o?_ipOfEnd(o):''; if(ip&&got.indexOf(ip)<0) got.push(ip); });
  return got.join(' · ');
}
function _ioAdvTwinWH(res){ const m=/^(\d+)\s*[x\u00d7]\s*(\d+)$/i.exec(String(res||'').trim()); return m?[parseInt(m[1],10),parseInt(m[2],10)]:null; }
function _slbIp(key){   /* the IP of the item on a row (16la-ip / 16el: Wire's own IP, else the first address in its note) */
  const k = String(key || ''), kd = _slbKind(k);
  if(kd === 'src') return (typeof _ipOfSource === 'function') ? _ipOfSource(k.slice(4)) : '';
  if(kd === 'dst' || kd === 'dsm') return (typeof _ipOfEnd === 'function') ? _ipOfEnd(k) : '';
  if(kd === 'mv'){ const m = (typeof _cmMvById === 'function') ? _cmMvById(k.slice(3)) : null; return (m && typeof _ipFirst === 'function') ? _ipFirst(m.notes) : ''; }
  return '';
}

/* 16ld-port (Omar 2026-09-30: "the port type should stay the cable color even if the tile is a different color ... the title can
   stay blue but the port or selected port is 12G-SDI which is orange"): a Wire tile keeps ITS colour (its picture / colour tile,
   border and name: 16la-colour-mv (Q)); its PORT, the cable-type chip and the connection dot(s), wears the colour of its CABLE
   TYPE, the colour its cable line draws in (_wireCableSpec). A port with no cable type keeps what it showed before.
   _wirePortColor: the cable type's colour (a #rrggbb; "" when there is no cable type). _wireOutConn: the cable type of a
   destination ("dst"), AUX / DSM ("dsm") or multiviewer ("mv") tile, by its item id (a hand-made one and an "mv:" ref too).
   _wirePortPill: an output tile's chip, its own recipe (a .12 fill, a .4 outline) in that colour, else the chip it had. */
function _wirePortColor(conn){ const sp = conn ? _wireCableSpec(conn) : null, c = sp ? String(sp.color || '').trim() : ''; return /^#[0-9a-f]{6}$/i.test(c) ? c : ''; }


/* ══ 16la-colour-mv (Q, Omar 2026-09-29 ~13:30: "between patch and wire the color changes and do not match, source where
   correct"; "the drawing tiles picture match the I/O Patch Card Colour, cable are different ... how does source handle this
   since the work flow between both should match?"). A DESTINATION / AUX / DSM now works like a source: ONE stored colour
   (screens[].wireColor / dsms[].wireColor, _wireNodeColor; default orange / yellow) shown by its I/O Patch card, its Wire
   side-panel card and its Wire drawing tile; the last of (a) an uploaded picture (its dominant colour, as a source upload:
   _cmUploadColour), (b) a cable type picked by any path (that cable's colour, the same table as a source: _cmCable after
   _sysSetMetaNow's connector write, the D0 / A0 Set for all rows each their own, Advanced page 1 and its Set for all rows through
   the item the row stands for; the phone and Wire's cards come through _sysSetMeta), (c) the colour bar / shuffle, wins. The
   cable LINE keeps the cable type's own colour. WHY THE DRAWING DIFFERED: Wire Advanced drew a destination / AUX tile's colour
   tile in the fixed #0e7490 (blue) / #2d8a5e (green) and its border and name in the fixed lane orange / amber; they now read the
   item's colour (_cmTileColor / _cmShowColor), on every page and so in the Advanced export and the Look Book's Advanced Wire
   page, which copy the drawing. A hand-made destination / AUX tile draws its own card's colour (that card's fixed blue / green,
   as its card shows it). Wire Simple drew the item's colour already. Nothing is changed as a show opens. ══ */
function _cmSpecColor(v){ const sp=(v&&typeof _wireCableSpec==='function')?_wireCableSpec(v):null; return (sp&&sp.color)?sp.color:''; }
function _wireCustomConnInUse(){
  const is = c => !!c && _sysClassifyConnector(c) === 'custom';
  const any = (arr, get) => Array.isArray(arr) && arr.some(o => !!o && is(get(o)));
  const ct = o => o.connectorType;
  try{
    if(any(typeof sources !== 'undefined' ? sources : null, ct) || any(typeof screens !== 'undefined' ? _bdNoBd(screens) : null, ct) || any(typeof dsms !== 'undefined' ? dsms : null, ct)
      || any(typeof multiviewers !== 'undefined' ? multiviewers : null, ct) || any(typeof ioDests !== 'undefined' ? ioDests : null, ct)) return true;
    const wa = (typeof wireAdvanced !== 'undefined' && wireAdvanced) || {};
    if(any(wa.customSources, ct) || any(wa.customDests, ct) || any(wa.customDsms, ct)) return true;
    if(any(wa.sources, s => (Array.isArray(s.portConns) ? s.portConns : []).find(is) || '')) return true;
    if(any(wa.devices, d => [].concat(d.ins || [], d.outs || []).map(p => p && p.conn).find(is) || '')) return true;
  }catch(e){}
  return false;
}
function _wireCableSpec(connectorType){
  const fam = (connectorType && typeof _sysClassifyConnector === 'function') ? _sysClassifyConnector(connectorType) : 'empty';
  const f = _WIRE_CABLE_FAMILIES[fam] || (fam === 'custom' ? _WIRE_CABLE_CUSTOM : null);   /* 16kw-menus */
  if(!f) return null;
  const color = f.cssVar ? (lbSay('what colour has the look?', f.cssVar, f.color) || f.color) : f.color;
  return { fam: fam, type: String(connectorType), label: f.label, color: color, dash: f.dash, sw: f.sw, roundStart: f.roundStart,
           markerEnd: 'url(#wire-arrow-' + fam + ')', markerStart: f.roundStart ? 'url(#wire-dot-' + fam + ')' : '' };
}
/* ── 16el: IP addresses for IP-family cables (NDI · ST-2110 · Dante) ──────
   Entered in Details when the source is selected; stored on the source (sources[].ip / customSources[].ip; 16la-fix (U3): a
   hand-made destination's / AUX's on its card, customDests[].ip / customDsms[].ip); shown on the Advanced tile so it prints on
   the drawing sheet. 16el's prefill rule (the next IP cable started from the first IP used in the show, last number left blank,
   192.168.0.1 -> 192.168.0.) is gone: */
/* 16la-ip (P): that prefill rule is REPLACED: the box shows the address in the source's note (its IP), else the show's next
   free address of Omar's numbering (192.168.0.1, .5, .10 …), which Enter takes as it stands. */
function _wireIsIpCable(connectorType){
  const sp = _wireCableSpec(connectorType);
  return !!(sp && (sp.fam === 'ndi' || sp.fam === 'st2110' || sp.fam === 'dante'));
}
function _wireIpPrefill(){   /* 16la-ip (P): REPLACES 16el's rule (the first three numbers of the first IP in the show and a dot): the show's next free address of Omar's numbering */
  return (typeof _ipNextFree === 'function') ? _ipNextFree() : '';
}
function _wireSetSourceIp(name, ip){
  const sys = Array.isArray(sources) ? _srcIo(name) : null;
  const custom = (wireAdvanced && Array.isArray(wireAdvanced.customSources)) ? _srcWc(name) : null;
  if(typeof pushUndo === 'function') pushUndo();
  if(sys) _srcPut(sys,{ip:ip});
  else if(custom) _srcPut(custom,{ip:ip});
  else _sysSetSourceMeta(name, { ip: ip });
  if(typeof scheduleAutoSave === 'function') scheduleAutoSave();
  if(typeof _scheduleDirtyCheck === 'function') _scheduleDirtyCheck();
  _wireRender();
}
function _fxCustomTileIp(kind,refId){ const it=_fxCustomOut(kind,refId); return it?String(it.ip||'').trim():''; }
