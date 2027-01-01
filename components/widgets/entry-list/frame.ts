import { css } from 'lit';
import { px } from '../../shared/css';

export interface EntrySize {
  paddingInline: number; paddingBlock: number; lineGap: number; tagGap: number; radius: number; indicator: number; actionsGap: number; indent: number;
  titleSize: number; titleLine: number; supportingSize: number; supportingLine: number; figuresSize: number; figuresLine: number;
  /** The icon before the lines and its gap to them (CMP-entry-list-and-breadcrumbs). */
  icon: number; iconGap: number;
}

/** The list: its entries one below the other, groups with their heading. */
export const entryListFrame = (gap: number) => css`
  :host { display: flex; flex-direction: column; gap: ${px(gap)}; min-width: 0; }
  :host([hidden]) { display: none; }
`;

export interface GroupSize { headingSize: number; headingLine: number; headingPadding: number; gap: number; radius: number; indicator: number; paddingBlock: number; chevron: number }

/**
 * A group: its heading with the count at its end, then its entries. The heading of a group that
 * folds is a button with a chevron, turned to the side while folded; folded with the current entry
 * in it, it is drawn as the current entry is (#52). The design colors the heading, its hover, focus
 * and current state, and the indicator, after the frame.
 */
export const entryGroupFrame = (d: GroupSize) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  [part~="heading"] {
    position: relative; box-sizing: border-box; display: flex; align-items: center; gap: ${px(d.headingPadding / 2)}; width: 100%; min-width: 0;
    margin: 0; padding: ${px(d.headingPadding)}; border: 0; border-radius: ${px(d.radius)}; background: none; text-align: start;
    font: inherit; font-size: ${px(d.headingSize)}; line-height: ${px(d.headingLine)};
  }
  [part="label"] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="count"] { flex: none; margin-inline-start: auto; font-variant-numeric: tabular-nums; }
  button[part~="heading"] { cursor: pointer; }
  button[part~="heading"]:focus { outline: none; }
  button[part~="heading"]:focus-visible { outline: 2px solid; outline-offset: -2px; }
  [part="chevron"] { flex: none; width: ${px(d.chevron)}; height: ${px(d.chevron)}; fill: currentColor; transition: transform 120ms; }
  :host(:not([open])) [part="chevron"] { transform: rotate(-90deg); }
  :host(:not([open]):dir(rtl)) [part="chevron"] { transform: rotate(90deg); }
  [part~="current"]::before { content: ""; position: absolute; inset-block: ${px(d.paddingBlock)}; inset-inline-start: 0; width: ${px(d.indicator)}; }
  [part="entries"] { display: flex; flex-direction: column; gap: ${px(d.gap)}; }
  [hidden] { display: none !important; }
  @media (prefers-reduced-motion: reduce) { [part="chevron"] { transition: none; } }
  @media (forced-colors: active) {
    button[part~="heading"] { color: ButtonText; }
    [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="current"]::before { background: Highlight !important; }
    button[part~="heading"]:focus-visible { outline-color: Highlight !important; }
  }
