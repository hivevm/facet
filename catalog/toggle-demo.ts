/** Demo page of checkbox and switch: measures the real component and draws its dimensions. */
import type { ToggleElement } from '../components/shared/toggle-element';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const NS = 'http://www.w3.org/2000/svg';

export interface Part {
  name: string;
  part: string;
  width: number;
  height: number;
  radius: number;
  /** Center, relative to the center of the component. */
  x?: number;
  shape?: boolean;
}
interface Box { x: number; y: number; width: number; height: number }

function node(tag: string, attrs: Record<string, string | number>, text?: string) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}
const round = (n: number) => String(Math.round(n * 10) / 10);

/** Width of every box on its own line below, height on the left where it differs. */
function dimensions(svg: SVGSVGElement, boxes: Box[]) {
  const line = (x1: number, y1: number, x2: number, y2: number) => svg.append(node('line', { x1, y1, x2, y2, class: 'dim' }));
  let y = Math.max(...boxes.map((b) => b.y + b.height)) + 12;
  for (const b of boxes) {
    line(b.x, y, b.x + b.width, y); line(b.x, y - 4, b.x, y + 4); line(b.x + b.width, y - 4, b.x + b.width, y + 4);
    svg.append(node('text', { x: b.x + b.width + 8, y: y + 4 }, round(b.width)));
    y += 16;
    if (Math.abs(b.width - b.height) < 0.5) continue;
    const x = Math.min(...boxes.map((o) => o.x)) - 12;
    line(x, b.y, x, b.y + b.height); line(x - 4, b.y, x + 4, b.y); line(x - 4, b.y + b.height, x + 4, b.y + b.height);
    svg.append(node('text', { x: x - 7, y: b.y + b.height / 2 + 4, 'text-anchor': 'end' }, round(b.height)));
  }
}

/** parts: specified dimensions in the current state. */
export function toggleDemo(el: ToggleElement, parts: () => Part[], apply: (target?: EventTarget | null) => void = () => {}) {
  const stage = $<HTMLElement>('#stage');
  const label = document.createElement('label');
  label.append(el);
  stage.append(label);
  el.setAttribute('aria-label', 'Demo');

  async function update(e?: Event) {
    el.disabled = $<HTMLInputElement>('#disabled').checked;
    apply(e?.target);
    await el.updateComplete;
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(el.shadowRoot!.getAnimations().map((a) => a.finished));

    const spec = parts();
    const origin = stage.getBoundingClientRect();
    const measured = spec.map(({ part }) => {
      const r = el.shadowRoot!.querySelector(`[part="${part}"]`)!.getBoundingClientRect();
      return { x: r.x - origin.x - stage.clientLeft, y: r.y - origin.y - stage.clientTop, width: r.width, height: r.height };
    });
    const rows = spec.flatMap((p, i): [string, number, number][] => p.width === p.height
      ? [[p.name, p.width, measured[i]!.width]]
      : [[`${p.name}, width`, p.width, measured[i]!.width], [`${p.name}, height`, p.height, measured[i]!.height]]);
    $('#table').replaceChildren(...rows.map(([name, want, got]) => {
      const ok = Math.abs(want - got) < 0.5;
      const row = document.createElement('tr');
      row.append(...[name, String(want), round(got), ok ? '✓' : '✗'].map((text) => {
        const td = document.createElement('td');
        td.textContent = text;
        return td;
      }));
      row.className = ok ? '' : 'bad';
      return row;
    }));

    const drawing = $<SVGSVGElement>('#drawing');
    const cx = 80, cy = 34;
    const boxes = spec.map((p) => ({ x: cx + (p.x ?? 0) - p.width / 2, y: cy - p.height / 2, width: p.width, height: p.height }));
    drawing.setAttribute('viewBox', '0 0 160 136');
    drawing.style.maxWidth = '320px';
    drawing.replaceChildren(...boxes.map((b, i) =>
      node('rect', { ...b, rx: spec[i]!.radius, class: spec[i]!.shape ? 'shape' : 'box' })));
    dimensions(drawing, boxes);

    const overlay = $<SVGSVGElement>('#overlay');
    overlay.replaceChildren();
    if ($<HTMLInputElement>('#show').checked) dimensions(overlay, measured);
  }
  $('#demo').addEventListener('change', update);
  addEventListener('resize', () => update());
  update();
}
