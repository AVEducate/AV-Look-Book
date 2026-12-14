/* ═══ exports/thumbnails.js ═══ the Asset Pack and the ZIP writer ═══ */


// ─────────────────────────────────────────────────────────────────────────────
// XLSX EXPORT  — custom zip writer + minimal Office Open XML builder.
// No external dependencies. Produces a real .xlsx that opens in Excel/Numbers.
// ─────────────────────────────────────────────────────────────────────────────

let _crc32Table = null;
// ── Binary ZIP builder ─────────────────────────────────────────────
// STORED (no compression) — fine since PNGs are already deflate-
// compressed internally. Lets us bundle the Asset Pack into a single
// download without inlining a 30 KB JSZip dependency. Reuses the
// existing _crc32() defined further down (the .xlsx exporter uses it
// for the same store-only ZIP container, but its _zipBuild() takes
// strings rather than binary, so this binary variant lives separately).
// files: [{ name: string, data: Uint8Array }] → Blob('application/zip')
function _buildBinaryZip(files){
  const enc = new TextEncoder();
  const parts = [];
  const centralEntries = [];
  let offset = 0;
  for(let f = 0; f < files.length; f++){
    const file = files[f];
    const nameBytes = enc.encode(file.name);
    const data = file.data;
    const crc = _crc32(data);
    const size = data.length;
    // Local file header (30 bytes + filename)
    const lfh = new ArrayBuffer(30);
    const dv = new DataView(lfh);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0x21, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, size, true);
    dv.setUint32(22, size, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    parts.push(new Uint8Array(lfh));
    parts.push(nameBytes);
    parts.push(data);
    // Central directory entry (46 bytes + filename)
    const cd = new ArrayBuffer(46);
    const cdv = new DataView(cd);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0x21, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    centralEntries.push({ header: new Uint8Array(cd), name: nameBytes });
    offset += 30 + nameBytes.length + size;
  }
  const cdStart = offset;
  let cdSize = 0;
  for(const e of centralEntries){
    parts.push(e.header);
    parts.push(e.name);
    cdSize += e.header.length + e.name.length;
  }
  // End of central directory (22 bytes)
  const eocd = new ArrayBuffer(22);
  const ev = new DataView(eocd);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdStart, true);
  ev.setUint16(20, 0, true);
  parts.push(new Uint8Array(eocd));
  return new Blob(parts, { type: 'application/zip' });
}

