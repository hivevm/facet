# DSGN-designs-share-one-interface: Every design draws the same components and shows each value its own way

- **Status:** 🟡 proposed
- **Date:** 2026-12-29
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `designs/`, `catalog/`, `components/*/*/renderers/`, `components/*/*/spec/design*.json`, `components/shared/<design>/`, and `theme/` until the files of the designs move to `designs/`, adding a design or a component's look
- **Supersedes:** [DSGN-same-tags-every-design](DSGN-same-tags-every-design.md)

## Context

Facet offers one set of components in several designs: Material 3, Compact for dense
interfaces, and Carbon, the design system of IBM. Carbon differs from the other two more than
they differ from each other: square corners, fields with a line at the bottom, focus inside the
element, a dark checked checkbox, a green switch. It was added as the third design to test
whether the layers of [ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) hold
for a design that was not planned with them.

G-1 asks that a tag exists with the same properties and events in every design, and Q-2 that
behavior and binding are one implementation, with no logic in a renderer. A project that changes
its design should not have to change its markup. A tag can be registered once per page.

[DSGN-same-tags-every-design](DSGN-same-tags-every-design.md) let every design register the same
tags, and a project changed its design by installing the package of another.
[ARCH-framework-and-designs](ARCH-framework-and-designs.md) moves the registration into the
framework and turns a design into a plugin that an application installs once. What a design
keeps, and how it shows each value, stays as it was.

## Decision

We will give every design the same components with the same tags, properties, events, and
values, from the framework, and keep per design only the drawing, its specification, its colors,
its icons, and its sizes.

1. **What is per design.** The layers split as follows:

   | Layer | File | Per design |
   |---|---|---|
   | Behavior: state, actions, reactions | `behavior.ts`, `spec/behavior.json` | no |
   | Binding: properties, events, form, keyboard, ARIA, the markup that carries them | `element.ts` | no |
   | Registration of the tag | the entry point of the component in the framework | no |
   | Frame: shape, placement, and arrangement of the parts | `frame.ts` | no |
   | Drawing: styles, purely visual parts, icons, options | the entry of the component in its design, `designs/<design>/<category>/<name>.ts` | yes |
   | Sizes, variants, anatomy, states | `designs/<design>/<category>/<name>.json` ([ARCH-spec-beside-its-code](ARCH-spec-beside-its-code.md)) | yes |
   | Description of the drawing | `designs/<design>/<category>/<name>.md`, where it differs | yes |
   | Colors | `designs/<design>/theme.css` | yes |

   Looks that several components of a design share, its icons, and the design itself live in
   `designs/<design>/` too. A picker, which has no category, uses `pickers` as its category.
   Every component has an `element.ts`.
2. **Same tags.** The framework registers the tags `h5-<name>` with the same class names,
   whichever design an application installs
   ([ARCH-framework-and-designs](ARCH-framework-and-designs.md)). A project changes the design by
   installing another design and leaves the rest of its code as it is. A page shows one design
   only.
3. **Same properties, closest look.** Properties and their values belong to the binding and are
   the same in every design. A design that has no look of its own for a value shows the closest
   one. Defaults may differ. In Carbon:

   | Component | Value | In Carbon |
   |---|---|---|
   | button | `filled`, `tonal`, `outlined`, `text` | primary, secondary, tertiary, ghost |
   | button | `elevated` | like `tonal` (secondary) |
   | button | `size` | one size, medium |
   | chip | `outlined`, `elevated` | outline tag, gray tag |
   | fields and areas | `variant="filled"` | like `outlined`: the field with a line at the bottom |
   | segmented button | | the content switcher |
   | tabs | `variant="secondary"` | like `primary`, the line tabs |
   | snackbar | | the toast, inverse with a bar in the accent color |

4. **Colors per design.** Each design has color roles of its own and its own themes; Compact does
   not follow the themes of Material
   ([DSGN-themes-and-presets](DSGN-themes-and-presets.md)).
5. **Markup by meaning.** Markup belongs to the binding where it carries meaning, as in the text
   field; the designs then place its parts differently, for example the label of the text field
   inside the container in Material 3 and above it in Compact. Where markup is only visual, as in
   the checkbox and the switch, each renderer has its own.
6. **Icons and sizes of windows.** A binding names the icons it needs by their meaning; the
   design gives them from `designs/<design>/icons.ts`. The same holds for a
   breakpoint, such as the width at which the date field opens as a modal dialog.
