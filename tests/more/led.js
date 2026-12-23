  // ── 16mf-led (2026-12-22): Omar's LED modifier, built from the mock-up he approved ("look good, lets build it to test") ──
  //    a fifth Modifiers switch; with it on a click on a destination opens the LED window; Apply keeps a tile map with the destination
  //    (s.led = {px,py,cols,rows}), and the destination's box is the LED picture from then on, in every preset and in the Look Book
  const _ldS = () => screens[1], _ldP = () => presets[0], _ldBox = (sid, root) => $((root || '#canvas-area') + ' .screen-box[data-sid="' + sid + '"]');
  const _ldClick = el => { el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, clientX: 5, clientY: 5 })); el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, button: 0 })); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })); };
  const _ldSet = (id, v) => { const el = $('#' + id); if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
  const _ldOn = on => { _advApply(on ? { led: 'shown' } : {}); };
  const _ldPics = sid => $$('#canvas-area .screen-box[data-sid="' + sid + '"] .screen-led'), _ldMasks = sid => $$('#canvas-area .screen-box[data-sid="' + sid + '"] .screen-led-mask').length;
  const _ldLine = sid => $('#canvas-area .screen-box[data-sid="' + sid + '"] .screen-res').textContent.trim();
  const _ldDlg = () => { const d = $('#dlg-overlay'); return (d && d.classList.contains('show')) ? d.textContent.replace(/\s+/g, ' ') : ''; };
  const _ldReset = async () => { try { closeLedPopup(); } catch (e) {} _ldOn(false); okDialogs(); await restore(); };
  await check('Video Presets 16mf-led LD1 (Omar 2026-12-22: "add a new Modifier ... called LED"): a fifth switch LED under View Overlays, remembered on this computer like the four (16lh-mods); it arms the click and draws nothing by itself', async () => {
    await _ldReset(); const row = $('#adv-menu .adv-item[data-adv="led"]'), got = {};
    got.row = [!!row, row && row.querySelector('.lbl').textContent, $$('#adv-menu .adv-item[data-adv]').map(e => e.dataset.adv)];
    toggleAdvFeature('led'); await wait(50); got.on = [_ledOn(), document.body.classList.contains('adv-led'), (_advLoad() || {}).led, row.classList.contains('on')];
    toggleAdvFeature('led'); await wait(50); got.off = [_ledOn(), (_advLoad() || {}).led, row.classList.contains('on')];
    _advApply({ led: 'shown' }); got.apply = [_ledOn(), row.classList.contains('on')]; _advApply({}); got.after = [_ledOn(), $$('#canvas-area .screen-led').length, _isDirty, _undoStack.length];
    return is(got, { row: [true, 'LED', ['aoi', 'blend', 'dead', 'freePos', 'led']], on: [true, true, 'shown', true], off: [false, undefined, false], apply: [true, true], after: [false, 0, false, 0] }, 'the row [there, words, the five keys] / flipped on [_ledOn, body class, stored, ticked] / off / _advApply / after [off, pictures, Save lit, Undo steps]');
  });
  await check('Video Presets 16mf-led LD2 ("once a user turn on the modifier they then click on the screen and a similar window to the projection blends would pop up"): with LED on a click on a destination picks it and opens the LED window beside its box, named after it, its size filled in, the tile boxes empty; with LED off the click only picks', async () => {
    await _ldReset(); const p = _ldP(), s = _ldS(), got = {};
    _ldClick(_ldBox(s.id)); await wait(150); got.off = [!!$('#led-popup'), !!(sel && sel.sid === s.id)];
    _ldOn(true); _ldClick(_ldBox(s.id)); await wait(150); const pop = $('#led-popup'), r = pop && pop.getBoundingClientRect(), b = _ldBox(s.id).getBoundingClientRect();
    got.on = [!!pop, !!(pop && pop.classList.contains('bzp')), !!(sel && sel.sid === s.id), $('#led-meta') && $('#led-meta').textContent, ['led-dw', 'led-dh', 'led-px', 'led-py', 'led-cols', 'led-rows', 'led-tw', 'led-th'].map(id => $('#' + id).value), $('#led-mark').textContent, $('#led-cap').textContent, $$('#led-popup .bzp-lbl').map(e => e.textContent), !!$('#led-apply')];
    got.beside = r ? [r.left >= 12, r.top >= 12, r.right <= innerWidth + 1, r.bottom <= innerHeight + 1, r.left >= b.right + 11 || r.right <= b.left - 11] : null;
    closeLedPopup(); got.closed = !$('#led-popup');
    return is(got, { off: [false, true], on: [true, true, true, p.code + ' · ' + s.name, [String(s.w), String(s.h), '', '', '', '', '', ''], '', s.w + ' × ' + s.h + ' · no tile map yet', ['Destination Resolution', 'Pixel H × V', 'Columns', 'Rows', 'Total Resolution'], true], beside: [true, true, true, true, true], closed: true }, 'LED off [window, picked] / on [window, blend style, picked, header, the boxes, mark, caption, the rows, Apply] / beside the box, on screen / closed');
  });
  await check('Video Presets 16mf-led LD3 (the total "locked out or greyed out to show the number is or isnt"; "when it does not match it AOI, when it match its EDID"): the greyed total, its mark and the preview follow the typing; Apply keeps the map with the destination in one Undo step, Save lit, and the box is the LED picture in every preset: the lit tiles with the AOI edge and shade when they do not add up, the whole box when they do; its line reads the resolution, then the tiles; Undo and Redo', async () => {
    await _ldReset(); const s = _ldS(), got = {}, N = presets.length;
    _ldOn(true); _ldClick(_ldBox(s.id)); await wait(150);
    _ldSet('led-px', 192); _ldSet('led-py', 192); _ldSet('led-cols', 10); _ldSet('led-rows', 5);
    got.typed = [$('#led-tw').value, $('#led-th').value, $('#led-tw').disabled, $('#led-mark').className, $('#led-mark').textContent, $('#led-frame').className, $('#led-grid').className, $('#led-cap').textContent];
    const n = _undoStack.length; _ledApply(); await wait(250); const pic = _ldPics(s.id);
    got.applied = [JSON.stringify(s.led), _undoStack.length - n, _isDirty, pic.length === N, _ldMasks(s.id) === N, pic[0] && pic[0].style.height, /outline: rgb\(224, 51, 51\) solid 2px/.test(pic[0] ? pic[0].style.cssText : ''), _ldLine(s.id), $('#led-tip').textContent, !!$('#led-popup')];
    _ldSet('led-py', 216); got.typed2 = [$('#led-th').value, $('#led-mark').className, $('#led-mark').textContent]; _ledApply(); await wait(250); const pic2 = _ldPics(s.id);
    got.fits = [JSON.stringify(s.led), _undoStack.length - n, pic2.length === N, _ldMasks(s.id), pic2[0] && pic2[0].style.height, pic2[0] && pic2[0].style.backgroundSize, /outline/.test(pic2[0] ? pic2[0].style.cssText : ''), _ldLine(s.id), $('#led-tip').textContent];
    doUndo(); await wait(200); got.undo1 = [JSON.stringify(_ldS().led), !!$('#led-popup')]; doUndo(); await wait(200); got.undo2 = [_ldS().led === undefined, _ldPics(s.id).length]; doRedo(); await wait(200); got.redo = [JSON.stringify(_ldS().led), _ldPics(s.id).length === N];
    return is(got, { typed: ['1920', '960', true, 'led-mark off', 'AOI · 1920 × 960 lit inside 1920 × 1080 · 120 px short down', 'led-frame miss', 'led-grid miss', '1920 × 1080 · 10 × 5 tiles at 192 × 192 each'],
      applied: ['{"px":192,"py":192,"cols":10,"rows":5}', 1, true, true, true, '88.889%', true, 'BG · 1920x1080 · 10 × 5 tiles at 192 × 192 each', 'Applied · ' + s.name + ' keeps a 10 × 5 tile map, drawn as an AOI inside it', true],
      typed2: ['1080', 'led-mark ok', '✓ 1920 × 1080 · the destination’s EDID'], fits: ['{"px":192,"py":216,"cols":10,"rows":5}', 2, true, 0, '100%', '10% 20%', false, 'BG · 1920x1080 · 10 × 5 tiles at 192 × 216 each', 'Applied · ' + s.name + ' keeps a 10 × 5 tile map'],
      undo1: ['{"px":192,"py":192,"cols":10,"rows":5}', false], undo2: [true, 0], redo: ['{"px":192,"py":192,"cols":10,"rows":5}', true] }, 'typed / applied / typed again / fits / undo / undo / redo');
  });
  await check('Video Presets 16mf-led LD4 ("the current resolution in H x S also can be changed here"): Destination Resolution in the LED window is the size everywhere, in the same Undo step as the map (Destination Properties\' range: a size out of range, or a map with a part missing, is refused with a note and nothing is applied); all four tile boxes empty and Apply take the picture off', async () => {
    await _ldReset(); const s = _ldS(), got = {};
    _ldOn(true); openLedPopup(_ldP().id, s.id); await wait(100);
    _ldSet('led-px', 192); _ldSet('led-py', 192); _ldSet('led-cols', 10); _ldSet('led-rows', 5); _ldSet('led-dh', 960); const n = _undoStack.length; _ledApply(); await wait(250);
    got.size = [s.w, s.h, JSON.stringify(s.led), _undoStack.length - n, $('#led-mark').textContent, $('#led-dh').value];
    _ldSet('led-dw', 50); _ledApply(); await wait(200); const d1 = _ldDlg(); got.small = [d1.includes('LED Wall'), d1.includes('Width can be 67 to 7680 px. The size stays 1920 × 960 px.'), s.w, !!$('#led-popup')]; okDialogs(); await wait(100);
    _ldSet('led-dw', 1920); _ldSet('led-cols', ''); _ledApply(); await wait(200); const d2 = _ldDlg(); got.half = [d2.includes('A tile map needs all four'), JSON.stringify(s.led), _undoStack.length - n]; okDialogs(); await wait(100);
    ['led-px', 'led-py', 'led-cols', 'led-rows'].forEach(id => _ldSet(id, '')); _ledApply(); await wait(250);
    got.off = [s.led === undefined, _ldPics(s.id).length, $('#led-tip').textContent, _ldLine(s.id), _undoStack.length - n];
    return is(got, { size: [1920, 960, '{"px":192,"py":192,"cols":10,"rows":5}', 1, '✓ 1920 × 960 · the destination’s EDID', '960'], small: [true, true, 1920, true], half: [true, '{"px":192,"py":192,"cols":10,"rows":5}', 1], off: [true, 0, 'Applied · the LED picture is off', 'BG · 1920x960', 2] }, 'size and map in one step / 50 wide refused / a part missing refused / all four empty = off');
  });
  await check('Video Presets 16mf-led LD5 ("the destination should be a drop down like the rest of the program"; "destination name would change everywhere to match"): the Destination menu is one of the program\'s menus, Custom… first, then the show\'s destinations with the one shown marked; a pick shows that destination, picked on the canvas; Custom… types a name that renames it everywhere in one Undo step; a name another output has is refused with "Name in use"; Undo closes the window', async () => {
    await _ldReset(); const p = _ldP(), a = screens[0], b = screens[1], c = screens[2], an = a.name, bn = b.name, cn = c.name, got = {};
    _ldOn(true); openLedPopup(p.id, b.id); await wait(100);
    _sysOpenDropdown($('#led-dd')); await wait(50); const m = _sysActiveMenu && _sysActiveMenu.menu;
    got.menu = [!!m, m && m.style.zIndex, m ? $$('.sys-dd-item', m).map(e => e.querySelector('.item-text').textContent + (e.classList.contains('selected') ? ' *' : '') + (e.classList.contains('custom') ? ' (custom)' : '')) : null];
    $$('.sys-dd-item', m)[1].click(); await wait(150); got.pick = [$('#led-meta').textContent, !!(sel && sel.sid === a.id), $('#led-dw').value, !!_sysActiveMenu];
    _sysOpenDropdown($('#led-dd')); await wait(50); $$('.sys-dd-item', _sysActiveMenu.menu)[0].click(); await wait(100);
    const box = $('#led-name'); got.custom = [!!box, document.activeElement === box, box && box.value];
    const n = _undoStack.length; box.value = 'STAGE WALL'; box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(250);
    got.renamed = [a.name, $('#led-meta').textContent, $('#led-dd-name').textContent, $$('#canvas-area .screen-box[data-sid="' + a.id + '"] .screen-lbl').map(e => e.textContent)[0], _undoStack.length - n, !!$('#led-name'), presets.some(q => q.screenName && q.screenName[a.id]), _isDirty];
    _sysOpenDropdown($('#led-dd')); await wait(50); $$('.sys-dd-item', _sysActiveMenu.menu)[0].click(); await wait(100);
    const box2 = $('#led-name'); box2.value = cn; box2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(250);
    got.refused = [_ldDlg().includes('Name in use'), a.name, !!$('#led-popup'), $('#led-dd-name') && $('#led-dd-name').textContent, _undoStack.length - n]; okDialogs(); await wait(100);
    doUndo(); await wait(200); got.undo = [screens[0].name, !!$('#led-popup')];
    return is(got, { menu: [true, '10000', ['Custom… (custom)', an, bn + ' *', cn]], pick: [p.code + ' · ' + an, true, String(a.w), false], custom: [true, true, an], renamed: ['STAGE WALL', p.code + ' · STAGE WALL', 'STAGE WALL', 'STAGE WALL', 1, false, false, true], refused: [true, 'STAGE WALL', true, 'STAGE WALL', 1], undo: [an, false] }, 'the menu / a pick / Custom… / renamed everywhere / a used name refused / Undo');
  });
  await check('Video Presets 16mf-led LD6: Escape in its turn (the menu first, then the window), a press outside and leaving for the Advanced page or back close the LED window; its own menu does not; on the Advanced page the click opens it beside the tile\'s box', async () => {
    await _ldReset(); const p = _ldP(), s = _ldS(), got = {};
    _ldOn(true); openLedPopup(p.id, s.id); await wait(100); _sysOpenDropdown($('#led-dd')); await wait(50);
    const top1 = _lbEscTop(); got.escMenu = !!(top1 && top1[0] === _sysActiveMenu.menu); top1[1](); await wait(50);
    const top2 = _lbEscTop(); got.escWin = [top2 && top2[0] && top2[0].id, !!$('#led-popup')]; top2[1](); await wait(50); got.escClosed = !$('#led-popup');
    openLedPopup(p.id, s.id); await wait(100); _sysOpenDropdown($('#led-dd')); await wait(50);
    _sysActiveMenu.menu.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); got.ownMenu = !!$('#led-popup'); _sysCloseMenu();
    document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(50); got.outside = !$('#led-popup');
    openLedPopup(p.id, s.id); await wait(100); openFullscreen(p.id); await wait(700); got.toAdvanced = !$('#led-popup');
    const fb = $('#fs-canvas .screen-box[data-sid="' + s.id + '"]'); _ldClick(fb); await wait(200); const pop = $('#led-popup'), r = pop && pop.getBoundingClientRect(), b = fb.getBoundingClientRect();
    got.advanced = [!!pop, r ? (r.left >= b.right + 11 || r.right <= b.left - 11) : null, $('#led-meta') && $('#led-meta').textContent];
    closeFullscreen(); await wait(300); got.back = !$('#led-popup');
    return is(got, { escMenu: true, escWin: ['led-popup', true], escClosed: true, ownMenu: true, outside: true, toAdvanced: true, advanced: [true, true, p.code + ' · ' + s.name], back: true }, 'Escape order / own menu / outside / to Advanced / on Advanced / back');
  });
  await check('Look Book 16mf-led LD7 ("a mini visual LED that can be added to the AV Look Book"): the canvas pictures carry the tiles in every preset and the Destinations page prints the tiles after the resolution; a saved show keeps the map and opens with the picture; the three example shows have no map', async () => {
    await _ldReset(); const got = {};
    got.examples = []; for (const ex of ['general-session', 'awards-night', 'town-hall']) { lbOpenExample(ex); await wait(250); okDialogs(); got.examples.push(screens.every(x => !x.led) && !$('#canvas-area .screen-led')); }
    await restore(); const s = _ldS(), N = presets.length; _sysWithUndo(() => destLed(s, { px: 192, py: 216, cols: 10, rows: 5 })); scheduleRender(); await wait(200);
    window._pdfOpts = undefined; const html = exportPDF(true) || '';
    got.book = [(html.match(/class="screen-led"/g) || []).length === N, (html.match(/10 × 5 tiles at 192 × 216 each/g) || []).length === N + 1, new RegExp('Destination 2</td>[\\s\\S]*?1920×1080[^<]*· 10 × 5 tiles at 192 × 216 each</td>').test(html)];
    const t = JSON.stringify(getProjectState()); got.saved = JSON.stringify(JSON.parse(t).screens[1].led);
    _applyProjectText(t); await wait(500); okDialogs(); got.opened = [JSON.stringify(_ldS().led), _ldPics(s.id).length === N, _ldLine(s.id)];
    return is(got, { examples: [true, true, true], book: [true, true, true], saved: '{"px":192,"py":216,"cols":10,"rows":5}', opened: ['{"px":192,"py":216,"cols":10,"rows":5}', true, 'BG · 1920x1080 · 10 × 5 tiles at 192 × 216 each'] }, 'examples / the book [pictures, the line, the Destinations cell] / saved / opened');
  });
  await check('Video Presets 16mf-led LD8: the click that ends a destination drag, a corner handle and an AOI control open no LED window; the next click does', async () => {
    await _ldReset(); const p = _ldP(), s = _ldS(), got = {}; _advApply({ led: 'shown', aoi: 'shown' });   /* 16mg-aoioff: the AOI tools act only with AOI Overlays on */
    _ledAfterDrag(); _ldClick(_ldBox(s.id)); got.afterDrag = !$('#led-popup'); await wait(30); _ldClick(_ldBox(s.id)); await wait(100); got.next = !!$('#led-popup'); closeLedPopup();
    const rh = $('#canvas-area .screen-box[data-sid="' + s.id + '"] .rh'); rh.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(50); got.handle = !$('#led-popup');
    const ab = $('#canvas-area .screen-box[data-sid="' + s.id + '"] .aoi-actions .aoi-btn.activate'); ab.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(100); got.aoiBtn = [!$('#led-popup'), !!getAOI(p.id, s.id)]; okDialogs(); _ldOn(false);   /* 16mg-aoioff: AOI Overlays off again for the checks after this one */
    return is(got, { afterDrag: true, next: true, handle: true, aoiBtn: [true, true] }, 'after a drag / the next click / a handle / an AOI button');
  });
