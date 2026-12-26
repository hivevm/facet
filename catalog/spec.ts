/** Draws anatomy, measurements and states of a component page on the real components, from its design.json. */
import type { LitElement } from 'lit';

interface Anatomy { name: string; part: string; side: Side; at?: number; ring?: boolean; variants?: string[] }
interface Measurement {
  name: string; size: string; variants?: string[];
  /** Distance between two edges, see edge(). */
  from?: string; to?: string; side?: Side; zone?: boolean; across?: string;
  /** Or a CSS property of a part. Not drawn. */
  part?: string; style?: string;
}
type Side = 'left' | 'right' | 'top' | 'bottom';
interface Box { left: number; top: number; right: number; bottom: number }
interface Design { minTouchTarget?: number; sizes: Record<string, Record<string, number>>; anatomy: Anatomy[]; measurements: Measurement[] }

const NS = 'http://www.w3.org/2000/svg';
const design: Design = JSON.parse(document.querySelector('#design')!.textContent!);

/* ---- States: shows a state that otherwise needs a pointer or the keyboard. Its selectors always match, with the same specificity. */
const FORCED: Record<string, RegExp> = { hovered: /:hover/g, focused: /:focus-visible|:focus-within/g, pressed: /:active/g };
for (const figure of document.querySelectorAll<HTMLElement>('[data-state]')) {
  const selectors = FORCED[figure.dataset.state!];
  const root = (figure.firstElementChild as LitElement).shadowRoot;
  if (!selectors || !root) continue;
  const css = root.adoptedStyleSheets.flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText)).join('\n');
  const forced = new CSSStyleSheet();
  forced.replaceSync(css.replace(selectors, ':not(._)'));
  root.adoptedStyleSheets = [forced];
}

/** One component with its drawing. Coordinates are relative to the canvas. */
class Canvas {
  readonly svg: SVGSVGElement;
  constructor(readonly root: HTMLElement, readonly zoom = 1) { this.svg = root.querySelector('svg.spec')!; }

  get component() { return this.root.querySelector<LitElement & { variant?: string; size?: string }>(':scope > :not(svg)')!; }
  get variant() { return this.root.dataset.variant ?? this.component.variant ?? ''; }
  /** A design with one size only accepts the others, but does not specify them. */
  get size() { return design.sizes[this.component.size ?? 'default'] ?? design.sizes.default!; }
  applies(entry: { variants?: string[] }) { return !entry.variants || entry.variants.includes(this.variant); }

  /** Visible part. "a b": b in a, "a|b": the first one that exists. */
  find(path: string): HTMLElement | undefined {
    for (const option of path.split('|')) {
      const selector = option.split(' ').map((name) => `[part~="${name}"]`).join(' ');
      const el = this.component.shadowRoot!.querySelector<HTMLElement>(selector);
      if (el && el.getBoundingClientRect().width > 0) return el;
    }
    return undefined;
  }

  relative(r: Box): Box {
    const o = this.svg.getBoundingClientRect();
    return { left: r.left - o.left, right: r.right - o.left, top: r.top - o.top, bottom: r.bottom - o.top };
  }
  box(el: Element, content = false): Box {
    const r = el.getBoundingClientRect(), css = getComputedStyle(el);
    const pad = (side: string) => (content ? parseFloat(css.getPropertyValue(`padding-${side}`)) * this.zoom : 0);
    return this.relative({ left: r.left + pad('left'), right: r.right - pad('right'), top: r.top + pad('top'), bottom: r.bottom - pad('bottom') });
  }
  /** As wide as the text in it, except for the area for input. */
  textBox(el: Element): Box {
    const box = this.box(el, true);
    if (!el.textContent!.trim() || el.matches('.control')) return box;
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = this.relative(range.getBoundingClientRect());
    return { ...box, left: Math.max(box.left, text.left), right: Math.min(box.right, text.right) };
  }

  /** "part.left", or "part.content.left" for the box without padding. */
  edge(ref: string) {
    const [path, ...rest] = ref.split('.'), side = rest.pop() as Side;
    const el = this.find(path!);
    return el && { el, side, content: rest.length > 0, value: this.box(el, rest.length > 0)[side] };
  }

