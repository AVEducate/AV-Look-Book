/* ═══ gui/video-presets/aux.js ═══ Video Presets, what is drawn: AUX / DSM boxes and their panel ═══ */



function renderDSMToolbar(p){
  const lbl=_dsmLabel; // global fallback
  const isAux=lbl==='AUX';
  const boxes=dsms.map(d=>{
    const on=getDSMOn(p.id,d.id);
    const _dn=getDSMName(p.id,d.id);
    return `<button class="dsm-toggle${on?' dsm-on':''}"
      onclick="event.stopPropagation();_lbxPill(event,'${p.id}','${d.id}')"
      ondblclick="event.stopPropagation();"
      title="${on?'Turn off':'Turn on'} ${_esc(_dn)} (dbl-click to rename)" aria-label="${on?'Turn off':'Turn on'} ${_esc(_dn)} (dbl-click to rename)">${_esc(_dn)}</button>`;
  }).join('');
  return `<div class="dsm-toolbar">
    <!-- Pill toggle: DSM ↔ AUX -->
    <span class="lb-seg" data-seg="dsm-label" style="margin-right:4px;vertical-align:middle">
      <button type="button" class="lb-seg-btn${isAux?'':' on'}" onclick="event.stopPropagation();actions.setDsmLabel('DSM')" title="Use DSM labels">DSM</button>
      <button type="button" class="lb-seg-btn${isAux?' on':''}" onclick="event.stopPropagation();actions.setDsmLabel('AUX')" title="Use AUX labels">AUX</button>
    </span>
    <div style="width:1px;height:16px;background:rgba(240,192,96,.18);flex-shrink:0;margin-right:2px"></div>
    <button onclick="event.stopPropagation();actions.removeDSM()"
      style="font-size:14px;width:22px;height:22px;border-radius:4px;border:1px solid rgba(255,77,90,.3);background:linear-gradient(180deg,#1a1408 0%,#120e08 100%);color:rgba(255,77,90,.85);cursor:${dsms.length>0?'pointer':'default'};line-height:1;padding:0 0 2px 0;font-weight:700;transition:all .15s;margin-right:4px;flex-shrink:0;opacity:${dsms.length>0?'1':'.4'}"
      onmouseover="if(${dsms.length>0}){this.style.borderColor='var(--n-red)';this.style.color='var(--n-red)';this.style.boxShadow='0 0 6px rgba(255,77,90,.4)'}"
      onmouseout="this.style.borderColor='rgba(255,77,90,.3)';this.style.color='rgba(255,77,90,.85)';this.style.boxShadow='none'"
      title="${dsms.length>0?('Remove last '+_esc(lbl)):'Nothing to remove'}">−</button>
    ${boxes}
    <button onclick="event.stopPropagation();actions.addDSM()"
      style="font-size:12px;width:22px;height:22px;border-radius:4px;border:1px solid rgba(240,192,96,.35);background:linear-gradient(180deg,#1a1408 0%,#120e08 100%);color:var(--n-amber);cursor:pointer;line-height:1;padding:0;font-weight:700;transition:all .15s;flex-shrink:0"
      onmouseover="this.style.borderColor='var(--n-amber)';this.style.boxShadow='0 0 6px rgba(240,192,96,.4)'"
      onmouseout="this.style.borderColor='rgba(240,192,96,.35)';this.style.boxShadow='none'"
      title="Add ${_esc(lbl)}" aria-label="Add ${_esc(lbl)}">+</button>
  </div>`;
}

