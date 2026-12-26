## Purpose
A badge shows that there is something new, or how much of it.

## Usage
- **small**: a dot, when it only matters that there is something. An empty `value`.
- **large**: a number or a very short text. The `value`.
- Without `value` there is no badge. Remove it when there is nothing new, otherwise it says "0".
- Numbers above `max` are shortened, for example to 999+.
- Give it a `label` that makes sense when read, for example "3 new messages".
- In an icon button the `aria-label` of the button is read instead, so it has to contain the number.

```html
<h5-icon-button aria-label="Messages, 3 new">
  <h5-badge value="3"><svg>…</svg></h5-badge>
</h5-icon-button>
```
