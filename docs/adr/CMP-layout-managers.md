# CMP-layout-managers: A layout manager arranges the children of a container, as an element or by `layout`

- **Status:** ⚪ superseded by CMP-layout-on-any-element
- **Date:** 2027-01-01
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/layouts/`, `components/shared/layouts/`, `components/containers/dialog/`, `components/containers/tabs/`, a new layout, a new container

## Context

G-9 asks for layout components whose arrangement is the same in every design.
[CMP-categories-by-purpose §1](CMP-categories-by-purpose.md) gives them the category layouts, and
leaves open which ones exist. [ARCH-framework-and-designs §1](ARCH-framework-and-designs.md) puts
them in the framework. Facet has none yet.

The maintainer describes a layout manager: it defines how the content of a container is arranged.
A container can be equipped with one, or define one itself. An application needs this in two
places:

- on a free area of the page, such as the whole window;
- inside a container that Facet has, such as the content of a dialog or the panel of a tab.

The first layouts are still to come, one by one: anchor, and later perhaps columns or a grid. What
they share is decided here, so that each later one only adds its own arrangement.

The children belong to the page. An application or its framework may write their `style`
attribute at any time, and a strict Content Security Policy may forbid inline styles in markup.

## Decision

We will build each arrangement once, as a layout manager in the framework. It is offered as an
element of its own and through the property `layout` of a container.

1. **Layout manager.** A layout manager must hold the arrangement: which attributes of the
   children it reads, and where each child goes. It must have no tag. It must lie in
   `components/shared/layouts/`.
2. **Element.** Each layout manager must have an element `h5-layout-<name>` in
   `components/layouts/layout-<name>/`. The element is a container for a free area with this one
   manager. Its entry point `@hivevm/facet/layout-<name>` also makes the manager known to the
   containers.
3. **Property.** A container of Facet must take `layout="<name>"` for the area that holds its
   content: the default slot of the dialog, and the panels of the tabs.
   - Without `layout`, a container arranges its content as before.
   - A name whose manager the application has not imported has no effect, until the application
     imports it.
   - A container may fix a manager in its own code instead of taking the property.
4. **Children.** A layout manager arranges the direct children of its area. A child may be any
   element, of Facet or not. Text that stands in no element is not arranged.
5. **No write to the page.** A layout manager must not change a child: not its `style`, its
   classes, or its attributes. Its rules must lie in a stylesheet of the shadow root. So the CSS of
   the page wins over the layout.
6. **Order.** A layout manager must leave the order of the children, for the keyboard and for
   screen readers, as the page wrote it.
7. **The same in every design.** A design must not change an arrangement. The entry of a layout
   in a design takes the styles of the frame only.
8. **Changes.** The arrangement must follow a child that is added, removed, or changes one of the
   attributes.

**Out of scope:**

- which layouts exist, each in an ADR of its own where it chooses its attributes;
- layout managers that an application writes itself;
- arrangements that change with the width of the window;
- steps of spacing that a design names.

## Latitude

None.

## Alternatives considered

- **Only an element.** One way is simpler. But a dialog then needs one more element between it and
  its content, and the maintainer asks for containers that take a layout manager.
- **Only the property.** A free area then needs a new, general container that does nothing else.
- **A class per container and layout**, such as an anchor dialog. Every new layout would multiply
  the containers.
- **Every container imports every manager.** `layout` would work without a further import. But each
  application would load every layout, also those it does not use.
- **Inline styles on the children.** The simplest way to place a child. But it overwrites what the
  application sets, a rendering framework removes it again, and the CSS of the page can no longer
  win without `!important`.
- **No layout components, only CSS in the README.** The platform has absolute placement and grid.
  But G-9 asks for components, and every application would write the same rules again.

## Sources / Prior art

- The layout managers of Ext JS and GWT, a container with a configured layout, recalled and not
  read again for this ADR.
- [CSS Scoping: `::slotted()`](https://drafts.csswg.org/css-scoping/#slotted-pseudo): a rule of
  the page wins over a rule of the shadow root for a slotted element.
- A trial on 2027-01-01 in Chromium, Firefox, and WebKit: rules in a stylesheet of the shadow root
  place slotted elements the same in the three, and a width in the CSS of the page wins.

## Consequences

- Positive:
  - an arrangement is written once and works in an area of its own and in every container (G-9);
  - the page keeps full control of its own elements;
  - an application loads only the layouts it imports.
- Negative / trade-offs:
  - a layout takes two things to know, the element and the property;
  - a misspelled or missing import shows as content without an arrangement, not as an error;
  - every design needs an entry and a specification for a layout that it does not draw;
  - a child that no slot takes, such as one deeper in the tree, is not arranged.
- Follow-ups:
  - further layouts, such as columns or a grid;
  - whether an application may register a layout manager of its own.

## Enforcement

The tests come with the first layout and cite this ADR:

- `test/layouts.browser.test.ts`, in Chromium, Firefox, and WebKit, checks:
  - the element, a dialog, and a tab with `layout` place the same children the same way (clauses 2
    and 3);
  - the children keep their attributes (clause 5) and their order for the keyboard (clause 6);
  - the places are equal in every design and without one (clause 7);
  - a child that is added or changed is placed anew (clause 8).
- `test/architecture.test.ts`: a layout manager lies in `components/shared/layouts/`, and each has
  its element (clauses 1 and 2).
