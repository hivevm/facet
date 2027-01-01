## Purpose
A menu offers several actions in one place. A button opens it.

## Usage
- Use it for actions that are related and needed less often. The most important action stays a
  button of its own.
- To choose a value that is sent with a form, use a select. A menu keeps no value, it only reports
  what was chosen.
- An icon button as the trigger needs an `aria-label`. It also names the menu.
- Keep submenus to one level where you can: each level is one more step, and harder to reach with
  the pointer.
- Give icons to all items of a menu or to none, so that the labels stay in one line.

## Items
Items are ordinary `<option>` elements, optionally in an `<optgroup>`. They can be changed at any
time.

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

- **Icon**: an element inside the `<option>`, before its text:
  `<option value="cut"><svg>…</svg>Cut</option>`. It is shown before the label and is not read by
  screen readers.
- **Second line**: `data-supporting` on the `<option>`, in a muted color. Screen readers read it as
  the description of the item.
- **Tone**: `data-tone="error"` on the `<option>` of an action that destroys, such as Remove: its
  label and icon in the error color. In Carbon, the item turns red while the keyboard is on it, as
  the danger item of Carbon. Any other tone is none. See
  [DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md).

- **End text**: `data-end` on the `<option>`, a short text such as `Ctrl+Z` or `Latest`. It
  stands at the end of the first line, in the muted color, and keeps its width while the label is
  cut. Screen readers read it after the second line, as part of the description
  ([CMP-menu-items-and-submenus](../../../docs/adr/CMP-menu-items-and-submenus.md)).
- **Shortcut**: `data-shortcut` on the `<option>`, one character. While its list has the
  keyboard, its key chooses the item as Enter does; letters match in either case. It is shown at the
  end of the line, and screen readers announce it as the shortcut of the item. The key of a
  disabled item does nothing; other keys still go to the item that starts with them. Of two items
  with one shortcut, the first wins, also when it is disabled
  ([CMP-menu-items-and-submenus](../../../docs/adr/CMP-menu-items-and-submenus.md)).

```html
<h5-menu>
  <h5-button slot="trigger">Edit</h5-button>
  <option value="undo" data-shortcut="u" data-end="Ctrl+Z">Undo</option>
</h5-menu>
```

## Lines and separators
A `<p>` in the menu is a line of text, such as a status or a hint, and an `<hr>` a separator in the
color of the design's dividers. Neither is an item: the arrows, the search, the shortcuts and the
pointer pass over them, and a press on them leaves the menu open. The lines describe the menu or
submenu they are in, and a line that changes while the menu is open is announced. A menu of lines
alone, such as `Reading…`, opens too; the menu itself has the keyboard then, ringed
([CMP-menu-items-and-submenus](../../../docs/adr/CMP-menu-items-and-submenus.md)).

```html
<h5-menu>
  <h5-button slot="trigger">Model</h5-button>
  <p>Latest 30</p>
  <option value="opus" data-shortcut="1">Opus</option>
  <hr>
  <option value="rename">Rename</option>
</h5-menu>
```

When the items change, the keyboard stays on its item, also where items came before it. When that
item is gone, the first item has the keyboard.

## Submenus
An `<h5-menu>` inside the menu is an item that opens a submenu with its items. Its `label` names the
item, `supporting` is its second line, `end` its end text, `shortcut` its key, an element in its
slot `icon` its icon, and `disabled` disables it. It needs no trigger.

```html
<h5-menu>
  <h5-button slot="trigger">Model</h5-button>
  <option value="rename">Rename</option>
  <h5-menu label="Effort">
    <option value="low">Low</option>
    <option value="high">High</option>
  </h5-menu>
</h5-menu>
```

The submenu opens beside its item, with a click, Enter, Space or the arrow to the end of the line,
and on the other side or upward where the window ends. The arrow to the start of the line and Escape
close it, the focus returns to its item. `action` is fired by the menu around it, whatever level the
item is on.

With a mouse, resting the pointer on the item for a moment also opens the submenu, but leaves the
focus on the item: a click, Enter or the arrow moves it in. On the way to the submenu, the pointer
may cross other items without closing it
([CMP-menu-items-and-submenus](../../../docs/adr/CMP-menu-items-and-submenus.md)). On touch, a tap
opens it.

## Items that can be checked
`data-check` on an `<optgroup>` makes its items checkable: `single` for a choice of one (radio
items), `multiple` for any (checkbox items). `<option selected>` is checked. The menu still keeps no
value: it reports the item that was chosen, and the page checks it. With `data-keep-open`, a choice
in the group leaves the menu open, so that several items can be switched in a row.

```html
<h5-menu>
  <h5-button slot="trigger">View</h5-button>
  <optgroup label="Show" data-check="multiple" data-keep-open>
    <option value="numbers" selected>Line numbers</option>
    <option value="minimap">Minimap</option>
  </optgroup>
</h5-menu>
```

```js
menu.addEventListener('action', (e) => {
  const option = menu.querySelector(`option[value="${e.detail.value}"]`);
  option.toggleAttribute('selected');
});
```
