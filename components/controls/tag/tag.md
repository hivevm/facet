## Purpose
A tag is a short label, fully rounded, for the state of an item: running, stopped, failed, waiting.
A tone adds a dot of color.

## Usage
- **tone**: by meaning, not by color: `neutral`, `accent`, `success`, `warning` or `error`. Each
  design takes the colors of its theme
  ([DSGN-tones-by-meaning](../../../docs/adr/DSGN-tones-by-meaning.md)).
- Without a tone it is a plain label, without a dot, for example a category or "Draft".
- **active**: for a state that is going on, for example running or waiting. The dot pulses, under
  reduced motion it keeps a ring.
- The text says the state, the color only supports it (WCAG 1.4.1). Where the text alone does not
  say it, give a `label` that is read instead.
- It shows a state and is not a control: no focus, no events. For a choice take a chip, to mark
  another component a badge.

```html
<h5-tag tone="success">Running</h5-tag>
<h5-tag tone="warning" active>Waiting</h5-tag>
<h5-tag tone="error" label="Build: failed">Failed</h5-tag>
```
