# ADR 021: Compact's defaults for workspace UIs
Status: accepted (2026-12-28). Issue #10; the tones of the surfaces changed with issue #37.

Compact is meant for dense interfaces that are mostly used with a mouse, and its warm neutrals suit a calm, text-heavy workspace.
Four points of such a workspace were missing. They change Compact itself, for every project that uses it.
Typeface, sizes and radii stay as they are.

## Decision
- **Terracotta baseline.** `theme/compact.css` is computed from `#c15f3c` with warm neutrals, the former preset Clay: accent `#bc5b38` in light
  and `#dc744f` in dark, close to `#c6613f` and `#d97757` of the issue. The blue of before, `#2f7de1`, is the preset Blue, beside Slate,
  Forest and Violet. Clay is no preset any more, since it is the baseline. A project that wants the old look chooses Blue.
- **Three surfaces.** `sunken` below the page (a side bar, a code block, a well), `surface` for the page, `container` on it (a panel, a card,
  a dialog, a menu). In light they get lighter, in dark too, in this order, so that panels can stand out from the page by being lighter:

  | Role | Light | Dark |
  |---|---|---|
  | `sunken` | neutral 95 (first 96) | neutral 11 |
  | `surface` | neutral 97 (first 98, was 100) | neutral 15 (was 10) |
  | `container` | neutral 99 (first 100) | neutral 20 |

  Changed with issue #37: in light, `container` was neutral 100, which is white in every palette, so a dialog, a menu and a card looked
  the same in every preset while the page took its tint (ADR 032). At 99 it keeps the tint; the three surfaces moved down one tone each, so
  that they stay two tones apart. Text and muted text have at least the contrast on `container` that they have on `surface`, and muted text
  keeps about 6:1 on the page. `raised`, the light control on a fill, stays neutral 100. Dark is unchanged.

  In dark, the tones are those of the issue's references (`#1f1e1d`, `#262624`, `#30302e`: tones 11, 15 and 20). They are no steps of ten:
  with the page at 20 and containers at 30, muted text would have 4.07:1. So the surfaces, and what has to stand out from all three of them,
  use tones in between, as in Material (ADR 005):
  - `outline-strong` and `track` are neutral 55 in light and dark (were 60 and 50): at least 3:1 on every surface.
  - `fill` is neutral 25 in dark (was 20), so that it differs from `container`.

  The theme page still shows steps of ten and says so. `test/theme.test.ts` checks text, muted text, error, `outline-strong`, `track` and
  accent on each surface, in every preset, neutral and the extreme accents, and that the surfaces are in this order.
- **What sits where.** What lies over the page uses `container`: dialog, menu, snackbar, the panels of the pickers and the option list.
  Fields, buttons, checkboxes, areas, lists, tree and data table stay on `surface`, since they lie on the page; in a dialog they are a little
  darker than it. `sunken` is used by no component: it is for the page around them. The catalog uses it behind its panes.
- **A neutral filled button: `tonal`.** Compact showed `tonal` as `outlined`. Now it is a filled button in `on-surface` with its label in
  `surface`: the main action of a calm workspace. `filled` keeps the accent, for the one action with a meaning of its own, such as Send.
  - No new variant: values are the same in every design (ADR 006), and a variant `neutral` would need a look in Material and Carbon too.
    Carbon already shows `tonal` this way, as its gray secondary button. In Material, `tonal` is the filled button of less emphasis.
  - `filled` stays the accent, so that no button of a page changes its color.
- **A status pill: not in this decision.** A short status label with a dot of color is neither a badge, which counts on an icon, nor a chip,
  which is a control with focus and a role. It becomes a component of its own, with roles for success and warning that Compact and Material
  do not have yet. It is a separate issue (#15), with its own ADR.

## Consequences
- Every page with the compact package looks different without changing anything: terracotta instead of blue, and in dark mode lighter surfaces.
  A project that wants the blue back uses the preset Blue. The tones of the surfaces and lines are the same in every theme.
- Pages that use `--h5-compact-surface` for their own panels can use `--h5-compact-container` for them now, and `--h5-compact-sunken` for side bars.
- The compact theme editor knows the three surfaces (`scheme.roles`).
- A theme saved in the browser under the name Blue is no longer read, since that name belongs to a preset now, as for every preset. Clay is free.
