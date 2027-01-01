## Purpose
Breadcrumbs show the path from the root to the current place, such as the folders above a file, and
lead back to any place on it.

## Usage
- Each part is a child: `<a href>` for a link, `<option value>` for an action that the page carries
  out on `action`.
- The last part is the current place. It is marked as the current page and is no link or action.
- Give a `label` that says what the path is, such as "Folder". Without one, or `aria-label` from the
  page, it is "Breadcrumbs".
- The separator is the design's: a chevron in Material and Compact, a slash in Carbon. Screen
  readers do not read it.
- A path that does not fit its row folds the parts after the first into a menu, behind a button with
  three dots. The first and the last part stay, and those nearest the last as far as they fit. It
  folds again when the row or the parts change.

```html
<h5-breadcrumbs label="Folder">
  <option value="/">/</option>
  <option value="/home">home</option>
  <option value="/home/src">src</option>
</h5-breadcrumbs>
```

```js
crumbs.addEventListener('action', (e) => open(e.detail.value));
```

`action` reports `value`, the value of an option or the `href` of a link, and `index`, the position
of the part. Cancelled with `preventDefault()`, a link is not followed, for example by a router that
shows the page itself.
