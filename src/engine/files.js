/* ═══ engine/files.js ═══ open, save, autosave, drafts, the desktop app's file link, example shows, new show, conversions of older files on opening ═══ */
/* ══ end 16lc-vpcards-fix block ══ */
/* ══ 16lc-vpcards-fix3 block (r16lm SPEC section G, Omar 2026-10-07 ~20:00: "the number change should not rearrange anything, if that will
   be any issue then it should be skipped complete for now"). The automatically made B partner (PBP B / GFX B, 16jh) and the S numbers.
   Desktop only (_lbcOn): the phone is frozen and keeps its ways.
   G1 an older show (saved before 16lc-vpcards-fix: no ioNums) opens with the numbers the previous build showed: that build numbered the
      order its I/O Patch DREW, and the draw first made the auto B (right under its A, _srcNameOrderRaw) and filed every show source the
      library lacked after the library's own names (_sysSyncAllSourcesToCustomLibrary). Both are taken into account as the show opens: the
      B is made (_lbnOldShowDraw), the filing is counted, not written (_lbnOldOrder); _lbnOpen writes the numbers in that order, part of
      opening (no Undo step, no Save light).
   G2 a B made during the session takes the first free S number after its A; every other number is kept as it stands, so nothing moves
      (a file added in the session, numbered after the sources and not yet kept, included) (_lbnAutoB).
   G3 nothing that pairs an A with its B reads where the B sits in the number order: the I/O Patch's Advanced pages put the B row under
      its A by name (_ioAdvEnsureAutoPairs, _ioBkAutoPair), P/B, "Backup of", the Backup window and Wire Advanced's tile built from a page
      read the page rows / the names; so they keep working when the B is not right under its A. ══ */
var _lbnOpening=false;

// cv-w and cv-h are a read-out (16kt-canvas-draft): syncCanvasSize fills them on every draw
// ── Save / Load ──────────────────────────────────────────────────────────


// ══════════════════════════════════════════════════════════════════════
// SAVE / LOAD / EXPORT
// Project save/load (.avlb), CSV export, PDF look book export.
// ══════════════════════════════════════════════════════════════════════