// ── Asset Pack export ──────────────────────────────────────────────
// Build a 1920×1080 PNG for every tile in Wire Mode (sources,
// destinations, AUX/DSM), bundle into a single ZIP, and trigger one
// download. Subfolders inside the zip:
//   sources/CONFIDENCE.png
//   destinations/Destination_01.png
//   aux-dsm/AUX1.png
// Two render paths per tile:
//   • Upload (wireThumbnails[key]) → load image, cover-fit into 1920×1080.
//   • Auto → fill with cable colour + name in large bold uppercase white.
async function _wireDownloadAllThumbnails(){
  const W = 1920, H = 1080;
  // Build the work-list of {key, kind, name, color, thumbUrl}
  const items = [];
  // Sources — pulled from the same union used by the Sources panel.
  const srcNames = (typeof _wireBuildAllSourceNames === 'function') ? _wireBuildAllSourceNames() : [];
  srcNames.forEach(name => {
    const colour = (typeof _wireGetSourceColor === 'function') ? _wireGetSourceColor(name) : '#888';
    items.push({ kind: 'source', name: name, color: colour, thumbUrl: (wireThumbnails && wireThumbnails['src:' + name]) || null });
  });
  // Destinations — from screens[].
  ((typeof screens !== 'undefined' && Array.isArray(screens)) ? _bdNoBd(screens) : []).forEach(s => {
    items.push({ kind: 'dest', name: s.name || s.id, color: (typeof _wireNodeColor === 'function' ? _wireNodeColor('dest', s.id) : '#0e7490'), thumbUrl: (wireThumbnails && wireThumbnails['dst:' + s.id]) || null });
  });
  // AUX/DSM — from dsms[].
  ((typeof dsms !== 'undefined' && Array.isArray(dsms)) ? dsms : []).forEach(d => {
    items.push({ kind: 'aux', name: d.name || d.id, color: (typeof _wireNodeColor === 'function' ? _wireNodeColor('dsm', d.id) : '#2d8a5e'), thumbUrl: (wireThumbnails && wireThumbnails['dsm:' + d.id]) || null });
  });
  if(items.length === 0){
    if(typeof showAlert === 'function') showAlert({ variant: 'info', title: 'No thumbnails', message: 'Add sources, destinations, or AUX/DSM first.' });
    return;
  }
  // Sanitise into filesystem-safe filename component.
  function safeFilename(s){ return String(s).replace(/[^a-z0-9_-]+/gi, '_').replace(/^_+|_+$/g, '') || 'untitled'; }
  // Render one item to a Blob.
  async function renderItem(item){
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    if(item.thumbUrl){
      // Load the user-uploaded image and cover-fit it onto the canvas.
      const img = await new Promise((resolve, reject) => {
        const i = new Image();
        i.crossOrigin = 'anonymous';
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = item.thumbUrl;
      }).catch(() => null);
      if(img){
        // Cover fit: scale to cover, then centre.
        const srcAspect = img.width / img.height;
        const dstAspect = W / H;
        let sx, sy, sw, sh;
        if(srcAspect > dstAspect){
          // Source is wider — crop sides.
          sh = img.height; sw = sh * dstAspect;
          sx = (img.width - sw) / 2; sy = 0;
        } else {
          // Source is taller — crop top/bottom.
          sw = img.width; sh = sw / dstAspect;
          sx = 0; sy = (img.height - sh) / 2;
        }
        // Fill with item colour first so any transparency is friendly.
        ctx.fillStyle = item.color || '#222';
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      } else {
        // Image failed to load — fall back to the auto-thumb path.
        drawAutoThumb(ctx, item);
      }
    } else {
      drawAutoThumb(ctx, item);
    }
    return await new Promise((resolve) => canvas.toBlob(b => resolve(b), 'image/png'));
  }
  // Auto-thumb: solid colour fill + uppercase name centered, drop-shadow.
  function drawAutoThumb(ctx, item){
    // Background — solid colour matching the on-screen auto-thumb.
    ctx.fillStyle = item.color || '#444';
    ctx.fillRect(0, 0, W, H);
    // Subtle bottom-vignette so the text stands proud (mirrors the
    // .wire-thumb-auto CSS that uses text-shadow on the live tile).
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Title — large bold uppercase, white with soft shadow.
    const label = String(item.name || '').toUpperCase();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    // Auto-size font to roughly fit the canvas width.
    const padX = 140;
    const maxW = W - padX * 2;
    let fontSize = 240;
    ctx.font = '800 ' + fontSize + 'px -apple-system, "Helvetica Neue", Arial, sans-serif';
    while(ctx.measureText(label).width > maxW && fontSize > 80){
      fontSize -= 10;
      ctx.font = '800 ' + fontSize + 'px -apple-system, "Helvetica Neue", Arial, sans-serif';
    }
    ctx.fillText(label, W / 2, H / 2);
    // Reset shadow so later draws aren't affected.
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
  }
  // Render every tile to PNG bytes, then bundle into a single ZIP.
  // Filenames inside the ZIP use subfolders so they auto-organise on
  // extract: sources/ destinations/ aux-dsm/.
  const subfolder = { source: 'sources', dest: 'destinations', aux: 'aux-dsm' };
  const dedup = { sources: {}, destinations: {}, 'aux-dsm': {} };
  function uniqueName(folder, base){
    const map = dedup[folder];
    if(!map[base]){ map[base] = 1; return base; }
    map[base]++;
    return base + '_' + map[base];
  }
  const zipFiles = [];
  for(const item of items){
    try {
      const blob = await renderItem(item);
      if(!blob) continue;
      const buf = await blob.arrayBuffer();
      const folder = subfolder[item.kind];
      const fname = uniqueName(folder, safeFilename(item.name)) + '.png';
      zipFiles.push({ name: folder + '/' + fname, data: new Uint8Array(buf) });
    } catch(e){ console.warn('Asset Pack: failed to render', item, e); }
  }
  if(zipFiles.length === 0){
    if(typeof showAlert === 'function') showAlert({ variant: 'warning', title: 'No thumbnails rendered', message: 'Every tile failed to render. Check the console for details.' });
    return;
  }
  const zipBlob = _buildBinaryZip(zipFiles);
  // Filename uses the show name (sanitised) + thumbnails.zip
  const showEl = document.getElementById('show-name');
  const showName = (showEl && showEl.value) ? safeFilename(showEl.value) : 'lookbook';
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = showName + '_thumbnails.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
}
function _crc32(bytes){
  if(!_crc32Table){
    _crc32Table = new Uint32Array(256);
    for(let i=0;i<256;i++){
      let c = i;
      for(let j=0;j<8;j++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      _crc32Table[i] = c;
    }
  }
  let crc = 0xffffffff;
  for(let i=0;i<bytes.length;i++) crc = (crc >>> 8) ^ _crc32Table[(crc ^ bytes[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

// Build a store-only ZIP archive. files = [{name, content (utf-8 string)}]
function _zipBuild(files){
  const encoder = new TextEncoder();
  const entries = files.map(f => {
    const data = encoder.encode(f.content);
    return {name:f.name, data, crc:_crc32(data), offset:0};
  });
  const parts = [];
  let offset = 0;
  // Local file headers + data
  entries.forEach(e => {
    e.offset = offset;
    const nameBytes = encoder.encode(e.name);
    const buf = new ArrayBuffer(30);
    const dv = new DataView(buf);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, e.crc, true);
    dv.setUint32(18, e.data.length, true);
    dv.setUint32(22, e.data.length, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    parts.push(new Uint8Array(buf));
    parts.push(nameBytes);
    parts.push(e.data);
    offset += 30 + nameBytes.length + e.data.length;
  });
  // Central directory
  const cdStart = offset;
  entries.forEach(e => {
    const nameBytes = encoder.encode(e.name);
    const buf = new ArrayBuffer(46);
    const dv = new DataView(buf);
    dv.setUint32(0, 0x02014b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 20, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint16(14, 0, true);
    dv.setUint32(16, e.crc, true);
    dv.setUint32(20, e.data.length, true);
    dv.setUint32(24, e.data.length, true);
    dv.setUint16(28, nameBytes.length, true);
    dv.setUint16(30, 0, true);
    dv.setUint16(32, 0, true);
    dv.setUint16(34, 0, true);
    dv.setUint16(36, 0, true);
    dv.setUint32(38, 0, true);
    dv.setUint32(42, e.offset, true);
    parts.push(new Uint8Array(buf));
    parts.push(nameBytes);
    offset += 46 + nameBytes.length;
  });
  const cdSize = offset - cdStart;
  // End of central directory
  const eocd = new ArrayBuffer(22);
  const dv2 = new DataView(eocd);
  dv2.setUint32(0, 0x06054b50, true);
  dv2.setUint16(4, 0, true);
  dv2.setUint16(6, 0, true);
  dv2.setUint16(8, entries.length, true);
  dv2.setUint16(10, entries.length, true);
  dv2.setUint32(12, cdSize, true);
  dv2.setUint32(16, cdStart, true);
  dv2.setUint16(20, 0, true);
  parts.push(new Uint8Array(eocd));
  return new Blob(parts, {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
