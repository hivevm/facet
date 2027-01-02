## Purpose
A dialog asks for a decision or a short input. Until it is closed, the page behind it does not
react.

## Usage
- Use it only when people have to respond before they continue. To tell them what happened, use a
  snackbar.
- The headline is a short question or statement. The actions name what happens: "Delete", not "Yes".
- At most two or three actions, the confirming one last.
- **alert**: for decisions that must not be missed, for example before deleting. A press outside
  does not close it, Escape still cancels.
- Put `autofocus` on the element that gets the focus. For something that cannot be undone, that is
  the harmless action.
- A snackbar cannot be used while a dialog is open. Show it after the event `closed`.

- **layout**: arranges the content by a layout, such as `layout="anchor"`, once the application has
  imported it. Anchored items give the dialog no size, so it needs one from your CSS, on
  `::part(container)`. With `layout="column"` it is as high as its items, with `gap` between them.
  See   [anchor layout](../../layouts/layout-anchor/layout-anchor.md) and
  [column layout](../../layouts/layout-column/layout-column.md).

## Actions
An action with a `value` closes the dialog. To check something first, leave out the value and call
`close(value)` yourself.

```html
<h5-dialog id="confirm" alert headline="Delete theme?">
  <p>This cannot be undone.</p>
  <h5-button slot="actions" variant="text" value="" autofocus>Cancel</h5-button>
  <h5-button slot="actions" variant="text" value="delete">Delete</h5-button>
</h5-dialog>
```

```js
confirm.addEventListener('closed', () => { if (confirm.returnValue === 'delete') remove(); });
confirm.show();
```
