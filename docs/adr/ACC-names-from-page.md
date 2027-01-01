# ACC-names-from-page: A component's control takes its name and description from the page

- **Status:** 🟢 accepted
- **Date:** 2026-12-28
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/shared/aria.ts`, `components/shared/facet-element.ts`, `test/aria.browser.test.ts`, every component whose control is in its shadow root

## Context

Most components have their control in their shadow root: the input of a field, the combobox of a
select, the radiogroup of a segmented button. An `aria-label`, `aria-labelledby`, or
`aria-describedby` on the element reaches only the element, not the control, and an id of the page
cannot be named from inside a shadow root. So a field without `label` had no accessible name,
whatever its `aria-label` said (issue #23), and a page could not describe a control by a text
beside it, for example why it is disabled (issue #26).

WCAG 4.1.2 asks for a name of every control
([ACC-wcag-in-the-framework](ACC-wcag-in-the-framework.md)), and G-3 asks that names follow the
ARIA Authoring Practices.

## Decision

We will pass the ARIA name and description that a page gives an element on to the control in its
shadow root, by element reflection.

1. **The element passes its ARIA on.** `aria-label`, `aria-labelledby`, `aria-describedby`, and
   `aria-description` on the element reach the control in its shadow root. Each component names
   its controls in `ariaTargets()`; `FacetElement` applies them after every update
   (`components/shared/aria.ts`). Checkbox, switch, and icon button are the control themselves
   and need nothing.
2. **Element reflection.** The elements of the page that `aria-labelledby` and
   `aria-describedby` name are looked up in the tree of the element and set as
   `ariaLabelledByElements` and `ariaDescribedByElements` of the control, which may refer to
   elements of a shadow-including ancestor tree.
   - `aria-label` and `aria-description` become hidden elements in the shadow root,
     `host-label` and `host-description`, referred to the same way. So an `aria-label` of the
     control's own, such as the one of a button, stays; and the description is read after the
     supporting text, which an `aria-description` would not be, as `aria-describedby` goes
     before it.
   - A browser without element reflection (before Chrome 135, Firefox 136, Safari 16.4) keeps
     the behavior without it.
3. **A visible label wins.** A component with `label` is named by it; `aria-label` and
   `aria-labelledby` are used only without one. As on a native element, `aria-labelledby` goes
   before `aria-label`, and `aria-describedby` before `aria-description`.
4. **Own parts first.** The description from the page comes after the supporting text, the error,
   or the counter of the component, which are still read. A name from the page keeps the part of
   the name that is the component's own, such as "Start date" of the inputs of the date range
   field or "Choose file" of the button of the file field.
5. **Changes follow.** The element watches its four attributes and renders again when they
   change. While an id it names has no element yet, it watches its tree and applies again when one
   is added.
6. **Before every update, back to the template.** What was applied is taken back before the
   element renders, and what the template had written is written again: Lit writes only
   attributes whose value changed, and would otherwise keep what was applied. The templates write
   `aria-labelledby="label"` only when there is a label.
7. **No label, no room for it.** Without `label`, the label part is empty: no star of
   `required`. In Material the text of a field then stands in the middle, as in a field of
   Material 3 without a label; Compact and Carbon leave out the room of an empty label.
8. **Popups too.** The list of options of select and option field, and the menu, take the name,
   also while they are closed.
9. **No supporting text on a segmented button.** The segmented button has no `supporting`
   (issue #29): neither Material 3 nor Carbon shows a supporting text below a segmented button or
   a content switcher, and Compact follows them. `aria-describedby` with the id of a text of the
   page describes it, where the page places that text. Its documentation shows how.

**Out of scope:** the page's own labels and texts, which the project writes
([ACC-wcag-in-the-framework §3](ACC-wcag-in-the-framework.md)).

## Latitude

None.

## Alternatives considered

- **Only `label`** — a component named only by its visible label. A field in a row of a settings
  list, named by the text of the row, would have no name, or a label above it that the layout does
  not want.
- **Copy the attributes onto the control** — `aria-labelledby` with ids of the page does not
  cross a shadow root, so copied ids name nothing.
- **`aria-description` on the control** — it would be read before the supporting text, as
  `aria-describedby` goes before it; a hidden element referred to by reflection keeps the order.
- **A supporting text on the segmented button** — asked in issue #26 as optional. Neither design
  system shows one, so the page places its text and names it by `aria-describedby`.

## Sources / Prior art

- ARIA element reflection, MDN:
  [ariaLabelledByElements](https://developer.mozilla.org/en-US/docs/Web/API/Element/ariaLabelledByElements).
- [Accessible Name and Description Computation 1.2](https://www.w3.org/TR/accname-1.2/).
- [Material 3 segmented buttons](https://m3.material.io/components/segmented-buttons),
  [Carbon content switcher](https://carbondesignsystem.com/components/content-switcher/usage/).
- Issues #23, #26, #29.

## Consequences

- Positive: a field can stand in a row of a settings list without a label above it, named by the
  text of the row through `aria-labelledby`; a page can say why a control is disabled.
- Negative / trade-offs: every update of a component with targets costs a look-up of its ARIA
  attributes. axe-core does not read element reflection, so it reports a field named by
  `aria-label` alone wrongly ([ACC-checked-by-tools §6](ACC-checked-by-tools.md)). Guidepup's
  virtual screen reader does not read it either
  ([ACC-checked-by-tools §20](ACC-checked-by-tools.md)).
- Follow-ups: none.

## Enforcement

`test/aria.browser.test.ts` reads the accessibility tree of Chromium, in every design and without
one:

- The test that cites this ADR for 26 components checks name and description from
  `aria-labelledby` and `aria-describedby` of the page (clauses 1, 2).
- The test that cites this ADR for the segmented button checks a disabled one described by the
  reason from the page (clause 9).
- Further tests of the file check:
  - name and description from `aria-label` and `aria-description`;
  - a visible label with the supporting text;
  - popups open and closed;
  - changes of the attributes, of `label`, and of the page (clauses 2 to 8).

Firefox and WebKit have no such access to their accessibility tree. There the test checks that the
elements of the page reach the control by element reflection, in every design and without one.
