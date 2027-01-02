/**
 * The layout manager anchor (CMP-anchor-layout-with-size): ties each item to the sides of the area
 * that it names, in `anchor` or in attributes of their own. Without Lit, without DOM.
 */
import { cssLength, positive } from '../length';
import type { LayoutManager, Placement } from '../layout';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
type Side = (typeof SIDES)[number];
/** The distance to each side an item is tied to, as a CSS length, percentage or calculation. */
export type Anchors = Partial<Record<Side, string>>;

/**
 * The entries of `anchor`, separated by spaces. Between a pair of parentheses, spaces belong to a
 * calculation; one without its pair holds no entry together, so that the other sides count.
 */
function entries(list: string): string[] {
  const open: number[] = [], within = new Set<number>();
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') open.push(i);
    else if (list[i] === ')' && open.length) for (let j = open.pop()!; j < i; j++) within.add(j);
  }
  const found = [''];
  for (let i = 0; i < list.length; i++) {
    if (/\s/.test(list[i]!) && !within.has(i)) found.push('');
    else found[found.length - 1] += list[i];
  }
  return found;
}

/** The sides an item is tied to, from its attributes. */
export function anchorsOf(placement: Placement): Anchors {
  const anchors: Anchors = {};
  // A side alone is at 0. A wrong distance is ignored, the side still counts.
  const tie = (side: Side, text: string) => { anchors[side] = (text.trim() ? cssLength(text) : '0px') ?? anchors[side] ?? '0px'; };
  const fill = () => { for (const side of SIDES) anchors[side] = '0px'; };

  const list = placement.anchor ?? null;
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
 * an image, a field or an iframe would keep its own. With a size of its own, an item between both
 * stands at the first. The start is that of a line of text in the item, which is at the top or
 * bottom in vertical text: the free side is auto, to take it back.
 */
function axis(anchors: Anchors, from: Side, to: Side, size: 'width' | 'height', start: string, text: string | null | undefined): string[] {
  const a = anchors[from], b = anchors[to], own = positive(text);
  return [
    ...(a || b ? [`${from}: ${a ?? 'auto'}`, `${to}: ${(own && a ? undefined : b) ?? 'auto'}`] : [`${start}: 0`]),
    ...(own ? [`${size}: ${own}`] : a && b ? [`${size}: calc(100% - ${a} - ${b})`] : []),
  ];
}

export const anchor: LayoutManager = {
  name: 'anchor',
  attributes: ['anchor', ...SIDES, 'width', 'height'],
  // Not hidden: an area with hidden overflow still scrolls to what gets the focus.
  area: () => 'overflow: clip;',
  // Isolated, so that a z-index within an item does not lift it above a later one.
  item: 'position: absolute; box-sizing: border-box; margin: 0; isolation: isolate;',
  positions: true,
  place(placement) {
    const anchors = anchorsOf(placement);
    return [...axis(anchors, 'left', 'right', 'width', 'inset-inline-start', placement.width), ...axis(anchors, 'top', 'bottom', 'height', 'top', placement.height)]
      .map((declaration) => `${declaration};`).join(' ');
  },
};
