import { css, unsafeCSS } from 'lit';

const COLUMNS = 12;
/** Between two columns, in pixels. */
const GUTTER = 24;
/**
 * The sizes a value of `columns` and of `offset` may name, each with the width of the row from
 * which it applies (CMP-row-with-offsets §7). The same in every design, as they are part of the
 * arrangement.
 */
const SIZES = [['sm', 576], ['md', 768], ['lg', 1024], ['xl', 1280], ['2xl', 1536]] as const;

/** So many columns of the row, each with the gutter after it. */
const share = (n: number) => `(100% + ${GUTTER}px) * ${n} / ${COLUMNS}`;

/** What the browser places itself is no column. */
const APART = 'dialog, [popover]';
/** A child whose `columns` are those of the row: a data table names its own with it (§5). */
const own = `:not(h5-data-table, ${APART})`;

/**
 * The rules of one size: a width per number of columns, with the gutters between them, or the width
 * the child has by itself, and a margin per number of columns left empty, with their gutters. The
 * margin is on the side where the row starts, whatever the direction of the child, and important,
 * as a reset of the page such as `* { margin: 0 }` would remove it (§14).
 */
const spans = (prefix: string) => [
  `::slotted([columns~="${prefix}auto"]${own}) { width: revert-layer; }`,
  ...Array.from({ length: COLUMNS }, (_, i) => `::slotted([columns~="${prefix}${i + 1}"]${own}) { width: calc(${share(i + 1)} - ${GUTTER}px); }`),
  ...[['ltr', 'left'], ['rtl', 'right']].flatMap(([dir, side]) => Array.from({ length: COLUMNS }, (_, i) =>
    `:host(:dir(${dir})) ::slotted([offset~="${prefix}${i}"]:not(${APART})) { margin-${side}: calc(${share(i)}) !important; }`)),
].join('\n');

/**
 * What the children take, from their attribute alone, so that the row writes nothing on them. The
 * CSS of the page wins over ::slotted(), but for what is important. A later rule wins over an
 * earlier one, so the sizes stand in their order.
 */
const columns = unsafeCSS([spans(''), ...SIZES.map(([size, from]) => `@container (min-width: ${from}px) {\n${spans(`${size}:`)}\n}`)].join('\n'));

/**
 * The row, the same in every design and without one (CMP-row-with-offsets). The element
 * is the container whose width the sizes measure. What the browser places itself, a <dialog> or a
 * popover, is no column.
 */
export const rowHeadless = css`
  :host { display: block; container-type: inline-size; }
  :host([hidden]) { display: none; }
  [part="row"] { display: flex; flex-wrap: wrap; column-gap: ${GUTTER}px; }
  :host([align="start"]) [part="row"] { align-items: flex-start; }
  :host([align="center"]) [part="row"] { align-items: center; }
  :host([align="end"]) [part="row"] { align-items: flex-end; }
  :host([justify="center"]) [part="row"] { justify-content: center; }
  :host([justify="end"]) [part="row"] { justify-content: flex-end; }
  :host([justify="around"]) [part="row"] { justify-content: space-around; }
  :host([justify="between"]) [part="row"] { justify-content: space-between; }
  :host([justify="evenly"]) [part="row"] { justify-content: space-evenly; }
  ::slotted(:not(${unsafeCSS(APART)})) { box-sizing: border-box; flex: 1 1 0; min-width: 0; max-width: 100%; margin-inline: 0; }
  ::slotted([align-self="start"]) { align-self: flex-start; }
  ::slotted([align-self="center"]) { align-self: center; }
  ::slotted([align-self="end"]) { align-self: flex-end; }
  ::slotted([columns]${unsafeCSS(own)}) { flex: none; width: 100%; }
  ${columns}
`;
