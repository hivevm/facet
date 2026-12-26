## Purpose
An icon button triggers one action and shows only an icon, for example in an app bar.

## Usage
- **standard**: default, for example in app bars
- **filled**, **tonal**, **outlined**: when the action needs more emphasis
- `size` from `xs` to `xl`, as the button, `s` by default. A larger one for the main action of a view, for example beside a button of the same size.
- Use it only for icons that people know. Otherwise use a button with a label.
- It always needs a name for screen readers: `<h5-icon-button aria-label="Menu"><svg>…</svg></h5-icon-button>`.
- States such as `aria-expanded` are set on the element itself.
- There is no toggle state yet.
