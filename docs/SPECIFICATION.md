# Specification — Facet

> The **specification** of this project: the problem it solves, where it is going, and what has to
> be true for it to have succeeded, written in the vocabulary of [`GLOSSARY.md`](GLOSSARY.md). It
> is the **constitution**: every Architecture Decision Record in [`adr/`](adr/) derives from it and
> must not contradict it
> ([NUC-decisions-are-proposed-then-accepted §7](adr/NUC-decisions-are-proposed-then-accepted.md)).

## Problem

A web application needs the same controls again and again: buttons, fields, pickers, menus,
lists, dialogs. Writing them well is expensive. Each must work with the keyboard and a screen
reader, take part in a form, speak the language of the page, and look like the rest of the
application. Libraries that solve this are bound to one framework or to one design system: an
application that changes either rewrites its controls, and one that needs a dense look for a
workspace, rather than the airy look of a consumer app, finds little.

The applications of hivevm (such as Brood) need such controls now, in a dense look, without a
framework of their own.

## Mission

Facet gives web applications accessible controls as custom elements that work in any framework,
or none, and look like the design the application chooses.

## Vision

An application picks a design (Material 3, a compact design for workspaces, or Carbon) and
installs its package. Every control it imports behaves the same in every design: the same tags,
properties, events, keys, and form values. Changing the design is a change of the package, not
of the code. A project that wants its own look builds a design on the same behavior.

## Strategy

- Separate what a component does from how it looks: one behavior without Lit and without the DOM,
  one binding to the element, and one renderer per design.
- Describe each component in a specification of JSON (anatomy, states, measurements, colors), from
  which the catalog, the documentation, and the tests read.
- Build on the platform: custom elements with Lit, native elements first (`<dialog>`, popovers,
  `<input>`), form association through `ElementInternals`, current browsers only.
- Check what can be checked automatically: behavior and specification in every push, the bindings
  in Chromium, Firefox, and WebKit, axe-core, forced colors, and screen readers.
- Ship from GitHub releases: one package per design, and a bundle for the browser without a
  bundler.

## Goals / Success Criteria

1. **G-1** — When an application imports a component of a design's package, the component
   registers its tag `h5-<name>`, and the same tag exists with the same properties and events in
   every design.
2. **G-2** — When a component that holds a value sits in a `<form>`, the form submits, resets,
   and validates it as it does a native control.
3. **G-3** — When a component is operated with the keyboard alone, every action it offers is
   reachable, and its roles, names, and states follow the ARIA Authoring Practices.
4. **G-4** — When a page sets `lang`, the texts a component writes are in that language where the
   project has defined it, and in English otherwise.
5. **G-5** — When a project replaces a design's theme file, every component of that design takes
   the new colors, without a change to a component.
6. **G-6** — When a release is tagged, it carries per design the package file, the browser bundle,
   both also under a name without the version, and `SHA256SUMS`.
7. **G-7** — When a project uses no bundler, the browser bundle of a design runs from plain
   `<script type="module">` imports.

## Quality Goals

- **Q-1** — Accessibility: every component meets WCAG 2.2 level AA in every design, theme,
  light and dark, and stays usable in forced colors. Measured by the contrast tests of the themes,
  axe-core with no violation on a page with every component, and the screen reader items.
- **Q-2** — Consistency across designs: behavior, binding, properties, events, and keys are one
  implementation; a renderer holds no logic. Measured by the layer test of the architecture:
  every import follows the direction of the layers, no behavior uses Lit or the DOM, and only
  renderers register tags.
- **Q-3** — Portability: the components run in current Chromium, Firefox, and WebKit, in any
  framework or none. Measured by the browser tests in all three engines.
- **Q-4** — Maintainability for agents and humans: a component's parts are found by its folder,
  and its documentation, catalog page, and tests come from its specification. Measured by the
  schema test of every specification.

## Non-Goals

- No framework wrappers (React, Vue, Angular, Svelte components): the README shows how to use the
  custom elements in each.
- No support for browsers older than the current versions.
- No pixel-exact copy of a design system's own implementation; a design follows its specification
  in measurements, colors, and states.
- No application layout or page structure: title, landmarks, headings, and the order of content
  are the application's.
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
