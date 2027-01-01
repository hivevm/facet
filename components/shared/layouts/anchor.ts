/**
 * The layout manager anchor (CMP-anchor-layout-with-calc): ties each item to the sides of the area
 * that it names, in `anchors` or in attributes of their own. Without Lit, without DOM.
 */
import type { LayoutManager, Placement } from '../layout';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
type Side = (typeof SIDES)[number];
/** The distance to each side an item is tied to, as a CSS length or percentage. */
export type Anchors = Partial<Record<Side, string>>;

const NUMBER = String.raw`[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?`;
/** The units of a length in CSS, relative to a font, the window or a container, and absolute. */
const UNITS = 'r?em|r?ex|r?cap|r?ch|r?ic|r?lh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max)|cm|mm|q|in|pt|pc|px|%';
const DISTANCE = new RegExp(`^(${NUMBER})(${UNITS})?$`, 'i');

/** A distance as CSS: a number means pixels. Undefined for what is no distance. */
function distance(text: string): string | undefined {
  const [, number, unit] = DISTANCE.exec(text.trim()) ?? [];
  return number === undefined ? undefined : `${number}${unit ?? 'px'}`;
}

/** The sides an item is tied to, from its attributes. */
export function anchorsOf(placement: Placement): Anchors {
  const anchors: Anchors = {};
  // A side alone is at 0. A wrong distance is ignored, the side still counts.
  const tie = (side: Side, text: string) => { anchors[side] = (text.trim() ? distance(text) : '0px') ?? anchors[side] ?? '0px'; };
  const fill = () => { for (const side of SIDES) anchors[side] = '0px'; };

  const list = placement.anchors ?? null;
  if (list !== null) {
    for (const entry of list.split(/\s+/)) {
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
