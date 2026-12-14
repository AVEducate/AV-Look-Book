/* ═══ exports/io-excel.js ═══ the I/O Patch Excel ═══ */
function _rfNum(v){ const s=_rfNorm(v); return s?Number(s):''; }   /* the I/O Excel cell: a number */
// One sheet per Advanced page for Export I/O (same columns and style indices as the main sheet)
function _ioAdvSheet(pg, showRaw){
  const rows=[], styles=[];
  const _srcs=(pg.sources||[]).filter(_ioAdvRowPrints), _dsts=(pg.dests||[]).filter(_ioAdvRowPrints), _mvs=(pg.mvs||[]).filter(_ioAdvRowPrints);   /* ghost-rows (16kt): a gone row is not printed; P / B read from the printed rows */
  rows.push([(pg.name||'Page')+', '+(showRaw||'Untitled Show')]); styles.push([8]);
  rows.push(['Exported '+new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})]); styles.push([9]);
  rows.push([]); styles.push([]);
  rows.push(['SOURCES']); styles.push([1]);
  rows.push(['Slot','Connector','P/B','Source Name','Type','Resolution','Refresh','Notes']); styles.push([1,1,1,1,1,1,1,1]);   /* 16kz-refresh (R3) */   // 16ix: P = primary, B = backup
  if(!_srcs.length){ rows.push(['','','','(no sources on this page)','','','','']); styles.push([7,7,7,7,7,7,7,7]); }
  _srcs.forEach(function(r,i){ const raw=_sysMachineRaw(r); rows.push([_lbnRowSlot(pg,'src',r,'Source '+(i+1)), r.connectorType||'', _ioBkPB(_srcs,r), r.name||'', (r.type==='Custom')?(r.customType||''):raw, r.resolution||'', _rfNum(r.refresh), r.notes||'']); styles.push([4,7,7,5,7,7,7,6]); });
  rows.push([]); styles.push([]);
  rows.push(['DESTINATIONS']); styles.push([1]);
  rows.push(['Slot','Connector','','Destination Name','Type','Resolution','Refresh','Notes']); styles.push([1,1,1,1,1,1,1,1]);
  if(!_dsts.length){ rows.push(['','','','(no destinations on this page)','','','','']); styles.push([7,7,7,7,7,7,7,7]); }
  _dsts.forEach(function(r,i){ const raw=_sysDeviceRaw(r); rows.push([_lbnRowSlot(pg,'dst',r,'Destination '+(i+1)), r.connectorType||'', '', r.name||'', (r.deviceType==='Custom')?(r.customType||''):raw, r.resolution||'', _rfNum(r.refresh), r.notes||'']); styles.push([2,7,7,5,7,7,7,6]); });
  _mvs.forEach(function(r,i){ const raw=_sysDeviceRaw(r); rows.push(['Multiviewer '+(i+1), r.connectorType||'MV', '', r.name||'', (r.deviceType==='Custom')?(r.customType||''):raw, r.resolution||'', _rfNum(r.refresh), r.notes||'']); styles.push([3,7,7,5,7,7,7,6]); });
  return { rows:rows, styles:styles };
}

