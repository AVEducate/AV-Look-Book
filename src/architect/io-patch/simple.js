/* ═══ architect/io-patch/simple.js ═══ I/O Patch, what happens: the card grid ═══ */
/* a Wire card function (the thumbnail, the colour swatch / shuffle) ends in _wireRender(); with Wire closed and the I/O
   Patch open, the grid redraws after it (once, on the next tick), so the card shows the picture / colour at once */
var _iogWirePend=false;
// 2026-06-16: scheduleRender() rebuilds ONLY the Video Presets canvas/table, NOT the
// I/O Patch overlay. After a bulk data swap (load / undo / redo) the open
// overlay would keep showing the PREVIOUS file's source/dest rows. Refresh it.
function _sysRefreshIfOpen(){
  var _ov=document.getElementById('sys-overlay');
  if(_ov && _ov.classList.contains('open') && typeof _sysRender==='function'){ _sysRender(); if(document.getElementById('sys-bk-overlay')&&typeof _ioBackupRender==='function'){ _ioBk={primary:'',backup:''}; _ioBackupRender(); } }
}

function _sysRender(){
  _lbcAfterSys();   /* 16lc-vpcards: made from a Wire / Video Presets card: that page redraws too */
  _ioRenderTabs();   // 16hm: Simple / Advanced toggle in the page bar
  const _ov=document.getElementById('sys-overlay'); if(_ov) _ov.classList.toggle('io-advanced', ioAdvanced.view==='advanced');
  _ioAdvFollowShow();   /* ghost-rows (16kt): page 1 follows the show on every I/O Patch draw, whatever view or page tab is open; not an edit */
  if(ioAdvanced.view==='advanced'){ _ioRenderAdvanced(); return; }
  // Retroactive sync: any source in sources[] without a customLibrary
  // entry gets one, so it's pickable on the Video Presets.
  _sysSyncAllSourcesToCustomLibrary();
  _sysEnsureAutoPairs();   // 16jh: PBP A / GFX A bring their B
  _ioAdvTwinCatchUp();   /* excel-tab-fix (16kt): an I/O-only row page 1 created and its page-1 row brought together on this draw as well, not an edit */
  // ── Sources ──
  const sourceNames=_sysIoSources();   /* 16lo-delwin */
  const srcRows=document.getElementById('sys-src-rows');
  if(srcRows){
    if(sourceNames.length===0){
      srcRows.innerHTML='<div class="sys-empty-row">No sources discovered yet, sources are auto-detected from preset layer content, backgrounds, and AUX/DSM assignments.</div>';
    } else {
      srcRows.innerHTML=_sysGlobalRowHtml('src')+sourceNames.map((nm,i)=>{
        const meta=_sysGetSourceMeta(nm);
        const _mraw=_sysMachineRaw(meta);
        const _mcustom=(_mraw==='Custom');
        const displayNotes=meta.notes||'';   /* source-notes (decision 30): the source's own note, never a BG destination's */
        return _sysRowHtml({
          icon:'S'+(i+1),
          name:nm,
          conn:meta.connectorType||'',
          typeRaw:_mraw, typeLabel:_mcustom?(meta.customType||''):_mraw, typeClass:_sysMachineClass(meta), isCustomType:_mcustom, customVal:meta.customType||'',
          res:meta.resolution||'',
          notes:displayNotes,
          kind:'src',
          id:nm
        });
      }).join('');
    }
  }
  // ── Destinations ──
  const dstRows=document.getElementById('sys-dst-rows');
  if(dstRows){
    let rows='';
    if(typeof screens!=='undefined'&&Array.isArray(screens)){
      screens.forEach((s,i)=>{   /* 16kx-r3 (K): numbered without the backdrops (Omar: "no number count drops by one"), one number per destination in the whole show */
        if(_bdIs(s)) return;   /* 16kx-backdrop: not in the I/O Patch */
        rows+=_sysRowHtml({
          icon:'D'+_bdNo(s),iconClass:'dest',name:s.name||'',
          conn:s.connectorType||'',typeRaw:_sysDeviceRaw(s),typeLabel:(s.deviceType==='Custom')?(s.customType||''):_sysDeviceRaw(s),typeClass:_sysDeviceClass(s),isCustomType:(s.deviceType==='Custom'),customVal:s.customType||'',
          res:(s.w&&s.h)?(s.w+'x'+s.h):'',notes:s.notes||'',
          kind:'dest',id:s.id
        });
      });
    }
    if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
      dsms.forEach((d,i)=>{
        const dType=_sysResolveDsmType(d);
        const dTypeClass=(dType==='DSM')?'dsm':'aux';
        rows+=_sysRowHtml({
          icon:'A'+(i+1),iconClass:'aux',name:d.name||'',
          conn:d.connectorType||'',typeRaw:_sysDeviceRaw(d),typeLabel:(d.deviceType==='Custom')?(d.customType||''):_sysDeviceRaw(d),typeClass:_sysDeviceClass(d),isCustomType:(d.deviceType==='Custom'),customVal:d.customType||'',
          res:(d.w&&d.h)?(d.w+'x'+d.h):'',notes:d.notes||'',
          kind:'aux',id:d.id
        });
      });
    }
    if(typeof ioDests!=='undefined'&&Array.isArray(ioDests)){
      ioDests.forEach((d,i)=>{
        const _ior=(typeof _sysDeviceRaw==='function')?_sysDeviceRaw(d):'';
        rows+=_sysRowHtml({
          icon:'IO',iconClass:'iodest',name:d.name||'',
          conn:d.connectorType||'',typeRaw:_ior,typeLabel:(d.deviceType==='Custom')?(d.customType||''):_ior,typeClass:(typeof _sysDeviceClass==='function')?_sysDeviceClass(d):'',isCustomType:(d.deviceType==='Custom'),customVal:d.customType||'',
          res:(d.w&&d.h)?(d.w+'x'+d.h):'',notes:d.notes||'',
          kind:'iodest',id:d.id
        });
      });
    }
    dstRows.innerHTML=(rows?_sysGlobalRowHtml('dst'):'')+(rows||'<div class="sys-empty-row">No destinations yet, add destinations or AUXes to see them here.</div>');
  }
  // ── Multiviewer zone (pinned below add buttons) ──
  // Auto-restore a default MV if the array is empty — every show keeps
  // at least one MV per the original design rule.
  if(typeof multiviewers==='undefined'||!Array.isArray(multiviewers)) multiviewers=[];
  if(multiviewers.length===0){
    _lbNotAChange(function(){ multiviewers.push({id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor · not on canvas',mvPic:_mvPicRandom()}); });   /* unsaved-16kr2: a show that was opened clean stays clean; after deleting the last MV the show is already unsaved */
  }
  const mvZone=document.getElementById('sys-mv-zone');
  if(mvZone){
    let mvRows='';
    multiviewers.forEach((m,i)=>{
      const html=_sysRowHtml({
        icon:'MV',iconClass:'mv',name:m.name||'',
        conn:m.connectorType||'',typeRaw:_sysDeviceRaw(m),typeLabel:(m.deviceType==='Custom')?(m.customType||''):_sysDeviceRaw(m),typeClass:_sysDeviceClass(m),isCustomType:(m.deviceType==='Custom'),customVal:m.customType||'',
        res:m.resolution||'',notes:m.notes||'',
        kind:'mv',id:m.id
      });
      // Add the sys-mv-row class for the dashed-top separator look
      mvRows+=html.replace('<div class="sys-row">','<div class="sys-row sys-mv-row">');
    });
    mvZone.innerHTML=mvRows;
  }
  // ── Counts ──
  const sCount=sourceNames.length;
  const dCount=(typeof screens!=='undefined'?_bdNoBd(screens).length:0);
  const aCount=(typeof dsms!=='undefined'?dsms.length:0);
  const mCount=(typeof multiviewers!=='undefined'?multiviewers.length:0);
  let auxOnly=0,dsmOnly=0;
  if(typeof dsms!=='undefined'&&Array.isArray(dsms)){
    dsms.forEach(d=>{if(_sysResolveDsmType(d)==='DSM')dsmOnly++;else auxOnly++;});
  }
  const dsmAuxLabel=(dsmOnly&&auxOnly)?(auxOnly+' AUX · '+dsmOnly+' DSM')
                  :(dsmOnly?(dsmOnly+' DSM'):(auxOnly+' AUX'));
  const total=dCount+aCount+mCount;
  const setText=(id,html)=>{const e=document.getElementById(id);if(e)e.innerHTML=html;};
  setText('sys-src-count', sCount+' total');
  setText('sys-dst-count', total+' total · '+dCount+' destination · '+dsmAuxLabel+' · '+mCount+' MV');
  setText('sys-sum-src', sCount+' <span class="small">total</span>');
  setText('sys-sum-dst', total+' <span class="small">('+dCount+' destination · '+dsmAuxLabel+' · '+mCount+' MV)</span>');
  setText('sys-mv-count', mCount+' <span class="small">'+(mCount===1?'default':'total')+'</span>');
  _iogRender();   /* 16ky-iogrid: Simple draws the card grid (the table's containers are gone, so the table code above draws nothing) */
  // Mobile I/O Patch reuses this same model + the desktop pickers; refresh
  // the card view after any picker pick / rename updates the data.
}
function _lbAddOptions(sec){
  const w={ src:'source', dst:'destination', aux:'AUX' }[sec]||'item';
  return [{ value:'new', label:'New '+w }, { group:'Not on the I/O Patch' }].concat(_lbAddOff(sec));
}
/* 16ky-r2b (Omar: "Yes"): Remove in the Destinations title lists that section's items only (the destinations the grid
   shows and the I/O-only destinations, never an AUX): the Remove Destination window, filtered */
function _iogRmDest(){ _sysOpenRemoveDestModal('dst'); }
function _iogAfterWire(){
  if(_iogWirePend) return; const w=document.getElementById('wire-overlay'), s=document.getElementById('sys-overlay');
  if((w&&w.style.display==='flex')||!s||!s.classList.contains('open')||!document.getElementById('io-grid')||(typeof ioAdvanced==='object'&&ioAdvanced&&ioAdvanced.view==='advanced')) return;
  _iogWirePend=true; setTimeout(function(){ _iogWirePend=false; if(s.classList.contains('open')) _sysRender(); },0);
}
