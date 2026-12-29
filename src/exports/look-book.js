/* ═══ exports/look-book.js ═══ the Look Book (PDF) ═══ */
/* ── 16lr-bookprint (#28, Omar: "28. yes"): the Look Book always prints full size. Chrome measured a layer's corner tag inside a
   destination picture centred by a transform (left 50%, translate -50%) as if the transform were not there, on a preset page with a
   page after it, so the tag reached past the paper's edge and Chrome shrank EVERY page to fit (a real show 96 %, Town Hall 90 %). The
   book's canvas pictures place the destination picture by calc(50% - half its size) instead: the same place to the pixel (inside
   the box's border, as the transform put it), the same stacking (isolation), a turned destination keeps its turn. The canvas on
   screen is drawn as before. ── */
var _lbBookDraw=false;
/* 16li-fix (A2, Omar: "Brighter colour code"): in the dark book the crop / FX lines keep their red and the AOI line its amber, in brighter
   shades that read on the dark page (7.0 : 1 and 10.8 : 1 on #0a0e16); values and notes stay white; the light book is unchanged */
var _LBP_RED='#ff6b7a', _LBP_AMBER='#ffb347';

// 2026-06-16: SEND — email the Excel cue sheet, the Look Book and the show file in one action.
// One-click path = the OS Share sheet (navigator.share with files): Safari/iPhone
// -> pick Mail -> all three attached -> send. Browsers without file-share support
// fall back to downloading the three + opening a pre-filled email draft to attach them.
// send-check: the .avlb joined the browser path, so browser and desktop now hand over the same three files.
// (mailto cannot carry attachments — the Share sheet is the only one-click route.)
// Look Book goes as a self-contained .html now; the Electron build will upgrade it
// to a true PDF via webContents.printToPDF (hook: build a PDF File here instead).
// Where recipients get the app (also printed on the Look Book cover). Swap for
// Omar's own download page once it exists — this is app-side, so it updates
// without a new installer.
const _LB_DOWNLOAD_URL='https://www.aveducate.com/av-look-book';   // landing page (sign-up → /download), not GitHub
const _LB_DOWNLOAD_LABEL='aveducate.com/av-look-book';
/* ── the Look Book: its column in the Destination Breakdown ── */
function _bdBreakdownCol(s,i){
  return '<div class="bd-col"><div class="bd-dest">'+_esc(s.name)+'</div><div class="bd-slot">Backdrop</div>'
    +'<div class="bd-row"><span class="bd-l">BACKDROP</span> '+_esc(_bdLongTxt(s))+'</div><div class="bd-row" style="opacity:.6">No content (a backdrop takes no video)</div></div>';
}
function _rfLb(res,v){ const s=_rfNorm(v); return s?((res?' · ':'')+s):''; }   /* the Look Book: "1920x1080 · 59.94", only when set */
function _rfTd(v){ return _rfNorm(v)?' style="white-space:nowrap"':''; }   /* its cell stays on one line (the column widens); none: the cell as before */
function _rfLbW(list){ return (list||[]).some(function(v){ return !!_rfNorm(v); })?136:90; }   /* the Look Book's Resolution column: wider only when a row of the table has a rate */
function _cbResTxt(p,s){ const c=_cbFind(p,s.id); return (c&&c.role==='m')?' · combined '+c.g.rect.w+'×'+c.g.rect.h:''; }
function _cbBreakdownCol(p,s,c){
  const m=_esc(_cbName(p,c.g.master));
  return '<div class="bd-col"><div class="bd-dest">'+_esc(s.name)+'</div><div class="bd-slot">Destination '+String(_bdNo(s)).padStart(2,'0')+'</div>'
    +'<div class="bd-row"><span class="bd-l">BG</span> Blended with '+m+'</div><div class="bd-row" style="opacity:.6">One combined screen: '+m+'’s BG and layers</div></div>';
}
/* the Look Book's canvas picture (its HTML): decided on a hidden copy, the covered PX boxes stacked in the HTML itself (no script in the book) */
function _u2LbCanvas(html){
  if(typeof html!=='string'||html.indexOf('data-bz="')<0) return html;
  let host=null, hits=[];
  try{
    host=document.createElement('div');
    host.setAttribute('style','position:fixed;left:-40000px;top:0;visibility:hidden;pointer-events:none;font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:13px');   /* the Look Book's own type */
    host.innerHTML=html;
    document.documentElement.appendChild(host);   /* outside <body>: the editor's Blend Zones switch (body.adv-hide-blend) cannot hide it */
    hits=_u2Scan(host).filter(function(h){ return h.cov; }).map(function(h){ const d=h.zone.dataset; return {key:'data-pid="'+d.pid+'" data-asid="'+d.asid+'" data-bsid="'+d.bsid+'"', ax:h.ax, mk:h.mk}; });
  }catch(e){ hits=[]; }
  finally{ if(host&&host.parentNode) host.parentNode.removeChild(host); }
  hits.forEach(function(h){
    const i=html.indexOf(h.key); if(i<0) return;
    const c=_u2PxCss(h.ax,false), j=html.indexOf(c,i); if(j<0) return;
    const k=html.lastIndexOf('data-bz="',j); if(k<i) return;   /* this zone's PX box: its data-bz sits right before the style */
    html=html.slice(0,k)+'data-stk="1" '+html.slice(k,j)+_u2PxCss(h.ax,true,h.mk)+html.slice(j+c.length);
  });
  return html;
}
function _lbBookBoxes(fn){  _lbBookDraw=true; try{ return fn(); } finally { _lbBookDraw=false; } }
/* 16kt (owner decision 36): the wire sheets the LOOK BOOK prints, in page order. Advanced = every page that has
   something on it, each under the page tab's own name; Advanced with nothing drawn anywhere = the Simple drawing
   (one entry with no id and no name), which is also what Simple gives. Never an empty sheet. */
function _lbBookWireSheets(opts){
  const plain = [{ id: null, name: '' }];
  const prev = (typeof wireSettings === 'object' && wireSettings) ? wireSettings.wireView : 'simple';
  const want = (opts && opts.wireView === 'advanced') ? 'advanced'
    : ((opts && opts.wireView === 'simple') ? 'simple' : (prev === 'advanced' ? 'advanced' : 'simple'));
  if(want !== 'advanced') return plain;
  let used = [];
  try{
    if(typeof _wireAdvHelpers === 'function' && typeof _wireAdvPageUsed === 'function'){
      _wireAdvHelpers();
      used = (wireAdvanced._pages || []).filter(function(p){ return _wireAdvPageUsed(p.id); });
    }
  }catch(e){ used = []; }
  if(!used.length) return plain;   /* nothing drawn in Advanced: the Simple drawing, never "(Empty page)" */
  return used.map(function(p, i){ return { id: p.id, name: String(p.name || ('Page ' + (i + 1))) }; });
}
/* 16kt-fix (D4): the TITLE a wire sheet prints. A page left at its default name would print "PAGE 3" in the
   title block next to a frame label reading "Page 2" - the Wire tool's own export already swaps a default-looking
   name for "Signal Flow" (see _wireExportSheetList), so the Look Book uses the same test and the two agree. An
   empty name is the Simple drawing, which has always been "Full System". */
function _lbWireSheetTitle(name){
  const n = String(name == null ? '' : name).trim();
  if(!n) return 'Full System';
  return /^page\s*\d+$/i.test(n) ? 'Signal Flow' : n;
}

// ── Excel export (real .xlsx with styled summary table) ─────────────────────
// 16jz (Omar): what the exports say about a destination's BG. name = the BG content; detail = what it is (clip / image,
// native size, source crop, In → Out, loop, speed, level, fades, look); css / tag = for the look book's canvas visual.
function _bgExportInfo(pid,sid){
  const name=(typeof getBgName==='function')?(getBgName(pid,sid)||''):''; const out={name:name,detail:'',css:'',tag:''};
  if(!name) return out;
  const ct=(typeof findContent==='function')?findContent(name):null;
  const it=(typeof _fsMediaItem==='function')?_fsMediaItem(name):null;
  const parts=[];
  if(it&&it.media&&it.media.w){
    const lm=getLayerMedia(pid,sid,0); const mw=it.media.w, mh=it.media.h;
    parts.push((it.kind==='video'?'clip ':'image ')+mw+'\u00d7'+mh);
    const c=(typeof _fsCropRect==='function')?_fsCropRect(lm,mw,mh):null; if(c&&!c.full) parts.push('crop '+c.w+'\u00d7'+c.h+' @ '+c.x+','+c.y);
    parts.push('1:1');
    if(it.kind==='video'){
      const fps=_fsClipFps(it); const dur=it.media.dur||0;
      parts.push(_fsFmtTC(lm.in||0,fps)+' \u2192 '+_fsFmtTC(lm.out!=null?lm.out:dur,fps));
      if(lm.loop) parts.push('loop'); if(lm.speed!=null&&lm.speed!==100) parts.push(lm.speed===0?'still frame':('speed '+_fsSpeedLabel(lm.speed)+'x'));   /* 16kf */ if(lm.level!=null&&lm.level!==100) parts.push('level '+lm.level+'%');
      if(lm.fadeIn) parts.push('fade in '+lm.fadeIn+'s'); if(lm.fadeOut) parts.push('fade out '+lm.fadeOut+'s');
    }
    const look=[]; const sg=v=>(v>0?'+':'')+v; if(lm.hue) look.push('hue '+sg(lm.hue)); if(lm.sat) look.push('sat '+sg(lm.sat)); if(lm.bri) look.push('bri '+sg(lm.bri)); if(lm.con) look.push('con '+sg(lm.con)); if(lm.bw) look.push('B&W'); if(lm.neg) look.push('negative'); if(lm.sepia) look.push('sepia');
    if(look.length) parts.push(look.join(' '));
  } else if(ct&&ct.img) parts.push('image');
  out.detail=parts.join(' \u00b7 ');
  const img=(it&&it.img)||(ct&&ct.img)||''; const col=(ct&&ct.c)||'';
  out.css=(img&&img.length<400000)?('background:url('+img+') center/cover no-repeat;'):(col?('background:'+col+';'):'');
  out.tag='<div class="scr-bg">BG \u00b7 '+_esc(name)+'</div>';
  return out;
}

/* ══ 16li-print P2 (r16lq U3, Omar 2026-10-09, omar_05 / omar_06: "below that notes and there is some notes there i cant read need to be
   just white letters there not no two different colors thing happening they should happen in all the section since there all like that
   an unreadable") ══
   The DARK Look Book ("Dark · For Screen") printed some values in the colour made for the white page, never given a dark one, so they
   read dark on the dark page: the preset NOTES text (#0a1322, 1.1 : 1), the Destination Breakdown's BG detail line (#4a5670, 2.6 : 1),
   its crop / FX lines (#a04050, 3.1 : 1) and its AOI line (#a06010), and the Contents page's heading (#0a1322, 1.0 : 1). _lbpInk(opts)
   gives those values plain white in the dark book, the Contents heading the dark book's heading colour (#d6dde6, as every other page
   title); an inline colour, no stylesheet rule. The labels keep their colours (NOTES cyan, BG / L1 grey, the destination orange). The
   light book is exactly as before: every value there is dark on white. ══ */
/* 16mh-aoixy (Omar 2026-12-29, "the look book should include the X and Y when it does move"): the words after an AOI's size in
   every Look Book line: " · X 423 Y 145" once the AOI sits off its destination's top-left corner, nothing at 0,0. */
function _aoiXY(aoi){ const x=parseInt(aoi&&aoi.x,10)||0, y=parseInt(aoi&&aoi.y,10)||0; return (x||y)?(' \u00b7 X '+x+' Y '+y):''; }
function _lbpInk(o, col){ return (o && o.theme === 'dark') ? ' style="color:' + (col || '#fff') + '"' : ''; }

