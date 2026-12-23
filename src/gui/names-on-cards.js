/* ═══ gui/names-on-cards.js ═══ fitting names on cards and tiles, measuring text ═══ */
/* ── (I) the name on a card's picture ── */
var _nfCv=null, _nfFam='';
/* the lines of a name on a picture. o: w (the line's width), f (the size), min (the smallest size), ls / lh (letter spacing
   and line height, in em), cx / cy (the middle of the text box), hint [right, bottom] (the upload mark's corner), badge
   [right, top] (the badge's corner): all in the picture's own pixels. Returns { f, lines, dy } or null (no name). */
/* ── 16lv-names (Omar 2026-10-30, testing 16lr: "here is the official rule no more then 10 characters across then a second row of 10
   characters anything more is off screen hover over shows the full name. the thumbnail show only 1 row of 10 character, right side
   show only 20 chacaters max in row of 10, and finally the Details on Wire also need to wrap around with the same row 10 character
   long then a new row"; his answers: every card and tile, router / switcher title bars included; a row ends at a space when it can,
   only a word longer than 10 is split; a longer name ends with …; after a picture of DESTINATIO / N 01 he set the row to 12
   characters: "12 per row"). ONE rule for every name drawn on a card or tile, desktop only
   (_lbcOn; the phone keeps its ways): _lbuRows(name, max) = the name in rows of at most 12 characters (a row ends at a space; a word
   longer than 12 is split where the row is full, so it starts on the row it would begin; a cut name's last row shows as much of
   the rest as fits and ends with …, which counts as one of its 12). A picture's caption is 1 row, the name beside a picture 2, Wire's Details every row it needs (max 0).
   The size stays the place's own; only a row wider than its line (wide capitals) is set smaller (_lbuFitPx). The full name is the
   tooltip (_lbuTip). ── */
const _LBU_N = 12;
/* the name's letters as a reader sees them (Intl.Segmenter: an emoji, a letter with its accent, a Hangul syllable is ONE letter, never
   split over two rows or by the …); a plain space, a tab or an ideographic space (U+3000) ends a word, a no-break space (U+00A0, U+202F,
   U+2007) does not */
let _lbuSeg = null;
let _lbuCvx = null, _lbuFam = '';
const _LBU_SVGF = '-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif';   /* the font the Wire pictures' captions are drawn in */
/* (D8, Omar: long one-word names "shrink to fit", never CONFIDENC / E) the name line of a card in a side panel (Video Presets > Advanced, Wire;
   236 px cards: the name has 76 px) breaks only between words, as the name on a card's picture does (_nfFit); a word too long for the line is
   drawn smaller, half a pixel at a time down to 8 px; only a word too long even at 8 px may break inside itself. Returns the style the name
   line needs ('' when it fits as it is). asTyped: the name shows as typed (a file's card on the Video tab), else in capitals. */
