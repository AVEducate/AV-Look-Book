/* ═══ exports/windows.js ═══ the export windows and running an export ═══ */
// 16jf (Omar): sheet sizes for the Wire print — landscape, saved with the show (wireSettings.sheet).
// The frame, key and title block keep their size; bigger sheets give the drawing the room.
const _WIRE_SHEETS = {
  letter:  { label: 'Letter',  sub: '11 \u00d7 8.5 in',   w: 11,    h: 8.5 },
  tabloid: { label: 'Tabloid', sub: '17 \u00d7 11 in',    w: 17,    h: 11 },
  ansid:   { label: 'ANSI D',  sub: '34 \u00d7 22 in',    w: 34,    h: 22 },
  ansie:   { label: 'ANSI E',  sub: '44 \u00d7 34 in',    w: 44,    h: 34 },
  a1:      { label: 'A1',      sub: '841 \u00d7 594 mm',  w: 33.11, h: 23.39 },
  a0:      { label: 'A0',      sub: '1189 \u00d7 841 mm', w: 46.81, h: 33.11 }
};

function openWireExportModal(){
  const m = document.getElementById('wire-export-modal');
  if(m) m.style.display = 'flex';
  _setWireExportFormat('pdf');
  _setWireExportTheme('light');
  _lbNotAChange(function(){ _setWireExportSheet((typeof wireSettings === 'object' && wireSettings && wireSettings.sheet) || 'letter'); });   /* 16jf; opening the window writes the default sheet by itself, a sheet the user clicks still counts */
}
function closeWireExportModal(){
  const m = document.getElementById('wire-export-modal');
  if(m) m.style.display = 'none';
}
function _setWireExportFormat(fmt){
  window._wireExportFormat = fmt;
  document.querySelectorAll('[data-wire-fmt]').forEach(btn => { btn.classList.toggle('on', btn.dataset.wireFmt === fmt); });
}
function _setWireExportTheme(theme){
  window._wireExportTheme = theme;
  document.querySelectorAll('[data-wire-theme]').forEach(btn => { btn.classList.toggle('on', btn.dataset.wireTheme === theme); });
}

function _wireExportConfirm(){
  const fmt = window._wireExportFormat || 'pdf';
  const theme = window._wireExportTheme || 'light';
  closeWireExportModal();
  if(fmt === 'svg') _wireExportSvg(theme);
  else if(fmt === 'png') _wireExportPng(theme);
  else _wireExportPdf(theme);
}
function _setWireExportSheet(k){
  if(!_WIRE_SHEETS[k]) k = 'letter';
  window._wireExportSheet = k;
  if(wireSettings && wireSettings.sheet !== k){ wireViewSet('sheet', k); scheduleAutoSave(); }
  document.querySelectorAll('[data-wire-sheet]').forEach(btn => { btn.classList.toggle('on', btn.dataset.wireSheet === k); });
}