7. **Catalog.** The catalog shows one design at a time, its frame included. Every page exists once
   per design; the switch in the app bar has a segment per design and opens the counterpart. The
   pages of Carbon start with `carbon-`. A page that a design lacks leads to its category.
8. **Carbon.** Carbon follows clauses 1 to 7 in `designs/carbon/`, with its package `dist/carbon`,
   and has every component, as the other designs.
   - Size: medium. Fields, buttons, menu items, days of the calendar, and segments are 40 px high,
     icon buttons 40 × 40 px.
   - Themes: the theme file pairs the Carbon themes White (light) and Gray 100 (dark), with blue
     as the accent. A theme of the catalog chooses the accent family (blue, purple, cyan, teal,
     magenta) and the pair: White and Gray 100, or Gray 10 and Gray 90.
   - Color roles: named after the Carbon tokens, shortened where there is one of a kind, such as
     `background`, `layer`, `layer-accent`, `field`, `border-subtle`, `border-strong`,
     `text-primary`, `text-on-color`, `interactive`, `focus`, `button-primary`,
     `support-error`, `support-success`, `toggle-off`, `highlight`. Every role is a fixed step of
     the IBM palette, from 10 (light) to 100 (dark), with white as gray 0. States that Carbon gives
     tokens of their own, such as the hover of a field, are mixed from the roles, as in the other
     designs.
   - Looks of its own: a red badge, as the notifications of Carbon; a progress bar of 8 px with
     square ends; a slider with a thin dark track whose handle grows in the accent color with the
     focus; data table rows of 40 px on the layer color, with a header of 48 px; the line tabs.
   - Icons: the shapes of Material for now, as in Compact, in
     `designs/carbon/icons.ts`.
   - Typeface: IBM Plex Sans, then Helvetica Neue and Arial. The package brings the files of
     Plex, as each design brings its typeface, and loads none from another host
     ([OPS-framework-and-design-packages](OPS-framework-and-design-packages.md)).

**Out of scope:** how the designs are packaged and bundled
([OPS-framework-and-design-packages](OPS-framework-and-design-packages.md)); the roles and themes of
each design
([DSGN-themes-and-presets](DSGN-themes-and-presets.md)); the defaults of Compact
([DSGN-compact-for-workspaces](DSGN-compact-for-workspaces.md)).

## Latitude

None.

## Alternatives considered

- **A tag per design**, for example `h5-compact-switch`. Several designs could share a page, but
  changing the design meant changing all markup, and G-1 would not hold. This was the first
  form.
- **Every design registers the tags, and a project chooses it by its package**, as
  [DSGN-same-tags-every-design](DSGN-same-tags-every-design.md) had it. A project without a design
  had no tags, and a changed look of one component needed a subclass of a renderer.
- **A variant `neutral` instead of a closest look.** A value that one design needs would need a
  look in every design; the values stay those of the binding.
- **Carbon's own icons now.** They are under the Apache license and can replace the shapes of
  Material later, without touching a binding.
- **Carbon in one step.** It came in two: first the theme, the shared looks, the catalog, and the
  components that the frame uses or that are fields; then badge, progress, sliders, list, tree,
  data table, tabs, and the theme editor. The state of today is the same.

## Sources / Prior art

- [Material 3](https://m3.material.io), [Carbon Design System](https://carbondesignsystem.com),
  its tokens and the IBM color palette.
- [ARCH-framework-and-designs](ARCH-framework-and-designs.md) for the layers and the plugin.

## Consequences

- Positive: a project changes its design by installing another (G-1, Q-2); a design can be added
  without touching behavior or binding, which Carbon showed.
- Negative / trade-offs: a page cannot mix designs. A value without a look of its own in a design
  looks like another value there.
- Follow-ups: the renderers of Carbon began as copies of Compact's with the roles mapped; where
  both are alike, as in the parts beside the input, the code is the same apart from sizes and
  colors. Whether that is worth a layer shared between designs stays open until the looks have
  settled. Contrast is tested in every design alike
  ([ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md)).

## Enforcement

`test/spec.test.ts` verifies that every design has all components with the same tags and class
names, and that the catalog loads every component of a design. `test/architecture.test.ts`
verifies that icons and breakpoints belong to the designs, and that every design is known to the
test. It verifies that only renderers register tags until the first component moves to the
plugin, and that only the framework registers tags from then on. `test/theme.test.ts` verifies
the contrast of Carbon with every accent and both pairs of themes, light and dark.

**Not mechanically decidable:** that a value without a look of its own shows the closest one, and
that the looks of Carbon match its system; the review compares them with the design system.
