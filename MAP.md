# Map of AV Look Book

Three layers (Omar, 2026-12-13): **engine** = the show and every rule · **architect** = Video Presets, I/O Patch and Wire: what a click does ·
**gui** = what you see. Plus **exports** (what comes out). ✎ = changes the show · ✂ = still draws AND changes the show, to be cut in two ·
≈ = the same rule is written a second time.

## engine/backups.js
primary / backup pairs (15 functions, 40 lines)

- `_ioAdvEnsureAutoPairs`: Switched off, does nothing: once made backup pairs in Advanced
- `_ioBkAutoPair`: Switched off, does nothing: once paired names ending A and B
- `_ioBkBackupOf`: Finds the first backup of a primary
- `_ioBkBackupsOf`: Finds the backup rows of a primary
- `_ioBkForget`: Removes a deleted row from every backup pair
- `_ioBkPB`: Gives the letter P or B for the I/O Excel
- `_ioBkPair` ✎: Pairs a primary with a backup
- `_ioBkPrimariesOf`: Finds the primary rows of a backup
- `_ioBkPrimaryNameFor`: Gives the name of the primary a source backs up
- `_ioBkPrimaryOf`: Finds the first primary of a backup
- `_ioBkPrims`: Lists the primaries a backup row covers
- `_ioBkSetPrims` ✎: Stores which primaries a backup row covers
- `_ioBkState`: Tells whether a row is primary, backup or neither
- `_ioBkUnpair` ✎: Takes a primary and backup pair apart
- `_sysEnsureAutoPairs`: Switched off, does nothing: once made backup pairs in Simple

## engine/build-show.js
what Quick Setup asks for: a show built from its list (Build My Show), an open show changed to it (Update Show) (8 functions, 27 lines)

- `canvasOfDests`: The canvas as wide as all destinations side by side
- `destsKept` ✎: Update Show: the destinations that stay, renamed and sized in place
- `destsLess` ✎: Update Show: the last destinations go, with all they had in every preset
- `destsMore` ✎: Destinations added from Quick Setup's rows
- `dsmsCount` ✎: Update Show: more AUX / DSM or fewer
- `dsmsMore` ✎: AUX / DSM added, on in every preset
- `presetsCount` ✎: Update Show: more presets (copies of P01) or fewer
- `showBuild` ✎: A new show from Quick Setup's list

## engine/canvas.js
where destinations sit: positions, packing, canvas size, overlaps, blends, combined screens, gaps, the no-overlap guard, move steps (60 functions, 581 lines)

- `_bdCanvasReport`: Works out the canvas size without the backdrops
- `_bdDrawH`: Gives the canvas height to draw, backdrops included
- `_bdDrawW`: Gives the canvas width to draw, backdrops included
- `_bdOnly`: Measures the canvas stretch that only backdrops cover
- `_bdUnblend` ✎: Opens the row so a new backdrop overlaps no destination
- `_bgGroups` ✎: Groups the destinations that overlap into blends
- `_bgNeighbors`: Finds which edges of each destination meet a blend
- `_bgsFrame`: Gives the area a background fills: destination or combined screen
- `_blendAxisOf`: Says if two destinations blend side by side or top to bottom
- `_blendGuide`: Says if a blend is inside the recommended 15 to 25 percent
- `_blendPairInfo`: Works out a blend's direction, size in pixels and percent
- `_blendPercent`: Works out a blend as a percentage of the smaller destination
- `_cbBox`: Gives the area a destination's layers may use, combined or not
- `_cbFind`: Finds a destination's combined screen and its role in it
- `_cbFull`: Says if the blended destinations fill the whole combined rectangle
- `_cbGroupOf`: Finds the blend group a destination belongs to
- `_cbGroups`: The blend groups of a preset (once while nothing moves)
- `_cbGroupsNow` ✎: The blend groups of a preset, worked out now
- `_cbMatch`: Finds the saved combined-screen setting that belongs to a blend group
- `_cbMaxF`: Gives the biggest size a destination's layers may have
- `_cbNorm` ✎: Keeps every preset's combined screens in step with its blends
- `_cbOnG`: Says if a blend group is now one combined screen
- `_cbOpen`: When a show opens, keeps its older blends as separate screens
- `_cbOrg`: Gives a combined screen's top-left corner in the master's pixels
- `_cbP`: Finds a preset from its id
- `_cbPause` ✎: Puts combined layers back inside the master, remembering their places
- `_cbResume` ✎: Puts layers back where they sat on the combined screen
- `_cbRotLock`: Finds the preset where a combined screen blocks rotating a destination
- `_cbToggle` ✎: Switches One combined screen on or off, one undo step
- `_fitCanvasAfterDrop`: Fits the canvas again after a Free Position drag
- `_fitCanvasApply`: Moves a preset's destinations to remove that empty space
- `_fitCanvasPlan`: Works out the empty space left of and above the destinations
- `_ftToPx`: Turns feet into pixels
- `_getMoveDirections`: Works out which ways a destination can move
- `_isAutoStripLayout`: Says whether a preset still has its automatic row layout
- `_lbMovePlan`: Plans a swap in every preset, or says why not
- `_lbMvBlocks`: Groups destinations so a blend moves as one block
- `_lbMvNeighbour`: Finds the nearest block on one side in the same row
- `_lbMvSwapIn`: Works out one preset's positions after two destinations swap
- `_lbSwapApply` ✎: Swaps two destinations in every preset as one Undo step
- `_lbrCanvasNeed`: Works out the canvas size the destinations really need
- `_overlapPairsForPreset`: Lists every two destinations that overlap in a preset
- `_ovlBegin`: Notes the overlaps and the show before a change
- `_ovlNew`: Lists the overlaps a change has just made
- `_ovlPairs`: Lists overlapping destinations, leaving out removed ones
- `_ovlRevert`: Puts the show back as it was before an overlap
- `_pxPerFoot`: Gives how many pixels make one foot
- `_pxToFt`: Turns pixels into feet
- `_setBlendPxY`: Sets a top / bottom blend by moving the lower destinations
- `effDimsTurned`: A size turned by so many degrees
- `effH` ≈ getEffectiveDims: Gives a destination's height after it is turned.
- `effW` ≈ getEffectiveDims: Gives a destination's width after it is turned.
- `fitCanvasTrim`: Fits the canvas of one or every preset, one undo step
- `getEffectiveDims`: Works out a destination's footprint after its rotation
- `initStripPositions` ✎: Places destinations that have no position yet, side by side
- `repackPositions` ✎: Lines a preset's destinations up left to right without gaps
- `setPosition` ✎: Sets where a destination sits in one preset
- `syncCanvasSize`: Works out the canvas size and writes it in its boxes.
- `totalH`: Gives the height of the tallest destination
- `totalW`: Adds up the width of all destinations with their gaps

## engine/checks.js
the checks before an export, and what a value prints as (8 functions, 147 lines)

- `_bgPrintName`: The word an export prints for a destination's BG
- `_fsSpeedLabel`: Writes a clip's speed as it reads on screen and paper.
- `_ioBkTypeText`: Builds the printed Type text, adding what it backs up
- `_lbLookBookCheck`: Checks the show before a Look Book, warnings only
- `_lfxSummary`: Writes a layer's effects in one line for the exports
- `_sysValidateIO`: Checks I/O Patch rows: missing connector, missing resolution, cable too slow
- `checkRes`: Says whether a destination's resolution is standard, custom or approved
- `validateProject`: Checks the show before an export: name, sizes, presets, canvas

## engine/clips.js
the picture and video files of the open show: their keys, the store, finding one, keeping one, taking one out (33 functions, 88 lines)

- `_fileBmp`: Is this file a .bmp picture (all of one resolution have the same size)
- `_fileBusy`: Counts a file that is being read and copied into the show, until its work ends
- `_fileByKey`: The picture or video file with this key
- `_fileCover`: Gives a file a new cover picture and every background that shows it too
- `_fileCoverLoose` ✎: Takes copies of an old cover off presets that follow P01's background
- `_fileDrop`: Takes a file's bytes out of the open show's memory
- `_fileFetch`: Finds a file's bytes in the store: its key, then the old name, always with the right size
- `_fileKey`: The key of a file's entry
- `_fileKeyNew`: A key no other file can have
- `_fileMark`: A short mark of a cover picture, for the key of an older show's .bmp
- `_fileOwnCopy`: Lets a clip play from the app's own copy instead of the file that was picked
- `_filePut`: Puts a file's bytes into the open show's memory, with an address the player gets
- `_fileTried`: Was this looked for once already? Asking marks it
- `_filesKeysOpen`: Gives the files of an older show their key while it opens
- `_filesNew`: An empty memory for the files of one show
- `_filesSettled`: Waits until every file has landed, or a number of milliseconds
- `_filesStay`: Keeps files that landed meanwhile when the show is put back to a moment ago
- `_fsIsVideo`: Says whether a name is a video file.
- `_fsMediaGone`: Has the store answered that this clip is not on this computer? Only then a card says RELINK
- `_fsMediaItem`: Finds a picture or video in the library by name.
- `_fsMediaRehydrate`: Brings the picture and video files back after a show opens.
- `_fsMediaUrl`: Gives the link a file plays from, if it is here.
- `_fsMediaUses` ≈ _lpNameRemoveAsk: Lists every layer, BG and AUX that shows a file.
- `_fsRemoveMedia` ✎: Removes a file from the show and everywhere it is used.
- `_lbShowTaken`: Another show is open: a new memory for its files, nothing of the last one stays
- `_mdbAdd`: Keeps a file's bytes under a new key, never over another; false when there is no room
- `_mdbDel`: Deletes a stored picture or video file.
- `_mdbGet`: Gets a stored picture or video file back by name.
- `_mdbOpen`: Opens this computer's store of picture and video files.
- `fileFacts`: What a stored file tells about itself later is written into its entry
- `fileFactsDone`: After a file's details are filled in: no edit of the user's
- `fileFactsFrom`: Before a file's details are filled in
- `laterInShow`: do something in a moment, but only while the same show is open

## engine/connectors.js
connector, cable and device types and their colours, resolution lists and parsing, refresh rates, IP addresses (52 functions, 350 lines)

- `_fxCustomTileIp`: Gives the IP address of a hand-made destination or AUX
- `_ioAdvTwinWH`: Reads width and height from a resolution text
- `_ipCell`: Works out a router ID cell's text: typed, automatic, plus IP
- `_ipFind`: Finds every IP address written in a text
- `_ipFirst`: Gives the first IP address written in a text
- `_ipGive`: Gives one item's note the next free IP address
- `_ipGiveAll`: Gives every row its own IP address after Set for all
- `_ipGiveCustom` ✎: Gives a hand-made Wire card its own IP address
- `_ipGiveInst`: Gives an IP address to the source behind a Wire tile
- `_ipIsIpConn`: Tells whether a connector needs an IP address
- `_ipKey`: Writes an IP address one standard way for comparing
- `_ipNextFree`: Finds the next free IP address
- `_ipNoteWith`: Puts an IP address in front of a note
- `_ipOfEnd`: Gives the IP address of the item at a cable's end
- `_ipOfSource`: Gives a source's IP address: its own or its note's
- `_ipOfSwitchPort`: Gives the IP addresses cabled to a network switch port
- `_ipRowObj`: Finds the source, output or patch row an address is for
- `_ipSeq`: Gives an address from the app's series: .1, .5, .10
- `_ipSourceNoteIp`: Gives the IP address written in a source's note
- `_ipUsed`: Lists every IP address already used in the show
- `_lbConnIconKey` ≈ _sysClassifyConnector: Picks the icon that fits a connector's name
- `_lbTypeIconKey`: Picks the icon that fits a machine or output type
- `_rfNorm`: Cleans up a refresh rate, blank when it is not one
- `_rfOver`: Says whether a resolution and rate are too much for a connector
- `_rfParse`: Reads a typed refresh rate, or refuses it
- `_rfTip`: Words the bandwidth warning for a connector
- `_slbIp`: Finds the IP address of the item on a router row
- `_sysBwGbps`: Works out a picture format's data rate in gigabits
- `_sysClassifyConnector`: Sorts a connector name into its family, such as SDI
- `_sysConnBuiltIn`: Finds the built-in connector that a typed name means
- `_sysConnKey`: Simplifies a connector name so spellings can be compared
- `_sysConnKnown`: Tells whether a connector name is one of the built-in ones
- `_sysConnOptions`: Lists what the Connector menu offers, in order
- `_sysConnWrite`: Writes a picked connector on one item or on every row
- `_sysCustomConns`: Gives the show's list of typed connectors
- `_sysCustomTypeList` ✎: Gives the show's list of typed machine or output types
- `_sysDeviceRaw`: Gives an output's built-in type, blank for a typed one
- `_sysInUseConns`: Lists the typed connectors already used in the show
- `_sysInUseTypes`: Lists the typed Types already used in the show
- `_sysMachineRaw`: Gives a source's built-in machine type, blank for a typed one
- `_sysOverCable`: Tells if a resolution is too much for its connector
- `_sysRememberConn` ✎: Remembers a typed connector so the menu offers it again
- `_sysRememberType` ✎: Remembers a typed Type so the menu offers it again
- `_sysTypeOptions`: Lists what the Type menu offers, in order
- `_wireCableSpec`: Gives a cable type its family, colour and line
- `_wireCustomConnInUse`: Says whether the show uses a connector typed by hand
- `_wireIpPrefill`: Gives the show's next free IP address to suggest
- `_wireIsIpCable` ≈ _ipIsIpConn: Says whether a cable type is NDI, ST-2110 or Dante
- `_wirePortColor`: Gives the colour of a cable type, for a tile's port
- `_wireSetSourceIp`: Stores a source's IP address
- `getResolutionCategories`: Groups the standard resolutions by category for the resolution picker
- `getResolutionsInUse`: Lists every resolution the show's destinations, AUX and sources use

## engine/files.js
open, save, autosave, drafts, the desktop app's file link, example shows, new show, conversions of older files on opening (34 functions, 659 lines)

- `_applyProjectText` ✎: Opens a show from its file, converting older ones
- `_desktopAfterWrite`: After a desktop save: marks the show as saved or not
- `_desktopAutoSave`: Saves the show's file by itself in the desktop app
- `_desktopBoot`: Desktop app start: opens its file or a new show
- `_desktopCreateFile`: Creates the show's file in the desktop app
- `_desktopOpen`: Open in the desktop app: this window if empty, else another
- `_desktopSave`: Save and Save As in the desktop app
- `_lbDraftAsk`: Words the question asked before a restored draft is lost
- `_lbDraftIsEmpty`: Says whether a saved draft is an empty show
- `_lbExampleOpenMsg`: Words the message shown after an example show opens
- `_lbLeaveAsk`: The question before the open show is left, or nothing when nothing is lost
- `_lbNative`: Finds the desktop app's file link; nothing in a browser
- `_lbOpenKeep`: Keeps the current show, to put back if a file breaks
- `_lbfOneName` ✎: Opening an older show: one name per output in every preset
- `_lbnFileColsOpen` ✎: Opening a show: files without a cable colour get one
- `_lbnOldOrder` ✎: Works out the source order an older show was using
- `_lbnOldShowDraw`: Opening an older show: makes its automatic backup sources
- `_lbnOpen`: Readies numbers and file colours while a show opens
- `_loadProjectFileOnLoad`: Hands the text of the picked file to the opener
- `_saveDownloadFallback`: Saves the show as a download when no save window exists
- `_wireAdvFoldCustomList` ✎: Moves one page's old hand-made cards into the show's list
- `_wireAdvMergeCustomLibrary` ✎: Older shows: joins each page's hand-made cards into one list
- `_wireAdvSameCustomCard`: Says whether two hand-made cards are exactly the same
- `_wireAdvShowNames`: Lists the source names of the show being opened
- `_writeAutoSaveNow`: Writes the autosave now: the browser draft or the desktop file
- `getProjectState`: Gathers the whole show into one record for saving
- `lbOpenExample`: Opens an example show, asking first about unsaved work
- `loadProjectFile`: Opens the picked show file in older browsers
- `loadProjectPicker`: Lets you pick a show file, then opens it
- `newShow` ✎: Starts a new, empty show, asking about unsaved work
- `restoreAutoSave` ✎: Offers the last browser draft at start and restores it
- `saveProject`: Saves the show to its file, or Save As
- `scheduleAutoSave`: Plans an autosave 30 seconds after the first change
- `showFileName`: Makes a safe file name from the show's name.

## engine/helpers.js
tiny helpers with no rule of the app in them and no screen: an id, escaping text, colour sums (19 functions, 66 lines)

- `_esc`: Makes typed text safe to show on the page
- `_fmtMDY`: Writes a date as month/day/year
- `_fsFmtTC`: Writes a time as hours, minutes, seconds and frames.
- `_fsFmtTime`: Writes a length in seconds as minutes and seconds.
- `_fsFmtType`: Turns a file's type into a short word like MOV.
- `_iogIdAttr`: Makes a name safe to use inside a button
- `_lbuInk` ≈ _wtlInk: Picks dark or white writing for a colour
- `_srcInk`: A colour lightened until it reads as text or a line on a dark tile
- `_vpDropIndex`: Works out where a dragged row lands in the list
- `_wireAdvNewId`: Makes a short hidden code for a new item, never used twice
- `_wireRgba`: Makes a colour see-through by a given amount
- `_wtlHash`: Turns a text into a number, always the same one
- `_wtlInk`: Picks white or black text, whichever reads best on a colour
- `_wtlLum`: Works out how bright a colour is
- `hexToRgb`: Turns a hex colour code into red, green and blue
- `hsvToRgb`: Turns hue, saturation and brightness into red, green and blue
- `rgbToHex`: Turns red, green and blue into a hex colour code
- `rgbToHsv`: Turns red, green and blue into hue, saturation and brightness
- `uid`: Makes a random id for a new item

## engine/layers.js
a layer's record: content, size, place, crop, mask, AOI, effects, rotation, order, name (55 functions, 454 lines)

- `_aoiFit` ✎: trims every preset's AOI of one destination into the destination (an AOI never reaches past it); true when something changed
- `_aoiFitAll`: _aoiFit for every destination: inside sizesChange, at the end of a corner drag, after Quick Setup and once at every open door
- `_cbClampOwn` ✎: Pulls a destination's layers back inside its own edges
- `_clampLayerPos`: Keeps a layer's place inside its limits
- `_computeVisibleLayerCount`: Works out how many layer slots every preset shows.
- `_fsCropRect`: Works out which part of the source picture is kept.
- `_fsGeomIsDefault`: Says whether a layer shows the whole picture, uncropped.
- `_fsLayerBoxPx`: Works out a layer's size in pixels.
- `_fsMediaGeom`: Works out how a cropped picture fits its layer.
- `_fsSnapAspect`: Reshapes a layer to its picture while the lock is on
- `_fsTakeSnap`: Remembers a preset's sizes and places for the old, unused Reset.
- `_fuRot`: Gives a destination's rotation, always between 0 and 359 degrees
- `_layerFrame`: the frame a layer's pixels are counted in: the AOI in effect, else the destination, so the numbers read what is drawn
- `_layerPosBounds`: Works out how far a layer may move
- `_layerVisibleSize`: Gives a layer's visible size after its crop
- `_lbCropLimit`: Keeps a crop from hiding the whole layer
- `_lbPlaceNewLayer` ✎: Starts a new layer half size in the centre
- `_lfxCropDims`: Gives the cropped picture size of a layer's file
- `_lfxDefault`: Gives the effects of an untouched layer
- `_lfxFitLocked`: Fits a layer inside its destination without changing its shape
- `_lfxGeo`: Gives a layer's position and size in destination pixels
- `_lfxNorm`: Keeps a layer's effect values inside their limits
- `_lfxSetPath`: Saves one border, shadow or effect value of a layer
- `_lsAnyLayer`: Says if a destination has any layer in a preset
- `_lsLayerOff`: Says if a layer is switched off (no switch exists yet)
- `_moveSelLayer`: Moves the picked layer by a few pixels (arrow keys)
- `aoiSwitchSet`: the GUI tells the Engine whether AOI Overlays is on in this window (16mg-aoioff); off means off: no AOI acts anywhere
- `aoiTurnOff`: Switches a destination's AOI off, one undo step
- `copyAOI`: Copies a destination's AOI, ready to paste
- `getAOI`: Reads a destination's AOI when it is on
- `getCrop`: Reads a layer's crop in a preset
- `getL`: Reads what a layer shows in a preset
- `getLayerFx`: Reads a layer's opacity, flip, border and shadow
- `getLayerMedia`: Reads a layer's clip settings: crop, sound, loop, speed, colour.
- `getLayerNums`: Lists the layer numbers that are shown.
- `getLayerSize`: Reads a layer's size and place in a preset
- `getRotation`: Reads a destination's rotation in a preset
- `homeSetL`: Gives a layer its content as one Undo step
- `layerGone` ✎: A layer leaves its place in one preset
- `layersInside` ✎: Keeps one destination's layers inside it
- `pasteAOI` ✎: Pastes the copied AOI, trimmed to fit the destination
- `reclampLayers`: After a size change: keeps the layers inside, or brings cut ones back
- `removeLayerGlobally` ✎: Removes a layer from every preset and closes its panel
- `resetAOIFull`: Puts the AOI back to the whole destination
- `resetAllLayerPositions` ✎ ≈ resetLayerPosition: Puts all of a destination's layers back to default size and place
- `resetLayerPosition` ✎: Puts one layer back to its default size and place
- `setAOI` ✎: Sets a destination's AOI in a preset
- `setCrop` ✎: Sets a layer's crop and keeps its place valid
- `setL` ✎: Sets what a layer shows in a preset
- `setLayerFx` ✎: Sets a layer's opacity, flip, border or shadow
- `setLayerMedia` ✎: Changes a layer's clip settings: crop, sound, loop, speed, colour.
- `setLayerName` ✎: Gives a layer its own name
- `setLayerSize` ✎: Sets a layer's size and place and updates its open panel
- `setRotation` ✎: Sets a destination's rotation and repacks the row when needed
- `toggleAOI` ✎: Turns a destination's AOI on or off

