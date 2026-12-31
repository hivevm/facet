# ARCH-framework-and-designs: The framework defines what a component does, a design plugs in its look

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `components/*/*/tag.ts`, `components/shared/`, `designs/`, every new component, every new design
- **Supersedes:** [ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md)

## Context

Facet offers one set of components in several designs: Material 3, Compact, and Carbon. G-1 and
Q-2 ask for one implementation of behavior, binding, properties, events, and keys, with no logic
in a renderer. The vision asks that a project can build a design of its own.

[ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) split every component into a
behavior, a binding, and renderers. That split holds, and `test/architecture.test.ts` keeps its
layers. The design still sits on top of the stack:

- An application installs the package of one design and imports its components from there.
- Each renderer extends the binding and registers the tag. Without a design there is no tag.
- The framework reaches an application only through the package of a design.

The maintainer asked for the opposite direction. An application uses the framework directly. A
design plugs into the framework across every component, as a plugin, and is not a layer above it.
Five further things are open:

- **The presentation that is the same in every design.** Shape, placement, and arrangement are
  mostly the same in every design: a badge at the corner of an icon, the layers of a dialog, the
  rows of a menu, the tracks of a slider. Some components hold them in a `frame.ts`. Others repeat
  them in each renderer. The same holds for containers and for layouts that arrange other
  components. They are behavior as well: they decide where a part is, not how it is painted.
- **A design outside Facet.** Each package has `<name>/behavior` and `<name>/element`, so a
  project can extend a binding. The base classes of `components/shared/`, the frames, the views of
  the pickers, and the parts of the fields are not public. A design from outside cannot reach
  them.
- **A component of its own look.** A project that uses a design and wants one component to look
  different has to subclass a renderer of that design. A project that wants a design close to an
  existing one has to copy it.
- **No design at all.** A project with a look of its own has no use for a design. It still needs
  the behavior, the keyboard, the form, and ARIA of every component.
- **Components that no application uses.** The pickers are views inside the fields, without a
  tag ([ARCH-views-render-into-host](ARCH-views-render-into-host.md)). Other parts, such as the
  badge on an icon button or the tooltip of a segment, are also needed inside other components.

The research for this decision compared other libraries (see *Sources*). They ship either one
design (Web Awesome, Fluent UI, Carbon Web Components, Spectrum Web Components) or none (Lion,
Ark UI, Slab). FAST 1.x comes closest to the plugin: an application registered each component
with a design system, and each registration took a template and styles, which a project could
replace or extend.

## Decision

We will build Facet as a framework that defines and registers every component with its behavior
and design-neutral presentation. A design plugs into the framework, across every component,
with how the components look.

1. **Framework.** The framework holds what is the same in every design:
   - the **behavior**: state, actions, and reactions, without Lit and without the DOM;
   - the **binding**: properties, events, the form, the keyboard, focus, ARIA, and the markup:
     what carries meaning, and every part that a design draws;
   - the **frame**: shape, placement, and arrangement of the parts, with the sizes of a design as
     parameters;
   - in the frame as well, the styles of the parts in forced colors;
   - the containers and layouts, as components with a behavior, a binding, and a frame of their
     own;
   - the views that render into a component, such as the pickers;
   - the texts and the specification of the behavior.
2. **Tags.** The framework must register the tag of every component that an application imports.
   A design must not register a tag.
3. **Design.** A design must hold only how the components look:
   - per component: its styles, its icons, its options, and the defaults of its properties, such
     as the variant. The styles hide the parts of the binding that the design does not draw;
   - its looks, the styles that several of its components share;
   - its design specification: sizes, variants, anatomy, states, and color roles;
   - its theme, a stylesheet that sets every color role of the design.
4. **A design is a plugin.** An application must install one design once. The design then draws
   every component of the application.
   - A design is a plain object with an entry per component.
   - An application may install no design, or a design that lacks entries.
   - An application must not install a second design.
