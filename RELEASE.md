# AV Look Book — how a change reaches users

Two lines, two kinds of tag. Users only ever see full releases.

| Line | Branch | Tags | Who gets it |
|---|---|---|---|
| Stable | `release/0.10` | `v0.10.0`, `v0.10.1` … (no suffix) | Every user: Windows self-update + Mac page update |
| Development | `main` | `v0.10.0-beta.1`, `v0.10.0-beta.2` … (a `-` in the tag) | Nobody automatically. Install by hand from the pre-release |

The workflow marks a tag with a `-` in it as a **pre-release**. The Windows updater and the in-app content updater
(`releases/latest`) both ignore pre-releases, so a beta never reaches a user.

## The owner tests first (rule since 2026-09-20)
Nothing is pushed, tagged or released until the owner has tried it on his own Mac and said so.
1. The change is built on `main`, checked (`tools/check_js.py`) and driven in the browser, the gate is run, and the
   work is committed LOCALLY. No `git push`, no tag.
2. The owner double-clicks **`Test AV Look Book.command`** in the repo folder. It opens the desktop app straight from
   this folder with the page in `deploy/`, using its own data folder (`av-look-book-dev`), so the installed app and
   its shows are never touched. The build stamp at the bottom right of the window must match the build under test.
3. When the owner says it works: push `main`. When he says "release it": run the gate below and tag a full release.
   If he finds a problem: fix, re-run the gate, he tests again. Users have seen nothing in the meantime.

## Day to day
- Build on `main`. Bump `electron/package.json` to the beta version (`0.10.0-beta.N`) and tag `v0.10.0-beta.N`.
- A user-facing bug: fix it on `main`, then `git cherry-pick` that one commit onto `release/0.9`, bump the patch
  version there (`0.9.1`), tag `v0.9.1`. Users get the fix and nothing else.
