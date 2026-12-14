/* ═══ exports/wire-sheet.js ═══ the printed Wire sheets ═══ */
/* 16lc-onlyword-fix (the attackers of 16lc-onlyword, 2026-10-04, each case reproduced by real input before it was fixed):
   (A) the size above was chosen at 100 % only. Under Help > Accessibility 90 % / 115 % (the body's zoom; the drawing is not fitted again
   when the size changes) Chrome draws emoji and flags up to 5 % wider than at 100 % (their advances are whole pixels at the zoomed size)
   and Japanese at 15-17 px 2 % wider, while the size packs a fittable word to within a pixel of its line: that word ran past its block
   and was cut with ... ("📺📺📺📺📺📺📺 CORE_SW_01_STAGE_LEFT_RA" on a network switch, 11.5 px: "📺📺📺📺📺📺..." at 90 % and 115 %; a router named
   33 Japanese letters and 70 x 照, 16.5 px, at 115 %), where the base page draws them at the bar's size with no fittable word cut. Now a
   size is taken only when every fittable piece also fits its line (R) as drawn at the other Help > Accessibility sizes (setA11yScale's
   90 % and 115 %, and any other size in force), measured by the browser itself on a hidden span with that zoom, outside the body (no
   canvas reproduces the zoomed widths: up to 7.8 px off). A piece of printable ASCII only is drawn by the bar's own face, which keeps
   its width under the zoom (within 0.1 %, less than the pixel of air), and a piece narrower than four fifths of the line cannot reach
   it (the most seen is 5 % wider): neither is measured, so a Latin name is fitted exactly as before. On paper (_wtlNmPaper; Simple's
   sheet, o.paper) the name is drawn at 100 % and only the 100 % measure counts (_wtlNmPap). (B) _wtlNmSize measured every piece of the
   whole name, a piece repeated thousands of times included (a pasted 40,000-letter router name redrew about a third slower than on the
   16lc-midword-fix page): each distinct word and piece is measured once; the size found is the same. The layout at the size found
   (_wtlNmMid: the lines, a mid-word line filled to the last letter that fits) is measured at 100 %, as before. */
var _wtlNmPap = false;   /* a name fitted for paper (drawn at 100 %): _wtlNmPaper, Simple's sheet */
/* ── 16lr-sheetfit (#24, Omar: "24 yes"): an exported Wire sheet takes the shape of the paper it is for, so the drawing fills the
   page instead of leaving a blank band under it. The PDF's sheet fills the printable area its window prints (@page margin 0.3 in,
   the sheet at most h - 0.7 in high); an SVG or PNG has no margins, so its sheet is the paper's own shape. The sheet stays as wide
   as before (the frame, key and title block keep their size); its height follows. The Look Book's Wire page keeps its sheet. ── */
function _wireSheetFit(kind){ const sp=_wireSheetSpec(); return (kind==='print')?{w:sp.w-0.6,h:sp.h-0.7}:{w:sp.w,h:sp.h}; }
function _wireSheetH(sh,W,fit){ if(fit&&fit.w>0&&fit.h>0) return Math.round(W*fit.h/fit.w); return Math.round(1131*sh.h/8.5); }
/* on paper (_wireBuildAdvancedExportSvg, after the pencils are removed): a name drawn as lines is fitted again to the room the pencil
   left; a name on one line stays as it is; the mark is removed */
function _wtlNmPaper(root){
  if(!root || !root.querySelectorAll) return;
  const pp = _wtlNmPap; _wtlNmPap = true;   /* 16lc-onlyword-fix: paper is drawn at 100 % */
  try {
  root.querySelectorAll('.wtl-nm-show[data-wtl-fit]').forEach(function(sh){
    sh.removeAttribute('data-wtl-fit');
  });
  } finally { _wtlNmPap = pp; }
}