var _lbfCv=null, _lbfFam='', _lbfFitMemo=new Map();   /* one answer per name: the panels redraw their cards' HTML often (a layer nudge), the names seldom change */
function _nfW(t,f,ls){
  t=String(t==null?'':t);
  if(_nfCv===null){ try{ _nfCv=document.createElement('canvas').getContext('2d')||false; _nfFam=getComputedStyle(document.body).fontFamily||'sans-serif'; }catch(e){ _nfCv=false; } }
  if(!_nfCv) return t.length*f*(0.72+ls);
  _nfCv.font='800 '+f+'px '+_nfFam;
  return _nfCv.measureText(t.toUpperCase()).width+t.length*ls*f;
}
function _lbuLetters(t){
  if(_lbuSeg === null){ try{ _lbuSeg = (typeof Intl === 'object' && Intl.Segmenter) ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : false; }catch(e){ _lbuSeg = false; } }
  if(!_lbuSeg) return Array.from(t);
  const g = []; for(const x of _lbuSeg.segment(t)) g.push(x.segment); return g;
}
function _lbuRows(name, max){
  const N = _LBU_N, t = String(name == null ? '' : name).replace(/[ \t\n\r\f\v]+/g, ' ').replace(/^[ 　]+|[ 　]+$/g, ''), g = _lbuLetters(t), sp = function(c){ return c === ' ' || c === '　'; }, W = [], R = [];
  for(let i = 0; i < g.length;){ if(sp(g[i])){ i++; continue; } let j = i; while(j < g.length && !sp(g[j])) j++; W.push([i, j - i]); i = j; }
  let s = -1, e = -1;   /* the row being filled is letters s .. e-1 */
  W.forEach(function(x){
    const at = x[0], n = x[1];
    if(s < 0){ s = at; e = at; }
    if(at + n - s <= N){ e = at + n; return; }   /* the word fits on this row */
    if(n <= N){ R.push([s, e]); s = at; e = at + n; return; }   /* the row ends at the space */
    if(e > s && at - s + 1 > N){ R.push([s, e]); s = at; }   /* a word longer than the row is split anyway: it starts on this row when a letter of it fits */
    let p = s; while(at + n - p > N){ R.push([p, p + N]); p += N; }
    s = p; e = at + n;
  });
  if(s >= 0 && e > s) R.push([s, e]);
  const S = function(a, b){ return g.slice(a, b).join(''); }, rows = R.map(function(r){ return S(r[0], r[1]); });
  if(max > 0 && R.length > max){   /* cut: the last row shows as much of the rest as fits before the … */
    const L = rows.slice(0, max - 1), a0 = R[max - 1][0];
    L.push(S(a0, Math.min(g.length, a0 + N - 1)).replace(/[ 　]+$/, '') + '…');
    return L;
  }
  return rows;
}
function _lbuOne(name){ return _lbuRows(name, 1)[0] || ''; }
function _lbuHTML(name, max){ return _lbuRows(name, max).map(_esc).join('<br>'); }
function _lbuTip(name){ return ' title="' + _esc(String(name == null ? '' : name)) + '"'; }
/* the name beside a picture (cards, tiles, the Multiviewers pane): two rows that never wrap again; else the old markup */
function _lbuCardName(name){ return '<span class="lbu-rows" style="white-space:nowrap">' + _lbuHTML(name, 2) + '</span>'; }
/* Wire's Details: the whole name, 12 characters a row, as many rows as it needs */
function _lbuDet(name){ return '<span' + _lbuTip(name) + '>' + _lbuHTML(name, 0) + '</span>'; }
function _lbuW(t, f, weight, ls, fam, lsPx){   /* a row's width in px at size f (ls: letter spacing in em, lsPx: in px; fam: a font other than the page's) */
  if(_lbuCvx === null){ try{ _lbuCvx = document.createElement('canvas').getContext('2d') || false; _lbuFam = getComputedStyle(document.body).fontFamily || 'sans-serif'; }catch(e){ _lbuCvx = false; } }
  t = String(t); const n = _lbuLetters(t).length; if(!_lbuCvx) return n * f * 0.74;
  _lbuCvx.font = (weight || 700) + ' ' + f + 'px ' + (fam || _lbuFam); return _lbuCvx.measureText(t).width + n * ((ls || 0) * f + (lsPx || 0));
}
function _lbuFitPx(rows, W, F, MIN, weight, ls, caps, fam, lsPx){   /* the largest size (F down to MIN, 0.5 px steps) at which every row fits W */
  const R = (rows || []).map(function(r){ return caps ? String(r).toUpperCase() : String(r); });
  for(let f = F; f >= MIN - 1e-9; f -= 0.5){ if(R.every(function(r){ return _lbuW(r, f, weight, ls, fam, lsPx) <= W; })) return f; }
  return MIN;
}
/* one row cut further, to what fits W at size f, and … (a picture too small for 12 letters even at its smallest size) */
function _lbuCutTo(row, W, f, weight, ls, fam, lsPx){
  if(_lbuW(row, f, weight, ls, fam, lsPx) <= W) return row;
  const g = _lbuLetters(String(row).replace(/\u2026$/, ''));
  while(g.length > 1 && _lbuW(g.join('').replace(/[ \u3000]+$/, '') + '\u2026', f, weight, ls, fam, lsPx) > W) g.pop();
  return g.join('').replace(/[ \u3000]+$/, '') + '\u2026';
}
/* the caption drawn on a Wire tile's picture (SVG): one row of 12 in capitals, its size fitted to the 110 px picture */
function _lbuCap(name){ return _lbuOne(String(name || '')).toUpperCase(); }
function _lbuCapPx(name){ return _lbuFitPx([_lbuCap(name)], 102, 13, 7, 800, 0, false, _LBU_SVGF, 0.5); }
function _nfFit(name,o){
  let toks=o.one?[{t:String(name==null?'':name).trim(),sp:false}].filter(function(k){ return k.t; }):String(name==null?'':name).trim().split(/\s+/).filter(Boolean).map(function(w,i){ return {t:w,sp:i>0}; });   /* 16lv-names: o.one */
  if(!toks.length) return null;
  const W=function(t,f){ return _nfW(t,f,o.ls); };
  const wrap=function(ts,f){ const L=[]; let cur=null; ts.forEach(function(k){ if(cur===null){ cur=k.t; return; } const t=cur+(k.sp?' ':'')+k.t; if(W(t,f)<=o.w) cur=t; else { L.push(cur+(k.sp?' ':'')); cur=k.t; } }); if(cur!==null) L.push(cur); return L; };
  /* a word too long even at the smallest size (an id) breaks after its hyphens; a part still too long ends in … */
  if(toks.some(function(k){ return W(k.t,o.min)>o.w; })){
    const nt=[];
    toks.forEach(function(k){ if(W(k.t,o.min)<=o.w){ nt.push(k); return; } k.t.replace(/-/g,'-\u0000').split('\u0000').filter(Boolean).forEach(function(p,j){ let q=p; if(W(q,o.min)>o.w){ while(q.length>1&&W(q+'\u2026',o.min)>o.w) q=q.slice(0,-1); q+='\u2026'; } nt.push({t:q,sp:j===0?k.sp:false}); }); });
    toks=nt;
  }
  /* 16kz-fix (Omar's 13): the size is the largest at which the WHOLE name fits the picture's two lines; only when no size
     down to the smallest does, the largest at which the second line ends in … after a whole word. A name never loses part
     of a word (NEW DESTINATION 2 read NEW / DESTINATI…, now NEW / DESTINATION 2) */
  const fitsAt=function(L,t){ return L.every(function(l){ return W(l.trim(),t)<=o.w; }); };
  const cut2=function(L,t){ if(L.length<=2) return L; const ws=L[1].trim().split(' '); let k=ws.length; while(k>1&&W(ws.slice(0,k).join(' ')+'\u2026',t)>o.w) k--; const l2=ws.slice(0,k).join(' '); return [L[0],(W(l2+'\u2026',t)<=o.w)?l2+'\u2026':l2]; };
  let f0=null;
  for(let t=o.f;t>=o.min-1e-9&&f0===null;t-=0.5){ const L=wrap(toks,t); if(L.length<=2&&fitsAt(L,t)) f0=t; }
  for(let t=o.f;t>=o.min-1e-9&&f0===null;t-=0.5){ const L=wrap(toks,t); if(fitsAt(L.slice(0,2),t)&&/\u2026$/.test(cut2(L,t)[1])) f0=t; }
  let f=(f0===null)?o.min:f0, lines=null, dy=0;
  for(let g=0;g<64;g++){
    lines=cut2(wrap(toks,f),f);
    const n=lines.length, lh=o.lh*f, top=o.cy-n*lh/2, tol=0.15*f; dy=0;
    if(o.hint){ const left=o.cx-W(lines[0].trim(),f)/2; if(left<o.hint[0]&&top+tol<o.hint[1]) dy=Math.ceil(o.hint[1]-(top+tol)); }   /* the first line clear of the upload mark */
    if(dy&&o.badge&&f>o.min){ const left=o.cx-W(lines[n-1].trim(),f)/2, bottom=top+n*lh+dy-tol; if(bottom>o.badge[1]+2&&left<o.badge[0]){ f=Math.max(o.min,f-0.5); continue; } }   /* moved onto the badge: a size smaller */
    break;
  }
  return {f:f,lines:lines,dy:dy};
}
function _nfSpanHTML(name,o,cls){
  const r=_nfFit(name,o); if(!r) return '<span'+(cls?' class="'+cls+'"':'')+'></span>';
  const fs=(r.f!==o.f)?';font-size:'+r.f+'px':'', st='word-break:normal;overflow-wrap:normal'+fs+(r.dy?';position:relative;top:'+r.dy+'px':'');
  /* the line spans are inline and carry the size too: the picture's CSS styles every span inside it */
  return '<span'+(cls?' class="'+cls+'"':'')+' style="'+st+'" data-nf="'+r.f+(r.dy?'/'+r.dy:'')+'">'+r.lines.map(function(l){ const sp=/ $/.test(l); return '<span style="display:inline;white-space:nowrap'+fs+'">'+_esc(sp?l.slice(0,-1):l)+'</span>'+(sp?' ':''); }).join('<br>')+'</span>';
}
/* a card picture's text box (110 × 62, border 1, padding 4 / 6: the text is 96 wide, its middle at 55, 31); the upload mark
   covers 5-23 × 5-23 (the text keeps 2 px from it); a badge sits at the bottom left from x 5, y 43, as wide as its word */
