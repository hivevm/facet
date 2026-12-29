## Purpose
A chip is a small element for an action, a filter or something that was entered.

## Usage
- **Action**: a chip without further properties is a small button. Use it for suggestions that
  depend on the content, otherwise use a button.
- **Filter**: with `selectable` it is on or off. Several can be on at the same time. For exactly one
  out of a few, use a segmented button.
- **Input**: with `removable` it stands for something that was entered, for example a recipient. Its
  button asks to remove it.
- `<svg slot="icon">` puts an icon in front of the label.
- Chips usually come in groups. Surround them with an element with `role="group"` and an
  `aria-label`.

```html
<div role="group" aria-label="Filter">
  <h5-chip selectable selected name="filter" value="new">New</h5-chip>
  <h5-chip selectable name="filter" value="sale">On sale</h5-chip>
</div>
```

```js
chip.addEventListener('remove', () => chip.remove());
```
