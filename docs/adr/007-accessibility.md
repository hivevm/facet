# ADR 007: Accessibility
Status: accepted (2026-12-25)

- Every component meets **WCAG 2.2, level AA**, in every design, every theme, light and dark. A design for dense interfaces such as
  compact is no exception: it is smaller, not less accessible.
- ARIA is a means, not the goal. Native elements come first, for example `<dialog>`, popovers and `<input>`. Where they are not enough,
  roles, states and keys follow the [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).
- A component covers what lies within it. The page is up to the project: title, language, headings, order of content.
  Components must not stand in its way, for example when text is enlarged or spaced.
- A component that misses a criterion has a bug, like one that computes a wrong value.
- Forced colors mode (high contrast in Windows) is supported as well, although WCAG does not require it.

## Who is responsible
Every criterion belongs to one layer, so it holds for every design, or is checked for each of them.

| Layer | Criteria, for example |
|---|---|
| Behavior | 2.2.1 Timing adjustable: a snackbar with an action stays open, one that is pointed at or focused waits. 1.4.13 Content on hover or focus: a tooltip stays while the pointer is on it. |
| Binding | 4.1.2 Name, role, value. 2.1.1 Keyboard and 2.1.2 No keyboard trap. 2.4.3 Focus order. 1.3.1 Info and relationships: label, supporting text and error belong to their field. 3.3.1 Error identification and 3.3.2 Labels or instructions. 4.1.3 Status messages: the snackbar is a `status`. Escape closes what opened. |
| Renderer, design specification | 2.4.7 Focus visible and 2.4.11 Focus not obscured. 2.5.8 Target size: at least 24 by 24 px (`minTouchTarget`). 1.4.1 Use of color: states are shown by more than a color. 1.4.4 Resize text, 1.4.10 Reflow and 1.4.12 Text spacing: no fixed heights that cut off text. |
| Theme | 1.4.3 Contrast: 4.5:1 for text. 1.4.11 Non-text contrast: 3:1 for controls, their states and focus indicators. |

## How it is checked
- `test/theme.test.ts`: contrasts of the color roles in every theme and preset, light and dark.
- `test/spec.test.ts`: no target size in a design specification is below 24 px.
- Behavior tests: timing, for example of snackbar and tooltip.
- `test/aria.browser.test.ts`: accessible names and descriptions in Chromium, and the element reflection behind them in Firefox and WebKit, in every design (ADR 027).
  The tooltips inside components show on keyboard focus and on pointing, in all three browsers, and are not announced (ADR 031).
- `test/forced-colors.browser.test.ts`: in forced colors, emulated in Chromium and Firefox, checked, on and disabled stay visible and distinct, in every design.
  WebKit is left out: Safari has no forced colors mode. On GitHub, these run for every pull request that is ready for review (ADR 030).
- `test/axe.browser.test.ts`: axe-core checks a page with every component, and each popup open, against WCAG 2.2 A and AA, in every design and
  all three browsers, and in dark in Chromium (ADR 033).
- `.github/workflows/screen-readers.yml`: the items of issue #30 with VoiceOver on macOS and NVDA on Windows, driven by Guidepup,
  in every design, every two months and by hand (ADR 034).
- Planned: further tests of the bindings in the browser, in every design, with the keyboard only.
- Automatic checks find only part of the problems. A new component is also tried with the keyboard only and with a screen reader
  (NVDA or VoiceOver), and with forced colors and text enlarged to 200%.
