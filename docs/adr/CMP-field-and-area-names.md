# CMP-field-and-area-names: A field is named field-, an area area-, then what it takes

- **Status:** 🟢 accepted
- **Date:** 2026-12-26
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/controls/field-*/`, `components/controls/area-*/`, `designs/*/controls/field-*`, `designs/*/controls/area-*`, `test/field-*.test.ts`, `test/area-*.test.ts`, the tags, entry points, and classes of the fields and areas, a new field or area

## Context

Among the controls, the catalog shows two groups, fields and areas
([CMP-categories-by-purpose §6](CMP-categories-by-purpose.md)). A reader and an agent must find a
component and its kin by its name and folder (Q-4). The tag is the same in every design (G-1).

Names such as `h5-text-field`, `h5-combobox`, `h5-text-area`, and `h5-checkbox-group` did not
show the group. Which components belonged together could only be read in the catalog. A name
that starts with its group shows it, and sorts the kin next to each other.

## Decision

We will name every field `field-` and every area `area-`, followed by what it takes, in every
place the component has a name.

1. **Prefix.** The name of a field must begin with `field-`, that of an area with `area-`,
   followed by what it takes:

   | Before | Now |
   |---|---|
   | `h5-text-field` | `h5-field-text` |
   | `h5-number-field` | `h5-field-number` |
   | `h5-combobox` | `h5-field-option` |
   | `h5-date-field` | `h5-field-date` |
   | `h5-date-range-field` | `h5-field-date-range` |
   | `h5-time-field` | `h5-field-time` |
   | `h5-color-field` | `h5-field-color` |
   | `h5-file-field` | `h5-field-file` |
   | `h5-text-area` | `h5-area-text` |
   | `h5-file-area` | `h5-area-file` |
   | `h5-chip-area` | `h5-area-chip` |
   | `h5-checkbox-group` | `h5-area-checkbox` |
   | `h5-radio-group` | `h5-area-radio` |

   A new field or area must get a name of this kind.
2. **Completely.** The name must hold in every place:
   - the folder `components/controls/<name>` and its description `<name>.md`;
   - the entry point `@hivevm/facet/<name>`;
   - the page of the catalog `<name>.html`;
   - the test `test/<name>.test.ts`;
   - the classes, for example `FieldTextElement`, `FieldTextBehavior`, and `H5FieldText`.

   The old names are gone.
3. **Names in words.** The catalog and the documentation follow the tags where they differed:
   - the combobox is the **option field**;
   - the checkbox group is the **checkbox area**;
   - the radio group is the **radio area**.

   The other names already fit, such as text field and text area. The input of the option field
   keeps `role="combobox"`, which is what it is to a screen reader. Texts written before the
   rename keep the names they were written with.
4. **Other controls.** The controls in no group, such as select, checkbox, switch, and slider,
   keep their names.

**Out of scope:** which component is a field and which an area, which
[CMP-categories-by-purpose §6](CMP-categories-by-purpose.md) decides; the prefix `h5-` of every
tag, which [DSGN-designs-share-one-interface](DSGN-designs-share-one-interface.md) decides.

## Latitude

None.

## Alternatives considered

- **The names as they were, `<what>-field` and `<what>-group`** — the usual order in English and
  in other libraries. The group of a component could not be read from its tag, and kin were not
  next to each other when sorted.
- **`combobox` kept as the name of the option field** — the name of its ARIA role. It names how
  the field works, not what it takes; the role stays on its input.

## Sources / Prior art

- HTML, valid custom element names:
  [the specification](https://html.spec.whatwg.org/multipage/custom-elements.html#valid-custom-element-name).
- Carbon and Material name their inputs by what they take (text input, number input, date
  picker); the prefix of the group is Facet's own.

## Consequences

- Positive: the group of a component can be read from its tag. Sorted by name, the fields and the
  areas stand next to each other in folders, tests, and the list of entry points.
- Negative / trade-offs: the rename broke every application of its time. Tags, entry points, and
  class names changed, and the old ones are gone.
- Follow-ups: none.

## Enforcement

`test/architecture.test.ts`, "the tag of a component registers h5-<folder> as H5<Name> …", checks
clause 2. Each tag is `h5-<folder>` and its class `H5<Name>`, and every design has an entry under
that name and no other. A renamed field or area is thus renamed in its folder, tag, class, every
design, and the catalog at once.

**Not mechanically decidable:** whether a new control is a field, an area, or neither, and so
which name it takes. The maintainer must decide it when the component is added. The review must
read the name against this ADR.
