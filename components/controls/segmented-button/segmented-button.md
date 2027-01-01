## Purpose
A segmented button lets people choose one of a few options that are all visible, for example to
switch a view.

## Usage
- Use it for two to five options with short labels. For more options, use a select.
- The choice takes effect immediately.
- Set `label`. It is not visible, but screen readers announce it.
- It has no supporting text of its own, as in Material 3 and Carbon. To describe it, see Description
  below.
- Selecting several segments at once is not supported.

## Description
A segmented button shows no supporting text below it, unlike a field: neither Material 3 nor Carbon
has one for it. Where it needs a description, for example what a choice changes or why it is
disabled, write a text on the page and refer to it with `aria-describedby`. A screen reader reads it
after the name, and the page decides where it stands
([ACC-names-from-page](../../../docs/adr/ACC-names-from-page.md)).

```html
<h5-segmented-button label="Units" value="metric" aria-describedby="units-hint">
  <option value="metric">Metric</option>
  <option value="imperial">Imperial</option>
</h5-segmented-button>
<p id="units-hint">Applies to all distances in the report.</p>
```

## Options
Options are ordinary `<option>` elements, as in the select.

```html
<h5-segmented-button label="View" value="week">
  <option value="day">Day</option>
  <option value="week">Week</option>
</h5-segmented-button>
```

## Icons
An icon inside an `<option>` stands before its text, as in the [menu](../../widgets/menu/menu.md).
The selected mark of a design stands beside it. An `<option>` with an icon and no text of its own
shows the icon alone: its `label` attribute names it for screen readers and is its tooltip, which
shows on pointing and on keyboard focus
([ARCH-views-render-into-host](../../../docs/adr/ARCH-views-render-into-host.md)). Use icons alone
only where they are well known, such as a list and a grid, and keep the icons of one segmented
button alike: all with text, or all alone. Mark the icon `aria-hidden="true"` and give it no
`<title>`, as the text of the option names the segment. See
[CMP-segment-icons](../../../docs/adr/CMP-segment-icons.md).

```html
<h5-segmented-button label="Theme" value="system">
  <option value="light"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg>Light</option>
  <option value="dark"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg>Dark</option>
  <option value="system"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg>System</option>
</h5-segmented-button>

<h5-segmented-button label="View" value="list">
  <option value="list" label="List"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg></option>
  <option value="grid" label="Grid"><svg viewBox="0 0 24 24" aria-hidden="true">…</svg></option>
</h5-segmented-button>
```
