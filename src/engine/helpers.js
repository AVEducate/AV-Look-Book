/* ═══ engine/helpers.js ═══ tiny helpers with no rule of the app in them and no screen: an id, escaping text, colour sums ═══ */

function uid(){return 'x'+Math.random().toString(36).slice(2,7)}

// XSS hardening — escape any user-supplied string before injecting into innerHTML
// or HTML attributes. Defends against malicious .avlb files carrying <script>
// or attribute-breakout payloads in names / notes / labels.
function _esc(s){
  return String(s==null?'':s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
/* drag re-order: where the dragged row lands once it has been lifted out (before the target on its top half, after it on its bottom half) */
function _vpDropIndex(fromIdx,targetIdx,after){ return targetIdx-(fromIdx<targetIdx?1:0)+(after?1:0); }


// ══════════════════════════════════════════════════════════════════════
// COLOR PICKER
// Full HSV color picker — spectrum, hue, alpha, swatches, screen color apply.
// ══════════════════════════════════════════════════════════════════════

function hsvToRgb(h,s,v){
  const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1));};
  return [Math.round(f(5)*255),Math.round(f(3)*255),Math.round(f(1)*255)];
}

function rgbToHsv(r,g,b){
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
  const s=max===0?0:d/max;
  const v=max;
  let h=0;
  if(d){
    if(max===r) h=((g-b)/d)%6;
    else if(max===g) h=(b-r)/d+2;
    else h=(r-g)/d+4;
    /* 16ku-colours: NOT rounded to whole degrees. Rounding here made hex → HSV → hex drift by one step on
       about 45% of colours, so the picker applied a colour a shade off the one it was opened on and the
       swatch's "nothing changed" guard could never fire. The hue slider already writes a fractional hue. */
    h=h*60;if(h<0)h+=360;
  }
  return [h,s,v];
}

function hexToRgb(hex){
  hex=hex.replace('#','');
  if(hex.length===3) hex=hex.split('').map(c=>c+c).join('');
  const n=parseInt(hex,16);
  return [(n>>16)&255,(n>>8)&255,n&255];
}

function rgbToHex(r,g,b){return'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');}
function _iogIdAttr(v){ return String(v==null?'':v).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;'); }
function _wtlHash(s){ let h = 2166136261; s = String(s == null ? '' : s); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function _wtlLum(hex){ const v = [1, 3, 5].map(function(i){ const c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
/* white or black, whichever has the higher contrast on bg (never under 4.58:1) */
function _wtlInk(bg){ const L = _wtlLum(_WTL_HEX.test(bg) ? bg : '#0a0e16'); return ((1.05 / (L + 0.05)) >= ((L + 0.05) / 0.05)) ? '#ffffff' : '#000000'; }

// Generate a short unique id for new instances.
function _wireAdvNewId(prefix){
  return (prefix || 'a') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
/* the ink for a name written on a source's own colour: dark on a light colour, white on a dark one */
/* a colour as text or a thin line on a dark tile, lightened until it reads (4.5 : 1 on #070a10) */
function _srcInk(c){ const h=_srcHex(c); if(!h) return c; let v=[1,3,5].map(function(i){ return parseInt(h.slice(i,i+2),16); }), x=h;
  for(let k=0;k<14&&(_wtlLum(x)+0.05)/0.0535<4.5;k++){ v=v.map(function(q){ return Math.round(q+(255-q)*0.12); }); x='#'+v.map(function(q){ return q.toString(16).padStart(2,'0'); }).join(''); } return x; }
function _lbuInk(col){
  let r = 0, g = 0, b = 0; const c = String(col || '').trim(); let m = /^#([0-9a-f]{3})$/i.exec(c);
  if(m){ r = parseInt(m[1][0] + m[1][0], 16); g = parseInt(m[1][1] + m[1][1], 16); b = parseInt(m[1][2] + m[1][2], 16); }
  else if((m = /^#([0-9a-f]{6})/i.exec(c))){ r = parseInt(m[1].slice(0, 2), 16); g = parseInt(m[1].slice(2, 4), 16); b = parseInt(m[1].slice(4, 6), 16); }
  else if((m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(c))){ r = +m[1]; g = +m[2]; b = +m[3]; }
  else return '#0a0e16';
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5 ? '#0a0e16' : '#ffffff';
}

// Convert "#RRGGBB" → "rgba(R,G,B,alpha)". Used to fade wires for
// non-highlighted state while keeping the assigned source color.
function _wireRgba(hex, alpha){
  if(!hex || typeof hex !== 'string') return 'rgba(var(--n-cyan-rgb),' + alpha + ')';
  const m = hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if(!m) return hex;
  const r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}
// MM/DD/YYYY for a Date (used by the auto "Drawn" stamp).
function _fmtMDY(d){ return String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')+'/'+d.getFullYear(); }
function _fsFmtTime(t){ t=Math.max(0,Math.floor(t||0)); const h=Math.floor(t/3600), m=Math.floor((t%3600)/60), s=t%60; const mm=(h?String(m).padStart(2,'0'):String(m).padStart(2,'0')), ss=String(s).padStart(2,'0'); return (h?h+':':'')+mm+':'+ss; }
function _fsFmtType(t){ t=String(t||''); const m=t.split('/')[1]||''; return (m==='quicktime'?'MOV':m.toUpperCase()).replace('X-','').slice(0,6)||'FILE'; }
function _fsFmtTC(t,fps){ t=Math.max(0,t||0); fps=fps||30; const s=Math.floor(t+1e-6); const ff=Math.min(Math.round(fps)-1,Math.floor((t-s)*fps+1e-6)); const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60; const p=function(x,n){ return String(x).padStart(n||2,'0'); }; return p(h)+':'+p(m)+':'+p(sec)+':'+p(ff,fps>=100?3:2); }
