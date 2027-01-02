/**
 * The layout manager column (CMP-column-layout-by-attribute): stands the items one below the other,
 * each as wide as the column, which scrolls where it has a height. Without Lit, without DOM.
 */
import { cssLength } from '../length';
import type { LayoutManager, Placement } from '../layout';

/** Room for the widest focus ring of an item: 3 px wide, 2 px away from it. */
const RING = 5;

/** A height or a gap as CSS. Undefined for what is none, and for a negative one. */
function length(text: string | null | undefined): string | undefined {
  const css = cssLength(text ?? '');
  return css?.startsWith('-') ? undefined : css;
}

/**
 * The gap as CSS, its percentages in pixels of the base: a margin, which takes back the gap of an
 * item without a height, would take a percentage of the width.
 */
const gap = (container: Placement, base: number) =>
  (length(container.gap) ?? '0px').replace(/([\d.]+(?:e[+-]?\d+)?)%/gi, (_, percent: string) => `${(Number(percent) * base) / 100}px`);

const height = ({ height: text }: Placement) => {
  const css = length(text);
  return css ? `height: ${css};` : '';
};

export const column: LayoutManager = {
  name: 'column',
  attributes: ['height'],
  container: ['gap', 'height'],
  area: (container, base, scrolls) => `position: relative; display: flex; flex-direction: column; gap: ${gap(container, base)}; `
    /*
     * It scrolls only for items: what extends beyond the last one, such as its ring or the area it
     * can be pressed in, is no reason. An item that gets the focus comes into view with its ring.
     */
    + (scrolls ? `overflow: hidden auto; scroll-padding-block: ${RING}px;` : 'overflow: clip visible;'),
  item: 'flex: none; align-self: stretch; box-sizing: border-box; width: auto; margin: 0;',
  host: height,
  place: height,
  /*
   * It stays in the column, so that its height is known once it has one. Important, as a page often
   * sets every margin to 0.
   */
  empty: (container, base) => `margin: calc(-1 * max(0px, ${gap(container, base)})) 0 0 !important;`,
  room: RING,
};