## engine/layout.js
where everything stands after sizes have changed: from how it stood before and the new sizes to the new places. Only arithmetic (5 functions, 160 lines)

- `_loLine`: The common line of one single row: who stands on it, and where that is now
- `_loWay`: One way of the rule, left to right or top to bottom: joined, in line, a distance, alone
- `_loWho`: Who belongs to whom in a layout: in front, side by side, one above the other, one blend (worked out once)
- `_szOver`: How much two boxes share on one side
- `layoutAgain`: THE rule: where everything stands after sizes have changed (only arithmetic)

## engine/media.js
picture and video files: storing, reading their details, covers, relink, trash (18 functions, 151 lines)

- `_fsApplyBoxInfo`: Copies the details read from a file onto its record.
- `_fsAudioPeaks`: Reads a clip's sound level for drawing its wave.
- `_fsBoxCodec`: Turns a file's codec code into its name, like ProRes.
- `_fsClipFps`: Gives a clip's frame rate, or 30 when unknown.
- `_fsMediaLacksInfo`: Says whether a file's details are still missing.
- `_fsParseIsoBmff`: Reads codec, size, frame rate and sound from a video file.
- `_fsPathFor`: Asks the desktop app where a file sits on disk.
- `_fsPresetHasVideo`: Says whether a preset shows any video.
- `_fsProbeAudio`: Checks whether a video has sound.
- `_fsProbeFps`: Measures a video's frame rate by playing it silently.
- `_fsSnapFps`: Rounds a measured frame rate to the nearest standard one.
- `_fsSnapFrame`: Rounds a time to a whole frame.
- `_fsVideoBits`: Reads a video's bit depth from the file.
- `_lbnMedia`: Lists the names of the show's video and picture files
- `_lbtCantShow`: Says whether a clip's picture cannot be shown, like ProRes.
- `_lbtNoPic`: Marks a clip whose picture the app cannot show.
- `_lbvCover`: Gives the cover picture of a video or picture file
- `_wireDominantColor`: Finds the main colour in a picture

## engine/names.js
rules for any name: next free default name, clashes, capitals, length, refusing a used name, a rename that reaches everywhere (35 functions, 251 lines)

- `_bdAutoName`: Gives the next free BACKDROP name
- `_bdTaken` ≈ _kzOutTaken: Lists every output name already in use in the show
- `_fsRenameContent` ✎ ≈ _sysApplyGlobalRename: Renames a source in every preset, AUX and the source list.
- `_kzAuxName`: Gives a new AUX or DSM the next free name
- `_kzLow`: Makes a name lower case, so capitals do not matter
- `_kzNameInUse`: Shows the Name in use message
- `_kzOutNameRefused`: Refuses a used name for an output and says so
- `_kzOutNameWho`: Who already has this name: a destination, AUX or multiviewer? Empty when it is free
- `_kzOutTaken`: Lists every name in use and what has it
- `_kzWireNameRefused`: Refuses a used name for a hand-made Wire card
- `_lbOutFree`: Finds the next free output name, like MV 3
- `_lbRenamedDest`: Carries an output's new name into I/O Patch and Wire
- `_lbfNewSource`: Gives a new source its name, like SOURCE 12
- `_lbfUniqueFile`: Gives an imported file a name nothing else has
- `_lbsOutHas`: Says if an output already has this name
- `_lbsOutWho`: Says which output already has a name
- `_lbsP1Refused`: Page 1: a source and an output cannot share a name
- `_lbsSrcHas`: Says if a source already has this name
- `_lbsSrcNameRefused`: Refuses a source name that an output already has
- `_lbsSrcNames`: Lists every source name, hand-made Wire sources included
- `_lbsWithSrc`: Adds the source names to the list of taken names
- `_lbvHand`: Lists the names of the hand-made Wire cards
- `_lbvHandHas`: Says whether a hand-made Wire card has this name
- `_lbvNewName`: Gives a hand-made card or I/O-only item the next free name
- `_lbvWithHand`: Adds hand-made Wire card names to a list of used names
- `_lbwSrcClash` ≈ _sysRenameBlocked: Refuses a hand-made source name another source already has
- `_lbwWcClash`: Refuses a name another hand-made Wire card has
- `_lbxAuxRename`: Renames an AUX in every preset and on every page
- `_lbxOwnNamesGo` ✎: After a rename, clears the old names presets had for it
- `_r4fDestName`: Finds the first free DESTINATION name from a number up
- `_r4fNewDest` ≈ _lbvNewName: Names a new destination with the next free number
- `_sysApplyGlobalRename` ✎: Renames a source everywhere in the show
- `_sysApplyLocalRename` ✎: Renames a source's own record only; presets keep the old name
- `_wireAdvUniqueCustomName`: Gives a hand-made Wire card a name no other has
- `homeSetScreenName` ✎: Renames a destination everywhere, refusing a name already used

## engine/outputs.js
destinations, AUX / DSM, multiviewers and I/O-only outputs as records: size, D / A / M numbers, add, duplicate, delete, hide, notes, approval, backdrops and their feet / inches (116 functions, 735 lines)

- `_auxSizeOk`: Checks an AUX is no bigger than 3840 x 2160
- `_auxSizeRefused`: Refuses a size too big for an AUX, with a message
- `_bdAny`: Says whether the show has any backdrop
- `_bdContent`: Counts a destination's layers and backgrounds across all presets
- `_bdConvert` ✎: Renames a destination and turns it into a backdrop, one step
- `_bdConverted` ✎: Takes a new backdrop out of Wire and the I/O Patch
- `_bdDropAdv` ✎: Removes a new backdrop from every I/O Patch and Wire page
- `_bdFtIn`: Writes a size in inches as feet and inches
- `_bdHalf`: Turns pixels into inches, to the nearest half foot
- `_bdHasAny`: Says whether any preset holds something set for this destination
- `_bdHi`: Gives a backdrop's height in inches
- `_bdImgSet` ✎: A backdrop's picture, or none
- `_bdIn`: Rounds a backdrop size to whole inches inside its limits
- `_bdIs`: Says whether a destination is a backdrop
- `_bdIsId`: Says whether the destination with this id is a backdrop
- `_bdLi`: Gives a backdrop's length in inches
- `_bdLongTxt`: Writes a backdrop's size with the words Length and Height
- `_bdMake` ✎: Turns a destination into a backdrop with its size and picture
- `_bdNameIs`: Says whether a name belongs to a backdrop
- `_bdNo`: Gives a destination's D number, backdrops not counted
- `_bdNoBd`: Gives a destination list without its backdrops
- `_bdParse`: Reads a typed size in feet and inches
- `_bdPx`: Turns a backdrop's inches into canvas pixels
- `_bdResize`: Sets a backdrop's pixels from its feet and shifts its neighbours
- `_bdSizeSet` ✎: A backdrop's size in inches
- `_bdSizeTxt`: Writes a backdrop's length and height in feet and inches
- `_bdSrcParts`: Notes the source lists before and after a backdrop conversion
- `_bdStale`: Says whether any backdrop's pixels no longer match its feet
- `_bdStrip` ✎: Removes a backdrop's background and layers everywhere and closes its layer panel
- `_bdSyncNow` ✎: Brings every backdrop's pixels back in line with its feet
- `_bdSyncPx` ✎: Refreshes backdrop pixels before a draw without lighting Save
- `_bdUnmake` ✎: Turns a backdrop back into a screen with its old resolution
- `_bgsScr`: Looks up one destination of the show
- `_cmMvById`: Finds one multiviewer of the show
- `_cmMvC`: Gives the yellow used for every multiviewer
- `_cmMvList`: Lists the show's multiviewers
- `_cmOut`: Finds one of the show's destinations or AUX outputs
- `_cmShowColor`: Gives the colour stored on a destination or AUX
- `_cmUploadColour` ✎: Gives an output the main colour of its uploaded picture
- `_destAspect`: Works out the aspect ratio of a size, like 16:9
- `_ioAdvTwinRes`: Writes an I/O-only output's size as text, like 1920x1080
- `_ioItemClear`: Reset on a card of a show item
- `_ioOutClear` ✎: Reset on an I/O-only output: its cable type
- `_ioOutGone` ✎: An I/O-only destination or AUX leaves the show, with its row on page 1
- `_iogAddItem`: Adds one source, destination, AUX or multiviewer, one Undo step
- `_iogApplyOut`: Set for all: one value for every AUX or multiviewer
- `_iogDests`: Lists the destinations the I/O Patch shows, without backdrops
- `_kzDelRefused`: Refuses to delete the only screen left
- `_kzLastScreen`: Says whether this is the only screen left
- `_kzOutLists`: Gathers the show's destinations, AUX, I/O-only outputs and multiviewers
- `_kzScreenOf`: Finds a destination by its id
- `_lbDelDo`: Deletes an item from the ticked tools, one Undo step
- `_lbDelItem`: Collects an item's name and number for the delete window
- `_lbDelOut`: Finds one destination or AUX in the show
- `_lbDelOutAll` ✎: Removes a destination or AUX from the whole show
- `_lbDelOutIO` ✎: Takes a destination or AUX off the I/O Patch
- `_lbDestDim`: Keeps a new destination's width or height within the limits
- `_lbMaxH`: Gives the tallest size a destination may have
- `_lbMvDelete` ✎: Deletes a multiviewer everywhere, one Undo step
- `_lbMvPush` ✎: Adds a multiviewer with the given name
- `_lbhcIoOut`: Finds one I/O-only destination or AUX
- `_lbhcIoOuts`: Lists the I/O-only destinations or the I/O-only AUX
- `_lbhcMakeIo` ✎: Makes a new I/O-only source, destination or AUX
- `_lbnNextOut`: Gives the number a new destination or AUX takes
- `_lbnOutList`: Lists the destinations without backdrops, or the AUX outputs
- `_lbnOutMap`: Works out the D or A number of every output
- `_lbnOutNo`: Gives one output's D or A number
- `_lbnSortOut`: Puts outputs in number order; switched off now
- `_lbsOutOffVP` ✎ ≈ _lbDelOutAll: Takes an output off Video Presets; I/O Patch or Wire keeps it
- `_lbsVpOff`: Lists the outputs taken off Video Presets only
- `_ledFits`: do the tiles add up to the destination's size? (then they are its EDID; else the lit tiles are an AOI inside it)
- `_ledOf`: the destination's tile map read whole ({px,py,cols,rows,tw,th}), or null when it has none or a part is missing (16mf-led)
- `_ledOffWords`: by how much the lit tiles miss the destination: 192 px short down, 64 px over across
- `_ledWords`: the one line printed after a resolution: 26 × 7 tiles at 192 × 192 each
- `_mvFirstRec`: MV 1 as every show starts with it
- `_mvOne` ✎: Every show keeps one multiviewer
- `_mvPicCycle`: Switches a multiviewer to its next picture, one Undo step
- `_mvPicFill` ✎: Gives every multiviewer without a picture one at random
- `_mvPicNo`: Says which of the four pictures a multiviewer uses
- `_mvPicRandom`: Picks one of the four multiviewer pictures at random
- `_outIoOff`: Says if a destination or AUX is off the I/O Patch
- `_resApproveSweep` ✎: Clears an approval once the destination's size changes
- `_resApproved`: Says if a destination's size is still the approved one
- `_resWH` ≈ _ioAdvTwinRes: Writes a destination's size as text, like 1920x1080
- `_resizeSelDest`: Resizes the picked destination by a few pixels (arrow keys)
- `_screenHidden`: Says whether a destination is removed from this preset
- `_spWrite`: Writes a size, position or rotation to a destination
- `_sysAddAUX` ✎: Adds a new AUX and turns it on in every preset
- `_sysAddDestination` ✎: Adds a new destination from the I/O Patch at 1920 x 1080
- `_sysAddMV` ✎: Adds a new multiviewer with the next free MV number
- `_sysGetRowEntity`: Finds the destination, AUX, multiviewer or source behind a card
- `_sysResClearOff`: Says an output's resolution cannot be cleared: it is its size
- `_sysResolveDsmType`: Tells whether an output is an AUX or a DSM
- `_sysRowResetNeeded`: Says whether Reset would clear anything on this card
- `_sysSetMeta`: Changes one value of any item; a rename reaches everywhere
- `_sysSetMetaNow` ✎: Writes one value on a source, output or patch row
- `_unhideScreen` ✎: Brings a removed destination back into a preset
- `_wireDsmRes` ≈ _wireScreenRes: Writes an AUX or DSM's size as text, like 1920x1080
- `_wireNodeColor`: Finds a destination's or AUX's colour; orange or amber by default
- `_wireRandomizeNodeColor` ≈ _wireRandomizeSourceColor: Gives a destination or AUX another random colour
- `_wireScreenRes`: Writes a destination's size as text, like 1920x1080
- `_wireSetDestField`: Changes an output's resolution or connector from its card, with Undo
- `_wireSetNodeColor` ✎: Changes the colour of a destination or AUX
- `addDSM` ✎: Adds an AUX or DSM, turned on in every preset
- `deleteScreen` ✎: Deletes a destination from the whole show, never the last one
- `destLed` ✎: writes a destination's tile map (or takes it off), the Save light on; true when something changed
- `destNotesSet` ✎: The notes of a destination, one Undo step
- `destToPlace` ✎: A destination's row dragged to another place in the table: the new order, every preset a clean strip
- `destsSetAll` ✎: Set for all in the Destinations title: cable type, resolution or type for every destination on the patch
- `dsmGone` ✎: An AUX / DSM leaves every preset, one Undo step
- `dsmSizeSet` ✎: The size of an AUX / DSM
- `duplicateScreen` ✎: Copies a destination with its layers and settings in every preset
- `mvFirst` ✎: An empty show gets its MV 1
- `screenNew` ✎: A new destination at the end of the strip, one Undo step
- `setScreenApproved` ✎: Records the engineer's approval of a destination's resolution
- `updateScreenSize` ✎: Changes a destination's width or height and moves its neighbours

## engine/patch-pages.js
I/O Patch Advanced pages as data: pages, rows, keeping page 1 and the show in step (69 functions, 432 lines)

- `_bdIoMine`: Finds a backdrop's own rows on an I/O Patch page
- `_bdOwnRank`: Finds a destination's place among destinations with the same name
- `_bdSameName`: Counts the show's outputs that share one name
- `_bdSeedAt`: Finds a destination's place in the list, backdrops left out
- `_bdSeedDropIo`: Removes a backdrop from the record I/O page 1 was built from
- `_ioAdvApplyScan`: Marks page 1 rows whose items left or came back
- `_ioAdvArr` ✎: Gives a page's sources, destinations or multiviewers list
- `_ioAdvAsked` ✎: Notes that the question Simple changed was asked (I/O Patch)
- `_ioAdvBlank`: Makes an empty patch row
- `_ioAdvDefault`: Makes the three empty patch pages of a new show
- `_ioAdvDropTwin`: Removes a deleted item's rows from page 1
- `_ioAdvDropTwinDest`: Removes a deleted I/O-only output's row from page 1
- `_ioAdvEnsurePages`: Keeps at least three patch pages, the last one spare
- `_ioAdvEnsurePagesNow` ✎: Adds patch pages until the last one is spare
- `_ioAdvFollowShow` ✎: Brings I/O Patch page 1 in step with the show
- `_ioAdvFollowTwinDest`: Copies an I/O-only output's edit to its page 1 row
- `_ioAdvMarkShowRows`: Marks page 1 rows as copied from the show
- `_ioAdvNewPage`: Makes an empty patch page
- `_ioAdvNorm`: Checks and completes the patch pages when a show is loaded
- `_ioAdvPage`: Gives the patch page that is open
- `_ioAdvPageShape`: Builds a patch page with all its standard parts
- `_ioAdvPageUsed`: Tells whether a patch page has any used row
- `_ioAdvReady` ✎: What an Advanced page needs before it is drawn (automatic B rows, page 1 back to Simple)
- `_ioAdvRenameTwin`: A renamed item's page 1 rows take the new name
- `_ioAdvRow`: Finds a row on the open patch page
- `_ioAdvRowClear` ✎: Reset on an Advanced row
- `_ioAdvRowFrom`: Makes a page 1 row from a source or output
- `_ioAdvRowGone` ✎: A row leaves the open Advanced page, with its own Undo step
- `_ioAdvRowNew` ✎: A new row on the open Advanced page
- `_ioAdvRowPrints`: Says if a patch row prints: its item is still there
- `_ioAdvRowUsed`: Tells whether a patch row has anything in it
- `_ioAdvScanShowRows`: Compares page 1's rows with what is in the show
- `_ioAdvSeedFromSimple` ✎: Fills an empty page 1 from the show's Simple patch
- `_ioAdvSetAll` ✎: Set for all on an Advanced page, one Undo step
- `_ioAdvSetCount` ✎: Adds or trims blank rows to match the typed count
- `_ioAdvStripGone`: Leaves rows of removed items out of a page copy
- `_ioAdvSyncPage1ToSimple` ✎: Brings sources and outputs added on page 1 into the show
- `_ioAdvTwinApply`: Brings page 1 rows and their I/O-only outputs in step
- `_ioAdvTwinCatchUp` ✎: Each I/O Patch draw: levels page 1 with I/O-only outputs
- `_ioAdvTwinDiff`: Lists what differs between a row and its I/O-only output
- `_ioAdvTwinFollowRow` ✎: Copies a page 1 row's edit to its I/O-only output
- `_ioAdvTwinOf`: Finds the I/O-only output that a page 1 row made
- `_ioAdvTwinRows`: Gives page 1's rows of one kind
- `_ioAdvTwinTodo`: Lists page 1 rows out of step with their I/O-only outputs
- `_ioAdvTwinWrite` ✎: Page 1's own writes never raise the Simple changed question
- `_ioAdvUnsyncRow` ✎: Deletes the show item a deleted page 1 row had made
- `_ioCopyPage` ✎: Copies a patch page and all its rows
- `_ioP1Fields`: Lists what a page 1 row shares with its show item
- `_ioP1Follow` ✎: Copies the show's types, notes and refresh rates to page 1
- `_ioP1Map`: Matches each page 1 row to its item in the show
- `_ioP1Page`: Gives page 1 of the I/O Patch Advanced pages
- `_ioP1Screen`: Finds the destination a page 1 row stands for
- `_ioP1ToShow`: An edit on page 1 also changes the show item
- `_ioP1Todo`: Lists where page 1 differs from the show
- `_ioPage1Again` ✎: I/O Patch page 1 built again from Simple
- `_ioPageGone` ✎: A page of the I/O Patch leaves with its rows
- `_ioPageName` ✎: A page of the I/O Patch gets a name, one Undo step
- `_ioPageOpen` ✎: Opens a page of the I/O Patch Advanced
- `_ioSimpleFingerprint`: Sums up the Simple patch so a later change is noticed
- `_ioViewSet` ✎: I/O Patch Simple or Advanced; builds page 1 the first time
- `_kxSrcRowRf` ✎: Copies a source's refresh rate to its page 1 row
- `_kzAdvAuxRows`: Finds the page 1 rows that mirror the show's AUX outputs
- `_kzAdvRowsFor`: Picks which rows a Set for all row changes
- `_kzFpItems`: Lists the show's items in page 1's order
- `_kzOutOf`: Finds the show output behind an I/O Patch card or row
- `_kzTypeOnly`: Says whether only a Type changed since page 1 was built
- `_lbnRowLab`: Gives a patch row's short label, like S3
- `_lbnRowNo`: Finds a page 1 row's show number; switched off now
- `_lbnRowSlot`: Gives a patch row's long label, like Source 3

## engine/presets.js
presets: add, copy, paste, reset, delete, order, codes, and the getters / setters of per-preset values (58 functions, 388 lines)

- `_bgsBase`: Gives the destination colour that shows around a SOURCE background
- `_bgsClamp`: Keeps a background box's size and place within limits
- `_bgsDrop` ✎: Removes a preset's SOURCE background box for one destination
- `_bgsFill`: Stretches a SOURCE background over the whole destination
- `_bgsOwn` ✎: Gives a preset its own copy of a shared background box
- `_bgsPick` ✎: Makes a source the background, at its own resolution
- `_bgsPre`: Looks up one preset of the show
- `_bgsPut` ✎: A SOURCE background while it is dragged
- `_bgsRec` ✎: Gives the size and place of a preset's SOURCE background
- `_bgsResFollow` ✎: Gives every background of a source its new resolution
- `_bgsReset`: Puts a SOURCE background back to its own resolution, top left
- `_bgsSetBox` ✎: Sets a SOURCE background's size and place, one Undo step
- `_cbName`: Gives a destination's name as one preset shows it
- `_fuClip`: Gives the clip cover a preset takes from the first preset
- `_lbqBgOne` ✎: Clears the old background so a new picture replaces it
- `_lbxPillBack` ✎: Takes back an AUX switch when it was a double-click
- `_lsBgInfo`: Says if a destination has a background and what to call it
- `_presetResetApply` ✎: Resets a preset's destinations, layers or AUX as Quick Setup made them
- `_presetResetNeeds`: Tells which parts of a preset a reset would change
- `_presetResetNorm`: Treats empty and missing values as the same when comparing presets
- `_qsClonePreset` ✎ ≈ addPreset: Copies the first preset into a new one, without undo
- `_sysAutoAssignBGForSource` ✎: Makes a source the first preset's background where one is missing
- `_sysFindBGAssignments`: Lists every preset and destination that uses a source as background
- `_vpDropFirstOverride` ✎: Clears the first preset's own background so the show's colour shows
- `_vpSetPresetField` ✎: Changes a preset's code, name or notes, one undo step
- `addPreset` ✎: Adds a preset that starts as a copy of the first
- `bgClear` ✎: A preset's own background goes
- `bgClip` ✎: A clip is the background: its name and its cover
- `bgColourAll` ✎: The background colour every preset shows until it has its own
- `bgPictureAll` ✎: The background picture every preset shows until it has its own
- `bgSourceGone` ✎: The source of a background goes, with the cover it brought
- `collapseAllPresets` ✎: Folds every preset tile.
- `deletePreset` ✎: Deletes a preset; deleting the last one starts a clean show
- `destHide` ✎: Takes a destination off one preset
- `expandAllPresets` ✎: Unfolds every preset tile.
- `getBgName`: Reads the name of a destination's background in a preset
- `getDSMColor`: Reads an AUX's colour in a preset
- `getDSMContent`: Reads what an AUX shows in a preset
- `getDSMName`: Reads an AUX's name in a preset
- `getDSMOn`: Says whether an AUX is on in a preset
- `getDSMType`: Reads whether an output is AUX or DSM in a preset
- `getEdidNote`: Gives a destination's EDID note in one preset
- `getPBg`: Reads a destination's background picture in a preset
- `getPColor`: Reads a destination's background colour in a preset
- `getScreenName`: Gives a destination's name in one preset
- `getShowMode`: Says whether a destination shows its labels or only its shape
- `isGlobalPreset`: Says whether a preset is P01, the global one
- `presetMove` ✎: A preset moves in the strip
- `presetPutCopy` ✎: A copied preset is put over another, which keeps its code, name and notes
- `renumberPresets` ✎: Numbers the presets P01, P02 and so on again
- `setBgName` ✎: Names a destination's background in a preset
- `setDSMColor` ✎: Sets an AUX's colour in a preset
- `setDSMContent` ✎: Sets what an AUX shows in a preset
- `setEdidNote` ✎: Saves a destination's EDID note in one preset
- `setPColor` ✎: Sets a destination's background colour or picture in a preset
- `setShowMode` ✎: A destination shown with its name and layers, or as a plain shape
- `toggleDSM` ✎: Turns an AUX on or off in a preset
- `toggleMinimize` ✎: Folds or unfolds a preset

