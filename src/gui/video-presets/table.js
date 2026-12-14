/* ═══ gui/video-presets/table.js ═══ Video Presets, what is drawn: the combinations table ═══ */

// ── Home Page — Chevron dispatcher to advance panels (Phase 2d, cleaned) ──
// Single entry point: every .home-field-chev click → opens the matching
// existing advance panel (color-pop / screen panel / layer panel / DSM
// panel). Phase 1/2/2c built intermediate dropdown menus — those were
// retired in Phase 2d and the supporting code (option builders,
// _homeHandlePick, _homeActiveMenu, _homeCloseMenu) has been deleted
// in the cleanup pass on 2026-05-21.
// 16go: rotation-on-open for the table's field toggles. The "menu" behind a
// table chevron is a panel (layer / AUX / destination / colour), so we mark the
// field .open ourselves, clear it whenever any of those panels closes, and
// re-apply it after a table rebuild while the panel is still up.
let _homeOpenKey=null;
/* ── the Destination Combinations table: its row reads BACKDROP, greyed, with nothing to pick ── */
function _bdCell(txt){ return '<span class="lbbd-cell" title="A backdrop takes no video: no background and no layers">'+_esc(txt)+'</span>'; }
function _bdTableLayers(s,k){ return '<td onclick="event.stopPropagation()" colspan="'+Math.max(1,k)+'" class="lbbd-td">'+_bdCell('BACKDROP · '+_bdSizeTxt(s)+' · no video')+'</td>'; }
/* the Destination Combinations table, the Advanced Layers list, the Look Book: a slave reads "Blended with <master>", greyed */
function _cbTableLayers(p,s,c,k){ return '<td onclick="event.stopPropagation()" colspan="'+Math.max(1,k)+'" class="lbbd-td"><span class="lbbd-cell" title="'+_esc(_cbSlaveTip(p,s,c))+'">Blended with '+_esc(_cbName(p,c.g.master))+' · one combined screen</span></td>'; }
function _cbTableBg(p,s,c){ return '<span class="lbbd-cell" title="'+_esc(_cbSlaveTip(p,s,c))+'">Blended</span>'; }

