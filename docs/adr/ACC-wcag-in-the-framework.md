# ACC-wcag-in-the-framework: The framework holds WCAG 2.2 AA, a design keeps its colors and does not break it

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/`, `designs/`, `test/theme.test.ts`, `test/spec.test.ts`, `test/forced-colors.browser.test.ts`, `test/architecture.test.ts`, every component, frame, design entry, design specification, and theme

## Context

Facet's components are used by projects that must be accessible themselves, and a project cannot
repair what lies inside a component's shadow root. Q-1 asks that every component meets WCAG 2.2
level AA in every design, theme, light and dark, and stays usable in forced colors. Without a
design, every criterion but contrast holds, and contrast is the project's. G-3 asks that every
action is reachable with the keyboard alone, with roles, names, and states as the ARIA Authoring
Practices have them.

A component is framework and design
([ARCH-framework-and-designs](ARCH-framework-and-designs.md)). The framework holds the behavior,
the binding, and the frame. A design holds the entry of each component, its design specification,
and its themes. A project may change or derive a design, and every component renders without a
design (G-10, G-11). A criterion that the framework holds holds for every design at once. A
criterion that a design holds has to hold again in every design that a project builds, and
nothing holds it without a design.

Most criteria of the look are a matter of structure, not of color: no fixed heights, the place of
a popup, a minimum target size, a sign of each state beside its color. The frame holds them once.
Keys and focus are the binding's: no design entry handles a key or moves the focus. Only the
contrast of colors stays with a design, as its themes set the colors.

## Decision

We will make every component meet WCAG 2.2 level AA in every design and theme, light and dark.
The framework holds every criterion that structure decides. A design keeps only its colors and
the look of what the framework holds.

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
   although WCAG does not require it. The frame holds how a component looks in forced colors, the
   same in every design, and each design takes it in. A design draws forced colors only for a
   part that no other design draws.
6. **One layer per criterion.** Every criterion belongs to one layer, so that it holds for every
   design, or is checked for each of them:

   | Layer | Criteria, for example |
   |---|---|
   | Behavior | 2.2.1 Timing adjustable: a snackbar with an action stays open, one that is pointed at or focused waits. 1.4.13 Content on hover or focus: a tooltip stays while the pointer is on it. |
   | Binding | 4.1.2 Name, role, value. 2.1.1 Keyboard and 2.1.2 No keyboard trap. 2.4.3 Focus order. 1.3.1 Info and relationships: label, supporting text, and error belong to their field. 3.3.1 Error identification and 3.3.2 Labels or instructions. 4.1.3 Status messages: the snackbar is a `status`. Escape closes what opened. |
   | Frame | 1.4.4 Resize text, 1.4.10 Reflow, and 1.4.12 Text spacing: no fixed heights that cut off text. 2.4.11 Focus not obscured: the place of a popup or a dialog. 2.5.8 Target size: at least 24 by 24 px, whatever size a design gives; the design specification names it as `minTouchTarget`. 2.4.7 Focus visible: a visible focus indicator in every component, also without a design. 1.4.1 Use of color: every state has a sign besides its color, such as a line or a shape that the frame draws. |
   | Design entry, design specification | the look of the focus indicator and of the signs of the states. |
   | Theme | 1.4.3 Contrast: 4.5:1 for text. 1.4.11 Non-text contrast: 3:1 for controls, their states, and focus indicators. |

   A design must not remove or hide what the framework holds, such as the focus indicator or the
   sign of a state.
7. **Checks by test.** The tests check what a machine can, in every design and without a design:
   - `test/theme.test.ts`: the contrasts of the color roles in every theme and preset, light and
     dark.
   - `test/spec.test.ts`: no target size in a design specification is below 24 px.
   - The behavior tests: timing, for example of the snackbar and the tooltip.
   - `test/aria.browser.test.ts`: names and descriptions for screen readers, as
     [ACC-names-from-page](ACC-names-from-page.md) decides them. It checks also the tooltips
     inside components. They show on keyboard focus and on pointing in Chromium, Firefox, and
     WebKit, and are not announced ([ARCH-views-render-into-host](ARCH-views-render-into-host.md)).
   - `test/forced-colors.browser.test.ts`: in forced colors, emulated in Chromium and Firefox,
     checked, on, selected, and disabled stay visible and distinct. WebKit is left out: Safari has
     no forced colors mode.
   - `axe-core` and the screen readers, as
     [ACC-checked-by-tools](ACC-checked-by-tools.md) decides them.

   The tests in a browser run on GitHub as
   [OPS-tests-in-two-gate-jobs §2](OPS-tests-in-two-gate-jobs.md) decides.
8. **Checks by hand.** Automatic checks find only part of the problems. A new component is also
   tried with the keyboard only, and with a screen reader (NVDA or VoiceOver). It is tried with
   forced colors, and with text enlarged to 200%.
9. **Keys and focus.** The keys, the order of the focus, and where the focus goes belong to the
   binding and the views. A design must not handle a key or move the focus. Where designs differ
   in the flow of an interaction, a design chooses among the flows of the framework by an option
   ([ARCH-framework-and-designs §8](ARCH-framework-and-designs.md)).
10. **Without a design.** Without a design, every criterion of the behavior, the binding, and the
    frame holds. Contrast (1.4.3, 1.4.11) is then the project's: it sets the colors.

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
- **Criteria of structure in each design** — The earlier decision gave focus, target size, use
  of color, resize, reflow, and text spacing to the renderer of each design and its
  specification. It did not stand once a project could change or derive a design, and every
  component rendered without one. Every design, Facet's and those of projects, would have to hold
  these criteria again, and nothing would hold them without a design.
- **Contrast in the framework too, by colors of its own for the headless rendering.** A project
  without a design brings its own colors; colors of the framework would stand in their way.

## Sources / Prior art

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and its understanding documents.
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/).
- [Forced colors mode, MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors).

## Consequences

- Positive: a project can rely on the components for what lies within them, whichever design and
  theme it takes, a derived or an own design among them; a failing criterion has a layer that
  owns it; most criteria hold once, in the framework.
- Negative / trade-offs: every new component, frame, design entry, and theme carries the cost of
  the checks, and of a trial by hand. A minimum target size in the frame keeps a design from going
  below it, also where its system would.
- Follow-ups: further tests of the bindings in a browser with the keyboard only, in every design
  and without one; a test that a design keeps the focus indicator of the framework.

## Enforcement

The tests that cite this ADR:

- `test/theme.test.ts` checks the contrasts of text and controls in every design, theme, and
  preset, light and dark (clauses 1, 6, 7).
- `test/spec.test.ts` checks that no target size of a design specification is below 24 px (clause 6,
  clause 7).
- `test/forced-colors.browser.test.ts` checks in forced colors that the states stay visible and
  distinct, in every design and without one (clauses 5, 7, 10).
- `test/pickers.browser.test.ts` checks a disabled time picker in forced colors without a design
  (clauses 5, 10).
- `test/architecture.test.ts` checks that no file of a design draws forced colors of its own,
  except for a part no other design draws. It checks that a design takes in every forced-colors
  style of the framework that another design takes in (clause 5).

The other tests named in clause 7 check the rest a machine can. The browser tests run in every
design and without one (clause 10).

**Not mechanically decidable:** that a component meets every criterion of WCAG 2.2 AA; a machine
checks only part of them. The trial by hand of clause 8 and the review of a new component decide the
rest. The review also reads that a design handles no key and moves no focus (clause 9).
