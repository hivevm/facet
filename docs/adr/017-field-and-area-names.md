# ADR 017: Names of fields and areas
Status: accepted (2026-12-26). Builds on [ADR 015](015-actions-and-values.md) and [ADR 016](016-field-anatomy.md).

The values have two groups, fields and areas (ADR 015), but their names did not show it: `h5-text-field`, `h5-combobox`, `h5-text-area`,
`h5-checkbox-group`. Which components belong together could only be read in the catalog.

## Decision
- The name of a field begins with `field-`, that of an area with `area-`, followed by what it takes:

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

- **Completely:** the folder `components/values/<name>`, its description `<name>.md`, the entry point `@hivevm/facet/<name>`, the page of the
  catalog `<name>.html`, the test `test/<name>.test.ts` and the classes, for example `FieldTextElement`, `FieldTextBehavior` and `H5FieldText`.
- **Names in the catalog and the documentation** follow the tags where they differed: the combobox is the **option field**, the checkbox group
  the **checkbox area**, the radio group the **radio area**. The other names already fit, such as text field and text area. The input of the
  option field keeps `role="combobox"`, which is what it is to a screen reader. The ADRs up to 016 keep the names they were written with.
- The other values, such as select, checkbox, switch and slider, keep their names: they are in no group.

## Consequences
- Breaking for every application: tags, entry points and class names change, the old ones are gone.
- The group of a component can be read from its tag. A new field or area gets a name of this kind.
- Sorted by name, the fields and the areas are next to each other in folders, tests and the list of entry points.
