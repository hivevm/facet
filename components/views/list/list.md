## Purpose
A list shows options that are always visible, with an optional second line each. People select one
of them, or with `multiple` several.

## Usage
- Use it where people should see the options and their details at once, for example in a side panel
  or a dialog. Where space is tight, use a select.
- Give every list a `label`, or an `aria-label` if a heading next to it already names it.
- With `multiple`, every item has a checkbox. For a few options without details, a checkbox area is
  simpler.
- A list scrolls when it is given a height.

## Options
Options are ordinary `<option>` elements, optionally in an `<optgroup>`, which becomes a subheader.
The attribute `data-supporting` is the second line. Those with `selected` are selected at first.
They can be changed at any time.

```html
<h5-list label="Plan" name="plan" value="team">
  <option value="free" data-supporting="For one person">Free</option>
  <option value="team" data-supporting="Up to 10 people">Team</option>
</h5-list>
```

`value` is the first selected value, `values` an array of all of them. In the form, each of them is
an entry of its own: `formData.getAll('plan')`.
