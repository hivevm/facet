import { css } from 'lit';
import design from '../spec/design.carbon.json';
import { EntryElement, EntryGroupElement, EntryListElement } from '../element';
import { entryFrame, entryGroupFrame, entryListFrame } from '../frame';
import { color, font } from '../../../shared/carbon/css';
import { icons } from '../../../shared/carbon/icons';

const d = design.sizes.default, { entry } = design.variants;

/**
 * The items of the side navigation of Carbon, the current one with a bar in the interactive color
 * (CMP-navigation-category).
 */
export class H5EntryList extends EntryListElement {
  static styles = [entryListFrame(d.gap)];
}

export class H5Entry extends EntryElement {
  static styles = [entryFrame(d, entry, color), css`
    :host { font-family: ${font}; }
    :host { letter-spacing: 0.16px; }
    [part~="current"] [part="title"] { font-weight: 600; }
  `];
}

export class H5EntryGroup extends EntryGroupElement {
  protected readonly chevron = icons.chevronDown;
  static styles = [entryGroupFrame(d, entry, color), css`
    :host { font-family: ${font}; }
    [part="heading"] { font-weight: 400; }
  `];
}

customElements.define('h5-entry-list', H5EntryList);
customElements.define('h5-entry', H5Entry);
customElements.define('h5-entry-group', H5EntryGroup);