## engine/say.js
how the Engine talks to the rest of the app: it says WHAT HAPPENED, never who must do something about it (1 functions, 1 lines)

- `lbSay`: The Engine says what happened, or asks; architect/listens.js answers

## engine/show.js
the show as a whole: snapshot, restore, Undo / Redo, the unsaved mark and the clean baseline, "looking is not a change", asking for a redraw (70 functions, 401 lines)

- `_captureCleanBaseline`: Remembers the show as saved, to spot later changes
- `_dirtyStateString`: Writes the show as text for the unsaved check
- `_ioAdvNetRebase`: Keeps the app's own follow-up writes out of Undo
- `_kzStepNoScreen`: Refuses an Undo or Redo that would leave no screen
- `_lbCloseChangesNothing`: Says whether closing an empty page would change nothing
- `_lbDropEmptySteps`: Throws away Undo steps that would change nothing
- `_lbEscById`: Lists rows by their id, to match old with new
- `_lbEscFold`: Adds a mouse edit to the picture Escape goes back to
- `_lbEscMerge`: Puts one old value back into the live show
- `_lbEscPutBack`: Puts old values back in place, one by one
- `_lbEscRebase`: Takes typing back out of the show, keeping later mouse edits
- `_lbEscRestoreShow`: Puts the show back to an earlier picture, in place
- `_lbKeepAlso`: Counts this version of the show as saved too
- `_lbKeepIfLooking`: If you are only looking, keeps the show as saved
- `_lbNotAChange`: Runs an automatic fill-in without marking the show as changed
- `_lbNotAChangeDone`: After an automatic fill-in, keeps a saved show reading as saved
- `_lbPart`: Writes one part of the show as text, to compare
- `_lbRestoreData` ✎: Puts the show back from an Undo or Redo step
- `_lbSameShow`: Says whether two copies are the same show
- `_lbSaveBegin`: Notes the show as it is when a save starts
- `_lbSaveEnd`: Marks the show saved, or not, when the save ends
- `_lbSavingAt`: Finds running saves that hold the show as it is now
- `_lbSavingMove`: Keeps a running save in step with an automatic fill-in
- `_lbShowIsClean`: Says whether the show equals the saved one
- `_lbSnapParts`: Splits a show copy so its Wire pages compare separately
- `_lbStillClean`: Keeps the show reading as saved after an automatic fill-in
- `_lbTabFree`: Reads Wire's pages without caring which tab is open
- `_lbUNCloseFld`: Stops watching a text box and records any missing Undo step
- `_lbUNCloseKey`: Stops watching a key press and records any missing Undo step
- `_lbUNClosePtr`: Stops watching a mouse press and records any missing Undo step
- `_lbUNFieldTx`: Starts watching a text box so its edit can be undone
- `_lbUNLookAt`: Keeps a Look Book export from adding an Undo step
- `_lbUNOpen`: Notes the show as a click, key or typing starts
- `_lbUNSameContent`: Compares two show copies, view settings left out
- `_lbUNSettle`: Ends a click, key or typing and tidies the Undo steps
- `_lbUNSettle0`: Adds the Undo step an action forgot to record
- `_lbUNStrip`: Takes the view settings out of a show copy
- `_lbUndoTidy`: Drops an Undo step that changed nothing, once things settle
- `_lbViewStateApply` ✎: Puts your view and open pages back after an Undo
- `_lbViewStateGet`: Notes which view and pages are open before an Undo
- `_lbWireSettingsData` ✎: Reads or puts back Wire's settings, view choices left out
- `_lbWithoutKeys`: Copies a record, leaving some fields out
- `_lbfWcAfter`: Asks Wire to redraw after a hand-made card changed
- `_lbnRedraw`: Asks every open page to redraw after a number change
- `_lfxCommit`: Ends a panel edit as one undo step
- `_lfxFocus`: Remembers the show as a panel edit starts, for Undo
- `_markDirty`: Marks the show as unsaved
- `_recomputeDirty`: Works out whether the show has unsaved changes
- `_scheduleDirtyCheck`: Plans the unsaved check a moment after a change
- `_showMetaFrom`: Cleans the show info: client, designer, dates, address, show type
- `_snapshot`: Takes a copy of the whole show for Undo
- `_spUndoBegin`: Marks the start of an edit that becomes one undo step
- `_spUndoEnd`: Ends an edit as exactly one undo step
- `_sysWithUndo`: Makes one Undo step of everything a change does
- `_vpNudgeUndo`: Makes a quick run of arrow-key moves one undo step
- `_vpPush`: Adds one undo step after an edit that changed something
- `_vpSnap`: Takes a picture of the show for Undo
- `_wireDirtyAfterEdit`: Checks the unsaved mark again after a Wire edit
- `_wireRemoveLogo` ✎: Removes the company logo from the show
- `_wireTitleBlockRead`: Reads one Project Info value, such as show name or venue
- `_wireTitleBlockWrite`: Saves one Project Info value typed on the Wire page
- `_wtlNetRebase`: Stops the app's own clean-up from becoming an Undo step
- `doRedo`: Redo: goes forward one step
- `doUndo`: Undo: goes back one step
- `pushUndo`: Records an Undo step before a change
- `pushUndoFrom`: Records an Undo step only if something really changed
- `scheduleRender`: Asks for one redraw of whatever is on screen
- `setShowInfo`: Writes the show's name, date, venue or canvas size, the only place that does
- `setShowMeta` ✎: Changes one piece of show info, like client or designer
- `showInfo`: The show's own name, date, venue or canvas size

## engine/sizes.js
every way a destination's size or a blend changes: a blend typed or taken away, a size typed in the blend window, a corner dragged (24 functions, 145 lines)

- `_szBox`: A layer's place as one text
- `_szDims`: Each destination's size as it stands in a preset
- `_szMemory`: What the sizes rule remembers while a show is open: the first picture, layers before they were cut
- `_szNote`: Remembers where a layer was before a size change cut it
- `_szNow`: How every destination of a preset stands now
- `_szSettle`: After new places: the combined screens, then the layers
- `_szState`: A short name for how a preset stands, to know it again
- `blendBreak` ✎: A blend taken away, side by side or one above the other
- `blendPxSet` ✎: The overlap of two destinations in pixels; what comes after moves with it
- `destSize` ✎: A destination gets another resolution, wherever it is typed or picked
- `destSizeInBlend`: A size typed in the blend window
- `destSizing` ✎: A corner is dragged: works the strip out again on every move
- `destTurned`: A destination turned by 90 degrees: the rule or a clean strip
- `posTyped` ✎: A place typed in Destination Properties
- `sizesAs`: The sizes a copied preset's places were made for
- `sizesCanvas`: the canvas the show would have with other sizes: what Edit Show Info promises before Update Show
- `sizesChange`: THE rule for every size change: picture, change, place
- `sizesCopied`: A preset that is a copy keeps what is known of its places
- `sizesPasted`: A pasted preset follows the sizes that changed since it was copied
- `sizesPicture`: How every destination stands in every preset before the first of several size changes
- `sizesPlace`: Places every destination again after a size change, by the ones it stands beside or under
- `sizesSameBlend`: Two screens of one blended wall that only come to touch while the sizes change: nothing is asked
- `sizesStand`: Remembers how the sizes rule left each preset
- `sizesState`: how a preset stands (its destinations, their places and sizes) in one short text

## engine/source-door.js
the one door to a source: the only code that looks in the lists a source is kept in (38 functions, 111 lines)

- `_lbfFreeCable`: Picks a cable colour no source or file has yet
- `_lbwCardCol`: Reads a source card's colour for its layers
- `_srcBorn` ✎: Adds a source's I/O card to the show
- `_srcColourBorn` ✎: A name used for the first time gets its colour written down
- `_srcColourKeep` ✎: A renamed source keeps its colour; renamed into a type it takes the type's
- `_srcColourMoves` ✎: What the show keeps under a name goes with a rename
- `_srcColourOpen` ✎: When a show opens: writes down an older show's grey names, takes an older version's random card colours off
- `_srcColourStays` ✎: An entry goes: what still has the name keeps its colour
- `_srcColoursUsed`: every colour a source, a file, a typed name or a hand-made Wire card has
- `_srcFiles`: Every picture and video file of the show
- `_srcFills`: Backgrounds and AUX boxes filled with a source follow its colour
- `_srcFirstColour`: The colour a name starts with when it becomes an entry
- `_srcGone` ✎: Takes a source's I/O card out of the show
- `_srcHex`: Any colour as #rrggbb, empty when it is none
- `_srcIo`: Finds a source's I/O card by its exact name
- `_srcIoAll`: Every I/O card as one list, only for a put-back
- `_srcIoAllBack` ✎: Puts the list of I/O cards back as it was
- `_srcIsQuick`: Is this name one of the six quick picks (LOGO, GFX A ...)?
- `_srcIsType`: Is this name a built-in type or a quick pick, with a colour of its own?
- `_srcLib`: Finds a source's content entry (a typed name or a file) by its exact name
- `_srcLibAll`: The library as a list to read through: typed names and files
- `_srcLibBorn` ✎: Adds a source's content entry (a typed name or a file)
- `_srcLibGone` ✎: Takes a source's content entry out
- `_srcNameColour`: The colour a name gives itself, the same on every computer
- `_srcNamesAll`: Every source name that is taken
- `_srcNew` ✎: A name nobody has any more is given out again: its old colour goes
- `_srcPut` ✎: Writes a field of a source's entry
- `_srcQuickEver`: Every colour a quick pick may have had on some computer
- `_srcUsed`: Does anything still have this source's name
- `_srcWc`: Finds a source card made by hand in Wire by its exact name
- `_srcWcAll`: The source cards made by hand in Wire, as a list
- `_srcWcBorn` ✎: Adds a source card made by hand in Wire
- `_srcWearers`: The backgrounds and AUX boxes that wear a source's colour
- `srcColour`: The ONE colour of a source: layers, cards, tiles, cables, prints
- `srcColourSet` ✎: The only place that changes a source's colour; writes every copy the show keeps
- `srcGet`: Everything the show knows of a source, as a copy: colours, picture, cable type, resolution, notes, address
- `srcWearNow`: The fills of a pasted preset take their sources' colours of now
- `srcWornIn`: Which fills of a preset wear their source's colour, when it is copied

## engine/sources.js
the sources: order and S numbers, a source's record (type, connector, resolution, refresh, notes, colour), library items, built-in content types and their colours, on / off the I/O Patch (63 functions, 378 lines)

- `_bgNameFromImage`: Finds the library item a background picture comes from
- `_bgsRes`: Gives a source's own resolution, from its card or its file
- `_bgsResWrite` ✎: Writes a new resolution on a source's card everywhere
- `_ccOf`: Gives the colour a content type is drawn in now
- `_fsPickedSrcName`: Gives the source name on the picked layer or BG.
- `_fsSetContentNotes`: Saves the notes typed for the picked source.
- `_fsSourceNames`: Lists the show's source names in order, blanks left out.
- `_fuWcAdopt` ✎: Turns a hand-made Wire card into a source of the show
- `_lbAddOff`: Lists what was taken off the I/O Patch
- `_lbAddPick` ✎: Adds a new item, or puts one back on the I/O Patch
- `_lbDelSrcAll` ✎: Removes a source from the whole show
- `_lbDelSrcIO` ✎: Takes a source off the I/O Patch, keeping its number
- `_lbDelSrcVP` ✎: Takes a source out of every preset and the library
- `_lbcSrcNo`: Lists each source's place in S number order
- `_lbfFileItem`: Gives a newly imported file its own cable colour
- `_lbnFreezeAll`: Keeps every number as it stands; switched off now
- `_lbnMoveSrc`: A renamed source keeps its number; switched off now
- `_lbnNoOf`: Gives the number of any source, destination or AUX
- `_lbnNorm`: Cleans the list of numbers kept with a show
- `_lbnOff`: The switch that keeps saved numbers turned off
- `_lbnOk`: Checks a name can be kept in the number list
- `_lbnPin`: Keeps one item's number with the show; switched off now
- `_lbnPins`: Reads the numbers kept with the show; switched off now
- `_lbnSet`: Gives an item a typed number; switched off now
- `_lbnSrcMap`: Works out the S number of every source
- `_lbnSrcNo`: Gives one source's S number
- `_lbnWho`: Says which item already has a number
- `_lbvInPresets`: Says if any preset uses this source
- `_lbvIoItems`: Lists sources made on the I/O Patch for Simple's content lists
- `_lbvOffWire`: Says if a file is not yet a source in Wire
- `_lbvShowSource`: Makes a file a source of the show, keeping its colour
- `_lbvWireNames`: Lists the sources and files for Wire's left panel, in order
- `_lbwCardSig`: Lists added sources' card colours, to notice when one changes
- `_lbwTypedLib`: Makes a typed new name a grey library item
- `_srcIoOff`: Says if a source was taken off the I/O Patch
- `_srcKeepAfter`: Puts a renamed source back in its old place
- `_srcKeepBefore`: Notes a source's place in the order before a rename
- `_srcNameOrder`: Lists every source name in S number order
- `_srcNameOrderRaw`: Works out the source order: kept places first, new ones last
- `_srcOrderOpen`: Sets the source order when a show opens
- `_srcOrderOut`: Gives the source order that a save or Undo keeps
- `_srcOrderSync`: Drops deleted sources from the kept order before each change
- `_srcScanOrder`: Finds every source name, in the order first seen
- `_sysAddSource` ✎: Adds a new I/O Patch source, named after its S number
- `_sysDiscoverSources`: Lists the show's sources; a second name for the order list
- `_sysGetSourceMeta`: Gives a source's record: type, connector, resolution, notes
- `_sysIoSources`: Lists the sources the I/O Patch shows
- `_sysSetSourceMeta` ✎: Changes values on a source's record, making it if needed
- `_sysSyncAllSourcesToCustomLibrary`: Adds every source missing from the content library to it
- `_sysSyncSourceToCustomLibrary`: Adds a source to the content library so presets can pick it
- `_wireBuildAllSourceNames`: Lists every source name in the show, in S number order
- `_wireGetSourceColor`: Gives a source's colour, picking one if it has none
- `_wireGetSourceMeta`: Gathers a source's resolution, type, cable, colour and IP
- `_wireLineColor`: A source's colour as a line, dot or small button in the Wire drawing
- `_wireRandomPaletteColor`: Picks a random colour for a new source or tool
- `_wireRandomizeSourceColor`: Gives a source another random colour from the palette
- `_wireSetSourceColorQuiet`: Gives a source the colour taken from its uploaded picture
- `_wireSetSourceField` ✎ ≈ _sysSetSourceMeta: Changes one thing on a source's record from Wire
- `_wireSrcThumb`: Gives a source's picture: the uploaded one or its file's cover
- `allContent`: Lists the built-in content types and the library items
- `deleteCustomLabel` ✎: Deletes a custom name and empties every layer that used it
- `findContent`: Finds a content's colour and picture by its name
- `setContentColor` ✎: Changes the colour of a content type or custom name

## engine/wire-data.js
the Wire drawings as data: pages, tiles, cables, routers, switchers, Simple's layout, hand-made cards, clean-ups (196 functions, 1831 lines)

