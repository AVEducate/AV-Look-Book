# AV Look Book — working handbook

How this project is worked on, written so a fresh session (or a fresh person) can pick it up without the
conversation that produced it. CLAUDE.md holds the rules in short; this is the how. RELEASE.md is the release gate.

## 1. Where things live
- `src/` — the program, in files, in three layers (CLAUDE.md, "Where the code lives"; `MAP.md` says what every function does and where it is).
- `deploy/lookbook_builder.html` — the whole app, one page, MADE by `node tools/build.mjs` from `src/`; never edited by hand. Bottom-right of the app
  shows the build stamp (`build 2026-06-16xx`); bump the stamp (in `src/gui/page.html`) on every page build (letters advance: 16ke → 16kf → … → 16kz → 16la).
- `electron/` — the desktop shell. `main.js` (windows, Welcome, content updater, Send show, Report a bug),
  `package.json` (version = the tag; `build` config incl. `.avlb` file association + UTI), `build/` icons.
  Shell or bundled-file changes need a fresh install on Mac (unsigned, no shell self-update); Windows self-updates.
  Page-only changes reach installed copies through the content updater (latest full release).
- `.github/workflows/release.yml` — every `v*` tag builds Mac (arm64 + x64 DMG) and Windows (EXE), attaches the
  page + Quick Guide. Tags with a `-` publish as pre-releases (see RELEASE.md). Its first job, `parts`, runs
  `node tools/build.mjs --check` on Linux; when the page is not exactly the files of `src/` joined, or a part newly reaches into another layer,
  nothing is built. `.github/workflows/parts.yml` runs the same check on every push (a green tick or a red X on GitHub), and
  `tools/hooks/pre-commit` before every local commit (switched on once with `git config core.hooksPath tools/hooks`; a branch without
  `src/`, release/0.9, is let through). Owner, 2026-12-14: the program stays in separate files.
- `tests/` — the gate (`run_smoke.mjs`, `smoke_probe.js` = what the examples produce, `flows_probe.js` = user flows in
  Simple + Advanced, `golden/`). When a feature ships or a bug is fixed, add a check to `flows_probe.js`. `tools/` — `check_js.py`, `cdp.mjs`.
