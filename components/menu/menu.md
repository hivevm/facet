## Purpose
A menu offers several actions in one place. A button opens it.

## Usage
- Use it for actions that are related and needed less often. The most important action stays a button of its own.
- To choose a value, use a select. A menu keeps no value, it only reports what was chosen.
- An icon button as the trigger needs an `aria-label`. It also names the menu.
- Submenus, icons and items that can be checked do not exist here yet.

## Items
Items are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any time.

```html
<h5-menu>
  <h5-button slot="trigger">Export</h5-button>
  <option value="copy">Copy CSS</option>
  <option value="download">Download file</option>
</h5-menu>
```

```js
menu.addEventListener('action', (e) => run(e.detail.value));
```