// 2026-06-15: pull the canvas CSS straight from the running app's stylesheet
// so the PDF Canvas Visual is styled identically to the on-screen program
// canvas and can never drift. :root carries the CSS vars the classes use.
function _pdfExtractCanvasCss(){
  var want=['screens-visual','screen-box','screen-inner','screen-lbl','screen-res','layer-chip','chip-inner','chip-res','dsm-box','dsm-visual','aoi','bg-hide','blend','overlap','dead-'];
  var out=[];
  for(var si=0; si<document.styleSheets.length; si++){
    var rules; try{ rules=document.styleSheets[si].cssRules; }catch(e){ continue; }
    if(!rules) continue;
    for(var ri=0; ri<rules.length; ri++){
      var r=rules[ri]; if(!r||!r.selectorText) continue;
      var sel2=r.selectorText, hit=(sel2.indexOf(':root')>=0);
      if(!hit){ for(var k=0;k<want.length;k++){ if(sel2.indexOf(want[k])>=0){ hit=true; break; } } }
      if(hit) out.push(r.cssText);
    }
  }
  return out.join('');
}
// Print-side cleanup for the Advanced overlays (blend / dead space): the live
// canvas helpers emit EDITOR chrome — <input> px/ft fields, a % chip that
// overprints the destination res label at print scale, and interaction
// handlers that don't exist in the print document. A look book page must
// carry the VALUES, not the editors.
function _pdfStaticizeAdv(html){
  if(!html) return html;
  // live number editors -> static printed values
  html = html.replace(/<input[^>]*?value="([^"]*)"[^>]*>/g, '<span class="pp-val">$1</span>');
  // the bottom % chip lands on the res label at print scale — drop it
  html = html.replace(/<div class="blend-label" style="bottom:2px[^"]*"[^>]*>[\s\S]*?<\/div>/g, '');
  /* the large-gap warning mark is editor chrome too */
  html = html.replace(/<span class="gap-warn"[^>]*>[^<]*<\/span>/g, '');
  // dead interaction handlers (their functions don't exist in the print doc)
  html = html.replace(/ on(?:click|dblclick|mousedown|focus|change)="[^"]*"/g, '');
  return html;
}
function exportPDF(_returnHtml){ return _lbUNLookAt(function(){ return _exportPDF0(_returnHtml); }); }   /* 16lr-exportundo */
function _exportPDF0(_returnHtml){
  const show = showInfo('name') || 'Untitled Show';
  if(!presets.length){
    showAlert({variant:'warning', title:'Nothing to export', message:'Add some presets first.'});
    return;
  }
  // 2026-06-15: clear live selection so the reused canvas render shows no
  // edit highlights/handles; restored right before the doc opens.
  const _pdfSelSave=(typeof sel!=='undefined')?sel:null, _pdfSelLSave=(typeof selLayer!=='undefined')?selLayer:null, _pdfSelDSave=(typeof selDSM!=='undefined')?selDSM:null;
  sel=null; selLayer=null; selDSM=null;
  const cvW = showInfo('w') || '0';
  const cvH = showInfo('h') || '0';
  const activeDSMs = dsms.filter(d => presets.some(p => getDSMOn(p.id, d.id)));
  const dateStr = new Date().toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'});
  // Phase B: read user's choices from the export modal. If exportPDF is
  // called directly (no modal flow), fall back to "all sections" defaults.
  const opts = window._pdfOpts || {
    includeCover:true, includeTOC:true, includeSources:true,
    includeDests:true, includePresets:true, includeSummary:true,
    showAOI:false, showCrop:false, showBlend:false, showDead:false,
    theme:'light', version:'V1'
  };
  // Compute totalPages dynamically based on what's actually included.
  let totalPages = 0;
  if(opts.includeCover)   totalPages++;
  if(opts.includeTOC)     totalPages++;
  if(opts.includeSources) totalPages++;
  if(opts.includeDests)   totalPages++;
  if(opts.includePresets) totalPages += presets.length;
  if(opts.includeSummary) totalPages++;
  const _lbWireBook = opts.showWire ? _lbBookWireSheets(opts) : [{ id: null, name: '' }];   /* 16kt: one book page per drawn Advanced wire page */
  if(opts.showWire) totalPages += _lbWireBook.length;
  // Page-number tracker — counters get computed in section build
  // order (Cover → TOC → Sources → Dests → Presets → Summary) so each
  // section's page label is accurate regardless of which are toggled.
  let _pgN = 0;
  // We pre-allocate the TOC's page slot here (right after cover) by
  // bumping the counter when both cover and TOC are included — that
  // way Sources/Dests/Presets/Summary get the correct subsequent nums.
  const _nextPage = () => ++_pgN;

  // Default verbiage (editable on the exported HTML before printing)
  const verbiage = 'This look book provides a visual reference for every preset, screen configuration, and output mapping used in this production. Each preset page shows the canvas layout plus a screen-by-screen content breakdown. The final page summarises every preset in one table for at-a-glance reference during the show.';

  // ── Cover page ────────────────────────────────────────────────────────────
  const coverPageNum = opts.includeCover ? _nextPage() : 0;
  // TOC takes the next page slot if included.
  if(opts.includeTOC) _nextPage();
  const coverHtml = opts.includeCover ? `
    <div class="page cover" id="pdf-cover">
      <div class="brand">AV Look Book</div>
      <h1>${_esc(show.toUpperCase())}</h1>
      <div class="subtitle">Show Caller Reference</div>
      <div class="meta-grid">
        <div class="meta-cell"><div class="label">Canvas</div><div class="value">${cvW} × ${cvH}</div></div>
        <div class="meta-cell"><div class="label">Presets</div><div class="value">${presets.length}</div></div>
        <div class="meta-cell"><div class="label">Destinations</div><div class="value">${_bdNoBd(screens).length}</div></div>
        <div class="meta-cell"><div class="label">DSM / AUX</div><div class="value">${activeDSMs.length}</div></div>
        <div class="meta-cell"><div class="label">Version</div><div class="value">${_esc(opts.version||'V1')}</div></div>
      </div>
      <div class="verbiage" contenteditable="true">
        <div class="editable-note">▌ Project notes <span class="hint">— click to edit before printing</span></div>
        ${_esc(verbiage)}
      </div>
      <div class="footer">
        <span>Generated ${dateStr}</span>
        <span>Page <span data-pn>${coverPageNum}</span> of <span data-pt>${totalPages}</span></span>
        <span>Made with AV Look Book \u00b7 free at <a href="${_LB_DOWNLOAD_URL}" style="color:inherit;text-decoration:none">${_LB_DOWNLOAD_LABEL}</a></span>
      </div>
    </div>` : '';

  // ── I/O Reference: Sources page ───────────────────────────────────────────
  // Same data path as _sysExportIOExcel — discover + meta; a source prints its own note (decision 30).
  // Slot column reads "Source N" (full name, matches Excel convention).
  const sourceNames = ((typeof _sysDiscoverSources === 'function') ? _sysDiscoverSources() : []).filter(function(nm){ return !_srcIoOff(nm); });   /* 16me-ioprints (Omar 2026-12-22, "Source and Destination always show up on the print out"): every source the I/O Patch shows prints, used by a preset or not; only one taken off the I/O Patch in the delete window stays out (16lo-delwin). Until 16me an I/O-only source no preset used was left off (the June rule, kept on 2026-10-17). */
  const sourceRowsHtml = sourceNames.length === 0
    ? '<tr><td colspan="6" class="io-empty">No sources yet — add sources on the I/O Patch, or layers, BG names or AUX content.</td></tr>'
    : sourceNames.map((nm, i) => {
        const meta = (typeof _sysGetSourceMeta === 'function') ? _sysGetSourceMeta(nm) : {};
        const _mr = (typeof _sysMachineRaw==='function') ? _sysMachineRaw(meta) : '';
        const displayType = _ioBkTypeText(nm, (_mr==='Custom') ? (meta.customType||'') : _mr);   /* 16kk: Backup of <primary> */
        let notes = meta.notes || '';
        /* source-notes (decision 30): the source's own note; the old rule printed the first BG destination's */
        return `<tr>
          <td class="slot-src">Source ${_lbnSrcNo(nm)}</td>
          <td>${_esc(meta.connectorType || '')}</td>
          <td class="io-name-cell">${_esc(nm)}</td>
          <td>${_esc(displayType)}</td>
          <td${_rfTd(meta.refresh)}>${_esc(meta.resolution || '')}${_esc(_rfLb(meta.resolution, meta.refresh))}</td>
          <td class="io-notes-cell">${_esc(notes)}</td>
        </tr>`;
      }).join('');

  const sourcesPageNum = opts.includeSources ? _nextPage() : 0;
  // 2026-06-15: emitted as a .io-doc so the print-window paginator
  // (_lbPaginateIO) row-splits it past ~22 rows, repeating the I/O header
  // AND the table header on every page so mixed-up printouts stay readable.
  const ioSourcesHtml = opts.includeSources ? `
    <div class="io-doc" data-title="Sources" data-meta="${sourceNames.length} input${sourceNames.length===1?'':'s'} discovered" data-note="<strong>Sources are inputs</strong> — the feeds coming into the system (playback machines, cameras, graphics, etc.)." data-foot="I/O Reference · Sources" data-show="${_esc(show)}" data-date="${_esc(dateStr)}">
      <table class="io-table">
        <thead><tr>
          <th style="width:96px">Slot</th>
          <th style="width:96px">Connector</th>
          <th>Source Name</th>
          <th style="width:120px">Type</th>
          <th style="width:${_rfLbW(sourceNames.map(function(nm){ return (_sysGetSourceMeta(nm)||{}).refresh; }))}px">Resolution</th>
          <th style="width:210px">Notes</th>
        </tr></thead>
        <tbody>${sourceRowsHtml}</tbody>
      </table>
    </div>` : '';

  // ── I/O Reference: Destinations page ──────────────────────────────────────
  // Single table, slot column colour-coded by destination class:
  //   orange = Destination, amber = AUX/DSM, amber = Multiviewer.
  const destRowsArr = [];
  if (Array.isArray(screens)) {
    _lbnSortOut('dst', screens).forEach((s, i) => {   /* 16kx-r3 (K): numbered without the backdrops (Omar: "no number count drops by one"), one number per destination in the whole show. 16lc-vpcards-fix (E2): number order */
      if(_bdIs(s)) return;   /* 16kx-backdrop: not in the I/O Patch */
      if(_outIoOff(s)) return;   /* 16lo-delwin */
      destRowsArr.push(`<tr>
        <td class="slot-dst">Destination ${_bdNo(s)}</td>
        <td>${_esc(s.connectorType || '')}</td>
        <td class="io-name-cell">${_esc(s.name || '')}</td>
        <td>${_esc(_sysDeviceRaw(s)==='Custom'?(s.customType||''):_sysDeviceRaw(s))}</td>
        <td${_rfTd(s.refresh)}>${(s.w && s.h) ? (s.w + '×' + s.h) : ''}${_esc(_rfLb(s.w && s.h, s.refresh))}${_ledOf(s) ? ' \u00b7 ' + _esc(_ledWords(_ledOf(s))) : ''}</td>
        <td class="io-notes-cell">${_esc(s.notes || '')}</td>
      </tr>`);
    });
  }
  if (typeof dsms !== 'undefined' && Array.isArray(dsms)) {
    _lbnSortOut('aux', dsms.filter(Boolean)).forEach((d, i) => {   /* 16lc-vpcards-fix (E2) */
      if(_outIoOff(d)) return;   /* 16lo-delwin */
      const dType = (typeof _sysDeviceRaw==='function') ? (_sysDeviceRaw(d)==='Custom'?(d.customType||''):_sysDeviceRaw(d)) : '';
      destRowsArr.push(`<tr>
        <td class="slot-aux">AUX ${_lbnOutNo('aux',d)}</td>
        <td>${_esc(d.connectorType || '')}</td>
        <td class="io-name-cell">${_esc(d.name || '')}</td>
        <td>${_esc(dType)}</td>
        <td${_rfTd(d.refresh)}>${(d.w && d.h) ? (d.w + '×' + d.h) : ''}${_esc(_rfLb(d.w && d.h, d.refresh))}</td>
        <td class="io-notes-cell">${_esc(d.notes || '')}</td>
      </tr>`);
    });
  }
  /* 16me-ioprints (Omar 2026-12-22): the I/O-only AUX and destinations (made on the I/O Patch or in Wire, no preset uses them) print after the
     AUX rows, as the I/O Excel lists them (16lp-wirecards); until 16me the Look Book left every I/O-only item out */
  _lbhcIoOuts(true).forEach((d, i) => {
    const _iod = (typeof _sysDeviceRaw==='function') ? _sysDeviceRaw(d) : '';
    destRowsArr.push(`<tr>
      <td class="slot-aux">I/O AUX ${i+1}</td>
      <td>${_esc(d.connectorType || '')}</td>
      <td class="io-name-cell">${_esc(d.name || '')}</td>
      <td>${_esc(_iod==='Custom'?(d.customType||''):_iod)}</td>
      <td${_rfTd(d.refresh)}>${(d.w && d.h) ? (d.w + '\u00d7' + d.h) : ''}${_esc(_rfLb(d.w && d.h, d.refresh))}</td>
      <td class="io-notes-cell">${_esc(d.notes || '')}</td>
    </tr>`);
  });
  _lbhcIoOuts(false).forEach((d, i) => {
    const _iod = (typeof _sysDeviceRaw==='function') ? _sysDeviceRaw(d) : '';
    destRowsArr.push(`<tr>
      <td class="slot-dst">I/O Dest ${i+1}</td>
      <td>${_esc(d.connectorType || '')}</td>
      <td class="io-name-cell">${_esc(d.name || '')}</td>
      <td>${_esc(_iod==='Custom'?(d.customType||''):_iod)}</td>
      <td${_rfTd(d.refresh)}>${(d.w && d.h) ? (d.w + '\u00d7' + d.h) : ''}${_esc(_rfLb(d.w && d.h, d.refresh))}</td>
      <td class="io-notes-cell">${_esc(d.notes || '')}</td>
    </tr>`);
  });
  if (typeof multiviewers !== 'undefined' && Array.isArray(multiviewers)) {
    multiviewers.forEach((m, i) => {
      destRowsArr.push(`<tr>
        <td class="slot-mv">Multiviewer ${i+1}</td>
        <td>${_esc(m.connectorType || 'MV')}</td>
        <td class="io-name-cell">${_esc(m.name || '')}</td>
        <td>${_esc(_sysDeviceRaw(m)==='Custom'?(m.customType||''):_sysDeviceRaw(m))}</td>
        <td${_rfTd(m.refresh)}>${_esc(m.resolution || '')}${_esc(_rfLb(m.resolution, m.refresh))}</td>
        <td class="io-notes-cell">${_esc(m.notes || '')}</td>
      </tr>`);
    });
  }
  const destBody = destRowsArr.length
    ? destRowsArr.join('')
    : '<tr><td colspan="6" class="io-empty">No destinations yet.</td></tr>';
  const destCounts = {
    screens: (Array.isArray(screens) ? _bdNoBd(screens).length : 0) + _lbhcIoOuts(false).length,   /* 16me-ioprints: with the I/O-only ones */
    aux: ((typeof dsms !== 'undefined' && Array.isArray(dsms)) ? dsms.length : 0) + _lbhcIoOuts(true).length,
    mv: (typeof multiviewers !== 'undefined' && Array.isArray(multiviewers)) ? multiviewers.length : 0,
  };
  const destTotal = destCounts.screens + destCounts.aux + destCounts.mv;

  const destsPageNum = opts.includeDests ? _nextPage() : 0;
  const ioDestinationsHtml = opts.includeDests ? `
    <div class="io-doc" data-title="Destinations" data-meta="${destTotal} output${destTotal===1?'':'s'} · ${destCounts.screens} screen${destCounts.screens===1?'':'s'} · ${destCounts.aux} AUX · ${destCounts.mv} multiviewer${destCounts.mv===1?'':'s'}" data-note="<strong>Destinations are outputs</strong> — where the signal is sent (LED walls, projectors, monitors, AUX/DSM feeds)." data-foot="I/O Reference · Destinations" data-show="${_esc(show)}" data-date="${_esc(dateStr)}">
      <table class="io-table">
        <thead><tr>
          <th style="width:116px">Slot</th>
          <th style="width:96px">Connector</th>
          <th>Destination Name</th>
          <th style="width:120px">Type</th>
          <th style="width:${_rfLbW([].concat(_bdNoBd(Array.isArray(screens)?screens:[]), (typeof dsms!=='undefined'&&Array.isArray(dsms))?dsms:[], (typeof multiviewers!=='undefined'&&Array.isArray(multiviewers))?multiviewers:[]).map(function(o){ return o&&o.refresh; }))}px">Resolution</th>
          <th style="width:210px">Notes</th>
        </tr></thead>
        <tbody>${destBody}</tbody>
      </table>
    </div>` : '';

  // ── Per-preset pages ──────────────────────────────────────────────────────
  const presetsHtml = opts.includePresets ? presets.map((p, idx) => {
    const pageNum = _nextPage(); // dynamic — accounts for any earlier sections being toggled off
    // Canvas visual — each screen flex-grows by its native pixel width, keeps aspect ratio
    const screensHtml = screens.map(s => {
      const lnums = getLayerNums(p.id).filter(n => getL(p.id, s.id, n));
      const aoi = getAOI(p.id, s.id);
      const chips = lnums.map(n => {
        const v = getL(p.id, s.id, n);
        const ct = findContent(v);
        const lsz = getLayerSize(p.id, s.id, n) || {wf:0.5, hf:0.5, xf:0.25, yf:0.25};
        const wf = lsz.wf, hf = lsz.hf;
        const xf = lsz.xf !== undefined ? lsz.xf : (1 - wf) / 2;
        const yf = lsz.yf !== undefined ? lsz.yf : (1 - hf) / 2;
        const left = (xf * 100).toFixed(2);
        const top  = (yf * 100).toFixed(2);
        const wPct = (wf * 100).toFixed(2);
        const hPct = (hf * 100).toFixed(2);
        const bg = ct ? ct.c : '#666';
        const _cr = getCrop(p.id, s.id, n) || {};
        const _clip = (_cr.t||_cr.b||_cr.l||_cr.r)
          ? `clip-path:inset(${(_cr.t||0).toFixed(2)}% ${(_cr.r||0).toFixed(2)}% ${(_cr.b||0).toFixed(2)}% ${(_cr.l||0).toFixed(2)}%);` : '';
        return `<div class="layer-box" style="left:${left}%;top:${top}%;width:${wPct}%;height:${hPct}%;background:${bg};z-index:${n};${_clip}"><span class="layer-label">${_esc(v)}</span></div>`;
      }).join('');
      const aoiInner = (aoi && opts.showAOI) ? (()=>{
        const sw = parseInt(s.w)||1, sh = parseInt(s.h)||1;
        const xPct = (aoi.x/sw)*100, yPct = (aoi.y/sh)*100;
        const wPct = (aoi.w/sw)*100, hPct = (aoi.h/sh)*100;
        return `<div class="aoi-marker" style="left:${xPct.toFixed(1)}%;top:${yPct.toFixed(1)}%;width:${wPct.toFixed(1)}%;height:${hPct.toFixed(1)}%"><span class="aoi-label">AOI ${aoi.w}×${aoi.h}</span></div>`;
      })() : '';
      // 2026-05-22: rotation support. If the destination is rotated 90/270
      // on the canvas, swap effective W/H so the .scr container takes the
      // correct (portrait vs landscape) bounding box, then wrap the inner
      // content in a translate(-50%,-50%) rotate() transform — mirrors how
      // _rcScreenBox handles rotation in the live canvas render.
      const mainRot = (typeof getRotation === 'function') ? getRotation(p.id, s.id) : 0;
      const isRotated = Math.abs(mainRot) % 180 !== 0;
      const dispW = isRotated ? parseInt(s.h) : parseInt(s.w);
      const dispH = isRotated ? parseInt(s.w) : parseInt(s.h);
      const innerWPct = (parseInt(s.w) / dispW) * 100;
      const innerHPct = (parseInt(s.h) / dispH) * 100;
      const rotTransform = mainRot ? ` rotate(${mainRot}deg)` : '';
      return `<div class="scr${aoi?' aoi':''}" style="aspect-ratio:${dispW}/${dispH};flex:${dispW} 1 0;position:relative;overflow:hidden">
        <div class="scr-inner" style="position:absolute;left:50%;top:50%;width:${innerWPct.toFixed(2)}%;height:${innerHPct.toFixed(2)}%;transform:translate(-50%,-50%)${rotTransform};transform-origin:center center">
          <div class="scr-label">${_esc(s.name)}${mainRot ? ` <span class="scr-rot">${mainRot}°</span>` : ''}</div>
          <div class="scr-chips">${chips}</div>
          ${aoiInner}
          <div class="scr-res">${s.w}×${s.h}</div>
        </div>
      </div>`;
    }).join('');

    // Breakdown table — one row per screen. Phase A: AOI is now its
    // own line (more prominent) and each layer with a non-zero Crop
    // gets a Crop sub-line (T/B/L/R %).
    const breakdownRows = screens.map(s => {
      const lnums = getLayerNums(p.id).filter(n => getL(p.id, s.id, n));
      const bg = _bgPrintName(p, s);   /* 16lh-bgtxt: what the app shows (Image / Color #rrggbb for a BG without a name); this list is built but not printed today */
      const aoi = getAOI(p.id, s.id);
      const _bgR = _bgExportInfo(p.id, s.id);   // 16jz
      const lines = [`<div class="layer-line"><span class="bd-l">BG</span> \u00b7 ${_esc(bg||'\u2014')}</div>`];
      if(_bgR.detail) lines.push('<div class="crop-line">\u25a3 '+_esc(_bgR.detail)+'</div>');
      lnums.forEach(n => {
        const v = getL(p.id, s.id, n);
        const lsz = getLayerSize(p.id, s.id, n);
        const ln = (lsz && lsz.name) ? ' "' + _esc(lsz.name) + '"' : '';
        lines.push(`<div class="layer-line">L${n} · ${_esc(v)}${ln}</div>`);
        const cr = (opts.showCrop && typeof getCrop === 'function') ? getCrop(p.id, s.id, n) : null;
        if(cr && (cr.t||cr.b||cr.l||cr.r)){
          // 2026-05-22: percentages are now floating-point (since crop
          // input is pixels and gets converted). Convert back to pixels
          // for display using the layer's source dimensions, then round
          // to integers so no more "18.51851851851852%" gibberish.
          const _lsz = (typeof getLayerSize === 'function') ? (getLayerSize(p.id, s.id, n) || {wf:0.5, hf:0.5}) : {wf:0.5, hf:0.5};
          const _layerW = Math.round(parseInt(s.w) * _lsz.wf);
          const _layerH = Math.round(parseInt(s.h) * _lsz.hf);
          const _tPx = Math.round((cr.t||0) * _layerH / 100);
          const _bPx = Math.round((cr.b||0) * _layerH / 100);
          const _lPx = Math.round((cr.l||0) * _layerW / 100);
          const _rPx = Math.round((cr.r||0) * _layerW / 100);
          const parts = [];
          if(_tPx) parts.push('T '+_tPx+'px');
          if(_bPx) parts.push('B '+_bPx+'px');
          if(_lPx) parts.push('L '+_lPx+'px');
          if(_rPx) parts.push('R '+_rPx+'px');
          const _visA = _layerVisibleSize(p.id, s.id, n, parseInt(s.w), parseInt(s.h), _lsz.wf, _lsz.hf);
          if(parts.length) lines.push('<div class="crop-line">⌐ Crop · '+parts.join(' · ')+' → '+_visA.w+'×'+_visA.h+'</div>');
        }
        if(opts.showCrop){ const _fxA=_lfxSummary(p.id,s.id,n); if(_fxA) lines.push('<div class="crop-line">\u25d0 '+_esc(_fxA)+'</div>'); }
      });
      if(aoi && opts.showAOI){
        lines.push(`<div class="aoi-line">▢ AOI ${aoi.w}×${aoi.h}${_aoiXY(aoi)}</div>`);
      }
      return `<tr><td class="scr-cell"><div class="scr-name">${_esc(s.name)}</div></td><td>${lines.join('')}</td></tr>`;
    }).join('');

    // 2026-06-15: Destination Breakdown as SWITCHER COLUMNS — one column
    // per destination in canvas order, so each column lines up under its
    // destination on the Canvas Visual (PGM/PVW/AUX-style alignment). The
    // column height is the TALLEST destination's layer list (not the sum),
    // which is what stops the old single-column layout from overflowing.
    const breakdownColsHtml = screens.map((s, i) => {
      if(_bdIs(s)) return _bdBreakdownCol(s,i);   /* 16kx-backdrop: a backdrop, no content */
      { const _cbL=_cbFind(p,s.id); if(_cbL&&_cbL.role==='s') return _cbBreakdownCol(p,s,_cbL); }   /* 16lg-blend (R8): as the app's table */
      const lnums = getLayerNums(p.id).filter(n => getL(p.id, s.id, n));
      const bg = _bgPrintName(p, s);   /* 16lh-bgtxt: the BG line prints what the app shows (Image / Color #rrggbb for a BG without a name) */
      const _bgC = _bgExportInfo(p.id, s.id);   // 16jz
      const aoi = getAOI(p.id, s.id);
      let rows = '';
      lnums.forEach(n => {
        const v = getL(p.id, s.id, n);
        const lszN = (typeof getLayerSize === 'function') ? getLayerSize(p.id, s.id, n) : null;
        const ln = (lszN && lszN.name) ? ' "' + _esc(lszN.name) + '"' : '';
        rows += `<div class="bd-row"><span class="bd-l">L${n}</span> ${_esc(v)}${ln}</div>`;
        const cr = (opts.showCrop && typeof getCrop === 'function') ? getCrop(p.id, s.id, n) : null;
        if(cr && (cr.t||cr.b||cr.l||cr.r)){
          const _lsz = (lszN) ? lszN : {wf:0.5, hf:0.5};
          const _lw = Math.round(parseInt(s.w) * (_lsz.wf||0.5));
          const _lh = Math.round(parseInt(s.h) * (_lsz.hf||0.5));
          const parts = [];
          if(cr.t) parts.push('T '+Math.round((cr.t||0)*_lh/100)+'px');
          if(cr.b) parts.push('B '+Math.round((cr.b||0)*_lh/100)+'px');
          if(cr.l) parts.push('L '+Math.round((cr.l||0)*_lw/100)+'px');
          if(cr.r) parts.push('R '+Math.round((cr.r||0)*_lw/100)+'px');
          const _visB = _layerVisibleSize(p.id, s.id, n, parseInt(s.w), parseInt(s.h), (_lsz.wf||0.5), (_lsz.hf||0.5));
          if(parts.length) rows += '<div class="bd-crop"'+_lbpInk(opts,_LBP_RED)+'>\u2310 '+parts.join(' \u00b7 ')+' \u2192 '+_visB.w+'\u00d7'+_visB.h+'</div>';
        }
        if(opts.showCrop){ const _fxB=_lfxSummary(p.id,s.id,n); if(_fxB) rows += '<div class="bd-crop"'+_lbpInk(opts,_LBP_RED)+'>\u25d0 '+_esc(_fxB)+'</div>'; }
      });
      if(aoi && opts.showAOI) rows += `<div class="bd-aoi"${_lbpInk(opts,_LBP_AMBER)}>\u25a2 AOI ${aoi.w}\u00d7${aoi.h}${_aoiXY(aoi)}</div>`;
      const dLabel = 'Destination ' + String(_bdNo(s)).padStart(2,'0');   /* 16kx-r3 (K) */
      return `<div class="bd-col">
        <div class="bd-dest">${_esc(s.name)}</div>
        <div class="bd-slot">${_esc(dLabel+_cbResTxt(p,s))}</div>
        <div class="bd-row"><span class="bd-l">BG</span> ${_esc(bg||'\u2014')}</div>${_bgC.detail ? '<div class="bd-crop bd-bgd"'+_lbpInk(opts)+'>\u25a3 '+_esc(_bgC.detail)+'</div>' : ''}
        ${rows}
      </div>`;
    }).join('');

    // 2026-06-02: Blend Zones + Dead Space summary blocks. Each loops
    // through destination pairs using the same math as the live canvas
    // helpers (_rcOverlapVis / _rcDeadVis). Only render if opted in AND
    // there's at least one pair to show.
    const pos = p.positions || {};
    const blendZones = [];
    const deadSpaces = [];
    // 2026-06-02: also compute blend GROUPS (connected components of
    // overlapping destinations) so the PDF can report the ultra-wide
    // total resolution for each group, matching the live canvas chip.
    const _bgParent = Array.from({length:screens.length}, (_, i) => i);
    function _bgFind(i){ while(_bgParent[i] !== i){ _bgParent[i] = _bgParent[_bgParent[i]]; i = _bgParent[i]; } return i; }
    function _bgUnion(i, j){ const ri = _bgFind(i), rj = _bgFind(j); if(ri !== rj) _bgParent[ri] = rj; }
    for(let i = 0; i < screens.length; i++){
      for(let j = i + 1; j < screens.length; j++){
        const sa = screens[i], sb = screens[j];
        const pa = pos[sa.id] || {x:0,y:0};
        const pb = pos[sb.id] || {x:0,y:0};
        const ea = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sa, p.id) : {w:parseInt(sa.w), h:parseInt(sa.h)};
        const eb = (typeof getEffectiveDims === 'function') ? getEffectiveDims(sb, p.id) : {w:parseInt(sb.w), h:parseInt(sb.h)};
        // Blend: overlap rectangle
        const ix1 = Math.max(pa.x, pb.x), iy1 = Math.max(pa.y, pb.y);
        const ix2 = Math.min(pa.x + ea.w, pb.x + eb.w);
        const iy2 = Math.min(pa.y + ea.h, pb.y + eb.h);
        if(ix2 > ix1 && iy2 > iy1){
          const ovW = ix2 - ix1, ovH = iy2 - iy1;
          const _bzAx = _blendAxisOf(pa, pb, ea, eb), _bzPx = _bzAx === 'y' ? ovH : ovW;   /* 16li-print P1 (Omar 2026-10-09: "it only needs to say 600 pixel over lap (31%) no 1080"): the overlap ALONG the blend, width side by side, height top / bottom, as the canvas' red % marker (_blendAxisOf); side by side exactly as before */
          const pct = Math.round(_bzPx / (_bzAx === 'y' ? Math.min(ea.h, eb.h) : Math.min(ea.w, eb.w)) * 100);
          blendZones.push({a: sa.name, b: sb.name, w: ovW, h: ovH, px: _bzPx, pct});
          _bgUnion(i, j);
        }
        // Dead: horizontal gap. Matches live canvas _rcDeadVis (line 3559):
        //   1. require vertical overlap (sY2 > sY1) — diagonal pairs aren't horizontal dead space
        //   2. skip if another destination sits inside the gap rectangle
        const hAB = pa.x + ea.w < pb.x, hBA = pb.x + eb.w < pa.x;
        if(hAB || hBA){
          const left = hAB ? sa : sb, right = hAB ? sb : sa;
          const lp = hAB ? pa : pb, rp = hAB ? pb : pa;
          const lw = hAB ? ea.w : eb.w, lh = hAB ? ea.h : eb.h, rh = hAB ? eb.h : ea.h;
          const gap = rp.x - (lp.x + lw);
          const sY1 = Math.max(lp.y, rp.y), sY2 = Math.min(lp.y + lh, rp.y + rh);
          const occluded = screens.some((so, k) => {
            if(k === i || k === j) return false;
            const po = pos[so.id] || {x:0, y:0};
            const eo = (typeof getEffectiveDims === 'function') ? getEffectiveDims(so, p.id) : {w:parseInt(so.w), h:parseInt(so.h)};
            return po.x + eo.w > lp.x + lw && po.x < rp.x && po.y + eo.h > sY1 && po.y < sY2;
          });
          if(gap > 0 && sY2 > sY1 && !occluded){
            deadSpaces.push({a: left.name, b: right.name, dir: 'H', px: gap});
          }
        }
        // Dead: vertical gap. Same rules, rotated 90°.
        const vAB = pa.y + ea.h < pb.y, vBA = pb.y + eb.h < pa.y;
        if(vAB || vBA){
          const top = vAB ? sa : sb, bot = vAB ? sb : sa;
          const tp = vAB ? pa : pb, bp = vAB ? pb : pa;
          const tw = vAB ? ea.w : eb.w, th = vAB ? ea.h : eb.h, bww = vAB ? eb.w : ea.w;
          const gap = bp.y - (tp.y + th);
          const sX1 = Math.max(tp.x, bp.x), sX2 = Math.min(tp.x + tw, bp.x + bww);
          const occluded = screens.some((so, k) => {
            if(k === i || k === j) return false;
            const po = pos[so.id] || {x:0, y:0};
            const eo = (typeof getEffectiveDims === 'function') ? getEffectiveDims(so, p.id) : {w:parseInt(so.w), h:parseInt(so.h)};
            return po.y + eo.h > tp.y + th && po.y < bp.y && po.x + eo.w > sX1 && po.x < sX2;
          });
          if(gap > 0 && sX2 > sX1 && !occluded){
            deadSpaces.push({a: top.name, b: bot.name, dir: 'V', px: gap});
          }
        }
      }
    }
    // Materialize blend groups: collect screen indices by root, then
    // compute bounding box per group with ≥2 members.
    const _bgBuckets = {};
    for(let i = 0; i < screens.length; i++){
      const r = _bgFind(i);
      (_bgBuckets[r] = _bgBuckets[r] || []).push(i);
    }
    const blendGroups = [];
    for(const r in _bgBuckets){
      const idx = _bgBuckets[r];
      if(idx.length < 2) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const names = [];
      for(const i of idx){
        const s = screens[i];
        const ps = pos[s.id] || {x:0,y:0};
        const e = (typeof getEffectiveDims === 'function') ? getEffectiveDims(s, p.id) : {w:parseInt(s.w), h:parseInt(s.h)};
        if(ps.x < minX) minX = ps.x;
        if(ps.y < minY) minY = ps.y;
        if(ps.x + e.w > maxX) maxX = ps.x + e.w;
        if(ps.y + e.h > maxY) maxY = ps.y + e.h;
        names.push(s.name);
      }
      blendGroups.push({
        count: idx.length,
        names: names,
        totW: maxX - minX,
        totH: maxY - minY,
      });
    }

    const _ppi = (typeof _PPI !== 'undefined') ? _PPI : 16;
    const _pxToFtLocal = px => (px / (_ppi * 12)).toFixed(2);

    const blendGroupRows = blendGroups.length ? `
      <div class="adv-summary-title" style="margin-top:0">▌ Blend Groups · Ultra-Wide Totals (${blendGroups.length})</div>
      <div class="adv-summary-list" style="margin-bottom:8px">
        ${blendGroups.map(g =>
          `<div class="adv-summary-row"><span class="adv-pair">${g.names.map(_esc).join(' <span class="adv-arrow">+</span> ')}</span><span class="adv-val">${g.totW} × ${g.totH}</span></div>`
        ).join('')}
      </div>` : '';

    const blendZoneRows = blendZones.length ? `
      <div class="adv-summary-title">▌ Blend Zones (${blendZones.length})</div>
      <div class="adv-summary-list">
        ${blendZones.map(b =>
          `<div class="adv-summary-row"><span class="adv-pair">${_esc(b.a)} <span class="adv-arrow">↔</span> ${_esc(b.b)}</span><span class="adv-val">${b.px} pixel overlap (${b.pct}%)</span></div>`
        ).join('')}` : '';

    const blendBlock = (opts.showBlend && (blendZones.length || blendGroups.length)) ? `
      <div class="adv-summary">
        ${blendGroupRows}
        ${blendZoneRows ? blendZoneRows + '</div>' : ''}
      </div>` : '';

    const deadBlock = (opts.showDead && deadSpaces.length) ? `
      <div class="adv-summary">
        <div class="adv-summary-title">▌ Dead Space (${deadSpaces.length})</div>
        <div class="adv-summary-list">
          ${deadSpaces.map(d =>
            `<div class="adv-summary-row"><span class="adv-pair">${_esc(d.a)} <span class="adv-arrow">${d.dir==='H'?'↔':'↕'}</span> ${_esc(d.b)}</span><span class="adv-val">${d.px} px / ${_pxToFtLocal(d.px)} ft</span></div>`
          ).join('')}
        </div>
      </div>` : '';

    // DSM strip
    const dsmItems = activeDSMs.map(d => {
      const on = getDSMOn(p.id, d.id);
      const content = on ? (getDSMContent(p.id, d.id) || d.name) : 'OFF';
      const cls = on ? 'item' : 'item item-off';
      const label = getDSMName(p.id, d.id);
      return `<span class="${cls}"><b>${_esc(label)}:</b> ${_esc(content)}</span>`;
    }).join('');
    const dsmStrip = activeDSMs.length ? `
      <div class="dsm-strip">
        <span class="dsm-label">▌ DSM / AUX</span>
        ${dsmItems}
      </div>` : '';
    // Layer Resolutions strip — replaces the DSM/AUX strip on the preset page.
    // Per-destination, per-active-layer pixel size = destination × layer wf/hf
    // (default 0.5×0.5 — matches the canvas chip). AUX/DSM detail still lives on
    // the I/O Reference · Destinations page.
    const _layerResItems = screens.map((s, i) => {
      const lns = getLayerNums(p.id).filter(n => getL(p.id, s.id, n));
      if(!lns.length) return '';
      { const _cbL=_cbFind(p,s.id); if(_cbL&&_cbL.role==='s') return ''; }   /* 16lg-blend (R8): a slave's own layers are hidden */
      const dLabel = 'D' + String(_bdNo(s)).padStart(2,'0');   /* 16kx-r3 (K) */
      const parts = lns.map(n => {
        const lsz = getLayerSize(p.id, s.id, n) || {wf:0.5, hf:0.5};
        // 16fi: post-crop (visible) size, same figure as the canvas chip.
        const _vs = _layerVisibleSize(p.id, s.id, n, parseInt(s.w), parseInt(s.h), lsz.wf, lsz.hf);
        return 'L' + n + ' ' + _vs.w + '×' + _vs.h;
      }).join(' · ');
      return `<span class="item"><b>${_esc(dLabel)}:</b> ${parts}</span>`;
    }).filter(Boolean).join('');
    const layerResStrip = _layerResItems ? `
      <div class="dsm-strip">
        <span class="dsm-label">▌ LAYER RESOLUTIONS</span>
        ${_layerResItems}
      </div>` : '';
    // 2026-06-15: AUX / DSM per-preset content restored to the preset page —
    // it used to be a strip here before Layer Resolutions took its slot, so it
    // had gone missing entirely. Colour-coded by each AUX's per-preset colour
    // to echo the live canvas band. Sits right under the Canvas Visual.
    const auxChips = activeDSMs.map(d => {
      const on = getDSMOn(p.id, d.id);
      const label = getDSMName(p.id, d.id);
      if(!on) return `<span class="aux-chip aux-off"><b>${_esc(label)}</b><span class="aux-c">OFF</span></span>`;
      const content = getDSMContent(p.id, d.id) || d.name;
      const col = (getDSMContent(p.id, d.id)) ? (findContent(getDSMContent(p.id, d.id)).c || '#636870') : ((typeof getDSMColor === 'function') ? (getDSMColor(p.id, d.id) || '#d4a040') : '#d4a040');   /* 16lc-vpaux (C2): the colour its box fills with */
      return `<span class="aux-chip" style="border-left-color:${col}"><b>${_esc(label)}</b><span class="aux-c">${_esc(content)}</span></span>`;
    }).join('');
    const auxSection = activeDSMs.length ? `
      <div class="aux-strip">
        <span class="dsm-label">▌ AUX / DSM</span>
        <div class="aux-grid">${auxChips}</div>
      </div>` : '';

    // Build AOI markers — colored outline rectangles inside each screen
    // representing the AOI region. Sized to the screen's display rect.
    // Phase B: only build markers if user opted in.
    const aoiMarkers = opts.showAOI ? screens.map(s => {
      const aoi = getAOI(p.id, s.id);
      if(!aoi) return '';
      const sw = parseInt(s.w)||1, sh = parseInt(s.h)||1;
      const xPct = (aoi.x/sw)*100, yPct = (aoi.y/sh)*100;
      const wPct = (aoi.w/sw)*100, hPct = (aoi.h/sh)*100;
      return `<div class="aoi-marker" data-sid="${s.id}" style="left:${xPct.toFixed(1)}%;top:${yPct.toFixed(1)}%;width:${wPct.toFixed(1)}%;height:${hPct.toFixed(1)}%"></div>`;
    }).filter(Boolean).join('') : '';
    // Notes banner — only render when there's content. Bigger, prominent.
    const notesBanner = (p.notes && p.notes.trim())
      ? `<div class="preset-notes-banner"><span class="pnb-label">Notes</span><span class="pnb-text"${_lbpInk(opts)}>${_esc(p.notes)}</span></div>`
      : '';
    // 2026-06-15: Canvas Visual is a faithful copy of the live program canvas
    // — reuses _rcScreenBox/_rcChip/renderDSMVisual at a fit-to-page scale, with
    // the live stylesheet extracted into the PDF, so every layer, position, the
    // stacked-layer look and the colour-coded AUX/DSM band match the on-screen
    // program exactly. (No more simplified boxes / bottom AUX text strip.)
    const _pdfCw = _bdDrawW(parseInt(cvW) || 1920), _pdfCh = _bdDrawH(parseInt(cvH) || 1080);   /* 16kx-backdrop */
    let _pdfSc = 920 / _pdfCw;   /* exports-send: the page holds 920 px of canvas inside the Canvas Visual frame (996 content - frame, mat and checker padding); 980 was cut at the right edge */
    if(_pdfCh * _pdfSc > 360) _pdfSc = 360 / _pdfCh;
    const _pdfVW = Math.max(80, Math.round(_pdfCw * _pdfSc));
    const _pdfVH = Math.max(40, Math.round(_pdfCh * _pdfSc));
    if(typeof initStripPositions === 'function') initStripPositions(p.id);
    const _pdfPos = p.positions || {};
    const _pdfBgF = (typeof _bgNeighbors === 'function') ? _bgNeighbors(_pdfPos, p.id) : {};
    const _pdfBoxes = _lbBookBoxes(function(){ return screens.filter(s => !_screenHidden(p, s.id)).map(s => _rcScreenBox(p, s, _pdfPos, _pdfSc, _pdfBgF[s.id])).join(''); });   /* 16lr-bookprint */
    const _pdfOv = (opts.showBlend && typeof _rcOverlapVis === 'function') ? _pdfStaticizeAdv(_rcOverlapVis(_pdfPos, _pdfSc, p.id)) : '';
    const _pdfDv = (opts.showDead && typeof _rcDeadVis === 'function') ? _pdfStaticizeAdv(_rcDeadVis(_pdfPos, _pdfSc, p.id, true)) : '';
    const _pdfBgg = (opts.showBlend && typeof _rcBlendGroups === 'function') ? _pdfStaticizeAdv(_rcBlendGroups(_pdfPos, _pdfSc, p.id)) : '';
    const _pdfDsm = (typeof renderDSMVisual === 'function') ? renderDSMVisual(p, _pdfSc, _pdfVW) : '';
    const _pdfCanvasHtml = `<div class="pp-livecanvas"><div class="screens-visual"><div style="position:relative;width:${_pdfVW}px;height:${_pdfVH}px">${_pdfBoxes}${_pdfOv}${_pdfDv}${_pdfBgg}</div></div>${_pdfDsm}</div>`;
    // 2026-06-15: emit each preset as a .preset-doc of labeled sections.
    // The print-window paginator (_lbPaginatePresets) packs these sections
    // into Letter-landscape pages, starting a new page (with the preset
    // header repeated) only when the running content overflows — so a
    // simple preset stays one page and a maxed-out one auto-splits.
    return `
    <div class="preset-doc" data-code="${_esc(p.code)}" data-name="${_esc(p.name)}" data-show="${_esc(show)}" data-version="${_esc(opts.version||'V1')}">
      ${notesBanner ? `<div class="pp-sec pp-notes">${notesBanner}</div>` : ''}
      <div class="pp-sec pp-canvas">
        <div class="canvas-vis">
          <div class="cv-title"><span>Canvas Visual</span><span>${cvW} × ${cvH}</span></div>
          ${_u2LbCanvas(_pdfCanvasHtml)}
        </div>
      </div>
      ${_layerResItems ? `<div class="pp-sec pp-layerres">${layerResStrip}</div>` : ''}
      ${activeDSMs.length ? `<div class="pp-sec pp-aux">${auxSection}</div>` : ''}
      <div class="pp-sec pp-breakdown">
        <div class="data-table">
          <div class="dt-title"><span>Destination Breakdown</span><span class="dt-meta">${_bdNoBd(screens).length} screens</span></div>
          <div class="bd-cols" style="--bd-n:${screens.length}">${breakdownColsHtml}</div>
        </div>
      </div>
      ${blendBlock ? `<div class="pp-sec pp-blend">${blendBlock}</div>` : ''}
      ${deadBlock ? `<div class="pp-sec pp-dead">${deadBlock}</div>` : ''}
    </div>`;
  }).join('') : '';

  // ── Summary page (final) ──────────────────────────────────────────────────
  // ── Show Combinations (2026-06-15: split + auto-paginated) ──────────────────
  // The old single wide table (P# + every destination + every AUX) overflowed
  // both ways on a maxed show. Now it is split into a Destinations table and
  // AUX/DSM table(s) — the AUX columns are chunked so they fit the page width —
  // and the print-window paginator (_lbPaginateSummary) row-splits each table
  // across as many pages as it needs, repeating the table header per page.
  const screenHeadersHtml = screens.map(s =>
    `<th class="screen-col"${_bdIs(s)?' style="background:#9aa1ab"':''}>${_esc(s.name)}<br><span class="hres">${_bdIs(s)?_esc('BACKDROP · '+_bdSizeTxt(s)):s.w+'×'+s.h}</span></th>`
  ).join('');
  const _sumDestRows = presets.map(p => {
    const cellHtml = screens.map(s => {
      if(_bdIs(s)) return '<td class="cell empty">BACKDROP</td>';   /* 16kx-backdrop */
      const lnums = getLayerNums(p.id).filter(n => getL(p.id, s.id, n));
      const _cbS5 = _cbFind(p, s.id), bg = (_cbS5 && _cbS5.role === 's') ? getBgName(p.id, s.id) : _bgPrintName(p, s);   /* 16lh-bgtxt: what the app shows (Image / Color #rrggbb for a BG without a name); a blended slave's cell as before (its own BG is hidden) */
      const aoi = getAOI(p.id, s.id);
      const lines = [`<span class="bg">BG: ${_esc(bg||'\u2014')}</span>`];   // 16jz
      if(lnums.length) lines.push(`<span class="lay">${lnums.map(n => 'L'+n+': '+_esc(getL(p.id,s.id,n))).join(' / ')}</span>`);
      if(aoi) lines.push(`<span class="aoi">AOI ${aoi.w}×${aoi.h}${_aoiXY(aoi)}</span>`);
      return `<td class="cell">${lines.join('<br>')}</td>`;
    }).join('');
    return `<tr><td class="code">${_esc(p.code)}</td><td class="name">${_esc(p.name)}</td><td class="notes">${_esc(p.notes || '')}</td>${cellHtml}</tr>`;
  }).join('');
  const _sumDestTable = `
      <div class="sum-table" data-title="Show Combinations · Destinations">
        <table class="summary-table">
          <thead><tr><th style="width:34px">P#</th><th style="width:130px">Preset Name</th><th style="width:130px">Notes</th>${screenHeadersHtml}</tr></thead>
          <tbody>${_sumDestRows}</tbody>
        </table>
      </div>`;
  const _AUX_CHUNK = 8;
  const _auxChunks = [];
  for(let _i = 0; _i < activeDSMs.length; _i += _AUX_CHUNK) _auxChunks.push(activeDSMs.slice(_i, _i + _AUX_CHUNK));
  const _sumAuxTables = _auxChunks.map((chunk, ci) => {
    const heads = chunk.map(d => {
      const _dpid = (presets.find(pp => getDSMOn(pp.id, d.id)) || presets[0]).id;
      const nm = getDSMName(_dpid, d.id);
      return `<th class="dsm-col">${_esc(nm)}<br><span class="hres">${d.w}×${d.h}</span></th>`;
    }).join('');
    const body = presets.map(p => {
      const cells = chunk.map(d => {
        if(!getDSMOn(p.id, d.id)) return '<td class="cell empty">OFF</td>';
        const content = getDSMContent(p.id, d.id) || d.name;
        return `<td class="cell"><span class="lay">${_esc(content)}</span></td>`;
      }).join('');
      return `<tr><td class="code">${_esc(p.code)}</td><td class="name">${_esc(p.name)}</td>${cells}</tr>`;
    }).join('');
    const range = _auxChunks.length > 1 ? ' (AUX ' + (ci*_AUX_CHUNK+1) + '\u2013' + (ci*_AUX_CHUNK+chunk.length) + ')' : '';
    return `
      <div class="sum-table" data-title="Show Combinations · AUX / DSM${range}">
        <table class="summary-table">
          <thead><tr><th style="width:34px">P#</th><th style="width:150px">Preset Name</th>${heads}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>`;
  }).join('');

  const summaryPageNum = opts.includeSummary ? _nextPage() : 0;
  const wirePageNum = opts.showWire ? _nextPage() : 0;
  if(opts.showWire) for(let _wn = 1; _wn < _lbWireBook.length; _wn++) _nextPage();   /* 16kt: the wire sheets after the first own the pages after it */
  const summaryHtml = opts.includeSummary ? `
    <div class="summary-doc" data-show="${_esc(show)}" data-date="${_esc(dateStr)}">
      ${_sumDestTable}
      ${activeDSMs.length ? _sumAuxTables : ''}
    </div>` : '';

  // ── Full HTML doc + styles ────────────────────────────────────────────────
  const css = `
    *{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    :root{--font-mono:ui-monospace,'SF Mono',Menlo,'Courier New',monospace}
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;background:#222;color:#0a1322}
    /* 2026-05-22 fix: preview was 1056x594 (16:9 slideshow) but @page was
       A4 landscape (1.41:1) — content sized for 594 tall overflowed onto
       a 2nd printer page per section, doubling the page count and leaving
       a blank gap. Now: preview AND print both use Letter landscape
       (11x8.5in = 1056x816px) so preview matches print exactly, and the
       extra ~222px of vertical room comfortably fits the Phase A page-strip
       + notes banner + AOI markers + breakdown without overflow. */
    .page{width:1056px;height:816px;background:#fff;margin:24px auto;box-shadow:0 8px 30px rgba(0,0,0,.5);page-break-after:always;page-break-inside:avoid;position:relative;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box}
    @page{size:11in 8.5in;margin:0}
    @media print{body{background:#fff}.page{margin:0;box-shadow:none;page-break-after:always;page-break-inside:avoid;width:11in;height:8.5in;overflow:hidden}}

    /* COVER */
    /* Cover Phase B v2 (2026-05-22): print-friendly palette.
       Dark navy as primary (high contrast on white, prints well).
       Orange accent on the project-notes block matches the per-preset
       code pill on subsequent pages, giving the document visual
       continuity from cover through to the end. Cyan dropped entirely
       on this page since neon-blue doesn t print or photocopy well. */
    .cover{color:#0a1322;justify-content:center;align-items:center;padding:40px;text-align:center}
    .cover .brand{font-size:14px;letter-spacing:.4em;color:#0a1322;border:1.5px solid #0a1322;padding:8px 22px;border-radius:999px;margin-bottom:60px;font-weight:700;text-transform:uppercase;background:#fff}
    .cover h1{font-size:44px;font-weight:300;letter-spacing:.04em;color:#0a1322;margin-bottom:6px;line-height:1.1}
    .cover .subtitle{font-size:13px;letter-spacing:.3em;color:#5a6580;text-transform:uppercase;margin-bottom:50px}
    .cover .meta-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:18px;max-width:780px;width:100%;margin-bottom:42px}
    .cover .meta-cell{padding:14px;border:1px solid #cfd6e2;border-radius:8px;background:#f4f6f9}
    .cover .meta-cell .label{font-size:11px;letter-spacing:.18em;color:#5a6580;text-transform:uppercase;font-weight:700;margin-bottom:6px}
    .cover .meta-cell .value{font-size:18px;font-weight:700;color:#0a1322;font-family:var(--font-mono)}
    .cover .verbiage{max-width:780px;font-size:11px;line-height:1.7;color:#0a1322;text-align:left;padding:18px 22px;border-left:3px solid #ff8a3d;background:#fff8f0;outline:none;border-radius:0 6px 6px 0}
    .cover .verbiage:focus{background:#fff2e3;border-left-color:#e8721f}
    .cover .verbiage .editable-note{font-size:11px;color:#ff8a3d;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px;font-weight:800}
    .cover .verbiage .hint{font-weight:400;text-transform:none;letter-spacing:.04em;opacity:.6;color:#5a6580}
    .cover .footer{position:absolute;bottom:18px;left:0;right:0;display:flex;justify-content:space-between;padding:0 30px;font-size:11px;letter-spacing:.1em;color:#5a6580;text-transform:uppercase;font-weight:600}

    /* PRESET PAGE */
    .preset-page{padding:24px 30px;background:#fff}
    .ph-hdr{display:flex;align-items:baseline;gap:14px;padding-bottom:10px;border-bottom:2px solid #0a1322;margin-bottom:14px}
    .ph-code{font-size:11px;font-weight:800;letter-spacing:.14em;background:#ff8a3d;color:#fff;padding:5px 12px;border-radius:4px}
    .ph-name{font-size:22px;font-weight:700;color:#0a1322;flex:1}
    .ph-notes{font-size:11px;color:#5a6580;font-style:italic;text-align:right;max-width:340px}
    .preset-page .body{display:grid;grid-template-columns:62% 38%;gap:24px;flex:1;min-height:0}
    /* Stacked variant — auto-applied when a preset has more than 4
       destinations. The side-by-side layout squeezes each destination to
       roughly 1.3" wide at 5 dests; switching to canvas-on-top / table-
       below gives the canvas the full ~10" page width so each destination
       reads cleanly, with the breakdown table immediately below. */
    .preset-page .body.body-stack{display:grid;grid-template-columns:1fr;grid-template-rows:minmax(0,1fr);grid-auto-rows:auto;gap:14px;flex:1;min-height:0}
    .preset-page .body.body-stack .canvas-vis{min-height:0}
    .preset-page .body.body-stack .data-table{min-height:0}
    /* In stack mode the table can spread across the full page width — go
       two columns so 5+ destinations still fit one screen, alphabetical
       order across each row. */
    .preset-page .body.body-stack .data-table table{table-layout:fixed}
    .preset-page .body.body-stack .data-table th:first-child,
    .preset-page .body.body-stack .data-table td:first-child{width:24%}
    .preset-page .body.body-stack .data-table th:last-child,
    .preset-page .body.body-stack .data-table td:last-child{width:auto}

    .canvas-vis{border:1px solid #cfd6e2;border-radius:8px;background:#fff;padding:14px;display:flex;flex-direction:column}
    .cv-title{font-size:11px;letter-spacing:.14em;color:#5a6580;text-transform:uppercase;font-weight:700;margin-bottom:10px;display:flex;justify-content:space-between}
    .cv-frame{flex:1;display:flex;align-items:center;justify-content:center;background-color:#fdfdfe;background-image:linear-gradient(to right,#e3e7ee 1px,transparent 1px),linear-gradient(to bottom,#e3e7ee 1px,transparent 1px);background-size:18px 18px;border:1px solid #e6e9ef;border-radius:6px;padding:14px;overflow:hidden;min-height:0}
    .cv-screens{display:flex;gap:4px;width:100%;align-items:center}
    .scr{background:#1a1c1e;border:1.5px solid rgba(255,255,255,.18);border-radius:3px;position:relative;display:flex;align-items:center;justify-content:center;min-width:0}
    .scr.aoi{outline:2px solid rgba(212,166,68,.7);outline-offset:-2px;box-shadow:0 0 14px rgba(212,166,68,.25)}
    .scr-label{position:absolute;top:4px;left:4px;background:rgba(0,0,0,.7);color:#fff;font-size:10px;padding:2px 5px;border-radius:2px;font-weight:600;letter-spacing:.04em}
    .scr-res{position:absolute;bottom:4px;left:4px;color:rgba(255,255,255,.4);font-size:7px;font-family:var(--font-mono)}
    .scr-chips{position:absolute;inset:0;pointer-events:none}
    .layer-box{position:absolute;display:flex;align-items:center;justify-content:center;color:#fff;font-size:7px;font-weight:700;letter-spacing:.04em;text-shadow:0 1px 2px rgba(0,0,0,.7);border:1px solid rgba(255,255,255,.2);border-radius:2px;overflow:hidden;padding:2px;box-sizing:border-box;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
    .layer-box .layer-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
    /* Make sure screen label and resolution overlay layers */
    .scr-label{z-index:100}
    .scr-res{z-index:100}

    .data-table{border:1px solid #cfd6e2;border-radius:8px;overflow:hidden;display:flex;flex-direction:column}
    .dt-title{padding:8px 12px;background:#0a1322;color:#fff;font-size:11px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;display:flex;justify-content:space-between;align-items:center}
    .dt-meta{font-weight:500;color:rgba(255,255,255,.5);font-size:10px;letter-spacing:.06em}
    .data-table table{width:100%;border-collapse:collapse;font-size:10px}
    .data-table th{background:#f0f3f7;color:#0a1322;padding:6px 8px;text-align:left;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:10px;border-bottom:1px solid #cfd6e2}
    .data-table td{padding:6px 8px;vertical-align:top;border-bottom:1px solid #8a92a8;font-size:10px;color:#0a1322}
    .scr-name{font-weight:700;color:#ff8a3d}
    .layer-line{color:#0a1322;font-family:var(--font-mono);font-size:11px;margin-top:2px}
    .bg-line{color:#5a6580;font-style:italic;font-size:11px;margin-top:2px}
    .aoi-line{color:#d4a644;font-size:11px;margin-top:2px;font-family:var(--font-mono)}
    .empty-cell{color:#8a92a8;font-style:italic;font-size:10px}

    .adv-summary{margin:10px 0 0;padding:8px 12px;background:#f5f7fa;border-left:3px solid #5a4fa6;border-radius:0 4px 4px 0;page-break-inside:avoid}
    .adv-summary-title{font-size:10px;font-weight:700;color:#5a4fa6;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
    .adv-summary-list{display:flex;flex-direction:column;gap:3px}
    .adv-summary-row{display:flex;justify-content:space-between;gap:8px;font-size:10px;color:#33333e}
    .adv-pair{font-weight:600}
    .adv-arrow{color:#666;margin:0 4px}
    .adv-val{font-family:'Courier New',monospace;color:#444;white-space:nowrap}

    .dsm-strip{margin-top:10px;display:flex;gap:8px;padding:8px 12px;background:rgba(212,166,68,.08);border:1px solid rgba(212,166,68,.3);border-radius:6px;align-items:center;flex-wrap:wrap}
    .dsm-label{font-size:11px;letter-spacing:.14em;color:#d4a644;font-weight:800;text-transform:uppercase;flex-shrink:0}
    .dsm-strip .item{font-size:10px;color:#0a1322;padding:3px 8px;background:#fff;border:1px solid #cfd6e2;border-radius:4px;font-family:var(--font-mono)}
    .dsm-strip .item b{color:#d4a644}
    .dsm-strip .item-off{opacity:.4}

    .page-footer{display:flex;justify-content:space-between;font-size:10px;letter-spacing:.08em;color:#8a92a8;text-transform:uppercase;padding-top:8px;margin-top:auto;border-top:1px solid #cfd6e2}

    /* ── Multi-page preset layout + switcher-column breakdown (2026-06-15) ── */
    .preset-doc{padding:0}
    .preset-page.lb-paged{padding:0}
    .preset-page.lb-paged .ph-hdr{margin:8px 30px;padding-top:10px;padding-bottom:8px}
    .preset-page.lb-paged .page-footer{margin:auto 30px 0}
    .pp-body{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:12px;padding:0 30px}
    .pp-sec{flex:0 0 auto;min-height:0}
    .pp-sec .dsm-strip,.pp-sec .adv-summary,.pp-sec .preset-notes-banner{margin:0}
    .pp-sec.pp-canvas{display:flex}
    .pp-canvas .canvas-vis{flex:1;min-height:0}
    .pp-canvas .cv-frame{flex:0 0 auto;height:auto;max-height:430px;overflow:hidden}
    .bd-cols{display:grid;grid-template-columns:repeat(var(--bd-n,5),minmax(0,1fr));background:#fff;border-top:1px solid #cfd6e2}
    .bd-col{border-right:1px solid #cfd6e2;padding:6px 9px;min-width:0}
    .bd-col:last-child{border-right:none}
    .bd-dest{font-weight:700;color:#ff8a3d;font-size:11px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bd-slot{font-size:8px;letter-spacing:.1em;text-transform:uppercase;color:#8a92a8;margin-bottom:5px}
    .bd-bg{font-style:italic;color:#5a6580;font-size:10px;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bd-row{font-family:var(--font-mono);font-size:10px;color:#0a1322;line-height:1.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bd-row .bd-l{color:#8a92a8}
    .bd-crop{font-family:var(--font-mono);font-size:9px;color:#a04050;line-height:1.4;padding-left:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bd-crop.bd-bgd{white-space:normal;overflow:visible;text-overflow:clip;color:#4a5670}   /* 16ka: the BG detail wraps instead of being cut */
    .bd-dest,.bd-row,.bd-crop{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}   /* exports-send: paper cannot be hovered, names and crop / FX numbers wrap instead of being cut */
    .bd-aoi{font-family:var(--font-mono);font-size:9px;color:#a06010;line-height:1.4}
    .pp-compact .bd-row,.pp-compact .bd-bg,.pp-compact .bd-crop,.pp-compact .bd-aoi{font-size:8px;line-height:1.3}
    .pp-compact .bd-dest{font-size:9px}
    .aux-strip{display:flex;gap:10px;align-items:flex-start;padding:8px 12px;background:rgba(212,166,68,.07);border:1px solid rgba(212,166,68,.3);border-radius:6px}
    .aux-strip .dsm-label{flex-shrink:0;padding-top:3px}
    .aux-grid{display:flex;flex-wrap:wrap;gap:5px;flex:1;min-width:0}
    .aux-chip{display:inline-flex;flex-direction:column;gap:1px;padding:3px 8px;background:#fff;border:1px solid #cfd6e2;border-left:3px solid #d4a040;border-radius:3px;min-width:62px}
    .aux-chip b{font-size:9px;color:#5a6580;font-weight:700;letter-spacing:.04em}
    .aux-chip .aux-c{font-size:10px;color:#0a1322;font-family:var(--font-mono);white-space:nowrap}
    .aux-chip.aux-off{opacity:.45}
    .aux-chip.aux-off .aux-c{color:#8a92a8}
    .pp-sec .aux-strip{margin:0}
    body.theme-dark .aux-chip{background:#11151c;border-color:#2a3140}
    body.theme-dark .aux-chip b{color:#8a92a8}
    body.theme-dark .aux-chip .aux-c{color:#d6dde6}
    .summary-page.lb-paged{padding:0}
    .summary-page.lb-paged .sp-hdr{margin:10px 30px 6px}
    .summary-page.lb-paged .page-footer{margin:auto 30px 0}
    .summary-page.lb-paged .pp-body{display:block;flex:1 1 auto;min-height:0;overflow:hidden;padding:0 30px}
    .summary-page.lb-paged .pp-body .summary-table{width:100%}
    .io-page.lb-paged{padding:0}
    .io-page.lb-paged .io-hdr{margin:10px 30px 0}
    .io-page.lb-paged .io-note{margin:6px 30px 10px}
    .io-page.lb-paged .page-footer{margin:auto 30px 0}
    .io-page.lb-paged .pp-body{display:block;flex:1 1 auto;min-height:0;overflow:hidden;padding:0 30px}
    .io-page.lb-paged .pp-body .io-table{width:100%}
    body.theme-dark .bd-cols{background:#0a0e16;border-top-color:#2a3140}
    body.theme-dark .bd-col{border-right-color:#2a3140}
    body.theme-dark .bd-row{color:#d6dde6}
    body.theme-dark .bd-bg{color:#8a92a8}
    body.theme-dark .bd-slot{color:#6c7686}

    /* SUMMARY PAGE */
    .wire-page{background:#fff;page-break-before:always}
    .wire-svg-wrap svg{max-width:100%;max-height:100%;height:auto;display:block}
    body.theme-dark .wire-page{background:#0a0e16}
    .summary-page{padding:24px 30px;background:#fff;display:flex;flex-direction:column}
    .sp-hdr{display:flex;justify-content:space-between;align-items:flex-end;padding-bottom:10px;border-bottom:2px solid #0a1322;margin-bottom:12px}
    .sp-hdr h2{font-size:22px;font-weight:700;color:#0a1322}
    .sp-hdr .sub{font-size:10px;letter-spacing:.14em;color:#5a6580;text-transform:uppercase}
    .summary-table{flex:1;font-size:11px;border-collapse:collapse;width:100%}
    .summary-table th{background:#0a1322;color:#fff;padding:6px 8px;text-align:left;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:10px;border-right:1px solid rgba(255,255,255,.1)}
    .summary-table th.screen-col{background:#ff8a3d}
    .summary-table th.dsm-col{background:#d4a644}
    .summary-table .hres{font-weight:500;opacity:.7;font-family:var(--font-mono)}
    .summary-table td{padding:6px 8px;vertical-align:top;border:1px solid #8a92a8;font-size:11px;line-height:1.5}
    .summary-table td.code{font-weight:700;color:#ff8a3d;font-family:var(--font-mono);background:#fff8f0;text-align:center}
    .summary-table td.name{font-weight:700}
    .summary-table td.notes{color:#5a6580;font-style:italic;font-size:10px}
    .summary-table td.cell{font-family:var(--font-mono)}
    .summary-table td.cell .lay{color:#0a1322}
    .summary-table td.cell .bg{color:#5a6580;font-style:italic}
    .summary-table td.cell .aoi{color:#d4a644;font-size:10px}
    .summary-table td.cell.empty{color:#8a92a8;font-style:italic;font-family:-apple-system,Helvetica,Arial,sans-serif}
    .summary-table tr:nth-child(odd) td{background:#fafbfd}

    /* I/O REFERENCE PAGES (Sources / Destinations) */
    .io-page{padding:24px 30px;background:#fff;display:flex;flex-direction:column}
    .io-hdr{display:flex;align-items:baseline;gap:14px;padding-bottom:10px;border-bottom:2px solid #0a1322;margin-bottom:14px}
    .io-section-tag{font-size:11px;font-weight:800;letter-spacing:.14em;color:#22c4d4;text-transform:uppercase;font-family:var(--font-mono)}
    .io-hdr h2{font-size:22px;font-weight:700;color:#0a1322;flex:1}
    .io-meta{font-size:10px;color:#5a6580;font-style:italic;letter-spacing:.04em}
    .io-note{font-size:11px;color:#5a6580;margin:-6px 0 14px;line-height:1.45}
    .io-note strong{color:#0a1322;font-weight:700}
    .io-table{font-size:10px;border-collapse:collapse;width:100%;table-layout:fixed}
    .io-table th{background:#0a1322;color:#fff;padding:8px 10px;text-align:left;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:10px;border-right:1px solid rgba(255,255,255,.1)}
    .io-table th:last-child{border-right:none}
    .io-table td{padding:7px 10px;vertical-align:top;border:1px solid #8a92a8;font-size:10px;line-height:1.5;color:#0a1322;word-break:break-word}
    .io-table tr:nth-child(odd) td{background:#fafbfd}
    /* Slot pills — colour communicates type at-a-glance, same code as Excel theme */
    /* Slot cells: dark border on colored fill so the grid stays visible.
       Production techs in dark FOH need every visual structure cue they
       can get to scan the document fast under spotlight. Border color
       is a darker shade of the fill so it reads as "border" not "fill". */
    .io-table td.slot-src{background:#ff8a3d!important;color:#fff;font-weight:700;font-family:var(--font-mono);text-align:center;letter-spacing:.04em;border-color:#a64210!important;border-width:1px!important;font-size:10px}
    .io-table td.slot-dst{background:#ff8a3d!important;color:#fff;font-weight:700;font-family:var(--font-mono);text-align:center;letter-spacing:.04em;border-color:#a64210!important;border-width:1px!important;font-size:10px}
    .io-table td.slot-aux{background:#d4a644!important;color:#fff;font-weight:700;font-family:var(--font-mono);text-align:center;letter-spacing:.04em;border-color:#7a5810!important;border-width:1px!important;font-size:10px}
    .io-table td.slot-mv{background:#d4a644!important;color:#fff;font-weight:700;font-family:var(--font-mono);text-align:center;letter-spacing:.04em;border-color:#7a5810!important;border-width:1px!important;font-size:10px}
    .io-table td.io-name-cell{font-weight:600}
    .io-table td.io-notes-cell{color:#5a6580;font-style:italic;font-size:11px}
    .io-table td.io-empty{color:#8a92a8;font-style:italic;text-align:center;padding:24px;font-family:-apple-system,Helvetica,Arial,sans-serif}

    /* ── Phase A redesign (2026-05-21) ──────────────────────────────── */
    /* Light theme for content pages — cover stays dark as a title page
       accent. Body bg is light grey; pages are white. */
    body{background:#e9ecef}
    .page{background:#fff;color:#0a1322}

    /* Page-level strip: show name · preset · version+page on every
       content page. Tiny, top of page, doesn't compete with content. */
    .page-strip{display:flex;justify-content:space-between;align-items:center;padding:6px 30px;background:#f4f6f9;border-bottom:1px solid #cfd6e2;font-size:10px;letter-spacing:.1em;color:#5a6580;text-transform:uppercase;font-weight:600;flex-shrink:0}
    .page-strip span:nth-child(2){color:#0a1322;font-weight:800;letter-spacing:.14em}

    /* Per-preset NOTES banner — prominent, full-width, cyan accent bar */
    .preset-notes-banner{display:flex;align-items:flex-start;gap:10px;padding:10px 14px;background:linear-gradient(90deg,rgba(34,196,212,.08) 0%,rgba(34,196,212,.02) 60%,transparent 100%);border-left:4px solid #22c4d4;border-radius:0 6px 6px 0;margin:0 0 12px 0;flex-shrink:0}
    .preset-notes-banner .pnb-label{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#22c4d4;flex-shrink:0;padding-top:2px}
    .preset-notes-banner .pnb-text{font-size:13px;font-weight:600;color:#0a1322;line-height:1.4;flex:1}

    /* AOI marker — colored outline rect overlaid on the screen visual */
    .aoi-marker{position:absolute;border:2px solid #d4a644;border-radius:2px;box-shadow:0 0 0 1px rgba(212,166,68,.4),inset 0 0 0 1px rgba(212,166,68,.25);background:rgba(212,166,68,.05);pointer-events:none;z-index:50}
    .aoi-marker .aoi-label{position:absolute;top:-1px;left:-1px;font-size:7px;font-weight:700;color:#fff;background:#d4a644;padding:1px 4px;border-radius:0 0 3px 0;letter-spacing:.04em;white-space:nowrap}
    .scr{position:relative}

    /* Crop sub-line in breakdown table */
    .crop-line{color:#a04050;font-size:11px;margin-top:2px;font-family:var(--font-mono);letter-spacing:.02em}

    /* AOI line — bolder + amber to match the marker color */
    .aoi-line{color:#a06010;background:rgba(212,166,68,.08);font-size:11px;margin-top:2px;font-family:var(--font-mono);padding:2px 6px;border-radius:3px;border-left:2px solid #d4a644;font-weight:600;letter-spacing:.02em}

    /* Preset header — remove the ph-notes line (notes now in banner) */
    .ph-hdr{padding-bottom:8px;margin-bottom:6px}
    .ph-notes{display:none}

    /* ── Phase B: Table of Contents page ──────────────────────────── */
    /* TOC compact list, sized to content (was stretching across the
       whole page via flex 1 on toc-entries, leaving huge gaps). Now
       rows sit naturally at the top with tight padding so the page
       only takes as much vertical room as the entries need. */
    .toc-page{padding:20px 30px;background:#fff;color:#0a1322}
    .toc-hdr{display:flex;align-items:baseline;justify-content:space-between;padding:4px 0 10px;border-bottom:1.5px solid #0a1322;margin-bottom:10px}
    .toc-hdr h2{font-size:20px;font-weight:700;color:#0a1322;letter-spacing:.02em;margin:0}
    .toc-hdr .toc-sub{font-size:11px;color:#5a6580;letter-spacing:.14em;text-transform:uppercase;font-weight:600}
    .toc-entries{display:block;column-gap:32px}
    .toc-row{display:flex;align-items:baseline;gap:8px;padding:5px 10px;border-radius:3px;text-decoration:none;color:inherit;transition:background .12s;border-bottom:1px solid #f0f3f7;break-inside:avoid;line-height:1.3}
    .toc-row:last-child{border-bottom:none}
    .toc-row:hover{background:rgba(34,196,212,.06)}
    .toc-row .toc-name{font-size:11px;font-weight:600;color:#0a1322;flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .toc-row .toc-dots{flex:1;border-bottom:1.5px dotted #cfd6e2;margin:0 6px;transform:translateY(-3px)}
    .toc-row .toc-page{padding:0;background:none;font-size:11px;font-weight:700;color:var(--sk-accent-deep);font-variant-numeric:tabular-nums;min-width:28px;text-align:right}

    /* ───── DARK THEME OVERRIDES (2026-06-02) ─────
       Activated when <body class="theme-dark">. Light theme stays exactly
       as defined above; dark mode swaps page surfaces to dark navy with
       light text. Accents (orange, amber, cyan) are kept — they already
       have enough contrast on the dark navy bg. */
    body.theme-dark{background:#05080d;color:#d6dde6}
    body.theme-dark .page{background:#0a0e16;box-shadow:0 8px 30px rgba(0,0,0,.7)}
    @media print{body.theme-dark{background:#0a0e16}body.theme-dark .page{box-shadow:none}}

    /* COVER */
    body.theme-dark .cover{color:#d6dde6}
    body.theme-dark .cover .brand{color:#d6dde6;border-color:rgba(214,221,230,.4);background:transparent}
    body.theme-dark .cover h1{color:#d6dde6}
    body.theme-dark .cover .subtitle{color:#8a92a8}
    body.theme-dark .cover .meta-cell{border-color:#1c2230;background:#11151c}
    body.theme-dark .cover .meta-cell .label{color:#8a92a8}
    body.theme-dark .cover .meta-cell .value{color:#d6dde6}
    body.theme-dark .cover .verbiage{color:#e6cdb0;background:#1a1208;border-left-color:#ff8a3d}
    body.theme-dark .cover .verbiage:focus{background:#22170b}
    body.theme-dark .cover .verbiage .hint{color:#8a7a64}
    body.theme-dark .cover .footer{color:#6c7686}

    /* PRESET PAGE */
    body.theme-dark .preset-page{background:#0a0e16}
    body.theme-dark .ph-hdr{border-bottom-color:#d6dde6}
    body.theme-dark .ph-name{color:#d6dde6}
    body.theme-dark .ph-notes{color:#8a92a8}
    body.theme-dark .canvas-vis{border-color:#1c2230;background:#0a0d14}
    body.theme-dark .cv-title{color:rgba(255,255,255,.5)}
    body.theme-dark .cv-frame{background:repeating-conic-gradient(#10131a 0% 25%,#0c0f15 0% 50%) 0 0/14px 14px;border-color:transparent}
    body.theme-dark .data-table{border-color:#1c2230}
    body.theme-dark .data-table th{background:#11151c;color:#d6dde6;border-bottom-color:#2a3140}
    body.theme-dark .data-table td{color:#d6dde6;border-bottom-color:#2a3140}
    body.theme-dark .layer-line{color:#d6dde6}
    body.theme-dark .bg-line{color:#8a92a8}
    body.theme-dark .empty-cell{color:#6c7686}

    /* Adv summary (blend / dead) */
    body.theme-dark .adv-summary{background:#11151c;border-left-color:#9a8aff}
    body.theme-dark .adv-summary-title{color:#9a8aff}
    body.theme-dark .adv-summary-row{color:#d6dde6}
    body.theme-dark .adv-arrow{color:#6c7686}
    body.theme-dark .adv-val{color:#a8b0c0}

    /* DSM strip */
    body.theme-dark .dsm-strip .item{color:#d6dde6;background:#11151c;border-color:#2a3140}

    /* Footer + page-strip on dark surfaces */
    body.theme-dark .page-footer{color:#6c7686;border-top-color:#1c2230}

    /* SUMMARY PAGE */
    body.theme-dark .summary-page{background:#0a0e16}
    body.theme-dark .sp-hdr{border-bottom-color:#d6dde6}
    body.theme-dark .sp-hdr h2{color:#d6dde6}
    body.theme-dark .sp-hdr .sub{color:#8a92a8}
    body.theme-dark .summary-table td{color:#d6dde6;border-color:#2a3140}
    body.theme-dark .summary-table td.code{background:#1a1208}
    body.theme-dark .summary-table td.notes{color:#8a92a8}
    body.theme-dark .summary-table td.cell .lay{color:#d6dde6}
    body.theme-dark .summary-table td.cell .bg{color:#8a92a8}
    body.theme-dark .summary-table td.cell.empty{color:#6c7686}
    body.theme-dark .summary-table tr:nth-child(odd) td{background:#0e131c}

    /* I/O REFERENCE (Sources / Destinations) */
    body.theme-dark .io-page{background:#0a0e16}
    body.theme-dark .io-hdr{border-bottom-color:#d6dde6}
    body.theme-dark .io-hdr h2{color:#d6dde6}
    body.theme-dark .io-meta{color:#8a92a8}
    body.theme-dark .io-note{color:#8a92a8}
    body.theme-dark .io-note strong{color:#d6dde6}
    body.theme-dark .io-table td{color:#d6dde6;border-color:#2a3140}
    body.theme-dark .io-table tr:nth-child(odd) td{background:#0e131c}

    /* TOC */
    body.theme-dark .toc-row .toc-name{color:#d6dde6}
    body.theme-dark .toc-row .toc-dots{border-bottom-color:#2a3140}
    body.theme-dark .toc-row:hover{background:rgba(34,196,212,.10)}
  `;

  // ── TOC (Table of Contents) page ─────────────────────────────────────
  // Built after all section page numbers are known so the TOC entries
  // can show accurate page numbers and link to the right anchors.
  // Note: TOC page itself takes a page number — we already accounted
  // for it in the totalPages math above, but we need to insert it
  // RIGHT AFTER cover. Since cover got pageNum 1 and we want TOC at
  // page 2, we re-shuffle by inserting the TOC's page slot BEFORE
  // any sections after it. Easiest fix: TOC page number = cover + 1.
  let tocHtml = '';
  if(opts.includeTOC){
    // Walk sections in the same order they appear in the body and
    // build TOC entries with the correct page numbers.
    const tocEntries = [];
    if(opts.includeCover)   tocEntries.push({anchor:'pdf-cover',   label:'Cover',                page:coverPageNum});
    // TOC itself comes right after cover — but we don't link to it
    // (you're already on it!)
    if(opts.includeSources) tocEntries.push({anchor:'pdf-sources', label:'Sources · I/O Reference',      page:sourcesPageNum});
    if(opts.includeDests)   tocEntries.push({anchor:'pdf-dests',   label:'Destinations · I/O Reference', page:destsPageNum});
    if(opts.includePresets){
      presets.forEach((p,i)=>{
        // Per-preset page numbers = first-preset-page + i
        // First preset page = sum of all section pages before presets
        let firstPresetPage = 0;
        if(opts.includeCover) firstPresetPage++;
        if(opts.includeTOC) firstPresetPage++;
        if(opts.includeSources) firstPresetPage++;
        if(opts.includeDests) firstPresetPage++;
        firstPresetPage++; // 1-indexed
        tocEntries.push({
          anchor:'pdf-preset-'+p.id,
          label:_esc(p.code)+' · '+_esc(p.name),
          page: firstPresetPage + i
        });
      });
    }
    if(opts.includeSummary) tocEntries.push({anchor:'pdf-summary', label:'Show Combinations · Summary',  page:summaryPageNum});
    if(opts.showWire) _lbWireBook.forEach(function(_w, _i){   /* 16kt: one row per wire sheet, under the page's own name */
      tocEntries.push({anchor: _i ? 'pdf-wire-' + (_i + 1) : 'pdf-wire', label: 'Wire Mode · ' + (_w.name ? _esc(_w.name) : 'Signal Flow Diagram'),   /* 16kt-fix (D1): escaped, like the preset rows above */
        page: wirePageNum + _i});
    });
    const tocRows = tocEntries.map(e =>
      `<a href="#${e.anchor}" class="toc-row"><span class="toc-name">${e.label}</span><span class="toc-dots"></span><span class="toc-page">${e.page}</span></a>`
    ).join('');
    // TOC's own page number: the second page (right after cover, if cover included)
    const tocCols = tocEntries.length<=10?1:(tocEntries.length<=20?2:(tocEntries.length<=30?3:4));
    const tocPageNum = (opts.includeCover ? 2 : 1);
    tocHtml = `
    <div class="page toc-page" id="pdf-toc">
      <div class="page-strip"><span>${_esc(show)}</span><span>Contents</span><span>${_esc(opts.version||'V1')} · Page <span data-pn>${tocPageNum}</span> of <span data-pt>${totalPages}</span></span></div>
      <div class="toc-hdr">
        <h2${_lbpInk(opts, '#d6dde6')}>Contents</h2>
        <div class="toc-sub">${tocEntries.length} section${tocEntries.length===1?'':'s'} · click any row to jump</div>
      </div>
      <div class="toc-entries" style="column-count:${tocCols}">${tocRows}</div>
      <div class="page-footer">
        <span>Contents</span>
        <span>Page <span data-pn>${tocPageNum}</span> of <span data-pt>${totalPages}</span></span>
        <span>${_esc(show)} · ${dateStr}</span>
      </div>
    </div>`;
  }

  // ── Wire Mode page (last) ────────────────────────────────────────────
  let wireHtml = '';
  if(opts.showWire){
    // 16ek: the wire page prints as an RCM-style drawing sheet (frame, cable
    // key, project title block, footer).
    /* 16kt (decision 36): Advanced prints EVERY page that has something on it, in page order, each under the page
       tab's own name; Advanced with nothing drawn falls back to the Simple drawing. _lbWireBook (above) is the list. */
    const _wTheme = opts.theme === 'dark' ? 'dark' : 'light';
    // 16ez (Omar): the Look Book asks Simple or Advanced for its wire page,
    // whatever is on screen. Swap the view for the build, restore right after.
    const _wPrevView = (typeof wireSettings === 'object' && wireSettings) ? wireSettings.wireView : undefined;
    const _wAdv = !!_lbWireBook[0].id;
    const _wWant = _wAdv ? 'advanced' : 'simple';
    const _wSwap = !!(wireSettings && _wPrevView !== _wWant);
    if(_wSwap){ wireViewSet('wireView', _wWant); try{ if(typeof _wireRefreshIfOpen === 'function') _wireRefreshIfOpen(); }catch(e){} }
    const _wHome = (_wAdv && typeof wireAdvanced === 'object' && wireAdvanced) ? wireAdvanced._activePageId : null;
    const _wVer = (typeof showMeta === 'object' && showMeta && showMeta.projectVer) ? showMeta.projectVer : 'V1';
    const _wSheets = _lbWireBook.map(function(_w, _i){
      if(_w.id && typeof _wireSwitchPage === 'function') _wireSwitchPage(_w.id);   /* the open tab is put back below */
      const _inner = (typeof _wireBuildExportSvg === 'function') ? _wireBuildExportSvg(_wTheme, { transparent: true, noLegend: true, wireStyle: opts.wireStyle }) : '';
      const _rows = (typeof _lbuKeyRows === 'function') ? _lbuKeyRows() : [];   /* 16lu-cablekey: every cable */
      return { name: _w.name, svg: (_inner && typeof _wireSheetSvg === 'function') ? _wireSheetSvg(_inner, { theme: _wTheme, pageLabel: 'Page ' + (_i + 1), title: _lbWireSheetTitle(_w.name), version: _wVer, legendRows: _rows }) : _inner };
    });
    if(_wHome && typeof _wireSwitchPage === 'function') _wireSwitchPage(_wHome);   /* 16kt: back to the page the user is on */
    if(_wSwap){ wireViewSet('wireView', _wPrevView); try{ if(typeof _wireRefreshIfOpen === 'function') _wireRefreshIfOpen(); }catch(e){} }   // 16ez: put the screen back
    wireHtml = _wSheets.map(function(_s, _i){
      const wireSvg = _s.svg;
      const _wId = _i ? 'pdf-wire-' + (_i + 1) : 'pdf-wire';
      const _wName = _wAdv ? _esc(_s.name) : 'Signal Flow Diagram';
      const _wNote = _wAdv ? ('Advanced wire page ' + (_i + 1) + ' of ' + _wSheets.length) : 'The Simple drawing: sources, the router, destinations and AUX as cabled in Wire';   /* 16lb-simple: it is the user's drawing now */
      return `<div id="${_wId}" class="page wire-page" style="padding:24px 30px;display:flex;flex-direction:column">
      <div class="ph-hdr"><div class="ph-code" style="background:#7cf598;color:#04201a">WIRE</div><div class="ph-name">${_wName}</div><div class="ph-notes">${_wNote}</div></div>
      <div class="wire-svg-wrap" style="flex:1;display:flex;align-items:center;justify-content:center;padding:8px 0;min-height:0;overflow:hidden">${wireSvg}</div>
      <div class="page-footer">
        <span>Wire Mode · Signal Flow</span>
        <span>Page <span data-pn>${wirePageNum + _i}</span> of <span data-pt>${totalPages}</span></span>
        <span>${_esc(show)} · ${dateStr}</span>
      </div>
    </div>`;
    }).join('');
  }

  const _canvasCss = (typeof _pdfExtractCanvasCss === 'function') ? _pdfExtractCanvasCss() : '';
  const _canvasOverrides = '.pp-livecanvas{background:#1a1c1e;border:1px solid #2a2d31;border-radius:8px;padding:12px;overflow:hidden;display:flex;flex-direction:column;align-items:center}'
    +'.pp-livecanvas .screens-visual{margin:0 auto}'
    +'.pp-livecanvas .pp-val{font-family:ui-monospace,Menlo,monospace;font-weight:700}'
    +'.pp-livecanvas .blend-label,.pp-livecanvas .dead-label{pointer-events:none}'
    +'.pp-livecanvas .blend-group-chip{max-width:46%;overflow:hidden}'
    +'.pp-livecanvas .blend-group-chip .bgc-label,.pp-livecanvas .blend-group-chip .bgc-res{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.pp-livecanvas .rh,.pp-livecanvas .lrh,.pp-livecanvas .aoi-actions,.pp-livecanvas .aoi-drag,.pp-livecanvas .aoi-dim-row,.pp-livecanvas .lc-reset{display:none!important}'
    +'.pp-livecanvas .screen-box,.pp-livecanvas .layer-chip,.pp-livecanvas .dsm-box{cursor:default!important}';
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${_esc(show)} — Look Book</title>
<style>${css}
/* 2026-06-15: live canvas CSS extracted from the running app + PDF overrides */
${_canvasCss}
${_canvasOverrides}
/* Accessibility: universal keyboard-focus indicator. 2026-06-01.
   :focus-visible only fires on keyboard navigation — mouse clicks
   don't trigger it, so designed mouse-focus states are unaffected.
   Placed at end of stylesheet so cascade order beats existing
   outline:none rules (49 of them) for keyboard focus only. */
