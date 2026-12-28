# ADR 034: Screen readers on GitHub, with Guidepup
Status: accepted (2026-12-28)

ADR 007 asks that a component is also tried with a real screen reader, as automatic checks find only part of the problems.
The tests in a browser read the accessibility tree (ADR 027) and run axe (ADR 033), but what NVDA and VoiceOver make of it,
what they say and when, only they show. Issue #30 lists seven items for it. Checked by hand, they need a person with Windows and
a Mac for every release, and they are not checked again when something changes.

## Decisions
- **Guidepup** drives the screen readers: VoiceOver on macOS, NVDA on Windows, with Playwright (`@guidepup/guidepup`,
  `@guidepup/playwright`, `@playwright/test`, MIT and Apache-2.0, dev dependencies only). It presses the keys of the screen reader
  and reads what it says.
- **The items of issue #30** are in `test/screen-reader/items.ts`, each on a page of its own, with its steps and what has to be said.
  The expectations are patterns, as NVDA and VoiceOver say the same with other words ("selected", "checked"; "dimmed", "unavailable").
- **VoiceOver with WebKit on macOS, NVDA with Chromium and Firefox on Windows**, in every design. VoiceOver runs on `macos-15-intel`:
  the runners of macOS arm64 often were not to be had, and the job was cancelled after waiting for hours.
- **On GitHub, not with `bun test`.** `.github/workflows/screen-readers.yml` runs on the runners of GitHub, which Guidepup sets up
  (`@guidepup/setup`). A screen reader needs a desktop, runners of macOS and Windows and half an hour, and the runners of macOS often
  wait long for a machine. So it is a pipeline of its own, not part of a build or a pull request (ADR 030): every two months, on the
  1st of January, March, May, July, September and November, and by hand, for example before a release.
- **The bundles are built on Linux** and given to the runners of macOS and Windows, which only serve them: the build expects the paths of Linux.
- **What was said is the result**, more than the check marks. The summary of a run lists, item by item, every phrase and which
  expectation it meets. The wording is for a person to judge; the patterns check only what matters.
- **An exception per screen reader** (`except` in `items.ts`) where a screen reader does not say what facet gives, with the reason; the
  summary shows it with ⚠️, the run does not fail on it. Only with a proof that it is not facet: the accessibility tree of the browser
  (NVDA in Chromium does not read the name of a menu), or a native element on the same page that is read the same way (VoiceOver in
  WebKit says read-only of no `<input readonly>`).
- **A second try** when an item fails: a screen reader on a runner misses a key now and then. An item that fails twice is a problem.

## Consequences
- The seven items of issue #30 are checked again every two months, without a person with Windows and a Mac. A change that breaks
  one is found within two months, not in its pull request, unless the check is started by hand; GitHub tells of a failed run by mail.
- A new item is a new entry in `items.ts`.
- What a person hears is still more than a pattern checks. A new component is still tried by hand once (ADR 007).
- Orca on Linux, which Guidepup supports as well, is left out for now. It can be added as a job with the container image of Guidepup.
