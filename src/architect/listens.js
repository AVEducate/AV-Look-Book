/* ═══ architect/listens.js ═══ when the Engine says something happened, this is who reacts: the one link from the Engine to the tools and the screen ═══ */
/* One line per sentence. It runs at once, in the Engine's turn; what it returns goes back to the Engine (only the questions need that).
   A new reaction is a line here, never a call from the Engine. */
function _lbHears(what,a,b,c,d,e){
  switch(what){
    /* what is asked for all the time: drawing, the lights, a word to the user. scheduleRender (engine/show.js) bundles the first three */
    case 'draw it all now':                   return render();
    case 'draw the I/O Patch if it is open':  return _sysRefreshIfOpen();
    case 'draw Wire if it is open':           return _wireRefreshIfOpen();
    case 'draw the table now':                return renderTable();
    case 'draw Advanced now':                 return renderFullscreen();
    case 'draw the I/O Patch now':            return _sysRender();
    case 'draw Wire now':                     return _wireRender();
    case 'show whether it is saved':          return _updateDirtyIndicator();
    case 'show whether there is an Undo':     return _syncUndoButtons(a);             /* a: the show as it stands, or true = a step was recorded this instant */
    case 'tell the user':                     return showAlert(a);
    case 'ask the user':                      return showConfirm(a);
    /* the show and its file */
    case 'an empty show is ready':            return openQS();
    case 'another show is coming':            return closeQS();
    case 'a show was opened':                 return buildModalSwatches();
    case 'the show is named, dated or sized': return _lbInfoBox(a,b);                     /* which, its text */
    case 'the show name was typed':           return _lbNameTyped();
    case 'the window is called':              document.title=a; return;
    case 'what is the window called?':        return document.title;
    case 'another show is open':              return _lbOtherShow();                      /* a browser tab: nothing of the last show may stay */
    case 'the show was put back':             return _lbPanelsGone();                     /* Undo, Redo: an open panel or colour window would write into the show that is gone */
    case 'pick a show file':                  return document.getElementById('load-file-input').click();   /* a browser without the newer file window */
    case 'here is a file to download':        return _lbDownload(a,b);                    /* its bytes, its name */
    case 'it was saved':                      return _showAutoSaveIndicator(false,a);     /* a: the words */
    case 'it could not be saved':             return _showAutoSaveIndicator(true);        /* a silent failure loses shows */
    case 'the modifiers are set':             _advReflectMenu(); return _advReflectBtn();
    /* questions the Engine asks before it goes on */
    case 'is a question open?':               return _lbUNDlg();
    case 'is the question window open?':      return _cbDlgUp();
    case 'is the draft question open?':       return _lbDraftPromptOpen();
    case 'which pages are open?':             return _lbUNPages();
    case 'what colour has the look?':         return _wireCssVar(a,b);                    /* a: the name of the colour, b: the one it has without a look */
    case 'a new multiviewer takes a used name?': return _lbMvClash(a);                    /* true: the window adds it */
    /* destinations, layers, backgrounds */
    case 'destinations moved':                return _ovlEnd(a);                          /* a: what _ovlBegin gave. A new overlap is put back or asked about */
    case 'turn a destination':                return setRotationSmart(a,b,c);             /* preset, destination, degrees */
    case 'a combined screen was switched':    return _refreshBlendPopup();
    case 'what is picked changed':            return renderFsPanel();
    case 'a layer is gone':                   return closeLayerPanel();
    case 'a layer has a new size':            return syncLayerPanel(a,b,c,d,e);           /* preset, destination, layer, width, height */
    case 'a destination lost its layers':     return _lbPanelGoneWith(a);
    case 'a source background changed':       return _bgsAfter();
    case 'a source background has a new size': _bgsSizeSync(true); return _bgsFrameSoon();
    case 'a source background keeps its size': return _bgsSizeSync(true);
    case 'is this background in the hand?':   return a===_bgsHold;                        /* being dragged or resized: its size is the hand's */
    /* sources, the I/O Patch */
    case 'the source list changed':           return _fsRenderSources(true);
    case 'an I/O page was copied':            _ioAdvEditing=null; return;
    case 'mark a check with its section':     return _sysCheckTag(a);
    case 'a source has a new name':           return _copiedPresetRename(a,b);            /* old, new */
    case 'a file leaves the show':            return _lbPreviewsStop();
    case 'read what this file lacks':         return _fsEnrichMedia(a,b);                 /* its entry, its bytes */
    case 'set for all':                       return _sysApplyToAll(a,b,c);
    case 'set for all on a page':             return _ioAdvApplyToAll(a,b,c);
    /* Wire */
    case 'the title block changed':           return _wireSyncTitleBlock();
    case 'a tool has a new name':             return _wtlRefreshPic(a,b);
    case 'another Wire page is open':         _wireState.selectedNodes=new Set(); _wireState.selectedEdgeKey=null; return;
    case 'the open Wire page is gone':        _wireState.selectedNodes=new Set(); _wireState.selectedEdgeKey=null; _wireState.editingPageId=null; return;   /* Undo took it */
    case 'the picked tiles are gone':         _wireState.selectedNodes.clear(); _wireState.selectedEdgeKey=null; return;
    case 'these tiles left the Wire page':    a.forEach(function(id){ _wireState.selectedNodes.delete(id); }); return;
    case 'Wire: bring it into view':          return _wireZoomFit(a);                     /* a: one tool; none: the whole drawing */
  }
}
/* the Layer panel stands open on a destination that just became a backdrop: it closes */
function _lbPanelGoneWith(sid){ var lp=document.getElementById('layer-panel'); if(lp&&lp.dataset&&lp.dataset.sid===sid){ try{ closeLayerPanel(); }catch(e){} } }
function _lbPanelsGone(){ ['layer-panel','screen-panel','dsm-panel'].forEach(function(id){ var _p=document.getElementById(id); if(_p) _p.remove(); }); closeColorPop(); }
function _lbDownload(blob,filename){
  const url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download=filename; a.style.display='none'; document.body.appendChild(a);
  a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
}
/* 16ma-sealed: what one browser tab carried from one show into the next: the copied preset, section, size, place, turn and look, the last export
   choices (Send used them unasked), what is playing, what is picked in Wire, the text an Escape would bring back */
function _lbOtherShow(){
  _fsPauseAll(); _fsWantPlay={}; _fsTlKey=''; _fsStrips={}; _copiedPreset=null; _lfxClip={}; _spClip={size:null,pos:null,rot:null}; _fsLookClip={}; _lbEscOrig=null; window._pdfOpts=undefined;
  _wireState.selectedNodes=new Set(); _wireState.selectedEdgeKey=null; _wireState.editingPageId=null;
}
function _lbPreviewsStop(){ document.querySelectorAll('video.fs-prev').forEach(function(v){ try{ v.pause(); }catch(e){} }); }
/* a preset copied before a rename is pasted with the new name */
function _copiedPresetRename(old,nn){
  const p=_copiedPreset; if(!p) return; const go=function(m){ if(m&&typeof m==='object') Object.keys(m).forEach(function(k){ if(m[k]===old) m[k]=nn; }); };
  if(p.layers) Object.keys(p.layers).forEach(function(sid){ go(p.layers[sid]); }); go(p.bgNames); go(p.dsmContent); if(p.bgBox) Object.keys(p.bgBox).forEach(function(sid){ if(p.bgBox[sid]&&p.bgBox[sid].src===old) p.bgBox[sid].src=nn; });
}
