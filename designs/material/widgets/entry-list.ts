import { css } from 'lit';
import design from './entry-list.json';
import type { Entry } from '../../../components/shared/design';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/widgets/entry-list/frame';
import { color } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry: v } = design.variants;

/**
 * The items of a list of Material 3, the current one as the active indicator of the navigation
 * drawer (CMP-breadcrumbs-and-entry-list).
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
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part~="current"] [part="title"] { font-weight: 500; }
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
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="heading"] { font-weight: 500; }
  `],
};