*:focus-visible {
  outline: 2px solid var(--n-cyan);
  outline-offset: 2px;
  border-radius: 4px;
}
/* Inputs / textareas / selects already have their own focus designs
   (border color + inner glow) — tuck the outline closer so it doesn't
   conflict visually with the existing border highlight. */
input:focus-visible, textarea:focus-visible, select:focus-visible {
  outline-offset: 1px;
}
/* Pill-shaped buttons get a more generous radius so the outline
   doesn't clip the button's natural rounded shape. */
.tb-btn:focus-visible, .pill-btn:focus-visible, .ab-btn:focus-visible,
.eng-toggle:focus-visible, button[class*="btn"]:focus-visible,
button[class*="pill"]:focus-visible {
  border-radius:4px;
}



/* Accessibility — user-toggled overrides. 2026-06-01 v2. */
body.a11y-reduce-motion *,
body.a11y-reduce-motion *::before,
body.a11y-reduce-motion *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}
body.a11y-high-contrast {
  --text2: #d4dce8;
  --text3: #b0bbcf;
}

</style>
</head>
<body class="theme-${opts.theme === 'dark' ? 'dark' : 'light'}">
${coverHtml}
${tocHtml}
${ioSourcesHtml}
${ioDestinationsHtml}
${presetsHtml}
${summaryHtml}
${wireHtml}
<script>
// 2026-06-15: pack each preset's labeled sections into Letter-landscape
// pages. A new page (with the preset header repeated) starts only when the
// running content would overflow, so simple presets stay one page and
// maxed-out ones split across Canvas / Layer Res / Breakdown as needed.
function _lbPaginatePresets(){
  var docs = Array.prototype.slice.call(document.querySelectorAll('.preset-doc'));
  docs.forEach(function(doc){
    try{
      var code=doc.getAttribute('data-code')||'', name=doc.getAttribute('data-name')||'', show=doc.getAttribute('data-show')||'', ver=doc.getAttribute('data-version')||'V1';
      var secs = Array.prototype.slice.call(doc.children);
      function nl(s){ return (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
      function newPage(){
        var pg=document.createElement('div');
        pg.className='page preset-page lb-paged';
        pg.innerHTML =
          '<div class="page-strip"><span>'+nl(show)+'</span><span>'+nl(code)+' · '+nl(name)+'</span><span>'+nl(ver)+' · Page <span data-pn></span> of <span data-pt></span></span></div>'
          +'<div class="ph-hdr"><div class="ph-code">'+nl(code)+'</div><div class="ph-name">'+nl(name)+'</div></div>'
          +'<div class="pp-body"></div>'
          +'<div class="page-footer"><span>'+nl(code)+' · '+nl(name)+'</span><span>Page <span data-pn></span> of <span data-pt></span></span><span>'+nl(show)+'</span></div>';
        doc.parentNode.insertBefore(pg, doc);
        return pg;
      }
      var pg=newPage(), body=pg.querySelector('.pp-body');
      secs.forEach(function(sec){
        body.appendChild(sec);
        if(body.scrollHeight > body.clientHeight + 1 && body.children.length > 1){
          pg=newPage(); body=pg.querySelector('.pp-body');
          body.appendChild(sec);
        }
        if(body.scrollHeight > body.clientHeight + 1){ sec.classList.add('pp-compact'); }
      });
      doc.parentNode.removeChild(doc);
    }catch(e){}
  });
}
function _lbPaginateIO(){
  var docs = Array.prototype.slice.call(document.querySelectorAll('.io-doc'));
  docs.forEach(function(doc){
    try{
      var title=doc.getAttribute('data-title')||'', meta=doc.getAttribute('data-meta')||'', note=doc.getAttribute('data-note')||'', foot=doc.getAttribute('data-foot')||'', show=doc.getAttribute('data-show')||'', date=doc.getAttribute('data-date')||'';
      function nl(s){ return (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
      var srcTable=doc.querySelector('table'); if(!srcTable) return;
      var th=srcTable.querySelector('thead'); var theadHTML=th?th.outerHTML:'';
      var rows=Array.prototype.slice.call(srcTable.querySelectorAll('tbody > tr'));
      function newPage(){
        var pg=document.createElement('div');
        pg.className='page io-page lb-paged';
        pg.innerHTML =
          '<div class="page-strip"><span>'+nl(show)+'</span><span>I/O REFERENCE · '+nl(title)+'</span><span>Page <span data-pn></span> of <span data-pt></span></span></div>'
          +'<div class="io-hdr"><div class="io-section-tag">▌ I/O REFERENCE</div><h2>'+nl(title)+'</h2><div class="io-meta">'+nl(meta)+'</div></div>'
          +'<div class="io-note">'+note+'</div>'
          +'<div class="pp-body"><table class="io-table">'+theadHTML+'<tbody></tbody></table></div>'
          +'<div class="page-footer"><span>'+nl(foot)+'</span><span>Page <span data-pn></span> of <span data-pt></span></span><span>'+nl(show)+' · '+nl(date)+'</span></div>';
        doc.parentNode.insertBefore(pg, doc);
        return pg;
      }
      var pg=newPage(), body=pg.querySelector('.pp-body'), tb=pg.querySelector('tbody');
      rows.forEach(function(tr){
        tb.appendChild(tr);
        if(body.scrollHeight > body.clientHeight + 1 && tb.children.length > 1){
          pg=newPage(); body=pg.querySelector('.pp-body'); tb=pg.querySelector('tbody');
          tb.appendChild(tr);
        }
      });
      doc.parentNode.removeChild(doc);
    }catch(e){}
  });
}
function _lbPaginateSummary(){
  var docs = Array.prototype.slice.call(document.querySelectorAll('.summary-doc'));
  docs.forEach(function(doc){
    try{
      var show=doc.getAttribute('data-show')||'', date=doc.getAttribute('data-date')||'';
      function nl(s){ return (s==null?'':String(s)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
      var tables = Array.prototype.slice.call(doc.querySelectorAll('.sum-table'));
      tables.forEach(function(st){
        var title = st.getAttribute('data-title') || 'Show Combinations';
        var srcTable = st.querySelector('table'); if(!srcTable) return;
        var th = srcTable.querySelector('thead'); var theadHTML = th ? th.outerHTML : '';
        var rows = Array.prototype.slice.call(srcTable.querySelectorAll('tbody > tr'));
        function newPage(){
          var pg=document.createElement('div');
          pg.className='page summary-page lb-paged';
          pg.innerHTML =
            '<div class="page-strip"><span>'+nl(show)+'</span><span>'+nl(title)+'</span><span>Page <span data-pn></span> of <span data-pt></span></span></div>'
            +'<div class="sp-hdr"><h2>'+nl(title)+'</h2><div class="sub">'+nl(show)+' · '+nl(date)+'</div></div>'
            +'<div class="pp-body"><table class="summary-table">'+theadHTML+'<tbody></tbody></table></div>'
            +'<div class="page-footer"><span>'+nl(title)+'</span><span>Page <span data-pn></span> of <span data-pt></span></span><span>'+nl(show)+' · '+nl(date)+'</span></div>';
          doc.parentNode.insertBefore(pg, doc);
          return pg;
        }
        var pg=newPage(), body=pg.querySelector('.pp-body'), tb=pg.querySelector('tbody');
        rows.forEach(function(tr){
          tb.appendChild(tr);
          if(body.scrollHeight > body.clientHeight + 1 && tb.children.length > 1){
            pg=newPage(); body=pg.querySelector('.pp-body'); tb=pg.querySelector('tbody');
            tb.appendChild(tr);
          }
        });
      });
      doc.parentNode.removeChild(doc);
    }catch(e){}
  });
}
/* exports-send: the contents rows point at ids. The paginators rebuild the pages, so each id is parked on a marker in
   front of its block first, then moved onto the first page built from that block, and the printed numbers are re-read. */
function _lbTocMark(){
  var ids = Array.prototype.slice.call(document.querySelectorAll('.toc-row')).map(function(a){ return (a.getAttribute('href')||'').slice(1); });
  function mark(el,id){ if(!el||!id||document.getElementById(id)) return; var m=document.createElement('a'); m.id=id; m.className='lb-toc-mark'; el.parentNode.insertBefore(m,el); }
  Array.prototype.slice.call(document.querySelectorAll('.io-doc')).forEach(function(d){ var t=d.getAttribute('data-title')||''; if(t==='Sources') mark(d,'pdf-sources'); else if(t==='Destinations') mark(d,'pdf-dests'); });
  var pid = ids.filter(function(x){ return x.indexOf('pdf-preset-')===0; });
  Array.prototype.slice.call(document.querySelectorAll('.preset-doc')).forEach(function(d,i){ if(pid[i]) mark(d,pid[i]); });
  mark(document.querySelector('.summary-doc'),'pdf-summary');
}
function _lbTocFix(){
  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  Array.prototype.slice.call(document.querySelectorAll('.lb-toc-mark')).forEach(function(m){
    var n=m.nextElementSibling; while(n && !(n.classList && n.classList.contains('page'))) n=n.nextElementSibling;
    var id=m.id; m.parentNode.removeChild(m);
    if(n && !n.id) n.id=id; else if(n){ var a=document.createElement('a'); a.id=id; n.insertBefore(a,n.firstChild); }
  });
  Array.prototype.slice.call(document.querySelectorAll('.toc-row')).forEach(function(a){
    var t=document.getElementById((a.getAttribute('href')||'').slice(1)); if(!t) return;
    var pg=(t.classList && t.classList.contains('page')) ? t : (t.closest ? t.closest('.page') : null);
    var i=pages.indexOf(pg), c=a.querySelector('.toc-page'); if(i>=0 && c) c.textContent=String(i+1);
  });
}
function _lbRenumber(){
  var pages = Array.prototype.slice.call(document.querySelectorAll('.page'));
  var total = pages.length;
  pages.forEach(function(pg,i){
    var pn=pg.querySelectorAll('[data-pn]'); for(var a=0;a<pn.length;a++) pn[a].textContent=String(i+1);
    var pt=pg.querySelectorAll('[data-pt]'); for(var b=0;b<pt.length;b++) pt[b].textContent=String(total);
  });
}
// On load: paginate preset sections, renumber every page, then auto-open print.
document.addEventListener('DOMContentLoaded',()=>{
  try{ _lbTocMark(); }catch(e){}
  try{ _lbPaginatePresets(); }catch(e){}
  try{ _lbPaginateIO(); }catch(e){}
  try{ _lbPaginateSummary(); }catch(e){}
  try{ _lbRenumber(); }catch(e){}
  try{ _lbTocFix(); }catch(e){}
  // Give the user 600ms to see the rendered pages before the print dialog appears
  setTimeout(()=>window.print(), 800);
});
<\/script>
</body>
</html>`;

  sel=_pdfSelSave; selLayer=_pdfSelLSave; selDSM=_pdfSelDSave;
  if(_returnHtml) return fullHtml;   // SEND: hand back the HTML to attach, don't open a window
  const blob = new Blob([fullHtml], {type:'text/html'});
  const url = URL.createObjectURL(blob);
  const w = window.open(url, '_blank');
  if(!w){
    // Pop-up blocked (Safari does this for blob tabs) — fall back to
    // download, and SAY SO: a silent save reads as a broken export.
    const a = document.createElement('a');
    a.href = url; a.download = showFileName('look_book') + '.html';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    if(typeof showAlert === 'function') showAlert({ variant: 'info', title: 'Look Book saved as a file',
      message: 'Your browser blocked the pop-up, so the Look Book was saved to your download location instead. Open the file, the print dialog appears automatically, then choose \u201CSave as PDF\u201D.' });
  }
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
