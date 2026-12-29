# AV Look Book: User Manual

This manual describes build **2026-06-16md**, written from the September 2026 click-through in which every control of the app was clicked and checked against the code and the Help. The fixes that click-through produced are part of this build.

**One mark you will see**

- **CHECK** = two testers described the same thing differently and the owner has not yet settled it. The note says what each one saw.

---

## 1. What AV Look Book is

AV Look Book is the planning tool for the video side of a live show. You describe the show once: the destinations (LED walls, projection screens, confidence monitors), the sources (cameras, PowerPoint, playback, graphics), and the looks the switcher will be asked for. The app turns that one description into everything the crew needs on paper.

One show file (.avlb) holds three tools. They are three views of the same show, not three documents:

| Tool | The question it answers | What comes out |
|---|---|---|
| **Video Presets** | What is on every screen in every look? | The Look Book PDF and the Excel cue sheet |
| **Wire** | What is plugged into what? | The wire drawing (PDF / SVG / PNG) and the operator slate pack |
| **I/O Patch** | Which connector, machine, resolution and note for every input and output? | The Excel patch book |

**How a show flows through them**

1. **Quick Setup** builds the skeleton: show name, destinations with their resolutions, AUX / DSM outputs, the number of presets.
2. **Video Presets, Simple** is where the looks are built: one tile per preset, destinations drawn to scale, layers on them, AUX outputs underneath.
3. **Video Presets, Advanced** finishes one look at a time: pixel-exact layers, real video clips with In / Out and level, and a clean Display window for a client.
4. **Wire** draws itself from the show: every source into one router, every destination and AUX out of it. You dress it (cable types, colours, names, layout) and, in Wire Advanced, draw the real system with routers, converters and backup runs.
5. **I/O Patch** lists every source and output that the presets use. You add connector, machine type, resolution and notes; a red pill warns when a connector cannot carry the resolution.
6. **Excel, Look Book, Send** in the top bar get the show out of the building.

Rename a source in any tool and it is renamed in all three. Add a destination with **+ Destination** or a **+ Add destination** card and it appears in all three too; one made with the **+** on a Wire Advanced heading (7.2) or typed as a row on an I/O Patch Advanced page (8.5) stays out of Video Presets.

---

## 2. Quick start

