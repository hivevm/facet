# ACC-checked-by-machines: axe-core checks every rendered component, real screen readers the items of issue #30

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `test/axe.browser.test.ts`, `test/browser/fixture.ts`, `test/screen-reader/`, `.github/workflows/screen-readers.yml`, every new component and popup

## Context

[ACC-wcag-aa-everywhere](ACC-wcag-aa-everywhere.md) gives every criterion of WCAG 2.2 AA to a
layer. The tests check contrasts of the color roles, target sizes in the specifications, and names
for screen readers, each on its own. Nothing checked a rendered page as a whole: colors as the
renderers combine them, sizes as the layout makes them, and the content of popups.

Automatic checks find only part of the problems, so a component is also tried with a real screen
reader. The tests in a browser read the accessibility tree
([ACC-names-from-page](ACC-names-from-page.md)), but what NVDA and VoiceOver make of it, what they
say and when, only they show. Issue #30 lists seven items for it. Checked by hand, they need a
person with Windows and a Mac for every release, and they are not checked again when something
changes. Q-1 measures accessibility by axe-core with no violation on a page with every component,
and by the screen reader items.

## Decision

We will check the rendered components by machine: with axe-core in the browser tests, and with
NVDA and VoiceOver, driven by Guidepup, in a workflow of their own.

1. **axe-core.** axe-core checks a rendered page, as a development dependency (MPL-2.0); it is not
   in the packages. `test/axe.browser.test.ts` injects it into the page.
2. **One page with every component.** `test/browser/fixture.ts` holds every component, with
   values, so that pickers show a selection and a hand. It is checked in every design, against
   WCAG 2.2 A and AA and the best practices of axe.
3. **Each popup open.** One after the other: dialog, snackbar, menu, select, option field, and the
   pickers of date, date range, time, and color. Their content is on the page only while they are
   open.
4. **Light and dark in Chromium, light in Firefox and WebKit.** The colors do not depend on the
   browser; the layout and the accessibility tree do. The page has the system colors `Canvas` and
   `CanvasText`, as axe takes a page without a background as white.
5. **Wait for transitions.** A popup is checked after its transitions have ended, otherwise axe
   measures colors in the middle of a fade. Endless animations, such as that of a circular
   progress, are not waited for.
6. **What axe reports wrongly is listed** in the test, each with its rule, its place, and the
   reason, so that the rule still checks everything else:
   - the name of a field given by `aria-label` alone, which reaches its input by ARIA element
     reflection ([ACC-names-from-page §2](ACC-names-from-page.md));
   - the name of a node of a tree, which axe compares with the text of its children;
   - the numbers under the hand of the clock, shown on the hand by a clip-path that axe does not
     see.
7. **With the browser tests.** The check runs with the other tests in a browser, as
   [OPS-tests-in-two-gate-jobs §2](OPS-tests-in-two-gate-jobs.md) decides.
8. **What it found stays fixed.** The first run found three problems, which stay fixed:
   - The text on a selected day, a selected time, and the hand of the clock is `text-inverse` in
     Carbon, at least 4.99:1 in light and 5.41:1 in dark; `test/theme.test.ts` checks the text on
     these filled states in every design and theme.
   - The column of AM and PM of the time picker is 52 px high in Compact and Carbon
     (`periodHeight`), two targets of at least 24 px.
   - The number inputs of Compact's color picker are 24 px high (`numberHeight`).
9. **Guidepup drives the screen readers.** VoiceOver on macOS and NVDA on Windows, with
   Playwright (`@guidepup/guidepup`, `@guidepup/playwright`, `@playwright/test`, MIT and
   Apache-2.0, development dependencies only). Guidepup presses the keys of the screen reader and
   reads what it says.
10. **The items of issue #30.** They are in `test/screen-reader/items.ts`, each on a page of its
    own, with its steps and what has to be said. The expectations are patterns, as NVDA and
    VoiceOver say the same with other words ("selected", "checked"; "dimmed", "unavailable").
