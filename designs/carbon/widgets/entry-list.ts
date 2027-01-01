import { css } from 'lit';
import design from './entry-list.json';
import type { Entry } from '../../../components/shared/design';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/widgets/entry-list/frame';
import { color, font } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry: v } = design.variants;

/**
 * The items of the side navigation of Carbon, the current one with a bar in the interactive color
 * (CMP-breadcrumbs-and-entry-list).
 */
export const entryList: Entry<'entry-list'> = { styles: [entryListFrame(d.gap)] };

export const entry: Entry<'entry'> = {
  styles: [entryFrame(d), css`
    [part~="entry"]:hover { background: color-mix(in srgb, ${color(v.title)} 8%, transparent); }
    [part~="current"], [part~="current"]:hover { background: ${color(v.current)}; }
    [part~="current"]::before { background: ${color(v.indicator)}; }
    [part~="entry"]:has([part="main"]:focus-visible) { outline-color: ${color(v.focus)}; }
    [part="title"] { color: ${color(v.title)}; }
    [part="supporting"] { color: ${color(v.supporting)}; }
    [part="figures"] { color: ${color(v.figures)}; }
    [part="icon"] { color: ${color(v.icon)}; }
    [part~="current"] :is([part="icon"], [part="title"], [part="supporting"], [part="figures"]) { color: ${color(v.onCurrent)}; }
    :host { font-family: ${font}; }
    :host { letter-spacing: 0.16px; }
    [part~="current"] [part="title"] { font-weight: 600; }
  `],
};

export const entryGroup: Entry<'entry-group'> = {
  icons: { chevron: icons.chevronDown },
  styles: [entryGroupFrame(d), css`
    [part~="heading"] { color: ${color(v.heading)}; }
    button[part~="heading"]:not([part~="current"]):hover { background: color-mix(in srgb, ${color(v.title)} 8%, transparent); }
    button[part~="heading"]:focus-visible { outline-color: ${color(v.focus)}; }
    [part~="current"], [part~="current"]:hover { background: ${color(v.current)}; color: ${color(v.onCurrent)}; }
    [part~="current"]::before { background: ${color(v.indicator)}; }
    :host { font-family: ${font}; }
    [part="heading"] { font-weight: 400; }
  `],
};
