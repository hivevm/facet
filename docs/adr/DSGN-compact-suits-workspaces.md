# DSGN-compact-suits-workspaces: Compact is tuned for calm, text-heavy workspaces

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `designs/compact/`, `catalog/themes/compact.ts`, the colors and surfaces of Compact
- **Supersedes:** [DSGN-compact-for-workspaces](DSGN-compact-for-workspaces.md)

## Context

This ADR restates DSGN-compact-for-workspaces with the paths the designs have had since they
moved to `designs/`. The decision is the same.

Compact is the design for dense interfaces that are used mostly with a mouse, and its warm
neutrals suit a calm, text-heavy workspace (issue #10). Four points of such a workspace were
missing: a warm baseline, surfaces that let panels stand out from the page, a neutral main
button, and a status label. The changes apply to Compact itself, for every project that uses it.
Its tones must keep the contrasts of Q-1 in every preset
([DSGN-themes-from-palettes §5](DSGN-themes-from-palettes.md)), and its properties stay those of
every design ([DSGN-same-tags-every-design §3](DSGN-same-tags-every-design.md)).

## Decision

We will give Compact a terracotta baseline, three surfaces that rise toward the user, and a
neutral filled button for the main action.

1. **Terracotta baseline.** `designs/compact/theme.css` is computed from `#c15f3c` with warm
   neutrals, the former preset Clay: the accent is `#bc5b38` in light and `#dc744f` in dark. The
   blue of before, `#2f7de1`, is the preset Blue, beside Slate, Forest, and Violet. Clay is no
   preset, since it is the baseline.
2. **Three surfaces.** `sunken` lies below the page: a side bar, a code block, a well. `surface`
   is the page. `container` lies on it: a panel, a card, a dialog, a menu. They get lighter in
   this order, in light and in dark, so that panels stand out from the page by being lighter:

   | Role | Light | Dark |
   |---|---|---|
   | `sunken` | neutral 95 | neutral 11 |
   | `surface` | neutral 97 | neutral 15 |
   | `container` | neutral 99 | neutral 20 |

   In light, `container` is neutral 99 and not 100, which is white in every palette. So a dialog,
   a menu, and a card take the tint of the preset as the page does (issue #37). The surfaces stay
   two tones apart. Text and muted text have at least the contrast on `container`
   that they have on `surface`, and muted text keeps about 6:1 on the page. `raised`, the light
   control on a fill, stays neutral 100.
3. **Tones in between.** The dark surfaces follow the references of issue #10 (`#1f1e1d`,
   `#262624`, `#30302e`: tones 11, 15, and 20); with steps of ten, muted text would have 4.07:1
   only. So the surfaces, and what must stand out from all three, use tones in between:
   - `outline-strong` and `track` are neutral 55 in light and dark, at least 3:1 on every
     surface;
   - `fill` is neutral 25 in dark, so that it differs from `container`.

   The theme page still shows steps of ten and says so.
4. **What sits where.** What lies over the page uses `container`: dialog, menu, snackbar, the
   panels of the pickers, and the option list. Fields, buttons, checkboxes, areas, lists, tree,
   and data table stay on `surface`, since they lie on the page. In a dialog they are a little
   darker than it. No component uses `sunken`: it is for the page around them, and the catalog
   uses it behind its panes.
5. **`tonal` is the neutral filled button.** A `tonal` button is filled in `on-surface` with its
   label in `surface`: the main action of a calm workspace. `filled` keeps the accent, for the one
   action with a meaning of its own, such as Send. So no button of a page changes its color.
6. **The rest stays.** Typeface, sizes, and radii of Compact are not changed by this decision.

**Out of scope:** a status label with a dot of color, which became a component of its own
([DSGN-tones-by-meaning §1](DSGN-tones-by-meaning.md)).

## Latitude

None.

## Alternatives considered

- **`tonal` shown as `outlined`**, the first look of Compact for a value it had no look for.
  A workspace lacked a neutral filled button.
- **A new variant `neutral`.** Values are the same in every design, so it would need a look in
  Material and Carbon too. Carbon already shows `tonal` as its gray secondary button, and in
  Material `tonal` is the filled button of less emphasis.
- **`filled` turned neutral.** Every page would change the color of its main buttons.
- **The blue baseline kept.** It stays available as the preset Blue.
- **Surfaces at neutral 96, 98, 100 in light**, the first form. A container in white looked the
  same in every preset while the page took its tint (issue #37).
- **Surfaces in steps of ten in dark** (page 20, containers 30). Muted text would have 4.07:1.
- **A status pill in this decision.** It is neither a badge nor a chip and needs roles for success
  and warning; it was split into issue #15.

## Sources / Prior art

- Issues #10 and #37, with their references for the dark surfaces.
- [Material 3 color roles](https://m3.material.io/styles/color/roles), which prescribes tones in
  between such as neutral 98.

## Consequences

- Positive: a page with Compact reads as a calm workspace; panels stand out from the page in both
  modes; the tones of the surfaces and lines are the same in every theme.
- Negative / trade-offs: every page with Compact changed its look without changing anything:
  terracotta instead of blue, and lighter surfaces in dark. A project that wants the blue back
  takes the preset Blue. A theme saved in the browser under the name Blue is no longer read, since
  the name belongs to a preset, as for every preset.
- Follow-ups: pages that use `--h5-compact-surface` for their own panels can use
  `--h5-compact-container` for them, and `--h5-compact-sunken` for side bars. The theme editor of
  Compact knows the three surfaces through its scheme.

## Enforcement

`test/theme.test.ts` verifies four things:
- text, muted text, error, `outline-strong`, `track`, and accent have enough contrast on each
  surface, in every preset and tint;
- the tones of `sunken`, `surface`, and `container` rise in this order, in light and in dark;
- every other color is a tone the palettes show;
- the container follows the tint of every preset in light.

**Not mechanically decidable:** which component sits on which surface, and that `tonal` reads as
the neutral main action. The review reads the styles of Compact under `designs/compact/` against
clauses 4 and 5.