- `_bdDevOf`: Finds the converter or network switch a cable end belongs to
- `_bdDropDevs`: Removes converters that fed only the backdrop, with their cables
- `_bdDropWirePage`: Takes a backdrop's tile, cables and router outputs off a Wire page
- `_bdFreeOut`: Empties one router output and keeps the port
- `_bdHubEnd`: Follows a switcher output through converters to its final tile
- `_bdHubTile`: Finds the destination tile a cable end belongs to
- `_bdParkedFollows` ✎: Keeps the saved copy of the open Wire page current
- `_bdReleaseOut`: Removes one output from a Wire router and shifts its cables
- `_bdSeedDropWire`: Removes a backdrop from the record Wire page 1 was built from
- `_bdShowHub`: Says whether a Wire router is the show's own switcher
- `_cmIsMvRef`: Says whether a Wire tile stands for a multiviewer
- `_cmMvAdvDrop` ✎: Puts a multiviewer tile on the page, or moves it
- `_cmMvDropTiles` ≈ _wireAdvDropCustomTiles: Takes a deleted multiviewer's tiles and cables off every drawing
- `_cmMvSimpleForget` ✎: Takes multiviewers off Simple, with their place and cable changes
- `_cmMvSimpleIds`: Lists which multiviewers are on the Simple drawing
- `_cmMvSimpleNodes`: Lists Simple's multiviewers by name, leaving out deleted ones
- `_cmTileColor`: Decides the colour of a destination or AUX tile in Wire
- `_fuWcList`: Lists hand-made Wire source cards not yet in the show
- `_fxCustomOut`: Finds a hand-made destination or AUX card
- `_fxIpSet` ✎: The IP address of a hand-made output card
- `_lbDelWire` ✎: Takes an item's tiles and cables off every Wire drawing
- `_lbWirePageOpen` ✎ ≈ _wireSwitchPageNow: Opens another Wire page in the data, without drawing it
- `_lbfWcClear` ✎: Reset on a hand-made Wire card: cable type, a source its resolution too
- `_lbfWcColour`: Sets a hand-made card's colour, or a random one
- `_lbfWcItem`: Finds one hand-made Wire card in the show
- `_lbfWcK`: Says if a card is a hand-made Wire card
- `_lbfWcKd`: Says if a hand-made card is source, destination or AUX
- `_lbfWcSet` ✎: Changes a hand-made card's name, resolution or cable type
- `_lbhcWire`: Adds a hand-made source, destination or AUX to Wire
- `_lbnMoveRow` ✎: Moves a source's cable to its new router input
- `_slbArr`: Gets the router's input rows or output rows
- `_slbBuildPage1` ✎: Builds Advanced page 1 as a copy of the Simple drawing
- `_slbCableKey`: Builds a cable's hidden name from its tile and router row
- `_slbCableOf`: Finds the tile and router row a cable joins
- `_slbConnect`: Cables a Simple tile to a router row
- `_slbDefaultRows`: Gives the router rows of an unedited Simple drawing
- `_slbDeleteCable`: Deletes a Simple cable; its tile stays on the drawing
- `_slbDropCard` ✎: Puts a dropped card on the Simple drawing, or moves its tile
- `_slbEdit`: Makes one Wire Simple change as one Undo step, then redraws
- `_slbFingerprintPart`: Notes Simple's cabling, to tell later if it changed
- `_slbForgetCable` ✎: Forgets the hand-made path of a Simple cable
- `_slbFree`: Finds the next free router row
- `_slbFreeze` ✎: Saves where every Simple tile sits, before the first edit
- `_slbGeo`: Works out where every Simple tile and the router sit
- `_slbIdCell`: Decides what an ID box shows: the typed ID, else the IP
- `_slbItems`: Lists every item that can be on the Wire Simple drawing
- `_slbKind`: Says if a tile is a source, destination, AUX or multiviewer
- `_slbM`: Gets the saved edits of the Wire Simple drawing, if any
- `_slbMaterialize` ✎: Saves Simple's router rows as they are drawn
- `_slbMoveEnd`: Moves a cable's end to another row or tile, swapping if taken
- `_slbMw` ✎: Gets the Wire Simple drawing's saved edits, starting them if missing
- `_slbRemoveTiles` ✎: Takes tiles off the Simple drawing; they stay in the show
- `_slbRouter`: Works out the names and IDs shown on Simple's router
- `_slbRouterH`: Works out how tall Simple's router is from its rows
- `_slbRowOf`: Finds the router row a tile is cabled to
- `_slbSetLoose` ✎: Marks a Simple tile as cabled or not cabled
- `_slbSetPt`: Saves the ID typed on a Simple router row
- `_slbSetTitle`: Saves a new name for Simple's router, then redraws
- `_slbSettle` ✎ ≈ _wtlSettle0: Moves down the Simple tiles the taller router would cover
- `_slbSettleOnce` ✎: Makes room for Simple's taller router once, without lighting Save
- `_slbState`: Works out Simple's tiles and which router row each cable uses
- `_slbTidy` ✎: Removes empty rows and empty lists from Simple's saved data
- `_slbTitle`: Gives Simple's router name, or Generic Router
- `_slbUnrow` ✎: Takes a tile's cable off its router row
- `_wcrAdvKind`: Says whether an Advanced point is an input or an output
- `_wcrAdvLabel`: Names an Advanced point for the refused-cable warning
- `_wcrSlbKind`: Says whether a Simple point is an input or an output
- `_wcrSlbLabel`: Names a Simple point for the warning, like CAM 1 OUT
- `_wcrSlbSame`: Checks whether two Simple points are the same one
- `_wireAdvAddCustomDest` ✎: Adds a hand-made destination card to Wire Advanced
- `_wireAdvAddCustomDsm` ✎ ≈ _wireAdvAddCustomDest: Adds a hand-made AUX card to Wire Advanced
- `_wireAdvAddCustomSource`: Adds a hand-made source card to Wire Advanced
- `_wireAdvAddDevice` ✎: Adds a converter or network switch to the Wire page
- `_wireAdvAddPatchTile` ✎ ≈ _wireAdvAddSwitcher: Adds a tile filled in from one I/O Patch page
- `_wireAdvAddRouter` ✎: Adds a new router to the Wire Advanced page
- `_wireAdvAddRouterAsym` ✎ ≈ _wireAdvAddRouter: Adds a router with different input and output counts
- `_wireAdvAddSwitcher` ✎ ≈ _wireAdvAddRouterAsym: Adds a switcher tile of a chosen size to the Wire page
- `_wireAdvAsked` ✎: Notes that the question Simple changed was asked (Wire)
- `_wireAdvAutoCellName`: Works out the name a router input shows from its cable
- `_wireAdvAutoCellPt`: Works out a router input's ID from its cable
- `_wireAdvAutoTargetName`: Works out the name a router output shows from its cable
- `_wireAdvAutoTargetPt`: Works out a router output's ID from its cable
- `_wireAdvAutofillRouterCells`: Old name for updating router rows after a new cable
- `_wireAdvDeleteCustom` ✎: Deletes a hand-made Wire card with its tiles and cables
- `_wireAdvDeleteTiles` ✎: Takes the given tiles and their cables off Wire Advanced
- `_wireAdvDeleteWire` ✎: Deletes one cable from the Advanced page
- `_wireAdvDevGeom`: Works out a converter or network switch tile's size and port places
- `_wireAdvDevLabel`: Gives a converter or network switch its name to show
- `_wireAdvDevPort`: Finds one port of a converter or network switch
- `_wireAdvDevRows`: Counts the rows on a converter or network switch
- `_wireAdvDeviceAddPort` ✎: Adds a port to a converter or network switch
- `_wireAdvDeviceById`: Finds a converter or network switch on the open page
- `_wireAdvDeviceField` ✎: Stores the name typed on a converter or network switch
- `_wireAdvDevicePortConn` ✎: Sets the cable type of one converter or switch port
- `_wireAdvDevicePortName` ✎: Stores the name typed on a converter or switch port
- `_wireAdvDeviceRemovePort` ✎: Removes a converter or switch port that has no cable
- `_wireAdvDropCustomTiles`: Takes a removed hand-made card's tiles and cables off every page
- `_wireAdvDropDeadWires` ✎: Removes cables whose tile is gone from the open page
- `_wireAdvDstInBtn`: Adds or removes a destination or AUX tile's backup input
- `_wireAdvEachPage`: Runs one job on every Wire Advanced page
- `_wireAdvEnsurePages`: Keeps one empty spare page at the end of Wire Advanced
- `_wireAdvEnsurePagesNow` ✎: Adds Wire pages until there are three and an empty one
- `_wireAdvFreeSpot`: Finds an empty place on the drawing for a new tool
- `_wireAdvGetDestTemplate`: Finds the destination, hand-made ones too, behind a Wire tile
- `_wireAdvGetDsmTemplate` ≈ _wireAdvGetDestTemplate: Finds the AUX, hand-made ones too, behind a Wire tile
- `_wireAdvHelpers` ✎: Makes sure Wire Advanced has all its lists, pages and names
- `_wireAdvInstOf`: Finds the destination or AUX tile a cable end touches
- `_wireAdvMigrateLegacyWires` ✎: Converts the cables of older Wire Advanced drawings to today's kind
- `_wireAdvNextPageId`: Gives a new Wire page a hidden code nobody uses
- `_wireAdvNodeRect`: Gives one Wire Advanced tile's place and size
- `_wireAdvNormalizeRouterEndpoints`: A destination pulled onto a router hangs off its output side
- `_wireAdvOwnerId`: Tells which tile a port belongs to
- `_wireAdvPageData`: Gets everything on one Wire Advanced page
- `_wireAdvPageUsed`: Says whether a Wire Advanced page has anything on it
- `_wireAdvPushBelow`: Moves Wire tiles down when the tile above them grows
- `_wireAdvReady` ✎: What Wire Advanced needs before it is drawn (cells, page names, old cables)
- `_wireAdvRouterAddPort` ✎ ≈ _wireAdvDeviceAddPort: Adds one input or output row to a router or switcher
- `_wireAdvRouterField` ✎: Stores a router or switcher's typed title or model line
- `_wireAdvRouterInputName` ✎: Stores the source name typed on a router input row
- `_wireAdvRouterOutputName` ✎ ≈ _wireAdvRouterInputName: Stores the destination name typed on a router output row
- `_wireAdvRouterPad` ✎: Gives a router a blank row wherever one is missing
- `_wireAdvRouterRelabel` ✎: Updates the size written on a router after a change
- `_wireAdvRouterRemovePort` ✎ ≈ _wireAdvDeviceRemovePort: Removes a router row without a cable; rows below move up
- `_wireAdvSeedFromSimple` ✎: Fills an empty Advanced page 1 from Simple, named after the show
- `_wireAdvSetCustomField` ✎: Changes one value of a hand-made Wire card, name included
- `_wireAdvSetSrcPortConn` ✎: Sets the cable type of one source output
- `_wireAdvSrcTileH`: Works out how tall a source tile is for its outputs
- `_wireAdvSweepPageWires` ≈ _wireAdvDropDeadWires: Removes cables whose tile is gone from one page
- `_wireAdvSwitcherPt` ✎: Stores the ID typed on a router or switcher row
- `_wireAdvSyncPatchTitles`: Keeps an I/O Patch tile named after its page
- `_wireAdvSyncRouterCells`: Updates router names and IDs from their cables, keeping typed ones
- `_wireAdvTileBottom`: Gives the bottom edge of one Wire tile
- `_wireAdvTileList`: Lists every tile on a Wire Advanced page with its place
- `_wireAdvToggleSrcPortLabels` ✎: Shows or hides the output names on a source tile
- `_wireBuildEdges`: Works out from the presets which sources feed which outputs
- `_wireCableNew` ✎: A new cable; the router's cells follow
- `_wireCableTo` ✎: A cable's end plugged somewhere else
- `_wireCleanUp` ✎: Clean Up: sorts Wire's Advanced tiles into tidy columns
- `_wireConnWrite` ✎: Stores a cable type on a Wire card, tile or port
- `_wireGetEdgeOffset`: Reads how far a cable's middle was moved left or right
- `_wireGetEdgeRoute`: Reads the path a cable was given by hand
- `_wireGetEdgeYOffset` ≈ _wireGetEdgeOffset: Reads how far a cable's middle was moved up or down
- `_wireHubName`: Reads the name typed on Wire Simple's router
- `_wireLogoSet` ✎: The logo of the title block
- `_wireOutConn`: Finds the cable type of a destination, AUX or multiviewer tile
- `_wirePage1Again` ✎: Wire Advanced page 1 built again from Simple
- `_wirePageCopy` ✎: A copy of a Wire Advanced page: its id, '' or 'full'
- `_wirePageGone` ✎: A page of Wire Advanced leaves with everything on it
- `_wirePageName` ✎: A page of Wire Advanced gets a name, one Undo step
- `_wirePaneFlip` ✎: A list of Wire's left panel opens or folds
- `_wirePanelFlip` ✎: A whole side panel of Wire folds or opens
- `_wirePanes` ✎: Which lists of Wire's left panel are open
- `_wirePlaces` ✎: The places the user gave the tiles of Wire Simple
- `_wirePointLabels` ✎: Shows the name boxes beside a tile's output points
- `_wirePointLess` ✎: The last output point of a source's tile goes
- `_wirePointMore` ✎: One output point more on a source's tile
- `_wirePointName` ✎: The name of an output point of a source's tile
- `_wireRenameFollowLayout` ✎: Keeps a renamed source's place and cable in Wire Simple
- `_wireResetEdgeRoute`: Puts a cable back on its automatic path
- `_wireResetLayout` ✎: Reset Layout: puts Wire Simple back to its automatic columns
- `_wireRightFlip` ✎: A block of Wire's right panel opens or folds
- `_wireRightPanes` ✎: Says which sections of Wire's right panel are open
- `_wireRouteFlip` ✎: An output of a router takes an input, or lets go of it
- `_wireRouterEditable`: Says whether a tile's rows can be added or removed
- `_wireRouterSize` ✎: Another size for a router or switcher; says which ports are still in use
- `_wireSet` ✎: Wire's settings, made when there are none
- `_wireSetEdgeOffset` ✎: Saves how far a cable's middle was moved left or right
- `_wireSetEdgeRoute` ✎: Saves or clears the path a cable was given by hand
- `_wireSetEdgeYOffset` ✎ ≈ _wireSetEdgeOffset: Saves how far a cable's middle was moved up or down
- `_wireSetHubName` ✎: Saves the name typed on Wire Simple's router
- `_wireSetSetting` ✎: Stores one Wire setting, such as Simple or Advanced, and redraws
- `_wireSimpleCableMovesCount`: Counts the cables moved by hand in Wire Simple
- `_wireSimpleClearCableMoves` ✎: Forgets every cable moved by hand in Wire Simple
- `_wireSimpleFingerprint`: Notes Simple's items and cables, to tell later if they changed
- `_wireSwitchPage`: Opens another Wire Advanced page, without lighting Save
- `_wireSwitchPageNow` ✎: Puts the open Wire page away and loads the other one
- `_wireThumbs` ✎: The pictures on cards and tiles, made when there are none
- `_wireTileNew` ✎: A source, destination or AUX dropped on the open Advanced page
- `_wireTilesMoved` ✎: Tiles let go in a new place, one Undo step
- `_wireViewDrop` ✎: Takes an old setting of Wire's view out of the show
- `_wtlColor`: Gives a tool's bar colour: its picture's colour, else its own
- `_wtlCopyLook`: Copies Simple's router colour and picture to Advanced page 1
- `_wtlDvTop`: Gives the height above a converter's or network switch's first port
- `_wtlHdr`: Gives the height of a Wire tool's title bar
- `_wtlName`: Gives a Wire tool's name, or its default name
- `_wtlObj`: Finds the router, network switch or converter behind a title bar
- `_wtlPalette`: Gives a Wire tool its stored colour, or a steady default
- `_wtlPicGone` ✎: The picture in a Wire tool's title bar goes
- `_wtlPicSet` ✎: The picture in a Wire tool's title bar, with its colour
- `_wtlSettle`: Makes room once for taller tool bars on older Advanced pages
- `_wtlSettle0` ✎: Moves down the tiles a taller tool bar would cover
- `_wtlSmall`: Says whether a Wire tool has the small title bar (converters)
- `_wtlWas`: Says how tall a tool's title bar was in older versions
- `wireThumbGone` ✎: A card's own picture goes; one Undo step
- `wireThumbSet` ✎: A card's own picture, with the colour it brings; one Undo step
- `wireViewSet` ✎: Writes one thing of Wire's view: zoom, tool, sheet (never an edit)

## architect/io-patch/advanced.js
I/O Patch, what happens: drawing the Advanced pages, their rows and page tabs (14 functions, 64 lines)

- `_ioAdvAdd`: Adds a row to the page and puts the cursor there
- `_ioAdvCommitCount`: Passes on the row count typed in the box
- `_ioAdvCountKey`: Handles Enter and Escape in the row count box
- `_ioAdvOfferResync`: Asks to rebuild page 1 when Simple has changed
- `_ioClosePage`: Closes a patch page, asking first when it has rows
- `_ioCommitRename`: Saves the new name typed on a page tab
- `_ioRenameKeydown`: Handles Enter and Escape while renaming a page tab
- `_ioRenamePage`: Turns a page tab into a box to rename it
- `_ioRenderAdvanced`: Draws the open Advanced page and syncs page 1 first
- `_ioSetPage`: Opens the page tab you clicked
- `_ioSetView`: Switches the I/O Patch between Simple and Advanced
- `_ioSetViewNow`: Shows Simple or Advanced, building page 1 the first time
- `_sysDeviceClass`: Picks the colour look of an output type on its row
- `_sysMachineClass`: Picks the colour look of a machine type on its row

## architect/io-patch/backup-window.js
I/O Patch, what happens: the Backup window (8 functions, 35 lines)

- `_ioBackupClose`: Closes the Backup window
- `_ioBackupOpen`: Opens the Backup window for one source
- `_ioBkAddNamed`: Adds a source typed in the Backup window to the page
- `_ioBkCommit`: Pair button: saves the picked primary and backup
- `_ioBkEsc`: Lets Escape close the Backup window
- `_ioBkOptions`: Lists the sources you can still pick as primary or backup
- `_ioBkPick`: Remembers the primary or backup picked in the Backup window
- `_ioBkRemove`: Removes a pair from the Backup window's list

## architect/io-patch/edit.js
I/O Patch, what happens: picking and typing on cards and rows, Set for all, reset, renaming boxes (29 functions, 329 lines)

- `_bdAskMake`: Asks before the Type menu turns a destination into a backdrop
- `_ioAdvApplyToAll`: Set for all in Advanced: gives one pick to every row
- `_iogResTyped`: Saves a resolution typed on a card, one Undo step
- `_kzNameBoxBlocked`: Refuses a used name typed in an I/O Patch name box
- `_lbDelAdvRow` ≈ _ioP1Map: Trash of a page 1 row: opens the show item's delete window
- `_lbP1Rename`: A name typed on page 1 renames the show item everywhere
- `_nwCancel`: Closes the Notes box without saving
- `_nwCommit`: Saves the typed note and closes the box
- `_rfCommit`: Takes the typed refresh rate, or refuses it with a message
- `_sysAllCustomBack`: Puts the Set for all button back when nothing was typed
- `_sysAllCustomCommit`: Gives the Type typed in Set for all to every row
- `_sysApplyToAll`: Set for all in Simple: gives one pick to every card
- `_sysCloseRemoveAUXModal` ≈ _sysCloseRemoveDestModal: Closes the Remove AUX window
- `_sysCloseRemoveDestModal`: Closes the Remove Destination window
- `_sysCloseRemoveMVModal` ≈ _sysCloseRemoveDestModal: Closes the Remove Multiviewer window
- `_sysCloseRemoveSourceModal` ≈ _sysCloseRemoveDestModal: Closes the Remove Source window
- `_sysCloseRenameModal`: Closes the rename-source window; on cancel puts the old name back
- `_sysConnCommit`: Saves the connector typed on an I/O Patch row or card
- `_sysHandlePick`: Passes on a menu pick as one Undo step
- `_sysHandlePickCore`: Saves the picked menu value on the card, row or cable
- `_sysIoDestRename`: Renames an I/O-only destination from its name box
- `_sysNotesCommit`: Saves a typed note, one Undo step
- `_sysRemoveEscClose` ≈ _sysRmDestEscClose: Escape closes the Remove Source window
- `_sysRenameEscClose`: Escape closes the rename-source window and keeps the old name
- `_sysRmAUXEscClose` ≈ _sysRmDestEscClose: Escape closes the Remove AUX window
- `_sysRmDestEscClose`: Escape closes the Remove Destination window
- `_sysRmMVEscClose` ≈ _sysRmDestEscClose: Escape closes the Remove Multiviewer window
- `_sysRowDelete`: The trash on a card or row: asks if needed, then deletes
- `_sysRowReset`: Reset on a card or row: clears cable type and source resolution

## architect/io-patch/simple.js
I/O Patch, what happens: the card grid (5 functions, 131 lines)

- `_iogAfterWire`: Redraws the card grid after a card's colour or picture changed
- `_iogRmDest`: Opens the Remove window for destinations only
- `_lbAddOptions`: Builds the + Add card's list: new, or put one back
- `_sysRefreshIfOpen`: Redraws the I/O Patch if it is on screen
- `_sysRender`: Redraws the I/O Patch page; adds a multiviewer when none exists

## architect/listens.js
when the Engine says something happened, this is who reacts: the one link from the Engine to the tools and the screen (6 functions, 80 lines)

- `_lbDownload`: Hands a file to the browser as a download
- `_lbHears`: Who reacts to each sentence of the Engine: the one link from the rules to the tools and the screen
- `_lbOtherShow`: Empties what a browser tab carried over: copied things, export choices, what plays or is picked
- `_lbPanelGoneWith`: Closes the Layer panel when its destination just became a backdrop
- `_lbPanelsGone`: Closes the open panels and the colour window after an Undo
- `_lbPreviewsStop`: Pauses the previews on the file cards

## architect/video-presets/advanced-media.js
Video Presets, what happens: the Video tab, importing files, playback, fades, level line (59 functions, 260 lines)

- `_cbMountBg`: Puts the background clip or picture across a combined screen
- `_fileRead`: Reads a file's length, size, sound and cover; refuses one the app cannot read
- `_fsApplyGain`: Boosts a clip's sound when its level is above 100 percent.
- `_fsClearInOut`: Clears the clip's In and Out points.
- `_fsClipPlayToggle`: Play button: plays or pauses the picked clip.
- `_fsEnrichMedia`: Fills in missing details of files added in older versions.
- `_fsGoToLast`: Jumps the picked clip to its last 30, 20 or 10 seconds.
- `_fsImportFiles`: Brings picked or dropped files in, as one Undo step.
- `_fsImportOne`: Adds one file to the library and reads its details.
- `_fsImportSay`: Names the files that could not be read or kept, in one window
- `_fsKeyParts`: Reads a player's label back into preset, destination and layer.
- `_fsLayerKey`: Makes the label that ties a player to its layer.
- `_fsLookFilter`: Turns a layer's colour and filter settings into the picture's look.
- `_fsMarkApply`: Saves a new In or Out, as one Undo step.
- `_fsMarkCtx`: Gathers the picked clip's time, length, In and Out.
- `_fsMountVideos`: Puts the clips and pictures on the Advanced canvas.
- `_fsPause`: Pauses the picked clip.
- `_fsPauseAll`: Pauses every clip when the Advanced page closes.
- `_fsPickMedia`: Opens the file picker to add or relink a file.
- `_fsPickedMedia`: Finds the picture or clip on the picked layer or BG.
- `_fsPlay`: Plays the picked clip.
- `_fsPresetGoToLast` ≈ _fsGoToLast: Jumps every clip in the preset to its last seconds.
- `_fsPresetPause`: Pauses every clip in the preset.
- `_fsPresetPlay`: Plays every clip in the preset together.
- `_fsPresetPlayToggle`: Plays or pauses every clip in the preset.
- `_fsPresetStop`: Stops every clip in the preset, back to In.
- `_fsPreviewToggle` ≈ _lbvPlay: Plays or pauses a clip right on its picture.
- `_fsRateOf`: Turns a saved speed into the player's speed.
- `_fsRelinkAny`: RELINK: offers the file this app keeps under an older clip's name first, else asks for one
- `_fsRelinkAsk`: Asks before a different file replaces a missing one.
- `_fsRelinkFile`: Links a missing file again to the one you picked.
- `_fsRelinkTake` ≈ _fsImportOne: Takes a different file for a clip, with its own details.
- `_fsRemoveMediaAsk`: Asks before a file is removed from the show.
- `_fsSay`: Shows a note that comes by itself, as soon as no question is open
- `_fsSeekFrac`: Moves the playhead to a spot on the timeline.
- `_fsSetCover`: Makes the frame at the playhead the clip's cover.
- `_fsSetFade`: Sets the clip's fade in or fade out time.
- `_fsSetIn`: Sets the clip's In point at the playhead.
- `_fsSetLM`: Changes a clip setting of the picked layer, with Undo.
- `_fsSetLevel`: Sets the picked clip's sound level, 0 to 200 percent.
- `_fsSetOut` ≈ _fsTlTrimStart: Sets the clip's Out point at the playhead.
- `_fsSetSpeed`: Sets the picked clip's playing speed.
- `_fsSizeSay`: A file size in words
- `_fsSpeedOptions`: Lists the speeds the Speed menu offers.
- `_fsSrcListDragLeave`: Clears the left panel's highlight when dragged files leave.
- `_fsSrcListDragOver`: Highlights the left panel when files are dragged over it.
- `_fsSrcListDrop`: Brings in the files dropped on the left panel.
- `_fsStepFrame`: Steps the picked clip one frame back or forward.
- `_fsStop`: Stops the picked clip, back to In.
- `_fsStopKeys`: Stops the clips it is given, back to In.
- `_fsTargetKey`: Finds the clip the timeline controls.
- `_fsTlScrubStart`: Drags the playhead along the timeline.
- `_fsTlTrimStart`: Drags the In or Out handle on the timeline.
- `_fsToggleLoop`: Turns a clip's loop on or off.
- `_fsVolFine`: Shift makes the level line move in small steps.
- `_fsVolKey`: Arrow keys move the level line.
- `_fsVolReset`: Double-click puts the clip's sound back to 100 percent.
- `_fsVolStart`: Drags the level line to change a clip's sound.
- `_lbvPlay`: Plays or pauses a clip in its card's picture

## architect/video-presets/advanced.js
Video Presets, what happens: the Advanced page: opening, its canvas, its side panels and properties (32 functions, 233 lines)