1. Press **New** (or Cmd / Ctrl + N). Quick Show Setup opens.
2. Type the **Show name** (required). Set the Date Created and the venue if you have them.
3. Set **Destinations** with − / +. Click a destination row to name it and press its resolution button to pick its size.
4. Set **DSM / AUX** and **Presets** with − / +.
5. Press **Build My Show** (or Enter). P01 is the base look; the other presets start as copies of its layout.
6. In the Destination Combinations table at the bottom, type a source name in the **L1** cell of a destination row and press Enter. A layer appears on that destination in that preset.
7. Drag the layer where you want it, or double-click it and type Position and Size.
8. Press **Copy** on that tile and **Paste** on another tile to carry the look across.
9. Open **Wire** (it opens fitted; <!-- 16lt-wirefit -->build 16lt-wirefit), set a Cable Type on each card, type the router's real name in its title (it reads **Generic Router** until you do).
10. Open **I/O Patch**, use **Set for all** (in each section's title: S0 sources, D0 destinations, A0 AUX / DSM, M0 multiviewers) for the house connector and resolution, then fix the exceptions on the cards.
11. Press **Save**. Then **Look Book** for the PDF, **Excel** for the cue sheet, or **Send** to email the book, the cue sheet and the show file together.

Or press one of the three examples at the top of Quick Setup (General Session, Awards Night, Town Hall) and explore a finished show. Shift-click Save to make it yours.

---

## 3. Quick Setup and the toolbar

### 3.1 The top bar, left to right

The top bar is the same on every page, so adding a destination, undoing, saving and exporting work from wherever you are.

| Group | Control | What it does |
|---|---|---|
| Show | **Show name** | Names the window, the saved file and every export. Typing here is not an Undo step. |
| Canvas | **W × H** | A read-out in two dark boxes, width × height: the total canvas in pixels, calculated from your destinations (side by side, plus any blend or free position). It cannot be typed in and Tab skips it; hover it for the note "Calculated from the destinations". Change the destinations, not this number; MODIFIERS ▾ › Fit Canvas trims it. When the window gets too narrow for the top row, the read-out gives up its width and the ×, leaving **CANVAS** and the height; hover **CANVAS** for the exact size. Narrower still and the top row takes a second line. Display only: Excel, the Look Book, Send and the Pre-Export Check always use the real canvas. A window that is zoomed in very far keeps the desktop layout and gets cramped; zoom out again. |
| Add | **+ Destination** | Opens Add Destination (3.2). From Wire and I/O Patch the window opens on top of the page. |
| Add | **+ Preset** | Adds a preset after the last one, copied from P01. Needs at least one destination. Pressed from Wire or I/O Patch, a short note ("P06 added") appears under the toolbar for a moment and fades by itself. Pressed with the Advanced page open, the new preset opens on the canvas and its card is scrolled into view. |
| History & Presets | **Undo / Redo** | Chapter 10. |
| History & Presets | **Collapse all / Expand all** | Folds every preset tile down to its header, or opens them all. A view action; it does not mark the show unsaved. |
| Project | **Save**, **New**, **Load** | Chapter 10. |
| Export | **Excel**, **Look Book**, **Send** | Chapter 9. |
| Bottom row | **Video Presets · I/O Patch · Wire** | The tool switch, left to right in the order the work happens. One tool is open at a time. The label on the left tells you where you are. The label and its icon read white. Of the three names only the tool you are on reads white, word and icon, under the lit pill that marks it; the other two are grey (a little lighter under the mouse). When you switch, the pill slides to the new tool and the white goes with it: the new name turns white as the pill lands on it, the old one fades to grey as the pill leaves. <!-- 16lc-picsize -->Every other switch in the app reads the same way (build 16lc-picsize): Simple / Advanced on each page, the layer panel's Simple / Advanced, DSM / AUX, the Advanced Video Presets panels' tabs, the export windows' Format, Theme and Sheet, and Help's Mac / PC: the choice you are on reads white on the lifted pill that slides to it, the others grey (a little lighter under the mouse); no cyan. The keyboard focus ring keeps its own colour: <!-- 16ls-greyfocus -->since build 16ls-greyfocus the Welcome window's grey, as is the edge a box shows while you type in it (Omar: "they should just highlight with the grey outline now"). |

> Until build 16kt the Canvas boxes took the cursor and threw every key away on the next redraw. Since 16kt they are a read-out (decision 22); 16ku gave them back their two dark boxes, and they still take no cursor and no keys.

### 3.2 Add Destination

1. Press **+ Destination**. The name is already selected: type over it.
2. Set **Width** and **Height** in pixels. Limits are 67 to 7680 px both ways <!-- 16ln-anysize -->(the height went from 4320 to 7680 in build 16ln-anysize; above DCI 4K the red pill asks the engineer to approve the size); a value outside is pulled back to the limit, and a blank, zero or minus keeps 1920 × 1080.
3. Pick a colour: one of the eleven swatches, a hex value, **Pick…** for the full colour window (4.7), or the picture tile to upload an image as the destination's background.
4. Press **Enter** or **＋ Add Destination**. The destination is added to the right of the last one in every preset. One Undo step. A name another output already has (a destination, a backdrop, an AUX / DSM, an I/O-only destination, a multiviewer, or a preset's own name for one; any capitals, spaces around it ignored) is refused with **Name in use**: nothing is added, the window stays open and the box reads its own name again (build 16kz-refresh). <!-- 16ls-onename -->A source's name is refused the same way (build 16ls-onename).

**Escape**, **Cancel** or the ✕ close the window without adding (with the cursor in one of its boxes the first Escape only puts the old text back and leaves the box, the next one closes the window). A click outside does not close it, so a stray click cannot lose what you typed. On an empty show + Destination opens Quick Setup instead.

### 3.3 Quick Show Setup

Opens by itself in a new show's window of the desktop app, from **New**, from Cmd / Ctrl + N, and from the "Click here to start" card on an empty canvas, which is what a first visit in a browser shows. The cursor starts in Show name and the window opens at the top. <!-- 16ls-qsgrey -->It wears the grey of the Welcome window (build 16ls-qsgrey, from the mock-up Omar picked; the card on the empty canvas too since build 16lz-noglow, 3.5): grey panels, boxes and rows, light headings, and each section's heading keeps a thin strip of its colour (Show cyan, Destinations orange …) without the glow. Edit Show Info looks the same. <!-- 16lv-qshover -->Start blank and Build My Show highlight grey when you point at them, as the Welcome window's buttons do (build 16lv-qshover; their words turned cyan until then).

| Control | What it does |
|---|---|
| **Start from an example** | General Session, Awards Night, Town Hall. Asks first if the open show has unsaved changes, is a restored draft that has not been saved, or a file is still being copied into it. |
| **Show name** | Required. Without it the build will not run; the box is outlined in amber and you are told why. |
| **Date Created, Venue** | Date Created defaults to today, venue to N/A. Type the date, or pick it on the calendar (below). |
| **Client, Job No, Designer, Drawn By, Project Ver, Show Dates, Show Type, Venue address** | Title-block and cover information. All optional; all can be changed later in Wire › Project Info. |
| **Show Dates** | The days of the show, for the Excel cover. Typed, or picked on the calendar as a first and a last day (below). |
| **Show Type** | Corporate, Touring, Installation… typed by hand; the Excel cover prints it as SHOW TYPE. A show saved before build 16kv keeps what it had in Show Format here, exactly as it was typed. |
| **Destinations − / +** | 1 to 24. Each destination gets a row below. |
| **Destination rows** | Click a row to open it: type a name (blank = DESTINATION 01, 02 …) and press the resolution button for the full list, with **+ Custom resolution…** at the top. A name another row (or, in Edit Show Info, another output of the show: an AUX / DSM, an I/O-only destination, a multiviewer, a preset's own name, <!-- 16ls-onename -->or a source, build 16ls-onename) already has is refused when you leave the box, and again by Build My Show / Update Show: **Name in use** says who has it and the box reads its old name (build 16kz-answers). A show that already has two destinations of one name still updates. |
| **Backdrop** (beside a row's resolution, build 16kx) | Makes that destination a **backdrop**: a scenic piece that sits in the row between the screens and takes no video (4.3.1). The row's **Destination Name** becomes **BACKDROP** (BACKDROP 2, BACKDROP 3 … when that name is taken; type another name if you like). The resolution button gives way to **Length** and **Height** in feet and inches, starting from the row's size to the nearest half foot at the current px per foot (1920×1080 = 10' × 5' 6" at 16 PPI), and a **+ Image** button for its one picture; the row's header reads BACKDROP · 10' × 5' 6". Type 12' 6", 12 6, 150" or 12.5 (kept to the nearest inch, from 3" to 500'; 12' 13", a minus sign or a size outside that range is refused and the box goes back). Press the switch again before Build My Show / Update Show and the row is exactly as it was: its own name (or the blank one) and its resolution come back, so a mis-click changes nothing; another row you switched on in the same window that still reads the name it was given takes the first free one again (the only backdrop is BACKDROP). A destination that already was a backdrop when the window opened becomes a screen when you press it: its name stays, and its row takes back the resolution it had before it became a backdrop (build 16kx-r3; one made as a backdrop gets its size at the current px per foot). The rows are labelled by destination number without the backdrops (build 16kx-r3): a backdrop row reads **Backdrop**, the row after it **Destination 2**, a row left unnamed is built as its number (DESTINATION 02), or the next free number when another row or destination already has that name, and a backdrop row left unnamed as the next free BACKDROP (build 16ky-r4fix); a screen reader hears the row's own label (destination 2, backdrop), and the summary counts the screens and the backdrops (2 screens · 1 backdrop). With Set default for all on, the first screen row's resolution goes to the other screens; a backdrop row keeps its feet. When the FIRST row is a backdrop it reads **Backdrop**, and the first screen row reads **All Destinations** (sets default for all) and gives the others their default; switched back, the first row is All Destinations again (build 16kz-answers). The only screen in the list cannot be switched to Backdrop: its switch is greyed and a press says **A show needs at least one screen**, and Build My Show / Update Show refuse a list whose rows are all backdrops (build 16kz-answers). Taking the **Number of Destinations** down never leaves rows that are all backdrops either: that − says **A show needs at least one screen** and the list keeps its rows (build 16kz-refresh). A backdrop is left out of the Canvas preview. Enter anywhere in the window builds the show, as before. |
| **Set default for all** | On: the resolution you pick on the first row is copied to every destination (on the first screen row when the first row is a backdrop, build 16kz-answers). Switching it on copies nothing until you pick there. Off: a row keeps the resolution it was given; one that was given none still follows the first row. <!-- 16ls-qsgrey -->The switch is grey (build 16ls-qsgrey): on, its knob sits right and light; off, left and dim. |
| **DSM / AUX − / +** | 0 to 8 outputs, switched on in every preset. A new one is named with its number, or the next free number when an output already has that name (build 16kz-answers). |
| **Presets − / +** | 1 to 12. P01 is the Global Preset. |
| **Canvas preview** | The total canvas the build will produce. |
| **Build My Show** (or Enter) | Creates the destinations, presets, AUX outputs and canvas. |
| **Start blank** (or Escape) | Closes the wizard and leaves an empty show. |

**The calendar (Date Created and Show Dates, build 16kv).** Both boxes have the same calendar button at their right end; a click on it, or Alt/Option + ↓ (or F4) with the cursor in the box, opens ONE calendar (in Date Created, Space opens it too), the same in Quick Setup, Edit Show Info and Wire › Project Info: the month and year with ▾ to pick another month or year, ↑ ↓ for the month before / after, S M T W T F S, six weeks of square days (the days of the months either side dimmed), Clear and Today. The picked day is a solid blue square; today has a thin blue outline.
- **Date Created** picks ONE day: a click picks it and closes. The box still shows MM/DD/YYYY and can still be typed. Today picks today; Clear empties the box.
- **Show Dates** picks a first and a last day: the first click is the start, the second the end, and the days between light up as one band (while you choose the end, the day under the mouse shows the band it would make). A click before the start makes that day the new start; the same day twice is a one-day show. The box then reads APRIL 8-10, 2026 (MARCH 30 - APRIL 2, 2026 across two months, DECEMBER 30, 2026 - JANUARY 2, 2027 across two years, APRIL 8, 2026 for one day). The box is still a free text box: whatever you type is kept exactly as typed. When the calendar opens it reads the box: dates it wrote itself are shown picked on their month; anything else (April 8th - 10th) opens this month with nothing picked and is never changed unless you pick. Today moves the calendar to this month; Clear empties the box.
- Keys, while the calendar is open: ← → a day, ↑ ↓ a week, Page Up / Page Down a month, Enter or Space picks, Tab moves between the calendar's own buttons, Escape closes ONLY the calendar and puts the cursor back in its box. A click outside closes it; a click on a blank part of it keeps it. While it is open the keys stay with it: Delete, Backspace and Cmd / Ctrl + Z never change the show behind it. Opening and closing it without picking changes nothing and does not light Save.
- In a very short window the calendar fits under the top bar and scrolls inside, so Clear and Today can always be reached.
- A pick is written the way typing is: in Quick Setup / Edit Show Info when you press Build My Show / Update Show, in Wire › Project Info at once (it lights Save; like every Project Info field it is not an Undo step).

With a resolution list open, Escape closes the list only; the next Escape closes the wizard. The same goes for the calendar: Escape closes it, the next one closes the wizard.

Build My Show is one Undo step: the first Undo after it takes you back to an empty canvas (Redo brings the show back).

**Edit Show Info.** The small pencil at the right end of the SHOW label in the top bar, just above the Show name box (tooltip "Edit show info"; Tab reaches it just before the name box) reopens this window pre-filled from the open show: title **Edit Show Info**, the example row hidden, the show name, Date Created, venue and the drawing / Excel cover fields, the destination names and resolutions, and the three counts. Presets and layers are kept. **Update Show** (or Enter) writes it as ONE Undo step: a renamed destination, a new resolution, an added or removed destination, AUX or preset all come back with one Undo. The show name, Date Created and venue are outside Undo (as in Wire › Project Info). **Cancel** or Escape closes with nothing changed and no Undo step; Update Show with nothing changed records no step and does not light Save; it writes only what you changed (a name, venue or cover field that already reads the same, spaces aside, is left as it is). While the window is open the page's keyboard shortcuts stand down, exactly as under a dialog: Backspace, Delete, the arrows, Cmd/Ctrl + D, Cmd/Ctrl + Shift + N, Cmd/Ctrl + S and Cmd/Ctrl + Z do nothing to the show behind it, and the pencil lets go of whatever was picked on the canvas; typing in the window's boxes, Tab / Shift + Tab between its controls, Enter (Update Show) and Escape (Cancel) are the window's own keys. The three counters start at the show's real counts and move one at a time, however many presets, destinations or AUX the show already has (the wizard's 24 / 8 / 12 limits belong to a fresh build): lowering a count removes from the end on Update Show, as one Undo step, with no further question. A blank Show name is refused ("Show name needed"), the window stays open. A changed resolution, or a destination more, keeps the blends and hand-placed positions of every preset (4.3, What a new size moves). Fewer destinations re-lay every preset's strip: hand-placed positions and blend zones in every preset are replaced by a clean strip, and Undo brings them back. On an empty show the pencil opens the plain wizard (Build My Show), like + Destination does. <!-- 16kt-sic -->

**A backdrop in Edit Show Info (build 16kx).** Each destination row has the same **Backdrop** switch, and switching it on writes BACKDROP into the row's name. Turning an existing destination into a backdrop removes its background, its layers and everything a layer carries (size, crop, effects, clip settings, AOI, EDID note, a turn) in EVERY preset, and takes it out of the I/O Patch and Wire (4.3.1). When it carries anything, **Update Show** first asks, in plain words: it becomes a set piece shown only in the Video Presets, it is renamed BACKDROP and sized in feet, it leaves the I/O Patch and Wire with what fed it there, and what goes ("Its 3 layers and 5 backgrounds in 5 presets will be removed. Undo brings it back."; build 16kx-r3): *Update Show* goes ahead, *Cancel* leaves the window open with nothing changed. The whole update is ONE Undo step. A switch pressed on and off again before Update Show changes nothing (the row keeps its name and resolution). Switching a backdrop off makes it a screen again with no question: it keeps its name, its old Type (LED …) and connector come back, its resolution is the one it had before it became a backdrop (build 16kx-r3, kept with the backdrop in the show file; one made as a backdrop gets its size at the current px per foot), and it has no content. It is a new destination for the I/O Patch and Wire. <!-- 16kx-r3 --> <!-- 16kx-backdrop --><!-- 16kx-r2 -->

### 3.4 The status bar (every page)

| Item | Meaning |
|---|---|
| **Canvas** | Total canvas, the same number as the top bar. |
| **Presets / Destinations / AUX** | Counts for the show. AUX counts the outputs that are on in at least one preset. |
| **Outputs** | Destinations plus the AUX outputs that are on somewhere: the physical outputs you need. |
| **Layers** | The most layers used in any single preset. Compare it with your switcher's layer budget. |
| Selection read-out | The preset, destination and size you last picked. |
| **build …** | The build stamp. Quote it in a bug report. |
| **Educator** | Greyed out. A place kept for a teaching tool in a future build; it does nothing today. (The Modifiers menu used to open from here as well; it now opens from the **MODIFIERS ▾** button on each preset tile only, 4.2.) |
| **Help** | Quick Reference, Keyboard, Glossary, Vocabulary (how Look Book terms map to Aquilon, Spyder, Pixelhue, Barco) and Accessibility, plus links to Feedback and Support. <!-- 16ln-a11yfit -->Accessibility's UI Size (Small, Default, Large) scales the whole app and it always fits the window, so the bottom bar with HELP and BUG stays on screen (build 16ln-a11yfit). <!-- 16lr-menuzoom -->At every UI Size a dropdown opens right at its button: under it, or above it for Wire's I/O Tools menu (build 16lr-menuzoom; at Small or Large the menus opened away from it). <!-- 16lp-wirecards -->Accessibility's **Hand-made Wire cards** (Ask each time, Wire only, Wire and the I/O Patch) sets what the + on a Wire Advanced heading makes (7, Custom tiles; build 16lp-wirecards); Reset puts it back to Ask each time. The tab also has **Reduce Motion** (the slow pulse of the layer strip becomes a steady outline, 4.5.1; your computer's own reduced-motion setting stops nearly all of the app's animations), **High Contrast** (it changes nothing on the screen yet) and **Custom Content Type Colors**: other colours for LOGO, GFX A, GFX B, PBP A, PBP B and IMAG, one at a time (its ↺ puts it back) or all six with **Deuteranopia**, **Protanopia** or **Tritanopia**, sets that are easier to tell apart with that colour vision. They are kept on this computer, not in the show; a colour you give one of them in the show (4.7) wins. On the Keyboard tab choose a Mac or PC keyboard; hover or click a shortcut to light its keys (<!-- 16lr-kbvcal -->the Calendar rows too: Page Up / Page Down light Fn with ▲ ▼, and Alt / Option + ↓ lights F4 as well; build 16lr-kbvcal). The line under the keyboard names the shortcut on ONE line (a long description is cut with …; the row shows all of it), so the list never moves under the pointer (<!-- 16lc-fixes -->build 16lc-fixes). |
| **Bug** | Downloads the show file and opens an email to AV Educate with a short form and your build stamp. Remove the attachment if you would rather not share the show. |

The status bar is on every page: Video Presets Simple and Advanced, Wire and I/O Patch all end just above it, the way they start just below the top bar. Help opens over whichever page you are on and Escape closes Help only, the page underneath stays open. The numbers follow the show while you work on any page.

### 3.5 The look, and what the colours mean

<!-- 16lz-noglow -->(Build 16lz-noglow.) The app is dark grey and quiet, so your content is the brightest thing on the screen. **Nothing on a button, a card, a word or an outline glows.** A colour is a small flat mark, and it always means the same thing:

| Colour | Where you see it, and what it means |
|---|---|
| **Grey** | Everything you can press. Point at it and its edge or its words turn lighter: light blue on most controls, grey on the empty canvas, the Welcome window and Quick Show Setup; reach it with the keyboard and it has a grey outline. |
| **White** | The words you read, and where you are: the open page, the open tab and the chosen side of a switch read white, the others grey. |
| **Cyan** | The show and its layers: Show, History & Presets, Project, the LAYER columns, Layer Properties. On the canvas it marks the destination you picked: a clear cyan line, a square on each corner, and the arrows that move it. |
| **Orange** | Destinations: their count, their cards and lists, Destination Properties and the blend window. |
| **Amber** | AUX / DSM: their count, their columns, their cards and AUX Properties. Multiviewers wear a brighter yellow. |
| **Blue** | Sources, in the lists of Wire and the I/O Patch. |
| **Green** | Presets, adding and exporting: Add, Export, Destination Combinations, and an AUX that is switched on. |
| **Purple** | The canvas and its size. |
| **Pink** | The number of outputs. |
| **Red** | Removing something, and what needs your attention. |

A source, a layer and a cable wear colours of their own; those are yours to choose (4.7 and 6).

What still has a soft edge, on purpose: the thin strip in front of a heading, the small dots of the bottom bar, the icon and the title of the page you are on, and in Wire a tile you picked and the cable point under the mouse.

**The empty canvas** is one grey card with the launch mark, *No Preset Yet*, **Click here to start** (opens Quick Show Setup, 3.3) and *or open an example show*. Point at it and its edge turns a lighter grey, as on the Welcome window. You see it when a show has no destinations or no presets, for example after a file that could not be opened (10).

---

## 4. Video Presets, Simple

Simple is where you build looks. One **preset tile** per look, stacked down the page. Each tile draws your destinations to scale, the layers on them, and the DSM / AUX outputs underneath. The **Destination Combinations** table at the bottom is the same show as a spreadsheet: type in either place, the other follows.

**The whole preset in view** <!-- 16lh-fit -->(build 16lh-fit, Omar 2026-10-08: "i always want to ideally see the full preset in view"). A tile is sized so its header, its canvas and its AUX band (with the AUX buttons under it) are all on screen at once, without scrolling, whatever the size of the window and wherever the Destination Combinations panel is: open, collapsed, or its grip dragged up or down (only a page too short for even a small canvas, the panel dragged almost to the top, still scrolls). The canvas fills the width when that fits. When the window is too short for that, the canvas shrinks to fit the height and sits in the middle of the tile, with equal space left and right; the tile itself stays as wide as the page, so its header does not change. With several presets every tile is that size and the page scrolls from one to the next. A show with no AUX gives the canvas that room. The fit is redone by itself when the window or the panel changes size, and the preset you scrolled to stays at the top. Dragging a destination, a layer or a corner handle works the same at any size. The Advanced page has its own fit and is not changed by this.

### 4.0 Preset 1 is the master preset

**P01 ("Global Preset") is the master that every preset created after it follows.** When you press **+ Preset**, the new preset starts as a full copy of P01 as it is at that moment: the backgrounds, the layers with their sizes and masks, the AOIs, which AUX / DSM outputs are on and what they show, and the **positions of the destinations, including any blend (overlap) or free position you set up on P01**. So if P01 has LEFT and CENTER blended, every preset you add afterwards starts with that same blend.

After that, each preset is its own: change a blend, a layer or an AUX on P03 and only P03 changes. Changing P01 later does NOT reach back into presets that already exist, except for a destination's background, rotation and name (below); everything else only affects presets you create from then on.

Set up P01 first (destinations in the right order, blends, the background every look shares), then add the other presets.

Two things follow the first preset in a different way:
- A destination's **background** (colour, picture, clip or source, 4.7) and **rotation** (4.4) changed on P01 are the show-wide ones: every preset that has none of its own shows them at once, the presets that already exist too. Changed on any other preset they belong to that preset only. (A clip, a source or a BG name P01 had when you pressed **+ Preset** came along with the copy: it is the new preset's own.) A destination's **name** is one for the whole show: changed on any preset, it changes in every preset (4.4).
- The **Modifiers** switches (AOI Overlays, Blend Zones, Dead Space, Free Position, LED; 4.2) are not part of any preset and are not saved in the show: they switch what you SEE and whether destinations can be dragged, on every preset at once, and each one stays the way you left it on this computer: closing the app, New Show and opening a show keep it. AOI Overlays also switches whether a destination's AOI acts at all (off means off, 4.2).

### 4.1 The preset tile header

| Control | What it does |
|---|---|
| Drag handle (six dots) | Drag the tile up or down to re-order presets. A line shows where it will land; it lands on that line. |
| **Code** (P01) | Up to 4 characters. Used in the table, the exports and show calling. |
| **Name**, **Notes** | Free text. Quotes and symbols are fine. |
| **Layer strip** (BG, L1, L2 …) | The background and the layers of the destination you picked in this preset; picks a covered destination or a covered layer (4.5.1). |
| **MODIFIERS ▾** | The tile's modifiers menu (4.2). |
| **Paste** | Greyed until you copy a preset. Overwrites this preset's content and keeps this preset's own code, name and notes. <!-- 16ma-sealed -->A source you renamed after the copy comes in with its new name (build 16ma-sealed). No question is asked; Undo brings the old content back. |
| **Copy** | Copies this preset. The button flashes "COPIED". |
| **Reset** | Opens the **Reset** window (below): puts this preset back to the way Quick Setup made it, as far back as you choose. Nothing changes until you press Reset in that window. |
| Chevron | Minimise / expand the tile. Double-clicking the empty part of the header does the same. |
| Bin | Removes the preset at once. Undo brings it back. <!-- 16ln-presetbin -->A double-click removes only that preset: the second click does nothing, though the next preset has moved up under the pointer (build 16ln-presetbin). |

Code, Name and Notes: Enter or a click away confirms, Escape cancels, and each edit is one Undo step.

**When the tile runs out of room (round 16kt, owner rule 2026-09-22).** The header never wraps to a second row and
never lets anything be cut off. As the tile gets narrower it gives things up one at a time, in this order, and only as
far as it has to:

1. **MODIFIERS** drops its word and keeps the gear icon — the same thing Paste, Copy and Reset already do. Its tooltip
   and its menu are unchanged; hover it to read what it is.
2. **Notes** and the preset **Name** each go to half their width. On the Advanced page the Notes box is a stretchy one to begin with — the app has always let it narrow from 180 px to 90 px to keep the tile together — so there it can already be part-way to half before this step.
3. **Notes** disappears. Nothing is lost: the note is still in the show, it still prints in the Look Book, and the box
   comes straight back when there is room again.
4. The preset **Name** disappears. The name is still in the show and the exports; the table shows only the code (P01).

**Never given up: the preset number (P01) and the layer strip.** They keep their size at every window size. If the
strip still has more boxes than fit after all four steps it scrolls sideways inside itself, the way it always has
(4.5.1). Paste, Copy, Reset, the chevron and the bin keep working the whole way down.

It follows the TILE, not the window: the Advanced tile is narrower than the Simple one at the same window size, so it
reaches each step sooner. Zooming the Advanced page magnifies the tile and never changes which boxes are on screen.


**The Reset window** ("Reset P02 WELCOME?"). Four tick boxes, all ticked when it opens:

| Tick box | What it takes back, in THIS preset only |
|---|---|
| **Reset All** | Everything below. Un-tick any line under it and Reset All un-ticks too; tick the last one again and Reset All comes back. A click on Reset All ticks or un-ticks all three. |
| **Reset Destinations** | The destinations go back to the clean left-to-right strip. This preset's own blends, free placement, rotation, AOI, hidden destinations (they show again), destination names, Remove Labels and EDID notes are cleared. A destination's size stays, and so does a rotation or name given on P01: those belong to the whole show. |
| **Reset Layers** | Every layer is removed with its size, position, mask, border / shadow / effects and clip settings (In / Out, speed, level, look, fades). This preset's own backgrounds (BG colour, BG picture, BG name) are cleared, so the show-wide background shows again. |
| **Reset AUX** | Every AUX / DSM output is switched on, with no content, no colour and no name or type of its own in this preset. |

- **Reset** (or Enter) does it as ONE Undo step, whatever is ticked. **Cancel**, Escape or a click outside the window changes nothing. Tab moves between the boxes and buttons (it stays inside the window), Space ticks, and Enter while Cancel is highlighted cancels. While the window is open the page behind it does not hear the keyboard (chapter 12). A double-click on the amber Reset just opens the window: the second click of the double-click is not taken as an answer.
- With nothing ticked, or when what is ticked is already the way Quick Setup made it, Reset is greyed and the window says why. No Undo step is recorded. <!-- 16ls-delsize -->The window keeps one size whatever you tick: the room for that line is kept (build 16ls-delsize, Omar: "yes i want it steady").
- Only this preset changes. P01 is the master that NEW presets copy; resetting P01 does not reach into the presets that already exist.
- **On P01 the window reads differently**, because P01 gives some things to the whole show (4.0): a rotation, a name or a background (colour, picture, BG name) given to a destination on P01 is the one every preset follows. Reset on P01 leaves those alone, the sentences under Reset All, Reset Destinations and Reset Layers say so, and the "Nothing to reset" note tells you where to change them: Destination Properties. In a show saved by an older build, P01 also keeps its AUX / DSM type list, which I/O Patch reads for the whole show.
- Never touched: the preset's code, name and notes, and everything that belongs to the whole show: a destination's size, the name / colour / rotation you gave a destination on P01, an AUX output's own name and size, the library, Wire and I/O Patch entries. On P01 the background NAMES also stay: they are the show's background names, which every preset without its own background reads.
- The same button on the Advanced page's tile opens the same window. **Reset Preset Layout** in Destination Properties (4.4) is still the quick "clean strip only" reset.

### 4.2 The MODIFIERS ▾ menu

Five switches for the whole page (a tick shows what is on) and one action for this tile. A switch is not a setting of one preset: it shows on every preset, it is not saved in the show, and it stays the way you left it on this computer: closing and opening the app again, New Show, opening a show file, an example or a restored draft all keep it (build 16lh-mods; before, every switch started off when the app opened). In the desktop app every open show window follows a switch you flip in another one. Modifiers has nothing to do with the Simple / Advanced switch of the page. <!-- 16lu-modmenu -->The menu hangs under its button and is always as wide as its words, at every UI Size, also where the button is the gear alone (build 16lu-modmenu).

- **AOI Overlays**: the Area of Interest tools on a picked destination, and whether an AOI acts at all. Off means off (build 16mg): with it off every layer uses the whole destination, on the canvas and in the Look Book, and the AOI's box, markers and lines do not print; the Look Book window greys its AOI tick and says how many AOIs the show has that are not in effect. With it on, a layer's numbers (the chip, the Layer panel, the Look Book's layer lines) are counted inside the AOI, and an AOI never reaches past its destination: a size change trims it, and an older show is trimmed as it opens.
- **Blend Zones**: lets you drag a destination sideways over its neighbour and shows the orange hatch with the overlap in pixels and percent, and the Blend Group's total size (e.g. 3240 × 1080) on a see-through dark chip at the group's bottom-right corner, drawn above the BG and every layer so it stays readable <!-- 16li-blendui -->(build 16li-blendui). <!-- 16li-fix -->The chip sits at the bottom-right corner of the whole group: in a top / bottom blend that is the bottom destination's corner, and the px number and the % sit at the right end of the zone (build 16li-fix).
- **Dead Space**: shows the blue arrow and the gap between destinations in pixels and feet.
- **Free Position**: lets you drag destinations anywhere, both axes, with red snap guides (hold Shift for no snap).
- **LED**: with it on, a click on a destination opens the LED window beside it (4.2a). The switch arms the click; the LED picture itself stays with the show, switch on or off. <!-- 16mf-led -->
- **Fit Canvas**: slides this preset so its top-left destination sits at 0,0 and trims the canvas. If nothing needs trimming it tells you so.

### 4.2a The LED window <!-- 16mf-led -->

Switch **LED** on in MODIFIERS ▾ and click a destination: the LED window opens beside it, in the blend window's style. From the top:

- **Destination**: the destination you clicked, as a menu like the program's name menus. **Custom…** (first) puts a name box in its place: type the new name and press Enter, and the destination is renamed everywhere (a name another output has is refused with "Name in use"; Esc puts the old words back). The other rows are the show's destinations: pick one and the window shows that one, picked on the canvas too.
- **Destination Resolution**: the destination's size, H × V in one row. A change here is the same change as in Destination Properties: the same range (67 to 7680 px), the same "Destinations can't overlap" / "Create Blend Zone?" rules, in every preset.
- **Pixel H × V**: the pixels of one tile, across and down (192 × 192).
- **Columns** and **Rows**: how many tiles across and down, each on its own row.
- **Total Resolution**: greyed, worked out by the program as you type (pixels × columns, pixels × rows). The line under it says what it means: green **✓ 1920 × 1080 · the destination's EDID** when it adds up to the destination; red **AOI · 1920 × 960 lit inside 1920 × 1080 · 120 px short down** when it does not. The preview at the top shows the same: the destination's frame, the lit tiles inside it, and the AOI's red edge and shade when they do not fill it.
- **Apply** (or Enter in any box): one Undo step. The tile map is saved with the destination, in the show file, for every preset; the destination's box is the LED picture from then on, in Simple, in Advanced, in the preset thumbnails and in the Look Book's canvas pictures, with its line reading the resolution first, then the tiles: `1920x1080 · 10 × 5 tiles at 192 × 216 each`. The Look Book's Destinations page prints the same after the resolution. A tile map needs all four numbers; leave all four empty and Apply to take the picture off.

Esc, the ✕ or a click outside close the window; Undo and leaving for the Advanced page (or back) close it too. A destination that has a tile map shows it with LED off as well; a member of one combined screen shows the combined picture instead.

### 4.3 Destinations on the canvas

**Pick.** Click a destination: a cyan line round it (red while AOI Overlays is on), corner handles, and the move arrows ◀ ▶ on its edges. Click it again to let go. A click on its table row picks the same destination, with its handles and its move arrows. <!-- 16lq-rowpick -->Anywhere on the row: its name, notes, BG and layer cells pick it too while they do their own job (build 16lq-rowpick; before, only the narrow column after Notes did).

**Re-order.** Press ◀ or ▶ to swap the destination with its neighbour. The order is the same in every preset. A blended group (two or more destinations that overlap) moves as one block, so its arrows sit on the OUTER edges of the group: ◀ on the far left of the left-most member and ▶ on the far right of the right-most member, whichever member you picked. No arrow is drawn over the blend zone. A greyed arrow means there is nothing on that side, or the swap would put a destination on top of another one in some preset. After a move the destination stays picked and its arrows are there again, so you can keep pressing. Dragging the ⇅ handle of a table row also re-orders, but puts every preset back to a clean strip.

**Resize.** Drag a corner handle. Neighbours slide along, layers are kept inside, and destinations that blend grow together by the same amount. With the destination picked, the arrow keys resize it by 1 px (Shift = 10 px). Both change the real output resolution for the whole show. Exact numbers go in Destination Properties.

<!-- 16md-blendpct -->**What a new size moves (build 16md-blendpct).** It is the same wherever you change a size: a corner, the arrow keys, Destination Properties, the blend window, the I/O Patch or Wire, **Set for all** in the Destinations title, or Edit Show Info, and it holds in every preset. For each destination the first of these that fits counts:
- **It blends: the blend keeps its percentage**, counted as the % chip counts it, on the narrower of the two. Two 1920 that blend by 10 % (192 px) and both become 2400 blend by 240 px; if only one becomes wider it stays 192 px. Two that touch go on touching.
- **It stands in line with a neighbour** (tops, middles or bottoms, left edges, centres or right edges): it stays in line. Two screens centred beside a big one stay centred, screens standing on one floor line stay on it, a floor or a banner keeps its edge, and a whole row moves down together when a screen above it gets higher.
- **There is a gap:** the gap to the nearest one keeps its width.
- **Otherwise** it stays where you put it.

Nobody is pushed into a destination it was clear of, and the left and the top edge of the whole layout stay. Destinations in one single row stay centred on one line. A small screen standing in front of a bigger one keeps its place on it, like a layer. A destination you removed from a preset keeps its place there; once others stand on that place (after **Fit Canvas**, for example) it no longer counts. The order does not matter: the four screens of a blended wall made 4K one after another end as if you had done them at once, with their blends, their one combined screen and its layers in place, also when you save in between and go on the next day. A size mistyped and then corrected, or set back, leaves everything where it was. A preset you copied before a size change and paste after it gets the places for the new sizes. A destination you add in Edit Show Info stands at the right end, as with + Destination; taking destinations away lays the rest in a clean strip.

**Double-click** opens Destination Properties (4.4). **Cmd / Ctrl + D** (or **Copy** in Destination Properties) duplicates the picked destination: the copy stands right after it, and every preset goes back to a clean strip, so the blends and hand-placed positions of the other destinations go too. One Undo takes it all back. Delete / Backspace never removes a destination.

**A destination fully covered by a full-screen layer cannot be clicked on the canvas** (the click picks the layer). Click that layer, then press **BG** in the layer strip of the preset header (4.5.1): the destination itself is picked, with its move arrows and handles, and its layers go see-through until you are done. Its table row and the chevron in the table's Name cell still work too.

**A destination hidden in one preset** shows as a dashed ghost with an eye button. Press it to bring the destination back in that preset.

**Blend (Blend Zones on)**
1. Drag one destination over the next. The hatch appears with the overlap.
2. Click the PX number on the hatch and type the exact overlap. It sits in the middle of the zone; when a BG name or a layer is drawn there, it moves down to sit right above the % chip so neither is covered, and back to the middle when they move away (the same in the Look Book's canvas pictures, which print no % chip). The PX box and the % chip are always the same width and drawn on top. <!-- 16lm-pxcap -->The most a blend can be is the narrower destination's width less 1 px (its height less 1 px top / bottom): a bigger number, typed here or in the blend window, is set to that and a note says so (build 16lm-pxcap).
3. Read the chip's colour: green at 15 to 25 %, amber below, red above; hover it for the advice (widen or narrow the blend). <!-- 16lm-chipmark -->No tick or arrow since build 16lm-chipmark.
4. Double-click the hatch, or the % chip, for the blend window: Blend Amount (px), Blend Percent, **One combined screen**, the resolution of both destinations (<!-- 16md-blendpct -->a new one keeps the percentage, see Resize; build 16md-blendpct), and **Break Blend** (pulls them apart edge to edge).

**One combined screen** <!-- 16lg-blend -->(build 16lg-blend). A blend is one screen, the way a screen switcher's widescreen output is. The group's FIRST destination in the destination list (D1 before D2, wherever they sit on the canvas) is the **master**; the others are its slaves. The master's BG (colour, picture or clip, with its fit and crop) is one picture across the whole blended screen (the Blend Group's W × H, 3240 × 1080 for two 1920 × 1080 with 600 px), each destination showing its slice of it; it follows when you move the group or change the blend amount. The master's layers sit on top of every destination and of the hatch and go anywhere on the blended screen, across the blend zone too (a layer can sit in the middle, over the zone): drag, arrow keys, corner handles and the layer window's X / Y / W / H (X / Y measured from the blended screen's top-left corner, up to the whole blended size) all reach it. A new layer on the master starts in the middle of the whole blended screen <!-- 16lg-blend-fix -->(build 16lg-blend-fix), from the table, the layer window or a drop in Advanced. A layer over the zone, or the master's BG name (it is drawn in the middle of the blended screen, over a two-destination zone), moves the PX box down, right above the % chip; both stay on top, so a double-click on the % always opens the blend window. The slaves stay separate outputs (I/O Patch, Wire, their own resolution and name), but their own BG and layers are hidden and kept: their row in the table reads **Blended with** the master, greyed. A blend you make in this version starts as one combined screen. A show from an earlier version opens exactly as it was saved (every destination its own BG and layers); turn **One combined screen** on in the blend window to combine it (one Undo step). Off gives every destination its own BG and layers back and puts the master's layers back inside the master; on again brings them back where they were. Break Blend (or a blend of 0 px or 0 %, or an X / Y typed in Destination Properties that takes one clear of the other) does the same as off. Blended destinations cannot be dragged apart: dragging one moves the whole group. Destinations stacked at the same place (one fully on top of another) are not a blend and stay as they are. While the group is one combined screen its destinations cannot be rotated <!-- 16lg-blend-fix2 -->(build 16lg-blend-fix2): in Destination Properties (Simple or Advanced) the Rotation box is greyed with its Paste and Reset (Copy still copies) and its tooltip says why; switch **One combined screen** off, or break the blend, to rotate one: it is free again at once. On the first preset a rotation is for the whole show, so it is refused there too while another preset without a rotation of its own has that destination in a combined screen (the tooltip names that preset). A group with a rotated destination (rotated while switched off, or blended while one was already rotated) shows as separate screens (the master's layers go back inside the master, their places kept); rotate it back and it is one combined screen again, the layers where they were (a group switched off stays off). Dragging another destination across a combined screen changes nothing until you let go: dropped back where it began (or Cancel on Create Blend Zone?), the combined screen is exactly as it was. The setting is saved per preset with the show, + Preset and Paste copy it, Undo / Redo step through it.

**Free Position.** Drag anywhere. If the drop makes a new overlap the app asks "Create Blend Zone?": *Add to blend* keeps it, *Cancel* puts the destination back. After a drop the layout slides back to 0,0 by itself.

**No accidental overlaps.** A destination never lands on top of another one by accident, in Simple or in Advanced. While **Blend Zones** and **Free Position** are both off (the way the app first opens, until you switch one on) an overlap is simply not on offer: the change is refused, everything stays exactly as it was, no Undo step is used, and one message, "Destinations can't overlap", names the pair and the presets and tells you to turn on Blend Zones in Modifiers if you want a blend. With Free Position on, or Blend Zones on, the app asks instead, as described next. A typed X / Y, Width / Height or Rotation in Destination Properties, a pasted or reset size / position / rotation, a corner-handle resize, a Dead Space value, a resolution picked in I/O Patch, or the eye button that brings a hidden destination back: when the result would cover a neighbour (fully or partly, in ANY preset, the message names the presets) the app asks the same "Create Blend Zone?". *Add to blend* keeps the change as its one Undo step. *Cancel* puts everything back the way it was before the action and leaves no Undo step. The blend controls themselves (the Blend Zones sideways drag, the PX and % boxes, the blend window) never ask: there the overlap is what you asked for. Opening a show never moves anything, so old shows keep their blends.

**Dead Space.** Type the gap in PX or in FT on the blue arrow; the right-hand destination moves. When the gap is too narrow on screen for the two numbers side by side, FT sits under PX; with room they share one line. A ⚠ marks a gap over 500 px. Feet follow the **Pixel ⇔ Feet Conversion** setting at the foot of Help › Quick Reference, not the LED pitch. It starts at 16 PPI (1 foot = 192 px, the most common LED tile); a PPI you typed there before is kept and Help shows the value in force; **↺ Reset All** (Help › Accessibility) goes back to 16.

**Area of Interest (AOI Overlays on)**
1. Pick a destination and press **A** (top right of the box). The red box is the AOI.
2. Drag it, drag its corners, or type X / Y / W / H under it. Each is one Undo step.
3. Hover the button group for **OFF**, **P** (paste), **C** (copy) and **↺** (back to the full destination).

While an AOI is on, the destination's own corner handles are hidden.

An AOI acts only while AOI Overlays is on (build 16mg, Omar: "off means off"): switch it off and every layer uses the whole destination again, on the canvas and in the Look Book, and the AOI prints nothing; the AOI itself stays in the show for the next time. With it on, a layer's numbers are counted inside the AOI, and an AOI never reaches past its destination: a smaller destination trims it, and an older show is trimmed as it opens.

### 4.3.1 Backdrops (build 16kx)

A **backdrop** is a destination Type for a physical scenic piece that sits in the row between the screens (LED 1 | BACKDROP | LED 2) and takes **no video**. It is drawn to scale in its place on every preset, so the book reads like the stage. **It exists only in the Video Presets** (build 16kx-r3): the canvas and every preset, its Destination Properties, Quick Setup / Edit Show Info and the Look Book's preset pages. It is in no I/O Patch, Wire or I/O Excel list and in no destination, port or output count, and it has **no destination number**: the destinations are numbered without it everywhere (LEFT LED | BACKDROP | RIGHT LED reads D1, D2). A new or unnamed destination is named after its number, or the next free number when a destination (or a backdrop, AUX / DSM, I/O-only destination or multiviewer) already has that name, so a default name is never one the show already has: DESTINATION 01 | BACKDROP | DESTINATION 03 plus a new screen gives DESTINATION 04, from + Destination, + Add destination and Edit Show Info alike (build 16ky-r4fix).

**Making one.** Two places: Quick Setup / Edit Show Info (the **Backdrop** switch beside a destination's resolution, 3.3) and the **Type** menu of a screen's row on I/O Patch **Advanced page 1** (**Backdrop**, last, after Stream, 8.2 and 8.5; build 16ky-r3: a Simple card has no Type since build 16ky-r2). Destination Properties shows and edits its size and picture but does not switch the Type. The Type menu always asks first (build 16kx-r3, also with nothing to remove) and says plainly what happens: "CENTER LED" becomes a backdrop: a set piece shown only in the Video Presets. It is renamed BACKDROP and sized in feet (10' × 5' 6"). It leaves the I/O Patch and Wire, with what fed it there (its cables, a converter that fed only it, its switcher output). Its 3 layers and 5 backgrounds in 5 presets will be removed (only when it carries something). Undo brings it back. **Make it a backdrop** removes all of it from every preset as ONE Undo step; Cancel changes nothing. To make it a screen again use Quick Setup / Edit Show Info (it is not in the I/O Patch any more): it comes back with its old Type and connector, no content, and the resolution it had before it became a backdrop (build 16kx-r3; a backdrop made as one in Quick Setup, which never had a resolution, takes its size at the current px per foot).

**Never the only screen (build 16kz-answers).** A show needs at least one screen. When a destination is the only screen left (every other destination is a backdrop, or there is none), **Backdrop** is greyed in its Type menu (Advanced page 1) with the reason **A show needs at least one screen** and cannot be picked; its Quick Setup / Edit Show Info switch is greyed and a press says the same; Build My Show / Update Show never make a show with no screen. **Nor is it deleted (build 16kz-refresh):** whether you come from the Destination Combinations table's ✕, Destination Properties' Remove Globally, its I/O Patch card's trash or Remove in the Destinations title, the delete window greys **Delete** while Video Presets is ticked and says why: it is the only screen left, so it cannot leave Video Presets. Taking it off the I/O Patch or Wire alone still works. Edit Show Info / Quick Setup taking the count down until only backdrops are left says **A show needs at least one screen** and keeps the rows. Add another screen, or turn a backdrop back into a screen, first. Undo and Redo never bring back a show with no screen either (10.3).

**Its name.** A destination that becomes a backdrop is named **BACKDROP**; a second one **BACKDROP 2**, then **BACKDROP 3** …, never a name the show already uses for a destination, an AUX / DSM, an I/O-only destination, a multiviewer or a preset's own name for a destination (this holds in Quick Setup and Edit Show Info too); a destination already called Backdrop, in any capitals, reads BACKDROP. A name a preset gave it (typed on that preset's table row) goes, so it reads BACKDROP everywhere. The rename is part of the same Undo step. Made a screen again it keeps the name; rename it in the table. ⌘D (or Duplicate) on a backdrop names the copy with the next free name, BACKDROP 2, BACKDROP 3 …, never "BACKDROP Copy" (build 16kx-r3).

**Its size is in feet and inches.** Length × Height reads like **12' 6" × 8'** (the inches are left off when they are zero). Type it in Quick Setup's row or in Destination Properties as 12' 6", 12'6", 12' 6, 12 6, 12'-6", 12-6, 12', 12, 12.5 (decimal feet), 150" (inches), 6 1/2", with ft / in spelled out, or with a phone's curly marks; it is kept to the nearest inch (half an inch rounds up), from 3" to 500'. Anything else puts the box back to its last good size, and so do 12 inches or more after the feet (12' 13"), a minus sign (12 -3) and a size under 3" or over 500': they are refused, not changed to fit. A screen that becomes a backdrop starts at its pixels in feet rounded to the nearest half foot (1920×1080 at 16 PPI = 10' × 5' 6"). The size is stored in inches, so it stays exact: the backdrop is drawn at its size × the px per foot of Help › Quick Reference › Pixel ↔ Feet Conversion (16 PPI = 192 px per foot), so changing the PPI redraws it wider or narrower (the destinations after it move along) while its size never changes, and a PPI change is not an Undo step. The canvas box and its tooltip, the table, the Advanced list, the bottom bar, the Look Book and the Excel all say it as BACKDROP · 12' 6" × 8'. A show saved by an earlier 16kx test build (decimal feet) opens with its size to the nearest inch.

**One picture.** **+ Image** (Quick Setup's row or Destination Properties) opens the file picker; the picture fills the backdrop's box in every preset, on the Simple and the Advanced canvas, in the Look Book and on the **Display** output (<!-- 16lc-fixes -->build 16lc-fixes; before, Display showed the backdrop black with only its name and size). It travels inside the show file: a large photo is scaled down to 1600 px on its longest side and kept as a JPEG. **Replace** picks another one; **×** removes it. Each is one Undo step. With no picture the backdrop is a plain shaded box labelled BACKDROP.

**No other option.** A backdrop has no layers, no BG / colour, no connector, no resolution, no rotation, no AOI and no notes on layers. Its row in the Destination Combinations table reads BACKDROP, greyed, with nothing to pick; the layer strip stays grey when it is picked; a double-click opens its size, never the layer panel; a source dropped on it in Advanced is not taken. It never blends: a drag or a change that would put it on a destination, or a destination on it, is put back with the message "A backdrop can't overlap". It can still be picked, moved with ◀ ▶, dragged in Free Position, hidden in a preset, duplicated and deleted like any destination.

**Removed from the I/O Patch and Wire, so it never counts as a port.** In the same Undo step as the conversion: its Wire Advanced tiles and every cable to or from them are deleted on every page; on the show's own switcher (the tile Wire Advanced built from Simple, and its copies on other pages; a row of it that reaches a destination through converters, or feeds its backup input, is still that destination's row) and on a tile made from an I/O Patch page, the output row that fed it is removed (the rows under it move up and the tile's IN / OUT count drops by one, 11 IN · 4 OUT), as Rebuild from Simple would do; a router or switcher you added yourself from I/O Tools keeps its size, its name and its port numbers: the port that fed the backdrop is left empty, and every other destination stays on the port it is patched to; a patch tile's row named after it goes; its own rows copied from the show on the I/O Patch Advanced pages go (page 1 and pages copied from it; another destination, AUX or I/O destination with the same name keeps its row). The show file holds nothing of it in Wire either (the open page's saved copy follows). A converter (or any in-line device) whose every cable out went to the backdrop goes too, with all its cables, and the output that fed it is freed exactly as a direct feed is: the show's switcher loses the row, a router or switcher you added keeps its size and the port reads "—"; a chain of converters goes the same way. A device that also feeds something else stays, and only its cable to the backdrop goes (build 16kx-r3). Neither Advanced asks "Simple changed since Page 1 was built" because of it. The I/O Patch (Simple), the I/O Excel, the Look Book's I/O page and Remove Destination leave it out, and a backdrop has no destination number: the others are numbered without it (LEFT LED D1, RIGHT LED D2; build 16kx-r3, "no number count drops by one"), so a destination has one number everywhere: the I/O Patch, the I/O Excel, Remove Destination, the Look Book's breakdown (the backdrop's column reads Backdrop), layer strip and I/O page, the Advanced page's list and crumbs (BD for the backdrop) and Quick Setup's rows. The bottom bar's DESTINATIONS, the Look Book's cover and breakdown header and the Advanced header count the screens only. One Undo brings the tiles, cables, the switcher row and the page rows back exactly. Made a screen again it is a **new** destination there: it is listed in the I/O Patch Simple at once, and the next time you open Advanced (Wire's Advanced tab, the I/O Patch's Advanced view) it asks the usual "Simple changed since Page 1 was built": Rebuild from Simple, or Keep my page and drag its tile in yourself. <!-- 16kx-r2fix -->

**Left out of the Canvas size.** The Canvas size (top bar, the Canvas pill, the Excel "Canvas:" line, the Look Book's Canvas Visual, the Pre-Export Check) leaves a backdrop's width out, because that number is what the processor feeds; the Outputs count leaves it out too. The cue-sheet Excel keeps its column in its place, greyed, reading BACKDROP in every preset row, with its size in the resolution row; the Look Book's Show Combinations does the same. <!-- 16kx-backdrop --><!-- 16kx-r2 -->

### 4.4 Destination Properties

Double-click a destination, or press the chevron in the table's Name cell.

- **Name** <!-- 16lc-vpfinish -->(build 16lc-vpfinish): the destination's one name. Type a new one and press **Apply** (or Enter): it is renamed in every preset and on every page (the table, the cards on the I/O Patch, Wire and Video Presets › Advanced, the Look Book and the Excel), in the same Undo step as the rest of the Apply. A name another output has is refused with Name in use; an emptied box changes nothing.
- **Destination · all presets**: Width and Height (67 to 7680 px each; <!-- 16ln-anysize -->the height went from 4320 to 7680 in build 16ln-anysize, and above DCI 4K the red pill asks the engineer) with the aspect read-out. Small tools on the right: copy, paste, reset (back to what it was when the window opened). <!-- 16lm-whcheck -->A number outside that range is not taken: Apply (or Enter) says the range, puts the size back in the box and keeps the window open with the cursor in it; nothing is applied (build 16lm-whcheck; before, the number was dropped without a word).
- **Layers · this preset**: L1 to L4 buttons open that layer's panel. **↺ Reset** puts every layer on this destination back to its default place.
- **Preset override · this preset**: **BG/Color**, **X / Y Position**, **Rotation** (any angle; a 90° turn re-arranges a clean strip by itself, but asks first whether to keep your layout or re-arrange when a preset it changes has hand-placed or blended destinations; greyed while the destination is part of one combined screen, see One combined screen), **EDID Note**. Position and Rotation have the same copy / paste / reset tools as the size (BG/Color and EDID Note have none); paste acts at once.
- **Apply** (or Enter) writes the fields as one Undo step and closes the window. **Copy** duplicates the destination. **Cancel**, ✕, Escape or a click outside close without applying typed numbers (from inside a box Escape first puts the old number back and leaves the box; the next Escape closes the window).
- **Never on top of a neighbour by accident**: Apply, paste and reset check the result. If it would overlap another destination the whole Apply is refused with "Destinations can't overlap" while Blend Zones and Free Position are off; with either of them on you get "Create Blend Zone?" (4.3) and Cancel takes the whole Apply back.
- **Reset Preset Layout**: clean strip for this preset.
- **Show Labels / Remove Labels**: name and resolution on or off for this destination in this preset.
- **Remove from Preset**: hides the destination in this preset only (the ghost brings it back).
- **Remove Globally, All Presets**: <!-- 16lo-delwin -->asks in the grey delete window of every trash (build 16lo-delwin; a backdrop's too) with Video Presets ticked: **Delete** takes the destination off the canvas and every preset, and the I/O Patch keeps it as an I/O-only destination with its card and Wire tiles (<!-- 16ls-vponly -->build 16ls-vponly); tick **Everywhere** to remove it from the show (one Undo brings it back). Either way every preset goes back to a clean strip, so the blends and hand-placed positions of the destinations that stay go too; the same Undo brings them back. A backdrop lives in Video Presets alone, so Delete removes it from the show. Untick Video Presets to take it off just the I/O Patch and / or Wire (8.2 › Trash). **Cancel** or Escape changes nothing. The only screen left cannot leave Video Presets: the window says why (4.3.1, build 16kz-refresh).

The Name box here and the table's Name column (4.8) both rename the destination everywhere (build 16lc-vpfinish).

**A backdrop's Destination Properties** (4.3.1) holds only what a backdrop has: **Length** and **Height** in feet and inches (what you type reads back as it was understood, 12' 6"; Apply or Enter writes them as one Undo step; the destinations after it move along), the pixels it is drawn at, its **Picture** (+ Image / Replace / ×, each one Undo step), **Remove from Preset** and **Remove Globally**. Its Type is changed in Quick Setup / Edit Show Info. <!-- 16kx-backdrop --><!-- 16kx-r2 -->

### 4.5 Layers

A layer is a coloured chip inside the destination. A new layer starts as a centred picture-in-picture at half the destination. <!-- 16lc-fixes -->Its tag (**Layer 1**, **Layer 2** …) sits in the chip's **upper-right** corner (build 16lc-fixes), so a full-screen layer's tag no longer hides under its destination's name, which keeps the upper-left; the tag sits the same way in the Look Book and on Display.

- **Click** = select (white corner handles; the table lights the same cell). **Click again** = Layer panel, Simple mode. **Double-click** = Layer panel, Advanced mode.
- **Drag** moves it; it snaps to the edges, the centre and other layers (Shift = no snap). A masked layer may hang over the edge by the masked amount.
- **Corner handles** resize; with the aspect lock on (default) the shape is kept.
- **Arrow keys** nudge 10 px, Shift 100 px. **Tab / Shift + Tab** steps through the layers of that destination <!-- 16lq-tabskip -->that have content, skipping its empty slots (build 16lq-tabskip). **Delete / Backspace** removes the layer from this preset.
- **↺** on the chip (shows on hover, in its upper-right corner over the end of the tag) puts size and position back to the default.

Drags, corner drags and nudges are each an Undo step that really goes back.

**The Layer panel.** The pill at the top switches **Simple / Advanced**. ✕, Escape or a click outside closes it; drag it by its title. Escape inside one of its number boxes puts the old number back (the layer goes back with it, no Undo step) and leaves the box; the panel stays open.

*Simple mode*
- **Custom name**: type a name and press Enter (or Apply). This makes a new library item with that name and <!-- 16mb-onecol -->a colour of its own (build 16mb-onecol; it was grey) and puts it on the layer, replacing what was there.
- **Content type**: LOGO, GFX A, GFX B, PBP A, PBP B, IMAG. One click assigns and closes.
- **Other library items**: your own items first, <!-- 16lc-vpvideo -->then the sources made with + Add source on the I/O Patch (build 16lc-vpvideo; they have no × or ✎ here: remove them on the I/O Patch; <!-- 16lw-cardcol -->since build 16lw-cardcol their dot, and every layer they are on, wears their card's colour: colour them on their card on the I/O Patch, 8; every other source's card wears the colour it has here, build 16mb-onecol), then the built-in list; a video or picture file's row shows its cover. Click a row to assign. (AUX Properties' Content Library lists the same.) **✎** changes that item's colour everywhere. **×** (your own items only) asks first <!-- 16lc-vpcards-fix2 -->(build 16lc-vpcards-fix2; before, it removed at once), in the window of the trash on a file's card (5.2). Beside a video or picture it is that trash's own question (**Remove video** / **Remove picture**, with where the file is used): **Remove** empties those layers, backgrounds and AUX, forgets their clip settings and deletes the app's stored copy of the file (the original on your drive is never touched), and one Undo brings all of it back. Beside a name you typed it is **Remove name**, with the layers that use it (and any background or AUX box that shows it, which keeps it): **Remove** takes it out of the library and empties those layers in every preset, one Undo step. **Cancel** (or Escape) changes nothing.
- **Size**: Width / Height in pixels, Enter or Apply. This mode does not follow the aspect lock. **Fill** makes it full destination. **↺ Reset** = default size and place.
- **Remove from this preset** and **Remove from ALL presets**. The second one asks first; one Undo brings the layer back in every preset.

*Advanced mode*
- **Show Labels / Shape Only**: name and resolution on or off for the whole destination in this preset, every layer on it included, not for this layer alone. It is the same switch as **Show Labels / Remove Labels** in Destination Properties (4.4).
- Seven sections, each with copy / paste / reset tools (paste works between layers): **Position** (X, Y), **Size** (Width, Height, the padlock keeps the shape), **Opacity** (0 to 256, or percent), **Mask** (Top / Bottom / Left / Right in pixels, up to 99 % a side), **Border** (on / off, colour, opacity, horizontal and vertical thickness), **Shadow** (on / off, colour, opacity, X and Y offset), **Effects** (Flip H, Flip V).
- With the padlock on, type a Width and the Height follows: 640 on a 16:9 layer gives 640 × 360.
- **Remove from this preset** and **Remove from ALL presets**, the same two keys as Simple mode. They are in the Advanced page's docked Properties panel too.

The smallest layer is 67 × 67 px, set in the Layer panel; a corner handle stops at 10 % of the destination (192 × 108 on a 1920 × 1080). A layer can never be bigger than its destination, except on the first destination of a combined screen (4.3): there a corner handle and the panel's Advanced mode take it up to the whole blended screen (Simple mode stops at the destination's own size).

### 4.5.1 The layer strip (BG, L1, L2 …)

*(round 16ks.)* In every preset header, between **Notes** and **MODIFIERS**, sits a small pill of square boxes: **BG**, then **L1**, **L2** … one box for every layer column of the table (four to start with; it grows as the table grows, up to 64). It looks like the page tabs on Wire. The same pill is on the Advanced tile.

**Why it is there.** One bar serves every destination of the preset, so it always shows the layers of the destination you picked, and only that one. It answers two problems at once: a destination that a full-screen layer covers could not be picked on the canvas at all, and a layer that sits under a full-screen layer could not be reached. The owner's case: the BG is good, L1 is full screen, L3 is another full-screen layer with an alpha channel, and only L1 has to change. Now it can.

| What you see | What it means |
|---|---|
| All boxes grey, nothing happens on a click | No destination of this preset is picked. Pick one (canvas, a layer chip, or its table row). |
| **Amber** box | Something is assigned: a background or colour for BG, content for that layer. Hover for the name ("L2: CAM 1", "BG: LOGO"). |
| Grey box | Empty ("L3: empty"). |
| **Slow pulse** | The box you are on: the picked layer, or BG after you picked the destination through BG. With Reduce Motion on it is a steady bright outline instead. |

**Clicks**
- **A filled layer box** picks that layer, exactly like a click on its chip: same handles, same panel. Click again = Layer panel (Simple) or let go (Advanced), double-click = Layer panel in Advanced mode, as on the chip.
- **BG** picks **the destination itself**: the cyan line, the move arrows ◀ ▶, the corner handles, Cmd / Ctrl + C, Cmd / Ctrl + D. Double-click BG = Destination Properties. This is how you pick a destination that a full-screen layer covers. While the see-through view is on, a double-click on the destination itself on the canvas (through the faded layers) opens Destination Properties too, and the view stays on while that window is open.
- **An empty layer box** opens the same content list the table cell of that layer opens, next to the box, so you can fill the layer from the strip. While that list is open the pulse sits on the box you clicked, also when another layer is still picked; it goes back when the list closes. (On the Advanced page it picks the empty layer in Properties › Layers, where a source is dropped or picked.)

**The see-through view (15 %).** After a click on a layer box, every layer **above** it on that destination is drawn at 15 % and lets clicks through, so you can see, drag, resize and mask the layer you picked even under a full-screen layer. You still see that the upper layers are there. After a click on BG, all layers of that destination go to 15 %. Higher layer numbers sit on top.
- It is only a **view in the editor**. It never changes a layer's Level / opacity, it is not saved in the show, it is not an Undo step, it never marks the show unsaved, and it is never in the Look Book, the Excel sheet, the Wire drawing or on the **Display** output (the output keeps showing the real look).
- It follows you while you stay on the same destination: pick a lower layer on the canvas and the view moves with it. Pick a higher one in the strip.
- It ends when you pick another destination, click empty canvas, let go of the selection, press Escape, or leave the page (Simple ↔ Advanced, Wire, I/O Patch). One click on the picked destination lets go of it, as always; the faded layers turn solid a little over a second later, because the app first waits to see whether that click was the start of a double-click. **Reset › Reset Layers** ends it as well: a layer you add afterwards comes up solid. A plain click on the canvas never starts it: nothing looks different until you use the strip.

**Many layers, little room.** The pill grows with the layers but never pushes MODIFIERS and never changes the header. When there is not enough room (many layers, or the narrower Advanced tile) it scrolls sideways inside itself: roll the mouse wheel over it, or swipe over it on a trackpad. The box you are on is brought into view. On the Simple page the wheel goes back to scrolling the preset list as soon as the pill is at its end. On the Advanced page the wheel over the pill never zooms the canvas.

**The header gives way before the strip does (round 16kt).** The strip is never pushed below the width it asks for while the header still has something left to give. (It is the stretchy part of the header, so above that width it does give room back.) When the tile is short of room the header drops things in the owner's order instead — the MODIFIERS word first, then Notes and the preset name to half, then Notes, then the preset name (4.1) — and hands what it frees to the strip. The preset number and the strip itself are never given up. On the Advanced tile, which is narrower than the Simple one at the same window size, the first steps are usually already taken: at the default 1440 x 900 window the strip gets the full width it asks for with four layers, by which point the MODIFIERS word has gone; with twelve layers it has gone as far as dropping Notes, and the preset name is still there at half its width. Only when all four steps are not enough does the pill scroll inside itself.

**Top layer tag.** The bottom-left label of every destination now names the layer you are looking at in front of the resolution: **L3 · 1920x1080**. It reads **BG · …** when only a background is assigned and shows the bare resolution on an empty destination. So you can tell the layer you SEE on top from the layer you have PICKED in the strip. The tag prints in the Look Book pictures and shows on the Display output, the same places the resolution shows.

### 4.6 DSM / AUX band

Under every tile: the output boxes, and a toolbar.

- **DSM | AUX**: the word used for new outputs and in the toolbar.
- **+** adds an output, on in every preset, named with its number or the next free number (AUX5 when AUX4 is taken; build 16kz-answers). **−** removes the last one (asks the first time in a show).
- **Chip** (DSM 1, AUX 1 …): click = on / off for THIS preset only; it switches a moment after the click, once it is clear the click is not a double-click (Enter / Space switch at once). Double-click = **AUX Properties**, to rename it; the output stays as it was and no Undo step is made (build 16lc-vpaux).
- **Box**: click selects (its table column lights), double-click opens **AUX Properties**: Name (**· all presets**: it renames the output in every preset and on every page, as its card's name box on the I/O Patch, Wire and Video Presets › Advanced does, build 16lc-vpaux; an older show whose presets gave it names of their own opens with its main name in every preset, build 16lc-vpfinish; a name another output has is refused with Name in use, build 16kz-answers), content (six quick buttons, the full library list, ✕ Clear), Size (<!-- 16lq-auxsize -->up to 3840 × 2160, a 4K resolution: a bigger width or height says Size out of range and the window stays open; the I/O Patch, Wire and A0 refuse a bigger size too and their AUX resolution menus grey it, build 16lq-auxsize; a size an AUX already has stays), **Apply** (or Enter), Cancel, **Remove AUX Globally** (asks first, like the I/O Patch trash; Cancel changes nothing).
- **Box colour** (build 16lc-vpaux): the box fills with its content's colour, or its picture, however the content was set (AUX Properties, the table's AUX cell, a source dropped on the box on the Advanced page), the way a destination fills with its BG; with no content it stays dark. <!-- 16lc-vpcards-fix -->With content, the AUX's name and its content's name sit on a black tag, as a destination's name does, so a picture, a clip or a light colour behind them never hides them (build 16lc-vpcards-fix). Simple, Advanced and the Look Book show the same, and the Look Book's AUX / DSM chip takes the same colour.
- In the table, type the content straight into the AUX column, or use its chevron.

### 4.7 The colour window

Opens from a BG/Color button, the table's BG swatch, a library ✎, a Border / Shadow swatch, or Add Destination › Pick….

Label field (BG only; <!-- 16mb-onecol -->a new name typed here together with a colour is a source of that colour, build 16mb-onecol), colour square, hue bar, alpha bar, Hex, R G B A, eleven quick colours, then: <!-- 16li-bgsrc -->on a destination's BG (the table's BG swatch or chevron, a BG/Color button) one row **IMAGE · VIDEO · SOURCE** with **APPLY** under it, as wide as the row (build 16li-bgsrc); a content type's colour (library ✎) and Add Destination › Pick… keep **Image** (pick a picture) and **Apply** on one line, a Border / Shadow colour only **Apply**. ✕, Escape or a press anywhere outside the window closes it without applying, and leaves the panel under it open. A press on the swatch, button or chevron that opened it does what it always did (the swatch re-opens it for that destination, the table chevron closes it). It is the press that counts, not the release: a drag on the hue or colour square that ends outside the window keeps the window open and keeps the colour you dragged to; Apply then writes it. Opened from Add Destination › Pick…, a press on any Add Destination box closes the colour window and leaves Add Destination open. Opened from the layer panel's Edge or Shadow swatch (Advanced), the panel counts as the window's owner: a press on the panel's own boxes and section headers keeps the colour window and the colour you picked, so both stay usable side by side; a press anywhere else, or the panel's ✕, closes it. <!-- 16kt-sic-fix -->

On the first preset the colour becomes the show-wide colour of that destination; on any other preset it is that preset's own.

**A destination's BG: IMAGE · VIDEO · SOURCE** (build 16li-bgsrc). The same rule for every one of them: on the first preset the BG is the destination's own (every preset without a BG of its own shows it), on any other preset it is that preset's own. <!-- 16lq-bgone -->A BG is one thing at a time (build 16lq-bgone, Omar 2026-10-17: "BG layer can only be one thing at a time"): IMAGE takes the place of a VIDEO or SOURCE background (its name and cover go), VIDEO and SOURCE take the place of a picture, each in one Undo step; APPLY's colour still tints the destination around a SOURCE box.

| Button | What it does |
|---|---|
| IMAGE | Pick a picture: it fills the whole destination (a static BG). As before. |
| VIDEO | Pick a video file: it goes into the Video library like any imported clip and becomes the BG, exactly as if you had dropped that clip on the BG in Video Presets › Advanced. Simple, the preset cards and the Look Book show its cover picture; it plays only in Video Presets › Advanced. One Undo step. On the first preset, every later preset that shows its BG (no BG of its own, the same BG name) shows the cover too (build 16lj-followup). |
| SOURCE | A list of the show's sources (I/O Patch sources and imported files) with their number, colour and resolution, then under **Made in Wire** the source cards made by hand in Wire › Advanced, with their C number (build 16lj-followup: picking one makes it a source of the show, in I/O Patch and Wire, with its resolution, cable type and colour, in the same Undo step). The one you click becomes the BG **at its own resolution, its top-left corner at the destination's top-left** (on a combined screen: the combined screen's top-left). A 1920×1080 source on a 3840×1080 destination fills the left half; the rest shows the destination's colour (the preset's own fill colour goes; APPLY afterwards tints the rest again and keeps the source). A source bigger than the destination is cut at its edge. A source with no resolution set reads "fills" in the list and fills the destination as before. The window stays open. |

**Sizing a SOURCE BG, like a layer.** While the BG is a source the window shows **SOURCE SIZE** under the row: **W**, **H**, **X**, **Y** in destination pixels (type, Enter), **Fill** (stretch it over the whole destination or combined screen) and **↺ Reset** (back to the top-left corner; its size stays, it is the source's resolution). On the canvas a dashed outline with four corner handles marks the source while the window is open; drag a handle to size it (Shift keeps its shape); the destination's own corner handles step aside meanwhile. In Video Presets › Advanced the same boxes sit in Properties › Position & Size of the picked BG, and the handles show while the BG is picked. Every change is one Undo step and is saved with the show; + Preset, Paste and Duplicate destination copy it; a preset's Reset Layers clears it with its BG name (the first preset keeps both). A BG that already was in a show before this build is drawn exactly as before. Dropping an I/O source on a BG in Advanced, or picking it in the BG's Source menu there, does the same as SOURCE.

**Since build 16li-fix:** press inside the outline and drag to **move** the source like a layer (it stays on the destination, snaps to its edges and middle; hold Shift for no snap; one Undo step), in Simple while the window is open and in Advanced while the BG is picked. A handle on an edge the destination cuts off drags the part that shows. The source's **W × H is its resolution**: resizing the BG (the boxes, Fill, a handle) sets the source's resolution everywhere (I/O Patch, Wire, its card), and changing the source's resolution anywhere resizes every BG made from it, its place kept, in one Undo step. Layers that use the source keep their own sizes. A window taller than the screen scrolls, with APPLY kept at its bottom.

**Since build 16lj-followup:** on a destination turned 90°, 180° or 270° (its Rotation) the corner handles follow the pointer along the turned destination, in Simple and in Advanced.

A colour you give a built-in content type (PGM, CAM …) or one of your own library items is saved with the show. <!-- 16mb-onecol -->**A source has one colour (build 16mb-onecol):** its layers here, its card on the I/O Patch, on Wire and on Video Presets › Advanced and its tile in the Wire drawing all show it, and changing it in one place changes it in the others, in the same Undo step. A background or an AUX box filled with the source follows too, unless you gave that destination a colour yourself. A source you rename keeps its colour; renamed into a built-in name (PLAYBACK into RECORD) it is that source and takes its colour.

### 4.8 Destination Combinations table

One block per preset, one row per destination.

| Column | What you can do |
|---|---|
| ⇅ | Drag to re-order destinations (every preset goes back to a clean strip). The row lands where the line shows. |
| P# | Preset code (first row of the block). |
| BG/Color | Swatch or chevron = colour window. A second click on the chevron closes it. |
| Name | On any preset's row: renames the destination in every preset and on every page (build 16lc-vpaux; before, only the first preset's row did, and any other row saved a name for that preset only). An older show whose presets gave a destination names of their own opens with its main name on every row, as part of opening: nothing to undo, nothing to save (build 16lc-vpfinish). Empty = nothing changes (the box puts the name back). Chevron = Destination Properties. |
| Notes | One note per destination, shared by every preset. |
| (a slave of a blend) | In a preset where the destination is a slave of a combined screen (4.4, One combined screen) its row stays, greyed: BG/Color reads BLENDED and the layer cells one cell, BLENDED WITH <the master> · ONE COMBINED SCREEN, with nothing to pick. Its Name and Notes still work. Its own BG and layers are kept and come back when the blend is broken or switched off. |
| Red pill | Non-standard resolution. Click it: the window lists the closest standard sizes (to read, not to click) and has the "Engineer reviewed & approved" tick that clears the warning. <!-- 16lq-approval -->The approval holds for that size: resized afterwards, the destination gets its red pill back in the same Undo step (Undo brings both back; build 16lq-approval). |
| LAYER 01 to LAYER 04 (more appear as you use them) | Type a content name and Enter; empty clears the layer. <!-- 16lw-typedlib -->A name that is nothing in the show yet becomes a library item <!-- 16mb-onecol -->with a colour of its own, as Custom name makes one, so the Layer panel lists it with its ✎ colour and × (build 16lw-typedlib). Chevron = Layer panel (Simple). Double-click = Layer panel (Advanced). The heading is always two digits, so LAYER 10 and up do not make the column any wider. The exported Look Book and the Excel still write L1, L2 …: the change is the table's headings only. |
| DSM / AUX columns | Content per preset; chevron or double-click = AUX Properties. |
| ✕ | Only on the first destination row of each block. <!-- 16lo-delwin -->Asks in the grey delete window (build 16lo-delwin) with Video Presets ticked: **Delete** takes that destination off the canvas and every preset and the I/O Patch keeps it as an I/O-only destination (<!-- 16ls-vponly -->build 16ls-vponly); tick **Everywhere** to remove it from the whole show; untick Video Presets to take it off just the I/O Patch and / or Wire (8.2 › Trash). **Cancel** or Escape changes nothing. Undo brings it back. The only screen left cannot leave Video Presets: the window says why (4.3.1, build 16kz-refresh). |
| A backdrop's row (4.3.1) | Reads BACKDROP, greyed, in the BG/Color cell and across the layer columns (with its size, 12' 6" × 8'), with no box or ▾ to pick: a backdrop takes no content. Its name, notes, ⇅ and ✕ work as on any row, and the first row of a preset still carries P# and the AUX cells. |

<!-- 16lm-tablew -->With many layer and AUX columns the Name and Notes boxes keep a readable width and the table scrolls sideways (build 16lm-tablew).

Toolbar above the table: **Add Destination**, **Add Preset**; the chevron collapses the table. Drag the grip above the title to resize the table; a single click on the grip steps through preset heights. Enter confirms a cell, Escape cancels it. A row click selects that destination and makes its preset the working one (amber bar).

### 4.9 Common jobs

**Swap two screens**
1. Click the destination.
2. Press ◀ or ▶.

**Add a PIP**
1. Type the source in the L2 cell of that destination and press Enter.
2. Drag the chip where you want it, or double-click it and type Position and Size.

**Build a projector blend**
1. MODIFIERS ▾ › Blend Zones.
2. Drag the right-hand destination over the left one.
3. Click the PX number and type the overlap. Aim for a green % (15 to 25 %).
4. The blend is one combined screen: put the BG and the layers on the FIRST destination's row (the other row reads Blended with it) and drag a layer anywhere across both, the middle too. Double-click the % for the blend window.

**Same look on another preset**
1. Copy on the source tile.
2. Paste on the target tile.

**Kill a confidence monitor for one look**: click its chip in the AUX toolbar of that tile.

**Drop a screen from one look only**: double-click it › Remove from Preset.

### 4.10 Limits

- Destination order is the same in every preset; only position, rotation, visibility, colour and content change per preset. A destination's or an AUX's name is the same in every preset (build 16lc-vpaux; an older show's own preset names give way to the main name as it opens, with no Undo step and no Save light, build 16lc-vpfinish).
- Arrow-key resize and corner drags change the real output resolution for the whole show.

---

## 5. Video Presets, Advanced (clips, timeline, Display)

Advanced shows ONE preset at a time, large, with your sources on the left, every property of the picked layer on the right, and a video timeline underneath. Use it to place a layer to the pixel, trim and level a clip, check a look with the real video playing, and send that look to a second monitor for a client. It is the same show Simple shows: nothing is a separate copy.

Open it with the **Simple / Advanced** pill at the top left of Video Presets. It opens on the preset you were last working on.

### 5.1 The page at a glance

| Area | What is there |
|---|---|
| Page bar (top) | Simple / Advanced · preset name, destination count, canvas size · **Display** · zoom −, %, +, Fit · **Export** |
| The cards (left) | <!-- 16lc-vpcards -->Three folding lists, as in Wire: **All Sources** (its **Images** tab = the show's sources, its **Video** tab = video and picture FILES you have added), **All Destinations** and **AUX / DSM** (build 16lc-vpcards) |
| Centre | The preset tile, exactly the tile from Simple, at the size of the window |
| Properties (right) | **Preset** tab = every preset as a thumbnail. **Layers** tab = the picked layer or background |
| Timeline (bottom) | Transport keys, ruler with In / Out, frame strip, audio waveform with the level line |

Both side panels collapse to a thin strip with the small panel key in their header, and their inner edge drags to make them wider. The left panel drags from its cards' width (262 px) up to 360 px: it never gets narrower than its cards, so nothing scrolls sideways or is cut (build 16lc-vpfinish). <!-- 16lu-nobars -->The app draws no scroll bar anywhere, whatever your computer's setting (build 16lu-nobars; until then a Mac with a mouse plugged in drew them and the panels grew by them): a list that is longer than its box still scrolls with the wheel, the trackpad or the keys. The page remembers on your computer which panels are folded. A width you dragged lasts until you close the window; then both panels start at their own width again.

Zoom: −, +, the percentage goes back to 100 %, Fit fills the space with the tile. The scroll wheel zooms around the pointer; drag the dark background to pan. **Export** writes the Excel cue sheet, the same one as on Simple (chapter 9).

### 5.2 The cards: All Sources, All Destinations, AUX / DSM

<!-- 16lc-vpcards -->**One card everywhere (build 16lc-vpcards).** The left panel is laid out like Wire's (6.2): three folding lists, **All Sources**, **All Destinations** (a backdrop is not listed) and **AUX / DSM**, each with its colour strip, its count and the double arrow that folds it; the panel key sits in the All Sources header. Every source, destination and AUX / DSM has the I/O Patch's card (8.1, "Simple is a card grid") at Wire's size: the picture (click it to upload your own, × removes it; the card's colour is the colour of its layers too, build 16mb-onecol), the colour bar and the shuffle, the name (click it and type; the ▼ beside it is the name list), the resolution box and its ▼ (Custom resolution…, — Clear —, the sizes used in this show, then the list), the Cable Type, Reset, the trash and the S1 / D1 / A1 number. It IS the card the I/O Patch and Wire show: whatever you change on it, on any of those pages, shows on all of them, in the Look Book and in the Excel, and is one Undo step.

**Images tab.** One card per source in the show (PPT A, CAM 1, LOGO …). The **+ Add source** card at the end of the list adds **SOURCE N** at once, named after its number in capitals (SOURCE 12 when it lands at S12; the next free number when that name is taken; build 16lc-vpfinish, capitals since 16lc-vpcards-fix) (rename it on its card); drop it on a layer straight away (its number stays when a preset uses it: numbers follow the order the sources were made in, 8.3 › Numbers; build 16lc-vpcards-fix4). **+ Add destination** (a 1920 × 1080 destination at the end of the canvas) and **+ Add AUX** (on in every preset) end their lists the same way. The trash asks first, in the same grey window as on the I/O Patch (8.2 › Trash), with **Video Presets** ticked: a source leaves every preset, but its card stays in this list; a destination or an AUX / DSM leaves every preset and this list, and stays on the I/O Patch. Tick **Everywhere** to take it out of the show. Every card shows a name exactly as you typed it (Ppt Stage Left reads Ppt Stage Left; the picture keeps its capitals); a name the app makes comes in capitals (build 16lc-vpcards-fix). A name shows in one or two rows of at most 12 characters, a row ending at a space, as on every card (6.2). A word longer than 12 is split where the row is full: CONFIDENCE stays on one line, TELEPROMPTERS reads TELEPROMPTER / S, CAMERA_STAGE_LEFT_WIDE reads CAMERA_STAGE / _LEFT_WIDE. A row too wide for its line is drawn smaller (builds 16lc-vpfinish and 16lc-vpcards-fix); a name too long for two rows ends in … and shows whole when you point at it.

**Video tab.** Video and picture files. Add them two ways: the **+ Add video** card at the end of the list (an empty outline of a file card, at its size, with no bottom row; build 16lc-vpfinish; it opens the file picker), or drag files from Finder / Explorer onto the list. MP4, MOV, WebM and pictures are accepted. <!-- 16lq-webmdur -->A WebM whose file holds no length (a browser or screen recording) gets its real length on import instead of 00:00, and one imported before with 00:00 gets it the next time the show opens (build 16lq-webmdur). The app keeps its own copy of the file; the show file only carries the name, the details and a cover picture, so show files stay small. A new file is named after its file in capitals (Walk In Loop.webm comes in as WALK IN LOOP; build 16lc-vpfinish), gets a colour of its own (one no other source or file has, while the palette lasts), which it keeps on every page (Wire and the I/O Patch never give it another; build 16lc-vpcards-fix), and takes the next S number, at the end, like every new source: no other number moves (8.3 › Numbers; build 16lc-vpcards-fix4).

<!-- 16lc-vpvideo -->Each file card is the source card with a video job in each part (build 16lc-vpvideo):
- **The picture** is the file's cover. Click it (or Enter / Space) to play the clip right there, with sound; click again to pause. The small square at its top left shows play / pause. One preview at a time, and only this page plays files.
- **On the picture**: the frame rate (top right), **VIDEO** or **IMAGE** (bottom left, where a source card says CABLE) and the length (bottom right; while it plays it counts, 00:04 / 00:12).
- <!-- 16lt-prores -->**A clip the app cannot show** (Apple ProRes, for example: the app plays its sound but has no ProRes decoder) shows **CAN'T SHOW** and its format on the picture instead of a black frame, and its real size (build 16lt-prores). Export it as H.264 (MP4 or MOV) to see it here.
- **The colour bar** shows the clip's sound as a waveform (it turns cyan as it plays), or **NO AUDIO**; a picture leaves it empty. A clip with sound whose wave is not drawn (a file over 400 MB) reads **AUDIO** (build 16lt-prores: it read NO AUDIO).
- **The trash** sits where the shuffle sits on a source card. <!-- 16lo-delwin -->It asks in the grey delete window of every trash (build 16lo-delwin) with Video Presets ticked: Video Presets empties every layer, background and AUX box that uses the file, and forgets their clip settings; the I/O Patch keeps the name as an I/O-only source unless it is ticked too (Everywhere: out of the show). The original on your drive is never touched, and <!-- 16ma-sealed -->the app keeps its own copy on this computer (build 16ma-sealed). One Undo brings all of it back.
- **The name**: click it (or the pencil) and type; this card shows it exactly as you type it (build 16lc-vpfinish). It is renamed everywhere (every preset, Wire, the I/O Patch) and keeps playing.
- **The two boxes** show the file's size and its type (they cannot be changed).
- A **dashed** card with **RELINK** on its picture means the app no longer has the file (another computer, cleared storage). Click the picture and pick the file again; every layer that used it comes back. <!-- 16lm-relink -->Pick the same clip and it relinks at once, <!-- 16ma-sealed -->also when your copy has another file name (“Walk In (1).webm”): the app goes by its size (for a .bmp picture the name counts too). Nothing in the show changes by that, so the clip also keeps playing on the computer the show came from (build 16ma-sealed). Pick a different clip and the app asks first: **Use this file** takes that file's length, size, resolution and picture (also as the cover of every BG it is on), in one Undo step; **Cancel** changes nothing. A video relinks only to a video, a picture only to a picture (build 16lm-relink). <!-- 16ma-sealed -->Undo puts the card back as it was: it asks for its file again. When the app keeps a different file under the name of an older show's clip, RELINK offers that one first, with its name and size: **Use the kept file** takes it, **Pick a file** lets you choose yours, **Cancel** leaves the card as it is (build 16ma-sealed).
- A file is a source on every page: Wire's left panel and the I/O Patch list it with its cover as the card's picture (a picture you upload on that card wins), Simple's content lists show its cover. Only Video Presets › Advanced plays it.

**Using a source.** Drag a source card (by its picture, or anywhere but its boxes; a destination or AUX card does not drag here). <!-- 16lt-dragshrink -->The card follows the pointer and turns half its size while it is over a place it can be dropped, a layer, a destination (BG), a Layers row or an AUX box, and full size again off it (build 16lt-dragshrink); a video or picture file card does the same:
- onto a **layer** in the tile: that layer now shows this source;
- onto a **destination** (anywhere that is not a layer): it becomes that destination's background (BG);
- onto a row in the **Layers** tab: same thing, handy for small layers. Dropping on an empty "L2 - drop a source" row adds a layer;
- onto an **AUX box** in the band under the destinations: that AUX shows this source in THIS preset. It is the same thing as typing the name into the AUX column of the Simple table (one Undo step, the other presets keep theirs). An AUX switched off in this preset has no box to drop on, exactly as it has no cell in the table.

Whatever you drop on is picked, so its properties and, for a clip, the timeline are in front of you straight away. An AUX box is the exception: the drop sets what that AUX shows and leaves your pick where it was.

### 5.3 The centre tile

It is the Simple tile, so chapter 4 applies: destinations (pick, ◀ ▶ re-order, double-click for properties), layers (drag, corner handles, ↺), the gear menu (AOI Overlays, Blend Zones, Dead Space, Free Position, Fit Canvas), Paste / Copy / Reset / Trash, the AUX band, and the preset number, name and notes typed straight into the header. The page title and the thumbnail follow the name.

Clicking a layer picks it and opens the Layers tab on the right. The **layer strip** (4.5.1) is in this header too; the tile is narrower here, so the header has usually already dropped the MODIFIERS word and narrowed Notes and the name to make room (4.1), and the pill scrolls when there are still more layers than fit (mouse wheel or trackpad over it). Escape lets go of what you picked (a layer, a destination or an AUX box), which also ends the see-through view; a second Escape goes back to Simple. With nothing picked, one Escape goes back to Simple.

**A second click on the picked layer** lets go of it on this page. On Simple a second click opens the Layer panel (4.5); here the first click already opens the layer's properties on the right.

Two things from Simple are not here because only one preset is on screen: minimising a preset and dragging presets into a new order.

### 5.4 Properties › Preset tab

Every preset as a live thumbnail. Click one to bring it to the centre. The chips under a thumbnail switch that preset's AUX outputs without leaving the one you are on. **+** adds a preset (a copy of the first preset's layout) at the end of the list, puts it in the centre and scrolls its card into view, so you land on the preset you have just made.

### 5.5 Properties › Layers tab

With nothing picked you get the **overview**: each destination (click = select, double-click or the small key = Destination Properties) with its BG row and layer rows. Click a row to pick it. Rows that read "drop a source" are empty.

With a layer or a BG picked, the line at the top reads where you are (P02 · D01 · L1) and **Preset** takes you back to the overview. Both stay at the top of the panel while the sections scroll underneath, so halfway down a long panel you can still read what you are editing and get back out in one click. Each section opens and closes on its header. Most have copy, paste and reset keys in the header.

| Section | What it does |
|---|---|
| Source | The picture, and a menu to change the source (Video, Images, Common) or set it to none |
| Media Info | Read-only: kind, size, frame rate, length, codecs, audio, file name, where the file lives |
| General | Your own layer name; for a source you created: rename it everywhere, colour tag, notes (on a BG too). For a clip: **Speed** (0 = hold a still, 1.0, 1.25, 1.5, 2.0, 3.0) and **Loop** |
| Position, Size, Opacity, Mask, Border, Shadow, Effects | As in the Layer panel (4.5). For media, Size also has Scale H / V in percent of the picture |
| Position & Size (a SOURCE BG) | A BG picked with SOURCE (4.7): Width, Height, X, Y in destination pixels, Fill and ↺ Reset; the canvas shows its outline with four corner handles to drag (build 16li-bgsrc); press inside the outline and drag to move it, its W × H is the source's resolution (build 16li-fix) |
| Filters (media) | B&W, Negative, Sepia |
| Color (media) | Hue, Saturation, Brightness, Contrast |
| Source crop (media) | A window on the source, in source pixels. With the padlock on, the layer follows the crop's shape, so a push-in is simply a tighter crop. Full picture clears it. <!-- 16lq-cropreset -->A different source given to the layer starts whole: the crop belonged to the old one (build 16lq-cropreset) |
| Transition (clips) | Fade in and Fade out in seconds. In / Out are shown here and set on the timeline |

A background has the same sections except Position, Size, Opacity, Mask, Border, Shadow and Effects. A colour or an IMAGE BG always fills its destination. A SOURCE BG has its own size and place (Position & Size, above). A video or picture file as the BG stays at its own size on this page, 1:1, in the middle of the destination.

Numbers: type and press Enter, or drag the fader. Grab the knob, or press anywhere on its track.

### 5.6 The timeline

It follows the picked layer or BG when that holds a clip. Until then the CLIP keys, In, Out, × and Cover are grey; the PRESET keys work as soon as the preset holds a clip.

| Key | What it does |
|---|---|
| Left clock | Time since In |
| CLIP Stop, Play, Pause | The picked clip only. Stop returns to In |
| CLIP 30 / 20 / 10 | Jump to the last 30, 20 or 10 seconds before Out |
| In, Out, × | Mark In / Out at the playhead, frame-exact, also while it plays. × clears both and keeps the fades |
| PRESET Stop, Play, Pause | Every clip in the preset together |
| PRESET 30 / 20 / 10 | Every clip to ITS OWN last 30 / 20 / 10 seconds |
| Cover | Use the frame under the playhead as the picture Simple, the thumbnails and the exports show for this clip |
| Right clock | Time left to Out |

On the lanes: click or drag anywhere to scrub. Drag the two handles on the ruler to trim In and Out. The white line across the waveform is the **level**: bottom 0 %, middle 100 %, top 200 %. Drag it (5 % steps, hold Shift for 1 %), use the arrow keys on it for 1 % steps, double-click for 100 %. A click alone changes nothing; a drag or a double-click on it is one Undo step (<!-- 16lq-levelclick -->a press no longer moves the level until you drag, so a double-click from 148 % is one step to 100 %, build 16lq-levelclick). The L / R meters read the picked clip while it plays.

Picking another layer stops what was playing, unless you started playback with PRESET Play.

### 5.7 Display

1. Press **Display** and read the note.
2. Press **Open Display**. A second window opens with ONLY the open preset: no panels, no handles.
3. Drag it to the other monitor and double-click it for full screen (Esc leaves full screen).

It follows everything you do: play, pause, scrub, a different preset. It shows what the canvas shows: the names and sizes, the layer tags, and a backdrop with its picture (or its shaded box), a new picture and Undo too (<!-- 16lc-fixes -->build 16lc-fixes). The 15 % see-through view of the layer strip (4.5.1) is never sent to it: the output always shows the real look. If you go back to Simple it goes black until you return. Press Display again, or close the window, to end it.

It is a reference picture next to your switcher, not a playback machine: H.264 and HEVC clips play; <!-- 16lt-prores -->ProRes and HAP cannot be shown (their card says so, build 16lt-prores; export H.264 to see them).

### 5.8 Common jobs

**Put a video on a screen**
1. Video tab › **+ Add video** (the card at the end of the list) › pick the file.
2. Drag its card onto the layer (or onto the destination for a background).
3. Press Space to check it.

**Trim it and set the level**
1. Pick the layer.
2. Scrub to the first frame you want and press **I**.
3. Scrub to the last and press **O**.
4. Drag the white line for the level.
5. Press **Cover** on a good frame so Simple and the Look Book show something meaningful.

**Rehearse the end of a long video**
1. PRESET Play.
2. PRESET 30 (or 20 / 10). Every clip jumps to its own last seconds and keeps playing.

**A picture-in-picture to the pixel**
1. Pick the layer.
2. Size: type the width (height follows the lock).
3. Position: type X and Y.
4. Border on if you want an edge.
5. Copy the Size section, pick the matching layer on the other screen, paste.

**Push in on a camera shot or a slide**: Source crop: bring the four sides in. With the padlock on the layer takes the crop's shape.

**Swap the file for a new version**
1. Press the trash on the old card, tick **Everywhere** and press **Delete**. (With Video Presets alone the old name stays as a source, and a new file of the same name gets a 2 after it.)
2. Add the new file.
3. Drop it on the same layers. Undo is there if you removed the wrong one.

**Show the client**: Display › Open Display › drag the window to the second monitor › double-click it.

### 5.9 Good to know, and limits

- Files live inside the app on this computer. Open the show on another machine and the cards ask for a relink; nothing else is lost.
- <!-- 16ma-sealed -->**Every show has its own clips** (build 16ma-sealed). Two shows can each have a clip called OPENER: each plays its own, and renaming, relinking or deleting one never touches the other show. The same clip added to five shows is kept five times.
- Deleting a clip takes it out of the show. The app keeps its copy on this computer, so Undo, and an older save of that show, find it again.
- Files dropped together: the ones the app cannot use (neither a video nor a picture, or one it cannot read) and the ones it has no room to keep are named in one window at the end; the others arrive. A clip without room plays until you close the show: free some space, open the show again and click **RELINK** on its card.
- A big clip takes a moment to copy into the app, and its card appears when it is in. Opening another show, starting a new one or closing the window before that asks first.
- A show made before build 16ma-sealed plays its clips when the app's copy is still the file the show was made with. When another show had replaced it under the same name (older versions kept one copy per name), its card reads RELINK once. So does the card of a .bmp picture: all BMPs of one resolution have the same size, so the app cannot tell from its size whose picture it is.
- In a browser, opening another show or starting a new one empties the tab first: the clips, the copied preset and layer settings, and the last export choices of the show before are gone.
- What an AUX / DSM shows can be set in either place: type it into the Simple table, or drag a source onto the AUX box on the Advanced page. Advanced also switches outputs on and off and renames them.
- A full-size layer has nowhere to move: X and Y stay at 0. A masked one can hang over the edge by the masked amount, and on one combined screen (4.3) a layer as big as its destination moves across the whole blended screen.
- The non-standard-resolution window (the red pill) can only be opened from the Simple table.
- The 1 to 9 keys put that preset on the canvas in Advanced (1 is the first preset), the same numbering as Simple. A number higher than the number of presets does nothing, and the keys stay out of the way while you are typing in a box or a window is open.

---

## Why there is a Simple and an Advanced (read this once)

**Simple is built for you from the Video Presets page.** Every source you used in a preset, every destination and every AUX / DSM is already there, cabled through one router. It is meant for smaller shows, and for a show caller or a producer who does not need to know the hardware: nothing has to be drawn.

**Advanced is for the engineer.** It is where you add the hardware the Video Presets page cannot know about: routers, switchers, DAs, converters, network switches, and how they are really cabled.

**Page 1 of Advanced IS the Simple drawing, carried over.** It starts as the pre-built Simple diagram so you can modify it and add to it. What you change there about a source or a destination (its name, its cover picture, its cable type, its resolution) is the same fact in Simple, in I/O Patch and in Video Presets: there is one source, shown in several places, which is why you can drag and drop it anywhere. **Every page after page 1 is a custom build**: start from nothing and draw any combination you need; those pages do not feed back into Simple.

**Source colours.** <!-- 16mb-onecol -->A source has the colour it has in Video Presets (build 16mb-onecol; before, its card was pink until Wire was opened, then a random colour): LOGO is red on its layers, on its card and on its tile. A name you type, a source made with **+ Add source**, a card made by hand in Wire and an imported file get a colour of their own from the app's list (never orange or yellow, the colours of destinations and AUX / DSM), the same on their layers and their card. Looking at Wire or the I/O Patch gives nothing a colour any more. A layer may be any colour, yellow and orange too. **Once you have picked a colour yourself only you change it.** A show saved by an earlier build with two colours for a source opens as it was saved; the first change to either one joins them. A cable that leaves a source with no Cable Type is drawn in that source's colour.

The same split runs through I/O Patch: Simple lists what the show already has; Advanced page 1 starts as a copy of it and feeds back; the pages after it are your own.

## 6. Wire, Simple

<!-- 16lb-simple -->Wire Simple is the one-line drawing of your show. It starts drawn for you: every source the show uses sits on the left, one router sits in the middle, every destination and every AUX / DSM output sits on the right, each source cabled into the router and each output cabled out of it, in show order. From there it is yours (build 16lb-simple): drag cards onto it, take tiles off, and draw, move or delete cables the way Advanced does. Its tiles look like the cards in the left panel. You also dress the drawing (cable types, colours, pictures, names, layout), fill in the title block, and print it.

It answers "what is plugged into the switcher and what comes out". It does not show which source is on which screen in a given look: for that, click a preset on the right (the drawing lights only what that look uses) or click a node (Details lists the presets that use it).

### 6.1 The page bar

| Control | What it does |
|---|---|
| **Simple / Advanced** | Simple is this drawing, drawn for you and edited by you. Advanced is the free-form builder (chapter 7). |
| **− / +** | Zoom out / in by 10 %, from 10 % to 300 % (build 16lb-simple: from 25 % before, so Fit can show a whole Simple drawing of big tiles). The drawing stays centred. At 10 % the − button stays at 10 % (build 16ld-fix: it jumped to 100 %). |
| **The percentage** | Click it to go back to 100 %. |
| **Fit** | Shows the whole drawing between the two side panels, including anything you dragged away. It never zooms past 100 %, and in Advanced it keeps the drawing above the floating I/O Tools button. <!-- 16lt-wirefit -->Wire opens fitted, and so do switching to Simple and picking a page tab (build 16lt-wirefit: it opened at the zoom saved with the show, often far too big); zoom in again whenever you like. Its icon and word read white (build 16lc-picsize; the same on the Advanced Video Presets page). |
| **Reset Layout** | Puts every moved tile, the router and every shaped cable back to the automatic columns. The cabling (which router row each tile is on, the tiles you took off) stays. One Undo brings your layout back. |
| **Export** | Opens the Export window (6.5). It has the look of Reset Layout beside it (build 16lc-picsize), as Export has in the page bar of Video Presets, its Advanced page and the I/O Patch. |

<!-- 16lr-wirebar -->However many Advanced pages there are, zoom / Fit, Reset Layout and Export keep their size and Fit can always be clicked: only the page tabs give way, and their strip scrolls (the mouse wheel scrolls it sideways; build 16lr-wirebar).

Trackpad pinch, or Ctrl / Cmd + mouse wheel, zooms around the pointer. A plain two-finger scroll or wheel pans. The Space bar is not a temporary Hand tool here.

<!-- 16lt-wiregrid -->**The grid** is grey and belongs to the drawing (build 16lt-wiregrid): its lines sit on the drawing's own marks and move and scale with the tiles, so adding a tile, Fit or a zoom no longer slides the grid under them. Zoomed far out, only the coarse lines show.

### 6.2 Left panel: the cards

Four folding lists: **All Sources**, **All Destinations**, **AUX / DSM** and <!-- 16la-colour-mv -->**Multiviewers** (build 16la-colour-mv). Click a list's header to fold it. The small panel icon at the top right shrinks the whole panel to a strip and brings it back.

<!-- 16lc-vpvideo -->**Video and picture files are listed too (build 16lc-vpvideo).** Every file added on Video Presets › Advanced (5.2) has its card in All Sources, with its cover as the picture; nothing plays here. A file joins the drawing when a preset uses it, or when you drop its card on the drawing (Simple or Advanced): it then becomes one of the show's sources, in the same Undo step.

<!-- 16lc-vpcards -->**Every card is the I/O Patch card (build 16lc-vpcards).** A source, destination or AUX / DSM card here is the I/O Patch card at Wire's size, the same card as on Video Presets › Advanced (5.2): besides the picture, colour bar, shuffle, resolution and Cable Type below, it has the name box with its ▼ name list (a destination or AUX is renamed there), Reset, the trash and the S1 / D1 / A1 number (shown, set by the show's order: 8.3 › Numbers). A name shows as you typed it, and a destination or AUX card shows its Dest / AUX/DSM badge only on a picture you uploaded (build 16lc-vpcards-fix). A change on any card shows on every page. A custom card of Advanced (the + on a heading) is that card too since build 16lc-vpfinish (see Custom tiles).

<!-- 16lb-simple -->**Drag a card onto the drawing (build 16lb-simple).** Every card, source, destination, AUX / DSM or multiviewer, drags onto Simple as it drags onto Advanced. The drawing keeps ONE tile per item: a card whose tile is on the drawing moves that tile to where you drop it; a card whose tile you took off brings it back where you drop it, cabled to the router's next free row. One Undo step each.

Every card has:

- **Thumbnail tile.** Until you give it a picture it shows the name on the card's colour. <!-- 16lv-names -->**Since build 16lv-names every name on a card or tile follows one rule:** rows of at most 12 characters, a row ending at a space (a word longer than 12 is split where the row is full); the picture shows one row, the name beside it two (DESTINATION / 01, PLAYBACK / MAIN A); a longer name ends with … and shows whole when you point at it. What follows was the rule before. The name breaks only between words (DESTINATION / 01, never DESTINATIO / N 01); a word too long for the line is drawn smaller, and the name keeps clear of the upload mark in the corner (build 16kz-refresh). A name that needs more than two lines is drawn smaller first; only when even the smallest size is not enough does the second line end in … after a whole word, never inside one (NEW / DESTINATION 2, build 16kz-fix). Click the tile to upload a picture (it is shrunk to thumbnail size). The colour is then matched to the picture's main colour, on a source (its layers follow, build 16mb-onecol) and on a destination or AUX (build 16la-colour-mv); picture and colour are one Undo step. Hover a picture and press the **×** to remove it.
- **Colour bar** under the tile. Click it to pick any colour. <!-- 16mb-onecol -->On a source this is the source's one colour: its card, its Wire tile and every layer it is on in Video Presets (build 16mb-onecol). On a destination or AUX it is the colour of its node and tile, the same colour its I/O Patch card shows (build 16la-colour-mv: the Advanced tile shows it too, 7.2). For both, the last of two things wins: a picture you upload (its main colour), or this bar / the shuffle. A cable type changes no colour (below). The cable itself always keeps its cable type's colour.
- **Shuffle** (crossed arrows). Picks another colour from the palette.
- **Resolution.** Type it, or press the small ▼ for the I/O Patch's list (build 16lc-vpcards; it had no Clear): Custom resolution… (opens the bandwidth calculator, 8.4), — Clear — (empties a source's resolution; greyed out on a destination or AUX), the resolutions already used in this show, then the standards. A custom card of Advanced has the same list (build 16lc-vpfinish). A source accepts any text; a destination or AUX only accepts a real size such as 1920x1080, because it resizes the screen in Video Presets too. Esc while typing puts the old value back.
- **Cable Type.** The same menu as the I/O Patch Connector (build 16kw-r2): "Custom…" first, "— Clear —" second, then the connectors you typed yourself, then the list (HDMI, SDI, NDI, fibre …) with its headings, the current one highlighted. It sets the cable's colour and line pattern on the drawing and adds the type to the Cable Colour Code on the right. <!-- 16mb-cablering -->**The highlight around a tile is its cable type (build 16mb-cablering):** every card with a cable type has a line around its tile in that cable's colour (yellow for SDI, green for HDMI), and its CABLE label is in that colour too, here, on the I/O Patch and on Video Presets › Advanced; in the drawing, and on the printed sheets, the whole tile is outlined in it. The tile keeps its own colour (before, picking a cable type recoloured the card). "Clear" removes the type. "Custom…" turns the button into a box right on the card: type your own connector (LEMO, opticalCON) and press Enter or click away. The rules are the I/O Patch's: it is kept exactly as you typed it (it reads in capitals on screen, like every value), is one Undo step, is remembered and offered in every Cable Type and Connector menu from then on; on a card that already has one, the box opens with it, so a typo is fixed right there; typing the name of a connector that is in the list (hdmi 2.1, 12G SDI) picks that one; Escape, or leaving the box empty, changes nothing. A typed connector has no colour code, so its cable, and the highlight around its tile, are grey. A connector typed on a source, destination or AUX card is that row's connector in the I/O Patch, and one typed in the I/O Patch shows on the card.

<!-- 16la-colour-mv -->**Multiviewers (build 16la-colour-mv).** The Multiviewers list, after AUX / DSM, has a card for every multiviewer of the I/O Patch: its multiviewer picture on the right (a click, or Enter / Space, shows the next of the four, as on its I/O Patch card, one Undo step), its name, resolution and Cable Type on the left. Drag a card onto the drawing, in Simple or in Advanced (6.3, 7.2); a multiviewer is never placed for you.

**Destination and AUX cards are mirrored (build 16kz-refresh).** A source card has its tile on the left; a destination or AUX / DSM card (a custom one of Advanced too) has its tile on the RIGHT, the name, resolution and Cable Type on its left, and under the tile the shuffle on the left and the colour bar on the right (the card's outside edge), so the panel reads like the signal: sources in, destinations out. The tile itself is not mirrored. Tab reads a card left to right. The drawing's tiles follow the cards (build 16la-wire-mv, 6.3 and chapter 7).

Source cards also have a **pencil** next to the name. It renames the source everywhere at once: every preset, I/O Patch, Video Presets, both Wire views, its thumbnail, and the place you dragged it to on this drawing. A name already in use is refused; Esc cancels. Destinations and AUX outputs have no pencil: click the name on their card and type. It changes in every preset, as it does when you rename them in Video Presets or the I/O Patch.

Everything you change on a card is one Undo step and lights the unsaved mark.

### 6.3 The drawing

- <!-- 16lb-simple -->**Tiles look like their cards (build 16lb-simple).** A source's tile shows its picture or colour on the LEFT, a destination's, AUX's or multiviewer's on the RIGHT (build 16la-wire-mv), with its name, resolution and cable type, as in Advanced. Each tile has ONE point: a source's output dot on its right edge, an output's input dot on its left edge. A machine with more outputs is drawn in Advanced (up to six points). <!-- 16ld-port -->**The port shows the cable (build 16ld-port).** A tile keeps its own colour (its picture or colour tile and its name); its **port**, the cable-type chip (12G-SDI, HDMI 2.0 …) and its dot, and the line around the tile are in the colour of its cable type, the colour its cable draws in: a CAM 2 coloured blue on 12G-SDI has a blue tile with a yellow line around it, a yellow 12G-SDI chip and a yellow dot. With no cable type yet, the line around the tile is in the tile's own colour, and so are a source's chip and dot; a destination's chip is cyan and its dot orange, an AUX's are amber and a multiviewer's yellow. The Wire sheets and the Look Book's Wire pages print it so (on a light sheet every word on a tile prints dark, as before; the chip's outline and fill and the dot carry the colour).
- **The router** sits in the middle: the Advanced Router I/O tile, # / Source / ID for the inputs and # / Destination / ID for the outputs, "11 IN · 5 OUT" under its name. It is called **Generic Router** until you type a name in its title (E2, Spyder, ATEM …; one Undo step); clear the name and it reads Generic Router again. A name you gave the old switcher before this build is not carried over: that show opens with Generic Router too (its file is not changed). Its Source and Destination cells follow the cables. Once you have changed the cabling, a source whose number moves up (8.3 › Numbers) keeps its router input; no cable moves (build 16lc-vpcards-fix). Type an ID (a slot, a port) in a row's ID cell: it stays with that row when you re-cable it; until you type one, the cell shows the IP of the item on that row, from its I/O Patch note. <!-- 16lm-slbtab -->Tab / Shift + Tab goes down / up the ID column and keeps what you typed (build 16lm-slbtab). Drag the router by its "IN · OUT" bar. Parked over tiles it turns see-through. <!-- 16ld-tools -->**Its header (build 16ld-tools).** The router's title bar is 88 tall: its pencil and its name on the left (the pencil puts you in the name), a picture on the right the size of a tile's picture (110 × 62, 13 in from the right end and 13 down; build 16lc-picsize, Omar: "they should match the image size of the tiles, the converters being this current smaller size it fine"; build 16ld-fix2 had it half that, 55 × 31, in a 56 bar). Click the picture to upload your own image (a logo, a photo of the unit) and click it again to replace it at any time; the × on a hovered picture removes it (one Undo step each, Save lights); drag the picture to move the router. Without an image the picture shows the router's name. The whole bar is painted in the router's colour: the image's main colour when there is one, otherwise a colour of its own from the Wire palette (the same every time; opening a show changes nothing). Its name and pencil turn white or black, whichever reads better on the bar. Its rows and their points sit 32 lower than in v0.8.0 (build 16lc-picsize: the taller bar), and every cable meets its row. **A drawing you arranged by hand before this build** (v0.8.0 or older, or one whose router kept its place from the old switcher) opens with every tile where it was, except a tile the taller router would now cover: the first time the drawing is drawn (on screen, in the Look Book or on a Wire sheet), that tile moves down to 40 under the router, and a tile it would then cover moves the same way (build 16lc-fix, as Advanced's tools do). A tile still clear of the router stays, even a close one. A hand-drawn cable that would then run through the router's new bottom or a tile that moved goes back to its automatic path. No Undo step, and Save does not light. A drawing you never arranged keeps its router centred on its columns: nothing moves. The Wire sheets, the Look Book's Wire page and Advanced page 1 (built from this drawing) show the header, its colour and its picture.
- **Cables work as in Advanced.** Drag from a tile's free dot to the router (the row under the pointer, or the router's next free row when that one has a cable), or from a free router row to a tile. One cable per tile and per router row. Drag a plugged dot or row to move that end of its cable: dropped on a free row it moves there; dropped on a row or a tile that has a cable, the two cables swap. Click a cable to select it: a handle on every straight run shapes it (double-click a handle to reset it); press Delete, or double-click the cable, to remove it (the tile stays, with a free dot). A cable wears its cable type's colour, line and arrow (untyped: the source's colour into the router; the destination's or AUX's own colour out of it, yellow to a multiviewer), routes around tiles and follows a dragged tile. One Undo step each.
- **Output to input only (build 16lb-simple, Simple and Advanced).** A cable always runs from an output (a source's dot, a router's OUT row) to an input (a destination's, AUX's or multiviewer's dot, a router's IN row). Let a cable end go on a point of the same kind, an output on an output or an input on an input, and it does not attach: nothing changes (no Undo step, Save does not light), exactly as a drop on empty grid, and a warning by the pointer names both points for about three seconds, e.g. "PPT A OUT can not connect to OUT 3" or "LEFT LED IN can not connect to IN 3". Dropped on the router's body (not on a row's dot) a cable still takes the row under the pointer on the side that fits.
- **Click a tile** to select it: its cable thickens and Details shows where it is used and which router row it is on. **Shift-click** adds to the selection. **Drag on empty grid** to box-select. Click empty grid to clear. **Drag a tile**, or a selected group, anywhere.
- **Take a tile off**: select it and press **Delete / Backspace**, or press the **×** at its top-right corner (it shows when you point at the tile). Its cable goes with it and its router row is free again. The item stays in the show and its card stays in the left panel: drag the card back to return it. One Undo step.
- **New items arrive cabled.** A source, destination or AUX added later (Video Presets, I/O Patch, Quick Setup / Edit Show Info) appears on the drawing cabled to the router's next free row, unless you took it off Simple before. Until you first change the cabling the rows keep the show's order, as the old switcher did. An item deleted from the show takes its tile and cable with it; its router row stays free, keeping any ID you typed in it, and nothing else on the drawing moves onto it (build 16ld-fix: a tile added since your last change to the drawing moved onto it): the next tile you cable takes it. A multiviewer appears only when you drag its card in (6.2). Backdrops and I/O-only destinations or AUX never appear, except one you took off **Video Presets** alone (8.2 › Trash): its tile stays on the drawing.
- **A show made before this build** opens as it drew: a tile you had moved keeps its place; where the bigger tiles would now sit on each other, the lower one is moved down just enough. Nothing is written, and Save does not light, until you change something.
- **Tools** (left edge of the drawing): **Select** (default), **Hand** (drag anywhere to pan, even over a node), **Align** (in Simple the panel offers "Clean up", which is the same as Reset Layout, and an Undo arrow).

### 6.4 Right panel

- **Presets.** Click a preset to filter the drawing to that look: sources it does not use fade and their cables dim. Click it again, or press Esc, to show everything.
- **Details.** <!-- 16lv-names -->A picked item's name shows whole here, 12 characters a row (build 16lv-names). With nothing selected: the lane counts and the **Cable Colour Code**, one row per cable type in use; hover a row to see who uses it. A connector you typed (in the I/O Patch or on a Wire card) has a row of its own that reads "Custom · no colour code": its cable is grey, and grey is not a colour code (every typed connector is grey, whatever words its name holds). Its name reads in capitals here, as on its card, and a name typed in capitals on one card and in small letters on another ("LEMO", "lemo") is one row (build 16kw-r3fix; the printed sheet keeps it as typed). A long typed name is cut with "…" in this key; hover it for the whole name. With a node selected: every preset that uses it and where. A background counts. With a source on an IP cable (NDI, ST-2110, Dante) selected, an **IP Address** field appears. <!-- 16la-ip -->It shows the address in the source's I/O Patch note (8.2); a source with none gets the show's next free address suggested, and **Enter** takes it (build 16la-ip; it no longer copies the first three numbers of the first IP in the show). An address typed here is the source's IP in Wire and wins over its note; it is shown on its Advanced tile. <!-- 16la-fix -->A **hand-made destination or AUX** tile of Advanced on an NDI, ST-2110 or Dante cable has the same field (build 16la-fix): what you type is its own IP (one Undo step), shown on its tile and in the router / switcher ID cell or network switch port it is cabled to; picking NDI, ST-2110, Dante or Ethernet on its card gives it the show's next free address, as on a hand-made source.
- **Project Info** is the title block of the printed sheet: Project, Date Created, Venue, Client, Job No, Designer, Drawn By, Project Ver, the automatic Drawn date, and your **Logo** (click the tile to upload, × to remove; the × removes it at once and Undo does not bring it back). These are the same fields as Quick Setup, so fill them in either place. **Show Dates, Address and Show Type** are for the cover tab of the Excel exports only and do not print on the drawing. Date Created and Show Dates open the same calendar as Quick Setup (3.3); a pick is written at once, like typing in the box. Press Enter or click away to commit a field (a click on the drawing counts too, and the next key then acts on the drawing; build 16ln-blur). A Venue left out in Quick Setup, or emptied here, reads N/A in the box and on the sheet; after **Start blank** the box shows a grey N/A and the sheet prints a dash.
- Each header folds its section. On a short window Presets and Details scroll inside themselves so Project Info is never cut off.

### 6.5 Export

1. Press **Export**.
2. Choose **Format**: PDF opens the print dialog with the page size already set; SVG and PNG download at once.
3. Choose **Theme**: Light for print and email, Dark to match the app.
4. Choose **Sheet size**: Letter, Tabloid, ANSI D, ANSI E, A1, A0, landscape. The choice is saved with the show. One size for the whole export. <!-- 16lr-sheetfit -->The sheet takes the shape of its paper: in the PDF it fills the printable area of the page (no blank band under it), an SVG or PNG is the paper's own shape (build 16lr-sheetfit). The Look Book's Wire page keeps its own sheet.
5. Press **Export** again.

The sheet carries the drawing, the Cable Colour Code (a typed connector's row prints "no colour code"; a long typed name is set smaller to fit its colour block, and cut with "…" when it is very long; <!-- 16lu-cablekey -->every cable on the page is in it (build 16lu-cablekey): a cable with no Cable Type is listed under its source's name in the colour it is drawn, one coming out of the router under the name of the destination, AUX or multiviewer it feeds (on Advanced, under the router's name), with "no cable type"; a page with no cable reads "No cables on this page"; when the rows outgrow the room the last one reads "+ n more on the drawing"), the title block from Project Info with your logo (<!-- 16li-print -->build 16li-print: a value too long for its row is set smaller, and cut with "…" only when it is very long; without a logo the AV LOOK BOOK wordmark is set to stay inside its box, at every sheet size), and "Page 1 · Full System". The router prints as you see it (build 16lb-simple): its name on the title bar in the router's own colour, its rows as cabled with the IDs you typed, and the tiles, their points and the cables as drawn, without the × or the handles.

**Asset Pack: Download All Thumbnails (ZIP).** One ZIP with a 1920 × 1080 PNG per source, destination and AUX in three folders. An uploaded picture is cut to 16:9 and enlarged from the small copy the card keeps (240 × 140 at most), so it looks soft and a logo of another shape loses its edges; every other tile is the name in white on the colour of its card. Hand it to the graphics and playback operators as test slates.

×, Cancel, a click outside the window, or Esc closes it without exporting. There is no Excel export from Wire.

### 6.6 Common jobs

**Dress the drawing for a show**
1. Open Wire. Press Fit.
2. On each source card set the Cable Type, then the resolution.
3. Do the same on the destination and AUX cards.
4. Type the router's real name in its title.
5. Drag anything that crowds; shape a cable with its handles. Take off what does not belong on this sheet (Delete); drag it back from its card.
6. Fill in Project Info and upload the logo.
7. Export › PDF › the sheet size your printer takes.

**Rename a source everywhere**: press the pencil on its card, type, Enter.

**Check one look**: click the preset on the right; click it again when done.

**Find where a source is used**: click its node and read Details.

**Give operators a slate for every input**: Export › Download All Thumbnails (ZIP).

### 6.7 Limits

- Simple has one router, one tile per item and one cable per tile and per router row; for more (several routers, converters, two outputs on one machine), use Advanced.
- A cable has a handle on every straight run, as in Advanced (build 16lb-simple).
- Zoom, the chosen tool, folded sections, the layout and the sheet size are saved with the show.
- PDF goes through the print dialog, so the file is made by your system's "Save as PDF".

---

## 7. Wire, Advanced

Advanced is where you draw the system you will actually build: routers, the switcher frame, converters, DAs, network switches, backup runs, second rooms, the truck. Every cable lands on a port, names follow the cable, and each page prints as its own sheet.

Open it from **Wire**, then the **Advanced** pill. The first time, a short note explains the mode; choose **Switch to Advanced**. Tiles and cables drawn here stay here. Renaming a source with its pencil reaches the rest of the show, and so does any change on a show item's card in the left panel (6.2): its name, picture, colour, resolution or Cable Type. The trash on a card asks how far it goes (8.2 › Trash).

The panels, zoom, tools, Project Info and Export are as in chapter 6. What is different:

- **Presets**: a click lights the preset in the list; nothing on the drawing fades.
- **Details**: a picked source, output, converter or network switch shows how many cables it has, not the presets that use it. A source also lists its output points (7.2).
- **Left panel**: drag a card onto the canvas to place it. Drag the same card twice if the machine appears twice on the drawing.
- **Canvas**: an endless grid. Tiles go anywhere.
- **I/O Tools**: a floating button at the bottom centre of the drawing, just above the status bar, in Advanced only (Simple has no such button, and Wire no longer has a strip of its own along the bottom). Its menu opens upward: add a router, a switcher, a converter, a network switch, or a tile built from an I/O Patch page. A press anywhere outside, or Escape, closes the menu. The button sits in the middle of the drawing you can see, between the two side panels, and moves with them when a panel folds. Fit keeps the drawing clear of it, and a tile you add from the menu lands above it. If the drawing is too big to fit even at 10 % (the smallest zoom), Fit lines the bottom of the drawing up above the button and the rest runs off the top: scroll or pan up to see it. When you zoom in or pan yourself, the button can sit over a tile; pan a little to reach it. The button is never part of an export.

### 7.1 Pages

- **Page 1 is your show.** It opens already built as a copy of the Simple drawing (build 16lb-simple): the same tiles at the same places, the router with its name, rows and IDs, and the same cables. It takes the show name. If Simple's tiles or cables change later, you are asked whether to rebuild it; moving a tile on Simple does not ask.
- The last page is always an empty spare. Use it and a new spare appears, up to 25 pages.
- **Click** a tab to open the page. **Double-click** the tab to rename it: Enter keeps the name, Escape puts the old one back and stays in Wire; a rename is one Undo step.
- On the open tab: the **copy icon** makes "<name> copy" on the spare page. The **×** closes the page; a page with anything on it asks first, and Undo brings it back. On an empty spare page the × only takes you to the tab in front: the app would make the same empty page again at once, so nothing is closed and there is nothing to undo (I/O Patch Advanced works the same way). Long names are shortened on the tab so the two icons are always reachable. <!-- 16lr-wirebar -->A long name wraps to two lines in its tab (180 px at most); past two lines it ends in … and its full name pops up under the tab when you point at it, as on the I/O Patch. With many pages the tabs keep their width and the strip scrolls (build 16lr-wirebar).
- If sources, destinations or AUX change in the show after page 1 was built, opening Advanced offers **Rebuild from Simple** once. "Keep my page" leaves your drawing alone. A rebuild replaces page 1 only and can be undone.

### 7.2 Tiles

**Source tile.** Its picture tile and name are in the source's colour, its outline in the colour of its cable type (build 16mb-cablering; with no cable type, in the source's colour; a dark colour's name is written lighter so it can be read). The dot on the right edge is its output. <!-- 16ld-port -->Its cable-type chip and its dot are in the colour of its cable type, and a point with its own cable type wears that type's colour, as its cable does (build 16ld-port; the dot was the tile's colour before); with no cable type they stay in the tile's colour.
- **+** on the top right corner adds an output point (up to six). **−** removes the last one (refused while it holds a cable).
- **Aa** shows a name box beside each point (MAIN, BACKUP, TX-2). Typing a name is one Undo step. At the third point the app asks whether you want the name boxes, and again at the fourth and fifth while they are off; tick **Don't ask again this session** and it keeps to your answer. <!-- 16lr-twoout -->With the names on, a tile with two points is laid out as one with three: the name boxes sit under its resolution and cable chip, each point numbered with its own cable type (build 16lr-twoout; the boxes covered the chip before).
- Select the tile and Details lists every output with its own **cable type** button. A point with no type of its own uses the source's cable type. Its menu is the Cable Type menu of 6.2, "Custom…" included: a connector typed there belongs to that output point only.
- The **pencil** beside the name renames the source everywhere in the show.

**Destination and AUX / DSM tiles.** The name, resolution and cable type are on the left and the picture (or the colour tile with the name) on the right, like their cards (build 16la-wire-mv; a hand-made one too, and the Wire sheets and the Look Book's Wire page print them so); a source tile keeps its picture on the left. The dot on the left edge is the input. <!-- 16la-colour-mv -->The colour tile and the name are in the destination's or AUX's own colour, the one its card shows, and the outline is in the colour of its cable type (build 16mb-cablering; with no cable type, in its own colour) (6.2; build 16la-colour-mv: they were a fixed blue or green tile under an orange or amber name), on every page, and so on the Wire sheets and the Look Book's Wire page. A hand-made destination or AUX tile shows its own card's colour. <!-- 16ld-port -->Its cable-type chip, its input dot and its backup input are in the colour of its cable type (build 16ld-port; a multiviewer tile's too); with no cable type the input dot is cyan, the chip is cyan on a destination, amber on an AUX / DSM and yellow on a multiviewer, and the backup input is orange on a destination or multiviewer and amber on an AUX / DSM. A cable that comes from a router or switcher row keeps the row's colour.
- **+** on the top left corner adds a **backup input**; the two points are then tagged PRI and BKP. Drop a second source on a tile that is already fed and the backup point appears by itself and takes the cable. A third source is refused.
- You can also pull a cable the other way: drag from the input dot back onto a source tile, a router row or a converter port.

<!-- 16la-colour-mv -->**Multiviewer tile (build 16la-colour-mv).** Drag a card from the Multiviewers list onto a page: the tile is a destination tile (its picture on the right, never cut; its name, resolution and cable type on the left; the input dot on the left edge, + for a backup input), cabled by hand from a switcher or router output, a converter or a source, moved, selected and deleted like one, one Undo step each. A multiviewer is on a page once at most: dragging its card onto the same page again moves that tile to where you drop it. A router or switcher output cabled to it takes its name. Deleting the multiviewer in the I/O Patch takes its tiles and their cables off every page (and off Simple) in the same Undo step.

**Custom tiles.** <!-- 16lp-wirecards -->The **+** on each left panel heading asks first where the new card goes (build 16lp-wirecards, Omar 2026-10-17: "ask for the fist time is it just here or in I.O Patch"): **Wire and the I/O Patch** (picked when it opens) makes an I/O-only source (with the next S number, in the Sources list with the others), an I/O-only destination or an I/O-only AUX: an **IO** card in this list and on the I/O Patch (8.2), on Advanced page 1 and in the I/O Excel. The source is offered in Video Presets too, and the Look Book lists it once a preset uses it; the destination or AUX is never in Video Presets or the Look Book's lists (its tile on a Wire page prints with that page). The card drags onto the drawing like any card, and its trash asks in the grey delete window (8.2 › Trash). **Wire only** makes a custom card as before. Tick **Always do this** to stop the question; **Help › Accessibility › Hand-made Wire cards** (Ask each time, Wire only, Wire and the I/O Patch) changes it back. Cancel or Escape adds nothing. A custom card is a source, destination or AUX that exists only in Wire (a record deck, an encoder). Since build 16lc-vpfinish its card is the I/O Patch card, like every card beside it (Omar: "I/O standard card too"): the name box and its ▼ list, the resolution box and the I/O Patch's resolution menu (— Clear — greyed on a destination or AUX), the Cable Type, the colour bar and the shuffle, **Reset** and the **trash** (both ask first, in the I/O Patch's window) and a number, **C1**, **C2** … in its list (it is not in the I/O Patch, so it has no S / D / A number; a custom source picked as a destination's BG with SOURCE becomes a source of the show from then on, build 16lj-followup). A new one is named in capitals with the next number of its kind, as + Add names a show item (<!-- 16lv-newnames -->build 16lv-newnames: DESTINATION 05, SOURCE 12, AUX3; until then NEW SOURCE, NEW DESTINATION, NEW AUX/DSM), and + Add then skips those names; its card has no Dest / AUX/DSM badge over its name picture; a custom source cannot take a name a show source (or a video file) has, in any capitals: **Name in use** (build 16lc-vpcards-fix). Type its name and resolution on the card, then drag it onto the canvas. All three kinds carry a **Cable Type**, the menu of 6.2 with "Custom…" (a custom source also has a colour of its own, which its layers take; a cable type is the highlight around its tile, as on a show source, build 16mb-cablering). **One library for the whole show**: a card made on any page is offered in the left panel on every page, and the tile you drop stays on the page you dropped it on. Drop the same card on two pages and each page has its own tile. The **trash** on the card (it asks first) removes the card and its tiles and cables on every page, from whichever page you press it; one Undo brings everything back. Names are kept unique across the show for all three kinds: <!-- 16lp-wcnames -->a new card skips a name in use (DESTINATION 06 when there is a DESTINATION 05), and a name typed on a card that another custom card already has, in any capitals (RECORD DECK, or Record Deck when there is a RECORD DECK), says **Name in use** and the card keeps its name (build 16lp-wcnames, Omar 2026-10-17: "didnt we make a rule about warning when there was double name? people would have to change them"; before, a second card typed RECORD DECK became RECORD DECK 2). A custom destination or AUX card never takes a name a show output has (a destination, a backdrop, an AUX / DSM, an I/O-only destination, a multiviewer, or a preset's own name for one; any capitals): typed on the card it is refused with **Name in use** and the card keeps its name, and a new card skips it (DESTINATION 05 when a show destination is called DESTINATION 04; build 16kz-refresh). A show saved before this was one library per page: it opens with the lists merged into one. Two pages that held the *same* card end up with one card and both pages' tiles on it. Two cards that share a name but differ in any way — resolution, size, cable type, cable colour — are **both kept**, and the second is numbered ("RECORD DECK 2"), with each page's tiles on the card it was made from: nothing you made is lost. Nothing is marked unsaved by the merge alone.

<!-- 16lv-names -->**Since build 16lv-names a tool's name follows the card rule** (two rows of at most 12 characters at the bar's own size, smaller only when a row is wider than the room, … when it is cut, the whole name in its tooltip; the picture without an image shows one row): GENERIC / ROUTER, MAIN / PRODUCTION…. The 16lc rules below (three lines, 11 px, mid-word) are what came before.

<!-- 16ld-tools -->**Every tool's header (build 16ld-tools).** A router, a switcher, a converter, a network switch and an I/O Patch page tile have a title bar 88 tall (a converter keeps its 44; build 16lc-picsize): on the left the **pencil** first, then the name beside it, centred in the bar, in the bar's own letters (a long name wraps onto a second line, and on every tool but a converter onto a third (build 16lc-names, Omar: "doesnt the bigger header allow verbiage to be on 2 lines now?"): it breaks only between words; a word too long for the line breaks after its hyphens (NETGEAR / M4250- / 26G4F), and a word still too long makes the name smaller, down to 11 px, instead of breaking in the middle of the word; only a name too long even then ends in … and shows in full in its tooltip when you point at it (its words stay whole, at 11 px); <!-- 16lc-midword-fix --><!-- 16lc-onlyword -->only a word too long for the line even at 11 px is split in the middle, as a last resort (build 16lc-midword, Omar: "Break mid-word as a last resort — only when a word can't fit even at the smallest size, split it anywhere onto the empty lines, the way v0.8.1 did."): the name is then drawn at the bar's own size, or as much smaller as its other words need to stay whole (build 16lc-onlyword, Omar: "Split only the word that can't fit"), broken between words where it can, and only that word fills its line to the last letter that fits and goes on on the next line, three lines at most, the rest ending in … (CORE_SW_01_STAGE_LEFT_RACK_A on the network switch: CORE_SW_ / 01_STAGE_ / LEFT_RAC…; BLACKMAGIC CORE_SW_01_STAGE_LEFT_RACK_A there: BLACKMAGIC / CORE_SW_01 / _STAGE_LE…, a little smaller; a word with a hyphen that fits a line, such as MD-HX_AJA, stays whole; on paper, with a little more room, it is fitted again and CORE_SW_01_STAGE_LEFT_RACK_A prints whole); a converter's name keeps one or two lines; on paper the … stays only when the whole name cannot fit there either); on the right a **picture** the size of a tile's picture (110 × 62; build 16lc-picsize, Omar: "they should match the image size of the tiles, the converters being this current smaller size it fine"); a converter keeps the small one, half that (55 × 31; build 16ld-fix2), so its name keeps its room. On the 300-wide network switch the name has 109 px beside the pencil: a long name such as NETGEAR M4250-26G4F shows whole there on three lines (build 16lc-names; it ended in … in build 16lc-picsize); on paper, where there is no pencil, it has a little more room and is fitted again there (NETGEAR / M4250-26G4F on two lines). Click the picture to upload your own image (a logo, a photo of the unit) and click it again to replace it at any time; the × on a hovered picture removes it (one Undo step each, Save lights). A name you are still typing is kept when you click the picture or its ×. Drag the picture to move the tool, as you drag a tile; only a click without a move uploads. With the keyboard, Tab to the picture and press Enter (or Space) to upload, and Tab on to its × to remove the picture. Without an image the picture shows the tool's name. The **whole bar** is painted in the tool's colour: the image's main colour when there is one; otherwise a colour from the Wire palette picked at random when you add the tool (a tool added before this build shows a colour worked out from it, the same every time, so opening an older show changes nothing and does not light Save). The name and the pencil turn white or black, whichever reads better on the bar. A router's and a switcher's pencil opens the size window, as before; a converter's and a switch's pencil puts you in the name. Rows, ports, counts, cables and the tile's width are unchanged; the rows and their points sit lower by what the bar grew (32 on a router or switcher, 44 on a network switch; a converter's are where they were), and every cable meets its row. **A show saved before these pictures grew** (v0.8.0 or older) opens with every tile where it was, except a tile that a taller router, switcher or network switch would now cover: the first time its page is drawn, that tile moves down to 40 under the tool, and a tile it would then cover moves the same way (build 16lc-picsize). A tile still clear of the taller tool stays, even a close one. A hand-drawn cable that would then run through a tool that grew or a tile that moved goes back to its automatic path. No Undo step, and Save does not light, also when the page is first drawn by a click (the Advanced switch, a page tab, the Look Book's Export; build 16lc-fix). A tool saved by a test build with a taller bar counts as v0.8.0 drew it (build 16lc-fix). Simple's Generic Router's colour and picture go to Advanced page 1 when page 1 is built; a logo added to it later stays on Simple.

**Router (video hub).** Left half: inputs (# · Source · ID). Right half: outputs (Destination · ID · #). The numbered keys in the middle are the matrix panel:
1. Press an **Out** key (it blinks).
2. Press an **In** key. The route is made and the small number on the Out key shows its input. Either order works.
3. The same pair again clears the route. The same key again, or Escape, cancels the blinking key.

One input can feed many outputs; an output has one input. The routed source's name and ID follow through the output to whatever is cabled to it.

**Switcher.** The same tile without the matrix keys.

**On both:**
- **Name cell** follows what is plugged into the row. **ID cell** follows the point it is plugged to (PRIMARY, OUT 2, BKP, In 3) until you type your own; typed ID text stays through re-plugs, and clearing the box hands it back to automatic. <!-- 16la-ip -->Since build 16la-ip an ID cell you have not typed in shows the IP address of the source feeding that input, or of the destination or AUX on that output (the first IP address in its I/O Patch note, 8.2; a source's address typed in Details wins), after the automatic ID (build 16la-fix: "OUT 1 · 192.168.0.1", "BKP · 192.168.0.1", "PRIMARY · 192.168.0.1" for a port label typed on the source tile; just the address where the cell had no ID), drawn smaller when the column is too narrow for the whole text; the tooltip reads the same. It is shown, never written into the show: it follows the note, prints on the Wire sheet and the Look Book, and an ID you type always wins (clear it and the IP is back). The router of the Simple drawing shows the address too, in an ID cell you have not typed in (6.3). **Tab** in an ID cell goes down the column, Shift + Tab goes up. Tab after typing in any other box moves to the next box.
- **+ In / + Out** at the bottom add a row. **×** at the end of a row removes it (refused while a cable is on it). The **pencil**, first on the left of the title bar (build 16ld-tools), reopens the size window for a bulk resize. A tile that grows pushes the tile stacked under it down.
- Title and subtitle are yours to type. The default router subtitle keeps up with the real size until you replace it.

**Converter.** In and Out port lists, a **cable type** (the menu of 6.2, "Custom…" included: a typed connector belongs to that port) and a name on every port, **+ In / + Out** at the bottom, **×** on a free port. A cable leaving a port takes that port's colour and pattern. Growing it pushes the tile below it down.

**Switch (network).** One list of ports, Ethernet by default; every port is in and out. **+ Port** adds one. A port you have not named shows the IP address of the source, destination or AUX cabled to it (a hand-made destination's or AUX's own IP too, build 16la-fix; build 16la-ip, the same rule as the ID cells: shown, not written, printed, and a name you type wins).

**I/O Patch page tile.** Any I/O Patch Advanced page that has rows appears at the bottom of I/O Tools. The tile arrives with every input and output already named, is named after the patch page (locked, rename it in I/O Patch) and keeps the page's rows. It never lands on top of another tile. <!-- 16ld-tools -->Its lock sits where the other tools have their pencil, and since build 16ld-tools it has the "IN · OUT" band under its title that every router tile has (it had none, so its rows sat one row above their points and a cable met the row above its own).

### 7.3 Cables

- **Draw**: drag from an output dot to a destination tile, a router / switcher row or a converter port. Cables are always right-angled and hop where they cross.
- Dropping on a router or converter body lands on the row under the pointer. The same cable twice is ignored. Dropping on empty canvas does nothing.
- <!-- 16lb-simple -->**Output to input only (build 16lb-simple).** A cable runs from an output (a source's output dot, a router / switcher OUT row, a converter's or network switch's output port) to an input (a destination's or AUX's input or backup point, a router / switcher IN row, a converter's input port). A cable end let go on a point of the same kind does not attach: nothing changes and a warning by the pointer says so for about three seconds ("PPT A OUT can not connect to OUT 3", "LEFT LED IN can not connect to CENTER LED IN"). Before this build an input drawn onto another destination made an input-to-input cable, and an output let go on a router's OUT dot landed on that row's IN side.
- **Select**: click a cable. It shows a white handle on every straight run: drag a handle to move that run. **Double-click a handle** to reset the route.
- **Move an end**: drag a plugged input port to another port. **Option-drag** an output dot to move the source end.
- **Delete**: select it and press Delete or Backspace, or **double-click the cable**. (Double-clicking a cable deletes it; it does not reset its route.)
- **Colour and pattern** come from the cable type: the output point's own type first, then the source's, then the converter port's. A cable that still has no type of its own takes the type of the custom destination or custom AUX it lands on.

### 7.4 Select, move, align

- Click a tile to select it. **Shift-click** adds or removes tiles. **Drag on empty canvas** draws a selection box. Drag any selected tile and they all move.
- **Delete / Backspace** removes the selected tiles with their cables, including a backup cable. While Wire is open these keys never reach Video Presets behind it.
- **Align tool**: with a selection, a palette offers Left / Center / Right, Top / Middle / Bottom (two or more tiles), Distribute Horizontally / Vertically / Evenly (three or more), **Clean up columns** and an Undo button. Drag the palette by its header; double-click the header to dock it. Clean up columns does not move converters or network switches.
- **Reset Layout** (page bar) tidies the Advanced page into three columns, sources · routers and switchers · destinations and AUX. One Undo step; it does not touch the Simple layout.

### 7.5 Export

As 6.5. Every page that has something on it prints as its own sheet with the page name large in the upper left corner (SIGNAL FLOW when the page still has its default name, such as Page 2), the title block and the cable colour key; the empty spare page is skipped. Edit buttons (+, ×, pencils, handles, a tool picture's upload icon and ×) never print; a tool's coloured title bar and its picture do (build 16ld-tools).

### 7.6 Common jobs

**Add a router between the sources and the switcher**
1. I/O Tools › 10×10 Router (or Custom router…).
2. Drag the input end of a source's cable from the switcher row to a router In row.
3. Draw a cable from a router Out row to the switcher row.
4. Press the Out key, then the In key. The switcher row now reads the source's name through the router.

**Primary and backup to a projector**
1. Cable the primary to the destination tile.
2. Drop the backup source on the same tile. The BKP point appears and takes it.

**A laptop with two feeds**
1. Press + on its tile, then Aa.
2. Type MAIN and BACKUP.
3. Select the tile and give OUT 2 its own cable type in Details.

**A converter in line**
1. I/O Tools › Converter…, 1 in, 1 out.
2. Set 12G-SDI on the In port and HDMI 2.0 on the Out port.
3. Cable source › In, Out › destination. The cable changes colour at the converter.

**A second room**
1. Open the spare page and rename it.
2. Drag the tiles it needs. It prints as its own sheet.

### 7.7 Limits

- 25 pages. Six output points per source tile. 64 rows per side on a router or switcher, 64 ports on a converter or switch.
- A destination or AUX takes two inputs: primary and backup.

---

## 8. I/O Patch

The I/O Patch is the engineer's patch sheet: every source and every output with its connector, machine or device type, resolution and notes, plus a red flag when a connector cannot carry the resolution. It fills itself from the show you built in Video Presets. It exports to Excel as your patch book.

Two views, chosen at the left of the page bar:

- **Simple** follows the show. Every source used in a preset (layers, backgrounds, AUX content) and every destination, AUX / DSM and multiviewer is already there, one card each. You add the engineering detail.
- **Advanced** is a patch-book builder with pages. Page 1 is the show; pages 2 and up are free sheets for a breakout room, a rehearsal rig or a rental sub-list.

### 8.1 The page bar

| Control | What it does |
|---|---|
| Simple / Advanced | Switches the view. The first time you open Advanced, page 1 is built from the show. Neither turns Save gold. |
| Page tabs (Advanced only) | Click to open a page. Double-click to rename it (Enter keeps the name, Escape cancels). On the open tab: the copy icon duplicates the page, the × closes it (a page with rows asks first). The open tab reads white, number, name and icons, on its lifted pill; the other tabs grey (build 16lc-picsize; Wire's page tabs too). |
| Export | Writes the Excel patch book (chapter 9). It has the look of Wire's Reset Layout (build 16lc-picsize). |

### Simple is a card grid (build 16ky)

<!-- 16ky-iogrid -->Simple shows the patch the way a Blackmagic Videohub shows its sources and destinations: a grid of cards, **four across** on a window 1440 px wide or wider (three below that, two below 1100 px, one on a very narrow window; the page never scrolls sideways). The cards sit in four sections, in this order, each with its own title in white and an icon in its own colour: **Sources** (blue), **Destinations** (orange), **AUX / DSM** (amber), **Multiviewers** (yellow). I/O-only destinations are cards of the Destinations section, after the others (the I/O Excel still lists them after the AUX rows, as before).

<!-- 16la-wire-mv -->**The + Add cards end every section and complete its last row (build 16la-wire-mv)**: after a section's cards come its **+ Add** cards, as many as the last row has room for (ten sources four across: two full rows, then two sources and two **+ Add source** cards). A last row that is already full gets a new row of them, and a section with no card shows one whole row of them (no note under it since build 16la-colour-mv). <!-- 16la-colour-mv -->**Each + Add card is an outline of its section's card (build 16la-colour-mv):** an empty picture box (on the left for a source, on the right for a destination, AUX or multiviewer, like the cards beside it), empty boxes where the resolution and cable type sit, an empty colour bar and shuffle square (not on a multiviewer's), the grey line with Reset, trash and an empty number, and "+ ADD SOURCE" (with a pencil) / "+ ADD DESTINATION" / "+ ADD AUX" / "+ ADD MULTIVIEWER" where the name sits. It is drawn dim and lights its edge in the section's colour under the pointer or the keyboard; the whole card is one button (the outline itself does nothing on its own), and its description is its tooltip. How many there are follows the columns the window shows (four, three, two or one), so a wider or narrower window fills the row again by itself. Each one adds ONE, where the section ends: **+ Add source** (an I/O-only source, 8.3), **+ Add destination** (always a real 1920×1080 destination at the end of the canvas, in every preset, Wire and the Excel, build 16ky-r2b; an I/O-only destination is made on Advanced page 1, 8.5), **+ Add AUX** (a 1920×1080 AUX output, named with its number or the next free number: AUX5 when AUX4 is taken, build 16kz-answers) and **+ Add multiviewer**. Each is one Undo step and turns Save gold. The new card takes the place of the first + Add card: it is the last of its section (a new destination is the last of the destinations: I/O-only destinations, made on Advanced page 1, keep their cards after it, as before). <!-- 16la-fix -->The outline replaces the + box build 16kz-fix kept on the left of every + Add card: only a source's + Add card has its (empty) picture box on the left, like the source cards beside it.

**A card is the card Wire draws for the same source or output** (6.2): the picture (the name on its colour until you click it and upload your own; the × on a picture removes it), the CABLE chip, the colour swatch and the shuffle under it, the name, the resolution box with its ▼, and the Cable Type ▼. What you change there is the same fact in Wire. An I/O-only destination's or AUX's card shows its name on a dim cyan tile marked **I/O ONLY** and takes no picture of your own and no colour; in Wire it is in Advanced's lists only (7.2, Custom tiles). A multiviewer's Wire card is in Wire's Multiviewers list (build 16la-colour-mv, 6.2); its card here shows one of four **multiviewer pictures** (build 16la-wire-mv; the first is the 2 + 8 multiview of build 16ky-r2b, preview and program over eight small windows). A new multiviewer gets one of the four at random; a click on the picture (or Enter / Space when it has the focus) shows the next one, 1 → 2 → 3 → 4 → 1, each one Undo step that turns Save gold, with no window to pick from. It takes no picture of your own and no colour, and its name is on the card's name line. On every card the Simple patch adds its own controls on the grey line at the bottom: **Reset** and **Trash** at its right end, the red bandwidth pill when the cable cannot carry the resolution, and the card's number (S1, D1, A1, IO, MV1).

<!-- 16kz-refresh -->**Sources in, destinations out (build 16kz-refresh).** A **source** card has its picture on the LEFT, as before. A **destination, AUX / DSM, I/O-only destination and multiviewer** card is mirrored: its picture is on the RIGHT, the name, resolution and Cable Type on its LEFT, and under the picture the shuffle comes first and the colour bar last (the card's outside edge). The picture itself is not mirrored (its text reads normally), the grey line at the bottom is unchanged, and everything works as before. The name on a picture is one row of at most 12 characters, ending in … when it is cut (DESTINATION…, DOWNSTAGE C…; the whole name is its tooltip); a row too wide for the picture is drawn smaller (build 16kz-fix); the name keeps clear of the upload mark.

<!-- 16ky-r2 -->**A card keeps it simple (build 16ky-r2): the name, the resolution and the cable type.** The **Type** (machine or device type) and the **notes** are not on a card: set them on an Advanced page (8.5), where every row has its Type and Notes columns. A Type or a note the show already has is kept as it is (hiding it on the card clears nothing), and the Excel and the Look Book print it as before. <!-- 16ky-r3 -->Since build 16ky-r3 the Type and the note you set on **Advanced page 1** for an item of the show are that item's own (8.5), and **Reset** on a card clears only what the card shows (the cable type, and a source's resolution).

<!-- 16ky-r2b -->**Each section's title (build 16ky-r2b)** holds its own **Set for all** row and, at its right end, **− Remove**: S0 in Sources, D0 in Destinations (the destinations and I/O-only destinations), A0 in AUX / DSM, M0 in Multiviewers. Each sets the connector and resolution of its own section's cards only (8.2). Remove opens a list of that section (Sources: the I/O-only sources; Destinations: the destinations and I/O-only destinations; AUX / DSM: the AUX / DSM outputs; Multiviewers: the multiviewers); picking one asks what its card's trash asks and removes it the same way, one Undo step.

| On the card | What it is |
|---|---|
| Name | Click it (or the pencil on a source) and type; Enter keeps it, Escape puts the old name back. The ▼ next to it is the name library ("Type your own name…", the names in the show, common names). |
| Resolution box and ▼ | Type a size (1920x1080, 1920 × 1080) and press Enter, or pick it from the ▼ (the Resolution menu of 8.2, "Custom resolution…" reads CUSTOM… on the card). A source also takes any text or an empty box; an output keeps a size. |
| Cable Type ▼ | The Connector menu of 8.2 (Custom… types your own right on the card). |
| Grey line | The red bandwidth pill (when the cable cannot carry the resolution) and the number. No notes: they are on an Advanced page. |
| Round arrow / trash | Reset and Trash of 8.2. |
| Picture, swatch, shuffle | Upload a picture (a source's, destination's or AUX's colour follows its picture; a destination / AUX since build 16la-colour-mv), pick a colour, or a random one. One Undo step each. <!-- 16mb-onecol -->A source's colour is the colour of its layers too, both ways (build 16mb-onecol). A Cable Type never changes it: it is the highlight around the tile (build 16mb-cablering, 6.2). |

**Keyboard:** Tab reaches every control on a card and in a section title, left to right (on a mirrored card: the name, its ▼, the resolution, its ▼, the Cable Type, the picture, the shuffle, the colour bar, then Reset and Trash; build 16kz-refresh). Enter or Space opens a menu (Alt+↓ too), ↑ ↓ walk it, Enter picks the lit row, Escape closes it; after a pick the focus stays on the same control. Enter on a picture opens the file picker; on a multiviewer's picture Enter or Space shows the next picture (build 16la-wire-mv). After a section's last card Tab reaches its + Add cards: Enter or Space on one adds one, and the keyboard stays on the section's first + Add card, where the next one will land.

### 8.2 The columns (same for sources and outputs)

An Advanced page (8.5) is the table these columns describe. In Simple the Name, Connector (the card's Cable Type), Resolution, Red pill, Reset and Trash are controls on the card (above); Type, Refresh and Notes are on an Advanced page only (build 16ky-r2; Refresh build 16kz-refresh).

| Column | How to use it |
|---|---|
| Picture and number | The row's small card picture (its colour or its uploaded picture, with the name on it; a multiviewer row shows its multiviewer's picture, one of four, build 16la-wire-mv; a row on a page of its own that names no multiviewer of the show shows the first), with S1, S2 … (sources), D1 … (destinations, AUX, I/O-only), M1 … (multiviewers) under it; hover it for both. It took the place of the S1 / D1 badge in build 16ky. On a Simple card the number sits at the right of the grey line: S1 …, D1 …, A1 … (AUX / DSM), IO (I/O-only), MV1 …. |
| Name | Type a new name and press Enter, or click the chevron for the list: "Type your own name", the names already in the show, then common names. On an output the list offers destination names only, and the multiviewer row lists multiviewer names (a multiviewer and a destination never share a name: a rename into a name another output has is refused, build 16kz-answers, 8.3; renaming one never renames the other). A destination or AUX / DSM renamed here is renamed in every preset: a name a preset was given for itself in an older show goes with that rename (build 16lc-vpaux). |
| Connector | Click for the cable menu. It starts with "Custom…" and "— Clear —", then the connectors you typed yourself, then the HDMI family, DisplayPort / DVI / USB-C, 3G / 6G / 12G-SDI, NDI, ST-2110, SRT / RTMP / RTSP, Fiber, SFP, Dante, MV, Ethernet, Genlock, LTC. "Clear" empties it. "Custom…" turns the cell into a box: type your own connector (LEMO, opticalCON) and press Enter or click away. It is kept exactly as you typed it (the I/O Excel, the Look Book and Wire print it that way), is one Undo step, is remembered and is offered in every Connector menu from then on. On a row that already has one, the box opens with it, so a typo is fixed right there. Typing the name of a connector that is in the list (HDMI, 12G-SDI) picks that one. Escape, or leaving the box empty, puts the cell back and changes nothing. A source's tile colour in Wire follows the cable you pick; a connector you typed has no colour code, so its cable is drawn in grey. |
| Type | (An Advanced page; a Simple card has no Type since build 16ky-r2.) The menu starts with "Custom…" and "— Clear —", then the names you typed before, then the list. Sources: PC, Workstation, Mac, Camera, PTZ, Media Server, Switcher, Teleprompter. Outputs: LED, Projection, Monitor, Stream; on Advanced page 1 the row of a screen of the show also offers **Backdrop**, last, after Stream (build 16kx; on page 1 since build 16ky-r3, 4.3.1): it always asks first and says what happens (build 16kx-r3), names it BACKDROP, and the backdrop then leaves the I/O Patch, its page-1 row too (AUX / DSM, multiviewer, I/O-only, hand-typed and Set-for-all rows, and pages 2 and up, do not offer it). "Custom…" turns the cell into a text box; the name you type is remembered and offered in the menu from then on (the ▼ next to the box opens the menu again, with the name in the box highlighted, build 16kw-r3fix). "— Clear —" empties the type, a typed name too (one Undo step). In the Set-for-all row, "Custom…" asks for the name once and gives it to every row. |
| Resolution | Click for the list. It starts with "Custom resolution…" (opens the calculator, 8.4) and "— Clear —" (empties a source's resolution; on a destination, AUX / DSM, I/O-only destination or multiviewer row it is greyed out and cannot be picked, because an output's resolution is its size: hover it and it says so), then the sizes already used in the show, then Standard HD, UHD / 4K, DCI, ultra-wide, 5K and up, LED wall sizes, SD. |
| Refresh | (An Advanced page, build 16kz-refresh; a Simple card has none.) The frame rate in Hz, between Resolution and Notes. Its menu starts with "Custom…" and "— Clear —", then 23.98, 24, 25, 29.97, 30, 50, 59.94, 60, 120. "Custom…" turns the cell into a box: type a positive number with up to 3 decimals (47.952; "59,94" and "60 Hz" are read as 59.94 and 60) and press Enter or click away; anything else is refused with **Not a refresh rate** and nothing changes; after OK (or Escape) the cursor is back on the Refresh cell (build 16kz-fix). It shows as the number (59.94). One Undo step, Save turns gold. On page 1 a show item's rate is its own (8.5); the I/O Excel prints it after Resolution and the Look Book next to the resolution (chapter 9). |
| Red pill | Lights up between Refresh and Notes when the connector cannot carry that resolution (3840×2160 on 3G-SDI, for example). Hover it for the reason. With no refresh rate it compares pixel count with the connector, as before. With a refresh rate it compares width × height × refresh with what the connector carries at the rate its cap assumes (HDMI 1.4, 3G-SDI 1080p60; 6G-SDI 2160p30; 12G-SDI, HDMI 2.0, DisplayPort, HDBaseT 2160p60; HDMI 2.1 4320p60; DVI 1920×1200 at 60): 3840×2160 at 60 on 6G-SDI is red, at 30 it is not; 1920×1080 at 120 on 3G-SDI is red (build 16kz-refresh). A Simple card's pill counts the item's own rate. Bit depth is not stored per row. |
| Notes | (An Advanced page; a Simple card has no notes since build 16ky-r2.) Free text. The cell is narrow and shows the start of the note (… when it is cut, the whole note in its tooltip); a click on it, or Enter / Space when it has the focus, opens a box right under it (above it when there is no room below; it never covers the cell) with the whole note. Enter or a click outside keeps it (one Undo step when it changed), Escape puts back what was there (build 16kz-refresh). The box is as tall as the whole note (as far as the window allows; only a longer note scrolls inside it) and grows as you type. A note is one line: Shift+Enter keeps it like Enter, and a pasted line break becomes a space (build 16kz-fix). A source row holds the source's own note and a destination row the destination's: a source that is a background on a destination no longer shows or rewrites that destination's note (decision 30, 2026-09-22). |
| Reset (round arrow) | On a Simple card (build 16ky-r3): asks, then clears only what the card shows, the **Cable Type** and, on a source, the resolution; the name, the type and the notes stay (the window says so; an I/O-only destination's card clears its cable type straight away, as before). On an Advanced row: clears connector, resolution, refresh rate and notes straight away (8.5). When they are already empty nothing changes: Save stays as it was and there is no Undo step. |
| Trash | <!-- 16lo-delwin -->Asks in the grey delete window, the same on every page (build 16lo-delwin, Omar: "grey for the delete window"): **Everywhere**, then **Video Presets**, **I/O Patch** and **Wire**, with the page the trash is on ticked (here: I/O Patch). The line under the ticks says what will happen. **I/O Patch** takes it off this page, the I/O Excel and the Look Book's I/O pages: it stays in its presets and on Wire and keeps its number (the page skips it), and **+ Add** in its section puts it back. **Video Presets** empties every layer, background and AUX box that uses a source (it stays here as an I/O-only source unless I/O Patch is ticked too); a destination or AUX leaves the canvas and every preset and stays here as an I/O-only destination or AUX, keeping its Wire tiles (<!-- 16ls-vponly -->build 16ls-vponly, Omar: "if am looking just for video preset thing its just going to be deleted in video preset"); with I/O Patch ticked too it leaves this page and Wire keeps it as a hand-made card. A backdrop is only in Video Presets: Video Presets takes it out of the show. The window keeps one size whatever you tick (<!-- 16ls-delsize -->build 16ls-delsize). **Wire** takes its tiles and cables off every Wire drawing; its card stays in Wire's list to drag back. **Everywhere** takes it out of the show and the numbers after it move up one; nothing stays behind as a NOT IN THE SHOW row. One Undo brings it back. A multiviewer's trash deletes it at once, without the window. <!-- 16lp-wirecards -->An I/O-only destination's or AUX's trash asks too (build 16lp-wirecards): **Everywhere**, **I/O Patch** and **Wire** (it is not in Video Presets); the I/O Patch is its home, so ticking it ticks Wire too and it leaves the show; **Wire** alone takes its tiles off every Wire drawing. The only screen left (every other destination a backdrop, or none) cannot leave Video Presets: the window says why (4.3.1, build 16kz-refresh). |

<!-- 16la-ip -->**An IP address in the note (build 16la-ip).** Set a row's Connector to **NDI**, **ST-2110**, **Dante** or **Ethernet** (on a Simple card, with a Set for all, on an Advanced row of any page or on a Wire card) and its note gets the show's next free IP address, in the same Undo step, with Save gold: 192.168.0.1, then 192.168.0.5, .10, .15 … .250, then 192.168.1.1, .5 … and so on. It is one count for the whole show: an address already in any note (any row, any page) or typed in Wire's Details is skipped, and a Set for all gives every row it sets its own, in card order. A note that has text keeps it after the address (192.168.0.5 · Stage left); a note that already holds an IP address gets nothing, nor does a source that has its own address in Wire's Details. The address is ordinary note text: change it or delete it like any note (on page 1 it is the item's own note, so the Look Book and every Excel tab print it). Fiber, SFP and the other connectors add nothing, changing the connector away from IP leaves the note as it is, and back to IP adds nothing while the note still holds an address. A show you open is never changed: rows set to NDI before this build keep their notes. A custom source of Wire Advanced has no note: the address becomes its own IP (Details). Wire reads the first address in a note as that item's IP (7.2).

<!-- 16mb-cablering -->**A cable type is a line around the tile, not a colour (build 16mb-cablering).** A Connector picked for a source, a destination, an AUX / DSM or a multiviewer (on its card, with a Set for all or on its Wire card) draws a line in that cable's colour around its tile: on its card, on its Wire card, around its tile in the Wire drawing and on the printed Wire sheets. A Connector picked on an Advanced page belongs to that page, page 1 too (only Type, refresh rate and notes are the item's own there): it draws the line on that row's little picture. The item keeps its own colour, which only an uploaded picture's main colour, the colour bar or the shuffle change: the last one wins. "— Clear —" takes the line away. A show you open keeps the colours it has. (Before this build a pick recoloured the item.)

**The menus match (build 16kw).** Connector, Type and Resolution (and on an Advanced page Refresh, build 16kz-refresh) all start the same way: "Custom…" first, "— Clear —" second, then the list. That is true on every row, in the Set-for-all rows and on the Advanced pages. Each opens at its top, so "Custom…" and "— Clear —" are always the first thing you see, with the current value highlighted in the list; a value further down (USB-C, LTC, a small resolution) is a scroll down (build 16kw-r2). On an output (a destination, AUX / DSM, I/O-only destination or multiviewer, on its row, in the outputs' Set-for-all row and on the Advanced pages) the Resolution menu's "— Clear —" stays second so the menus still match, but it is greyed out: an output's resolution is its size. A source's Clear works as before. Wire's Cable Type menus read the same way (6.2). A menu with no room under its box and no room above it opens on the side with more room, a little shorter, so it never covers its box.

**Set for all.** In Simple every section has its own row in its title (build 16ky-r2b): S0 (sources), D0 (destinations and I/O-only destinations), A0 (AUX / DSM outputs) and M0 (multiviewers), with Connector and Resolution (the Type is set on an Advanced page, build 16ky-r2); each shows once its section has a card and sets only its own section's cards. On an Advanced page it is the first row of each table (S0 / D0 / M0); on **Advanced page 1** the AUX / DSM rows have their own row, **A0**, just above the first of them (build 16kz-answers). It sets the connector, type, resolution or refresh rate (an Advanced page, build 16kz-refresh) of every row under it in one go. One Undo step takes the whole change back. On Advanced page 1 D0 sets the destination rows (the screens, the I/O-only rows and the rows you typed) and A0 the AUX / DSM rows (the rows copied from the show's AUX / DSM outputs), each one Undo step; on pages 2 and up, which are your own lists, D0 sets every row of the Destinations table (build 16kz-answers). M0 sets the multiviewers. Type › "Custom…" and Connector › "Custom…" in this row ask for the name once, in a box in the row itself: Enter gives it to every row (one Undo step, and the name joins the menu); Escape, or leaving the box empty, puts the menu back and changes nothing. "— Clear —" in this row empties that column on every row (one Undo step); in the outputs' Resolution menu it is greyed out, as on every output row. The Set-for-all rows on an Advanced page work the same way.

### 8.3 Sources, destinations, multiviewers

**Renaming a source** here is a rename everywhere: every preset layer, background and AUX, the library, Wire, and Advanced page 1. A name that is already in the show is refused with a message (**Name in use**). Renaming a destination or AUX here changes its name on the canvas and in the preset table too.

**An output's name is its own too (build 16kz-answers).** A destination (a backdrop too), AUX / DSM, I/O-only destination or multiviewer renamed into a name another output already has (in any capitals; a preset's own name for another output counts) is refused the same way: **Name in use** says who has it, and the box reads its old name again (Escape puts the old name back as well). That holds on its card (typed, or picked from the name ▼), on Advanced page 1 (a row that mirrors a show output; a row you typed yourself and pages 2 and up are your own lists), in the Video Presets (the table's name box, AUX Properties' name) and in Quick Setup / Edit Show Info (when you leave the box, and again at Build My Show / Update Show). A show that already has two outputs of one name opens as it is; only a new rename into a used name is refused.

**A source and an output never share a name** (<!-- 16ls-onename -->build 16ls-onename, Omar 2026-10-18: "One name, one item"). A source cannot take a name a destination, backdrop, AUX / DSM, I/O-only destination, multiviewer or hand-made Wire output card has, and an output cannot take a source's name, in any capitals, wherever the name is given: a card's name box here, a row typed on Advanced page 1 (it makes the show's I/O-only twin; pages 2 and up are your own lists), the Video Presets table and layer panel (its quick labels too: GFX A, IMAG …), the Custom window, an AUX box, a BG name, the Video tab and Wire. **Name in use** says which one has it. New names skip the other kind's too: + Add source, + Add multiviewer, a new destination or AUX, an imported file (CENTER LED.png becomes CENTER LED 2 when a destination is CENTER LED) and Wire's hand-made cards. A name that is already a source can be used again anywhere; a show that already has a source and an output of one name opens as it is.

**+ Add source** (the + Add cards at the end of Sources) adds an I/O-only source, named after its number in capitals (SOURCE 12 when it lands at S12, or the next free number; build 16lc-vpfinish, capitals since 16lc-vpcards-fix): it is on this sheet, in Wire and on Advanced page 1, <!-- 16lc-vpvideo -->and since build 16lc-vpvideo in Video Presets too (Simple's content lists, Advanced's All Sources), so a preset can use it; it is not added to the library. Use it for a backup machine, a spare media server, a record deck. <!-- 16lo-addback -->When something is off this page (build 16lo-addback), **+ Add source**, **+ Add destination** and **+ Add AUX** open a short list instead: **New source** (or destination, AUX) first, then what is off the I/O Patch with its number; a pick puts it back. **Remove** in the Sources title lists only the I/O-only sources no preset uses, numbered as their cards are (S14, S19 …; build 16kz-answers); a pick asks in the delete window, as every trash does (build 16lo-delwin).

**Numbers** <!-- 16lo-srcorder -->(build 16lo-srcorder, Omar 2026-10-17). Every source has an S number, every destination a D number, every AUX / DSM an A number. A source's S number is the order it was made in (a name on a layer, a background or an AUX box, + Add source, a file, a page-1 row), kept with the show: **renaming it keeps its number**, a new source goes at the end, and a source keeps its number while it is on any page (Video Presets, I/O Patch, Wire). When it is gone from every page, the ones after it move up one (S1 S2 S3 S4: S3 goes, S4 becomes S3). This page skips the number of a source taken off it (8.2 › Trash). A show saved before build 16lo opens with the numbers it showed. A destination's D number is its place among the destinations (a backdrop has none), an AUX's its place among the AUX / DSM outputs; a deleted one closes the gap. Every card shows its number (here, on Wire and on Video Presets › Advanced), and the I/O Excel, Wire Simple's router and the Look Book use the same one. The number box is shown, not typed in.

<!-- 16lo-nopairs -->**Nothing pairs by itself** (build 16lo-nopairs, Omar 2026-10-17: "only have the user make the primary and back up option but source numbers stay the same"): typing PBP A or GFX A makes no B, and names ending A / B do not pair on their own. Pair a backup in the Backup window (8.5); pairing never moves a number or a row. A pair the app made in an older show stays a pair (Backup of PBP A shows as the B's type, on the page's Excel sheet as P / B and on a Wire tile built from the page): unpair it in the Backup window or delete the B like any source; it stays gone.

Destinations and AUX outputs are added in Video Presets (or with + Destination in the top bar) or here, with **+ Add destination** and **+ Add AUX** (build 16ky; since build 16ky-r2b + Add destination always adds a real destination, and an I/O-only destination is made on Advanced page 1 <!-- 16lp-wirecards -->or with Wire's + (7, Custom tiles; build 16lp-wirecards), which also makes an **I/O-only AUX**: an IO card at the end of the AUX / DSM section that A0 sets and Remove in that title lists, printed as I/O AUX 1 … right after the AUX rows of the I/O Excel; like an I/O-only destination it is in Wire Advanced's lists but not in Video Presets or the Look Book; since build 16lc-vpcards + Add AUX makes it on in every preset, as the band's + does), and removed in Video Presets, with the trash on their card or with **Remove** in the Destinations or AUX / DSM title; the patch follows the Video Presets either way. A backdrop (4.3.1) is not in the I/O Patch at all: no row, no card, not in the I/O Excel, the Look Book's I/O page, Remove Destination or the pre-export I/O check, and the other destinations are numbered without it (LEFT LED D1, RIGHT LED D2; build 16kx-r3).

**Multiviewers.** Every show has one multiviewer (MV 1). **+ Add multiviewer** adds another; <!-- 16lp-nameclash -->when the name it would take (MV 2) is another output's (an I/O-only destination called MV 2), a window asks which one gets the name and what the other one is called, the next free name filled in; one Undo step, and Cancel adds nothing (build 16lp-nameclash, Omar 2026-10-17: "we should just asked which one get the new name and what do they want to change the old name out too"); **Remove** in the Multiviewers title opens a list to pick from. Multiviewers live only here and in the Excel export, never on the canvas; since build 16la-colour-mv you can drag one into Wire (the Multiviewers list, 6.2). Each card shows its multiviewer's own picture, one of four: a new multiviewer gets one at random, a click on the picture shows the next (build 16la-wire-mv). A show saved before build 16la-wire-mv gives each of its multiviewers a random picture the first time it is opened (or its draft restored) and then asks to be saved: Save turns gold, and the picture is kept with the show from then on. The three example shows come with theirs (each drawn at random once, for build 16la-wire-mv: General Session 3, Awards Night 1, Town Hall 3) and open without asking. M0 in the Multiviewers title sets their connector and resolution (build 16ky-r2b). Delete the last one and a fresh MV 1 comes back. Its name is a box like every other row: type a new name and press Enter (or click away). Advanced page 1 and the Remove MV list follow, it is one Undo step, and Escape puts the old name back.

### 8.4 Custom Resolution window (the bandwidth calculator)

Width, Height, Refresh (23.976 to 120 Hz) and 8 / 10 / 12-bit tabs. It shows total pixels, pixel rate and the bandwidth at 4:4:4 and 4:2:0, and a grid of connectors marked OK, tight or over for that signal. **Save** writes Width × Height into the row (the refresh rate and bit depth are for the calculation only). While Width or Height is blank or 0, Save is greyed out and a red line under the boxes says which one to fill in (the box is outlined too); the window never uses the browser's own alert box. Cancel, the ×, a click outside or Escape close it without saving.

### 8.5 Advanced view

**Pages**
- **Page 1 is the show.** It starts as a copy of the Simple patch under the show's name. A source you name there also appears in Simple (as an I/O-only row) and in Wire; a destination or multiviewer you name there appears in Simple, as an I/O-only destination, and in Wire Advanced's **All Destinations** list, and its IO row in Simple follows the page-1 row (connector, type, resolution, notes) the way its name does; a change made on that IO row in Simple is written to the page-1 row as part of the same edit, so the Video I-O tab and the page-1 tab of an exported workbook agree. Rows added on an Advanced page never change the Video Presets, and neither does a row removed there, unless you tick **Video Presets** or **Everywhere** in the delete window that the trash of a row copied from the show opens (8.2 › Trash).
- **A Type or a note on page 1 is the item's own** (build 16ky-r3). On a row page 1 copied from the show (a source, destination, AUX / DSM, I/O-only destination or multiviewer), a Type or a note typed, picked, cleared (— Clear —, the row's Reset) or set by page 1's Set for all is that item's own Type or note, in the same Undo step: the Look Book's Sources and Destinations pages, both tabs of the I/O Excel and the Video Presets Notes column show it. The other way too: a note changed elsewhere (the Video Presets Notes column) shows on page 1 the next time the I/O Patch draws. In a file where page 1 and the show disagree, the show's own value wins and page 1 shows it, so nothing the Look Book or the Video I-O tab prints changes by opening the file (only the page-1 tab can: it then prints the show's value). Page 1 changing the show is not a "Simple changed" to ask about. Rows you typed on page 1 yourself keep following their I/O-only row in Simple as before, and pages 2 and up keep their own Types and notes.
- **A refresh rate on page 1 is the item's own too** (build 16kz-refresh), exactly like the Type and the note: set on a page-1 row of a show item (picked, typed, cleared, Reset, Set for all), it is that source's, destination's, AUX / DSM's, I/O-only destination's or multiviewer's own rate, so the Look Book and both tabs of the I/O Excel show it. A source you named on page 1 yourself (its I/O-only row in Simple) carries its page-1 rate as its own too, both ways, so the Video I-O tab and its Simple card's red pill see it (build 16kz-fix). Pages 2 and up keep their own. It is saved in the show file; a file from an older build opens with none.
- **The keyboard** (build 16kz-refresh). Tab reaches every control of every row and of the Set-for-all rows, in reading order: the name and its ▼, the backup icon (sources), Connector, Type, Resolution, Refresh, Notes, Reset, Trash (whatever the row has), with the same focus ring as the Simple cards. Enter or Space opens a menu (Alt+↓ too) or the Notes box, ↑ ↓ walk a menu, Enter picks, Escape closes it and the cursor stays on its control; after a pick, or when the page redraws under a Tab (the Rows box), the cursor stays where it was going.
- **Narrow windows** (build 16kz-fix). Below about 1250 px wide the Name, Connector, Type, Resolution and Refresh columns narrow together (a long label ends in …), so every column, Reset and the trash included, stays in the window down to 1024 px, the app's smallest window. From about 1250 px the columns are as wide as in build 16kz-refresh.
- **The rows page 1 copied from the show follow the show.** A source, destination, AUX or multiviewer renamed in Video Presets (the layer panel's Source box in Advanced, the destination name in the table), in I/O Patch Simple or in Wire is renamed on page 1 too, with its notes. <!-- 16lp-p1rename -->The other way too (build 16lp-p1rename, Omar 2026-10-17: "just rename it not make a new card"): a new name typed over a copied row renames that item everywhere, its number kept, in one Undo step (before, page 1 made a new I/O-only card for the name); a name another source or output has is refused with **Name in use**. An item deleted with **Everywhere** or **I/O Patch** ticked (8.2 › Trash) takes its row with it; one taken off **Video Presets** alone keeps a normal row. One that leaves the show another way (a destination or AUX dropped by a lower count in Edit Show Info, a built-in content type such as PGM that is nowhere in the show any more) stays on page 1 the next time the I/O Patch draws, dimmed and tagged "not in the show": it keeps its connector, type, resolution and notes, never comes back to Simple as an I/O-only row, and is left out of the I/O Excel and the Look Book. The moment an item of that name is in the show again the row is a normal row again, notes and all. Only "Rebuild from Simple" and the row's own trash remove a dimmed row (a page copy leaves it out). Undo of the deletion brings the item back on the canvas and on page 1 in one step. Only rows you typed on page 1 yourself are yours to keep or delete; a dimmed row you rename by hand becomes such a row.
- If the Simple side changed since page 1 was built, opening Advanced asks once: **Rebuild from Simple** (replaces every row on page 1) or **Keep my page**. It does not ask when the only change is a Type page 1 already shows (build 16kz-answers); a note never asks. An item added, removed or renamed, a connector, a size or a resolution still asks.
- **A screen becomes a backdrop from page 1** (build 16ky-r3): its row's Type menu offers **Backdrop** after Stream (a real screen's row only); it always asks first and says what happens (build 16kx-r3). **A destination that becomes a backdrop** (4.3.1) loses its own row on page 1 and on every page copied from it (another item with the same name keeps its row), in the same Undo step, and Advanced does not ask about it. Made a screen again it is a new destination: Advanced asks the usual question above. <!-- 16kx-r2 -->
- **Page 1's rows are numbered by their place on the page** (build 16lc-vpcards-fix4, as before build 16lc-vpcards-fix): S1, S2 … down the Sources and D1, D2 … down the Destinations, the AUX rows counting on from there (with two destinations, AUX1 reads D3, not A1), here, in the backup window and on page 1's sheet of the I/O Excel (Destination 3).
- <!-- 16lq-ptabs -->**A long page name** (up to 32 letters) wraps to two lines in its tab, and the tab's copy and × stay in it; past two lines it ends in … and its full name pops up under the tab when you point at it (build 16lq-ptabs, Omar 2026-10-17: "if its to long it break into two row").
- **Pages 2 and up stand alone.**
- The last page is always an empty spare. As soon as a row on it holds something (a name, a connector, a note; a blank row does not count), a new spare appears (25 pages maximum). There is no "add page" button.

**Tables on a page**: Sources, Destinations and Multiviewers, each with its own Set-for-all row (page 1's Destinations table also has **A0** just above its AUX / DSM rows, build 16kz-answers) and the columns of 8.2; every row starts with its item's small card picture and number (build 16ky; a multiviewer row shows its multiviewer's picture, one of four, build 16la-wire-mv; a row on a page of its own that names no multiviewer of the show shows the first).

| Control | What it does |
|---|---|
| Rows box (next to the table title) | Type how many rows the table needs (up to 999) and press Enter. It adds blank rows up to that number; going down it only trims blank rows from the end, never a row with data. |
| + Add Source / + Add Destination / + Add Multiviewer | Adds one row and puts the cursor in its name box. |
| Reset | Clears connector, resolution, refresh rate and notes straight away. On page 1 the note and the refresh rate it clears are the item's own (build 16ky-r3; the rate build 16kz-refresh). |
| Trash | <!-- 16lo-delwin -->On page 1, a row copied from the show asks in the grey delete window with I/O Patch ticked, like the item's own card (8.2 › Trash; a multiviewer's row goes at once; build 16lo-delwin). A row you typed (with the I/O-only twin it made in Simple), or any row on another page, goes straight away. |

**Backups.** The two-arrow icon next to a source name is the backup mark. Grey: no backup; click it to open the Backup window. Lit: this source is a primary with a backup (hover to see which). Dim and not clickable: this row is a backup (hover to see of which; <!-- 16lp-backups -->it no longer has to sit under its primary, build 16lp-backups).

In the Backup window:
1. The top list shows every pair on the page, one line per pair; the × next to a pair splits just that pair.
2. Pick a **Primary** and a **Backup** from the two menus. <!-- 16lp-backups -->A backup is offered again for another primary, and a primary can take more than one backup (build 16lp-backups, Omar 2026-10-17: "i could have 10 machine all back up to one laptop thats playing logo"); a backup cannot also be a primary, nor a primary a backup.
3. Press **Pair**. One Undo step a pair; no row moves and no number changes.
4. A source missing from the page? Type it in the **Type a missing source** box under the list and press Enter, or use **+ Add source**. The box stays in view however many primaries the list holds (build 16lp-backups; before, it scrolled away past seven).
5. Close with the ×, Escape or a click outside.

<!-- 16lo-nopairs -->Nothing pairs by itself (build 16lo-nopairs): a pair is the one you set here. A backup's Type reads every primary it backs up ("PC · Backup of CAM 1, CAM 2, PPT A", build 16lp-backups).

### 8.6 Common jobs

**Patch a new show**
1. Build the show in Video Presets (or Quick Setup), then open I/O Patch.
2. In the Sources title's **Set for all** (S0) pick the house connector and resolution. Do the same in the Destinations (D0), AUX / DSM (A0) and Multiviewers (M0) titles.
3. Fix the exceptions row by row: cameras to SDI, the prompter, the stream AUX.
4. On **Advanced page 1**, set the machine type on each source and the device type on each output.
5. Clear any red pill.
6. Add Source for every backup machine that is not in a preset.
7. Export.

**Make PPT B the backup of PPT A in the patch book**
1. Advanced, page 1.
2. Click the two-arrow icon on PPT A.
3. Backup menu: PPT B.
4. Pair, then close. The Excel tab for page 1 now shows P and B.

**A sheet for the breakout room**
1. Advanced, click page 2, double-click the tab and name it.
2. Type the number of sources in the Rows box.
3. Fill the rows.
4. Export: the room gets its own tab.

### 8.7 Limits

- Rows cannot be re-ordered by hand.
- A show file saved by a build before this one cannot tell a row you typed on page 1 from a row that was copied from the show and whose item is already gone: such a row stays and comes back to Simple as an I/O-only row until you delete it there once. From the first draw on, the rows that are the show's own are marked and follow the show.

---

## 9. Exports and sending

Everything that leaves the building sits in the top bar and stays there whichever page you are on. **Export** holds Excel, Look Book and Send. Wire has its own Export button (6.5) and so does I/O Patch.

### 9.1 Look Book (the printable book)

1. Press **Look Book**. A window opens.
2. Under **Pages to include**, tick what the book should contain. <!-- 16lr-noneticked -->With nothing ticked, Export PDF makes nothing: **Nothing to export** says why and the window stays open (build 16lr-noneticked).
3. Under **Details**, tick what prints on the canvas pictures and tables.
4. Type a **Version** (blank = V1) and pick **Light · For Print** or **Dark · For Screen**. The Dark book prints every value readable (build 16li-print): the preset notes and the breakdown's BG detail in plain white, its crop / FX lines in a bright red and its AOI line in a bright amber (build 16li-fix); the labels keep their colours; the Contents heading reads like the other page titles.
5. Press **Export PDF**. The book opens in a new tab with the print dialog: choose Save as PDF, Letter, landscape. If the browser blocks the new tab the book is saved as a file instead and a message tells you so. <!-- 16lr-bookprint -->Every page prints full size (build 16lr-bookprint: a layer tag near a destination's edge made some books print every page at 90-96 %, with a grey strip along the right and bottom).

| Pages to include | What you get |
|---|---|
| Cover page | Show name, canvas size, number of presets / destinations / AUX, version, a notes box you can type in before printing, date. |
| Table of Contents | Every section with its real page number; each row is a link that jumps to the section. Long preset names are shortened here only. |
| Sources I/O reference | Every source on the I/O Patch with connector, name, type (a backup reads "Backup of PPT A"), resolution, notes. An I/O-only source that no preset uses is left out (one made with **+ Add source**, typed on Advanced page 1, or taken off **Video Presets** alone); it is in the I/O Excel. The Slot column prints each source's own S number, the one its card shows (before build 16lc-vpcards-fix it counted the printed rows). A source with a refresh rate prints it next to its resolution (1920x1080 · 59.94); with none the page prints exactly as before (build 16kz-refresh). |
| Destinations I/O reference | Destinations, AUX / DSM and multiviewers, same columns (a refresh rate next to the resolution, 1920×1080 · 59.94, only when set). |
| Per-preset pages | One block per preset: the notes, the canvas exactly as the program canvas shows it, the layer resolutions, AUX / DSM content and the destination breakdown: one column per destination with the BG line first, then L1, L2 … <!-- 16lh-bgtxt -->The BG line prints what the app shows (build 16lh-bgtxt): the BG's name, or for a BG without a name **Image** (a picture, also one put straight on the destination) or **Color #rrggbb** (a colour), the same words as the table's BG / Color cell and the layer strip; — only when no BG is set. A preset that does not fit on one page continues on the next with its header repeated. |
| Summary page | The whole show in one table: one row per preset, one column per destination, then the AUX / DSM table. Each cell's BG line reads like the breakdown's (name, Image or Color #rrggbb); a destination blended into a combined screen (not the master) prints only its own BG name there, as before. |
| Wire Diagram | The wire sheet with the cable colour key and the project block. **Wire view** picks Simple or Advanced. Simple prints the one drawing. Advanced prints one sheet per Advanced page that has something on it, in page order, each under the page tab's own name and with its own page number in the book; empty pages are skipped, and if no Advanced page was ever drawn you get the Simple drawing instead of an empty sheet. A page still called "Page 2" or "Page 3" keeps that name on the sheet header and in the contents, while the drawing frame's title block reads "Signal Flow" - the same substitution the Wire tool's own export makes, so the two exports of one page agree. |

| Details | Adds |
|---|---|
| Show AOI markers + dimensions | The AOI box on the canvas and an "AOI 1280x720" line in the breakdown, which ends in "X 423 Y 145" once the AOI sits off the destination's top-left corner (build 16mh). Greyed while AOI Overlays is off in Modifiers (off means off: no AOI prints then), with a note under it counting the show's AOIs that are not in effect. |
| Show Crop and layer FX | Under each layer: the mask per side in pixels with the visible size it leaves, then opacity, flip, border, shadow. Long lines wrap, nothing is cut. |
| Show Blend Zones | The overlaps on the canvas, a line per pair ("192 pixel overlap (10%)": the overlap along the blend, its width side by side, its height top / bottom, and that share of the smaller destination; build 16li-print) and the ultra-wide total of each blend group. A combined screen (4.4) prints as the canvas shows it whatever this tick says: one picture, the master's layers over every destination; in the Destination Breakdown a slave's column reads Blended with the master, the master's slot line its combined size, and Layer Resolutions leave the slave out. |
| Show Dead Space | The gaps on the canvas and a line per gap in pixels and feet. |

Three of the Details (AOI, Blend Zones, Dead Space) start the way your Modifiers menu is set; **Show Crop and layer FX** starts ticked when a layer in the show has a mask or an effect. **Version** is stamped on the cover and on the strip at the top of the contents and preset pages so an old printout is obvious. **Cancel**, the ✕, a click outside the window, or Esc close the window without exporting.

**What the window remembers.** Press **Export PDF** and your ticks, the Wire view, the version and the theme are there again the next time the window opens, whatever the Modifiers menu says by then. Close the window without exporting and your changes are forgotten. The window goes back to its first settings when you open another show, start a new one, or close or reload the app. None of it is stored in the show file.

Good to know
- The Look Book runs the same check the **cue-sheet Excel** runs, but only as warnings: the check opens before the Look Book
  window, lists what it found, and **Export Anyway** carries on to the window. - **The Look Book is never stopped by the check.** It runs the same show check
  show name (the book prints "Untitled Show" and the check says so). The cue-sheet Excel is still stopped by a blank name.
  The **Export** button on the I/O Patch page is a different check again, and nothing stops that one.
- The canvas on the preset pages follows the **Canvas** size in the top bar. When it no longer matches the destinations the check
  says so before the window opens; use MODIFIERS ▾ › Fit Canvas first, or the destinations past the canvas edge are cut, on paper
  as on screen.
- Clip settings (In / Out, loop, speed, level, fades, look) print on the BG line. A clip on a layer prints only its name and size. EDID notes are not printed anywhere.
- The Version box belongs to the Look Book window and is not stored in the show. The Excel cover and the Wire title block use **Project Ver** from the show info instead.

### 9.2 Excel (the cue sheet)

**Excel** in the top bar, and the **Export** button at the top-right of the Video Presets tab (Simple and Advanced), both write the whole-show cue sheet, `<show>_look_book.xlsx` (Send names the same sheet `<show> - Cue Sheet.xlsx` in the desktop app and `<show>_cue_sheet.xlsx` in a browser; <!-- 16lr-mailtext -->the desktop email calls it the cue sheet, build 16lr-mailtext):
- **Cover** tab: show name, "CUE SHEET", venue, the Show Dates, address, the Show Type ("SHOW TYPE: CORPORATE"), designer, version, from the show info. With Show Dates blank the date line prints the Date Created WITH its label ("CREATED SEPTEMBER 25, 2026"); with both blank it is empty. The I/O Patch Excel opens on the same cover.
- **Cue sheet** tab: one row per preset (P#, name, notes), one column per destination and per AUX / DSM in use. Each destination cell reads top to bottom: `BG: name (detail)` (a BG without a name reads `BG: Image` for a picture or `BG: Color #rrggbb` for a colour, as the table shows it, and `BG: —` when none is set; build 16lh-bgtxt), then `L1: name (visible size) · effects`, then `AOI: size @ position`. An AUX cell shows what feeds it in that preset. In a preset where destinations are one combined screen (4.4) the master's cell adds `Combined screen 3240x1080 (PJ 1 + PJ 2)` and a slave's cell reads `Blended with PJ 1`, greyed like a backdrop.

The **Export** button on the I/O Patch page writes `<show>_video-io.xlsx`:
1. **Cover**: the same cover titled "I/O PATCH".
2. **Video I-O**: the Simple patch, row for row in the screen's order, except the I/O-only destinations: on the screen they are the last cards of Destinations, here they come after the AUX rows. Its Type and Notes columns are the show's own, and since build 16ky-r3 they are the same as Advanced page 1's for every item of the show (a Simple card no longer shows them, build 16ky-r2: set them on page 1). Sources (Slot, Connector, Source Name, Type, Resolution, Refresh, Notes: the Refresh column since build 16kz-refresh, the item's own rate as a number, empty when none; a backup source's Type reads "PC · Backup of PPT A", as in the Look Book), then Destinations, AUX, <!-- 16lp-wirecards -->the I/O-only AUX (I/O AUX 1 …, build 16lp-wirecards), then the I/O-only destinations (I/O Dest 1 …, the IO rows from Advanced page 1 or Wire's +), then Multiviewers.
3. **One tab per Advanced page that has rows**, named after the page, with a **P/B** column marking primaries and backups and a **Refresh** column after Resolution (build 16kz-refresh; page 1's is the items' own, the other pages' the rows' own).

### 9.3 The Pre-Export Check

Three exports look something over first, but not the same something; **Send** and Wire's own **Export** run no check. The cue-sheet Excel and the Look Book both run the
check on the **show**; the **Export** button on the I/O Patch page runs its own check on the **sources and destinations**
instead. If nothing is found the export happens at once, with nothing to answer.
- **Errors stop the cue-sheet Excel:** blank show name, no destinations, no presets. It is the only export an error stops.
- **The Look Book is never stopped by the check.** It runs the same show check, but everything arrives as a warning, so **Export Anyway**
  is always there. A book of a nameless show is still a book: it prints "Untitled Show".
- **The I/O Patch Export is never stopped either.** Its check only ever warns, and it never reads the show name at all, so a
  blank name does not stop it and is not even mentioned.
- **Warnings let you go on:** a destination with a non-standard size that the engineer has not approved, or one above DCI 4K; a preset with no name; a preset with nothing on it (a BG-only look such as a walk-in logo is fine when its BG has a name; a BG that is only a colour, or a picture without a name, counts as nothing); a Canvas size that does not match the layout (<!-- 16lr-cvcheck -->the layout as Fit Canvas leaves it: a blend's overlap and a gap between destinations are part of it, so the warning comes only when Fit Canvas has something to trim; build 16lr-cvcheck). On the I/O Patch: sources or destinations with no connector or no resolution, and a cable that cannot carry the resolution.
- **Export Anyway** writes the file, or opens the Look Book window. **Close**, the ✕, a click outside, or Esc go back to the show
  and nothing is exported. The check never changes the show itself, and it has no "fix it" button.

### 9.4 Send

**Send** builds the hand-off in one click.
- **Desktop app:** a confirmation, then the Look Book as a real PDF, the Excel cue sheet and the show file are written to *Documents › AV Look Book › Outbox › your show*, and a new email opens with all three attached (Apple Mail on the Mac; elsewhere the mail text is on the clipboard and the folder opens so you can drag the files in).
- **Browser:** **Send** builds the same three files the desktop app sends: the Excel cue sheet, the Look
  Book (an .html file that opens in any browser and prints to PDF) and the show file (.avlb). Where the system share sheet
  takes files they go straight to it; where it does not, the three files download to your Downloads folder
  and a draft email opens naming them, ready for you to attach yourself. In a browser nothing is ever attached for you.

The Look Book that Send attaches is the one the Look Book window would give you, wire sheet included.

In a browser, Send and Bug hand the draft to your mail program without moving the page: the browser never
asks "Leave site?", and the show is still in front of you, with the same unsaved changes, when the draft opens.

### 9.5 Common jobs

**Hand a caller the book the night before**
1. Look Book, leave the pages ticked.
2. Type the version (V2 rehearsal), choose Light.
3. Export PDF › Save as PDF.

**Give the EIC a patch list**
1. I/O Patch: fill connector and resolution until the check is quiet.
2. Export. The Video I-O tab is the list.

**Send the whole packet to the crew**
1. Save.
2. Send. Add the recipients and send.

**Pick the show up on another machine**
1. Save, move the .avlb, Load it there.
2. The files of the Video tab are not inside the .avlb: relink them there, in Video Presets Advanced.

### 9.6 Limits

- The Look Book is built for Letter landscape. Very dense presets (8 destinations with 8 masked layers each) run to several pages per preset.
- Wire has PDF / SVG / PNG export in its own window, no Excel.

---

## 10. Saving, drafts and Undo

### 10.1 The show file

One file (.avlb) is the whole show: destinations, presets, every layer with its mask, effects and clip settings, AUX / DSM outputs, canvas size, show info, the I/O Patch (Simple and the Advanced pages), the Wire pages and their thumbnails. The files you add on the Video tab are not inside it, only their cover pictures (5.9); a picture you put on a background with IMAGE, on a card or on a backdrop is inside, and so is the company logo.

| Control | What it does |
|---|---|
| **Save** | Writes the show file. The first time it asks where; after that it overwrites the same file quietly (Chrome and Edge; Safari and Firefox download a new copy each time). |
| **Shift + click Save** | Save As. Save now writes to the new file. |
| **Cmd / Ctrl + S** | Save from anywhere, including while you are typing in a box (the box is committed first). Add Shift for Save As. |
| **Load** | Opens a show file. In a browser you are asked first if the open show has unsaved changes, was restored from a draft and not saved since, or a file is still being copied into it. The desktop app asks nothing: the file opens in a window of its own and your show stays open (a window that is still empty takes the file itself). A damaged file, or one that is not a show, is refused with a message and your show stays as it was. <!-- 16lx-openguard -->The refused file itself is never changed (build 16lx-openguard; before, the desktop app wrote an empty show over it about 30 seconds later). |
| **New** | Asks first, clears the show, then opens Quick Setup. Cmd / Ctrl + N does the same. In the desktop app New opens a new window instead; every show has its own window. |

**The unsaved mark.** Save turns gold while there are changes that are not in the file. It compares the show with what was last saved, so Undo back to the saved state turns it off. It comes on within half a second of any change, including typing the show name and any edit in Wire. In a browser New, Load, an example show and closing the window ask first when it is on. In the desktop app an example show asks too, New and Load open another window instead, and closing the window saves the show into its file without a question (a show that was never saved asks). New, Load and the example shows also ask while the open show is a restored browser draft that has not been saved yet (Save stays dark: nothing changed since the restore, but nothing is in a file either).

**Looking is not a change.** Opening Wire, I/O Patch or Advanced, exporting, zooming, picking a tool, folding a pane, collapsing a side panel, switching a page tab or Simple / Advanced never turn Save gold. Those view settings are still kept in the show file: they are written with your next save (the desktop app also writes them with its 30 second autosave and when the window closes). The same goes for what the app fills in by itself the first time it draws a show: page 1 of Wire Advanced and of I/O Patch Advanced.

> **CHECK (what lights up).** The exports engineer found that the Save button's text turns gold and the separate "dot" element is always hidden (the Help line about a gold dot was wrong). The undo chapter still calls it "the gold dot on Save", the toolbar chapter "the Save icon lights". This manual says "Save turns gold".


### 10.2 Autosave and drafts

- **Desktop app:** the show file itself is written about every 30 seconds once the show has a file and an unsaved change, and again when the window closes. It lives in Documents › AV Look Book. If an autosave ever fails, a red note appears bottom right: save by hand.
- **Browser:** the app keeps a draft inside the browser 30 seconds after a change and again when the tab closes. Next time you open the page it asks **Restore draft** or **Start fresh**. An empty show is never offered, and the draft is safe while that question is on screen, even if you reload again before answering. A draft is a safety net, not a save: it lives in that browser on that computer only.
- A restored browser draft comes back exactly as it was written, the same as opening a file: blend zones, dead space and free positions included. It opens clean (Save dark) with an empty Undo history, but it is not a file yet: until you Save, Load, New (Cmd / Ctrl + N) and the example shows ask before replacing it ("This show came back from a browser draft and has not been saved since"), and the draft stays put until you answer. Blend Zones, Dead Space and Free Position stay the way you left them on this computer: if they are off, switch them on in MODIFIERS ▾ to see the blends drawn. The desktop app never uses the browser draft: it writes the show file itself.

### 10.3 Undo and Redo

The same history covers all three tools. Undo / Redo are in the top bar (dim when there is nothing to undo or redo), on Cmd / Ctrl + Z and Cmd / Ctrl + Shift + Z (or Cmd / Ctrl + Y), and as an arrow in the Wire Align panel. The top bar stays visible over Advanced, Wire and I/O Patch, so they are always within reach. While the cursor is in a text field, Cmd / Ctrl + Z undoes your typing inside that field; click outside the field first to undo show changes.

**One action is one step.** One Undo gives back exactly what was there before it.
- A click that changes something: Add Destination, Add Preset, Add AUX, a pick from a menu, a toggle, Remove, Paste, Reset.
- A drag, from press to release: moving or resizing a layer, a destination, an AOI box, a Wire tile, a cable handle, a fader.
- A field, from the moment you click into it until you leave it or press Enter. Typing ten letters is one step, not ten.
- Apply in Destination Properties is one step even when it changes size, position and rotation together, and the "Keep your layout?" question that may follow belongs to the same step.
- A change refused with "Destinations can't overlap" leaves no step: nothing happened. "Create Blend Zone?" belongs to the action that raised it: *Add to blend* keeps that one step, *Cancel* leaves none.
- An action that ends up changing nothing leaves no step and does not cost you your Redo: a destination dragged in the strip layout that snaps back, Reset positions or Reset Preset Layout when nothing had moved, a drag that ends where it began, a preset pasted onto itself (the preset header's Reset never records an empty step either: with nothing to reset its button is greyed). **An Undo press always changes something**, and Undo / Redo are lit only when a press will do something.
- A picture or video added on the Video tab is one step, recorded when the file has been read (a long clip takes a few seconds): files picked together are one step, and a file that cannot be read leaves none.
- A rename that runs through the whole show is one step and Undo puts the old name back everywhere.
- Undo and Redo never land on a show with no screen (every destination a backdrop): no action makes such a step any more (4.3.1), and one an older file left behind is refused with **A show needs at least one screen**, the show keeping its screen (build 16kz-refresh). A show that already has no screen undoes as before.
- In the layer panel, a custom name, a size and Apply together are one step.

> **Arrow-key nudges of a layer are one Undo step per burst.** Nudge as many times as you like; when you pause for about half a second the burst is closed, and one Undo puts the layer back where the burst started.

**What does NOT use a step:** selecting, opening or closing a window, switching tools, switching presets in Advanced, switching Wire or I/O Patch between Simple and Advanced, zoom, pan, collapsing presets, opening a Wire or I/O page tab, the × on an empty spare page tab, playing a clip, <!-- 16lr-exportundo -->exporting (a Look Book export left a step that undid nothing you could see; build 16lr-exportundo). Looking around never destroys your Redo. One exception: the FIRST switch to Advanced in Wire, and in I/O Patch, builds page 1 from the show, and that build is one step (Undo empties page 1 again and leaves you in Advanced; Redo brings it back).

**Not covered by Undo:** the show name, Date Created, venue, the Project Info fields, the company logo and the AUX / DSM label choice. Change them back by hand. The canvas size is calculated from the destinations, so it comes back with them. A colour given to a built-in content type with the ✎ swatch IS covered: it belongs to the show.

History holds the last 50 steps. It starts empty when a show is opened (New, Load, Restore draft) and is not stored in the file. A new change after an Undo clears Redo; to compare two versions, Shift-click Save first.

Undo restores the show, not the view: it never flips Wire or I/O Patch between Simple and Advanced, never changes the Wire zoom, tool or folded panes, never changes the Advanced zoom or pan, never opens another page tab and never unfolds a preset. You stay where you are and the data changes under you; a change made on another page is undone there, out of sight. If the page tab you are on is removed by an Undo or a Redo, you land on the tab in front of it. Undo back to the saved show turns the unsaved mark off from whatever page tab you are on. It does not scroll for you and it clears the current selection. Re-open a properties window after an Undo so it shows the restored values.   <!-- 16ks-undo-docs -->

**Quirks to know**
- Holding an arrow key on a selected destination (resize) is one step, however many pixels it goes; after a pause of about half a second the next press starts a new one.

---

## 11. Windows, menus, Escape and Enter

Everything that opens over a page (messages, Add Destination, the colour window, the properties panels, dropdown lists, the export windows, Help) opens ABOVE the page you are on, including Wire and I/O Patch. A message lies above the window that raised it.

**Closing.** A window with a dark area around it closes with a click on that dark area. Lists, menus and the colour window close with a press anywhere outside (the press, not the release: a colour drag that ends outside the window keeps it open; a press on the control that opened the window toggles or re-targets it as before). The three properties panels (Layer, Destination, AUX) close with a click outside, when the button is let go. Add Destination, Quick Setup and Edit Show Info are the exception: no outside press closes them (Add Destination's Pick… colour window follows the ordinary rule). Two lists are never open together; the three properties panels are one at a time, but two opened with the table's chevrons can stand side by side.

**Escape: one press does one thing.** Three rules, the same everywhere (build 16ks-esc):
1. **In any text or number box**, Escape puts the OLD text back (what the box held when you clicked into it), takes the cursor out of the box, keeps nothing you typed and does nothing else: the panel, the window and the page the box sits in all stay open. The next Escape then closes that panel or window. This is true for every box: Show name, preset code / name / notes, the table cells, Destination Properties, the Layer and AUX panels (the fader number boxes included: the picture goes back too, and no Undo step is made), Add Destination, the dead-space PX / FT and blend px boxes, the AOI boxes, the clip boxes on the Advanced page, the colour window, Wire (Project Info, switcher / router / device names and IDs, port names, IP address, resolution, the custom size window), I/O Patch (names, notes, counts, the custom resolution and Backup windows), Help > Accessibility and the Look Book export window. Rename boxes (Wire page, I/O page, Wire source) close themselves and keep the old name. **The one exception is Quick Setup:** Escape closes the wizard from anywhere in it, as it always has. **Only your typing is taken back** (build 16ks-escfix): what you changed with the mouse while the cursor still sat in the box (a corner handle on the canvas, an AOI handle, the Wire + / - output buttons) stays, and Undo still undoes it. With nothing typed, Escape only leaves the box.
2. **If a list, a menu, a message or a window is open** and the cursor is not in a box, Escape closes the top-most one and nothing else. The calendar of Date Created / Show Dates is one of these: Escape closes only the calendar and puts the cursor back in its box. A list open over a box or inside a window closes first; the next press goes on from there.
3. **With nothing open and no box active**, the page steps down:
   - Video Presets Simple: lets go of the picked destination or layer.
   - Video Presets Advanced: the FIRST Escape lets go of the picked layer, destination or AUX box, together with the layer strip's see-through view (the page stays); the SECOND Escape goes back to Simple. A fader you just moved is not a text box: the same press lets go. With nothing picked, one Escape goes back to Simple.
   - Wire: clears the picked cable, then the picked tiles (or the armed router key), then the preset filter, then goes back to Video Presets.
   - I/O Patch: goes back to Video Presets.

With a window or menu open over Advanced, Wire or I/O Patch, Escape closes only that window or menu; the page underneath stays.

**Enter.**
- In any text or number box, Enter confirms what you typed (the same as clicking away).
- In Layer Properties, Enter in a number box confirms the value and the panel stays open; Enter in **Custom name** puts the name on the layer and closes the panel.
- In Destination Properties and AUX Properties, Enter is Apply: the values are taken and the panel closes.
- In Add Destination, Quick Setup and the Custom router window, Enter is the main button.
- In the colour window, Enter in the name box is Apply.
- In a message, Enter is the highlighted button (also when that is Cancel, since build 16lx-entercancel) and Escape is Cancel. Tab and Shift + Tab move between its buttons (and tick boxes) and never leave the message; Space presses the one that has the focus. A key that is HELD DOWN never answers a message: if Enter on a button opened it, let go and press Enter again. In the same way a double-click on the button that opened a message counts as one click.

---

## 12. Keyboard shortcuts

All single-key shortcuts are switched off while a text box, a number box or a dropdown has the focus: the key types into the box instead.

While a message or a question of the app is open (the small window with the dark area around it), NO shortcut acts on the page behind it: arrows, Delete / Backspace, the number keys, Cmd / Ctrl + C, V, Z, Y, S and the Advanced keys do nothing until the window is closed. Only the window's own keys work: Tab, Space, Enter and Escape (chapter 11). <!-- 16ln-modalkeys -->Since build 16ln this holds for every window of the app: the I/O Patch's questions (a card's Reset and trash), the Remove lists, the Backup and Rename windows, Wire's questions. Each opens with the cursor on its main button, so Enter answers it once; a second press never opens a second copy.

| Keys | Where | What it does |
|---|---|---|
| Cmd / Ctrl + S | everywhere | Save. Shift = Save As. Works while typing in a field |
| Cmd / Ctrl + Z | everywhere | Undo (inside a text field: undoes your typing) |
| Cmd / Ctrl + Shift + Z, Cmd / Ctrl + Y | everywhere | Redo |
| Cmd / Ctrl + N | everywhere | New show: asks first, then Quick Setup |
| Cmd / Ctrl + Shift + N | everywhere | Add a preset |
| Cmd / Ctrl + C | Video Presets, a destination picked | Copy the preset of the picked destination |
| Cmd / Ctrl + V | Video Presets, a destination picked | Paste onto the preset of the picked destination (the target keeps its number and name) |
| Cmd / Ctrl + D | Video Presets, a destination picked | Duplicate the destination |
| 1 to 9 | Video Presets Simple | Scroll to that preset |
| 1 to 9 | Video Presets Advanced | Put that preset on the canvas and light its card. A number above the preset count does nothing |
| Arrows, Shift + Arrows, a layer picked | Video Presets, Simple and Advanced | Move the layer 10 px, 100 px |
| Arrows, Shift + Arrows, a destination picked, no layer | Video Presets Simple | Resize the destination 1 px, 10 px |
| Arrows, Shift + Arrows, a destination picked, no layer | Video Presets Advanced | Resize the destination 1 px / 10 px, as in Simple (see the note below) |
| Arrows on the level line | Advanced timeline | Level in 1 % steps |
| Tab, Shift + Tab, a layer picked | Video Presets | Next, previous layer on that destination |
| Delete / Backspace | Video Presets | Removes the picked LAYER from this preset. Never removes a destination |
| Delete / Backspace | Wire, Simple and Advanced | Removes the picked tiles or the picked cable. The router of Wire Simple stays |
| Space | Advanced | Play / pause the picked clip (every clip after PRESET Play). With no clip picked: hold Space and drag to pan |
| , and . | Advanced | One frame back / forward |
| I and O | Advanced, a clip picked | Mark In / Out at the playhead |
| [ and ] | Advanced | Previous / next preset |
| Tab, Shift + Tab in an ID cell | Wire Advanced (router or switcher) and Wire Simple (the router, build 16lm-slbtab) | Down, up the ID column |
| Shift + click | Wire | Add a node or tile to the selection |
| Option + drag an output dot | Wire Advanced | Move the source end of a cable |
| Ctrl / Cmd + wheel, trackpad pinch | Wire, Advanced | Zoom around the pointer |
| Shift while dragging | Video Presets | No snap |
| Shift while dragging the level line | Advanced timeline | 1 % steps instead of 5 % |
| Shift + click Save | top bar | Save As |
| Escape | in any text or number box | Puts the old text back and leaves the box. Nothing typed is kept and nothing else closes (Quick Setup is the exception: it closes). Chapter 11 |
| Escape | a list, menu, message or window open | Closes the top-most one, one per press |
| Alt/Option + ↓ (or F4) | in Date Created or Show Dates | Opens the calendar (3.3). In Date Created Space opens it too |
| ← → / ↑ ↓, Page Up / Page Down | the calendar | A day / a week, a month |
| Enter, Space | the calendar | Pick the day (Show Dates: the first day, then the last) |
| Tab, Shift + Tab | the calendar | Move between the calendar's own buttons; the cursor stays in it |
| Escape | the calendar | Closes only the calendar; the cursor goes back to its box |
| Escape | Video Presets Advanced, nothing open | First press: lets go of the picked layer, destination or AUX box (also right after moving a fader). Next press: back to Simple |
| Escape | Wire, I/O Patch, nothing open | Wire: picked cable, picked tiles, preset filter, then back to Video Presets. I/O Patch: back to Video Presets |
| Enter | everywhere | Chapter 11 |

> **Arrow keys on a picked destination in Advanced do what they do in Simple:** they resize it 1 px (Shift 10 px) in one Undo step and never move it. (Open question 1 for the owner: whether the arrows should MOVE the destination instead when the canvas is on Free Position.)

---

## 13. Troubleshooting

Each row says what you see, why, and what to do. A row that says **Fixed** or **Built since** is about an older version: in this one you no longer see it.

| What you see | Why | What to do |
|---|---|---|
| **+ Destination adds nothing to the page in Wire Advanced or I/O Patch Advanced** | The destination is in the show and on the Simple pages. An Advanced page keeps its own tiles and rows | Wire Advanced: drag its card from the left panel onto the page. I/O Patch Advanced: go to Simple and back, and answer **Rebuild from Simple** (it replaces every row on page 1; one Undo puts them back). |
| **Escape threw me out of Advanced / Wire / I/O Patch** | Nothing was open or picked and the cursor was in no box. Then Escape steps back: from Advanced to Simple, from Wire and the I/O Patch to Video Presets (chapter 11) | Open the page again; the show is as it was. With a window or a menu open Escape closes only that, and in a box it only puts the old text back. |
| **Undo did nothing** | The cursor is in a box: there Cmd / Ctrl + Z takes back only your typing. Or the change was made on another page and is undone there, out of sight. Or Undo does not cover it: the show name, Date Created, venue, the Project Info fields, the company logo, the AUX / DSM label choice (10.3) | Click outside the box and press Undo again. Look on the page where you made the change. Put the show name and the others back by hand. |
| **I deleted CAM 1 in I/O Patch and cannot get it back** | A delete is one Undo step, but Undo starts empty each time a show is opened | Press Undo: it is back, in every preset. If the show was opened again since, **+ Add source** lists a source that was only taken off the I/O Patch; for one deleted **Everywhere**, Load a file saved before the delete. |
| **I cannot click a destination; the layer gets picked instead** | A full-screen layer covers it | Click its row in the table, or the chevron in its Name cell for Destination Properties. |
| **The arrow keys changed my wall from 1920 to 1921 wide** | With a destination picked, arrows resize it 1 px for the whole show | Undo, or type the size in Destination Properties. Click empty canvas or press Escape before using the arrows for anything else. |
| **Typed 640 in Layer Properties › Size and got 640 × 640** | With the padlock on, the layer keeps its shape, and it was square already. A small number does that: no side goes below 67 px, so 64 gives 67 × 67 | Undo until the old shape is back, then type 640: a 16:9 layer gives 640 × 360. Or unlock first and type both sides. |
| **Dragging a row or a preset tile moves nothing** | It was let go beside its target. A table row lands only on the ⇅ column of another row, a preset tile only on another tile, not in the gap between two | Let a row go on the ⇅ column, a tile on another tile: it lands where the line shows. For destinations, the ◀ ▶ arrows on the canvas work too. |
| **Save is gold although I changed nothing** | Looking (opening a tool, zoom, panes, page tabs, exporting) is not a change. But a show from an older version, whose multiviewer has no picture yet, gets one as it opens and asks to be saved (8.3) | Gold right after opening: save once, and it stays dark the next time. Otherwise press Undo once: if Save goes dark, a real edit had been made. If not, note what you clicked last and report it with **Bug**. |
| **Save did NOT turn gold after I worked in Wire** | You only looked: zoom, panes, tools and page tabs are not a change. Every edit in Wire turns Save gold | Nothing to do. The view is written with your next save (10.1). |
| **Cmd / Ctrl + S did not save** | In a browser the key is ignored while a message or a question (chapter 12), Add Destination or Quick Setup (also as Edit Show Info) is open | Answer or close it, then save. |
| **"Restore draft?" on every start** | In a browser the app keeps a draft of the show that was open when the page closed, also when you had saved it. An empty show is never offered | **Restore draft** goes on with it. **Start fresh** opens an empty show: then Load your file. The desktop app never asks. |
| **Restored a draft and my blends are gone** | Until build 16kt a restored draft was put back on the plain strip on purpose | Fixed in 16kt: the draft comes back as written. On an older build, load the saved .avlb instead. |
| **The browser asks "Leave site?" on Send or Bug** | Mail used to be opened by leaving the page | Fixed in this build: the draft opens without moving the page. On an older build, save first, or answer Leave; the show stays open. |
| **Look Book: destinations at the right of the canvas are missing** | The Canvas size no longer matches the destinations | The Pre-Export Check now says so before the window opens: MODIFIERS ▾ › Fit Canvas, then export again. |
| **Excel check warns that P01 "WALK-IN" has no BG and no layers, but it has a BG** | The check knows a BG by its name. A picture picked with IMAGE, or a colour alone, has no name | Press Export Anyway: the BG prints as Image or Color. A colour can also be given a **BG Name** in the colour window. |
| **The Look Book from Send has no wire sheet** | Send builds the book with the choices of your last Look Book export, and **Wire Diagram** was not ticked there | Press Look Book, tick Wire Diagram, Export PDF, then Send again. |
| **A video card is dashed and reads "RELINK"** | The app's copy of this show's clip is not on this computer | Click its picture (RELINK) and pick the file again. |
| **Display did not open** | The browser blocked the pop-up | Allow pop-ups for the page and press Display again. |
| **Display shows a still, not the video** | ProRes and HAP show their cover picture; H.264 and HEVC play | Make an H.264 reference copy. |
| **There is no way to remove a video from the Video tab** | Not built in 16ko | Built since: the trash on its card (Video Presets › Advanced › Video tab, 5.2) asks, then removes it from every layer, BG and AUX; one Undo brings it back. The × beside it in Simple's Layer panel (Other library items, 4.5) asks the same question first <!-- 16lc-vpcards-fix2 -->(build 16lc-vpcards-fix2). |
| **Double-clicking a cable deleted it** | That is what it does; double-click a white handle to reset a route | Undo. |
| **Wire Advanced: a switcher row refuses × with "Port in use"** | That row still has a cable on it | Delete the cable, then press × again. A tile you delete takes its cables with it, the backup cable too. A cable that an older version left behind without its tile goes when Wire Advanced draws, and Save stays dark. |
| **Wire Advanced: I cannot close a page with a long name; × opens the next page** | The icons sat outside the tab | Fixed: the copy icon and × stay inside the tab, a long name wraps to two lines and pops up in full when you point at it (<!-- 16lr-wirebar -->build 16lr-wirebar). |
| **Wire: Reset Layout in Advanced seemed to do nothing** | The tiles already stand in their three columns, or the page is empty. A converter, a network switch and a cable you shaped stay as they are | Move those by hand (double-click a cable's handle to reset its route). Reset Layout tidies the open Advanced page only and never touches the Simple drawing. |
| **With Wire or the I/O Patch open, Delete or an arrow key changed Video Presets behind it** | Keys reached the hidden page | Fixed: Wire in September, the I/O Patch and paste (Cmd / Ctrl + V) in build 16lx-keysbehind. |
| **I/O Patch: renamed a source to an existing name and the old name came back** | A source cannot take a name that another source or an output already has: the new name is refused with **Name in use**, and no row is lost | Pick another name, or rename the one that has it first. |
| **I/O Patch: a source or destination I renamed or deleted came back** | Advanced page 1 kept the old row and copied it back (files saved by older builds only) | Delete the row in I/O Patch once; from then on the rows page 1 copied from the show follow the show. |
| **A red pill in I/O Patch** | The connector cannot carry that pixel count, or not at the refresh rate set for that row. Point at the pill for the reason | Change the connector, the resolution or the refresh rate (set on an Advanced page). |
| **I cannot find Help** | It is at the right end of the status bar, at the bottom of the window | The status bar is on every page. |
| **The Canvas W / H boxes cannot be typed in** | They are a read-out, calculated from the destinations (since 16kt they no longer take the cursor) | Resize the destinations; use Fit Canvas to trim. |
| **Safari / Firefox: every Save downloads a new file** | Only Chrome and Edge can overwrite quietly | Use Chrome or Edge, or the desktop app. |
<!-- 16kt-canvas-draft: Canvas W / H read-out (decision 22), Restore draft keeps positions (decision 23) -->
<!-- 16kt-canvas-draft-fix: a restored draft is protected until it is saved (Open / Load / New / examples ask) -->
<!-- 16ku-topbar: the Edit Show Info pencil on the SHOW label row, only the tool under the sliding highlight in white, the Canvas read-out back in its two boxes -->

<!-- 16kt-way: 1 to 9 in Advanced, the + Preset note, the pinned crumb (owner decision 19) -->

<!-- 16kv-dates -->

<!-- 16kv-fix -->

<!-- 16kw-menus --><!-- 16kw-fix --><!-- 16kw-r2 --><!-- 16kw-r3fix -->
