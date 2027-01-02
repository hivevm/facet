## Purpose
Indicators only show something: progress, badge and tag. The progress shows that something is
happening, and how much of it is done. The badge shows on another component that there is something
new, or how much. The tag names the state of an item.

## In common
- **Show only.** They take no focus and no input, report nothing and are not part of a form. The
  application sets what they show.
- **Not by color alone.** The text of a tag says its state, its tone only supports it
  ([DSGN-tones-by-meaning](../../docs/adr/DSGN-tones-by-meaning.md)).
- **Read aloud.** A progress needs an `aria-label` that says what is happening. Badge and tag read
  what they show, or `label` instead of it. A badge that is only a dot is silent without a `label`.
- **Nothing to show.** Without `value`, a badge is not there, while a progress runs without an end.

## Builds on
`FacetElement` in `components/shared/facet-element.ts`, without the form and `disabled` of the other
controls.