- `deploy/quick_guide.html` / `.pdf` — the Quick Guide (v8, 2026-12-22: 26 pages, chapters 00 Intro · 01 Video Presets · 02 Modifiers · 03 I/O Patch · 04 Wire · 05 Hand-off; all 41 pictures re-shot on build 16mf, the words follow the five Modifiers switches, the phone version's removal and v0.10.1; Designer / Drawn By read AV Educate; no blurred shadow behind the step numbers (the 2026-10-22 rule), checked through Apple's own PDF engine; build kit archived in `backups/rounds/qg8/`, v7's in `qg7/`); `docs/quick_guide.html` mirrors it.
- `site/` — website blocks (landing page HTML, download counter). `deploy/landing-*.html` are the landing sections.
- `backups/` — local snapshots (not in git). Take one before any risky page edit.
- Local scratch (build scripts, probes) lives outside the repo and is disposable; anything worth keeping goes in `tools/` or `tests/`.

## 2. Editing safely (the rule that prevents corruption)
Edit the file of `src/` that owns the thing, then `node tools/build.mjs`. The joined page is never edited.
Never use a text-editor replace inside JS template literals. Use a Python script with exact-match replacements and
count assertions, so the file is written only if every anchor matches exactly once:
```python
s=open(P,encoding='utf-8').read(); steps=[]
def rep(old,new,count=1,tag=''):
    n=s.count(old)
    if n!=count: print('FAIL [%s]: expected %d, found %d'%(tag,count,n)); sys.exit(1)
    steps.append((old,new))
rep("...exact current text...", "...new text...", 1, 'what')
for o,n in steps: s=s.replace(o,n)
open(P,'w',encoding='utf-8').write(s)
```
Then `node tools/build.mjs`. When a line is shared by several builders (the same markup in three functions),
anchor on the function name and replace the first occurrence after it, never all three.

## 3. Testing for real
- `node tools/build.mjs` first: the page is only as new as its last build.
- Serve the page: `python3 -m http.server 8090 --directory deploy` and open
  `http://localhost:8090/lookbook_builder.html?nocache=<anything>` in Chrome. Drive the real UI, not just the model.
- Seed a show: `lbOpenExample('general-session')` (also `awards-night`, `town-hall`); if a restore prompt appears,
  click "Start fresh"; hide `.dlg-overlay,#dlg-overlay,#qs-modal` when probing by script.
- App globals are `let`-scoped: read them with `eval('presets')`, not `window.presets`.
- Video Presets Advanced: `openFullscreen(presetId)`, `_fsSetPropTab('layers')`, `_fsSelectLayer(pid,sid,n)` (n=0 is
  the BG), `_fsAssignLayer(pid,sid,n,name)`, `_fsAssignBg(pid,sid,name)`, `closeFullscreen()`. Emulate at least 1280×900.
- Wire: `openWireMode()`, `wireSettings.wireView='advanced'|'simple'; _wireRender()`, `_wireAdvSeedFromSimple(true)`
  to fill an empty Advanced page, `closeWireMode()`. The panel `#wire-sources-panel` scrolls; `#wire-diagram-scroll`
  holds the canvas.
- The app has ONE dialog (`#dlg-overlay`, open when it has class `show`): answer it by clicking `#dlg-confirm` /
  `#dlg-cancel`. Never hide or remove it in a test, or every later confirm silently does nothing. While it is open the page hears no key
  (`_dlgKeyGuard`: only Tab / Space / Enter / Escape work, inside the dialog) and the rest of the multi-click that opened it is dropped
  (`_dlgClickGuard`), so a test that wants a page shortcut closes the dialog first; `el.click()` and a fresh single click always count.
- A real user exports the Look Book through its window (`openPdfExportModal` then `_pdfConfirmExport`), which is what
  ticks the wire sheet; a bare `exportPDF(true)` skips those options. Stub `exportPDF` to capture the HTML.
- Exports without a download: `exportPDF(true)` returns the Look Book HTML; `_doExportExcel(true)` returns the xlsx
  Blob; to read the rows, wrap `_buildXlsx` and capture its first argument.
- Test media: build a clip in-page (canvas `captureStream` + MediaRecorder) and push
  `{l, kind:'video', img:<poster>, media:{w,h,dur,fps,type,fileName}}` into `customLibrary`, then `_fsAttachBlob(name,blob)`.
  Always mute, pause every `<video>` and clear `_fsWantPlay` before leaving a page. Never leave media playing.
- Desktop shell in dev: launch Electron against `./electron` with `--remote-debugging-port=9333` and a dev userData
  (`av-look-book-dev`), never the real one; drive it with `node tools/cdp.mjs`. Never run the packaged app for tests.
- CI: after pushing a tag, poll `https://api.github.com/repos/AVEducate/AV-Look-Book/actions/runs?per_page=1`
  (parse with `json.loads(text, strict=False)`), then `releases/latest` or `releases/tags/<tag>` for assets.

## 4. Build discipline (every page build)
1. Snapshot the page: `backups/lookbook_builder_<date>_before-<stamp>.html` (the files are in git).
2. Script the edit in `src/` (section 2). Bump the stamp. Run `node tools/build.mjs`; it must not need a longer `src/layers.json`.
3. Drive the feature in the browser, then the neighbours it could affect. Screenshots are the proof.
4. Run the gate (`node tests/run_smoke.mjs`), add a flows check for the change, regenerate goldens if the change was
   intended. Commit LOCALLY and stop: the owner tests with `Test AV Look Book.command` before anything is pushed
   (RELEASE.md, "The owner tests first"). Only after his OK: push; only on "release it": bump
   `electron/package.json`, tag, push the tag, watch CI.
5. Write the build's notes down (memory, or this file if the knowledge is durable).

## 5. Product rules that are not obvious from the code

The entries are a chronicle: what a build did and why. A function an older entry names may be gone or live elsewhere since the rebuild of
2026-12-13; `MAP.md` says what exists today and where. The rule an entry states still holds unless a later one replaced it.
The phone / tablet version was removed on 2026-12-13 (owner). Entries below that mention it are history: their desktop half still holds. Page line
numbers in old entries mean the single page of that day; `MAP.md` and `grep -rn` in `src/` find the function now.
- **P01 is the MASTER preset** (owner's rule, an old workflow: do not break it). `addPreset` deep-copies every per-preset
  field from `presets[0]` ("GLOBAL PRESET 00"): layers, colours, BGs, show mode, layer sizes, masks, AOI, POSITIONS (so
  blends and free positions set on P01 are inherited), AUX on / content / colour, opacities. Later presets are then changed
  on their own; editing P01 afterwards does not reach back. Destination name / colour edited on P01 = show-wide; on any
  other preset = that preset's override. The four Modifier switches (AOI Overlays, Blend Zones, Dead Space, Free Position)
  are NOT per preset and not in the show file: one view setting for the whole program on this computer
  (`localStorage lookbook_adv_settings`, since 2026-06-02; kept between launches since 16lh-mods). The owner believes they follow P01 per preset: that would be a
  NEW feature (decision pending), say so before building anything on that assumption.
- **Why Simple and Advanced exist** (owner, 2026-09-21; keep every change inside this idea). Simple is PRE-BUILT from the
  Video Presets page, for smaller shows and for a show caller or producer who does not know the hardware. Advanced is for
  the engineer: the hardware the presets page cannot know (routers, switchers, DAs, converters) is added there. Advanced
  PAGE 1 is the Simple build carried over, and it is two-way: a change on page 1 updates Simple, I/O Patch and Video
  Presets, because a source is ONE thing (name, cover, cable type, resolution) shown in several places, which is why it is
  drag-and-drop. Every page after page 1 is a CUSTOM build that feeds nothing back. Random cable colours on the first look
  at Wire are intended; a colour the user picked must never change again.
- **The Look Book prints the wire pages, not the open tab** (owner, decision 36, 2026-09-22). With Wire view =
  Advanced the book carries one sheet per Advanced page that has something on it (`_wireAdvPageUsed`), in page
  order, each titled with the page tab's own name and counted in the book's page numbers and contents rows;
  the contents label is escaped with `_esc` like every other printed name, and for a page still called "Page 2"
  the drawing frame's title block reads "Signal Flow" (`_lbWireSheetTitle`, the same test `_wireExportSheetList`
  already used) so the Look Book and the Wire tool do not print one page under two titles;
  the page the user is on is put back afterwards. Nothing drawn in Advanced = the SIMPLE drawing, never an
  "(Empty page)" sheet. Simple prints exactly what it always printed. The list is `_lbBookWireSheets(opts)`,
  next to `_wireExportSheetList`; the Wire tool's own export already worked this way.
  I/O Patch page 1 (round 16kt, decision 31): a row page 1 COPIED from the show carries `fromShow:true` (in the file); a row typed by
  hand has no flag. ONE scan, `_ioAdvScanShowRows`: a copied row whose source / destination / AUX / multiviewer is not in the show is
  marked `gone:true` (in the file) and STAYS with its data; it never becomes an I/O-only twin (`_ioAdvSyncPage1ToSimple` skips it),
  the Advanced draw dims it with a "not in the show" tag (`_ioAdvGoneRow`, CSS `.sys-row.io-gone`), the page-1 sheet of the I/O
  Excel leaves it out (`_ioAdvRowPrints`), a page copy drops it (`_ioAdvStripGone`), `_ioAdvEnsureAutoPairs` makes no B for it;
  the mark clears when an item of that name is back. Only Rebuild from Simple and the row's trash remove it. The scan runs on
  EVERY I/O Patch draw in front of the view branch of `_sysRender` (`_ioAdvFollowShow`, whatever view or page tab is open) and
  once more in `_sysExportIOExcel`. A rename is never a row that left: every label-rename path calls `_ioAdvRenameTwin`
  (`_sysApplyGlobalRename` for I/O Patch Simple, Wire and the phone card; `_fsRenameContent` for the Advanced Video Presets
  Source box; `_lbRenamedDest` for destinations). The table cell (`homeSetL`) and the Simple layer panel's Custom Name box SWAP a
  layer's content, they never rename a label. Unflagged rows of an older file whose name is a show item's own (never the twin
  page 1 made) are marked on that draw. A hand rename drops both flags (`_sysSetMetaNow`, Advanced-row branch). These writes
  are draw follow-ups (`_lbNotAChange` draw form) and never an undo step: `_ioAdvNetRebase` moves the undo safety net's open
  gesture picture along, the way `_lbStillClean` moves `t.saved`, only when that gesture had changed nothing else. A NEW way of
  taking an item out of the show needs nothing: the next draw sees it. A NEW way of RENAMING a label must call
  `_ioAdvRenameTwin`. A NEW row-making path on page 1 must decide: copied (mark it) or hand-typed. Known gap: a Wire patch tile
  built from page 1 (`_wireAdvAddPatchTile`) still takes every named row, gone ones included.
- **Looking is not a change** (owner, 2026-09-21). Save turns gold, and New / Load / close ask, ONLY after a real edit. Opening Wire,
  I/O Patch or Advanced, a Look Book with a wire sheet, zoom, tool, folded panes, page tabs and Simple / Advanced never do. View
  settings are still written to the show file; they are only left out of the unsaved comparison (`_LB_DIRTY_VIEW_KEYS`). What the app
  fills in by itself on a first look goes through `_lbNotAChange(fn)` and is written with the next save (the desktop app also writes
  it with the 30 s autosave and when the window closes). Testing it: the `unsaved:` checks in `tests/flows_probe.js`; a new
  automatic write shows up there as a gold Save after only looking. Consequence to know: in the browser edition, first-look colours
  that were never saved are picked again (new random ones) the next time the file is opened.
- **The arrow KEYS on a picked destination RESIZE it 1 px (Shift 10)**, in Simple and in Advanced: an accessibility feature
  from 2026-06-01, kept on purpose (owner 2026-09-21: "keep this the way it is"). The on-canvas ◀ ▶ are what SWAP a
  destination with its neighbour. On a blended group (one block, `_lbMvBlocks`) they are drawn on the group's OUTER
  edges, ◀ far left of the left-most member and ▶ far right of the right-most member, whichever member is picked, and
  never over the blend zone (blend-arrows, owner 2026-09-21). A destination that is not blended keeps `left:6px` / `right:6px`.
  The key resize goes through `updateScreenSize` (neighbours are pushed along) so it can
  never park a destination on another one; a burst of presses is one undo step.
- **Escape, three rules** (owner decision 5, build 16ks-esc). (i) In ANY text / number box Escape puts back the text the box had at
  focus, blurs it, commits nothing and closes nothing; Quick Setup is the one exception (it closes). (ii) Video Presets Advanced: first
  Escape clears `selLayer` / `sel` / a lit `selDSM` and the layer strip ghost (`_fsEscPicked`, `_fsEscLetGo`), the next one is `closeFullscreen()`; a fader, tick box, swatch or dropdown that holds focus is NOT a box (16ks-escfix). (iii) Idle Wire / I/O Patch: back to Video Presets, Wire's
  step-down order unchanged. One window-capture listener owns (i) and (ii) (search `16ks-esc`); a list / menu / window floating ABOVE
  the box still closes first (`_lbEscTop`, 16kp). A new text box needs nothing; a new live box is covered as long as it writes the
  show from its `input` event (16ks-escfix: the show is put back in place from the picture taken at the FIRST keystroke, `_lbEscOrig.s0`; nothing typed = nothing put back; a mouse edit made while the box kept focus is folded into that picture by `_lbEscRebase`, so it survives).
- **Date Created / Show Dates: ONE calendar** (owner, 2026-09-25, build 16kv; search `16kv-dates`). `_lbCalOpen(field)` serves every box
  with `class="lb-cal-field"` (`#qs-date` / `#wtb-date`: `data-cal="one"`; `#qs-dates` / `#wtb-dates`: `data-cal="range"`). Date Created
  stays `<input type="date">` and keeps its YYYY-MM-DD value: every reader of `#show-date` is unchanged; only the browser's picker is
  hidden (`::-webkit-calendar-picker-indicator`) and Alt + ↓ / F4 / Space (Space in Date Created only) are taken. Show Dates stays free text in `showMeta.dates`; the
  calendar writes `_lbCalText(a,b)` and reads back only that form (`_lbCalParse`); anything else typed is never touched. A pick writes
  the box and fires `input` + `change`, exactly like typing: Quick Setup applies it on Build / Update, Wire commits it through the
  `data-tb` listener (lights Save; no Undo step, like every Project Info field). Keys: `_lbCalKeys` is a window capture listener
  registered BEFORE the 16ks Escape listener and `_dlgKeyGuard`, so the calendar keeps its own keys over Quick Setup; `#lb-cal` is
  the FIRST entry of `_lbEscTop`. The Show Type box is `showMeta.format` under a new label (no migration). Excel cover:
  `_xlsxCoverInfo` prints a blank Show Dates as "CREATED <date>" and D15 as "SHOW TYPE: <format>". The three examples carry their
  date in `showMeta.dates`, `showDate` empty (the `site/packets` files still have the old form).
  16kv-fix: Cmd / Ctrl keys pressed in the calendar stop there too (no page shortcut runs behind it; s z y d n are also
  default-prevented, as in `_dlgKeyGuard`). Delete / Backspace on a `.lb-calbtn` stop (it is a Tab stop between Wire's Project
  Info boxes, which stop every key). A mousedown on a blank part of `#lb-cal` is default-prevented, so focus stays in it, and a
  key with focus on `<body>` while it is open puts focus back (`_lbCalFocusActive`). `_lbCalFitHeight` caps its height to the
  room under `_topbarSafeTop()` (a phone held sideways) and it scrolls inside. The whole-box Date Created button
  (`.lb-cal-whole`) applies only under `(pointer: coarse) and (hover: none)`: a narrow mouse window is `is-mobile` too and keeps typing.
- **The Modifiers menu** (AOI Overlays, Blend Zones, Dead Space, Free Position, Fit Canvas) opens from the MODIFIERS button
  on each preset tile only. The status-bar button that also opened it is now a greyed-out **Educator** placeholder
  (`#tb-educator`, disabled) for a future build. The switches are one view state for the whole app on this computer: not per
  preset, not in the show file, kept between launches and through New Show / opening a show (16lh-mods, Omar 2026-10-08 "Remember all
  Modifiers"; until then `loadAdvSettings` turned them all OFF at every launch, a 2026-06-02 decision). The phone still starts them off.
- **Dead Space feet: 16 PPI by default, 1 foot = 192 px** (owner 2026-09-21: the most common LED tile is 192 px per foot;
  it was 96 PPI / 1152 px). `_PPI`, the `setA11yPPI` fallback, `resetA11y` and the Help text all say 16 / 192. A PPI the
  user stored (`localStorage lookbook_a11y_settings`, `s.ppi`) is KEPT by `_loadPPI`: never migrate it. The left / right
  read-out drawn by `_rcDeadVis` STACKS (PX over FT) only when the gap is narrower than the one-line read-out: on screen that
  is a fixed 132 px (144 with the large-gap mark), printed it is text (44 px + 6 px a character; the Look Book passes
  `_print`). The Advanced zoom is a CSS scale of the whole tile, so zooming never changes the choice. Inline styles only:
  CSS rules with `dead-` in the selector are copied into every exported Look Book. Top / bottom gaps are left as they were.
- **Before building anything the owner recommends, check it against the rules already in place** (this section, the
  manual, the build log) and TELL HIM FIRST when it would break one or change something that was put in on purpose
  (example: the arrow-key resize of a destination was an accessibility feature added 2026-06-01, not an accident).
- **The narrow preset header (round 16kt, owner rule 2026-09-22).** When the TILE cannot give the layer strip the width it
  asks for (`--lsw`, written on `.lb-lslot` by `_lsStripHTML`), `_lbnSync` walks the header down the owner's ladder with four
  cumulative classes on `.preset-row`: `lbn-s1` the MODIFIERS button drops its word (the app's own icon-only state —
  `font-size:0`, 9 px side padding — which also has to lift the 150 px floor `.del-btn[onclick*="toggleAdvancedMenu"]` pins on
  it), `lbn-s2` pins Notes and the preset name at half (90 px and 79 px — on the Advanced page Notes may already be under 180 px before this, because the app's own `flex:0 1000 auto` lets it slide 180→90 there), `lbn-s3` Notes goes, `lbn-s4` the name goes. `.p-code`
  and the strip are never hidden and never shrunk; past step 4 the strip scrolls inside itself as before. `_lbnSync` resets
  every row to step 0 and walks UP, so the step is a pure function of the tile's width and the layer count — no hysteresis, the
  same width always gives the same answer going down and coming back up. It measures with `body.lbn-measuring` on, which takes `transition` off `.preset-header` and everything inside it for the length of the pass — without that it reads back widths that are still animating (`.p-name` is `transition:all .15s`, `.del-btn` `.18s`), which made the first cut of this change climb a rung further than it needed and give a different answer at the same width after an ordinary edit. Rungs 0 and 1 add nothing at all to the Notes box, so rung 0 is the header the build drew before the ladder existed. It runs from `renderCanvas` and `renderFullscreen`
  (same frame, before paint) and from a ResizeObserver on `#canvas-area` and `#fs-viewport` — both sized by the window and the
  side panels, NEVER by their contents, which is what stops the observer feeding itself. NOT a container query: the step
  depends on `--lsw`, which is the layer count (146 px at 4 layers, 382 at 12, 958 at 30, 1278 at 40, measured on the General Session example), and a `@container` condition
  cannot read a custom property. All lengths read are LAYOUT lengths, so the Advanced page's zoom (a transform on `#fs-world`)
  magnifies the tile without moving the ladder, and the narrower Advanced tile steps down sooner than Simple on its own.
  Note `#fs-canvas` is shrink-to-fit, so once the tile is narrow enough for the HEADER's own
  max-content to be what sizes the row, the rung changes the tile's width too: measured at 1440 the header is 826 px at
  every rung, at 1340 it is 779 px at rung 0 and 726 px from rung 1 on, and at 1260 it is 779 / 687 / 660 / 660 / 660
  px at rungs 0-4 (the 660 floor is `renderFullscreen`'s `tileW = max(640, fs-viewport.clientWidth - 52)` plus the
  tile's padding). `fsFitScreen` then re-fits. On Simple the row is min-width driven and does not move at all.
  The patch is CSS + `_lbnSync` only — `_rcPresetRow` is byte-for-byte unchanged, so no export or preset card can drift.
- **16lh-fit** (r16lp F1, Omar 2026-10-08: "the whole point in Video Preset is i can see what the whole preset looks like ... i always want
  to ideally see the full preset in view"; his answer "Whole preset in view"; on top of the v0.8.3 page ab6a9a0d; search `16lh-fit`).
  Simple's `vMetrics()` returns `sc = min(scByW, scByH)`: scByW is 16iq's `(aw-56)/canvasW` (the canvas fills the width), scByH makes ONE
  tile (header + canvas + AUX band + AUX pills) fit `#canvas-area`'s visible height less its padding and a tile's 12 px bottom margin
  (so one tile never scrolls). It REVERSES 16iq (2026-09-15, "fill left to right") where the two conflict, and brings back the
  2026-06-15 intent with REAL heights instead of the old 96 px / 1.55 guess: `_wpfMeasure` reads every tile just drawn: a = row height -
  canvas height - AUX boxes (what does not scale: header, borders, paddings, the pills, the band's gaps), k = AUX boxes / sc (the boxes
  are half a destination, so they scale; one wrapped line = its tallest box); the tallest tile decides. `renderCanvas` → `_wpfDraw`
  draws, measures and draws again until the scale settles (a few passes at most, before paint); `_wpfFit.lim` remembers per area the
  smallest scale that ran over and the largest that fitted (the AUX band can wrap onto one more line than the model at a boundary, more
  so under the 80 px canvas-width floor) and tries half way between them, so the result always fits when any tried scale fitted and
  does not flicker between draws. The scale never goes under a 40 px tall canvas (the canvas box's own floor): a page too short even
  for that (in the gate's 1440 x 813 page, the panel at 480 px leaves 92 px for a 136 px header + pills) scrolls as before.
  `vMetrics` then returns EXACTLY the drawn scale (`_wpfFit.drawn`, keyed by area width / height and canvas size): the destination drag
  (sc passed at mousedown), `startResize`'s `_vmLock` and the layer drag (the box's drawn size) all map the pointer as before. A narrower
  canvas sits centred by inline `margin-left` on `.screens-visual` and `.dsm-visual-row`, and the tile keeps its 16iq width (inline
  `min-width`), so the header, `_lbnSync`'s ladder and the Actions place are exactly as before. While `_vmLock` or `_homeDragSafety` is
  held the centring is frozen (a canvas that grows during the drag grows to the right, the handle stays under the pointer); one re-fit
  follows the release. A ResizeObserver on `#canvas-area` (`_wpfWatch`) re-fits when the area changes size without a draw: the table
  panel animates its height 0.2 s after Collapse / Expand and a splitter drag (the old `render()` calls read the height mid-animation).
  A re-fit at another scale keeps the tile that was at the top of a scrolled area at the top (`lastSc`; the tiles now change height
  with the area, so the same scrollTop would show another preset).
  Not changed: the Advanced page (16ir `fsFitScreen`), the phone (`is-mobile` keeps 16iq exactly; frozen), the Look Book (its own `sc`),
  `_rcPresetRow`, renderDSMVisual. Known and left alone (not 16lh-fit): a FAST splitter drag released at once snaps back, because
  `startPanelResize`'s up() snaps on `offsetHeight` read mid-animation (v0.8.3 does the same). Help: the Canvas row says how a tile is
  sized. Checks: new F1-1 .. F1-4. Snapshots unchanged.
- **The layer strip and its ghost view (round 16ks, owner decision 10).** Every preset header (`_rcPresetRow`, so Simple and the Advanced tile)
  carries one pill between Notes and Actions: BG, L1 … Ln (`getLayerNums`, the table's L columns) for the destination picked in THAT preset
  (`_lsPicked`: `selLayer`, else an open `#layer-panel`, else `sel`). Amber = assigned, grey = empty, slow pulse = the box the user is on. A filled Ln
  calls `layerChipClick` (never a second selection path), BG picks the destination itself (the first-click branch of `screenClick`, never the
  toggle), an empty Ln goes through `_homeOpenDropdown`. `_lsGhost` ({pid,sid,n}) is EDITOR-ONLY view state: layers above n get the class
  `lb-ghost` (15 %, click-through) on the live DOM of `#canvas-area` / `#fs-canvas` only, put there after every redraw by a MutationObserver. It is
  never emitted by `_rcChip`, so the Look Book, the preset cards, the phone picture and the Display clone cannot carry it; it is not in
  `getProjectState`, not an undo step, never marks the show unsaved, never touches a layer's Level. It follows the pick on the same destination and
  ends on another destination, a cleared pick, empty canvas, Escape, or a page change (`_vpSyncTabs`, `_topbarSetActiveView`). A plain canvas pick
  never starts it. The pill lives inside today's flex:1 spacer, absolutely placed, so it can never widen the header or move Actions; it scrolls
  inside itself. Do NOT give it `scrollbar-width:thin`: in Chrome 14x a scrolled scroller with it stops hit-testing its children. The phone gets the
  old empty spacer. `.screen-res` now starts with the top-most displayed layer (`_lsTopTag`: "L3 · 1920x1080", "BG · …", nothing on an empty
  destination); it prints in the Look Book and shows on Display on purpose. There is no layer on / off switch today (`p.active` stays empty);
  `_lsLayerOff` is the one place that would read it.
  Fix round (16ks, after the attack): (1) in `#fs-canvas` only, the header's Notes group shrinks first (180 → 90 px, `flex:0 1000 auto`) and the
  slot asks for `--lsw` (`_lsNeed`); flex-basis is not part of the header's intrinsic width, so the row width and Actions never move. The gate check
  compares the header with and without those rules. (2) `_lsHold`: a click inside the ghost's own `.screen-box` holds the ghost for 500 ms when the
  pick was let go, so the second click and the dblclick of a double-click still pass through the faded layers (Destination Properties for the
  destination; on the Advanced tile the second click on the picked layer reaches that layer, not the full-screen one above). Any key, a click
  elsewhere and `_lsGhostEnd` drop the hold. An open `#screen-panel` counts in `_lsPicked` (last, after `sel`). (3) `_lsWheel` only takes the wheel
  while the pill can scroll that way; on `#fs-canvas` it always takes it (the viewport would zoom). (4) the pulse (`on` in `_lsState`) follows an
  open `#layer-panel` on the same destination. (5) a ghost that has faded something (`had`) ends when the destination has no layer left
  (`_lsAnyLayer`): Reset window › Reset Layers.
- The BG is a layer: `selLayer.n === 0` everywhere; its media, look and crop live in `layerMedia[sid][0]`.
- A layer window is the picture: Size (px) and Scale (% of the cropped source) are one thing; the aspect lock
  (`_lfxLock`, default on) keeps the shape; unlocked = stretch. No push-in zoom; a push-in is a tighter source crop.
- Router tile = video hub: `outputs[o].assignedInput` is the matrix; the routed input's name and ID follow through
  the output to the next device. Switcher tiles have `#·Source·ID` per side; ID = the output point (PRIMARY, OUT 2, BKP).
- A source rename runs through `_sysApplyGlobalRename` and reaches presets, library, Wire pages and thumbnails.
- Clip speed is a menu of fixed steps (`_FS_SPEED_STEPS`: 0, 1.0, 1.25, 1.5, 2.0, 3.0), stored as a percentage in
  `layerMedia.speed`; 0 is a real value (still frame), so never write `speed||100`. `_fsRateOf(lm)` is the one place a
  stored speed becomes a playback rate. An older show's odd value stays listed until it is changed.
- Wire cables are always orthogonal; there is no style choice anywhere, including the Look Book export window.
- No accidental overlaps (owner rule, 2026-09-21): a destination never lands on another one, Simple or Advanced, unless the user came
  through a blend control. Any code that writes a destination position, size or rotation outside a blend control brackets itself with
  `const t=_ovlBegin();` ... `_ovlEnd(t);`. A NEW overlapping pair in any preset is BLOCKED while Blend Zones and Free
  Position are both off (owner, 2026-09-21: "if its off that isnt an option, unless they are in FREE GRID then you need to ask"): the
  pre-action snapshot comes back, no undo step, one alert "Destinations can't overlap". With Free Position on, or Blend Zones on, it
  raises "Create Blend Zone?"; Cancel restores the pre-action snapshot and drops the undo step. The one geometric test is `_overlapPairsForPreset(p)`. Never call the guard on load.
- Preset Reset (owner rule, 2026-09-21): the Reset on a preset header brings THAT preset back to what Quick Setup creates, and asks
  first how far back (Reset All / Destinations / Layers / AUX, all ticked by default; the three lines are disjoint groups of per-preset
  fields, table in CLAUDE.md `_PRESET_RESET_FIELDS`). One undo step for the whole reset; nothing to do = greyed button, no step. It only
  ever writes the one preset: resetting P01 does not reach later presets, and show-wide values (destination size, the name / colour /
  rotation set on P01, AUX name / size, and P01's own `bgNames` / `dsmType` maps, which the app reads show-wide) are never touched; on P01
  the window's sentences say what stays and where to change it. The result is a clean strip, so the no-overlap guard is not involved.
  Destination Properties keeps its own quick "Reset Preset Layout" (strip only, no question).
- THE BOTTOM BAR IS ON EVERY PAGE (owner's decision 6, 2026-09-21), the way the top bar is. `--bottombar-h` (declared on `html`, 28 px; 0 for
  `body.is-mobile`, which has no bar) is the bar's height AND the gap the Advanced page (`#fs-overlay`), Wire (`#wire-overlay`) and I/O Patch
  (`.sys-overlay`) leave at the bottom: `bottom:var(--bottombar-h)`. A new full-page view must do the same. The bar is not positioned, so any
  fixed pop-up near the bottom edge draws OVER it, never behind it. Wire has no bottom strip any more: the Advanced-only I/O Tools button is
  drawn by `_wireRenderStyleBar` into `#wire-io-float` (a sibling of the scroller, outside `#wire-diagram`, so no export sees it); the phone
  keeps `#wire-style-bar-top`. TRAP: the Wire export copies every CSS rule whose selector STARTS with `:root` or `#wire-overlay` into the
  exported sheet and the Look Book, so page-only CSS must not start with either (that is why the variable sits on `html`).
- Undo restores DATA, never VIEW (owner's decision 2026-09-21: Undo / Redo NEVER change Simple / Advanced, open page tabs, zoom, pan,
  tool, folded panes, which page is open). THE ONE LIST of view keys is `_LB_VIEW_KEYS`, next to `_snapshot()`: `wireSettings`
  (wireView, wireStyle, panes, rpanes, panelCollapse, tool, zoom, alignPanelPos), `ioAdvanced` (view, page), `eachPreset` (minimized)
  and `wireSettingsUndoOnly` (sheet: the print sheet size lights Save but has never been an undo step). Three readers, no copies:
  `_dirtyStateString` (through the alias `_LB_DIRTY_VIEW_KEYS`), the undo safety net (`_lbUNStrip`, alias `_LB_UN_VIEW_KEYS`) and
  `_snapshot` / `_lbRestoreData`. A new view setting goes into that list and nowhere else, and a view switch never calls `pushUndo()`.
  The open Wire page tab (`wireAdvanced._activePageId`) cannot be a list entry, because the open page's tiles sit on `wireAdvanced`
  itself: it stays in the snapshot; after a restore the user's own tab is opened again (`_lbWirePageOpen`, the data half of
  `_wireSwitchPage`, run through `_lbNotAChange` so Undo back to the saved show reads clean from any tab), or the tab in front of it when
  that page is gone. `_lbRestoreData` (doUndo / doRedo) reads the view with `_lbViewStateGet()`, writes the data, puts the view back with
  `_lbViewStateApply()`; the `wireSettings` data keys are written IN PLACE in the key order the live object has (keeps the phone's Wire
  override attached, and the saved file reads the same again). Building page 1 on the first switch to Advanced is data, so it is a
  step (Wire: inside `_wireAdvSeedFromSimple`; I/O: `_ioSetViewNow` via `pushUndoFrom`, with `_lbKeepIfLooking()` where `pushUndo` used to run).
- An Undo press never does nothing. ONE rule, no local fixes: a step whose snapshot is the same show as the one on screen
  (`_lbSameShow`: text first, and blind to the open Wire page tab when the two were taken on different tabs) is (a) never stacked on
  an equal one (`pushUndo` / `pushUndoFrom`), (b) dropped once the action has settled (`_lbUndoTidy` -> `_lbDropEmptySteps`, called by
  the undo safety net at the end of every gesture; not while a press is held or a question is open), (c) skipped by `doUndo` /
  `doRedo`, and (d) `_syncUndoButtons` lights a button only when some step differs from the show as it stands. So an action may
  call `pushUndo()` before it knows whether anything will change, PROVIDED the change follows in the same gesture. Work that finishes
  later (a file being read) records its step when it LANDS, straight before the write: `_fsImportFiles` hands `_fsImportOne` a
  one-shot `land()` for that. `pushUndo` remembers the Redo history it clears (`_lbRedoKept`); when its step is dropped as empty and
  nothing else happened, Redo comes back. The x on an empty spare page tab touches no data (`_lbCloseChangesNothing`). Do not count
  steps with `_undoStack.length` deltas around an action that may change nothing.   <!-- 16ks-undo-docs -->
- I/O TOOLS FLOAT, THE RULES (round 16ks fix). `_wireIoFloatReserve()` is the band at the bottom of the drawing area that belongs to the
  button (its height + the 20 px under it + 12 px; 0 when it is not shown: Simple, the phone). `_wireZoomFit` takes it off the height it fits
  into and `_wireScrollToContentCenter` centres in the space above it, so anything that fits a drawing must go through those two. After a Fit
  `_wireIoFloatClearBottom` handles the drawing that is too tall even at the 25 % floor (lowest tile above the button, overflow off the top),
  and the five I/O Tools add functions call `_wireZoomFit(newTileId)` so `_wireIoFloatClearTile` scrolls the new tile into view above the
  button. A NEW add function must pass its id the same way. `_wireIoFloatPlace` centres the button on `_wireVisibleGap()` (between the two
  side panes as they are drawn NOW); one ResizeObserver (`_wireIoFloatWatch`, armed by the first `_wireRender`) keeps it there. It sets an
  inline `left`, no CSS rule, so nothing reaches an export.
- `--toolbar-h` FOLLOWS THE TOOLBAR (round 16ks fix). When `resize` fires the toolbar is still wrapped the old way and settles a frame later,
  so one measurement in the resize listener left the variable stale (Wire / I/O Patch / the Advanced page started 66 px too low after 1440 to
  1100). `_lbToolbarWatch` (a ResizeObserver on `#toolbar`, armed on load) calls `_topbarMeasureHeight` whenever the height changes; the resize
  listener also measures again on the next two frames and after 300 ms. Never cache the toolbar height anywhere else.
- WAYFINDING ON THE ADVANCED PAGE (owner decision 19, round 16kt, patch marker `16kt-way`). Four rules, in the `_way*` block in front of
  `fsSwitchPreset`. (1) Every route to + Preset goes through `actions.addPreset()`, which calls `_wayAfterAdd()` when a preset
  was really added: with the Advanced page open the new preset is OPENED there (`fsSwitchPreset`, so `fsFitScreen` centres it)
  and `_wayCardIntoView` scrolls its card into the list by that list's own `scrollTop` (never `scrollIntoView`, which also
  scrolls the Simple canvas behind the page). (2) From Wire or I/O Patch it draws `_wayNote('P06 added')`, the only toast the
  app has: ONE body-level pill, `pointer-events:none`, never focused, removed by its own Web Animation. Keep it at body level
  and out of `#canvas-area`, `#fs-canvas` and `#wire-diagram`, or an export will pick it up. (3) 1 to 9 pick a preset: Simple
  scrolls to it, Advanced opens it (`_wayPresetKey`, called inside the Advanced key handler's own text-box guard). Simple's
  branch stands down while `fsPresetId` is set, so one key is one action. (4) The crumb trail and the ◀ Preset button are
  pinned by ONE sticky rule on `#fs-toolbar>.fs-crumb` (desktop only); its side margins and flat shadow cover the scroller's
  10 px padding, because a sticky box stops at the scroller's content box. None of the four writes show data, pushes an undo
  step or lights Save: which preset is open is view state.
- A new router / switcher is placed by `_wireAdvFreeSpot` (never on another tile); a tile that grows pushes the tiles
  stacked under it down (`_wireAdvPushBelow`).
- THE NAME: the product is "AV Look Book". The page's `<title>` and every `document.title` still end in
  " — Look Book Builder" ON PURPOSE: installed desktop shells strip that exact ending to name a show in Recents
  (`electron/main.js`, `page-title-updated`) and Mac shells cannot self-update. Do not change the ending until a shell
  that accepts both has been out long enough. The file name `lookbook_builder.html` is load-bearing too (content
  updater URL, release workflow, `copy-html`).
- THE WORD "ADVANCED": on screen it means ONLY the Simple / Advanced switch (Video Presets, Wire, I/O Patch, Layer panel).
  The gear menu on a preset tile is **Modifiers** (renamed 2026-09-21; the status-bar copy of it became the greyed-out Educator placeholder the same day). Code names keep `adv` on
  purpose: `toggleAdvancedMenu`, `closeAdvancedMenu`, `actions.advancedMenu`, `toggleAdvFeature`, `#adv-menu`, `#tb-adv`,
  `.adv-item`, `data-adv`, `adv-hide-*`, `adv-free-position`, `lookbook_adv_settings`. The four switches are body classes:
  one state for every preset on this computer (kept between launches and through New Show since 16lh-mods; the phone clears it on
  every load and on New Show as before), never in the show file, no undo step. Fit Canvas is the only item that edits the show (one undo step; tile = that preset, Advanced page = the
  open preset, status bar = every preset).
- Exports list the BG like a layer (`BG: name (detail)`); a BG whose picture is a library clip resolves to that clip. A BG WITHOUT a name
  prints what the app shows (16lh-bgtxt): `Image` for a picture, `Color #rrggbb` for a colour, the dash when none (`_bgPrintName`).
- I/O PATCH NOTES ARE PER ROW (owner decision 30, 2026-09-22). A source row shows and edits `sources[].notes` (`_sysGetSourceMeta` /
  `_sysSetSourceMeta`), a destination row `screens[].notes`, an AUX row `dsms[].notes`, in the Simple patch, the Video I-O Excel tab and
  the Look Book's Sources page alike (Advanced page 1 always held the source's own note). The old rule that a source which is a BG
  somewhere shows and writes the first BG destination's note is retired: LOGO's note rewrote all three LED walls. Never route a
  source's note through `_sysFindBGAssignments` again; that helper stays for Add Source's automatic BG placement only.
- **I/O Patch small rules (decision 33, 2026-09-22, build 16kt).** (1) The multiviewer row on the Simple patch is a name box
  (`_sysRowHtml`, kind `mv`, same branch as `dest` / `aux`): its rename goes through the shared blur handler -> `pushUndo` ->
  `_sysSetMeta('mv',id,'name')` -> `_lbRenamedDest` (Advanced page 1 + Wire follow in the same step). (2) "Set for all" > Type >
  "Custom..." never turns every row into an empty box: `_sysAllCustomAsk` swaps the Set-for-all chip for ONE inline
  `.sys-type-input` (kind `src-all` / `dst-all` / `adv*-all`), `_sysAllCustomCommit` (the type-box blur handler) feeds the typed
  name to `_sysApplyToAll` / `_ioAdvApplyToAll` as `{value:'Custom',customName}` (one undo step) and remembers it; empty or
  Escape = the kept chip goes back in place (`_sysAllCustomBack`), nothing written, no redraw; a commit writes the data first
  and redraws through `_sysRenderAfterPress` (at once from the keyboard; after the press that took the focus when a pointer
  is down, so the click that left the box still lands: the Advanced toggle, a row's chip, a name box). A rename follows its
  own kind: `_lbRenamedDest(old,new,kind)` -> `_ioAdvRenameTwin('mv' | 'dest')` (`_ioAdvTwinRows`: 'mv' = page-1 mvs, 'dest'
  = page-1 dests, 'dst' = both, kept for the Delete paths); the name menu's "Used in this show" lists destination names for
  a destination and multiviewer names for a multiviewer (`_sysBuildDstNameOptions(kind)`). Reset on a row whose connector /
  resolution / note are already empty changes nothing (`_sysRowResetNeeded`): no write, no unsaved mark, no undo step.
  (3) The Custom Resolution window (`_sysOpenCustomResModal`, every caller) gates Save
  with `_sysCfGate(w,h)` from `recalc()`: Save disabled + `#sys-cf-hint` while Width or Height is blank or 0. No `alert()` in
  I/O Patch windows; the one left in the page is the Excel export failure.
- **I/O Patch Simple is a CARD GRID** (owner, 2026-09-27, build 16ky; search `16ky-iogrid`; his pictures: Blackmagic Videohub
  next to his mock-ups). `_sysRender` draws it last (`_iogRender()` into `#io-grid`, before the phone hook); the old table code above it
  in `_sysRender` still runs and draws nothing (its containers `#sys-src-rows` / `#sys-dst-rows` / `#sys-mv-zone` are gone). Four
  sections (src, dst = screens + ioDests, aux = dsms, mv), each opening with an add card (since 16la-wire-mv the add cards END
  a section and complete its last row, see that entry; `.fs-src.fs-src-add.iog-add`, the Video
  Presets Advanced add card) -> `_iogAdd` = the old Add buttons (`_sysAddSource`, `_sysAddDestination` (since 16ky-r2b ALWAYS
  the Globally path: `_iogAdd('dst')` sets `_sysScope.dst` to global around it and puts it back; no `#sys-scope-dst` in the grid), `_sysAddAUX`, `_sysAddMV`; the two without an undo step are wrapped in `_sysWithUndo`). A card is Wire's
  side-panel card: the same classes and Wire's own functions for the picture (`_wireUploadThumbnail`, keys src: / dst: / dsm: only:
  the loader rewrites any other prefix, so a multiviewer or I/O-only card takes no picture), the colour row and the Cable Type button
  (`_wireCableBtnHTML` WITHOUT data-wire-origin, so a pick is the I/O Patch's own: `_sysWithUndo`, `_sysConnAsk`). Wire's card CSS
  reaches the grid through `_iogCloneWireCss` (a run-time copy of every `#wire-overlay .wire-<card part>` rule for `#io-grid`, into
  `<style id="iog-wire-css">`): NEVER add `#io-grid` parts to `#wire-overlay` rules or `:root` rules by hand, and keep
  blend / overlap / dead- / aoi / screen- / chip- names out of the grid's selectors (the Wire export and the Look Book copy those).
  The Simple table's controls sit on the card with their old classes and data-sys-* (`.sys-name-input` + `.sys-name-chev`,
  `.sys-icon-btn` reset / delete, `.sys-warn-pill`; since 16ky-r2 NO Type chip and NO `.sys-notes-input` on a card, see below), so every delegated handler and setter is
  the one the table used and page 1 follows as before. The S0 / D0 bar is `.iog-all.sys-row-global` (`_sysAllCustomAsk` looks for
  that class). A Wire card function ends in `_wireRender()`: its first line calls `_iogAfterWire()`, which redraws the grid on the
  next tick when Wire is closed and the I/O Patch is open. `_iogRender` keeps the focus (the same control of the same card, the text
  being typed; the box the focus was moving INTO gets its text selected, as a Tab leaves it, like the table's `_sysRefocusTwin`)
  and waits for a press that started inside the grid (`_sysRenderAfterPress`). The grid's Help sentences sit in I/O Patch › What it
  is: keep I/O Patch › Edit a row short (a flows check reads its first 900 characters). Menus opened from the grid take the
  Wire card's compact look (`wire-fit`) and walk with the keys (the capture keydown listener beside `_iogRender`). Advanced rows:
  `_sysRowHtml({mini})` draws `_iogMiniFor(kind,row,num)` (the item's colour or picture by NAME, the number under it) in place of
  the badge. REBASE NOTE (16kx backdrop): a kind of destination that must stay out of the grid is filtered in `_iogDests()` only.
  The flows probe reads a Simple "row" as the card (`ioSimRows` / `ioSimAll` / `ioSimIn` / `ioSimCell`, marked `16ky-iogrid:
  ADAPTED`): the checks keep their names and pass on the table too.
- **I/O Patch Simple cards: name, resolution, cable type only** (owner, 2026-09-27, build 16ky-r2; search `16ky-r2`). "this should
  stay simple just name resolution and cable type": `_iogCardHTML` draws no Type and no notes (`_iogTypeHTML` is gone) and the
  S0 / D0 bars (`_iogAllHTML`) hold Connector and Resolution only. Type and Notes are edited on the Advanced pages only (their table,
  Set-for-all rows, data, undo and the exports are untouched). NEVER clear or rewrite a stored Type or note because Simple does not
  show it. A screen becomes a Backdrop (16kx) from the Advanced Type column or Quick Setup, never from a Simple card. The flows
  checks that set or read a Type or a note on a Simple row do it on the item's Advanced page-1 row (`r2Adv` / `r2Row` / `r2P1` /
  `r2Drawn`, marked `16ky-r2: ADAPTED`); names and expectations kept.
- **I/O Patch Simple titles: own Set for all, Remove, the multiviewer picture** (owner, 2026-09-27, build 16ky-r2b; search
  `16ky-r2b`). + Add destination always adds a real destination (no Globally / Only Here switch; `_iogScopeHTML` is gone; `_sysSetScope`,
  `_sysUpdateScopePill` and the Only Here branches of `_sysAddDestination` and of the source rename / remove are kept on purpose
  although nothing sets `_sysScope` to 'local' any more, 16ky-r4fix: remove them together if the switch never comes back); + Add
  source stays I/O-only (16jh). Every section title ends with − Remove (`_iogRmHTML`): Destinations' is `_iogRmDest()` =
  `_sysOpenRemoveDestModal('dst')` (the same window, filtered: `_iogDests()` destinations + I/O-only, never AUX; called without
  an argument it lists what it always listed), AUX / DSM's is `_sysOpenRemoveAUXModal`. Every section has its own Set for all
  bar (`_IOG_ALL`: S0 src-all, D0 dst-all, A0 aux-all, M0 mv-all), Connector + Resolution only; D0 NO LONGER reaches the
  AUX / DSM outputs (the dsms line of `_sysApplyToAll`'s apply is gone); A0 / M0 go through `_iogApplyOut`, which writes each
  card with `_sysSetMeta` (the setter of a card's own pick), inside `_sysApplyToAll`'s one undo step. The multiviewer picture is
  `_IOG_MV_PIC` (Omar's 12_mv.png, area-averaged to 224 x 126, a PNG data URI): the Simple multiviewer card (`c.fixedPic`, no
  MV tag, no upload) and every Advanced multiviewer row's mini (`_iogMiniFor`), fitted with object-fit:contain on black. NEVER
  give it to another kind, and keep it out of the Look Book, the Wire sheets and the phone (since 16la-wire-mv it is picture 1
  of `_IOG_MV_PICS`, see that entry). Any list of destinations the grid
  builds goes through `_iogDests()` (16kx: a backdrop never shows). Flows checks: 16ky C and "Connector 16kw: Set for all ›
  Connector › Custom…" are RENAMED in place (their old expectations were the switch and D0 reaching AUX); two checks are
  `16ky-r2b: ADAPTED` (names and expectations kept).
- **I/O Patch Advanced page 1: a Type or note of a show item IS the item's own** (owner, 2026-09-27 ~21:40, build 16ky-r3;
  search `16ky-r3`). "Yes, page 1 sets it". `_ioP1Map(pg)` maps each page-1 row page 1 COPIED from the show (`fromShow`, not
  `gone`) to its item, by its own place among the rows of its name (screens without backdrops, `dsms`, non-`fromAdv` `ioDests`:
  the order page 1 is built in, 16kx-r2fix's rule; sources by name, a `fromAdv` source excluded; a row with a 16kt twin excluded).
  Page 1 -> item: `_ioP1ToShow(row, fields)` writes `type` / `deviceType` / `customType` / `notes` inside `_ioAdvTwinWrite` (page
  1's `seedAsked` moves along, so no "Simple changed" question), called by the Advanced row setter (`_sysSetMetaNow`, adv
  kinds), the Advanced Reset (the note) and `_ioAdvApplyToAll` (Type), in the edit's own undo step; a destination's note
  redraws the Video Presets table. Item -> page 1: `_ioP1Follow(pg)` at the end of `_ioAdvFollowShow` (every I/O Patch draw
  and the I/O Excel export), `_lbNotAChange` + `_ioAdvNetRebase` like the ghost rows: the SHOW'S value wins (an older file
  prints nothing new in the Look Book or the Video I-O tab; measured: 0 disagreeing rows in a real show and the three examples).
  Hand-typed page-1 rows keep the 16kt / 16ji twin rules; pages 2+ are untouched (`_ioP1Map` holds page-1 rows only; a copied
  page's rows are other objects with the same ids). (I) `_bdTypeOpts` also offers Backdrop when the trigger is `adv-dst` and
  `_ioP1Screen(id)` finds a real screen (page 1 open, the row maps to a non-backdrop screen); `_sysHandlePickCore`'s adv branch
  sends that pick to `_bdAskMake(screen.id)` and NEVER writes 'Backdrop' as a row's Type. (G) Reset on a Simple card
  (`_sysRowReset` src / dest / aux / mv, `_sysRowResetNeeded`, the iodest branch) clears the connector and a source's
  resolution only; its window says exactly that. (H) the MV delete window names + Add multiviewer. The grid numbers a
  destination card by `_bdNo(s)` (16kx-r3: without the backdrops), as the Video I-O tab and the phone do. Flows
  checks: the 16kx checks that made a backdrop from a Simple row's Type menu (`_bxMk`, `_bxRow`, `_bxTypeMenu`) go through
  page 1 (marked `16ky-r3: ADAPTED`); the checks whose expectation Omar's answers changed are renamed in place.
- **I/O Patch menus: Custom first, Clear second** (owner, 2026-09-25, build 16kw; search `16kw-menus`). Every menu with a Custom
  entry AND a Clear entry reads Custom… first, — Clear — second, then its helper rows (Paste, Used in this show, the typed names)
  and the built-in list in its order. This REPLACES the 2026-09-14 "destructive items last" menu rule for Clear. Covered:
  Connector (`_sysConnOptions`, gained Custom…), Type (`_sysTypeOptions`, gained — Clear —: value '' through the ordinary
  pick path, so type / deviceType and customType are emptied in one undo step and the page-1 / Simple twin follows),
  Resolution (`_sysBuildResOptions`), on every row, the Set-for-all rows, the Advanced pages and the phone cards (all open
  through `_sysOpenDropdown`); `openSharedResPicker` puts its optional includeClear row second (the phone's I/O cards ask
  for it through `mbIoOpenRes`, 16kw-fix, which also marks a source card's own size). Left as they were, a question for the owner: menus with only one of the two (the name pickers' "Type your own
  name…", the shared picker where it has no Clear (Quick Setup, the Wire cards, the phone's Video Presets sheets), the Advanced layer Source "— none —",
  Wire's Custom router / switcher menu). A typed connector is stored as typed in `connectorType` (v0.4.0 reads it as plain
  text: a grey "empty"-looking pill, printed in the Excel, "Cable Type" on its Wire card), remembered in
  `customTypes.connectors` (created only when a name is remembered, never on read: a look must not light Save) and offered
  from that list plus every row's typed connector (`_sysInUseConns`). `_sysConnBuiltIn` maps a built-in's value or label
  in any spelling (case, spaces, - _ . / ( )) to the built-in value. `_sysConnAsk` swaps the pill for a `.sys-conn-ask`
  box (`data-sys-field="custom-conn"`; the delegated type-box blur handler skips it); `_sysConnCommit` writes through
  `_sysConnWrite` (the pick path's setters without its redraw) inside `_sysWithUndo`, then `_sysRenderAfterPress`, so the
  click that left the box still lands. `_sysClassifyConnector` returns 'custom' for any text that is not a built-in connector in
  some spelling (`_sysConnKnown`, 16kw-fix: a typed "Cat6 tactical" or "opticalCON fibre" is grey too): `.sys-pill.custom` is white; `_wireCableSpec` returns
  `_WIRE_CABLE_CUSTOM` (#9ca3af, solid, "Custom · no colour code"); the grey arrowhead `wire-arrow-custom` joins the SVG
  defs only while a typed connector is in the show (`_wireCustomConnInUse`), so every other drawing and Look Book is byte for
  byte as before; the drawing sheet's key prints "no colour code" on such a row; typed connectors sort after the built-in
  ones in the key. Wire's Cable Type menus (`data-wire-origin="1"`) kept `_SYS_CONNECTORS` until 16kw-r2 (below).
  **16kw-fix** (search `16kw-fix`): these I/O Patch menus open, when neither side of the header has room, on the larger side
  shortened to fit (`_sysMenuFitRoom`) instead of the `_menuPlace` fallback that covered the header. The connector box gives the focus
  back to the box it went to once its redraw is done (`_sysRefocusTwin`, through `_sysRenderAfterPress(after)`). A long typed
  name fits its key row: `_wireKeyFitLabel` on the printed sheet (smaller, then "…"), the Wire export key's words moved right
  of it, an ellipsis in the in-app key. On the phone a Type menu's grey note wraps beside its label (`:has(+ .item-meta)`).
  **16kw-r2** (owner, 2026-09-26; search `16kw-r2`). (1) Every menu opens at its TOP: `_sysMenuShowCurrent` and its call in
  `_sysOpenDropdown` are gone (the current value stays marked; a low one is a scroll down). `_sysMenuFitRoom` is placement,
  not scrolling, and stays. (2) Wire's Cable Type menus (cards `src` / `dest` / `aux`, custom cards `wcustom` / `wcustomd` /
  `wcustomm`, output points `wsp`, converter and switch ports `wdev`) open `_sysConnOptions()`: Custom…, — Clear —, the typed
  names, the list. Custom… there calls `_wireConnAsk`: a `.wire-conn-ask` box in the button's place, sized from it (no type
  attribute, so `_wireAdvTabKeep` leaves its Tab alone). `_wireConnCommit` applies the I/O rules (`_sysConnBuiltIn`,
  `_sysRememberConn`, one `_sysWithUndo` step) and `_wireConnWrite` stores it where each object keeps its cable type: the
  show's source / destination / AUX `connectorType` through `_sysConnWrite` (it IS the I/O Patch field; a source's
  `wireColor` follows), a custom card's `connectorType` (a custom source's `wireColor` follows), `portConns[k]` of a source
  tile, `conn` of a device port. The data is written at once; the redraw runs on the next tick through
  `_sysRenderAfterPress(after, redraw)` (scope `#wire-overlay`), which also re-glues an open Cable Type menu and reopens a
  Wire resolution ▼ that the leaving click opened; `_wireFocusSpot` / `_wireRefocusSpot` keep a Tab. In the 90-px
  `wire-fit` menu the CUSTOM… row drops its dot and tightens its caps so it reads whole. (3) An OUTPUT's Resolution ›
  — Clear — (`_sysResClearOff(kind)`: dest, aux, mv, iodest, dst-all, adv-dst, adv-mv, advdst-all, advmv-all) stays second
  with `.sys-dd-item.disabled` (opacity .45 and cursor default, the app's disabled look: 3.7:1 on the menu),
  `aria-disabled`, the title `_SYS_OUT_RES_CLEAR_TIP` ("An output's resolution is its size"), never `.selected`, and a
  click that does nothing (the menu stays open). The menu rows have no keyboard stops, so no key reaches it. The phone's
  sheet gets the same through `openSharedResPicker({clearOff})` from `mbIoOpenRes`. Sources keep a live Clear. Before
  16kw-r2 the multiviewer's Clear and the Advanced page rows' Clear DID empty their resolution; the owner's rule greys
  them too.
  **16kw-r3fix** (2026-09-27; search `16kw-r3fix`). Round-3 fixes, each reproduced first with real input. (a) Answer 4
  in the Details key: `_wireCableKeyHTML` (the on-screen key only) shows a typed connector's name in capitals (an inline
  text-transform; the tooltip keeps the typed spelling, as the Wire card's tooltip does) and merges typed rows without
  regard to capitals (`toLowerCase`, as the menus compare), their sources added up. `_wireCableTypesInUse` and the
  printed / exported key (`_wireLegendSVG`, the sheets) are unchanged: as typed, one row per spelling (a question for
  the owner). (b) Answer 4 on the phone: `.sys-pill.custom .pill-label{text-transform:uppercase}` (the desktop header
  style already uppercases every pill). (c) Answer 1 for a typed Type: a row is not redrawn when its `.sys-type-input`
  commits (the delegated blur handler), so the ▼ beside it kept the previous name in `data-sys-custom`, which
  `_sysOpenDropdown` reads to mark the row; the handler now writes the committed name there. The phone cards' ▼
  (`renderMobileMain`) had no `data-sys-custom` at all (Custom… was always marked) and now carries it. (d) Comments
  only: the greyed Clear's contrast note reads 3.7:1.
- **16kx-backdrop** (owner, 2026-09-27; search `16kx-backdrop`) and **16kx-r2** (his four answers, same day; search `16kx-r2`). A fifth
  destination Type, `deviceType` 'Backdrop' on a `screens[]` entry (in `_SYS_DEVICE_TYPES`), for a scenic piece between the screens that
  takes no video. Stored on the destination: `bdLin` / `bdHin` = Length / Height in whole INCHES (the truth; `_bdIn` rounds to the
  nearest inch, 3" to 500'; `_bdLi` / `_bdHi` also read a round-1 show's `bdL` / `bdH` decimal feet, which the first draw turns into
  inches as a not-an-edit), `bdImg` = ONE picture (a JPEG data URL, longest side 1600 px, quality .85, `_bdImgFromFile`), `bdWas` = the
  Type it had. Shown by `_bdFtIn` as 12' 6" (inches left off at zero) through `_bdSizeTxt` / `_bdLongTxt`; typed through `_bdParse`
  (12' 6", 12'6", 12' 6, 12 6, 12'-6", 12-6, 12', 12, 12.5, 150", 6 1/2", ft / in words, curly marks) in text boxes (`_bdFmtBox`).
  `w` / `h` = inches x `_pxPerFoot()` / 12, kept in step on every draw by `_bdSyncPx` (first line of `syncCanvasSize`,
  `_lbNotAChange` + `_ioAdvNetRebase`). A screen's first size is `_bdHalf(px)`: its pixels to the nearest half foot. Made only by
  Quick Setup's row switch (`_qsBd`, `_bdQsCtl`, `_bdQsToggle` writes BACKDROP into the name box via `_bdQsAutoName` and keeps what the row read in `_bdQsPrev`, so on-then-off before Build / Update gives the name and resolution back, `_bdQsUndoOn`, `_bdQsApply`, the
  question `_bdQsGate` in `confirmQSEdit`; `_bdQsWas` keeps the names the window opened with) and the I/O Patch Type menu of a real
  screen's row on Advanced PAGE 1 (`adv-dst`, `_ioP1Screen`, since 16ky-r3; the phone's `dest` card keeps it) (`_bdTypeOpts`, `_bdAskMake` -> `_bdConvert`: `_bdAutoName` over `_bdTaken`, one undo step). `_bdMake` strips `_BD_KEYS` (BG,
  layers and what they carry, AOI, EDID note, turn) from every preset, resizes (`_sysReflowAfterResize`) and opens the row if it
  overlapped (`_bdUnblend`); `_bdConverted` drops the presets' own names for it and calls `_bdDropAdv`: on every Wire Advanced page
  (`_wireAdvEachPage`) its `adst:` / `adp:` tiles and cables go, the `rop:` output rows that fed them are spliced out
  (`_bdReleaseOut`: later rows move up, wires remapped, `outC` - 1, `_wireAdvRouterRelabel`) only on the show's own switcher (`_bdShowHub`:
  kind switcher, no patch link, titled SWITCHER I/O or with the switcher's name from Wire, its first output rows cabled one each to
  show destination / AUX tiles in the show's order) and on a patch tile; any other router or switcher keeps its rows and the port is emptied in place (`_bdFreeOut`); a patch
  tile's row named after it goes, at its own place among rows of that name; its OWN `fromShow` rows go from the I/O Patch Advanced
  pages (page 1 also unflagged ones; rows match by name, so `_bdIoMine` keeps as many rows of the name as the show still has items
  of it and drops the one at its own place in page 1's build order, `_bdOwnRank`; Edit Show Info does not pass the new name of a
  destination turning into a backdrop to the rows, `_lbRenamedDest` is skipped for it); the open Wire page's parked copy follows
  the page (`_bdParkedFollows`); page 1's `seed` / `seedAsked` of both
  lose its entry (the I/O one at its own place, `_bdSeedAt`) and take the conversion's own source-order change (`_bdSeedDropWire` / `_bdSeedDropIo` with `_bdSrcParts`), so
  neither Advanced asks "Simple changed". `_bdUnmake` gives the Type back and keeps the name (a new destination for I/O and Wire).
  Drawn by `_bdBox` from `_rcScreenBox` (every canvas: Simple, Advanced tile, preset cards, phone, Look Book) with INLINE styles only,
  so the Look Book prints it and no stylesheet rule reaches `_pdfExtractCanvasCss` (its CSS classes are `lbbd-*`, app-only). The
  Canvas size leaves it out (`_bdCanvasReport`); `_bdDrawn` keeps the drawn extent for the canvases (`_bdDrawW` / `_bdDrawH`).
  Refused by the setters (`setL`, `setBgName`, `setPColor`, `setAOI`, `setRotationSmart`, `updateScreenSize`, `fsPanelScreenSize`,
  the layer panel, the colour window, `_fsDropTarget`), no layer strip (`_lsState`), never a blend (`_ovlEnd`, `_bdDragBlocked`).
  Left out with `_bdNoBd(list)` (the SAME array when there is no backdrop): every Wire `screens` read, the I/O Patch rows /
  counts / Excel / Remove list / check / Set for all / phone cards / Look Book I/O page, Outputs and pixels; the I/O Patch numbers were
  the canvas index (D1, D3; 16kx-r2fix), and are `_bdNo` since 16kx-r3 (below). `_bdParse` refuses (null) 12 inches or more after the feet,
  a minus and a size under 3" or over 500'; `_bdAutoName` returns capitals. **16kx-r2fix** (2026-09-27, search `16kx-r2fix`): these
  last points, after three reviews of 16kx-r2.
  Excel: xf 19 (grey text on FFE3E6EA) and 20 (header, white on FF9AA1AB). Destination Properties of a backdrop is `_bdProps`.
  Help: Quick Reference and Glossary rows.
- **16kx-r3** (owner, 2026-09-27 ~23:05, his answers to the backdrop questions; search `16kx-r3`). (J) A backdrop exists ONLY in
  the Video Presets: every destination / port / output count uses `_bdNoBd(screens)` (bottom bar DESTINATIONS, the Look Book cover
  and breakdown header, the Advanced header `fs-subtitle`, the phone's Dest cell, Quick Setup's summary via `_bdQsBdN`, the connectors
  in use `_sysInUseConns`, the I/O pre-export check). (K) NO NUMBER: `_bdNo(s)` = its place among the screens that are not
  backdrops (0 for a backdrop) is THE destination number everywhere: the grid cards, the hidden Simple rows, the Video I-O tab, Remove
  Destination, the Look Book's I/O page, breakdown slot and layer strip, the Advanced list and crumb (a backdrop reads BD), the phone's
  layer rows and I/O cards. Quick Setup's rows use `_bdQsNo(i)` / `_bdQsDef(i)` (labels `#qs-sr-no-i`, default names, refreshed by
  `_bdQsRenum` from `_bdQsRefresh`); a new screen's default name counts `_bdNoBd(screens)` (openModal, `_sysAddDestination`, the
  phone's + DEST). Names already given never change. (L) `_bdDropWirePage` collects the devices that sent the backdrop a cable
  (`_bdDevOf`: `dvi:` / `dvo:` / `device:`) and `_bdDropDevs` removes each one that then sends no cable anywhere, with all its cables,
  pushing the `rop:` outputs that fed it into the same feed list as a direct feed (a device before it is looked at the same way);
  `_bdShowHub` reads a row through converters (`_bdHubEnd`) and a backup input (`_bdHubTile`: `adp:<tile>:<n>` is its tile).
  (M) `_bdMake` keeps `bdWasW` / `bdWasH` (the screen's resolution) unless `o.fresh` (Quick Setup's new rows); `_bdUnmake` and Edit
  Show Info's switch off (`_bdQsToggle`, `qsRefreshAllResBtns`) give it back. (N) `duplicateScreen` names a backdrop's copy
  `_bdAutoName('', _bdTaken(null))`. (O) `_bdAskMake` always asks; `_bdAskText(list)` says it plainly (items carry `nm`, `L`, `H`),
  also in Edit Show Info's `_bdQsGate` (which still asks only when there is content). Flows checks K1 J1 L1 M1 N1 O1 H4, phone S; the
  16kx / 16ky checks whose expectation these answers changed are renamed in place (C, D, I, L, Q5, R1, R7, I1; phone P).
- **16ky-r4fix** (2026-09-28, the fixes after the round-4 attacks; search `16ky-r4fix`). A new or unnamed destination's default
  name is its number or the next free one, NEVER a name the show has: `_r4fDestName(n, taken)`; `_r4fNewDest()` = the count of
  `_bdNoBd(screens)` + 1 against `_bdTaken(null)` (openModal, `_sysAddDestination`, the phone's `mbAddDest`); `_bdQsDef(i)` walks
  Quick Setup's rows in order (the other rows' typed names and an earlier unnamed row's default are taken; a backdrop row defaults
  to the next free BACKDROP; in Edit Show Info the AUX / DSM, I/O-only, multiviewer and preset names are taken too), and
  `qsScreenNameChange` calls `_bdQsRenum` so the placeholders follow a typed name; `_bdQsToggle` switching a row off deletes
  `_qsBd[i]` BEFORE `_bdQsUndoOn`, so the other rows' auto names count it as a screen (the only backdrop left is BACKDROP again,
  16kx-r2fix R1). Quick Setup's screen-reader labels use
  `_r4fQsAria(i)` (destination N by `_bdQsNo`, or backdrop), refreshed by `_bdQsRenum`. Flows checks A1, A2; phone T.
- **16kz-answers** (owner, 2026-09-28 ~10:15, his answers to the questions left after 16ky; search `16kz-answers`). (A) Advanced
  PAGE 1's Destinations table: D0 sets the destination rows only, A0 (`advaux-all`, drawn by `_ioAdvGlobalRowHtml('aux')` just
  above the first AUX / DSM row in `_ioAdvTable`) the AUX / DSM rows; a row is AUX / DSM when `_ioP1Map` maps it to a show `dsms`
  entry (`_kzAdvAuxRows`, page 1 only); `_ioAdvApplyToAll` filters through `_kzAdvRowsFor`; pages 2+ have no A0 (one D0 for every
  row). (B) `_ioAdvOfferResync` also returns when `_kzTypeOnly(seed|seedAsked, now)`: the fingerprints differ ONLY in a Type
  (fields 2 / 3) of items page 1 follows (`_ioP1Map`); anything else, or an item page 1 does not follow, asks as before. (C) an
  output's name: `_kzOutTaken(self)` (every other screen incl. backdrops, AUX / DSM, I/O-only, multiviewer, and the other
  outputs' per-preset `screenName` / `dsmName`; lower case) and `_kzOutRenameBlocked` ("Name in use", the box back) guard the
  I/O name boxes (blur handler, the name ▼ picks, `_sysIoDestRename`, `_kzOutOf` finds the output or the page-1 row's mirrored
  item), the phone's `mbIoSet` / `mbSetDestName` / `mbSetDsmName`, `homeSetScreenName` (the table's Enter now preventDefaults so
  the Enter that commits does not also answer the alert), AUX Properties, and Quick Setup / Edit Show Info (`_kzQsNameCommit` on
  the box's change, `_kzQsGate` in `confirmQS` / `confirmQSEdit`; a row keeping its live name is not a rename). Internal writes
  (`_sysSetMeta`, a file) are NOT guarded: a show with two of a name opens as it is. (D) `_kzAuxName()` = the label + (count + 1)
  or the next free number (addDSM, `_sysAddAUX`, the phone's `mbAddAux`, Quick Setup / Edit Show Info). (E) the Remove Source
  window's number is the card's (`_sysDiscoverSources` index). (F) `_kzLastScreen`: `_bdTypeOpts` gives Backdrop `disabled` +
  `tip` (`_sysOpenDropdown` greys it like the outputs' Resolution Clear; the grid's key walk skips it), `_bdAskMake` refuses,
  `_bdQsToggle` refuses and `_bdQsCtl` / `_bdQsRenum` grey the only screen row's switch; `_kzQsGate` refuses an all-backdrop list
  (Edit Show Info of a show that already has no screen still updates). Deleting the last screen is NOT changed (a question).
  (G) `_kzQsLead()` = the first non-backdrop row: its label is All Destinations (+ the note, `#qs-sr-sd-i`), `qsGetRes`'s default,
  `qsApplyRes`'s cascade and the summary's base follow it; `_bdQsRenum` relabels row 0 too. Flows checks Z1..Z9, phone U V W;
  renamed in place (their expectation changed): R1 Set for all › Custom… (D0 on page 1), R2 the multiviewer rename, R3 Type 16kw
  Clear, R4 16kx-r2fix ONLY ITS OWN rows (opens a show that has two IMAG), R5 16ky-r2b Set for all rows, R6 16ky-r4fix A2.
- **16kz-refresh** (owner, 2026-09-28 ~10:35, his 12 / 13 / R1-R7 and the mirrored-card mockup; search `16kz-refresh`). (H) the
  Advanced page's pills are keyboard buttons (`tabindex=0 role=button aria-haspopup`, `_sysRowHtml` for `adv-*` kinds and
  `_ioAdvGlobalRowHtml`); the grid's capture keydown handler (open / walk / pick) now also serves `#io-adv`; `_ioRenderAdvanced`
  keeps the focus across its innerHTML (`_kfSpot` / `_kfRefocus`, plus a capture blur listener `_kfBlurTo` for a redraw made
  inside a blur, the Rows box). The backup button carries `data-sys-kind/id` so it finds its twin. (I) `_wireAutoThumbHTML(name,
  colour, nf)` with `nf` (the card's upload mark / badge) lays the name out with `_nfFit` (canvas `measureText` in the page's
  own font): lines break at spaces only (one inline nowrap span a line, `<br>` between), a word too long for its line shrinks
  (13 px down to 8 px), a word too long even then breaks after its hyphens or ends in …, more than two lines end in …; the
  first line moves below the upload mark (2 px of air) and the size drops when that would reach the badge. Inline styles only
  (the picture's CSS styles every inner span: each line span repeats display:inline and the size). Not on the phone (a wider
  picture there); the Advanced mini picture uses `_nfMini`. (J) `refresh` (the number's text) on sources / screens / dsms /
  ioDests / multiviewers and on Advanced rows: `_rfOptions` (Custom…, — Clear —, `_RF_LIST`), `_rfAsk` / `_rfCommit` (the box
  in place, `_rfParse`: a positive number, up to 3 decimals, else "Not a refresh rate"), `_rfWrite`; `_ioP1Fields` has
  `refresh` (page 1's rate of a show item is the item's own, both ways, like Type and notes); `_ioAdvApplyToAll`, the twin
  functions, `_ioAdvRowUsed`, `_ioAdvRowFrom` and the Advanced Reset know it; the rate is NOT in `_ioSimpleFingerprint`. The
  Advanced grid is 10 columns (`#sys-overlay.io-advanced #io-adv .sys-row`), Refresh between Resolution and the warn pill. The
  I/O Excel: a Refresh column after Resolution on the Video I-O tab and every page tab (`_rfNum`: a number), the page tabs
  get their own column widths. The Look Book's I/O pages: `_rfLb` (only when set, so the snapshots are unchanged). The phone's
  cards: `_rfPillHTML(...,mb)` beside Resolution (44 px). R5: the Advanced Notes cell is the same `.sys-notes-input`, now
  `readonly` + `.io-note-cell` (so the checks that set its value still work); a click / Enter / Space opens `.io-note-pop`
  (`_nwOpen`, a textarea placed under the cell, `_nwCommit` one undo step when changed, `_nwCancel`, in `_lbEscTop`). R7:
  `_sysOverCable(conn,res,hz)`: with a rate `_rfOver` compares w × h × Hz with `_RF_CAP` (the refresh each cap assumes), with
  none the old pixel rule, unchanged. (K) `_iogCardHTML` and Wire's `_wireDestCardHTML_panel` / `_wireDsmCardHTML_panel` /
  custom destination and AUX cards write the info column BEFORE the thumb column for outputs (`_kmSwap`, class `iog-mirror` /
  `lbm-mirror`), `_wireNodeColorRowHTML(...,mirror)` puts the shuffle first; `_kmOn()` is false on the phone; the + Add cards of the
  output sections are NOT (16kz-fix, the owner's correction of 2026-09-28 22:00: `_iogAddHTML` as before, no `iog-add-mirror`). (L) (owner ~18:50, "all
  recommended"): `_kzDelRefused` (the only screen, `_kzLastScreen`) in `deleteScreen`, `_sysRowDelete('dest')` and `mbRemoveDest`;
  `_kzQsCountRefused` in `qsAdjust` (the rows left all backdrops); `_kzStepNoScreen` in `doUndo` / `doRedo` (a step with no screen
  while the show has one: refused, the stacks untouched); `_kzAddNameRefused` in `confirmScreen` (ADD › Destination, `_kzOutTaken`);
  `_kzWireNameRefused` in `_wireAdvSetCustomField` (a hand-made destination / AUX card renamed into a show output's name) and
  `_kzWireNewName` for a new hand-made card (today's numbering, then past show output names). Flows checks Y1..Y16, phone X1 / X2;
  renamed in place Q1..Q8 (Q8: 16kz-answers' (F) check, the count is refused at the −).
- **16kz-fix** (the fixer's round after the two attacks on 16kz-refresh, 2026-09-29; search `16kz-fix`). (K) the owner's
  correction of 22:00: `_iogAddHTML` is the pre-16kz-refresh markup again (+ box first) and the `iog-add-mirror` rule is gone;
  only the output cards are mirrored. (J R4) `_ioAdvSyncPage1ToSimple` copies `refresh` to a page-1-made source (`fromAdv`
  twin) with the other four fields; `_rfWrite('src',…)` writes a `fromAdv` source's page-1 row too (`_kxSrcRowRf`), so the
  phone's rate survives the next Advanced draw (the other fields keep the 16ji rule: page 1 wins). (J R1) the Advanced
  grid's variable columns are `minmax()` (>1100 px: 130-180 / 124-170 ×3 / 90-120, Notes `minmax(70px,1fr)`; ≤1100 px:
  112-150 / 108-150 ×3 / 84-110, Notes 64): the free space fills them first (grid "maximize tracks"), so from ~1250 px the
  widths equal 16kz-refresh's and at 1024 px every column fits. (I) `_nfFit`: the largest size at which the whole name fits
  two lines; else the largest at which line 2 ends in … after a whole word (`cut2`); `_nfMini`'s smallest size is 3 px.
  (R6) the phone's Resolution field wraps its two boxes in `.mb-io-rescol` (flex-wrap; the resolution box `flex:1 0 auto`,
  never below its text; Refresh `flex:1 0 104px`). (R5) `_nwFit` sizes the note box to the note (room above / below its
  cell) on open and on input; Enter with Shift saves; a line break in the box becomes a space. (H) `_rfCommit`'s refusal
  alert gives the focus back to the Refresh pill on OK / Escape (`onConfirm` / `onCancel`). Flows checks N1..N6, phone M1;
  renamed in place P1 (the + Add cards: Y13 turned around).
- **16la-wire-mv** (owner, 2026-09-29, after testing 16kz; search `16la-wire-mv`). (M) "the Wire still show the Destination the
  older way": in the Wire drawing a destination / AUX tile draws its picture at its RIGHT end and its name on the left. Simple:
  the node code of `_wireRenderDiagram` AND its copy in `_wireBuildExportSvg` (the Wire sheets and the Look Book's Simple Wire
  page) put the picture at x + w - 48 for `destination` / `dsm` (`_laOut`), the name stays at x + 12; a node without a picture
  is unchanged. Advanced: `_wireAdvGenericTileHTML` (only ever an OUTPUT tile: the show's destination / AUX and the hand-made
  ones) writes the info column first and the 110 x 62 slot after it; `_wireAdvThumbSvg(x,y,thumb,name,colour,w)` draws the
  native picture at x + w - 123 when w is given (the destination / AUX call passes p.w; the source call does not). The export
  clones the live drawing, so it follows. No CSS: the export copies only `:root` / `#wire-overlay` rules, the markup order
  carries the layout. Ports, cable ends, hit areas, drag (`_wireStartNodeDrag` keeps each part's offset), sizes, the phone's
  Simple drawing (it is the same drawing: a picture uploaded on the phone shows on the right too) follow by themselves. I/O-only
  destinations have no Wire tile. (N) four multiviewer pictures: `_IOG_MV_PICS` = [`_IOG_MV_PIC`, Omar's mv2 / mv3 / mv4.png,
  PIL BOX to 224 x 126, PNG, optimize: the recipe that reproduces picture 1 byte for byte]. `mvPic` (1-4) on each multiviewer:
  `_mvPicNo` reads it (anything else = none), `_mvPicRandom` (Math.random; it reads no const, the launch line runs early),
  `_mvPicSrc` (none shows picture 1). EVERY place that makes a multiviewer object writes `mvPic:_mvPicRandom()` (`_sysAddMV`,
  `_sysRender`'s put-back MV 1, the MV 1 of `_applyProjectText` for a file without one, `newShow`, the launch): a new place
  must too. `_mvPicFill` gives a random one to each multiviewer without one: in `_applyProjectText` AFTER `_captureCleanBaseline`
  (then `_recomputeDirty`: an older show reads as changed, Save lit, no undo step; the owner: "Give them a random one"), in
  the draft restore (the same) and in `_lbRestoreData` (a step without one). The three examples in `_LB_EXAMPLES` CARRY
  `"mvPic"` (drawn at random once for this build: 3 / 1 / 3), so an example opens clean (no "Leave site?") and draws no random
  number; the example PACKET files in site/packets are older saves and open as changed. The Simple card's picture is a
  button (`_mvPicThumbOpen`, `.iog-mv-cycle`): `_mvPicCycle(id)` = `_sysWithUndo(_sysSetMeta('mv',id,'mvPic',next))`,
  1 -> 2 -> 3 -> 4 -> 1, then `_sysRender` (the grid gives the focus back); Enter / Space come through the grid's capture
  keydown (a `[role=button][tabindex=0]` div is clicked). `_iogMiniFor` maps multiviewer names to their picture (a row naming
  none: picture 1). The phone, the Look Book, the Excel and Wire show no multiviewer picture (unchanged). SNAPSHOTS unchanged:
  an example draws no random number as it opens (a draw there moves every later draw of the seeded smoke run, which recoloured
  the untyped source cables of the Look Book's Wire page in a first try). A new place that draws Math.random while a show opens
  will move them again. (O) the + Add cards: `_iogSecHTML` writes the cards,
  then `_iogAddFillHTML(sec,n)`: K = max over C in 4 / 3 / 2 / 1 of need(C) = C - n % C (C when the row is full) add cards;
  card k carries `iog-add-xC` for every C with k >= need(C); four @media rules next to the `.iog-grid` column rules hide
  them (`width > 1439px`, `1099px < width <= 1439px`, `719px < width <= 1099px`, `width <= 719px`: EXACTLY the column rules'
  ranges, keep them in step). No JS on resize. `.iog-empty` spans the row under the add cards. `_iogAdd` puts the focus on the
  section's first visible add card after an add made from an add card (`_iogFocusAdd`); `_iogRefocus` does the same when the
  add card the focus was on is gone or hidden after a redraw (`_iogSpot` notes `add`). Flows checks N1..N3; renamed in place
  P1 (16ky A: the add card now follows the cards), P2 (16ky-r2b C: its name said "the first card"), P3 (16ky-r2b N3: each
  multiviewer shows its own picture, the picture is a button), P4 (16kz-fix P1: only the add cards that show are measured),
  P5 (16ky-r2 A: a multiviewer card's keys now include its picture); phone M1 (the Town Hall packet opens as changed, so New
  asks first: the check waits for Quick Setup). HELP: "Help 16kx-r3" reads a 2500-character window from the first "Advanced
  pages" after I/O Patch (inside Add & remove), so the Multiviewer row can grow by ~90 characters at most: its details are in
  What it is.
- **16la-ip** (owner, 2026-09-29 ~12:40, chosen over a new IP field; search `16la-ip`). (P) "you just put the IP address rules i
  wrote in the notes, it just auto populates there": a connector SET to NDI / ST-2110 / Dante / Ethernet (`_ipIsIpConn`:
  `_sysClassifyConnector` ndi / st2110 / dante / ethernet; Fiber and SFP / QSFP classify as fiber; a typed Custom… connector is
  custom) gives the row's NOTE the show's next free address IN THE SAME EDIT. Where: `_sysSetMetaNow` calls `_ipGive(kind,id)`
  after every connectorType write (every single-row pick: Simple cards, Advanced rows on any page, the phone's I/O cards, Wire's
  source / destination / AUX cards, Custom… typed as a built-in's name, A0 / M0 through `_iogApplyOut`); `_sysApplyToAll` (S0 /
  D0) and `_ioAdvApplyToAll` (an Advanced page's Set for all rows; A0's 'adv-aux' rows are 'adv-dst') call `_ipGiveAll` (each row
  its own, in card / row order); a Wire custom source (no note) gets its 16el `ip` (`_ipGiveCustom`, from `_wireAdvSetCustomField`
  and `_wireConnWrite`); a source tile's output point gives the tile's source one (`_ipGiveInst`, from `_wireAdvSetSrcPortConn`
  and `_wireConnWrite`). The note is written through `_sysSetMetaNow(kind,id,'notes',…)`, so page 1 (`_ioP1ToShow`), an
  I/O-only twin (`_ioAdvFollowTwinDest`) and the Video Presets Notes column (`renderTable`) follow in the same step. Numbering
  `_ipSeq`: 192.168.R.1, then .5, .10 … .250 (51 a range), R = 0 … 255. `_ipUsed`: every IPv4 in the notes of sources,
  screens, dsms, multiviewers, ioDests, presets and every Advanced page's rows, plus sources[].ip / customSources[].ip (16el);
  the first address of the sequence not in it is given. Empty note = the address; a note with text = "address · text"; a note
  with an IPv4 (`_ipFind`), or a source with its own 16el ip, gets nothing. NOTHING runs on open / load / draft restore / undo:
  an older show is not changed and does not light Save. Wire Advanced, DERIVED at draw time, never written: `_ipCell` / `_ipCellVal`
  (the router matrix and the switcher grid of `_wireAdvRouterTileHTML`): an ID cell that is not typed (`ptAuto`) shows the IP of
  the item on its cable (`_ipOfEnd`: asrc / asp -> the source; adst / adsm / adp / dst / dsm -> the destination / AUX; 16el's ip
  wins, else the first IPv4 of the note) IN PLACE OF the auto ID (16jv's OUT n / BKP, kept in the tooltip): "IP · OUT n" was
  cut after "OUT" in the printed column. `pt` keeps the auto ID, so clearing a typed ID shows the IP again. `_ipPortVal`: a
  network switch's port without a name shows the IP(s) of the items cabled to it. Both carry `data-ip-auto`; the Advanced export
  clones the live drawing, so the Wire sheets and the Look Book print them. Wire Simple's hub (`o.hub`), converters and
  everything else are untouched. 16el's Details box: `_wireIpPrefill` = `_ipNextFree()` (its old rule, the first three
  numbers of the first IP + a dot, is gone); the box shows the note's address when there is one (`data-prefill`, untouched =
  nothing stored, as before) else the next free one (`data-suggest`; Enter stores it as the source's 16el ip, one undo step).
  Flows checks P1..P3, phone check Q1. A new path that writes connectorType must call `_ipGive` (or `_ipGiveAll`), or it
  silently skips the address. Known gap, not new: a Simple card's connector pick on a source page 1 made (fromAdv: a real show's P1,
  LEFT SIDE, RIGHT SIDE) is put back by page 1 on the next Advanced look (page 1 wins, 16ji), its address with it.
- **16la-colour-mv** (owner, 2026-09-29 ~13:30 - 15:40; search `16la-colour-mv`, prefix `_cm`). (Q) destination / AUX colours
  work like a source's: ONE stored colour (screens[] / dsms[] `wireColor`, `_wireNodeColor`, default orange / yellow) shown by
  the I/O Patch card, the Wire card and the Wire drawing tile. The Advanced tile drew a FIXED #0e7490 / #2d8a5e colour tile and
  the t-dest / t-dsm lane border and name: positions now take `_cmTileColor` (the show item's colour, a hand-made card's own:
  its wireColor, else the old #0e7490 / #2d8a5e its card shows), `_wireAdvGenericTileHTML` takes `opts.tint` (inline border and
  name colour, like the source tile; `_cmShowColor`, show items only). A cable pick sets it: `_cmCable` from `_sysSetMetaNow`
  (dest / aux / an adv-dst row of page 1 through `_ioP1Map`), `_cmCableAll` in `_sysApplyToAll` D0 (screens, not ioDests),
  `_cmCableRows` in `_ioAdvApplyToAll` (page 1's rows); `_wireCableSpec(v).color`, nothing for Clear. An upload samples it
  (`_cmUploadColour` in `_wireUploadThumbnail`, in the upload's undo step). Nothing runs on open. The Simple export
  (`_wireBuildExportSvg`) keeps the sheet's theme colours for every node, sources too (unchanged). (R) Wire's side panel gets a
  Multiviewers pane (`_cmMvPaneHTML`, after AUX / DSM, not on the phone; its sticky header top 126 inline, collapse
  `panes.mv === false`) with `_cmMvCardHTML` (picture right, `_cmMvCycle` = `_mvPicCycle` + redraw + focus; resolution through
  `_wireSetDestField('mv', …)`; Cable Type kind 'mv', `_wireConnWrite` takes 'mv'). Drag data `wire-adv-mv:<id>`. ADVANCED: a
  destination tile of the page, `wireAdvanced.dests` entry `{ refId: 'mv:<id>' }` (`_cmIsMvRef`); positions `_cmMvAdvPos`
  (type destination, `mvRef`), the dest branch draws `_cmMvAdvTileHTML` / `_cmMvAdvThumbSvg`; `_wireAdvGetDestTemplate` returns
  the multiviewer (router cell names, IP); once per page (`_cmMvAdvDrop` moves an existing one). SIMPLE: `wireSettings.mvSimple`
  (a data key: saved, undone, compared) lists the ids dragged in, `wireLayout['mv:<id>']` their spot; `_cmMvSimpleNodes` feeds
  the hub one output each (`hout:` after the AUX, router outputs `dsmNodes.concat(_cmMvs)`), hubGeom0 / column starts stay
  without them so nothing moves; the export draws the same; Delete (`_cmSimpleMvDelete` in `_wireEscClose`) takes it off.
  `_cmMvDropTiles` (from `_sysRowDelete` 'mv') drops the tiles on every page (`_wireAdvEachPage` + `_wireAdvSweepPageWires`) and
  the Simple entry. (S1) `_iogSecHTML` writes no `.iog-empty` note. (T) `_iogAddHTML` draws the outline card (`.iog-wf*`,
  CSS next to the four @media rules; `.iog-grid>.iog-wf{display:flex}` is kept at two classes so the @media hiding rules win).
  Flows checks C1..C5 (new), A1..A6 (renamed in place), phone check QM1.
- **16la-fix** (fixer, 2026-09-30; search `16la-fix`, prefix `_fx`). The owner's answers to the IP builder's questions and the
  attacks' fixes. (U1) `_ipCell` returns the automatic label AND the IP (`OUT 1 · 192.168.0.1`, `BKP · …`, a source tile's typed port
  label `PRIMARY · …`; just the IP where the cell had none); `_ipCellVal` sets the tooltip the same and `_fxSlotStyle` a smaller
  font when the text is longer than the column (matrix 104 px, editable switcher 115, locked 137, 0.61 em a character, 6 px at least),
  so it is whole on screen and on paper. Typed cells are untouched. (U3) a hand-made destination / AUX card has its own IP
  (`customDests[].ip` / `customDsms[].ip`): Details' box `_fxIpCustomSelHTML` (16el's markup, shown for an NDI / ST-2110 / Dante cable,
  commit `_fxIpCommitCustom`, one undo step), the tile's `.wire-adv-ip` line (`opts.ip` of `_wireAdvGenericTileHTML`,
  `_fxCustomTileIp`), `_ipOfEnd` (adst: / adsm: read `t.ip` before the note), `_ipUsed` counts it, `_ipGiveCustom` runs for every
  hand-made kind in `_wireConnWrite` and `_wireAdvSetCustomField`. (U2) / (U4) unchanged. (M / R) Wire Simple (live and
  `_wireBuildExportSvg`): `_fxSimpleName` draws a name that would run into a right-end picture smaller (12 to 9 px), then cuts it after
  a whole word with …; every other name exactly as before. Removed: the `.iog-empty` rules, the `.fs-src.fs-src-add.iog-add` rules,
  `_iogSecHTML`'s empty-note argument; stale comments corrected (16el's // block is a /* */ one). Help: I/O Patch › What it is,
  › Multiviewer (MV), Wire › IP address, › Source thumbnails. Flows checks F1..F5 (new), A1 = 16la-ip's P3 renamed in place.
  Not changed (owner's questions): + Add destination still lands before the I/O-only destinations; the Simple sheet's theme
  colours; a switcher fed THROUGH a router shows no IP; the website's packets; the Quick Guide. Found in passing, also on v0.7.0:
  committing a typed router / switcher ID cell by clicking elsewhere throws a NotFoundError (the redraw runs inside the blur).
- **16lb-simple** (owner, 2026-09-30, after testing 16la; search `16lb-simple`, prefix `_slb`). Wire SIMPLE is a drawing the user
  edits, with Advanced's tiles and cables (his answers (1)-(8)). DATA: `wireSettings.simple` (a data key: saved, undone, compared,
  like `mvSimple`) = `rows {in, out}` (the tile key cabled to each router row, '' = free), `off` (taken off Simple), `loose` (on it,
  cable deleted), `pt {in, out}` (typed ID cells per row), `routes` (shaped cables), `lay` (positions frozen). Keys are Simple's node
  ids (`src:<name>`, `dst:<id>`, `dsm:<id>`, `mv:<id>`); a cable is `simple:<from>→<to>` with `hin:<row>` / `hout:<row>` (the old edge
  keys, so old nudges in `edgeOffsets` still apply). NOTHING is written by a draw: `_slbState` derives the drawing from the show and
  that key (no `rows` = the old switcher's order; a new item takes the next free row, a deleted one frees its row, trailing free
  rows are trimmed), `_slbGeo` the places (today's columns at 260 x 110 / 130 a row; positions stored by the old Simple kept, a
  tile that would overlap pushed down, from the stored numbers only; after `lay` literal, a later item under its column's last
  tile). The FIRST edit writes the rows (`_slbMaterialize`) and the layout (`_slbFreeze`, also from `_wireStartNodeDrag`) in its
  undo step; every edit goes through `_slbEdit` (pushUndo only when something changes). Drawing `_slbRenderDiagram` (live, the
  phone read only, `print` headless): the four Advanced tile builders, one point per tile (`slb-dot`), the × (`slb-x`, CSS
  `.slb-tile:hover`), `_slbRouterTileHTML` (the 6-column router markup, name cells follow the cables, ID cells type through
  `_slbSetPt`, an IP label from `_slbIp` until typed), router row targets `slb-rport` (also `.wire-hub-port`, so drag-follow and the
  16fd ghost work). Cables: `_slbPointDown` (a plugged point hands its end to `_slbStartEndDrag`, a free one starts
  `_slbStartCable`), `_slbConnect` (a new cable: a taken row = the next free row; a free row onto a cabled tile moves its cable),
  `_slbMoveEnd` (onto a point with a cable = swap), `_slbDeleteCable`, `_slbRemoveTiles` (Delete / ×, `_slbDeleteKey` from
  `_wireEscClose`), `_slbDropCard` (every card, `_cmSimpleDrop`; one tile per item). Routes of Simple cables through
  `_wireGet/SetEdgeRoute` ('simple:' keys), `_wireStartSegHandleDrag` finds its path by `data-edge-key`. The side-panel cards are
  draggable in Simple too (`_slbCardDrag`: not the phone). Exports: `_wireBuildExportSvg` (Simple) = `_wireBuildAdvancedExportSvg`
  with `opts.slb` (always headless, no selection / filter / handles); the light theme gives the router's title bars a light fill
  (Advanced's too: they printed dark text on a dark bar). Page 1: `_slbBuildPage1` copies the drawing (places, router title / rows /
  typed IDs, cables and shapes, multiviewer tiles); `_wireSimpleFingerprint` keeps its three parts and adds a 4th (the cable plan,
  `_slbFingerprintPart`) only when the cabling is not the derived one, so every page 1 built before keeps matching; `_bdSeedDropWire`
  drops a backdrop from it; `_bdShowHub` accepts GENERIC ROUTER (and the name typed on Simple's router, and a page 1 built before: SWITCHER I/O or
  the old `wireSettings.hub.name`). The router is titled `Generic Router` (owner 2026-09-30: "the Router should not be called E2 it should
  be Generic Router"): `_wireHubName` / `_wireSetHubName` read / write `wireSettings.simple.title`; the old `wireSettings.hub.name` stays in
  the file and is not read for the title. Rename: `_wireRenameFollowLayout` renames the keys in rows / off / loose /
  routes. Lanes and the Cable Colour Code count what is on the drawing. Gone: `_wireHubGeom`, `_wireHubRouter`, `_wireHubLiveSVG`,
  `_wireHubTileSVG`, `_WIRE_HUB`, the plain-SVG Simple export, `_cmSimpleMvDelete`, `_cmMvSimplePic`, `_fxSimpleName`. Phone CSS:
  the side-panel card rules are scoped to `#wire-sources-panel` (trap 13). (9) THE CONNECTION RULE (owner 2026-09-30, Simple AND
  Advanced; prefix `_wcr`): a new cable or a moved end let go on a point of the same kind as the point it comes from (output on
  output, input on input) does not attach, nothing changes (no pushUndo, no dirty), and `_wcrFlash` shows "<from> can not connect to
  <to>" by the pointer for 3 s (`#wire-conn-warn`, made on first use, role status / aria-live polite, pointer-events none, inline
  style: not copied into exports). Points: Simple `_wcrSlbRefuse` ({key} = a tile's one point, {side,row} = a router row; the
  router's body keeps its rule), Advanced `_wcrAdvRefuse` (asrc / asp / rop / dvo = output, adst / adsm / adp / rip / dvi = input;
  a source's or an output's card counts as its kind; a router / device body keeps its row rule), called first in
  `_wireAdvStartWireDraw`'s drop and `_wireAdvStartEndDrag`'s drop. Before it, Advanced made an input-to-input cable (an input drawn
  onto another destination) and let an output dropped on a router OUT dot fall through to the IN row. Help: Wire › What it is,
  › Simple vs Advanced (Generic Router, the rule), › Multiviewers, › Source thumbnails. Zoom: the Wire floor is 10 % (was 25 %) in
  `_wireGetZoom` / `_wireSetZoom` / pinch / the phone's pinch, and `_wireZoomFit` never rounds up past what fits (a Simple drawing of
  ~20 sources, or a tile dragged far away, needed less than 25 % and Fit cut it). Flows checks S1..S16 (new) and the Simple-Wire checks renamed in place (the list is in the
  round's report); phone checks M1 (new), PA1 / PA2 (renamed in place). Snapshots of the three examples regenerated on purpose (their
  Simple Wire labels and the Look Book's Wire page), the phone's Wire landscape text budget moved on purpose (the tiles' 10 px
  resolution line and cable chip). Open questions: the owner's first look (pictures).
- **16lc-fixes** (builder, 2026-09-30; search `16lc-fixes`). The owner's three items "for the next build". (1) `_rcChip`'s
  "Layer N" tag has `left:auto;right:3px` inline: the chip's upper-RIGHT corner, in every copy of the chip (Simple, Advanced,
  the phone's visualiser, the Look Book, Display); a full-screen layer's tag no longer hides under the destination's name
  (upper-left). The hover-only `.lc-reset` (↺, same corner) has `z-index:10` inline so it draws above the tag (9). The preset
  cards still draw no tags (`.fs-pcard-clone`). A crop clips the tag as it clipped the old one. (2) `_DISP_CLEAN_CSS` made every
  `.screen-box` background transparent; a backdrop IS its box's inline background (`_bdBox`: the picture or `_BD_SHADE`), so
  Display showed it black. The rule is now `.screen-box:not(.lbbd-box)`; the frame stays hidden. The Simple canvas and the
  Look Book already showed the picture. (3) Help › Keyboard: `#kbv-hint` wrapped a long description (Escape: 4 lines at 1440 px)
  and pushed the list 34 px; with the pointer on the top of the Escape row the row above took the hover, its one-line hint
  pulled the list back: a loop (about 35 row changes a second, only when the list is not scrolled; scrolled, Chrome's scroll
  anchoring held it). The `.kbv-hint` rule (changed in place) is one line with an ellipsis. Flows checks N1..N3 (new); the three
  examples' Look Book snapshots regenerated on purpose (the tag's and the ↺'s inline style only).
- **16ld-port** (owner, 2026-09-30, joined with 16lb-simple and 16lc-fixes for v0.8.0; search `16ld-port`). The owner's picture of
  Wire Simple: CAM 2's tile blue, its cable orange for 12G-SDI, its chip blue: "the port type should stay the cable color even if
  the tile is a different color". On every Wire tile (Simple and Advanced; sources, destinations, AUX / DSM, multiviewers, hand-made
  tiles; so the Wire sheets and the Look Book's Wire pages) the picture / colour tile, border and name keep the tile's colour
  (16la-colour-mv (Q)); the PORT (the `.wire-type-btn` chip and the connection dot(s), a destination's backup input too) wears the
  cable type's colour, `_wireCableSpec(type).color` (`_wirePortColor`; `_wireOutConn` reads an output tile's type, a hand-made one and
  an `mv:` ref too; `_wirePortPill` keeps each output chip's own recipe, .12 fill / .4 outline). A source point with its own type
  (16je) wears that type, as its cable. A port with no cable type is as before (a source: the tile colour; a destination / AUX /
  multiviewer: the lane's cyan / amber / yellow chip, Simple's orange / amber / yellow dot, Advanced's cyan dot). Before: a source's chip
  wore the tile colour and on Advanced its dot too; an output's chip and dot were the lane colour whatever its type. The light
  sheet's rule that prints every word of a tile dark is kept. No CSS rule added. A cable from a router / switcher row on Advanced
  keeps the row's cyan (a router row has no cable type), so a typed destination's port can differ from its incoming cable there.
  Flows checks P1..P3 (new); the three examples' Look Book snapshots regenerated on purpose (the Wire page's chip and dot colours).
- **16ld-tools** (owner, 2026-09-30 ~11:45, "my last update for while", with the 16ld join for v0.8.0; search `16ld-tools`). His
  mockup of a RANDOM SWITCHER router tile: "all tools should get a talller head to add images the same size has the tiles ... the
  left hand side is the name center and the edit pencil first ... pick a color from the uploaded logo uploaded or select a random
  color if none is uploaded"; the picture on the right "Like the mockup", the colour on "The whole header bar". Every Wire TOOL tile
  (Advanced: router, switcher, I/O Patch page tile, converter, network switch; Simple's Generic Router, so page 1's router built from
  it) has a 110 px title bar (`_WTL_HDR`; was 56 on a router, 44 on a converter / switch): the pencil first (a router's resizes it,
  `_wireRouterPenHTML(id, ink)`; a converter's / switch's / Simple's puts the cursor in the name, `_wtlPenHTML` / `_wtlPenName`; the
  I/O Patch page tile keeps its lock there), then the name; on the right a native picture box, a tile's picture (110 x 62, 13 in,
  `_wtlPicSVG`, class `wire-adv-thumb` / `wire-adv-follow` so it moves with a dragged tile): the image, else the name on the colour
  (`_wtlLines`); a click uploads / replaces (`_wtlUpload`: `_wireUploadThumbnail`'s 240 x 140 JPEG .85 resize, one pushUndo),
  the x removes (`_wtlRemovePic`). Data on the tool: `color` (palette, stored when made: `_wireRandomPaletteColor()` in the five
  adders), `pic`, `picColor` (`_wireDominantColor`); Simple's router keeps `pic` / `picColor` in `wireSettings.simple` (no rows /
  lay written, the fingerprint untouched). Bar colour `_wtlColor` = picColor when a picture, else `_wtlPalette` = the stored colour or
  `_WIRE_COLOR_PALETTE[FNV-1a(id) % 8]` (older tools, Simple's router: nothing written, no Save light). Ink `_wtlInk`: white or black
  by WCAG contrast (4.58:1 at worst). Inline styles only (the Wire export copies only :root / #wire-overlay rules), `!important` so
  the light sheet's grey title-bar rule does not win; `.wtl-ui` is stripped from every sheet; one rule added to the export's CSS
  string (an empty name box's placeholder in the bar's ink). Geometry: `_WTL_RT_TOP` (198, was 144) and `_WTL_DV_TOP` (146, was 80)
  replace every hard-coded offset (render, `_SLB.TOP`, `_wireAdvDevGeom`, free spots, node rect, drop / draw rows, drag, Tidy).
  Also: the I/O Patch page tile draws the IN / OUT band (`.wire-router-subtitle`, its label) the other router tiles have: it had
  none, so its rows sat 44 px above their points (pre-existing since 16ix). A router renamed on its tile refreshes its picture in
  place (`_wtlRefreshPic`, the focus stays). Help: Wire > Tool headers. Flows checks T1..T6, phone check M2 (new); one flows check
  renamed in place (the converter push-down: its switch set 8 px under the converter as drawn, not at the old 460); the three
  examples' snapshots regenerated on purpose (the Look Book's Wire page, the wireSimple labels: the picture's words). Known: a tile
  stored right under a tool in an older show can be covered by the taller header (Advanced positions are the user's; not moved).
- **16ld-fix** (owner + the two attackers, 2026-09-30, the v0.8.0 candidate; search `16ld-fix`). (X2) Omar after the tool-header
  pictures: "the image thumbnail on the tools should be has big has the source size and the I/O Patch they are way smaller in the
  preview photos. so that needs to be bigger". The 110 x 62 box WAS a canvas tile's picture (= the cards' 110 x 62 only at 100 %
  zoom; his mockup, made at ~2/3 zoom, has ~172 x 96): it is 176 x 99 now (the card shape x 1.6: at 62.5 % zoom exactly the cards'
  110 x 62 on screen), 13 in / 13 down, corner 6, the cards' upload icon and x; `_WTL_HDR` 125, `_WTL_PW` 176, `_WTL_PH` 99, rows from
  213 (router) / 161 (converter, switch). The name in the box stays inside the middle `_WTL_PW - 52` (A5: it ran under the icon).
  Attackers' defects fixed (each reproduced with real input first): A1 the zoom - button at 10 % gave 0 = 100 % (`_wireZoomBy` floors
  at 0.1; 16lb's); A2 Simple: a row whose item was deleted from the show is free but never handed to an item placed automatically
  (`_slbState`'s GONE marker), so an item added since the last edit no longer jumps onto it with its typed ID (16lb's); A3 a name
  typed without Enter is committed before the picture / x acts (`_wtlCommitName`; a router showed its old name, a converter / switch
  threw NotFoundError); A4 / B2 the name shows in full: `_wtlNameHTML` = the pencil (or lock) + `.wtl-nm` (`.wtl-nm-show`: wrapped,
  3 lines, font fitted by `_wtlNameFit` down to 9 px; the one-line type box over it, opacity 0 until focused, `.wtl-ui` so it never
  prints); the bar wraps (`flex-wrap`) so on the 300-wide switch the name goes under the pencil; A6 the picture box's press is the
  tile's (it starts the drag), a click without a 3 px move uploads on mouseup (`_wtlDown` / `_wtlUp`); B1 a tool with no `hdr` settles
  ONCE at its page's draw inside the draw's `_lbNotAChange` (`_wtlSettle`: 16kf's push-below for every grown tool together, then a
  stored route whose inner run now crosses a tile that grew or moved is dropped to the automatic path); `hdr: _WTL_HDR` is stored on
  new tools by the five adders and page 1's router; B5 the picture's address is `_esc`aped; B6 the picture box and its x are
  keyboard buttons (tabindex, role, aria-label, Enter / Space: `_wtlKey`; the focus comes back, `_wtlRefocus`); B7 Help > Wire >
  Tool headers says the lock, the worked-out colour, the wrap, the keyboard, the drag, page 1 and older shows. Also renamed in place:
  16lb's check about Simple drawing the Advanced tile (its name still said 4 in / 12 in). Rejected (questions): the phone's
  wire-landscape small-text budget (16lb's, approved), page 1 following a logo added later (the fingerprint rule). Known: on a real show's
  page 1 the Decimator now sits lower (pushed under the taller router), level with the NETGEAR switch 21 px to its left, so the
  automatic path of the cable into its In 1 crosses under NETGEAR (the auto-router finds no path through the 21 px gap).
- **16ld-fix2** (owner, 2026-09-30 21:45, the v0.8.0 candidate; search `16ld-fix2`). (X2) REPLACED: Omar after the 176 x 99
  tool pictures: "Longer tool names let make this half the logo size then to save on space" (he confirmed: the TOOL'S picture box).
  Every tool's picture box is HALF a Wire source tile's, 55 x 31 (`_WTL_PW` / `_WTL_PH`), 13 in from the right end, centred in the
  bar (`_wtlHdr(kind)`); corner 3, a 9 x 9 upload icon 2 in, the x 12 across; the name in the box goes under the icon's row, 9 px at
  most, a line needing under 6 px cut with ... (`_wtlLines`). The bar is back to its pre-16ld-tools height, `_WTL_HDR` 56 (router,
  switcher, I/O Patch page tile, Generic Router: rows from 144) and `_WTL_HDR_D` 44 (converter, network switch: rows from 80;
  `_wtlBarStyle(bg, ink, h)`), so every row / point / cable end is where it was on 16la and an older tool grows by nothing:
  `_wtlSettle` now acts only on a header that GROWS (no `hdr` is written, nothing moves; a real show's page 1 and AVE_TEST_File are as on
  the join page: 16ld-fix's Decimator push-down and its NETGEAR cable residual are gone). The name gets the width back (164 px on
  the 300-wide switch, 304 on a converter, 684 on a router) at the bar's own size (18 / 15 px; 16ld-fix's `_wtlNameFit`, 3 lines
  down to 9 px, is gone): one line, or two (`-webkit-line-clamp:2`), longer cut with ...; the whole name is the `.wtl-nm` block's
  title (the app tooltip, 16hi; the I/O Patch page tile adds "named by its I/O Patch page"). Help > Wire > Tool headers updated.
  Checks renamed in place: T1, T2 (16ld-tools), F4, F5, F6, F10 (16ld-fix); new: G1. The phone is frozen (Omar 21:40): its probe,
  its golden and PHONE.md are not touched (its M2 still names 125 / 176 x 99) and the gates run with --no-mobile.
- **16lc-picsize** (owner, 2026-10-02, the v0.8.1 follow-up; search `16lc-picsize`). (P) Omar after testing v0.8.0: "everything looks
  good minus the size, they should match the image size of the tiles, the converters being this current smaller size it fine". The
  picture box of a router (every size), a switcher, an I/O Patch page tile, a network switch and Simple's Generic Router (so page 1's
  router) is a Wire tile's picture again, `_WTL_PW` x `_WTL_PH` = 110 x 62, 13 in and 13 down, corner 6 (clip round 5), the 18 x 18
  upload icon 4 in, its name under the icon's row at 13 px at most (`_wtlLines(name, small)`); their bar `_WTL_HDR` 88 (13 + 62 + 13):
  a router's rows from 176 (`_WTL_RT_TOP`), a network switch's from 124 (`_wtlDvTop(d)`, which replaced the `_WTL_DV_TOP` constant in
  the geometry and the three hit-tests). A CONVERTER is untouched: `_wtlSmall(kind, t)` keeps 16ld-fix2's 55 x 31 (`_WTL_PW_S` /
  `_WTL_PH_S`) in its 44 bar (`_WTL_HDR_D`), byte for byte the same markup; `_wtlBarStyle(bg, ink, h, pw)` pads for the box it holds.
  The network switch's name has 109 px beside its pencil (16ld-fix2: 164): NETGEAR M4250-26G4F ends in ... (tooltip whole). An older
  show (v0.8.0 stored `hdr` 56 / 44; older none): `_wtlSettle` grows the tool once at its page's draw (no undo step, no Save light) and
  now moves ONLY a tile the taller tool would cover (16ld-fix also moved a tile less than 20 clear, 16kf's margin: on a real show's page 1
  that pushed the Decimator under NETGEAR's level and its In 2 cable lost its path; now nothing on that show moves). Help > Wire > Tool
  headers says so. (Y) "add this to tonights run" + "Every switch in the app": every sliding switch (`.lb-seg`, `.lp-mode-toggle`, the
  top bar's tool switch) and Help's Mac / PC switch read white on the chosen side, `--ss-t3` on the others (`--ss-t2` hovered), the
  thumb's inset line neutral (`rgba(255,255,255,.05)`, the black skin's pills); the page tabs (`_pageTabStyle`, both tab bars) white /
  grey, the open tab now found by its pill (`--sk-pill1`, not its cyan); FIT white on both zoom widgets; every page bar's EXPORT takes
  Reset Layout's recipe: the class `lb-rl-btn` is named next to `button[onclick="_wireResetLayout()"]` in each of its eight rules and
  the Export buttons carry Reset Layout's inline style (`lb-pg-export` keeps them from shrinking); DISPLAY keeps its old look. The focus
  ring (`--ss-ring`) is untouched. Checks renamed in place: T1, T2 (16ld-tools), F4, F5, F6, F10 (16ld-fix), G1 (16ld-fix2); new:
  P1-P4, Y1-Y4. The phone is frozen: its probe, golden and PHONE.md are not touched; the gates run with --no-mobile.
- **16lc-fix** (the fixer's round on 16lc-picsize, 2026-10-02, v0.8.1; search `16lc-fix`). (S1) both attackers: a Simple drawing
  arranged by hand on v0.8.0 with a tile under the Generic Router opened with the 88 bar grown 32 down onto it (16fd's see-through
  ghost on screen, in the Look Book and on the sheet; nothing moved). `_slbSettle` / `_slbSettleOnce`: when `wireLayout.hub` is stored
  and `wireSettings.simple.hdr` is not 88, the router makes room ONCE by `_wtlSettle`'s rule (only a tile it now covers moves, to 40
  under it, cascading; a hand-drawn route through the router's new bottom or a moved tile is forgotten, `_slbForgetCable`), hdr 88 is
  marked; run in `_slbRenderDiagram` (screen, Look Book, sheet), `_slbBuildPage1` and `_slbFreeze`, inside `_lbNotAChange` (get/set
  over wireLayout + wireSettings). `_slbFreeze` marks a drawing arranged in this build hdr 88. A router centred on its columns (no
  stored place) never settles. (S2) the like-Omar attacker: a tool saved by a 16ld test build (hdr 110 / 125) that v0.8.0 drew at 56 / 44
  covered a tile at 88 with nothing moved; `_wtlWas(o, old, now)`: the old height is min(stored, 56 / 44), a tool marked 88 is done.
  (S3) found while fixing: the settle's writes became the undo step of the click that first drew an older page (the Advanced switch,
  the Look Book's Export: undo 0 -> 1, v0.8.0 0), so the first Undo only put the old heights back; `_wtlNetRebase(pre)` moves the open
  gesture's "before" picture along (as `_ioAdvNetRebase`, also when the gesture changed only the view); `_wtlSettle` is now a wrapper
  (need test, snapshot, `_wtlSettle0`, rebase). Probe: F5 measures the converter's look its name states (same name); new Q1-Q3. The
  CSS-trap guard of patch_fix.py checks every selector of every 16lc-picsize rule (build/patch.py checked only parts new to the sheet).
- **16lc-names** (owner, 2026-10-02, v0.8.1; search `16lc-names`). Omar, on NETGEAR M4250-26G4F cut with ... on a network switch after
  16lc-picsize: "doesnt the bigger header allow verbiage to be on 2 lines now?". In the 88 bar of a tool with the tile-size picture
  (`o.big` in `_wtlNameHTML`: a router, a switcher, a network switch, an I/O Patch page tile, the Generic Router) the name may use up
  to THREE lines (`_WTL_NM_LINES`): `_wtlNmFit(name, room, base, ls)` breaks between words only, a word wider than the line after its
  hyphens, and makes the whole name smaller (0.5 px steps, down to `_WTL_NM_MIN` 11 px) rather than breaking mid-word; only a name
  that cannot fit three lines at 11 px is cut (each line `white-space:nowrap` + `text-overflow:ellipsis`; the tooltip keeps the whole
  name). Widths come from the cards' canvas measure `_nfW` (the bar's face, 800, capitals, letter spacing; within 0.02 px of the
  DOM), with 1 px of air; the room is `_wtlNameRoom(o)` = the tile's width - 2 (border) - 16 - 137 (the paddings) - the pencil and its
  gap (24 + 12; the lock 12 + 12, `o.leadW`): 109 on the switch, 629 on a router / switcher / the Generic Router, 641 on an I/O Patch
  tile, 665 on Simple's sheet. A name that fits ONE line at the bar's size keeps the 16ld-fix2 markup byte for byte (so the three
  examples' snapshots and Omar's shows' Look Books and sheets are unchanged); a longer one is drawn as its lines (`<br/>` between, the
  text still the whole name: `_wtlNmShow` / `_wtlNmStyle`). An editable tool's name carries `data-wtl-fit` (room on screen | on
  paper | size | spacing | ink): `_wtlRefreshPic` fits a router renamed in place again (`_wtlNmSet`, the focus kept) and
  `_wireBuildAdvancedExportSvg` fits it again on paper to the room the removed pencil leaves and drops the mark (`_wtlNmPaper`).
  A CONVERTER is untouched (one or two lines, `-webkit-line-clamp:2`). Help > Wire > Tool headers says the third line. Checks: G1
  renamed in place (NETGEAR whole on three lines; the longer name cut at 11 px on screen, whole on paper at 12.5 px), F4 renamed (name
  only); new N1-N6. The phone is frozen: not looked at (its read-only Simple drawing uses the same code).
- **16lc-midword** (owner, 2026-10-02, on top of 16lc-names, not released; search `16lc-midword`). Omar, shown CORE_SW_01_STAGE_LEFT_RACK_A
  on a network switch drawn "CORE_SW_01..." at 11 px on ONE line with two lines empty (v0.8.1 broke it mid-word at 15 px): "Break
  mid-word as a last resort — only when a word can't fit even at the smallest size, split it anywhere onto the empty lines, the way
  v0.8.1 did." `_wtlNmFit`'s last branch now asks first whether a piece (`toks(11)`: a word; a word too wide, its parts after each
  hyphen) is wider than the line at 11 px. No: the 16lc-names 11 px cut exactly as before (a name only too long for three lines,
  e.g. FEED STANDARDS DANTE ENGINEERING CONSOLE on the switch, keeps its words whole: the first try of this build split those too,
  "FEED / STANDARD / S DANTE...", and was fixed before release). Yes: `_wtlNmMid(s, R, f, ls, W)` draws the name at the bar's own
  size f (18; 15 on a network switch) the way CSS `overflow-wrap:anywhere` did in v0.8.1: pieces again at f, a piece that does not
  fit the rest of its line starts the next, a piece wider than a whole line fills it to the last grapheme that fits (`Intl.Segmenter`;
  the letter spacing counted once a grapheme, `_nfW` counts it once a UTF-16 unit) and goes on; three lines, the rest joined on the
  third and cut with ... (`white-space:nowrap` + `text-overflow:ellipsis`, as 16lc-names). The lines are the name cut in order (every
  space kept), so the text is the whole name and `_wtlNmSet` / `_wtlNmPaper` (reads textContent) work unchanged; on paper the rule
  runs again in the paper room (CORE_SW prints whole: CORE_SW_01_S / TAGE_LEFT_RA / CK_A). Rule-1 / rule-2 names, converters, the
  cards (`_nfFit`) and the empty picture box's name (`_wtlLines`) are byte for byte unchanged (a 658-name sweep, base vs this build:
  every tool, three accessibility sizes, two zooms, the light and dark sheets).
  Help > Wire > Tool headers: one clause (only a word too long even at the smallest size is split mid-word, at full size). Checks:
  N3 renamed in place (MICROCONVERTER BIDIRECTIONAL on the switch: MICROCON / VERTER / BIDIRECTIONAL... at 15 px), new M1-M6; G1 and
  N5 unchanged (their long switch name is rule 2). The phone is frozen: not looked at.
- **16lc-midword-fix** (the attackers of 16lc-midword, 2026-10-03, not released; search `16lc-midword-fix`). Inside the last resort
  only. (D1) a line that broke at a no-break space (Option+Space) or a full-width space (a Japanese IME) kept it at its end, where the
  browser draws it under `white-space:nowrap`: the line ran past its block and ended in ... with letters hidden (lines 1-2 too). (D2)
  ß / ﬁ / ﬂ / ŉ were measured a letter spacing short (the capitals draw ß as SS), so "filled" lines ran past the block (on paper a
  letter or two lost mid-name). (D3) the test measured with `_nfW` (the spacing once a UTF-16 unit): decomposed accents (macOS file
  names), emoji, flags, Thai / Devanagari marks and Arabic (not letter-spaced by the browser) were taken as too wide at 11 px although
  they fit, and broken mid-word (SCÈNE_CÔT / É_A; 16lc-names draws it whole at 11 px). (D4) Arabic lines not filled. (D5) the whole name
  was laid out though three lines show (40,000 letters: 2.4 s a redraw). Now `_wtlNmX(t, f, ls)` measures as drawn: capitals
  (`toUpperCase`), the letter spacing applied by the canvas itself (`letterSpacing`, Chrome 99+; Electron 33 has it), equal to the
  drawn width on every script tried; without it, the spacing once a drawn grapheme. `_wtlNmTooWide` (the test) and `_wtlNmMid` (the
  lines) use it; a line is measured as drawn (a run of spaces once, the spaces it ends with not at all) and the no-break / full-width
  spaces a line ends with are written in `<span style="font-size:0;letter-spacing:0">` (`_wtlNmLineHTML`, only for a last-resort
  name, `F.mid`): not drawn, not counted, the text still the whole name; `_wtlNmMid` stops at two full lines (the third is the rest).
  `_nfW`, `_nfFit` and 16lc-names' own loop and 11 px cut are untouched, so a name the test does not send to the last resort is byte
  for byte the 16lc-names page's. A consequence of measuring as drawn: a name whose ß word is wider than the line at 11 px as drawn
  (which `_nfW` took as fitting) now goes to the last resort. Help > Wire > Tool headers: "only when a word is too long even at the
  smallest size is the name split mid-word, at full size" (it said "only a word ... is split": untrue, every word too long for its
  line at full size is split). Checks: M6 renamed in place, M4's accents decomposed (name unchanged), new X1-X6. The phone is frozen.
- **16lc-onlyword** (owner, 2026-10-04, on top of 16lc-midword-fix, not released; search `16lc-onlyword`). Omar, shown that the last
  resort drawn at the bar's full size split or cut the other long words of the name (BLACKMAGIC CORE_SW_01_STAGE_LEFT_RACK_A on a
  network switch: "BLACKMAGI / C / CORE_SW..."; MICROCONVERTER BIDIRECTIONAL: "MICROCON / VERTER / BIDIRECTI..."): "Split only the word
  that can't fit — Make the name a bit smaller so the other words stay whole, and split only the word that can't fit even at the
  smallest size"; for a word with a hyphen that fits a line (MD-HX_AJA, rack-b): "Keep the word whole" (it already was). Only the last
  resort changes: `_wtlNmSize(words, R, base, ls)` (new) takes `_wtlNmTooWide`'s pieces (a word; a word wider than the line at 11 px,
  its parts after each hyphen), UNFITTABLE = wider than the line even at 11 px, FITTABLE = the rest, and returns the bar's own size when
  every fittable piece fits a line there, else the largest size in 0.5 px steps down to 11 px at which every fittable piece fits a line
  whole (every width `_wtlNmX`'s, as drawn); `_wtlNmFit` passes it to `_wtlNmMid` instead of the bar's size, and `_wtlNmMid` is
  unchanged: at that size only an unfittable piece is wider than a whole line, so only it is split mid-word, and a fittable hyphen word
  fits a line whole. A name with no fittable piece (CORE_SW_01_STAGE_LEFT_RACK_A alone, a 105-letter router name) and every name that
  does not reach the last resort are byte for byte the 16lc-midword-fix page's; converters, the cards (`_nfFit`), the empty picture box
  (`_wtlLines`), 16lc-names' loop and 11 px cut are untouched; on paper `_wtlNmPaper` runs the same code in the paper room. The size
  counts every fittable piece, also one that ends up on the third line. On the switch: BLACKMAGIC CORE_SW... at 13 px (BLACKMAGIC /
  CORE_SW_01 / _STAGE_LE...), MICROCONVERTER BIDIRECTIONAL at 11 px (MICROCONVER / TER / BIDIRECTIONAL, whole), MD-HX_AJA CORE_SW... at
  14.5 px (MD-HX_AJA whole). Help > Wire > Tool headers: "only a word too long even at the smallest size is split mid-word, at the
  largest size that keeps the other words whole" (it said "... is the name split mid-word, at full size"). Checks: N3, M2, M4, M6
  renamed in place (they pinned the full-size split of a fittable word, or Help's "at full size"); new O1-O7. The phone is frozen.
- **16lc-onlyword-fix** (the attackers of 16lc-onlyword, 2026-10-04, on top of 16lc-onlyword, not released; search
  `16lc-onlyword-fix`; every case reproduced by real input first). (A) The last resort's new size was chosen at 100 % only. Help >
  Accessibility 90 % / 115 % is the body's CSS zoom and the drawing is not fitted again when it changes; under it Chrome draws emoji
  and flags up to 5 % wider (whole-pixel advances at the zoomed size) and Japanese at 15-17 px 2 % wider, while the size packs a
  fittable word to within a pixel of its line: that word ran past its block and ended in ... (network switch "📺📺📺📺📺📺📺
  CORE_SW_01_STAGE_LEFT_RA" at 11.5 px; a router named 33 Japanese letters + 70 x 照 at 16.5 px). `_wtlNmSize` now takes a size only
  when `_wtlNmZoomOK` agrees: every fittable piece also fits its line as drawn at 90 % and 115 % (and any other size in force),
  measured on a hidden span appended to `<html>` (outside the body, so its own CSS zoom is the Help size) and removed at once; no
  canvas reproduces the zoomed widths. A piece of printable ASCII only (the bar's face keeps its width under the zoom, within 0.1 %)
  and a piece narrower than 0.8 of the line are not measured, so a Latin name is fitted exactly as before. On paper (`_wtlNmPaper`;
  Simple's sheet via `o.paper`, `paper: ro`) `_wtlNmPap` is set and only the 100 % measure counts. (B) `_wtlNmSize` measured every
  piece of the whole name (a pasted 40,000-letter router name redrew about a third slower than on the 16lc-midword-fix page): each
  distinct word and piece is measured once, the fittable pieces widest first; the size found is the same. Not changed (questions for
  Omar): a fittable word behind the ... still counts; a hyphen word that fits a line at 11 px is kept whole at a smaller size; a
  mid-word-filled line (only an unfittable word) and a line packed with several fittable words keep the 100 % layout and can still
  run one letter past at 90 / 115 % (rule 4, as on the base page); the words of an EMPTY picture box on paper. Checks: new OF1-OF3
  (OF2 pins paper at 100 %). The phone is frozen.
- **16lc-onlyword-fix2** (the verifier of 16lc-onlyword-fix, 2026-10-05; Omar chose to fix both before v0.8.2; on top of
  16lc-onlyword-fix, not released; search `16lc-onlyword-fix2`; both reproduced by real input first, both only with Japanese or
  emoji names at Help > Accessibility). (D1, a regression of 16lc-onlyword-fix) `_wtlNmZoomOK` measured each fittable PIECE at 90 % /
  115 %, but the smaller size it chose let `_wtlNmMid` pack two fittable pieces on one line at 100 %, and that LINE overflowed at
  115 %: a 10x10 router '照' x 31 + '1 🎤 ' + 'Q' x 120 at 16.5 px ('照…1 🎤 / QQQ / QQQ…') ran 9.19 px past its bar and hid "1🎤"
  (16lc-onlyword: 17 px, every word whole). Now every line of the layout at the size that holds a fittable piece must show whole at
  90 % and 115 % too (`_wtlNmZoomLines`: the 100 % layout's lines that hold a fittable piece, found by their places in the name; a
  line of only an unfittable word's letters and a last line cut with ... at 100 % are not counted). This also answers 16lc-onlyword-fix's
  question about a line packed with several fittable words: such a name (emoji words at a router's 18 px that ran past at 90 %) is now
  drawn smaller until the line shows whole. (D2) the limit was R (the line less its pixel of air), not what shows: '照明調整卓AB
  CORE_SW_01_STAGE_LEFT_RACK_A' on a network switch, whole at 90 / 100 / 115 % at the bar's 15 px, was drawn at 14.5 px. The block
  under the zoom is not the room either: the tile's 1 px borders are drawn a whole device pixel wide, so the block is about 0.28 px
  wider than the room at 115 % and 0.2 px narrower at 90 % on a 1x screen (with the room as the limit, '🎤🎤🎤🎤AB照
  CORE_SW_01_STAGE_LEFT_RACK_A' took 13 px and lost "B照" at 90 %). The limit is now the block as drawn: the room inside 1 px borders
  laid out in the same hidden zoomed box (never wider than the real block: the bar's other widths only widen it). A name whose every
  fittable word shows whole at 90 / 100 / 115 % at the bar's own size stays at it; '照明調整卓本J' / '本1' still go to 14.5 px. The
  100 % fit keeps its pixel of air; printable ASCII and pieces / lines under 0.8 of the line are not measured (a Latin name is fitted
  exactly as before); paper is unchanged (`_wtlNmPap`). Speed: a line that is one piece is measured once, and `_wtlNmFit` draws the
  layout the line check made at the size found (`_wtlNmZL`, consumed at once) instead of laying the name out again. Checks: new OG1
  (D1), OG2 (D2), OG3 (pins the block as drawn). The phone is frozen.
- **16lc-vpcards** (owner, 2026-10-05 / 06, r16lm SPEC A, on top of 16lc-onlyword-fix2, not released; search `16lc-vpcards`). Omar:
  "Video Preset Advance Cards are wrong, I/O Patch Cards are correct ... in sizing of the box in Wire should be the same sizing in
  Video Preset Advance ... if Source 1 (input 01) is millumin A everything that happens to the card anywhere on the program needs to
  match up everywhere else"; card colour = the cable colour; destination / AUX cards "Left panel, like Wire"; add card "Same as I/O
  Patch"; new AUX "ON in every preset"; card "V2: + reset, trash, S1 number". ONE CARD: the I/O Patch card (`_iogCardHTML`, with the
  card object `_iogSrcObj` / `_iogOutObj` factored out of `_iogRender`, whose markup is unchanged) is the card of Wire's left panel
  (Simple and Advanced, desktop; the phone keeps `_wireSourceCardHTML_panel` & co: frozen) and of the Video Presets > Advanced left
  panel, at Wire's size (mockup V2): `_lbcSrcCard` / `_lbcOutCard` add only the drag (`c.rootAttrs`: Wire's old drag starts; a Video
  Presets SOURCE card `data-src` + `_fsSrcDragStart`, destination / AUX cards do not drag there). Every control is the I/O Patch's:
  its delegated handlers (name menu, name box, Reset / trash, Enter) and keyboard (menu walk, Enter / Space on a picture or an add card)
  also answer on `#wire-panel-left .iog-card` / `#fs-left-panel .iog-card`; `_sysOpenDropdown` gives their menus the I/O card's classes;
  "used in this show" (Resolution) and the destination name menu read the panel the menu came from (`trigger`). Redraws: an I/O
  edit ends in `_sysRender`, which now asks the open Wire / Video Presets page to redraw (`_lbcAfterSys`, next tick, scheduleRender);
  a Wire card function (picture, colour) ends in `_wireRender`, which redraws the Video Presets panel (`_lbcAfterWire`). The panel
  (`_fsRenderSources` / `_fsPanelHTML`) is redrawn only when its markup changed, keeps the focus (`_iogSpot` / `_iogRefocus`), lets a
  press inside it finish first (`_lbcLater`) and keeps the DOM during a drag (`_fsDragNow`); a press in a card's box never drags the
  card (`_lbcFieldDown`). LAYOUT: Wire > Simple's section headers (`_fsPaneHdr`), ALL SOURCES (IMAGES | VIDEO under it), ALL
  DESTINATIONS (no backdrop), AUX / DSM, no Multiviewers; the old header is only the collapsed strip; sections open / closed per machine
  (`lb_fs_panes`, not in the show). Each section ends with I/O's wireframe add card (`_iogAddHTML(sec, cls, o)`, o = { fn, label, tip }):
  `_fsLbcAdd` makes the I/O Patch's own add (`_iogAddItem`, factored out of `_iogAdd`); the Video tab's opens the file picker. A new AUX
  is on in every preset from every add (`_sysAddAUX` now does what `addDSM` does). LOOK: no stylesheet rule added; `_lbcCloneCss`
  copies, at run time, the `#io-grid .iog-*` card rules and the `#wire-overlay .wire-*` card / pane rules for `#fs-left-panel` AND
  `#wire-panel-left` (the same copy, same order, so a Video Presets card computes Wire's styles), then `_LBC_FIT` (the mockup's fit
  rules) and `_LBC_FS`; a selector naming blend / overlap / dead- / aoi / :root or a Look Book canvas name is never copied, and none
  starts with #wire-overlay (the Wire export and the Look Book never see these). The Video tab's file cards are unchanged (their round
  is 16lc-vpvideo). Checks: new VC1-VC10 (VC7 pins the drag). The phone is frozen.
- **16lc-vpvideo** (owner, 2026-10-05 / 06, r16lm SPEC B, on top of 16lc-vpcards, not released; search `16lc-vpvideo`). Omar: VIDEO
  tab "we still want to see that video information" -> Option C; "Show them everywhere, it should be this, but when you are not in
  video preset, advancer it should not play out just show the cover image. still work to drag and drop anywhere like normal." VIDEO
  TAB CARD (`_fsMediaCardHTML`, Option C): the V2 card frame (`wire-source-card iog-card iog-k-src vc vc-c`, data-iog-key src:NAME, no
  `iog-foot`) with a video job per slot: cover picture, a click = `_lbvPlay` (a `video.fs-prev` in the picture, one at a time, Video
  Presets only; `_lbvTick` counts the length chip and fills the colour bar); chips fps / VIDEO-IMAGE / length; the colour bar = the
  waveform from `media.peaks` (`_lbvWave`) or NO AUDIO; the shuffle square = the trash (`_fsRemoveMediaAsk`, today's confirm); the I/O
  name cell without the name list (its delegated handlers rename through `_sysHandleSourceRename`); read-only size / type boxes; a missing
  file = `vc-missing` (dashed, RELINK, not draggable; the picture calls `_fsPickMedia(name)`). Styles: `_lbvCss()` appended by
  `_lbcCloneCss` (no stylesheet rule). A RENAME KEEPS THE FILE: `_sysApplyGlobalRename` and `_fsRenameContent` call `_lbvMoveFile` (the
  same object URL, so a layer playing it keeps playing; `_mdbPut(new)`, the old key kept for Undo / reopen); `_fsMediaUrl` falls back to
  `_lbvFind` (the blob in memory with the item's size / type / file name) after an Undone rename; `_fsAttachBlob` revokes only an
  unshared URL (`_lbvShared`). FILES EVERYWHERE (desktop, `_lbcOn`): `_lbvCover` = a file's cover as the picture of its I/O card
  (`_iogCardHTML`, no remove ×) and of its Wire tiles / I/O Advanced minis (`_wireSrcThumb`); Wire's left panel lists every file
  (`_lbvWireNames`; `_wireBuildAllSourceNames`, the drawing and its fingerprint are unchanged); a file dropped on Wire Simple
  (`_slbDropCard`) or Advanced (`_wireAdvDrop`) that Wire does not draw yet gets a sources[] entry with the colour its card showed
  (`_lbvShowSource`) in the drop's Undo step. I/O-ONLY SOURCES EVERYWHERE (Omar drops 16jh): Simple's layer panel list and AUX
  PROPERTIES list sources[] names that are not library / built-in items (`_lbvIoItems`; no × / ✎ on those rows; a file's dot shows its
  cover, `_lbvBg`); an I/O-only source a preset uses (`_lbvInPresets`) is a preset source: `_sysRowDelete` asks, the Remove picker leaves
  it out, the Look Book's I/O Sources page lists it. Checks: new VV1-VV7; renamed RV1 (the Video card's trash is `.vc-trash`), RV2 (the +
  Add source tooltip). Not changed: the relink still makes no Undo step and keeps the old size info. The phone is frozen.
- **16lc-vpaux** (owner, 2026-10-05 / 06, r16lm SPEC C, on top of 16lc-vpvideo, not released; search `16lc-vpaux`). Omar: AUX name
  "Rename everywhere", AUX box "Always fill". C1 RENAME EVERYWHERE: `_lbxOwnNamesGo(kind,id)` drops every preset's own name
  (`p.screenName` / `p.dsmName`) for that output; called by `_sysSetMeta` dest / aux 'name' when the name changes (every card name box and
  name menu: I/O, Wire, Video Presets), by AUX PROPERTIES' Apply (now `_lbxAuxRename` = `_sysSetMeta('aux')` + the drop; its header reads
  "Name · all presets"), by `homeSetScreenName` (the table's NAME box renames globally from ANY preset row; an emptied box renames
  nothing) and by Edit Show Info. An older show's own preset names (one show's P07 'dsm3') stay until that output is renamed. Destination
  Properties still has no Name box. C2 ALWAYS FILL: `renderDSMVisual` fills the box with `_lbxAuxFill(label, findContent(label))` (the
  content's `img` or its colour; no content = #1a1a1a), so a drop or a table cell fills like AUX PROPERTIES did; the stored `dsmColor` is
  no longer read for the fill; the Look Book's aux chips take the same colour. C3: the band pill's click goes through `_lbxPill` (a
  detail-1 click waits `_LBX_DBL` 300 ms; a detail-2 click cancels it, or puts back a toggle that already ran and pops its Undo step,
  and opens AUX PROPERTIES; detail 0 = Enter / Space switches at once); Destination Properties' and the backdrop window's Remove Globally
  (`_lbxRemoveDest`) and AUX PROPERTIES' Remove AUX Globally (`_lbxRemoveAux`) ask in `_sysConfirmModal` with the I/O trash's words
  (`_lbxDelBody`, read by `_sysRowDelete` too); the only screen left is refused before any question; `_fsEscProbe` counts
  `body > .sys-modal-overlay`, so Escape on a confirm over Advanced closes only the confirm. Every change is desktop only (`_lbcOn`):
  the phone (its AUX panel is the same window) keeps per-preset names, its old fill and immediate removes. Checks: new VA1-VA8; renamed
  RA1 (Remove AUX Globally asks), RA2 (the table's name on a later row shows on every preset). The Look Book snapshots of the three
  examples were regenerated on purpose (their AUX boxes fill and their chips take the colour). The phone is frozen.
- **16lc-vpfinish** (owner, 2026-10-06 / 07, r16lm SPEC: the answers to steps A and C and to the picture pack, on top of 16lc-vpaux, not
  released; search `16lc-vpfinish`). D1 SPEED: the 16kt-fix rule `body.lbn-measuring ... .preset-header *` is now `.preset-header`,
  `.p-name`, `.p-code`, `.del-btn` (the parts that animate a length); the `*` restyled the whole page at each toggle (twice per nudge).
  D2 the Advanced left panel's narrowest = `_lbfPanelMin()` (262 + the list's scroll bar; inline min-width 262); D3 the widest stays 360.
  D4 Wire > Advanced hand-made cards = `_lbfWcCard(kind,item,i)`: `_iogCardHTML` with the kinds `wcsrc` / `wcdst` / `wcaux`, class
  `lbf-wc`, number C1..; `_sysSetMeta`, `_sysHandlePick`, `_sysRowReset`, `_sysRowDelete` and the delegated name blur hand those kinds to
  `_lbfWcSet` / `_lbfWcPick` / `_lbfWcReset` / `_lbfWcDelete` / `_lbfWcNameBox` (their own data, one Undo step each; Reset and the trash
  ask); `_sysResClearOff` greys an output's Clear. D5 Destination Properties' `#sp-name` (Apply: `_sysSetMeta('dest',..,'name')`). D6 the
  table's x calls `_lbxRemoveDest` (asks). D7 `_lbfOneName()` empties every preset's `screenName` / `dsmName` in `_applyProjectText` and the
  draft restore, before the clean baseline (no Undo step, no Save light). D8 `_lbfFitStyle` / `_lbfFitCard`: the panel cards' name line
  breaks only between words; a word too long for 76 px is drawn smaller (down to 8 px); one too long even then breaks after _ - / .
  first (<wbr>); 16lc-vpvideo's overflow-wrap:anywhere rule is normal. D9 `_srcNameOrder()` ends in `_lbfFilesLast` (files after every
  other source; `_srcNameOrderRaw()` keeps the first-seen order for the two page-1 fingerprints, `_lbfRawOrder`, so an older show with
  files is not "Simple changed since page 1 was built" by this build). D10 + ADD VIDEO = `_lbfAddVideoHTML()` (236 x 114, no foot;
  `_lbfCss()` run-time rules). D11 an imported file's name is upper-cased (`_lbfUniqueFile`, case-insensitive), the Video card shows
  names as typed. D12 `_lbfFreeCable()` gives a file a free palette colour (`it.wireColor`), `_wireGetSourceMeta` falls back to it
  (assigned on first draw for older files, `_lbNotAChange`). D13
  `_sysAddSource` names the source `_lbfNewSourceName()` (Source N at SN). Desktop only (`_lbcOn`). Checks: new VD1-VD11; renamed in
  place RD1-RD19 (merge_probe.py RENAMES: VA2 / the move-arrows reload (older names cleaned on open), VA8 / the Help checks, and every
  check reading a hand-made Wire card by its old markup or its old kinds wcustom / wcustomd / wcustomm). The example snapshots did not
  change. The phone is frozen.
- **16lc-vpcards-fix** (owner, 2026-10-07, r16lm SPEC section E and the main session's 14:05 clarification, plus the attack round on
  16lc-vpfinish; on top of 16lc-vpfinish, not released; search `16lc-vpcards-fix`). NUMBERS (E2): `ioNums` = { src: {name: n}, dst: {id: n},
  aux: {id: n} } is show data (getProjectState, the browser draft, `_snapshot`, `_lbRestoreData`, the Escape put-back, a new show); the
  numbers it keeps never move, `_lbnSrcMap()` / `_lbnOutMap(k)` give the rest around them (a source: the lowest free number in first-seen
  order; a file: after every source; a destination / AUX: the lowest free in its list). `_srcNameOrder()` is the S number order (the phone:
  first seen), `_bdNo` the D number, `_lbnOutNo('aux',d)` the A number; every list (I/O grid, Wire / Video Presets panels, the I/O Excel, the
  Look Book's I/O Reference, the Remove windows) reads them. Opening (`_applyProjectText`, the draft restore: `_lbnOpen(had)` before the
  clean baseline) keeps every S number: a file without `ioNums` (older build) pins `_srcNameOrderRaw()` order, a file of this build pins
  what it showed; a file's colour is set there too. `_sysAddSource` pins the number it is named after (`_lbfNewSource()`: SOURCE n).
  The number box (`_lbnChipHTML`, `numEd` on `_iogSrcObj` / `_iogOutObj` only, so hand-made C1 cards stay plain) types a number:
  `_lbnCommit` refuses a taken one (Number in use), `_lbnSet` = one Undo step: Wire Simple frozen + materialized as drawn, every number
  of that kind pinned, a source's cable moved onto IN n when free (`_lbnMoveRow`). Renames carry the number (`_ioAdvRenameTwin('src')`).
  Page 1 of the I/O Advanced view labels a row that stands for a show item with its S / D / A number (`_lbnRowLab` / `_lbnRowSlot`: the
  page, the backup window, its Excel sheet); the two page-1 fingerprints read the number order. NAMES (E1): the I/O card's name rules are
  text-transform none (Wire / Video Presets copy them); new names in capitals (SOURCE n, DESTINATION nn via `_r4fDestName`, NEW SOURCE /
  NEW DESTINATION / NEW AUX/DSM, a backup-window row). ATTACK ROUND: a file's sources[] entry is made with its own colour
  (`_lbnFileCol` in `_sysSetSourceMeta`, `_wireGetSourceColor`, `_wireSetSourceField`), so an I/O box edit is one Undo step again; long
  one-word names shrink down to 7 px (`_lbfFitStyle0` FLOOR) before the 8 px break; a destination / AUX card's badge only on an uploaded
  picture; an AUX box with content draws its names on a black tag (also the Look Book); `_lbkDragBlur` on the card drags; `_lbgSbFit`
  widens the panels by an always-shown scroll bar; `_lbwSrcClash` refuses a show source's name on a hand-made Wire source. Checks: new
  VF1-VF14; renamed in place RF1-RF18 (merge_probe_fix.py RENAMES). Example snapshots: the three Look Books differ only by the AUX
  boxes' black tag. The phone is frozen.
- **16lc-vpcards-fix2** (owner, 2026-10-07, r16lm SPEC section F1 / F1b; on top of 16lc-vpcards-fix, not released; search
  `16lc-vpcards-fix2`). Every × in the Layer panel's Other library items list (openLayerPanelWithMode > wireEvents, `.lp-del`) asks
  first on the desktop (`_lbcOn`): it closes the panel, then a file (`_fsMediaItem`) goes to `_fsRemoveMediaAsk` (the Video tab card
  trash's own window; Remove = `_fsRemoveMedia`: layers, BGs, AUX, clip settings, the stored copy, one Undo step, `_fsTrash` gives the
  file back; since 16ma-sealed the copy stays and `_fsTrash` is gone) and a typed name to `_lpNameRemoveAsk` (the same showConfirm window, destructive, "Remove name": the layers
  `deleteCustomLabel` empties, any BG / AUX that keeps the name; Remove = `deleteCustomLabel`, unchanged, one Undo step). Cancel /
  Escape change nothing. The phone keeps the old at-once ×. Checks: new VX1 (the file ×: the card trash's window, Cancel, Remove, Undo)
  and VX2 (the typed-name ×); nothing renamed; snapshots unchanged. Known and NOT changed (a question for the owner): a file's
  sources[] entry (written once Wire / the I/O Patch has shown it) outlives `_fsRemoveMedia`, so after a removal the file's name stays
  a plain source on Wire / the I/O Patch; the card trash did that before this build too.
- **16lc-vpcards-fix3** (owner, 2026-10-07 ~20:00, r16lm SPEC section G: "the number change should not rearrange anything"; on top of
  16lc-vpcards-fix2, not released; search `16lc-vpcards-fix3`). The automatic B partner (16jh) and the S numbers. The previous build
  numbered a show in the order its I/O Patch DREW it, and that draw writes two things first: `_sysEnsureAutoPairs` (a PBP A / GFX A
  without its B gets it; `_srcNameOrderRaw` puts an autoB / pairOf right under its A) and `_sysSyncAllSourcesToCustomLibrary` (a show
  source the library lacks, not I/O-only, not built in, is filed after the library's own names). G1: `_lbnOpen(had)` for a show
  without ioNums first runs `_lbnOldShowDraw()` (the same `_sysEnsureAutoPairs` with `_lbnOpening` set: no number, no autosave, no
  compare; before the clean baseline) and pins in `_lbnOldOrder(raw)` order (the filing counted by reading the library as the draw would
  leave it, `customLibrary` swapped back at once; nothing written). G2: `_sysEnsureAutoPairs`' push goes through `_lbnAutoB(a, b, push)`
  inside its `_lbNotAChange` write: `_lbnFreezeAll('src')`, then the B is pinned at the first number after its A no live source has
  (never above its A; past 999 automatic), so nothing moves, a session file (numbered after the sources, unpinned) included. G3: no
  pairing place reads the B's place in the number order (page rows by name / backupOf: `_ioAdvEnsureAutoPairs`, `_ioBkAutoPair`,
  `_ioBkPlaceUnder`; P/B, the Backup window, `_ioBkTypeText`, `_wireAdvAddPatchTile` read the page rows / names), proved by real
  input with GFX B at S11 under GFX A S5: no fallback. Help: one sentence in the I/O Patch Numbers paragraph. Known: Wire Simple's
  router (unfrozen) numbers its inputs by place among the sources ON the drawing, and a file no preset uses is not drawn, so in the
  session a B numbered after such a file sits one input early until the file is used (the same as any source after an unused file in
  every build: F_old's PPT A is S4 on IN 3); the Look Book's I/O Reference prints the S number (an older show's Look Book counted the
  printed rows, so with an I/O-only B it said Source 2 where its own I/O Patch said S3). Wire Simple seen BEFORE the first I/O Patch
  visit already shows the B (the previous build showed it only after that visit). Checks: new VG1 (an older show: the numbers, the
  router before the I/O Patch, the cards, the Look Book, Save, no Undo / Save light) and VG2 (a session B: next free after its A,
  nothing moved, page 1 / Backup of / the Wire page tile); nothing renamed; snapshots unchanged.
- **16lc-vpcards-fix4** (main session 2026-10-08 00:35, r16lm SPEC section H; Omar's standing instruction: "the number change should
  not rearrange anything, if that will be any issue then it should be skipped complete for now"; on top of 16lc-vpcards-fix3, not
  released; search `16lc-vpcards-fix4`). The number features are SWITCHED OFF, numbering is the v0.8.2 candidate's (r16lj/fix) again.
  Why (the fix3 verifier, r16lm/fix3/verify): a B made with the I/O Patch on its Advanced view comes in as a page-1 twin
  (`_ioAdvEnsureAutoPairs` + `_ioAdvSyncPage1ToSimple`, `_sysRender` returns before `_sysEnsureAutoPairs`), unpinned, so a session file
  moved and later the B itself; a real show's Advanced page 1 / its Excel sheet were not the previous build's; deleting an older show's auto B
  left Wire Simple's (positional) router out of step with the kept S numbers. One switch, `_lbnOff()` (the fix4 block, returns true),
  gates every place the number code decides: `_srcNameOrder` = `_srcNameOrderRaw` (D9 off; `_srcNameOrderRaw` is r16lj/fix's
  `_srcNameOrder` byte for byte); `_lbnPins` {} and `_lbnPin` a no-op (no ioNums read or written: F1 / F3 / G2 pins, `_lbnFreezeAll`);
  `_lbnSrcMap` = the place in that order; `_lbnOutMap` / `_lbnOutNo` / `_bdNo` = the place in the list (r16lj/fix's counts);
  `_lbnSortOut` keeps the list order; `_lbnNextOut` = r16lj/fix's count + 1; `_lbnRowNo` null (page 1 rows, the backup window and page
  1's sheet keep their row numbers); `_lbnChipHTML` draws the plain box (no tabindex / role / handlers), `_lbnEdit` / `_lbnSet` return;
  `_lbnOpen` writes no number and makes no B (G1 off: the I/O Patch draw makes it, as before), only a file's colour
  (`_lbnFileColsOpen`); `_lbnAutoB` just pushes; `_lbnMoveSrc` returns; `_lbfNewSource` names + ADD SOURCE after the place it lands
  (the end of the order: SOURCE n = raw length + 1). getProjectState and the browser draft carry no ioNums (an ioNums a file carries is
  not read). Kept (H2): the number box shown on every card; the Look Book's I/O Reference prints `_lbnSrcNo` (now the order number:
  r16lj/fix printed a running count of the printed rows, so an older show with an unprinted I/O-only B differs there, OCV2 LOGO Source
  3 vs 2); everything else of r16lm. The code of the number features stays behind the switch for a later round. Help: the I/O Patch
  Numbers paragraph, the + Add source lines, the Video Presets number box and file lines, Wire's card line. Checks: removed VF2, VF3,
  VF4 (typed numbers), VG1, VG2 (fix3's open / session B numbering); renamed RH1-RH4 (the fix round's RF1 / RF6 / RF7 / RF18 back to
  r16lj/fix's expectations), RH5-RH9 (VF1, VF5, VF14, VD8, VD11); new VH1-VH4 (files by order + no ioNums saved, the read-only number
  box on every card kind and page, an older show opened as r16lj/fix, a session B right under its A); snapshots unchanged.
- **16lg-blend** (Omar 2026-10-07 / 08, r16lo SPEC rules 1-9, needed the same day for a client; on top of the v0.8.2 page 7689b432;
  search `16lg-blend`). A blend group is ONE COMBINED SCREEN. Omar: "PJ 1 and PJ 2 are one image now ... the first destination now
  becomes the master the second one should grey out ... BG should look like one solid image across both screens, and Layers should sit
  on top of everything ... clicking on the red line can still bring the pop up"; answers 2026-10-08: the slave's own BG / layers hidden
  and kept, its table row greyed, the Look Book the same as the app. One block of helpers (`_cb*`, before `_rcOverlapVis`):
  `_cbGroups(p)` = the EDGE blend groups of a preset (union-find over overlapping boxes, hidden destinations and backdrops left out; a
  group with a containment pair = a full stack such as a real show's P04 / P05, or with a rotated member, is NOT one); master = first in
  `screens` order. Stored per preset: `p.combo[<master id>] = {on, ids[, keep]}` (saved / undone / pasted with the preset; `addPreset`
  inherits it). `_cbNorm()` runs at the top of `render()` / `renderFullscreen()`: a group with no entry (matched by its master, else by a
  shared member, so a reorder or a deleted master keeps it) is NEW = made with this build = `{on:true}`; an entry whose group is gone
  goes and its master's layers are clamped back inside it (`_cbClampOwn`). `_cbOpen()` (= `_cbNorm(true)`) runs in `_applyProjectText`
  and the draft restore BEFORE the clean baseline: every edge group the opened show has gets `{on:false}` (an older show opens exactly
  as before: no Save light, no Undo step). `_cbFind(p,sid)` -> {g, role 'm' / 's'} for a combined member, null otherwise (null on the
  phone, `_cbLive`: the phone draws and keeps everything as before). LAYERS: the master's `{wf,hf,xf,yf}` stay fractions of the
  MASTER's own size from its own corner; `_cbBox(pid,sid)` widens `_layerPosBounds` to the combined rectangle (x0..x1 in master
  fractions, 0..1 for everyone else, so every clamp follows: drag, nudge, corner resize, layer window, reclamp) and `_cbMaxF` lets
  `setLayerSize` / the corner resize / the two reclamps / the layer window go up to the combined size; a layer keeps its place on
  screen when its group combines (no conversion), its pixel size when the blend amount changes. DRAWING (`_rcScreenBox`, so Simple,
  the Advanced tile, the preset cards, Display and the Look Book are one picture): the master's `.screen-inner` is transparent and
  holds `.cb-sl` / `.cb-bg` slices of the master BG laid over the combined rectangle (`_cbSlicesHTML`, one slice when the members fill
  the rectangle; `_cbBgCss` = the same BG priority as before with the media geometry taken over the rectangle); a slave's box and inner
  are transparent (the master's slices, drawn earlier in the DOM, show through) with no chips and no BG tag; the master's chips go in a
  zero-size `.cb-lay` (z 7) inside the master's box (same frame as `.screen-inner`, so every chip handler is unchanged and above every
  later box and the hatch, z 6). The red % chip has a double-click to `openBlendPopup` on every blend; inside a combined group it is
  drawn in its own `.overlap-vis[data-cb-mark]` at z 8 (above the layers; the PX box stays under them: a layer over the zone covers it,
  Omar's "on top of the blend zone information"). The blend pop-up gets the switch `#blend-popup-cb` (`_cbSwitchHTML` / `_cbToggle`:
  one Undo step; off stores the combined layer places in `keep` and clamps, on puts back each one still where off left it). Advanced
  mounts a combined master's BG clip once in its single `.cb-bg` (`_cbMountBg`); a drop on a slave's box sets the master's BG
  (`_fsDropTarget`). TABLE: a slave row `cb-slave`, opacity .62, BG cell BLENDED, the layer cells one `lbbd-td` cell BLENDED WITH <master>
  · ONE COMBINED SCREEN (`_cbTableBg` / `_cbTableLayers`, the backdrop's classes: no stylesheet rule added, the CSS trap). Advanced's
  Layers list: `_cbFsRow`. Look Book: the slave's breakdown column
  (`_cbBreakdownCol`), Layer Resolutions leave it out, the master's slot line its combined size (`_cbResTxt`); the cue-sheet Excel: a slave's cell
  "Blended with <master>" (style 19), the master's "Combined screen W x H (...)". Wire / I/O Patch unchanged (separate outputs).
  Help: a "One combined screen" row. Not done (said so): the BG media's live
  crop refit while typing in Advanced uses the master's own box until the release redraws it. Checks: RB1 renamed (the top / bottom
  check reads the % chip where it is now drawn); new VB1-VB7. Snapshots unchanged (the examples have no blend).
- **16lg-blend-fix** (r16lo fix step, 2026-10-08, on top of the 16lg-blend page a78ae22d; search `16lg-blend-fix`). Omar's answer A1 and
  the attack's findings. A1: a new layer on a combined master starts centred on the WHOLE combined screen (`_lbPlaceNewLayer` centres
  on `_cbBox`; every way a layer gets its first content goes through `setL`; the same arithmetic as before for everyone else). D1:
  `startHomeScreenDrag` HOLDS the combined screens once the press moves (`_cbHold`; `'dlg'` while its Create Blend Zone? question is
  open, let go by `_cbNorm` once that window is closed): `_cbNorm` does nothing while held, `_cbOnG` draws a group combined only under
  its own master's entry, the drop renders once. A destination passing over a combined screen and dropped back (or Cancel / Escape on
  the question) changes nothing; before, every mousemove re-keyed the entry and clamped the master's layers. D4: `_cbGroups` keeps a
  group with a turned member (`rot`): drawn as separate screens, no switch (`_cbGroupOf` null); its entry is paused
  `{on:false, rot:1, keep}` by `_cbPause` (the switch OFF's keep, layers clamped into the master) and resumed by `_cbResume` (the switch
  ON, kept places back for layers not moved since) when the member is turned back; OFF stays OFF; `_cbToggle` uses the same helpers.
  D5: `_cbSelDrop` (top of `render` / `renderFullscreen`) drops a pick on a slave's hidden layer (no window is closed: PJ 2's
  Destination Properties stays as it is, Omar 2026-10-08). D6: the layer window's X / Y on a combined master count from the combined
  screen's top-left corner (`_cbOrg`: shown = stored - corner, typed + corner; storage unchanged). A2 (flows probe only): `combo` is
  counted in `_PR_DEST` (Reset Destinations un-blends, so the entry goes; the page leaves it to `_cbNorm`, which also clamps). Help: the
  One combined screen row says where a new layer starts. Checks: new VF1-VF5. Snapshots unchanged.
- **16lg-blend-fix2** (r16lo R1, 2026-10-08, on top of the 16lg-blend-fix page ac735485; search `16lg-blend-fix2`). Omar: "disable this
  possibility when a blend has merged two destinations". While a destination is a member (master or slave) of ONE combined screen
  (switched on), its Rotation cannot be changed. The only live rotation control is Destination Properties (`#sp-rot`, its copy / paste
  / reset tools, Apply / Enter; Simple and Advanced open the same window). `_cbRotLock(pid,sid)` returns the preset where turning sid
  would turn a member of a combined screen (pid itself; on the FIRST preset also every preset without its own `rotations[sid]`, since
  a P01 rotation is show-wide), null otherwise (always null on the phone). `_cbRotSync(pop)` (window build, top of `render` /
  `renderFullscreen`) greys the row with inline styles: box disabled, Paste / Reset disabled, Copy live, the row's title = the app
  tooltip (`_CB_ROT_OFF` + how to free it; the other preset's code when it is one). Refused underneath: the Apply skips a disabled box,
  `_spTool` refuses a rotation paste / reset, `setRotationSmart` returns before any Undo step or question, and the dead 16hu code
  (`fsStartRotate`, `fsPasteProp` / `fsResetProp` 'rot') is guarded too. `setRotation` (the data setter) is NOT guarded: the probe's VF3
  and older checks turn members through it, and D4's pause / resume still handles a member turned elsewhere (the phone, a show).
  Every real way to change the combined state while the window is open (Undo, the pop-up, a canvas press) closes the window first; the
  sync is a safety net. Help: the One combined screen row says Rotation is off. Checks: new VR1. Snapshots unchanged.
- **16lh-mods** (r16lp F2, 2026-10-08, on top of the v0.8.3 page ab6a9a0d; search `16lh-mods`). Omar: "when i use blend mode ... and
  leave the program and come back ... the blend zone is tunred off ? why is that?"; his answer "Remember all Modifiers". The four
  Modifiers switches (AOI Overlays, Blend Zones, Dead Space, Free Position) stay the way the user left them, on this computer:
  `loadAdvSettings` puts `localStorage lookbook_adv_settings` back at load (before the first draw) through `_advApply` (body classes,
  `_advReflectMenu`, `_advReflectBtn`), and New Show no longer clears it; this replaces the 2026-06-02 rule "a fresh start every time
  the app launches". Still NOT in the show file, never an Undo step, never the Save light. The menu ticks and a flip read this window's
  body classes (`_advNow` via `_advCur`), and a `storage` listener applies a flip made in another window (the desktop show windows
  share one localStorage), so every open window and the next launch agree. The phone (is-mobile, frozen) keeps the old rule exactly
  (all off at every load and on New Show, the key cleared, its menu reading the key); `_advPhone` repeats initMobileShell's phone test
  because `detectMobile` runs after `loadAdvSettings` at load, so a desktop browser window 768 px wide or less at load counts as the phone
  and forgets the switches as before. `_advReflectBtn` still marks `#tb-adv`, gone since 16kq: there is no toolbar mark, only the menu
  tick. Texts: the MODIFIERS tooltip and Help (Turn it on row). Checks: new F2-1 .. F2-5 (an iframe of the page = the restarted app /
  a second window). Snapshots unchanged.
- **16lh-bgtxt** (r16lp F3, 2026-10-08, on top of the v0.8.3 page ab6a9a0d; search `16lh-bgtxt`). Omar: "the back ground image i
  added ... the look book didnt show any BG information was use, yet the visuals did" (his "Test Blend": PJ 1's BG an uploaded JPEG
  put straight on the destination, `screen.bg`, no library item, no name). The printed Look Book and the cue-sheet Excel printed only
  `getBgName` (a NAME), so a picture or a colour without one printed `BG —` / `BG: —` while the canvas, the table ("IMG Image") and the
  layer strip showed it. Now every BG print goes through `_bgPrintName(p,s)` (after `_bgExportInfo`) = the layer strip's
  `_lsBgInfo(p,s)` label when it has one: the name, else `Image` (own picture or `screen.bg`), else `Color #rrggbb` (own colour, or the
  destination's colour when not #1a1a1a), else '' and the caller's dash. Places: the cue-sheet cell's first line (`_doExportExcel`),
  the Destination Breakdown column's BG row (`breakdownColsHtml`), Show Combinations' `BG:` line, and `breakdownRows` (built, not
  printed). A blended slave keeps `Blended with <master>` (Excel, Breakdown); its Show Combinations cell is EXACTLY as before
  (`getBgName`, its own BG is hidden). Not changed: `getBgName` (sources, the pre-export check, Send, the smoke layout read the NAME),
  `_bgExportInfo` (name / detail / css), the CSV exporter (no button), Wire / I/O exports, the phone. Known: `_lsBgInfo` puts a
  picture before a colour, the canvas an own colour before `screen.bg` (a blend show's P02 PJ 2: dark colour shown, "Image" in the table,
  the strip and now the exports; asked). Checks: new F3-1, F3-2. Snapshots unchanged (every example BG is named).
- **16lh-fix** (r16lp fix step, 2026-10-09, on top of the combined page 9fb34568 = v0.8.3 + 16lh-fit + 16lh-mods + 16lh-bgtxt;
  search `16lh-fix`). The attacks on the combined page found: D1 (NEW, from 16lh-fit) on a fitted Simple tile a Free Position drag
  that made the canvas taller re-scaled the tile on every mouse move while the button was held (`_wpfFit.drawn` is keyed by the
  canvas size, so a taller canvas worked out a new, smaller scale): the box left the pointer (204 / 127 px on a 4 x 1920 show at
  2000 x 1087), the tile and its header shrank or widened past the area, the tile jumped on release. v0.8.3 never changed the scale
  for a taller canvas. Now `_wpfScale` returns, while a destination drag is held, the scale the tile was drawn with when the press
  began (`_wpfHoldSc`, kept in `_wpfFit.hold` with that drag's `_homeDragSafety` object, dropped by the first draw with no drag
  held), and `_wpfCentre` keeps the tile's width under it (`_wpfHoldOn`) also when the canvas filled the width (a canvas narrowed
  at the kept scale leaves room at its right instead of re-scaling under the pointer, which v0.8.3 did). Only a canvas grown wider
  than the tile's room (its 16iq width less the centring) shrinks the scale, as 16iq did. One re-fit follows the release. The
  corner handle (`_vmLock`) is unchanged. D2 (pre-existing) `_rcScreenBox`'s BG tag put the BG name into the HTML unescaped (also
  in the Look Book's canvas pictures, Advanced and the phone, which all draw `_rcScreenBox`): text in < > vanished and markup in a
  name ran; now `_esc(bgn)`. D3 (pre-existing) the table's BG / Color cell put its tooltip (it holds the BG name) unescaped into
  title / aria-label and the swatch's 3-letter label into the button: a " in a name spilled attribute text into the cell; now
  `_esc`. Not changed: D4 (pre-existing) a Look Book export writes the Wire metadata (`sources`) and the undo safety net records it
  as a step, so the first Cmd+Z after an export does nothing visible (reported, left for its own round). Checks: new 16lh-fix D1,
  D2, D3. Snapshots unchanged (the examples' BG names hold no character `_esc` changes).
- **16li-bgsrc** (r16lq U1, 2026-10-09, on top of the v0.8.4 page eca64b96; search `16li-bgsrc`). Omar (picture omar_01): "at the bottom
  is says image and apple, i want to update the section to same IMAGE it own button, then Video, Source, I want a source to be able to be
  added to the BG ... is the destination is 3840x1080 and the source they picked is 1920x1080 then you only fill half, user need to go in
  and adjust the resolution"; his answers: "Left edge", "Size it like a layer", VIDEO "Yes, same as today's clips". The Preset Background
  window of a destination (`openColorPop`) ends in `#cp-bgsrc`: IMAGE · VIDEO · SOURCE (all three `onclick^="triggerScreenImageUpload"`, so
  every skin rule of the old Image button gives them its look; `triggerScreenImageUpload(sid,pid,mode)` sends 'video' / 'source' to
  `_bgsMode`), the source list `#cp-bgsrc-list`, the size boxes `#cp-bgsrc-size`; today's Image button beside APPLY is hidden in this
  mode only (`_bgsRowSync`, run from `cpUpdateInputs`, `openColorPop` and `closeColorPop`: a layer FX / content type / cable / Add
  Destination colour keep their buttons, the phone keeps today's row). DATA: `p.bgBox[sid] = {src,x,y,w,h}` in destination pixels
  (the master's for a combined screen); `_bgsRec(p,s)` = the box that holds: own, or P01's when the preset takes P01's BG name, and only
  while `getBgName` is `src` (`setBgName` drops a box of another name; the source renames carry `src`; IMAGE `_bgsDrop`s it;
  `clearPresetColor` and Reset Layers clear it, P01 keeps it with its show-wide names). SOURCE (`_bgsPick`): one undo step, the BG
  name, the box at the source's own resolution (`_bgsRes`: a file's media size, else `sources[].resolution`) from the frame's top-left
  (`_bgsFrame`: the destination, or the combined screen via `_cbBox`), the preset's own `bgs` / `colors` and P01's `screen.bg` go (the
  rest shows the destination's colour); no resolution = the old fill path. VIDEO (`_bgsVideo`): `_fsImportOne` then `_fsAssignBg`'s
  data path (name + cover in `p.bgs`), one undo step. `_fsAssignBg` sends an I/O source with a known resolution (not a media file) to
  `_bgsPick` (one behaviour). VIEW: `_rcScreenBox`'s bgStyle and `_cbBgCss` draw a box as ONE CSS background (`_bgsVal`: the source's
  picture or colour sized and placed, over `_bgsBase`), so Simple, the Advanced tile, the preset cards, Display and the Look Book agree;
  Advanced mounts a file's clip in the box (`_bgsGeom` in `_fsMountVideos` / `_cbMountBg`). Sizing: `_bgsSetBox` (boxes, Fill, Reset;
  a box taken from P01 becomes the preset's own copy, `_bgsOwn`), Advanced Properties `_bgsPropsHTML`, canvas handles `_bgsFrameSync`
  (live DOM only, class `lrh`, a MutationObserver on #canvas-area / #fs-canvas; shown while the window is open in Simple or the BG is
  picked in Advanced; the destination's `.rh` hidden meanwhile), drag `_bgsStartResize` (`_vpSnap` / `_vpPush`: one step). The name tag
  stays centred on the destination. Not changed: the Look Book / Excel BG text (the source's name), `_bgExportInfo`, the phone's own
  UI. Checks: new U1-1 .. U1-7. Snapshots unchanged (no example has a box).
- **16li-blendui** (r16lq U2, 2026-10-09, on top of the v0.8.4 page eca64b96; search `16li-blendui`). Omar (omar_02 / omar_03 / omar_05):
  the BLEND GROUP chip "a 30 percent black BG so its still transparent but also still readable"; the PX number "move ... down right
  above the percentage only when a BG has a name or a layer is played center screen" and "the percentage width to match that of the
  pixel count". The chip (`_rcBlendGroups`) gets an inline `background:rgba(0,0,0,.30)` (it was already z 9, above every BG, layer
  and the hatch; pointer-events none). `_rcOverlapVis`: the hatch box is no longer a stacking layer of its own (its hatch and shading
  keep z 6 each), so the PX box and the red % (`.blend-label`, z 11) are drawn above a combined screen's layers (`.cb-lay`, z 7) and
  the chip; a combined screen's % layer goes z 8 -> 11; both boxes are `_U2W` = 72 px wide, contents centred (the Look Book still
  drops the % by its `style="bottom:2px` regex). The PX box carries `data-bz` (x / y = side by side / top-bottom); `_u2Place` moves it
  right above the % (`bottom` = 2 + the % box height + 3, on the % box's own line, `data-stk="1"`) when a `.bg-tag > div` name pill
  or a layer chip (`.layer-chip[data-lid]`, not lid 0) of the same canvas is drawn where the PX box sits centred, less what a later
  destination box that is not see-through hides (`_u2Under`: a non-combined blend draws the 2nd destination over the 1st in the
  zone); back to the middle otherwise. Real rectangles, after every draw: a MutationObserver on `<body>` (an added `.overlap-vis` =
  a canvas drawn: Simple, the Advanced tile, the preset cards; Display clones the Advanced tile with it), the body class (Blend Zones
  on) and an IntersectionObserver for boxes drawn off screen (the preset cards under the Layers tab). The Look Book (`exportPDF`):
  `_u2LbCanvas` lays the canvas picture out on a hidden copy hung off `<html>` (outside `<body>`, so `body.adv-hide-blend` cannot
  hide it), decides the same way and writes the stacked style into the HTML (no script in the book; a show without blends prints
  byte for byte as before). A layer dragged over the zone moves the PX box after the drop (the drag itself does not redraw). Checks:
  new 16li-blendui U2-1 .. U2-5. Snapshots unchanged (the examples have no blends).
- **16li-print** (r16lq U3, 2026-10-09, on top of the v0.8.4 page eca64b96; search `16li-print`). Omar (omar_04 / omar_05 + omar_06 /
  omar_07): "it only needs to say 600 pixel over lap (31%) no 1080", "there is some notes there i cant read need to be just white
  letters there not no two different colors thing happening they should happen in all the section", "the verbiage AV LOOK BOOK is
  spelling over the lines". P1 the Look Book's BLEND ZONES rows (the one place the line is printed: the cue-sheet and I/O Excel print
  no blend line; Advanced's blend bar is editable px / % boxes) read `<px> pixel overlap (<pct>%)`: the overlap along the blend
  (`_blendAxisOf`, as the canvas' red % marker: width side by side, height top / bottom), the share of the smaller destination on
  that axis, rounded as before, no "~" (v0.8.4 printed `W×H px (~pct%)` with the WIDTH share even for a top / bottom pair: 100%).
  Blend group totals unchanged. P2 the DARK book ("Dark · For Screen") printed values in the colour made for the white page: notes
  (`.pnb-text` #0a1322 on the dark page, 1.1 : 1), the breakdown's BG detail (#4a5670, 2.6), crop / FX (#a04050, 3.1) and AOI
  (#a06010) lines, and the Contents heading (#0a1322, 1.0). Found by measuring every text of every page of 8 shows (7 in both themes)
  (u3/drv/audit.mjs); everything else under 3 : 1 is an accent LABEL in both themes (NOTES cyan, AUX / DSM amber, slot pills,
  P-code, headers) and stays. `_lbpInk(opts[, col])` gives those values an inline `color:#fff` (the Contents heading `#d6dde6`, as
  the other titles) only when `opts.theme === 'dark'`: no stylesheet rule (the CSS trap); nothing of P2 reaches the Light book.
  P3 the Wire sheet's right column (standalone Wire PDF / SVG / PNG and the Look Book's wire page; the column is the same size on
  every sheet, Letter to A0): `_wireLogoWordSvg` draws AV LOOK BOOK as before when it fits its logo cell (12 units clear of each
  line), else scales its size and letter-spacing together (27.1 px / 5.42 in the gate's Chrome: it was 304.8 units in a 294 cell),
  centres it on its letters and holds it with `textLength`; `_wireTbFitText` sets a Project block value too long for its row
  smaller (down to 8 px) and cuts it with "…" only when even that is too long (the 16kw-fix key rule); values that fit print byte for
  byte as before. Both measure with `_wireTextWidth`. Checks: new U3-1 .. U3-4. Goldens: the three examples' Look Books change one
  line each (the wire page's wordmark); their json and mobile.json do not.
- **16li-fix** (r16lq fix step, 2026-10-09, on the combined page 1f0e3435 = v0.8.4 + 16li-bgsrc + 16li-blendui + 16li-print; search
  `16li-fix`). The defects the two attacks found on the combined page: D1 a SOURCE BG cut off by the destination's edge: its handle sat on
  the visible part, the drag worked on the hidden corner (nothing moved on screen); now a cut-off side works from where it shows (pulled
  in, the visible edge follows the mouse; pushed out, the hidden part grows). D2 / D7 the outline and handles lived inside the
  destination's picture: a neighbour, a combined screen's other member or the blend hatch covered the right-hand handles (a press
  deselected the BG in Advanced, or moved the whole blend group and widened the canvas); now they are drawn one layer above the canvas
  (`.bgs-wrap`, z 12). D3 the Preset Background window ran off the screen (APPLY out of reach at 1440x900 with the list open, at the
  Electron minimum 1024x700 after every pick); now it takes the room under the toolbar and scrolls, APPLY kept at its bottom
  (`_bgsFit`). D4 Advanced Properties of a file picked with SOURCE still showed the old Source crop (centred Size check, dead sliders):
  not shown for a SOURCE BG. D5 SOURCE on P01 did not reach later presets carrying only P01's BG name (a real show's P07 / P08): a later
  preset without a fill of its own follows P01's SOURCE BG, as it follows IMAGE / APPLY (`_bgsRec`). Not fixed (pre-existing in v0.8.4
  for a clip dropped in Advanced): VIDEO on P01, later presets show the clip's name but no cover in Simple / the Look Book.
  Omar's additions: A1 "the blend group goes bottom right of the blend destinations, the PX and % stay inside the blend zone and go to
  the right": the chip at the group's bounding-box bottom-right (`_rcBlendGroups`; side by side unchanged); a top / bottom zone's red %
  at its right end (6 px in, bottom line) and the PX box right next to it (4 px), above it when a name / layer covers that place.
  A2 "Brighter colour code": the dark book's crop / FX lines #ff6b7a (7.0 : 1) and AOI line #ffb347 (10.8 : 1); values and notes
  white; light unchanged. A3 drag-to-move a SOURCE BG like a layer chip (3 px dead zone, kept inside the destination, a bigger one
  keeps covering it, snaps to the destination's edges / middle and the layers' edges, Shift no snap, one undo step; Simple with its
  window open, Advanced with the BG picked; a combined screen's other member's box is see-through for it). A4 (verbatim "make sure the
  re-sized size resolution update the source resolution to match and vice verse for this situation"): a SOURCE BG's W x H and its
  source's resolution are one value both ways (boxes, Fill, corner drag -> the source card: sources[], a page-1-made source's page-1
  row, a Wire hand-made card; a resolution changed anywhere -> every SOURCE BG of it, X / Y kept; one undo step; a file's own size until
  its card has one; layers keep their sizes); Reset now only goes back to the top-left. Checks: new D1, D2 D7, D3, D4, D5, A1, A2, A3,
  A4; U1-3, U2-4, U3-2 revised (their old expectations were what A4 / A1 / A2 replace). Snapshots unchanged.
- **16lj-followup** (r16lr, 2026-10-09, Omar "fix this after this run"; on build 16lj = r16lq final page; search `16lj-followup`).
  The three items left open after r16lq. D6 a clip set as P01's BG (VIDEO, or a clip dropped on P01 in Advanced): later presets that
  follow P01's BG showed its name and played it in Advanced but no cover in Simple, the preset cards, Display or the Look Book; now a
  later preset with no fill and no SOURCE box of its own whose BG name is P01's (the clip's) draws the clip's cover as P01 does
  (`_fuClip`, used by `_rcScreenBox`, `_cbBgCss`, the table's and the destination panel's BG swatches; draw only, no data change; a
  preset with its own colour or its own BG name keeps it). R1 a SOURCE BG's corner handles on a destination turned 90 / 180 / 270 resized
  along the unturned axes; the drag is now read along the turned axes (`_bgsStartResize`, as the move), the handle under the pointer
  follows it in Simple and Advanced, one undo step, the A4 write as before; the handles' cursors follow the turn (`_fuCursors`). W1 a
  source card made by hand in Wire › Advanced could not be picked as a SOURCE BG (not in the list; typing its name as the BG NAME first
  made a second card of that name, and I/O Patch's had no resolution); now the SOURCE list offers the hand-made cards under "Made in
  Wire" (their C numbers), and picking one makes it the show's source in the same undo step (`_fuWcAdopt` in `_bgsPick`: its
  resolution, cable type, colour, IP and notes go to `sources[]`, the hand-made card goes, its Wire tiles stay by name), so the A4 link
  runs through the one card: Wire card <-> BG <-> I/O Patch; page 1 by its usual rebuild offer. Checks: FU-1 .. FU-5. Snapshots
  unchanged.
- **16ll-blendpop** (2026-10-13, build 16ll on the v0.8.6 page 16lk; search `16ll-blendpop`). Omar: "isn't this the old style? the
  blend zone pop up remind me of the old style that we have since updated" + "the box should alway stay lined up the check mark is
  not needed"; a mock-up (git-ignored: `mockups/blend_popup_mockup.html`, `blend_popup_preview_options.html`) approved with the
  preview "Grey, like the canvas". The blend options pop-up (`openBlendPopup`, double-click a blend zone or its red %) now has the
  Destination Properties window's look: the `.pm` card copied under its own class `.bzp` (NOT `.pm`: `_lbPressInPopup` and
  `_lbClickIsInsidePopup` would treat it as one, a behaviour change), the `.pm-hdr` header (strip, BLEND ZONE, the members'
  names cut with ... and whole in the tooltip, the plain red close square of 16gl), sections BLEND · <preset code> (the switch,
  Blend Amount, Blend Percent: this preset, `p.positions` / `p.combo`) and RESOLUTION · all presets (`setDestResFromPopup` writes
  the destination), ONE grid (`.bzp-grid`, 1fr 64 12 64 22) so Blend Amount, Blend Percent and every Res row's second box share
  both edges and PX / % one column, 320 px wide so "CENTER LED Res" fits; no tick (`#blend-popup-guide` is gone; the % box keeps
  its green / amber / red, its tip is the box's title, which the app's tooltip system shows as `data-tip`); Break Blend is
  `.pm-btn-danger`; the boxes have no spinners (as the destination panel's). One combined screen is the app's sliding `.lb-seg`
  OFF | ON (data-seg `blend-cb`, the thumb mounted by the usual observer) but still `<button id="blend-popup-cb" role="switch"
  aria-checked>`: `_bzpCb` picks the side clicked, and a click on the switch itself (Space / Enter, its `<label for>`, a script's
  `.click()`) toggles; `_cbToggle` unchanged. The preview draws the screens like the Video Presets canvas: `_BZP_BOX` (#0d0e0f,
  the canvas's border) with the canvas's own `.screen-lbl` name tags, on the canvas checkerboard (`.bzp-prev`), the orange hatch and
  the geometry as before (vertical blends too). THE CSS TRAP: the Look Book copies every rule naming a word of
  `_pdfExtractCanvasCss`'s want list (blend, overlap, dead-, aoi, screen-lbl ...): the 25 new rules all start `.bzp` and hold none;
  the old `.blend-popup*` rules are left in place, unused (deleting them changes every printed Look Book's copied CSS and the
  three golden Look Books). Tests: the notes check counts the Res fields by `#blend-popup` (with `.blend-popup` it would count
  nothing and pass), the rotated-pair popup check reads the % box's green and no tick, NEW BP1 (card, preview, sections, one
  column, no tick, OFF / OFF again / ON with Undo steps, Break Blend, the close square). Snapshots unchanged. Phone: not looked at
  (frozen). **16ll-blendpop-fix** (Omar 2026-10-13, testing 16ll: "on and off should slide like the rest of the section"): the
  switch did not slide because `_cbToggle` ends with `_refreshBlendPopup()`, which rebuilt the pop-up (a new switch every flip).
  A flip from the switch (`_bzpCb`) now holds that rebuild (`_bzpHold`, read at the top of `_refreshBlendPopup`) and brings the
  switch and its line up to date in place (`_bzpCbSync`, from `_cbSwitchHTML`), so the `.lb-seg` observer slides the thumb and focus
  stays on the switch; `_cbToggle` is unchanged (the probe calls it directly). Check BP2 (same switch and thumb, seen between its ends).
- **welcome-grey** (2026-10-14, shell only: `electron/welcome.html`, `welcome-preload.js`, `main.js`; search `welcome-grey`). Omar,
  mock-up `mockups/welcome_mockup.html` approved: NO CYAN on the Welcome window (New Project like the other two buttons; pointed at /
  clicked / focus = `--hi` #5d6778 edge + a lighter grey face; the heading strip, a card's edge, More projects..., a list row, Browse
  for a file..., the tick box and the dialog's glow grey or gone). The Remove project? / File missing window has the I/O card's grey
  line icons, NO box at rest or pointed at and NO red (Omar: "too distracting"); only the icon brightens; the words are hover tips:
  - remove from list, trash move to Trash, x cancel (Esc too); File missing: folder find the file, -, x. A missing card, its list row
  or Open Last Project (last file gone) opens File missing instead of the Mac's alert; the folder -> `relinkRecent` (main.js): the
  Mac's Open window (.avlb only, the old folder if it still exists, else Documents › AV Look Book); a pick takes the old card's
  place (name and thumbnail kept, a duplicate card folded in) and opens the show; nothing picked changes nothing. The veil ignores
  the 2nd click of the double-click that opened the window (`e.detail < 2`). Reaches users only with a new installer.
- **16lm** (2026-10-14, build 16lm on the v0.8.7 page 16ll; search `16lm-`). Omar: "Yes, build the next round": the canvas % chip's
  marks and seven items of the 2026-10-11 full real-click test (`backups/rounds/fulltest_2026-10-11/REPORT.md`: major 6, minors 3,
  8, 11, 13, 20, 22). Every change is desktop only (`_lbcOn` / `body:not(.is-mobile)`): the phone is frozen and keeps its ways.
  - **16lm-chipmark**: the canvas blend % chip is the colour alone (green 15-25 %, amber under, red over), no tick / up / down arrow
    (Omar 2026-10-13 "the check mark is not needed", 2026-10-14 "Remove them"); the advice stays in its tip (`_blendGuide().tip`).
    The old chip check is renamed (its golden entry renamed where it stands).
  - **16lm-pxcap** (major 6): `setBlendPx` (the canvas PX box, the pop-up's PX, its % through `setBlendPctFromPopup`) caps the typed
    blend at the narrower destination's width less 1 px (its height for a top / bottom blend, which `_setBlendPxY` already held there
    without a word) in `_blendPxCap`, with a "Blend too big" note. Before, 5000 px on a 1920 pair put RIGHT to the left of LEFT and
    dropped the combined screen, silently. The blend options pop-up sits above the app's dialog (z 9999 / 9600): it closes for the note
    and opens again after it (onConfirm / onCancel). At the most (1919 on a 1920 pair) a chained third destination also overlaps the
    first one (geometry; the group and its combined screen stay). Check PX1.
  - **16lm-border** (minor 3): `_srcNameOrderRaw` ends with `_srcBUnderA`: every B paired on Advanced page 1 (`backupOf`, what
    "Backup of" prints, `_ioBkPrimaryNameFor`) and a PBP B / GFX B page 1 does not have yet (by name, the 16jh pair) sits right under
    its A; the S numbers follow (`_lbnSrcMap` reads the same order). The three "Simple changed since page 1 was built" readers
    (`_ioSimpleFingerprint`, `_wireSimpleFingerprint`, `_bdSrcParts`) run under `_srcBHold` (the order before the move), so no show
    is asked about a rebuild because a B moved up; `_slbFingerprintPart` calls rows that are the default in EITHER order no plan (rows
    stored by a Wire Simple edit after the move). Seen on a real show (S9 PBP B / S10 PBP A became PBP A / PBP B, its page-1 note still
    equal) and on a show saved by 16ll with B above A and both page-1 notes made (no question in I/O or Wire Advanced). Touches
    major 4 (a rename renumbers the sources after it), still open. Check SO1. **Taken back out in 16ln** (Omar 2026-10-17, the
    sources rules: "when the user pick primary and back up the source numbers stay the same"): the five edits read as in build 16ll
    again; SO1 is gone; the sources round sets the numbers by creation order (`backups/rounds/sources-names/SPEC.md`).
  - **16lm-slbtab** (minor 8): `_slbPtTabKey` (capture keydown): Tab / Shift+Tab in a Wire Simple router ID cell (`input.slb-pt`)
    commits it (`el.blur()` -> `_slbSetPt`, its redraw queued) and focuses the next / previous cell of the same column, again after
    the queued redraw; off either end the browser's Tab, as `_wireAdvPtTabKey` (16kk). Check WT1 (it types with
    `execCommand('insertText')`: a value set by script fires no change on blur).
  - **16lm-relink** (minor 11): `_fsRelinkFile` asks `_fsRelinkAsk` first: the same file (name and size as `media` has them)
    relinks as before; a picture for a video (or a video for a picture) is refused ("Not a video"); another file asks "A different
    file" (both names and sizes) and Use this file runs `_fsRelinkTake`: the details read as `_fsImportOne` reads them, one Undo step
    when they land, `media` and `img` replaced, the cover of every BG it is on (as `_fsSetCover`), `_mdbPut`, Save lit. Known limit:
    Undo brings the old details back but the file picked stays linked (files live outside the show). Check RL1.
  - **16lm-cvtitle** (minor 13): the Advanced title line reads `#cv-w` x `#cv-h` (the top bar's read-out, `syncCanvasSize`: the
    bounding box of every preset) instead of `totalW()` (the sum of the widths): Test_Blend 3840 -> 3240 x 1080. `_fsCvShown`. TS1.
  - **16lm-tablew** (minor 20): CSS `body:not(.is-mobile) #tbody .home-field input[name="t-s-name"]{min-width:110px}` (and
    `t-d-notes` 150 px): the Destination Combinations table keeps Name and Notes readable and scrolls sideways (a real show at 1280 px:
    25 / 51 px -> 110 / 150). No word of the CSS trap list. Check TW1.
  - **16lm-whcheck** (minor 22): `_spSizeOk` at the top of Destination Properties' Apply: a Width / Height outside 67-7680 /
    67-4320 (`updateScreenSize`'s limits) says "Size out of range" with the range, puts the size back (and the Aspect line,
    `_spAspectSync`), keeps the window open with the cursor in the box, applies nothing. The old document click closer (its
    `#screen-panel` line) now leaves clicks inside `#dlg-overlay` alone, as `_lbClickIsInsidePopup` already did: before, a click on
    the note's OK closed the window. A click anywhere else still closes it. Check WH1.
  - Not changed: minor 28 (Wire Simple adds the BG name MILLUMIN BG as a 12th source, Save dark): BG names are sources by design
    (`_wireBuildAllSourceNames`), the colour fill is "looking is not a change"; put to Omar before any change.
  - Tests: the chip check renamed, PX1, SO1, WT1, RL1, TS1, TW1, WH1 new (flows 775 -> 782); each new check failed on the 16ll page
    for its own reason and passes on 16lm. Snapshots unchanged.
- **16ln** (2026-10-17, build 16ln on the local 16lm; search `16ln-`). Omar: the full test's majors 1-5 as he answered them, "Majors
  first, then sources", and the two he added while the first gate ran (6, 7). Desktop only (`_lbcOn` / `body:not(.is-mobile)`)
  except 16ln-notes, which is about the file itself.
  - **16ln-notes** (major 1, Omar: "notes should be saved and transfer and be added to the excel or lookbook prints out at all
    times"): the Phase 1C conversion in `_applyProjectText` (a destination without notes takes the first preset note) ran on EVERY
    open, so an emptied destination note came back as "Doors open ..." and the next save wrote it. It runs only for a file older than
    version 3 (per-destination notes came with version 3, 2026-05-16, in the backups). Notes print as before: preset notes on the cue
    sheet and the Look Book's preset pages, destination notes in the Look Book and the I/O Excel. Check NT1.
  - **16ln-modalkeys** (major 2): the older windows (`.sys-modal-overlay`: `_sysConfirmModal`, the Remove pickers, Backup, Rename,
    Custom resolution, Wire's count / ask windows) left the keyboard on the page (Enter pressed the trash behind again: a second
    question whose buttons answered the first one's callbacks; Backspace / Cmd+Z acted behind). `_dlgKeyGuard` now takes the top one
    (`_sysModalTop`) as its box (Tab inside, held Enter / Space dropped, page keys stopped), Enter / Space from the page behind go to the
    window (`_sysModalFocus`), a MutationObserver on body puts the focus in a new one 40 ms after it opens (after the window's own focus
    code), and `_sysConfirmModal` refuses a second question. Escape untouched: each window answers it (`_lbEscTop` lists them with no
    closer). Check MK1 (in Wire: the picked tile survives Backspace behind the question).
  - **16ln-bgown** (major 3): `_bgsRec` gave a later preset P01's SOURCE box whenever it had no fill of its own (16li-fix D5, "its own BG
    name or not"), so P02 PROJECTION 04 with its own BG name MEDIA SERVER drew P01's IMAG box while the table and the Excel said MEDIA
    SERVER. The box is followed only when the preset's BG name is P01's (`q.src===nm`), as P01's clip already was (`_fuClip`). BG1.
  - **16ln-a11yfit** (major 4): Help > Accessibility's UI Size is `body.style.zoom`; the body was 100vh in its own zoomed pixels, so
    Large put the bottom bar (HELP, BUG) about 15 % below the window (no way back by mouse, remembered) and Small left a band.
    `_a11yFit` (from `setA11yScale`, `resetA11y`, `loadA11ySettings`) sets `--lb-z` and `.lb-zfit`: `body:not(.is-mobile).lb-zfit
    {height:calc(100vh / var(--lb-z,1))}`. At 1024 x 700 Large shows HELP and BUG; a window under 1024 px cuts BUG (below the minimum).
    Check AF1.
  - **16ln-blur** (major 5, Omar: "clicking the pencil or the words should allow me to edit it click outside of that should move on to
    the next thing"): the Wire drawing, Simple's canvas and Advanced's canvas prevent the press's default (for dragging), so a box kept
    the cursor. `_lbBlurDown` (window capture mousedown) notes the box when a press starts on `#wire-diagram`, `#fs-viewport` or
    `#canvas-area` outside it; `_lbBlurUp` blurs it after the press is let go (after a drag), so its own commit keeps the text and the
    next key goes to the drawing. The layer panel's Opacity 0-256 / Percent and its other number boxes (`lfx-num`) leave on Enter, as X /
    Y / W / H did, so the wheel no longer steps a box that kept the cursor. v2, after the first gate: a key pressed after the press but
    before the box had gone (the press's own redraw can hold the page, and a key that waits then runs before the timer) went into the
    box (a quick click on a layer, then Delete, took a letter out of it). `_lbBlurKey`, the first key listener on window (registered at
    `_lbCalKeys`), ends the box first and sends the key on to the page. Checks BL1 (it now opens Advanced's Images tab and the layer
    panel's sections first: the first gate left them on Video / closed), BL2.
  - **16ln-presetbin** (the full test's 6, Omar: "click the trash can of the preset should only kill that one preset"): a preset's
    trash deletes at once and the next preset moves up under the pointer, so the second click of a double-click deleted that one too.
    The trash ignores the second and later clicks of one multi-click (`event.detail>1`, the system's own double-click count); a click,
    the keyboard and Undo as before. Check PB1.
  - **16ln-anysize** (the full test's 7, Omar: "user can do w.e they like the warning should go up for an engineer to approve said
    resolution since it probably not a common resolution", answered "Any size, warning up"): the corner drags already went to 7680 x
    7680 while Destination Properties (`updateScreenSize`, `_spSizeOk`, the `#sp-h` box, its size copy), Add Destination (`_lbDestDim`,
    `#ms-h`) and the arrow keys (through `updateScreenSize`) stopped the height at 4320. `_lbMaxH()` is 7680 on the desktop, 4320 on the
    frozen phone. Above DCI 4K the red pill (`checkRes`) asks for the engineer's approval as before. Left alone: the AUX window's 4320
    (an AUX has no corner drag), `_fsScreenCard` / `fsPanelScreenSize` (unreachable since 16hu), the I/O Patch's W x H box (no limit).
    Check AS1.
  - 16lm-border came back out (above). Tests: SO1 out, NT1, MK1, BG1, AF1, BL1, BL2, PB1, AS1 new (flows 782 -> 789); ADAPTED in
    place, Omar's words in each: the two "Escape in a box only takes back the TYPING" checks (16ln-blur: a press on a drawing ends the
    box and the Escape after it is the page's, so the typed text stays; the "other pages" one renamed), WH1 (16ln-anysize: 50 x 8000,
    renamed) and the Add Destination limits check (renamed: 7680 high). Each new check failed on the build before it for its own
    reason and passes on 16ln. Snapshots unchanged.
- **16lo** (2026-10-17, build 16lo on the local 16ln; search `16lo-`). Omar: "keep going ... the sources round is next, with the grey
  delete window"; the rules of backups/rounds/sources-names/SPEC.md and his answers (OMAR_ANSWERS_2026-10-17.md), part 1 of the
  round (part 2, 16lp: backups many-to-many, the page-1 rename, the name-clash window, hand-made Wire cards on the I/O Patch).
  Desktop only (`_lbcOn`): the phone keeps the order first seen and its ways (frozen).
  - **16lo-srcorder** (rules 1-4, Omar: "a layer is created a source is created in the order its created in S# ... when a source
    or destination is deleted everything past the source gets re-number to match"): the S numbers were worked out again on every
    draw from the order scan (library, presets, sources[]), so a rename (the library copy it adds) or an I/O Patch draw
    (`_sysSyncAllSourcesToCustomLibrary`) moved the sources after it (the full test's major 4). The order is now kept with the
    show (`srcOrder`: names, saved, in the draft, in every Undo step and the Escape put-back): `_srcNameOrderRaw` lists the show's
    sources in that order and appends the ones made since in the order first seen; `pushUndo` syncs it at the start of every
    change (a source gone since is forgotten, so made again it goes at the end); `_sysApplyGlobalRename` and `_fsRenameContent`
    put the new name in the old place (`_srcKeepBefore` / `_srcKeepAfter`; a split, the old name still used, is a new source). An
    older show (no srcOrder) starts from `_srcScanOrder(true)`, today's order with the 16jh B-under-A move, before the baseline: the
    same numbers, nothing lit. Checks SO1, SO2.
  - **16lo-nopairs** (rule 6, "No automatic pairs ... Only the user pairs, in the Backup window. Pairing never moves a number or a
    row"): the 16jh automatic B (Simple and Advanced) and the 16ix pairing by "X A" / "X B" names are off; a deleted B never comes
    back (the full test's major 3). Pairs already made stay (rule 7); a renamed A keeps its B (autoB / pairOf follow the rename).
    Check NP1.
  - **16lo-delwin** (rules 8-10; Omar: "grey for the delete window", "use the same template to answer this question on all
    sections"): every trash of a source, destination or AUX card (the I/O Patch, Wire's list, Video Presets › Advanced), the
    table ✕, Destination Properties' and AUX Properties' Remove, the Remove Source / Destination / AUX lists and a file's trash ask
    in ONE grey window (`_lbDelAsk`): Everywhere, Video Presets, I/O Patch, Wire, the page the trash is on ticked; for a destination
    or AUX Video Presets is everywhere (the dialog's new `checksTie`). Video Presets: a source leaves every layer, background and
    AUX box and the library (a file as the Video tab's trash) and stays on the I/O Patch as I/O-only unless that is ticked too; a
    destination / AUX leaves the show (`deleteScreen`, its page-1 row, its Wire tiles). I/O Patch: `ioOff` (the patch's cards, page
    1, the I/O Excel, the Look Book's I/O pages, Set for all and the I/O check leave it out; it keeps its number, so the patch can
    skip one). Wire: its tiles and cables leave every drawing (`_lbDelWire`), its card stays in Wire's list. Everywhere: out of the
    show, the numbers after it move up one; nothing is left as a NOT IN THE SHOW row (the full test's #17). The only screen cannot
    leave Video Presets (the note says why). A multiviewer's trash deletes it at once, one Undo step (rule 10, `_lbMvDelete`; the
    show's only one is followed by a new MV 1, the old rule of `_sysRender` that every show keeps one). Not
    changed: the × of a typed name in the Simple layer list (16lc-vpcards-fix2: its backgrounds and AUX boxes keep the name), Wire's
    hand-made cards (16lp), an I/O-only destination's trash. A copied page-1 row's trash on I/O Patch Advanced asks too (`_lbDelAdvRow`, I/O
    Patch ticked; a multiviewer's row goes at once; a row typed by hand, or on another page, as before). A file taken off Video Presets
    from any page goes the Video tab's way (`_fsRemoveMedia`: its stored copy waits in `_fsTrash`), and Undo / Redo now give it back
    or take it away at once (`_fsTrashSync` in `_lbRestoreData`; before, only the Video tab's draw did, VPADV A7, so after an Undo
    on the I/O Patch the file had no picture and no stored copy until the Video tab drew). Checks DW1-DW9. (Since 16ma-sealed the copy is
    never taken away: `_fsTrash` and `_fsTrashSync` are gone.)
  - **16lo-addback** ("+ Add source lists it"): + Add source / destination / AUX on the I/O Patch opens the menu chrome when
    something is off the patch (New first, then each with its number; the `io-add` field of `_sysOpenDropdown`); with nothing off
    the patch it adds at once as before. In DW1, DW5, DW7.
  - Tests: SO1, SO2, NP1, DW1-DW9 new, each failing on 16ln for its own reason (DW9 also on 16lo without the Undo fix); the
    checks that wrote down the old rules adapted in place with Omar's words (patch_tests_16lo.py lists them). Snapshots unchanged.
- **16lp** (2026-10-18, build 16lp on the local 16lo; search `16lp-`). The sources rules part 2 (backups/rounds/sources-names/SPEC.md,
  OMAR_ANSWERS_2026-10-17.md): the full test's #20 / #19, #21, #22, #25 and #5. Desktop only (`_lbcOn`): the phone keeps its ways.
  - **16lp-backups** (#20, Omar: "primary and back up should be able to be picked mutiple times its a feature in the system i could
    have 10 machine all back up to one laptop thats playing logo"): a backup row's `backupOf` holds one primary id or a list
    (`_ioBkPrims` / `_ioBkSetPrims`; `_ioBkPrimariesOf` / `_ioBkBackupsOf`, `_ioBkPrimaryOf` / `_ioBkBackupOf` the first). `_ioBkPair`
    adds a pair and never replaces one or moves a row (no chains: a backup is no primary, a primary no backup); `_ioBkUnpair` /
    `_ioBkRemove` take one pair away; the Backup window has one line per pair, its list shows every backup, its menu offers a backup
    again; a backup's Type reads every primary ("PC · Backup of CAM 1, CAM 2, PPT A"); a row that leaves forgets its pairs
    (`_ioBkForget`, three places). The "Type a missing source" line (#19) has its own `.bk-grid.bk-grid-new` under the list, outside
    the 280 px scroll, so it never hides (it did at 7 primaries). BK1, BK2.
  - **16lp-p1rename** (#21, "just rename it not make a new card"): a new name typed over a row page 1 copied from the show renames
    that item everywhere (`_lbP1Rename`: a source by `_sysApplyGlobalRename`, its number kept; a destination, AUX or multiviewer by
    `_sysSetMeta`, refused with Name in use as on its card, `_kzNameBoxBlocked`); before, page 1 made a new I/O-only card. PR1, PR2.
  - **16lp-nameclash** (#22, "we should just asked which one get the new name and what do they want to change the old name out
    too"): + Add multiviewer whose name another output has (an I/O-only destination MV 2 in his AVE TEST File) asks which one gets
    the name and what the other is called (`_lbMvClash` / `_lbClashAsk`, the next free name filled in by `_lbOutFree`); one Undo
    step; Cancel adds nothing. NC1.
  - **16lp-wcnames** (#25, "didnt we make a rule about warning when there was double name? people would have to change them"): a
    hand-made Wire card renamed to another hand-made card's name in any capitals says Name in use and keeps its name (`_lbwWcClash`
    in `_lbfWcSet`). WN1.
  - **16lp-wirecards** (#5, "no they should be added to I/O Patch so they all match even when working in advance now, ask for the
    fist time is it just here or in I.O Patch and then also include always follow this rule a check mark for it"; a hand-made AUX:
    "A"; sources and destinations: "Yes, same as the AUX"; the Always choice: Help › Accessibility; the Look Book: "Keep the
    rule"): the + of a Wire Advanced heading (`_lbhcPlus`, desktop) asks in `_lbhcWin` (an older window, like the name clash's):
    **Wire and the I/O Patch** (picked) or **Wire only**, and **Always do this**; the rule is `wireCards` in the a11y settings
    (`_lbhcRule`, `setA11yWireCards`; Help › Accessibility › Hand-made Wire cards: Ask each time / Wire only / Wire and the I/O
    Patch; Reset = Ask). A direct call of `_wireAdvAddCustomSource` / `Dest` / `Dsm` still makes a hand-made card. Wire and the I/O
    Patch (`_lbhcMakeIo`, one Undo step): an I/O-only source NEW SOURCE (the next S number, in Wire's Sources with the others), an
    I/O-only destination NEW DESTINATION (`ioDests`) or an **I/O-only AUX** NEW AUX/DSM, new: an `ioDests` row with `aux:true`
    (`_lbhcIoOuts(aux)` keeps them apart; names free of every output and hand-made card, `_lbhcFree`). The I/O-only AUX ends the I/O
    Patch's AUX / DSM section (an IO card), A0 sets it, Remove AUX lists it, the I/O Excel prints I/O AUX n right after the AUX rows;
    D0, Remove Destination and the I/O Dest rows keep to the I/O-only destinations. Every I/O-only destination and AUX (page 1's
    too) is an IO card in Wire Advanced's lists (`_lbcOutCard('iodest')`) and drags onto the drawing; its tile finds it
    (`_wireAdvGetDestTemplate` / `_wireAdvGetDsmTemplate`), in the I/O-only cyan (`_cmTileColor`). Its trash asks in the grey window
    (`_lbhcDelAsk`): Everywhere / I/O Patch / Wire, the page it is on ticked; the I/O Patch is its home, so ticking it ticks Wire too
    and it leaves the show (the old iodest branch of `_sysRowDelete` under `_lbhcGo`, then `_lbDelWire(..., true)`); Wire alone
    takes its tiles off. Not in the Look Book (the June rule kept), Video Presets or Wire Simple's lists. WC1-WC4.
  - Tests: BK1, BK2, PR1, PR2, NC1, WN1, WC1-WC4 new, each failing on 16lo for its own reason;
    the 5 older checks that wrote down the old rules adapted in place with his words (patch_tests_16lp.py lists them): two of the
    hand-made card names (a typed name of another card was numbered), the ghost rows (a copied row renamed made a twin), the
    Remove lists (an I/O-only destination went at once), FU-4 (its + now asks). Snapshots unchanged.
- **16lq** (2026-10-18, build 16lq on the local 16lp; search `16lq-`). Round 2 part 1 (Omar: "do ths fixes"; the list and his answers in
  backups/rounds/sources-names/OMAR_ANSWERS_2026-10-17.md): the Video Presets and I/O Patch fixes. Desktop only (`_lbcOn`).
  - **16lq-approval** (#1, "yes"): the engineer's approval remembers the size it was given at (`approvedRes`, set by
    `setScreenApproved`); `_resApproved(s)` is the approval at the current size (checkRes, the red pill window's tick, the export
    check, the CSV, the Advanced cards read it); `_resApproveSweep(false)` at the top of render clears an approval whose size
    changed, inside the change's own Undo step (Undo brings both back); `_resApproveSweep(true)` at open (before the baseline)
    gives an older show's approved destination the size it opens with. AP1.
  - **16lq-auxsize** (#2, "should stop at a 4k resolution 3840x2160" / "continue that then"): an AUX is at most 3840 x 2160:
    AUX Properties says the range and stays open (`_lbqAuxSizeOk`, as 16lm-whcheck); `_sysSetMetaNow` (an AUX or I/O-only AUX
    card, Wire's card), A0 (`_iogApplyOut`, one note) and a hand-made AUX card (`_lbfWcSet`) refuse a bigger size with Too big
    for an AUX (`_auxSizeRefused`); the AUX resolution menus (`_sysBuildResOptions`, `_auxKindOf`) grey a COPY of each bigger
    size (the `_SYS_RES` entries are shared with every menu: greying them in place greyed the destinations' too, found by AX1).
    A size an AUX already has stays. AX1.
  - **16lq-tabskip** (#9): Tab / Shift+Tab with a layer picked skips the destination's empty slots (`_cycleSelLayer`). TB1.
  - **16lq-rowpick** (#11, "the way you descripe it is how it was" / "yes"): a capture-phase click listener on `#tbody` rows
    picks the row (doSelect + showMoveSymbol: live DOM, no redraw, so the cell's own job still happens) and marks the event, so
    rowClick does not take the pick away again; a click on the picked row's free column still lets it go. RP1.
  - **16lq-levelclick** (#12, "fix that so its only one undo move then"): `_fsVolStart` no longer sets the level at the press
    (it snapped 148 to 145, an extra Undo step before the double-click's 100 %); it moves once the pointer drags (Shift primes the
    fine reference). LV1.
  - **16lq-cropreset** (#13, "yes"): `setL` drops the layer's Source crop (`layerMedia.crop`) when the layer gets a different
    source (a rename does not come through `setL`, so a renamed source keeps it). CR1.
  - **16lq-webmdur** (#14, "yes"): both import paths wait for `_lbqRealDur` (seek to 1e101, as the frame strip did); a clip saved
    with 00:00 is filled in once a session (`_fsMediaLacksInfo` / `_fsEnrichMedia`, `_lbqDurTried`). WD1.
  - **16lq-bgone** (#15, "BG should only ever by able to be one thing image, source, or BG. they would replace each other cause
    BG layer can only be one thing at a time. we should add an undo step though for BG"): IMAGE pushes an Undo step and clears the
    preset's BG name, cover (and on P01 its own colour) first (`_lbqBgOne`); VIDEO and a SOURCE with no known size clear P01's
    picture (`s.bg`), as SOURCE already did. APPLY's colour still tints around a SOURCE box (16li-bgsrc). BO1.
  - **16lq-ptabs** (#16, "if its to long it break into two row and if that not enough when you hover over the tile it should pop
    up below it with the full name"): an I/O Patch Advanced page tab holds its name in `.io-ptab-nm` (two lines, then …; the copy
    and close buttons stay in the tab); `_lbqTabTip` pops the full name up under the tab on hover or focus (`#io-ptab-tip`). A page
    name still takes 32 letters. PT1.
  - Tests: AP1, AX1, TB1, RP1, LV1, CR1, WD1, BO1, PT1 new, each failing on 16lp for its own reason;
    the 1 older check that counted the open I/O page tab's parts adapted in place (16lc-picsize Y2: 4 parts, its name is its own box now, as on Wire). Snapshots unchanged.
- **16lr** (2026-10-18, build 16lr on the local 16lq; search `16lr-`). Round 2 part 2 (Omar: "do ths fixes"; the list and his answers in
  backups/rounds/sources-names/OMAR_ANSWERS_2026-10-17.md): Wire, the exports and Help. Desktop only (`_lbcOn`).
  - **16lr-wirebar** (#23, "23 yes"): `#wire-zoom-widget` and the page bar's `.lb-rl-btn` (Reset Layout, Export) do not shrink
    (the zoom widget, overflow hidden, had a 0 minimum and went from 189 to 45 px at 25 pages, Fit cut off); a page tab keeps its
    width (`.io-ptab` flex-shrink 0, Wire and the I/O Patch: the two-line names of 16lq-ptabs had let 25 tabs squeeze to ~60 px)
    and the strip scrolls; a vertical wheel scrolls a page-tab strip sideways (`_lbrTabWheel` on `#io-page-tabs` and
    `#wire-page-tabs`); Wire's tabs hold their name in `.io-ptab-nm` with the `#io-ptab-tip` pop-up (`_lbqTabTip`). WB1.
  - **16lr-sheetfit** (#24, "24 yes"): `_wireSheetSvg`'s height follows `o.fit` (inches) through `_wireSheetH`, its width as
    before; `_wireExportSheetList(theme, fit)`: the PDF passes the printable area (`_wireSheetFit('print')`: w - 0.6 by h - 0.7,
    its window's @page margin and max-height), SVG / PNG the paper (`_wireSheetFit('paper')`). The Look Book's Wire page passes
    no fit and keeps 1600 x 1131 (the example snapshots' Wire pages unchanged). SF1.
  - **16lr-twoout** (#26, "this need to be fixed. that should not happen."): with Aa on, a source tile with two outputs is
    sized and laid out as a three-output one (`_wireAdvSrcTileH` 172, `_numbered`: numbers and each point's cable type), so the
    name boxes leave the cable chip alone. TO1.
  - **16lr-menuzoom** (#27, "27 yes fix the drop down."): the body's UI Size zoom is in a menu's own pixels but not in the
    button's rect; `_menuZoom(el)` (the product of the ancestors' zoom) converts in `_menuPlace` (width, min-width, the room,
    left / top through `_menuPx`, identical at zoom 1), `_sysMenuFitRoom`, `_lbCalFitHeight`, the tab pop-up and Wire's I/O Tools
    menu (`_wireToggleRouterMenu`, which opens up). Other anchored pop-ups (colour pickers, the red pill window, the I/O note
    window, hover tips) place themselves the same old way: not dropdowns, left for the owner to decide. MZ1.
  - **16lr-bookprint** (#28, "28. yes"): Chrome's print layout measured a layer's corner tag (absolute, right 3 px) inside the
    destination picture's translate(-50%,-50%) as if the transform were not there, on a preset page with a page after it; the tag
    then reached past the paper and Chrome shrank EVERY page (a real show 96 %, Town Hall 90 %, General Session 98.6 %). Under
    `_lbBookBoxes` (the book's `_pdfBoxes`) `_rcScreenBox` writes the picture's place as calc(50% - half its size) with
    `isolation:isolate` (the same pixels and stacking) and keeps only a turn (`_lbrInnerPos`); the canvas on screen keeps the
    transform. Containment did not help. Measured with printToPDF of the tab the app opens. BP1.
  - **16lr-cvcheck** (#29, "29. yes"): `validateProject`'s canvas line compares with `_lbrCanvasNeed()`: per preset the
    positions after `_fitCanvasPlan`, extents as syncCanvasSize (and `_bdOnly` as `_bdCanvasReport` with backdrops), the largest;
    no presets: the old sum. So it warns only when Fit Canvas has something to trim (a blend's overlap or a gap between
    destinations no longer trips it). CV1.
  - **16lr-noneticked** (#30, "the ticks is how the user decideds what gets printed and what doesnt"): `_pdfConfirmExport`
    stops with Nothing to export when no page box is ticked; the window stays open. NT1.
  - **16lr-kbvcal** (#31, "that should be fixed."): `_kbvParse` drops a "Calendar:" heading, reads "(or F4)" as one more key,
    ↓ ↑ ← → as the arrows, Page Up / Page Down as Fn + ▲ / ▼, F1-F12; the keys come back once each. KB1.
  - **16lr-exportundo** (#34, "remove the hidden undo step."): `exportPDF` runs `_exportPDF0` inside `_lbUNLookAt`: the
    gestures the undo safety net has open take the show as the export left it (Wire Simple's first draw fills in cable colours
    and its sources, as opening Wire does), so the export records no step; a change made earlier in the same gesture keeps its
    step. EU1.
  - **16lr-mailtext** (#33, "your correct am wrong fit it to do what is documented and already in place"): the desktop Send
    email (electron/main.js) names the cue sheet as the cue sheet (a cover, then one row per preset), not "the I/O and preset
    sheets"; the Manual gives both Send file names. The attachments are unchanged. Reaches Mac users with the next installer.
  - Tests: WB1, SF1, TO1, MZ1, BP1, CV1, NT1, KB1, EU1 new, each failing on 16lq for its own reason; 3 older checks adapted in place: 'Wire Advanced: a new router or switcher never lands on another tile' counts only
    pairs with a new tile (an earlier check leaves a source with two named outputs, 172 px since 16lr-twoout, over the source
    seeded under it), and the two Pre-Export Check flow checks ('a stale canvas raises the Pre-Export Check...', 'Close on the
    Pre-Export Check...') make their stale canvas by moving every destination off the left edge, which Fit Canvas trims, not by
    leaving a gap, which 16lr-cvcheck no longer warns about.
    Snapshots: the three example Look Books regenerated on purpose (16lr-bookprint: each canvas picture's place is written
    as calc, the same pixels).
- **16ls** (2026-10-30, build 16ls on the local 16lr; search `16ls-`). Omar's findings while testing 16lq / 16lr, 2026-10-18 evening
  (his words and picks in backups/rounds/r16ls-testfixes/OMAR_ANSWERS_2026-10-18.md). Desktop only (`_lbcOn`): the phone keeps
  its ways.
  - **16ls-vponly** ("when i try to select just video preset everything highlights if am looking just for video preset thing its
    just going to be deleted in video preset."; his pick "Off Video Presets only", replacing SPEC rule 8's "Video Presets =
    everywhere"): the delete window ticks only the page it opens on, and Video Presets ticks nothing else (`checksTie` only for a
    backdrop). Video Presets alone takes a destination / AUX off the canvas and every preset (`deleteScreen`; an AUX's dsmOn,
    dsmContent, dsmColor, dsmName and dsmType go) and keeps it on the I/O Patch as an I/O-only destination / AUX (`_lbsOutOffVP`:
    an `ioDests` row with the same id, name, connector, type, size and notes, `aux` for an AUX, and `vpOff`): its I/O card,
    page-1 row and Wire Advanced tiles stay, and `_slbItems` lists the vpOff rows (`_lbsVpOff`) so its tile stays on Wire's
    Simple drawing. With Wire ticked too its tiles leave every Wire drawing; with the I/O Patch ticked too Wire keeps a hand-made
    card of the same id (customDests / customDsms, which its Advanced tiles resolve to). Everywhere, and Video Presets for a
    backdrop (it lives in Video Presets alone), take it out of the show as before. The hint and the note say what happens
    (`_lbsDelHintVP`, `_lbsDelNoteVP`: "an I/O-only AUX", no more "a aux"). One already off the I/O Patch (ioOff) stays in
    Wire alone as the hand-made card; with Wire ticked too it leaves the show. One Undo step. VO1, VO2.
  - **16ls-delsize** ("when i click the everywhere option. size of the box changes size that should not happen"; 2026-10-19
    about a preset's Reset window: "yes i want it steady and i did mention that"): when a window with tick boxes and a note
    shows (the two delete windows, `_lbDelAsk`'s and an I/O-only output's, and a preset's Reset), `_lbsNoteRoom` writes the note
    of every combination once (the ticks put back) and gives the note the height of the longest (min-height), so the window
    keeps one size. DS1, DS2.
  - **16ls-onename** ("I created the same word in AUX and in SOURCES, TEST 05 and both got added with zero issue"; his pick "One
    name, one item"): a source and an output never share a name, in any capitals. `_kzOutTaken(self, noScreens, noSrc)` lists
    the sources (`_lbsSrcNames`: the show's sources and Wire's hand-made source cards) unless noSrc, so every output naming spot
    refuses a source's name (renames, ADD › Destination, Edit Show Info, Wire's output cards, the clash window) and the output
    defaults skip one (`_kzAuxName`, `_kzWireNewName`, `_lbOutFree`, `_lbhcFree`, `_r4fNewDest` through `_lbsWithSrc`, + Add
    multiviewer through `_lbsSrcHas`). A source name is refused by `_lbsSrcNameRefused(name, own)` (Name in use names the
    output) in `homeSetL`, `setL`, the layer panel's custom name and quick labels (`lpPickCommonContent`: GFX A, IMAG ... before
    its Undo step), the Custom window (`confirmCustom`, before the library takes it), an AUX box, a BG name, an I/O Patch rename
    (`_sysRenameBlocked`), Wire (`_lbwSrcClash`, `_wireCommitRenameSource`), the
    Video tab (`_fsRenameContentUI`) and on I/O Patch Advanced page 1, whose typed rows make the show's I/O-only twins
    (`_lbsP1Refused`: a source row cannot take an output's name, a destination / AUX / multiviewer row a source's; the Backup
    window's new row too; pages 2 and up stay the user's own lists). Source defaults skip outputs' names (`_lbfNewSource`,
    `_lbfNewSourceName`, an imported file's `_lbfUniqueFile`, a hand-made Wire source card's `_lbsCardSrcName`). A name that is
    already a source can be used again; an older show that already shares a name opens as it is. ON1, ON2, ON3 (his own
    steps: an AUX card renamed TEST 05, then a source card typed test 05, on the I/O Patch).
  - **16ls-greyfocus** ("the button at the bottom start blank build my show still highlight in Cyan they should just highlight
    with the grey outline now"; his pick "The whole app's focus ring"): `body:not(.is-mobile)` sets `--ss-ring` and the new
    `--lbs-focus` to the Welcome window's grey #5d6778 (`--lbs-focus-rgb` 93,103,120, `--lbs-focus-text` #e2e4e8); 59 focus
    rules of the stylesheet read `var(--lbs-focus, <their colour>)` (generated: every `:focus` rule with a section colour,
    except the phone's, the section dots, the panel edges that light while you work in a section and hover rules), so on the
    phone every value falls back to the colour it had. GF1.
  - **16ls-qsgrey** (the mock-up mockups/quick_setup_grey_mockup, his pick "Grey, each section keeps a thin colour strip"):
    Quick Show Setup / Edit Show Info in the Welcome window's grey (#14181f card, #11151b panels, #252a33 lines, #5d6778 focus
    and pointer edge, #e2e4e8 headings); each heading's strip keeps its section's colour without the glow, the accent dots go.
    The Set default for all switch takes `lbs-on` (openQS, `qsToggleSetDefault`): on as in the mock-up (#5d6778 edge, #c9d1d9
    knob), off dimmer (#252a33 edge, #5d6778 knob). QG1.
  - Tests: VO1, VO2, DS1, DS2, ON1, ON2, ON3, GF1, QG1 new, each failing on 16lr for its own reason; 3 older checks adapted in place to SPEC rule 8 as Omar changed it, their golden names following:
    16lo-delwin DW5 (the table x opens on Video Presets alone, with the I/O-only note; Everywhere ticks all three and
    takes LEFT LED out of the show), DW6 (the only screen's window opens on Video Presets alone; unticking it and ticking
    I/O Patch takes it off the patch) and DW7 (AUX Properties' Remove opens on Video Presets alone).
    Snapshots: the three example Look Books regenerated on purpose (16ls-greyfocus: the book copies 14 of the focus rules, 3 of
    the canvas (`.blend-popup-row`, `.blend-label` / `.dead-label`, `.aoi-dim-row` inputs) and 11 of Wire's for its Wire page
    (`.lb-wire-export .wire-...:focus`), which now read `var(--lbs-focus, <their colour>)`; the book defines no --lbs-focus:
    the same colours. Mapped back, each book is byte-identical; the models are unchanged).
- **16lt** (2026-10-30, build 16lt on 16ls; search `16lt-`). Omar's four pictures of 2026-10-30, taken in v0.8.7. Desktop only
  (`_lbcOn`): the phone keeps its ways.
  - **16lt-wirefit** ("every time i go to it, its blow out and i need to hit fit to see all the I.O ... i should not see a massive
    blow up in wire"): Wire opened at the zoom saved with the show (the General Session example at 100 % put all 17 tiles off
    screen). `openWireMode` and `_wireSwitchToSimple` now call `_lbtFitWire`, and so does a page tab the user picks (one capture
    `click` listener on `#wire-page-tabs`, only when the tab is another page): `_wireZoomFit` (never above 100 %, centred), only
    while Wire shows and its drawing area is real (a hidden page measures nothing and Fit would pick the 10 % floor). The zoom is a
    view key: no Undo step, nothing unsaved. NEVER fit inside `_wireSwitchPage`: Wire's EXPORT (`_wireGetAdvancedPagesForExport`)
    and the Look Book walk every page through it, and copying, closing or rebuilding a page keeps the view (the first 16lt build
    fitted there, and an export reset 150 % to 95 %). LT1, LT6.
  - **16lt-wiregrid** ("the BG grid also keeps jumping around every time i add anything ... it got cyan can we make the lines
    grey"): the grid was a background of `#wire-diagram-scroll` at 30 / 150 SCREEN px from the scroll area's corner, so a drawing
    that grew, re-centred or zoomed (a tile added, Fit) moved under a grid that stayed. `_lbtGridPin` (end of `_wireRender`, and a
    ResizeObserver on the scroll area and `#wire-diagram`) puts the lines on the drawing's own 30 / 150 unit marks:
    `backgroundPosition` from the drawing's 0,0 (the svg's place in the scrolled area minus viewBox x / y times the zoom, the UI
    Size divided out) and `backgroundSize` 30 / 150 x the zoom (the fine lines go under 7 px). Grey = --ss-t3 (126,135,148) at
    .10 / .22, a `body:not(.is-mobile)` rule (the inline cyan style stays for the phone). Not in any export (it is the scroll
    area's background). LT2.
  - **16lt-dragshrink** ("once a video hovers over a layer or BG it can be dropped into, it should shrink to half it size and
    width, its a visual clue for the user"): the browser's drag picture cannot change while it moves, so `_fsSrcDragStart` makes it
    a blank pixel (`_LBT_BLANK`) and `_lbtGhostStart` puts a copy of the card under the pointer (`.lbt-ghost`, position fixed,
    inside `#fs-left-panel` so the card rules apply; inert, its keys and ids stripped, so nothing that finds cards finds it); a
    capture `dragover` moves it (`translate`, divided by `_menuZoom` for the UI Size) and sets `scale` .5 over a `_fsDropTarget`
    (a layer chip, a BG, an AUX box, a layer-list row), about the point it was picked up by (transform-origin). `_fsClearDropHot`
    (drop, dragend) removes it. Every card of that panel (files and sources). LT3.
  - **16lt-prores** (a show's .mov = Apple ProRes 422 LT + PCM, 470 MB: black picture, size —, NO AUDIO,
    yet its sound played): the engine has no ProRes decoder. `_lbtNoPic` (import and RELINK, after `_fsApplyBoxInfo`): a video
    track whose details loaded with no picture size is `media.noPic` and takes the header's size (`_fsParseIsoBmff` w / h);
    `_lbtCantShow` also tells an older show's item (a codec, no size), and `_fsEnrichMedia` reads that item's size from its header
    once a session (`_lbtSizeTried`). The card: no black cover, "Can't show" + the format between the chips, its tooltip says to
    export H.264 (MP4 or MOV); a sound bar with sound and no wave (`_fsAudioPeaks` skips files over 400 MB) reads AUDIO. LT4.
  - **16lt-thumbdrag** ("when i change out the thumbnails of a tiles the source image is what drags out not the tile"): a picture
    uploaded on a card (`_iogCardHTML`, the old Wire panel cards), the I/O row minis and the Wire title block logo are
    `draggable="false"`, so a drag that starts on the picture drags the card (its own drag picture and drop). LT5.
  - Tests: LT1-LT6 new. Six older checks updated, each for a reason outside the page: `unsaved: Wire view settings` (Wire opens
    fitted, so its + press starts from the fitted zoom, not 100 %); `Wire 16la-colour-mv (R)` and `Wire 16lb-simple (4)` (a drop
    lands to the SCREEN pixel: Chrome hands it whole pixels, at 35 % about 3 drawing units, so the old 1-unit tolerance passed by
    luck); `dates 16kv: the keyboard alone` (its in-between day is off screen on a month's last day but one: it failed on 16ls on
    2026-10-30 too); `Wire: both side panels collapse to a strip and come back` and `Video Presets 16lc-vpfinish VD2` (they add
    the scroll bar the list draws to the panel's width: 15 px with a mouse plugged in, read 276 / 277 on 16ls too): see the end of
    this handbook.
- **16lu** (2026-10-30, build 16lu on 16lt; search `16lu-`). Omar's test of 16lr (backups/rounds/r16lu-lrtest/
  OMAR_ANSWERS_2026-10-30.md). Desktop only (`_lbcOn`): the phone keeps its ways.
  - **16lu-nobars** ("you added all over the program a scroll bar ... it take away space on the screen that is already tight
    remove them. there only visual cues for the user we dont need them"): macOS draws 15 px classic bars whenever a mouse is
    plugged in (Show scroll bars: Automatic), and the app never hid them; 16lr's Wire page tabs scroll instead of squeezing, so
    that strip showed one too. One rule at the END of the main style block hides `::-webkit-scrollbar` for every element of a
    desktop body (and the root), `!important`; the page-tab strips get `scrollbar-width:auto` back (Chrome ignores the
    `::-webkit-scrollbar` rules of an element that sets `scrollbar-width`). Never `scrollbar-width:none`: in Chrome 14x a
    scroller with `scrollbar-width` set stops hit-testing its children once it is scrolled (the `.lb-lstrip` note). Scrolling
    is unchanged (wheel, trackpad, keys; a page-tab strip turns a plain wheel sideways, 16lr). `_lbgSbFit` / `_lbfPanelMin`
    measure 0, so the side panels keep their own widths. LU1; VF12 now expects no bar even when one is styled 15 px wide.
  - **16lu-modmenu** (#27, "the modifer words opened correctly but the background they are in did not"): 16lr placed the menu
    at its button at every UI Size; its body took the button's width (`data-fit=header`, 16gs) and the Video Presets >
    Advanced preset row's MODIFIERS button is the gear alone at Default and Large (55 / 63 px, 127 at Small where its word fits),
    so every item wrapped (v0.8.7 too, at Default). `toggleAdvancedMenu` measures the body's own width: the header fit only when
    the words fit in the button, else the body keeps its width with the button's as its minimum. LU2.
  - **16lu-cablekey** ("in the export the cable colour code where empty on every page. that is wrong"; his answer: "Every cable
    on the page"): the key listed cable TYPES in use (16ei); his show has none set, so every page read No cable types set on
    this page. `_lbuKeyRows()` = `_wireCableTypesInUse()` + one row per name and colour for the cables drawn with no type, in
    the colour `_wireRenderAdvancedDiagram` / `_slbCables` give them: a source's cables (`_wireSrcPortEdgeStyle`), a router's
    outputs (cyan, the name on its title bar, `_wtlName`), a device's outputs (#5aa9ff), on Simple a destination's / AUX's /
    multiviewer's cable (`_wireDestEdgeStyle`, `_cmMvEdgeStyle`); return feeds and cables a typed hand-made destination colours
    are left out (typed rows / their own dash). Rows `{spec: {untyped: true, fam: 'none', type: name, label: 'No cable type',
    color}, sources}` (one entry per cable). Used by every printed key: `_wireGetAdvancedPagesForExport` (legend),
    `_wireExportSheetList`, the Look Book's Wire pages (`_rows` in `_exportPDF0`), `_wireLegendSVG`; the sheet draws an untyped
    row as the colour block with the name (`_wireKeyFitLabel`, ink by `_lbuInk`), no icon, a short sample and "no cable type";
    rows past the room above the PROJECT block (`(H - 518) / 26`) end in "+ n more on the drawing"; an empty key reads No cables
    on this page. The Details panel's key on screen (`_wireCableKeyHTML`) is unchanged: it still teaches the Cable Type pick. LU3.
  - Also found: #13 (Source crop drops on a new source) was not tested: crop is the layer panel's **Mask** (16js) and, for a
    picture or clip, Advanced's **Source crop**; on the later list as Omar asked. Omar's 10-character name rule is round 16lv.

- **16lv** (2026-10-30, build 16lv on 16lu; search `16lv-`). Omar's name rule, given while testing 16lr (backups/rounds/r16lu-lrtest/
  OMAR_ANSWERS_2026-10-30.md). Desktop only (`_lbcOn`): the phone keeps its ways.
  - **16lv-names** ("here is the official rule no more then 10 characters across then a second row of 10 characters anything more
    is off screen hover over shows the full name. the thumbnail show only 1 row of 10 character, right side show only 20 chacaters
    max in row of 10, and finally the Details on Wire also need to wrap around with the same row 10 character long then a new row";
    his answers: every card and tile, router / switcher title bars included; a row ends at a space, only a word longer than the
    row is split; a cut name ends with …; then, shown DESTINATIO / N 01 on his own show: "12 per row"). `_lbuRows(name, max)`:
    the name (spaces folded) in rows of at most `_LBU_N` = 12 characters; a row ends at the last space that keeps it within 12;
    a word longer than 12 starts on the row it would begin when one of its letters fits after the space and is split where each
    row is full (NEW TELEPROMPTERS: NEW TELEPROM / PTERS); past `max` rows the last row shows as much of the rest as fits and
    ends in … (NEW DESTINATION 2 on a picture: NEW DESTINA…; beside a picture: NEW / DESTINATION…, the whole name in the
    tooltip); max 0 = every row. Where: the I/O card (`_iogCardHTML`: I/O Patch, Wire's and Video Presets' panels, hand-made
    cards; the rows in a `.lbu-rows` nowrap span inside `.iog-name-text`, the tooltip on the transparent `.sys-name-input`,
    `_lbfFitCard` sets a row wider than the panels' 76 px line smaller, 11 down to 6.5 px), the Video tab's file card, the
    picture's caption (`_wireAutoThumbHTML` / `_nfMini` through `_nfFit`'s new `o.one`: one row, fitted to the picture), Wire
    tiles Advanced and Simple (`_wireAdvSourceTileHTML`, `_wireAdvGenericTileHTML`; the SVG caption `_wireAdvThumbSvg` via
    `_lbuCap` / `_lbuCapPx`), the Multiviewers pane cards, tool title bars (`_wtlNmShow`: two rows at the bar's own size,
    smaller only past the room; `_wtlNmPaper` keeps the rows on paper, their text has no breaks to fit again from), a tool's
    picture caption (`_wtlLines`), Wire's Details (`_lbuDet`: the router title, a source / output / device instance, a show
    item's subhead, the multiviewer). Measured: a two-row name keeps a source tile's resolution line, type chip and IP line
    inside the 110 px tile (the info block is as tall as for any name that wrapped before). Not changed: the router's I/O
    table cells, the thumbnail ZIP (`drawAutoThumb`), every export's other text. Letters are counted as a reader sees them
    (`_lbuLetters`, Intl.Segmenter graphemes: an emoji or a letter with its accent is one letter, never split by a row or the …);
    a plain space, a tab or an ideographic space (U+3000) ends a word, a no-break space does not. Sizes are measured with canvas
    (`_lbuW`, the place's own font: the SVG captions' `_LBU_SVGF` and their 0.5 px spacing); a tool bar's rows go down to 7 px only
    for rows of wide letters (emoji), and a converter's bar has a room too (it had none: a two-line clamp); a tool picture's
    caption too long for a converter's 55 x 31 box even at 6 px shows the letters that fit and … (`_lbuCutTo`). Tests: NR1-NR9;
    RETIRED on purpose (the fits they pinned are gone; NR9 runs their names through the rule): the 29 checks 16lc-names (5),
    16lc-midword (5), 16lc-midword-fix D1-D5 and M4 (6), 16lc-onlyword (7), 16lc-onlyword-fix (2), 16lc-onlyword-fix2 (3), 16ld-fix
    A4/B2 (1); ADAPTED (the same behaviour, the new rows / names): + Destination listed in Wire, 16lp-wcnames, 16kz-refresh (I)
    and (L4), 16kz-fix (I), 16la-fix (M / R), 16lb-simple (8) x2, 16ld-tools (X) x3, 16ld-fix2 (X2), VF6, VF7 (TELEPROMPTERS
    reads TELEPROMPTER / S: it used to shrink to one line), FU-4, WC1-WC3, ON2.
  - **16lv-newnames** (shown that every hand-made destination would read NEW / DESTINATION… under the rule: "a "NEW
    DESTINATION" doesnt need the new since the number would just increase from the last number"; asked about the other two:
    "All three"): `_lbvNewName(kd)` names a hand-made Wire card (`_wireAdvAddCustomSource` / `Dest` / `Dsm`) and an I/O-only
    item from a heading's + (`_lbhcMakeIo`) as + Add names a show item: a destination `_r4fDestName(_lbnNextOut('dst'), ...)`
    (DESTINATION 05), an AUX `_kzAuxName()` (AUX3, the show's own format), a source `_lbfNewSource().name` (SOURCE 12), each
    counted on past a name the show's outputs, its sources or the hand-made cards have. + Add destination / + AUX / + Add
    source skip the hand-made names in turn (`_lbvWithHand`, `_lbvHandHas`): Wire finds a source by its NAME (16en), so a show
    source and a hand-made card must never share one. Quick Setup's default names are unchanged. Desktop only (the phone keeps
    NEW …). NR7.
  - **16lv-qshover** (testing 16lu, "still in cyan"; his words of 2026-10-18: "the button at the bottom start blank build my
    show still highlight in Cyan they should just highlight with the grey outline now"): 16ls greyed the keyboard focus edge
    (measured grey: #5d6778 / the 16ls ring) but the black skin's hover rule (`body[data-skin=black] .pm-btn-primary:hover
    {color:var(--n-cyan) !important}`) still turned the words of Start blank / Build My Show cyan, rgb(78,195,224) under a real
    mouse. Two rules at the end of the main style block (`body:not(.is-mobile) #qs-modal .pm-btn-*:hover / :active` and their
    `::before`): the words as they are, the edge #5d6778, the face the Welcome window's (#272e3a -> #1d232d). Other windows'
    footer buttons keep their hover. NR8.

- **16lw** (2026-10-30, build 16lw on 16lv = v0.9.0; search `16lw-`). A user's bug report by email, 2026-10-22, app v0.8.5 /
  page 16ll: the layers of a source they had made themselves stayed grey, even after they
  chose a colour. Reproduced on 16ll and 16lv, and on the user's own show (a customer's file: kept OUT of the repo, local notes only).
  Omar's answers (2026-10-30): "Yes, follow the card" and "Yes, like Custom Name". Desktop only (`_lbcOn`): the phone keeps
  its ways.
  - **16lw-cardcol**. A layer's colour is `findContent(name)` (show colour, the six common types, CONTENT + customLibrary, else
    grey #636870). A source made with + Add source (I/O Patch, or the add card ending a Video Presets > Advanced panel section) is
    `ioOnly`: never put in customLibrary (16jh, `_sysSyncAllSourcesToCustomLibrary` skips it), its colour lives on its card
    (`sources[].wireColor`), so every layer of it was grey, and the Layer panel hides its swatch (16lc-vpvideo): nothing could
    colour it. Now `findContent` asks `_lbwCardCol(label)` before grey: the I/O-only source's `wireColor`, else a Wire hand-made
    source card's (`wireAdvanced.customSources`), as `{c}` (the grey answer's shape). Read on every draw, never written, so the
    layer follows the card's colour swatch, shuffle and picture, everywhere `findContent` is read: the canvas chips (Simple and
    Advanced), the table cell, the Layer panel's list dot, a BG / AUX of that name, every export. NOT changed: a library source
    (CAM 1 in the examples: its library colour, its card has another), built-in types, Custom Names (one in the user's show keeps
    its #6b7280 though its source card is purple): they are found first. Found driving it: the I/O Patch's or Wire's shuffle left
    Video Presets showing the old colour until the next edit (nothing redrew the canvas behind those pages), so `closeSystem` and
    `closeWireMode`, when they land on Video Presets, `scheduleRender()`; and on the Advanced page a panel card's shuffle redrew
    only the panel (`_lbcAfterWire` -> `_fsRenderSources`), so it also `scheduleRender()`s when `_lbwCardSig()` (the I/O-only
    sources' and Wire cards' colours) changed since its last redraw: `_lbcAfterWire` runs from every `_wireRender`, and a redraw
    that comes back to it finds the same colours and stops. LW1-LW3 (fail on 16lv: grey everywhere).
  - **16lw-typedlib**. A name typed straight into a table layer cell (`homeSetL`) that is nobody's (no library item, built-in
    type, show colour, source, Wire card or file of that name) was grey and listed nowhere, so it could not be coloured. It now
    becomes a grey library item exactly as the Layer panel's Custom Name makes one (`_lbwTypedLib`, `_LP_CUSTOM_GREY` #6b7280),
    after `homeSetL`'s own `pushUndo`: one Undo takes the name and the item back. The Layer panel then lists it with its ✎ swatch
    and ×. Names typed before this build stay as they were (nothing is written when a show opens). LW4.
  - The user's file also holds a library colour `var(--n-cyan)` (a renamed GFX item): `_sysApplyGlobalRename` (16ju) copies a
    built-in's colour onto the renamed item, and GFX's is that variable; the Look Book prints it cyan (the export copies `:root`),
    the Excels print no colours: harmless, left as it is.

- **16lx** (2026-12-13, build 16lx on 16lw = v0.9.1; search `16lx-`). Three faults that could lose a user's work, found by checking every
  statement of USER_MANUAL.md against the app; nothing else is in this build.
  - **16lx-openguard**. `_desktopBoot` / `_desktopOpen` set `_desktopPath` (and the browser picker `_fileHandle`) BEFORE the text was read:
    a refused file (cut off in a download, not a show) stayed the window's file, so `_desktopAutoSave` wrote an EMPTY show over it 30 s
    later or on close, and in a browser the next Save wrote the open show over it. Now `_applyProjectText` returns true / false and only a
    taken file is kept as the window's; a file that breaks half-way puts the open show back (`_lbOpenKeep`: the lists by reference, the
    five boxes, the title, the Save light). RULE: never tie a file to a window before `_applyProjectText` said true.
  - **16lx-keysbehind**. `_wireOwnsKeys` stopped the Video Presets keys under Wire only: with the I/O Patch open Delete, the arrows, 1-9,
    Tab and Cmd + D reached the hidden page, and Cmd + C / V did under both. `_lbToolOver()` = Wire or the I/O Patch is up.
  - **16lx-entercancel**. Enter pressed the main button even with Cancel lit (Tab): the tick-box windows' rule (`_dlgTicksKey`) is every
    window's now. SF1-SF4.

- **16ma-sealed** (2026-12-13, build 16ma on the split, phone-free app; search `16ma-sealed`). Omar, told that clips of one name shared one stored
  copy: "this should not even be an issue, every show is complete new and seperate from any other show, they should not be sharing anything ...
  now if the user use the same content then that is different but the system should not be reading new session from old sessions".
  - **Before**: the bytes lay in IndexedDB `lb-media` / `files` under the clip's bare NAME, one store for every show and window of the computer.
    A second import of that name replaced the first show's clip, a trash took it from both, a show opened later played whatever lay there.
  - **Now** `engine/clips.js`: a key per entry (`media.key`, kept by every released version that saves the show), bytes written once. A RELINK of
    the SAME file stores under the key the entry has: the show does not change, so two computers and every Undo step keep the link. Another file =
    a new key in the one Undo step it always had; Undo puts the card back as it was (16lm-relink kept the new one linked). An older show's clip gets
    `<name>|<size>` while it opens; its bytes are looked for under the key, the bare old name, the clip's name today, always with that size. What
    lies there with another size is offered by RELINK (`_fsRelinkAny`: up to v0.8.7 a relink took any file and left the old size in the show).
  - **Store first, card last**: the card lands when its bytes are kept and its details are read; its name is chosen then (two files of one name
    dropped at once landed as one clip). A full disk ends a write with `abort`, which nobody listened to: the drop stopped without a word. Now
    the rest arrives and one window names what was not kept or could not be read (`_fsImportSay`). An edit made meanwhile keeps its Undo step.
  - **Another show in the same browser tab**: `_files` is replaced as one object at the END of a successful open (`_lbShowTaken`), so a damaged
    file touches nothing and a late import cannot reach the new show; `_lbOtherShow` empties what the tab carried over.
  - With it: BG > VIDEO takes the clip that was picked (it took the first that landed); deleting a clip clears its picture on presets that follow
    P01 and its SOURCE box; a preset copied before a rename pastes the new name; a file named like a quick pick shows its cover.
  - **Nothing cleans up the store by itself, on purpose**: the first design did (30 days) and would have deleted the clips of a finished show whose
    file name was used again. If room ever matters: a window that lists the stored files, where the USER deletes.
  - **Two reviewers, 2026-12-14** (a key per clip, bytes written once and the size test held in over 600 random sessions; 20 faults around them, all
    mended the same night, each with a check that failed before): the SAME file = the same number of bytes whatever it is called, else every move
    between two computers asked for RELINK again (`_fsRelinkAsk`; a .bmp needs its name too, is never taken by its name alone and has a mark of
    its cover in its key: `_fileBmp`, `_fileMark`); found under today's name only, the bytes are kept under the key too; a store that cannot be
    opened counts as "not here"; of two RELINK picks the last wins (`_files.pick`); RELINK plays the app's own copy, as an import does
    (`_fileOwnCopy`); the kept file is offered only when it is of the card's kind, in a window with a third button (`_dlgOpen` opts.other).
    **A file that lands by itself never gets in the way of the user's work**: the window at the end waits while a question is open (`_fsSay`:
    use it for every note that comes by itself); Escape in a box and Cancel in "Create Blend Zone?" keep what landed (`_filesStay`); a Redo
    cannot take it out again; while a file is being copied in, opening, New and closing ask (`_files.busy`, `_lbLeaveAsk`, `_filesSettled`).
    A copied preset stays as it was copied and gets today's names when it is pasted (`_copiedNameNow`: along the renames, newest first).
    A new cover also frees the presets that follow P01 from the copy older versions wrote into them (`_fileCoverLoose`).
  - Checks SE1-SE27. Not in it: Save As onto a file another window has open (shell); two browser tabs share one draft; closing the window in the
    middle of an import after "leave anyway" leaves that one file in the store (no automatic clean-up, see above); the Undo of words typed while
    a clip landed takes the clip with it, Redo brings it back.
  - The older checks hand the app a clip by its bare name: `tests/flows_clips.js`, loaded into the page before them, gives them today's doors.
  - **SE28, SE29 (2026-12-14, testers with fresh eyes):** what comes a moment later goes through `laterInShow`; another show's pages start at their top (`pagesToTop`: the browser
    keeps the place of a page that is not shown); a menu's "Used in this show" reads only what is on the screen (a hidden page holds the last show until it is drawn again);
    the copied resolution is forgotten. a local test tool (not in the repo) lists what does not stand at the top.

- **16mb-onecol, 16mb-cablering** (2026-12-14, build 16mb on the split app; search `16mb-`). Omar 2026-12-13, testing 16lw: "when i added a layer to
  D5 which was logo and it was red, in I/O Patch the newest layer added to the patch list in simple should have been red but its pink"; "changing
  it in one tool changes it in the other two"; "layers should be the exception to the system rule about colors"; "let update this and do a color
  highlight around the tiles for the cables instead of changing the color from the layer".
  - **Why it was so**: a show keeps a source's colour in up to four places (its card, its library entry, what the show gives a built-in type, a
    hand-made Wire card) and in every background and AUX box filled with it. Each tool wrote its own. A first try (16ly, never released) patched
    the writers and leaked in six places; now the Engine has one reader and one writer.
  - **Reading** (`srcGet(name).colour` on a layer, `srcColour(name)` on a card, tile or cable): nobody coloured it = the colour of its layers; no
    type and no entry = the colour its name gives it. Nothing is given a colour by looking (pink cards, random colours at the first Wire draw are gone).
  - **An older show** opens as it was saved, with two colours where it has them; the first change joins that source. Names it drew in the default
    grey get that grey written down, so they can be coloured like any other (`_srcColourOpen`). **An older version** that opens a new show gives
    every card a random colour by looking; back here those go again (`customTypes.one`, a key older versions keep).
  - GFX and FULL GFX were colours of the page's style (`var(--n-cyan)`); they are numbers now: the colour window opened on black, the Look Book
    printed another cyan. GFX A / GFX B / PBP A / PBP B: no library item of their name is kept once coloured, or released versions ignore the colour.
  - **The cable type** used to recolour a source (16ej) and an output (16la-colour-mv). Now it is a line around the tile, flat (nothing glows, 3.5).
  - A typed name had the one grey (16lw-typedlib, the spec of May); with one colour everywhere Wire would be six identical grey tiles and cables,
    so it starts with a palette colour nobody has yet. Asked of Omar 2026-12-14.
  - The testers' click scripts of the first try were the acceptance test (34 scripts) and found five more gaps: the fills after a rename into a type
    (`_srcFills`, at the very END of a rename, when the backgrounds have the new name), a new name given with a colour in the BG colour window
    (`cpApply`; #1a1a1a, the dark of an empty destination, is no colour), Media Info while the Colour tag moves, a hand-made Wire card named like a
    type (`_lbfWcSet`).
  - **The edges** (a second reviewer, 2026-12-14, 15 findings). A name that is no type has its colour in its library item OR in the show's map
    (`contentColors`), never in both: `_srcColourBorn` writes it at the first use (an AUX, a background), `_srcColourStays(name, col)` when an entry goes
    while something still has the name, `_srcLibBorn` takes the map's away, `_srcColourOpen` finds both only when an older version made the item by itself.
    A built-in type has no library item (an older version would not show its colour). In a show from before this rule a rename keeps both of its colours
    (`_srcColourKeep`'s third value). A colour dragged through a picker is one change: who wore the old colour is asked at its first step (`_srcWore`). A copied
    preset remembers which fills wore their source's colour (`srcWornIn`, `srcWearNow`). A NEW way to take an entry out or to give a name must call these.
  - Checks LX1-LX20; a local test tool (not in the repo) looks at every source after each of 512 actions on four shows; the reviewer's random
    sessions: 6,500 steps, 882 names from older shows, 3,153 names through an older version and back, 0 differences.

- **16lz** (2026-12-14, build 16lz on 16lx; search `16lz-`; carried into the split app the same night = build 16mc: 16ma + 16mb + this look). Omar testing 16lx: "if you look at the current version ... most if not all of the neon
  glowing cyan has been removed ... alot of the one i saw in the test felt like older visual lay out". The builds were the same (his own
  shows, pixel by pixel: only the stamp); he had seen the EMPTY CANVAS card, which normally sits under Quick Show Setup.
  - **16lz-noglow**. THE RULE FOR EVERYTHING NEW: nothing on a button, a card, a word or an outline glows (no blurred coloured shadow), no
    cyan on a button; pointed at and focused = the lighter grey (#5d6778); a colour is a small flat mark that means something (the table in
    USER_MANUAL 3.5). The card (`.ob-*`, its icon drawn in `currentColor`) wears the Welcome window's grey and stands still. A picked
    destination keeps its cyan line, its arrows and the dot of a properties title their colour, all without a glow; the open Help tab reads
    white on a grey line. Also flat now: the AOI buttons, the lit keys of Help > Keyboard, the skip link, the Display button when on, and the
    hover of the bottom bar's buttons, a card's picture, a router's pencil, the fold button, the + of a Wire heading and the layer buttons.
  - Left on purpose: the thin strips and dots of headings ("The section dots and the panel edges ... keep their colours", 16ls), the page's
    own icon and title, and in Wire a picked tile and the point under the mouse, whose soft glow IS the sign. LZ1, LZ2 (a sweep over seven pages).
  - **The rest (2026-12-14 morning): LZ2 had looked for cyan on seven pages; a sweep over 44 windows, panels, menus and pages for ANY colour found 72 places.** Flat since then, the
    colour and the line stay: the red x of every window, the lit keys (Show Labels / Shape Only, the AUX switches, the switches in Help), the colour window and its handles, the
    Quick Setup number, messages and questions, the panel the cursor is in, every "pointed at" and "dragged over", the pasted preset's green edge, the pulse of the red warning mark
    (it fades now). 100 rules, found by two local scripts (not in the repo). LZ3 opens 20 windows and reads every style rule, so none comes back.
  - A copied-in style: the Look Book carries the canvas's rules, so its three reference files changed by the style text of rules that never
    print (`.screen-box.sel`, `:hover`).

- **16md-blendpct** (2026-12-14, build 16md on the split app; search `16md-`). Omar 2026-12-13: "the blend zone should keep it percentage size of the new
  overall destinations", confirmed with numbers: two 1920 at 10 % = 192 px, both 2400 = 240, only one wider = stays 192 (the share is the NARROWER
  one's, `_blendPairInfo`).
  - **Why it was so**: five cascades, one per way to change a size. `updateScreenSize` and `_sysReflowAfterResize` moved only what stood past the old
    edge, so a blended neighbour stayed and the blend grew to 672 px; the blend window and the corner drag kept the pixels.
  - **Now one rule, in a file of its own: `engine/layout.js`, `layoutAgain(m, now, line)`.** Only arithmetic: how one preset stood + the new sizes = the new places; it
    knows no show, so `tests/layout_rule.mjs` can throw thousands of random layouts at it (run_smoke.mjs does, every time). `engine/sizes.js` takes the pictures and puts
    the places into the show: `sizesChange(fn)`, `destSize(s,w,h)` = a resolution wherever it is typed, `destSizing` = the corner drag, `destTurned` = a turn by 90 degrees,
    `sizesPasted` = a preset copied before sizes changed. A NEW way to change a size must go through one of these: never write `s.w` and move others yourself.
  - **Who goes by whom** (third version; the first added up left edges, the second moved everybody by "its column"; two reviewers broke them with 16 and 21 findings). First left
    to right, then top to bottom (who stands above whom counts with the new places). Each destination goes by the first that fits: JOINED (it blends with the one before it: the
    same share of the narrower one; or touches it), IN LINE (same start, middle or end as a neighbour: those in line move as one; two of one size are in line every way, so the
    nearest of another size tells which), A DISTANCE (the gap to the nearest stays), ALONE (it stays, or goes along with the nearest neighbour's edge; the big ones stay, the small
    ones follow). Nobody is run into who was clear before; the left and top edge of the whole stay. Wholly in front of BIGGER ones: laid out among their like, then put where they
    stood on it (in line with it, else at the same share of its width and height, like a layer), never past its edge. Taken off the preset: its place is kept and counts, unless somebody stands on it now (Fit Canvas): then it counts for nobody.
  - **One single row** keeps its common line as + Destination lays it. Only a LOWER one standing in the middle proves a line (the tallest always stands on it); tops or bottoms
    lined up by hand, or by a higher one added later, stay lined up ("once stood on the line" counted until a whole stage made twice as large came out as another picture). `ways` = the line counted with or without the ones taken off, and with the heights from before a turn.
  - **The picture is the one from before the FIRST of several changes** (`_szMemory().pic`, per preset, for the open show), as long as a preset stands as the rule left it (every state it
    made is known, so Undo is fine too). It makes "there and back" exact to the pixel. The rule does not depend on it: a wall whose first screen was made 4K, saved, opened
    again and finished the next day still ends right, because the rows are in line.
  - **After the places always in this order** (`_szSettle`): the combined screens (`_cbNorm`), then the layers (`reclampLayers`: of the ones that changed, of the masters of their
    combined screens, and of those cut before). What a size in between cuts is noted (`_szMemory().layer`, `.combo`) and comes back with the size: a layer's place, the switch of a
    combined screen that breaks up for a moment because a width box was emptied.
  - A wall asks no "Create Blend Zone?" for two of its own screens that only come to touch in between (`sizesSameBlend`, in `_ovlNew`). They count as one
    blend only when they were one BEFORE the action (`stood`, taken by `_ovlBegin`): a place typed in the same Apply that puts one on another is refused or asked about
    like any other (BP18; until 887f552 it passed without a word when the Apply also turned the destination by 90 degrees).
  - One put back on a preset where it touches other ones than the kept picture knows counts as it stands now (`sizesPicture`: a new picture; BP19): else the next new size
    pulled it onto one it had blended with long before.
  - Edit Show Info's Total Canvas asks `sizesCanvas(list)`: the same rule without writing anything (BP20). Before, it added the widths up, also over a blend that stays.
  - The test for all of this: a local test tool, not in the repo (random shows, random actions through the real windows): never a new overlap without a word,
    never a question without one.
  - With it: a height no longer re-centres a stack somebody built by hand; a turned destination counts with its sides swapped; `_blendAxisOf` reads above / below for
    a narrow one wholly under a wide one (it read side by side, 100 %).
  - Set for all > Resolution (`destsSetAll`) and Edit Show Info > Update Show (`confirmQSEdit`) laid the strip again and threw every blend away; they go
    through the rule too. A destination that comes in stands at the end (`initStripPositions`, as + Destination). What is still
    left: deleting or duplicating a destination, and fewer of them in Update Show, still lay the strip again (`repackPositions`).
  - A corner drag sizes only what blends with the dragged one; one behind it, in front of it or taken off that preset keeps its resolution (an LED behind a small
    screen grew along, in every version before).
  - Checks BP1-BP17 (`tests/more/blend.js`), `tests/layout_rule.mjs`; local test tools (not in the repo): 49 cases by every way, 3,400 random rows (without a blend
    exactly the old result), walls.mjs (changed one by one in any order = the exact wall, and back), any.mjs. LESSON: a home-made random generator `(r * 1103515245 + 12345) &
    0x7fffffff` runs in a circle of 14,000 numbers in JavaScript (the product does not fit a double): use `Math.imul`. The tests before that looked at a fraction of what they said.
- **16me-ioprints** (2026-12-22, build 16me on the split app; search `16me-`). Omar, after the Look Book of a show whose nine sources were all made
  on the I/O Patch printed an empty Sources page: "that rule is correct and i did say that, lets update the rule so Source and Destination always show up
  on the print out." The Look Book's I/O Reference pages now print every source, destination and AUX the I/O Patch shows, used by a preset or not
  (`exports/look-book.js`: the Sources filter keeps only `_srcIoOff`; the I/O-only AUX and destinations print after the AUX rows as `I/O AUX n` /
  `I/O Dest n`, the order of the I/O Excel; the page's counts include them; the empty page's line names the I/O Patch). Only an item taken off the
  I/O Patch in the delete window (16lo-delwin) stays out. This ends the June rule kept on 2026-10-17 ("Keep the rule": I/O-only items printed in the
  I/O Excel, not in the Look Book). The I/O Excel, Wire and the I/O Patch are unchanged. The three example shows have no I/O-only item, so their
  reference files did not change. Three gate checks stated the old rule (I/O Patch 16lc-vpvideo VV6, Wire 16lp-wirecards WC1 and WC2: "not on
  the Look Book's I/O pages"): they are recorded in `tests/more/replaced.json` as changed on purpose, with what they say now. The full gate on
  178ae59 passed (2026-12-22 15:50: SMOKE: PASS, 875 of 875 flows checks, the three example shows the same as their reference files).

- **16mf-led** (2026-12-22, build 16mf on the split app; search `16mf-`). Omar, with a reference picture of an LED processor's output
  panel: "add a new Modifier ... called LED, once a user turn on the modifier they then click on the screen and a similar window to the
  projection blends would pop up"; the window from top to bottom: the destination's name as "a drop down like the rest of the program
  has already" (a new name typed there "would change everywhere to match"), "the current resolution in H x S ... call that tab the
  Destination Resolution", "the Pixl H x V so example user could put in 192x192", "Colum x Rows ... on there own rows", "the total
  Resolution ... locked out or greyed out to show the number is or isnt", "then an apply button at the bottom". He saw a mock-up first
  (backups/mockups/led-modifier/, not in the repo) and answered: the mini LED picture IS the destination's picture in Video Presets, in
  every preset from then on; the box's line reads the resolution first, "so that stay in the same place every time", then "26 x 7 tiles
  at 192 x 192 each"; a total that does not add up is an AOI, one that does is the EDID; then "look good, lets build it to test".
  Built: a fifth switch, LED, under View Overlays (`_advCur` key `led`, body class `adv-led`, remembered on this computer like the four,
  16lh-mods; `_ledOn`). With it on, a click on a destination (Simple or Advanced; not a backdrop, not a corner handle or an AOI control,
  not the click that ends a drag: `_ledAfterDrag`) picks it and opens the LED window beside its box (`openLedPopup`, the blend window's
  `.bzp` style under its own class `led`; the window stays in place when it is rebuilt). Its Destination menu is one of the program's
  menus (`_sysOpenDropdown` field `led-dest`, `_ledDestOptions`: Custom… first, then the show's destinations with the one shown marked;
  `_ledPick` shows another one and picks it on the canvas); Custom… puts a name box in the trigger (`_ledNameBox`), Enter or leaving the
  box renames the destination everywhere through `_sysSetMeta('dest', id, 'name')` in one Undo step (a name another output has is
  refused with the app's "Name in use", `_kzOutNameRefused`; Escape puts the words back). The boxes update the greyed Total Resolution,
  its mark (green "✓ 1920 × 1080 · the destination's EDID", red "AOI · 1920 × 960 lit inside 1920 × 1080 · 120 px short down") and the
  preview on every keystroke (`_ledPreviewSync`). Apply, or Enter in a box (`_ledApply`), is one Undo step: the size goes through
  `_sysSetMeta('dest', id, 'resolution')` (Destination Properties' range, 16lm-whcheck / 16ln-anysize, said in the window's own note;
  the no-overlap guard may put it back, and then nothing else is applied, as Destination Properties does) and the tile map through the
  Engine's `destLed` (`s.led = {px, py, cols, rows}`, saved with the show like its size, never per preset; all four or none: a map with
  a part missing is refused with a note, all four empty takes the picture off). From then on the destination's box IS the LED picture,
  in every preset, on the Advanced page, in the preset thumbnails and in the Look Book's canvas pictures (`_ledBoxHTML` inside
  `_rcScreenBox`, inline styles only: the lit tiles as two gradients, cols × rows cells; when they add up, the whole box; when they do
  not, the lit part with the AOI's red edge and the rest of the box under the AOI's shade; under the BG name, the layers and the labels;
  not on a member of one combined screen, which is one picture). Its line reads `1920x1080 · 10 × 5 tiles at 192 × 216 each`
  (`_ledWords`; cut with … in a box too narrow for it), and the Look Book's Destinations page prints the same after the resolution.
  Escape in its turn (`_lbEscTop`, after the menu), a press outside, Undo / Redo (`_lbPanelsGone`), another show and the Advanced page
  opening or closing close the window; its own menu, a question and a note do not. The switch flips no picture: the picture is show
  data and shows with the switch off too; the switch arms the click. Help (Video Presets reference, "LED wall"), USER_MANUAL 4.2 and
  4.2a. Checks: tests/more/led.js LD1 to LD8, in tests/golden/flows.json since the full run of 2026-12-22 (as --golden writes them). Two
  older checks list the menu's rows ("Narrow preset header: the Modifiers button keeps its tooltip…", "Modifiers: the preset tile button
  reads MODIFIERS and hangs the menu…"): they are recorded in tests/more/replaced.json as changed on purpose, with what they say now. The
  three example shows have no tile map, so their reference files did not change.

- Declined by the owner, do not resurface: mask shapes, anchor points, hardware profiles, canvas/WebGL renderer,
  interpolation filter toggles, upscale-factor notes, per-layer "sharp pixels", any licence mention.

## 6. Working with the owner
- Build what was specified; put concerns in a separate sentence, never a silent substitution.
- Ask before building when a design has more than one reasonable reading.
- Never handle GitHub logins, passwords or tokens (pushes use the owner's SSH key). Ask before downloading
  anything large. Never touch the desktop app's real data folder. Website edits: build, then stop and ask before
  saving or publishing, unless the change was directly requested.
- Memory note: the assistant's auto-memory is stored per working directory on this Mac. Start sessions from the
  same folder as before (the home folder) to keep it, and keep this handbook current so the repo alone is enough.

---
Merging several patches (lesson of build 16kp, nine click-through patches): every patch passed on its author's copy, and
11 of 93 new checks still failed on the merged page (two patches adding the same undo step, two Escape handlers closing
two things on one press, two Cmd+S handlers saving twice). Never trust "applies cleanly". Build the intermediate pages
(after patch 1, after patch 2, ...) and run the gate against each with `LB_DEPLOY=<folder> LB_HTTP=<port> LB_CDP=<port>
LB_OUT=<folder> node tests/run_smoke.mjs --flows-only --no-mobile`; the pass / fail history per check names the patch that
breaks it. A check that NEVER passes, even right after its own patch, points at the harness, not the page: the gate's
browser page must have window focus (`Emulation.setFocusEmulationEnabled`, re-applied before the flows stage) or
`el.focus()` / `el.blur()` fire no events and every "type in a field, then leave it" check silently does nothing.
The gate's machine (16lt, 2026-10-30): with a mouse plugged in (Show scroll bars: Automatic) macOS draws classic 15 px scroll bars
and the gate's headless Chrome draws them too; a side panel whose list draws one widens by it on purpose (`_lbgSbFit`,
`_lbfPanelMin`), so the two width checks add the bar the list draws (0 with overlay bars, as when the goldens were made). Never run
the gate with `--hide-scrollbars`: it hides even styled bars, and VF12 styles 15 px bars to test that widening (the second 16lt
gate failed VF12 that way). A check that also fails on the build BEFORE the change (`backups/rounds/r16lt-fixes/subset_run.mjs`
runs a few checks on any page) is the machine or the day, not the change. A drop or a mouse event in a check comes in whole
screen pixels: a drawing-point tolerance is one screen pixel (`1 / _wireGetZoom()` drawing units), never one unit. A check that
reads today's date: think of the month's end.
`USER_MANUAL.md` is the user-facing manual (13 chapters + keyboard table); keep it in step with behaviour changes.

Phone / tablet build: read `PHONE.md` before touching anything under `initMobileShell` or the `body.is-mobile` CSS.

Reading receipt: **HANDBOOK-12G-SDI**. Report this code to the owner after reading this handbook in full.

<!-- 16kv-dates -->

<!-- 16kv-fix -->

<!-- 16kw-menus --><!-- 16kw-fix --><!-- 16kw-r2 --><!-- 16kw-r3fix --><!-- 16kx-backdrop --><!-- 16kx-r2 --><!-- 16kx-r2fix -->
- **16mf-win** (2026-12-22 evening, v0.10.1: the same page as v0.10.0, e9b4d203). The Windows installer build of v0.10.0 failed at its first step: Git on Windows refused the path `src/architect/video-presets/aux.js` ("invalid path"). AUX, CON, PRN, NUL, COM1-9 and LPT1-9 are device names on Windows and no file may be called that, with any extension. Both files of that name (gui/video-presets and architect/video-presets: the AUX / DSM boxes and their panel) are `aux-boxes.js` now; `src/parts.json`, MAP.md and COPIES.md follow. The first comment line of each still reads `aux.js`, on purpose: those two lines are in the page, and the page had to stay byte for byte the one the gate passed and Omar tested; the next build corrects the two comments. `node tools/build.mjs` (so the commit hook, the Parts check and the release) now refuses a tracked path Windows cannot hold: a device name, a character it refuses, a name ending in a dot or a space, two names that differ only in capitals. v0.10.0 stays on GitHub with its Mac installers only; v0.10.1 (shell 0.10.1) holds everything. Before that, the first run of v0.10.0 had failed for another reason: GitHub had no macOS arm64 runner for 15 minutes ("not acquired by Runner of type hosted"), and the tag was pushed again.
- **16mg-aoioff** (2026-12-22 late, build 16mg on the split app; search `16mg-`). Omar, printing a real show on the night v0.10.0 went out: Layer 1 on D01 came out narrow and taller than the screen on presets 2-5, on the canvas and in the Look Book, while the layer's numbers read 2688 x 1536 ("the numbers are correct, it has to be a bug"). The show held, in every preset, an AOI on D01 of 1271 x 2142, taller than D01 itself: no drag or typed value can make one (`startAOIResize` / `setAOIField` clamp), so it was made while D01 was taller and a later size change kept it; nothing trimmed an AOI, and AOI Overlays only hid the drawing while the AOI went on shaping the layers (and the switch starts off on every computer). His rule, after the two ways were put to him (A: the switch hides only and an acting AOI gets a mark; B: off means off): **B**. Built: `_aoiSwitch` / `aoiSwitchSet` (the GUI tells the Engine); `getAOI` null with the switch off, so `_rcChip`, `_rcAoiOverlay`, `startResize`, the SOURCE BG box, the Look Book's markers and lines and the cue sheet all follow; `_layerFrame` (the AOI in effect, else the destination) inside `_layerVisibleSize`, `_fsSnapAspect`, the Layer panel's frame and the drag's lock maths, so a layer's numbers read what is drawn; `_aoiFit` / `_aoiFitAll` inside `sizesChange`, at the end of a corner drag, after Quick Setup and at both open doors next to `_cbOpen`; the Look Book window greys the AOI tick with a note counting the AOIs not in effect (`#pdf-opt-aoi-note`); the Modifiers row's tooltip, Help's AOI line and USER_MANUAL 4.2 / 4.3 say it. Checks AO1-AO6 in `tests/more/aoi.js`. The switch stays on the computer (16lh-mods), so a show with AOIs looks the same on two computers only while they agree on the switch: the consequence he accepted. Also in this build: the first comment line of the two `aux-boxes.js` files corrected (16mf-win had kept them to leave the page untouched).
- **16mh-aoixy** (2026-12-29, build 16mh; search `16mh-`). Omar, testing 16mg in the test copy ("1,2,3 are all correct", "the look book should include the X and Y when it does move"): the Destination Breakdown's AOI line read "▢ AOI 3435×1816" wherever the AOI sat, while the AOI's own row on the canvas reads X Y W H; the preset table's line and the overview's cell wrote "@ (x, y)" / "@ x,y" always, each in its own way. Now every AOI line of the Look Book is `AOI w×h` + `_aoiXY(aoi)` (src/exports/look-book.js): " · X 423 Y 145" once the AOI sits off its destination's top-left corner, nothing at 0,0. The marker on the canvas picture keeps "AOI w×h" (it is drawn where the AOI is). Check AO7 in tests/more/aoi.js. Desktop only; no show data changes.
