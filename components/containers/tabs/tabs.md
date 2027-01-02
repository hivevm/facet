## Purpose
Tabs divide related content into areas, of which one is visible at a time.

## Usage
- Use them for content of equal importance that nobody has to compare. To choose a setting, use a
  segmented button.
- Short labels, one or two words.
- **primary**: for the main areas of a page
- **secondary**: for areas within one of them
- Without a `label`, screen readers do not announce what the tabs are about.
- **layout**: arranges the content of every tab by a layout, such as `layout="anchor"`, once the
  application has imported it. Anchored items give the tabs no height, so they need one from your
  CSS. With `layout="column"` a tab is as high as its items, with `gap` between them. See
  [anchor layout](../../layouts/layout-anchor/layout-anchor.md) and
  [column layout](../../layouts/layout-column/layout-column.md).
- Icons in tabs do not exist here yet.

## Content
Tabs are ordinary `<option>` elements. The content of a tab is in the slot with the same name as its
value. Without content, the tabs only report the selection and the application shows what belongs to
it.

```html
<h5-tabs label="Account" value="profile">
  <option value="profile">Profile</option>
  <option value="security">Security</option>
  <div slot="profile">…</div>
  <div slot="security">…</div>
</h5-tabs>
```

```js
tabs.addEventListener('change', () => load(tabs.value));
```