11. **Screen readers and browsers.** VoiceOver with WebKit on macOS, NVDA with Chromium and
    Firefox on Windows, in every design. VoiceOver runs on `macos-15-intel`: the runners of macOS
    arm64 often were not to be had, and the job was cancelled after waiting for hours.
12. **On GitHub, not with `bun test`.** `.github/workflows/screen-readers.yml` runs on the runners
    of GitHub, which Guidepup sets up (`@guidepup/setup`). A screen reader needs a desktop,
    runners of macOS and Windows, and half an hour, and the runners of macOS often wait long for a
    machine. So it is a workflow of its own, not part of a build or a pull request
    ([OPS-tests-in-two-gate-jobs §6](OPS-tests-in-two-gate-jobs.md)): every two months, on the
    1st of January, March, May, July, September, and November, and by hand, for example before a
    release.
13. **Bundles built on Linux.** The bundles are built on Linux and given to the runners of macOS
    and Windows, which only serve them: the build expects the paths of Linux.
14. **What was said is the result.** More than the check marks, the summary of a run lists, item
    by item, every phrase and which expectation it meets. The wording is for a person to judge;
    the patterns check only what matters.
15. **An exception per screen reader.** `except` in `items.ts` marks where a screen reader does
    not say what facet gives, with the reason; the summary shows it with ⚠️, and the run does not
    fail on it. Only with a proof that it is not facet: the accessibility tree of the browser
    (NVDA in Chromium does not read the name of a menu), or a native element on the same page that
    is read the same way (VoiceOver in WebKit says read-only of no `<input readonly>`).
16. **A second try.** An item that fails is tried once more: a screen reader on a runner misses a
    key now and then. An item that fails twice is a problem.

**Out of scope:** what the components must meet, which
[ACC-wcag-aa-everywhere](ACC-wcag-aa-everywhere.md) decides, and the trial by hand of a new
component ([ACC-wcag-aa-everywhere §8](ACC-wcag-aa-everywhere.md)).

## Latitude

None.

## Alternatives considered

- **Each criterion checked on its own** — contrasts of roles, sizes of specifications, and names,
  as before axe-core. A combination of colors or a size as the layout makes it stayed unchecked.
- **Rules of axe turned off where it reports wrongly** — a rule off checks nothing anywhere; a
  listed place keeps the rule for everything else.
- **Screen readers checked by hand for every release** — needs a person with Windows and a Mac,
  and finds nothing between releases.
- **Screen readers in every pull request** — half an hour on runners of macOS and Windows, which
  often wait for hours for a machine.
- **VoiceOver on macOS arm64** — its runners were often not to be had.
- **Orca on Linux** — Guidepup supports it as well; left out for now.

## Sources / Prior art

- [axe-core](https://github.com/dequelabs/axe-core) and its rule tags.
- [Guidepup](https://www.guidepup.dev) and `@guidepup/setup`.
- Issue #30, the seven items for screen readers.

## Consequences

- Positive: a combination of colors or a size that breaks WCAG fails a pull request, also where no
  test of a single role or value looks. The seven items of issue #30 are checked again every two
  months, without a person with Windows and a Mac.
- Negative / trade-offs: a change that breaks an item of issue #30 is found within two months, not
  in its pull request, unless the check is started by hand; GitHub tells of a failed run by mail.
  What a person hears is still more than a pattern checks.
- Follow-ups: a new component is added to the page of every component, a new popup to the list of
  popups, a new screen reader item to `items.ts`; Orca as a job with the container image of
  Guidepup.

## Enforcement

`test/axe.browser.test.ts` runs axe-core on the page with every component and with each popup
open, in every design and browser. `test/screen-reader/issue-30.sr.ts` goes through the items of
issue #30 in the workflow `screen-readers.yml`.

**Not mechanically decidable:** that the wording a screen reader says is right; a person judges it
from the summary of a run (clause 14).
