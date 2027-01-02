/**
 * The layout manager column (CMP-column-layout-by-attribute): stands the items one below the other,
 * each as wide as the column, which scrolls where it has a height. Without Lit, without DOM.
 */
import { positive } from '../length';
import type { LayoutManager, Placement } from '../layout';

/** Room for the widest focus ring of an item: 3 px wide, 2 px away from it. */
const RING = 5;

const height = ({ height: text }: Placement) => {
  const css = positive(text);
  return css ? `height: ${css};` : '';
};

export const column: LayoutManager = {
  name: 'column',
  attributes: ['height'],
  container: ['gap', 'height'],
  area: ({ gap }) => `display: flex; flex-direction: column; gap: ${positive(gap) ?? '0px'}; overflow: clip visible;`,
  size: (container) => (height(container) ? `box-sizing: border-box; ${height(container)}` : ''),
  item: 'flex: none; align-self: stretch; box-sizing: border-box; width: auto; margin: 0;',
  place: height,
  /*
   * Out of the flow it leaves no gap, and as wide as the column it gets the height that it will
   * have. Important, as a position from the page would leave the gap.
   */
  empty: 'position: absolute !important; inset-inline: 0;',
  /*
   * It scrolls only for items: what extends beyond the last one, such as its ring or the area it
   * can be pressed in, is no reason. An item that gets the focus comes into view with its ring.
   */
  scroll: `overflow: hidden auto; scroll-padding-block: ${RING}px;`,
  room: RING,
};
