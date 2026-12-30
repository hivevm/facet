import { css } from 'lit';
import design from './entry-list.json';
import type { Entry } from '../../../components/shared/design';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/navigation/entry-list/frame';
import { color } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry: v } = design.variants;

/**
 * The items of a list of Material 3, the current one as the active indicator of the navigation
 * drawer (CMP-navigation-category).
 */
export const entryList: Entry<'entry-list'> = { styles: [entryListFrame(d.gap)] };

export const entry: Entry<'entry'> = {
  styles: [entryFrame(d, v, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part~="current"] [part="title"] { font-weight: 500; }
  `],
};

export const entryGroup: Entry<'entry-group'> = {
  icons: { chevron: icons.chevronDown },
  styles: [entryGroupFrame(d, v, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="heading"] { font-weight: 500; }
  `],
};
