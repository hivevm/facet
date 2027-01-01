import type { FieldTextElement } from './element';
import { checked, create, demo, icon as find } from '../../../catalog/demo';

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;

const field = create<FieldTextElement>();

/** Mini factory. The metadata format is a placeholder. */
type Meta = { type: 'field-text' | 'button'; id: string; props: Record<string, unknown>; text?: string; visibleWhenFilled?: string };
function build(host: Element, metas: Meta[]) {
  const made = new Map<string, any>();
  for (const meta of metas) {
    const el = document.createElement(`h5-${meta.type}`) as any;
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

// On the page of the framework only.
const interplay = document.querySelector('#interplay');
if (interplay) build(interplay, [
  { type: 'field-text', id: 'name', props: { label: 'Name', required: true } },
  { type: 'button', id: 'save', props: { size: 's' }, text: 'Save', visibleWhenFilled: 'name' },
]);

const icon = find('#anatomy [slot="leading-icon"]', 'leading-icon');
Object.assign(field, { label: 'Address', value: 'facet', supporting: 'Address of your page', required: true });
demo(field, () => {
  field.error = checked('error') ? 'This address is already taken' : '';
  // Required: no clear button (CMP-fields-share-anatomy).
  field.required = checked('required');
  field.maxLength = checked('counter') ? 20 : 0;
  field.prefixText = checked('affixes') ? 'www.' : '';
  field.suffixText = checked('affixes') ? '.com' : '';
  if (checked('icon')) field.append(icon); else icon.remove();
});
