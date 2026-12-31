# ACC-wcag-aa-everywhere: Every component meets WCAG 2.2 AA in every design and theme

- **Status:** ⚪ superseded by ACC-wcag-in-the-framework
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/`, `theme/`, `test/theme.test.ts`, `test/spec.test.ts`, `test/forced-colors.browser.test.ts`, every component, renderer, design specification, and theme

## Context

Facet's components are used by projects that must be accessible themselves, and a project cannot
repair what lies inside a component's shadow root. Q-1 asks that every component meets WCAG 2.2
level AA in every design, theme, light and dark, and stays usable in forced colors. G-3 asks that
every action is reachable with the keyboard alone, with roles, names, and states as the ARIA
Authoring Practices have them.

A component is split into behavior, binding, and renderer
([ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md)), and three designs share
the same tags ([DSGN-same-tags-every-design](DSGN-same-tags-every-design.md)). A criterion that
belongs to the behavior or the binding holds for every design at once; one that belongs to a
renderer or a theme has to be checked for each.

## Decision

We will make every component meet WCAG 2.2 level AA in every design and theme, light and dark,
and give every criterion to one layer that holds or checks it.

1. **Level AA everywhere.** Every component meets WCAG 2.2 level AA in every design, every theme,
   light and dark. A design for dense interfaces such as Compact is no exception: it is smaller,
   not less accessible.
2. **Native elements first.** ARIA is a means, not the goal. Native elements come first, such as
   `<dialog>`, popovers, and `<input>`. Where they are not enough, roles, states, and keys follow
   the [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).
3. **The component and the page.** A component covers what lies within it. The page is up to the
   project: its title, language, headings, and the order of its content. A component must not
   stand in the page's way, for example when text is enlarged or spaced.
4. **A miss is a bug.** A component that misses a criterion has a bug, like one that computes a
   wrong value.
5. **Forced colors.** Forced colors mode, the high contrast of Windows, is supported as well,
   although WCAG does not require it.
6. **One layer per criterion.** Every criterion belongs to one layer, so that it holds for every
   design, or is checked for each of them:

   | Layer | Criteria, for example |
   |---|---|
   | Behavior | 2.2.1 Timing adjustable: a snackbar with an action stays open, one that is pointed at or focused waits. 1.4.13 Content on hover or focus: a tooltip stays while the pointer is on it. |
   | Binding | 4.1.2 Name, role, value. 2.1.1 Keyboard and 2.1.2 No keyboard trap. 2.4.3 Focus order. 1.3.1 Info and relationships: label, supporting text, and error belong to their field. 3.3.1 Error identification and 3.3.2 Labels or instructions. 4.1.3 Status messages: the snackbar is a `status`. Escape closes what opened. |
   | Renderer, design specification | 2.4.7 Focus visible and 2.4.11 Focus not obscured. 2.5.8 Target size: at least 24 by 24 px (`minTouchTarget`). 1.4.1 Use of color: states are shown by more than a color. 1.4.4 Resize text, 1.4.10 Reflow, and 1.4.12 Text spacing: no fixed heights that cut off text. |
   | Theme | 1.4.3 Contrast: 4.5:1 for text. 1.4.11 Non-text contrast: 3:1 for controls, their states, and focus indicators. |

7. **Checks by test.** The tests check what a machine can, in every design:
   - `test/theme.test.ts`: the contrasts of the color roles in every theme and preset, light and
     dark.
   - `test/spec.test.ts`: no target size in a design specification is below 24 px.
   - The behavior tests: timing, for example of the snackbar and the tooltip.
   - `test/aria.browser.test.ts`: names and descriptions for screen readers, as
     [ACC-names-from-page](ACC-names-from-page.md) decides them; and the tooltips inside
     components, which show on keyboard focus and on pointing in Chromium, Firefox, and WebKit,
     and are not announced ([ARCH-views-render-into-host](ARCH-views-render-into-host.md)).
   - `test/forced-colors.browser.test.ts`: in forced colors, emulated in Chromium and Firefox,
     checked, on, and disabled stay visible and distinct. WebKit is left out: Safari has no
     forced colors mode.
   - axe-core and the screen readers, as
     [ACC-checked-by-machines](ACC-checked-by-machines.md) decides them.

   The tests in a browser run on GitHub as
   [OPS-tests-in-two-gate-jobs §2](OPS-tests-in-two-gate-jobs.md) decides.
8. **Checks by hand.** Automatic checks find only part of the problems. A new component is also
   tried with the keyboard only, with a screen reader (NVDA or VoiceOver), with forced colors, and
   with text enlarged to 200%.

**Out of scope:** the page around the components, which the project makes accessible; WCAG level
AAA.

## Latitude

None.

## Alternatives considered

- **A lower bar for the dense design** — Compact could have traded target size or contrast for
  density. It would make the choice of a design a choice of accessibility, which a project should
  not have to make.
- **ARIA roles on generic elements throughout** — a component built only of `<div>`s with roles
  needs to re-create what native elements already do, such as focus, form participation, and the
  top layer of a dialog. Native elements come first.
- **Forced colors left out, as WCAG does not require it** — users of the high contrast of Windows
  would lose states that a design shows by a color alone.

## Sources / Prior art

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and its understanding documents.
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/).
- [Forced colors mode, MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors).

## Consequences

- Positive: a project can rely on the components for what lies within them, whichever design and
  theme it takes; a failing criterion has a layer that owns it.
- Negative / trade-offs: every new component, renderer, and theme carries the cost of the checks,
  and of a trial by hand.
- Follow-ups: further tests of the bindings in a browser with the keyboard only, in every design.

## Enforcement

`test/theme.test.ts` checks the contrasts of text and controls in every design, theme, and preset,
light and dark. `test/spec.test.ts` checks the target sizes of every design specification.
`test/forced-colors.browser.test.ts` checks the states in forced colors. The tests named in
clause 7 check the rest a machine can.

**Not mechanically decidable:** that a component meets every criterion of WCAG 2.2 AA; a machine
checks only part of them. The trial by hand of clause 8 and the review of a new component decide
the rest.