// ── Export I/O as styled .xlsx (matches the home-page Excel theme) ────
// Uses the existing _buildXlsx pipeline so styling, fonts, and download
// flow match the main Look Book export. Slot column uses full names
// (Source 1, Destination 1, AUX 1, Multiviewer 1).
//
// Style indices reused from _xlsxStylesXml:
//   1 = dark header (white on dark navy)         — section headers + col headers
//   2 = orange destination header                 — Destination slot cells
//   3 = amber DSM header                          — AUX + Multiviewer slot cells
//   4 = orange code cell (bold, soft-orange bg)   — Source slot cells
//   5 = preset-name style (bold)                  — Name column
//   6 = italic grey notes                         — Notes column
//   7 = body cell (default, wrap, top)            — Connector / Type / Resolution
//   8 = title (large bold)                        — Show title row
//   9 = italic grey "Exported …" line             — Date row
function _sysExportIOExcel(){
  try{
    const showRaw=(document.getElementById('show-name')&&document.getElementById('show-name').value)||'Untitled Show';
    const rows=[];
    const styles=[];

    // Title + meta
    rows.push(['Video I/O, '+showRaw]); styles.push([8]);
    rows.push(['Exported '+new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})]); styles.push([9]);
    rows.push([]); styles.push([]);

    // ── SOURCES section ─────────────────────────────────────────
    rows.push(['SOURCES']); styles.push([1]);
    rows.push(['Slot','Connector','Source Name','Type','Resolution','Refresh','Notes']);   /* 16kz-refresh (R3): Refresh after Resolution */
    styles.push([1,1,1,1,1,1,1]);

    const sourceNames=(typeof _sysDiscoverSources==='function')?_sysIoSources():[];   /* 16lo-delwin */
    if(sourceNames.length===0){
      rows.push(['','','(no sources discovered yet)','','','','']);
      styles.push([7,7,7,7,7,7,7]);
    } else {
      sourceNames.forEach(function(nm,i){
        const meta=(typeof _sysGetSourceMeta==='function')?_sysGetSourceMeta(nm):{};
        const _mr=(typeof _sysMachineRaw==='function')?_sysMachineRaw(meta):'';
        const displayType=_ioBkTypeText(nm,(_mr==='Custom')?(meta.customType||''):_mr);   /* excel-tab-32: Backup of <primary>, as the Look Book prints it */
        let notes=meta.notes||'';
        /* source-notes (decision 30): the source's own note; the old rule printed the first BG destination's */
        rows.push([
          'Source '+_lbnSrcNo(nm),   /* 16lc-vpcards-fix (E2) */
          meta.connectorType||'',
          nm,
          displayType,
          meta.resolution||'',
          _rfNum(meta.refresh),
          notes
        ]);
        styles.push([4,7,5,7,7,7,6]);
      });
    }
    rows.push([]); styles.push([]);

    // ── DESTINATIONS section ────────────────────────────────────
    rows.push(['DESTINATIONS']); styles.push([1]);
    rows.push(['Slot','Connector','Destination Name','Type','Resolution','Refresh','Notes']);
    styles.push([1,1,1,1,1,1,1]);

    let anyDest=false;
    if(typeof screens!=='undefined'&&Array.isArray(screens)){
      _lbnSortOut('dst',screens).forEach(function(s,i){   /* 16kx-r3 (K): numbered without the backdrops (Omar: "no number count drops by one"), one number per destination in the whole show. 16lc-vpcards-fix (E2): in number order */
        if(_bdIs(s)) return;   /* 16kx-backdrop: not in the I/O Excel */
        if(_outIoOff(s)) return;   /* 16lo-delwin */
        anyDest=true;
        const _sd=(typeof _sysDeviceRaw==='function')?_sysDeviceRaw(s):'';
        rows.push([
          'Destination '+_bdNo(s),
          s.connectorType||'',
          s.name||'',
          (_sd==='Custom')?(s.customType||''):_sd,
          (s.w&&s.h)?(s.w+'x'+s.h):'',
          _rfNum(s.refresh),
          s.notes||''
        ]);
        styles.push([2,7,5,7,7,7,6]);
      });
    }
    if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
      _lbnSortOut('aux',dsms.filter(Boolean)).forEach(function(d,i){   /* 16lc-vpcards-fix (E2) */
        if(_outIoOff(d)) return;   /* 16lo-delwin */
        anyDest=true;
        const dType=(typeof _sysDeviceRaw==='function')?(_sysDeviceRaw(d)==='Custom'?(d.customType||''):_sysDeviceRaw(d)):'';
        rows.push([
          'AUX '+_lbnOutNo('aux',d),
          d.connectorType||'',
          d.name||'',
          dType,
          (d.w&&d.h)?(d.w+'x'+d.h):'',
          _rfNum(d.refresh),
          d.notes||''
        ]);
        styles.push([3,7,5,7,7,7,6]);
      });
    }
    _lbhcIoOuts(true).forEach(function(d,i){   /* 16lp-wirecards: the I/O-only AUX, right after the AUX rows */
      anyDest=true;
      const _iod=(typeof _sysDeviceRaw==='function')?_sysDeviceRaw(d):'';
      rows.push(['I/O AUX '+(i+1), d.connectorType||'', d.name||'', (_iod==='Custom')?(d.customType||''):_iod, (d.w&&d.h)?(d.w+'x'+d.h):'', _rfNum(d.refresh), d.notes||'']);
      styles.push([2,7,5,7,7,7,6]);
    });
    if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)){   /* excel-tab-32: the I/O-only destinations, after AUX as on the screen */
      _lbhcIoOuts(false).forEach(function(d,i){   /* 16lp-wirecards */
        anyDest=true;
        const _iod=(typeof _sysDeviceRaw==='function')?_sysDeviceRaw(d):'';
        rows.push([
          'I/O Dest '+(i+1),
          d.connectorType||'',
          d.name||'',
          (_iod==='Custom')?(d.customType||''):_iod,
          (d.w&&d.h)?(d.w+'x'+d.h):'',
          _rfNum(d.refresh),
          d.notes||''
        ]);
        styles.push([2,7,5,7,7,7,6]);
      });
    }
    if(typeof multiviewers!=='undefined'&&Array.isArray(multiviewers)){
      multiviewers.forEach(function(m,i){
        anyDest=true;
        const _md=(typeof _sysDeviceRaw==='function')?_sysDeviceRaw(m):'';
        rows.push([
          'Multiviewer '+(i+1),
          m.connectorType||'MV',
          m.name||'',
          (_md==='Custom')?(m.customType||''):_md,
          m.resolution||'',
          _rfNum(m.refresh),
          m.notes||''
        ]);
        styles.push([3,7,5,7,7,7,6]);
      });
    }
    if(!anyDest){
      rows.push(['','','(no destinations yet)','','','','']);
      styles.push([7,7,7,7,7,7,7]);
    }

    // Column widths (Excel character units) — Slot wide enough for
    // "Multiviewer 99", Name and Notes generous, Connector/Type/Res tight.
    const colWidths=[16,16,28,18,14,10,36];   /* 16kz-refresh (R3): the Refresh column */
    // Row heights — title + section headers a touch taller
    const rowHeights={0:24,1:16};

    if(typeof _ioAdvFollowShow==='function') _ioAdvFollowShow();   /* ghost-rows (16kt): page 1 follows the show before it is printed, whatever view or page tab is open */
    // 16hm: every Advanced page with rows becomes its own sheet, named after the page
    const advSheets=(ioAdvanced&&Array.isArray(ioAdvanced.pages))?ioAdvanced.pages.filter(_ioAdvPageUsed).map(function(p){ const sh=_ioAdvSheet(p, showRaw); return {name:p.name, rows:sh.rows, styles:sh.styles, colWidths:[16,16,6,28,18,14,10,36], rowHeights:rowHeights};   /* 16kz-refresh (R3): an Advanced page's own widths (its P/B column shifted the shared ones by one) */ }):[];
    const blob=advSheets.length ? _buildXlsxMulti([_xlsxCoverSheet('I/O PATCH'),{name:'Video I-O', rows:rows, styles:styles, colWidths:colWidths, rowHeights:rowHeights}].concat(advSheets)) : _buildXlsx(rows,styles,colWidths,rowHeights,'Video I-O','I/O PATCH');
    dl(blob,showFileName('video-io')+'.xlsx');
  } catch(err){
    if(typeof showAlert==='function'){
      showAlert({variant:'error',title:'Couldn’t finish the export',message:'Something went wrong while building the file. Try again, if it keeps happening, the browser console has the details.\n\n'+(err.message||String(err))});
    } else {
      alert('Export failed: '+(err.message||err));
    }
  }
}
