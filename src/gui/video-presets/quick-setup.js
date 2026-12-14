/* ═══ gui/video-presets/quick-setup.js ═══ Video Presets, what is drawn: Quick Show Setup and Edit Show Info ═══ */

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
var _qsBd={};        /* Quick Setup: row index -> {L,H,img} for the rows that are backdrops */
/* ══ 16kx-r2fix (2026-09-27): what the three reviews of 16kx-r2 found, fixed the way Omar's four answers read ═══════════════
   1. A MIS-CLICK on Quick Setup's / Edit Show Info's Backdrop switch (on, then off again before Build My Show / Update Show)
      leaves the row exactly as it was: its name and its resolution come back (a row switched on and off again was renamed
      BACKDROP and built 24 px short). Answer 1 renames a destination that BECOMES a backdrop, not one that was only clicked.
      Another row switched on in the same window that still reads the name it was given takes the first free name again, so
      the only backdrop is BACKDROP. A destination that was a backdrop when the window opened becomes a screen as before.
   2. ITS OWN rows only: the I/O Patch Advanced pages match rows by name, so when another destination, an AUX / DSM or an
      I/O destination has the same name, as many rows of that name stay as the show still has, and the one that goes is its
      own place among them (the order page 1 was built in: screens, AUX / DSM, I/O destinations). Page 1's "built from
      Simple" note loses the entry at its own place. Edit Show Info's rename of a destination that turns into a backdrop is
      not passed to the I/O Patch rows (they leave in the same step), so an AUX of the old name keeps its row.
   3. A ROUTER OR SWITCHER YOU ADDED keeps its size, its name and its port numbers: the output that fed the backdrop is left
      empty there (the other destinations stay on the port they are patched to). The row is removed, and the rows under it
      move up, only on the show's own switcher (the tile Wire Advanced built from Simple: kind switcher, titled with the
      switcher's name from Wire or SWITCHER I/O, its first rows feeding the show's destinations / AUX in the show's order) and on a tile made from an I/O Patch page.
   4. The open Wire page's parked copy (saved in the show file) follows the page, so the saved file holds no tile or cable
      for it either.
   5. The name is BACKDROP in capitals ("Backdrop" typed before reads BACKDROP), and Quick Setup's name also avoids a
      preset's own name for a destination (the I/O Patch Type menu's rule).
   6. Typing a size REFUSES (the box goes back) 12 inches or more after the feet (12' 13"), a minus (12 -3), under 3" or
      over 500', instead of rewriting them (13' 1", 12' 3", 0' 3", 500').
   7. One destination number in the whole show (16kx-r3 numbers it without the backdrops, _bdNo: LEFT LED D1, RIGHT LED D2), so a destination has
      ONE number in the whole Look Book (its breakdown, layer strip and I/O page) and on the phone. ══ */
var _bdQsPrev={};   /* Quick Setup row -> {name, res, auto}: what the row read before its switch went on in this window */
var _KZ_SD_NOTE='<span style="font-size:11px;color:#555;margin-left:6px">sets default for all</span>';

// ── Quick Setup Wizard ────────────────────────────────────────────────────────
let _qs={screens:4,dsms:2,presets:1}; // 2026-05-21: default 2 DSM/AUX — most shows need at least two
// Per-screen resolution overrides: index → {w,h}
let _qsScreenRes={};
let _qsSetDefaultForAll=true; // when ON: screen 1 res sets default for all
/* ── Quick Setup: a Backdrop switch beside each destination's resolution; on, the resolution gives way to Length and
   Height in feet and a picture ── */
