/** Demo page of text field, select and segmented button: measures the real component and draws its dimensions. */
import type { LitElement } from 'lit';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const NS = 'http://www.w3.org/2000/svg';

function node(tag: string, attrs: Record<string, string | number>, text?: string | number) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = String(text);
  return el;
}

/** Height and side padding, for drawing and overlay. */
function dimensions(svg: SVGSVGElement, x: number, y: number, w: number, h: number, left: number, right: number) {
  const line = (x1: number, y1: number, x2: number, y2: number) => svg.append(node('line', { x1, y1, x2, y2, class: 'dim' }));
  const text = (tx: number, ty: number, t: number, anchor = 'middle') =>
    svg.append(node('text', { x: tx, y: ty, 'text-anchor': anchor }, Math.round(t * 10) / 10));
  line(x - 10, y, x - 10, y + h); line(x - 14, y, x - 6, y); line(x - 14, y + h, x - 6, y + h);
  text(x - 17, y + h / 2 + 4, h, 'end');
  for (const [zx, pad] of [[x, left], [x + w - right, right]] as const) {
    svg.append(node('rect', { x: zx, y, width: pad, height: h, class: 'zone' }));
    line(zx + pad / 2, y + h, zx + pad / 2, y + h + 12);
    text(zx + pad / 2, y + h + 26, pad);
  }
}

interface Demo {
  field: LitElement & { variant?: string; disabled: boolean };
  /** Part that is measured. */
  box?: string;
  /** Specified dimensions. */
  size: { height: number; radius: number; left: number; right: number };
  /** Measured side padding. */
  padding: (part: (name: string) => HTMLElement) => { left: number; right: number };
  /** Further measurements: name, specified, measured. */
  rows: (part: (name: string) => HTMLElement) => [string, number, number][];
  apply?: () => void;
}

export function fieldDemo({ field, box: outer = 'field', size, padding, rows, apply = () => {} }: Demo) {
  const stage = $<HTMLElement>('#stage');
  const part = (name: string) => field.shadowRoot!.querySelector<HTMLElement>(`[part="${name}"]`)!;

  async function update() {
    const variant = document.querySelector<HTMLInputElement>('#variant');
    if (variant) field.variant = variant.value;
    field.disabled = $<HTMLInputElement>('#disabled').checked;
    apply();
    await field.updateComplete;
    await new Promise(requestAnimationFrame);

    const box = part(outer).getBoundingClientRect();
    const side = padding(part);
    const measured: [string, number, number][] = [
      ['Height', size.height, box.height],
      ...(size.left === size.right
        ? [['Side padding', size.left, side.left]]
        : [['Left padding', size.left, side.left], ['Right padding', size.right, side.right]]) as [string, number, number][],
      ...rows(part),
    ];
    $('#table').replaceChildren(...measured.map(([name, want, got]) => {
      const row = document.createElement('tr');
      const ok = Math.abs(want - got) < 0.5;
      for (const t of [name, want, Math.round(got * 10) / 10, ok ? '✓' : '✗']) {
        const td = document.createElement('td'); td.textContent = String(t); row.append(td);
      }
      row.className = ok ? '' : 'bad';
      return row;
    }));

    const drawing = $<SVGSVGElement>('#drawing');
    drawing.replaceChildren(node('rect', { x: 50, y: 10, width: box.width, height: size.height, rx: size.radius, class: 'shape' }));
    drawing.setAttribute('viewBox', `0 0 ${box.width + 70} ${size.height + 50}`);
    drawing.style.maxWidth = `${box.width + 70}px`;
    dimensions(drawing, 50, 10, box.width, size.height, size.left, size.right);

    const overlay = $<SVGSVGElement>('#overlay');
    overlay.replaceChildren();
    if ($<HTMLInputElement>('#show').checked) {
      const s = stage.getBoundingClientRect();
      dimensions(overlay, box.left - s.left, box.top - s.top, box.width, box.height, side.left, side.right);
    }
  }
  $('#demo').addEventListener('change', update);
  addEventListener('resize', update);
  document.fonts.ready.then(update);
}
