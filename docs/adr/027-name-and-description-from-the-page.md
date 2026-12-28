# ADR 027: Name and description from the page
Status: accepted (2026-12-28)

Most components have their control in their shadow root: the input of a field, the combobox of a select, the radiogroup of a segmented button.
An `aria-label`, `aria-labelledby` or `aria-describedby` on the element reached only the element, not the control, and an id of the page cannot be
named from inside a shadow root. So a field without `label` had no accessible name, whatever its `aria-label` said (issue #23), and a page could
not describe a control by a text beside it, for example why it is disabled (issue #26).

## Decisions
- **The element passes its ARIA on.** `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-description` on the element reach the control
  in its shadow root. Each component names its controls in `ariaTargets()`; `FacetElement` applies them after every update
  (`components/shared/aria.ts`). Checkbox, switch and icon button are the control themselves and need nothing.
- **Element reflection.** The elements of the page named by `aria-labelledby` and `aria-describedby` are looked up in the tree of the element and set
  as `ariaLabelledByElements` and `ariaDescribedByElements` of the control, which may refer to elements of a shadow-including ancestor tree.
  `aria-label` and `aria-description` become hidden elements in the shadow root, `host-label` and `host-description`, referred to the same way:
  so an `aria-label` of the control's own, such as the one of a button, stays, and the description is read after the supporting text, which an
  `aria-description` would not be, as `aria-describedby` goes before it. A browser without element reflection (before Chrome 135, Firefox 136, Safari 16.4)
  keeps the behavior from before.
- **A visible label wins.** A component with `label` is named by it, as before; `aria-label` and `aria-labelledby` are used only without one.
  As on a native element, `aria-labelledby` goes before `aria-label`, and `aria-describedby` before `aria-description`.
- **Own parts first.** The description from the page comes after the supporting text, the error or the counter of the component, which are still read.
  A name from the page keeps the part of the name that is the component's own, such as "Start date" of the inputs of the date range field or
  "Choose file" of the button of the file field.
- **Changes follow.** The element watches its four attributes and renders again when they change. While an id it names has no element yet, it
  watches its tree and applies again when one is added.
- **Before every update, back to the template.** What was applied is taken back before the element renders, and what the template had written is
  written again: Lit writes only attributes whose value changed, and would otherwise keep what was applied. The templates write `aria-labelledby="label"`
  only when there is a label.
- **No label, no room for it.** Without `label`, the label part is empty: no star of `required`, and in Material the text of a field stands in the
  middle, as in a field of Material 3 without label. Compact and Carbon already left out the room of an empty label.
- **Popups too.** The list of options of select and option field and the menu take the name, also while they are closed.

## Decided later
The segmented button has no `supporting` (issue #26, optional; decided in issue #29): neither Material 3 nor Carbon shows a supporting text below
a segmented button or a content switcher, and Compact follows them. `aria-describedby` with the id of a text of the page describes it,
where the page places that text. Its documentation shows how.

## Tests
`test/aria.browser.test.ts` reads the accessibility tree of Chromium (`Accessibility.getFullAXTree`) for 24 components, in every design:
name and description from `aria-labelledby` and `aria-describedby`, from `aria-label` and `aria-description`, a visible label with the supporting text,
and changes of the attributes, of `label` and of the page. Firefox and WebKit have no such access to their accessibility tree: there the test checks
that the elements of the page reach the control by element reflection, in every design.

## Consequences
- A field can stand in a row of a settings list without a label above it, named by the text of the row through `aria-labelledby`.
- Every update of a component with targets costs a look-up of its ARIA attributes.
