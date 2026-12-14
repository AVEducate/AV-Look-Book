/* ═══ exports/send.js ═══ Send show and Report a bug ═══ */
// ── 16jk (Omar): Report a bug — the magnifier-bug button after Help in the home
// bottom bar. Opens an email to AVE with a short fillable template and the show
// file attached so we can see the bug on our side. Desktop: the shell saves the
// .avlb into Documents › AV Look Book › Outbox and hands it to Apple Mail as a
// real attachment (elsewhere: mailto + the folder revealed). Browser: the .avlb
// downloads first, then the mail draft opens with a note to attach it.
const _LB_BUG_MAIL='info@aveducate.com';
const _LB_DONATE_URL='https://www.aveducate.com/support';   // "Support The AVE Mission" (the AVE donations page)
/* Send builds the same Look Book the Look Book window does: the options used last, else that window's own defaults (wire sheet on) */
function _pdfOptsForSend(){
  if(window._pdfOpts) return window._pdfOpts;
  const adv=(typeof _advLoad==='function')?_advLoad():{}; let crop=false;
  try{ (presets||[]).forEach(function(p){ if(!p) return; if(p.layerFx && Object.keys(p.layerFx).some(function(k){ return Object.keys(p.layerFx[k]||{}).length; })) crop=true; const c=p.crops||{}; Object.keys(c).forEach(function(sid){ Object.keys(c[sid]||{}).forEach(function(n){ const v=c[sid][n]||{}; if(v.t||v.b||v.l||v.r) crop=true; }); }); }); }catch(err){}
  return { includeCover:true, includeTOC:true, includeSources:true, includeDests:true, includePresets:true, includeSummary:true,
    showAOI:adv.aoi==='shown', showCrop:crop, showBlend:adv.blend==='shown', showDead:adv.dead==='shown', showWire:true, wireStyle:'orthogonal',
    wireView:((typeof wireSettings==='object' && wireSettings && wireSettings.wireView==='advanced')?'advanced':'simple'), theme:'light', version:'V1' };
}
function _lbLookBookForSend(){
  const had=window._pdfOpts; let html='';
  window._pdfOpts=_pdfOptsForSend();
  try{ html=exportPDF(true)||''; } finally { window._pdfOpts=had; }
  return html;
}
function _b64FromBuffer(buf){ const u=new Uint8Array(buf); let out=''; for(let i=0;i<u.length;i+=0x8000) out+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return btoa(out); }
// 16fa (Omar): desktop Send — the shell renders a real PDF, saves the Excel and
// the .avlb into Documents/AV Look Book/Outbox/<show>, then opens a new email
// with all three attached (Apple Mail on the Mac; elsewhere the mail app opens
// with the text and the folder is revealed for a drag).
async function _desktopSendShow(){
  const n=_lbNative(); if(!n||!n.sendShow) return;
  const show=(((document.getElementById('show-name')||{}).value)||'').trim()||'Untitled Show';
  let xlsxB64='', html='';
  try{ const xblob=_doExportExcel(true); if(xblob){ xlsxB64=_b64FromBuffer(await xblob.arrayBuffer()); } }catch(e){ console.warn('[send] Excel build failed:', e); }
  try{ html=_lbLookBookForSend(); }catch(e){ console.warn('[send] Look Book build failed:', e); }
  if(!html && !xlsxB64){ showAlert({variant:'error',title:'Couldn\u2019t get the files ready',message:'Something went wrong preparing the files. Try again after a save.'}); return; }
  const avlb=JSON.stringify(getProjectState(),null,2);
  showConfirm({
    variant:'info', title:'Send this show',
    message:'AV Look Book will create the Look Book PDF, the Excel cue sheet and the show file, then open a new email with all three attached.\n\nThe files are also kept in Documents \u203a AV Look Book \u203a Outbox.',
    confirmLabel:'Create & open email', cancelLabel:'Cancel',
    onConfirm: async function(){
      _showAutoSaveIndicator(false,'Preparing files\u2026');
      try{
        const r=await n.sendShow({ show:show, html:html, xlsxB64:xlsxB64, avlb:avlb, downloadUrl:_LB_DOWNLOAD_URL });
        if(r&&r.ok){
          _showAutoSaveIndicator(false, r.mailed ? 'Email opened' : 'Files ready');
          if(!r.mailed) showAlert({variant:'info',title:'Files are ready',message:'The PDF, Excel and show file are in:\n'+(r.folder||'')+'\n\nThe email text is on your clipboard, paste it into a new message and attach the three files.'});
        } else showAlert({variant:'error',title:'Send failed',message:(r&&r.error)||'Unknown error'});
      }catch(e){ showAlert({variant:'error',title:'Send failed',message:String(e&&e.message||e)}); }
    }
  });
}
async function sendShow(){
  if(typeof presets==='undefined' || !presets.length){
    showAlert({variant:'warning',title:'Nothing to send',message:'Add some presets first.'});
    return;
  }
  if(_lbNative()) return _desktopSendShow();
  const show=((document.getElementById('show-name')||{}).value||'Untitled Show');
  const files=[];
  try{
    const xblob=_doExportExcel(true);
    if(xblob) files.push(new File([xblob], showFileName('cue_sheet')+'.xlsx', {type:(xblob.type||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}));
  }catch(e){ console.warn('[sendShow] Excel build failed:', e); }
  try{
    const html=_lbLookBookForSend();
    if(html) files.push(new File([new Blob([html],{type:'text/html'})], showFileName('look_book')+'.html', {type:'text/html'}));
  }catch(e){ console.warn('[sendShow] Look Book build failed:', e); }
  try{
    const avlb=JSON.stringify(getProjectState(),null,2);
    files.push(new File([new Blob([avlb],{type:'application/json'})], showFileName('')+'.avlb', {type:'application/json'}));
  }catch(e){ console.warn('[sendShow] show file build failed:', e); }   /* send-check: the third file, as on the desktop */
  /* 16kt-fix (D8): the .avlb is pushed above unconditionally, so files.length alone stopped catching a failed
     build. What has to be there is a document to send - the cue sheet or the Look Book. A lone show file is the
     same failure this guard was written for, and it is said out loud again instead of going out as three. */
  const _sendDoc = files.some(function(f){ return /\.(xlsx|html)$/i.test(f.name); });
  if(!_sendDoc){ showAlert({variant:'error',title:'Couldn’t get the files ready',message:'Something went wrong preparing the files to send. Give it another try in a moment.'}); return; }
  const subject='Look Book, '+show;
  /* 16kt-fix (D8): the body names the files that were actually collected, not a fixed list of three. */
  const _sendWords={ xlsx:'the Excel cue sheet (.xlsx)', html:'the Look Book (.html, open it in any browser; print to PDF if you need a PDF)', avlb:'the show file (.avlb), which opens the whole show in AV Look Book' };
  const _sendNamed=files.map(function(f){ const k=String(f.name).split('.').pop().toLowerCase(); return Object.prototype.hasOwnProperty.call(_sendWords,k) ? _sendWords[k] : f.name; });
  const body='Attached for "'+show+'": '+(_sendNamed.length>1 ? _sendNamed.slice(0,-1).join(', ')+' and '+_sendNamed[_sendNamed.length-1] : _sendNamed[0])+'.';
  try{
    if(navigator.share && navigator.canShare && navigator.canShare({files})){
      await navigator.share({ files, title:subject, text:body });
      return;
    }
  }catch(e){
    if(e && e.name==='AbortError') return;   // user dismissed the share sheet
    console.warn('[sendShow] Web Share unavailable, falling back:', e);
  }
  // Fallback: download the files, then open a pre-filled email draft.
  files.forEach(function(f){ try{ dl(f, f.name); }catch(e){} });
  var note='\n\n(These just downloaded to your Downloads folder: '+files.map(function(f){ return f.name; }).join(', ')+'. Attach them to this email before sending.)';
  _lbOpenMail('mailto:?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body+note));
}
function _bugReportText(show, fileName){
  const build=((document.getElementById('bb-build')||{}).textContent||'').trim();
  const ua=navigator.userAgent||''; const os=/Mac/i.test(ua)?'macOS':(/Win/i.test(ua)?'Windows':(/Linux/i.test(ua)?'Linux':'other'));
  const shell=(window.lookbookNative&&window.lookbookNative.version&&window.lookbookNative.version!=='0.0.0')?('v'+window.lookbookNative.version+' · '):'';
  return {
    subject:'AV Look Book bug report — '+show,
    body:[
      'Name: ',
      'Date: ',
      'Bug located: ',
      '',
      'Attached: '+fileName+', the show file, so we can see the bug on our side. If you’d rather not share your show with us, just remove the attachment before sending.',
      '',
      'App: '+shell+build+' · '+os,
      '',
      'Donations go a long way to fixing bugs quickly: '+_LB_DONATE_URL
    ].join('\n')
  };
}
/* send-check 16kt */
/* send-check: the mail draft is handed over in a hidden iframe. Setting window.location sent the PAGE to the
   mailto: address, which runs beforeunload: with unsaved changes the browser asked "Leave site?" over Send and
   over Report a bug, and Leave lost the show. A FRESH frame each time, so pressing Send twice with nothing
   changed in between is a second hand-off and not a re-set of the same address; the old one goes with it, so
   only ever one sits in the page. */
function _lbMailFrame(href){
  var old=document.getElementById('lb-mail-frame');
  if(old&&old.parentNode) old.parentNode.removeChild(old);
  var f=document.createElement('iframe');
  f.id='lb-mail-frame'; f.title='Mail hand-off';
  f.setAttribute('aria-hidden','true'); f.setAttribute('tabindex','-1');
  f.style.cssText='position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
  document.body.appendChild(f);
  f.src=href;
  return f;
}
function _lbOpenMail(href){ return _lbMailFrame(href); }
async function reportBug(){
  const show=(((document.getElementById('show-name')||{}).value)||'').trim()||'Untitled Show';
  const fileName=showFileName('')+'.avlb';
  const avlb=JSON.stringify(getProjectState(),null,2);
  const t=_bugReportText(show,fileName);
  const n=_lbNative();
  if(n&&n.sendShow){
    _showAutoSaveIndicator(false,'Preparing bug report…');
    try{
      const r=await n.sendShow({ kind:'bug', show:show, avlb:avlb, fileName:fileName, to:_LB_BUG_MAIL, subject:t.subject, body:t.body });
      if(r&&r.ok){
        _showAutoSaveIndicator(false, r.mailed?'Email opened':'Show file ready');
        if(!r.mailed) showAlert({variant:'info',title:'Show file is ready',message:'The show file is in:\n'+(r.folder||'')+'\n\nThe bug report text is on your clipboard, paste it into the new message and attach the file.'});
      } else showAlert({variant:'error',title:'Couldn’t open the email',message:(r&&r.error)||'Unknown error'});
    }catch(e){ showAlert({variant:'error',title:'Couldn’t open the email',message:String(e&&e.message||e)}); }
    return;
  }
  try{ dl(new Blob([avlb],{type:'application/json'}), fileName); }catch(e){ console.warn('[bug] show file download failed:', e); }
  const note='\n\n(The show file just downloaded to your Downloads folder as '+fileName+', attach it to this email before sending.)';
  _lbOpenMail('mailto:'+_LB_BUG_MAIL+'?subject='+encodeURIComponent(t.subject)+'&body='+encodeURIComponent(t.body+note));
}
