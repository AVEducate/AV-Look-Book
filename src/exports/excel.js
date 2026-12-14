/* ═══ exports/excel.js ═══ the cue sheet Excel and the Excel file writer ═══ */
function _doExportCSV(){
  try{
    const show=document.getElementById('show-name').value||'Show';
    const activeDSMs=dsms.filter(d=>presets.some(p=>getDSMOn(p.id,d.id)));
    const rows=[];
    // Header block
    rows.push([show]);
    rows.push(['Exported:',new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})]);
    rows.push([]);
    // Column headers — row 1: grouping
    rows.push(['P#','Show Moment','Notes','Resolution',
      ...screens.map(s=>s.name),
      ...activeDSMs.map(d=>d.name)]);
    // Column headers — row 2: resolution per screen
    rows.push(['','','','Canvas: '+document.getElementById('cv-w').value+'x'+document.getElementById('cv-h').value,
      ...screens.map(s=>{
        const chk=checkRes(s);
        if(_bdIs(s)) return _bdSizeTxt(s);   /* 16kx-backdrop */
        return s.w+'x'+s.h+(chk.ok===true||chk.approved?'':' ⚠');
      }),
      ...activeDSMs.map(d=>d.w+'x'+d.h)]);
    rows.push([]);
    // Preset rows
    presets.forEach(p=>{
      rows.push([
        p.code,
        p.name,
        p.notes||'',
        '',
        ...screens.map(s=>{
          if(_bdIs(s)) return 'BACKDROP';   /* 16kx-backdrop */
          const lnums=getLayerNums(p.id).filter(n=>getL(p.id,s.id,n));
          const bgName=getBgName(p.id,s.id);
          const aoi=getAOI(p.id,s.id);
          const parts=[];
          // Lead with the content typed in the NAME column (BG name).
          if(bgName) parts.push(bgName);
          lnums.forEach(n=>{
            const v=getL(p.id,s.id,n);
            const lsz=getLayerSize(p.id,s.id,n);
            const crop=getCrop(p.id,s.id,n);
            let entry='L'+n+':'+v;
            const _sw=parseInt(s.w)||1,_sh=parseInt(s.h)||1;
            const _vs=_layerVisibleSize(p.id,s.id,n,_sw,_sh,lsz?lsz.wf:0.5,lsz?lsz.hf:0.5);
            if(lsz) entry+=' ('+Math.round(_vs.w/_sw*100)+'%×'+Math.round(_vs.h/_sh*100)+'%)';
            const hasCrop=crop&&(crop.t||crop.b||crop.l||crop.r);
            if(hasCrop){
              const _lw=Math.round(_sw*(lsz?lsz.wf:0.5)),_lh=Math.round(_sh*(lsz?lsz.hf:0.5));
              entry+=' [crop T'+Math.round((crop.t||0)*_lh/100)+' B'+Math.round((crop.b||0)*_lh/100)+' L'+Math.round((crop.l||0)*_lw/100)+' R'+Math.round((crop.r||0)*_lw/100)+'px → '+_vs.w+'x'+_vs.h+']';
            }
            const _fxC=_lfxSummary(p.id,s.id,n); if(_fxC) entry+=' {'+_fxC+'}';
            parts.push(entry);
          });
          if(aoi) parts.push('AOI:'+aoi.w+'x'+aoi.h+'@'+aoi.x+','+aoi.y);
          // Empty cell = show the screen name (its default state), not a placeholder dash
          return parts.join(' | ')||s.name;
        }),
        ...activeDSMs.map(d=>{
          if(!getDSMOn(p.id,d.id)) return '';
          const content=getDSMContent(p.id,d.id);
          return content?content:'ON';
        })
      ]);
    });
    const csv=rows.map(r=>r.map(cell=>{const q='"';return q+String(cell).replace(/"/g,q+q)+q;}).join(',')).join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    dl(blob,showFileName('destination_combinations')+'.csv');
  }catch(err){showAlert({variant:'error',title:'Couldn’t finish the export',message:'Something went wrong while building the file. Try again, the console has the details if it keeps happening.\n\n'+err.message});}
}

function _xmlEsc(s){
  return String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;')
    .replace(/\r/g,'').replace(/\n/g,'&#10;');
}

function _colLetter(n){
  let s = '';
  let nn = n;
  while(nn >= 0){ s = String.fromCharCode(65 + (nn % 26)) + s; nn = Math.floor(nn / 26) - 1; }
  return s;
}

// ── XLSX template parts ─────────────────────────────────────────────────────
function _xlsxContentTypes(){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    + '<Default Extension="xml" ContentType="application/xml"/>'
    + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
    + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    + '</Types>';
}
function _xlsxRels(){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    + '</Relationships>';
}
function _xlsxWorkbookRels(){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
    + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
    + '</Relationships>';
}
function _xlsxWorkbookXml(sheetName){
  const n = (sheetName || 'Look Book').replace(/[\\\/?*:\[\]]/g,'_').slice(0,31);
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
    + '<sheets><sheet name="'+_xmlEsc(n)+'" sheetId="1" r:id="rId1"/></sheets>'
    + '</workbook>';
}

// Style indices used by _doExportExcel:
//   0 = default
//   1 = dark header (white text on dark navy, wrap)
//   2 = orange screen-column header (white text on orange, wrap)
//   3 = amber DSM-column header (white text on amber, wrap)
//   4 = code cell (orange bold, centered, soft-orange bg)
//   5 = preset name cell (bold, wrap)
//   6 = notes cell (italic grey, wrap)
//   7 = body cell (default font, wrap, top-aligned)
//   8 = title cell (large bold)
//   9 = exported-date cell (italic grey)
function _xlsxStylesXml(){
  const fonts = [
    '<font><sz val="11"/><name val="Calibri"/></font>',
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',
    '<font><b/><sz val="11"/><name val="Calibri"/></font>',
    '<font><i/><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font>',
    '<font><b/><sz val="11"/><color rgb="FFFF8A3D"/><name val="Calibri"/></font>',
    '<font><b/><sz val="16"/><name val="Calibri"/></font>',
    /* Excel cover: fonts 6..12 (Arial) */
    '<font><b/><sz val="30"/><name val="Arial"/></font>', '<font><b/><sz val="12"/><name val="Arial"/></font>', '<font><b/><sz val="18"/><name val="Arial"/></font>', '<font><sz val="10"/><name val="Arial"/></font>', '<font><sz val="9"/><name val="Arial"/></font>', '<font><b/><sz val="11"/><name val="Arial"/></font>', '<font><b/><sz val="10"/><name val="Arial"/></font>',
    /* 16kx-backdrop: font 13, the greyed backdrop column */
    '<font><b/><sz val="10"/><color rgb="FF7A828E"/><name val="Calibri"/></font>'
  ];
  const fills = [
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FF0A1322"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFF8A3D"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFD4A644"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF8F0"/></patternFill></fill>',
    /* Excel cover: fills 6 black, 7 white */
    '<fill><patternFill patternType="solid"><fgColor rgb="FF000000"/></patternFill></fill>', '<fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill>',
    /* 16kx-backdrop: fills 8 light grey, 9 mid grey */
    '<fill><patternFill patternType="solid"><fgColor rgb="FFE3E6EA"/></patternFill></fill>', '<fill><patternFill patternType="solid"><fgColor rgb="FF9AA1AB"/></patternFill></fill>'
  ];
  const borders = [
    '<border/>',
    '<border><left style="thin"><color rgb="FFCFD6E2"/></left><right style="thin"><color rgb="FFCFD6E2"/></right><top style="thin"><color rgb="FFCFD6E2"/></top><bottom style="thin"><color rgb="FFCFD6E2"/></bottom></border>'
  ];
  const xfs = [
    '<xf fontId="0" fillId="0" borderId="0" xfId="0"/>',
    '<xf fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="4" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>',
    '<xf fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="top" wrapText="1"/></xf>',
    '<xf fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    '<xf fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>',
    /* Excel cover: styles 10..18, see _xlsxCoverSheet */
    '<xf fontId="9" fillId="6" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="9" fillId="7" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="6" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="7" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="8" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="9" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="10" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="11" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    '<xf fontId="12" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" shrinkToFit="1"/></xf>',
    /* 16kx-backdrop: 19 = a greyed backdrop cell (grey text on light grey), 20 = its greyed header */
    '<xf fontId="13" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>',
    '<xf fontId="1" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>'
  ];
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + '<fonts count="'+fonts.length+'">'+fonts.join('')+'</fonts>'
    + '<fills count="'+fills.length+'">'+fills.join('')+'</fills>'
    + '<borders count="'+borders.length+'">'+borders.join('')+'</borders>'
    + '<cellStyleXfs count="1"><xf fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
    + '<cellXfs count="'+xfs.length+'">'+xfs.join('')+'</cellXfs>'
    + '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
    + '</styleSheet>';
}

// rows: array of arrays of cell values (string|number|null)
// cellStyles: same shape; entry = style index (number)
// cols: array of column widths in character units
// rowHeights: optional map {rowIndex0: heightInPoints}
function _xlsxSheetXml(rows, cellStyles, cols, rowHeights, x){
  const _xt=_xlsxSheetExtras(x);   /* Excel cover: merges + page setup, in schema order */
  const colsXml = (cols && cols.length)
    ? '<cols>' + cols.map((w,i) => '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('') + '</cols>'
    : '';
  const rowsXml = rows.map((row, r) => {
    const ht = rowHeights && rowHeights[r] != null ? ' ht="'+rowHeights[r]+'" customHeight="1"' : '';
    const cellsXml = (row || []).map((val, c) => {
      const styleIdx = (cellStyles && cellStyles[r] && cellStyles[r][c] != null) ? cellStyles[r][c] : 0;
      const ref = _colLetter(c) + (r + 1);
      const styleAttr = styleIdx ? ' s="' + styleIdx + '"' : '';
      if(val == null || val === ''){
        return styleIdx ? '<c r="'+ref+'"'+styleAttr+'/>' : '';
      }
      if(typeof val === 'number'){
        return '<c r="'+ref+'"'+styleAttr+'><v>'+val+'</v></c>';
      }
      return '<c r="'+ref+'"'+styleAttr+' t="inlineStr"><is><t xml:space="preserve">'+_xmlEsc(val)+'</t></is></c>';
    }).join('');
    return '<row r="'+(r+1)+'"'+ht+'>'+cellsXml+'</row>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    + _xt.pre + colsXml
    + '<sheetData>'+rowsXml+'</sheetData>'
    + _xt.post + '</worksheet>';
}

function _buildXlsx(rows, cellStyles, colWidths, rowHeights, sheetName, coverTitle){
  if(coverTitle) return _buildXlsxMulti([_xlsxCoverSheet(coverTitle), {name:(sheetName||'Look Book'), rows:rows, styles:cellStyles, colWidths:colWidths, rowHeights:rowHeights}]);   /* Excel cover: Cover first, the data sheet second */
  const files = [
    {name:'[Content_Types].xml', content:_xlsxContentTypes()},
    {name:'_rels/.rels', content:_xlsxRels()},
    {name:'xl/workbook.xml', content:_xlsxWorkbookXml(sheetName)},
    {name:'xl/_rels/workbook.xml.rels', content:_xlsxWorkbookRels()},
    {name:'xl/styles.xml', content:_xlsxStylesXml()},
    {name:'xl/worksheets/sheet1.xml', content:_xlsxSheetXml(rows, cellStyles, colWidths, rowHeights)}
  ];
  return _zipBuild(files);
}

/* Excel cover (Omar): every Excel the app writes opens on a COVER tab. _xlsxCoverSheet(docTitle) returns a sheet for
   _buildXlsxMulti ('CUE SHEET', 'I/O PATCH', and whatever a future Wire export passes). Cover styles are 10..18 in _xlsxStylesXml:
   10 black fill, 11 white fill, 12 show name (30 bold), 13 document title (12 bold), 14 venue (18 bold), 15 dates / version (10),
   16 address (9), 17 Show Type (11 bold), 18 designer (10 bold). All Arial, centred both ways, no wrap, no borders; shrink-to-fit so a long name is never cut off. */
function _xlsxCoverInfo(){
  const gv=function(id){ const el=document.getElementById(id); return el?String(el.value||'').trim():''; };
  const m=(typeof showMeta==='object'&&showMeta)?showMeta:{};
  const tx=function(k){ return (typeof m[k]==='string')?m[k].trim():''; };
  const venue=gv('show-venue');
  let dates=tx('dates');
  if(!dates){ const d=gv('show-date').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(d) dates='Created '+new Date(+d[1],+d[2]-1,+d[3]).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}); }   /* 16kv-dates (Omar): a blank Show Dates prints the Date Created WITH its label, never as if it were the show's date */
  const vn=tx('projectVer').replace(/^v(?:er(?:sion)?)?\.?\s*(?=\d)/i,'');
  return {show:gv('show-name')||'Untitled Show', venue:(/^n\s*\/?\s*a$/i.test(venue)?'':venue), dates:dates, address:tx('address'), format:tx('format'), designer:tx('designer'), version:'VERSION '+(vn||'1')};
}
function _xlsxCoverSheet(docTitle){
  const i=_xlsxCoverInfo();
  const rows=[], styles=[], rowHeights={}, merges=[];
  for(let r=0;r<22;r++){ rows.push([null,null,null,null,null,null,null,null]); styles.push([0,0,0,0,0,0,0,0]); rowHeights[r]=15.75; }
  const fill=function(r1,r2,c1,c2,s){ for(let r=r1;r<=r2;r++) for(let c=c1;c<=c2;c++) styles[r-1][c]=s; };
  fill(2,3,0,7,10); fill(4,16,0,0,10); fill(4,16,7,7,10); fill(17,18,0,7,10);   /* black frame: A2:H3, A4:A16, H4:H16, A17:H18 */
  fill(4,16,1,1,11); fill(4,16,6,6,11);                                         /* white strips: B4:B16, G4:G16 */
  const put=function(r1,r2,c1,c2,text,s){ fill(r1,r2,c1,c2,s); merges.push(_colLetter(c1)+r1+':'+_colLetter(c2)+r2); if(text) rows[r1-1][c1]=String(text).toUpperCase(); };
  put(5,7,2,5,i.show,12);                                   /* C5:F7   show name */
  put(8,8,3,4,docTitle||'',13);                             /* D8:E8   document title */
  put(9,10,2,5,i.venue,14);                                 /* C9:F10  venue (blank when N/A) */
  put(11,11,2,5,i.dates,15);                                /* C11:F11 Show Dates, else CREATED + the Date Created. 16kv-cover (Omar): as wide as the venue and address lines, so a range across months or the CREATED line prints at the cover's size */
  put(12,13,2,5,i.address,16);                              /* C12:F13 venue address */
  put(15,15,3,4,i.format?('SHOW TYPE: '+i.format):'',17);   /* D15:E15 Show Type (stored as showMeta.format; line left empty when blank) */
  put(21,21,3,4,i.designer,18);                             /* D21:E21 designer */
  put(22,22,3,4,i.version,15);                              /* D22:E22 version */
  return {name:'Cover', rows:rows, styles:styles, colWidths:[12.66,6.66,12.66,12.66,12.66,12.66,6.66,12.66], rowHeights:rowHeights,
    merges:merges, defaultRowHeight:15.75, print:{orientation:'portrait', fitToWidth:true, hCentered:true, margins:{left:0.7,right:0.7,top:0.75,bottom:0.75,header:0.3,footer:0.3}}};
}
/* Sheet-level XML a sheet may ask for, split by where the schema wants it (Excel offers to "repair" a file with these out of order):
   pre  = sheetPr, sheetFormatPr   (before <cols>)      post = mergeCells, printOptions, pageMargins, pageSetup   (after </sheetData>)
   A sheet with none of merges / defaultRowHeight / print gets two empty strings, so the data tabs come out byte-identical. */
function _xlsxSheetExtras(x){
  const out={pre:'',post:''}; if(!x||typeof x!=='object') return out;
  const p=x.print||null;
  if(p&&p.fitToWidth) out.pre+='<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>';
  if(x.defaultRowHeight) out.pre+='<sheetFormatPr defaultRowHeight="'+x.defaultRowHeight+'" customHeight="1"/>';
  if(Array.isArray(x.merges)&&x.merges.length) out.post+='<mergeCells count="'+x.merges.length+'">'+x.merges.map(function(m){ return '<mergeCell ref="'+_xmlEsc(m)+'"/>'; }).join('')+'</mergeCells>';
  if(p){
    if(p.hCentered) out.post+='<printOptions horizontalCentered="1"/>';
    const g=p.margins||{}; const n=function(v,d){ return (typeof v==='number'&&isFinite(v))?v:d; };
    out.post+='<pageMargins left="'+n(g.left,0.7)+'" right="'+n(g.right,0.7)+'" top="'+n(g.top,0.75)+'" bottom="'+n(g.bottom,0.75)+'" header="'+n(g.header,0.3)+'" footer="'+n(g.footer,0.3)+'"/>';
    out.post+='<pageSetup orientation="'+(p.orientation==='landscape'?'landscape':'portrait')+'"'+(p.fitToWidth?' fitToWidth="1" fitToHeight="0"':'')+'/>';
  }
  return out;
}

// 16hm: multi-sheet workbook — same parts as _buildXlsx, one worksheet per entry in sheets[{name,rows,styles,colWidths,rowHeights}]
function _xlsxSheetSafeName(n, i, used){
  let base=(n||('Sheet '+(i+1))).replace(/[\\\/?*:\[\]]/g,'_').slice(0,31).trim()||('Sheet '+(i+1));
  let name=base, k=2; while(used.has(name.toLowerCase())){ const suf=' '+(k++); name=base.slice(0,31-suf.length)+suf; }
  used.add(name.toLowerCase()); return name;
}
function _buildXlsxMulti(sheets){
  const used=new Set(); const names=sheets.map(function(sh,i){ return _xlsxSheetSafeName(sh.name,i,used); });
  let ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>';
  sheets.forEach(function(_,i){ ct+='<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; });
  ct+='<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  let wb='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>';
  names.forEach(function(n,i){ wb+='<sheet name="'+_xmlEsc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'; });
  wb+='</sheets></workbook>';
  let rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
  sheets.forEach(function(_,i){ rels+='<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'; });
  rels+='<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  const files=[{name:'[Content_Types].xml', content:ct},{name:'_rels/.rels', content:_xlsxRels()},{name:'xl/workbook.xml', content:wb},{name:'xl/_rels/workbook.xml.rels', content:rels},{name:'xl/styles.xml', content:_xlsxStylesXml()}];
  sheets.forEach(function(sh,i){ files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml', content:_xlsxSheetXml(sh.rows, sh.styles, sh.colWidths, sh.rowHeights, sh)}); });
  return _zipBuild(files);
}
function _doExportExcel(_returnBlob){
  try{
    const show=document.getElementById('show-name').value||'Untitled Show';
    const cvW=document.getElementById('cv-w').value||'0';
    const cvH=document.getElementById('cv-h').value||'0';
    const activeDSMs=dsms.filter(d=>presets.some(p=>getDSMOn(p.id,d.id)));
    const refPid=presets.length?presets[0].id:null;

    const rows=[];
    const styles=[];

    // Row 0: Show title (big bold)
    rows.push([show]);
    styles.push([8]);

    // Row 1: Exported date (italic grey)
    rows.push(['Exported '+new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})]);
    styles.push([9]);

    // Row 2: blank
    rows.push([]); styles.push([]);

    // Row 3: header — P#, Name, Notes, Resolution, screen names, DSM names
    const hdr=['P#','Preset Name','Notes','Resolution'];
    const hStyles=[1,1,1,1];
    screens.forEach(s=>{ hdr.push(s.name); hStyles.push(_bdIs(s)?20:2); });   /* 16kx-backdrop: grey header */
    activeDSMs.forEach(d=>{
      const name=refPid?getDSMName(refPid,d.id):d.name;
      hdr.push(name); hStyles.push(3);
    });
    rows.push(hdr); styles.push(hStyles);

    // Row 4: sub-header — resolutions
    const subhdr=['','','','Canvas: '+cvW+'x'+cvH];
    const sStyles=[1,1,1,1];
    screens.forEach(s=>{ subhdr.push(_bdIs(s)?_bdSizeTxt(s):s.w+'x'+s.h); sStyles.push(_bdIs(s)?20:2); });   /* 16kx-backdrop: its feet */
    activeDSMs.forEach(d=>{ subhdr.push(d.w+'x'+d.h); sStyles.push(3); });
    rows.push(subhdr); styles.push(sStyles);

    // Row 5: blank
    rows.push([]); styles.push([]);

    // Body — one row per preset
    presets.forEach(p=>{
      const rowVals=[p.code, p.name, p.notes||'', ''];
      const rowStyles=[4,5,6,7];
      screens.forEach(s=>{
        if(_bdIs(s)){ rowVals.push('BACKDROP'); rowStyles.push(19); return; }   /* 16kx-backdrop: greyed */
        const _cbE=_cbFind(p,s.id); if(_cbE&&_cbE.role==='s'){ rowVals.push('Blended with '+_cbName(p,_cbE.g.master)); rowStyles.push(19); return; }   /* 16lg-blend (R8): a slave of a combined screen, greyed */
        const lnums=getLayerNums(p.id).filter(n=>getL(p.id,s.id,n));
        const bg=getBgName(p.id,s.id);
        const aoi=getAOI(p.id,s.id);
        // Primary line: the content typed in the NAME column (BG name). Empty
        // falls back to the screen's identifier so the column is never blank.
        const _bgI=_bgExportInfo(p.id,s.id);   // 16jz: the BG is a layer; never the screen's own name in its place
        const lines=['BG: '+(_bgPrintName(p,s)||'\u2014')+(_bgI.detail?' ('+_bgI.detail+')':'')];   /* 16lh-bgtxt: the word the app shows (Image / Color #rrggbb for a BG without a name) */
        if(_cbE&&_cbE.role==='m') lines.push('Combined screen '+_cbE.g.rect.w+'x'+_cbE.g.rect.h+' ('+_cbE.g.ids.map(function(id){ return _cbName(p,id); }).join(' + ')+')');   /* 16lg-blend (R8) */
        if(lnums.length>0) lines.push(lnums.map(n=>{
          const _ls=getLayerSize(p.id,s.id,n)||{wf:0.5,hf:0.5};
          const _vs=_layerVisibleSize(p.id,s.id,n,parseInt(s.w),parseInt(s.h),_ls.wf,_ls.hf);
          const _fxE=_lfxSummary(p.id,s.id,n);
          return 'L'+n+': '+getL(p.id,s.id,n)+' ('+_vs.w+'\u00d7'+_vs.h+')'+(_fxE?' \u00b7 '+_fxE:'');
        }).join(' / '));
        if(aoi) lines.push('AOI: '+aoi.w+'x'+aoi.h+' @ '+aoi.x+','+aoi.y);
        rowVals.push(lines.join('\n'));
        rowStyles.push(7);
      });
      activeDSMs.forEach(d=>{
        if(!getDSMOn(p.id,d.id)){ rowVals.push(''); rowStyles.push(7); return; }
        const content=getDSMContent(p.id,d.id);
        // Empty content falls back to the DSM's name so the column always
        // identifies what feed is going where, even if the user hasn't
        // typed a specific content name yet.
        rowVals.push(content||d.name);
        rowStyles.push(7);
      });
      rows.push(rowVals); styles.push(rowStyles);
    });

    // Column widths (Excel character units)
    const colWidths=[8,24,28,16];
    screens.forEach(()=>colWidths.push(22));
    activeDSMs.forEach(()=>colWidths.push(20));

    // Row heights — header rows + body rows that may wrap
    const rowHeights={0:24,1:16,3:32,4:20};
    for(let i=6;i<rows.length;i++) rowHeights[i]=30; // body rows tall enough for multiline

    const blob=_buildXlsx(rows, styles, colWidths, rowHeights, show, 'CUE SHEET');
    if(_returnBlob) return blob;
    dl(blob, showFileName('look_book')+'.xlsx');
  }catch(err){showAlert({variant:'error',title:'Couldn’t finish the export',message:'Something went wrong while building the file. Try again, the console has the details if it keeps happening.\n\n'+err.message});}
}
