## Purpose
A segmented button lets people choose one of a few options that are all visible, for example to switch a view.

## Usage
- Use it for two to five options with short labels. For more options, use a select.
- The choice takes effect immediately.
- Set `label`. It is not visible, but screen readers announce it.
- `aria-describedby` with the id of a text beside it describes it, for example why it is disabled (ADR 027).
- Selecting several segments at once is not supported.

## Options
Options are ordinary `<option>` elements, as in the select.

```html
<h5-segmented-button label="View" value="week">
  <option value="day">Day</option>
  <option value="week">Week</option>
</h5-segmented-button>
```

## Icons
An icon inside an `<option>` stands before its text, as in the [menu](menu.html). The selected mark of a design stands beside it.
An `<option>` with an icon and no text of its own shows the icon alone: its `label` attribute names it for screen readers and is its tooltip,
which shows on pointing and on keyboard focus (ADR 031).
Use icons alone only where they are well known, such as a list and a grid, and keep the icons of one segmented button alike: all with text, or all alone.
Mark the icon `aria-hidden="true"` and give it no `<title>`, as the text of the option names the segment. See ADR 029.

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
