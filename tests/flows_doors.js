// Functions no button of the app has reached for a long time (gone from src/ on 2026-12-14) that older checks still call: a destination's or an AUX's name
// in one preset only (setScreenName, setDSMName), the I/O Patch's old scope switch, the old click on Advanced's canvas, the CSV export without a button. Word for word as they were, only
// for those checks. Loaded into the page by run_smoke.mjs before the checks; the app knows nothing of it.
function _doExportCSV(){
  try{
    const show=showInfo('name')||'Show';
    const activeDSMs=dsms.filter(d=>presets.some(p=>getDSMOn(p.id,d.id)));
    const rows=[];
    // Header block
    rows.push([show]);
    rows.push(['Exported:',new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})]);
    rows.push([]);
    // Column headers — row 1: grouping
    rows.push(['P#','Show Moment','Notes','Resolution',
      ...screens.map(s=>s.name),
      ...activeDSMs.map(d=>d.name)]);
    // Column headers — row 2: resolution per screen
    rows.push(['','','','Canvas: '+showInfo('w')+'x'+showInfo('h'),
      ...screens.map(s=>{
        const chk=checkRes(s);
        if(_bdIs(s)) return _bdSizeTxt(s);   /* 16kx-backdrop */
        return s.w+'x'+s.h+(chk.ok===true||chk.approved?'':' ⚠');
      }),
      ...activeDSMs.map(d=>d.w+'x'+d.h)]);
    rows.push([]);
    // Preset rows
    presets.forEach(p=>{
      rows.push([
        p.code,
        p.name,
        p.notes||'',
        '',
        ...screens.map(s=>{
          if(_bdIs(s)) return 'BACKDROP';   /* 16kx-backdrop */
          const lnums=getLayerNums(p.id).filter(n=>getL(p.id,s.id,n));
          const bgName=getBgName(p.id,s.id);
          const aoi=getAOI(p.id,s.id);
          const parts=[];
          // Lead with the content typed in the NAME column (BG name).
          if(bgName) parts.push(bgName);
          lnums.forEach(n=>{
            const v=getL(p.id,s.id,n);
            const lsz=getLayerSize(p.id,s.id,n);
            const crop=getCrop(p.id,s.id,n);
            let entry='L'+n+':'+v;
            const _sw=parseInt(s.w)||1,_sh=parseInt(s.h)||1;
            const _vs=_layerVisibleSize(p.id,s.id,n,_sw,_sh,lsz?lsz.wf:0.5,lsz?lsz.hf:0.5);
            if(lsz) entry+=' ('+Math.round(_vs.w/_sw*100)+'%×'+Math.round(_vs.h/_sh*100)+'%)';
            const hasCrop=crop&&(crop.t||crop.b||crop.l||crop.r);
            if(hasCrop){
              const _lw=Math.round(_sw*(lsz?lsz.wf:0.5)),_lh=Math.round(_sh*(lsz?lsz.hf:0.5));
              entry+=' [crop T'+Math.round((crop.t||0)*_lh/100)+' B'+Math.round((crop.b||0)*_lh/100)+' L'+Math.round((crop.l||0)*_lw/100)+' R'+Math.round((crop.r||0)*_lw/100)+'px → '+_vs.w+'x'+_vs.h+']';
            }
            const _fxC=_lfxSummary(p.id,s.id,n); if(_fxC) entry+=' {'+_fxC+'}';
            parts.push(entry);
          });
          if(aoi) parts.push('AOI:'+aoi.w+'x'+aoi.h+'@'+aoi.x+','+aoi.y);
          // Empty cell = show the screen name (its default state), not a placeholder dash
          return parts.join(' | ')||s.name;
        }),
        ...activeDSMs.map(d=>{
          if(!getDSMOn(p.id,d.id)) return '';
          const content=getDSMContent(p.id,d.id);
          return content?content:'ON';
        })
      ]);
    });
    const csv=rows.map(r=>r.map(cell=>{const q='"';return q+String(cell).replace(/"/g,q+q)+q;}).join(',')).join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    dl(blob,showFileName('destination_combinations')+'.csv');
  }catch(err){showAlert({variant:'error',title:'Couldn’t finish the export',message:'Something went wrong while building the file. Try again, the console has the details if it keeps happening.\n\n'+err.message});}
}
function fsBoxClick(e,pid,sid){
  e.stopPropagation();
  if(_fsPanning||_fsSpaceDown||_fsDraggingScreen) return;
  if(e.target.closest('.move-symbol')) return;

  if(sel&&sel.pid===pid&&sel.sid===sid){
    if(_moveSel&&_moveSel.sid===sid&&_moveSel.pid===pid){
      hideMoveSymbol();
      doSelect(null,null);
    } else {
      showMoveSymbol(pid,sid);
    }
  } else {
    hideMoveSymbol();
    doSelect(pid,sid);
    showMoveSymbol(pid,sid);
  }
  selLayer=null;
  renderFsPanel();
}
let _fsDraggingScreen=false;
function _sysSetScope(section, mode){
  if(!_sysScope) _sysScope={src:'global',dst:'global'};
  _sysScope[section]=mode;
  _sysUpdateScopePill(section);
}
function _sysUpdateScopePill(section){
  var el=document.getElementById('sys-scope-'+section);
  if(!el) return;
  var g=!(_sysScope&&_sysScope[section]==='local');
  var segs=el.querySelectorAll('[data-scope]');
  if(segs.length){ segs.forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-scope')===(g?'global':'local')); }); return; }
  el.classList.toggle('global',g);
  el.classList.toggle('local',!g);
  el.textContent=g?'Globally':'Only Here';
}
function setScreenName(pid, sid, name){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  const s=screens.find(x=>x.id===sid);if(!s)return;
  if(!p.screenName)p.screenName={};
  const trimmed=name.trim();
  if(trimmed&&trimmed!==s.name){
    p.screenName[sid]=trimmed;
  } else {
    delete p.screenName[sid]; // revert to global
  }
}
function setDSMName(pid, dsmId, name){
  const p=presets.find(x=>x.id===pid);if(!p)return;
  if(!p.dsmName)p.dsmName={};
  if(name&&name.trim()&&name.trim()!==dsms.find(x=>x.id===dsmId)?.name){
    p.dsmName[dsmId]=name.trim();
  } else {
    delete p.dsmName[dsmId]; // revert to global
  }
}
'ready';
