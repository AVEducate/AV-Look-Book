/* ═══ gui/helpers.js ═══ tiny drawing helpers: icons, shrinking a picture, reading a colour of the page ═══ */
// ── 16jj: universal icon pack (from Omar's AV ICONS references) ─────────
// 24×24, stroke 1.75, painted with currentColor so every pill / chip / key
// colours the icon with its cable family. Outline for connectors + gear,
// solid for the transport buttons. Keys are the picks from the icon review:
// HDMI angled port, DisplayPort with its lip, BNC with lugs, RJ45 jack,
// SFP cage + LC fibre eye, tower / desktop / laptop, ENG + PTZ cameras,
// rack media server, matrix switcher, prompter screen, cloud stream.
const _LB_ICONS={
  hdmi:'<path d="M3.5 8.5h17v3.2l-2.2 3.8H5.7L3.5 11.7z"/><path d="M8 12.5h8"/>',
  dp:'<path d="M3.5 8.5h17V16H6.5l-3-2.4z"/><path d="M7 12.2h9"/>',
  dvi:'<path d="M4 8h16v8H4z"/><path d="M6.5 10.5h.1M9 10.5h.1M11.5 10.5h.1M14 10.5h.1M6.5 13.5h.1M9 13.5h.1M11.5 13.5h.1M14 13.5h.1M17 10.5v3" stroke-width="2.2"/>',
  sdi:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M2.5 12H5M19 12h2.5"/>',
  rj45:'<path d="M4.5 4.5h15V15h-2.6v3.5H7.1V15H4.5z"/><path d="M8 4.5v3M10.7 4.5v3M13.3 4.5v3M16 4.5v3"/>',
  sfp:'<rect x="3" y="7" width="18" height="8.5" rx="1"/><path d="M6.5 15.5v2.5h11v-2.5"/><path d="M6.5 11h11"/>',
  fiber:'<rect x="3.5" y="6.5" width="17" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 6.5v3M12 14.6v3"/>',
  usb:'<rect x="3" y="8" width="18" height="8" rx="1"/><path d="M7 12h10"/><path d="M7 10.2h4"/>',
  usbc:'<rect x="3" y="9" width="18" height="6" rx="3"/><rect x="6.5" y="11" width="11" height="2" rx="1"/>',
  xlr:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/><circle cx="8.3" cy="14" r="1.3" fill="currentColor"/><circle cx="15.7" cy="14" r="1.3" fill="currentColor"/><path d="M12 20.5v-2"/>',
  st2110:'<rect x="3" y="6" width="18" height="12" rx="1.5"/><circle cx="8.5" cy="12" r="2"/><circle cx="15.5" cy="12" r="2"/><path d="M6 18v2.5h12V18"/>',
  dante:'<path d="M1.2 10.5 L7.6 10.5 L8.7 12 L7.6 13.5 L1.2 13.5Z M13.39 12.56 L17.21 3.10 L14.43 1.98 L10.61 11.44Z M12.66 13.35 L21.83 8.88 L20.51 6.18 L11.34 10.65Z M11.34 13.35 L20.51 17.82 L21.83 15.12 L12.66 10.65Z M10.61 12.56 L14.43 22.02 L17.21 20.90 L13.39 11.44Z" fill="currentColor" stroke="none"/>',   // 16jl: the Audinate mark (Omar)
  genlock:'<rect x="2" y="5.5" width="20" height="13" rx="0.5"/><path d="M9.3 8.8H6.2v6.4h3.1v-3.1H7.9M14.2 8.8h-3v6.4h3M11.2 12h2.6M16.2 15.2V8.8l3.4 6.4V8.8" stroke-width="1.9" stroke-linecap="butt" stroke-linejoin="miter"/>',   // 16jm: the GEN box (Omar)
  ltc:'<path d="M15.6 8.6V4H2.5v11.8h6.6"/><path d="M4.6 6.1h1.8v1.8H4.6zM4.6 9.4h1.8v1.8H4.6zM4.6 12.7h1.8v1.8H4.6z" fill="currentColor" stroke="none"/><circle cx="15.6" cy="15.3" r="5.4"/><path d="M15.6 9.9V8.1M13.9 8.1h3.4M19.6 11.3l1.5-1.5"/><path d="M15.6 12.4v3.1l-1.7 1.7"/>',   // 16jl: film frame + stopwatch (Omar)
  ac:'<path d="M8 4.5h8l3.5 3.5v11.5h-15V8z"/><path d="M12 8.5v3M8.5 14h2.5M13 14h2.5"/>',
  gpio:'<rect x="4" y="6" width="16" height="12" rx="1"/><path d="M7.5 6V3.5M10.5 6V3.5M13.5 6V3.5M16.5 6V3.5"/><circle cx="7.5" cy="12.5" r="1" fill="currentColor"/><circle cx="10.5" cy="12.5" r="1" fill="currentColor"/><circle cx="13.5" cy="12.5" r="1" fill="currentColor"/><circle cx="16.5" cy="12.5" r="1" fill="currentColor"/>',
  mv:'<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M12 5v12M3 11h18"/><path d="M9 20.5h6"/>',
  laptop:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  tower:'<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M10 7h4M10 10h4"/><circle cx="12" cy="17" r="1" fill="currentColor"/>',
  desktop:'<rect x="3" y="5" width="13" height="10" rx="1.5"/><path d="M7 19h5M9.5 15v4"/><rect x="17.5" y="9" width="4" height="10" rx="1"/>',
  cam:'<rect x="3" y="8" width="13" height="9" rx="1.5"/><path d="M16 11l5-2.5v8L16 14"/><path d="M6 8V5.5h6"/>',
  ptz:'<rect x="4" y="4" width="16" height="3" rx="1"/><circle cx="12" cy="13" r="5.5"/><circle cx="12" cy="13" r="2"/>',
  server:'<rect x="3" y="5" width="18" height="6" rx="1"/><rect x="3" y="13" width="18" height="6" rx="1"/><circle cx="7" cy="8" r="1" fill="currentColor"/><circle cx="7" cy="16" r="1" fill="currentColor"/><path d="M11 8h6M11 16h6"/>',
  switcher:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="12" cy="8" r="1" fill="currentColor"/><circle cx="16" cy="8" r="1" fill="currentColor"/><circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="16" cy="12" r="1" fill="currentColor"/><circle cx="8" cy="16" r="1" fill="currentColor"/><circle cx="12" cy="16" r="1" fill="currentColor"/><circle cx="16" cy="16" r="1" fill="currentColor"/>',
  prompter:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 8h10M7 11h7"/><path d="M8 20h8M12 16v4"/>',
  led:'<rect x="3" y="4" width="18" height="14" rx="1"/><path d="M9 4v14M15 4v14M3 11h18"/><path d="M7 21h10"/>',
  proj:'<rect x="3" y="9" width="15" height="7" rx="2"/><circle cx="14" cy="12.5" r="2"/><path d="M18 11l3-2M18 14l3 2"/><path d="M6 19h4"/>',
  mon:'<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 20.5h6M12 17v3.5"/>',
  stream:'<path d="M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.5-1A4.5 4.5 0 0 0 7 18z"/><path d="M11 10.5v5l4-2.5z" fill="currentColor"/>',
  play:'<path d="M7 5v14l11-7z" fill="currentColor"/>',
  pause:'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor"/>',
  prev:'<path d="M6 5v14"/><path d="M18 5l-10 7 10 7z" fill="currentColor"/>',
  next:'<path d="M18 5v14"/><path d="M6 5l10 7-10 7z" fill="currentColor"/>',
  loop:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 3v4.5h-4.5"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  unlock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/>',
  mute:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  vol:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'
};

