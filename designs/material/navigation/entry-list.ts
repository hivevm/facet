import { css } from 'lit';
import design from './entry-list.json';
import { EntryElement, EntryGroupElement, EntryListElement } from '../../../components/navigation/entry-list/element';
import { entryFrame, entryGroupFrame, entryListFrame } from '../../../components/navigation/entry-list/frame';
import { color } from '../css';
import { icons } from '../icons';

const d = design.sizes.default, { entry } = design.variants;

/**
 * The items of a list of Material 3, the current one as the active indicator of the navigation
 * drawer (CMP-navigation-category).
 */
export class H5EntryList extends EntryListElement {
  static styles = [entryListFrame(d.gap)];
}

export class H5Entry extends EntryElement {
  static styles = [entryFrame(d, entry, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part~="current"] [part="title"] { font-weight: 500; }
  `];
}

export class H5EntryGroup extends EntryGroupElement {
  protected readonly chevron = icons.chevronDown;
  static styles = [entryGroupFrame(d, entry, color), css`
    :host { font-family: var(--md-ref-typeface-plain, Roboto, system-ui, sans-serif); }
    [part="heading"] { font-weight: 500; }
  `];
}

customElements.define('h5-entry-list', H5EntryList);
customElements.define('h5-entry', H5Entry);
customElements.define('h5-entry-group', H5EntryGroup);
