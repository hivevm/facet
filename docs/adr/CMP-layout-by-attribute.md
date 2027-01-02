# CMP-layout-by-attribute: `layout` on any element arranges its children, but for dialogs, popovers, and children without a box

- **Status:** 🟡 proposed
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/`, `components/shared/layouts/`, `components/containers/dialog/`, `components/containers/tabs/`, `designs/*/layouts/`, a new layout, a new container
- **Supersedes:** [CMP-layout-on-any-element](CMP-layout-on-any-element.md)

## Context

G-9 asks that an arrangement is the same in every design. The first record built each arrangement as
a layout manager. It offered the manager in two ways: as an element of its own, such as
`h5-layout-anchor`, and through the property `layout` of the dialog and the tabs.

The maintainer then made clear that a layout is a layout manager and no component of its own. Any
container can take it with an attribute, such as `layout="anchor"`. Asked what that means, the
maintainer decided:

- a container is any HTML element, such as a `div`, and also the dialog and the tabs;
- the elements `h5-layout-<name>` go. No release has had them.

The record before this one decided that, and said that a child may be any element. Building it
showed three kinds that a layout cannot arrange:

- the browser takes a `<dialog>` and a popover out of the flow. It shows and places them itself;
- an element with `display: contents` has no box that could be placed.

The maintainer asked to say so in the record. The rest is restated here. The row
([CMP-row-with-offsets](CMP-row-with-offsets.md)) is a component and no layout manager.

The elements belong to the page. An application or its framework may write their `style` attribute
at any time, and a strict Content Security Policy may forbid inline styles in markup.

## Decision

We will arrange the children of any element that names a layout manager in its attribute `layout`. A
layout manager has no element of its own.

1. **Layout manager.** A layout manager must hold the arrangement: which attributes of the
   container and of its children it reads, and where each child goes. It must have no tag. It must
   lie in `components/shared/layouts/`.
2. **Any element.** `layout="<name>"` on an element of the page must arrange its direct children.
   - In the dialog, it arranges the default slot, and in the tabs each panel.
   - It has no effect on any other component of Facet.
   - A child may be any element, of Facet or not, and may itself have a `layout`, but for the next
     item.
   - A `<dialog>`, a popover, and an element with `display: contents` are not arranged. The layout
     must leave them as they are, closed ones hidden. The description must say so.
   - Text that stands in no element is not arranged.
3. **Import.** The entry point `@hivevm/facet/layout-<name>` makes the manager known. Until the
   application imports it, the name has no effect.
4. **The page wins.** The rules of a layout must lie in the cascade layer `facet-layout`, or in the
   stylesheet of the shadow root for the dialog and the tabs. So the CSS of the page wins over them.
   A page that has layers of its own must name `facet-layout` before them.
5. **No write to the page.** A layout must not change the `style` or the classes of an element, nor
   an attribute that the page writes. It may set attributes of its own, whose names start with
   `data-facet-`, and a `tabindex` on a container that has none while it scrolls. It must remove
   them once they no longer apply.
6. **Order.** A layout must leave the order of the children, for the keyboard and for screen
   readers, as the page wrote it.
7. **The same in every design.** A design must not change an arrangement, and has no entry for it.
8. **Changes.** The arrangement must follow a container and a child that is added, removed, or
   changes one of the attributes, `layout` included.
9. **Catalog.** Each layout keeps its description in `components/layouts/layout-<name>/`, and its
   page in the category layouts.

**Out of scope:**

- which layouts exist, each in an ADR of its own where it chooses its attributes;
- an element in a shadow root that the application writes itself;
- layout managers that an application writes itself;
- arrangements that change with the width, which the row offers.

## Latitude

None.

## Alternatives considered

- **An element per layout beside the attribute**, as before. Two ways to write the same. The
  maintainer sees a layout as a property of a container.
- **One general element**, such as `h5-container`. It does nothing that a `div` cannot do.
- **Only the containers of Facet take `layout`.** A free area of the page then has no way to get one
  without an element of its own.
- **Rules outside a layer.** They would win over a simple rule of the page, such as
  `div { width: 50px }`, or depend on the order of the stylesheets.
- **Inline styles on the children.** The simplest way to place a child. But it overwrites what the
  application sets, and the CSS of the page can no longer win without `!important`.
- **Arranging what stands in an element with `display: contents`.** Its children would be items of a
  container they are no children of. A framework that wraps its list this way has to name the layout
  on the wrapper's parent and drop the wrapper, or give the wrapper a box.
- **Arranging a `<dialog>` or a popover.** The layout would show a closed one, and an open one
  stands above the page, where the browser puts it.
- **Setting no attribute at all.** An item that is 0 px high cannot be found by a selector, and
  WebKit does not reach an element that scrolls without a `tabindex`.
- **Every container knows every manager.** No import is needed. But each application would load
  every layout, also those it does not use.
- **No layouts, only CSS in the README.** Every application would write the same rules again.

## Sources / Prior art

- The layout managers of Ext JS and GWT, a container with a configured layout, recalled and not
  read again for this ADR.
- [Cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer), recalled and not read
  again for this ADR: rules outside a layer win over those in one.
- A trial on 2027-01-02 in Chromium, Firefox, and WebKit: rules in a layer placed the children of a
  `div` and a `section` the same in the three, also a component with a shadow root. A width in the
  CSS of the page won. A width in an own layer of the page lost, as that layer came first.

## Consequences

- Positive:
  - one way to write a layout, on the element that is already there;
  - designs need neither an entry nor a specification for what they do not draw.
- Negative / trade-offs:
  - an application that imports a layout pays for watching the whole page for changes;
  - a page with layers has to name one more;
  - a misspelled or missing import shows as content without an arrangement, not as an error.
- Follow-ups:
  - layouts in a shadow root of the application;
  - whether an application may register a layout manager of its own.

## Enforcement

The tests cite this ADR:

- `test/layouts.browser.test.ts`, in Chromium, Firefox, and WebKit, checks:
  - a `div`, another element, a dialog, and a tab place the same children the same way (clause 2);
  - closed and open dialogs and popovers stay as the browser shows them (clause 2);
  - a name that is not imported has no effect until it is (clause 3);
  - the CSS of the page wins, in a layer named after `facet-layout` too (clause 4);
  - the elements keep what the page wrote, and the order of the keyboard (clauses 5 and 6);
  - the places are equal in every design and without one (clause 7);
  - a container or a child that is added, changed, or removed (clause 8).
- `test/architecture.test.ts` checks:
  - a layout manager lies in `components/shared/layouts/`, and registers no element (clause 1);
  - no design has an entry for it (clause 7);
  - it has a folder with its description (clause 9).
