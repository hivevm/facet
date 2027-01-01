# ARCH-design-entry-shape: A design entry has one shape, typed per component by the framework

- **Status:** 🟢 accepted
- **Date:** 2026-12-30
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/design.ts`, `components/shared/facet-element.ts`, `components/shared/icon.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `designs/`, `test/architecture.test.ts`, `test/design-types.test.ts`, `test/badge.browser.test.ts`, every new component, every new design

## Context

[ARCH-framework-and-designs](ARCH-framework-and-designs.md) makes a design a plugin: a plain
object with an entry per component. Designs from outside build on the form of that entry (G-8),
and an application replaces one entry by composition (G-11). The form is therefore a public
interface, and a change to it is a change for every design.

The form lives in `components/shared/design.ts` and `components/shared/facet-element.ts`:

- An entry has `styles`, and may have `defaults`, `icons`, and `options`.
- Each component declares in its folder what a design may give it, in the interface
  `Components`. `Entry<'badge'>` is the entry typed for one component, and `Design` maps each
  name to its entry.
- Every component has a `frame.ts` with its headless styles, `<name>Headless`. All but the date
  field and the time field also export `<name>Frame`, a function of the sizes or a constant. The
  entry list exports three, one per tag. The designs call them with their sizes.
- A binding reads its entry through three hooks of `FacetElement`: `designIcon(name)`,
  `option(name, own)`, and `designAdopted()`.
- The entry list registers three tags, and each design has three entries for it: `entry-list`,
  `entry`, and `entry-group`.

Before the types, `options` was `Record<string, unknown>`, and bindings read its keys with a cast.
A misspelt key fell back to headless unseen, and so did a misspelt icon or entry name. The keys
mix three kinds of choice:

- `confirms`, `modal`, and `narrow` choose a flow, which clause 8 of ARCH-framework-and-designs
  allows; `narrow` chooses it by a width.
- `buttons`, `field`, and `moreSize` choose the look of a component that another renders.
- `scheme` gives the theme editor the palettes and roles of the design's specification.

The progress once took the sizes of its circle as an option `circle`, which its frame already
took. Three frames once took colors as well as sizes: those of the tag, the entry, and the entry
group. Clause 1 of ARCH-framework-and-designs gives a frame shape, placement, and arrangement,
with the sizes of a design as parameters; colors are a design's (clause 12). The breadcrumbs are
the one user of `designAdopted()`: they measure again once a design arrives.

The maintainer chose in two rounds of questions, and confirmed four points in the review:

- options typed per component, and the names of the entries and icons typed too;
- the looks of nested components kept as options, and the circle derived from the frame's sizes;
- colors out of the frames;
- `designAdopted()` kept;
- the rule of subclasses kept as it was;
- the name of an entry as that of its tag without `h5-`;
- `scheme` as the third kind of option;
- the type of each component declared in its own folder;
- the components of an application admitted by the same declaration;
- the icons of a view declared by each component that renders it.

## Decision

We will give every design entry the shape below, typed per component by the framework.
A design that names a component, an option, an icon, or a default the component does not have
then fails to compile.

1. **Fields.** An entry must have `styles`, and may have `defaults`, `icons`, and `options`. It
   must have no other field.
2. **Types.** Each component must declare in its own folder the names of its defaults, of its
   icons, and the type of its options.
   - It adds them to one interface of the framework, `Components`, by declaration merging.
   - `Design` is an object whose keys are the names in that interface, and whose values are the
     entries typed for each.
   - An application's own component on the design plugin adds its name the same way.
   - Icons that a view renders, such as a picker's, belong to each component that renders the
     view.
   - A design may lack entries (clause 4 of ARCH-framework-and-designs).
   - A design composed as `{ ...material, badge: myBadge }` keeps its type.
3. **Names.** An entry must have the name of its tag without `h5-`, whether the component has a
   folder or not: `badge`, `entry-list`, `entry`, `entry-group`. The binding names it in
   `static component`.
4. **Styles and frames.**
   - A component's `frame.ts` must export `<name>Headless`, and `<name>Frame` where the designs
     share its shape.
   - `<name>Frame` takes the sizes of a design, and is a constant where the frame has none.
   - A frame must take no colors. A design sets colors in its own styles, from its color roles.
   - An entry's `styles` hold the frame with the design's sizes, and the design's own styles.