- `_fsApplyLook`: Shows the picked picture's colour settings on the canvas.
- `_fsAssignLayer`: Puts a source on a layer and picks that layer.
- `_fsBuildSourceOptions`: Lists the sources Advanced's source menu offers.
- `_fsClearLayer`: Un-picks the layer on the Advanced page.
- `_fsDrowClick`: Picks a destination from its row in the Advanced list
- `_fsDrowProps`: Opens Destination Properties from a row in the Advanced list
- `_fsEscLetGo`: Lets go of everything picked on the Advanced page
- `_fsEscPicked`: Says if anything is picked on the Advanced page
- `_fsGeomCommit`: Ends a crop change: one Undo step, then a redraw.
- `_fsGeomLive`: Crops the picked picture live while a crop slider moves.
- `_fsGeomReset`: Full picture button: takes the crop off.
- `_fsLbcAdd` ≈ _iogAdd: Handles a click on the Advanced panel's + Add cards
- `_fsLook`: Changes a colour setting live as its slider moves.
- `_fsRenameContentUI`: Checks a new source name, refuses used ones, then renames.
- `_fsSecAction`: Copies, pastes or resets one section's settings.
- `_fsSelectLayer`: Picks a layer on the Advanced page.
- `_fsSetContentColor`: Sets the picked source's colour tag.
- `_fsSetFit`: Sets how a picture fits its layer: fit, fill, stretch, 1:1.
- `_fsSetLayerNameUI`: Saves the name typed for the picked layer.
- `_fsSetPropTab`: Switches the right panel between Preset and Layers.
- `_fsSetSrcTab`: Switches the left panel between Images and Video.
- `_fsSwapSource`: Changes the source on the picked layer or BG.
- `_fsToggleLook`: Turns black and white, negative or sepia on or off.
- `_fsTogglePane`: Opens or folds a section of the Advanced left panel
- `_fsTogglePanel`: Folds or unfolds a side panel on the Advanced page.
- `_vpSetView`: Switches Video Presets between Simple and Advanced
- `closeFullscreen`: Closes the Advanced page and goes back to Simple
- `fsFitScreen`: Fits the Advanced canvas to the window's width
- `fsPanelResizeStart`: Drags a side panel wider or narrower.
- `fsSwitchPreset`: Opens another preset on the Advanced page.
- `fsZoomBy`: Zooms the Advanced canvas in or out at the pointer
- `fsZoomReset`: Puts the Advanced canvas back to 100%, centred

## architect/video-presets/aux-boxes.js
Video Presets, what happens: AUX / DSM boxes and their panel (7 functions, 204 lines)

- `_fsAssignAux`: Sets what an AUX shows in this preset.
- `_lbxPill`: AUX button: one click switches it, two clicks open its panel
- `_lbxPillRun`: Switches an AUX on or off after a single click
- `_lbxRemoveAux`: Remove button of an AUX: opens the delete window
- `dsmPanelSelContent`: Takes the content picked in the AUX panel and closes it
- `openDSMPanel`: Opens the AUX / DSM window and saves what you change
- `removeLastDSM`: Asks, then removes the last AUX from every preset

## architect/video-presets/backgrounds.js
Video Presets, what happens: BG colours, pictures, clips and a SOURCE as BG (16 functions, 262 lines)

- `_bgsAfter`: Redraws the canvas and the size boxes after a background change
- `_bgsFrameSoon`: Asks for the background's outline to be redrawn shortly
- `_bgsFrameSync`: Draws the background's outline and its four corner handles
- `_bgsGeom`: Works out where a clip is drawn inside its background box
- `_bgsGrabDown`: Checks if a mouse press should start moving the background
- `_bgsInput`: Reads the typed size and place of a SOURCE background
- `_bgsListPick`: Uses the source clicked in the list as the background
- `_bgsMode`: Handles the VIDEO and SOURCE buttons of a background
- `_bgsOpen`: Gets the background row ready when the colour window opens
- `_bgsStartMove`: Moves a SOURCE background while you drag it, with snapping
- `_bgsStartResize`: Resizes a SOURCE background while you drag a corner
- `_bgsVideo`: Asks for a video file and makes it the background
- `_fsAssignBg`: Makes a source, clip or picture a destination's BG.
- `clearPresetColor`: Removes a preset's own background so it follows the first preset
- `setScreenColor`: Gives the picked colour to a destination, preset or content name
- `triggerScreenImageUpload`: Asks for a picture and makes it the background or logo

## architect/video-presets/canvas.js
Video Presets, what happens: drawing the canvas, the preset rows and their boxes, fitting the Simple canvas, the move arrows (18 functions, 319 lines)

- `_copiedNameNow`: The name a copied preset's source has in the show today
- `_copiedNamesNow`: Gives a preset about to be pasted the names of today
- `_cycleSelLayer`: Picks the next or previous filled layer (Tab key)
- `_execMove`: Moves a destination when a move arrow is clicked
- `_lbSwapMove`: Does the swap when a move arrow is clicked
- `_presetResetRun`: Runs the preset reset as one Undo step, closes open panels
- `_rcBlendGroups` ≈ _bgGroups: Draws each blend's total size on the canvas
- `_safeToggleMinimize`: Folds a preset row unless a box or button was clicked
- `canvasBgClick`: Lets go of the pick when empty canvas is clicked
- `layerChipClick`: Picks a layer you click; a second click opens its panel
- `lbStartShow`: Opens Quick Show Setup from the empty canvas card.
- `pastePreset`: Pastes the copied preset over another, keeping its name and notes
- `resetPreset`: Opens the Reset preset window with its tick boxes
- `screenClick`: Picks a destination when its box is clicked
- `setAOIField`: Takes a typed AOI number and keeps it inside the destination
- `setDeadFt`: Sets the gap between two destinations to the typed feet
- `setDeadPx`: Sets the gap between two destinations to the typed pixels
- `showMoveSymbol`: Shows the move arrows on a destination

## architect/video-presets/destination-panel.js
Video Presets, what happens: Destination Properties, the blend window, resolution picker of a destination, approval pills (33 functions, 600 lines)

