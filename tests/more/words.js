  // What the Help says, in today's words (2026-12-14: 93 sentences were corrected; nine older checks looked for the words of then, tests/more/replaced.json)
  await check('Help HW1: the sentences nine older checks looked for, in today\'s words: the draft, the Pre-Export Check, Reset on an Advanced page, names on two rows, the trash of a file card, the blend options; the old words are gone', async () => {
    await restore(); openHelp(); helpTab('ref'); await wait(150); const t = $('#help-overlay').textContent.replace(/\s+/g, ' '); closeHelp();
    const there = ['Until you save it, Load, New and the example shows ask before replacing it.', 'Pre-Export Check', 'an error stops the Excel', 'is never stopped once there is a preset', 'The I/O Patch sheet runs its own check', 'On an Advanced page Reset clears the notes and the refresh rate too',
      'A long name takes two rows of up to 12 characters, broken between words', 'asks where the file goes from, with Video Presets ticked', 'A name takes two rows of up to 12 characters', 'Double-click the blend zone or its % for the blend options'],
      gone = ['Preflight', 'down to 7 px', 'onto a third', 'are cleared on an Advanced page', 'A destination never lands on top of another one without asking'];
    return is([there.filter(x => !t.includes(x)), gone.filter(x => t.includes(x))], [[], []], 'missing / still there');
  });
