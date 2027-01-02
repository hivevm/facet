# CMP-field-by-type: `h5-field` creates the field of its type, for forms built from data

- **Status:** 🟡 proposed
- **Date:** 2027-01-02
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/controls/field/`, `components/controls/fields.md`, `catalog/generate.ts`, `docs/GLOSSARY.md`, a new field or area, a new property of a field or area

## Context

Some forms are not written but built from data: a list of entries, each with a type, a name, and a
label. An application with such a form has to choose the tag for each type, create the element, and
set its properties. It also has to know where each field keeps its value: `value`, `start` and
`end`, `values`, `file`, or `files`. Every such application writes the same table.

The fields keep a tag each ([CMP-fields-on-one-base §1](CMP-fields-on-one-base.md)), since their
values, their ARIA, and their pickers differ. What is missing is a thin element on top. Four forces
shape it:

- **The form.** A field must take part in the form as a native control does (G-2). A
  form-associated element in the shadow root of another element does not belong to the form outside.
- **The page.** `::part()` and ids reach no further than one shadow root. A field inside another
  one would lose its parts and its references.
- **The size.** An application must load only the fields it uses. The calendar or the color picker
  must not come with a text field.
- **The trust.** The specification trusts the application, but not the data it hands over. An entry
  must not be able to create any element or to set `innerHTML`.

## Decision

We will offer `h5-field`, an element that creates the component of its `type` as its child and
passes its properties on.

1. **Component.** `h5-field` must lie in `components/controls/field/`, with the entry point `field`,
   in the group fields of [CMP-control-groups §6](CMP-control-groups.md). It stands for every field,
   so its name says no type. It has no behavior, role, or look of its own, and no entry in a
   design.
2. **Types.** `type` names a component that has `label`, `supporting`, `error`, and `required`:

   | `type` | Component | `value` |
   |---|---|---|
   | `text`, `number`, `date`, `time`, `color` | `h5-field-<type>` | a string, as the field has it |
   | `date-range` | `h5-field-date-range` | `{ start, end }` |
   | `option`, `select`, `area-chip` | `h5-field-option`, `h5-select`, `h5-area-chip` | a string; several values: a list of strings |
   | `file` | `h5-field-file` | a `File` or `null` |
   | `area-text`, `area-radio` | `h5-area-text`, `h5-area-radio` | a string |
   | `area-checkbox` | `h5-area-checkbox` | a list of strings |
   | `area-file` | `h5-area-file` | a list of `File` |

   Without `type`, it is `text`. For any other `type`, the element must stay empty and name the type
   in the console. It must never make a tag name out of `type`.
3. **The child.** The component must be the one child of `h5-field` in the page, not in a shadow
   root. So it belongs to the form, and the page reaches its parts. `h5-field` itself is not part of
   the form. The application must give it no children.
4. **Import.** `h5-field` must import no field. The application imports each component it uses, such
   as `@hivevm/facet/field-date`. Until the component of its type is imported, `h5-field` stays
   empty. It creates the component once it is there.
5. **Properties.** `h5-field` has `type`, `name`, `label`, `supporting`, `error`, `required`,
   `disabled`, `value`, `options`, and `settings`. It must pass a change on at once, so that a
   form sent in the same task sends the new value.
   - `options` is a list of `{ value, label, group, disabled }`. `h5-field` writes it as
     `<option>` and `<optgroup>` into the component, with the label as text.
   - `settings` is an object with the other properties of the component, such as
     `{ min: 0, step: 5 }` or `{ multiple: true }`.
   - `options` and `settings` are properties only, without an attribute.
6. **Only what is declared.** `settings` must set only a property that the component declares as
   its own public one. It must ignore every other name, such as `innerHTML`, `onclick`, or
   `style`, and every name that clause 5 lists.
7. **Value.** Reading `value` must give the value of the component as it is now, in the form of
   clause 2.
   - A value of the wrong kind counts as none.
   - The order in which `type`, `settings`, `options`, and `value` are set must not matter.
   - The attribute `value` is the initial value of a type with one string, and a reset of the form
     returns to it. For the other types, a reset empties the value.
8. **Events.** The events of the component bubble through `h5-field`, such as `input` and
   `change`. `h5-field` must fire none of its own, so that each is heard once. In a listener,
   `value` of `h5-field` must already be the new one.
9. **Another type.** A change of `type` must replace the component. The value stays where the new
   type takes its kind, and is empty otherwise.
10. **The component itself.** The property `control` gives the component, or `null` while there is
    none. `focus()` must go to it. What `h5-field` does not pass on, such as `reportValidity()`, is
    called on `control`.
11. **In a layout.** `h5-field` is a block, as wide as its container lets it be, and the component
    fills it. So `columns`, `anchor`, and the like stand on `h5-field`.
12. **A hand-written form.** The documentation must recommend the component itself, such as
    `h5-field-date`, where a form is written by hand.

**Out of scope:**
- a whole form from a schema, such as `<h5-form>`, and the reading of JSON Schema;
- checkbox and switch, which have no `label`, `supporting`, or `error` of their own, and so also a
  value that is true or false;
- segmented button and sliders, for the same reason;
- types that an application adds.

## Latitude

None.

## Alternatives considered

- **One element that implements every type.** [CMP-fields-on-one-base](CMP-fields-on-one-base.md)
  names why not: other values, other ARIA, and every picker in every application.
- **A function instead of an element**, such as `createField({ type, … })`. It is smaller. But
  React, Vue, Angular, and Svelte place elements in their templates, and a change of the data would
  be the application's work again.
- **Only a table in the README**, from types to tags. Nothing to maintain. Yet the forms of the
  values, the order of setting, and the filter of clause 6 stay with every application.
- **The component in a shadow root.** The element could then have children of its own. But it would
  have to repeat form value, validity, reset, and labels, and the page would lose `::part()`.
- **`display: contents` on `h5-field`**, so that the component stands in the layout itself. The
  layouts leave such an element out, and its child would not be theirs.
- **`h5-field` loads the component by itself**, with a dynamic import. Each field would appear
  later, and every bundler would have to pack all of them.
- **Every attribute passed on**, such as `min="0"`. It reads well in HTML, but data comes as
  properties. It would also need a rule for each attribute that both elements have, such as `id`,
  `class`, or `aria-label`.
- **Only the types with one string value**, the first idea. Forms from data have lists of options
  and files as well, and each application would write the rest of the table again.
- **Checkbox and switch as types.** They need a label around them and have no place for an error.
  That is a decision of its own. Until then, a checkbox area with one option stands in.

## Sources / Prior art

- The bindings of the fields and areas in `components/`, read on 2027-01-02: their properties, how
  they read `<option>`, and when they give the form their value.
- The HTML standard on form-associated custom elements: the form owner is an ancestor in the same
  tree. Recalled, not verified.
- Libraries that build forms from JSON Schema map a type to a component in the same way. Recalled,
  not verified.

## Consequences

- Positive:
  - a form from data needs one tag, and no table from types to tags in the application;
  - form value, validity, keys, and ARIA stay those of the component (G-2, G-3);
  - an application still loads only the fields it imports;
  - a new look or a new design needs nothing for `h5-field`.
- Negative / trade-offs:
  - there are two ways to write a field, and the documentation has to say when to take which;
  - TypeScript checks `value` and `settings` only as far as `type` is known, less than with the
    component itself;
  - a forgotten import shows as an empty place;
  - a new field or area needs a row in the table of clause 2;
  - a selector such as `form > h5-field-text` does not match a component inside `h5-field`.
- Follow-ups:
  - whether true or false becomes a type;
  - whether an application can add types of its own.

## Enforcement

New tests in `test/field.test.ts` will cite this ADR:

- each type creates its component, and an unknown one none (clause 2);
- value, options, and settings reach the component in any order, and a foreign property such as
  `innerHTML` does not (clauses 5 to 7);
- an event is heard once, with the new value (clause 8);
- a change of the type replaces the component (clause 9).

`test/forms.browser.test.ts` will check in Chromium, Firefox, and WebKit that a form sends, checks,
and resets a field of each type like the component alone. `test/architecture.test.ts` will check
clause 4, that `h5-field` imports no field. It will also check that every component that has the
four properties of clause 2 is in the table.
