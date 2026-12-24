import './renderers/material';
import '../button/renderers/material';
import design from './spec/design.json';
import { fieldDemo } from '../../catalog/field-demo';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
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

const field = build($('#stage'), [{ type: 'h5-text-field', id: 'name', props: { label: 'Name', supporting: 'First and last name', required: true, maxLength: 30 } }]).get('name');
build($('#interplay'), [
  { type: 'h5-text-field', id: 'name', props: { label: 'Name', required: true } },
  { type: 'h5-button', id: 'save', props: { size: 's' }, text: 'Save', visibleWhenFilled: 'name' },
]);

const px = (value: string) => parseFloat(value);
fieldDemo({
  field,
  size: { height: d.height, radius: d.radius, left: d.padding, right: d.padding },
  padding: (part) => {
    const { paddingLeft, paddingRight } = getComputedStyle(part('input'));
    return { left: px(paddingLeft), right: px(paddingRight) };
  },
  rows: (part) => [
    ['Input font size', d.fontSize, px(getComputedStyle(part('input')).fontSize)],
    ['Supporting text font size', d.supportSize, px(getComputedStyle(part('support')).fontSize)],
  ],
  apply: () => {},
});
