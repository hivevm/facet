## Purpose
A checkbox selects one or more options from a list, or confirms a single statement.

## Usage
- Use it when the choice takes effect later, for example when a form is saved. Use a switch for an
  immediate effect.
- **indeterminate**: for a parent option when only some of its children are selected
- Every checkbox needs a label. Wrap it in a `<label>`:
  `<label><h5-checkbox></h5-checkbox> Text</label>`.
- For several options that belong together, use a checkbox area. It has one label, one error and one
  name in the form.
