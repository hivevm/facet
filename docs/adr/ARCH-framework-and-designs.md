# ARCH-framework-and-designs: The framework defines what a component does, a design plugs in its look

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/*/*/behavior.ts`, `components/*/*/element.ts`, `components/*/*/frame.ts`, `components/*/*/tag.ts`, `components/shared/`, `designs/`, every new component, every new design

## Context

Facet offers one set of components in several designs: Material 3, Compact, and Carbon. The
specification asks for the following:

- An application imports a component from the framework, and the component registers its tag
  (G-1).
- A project builds a design of its own on the framework alone (G-8).
- Without a design, every component still renders with every part, its keys, and its name (G-10).
- A project replaces the entry of one component in a design without a subclass (G-11).
- Behavior, binding, properties, events, and keys are one implementation for every design (Q-2).

Three layers carry this. A behavior holds the state and the logic without Lit and without the DOM.
A binding, `element.ts`, connects it to the browser. A frame, `frame.ts`, holds the shape that
every design shares, with the sizes of a design as parameters. `test/architecture.test.ts` keeps
the direction of these layers.

A design does not sit on top of these layers. It is a plugin: an application installs it once,
and it gives each component its look, as an entry of a plain object
(`components/shared/design.ts`). Every file of a design lives in its package, `designs/<design>/`.
Forces that shape the split:

- **The presentation that is the same in every design.** Shape, placement, and arrangement are
  mostly the same in every design: a badge at the corner of an icon, the layers of a dialog, the
  rows of a menu, the tracks of a slider. They decide where a part is, not how it is painted, so
  they belong to the framework.
- **A design from outside.** It needs the same public parts that Facet's own designs use: the
  bindings, the frames, the views of the pickers, and the helpers of the looks.
- **A component of its own look.** A project changes one component's look, or derives a design
  from an existing one, without copying the design.
- **No design at all.** A project with a look of its own still needs the behavior, the keyboard,
  the form, and ARIA of every component.
- **Components that no application uses.** The pickers are views inside the fields, without a tag
  ([ARCH-views-render-into-host](ARCH-views-render-into-host.md)). The tooltip of a part is such a
  view as well.

The research for this decision compared other libraries (see *Sources*). They ship either one
design (Web Awesome, Fluent UI, Carbon Web Components, Spectrum Web Components) or none (Lion,
Ark UI, Slab). FAST 1.x comes closest to the plugin. An application registered each component
with a design system, and each registration took a template and styles. A project could replace
or extend them.

## Decision

We will build Facet as a framework that defines and registers every component with its behavior
and design-neutral presentation. A design plugs into the framework, across every component,
with how the components look.

1. **Framework.** The framework must hold what is the same in every design:
   - the **behavior**: the state, the **actions** one can take on the component, and the
     **reactions** it reports, without Lit and without the DOM;
   - the **binding**, `element.ts`: properties, events, the form, the keyboard, focus, ARIA, and
     the markup, which carries the meaning and every part that a design draws;
   - the **frame**, `frame.ts`: shape, placement, and arrangement of the parts, with the sizes of
     a design as parameters;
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
5. **Headless.** The framework must render every component without a design.
   - It renders then the markup of the binding and the frame, with a `part` on every part.
   - The binding renders every part that any design draws. The headless look hides those it does
     not draw.
   - The headless look uses no colors but `currentColor` and the system colors, and no icons of a
     design.
   - A component without an entry in the installed design renders the same way.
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
    [DSGN-themes-from-palettes](DSGN-themes-from-palettes.md) decides the themes and presets.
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
- the form of a design's entry and the hooks that read it, which
  [ARCH-design-entry-shape](ARCH-design-entry-shape.md) decides;
- the categories of the components, which
  [CMP-categories-by-purpose](CMP-categories-by-purpose.md) decides, and which layout components
  exist;
- which of the components with a tag today become internal;
- a change of the design at run time, or a design per part of a page.

## Latitude

None.

## Alternatives considered

- **Renderers on top of the binding,** as the earlier decision had it. That decision split
  every component into a behavior, a binding, and renderers that only drew, and that split stands
  in clause 1. But each renderer extended the binding and registered the tag, so the design sat on
  top of the stack:
  - an application installed the package of one design and imported its components from there;
  - without a design there was no tag, and no headless use;
  - renderers repeated structure that is the same in every design.

  The maintainer asked for the opposite direction: an application uses the framework directly,
  and a design plugs into it.
- **One element per design with its logic inside,** the usual form of a component library. Each
  design would carry its own state and keys, which drift apart and cost a test per design.
- **Behavior and drawing in one class, the designs as styles only.** Fewer files. A design could
  no longer ask for a structure of its own. The binding now renders the parts of every design
  instead, and each design hides what it does not draw.
- **The framework as a package below the designs, the design still on top.** The framework would
  be public, but each renderer would still subclass the binding and register the tag. A changed
  look of one component, or a derived design, would still need subclasses. The maintainer chose
  the plugin.
- **A design per part of a page, or a change at run time.** The designs differ in sizes and in the
  parts they draw, so a page that mixes them looks broken. A change at run time moves the layout,
  and each element would look up its design and render again on each change. The presets of a
  theme already change the colors at run time. The decision leaves room for it later.
- **A design loaded per component.** Bundlers would take only the entries an application uses.
  An application would import every component twice, from the framework and from the design. The
  looks are a small part of a package. An entry of a design may later load its styles lazily,
  without a change to the application.
- **A headless framework without designs,** as Lion, Ark UI, or Slab. The applications of hivevm
  need a ready design now.
- **A template per design.** Each entry would give the visual markup of its component, so that a
  design could draw parts that no other draws. The binding and the template would then share the
  parts between two places, and a derived design would have to repeat the template to change one
  part. The maintainer chose one markup for all. A design that needs a structure of its own, such
  as a dialog in Material and a panel in Compact, adds it to the binding for every design.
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
  - An application imports its components from the framework and names its design once (G-1).
  - A project changes one component's look, derives a design, builds its own, or uses none, all
    without forking Facet (G-8, G-10, G-11).
  - Shared presentation exists once, so the designs differ only where they mean to.
- Negative / trade-offs:
  - The framework's entry points, its frames, and the form of a design's entry are a public
    interface. Each change to them is a change for every design outside.
  - The headless rendering is a fourth look that the tests must cover.
  - A design that loads after the first component shows the headless rendering for a moment.
  - A design draws only the parts the binding renders. A design from outside that needs a part
    the binding lacks needs a change to the framework, which every design then renders.
  - The binding passes every property to the behavior and every reaction back as an event.
- Follow-ups:
  - which components become internal;
  - the layout components, and their place in the catalog.

## Enforcement

`test/architecture.test.ts` keeps clauses 1, 2, 3, 8, 9, and 10:

- `every import follows the direction of the layers`: behavior, binding, frame, design (clauses 1
  and 9);
- `behaviors compile without the DOM` (clause 1);
- `icons and breakpoints belong to the designs`: behaviors, bindings, and frames hold no icons and
  no sizes of windows (clauses 1 and 3);
- `every file of a design is in its package, designs/<design>/, and the framework imports none`
  (clause 9);
- `only the framework registers tags, and it registers every component` (clause 2);
- `a design reaches the framework only through its public parts` (clause 10), and
  `the layer test finds every form of an import, and lets types pass`, which checks that test;
- `the entry of a component holds no logic and no markup` (clause 8);
- `no file of a design draws forced colors of its own, unless for a part no other design draws`
  (clauses 1 and 8).

`test/design.test.ts` keeps clauses 4 and 6:

- an installed design gives each component its entry, and none to a component it lacks;
- a second design fails;
- an entry replaced by composition reaches its component;
- a component that waits for a design learns once it is installed.

The browser tests keep clauses 3, 4, 5, and 8, in Chromium, Firefox, and WebKit:

- each headless test renders its components without a design, with their parts, keys, form
  values, and names (clause 5): in `test/badge.browser.test.ts`, `test/actions.browser.test.ts`,
  `test/containers.browser.test.ts`, `test/fields.browser.test.ts`,
  `test/options.browser.test.ts`, `test/others.browser.test.ts`,
  `test/pickers.browser.test.ts`, `test/values.browser.test.ts`, and
  `test/views.browser.test.ts`;
- `test/badge.browser.test.ts` and `test/actions.browser.test.ts` check that the installed design
  draws its sizes, colors, and default variant (clause 3);
- `test/values.browser.test.ts` checks that the values take the variant of the design, or their
  own headless (clauses 3 and 5);
- `test/badge.browser.test.ts`, `test/containers.browser.test.ts`, `test/fields.browser.test.ts`,
  `test/values.browser.test.ts`, and `test/actions.browser.test.ts` check that a design installed
  later takes effect, composed of entries where given (clauses 4 and 6);
- `test/others.browser.test.ts` checks that the options and icons of a design reach the snackbar
  and the theme editor (clause 3);
- `test/pickers.browser.test.ts` checks that each design chooses by its options whether a picker
  confirms and opens modally, and that the framework holds the flow (clause 8).

**Not mechanically decidable:** each judgement below asks, at least in part, what code is for or
what a design from outside needs. The tests above see what code imports, contains, compiles
against, or renders, but not what it is for. The review must decide these:

- that a design holds no logic and no structure that every design draws the same (clause 8);
- that a design applies the forced-colors styles of the frame to the parts they are meant for,
  and does not override them (clause 8);
- that shared behavior is not copied (clause 13);
- that the framework offers what a design from outside needs (clause 11).

The review reads each design entry and each frame.
