import '../button/renderers/material';
import '../button/renderers/compact';
import './renderers/material';
import './renderers/compact';
import type { TextFieldElement } from './element';
import { checked, create, demo } from '../../catalog/demo';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;

const field = create<TextFieldElement>();
/** Tags of the design this page shows. */
const prefix = field.localName.replace('text-field', '');

/** Mini factory. The metadata format is a placeholder. */
type Meta = { type: 'text-field' | 'button'; id: string; props: Record<string, unknown>; text?: string; visibleWhenFilled?: string };
function build(host: Element, metas: Meta[]) {
  const made = new Map<string, any>();
  for (const meta of metas) {
    const el = document.createElement(prefix + meta.type) as any;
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
  { type: 'text-field', id: 'name', props: { label: 'Name', required: true } },
  { type: 'button', id: 'save', props: { size: 's' }, text: 'Save', visibleWhenFilled: 'name' },
]);

const icon = $('#anatomy [slot="leading-icon"]').cloneNode(true) as Element;
Object.assign(field, { label: 'Address', value: 'facet', supporting: 'Address of your page', required: true });
demo(field, () => {
  field.error = checked('error') ? 'This address is already taken' : '';
  field.clearable = checked('clearable');
  field.maxLength = checked('counter') ? 20 : 0;
  field.prefixText = checked('affixes') ? 'www.' : '';
  field.suffixText = checked('affixes') ? '.com' : '';
  if (checked('icon')) field.append(icon); else icon.remove();
});