5. **Headless.** The framework must render every component without a design. It renders then the
   markup of the binding and the frame, with a `part` on every part. The binding renders every
   part that any design draws, and the headless look hides those it does not draw. It uses no
   colors but `currentColor` and the system colors, and no icons of a design. A component without
   an entry in the installed design renders the same way.
6. **One look, changed.** An application may replace the entry of one component in a design, or
   extend its styles, by composing a new object. It needs no subclass for this.
7. **Derived designs.** A project may build a design from an existing one. It takes the entries
   and looks of that design and replaces what it wants to change. Each design must offer its looks
   for this.
8. **No logic in a design.** A design must not hold state, an action, a key, focus, or an ARIA
   attribute or role.
   - A design must not hold structure that every design draws the same. That structure belongs to
     the frame.
   - A design must take in the forced-colors styles of the frame (clause 1). It must not draw
     forced colors of its own, except for a part that no other design draws.
   - Where designs differ in the flow of an interaction, the framework must implement each flow. A
     design chooses one by an option, such as whether a picker confirms or opens as a modal
     dialog.
9. **Dependencies.** The framework must not import a design. A design may import the framework
   and its own parts only.
   - Every file of a design must live in the package of the design, `designs/<design>/`.
   - A file of a design must not live under a component of the framework.
10. **Public interface.** A design must reach the framework only through its public entry points.
    Facet's own designs follow the same rule as a design from outside.
11. **Designs from outside.** A project may build a design of its own without a change to Facet.
    The framework must give such a design everything that Facet's own designs use.
12. **Theme.** A component must take its colors from the roles of the installed design only. In
    forced colors it must take system colors (clauses 1 and 8).
    [DSGN-themes-and-presets](DSGN-themes-and-presets.md) decides the themes and presets.
13. **Reuse.** The framework must implement once each behavior and each frame that several
    components share. A component must reuse it and must not copy it.
14. **Internal components.** A component may serve only other components.
    - An internal component must have no tag and no entry point for applications.
    - The framework must document and test an internal component as it does every other
      component.

**Out of scope:**

- the packages and browser bundles of the framework and the designs, which
  [OPS-framework-and-design-packages](OPS-framework-and-design-packages.md) decides;
- what is the same in every design for an application, and how each design shows a value, which
  [DSGN-designs-share-one-interface](DSGN-designs-share-one-interface.md) decides;
- which layer holds each criterion of WCAG, which
  [ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md) decides;
- the form of a design's entry and of the call that installs it, which the first component that
  moves to the plugin settles;
- which layout components exist, and their category;
- which of the components with a tag today become internal;
- a change of the design at run time, or a design per part of a page.

## Latitude

None.

## Alternatives considered

- **Keep [ARCH-behavior-apart-from-looks](ARCH-behavior-apart-from-looks.md) as it stands.** The
  design stays on top of the stack, and the application reaches the framework only through it.
  Renderers keep repeating structure that is the same in every design. There is no headless use.
- **The framework as a package below the designs, the design still on top.** The framework would
  be public, but each renderer would still subclass the binding and register the tag. A changed
  look of one component, or a derived design, would still need subclasses. The maintainer chose
  the plugin.
- **A design per part of a page, or a change at run time.** The designs differ in sizes and
  in the parts they draw, so a page that mixes them looks broken, and a change at run time moves the
  layout. Each element would look up its design and render again on each change. The presets of a
  theme already change the colors at run time. The decision leaves room for it later.
- **A design loaded per component.** Bundlers would take only the renderers an application uses.
  An application would import every component twice, from the framework and from the design. The
  renderers are a small part of the package: all of Material, framework included, is about 110 KB
  of JavaScript compressed with gzip. An entry of a design may later load its renderer lazily,
  without a change to the application.
- **A headless framework without designs,** as Lion, Ark UI, or Slab. The applications of hivevm
  need a ready design now.
- **A template per design.** Each entry would give the visual markup of its component, so that a
  design could draw parts that no other draws. The binding and the template would then share the
  parts between two places, and a derived design would have to repeat the template to change one
  part. The maintainer chose one markup for all: the binding renders the parts of every design,
  and a design hides those it does not draw. A design that needs a structure of its own, such as a
  dialog in Material and a panel in Compact, adds it to the binding for every design.
