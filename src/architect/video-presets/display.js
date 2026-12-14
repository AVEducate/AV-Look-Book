/* ═══ architect/video-presets/display.js ═══ Video Presets, what happens: the Display output window ═══ */
var _DISP_NOTE='Display sends the preset that is open in Advanced to a clean second window. It is for reference playback next to your switcher, it does not replace it.\n\n• H.264 and HEVC clips (MP4 / MOV) play.\n• ProRes and HAP clips show no picture in this app, only their sound plays. Export them as H.264 first.\n\nDrag the Display window onto the second monitor and double-click it for full screen (Esc leaves full screen).\nEverything is still controlled from this window.';
/* the Display button: a second press closes the output; opening shows the format note first, and the window opens from the
   confirm button's own click (a user gesture, or the browser blocks it) */
function _dispToggle(){
  if(_dispIsOpen()){ _dispClose(); return; }
  showConfirm({variant:'info',title:'Display output',message:_DISP_NOTE,confirmLabel:'Open Display',cancelLabel:'Cancel',onConfirm:_dispOpen});
}
