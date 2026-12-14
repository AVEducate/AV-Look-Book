  // ── 16mb (2026-12-13): Omar testing 16lw ("when i added a layer to D5 which was logo and it was red, in I/O Patch the newest layer
  //    added to the patch list in simple should have been red but its pink"; "changing it in one tool changes it in the other two";
  //    "layers should be the exception to the system rule about colors") = 16mb-onecol, and "do a color highlight around the tiles for the
  //    cables instead of changing the color from the layer" = 16mb-cablering
  function _lxHex(c) { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? '#' + [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join('') : String(c || '').toLowerCase(); }
  function _lxSeen(c) { const d = document.createElement('div'); d.style.color = c; document.body.appendChild(d); const h = _lxHex(getComputedStyle(d).color); d.remove(); return h; }   /* what a colour looks like, whatever way it is written */
  function _lxCard(root, nm) { return $$(root + ' .iog-card').find(c => ($('.sys-name-input', c) || {}).value === nm); }
  function _lxTile(root, nm) { const c = _lxCard(root, nm); if (!c) return 'no card ' + nm; const t = $('.wire-thumb', c), a = $('.wire-thumb-auto', c), ring = getComputedStyle(t).boxShadow; return { tile: a ? _lxHex(getComputedStyle(a).backgroundColor) : 'a picture', bar: ($('.wire-color-swatch', c) || {}).value || '', ring: /0px 0px 0px 2px/.test(ring) ? _lxHex(ring) : '' }; }
  function _lxChip(pid, sid, n) { const c = $('#canvas-area .layer-chip[data-pid="' + pid + '"][data-sid="' + sid + '"][data-lid="' + n + '"] .chip-inner'); return c ? _lxHex(getComputedStyle(c).backgroundColor) : 'no chip'; }
  async function _lxBar(root, nm, v) { const i = $('.wire-color-swatch', _lxCard(root, nm)); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); await wait(450); }
  function _lxRing(card) { const t = card && card.querySelector('.wire-thumb'), s = t ? getComputedStyle(t).boxShadow : ''; return /0px 0px 0px 2px/.test(s) ? _lxHex(s) : ''; }   /* the highlight around a card's tile */
  /* 16mb-cablering: a tile with a cable type is outlined in that cable's colour: the chip's */
  function _lxEdge(w) { Object.keys(w || {}).forEach(k => { const o = w[k]; if (o && typeof o === 'object' && !Array.isArray(o)) { if (Array.isArray(o.chip) && 'border' in o) { if (!/^(Source|Destination|Output|Multiviewer)$/.test(o.chip[0])) o.border = o.chip[1]; } else _lxEdge(o); } }); return w; }
  async function _lxVp() { $('#topbar-nav-vp').click(); await wait(450); }
  async function _lxPick(card, rx) { $('.wire-cable-btn', card).click(); await wait(350); const o = $$('.sys-dd .sys-dd-item').find(e => e.getBoundingClientRect().height > 0 && rx.test((($('.item-text', e) || e).textContent || '').trim())); if (!o) throw new Error('no menu row ' + rx); o.click(); await wait(450); }

  // 16mb-onecol LX1
  await check('I/O Patch 16mb-onecol LX1 (Omar 2026-12-13: "when i added a layer to D5 which was logo and it was red, in I/O Patch the newest layer added to the patch list in simple should have been red but its pink"): content put on layers in Video Presets has its Video Presets colour on its I/O Patch card at once, Wire never opened: LOGO red, IMAG yellow (a layer is the exception to the orange / yellow rule), GFX A green, GFX the accent colour; looking lights no Save', async () => {
    await restore(); const names = ['LOGO', 'IMAG', 'GFX A', 'GFX'], pid = presets[0].id;
    setL(pid, screens[0].id, 1, 'LOGO'); setL(pid, screens[1].id, 2, 'IMAG'); setL(pid, screens[2].id, 1, 'GFX A'); setL(pid, screens[2].id, 2, 'GFX'); scheduleRender(); await wait(300); _isDirty = false; _captureCleanBaseline();
    await ioOpenSimple(); await wait(400);
    const got = {}, want = {}; names.forEach(n => { const v = _lxSeen(findContent(n).c); got[n] = _lxTile('#io-grid', n); want[n] = { tile: v, bar: v, ring: '' }; });
    ['LOGO'].forEach(n => { want[n].ring = got[n].ring; });   /* the example gives LOGO a cable type */
    got.red = got.LOGO.tile; want.red = '#ff4d5a'; got.dirty = _isDirty; want.dirty = false;
    return is(got, want, 'tile and colour bar of each card against its Video Presets colour / LOGO / Save');
  });

  // 16mb-onecol LX2
  await check('I/O Patch 16mb-onecol LX2 (Omar: "changing it in one tool changes it in the other two"): the colour bar of LOGO\'s card changes the layer on the canvas in the same Undo step, the library swatch of CAM 1 in Video Presets changes its card on the I/O Patch and in Wire, and one Undo puts both back', async () => {
    await restore(); const pid = presets[0].id, sid = screens[0].id; setL(pid, sid, 1, 'LOGO'); scheduleRender(); await ioOpenSimple(); await wait(350);
    const got = {}, want = {}, n0 = _undoStack.length; await _lxBar('#io-grid', 'LOGO', '#12ab34'); got.steps = _undoStack.length - n0; want.steps = 1;
    got.card = _lxTile('#io-grid', 'LOGO').tile; await _lxVp(); got.layer = _lxChip(pid, sid, 1); want.card = '#12ab34'; want.layer = '#12ab34';
    doUndo(); await wait(450); got.back = _lxChip(pid, sid, 1); want.back = '#ff4d5a';
    const it = customLibrary.find(c => c && c.l === 'CAM 1'), was = _lxSeen(findContent('CAM 1').c); setContentColor(it, '#7711ee'); scheduleRender(); await wait(300);
    await ioOpenSimple(); await wait(350); got.io = _lxTile('#io-grid', 'CAM 1').tile; openWireMode(); await wait(700); got.wire = _lxTile('#wire-sources-panel', 'CAM 1').tile; want.io = '#7711ee'; want.wire = '#7711ee';
    doUndo(); await wait(500); got.undone = _lxTile('#wire-sources-panel', 'CAM 1').tile; want.undone = was; closeWireMode(); await wait(250);
    return is(got, want, 'Undo steps / LOGO card, layer, after Undo / CAM 1 on I/O Patch, in Wire, after Undo');
  });

  // 16mb-cablering LX3
  await check('I/O Patch 16mb-cablering LX3 (Omar 2026-12-13: "do a color highlight around the tiles for the cables instead of changing the color from the layer"; 2026-09-29: "the work flow between both should match"): a cable type picked on a source, a destination and an AUX card leaves the tile its colour and draws a highlight around it in the cable type\'s colour (12G-SDI yellow, HDMI green), Set for all too; Clear takes the highlight away, the colour stays', async () => {
    await restore(); await ioOpenSimple(); await wait(350); const got = {}, want = {};
    const src = 'CLOCK', d = screens[0].name, a = dsms[0].name, c0 = _lxTile('#io-grid', src).tile, d0 = _lxTile('#io-grid', d).tile, a0 = _lxTile('#io-grid', a).tile;
    await _lxPick(_lxCard('#io-grid', src), /^12G-SDI/); got.src = _lxTile('#io-grid', src); want.src = { tile: c0, bar: c0, ring: '#f0c060' };
    await _lxPick(_lxCard('#io-grid', d), /^HDMI 2\.0/); got.dest = _lxTile('#io-grid', d); want.dest = { tile: d0, bar: d0, ring: '#6ee7a8' };
    await _lxPick(_lxCard('#io-grid', a), /^12G-SDI/); got.aux = _lxTile('#io-grid', a); want.aux = { tile: a0, bar: a0, ring: '#f0c060' };
    await _lxPick(_lxCard('#io-grid', src), /Clear/); got.clear = _lxTile('#io-grid', src); want.clear = { tile: c0, bar: c0, ring: '' };
    const all = () => $$('#io-grid .iog-k-src').map(c => $('.sys-name-input', c).value), before = all().map(n => _lxTile('#io-grid', n).tile); _sysApplyToAll('src-all', 'connector', { value: 'HDMI 2.0' }); await wait(500);
    got.all = [all().map(n => _lxTile('#io-grid', n).tile), Array.from(new Set(all().map(n => _lxTile('#io-grid', n).ring)))]; want.all = [before, ['#6ee7a8']];
    return is(got, want, 'CLOCK 12G-SDI / LEFT LED HDMI / DSM 1 12G-SDI / CLOCK cleared / Set for all HDMI [tiles, highlights]');
  });

  // 16mb-cablering LX4
  await check('Wire 16mb-cablering LX4 (Omar: "a color highlight around the tiles for the cables"): in the Wire drawing a tile with a cable type is outlined in the cable type\'s colour and its picture tile keeps the source\'s colour; a tile without one keeps its own outline; the printed Look Book, on white and on dark, has the same outlines', async () => {
    await restore(); const s = sources.find(x => x.name === 'CAM 1'); s.connectorType = '12G-SDI'; const pg = sources.find(x => x.name === 'PPT A'); pg.connectorType = 'HDMI 2.0'; openWireMode(); await wait(900);
    const tl = (r, n) => Array.from(r.querySelectorAll('.wire-adv-tile')).find(e => ((e.querySelector('.wire-source-name') || {}).textContent || '').trim().indexOf(n) === 0), line = (e, w) => { const c = (w || window).getComputedStyle(e); return _lxHex(c.outlineStyle === 'solid' ? c.outlineColor : c.borderTopColor); }, bc = e => e ? line(e) : 'no tile';
    const got = {}, want = {}; got.live = ['CAM 1', 'PPT A', 'CLOCK'].map(n => bc(tl(document.getElementById('wire-diagram'), n))); want.live = ['#f0c060', '#6ee7a8', _lxSeen(findContent('CLOCK').c)];
    got.pics = ['CAM 1', 'PPT A'].map(n => $$('#wire-diagram rect.wire-adv-thumb').some(r => String(r.getAttribute('fill')).toLowerCase() === _lxSeen(findContent(n).c))); want.pics = [true, true]; closeWireMode(); await wait(250);
    const keep = window._pdfOpts; try {
      for (const th of ['light', 'dark']) { window._pdfOpts = null; window._pdfOpts = Object.assign({}, _pdfOptsForSend(), { includePresets: true, theme: th, wireTheme: th }); const h = String(await exportPDF(true)), f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;top:0;width:1200px;height:900px'; document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(h); f.contentDocument.close(); await wait(700);
        const w = f.contentWindow, q = n => { const e = tl(f.contentDocument, n); return e ? line(e, w) : 'no tile'; }; got[th] = [q('CAM 1'), q('PPT A')]; want[th] = ['#f0c060', '#6ee7a8']; f.remove(); } } finally { window._pdfOpts = keep; }
    return is(got, want, 'outline of CAM 1 (12G-SDI), PPT A (HDMI), CLOCK (none) / the pictures keep CAM 1 and PPT A their colour / the same outlines printed on white and on dark');
  });

  // 16mb-onecol LX5
  await check('I/O Patch 16mb-onecol LX5: a rename keeps the colour (LOGO renamed on its card stays red; it turned blue, the colour of an older list), a colour this show gives GFX A counts after the I/O Patch was opened, and a show saved with two colours for CAM 1 opens as it was saved until the first change joins them', async () => {
    await restore(); const pid = presets[0].id, sid = screens[0].id; setL(pid, sid, 1, 'LOGO'); setL(pid, screens[1].id, 2, 'GFX A'); scheduleRender(); await ioOpenSimple(); await wait(350); const got = {}, want = {};
    const i = $('.sys-name-input', _lxCard('#io-grid', 'LOGO')); i.focus(); i.value = 'HOUSE LOGO'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); i.blur(); await wait(600); okDialogs(); await wait(200);
    got.renamed = [_lxSeen(findContent('HOUSE LOGO').c), _lxTile('#io-grid', 'HOUSE LOGO').tile, getL(pid, sid, 1)]; want.renamed = ['#ff4d5a', '#ff4d5a', 'HOUSE LOGO'];
    await _lxBar('#io-grid', 'GFX A', '#ff00aa'); await _lxVp(); got.gfxa = _lxChip(pid, screens[1].id, 2); want.gfxa = '#ff00aa';
    await restore(); sources.find(x => x.name === 'CAM 1').wireColor = '#84cc16'; const _o5 = JSON.parse(JSON.stringify(getProjectState())); delete _o5.customTypes.one; _applyProjectText(JSON.stringify(_o5));   /* a show from before 16mb has no mark */ await wait(700); okDialogs(); await ioOpenSimple(); await wait(350);
    const was = _lxSeen(findContent('CAM 1').c); got.old = [_lxTile('#io-grid', 'CAM 1').tile, was !== '#84cc16']; want.old = ['#84cc16', true]; await _lxBar('#io-grid', 'CAM 1', '#335577'); got.joined = _lxSeen(findContent('CAM 1').c); want.joined = '#335577';
    return is(got, want, 'LOGO renamed [presets, card, layer] / GFX A layer / an old show [card as saved, two colours] / after the first change');
  });
  // 16mb-onecol LX6 .. LX11: the gaps of the first attempt and what the plan's skeptic found
  const _lxAll = n => [_srcHex(findContent(n).c), _wireGetSourceMeta(n).wireColor, _srcHex(srcColour(n))];
  await check('I/O Patch 16mb-onecol LX6: a show made since this rule comes back from an older version that only looked at it (it gives every card a random colour): each card has its layers\' colour again, nothing reads as changed; a + Add source card, whose colour is its own, keeps it', async () => {
    await restore(); const s = JSON.parse(JSON.stringify(getProjectState())), got = {}, want = {}; s.customTypes.one = true; const P = _WIRE_COLOR_PALETTE; s.sources.forEach((x, i) => { x.wireColor = P[i % P.length]; }); s.sources.push({ name: 'SOURCE 30', type: 'PC', ioOnly: true, wireColor: '#5b9eff' });
    _applyProjectText(JSON.stringify(s)); await wait(300); _recomputeDirty(); got.same = s.sources.filter(x => !x.ioOnly).filter(x => { const c = _lxAll(x.name); return c[0] !== c[1]; }).map(x => x.name); want.same = []; got.own = _lxAll('SOURCE 30'); want.own = ['#5b9eff', '#5b9eff', '#5b9eff']; got.clean = [_isDirty, _undoStack.length]; want.clean = [false, 0];
    return is(got, want, 'sources whose card and layers differ / the + Add source card / [Save lit, Undo steps]');
  });
  await check('I/O Patch 16mb-onecol LX7: a name typed on a layer, as a background or on an AUX has a colour of its own from the start, the same on its layer, its card and in Wire, not orange or yellow (the system\'s) and not the one grey; looking at the I/O Patch and Wire changes none of them', async () => {
    await restore(); const p = presets[0], got = {}, want = {}, names = ['TALK BOX 1', 'TALK BOX 2', 'WALK IN', 'SIDE FEED']; homeSetL(p.id, screens[0].id, 1, names[0]); homeSetL(p.id, screens[1].id, 1, names[1]); setBgName(p.id, screens[1].id, names[2]); setDSMContent(p.id, dsms[0].id, names[3]); scheduleRender(); await wait(250); const a = names.map(_lxAll);
    got.one = a.filter(x => x[0] !== x[1] || x[1] !== x[2]).length; want.one = 0; got.palette = a.filter(x => !_WIRE_COLOR_PALETTE.includes(x[0])).length; want.palette = 0; got.two = a[0][0] !== a[1][0]; want.two = true; await ioOpenSimple(); await wait(350); openWireMode(); await wait(700); okDialogs(); closeWireMode(); await wait(250); got.after = JSON.stringify(names.map(_lxAll)) === JSON.stringify(a); want.after = true;
    return is(got, want, 'names whose colours differ / names with another colour than the palette\'s / the two on layers differ / the same after a look at the I/O Patch and Wire');
  });
  await check('I/O Patch 16mb-onecol LX8: a source taken off Video Presets only keeps its colour on its I/O card; a name taken off the Layer panel\'s list and typed again has the colour its card still shows', async () => {
    await restore(); const got = {}, want = {}, c = srcColour('LOGO'); _lbDelSrcVP('LOGO', true); await wait(150); got.off = [srcColour('LOGO'), !!_srcIo('LOGO').ioOnly]; want.off = [c, true]; await restore(); homeSetL(presets[0].id, screens[0].id, 1, 'TYPED ONE'); _wireSetSourceField('TYPED ONE', 'wireColor', '#335577'); await wait(150); deleteCustomLabel('TYPED ONE'); await wait(150); homeSetL(presets[0].id, screens[0].id, 1, 'TYPED ONE'); await wait(150); got.again = _lxAll('TYPED ONE'); want.again = ['#335577', '#335577', '#335577'];
    return is(got, want, 'LOGO off Video Presets [its card, I/O-only] / the name typed again [layer, card, the one colour]');
  });
  await check('Wire 16mb-onecol LX9: a card made by hand in Wire and a layer of its name are one source in colour, whichever is changed', async () => {
    await restore(); const got = {}; _wireAdvAddCustomSource(); await wait(200); const w = wireAdvanced.customSources[wireAdvanced.customSources.length - 1]; setL(presets[0].id, screens[0].id, 2, w.name); await wait(100); _lbfWcColour('wcsrc', w.id, '#224466'); await wait(100); got.card = _lxAll(w.name); _wireSetSourceField(w.name, 'wireColor', '#446622'); await wait(100); got.bar = [..._lxAll(w.name), w.wireColor];
    return is(got, { card: ['#224466', '#224466', '#224466'], bar: ['#446622', '#446622', '#446622', '#446622'] }, 'after its own colour bar / after the colour bar of the source');
  });
  await check('Video Presets 16mb-onecol LX10: backgrounds and AUX boxes filled with a source follow its colour in the same Undo step, also one that wears the factory colour of LOGO (filled on another computer); a colour the user gave the destination stays', async () => {
    await restore(); const p = presets[0], got = {}, want = {}; p.colors = p.colors || {}; [0, 1, 2].forEach(i => setBgName(p.id, screens[i].id, 'LOGO')); p.colors[screens[0].id] = srcGet('LOGO').colour; p.colors[screens[1].id] = '#ff4d5a'; p.colors[screens[2].id] = '#123456'; setDSMContent(p.id, dsms[0].id, 'LOGO'); p.dsmColor = p.dsmColor || {}; p.dsmColor[dsms[0].id] = '#ff4d5a'; const n = _undoStack.length;
    _wireSetSourceField('LOGO', 'wireColor', '#22aa66'); await wait(200); const q = () => { const x = presets[0]; return [0, 1, 2].map(i => x.colors[screens[i].id]).concat(x.dsmColor[dsms[0].id]); }; got.now = q(); want.now = ['#22aa66', '#22aa66', '#123456', '#22aa66']; got.steps = _undoStack.length - n; want.steps = 1; doUndo(); await wait(250); got.back = q().slice(1); want.back = ['#ff4d5a', '#123456', '#ff4d5a'];
    return is(got, want, 'fills [LOGO, LOGO from another computer, the user\'s own, the AUX box] / Undo steps / after Undo');
  });
  await check('I/O Patch 16mb-onecol LX11: the colour bar of a source with a backslash or an inch mark in its name changes that source and makes no second one; a source renamed into a type takes the type\'s colour; a colour picked for GFX A reaches a released version (no library item hides it)', async () => {
    await restore(); const got = {}, want = {}, A = 'IMAG L' + String.fromCharCode(92) + 'R', B = 'TV 55"'; homeSetL(presets[0].id, screens[0].id, 1, A); homeSetL(presets[0].id, screens[1].id, 1, B); await wait(100); await ioOpenSimple(); await wait(400); const n = _srcNameOrder().length; await _lxBar('#io-grid', A, '#335577'); await _lxBar('#io-grid', B, '#557733'); got.bars = [srcColour(A), srcColour(B), _srcNameOrder().length - n]; want.bars = ['#335577', '#557733', 0]; await _lxVp();
    _sysWithUndo(() => _sysHandleSourceRename(B, 'CLOCK 2', null)); await wait(100); homeSetL(presets[0].id, screens[2].id, 1, 'TYPED TWO'); _sysWithUndo(() => _sysHandleSourceRename('TYPED TWO', 'GFX A', null)); await wait(150); got.type = _lxAll('GFX A'); want.type = Array(3).fill(_srcHex(_LP_COMMON_CONTENT.find(c => c.label === 'GFX A').color)); got.kept = srcColour('CLOCK 2'); want.kept = '#557733'; _wireSetSourceField('GFX A', 'wireColor', '#ff66cc'); got.gfx = [contentColors['GFX A'], !!_srcLib('GFX A')]; want.gfx = ['#ff66cc', false];
    return is(got, want, 'the two bars [colour, colour, sources more] / a typed name renamed GFX A / TV 55" renamed CLOCK 2 keeps its colour / GFX A coloured [the show\'s colour, an item in the library]');
  });
  // 16mb-onecol LX12 .. LX15: what the testers' click scripts of the first attempt found
  await check('Video Presets 16mb-onecol LX12: a source renamed into a type takes its backgrounds and AUX boxes with it (PLAYBACK renamed RECORD), renamed into a free name everything keeps its colour, and Undo puts all of it back', async () => {
    await restore(); const got = {}, want = {}, hex = n => _srcHex(CONTENT.find(c => c.l === n).c), c0 = hex('PLAYBACK'), p = presets[0]; p.colors = p.colors || {}; p.dsmColor = p.dsmColor || {}; setBgName(p.id, screens[0].id, 'PLAYBACK'); p.colors[screens[0].id] = c0; setDSMContent(p.id, dsms[0].id, 'PLAYBACK'); p.dsmColor[dsms[0].id] = c0;
    const q = n => _lxAll(n).concat(_srcHex(presets[0].colors[screens[0].id]), _srcHex(presets[0].dsmColor[dsms[0].id])); got.was = q('PLAYBACK'); want.was = Array(5).fill(c0); _sysWithUndo(() => _sysHandleSourceRename('PLAYBACK', 'RECORD', null)); await wait(150); got.type = q('RECORD'); want.type = Array(5).fill(hex('RECORD'));
    doUndo(); await wait(250); got.back = q('PLAYBACK'); want.back = want.was; _sysWithUndo(() => _sysHandleSourceRename('PLAYBACK', 'VT 1', null)); await wait(150); got.free = q('VT 1'); want.free = want.was;
    return is(got, want, '[layer, card, the one colour, background, AUX box] before / renamed RECORD / after Undo / renamed VT 1');
  });
  await check('Video Presets 16mb-onecol LX13: a new name given in a background\'s colour window together with a colour is a source of that colour; given without one (the dark of an empty destination) it has a colour of its own and the box stays dark; the name of a source the show has changes nothing of that source', async () => {
    await restore(); const got = {}, want = {}, p = presets[0], s = screens[0], give = async (nm, c) => { openColorPop({ target: document.body, stopPropagation() {} }, s.id, p.id); await wait(120); $('#cp-name').value = nm; if (c) cpSetFromHex(c); $('#cp-apply').click(); await wait(250); }, fill = () => _srcHex((presets[0].colors || {})[s.id] || screens[0].color);
    s.color = '#1a1a1a'; if (p.colors) delete p.colors[s.id]; setBgName(p.id, s.id, ''); const logo = srcColour('LOGO');
    await give('SKYLINE', '#2255cc'); got.blue = _lxAll('SKYLINE').concat(fill()); want.blue = Array(4).fill('#2255cc'); await give('LOGO', '#115511'); got.logo = [srcColour('LOGO'), fill()]; want.logo = [logo, '#115511'];
    await restore(); const p2 = presets[0], s2 = screens[0]; s2.color = '#1a1a1a'; if (p2.colors) delete p2.colors[s2.id]; setBgName(p2.id, s2.id, ''); openColorPop({ target: document.body, stopPropagation() {} }, s2.id, p2.id); await wait(120); $('#cp-name').value = 'HAZE'; $('#cp-apply').click(); await wait(250); const h = _lxAll('HAZE'); got.none = [new Set(h).size, _WIRE_COLOR_PALETTE.includes(h[0]), fill()]; want.none = [1, true, '#1a1a1a'];
    return is(got, want, 'SKYLINE with a blue [layer, card, the one colour, the fill] / LOGO typed with a green [its colour, the fill] / HAZE without a colour [colours it has, one of the palette, the fill]');
  });
  await check('Video Presets 16mb-onecol LX14: on Advanced, Media Info shows the new colour while the Colour tag is being changed', async () => {
    await restore(); const p = presets.find(x => x.layers && Object.keys(x.layers).some(k => x.layers[k] && x.layers[k][1] === 'CAM 1')), sid = Object.keys(p.layers).find(k => p.layers[k] && p.layers[k][1] === 'CAM 1'); openFullscreen(p.id); await wait(500); _fsSelectLayer(p.id, sid, 1); await wait(400); const g = $('#fs-right-panel .lfx-acc[data-sec="general"]'); if (g && !g.classList.contains('open')) { $('.lfx-hd', g).click(); await wait(400); } const tag = $('#fs-right-panel .fs-color'), sw = $('#fs-right-panel .fs-info-sw'); if (!tag || !sw) return 'no Colour tag or no Media Info colour';
    tag.focus(); if (document.activeElement !== tag) return 'the Colour tag cannot take the cursor'; tag.value = '#12ab34'; tag.dispatchEvent(new Event('input', { bubbles: true })); await wait(250); const s2 = $('#fs-right-panel .fs-info-sw'), got = { sw: _lxHex(getComputedStyle(s2).backgroundColor), text: (s2.nextSibling || {}).nodeValue, one: srcColour('CAM 1') }; tag.dispatchEvent(new Event('change', { bubbles: true })); await wait(250); closeFullscreen();
    return is(got, { sw: '#12ab34', text: '#12ab34', one: '#12ab34' }, 'Media Info [swatch, text] / the one colour');
  });
  await check('Wire 16mb-onecol LX15: a card made by hand in Wire and named like a type (TIMER) is that type: its card, a layer of it and its I/O Patch card have one colour', async () => {
    await restore(); const got = {}, want = {}, c = _srcHex(CONTENT.find(x => x.l === 'TIMER').c); _wireAdvAddCustomSource(); await wait(150); const w = wireAdvanced.customSources[wireAdvanced.customSources.length - 1]; _lbfWcRename('wcsrc', w.id, 'TIMER'); await wait(150); setL(presets[0].id, screens[0].id, 2, 'TIMER'); await wait(100); got.named = [w.name, _srcHex(w.wireColor)].concat(_lxAll('TIMER')); want.named = ['TIMER', c, c, c, c];
    _lbfWcColour('wcsrc', w.id, '#224466'); await wait(100); got.bar = _lxAll('TIMER'); want.bar = Array(3).fill('#224466');
    return is(got, want, 'the card [its name, its colour], TIMER [layer, card, the one colour] / after the card\'s colour bar');
  });
