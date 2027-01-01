/**
 * The layout manager anchor (CMP-anchor-layout-with-calc): ties each item to the sides of the area
 * that it names, in `anchors` or in attributes of their own. Without Lit, without DOM.
 */
import { cssLength } from '../length';
import type { LayoutManager, Placement } from '../layout';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
type Side = (typeof SIDES)[number];
/** The distance to each side an item is tied to, as a CSS length, percentage or calculation. */
export type Anchors = Partial<Record<Side, string>>;

/**
 * The entries of `anchors`, separated by spaces. Within parentheses, spaces belong to a
 * calculation; where one is not closed, every space separates, so that the other sides count.
 */
function entries(list: string): string[] {
  const found = [''];
  let depth = 0;
  for (const c of list) {
    if (c === '(') depth++;
    else if (c === ')' && depth) depth--;
    if (!depth && /\s/.test(c)) found.push('');
    else found[found.length - 1] += c;
  }
  return depth ? list.split(/\s+/) : found;
}

/** The sides an item is tied to, from its attributes. */
export function anchorsOf(placement: Placement): Anchors {
  const anchors: Anchors = {};
  // A side alone is at 0. A wrong distance is ignored, the side still counts.
  const tie = (side: Side, text: string) => { anchors[side] = (text.trim() ? cssLength(text) : '0px') ?? anchors[side] ?? '0px'; };
  const fill = () => { for (const side of SIDES) anchors[side] = '0px'; };

  const list = placement.anchors ?? null;
  if (list !== null) {
    for (const entry of entries(list)) {
      const [name, ...rest] = entry.split(':');
      const side = SIDES.find((s) => s === name);
      if (side) tie(side, rest.join(':'));
    }
    // Also "fill", which names no side.
    if (!Object.keys(anchors).length) fill();
  } else if (SIDES.every((side) => (placement[side] ?? null) === null)) fill();
  for (const side of SIDES) {
    const own = placement[side] ?? null;
    if (own !== null) tie(side, own);
  }
  return anchors;
}

/**
 * One axis: between both sides, at one, or at its start. The size between both sides is given, as
 * an image, a field or an iframe would keep its own.
 */
function axis(anchors: Anchors, from: Side, to: Side, size: string, start: string): string[] {
  const a = anchors[from], b = anchors[to];
  return [
    ...(a ? [`${from}: ${a}`] : []), ...(b ? [`${to}: ${b}`] : []),
    ...(a && b ? [`${size}: calc(100% - ${a} - ${b})`] : a || b ? [] : [`${start}: 0`]),
  ];
}

export const anchor: LayoutManager = {
  name: 'anchor',
  attributes: ['anchors', ...SIDES],
  // Not hidden: an area with hidden overflow still scrolls to what gets the focus.
  area: 'position: relative; overflow: clip;',
  // Isolated, so that a z-index within an item does not lift it above a later one.
  item: 'position: absolute; box-sizing: border-box; margin: 0; isolation: isolate;',
  place(placement) {
    const anchors = anchorsOf(placement);
    return [...axis(anchors, 'left', 'right', 'width', 'inset-inline-start'), ...axis(anchors, 'top', 'bottom', 'height', 'top')]
      .map((declaration) => `${declaration};`).join(' ');
  },
};
