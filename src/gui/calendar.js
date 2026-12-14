/* ═══ gui/calendar.js ═══ the date calendar ═══ */

/* ── 16kv calendar (Omar 2026-09-25): ONE calendar for Date Created and Show Dates ─────────────────────────────────────
   Quick Setup / Edit Show Info and Wire › Project Info, desktop and phone. The browser's own date picker cannot be
   styled and cannot pick a range, so both fields open this one instead and always look the same. Layout = the built-in
   calendar Omar pictured (Month Year ▾ with ↑ ↓, S M T W T F S, six weeks of square days, Clear and Today); chrome =
   the app's one popup look, placed by _menuPlace; the picked day is the built-in calendar's own blue.
     Date Created (data-cal="one"): ONE day. A click picks it and closes; the box keeps its YYYY-MM-DD value (every reader
       of #show-date / #qs-date / #wtb-date is unchanged) and can still be typed. Today picks today, as in the built-in one.
     Show Dates (data-cal="range"): a START and an END. The first pick is the start, the second the end, the days between
       are one band; while the end is being chosen the day under the mouse (or the keyboard) previews the band. A pick
       before the start becomes the new start; the same day twice is a one-day show. The box stays a free text box: the
       calendar writes "APRIL 8-10, 2026" / "MARCH 30 - APRIL 2, 2026" / "DECEMBER 30, 2026 - JANUARY 2, 2027" /
       "APRIL 8, 2026", reads those back when it opens, and never touches a hand-typed text ("April 8th - 10th") unless a
       range is picked. Today moves the view to today.
   Opening and closing without a pick writes nothing. A pick writes the box exactly the way typing does (input + change):
   Quick Setup keeps it until Build My Show / Update Show, Wire › Project Info commits it through its own listener.
   KEYS. The calendar is a window floating above its page (above Quick Setup too) and keeps its own keys: this listener
   sits on window in the capture phase and is registered before the 16ks Escape rules and _dlgKeyGuard, so they never
   see a key pressed inside it. Arrows move a day / a week, Page Up / Page Down a month, Enter / Space pick, Tab stays
   inside, Escape closes ONLY the calendar and puts the cursor back in its box. Alt + ↓ (or F4) in the box, or the icon,
   opens it. With the cursor anywhere else, Escape finds it first in _lbEscTop (the top-most thing). */
