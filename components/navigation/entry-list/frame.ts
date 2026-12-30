import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';

export interface EntrySize {
  paddingInline: number; paddingBlock: number; lineGap: number; tagGap: number; radius: number; indicator: number; actionsGap: number; indent: number;
  titleSize: number; titleLine: number; supportingSize: number; supportingLine: number; figuresSize: number; figuresLine: number;
}
export interface EntryColors { title: string; supporting: string; figures: string; current: string; onCurrent: string; indicator: string; focus: string }
type Color = (role: string) => ReturnType<typeof unsafeCSS>;

/** The list: its entries one below the other, groups with their heading. */
export const entryListFrame = (gap: number) => css`
  :host { display: flex; flex-direction: column; gap: ${px(gap)}; min-width: 0; }
  :host([hidden]) { display: none; }
`;

export interface GroupSize { headingSize: number; headingLine: number; headingPadding: number; gap: number; radius: number; indicator: number; paddingBlock: number; chevron: number }

/**
 * A group: its heading with the count at its end, then its entries. The heading of a group that
 * folds is a button with a chevron, turned to the side while folded; folded with the current entry
 * in it, it is drawn as the current entry is (#52).
 */
export const entryGroupFrame = (d: GroupSize, c: EntryColors & { heading: string }, color: Color) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  [part~="heading"] {
    position: relative; box-sizing: border-box; display: flex; align-items: center; gap: ${px(d.headingPadding / 2)}; width: 100%; min-width: 0;
    margin: 0; padding: ${px(d.headingPadding)}; border: 0; border-radius: ${px(d.radius)}; background: none; text-align: start;
    font: inherit; font-size: ${px(d.headingSize)}; line-height: ${px(d.headingLine)}; color: ${color(c.heading)};
  }
  [part="label"] { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="count"] { flex: none; margin-inline-start: auto; font-variant-numeric: tabular-nums; }
  button[part~="heading"] { cursor: pointer; }
  button[part~="heading"]:hover { background: color-mix(in srgb, ${color(c.title)} 8%, transparent); }
  button[part~="heading"]:focus { outline: none; }
  button[part~="heading"]:focus-visible { outline: 2px solid ${color(c.focus)}; outline-offset: -2px; }
  [part="chevron"] { flex: none; width: ${px(d.chevron)}; height: ${px(d.chevron)}; fill: currentColor; transition: transform 120ms; }
  :host(:not([open])) [part="chevron"] { transform: rotate(-90deg); }
  :host(:not([open]):dir(rtl)) [part="chevron"] { transform: rotate(90deg); }
  [part~="current"], [part~="current"]:hover { background: ${color(c.current)}; color: ${color(c.onCurrent)}; }
  [part~="current"]::before {
    content: ""; position: absolute; inset-block: ${px(d.paddingBlock)}; inset-inline-start: 0; width: ${px(d.indicator)}; background: ${color(c.indicator)};
  }
  [part="entries"] { display: flex; flex-direction: column; gap: ${px(d.gap)}; }
  [hidden] { display: none !important; }
  @media (prefers-reduced-motion: reduce) { [part="chevron"] { transition: none; } }
  @media (forced-colors: active) {
    button[part~="heading"] { color: ButtonText; }
    [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="current"]::before { background: Highlight; }
    button[part~="heading"]:focus-visible { outline-color: Highlight; }
  }
