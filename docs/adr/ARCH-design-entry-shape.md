# ARCH-design-entry-shape: A design entry has one shape, typed per component by the framework

- **Status:** 🟡 proposed
- **Date:** 2026-12-30
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/design.ts`, `components/shared/facet-element.ts`, `components/shared/icon.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `designs/`, `test/architecture.test.ts`, `test/badge.browser.test.ts`, every new component, every new design

## Context

ARCH-framework-and-designs makes a design a plugin: a plain object with an entry per component.
It leaves the form of the entry to the first component that moved. Every component has moved
since, and each copied the form the first one settled. Designs from outside now build on it
(G-8, G-11), so the form is a public interface, and a change to it is a change for every design.

The form as it stands, in `components/shared/design.ts` and `components/shared/facet-element.ts`:

- An entry has `styles`, and optionally `defaults`, `icons`, and `options`.
- Every component has a `frame.ts` with its headless styles, `<name>Headless`. Sixteen of them
  also export `<name>Frame`, a function of the sizes or, where there are none, a constant. The
  entry list exports three, one per tag. The entries call them with their sizes.
  In the other twenty, such as the fields, the checkbox, and the data table, each design draws
  the shape itself, from its own looks such as `fieldStyles`.
- A binding reads the entry through three hooks of `FacetElement`: `designIcon(name)`,
  `option(name, own)`, and `designAdopted()`.
- A subclass whose styles leave out some of its binding's takes no design. A subclass that only
  adds styles takes the entry, and its own styles after it.
- The entry list registers three tags, and each design has three entries for it: `entry-list`,
  `entry`, and `entry-group`. Only the first is a folder.

The design revision of 2026-12-30 found these forces:

- `options` is `Record<string, unknown>`. Bindings read eight keys through `option<T>()` with a
  cast: `buttons` five times, `circle`, `confirms`, `modal`, `narrow`, `moreSize`, `field`, and
  `scheme`. No type checks them, so a misspelt key falls back to headless unseen. `icons` and the
  names of the entries are as open.
- The keys mix three kinds of choice. `confirms`, `modal`, and `narrow` choose a flow, which
  clause 8 of ARCH-framework-and-designs allows; `narrow` chooses it by a width.
  `buttons`, `field`, and `moreSize` choose the look of a component that another renders.
  `scheme` gives the theme editor the palettes and roles of the design's specification.
- `circle` gives the progress the sizes of its circle, which its frame already takes.
- Three frames take colors as well as sizes: `tagFrame`, `entryFrame`, and `entryGroupFrame`.
  Clause 1 of ARCH-framework-and-designs gives a frame shape, placement, and arrangement, with the
  sizes of a design as parameters; colors are a design's (clause 12).
- `designAdopted()` has one user, the breadcrumbs, which measure again once a design arrives.

The maintainer chose in two rounds of questions:

- options typed per component, and the names of the entries and icons typed too;
- the looks of nested components kept as options, and `circle` derived from the frame's sizes;
- colors out of the frames;
- `designAdopted()` kept;
- the rule of subclasses kept as it is;
- the name of an entry as that of its tag without `h5-`.

Four points were settled in the review of this record and stand for the maintainer to confirm:

- `scheme` as the third kind of option;
- the type of each component declared in its own folder;
- the components of an application admitted by the same declaration;
- the icons of a view declared by each component that renders it.

## Decision

We will give every design entry the shape below, typed per component by the framework.
A design that names a component, an option, an icon, or a default the component does not have
then fails to compile.

1. **Fields.** An entry has `styles`, and may have `defaults`, `icons`, and `options`. It has no
   other field.
2. **Types.** Each component declares in its own folder the names of its defaults, of its
   icons, and the type of its options. It adds them to one interface of the framework, by
   declaration merging. `Design` is an object whose keys are the names in that interface, and
   whose values are the entries typed for each. An application's own component on the design
   plugin adds its name the same way. Icons that a view renders, such as a picker's, belong to
   each component that renders the view. A design may lack entries (clause 4 of
   ARCH-framework-and-designs). A design composed as `{ ...material, badge: myBadge }` keeps its
   type.
3. **Names.** An entry has the name of its tag without `h5-`, whether the component has a folder
   or not: `badge`, `entry-list`, `entry`, `entry-group`. The binding names it in
   `static component`.
4. **Styles and frames.**
   - A component's `frame.ts` exports `<name>Headless`, and `<name>Frame` where the designs
     share its shape.
   - `<name>Frame` takes the sizes of a design, and is a constant where the frame has none.
   - A frame takes no colors. A design sets colors in its own styles, from its color roles.
   - An entry's `styles` hold the frame with the design's sizes, and the design's own styles.
5. **Defaults.** An entry gives defaults only for properties that the binding has a default
   for.
6. **Icons.** An entry gives icons by the meaning the binding names, such as `check`, as the
   content of an `<svg>` with the box 24 × 24. Without one, the binding draws no icon of a
   design. A button without text of its own draws a glyph in its place, such as `×`.
7. **Options.** An option gives one of three things:
   - a flow that the framework implements, such as whether a picker confirms;
   - the look of a component that the binding renders, such as the variant of its buttons;
   - data of the design's specification that the binding shows, such as the palettes of the
     theme editor.

   An option must not repeat a size that the frame of the component takes. The binding derives
   such a value from the frame's sizes.
8. **Hooks.** A binding reads its entry only through the hooks of `FacetElement`, each typed for
   its component:
   - `designIcon(name)`: an icon of the entry, or nothing;
   - `option(name, own)`: an option of the entry, or the binding's own;
   - `designAdopted()`: called when the element takes an entry, also one installed after it
     rendered, so that a binding that measures what it renders measures again.