- Features ship in one jump: when `main` is ready, run the gate below, then tag `v0.10.0` (no suffix) from `main`,
  and cut `release/0.10` from that tag. `release/0.9` retires. (v0.9.0 shipped this way on 2026-10-30 from 16lv, with 16lm-16lu;
  v0.8.0 on 2026-10-02 from 16lb, with 16la;
  v0.10.2 on 2026-12-29 from 16mh (16mg: AOI Overlays off means off, an AOI never reaches past its destination; 16mh: the Look Book's AOI line with X and Y; with Quick Guide v8);
  v0.10.1 on 2026-12-22 from 16mf (the same page: the Windows installer, after two files named aux.js, a device name Windows refuses, became aux-boxes.js);
  v0.10.0 on 2026-12-22 from 16mf (the redesign, with 16ma-16mf; v0.9.2 was never tagged; its Windows build failed, so it holds the Mac installers only);
  v0.7.0 on 2026-09-29 from 16kz;
  v0.6.0 on 2026-09-28 from 16ky;
  v0.5.0 on 2026-09-27 from 16kv;
  v0.4.0 on 2026-09-25 from 16ku; v0.3.0 on 2026-09-22 from 16ks, lifting the 2026-09-14 freeze.)

## The release gate (before any tag without a suffix)
0. `node tools/build.mjs --check` says the page is exactly the files of `src/` joined, and the layers hold (GitHub's Parts check runs the
   same on every push, and the release workflow's first job: no installer when it fails).
1. `node tests/run_smoke.mjs` prints `SMOKE: PASS`. Every difference it reports must be one we meant; if a change
   was intended, regenerate the goldens from that build (`--golden`) in the same commit and say so in the message.
2. `python3 tools/check_js.py` exits 0 (syntax, brace balance, no new duplicate function names).
3. Open the three example shows (General Session, Awards Night, Town Hall) in the app: Video Presets Simple and
   Advanced, Wire Simple and Advanced, I/O Patch, export the Look Book and the Excel, open both.
4. `electron/package.json` version matches the tag. Commit, push, tag, push the tag, watch CI go green.
5. Append the build's notes to the project memory.

## The smoke test
- `tests/smoke_probe.js` runs inside the app and snapshots the show model, every preset's layout (BG, layers,
  crops, effects, AUX), the I/O list, the Excel rows, the Look Book HTML (dates, build stamps and pictures
  normalised) and the Simple wire labels, for each example show.
- `tests/flows_probe.js` then DRIVES the app like a user on General Session, in Simple and Advanced, across Video
  Presets, Wire and I/O Patch: add / remove presets, destinations and AUX, the layer panel, media layers (lock, scale,
  source crop, corner drag), a clip BG and the timeline, source rename, pinch zoom, pinned headers, the switcher ID
  cells, the router matrix and name follow-through, devices, page copy, I/O meta and backup window, the Look Book
  through its real export window, the Excel rows, Quick Start, Help, Report a bug. Page errors are collected too.
  A check that already fails at the trusted version is a KNOWN ISSUE in the golden and is printed every run.
- `tests/run_smoke.mjs` serves `deploy/`, drives headless Chrome, runs both probes and diffs against `tests/golden/`.
  `--flows-only` skips the three snapshots while you work. Randomness is seeded inside the probes (the app gives an
  uncoloured source a random cable colour), and dates are normalised, so two runs of the same page always match.
  Needs Node 22 and Chrome (`LB_CHROME=/path/to/chrome` to override).
- On `release/0.9` `tests/golden/` is the behaviour of **v0.9.1**, the version users trust. On `main` it follows
  each intended change (regenerated in the same commit, named in the message). Regenerate only on purpose.

## Backups of the trusted version
- Source: tag `v0.9.1`, branch `release/0.9` (the previous trusted version: tag `v0.9.0`; the 0.8 line's last: tag `v0.8.7`,
  branch `release/0.8`).
- Installers and page: the GitHub release for v0.9.1 (Mac arm64 / x64 DMG, Windows EXE, `lookbook_builder.html`).
- Local: `deploy/lookbook_builder.html` is build 16mh = v0.10.2 (2026-12-29; AOI Overlays off means off, the Look Book's AOI line with X and Y; the page at v0.10.0 and v0.10.1 is build 16mf, the redesign, kept at tag v0.10.1; the page at v0.9.1 is build 16lw,
  `backups/deploy_lookbook_builder_2026-12-13_before-16lx.html`; 16lv at v0.9.0 is
  `backups/deploy_lookbook_builder_2026-10-30_before-16lw.html`; 16lu is
  `backups/deploy_lookbook_builder_2026-10-30_before-16lv.html`, 16lt is
  `backups/deploy_lookbook_builder_2026-10-30_before-16lu.html`, 16ls is
  `backups/deploy_lookbook_builder_2026-10-30_before-16lt.html`, 16lr is
  `backups/deploy_lookbook_builder_2026-10-30_before-16ls.html`, 16lq is
  `backups/deploy_lookbook_builder_2026-10-18_before-16lr.html`, 16lp is
  `backups/deploy_lookbook_builder_2026-10-18_before-16lq.html`, 16lo is
  `backups/deploy_lookbook_builder_2026-10-18_before-16lp.html`, 16ln is
  `backups/deploy_lookbook_builder_2026-10-17_before-16lo.html`, 16lm is
  `backups/deploy_lookbook_builder_2026-10-17_before-16ln.html`); the page at v0.8.7 is build 16ll (tag v0.8.7,
  `backups/deploy_lookbook_builder_2026-10-14_before-16lm.html`); 16lk at v0.8.6 is
  `backups/deploy_lookbook_builder_2026-10-13_before-16ll.html`; at v0.8.6 and v0.8.5 build 16lk; at v0.8.4 build 16li
  (`backups/deploy_lookbook_builder_2026-10-09_before-16lj.html`); at v0.8.3 build 16lh
  (`backups/deploy_lookbook_builder_2026-10-09_before-16li.html`); at v0.8.2 build 16lg
  (`backups/deploy_lookbook_builder_2026-10-08_before-16lh.html`); at v0.8.1 build 16lc
  (`backups/deploy_lookbook_builder_2026-10-02_before-16ld.html`); at v0.8.0 build 16lb
  (`backups/deploy_lookbook_builder_2026-10-02_before-16lc.html`);
  `backups/deploy_lookbook_builder_2026-09-30_before-16la.html` is the page at v0.7.0 (build 16kz);
  `backups/deploy_lookbook_builder_2026-09-29_before-16kz.html` is the page at v0.6.0 (build 16ky);
  `backups/deploy_lookbook_builder_2026-09-27_before-16kw.html` is the page at v0.5.0 (build 16kv);
  `backups/lookbook_builder_2026-09-25_before-16kv.html` is the page at v0.4.0 (build 16ku);
  `backups/lookbook_builder_2026-09-23_before-16kt.html` is the page at v0.3.0 (build 16ks) and
  `backups/lookbook_builder_2026-09-19_before-16kf.html` the page at v0.2.148.

---
Reading receipt: **GATE-BEFORE-USERS**. Report this code to the owner after reading this checklist in full.
