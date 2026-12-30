import { css } from 'lit';
import design from './entry-list.json';
import type { Entry } from '../../../components/shared/design';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/navigation/entry-list/frame';
import { color, font } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry: v } = design.variants;

/**
 * The items of the side navigation of Carbon, the current one with a bar in the interactive color
 * (CMP-navigation-category).
 */
export const entryList: Entry<'entry-list'> = { styles: [entryListFrame(d.gap)] };

export const entry: Entry<'entry'> = {
  styles: [entryFrame(d, v, color), css`
    :host { font-family: ${font}; }
    :host { letter-spacing: 0.16px; }
    [part~="current"] [part="title"] { font-weight: 600; }
  `],
};

export const entryGroup: Entry<'entry-group'> = {
  icons: { chevron: icons.chevronDown },
  styles: [entryGroupFrame(d, v, color), css`
    :host { font-family: ${font}; }
    [part="heading"] { font-weight: 400; }
  `],
};