// ── 16jc (Omar): example shows. Bundled so they open offline from Quick Start; the same three files are the training
// packets on the site (site/packets). Opening one is like loading a file with no path: explore it, then Save As to keep it.
const _LB_EXAMPLES=[{"id":"general-session","name":"General Session","blurb":"Three LED walls. Walk-in, keynote with a hot-backup laptop, panel, playback. One DSM, one AUX.","state":{"version":3,"dsmLabel":"AUX","showName":"General Session","showDate":"","showVenue":"Grand Ballroom","showMeta":{"client":"Example Corp","jobNo":"EX-1001","designer":"AV Educate","drawnBy":"AVE","projectVer":"V1","logo":"","dates":"OCTOBER 14, 2026"},"canvasW":"5760","canvasH":"1080","screens":[{"id":"x9j0fy","name":"LEFT LED","w":1920,"h":1080,"color":"#1a1a1a","connectorType":"12G-SDI","deviceType":"LED","notes":"2.6 mm, stage left"},{"id":"x9s9nr","name":"CENTER LED","w":1920,"h":1080,"color":"#1a1a1a","connectorType":"12G-SDI","deviceType":"LED","notes":"2.6 mm, center"},{"id":"xpqn9w","name":"RIGHT LED","w":1920,"h":1080,"color":"#1a1a1a","connectorType":"12G-SDI","deviceType":"LED","notes":"2.6 mm, stage right"}],"presets":[{"id":"xtwm1j","code":"P01","name":"WALK-IN","layers":{"x9j0fy":{},"x9s9nr":{},"xpqn9w":{}},"active":{},"positions":{"x9j0fy":{"x":0,"y":0},"x9s9nr":{"x":1920,"y":0},"xpqn9w":{"x":3840,"y":0}},"dsmOn":{"xv5pno":true,"xyw476":true},"notes":"Doors open. Logo on all walls, house music.","bgNames":{"x9j0fy":"LOGO","x9s9nr":"LOGO","xpqn9w":"LOGO"},"colors":{"x9j0fy":"#ff4d5a","x9s9nr":"#ff4d5a","xpqn9w":"#ff4d5a"},"bgs":{},"dsmContent":{"xv5pno":"CLOCK","xyw476":"PGM"},"layerSizes":{}},{"id":"xe6scx","code":"P02","name":"WELCOME","layers":{"x9j0fy":{"1":"CAM 1"},"x9s9nr":{"1":"LOWER 3RD"},"xpqn9w":{"1":"CAM 1"}},"active":{},"positions":{"x9j0fy":{"x":0,"y":0},"x9s9nr":{"x":1920,"y":0},"xpqn9w":{"x":3840,"y":0}},"dsmOn":{"xv5pno":true,"xyw476":true},"notes":"Emcee at podium. IMAG on the sides, logo and name key on center.","bgNames":{"x9s9nr":"LOGO"},"colors":{"x9s9nr":"#ff4d5a"},"bgs":{},"layerSizes":{"x9s9nr":{"1":{"wf":1,"hf":0.22,"xf":0,"yf":0.78}},"x9j0fy":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xpqn9w":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}},"dsmContent":{"xv5pno":"PROMPTER","xyw476":"PGM"}},{"id":"x8vrsj","code":"P03","name":"KEYNOTE","layers":{"x9j0fy":{"1":"CAM 1"},"x9s9nr":{"1":"PPT A"},"xpqn9w":{"1":"CAM 1"}},"active":{},"positions":{"x9j0fy":{"x":0,"y":0},"x9s9nr":{"x":1920,"y":0},"xpqn9w":{"x":3840,"y":0}},"dsmOn":{"xv5pno":true,"xyw476":true},"notes":"Slides center, IMAG sides. PPT B is the hot backup for PPT A.","bgNames":{},"colors":{},"bgs":{},"dsmContent":{"xv5pno":"NOTES","xyw476":"PGM"},"layerSizes":{"x9j0fy":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9s9nr":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xpqn9w":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}}},{"id":"xe39fd","code":"P04","name":"PANEL","layers":{"x9j0fy":{"1":"CAM 2"},"x9s9nr":{"1":"PPT A"},"xpqn9w":{"1":"CAM 1"}},"active":{},"positions":{"x9j0fy":{"x":0,"y":0},"x9s9nr":{"x":1920,"y":0},"xpqn9w":{"x":3840,"y":0}},"dsmOn":{"xv5pno":true,"xyw476":true},"notes":"Four chairs. Wide two-shot house left, tight house right.","bgNames":{},"colors":{},"bgs":{},"dsmContent":{"xv5pno":"CLOCK","xyw476":"PGM"},"layerSizes":{"x9j0fy":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9s9nr":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xpqn9w":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}}},{"id":"xtf78t","code":"P05","name":"VIDEO","layers":{"x9j0fy":{},"x9s9nr":{},"xpqn9w":{}},"active":{},"positions":{"x9j0fy":{"x":0,"y":0},"x9s9nr":{"x":1920,"y":0},"xpqn9w":{"x":3840,"y":0}},"dsmOn":{"xv5pno":true,"xyw476":true},"notes":"Full-bleed playback on all three walls. Audio from playback.","bgNames":{"x9j0fy":"PLAYBACK","x9s9nr":"PLAYBACK","xpqn9w":"PLAYBACK"},"colors":{"x9j0fy":"#1d6244","x9s9nr":"#1d6244","xpqn9w":"#1d6244"},"bgs":{},"dsmContent":{"xv5pno":"CLOCK","xyw476":"PGM"},"layerSizes":{}}],"customLibrary":[{"l":"PPT A","c":"#3b82f6"},{"l":"PPT B","c":"#2563eb"},{"l":"CAM 1","c":"#e05a4f"},{"l":"CAM 2","c":"#b03a30"}],"customTypes":{"machines":[],"devices":[]},"dsms":[{"id":"xv5pno","name":"DSM 1","w":1920,"h":1080,"connectorType":"HDMI 2.0","deviceType":"Monitor","notes":"Downstage confidence monitor"},{"id":"xyw476","name":"AUX 1","w":1920,"h":1080,"connectorType":"12G-SDI","deviceType":"Stream","notes":"Program feed to record / stream"}],"multiviewers":[{"id":"xt28yx","name":"MV 1","connectorType":"MV","resolution":"1920x1080","deviceType":"Monitor","notes":"Operator monitor","mvPic":3}],"sources":[{"name":"PPT A","type":"PC","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Presenter laptop A"},{"name":"PPT B","type":"PC","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Presenter laptop B, backup of PPT A"},{"name":"CAM 1","type":"Camera","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Center camera, IMAG"},{"name":"CAM 2","type":"Camera","connectorType":"12G-SDI","resolution":"1920x1080","notes":"House left camera"},{"name":"PLAYBACK","type":"Media Server","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Walk-in loop and videos"},{"name":"LOGO","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Event logo, still"},{"name":"PROMPTER","type":"Teleprompter","connectorType":"3G-SDI","resolution":"1920x1080","notes":"Prompter feed for DSM"},{"name":"LOWER 3RD","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Name keys"}],"ioDests":[],"wireLayout":{},"wireThumbnails":{},"wireSettings":{"wireView":"simple","wireStyle":"curved","panes":{"src":true,"dst":true,"aux":true}},"wireAdvanced":{"sources":[],"dests":[],"dsms":[],"wires":[],"routers":[],"customSources":[],"customDests":[],"customDsms":[]},"ioAdvanced":{"view":"simple","page":0,"pages":[{"id":"p1","uid":"xe4ugo","name":"Page 1","sources":[{"id":"iamu4kif6d7vdm","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kif6dxyex","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p2","uid":"xidrca","name":"Page 2","sources":[{"id":"iamu4kif6dgywh","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kif6d3urm","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p3","uid":"x7rm37","name":"Page 3","sources":[{"id":"iamu4kif6d2jab","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kif6dfqdz","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]}]}}},{"id":"awards-night","name":"Awards Night","blurb":"A 32:9 wall between two projection screens. Nominee reels, winner cards with a camera PIP, speeches.","state":{"version":3,"dsmLabel":"AUX","showName":"Awards Night","showDate":"","showVenue":"Main Hall","showMeta":{"client":"Example Corp","jobNo":"EX-1002","designer":"AV Educate","drawnBy":"AVE","projectVer":"V1","logo":"","dates":"NOVEMBER 6, 2026"},"canvasW":"7680","canvasH":"1200","screens":[{"id":"xt1n40","name":"SIDE L PROJ","w":1920,"h":1200,"color":"#1a1a1a","connectorType":"HDMI 2.0","deviceType":"Projection","notes":"20K laser, 16:10"},{"id":"xp292f","name":"STAGE LED","w":3840,"h":1080,"color":"#1a1a1a","connectorType":"12G-SDI","deviceType":"LED","notes":"Two 12G feeds, 32:9 wall"},{"id":"x9fkjf","name":"SIDE R PROJ","w":1920,"h":1200,"color":"#1a1a1a","connectorType":"HDMI 2.0","deviceType":"Projection","notes":"20K laser, 16:10"}],"presets":[{"id":"xkxyl8","code":"P01","name":"WALK-IN","layers":{"xt1n40":{},"xp292f":{},"x9fkjf":{}},"active":{},"positions":{"xt1n40":{"x":0,"y":0},"xp292f":{"x":1920,"y":60},"x9fkjf":{"x":5760,"y":0}},"dsmOn":{"xoc8mj":true,"xrviwz":true},"notes":"Sponsor loop everywhere while guests are seated.","bgNames":{"xt1n40":"SPONSOR LOOP","xp292f":"SPONSOR LOOP","x9fkjf":"SPONSOR LOOP"},"colors":{"xt1n40":"#22c55e","xp292f":"#22c55e","x9fkjf":"#22c55e"},"bgs":{},"dsmContent":{"xoc8mj":"CLOCK","xrviwz":"PGM"},"layerSizes":{}},{"id":"xdsjoo","code":"P02","name":"HOST","layers":{"xt1n40":{"1":"CAM 1"},"xp292f":{"1":"LOWER 3RD"},"x9fkjf":{"1":"CAM 1"}},"active":{},"positions":{"xt1n40":{"x":0,"y":0},"xp292f":{"x":1920,"y":60},"x9fkjf":{"x":5760,"y":0}},"dsmOn":{"xoc8mj":true,"xrviwz":true},"notes":"Host at center. Logo on the wall with a name key, IMAG on the sides.","bgNames":{"xp292f":"LOGO"},"colors":{"xp292f":"#ff4d5a"},"bgs":{},"layerSizes":{"xp292f":{"1":{"wf":0.5,"hf":0.22,"xf":0.25,"yf":0.78}},"xt1n40":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9fkjf":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}},"dsmContent":{"xoc8mj":"PROMPTER","xrviwz":"PGM"}},{"id":"x0tzzi","code":"P03","name":"NOMINEES","layers":{"xt1n40":{"1":"CAM 2"},"xp292f":{},"x9fkjf":{"1":"CAM 2"}},"active":{},"positions":{"xt1n40":{"x":0,"y":0},"xp292f":{"x":1920,"y":60},"x9fkjf":{"x":5760,"y":0}},"dsmOn":{"xoc8mj":true,"xrviwz":true},"notes":"Category reel on the wall. Reaction camera on the sides.","bgNames":{"xp292f":"NOMINEE REEL"},"colors":{"xp292f":"#8b5cf6"},"bgs":{},"dsmContent":{"xoc8mj":"CLOCK","xrviwz":"PGM"},"layerSizes":{"xt1n40":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9fkjf":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}}},{"id":"xc6x3z","code":"P04","name":"WINNER","layers":{"xt1n40":{"1":"CAM 1"},"xp292f":{"1":"CAM 1"},"x9fkjf":{"1":"CAM 1"}},"active":{},"positions":{"xt1n40":{"x":0,"y":0},"xp292f":{"x":1920,"y":60},"x9fkjf":{"x":5760,"y":0}},"dsmOn":{"xoc8mj":true,"xrviwz":true},"notes":"Winner card full on the wall with a camera PIP top right. Sides on the walk-up camera.","bgNames":{"xp292f":"WINNER GFX"},"colors":{"xp292f":"#f0c060"},"bgs":{},"layerSizes":{"xp292f":{"1":{"wf":0.3,"hf":0.5,"xf":0.66,"yf":0.08}},"xt1n40":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9fkjf":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}},"dsmContent":{"xoc8mj":"CLOCK","xrviwz":"PGM"}},{"id":"xlthf3","code":"P05","name":"SPEECH","layers":{"xt1n40":{"1":"CAM 1"},"xp292f":{"1":"CAM 1"},"x9fkjf":{"1":"CAM 1"}},"active":{},"positions":{"xt1n40":{"x":0,"y":0},"xp292f":{"x":1920,"y":60},"x9fkjf":{"x":5760,"y":0}},"dsmOn":{"xoc8mj":true,"xrviwz":true},"notes":"Acceptance speech. Camera everywhere, name key on the wall.","bgNames":{},"colors":{},"bgs":{},"dsmContent":{"xoc8mj":"TIMER","xrviwz":"PGM"},"layerSizes":{"xt1n40":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xp292f":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"x9fkjf":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}}}],"customLibrary":[{"l":"NOMINEE REEL","c":"#8b5cf6"},{"l":"WINNER GFX","c":"#f0c060"},{"l":"SPONSOR LOOP","c":"#22c55e"},{"l":"CAM 1","c":"#e05a4f"},{"l":"CAM 2","c":"#b03a30"}],"customTypes":{"machines":[],"devices":[]},"dsms":[{"id":"xoc8mj","name":"DSM 1","w":1920,"h":1080,"connectorType":"HDMI 2.0","deviceType":"Monitor","notes":"Presenter confidence"},{"id":"xrviwz","name":"AUX 1","w":1920,"h":1080,"connectorType":"12G-SDI","deviceType":"Stream","notes":"Clean feed to stream encoder"}],"multiviewers":[{"id":"xaaq2i","name":"MV 1","connectorType":"MV","resolution":"1920x1080","deviceType":"Monitor","notes":"Operator monitor","mvPic":1}],"sources":[{"name":"NOMINEE REEL","type":"Media Server","connectorType":"12G-SDI","resolution":"3840x1080","notes":"Category reels, wall aspect"},{"name":"WINNER GFX","type":"Media Server","connectorType":"12G-SDI","resolution":"3840x1080","notes":"Winner card per category"},{"name":"SPONSOR LOOP","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Sponsor loop, silent"},{"name":"CAM 1","type":"Camera","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Center camera"},{"name":"CAM 2","type":"Camera","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Audience reaction"},{"name":"LOGO","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Show logo"},{"name":"LOWER 3RD","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Name keys"}],"ioDests":[],"wireLayout":{},"wireThumbnails":{},"wireSettings":{"wireView":"simple","wireStyle":"curved","panes":{"src":true,"dst":true,"aux":true}},"wireAdvanced":{"sources":[],"dests":[],"dsms":[],"wires":[],"routers":[],"customSources":[],"customDests":[],"customDsms":[]},"ioAdvanced":{"view":"simple","page":0,"pages":[{"id":"p1","uid":"xx4geh","name":"Page 1","sources":[{"id":"iamu4kifj9c02x","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifj9527j","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p2","uid":"xpktkw","name":"Page 2","sources":[{"id":"iamu4kifj9s574","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifj9y43j","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p3","uid":"x2kz2q","name":"Page 3","sources":[{"id":"iamu4kifj9fp0s","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifj9lgh2","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]}]}}},{"id":"town-hall","name":"Town Hall","blurb":"Hybrid all-hands. Slides with a CEO PIP, a Teams guest, audience Q&A, a recap video, stream out.","state":{"version":3,"dsmLabel":"AUX","showName":"Town Hall","showDate":"","showVenue":"HQ Auditorium","showMeta":{"client":"Example Corp","jobNo":"EX-1003","designer":"AV Educate","drawnBy":"AVE","projectVer":"V1","logo":"","dates":"OCTOBER 2, 2026"},"canvasW":"3840","canvasH":"1080","screens":[{"id":"x2jidq","name":"MAIN LED","w":1920,"h":1080,"color":"#1a1a1a","connectorType":"12G-SDI","deviceType":"LED","notes":"Auditorium wall"},{"id":"xl3rba","name":"OVERFLOW","w":1920,"h":1080,"color":"#1a1a1a","connectorType":"HDMI 2.0","deviceType":"Monitor","notes":"Lobby overflow displays, mirrors main"}],"presets":[{"id":"xdruuy","code":"P01","name":"WALK-IN","layers":{"x2jidq":{},"xl3rba":{}},"active":{},"positions":{"x2jidq":{"x":0,"y":0},"xl3rba":{"x":1920,"y":0}},"dsmOn":{"xi6ipp":true,"x9tvlp":true},"notes":"Logo on the wall and overflow.","bgNames":{"x2jidq":"LOGO","xl3rba":"LOGO"},"colors":{"x2jidq":"#ff4d5a","xl3rba":"#ff4d5a"},"bgs":{},"dsmContent":{"xi6ipp":"CLOCK","x9tvlp":"PGM"},"layerSizes":{}},{"id":"xx80ap","code":"P02","name":"CEO ADDRESS","layers":{"x2jidq":{"1":"CAM 1"},"xl3rba":{"1":"CAM 1"}},"active":{},"positions":{"x2jidq":{"x":0,"y":0},"xl3rba":{"x":1920,"y":0}},"dsmOn":{"xi6ipp":true,"x9tvlp":true},"notes":"Slides full with the CEO in a PIP bottom right. Overflow mirrors main.","bgNames":{"x2jidq":"CEO PPT","xl3rba":"CEO PPT"},"colors":{"x2jidq":"#3b82f6","xl3rba":"#3b82f6"},"bgs":{},"layerSizes":{"x2jidq":{"1":{"wf":0.3,"hf":0.3,"xf":0.68,"yf":0.66}},"xl3rba":{"1":{"wf":0.3,"hf":0.3,"xf":0.68,"yf":0.66}}},"dsmContent":{"xi6ipp":"PROMPTER","x9tvlp":"PGM"}},{"id":"xt8jqa","code":"P03","name":"REMOTE GUEST","layers":{"x2jidq":{"1":"TEAMS","2":"LOWER 3RD"},"xl3rba":{"1":"TEAMS"}},"active":{},"positions":{"x2jidq":{"x":0,"y":0},"xl3rba":{"x":1920,"y":0}},"dsmOn":{"xi6ipp":true,"x9tvlp":true},"notes":"Teams full with a name key.","bgNames":{},"colors":{},"bgs":{},"layerSizes":{"x2jidq":{"2":{"wf":1,"hf":0.22,"xf":0,"yf":0.78},"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xl3rba":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}},"dsmContent":{"xi6ipp":"NOTES","x9tvlp":"PGM"}},{"id":"x00lrf","code":"P04","name":"Q&A","layers":{"x2jidq":{"1":"HANDYCAM"},"xl3rba":{"1":"HANDYCAM"}},"active":{},"positions":{"x2jidq":{"x":0,"y":0},"xl3rba":{"x":1920,"y":0}},"dsmOn":{"xi6ipp":true,"x9tvlp":true},"notes":"Audience camera full.","bgNames":{},"colors":{},"bgs":{},"dsmContent":{"xi6ipp":"CLOCK","x9tvlp":"PGM"},"layerSizes":{"x2jidq":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}},"xl3rba":{"1":{"wf":1,"hf":1,"xf":0,"yf":0}}}},{"id":"xgdgl4","code":"P05","name":"VIDEO","layers":{"x2jidq":{},"xl3rba":{}},"active":{},"positions":{"x2jidq":{"x":0,"y":0},"xl3rba":{"x":1920,"y":0}},"dsmOn":{"xi6ipp":true,"x9tvlp":true},"notes":"Recap video, full bleed.","bgNames":{"x2jidq":"PLAYBACK","xl3rba":"PLAYBACK"},"colors":{"x2jidq":"#1d6244","xl3rba":"#1d6244"},"bgs":{},"dsmContent":{"xi6ipp":"CLOCK","x9tvlp":"PGM"},"layerSizes":{}}],"customLibrary":[{"l":"CEO PPT","c":"#3b82f6"},{"l":"CAM 1","c":"#e05a4f"}],"customTypes":{"machines":[],"devices":[]},"dsms":[{"id":"xi6ipp","name":"DSM 1","w":1920,"h":1080,"connectorType":"HDMI 2.0","deviceType":"Monitor","notes":"CEO confidence monitor"},{"id":"x9tvlp","name":"AUX 1","w":1920,"h":1080,"connectorType":"12G-SDI","deviceType":"Stream","notes":"Program to the hybrid stream"}],"multiviewers":[{"id":"x2njuy","name":"MV 1","connectorType":"MV","resolution":"1920x1080","deviceType":"Monitor","notes":"Operator monitor","mvPic":3}],"sources":[{"name":"CEO PPT","type":"PC","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Exec laptop"},{"name":"CAM 1","type":"Camera","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Podium camera"},{"name":"HANDYCAM","type":"Camera","connectorType":"3G-SDI","resolution":"1920x1080","notes":"Audience Q&A camera"},{"name":"TEAMS","type":"PC","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Remote guests via Teams"},{"name":"PROMPTER","type":"Teleprompter","connectorType":"3G-SDI","resolution":"1920x1080","notes":"Prompter feed"},{"name":"LOGO","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Company logo"},{"name":"PLAYBACK","type":"Media Server","connectorType":"12G-SDI","resolution":"1920x1080","notes":"Quarter recap video"},{"name":"LOWER 3RD","type":"Media Server","connectorType":"HDMI 2.0","resolution":"1920x1080","notes":"Name keys"}],"ioDests":[],"wireLayout":{},"wireThumbnails":{},"wireSettings":{"wireView":"simple","wireStyle":"curved","panes":{"src":true,"dst":true,"aux":true}},"wireAdvanced":{"sources":[],"dests":[],"dsms":[],"wires":[],"routers":[],"customSources":[],"customDests":[],"customDsms":[]},"ioAdvanced":{"view":"simple","page":0,"pages":[{"id":"p1","uid":"xmz5g6","name":"Page 1","sources":[{"id":"iamu4kifw5mdu4","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifw5lge1","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p2","uid":"xhzxog","name":"Page 2","sources":[{"id":"iamu4kifw5y4h7","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifw5lyu7","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]},{"id":"p3","uid":"xlfyxc","name":"Page 3","sources":[{"id":"iamu4kifw5c64p","name":"","connectorType":"","customType":"","resolution":"","notes":"","type":""}],"dests":[{"id":"iamu4kifw5h5lp","name":"","connectorType":"","customType":"","resolution":"","notes":"","deviceType":""}],"mvs":[]}]}}}];

// File System Access API integration: lets Save silently overwrite the
// previously-saved file instead of creating a new download every click.
// Supported in Chromium browsers (Chrome, Edge, Brave, Arc, Opera).
// Falls back to the classic anchor-tag download in Firefox/Safari.
// The handle is stored only in memory — a page reload loses it, so the
// next Save after refresh will prompt for a location once again.
let _fileHandle = null;

// ── Auto-save to localStorage ─────────────────────────────────────────────────
// ── Desktop shell (Electron) integration ─────────────────────────────────
// window.lookbookNative.project exists only inside the AV Look Book desktop
// app. There a project is a real file: the Welcome window hands this window a
// file to open (or "new"), Save / Save As use native dialogs, and autosave
// writes straight into the .avlb instead of a localStorage draft. Everything
// below is a no-op in a browser (_lbNative() is null).
let _desktopPath=null, _desktopLastSave=0;

// ── Auto-save to localStorage (browser) ──────────────────────────────────
const _AUTO_SAVE_KEY='avlb_autosave';
let _autoSaveTimer=null;

/* 16kt-canvas-draft-fix (defect 1): a restored draft opens clean (decision 23) but it is not a file. While it has not been saved,
   Open, the picker, New, Cmd / Ctrl + N and an example show ask before replacing it, with true wording. Set in restoreAutoSave's
   onConfirm; cleared by a successful save (_lbSaveEnd ok: every browser and desktop write path ends there), by New and by Load. */
var _lbFromDraft=false;
/* (D7, Omar: "Older shows: clean up names on open") a show whose presets gave a destination or an AUX / DSM a name of their own opens with ONE
   name for it in every preset: its main name. Part of opening (before the clean baseline, before the Undo history starts): no Undo step, no
   Save light. ORGILL P07's 'dsm3' is AUX3 again. */
function _lbfOneName(){
  (Array.isArray(presets)?presets:[]).forEach(function(p){
    if(!p) return;
    ['screenName','dsmName'].forEach(function(k){ const m=p[k]; if(m&&typeof m==='object') Object.keys(m).forEach(function(id){ delete m[id]; }); });
  });
}
/* OPENING (a file, an example, the browser draft): had = the file carried ioNums (this build). Part of opening: before the clean baseline */
function _lbnOpen(had){
  if(_lbnOff()){ ioNums=_lbnNorm(null); _lbnFileColsOpen(); return; }   /* 16lc-vpcards-fix4 (H1): no number written (F3 / G1 off) and no B made here (the I/O Patch draw makes it, as in the v0.8.2 candidate); a file's own colour as before */
  ioNums=_lbnNorm(ioNums);
  if(!had) _lbnOldShowDraw();   /* 16lc-vpcards-fix3 (G1): an older show's auto B (16jh) is made now, right under its A, as the previous build's I/O Patch draw made it */
  const raw=_srcNameOrderRaw(), live=new Set(raw), P=ioNums.src;
  Object.keys(P).forEach(function(nm){ if(!live.has(nm)) delete P[nm]; });
  ['dst','aux'].forEach(function(k){ const ids=new Set(_lbnOutList(k).map(function(o){ return o.id; })); Object.keys(ioNums[k]).forEach(function(id){ if(!ids.has(id)) delete ioNums[k][id]; }); });
  if(!had){ const used=new Set(Object.keys(P).map(function(nm){ return P[nm]; })); let i=0; _lbnOldOrder(raw).forEach(function(nm){ if(P[nm]) return; i++; while(used.has(i)) i++; P[nm]=i; used.add(i); }); }   /* the build that saved it numbered them in this order. 16lc-vpcards-fix3 (G1): the order its I/O Patch showed them in (_lbnOldOrder) */
  else _lbnSrcMap(raw).forEach(function(v,nm){ if(!P[nm]) P[nm]=v; });
  _lbnFileColsOpen();
}
function _lbnFileColsOpen(){
  (Array.isArray(customLibrary)?customLibrary:[]).forEach(function(c){
    if(!c||!c.kind||!c.l||c.wireColor) return;
    const e=(Array.isArray(sources)?sources:[]).find(function(s){ return s&&s.name===c.l; });
    c.wireColor=(e&&e.wireColor)?e.wireColor:_lbfFreeCable();
  });
}
/* the I/O Patch draw's auto B, made as part of opening an older show: not numbered here (_lbnOpen numbers it in its place), no autosave asked */
function _lbnOldShowDraw(){
  _lbnOpening=true;
  try{ if(typeof _sysEnsureAutoPairs==='function') _sysEnsureAutoPairs(); }catch(e){}
  finally{ _lbnOpening=false; }
}
/* the order the previous build's I/O Patch showed an older show's sources in: the order first seen, with every show source the library lacks
   (not an I/O-only one, not a built-in name) read as filed after the library's own names, the way that draw filed it; nothing is written */
function _lbnOldOrder(raw){
  try{
    const lib=(typeof customLibrary!=='undefined'&&Array.isArray(customLibrary))?customLibrary:null, src=(typeof sources!=='undefined'&&Array.isArray(sources))?sources:[];
    if(!lib) return raw;
    const add=[];
    src.forEach(function(s){
      if(!s||!s.name||s.ioOnly) return;
      if(typeof CONTENT!=='undefined'&&CONTENT.find&&CONTENT.find(function(c){ return c.l===s.name; })) return;
      if(lib.find(function(c){ return c&&c.l===s.name; })||add.indexOf(s.name)>=0) return;
      add.push(s.name);
    });
    if(!add.length) return raw;
    let o=null;
    try{ customLibrary=lib.concat(add.map(function(n){ return {l:n}; })); o=_srcNameOrderRaw(); } finally{ customLibrary=lib; }
    const a=new Set(raw);
    return (Array.isArray(o)&&o.length===raw.length&&o.every(function(n){ return a.has(n); }))?o:raw;   /* the same names, in that order */
  }catch(e){ return raw; }
}
/* fix-1: two parked custom cards are the SAME card only when every stored field matches — resolution, w / h,
   connectorType, wireColor, and anything a later build adds. Anything else is a card the user made on another page and
   it has to survive the merge, so it is kept and numbered instead. Losing it would be silent data loss. */
function _wireAdvSameCustomCard(a, b){
  if(!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = {};
  Object.keys(a).forEach(function(k){ keys[k] = 1; });
  Object.keys(b).forEach(function(k){ keys[k] = 1; });
  const blank = function(v){ return v === undefined || v === null || v === ''; };
  return Object.keys(keys).every(function(k){
    if(k === 'id') return true;   /* the id is the card's name tag, not something the user typed */
    const x = a[k], y = b[k];
    if(x === y || (blank(x) && blank(y))) return true;
    if(x && y && typeof x === 'object' && typeof y === 'object') return JSON.stringify(x) === JSON.stringify(y);
    return false;
  });
}
/* fix-1: fold ONE page's parked custom list into the show's library. `tiles` is that page's own tile data (null for the
   OPEN page, whose tiles are the live arrays and already point at the live cards). A card the library already holds in
   full is dropped and that page's tiles are pointed at the one that stays; a card that only shares its NAME is kept,
   numbered the way a duplicate custom SOURCE name is (16en, _wireAdvUniqueCustomName), and that page's tiles are moved
   onto the number. A page copied by an older build carried the card's id as well, so a clashing id is re-issued. */
function _wireAdvFoldCustomList(ck, arr, tiles, showNames){   /* 16kt-wire2: showNames = the sources of the show being loaded */
  if(!Array.isArray(arr) || !arr.length) return;
  const lib = wireAdvanced[ck];
  if(!Array.isArray(lib) || arr === lib) return;
  const kind = (ck === 'customDests') ? 'dst' : (ck === 'customDsms') ? 'dsm' : 'src';
  const tk = (kind === 'dst') ? 'dests' : (kind === 'dsm') ? 'dsms' : 'sources';
  arr.forEach(function(c){
    if(!c || typeof c !== 'object' || lib.indexOf(c) >= 0) return;
    const nm = String(c.name || ''), oid = c.id;
    const twin = lib.find(function(x){ return x && String(x.name || '') === nm && _wireAdvSameCustomCard(x, c); });
    let refTo = twin ? twin.id : oid;
    if(!twin){
      const clash = lib.some(function(x){ return x && String(x.name || '') === nm; });
      const nn = (nm && clash) ? _wireAdvUniqueCustomName(nm, null, kind) : nm;
      if(nn !== nm && kind === 'src' && tiles && !(_wireAdvShowNames(showNames).indexOf(nm) >= 0)){   /* 16kt-wire2: the names of the show being LOADED, never the one being replaced */
        (tiles.sources || []).forEach(function(s){ if(s && s.name === nm) s.name = nn; });   /* a show source owns that name: those tiles are not this card's */
      }
      c.name = nn;
      if(lib.some(function(x){ return x && x.id === oid; })) c.id = _wireAdvNewId(kind === 'src' ? 'cs' : (kind === 'dst' ? 'cd' : 'cm'));
      refTo = c.id;
      lib.push(c);
    }
    if(kind !== 'src' && tiles && refTo !== oid) (tiles[tk] || []).forEach(function(t){ if(t && t.refId === oid) t.refId = refTo; });
  });
}
function _wireAdvShowNames(list){   /* 16kt-wire2: the source names of the show being loaded, else the show in place */
  if(Array.isArray(list)) return list.map(function(s){ return (s&&s.name)||''; }).filter(Boolean);
  return (typeof _wireBuildAllSourceNames === 'function') ? _wireBuildAllSourceNames() : [];
}
/* A show saved by an older build kept customSources / customDests / customDsms on EVERY page. Fold them into the one
   library the first time such a show is seen: two pages holding the SAME card become one entry and the tiles of the
   entry that goes are pointed at the one that stays, while two cards that share only a NAME are both kept and the
   second is numbered, with each page's tiles on the card it was made from (fix-1: nothing the user made is lost).
   Repairing an old file is not a user edit — it runs through
   _lbNotAChange (CLAUDE.md "Looking is not a change") and records no undo step. It is written with the next save. */
function _wireAdvMergeCustomLibrary(showNames){   /* 16kt-wire2 */
  const wa = wireAdvanced;
  if(!wa || typeof wa !== 'object') return false;
  const pd = (wa._pageData && typeof wa._pageData === 'object') ? wa._pageData : null;
  if(!pd) return false;
  const KEYS = ['customSources', 'customDests', 'customDsms'];
  const act = wa._activePageId, ks = Object.keys(pd), ord = (wa._pages || []).map(function(p){ return (p && p.id) || ''; });
  /* fix-6: the OPEN page's parked entry is folded and cleaned too. Order: the open page first (its cards are the live
     library already), then the pages as their tabs read, so the page a card was made on keeps the plain name and a
     later page's copy of it takes the number — not whichever key the file happens to list first. */
  const rank = function(k){ const i = ord.indexOf(k); return (k === act) ? -1 : (i >= 0 ? i : ord.length + ks.indexOf(k)); };
  const pages = ks.slice().sort(function(a, b){ return rank(a) - rank(b); });
  let found = false;
  pages.forEach(function(pk){ const d = pd[pk]; if(d && typeof d === 'object') KEYS.forEach(function(ck){ if(ck in d) found = true; }); });
  if(!found) return false;
  _lbNotAChange(function(){
    KEYS.forEach(function(ck){
      if(!Array.isArray(wa[ck])) wa[ck] = [];
      pages.forEach(function(pk){
        const d = pd[pk];
        if(!d || typeof d !== 'object' || d === wa) return;   /* never delete the LIVE arrays: a parked entry is always its own object */
        _wireAdvFoldCustomList(ck, d[ck], (pk === act) ? null : d, showNames);   /* fix-1: fold, or keep and number — with that page's tiles */
        delete d[ck];
      });
    });
  });
  return true;
}
/* 2026-09-20: the "example is open" message is built from the show that was opened (Town Hall has two destinations, not
   three), and the phone build has no Save As, so on the phone it points at Send on the Show card instead. */
function _lbExampleOpenMsg(ex){
  const st=(ex&&ex.state)||{};
  const words=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
  const cnt=function(n,one,many){ return ((n>=0&&n<words.length)?words[n]:String(n))+' '+(n===1?one:many); };
  const nd=Array.isArray(st.screens)?st.screens.length:0;
  const np=Array.isArray(st.presets)?st.presets.length:0;
  return 'This is an example show: '+cnt(nd,'destination','destinations')+', '+cnt(np,'preset','presets')+', the I/O and the wiring all filled in. '
    +'Look around, then Save As to make it your own.';
}
function lbOpenExample(id){
  const ex=_LB_EXAMPLES.find(function(x){ return x.id===id; }); if(!ex) return;
  const go=function(){ if(typeof closeQS==='function') closeQS(); _fileHandle=null; if(typeof _desktopPath!=='undefined') _desktopPath=null; _applyProjectText(JSON.stringify(ex.state)); if(typeof showAlert==='function') showAlert({variant:'info',title:ex.name+' is open',message:_lbExampleOpenMsg(ex)}); };
  try{ _recomputeDirty(); }catch(e){}
  if((_isDirty||_lbFromDraft)&&typeof showConfirm==='function'){ showConfirm({variant:'warning',title:_lbFromDraft?'Restored draft':'Unsaved changes',message:_lbFromDraft?_lbDraftAsk('Open the example'):'You have unsaved changes.\nOpen the example and discard them?',confirmLabel:'Open example',onConfirm:go}); return; }   /* 16kt-canvas-draft-fix: a restored, never-saved draft asks too */
  go();
}
function getProjectState(){
  return {
    version:3,
    dsmLabel:_dsmLabel,
    showName:document.getElementById('show-name').value,
    showDate:(document.getElementById('show-date')||{}).value||'',
    showVenue:(document.getElementById('show-venue')||{}).value||'',
    showMeta:_showMetaFrom(showMeta),
    canvasW:document.getElementById('cv-w').value,
    canvasH:document.getElementById('cv-h').value,
    screens,presets,customLibrary,customTypes,contentColors,dsms,multiviewers,sources,ioDests,
    srcOrder:_srcOrderOut(),   /* 16lo-srcorder */
    wireLayout,
    wireThumbnails,
    wireSettings,
    wireAdvanced,
    ioAdvanced   /* 16lc-vpcards-fix4 (H1): no ioNums in a saved show, as in the v0.8.2 candidate */
  };
}

function _saveDownloadFallback(blob, filename, sv){   /* unsaved-16ks3: sv = _lbSaveBegin() taken with the JSON in the blob */
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=filename;
  a.style.display='none';
  document.body.appendChild(a);
  a.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
  _lbSaveEnd(sv||null,true);   /* a download has no "finished" signal: the file holds the show as it was at the click, and that is the baseline */
  setTimeout(()=>{document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
}

async function saveProject(ev){
  if(_lbNative()) return _desktopSave(!!(ev&&ev.shiftKey));
  const state=getProjectState();
  const _sv=_lbSaveBegin();   /* unsaved-16ks3: the baseline text, same tick as the JSON below */
  const name=(state.showName||'project').replace(/[^a-z0-9_-]/gi,'_');
  const json=JSON.stringify(state,null,2);
  const blob=new Blob([json],{type:'application/json'});
  // Shift+click (or Shift+Cmd+S) → "Save As": force a fresh picker so the
  // user can pick a different name/location even when a handle is stored.
  const forceNewPicker = !!(ev && ev.shiftKey);
  if('showSaveFilePicker' in window){
    try {
      let handle = _fileHandle;
      if(!handle || forceNewPicker){
        handle = await window.showSaveFilePicker({
          suggestedName: name + '.avlb',
          types: [{
            description: 'AV Look Book Project',
            accept: {'application/json': ['.avlb']}
          }]
        });
        _fileHandle = handle;
      }
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      _lbSaveEnd(_sv,true);
      return;
    } catch (e) {
      // User cancelled the picker — silently abort, don't fall back to
      // a download because that would surprise them with a phantom file.
      if(e && (e.name==='AbortError' || e.name==='NotAllowedError')){ _lbSaveEnd(_sv,false); return; }
      // Handle invalidated (file moved/deleted) — drop it and re-prompt.
      if(e && e.name==='NotFoundError'){
        _fileHandle = null;
        // Re-try once with a fresh picker
        try {
          const handle = await window.showSaveFilePicker({
            suggestedName: name + '.avlb',
            types: [{description: 'AV Look Book Project', accept: {'application/json': ['.avlb']}}]
          });
          _fileHandle = handle;
          const writable = await handle.createWritable();
          await writable.write(blob);
          await writable.close();
          _lbSaveEnd(_sv,true);
          return;
        } catch (e2) {
          if(e2 && (e2.name==='AbortError' || e2.name==='NotAllowedError')){ _lbSaveEnd(_sv,false); return; }
          console.warn('[saveProject] retry after NotFoundError failed:', e2);
        }
      }
      console.warn('[saveProject] FileSystem API failed, using download fallback:', e);
    }
  }
  _saveDownloadFallback(blob, name + '.avlb', _sv);
}


async function loadProjectPicker(){
  if(_lbNative()){ _desktopOpen(); return; }
  // Prefer the modern picker so we can capture a FileSystemFileHandle and
  // let Save overwrite the loaded file. Fall back to the hidden <input>
  // for browsers without the API (Firefox/Safari).
  if('showOpenFilePicker' in window){
    let handle, file;
    try {
      [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'AV Look Book Project',
          accept: {'application/json': ['.avlb', '.json']}
        }],
        multiple: false
      });
      file = await handle.getFile();
    } catch (e) {
      if(e && (e.name==='AbortError' || e.name==='NotAllowedError')) return;
      console.warn('[loadProjectPicker] FileSystem API failed, using hidden input:', e);
      document.getElementById('load-file-input').click();
      return;
    }
    const _doLoad = async () => {
      const text = await file.text();
      const _was = _fileHandle; _fileHandle = handle; // Save will overwrite this file from now on.
      if(!_loadProjectFileOnLoad({target:{result:text}})) _fileHandle = _was;   /* 16lx-openguard: a refused file never */
    };
    _recomputeDirty(); if(_isDirty||_lbFromDraft){   /* 16kt-canvas-draft-fix: a restored, never-saved draft asks too */
      showConfirm({
        variant:'warning',
        title:_lbFromDraft?'Restored draft':'Unsaved changes',
        message:_lbFromDraft?_lbDraftAsk('Open the file'):'You have unsaved changes.\nLoad this file and discard them?',
        confirmLabel:'Discard & load',
        onConfirm:_doLoad,
        onCancel:()=>{}
      });
      return;
    }
    _doLoad();
    return;
  }
  // Legacy fallback
  document.getElementById('load-file-input').click();
}

function loadProjectFile(input){
  const file=input.files[0];if(!file)return;
  const _doLoad=()=>{
    // Legacy <input type="file"> doesn't give us a writable handle, so
    // clear any prior handle. Next Save will prompt for a location.
    const _was=_fileHandle; _fileHandle=null;
    const reader=new FileReader();
    reader.onload=function(e){ if(!_loadProjectFileOnLoad(e)) _fileHandle=_was; };   /* 16lx-openguard */
    reader.readAsText(file);
    input.value='';
  };
  _recomputeDirty(); if(_isDirty||_lbFromDraft){   /* 16kt-canvas-draft-fix: a restored, never-saved draft asks too */
    showConfirm({
      variant:'warning',
      title:_lbFromDraft?'Restored draft':'Unsaved changes',
      message:_lbFromDraft?_lbDraftAsk('Open the file'):'You have unsaved changes.\nLoad this file and discard them?',
      confirmLabel:'Discard & load',
      onConfirm:_doLoad,
      onCancel:()=>{input.value='';}
    });
    return;
  }
  _doLoad();
}
function _loadProjectFileOnLoad(e){ return _applyProjectText(e.target.result); }
/* 16lx-openguard (2026-12-13, the manual checked against the app: "A damaged file, or one that is not a show, is refused with a message
   and your show stays as it was"): a file was tied to the window BEFORE it was read, so a refused one (cut off in a download, not a show)
   was written over 30 seconds later by the autosave, with an empty show in the desktop app, and by the next Save in a browser. Now
   _applyProjectText says whether the show was taken (true / false) and only a taken one becomes the window's file; a file that breaks
   half-way puts everything back (_lbOpenKeep). */
function _lbOpenKeep(){
  const g=[screens,presets,customLibrary,customTypes,contentColors,dsms,wireLayout,wireThumbnails,wireSettings,wireAdvanced,ioAdvanced,multiviewers,sources,ioDests,showMeta,_dsmLabel,srcOrder,ioNums,sel,selLayer,_isDirty,_lbFromDraft];
  const ids=['show-name','show-date','show-venue','cv-w','cv-h'], box=ids.map(function(i){ return (document.getElementById(i)||{}).value; }), t=document.title;
  return function(){
    [screens,presets,customLibrary,customTypes,contentColors,dsms,wireLayout,wireThumbnails,wireSettings,wireAdvanced,ioAdvanced,multiviewers,sources,ioDests,showMeta,_dsmLabel,srcOrder,ioNums,sel,selLayer,_isDirty,_lbFromDraft]=g;
    ids.forEach(function(i,k){ const e=document.getElementById(i); if(e&&box[k]!==undefined) e.value=box[k]; }); document.title=t;
    try{ _updateDirtyIndicator(); scheduleRender(); }catch(e){}
  };
}
function _applyProjectText(text){
  let _back=null;
  try{
    const s=JSON.parse(text);
    if(!s||!Array.isArray(s.screens)||!Array.isArray(s.presets)) throw new Error('Invalid .avlb file, missing screens or presets');
    _back=_lbOpenKeep();
    if(s.version&&s.version>3) console.warn('File saved with a newer version of AV Look Book');
    screens=s.screens;
    presets=s.presets;
    customLibrary=s.customLibrary||[];if(typeof _fsMediaRehydrate==='function')_fsMediaRehydrate();customTypes=(s.customTypes&&typeof s.customTypes==='object')?s.customTypes:{machines:[],devices:[]};
    contentColors=(s.contentColors&&typeof s.contentColors==='object')?s.contentColors:{};   /* 16kt-colours: schema v3 stays compatible — a file without the field has none of its own, so the computer's colours are used, exactly as today */
    dsms=s.dsms||[];
    wireLayout = (s.wireLayout && typeof s.wireLayout === 'object') ? s.wireLayout : {};
    // wireThumbnails legacy migration: raw source-name keys (no prefix)
    // are rewritten to 'src:<name>' so dest/dsm thumbnails can coexist
    // under the same map using 'dst:<sid>' / 'dsm:<dsmId>'.
    if(s.wireThumbnails && typeof s.wireThumbnails === 'object'){
      const wt = {};
      Object.keys(s.wireThumbnails).forEach(k => {
        if(k.indexOf('src:') === 0 || k.indexOf('dst:') === 0 || k.indexOf('dsm:') === 0){
          wt[k] = s.wireThumbnails[k];
        } else {
          wt['src:' + k] = s.wireThumbnails[k];
        }
      });
      wireThumbnails = wt;
    } else {
      wireThumbnails = {};
    }
    wireSettings = (s.wireSettings && typeof s.wireSettings === 'object') ? s.wireSettings : { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
    if(!wireSettings.panes) wireSettings.panes = { src: true, dst: true, aux: true };
    ioAdvanced = _ioAdvNorm(s.ioAdvanced);   // 16hm
    wireAdvanced = (s.wireAdvanced && typeof s.wireAdvanced === 'object') ? {
      sources: Array.isArray(s.wireAdvanced.sources) ? s.wireAdvanced.sources : [],
      dests:   Array.isArray(s.wireAdvanced.dests)   ? s.wireAdvanced.dests   : [],
      dsms:    Array.isArray(s.wireAdvanced.dsms)    ? s.wireAdvanced.dsms    : [],
      wires:   Array.isArray(s.wireAdvanced.wires)   ? s.wireAdvanced.wires   : [],
      routers: Array.isArray(s.wireAdvanced.routers) ? s.wireAdvanced.routers : [],
      customSources: Array.isArray(s.wireAdvanced.customSources) ? s.wireAdvanced.customSources : [],
      customDests:   Array.isArray(s.wireAdvanced.customDests)   ? s.wireAdvanced.customDests   : [],
      customDsms:    Array.isArray(s.wireAdvanced.customDsms)    ? s.wireAdvanced.customDsms    : [],
      devices:       Array.isArray(s.wireAdvanced.devices)       ? s.wireAdvanced.devices       : [],   // 16jd
      // Phase: multi-page Advanced — three independent canvas slots.
      _pages: Array.isArray(s.wireAdvanced._pages) ? s.wireAdvanced._pages : null,
      _activePageId: typeof s.wireAdvanced._activePageId === 'string' ? s.wireAdvanced._activePageId : 'p0',
      _pageData: (s.wireAdvanced._pageData && typeof s.wireAdvanced._pageData === 'object') ? s.wireAdvanced._pageData : {}
    } : { sources: [], dests: [], dsms: [], wires: [], routers: [], customSources: [], customDests: [], customDsms: [] };
    _wireAdvMergeCustomLibrary(Array.isArray(s.sources) ? s.sources : []);   /* 28a: an older show's per-page custom lists become the one library. 16kt-wire2: with the names of the show being loaded */
    // Phase 1A migration: v2 files don't have multiviewers[] — seed a
    // single default MV so the show is ready for System Mode.
    multiviewers=Array.isArray(s.multiviewers)?s.multiviewers:[];
    sources=Array.isArray(s.sources)?s.sources:[];
    ioDests=Array.isArray(s.ioDests)?s.ioDests:[];
    // Phase 1C migration: destination notes used to be stored as a
    // per-preset string (p.notes) shared across all destinations.
    // Now they're per-destination (s.notes). If a screen has no notes,
    // populate from the first non-empty preset note so existing data
    // remains visible on first open.
    /* 16ln-notes (the full test's major 1, Omar 2026-10-17: "notes should be saved and transfer and be added to the excel or lookbook
       prints out at all times"): the conversion above ran on EVERY open, so each destination with an empty note got the first preset's
       note ("Doors open. Logo on all walls"), silently, and the next save wrote it into the file. Per-destination notes came with the
       file version 3 (2026-05-16): only an older file (version 2, or none) still needs it. Every note stays where it was typed, is saved
       and prints as before (preset notes on the cue sheet and the Look Book's preset pages, destination notes on the I/O sheets). */
    if(Array.isArray(screens)&&!(s.version>=3)){
      let fallback='';
      if(Array.isArray(presets)){
        const pWithNote=presets.find(pp=>pp&&pp.notes&&pp.notes.trim());
        if(pWithNote) fallback=pWithNote.notes;
      }
      if(fallback){
        screens.forEach(scr=>{
          if(scr&&(scr.notes==null||scr.notes==='')) scr.notes=fallback;
        });
      }
    }
    if(multiviewers.length===0){
      multiviewers.push({id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor',mvPic:_mvPicRandom()});
    }
    if(s.dsmLabel) _dsmLabel=s.dsmLabel;
    if(s.showName){
      document.getElementById('show-name').value=s.showName;
      document.title=s.showName+' — Look Book Builder';
    } else if(typeof s.showName==='string'){
      document.getElementById('show-name').value='';
      document.title='Untitled — Look Book Builder';
    }
    const _sd=document.getElementById('show-date');
    if(_sd) _sd.value=(typeof s.showDate==='string')?s.showDate:'';
    const _sv=document.getElementById('show-venue');
    if(_sv) _sv.value=(typeof s.showVenue==='string')?s.showVenue:'';
    showMeta=_showMetaFrom(s.showMeta);
    if(s.canvasW) document.getElementById('cv-w').value=s.canvasW;
    if(s.canvasH) document.getElementById('cv-h').value=s.canvasH;
    sel=null; selLayer=null;
    // Seed strip positions BEFORE capturing the baseline — the first render
    // would otherwise write p.positions and instantly mark the load dirty.
    presets.forEach(p=>{ if(typeof initStripPositions==='function') initStripPositions(p.id); });
    _lbfOneName();   /* 16lc-vpfinish (D7, Omar: "Older shows: clean up names on open"): before the baseline, so it is no change and no Undo step */
    try{ _cbOpen(); }catch(e){}   /* 16lg-blend (R2): every edge blend the show has stays separate screens until switched on; before the baseline */
    srcOrder=_srcOrderOpen(s.srcOrder);   /* 16lo-srcorder: a show of this build keeps its order; an older one starts from the order it shows today; before the baseline, so opening is no change */
    _resApproveSweep(true);   /* 16lq-approval */
    ioNums=_lbnNorm(s.ioNums); _lbnOpen(!!(s.ioNums&&typeof s.ioNums==='object'));   /* 16lc-vpcards-fix (E2, main session 2026-10-07: "opening an older show must NOT renumber anything it already shows"): the numbers kept, a file's colour, before the baseline */
    _isDirty=false; _captureCleanBaseline(); _lbFromDraft=false;   /* 16kt-canvas-draft-fix: a loaded show is not a restored draft */
    if(typeof _mvPicFill==='function'&&_mvPicFill()) _recomputeDirty();   /* 16la-wire-mv (N): a multiviewer saved without a picture gets one at random now, after the baseline: the show reads as changed and asks to be saved */
    _updateDirtyIndicator();
    _undoStack=[];_redoStack=[];
    _syncUndoButtons();
    scheduleRender();
    buildModalSwatches();
    _sysRefreshIfOpen();   // refresh I/O Patch rows if the overlay is open during load
    return true;
  }catch(err){ if(_back) _back(); showAlert({variant:'error',title:'Couldn’t open that file',message:'That file didn’t open, it may be damaged or not a Look Book project.\nThe file was not changed.\n\n'+err.message});}
  return false;
}
function _lbNative(){ return (window.lookbookNative && window.lookbookNative.project) || null; }
async function _desktopBoot(){
  const n=_lbNative(); if(!n) return;
  try{
    if(window.lookbookNative.onMenu){
      window.lookbookNative.onMenu(cmd=>{ if(cmd==='save') saveProject({}); else if(cmd==='saveAs') saveProject({shiftKey:true}); });
    }
    const b=await n.boot();
    if(b&&b.mode==='open'&&typeof b.json==='string'){ _desktopPath=b.path||null; if(!_applyProjectText(b.json)) _desktopPath=null; return; }   /* 16lx-openguard: a refused file is not this window's file, so nothing is ever written to it */
    if(b&&b.mode==='new'){ openQS(); }
  }catch(e){ console.warn('[desktop] boot failed:',e); }
}
function _desktopAfterWrite(r,label,sv){   /* unsaved-16ks3: sv = _lbSaveBegin() taken with the JSON that was written */
  if(r&&r.ok){ if(r.path) _desktopPath=r.path; _lbSaveEnd(sv||null,true); _showAutoSaveIndicator(false,label); return true; }
  _lbSaveEnd(sv,false);
  return false;
}
async function _desktopCreateFile(name){
  const n=_lbNative(); if(!n) return;
  let _sv=null;
  try{
    const _json=JSON.stringify(getProjectState(),null,2); _sv=_lbSaveBegin();
    const r=await n.create(name, _json);
    if(!_desktopAfterWrite(r,'Saved as '+((r&&r.file)||'file'),_sv)) showAlert({variant:'error',title:'Couldn\u2019t create the project file',message:(r&&r.error)||'Unknown error'});
  }catch(e){ _lbSaveEnd(_sv,false); showAlert({variant:'error',title:'Couldn\u2019t create the project file',message:String(e&&e.message||e)}); }
}
async function _desktopSave(forceAs){
  const n=_lbNative(); if(!n) return;
  const now=Date.now(); if(now-_desktopLastSave<400) return; _desktopLastSave=now;   // menu + key can both fire
  const state=getProjectState();
  const json=JSON.stringify(state,null,2);
  const _sv=_lbSaveBegin();
  try{
    const r=(!forceAs&&_desktopPath)? await n.save(json,false) : await n.saveAs(json,(state.showName||'Untitled Show'));
    if(r&&r.cancelled){ _lbSaveEnd(_sv,false); return; }
    if(!_desktopAfterWrite(r,'Saved',_sv)) showAlert({variant:'error',title:'Save failed',message:(r&&r.error)||'Unknown error'});
  }catch(e){ _lbSaveEnd(_sv,false); showAlert({variant:'error',title:'Save failed',message:String(e&&e.message||e)}); }
}
function _desktopAutoSave(){
  const n=_lbNative(); if(!n||!_desktopPath) return Promise.resolve(false);
  let json, _sv; try{ json=JSON.stringify(getProjectState(),null,2); _sv=_lbSaveBegin(); }catch(e){ _showAutoSaveIndicator(true); return Promise.resolve(false); }
  return n.save(json,true).then(r=>{ if(!_desktopAfterWrite(r,'Auto-saved',_sv)) _showAutoSaveIndicator(true); return !!(r&&r.ok); }).catch(()=>{ _lbSaveEnd(_sv,false); _showAutoSaveIndicator(true); return false; });
}
async function _desktopOpen(){
  const n=_lbNative(); if(!n) return;
  // A brand-new, still-empty window takes the file itself; otherwise the file
  // opens in its own window and this one stays as it is.
  const intoThis=(!_desktopPath && screens.length===0 && presets.length===0);
  try{
    const r=await n.open(intoThis);
    if(r&&r.ok&&intoThis&&typeof r.json==='string'){ closeQS(); _desktopPath=r.path||null; if(!_applyProjectText(r.json)) _desktopPath=null; }   /* 16lx-openguard */
  }catch(e){ console.warn('[desktop] open failed:',e); }
}

function _writeAutoSaveNow(){
  if(_lbNative()){ return _desktopAutoSave(); }
  if(typeof _lbDraftPromptOpen==='function' && _lbDraftPromptOpen()) return;
  try{
    const state=JSON.stringify({
      screens,presets,dsms,customLibrary,customTypes,contentColors,sources,multiviewers,ioDests,
      srcOrder:_srcOrderOut(),   /* 16lo-srcorder */
      wireLayout,wireThumbnails,wireSettings,wireAdvanced,
      ioAdvanced,   /* 16kh: the browser draft left the I/O Patch Advanced pages out, so restoring a draft wiped them (the desktop app was not affected) */
      /* 16lc-vpcards-fix4 (H1): no ioNums in the draft, as in the v0.8.2 candidate */
      dsmLabel:_dsmLabel,
      showName:document.getElementById('show-name').value,
      showDate:(document.getElementById('show-date')||{}).value||'',
      showVenue:(document.getElementById('show-venue')||{}).value||'',
      showMeta:_showMetaFrom(showMeta),
      canvasW:document.getElementById('cv-w').value,
      canvasH:document.getElementById('cv-h').value,
      _savedAt:Date.now()
    });
    localStorage.setItem(_AUTO_SAVE_KEY,state);
    _showAutoSaveIndicator(false);
  }catch(e){
    console.warn('Auto-save failed:',e);
    _showAutoSaveIndicator(true);   // silent failure loses shows — surface it
  }
}
function scheduleAutoSave(){
  // THROTTLE, not debounce: write 30s after the FIRST unsaved change even if
  // the user keeps editing. The old clearTimeout-per-render version starved —
  // any activity within 30s reset the timer, so a continuous editing session
  // never wrote a draft at all.
  if(_autoSaveTimer) return;
  _autoSaveTimer=setTimeout(()=>{ _autoSaveTimer=null; _writeAutoSaveNow(); },30000);
}
function _lbDraftAsk(what){ return 'This show came back from a browser draft and has not been saved since.\n'+what+' and lose it?'; }   /* 16kt-merge2 */
function restoreAutoSave(){
  try{
    const raw=localStorage.getItem(_AUTO_SAVE_KEY);
    if(!raw)return;
    const s=JSON.parse(raw);
    if(!Array.isArray(s.screens)||!Array.isArray(s.presets))return;
    if(typeof _lbDraftIsEmpty==='function'&&_lbDraftIsEmpty(s)) return;   /* shell-toolbar S4 */
    const age=Date.now()-(s._savedAt||0);
    const mins=Math.round(age/60000);
    const msg=mins<1?'just now':mins===1?'1 min ago':mins+' mins ago';
    window._lbDraftPending=true;
    showConfirm({
      variant:'info',
      title:'Restore Draft',
      message:'A draft was auto-saved '+msg+'. Restore it, or start fresh?',
      confirmLabel:'Restore draft',
      cancelLabel:'Start fresh',
      scrambleCancel:true,
      onCancel:function(){ window._lbDraftPending=false; },
      onConfirm:()=>{
        window._lbDraftPending=false;
        screens=s.screens;presets=s.presets;dsms=s.dsms||[];customLibrary=s.customLibrary||[];if(typeof _fsMediaRehydrate==='function')_fsMediaRehydrate();customTypes=(s.customTypes&&typeof s.customTypes==='object')?s.customTypes:{machines:[],devices:[]};
        contentColors=(s.contentColors&&typeof s.contentColors==='object')?s.contentColors:{};   /* 16kt-colours: a draft written before this build has none, so the computer's colours are used */
        sources=Array.isArray(s.sources)?s.sources:[];
        multiviewers=Array.isArray(s.multiviewers)?s.multiviewers:[];
        ioDests=Array.isArray(s.ioDests)?s.ioDests:[];
        if(s.dsmLabel)_dsmLabel=s.dsmLabel;
        wireLayout = (s.wireLayout && typeof s.wireLayout === 'object') ? s.wireLayout : {};
        // Migrate legacy wireThumbnails (raw source names) → 'src:' prefix.
        if(s.wireThumbnails && typeof s.wireThumbnails === 'object'){
          const wt = {};
          Object.keys(s.wireThumbnails).forEach(k => {
            if(k.indexOf('src:') === 0 || k.indexOf('dst:') === 0 || k.indexOf('dsm:') === 0) wt[k] = s.wireThumbnails[k];
            else wt['src:' + k] = s.wireThumbnails[k];
          });
          wireThumbnails = wt;
        } else { wireThumbnails = {}; }
        wireSettings = (s.wireSettings && typeof s.wireSettings === 'object') ? s.wireSettings : { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
        if(!wireSettings.panes) wireSettings.panes = { src: true, dst: true, aux: true };
        ioAdvanced = _ioAdvNorm(s.ioAdvanced);   // 16hm
        wireAdvanced = (s.wireAdvanced && typeof s.wireAdvanced === 'object') ? {
          sources: Array.isArray(s.wireAdvanced.sources) ? s.wireAdvanced.sources : [],
          dests:   Array.isArray(s.wireAdvanced.dests)   ? s.wireAdvanced.dests   : [],
          dsms:    Array.isArray(s.wireAdvanced.dsms)    ? s.wireAdvanced.dsms    : [],
          wires:   Array.isArray(s.wireAdvanced.wires)   ? s.wireAdvanced.wires   : [],
          routers: Array.isArray(s.wireAdvanced.routers) ? s.wireAdvanced.routers : [],
          customSources: Array.isArray(s.wireAdvanced.customSources) ? s.wireAdvanced.customSources : [],
          customDests:   Array.isArray(s.wireAdvanced.customDests)   ? s.wireAdvanced.customDests   : [],
          customDsms:    Array.isArray(s.wireAdvanced.customDsms)    ? s.wireAdvanced.customDsms    : [],
          devices:       Array.isArray(s.wireAdvanced.devices)       ? s.wireAdvanced.devices       : [],   // 16jd
          _pages: Array.isArray(s.wireAdvanced._pages) ? s.wireAdvanced._pages : null,
          _activePageId: typeof s.wireAdvanced._activePageId === 'string' ? s.wireAdvanced._activePageId : 'p0',
          _pageData: (s.wireAdvanced._pageData && typeof s.wireAdvanced._pageData === 'object') ? s.wireAdvanced._pageData : {}
        } : { sources: [], dests: [], dsms: [], wires: [], routers: [], customSources: [], customDests: [], customDsms: [] };
        _wireAdvMergeCustomLibrary();   /* 28a: an older draft's per-page custom lists become the one library */
        if(s.showName)document.getElementById('show-name').value=s.showName;
        const _asd=document.getElementById('show-date');
        if(_asd && typeof s.showDate==='string') _asd.value=s.showDate;
        const _asv=document.getElementById('show-venue');
        if(_asv && typeof s.showVenue==='string') _asv.value=s.showVenue;
        showMeta=_showMetaFrom(s.showMeta);
        if(s.canvasW)document.getElementById('cv-w').value=s.canvasW;
        if(s.canvasH)document.getElementById('cv-h').value=s.canvasH;
        /* 16kt-canvas-draft (Omar, decision 23): the draft comes back exactly as it was written, blends, dead space and free
           placement included, the same as opening a file. The 2026-06-04 re-pack to the flush strip is gone. Missing positions
           are seeded BEFORE the baseline (as _applyProjectText does), so the first draw writes nothing and the draft opens clean. */
        sel=null; selLayer=null;
        presets.forEach(function(pr){ if(pr&&pr.id&&typeof initStripPositions==='function') initStripPositions(pr.id); });
        _lbfOneName();   /* 16lc-vpfinish (D7): a draft opens the same way */
        try{ _cbOpen(); }catch(e){}   /* 16lg-blend (R2): a draft opens the same way */
        srcOrder=_srcOrderOpen(s.srcOrder);   /* 16lo-srcorder */
        _resApproveSweep(true);   /* 16lq-approval */
        ioNums=_lbnNorm(s.ioNums); _lbnOpen(!!(s.ioNums&&typeof s.ioNums==='object'));   /* 16lc-vpcards-fix (E2): so do its numbers */
        _isDirty=false; _captureCleanBaseline(); if(typeof _mvPicFill==='function'&&_mvPicFill()) _recomputeDirty(); _updateDirtyIndicator();   /* 16la-wire-mv (N): as a file opened */
        _lbFromDraft=true;   /* 16kt-canvas-draft-fix: clean, but not a file until it is saved */
        _undoStack=[];_redoStack=[];_syncUndoButtons();
        scheduleRender();
      }
    });
  }catch(e){/* silent, no draft to restore */}
}
/* S4  a browser draft of a show with nothing in it is not offered on the next start */
function _lbDraftIsEmpty(s){
  try{
    if(!s||typeof s!=='object') return true;
    var lists=['screens','presets','dsms','sources','ioDests','customLibrary'];
    for(var i=0;i<lists.length;i++){ if(Array.isArray(s[lists[i]])&&s[lists[i]].length) return false; }
    if(String(s.showName||'').trim()) return false;
    var tiles=['sources','dests','dsms','wires','routers','devices','customSources','customDests','customDsms'];
    var hasTiles=function(o){ return !!o&&tiles.some(function(k){ return Array.isArray(o[k])&&o[k].length>0; }); };
    var wa=s.wireAdvanced||{};
    if(hasTiles(wa)) return false;
    if(wa._pageData&&typeof wa._pageData==='object'&&Object.keys(wa._pageData).some(function(k){ return hasTiles(wa._pageData[k]); })) return false;
    var io=s.ioAdvanced;
    if(io&&Array.isArray(io.pages)&&io.pages.some(function(p){ return !!p&&['sources','dests','mvs'].some(function(k){ return Array.isArray(p[k])&&p[k].some(function(r){ return !!r&&!!String(r.name||'').trim(); }); }); })) return false;
    return true;
  }catch(e){ return false; }
}

// ── New Show ─────────────────────────────────────────────────────────────────
function newShow(){
  // Desktop: every show gets its own window (Mitti-style); this one stays open.
  if(_lbNative()){ _lbNative().newWindow(); return; }
  const _doNew=()=>{
    screens=[];presets=[];dsms=[];customLibrary=[];customTypes={machines:[],devices:[]};contentColors={};sources=[];ioDests=[];multiviewers=[{id:uid(),name:'MV 1',connectorType:'MV',resolution:'1920x1080',deviceType:'Monitor',notes:'Operator monitor',mvPic:_mvPicRandom()}];
    wireLayout = {};
    wireThumbnails = {};
    wireSettings = { wireView: 'simple', wireStyle: 'curved', panes: { src: true, dst: true, aux: true } };
    wireAdvanced = { sources: [], dests: [], dsms: [], wires: [], routers: [], customSources: [], customDests: [], customDsms: [] };
    ioAdvanced = _ioAdvDefault();   // 16hm
    ioNums=_lbnNorm(null);   /* 16lc-vpcards-fix (E2): a show of this build (it is saved with its numbers) */
    srcOrder=[];   /* 16lo-srcorder */
    sel=null;selLayer=null;
    _isDirty=false; _lbFromDraft=false;   /* baseline captured at the END of _doNew, after the DOM resets; 16kt-canvas-draft-fix: a new show is not a restored draft */
    _updateDirtyIndicator();
    _fileHandle=null; // Next Save will prompt for a fresh file location.
    _dsmRemoveConfirmed=false; // fresh project re-asks before first removal
    document.getElementById('show-name').value='';
    const _nsd=document.getElementById('show-date'); if(_nsd) _nsd.value='';
    const _nsv=document.getElementById('show-venue'); if(_nsv) _nsv.value='';
    showMeta=_showMetaFrom(null);
    _dsmLabel='AUX';   // fresh show starts on the default label
    document.getElementById('cv-w').value='1920';
    document.getElementById('cv-h').value='1080';
    document.title='Look Book Builder';
    localStorage.removeItem(_AUTO_SAVE_KEY);
    /* 16lh-mods (Omar 2026-10-08 "Remember all Modifiers"): a new show keeps the Modifiers switches as they are. The phone keeps
       the 2026-06-02 reset (every switch off, the stored value cleared) exactly as before. */
    if(typeof _advReflectMenu === 'function') _advReflectMenu();
    if(typeof _advReflectBtn === 'function') _advReflectBtn();
    _undoStack=[];_redoStack=[];_syncUndoButtons();
    _captureCleanBaseline();   // AFTER all resets — a fresh show must compare clean
    scheduleRender();
    openQS();
  };
  _recomputeDirty(); if(_isDirty||_lbFromDraft){   /* 16kt-canvas-draft-fix: a restored, never-saved draft asks too; the draft is removed only in _doNew, after the answer */
    showConfirm({
      variant:'warning',
      title:_lbFromDraft?'Restored draft':'Unsaved changes',
      message:_lbFromDraft?_lbDraftAsk('Start a new show'):'You have unsaved changes.\nStart a new show and discard them?',
      confirmLabel:'Discard & start new',
      scrambleConfirm:true,
      onConfirm:_doNew
    });
    return;
  }
  // No unsaved changes, but starting a new show still WIPES the current one.
  // If the show isn't empty, confirm anyway so a populated (already-saved) show
  // is never cleared by an accidental tap. Skip the prompt only when blank.
  if((typeof screens!=='undefined'&&screens.length)||(typeof presets!=='undefined'&&presets.length)){
    showConfirm({
      variant:'warning',
      title:'Start a new show?',
      message:'This clears the current show and opens Quick Setup.\nYour saved file is not affected.',
      confirmLabel:'Start new show',
      onConfirm:_doNew
    });
    return;
  }
  _doNew();
}
function showFileName(suffix){
  const raw=document.getElementById('show-name').value.trim()||'Show Title';
  const safe=raw.replace(/[^a-z0-9_\-\s]/gi,'').trim().replace(/\s+/g,'_')||'show';
  return safe+(suffix?'_'+suffix:'');
}