function renderTable(){
  const _wp=(typeof _workingPid==='function')?_workingPid():null; // 16fn: working-preset group tint
  // Progressive disclosure: L is global, content-driven. First preset's id
  // works because getLayerNums ignores pid (global compute).
  const L=getLayerNums((presets[0]||{}).id);

  // Only show DSMs that are active in at least one preset
  const activeDSMs=dsms.filter(d=>presets.some(p=>getDSMOn(p.id,d.id)));

  // Update thead dynamically
  const thead=document.getElementById('thead-row');
  if(thead){
    const dsmHeaders=activeDSMs.map((d,di)=>{
      const isSel=selDSM&&selDSM.dsmId===d.id;
      const clss='th-aux'+(di===0?' col-sep':'')+(isSel?' is-selected':'');
      const selStyle=isSel?'background:linear-gradient(180deg,#262d3a 0%,#1a1f28 100%);box-shadow:inset -1px 0 0 var(--n-line),inset 0 1px 0 var(--n-line),inset 0 -2px 0 var(--n-amber),inset 0 0 8px rgba(240,192,96,.15)':'';
      return `<th class="${clss}" style="${selStyle}">${_esc(d.name)}</th>`;
    }).join('');
    thead.innerHTML=`<tr>
      <th class="th-field" title="Drag to reorder destinations" style="width:28px">⇅</th><th class="th-field" style="width:54px">P#</th><th class="th-field" style="width:90px">BG/Color</th><th class="th-field" style="width:160px">Name</th><th class="th-field" style="width:200px">Notes</th><th class="th-field" title="Resolution check, a red pill marks rows with non-standard resolution" style="text-align:center;vertical-align:middle;width:24px"><span class="tbc tbc-strip" style="vertical-align:middle"><span class="tb-strip" style="background:var(--n-red);box-shadow:0 0 5px var(--n-red)"></span></span></th>
      ${L.map(function(n,li){return '<th class="'+(li===0?'col-sep ':'')+'th-layer">LAYER '+(n<10?'0'+n:n)+'</th>';}).join('')}
      ${dsmHeaders}
      <th class="th-field"></th>
    </tr>`;
  }

  const colSpan=7+L.length+activeDSMs.length; // 6 fixed cols + N layers + actions + DSMs
  let html='';
  presets.forEach((p,pi)=>{
    screens.forEach((s,si)=>{
      const first=si===0;
      const isSel=sel&&sel.pid===p.id&&sel.sid===s.id;
      const rowbg=first&&!isSel?'background:#252729':'';
      const _cbT=_cbFind(p,s.id), _cbSl=(_cbT&&_cbT.role==='s')?_cbT:null;   /* 16lg-blend (R7): a slave of a combined screen: greyed, tied to its master */
      const dots=_bdIs(s)?_bdTableLayers(s,L.length):_cbSl?_cbTableLayers(p,s,_cbSl,L.length):L.map(n=>{   /* 16kx-backdrop: BACKDROP, greyed, nothing to pick */
        const v=getL(p.id,s.id,n);
        const ct=v?findContent(v):null;
        // Phase 2c: layer cell is a full text input + chevron + optional
        // color strip on the left. Direct type to assign; chevron for the
        // dropdown picker; double-click input to open the full editor.
        const colorStrip=ct?`<span class="home-field-color-strip" style="background:${ct.c}"></span>`:'';
        return `<td onclick="event.stopPropagation()"><div class="home-field home-field-layer"${ct?' style="border-left-color:'+ct.c+'"':''}>${colorStrip}<input type="text" value="${_esc(v||'')}" placeholder="L${n}"
            ondblclick="event.stopPropagation();openLayerPanel(event,'${p.id}','${s.id}',${n},true)"
            onblur="homeSetL('${p.id}','${s.id}',${n},this.value||null);scheduleRender();if(typeof fsPresetId!=='undefined'&&fsPresetId)renderFullscreen()"
            onkeydown="if(event.key==='Enter')this.blur()"
            title="${v||'Type content name, click ▾ for library, double-click for full editor'}"><button type="button" class="home-field-chev" tabindex="-1" data-home-field="layer" data-home-pid="${p.id}" data-home-sid="${s.id}" data-home-n="${n}" title="Open layer editor" aria-label="Open layer editor"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></button></div></td>`;
      }).join('');

      // DSM cells — one per active DSM, only on first screen row of preset.
      // Renders as an inline text input where the user types the content name
      // going to that DSM (e.g. "PGM A", "Speaker IMAG"). Empty = placeholder
      // shows the DSM's name (column identifier).
      const dsmCells=activeDSMs.map(d=>{
        if(!first) return `<td></td>`;
        const on=getDSMOn(p.id,d.id);
        const label=getDSMContent(p.id,d.id);
        const ct=label?findContent(label):null;
        const isSel=selDSM&&selDSM.dsmId===d.id;
        const cellBg=isSel?'background:#1c2330;':'';
        const cellBorder=isSel?'border-left:2px solid var(--n-cyan);border-right:2px solid var(--n-cyan);':'';
        if(!on) return `<td style="${cellBg}${cellBorder}text-align:center"><span style="color:#333;font-size:10px">—</span></td>`;
        const dotHtml=ct?`<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${ct.c};flex-shrink:0;margin-right:5px;vertical-align:middle"></span>`:'';
        // 2026-05-21: AUX cell now uses the same left-edge color-strip
        // pattern as layer cells (.home-field-color-strip) instead of
        // an inline middle swatch. Matches the visual language of
        // L1-Ln so the table reads as one consistent system.
        const colorStrip=ct?`<span class="home-field-color-strip" style="background:${ct.c}"></span>`:'';
        return `<td onclick="event.stopPropagation()" style="${cellBg}${cellBorder}padding:2px 4px;text-align:center;white-space:nowrap"><div class="home-field" style="${ct?'border-left-color:'+ct.c+';':''}min-width:110px">${colorStrip}<input type="text" value="${_esc(label)}" placeholder="${_esc(d.name)}"
            ondblclick="event.stopPropagation();selDSM={pid:'${p.id}',dsmId:'${d.id}'};openDSMPanel(event,'${p.id}','${d.id}')"
            onblur="setDSMContent('${p.id}','${d.id}',this.value)"
            onkeydown="if(event.key==='Enter')this.blur()"
            title="Type content name, click ▾ for common feeds (double-click for full panel)"
            style="${ct?'':'color:var(--n-cyan) !important;'}text-align:left !important"><button type="button" class="home-field-chev" tabindex="-1" data-home-field="aux" data-home-pid="${p.id}" data-home-dsmid="${d.id}" title="Open AUX/DSM editor" aria-label="Open AUX/DSM editor"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></button></div></td>`;
      }).join('');;

      html+=`<tr data-pid="${p.id}" data-sid="${s.id}" class="${isSel?'row-sel':''}${p.id===_wp?' grp-current':''}${_cbSl?' cb-slave':''}" style="${rowbg}${_cbSl?(rowbg?';':'')+'opacity:.62':''}"
          onclick="rowClick(event,'${p.id}','${s.id}')">
        <td onclick="event.stopPropagation()" style="text-align:center;cursor:ns-resize;color:var(--text3);font-size:12px"
          draggable="true"
          ondragstart="screenDragStart(event,'${s.id}')"
          title="Drag to reorder"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></svg></td>
        <td onclick="event.stopPropagation()" style="width:48px">${first?`<input id="tpc-${p.id}" class="t-pcode" name="t-p-code" value="${_esc(p.code)}" maxlength="4"
          onblur="if(_vpSetPresetField('${p.id}','code',this.value))scheduleRender()"
          onkeydown="if(event.key==='Enter')this.blur()">`:'<span style="font-size:10px;color:var(--text3);font-family:var(--font-mono);padding:0 4px">'+(p.code||'')+'</span>'}</td>
        <td onclick="event.stopPropagation()" style="width:90px"><div class="home-field-bg" data-pid="${p.id}" data-sid="${s.id}">${(()=>{
          if(_bdIs(s)) return _bdCell('BACKDROP');   /* 16kx-backdrop */
          if(_cbSl) return _cbTableBg(p,s,_cbSl);   /* 16lg-blend (R7) */
          const _bg=getPBg(p.id,s.id)||_fuClip(p.id,s.id)||s.bg;   /* 16lj-followup (D6) */
          const _c=getPColor(p.id,s.id)||s.color||'#1a1a1a';
          const hasBg=!!_bg;
          const bgName=getBgName(p.id,s.id);
          const ct=bgName?findContent(bgName):null;
          // A solid-color background also counts as "set" — without this
          // the BG/Color cell stayed in the empty hatched state even after
          // the user picked a colour on the canvas (only image/named BGs
          // populated the cell). Default #1a1a1a doesn't count.
          const hasCustomColor=!!(getPColor(p.id,s.id) || (s.color && s.color !== '#1a1a1a'));
          const isSet=!!(bgName||hasBg||hasCustomColor);
          const swatchTitle=bgName?'BG: '+bgName+', click swatch for color editor, ▾ for library':hasBg?'BG: Image, click for color editor':(hasCustomColor?_c:'Default')+', click for color editor';
          // Swatch carries color; only style when actually set so .empty
          // class can render the hatched-placeholder background.
          const dotBg=bgName&&ct?ct.c:_c;
          const swatchStyle=isSet?(bgName||_bg?'':'')+(_bg?'background:url('+_bg+') center/cover':'background:'+dotBg):'';
          const swatchEmpty=isSet?'':' empty';
          const swatchLabel=bgName?bgName.slice(0,3):(hasBg?'IMG':(hasCustomColor?'':''));
          // Middle slot: shows BG name (full), "Image" for uploads,
          // "Color" when only a solid colour is set, or "—" when empty.
          const txt=bgName?bgName:(hasBg?'Image':(hasCustomColor?'Color':'—'));
          const txtClass=(bgName||hasBg||hasCustomColor)?'':' empty';
          return '<button type="button" class="home-bg-swatch'+swatchEmpty+'" style="'+swatchStyle+'" onclick="event.stopPropagation();openColorPop(event,\''+s.id+'\',\''+p.id+'\')" title="'+_esc(swatchTitle)+'" aria-label="'+_esc(swatchTitle)+'">'+_esc(swatchLabel)+'</button>'+   /* 16lh-fix (D3): a " in a BG name no longer breaks out of the attributes */
                 '<span class="home-bg-text'+txtClass+'" title="'+_esc(swatchTitle)+'">'+_esc(txt)+'</span>'+
                 '<button type="button" class="home-field-chev" tabindex="-1" data-home-field="bg" data-home-pid="'+p.id+'" data-home-sid="'+s.id+'" title="Open color editor" aria-label="Open color editor"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></button>';
        })()}</div></td>
        <td onclick="event.stopPropagation()" style="width:160px"><div class="home-field"><input id="tsn-${s.id}-${p.id}" name="t-s-name" value="${_esc(getScreenName(p.id,s.id))}" placeholder="${_esc(s.name)}"
             title="Destination name: typed on any preset, it renames the destination in every preset and on every page"
             onblur="homeSetScreenName('${p.id}','${s.id}',this.value);renderTable();renderCanvas()"
          onkeydown="if(event.key==='Enter'){event.preventDefault();this.blur();}/* 16kz-answers (C): the Enter that commits is not also the Name in use alert's OK */"><button type="button" class="home-field-chev" tabindex="-1" data-home-field="name" data-home-pid="${p.id}" data-home-sid="${s.id}" title="Open destination editor" aria-label="Open destination editor"><svg aria-hidden="true" viewBox="0 0 10 10" fill="currentColor"><path d="M2 4l3 3 3-3z"/></svg></button></div></td>
        <td onclick="event.stopPropagation()" style="width:200px"><div class="home-field"><input id="tpn-${p.id}-${s.id}" name="t-d-notes" value="${_esc(s.notes||'')}" placeholder="Notes…"
          onblur="_vpSetDestNotes('${s.id}',this.value,this)"
          onkeydown="if(event.key==='Enter')this.blur()"></div></td>
        ${(()=>{
          const chk=checkRes(s);
          if(chk.ok===true||chk.approved) return '<td style="text-align:center;white-space:nowrap"><span class="sys-warn-pill" style="display:inline-block;vertical-align:middle;pointer-events:none"></span></td>';
          return `<td onclick="event.stopPropagation()" style="white-space:nowrap;text-align:center">
            <span onclick="openResWarn(event,'${s.id}')" title="Non-standard resolution, click for details" style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;cursor:pointer;vertical-align:middle"><span class="sys-warn-pill active" style="pointer-events:none"></span></span>
          </td>`;
        })()}
        ${dots}
        ${dsmCells}
        <td onclick="event.stopPropagation()" style="text-align:center;padding:0 4px">
          ${first?`<button class="t-del" onclick="_lbxRemoveDest('${s.id}')" title="Delete destination…" aria-label="Delete destination">✕</button>`:''}
        </td>
      </tr>`;
    });
    if(pi<presets.length-1)html+=`<tr class="preset-sep"><td colspan="${colSpan}"></td></tr><tr><td colspan="${colSpan}" style="height:22px;background:var(--bg);padding:0;border-bottom:none"></td></tr>`;
  });
  document.getElementById('tbody').innerHTML=html;
  _tableSyncLayerSel();   // 16fy
  _homeReapplyOpen();     // 16go
}

