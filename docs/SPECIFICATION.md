# Specification — Facet

> The **specification** of this project: the problem it solves, where it is going, and what has to
> be true for it to have succeeded, written in the vocabulary of [`GLOSSARY.md`](GLOSSARY.md). It
> is the **constitution**: every Architecture Decision Record in [`adr/`](adr/) derives from it and
> must not contradict it
> ([NUC-decisions-are-proposed-then-accepted §7](adr/NUC-decisions-are-proposed-then-accepted.md)).

## Problem

A web application needs the same components again and again: buttons, fields, pickers, menus,
lists, dialogs. Writing them well is expensive. Each must work with the keyboard and a screen
reader, take part in a form, speak the language of the page, and look like the rest of the
application. Libraries that solve this are bound to one application framework or to one design
system: an application that changes either rewrites its components, and one that needs a dense
look for a workspace, rather than the airy look of a consumer app, finds little. Libraries that are
bound to neither ship no design at all, and leave every look to each project.

The applications of hivevm (such as Brood) need such components now, in a dense look, without an
application framework of their own.

## Mission

Facet is a framework that defines what accessible components do, as custom elements that work in
any application framework or none. A design plugs into it and defines how they look; an
application installs one of Facet's designs, derives or builds its own, or uses none.

## Vision

The framework holds what is the same in every design: the behavior and state of each component,
its binding with the keyboard, focus, and ARIA, and its neutral presentation, the shape and
arrangement of its parts, containers and layouts among them. A part that several components
need is built once in the framework, also where no application uses it on its own.

An application imports its components from the framework, which registers their tags, and
installs one design once. The design runs across every component as a plugin: per component its
styles, icons and options, its design specification, and its theme. Every component behaves the same
with every design: the same tags, properties, events, keys, and form values. Changing the design
changes the one line that installs it, not the rest of the code. A project gives one component a
look of its own, derives a design from one of Facet's, builds its own outside Facet, or installs
none and styles the headless components itself.

## Strategy

- Separate what a component does from how it looks: the framework holds one behavior without Lit
  and without the DOM, one binding to the element, and one frame for the neutral presentation; a
  design adds one entry per component and its theme. The framework is a package of its own, and
  every design, Facet's own included, builds on its public entry points.
- Describe each component in a specification of JSON (anatomy, states, measurements, colors), from
  which the catalog, the documentation, and the tests read.
- Build on the platform: custom elements with Lit, native elements first (`<dialog>`, popovers,
  `<input>`), form association through `ElementInternals`, current browsers only.
- Check what can be checked automatically: behavior and specification in every push, the bindings
  in Chromium, Firefox, and WebKit, axe-core, forced colors, and screen readers, with every design
  and without one.
- Ship from GitHub releases: the framework's package, one package per design, and a bundle for the
  browser without a bundler.

## Goals / Success Criteria

1. **G-1** — When an application imports a component from the framework, the component registers
   its tag `h5-<name>`, with the same properties and events whichever design the application
   installs.
2. **G-2** — When a component that holds a value sits in a `<form>`, the form submits, resets,
   and validates it as it does a native control.
3. **G-3** — When a component is operated with the keyboard alone, every action it offers is
   reachable, and its roles, names, and states follow the ARIA Authoring Practices.
4. **G-4** — When a page sets `lang`, the texts a component writes are in that language where the
   project has defined it, and in English otherwise.
5. **G-5** — When a project replaces a design's theme file, every component of that design takes
   the new colors, without a change to a component.
6. **G-6** — When a release is tagged, it carries the framework's package file, per design the
   package file and the browser bundle, the browser bundle without a design, each also under a name
   without the version, and `SHA256SUMS`.
7. **G-7** — When a project uses no bundler, the browser bundle of a design runs from plain
   `<script type="module">` imports.
8. **G-8** — When a project builds a design of its own on the framework's package alone, without a
   change to Facet, its components have the same tags, properties, events, keys, and form values
   as those of Facet's designs.
9. **G-9** — When an application arranges components with Facet's layout components, the
   arrangement is the same in every design; only sizes, spacing, and colors follow the design.
10. **G-10** — When an application installs no design, every component renders, with every part
    named for `::part()`, and keeps its behavior, keyboard, form value, and ARIA.
11. **G-11** — When a project replaces the entry of one component in a design, that component
    takes the new look, and every other component keeps the design's.

## Quality Goals

- **Q-1** — Accessibility: every component meets WCAG 2.2 level AA in every design, theme,
  light and dark, and stays usable in forced colors. Without a design, every criterion but
  contrast holds, and contrast is the project's. Measured by the contrast tests of the themes,
  axe-core with no violation on a page with every component, and the screen reader items.
- **Q-2** — Consistency across designs: behavior, binding, properties, events, and keys are one
  implementation in the framework; a design holds no logic. Measured by the layer test of the
  architecture: every import follows the direction of the layers, the framework imports no design,
  no behavior uses Lit or the DOM, and only the framework registers tags.
- **Q-3** — Portability: the components run in current Chromium, Firefox, and WebKit, in any
  application framework or none. Measured by the browser tests in all three engines.
- **Q-4** — Maintainability for agents and humans: a component's parts are found by its folder,
  and its documentation, catalog page, and tests come from its specification. Measured by the
  schema test of every specification.

## Non-Goals

- No wrappers for application frameworks (React, Vue, Angular, Svelte components): the README
  shows how to use the custom elements in each.
- No support for browsers older than the current versions.
- No pixel-exact copy of a design system's own implementation; a design follows its specification
  in measurements, colors, and states.
- No page structure: title, landmarks, headings, and the order of content are the
  application's. Facet's layout components arrange components within it.
- No server-side rendering for now.

## Constraints

- TypeScript and Lit; Bun builds, tests, and runs the catalog.
- The license is Apache-2.0; every dependency in a package must be compatible with it.
- Design systems by others (Material 3, Carbon) are followed by their public specifications; their
  names are used to describe, not to brand.
- One maintainer, who works with coding agents.

## Threats & Forbidden Actions

- **Assets:** the integrity of the packages and bundles that applications install; the data an
  application shows in or enters through the components.
- **Actors and trust boundaries:** the application is trusted, the data it hands to a component
  is not; a component crosses no network boundary itself. Releases cross to GitHub, where a tag
  starts the build.
- A component shall never render data it is given as HTML; text is text.
- A component shall never load code, fonts, or styles from another origin at run time.
- A release shall never ship a file whose checksum `SHA256SUMS` does not list.

## Assumptions

- The applications that use Facet run in current browsers on desktop and mobile.
- Lit stays maintained and compatible with the standards of custom elements.
- A design's public specification (Material 3, Carbon) stays available as the reference.
- The tag prefix `h5-` does not collide with another library on the same page.
