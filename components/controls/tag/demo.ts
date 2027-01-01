import type { TagElement } from './element';
import type { FieldTextElement } from '../../controls/field-text/element';
import type { SelectElement } from '../../controls/select/element';
import { checked, create, demo } from '../../../catalog/demo';

const tag = create<TagElement>();
const tone = document.querySelector<SelectElement>('#tone')!;
const text = document.querySelector<FieldTextElement>('#text')!;
const update = () => {
  tag.tone = tone.value || null;
  tag.active = checked('active');
  tag.textContent = text.value;
};
text.addEventListener('input', update);
demo(tag, update);