var _LB_CAL_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var _LB_CAL_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var _LB_CAL_TRI='<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 4l3 3 3-3z" fill="currentColor"/></svg>';
var _LB_CAL_UP='<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13.5V2.8M3.6 7.2 8 2.8l4.4 4.4"/></svg>';
var _LB_CAL_DOWN='<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v10.7M3.6 8.8 8 13.2l4.4-4.4"/></svg>';
var _lbCal=null;   /* the open calendar, or null */
function _lbCalYmd(y,m,d){ var x=new Date(y,m,d); return (x.getFullYear()===y&&x.getMonth()===m&&x.getDate()===d)?x:null; }
function _lbCalKey(d){ return d?(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()):0; }
function _lbCalIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function _lbCalFromIso(s){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'').trim()); return m?_lbCalYmd(+m[1],+m[2]-1,+m[3]):null; }
function _lbCalAdd(d,n){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n); }
function _lbCalAddMonths(d,n){ var y=d.getFullYear(), m=d.getMonth()+n, last=new Date(y,m+1,0).getDate(); return new Date(y,m,Math.min(d.getDate(),last)); }
function _lbCalToday(){ var t=new Date(); return new Date(t.getFullYear(),t.getMonth(),t.getDate()); }
function _lbCalLong(d){ return _LB_CAL_MONTHS[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear(); }
/* the Show Dates text, written the way Omar's own placeholder is */
function _lbCalText(a,b){
  var M=function(d){ return _LB_CAL_MONTHS[d.getMonth()].toUpperCase(); };
  if(!b||_lbCalKey(a)===_lbCalKey(b)) return M(a)+' '+a.getDate()+', '+a.getFullYear();
  if(a.getFullYear()!==b.getFullYear()) return M(a)+' '+a.getDate()+', '+a.getFullYear()+' - '+M(b)+' '+b.getDate()+', '+b.getFullYear();
  if(a.getMonth()!==b.getMonth()) return M(a)+' '+a.getDate()+' - '+M(b)+' '+b.getDate()+', '+b.getFullYear();
  return M(a)+' '+a.getDate()+'-'+b.getDate()+', '+a.getFullYear();
}
/* ...and read back: the four forms above in any letter case (spaces around the dash optional, the comma before a year
   optional). Anything else ("April 8th - 10th") is a hand-typed text: null, and the calendar shows nothing picked. */
function _lbCalParse(t){
  var s=String(t==null?'':t).trim().replace(/\s+/g,' ').replace(/[–—]/g,'-'); if(!s) return null;
  var MN='(january|february|march|april|may|june|july|august|september|october|november|december)', m;
  var mi=function(n){ n=n.toLowerCase(); for(var i=0;i<12;i++){ if(_LB_CAL_MONTHS[i].toLowerCase()===n) return i; } return -1; };
  var pair=function(a,b){ return (a&&b&&_lbCalKey(a)<=_lbCalKey(b))?{a:a,b:b}:null; };
  if((m=new RegExp('^'+MN+' (\\d{1,2}),? (\\d{4}) ?- ?'+MN+' (\\d{1,2}),? (\\d{4})$','i').exec(s))) return pair(_lbCalYmd(+m[3],mi(m[1]),+m[2]),_lbCalYmd(+m[6],mi(m[4]),+m[5]));
  if((m=new RegExp('^'+MN+' (\\d{1,2}) ?- ?'+MN+' (\\d{1,2}),? (\\d{4})$','i').exec(s))) return pair(_lbCalYmd(+m[5],mi(m[1]),+m[2]),_lbCalYmd(+m[5],mi(m[3]),+m[4]));
  if((m=new RegExp('^'+MN+' (\\d{1,2}) ?- ?(\\d{1,2}),? (\\d{4})$','i').exec(s))) return pair(_lbCalYmd(+m[4],mi(m[1]),+m[2]),_lbCalYmd(+m[4],mi(m[1]),+m[3]));
  if((m=new RegExp('^'+MN+' (\\d{1,2}),? (\\d{4})$','i').exec(s))){ var d=_lbCalYmd(+m[3],mi(m[1]),+m[2]); return d?{a:d,b:d}:null; }
  return null;
}
function _lbCalToggle(btn){
  var f=btn?document.getElementById(btn.getAttribute('data-cal-for')):null; if(!f) return;
  if(_lbCal&&_lbCal.field===f){ _lbCalClose(true); return; }
  _lbCalOpen(f,btn);
}
function _lbCalOpen(field,btn){
  if(!field) return;
  if(_lbCal) _lbCalClose(false);
  if(!btn){ var w=field.parentNode; btn=w&&w.querySelector?w.querySelector('.lb-calbtn'):null; }
  var range=field.getAttribute('data-cal')==='range', a=null, b=null;
  if(range){ var p=_lbCalParse(field.value); if(p){ a=p.a; b=p.b; } }
  else { a=_lbCalFromIso(field.value); b=a; }
  var focus=a||_lbCalToday();
  var el=document.createElement('div');
  el.id='lb-cal'; el.className='lb-cal'+(range?' lb-cal-range':' lb-cal-one');
  el.setAttribute('role','dialog');
  el.setAttribute('aria-label',range?'Show Dates calendar: pick the first show day, then the last':'Date Created calendar: pick one day');
  el.innerHTML='<div class="lb-cal-hd"><button type="button" class="lb-cal-my" aria-expanded="false" title="Pick a month and year"><span></span>'+_LB_CAL_TRI+'</button><span class="lb-cal-sp"></span>'
    +'<button type="button" class="lb-cal-nav" data-step="-1">'+_LB_CAL_UP+'</button><button type="button" class="lb-cal-nav" data-step="1">'+_LB_CAL_DOWN+'</button></div>'
    +'<div class="lb-cal-body"></div>'
    +'<div class="lb-cal-ft"><button type="button" class="lb-cal-clear">Clear</button><button type="button" class="lb-cal-today">Today</button></div>'
    +'<div class="lb-cal-say" aria-live="polite"></div>';
  _lbCal={el:el,field:field,btn:btn,range:range,a:a,b:b,pending:false,hover:null,focus:focus,vy:focus.getFullYear(),vm:focus.getMonth(),months:false,mf:focus.getMonth(),placed:'',watch:0};
  el.addEventListener('click',function(e){ var t=e.target&&e.target.closest?e.target.closest('button'):null; if(t&&el.contains(t)) _lbCalAct(t); });
  el.addEventListener('mouseover',function(e){
    var c=_lbCal; if(!c||c.el!==el||!c.pending) return;
    var t=e.target&&e.target.closest?e.target.closest('.lb-cal-day'):null; if(!t) return;
    var d=_lbCalFromIso(t.getAttribute('data-d')); if(_lbCalKey(d)===_lbCalKey(c.hover)) return;
    c.hover=d; _lbCalPaint();
  });
  el.addEventListener('mousedown',function(e){ var b=e.target&&e.target.closest?e.target.closest('button'):null; if(!b||!el.contains(b)) e.preventDefault(); });   /* 16kv-fix: a press on a blank part (the S M T W T F S row, the edges) keeps the cursor where it is; it dropped onto the page, and Tab then Enter reached Quick Setup behind the calendar */
  el.addEventListener('mouseleave',function(){ var c=_lbCal; if(!c||c.el!==el||!c.hover) return; c.hover=null; _lbCalPaint(); });
  document.body.appendChild(el);
  if(btn) btn.setAttribute('aria-expanded','true');
  _lbCalRender();
  _lbCalPlace();
  window.addEventListener('scroll',_lbCalPlace,true);
  window.addEventListener('resize',_lbCalPlace);
  _lbCal.watch=setInterval(_lbCalWatch,300);
  _lbCalFocusActive();
}
function _lbCalClose(refocus){
  var c=_lbCal; if(!c) return;
  _lbCal=null;
  clearInterval(c.watch);
  window.removeEventListener('scroll',_lbCalPlace,true);
  window.removeEventListener('resize',_lbCalPlace);
  try{ c.el.remove(); }catch(e){}
  if(c.btn) c.btn.setAttribute('aria-expanded','false');
  /* the cursor goes back into the box (not on a phone: that would raise the keyboard) */
  if(refocus&&c.field&&c.field.isConnected){ try{ c.field.focus({preventScroll:true}); }catch(e){} }
}
/* below the box, flipped above when there is no room, never off the sides (the app's one placement rule). The box's own
   width is NOT given to _menuPlace: the calendar keeps one size whichever box opened it. */
function _lbCalPlace(){
  var c=_lbCal; if(!c) return;
  var f=c.field, r=f.getBoundingClientRect();
  if(!f.isConnected||!f.getClientRects().length||(!r.width&&!r.height)){ _lbCalClose(false); return; }
  if(r.bottom<0||r.top>innerHeight){ _lbCalClose(false); return; }   /* its box was scrolled out of sight: the calendar goes with it */
  _lbCalFitHeight(c.el);   /* 16kv-fix */
  var k=[Math.round(r.left),Math.round(r.top),Math.round(r.bottom),innerWidth,innerHeight,c.el.offsetHeight].join(',');
  if(k===c.placed) return;
  c.placed=k;
  if(typeof _menuPlace==='function') _menuPlace(c.el,{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:0,height:r.height});
}
/* 16kv-fix: the calendar never runs past the bottom of the window. _menuPlace keeps a popup under the top bar (_topbarSafeTop),
   so on a phone held sideways (844 x 390) the 392 px phone calendar hung 40 px below the screen with Clear and Today out of
   reach. When the room between the top bar and the bottom edge is shorter than the calendar, it gets that room and scrolls
   inside; with room enough nothing changes. */
function _lbCalFitHeight(el){
  var top=Math.max(8,(typeof _topbarSafeTop==='function')?_topbarSafeTop():8), room=Math.floor((innerHeight-top-8)/_menuZoom(el));   /* 16lr-menuzoom */
  var need=el.scrollHeight+(el.offsetHeight-el.clientHeight);
  if(room>0&&need>room){ if(el.style.maxHeight!==room+'px'){ el.style.maxHeight=room+'px'; el.style.overflowY='auto'; } }
  else if(el.style.maxHeight){ el.style.maxHeight=''; el.style.overflowY=''; }
}
function _lbCalWatch(){
  if(!_lbCal) return;
  if(typeof _dlgUp==='function'&&_dlgUp()){ _lbCalClose(false); return; }   /* the dialog stays modal: nothing floats over it */
  _lbCalPlace();
}
function _lbCalRender(){
  var c=_lbCal; if(!c) return;
  var my=c.el.querySelector('.lb-cal-my'), nav=c.el.querySelectorAll('.lb-cal-nav'), body=c.el.querySelector('.lb-cal-body'), h='';
  my.firstChild.textContent=c.months?String(c.vy):(_LB_CAL_MONTHS[c.vm]+' '+c.vy);
  my.classList.toggle('open',c.months); my.setAttribute('aria-expanded',c.months?'true':'false');
  [['Previous','-1'],['Next','1']].forEach(function(x,i){ var t=x[0]+(c.months?' year':' month'); nav[i].setAttribute('aria-label',t); nav[i].title=t; });
  if(c.months){
    h='<div class="lb-cal-months" role="grid" aria-label="Months of '+c.vy+'">';
    for(var i=0;i<12;i++) h+='<button type="button" class="lb-cal-mo" data-m="'+i+'" tabindex="-1">'+_LB_CAL_MONTHS[i].slice(0,3)+'</button>';
    body.innerHTML=h+'</div>';
  } else {
    h='<div class="lb-cal-dow" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div>'
      +'<div class="lb-cal-grid" role="grid" aria-label="'+_LB_CAL_MONTHS[c.vm]+' '+c.vy+'">';
    var first=new Date(c.vy,c.vm,1), start=_lbCalAdd(first,-first.getDay());
    for(var j=0;j<42;j++){
      var d=_lbCalAdd(start,j);
      if(j%7===0) h+='<div class="lb-cal-wk" role="row">';
      h+='<button type="button" class="lb-cal-day lb-cal-c'+(j%7)+(d.getMonth()!==c.vm?' lb-cal-out':'')+'" data-d="'+_lbCalIso(d)+'" role="gridcell" tabindex="-1"><span>'+d.getDate()+'</span></button>';
      if(j%7===6) h+='</div>';
    }
    body.innerHTML=h+'</div>';
  }
  _lbCalPaint();
}
/* the picked square(s), the band between a start and an end (or the day being pointed at while the end is chosen),
   today's quieter mark, and which cell the keyboard is on */
function _lbCalPaint(){
  var c=_lbCal; if(!c) return;
  if(c.months){
    var tm=_lbCalToday();
    [].forEach.call(c.el.querySelectorAll('.lb-cal-mo'),function(b){
      var m=+b.getAttribute('data-m');
      b.classList.toggle('lb-cal-view',m===c.vm);
      b.classList.toggle('lb-cal-now',m===tm.getMonth()&&c.vy===tm.getFullYear());
      b.tabIndex=(m===c.mf)?0:-1;
      b.setAttribute('aria-label',_LB_CAL_MONTHS[m]+' '+c.vy);
    });
    return;
  }
  var tk=_lbCalKey(_lbCalToday()), fk=_lbCalKey(c.focus), ak=_lbCalKey(c.a), bk=c.pending?0:_lbCalKey(c.b);
  var pk=(c.range&&c.pending&&c.hover&&_lbCalKey(c.hover)>ak)?_lbCalKey(c.hover):0;
  var ek=c.range?(bk||pk):0;   /* the band's other end: the picked end, else the day being pointed at */
  var say='';
  [].forEach.call(c.el.querySelectorAll('.lb-cal-day'),function(b,i){
    var d=_lbCalFromIso(b.getAttribute('data-d')), k=_lbCalKey(d), col=i%7;
    var isA=!!ak&&k===ak, isB=c.range&&!!bk&&k===bk, isP=!!pk&&k===pk;
    var band=c.range&&!!ak&&ek>ak;
    b.classList.toggle('lb-cal-pick',isA||isB);
    b.classList.toggle('lb-cal-prev',isP);
    b.classList.toggle('lb-cal-in',band&&k>ak&&k<ek);
    b.classList.toggle('lb-cal-a',band&&isA&&col!==6);
    b.classList.toggle('lb-cal-b',band&&(isB||isP)&&col!==0);
    b.classList.toggle('lb-cal-now',k===tk);
    b.tabIndex=(k===fk)?0:-1;
    b.setAttribute('aria-selected',(isA||isB)?'true':'false');
    b.setAttribute('aria-label',_LB_CAL_DAYS[d.getDay()]+', '+_lbCalLong(d)+(k===tk?', today':'')+(isA?(c.range?(bk&&bk!==ak?', first show day':(bk?', the show day':', first show day, pick the last')):', picked'):'')+(isB&&bk!==ak?', last show day':''));
  });
  if(c.range&&c.a) say=c.pending?('First show day '+_lbCalLong(c.a)+'. Pick the last show day.'):('Show Dates '+_lbCalText(c.a,c.b));
  var s=c.el.querySelector('.lb-cal-say'); if(s&&s.textContent!==say) s.textContent=say;
}
function _lbCalFocusActive(){
  var c=_lbCal; if(!c) return;
  var b=c.el.querySelector(c.months?'.lb-cal-mo[tabindex="0"]':'.lb-cal-day[tabindex="0"]');
  if(b){ try{ b.focus({preventScroll:true}); }catch(e){} }
}
/* move the keyboard's day; the view follows it into another month */
function _lbCalGo(d){
  var c=_lbCal; if(!c||!d) return;
  c.focus=d; if(c.pending) c.hover=d;
  if(d.getFullYear()!==c.vy||d.getMonth()!==c.vm){ c.vy=d.getFullYear(); c.vm=d.getMonth(); _lbCalRender(); } else _lbCalPaint();
  _lbCalFocusActive();
}
function _lbCalPick(d){
  var c=_lbCal; if(!c||!d) return;
  if(!c.range){ _lbCalCommit(_lbCalIso(d)); return; }
  if(c.pending&&_lbCalKey(d)>=_lbCalKey(c.a)){ c.b=d; c.pending=false; _lbCalCommit(_lbCalText(c.a,c.b)); return; }
  c.a=d; c.b=null; c.pending=true; c.hover=null; c.focus=d;   /* a first pick, or a pick before the start: the (new) start */
  _lbCalPaint(); _lbCalFocusActive();
}
/* a pick writes the box exactly the way typing does, then the calendar closes */
function _lbCalCommit(v){
  var c=_lbCal; if(!c) return;
  var f=c.field;
  if(f.value!==v){ f.value=v; f.dispatchEvent(new Event('input',{bubbles:true})); f.dispatchEvent(new Event('change',{bubbles:true})); }
  _lbCalClose(true);
}
function _lbCalAct(b){
  var c=_lbCal; if(!c||!b) return;
  if(b.classList.contains('lb-cal-day')){ _lbCalPick(_lbCalFromIso(b.getAttribute('data-d'))); return; }
  if(b.classList.contains('lb-cal-my')){ c.months=!c.months; c.mf=c.vm; _lbCalRender(); if(c.months) _lbCalFocusActive(); else { _lbCalFocusActive(); } return; }
  if(b.classList.contains('lb-cal-nav')){
    var st=+b.getAttribute('data-step');
    if(c.months){ c.vy+=st; c.focus=_lbCalAddMonths(c.focus,12*st); }
    else { var v=new Date(c.vy,c.vm+st,1); c.vy=v.getFullYear(); c.vm=v.getMonth(); c.focus=_lbCalYmd(c.vy,c.vm,Math.min(c.focus.getDate(),new Date(c.vy,c.vm+1,0).getDate())); }
    _lbCalRender(); return;
  }
  if(b.classList.contains('lb-cal-mo')){ var m=+b.getAttribute('data-m'); c.vm=m; c.months=false; c.focus=_lbCalYmd(c.vy,m,Math.min(c.focus.getDate(),new Date(c.vy,m+1,0).getDate())); _lbCalRender(); _lbCalFocusActive(); return; }
  if(b.classList.contains('lb-cal-clear')){ _lbCalCommit(''); return; }
  if(b.classList.contains('lb-cal-today')){
    var t=_lbCalToday();
    if(!c.range){ _lbCalCommit(_lbCalIso(t)); return; }
    c.months=false; _lbCalGo(t); _lbCalRender(); _lbCalFocusActive(); return;
  }
}
function _lbCalKeys(e){
  var c=_lbCal, t=e.target, k=e.key;
  if(t&&t.classList&&t.classList.contains('lb-calbtn')&&(k==='Delete'||k==='Backspace')&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); e.stopImmediatePropagation(); return; }   /* 16kv-fix: the calendar button is a Tab stop between the Project Info boxes; Delete / Backspace there never reach the page (in Wire Advanced they removed the picked tile from the drawing). The boxes stop them the same way */
  if(!c){
    if(t&&t.classList&&t.classList.contains('lb-cal-field')&&((k==='ArrowDown'&&e.altKey)||k==='F4')&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); e.stopImmediatePropagation(); _lbCalOpen(t,null); }
    else if(t&&t.classList&&t.classList.contains('lb-cal-field')&&t.getAttribute('data-cal')==='one'&&(k===' '||k==='Spacebar')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) _lbCalOpen(t,null); }   /* 16kv-fix: Space in a Date Created box opened the browser's own grey picker; it opens this calendar, as Alt + Down and F4 do (Show Dates keeps Space for typing) */
    return;
  }
  if(!(t&&t.nodeType===1&&c.el.contains(t))){
    if(t===c.field&&((k==='ArrowDown'&&e.altKey)||k==='F4')){ e.preventDefault(); e.stopImmediatePropagation(); _lbCalClose(true); }
    if(!t||t.nodeType!==1||t===document.body||t===document.documentElement){   /* 16kv-fix: the cursor fell out of the open calendar onto the page: the calendar still owns the keys (the page behind never gets them) and the first key puts the cursor back in it */
      if(/^(Shift|Control|Alt|Meta)$/.test(k)) return;
      e.stopImmediatePropagation();
      if(k==='Escape'){ e.preventDefault(); _lbCalClose(true); return; }
      if(!e.ctrlKey&&!e.metaKey) e.preventDefault(); else if(!e.altKey&&/^[szydn]$/i.test(k)) e.preventDefault();
      _lbCalFocusActive(); return;
    }
    return;   /* Escape with the cursor elsewhere: _lbEscTop finds the calendar first */
  }
  if(e.isComposing) return;
  if(e.ctrlKey||e.metaKey){ e.stopImmediatePropagation(); if(!e.altKey&&/^[szydn]$/i.test(k)) e.preventDefault(); return; }   /* 16kv-fix: the calendar keeps its keys, Cmd / Ctrl ones too, like every window floating above Quick Setup (_dlgKeyGuard): no page shortcut runs behind it (in Wire, Cmd+Z undid the drawing behind the open calendar); the app's own letters are held back from the browser too */
  if((e.altKey&&!/^Arrow(Up|Down)$/.test(k))) return;   /* 16kv-fix: only Alt combinations (the system's) travel on. Was: browser, system and the app's Cmd shortcuts travel on (Quick Setup's own guard still stands them down) */
  e.stopImmediatePropagation();   /* every other key belongs to the calendar: no page shortcut runs behind it */
  if(k==='Escape'||(e.altKey&&/^Arrow(Up|Down)$/.test(k))){ e.preventDefault(); _lbCalClose(true); return; }
  if(k==='Tab'){
    e.preventDefault();
    var f=[].slice.call(c.el.querySelectorAll('button')).filter(function(x){ return x.tabIndex>=0&&x.getClientRects().length>0; });
    if(!f.length) return;
    var i=f.indexOf(t); i=(i<0)?0:((i+(e.shiftKey?-1:1)+f.length)%f.length);
    try{ f[i].focus({preventScroll:true}); }catch(err){}
    return;
  }
  if(k==='Enter'||k===' '||k==='Spacebar'){ e.preventDefault(); if(!e.repeat&&t.tagName==='BUTTON') _lbCalAct(t); return; }
  if(!/^(Arrow(Left|Right|Up|Down)|PageUp|PageDown|Home|End)$/.test(k)) return;
  e.preventDefault();
  if(t.classList.contains('lb-cal-day')){
    var d=c.focus;
    if(k==='ArrowLeft') d=_lbCalAdd(d,-1); else if(k==='ArrowRight') d=_lbCalAdd(d,1);
    else if(k==='ArrowUp') d=_lbCalAdd(d,-7); else if(k==='ArrowDown') d=_lbCalAdd(d,7);
    else if(k==='PageUp') d=_lbCalAddMonths(d,e.shiftKey?-12:-1); else if(k==='PageDown') d=_lbCalAddMonths(d,e.shiftKey?12:1);
    else if(k==='Home') d=_lbCalAdd(d,-d.getDay()); else if(k==='End') d=_lbCalAdd(d,6-d.getDay());
    _lbCalGo(d); return;
  }
  if(t.classList.contains('lb-cal-mo')){
    var m=c.mf;
    if(k==='ArrowLeft') m--; else if(k==='ArrowRight') m++; else if(k==='ArrowUp') m-=3; else if(k==='ArrowDown') m+=3;
    else if(k==='Home') m=0; else if(k==='End') m=11;
    else if(k==='PageUp'||k==='PageDown'){ c.vy+=(k==='PageUp'?-1:1); _lbCalRender(); _lbCalFocusActive(); return; }
    if(m<0){ m+=12; c.vy--; } else if(m>11){ m-=12; c.vy++; }
    c.mf=m; _lbCalRender(); _lbCalFocusActive();
  }
}
