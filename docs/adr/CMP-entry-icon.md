# CMP-entry-icon: An entry shows an icon of the page before its title, sized by the design

- **Status:** 🟢 accepted
- **Date:** 2026-12-31
- **Deciders:** @mbrigl (maintainer)
- **Applies to:** `components/navigation/entry-list/`, `designs/*/navigation/entry-list.*`, `test/entry-list.browser.test.ts`, the icon of `h5-entry`

## Context

An entry of `h5-entry-list` that stands for a section, such as a section of a settings dialog,
shows an icon before its name (issue #57). Today a page puts the icon into the title, the default
slot. There the design neither sizes nor aligns it, and it becomes part of the entry's name.
[CMP-navigation-category §5](CMP-navigation-category.md) names the slots of an entry: `tag`,
`supporting`, `figures`, and `actions`.
[CMP-navigation-category §6](CMP-navigation-category.md) makes the title and the tag the name, so
the name holds what the entry shows (WCAG 2.5.3).

The designs already size an icon of the page in other places, such as a segment or an icon button.
Material 3 sets a leading icon of 24 dp, 16 dp before the text of a list item, centered on it.
Carbon sets an icon of 16 px, 24 px before the name of an item of its side navigation. This serves
G-1 (a component has the same properties and events whichever design is installed), Q-1
(accessibility), and Q-2 (consistency across designs).

## Decision

We will add a slot `icon` to `h5-entry` for an icon of the page before the title. The design
sizes, aligns, and colors it, and assistive technology does not read it.

1. **The slot.** `<h5-entry>` takes an element in the slot `icon`, such as an `<svg>`. It stands
   before the title, at the start of the entry, after the step of its `level`.
2. **Decorative.** The icon is hidden from assistive technology. The name of the entry stays its
   title and tag.
3. **Alignment.** The icon stands beside all the lines of the entry and is centered on them. The
   title, the second line, and the figures start after it, one below the other.
4. **Size and color.** The design gives the size of the icon and its gap to the lines. It colors
   the icon as an icon of its lists. On the current entry it takes the color of the text
   of the current entry. An `<svg>` fills the size in the current color.
   - Material: 24 px, 16 px to the lines, `on-surface-variant`.
   - Compact: 16 px, 8 px to the lines, `on-surface-muted`.
   - Carbon: 16 px, 24 px to the lines, `text-secondary`, which stands for Carbon's
     `icon-secondary` in this theme.
   - Without a design: 20 px, 8 px to the lines, the color of the text.
5. **Empty.** Without an icon the slot takes no room, as every other slot of the entry.

**Out of scope:** an icon on the heading of a group; an icon of the design chosen by a name.

## Latitude

None.

## Alternatives considered

- **The icon in the title.** The page does that today. The design does not size it, and a screen
  reader reads it with the name, or the page has to hide it itself.
- **The icon in the first line only, beside the title.** The second line and the figures would
  start under the icon, not under the title, unlike the leading icon of a list in Material 3.
- **An attribute that names an icon of the design.** The entry list stands for things of the page,
  and the icons of a design are those of its own controls, such as a chevron.

## Sources / Prior art

- [Material 3, lists, specs](https://m3.material.io/components/lists/specs), and material-web: the
  token `list-item-leading-icon-size` of 24 px and `list-item-leading-space` of 16 px in
  [_md-comp-list.scss](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-comp-list.scss),
  and an item centered with a gap of 16 px in
  [_item.scss](https://github.com/material-components/material-web/blob/main/labs/item/internal/_item.scss).
- Carbon, UI shell, left panel,
  [UI-shell-left-panel](https://carbondesignsystem.com/components/UI-shell-left-panel/usage/), and
  its styles: an icon of `mini-units(2)` with `margin-inline-end: mini-units(3)`, filled with
  `icon-secondary`, in
  [_side-nav.scss](https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/ui-shell/side-nav/_side-nav.scss).
- [WCAG 2.2, 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name).
- Issues #39 and #57.

## Consequences

- Positive: a list of sections with icons, as in a settings dialog, takes `h5-entry-list`, its
  icons sized and named the same in every design.
- Negative: an icon that carries a meaning of its own, not said by the title, is not read. The page
  says that meaning in the title or the tag.
- Follow-ups: an icon on the heading of a group, should a project need it.

## Enforcement

`test/entry-list.browser.test.ts` cites this ADR. It checks in every design and headless:

- clause 2: an icon with a name of its own is not in the accessibility tree. The name of the entry
  is its title and tag;
- clauses 1, 3, and 4: the icon has the size of the design and stands after the step of a level. It
  is centered on the lines, the design's gap before them;
- clause 4: a slotted `<svg>` fills that size in the color of an icon of the design. On the current
  entry it takes the color of the text;
- clause 5: an entry without an icon starts its title where it did before.
