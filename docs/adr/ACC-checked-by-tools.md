# ACC-checked-by-tools: axe-core and a virtual screen reader check every pull request, NVDA and VoiceOver the items of issue #30

- **Status:** 🟢 accepted
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `test/axe.browser.test.ts`, `test/browser/fixture.ts`, `test/browser/virtual-screen-reader.ts`, `test/virtual-screen-reader.browser.test.ts`, `test/screen-reader/`, `.github/workflows/screen-readers.yml`, `package.json`, every new component and popup

## Context

[ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md) gives every criterion of WCAG 2.2 AA
to one layer. Tests check the contrasts of the color roles, the target sizes of the design
specifications, and the names for screen readers, each on its own. None of them checks a rendered
page as a whole. Colors are combined by the designs, sizes are made by the layout, and the content
of a popup is on the page only while it is open.

Automatic checks find only part of the problems. So a component is also tried with a screen
reader. The browser tests read the accessibility tree
([ACC-names-from-page](ACC-names-from-page.md)). What NVDA and VoiceOver make of that tree, what
they say and when, only they show. Issue #30 lists seven items for them. Checked by hand, the
items need a person with Windows and a Mac for every release. Nobody on the project has either at
hand, and nothing checks the items again when something changes.

A real screen reader needs a desktop, runners of macOS and Windows, and half an hour. So it cannot
run in a pull request. Guidepup also has a virtual screen reader,
`@guidepup/virtual-screen-reader` (MIT). It runs in the page, reads the DOM, and says what it finds,
with the same commands as Guidepup's NVDA and VoiceOver. It needs no desktop and runs in the
headless Chromium of the browser tests, in seconds.

The virtual screen reader is not NVDA or VoiceOver. Its first run of the seven items found two gaps
of its own:

- It computes names and descriptions from the attributes alone, with `dom-accessibility-api`. A
  control in a shadow root gets the name of its host by ARIA element reflection
  ([ACC-names-from-page §2](ACC-names-from-page.md)), which it does not read. The accessibility
  tree of Chromium has the name (`test/aria.browser.test.ts`).
- It follows the focus by `focusin` on the page. A move of the focus inside one shadow root does
  not reach the page: the event stops at the shadow root, as it would be retargeted to the same
  host. So it says nothing of an arrow key in a segmented button, or of Tab to the clear button of
  a field and back.

The same run showed that the pattern of item 4 matched "not invalid". Q-1 measures accessibility
by axe-core with no violation on a page with every component, and by the screen reader items.

## Decision

We will check the rendered components with `axe-core` and a virtual screen reader in the browser
tests, and with NVDA and VoiceOver in a workflow.

1. **`axe-core`.** It checks a rendered page. It is a development dependency (MPL-2.0) and is
   not in the packages. `test/axe.browser.test.ts` injects it into the page.
2. **One page with every component.** `test/browser/fixture.ts` holds every component, with
   values, so that pickers show a selection and a hand. axe checks the page in every design and
   without one, against WCAG 2.2 A and AA and the best practices of axe.
3. **Each popup open.** axe checks each popup open, one after the other: dialog, snackbar, menu,
   select, option field, and the pickers of date, date range, time, and color. Their content is on
   the page only while they are open.
4. **Light and dark in Chromium, light in Firefox and WebKit.** The colors do not depend on the
   browser; the layout and the accessibility tree do. The page has the system colors `Canvas` and
   `CanvasText`, as axe takes a page without a background as white.
5. **Wait for transitions.** axe checks a popup after its transitions have ended. Otherwise axe
   measures colors in the middle of a fade. The test does not wait for endless animations, such as
   that of a circular progress.
6. **What axe reports wrongly is listed** in the test, each with its rule, its place, and the
   reason. So the rule still checks everything else. Today the list holds:
   - the name of a field given by `aria-label` alone, which reaches its input by ARIA element
     reflection ([ACC-names-from-page §2](ACC-names-from-page.md));
   - the name of a node of a tree, which axe compares with the text of its children;
   - the name of a menu item with an end text and a shortcut, which is its label alone
     ([CMP-menu-items-and-submenus](CMP-menu-items-and-submenus.md));
   - the numbers under the hand of the clock, shown on the hand by a clip-path that axe does not
     see.
7. **With the browser tests.** The axe check runs with the other tests in a browser, as
   [OPS-tests-in-two-gate-jobs §2](OPS-tests-in-two-gate-jobs.md) decides.