// Advanced export — clone the live SVG (since the layout is free-form
// and lives in wireAdvanced.{sources,dests,dsms,wires,routers}), crop
// its viewBox to the actual content bounds, apply a theme backdrop, and
// return a standalone SVG string.
function _wireBuildAdvancedExportSvg(theme, opts){
  opts = opts || {};
  let live = opts.slb ? null : document.querySelector('#wire-diagram svg');   /* 16lb-simple: a Simple sheet is always drawn off screen, without selection, filter or handles */
  let _advTmp = null;
  // The wire overlay is usually CLOSED when the Look Book export runs
  // (home toolbar) — there's no live SVG, or only a display:none one
  // whose getBBox() measures nothing. Headless-render the advanced
  // diagram into an off-screen (but rendered) container so the export
  // always carries the real diagram (2026-08-27, 16dv).
  const _liveHidden = live && !(live.getClientRects && live.getClientRects().length);
  if(!live || _liveHidden){
    try{
      _advTmp = document.createElement('div');
      _advTmp.style.cssText = 'position:absolute;left:-100000px;top:0;width:1600px;height:1000px;overflow:hidden';
      document.body.appendChild(_advTmp);
      if(opts.slb) _slbRenderDiagram(_advTmp, true); else _wireRenderAdvancedDiagram(_advTmp);   /* 16lb-simple */
      const _t2 = _advTmp.querySelector('svg');
      if(_t2) live = _t2;
    }catch(e){ if(_advTmp){ _advTmp.remove(); _advTmp = null; } }
  }
  if(!live){
    if(_advTmp){ _advTmp.remove(); _advTmp = null; }
    return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="400" height="60" viewBox="0 0 400 60"><text x="20" y="36" font-family="-apple-system,Helvetica,Arial,sans-serif" font-size="14" fill="#888">No Advanced diagram on the current page.</text></svg>';
  }
  const clone = live.cloneNode(true);
  if(!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  if(!clone.getAttribute('xmlns:xlink')) clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  // Strip interactive-only elements that shouldn't be in the export
  // (mid-handle drag dots, drop hints, marquee selection rect).
  clone.querySelectorAll('.rt-btn.armed').forEach(function(b){ b.classList.remove('armed'); });   // 16jx: no flashing on paper
  clone.querySelectorAll('foreignObject').forEach(function(fo){ if(fo.querySelector('.wire-router-foot')) fo.setAttribute('height', String(Math.max(0, (parseFloat(fo.getAttribute('height')) || 0) - 36))); });   // 16jw: no footer in the export
  clone.querySelectorAll('.wire-router-foot, .r-x, .wire-src-pen, .wire-router-pen, .wire-mid-handle, .wire-drop-hint, .wire-marquee, .wire-end-dot, .wire-src-outbtn, .wire-src-outbtn-glyph, .wire-dst-inbtn, .wire-dst-inbtn-glyph, .wire-edge-hit, .dv-add, .dv-x, .wire-srcport-cfo .wire-cable-btn-chev, .wire-seg-handle, .wtl-ui').forEach(el => el.remove());   /* 16ld-tools: .wtl-ui */
  _wtlNmPaper(clone);   /* 16lc-names: a tool's name fitted again to the room its pencil left on paper */
  // Drop any cursor/transition styles that came from CSS — exports
  // should look static, not interactive.
  clone.removeAttribute('style');
  // Crop viewBox to the actual content bounds (otherwise we'd export
  // the full padded "infinite" workspace with mostly empty area).
  // Use getBBox on each rendered group to find the union extent.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const groups = live.querySelectorAll('g.wire-node, g.wire-router, path.wire-edge, image.wire-thumb, rect.wire-router-bg');
  groups.forEach(g => {
    try {
      const bb = g.getBBox();
      if(bb.width === 0 && bb.height === 0) return;
      if(bb.x < minX) minX = bb.x;
      if(bb.y < minY) minY = bb.y;
      if(bb.x + bb.width  > maxX) maxX = bb.x + bb.width;
      if(bb.y + bb.height > maxY) maxY = bb.y + bb.height;
    } catch(e){}
  });
  if(_advTmp){ _advTmp.remove(); _advTmp = null; }
  let vbX, vbY, vbW, vbH;
  let isEmpty = false;
  if(isFinite(minX) && isFinite(minY) && isFinite(maxX) && isFinite(maxY) && maxX > minX && maxY > minY){
    const PAD = 40;
    vbX = Math.floor(minX - PAD);
    vbY = Math.floor(minY - PAD);
    vbW = Math.ceil(maxX - minX + PAD * 2);
    vbH = Math.ceil(maxY - minY + PAD * 2);
  } else {
    // Empty page — give it a sensible small frame and an "Empty" label
    // so it doesn't blow out to thousands of pixels of blank workspace.
    vbX = 0; vbY = 0; vbW = 600; vbH = 120;
    isEmpty = true;
    // Strip everything from the clone so the placeholder is the only
    // thing visible (and the clone's previous content can't bleed in).
    while(clone.firstChild) clone.removeChild(clone.firstChild);
    const ns0 = 'http://www.w3.org/2000/svg';
    const txt = document.createElementNS(ns0, 'text');
    txt.setAttribute('x', vbW / 2);
    txt.setAttribute('y', vbH / 2 + 6);
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('font-family', '-apple-system,Helvetica,Arial,sans-serif');
    txt.setAttribute('font-size', '14');
    txt.setAttribute('font-style', 'italic');
    txt.setAttribute('fill', theme === 'light' ? '#94a3b8' : 'rgba(255,255,255,0.4)');
    txt.appendChild(document.createTextNode('(Empty page, nothing placed on this canvas)'));
    clone.appendChild(txt);
  }
  clone.setAttribute('viewBox', vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH);
  clone.setAttribute('width', vbW);
  clone.setAttribute('height', vbH);
  // Theme backdrop. opts.transparent skips it for PDF embeds that supply
  // their own page background.
  if(!opts.transparent){
    const bg = (theme === 'light') ? '#ffffff' : '#0a0e16';
    const ns = 'http://www.w3.org/2000/svg';
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', vbX);
    rect.setAttribute('y', vbY);
    rect.setAttribute('width', vbW);
    rect.setAttribute('height', vbH);
    rect.setAttribute('fill', bg);
    clone.insertBefore(rect, clone.firstChild);
  }
  // 16ei: Cable Colour Code key below the diagram (types in use on this page).
  if(!isEmpty && !opts.noLegend){
    const _lg = _wireLegendSVG(vbX + 16, vbY + vbH + 8, theme);
    if(_lg.h > 0){
      vbH = vbH + _lg.h + 16;
      clone.setAttribute('viewBox', vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH);
      clone.setAttribute('height', vbH);
      const _bgRect = (!opts.transparent) ? clone.firstChild : null;
      if(_bgRect && String(_bgRect.tagName).toLowerCase() === 'rect') _bgRect.setAttribute('height', vbH);
      clone.insertAdjacentHTML('beforeend', _lg.svg);
    }
  }
  // Embed the page CSS so <foreignObject> HTML (source cards, router I/O
  // tiles) renders with the same styling in the export as it does on
  // screen. Without this the foreignObject content shows up unstyled —
  // bare divs with no borders, colors, or layout.
  const ns = 'http://www.w3.org/2000/svg';
  const styleEl = document.createElementNS(ns, 'style');
  // Collect every <style> block + linked stylesheet text from the page.
  // CSSStyleSheet.cssRules gives us the resolved text whether the source
  // was an inline <style> or an external file (same-origin only — fine
  // here since the app is one HTML file).
  // 2026-08-27 (16dv): capture ONLY :root variable rules and
  // #wire-overlay-scoped rules, re-scoped to .lb-wire-export (set on the
  // export SVG root below). A <style> inside an inline SVG applies to the
  // WHOLE host document — embedding the app's full stylesheet leaked
  // body{height:100vh;display:flex;overflow:hidden} into the Look Book
  // and crushed every page into one viewport (the "blank look book" bug).
  let cssText = '';
  try {
    for(let i = 0; i < document.styleSheets.length; i++){
      let _rules; try { _rules = document.styleSheets[i].cssRules; } catch(e){ continue; }
      if(!_rules) continue;
      for(let j = 0; j < _rules.length; j++){
        const _r = _rules[j];
        const _sel = _r.selectorText;
        if(!_sel) continue;                 // skip @media / @keyframes / @font-face
        const _kept = [];
        _sel.split(',').forEach(function(p){
          p = p.trim();
          if(p.indexOf(':root') === 0){ _kept.push(p); }
          else if(p.indexOf('#wire-overlay') === 0){ _kept.push(p.replace('#wire-overlay', '.lb-wire-export')); }
        });
        if(!_kept.length) continue;
        cssText += _kept.join(',') + _r.cssText.slice(_r.cssText.indexOf(String.fromCharCode(123))) + '\n';
      }
    }
  } catch(e){}
  // CRITICAL: most wire-tile styles are scoped to "#wire-overlay .foo".
  // The export SVG has no #wire-overlay ancestor, so those selectors
  // would never match and the foreignObject HTML would fall back to
  // browser default — the source/destination/router tiles would render
  // as a vertical stack of plain text with no chrome. (The #wire-overlay
  // scope is stripped AFTER the theme append below, so the appended
  // overrides lose their prefix too and actually match.)
  // Theme overrides — when exporting "light", flip the foreignObject
  // chrome so router I/O tiles, source cards, and custom-library tiles
  // print on white with dark text instead of the dark UI palette. Append
  // AFTER the captured page CSS so these win on specificity tie.
  if(theme === 'light'){
    cssText += '\n/* === wire export · LIGHT theme overrides === */\n'
      + '#wire-overlay .wire-router-tile,'
      + '#wire-overlay .wire-card,'
      + '#wire-overlay .wire-source-card{background:#ffffff !important;border-color:#94a3b8 !important;color:#1f2937 !important;box-shadow:0 0 0 1px rgba(0,0,0,.06) !important}\n'
      + '#wire-overlay .wire-router-tile *,'
      + '#wire-overlay .wire-card *,'
      + '#wire-overlay .wire-source-card *{color:#1f2937 !important;text-shadow:none !important}\n'
      + '#wire-overlay .wire-router-tile .r-hdr,'
      + '#wire-overlay .wire-router-tile .r-row,'
      + '#wire-overlay .wire-router-tile thead,'
      + '#wire-overlay .wire-router-tile th,'
      + '#wire-overlay .wire-router-tile td{background:#ffffff !important;color:#1f2937 !important;border-color:#94a3b8 !important}\n'
      + '#wire-overlay .wire-router-tile th{background:#f1f5f9 !important;color:#0e7490 !important;font-weight:800}\n'
      + '#wire-overlay .wire-router-tile .r-title{color:#0e7490 !important}\n'
      + '#wire-overlay .wire-router-tile .wire-router-title,#wire-overlay .wire-router-tile .wire-router-subtitle{background:#e2e8f0 !important;border-color:#94a3b8 !important}\n'   /* 16lb-simple: the title bars were dark with dark text on paper */
      + '#wire-overlay .wire-router-tile .wire-router-title,#wire-overlay .wire-router-tile .wire-router-title *{color:#0e7490 !important}\n'
      + '#wire-overlay .wire-device-grid .dv-conn{background:#f1f5f9 !important;border-color:#94a3b8 !important}\n';   // 16jd
  }
  cssText += '#wire-overlay .wire-router-title .wtl-name::placeholder{color:inherit !important;opacity:1 !important}\n';   /* 16ld-tools: an unnamed converter / switch prints its default name in the ink of its coloured bar */
  // Strip the #wire-overlay scope AFTER the theme append — appended earlier
  // the overrides kept their prefix and never matched inside the SVG.
  cssText = cssText.replace(/#wire-overlay\s+/g, '.lb-wire-export ');
  // Re-declare the skin accent vars LAST: the captured body[data-skin] override
  // can't match in a standalone SVG (no <body>), which would silently fall
  // back to the base :root cyan instead of the active skin's accent.
  cssText += '\n:root{--n-cyan:'+_wireResolveCyan()+';--n-cyan-rgb:'+_wireResolveCyanRgb()+'}\n';
  styleEl.appendChild(document.createTextNode(cssText));
  clone.setAttribute('class', ((clone.getAttribute('class') || '') + ' lb-wire-export').trim());
  clone.insertBefore(styleEl, clone.firstChild);
  return '<?xml version="1.0" encoding="UTF-8"?>' + new XMLSerializer().serializeToString(clone);
}

// Multi-page Advanced export — switches each page in turn, captures its
// SVG, restores the originally-active page. Caller can stack the SVGs
// vertically (for SVG / PNG export) or page-break them (for PDF).
function _wireGetAdvancedPagesForExport(theme, opts){
  if(!wireSettings || wireSettings.wireView !== 'advanced') return null;
  _wireAdvHelpers();
  const origPage = wireAdvanced._activePageId;
  const out = [];
  const used = wireAdvanced._pages.filter(p => _wireAdvPageUsed(p.id));   // 16iu: the spare page never prints
  (used.length ? used : wireAdvanced._pages.slice(0, 1)).forEach(p => {
    _wireSwitchPage(p.id);
    out.push({ id: p.id, name: p.name || ('Page ' + (out.length + 1)), svg: _wireBuildAdvancedExportSvg(theme, opts), legend: _lbuKeyRows() });   // 16ek: key rows per page; 16lu-cablekey: every cable
  });
  _wireSwitchPage(origPage);
  return out;
}

// Combine N page SVGs into a single tall SVG, each in its own nested
// <svg> with a header band above it. Used by SVG / PNG export so the
// user gets all 3 Advanced pages in one file.
function _wireCombinePagesIntoSingleSvg(pages, theme, opts){
  opts = opts || {};
  const HDR_H = 44;            // header band per page
  const PAGE_GAP = 30;         // vertical gap between pages
  const SIDE_PAD = 30;         // outer left/right padding
  const TOP_PAD = 30;
  const BOT_PAD = 30;
  const bg = (theme === 'light') ? '#ffffff' : '#0a0e16';
  const text = (theme === 'light') ? '#1f2937' : '#e8e8ea';
  const accent = (theme === 'light') ? '#0e7490' : _wireResolveCyan();
  // Parse each captured page SVG to read its viewBox.
  const parser = new DOMParser();
  const parsed = pages.map(p => {
    const doc = parser.parseFromString(p.svg, 'image/svg+xml');
    const root = doc.documentElement;
    const vbAttr = root.getAttribute('viewBox') || '0 0 100 100';
    const vb = vbAttr.split(' ').map(parseFloat);
    return { name: p.name, root: root, vbX: vb[0], vbY: vb[1], vbW: vb[2], vbH: vb[3] };
  });
  // Layout math — stack vertically, pages centered horizontally on the
  // widest page so narrower ones don't look offset.
  let maxW = 0;
  parsed.forEach(p => { if(p.vbW > maxW) maxW = p.vbW; });
  const totalW = maxW + SIDE_PAD * 2;
  let totalH = TOP_PAD;
  parsed.forEach((p, i) => {
    totalH += HDR_H + p.vbH;
    if(i < parsed.length - 1) totalH += PAGE_GAP;
  });
  totalH += BOT_PAD;
  // Build the wrapper SVG manually so we can position each page.
  let xml = '<?xml version="1.0" encoding="UTF-8"?>'
         + '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
         + 'width="' + totalW + '" height="' + totalH + '" viewBox="0 0 ' + totalW + ' ' + totalH + '">';
  if(!opts.transparent){
    xml += '<rect x="0" y="0" width="' + totalW + '" height="' + totalH + '" fill="' + bg + '"/>';
  }
  let y = TOP_PAD;
  const serializer = new XMLSerializer();
  parsed.forEach((p, i) => {
    const x = SIDE_PAD + (maxW - p.vbW) / 2;
    // Header band — single line with just the page name in the accent
    // colour (no separate "PAGE N" subtitle, which would double up when
    // the user kept the default "Page 1" / "Page 2" / "Page 3" names).
    xml += '<g transform="translate(' + x + ',' + y + ')">'
        +    '<rect x="0" y="0" width="' + p.vbW + '" height="' + HDR_H + '" fill="none"/>'
        +    '<text x="0" y="' + (HDR_H - 8) + '" font-family="-apple-system,Helvetica,Arial,sans-serif" font-size="18" font-weight="800" fill="' + accent + '" letter-spacing="1.4">' + _esc(p.name) + '</text>'
        +    '<line x1="0" y1="' + HDR_H + '" x2="' + p.vbW + '" y2="' + HDR_H + '" stroke="' + accent + '" stroke-opacity="0.4" stroke-width="1"/>'
        + '</g>';
    y += HDR_H;
    // Nest the page SVG. Its own viewBox handles internal coordinates;
    // we just place a fixed-size frame in the wrapper.
    const inner = serializer.serializeToString(p.root)
      // Strip XML decl + ensure xmlns is present on the nested element.
      .replace(/^<\?xml[^>]*\?>/, '');
    xml += '<svg x="' + x + '" y="' + y + '" width="' + p.vbW + '" height="' + p.vbH + '" viewBox="' + p.vbX + ' ' + p.vbY + ' ' + p.vbW + ' ' + p.vbH + '">'
        + inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
        + '</svg>';
    y += p.vbH + PAGE_GAP;
  });
  xml += '</svg>';
  return xml;
}

function _wireBuildExportSvg(theme, opts){
  // 2026-06-04: theme-aware standalone SVG builder. Mirrors the
  // layout math used by _wireRenderDiagram so the diagram looks the
  // same on screen and on the exported page. Caller picks 'light' or
  // 'dark'; default is 'dark' (matches Wire Mode UI). opts.transparent
  // skips the background rect (useful for embedding in PDF pages that
  // already have their own background).
  opts = opts || {};
  // Advanced view is free-form — the layout can't be recomputed from
  // screens/dsms because the tiles live in wireAdvanced with arbitrary
  // x/y positions (and possibly across multiple pages). Capture the
  // live on-screen SVG instead.
  if(typeof wireSettings === 'object' && wireSettings && wireSettings.wireView === 'advanced'){
    return _wireBuildAdvancedExportSvg(theme, opts);
  }
  /* 16lb-simple (8): the Simple drawing as it is drawn (tiles, router, cables), through the Advanced export's pipeline: drawn off
     screen without selection, preset filter or handles, cropped, the sheet's theme and cable key; it replaces the plain-SVG replica */
  const _it = _slbItems();
  if(!_it.src.length && !_it.dst.length && !_it.dsm.length) return '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="600" height="120" viewBox="0 0 600 120"><text x="300" y="66" text-anchor="middle" font-family="-apple-system,Helvetica,Arial,sans-serif" font-size="14" font-style="italic" fill="' + (theme === 'light' ? '#94a3b8' : 'rgba(255,255,255,0.4)') + '">No signal paths yet.</text></svg>';
  return _wireBuildAdvancedExportSvg(theme, Object.assign({}, opts, { slb: true }));
}
function _wireExportFilename(ext){
  let name = '';
  const showEl = document.getElementById('show-name');
  if(showEl && showEl.value) name = showEl.value.replace(/[^a-z0-9_-]/gi, '_');
  if(!name) name = 'wire-diagram';
  return name + '_wire.' + ext;
}
// ── 16ek: Drawing sheet — the RCM-style export page ─────────────────────
// Wraps a diagram SVG (Simple or one Advanced page) in a bordered drawing
// sheet: the diagram fitted into the drawing area, a right column with the
// Cable Colour Code box + Project title block + logo cell, and a footer strip
// "Page N | title | version". Used by the standalone SVG / PNG / PDF exports
// and by the Look Book's wire page. Sheet units: 1600 × 1131 (√2 landscape).
function _wireSheetFmtDate(iso){
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? (m[2] + '/' + m[3] + '/' + m[1]) : (iso || '—');
}
function _wireSheetSpec(key){ const k = key || (typeof wireSettings === 'object' && wireSettings && wireSettings.sheet) || 'letter'; return _WIRE_SHEETS[k] || _WIRE_SHEETS.letter; }
/* ══ 16li-print P3 (r16lq U3, Omar 2026-10-09, omar_07: "the verbiage AV LOOK BOOK is spelling over the lines") ══
   The Wire sheet's right column keeps its words inside its boxes at every sheet size (Letter ... A0 keep the column the same size, so
   one rule holds for all; the standalone Wire export and the Look Book's wire page both draw it here). _wireLogoWordSvg: the logo
   cell's AV LOOK BOOK wordmark exactly as before (30 px, 900, letter-spacing 6) when it fits; else its font size and letter-spacing
   come down together (the same letters and tracking, smaller) until the letters are 12 units clear of each box line, the word is
   centred on its letters (not on the space after the last one) and textLength holds it to that width in another viewer of the
   exported file. Measured in the sheets' font (_wireTextWidth): in Chrome on macOS the word was 304.8 units in its 294-unit cell.
   _wireTbFitText: a Project block value (show name, venue, client ...) that would run past its row's right line is set smaller (down
   to 8 px) and only when even that is too long cut with "…" (the Cable Colour Code's rule, 16kw-fix); a value that fits prints byte
   for byte as before. ══ */
function _wireLogoWordSvg(cx0, cw, lgY, ink){
  const T = 'AV LOOK BOOK', FS = 30, LS = 6, room = cw + 8 - 24;   /* the cell's box is cw + 8 wide: 12 clear of each line */
  const g = _wireTextWidth(T, FS, '900'), ink0 = g + (T.length - 1) * LS;   /* the letters, without the space after the last one */
  if(!(g > 0) || ink0 <= room) return '<text x="' + (cx0 + cw / 2) + '" y="' + (lgY + 48) + '" text-anchor="middle" font-size="30" font-weight="900" letter-spacing="6" fill="' + ink + '">AV LOOK BOOK</text>';
  const k = room / ink0, fs = Math.floor(FS * k * 10) / 10, ls = Math.floor(LS * k * 100) / 100;
  const adv = Math.round((_wireTextWidth(T, fs, '900') + T.length * ls) * 100) / 100;
  return '<text x="' + (Math.round((cx0 + cw / 2 + ls / 2) * 100) / 100) + '" y="' + (lgY + 48) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" letter-spacing="' + ls + '" textLength="' + adv + '" fill="' + ink + '">AV LOOK BOOK</text>';
}
function _wireTbFitText(x, y, val, fs, fw, room, ink, esc){
  let t = String(val), f = fs; const w = _wireTextWidth(t, fs, String(fw));
  if(!(w > room)) return '<text x="' + x + '" y="' + y + '" font-size="' + fs + '" font-weight="' + fw + '" fill="' + ink + '">' + esc(t) + '</text>';
  f = Math.max(8, Math.floor(fs * room / w * 10) / 10);
  if(_wireTextWidth(t, f, String(fw)) > room){ f = 8; while(t.length > 1 && _wireTextWidth(t + '…', 8, String(fw)) > room) t = t.slice(0, -1); t = t.replace(/\s+$/, '') + '…'; }
  return '<text x="' + x + '" y="' + y + '" font-size="' + f + '" font-weight="' + fw + '" fill="' + ink + '">' + esc(t) + '</text>';
}
function _wireSheetSvg(innerSvg, o){
  o = o || {};
  const light = (o.theme !== 'dark');
  const _sh = _wireSheetSpec(o.sheet);   // 16jf: Letter geometry scaled to the chosen sheet
  const W = Math.round(1600 * _sh.w / 11), H = _wireSheetH(_sh, W, o.fit), M = 20, RC = 310, FH = 44, PAD = 14;   /* 16lr-sheetfit */
  const paper = light ? '#ffffff' : '#0a0e16';
  const ink   = light ? '#111827' : '#e8e8ea';
  const line  = light ? '#111827' : '#c9d1dc';
  const muted = light ? '#6b7280' : 'rgba(255,255,255,0.55)';
  const bar   = light ? '#111827' : '#e8e8ea';
  const barTx = light ? '#ffffff' : '#0a0e16';
  const cellBg = light ? '#f8fafc' : 'rgba(255,255,255,0.04)';
  const FONT = '-apple-system,Helvetica,Arial,sans-serif';
  // Nest the diagram: keep its root element (class + scoped <style> ride along)
  // and just re-frame it into the drawing area.
  let nested = '';
  const NAME_H = 58;   // 16jf (Omar): the page name, large, in the sheet's upper-left corner
  const drawX = M + 6 + PAD, drawY = M + 6 + PAD + NAME_H;
  const colX = W - M - RC;
  const drawW = colX - PAD - drawX, drawH = (H - M - 6 - FH) - PAD - drawY;
  try{
    const doc = new DOMParser().parseFromString(String(innerSvg || '').replace(/^<\?xml[^>]*\?>/, ''), 'image/svg+xml');
    const r = doc.documentElement;
    if(r && String(r.tagName).toLowerCase() === 'svg' && !doc.querySelector('parsererror')){
      if(!r.getAttribute('viewBox')){
        r.setAttribute('viewBox', '0 0 ' + (parseFloat(r.getAttribute('width')) || 800) + ' ' + (parseFloat(r.getAttribute('height')) || 500));
      }
      r.setAttribute('x', drawX); r.setAttribute('y', drawY);
      r.setAttribute('width', drawW); r.setAttribute('height', drawH);
      r.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      nested = new XMLSerializer().serializeToString(r);
    }
  }catch(e){ nested = ''; }
  const esc = s => (typeof _esc === 'function') ? _esc(s) : String(s);
  let s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="' + FONT + '">';
  s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="' + paper + '"/>';
  // Frames — outer heavy, inner light (drawing-sheet convention).
  s += '<rect x="' + M + '" y="' + M + '" width="' + (W - 2 * M) + '" height="' + (H - 2 * M) + '" fill="none" stroke="' + line + '" stroke-width="2.5"/>';
  s += '<rect x="' + (M + 6) + '" y="' + (M + 6) + '" width="' + (W - 2 * M - 12) + '" height="' + (H - 2 * M - 12) + '" fill="none" stroke="' + line + '" stroke-width="1"/>';
  // 16jf: page name, upper-left, big — the first thing read on a printed sheet.
  s += '<text x="' + drawX + '" y="' + (M + 6 + PAD + 36) + '" font-size="34" font-weight="900" letter-spacing="3" fill="' + ink + '">' + esc(String(o.title || 'Signal Flow').toUpperCase()) + '</text>';
  s += '<line x1="' + drawX + '" y1="' + (M + 6 + PAD + NAME_H - 8) + '" x2="' + (colX - PAD) + '" y2="' + (M + 6 + PAD + NAME_H - 8) + '" stroke="' + line + '" stroke-width="1"/>';
  // Column divider + footer strip.
  s += '<line x1="' + colX + '" y1="' + (M + 6) + '" x2="' + colX + '" y2="' + (H - M - 6) + '" stroke="' + line + '" stroke-width="2"/>';
  const fy = H - M - 6 - FH;
  s += '<line x1="' + (M + 6) + '" y1="' + fy + '" x2="' + colX + '" y2="' + fy + '" stroke="' + line + '" stroke-width="2"/>';
  const pgW = 120, verW = 90;
  s += '<line x1="' + (M + 6 + pgW) + '" y1="' + fy + '" x2="' + (M + 6 + pgW) + '" y2="' + (H - M - 6) + '" stroke="' + line + '" stroke-width="1.5"/>';
  s += '<line x1="' + (colX - verW) + '" y1="' + fy + '" x2="' + (colX - verW) + '" y2="' + (H - M - 6) + '" stroke="' + line + '" stroke-width="1.5"/>';
  const ftY = fy + FH / 2 + 5;
  s += '<text x="' + (M + 6 + pgW / 2) + '" y="' + ftY + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + ink + '">' + esc(o.pageLabel || 'Page 1') + '</text>';
  s += '<text x="' + ((M + 6 + pgW + colX - verW) / 2) + '" y="' + ftY + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + ink + '">' + esc(o.title || 'Full System') + '</text>';
  s += '<text x="' + (colX - verW / 2) + '" y="' + ftY + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + ink + '">' + esc(o.version || 'V1') + '</text>';
  // The diagram.
  s += nested;
  // ── Right column ──
  const cx0 = colX + 12, cw = RC - 24;
  let cy = M + 6 + 12;
  function barRow(label){
    s += '<rect x="' + cx0 + '" y="' + cy + '" width="' + cw + '" height="26" fill="' + bar + '"/>';
    s += '<text x="' + (cx0 + cw / 2) + '" y="' + (cy + 17) + '" text-anchor="middle" font-size="12" font-weight="800" letter-spacing="1.2" fill="' + barTx + '">' + esc(label) + '</text>';
    cy += 26;
  }
  // Cable Colour Code box.
  const rows = Array.isArray(o.legendRows) ? o.legendRows : [];
  const keyTop = cy;
  barRow('CABLE COLOUR CODE');
  if(!rows.length){
    s += '<rect x="' + cx0 + '" y="' + cy + '" width="' + cw + '" height="28" fill="' + cellBg + '" stroke="' + line + '" stroke-width="0.8"/>';
    s += '<text x="' + (cx0 + 10) + '" y="' + (cy + 18) + '" font-size="10" font-style="italic" fill="' + muted + '">' + 'No cables on this page' + '</text>';   /* 16lu-cablekey: every cable is listed now, so an empty key means no cable */
    cy += 28;
  } else {
    let _lbuR = rows;   /* 16lu-cablekey: the key stays above the PROJECT block (Letter: 26 rows); past that its last row reads + n more */
    { const _mx = Math.max(1, Math.floor((H - 518) / 26)); if(rows.length > _mx) _lbuR = rows.slice(0, _mx - 1).concat([{ more: rows.length - (_mx - 1) }]); }
    _lbuR.forEach(r => {
      if(r.more){ s += '<rect x="' + cx0 + '" y="' + cy + '" width="' + cw + '" height="26" fill="' + cellBg + '" stroke="' + line + '" stroke-width="0.8"/>'; s += '<text x="' + (cx0 + 10) + '" y="' + (cy + 17) + '" font-size="10" font-style="italic" fill="' + muted + '">+ ' + r.more + ' more on the drawing</text>'; cy += 26; return; }
      const sp = r.spec; const rh = 26;
      s += '<rect x="' + cx0 + '" y="' + cy + '" width="' + cw + '" height="' + rh + '" fill="' + cellBg + '" stroke="' + line + '" stroke-width="0.8"/>';
      // colour block (RCM style) + type label
      s += '<rect x="' + (cx0 + 1) + '" y="' + (cy + 1) + '" width="112" height="' + (rh - 2) + '" fill="' + sp.color + '"/>';
      if(!sp.untyped) s += _lbIconSVGGroup(_lbConnIconKey(sp.type), cx0 + 5, cy + 4, 18, '#0a0e16');   // 16jj
      if(sp.untyped) s += _wireKeyFitLabel(sp.type, cx0, cy, false, esc).replace('fill="#0a0e16"', 'fill="' + _lbuInk(sp.color) + '"');   /* 16lu-cablekey: a source with no cable type, by its name */
      else if(sp.fam === 'custom') s += _wireKeyFitLabel(sp.type, cx0, cy, !!_lbConnIconKey(sp.type), esc);   /* 16kw-fix: a typed name stays in its block */
      else
      s += '<text x="' + (cx0 + 66) + '" y="' + (cy + 17) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0a0e16">' + esc(sp.type) + '</text>';
      // line sample with pattern + arrow
      const lx0 = cx0 + 124, lx1 = (sp.fam === 'custom' || sp.untyped) ? cx0 + 150 : cx0 + cw - 40, ly = cy + rh / 2;   /* 16kw-menus: a typed connector: a short grey sample and the words below */
      if(sp.roundStart) s += '<circle cx="' + (lx0 + 4) + '" cy="' + ly + '" r="3.2" fill="' + paper + '" stroke="' + sp.color + '" stroke-width="1.6"/>';
      s += '<path d="M' + (sp.roundStart ? lx0 + 8 : lx0) + ' ' + ly + ' H' + lx1 + '" stroke="' + sp.color + '" stroke-width="' + sp.sw + '" fill="none"' + (sp.dash ? ' stroke-dasharray="' + sp.dash + '"' : '') + '/>';
      s += '<path d="M' + lx1 + ' ' + (ly - 5) + ' L' + (lx1 + 10) + ' ' + ly + ' L' + lx1 + ' ' + (ly + 5) + ' Z" fill="' + sp.color + '"/>';
      if(sp.fam === 'custom') s += '<text x="' + (lx1 + 18) + '" y="' + (cy + 17) + '" font-size="9" font-style="italic" fill="' + muted + '">no colour code</text>';
      else if(sp.untyped) s += '<text x="' + (lx1 + 18) + '" y="' + (cy + 17) + '" font-size="9" font-style="italic" fill="' + muted + '">no cable type</text>';   /* 16lu-cablekey */   /* 16kw-menus: grey is not a colour code: every typed connector draws grey */
      s += '<text x="' + (cx0 + cw - 6) + '" y="' + (cy + 17) + '" text-anchor="end" font-size="9" fill="' + muted + '">' + r.sources.length + '</text>';
      cy += rh;
    });
  }
  s += '<rect x="' + (cx0 - 4) + '" y="' + (keyTop - 4) + '" width="' + (cw + 8) + '" height="' + (cy - keyTop + 8) + '" fill="none" stroke="' + line + '" stroke-width="1.5"/>';
  cy += 22;
  // Project title block.
  const tbTop = cy;
  barRow('PROJECT');
  const meta = (typeof showMeta === 'object' && showMeta) ? showMeta : {};
  const gv = id => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
  const drawn = (typeof _fmtMDY === 'function') ? _fmtMDY(new Date()) : '';
  const tbRows = [
    ['Project',     gv('show-name') || 'Untitled Show', true],
    ['Date Created', _wireSheetFmtDate(gv('show-date'))],   /* 16kv-dates */
    ['Venue',       gv('show-venue') || '—'],
    ['Client',      meta.client || '—'],
    ['Job No',      meta.jobNo || '—'],
    ['Designer',    meta.designer || '—'],
    ['Drawn By',    meta.drawnBy || '—'],
    ['Project Ver', meta.projectVer || 'V1'],
    ['Drawn',       drawn]
  ];
  tbRows.forEach(r => {
    const rh = r[2] ? 40 : 28;
    s += '<rect x="' + cx0 + '" y="' + cy + '" width="' + cw + '" height="' + rh + '" fill="none" stroke="' + line + '" stroke-width="0.8"/>';
    s += '<text x="' + (cx0 + 10) + '" y="' + (cy + (r[2] ? 24 : 18)) + '" font-size="10.5" font-weight="700" fill="' + muted + '">' + esc(r[0]) + ':</text>';
    s += _wireTbFitText(cx0 + 108, cy + (r[2] ? 26 : 18), r[1], r[2] ? 16 : 11.5, r[2] ? 800 : 600, cw - 108 - 8, ink, esc);   /* 16li-print P3: a value stays inside its row */
    cy += rh;
  });
  s += '<rect x="' + (cx0 - 4) + '" y="' + (tbTop - 4) + '" width="' + (cw + 8) + '" height="' + (cy - tbTop + 8) + '" fill="none" stroke="' + line + '" stroke-width="1.5"/>';
  // Logo cell — bottom of the column (wordmark until a logo upload exists).
  const lgH = 96, lgY = H - M - 6 - 12 - lgH;
  s += '<rect x="' + (cx0 - 4) + '" y="' + lgY + '" width="' + (cw + 8) + '" height="' + lgH + '" fill="none" stroke="' + line + '" stroke-width="1.5"/>';
  if(meta.logo){
    // 16el: the company logo uploaded in Project Info, fitted inside the cell.
    s += '<image href="' + meta.logo + '" x="' + (cx0 + 6) + '" y="' + (lgY + 8) + '" width="' + (cw - 12) + '" height="' + (lgH - 16) + '" preserveAspectRatio="xMidYMid meet"/>';
  } else {
    s += _wireLogoWordSvg(cx0, cw, lgY, ink);   /* 16li-print P3: the wordmark stays inside the logo cell at every sheet size (omar_07) */
    s += '<text x="' + (cx0 + cw / 2) + '" y="' + (lgY + 72) + '" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="4" fill="' + muted + '">WIRE</text>';
  }
  s += '</svg>';
  return s;
}
// One sheet per page: Simple = 1 ("Full System"), Advanced = its pages.
function _wireExportSheetList(theme, fit){   /* 16lr-sheetfit: fit = the paper the sheets are drawn for, in inches (none: the Letter shape, as the Look Book draws it) */
  const ver = (typeof showMeta === 'object' && showMeta && showMeta.projectVer) ? showMeta.projectVer : 'V1';
  if(wireSettings && wireSettings.wireView === 'advanced'){
    const pages = _wireGetAdvancedPagesForExport(theme, { transparent: true, noLegend: true }) || [];
    // Default-named pages ("Page 2") would echo the page label in the title cell — use a real sheet title instead.
    return pages.map((p, i) => _wireSheetSvg(p.svg, { theme: theme, pageLabel: 'Page ' + (i + 1), title: (/^page\s*\d+$/i.test(String(p.name || '').trim()) ? 'Signal Flow' : p.name), version: ver, legendRows: p.legend, fit: fit }));
  }
  return [_wireSheetSvg(_wireBuildExportSvg(theme, { transparent: true, noLegend: true }), { theme: theme, pageLabel: 'Page 1', title: 'Full System', version: ver, legendRows: _lbuKeyRows(), fit: fit })];   /* 16lu-cablekey */
}
/* 16kk: a sheet's own size, read from the root tag _wireSheetSvg wrote (Letter 1600 x 1131 up to A0 6809 x 4406) */
function _wireSheetDims(sh){
  const tag = String(sh || '').slice(0, 600); const end = tag.indexOf('>'); const head = end > 0 ? tag.slice(0, end) : tag;
  const num = function(attr){ const m = new RegExp('\\s' + attr + '="([0-9.]+)"').exec(head); return m ? parseFloat(m[1]) : 0; };
  let w = num('width'), h = num('height');
  if(!(w > 0 && h > 0)){ const vb = /\sviewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(head); if(vb){ w = parseFloat(vb[1]); h = parseFloat(vb[2]); } }
  if(!(w > 0 && h > 0)){ const sp = _wireSheetSpec(); w = Math.round(1600 * sp.w / 11); h = Math.round(1131 * sp.h / 8.5); }
  return { w: w, h: h };
}
/* 16kk: PNG raster scale. 2x like before while it fits; a big sheet or a tall stack backs off so the canvas stays
   inside what Chrome / Electron can encode (longest side 16384 px, 100 megapixels). */
function _wirePngScale(w, h){
  w = Math.max(1, w || 0); h = Math.max(1, h || 0);
  const s = Math.min(2, 16384 / Math.max(w, h), Math.sqrt(100e6 / (w * h)));
  return Math.max(0.25, s);
}
// Stack N sheets vertically into one SVG (SVG / PNG downloads).
function _wireStackSheets(sheets, theme){
  const GAP = 28;
  const n = Math.max(1, sheets.length);
  const dims = sheets.map(_wireSheetDims);   /* 16kk: each sheet's real size, not a fixed Letter */
  const W = dims.reduce(function(m, d){ return Math.max(m, d.w); }, 0) || 1600;
  const totalH = (dims.reduce(function(t, d){ return t + d.h; }, 0) || 1131) + (n - 1) * GAP;
  let yOff = 0;
  const bg = (theme === 'light') ? '#e5e7eb' : '#050608';
  let xml = '<?xml version="1.0" encoding="UTF-8"?>'
          + '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + totalH + '" viewBox="0 0 ' + W + ' ' + totalH + '">'
          + '<rect x="0" y="0" width="' + W + '" height="' + totalH + '" fill="' + bg + '"/>';
  sheets.forEach((sh, i) => {
    xml += sh.replace(/^<svg /, '<svg x="' + Math.round((W - dims[i].w) / 2) + '" y="' + yOff + '" ');
    yOff += dims[i].h + GAP;
  });
  return xml + '</svg>';
}
function _wireExportSheetsSvg(theme){ return _wireStackSheets(_wireExportSheetList(theme, _wireSheetFit('paper')), theme); }   /* 16lr-sheetfit */

function _wireExportSvg(theme){
  // In Advanced, build a combined stacked SVG with all pages. In Simple,
  // there's only the one diagram.
  const svg = _wireExportSheetsSvg(theme);   // 16ek: RCM-style drawing sheet(s)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = _wireExportFilename('svg');
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 800);
}
// Resolve the active skin's cyan for STANDALONE exports — CSS custom
// properties don't exist inside an exported SVG file, so raw var(--n-cyan)
// falls back to black. Falls back to the Black-skin cyan if unreadable.
function _wireResolveCyan(){ try{ const v=getComputedStyle(document.body).getPropertyValue('--n-cyan').trim(); return v||'#4ec3e0'; }catch(e){ return '#4ec3e0'; } }
function _wireResolveCyanRgb(){ try{ const v=getComputedStyle(document.body).getPropertyValue('--n-cyan-rgb').trim(); return v||'78,195,224'; }catch(e){ return '78,195,224'; } }
function _wireExportPng(theme){
  const svg = _wireExportSheetsSvg(theme);   // 16ek: RCM-style drawing sheet(s)
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);   /* 16kk: a data: URL, not a blob: URL. Chrome taints the canvas for a blob: SVG that holds HTML tiles and the PNG never came out */
  const img = new Image();
  img.onload = function(){
    const SCALE = _wirePngScale(img.width, img.height);   /* 16kk: follows the sheet size, capped */
    const canvas = document.createElement('canvas');
    canvas.width = img.width * SCALE;
    canvas.height = img.height * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = (theme === 'light') ? '#ffffff' : '#0a0e16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob(function(pngBlob){
      if(!pngBlob){ if(typeof showAlert==='function') showAlert({variant:'error',title:'PNG export failed',message:'The diagram could not be encoded as PNG (it may be too large for this browser).\nUse Export SVG or PDF instead, both keep full quality.'}); return; }
      const u = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = u; a.download = _wireExportFilename('png');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(u); }, 800);
    }, 'image/png');
  };
  img.onerror = function(){
    URL.revokeObjectURL(url);
    if(typeof showAlert==='function') showAlert({variant:'error',title:'PNG export failed',message:'This browser could not rasterize the diagram (Safari limits SVG-with-HTML rendering).\nUse Export SVG or PDF instead, both keep full quality.'});
  };
  img.src = url;
}
function _wireExportPdf(theme){
  const _sh = _wireSheetSpec();   // 16jf: the chosen sheet drives the print page size
  const bg = (theme === 'light') ? '#ffffff' : '#0a0e16';
  const text = (theme === 'light') ? '#1f2937' : '#e8e8ea';
  const accent = (theme === 'light') ? '#0e7490' : _wireResolveCyan();
  const title = (document.getElementById('show-name') && document.getElementById('show-name').value) || 'Look Book';
  // In Advanced, build a printable section per page so the PDF naturally
  // breaks one wire-page per PDF page. In Simple there's just the one.
  const isAdv = (wireSettings && wireSettings.wireView === 'advanced');
  let sections = [];
  // 16ek: every page is a self-contained drawing sheet (frame, key, title
  // block, footer) — no extra header chrome around it.
  sections = _wireExportSheetList(theme, _wireSheetFit('print')).map(sh => ({ label: '', svg: sh }));   /* 16lr-sheetfit */
  let bodyHtml = '';
  sections.forEach((s, i) => {
    bodyHtml += '<div class="page' + (i > 0 ? ' page-break' : '') + '">';
    bodyHtml += '<div class="svg-wrap">' + s.svg + '</div>';
    bodyHtml += '</div>';
  });
  const html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
    + '<title>' + _esc(title) + ', Wire Diagram</title>'
    + '<style>@page{size:' + _sh.w + 'in ' + _sh.h + 'in;margin:0.3in}'
    + '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    + 'body{margin:0;background:' + bg + ';color:' + text + ';font-family:-apple-system,Helvetica,Arial,sans-serif;padding:0}'
    + '.hdr{font-size:14px;font-weight:700;color:' + accent + ';letter-spacing:.06em;margin-bottom:6px}'
    + '.sub{font-size:11px;color:' + text + ';opacity:.7;margin-bottom:18px;letter-spacing:.04em}'
    + '.page{}'
    + '.page-break{page-break-before:always;padding-top:0}'
    + '.page-label{font-size:12px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:' + accent + ';margin-bottom:10px;border-bottom:1px solid ' + accent + ';padding-bottom:4px}'
    + '.svg-wrap{display:flex;justify-content:center;align-items:center}'
    + '.svg-wrap>svg{width:100%;max-height:' + (Math.round((_sh.h - 0.7) * 100) / 100) + 'in;height:auto;display:block}'
    + '</style></head><body>'
    + bodyHtml
    + '<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){window.print();},600);});<\/script>'
    + '</body></html>';
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const w = window.open(url, '_blank');
  if(!w){
    if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'Your browser blocked the export window', message: 'Allow pop-ups for this page, then export the Wire diagram again.' });
  }
}
function _wireKeyFitLabel(type, cx0, cy, hasIcon, esc){
  const L = hasIcon ? 26 : 6, R = 110, room = R - L, w11 = _wireTextWidth(type, 11, '800');
  if(w11 <= 2 * Math.min(66 - L, R - 66)) return '<text x="' + (cx0 + 66) + '" y="' + (cy + 17) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0a0e16">' + esc(type) + '</text>';
  let size = Math.max(8, Math.floor(110 * room / w11) / 10), t = String(type);
  if(_wireTextWidth(t, size, '800') > room){ size = 8; while(t.length > 1 && _wireTextWidth(t + '…', 8, '800') > room) t = t.slice(0, -1); t = t.replace(/\s+$/, '') + '…'; }
  return '<text x="' + (cx0 + (L + R) / 2) + '" y="' + (cy + 17) + '" text-anchor="middle" font-size="' + size + '" font-weight="800" fill="#0a0e16">' + esc(t) + '</text>';
}
// Export key (SVG string) drawn at (x,y); returns {svg, h}. h = 0 → nothing in use.
function _wireLegendSVG(x, y, theme){
  const rows = _lbuKeyRows();   /* 16lu-cablekey: every cable */
  if(!rows.length) return { svg: '', h: 0 };
  const light = (theme === 'light');
  const txt = light ? '#1f2937' : '#e8e8ea';
  const muted = light ? 'rgba(31,41,55,0.55)' : 'rgba(255,255,255,0.45)';
  const ROW = 18, TITLE = 16, LINE_W = 54;
  let s = '<g class="wire-cable-key-svg">';
  s += '<text x="' + x + '" y="' + (y + 11) + '" fill="' + muted + '" font-size="9" font-weight="800" letter-spacing="1.6">CABLE COLOUR CODE</text>';
  rows.forEach((r, i) => {
    const sp = r.spec;
    const cy = y + TITLE + 6 + i * ROW + 6;
    s += '<path d="M' + x + ' ' + cy + ' H' + (x + LINE_W) + '" stroke="' + sp.color + '" stroke-width="' + sp.sw + '" fill="none"' + (sp.dash ? ' stroke-dasharray="' + sp.dash + '"' : '') + ' marker-end="' + sp.markerEnd + '"' + (sp.markerStart ? ' marker-start="' + sp.markerStart + '"' : '') + '/>';
    if(!sp.untyped) s += _lbIconSVGGroup(_lbConnIconKey(sp.type), x + LINE_W + 10, cy - 6.5, 13, sp.color);   // 16jj; 16lu-cablekey: none for a source's name
    s += '<text x="' + (x + LINE_W + 28) + '" y="' + (cy + 3.5) + '" fill="' + txt + '" font-size="10" font-weight="700">' + _esc(sp.type) + '</text>';
    s += '<text x="' + (x + LINE_W + 28 + ((sp.fam === 'custom' || sp.untyped) ? Math.max(72, Math.ceil(_wireTextWidth(sp.type, 10, '700')) + 10) : 72)) + '" y="' + (cy + 3.5) + '" fill="' + muted + '" font-size="9">' + _esc(sp.label) + ' · ' + r.sources.length + ' line' + (r.sources.length === 1 ? '' : 's') + '</text>';
  });
  s += '</g>';
  return { svg: s, h: TITLE + 6 + rows.length * ROW + 8 };
}
