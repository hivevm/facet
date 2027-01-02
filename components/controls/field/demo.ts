import { checked, create, demo } from '../../../catalog/demo';
import type { GeneralFieldElement } from './element';

/** The settings of a type that shows more with some. */
const SETTINGS: Record<string, Record<string, unknown>> = { 'number': { min: 0, step: 5 }, 'area-text': { rows: 3 }, 'area-file': { multiple: true } };
const field = create<GeneralFieldElement>();
// The stage centers what it holds, which leaves a block without a width as narrow as its content.
field.style.width = '280px';
field.label = 'Label';
field.options = ['First', 'Second', 'Third'].map((label) => ({ value: label.toLowerCase(), label }));
demo(field, () => {
  const of = (id: string) => document.querySelector<HTMLInputElement>(`#field-${id}`)!.value;
  field.type = of('type') as GeneralFieldElement['type'];
  field.settings = SETTINGS[field.type] ?? {};
  field.supporting = of('supporting');
  field.required = checked('field-required');
  field.disabled = checked('field-disabled');
});