  add(tag: string, attrs: Record<string, string | number>, text?: string) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text !== undefined) el.textContent = text;
    this.svg.append(el);
  }
  line(x1: number, y1: number, x2: number, y2: number, style: string) { this.add('line', { x1, y1, x2, y2, class: style }); }
  outline(b: Box, el?: Element) {
    const round = el && getComputedStyle(el).borderRadius === '50%';
    const [width, height] = [b.right - b.left, b.bottom - b.top];
    this.add('rect', { x: b.left, y: b.top, width, height, rx: round ? width / 2 : 0, class: 'dotted' });
  }
}

const union = (boxes: Box[]): Box => ({
  left: Math.min(...boxes.map((b) => b.left)), right: Math.max(...boxes.map((b) => b.right)),
  top: Math.min(...boxes.map((b) => b.top)), bottom: Math.max(...boxes.map((b) => b.bottom)),
});
const round = (n: number) => Math.round(n * 10) / 10;

type Edge = NonNullable<ReturnType<Canvas['edge']>>;
interface Value { name: string; want: number; got: number }
interface Measured extends Measurement, Value { edges?: [Edge, Edge] }

/** Values of all measurements that exist on this component. */
function measure(c: Canvas): Measured[] {
  return design.measurements.flatMap((m): Measured[] => {
    if (!c.applies(m)) return [];
    const want = c.size[m.size] ?? design[m.size as 'minTouchTarget']!;
    if (m.style) {
      const el = c.find(m.part!);
      return el ? [{ ...m, want, got: parseFloat(getComputedStyle(el).getPropertyValue(m.style)) }] : [];
    }
    const a = c.edge(m.from!), b = c.edge(m.to!);
    return a && b ? [{ ...m, want, got: (b.value - a.value) / c.zoom, edges: [a, b] }] : [];
  });
}

/** Dimension lines outside of the component, in lanes so that they do not overlap. Padding and gaps as areas. */
function drawMeasurements(c: Canvas): Value[] {
  c.svg.replaceChildren();
  const all = measure(c), drawn = all.filter((m) => m.edges);
  // Without an entry of the anatomy for this variant, there is nothing to measure against.
  const part = design.anatomy.find((a) => c.applies(a))?.part, container = part && c.find(part);
  if (!container || !drawn.length) return all;
  const outer = union([c.box(container), ...drawn.flatMap((m) => m.edges!.map((e) => c.box(e.el)))]);
  const lanes: Record<Side, [number, number][][]> = { left: [], right: [], top: [], bottom: [] };
  const outlined = new Set<string>();

  for (const m of drawn) {
    const side = m.side!, [a, b] = m.edges!;
    const horizontal = side === 'top' || side === 'bottom', sign = side === 'top' || side === 'left' ? -1 : 1;
    const across = c.box((m.across && c.find(m.across)) || container);
    // While the page loads or something moves, edges can be in the wrong order for a moment.
    if (m.zone && b.value > a.value) {
      c.add('rect', horizontal
        ? { x: a.value, y: across.top, width: b.value - a.value, height: across.bottom - across.top, class: 'zone' }
        : { x: across.left, y: a.value, width: across.right - across.left, height: b.value - a.value, class: 'zone' });
    }
    for (const e of [a, b]) {
      const box = c.box(e.el, e.content), key = Object.values(box).map(Math.round).join();
      if (e.el !== container && !outlined.has(key)) { outlined.add(key); c.outline(box, e.el); }
    }

    const text = String(round(m.got)), middle = (a.value + b.value) / 2;
    const half = Math.max((b.value - a.value) / 2, horizontal ? text.length * 4 : 7);
    const range: [number, number] = [middle - half + 2, middle + half - 2];
    let lane = lanes[side].findIndex((used) => used.every(([from, to]) => range[1] < from || range[0] > to));
    if (lane < 0) lane = lanes[side].push([]) - 1;
    lanes[side][lane]!.push(range);
    const at = outer[side] + sign * (10 + lane * (horizontal ? 28 : 30));

    for (const e of [a, b]) {
      const box = c.box(e.el);
      if (m.zone && !lane) continue;
      const start = m.zone ? across[side] : box[side];
      if (horizontal) c.line(e.value, start, e.value, at, 'dotted'); else c.line(start, e.value, at, e.value, 'dotted');
    }
    if (horizontal) {
      c.line(a.value, at, b.value, at, 'dim');
      for (const e of [a, b]) c.line(e.value, at - 4, e.value, at + 4, 'dim');
      c.add('text', { x: middle, y: at + (sign < 0 ? -8 : 17), 'text-anchor': 'middle' }, text);
    } else {
      c.line(at, a.value, at, b.value, 'dim');
      for (const e of [a, b]) c.line(at - 4, e.value, at + 4, e.value, 'dim');
      c.add('text', { x: at + sign * 8, y: middle + 4.5, 'text-anchor': sign < 0 ? 'end' : 'start' }, text);
    }
  }
  return all;
}

