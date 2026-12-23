/* ═══ engine/say.js ═══ how the Engine talks to the rest of the app: it says WHAT HAPPENED, never who must do something about it ═══ */
/* architect/listens.js answers. With nobody listening (the Engine on its own, in a test) nothing happens and the answer is undefined.
   The build stops on a sentence that has no answer there, and on an answer no one asks for. */
function lbSay(what){ return (typeof _lbHears==='function')?_lbHears.apply(null,arguments):undefined; }