// ── Validation UI — show before export ───────────────────────────────────────
// validator defaults to validateProject() (Video Presets path). Pass
// _sysValidateIO for the I/O Patch CSV export path.
function runExportWithValidation(exportFn,exportLabel,validator){
  const v=(typeof validator==='function')?validator:validateProject;
  const {errors,warnings}=v();
  if(errors.length===0&&warnings.length===0){
    exportFn(); return;
  }
  const panel=document.getElementById('validation-panel');
  if(!panel){exportFn();return;}
  let html='';
  if(errors.length){
    html+='<div style="font-size:11px;font-weight:800;color:var(--n-red);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-red);box-shadow:0 0 4px var(--n-red);display:inline-block"></span>'+errors.length+' Error'+(errors.length>1?'s':'')+' <span style="font-weight:500;color:var(--text3);letter-spacing:.04em">— must fix before export</span></div>';
    html+=errors.map(e=>'<div style="display:flex;gap:8px;padding:6px 8px;border-radius:6px;background:rgba(255,77,90,.04);border:1px solid rgba(255,77,90,.15);margin-bottom:4px"><span style="color:var(--n-red);flex-shrink:0;font-weight:700">✕</span><span style="font-size:11px;color:var(--text)">'+e+'</span></div>').join('');
  }
  if(warnings.length){
    if(errors.length) html+='<div style="margin-top:14px"></div>';
    html+='<div style="font-size:11px;font-weight:800;color:var(--n-amber);letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;display:flex;align-items:center;gap:6px"><span style="width:2px;height:10px;border-radius:1px;background:var(--n-amber);box-shadow:0 0 4px var(--n-amber);display:inline-block"></span>'+warnings.length+' Warning'+(warnings.length>1?'s':'')+' <span style="font-weight:500;color:var(--text3);letter-spacing:.04em">— export still possible</span></div>';
    html+=warnings.map(w=>'<div style="display:flex;gap:8px;padding:6px 8px;border-radius:6px;background:rgba(240,192,96,.04);border:1px solid rgba(240,192,96,.15);margin-bottom:4px"><span style="color:var(--n-amber);flex-shrink:0;font-weight:700">⚠</span><span style="font-size:11px;color:var(--text)">'+w+'</span></div>').join('');
  }
  // Footer buttons — both also dismiss the backdrop so it doesn't get
  // orphaned over the page after the user clicks through.
  const closeJs = "document.getElementById('validation-panel').style.display='none';var _bd=document.getElementById('validation-backdrop');if(_bd)_bd.style.display='none';";
  // Scrollable body for the warning list (keeps the canonical pm header
  // pinned at the top of the modal even when there are many warnings).
  const bodyHtml = '<div style="max-height:54vh;overflow-y:auto;padding-right:4px">'+html+'</div>';
  let footerHtml = '<div style="display:flex;gap:8px;padding-top:14px;border-top:1px solid var(--n-line);margin-top:14px">';
  footerHtml += '<button onclick="'+closeJs+'" class="pm-btn-cancel" style="flex:1">Close</button>';
  if(errors.length===0){
    // Green primary — semantic "go ahead, you've been warned". Uses the
    // pm-btn-primary base styling with a green colour override matching
    // the p-green chrome of the modal itself.
    footerHtml += '<button onclick="'+closeJs+exportLabel+'()" class="pm-btn-primary is-green">Export Anyway</button>';
  }
  footerHtml += '</div>';
  // Wrap the whole thing in the canonical pm chrome (p-green variant)
  // so the dialog matches Quick Setup / Help / Add Destination / the
  // export modals visually.
  panel.innerHTML = '<div class="pm p-green" style="padding:18px">'
                  + '<div class="pm-hdr">'
                  +   '<div class="pm-strip"></div>'
                  +   '<h3>Pre-Export Check</h3>'
                  +   '<div class="pm-dot"></div>'
                  +   '<button class="pm-close" onclick="'+closeJs+'" title="Close" aria-label="Close"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/></svg></button>'
                  + '</div>'
                  + bodyHtml
                  + footerHtml
                  + '</div>';
  // Show the centred panel + dim the page so the warning is impossible
  // to miss. Backdrop click-outside dismisses (same as Close button).
  const backdrop=document.getElementById('validation-backdrop');
  if(backdrop) backdrop.style.display='block';
  panel.style.display='block';
}