function _nfCardOpts(o){
  o=o||{}; const bw=o.badge?Math.ceil(_nfW(o.badge,8,o.bls==null?0.06:o.bls))+10:0;
  return { w:96, f:13, min:8, ls:0.04, lh:1.1, cx:55, cy:31, hint:o.hint?[25,25]:null, badge:bw?[5+bw,43]:null };   /* the mark ends at 23: 2 px of air */
}
function _nfMini(nm){ return _nfSpanHTML(_lbuOne(nm),{ w:32, f:6, min:3, ls:0.02, lh:1.05, cx:18, cy:10.5, hint:null, badge:null, one:true },'iog-mini-name'); }   /* 16lv-names: one row of 12 */
function _lbfFitStyle(name,asTyped){
  const key=(asTyped?'1':'0')+String(name==null?'':name);
  if(_lbfFitMemo.has(key)) return _lbfFitMemo.get(key);
  if(_lbfFitMemo.size>800) _lbfFitMemo.clear();
  const st=_lbfFitStyle0(name,asTyped); _lbfFitMemo.set(key,st); return st;
}
function _lbfFitStyle0(name,asTyped){
  const W=76, F=11, MIN=8, FLOOR=7, LS=0.04;   /* 16lc-vpcards-fix (F2): a word shrinks down to 7 px before it breaks (TELEPROMPTERS fits); one too long even then: 8 px and the breaks (MIN) */
  const words=String(name==null?'':name).trim().split(/\s+/).filter(Boolean); if(!words.length) return '';
  if(_lbfCv===null){ try{ _lbfCv=document.createElement('canvas').getContext('2d')||false; _lbfFam=getComputedStyle(document.body).fontFamily||'sans-serif'; }catch(e){ _lbfCv=false; } }
  const wd=function(t,f){ t=String(t); if(!_lbfCv) return t.length*f*0.74; _lbfCv.font='700 '+f+'px '+_lbfFam; return _lbfCv.measureText(t).width+t.length*LS*f; };
  const widest=function(f){ let m=0; words.forEach(function(w){ m=Math.max(m,wd(w,f)); }); return m; };
  if(widest(F)<=W) return '';
  for(let f=F-0.5;f>=FLOOR-1e-9;f-=0.5){ if(widest(f)<=W) return 'font-size:'+f+'px'; }
  return 'font-size:'+MIN+'px;overflow-wrap:anywhere';
}
/* the card's name line with that style (the first name span of a card's HTML); a word too long even at 8 px breaks after its _ - / . first */
function _lbfFitCard(h,name,asTyped){
  if(h.indexOf('<span class="lbu-rows"')>=0){   /* 16lv-names: two rows of 12 replace the word fit below */
    const f=_lbuFitPx(_lbuRows(name,2),76,11,6.5,700,0.04,false); if(f>=11) return h;
    const a0='<span class="iog-name-text" aria-hidden="true">', i0=h.indexOf(a0); if(i0<0) return h;
    return h.slice(0,i0)+'<span class="iog-name-text" aria-hidden="true" style="font-size:'+f+'px" data-lbf-fit="1">'+h.slice(i0+a0.length);
  }
  const st=_lbfFitStyle(name,asTyped); if(!st) return h;
  const a='<span class="iog-name-text" aria-hidden="true">', i=h.indexOf(a); if(i<0) return h;
  const j=h.indexOf('</span>',i+a.length); if(j<0) return h;
  let t=h.slice(i+a.length,j);
  if(st.indexOf('overflow-wrap')>=0) t=t.replace(/([_\-\/.])/g,'$1<wbr>');
  return h.slice(0,i)+'<span class="iog-name-text" aria-hidden="true" style="'+st+'" data-lbf-fit="1">'+t+h.slice(j);
}
// Details-panel key (HTML). `selName` highlights the row the selected source uses.
/* 16kw-fix: a connector typed by the user can be long; built-in names are short and print as before.
   _wireTextWidth measures text in the sheets' font. _wireKeyFitLabel: the printed sheet's key label of a typed connector
   stays inside its 112-px colour block: as before when it fits, else centred in the room beside the icon and set smaller
   (down to 8 px), and cut with "…" when even that is too long. */
function _wireTextWidth(text, px, weight){
  try{
    const cv=_wireTextWidth.cv||(_wireTextWidth.cv=document.createElement('canvas')); const c=cv.getContext('2d');
    c.font=(weight||'400')+' '+px+'px -apple-system,Helvetica,Arial,sans-serif';
    return c.measureText(String(text)).width;
  }catch(e){ return String(text).length*px*0.62; }
}