const DISTANCE = 44, PILL = { width: 24, height: 32 };

/** Numbered markers outside of the component. Parts are outlined, for a container the line ends with a ring on its edge. */
function drawAnatomy(c: Canvas) {
  c.svg.replaceChildren();
  const entries = design.anatomy.map((a, i) => ({ ...a, number: i + 1, el: c.applies(a) ? c.find(a.part) : undefined }));
  const outer = union(entries.flatMap(({ el }) => (el ? [c.box(el)] : [])));
  for (const { el, ring, side, at = 0.5, number } of entries) {
    if (!el) continue;
    const box = ring ? c.box(el) : c.textBox(el);
    if (!ring) c.outline(box, el);
    const horizontal = side === 'left' || side === 'right', sign = side === 'left' || side === 'top' ? -1 : 1;
    const x = horizontal ? box[side] : box.left + (box.right - box.left) * at;
    const y = horizontal ? box.top + (box.bottom - box.top) * at : box[side];
    const room = Math.min(outer.left, c.svg.clientWidth - outer.right) - PILL.width / 2 - 1;
    const mx = horizontal ? outer[side] + sign * Math.min(DISTANCE, room) : x, my = horizontal ? y : outer[side] + sign * DISTANCE;
    c.line(mx, my, x, y, ring ? 'leader' : 'leader dotted');
    if (ring) c.add('circle', { cx: x, cy: y, r: 3.5, class: 'marker' });
    c.add('rect', { x: mx - PILL.width / 2, y: my - PILL.height / 2, ...PILL, rx: PILL.width / 2, class: 'marker' });
    c.add('text', { x: mx, y: my + 5, 'text-anchor': 'middle' }, String(number));
  }
}

const canvases = (section: string) => [...document.querySelectorAll<HTMLElement>(`#${section} .canvas`)]
  .map((el) => new Canvas(el, Number(el.dataset.zoom ?? 1)));
const anatomy = canvases('anatomy'), measurements = canvases('measurements');
const stage = new Canvas(document.querySelector('#stage')!);

/** One column for each drawing. Differences to the specification stand out. */
function table(columns: Value[][]) {
  const names = [...new Set(design.measurements.map((m) => m.name))];
  document.querySelector('#table')!.replaceChildren(...names.map((name) => {
    const row = document.createElement('tr');
    const values = columns.map((column) => column.find((v) => v.name === name));
    row.append(...[name, ...values.map((v) => (!v ? '–' : Math.abs(v.want - v.got) < 0.5 ? String(v.want) : `${round(v.got)} instead of ${v.want}`))].map((text) => {
      const cell = document.createElement('td');
      cell.textContent = text;
      if (text.includes(' instead of ')) cell.className = 'bad';
      return cell;
    }));
    return row;
  }));
  const bad = document.querySelectorAll('#table .bad').length;
  document.querySelector('#result')!.textContent = bad
    ? `${bad} measured values differ from the specification.` : 'Measured on the components above. All values match the specification.';
}

async function drawStage() {
  const { component } = stage;
  await component.updateComplete;
  await new Promise(requestAnimationFrame);
  await Promise.allSettled(component.shadowRoot!.getAnimations().map((a) => a.finished));
  if (document.querySelector<HTMLInputElement>('#show')!.checked) drawMeasurements(stage); else stage.svg.replaceChildren();
}
function drawAll() {
  anatomy.forEach(drawAnatomy);
  table(measurements.map(drawMeasurements));
  drawStage();
}

await Promise.all([...anatomy, ...measurements].map((c) => c.component.updateComplete));
await document.fonts.ready;
drawAll();
for (const type of ['change', 'input', 'focusin', 'focusout']) document.querySelector('#demo')!.addEventListener(type, drawStage);
new ResizeObserver(drawAll).observe(document.querySelector('.column')!);
