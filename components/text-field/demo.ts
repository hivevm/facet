import '../button/renderers/material';
import { H5TextField } from './renderers/material';
import { demo } from '../../catalog/demo';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;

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

build($('#interplay'), [
  { type: 'h5-text-field', id: 'name', props: { label: 'Name', required: true } },
  { type: 'h5-button', id: 'save', props: { size: 's' }, text: 'Save', visibleWhenFilled: 'name' },
]);

const field = new H5TextField();
Object.assign(field, { label: 'Name', value: 'Ada', supporting: 'First and last name', required: true, maxLength: 30 });
demo(field);