// Downscale an uploaded image to maxDim px (longest side, PNG keeps
// transparency) so logo data-URLs stay small enough for the localStorage
// draft, the 50-deep undo stack, and the PDF. Falls back to the original
// on any decode error.
function _lbDownscaleImage(dataURL, maxDim, cb){
  const im=new Image();
  im.onload=function(){
    const w=im.naturalWidth||im.width, h=im.naturalHeight||im.height;
    if(!w||!h||(w<=maxDim&&h<=maxDim)){ cb(dataURL); return; }
    const sc=maxDim/Math.max(w,h);
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w*sc)); c.height=Math.max(1,Math.round(h*sc));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    try{ cb(c.toDataURL('image/png')); }catch(e){ cb(dataURL); }
  };
  im.onerror=function(){ cb(dataURL); };
  im.src=dataURL;
}
function _lbConnIcoHTML(conn){ const k=_lbConnIconKey(conn); return k?_lbIcoHTML(k):''; }
function _lbTypeIcoHTML(isSrc,raw){ const k=_lbTypeIconKey(isSrc,raw); return k?_lbIcoHTML(k):''; }
function _lbIcoHTML(key,extra){
  const p=_LB_ICONS[key]; if(!p) return '';
  return '<svg class="lb-ico lb-ico-'+key+(extra?' '+extra:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
}
function _lbPillIcoHTML(conn){ const k=_lbConnIconKey(conn); return k?_lbIcoHTML(k):'<span class="dot"></span>'; }
// Same icon as a plain <g> for the SVG keys (live diagram legend + drawing sheet).
function _lbIconSVGGroup(key,x,y,size,color){
  const p=_LB_ICONS[key]; if(!p) return '';
  const k=(size||14)/24;
  return '<g transform="translate('+x+' '+y+') scale('+k+')" fill="none" stroke="'+color+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" color="'+color+'">'+p+'</g>';
}


// Per-source wire color palette. Each source picks one of these (random
// by default) so its wire is visually distinct from every other source
// running through the diagram. Cyan and bright green are deliberately
// left out because those are the destination / AUX-DSM group colors.
// ── 16ei: Cable type → colour + line pattern (the Wire "Cable Colour Code") ──
// The connector list is THE ONE the I/O Patch "Set type" pill uses
// (_SYS_CONNECTORS / _sysClassifyConnector), so the colours match everywhere.
// Pattern is per FAMILY (Omar, 2026-09-11): baseband video solid, IP/network
// dashed with a round terminal at the source end (RCM "Cat 5"), Fiber
// dash-dot, MV thin. Colour rule: an UNTYPED source keeps colouring its wire
// with its swatch (today's behaviour); once a cable type is set the wire takes
// the family colour + pattern and the swatch only colours the panel/icon.
function _wireCssVar(name, fallback){ try{ const v = getComputedStyle(document.body).getPropertyValue(name).trim(); return v || fallback; }catch(e){ return fallback; } }
 // alias


function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()}
