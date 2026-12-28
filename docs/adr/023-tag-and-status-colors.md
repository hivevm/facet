# ADR 023: Tag, and colors for success and warning
Status: accepted (2026-12-28)

A workspace often shows the state of an item (running, stopped, failed, waiting) as a short label with a dot of color, fully rounded
(issue #15, split from #10 in ADR 021). facet had nothing for it: `h5-badge` marks another component, `h5-chip` is a control with focus
and a role. The designs also lacked colors for it: Material and compact had an accent and an error only, Carbon had `support-success`.

## Decisions
- **`h5-tag`, in `others`.** A general rounded label, not only a status: without a tone it is a plain label, for example a category or
  "Draft". It belongs to `others`, as the badge: it is neither an action nor a value (ADR 015), and one component does not make a category.
- **Tones by meaning.** `tone` is `neutral`, `accent`, `success`, `warning` or `error`, never a color. A tone adds a dot, an unknown tone
  is none, as an unknown value of a native attribute. The container and the text are the same in every tone, only the dot changes, so
  a row of tags stays calm and the text keeps its contrast.
- **Active.** `active` is for a state that is going on. The dot has a ring that grows and fades; under `prefers-reduced-motion` the ring
  stays, so the state is still shown. Only a dot can be active.
- **Not a control.** No focus, no role, no events, not part of the form. A screen reader reads the text, the dot is hidden from it. The text
  says the state, the color only supports it (WCAG 1.4.1). Where the text alone does not say it, `label` is read instead of the text.
- **New roles in every theme.** Success and warning are roles of the theme, not mixed in the component, so that themes and the theme editor
  can show and check them:

  | Design | Roles | Source |
  |---|---|---|
  | Material | `success`, `on-success`, `success-container`, `on-success-container`, the same for `warning` | custom colors of Material 3: own palettes, tones as those of error |
  | Compact | `success`, `warning`, tones 40 and 70 as `error` | own palettes, the same as Material |
  | Carbon | `support-warning` | the yellow family of the IBM palette |

- **Fixed hues.** Success is hue 145, chroma 48, warning hue 75, chroma 60 (`STATUS` in `catalog/themes/common.ts`), the same in every theme,
  as the red of an error, so that they are never taken for each other. They are not harmonized with the source color: that moved the amber
  of a warning to hue 44, close to the red of an error.
- **Carbon on light themes.** Carbon takes yellow 30 for `support-warning` in all themes. On white that has a contrast of 1.68 only, so
  the light themes take yellow 50 (3.33 on white); the dark ones keep yellow 30.
- **Colors of the tag by design.**

  | Design | Container, text | Dots: neutral, accent, success, warning, error |
  |---|---|---|
  | Material | `surface-container-highest`, `on-surface` | `outline`, `primary`, `success`, `warning`, `error` |
  | Compact | `fill`, `on-surface` | `on-surface-muted`, `accent`, `success`, `warning`, `error` |
  | Carbon | `layer` with `border-subtle`, the outline tag; `text-primary` | `border-strong`, `interactive`, `support-success`, `support-warning`, `support-error` |

  Carbon takes the layer and not `layer-accent` of the gray tag: on gray 20, green 50 and yellow 50 have a contrast of 2.5 only.
- **Checked.** `test/theme.test.ts` checks text (4.5:1) and dot (3:1) of every tone on its container in every theme, light and dark: every
  preset, style and contrast level in Material, every preset and tint in compact, every accent and pair of themes in Carbon.

## Consequences
- The theme editor has eight palettes in Material, five in compact and five in Carbon. The theme pages show the new roles.
- Other components can take the new roles, for example a snackbar or a field that reports success. None does yet.
- The tag was only checked in happy-dom, not in a browser.
