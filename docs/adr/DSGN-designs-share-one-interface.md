# DSGN-designs-share-one-interface: Every design draws the same components and shows each value its own way

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `designs/`, `catalog/`, adding a design or a component's look

## Context

Facet offers one set of components in three designs. Material 3 is the first. Compact is for
dense interfaces. Carbon is the design system of IBM. Carbon differs from the other two more than
they differ from each other: square corners, fields with a line at the bottom, focus inside the
element, a dark checked checkbox, a green switch. It came as the third design, to test whether
the layers hold for a design that was not planned with them.

G-1 asks that a component registers its tag `h5-<name>` with the same properties and events,
whichever design an application installs. Q-2 asks that behavior, binding, properties, events,
and keys are one implementation in the framework, and that a design holds no logic. A project
that changes its design must not have to change its markup. A tag can be registered once per
page.

[ARCH-framework-and-designs](ARCH-framework-and-designs.md) makes the framework register every
tag and turns a design into a plugin that an application installs once. This ADR decides what
stays the same for an application in every design, what a design keeps, and how it shows each
value. Besides the pages of each design, the catalog has a headless page per component, which
installs no design ([ARCH-framework-and-designs §5](ARCH-framework-and-designs.md)).

## Decision

We will give every design the same components with the same tags, properties, events, and
values, from the framework. Each design keeps only the drawing, its specification, its colors,
its icons, and its sizes.

1. **What is per design.** The layers split as follows:

   | Layer | File | Per design |
   |---|---|---|
   | Behavior: state, actions, reactions | `behavior.ts`, `spec/behavior.json` | no |
   | Binding: properties, events, form, keyboard, ARIA, the markup that carries them | `element.ts` | no |
   | Registration of the tag | `tag.ts`, the entry point of the component in the framework | no |
   | Frame: shape, placement, and arrangement of the parts | `frame.ts` | no |
   | Drawing: styles, purely visual parts, icons, options | the entry of the component in its design, `designs/<design>/<category>/<name>.ts` | yes |
   | Sizes, variants, anatomy, states | `designs/<design>/<category>/<name>.json` ([ARCH-spec-beside-its-code](ARCH-spec-beside-its-code.md)) | yes |
   | Description of the drawing | `designs/<design>/<category>/<name>.md`, where it differs | yes |
   | Colors | `designs/<design>/theme.css` | yes |

   - The looks that several components of a design share must live in `designs/<design>/`. So
     must its icons and the design itself.
   - A picker has no category. Its entry must use `pickers` as its category.
   - Every component must have an `element.ts`.
2. **Same tags.** The framework registers the tags `h5-<name>` with the same class names, whichever
   design an application installs
   ([ARCH-framework-and-designs](ARCH-framework-and-designs.md)).
   - A project changes the design by installing another design. The rest of its code stays as it
     is.
   - A page shows one design only.
3. **Same properties, closest look.** Properties and their values belong to the binding. They
   must be the same in every design.
   - A design that has no look of its own for a value must show the closest one.
   - The defaults of a design may differ.

   In Carbon:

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

4. **Colors per design.** Each design must have color roles of its own and its own themes.
   Compact does not follow the themes of Material
   ([DSGN-themes-from-palettes](DSGN-themes-from-palettes.md)).
5. **Markup by meaning.** Markup that carries meaning, as in the text field, must belong to the
   binding.
   - The designs may place its parts differently. In Material 3 the label of the text field sits
     inside the container. In Compact it sits above it.
   - Where markup is only visual, as in the checkbox and the switch, the binding must render the
     parts of every design. Each design entry must hide those it does not draw.
6. **Icons and sizes of windows.** A binding must name the icons it needs by their meaning. The
   design must give them from `designs/<design>/icons.ts`. The same holds for a breakpoint, such
   as the width at which the date field opens as a modal dialog.
7. **Catalog.** The catalog shows one design at a time, its frame included.
   - Every page must exist once per design.
   - The switch in the app bar must have a segment per design and open the counterpart.
   - The pages of Carbon start with `carbon-`.
   - A page that a design lacks must lead to its category.