function exportExcel(){
  runExportWithValidation(_doExportExcel,'_doExportExcel');
}
function _setPdfTheme(theme){
  // Visually mark the active pill + persist in window._pdfPendingTheme
  // for _pdfConfirmExport to read. Light = current behavior (default).
  window._pdfPendingTheme = theme;
  document.querySelectorAll('[data-pdf-theme]').forEach(btn => { btn.classList.toggle('on', btn.dataset.pdfTheme === theme); });
  // 16fj: a class toggle is not a childList mutation, so the segmented-pill
  // observer never saw it — ask the thumb engine to slide explicitly.
  if(typeof _segScheduleMount==='function') _segScheduleMount();
}
function exportLookBook(){
  if(typeof presets==='undefined' || !presets.length){ openPdfExportModal(); return; }   /* the window says "Nothing to export" itself */
  runExportWithValidation(openPdfExportModal,'openPdfExportModal',_lbLookBookCheck);
}
function openPdfExportModal(){
  if(!presets.length){
    if(typeof showAlert==='function') showAlert({variant:'warning',title:'Nothing to export',message:'Add some presets first.'});
    return;
  }
  // Prefill the form from window._pdfOpts (last-used) or defaults.
  // 2026-06-02: defaults for the 4 Detail toggles now mirror the home
  // page Advanced menu (so a fresh layout without any advanced features
  // enabled won't include AOI/Blend/Dead in the PDF, and the false
  // positive of Dead Space rendering on un-moved tiles goes away).
  // Crop defaults ON only when at least one preset has actual crop data.
  const _advState = (typeof _advLoad === 'function') ? _advLoad() : {};
  const _hasCropData = (function(){
    if(typeof presets === 'undefined' || !Array.isArray(presets)) return false;
    for(const p of presets){
      if(!p) continue;
      if(p.layerFx && Object.keys(p.layerFx).some(k=>Object.keys(p.layerFx[k]||{}).length)) return true;   // 16fo
      if(!p.crops) continue;
      for(const sid in p.crops){
        const byLayer = p.crops[sid];
        for(const n in byLayer){
          const c = byLayer[n] || {};
          if(c.t || c.b || c.l || c.r) return true;
        }
      }
    }
    return false;
  })();
  const o = window._pdfOpts || {
    includeCover:true, includeTOC:true, includeSources:true,
    includeDests:true, includePresets:true, includeSummary:true,
    showAOI:   _advState.aoi   === 'shown',
    showCrop:  _hasCropData,
    showBlend: _advState.blend === 'shown',
    showDead:  _advState.dead  === 'shown',
    showWire:  true,
    theme:'light', version:'V1'
  };
  const set = (id, val) => { const el=document.getElementById(id); if(el) el.checked = !!val; };
  set('pdf-opt-cover',   o.includeCover);
  set('pdf-opt-toc',     o.includeTOC);
  set('pdf-opt-sources', o.includeSources);
  set('pdf-opt-dests',   o.includeDests);
  set('pdf-opt-presets', o.includePresets);
  set('pdf-opt-summary', o.includeSummary);
  set('pdf-opt-aoi',     o.showAOI);
  /* 16mg-aoioff: off means off. With AOI Overlays off no AOI prints, whatever the last export ticked: the tick is greyed and a note counts the show's AOIs that are not in effect */
  { const _aoiOff = _advState.aoi !== 'shown'; let _aoiN = 0;
    (presets || []).forEach(p => { Object.keys((p && p.aoi) || {}).forEach(k => { if (p.aoi[k] && p.aoi[k].enabled) _aoiN++; }); });
    const aoiEl = document.getElementById('pdf-opt-aoi'); if (aoiEl) { aoiEl.disabled = _aoiOff; if (_aoiOff) aoiEl.checked = false; if (aoiEl.parentElement) aoiEl.parentElement.style.opacity = _aoiOff ? '.45' : ''; }
    const note = document.getElementById('pdf-opt-aoi-note');
    if (note) { note.textContent = (_aoiOff && _aoiN) ? ("AOI Overlays is off in Modifiers: the show's " + _aoiN + (_aoiN === 1 ? " AOI is" : " AOIs are") + " not in effect and will not print.") : ""; note.style.display = (_aoiOff && _aoiN) ? 'block' : 'none'; } }
  set('pdf-opt-crop',    o.showCrop);
  set('pdf-opt-blend',   o.showBlend != null ? o.showBlend : true);
  set('pdf-opt-dead',    o.showDead  != null ? o.showDead  : true);
  set('pdf-opt-wire',    o.showWire  != null ? o.showWire  : true);
  // 16ez: Simple / Advanced for the Look Book's wire page — defaults to the view on screen.
  const wireViewSaved = o.wireView || ((wireSettings && wireSettings.wireView === 'advanced') ? 'advanced' : 'simple');
  const wvS = document.getElementById('pdf-opt-wire-view-simple'), wvA = document.getElementById('pdf-opt-wire-view-advanced');
  if(wvS && wvA){ wvS.checked = (wireViewSaved !== 'advanced'); wvA.checked = (wireViewSaved === 'advanced'); }
  // Dim the Wire view row when "Wire Diagram" is unchecked.
  const wireOptEl = document.getElementById('pdf-opt-wire');
  const wireStyleRow = document.getElementById('pdf-opt-wire-style-row');
  if(wireOptEl && wireStyleRow){
    wireStyleRow.style.opacity = wireOptEl.checked ? '1' : '.4';
    wireStyleRow.style.pointerEvents = wireOptEl.checked ? 'auto' : 'none';
  }
  // Prefill the theme toggle pill (default 'light' = current behavior)
  _setPdfTheme(o.theme === 'dark' ? 'dark' : 'light');
  const vEl = document.getElementById('pdf-opt-version');
  if(vEl) vEl.value = (o.version==='v1' ? 'V1' : o.version) || 'V1';   // 16gw: capital V (Omar); migrates the old saved default
  document.getElementById('pdf-export-modal').style.display = 'flex';
  if(typeof _segScheduleMount==='function') _segScheduleMount();   // thumb was mounted while hidden → position it now
}
function closePdfExportModal(){
  const el = document.getElementById('pdf-export-modal');
  if(el) el.style.display = 'none';
}

