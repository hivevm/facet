## Purpose
A progress indicator shows that something is happening, and how much of it is done.

## Usage
- **linear**: for a page or an area, usually at its upper edge
- **circular**: for small places, for example instead of an icon
- Set `value` as soon as the progress is known. Without it, only that something is happening is
  shown.
- For anything shorter than a second, leave it out.
- Name what is happening with `aria-label`.

```html
<h5-progress aria-label="Uploading" value="3" max="12"></h5-progress>
<h5-progress variant="circular" aria-label="Loading"></h5-progress>
```