8. **Carbon.** Carbon must follow clauses 1 to 7 in `designs/carbon/`, with its package
   `dist/carbon`. It must have every component, as the other designs.
   - Size: medium. Fields, buttons, menu items, days of the calendar, and segments are 40 px high.
     Icon buttons are 40 × 40 px.
   - Themes: the theme file pairs the Carbon themes White (light) and Gray 100 (dark), with blue
     as the accent. A theme of the catalog chooses the accent family: blue, purple, cyan, teal, or
     magenta. It also chooses the pair: White and Gray 100, or Gray 10 and Gray 90.
   - Color roles: they are named after the Carbon tokens, shortened where there is one of a kind.
     Examples are `background`, `layer`, `layer-accent`, `field`, `border-subtle`,
     `border-strong`, `text-primary`, `text-on-color`, `interactive`, `focus`,
     `button-primary`, `support-error`, `support-success`, `toggle-off`, and `highlight`.
     - Every role is a fixed step of the IBM palette, from 10 (light) to 100 (dark). White is
       gray 0.
     - Carbon gives some states tokens of their own, such as the hover of a field. Carbon's
       design must mix them from the roles, as the other designs do.
   - Looks of its own:
     - a red badge, as the notifications of Carbon;
     - a progress bar of 8 px with square ends;
     - a slider with a thin dark track, whose handle grows in the accent color with the focus;
     - data table rows of 40 px on the layer color, with a header of 48 px;
     - the line tabs.
   - Icons: the shapes of Material for now, as in Compact, in `designs/carbon/icons.ts`.
   - Typeface: IBM Plex Sans, then Helvetica Neue and Arial. The package brings the files of
     Plex, as each design brings its typeface. It loads none from another host
     ([OPS-framework-and-design-packages](OPS-framework-and-design-packages.md)).

**Out of scope:**

- how the designs are packaged and bundled, which
  [OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) decides;
- the roles and themes of each design, which
  [DSGN-themes-from-palettes](DSGN-themes-from-palettes.md) decides;
- the defaults of Compact, which [DSGN-compact-suits-workspaces](DSGN-compact-suits-workspaces.md)
  decides.

## Latitude

None.

## Alternatives considered

- **A tag per design**, for example `h5-compact-switch`. Several designs could share a page. But
  changing the design meant changing all markup, and G-1 would not hold. This was the first form.
- **Every design registers the tags, and a project chooses the design by its package.**
  An earlier decision chose this. Each design drew its tags in renderers of its own,
  beside the component, and registered them. It did not stand: a project without a design had no
  tags, and a changed look of one component needed a subclass of a renderer.
  [ARCH-framework-and-designs](ARCH-framework-and-designs.md) moved the registration into the
  framework. What a design keeps, and how it shows each value, stayed as it was.
- **A variant `neutral` instead of a closest look.** A value that one design needs would need a
  look in every design. The values stay those of the binding.
- **Carbon's own icons now.** They are under the Apache license. They can replace the shapes of
  Material later, without touching a binding.
- **Carbon in one step.** It came in two. First came the theme, the shared looks, the catalog,
  and the components that the frame uses or that are fields. Then came badge, progress, sliders,
  list, tree, data table, tabs, and the theme editor. The state of today is the same.

## Sources / Prior art

- [Material 3](https://m3.material.io), [Carbon Design System](https://carbondesignsystem.com),
  its tokens and the IBM color palette.
- [ARCH-framework-and-designs](ARCH-framework-and-designs.md) for the layers and the plugin.

## Consequences

- Positive: a project changes its design by installing another (G-1, Q-2). A design can be added
  without touching behavior or binding, as Carbon showed.
- Negative / trade-offs: a page cannot mix designs. A value without a look of its own in a design
  looks like another value there.
- Follow-ups:
  - The design entries of Carbon began as copies of Compact's with the roles mapped. Where both
    are alike, as in the parts beside the input, the code is the same apart from sizes and
    colors. Whether that is worth a look shared between designs stays open until the looks have
    settled.
  - Contrast is tested in every design alike
    ([ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md)).

## Enforcement

The tests that cite this ADR:

- `test/architecture.test.ts`:
  - "every file of a design is in its package, designs/<design>/, and the framework imports none"
    checks clause 1;
  - "only the framework registers tags, and it registers every component" checks clause 2;
  - "the tag of a component registers h5-<folder> as H5<Name> …" checks clauses 1, 2, and 7. It
    checks the tag, an entry in every design, and the catalog;
  - "icons and breakpoints belong to the designs" checks clause 6.
- `test/actions.browser.test.ts`:
  - "the installed design draws the button and the icon button in its sizes and default variant
    …" checks clauses 1 and 3;
  - "the defaults of a design installed later replace those of the binding …" checks clause 3.
- `test/badge.browser.test.ts` ("the installed design draws the badge in its sizes and colors, in
  every design and browser") checks clauses 1 and 8.
- `test/values.browser.test.ts` ("the values take the variant of the installed design …") checks
  clause 3.

Further tests check this ADR without citing it:

- `test/spec.test.ts` checks that a page of the catalog registers every component and installs
  its design once (clause 7).
- `test/theme.test.ts` checks the contrast of Carbon with every accent and both pairs of themes,
  light and dark (clause 8).

**Not mechanically decidable:** that a value without a look of its own shows the closest one, and
that the looks of Carbon match its system. The review compares them with the design system.
