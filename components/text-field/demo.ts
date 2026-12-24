import './renderers/material';
import '../button/renderers/material';
import design from './spec/design.json';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const NS = 'http://www.w3.org/2000/svg';
const d = design.sizes.default;

/** Mini factory. The metadata format is a placeholder. */
type Meta = { type: 'h5-text-field' | 'h5-button'; id: string; props: Record<string, unknown>; text?: string; visibleWhenFilled?: string };
function build(host: Element, metas: Meta[]) {
  const made = new Map<string, any>();
  for (const meta of metas) {
    const el = document.createElement(meta.type) as any;
    Object.assign(el, meta.props);
    if (meta.text) el.textContent = meta.text;
    made.set(meta.id, el);
    host.append(el);
  }
  const apply = () => {
    for (const m of metas) if (m.visibleWhenFilled) made.get(m.id).hidden = !made.get(m.visibleWhenFilled).value.trim();
  };
  host.addEventListener('input', apply);
  apply();
  return made;
}

function node(tag: string, attrs: Record<string, string | number>, text?: string | number) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = String(text);
  return el;
}

/** Height and side padding, for drawing and overlay. */
function dimensions(svg: SVGSVGElement, x: number, y: number, w: number, h: number, pad: number) {
  const line = (x1: number, y1: number, x2: number, y2: number) => svg.append(node('line', { x1, y1, x2, y2, class: 'dim' }));
  const text = (tx: number, ty: number, t: number, anchor = 'middle') =>
    svg.append(node('text', { x: tx, y: ty, 'text-anchor': anchor }, Math.round(t * 10) / 10));
  line(x - 10, y, x - 10, y + h); line(x - 14, y, x - 6, y); line(x - 14, y + h, x - 6, y + h);
  text(x - 17, y + h / 2 + 4, h, 'end');
  for (const zx of [x, x + w - pad]) {
    svg.append(node('rect', { x: zx, y, width: pad, height: h, class: 'zone' }));
    line(zx + pad / 2, y + h, zx + pad / 2, y + h + 12);
    text(zx + pad / 2, y + h + 26, pad);
  }
}

const stage = $<HTMLElement>('#stage');
const field = build(stage, [{ type: 'h5-text-field', id: 'name', props: { label: 'Name', supporting: 'First and last name', required: true, maxLength: 30 } }]).get('name');
build($('#interplay'), [
  { type: 'h5-text-field', id: 'name', props: { label: 'Name', required: true } },
  { type: 'h5-button', id: 'save', props: { size: 's' }, text: 'Save', visibleWhenFilled: 'name' },
]);

async function update() {
  field.variant = $<HTMLSelectElement>('#variant').value;
  field.disabled = $<HTMLInputElement>('#disabled').checked;
  await field.updateComplete;
  await new Promise(requestAnimationFrame);

  const part = (n: string) => field.shadowRoot.querySelector(`[part="${n}"]`) as HTMLElement;
  const box = part('field').getBoundingClientRect();
  const input = part('input');
  const measured: [string, number, number][] = [
    ['Height', d.height, box.height],
    ['Side padding', d.padding, parseFloat(getComputedStyle(input).paddingLeft)],
    ['Input font size', d.fontSize, parseFloat(getComputedStyle(input).fontSize)],
    ['Supporting text font size', d.supportSize, parseFloat(getComputedStyle(part('support')).fontSize)],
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
  drawing.replaceChildren(node('rect', { x: 50, y: 10, width: box.width, height: d.height, rx: d.radius, class: 'shape' }));
  drawing.setAttribute('viewBox', `0 0 ${box.width + 70} ${d.height + 50}`);
  drawing.style.maxWidth = `${box.width + 70}px`;
  dimensions(drawing, 50, 10, box.width, d.height, d.padding);

  const overlay = $<SVGSVGElement>('#overlay');
  overlay.replaceChildren();
  if ($<HTMLInputElement>('#show').checked) {
    const s = stage.getBoundingClientRect();
    dimensions(overlay, box.left - s.left, box.top - s.top, box.width, measured[0][2], measured[1][2]);
  }
}

$('#variant').replaceChildren(...Object.keys(design.variants).map((v) => new Option(v)));
document.querySelectorAll('input, select').forEach((i) => i.addEventListener('change', update));
addEventListener('resize', update);
document.fonts.ready.then(update);
