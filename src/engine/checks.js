/* ═══ engine/checks.js ═══ the checks before an export, and what a value prints as ═══ */

// DCI 4K threshold — per-screen warning above this
const DCI_4K_W=4096, DCI_4K_H=2160;
function checkRes(s){
  if(_bdIs(s)) return {ok:true,warning:null,label:'Backdrop',approved:true};   /* 16kx-backdrop: no resolution, nothing to warn about */
  const w=parseInt(s.w), h=parseInt(s.h);
  // Exact match in library
  const exact=RES_STANDARDS.find(r=>r.w===w&&r.h===h);
  if(exact) return {ok:true,warning:null,label:exact.label+' ('+exact.std+')',approved:true};
  // Above DCI 4K threshold
  if(w>DCI_4K_W||h>DCI_4K_H) return {ok:'warn',warning:'Above DCI 4K, verify EDID support with engineer',label:'Custom >4K',approved:_resApproved(s)};   /* 16lq-approval */
  // Non-standard but within range
  return {ok:'warn',warning:'Non-standard resolution, not in SMPTE/VESA library. Verify EDID with engineer.',label:'Custom',approved:_resApproved(s)};   /* 16lq-approval */
}
// One-line human summary for the look book / Excel / CSV ('' when default).
function _lfxSummary(pid,sid,n){
  const p=presets.find(x=>x.id===pid);
  if(!(p&&p.layerFx&&p.layerFx[sid]&&p.layerFx[sid][n])) return '';
  const fx=getLayerFx(pid,sid,n), parts=[];
  const pc=v=>Math.round(v/256*100)+'%';
  if(fx.op<256) parts.push('Opacity '+pc(fx.op)+' ('+fx.op+'/256)');
  if(fx.flipH) parts.push('Flip H');
  if(fx.flipV) parts.push('Flip V');
  if(fx.edge.on) parts.push('Border '+fx.edge.h+'\u00d7'+fx.edge.v+'px '+fx.edge.color+(fx.edge.op<256?' @'+pc(fx.edge.op):'')+(fx.edge.round?' r'+fx.edge.radius:''));
  if(fx.shadow.on) parts.push('Shadow '+(fx.shadow.x>=0?'+':'')+fx.shadow.x+','+(fx.shadow.y>=0?'+':'')+fx.shadow.y+'px '+fx.shadow.color+(fx.shadow.op<256?' @'+pc(fx.shadow.op):''));
  return parts.join(' \u00b7 ');
}
/* Type column text for print: the machine type, then the backup link when there is one. */
function _ioBkTypeText(name,typeText){ const p=_ioBkPrimaryNameFor(name); return p?((typeText?typeText+' \u00b7 ':'')+'Backup of '+p):(typeText||''); }

// ── Option C: Preflight validation ───────────────────────────────────────────
function validateProject(){
  const errors=[], warnings=[];
  const showName=document.getElementById('show-name').value.trim();

  // ── Errors (blocking) ────────────────────────────────────────────────────
  if(!showName)
    errors.push('Show name is blank, add a name before exporting');
  if(screens.length===0)
    errors.push('No screens defined, add at least one screen');
  if(presets.length===0)
    errors.push('No presets defined, add at least one preset');

  // ── Warnings (advisory, export still allowed) ────────────────────────────
  screens.forEach(s=>{
    const chk=checkRes(s);
    if(chk.ok!==true&&!chk.approved)   /* 16lq-approval */
      warnings.push('Destination "'+s.name+'": '+chk.warning);
  });

  presets.forEach(p=>{
    const hasAnyLayer=screens.some(s=>!!(typeof getBgName==='function'&&getBgName(p.id,s.id))||getLayerNums(p.id).some(n=>getL(p.id,s.id,n)));
    if(!hasAnyLayer)
      warnings.push('Preset '+p.code+' "'+p.name+'" has no BG and no layers on any destination');
    if(!p.name||!p.name.trim())
      warnings.push('Preset '+p.code+' has no name');
  });

  const cvW=parseInt(document.getElementById('cv-w').value)||0;
  const cvH=parseInt(document.getElementById('cv-h').value)||0;
  const _lrNeed=_lbrCanvasNeed();   /* 16lr-cvcheck: the canvas the destinations need once Fit Canvas has trimmed */
  const actualW=_lrNeed?_lrNeed.w:_bdNoBd(screens).reduce((a,s)=>a+parseInt(s.w),0);
  const actualH=_lrNeed?_lrNeed.h:_bdNoBd(screens).reduce((a,s)=>Math.max(a,parseInt(s.h)),0);   /* 16kx-backdrop */
  if(screens.length>0&&(cvW!==actualW||cvH!==actualH))
    warnings.push('Canvas size ('+cvW+'×'+cvH+') does not match actual screen layout ('+actualW+'×'+actualH+'), consider using Fit Canvas');

  return {errors,warnings};
}

