import { css, unsafeCSS } from 'lit';
import { px } from '../../shared/css';

export interface EntrySize {
  paddingInline: number; paddingBlock: number; lineGap: number; tagGap: number; radius: number; indicator: number; actionsGap: number;
  titleSize: number; titleLine: number; supportingSize: number; supportingLine: number; figuresSize: number; figuresLine: number;
}
export interface EntryColors { title: string; supporting: string; figures: string; current: string; onCurrent: string; indicator: string; focus: string }
type Color = (role: string) => ReturnType<typeof unsafeCSS>;

/** The list: its entries one below the other, groups with their heading. */
export const entryListFrame = (gap: number) => css`
  :host { display: flex; flex-direction: column; gap: ${px(gap)}; min-width: 0; }
  :host([hidden]) { display: none; }
`;

export const entryGroupFrame = (d: { headingSize: number; headingLine: number; headingPadding: number; gap: number }, heading: string, color: Color) => css`
  :host { display: block; min-width: 0; }
  :host([hidden]) { display: none; }
  [part="heading"] { padding: ${px(d.headingPadding)}; font-size: ${px(d.headingSize)}; line-height: ${px(d.headingLine)}; color: ${color(heading)}; }
  [part="entries"] { display: flex; flex-direction: column; gap: ${px(d.gap)}; }
`;

/**
 * An entry: the main part, a link or a button with title and tag in the first line, the second line and the figures below; the actions
 * at its end. The main part takes clicks on the whole entry but the actions, by a layer over it, and shows its focus around the entry. The current entry has the container of the design and an indicator at its start.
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
    /* The colors are forced, also those of the tags of the page; the current entry keeps its mark by an outline. */
    [part~="current"] { outline: 2px solid Highlight; outline-offset: -2px; }
    [part~="current"]::before { background: Highlight; }
    [part~="entry"]:has([part="main"]:focus-visible) { outline-color: Highlight; }
  }
`;