`;

/**
 * An entry: an icon of the page, then the main part, a link or a button with title and tag in the
 * first line, the second line and the figures below; the actions at its end. The main part takes
 * clicks on the whole entry but the actions, by a layer over it, and shows its focus around the
 * entry. The current entry has the container of the design and an indicator at its start. The
 * design colors the icon, the lines, the hover, the focus, the current entry and its indicator,
 * after the frame.
 */
export const entryFrame = (d: EntrySize) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  [part~="entry"] { position: relative; display: flex; align-items: center; min-width: 0; border-radius: ${px(d.radius)}; }
  [part~="current"]::before { content: ""; position: absolute; inset-block: ${px(d.paddingBlock)}; inset-inline-start: 0; width: ${px(d.indicator)}; }
  [part="body"] {
    flex: 1; display: flex; align-items: center; gap: ${px(d.iconGap)}; min-width: 0; padding: ${px(d.paddingBlock)} ${px(d.paddingInline)};
    /* An entry with a level is set in by a step per level below the first (#53). */
    padding-inline-start: calc(${px(d.paddingInline)} + var(--h5-entry-level, 0) * ${px(d.indent)});
  }
  /* The lines one below the other; an icon before them, centered on them
     (CMP-entry-list-and-breadcrumbs). */
  .lines { flex: 1; display: flex; flex-direction: column; gap: ${px(d.lineGap)}; min-width: 0; }
  [part="icon"] { flex: none; display: flex; width: ${px(d.icon)}; height: ${px(d.icon)}; }
  [part="icon"] ::slotted(*) { flex: none; width: 100%; height: 100%; }
  [part="icon"] ::slotted(svg) { fill: currentColor; }
  [part="main"] {
    display: flex; align-items: center; gap: ${px(d.tagGap)}; min-width: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit;
    font: inherit; text-align: start; text-decoration: none; cursor: pointer;
  }
  [part="main"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
  [part="main"]:focus { outline: none; }
  [part~="entry"]:has([part="main"]:focus-visible) { outline: 2px solid; outline-offset: -2px; }
  [part="title"] {
    min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    font-size: ${px(d.titleSize)}; line-height: ${px(d.titleLine)};
  }
  [part="tag"] { flex: none; display: inline-flex; }
  [part="supporting"], [part="figures"] { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="supporting"] { font-size: ${px(d.supportingSize)}; line-height: ${px(d.supportingLine)}; }
  [part="figures"] { font-size: ${px(d.figuresSize)}; line-height: ${px(d.figuresLine)}; font-variant-numeric: tabular-nums; }
  [part="actions"] { position: relative; flex: none; display: flex; align-items: center; gap: ${px(d.actionsGap)}; padding-inline-end: ${px(d.paddingInline / 2)}; }
  [hidden] { display: none !important; }
  @media (forced-colors: active) {
    /*
     * The colors are forced, also those of the tags of the page; the current entry keeps its mark
     * by an outline.
     */
    [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="current"]::before { background: Highlight !important; }
    [part~="entry"]:has([part="main"]:focus-visible) { outline-color: Highlight !important; }
  }
`;

const headlessSize = { paddingBlock: 4, radius: 0, indicator: 4 };

/** The entry list without a design (ARCH-framework-and-designs §5): its entries 2 px apart. */
export const entryListHeadless = [entryListFrame(2)];

/**
 * An entry without a design: in the color of the text, the current one bold with a bar of 4 px at
 * its start, the focus ringed in Highlight.
 */
export const entryHeadless = [entryFrame({
  ...headlessSize, paddingInline: 8, lineGap: 2, tagGap: 8, actionsGap: 4, indent: 16, icon: 20, iconGap: 8,
  titleSize: 16, titleLine: 24, supportingSize: 14, supportingLine: 20, figuresSize: 14, figuresLine: 20,
}), css`
  [part~="entry"]:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  [part~="current"], [part~="current"]:hover { background: transparent; }
  [part~="current"]::before { background: currentColor; }
  [part~="entry"]:has([part="main"]:focus-visible) { outline-color: Highlight; }
  [part~="current"] [part="title"] { font-weight: bold; }
`];

/**
 * A group without a design: its heading bold, "▾" drawn in place of the icon of a group that folds,
 * turned while folded; folded with the current entry in it, a bar of 4 px at its start.
 */
export const entryGroupHeadless = [entryGroupFrame({ ...headlessSize, headingSize: 14, headingLine: 24, headingPadding: 8, gap: 2, chevron: 16 }), css`
  [part~="heading"] { color: currentColor; }
  button[part~="heading"]:not([part~="current"]):hover { background: color-mix(in srgb, currentColor 8%, transparent); }
  button[part~="heading"]:focus-visible { outline-color: Highlight; }
  [part~="current"]::before { background: currentColor; }
  [part~="heading"] { font-weight: bold; }
`];