`;

/**
 * An entry: the main part, a link or a button with title and tag in the first line, the second line
 * and the figures below; the actions at its end. The main part takes clicks on the whole entry but
 * the actions, by a layer over it, and shows its focus around the entry. The current entry has the
 * container of the design and an indicator at its start.
 */
export const entryFrame = (d: EntrySize, c: EntryColors, color: Color) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  [part~="entry"] { position: relative; display: flex; align-items: center; min-width: 0; border-radius: ${px(d.radius)}; }
  [part~="entry"]:hover { background: color-mix(in srgb, ${color(c.title)} 8%, transparent); }
  [part~="current"], [part~="current"]:hover { background: ${color(c.current)}; }
  [part~="current"]::before {
    content: ""; position: absolute; inset-block: ${px(d.paddingBlock)}; inset-inline-start: 0; width: ${px(d.indicator)}; background: ${color(c.indicator)};
  }
  [part="body"] {
    flex: 1; display: flex; flex-direction: column; gap: ${px(d.lineGap)}; min-width: 0; padding: ${px(d.paddingBlock)} ${px(d.paddingInline)};
    /* An entry with a level is set in by a step per level below the first (#53). */
    padding-inline-start: calc(${px(d.paddingInline)} + var(--h5-entry-level, 0) * ${px(d.indent)});
  }
  [part="main"] {
    display: flex; align-items: center; gap: ${px(d.tagGap)}; min-width: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit;
    font: inherit; text-align: start; text-decoration: none; cursor: pointer;
  }
  [part="main"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
  [part="main"]:focus { outline: none; }
  [part~="entry"]:has([part="main"]:focus-visible) { outline: 2px solid ${color(c.focus)}; outline-offset: -2px; }
  [part="title"] {
    min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    font-size: ${px(d.titleSize)}; line-height: ${px(d.titleLine)}; color: ${color(c.title)};
  }
  [part="tag"] { flex: none; display: inline-flex; }
  [part="supporting"], [part="figures"] { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [part="supporting"] { font-size: ${px(d.supportingSize)}; line-height: ${px(d.supportingLine)}; color: ${color(c.supporting)}; }
  [part="figures"] { font-size: ${px(d.figuresSize)}; line-height: ${px(d.figuresLine)}; color: ${color(c.figures)}; font-variant-numeric: tabular-nums; }
  [part~="current"] :is([part="title"], [part="supporting"], [part="figures"]) { color: ${color(c.onCurrent)}; }
  [part="actions"] { position: relative; flex: none; display: flex; align-items: center; gap: ${px(d.actionsGap)}; padding-inline-end: ${px(d.paddingInline / 2)}; }
  [hidden] { display: none !important; }
  @media (forced-colors: active) {
    /*
     * The colors are forced, also those of the tags of the page; the current entry keeps its mark
     * by an outline.
     */
    [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="current"]::before { background: Highlight; }
    [part~="entry"]:has([part="main"]:focus-visible) { outline-color: Highlight; }
  }
`;

/** The colors of the headless entry list: the color of the page's text, the focus in Highlight. */
const headlessColors = {
  title: 'currentColor', supporting: 'currentColor', figures: 'currentColor', current: 'transparent', onCurrent: 'currentColor', indicator: 'currentColor',
  focus: 'Highlight', heading: 'currentColor',
};
const headlessSize = { paddingBlock: 4, radius: 0, indicator: 4 };

/** The entry list without a design (ARCH-framework-and-designs §5): its entries 2 px apart. */
export const entryListHeadless = [entryListFrame(2)];

/**
 * An entry without a design: in the color of the text, the current one bold with a bar of 4 px at
 * its start, the focus ringed in Highlight.
 */
export const entryHeadless = [entryFrame({
  ...headlessSize, paddingInline: 8, lineGap: 2, tagGap: 8, actionsGap: 4, indent: 16,
  titleSize: 16, titleLine: 24, supportingSize: 14, supportingLine: 20, figuresSize: 14, figuresLine: 20,
}, headlessColors, unsafeCSS), css`
  [part~="current"] [part="title"] { font-weight: bold; }
`];

/**
 * A group without a design: its heading bold, "▾" drawn in place of the icon of a group that folds,
 * turned while folded; folded with the current entry in it, a bar of 4 px at its start.
 */
export const entryGroupHeadless = [entryGroupFrame({ ...headlessSize, headingSize: 14, headingLine: 24, headingPadding: 8, gap: 2, chevron: 16 }, headlessColors, unsafeCSS), css`
  [part~="heading"] { font-weight: bold; }
`];
