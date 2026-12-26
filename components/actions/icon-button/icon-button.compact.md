## Purpose
An icon button triggers one action and shows only an icon, for example to close a dialog.

## Usage
- Use it only for icons that people know. Otherwise use a button with a label.
- It always needs a name for screen readers: `<h5-icon-button aria-label="Close"><svg>…</svg></h5-icon-button>`.
- States such as `aria-expanded` are set on the element itself.
- There is only one `size`.