- `_bdFmtBox`: Rewrites a typed backdrop size the way it was understood
- `_bdProps`: Opens a backdrop's Destination Properties and saves what is changed
- `_bdPropsImg`: Sets a backdrop's picture from its properties window
- `_bdPropsImgClear`: Removes a backdrop's picture from its properties window
- `_blendPopupEsc`: Closes the blend window when you press Escape
- `_bzpCb`: Flips the One combined screen switch in the blend window
- `_lbxRemoveDest`: Remove button of a destination: opens the delete window
- `_ledApply`: Apply: one Undo step for the size (the Engine's _sysSetMeta, the no-overlap guard may put it back) and the tile map (destLed), then the window is rebuilt and says what it kept
- `_ledKey`: Enter in a box of the LED window applies
- `_ledNameDone`: the name box is left: a new name renames the destination everywhere through the Engine (a used name is refused), then the words come back
- `_ledNameKey`: keys in the name box: Enter renames, Escape puts the words back; nothing reaches the trigger under it
- `_ledOutsideClick`: a press outside the LED window closes it; its own menu, a question or a note do not
- `_ledPick`: a row of the Destination menu: Custom… opens the name box, a destination is picked on the canvas and shown in the window
- `_ledSay`: the LED window's own warning (a size out of range, a tile map with a part missing)
- `_ledSelKey`: Enter, Space or Alt + Down on the Destination trigger opens its menu
- `_refreshBlendPopup`: Reopens the blend window so its numbers are up to date
- `_spApplyEnd`: Saves the EDID note box and ends the undo step
- `_spTool`: Copies, pastes or resets a destination's size, position or rotation
- `breakBlend`: Breaks a blend by pushing the destinations apart, closes the window
- `closeBlendPopup`: Closes the blend window
- `closeLedPopup`: closes the LED window (a name still being typed is taken first), its menu and its outside-click listener
- `closeModal`: Closes the Add Destination window
- `closeResWarn`: Closes the unusual resolution warning
- `closeScreenPanel`: Closes Destination Properties
- `confirmScreen`: Adds the destination typed in the Add Destination window
- `openModal`: Opens the Add Destination window with a free name filled in
- `openResWarn`: Opens the unusual resolution warning with its approval tick
- `openScreenPanel`: Opens Destination Properties and saves what you change
- `setBlendPctFromPopup`: Sets a blend from the percent typed in the blend window
- `setBlendPx`: Sets a blend to the typed pixels by moving destinations
- `setDestResFromPopup`: Changes a destination's size from the blend window, moving its neighbours
- `setRotationSmart`: Rotates a destination, asking first when the layout would be lost
- `spSetShowMode`: Switches a destination's layers between labels and shapes only

## architect/video-presets/display.js
Video Presets, what happens: the Display output window (1 functions, 4 lines)

- `_dispToggle`: The Display button: opens or closes the output window

## architect/video-presets/drag.js
Video Presets, what happens: dragging, resizing and rotating destinations, layers and AOI with the pointer, snap guides (18 functions, 550 lines)

- `_bdDragBlocked`: Puts a drag back when it would overlap a backdrop
- `_fsCanvasDragOver`: Highlights where a dragged source would land on the canvas.
- `_fsCanvasDrop`: Puts a dropped source on the layer, BG or AUX.
- `_fsClearDropHot`: Clears the drop highlight when a drag ends.
- `_fsPointerZoom`: Gives the zoom a drag on the Advanced canvas must use
- `_fsSrcDragStart`: Starts dragging a source card out of the left panel.
- `_homeTrySnap`: Works out where a dragged destination snaps to its neighbours
- `_ledAfterDrag`: true for the rest of the input task after a destination drag ended, so the click that follows opens no LED window
- `presetDragEnd`: Tidies up after a preset row is dragged
- `presetDragOver`: Shows where a dragged preset row will land
- `presetDragStart`: Starts dragging a preset row and dims it
- `presetDrop`: Moves a dragged preset to its new place in the order
- `startAOIMove`: Moves the AOI box while you drag it
- `startAOIResize`: Resizes the AOI box while you drag a corner
- `startHomeScreenDrag`: Moves a destination, and its blend group, while you drag
- `startLayerDrag`: Moves a layer while you drag it, with snapping
- `startLayerResize`: Resizes a layer while you drag one of its corners
- `startResize`: Resizes a destination as you drag its corner

## architect/video-presets/layer-panel.js
Video Presets, what happens: the Layer panel, the layer strip and the see-through view (36 functions, 581 lines)

- `_lbvBg`: Shows a file's cover instead of a colour dot in lists
- `_lfxApply`: Redraws the canvas after a Layer panel change
- `_lfxAspectLock`: Switches the layer's aspect lock and reshapes the layer to match
- `_lfxGeoChange` ≈ _lfxGeoLive: Older way to apply a typed layer position or size
- `_lfxGeoCommit`: Ends a position or size edit and redraws
- `_lfxGeoLive`: Moves or resizes the layer as you slide or type
- `_lfxHexInput`: Sets a border or shadow colour from a typed code
- `_lfxMirror`: Updates the panel's numbers while you drag a layer
- `_lfxNumInput`: Sets a border, shadow or effect number from its box or slider
- `_lfxOpInput`: Sets the layer's opacity from its box or slider
- `_lfxOpenColor`: Opens the colour window for a layer's border or shadow
- `_lfxSecAction`: Copies, pastes or resets one section of the open layer
- `_lfxSnapNow`: Gives the layer its picture's shape with one click
- `_lfxTog`: Turns a layer effect on or off from its panel button
- `_lfxToggleSec`: Opens or folds a section of the Layer panel
- `_lpNameRemoveAsk`: Asks before removing a custom name and lists where it is used
- `_lpRemoveAll`: Asks, then takes a layer out of every preset
- `_lpRemoveHere`: Takes a layer out of this preset and closes the panel
- `_lpSwitchMode`: Switches the open Layer panel between Simple and Advanced
- `_lsClick`: Picks the background or layer you click on the strip
- `_lsDbl`: Opens the properties of the strip button you double-click
- `_lsWheel`: Scrolls the layer strip with the mouse wheel
- `_vpApplyLayerSize`: Applies the Layer panel's size boxes as one undo step
- `applyLayerSize`: Sets a layer's size from the panel's width and height boxes
- `closeCustomModal`: Closes the Custom Name window
- `closeLayerPanel`: Closes the Layer panel and the colour window it opened
- `closePicker`: Closes the content picker of a layer
- `confirmCustom`: Saves the typed custom name and puts it on the layer
- `lpApplyCustomName`: Puts the typed Custom Name and size on a layer
- `lpCropChange`: Crops the layer as you type in its mask boxes
- `lpCustom`: Opens the Custom Name window for this layer
- `lpPickCommonContent`: Puts a common content type on a layer, closes the panel
- `openLayerEdit`: Opens the Layer panel to edit one layer
- `openLayerPanel`: Opens the Layer panel, on its Simple side unless told otherwise
- `openLayerPanelSimple` ≈ openLayerPanel: Opens the Layer panel on its Simple side
- `openLayerPanelWithMode`: Opens the Layer panel and saves what you change

## architect/video-presets/quick-setup.js
Video Presets, what happens: Quick Show Setup and Edit Show Info (25 functions, 246 lines)

- `_bdQsApply`: Applies the rows' Backdrop switches when the show is updated
- `_bdQsGate`: Asks before Update Show turns destinations with content into backdrops
- `_bdQsImg`: Picks a picture for a backdrop row in Quick Setup
- `_bdQsImgClear`: Removes a backdrop row's picture in Quick Setup
- `_bdQsLive`: Finds the show's backdrop behind an Edit Show Info row
- `_bdQsSetFt`: Takes the backdrop length or height typed in a row
- `_bdQsToggle`: Turns a Quick Setup row into a backdrop or back
- `_kzQsClash`: Says what already has the name typed in a row
- `_kzQsCountRefused`: Refuses fewer rows when only backdrops would be left
- `_kzQsFocus`: Remembers what a row's name box read when entered
- `_kzQsGate`: Stops Build or Update when names clash or no screen is left
- `_kzQsNameCommit`: Puts a row's old name back when the new one is taken
- `_qsApplyMeta`: Saves Quick Setup's project boxes into the show
- `_qsRows`: The rows of Quick Setup's window as the Engine wants them
- `closeQS`: Closes Quick Show Setup
- `confirmQS`: Builds the new show from what you set in Quick Setup
- `confirmQSEdit`: Applies Edit Show Info to the show, keeping your layers
- `openQS`: Opens Quick Show Setup for a new show
- `qsAdjust`: Adds or removes one destination, AUX or preset in Quick Setup
- `qsApplyRes`: Sets a Quick Setup row's resolution, or all rows' when asked
- `qsGetRes`: Gives the resolution chosen for a Quick Setup row
- `qsOpenResPicker`: Opens the resolution list for a Quick Setup row
- `qsScreenNameChange`: Keeps the name typed for a Quick Setup row
- `qsToggleScreen`: Opens or folds a destination row in Quick Setup
- `qsToggleSetDefault`: Switches Quick Setup's Set default for all on or off

## architect/video-presets/table.js
Video Presets, what happens: the combinations table (7 functions, 140 lines)

- `_homeClearOpen`: Clears the open mark on the table's cells.
- `_homeOpenDropdown`: Opens or closes the panel for a table cell's arrow.
- `_vpSetDestNotes`: Saves a destination's note and updates its other table rows
- `rowClick`: Picks a destination when its table row is clicked
- `screenDragStart`: Starts dragging a destination's row in the table
- `startPanelResize`: Drags the combinations table taller or shorter.
- `toggleTableCollapse`: Folds or unfolds the combinations table.

## architect/wire/advanced.js
Wire, what happens: the Advanced drawing: drawing the page, its tiles, picking, dragging, aligning (15 functions, 1173 lines)

- `_cmMvAdvPos`: Works out where a multiviewer tile and its inputs are drawn
- `_wireAdvDrop`: Makes a tile where a card is dropped on Advanced
- `_wireAdvSetSrcPortName`: Stores an output name typed on a source tile
- `_wireAdvSrcOutBtn`: Adds or removes a source tile's output, asking about names
- `_wireAlignPanelDock`: Puts the Align panel back in its usual place
- `_wireAlignPanelDragStart`: Lets you drag Wire's Align panel around
- `_wireAlignSelected`: Lines up the picked Wire tiles on an edge or centre
- `_wireAlignSelectedRects`: Lists the picked Wire tiles with their place and size
- `_wireAlignUndo`: The Align panel's Undo button
- `_wireCommitRenameSource`: Renames a source everywhere from its tile; refuses a used name
- `_wireDistributeSelected`: Puts equal gaps between three or more picked Wire tiles
- `_wireRenderAdvancedDiagram`: Draws the whole Wire Advanced page, tidying its data first
- `_wireSelectNode`: Picks or lets go of a tile on the Wire drawing
- `_wireStartMarquee`: Drags a box on the Wire drawing to pick tiles
- `_wireStartNodeDrag`: Drags one or several Wire tiles, their cables following

## architect/wire/cables.js
Wire, what happens: cable paths, hops, looks, dragging a cable's end, the Cable Colour Code (24 functions, 518 lines)

- `_cmMvEdgeStyle` ≈ _wireDestEdgeStyle: Decides how the cable to a multiviewer looks
- `_lbuKeyRows`: Lists every cable on the page for the printed colour code
- `_wcrAdvRefuse`: Refuses an Advanced cable between two inputs or two outputs
- `_wcrSlbRefuse`: Refuses a Simple cable between two inputs or two outputs
- `_wireAdvCustomDestEdgeStyle` ≈ _wireDestEdgeStyle: Decides how the cable to a hand-made destination or AUX looks
- `_wireAdvStartEndDrag`: Drags one end of a cable to another port
- `_wireAdvStartWireDraw`: Draws a new cable by dragging from a tile's dot
- `_wireAutoRoute`: Sends a cable around tiles when it would cross one
- `_wireBezierPts`: Turns a curved cable into points along its way
- `_wireDestEdgeStyle`: Gives an output's cable its colour and line style by type
- `_wireEdgeExtraAttrs`: Adds the dashes and arrowhead of a typed cable
- `_wireEdgeStyle`: Decides how a source's cable looks: type or source colour
- `_wireParsePathSegs`: Splits a drawn cable path into its pieces
- `_wirePolyHitsAny`: Says whether a cable path touches any tile
- `_wireRectsFromPositions`: Lists the tiles a cable must go around
- `_wireRouteFromPoints`: Turns a cable's corner points back into a path to store
- `_wireRouteGrid`: Finds a square-cornered way around the tiles
- `_wireRoutePath`: Turns a cable's stored path into a line to draw
- `_wireRoutePolyline`: Finds the corner points of a cable as drawn
- `_wireRoutedPathString`: Writes the path of a cable that goes around tiles
- `_wireSegHitsRect`: Says whether a straight piece of cable touches a tile
- `_wireSrcPortEdgeStyle`: Decides how the cable from one source output looks
- `_wireStartMidHandleDrag`: Drags the middle of a cable to move it aside
- `_wireStartSegHandleDrag`: Drags one straight run of a cable to reshape it

## architect/wire/cards.js
Wire, what happens: the left panel, its cards, hand-made cards, uploaded pictures (14 functions, 224 lines)

- `_cmMvCycle`: A click on a multiviewer's picture shows the next one
- `_cmMvDragStart` ≈ _wireAdvDragStart: Starts dragging a multiviewer card onto the drawing
- `_cmMvResPick`: Opens the resolution list for a multiviewer card
- `_lbfWcPick`: Saves a menu pick on a hand-made Wire card
- `_lbfWcRename`: Renames a hand-made card and refreshes its name box
- `_lbfWcReset`: Asks, then clears a hand-made card's cable type and resolution
- `_lbhcPlus`: The + of a Wire section: adds a card or asks
- `_wireAdvDestDragStart` ≈ _wireAdvDragStart: Starts dragging a destination card onto the drawing
- `_wireAdvDragStart`: Starts dragging a source card onto the drawing
- `_wireAdvDsmDragStart` ≈ _wireAdvDragStart: Starts dragging an AUX or DSM card onto the drawing
- `_wireConnCommit`: Saves the connector typed on a Wire card or port
- `_wireRemoveThumbnail`: Removes the uploaded picture from a card
- `_wireRenderSourcesPanel`: Draws Wire's left panel: source, destination, AUX and multiviewer cards
- `_wireUploadThumbnail`: Uploads a card's picture and gives the item its main colour

## architect/wire/details.js
Wire, what happens: the right panel: Details, Presets, Project Info (4 functions, 46 lines)

- `_fxIpCommitCustom`: Stores the IP typed for a hand-made destination or AUX
- `_wireIpCommit`: Reads the IP typed for a source and has it stored
- `_wireSelectPreset`: Picks the preset Wire highlights, or lets it go
- `_wireUploadLogo`: Asks for the company logo, shrinks it and stores it

## architect/wire/page.js
Wire, what happens: opening and closing Wire, its bar, zoom, Fit, page tabs, panes, keys (28 functions, 311 lines)

- `_cmMvPaneToggle` ≈ _wireTogglePane: Folds or unfolds the Multiviewers section in Wire's left panel
- `_wireAdvDeleteSelected`: Deletes the picked tiles and their cables
- `_wireAdvOfferResync`: Offers to rebuild Advanced page 1 when Simple has changed
- `_wireApplyRightPanes`: Shows Wire's right panel sections open or folded
- `_wireBeginRenamePage`: Turns a Wire page tab into a box to rename it
- `_wireBindPinch`: Pinch or Ctrl and wheel zooms Wire at the pointer
- `_wireCancelRenamePage`: Closes a page tab's rename box without saving
- `_wireClosePage`: Closes a Wire Advanced page, asking first if it has content
- `_wireCommitRenamePage`: Saves the new name typed on a Wire page tab
- `_wireCopyPage`: Copies a Wire Advanced page to a new page
- `_wireEscClose`: Wire's keys: Delete removes the pick, Escape steps back or leaves
- `_wireEscPopups`: Escape in Wire closes the top pop-up first
- `_wireGetZoom`: Gives Wire's zoom, kept between 10 and 300 percent
- `_wireRefreshIfOpen`: Redraws Wire if it is on screen
- `_wireRenameKeydown`: Enter saves a page tab's new name, Escape cancels
- `_wireRender`: Redraws the whole Wire page: drawing, cards, tabs and details
- `_wireRenderTabs`: Draws Wire's Simple and Advanced switch
- `_wireSetTool`: Picks Wire's Select, Hand or Align tool and remembers it
- `_wireSetZoom`: Sets Wire's zoom, updates the percent and redraws
- `_wireSwitchToAdvanced`: Opens Wire Advanced; the first time asks and builds page 1
- `_wireSwitchToSimple`: Goes to Wire Simple and fits the drawing
- `_wireTogglePane`: Folds or unfolds one section of Wire's left panel
- `_wireTogglePanelCollapse`: Folds or opens Wire's left or right side panel
- `_wireToggleRightPane`: Folds or opens one section of Wire's right panel
- `_wireZoomBy`: Zooms Wire in or out one step
- `_wireZoomFit`: Fit: zooms and centres so the whole drawing shows
- `_wireZoomReset`: Puts Wire's zoom back to 100 percent
- `openWireMode`: Opens the Wire page, draws it and fits it on screen

## architect/wire/simple.js
Wire, what happens: the Simple drawing and its handles (7 functions, 217 lines)

- `_cmSimpleDragOver`: Lets a dragged card be dropped on the Simple drawing
- `_cmSimpleDrop`: Drops a card on the Simple drawing where the pointer is
- `_slbCurve`: Gives the curve of a cable while it is dragged
- `_slbDeleteKey`: Delete key in Simple: removes the picked cable or tiles
- `_slbPointDown`: A press on a point starts a new cable or moves one
- `_slbRenderDiagram`: Draws the whole Wire Simple drawing, on screen or for paper
- `_slbStartEndDrag`: Drags one end of a Simple cable to another point

## architect/wire/tools.js
Wire, what happens: routers, switchers, converters, network switches, the I/O page tile, their title bars and menus (16 functions, 136 lines)

- `_wireAdvAddDeviceCustom`: Asks how many ports, then adds the converter or network switch
- `_wireAdvAddRouterCustom`: Asks for a router size, then adds it and remembers it
- `_wireAdvAddSwitcherCustom`: Asks for inputs and outputs, remembers the size, adds the switcher
- `_wireAdvResizeRouter`: Asks for a new size, then resizes the router or switcher
- `_wireRenderStyleBar`: Draws the I/O Tools button on Wire Advanced
- `_wireRtClick`: Routes an input to an output by pressing their two keys
- `_wireSaveCustomRouter`: Remembers a custom router size on this computer, eight at most
- `_wireSaveCustomSwitcher` ≈ _wireSaveCustomRouter: Remembers a custom switcher size on this computer for later
- `_wtlCommitName`: Saves a name still being typed before the next click acts
- `_wtlDone`: After a tool's picture changes: marks the show unsaved and redraws
- `_wtlDown`: Notes where the mouse went down on a tool's picture
- `_wtlKey`: Enter or Space uploads or removes a tool's picture
- `_wtlPenName`: The pencil puts the cursor in the tool's name box
- `_wtlRemovePic`: Removes a tool's picture, in one Undo step
- `_wtlUp`: A plain click on a tool's picture opens the upload
- `_wtlUpload`: Lets the user pick a picture and puts it on a tool

## gui/bars.js
top bar, bottom bar, switching between the tools, the Modifiers menu, zoom, tooltips, the autosave note (47 functions, 487 lines)

- `_advApply`: Turns the Modifiers on or off to match saved settings.
- `_advClearToggles`: Turns the Modifiers button's arrow back.
- `_advCur`: Gives the Modifiers switches as this window shows them.
- `_advLoad`: Reads the Modifiers switches saved on this computer.
- `_advNow`: Reads which Modifiers are on in this window.
- `_advReflectBtn`: Put a dot on the old Modifiers button, which is gone.
- `_advReflectMenu`: Ticks the Modifiers that are on in the menu.
- `_advSave`: Saves the Modifiers switches on this computer.
- `_lbCanvasGroupPress`: Lets go of your pick when you press the Canvas read-out
- `_lbCvFit`: Makes long numbers fit in the top bar's Canvas boxes
- `_lbDelPage`: Says which tool is open: Wire, I/O Patch or Video Presets
- `_lbInfoBox`: Puts the show's name, date, venue or size into its box in the toolbar
- `_lbInfoLive`: A write into one of the toolbar's five boxes is a write into the show
- `_lbInfoTake`: Takes what is in the toolbar's boxes into the show (typing, and what the browser put back on a reload)
- `_lbNameTyped`: A name set in Wire's Project Info counts as typed in the toolbar
- `_lbNavLitSoon`: Turns the open tool's button white as the highlight lands
- `_lbNavOneClock`: Keeps the highlight's slide and the colour fades in step
- `_lbToolbarWatch`: Measures the top bar again whenever its size changes
- `_lbUNPages`: Says which pages are open: Wire, I/O Patch, Advanced
- `_lbqTabTip`: Shows a page tab's full name when it is cut off
- `_lbrTabWheel`: The mouse wheel scrolls a long row of page tabs
- `_ledOn`: is Modifiers › LED on in this window (body class adv-led)?
- `_mountSegThumbs`: Places the sliding highlight on every switch on screen
- `_pageCopyBtnHTML`: Draws the copy-page button on a page tab
- `_pageTabStyle`: Gives page tabs one look in Wire and I/O Patch
- `_segOne`: Slides the highlight under the chosen button of a switch
- `_segScheduleMount`: Asks for the switch highlights to be placed shortly
- `_showAutoSaveIndicator`: Shows the small Saved or Auto-save Failed note
- `_syncUndoButtons`: Lights or dims the Undo and Redo buttons
- `_topbarExitClick`: The Exit button: leaves Wire or I/O Patch for Video Presets
- `_topbarMeasureHeight`: Measures the top bar so pages start right below it
- `_topbarMoveNavThumb`: Slides the highlight to the tool button that is open
- `_topbarSafeTop`: Gives the highest place a pop-up can sit below the top bar
- `_topbarSetActiveView`: Marks which tool is open in the top bar
- `_updateDirtyIndicator`: Turns the Save button gold when there are unsaved changes
- `_wayAfterAdd`: After + Preset: opens it in Advanced, or shows a note.
- `_wayPageUp` ≈ _lbDelPage: Says whether Wire or the I/O Patch is showing.
- `closeAdvancedMenu`: Closes the Modifiers menu.
- `closeSystem`: Closes the I/O Patch page and returns to Video Presets
- `fitCanvasFromMenu`: Runs Fit Canvas from the Modifiers menu
- `loadAdvSettings`: Puts the saved Modifiers back when the app starts.
- `openSystem`: Opens the I/O Patch page and closes the other tools
- `openVideoPresets`: Goes back to Video Presets by closing Wire and I/O Patch
- `pagesToTop`: another show is open: each of its pages starts at the top, also those not shown
- `renderStats`: Updates the canvas size and the counts in both bars
- `toggleAdvFeature`: Flips a Modifier: AOI, Blend Zones, Dead Space or Free Position.
- `toggleAdvancedMenu`: Opens or closes the Modifiers menu under its button.

## gui/calendar.js
the date calendar (24 functions, 252 lines)

- `_lbCalAct`: Does what a clicked calendar button is for
- `_lbCalAdd`: Adds days to a date
- `_lbCalAddMonths`: Adds months to a date, keeping the day where possible
- `_lbCalClose`: Closes the calendar and puts the cursor back in its box
- `_lbCalCommit`: Writes the picked date in its box and closes
- `_lbCalFitHeight`: Makes the calendar scroll when the window is too short
- `_lbCalFocusActive`: Puts the keyboard on the calendar's current day
- `_lbCalFromIso`: Reads a year-month-day text as a date
- `_lbCalGo`: Moves the keyboard to another day or month
- `_lbCalIso`: Writes a date as year-month-day
- `_lbCalKey`: Turns a date into a number, for comparing days
- `_lbCalKeys`: Handles every key pressed in the calendar
- `_lbCalLong`: Writes a date in words, like April 8, 2026
- `_lbCalOpen`: Opens the calendar for a date box
- `_lbCalPaint`: Marks the picked days, today and the keyboard's day
- `_lbCalParse`: Reads a Show Dates text back into first and last day
- `_lbCalPick`: Takes a clicked day as the date, start or end
- `_lbCalPlace`: Places the calendar by its box, or closes it when hidden
- `_lbCalRender`: Draws the days of a month, or the twelve months
- `_lbCalText`: Writes the Show Dates text from a first and last day
- `_lbCalToday`: Gives today's date
- `_lbCalToggle`: Opens or closes the calendar from its button
- `_lbCalWatch`: Keeps the calendar by its box, closing it when a message opens
- `_lbCalYmd`: Makes a date, or nothing when that day does not exist

## gui/cards.js
the one card all three tools share, the + Add cards, the delete and add windows shared by the tools (37 functions, 366 lines)

- `_cableEdge`: The flat line around a tile of the Wire drawing in its cable type's colour
- `_cableRing`: The flat line around a card's picture in its cable type's colour
- `_iogAddHTML`: Builds a + Add card: the empty outline of a card
- `_iogCardHTML`: Builds the one card all three tools show
- `_iogCloneWireCss`: Gives the I/O Patch cards the same look as Wire's cards
- `_iogFirstAdd`: Finds a section's first visible + Add card
- `_iogOutObj`: Collects what a destination, AUX or multiviewer card shows
- `_iogPen`: Card's pencil: puts the cursor in the name box
- `_iogSrcObj`: Collects what a source's card shows
- `_kmSwap`: Moves a card's picture to the right of its text
- `_lbDelAsk`: Opens the delete window: tick where the item goes from
- `_lbDelNote`: Writes what the ticked delete will do, under the ticks
- `_lbMvClash`: Add multiviewer: asks who gets a name already in use
- `_lbcAfterSys`: Redraws Wire or Advanced after a card edit made there
- `_lbcCloneCss` ≈ _iogCloneWireCss: Gives the Wire and Advanced left panels the card's look
- `_lbcLater`: Holds a card panel's redraw until the mouse button is released
- `_lbcOutCard`: Builds a destination or AUX card for the left panels
- `_lbcSrcCard`: Builds a source card for the Wire and Advanced left panels
- `_lbgSbFit`: Widens a left panel when its scroll bar takes room
- `_lbhcDelAsk`: Delete window of an I/O-only output, and the delete itself
- `_lbnChipBack`: Puts the number back in a card's number box
- `_lbnChipHTML`: Builds the number box on a card, like S3
- `_lbnCommit`: Takes a number typed on a card; refuses a used one
- `_lbnEdit`: Click a card's number to type one; switched off now
- `_lbnKey`: Enter and Escape in a card's number box
- `_lbsDelHintVP`: Hint beside the Video Presets tick in the delete window
- `_lbsDelNoteVP`: Writes what happens when an output leaves Video Presets only
- `_lbxDelBody`: Writes the words of the older delete question
- `_mvPicSrc`: Gives the picture a multiviewer's card or tile shows
- `_mvPicThumbOpen`: Builds the multiviewer picture you click on its card
- `_wireAutoThumbHTML`: Draws a coloured picture with the name when none is uploaded
- `_wireCableBtnHTML`: Draws the Cable Type button on a card
- `_wireNodeColorRowHTML`: Draws the colour bar and random-colour button on an output card
- `_wireThumbHintHTML`: Draws the small upload arrow on a card's picture
- `buildModalSwatches`: Draws the colour squares in the Add Destination window.
- `pickModalColor`: Picks the new destination's colour in the Add Destination window.
- `pickModalImage`: Picks a picture for the new destination's background.

## gui/colour-window.js
the colour window (15 functions, 298 lines)

- `closeColorPop`: Closes the colour window
- `cpApply`: Apply button: gives the picked colour to what is being coloured
- `cpBindEvents`: Makes the colour window's square, sliders and boxes respond
- `cpBuildSwatches`: Draws the row of ready-made colours
- `cpDrawSpectrum`: Draws the big colour square in the colour window
- `cpQuickPick`: Picks one of the small ready-made colours
- `cpRefresh`: Redraws every part of the colour window
- `cpSetFromHex`: Sets the colour window to a given colour
- `cpUpdateAlpha`: Places the opacity slider's handle and tints its track
- `cpUpdateCursor`: Places the marker on the colour square
- `cpUpdateHueThumb`: Places the handle on the hue slider
- `cpUpdateInputs`: Fills the hex, RGB and opacity boxes and the preview
- `openColorPop`: Opens the colour window on a destination's background
- `openLabelColorPicker`: Opens the colour window for a content name's own colour
- `openModalColorPicker`: Opens the colour window for the Add Destination window.

## gui/help.js
Help, the keyboard map, Accessibility, skins, the getting-started tips (35 functions, 384 lines)

- `_a11yFit`: Makes the page fit the window at every UI Size.
- `_a11yLoad`: Reads the Accessibility settings saved on this computer.
- `_a11yReflectActive`: Shows the current choices in the Accessibility tab.
- `_a11yReflectColorSwatches`: Shows the content type colours in the Accessibility tab.
- `_a11ySave`: Saves the Accessibility settings on this computer.
- `_a11yStyleBtn`: Lights the chosen button in the Accessibility tab.
- `_kbvBuild`: Draws the keyboard picture in Help.
- `_kbvDefaultLayout`: Picks the Mac or PC keyboard for the Help picture.
- `_kbvInit`: Gets the Help keyboard ready the first time it shows.
- `_kbvParse`: Reads a shortcut's words and works out which keys it uses.
- `_kbvPretty`: Writes a shortcut the Mac way or the PC way.
- `_kbvRestore`: Goes back to the shortcut you clicked, or none.
- `_kbvSetLayout`: Switches the Help keyboard between Mac and PC.
- `_kbvShow`: Lights up a shortcut's keys on the Help keyboard.
- `_kbvWireRows`: Makes the shortcut list light up keys on hover and click.
- `_lbApplySkin`: Puts the black skin on the app when it starts
- `_lbhcRule`: Reads the Accessibility setting for new hand-made Wire cards
- `_loadPPI`: Loads the saved pixels per foot when the app starts.
- `applyCBPalette`: Gives the built-in content types colour-blind friendly colours.
- `closeHelp`: Closes the Help window.
- `helpTab`: Switches the Help window to another tab.
- `lbSetSkin`: Changes the app's skin and remembers it on this computer
- `lbToggleSkinMenu`: Opens or closes the colour skin menu
- `loadA11ySettings`: Puts the saved Accessibility settings on when the app starts.
- `openHelp`: Opens the Help window.
- `resetA11y`: Puts every Accessibility setting back to its default.
- `resetA11yContentColor`: Puts one content type's colour back to its default.
- `setA11yContentColor`: Sets the colour of one built-in content type.
- `setA11yContrast`: Turns high contrast on or off.
- `setA11yMotion`: Turns reduced motion on or off.
- `setA11yPPI`: Sets how many pixels make a foot.
- `setA11yScale`: Sets the UI Size.
- `setA11yWireCards`: Saves the Accessibility setting for new hand-made Wire cards
- `toggleA11yContrast`: Flips the high contrast switch.
- `toggleA11yMotion`: Flips the reduced motion switch.

## gui/helpers.js
tiny drawing helpers: icons, shrinking a picture, reading a colour of the page (8 functions, 28 lines)

- `_lbConnIcoHTML`: Draws a connector's icon, or nothing when it has none
- `_lbDownscaleImage`: Makes an uploaded picture smaller before it is stored
- `_lbIcoHTML`: Draws one of the app's small icons
- `_lbIconSVGGroup`: Draws a small icon inside Wire's colour key and printed sheet
- `_lbPillIcoHTML`: Draws a connector's icon, or a dot when it has none
- `_lbTypeIcoHTML`: Draws the icon of a machine or output type
- `_wireCssVar`: Reads a colour from the page's current look
- `dl`: Downloads a finished file

## gui/io-patch/advanced.js
I/O Patch, what is drawn: drawing the Advanced pages, their rows and page tabs (13 functions, 212 lines)

- `_ioAdvGlobalRowHtml` ≈ _sysGlobalRowHtml: Draws the Set for all row of an Advanced table
- `_ioAdvGoneRow`: Dims a page 1 row whose item left the show
- `_ioAdvTable`: Draws one table of an Advanced page: sources, destinations or multiviewers
- `_ioBkCellHtml`: Draws the backup button on a source row
- `_ioRenderTabs`: Draws the Simple and Advanced switch and the page tabs
- `_iogMiniFor`: Builds the small picture and number of a page row
- `_kfDesc`: Describes a box so it can be found after a redraw
- `_kfFind`: Finds the same box again after a redraw
- `_kfRefocus`: Puts the cursor back where it was after a redraw
- `_kfSpot`: Notes where the cursor is before the page redraws
- `_kzAdvAllNote`: Words the note on a Set for all row
- `_rfPillHTML`: Draws the Refresh pill of an Advanced row
- `_sysRowHtml`: Draws one row of the I/O Patch table

## gui/io-patch/backup-window.js
I/O Patch, what is drawn: the Backup window (3 functions, 36 lines)

- `_ioBackupRender`: Draws the Backup window
- `_sysClosePrimaryPickerModal`: Closes the window that picks which source a backup belongs to
- `_sysPpEscClose`: Escape closes the window that picks a backup's primary source

## gui/io-patch/edit.js
I/O Patch, what is drawn: picking and typing on cards and rows, Set for all, reset, renaming boxes (24 functions, 409 lines)

- `_bdTypeOpts`: Adds Backdrop to a destination's Type menu in the I/O Patch
- `_kfFocusField`: Puts the focus on one field of an Advanced row
- `_kfTabbables`: Lists everything the Tab key can reach on the page
- `_nwCell`: Finds the Notes cell a note box belongs to
- `_nwFit`: Makes the Notes box tall enough for the whole note
- `_nwOpen`: Opens the box to type a row's note
- `_nwPlace`: Places the Notes box beside its cell
- `_nwTabFrom`: Moves to the next field after Tab in the Notes box
- `_nwTeardown`: Takes the Notes box off the screen
- `_rfAsk`: Turns the Refresh pill into a box to type in
- `_rfOptions`: Lists the choices of the Refresh menu
- `_rfWrite`: Sends a picked refresh rate to one row or every row
- `_sysAllCustomAsk`: Turns the Set for all Type into a typing box
- `_sysCloseScopeRemoveModal`: Closes the window asking to remove everywhere or only here
- `_sysConnAsk`: Turns a connector button into a box to type in
- `_sysFocusTypeInput`: Puts the cursor in the box for typing a Type
- `_sysHandleSourceRename`: Takes a source's typed name and renames it everywhere
- `_sysOpenRemoveAUXModal` ≈ _sysOpenRemoveDestModal: Opens the window to pick an AUX to remove
- `_sysOpenRemoveDestModal`: Opens the window to pick a destination or AUX to remove
- `_sysOpenRemoveMVModal` ≈ _sysOpenRemoveDestModal: Opens the window to pick a multiviewer to remove
- `_sysOpenRemoveSourceModal` ≈ _sysOpenRemoveDestModal: Opens the window to pick an I/O-only source to remove
- `_sysRefocusTwin`: Puts the cursor back in the same row box after saving
- `_sysRenameBlocked`: Refuses a used source name and puts the old one back
- `_sysScopeRemoveEsc`: Escape closes the window asking to remove everywhere or only here

## gui/io-patch/simple.js
I/O Patch, what is drawn: the card grid (10 functions, 85 lines)

- `_iogAdd`: Handles a click on the I/O Patch's + Add cards
- `_iogAddFillHTML`: Fills a section's last row with + Add cards
- `_iogAllHTML`: Builds the Set for all boxes of a section
- `_iogFocusAdd`: Puts the focus on a section's first + Add card
- `_iogHeadHTML`: Builds a section's title line with its count
- `_iogRender`: Draws the I/O Patch card grid, all four sections
- `_iogRmHTML`: Builds a section's Remove button
- `_iogSecHTML`: Builds one section of the card grid
- `_lbAddAsk`: Opens the + Add card's list when something can come back
- `_sysGlobalRowHtml`: Draws the Set for all row of the Simple table

## gui/keys.js
Escape, shortcut keys, focus, leaving a text box (29 functions, 218 lines)

- `_fsEscBusy`: Says whether Escape is already taken by a window or box.
- `_fsEscProbe`: Checks whether Escape belongs to an open window or a box.
- `_iogRefocus`: Puts the cursor back on that card control after a redraw
- `_iogSpot`: Remembers which card control had the cursor before a redraw
- `_lbBlurDown`: Notes the text box in use when a canvas is clicked.
- `_lbBlurKey`: Sends a quick key press to the page, not the box.
- `_lbBlurNow`: Leaves the text box that was being typed in.
- `_lbBlurUp`: Leaves the text box once the mouse button is let go.
- `_lbEscIsField`: Says if something is a box you type or choose in
- `_lbEscIsText`: Says if something is a box you type in
- `_lbEscLeaveBox`: Escape in a box: old text and old show come back
- `_lbEscNote`: Remembers a box's text, in case you press Escape
- `_lbEscRead`: Reads what is typed in a box
- `_lbEscShown`: Says if a window or menu is showing
- `_lbEscTop`: Finds the top-most open window or menu for Escape
- `_lbExportEsc` ≈ _lbShellEscape: Escape closes the export check or the Look Book window
- `_lbKeyNewShow`: The New Show shortcut, ignored while a window is open
- `_lbPanelBusy`: Says whether you are typing or holding something in a panel
- `_lbShellEscape`: Escape closes the top window, or drops the picked layer
- `_lbShellSaveKey`: The Save shortcut, also while typing in a box
- `_lbToolOver`: Says whether Wire or the I/O Patch is open
- `_lbUNIsField`: Says whether something on the page is a typing box
- `_lbcRefocus2`: Puts the cursor back on that panel control after a redraw
- `_lbcSame`: Finds the same control again in a redrawn panel
- `_lbcSpot2`: Remembers which panel control had the cursor before a redraw
- `_lbkDragBlur`: Takes the focus off a card when its drag starts
- `_sysEscGuard`: Escape on the I/O Patch closes the top thing first
- `_sysRenderAfterPress`: Redraws after a typed change, once the mouse button is released
- `_wireOwnsKeys`: Stops Video Presets keys while Wire or I/O Patch is open

## gui/menus.js
dropdown menus and pickers more than one tool uses: opening, placing, closing, keyboard in a menu (16 functions, 344 lines)

- `_auxKindOf`: Says if a resolution menu belongs to an AUX
- `_lbMenuIco`: Draws a menu row's icon, or its coloured dot
- `_menuMark`: Marks a box while its menu is open
- `_menuPlace`: Places a menu under or above its box
- `_menuPx`: Converts a screen position to the menu's zoom
- `_menuRectEl`: Finds the whole box a menu hangs from
- `_menuZoom`: Reads the UI Size zoom a menu is drawn at
- `_sysBuildDstNameOptions`: Builds the list of names offered in an output card's name menu
- `_sysBuildNameOptions`: Builds the list of a source's name menu
- `_sysBuildResOptions`: Builds the list of the Resolution menu
- `_sysCloseMenu`: Closes the open dropdown menu
- `_sysMenuFitRoom`: Shortens a menu that has no room to open
- `_sysOpenDropdown`: Opens the dropdown menu of a card or row box
- `_sysRepositionMenu`: Keeps an open menu on its box while the page scrolls
- `closeSharedResPicker`: Closes the shared resolution menu
- `openSharedResPicker`: Opens the resolution menu that several windows share

## gui/names-on-cards.js
fitting names on cards and tiles, measuring text (21 functions, 133 lines)

- `_lbfFitCard`: Sets a card's name at the size that fits
- `_lbfFitStyle`: Remembers the letter size each card name needs
- `_lbfFitStyle0`: Measures a card name and finds the letter size that fits
- `_lbuCap`: Gives the caption for a Wire tile's picture
- `_lbuCapPx`: Finds the text size of a Wire picture's caption
- `_lbuCardName`: Draws a card's name on two rows beside its picture
- `_lbuCutTo`: Cuts a row further until it fits its width
- `_lbuDet`: Draws the whole name in Wire's Details panel
- `_lbuFitPx`: Finds the largest text size at which every row fits
- `_lbuHTML`: Writes a name's rows one under the other
- `_lbuLetters`: Splits a name into its letters
- `_lbuOne`: Gives a name cut to one row
- `_lbuRows`: Splits a name into rows of at most 12 characters
- `_lbuTip`: Puts the full name in the tooltip
- `_lbuW`: Measures how wide a row of text is drawn
- `_nfCardOpts`: Gives the room a name has on a card's picture
- `_nfFit`: Works out a name's size and lines on a card picture
- `_nfMini`: Draws the name on a card's small picture
- `_nfSpanHTML`: Draws a name fitted on a card's picture
- `_nfW` ≈ _lbuW: Measures how wide a name is drawn, in capitals
- `_wireTextWidth`: Measures how wide a text is on the printed sheet

## gui/video-presets/advanced-media.js
Video Presets, what is drawn: the Video tab, importing files, playback, fades, level line (49 functions, 324 lines)

- `_fsApplyFit`: Fits a clip or picture into its layer on the canvas.
- `_fsBands`: Marks in red where a picture runs past its layer.
- `_fsDrawRuler`: Draws the timeline's ruler.
- `_fsDrawWave`: Draws the sound wave on the timeline.
- `_fsFadeTick`: Fades a playing clip in and out.
- `_fsFrameAt`: Grabs one frame of a video as a picture.
- `_fsMakeImg`: Makes the still picture shown on the canvas.
- `_fsMakeVideo`: Makes the video player for a clip on the canvas.
- `_fsMarkSync`: Lights the In and Out buttons when they are set.
- `_fsMediaCardHTML`: Builds the card of a video or picture file
- `_fsMeterAttach`: Connects a clip's sound to the level meters.
- `_fsMeterDraw`: Draws the left and right sound meters.
- `_fsMeterTick`: Reads the sound level and its peaks, moment by moment.
- `_fsOnEnded`: Loops or stops a clip that reaches its end.
- `_fsOnTime`: Loops or stops a playing clip at its Out point.
- `_fsOutline`: Outlines the whole picture when it is bigger than its box.
- `_fsPauseKeys`: Pauses the clips it is given.
- `_fsPickedEl`: Finds the picked picture or clip on the canvas.
- `_fsPlaceMedia`: Sizes and places a clip or picture, cropped, on the canvas.
- `_fsPlayKeys`: Plays the clips it is given, between In and Out.
- `_fsPlayToggle`: Space bar: plays or pauses the clips.
- `_fsPreviewBtnHTML`: Builds the play button on a clip's picture.
- `_fsRefitChips`: Refits the clip or picture while its layer is resized
- `_fsRenderTimeline`: Draws the timeline for the picked clip.
- `_fsResetFades`: Shows clips fully again when they are paused.
- `_fsRulerLbl`: Writes a time label on the timeline's ruler.
- `_fsScopeKeys`: Says which clips Space acts on: the picked one or all.
- `_fsShrink`: Makes a small picture from a photo or video frame.
- `_fsStopOthers`: Pauses the other clips when you pick another one.
- `_fsStripStart`: Draws the row of video frames on the timeline.
- `_fsTakeChipBg`: Gives a clip its layer's see-through and flip settings.
- `_fsTargetKeys`: Lists the picked clip when it is on the canvas.
- `_fsTlBarHTML`: Builds the timeline's row of buttons and times.
- `_fsTlBodyHTML`: Builds the timeline's ruler, video track and sound track.
- `_fsTlFrac`: Turns the pointer's place into a spot on the timeline.
- `_fsTlLanes`: Finds the timeline's track area on screen.
- `_fsTlLoop`: Keeps the timeline moving while a clip plays.
- `_fsTlMarkHTML`: Builds the In, Out and Clear buttons of the timeline.
- `_fsTlSync`: Keeps the playhead, times and buttons in step with the clip.
- `_fsTransitionSectionHTML`: Builds the Transition section: the fade in and fade out boxes.
- `_fsVolSync`: Moves the level line to the clip's sound level.
- `_lbfAddVideoHTML`: Builds the + Add video card on the Video tab
- `_lbfCss`: The look of the + Add video card
- `_lbqRealDur`: Waits until a clip's real length is known
- `_lbvCss`: The look of the file cards on the Video tab
- `_lbvFps`: Writes a clip's frame rate, like 29.97
- `_lbvIco`: Draws a small icon on a file card
- `_lbvTick`: Moves the time and sound bar while a clip plays
- `_lbvWave`: Draws a clip's sound as bars on its card

## gui/video-presets/advanced.js
Video Presets, what is drawn: the Advanced page: opening, its canvas, its side panels and properties (35 functions, 475 lines)

- `_bdFsRow`: Draws a backdrop's row in the Advanced page's right list
- `_cbFsRow`: Draws a blended destination's greyed row in the Advanced layer list
- `_fsAccHTML`: Builds one folding section of Advanced's properties panel.
- `_fsApplyPanelCollapse`: Shows the side panels folded or open, as last left.
- `_fsCropRectHTML`: Draws the crop window over the source picture.
- `_fsCrumb`: Draws the preset, destination and layer line above the properties
- `_fsCvShown`: Says whether the canvas size boxes hold a size
- `_fsDrowAttrs`: Makes a destination's row clickable in the Advanced layer list
- `_fsDrowExtras`: Adds the aspect and Properties button to a destination's row
- `_fsDrowSync`: Lights the picked destination's row in the Advanced list
- `_fsEscAux`: Says if an AUX box is picked on the Advanced page
- `_fsGeomRefresh`: Shows a crop change on the canvas and in the panel.
- `_fsInfoSectionsHTML`: Builds the Media Info and General sections.
- `_fsLookSectionsHTML`: Builds the Filters and Color sections of the properties panel.
- `_fsMediaSectionHTML`: Builds the Source crop section of the properties panel.
- `_fsPaneHdr`: Builds a section title of the Advanced left panel
- `_fsPanelHTML`: Builds the Advanced left panel: sources, destinations and AUX
- `_fsRenderSources`: Draws the source cards in Advanced's left panel.
- `_fsSizeCropPreview`: Sizes the mask preview in Advanced's properties panel.
- `_fsSourceBlockHTML`: Builds the Source section: its picture and the source menu.
- `_fsSwatchStyle`: Gives the picture or colour for a small swatch
- `_lbcAfterWire`: Redraws the Advanced panel after a card's colour or picture changed
- `_lbfPanelMin`: The narrowest the Advanced left panel can be dragged
- `_vpSyncTabs`: Lights the right Simple or Advanced button in Video Presets
- `_wayCardIntoView`: Scrolls the Advanced preset list to one preset's card.
- `_wayPresetKey`: Keys 1 to 9 open that preset on the Advanced page.
- `fsApplyTransform`: Draws the Advanced canvas at the current zoom and position
- `fsBindEvents`: Turns on mouse, wheel and keys for the Advanced page
- `fsCenterCanvas`: Centres the Advanced canvas in its window
- `fsNavPreset`: Goes to the next or previous preset in Advanced
- `fsUnbindEvents`: Turns off mouse, wheel and keys when Advanced closes
- `openFullscreen`: Opens the Video Presets Advanced page on a preset
- `renderFsPanel`: Draws the Advanced page's right-hand properties panel
- `renderFsPresetList`: Draws the preset cards on the Advanced page.
- `renderFullscreen`: Draws the whole Advanced page: canvas, sources, presets, properties

## gui/video-presets/aux-boxes.js
Video Presets, what is drawn: AUX / DSM boxes and their panel (4 functions, 83 lines)

- `_lbqAuxSizeOk` ≈ _auxSizeOk: AUX Properties: refuses a typed size that is out of range
- `_lbxAuxFill`: Fills an AUX box with its content's picture or colour
- `renderDSMToolbar`: Draws the AUX and DSM buttons on a preset
- `renderDSMVisual`: Draws the AUX boxes under a preset's canvas

## gui/video-presets/backgrounds.js
Video Presets, what is drawn: BG colours, pictures, clips and a SOURCE as BG (18 functions, 153 lines)

- `_bgsDestMode`: Tells if the colour window is open on a destination's background
- `_bgsFit`: Keeps the background window on screen with APPLY always visible
- `_bgsFitSoon`: Asks for the background window to be refitted shortly
- `_bgsGrabWire`: Starts listening for a mouse press on a SOURCE background
- `_bgsListHTML`: Builds the list of sources you can pick as background
- `_bgsListShow`: Shows or hides the list of sources for a background
- `_bgsPaint`: Repaints the background live while you drag it
- `_bgsPlace`: Moves the background's clip or picture along with the drag
- `_bgsPropsHTML`: Draws the Position and Size section for a SOURCE background
- `_bgsRowSync`: Shows the IMAGE, VIDEO, SOURCE row only for a destination's background
- `_bgsSizeHTML`: Draws the background's W, H, X, Y boxes and two buttons
- `_bgsSizeSync`: Keeps the background's size boxes showing the current numbers
- `_bgsTarget`: Finds which background should show its outline and handles
- `_bgsVal`: Builds the picture or colour drawn for a SOURCE background
- `_bgsWatch`: Watches the canvas so the outline follows every redraw
- `_cbBgCss`: Works out the background picture or colour of a combined screen
- `_fuCursors`: Sets each corner handle's mouse cursor to match a turned destination
- `_fuWcRows`: Builds the Made in Wire part of the source list

## gui/video-presets/canvas.js
Video Presets, what is drawn: drawing the canvas, the preset rows and their boxes, fitting the Simple canvas, the move arrows (53 functions, 918 lines)

- `_bdBox`: Draws a backdrop on the canvas
- `_cbBadge`: Spreads the background's name tag over the combined screen
- `_cbGeo`: Works out where a combined screen is drawn on the canvas
- `_cbLayersHTML`: Draws a combined screen's layers above its destinations
- `_cbSelDrop`: Lets go of a picked layer that a blend now hides
- `_cbSlaveTip`: Explains why a blended destination is greyed
- `_cbSlicesHTML`: Draws the master's background across all the blended destinations
- `_fsCoverBg`: Places a layer's cover picture with the same crop as Advanced.
- `_gapWarnHtml`: Adds a warning mark to a gap over 500 pixels
- `_lbMoveTip`: Words the tooltip of a move arrow
- `_lbnApply`: Sets how much a preset's header is shrunk
- `_lbnCut`: Measures how far the Actions buttons run past the header
- `_lbnFits`: Says if a preset's header fits its width
- `_lbnScale`: Reads the zoom a preset's header is drawn at
- `_lbnSoon`: Asks for one preset header fit in a moment
- `_lbnSync`: Shrinks each preset's header until everything in it fits
- `_lbnWatch`: Fits the preset headers again when the canvas width changes
- `_lbrInnerPos`: Places a destination's picture so it prints correctly
- `_ledBoxHTML`: the destination's face as its LED tiles, inline styles only: the whole box when they add up, else the lit part with the AOI's red edge and the rest shaded
- `_lfxChipParts`: Draws a layer's opacity, flip, border and shadow
- `_lfxRgba`: Mixes an opacity into a colour for drawing
- `_lsTopTag`: Writes the top layer's number in front of a destination's resolution
- `_rcAoiOverlay`: Draws the AOI box with its buttons and number boxes
- `_rcChip`: Draws one layer on a destination
- `_rcDeadVis`: Draws the gaps between destinations in pixels and feet
- `_rcOverlapVis`: Draws each blend zone with its pixel box and percent
- `_rcPresetRow`: Draws one preset: header, buttons, destinations and AUX boxes
- `_rcScreenBox`: Draws one destination with its background and layers
- `_renderMoveSymbol`: Draws the move arrows on the picked destination or blend
- `_scrollToPreset`: Scrolls the canvas to a preset by its number
- `_setWorkingPreset`: Marks the preset you work in, on canvas and table
- `_u2Place`: Moves blend pixel boxes off the names and layers they cover
- `_u2PxCss`: Gives the place of a blend's pixel box
- `_u2Scan`: Checks which blend pixel boxes cover a name or a layer
- `_u2Under`: Says if a name or layer is already hidden by another destination
- `_u2Watch`: Places the blend pixel boxes again after every canvas draw
- `_workingPid`: Tells which preset you are working in
- `_wpfCentre`: Centres a canvas narrower than its preset box
- `_wpfDraw`: Draws the Simple presets, again until they fit
- `_wpfGeo`: Measures the room the Simple canvas has
- `_wpfHeld`: Says whether a destination is being dragged or resized
- `_wpfHoldOn`: Says whether the scale is being held during a drag
- `_wpfHoldSc`: Keeps the Simple canvas scale steady while a destination is dragged
- `_wpfMeasure`: Measures the presets just drawn, to refine the scale
- `_wpfScale`: Works out the scale that shows a whole preset
- `_wpfWatch`: Refits the Simple canvas when its area changes size
- `copyPreset`: Copies a preset and flashes its Copy button green
- `doSelect`: Picks a destination: lights its box and its table row
- `hideMoveSymbol`: Hides the move arrows
- `render`: Redraws the whole Video Presets page after a change
- `renderCanvas`: Draws the Simple canvas, or the start card when empty
- `updateLayerSelDOM`: Lights the picked layer and shows its corner handles
- `vMetrics`: Gives the Simple canvas its size and scale

## gui/video-presets/destination-panel.js
Video Presets, what is drawn: Destination Properties, the blend window, resolution picker of a destination, approval pills (28 functions, 388 lines)

- `_bdImgBtns`: Draws a backdrop's picture buttons: add, replace, remove
- `_bdImgFromFile`: Reads a picked picture and shrinks it for the show file
- `_bdPickImage`: Opens the file picker for a backdrop's picture
- `_bdPropsRefresh`: Redraws the picture block in a backdrop's properties window
- `_blendPopupOutsideClick`: Closes the blend window when you click outside it
- `_blendPxCap`: Limits a blend to the smaller destination's size and says so
- `_bzpCbSync`: Updates the One combined screen switch without redrawing the blend window
- `_cbRotSync`: Greys Rotation in Destination Properties while the destination is combined
- `_cbRotTip`: Explains why rotation is off for a blended destination
- `_cbSwitchHTML`: Draws the One combined screen switch in the blend window
- `_kzAddNameRefused`: Refuses a used name in the Add Destination window
- `_ledDestOptions`: the rows of the LED window's Destination menu: Custom… first, then every destination of the show
- `_ledNameBox`: Custom…: a name box in place of the Destination menu's words
- `_ledNameWords`: the Destination menu's words back in place of the name box, and the header's name
- `_ledNum`: one box of the LED window as a whole number above 0, else 0
- `_ledPopupHTML`: the LED window's markup: header, preview, Destination menu, Destination Resolution, Pixel H × V, Columns, Rows, greyed Total Resolution with its mark, Apply
- `_ledPreviewSync`: the greyed total, its green / red mark and the preview follow every keystroke in the LED window
- `_ledRead`: every box of the LED window, and the tile map they make when all four are filled
- `_positionBlendPopup`: Places the blend window beside its blend zone
- `_positionLedPopup`: puts the LED window beside the destination's box on screen, flipped left or kept on screen when there is no room
- `_spAspectSync`: Updates the aspect ratio shown in Destination Properties
- `_spFlash`: Shows a short answer on a row, like Copied or Pasted
- `_spInstallExtras`: Adds the tools, aspect and EDID note to Destination Properties
- `_spRefresh`: Fills Destination Properties' boxes again from the show
- `_spSizeOk`: Refuses a size outside 67 to 7680 pixels and says so
- `_spToolsHTML`: Draws a row's copy, paste and reset buttons
- `openBlendPopup`: Opens the blend window for two overlapping destinations
- `openLedPopup`: opens the LED window beside a destination's box (or rebuilds it in place), in the blend window's style

## gui/video-presets/display.js
Video Presets, what is drawn: the Display output window (13 functions, 126 lines)

- `_dispBtnSync`: Lights the Display button while the output is open
- `_dispBuildDoc`: Prepares the Display window: styles, black stage, double-click for full screen
- `_dispClone`: Copies the canvas into Display, each clip as a live picture
- `_dispClose`: Closes the Display output window
- `_dispDraw`: Draws the current frame of one clip on Display
- `_dispFit`: Fits the whole picture to the Display window, centred
- `_dispIsOpen`: Says whether the Display output window is open
- `_dispOnMutations`: Notes that the canvas changed, so Display copies it again
- `_dispOpen`: Opens the Display output window and starts the picture
- `_dispSync`: Brings the Display window up to date with the canvas
- `_dispTeardown`: Stops the Display output and clears everything it was using
- `_dispTick`: Keeps the Display output running, frame by frame
- `_dispWatch`: Notices when the Display window was closed or reloaded

## gui/video-presets/drag.js
Video Presets, what is drawn: dragging, resizing and rotating destinations, layers and AOI with the pointer, snap guides (13 functions, 125 lines)

- `_clearDropIndicators`: Clears the drop line from the preset rows
- `_clearHomeSnapGuides`: Removes the snap lines from the screen
- `_fsDropTarget`: Finds the layer, destination or AUX under the pointer.
- `_fsInTile`: Says whether the pointer is on the Advanced canvas
- `_homeDragSafetyOff`: Stops watching for a missed mouse release after a drag
- `_homeDragSafetyOn`: Ends a destination drag when the mouse release was missed
- `_lbtGhostEnd`: Removes the dragged copy when the drag ends.
- `_lbtGhostMove`: Moves the dragged card's copy with the pointer.
- `_lbtGhostOver`: Shrinks the dragged copy when it can be dropped there.
- `_lbtGhostStart`: Makes the copy of the card that follows the pointer.
- `_showHomeSnapGuides`: Draws the red dashed snap lines during a drag
- `_snapGuideGeom`: Works out where a snap guide goes on the canvas
- `_vpSwallowClick`: Ignores the stray click that follows a drag

## gui/video-presets/layer-panel.js
Video Presets, what is drawn: the Layer panel, the layer strip and the see-through view (35 functions, 383 lines)

- `_fsGeomVizHTML`: Builds the small picture of how the source fits.
- `_fsGeomVizRects`: Works out the boxes of the small fit picture.
- `_fsGeomVizUpdate`: Updates the small fit picture as sizes change.
- `_fsSizeCheckText`: Writes how a picture fits: exact, cut or with bars.
- `_lfxEditAr`: Remembers the layer's shape from the start of an edit
- `_lfxFlash`: Shows a short note, such as Copied, in a section title
- `_lfxGeoRow`: Draws one slider and number row, like X or Width
- `_lfxPanelCtx`: Finds which layer the open panel belongs to
- `_lfxPosBody`: Draws the Position section of the Layer panel
- `_lfxRefreshGeo`: Fills the panel's position and size boxes again
- `_lfxSizeBody`: Draws the Size section of the Layer panel
- `_lfxVizSync`: Updates the panel's little picture and its size check
- `_lpAdvancedSection`: Draws the Layer panel's Advanced sections, from position to effects
- `_lpContentList`: Draws the content types you can pick for a layer
- `_lpDisplayMode`: Draws the Show Labels and Shape Only buttons
- `_lpHeader`: Draws the Layer panel's title and Simple / Advanced switch
- `_lpNameInput`: Draws the Custom Name box of the Layer panel
- `_lpRemoveLocal`: Draws the two Remove buttons: this preset, or all presets
- `_lpShowLit`: Lights the one of the two that counts
- `_lpShowLook`: The look of Show Labels / Shape Only, lit or not
- `_lpSizeInputs`: Draws the size boxes, Fill and Apply of the Layer panel
- `_lsApplyGhost`: Fades the layers above the one you picked
- `_lsBoxesHTML`: Draws the BG and layer buttons of the strip
- `_lsGhostEnd`: Ends the see-through view
- `_lsNeed`: Works out how wide the layer strip must be
- `_lsPicked`: Says which destination or layer you are working on
- `_lsReconcile`: Moves or ends the see-through view when your pick changes
- `_lsScrollOn`: Scrolls the strip to show the picked layer's button
- `_lsSoon`: Asks for one layer strip update in a moment
- `_lsState`: Works out what the layer strip shows and lights
- `_lsStripHTML`: Draws the layer strip in a preset's header
- `_lsSync`: Updates every layer strip without a full redraw
- `_lsWatch`: Fades the layers again after each canvas redraw
- `openCustomModal`: Opens the Custom Name window
- `syncLayerPanel`: Updates the size boxes of an open layer panel

## gui/video-presets/quick-setup.js
Video Presets, what is drawn: Quick Show Setup and Edit Show Info (24 functions, 243 lines)

- `_bdQsAutoName`: Puts the next free BACKDROP name in a row's box
- `_bdQsBdN`: Counts the backdrop rows in Quick Setup
- `_bdQsCtl`: Draws a row's Backdrop switch, size boxes and picture button
- `_bdQsDef`: Works out the default name of a Quick Setup row
- `_bdQsIs`: Says whether a Quick Setup row is a backdrop
- `_bdQsLbl`: Writes a Quick Setup row's size: feet or resolution
- `_bdQsNo`: Gives a Quick Setup row's destination number, backdrops not counted
- `_bdQsRefresh`: Redraws a Quick Setup row after its Backdrop switch changes
- `_bdQsRenum`: Updates the rows' labels and default names after a switch
- `_bdQsUndoOn`: Gives a row its old name and resolution back
- `_kzQsLead`: Finds the row that reads All Destinations
- `_kzQsOnlyScreen`: Says whether a row is the only screen in the list
- `_kzQsRowLabel`: Gives a row its label: All Destinations, Backdrop or its number
- `_kzQsTogOff`: Greys the Backdrop switch of the only screen
- `_lbQsDropPick`: Unpicks everything on the canvas before Edit Show Info opens
- `_lbQsOpened`: Opens Quick Setup at the top, cursor in Show Name
- `_qsApplyModeLabels`: Words the window as Quick Show Setup or Edit Show Info
- `_qsFillMeta`: Fills Quick Setup's project boxes from the show, or blank
- `_qsRequireName`: Asks for a show name before Quick Setup builds
- `_r4fQsAria`: Words a Quick Setup row's name for screen readers
- `openQSEdit`: Opens Edit Show Info filled in from the show
- `qsRebuildScreenRows`: Draws the destination rows of Quick Setup
- `qsRefreshAllResBtns`: Updates the resolution shown on every Quick Setup row
- `qsUpdatePreview`: Updates the canvas size and summary in Quick Setup

## gui/video-presets/table.js
Video Presets, what is drawn: the combinations table (10 functions, 189 lines)

- `_bdCell`: Draws a backdrop's greyed cell in the combinations table
- `_bdTableLayers`: Draws a backdrop's no-video line across the table's layer columns
- `_cbTableBg`: Draws the combinations table's greyed BG cell of a blended destination
- `_cbTableLayers`: Draws the combinations table's greyed layer cells of a blended destination
- `_homeMarkOpen`: Marks the table cell whose panel is open.
- `_homeReapplyOpen`: Puts the open mark back after the table is redrawn.
- `_scrollTableRowIntoView`: Scrolls the table until a row shows under the header
- `_scrollTableToPreset`: Scrolls the table to a preset's first row
- `_tableSyncLayerSel`: Lights the picked layer's column and cell in the table
- `renderTable`: Draws the combinations table

## gui/windows.js
message and question windows, tick-box windows, the rules of a window that is open, small pop-ups (49 functions, 614 lines)

- `_bdAskText`: Words the question asked before a destination becomes a backdrop
- `_bdNoBlendAlert`: Shows the message that a backdrop never blends
- `_bdWhat`: Words how many layers and backgrounds a backdrop change removes
- `_cbDlgUp`: Says if a message window is open
- `_dlgCancel`: Cancels the open message or question window.
- `_dlgClickGuard`: Stops a double-click from answering the window it just opened.
- `_dlgClose`: Closes the message or question window.
- `_dlgIsTextBox` ≈ _lbEscIsField: Says whether a control is a box you type in.
- `_dlgKey`: Enter confirms and Escape cancels in the open window.
- `_dlgKeyGuard`: Keeps every key inside the open window, never the page behind.
- `_dlgOpen`: Builds and shows a message or question window.
- `_dlgTicksHTML`: Builds the tick boxes inside a question window.
- `_dlgTicksKey` ≈ _dlgKey: Makes Enter on Cancel cancel, in windows with tick boxes.
- `_dlgTicksRead`: Reads which boxes are ticked in a question window.
- `_dlgTicksWire`: Links the tick boxes, their master box and the confirm button.
- `_dlgUp`: Says whether a message or question window is open.
- `_kzOneScreenAlert`: Shows the message that the only screen cannot become a backdrop
- `_kzOutRenameBlocked`: Refuses a used name and puts the old one back
- `_lbClashAsk`: Window that asks which of two items gets a name
- `_lbClickIsInsidePopup`: Says if a click landed inside an open window or menu
- `_lbCloseFloatingPanels`: Closes the open destination, layer and AUX windows
- `_lbDraftPromptOpen`: Says whether the Restore Draft question is still open
- `_lbUNDlg`: Says whether a question window is open
- `_lbsNoteRoom`: Keeps a tick-box window the same size while you tick
- `_ovlBlockUp`: Says whether the cannot overlap message is already open
- `_ovlDlgUp`: Says whether a message or question window is open
- `_ovlEnd`: Refuses a new overlap, or asks to make it a blend
- `_pmFit`: Keeps a floating panel inside the window, below the top bar
- `_pmFitAll`: Refits the open layer, AUX and destination panels to the window
- `_qsOnTop`: Says whether a box sits in a window above Quick Setup.
- `_qsUp`: Says whether Quick Show Setup is open.
- `_sysCfEscClose`: Escape closes the Custom Resolution window
- `_sysCfGate`: Custom Resolution: Save waits for a width and a height
- `_sysCheckTag`: The coloured SOURCES / DESTINATIONS label of a check's line
- `_sysCloseConfirmModal`: Closes the older question window and carries out the answer
- `_sysCloseCustomResModal`: Closes the Custom Resolution window
- `_sysConfirmEsc`: Escape answers the older question window with Cancel
- `_sysConfirmModal`: Opens the older question window with Cancel and a confirm button
- `_sysModalFocus`: Puts the cursor in an older window when it opens.
- `_sysModalTop`: Finds the top open window of the older kind.
- `_sysOpenCustomResModal`: Opens the Custom Resolution window and saves its size
- `_wayNote`: Shows a short note that fades by itself.
- `_wayNoteClear`: Takes the short note off the screen.
- `_wayWindowUp` ≈ _fsEscProbe: Says whether any window is open over the Advanced page.
- `_wireAskModal`: Opens a yes or no window with a don't ask again box
- `lbScramble`: Scrambles a window button's words briefly before it acts.
- `makeDraggable`: Lets you drag a floating panel by its title bar
- `showAlert`: Shows a message window with one button.
- `showConfirm`: Shows a question window with a confirm and a Cancel button.

## gui/wire/advanced.js
Wire, what is drawn: the Advanced drawing: drawing the page, its tiles, picking, dragging, aligning (12 functions, 155 lines)

- `_cmMvAdvThumbSvg`: Draws the picture on a multiviewer tile
- `_cmMvAdvTileHTML`: Draws a multiviewer tile: name, resolution and cable type
- `_wireAdvDestTileHTML`: Draws a destination tile for the Wire drawings
- `_wireAdvDsmTileHTML` ≈ _wireAdvDestTileHTML: Draws an AUX tile for the Wire drawings
- `_wireAdvGenericTileHTML`: Draws an output tile: name, resolution, cable type, picture space
- `_wireAdvSourceTileHTML`: Draws a source tile for the Wire drawings
- `_wireAdvThumbSvg`: Draws a tile's picture, or its colour with the name
- `_wireAlignPanelSync`: Shows or hides the Align panel and greys its buttons
- `_wireBeginRenameSource`: Turns a source tile's name into a box to type in
- `_wirePortPill`: Colours an output tile's cable-type label like its cable
- `_wireSrcPenHTML`: Draws the rename pencil on a source tile
- `_wireSrcPortConnBtnHTML`: Draws the cable type button of one source output

## gui/wire/cables.js
Wire, what is drawn: cable paths, hops, looks, dragging a cable's end, the Cable Colour Code (9 functions, 211 lines)

- `_wcrAdvPoint`: Finds the Advanced point or card under the pointer
- `_wcrEl`: Makes the small warning box for a refused cable
- `_wcrFlash`: Shows the refused-cable warning by the pointer for a moment
- `_wireAdvResolveDrop` ≈ _wireAdvStartWireDraw: Finds the port under the pointer when a cable end drops
- `_wireApplyLineHops`: Draws little jumps where cables cross
- `_wireCableKeyHTML`: Draws the Cable Colour Code in Wire's Details panel
- `_wireCableTypesInUse`: Lists the cable types used on the drawing, with their sources
- `_wireCollectNodeRects`: Reads the tiles' boxes from the screen during a drag
- `_wireMarkerDefsSVG`: Draws the arrowheads and round ends cables use

## gui/wire/cards.js
Wire, what is drawn: the left panel, its cards, hand-made cards, uploaded pictures (7 functions, 98 lines)

- `_cmMvCardHTML`: Draws one multiviewer card in Wire's left panel
- `_cmMvPaneHTML`: Draws the Multiviewers section of Wire's left panel
- `_lbfWcCard`: Builds a hand-made card for Wire's left panel
- `_lbfWcDelete`: Asks before deleting a hand-made card from every Wire page
- `_lbfWcNameBox`: Reads a hand-made card's name box when you leave it
- `_lbhcWin`: Asks if a new card is Wire only or also I/O
- `_wireConnAsk` ≈ _sysConnAsk: Turns a Wire cable button into a box to type in

## gui/wire/details.js
Wire, what is drawn: the right panel: Details, Presets, Project Info (8 functions, 288 lines)

- `_cmMvDetailsHTML`: Draws the Details panel text for a picked multiviewer
- `_fxIpCustomSelHTML` ≈ _wireIpSectionHTML: Draws the IP box for a picked hand-made output
- `_wireIpSectionHTML`: Draws the IP box for a picked source
- `_wireLaneKeyHtml`: Draws the Lanes list with counts in Wire's Details
- `_wireRenderDetails`: Draws Wire's Details panel with IP box and cable key
- `_wireRenderDetailsMain`: Draws the details of the tile you picked in Wire
- `_wireRenderPresetList`: Draws the list of presets in Wire's right panel
- `_wireSyncTitleBlock`: Fills Wire's Project Info boxes and logo, and listens for typing

## gui/wire/page.js
Wire, what is drawn: opening and closing Wire, its bar, zoom, Fit, page tabs, panes, keys (22 functions, 288 lines)

- `_lbtFitWire`: Does what FIT does when Wire opens or a tab is picked
- `_lbtGridPin`: Keeps Wire's background grid lined up with the drawing
- `_lbtGridWatch`: Lines the grid up again when the Wire area changes size
- `_wireAdvTabKeep`: Tab goes to the next text box after a redraw
- `_wireApplyPanelCollapse`: Shows Wire's side panels open or folded, with their buttons
- `_wireApplyTool`: Lights the picked Wire tool and turns Hand dragging on or off
- `_wireEscGuard`: Escape in Wire first closes a window, menu or text box
- `_wireFocusSpot`: Remembers which Wire box the cursor is going to
- `_wireHandPanStart`: Drags the Wire drawing around with the Hand tool
- `_wireIoFloatClearBottom`: After Fit, lifts the lowest tile above the I/O Tools button
- `_wireIoFloatClearTile`: Scrolls a new tile into view, clear of the I/O Tools button
- `_wireIoFloatPlace`: Centres the I/O Tools button between the side panels
- `_wireIoFloatReserve`: Measures the bottom strip the I/O Tools button takes
- `_wireIoFloatWatch`: Keeps the I/O Tools button centred when panels or window change
- `_wireRefocusSpot`: Puts the cursor back in a Wire box after a redraw
- `_wireRenderDiagram`: Draws the Simple or the Advanced drawing, whichever is open
- `_wireRenderPageTabs`: Draws the page tabs of Wire Advanced
- `_wireScrollToContentCenter`: Scrolls Wire so the drawing sits in the middle
- `_wireTopLayerOpen`: Checks whether a window or menu is open above Wire
- `_wireUpdateZoomReadout`: Shows Wire's zoom as a percent in its bar
- `_wireVisibleGap`: Measures the part of the drawing visible between the side panels
- `closeWireMode`: Closes the Wire page and returns to Video Presets

## gui/wire/simple.js
Wire, what is drawn: the Simple drawing and its handles (9 functions, 118 lines)

- `_slbFit`: Makes the text in an ID box smaller so it fits
- `_slbHit`: Finds the tile or router row under the pointer
- `_slbPtCell`: Finds one ID box of Simple's router on screen
- `_slbPtTabKey`: Tab goes to the next ID box in the same column
- `_slbRouterTileHTML`: Draws the router tile of the Wire Simple drawing
- `_slbStartCable`: Drags a new cable from a free point in Simple
- `_slbTemp`: Draws the dashed line shown while a cable is dragged
- `_slbTileSVG`: Draws one tile of the Wire Simple drawing
- `_wireHubGhostCheck`: Makes Simple's router see-through while it covers a tile

## gui/wire/tools.js
Wire, what is drawn: routers, switchers, converters, network switches, the I/O page tile, their title bars and menus (30 functions, 386 lines)

- `_fxSlotStyle`: Makes a long ID smaller so it fits its box
- `_ipCellVal`: Writes a router ID cell's text and tooltip for the drawing
- `_ipPortVal`: Writes a network switch port's name or IP on its tile
- `_wireAdvDeviceTileHTML`: Draws a converter or network switch tile with its ports
- `_wireAdvMatrixGridHTML`: Draws a router's rows with the keys that route them
- `_wireAdvPtCellEl`: Finds the ID box of a router row on screen
- `_wireAdvPtCellKey`: Tells which router row and side an ID box belongs to
- `_wireAdvPtTabKey`: Tab moves down the ID column, Shift Tab moves up
- `_wireAdvRouterTileHTML`: Draws a whole router or switcher tile
- `_wireCloseRouterMenu`: Closes the I/O Tools menu
- `_wireDevConnBtnHTML`: Draws the cable type button on a converter or switch port
- `_wireOpenIOCountModal`: Opens the window asking how many inputs and outputs
- `_wireRemoveSavedRouter`: Forgets one remembered custom router size
- `_wireRemoveSavedSwitcher` ≈ _wireRemoveSavedRouter: Forgets one remembered custom switcher size
- `_wireRouterMenuEsc`: Escape closes the I/O Tools menu
- `_wireRouterPenHTML`: Draws the pencil that changes a router or switcher's size
- `_wireSavedRouters`: Lists the custom router sizes remembered on this computer
- `_wireSavedSwitchers` ≈ _wireSavedRouters: Reads the custom switcher sizes remembered on this computer
- `_wireToggleRouterMenu`: Opens or closes the I/O Tools menu and runs its picks
- `_wtlBarStyle`: Sets the look of a Wire tool's title bar
- `_wtlLines`: Fits a tool's name inside its picture box
- `_wtlNameHTML`: Draws a tool's name with the box you type in
- `_wtlNameRoom`: Works out the width left for a tool's name
- `_wtlNmSet`: Fits the name again after a tool is renamed in place
- `_wtlNmShow`: Splits and sizes a tool's name to fit its title bar
- `_wtlNmStyle`: Sets the look of the name in a tool's title bar
- `_wtlPenHTML`: Draws the rename pencil in a tool's title bar
- `_wtlPenStyle`: Sets the look of the pencil in a tool's title bar
- `_wtlPicSVG`: Draws a tool's picture box with its upload and remove buttons
- `_wtlRefreshPic`: Updates a tool's picture box and name after a rename

## exports/excel.js
 (15 functions, 300 lines)

- `_buildXlsx`: Builds an Excel file with one sheet, plus a cover
- `_buildXlsxMulti` ≈ _buildXlsx: Builds an Excel file with several sheets
- `_colLetter`: Turns a column number into its Excel letter
- `_doExportExcel`: Builds the cue sheet Excel
- `_xlsxContentTypes`: Excel file part: the list of its pieces
- `_xlsxCoverInfo`: Gathers show name, venue, dates and designer for the cover
- `_xlsxCoverSheet`: Lays out the cover sheet of an Excel file
- `_xlsxRels`: Excel file part: points to the workbook
- `_xlsxSheetExtras`: Adds merged cells and print setup to an Excel sheet
- `_xlsxSheetSafeName`: Gives each Excel sheet an allowed name that is not taken
- `_xlsxSheetXml`: Excel file part: one sheet with its cells
- `_xlsxStylesXml`: Excel file part: fonts, colours and cell looks
- `_xlsxWorkbookRels`: Excel file part: links the workbook to sheet and styles
- `_xlsxWorkbookXml`: Excel file part: the workbook with its sheet name
- `_xmlEsc`: Makes text safe to write inside an Excel file

## exports/io-excel.js
the I/O Patch Excel (3 functions, 163 lines)

- `_ioAdvSheet`: Builds one Excel sheet from an I/O Patch Advanced page
- `_rfNum`: Gives a refresh rate as a number for the I/O Excel
- `_sysExportIOExcel`: Builds and downloads the I/O Patch as an Excel file

## exports/look-book.js
the Look Book (PDF) (17 functions, 1445 lines)

- `_aoiXY`: the words after an AOI's size in a Look Book line: ' · X 423 Y 145' once the AOI sits off its destination's top-left corner, nothing at 0,0 (16mh-aoixy)
- `_bdBreakdownCol`: Draws a backdrop's column in the Look Book's Destination Breakdown
- `_bgExportInfo`: Describes a destination's BG for the Look Book and Excel
- `_cbBreakdownCol`: Builds a blended destination's column in the Look Book
- `_cbResTxt`: Writes the combined size beside a destination in the Look Book
- `_exportPDF0`: Builds every page of the Look Book
- `_lbBookBoxes`: Draws canvas pictures the way the printed Look Book needs
- `_lbBookWireSheets`: Lists which Wire pages the Look Book prints
- `_lbWireSheetTitle` ≈ _wireExportSheetList: Gives the title a Wire page prints in the Look Book
- `_lbpInk`: Prints values white in the dark Look Book
- `_pdfExtractCanvasCss`: Copies the canvas's looks so the printed pages match
- `_pdfStaticizeAdv`: Turns the canvas's edit boxes into plain printed values
- `_rfLb`: Writes a refresh rate after the resolution in the Look Book
- `_rfLbW`: Widens the Look Book's Resolution column when a rate shows
- `_rfTd`: Keeps a Look Book resolution cell on one line
- `_u2LbCanvas`: Places the blend pixel boxes in the Look Book's canvas picture
- `exportPDF`: Builds the Look Book without leaving an Undo step

## exports/send.js
Send show and Report a bug (9 functions, 135 lines)

- `_b64FromBuffer`: Turns a file into text so it can be sent
- `_bugReportText`: Writes the subject and text of a bug report email.
- `_desktopSendShow`: Desktop Send: makes the three files and opens an email
- `_lbLookBookForSend`: Builds the Look Book that Send attaches
- `_lbMailFrame`: Hands an email draft to the mail app without leaving the page.
- `_lbOpenMail`: Opens a filled-in email draft in the mail app.
- `_pdfOptsForSend` ≈ openPdfExportModal: Picks the Look Book choices Send uses
- `reportBug`: Opens a bug report email with the show file attached.
- `sendShow`: Emails the cue sheet, the Look Book and the show file.

## exports/thumbnails.js
the Asset Pack and the ZIP writer (4 functions, 294 lines)

- `_buildBinaryZip` ≈ _zipBuild: Packs the pictures into one ZIP file
- `_crc32`: Works out the check number a ZIP file needs
- `_wireDownloadAllThumbnails`: Makes and downloads the Asset Pack: a picture for every tile
- `_zipBuild`: Packs text files into a ZIP, used for Excel files

## exports/windows.js
the export windows and running an export (14 functions, 226 lines)

- `_pdfConfirmExport`: Reads the Look Book window's ticks and starts the book
- `_setPdfTheme`: Marks the light or dark choice in the Look Book window
- `_setWireExportFormat`: Picks PDF, PNG or SVG in the Wire export window
- `_setWireExportSheet`: Stores the chosen paper size and lights its button
- `_setWireExportTheme`: Picks light or dark in the Wire export window
- `_wireExportConfirm`: Runs the Wire export in the chosen format and look
- `closePdfExportModal`: Closes the Look Book window
- `closeWireExportModal`: Closes the Wire export window
- `exportExcel`: Starts the cue sheet Excel after the check
- `exportLookBook`: Starts the Look Book: the check, then its window
- `lbConfetti`: Throws confetti when you click the Look Book export button.
- `openPdfExportModal`: Opens the Look Book window with its choices filled in
- `openWireExportModal`: Opens the Wire export window with its starting choices
- `runExportWithValidation`: Shows the pre-export check window, then runs the export

## exports/wire-sheet.js
the printed Wire sheets (24 functions, 545 lines)

- `_wireBuildAdvancedExportSvg`: Makes a clean, cropped copy of the drawing for printing
- `_wireBuildExportSvg`: Makes the printable drawing of Simple or the open Advanced page
- `_wireExportFilename`: Makes the Wire export's file name from the show name
- `_wireExportPdf`: Opens the Wire sheets in a page to print as PDF
- `_wireExportPng`: Downloads the Wire sheets as a PNG picture
- `_wireExportSheetList`: Makes one finished sheet for each Wire page
- `_wireExportSheetsSvg`: Makes all Wire sheets as one picture
- `_wireExportSvg`: Downloads the Wire sheets as an SVG file
- `_wireGetAdvancedPagesForExport`: Walks every used Advanced page and makes its printable drawing
- `_wireKeyFitLabel`: Fits a cable type's name inside its printed colour block
- `_wireLegendSVG`: Draws the Cable Colour Code under an exported drawing
- `_wireLogoWordSvg`: Draws the AV LOOK BOOK wordmark inside the logo box
- `_wirePngScale`: Decides how sharp a PNG can be without getting too big
- `_wireResolveCyan` ≈ _wireCssVar: Reads the skin's accent colour for exported files
- `_wireResolveCyanRgb` ≈ _wireCssVar: Same accent colour, as red, green and blue numbers
- `_wireSheetDims`: Reads a finished sheet's width and height
- `_wireSheetFit`: Gives the paper shape an exported Wire sheet must fill
- `_wireSheetFmtDate`: Writes a date as month, day and year on the sheet
- `_wireSheetH`: Works out the height of a printed Wire sheet
- `_wireSheetSpec`: Gives the size of the chosen paper, Letter to A0
- `_wireSheetSvg`: Draws a full Wire sheet: frame, drawing, key and project block
- `_wireStackSheets`: Stacks the sheets under each other in one picture
- `_wireTbFitText` ≈ _wireKeyFitLabel: Fits a project value inside its row on the sheet
- `_wtlNmPaper`: Clears screen-only marks from tool names on the printed sheet
