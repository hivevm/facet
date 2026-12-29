# Spec: Designs as plugins of the framework

## Problem

An application that uses Facet installs the package of one design and imports every component
from it. The design sits on top: each of its renderers subclasses the binding and registers the
tag. A project cannot use the components without a design, cannot give one component a look of its
own without a subclass, cannot derive a design from another, and cannot build a design outside
Facet, because the parts a design needs are not public.

## Solution

An application imports its components from the framework, which registers their tags. Apart from
it, the application loads one design and installs it once. The design plugs into every component
with an entry per component: its styles, its purely visual markup, its icons, and its options.
Without a design, every component renders headless: the markup of its binding and frame, every
part named, no colors but `currentColor` and the system colors. A project replaces the entry of
one component by composing a new design object, derives a design from one of Facet's, or builds
its own. The theme of a design and its presets switch at run time, as today.

## Existing behaviour

- Every component has a behavior, a binding, and a renderer per design. The renderer subclasses
  the binding, adds styles and options, and registers the tag. Nine renderers add markup of their
  own; most add only styles, icons, and the looks of pickers.
- The catalog, the browser tests, and the packages load one design by importing all of its
  renderers.
- What must stay: every tag, property, event, key, form value, ARIA name, and look of today. A
  component that has moved must look and behave in each design exactly as before.
- The suite pins it: the behavior tests, the specification tests (same tags and class names in
  every design), the layer test, the browser tests in three engines (forms, ARIA names, read-only,
  keys, forced colors, axe-core), and the measurements of the catalog. They stay green after every
  ticket, unchanged apart from how a page installs its design.
- Migration: components move one category at a time. Until the last has moved, a design consists
  of the entries of the moved components and the renderers of the others, and both register their
  tags as before from the point of view of an application. The packages change only in the last
  tickets.

## Goals served

- G-1, G-8, G-10, G-11 of the specification draft; G-2 to G-5 and G-7 stay met.
- Q-1 (headless keeps every criterion but contrast), Q-2 (only the framework registers tags, a
  design holds no logic), Q-3, Q-4.

## User stories

1. As an application developer, I want to import the components from the framework and install
   one design once, so that the design appears in one line of my code.
2. As an application developer, I want the components to work without a design, so that I can
   style them myself through their parts.
3. As an application developer, I want to give one component a look of my own while I keep the
   rest of a design, so that I need no subclass and no fork.
4. As a design author, I want to derive a design from one of Facet's and change only what
   differs, so that I do not copy a whole design.
5. As a design author outside Facet, I want every part that Facet's own designs use, so that my
   design is as complete as theirs.
6. As a user of an application, I want every component to look and behave as before, so that the
   change is invisible to me.
7. As a maintainer, I want the layer test to fail when a design registers a tag or holds logic it
   can see, so that the split stays.

## Implementation decisions

- The framework keeps one registry of the installed design. Installing a design a second time
  fails. Installing none is allowed.
- Each binding names its component, takes its entry from the installed design when it renders,
  and falls back to the headless rendering when there is none. Its styles are the frame plus the
  entry's styles; its icons and options come from the entry.
- A design entry is a plain object: styles, icons, options, and, for the components that draw
  markup of their own, a template function. A design is an object of entries, its looks, and its
  theme files. Replacing an entry is object composition.
- The framework registers each tag from the component's entry point of the framework. The
  behavior and the binding stay entry points that register no tag.
- The tracer bullet settles the exact form of an entry and of the call that installs a design,
  as ARCH-framework-and-designs leaves it to the first component that moves. Later tickets copy it.
- Renderers that hold structure that every design draws the same move it into the component's
  frame while they move.
- Every file of a design lives in its package, a workspace of the repository
  (ARCH-framework-and-designs §9). Ticket 13 moves them after the actions, so that the other
  categories move in the new layout; until then they stay under the components.
- The catalog installs the design of its page instead of importing renderers. Each page keeps one
  design, so the catalog switches the design by loading another page, as today.

## Testing decisions

- The browser tests keep their seam, a page per design opened by the shared helper. The helper
  gains a page without a design, so every browser test can also run headless.
- The specification test keeps comparing tags and class names across designs, and adds the
  headless rendering.
- The layer test gains: only the framework registers tags; a design entry imports only the
  framework's public parts and its own design. It flips once the last component has moved.
- A behavior test of the registry: installing twice fails; an entry replaced by composition
  reaches its component and no other.
- The measurements of the catalog compare each moved component with its specification, as now.

## Out of scope

- Layout components, which a spec of their own plans.
- The audit of which components become internal, and of logic or structure hidden in renderers
  beyond what a ticket meets on its way.
- A change of the design at run time, or a design per part of a page.
- Loading a design's entries lazily per component.

## ADR impact

- Binding: ARCH-framework-and-designs, DSGN-designs-share-one-interface,
  OPS-framework-and-design-packages, ACC-wcag-in-the-framework (proposed, reviewed by the
  maintainer), and the ADRs in force on the paths each ticket touches: ARCH-views-render-into-host,
  ARCH-texts-and-languages, ARCH-spec-in-json, CMP-component-categories, CMP-fields-share-anatomy,
  DSGN-themes-and-presets, DSGN-compact-for-workspaces, ACC-names-from-page,
  ACC-checked-by-machines,
  OPS-release-assets, OPS-tests-in-two-gate-jobs.
- No new ADR before the tracer bullet: the form of an entry and of the installation is left to it
  by ARCH-framework-and-designs. If the tracer bullet finds that the form constrains later choices
  more than an interface does, it proposes an ADR before the second ticket.
- OPS-release-assets needs a successor for the framework's package file and the headless bundle;
  the packaging ticket proposes it.
