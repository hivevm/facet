## Purpose
The general field creates the field that fits a type, for forms that are built from data.

## Usage
- Take it where the fields of a form are not known when the page is written, such as those of a
  form that users put together. Each entry of the data then becomes one `h5-field`.
- In a form written by hand, take the component itself, such as the
  [date field](../field-date/field-date.md). TypeScript then knows its properties, and a forgotten
  import shows as an unknown tag.
- Import `@hivevm/facet/field` and every component that the data may ask for. The general field
  imports none, so that an application loads only what it uses. Without the import of its component,
  the place stays empty.
- Give it no children. Options go into `options`.

```js
import '@hivevm/facet/field';
import '@hivevm/facet/field-text';
import '@hivevm/facet/field-number';
import '@hivevm/facet/select';

const entries = [
  { type: 'text', name: 'name', label: 'Name', required: true },
  { type: 'number', name: 'guests', label: 'Guests', value: '2', settings: { min: 1, max: 8 } },
  { type: 'select', name: 'room', label: 'Room', options: [{ value: 's', label: 'Single' }, { value: 'd', label: 'Double' }] },
];
document.querySelector('form').append(...entries.map((entry) => Object.assign(document.createElement('h5-field'), entry)));
```

## Types
| `type` | Component | `value` |
|---|---|---|
| `text`, or none | [Text field](../field-text/field-text.md) | a text |
| `number` | [Number field](../field-number/field-number.md) | a text such as `1234.5`, not a number |
| `date` | [Date field](../field-date/field-date.md) | `2025-05-14` |
| `date-range` | [Date range field](../field-date-range/field-date-range.md) | `{ start, end }`, two dates |
| `time` | [Time field](../field-time/field-time.md) | `14:30` |
| `color` | [Color field](../field-color/field-color.md) | `#6750a4` |
| `option` | [Option field](../field-option/field-option.md) | a text, with `multiple` a list of texts |
| `file` | [File field](../field-file/field-file.md) | a `File` or `null` |
| `select` | [Select](../select/select.md) | a text, with `multiple` a list of texts |
| `area-text` | [Text area](../area-text/area-text.md) | a text |
| `area-chip` | [Chip area](../area-chip/area-chip.md) | a list of texts |
| `area-checkbox` | [Checkbox area](../area-checkbox/area-checkbox.md) | a list of texts |
| `area-radio` | [Radio area](../area-radio/area-radio.md) | a text |
| `area-file` | [File area](../area-file/area-file.md) | a list of `File` |

Another type creates nothing, and the console names it. There is no type for yes or no: a checkbox
and a switch have no label and no error of their own. Take a checkbox area with one option.

## Value
- `value` is always that of the component as it is now. A value of another kind counts as none: for
  a number field, that is also `5` instead of `'5'`.
- The attribute `value` is the initial value of a type with one text, to which a reset of the form
  returns. A value that a script sets is not, so a reset empties the field, as with the component
  itself.
- `input` and `change` of the component bubble. Read the new value from the general field:

```js
form.addEventListener('change', (e) => {
  const field = e.target.closest('h5-field');
  console.log(field.name, field.value);
});
```

## Settings
`settings` holds the other properties of the component by their names in JavaScript, such as
`{ min: 0 }`, `{ maxLength: 80 }`, `{ readOnly: true }` or `{ multiple: true }`. Only what the
component declares is set, and no value: that is `value` alone. Data can so neither write HTML nor
add a listener. Give a new object to change them: a change inside the old one is not seen.

Settings that change the kind of the value, such as `multiple` of a select, empty it, unless the
value that you gave is of the new kind.

## The component inside
`control` is the component, for what is not passed on, such as `field.control.reportValidity()`. It
is `null` before the general field is in a page, for an unknown type, and until the application has
imported the component. It stands in the page, as a child of the general
field, so it belongs to the form and your CSS reaches it: `h5-field-date::part(field)`.

The general field is a block, and the component fills it. In a [row](../../layouts/row/row.md),
`columns` stands on the general field. In a flex container it is only as wide as its content, so
give it a width or `flex: 1` there.
