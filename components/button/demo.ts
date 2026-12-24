import './renderers/material';
import design from './spec/design.json';

type Size = keyof typeof design.sizes;
const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const PEN = 'M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z';
const NS = 'http://www.w3.org/2000/svg';

/** Mini factory: the UI is created from metadata only. The format is a placeholder. */
function create(meta: { size: Size; variant: string; label: string; icon: boolean; disabled: boolean }) {
  const el = document.createElement('h5-button');
  Object.assign(el, { size: meta.size, variant: meta.variant, disabled: meta.disabled });
  if (meta.icon) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('slot', 'icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', PEN);
    svg.append(path);
    el.append(svg);
  }
  el.append(meta.label);
  return el;
}

function node(tag: string, attrs: Record<string, string | number>, text?: string | number) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  if (text !== undefined) el.textContent = String(text);
  return el;
}

/** Dimension drawing from numbers: the same function for drawing and overlay. */
function dimensions(svg: SVGSVGElement, x: number, y: number, w: number,
                    m: { height: number; padding: number; icon?: number; gap?: number }) {
  const h = m.height;
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    svg.append(node('line', { x1, y1, x2, y2, class: 'dim' }));
  const text = (tx: number, ty: number, t: number, anchor = 'middle') =>
    svg.append(node('text', { x: tx, y: ty, 'text-anchor': anchor }, Math.round(t * 10) / 10));
  const zone = (zx: number, zw: number) =>
    svg.append(node('rect', { x: zx, y, width: zw, height: h, class: 'zone' }));
  line(x - 10, y, x - 10, y + h); line(x - 14, y, x - 6, y); line(x - 14, y + h, x - 6, y + h);
  text(x - 17, y + h / 2 + 4, h, 'end');
  for (const zx of [x, x + w - m.padding]) {
    zone(zx, m.padding);
    line(zx + m.padding / 2, y + h, zx + m.padding / 2, y + h + 12);
    text(zx + m.padding / 2, y + h + 26, m.padding);
  }
  if (m.icon !== undefined && m.gap !== undefined) {
    const ix = x + m.padding, gx = ix + m.icon;
    svg.append(node('rect', { x: ix, y: y + (h - m.icon) / 2, width: m.icon, height: m.icon, class: 'box' }));
    line(ix + m.icon / 2, y + (h - m.icon) / 2, ix + m.icon / 2, y - 10);
    text(ix + m.icon / 2, y - 15, m.icon);
    zone(gx, m.gap);
    line(gx + m.gap / 2, y + h, gx + m.gap / 2, y + h + 26);
    text(gx + m.gap / 2, y + h + 40, m.gap);
  }
}

function measure(el: HTMLElement) {
  const root = el.shadowRoot!;
  const part = (n: string) => root.querySelector<HTMLElement>(`[part="${n}"]`)!;
  const button = part('button'), b = button.getBoundingClientRect();
  const icon = part('icon'), label = part('label').getBoundingClientRect();
  const m: Record<string, number> = { height: b.height, padding: parseFloat(getComputedStyle(button).paddingLeft) };
  if (!icon.hidden) {
    const i = icon.getBoundingClientRect();
    m.padding = i.left - b.left;
    m.icon = i.width;
    m.gap = label.left - i.right;
  }
  return { m, width: b.width };
}

async function update() {
  const size = $<HTMLSelectElement>('#size').value as Size;
  const icon = $<HTMLInputElement>('#icon').checked;
  const button = create({
    size, icon, label: 'Save',
    variant: $<HTMLSelectElement>('#variant').value,
    disabled: $<HTMLInputElement>('#disabled').checked,
  });
  const stage = $<HTMLElement>('#stage');
  const overlay = $<SVGSVGElement>('#overlay');
  stage.querySelector('h5-button')?.remove();
  stage.append(button);
  await customElements.whenDefined('h5-button');
  await (button as any).updateComplete;
  await new Promise(requestAnimationFrame);
  await (button as any).updateComplete;

  const { m, width } = measure(button);
  const spec = design.sizes[size];
  const wanted: Record<string, number> = { height: spec.height, padding: spec.padding };
  if (icon) Object.assign(wanted, { icon: spec.icon, gap: spec.gap });

  const names: Record<string, string> = { height: 'Height', padding: 'Side padding', icon: 'Icon', gap: 'Gap' };
  $('#table').replaceChildren(...Object.entries(wanted).map(([k, v]) => {
    const row = document.createElement('tr');
    const ok = Math.abs(m[k] - v) < 0.5;
    for (const t of [names[k], v, Math.round(m[k] * 10) / 10, ok ? '✓' : '✗']) {
      const td = document.createElement('td'); td.textContent = String(t); row.append(td);
    }
    row.className = ok ? '' : 'bad';
    return row;
  }));

  // Drawing: from the specification only (width from the measured text width)
  const drawing = $<SVGSVGElement>('#drawing');
  const W = width + 100, H = spec.height + 90;
  drawing.replaceChildren();
  drawing.setAttribute('viewBox', `0 0 ${W} ${H}`);
  drawing.style.maxWidth = `${W}px`;
  drawing.append(node('rect', { x: 60, y: 35, width, height: spec.height, rx: spec.height / 2, class: 'shape' }));
  dimensions(drawing, 60, 35, width, wanted as any);

  // Overlay: measured values on the real component
  overlay.replaceChildren();
  if ($<HTMLInputElement>('#show').checked) {
    const s = stage.getBoundingClientRect(), b = button.getBoundingClientRect();
    dimensions(overlay, b.left - s.left, b.top - s.top, b.width, m as any);
  }
}

$('#size').replaceChildren(...Object.keys(design.sizes).map((s) => new Option(s.toUpperCase(), s, s === 'm', s === 'm')));
$('#variant').replaceChildren(...Object.keys(design.variants).map((v) => new Option(v)));
document.querySelectorAll('input, select').forEach((i) => i.addEventListener('change', update));
addEventListener('resize', update);
document.fonts.ready.then(update);