function renderDSMVisual(p,sc,canvasVW){
  const activeDSMs=dsms.filter(d=>getDSMOn(p.id,d.id));
  if(!activeDSMs.length) return '';
  const DSM_SCALE=0.5; // 50% of preset sc — exactly half a destination at same data width
  let dsmSc=sc*DSM_SCALE;
  // 2026-06-15: bound the band to ~2 rows. If many AUX on a narrow canvas would
  // wrap past that (few destinations), shrink the boxes so the band never
  // overflows the canvas-area / a PDF page. Wide shows fit already → no change.
  (function(){
    const GAP=6, ROWS=2;
    let totalW=0; activeDSMs.forEach(function(d){ totalW += Math.max(20, Math.round((d.w||1920)*dsmSc)) + GAP; });
    const cap=Math.max(80, canvasVW) * ROWS * 0.92;
    if(totalW>cap && totalW>0) dsmSc *= (cap/totalW);
  })();
  const boxes=activeDSMs.map(d=>{
    const vw=Math.max(20,Math.round(d.w*dsmSc));
    const vh=Math.max(12,Math.round(d.h*dsmSc));
    const label=getDSMContent(p.id,d.id);
    const ct=findContent(label);
    const bg=_lbxAuxFill(label,ct);   /* 16lc-vpaux (C2, Omar: "Always fill"): its content's picture or colour, however the content was set, as a destination fills with its BG (the stored AUX PROPERTIES colour alone made a drop or a table cell stay dark); the phone keeps its look (frozen) */
    const textColor=label?'rgba(255,255,255,.85)':'#333';
    const isDsmSel=selDSM&&selDSM.dsmId===d.id;
    return `<div class="dsm-box${isDsmSel?' dsm-sel':''}" style="width:${vw}px;height:${vh}px;background:${bg};border-color:${isDsmSel?'var(--n-cyan)':label?ct.c:'#333'};position:relative"
      onclick="event.stopPropagation();selDSM={pid:'${p.id}',dsmId:'${d.id}'};scheduleRender();renderTable()"
      ondblclick="event.stopPropagation();selDSM={pid:'${p.id}',dsmId:'${d.id}'};openDSMPanel(event,'${p.id}','${d.id}')"
      title="${_esc(getDSMName(p.id,d.id))}${label?' · '+label:''} · ${d.w}×${d.h}">
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:none${(label)?';background:rgba(0,0,0,.75);padding:1px 4px;border-radius:2px;max-width:94%;overflow:hidden':''}">
        <span style="font-size:${Math.max(7,Math.round(vh*0.18))}px;font-weight:700;color:${textColor};text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap">${_esc(getDSMName(p.id,d.id))}</span>
        ${label?`<span style="font-size:${Math.max(6,Math.round(vh*0.14))}px;color:rgba(255,255,255,.6);text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap">${label.slice(0,10)}</span>`:''}
      </div>
      <div class="screen-res" style="font-size:${Math.max(6,Math.round(vh*0.07))}px">${d.w}x${d.h}</div>
    </div>`;
  }).join('');
  return `<div class="dsm-visual-row" style="width:${canvasVW+20}px">${boxes}</div>`;
}
/* (C2, Omar: "Always fill") an AUX box fills with its content's picture or colour, however the content was set (AUX PROPERTIES, a drop on
   the Advanced page, the Simple table's cell), the way a destination box fills with its BG; an AUX with no content stays dark */
function _lbxAuxFill(label,ct){
  if(!label) return '#1a1a1a';
  const c=(ct&&ct.c)||'#636870';
  return (ct&&ct.img)?('url('+ct.img+') center/cover no-repeat,'+c):c;
}
function _lbqAuxSizeOk(pop,dsm){   /* AUX Properties: a Width / Height outside 67 to 3840 x 2160 is not applied; it says so and the window stays */
  const wb=pop.querySelector('#dsmp-w'), hb=pop.querySelector('#dsmp-h'); if(!wb||!hb) return true;
  const bad=[], chk=function(b,cur,max,word){ const v=String(b.value||'').trim(); if(v==='') return; const n=parseInt(v,10); if(isNaN(n)||n===cur) return; if(n<67||n>max) bad.push({b:b,cur:cur,word:word}); };
  chk(wb,parseInt(dsm.w,10)||0,_AUX_MAX_W,'width'); chk(hb,parseInt(dsm.h,10)||0,_AUX_MAX_H,'height');
  if(!bad.length) return true;
  bad.forEach(function(x){ x.b.value=String(x.cur); });
  const msg=(bad.length>1)?('An AUX can be 67 to 3840 px wide and 67 to 2160 px high (a 4K resolution). It stays '+bad[0].cur+' × '+bad[1].cur+' px.')
    :((bad[0].word==='width'?'An AUX can be 67 to 3840 px wide':'An AUX can be 67 to 2160 px high')+' (a 4K resolution). It stays '+bad[0].cur+' px.');
  const back=function(){ try{ bad[0].b.focus(); bad[0].b.select(); }catch(e){} };
  if(typeof showAlert==='function') showAlert({variant:'warning',title:'Size out of range',message:msg,onConfirm:back,onCancel:back});
  return false;
}