5. **Defaults.** An entry may give defaults only for properties that the binding has a default
   for.
6. **Icons.** An entry gives icons by the meaning the binding names, such as `check`, as the
   content of an `<svg>` with the box 24 × 24.
   - Without one, the binding draws no icon of a design.
   - A button without text of its own draws a glyph in its place, such as `×`.
7. **Options.** An option must give one of three things:
   - a flow that the framework implements, such as whether a picker confirms;
   - the look of a component that the binding renders, such as the variant of its buttons;
   - data of the design's specification that the binding shows, such as the palettes of the
     theme editor.

   An option must not repeat a size that the frame of the component takes. The binding derives
   such a value from the frame's sizes.
8. **Hooks.** A binding must read its entry only through the hooks of `FacetElement`, each typed
   for its component:
   - `designIcon(name)`: an icon of the entry, or nothing;
   - `option(name, own)`: an option of the entry, or the binding's own;
   - `designAdopted()`: called when the element takes an entry, also one installed after it
     rendered, so that a binding that measures what it renders measures again.
9. **Subclasses.** A subclass whose styles hold all of its binding's takes the entry, and its own
   styles after it. A subclass that replaces the styles of its binding has a look of its own and
   takes no design.

**Out of scope:**

- the call that installs a design, `install(design)`;
- which structure a frame holds, which clause 8 of ARCH-framework-and-designs decides;
- a design per part of a page, or a change of the design at run time.

## Latitude

None.

## Alternatives considered

- **Options checked by a test instead of a type.** A test would compare the keys of each entry
  with those its binding reads. It would hold only Facet's own designs, not one from outside
  (G-8), and it fails later than the compiler.
- **Options only for flows.** The looks of nested components would go through their own entries
  or styles. A picker's buttons would then look like every button of the design. Material,
  Compact, and Carbon each give them variants and sizes of their own.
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
  which holds the evidence for the forces above.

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
  - The date field and the time field have no `<name>Frame`; each design draws their shape from
    its own looks of a field.
- Follow-ups: none.

## Enforcement

`test/design-types.test.ts` compiles entries and bindings against the types:

- `a design that names a component, option, icon or default its component lacks fails to compile;
  a composed design keeps its type`. Its cases check these clauses:
  - clause 1: a field that no entry has;
  - clause 2: a misspelt component, and a composed design;
  - clause 5: a default of a property without one in the binding;
  - clause 6: a misspelt icon;
  - clause 7: an option of the progress that repeats the circle of its frame;
  - clause 8: a binding that reads an option or an icon its component lacks;
- `the design file imports every element that declares what a design may give it` (clause 2).

`test/architecture.test.ts` holds the rest:

- `an entry has the name of a tag without h5-, the component declares what a design gives it under
  that name, and a design names only those` (clauses 2 and 3);
- `every binding types its hooks for its component` (clause 8);
- `a binding reads its entry of the design only through the hooks of FacetElement`: no file of
  the framework but `components/shared/facet-element.ts` and `components/shared/design.ts` reads
  `designs.entry` or `designs.onInstall`, or names `DesignRegistry` (clause 8);
- `a frame exports the headless styles of its component, and frames named after the tags of its
  folder` (clause 4);
- `a frame takes sizes only, no color and no function of a color role` (clause 4).

The browser tests keep the rest of clauses 7, 8, and 9:

- `test/breadcrumbs.browser.test.ts` installs a design after the breadcrumbs rendered, and checks
  that they fold anew to the widths of that design (clause 8, `designAdopted()`);
- `test/values.browser.test.ts` checks that a circular progress keeps the circle of its design
  when it renders while detached (clause 7);
- `test/badge.browser.test.ts` checks clause 9. A subclass that adds to the styles of the badge
  keeps what it adds over the entry. One with a look of its own takes no design. Its
  classes are an application's own, so clause 3 does not bind their names. This test cites
  ARCH-framework-and-designs.

**Not mechanically decidable:** that an option gives one of the three things of clause 7, and
repeats no size of a frame. The review reads each new option.
