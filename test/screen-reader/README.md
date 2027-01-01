# The screen reader check

The items of issue #30 are in [`items.ts`](items.ts): each on a page of its own, with the steps and
what a screen reader has to say. Three checks go through them:

| Check | Screen reader | When | Decided by |
| --- | --- | --- | --- |
| Virtual | Guidepup's virtual screen reader, in Chromium | with the browser tests: `bun test`, and a pull request ready for review | [ACC-virtual-screen-reader](../../docs/adr/ACC-virtual-screen-reader.md) |
| Real, by machine | NVDA and VoiceOver, driven by Guidepup | every two months, and when started by hand | [ACC-checked-by-machines](../../docs/adr/ACC-checked-by-machines.md) |
| Real, by hand | NVDA or VoiceOver, used by a person | when a person can | this guide |

The virtual check reads the DOM, not the accessibility tree of the browser. It catches a role, a
state, or a value that is gone, but it is no proof that NVDA or VoiceOver say it. Names and
descriptions from the page it does not read. Where it says
less than they do, `items.ts` lists it under `except.virtual`, with the reason.

Only a real screen reader is a real test. This guide says how to run one without adding it to the
checks of a pull request.

## 1. Start the workflow on GitHub

This needs no Mac and no Windows machine. On GitHub, open Actions, then "Screen readers", then
"Run workflow". Or:

```sh
gh workflow run screen-readers.yml                      # every design
gh workflow run screen-readers.yml -f designs=material  # one design
gh run watch                                            # wait for it
```

It runs about half an hour; the runners of macOS may keep it waiting longer. The summary of the run
lists, item by item, every phrase the screen reader said and which expectation it meets: ✅ met,
❌ not met, ⚠️ not said for a reason that `except` in `items.ts` gives. Read the phrases, not only
the marks: the patterns check only what matters, the wording is for a person to judge.

## 2. Run Guidepup on your own machine

This needs macOS with VoiceOver or Windows with NVDA, and Bun and Node.js. Guidepup takes over the
screen reader, the keyboard, and the mouse while it runs: leave the machine alone.

```sh
bun install
npm install --global npm@12               # the flags of npx below, as in screen-readers.yml
# as in screen-readers.yml: the screen reader allowed to be automated, once, then its assets
npx --include=optional --allow-scripts=ffmpeg-static -y @guidepup/setup@0.30.0 setup
npx --include=optional --allow-scripts=ffmpeg-static -y @guidepup/setup@0.30.0 install
npx playwright install webkit             # macOS; on Windows: chromium firefox
npx playwright test -c test/screen-reader/playwright.config.ts --project voiceover-webkit
# Windows: --project nvda-chromium, or --project nvda-firefox
```

The build of the bundles expects the paths of Linux (ACC-checked-by-machines §13). On Windows,
build them in WSL or on Linux with `bun test/screen-reader/serve.ts build bundles`, and set
`FACET_BUNDLES` to that folder. `FACET_DESIGNS=material` limits the designs. What was said is
written to `test-results/screen-reader-phrases.md`.

## 3. Check by hand

This needs one of these:

- **Windows:** [NVDA](https://www.nvaccess.org/download/) (free), with Chrome or Firefox;
- **macOS:** VoiceOver (Command+F5), with Safari.

Both can show what they say as text: NVDA in Tools, then Speech viewer; VoiceOver in its caption
panel (VoiceOver Utility, then Visuals). Keep it open: it makes the wording easy to note.

1. Serve the pages: `bun install`, then `bun test/screen-reader/serve.ts 4173`. On Windows, set
   `FACET_BUNDLES` as in section 2.
2. Open http://localhost:4173/. It lists every item with its steps and what has to be said. The
   list is generated from `items.ts`, so it is always the current one.
3. For each item and design, open its page and start the screen reader. Move to the button
   "Start" with Tab, then do the steps.
   - "The reading key": NVDA in browse mode, Down arrow; VoiceOver, Control+Option+Right arrow.
   - NVDA switches to focus mode in a field. Press Escape or NVDA+Space to leave it before the
     reading key.
4. Note what was said, and compare it with the list. Facet gives what the list names; the words
   differ from screen reader to screen reader ("selected" or "checked", "dimmed" or
   "unavailable").
5. Report on issue #30, per item: the screen reader and its version, the browser and its version,
   the design, and what was said. Where something is missing, say also what was said instead.

When a real screen reader does not say what the list names, look first at what the browser gives
it. Its accessibility tree is in the developer tools: in Chrome, Elements, then Accessibility; in
Firefox, the Accessibility tab. If the tree has it, the gap is the screen reader's. It then goes
into `except` of that item, with this proof (ACC-checked-by-machines §15). Otherwise it is a
problem of facet and gets an issue.
