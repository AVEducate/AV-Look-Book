/* ═══ architect/listens.js ═══ when the Engine says something happened, this is who reacts: the one link from the Engine to the tools and the screen ═══ */
/* One line per sentence. It runs at once, in the Engine's turn; what it returns goes back to the Engine (only the questions need that).
   A new reaction is a line here, never a call from the Engine. */
function _lbHears(what,a,b,c,d,e){
  switch(what){
    /* the show and its file */
    case 'an empty show is ready':            return openQS();
    case 'another show is coming':            return closeQS();
    case 'a show was opened':                 return buildModalSwatches();
    case 'the show was put back':             return closeColorPop();                     /* Undo, Redo: a colour window would write into the show that is gone */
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
    /* sources, the I/O Patch */
    case 'the source list changed':           return _fsRenderSources(true);
    case 'set for all':                       return _sysApplyToAll(a,b,c);
    case 'set for all on a page':             return _ioAdvApplyToAll(a,b,c);
    /* Wire */
    case 'the title block changed':           return _wireSyncTitleBlock();
    case 'a tool has a new name':             return _wtlRefreshPic(a,b);
    case 'Wire: bring it into view':          return _wireZoomFit(a);                     /* a: one tool; none: the whole drawing */
  }
}
/* the Layer panel stands open on a destination that just became a backdrop: it closes */
function _lbPanelGoneWith(sid){ var lp=document.getElementById('layer-panel'); if(lp&&lp.dataset&&lp.dataset.sid===sid){ try{ closeLayerPanel(); }catch(e){} } }
