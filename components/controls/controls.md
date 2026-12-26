## Purpose
Controls that are neither an action nor a value control alone, for now: the chip, which is an action, a filter or an entered value
by its properties, and the badge, which marks another component. See ADR 015.

## In common
- **Chip.** Without further properties a small button, with `selectable` on or off and part of the form, with `removable` an entered value with a button that removes it.
- **Badge.** Shows that there is something new, or how much. It takes no input, is not part of the form and reports nothing.

## Builds on
The chip on `ControlElement` in `components/shared/control-element.ts` and the toggle of checkbox and switch (`ToggleBehavior`), the badge on `FacetElement`.