- **Nothing rendered without a design.** Simpler, but a project with a look of its own would need
  a design of its own just to see a component.

## Sources / Prior art

- FAST 1.x, creating a component library,
  <https://fast.design/docs/1.x/design-systems/creating-a-component-library/>,
  and [the FAST Frame design system](https://fast.design/docs/1.x/design-systems/fast-frame/):
  components registered with a design system, each with a template and styles that a project can
  replace or compose.
- [Lion](https://lion.js.org/components/), ING: white-label web components that a design system
  extends
  ([ING open sources Lion](https://medium.com/ing-blog/ing-open-sources-lion-a-library-for-performant-accessible-flexible-web-components-22ad165b1d3d)).
- [Zag.js](https://zagjs.com/) and [Ark UI](https://github.com/chakra-ui/ark), with
  [`@ark-ui/web`](https://npm.io/package/@ark-ui/web): behavior as state machines, rendered by
  adapters.
- [Fluent UI Web Components](https://www.npmjs.com/package/@fluentui/web-components),
  [Material Web](https://github.com/material-components/material-web) (in maintenance mode,
  [discussion #5642](https://github.com/material-components/material-web/discussions/5642)),
  [Web Awesome](https://github.com/shoelace-style/webawesome),
  [Carbon Web Components](https://www.npmjs.com/package/@carbon/web-components), and
  [Spectrum Web Components](https://opensource.adobe.com/spectrum-web-components/): one design
  each.
- The split of state and rendering in headless libraries such as Headless UI and Radix
  primitives.
- [Lit, reactive controllers](https://lit.dev/docs/composition/controllers/).

## Consequences

- Positive:
  - A behavior is tested without a browser, once for all designs (Q-2).
  - An application imports its components from the framework and names its design once.
  - A project changes one component's look, derives a design, builds its own, or uses none, all
    without forking Facet.
  - Shared presentation exists once, so the designs differ only where they mean to.
- Negative / trade-offs:
  - The framework's entry points, its frames, and the form of a design's entry become a public
    interface. Each change to them is a change for every design outside.
  - The headless rendering is a fourth look that the tests must cover.
  - A design that loads after the first component shows the headless rendering for a moment.
  - A design draws only the parts the binding renders. A design from outside that needs a part
    the binding lacks needs a change to the framework, which every design then renders.
  - Every renderer moves from a subclass to an entry of its design, and renderers that hold
    structure today move it into frames.
- Follow-ups:
  - the form of a design's entry and of its installation, with the first component that moves;
  - an audit of the code against this principle: structure in renderers, logic in renderers,
    copies of shared behavior, and parts the framework does not yet offer;
  - which components become internal;
  - the layout components, their category, and their place in the catalog.

## Enforcement

`test/architecture.test.ts` keeps clauses 1, 3, 8, and 9:

- every import follows the direction of the layers (behavior, binding, frames, design);
- behaviors compile without the DOM;
- behaviors, bindings, and frames hold no icons and no sizes of windows;
- once the files of the designs have moved, no file of a design is under `components/`;
- no file of a design draws forced colors of its own, except for a part no other design draws
  (clauses 1 and 8).

Its test that only renderers register tags turns into a test that only the framework registers
tags (clause 2), with the first component that moves. The same change adds a test that renders
the component without a design (clause 5). The decision on the packages adds a test that a design
imports the framework only through its public entry points (clause 10).

**Not mechanically decidable:** each judgement below asks, at least in part, what code is for or
what a design from outside needs. The tests above see what code imports, contains, compiles
against, or renders, but not what it is for, so the review decides these:

- that a design holds no logic and no structure that every design draws the same (clause 8);
- that a design applies the forced-colors styles of the frame to the parts they are meant for,
  and does not override them (clause 8);
- that shared behavior is not copied (clause 13);
- that the framework offers what a design from outside needs (clause 11).

The layer test sees only imports. The review reads each design entry and each frame.