function _pdfConfirmExport(){
  // Read form into window._pdfOpts, close modal, fire export.
  const get = (id) => { const el=document.getElementById(id); return el ? !!el.checked : true; };
  if(!['pdf-opt-cover','pdf-opt-toc','pdf-opt-sources','pdf-opt-dests','pdf-opt-presets','pdf-opt-summary','pdf-opt-wire'].some(get)){ showAlert({variant:'warning',title:'Nothing to export',message:'No page is ticked under Pages to include. Tick the pages you want in the Look Book.'}); return; }   /* 16lr-noneticked (#30, Omar: "the ticks is how the user decideds what gets printed and what doesnt"): nothing ticked, nothing exported; the window stays open */
  const vEl = document.getElementById('pdf-opt-version');
  window._pdfOpts = {
    includeCover:   get('pdf-opt-cover'),
    includeTOC:     get('pdf-opt-toc'),
    includeSources: get('pdf-opt-sources'),
    includeDests:   get('pdf-opt-dests'),
    includePresets: get('pdf-opt-presets'),
    includeSummary: get('pdf-opt-summary'),
    showAOI:        get('pdf-opt-aoi'),
    showCrop:       get('pdf-opt-crop'),
    showBlend:      get('pdf-opt-blend'),
    showDead:       get('pdf-opt-dead'),
    showWire:       get('pdf-opt-wire'),
    wireStyle:      'orthogonal',   /* 16kf: the only cable style */
    wireView:       (function(){
      const o = document.querySelector('input[name="pdf-opt-wire-view"]:checked');
      return o ? o.value : ((wireSettings && wireSettings.wireView === 'advanced') ? 'advanced' : 'simple');
    })(),
    theme:          (window._pdfPendingTheme === 'dark' ? 'dark' : 'light'),
    version:        (vEl && vEl.value.trim()) || 'V1'
  };
  closePdfExportModal();
  exportPDF();
}
// 2026-06-21 StyleSeed: confetti burst on Look Book export (celebrate the
// deliverable). BODY-level position:fixed spans at z-index 99999 so they show
// OVER the export modal that opens. Web Animations API; respects reduced-motion.
function lbConfetti(btn){
  if(!btn) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(typeof document.createElement('span').animate !== 'function') return;
  var r=btn.getBoundingClientRect();
  if(!r.width) return;
  var cx=r.left+r.width/2, cy=r.top+r.height/2, COLORS=['#FF6B6B','#FFD93D','#6C5CE7','#4ECDC4'];
  for(var i=0;i<16;i++){
    var sp=document.createElement('span');
    sp.style.cssText='position:fixed;left:'+cx+'px;top:'+cy+'px;width:8px;height:8px;border-radius:2px;background:'+COLORS[i%4]+';pointer-events:none;z-index:99999';
    var dx=(Math.random()-0.5)*180, dy=(Math.random()-0.5)*180, rot=Math.random()*360;
    var anim=sp.animate(
      [{transform:'translate(-50%,-50%) rotate(0deg)',opacity:1},
       {transform:'translate(calc(-50% + '+dx+'px), calc(-50% + '+dy+'px)) rotate('+rot+'deg)',opacity:0}],
      {duration:800, easing:'cubic-bezier(.2,.7,.3,1)'});
    (function(el){ anim.onfinish=function(){ if(el.parentNode) el.parentNode.removeChild(el); }; })(sp);
    document.body.appendChild(sp);
  }
}