9. **Subclasses.** A subclass whose styles hold all of its binding's takes the entry, and its own
   styles after it. A subclass that replaces the styles of its binding has a look of its own and
   takes no design.

**Out of scope:**

- the call that installs a design, `install(design)`, which stays as it is;
- which structure a frame holds, which clause 8 of ARCH-framework-and-designs decides;
- a design per part of a page, or a change of the design at run time.

## Latitude

None.

## Alternatives considered

- **Options checked by a test instead of a type.** A test would compare the keys of each entry
  with those its binding reads. It would hold only Facet's own designs, not one from outside
  (G-8), and it fails later than the compiler.
- **Options only for flows.** The looks of nested components would go through their own entries
  or styles. A picker's buttons would then look like every button of the design. Material, Compact,
  and Carbon each give them variants and sizes of their own.
- **A second field for nested looks,** apart from the options of a flow. The two kinds would be
  apart, at the cost of one more field that every design learns. The rule of clause 7 keeps them
  in one field.
- **One map of all components in `components/shared/design.ts`.** Simple to read, but every
  new component would change one file of the framework, and the parts of a component would no
  longer all be in its folder (Q-4).
- **`scheme` as a field of its own,** or read by the theme editor from the design's
  specification. A field for one component widens every entry; the specification is no part
  of what an application installs.
- **A `Design` open to any name.** An application's own component would need no declaration,
  but a misspelt name would compile again.
- **Only the options typed.** The smallest change, but a misspelt icon or entry name would still
  fall back to headless unseen.
- **Colors as parameters of a frame,** where variants differ only in color, as those of the tag.
  The frame would then hold what a design decides. The design's own styles set the colors of
  each variant from its roles.
- **No `designAdopted()`.** The breadcrumbs could watch their size with a `ResizeObserver`. Every
  binding that measures would need one, and a design installed late would still be seen only
  after the next change of size.
- **A flag `static design = false`** on a subclass with a look of its own. More explicit, but a
  subclass that replaces the styles and forgets the flag mixes two looks.
- **One entry per folder.** `entry` and `entry-group` would go into the entry of `entry-list`. An
  application could then not replace the look of one of them alone (G-11).

## Sources / Prior art

- [TypeScript, mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
  and
  [indexed access types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html):
  one type per key of a map, as the entries of `Design`.
- FAST 1.x, creating a component library:
  <https://fast.design/docs/1.x/design-systems/creating-a-component-library/>,
  a definition per component with its template, styles, and options such as its icons.
- [Lit, styles](https://lit.dev/docs/components/styles/#inheriting-styles-from-a-superclass):
  a subclass that inherits the styles of its superclass, and one that replaces them.
- The design revision of 2026-12-30, ticket "Propose an ADR on the shape of a design entry",
  which holds the evidence above.

## Consequences

- Positive:
  - A design from outside learns its entries from the types, and the compiler checks them (G-8).
  - A misspelt component, option, or icon fails to compile instead of falling back to headless.
  - Frames hold no colors, so a design changes the colors of a component without a new frame
    (G-5).
- Negative / trade-offs:
  - The framework keeps a type per component. A new component, option, or icon changes it, and
    it is a public interface.
  - The icons of a view are declared by each component that renders it.
  - An application's own component on the design plugin must declare its name before a design
    may hold its entry.
  - `tagFrame`, `entryFrame`, and `entryGroupFrame` change their parameters, and every design's
    entries of them change with them.
  - The progress loses its option `circle`, and derives the circle from its frame's sizes.
  - Every entry of every design moves from `DesignEntry` to the type of its component.
  - Until the follow-up below, twenty components have no `<name>Frame`, and each design draws
    their shape itself.
- Follow-ups:
  - the type per component, the typed hooks, and the type test;
  - colors out of the three frames;
  - a frame for each component whose shape the designs draw the same today;
  - the circle of the progress derived from its sizes;
  - a browser test that the breadcrumbs measure again under a design installed late.

## Enforcement

Once the types are in, a type test runs with the other tests of the packages. It checks that an
entry fails to compile with a misspelt option, icon, or component name. It checks the same for a
default of a property the binding has no default for (clause 5). It checks also that
`{ ...material, badge: myBadge }` compiles. It cites this ADR with a `Verifies:` marker.

`test/architecture.test.ts` holds the rest:

- Its tag test checks today that each tag registers `h5-<folder>`, and that the files of each
  design are the entries of the components.
- With the types, the same test checks clause 3. Every `static component` of the framework is
  then the name of a tag it registers, without `h5-`, and the keys of each design are those names.
- It checks clause 8: no file of the framework but `components/shared/facet-element.ts` and
  `components/shared/design.ts` reads `designs.entry` or `designs.onInstall`, or names
  `DesignRegistry`.
- It checks the names of clause 4: every `frame.ts` exports `<name>Headless` for its folder, and
  each `<name>Frame` it exports is named after a tag of its folder.
- Once the follow-ups land, its tests of the entries check clause 1, that an entry has only its
  four fields. They check clause 4, that no `<name>Frame` takes a parameter typed as a color
  or as a function of a color role.

`test/badge.browser.test.ts` keeps clause 9. A subclass that adds to the styles of the badge
keeps what it adds over the entry. One with a look of its own takes no design. Its classes are
an application's own, so clause 3 does not bind their names.

A browser test of the breadcrumbs, a follow-up, keeps the hook `designAdopted()` of clause 8.
It installs a design after the breadcrumbs rendered, and checks that they measure again.

**Not mechanically decidable:** that an option gives one of the three things of clause 7, and
repeats no size of a frame. The review reads each new option.