8. **What it found stays fixed.** The first run of axe found three problems, which must stay fixed:
   - The text on a selected day, a selected time, and the hand of the clock is `text-inverse` in
     Carbon. It has at least 4.99:1 in light and 5.41:1 in dark. `test/theme.test.ts` checks the
     text on these filled states in every design and theme.
   - The column of AM and PM of the time picker is 52 px high in Compact and Carbon
     (`periodHeight`): two targets of at least 24 px.
   - The number inputs of Compact's color picker are 24 px high (`numberHeight`).
9. **Guidepup drives the screen readers.** Guidepup drives VoiceOver on macOS and NVDA on Windows,
   with Playwright. `@guidepup/guidepup`, `@guidepup/playwright`, and `@playwright/test` (MIT and
   Apache-2.0) are development dependencies only. Guidepup presses the keys of the screen reader
   and reads what it says.
10. **The items of issue #30.** The items are in `test/screen-reader/items.ts`, each on a page of
    its own, with its steps and what has to be said. The expectations are patterns, as NVDA and
    VoiceOver say the same with other words ("selected", "checked"; "dimmed", "unavailable").
11. **Screen readers and browsers.** VoiceOver runs with WebKit on macOS, NVDA with Chromium and
    Firefox on Windows, in every design. VoiceOver runs on `macos-15-intel`: the runners of macOS
    arm64 often were not to be had, and the job was cancelled after waiting for hours.
12. **On GitHub, not with `bun test`.** `.github/workflows/screen-readers.yml` runs on the runners
    of GitHub, which Guidepup sets up (`@guidepup/setup`). A screen reader needs a desktop,
    runners of macOS and Windows, and half an hour. The runners of macOS often wait long for a
    machine. So the check is a workflow of its own, not part of a build or a pull request
    ([OPS-tests-in-two-gate-jobs §6](OPS-tests-in-two-gate-jobs.md)). It runs every two months, on
    the 1st of January, March, May, July, September, and November. A person may start it by hand,
    for example before a release.
13. **Bundles built on Linux.** The workflow builds the bundles on Linux and gives them to the
    runners of macOS and Windows. These runners only serve them: the build expects the paths of
    Linux.
14. **What was said is the result.** The summary of a run lists more than the check marks: item by
    item, every phrase and which expectation it meets. A person judges the wording; the patterns
    check only what matters.
15. **An exception per screen reader.** `except` in `items.ts` marks where a screen reader does
    not say what Facet gives, with the reason. The summary shows it with ⚠️, and the run does
    not fail on it. An exception needs a proof that the cause is not Facet:
    - the accessibility tree of the browser (NVDA in Chromium does not read the name of a menu); or
    - a native element on the same page that is read the same way (VoiceOver in WebKit says
      read-only of no `<input readonly>`).
16. **A second try.** The workflow tries a failed item once more: a screen reader on a runner
    misses a key now and then. An item that fails twice is a problem.
17. **The virtual screen reader in every pull request.** Guidepup's virtual screen reader goes
    through the items of issue #30 in Chromium, in every design and without one, headless. It runs
    with the browser tests: with `bun test`, and for a pull request that is ready for review
    ([OPS-tests-in-two-gate-jobs](OPS-tests-in-two-gate-jobs.md)). It does not replace NVDA and
    VoiceOver, and their workflow must not become part of a pull request.
18. **A development dependency.** `@guidepup/virtual-screen-reader` (MIT) is not in the packages.
    `test/browser/virtual-screen-reader.ts` is the entry of its bundle. The test builds the bundle
    and puts it into the page.
19. **The same items.** The test reads `test/screen-reader/items.ts`, as the Guidepup test does.
    It starts on the button "Start" and does the steps with the keys of Playwright. It does the
    reading key with the virtual screen reader's `next`. Both tests match the phrases with the same
    `meets`.
20. **Its gaps are listed.** `except.virtual` names where the virtual screen reader does not say
    what Facet gives, with the reason. A reason is a gap of the library, with the proof of clause
    15.
21. **A gap that closes fails.** The test fails on an expectation under `except.virtual` that the
    virtual screen reader meets, so that the exception goes. Every other expectation must be met.
22. **Patterns that say what they mean.** A pattern matches the name and the role in either order,
    as screen readers differ in it. The patterns of item 4 and item 5 must not match "not invalid"
    or "not checked". Item 6 accepts "disabled" beside "dimmed" and "unavailable".
