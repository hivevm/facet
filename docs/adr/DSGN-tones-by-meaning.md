# DSGN-tones-by-meaning: A tone names a meaning, never a color, on tags and on actions

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/controls/tag/`, the `tone` of `components/controls/button/` and `components/controls/icon-button/`, `data-tone` of `components/widgets/menu/`, the roles for success, warning, and error in `designs/*/theme.css` and `catalog/themes/`

## Context

A workspace often shows the state of an item as a short, fully rounded label with a dot of color:
running, stopped, failed, waiting (issue #15, split from issue #10). Facet had nothing for it.
`h5-badge` marks another component, and `h5-chip` is a control with focus and a role. The designs
also lacked the colors. Material and Compact had an accent and an error only. Carbon had
`support-success`.

Some actions remove what cannot be had back, such as Remove, End, and Stop. They are shown in a
danger color beside actions that do not destroy (issue #43). The buttons had variants, but no
tone.

Three forces bind the colors:

- A color must never carry meaning alone (WCAG 1.4.1).
- Every pair of colors must keep its contrast in every theme, light and dark (Q-1).
- A tone must mean the same in every design (G-1).

## Decision

We will name tones by their meaning, add a dot of the tone's role to a tag, and let the `error`
tone color what the variant of an action colors.

1. **`h5-tag`, a general label.** `h5-tag` is a rounded label, not only for a state. Without a
   tone it is a plain label, such as a category or "Draft". It lies in `controls`, beside the
   badge, and only shows
   ([CMP-categories-by-purpose §1](CMP-categories-by-purpose.md)).
2. **Tones of a tag.** `tone` must be `neutral`, `accent`, `success`, `warning`, or `error`,
   never a color.
   - A tone adds a dot.
   - An unknown tone is none, as an unknown value of a native attribute.
   - The container and the text must be the same in every tone. Only the dot changes. So a row of
     tags stays calm, and the text keeps its contrast.
3. **Active.** `active` is for a state that is going on.
   - The dot has a ring that grows and fades.
   - Under `prefers-reduced-motion` the ring stays, so the state is still shown.
   - Only a dot can be active.
4. **Not a control.** A tag must have no focus, no role, and no events. It must not be part of
   the form.
   - A screen reader reads the text. The dot is hidden from it.
   - The text says the state. The color only supports it.
   - Where the text alone does not say it, a screen reader reads `label` instead of the text.
5. **Success and warning in every theme.** They must be roles of the theme, not mixed in a
   component. So themes and the theme editor can show and check them:

   | Design | Roles | Source |
   |---|---|---|
   | Material | `success`, `on-success`, `success-container`, `on-success-container`, the same for `warning` | custom colors of Material 3: own palettes, tones as those of error |
   | Compact | `success`, `warning`, tones 40 and 70 as `error` | own palettes, as in Material |
   | Carbon | `support-warning` beside `support-success` | the yellow family of the IBM palette |

6. **Fixed hues.** Success is hue 145 with chroma 48. Warning is hue 75 with chroma 60. Both are
   `STATUS` in `catalog/themes/common.ts`.
   - They must be the same in every theme, as the red of an error. So they are never taken for
     each other.
   - They must not be harmonized with the source color.
7. **Carbon's warning on light themes.** Carbon takes yellow 30 for `support-warning` in the dark
   themes, and yellow 50 in the light ones. Yellow 30 has a contrast of 1.68 only on white.
   Yellow 50 has 3.33.
8. **Colors of the tag.**

   | Design | Container, text | Dots: neutral, accent, success, warning, error |
   |---|---|---|
   | Material | `surface-container-highest`, `on-surface` | `outline`, `primary`, `success`, `warning`, `error` |
   | Compact | `fill`, `on-surface` | `on-surface-muted`, `accent`, `success`, `warning`, `error` |
   | Carbon | `layer` with `border-subtle` (the outline tag), `text-primary` | `border-strong`, `interactive`, `support-success`, `support-warning`, `support-error` |

9. **The tone of an action.** Three attributes mark an action that destroys or cannot be undone:
   - `tone="error"` on `h5-button`;
   - `tone="error"` on `h5-icon-button`;
   - `data-tone="error"` on an `<option>` of `h5-menu`.

   A tone is a meaning, never a color, as on the tag. Any other value is none. Other tones may
   join later.
10. **The tone colors what the variant colors.**
    - On a filled and a tonal button, the tone colors the container, with the on-color of the
      error on it.
    - On the other variants, it colors the label, and the outline of an outlined one.
    - On an icon button, it colors the icon, and the container where the variant has one.
    - On a menu item, it colors the label and the icon.

    Hover, pressed, and focus follow the variant. A disabled button with a tone looks as any
    disabled button in Material and Carbon. Compact keeps its colors at the opacity of the whole
    component.
11. **A toggle takes no tone.** On or off is a state, not an action that destroys.
12. **The error tone by design.** The specifications of button and icon button must hold the
    colors under `tones`. The specification of the menu holds them with its item:

    | Design | filled, tonal | outlined, text, icon | menu item |
    |---|---|---|---|
    | Material | `error` with `on-error`; tonal in `error-container` with `on-error-container` | `error`, the outline too | `error` |
    | Compact | `error-strong` with `on-error` | `error`, the outline too | `error` |
    | Carbon | `button-danger-primary` with `text-on-color`, as the danger buttons of Carbon | `text-error`, the outline too | `text-error`; with the keyboard on it `button-danger-primary` with `text-on-color` |

    An `elevated` button takes the label in the error in Material. In Compact and Carbon it takes
    the look of the variant it shows otherwise: `outlined` in Compact, `tonal` in Carbon.
13. **Roles for the error tone.** The theme pages and the theme editor must show these roles:
    - Compact has `error-strong` (error 40 in light and dark) and `on-error` (error 100), as
      `accent-strong` and `on-accent`. `error` is tone 70 in dark, too light for a container with
      white text.
    - Carbon has `button-danger-primary`, red 60 in every theme, as in Carbon. `support-error` is
      red 50 in Gray 100, which has 3.35:1 only with white. Red 60 has 5.0:1.

**Out of scope:**

- a button that toggles, and the filled icon button, which
  [CMP-buttons-and-icon-buttons](CMP-buttons-and-icon-buttons.md) decides;
- other components that take the roles of success and warning later, such as a snackbar or a
  field that reports success.

## Latitude

None.

## Alternatives considered

- **A status pill in Compact only**, as issue #10 first asked. A label with a state is useful in
  every design, and the colors of states belong in every theme.
- **A badge or a chip for a state.** A badge counts on another component. A chip is a control
  with focus and a role.
- **Colors as values of `tone`**, such as `red`. A color says nothing to a screen reader or a
  theme. A meaning keeps its color the theme's.
- **Success and warning mixed in the component.** Themes and the theme editor could neither show
  nor check them.
- **Hues harmonized with the source color.** That moved the amber of a warning to hue 44, close
  to the red of an error.
- **Carbon's gray tag (`layer-accent`) for the container.** On gray 20, green 50 and yellow 50
  have a contrast of 2.5 only. The outline tag on the layer keeps 3:1.
- **`support-error` for Carbon's danger buttons.** Red 50 has 3.35:1 only with white in Gray 100.
- **The tag in `others`, as the badge.** Under the earlier categories, the tag was neither an
  action nor a value, and one component did not make a category. That category cut did not
  stand. [CMP-categories-by-purpose](CMP-categories-by-purpose.md) put tag and badge among the
  controls. The tag stayed what clause 1 says.

## Sources / Prior art

- [Material 3 custom colors](https://m3.material.io/styles/color/advanced/define-new-colors),
  [Carbon tags](https://carbondesignsystem.com/components/tag/usage/),
  [Carbon buttons, danger](https://carbondesignsystem.com/components/button/usage/).
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/), success criteria 1.4.1, 1.4.3, and 1.4.11.
- Issues #10, #15, and #43.

## Consequences

- Positive: a state reads the same in every design. An action that destroys stands apart from
  the others in a row and in a menu, in every design.
- Negative / trade-offs: the theme editor has eight palettes in Material and five in Compact and
  Carbon. The theme pages show more roles:
  - success and warning in every design;
  - `error-strong` and `on-error` in Compact;
  - `button-danger-primary` in Carbon.
- Follow-ups:
  - other tones for actions;
  - other components that report success or a warning;
  - a browser test of the tag's own. So far the tag is checked in happy-dom. It appears in a
    browser only inside the entry list and the pages that axe-core checks.

## Enforcement

- `test/theme.test.ts`:
  - "tag: text and dot of every tone have enough contrast …" checks clauses 2 and 8. The text
    has 4.5:1 and the dot 3:1 on the container, for every tone.
  - "buttons and menus: an action that destroys … keep their contrast …" checks clauses 10, 12,
    and 13. It checks every pair of colors of the error tone in buttons and menus. It does so in
    every design, theme, and preset.
- `test/indicators.test.ts` checks clauses 2 and 3: "tag: a dot for a known tone only, a pulse
  for an active dot only".
- `test/buttons.browser.test.ts` runs in Chromium, Firefox, and WebKit:
  - "the tone, the toggle and the filled icon button take the roles of the theme …" checks
    clauses 10 and 12;
  - "an item of a menu with data-tone="error" has its label and icon in the error role …" checks
    clauses 9 and 10.

**Not mechanically decidable:** that a tone is used for its meaning, an action that destroys or a
state of an item. The review must read where an application or a component sets it.