function _bdQsIs(i){ return !!_qsBd[i]; }
function _bdQsLbl(i,r){ var o=_qsBd[i]; return o?('BACKDROP · '+_bdFtIn(o.L)+' × '+_bdFtIn(o.H)):(r.w+'×'+r.h); }   /* 16kx-r2 */
function _bdQsCtl(i){
  var o=_qsBd[i];
  var tog='<button type="button" class="lbbd-qstog" id="qs-bd-'+i+'" aria-pressed="'+(o?'true':'false')+'" onclick="event.stopPropagation();_bdQsToggle('+i+')" title="'+(o?'This destination is a backdrop, a scenic piece that takes no video. Click to make it a screen again.':'Make this destination a backdrop: a scenic piece between the screens that takes no video. Its size is set in feet.')+'">Backdrop</button>';
  if(!o&&_kzQsOnlyScreen(i)) tog=_kzQsTogOff(tog);   /* 16kz-answers (F): greyed, says why */
  if(!o) return tog;
  var box=function(dim,lab,v){ return '<label class="lbbd-ftbox"><span>'+lab+'</span><input type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" id="qs-bd'+dim.toLowerCase()+'-'+i+'" value="'+_esc(_bdFtIn(v))+'" data-in="'+v+'" placeholder="12\' 6&quot;" title="'+_esc(_BD_TYPE_HINT)+'" onclick="event.stopPropagation()" onfocus="this.select()" onchange="_bdQsSetFt('+i+',\''+dim+'\',this)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}" aria-label="Backdrop '+lab.toLowerCase()+' in feet and inches, '+_r4fQsAria(i)+'"></label>'; };   /* 16kx-r2 */
  return '<div class="lbbd-qsft">'+box('L','Length',o.L)+box('H','Height',o.H)+_bdImgBtns(o.img,'_bdQsImg('+i+')','_bdQsImgClear('+i+')',_r4fQsAria(i))+'</div>'+tog;
}
function _bdQsRefresh(i){
  if(typeof qsRefreshAllResBtns==='function') qsRefreshAllResBtns(); _bdQsRenum();   /* 16kx-r3: (M) the row reads the resolution it gets back, (K) the rows' numbers follow the switch */
  var btn=document.getElementById('qs-res-'+i); if(btn) btn.hidden=!!_qsBd[i];
  var ctl=document.getElementById('qs-bdctl-'+i); if(ctl) ctl.innerHTML=_bdQsCtl(i);
  var lbl=document.getElementById('qs-sr-lbl-'+i); if(lbl) lbl.textContent=_bdQsLbl(i,qsGetRes(i));
  if(typeof qsUpdatePreview==='function') qsUpdatePreview();
}
/* Quick Setup's switch: the row's Destination Name box reads the name it will get */
function _bdQsAutoName(i,base){   /* 16kx-r2fix: base = the name to start from (the row's own by default); returns the name */
  var taken={}, add=function(n){ n=String(n||'').trim().toLowerCase(); if(n) taken[n]=1; };
  for(var j=0;j<_qs.screens;j++){ if(j!==i) add((_qsScreenNames[j]&&String(_qsScreenNames[j]).trim())||_bdQsDef(j));   /* 16kx-r3 (K) */ }
  if(_qsEditMode) [typeof dsms!=='undefined'?dsms:null, typeof ioDests!=='undefined'?ioDests:null, typeof multiviewers!=='undefined'?multiviewers:null].forEach(function(l){ (Array.isArray(l)?l:[]).forEach(function(o){ if(o) add(o.name); }); });
  if(_qsEditMode){ var me=(Array.isArray(screens)&&screens[i])?screens[i].id:null; (Array.isArray(presets)?presets:[]).forEach(function(p){ if(p&&p.screenName) Object.keys(p.screenName).forEach(function(k){ if(k!==me) add(p.screenName[k]); }); }); }   /* 16kx-r2fix: a preset's own name for a destination is taken too */
  var nm=_bdAutoName(base!==undefined?base:((_qsScreenNames[i]&&String(_qsScreenNames[i]).trim())||''),taken);
  _qsScreenNames[i]=nm; var inp=document.getElementById('qs-sn-'+i); if(inp) inp.value=nm;
  return nm;
}
function _bdQsUndoOn(i,pv){
  if(pv.res) _qsScreenRes[i]={w:pv.res.w,h:pv.res.h}; else delete _qsScreenRes[i];
  var cur=(_qsScreenNames[i]==null)?'':String(_qsScreenNames[i]);
  if(cur===pv.auto){ if(pv.name===undefined) delete _qsScreenNames[i]; else _qsScreenNames[i]=pv.name; var inp=document.getElementById('qs-sn-'+i); if(inp) inp.value=(pv.name==null)?'':String(pv.name); }
  delete _bdQsPrev[i];
  Object.keys(_bdQsPrev).map(Number).sort(function(a,b){ return a-b; }).forEach(function(j){
    var q=_bdQsPrev[j]; if(!q||j===i||!_qsBd[j]) return;
    if(String(_qsScreenNames[j]==null?'':_qsScreenNames[j])!==q.auto) return;   /* a name typed there stays */
    q.auto=_bdQsAutoName(j,(q.name==null)?'':String(q.name).trim());
  });
}
function _bdQsNo(i){ var k=1; for(var j=0;j<i;j++){ if(!_qsBd[j]) k++; } return k; }   /* (K) a Quick Setup row's destination number */
function _r4fQsAria(i){ return _qsBd[i]?'backdrop':'destination '+_bdQsNo(i); }   /* D9: what a screen reader calls Quick Setup's row i */
function _kzQsOnlyScreen(i){ if(_qsBd[i]) return false; for(var j=0;j<_qs.screens;j++){ if(j!==i&&!_qsBd[j]) return false; } return true; }
function _kzQsTogOff(html){ return html.replace(' onclick=',' aria-disabled="true" style="opacity:.45;cursor:default" onclick=').replace(/ title="[^"]*"/,' title="'+_KZ_ONE_SCREEN+': this is the only screen in the list"'); }
/* (G) the row that reads All Destinations: the first row that is a screen (-1: none) */
function _kzQsLead(){ for(var i=0;i<_qs.screens;i++){ if(!_qsBd[i]) return i; } return -1; }
function _kzQsRowLabel(i){ return (i===_kzQsLead())?'All Destinations':(_bdQsIs(i)?'Backdrop':'Destination '+_bdQsNo(i)); }
function _bdQsDef(i){   /* (K) its default name; 16ky-r4fix (D1): its number or the next free one, a backdrop row the next free BACKDROP */
  var taken={}, add=function(n){ n=String(n||'').trim().toLowerCase(); if(n) taken[n]=1; };
  var typed=function(j){ return (_qsScreenNames[j]!=null)?String(_qsScreenNames[j]).trim():''; };
  for(var j=0;j<_qs.screens;j++){ if(j!==i) add(typed(j)); }
  if(_qsEditMode){
    [typeof dsms!=='undefined'?dsms:null, typeof ioDests!=='undefined'?ioDests:null, typeof multiviewers!=='undefined'?multiviewers:null].forEach(function(l){ (Array.isArray(l)?l:[]).forEach(function(o){ if(o) add(o.name); }); });
    var me=(Array.isArray(screens)&&screens[i])?screens[i].id:null; (Array.isArray(presets)?presets:[]).forEach(function(p){ if(p&&p.screenName) Object.keys(p.screenName).forEach(function(k){ if(k!==me) add(p.screenName[k]); }); });
  }
  for(var k=0;k<=i;k++){
    if(k!==i&&typed(k)) continue;   /* a named row takes no default */
    var d=_qsBd[k]?_bdAutoName('',taken):_r4fDestName(_bdQsNo(k),taken);
    if(k===i) return d;
    add(d);   /* an unnamed row before it takes its default first */
  }
  return _r4fDestName(_bdQsNo(i),taken);
}
function _bdQsBdN(){ var n=0; for(var i=0;i<_qs.screens;i++){ if(_qsBd[i]) n++; } return n; }   /* (J) Quick Setup's rows that are backdrops (its summary counts the screens without them) */
function _bdQsRenum(){   /* (K) the rows' labels and default names follow the Backdrop switches */
  for(var i=0;i<_qs.screens;i++){ var l=document.getElementById('qs-sr-no-'+i); if(l) l.textContent=_kzQsRowLabel(i);   /* 16kz-answers (G): row 0 too, and the default note follows */
    var sd=document.getElementById('qs-sr-sd-'+i); if(sd) sd.innerHTML=(i===_kzQsLead()&&_qsSetDefaultForAll)?_KZ_SD_NOTE:'';
    var tg=document.getElementById('qs-bd-'+i), c=document.getElementById('qs-bdctl-'+i); if(tg&&c&&!_qsBd[i]&&(tg.getAttribute('aria-disabled')==='true')!==_kzQsOnlyScreen(i)) c.innerHTML=_bdQsCtl(i); }   /* 16kz-answers (F): the only screen's switch greys */
  for(var j=0;j<_qs.screens;j++){ var n=document.getElementById('qs-sn-'+j); if(n) n.placeholder=_bdQsDef(j);
    var rb=document.getElementById('qs-res-'+j); if(rb) rb.setAttribute('aria-label','Pick resolution for '+_r4fQsAria(j)); }   /* 16ky-r4fix (D9) */
}
function _qsApplyModeLabels(){
  const modal=document.getElementById('qs-modal');
  if(modal) modal.classList.toggle('qs-edit-mode', _qsEditMode);
  const t=document.getElementById('qs-title');
  const sub=document.getElementById('qs-subtitle');
  const c=document.getElementById('qs-confirm-btn');
  const x=document.getElementById('qs-cancel-btn');
  if(t)   t.textContent  =_qsEditMode?'Edit Show Info':'Quick Show Setup';
  if(sub) sub.textContent=_qsEditMode?'Update your show, destinations, presets and layers are preserved':'Configure your show in one step, everything can be changed later';
  if(c)   c.textContent  =_qsEditMode?'Update Show':'Build My Show';
  if(x)   x.textContent  =_qsEditMode?'Cancel':'Start blank';
}
function _qsFillMeta(src){ Object.keys(_QS_META_IDS).forEach(k=>{ const el=document.getElementById(_QS_META_IDS[k]); if(el) el.value=(src&&typeof src[k]==='string')?src[k]:''; }); }

// Open Quick Setup PRE-FILLED from the live show (non-destructive edit).
// Reached from the mobile Quick Guide tile. confirmQS() reconciles instead
// of rebuilding because _qsEditMode is true.
function openQSEdit(){
  _qsEditMode=true;
  { const _qx=document.getElementById('qs-examples'); if(_qx) _qx.style.display='none'; }   // 16jc: not while editing a live show
  _qsScreenRes={};
  _qsScreenNames={};
  _qsBd={};   /* 16kx-backdrop */
  _bdQsWas={};   /* 16kx-r2 */
  _bdQsPrev={};   /* 16kx-r2fix */
  // Show name / date / venue ← live toolbar inputs.
  const _sn=document.getElementById('show-name');
  document.getElementById('qs-show').value=(_sn&&_sn.value)||'';
  const _qd=document.getElementById('qs-date'), _sd=document.getElementById('show-date');
  if(_qd) _qd.value=(_sd&&_sd.value)||'';
  const _qv=document.getElementById('qs-venue'), _sv=document.getElementById('show-venue');
  if(_qv) _qv.value=((_sv&&_sv.value)||'').trim()||'N/A';
  _qsFillMeta(showMeta); // edit mode → pre-fill drawing info from the live show
  // Counts ← live show.
  _qs.screens=Math.max(1, (Array.isArray(screens)?screens.length:1));
  _qs.dsms   =Math.max(0, (Array.isArray(dsms)?dsms.length:0));
  _qs.presets=Math.max(1, (Array.isArray(presets)?presets.length:1));
  // Per-destination resolutions + names ← live screens.
  if(Array.isArray(screens)){
    screens.forEach(function(s,i){
      _qsScreenRes[i]={w:parseInt(s.w)||1920, h:parseInt(s.h)||1080};
      if(s.name) _qsScreenNames[i]=s.name;
      _bdQsWas[s.id]=s.name||'';   /* 16kx-r2: the name it had, to find its I/O Patch rows */
      if(_bdIs(s)) _qsBd[i]={L:_bdLi(s),H:_bdHi(s),img:s.bdImg||''};   /* 16kx-backdrop */
    });
  }
  ['screens','dsms','presets'].forEach(function(k){
    const el=document.getElementById('qs-'+k+'-val');
    if(el) el.textContent=_qs[k];
  });
  // Each destination keeps its own resolution — force the cascade toggle OFF.
  _qsSetDefaultForAll=true;            // qsToggleSetDefault flips it to false
  if(typeof qsToggleSetDefault==='function') qsToggleSetDefault();
  qsRebuildScreenRows();
  qsUpdatePreview();
  _qsApplyModeLabels();
  document.getElementById('qs-modal').style.display='flex';
  if(typeof _lbQsOpened==='function') _lbQsOpened();   /* shell-toolbar S3 */
}

function qsRebuildScreenRows(){
  const container=document.getElementById('qs-screen-rows');
  // Trim overrides beyond new count
  Object.keys(_qsScreenRes).forEach(k=>{if(parseInt(k)>=_qs.screens)delete _qsScreenRes[k];});
  Object.keys(_qsScreenNames).forEach(k=>{if(parseInt(k)>=_qs.screens)delete _qsScreenNames[k];});
  Object.keys(_qsBd).forEach(k=>{if(parseInt(k)>=_qs.screens)delete _qsBd[k];});   /* 16kx-backdrop */
  Object.keys(_bdQsPrev).forEach(k=>{if(parseInt(k)>=_qs.screens)delete _bdQsPrev[k];});   /* 16kx-r2fix */

  // 2026-06-08: native <select> swapped for the shared categorized
  // resolution picker so Quick Setup, the Destination Combinations
  // table, and Wire Mode all surface the SAME list with the same
  // categories + the same "Custom resolution…" EDID calculator at top.
  container.innerHTML=Array.from({length:_qs.screens},(_,i)=>{
    const r=qsGetRes(i);
    const isFirst=i===0;
    const label=_kzQsRowLabel(i);   /* 16kx-r3 (K); 16kz-answers (G): the first SCREEN row reads All Destinations */
    const note=(i===_kzQsLead())&&_qsSetDefaultForAll
      ?'<span style="font-size:11px;color:#555;margin-left:6px">sets default for all</span>':'';
    const defaultName=_bdQsDef(i);   /* 16kx-r3 (K) */
    const nameVal=_qsScreenNames[i]||'';
    return `<div class="qs-screen-row" id="qs-sr-${i}">
      <div class="qs-screen-hdr" onclick="qsToggleScreen(${i})">
        <div style="display:flex;align-items:center;gap:8px">
          <span id="qs-sr-no-${i}" style="font-size:10px;color:#666;font-weight:600;letter-spacing:.04em;text-transform:uppercase">${label}</span><span id="qs-sr-sd-${i}">${note}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span style="font-size:11px;color:var(--n-cyan);font-weight:600" id="qs-sr-lbl-${i}">${_bdQsLbl(i,r)}</span>
          <span style="font-size:10px;color:#444" id="qs-sr-arr-${i}">▶</span>
        </div>
      </div>
      <div class="qs-screen-body${isFirst?' open':''}" id="qs-sr-body-${i}">
        <div style="display:flex;flex-direction:column;gap:4px">
          <div style="font-size:11px;color:#555;letter-spacing:.04em;text-transform:uppercase">Destination Name</div>
          <input class="qs-pn-inp" id="qs-sn-${i}" name="qs-sn-${i}" type="text"
            placeholder="${defaultName}"
            value="${nameVal}"
            maxlength="30"
            oninput="qsScreenNameChange(${i},this.value)"
            onfocus="_kzQsFocus(this)"
            onchange="_kzQsNameCommit(${i},this)"
            onclick="event.stopPropagation()">
        </div>
        ${(()=>{
          const match=RES_STANDARDS.find(x=>x.w===r.w&&x.h===r.h);
          const metaLabel=match?match.label:'Custom';
          return `<div class="lbbd-qsline" id="qs-bdline-${i}"><button type="button" class="qs-res-btn" id="qs-res-${i}"${_bdQsIs(i)?' hidden':''} onclick="qsOpenResPicker(event, ${i})" aria-label="Pick resolution for ${_r4fQsAria(i)}">
            <span class="qs-res-val">${r.w}×${r.h}</span>
            <span class="qs-res-meta${match?'':' custom'}">${metaLabel}</span>
            <svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor" width="8" height="8"><path d="M2 4l3 3 3-3z"/></svg>
          </button><div class="lbbd-qsctl" id="qs-bdctl-${i}">${_bdQsCtl(i)}</div></div>`;
        })()}
      </div>
    </div>`;
  }).join('');

}
function qsRefreshAllResBtns(){
  for(let j=0; j<_qs.screens; j++){
    const btn=document.getElementById('qs-res-'+j);
    if(!btn) continue;
    const rj=qsGetRes(j);
    const m=RES_STANDARDS.find(x=>x.w===rj.w&&x.h===rj.h);
    const valEl=btn.querySelector('.qs-res-val');
    const metaEl=btn.querySelector('.qs-res-meta');
    if(valEl) valEl.textContent=rj.w+'×'+rj.h;
    if(metaEl){ metaEl.textContent=m?m.label:'Custom'; metaEl.classList.toggle('custom',!m); }   // 16jb
    const lbl=document.getElementById('qs-sr-lbl-'+j);
    if(lbl) lbl.textContent=_bdQsLbl(j,rj);   /* 16kx-backdrop */
  }
}

function qsUpdatePreview(){
  let totalW=0,maxH=0;
  for(let i=0;i<_qs.screens;i++){
    if(_bdQsIs(i)) continue;   /* 16kx-backdrop: left out of the canvas size */
    const r=qsGetRes(i);
    totalW+=r.w; maxH=Math.max(maxH,r.h);
  }
  const r0=qsGetRes(Math.max(0,_kzQsLead()));   /* 16kz-answers (G) */
  const resMatch=RES_STANDARDS.find(r=>r.w===r0.w&&r.h===r0.h);
  const resLabel=resMatch?resMatch.label:`${r0.w}×${r0.h}`;
  document.getElementById('qs-canvas-preview').textContent=`${totalW} × ${maxH} px`;
  document.getElementById('qs-canvas-sub').textContent=
    `${_qs.screens-_bdQsBdN()} screen${(_qs.screens-_bdQsBdN())!==1?'s':''}${_bdQsBdN()?' · '+_bdQsBdN()+' backdrop'+(_bdQsBdN()>1?'s':''):''} · ${resLabel} base · ${_qs.presets} preset${_qs.presets!==1?'s':''}`+
    (_qs.dsms>0?` · ${_qs.dsms} DSM/AUX`:'');
}

function qsResChange(i,val){
  if(val==='custom'){
    document.getElementById('qs-custom-row-'+i).style.display='flex';
    return;
  }
  document.getElementById('qs-custom-row-'+i).style.display='none';
  const [w,h]=val.split('|').map(Number);
  _qsScreenRes[i]={w,h};
  // Cascade to all screens if toggle ON and this is screen 0
  if(i===0&&_qsSetDefaultForAll){
    for(let j=1;j<_qs.screens;j++){
      _qsScreenRes[j]={w,h};
      const lbl=document.getElementById('qs-sr-lbl-'+j);
      if(lbl) lbl.textContent=w+'×'+h;
      const sel=document.querySelector('#qs-sr-'+j+' .qs-res-sel');
      if(sel){sel.value=w+'|'+h; if(sel.value!==w+'|'+h)sel.value='custom';}
    }
  }
  const lbl=document.getElementById('qs-sr-lbl-'+i);
  if(lbl) lbl.textContent=w+'×'+h;
  qsUpdatePreview();
}

function qsCustomRes(i){
  const w=parseInt(document.getElementById('qs-cw-'+i).value)||1920;
  const h=parseInt(document.getElementById('qs-ch-'+i).value)||1080;
  _qsScreenRes[i]={w,h};
  if(i===0&&_qsSetDefaultForAll){
    for(let j=1;j<_qs.screens;j++){
      _qsScreenRes[j]={w,h};
      const lbl2=document.getElementById('qs-sr-lbl-'+j);
      if(lbl2) lbl2.textContent=w+'×'+h;
    }
  }
  const lbl=document.getElementById('qs-sr-lbl-'+i);
  if(lbl) lbl.textContent=w+'×'+h;
  qsUpdatePreview();
}
function _qsRequireName(){
  const el=document.getElementById('qs-show');
  showAlert({variant:'warning',title:'Show name needed',message:'To save this build we need a show name.\nEnter one in the Show Name field, then click '+(((document.getElementById('qs-confirm-btn')||{}).textContent||'').trim()||'Build My Show')+'.'});
  if(el){
    el.style.outline='2px solid var(--n-amber, #ffb020)';
    el.addEventListener('input',()=>{ el.style.outline=''; },{once:true});
    /* 16kt-merge2: while the note is up it owns Enter; the cursor goes back to the name box once the note has gone, so Enter does not raise it again */
    const _back=()=>{ try{ el.focus(); }catch(e){} };
    const _ov=document.getElementById('dlg-overlay');
    if(_ov&&_ov.classList.contains('show')){ const _mo=new MutationObserver(()=>{ if(!_ov.classList.contains('show')){ _mo.disconnect(); setTimeout(_back,20); } }); _mo.observe(_ov,{attributes:true,attributeFilter:['class']}); }
    else setTimeout(_back,60);
  }
}

/* shell-toolbar click-through fixes */
/* S1  Cmd / Ctrl + N is the New button: it asks, clears the show, then opens Quick Setup. It used to open Quick Setup over
       the OPEN show, and Build My Show then added four more destinations and a second P01 to it. */
/* 16kt-sic-fix (1): the pencil drops the canvas pick before Edit Show Info opens, so nothing behind the window is armed */
function _lbQsDropPick(){
  var l=(typeof selLayer!=='undefined'&&selLayer)?selLayer:null;
  if(l){ selLayer=null; if(typeof updateLayerSelDOM==='function') updateLayerSelDOM(l.pid,l.sid,l.n,false); }
  /* 16kt-chip: nothing may LOOK picked behind the window. A ring can outlive its pick on a canvas that was not
     redrawn - Simple and Advanced each hold a copy, a closed Advanced keeps its last one - so clear every one. */
  document.querySelectorAll('.layer-chip.lsel').forEach(function(c){
    c.classList.remove('lsel');
    c.querySelectorAll('.lrh').forEach(function(h){ h.remove(); });
  });
  if(typeof sel!=='undefined'&&sel&&typeof doSelect==='function') doSelect(null,null);
  if(typeof hideMoveSymbol==='function') hideMoveSymbol();
  if(typeof _lsGhostEnd==='function') _lsGhostEnd();
  if(l&&typeof fsPresetId!=='undefined'&&fsPresetId&&typeof renderFullscreen==='function') renderFullscreen();   /* the Advanced page's panel showed the layer */
}
/* S3  Quick Setup opens at the top with the cursor in Show name, so Enter and Escape work without a click first (not on a phone: no keyboard pop-up) */
function _lbQsOpened(){
  var m=document.getElementById('qs-modal'); if(!m) return;
  m.scrollTop=0;
  setTimeout(function(){
    var f=document.getElementById('qs-show');
    if(f&&getComputedStyle(m).display!=='none'&&!document.querySelector('#dlg-overlay.show')){ try{ f.focus({preventScroll:true}); }catch(e){ try{ f.focus(); }catch(e2){} } }
  },60);
}