23. **A guide for the real check.** `test/screen-reader/README.md` says how to start the workflow
    of clause 12 by hand. It says how to run Guidepup on a Mac or a Windows machine, and how a
    person checks by hand. The first page of `test/screen-reader/serve.ts` lists the items, their
    steps, and what has to be said, from `items.ts`.

**Out of scope:** what the components must meet, which
[ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md) decides; the trial by hand of a new
component ([ACC-wcag-in-the-framework §8](ACC-wcag-in-the-framework.md)).

## Latitude

None.

## Alternatives considered

- **Each criterion checked on its own** — contrasts of roles, sizes of specifications, and names,
  as before axe-core. A combination of colors or a size as the layout makes it stayed unchecked.
- **Rules of axe turned off where it reports wrongly** — a rule turned off checks nothing
  anywhere. A listed place keeps the rule for everything else.
- **Screen readers checked by hand for every release** — needs a person with Windows and a Mac,
  and finds nothing between releases.
- **Screen readers in every pull request** — half an hour on runners of macOS and Windows, which
  often wait for hours for a machine.
- **Nothing between two runs of the workflow** — a broken item would be found within two months.
- **VoiceOver on macOS arm64** — its runners were often not to be had.
- **Orca on Linux** — Guidepup supports it as well; left out for now.
- **Only the accessibility tree of Chromium** — `test/aria.browser.test.ts` already reads names
  and roles there. It checks no sequence of keys, and nothing that a live region says, such as the
  message of a pattern.
- **Separate expectations for the virtual screen reader** — a second list to keep in step with
  the first. One list, with its gaps marked, keeps the items the same for all.
- **The virtual screen reader in Firefox and WebKit too** — it reads the DOM, which the engines
  share. Their accessibility trees, where they differ, it does not read.
- **Fake focus events for moves inside a shadow root** — the test would then check what it feeds
  the library, not what a page does.

## Sources / Prior art

- [axe-core](https://github.com/dequelabs/axe-core) and its rule tags.
- [Guidepup](https://www.guidepup.dev) and `@guidepup/setup`.
- [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader), 0.38.0,
  and its source: the name by `dom-accessibility-api`, the focus by `focusin` on the container.
- [DOM Standard, dispatching events](https://dom.spec.whatwg.org/#concept-event-dispatch): an
  event whose target and related target retarget to the same node does not go beyond it.
- Issue #30, the seven items for screen readers.
- The run of 2027-01-01 of `screen-readers.yml`: NVDA met each expectation that the virtual screen
  reader misses for its two gaps, in Chromium or in Firefox, in every design.

## Consequences

- Positive: a combination of colors or a size that breaks WCAG fails a pull request, also where no
  test of a single role or value looks. A change that takes a role, a state, a value, or a message
  from an item of issue #30 fails its pull request. NVDA and VoiceOver check the seven items every
  two months, without a person with Windows and a Mac. A person with a screen reader has a list to
  follow.
- Negative / trade-offs: what the virtual screen reader misses is found by NVDA and VoiceOver
  within two months, not in its pull request, unless someone starts the workflow by hand. GitHub
  tells of a failed run by mail. Names and descriptions by element reflection and moves inside a
  shadow root stay for the real screen readers: of item 1 the virtual one checks nothing. The
  browser tests take about half a minute more. What a person hears is still more than a pattern
  checks.
- Follow-ups: a new component goes onto the page of every component, a new popup into the list of
  popups, a new screen reader item into `items.ts`, which both screen reader tests check. An
  exception of the virtual screen reader goes when the library reads element reflection or
  follows the focus inside a shadow root. Orca may become a job with the container image of
  Guidepup.

## Enforcement

- `test/axe.browser.test.ts` runs `axe-core` on the page with every component, in every design and
  without one, and in every browser. It runs it again with each popup open (clauses 1 to 7). It
  checks the sizes of clause 8 on the rendered pickers. `test/theme.test.ts` checks the text on
  their filled states (clause 8).
- `test/screen-reader/issue-30.sr.ts` goes through the items of issue #30 with NVDA and VoiceOver
  in the workflow `screen-readers.yml` (clauses 9 to 16).
- `test/virtual-screen-reader.browser.test.ts` goes through every item of `items.ts` in every
  design and without one, headless (clauses 17 to 22). It fails on an expectation not met, and on
  one met that `except.virtual` lists (clause 21).

**Not mechanically decidable:** that the wording a screen reader says is right; a person judges it
from the summary of a run (clause 14).