// I/O Patch pre-export validation — splits warnings by section so the
// engineer reads Sources issues vs Destinations issues as separate
// groups. Each warning is colour-tagged with the section name (orange
// for Sources, cyan for Destinations) matching the column-header
// palette in the I/O Patch table itself. Buckets summarise (top 3 +
// "and N more") so a show with 30 unconfigured rows doesn't drown the
// modal.
function _sysValidateIO(){
  const errors=[];
  const warnings=[];
  // ── Sources bucket ────────────────────────────────────────────
  const srcNames=(typeof _sysDiscoverSources==='function')?_sysIoSources():[];   /* 16lo-delwin */
  const srcMissingConn=[];
  const srcMissingRes=[];
  const srcOverCable=[];
  srcNames.forEach(function(nm){
    const meta=(typeof _sysGetSourceMeta==='function')?_sysGetSourceMeta(nm):{};
    if(!meta.connectorType) srcMissingConn.push(nm);
    if(!meta.resolution) srcMissingRes.push(nm);
    if(meta.connectorType && meta.resolution && _sysOverCable(meta.connectorType, meta.resolution, meta.refresh)){   /* 16kz-refresh (R7) */
      srcOverCable.push(nm+' ('+meta.connectorType+' can\'t carry '+meta.resolution+(_rfNorm(meta.refresh)?' at '+_rfNorm(meta.refresh)+' Hz':'')+')');
    }
  });
  // ── Destinations + AUX/DSM bucket (treated together — both are
  // "output" rows in the I/O Patch view) ────────────────────────
  const dstMissingConn=[];
  const dstMissingRes=[];
  const dstOverCable=[];
  if(typeof screens!=='undefined'&&Array.isArray(screens)){
    screens.forEach(function(s){
      if(_bdIs(s)) return;   /* 16kx-backdrop: no connector, no resolution */
      if(_outIoOff(s)) return;   /* 16lo-delwin */
      const label=s.name||s.id;
      if(!s.connectorType) dstMissingConn.push(label);
      const res=(s.w&&s.h)?(s.w+'x'+s.h):'';
      if(!res) dstMissingRes.push(label);
      if(s.connectorType && res && _sysOverCable(s.connectorType, res, s.refresh)){   /* 16kz-refresh (R7) */
        dstOverCable.push(label+' ('+s.connectorType+' can\'t carry '+res+(_rfNorm(s.refresh)?' at '+_rfNorm(s.refresh)+' Hz':'')+')');
      }
    });
  }
  if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
    dsms.forEach(function(d){
      if(_outIoOff(d)) return;   /* 16lo-delwin */
      const dType=(typeof _sysResolveDsmType==='function')?_sysResolveDsmType(d):'AUX';
      const label=dType+' "'+(d.name||d.id)+'"';
      if(!d.connectorType) dstMissingConn.push(label);
      const res=(d.w&&d.h)?(d.w+'x'+d.h):'';
      if(!res) dstMissingRes.push(label);
      if(d.connectorType && res && _sysOverCable(d.connectorType, res, d.refresh)){   /* 16kz-refresh (R7) */
        dstOverCable.push(label+' ('+d.connectorType+' can\'t carry '+res+(_rfNorm(d.refresh)?' at '+_rfNorm(d.refresh)+' Hz':'')+')');
      }
    });
  }
  // Colour-coded section tag — orange = sources palette, cyan =
  // destinations palette, matching the I/O Patch table headers.
  function tag(section){
    const color=(section==='SOURCES')?'#ff8a3d':'var(--n-cyan)';
    return '<span style="display:inline-block;font-size:9px;font-weight:800;letter-spacing:.10em;text-transform:uppercase;color:'+color+';background:rgba('+(section==='SOURCES'?'255,138,61':'var(--n-cyan-rgb)')+',.08);padding:1px 6px;border-radius:3px;margin-right:8px;vertical-align:1px">'+section+'</span>';
  }
  // Lightweight HTML escape for user-supplied names interpolated into
  // the warning HTML.
  function esc(s){return String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));}
  function summarise(items, section, label){
    if(items.length===0) return;
    const safe=items.map(esc);
    if(safe.length<=4){
      warnings.push(tag(section)+label+': '+safe.join(', '));
    } else {
      warnings.push(tag(section)+label+' ('+safe.length+' rows): '+safe.slice(0,3).join(', ')+'; and '+(safe.length-3)+' more.');
    }
  }
  // Empty-inventory heads-up — tagged so the user knows which section
  // is empty without re-reading the sentence.
  if(srcNames.length===0)
    warnings.push(tag('SOURCES')+'No sources discovered, add layers, BGs, or DSM content first, or expect a near-empty sheet.');
  if((typeof screens==='undefined'||_bdNoBd(screens).length===0) && (typeof dsms==='undefined'||dsms.length===0))
    warnings.push(tag('DESTINATIONS')+'No destinations or AUX/DSM yet, the sheet will only list sources.');
  // Sources first, then destinations — groups read top-to-bottom.
  summarise(srcMissingConn, 'SOURCES', 'Missing connector type');
  summarise(srcMissingRes,  'SOURCES', 'Missing resolution');
  summarise(srcOverCable,   'SOURCES', 'Bandwidth over cable');
  summarise(dstMissingConn, 'DESTINATIONS', 'Missing connector type');
  summarise(dstMissingRes,  'DESTINATIONS', 'Missing resolution');
  summarise(dstOverCable,   'DESTINATIONS', 'Bandwidth over cable');
  return {errors:errors, warnings:warnings};
}
/* ══ 16lh-bgtxt (r16lp F3, Omar 2026-10-08: "the look book didnt show any BG information was use, yet the visuals did") ══
   The word the printed Look Book and the cue-sheet Excel give a destination's BG = what the app shows: the layer strip's BG box
   (_lsBgInfo, the same test as the table's BG / Color cell). The name when it has one; else "Image" for a picture (the destination's
   own picture, screen.bg, or the preset's own picture without a library name); else "Color #rrggbb" for the colour the canvas shows;
   else '' (the caller prints its dash as before). getBgName stays the NAME (sources, the pre-export check, the smoke layout); a
   blended slave keeps its "Blended with" line; Wire / I/O exports and the phone are not concerned. ══ */
function _bgPrintName(p,s){ if(!p||!s) return ''; const i=_lsBgInfo(p,s); return (i&&i.has)?(i.label||''):''; }

/* send-check (decision 35): the same check the Excel runs, with every blocking error turned into a warning.
   validateProject() is left alone, so the Excel keeps blocking on a blank show name / no destinations. */
function _lbLookBookCheck(){
  const v=validateProject();
  const soft=(v.errors||[]).map(function(e){
    if(e.indexOf('Show name is blank')===0) return 'Show name is blank, the Look Book will print \u201CUntitled Show\u201D';
    if(e.indexOf('No screens defined')===0) return 'No destinations defined, the Look Book has no canvas to draw';
    return e;
  });
  return { errors:[], warnings:soft.concat(v.warnings||[]) };
}
function _fsSpeedLabel(pct){ const n=Number(pct); if(!isFinite(n)) return '1.0'; if(n===0) return '0'; const x=n/100; return (Math.round(x*100)%100===0)?x.toFixed(1):String(Math.round(x*100)/100); }
