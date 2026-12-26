# ADR 018: Carbon as the third design
Status: accepted (2026-12-26)

A third design makes it easier to compare: whether the layers of ADR 001 and ADR 006 hold for a design that was not planned with them,
and how much of a component is really the same in every design. The third one is [Carbon](https://carbondesignsystem.com), the design system
of IBM. It differs from Material 3 and from compact more than those two differ from each other: square corners, fields with a line at the bottom,
focus inside the element, a dark checked checkbox, a green switch.

## Decisions
- **Same tags, own package.** Like every design (ADR 006): `renderers/carbon.ts`, `spec/design.carbon.json`, `shared/carbon/` for the looks it
  shares, `theme/carbon.css` for its colors, and a package `dist/carbon`. Properties and their values are those of the binding.
- **Size medium.** Carbon has several sizes for fields and buttons. The design takes medium: fields, buttons, menu items, days of the calendar
  and segments are 40 px high, icon buttons 40 × 40 px.
- **Themes White and Gray 100.** The theme file pairs the Carbon themes White (light mode) and Gray 100 (dark mode), with blue as the accent.
  A theme of the catalog chooses the accent family (blue, purple, cyan, teal, magenta) and the pair: White and Gray 100, or Gray 10 and Gray 90.
- **Color roles of Carbon.** 26 roles named after the Carbon tokens, shortened where there is only one of a kind: `background`, `layer`,
  `layer-accent`, `field`, `border-subtle`, `border-strong`, `text-primary` … `text-on-color`, `interactive`, `focus`, `button-primary`,
  `support-error`, `support-success`, `toggle-off`, `highlight` and others. Every role is a fixed step of the IBM color palette, as in Carbon:
  steps 10 (light) to 100 (dark), and white as gray 0. States that Carbon gives own tokens, such as the hover of a field, are mixed from
  the roles, like in the other designs.
- **What each value becomes.** Values that Carbon does not have show the closest look:

  | Component | Value | In Carbon |
  |---|---|---|
  | button | `filled`, `tonal`, `outlined`, `text` | primary, secondary, tertiary, ghost |
  | button | `elevated` | like `tonal` (secondary) |
  | button | `size` | one size, medium |
  | chip | `outlined`, `elevated` | outline tag, gray tag |
  | fields and areas | `variant="filled"` | like `outlined`: Carbon has one look, the field with a line at the bottom |
  | segmented button | | the content switcher |
  | snackbar | | the toast, inverse with a bar in the accent color |

- **Two steps.** Step 1 (this ADR): the theme, the shared looks, the catalog with three designs, and every component that the frame of the
  catalog uses or that is a field: button, icon button, segmented button, checkbox, switch, select, chip, tooltip, snackbar, menu, dialog,
  the eight fields, the five areas and the five pickers. Step 2: badge, progress, slider, range slider, list, tree, data table, tabs and
  theme editor. Until then, the package `dist/carbon` lacks them, and `CARBON_PENDING` in `test/spec.test.ts` names them. In the catalog, their
  pages lead to the page of their category in Carbon.
- **Icons.** For now the shapes of Material, as in compact, in `shared/carbon/icons.ts`. The icons of Carbon are under the Apache license
  and can replace them later without touching a binding.
- **Typeface.** IBM Plex Sans where it is installed, otherwise Helvetica Neue and Arial. The design loads no fonts, like the others.

## Consequences
- The catalog has three designs: the switch in the app bar has three segments, the pages of Carbon start with `carbon-`, and the theme page
  of Carbon has its own settings. A page that a design does not have leads to its category.
- The renderers of Carbon began as copies of those of compact with the roles mapped, then got the looks of Carbon. Where both are alike,
  as in the parts beside the input (ADR 016), the code is the same apart from sizes and colors. Whether that is worth a shared layer between
  designs is open: a third design shows it, but only once the looks have settled.
- Contrast is tested like in the other designs: text 4.5 : 1, controls and lines 3 : 1, with every accent and both pairs, in light and dark.
