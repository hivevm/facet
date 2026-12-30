import { css } from 'lit';
import design from './entry-list.json';
import type { DesignEntry } from '../../../components/shared/design';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/navigation/entry-list/frame';
import { color } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry: v } = design.variants;

/**
 * The items of a list of Material 3, the current one as the active indicator of the navigation
 * drawer (CMP-navigation-category).
 */
export const entryList: DesignEntry = { styles: [entryListFrame(d.gap)] };

export const entry: DesignEntry = {
  styles: [entryFrame(d, v, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part~="current"] [part="title"] { font-weight: 500; }
  `],
};

export const entryGroup: DesignEntry = {
  icons: { chevron: icons.chevronDown },
  styles: [entryGroupFrame(d, v, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="heading"] { font-weight: 500; }
  `],
};
