# DSGN-tones-by-meaning: A tone names a meaning, never a color, on tags and on actions

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/others/tag/`, the `tone` of `components/actions/button/` and `components/actions/icon-button/`, `data-tone` of `components/others/menu/`, the roles for success, warning, and error in `theme/` and `catalog/themes/`

## Context

A workspace often shows the state of an item (running, stopped, failed, waiting) as a short,
fully rounded label with a dot of color (issue #15, split from issue #10). Facet had nothing for
it: `h5-badge` marks another component, and `h5-chip` is a control with focus and a role. The
designs also lacked the colors: Material and Compact had an accent and an error only, Carbon had
`support-success`.

Actions that remove what cannot be had back, such as Remove, End, and Stop, are shown in a danger
color beside actions that do not destroy (issue #43). The buttons had variants, but no tone.

A color must never carry meaning alone (WCAG 1.4.1), and every pair of colors must keep its
contrast in every theme, light and dark (Q-1). A tone must mean the same in every design (G-1).

## Decision

We will name tones by their meaning, add a dot of the tone's role to a tag, and let the `error`
tone color what the variant of an action colors.

1. **`h5-tag`, in `others`.** A general rounded label, not only for a state: without a tone it is
   a plain label, such as a category or "Draft". It belongs to `others`, as the badge: it is
   neither an action nor a value
   ([CMP-component-categories](CMP-component-categories.md)), and one component does not make a
   category.
2. **Tones of a tag.** `tone` is `neutral`, `accent`, `success`, `warning`, or `error`, never a
   color. A tone adds a dot; an unknown tone is none, as an unknown value of a native attribute.
   The container and the text are the same in every tone, only the dot changes, so a row of tags
   stays calm and the text keeps its contrast.
3. **Active.** `active` is for a state that is going on. The dot has a ring that grows and fades;
   under `prefers-reduced-motion` the ring stays, so the state is still shown. Only a dot can be
   active.
4. **Not a control.** A tag has no focus, no role, no events, and is not part of the form. A
   screen reader reads the text, and the dot is hidden from it. The text says the state, the color
   only supports it. Where the text alone does not say it, `label` is read instead of the text.
5. **Success and warning in every theme.** They are roles of the theme, not mixed in a component,
   so that themes and the theme editor can show and check them:

   | Design | Roles | Source |
   |---|---|---|
   | Material | `success`, `on-success`, `success-container`, `on-success-container`, the same for `warning` | custom colors of Material 3: own palettes, tones as those of error |
   | Compact | `success`, `warning`, tones 40 and 70 as `error` | own palettes, as in Material |
   | Carbon | `support-warning` beside `support-success` | the yellow family of the IBM palette |

6. **Fixed hues.** Success is hue 145 with chroma 48, warning hue 75 with chroma 60 (`STATUS` in
   `catalog/themes/common.ts`), the same in every theme, as the red of an error, so that they are
   never taken for each other. They are not harmonized with the source color.
7. **Carbon's warning on light themes.** Carbon takes yellow 30 for `support-warning` in the dark
   themes and yellow 50 in the light ones: yellow 30 has a contrast of 1.68 only on white, yellow
   50 has 3.33.
8. **Colors of the tag.**

   | Design | Container, text | Dots: neutral, accent, success, warning, error |
   |---|---|---|
   | Material | `surface-container-highest`, `on-surface` | `outline`, `primary`, `success`, `warning`, `error` |
   | Compact | `fill`, `on-surface` | `on-surface-muted`, `accent`, `success`, `warning`, `error` |
   | Carbon | `layer` with `border-subtle` (the outline tag), `text-primary` | `border-strong`, `interactive`, `support-success`, `support-warning`, `support-error` |

9. **The tone of an action.** `tone="error"` on `h5-button` and `h5-icon-button`, and
   `data-tone="error"` on an `<option>` of `h5-menu`, mark an action that destroys or cannot be
   undone. A tone is a meaning, never a color, as on the tag; any other value is none. Other
   tones can join later.
10. **The tone colors what the variant colors.** The container of a filled and a tonal button,
    with the on-color of the error on it; the label of the other variants, and the outline of an
    outlined one; the icon of an icon button, and its container where the variant has one; the
    label and icon of a menu item. Hover, pressed, and focus follow the variant. Disabled, a
    button with a tone looks as any disabled button in Material and Carbon; Compact keeps its
    colors at the opacity of the whole component.
11. **A toggle takes no tone.** On or off is a state, not an action that destroys.
12. **The error tone by design.** The specifications of button and icon button hold the colors
    under `tones`, that of the menu with its item:

    | Design | filled, tonal | outlined, text, icon | menu item |
    |---|---|---|---|
    | Material | `error` with `on-error`; tonal in `error-container` with `on-error-container` | `error`, the outline too | `error` |
    | Compact | `error-strong` with `on-error` | `error`, the outline too | `error` |
    | Carbon | `button-danger-primary` with `text-on-color`, as the danger buttons of Carbon | `text-error`, the outline too | `text-error`; with the keyboard on it `button-danger-primary` with `text-on-color` |

    An `elevated` button takes the label in the error in Material, and the look of the variant it
    shows otherwise in Compact (`outlined`) and Carbon (`tonal`).
13. **Roles for the error tone.** Compact has `error-strong` (error 40 in light and dark) and
    `on-error` (error 100), as `accent-strong` and `on-accent`: `error` is tone 70 in dark, too
    light for a container with white text. Carbon has `button-danger-primary`, red 60 in every
    theme, as in Carbon: `support-error` is red 50 in Gray 100, which has 3.35:1 only with white;
    red 60 has 5.0:1. The theme pages and the theme editor show them.

**Out of scope:** a button that toggles and the filled icon button
([CMP-buttons-and-toggles](CMP-buttons-and-toggles.md)); other components that could take the
roles of success and warning, such as a snackbar or a field that reports success.

## Latitude

None.

## Alternatives considered

- **A status pill in Compact only**, as issue #10 first asked. A label with a state is useful in
  every design, and the colors of states belong in every theme.
- **A badge or a chip for a state.** A badge counts on another component; a chip is a control
  with focus and a role.
- **Colors as values of `tone`**, such as `red`. A color says nothing to a screen reader or a
  theme; a meaning keeps its color the theme's.
- **Success and warning mixed in the component.** Themes and the theme editor could neither show
  nor check them.
- **Hues harmonized with the source color.** That moved the amber of a warning to hue 44, close
  to the red of an error.
- **Carbon's gray tag (`layer-accent`) for the container.** On gray 20, green 50 and yellow 50
  have a contrast of 2.5 only; the outline tag on the layer keeps 3:1.
- **`support-error` for Carbon's danger buttons.** Red 50 has 3.35:1 only with white in Gray 100.

## Sources / Prior art

- [Material 3 custom colors](https://m3.material.io/styles/color/advanced/define-new-colors),
  [Carbon tags](https://carbondesignsystem.com/components/tag/usage/),
  [Carbon buttons, danger](https://carbondesignsystem.com/components/button/usage/).
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), success criteria 1.4.1, 1.4.3, and 1.4.11.
- Issues #10, #15, and #43.

## Consequences

- Positive: a state reads the same in every design; an action that destroys stands apart from
  the others in a row and in a menu, in every design.
- Negative / trade-offs: the theme editor has eight palettes in Material and five in Compact and
  Carbon, and the theme pages show more roles: success and warning in every design,
  `error-strong` and `on-error` in Compact, `button-danger-primary` in Carbon.
- Follow-ups: other tones for actions; other components that report success or a warning; a
  browser test of the tag's own, which so far is checked in happy-dom and only appears in a
  browser inside the entry list and the pages that axe-core checks.

## Enforcement

`test/theme.test.ts` verifies the contrast of text (4.5:1) and dot (3:1) of every tone of a tag
on its container ("tag: text and dot of every tone have enough contrast in every theme, light and
dark"), and every pair of colors of the error tone in buttons and menus in every design, theme,
and preset, light and dark. `test/indicators.test.ts` ("tag: a dot for a known tone only, a pulse
for an active dot only") verifies clauses 2 and 3. `test/buttons.browser.test.ts` verifies in
Chromium, Firefox, and WebKit that the tone takes the roles of the theme, and that a menu item
with `data-tone="error"` takes the error role while another tone is none.

**Not mechanically decidable:** that a tone is used for its meaning, an action that destroys or a
state of an item; the review reads where an application or a component sets it.