// 16fy: mirror the canvas layer selection into the combinations table — the
// L<n> header and that destination's cell light up the way an AUX pick does.
// Reads selLayer, works in place (no rebuild), and renderTable() re-applies it
// after every rebuild so it never goes stale.
function _tableSyncLayerSel(){
  document.querySelectorAll('#thead-row th.th-layer').forEach(th=>{
    const m=/^LAYER\s+0*(\d+)$/.exec(th.textContent.trim());
    th.classList.toggle('is-selected', !!(selLayer&&m&&parseInt(m[1])===selLayer.n));
  });
  document.querySelectorAll('#tbody td.lsel-cell').forEach(td=>td.classList.remove('lsel-cell'));
  if(selLayer){
    const b=document.querySelector('#tbody .home-field-chev[data-home-field="layer"][data-home-pid="'+selLayer.pid+'"][data-home-sid="'+selLayer.sid+'"][data-home-n="'+selLayer.n+'"]');
    const td=b&&b.closest('td'); if(td) td.classList.add('lsel-cell');
  }
}
// Instant scroll (smooth got cancelled by the re-render that follows a preset click) and
// re-applied on the next frames so a renderTable() rebuild of #tbody can't reset it.
// 16gf: bring a combinations-table row into view UNDER the sticky header.
// scrollIntoView aligns a row to the scrollport top, which is exactly where the
// sticky header sits — so a selected row that was above the fold ended up hidden
// behind it (Omar: "still there"). Instant scroll: smooth gets cancelled by the
// re-render that follows a selection.
function _scrollTableRowIntoView(el){
  var box=document.getElementById('table-scroll'); if(!box||!el) return;
  var th=document.getElementById('thead-row'); var hh=th?th.offsetHeight:0;
  var top=el.offsetTop-hh, bottom=el.offsetTop+el.offsetHeight;
  if(top<box.scrollTop) box.scrollTop=top;
  else if(bottom>box.scrollTop+box.clientHeight) box.scrollTop=bottom-box.clientHeight;
}
function _scrollTableToPreset(pid){
  var apply=function(){
    var box=document.getElementById('table-scroll'); if(!box) return;
    var first=document.querySelector('#tbody tr[data-pid="'+pid+'"]'); if(!first) return;
    // 16ge: park the group's first row exactly under the sticky header (was one
    // row-height, which left the previous preset's last row peeking out below it).
    var th=document.getElementById('thead-row');
    var top=Math.max(0,first.offsetTop-(th?th.offsetHeight:0));
    box.scrollTop=top;
  };
  apply();
  requestAnimationFrame(function(){ apply(); requestAnimationFrame(apply); });
  setTimeout(apply,220);
}
function _homeMarkOpen(chev){
  document.querySelectorAll('#tbody .home-field.open,#tbody .home-field-bg.open').forEach(f=>f.classList.remove('open'));
  const f=chev&&chev.closest?chev.closest('.home-field,.home-field-bg'):null; if(!f) return;   // 16gt: the BG/Color cell shows its open state too
  f.classList.add('open');
  _homeOpenKey={field:chev.dataset.homeField||'',pid:chev.dataset.homePid||'',sid:chev.dataset.homeSid||'',n:chev.dataset.homeN||'',dsm:chev.dataset.homeDsmid||''};
}
function _homeReapplyOpen(){
  if(!_homeOpenKey) return;
  const anyPanel=document.getElementById('layer-panel')||document.getElementById('screen-panel')||document.getElementById('dsm-panel')||(document.getElementById('color-pop')&&document.getElementById('color-pop').style.display==='block');
  if(!anyPanel){ _homeOpenKey=null; return; }
  const k=_homeOpenKey; const sel='#tbody .home-field-chev[data-home-field="'+k.field+'"][data-home-pid="'+k.pid+'"]'+(k.sid?'[data-home-sid="'+k.sid+'"]':'')+(k.n?'[data-home-n="'+k.n+'"]':'')+(k.dsm?'[data-home-dsmid="'+k.dsm+'"]':'');
  const chev=document.querySelector(sel); const f=chev&&chev.closest('.home-field,.home-field-bg'); if(f) f.classList.add('open');
}
