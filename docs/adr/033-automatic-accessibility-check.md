# ADR 033: Automatic accessibility check with axe-core
Status: accepted (2026-12-28)

ADR 007 planned an automatic check of accessibility in the browser. The tests checked contrasts of the color roles, target sizes
in the specifications and names for screen readers, each on its own. Nothing checked a rendered page as a whole: colors as the
renderers combine them, sizes as the layout makes them, and the content of popups.

## Decisions
- **axe-core** checks it, as a dev dependency (MPL-2.0); it is not in the packages. `test/axe.browser.test.ts` injects it into the page.
- **One page with every component** (`test/browser/fixture.ts`), with values, so that pickers show a selection and a hand.
  It is checked in every design, against WCAG 2.2 A and AA and the best practices of axe.
- **Each popup open**, one after the other: dialog, snackbar, menu, select, option field, and the pickers of date, date range,
  time and color. Their content is on the page only while they are open.
- **Light and dark in Chromium, light in Firefox and WebKit.** The colors do not depend on the browser; the layout and the
  accessibility tree do. The page has the system colors `Canvas` and `CanvasText`, as axe takes a page without background as white.
- **Wait for transitions.** A popup is checked after its transitions have ended, otherwise axe measures colors in the middle of a fade.
  Endless animations, as of a circular progress, are not waited for.
- **What axe reports wrongly is listed** in the test, each with its rule, its place and the reason, so that the rule still checks
  everything else:
  - the name of a field given by `aria-label` alone, which reaches its input by ARIA element reflection (ADR 027);
  - the name of a node of a tree, which axe compares with the text of its children;
  - the numbers under the hand of the clock, shown on the hand by a clip-path that axe does not see.
- It runs with the other tests in a browser, so for every pull request that is ready for review (ADR 030).

## What it found
- **Carbon, dark:** the text on a selected day, a selected time and the hand of the clock had 2.3 to 3.4:1 against `interactive`.
  It is now `text-inverse`, at least 4.99:1 in light and 5.41:1 in dark. `test/theme.test.ts` checks the text on these filled
  states in every design and theme.
- **Compact and Carbon:** AM and PM of the time picker were 18.5 to 19.5 px high. The column is now 52 px high (`periodHeight`),
  two targets of at least 24 px.
- **Compact:** the number inputs of the color picker were 20 px high, now 24 px (`numberHeight`).

## Consequences
- A combination of colors or a size that breaks WCAG fails a pull request, also where no test of a single role or value looks.
- A new component is added to the page of every component; a new popup to the list of popups.
- axe finds only a part of the problems. What a screen reader says is checked by `test/aria.browser.test.ts`, and by hand (issue #30).
