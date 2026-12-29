  // ── 16mg-aoioff (2026-12-22): Omar found an AOI bigger than its destination in his real show, squeezing a layer that read the right numbers
  //    ("it was the AOI, if the modifier is off it should disable any effects"; his choice B, "off means off"): with AOI Overlays off no AOI acts
  //    anywhere; with it on a layer's numbers are counted in the AOI; an AOI never reaches past its destination (trimmed on a size change and at open)
  const _aoS = () => screens[1], _aoP = () => presets[0];
  const _aoBox = sid => $('#canvas-area .screen-box[data-sid="' + sid + '"]'), _aoChip = sid => $('#canvas-area .screen-box[data-sid="' + sid + '"] .layer-chip[data-lid="1"]');
  const _aoR = el => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
  const _aoNear = (a, b) => !!a && !!b && Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2;
  const _aoOn = on => { const s = on ? { aoi: 'shown' } : {}; _advSave(s); _advApply(s); };
  const _aoHandles = (pid, sid) => $$('#canvas-area .screen-box[data-pid="' + pid + '"][data-sid="' + sid + '"] .rh').filter(e => /^startResize\(/.test(e.getAttribute('onmousedown') || '')).length;   /* the destination's own corner handles (a layer's call startLayerResize, an AOI's startAOIResize) */
  const _aoSetup = async () => { await restore(); _aoOn(false); const p = _aoP(), s = _aoS(); setL(p.id, s.id, 1, 'GFX A'); setLayerSize(p.id, s.id, 1, 1, 1, 0, 0); toggleAOI(p.id, s.id); const hw = Math.round(s.w / 2), hh = Math.round(s.h / 2); setAOI(p.id, s.id, { x: 0, y: 0, w: hw, h: hh }); scheduleRender(); await wait(250); return { p, s, hw, hh }; };
  const _aoBook = async aoi => { window._pdfOpts = Object.assign({}, _pdfOptsForSend(), { includePresets: true, showAOI: aoi }); const h = String((await exportPDF(true)) || ''); window._pdfOpts = undefined; okDialogs(); return h; };
  const _aoLine = (html, s, w, h) => html.indexOf('<b>D' + String(_bdNo(s)).padStart(2, '0') + ':</b> L1 ' + w + '\u00d7' + h) >= 0;   /* the Layer Resolutions strip of the preset page, this destination's own line */
  const _aoReset = async () => { try { closePdfExportModal(); } catch (e) {} window._pdfOpts = undefined; _aoOn(false); okDialogs(); await restore(); };
  await check('Video Presets 16mg-aoioff AO1 (Omar 2026-12-22, "if the modifier is off it should disable any effects": off means off): with AOI Overlays off an AOI shapes nothing: the layer fills the whole destination, its numbers read the destination, the destination keeps its own corner handles, no AOI box or shade is drawn, and the Look Book prints no AOI even with its tick on', async () => {
    const { p, s, hw, hh } = await _aoSetup(); const got = {};
    got.data = [JSON.stringify(p.aoi[s.id]), getAOI(p.id, s.id), document.body.classList.contains('adv-hide-aoi')];
    got.draw = [_aoNear(_aoR(_aoChip(s.id)), _aoR(_aoBox(s.id))), _aoChip(s.id).querySelector('.chip-res').textContent.trim(), $$('#canvas-area .screen-box[data-sid="' + s.id + '"] .aoi-box').length, $$('#canvas-area .screen-box[data-sid="' + s.id + '"] .aoi-mask').length, _aoBox(s.id).classList.contains('aoi-on'), _aoHandles(p.id, s.id)];
    const html = await _aoBook(true); got.book = [(html.match(new RegExp('AOI ' + hw + '\u00d7' + hh + '|class="aoi-line"|class="bd-aoi"', 'g')) || []).length, _aoLine(html, s, s.w, s.h), _aoLine(html, s, hw, hh)];
    await _aoReset();
    return is(got, { data: ['{"enabled":true,"x":0,"y":0,"w":' + hw + ',"h":' + hh + '}', null, true], draw: [true, s.w + 'x' + s.h, 0, 0, false, 4], book: [0, true, false] }, 'switch off [data, drawing, book: AOI lines, this destination\'s layer line in destination pixels, in AOI pixels]');
  });
  await check('Video Presets 16mg-aoioff AO2: with AOI Overlays on the AOI acts and shows: the layer fills the AOI (half the destination), the chip and the Layer panel count in the AOI and Fill reads its size, the AOI box takes the place of the destination corner handles, and the Look Book prints the AOI marker and the layer line in AOI pixels', async () => {
    const { p, s, hw, hh } = await _aoSetup(); const got = {}; _aoOn(true); await wait(250);
    got.data = [JSON.stringify(getAOI(p.id, s.id)), document.body.classList.contains('adv-hide-aoi')];
    const br = _aoR(_aoBox(s.id)), cr = _aoR(_aoChip(s.id));
    got.draw = [_aoNear(cr, [Math.round(br[0] / 2), Math.round(br[1] / 2)]), _aoChip(s.id).querySelector('.chip-res').textContent.trim(), $$('#canvas-area .screen-box[data-sid="' + s.id + '"] .aoi-box').length, _aoBox(s.id).classList.contains('aoi-on'), _aoHandles(p.id, s.id)];
    openLayerPanelSimple(fakeEv, p.id, s.id, 1); await wait(300); const pop = $('#layer-panel');
    got.panel = [!!pop, pop ? (pop.querySelector('.lp-fs-btn') || { textContent: '' }).textContent.trim() : '', pop ? String((pop.querySelector('.lp-w') || {}).value) : '', pop ? String((pop.querySelector('.lp-h') || {}).value) : ''];
    const html = await _aoBook(true); got.book = [(html.match(new RegExp('AOI ' + hw + '\u00d7' + hh, 'g')) || []).length >= 1, _aoLine(html, s, hw, hh)];
    await _aoReset();
    return is(got, { data: ['{"enabled":true,"x":0,"y":0,"w":' + hw + ',"h":' + hh + '}', false], draw: [true, hw + 'x' + hh, 1, true, 0], panel: [true, 'Fill (' + hw + '\u00d7' + hh + ')', String(hw), String(hh)], book: [true, true] }, 'switch on [data, drawing, panel, book: the AOI line, this destination\'s layer line in AOI pixels]');
  });
  await check('Video Presets 16mg-aoioff AO3: an AOI never reaches past its destination: a smaller destination size trims it inside the same Undo step, and Undo brings the size and the AOI back together', async () => {
    const { p, s, hw, hh } = await _aoSetup(); const got = {}; _aoOn(true);
    const W = parseInt(s.w), H = parseInt(s.h), nw = Math.round(hw * 0.75), n0 = _undoStack.length; pushUndo(); destSize(s, nw, H); scheduleRender(); await wait(250);
    got.after = [parseInt(s.w), parseInt(s.h), JSON.stringify(p.aoi[s.id]), _undoStack.length - n0];
    doUndo(); await wait(250); got.undo = [parseInt(_aoS().w), parseInt(_aoS().h), JSON.stringify(_aoP().aoi[_aoS().id])];
    await _aoReset();
    return is(got, { after: [nw, H, '{"enabled":true,"x":0,"y":0,"w":' + nw + ',"h":' + hh + '}', 1], undo: [W, H, '{"enabled":true,"x":0,"y":0,"w":' + hw + ',"h":' + hh + '}'] }, '[after the size change, after Undo]');
  });
  await check('Video Presets 16mg-aoioff AO4: an older show whose AOI reaches past its destination (1271 x 2142 on a smaller screen, as in the show that found this) opens with the AOI trimmed to the screen, clean, with no Undo step', async () => {
    await restore(); _aoOn(true); const st = getProjectState(); const p0 = st.presets[0], s0 = st.screens[1]; p0.aoi = p0.aoi || {}; p0.aoi[s0.id] = { enabled: true, x: 0, y: 0, w: 1271, h: 2142 };
    const sw = parseInt(s0.w), sh = parseInt(s0.h); const ok = _applyProjectText(JSON.stringify(st)); await wait(400);
    const got = [ok, JSON.stringify(presets[0].aoi[screens[1].id]), _isDirty, _undoStack.length];
    await _aoReset();
    return is(got, [true, '{"enabled":true,"x":0,"y":0,"w":' + Math.min(1271, sw) + ',"h":' + Math.min(2142, sh) + '}', false, 0], '[opened, the AOI as stored now, unsaved mark, Undo steps]');
  });
  await check('Video Presets 16mg-aoioff AO5: the Look Book window says it: with AOI Overlays off the AOI tick is greyed and unticked whatever the last export ticked, and a note counts the AOIs not in effect; with the switch on the tick is back and the note gone', async () => {
    const { p, s } = await _aoSetup(); const got = {}; window._pdfOpts = Object.assign({}, _pdfOptsForSend(), { showAOI: true });
    openPdfExportModal(); await wait(150); const t = $('#pdf-opt-aoi'), note = $('#pdf-opt-aoi-note');
    got.off = [t.disabled, t.checked, note.style.display, note.textContent]; closePdfExportModal();
    _aoOn(true); openPdfExportModal(); await wait(150); got.on = [t.disabled, t.checked, note.style.display, note.textContent]; closePdfExportModal();
    await _aoReset();
    return is(got, { off: [true, false, 'block', "AOI Overlays is off in Modifiers: the show's 1 AOI is not in effect and will not print."], on: [false, true, 'none', ''] }, '[switch off, switch on]');
  });
  await check('Video Presets 16mg-aoioff AO6: flipping AOI Overlays is still a view switch: the layer moves at once, an open layer popup closes and counts the new frame when opened again, no Undo step is made, and the switch is remembered on this computer', async () => {
    const { p, s } = await _aoSetup(); const got = {}; const n0 = _undoStack.length; const before = _aoR(_aoChip(s.id));
    openLayerPanelSimple(fakeEv, p.id, s.id, 1); await wait(300); const had = !!$('#layer-panel');
    toggleAdvFeature('aoi'); await wait(250); got.on = [_aoNear(_aoR(_aoChip(s.id)), before), (_advLoad() || {}).aoi, _undoStack.length - n0, !!getAOI(p.id, s.id), had, !$('#layer-panel')];
    openLayerPanelSimple(fakeEv, p.id, s.id, 1); await wait(300); got.panel = [($('#layer-panel .lp-fs-btn') || { textContent: '' }).textContent.trim()]; closeLayerPanel();
    toggleAdvFeature('aoi'); await wait(250); got.off = [_aoNear(_aoR(_aoChip(s.id)), before), (_advLoad() || {}).aoi, _undoStack.length - n0, getAOI(p.id, s.id)];
    await _aoReset();
    return is(got, { on: [false, 'shown', 0, true, true, true], panel: ['Fill (' + Math.round(s.w / 2) + '\u00d7' + Math.round(s.h / 2) + ')'], off: [true, undefined, 0, null] }, '[on (the open layer popup closes), the popup opened again counts the AOI, off]');
  });

  // ── 16mh-aoixy (2026-12-29): Omar, testing 16mg in the test copy: "the look book should include the X and Y when it does move"
  await check('Video Presets 16mh-aoixy AO7 (Omar 2026-12-29, "the look book should include the X and Y when it does move"): every AOI line of the Look Book ends in X and Y once the AOI sits off its destination\'s top-left corner, and reads the size alone at 0,0', async () => {
    const { p, s, hw, hh } = await _aoSetup(); const got = {}; _aoOn(true); await wait(250);
    const h0 = await _aoBook(true);
    got.corner = [(h0.match(new RegExp('class="bd-aoi"[^>]*>\u25a2 AOI ' + hw + '\u00d7' + hh + '</div>', 'g')) || []).length >= 1, /class="bd-aoi"[^<]*\u00b7 X /.test(h0), /AOI \d+\u00d7\d+ (@|\u00b7 X )/.test(h0)];
    const ax = Math.round(hw / 3), ay = Math.round(hh / 4); setAOI(p.id, s.id, { x: ax, y: ay }); scheduleRender(); await wait(250);
    const h1 = await _aoBook(true);
    got.moved = [(h1.match(new RegExp('class="bd-aoi"[^>]*>\u25a2 AOI ' + hw + '\u00d7' + hh + ' \u00b7 X ' + ax + ' Y ' + ay + '</div>', 'g')) || []).length >= 1, /AOI \d+\u00d7\d+ @/.test(h1), JSON.stringify(getAOI(p.id, s.id))];
    await _aoReset();
    return is(got, { corner: [true, false, false], moved: [true, false, '{"enabled":true,"x":' + ax + ',"y":' + ay + ',"w":' + hw + ',"h":' + hh + '}'] }, '[at the corner: the breakdown line, no X on it, no @ or X anywhere; moved: the line with X and Y, no @ anywhere, the AOI as stored]');
  });
